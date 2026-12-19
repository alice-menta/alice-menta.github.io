import { parse as parseYaml } from 'yaml';
import { z } from 'zod';
import siteRaw from '../content/site.yml?raw';
import homeRaw from '../content/home.yml?raw';
import aboutRaw from '../content/about.yml?raw';
import servicesRaw from '../content/services.yml?raw';
import contactRaw from '../content/contact.yml?raw';
import {
  SERVICE_KEYS,
  getServiceFragment,
  getServiceHref,
  normalizeItalianPhone,
  validateEmailAddress,
  validateHttpsUrl,
  type PageKey,
  type ServiceKey,
} from './routes';

export class ContentValidationError extends Error {
  readonly file: string;
  readonly issues: Array<{ path: string; message: string }>;

  constructor(file: string, issues: Array<{ path: string; message: string }>) {
    const details = issues
      .map((issue) => (issue.path ? `${issue.path}: ${issue.message}` : issue.message))
      .join('; ');
    super(`Invalid content in ${file}: ${details}`);
    this.name = 'ContentValidationError';
    this.file = file;
    this.issues = issues;
  }
}

const singleLineString = z
  .string()
  .trim()
  .min(1, 'Field is required and cannot be empty')
  .refine((val) => !/[\r\n]/.test(val), 'Single-line field cannot contain line breaks');

const textBlock = z
  .string()
  .trim()
  .min(1, 'Field is required and cannot be empty');

const logicalMediaPath = singleLineString.refine(
  (val) => val.startsWith('/media/'),
  'Image path must start with "/media/"'
);

export const photoSchema = z
  .object({
    src: logicalMediaPath,
    alt: singleLineString,
  })
  .strict();

export const metadataSchema = z
  .object({
    title: singleLineString,
    description: textBlock,
  })
  .strict();

export const pairSchema = z
  .object({
    title: singleLineString,
    text: textBlock,
  })
  .strict();

export const closingSchema = z
  .object({
    title: singleLineString,
    action: singleLineString,
  })
  .strict();

export const heroSchema = z
  .object({
    title: singleLineString,
    intro: textBlock,
    action: singleLineString,
    image: photoSchema,
  })
  .strict();

export const serviceSchema = z
  .object({
    title: singleLineString,
    question: singleLineString,
    intro: textBlock,
    focus: singleLineString,
    items: z.array(singleLineString).min(1, 'At least 1 item is required').max(8, 'At most 8 items are allowed'),
    image: photoSchema,
  })
  .strict();

const emailField = singleLineString.superRefine((val, ctx) => {
  try {
    validateEmailAddress(val);
  } catch (err) {
    ctx.addIssue({
      code: 'custom',
      message: err instanceof Error ? err.message : 'Invalid email address',
    });
  }
});

const phoneField = singleLineString.superRefine((val, ctx) => {
  try {
    normalizeItalianPhone(val);
  } catch (err) {
    ctx.addIssue({
      code: 'custom',
      message: err instanceof Error ? err.message : 'Invalid Italian phone number',
    });
  }
});

const httpsUrlField = singleLineString.superRefine((val, ctx) => {
  try {
    validateHttpsUrl(val);
  } catch (err) {
    ctx.addIssue({
      code: 'custom',
      message: err instanceof Error ? err.message : 'Invalid HTTPS URL',
    });
  }
});

const optionalLegalLine = z.preprocess(
  (value) => {
    if (value === null || value === undefined) return undefined;
    if (typeof value === 'string') {
      const trimmed = value.trim();
      return trimmed.length === 0 ? undefined : trimmed;
    }
    return value;
  },
  singleLineString.optional()
);

export const siteSchema = z
  .object({
    name: singleLineString,
    brand: singleLineString,
    role: singleLineString,
    logo: photoSchema,
    nav: z
      .object({
        home: singleLineString,
        about: singleLineString,
        services: singleLineString,
        contact: singleLineString,
        privacy: singleLineString,
      })
      .strict(),
    ui: z
      .object({
        skip: singleLineString,
        primary: singleLineString,
        secondary: singleLineString,
        open: singleLineString,
        close: singleLineString,
        back: singleLineString,
        returnHome: singleLineString,
      })
      .strict(),
    channels: z
      .object({
        email: emailField,
        phone: phoneField,
        emailLabel: singleLineString,
        phoneLabel: singleLineString,
        chatLabel: singleLineString,
      })
      .strict(),
    legalLine: optionalLegalLine,
  })
  .strict();

export const voiceEntrySchema = z
  .object({
    quote: textBlock,
    attribution: singleLineString,
  })
  .strict();

const normalizedVoiceEntries = z.preprocess(
  (value) => {
    if (value === null || value === undefined) return [];
    return value;
  },
  z.array(voiceEntrySchema).max(3, 'At most 3 testimonial entries are allowed')
);

export const homeSchema = z
  .object({
    seo: metadataSchema,
    hero: heroSchema,
    method: z
      .object({
        title: singleLineString,
        intro: textBlock,
        steps: z.array(pairSchema).length(3, 'Exactly 3 method steps are required'),
        image: photoSchema,
        action: singleLineString,
      })
      .strict(),
    directory: z
      .object({
        title: singleLineString,
        intro: textBlock,
      })
      .strict(),
    voices: z
      .object({
        title: singleLineString,
        entries: normalizedVoiceEntries,
      })
      .strict(),
    closing: closingSchema,
  })
  .strict();

export const aboutSchema = z
  .object({
    seo: metadataSchema,
    hero: heroSchema
      .extend({
        text: textBlock,
      })
      .strict(),
    vision: z
      .object({
        title: singleLineString,
        lines: z.array(pairSchema).length(3, 'Exactly 3 vision lines are required'),
      })
      .strict(),
    values: z
      .object({
        title: singleLineString,
        items: z.array(pairSchema).min(1, 'At least 1 value is required').max(7, 'At most 7 values are allowed'),
        image: photoSchema,
      })
      .strict(),
    training: z
      .object({
        title: singleLineString,
        items: z
          .array(pairSchema)
          .min(1, 'At least 1 training item is required')
          .max(10, 'At most 10 training items are allowed'),
      })
      .strict(),
    closing: closingSchema,
  })
  .strict();

export const servicesSchema = z
  .object({
    seo: metadataSchema,
    hero: heroSchema
      .extend({
        indexLabel: singleLineString,
      })
      .strict(),
    consulting: serviceSchema,
    classroom: serviceSchema,
    onsite: serviceSchema,
    medical: serviceSchema,
    faq: z
      .object({
        title: singleLineString,
        items: z.array(pairSchema).min(1, 'At least 1 FAQ item is required').max(8, 'At most 8 FAQ items are allowed'),
      })
      .strict(),
    closing: closingSchema,
  })
  .strict();

export const contactSchema = z
  .object({
    seo: metadataSchema,
    hero: z
      .object({
        title: singleLineString,
        intro: textBlock,
        reply: textBlock,
        image: photoSchema,
      })
      .strict(),
    privacy: z
      .object({
        title: singleLineString,
        items: z
          .array(pairSchema)
          .min(1, 'At least 1 privacy paragraph is required')
          .max(10, 'At most 10 privacy paragraphs are allowed'),
        providerLabel: singleLineString,
        providerUrl: httpsUrlField,
      })
      .strict(),
  })
  .strict();

export type PhotoData = z.infer<typeof photoSchema>;
export type MetadataContent = z.infer<typeof metadataSchema>;
export type PairContent = z.infer<typeof pairSchema>;
export type ClosingContent = z.infer<typeof closingSchema>;
export type HeroContent = z.infer<typeof heroSchema>;
export type ServiceContent = z.infer<typeof serviceSchema>;
export type VoiceEntry = z.infer<typeof voiceEntrySchema>;
export type SiteContent = z.infer<typeof siteSchema>;
export type SiteChannels = SiteContent['channels'];
export type HomeContent = z.infer<typeof homeSchema>;
export type AboutContent = z.infer<typeof aboutSchema>;
export type ServicesContent = z.infer<typeof servicesSchema>;
export type ContactContent = z.infer<typeof contactSchema>;

export interface OrderedServiceItem {
  key: ServiceKey;
  fragment: string;
  href: string;
  inPageHref: string;
  data: ServiceContent;
}

function parseAndValidate<T extends z.ZodType>(file: string, rawYaml: string, schema: T): z.infer<T> {
  let parsed: unknown;
  try {
    parsed = parseYaml(rawYaml);
  } catch (err) {
    throw new ContentValidationError(file, [
      { path: '', message: err instanceof Error ? err.message : 'YAML syntax error' },
    ]);
  }

  const result = schema.safeParse(parsed);
  if (!result.success) {
    const issues = result.error.issues.map((issue) => ({
      path: issue.path.join('.'),
      message: issue.message,
    }));
    throw new ContentValidationError(file, issues);
  }

  return result.data;
}

export function parseSiteYaml(raw: string, file = 'src/content/site.yml'): SiteContent {
  return parseAndValidate(file, raw, siteSchema);
}

export function parseHomeYaml(raw: string, file = 'src/content/home.yml'): HomeContent {
  return parseAndValidate(file, raw, homeSchema);
}

export function parseAboutYaml(raw: string, file = 'src/content/about.yml'): AboutContent {
  return parseAndValidate(file, raw, aboutSchema);
}

export function parseServicesYaml(raw: string, file = 'src/content/services.yml'): ServicesContent {
  return parseAndValidate(file, raw, servicesSchema);
}

export function parseContactYaml(raw: string, file = 'src/content/contact.yml'): ContactContent {
  return parseAndValidate(file, raw, contactSchema);
}

let cachedSite: SiteContent | undefined;
let cachedHome: HomeContent | undefined;
let cachedAbout: AboutContent | undefined;
let cachedServices: ServicesContent | undefined;
let cachedContact: ContactContent | undefined;

export function getSiteContent(): SiteContent {
  cachedSite ??= parseSiteYaml(siteRaw);
  return cachedSite;
}

export function getHomeContent(): HomeContent {
  cachedHome ??= parseHomeYaml(homeRaw);
  return cachedHome;
}

export function getAboutContent(): AboutContent {
  cachedAbout ??= parseAboutYaml(aboutRaw);
  return cachedAbout;
}

export function getServicesContent(): ServicesContent {
  cachedServices ??= parseServicesYaml(servicesRaw);
  return cachedServices;
}

export function getContactContent(): ContactContent {
  cachedContact ??= parseContactYaml(contactRaw);
  return cachedContact;
}

export function getPageSeo(page: PageKey): MetadataContent {
  switch (page) {
    case 'home':
      return getHomeContent().seo;
    case 'about':
      return getAboutContent().seo;
    case 'services':
      return getServicesContent().seo;
    case 'contact':
      return getContactContent().seo;
  }
}

export function getOrderedServices(services: ServicesContent = getServicesContent()): OrderedServiceItem[] {
  return SERVICE_KEYS.map((key) => ({
    key,
    fragment: getServiceFragment(key),
    href: getServiceHref(key),
    inPageHref: getServiceHref(key, { inPage: true }),
    data: services[key],
  }));
}
