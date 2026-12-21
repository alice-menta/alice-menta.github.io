import { getAreas, getPageSeo, getSiteContent, type SiteContent } from './content';
import { FRAGMENTS, getAbsoluteUrl, getPageFragmentPath, getPagePath, type PageKey } from './routes';

export const THEME_COLOR = '#F5FBF9' as const;
const PERSON_PATH = getPageFragmentPath('profile', FRAGMENTS.person);

export interface ResolvedMetadataAssets {
  ogImagePath: string;
  ogImageWidth: number;
  ogImageHeight: number;
  ogImageAlt: string;
  portraitPath: string;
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
  origin: string;
  /** Explicit SEO and path for pages that are not one of the page keys (project entries). */
  seo?: { title: string; description: string };
  path?: string;
  areas?: ReturnType<typeof getAreas>;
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
  deps: MetadataBuildDeps
): JsonLdGraph {
  const { origin } = deps;
  const site = deps.site ?? getSiteContent();

  const personId = getAbsoluteUrl(PERSON_PATH, origin);
  const person: JsonLdPerson = {
    '@type': 'Person',
    '@id': personId,
    name: site.name,
    jobTitle: site.role,
    url: personId,
    image: toAbsoluteAssetUrl(portraitUrl, origin),
  };

  const graph: Array<JsonLdPerson | JsonLdService> = [person];

  if (page === 'home') {
    for (const item of deps.areas ?? getAreas()) {
      const serviceUrl = getAbsoluteUrl(item.href, origin);
      graph.push({
        '@type': 'Service',
        '@id': serviceUrl,
        url: serviceUrl,
        name: item.label,
        serviceType: item.label,
        description: item.summary,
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
  deps: MetadataBuildDeps
): PageMetadataModel {
  const { origin } = deps;
  const site = deps.site ?? getSiteContent();
  const seo = deps.seo ?? getPageSeo(page);
  const canonical = getAbsoluteUrl(deps.path ?? getPagePath(page), origin);

  const ogImageUrl = toAbsoluteAssetUrl(assets.ogImagePath, origin);
  const portraitUrl = toAbsoluteAssetUrl(assets.portraitPath, origin);

  const jsonLd = buildJsonLdGraph(page, portraitUrl, { site, areas: deps.areas, origin });

  return {
    title: seo.title,
    description: seo.description,
    canonical,
    themeColor: THEME_COLOR,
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

export function buildRobotsTxt(origin: string): string {
  const sitemapUrl = getAbsoluteUrl('/sitemap-index.xml', origin);
  return `User-agent: *\nAllow: /\n\nSitemap: ${sitemapUrl}\n`;
}
