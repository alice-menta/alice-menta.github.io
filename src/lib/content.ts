import { parseDocument } from 'yaml';
import { z } from 'zod';
import { hasContactControls, isContactEmail, isContactPhone } from './contact-values';
import { contactRules, findContactLeak } from './contact-leaks.mjs';
import {
  AREA_KEYS, AUDIENCE_KEYS, PROJECT_SLUG_PATTERN, getPagePath, getProjectPath,
  type AreaKey, type AudienceKey, type MenuKey, type PageKey,
} from './routes';

const object = z.strictObject;
const line = z.string().refine((value) => !hasContactControls(value) && !/[\u2028\u2029]/.test(value), 'Expected a single line without controls')
  .trim().min(1, 'Required text');
const text = z.string().trim().min(1, 'Required text');
/** Absent, null and empty string all mean "not set". */
const optional = <T extends z.ZodType>(schema: T) => z.preprocess(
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
const pairs = (min: number, max: number) => z.array(pair).min(min).max(max);
const paragraphs = z.array(text).min(1).max(6);
const hero = object({ eyebrow: line, title: line, intro: text, image: photo });
const topics = object({
  title: line, intro: optional(text),
  groups: z.array(object({ title: optional(line), items: z.array(line).min(1).max(14) })).min(1).max(6),
});
const steps = object({ title: line, intro: optional(text), items: pairs(1, 8) });
const opening = object({ title: line, intro: text, aim: text, image: photo });
const example = object({ title: line, intro: text, first: pair, next: pair, check: text, image: photo });
const letterItem = object({ letter: line, title: line, text });
const PROJECT_KINDS = ['corso', 'laboratorio', 'progetto', 'collaborazione', 'approfondimento'] as const;
const page = { seo: metadata, prompt: text };

const siteSchema = object({
  name: line, brand: line, role: line, logo: photo,
  nav: object({ home: line, privacy: line, areas: line, audiences: line, projects: line }),
  action: line,
  ui: object({
    skip: line, primary: line, secondary: line, open: line, close: line, back: line, returnHome: line,
    readMore: line, exampleLabel: line, checkLabel: line, phaseMore: line, allProjects: line,
    kinds: object({ corso: line, laboratorio: line, progetto: line, collaborazione: line, approfondimento: line }),
  }),
  legalLine: optional(line),
});
const homeSchema = object({
  ...page, hero,
  principle: object({ text: line, note: optional(text) }),
  areas: object({ title: line, intro: text }),
  thread: object({ title: line, items: pairs(3, 3) }),
  guida: object({ title: line, text, action: line }),
  audiences: object({ title: line, intro: text }),
  experience: object({ title: line, paragraphs, facts: z.array(line).min(2).max(4), image: photo, action: line }),
  projects: optional(object({ title: line, intro: text })),
});
const profileSchema = object({
  label: line, summary: text, ...page, hero,
  story: object({ title: line, paragraphs, image: photo }),
  field: object({ title: line, intro: optional(text), items: pairs(3, 6) }),
  principle: object({ title: line, intro: optional(text), items: pairs(3, 3) }),
  education: object({ title: line, items: pairs(1, 10) }),
});
const areaSchema = object({
  label: line, summary: text, ...page, hero,
  intro: object({ title: line, paragraphs }),
  topics,
  approach: optional(steps),
  aim: object({ title: line, text }),
  statement: optional(line),
  recipients: optional(object({ title: line, items: z.array(line).min(1).max(8) })),
});
const guidaSchema = object({
  label: line, summary: text, ...page,
  mark: object({ name: line, symbol: line, logo: optional(photo) }),
  hero,
  intro: object({ title: line, paragraphs }),
  quote: text,
  origin: object({ title: line, paragraphs }),
  ream: object({ title: line, intro: text, items: z.array(letterItem).min(1).max(6) }),
  phases: object({
    title: line, intro: text,
    items: z.array(object({ letter: line, title: line, summary: text, details: paragraphs })).length(5),
  }),
  levels: steps,
  convictions: topics,
  outcomes: topics,
  contexts: object({ title: line, intro: optional(text), items: pairs(2, 6) }),
  delivery: object({ title: line, intro: optional(text), items: pairs(1, 6) }),
  book: object({ title: line, text }),
  projects: object({ title: line, intro: text }),
});
const audienceSchema = object({
  label: line, summary: text, seo: metadata, hero: opening, example,
  work: object({ title: line, items: pairs(1, 6) }),
  duration: optional(text), trust: text, prompt: text,
});
const contactSchema = object({
  label: line, seo: metadata,
  hero: object({ eyebrow: line, title: line, intro: text, image: photo }),
  title: line, caution: text,
  channels: object({
    email: line.refine(isContactEmail, 'Expected a valid email address'),
    phone: line.refine(isContactPhone, 'Expected an Italian international phone number'),
    emailLabel: line, phoneLabel: line, chatLabel: optional(line), reply: optional(text),
  }),
  copy: object({ email: line, phone: line, emailSuccess: line, phoneSuccess: line, failure: text }),
  fallback: text, error: text,
  privacy: object({ title: line, items: pairs(1, 10), contactLink: line }),
});
const projectsSchema = object({
  label: line, seo: metadata, prompt: text,
  hero: object({ title: line, intro: text }),
});
const projectSchema = object({
  title: line,
  kind: z.enum(PROJECT_KINDS),
  status: optional(line),
  date: optional(z.preprocess(
    (value) => value instanceof Date ? value.toISOString().slice(0, 10) : value,
    z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Expected YYYY-MM-DD').refine((value) => !Number.isNaN(Date.parse(value)), 'Expected a real date'),
  )),
  summary: text, body: paragraphs, image: optional(photo), guida: z.boolean(),
});

const schemas = {
  site: siteSchema, home: homeSchema, profile: profileSchema,
  consulting: areaSchema, people: areaSchema, training: areaSchema, onsite: areaSchema,
  guida: guidaSchema, contact: contactSchema,
  center: audienceSchema, clinic: audienceSchema, academy: audienceSchema,
  projects: projectsSchema,
};
type DocumentKey = keyof typeof schemas;
const DOCUMENT_KEYS = Object.keys(schemas) as DocumentKey[];
type Documents = { [K in DocumentKey]: z.infer<(typeof schemas)[K]> };
export type RawContent = Record<DocumentKey, string>;
export type RawProjects = Record<string, string>;
export type PhotoData = z.infer<typeof photo>;
export type PairContent = z.infer<typeof pair>;
export type TopicsContent = z.infer<typeof topics>;
export type StepsContent = z.infer<typeof steps>;
export type HeroContent = z.infer<typeof hero>;
export type SiteContent = Documents['site'];
export type HomeContent = Documents['home'];
export type ProfileContent = Documents['profile'];
export type AreaContent = Documents[AreaKey];
export type GuidaContent = Documents['guida'];
export type AudienceContent = Documents[AudienceKey];
export type ContactContent = Documents['contact'];
export type ProjectsPageContent = Documents['projects'];
export type ProjectKind = (typeof PROJECT_KINDS)[number];
export type ProjectContent = z.infer<typeof projectSchema> & { slug: string };

export function contentFile(key: DocumentKey | `progetti/${string}`) {
  return `src/content/${key}.yml`;
}

export class ContentValidationError extends Error {
  constructor(file: string, issues: string[]) {
    super(`${file}: ${issues.join('; ')}`);
    this.name = 'ContentValidationError';
  }
}

function parseYaml(file: string, raw: string | undefined): unknown {
  if (raw === undefined) throw new ContentValidationError(file, ['$: Missing file']);
  try {
    const doc = parseDocument(raw, { prettyErrors: false });
    if (doc.errors.length || doc.warnings.length) throw new Error();
    return doc.toJS({ maxAliasCount: 0 });
  } catch {
    throw new ContentValidationError(file, ['$: Invalid YAML']);
  }
}

function parseWith<S extends z.ZodType>(file: string, schema: S, raw: string | undefined): z.infer<S> {
  const result = schema.safeParse(parseYaml(file, raw));
  if (!result.success) {
    throw new ContentValidationError(file, result.error.issues.map((issue) => {
      const field = issue.path.length ? issue.path.map(String).join('.') : '$';
      // Unknown property names can themselves contain sensitive data.
      const constraint = issue.code === 'unrecognized_keys' ? 'Unexpected fields' : issue.message;
      return `${field}: ${constraint}`;
    }));
  }
  return result.data;
}

export function compareProjects(a: ProjectContent, b: ProjectContent) {
  if (a.date && b.date && a.date !== b.date) return a.date < b.date ? 1 : -1;
  if (!!a.date !== !!b.date) return a.date ? -1 : 1;
  return a.title.localeCompare(b.title, 'it');
}

interface LoadedContent { documents: Documents; projects: ProjectContent[] }

export function loadContent(raw: RawContent = rawDocuments, rawProjects: RawProjects = rawProjectEntries): LoadedContent {
  const documents = Object.fromEntries(DOCUMENT_KEYS.map((key) => [
    key, parseWith(contentFile(key), schemas[key], raw[key]),
  ])) as Documents;
  const projects = Object.entries(rawProjects).map(([slug, source]) => {
    const file = contentFile(`progetti/${slug}`);
    if (!PROJECT_SLUG_PATTERN.test(slug)) throw new ContentValidationError(file, ['$: File name must match [a-z0-9-]']);
    return { ...parseWith(file, projectSchema, source), slug };
  }).sort(compareProjects);

  const rules = contactRules(documents.contact.channels);
  function inspect(file: string, value: unknown, field = '', skip = false) {
    if (typeof value === 'string') {
      if (skip) return;
      const leak = findContactLeak(value, rules);
      if (leak) throw new ContentValidationError(file, [`${field}: ${leak}`]);
    } else if (value && typeof value === 'object') {
      for (const [part, entry] of Object.entries(value)) {
        const path = field ? `${field}.${part}` : part;
        inspect(file, entry, path, file === contentFile('contact') && (path === 'channels.email' || path === 'channels.phone'));
      }
    }
  }
  for (const key of DOCUMENT_KEYS) inspect(contentFile(key), documents[key]);
  for (const project of projects) inspect(contentFile(`progetti/${project.slug}`), project);
  return { documents, projects };
}

const rawFiles = import.meta.glob('../content/*.yml', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;
const rawProjectFiles = import.meta.glob('../content/progetti/*.yml', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;
const rawDocuments = Object.fromEntries(DOCUMENT_KEYS.map((key) => [key, rawFiles[`../content/${key}.yml`]])) as RawContent;
const rawProjectEntries: RawProjects = Object.fromEntries(Object.entries(rawProjectFiles).map(([file, source]) => [
  file.slice(file.lastIndexOf('/') + 1).replace(/\.yml$/, ''), source,
]));

let cache: LoadedContent | undefined;
const getContent = () => cache ??= loadContent();
export const getSiteContent = () => getContent().documents.site;
export const getHomeContent = () => getContent().documents.home;
export const getProfileContent = () => getContent().documents.profile;
export const getAreaContent = (key: AreaKey) => getContent().documents[key];
export const getGuidaContent = () => getContent().documents.guida;
export const getAudienceContent = (key: AudienceKey) => getContent().documents[key];
export const getContactContent = () => getContent().documents.contact;
export const getProjectsPageContent = () => getContent().documents.projects;
export const getPageSeo = (page: PageKey) => getContent().documents[page].seo;
/** The contact page has no closing prompt: it is the contact section. */
export const getPagePrompt = (page: PageKey): string | undefined => {
  const document = getContent().documents[page];
  return 'prompt' in document ? document.prompt : undefined;
};

export function getPageLabel(page: PageKey, documents = getContent().documents): string {
  return page === 'home' ? documents.site.nav.home : documents[page].label;
}

export const getProjects = () => getContent().projects;
export const hasProjects = () => getProjects().length > 0;
export const getProject = (slug: string) => getProjects().find((project) => project.slug === slug);
export const getGuidaProjects = () => getProjects().filter((project) => project.guida);
export const getLatestProjects = (count: number) => getProjects().slice(0, count);
export const getProjectHref = (project: Pick<ProjectContent, 'slug'>) => getProjectPath(project.slug);

export function getMenu(documents = getContent().documents): Array<{ key: MenuKey; href: string; label: string }> {
  return (['home', 'profile', 'consulting', 'people', 'training', 'guida', 'onsite', 'contact'] as const)
    .map((key) => ({ key, href: getPagePath(key), label: getPageLabel(key, documents) }));
}

export function getAreas(documents = getContent().documents) {
  return AREA_KEYS.map((key) => ({
    key, href: getPagePath(key), label: documents[key].label, summary: documents[key].summary, image: documents[key].hero.image,
  }));
}

export function getAudiences(documents = getContent().documents) {
  return AUDIENCE_KEYS.map((key) => ({
    key, href: getPagePath(key), label: documents[key].label, summary: documents[key].summary, image: documents[key].hero.image,
  }));
}
