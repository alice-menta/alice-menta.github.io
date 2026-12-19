import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { beforeAll, describe, expect, it } from 'vitest';
import ServiceChapter from '../src/components/services/ServiceChapter.astro';
import ServiceFaq from '../src/components/services/ServiceFaq.astro';
import { getOrderedServices, getServicesContent, servicesSchema } from '../src/lib/content';
import { computeCandidateWidths, computeSlotSizes } from '../src/lib/media';
import { ROUTES } from '../src/lib/routes';
import ServicesPage from '../src/pages/servizi/index.astro';

const content = getServicesContent();
const chapters = getOrderedServices();
let container: AstroContainer;
let main: string;

beforeAll(async () => {
  container = await AstroContainer.create();
  const html = await container.renderToString(ServicesPage);
  main = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)?.[1] ?? '';
  expect(main).not.toBe('');
});

describe('Services page', () => {
  it('links the local index to four distinct, focusable chapters in canonical order', () => {
    const index = main.match(/<nav\b[^>]*class="services-index"[^>]*>([\s\S]*?)<\/nav>/)?.[1] ?? '';
    const links = Array.from(index.matchAll(/<a\b[^>]*href="(#[^"]+)"/g), (match) => match[1]);
    const targets = Array.from(main.matchAll(/<section\b[^>]*\bid="([^"]+)"[^>]*tabindex="-1"/g), (match) => match[1]);

    expect(links).toEqual(chapters.map(({ inPageHref }) => inPageHref));
    expect(targets).toEqual(chapters.map(({ fragment }) => fragment));
    expect(new Set(targets).size).toBe(4);
    expect(main.match(/<h1\b/g)).toHaveLength(1);
    expect(main.match(new RegExp(`href="${ROUTES.contact}"`, 'g'))).toHaveLength(2);
  });

  it('renders the prescribed photo slots and prioritizes only the hero', () => {
    const slots = Array.from(main.matchAll(/data-photo-slot="([^"]+)"/g), (match) => match[1]);
    expect(slots).toEqual(['arch', 'consultation', 'workshop', 'entrance', 'office']);
    expect(main.match(/fetchpriority="high"/g)).toHaveLength(1);
    expect(main.match(/loading="lazy"/g)).toHaveLength(chapters.length);
    expect(main.match(/<details\b/g)).toHaveLength(content.faq.items.length);
  });

  it('keeps the chapter reading order appropriate for mobile', () => {
    const sections = [...main.matchAll(/<section\b[^>]*\btabindex="-1"[^>]*>([\s\S]*?)<\/section>/g)];
    const readingOrder = sections.map(([, html]) =>
      Array.from(html.matchAll(/<(h2|h3|p|picture|ul)\b/g), (match) => match[1]),
    );

    expect(readingOrder).toEqual([
      ['h2', 'p', 'p', 'picture', 'h3', 'ul'],
      ['h2', 'p', 'p', 'picture', 'h3', 'ul'],
      ['h2', 'p', 'picture', 'p', 'h3', 'ul'],
      ['h2', 'p', 'p', 'h3', 'ul', 'picture'],
    ]);
  });

  it('renders edited chapter titles and activity order without changing the route fragment', async () => {
    const edited = servicesSchema.parse({
      ...content,
      classroom: {
        ...content.classroom,
        title: 'Revised workshop',
        items: ['Review the example', 'Compare the responses'],
      },
    });
    const original = chapters[1];
    const service = getOrderedServices(edited)[1];
    const html = await container.renderToString(ServiceChapter, { props: { service } });

    expect(service.inPageHref).toBe(original.inPageHref);
    expect(html).toContain(`id="${original.fragment}"`);
    expect(html).toMatch(/<h2\b[^>]*>Revised workshop<\/h2>/);
    expect(Array.from(html.matchAll(/<li\b[^>]*>([^<]*)<\/li>/g), (match) => match[1])).toEqual(edited.classroom.items);
    expect(html.indexOf('data-photo-slot="workshop"')).toBeLessThan(html.indexOf('class="list-ruled"'));
  });

  it('renders edited FAQ entries as independent, initially closed native disclosures', async () => {
    const edited = servicesSchema.parse({
      ...content,
      faq: {
        title: 'Workshop questions',
        items: [
          { title: 'First question', text: 'First answer' },
          { title: 'Second question', text: 'Second answer' },
          { title: 'Third question', text: 'Third answer' },
        ],
      },
    });
    const html = await container.renderToString(ServiceFaq, { props: { faq: edited.faq } });
    const disclosures = [...html.matchAll(/<details\b([^>]*)>([\s\S]*?)<\/details>/g)];

    expect(disclosures).toHaveLength(edited.faq.items.length);
    for (const [index, [, attributes, body]] of disclosures.entries()) {
      expect(attributes).not.toMatch(/\s(?:name|open)(?:=|\s|$)/);
      expect(body).toMatch(/^\s*<summary\b/);
      expect(body).toContain(edited.faq.items[index].title);
      expect(body).toContain(`<p>${edited.faq.items[index].text}</p>`);
    }
  });

  it('retains the intrinsic bound for a small workshop upload', () => {
    const smallPhoto = { width: 96, height: 72 };

    expect(computeCandidateWidths(smallPhoto.width, 'workshop')).toEqual([smallPhoto.width]);
    const sizes = computeSlotSizes('workshop', smallPhoto).split(',').map((size) => size.trim().split(' ').at(-1));
    expect(sizes).toEqual(['96px', '96px', '96px']);
  });
});
