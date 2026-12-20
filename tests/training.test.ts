import { readFileSync } from 'node:fs';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { afterEach, expect, test, vi } from 'vitest';
import { parse, stringify } from 'yaml';
import Training from '../src/views/Training.astro';
import * as content from '../src/lib/content';
import * as media from '../src/lib/media';
import { FRAGMENTS, PAGE_KEYS, guideFragment, localFragment } from '../src/lib/routes';

const render = async () => (await AstroContainer.create()).renderToString(Training);
const escapeText = (value: string) => value.replace(/[&<>"']/g, (character) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[character]!);

afterEach(() => vi.restoreAllMocks());

test('renders the opening, exercise and course programme in reading order', async () => {
  const { label, hero, example, work, trust } = content.getAudienceContent('training');
  const { action, name, role, ui } = content.getSiteContent();
  const timing = content.getTiming('training');
  const html = await render();
  const readingOrder = [
    label, hero.title, hero.intro, hero.aim, hero.image.alt,
    ui.exampleLabel, example.title, example.intro, example.image.alt,
    example.first.title, example.first.text, example.next.title, example.next.text,
    ui.checkLabel, example.check, work.title,
    ...work.items.flatMap(({ title, text }) => [title, text]),
    timing.title, timing.text, ui.methodLink, trust, name, role, ui.profileLink, action,
  ];
  let cursor = 0;
  for (const value of readingOrder) {
    const text = escapeText(value);
    const position = html.indexOf(text, cursor);
    expect(position, value).toBeGreaterThanOrEqual(cursor);
    cursor = position + text.length;
  }

  expect(html.match(/<h1\b/g)).toHaveLength(1);
  expect(html.match(/<ol\b/g)).toHaveLength(2);
  for (const target of [FRAGMENTS.example, FRAGMENTS.work]) {
    expect(html.match(new RegExp(` id="${target}"`, 'g'))).toHaveLength(1);
    expect(html).toMatch(new RegExp(`<section[^>]*id="${target}"[^>]*tabindex="-1"[^>]*aria-labelledby="training-`));
  }
  expect(html).toMatch(/<h1[^>]*data-entrance[\s\S]*?<p[^>]*t-lead[^>]*data-entrance/);
  expect(html).toMatch(/<ol[^>]*data-moment[\s\S]*?<h3[^>]*data-moment-item[^>]*--moment-index:\s*0[\s\S]*?<h3[^>]*data-moment-item[^>]*--moment-index:\s*1[\s\S]*?<\/ol>/);
  expect(html).toContain(`href="${guideFragment(FRAGMENTS.method)}"`);
  expect(html).toContain(`href="${guideFragment(FRAGMENTS.profile)}"`);
  expect(html).toContain(`href="${localFragment(FRAGMENTS.contact)}"`);
  expect(html).not.toContain(`id="${FRAGMENTS.contact}"`);
});

test.each(['A confirmed duration for this course', '  ', undefined])('renders reordered CMS copy and timing for duration %j', async (duration) => {
  const keys = ['site', ...PAGE_KEYS, 'contact'] as const;
  const raw = Object.fromEntries(keys.map((key) => [key, readFileSync(content.contentFile(key), 'utf8')])) as Record<(typeof keys)[number], string>;
  const training: content.AudienceContent = parse(raw.training);
  const originalWork = training.work.items;
  training.hero.title = 'An extended editorial heading about the practical work participants will take back to their own teams';
  training.work.items = [
    ...originalWork.slice().reverse(),
    ...(originalWork.length < 6 ? [{ title: 'Edited programme entry', text: 'Practice with a new situation.' }] : []),
  ];
  training.duration = duration;
  const documents = content.loadContent({ ...raw, training: stringify(training) });
  const getTiming = content.getTiming;
  vi.spyOn(content, 'getAudienceContent').mockReturnValue(documents.training);
  const timing = vi.spyOn(content, 'getTiming').mockImplementation((page) => getTiming(page, documents));

  const html = await render();
  expect(html.match(/<h1[^>]*>(.*?)<\/h1>/)?.[1]).toBe(escapeText(training.hero.title));
  const programme = Array.from(html.matchAll(/<ol\b[^>]*>([\s\S]*?)<\/ol>/g)).at(-1)?.[1] ?? '';
  expect(Array.from(programme.matchAll(/<h3>(.*?)<\/h3>/g), (match) => match[1])).toEqual(
    training.work.items.map(({ title }) => escapeText(title)),
  );
  expect(timing).toHaveBeenCalledWith('training');
  expect(html).toContain(escapeText(documents.guide.timing.title));
  expect(html).toContain(escapeText(duration?.trim() || documents.guide.timing.text));
});

test('prioritizes only the lecture and bounds the uncropped workshop by the slot and intrinsic width', async () => {
  const { example } = content.getAudienceContent('training');
  const context = { document: content.contentFile('training'), field: 'example.image' };
  const html = await render();
  expect(html.match(/fetchpriority="high"/g)).toHaveLength(1);
  expect(html).toMatch(/data-photo-slot="lecture"[^>]*data-entrance-media[^>]*>[\s\S]*?<img[^>]*loading="eager"[^>]*fetchpriority="high"/);
  const workshop = html.match(/<div[^>]*data-photo-slot="workshop"[^>]*>[\s\S]*?<\/div>/)?.[0] ?? '';
  expect(workshop).toMatch(/<img[^>]*loading="lazy"[^>]*decoding="async"/);
  expect(workshop).not.toMatch(/fetchpriority="high"|photo-frame--cover|data-entrance-media/);
  const original = await media.resolveMediaAsset(example.image.src, context);
  for (const [breakpoint, cap] of [['mobile', 168], ['tablet', 180], ['desktop', 224]] as const) {
    expect(workshop).toContain(`--photo-width-${breakpoint}:${Math.min(cap, original.width)}px`);
  }
  const replacement = { ...original, width: 107, height: 83 };
  const resolveMediaAsset = media.resolveMediaAsset;
  vi.spyOn(media, 'resolveMediaAsset').mockImplementation((src, photoContext) =>
    photoContext?.field === context.field ? Promise.resolve(replacement) : resolveMediaAsset(src, photoContext));

  const edited = await render();
  const smallWorkshop = edited.match(/<div[^>]*data-photo-slot="workshop"[^>]*>[\s\S]*?<\/div>/)?.[0] ?? '';
  expect(smallWorkshop.match(/--photo-width-\w+:107px/g)).toHaveLength(3);
  expect(smallWorkshop).toMatch(/<img[^>]*width="107"[^>]*height="83"/);
});
