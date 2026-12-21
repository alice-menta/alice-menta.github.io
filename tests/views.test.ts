import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { expect, test } from 'vitest';
import Area from '../src/views/Area.astro';
import Audience from '../src/views/Audience.astro';
import Contact from '../src/views/Contact.astro';
import Guida from '../src/views/Guida.astro';
import Home from '../src/views/Home.astro';
import Profile from '../src/views/Profile.astro';
import Project from '../src/views/Project.astro';
import Projects from '../src/views/Projects.astro';
import * as content from '../src/lib/content';
import { AREA_KEYS, AUDIENCE_KEYS, FRAGMENTS } from '../src/lib/routes';

const render = async (component: any, props: Record<string, unknown> = {}) =>
  (await AstroContainer.create()).renderToString(component, { props });

function expectStructure(html: string, fragments: string[] = [], contact = false) {
  expect(html.match(/<h1\b/g)).toHaveLength(1);
  const levels = [...html.matchAll(/<h([1-6])\b/g)].map(([, level]) => Number(level));
  expect(levels[0]).toBe(1);
  levels.forEach((level, index) => { if (index) expect(level - levels[index - 1]).toBeLessThanOrEqual(1); });
  for (const fragment of fragments) {
    const target = html.match(new RegExp(`<section[^>]*id="${fragment}"[^>]*>`));
    expect(target, `fragment ${fragment}`).not.toBeNull();
    expect(target?.[0]).toContain('tabindex="-1"');
  }
  const labels = [...html.matchAll(/aria-labelledby="([^"]+)"/g)].map(([, id]) => id);
  for (const id of new Set(labels)) expect(html).toMatch(new RegExp(`id="${id}"`));
  expect(html).not.toMatch(/<hr\b/);
  if (!contact) expect(html).not.toContain('data-contact=');
  expect(html.match(/fetchpriority="high"/g)?.length ?? 0).toBeLessThanOrEqual(1);
}

test('home: hero, principle moment, areas, thread, GUIDA band and audiences', async () => {
  const home = content.getHomeContent();
  const html = await render(Home);
  expectStructure(html, [FRAGMENTS.areas, FRAGMENTS.audiences]);
  expect(html.match(/data-theme="guida"/g)).toHaveLength(1);
  expect(html.match(/data-moment(?![-\w])/g)).toHaveLength(1);
  expect(html.match(/<li class="link-card">/g)).toHaveLength(4 + 3 + (content.hasProjects() && home.projects ? Math.min(3, content.getProjects().length) : 0));
  expect(html).toContain(home.guida.action);
  expect(html.match(/ data-entrance(?=[\s=>])/g)).toHaveLength(2);
});

test('profile: story, field, principle and the education fragment', async () => {
  const html = await render(Profile);
  expectStructure(html, [FRAGMENTS.education]);
  expect(html).toContain(content.getProfileContent().education.items[0].title);
});

test.each(AREA_KEYS)('area %s: intro, topics and aim in order', async (page) => {
  const area = content.getAreaContent(page);
  const html = await render(Area, { page });
  expectStructure(html);
  let at = 0;
  for (const part of [area.hero.title, area.intro.title, area.topics.title, area.aim.title]) {
    const found = html.indexOf(part, at);
    expect(found, part).toBeGreaterThanOrEqual(at);
    at = found;
  }
  expect(html.includes('data-moment')).toBe(!!area.statement);
  // Formazione carries the GUIDA reference, the other areas do not.
  expect(html.includes('data-theme="guida"')).toBe(page === 'training');
});

test('guida: own theme, logo or written mark, four-letter tiles, five static phases and the method sections', async () => {
  const guida = content.getGuidaContent();
  const html = await render(Guida);
  expectStructure(html, [FRAGMENTS.ream, FRAGMENTS.phases]);
  // Phases are static text: no disclosure to open.
  expect(html).not.toMatch(/<(details|summary)\b/);
  expect(html.match(/class="phase"/g)).toHaveLength(5);
  for (const phase of guida.phases.items) expect(html).toContain(phase.text);
  expect(html.match(/class="ream-tile"/g)?.length ?? 0).toBe(guida.ream.items.length);
  expect(html).toContain(guida.mark.logo ? 'data-photo-slot="mark"' : 'guida-mark__word');
  for (const id of ['origin-title', 'levels-title', 'convictions-title']) expect(html).toContain(`id="${id}"`);
  expect(html.match(/class="steps-item"/g)?.length ?? 0).toBe(guida.levels.items.length);
  expect(html).toContain(guida.quote.split('. ')[0]);
});

test.each(AUDIENCE_KEYS)('audience %s: opening, example and work with their fragments', async (page) => {
  const { hero, example, work } = content.getAudienceContent(page);
  const html = await render(Audience, { page });
  expectStructure(html, [FRAGMENTS.example, FRAGMENTS.work]);
  for (const part of [hero.title, hero.aim, example.title, example.first.title, example.check, work.title]) expect(html).toContain(part);
  expect(html.match(/<ol\b[^>]*data-moment/g)).toHaveLength(1);
});

test('contact: hero, one contact section and the privacy block', async () => {
  const html = await render(Contact);
  expectStructure(html, [FRAGMENTS.contact, FRAGMENTS.privacy], true);
  expect(html.match(/data-contact="/g)).toHaveLength(1);
});

test.skipIf(!content.hasProjects())('projects index and entries', async () => {
  const index = await render(Projects);
  expectStructure(index);
  const [first] = content.getProjects();
  expect(index).toContain(first.title);
  expect(index).toContain(`href="/progetti/${first.slug}/"`);
  const entry = await render(Project, { slug: first.slug });
  expectStructure(entry);
  for (const paragraph of first.body) expect(entry).toContain(paragraph);
});
