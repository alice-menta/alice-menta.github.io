import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import {
  getAboutContent,
  getContactContent,
  getHomeContent,
  getOrderedServices,
  getServicesContent,
  getSiteContent,
  type PhotoData,
} from '../src/lib/content';
import { findUnusedDistMedia } from '../src/lib/dist-media';
import {
  SLOT_CONFIGS,
  assertSocialCoverDimensions,
  resolveMediaAsset,
  type PhotoSlot,
} from '../src/lib/media';
import { buildPageMetadata } from '../src/lib/metadata';
import { LEGACY_HOME_ALIAS, PAGE_KEYS, ROUTES, SITE_ORIGIN } from '../src/lib/routes';
import { MOMENT_VISIBILITY_THRESHOLD, initMoments } from '../src/scripts/moments';

const ROOT = process.cwd();
const DIST_DIR = path.join(ROOT, 'dist');
const FONT_BUDGET_BYTES = 150 * 1024;

function walkFiles(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  const results: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(full));
    } else if (entry.isFile()) {
      results.push(full);
    }
  }
  return results;
}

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

  it('gates motion enhancement and requires intersectionRatio >= 0.25 before activating moments', () => {
    expect(MOMENT_VISIBILITY_THRESHOLD).toBe(0.25);

    const mockRoot = { dataset: {} as Record<string, string> };
    const mockGroup = { dataset: {} as Record<string, string> };
    let observerCallback:
      | ((entries: Array<{ isIntersecting: boolean; intersectionRatio: number; target: unknown }>) => void)
      | undefined;
    const observe = vi.fn();
    const unobserve = vi.fn();

    class MockIntersectionObserver {
      constructor(
        cb: (entries: Array<{ isIntersecting: boolean; intersectionRatio: number; target: unknown }>) => void,
        public options?: { threshold?: number }
      ) {
        observerCallback = cb;
      }
      observe = observe;
      unobserve = unobserve;
    }

    vi.stubGlobal('window', {
      matchMedia: vi.fn((q: string) => ({ matches: q === '(prefers-reduced-motion: no-preference)' })),
    });
    vi.stubGlobal('document', {
      documentElement: mockRoot,
      querySelectorAll: vi.fn(() => [mockGroup]),
    });
    vi.stubGlobal('IntersectionObserver', MockIntersectionObserver);

    try {
      initMoments();
      expect(mockRoot.dataset.motion).toBe('enhanced');
      expect(mockGroup.dataset.momentState).toBe('pending');
      expect(observe).toHaveBeenCalledWith(mockGroup);

      // Intersecting below 0.25 must NOT activate or unobserve
      observerCallback?.([{ isIntersecting: true, intersectionRatio: 0.1, target: mockGroup }]);
      expect(mockGroup.dataset.momentState).toBe('pending');
      expect(unobserve).not.toHaveBeenCalled();

      // Intersecting at >= 0.25 activates once and unobserves
      observerCallback?.([{ isIntersecting: true, intersectionRatio: 0.25, target: mockGroup }]);
      expect(mockGroup.dataset.momentState).toBe('active');
      expect(unobserve).toHaveBeenCalledWith(mockGroup);
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('contains no public/CNAME and no runtime references to _source inside src/', () => {
    expect(fs.existsSync(path.join(ROOT, 'public', 'CNAME'))).toBe(false);

    const srcFiles = walkFiles(path.join(ROOT, 'src')).filter((file) => /\.(astro|ts|css|mjs)$/.test(file));
    for (const file of srcFiles) {
      const content = fs.readFileSync(file, 'utf8');
      expect(content).not.toContain('_source');
    }
  });
});

describe.runIf(fs.existsSync(DIST_DIR))('Built output regression checks (dist/)', () => {
  it('excludes unreferenced source originals and unused uploads from dist/_astro/', () => {
    const { unused, referenced } = findUnusedDistMedia(DIST_DIR);
    expect(unused).toEqual([]);
    expect(referenced.length).toBeGreaterThan(0);
  });

  it('never leaks /media/, /src/, or _source references into built HTML', () => {
    const htmlFiles = walkFiles(DIST_DIR).filter((file) => file.endsWith('.html'));
    expect(htmlFiles.length).toBeGreaterThan(0);

    for (const htmlFile of htmlFiles) {
      const html = fs.readFileSync(htmlFile, 'utf8');
      expect(html).not.toMatch(/(?:src|srcset)=["'][^"']*\/media\//);
      expect(html).not.toMatch(/(?:src|srcset)=["'][^"']*\/src\//);
      expect(html).not.toContain('_source');
    }
  });

  it('keeps delivered WOFF2 font payload within the 150 KiB budget', () => {
    const astroDir = path.join(DIST_DIR, '_astro');
    const woff2Files = walkFiles(astroDir).filter((file) => file.endsWith('.woff2'));
    expect(woff2Files).toHaveLength(3);

    const totalBytes = woff2Files.reduce((sum, file) => sum + fs.statSync(file).size, 0);
    expect(totalBytes).toBeLessThanOrEqual(FONT_BUDGET_BYTES);
  });
});
