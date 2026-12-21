export const AREA_KEYS = ['consulting', 'people', 'training', 'onsite'] as const;
export const AUDIENCE_KEYS = ['center', 'clinic', 'academy'] as const;
export const PAGE_KEYS = [
  'home', 'profile', 'consulting', 'people', 'training', 'guida', 'onsite', 'contact',
  'center', 'clinic', 'academy', 'projects',
] as const;
/** Main menu order from the brief. "contact" is rendered as the header action, "home" is the logo on wide screens. */
export const MENU_KEYS = ['home', 'profile', 'consulting', 'people', 'training', 'guida', 'onsite', 'contact'] as const;

export type PageKey = (typeof PAGE_KEYS)[number];
export type AreaKey = (typeof AREA_KEYS)[number];
export type AudienceKey = (typeof AUDIENCE_KEYS)[number];
export type MenuKey = (typeof MENU_KEYS)[number];

export const PAGE_SLUGS = {
  profile: 'chi-sono',
  consulting: 'consulenza-strategica',
  people: 'persone-e-leadership',
  training: 'formazione',
  guida: 'metodo-guida',
  onsite: 'affiancamento',
  contact: 'contatti',
  center: 'centri-estetici',
  clinic: 'studi-medici',
  academy: 'societa-di-formazione',
  projects: 'progetti',
} as const satisfies Record<Exclude<PageKey, 'home'>, string>;

export const PROJECT_SLUG_PATTERN = /^[a-z0-9-]+$/;

export const FRAGMENTS = {
  top: 'top', main: 'main', areas: 'aree', audiences: 'settori', method: 'metodo', projects: 'progetti',
  education: 'formazione', privacy: 'privacy', example: 'esempio', work: 'lavoro', contact: 'parliamone',
  person: 'alice', phases: 'fasi', ream: 'ream',
} as const;

export function localFragment(fragment: string) {
  return `#${fragment}` as const;
}

export function getPagePath(page: PageKey) {
  return page === 'home' ? '/' : `/${PAGE_SLUGS[page]}/`;
}

export function getPageFragmentPath(page: PageKey, fragment: string) {
  return `${getPagePath(page)}${localFragment(fragment)}`;
}

export function getProjectPath(slug: string) {
  return `/${PAGE_SLUGS.projects}/${slug}/`;
}

/** Legacy Google Sites paths kept as noindex redirect pages. `chi-sono` and `contatti` are real pages now. */
export const LEGACY_ALIASES = [
  { slug: 'home-page', target: '/', label: 'returnHome', fragments: [] },
  { slug: 'servizi', target: `/${localFragment(FRAGMENTS.areas)}`, label: 'areas', fragments: [] },
] as const;

export type LegacyAlias = (typeof LEGACY_ALIASES)[number];

export function getAbsoluteUrl(path: string, origin: string) {
  return new URL(path, origin).href;
}

export function getCanonicalUrl(page: PageKey, origin: string) {
  return getAbsoluteUrl(getPagePath(page), origin);
}
