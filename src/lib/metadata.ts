import { getFormats, getPageSeo, getSiteContent, type GuideContent, type SiteContent } from './content';
import { FRAGMENTS, SITE_ORIGIN, getAbsoluteUrl, getCanonicalUrl, guideFragment, type PageKey } from './routes';

export const THEME_COLOR = '#F5FBF9' as const;
const PERSON_FRAGMENT = guideFragment(FRAGMENTS.profile);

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
  guide?: GuideContent;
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
    guide?: GuideContent;
    origin?: string;
  } = {}
): JsonLdGraph {
  const origin = deps.origin ?? SITE_ORIGIN;
  const site = deps.site ?? getSiteContent();

  const personId = getAbsoluteUrl(PERSON_FRAGMENT, origin);
  const person: JsonLdPerson = {
    '@type': 'Person',
    '@id': personId,
    name: site.name,
    jobTitle: site.role,
    url: personId,
    image: toAbsoluteAssetUrl(portraitUrl, origin),
  };

  const graph: Array<JsonLdPerson | JsonLdService> = [person];

  if (page === 'guide') {
    const formats = getFormats(deps.guide);
    for (const item of formats) {
      const serviceUrl = getAbsoluteUrl(item.href, origin);
      graph.push({
        '@type': 'Service',
        '@id': serviceUrl,
        url: serviceUrl,
        name: item.title,
        serviceType: item.title,
        description: item.text,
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
  const seo = getPageSeo(page);
  const canonical = getCanonicalUrl(page, origin);

  const ogImageUrl = toAbsoluteAssetUrl(assets.ogImagePath, origin);
  const portraitUrl = toAbsoluteAssetUrl(assets.portraitPath, origin);

  const jsonLd = buildJsonLdGraph(page, portraitUrl, {
    site,
    guide: deps.guide,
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
