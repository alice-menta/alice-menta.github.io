import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { beforeAll, describe, expect, it } from 'vitest';
import Directory from '../src/components/home/Directory.astro';
import Voices from '../src/components/home/Voices.astro';
import { getHomeContent, getOrderedServices, getServicesContent, homeSchema } from '../src/lib/content';
import Home from '../src/pages/index.astro';

const home = getHomeContent();
const services = getOrderedServices();
const directoryHrefs = [
  '/servizi/#consulenza',
  '/servizi/#aula',
  '/servizi/#affiancamento',
  '/servizi/#studi-medici',
];

function linksIn(markup: string): string[] {
  return Array.from(markup.matchAll(/<a\b[^>]*\bhref="([^"]+)"/g), ([, href]) => href);
}

function normalizeWhitespace(text: string): string {
  return text.replace(/\s+/g, ' ').trim();
}

function textContent(markup: string): string {
  const characters: Record<string, string> = {
    '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&apos;': "'",
  };
  const htmlText = markup.replace(/<[^>]+>/g, '').replace(/&(?:amp|lt|gt|quot|apos|#\d+);/g, (entity) => (
    characters[entity] ?? String.fromCodePoint(Number(entity.slice(2, -1)))
  ));
  return normalizeWhitespace(htmlText);
}

describe('Home', () => {
  let container: Awaited<ReturnType<typeof AstroContainer.create>>;
  let main: string;

  beforeAll(async () => {
    container = await AstroContainer.create();
    const html = await container.renderToString(Home, { partial: false });
    main = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)?.[1] ?? '';
  });

  it('renders the hero, method and closing with their CMS copy and action destinations', () => {
    const headings = [...main.matchAll(/<(h[123])\b[^>]*>(.*?)<\/\1>/gs)].map(([, tag, title]) => [
      tag, textContent(title),
    ]);
    expect(headings).toEqual([
      ['h1', home.hero.title],
      ['h2', home.method.title],
      ...home.method.steps.map(({ title }) => ['h3', title]),
      ['h2', home.directory.title],
      ...(home.voices.entries.length ? [['h2', home.voices.title]] : []),
      ['h2', home.closing.title],
    ].map(([tag, title]) => [tag, normalizeWhitespace(title)]));
    expect(linksIn(main)).toEqual(['/servizi/', '/chi-sono/', ...directoryHrefs, '/contatti/']);
    expect(main).toMatch(/data-entrance-action[^>]*>[\s\S]*data-photo-slot="portrait"/);
    expect(main).toMatch(/data-photo-slot="reception"[\s\S]*<ol\b[^>]*class="list-steps"/);
    for (const [action, href] of [
      [home.hero.action, '/servizi/'],
      [home.method.action, '/chi-sono/'],
      [home.closing.action, '/contatti/'],
    ]) {
      const link = [...main.matchAll(/<a\b[^>]*\bhref="([^"]+)"[^>]*>(.*?)<\/a>/gs)]
        .find(([, destination]) => destination === href);
      expect(textContent(link?.[2] ?? '')).toBe(normalizeWhitespace(action));
    }
  });

  it('renders one index link per service with the CMS question, title and stagger', () => {
    const list = main.match(/<ul\b[^>]*data-moment="home-directory"[^>]*>([\s\S]*?)<\/ul>/)?.[1] ?? '';
    expect(linksIn(list)).toEqual(directoryHrefs);
    const rows = [...list.matchAll(/<li\b[^>]*>(.*?)<\/li>/gs)];
    expect(rows).toHaveLength(services.length);
    rows.forEach(([row, body], index) => {
      expect(row).toContain(`--moment-index: ${index};`);
      expect(row).toContain('index-row__accent');
      expect(linksIn(body)).toEqual([directoryHrefs[index]]);
      const [question, title] = [...body.matchAll(/<span\b[^>]*class="index-row__(?:question|title) [^"]*"[^>]*>(.*?)<\/span>/gs)]
        .map(([, text]) => textContent(text));
      expect(question).toBe(normalizeWhitespace(services[index].data.question));
      expect(title).toBe(normalizeWhitespace(services[index].data.title));
    });
  });

  it('retains the four fragments when a service title is edited', async () => {
    const original = getServicesContent();
    const title = 'Updated fixture service title';
    const edited = { ...original, consulting: { ...original.consulting, title } };
    const html = await container.renderToString(Directory, {
      props: { directory: home.directory, services: getOrderedServices(edited) },
    });
    expect(linksIn(html)).toEqual(directoryHrefs);
    expect(html.match(/<a\b[^>]*>(.*?)<\/a>/s)?.[1]).toContain(title);
  });

  it.each([
    { state: 'missing', entries: undefined },
    { state: 'null', entries: null },
    { state: 'empty', entries: [] },
  ])('omits all testimonial markup when entries are $state', async ({ entries }) => {
    const { voices } = homeSchema.parse({ ...home, voices: { title: 'Fixture voices', entries } });
    expect((await container.renderToString(Voices, { props: { voices } })).trim()).toBe('');
  });

  it('renders authorized fixture quotes and their attributions in order', async () => {
    const { voices } = homeSchema.parse({
      ...home,
      voices: {
        title: 'Fixture voices',
        entries: [
          { quote: 'First fixture quote', attribution: 'First fixture attribution' },
          { quote: 'Second fixture quote', attribution: 'Second fixture attribution' },
        ],
      },
    });
    const html = await container.renderToString(Voices, { props: { voices } });
    expect(html).toContain('aria-labelledby="home-voices-heading"');
    expect(html).toContain(voices.title);
    const quotes = [...html.matchAll(/<blockquote\b[^>]*>\s*<p\b[^>]*>(.*?)<\/p>\s*<footer\b[^>]*>(.*?)<\/footer>\s*<\/blockquote>/gs)];
    expect(quotes.map(([, quote, attribution]) => ({ quote, attribution }))).toEqual(voices.entries);
  });
});
