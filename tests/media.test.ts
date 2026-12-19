import type { ImageMetadata } from 'astro';
import sharp from 'sharp';
import { describe, expect, it } from 'vitest';
import { getSiteContent } from '../src/lib/content';
import {
  FAVICON_SIZE,
  MediaResolutionError,
  assertSocialCoverDimensions,
  computeCandidateWidths,
  generateFaviconBuffer,
  listIndexedMediaPaths,
  resolveMediaAsset,
  validateLogicalMediaPath,
  type MediaModuleMap,
} from '../src/lib/media';

const EXPECTED_MEDIA_DIMENSIONS: Record<string, { width: number; height: number }> = {
  '/media/logo.jpg': { width: 360, height: 282 },
  '/media/portrait.jpg': { width: 1280, height: 853 },
  '/media/reception.jpg': { width: 1536, height: 1536 },
  '/media/lecture.jpg': { width: 1200, height: 1200 },
  '/media/speaker.jpg': { width: 215, height: 609 },
  '/media/arch.jpg': { width: 1154, height: 1154 },
  '/media/consultation.jpg': { width: 591, height: 552 },
  '/media/workshop.jpg': { width: 353, height: 279 },
  '/media/entrance.jpg': { width: 1962, height: 2048 },
  '/media/office.jpg': { width: 642, height: 642 },
  '/media/conversation.jpg': { width: 880, height: 564 },
};

describe('Media resolver and image assets', () => {
  it('indexes all eleven prescribed media files and resolves exact intrinsic dimensions', async () => {
    const indexed = listIndexedMediaPaths();
    expect(indexed).toEqual(Object.keys(EXPECTED_MEDIA_DIMENSIONS).sort());

    for (const [logicalPath, expected] of Object.entries(EXPECTED_MEDIA_DIMENSIONS)) {
      const meta = await resolveMediaAsset(logicalPath);
      expect(meta.width).toBe(expected.width);
      expect(meta.height).toBe(expected.height);
    }
  });

  it('supports replaced images in subfolders and uppercase extensions via exact case-sensitive lookup', async () => {
    const fakeMeta: ImageMetadata = {
      src: '/_astro/session.hash.JPG',
      width: 1600,
      height: 1066,
      format: 'jpg',
    };

    const customModules: MediaModuleMap = {
      '/src/assets/media/team/Session-01.JPG': async () => ({ default: fakeMeta }),
      '/src/assets/media/hero/NEW.PNG': async () => ({
        default: { ...fakeMeta, format: 'png' },
      }),
    };

    const resolved = await resolveMediaAsset('/media/team/Session-01.JPG', {}, customModules);
    expect(resolved.width).toBe(1600);
    expect(resolved.height).toBe(1066);

    const resolvedPng = await resolveMediaAsset('/media/hero/NEW.PNG', {}, customModules);
    expect(resolvedPng.format).toBe('png');

    // Case mismatch must fail even on case-insensitive filesystems like Windows
    await expect(
      resolveMediaAsset('/media/team/session-01.jpg', { document: 'home.yml', field: 'hero.image' }, customModules)
    ).rejects.toThrow(MediaResolutionError);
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

  it('generates a 64x64 PNG favicon derived from site.logo', async () => {
    const site = getSiteContent();
    const buffer = await generateFaviconBuffer(site.logo);
    const meta = await sharp(buffer).metadata();

    expect(meta.format).toBe('png');
    expect(meta.width).toBe(FAVICON_SIZE);
    expect(meta.height).toBe(FAVICON_SIZE);
  });
});
