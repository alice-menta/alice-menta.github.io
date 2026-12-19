import { describe, expect, it } from 'vitest';
import { getHomeContent, getPageSeo, getServicesContent, getSiteContent } from '../src/lib/content';
import {
  THEME_COLOR,
  buildLegacyAliasData,
  buildPageMetadata,
  buildRobotsTxt,
  serializeJsonLd,
} from '../src/lib/metadata';
import { PAGE_KEYS, SITE_ORIGIN } from '../src/lib/routes';

const SAMPLE_ASSETS = {
  ogImagePath: '/_astro/portrait.og.jpg',
  ogImageWidth: 1200,
  ogImageHeight: 630,
  ogImageAlt: getHomeContent().hero.image.alt,
  portraitPath: '/_astro/portrait.960.jpg',
  faviconPath: '/favicon.png',
};

describe('Metadata, structured data, robots, and legacy alias', () => {
  it('builds exact SEO title, description, canonical, and OG/Twitter tags for all four pages', () => {
    const site = getSiteContent();

    for (const page of PAGE_KEYS) {
      const seo = getPageSeo(page);
      const model = buildPageMetadata(page, SAMPLE_ASSETS);

      expect(model.title).toBe(seo.title);
      expect(model.description).toBe(seo.description);
      expect(model.themeColor).toBe(THEME_COLOR);
      expect(model.canonical.startsWith(SITE_ORIGIN)).toBe(true);
      expect(model.canonical.endsWith('/')).toBe(true);

      expect(model.openGraph.type).toBe('website');
      expect(model.openGraph.locale).toBe('it_IT');
      expect(model.openGraph.siteName).toBe(site.brand);
      expect(model.openGraph.url).toBe(model.canonical);
      expect(model.openGraph.image).toBe(`${SITE_ORIGIN}/_astro/portrait.og.jpg`);
      expect(model.openGraph.imageWidth).toBe(1200);
      expect(model.openGraph.imageHeight).toBe(630);
      expect(model.openGraph.imageAlt).toBe(SAMPLE_ASSETS.ogImageAlt);

      expect(model.twitter.card).toBe('summary_large_image');
      expect(model.twitter.image).toBe(model.openGraph.image);
      expect(model.twitter.imageAlt).toBe(model.openGraph.imageAlt);
    }
  });

  it('includes Person JSON-LD on every page and limits Service JSON-LD to the services page', () => {
    const services = getServicesContent();

    for (const page of PAGE_KEYS) {
      const model = buildPageMetadata(page, SAMPLE_ASSETS);
      const graph = model.jsonLd['@graph'];

      const person = graph.find((node) => node['@type'] === 'Person');
      expect(person).toBeDefined();
      expect(person).toEqual({
        '@type': 'Person',
        '@id': `${SITE_ORIGIN}/#alice`,
        name: 'Alice Menta',
        jobTitle: 'Clinic Manager, formatrice e consulente',
        email: 'alicementa81@gmail.com',
        telephone: '+393473096150',
        url: `${SITE_ORIGIN}/chi-sono/`,
        image: `${SITE_ORIGIN}/_astro/portrait.960.jpg`,
      });

      const serviceNodes = graph.filter((node) => node['@type'] === 'Service');
      if (page === 'services') {
        expect(serviceNodes).toHaveLength(4);
        expect(serviceNodes.map((s) => s['@id'])).toEqual([
          `${SITE_ORIGIN}/servizi/#consulenza`,
          `${SITE_ORIGIN}/servizi/#aula`,
          `${SITE_ORIGIN}/servizi/#affiancamento`,
          `${SITE_ORIGIN}/servizi/#studi-medici`,
        ]);
        expect(serviceNodes[0]).toEqual({
          '@type': 'Service',
          '@id': `${SITE_ORIGIN}/servizi/#consulenza`,
          url: `${SITE_ORIGIN}/servizi/#consulenza`,
          name: services.consulting.title,
          serviceType: services.consulting.title,
          description: services.consulting.intro,
          provider: { '@id': `${SITE_ORIGIN}/#alice` },
        });
      } else {
        expect(serviceNodes).toHaveLength(0);
      }

      // Never emit deprecated ProfessionalService
      expect(JSON.stringify(graph)).not.toContain('ProfessionalService');
    }
  });

  it('safely escapes HTML-sensitive characters in JSON-LD serialization', () => {
    const serialized = serializeJsonLd({
      text: '</script><script>alert("x")&</script>',
    });
    expect(serialized).not.toContain('</script>');
    expect(serialized).toContain('\\u003c/script\\u003e');
    expect(serialized).toContain('\\u0026');
  });

  it('builds robots.txt with absolute sitemap URL and legacy /home-page/ alias pointing to Home', () => {
    const robots = buildRobotsTxt();
    expect(robots).toContain('User-agent: *');
    expect(robots).toContain('Allow: /');
    expect(robots).toContain(`Sitemap: ${SITE_ORIGIN}/sitemap-index.xml`);

    const alias = buildLegacyAliasData();
    expect(alias.canonical).toBe(`${SITE_ORIGIN}/`);
    expect(alias.targetPath).toBe('/');
    expect(alias.returnHomeLabel).toBe(getSiteContent().ui.returnHome);
  });
});
