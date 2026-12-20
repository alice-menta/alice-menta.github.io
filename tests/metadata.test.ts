import { expect, test, vi } from 'vitest';
import { getSiteUrl } from '../astro.config.mjs';
import { getFormats, getGuideContent, getPageSeo, getSiteContent } from '../src/lib/content';
import { buildPageMetadata, buildRobotsTxt, serializeJsonLd } from '../src/lib/metadata';
import { PAGE_KEYS, FRAGMENTS, getAbsoluteUrl, getCanonicalUrl, guideFragment } from '../src/lib/routes';

const media = {
  ogImagePath: '/cover.jpg', ogImageWidth: 1200, ogImageHeight: 630,
  ogImageAlt: getSiteContent().logo.alt, portraitPath: '/portrait.jpg',
};
const origin = import.meta.env.SITE;

test.each(PAGE_KEYS)('%s uses explicit metadata and an allowlisted graph', (page) => {
  const result = buildPageMetadata(page, media, { origin });
  expect(result).toMatchObject({ ...getPageSeo(page), canonical: getCanonicalUrl(page, origin) });
  expect(result.openGraph).toMatchObject({ siteName: getSiteContent().brand, imageAlt: media.ogImageAlt });
  expect(result.twitter.card).toBe('summary_large_image');
  const person = getAbsoluteUrl(guideFragment(FRAGMENTS.profile), origin);
  const [profile, ...formats] = result.jsonLd['@graph'];
  expect(profile).toEqual({
    '@type': 'Person', '@id': person, url: person,
    name: getSiteContent().name, jobTitle: getSiteContent().role, image: getAbsoluteUrl(media.portraitPath, origin),
  });
  const expected = getFormats().map((format) => ({
    '@type': 'Service', '@id': getAbsoluteUrl(format.href, origin), url: getAbsoluteUrl(format.href, origin),
    name: format.title, serviceType: format.title, description: format.text, provider: { '@id': person },
  }));
  expect(formats).toEqual(page === 'guide' ? expected : []);
  expect(JSON.parse(result.jsonLdScript)).toEqual(result.jsonLd);
});

test('serializes script-sensitive values and declares the absolute sitemap', () => {
  const input = { name: '</script>&\u2028\u2029' };
  expect(serializeJsonLd(input)).not.toMatch(/[<>&\u2028\u2029]/);
  expect(JSON.parse(serializeJsonLd(input))).toEqual(input);
  expect(buildRobotsTxt(origin)).toContain(getAbsoluteUrl('/sitemap-index.xml', origin));
});

test('uses the final domain when SITE_URL is unset', () => {
  vi.stubEnv('SITE_URL', undefined);
  try {
    expect(getSiteUrl()).toBe('https://www.alicementabeautyconsultant.com');
  } finally { vi.unstubAllEnvs(); }
});

test('uses SITE_URL for the canonical and social images', () => {
  vi.stubEnv('SITE_URL', 'https://preview.example.test/');
  try {
    const metadata = buildPageMetadata('guide', media, { origin: getSiteUrl() });
    expect(metadata).toMatchObject({
      canonical: 'https://preview.example.test/',
      openGraph: { url: 'https://preview.example.test/', image: 'https://preview.example.test/cover.jpg' },
      twitter: { image: 'https://preview.example.test/cover.jpg' },
    });
  } finally { vi.unstubAllEnvs(); }
});

test.each([
  '', 'example.test', 'http://example.test', 'https:///example.test', 'https://',
  'https://example.test/path', 'https://example.test/.', 'https://example.test//',
  'https://example.test/?', 'https://example.test/#', 'https://user@example.test', 'https://example.test\n',
])('rejects invalid SITE_URL %j', (value) => {
  expect(() => getSiteUrl(value)).toThrow('SITE_URL must be an absolute HTTPS origin');
});
