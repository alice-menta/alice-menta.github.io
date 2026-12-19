import {
  getHomeContent,
  getOrderedServices,
  getPageSeo,
  getSiteContent,
  type HomeContent,
  type MetadataContent,
  type ServicesContent,
  type SiteContent,
} from './content';
import {
  SITE_ORIGIN,
  getAbsoluteUrl,
  getCanonicalUrl,
  getContactHrefs,
  getPagePath,
  getServiceAbsoluteUrl,
  type PageKey,
} from './routes';

export const THEME_COLOR = '#F8F5F0' as const;
export const PERSON_FRAGMENT = '/#alice' as const;

export interface ResolvedMetadataAssets {
  ogImagePath: string;
  ogImageWidth: number;
  ogImageHeight: number;
  ogImageAlt: string;
  portraitPath: string;
  faviconPath: string;
}

export interface JsonLdPerson {
  '@type': 'Person';
  '@id': string;
  name: string;
  jobTitle: string;
  email: string;
  telephone: string;
  url: string;
  image: string;
}

export interface JsonLdService {
  '@type': 'Service';
  '@id': string;
  url: string;
  name: string;
  serviceType: string;
  description: string;
  provider: {
    '@id': string;
  };
}

export interface JsonLdGraph {
  '@context': 'https://schema.org';
  '@graph': Array<JsonLdPerson | JsonLdService>;
}

export interface PageMetadataModel {
  title: string;
  description: string;
  canonical: string;
  themeColor: string;
  faviconHref: string;
  openGraph: {
    type: 'website';
    locale: 'it_IT';
    siteName: string;
    title: string;
    description: string;
    url: string;
    image: string;
    imageWidth: number;
    imageHeight: number;
    imageAlt: string;
  };
  twitter: {
    card: 'summary_large_image';
    title: string;
    description: string;
    image: string;
    imageAlt: string;
  };
  jsonLd: JsonLdGraph;
  jsonLdScript: string;
}

export interface MetadataBuildDeps {
  site?: SiteContent;
  home?: HomeContent;
  services?: ServicesContent;
  seo?: MetadataContent;
  origin?: string;
}

function toAbsoluteAssetUrl(assetPath: string, origin: string): string {
  if (/^https?:\/\//.test(assetPath)) {
    return assetPath;
  }
  const normalized = assetPath.startsWith('/') ? assetPath : `/${assetPath}`;
  return getAbsoluteUrl(normalized, origin);
}

export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

export function buildJsonLdGraph(
  page: PageKey,
  portraitUrl: string,
  deps: {
    site?: SiteContent;
    services?: ServicesContent;
    origin?: string;
  } = {}
): JsonLdGraph {
  const origin = deps.origin ?? SITE_ORIGIN;
  const site = deps.site ?? getSiteContent();
  const { phoneE164 } = getContactHrefs(site.channels);

  const personId = getAbsoluteUrl(PERSON_FRAGMENT, origin);
  const person: JsonLdPerson = {
    '@type': 'Person',
    '@id': personId,
    name: site.name,
    jobTitle: site.role,
    email: site.channels.email,
    telephone: phoneE164,
    url: getAbsoluteUrl(getPagePath('about'), origin),
    image: toAbsoluteAssetUrl(portraitUrl, origin),
  };

  const graph: Array<JsonLdPerson | JsonLdService> = [person];

  if (page === 'services') {
    const orderedServices = getOrderedServices(deps.services);
    for (const item of orderedServices) {
      const serviceUrl = getServiceAbsoluteUrl(item.key, origin);
      graph.push({
        '@type': 'Service',
        '@id': serviceUrl,
        url: serviceUrl,
        name: item.data.title,
        serviceType: item.data.title,
        description: item.data.intro,
        provider: {
          '@id': personId,
        },
      });
    }
  }

  return {
    '@context': 'https://schema.org',
    '@graph': graph,
  };
}

export function buildPageMetadata(
  page: PageKey,
  assets: ResolvedMetadataAssets,
  deps: MetadataBuildDeps = {}
): PageMetadataModel {
  const origin = deps.origin ?? SITE_ORIGIN;
  const site = deps.site ?? getSiteContent();
  const seo = deps.seo ?? getPageSeo(page);
  const canonical = getCanonicalUrl(page, origin);

  const ogImageUrl = toAbsoluteAssetUrl(assets.ogImagePath, origin);
  const portraitUrl = toAbsoluteAssetUrl(assets.portraitPath, origin);

  const jsonLd = buildJsonLdGraph(page, portraitUrl, {
    site,
    services: deps.services,
    origin,
  });

  return {
    title: seo.title,
    description: seo.description,
    canonical,
    themeColor: THEME_COLOR,
    faviconHref: assets.faviconPath,
    openGraph: {
      type: 'website',
      locale: 'it_IT',
      siteName: site.brand,
      title: seo.title,
      description: seo.description,
      url: canonical,
      image: ogImageUrl,
      imageWidth: assets.ogImageWidth,
      imageHeight: assets.ogImageHeight,
      imageAlt: assets.ogImageAlt,
    },
    twitter: {
      card: 'summary_large_image',
      title: seo.title,
      description: seo.description,
      image: ogImageUrl,
      imageAlt: assets.ogImageAlt,
    },
    jsonLd,
    jsonLdScript: serializeJsonLd(jsonLd),
  };
}

export function buildRobotsTxt(origin: string = SITE_ORIGIN): string {
  const sitemapUrl = getAbsoluteUrl('/sitemap-index.xml', origin);
  return `User-agent: *\nAllow: /\n\nSitemap: ${sitemapUrl}\n`;
}

export function buildLegacyAliasData(origin: string = SITE_ORIGIN) {
  const site = getSiteContent();
  const home = getHomeContent();
  return {
    title: home.seo.title,
    canonical: getCanonicalUrl('home', origin),
    targetPath: getPagePath('home'),
    returnHomeLabel: site.ui.returnHome,
    themeColor: THEME_COLOR,
  };
}
