import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  getAboutContent,
  getContactContent,
  getHomeContent,
  getOrderedServices,
  getServicesContent,
  getSiteContent,
  type PhotoData,
} from '../src/lib/content';
import {
  SLOT_CONFIGS,
  assertSocialCoverDimensions,
  resolveMediaAsset,
  type PhotoSlot,
} from '../src/lib/media';
import { buildPageMetadata } from '../src/lib/metadata';
import { LEGACY_HOME_ALIAS, PAGE_KEYS, ROUTES, SITE_ORIGIN } from '../src/lib/routes';

const ROOT = process.cwd();

describe('Cross-module shared contracts', () => {
  it('resolves every CMS photo referenced across all five documents and matches all eleven slots', async () => {
    const site = getSiteContent();
    const home = getHomeContent();
    const about = getAboutContent();
    const services = getServicesContent();
    const contact = getContactContent();

    const photoBindings: Array<{ slot: PhotoSlot; photo: PhotoData; doc: string; field: string }> = [
      { slot: 'logo', photo: site.logo, doc: 'site.yml', field: 'logo' },
      { slot: 'portrait', photo: home.hero.image, doc: 'home.yml', field: 'hero.image' },
      { slot: 'reception', photo: home.method.image, doc: 'home.yml', field: 'method.image' },
      { slot: 'lecture', photo: about.hero.image, doc: 'about.yml', field: 'hero.image' },
      { slot: 'speaker', photo: about.values.image, doc: 'about.yml', field: 'values.image' },
      { slot: 'arch', photo: services.hero.image, doc: 'services.yml', field: 'hero.image' },
      { slot: 'consultation', photo: services.consulting.image, doc: 'services.yml', field: 'consulting.image' },
      { slot: 'workshop', photo: services.classroom.image, doc: 'services.yml', field: 'classroom.image' },
      { slot: 'entrance', photo: services.onsite.image, doc: 'services.yml', field: 'onsite.image' },
      { slot: 'office', photo: services.medical.image, doc: 'services.yml', field: 'medical.image' },
      { slot: 'conversation', photo: contact.hero.image, doc: 'contact.yml', field: 'hero.image' },
    ];

    expect(photoBindings.map((b) => b.slot).sort()).toEqual(Object.keys(SLOT_CONFIGS).sort());

    for (const binding of photoBindings) {
      const meta = await resolveMediaAsset(binding.photo.src, {
        document: binding.doc,
        field: binding.field,
      });
      expect(meta.width).toBeGreaterThan(0);
      expect(meta.height).toBeGreaterThan(0);
      expect(binding.photo.alt.trim().length).toBeGreaterThan(0);
    }

    const portraitMeta = await resolveMediaAsset(home.hero.image.src);
    expect(() => assertSocialCoverDimensions(portraitMeta, home.hero.image.src)).not.toThrow();
  });

  it('keeps route map, service ordering, and metadata contracts consistent', () => {
    const ordered = getOrderedServices();
    expect(ordered).toHaveLength(4);
    expect(ROUTES.home).toBe('/');
    expect(ROUTES.about).toBe('/chi-sono/');
    expect(ROUTES.services).toBe('/servizi/');
    expect(ROUTES.contact).toBe('/contatti/');
    expect(ROUTES.privacy).toBe('/contatti/#privacy');
    expect(LEGACY_HOME_ALIAS).toBe('/home-page/');

    for (const page of PAGE_KEYS) {
      const meta = buildPageMetadata(page, {
        ogImagePath: '/_astro/og.jpg',
        ogImageWidth: 1200,
        ogImageHeight: 630,
        ogImageAlt: getHomeContent().hero.image.alt,
        portraitPath: '/_astro/portrait.jpg',
        faviconPath: '/favicon.png',
      });
      expect(meta.canonical).toBe(`${SITE_ORIGIN}${ROUTES[page]}`);
    }
  });

  it('contains no public/CNAME and no runtime references to _source inside src/', () => {
    expect(fs.existsSync(path.join(ROOT, 'public', 'CNAME'))).toBe(false);

    const walk = (dir: string): string[] => {
      const results: string[] = [];
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) {
          results.push(...walk(full));
        } else if (/\.(astro|ts|css|mjs)$/.test(entry.name)) {
          results.push(full);
        }
      }
      return results;
    };

    const srcFiles = walk(path.join(ROOT, 'src'));
    for (const file of srcFiles) {
      const content = fs.readFileSync(file, 'utf8');
      expect(content).not.toContain('_source');
    }
  });
});
