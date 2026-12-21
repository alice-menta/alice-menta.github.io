import { readFileSync, readdirSync } from 'node:fs';
import { parse, stringify } from 'yaml';
import { expect, test } from 'vitest';
import {
  contentFile, getAreas, getAudiences, getGuidaProjects, getLatestProjects, getMenu, getProjects, loadContent,
  type RawContent,
} from '../src/lib/content';
import { AREA_KEYS, AUDIENCE_KEYS, MENU_KEYS, PAGE_KEYS } from '../src/lib/routes';

const documentKeys = [...new Set(['site', ...PAGE_KEYS])] as Array<keyof RawContent>;
const fixtures = () => Object.fromEntries(documentKeys.map((key) => [key, parse(readFileSync(contentFile(key), 'utf8'))]));
const projectFixtures = () => Object.fromEntries(readdirSync('src/content/progetti').filter((f) => f.endsWith('.yml'))
  .map((file) => [file.replace(/\.yml$/, ''), parse(readFileSync(`src/content/progetti/${file}`, 'utf8'))]));
const dump = (data: Record<string, unknown>) => Object.fromEntries(Object.entries(data).map(([key, value]) => [key, stringify(value)]));
const validate = (data: Record<string, any>, projects: Record<string, any> = projectFixtures()) =>
  loadContent(dump(data) as RawContent, dump(projects));
const inline = (slug: string, extra: Record<string, unknown> = {}) => ({
  [slug]: { title: slug, kind: 'corso', summary: 'Summary', body: ['Body'], guida: false, ...extra },
});

test('validates every production document and caches the loaded content', () => {
  expect(getAreas().map(({ key }) => key)).toEqual(AREA_KEYS);
  expect(getAudiences().map(({ key }) => key)).toEqual(AUDIENCE_KEYS);
  expect(getMenu().map(({ key }) => key)).toEqual(MENU_KEYS);
  expect(getMenu().every(({ label, href }) => label && href.startsWith('/'))).toBe(true);
  expect(getLatestProjects(1)).toHaveLength(Math.min(1, getProjects().length));
  expect(getGuidaProjects().every((project) => project.guida)).toBe(true);
});

test('accepts CMS edits: empty optional fields, reordered lists and new projects', () => {
  const data = fixtures();
  data.site.legalLine = '  ';
  data.contact.channels.chatLabel = null;
  data.home.principle.note = '';
  data.consulting.approach = null;
  data.consulting.statement = '';
  data.consulting.recipients = undefined;
  data.guida.mark.logo = null;
  data.profile.education.items = [{ title: 'Second', text: 'Entry' }, { title: 'First', text: 'Entry' }];
  const edited = validate(data);
  expect(edited.documents.site.legalLine).toBeUndefined();
  expect(edited.documents.contact.channels.chatLabel).toBeUndefined();
  expect(edited.documents.home.principle.note).toBeUndefined();
  expect(edited.documents.consulting.approach).toBeUndefined();
  expect(edited.documents.consulting.statement).toBeUndefined();
  expect(edited.documents.guida.mark.logo).toBeUndefined();
  expect(edited.documents.profile.education.items.map(({ title }) => title)).toEqual(['Second', 'First']);
});

test('sorts projects newest first, undated after dated, then by title, and takes the slug from the file name', () => {
  const projects = {
    ...inline('zeta'), ...inline('alfa'),
    ...inline('old', { date: '2025-01-01' }), ...inline('new', { date: '2026-03-02' }),
  };
  const { projects: list } = validate(fixtures(), projects);
  expect(list.map(({ slug }) => slug)).toEqual(['new', 'old', 'alfa', 'zeta']);
  expect(validate(fixtures(), {}).projects).toEqual([]);
});

test('rejects missing data, extra nested fields, multiline labels and invalid list lengths', () => {
  const data = fixtures();
  delete data.center.hero.image.alt;
  expect(() => validate(data)).toThrow('hero.image.alt');
  data.center.hero.image.alt = 'Replacement';
  data.center.hero.image.extra = 'Unexpected';
  expect(() => validate(data)).toThrow('hero.image: Unexpected fields');
  delete data.center.hero.image.extra;
  data.site.ui.open = 'Two\nlines';
  expect(() => validate(data)).toThrow('ui.open');
  data.site.ui.open = 'Open';
  data.home.thread.items = data.home.thread.items.slice(0, 2);
  expect(() => validate(data)).toThrow('thread.items');
  data.home.thread.items.push({ title: 'Third', text: 'Text' });
  data.guida.phases.items = data.guida.phases.items.slice(0, 4);
  expect(() => validate(data)).toThrow('phases.items');
});

test('rejects unknown keys, bad project fields and unsafe project file names', () => {
  const data = fixtures();
  data.people.unexpected = 'value';
  expect(() => validate(data)).toThrow('Unexpected fields');
  delete data.people.unexpected;
  expect(() => validate(data, inline('ok', { kind: 'webinar' }))).toThrow('kind');
  expect(() => validate(data, inline('ok', { date: '12/01/2026' }))).toThrow('date');
  expect(() => validate(data, inline('ok', { guida: 'yes' }))).toThrow('guida');
  expect(() => validate(data, inline('Bad Name'))).toThrow('[a-z0-9-]');
  expect(() => validate(data, inline('ok', { body: [] }))).toThrow('body');
});

test('reports a missing file without crashing', () => {
  const raw = dump(fixtures()) as Record<string, string | undefined>;
  delete raw.profile;
  expect(() => loadContent(raw as RawContent, {})).toThrow('src/content/profile.yml: $: Missing file');
});

test('rejects invalid contacts or disclosure in any document, projects included, without echoing values', () => {
  const data = fixtures();
  data.contact.channels.email = 'private..value@example.test';
  expect(() => validate(data)).toThrow('channels.email');
  data.contact.channels.email = 'private@example.test';
  data.contact.channels.phone = '+39 012 345 6789';
  data.site.logo.alt = data.contact.channels.email;
  expect(() => validate(data)).toThrow('logo.alt: plain email address');
  data.site.logo.alt = 'Replacement alt';
  data.academy.seo.description = '(012) 345-6789';
  expect(() => validate(data)).toThrow('seo.description: plain phone number');
  data.academy.seo.description = 'Edited description';
  expect(() => validate(data, inline('leak', { summary: 'Write to private@example.test' }))).toThrow('progetti/leak.yml');
});

test('sanitizes diagnostics from raw YAML and unknown keys', () => {
  const raw = Object.fromEntries(documentKeys.map((key) => [key, readFileSync(contentFile(key), 'utf8')])) as RawContent;
  const secret = 'private@example.test';
  for (const input of [`[${secret}:`, `${raw.site}\n"${secret}": unexpected\n`]) {
    expect(() => loadContent({ ...raw, site: input }, {})).toThrow(/src\/content\/site\.yml/);
    try { loadContent({ ...raw, site: input }, {}); } catch (error) {
      expect(String(error)).not.toContain(secret);
    }
  }
});
