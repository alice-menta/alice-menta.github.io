import { readFileSync } from 'node:fs';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { expect, test, vi } from 'vitest';
import { stringify } from 'yaml';
import Guide from '../src/views/Guide.astro';
import {
  contentFile, getAudiences, getFormats, getGuideContent, getSiteContent, loadContent,
} from '../src/lib/content';
import { FORMAT_KEYS, FRAGMENTS, PAGE_KEYS, localFragment } from '../src/lib/routes';

vi.mock(import('../src/lib/content'), async (importOriginal) => {
  const content = await importOriginal();
  return {
    ...content,
    getAudiences: vi.fn(content.getAudiences),
    getGuideContent: vi.fn(content.getGuideContent),
  };
});

const renderGuide = async () => (await AstroContainer.create()).renderToString(Guide);
const escapeText = (value: string) => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#39;');

function expectInOrder(html: string, ...parts: string[]) {
  let start = 0;
  for (const part of parts) {
    const position = html.indexOf(part, start);
    expect(position, `Expected next in reading order: ${part}`).toBeGreaterThanOrEqual(start);
    start = position + part.length;
  }
}

function section(html: string, fragment: string) {
  const match = html.match(new RegExp(`<section\\b[^>]*id="${fragment}"[^>]*>[\\s\\S]*?</section>`));
  expect(match, `Expected section #${fragment}`).not.toBeNull();
  return match![0];
}

function expectChoices(html: string, question: string, choices: ReturnType<typeof getAudiences>) {
  const nav = html.match(/<nav\b[^>]*>[\s\S]*?<\/nav>/)?.[0] ?? '';
  const labelId = nav.match(/aria-labelledby="([^"]+)"/)?.[1];
  expect(labelId).toBeTruthy();
  expectInOrder(nav, `id="${labelId}"`, escapeText(question));
  const links = [...nav.matchAll(/<a\b[^>]*href="([^"]+)"[^>]*>\s*<span[^>]*>([^<]*)<\/span>/g)];
  expect(links.map(([, href, label]) => ({ href, label }))).toEqual(
    choices.map(({ href, label }) => ({ href, label: escapeText(label) })),
  );
}

function expectPhotos(html: string, guide: ReturnType<typeof getGuideContent>) {
  const high = html.match(/<img\b[^>]*fetchpriority="high"[^>]*>/g);
  expect(high).toHaveLength(1);
  expect(high?.[0]).toContain(`alt="${escapeText(guide.hero.image.alt)}"`);
  expect(high?.[0]).toContain('loading="eager"');
  expect(html).toMatch(/data-photo-slot="conversation" data-entrance-media/);
  expect(html).toMatch(/data-photo-slot="portrait"[^>]*>\s*<picture[\s\S]*?<img[^>]*loading="lazy"/);
  expect(html).toContain(`alt="${escapeText(guide.profile.image.alt)}"`);
}

test('presents the three choices before the opening photo and keeps Guide fragments focusable', async () => {
  const guide = getGuideContent();
  const html = await renderGuide();
  expect(html.match(/<h1\b/g)).toHaveLength(1);
  expectInOrder(
    html, escapeText(guide.hero.title), escapeText(guide.hero.intro),
    `id="${FRAGMENTS.contexts}"`, 'data-photo-slot="conversation"',
  );
  expectChoices(html, guide.hero.question, getAudiences());
  expectPhotos(html, guide);
  expect(html.match(/<(?:h1|p)\b[^>]*data-entrance(?:=""|[\s>])/g)).toHaveLength(2);
  for (const fragment of [
    FRAGMENTS.contexts, FRAGMENTS.method, ...getFormats(guide).map(({ fragment }) => fragment),
    FRAGMENTS.profile, FRAGMENTS.education,
  ]) {
    expect(html.match(new RegExp(`\\bid="${fragment}"`, 'g'))).toHaveLength(1);
    expect(html).toMatch(new RegExp(`id="${fragment}"[^>]*tabindex="-1"`));
  }
  expect(html).not.toContain('data-contact');
  expect(html).not.toContain(`id="${FRAGMENTS.privacy}"`);
});

test('reads comparison, timing and action in order, then presents Alice and her open education list', async () => {
  const guide = getGuideContent();
  const { name, role, action } = getSiteContent();
  const html = await renderGuide();
  const method = section(html, FRAGMENTS.method);
  const formats = getFormats(guide);
  expectInOrder(
    method, escapeText(guide.method.title), escapeText(guide.method.intro),
    ...formats.flatMap(({ fragment, title, text }) => [`id="${fragment}"`, escapeText(title), escapeText(text)]),
    escapeText(guide.timing.title), escapeText(guide.timing.text),
    `href="${localFragment(FRAGMENTS.contact)}"`, escapeText(action),
  );
  expect(method.match(/<a\b/g)).toHaveLength(1);
  expect([...method.matchAll(/<h3\b[^>]*data-moment-item[^>]*--moment-index:(\d+)/g)].map(([, index]) => Number(index)))
    .toEqual(formats.map((_, index) => index));

  const profile = section(html, FRAGMENTS.profile);
  expectInOrder(
    profile, escapeText(name), escapeText(role), escapeText(guide.profile.title), escapeText(guide.profile.intro),
    'data-photo-slot="portrait"', escapeText(guide.profile.text), escapeText(guide.profile.principle),
    `href="${localFragment(FRAGMENTS.education)}"`, escapeText(guide.profile.trainingLink),
  );
  expect(profile).toMatch(/class="t-principle" data-moment[^>]*>\s*<span data-moment-item/);
  expect(html.match(/\bdata-moment(?==|\s|>)/g)).toHaveLength(2);

  const education = section(html, FRAGMENTS.education);
  expectInOrder(education, escapeText(guide.education.title), ...guide.education.items.flatMap(
    ({ title, text }) => [escapeText(title), escapeText(text)],
  ));
  expect(education.match(/<li\b/g)).toHaveLength(guide.education.items.length);
  expect(education).not.toMatch(/<details\b|\bhidden(?:=|\s|>)/);
});

test('renders isolated CMS edits while keeping choice URLs, format anchors and image priorities stable', async () => {
  const keys = ['site', ...PAGE_KEYS, 'contact'] as const;
  const documents = loadContent();
  const originalAudiences = getAudiences(documents);
  const originalFormats = getFormats(documents.guide);
  for (const { key } of originalAudiences) {
    documents[key].label = `An extended label for ${key} readers looking for training & consultation`;
  }
  for (const key of FORMAT_KEYS) {
    documents.guide.method[key].title = `<Updated> format for ${key}`;
  }
  documents.guide.education.items = [
    { title: 'Added qualification', text: 'Additional curriculum entry.' },
    ...documents.guide.education.items.slice(0, 9).reverse(),
  ];
  const raw = Object.fromEntries(keys.map((key) => [
    key, key === 'site' || key === 'contact'
      ? readFileSync(contentFile(key), 'utf8')
      : stringify(documents[key]),
  ])) as Record<(typeof keys)[number], string>;
  const edited = loadContent(raw);
  const editedAudiences = getAudiences(edited);
  vi.mocked(getGuideContent).mockReturnValueOnce(edited.guide);
  vi.mocked(getAudiences).mockReturnValueOnce(editedAudiences);

  const html = await renderGuide();
  expectChoices(html, edited.guide.hero.question, originalAudiences.map((choice, index) => ({
    ...choice, label: editedAudiences[index].label,
  })));
  expectInOrder(section(html, FRAGMENTS.method), ...originalFormats.flatMap(({ key, fragment }) => [
    `id="${fragment}"`, escapeText(edited.guide.method[key].title),
  ]));
  const education = section(html, FRAGMENTS.education);
  expectInOrder(education, ...edited.guide.education.items.flatMap(({ title, text }) => [
    escapeText(title), escapeText(text),
  ]));
  expect(education.match(/<li\b/g)).toHaveLength(edited.guide.education.items.length);
  expectPhotos(html, edited.guide);
});
