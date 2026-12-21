import { expect, test } from 'vitest';
import {
  AREA_KEYS, AUDIENCE_KEYS, FRAGMENTS, LEGACY_ALIASES, MENU_KEYS, PAGE_KEYS, PAGE_SLUGS,
  getPageFragmentPath, getPagePath, getProjectPath,
} from '../src/lib/routes';

test('maps every page key to its contract route', () => {
  expect(PAGE_KEYS.map(getPagePath)).toEqual([
    '/', '/chi-sono/', '/consulenza-strategica/', '/persone-e-leadership/', '/formazione/', '/metodo-guida/',
    '/affiancamento/', '/contatti/', '/centri-estetici/', '/studi-medici/', '/societa-di-formazione/', '/progetti/',
  ]);
  expect(new Set(Object.values(PAGE_SLUGS)).size).toBe(Object.keys(PAGE_SLUGS).length);
  expect(getProjectPath('libro')).toBe('/progetti/libro/');
});

test('orders the menu, areas and audiences as the brief asks', () => {
  expect(MENU_KEYS).toEqual(['home', 'profile', 'consulting', 'people', 'training', 'guida', 'onsite', 'contact']);
  expect(AREA_KEYS).toEqual(['consulting', 'people', 'training', 'onsite']);
  expect(AUDIENCE_KEYS).toEqual(['center', 'clinic', 'academy']);
});

test('keeps the required fragments and only the two legacy redirects', () => {
  expect(getPageFragmentPath('profile', FRAGMENTS.education)).toBe('/chi-sono/#formazione');
  expect(getPageFragmentPath('contact', FRAGMENTS.privacy)).toBe('/contatti/#privacy');
  expect(FRAGMENTS.contact).toBe('parliamone');
  expect(LEGACY_ALIASES.map(({ slug, target }) => [slug, target])).toEqual([['home-page', '/'], ['servizi', '/#aree']]);
  for (const { slug } of LEGACY_ALIASES) expect(Object.values(PAGE_SLUGS)).not.toContain(slug);
});
