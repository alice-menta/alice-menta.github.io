import type { ImageMetadata } from 'astro';
import { mkdtemp, mkdir, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { pruneUnusedDistMedia } from '../src/lib/dist-media';
import { expect, test } from 'vitest';
import { contentFile, getAreas, getAudiences, getGuidaContent, getHomeContent, getProfileContent, getSiteContent } from '../src/lib/content';
import {
  computeCandidateWidths, computeSlotSizes, generateSocialCoverBuffer, getSocialCover, resolveMediaAsset,
  SLOT_CONFIGS, SOCIAL_COVER_PATH, type MediaModuleMap, type PhotoSlot,
} from '../src/lib/media';

test('uses generic layout slots', () => {
  expect(Object.keys(SLOT_CONFIGS).sort()).toEqual(['card', 'feature', 'hero', 'logo', 'mark', 'portrait', 'tile', 'wide']);
});

test('resolves every current CMS image without assuming the upload inventory', async () => {
  const home = getHomeContent();
  const sources: Array<[string, string, { src: string }, PhotoSlot]> = [
    ['site', 'logo', getSiteContent().logo, 'logo'],
    ['home', 'hero.image', home.hero.image, 'hero'],
    ['home', 'experience.image', home.experience.image, 'portrait'],
    ['profile', 'story.image', getProfileContent().story.image, 'portrait'],
    ['guida', 'hero.image', getGuidaContent().hero.image, 'hero'],
    ...getAreas().map(({ key, image }): [string, string, { src: string }, PhotoSlot] => [key, 'hero.image', image, 'tile']),
    ...getAudiences().map(({ key, image }): [string, string, { src: string }, PhotoSlot] => [key, 'hero.image', image, 'hero']),
  ];
  for (const [key, field, photo, slot] of sources) {
    const meta = await resolveMediaAsset(photo.src, { document: contentFile(key as 'home'), field });
    const widths = computeCandidateWidths(meta, slot);
    expect(widths[widths.length - 1]).toBeLessThanOrEqual(Math.min(meta.width, 1440));
  }
});

test('accepts nested mixed-case uploads without touching the tracked source getter', async () => {
  const photo = '/media/team/Session.WebP';
  const context = { document: 'src/content/clinic.yml', field: 'hero.image' };
  const meta = {
    get src(): string { throw new Error('Tracked source should not be read'); },
    width: 137, height: 83, format: 'webp',
  } satisfies ImageMetadata;
  const modules: MediaModuleMap = { ['/src/assets' + photo]: async () => ({ default: meta }) };
  expect(await resolveMediaAsset(photo, context, modules)).toBe(meta);
  expect(computeCandidateWidths(meta, 'feature')).toEqual([137]);
  await expect(resolveMediaAsset(photo.toLowerCase(), context, modules)).rejects.toThrow('exact case-sensitive match');
  await expect(resolveMediaAsset('/media/missing.jpg', context, modules)).rejects.toThrow('hero.image');
  await expect(resolveMediaAsset('/media/team/../Session.WebP', context, modules)).rejects.toThrow('relative path');
});

test('derives sizes from the grid spans and corrects them for the crop', () => {
  const landscape = { width: 1600, height: 1000 };
  expect(computeSlotSizes('hero', landscape)).toContain('vw - ');
  expect(computeSlotSizes('wide', landscape)).toMatch(/^\(min-width: 64rem\)/);
  for (const slot of Object.keys(SLOT_CONFIGS) as PhotoSlot[]) {
    const widths = computeCandidateWidths(landscape, slot);
    expect(widths[widths.length - 1]).toBeLessThanOrEqual(1440);
  }
});

test('keeps referenced conversions and removes unreferenced originals and uploads', async () => {
  const dist = await mkdtemp('.build-prune-');
  try {
    await mkdir(join(dist, '_astro'));
    await writeFile(join(dist, 'index.html'), '<img src="/_astro/image.optimized.webp">');
    for (const name of ['image.optimized.webp', 'image.original.jpg', 'unused-upload.jpeg']) {
      await writeFile(join(dist, '_astro', name), 'fixture');
    }
    expect(pruneUnusedDistMedia(dist)).toEqual({
      removed: ['image.original.jpg', 'unused-upload.jpeg'], kept: ['image.optimized.webp'],
    });
  } finally { await rm(dist, { recursive: true, force: true }); }
});

test('builds the social cover from the logo, centred and uncropped on the logo background', async () => {
  const { default: sharp } = await import('sharp');
  const logo = getSiteContent().logo;
  expect(getSocialCover(logo)).toEqual({ src: SOCIAL_COVER_PATH, width: 1200, height: 630, alt: logo.alt });
  const { data, info } = await sharp(await generateSocialCoverBuffer(logo))
    .raw().toBuffer({ resolveWithObject: true });
  expect(info).toMatchObject({ width: 1200, height: 630, channels: 3 });
  const pixel = (x: number, y: number) => [...data.subarray((y * 1200 + x) * 3, (y * 1200 + x) * 3 + 3)];
  for (const [x, y] of [[0, 0], [1199, 0], [0, 629], [1199, 629], [20, 315], [1180, 315]]) {
    pixel(x, y).forEach((value) => expect(Math.abs(value - 0xf4)).toBeLessThanOrEqual(2));
  }
  expect((await sharp(await generateSocialCoverBuffer(logo)).metadata()).format).toBe('jpeg');
});
