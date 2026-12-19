import fs from 'node:fs';
import path from 'node:path';
import { parse as parseYaml, stringify as stringifyYaml } from 'yaml';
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

function makeSiteFixture(overrides: Record<string, unknown> = {}) {
  return {
    name: 'Example Person',
    brand: 'Example Brand',
    role: 'Consultant and trainer',
    logo: { src: '/media/logo.jpg', alt: 'Example Brand logo' },
    nav: {
      home: 'Home',
      about: 'About',
      services: 'Services',
      contact: 'Contact',
      privacy: 'Privacy',
    },
    ui: {
      skip: 'Skip to content',
      primary: 'Primary navigation',
      secondary: 'Footer navigation',
      open: 'Menu',
      close: 'Close',
      back: 'Back to top',
      returnHome: 'Back to home',
    },
    channels: {
      email: 'hello@example.com',
      phone: '+39 347 30 96 150',
      emailLabel: 'Email',
      phoneLabel: 'Phone',
      chatLabel: 'Message on WhatsApp',
    },
    legalLine: '',
    ...overrides,
  };
}

function makeHomeFixture(overrides: Record<string, unknown> = {}) {
  return {
    seo: { title: 'Home SEO Title', description: 'Home SEO description.' },
    hero: {
      title: 'Hero heading',
      intro: 'Hero intro paragraph.',
      action: 'Explore services',
      image: { src: '/media/portrait.jpg', alt: 'Portrait description' },
    },
    method: {
      title: 'Method question',
      intro: 'Method intro text.',
      steps: [
        { title: 'Step one', text: 'Step one details.' },
        { title: 'Step two', text: 'Step two details.' },
        { title: 'Step three', text: 'Step three details.' },
      ],
      image: { src: '/media/reception.jpg', alt: 'Reception description' },
      action: 'Read profile',
    },
    directory: {
      title: 'Services directory',
      intro: 'Directory intro.',
    },
    voices: {
      title: 'Client voices',
      entries: [],
    },
    closing: {
      title: 'Ready to talk?',
      action: 'Get in touch',
    },
    ...overrides,
  };
}

function makeAboutFixture(overrides: Record<string, unknown> = {}) {
  return {
    seo: { title: 'About SEO Title', description: 'About SEO description.' },
    hero: {
      title: 'About heading',
      intro: 'About intro.',
      text: 'About second paragraph.',
      action: 'Training path',
      image: { src: '/media/lecture.jpg', alt: 'Lecture description' },
    },
    vision: {
      title: 'Vision',
      lines: [
        { title: 'Principle one', text: 'Principle one text.' },
        { title: 'Principle two', text: 'Principle two text.' },
        { title: 'Principle three', text: 'Principle three text.' },
      ],
    },
    values: {
      title: 'Values',
      items: [{ title: 'Clarity', text: 'Clear steps.' }],
      image: { src: '/media/speaker.jpg', alt: 'Speaker description' },
    },
    training: {
      title: 'Training',
      items: [{ title: 'Course', text: 'Course details.' }],
    },
    closing: {
      title: 'See services?',
      action: 'View services',
    },
    ...overrides,
  };
}

function makeServiceFixture(title: string, src: string) {
  return {
    title,
    question: `Question for ${title}?`,
    intro: `Intro for ${title}.`,
    focus: 'Focus heading',
    items: ['First item', 'Second item'],
    image: { src, alt: `Alt for ${title}` },
  };
}

function makeServicesFixture(overrides: Record<string, unknown> = {}) {
  return {
    seo: { title: 'Services SEO Title', description: 'Services SEO description.' },
    hero: {
      title: 'Services heading',
      intro: 'Services intro.',
      action: 'Contact me',
      indexLabel: 'Services index',
      image: { src: '/media/arch.jpg', alt: 'Arch description' },
    },
    consulting: makeServiceFixture('Consulting', '/media/consultation.jpg'),
    classroom: makeServiceFixture('Classroom', '/media/workshop.jpg'),
    onsite: makeServiceFixture('On-site', '/media/entrance.jpg'),
    medical: makeServiceFixture('Medical clinics', '/media/office.jpg'),
    faq: {
      title: 'FAQ',
      items: [{ title: 'Question?', text: 'Answer.' }],
    },
    closing: {
      title: 'Need advice?',
      action: 'Write now',
    },
    ...overrides,
  };
}

function makeContactFixture(overrides: Record<string, unknown> = {}) {
  return {
    seo: { title: 'Contact SEO Title', description: 'Contact SEO description.' },
    hero: {
      title: 'Contact heading',
      intro: 'Contact intro.',
      reply: 'Email reply timing.',
      image: { src: '/media/conversation.jpg', alt: 'Conversation description' },
    },
    privacy: {
      title: 'Privacy notice',
      items: [{ title: 'Data handling', text: 'Static hosting details.' }],
      providerLabel: 'Hosting privacy documentation',
      providerUrl: 'https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement',
    },
    ...overrides,
  };
}

describe('Content loaders and YAML documents', () => {
  it('loads and validates all five production YAML documents against contractual constraints', () => {
    const site = getSiteContent();
    const home = getHomeContent();
    const about = getAboutContent();
    const services = getServicesContent();
    const contact = getContactContent();

    expect(site.name.length).toBeGreaterThan(0);
    expect(site.brand.length).toBeGreaterThan(0);
    expect(site.role.length).toBeGreaterThan(0);
    expect(site.legalLine === undefined || site.legalLine.length > 0).toBe(true);

    expect(home.method.steps).toHaveLength(3);
    expect(home.voices.entries.length).toBeGreaterThanOrEqual(0);
    expect(home.voices.entries.length).toBeLessThanOrEqual(3);

    expect(about.vision.lines).toHaveLength(3);
    expect(about.values.items.length).toBeGreaterThanOrEqual(1);
    expect(about.values.items.length).toBeLessThanOrEqual(7);
    expect(about.training.items.length).toBeGreaterThanOrEqual(1);
    expect(about.training.items.length).toBeLessThanOrEqual(10);

    for (const key of SERVICE_KEYS) {
      expect(services[key].items.length).toBeGreaterThanOrEqual(1);
      expect(services[key].items.length).toBeLessThanOrEqual(8);
    }
    expect(services.faq.items.length).toBeGreaterThanOrEqual(1);
    expect(services.faq.items.length).toBeLessThanOrEqual(8);

    expect(contact.privacy.items.length).toBeGreaterThanOrEqual(1);
    expect(contact.privacy.items.length).toBeLessThanOrEqual(10);
  });

  it('normalizes optional legalLine when absent, null, or whitespace using isolated fixtures', () => {
    const withEmpty = parseSiteYaml(stringifyYaml(makeSiteFixture({ legalLine: '' })));
    expect(withEmpty.legalLine).toBeUndefined();

    const withWhitespace = parseSiteYaml(stringifyYaml(makeSiteFixture({ legalLine: '   ' })));
    expect(withWhitespace.legalLine).toBeUndefined();

    const withNull = parseSiteYaml(stringifyYaml(makeSiteFixture({ legalLine: null })));
    expect(withNull.legalLine).toBeUndefined();

    const withoutFieldObj = makeSiteFixture();
    delete (withoutFieldObj as Record<string, unknown>).legalLine;
    const withoutField = parseSiteYaml(stringifyYaml(withoutFieldObj));
    expect(withoutField.legalLine).toBeUndefined();

    const withValue = parseSiteYaml(stringifyYaml(makeSiteFixture({ legalLine: '  P.IVA 01234567890  ' })));
    expect(withValue.legalLine).toBe('P.IVA 01234567890');
  });

  it('normalizes optional voices.entries when absent, null, or empty, and rejects incomplete entries', () => {
    expect(parseHomeYaml(stringifyYaml(makeHomeFixture())).voices.entries).toEqual([]);

    expect(
      parseHomeYaml(stringifyYaml(makeHomeFixture({ voices: { title: 'Voices', entries: null } }))).voices.entries
    ).toEqual([]);

    expect(
      parseHomeYaml(stringifyYaml(makeHomeFixture({ voices: { title: 'Voices' } }))).voices.entries
    ).toEqual([]);

    const validYaml = stringifyYaml(
      makeHomeFixture({
        voices: {
          title: 'Voices',
          entries: [{ quote: 'Authorized quote text.', attribution: 'Jane Doe' }],
        },
      })
    );
    expect(parseHomeYaml(validYaml).voices.entries).toEqual([
      { quote: 'Authorized quote text.', attribution: 'Jane Doe' },
    ]);

    const incompleteYaml = stringifyYaml(
      makeHomeFixture({
        voices: {
          title: 'Voices',
          entries: [{ quote: 'Quote without signature', attribution: '' }],
        },
      })
    );
    expect(() => parseHomeYaml(incompleteYaml, 'fixture/home.yml')).toThrow(ContentValidationError);
    try {
      parseHomeYaml(incompleteYaml, 'fixture/home.yml');
    } catch (err) {
      expect((err as Error).message).toContain('fixture/home.yml');
      expect((err as Error).message).toContain('voices.entries.0.attribution');
    }
  });

  it('rejects empty required fields with file name and field path', () => {
    const brokenFixture = makeAboutFixture();
    brokenFixture.hero.title = '   ';
    const brokenYaml = stringifyYaml(brokenFixture);

    expect(() => parseAboutYaml(brokenYaml, 'fixture/about.yml')).toThrow(ContentValidationError);
    try {
      parseAboutYaml(brokenYaml, 'fixture/about.yml');
    } catch (err) {
      expect((err as Error).message).toContain('fixture/about.yml');
      expect((err as Error).message).toContain('hero.title');
    }
  });

  it('enforces list cardinality and strict object schemas on isolated fixtures', () => {
    const extraKeyYaml = stringifyYaml({ ...makeHomeFixture(), unexpectedKey: 'nope' });
    expect(() => parseHomeYaml(extraKeyYaml)).toThrow(ContentValidationError);

    const tooFewServicesFixture = makeServicesFixture();
    tooFewServicesFixture.consulting.items = [];
    expect(() => parseServicesYaml(stringifyYaml(tooFewServicesFixture), 'fixture/services.yml')).toThrow(
      ContentValidationError
    );

    const wrongStepsFixture = makeHomeFixture();
    wrongStepsFixture.method.steps = wrongStepsFixture.method.steps.slice(0, 2);
    expect(() => parseHomeYaml(stringifyYaml(wrongStepsFixture), 'fixture/home.yml')).toThrow(
      ContentValidationError
    );
  });

  it('rejects non-HTTPS privacy providerUrl and unsafe contact values', () => {
    const insecureContact = makeContactFixture();
    insecureContact.privacy.providerUrl = 'http://docs.github.com/privacy';
    expect(() => parseContactYaml(stringifyYaml(insecureContact))).toThrow(ContentValidationError);

    expect(() => validateHttpsUrl('javascript:alert(1)')).toThrow();
    expect(() => validateHttpsUrl('http://example.com')).toThrow();
    expect(() => validateEmailAddress('mailto:test@example.com')).toThrow();
    expect(() => validateEmailAddress('test@example.com?subject=hi')).toThrow();
    expect(() => normalizeItalianPhone('+39 347 30 96 150?text=hi')).toThrow();
    expect(() => normalizeItalianPhone('347 30 96 150')).toThrow();
  });

  it('generates normalized contact hrefs from both fixture and validated site.channels', () => {
    const fixtureHrefs = getContactHrefs(makeSiteFixture().channels);
    expect(fixtureHrefs.emailHref).toBe('mailto:hello@example.com');
    expect(fixtureHrefs.phoneHref).toBe('tel:+393473096150');
    expect(fixtureHrefs.whatsappHref).toBe('https://wa.me/393473096150');
    expect(fixtureHrefs.phoneE164).toBe('+393473096150');

    const site = getSiteContent();
    const { e164, whatsappDigits } = normalizeItalianPhone(site.channels.phone);
    const prodHrefs = getContactHrefs(site.channels);
    expect(prodHrefs.emailHref).toBe(`mailto:${site.channels.email}`);
    expect(prodHrefs.phoneHref).toBe(`tel:${e164}`);
    expect(prodHrefs.whatsappHref).toBe(`https://wa.me/${whatsappDigits}`);
    expect(prodHrefs.phoneE164).toBe(e164);
  });

  it('keeps service order and fragments stable even when service titles change', () => {
    const renamedFixture = makeServicesFixture({
      consulting: makeServiceFixture('Renamed Consulting', '/media/consultation.jpg'),
      classroom: makeServiceFixture('Renamed Classroom', '/media/workshop.jpg'),
      onsite: makeServiceFixture('Renamed On-site', '/media/entrance.jpg'),
      medical: makeServiceFixture('Renamed Medical', '/media/office.jpg'),
    });

    const modified = parseServicesYaml(stringifyYaml(renamedFixture));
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
    expect(ordered[0].data.title).toBe('Renamed Consulting');
  });

  it('keeps .pages.yml aligned with the five YAML content files and contractual keys', () => {
    const pagesConfig = parseYaml(fs.readFileSync(path.join(ROOT, '.pages.yml'), 'utf8')) as {
      media: { input: string; output: string; extensions: string[] };
      content: Array<{
        name: string;
        path: string;
        fields: Array<{ name: string; required?: boolean }>;
      }>;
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
      const cmsKeys = new Set(entry.fields.map((f) => f.name));
      const requiredCmsKeys = entry.fields.filter((f) => f.required === true).map((f) => f.name);
      const yamlKeys = Object.keys(fileContent);

      // Every key present in YAML must be declared in .pages.yml
      for (const key of yamlKeys) {
        expect(cmsKeys.has(key)).toBe(true);
      }
      // Every required top-level key in .pages.yml must be present in YAML
      for (const requiredKey of requiredCmsKeys) {
        expect(yamlKeys).toContain(requiredKey);
      }
    }

    expect(getPagePath('home')).toBe('/');
    expect(getPagePath('about')).toBe('/chi-sono/');
    expect(getPagePath('services')).toBe('/servizi/');
    expect(getPagePath('contact')).toBe('/contatti/');
    expect(getNavHref('privacy')).toBe('/contatti/#privacy');
    expect(getServiceHref('medical', { inPage: true })).toBe('#studi-medici');
  });
});
