export const SITE_ORIGIN = 'https://www.alicementabeautyconsultant.com' as const;

export const PAGE_KEYS = ['home', 'about', 'services', 'contact'] as const;
export type PageKey = (typeof PAGE_KEYS)[number];

export const NAV_KEYS = ['home', 'about', 'services', 'contact', 'privacy'] as const;
export type NavKey = (typeof NAV_KEYS)[number];

export const SERVICE_KEYS = ['consulting', 'classroom', 'onsite', 'medical'] as const;
export type ServiceKey = (typeof SERVICE_KEYS)[number];

export const ROUTES: Record<NavKey, string> = {
  home: '/',
  about: '/chi-sono/',
  services: '/servizi/',
  contact: '/contatti/',
  privacy: '/contatti/#privacy',
} as const;

export const LEGACY_HOME_ALIAS = '/home-page/' as const;

export const SERVICE_FRAGMENTS: Record<ServiceKey, string> = {
  consulting: 'consulenza',
  classroom: 'aula',
  onsite: 'affiancamento',
  medical: 'studi-medici',
} as const;

export const FRAGMENTS = {
  top: 'top',
  main: 'main',
  training: 'formazione',
  privacy: 'privacy',
} as const;

export interface ContactHrefs {
  emailHref: string;
  phoneHref: string;
  whatsappHref: string;
  phoneE164: string;
  whatsappDigits: string;
}

const EMAIL_PATTERN = /^[^ @\r\n?#/:]+@[^ @\r\n?#/:]+\.[^ @\r\n?#/:]+$/;
const ITALIAN_PHONE_PATTERN = /^\+39[ ]?[0-9][0-9 ]+[0-9]$/;
const CONTROL_CHAR_PATTERN = /[\r\n\t\0]/;

export function getPagePath(page: PageKey): string {
  return ROUTES[page];
}

export function getNavHref(key: NavKey): string {
  return ROUTES[key];
}

export function getServiceFragment(key: ServiceKey): string {
  return SERVICE_FRAGMENTS[key];
}

export function getServiceHref(key: ServiceKey, options: { inPage?: boolean } = {}): string {
  const fragment = SERVICE_FRAGMENTS[key];
  return options.inPage ? `#${fragment}` : `${ROUTES.services}#${fragment}`;
}

export function getAbsoluteUrl(pathOrHash: string, origin: string = SITE_ORIGIN): string {
  const normalizedOrigin = origin.endsWith('/') ? origin.slice(0, -1) : origin;
  if (!pathOrHash.startsWith('/')) {
    throw new Error(`Expected root-relative path starting with "/", received "${pathOrHash}".`);
  }
  return new URL(pathOrHash, `${normalizedOrigin}/`).toString();
}

export function getCanonicalUrl(page: PageKey, origin: string = SITE_ORIGIN): string {
  const url = new URL(getPagePath(page), `${origin.replace(/\/$/, '')}/`);
  url.search = '';
  url.hash = '';
  if (!url.pathname.endsWith('/')) {
    url.pathname = `${url.pathname}/`;
  }
  return url.toString();
}

export function getServiceAbsoluteUrl(key: ServiceKey, origin: string = SITE_ORIGIN): string {
  return getAbsoluteUrl(getServiceHref(key), origin);
}

export function validateEmailAddress(email: string): string {
  const trimmed = email.trim();
  if (CONTROL_CHAR_PATTERN.test(trimmed) || trimmed.includes(':') || trimmed.includes('?') || trimmed.includes('#')) {
    throw new Error(`Invalid email "${email}": protocols, query parameters, fragments, and control characters are not allowed.`);
  }
  if (!EMAIL_PATTERN.test(trimmed)) {
    throw new Error(`Invalid email format "${email}".`);
  }
  return trimmed;
}

export function normalizeItalianPhone(phone: string): { e164: string; whatsappDigits: string } {
  const trimmed = phone.trim();
  if (CONTROL_CHAR_PATTERN.test(trimmed) || trimmed.includes(':') || trimmed.includes('?') || trimmed.includes('#')) {
    throw new Error(`Invalid phone "${phone}": protocols, query parameters, fragments, and control characters are not allowed.`);
  }
  if (!ITALIAN_PHONE_PATTERN.test(trimmed)) {
    throw new Error(`Invalid Italian phone format "${phone}": expected "+39 ..." with digits and spaces only.`);
  }
  const e164 = trimmed.replace(/ /g, '');
  const whatsappDigits = e164.slice(1);
  return { e164, whatsappDigits };
}

export function validateHttpsUrl(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  if (CONTROL_CHAR_PATTERN.test(trimmed)) {
    throw new Error(`Invalid URL "${rawUrl}": control characters are not allowed.`);
  }
  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    throw new Error(`Invalid URL "${rawUrl}": unable to parse.`);
  }
  if (parsed.protocol !== 'https:') {
    throw new Error(`Invalid URL "${rawUrl}": only https:// URLs are allowed.`);
  }
  if (!parsed.hostname) {
    throw new Error(`Invalid URL "${rawUrl}": hostname is required.`);
  }
  return trimmed;
}

export function getContactHrefs(channels: { email: string; phone: string }): ContactHrefs {
  const email = validateEmailAddress(channels.email);
  const { e164, whatsappDigits } = normalizeItalianPhone(channels.phone);
  return {
    emailHref: `mailto:${email}`,
    phoneHref: `tel:${e164}`,
    whatsappHref: `https://wa.me/${whatsappDigits}`,
    phoneE164: e164,
    whatsappDigits,
  };
}
