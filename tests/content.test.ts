import fs from 'node:fs';
import path from 'node:path';
import { parse as parseYaml } from 'yaml';
import { describe, expect, it } from 'vitest';
import {
  ContentValidationError,
  getAboutContent,
  getContactContent,
  getHomeContent,
  getOrderedServices,
  getServicesContent,
  getSiteContent,
  parseAboutYaml,
  parseContactYaml,
  parseHomeYaml,
  parseServicesYaml,
  parseSiteYaml,
} from '../src/lib/content';
import {
  SERVICE_FRAGMENTS,
  SERVICE_KEYS,
  getContactHrefs,
  getNavHref,
  getPagePath,
  getServiceHref,
  normalizeItalianPhone,
  validateEmailAddress,
  validateHttpsUrl,
} from '../src/lib/routes';

const ROOT = process.cwd();
const readContentFile = (name: string) =>
  fs.readFileSync(path.join(ROOT, 'src', 'content', name), 'utf8');

describe('Content loaders and YAML documents', () => {
  it('loads and validates all five production YAML documents', () => {
    const site = getSiteContent();
    const home = getHomeContent();
    const about = getAboutContent();
    const services = getServicesContent();
    const contact = getContactContent();

    expect(site.name).toBe('Alice Menta');
    expect(site.legalLine).toBeUndefined();
    expect(home.method.steps).toHaveLength(3);
    expect(home.voices.entries).toEqual([]);
    expect(about.vision.lines).toHaveLength(3);
    expect(about.values.items).toHaveLength(5);
    expect(about.training.items).toHaveLength(5);
    expect(services.faq.items).toHaveLength(4);
    expect(contact.privacy.items).toHaveLength(4);
  });

  it('normalizes optional legalLine when absent, null, or whitespace', () => {
    const raw = readContentFile('site.yml');

    const withEmpty = parseSiteYaml(raw);
    expect(withEmpty.legalLine).toBeUndefined();

    const withNull = parseSiteYaml(raw.replace('legalLine: ""', 'legalLine: null'));
    expect(withNull.legalLine).toBeUndefined();

    const withoutField = parseSiteYaml(raw.replace('legalLine: ""', ''));
    expect(withoutField.legalLine).toBeUndefined();

    const withValue = parseSiteYaml(raw.replace('legalLine: ""', 'legalLine: "  P.IVA 01234567890  "'));
    expect(withValue.legalLine).toBe('P.IVA 01234567890');
  });

  it('normalizes optional voices.entries when absent, null, or empty, and rejects incomplete entries', () => {
    const raw = readContentFile('home.yml');

    expect(parseHomeYaml(raw).voices.entries).toEqual([]);
    expect(parseHomeYaml(raw.replace('entries: []', 'entries: null')).voices.entries).toEqual([]);
    expect(parseHomeYaml(raw.replace('entries: []', '')).voices.entries).toEqual([]);

    const validEntryYaml = raw.replace(
      'entries: []',
      'entries:\n    - quote: Una citazione autorizzata.\n      attribution: Maria Rossi'
    );
    expect(parseHomeYaml(validEntryYaml).voices.entries).toEqual([
      { quote: 'Una citazione autorizzata.', attribution: 'Maria Rossi' },
    ]);

    const incompleteEntryYaml = raw.replace(
      'entries: []',
      'entries:\n    - quote: Citazione senza firma\n      attribution: ""'
    );
    expect(() => parseHomeYaml(incompleteEntryYaml, 'src/content/home.yml')).toThrow(
      ContentValidationError
    );
    try {
      parseHomeYaml(incompleteEntryYaml, 'src/content/home.yml');
    } catch (err) {
      expect((err as Error).message).toContain('src/content/home.yml');
      expect((err as Error).message).toContain('voices.entries.0.attribution');
    }
  });

  it('rejects empty required fields with file name and field path', () => {
    const raw = readContentFile('about.yml');
    const broken = raw.replace('title: Sono Alice Menta', 'title: "   "');

    expect(() => parseAboutYaml(broken, 'src/content/about.yml')).toThrow(ContentValidationError);
    try {
      parseAboutYaml(broken, 'src/content/about.yml');
    } catch (err) {
      expect((err as Error).message).toContain('src/content/about.yml');
      expect((err as Error).message).toContain('hero.title');
    }
  });

  it('enforces list cardinality and strict object schemas', () => {
    const homeRaw = readContentFile('home.yml');
    const extraKey = `${homeRaw}\nunexpectedKey: nope\n`;
    expect(() => parseHomeYaml(extraKey)).toThrow(ContentValidationError);

    const servicesRaw = readContentFile('services.yml');
    const tooFewItems = servicesRaw.replace(
      /focus: Il piano di lavoro[\s\S]*?image:/,
      'focus: Il piano di lavoro\n  items: []\n  image:'
    );
    expect(() => parseServicesYaml(tooFewItems, 'src/content/services.yml')).toThrow(
      ContentValidationError
    );
  });

  it('rejects non-HTTPS privacy providerUrl and unsafe contact values', () => {
    const contactRaw = readContentFile('contact.yml');
    const httpUrl = contactRaw.replace('https://docs.github.com', 'http://docs.github.com');
    expect(() => parseContactYaml(httpUrl)).toThrow(ContentValidationError);

    expect(() => validateHttpsUrl('javascript:alert(1)')).toThrow();
    expect(() => validateHttpsUrl('http://example.com')).toThrow();
    expect(() => validateEmailAddress('mailto:test@example.com')).toThrow();
    expect(() => validateEmailAddress('test@example.com?subject=hi')).toThrow();
    expect(() => normalizeItalianPhone('+39 347 30 96 150?text=hi')).toThrow();
    expect(() => normalizeItalianPhone('347 30 96 150')).toThrow();
  });

  it('generates exact normalized contact hrefs from site.channels', () => {
    const site = getSiteContent();
    const hrefs = getContactHrefs(site.channels);

    expect(hrefs.emailHref).toBe('mailto:alicementa81@gmail.com');
    expect(hrefs.phoneHref).toBe('tel:+393473096150');
    expect(hrefs.whatsappHref).toBe('https://wa.me/393473096150');
    expect(hrefs.phoneE164).toBe('+393473096150');
  });

  it('keeps service order and fragments stable even when service titles change', () => {
    const modifiedRaw = readContentFile('services.yml')
      .replace('title: Consulenza personalizzata', 'title: Nuovo titolo consulenza')
      .replace('title: Formazione in aula', 'title: Nuovo titolo aula')
      .replace('title: Affiancamento in struttura', 'title: Nuovo titolo struttura')
      .replace('title: Formazione per studi medici', 'title: Nuovo titolo studi');

    const modified = parseServicesYaml(modifiedRaw);
    const ordered = getOrderedServices(modified);

    expect(ordered.map((item) => item.key)).toEqual([...SERVICE_KEYS]);
    expect(ordered.map((item) => item.fragment)).toEqual([
      SERVICE_FRAGMENTS.consulting,
      SERVICE_FRAGMENTS.classroom,
      SERVICE_FRAGMENTS.onsite,
      SERVICE_FRAGMENTS.medical,
    ]);
    expect(ordered.map((item) => item.href)).toEqual([
      '/servizi/#consulenza',
      '/servizi/#aula',
      '/servizi/#affiancamento',
      '/servizi/#studi-medici',
    ]);
    expect(ordered[0].data.title).toBe('Nuovo titolo consulenza');
  });

  it('keeps .pages.yml aligned with the five YAML content files and top-level keys', () => {
    const pagesConfig = parseYaml(fs.readFileSync(path.join(ROOT, '.pages.yml'), 'utf8')) as {
      media: { input: string; output: string; extensions: string[] };
      content: Array<{ name: string; path: string; fields: Array<{ name: string }> }>;
    };

    expect(pagesConfig.media.input).toBe('src/assets/media');
    expect(pagesConfig.media.output).toBe('/media');
    expect(pagesConfig.media.extensions).toEqual(['jpg', 'jpeg', 'png', 'webp']);

    const docNames = pagesConfig.content.map((entry) => entry.name);
    expect(docNames).toEqual(['site', 'home', 'about', 'services', 'contact']);

    for (const entry of pagesConfig.content) {
      const fileContent = parseYaml(fs.readFileSync(path.join(ROOT, entry.path), 'utf8')) as Record<
        string,
        unknown
      >;
      const cmsKeys = entry.fields.map((f) => f.name).sort();
      const yamlKeys = Object.keys(fileContent).sort();
      expect(yamlKeys).toEqual(cmsKeys);
    }

    expect(getPagePath('home')).toBe('/');
    expect(getPagePath('about')).toBe('/chi-sono/');
    expect(getPagePath('services')).toBe('/servizi/');
    expect(getPagePath('contact')).toBe('/contatti/');
    expect(getNavHref('privacy')).toBe('/contatti/#privacy');
    expect(getServiceHref('medical', { inPage: true })).toBe('#studi-medici');
  });
});
