export const SITE_ORIGIN = 'https://www.alicementabeautyconsultant.com';
export const AUDIENCE_KEYS = ['center', 'clinic', 'training'] as const;
export const PAGE_KEYS = ['guide', ...AUDIENCE_KEYS] as const;
export const FORMAT_KEYS = ['consulting', 'classroom', 'onsite', 'medical'] as const;

export type PageKey = (typeof PAGE_KEYS)[number];
export type AudienceKey = (typeof AUDIENCE_KEYS)[number];

export const AUDIENCE_SLUGS = {
  center: 'centri-estetici',
  clinic: 'studi-medici',
  training: 'societa-di-formazione',
} as const satisfies Record<AudienceKey, string>;

export const FRAGMENTS = {
  top: 'top', main: 'main', contexts: 'percorsi', method: 'come-lavoro', profile: 'alice',
  education: 'formazione', privacy: 'privacy', example: 'esempio', work: 'lavoro', contact: 'parliamone',
} as const;

export const FORMAT_FRAGMENTS = {
  consulting: 'consulenza', classroom: 'aula', onsite: 'affiancamento', medical: 'studi-medici',
} as const;

export function localFragment(fragment: string) {
  return `#${fragment}` as const;
}

export function guideFragment(fragment: string) {
  return `/${localFragment(fragment)}` as const;
}

export const PRIMARY_LINKS = [
  { key: 'contexts', href: guideFragment(FRAGMENTS.contexts) },
  { key: 'method', href: guideFragment(FRAGMENTS.method) },
  { key: 'profile', href: guideFragment(FRAGMENTS.profile) },
] as const;

export const LEGACY_ALIASES = [
  { slug: 'home-page', target: '/', label: 'returnHome', fragments: [] },
  { slug: 'chi-sono', target: guideFragment(FRAGMENTS.profile), label: 'profile', fragments: [FRAGMENTS.education] },
  { slug: 'servizi', target: guideFragment(FRAGMENTS.method), label: 'method', fragments: FORMAT_KEYS.map((key) => FORMAT_FRAGMENTS[key]) },
  { slug: 'contatti', target: guideFragment(FRAGMENTS.contact), label: 'action', fragments: [FRAGMENTS.privacy] },
] as const;

export type LegacyAlias = (typeof LEGACY_ALIASES)[number];

export function getPagePath(page: PageKey) {
  return page === 'guide' ? '/' : `/${AUDIENCE_SLUGS[page]}/`;
}

export function getAbsoluteUrl(path: string, origin = SITE_ORIGIN) {
  return new URL(path, origin).href;
}

export function getCanonicalUrl(page: PageKey, origin = SITE_ORIGIN) {
  return getAbsoluteUrl(getPagePath(page), origin);
}
