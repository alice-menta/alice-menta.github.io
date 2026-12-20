import { parseDocument } from 'yaml';
import { z } from 'zod';
import siteRaw from '../content/site.yml?raw';
import guideRaw from '../content/guide.yml?raw';
import centerRaw from '../content/center.yml?raw';
import clinicRaw from '../content/clinic.yml?raw';
import trainingRaw from '../content/training.yml?raw';
import contactRaw from '../content/contact.yml?raw';
import { hasContactControls, isContactEmail, isContactPhone } from './contact-values';
import { contactRules, findContactLeak } from './contact-leaks.mjs';
import {
  AUDIENCE_KEYS, FORMAT_FRAGMENTS, FORMAT_KEYS, getPagePath, guideFragment, localFragment,
  type AudienceKey, type PageKey,
} from './routes';

const object = z.strictObject;
const line = z.string().refine((value) => !hasContactControls(value) && !/[\u2028\u2029]/.test(value), 'Expected a single line without controls')
  .trim().min(1, 'Required text');
const text = z.string().trim().min(1, 'Required text');
const optional = (schema: typeof line | typeof text) => z.preprocess(
  (value) => value === null || (typeof value === 'string' && !value.trim()) ? undefined : value,
  schema.optional(),
);
const metadata = object({ title: line, description: text });
const photo = object({
  src: line.refine((value) => /^\/media\/(?!.*[\\?#%])(?:[^/]+\/)*[^/]+\.(?:jpe?g|png|webp)$/i.test(value)
    && value.startsWith('/media/') && !value.split('/').some((part) => part === '.' || part === '..'), 'Expected a logical media path'),
  alt: line,
});
const pair = object({ title: line, text });
const opening = object({ title: line, intro: text, aim: text, image: photo });
const example = object({ title: line, intro: text, first: pair, next: pair, check: text, image: photo });
const pairs = (max: number) => z.array(pair).min(1).max(max);
const siteSchema = object({
  name: line, brand: line, role: line, logo: photo,
  nav: object({ contexts: line, method: line, profile: line, privacy: line }),
  action: line,
  ui: object({
    skip: line, primary: line, secondary: line, open: line, close: line, back: line, returnHome: line,
    profileLink: line, methodLink: line, exampleLabel: line, checkLabel: line,
  }),
  legalLine: optional(line),
});
const guideSchema = object({
  seo: metadata,
  hero: object({ title: line, intro: text, question: line, image: photo }),
  method: object({ title: line, intro: text, consulting: pair, classroom: pair, onsite: pair, medical: pair }),
  timing: pair,
  profile: object({ title: line, intro: text, text, principle: line, trainingLink: line, image: photo }),
  education: object({ title: line, items: pairs(10) }),
  prompt: text,
});
const audienceSchema = object({
  label: line, seo: metadata, hero: opening, example,
  work: object({ title: line, items: pairs(6) }),
  duration: optional(text), trust: text, prompt: text,
});
const contactSchema = object({
  title: line, caution: text,
  channels: object({
    email: line.refine(isContactEmail, 'Expected a valid email address'),
    phone: line.refine(isContactPhone, 'Expected an Italian international phone number'),
    emailLabel: line, phoneLabel: line, chatLabel: optional(line), reply: optional(text),
  }),
  copy: object({ email: line, phone: line, emailSuccess: line, phoneSuccess: line, failure: text }),
  fallback: text, error: text,
  privacy: object({
    title: line, items: pairs(10), providerLabel: line,
    providerUrl: line.refine((value) => {
      try {
        const url = new URL(value);
        return /^https:\/\/[^/?#@\\]+(?:[/?#]|$)/i.test(value) && url.protocol === 'https:' && !!url.hostname && !url.username && !url.password;
      } catch {
        return false;
      }
    }, 'Expected an absolute HTTPS URL without credentials'),
    contactLink: line,
  }),
});

const schemas = { site: siteSchema, guide: guideSchema, center: audienceSchema, clinic: audienceSchema, training: audienceSchema, contact: contactSchema };
const sources = { site: siteRaw, guide: guideRaw, center: centerRaw, clinic: clinicRaw, training: trainingRaw, contact: contactRaw };
type DocumentKey = keyof typeof schemas;
type Documents = { [K in DocumentKey]: z.infer<(typeof schemas)[K]> };
export type PhotoData = z.infer<typeof photo>;
export type PairContent = z.infer<typeof pair>;
export type SiteContent = Documents['site'];
export type GuideContent = Documents['guide'];
export type AudienceContent = Documents[AudienceKey];
export type ContactContent = Documents['contact'];

export function contentFile(key: DocumentKey) {
  return `src/content/${key}.yml`;
}

export class ContentValidationError extends Error {
  constructor(file: string, issues: string[]) {
    super(`${file}: ${issues.join('; ')}`);
    this.name = 'ContentValidationError';
  }
}

function parseContent<K extends DocumentKey>(key: K, raw: string): Documents[K] {
  const file = contentFile(key);
  let input: unknown;
  try {
    const doc = parseDocument(raw, { prettyErrors: false });
    if (doc.errors.length || doc.warnings.length) throw new Error();
    input = doc.toJS({ maxAliasCount: 0 });
  } catch {
    throw new ContentValidationError(file, ['$: Invalid YAML']);
  }
  const result = schemas[key].safeParse(input);
  if (!result.success) {
    throw new ContentValidationError(file, result.error.issues.map((issue) => {
      const field = issue.path.length ? issue.path.map(String).join('.') : '$';
      // Unknown property names can themselves contain sensitive data.
      const constraint = issue.code === 'unrecognized_keys' ? 'Unexpected fields' : issue.message;
      return `${field}: ${constraint}`;
    }));
  }
  return result.data as Documents[K];
}

export function loadContent(raw: Record<DocumentKey, string> = sources): Documents {
  const documents = {
    site: parseContent('site', raw.site),
    guide: parseContent('guide', raw.guide),
    center: parseContent('center', raw.center),
    clinic: parseContent('clinic', raw.clinic),
    training: parseContent('training', raw.training),
    contact: parseContent('contact', raw.contact),
  };
  const rules = contactRules(documents.contact.channels);
  function inspect(key: DocumentKey, value: unknown, field = '') {
    if (typeof value === 'string') {
      if (key === 'contact' && (field === 'channels.email' || field === 'channels.phone')) return;
      const leak = findContactLeak(value, rules);
      if (leak) throw new ContentValidationError(contentFile(key), [`${field}: ${leak}`]);
    } else if (value && typeof value === 'object') {
      for (const [part, entry] of Object.entries(value)) inspect(key, entry, field ? `${field}.${part}` : part);
    }
  }
  for (const key of Object.keys(schemas) as DocumentKey[]) inspect(key, documents[key]);
  return documents;
}

let cache: Documents | undefined;
const getContent = () => cache ??= loadContent();
export const getSiteContent = () => getContent().site;
export const getGuideContent = () => getContent().guide;
export const getAudienceContent = (key: AudienceKey) => getContent()[key];
export const getContactContent = () => getContent().contact;
export const getPageSeo = (page: PageKey) => getContent()[page].seo;
export const getPagePrompt = (page: PageKey) => getContent()[page].prompt;

export function getAudiences(documents = getContent()) {
  return AUDIENCE_KEYS.map((key) => ({ key, href: getPagePath(key), label: documents[key].label }));
}

export function getFormats(guide = getGuideContent()) {
  return FORMAT_KEYS.map((key) => {
    const fragment = FORMAT_FRAGMENTS[key];
    return { key, fragment, href: guideFragment(fragment), localHref: localFragment(fragment), ...guide.method[key] };
  });
}

export function getTiming(page: PageKey, documents = getContent()): PairContent {
  const { timing } = documents.guide;
  return page === 'guide' ? timing : { ...timing, text: documents[page].duration ?? timing.text };
}
