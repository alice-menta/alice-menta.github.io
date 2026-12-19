import { readFileSync } from 'node:fs';
import { parse, stringify } from 'yaml';
import { expect, test } from 'vitest';
import { contentFile, getAudiences, getFormats, getGuideContent, getTiming, loadContent } from '../src/lib/content';
import { AUDIENCE_KEYS, FORMAT_FRAGMENTS, FORMAT_KEYS } from '../src/lib/routes';

const keys = ['site', 'guide', ...AUDIENCE_KEYS, 'contact'] as const;
const fixtures = () => Object.fromEntries(keys.map((key) => [key, parse(readFileSync(contentFile(key), 'utf8'))]));
const validate = (data: ReturnType<typeof fixtures>) => loadContent(
  Object.fromEntries(keys.map((key) => [key, stringify(data[key])])) as Record<(typeof keys)[number], string>,
);

test('validates production content recursively and caches it', () => {
  expect(getGuideContent()).toBe(getGuideContent());
  expect(getAudiences().map(({ key }) => key)).toEqual(AUDIENCE_KEYS);
  expect(getFormats().map(({ fragment }) => fragment)).toEqual(FORMAT_KEYS.map((key) => FORMAT_FRAGMENTS[key]));
});

test('accepts CMS edits while preserving destinations, list order and the timing title', () => {
  const data = fixtures();
  data.center.label = 'A long editorial label '.repeat(8).trim();
  data.guide.method.consulting.title = 'Updated format';
  data.guide.education.items = [{ title: 'Second', text: 'Entry' }, { title: 'First', text: 'Entry' }];
  data.center.duration = 'Specific answer';
  data.clinic.duration = '  ';
  data.contact.channels.chatLabel = null;
  data.contact.channels.reply = ' ';
  delete data.site.legalLine;

  const edited = validate(data);
  expect(getAudiences(edited)[0]).toMatchObject({ href: getAudiences()[0].href, label: data.center.label });
  expect(getFormats(edited.guide)[0]).toMatchObject({ title: 'Updated format', fragment: FORMAT_FRAGMENTS.consulting });
  expect(edited.guide.education.items).toEqual(data.guide.education.items);
  expect(getTiming('center', edited)).toEqual({ title: edited.guide.timing.title, text: 'Specific answer' });
  expect(getTiming('clinic', edited)).toEqual(edited.guide.timing);
  expect(edited.contact.channels.chatLabel).toBeUndefined();
  expect(edited.contact.channels.reply).toBeUndefined();
  expect(edited.site.legalLine).toBeUndefined();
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
  data.center.work.items = [];
  expect(() => validate(data)).toThrow('work.items');
});

test('rejects invalid contacts or disclosure in other fields without echoing values', () => {
  const data = fixtures();
  data.contact.channels.email = 'private..value@example.test';
  data.contact.channels.phone = '+39 123 456\n';
  expect(() => validate(data)).toThrow('channels.email');
  data.contact.channels.email = 'private@example.test';
  expect(() => validate(data)).toThrow('channels.phone');
  data.contact.channels.phone = '+39 012 345 6789';
  data.site.logo.alt = data.contact.channels.email;
  expect(() => validate(data)).toThrow('logo.alt: plain email address');
  data.site.logo.alt = 'Replacement alt';
  data.clinic.seo.description = '(012) 345-6789';
  expect(() => validate(data)).toThrow('seo.description: plain phone number');
  data.clinic.seo.description = 'Edited description';
  data.contact.privacy.providerUrl = 'https://name:secret@example.test';
  expect(() => validate(data)).toThrow('privacy.providerUrl');
});

test('sanitizes diagnostics from raw YAML and unknown keys', () => {
  const raw = Object.fromEntries(keys.map((key) => [key, readFileSync(contentFile(key), 'utf8')])) as Parameters<typeof loadContent>[0] & object;
  const secret = 'private@example.test';
  for (const input of [`[${secret}:`, `${raw.site}\n"${secret}": unexpected\n`]) {
    expect(() => loadContent({ ...raw, site: input })).toThrow(/src\/content\/site\.yml/);
    try { loadContent({ ...raw, site: input }); } catch (error) {
      expect(String(error)).not.toContain(secret);
    }
  }
});
