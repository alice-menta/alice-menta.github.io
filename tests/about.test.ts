import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { beforeAll, describe, expect, it } from 'vitest';
import AboutTraining from '../src/components/about/AboutTraining.astro';
import { getAboutContent, getSiteContent, type PairContent } from '../src/lib/content';
import { FRAGMENTS, getPagePath } from '../src/lib/routes';
import AboutPage from '../src/pages/chi-sono/index.astro';

const about = getAboutContent();
const site = getSiteContent();

function normalizeWhitespace(text: string): string {
  return text.replace(/\s+/gu, ' ').trim();
}

function htmlText(html: string): string {
  const text = html.replace(/<[^>]+>/g, ' ')
    .replace(/&(?:amp|lt|gt|quot|apos|#39);/g, (entity) => ({
      '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&apos;': "'", '&#39;': "'",
    })[entity] ?? entity);
  return normalizeWhitespace(text);
}

function elements(html: string, tag: string) {
  return [...html.matchAll(new RegExp(`<${tag}\\b[^>]*>([\\s\\S]*?)</${tag}>`, 'g'))];
}

function expectPairs(html: string, titleTag: string, textTag: string, items: PairContent[]) {
  expect(elements(html, titleTag).map(([, inner]) => htmlText(inner)))
    .toEqual(items.map(({ title }) => normalizeWhitespace(title)));
  expect(elements(html, textTag).map(([, inner]) => htmlText(inner)))
    .toEqual(items.map(({ text }) => normalizeWhitespace(text)));
}

describe('About page', () => {
  let chapters: string[];

  beforeAll(async () => {
    const container = await AstroContainer.create();
    const page = await container.renderToString(AboutPage, {
      request: new Request(`https://example.test${getPagePath('about')}`),
    });
    const main = elements(page, 'main')[0][1];
    chapters = elements(main, 'section').map(([section]) => section);
  });

  it('renders the editorial headings and CMS copy in mobile reading order', () => {
    const [hero, vision, values, training, closing] = chapters;
    expect(elements(hero, 'h1').map(([, inner]) => htmlText(inner))).toEqual([normalizeWhitespace(about.hero.title)]);
    expect([vision, values, training, closing].map((chapter) => htmlText(elements(chapter, 'h2')[0][1])))
      .toEqual([about.vision.title, about.values.title, about.training.title, about.closing.title].map(normalizeWhitespace));

    const lead = [site.role, about.hero.intro, about.hero.action, about.hero.text].map(normalizeWhitespace);
    expect(htmlText(hero)).toContain(lead.join(' '));
    expect(hero).toContain(`href="#${FRAGMENTS.training}"`);
    expect(hero).toContain('data-entrance-action');
    expect(closing).toContain('surface-stone');
    expect(closing).toContain(`href="${getPagePath('services')}"`);
    expect(htmlText(closing)).toContain(normalizeWhitespace(about.closing.action));
  });

  it('renders both CMS photos with the correct slots, alt text and loading priorities', () => {
    const [hero, , values] = chapters;
    expect(hero).toContain('data-photo-slot="lecture"');
    expect(hero).toContain('data-entrance-media');
    expect(values).toContain('data-photo-slot="speaker"');
    const lecture = hero.match(/<img\b[^>]*>/)?.[0] ?? '';
    const speaker = values.match(/<img\b[^>]*>/)?.[0] ?? '';
    expect(htmlText(lecture.match(/\balt="([^"]*)"/)?.[1] ?? '')).toBe(normalizeWhitespace(about.hero.image.alt));
    expect(htmlText(speaker.match(/\balt="([^"]*)"/)?.[1] ?? '')).toBe(normalizeWhitespace(about.values.image.alt));
    expect(lecture).toContain('loading="eager"');
    expect(lecture).toContain('fetchpriority="high"');
    expect(speaker).toContain('loading="lazy"');
    expect(speaker).toContain('decoding="async"');
    expect(speaker).not.toContain('fetchpriority="high"');
  });

  it('renders each principle and value as a visible definition with ordered vision hooks', () => {
    const [, vision, values] = chapters;
    expect(vision).toContain('data-moment="about-vision"');
    const terms = elements(vision, 'dt');
    expect(terms).toHaveLength(3);
    terms.forEach(([term], index) => {
      expect(term).toContain('data-moment-item');
      expect(term).toContain(`--moment-index: ${index};`);
    });
    expectPairs(vision, 'dt', 'dd', about.vision.lines);
    expectPairs(values, 'dt', 'dd', about.values.items);
  });

  it('keeps the full training list visible at the focusable fragment', () => {
    const [, , , training] = chapters;
    expect(training).toContain(`id="${FRAGMENTS.training}"`);
    expect(training).toContain('tabindex="-1"');
    expect(training).not.toMatch(/<details\b|\s(?:hidden|aria-hidden="true")\b/);
    expectPairs(training, 'h3', 'p', about.training.items);
  });

  it('renders an edited training list in CMS order', async () => {
    const training = {
      title: 'Updated training',
      items: [
        { title: 'Workshop', text: 'Practice with real examples.' },
        { title: 'Study & reflection', text: 'Reflect on what worked across teams with < 10 people.' },
      ],
    };
    const container = await AstroContainer.create();
    const html = await container.renderToString(AboutTraining, { props: { training } });
    expect(htmlText(elements(html, 'h2')[0][1])).toBe(training.title);
    expectPairs(html, 'h3', 'p', training.items);
  });
});
