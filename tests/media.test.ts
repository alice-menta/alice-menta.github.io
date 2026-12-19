import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import type { ImageMetadata } from 'astro';
import sharp from 'sharp';
import { describe, expect, it, vi } from 'vitest';
import {
  getAboutContent,
  getContactContent,
  getHomeContent,
  getServicesContent,
  getSiteContent,
} from '../src/lib/content';
import { findUnusedDistMedia, pruneUnusedDistMedia } from '../src/lib/dist-media';
import {
  FAVICON_SIZE,
  MediaResolutionError,
  assertSocialCoverDimensions,
  computeCandidateWidths,
  computeSlotSizes,
  generateFaviconBuffer,
  listIndexedMediaPaths,
  resolveMediaAsset,
  validateLogicalMediaPath,
  type MediaModuleMap,
} from '../src/lib/media';

describe('Media resolver and image assets', () => {
  it('resolves every currently referenced CMS media asset while allowing additional uploads', async () => {
    const site = getSiteContent();
    const home = getHomeContent();
    const about = getAboutContent();
    const services = getServicesContent();
    const contact = getContactContent();

    const referencedAssets = [
      { path: site.logo.src, document: 'src/content/site.yml', field: 'logo' },
      { path: home.hero.image.src, document: 'src/content/home.yml', field: 'hero.image' },
      { path: home.method.image.src, document: 'src/content/home.yml', field: 'method.image' },
      { path: about.hero.image.src, document: 'src/content/about.yml', field: 'hero.image' },
      { path: about.values.image.src, document: 'src/content/about.yml', field: 'values.image' },
      { path: services.hero.image.src, document: 'src/content/services.yml', field: 'hero.image' },
      { path: services.consulting.image.src, document: 'src/content/services.yml', field: 'consulting.image' },
      { path: services.classroom.image.src, document: 'src/content/services.yml', field: 'classroom.image' },
      { path: services.onsite.image.src, document: 'src/content/services.yml', field: 'onsite.image' },
      { path: services.medical.image.src, document: 'src/content/services.yml', field: 'medical.image' },
      { path: contact.hero.image.src, document: 'src/content/contact.yml', field: 'hero.image' },
    ];

    const indexed = new Set(listIndexedMediaPaths());
    expect(indexed.size).toBeGreaterThanOrEqual(new Set(referencedAssets.map((a) => a.path)).size);

    for (const ref of referencedAssets) {
      expect(indexed.has(ref.path)).toBe(true);
      const meta = await resolveMediaAsset(ref.path, {
        document: ref.document,
        field: ref.field,
      });
      expect(meta.width).toBeGreaterThan(0);
      expect(meta.height).toBeGreaterThan(0);
    }

    const heroMeta = await resolveMediaAsset(home.hero.image.src, {
      document: 'src/content/home.yml',
      field: 'hero.image',
    });
    expect(() =>
      assertSocialCoverDimensions(heroMeta, home.hero.image.src, {
        document: 'src/content/home.yml',
        field: 'hero.image',
      })
    ).not.toThrow();
  });

  it('indexes fixture inventories, supports uploads/replacements/removals, and enforces exact case', async () => {
    const fixtureEntries: Record<string, ImageMetadata> = {
      '/src/assets/media/logo.jpg': { src: '/_astro/logo.jpg', width: 360, height: 282, format: 'jpg' },
      '/src/assets/media/portrait.jpg': { src: '/_astro/portrait.jpg', width: 1280, height: 853, format: 'jpg' },
      '/src/assets/media/team/Session-01.JPG': {
        src: '/_astro/session.JPG',
        width: 1600,
        height: 1066,
        format: 'jpg',
      },
      '/src/assets/media/uploads/extra-photo.WEBP': {
        src: '/_astro/extra.WEBP',
        width: 1400,
        height: 900,
        format: 'webp',
      },
      '/src/assets/media/hero/NEW.PNG': { src: '/_astro/new.PNG', width: 1500, height: 1000, format: 'png' },
    };

    const customModules: MediaModuleMap = Object.fromEntries(
      Object.entries(fixtureEntries).map(([key, meta]) => [key, async () => ({ default: meta })])
    );

    const indexed = listIndexedMediaPaths(customModules);
    expect(indexed).toEqual([
      '/media/hero/NEW.PNG',
      '/media/logo.jpg',
      '/media/portrait.jpg',
      '/media/team/Session-01.JPG',
      '/media/uploads/extra-photo.WEBP',
    ]);

    const resolvedJpg = await resolveMediaAsset('/media/team/Session-01.JPG', {}, customModules);
    expect(resolvedJpg.width).toBe(1600);
    expect(resolvedJpg.height).toBe(1066);

    const resolvedPng = await resolveMediaAsset('/media/hero/NEW.PNG', {}, customModules);
    expect(resolvedPng.format).toBe('png');

    // Case mismatch must fail even on case-insensitive filesystems like Windows
    await expect(
      resolveMediaAsset('/media/team/session-01.jpg', { document: 'home.yml', field: 'hero.image' }, customModules)
    ).rejects.toThrow(MediaResolutionError);
  });

  it('validates ImageMetadata without triggering Astro tracked meta.src getter', async () => {
    const srcGetter = vi.fn(() => '/_astro/portrait.original.jpg');
    const trackedMeta = {
      width: 1280,
      height: 853,
      format: 'jpg',
    } as unknown as ImageMetadata;

    Object.defineProperty(trackedMeta, 'src', {
      get: srcGetter,
      enumerable: true,
      configurable: true,
    });

    const modules: MediaModuleMap = {
      '/src/assets/media/tracked.jpg': async () => ({ default: trackedMeta }),
    };

    const resolved = await resolveMediaAsset('/media/tracked.jpg', {}, modules);
    expect(resolved.width).toBe(1280);
    expect(resolved.height).toBe(853);
    expect(srcGetter).not.toHaveBeenCalled();
  });

  it('rejects missing paths, external URLs, traversal, backslashes, queries, hashes, and escapes', async () => {
    const badPaths = [
      '',
      'portrait.jpg',
      '/images/portrait.jpg',
      'https://example.com/portrait.jpg',
      '//cdn.example.com/portrait.jpg',
      '/media/../portrait.jpg',
      '/media/./portrait.jpg',
      '/media//portrait.jpg',
      '/media/sub\\portrait.jpg',
      '/media/portrait.jpg?w=100',
      '/media/portrait.jpg#top',
      '/media/portrait%201.jpg',
      '/media/icon.svg',
      '/_source/images/home-02.jpg',
    ];

    for (const badPath of badPaths) {
      expect(() => validateLogicalMediaPath(badPath)).toThrow(MediaResolutionError);
    }

    await expect(
      resolveMediaAsset('/media/does-not-exist.jpg', {
        document: 'src/content/home.yml',
        field: 'hero.image',
      })
    ).rejects.toThrow(/src\/content\/home\.yml.*hero\.image.*\/media\/does-not-exist\.jpg/);
  });

  it('rejects undersized images for the 1200x630 social cover with clear error details', () => {
    expect(() =>
      assertSocialCoverDimensions(
        { width: 1280, height: 853 },
        '/media/portrait.jpg',
        { document: 'src/content/home.yml', field: 'hero.image' }
      )
    ).not.toThrow();

    expect(() =>
      assertSocialCoverDimensions(
        { width: 880, height: 564 },
        '/media/conversation.jpg',
        { document: 'src/content/home.yml', field: 'hero.image' }
      )
    ).toThrow(/1200x630.*\/media\/conversation\.jpg/);
  });

  it('computes fluid grid-based sizes with crop compensation and intrinsic width caps', () => {
    const portraitSizes = computeSlotSizes('portrait', { width: 1280, height: 853 });
    expect(portraitSizes).toContain('(min-width: 1024px) min(calc((50vw - 76px) * 1.72), 1053px)');
    expect(portraitSizes).toContain('(min-width: 768px) min(calc(100vw - 80px), 1280px)');
    expect(portraitSizes).toContain('min(calc((100vw - 40px) * 1.21), 1280px)');

    const archSizes = computeSlotSizes('arch', { width: 1154, height: 1154 });
    // Tablet full-width hero must scale fluidly up to 1023px (943px), not stall at 688px
    expect(archSizes).toContain('(min-width: 768px) min(calc(100vw - 80px), 1154px)');

    const conversationSizes = computeSlotSizes('conversation', { width: 880, height: 564 });
    // Wide phones must remain capped at 612px
    expect(conversationSizes).toBe(
      '(min-width: 1024px) min(calc(50vw - 76px), 612px), (min-width: 768px) min(calc(100vw - 80px), 612px), min(calc(100vw - 40px), 612px)'
    );

    // Small replacement images must never advertise sizes wider than their intrinsic width
    const smallReplacementSizes = computeSlotSizes('consultation', { width: 280, height: 260 });
    expect(smallReplacementSizes).toBe(
      '(min-width: 1024px) min(calc((100vw - 104px) * 5 / 12 - 24px), 280px), (min-width: 768px) min(calc(50vw - 50px), 280px), min(calc(100vw - 40px), 280px)'
    );

    const tinySpeakerSizes = computeSlotSizes('speaker', { width: 120, height: 300 });
    expect(tinySpeakerSizes).toBe('(min-width: 1024px) 120px, (min-width: 768px) 120px, 104px');
  });

  it('filters candidate widths without upscaling and includes small-inset and logo sizes', () => {
    const logoWidths = computeCandidateWidths(360, 'logo');
    expect(logoWidths).toEqual([64, 76, 88, 128, 152, 176]);
    expect(Math.max(...logoWidths)).toBeLessThanOrEqual(360);

    const speakerWidths = computeCandidateWidths(215, 'speaker');
    expect(speakerWidths).toContain(104);
    expect(speakerWidths).toContain(128);
    expect(speakerWidths).toContain(160);
    expect(speakerWidths).toContain(215);
    expect(Math.max(...speakerWidths)).toBeLessThanOrEqual(215);

    const workshopWidths = computeCandidateWidths(353, 'workshop');
    expect(workshopWidths).toContain(168);
    expect(workshopWidths).toContain(180);
    expect(workshopWidths).toContain(224);
    expect(workshopWidths).toContain(353);
    expect(Math.max(...workshopWidths)).toBeLessThanOrEqual(353);

    const portraitWidths = computeCandidateWidths(1280, 'portrait');
    expect(portraitWidths).toContain(320);
    expect(portraitWidths).toContain(1200);
    expect(portraitWidths).toContain(1280);
    expect(Math.max(...portraitWidths)).toBeLessThanOrEqual(1280);
  });

  it('prunes unreferenced original images and unused uploads from dist/_astro/', () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'alice-menta-dist-'));
    try {
      const astroDir = path.join(tmpDir, '_astro');
      fs.mkdirSync(astroDir, { recursive: true });
      fs.writeFileSync(
        path.join(tmpDir, 'index.html'),
        '<img src="/_astro/logo.hash_123.jpeg" srcset="/_astro/logo.hash_123.avif 88w">'
      );
      fs.writeFileSync(path.join(astroDir, 'logo.hash_123.jpeg'), 'used');
      fs.writeFileSync(path.join(astroDir, 'logo.hash_123.avif'), 'used');
      fs.writeFileSync(path.join(astroDir, 'logo.hash.jpg'), 'unreferenced-original');
      fs.writeFileSync(path.join(astroDir, 'unused-upload.abc.webp'), 'unused-upload');

      const before = findUnusedDistMedia(tmpDir);
      expect(before.unused).toEqual(['logo.hash.jpg', 'unused-upload.abc.webp']);
      expect(before.referenced).toEqual(['logo.hash_123.avif', 'logo.hash_123.jpeg']);

      const result = pruneUnusedDistMedia(tmpDir);
      expect(result.removed).toEqual(['logo.hash.jpg', 'unused-upload.abc.webp']);
      expect(findUnusedDistMedia(tmpDir).unused).toEqual([]);
      expect(fs.existsSync(path.join(astroDir, 'logo.hash_123.jpeg'))).toBe(true);
      expect(fs.existsSync(path.join(astroDir, 'logo.hash_123.avif'))).toBe(true);
      expect(fs.existsSync(path.join(astroDir, 'logo.hash.jpg'))).toBe(false);
      expect(fs.existsSync(path.join(astroDir, 'unused-upload.abc.webp'))).toBe(false);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it('generates a 64x64 PNG favicon derived from site.logo', async () => {
    const site = getSiteContent();
    const buffer = await generateFaviconBuffer(site.logo);
    const meta = await sharp(buffer).metadata();

    expect(meta.format).toBe('png');
    expect(meta.width).toBe(FAVICON_SIZE);
    expect(meta.height).toBe(FAVICON_SIZE);
  });
});
