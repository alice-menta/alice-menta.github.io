import { expect, test } from 'vitest';
import { getFormats, getGuideContent, getPageSeo, getSiteContent } from '../src/lib/content';
import { buildPageMetadata, buildRobotsTxt, serializeJsonLd } from '../src/lib/metadata';
import { PAGE_KEYS, FRAGMENTS, getAbsoluteUrl, getCanonicalUrl, guideFragment } from '../src/lib/routes';

const media = {
  ogImagePath: '/cover.jpg', ogImageWidth: 1200, ogImageHeight: 630,
  ogImageAlt: getGuideContent().profile.image.alt, portraitPath: '/portrait.jpg', faviconPath: '/favicon.png',
};

test.each(PAGE_KEYS)('%s uses explicit metadata and an allowlisted graph', (page) => {
  const result = buildPageMetadata(page, media);
  expect(result).toMatchObject({ ...getPageSeo(page), canonical: getCanonicalUrl(page) });
  expect(result.openGraph).toMatchObject({ siteName: getSiteContent().brand, imageAlt: media.ogImageAlt });
  expect(result.twitter.card).toBe('summary_large_image');
  const person = getAbsoluteUrl(guideFragment(FRAGMENTS.profile));
  const [profile, ...formats] = result.jsonLd['@graph'];
  expect(profile).toEqual({
    '@type': 'Person', '@id': person, url: person,
    name: getSiteContent().name, jobTitle: getSiteContent().role, image: getAbsoluteUrl(media.portraitPath),
  });
  const expected = getFormats().map((format) => ({
    '@type': 'Service', '@id': getAbsoluteUrl(format.href), url: getAbsoluteUrl(format.href),
    name: format.title, serviceType: format.title, description: format.text, provider: { '@id': person },
  }));
  expect(formats).toEqual(page === 'guide' ? expected : []);
  expect(JSON.parse(result.jsonLdScript)).toEqual(result.jsonLd);
});

test('serializes script-sensitive values and declares the absolute sitemap', () => {
  const input = { name: '</script>&\u2028\u2029' };
  expect(serializeJsonLd(input)).not.toMatch(/[<>&\u2028\u2029]/);
  expect(JSON.parse(serializeJsonLd(input))).toEqual(input);
  expect(buildRobotsTxt()).toContain(getAbsoluteUrl('/sitemap-index.xml'));
});
