import { readFileSync } from 'node:fs';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { afterEach, expect, test, vi } from 'vitest';
import { stringify } from 'yaml';
import Clinic from '../src/views/Clinic.astro';
import * as content from '../src/lib/content';
import * as media from '../src/lib/media';
import { AUDIENCE_KEYS, FRAGMENTS, guideFragment, localFragment } from '../src/lib/routes';

const renderClinic = async () => (await AstroContainer.create()).renderToString(Clinic);

function readHtmlText(value: string) {
  const entities: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'" };
  return value.replace(/&(amp|lt|gt|quot|#39);/g, (_, entity: string) => entities[entity]);
}

function expectInOrder(html: string, parts: readonly string[]) {
  const source = readHtmlText(html);
  let end = 0;
  for (const part of parts) {
    const position = source.indexOf(part, end);
    expect(position, `Missing or out of order: ${part}`).toBeGreaterThanOrEqual(end);
    end = position + part.length;
  }
}

function loadFixture(clinic: content.AudienceContent) {
  const keys = ['site', 'guide', ...AUDIENCE_KEYS, 'contact'] as const;
  const raw = Object.fromEntries(keys.map((key) => [key, readFileSync(content.contentFile(key), 'utf8')])) as
    Record<(typeof keys)[number], string>;
  const fixture = content.loadContent({ ...raw, clinic: stringify(clinic) });
  const getTiming = content.getTiming;
  vi.spyOn(content, 'getAudienceContent').mockImplementation((key) => fixture[key]);
  vi.spyOn(content, 'getTiming').mockImplementation((page) => getTiming(page, fixture));
  return fixture;
}

afterEach(() => vi.restoreAllMocks());

test('renders the clinic example, work and links in editorial reading order', async () => {
  const { label, hero, example, work, trust } = content.getAudienceContent('clinic');
  const { name, role, ui, action } = content.getSiteContent();
  const timing = content.getTiming('clinic');
  const html = await renderClinic();

  const headings = [...html.matchAll(/<h([12])\b[^>]*>([^<]+)<\/h\1>/g)];
  expect(headings.map(([, level, title]) => [level, readHtmlText(title)])).toEqual([
    ['1', hero.title], ['2', example.title], ['2', work.title],
  ]);
  for (const [fragment, heading] of [[FRAGMENTS.example, 'clinic-example'], [FRAGMENTS.work, 'clinic-work']]) {
    expect(html.match(new RegExp(`\\bid="${fragment}"`, 'g'))).toHaveLength(1);
    expect(html).toMatch(new RegExp(`<section[^>]*id="${fragment}"[^>]*tabindex="-1"[^>]*aria-labelledby="${heading}"`));
  }

  expectInOrder(html, [
    label, hero.title, hero.intro, hero.aim, 'data-photo-slot="office"',
    ui.exampleLabel, example.title, example.intro, example.first.title, example.first.text,
    example.next.title, example.next.text, ui.checkLabel, example.check, 'data-photo-slot="consultation"',
    work.title, ...work.items.flatMap(({ title, text }) => [title, text]), timing.title, timing.text,
    ui.methodLink, trust, name, role, ui.profileLink, action,
  ]);
  expect([...html.matchAll(/<a\b[^>]*href="([^"]+)"/g)].map(([, href]) => href)).toEqual([
    guideFragment(FRAGMENTS.method), guideFragment(FRAGMENTS.profile), localFragment(FRAGMENTS.contact),
  ]);
  expect(html).not.toContain('data-contact');
  expect(html).not.toMatch(/<hr\b/);
});

test('limits entrance and the staggered example accent to the specified elements', async () => {
  const { hero, example } = content.getAudienceContent('clinic');
  const html = await renderClinic();
  expect([...html.matchAll(/<(h1|p)\b[^>]*\bdata-entrance(?:="")?>([^<]+)</g)].map(([, tag, copy]) => [tag, readHtmlText(copy)]))
    .toEqual([['h1', hero.title], ['p', hero.intro]]);

  const moments = [...html.matchAll(/<ol\b[^>]*\bdata-moment(?:="")?[^>]*>([\s\S]*?)<\/ol>/g)];
  expect(moments).toHaveLength(1);
  expect([...moments[0][1].matchAll(/<h3\b[^>]*data-moment-item[^>]*--moment-index:\s*(\d)[^>]*>([^<]+)</g)]
    .map(([, index, title]) => [index, readHtmlText(title)])).toEqual([['0', example.first.title], ['1', example.next.title]]);

  const pictures = [...html.matchAll(/<div\b([^>]*data-photo-slot="[^"]+"[^>]*)>\s*<picture[\s\S]*?(<img\b[^>]*>)\s*<\/picture>/g)];
  expect(pictures).toHaveLength(2);
  const [[, office, officeImage], [, consultation, consultationImage]] = pictures;
  expect(office).toContain('data-entrance-media');
  expect(readHtmlText(officeImage)).toContain(`alt="${hero.image.alt}"`);
  expect(officeImage).toContain('loading="eager"');
  expect(officeImage).toContain('fetchpriority="high"');
  expect(consultation).not.toContain('data-entrance-media');
  expect(readHtmlText(consultationImage)).toContain(`alt="${example.image.alt}"`);
  expect(consultationImage).toContain('loading="lazy"');
  expect(consultationImage).toContain('decoding="async"');
  expect(html.match(/fetchpriority="high"/g)).toHaveLength(1);
});

test('renders long titles, edited responsibilities and work order, and a small replacement photo', async () => {
  const clinic = structuredClone(content.getAudienceContent('clinic'));
  clinic.hero.title = 'Accoglienza & organizzazione in uno studio medico con un titolo che occupa più righe';
  clinic.example.first.title = 'Primo passaggio organizzativo con una descrizione del ruolo più lunga';
  clinic.example.next.title = 'Secondo passaggio relativo alle domande da rivolgere al medico';
  clinic.example.image = { src: '/media/fixture/Small.WebP', alt: 'Immagine sostitutiva per la prova editoriale' };
  clinic.work.items = [clinic.work.items[1], { title: 'Un altro compito', text: 'Una nuova attività di prova.' }, clinic.work.items[0]];
  clinic.duration = 'La durata specifica viene concordata con lo studio.';
  const fixture = loadFixture(clinic);
  const getImage = media.resolveMediaAsset;
  const replacement = { src: '/small-fixture.webp', width: 137, height: 83, format: 'webp' } as const;
  const assets = { [`/src/assets${clinic.example.image.src}`]: async () => ({ default: replacement }) };
  const resolvePhoto = vi.spyOn(media, 'resolveMediaAsset').mockImplementation((src, context) =>
    getImage(src, context, src === clinic.example.image.src ? assets : undefined));
  const html = await renderClinic();

  expectInOrder(html, [
    clinic.hero.title, clinic.example.first.title, clinic.example.first.text,
    clinic.example.next.title, clinic.example.next.text,
    ...clinic.work.items.map(({ title }) => title), fixture.guide.timing.title, clinic.duration,
  ]);
  expect(readHtmlText(html)).not.toContain(fixture.guide.timing.text);
  expect(resolvePhoto).toHaveBeenCalledWith(clinic.example.image.src, {
    document: content.contentFile('clinic'), field: 'example.image',
  });
  for (const breakpoint of ['mobile', 'tablet', 'desktop']) {
    expect(html).toContain(`--photo-width-${breakpoint}:137px`);
    expect(html).toContain(`--photo-ratio-${breakpoint}:${137 / 83}`);
  }
  const image = html.match(/<img\b[^>]*alt="Immagine sostitutiva per la prova editoriale"[^>]*>/)?.[0];
  expect(image).toContain('width="137"');
  expect(image).toContain('height="83"');
  expect(image).toContain('137px');
});

test.each([undefined, '   '])('uses the common timing answer when the clinic duration is %j', async (duration) => {
  const fixture = loadFixture({ ...content.getAudienceContent('clinic'), duration });
  const html = await renderClinic();

  expectInOrder(html, [fixture.guide.timing.title, fixture.guide.timing.text, fixture.site.ui.methodLink]);
});
