import type { ImageMetadata } from 'astro';
import { mkdtemp, mkdir, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { pruneUnusedDistMedia } from '../src/lib/dist-media';
import { expect, test } from 'vitest';
import { contentFile, getAudienceContent, getGuideContent, getSiteContent } from '../src/lib/content';
import {
  computeCandidateWidths, generateSocialCoverBuffer, getSocialCover, SOCIAL_COVER_PATH, computeSlotSizes, resolveMediaAsset,
  SLOT_CONFIGS, type MediaModuleMap, type PhotoSlot,
} from '../src/lib/media';

test('resolves every current CMS image without assuming the upload inventory', async () => {
  const guide = getGuideContent();
  const sources = [
    ['site', 'logo', getSiteContent().logo, 'logo'],
    ['guide', 'hero.image', guide.hero.image, 'conversation'],
    ['guide', 'profile.image', guide.profile.image, 'portrait'],
    ['center', 'hero.image', getAudienceContent('center').hero.image, 'arch'],
    ['center', 'example.image', getAudienceContent('center').example.image, 'reception'],
    ['clinic', 'hero.image', getAudienceContent('clinic').hero.image, 'office'],
    ['clinic', 'example.image', getAudienceContent('clinic').example.image, 'consultation'],
    ['training', 'hero.image', getAudienceContent('training').hero.image, 'lecture'],
    ['training', 'example.image', getAudienceContent('training').example.image, 'workshop'],
  ] as const;
  expect(Object.keys(SLOT_CONFIGS)).toHaveLength(sources.length);
  for (const [key, field, photo, slot] of sources) {
    const context = { document: contentFile(key), field };
    const meta = await resolveMediaAsset(photo.src, context);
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
  expect(computeCandidateWidths(meta, 'office')).toEqual([137]);
  expect(computeSlotSizes('office', meta)).toContain('137px');
  await expect(resolveMediaAsset(photo.toLowerCase(), context, modules)).rejects.toThrow('exact case-sensitive match');
  await expect(resolveMediaAsset('/media/missing.jpg', context, modules)).rejects.toThrow('hero.image');
  await expect(resolveMediaAsset('/media/team/../Session.WebP', context, modules)).rejects.toThrow('relative path');
});

test('uses fluid mid-breakpoint spans, narrow phone margins and crop-corrected caps', () => {
  const landscape = { width: 1600, height: 1000 };
  const slots: Partial<Record<PhotoSlot, string[]>> = {
    conversation: ['50vw - 76px', '612px', '100vw - 32px'],
    arch: ['100vw - 80px', '120vw - 48px'],
    lecture: ['520px', '612px'],
    office: ['33.3333vw - 58.6667px', '416px'],
    consultation: ['50vw - 50px', '400px'],
    workshop: ['168px', '180px', '224px'],
    portrait: ['91.4286vw - 138.9714px'],
  };
  for (const [slot, expressions] of Object.entries(slots)) {
    const sizes = computeSlotSizes(slot as PhotoSlot, landscape);
    for (const expression of expressions) expect(sizes).toContain(expression);
  }
  expect(computeCandidateWidths(landscape, 'workshop')).toEqual([168, 180, 224, 336, 360, 448]);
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
