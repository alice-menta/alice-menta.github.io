import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { expect, test, vi } from 'vitest';
import TextLink from '../src/components/TextLink.astro';
import ContactSection from '../src/components/ContactSection.astro';
import PrivacyNote from '../src/components/PrivacyNote.astro';
import Header from '../src/components/Header.astro';
import Footer from '../src/components/Footer.astro';
import LegacyAliasPage from '../src/components/LegacyAlias.astro';
import * as content from '../src/lib/content';
import { FRAGMENTS, LEGACY_ALIASES, PRIMARY_LINKS, getCanonicalUrl, localFragment } from '../src/lib/routes';
import { decodeContactPayload } from '../src/scripts/contacts';
import { initMoments, MOMENT_VISIBILITY_THRESHOLD } from '../src/scripts/moments';

const create = () => AstroContainer.create();

test('keeps link text, decoration and current state separate', async () => {
  const container = await create();
  const html = await container.renderToString(TextLink, { props: {
    href: '/destination/', label: 'Long destination kept together by the DOM but able to wrap', current: true,
  } });
  expect(html).toMatch(/<a[^>]*aria-current="page"/);
  expect(html).toMatch(/<span[^>]*text-link__label[^>]*>Long destination.*<\/span>/);
  expect(html).toMatch(/<svg[^>]*aria-hidden="true"/);
});

test('renders one contact payload and an inert contact template with readable fallback', async () => {
  const container = await create();
  const contact = content.getContactContent();
  const channels = { ...contact.channels, email: 'sample@example.test', phone: '+39 021 234 5678' };
  const getContact = vi.spyOn(content, 'getContactContent').mockReturnValue({ ...contact, channels });
  const html = await container.renderToString(ContactSection, { props: { prompt: content.getGuideContent().prompt } })
    .finally(() => getContact.mockRestore());
  const payloads = [...html.matchAll(/data-contact="([^"]+)"/g)];
  expect(payloads).toHaveLength(1);
  const values = decodeContactPayload(payloads[0][1], !!channels.chatLabel);
  expect(values.email).toBe(channels.email);
  expect(values.phone).toBe(channels.phone);
  expect(html).toContain(contact.fallback);
  expect(html).toContain(contact.caution);
  expect(html).toMatch(/<template[^>]*>[\s\S]*data-channel="email"[\s\S]*<\/template>/);
  expect(html.match(/<template[^>]*>([\s\S]*?)<\/template>/)?.[1]).not.toMatch(/<a\b/);
  expect(html).not.toContain(channels.email);
  expect(html).not.toContain(channels.phone);
  expect(html).not.toMatch(/mailto:|tel:|wa\.me/i);
  const privacy = await container.renderToString(PrivacyNote);
  expect(privacy).toContain(`href="${localFragment(FRAGMENTS.contact)}"`);
  expect(privacy).toContain(contact.privacy.contactLink);
});

test('shares the local action, navigation targets and footer semantics', async () => {
  const container = await create();
  const header = await container.renderToString(Header, { props: { page: 'guide' } });
  expect(header).toContain(content.getSiteContent().action);
  expect(header).toMatch(/<button[^>]*data-menu-open[^>]*hidden/);
  expect(header).not.toContain('aria-current');
  for (const { href } of PRIMARY_LINKS) expect(header).toContain(`href="${href}"`);
  expect(header.match(/icon--arrow-down/g)).toHaveLength(8);
  const audienceHeader = await container.renderToString(Header, { props: { page: 'center' } });
  expect(audienceHeader.match(/icon--arrow-right/g)).toHaveLength(6);
  const footer = await container.renderToString(Footer, { props: { page: 'center' } });
  expect(footer.match(/aria-current="page"/g)).toHaveLength(1);
  expect(footer).not.toContain('data-contact');
});

test.each(LEGACY_ALIASES)('keeps a minimal noindex fallback for $slug', async (entry) => {
  const container = await create();
  const html = await container.renderToString(LegacyAliasPage, { props: { alias: entry } });
  expect(html).toContain(`href="${entry.target}"`);
  expect(html).toContain('icon--arrow-right');
  expect(html).toContain(`content="0;url=${entry.target}"`);
  expect(html).toContain('noindex,follow');
  expect(html).toContain(getCanonicalUrl('guide', import.meta.env.SITE));
  expect(html).not.toMatch(/ld\+json|data-contact/);
});

test('motion starts once at 25% visibility and skips entrance on a direct fragment', () => {
  const group = { dataset: { momentState: '' } };
  const root = { dataset: {} };
  const observe = vi.fn();
  const unobserve = vi.fn();
  let deliver = (_ratio: number) => {};
  vi.stubGlobal('document', { documentElement: root, querySelectorAll: () => [group] });
  vi.stubGlobal('window', { matchMedia: () => ({ matches: true }) });
  vi.stubGlobal('location', { hash: '#entry' });
  vi.stubGlobal('IntersectionObserver', class {
    constructor(callback: IntersectionObserverCallback, options: IntersectionObserverInit) {
      expect(options.threshold).toBe(MOMENT_VISIBILITY_THRESHOLD);
      deliver = (ratio) => callback([{ target: group, isIntersecting: true, intersectionRatio: ratio } as unknown as IntersectionObserverEntry], this as unknown as IntersectionObserver);
    }
    observe = observe;
    unobserve = unobserve;
  });
  try {
    initMoments();
    expect(root.dataset).toEqual({ motion: 'enhanced' });
    expect(observe).toHaveBeenCalledWith(group);
    deliver(0.249);
    expect(group.dataset.momentState).toBe('pending');
    deliver(0.25);
    expect(group.dataset.momentState).toBe('active');
    expect(unobserve).toHaveBeenCalledExactlyOnceWith(group);
  } finally { vi.unstubAllGlobals(); }
});
