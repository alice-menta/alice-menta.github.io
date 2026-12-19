import { describe, expect, it } from 'vitest';
import {
  getHomeContent,
  getOrderedServices,
  getPageSeo,
  getServicesContent,
  getSiteContent,
  type ServicesContent,
  type SiteContent,
} from '../src/lib/content';
import {
  THEME_COLOR,
  buildLegacyAliasData,
  buildPageMetadata,
  buildRobotsTxt,
  serializeJsonLd,
} from '../src/lib/metadata';
import { PAGE_KEYS, SITE_ORIGIN, getContactHrefs } from '../src/lib/routes';

const SAMPLE_ASSETS = {
  ogImagePath: '/_astro/portrait.og.jpg',
  ogImageWidth: 1200,
  ogImageHeight: 630,
  ogImageAlt: 'Sample social cover alt text',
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

  it('derives Person and Service JSON-LD from validated production content and limits Service nodes to services page', () => {
    const site = getSiteContent();
    const { phoneE164 } = getContactHrefs(site.channels);
    const orderedServices = getOrderedServices(getServicesContent());

    for (const page of PAGE_KEYS) {
      const model = buildPageMetadata(page, SAMPLE_ASSETS);
      const graph = model.jsonLd['@graph'];

      const person = graph.find((node) => node['@type'] === 'Person');
      expect(person).toBeDefined();
      expect(person).toEqual({
        '@type': 'Person',
        '@id': `${SITE_ORIGIN}/#alice`,
        name: site.name,
        jobTitle: site.role,
        email: site.channels.email,
        telephone: phoneE164,
        url: `${SITE_ORIGIN}/chi-sono/`,
        image: `${SITE_ORIGIN}/_astro/portrait.960.jpg`,
      });

      const serviceNodes = graph.filter((node) => node['@type'] === 'Service');
      if (page === 'services') {
        expect(serviceNodes).toHaveLength(4);
        expect(serviceNodes).toEqual(
          orderedServices.map((item) => ({
            '@type': 'Service',
            '@id': `${SITE_ORIGIN}/servizi/#${item.fragment}`,
            url: `${SITE_ORIGIN}/servizi/#${item.fragment}`,
            name: item.data.title,
            serviceType: item.data.title,
            description: item.data.intro,
            provider: { '@id': `${SITE_ORIGIN}/#alice` },
          }))
        );
      } else {
        expect(serviceNodes).toHaveLength(0);
      }

      // Never emit deprecated ProfessionalService
      expect(JSON.stringify(graph)).not.toContain('ProfessionalService');
    }
  });

  it('propagates CMS edits from isolated fixtures into metadata and JSON-LD without altering fragments', () => {
    const editedSite: SiteContent = {
      ...getSiteContent(),
      name: 'Edited Name',
      brand: 'Edited Brand',
      role: 'Edited Role',
      channels: {
        ...getSiteContent().channels,
        email: 'edited@example.com',
        phone: '+39 333 11 22 333',
      },
    };

    const baseServices = getServicesContent();
    const editedServices: ServicesContent = {
      ...baseServices,
      consulting: {
        ...baseServices.consulting,
        title: 'Custom Consulting Title',
        intro: 'Custom consulting intro.',
      },
    };

    const model = buildPageMetadata('services', SAMPLE_ASSETS, {
      site: editedSite,
      services: editedServices,
      seo: { title: 'Custom Services SEO', description: 'Custom description.' },
    });

    expect(model.title).toBe('Custom Services SEO');
    expect(model.openGraph.siteName).toBe('Edited Brand');

    const person = model.jsonLd['@graph'].find((n) => n['@type'] === 'Person');
    expect(person).toMatchObject({
      '@id': `${SITE_ORIGIN}/#alice`,
      name: 'Edited Name',
      jobTitle: 'Edited Role',
      email: 'edited@example.com',
      telephone: '+393331122333',
    });

    const consulting = model.jsonLd['@graph'].find(
      (n) => n['@type'] === 'Service' && n['@id'] === `${SITE_ORIGIN}/servizi/#consulenza`
    );
    expect(consulting).toMatchObject({
      name: 'Custom Consulting Title',
      serviceType: 'Custom Consulting Title',
      description: 'Custom consulting intro.',
    });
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
    expect(alias.title).toBe(getHomeContent().seo.title);
    expect(alias.returnHomeLabel).toBe(getSiteContent().ui.returnHome);
  });
});
