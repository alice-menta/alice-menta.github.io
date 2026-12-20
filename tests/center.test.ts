import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { expect, test, vi } from 'vitest';
import { stringify } from 'yaml';
import { contentFile, getAudienceContent, getSiteContent, getTiming } from '../src/lib/content';
import { resolveMediaAsset } from '../src/lib/media';
import { FRAGMENTS, guideFragment, localFragment } from '../src/lib/routes';

async function renderCenter() {
  const { default: Center } = await import('../src/views/Center.astro');
  const container = await AstroContainer.create();
  return container.renderToString(Center);
}

function expectOrder(html: string, parts: readonly string[]) {
  let end = 0;
  for (const part of parts) {
    const position = html.indexOf(part, end);
    expect(position, `Expected ${part} after character ${end}`).toBeGreaterThanOrEqual(end);
    end = position + part.length;
  }
}

test('renders the opening, reception handoff and signed work in reading order', async () => {
  const { label, hero, example, work, trust } = getAudienceContent('center');
  const { ui, name, role, action } = getSiteContent();
  const timing = getTiming('center');
  const html = await renderCenter();

  expect(html.match(/<h1\b/g)).toHaveLength(1);
  expect(html.match(/ data-entrance(?=[\s=>])/g)).toHaveLength(2);
  expectOrder(html, [
    label, hero.title, hero.intro, hero.aim, 'data-photo-slot="arch"',
    ui.exampleLabel, example.title, example.intro, 'data-photo-slot="reception"',
    example.first.title, example.first.text, example.next.title, example.next.text, ui.checkLabel, example.check,
    work.title, ...work.items.flatMap(({ title, text }) => [title, text]),
    timing.title, timing.text, `href="${guideFragment(FRAGMENTS.method)}"`, ui.methodLink,
    trust, name, role, `href="${guideFragment(FRAGMENTS.profile)}"`, ui.profileLink,
    `href="${localFragment(FRAGMENTS.contact)}"`, action,
  ]);
  for (const fragment of [FRAGMENTS.example, FRAGMENTS.work]) {
    const target = html.match(new RegExp(`<section[^>]*id="${fragment}"[^>]*>`, 'g'));
    expect(target).toHaveLength(1);
    expect(target?.[0]).toContain('tabindex="-1"');
    const headingId = target?.[0].match(/aria-labelledby="([^"]+)"/)?.[1];
    expect(html).toMatch(new RegExp(`<h2[^>]*class="[^"]*target-heading[^"]*"[^>]*id="${headingId}"`));
  }
  const steps = html.match(/<ol\b[^>]*data-moment[^>]*>[\s\S]*?<\/ol>/)?.[0] ?? '';
  expect(steps.match(/<li\b/g)).toHaveLength(2);
  expect(steps.match(/data-moment-item/g)).toHaveLength(2);
  expectOrder(steps, ['--moment-index: 0', example.first.title, '--moment-index: 1', example.next.title]);
  expect(html).not.toContain('data-contact');
});

test('uses one hero priority and bounds both responsive crops by the source', async () => {
  const { hero, example } = getAudienceContent('center');
  const html = await renderCenter();
  const images = html.match(/<img\b[^>]*>/g) ?? [];
  expect(images).toHaveLength(2);
  expect(images[0]).toContain('fetchpriority="high"');
  expect(images[0]).toContain('loading="eager"');
  expect(images[1]).toContain('loading="lazy"');
  expect(images[1]).toContain('decoding="async"');
  expect(html.match(/fetchpriority="high"/g)).toHaveLength(1);

  const crops = [
    { slot: 'arch', field: 'hero.image', photo: hero.image, ratios: [4 / 3, 2, 4 / 5], positions: ['64% 0%', '60% 0%', '72% 45%'] },
    { slot: 'reception', field: 'example.image', photo: example.image, ratios: [3 / 2, 4 / 5, 4 / 5], positions: ['60% 70%', '60% 100%', '60% 100%'] },
  ];
  for (const [index, { slot, field, photo, ratios, positions }] of crops.entries()) {
    const frame = html.match(new RegExp(`<div[^>]*data-photo-slot="${slot}"[^>]*>`))?.[0] ?? '';
    expect(frame).toContain('photo-frame--cover');
    expect(frame.includes('data-entrance-media')).toBe(slot === 'arch');
    expect(images[index]).toContain(`alt="${photo.alt}"`);
    const source = await resolveMediaAsset(photo.src, { document: contentFile('center'), field });
    for (const [i, breakpoint] of ['mobile', 'tablet', 'desktop'].entries()) {
      expect(frame).toContain(`--photo-ratio-${breakpoint}:${ratios[i]};`);
      expect(frame).toContain(`--photo-position-${breakpoint}:${positions[i]}`);
      const width = Number(frame.match(new RegExp(`--photo-width-${breakpoint}:([\\d.]+)px`))?.[1]);
      const cap = slot === 'reception' && breakpoint === 'desktop' ? 420 : Infinity;
      expect(width).toBeCloseTo(Math.min(source.width, source.height * ratios[i], cap));
    }
    const width = Number(images[index].match(/\bwidth="(\d+)"/)?.[1]);
    expect(width).toBeGreaterThan(0);
    expect(width).toBeLessThanOrEqual(Math.min(source.width, 1440));
  }
});

test.each(['Time agreed with the team', ' ', null, undefined])(
  'renders edited work items and timing from an isolated CMS document (%s)',
  async (duration) => {
    const center = getAudienceContent('center');
    const replacement = { title: 'Edited activity heading', text: 'Edited activity description.' };
    const items = [replacement, ...center.work.items.toReversed().slice(0, 1)];
    const common = getTiming('guide');
    const fixture = stringify({ ...center, duration, work: { ...center.work, items } });
    vi.resetModules();
    vi.doMock('../src/content/center.yml?raw', () => ({ default: fixture }));
    try {
      const html = await renderCenter();
      const work = html.match(new RegExp(`<section[^>]*id="${FRAGMENTS.work}"[\\s\\S]*?<\\/section>`))?.[0] ?? '';
      expect(work.match(/<li\b/g)).toHaveLength(items.length);
      expectOrder(work, [...items.flatMap(({ title, text }) => [title, text]), common.title, duration?.trim() || common.text]);
      if (duration?.trim()) expect(work).not.toContain(common.text);
    } finally {
      vi.doUnmock('../src/content/center.yml?raw');
      vi.resetModules();
    }
  },
);
