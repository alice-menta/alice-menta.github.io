import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { beforeAll, describe, expect, it } from 'vitest';
import PrivacyNote from '../src/components/contact/PrivacyNote.astro';
import { getContactContent, getSiteContent, parseContactYaml } from '../src/lib/content';
import { FRAGMENTS, getNavHref } from '../src/lib/routes';
import ContactPage from '../src/pages/contatti/index.astro';

const { hero, privacy } = getContactContent();
const { channels } = getSiteContent();
const emailHref = `mailto:${channels.email}`;
const phone = channels.phone.replaceAll(' ', '');

function escapeHtml(value: string) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

describe('Contact page', () => {
  let container: AstroContainer;
  let html: string;

  beforeAll(async () => {
    container = await AstroContainer.create();
    html = await container.renderToString(ContactPage);
  });

  it('renders email, phone, and WhatsApp before the conversation photo', () => {
    const main = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)?.[1] ?? '';
    const address = main.match(/<address\b[^>]*>([\s\S]*?)<\/address>/)?.[1] ?? '';
    const rows = [...address.matchAll(/<li\b[^>]*>([\s\S]*?)<\/li>/g)].map((match) => match[1]);

    expect(main.match(/<h1\b/g)).toHaveLength(1);
    expect(main).toContain(escapeHtml(hero.title));
    expect(main).toContain(escapeHtml(hero.intro));
    expect(rows).toHaveLength(3);
    expect(rows[0]).toContain(`href="${escapeHtml(emailHref)}"`);
    const [emailLocal, emailDomain] = channels.email.split('@');
    expect(rows[0].replace(/<wbr\b[^>]*>/, '<wbr>')).toContain(
      `${escapeHtml(emailLocal)}@<wbr>${escapeHtml(emailDomain)}`,
    );
    expect(rows[0]).toContain(escapeHtml(hero.reply));
    expect(rows[1]).toContain(`href="tel:${phone}"`);
    expect(rows[1]).toContain(escapeHtml(channels.phone));
    expect(rows[2]).toContain(`href="https://wa.me/${phone.slice(1)}"`);
    expect(rows[2]).toContain(escapeHtml(channels.chatLabel));
    expect(rows[2]).toContain('icon--arrow-up-right');
    expect(main.split(escapeHtml(hero.reply))).toHaveLength(2);

    const photoIndex = main.indexOf('data-photo-slot="conversation"');
    expect(photoIndex).toBeGreaterThan(main.indexOf('</address>'));
    expect(main.slice(photoIndex)).toContain(`alt="${escapeHtml(hero.image.alt)}"`);
    expect(main.match(/fetchpriority="high"/g)).toHaveLength(1);
  });

  it('keeps the footer privacy destination reachable and all notes visible', () => {
    const footer = html.match(/<footer\b[^>]*>[\s\S]*?<\/footer>/)?.[0] ?? '';
    const note = html.match(/<section\b[^>]*id="privacy"[^>]*>[\s\S]*?<\/section>/)?.[0] ?? '';

    expect(footer).toContain(`href="${getNavHref('privacy')}"`);
    expect(note).toContain(`id="${FRAGMENTS.privacy}" tabindex="-1"`);
    expect(note).toContain(escapeHtml(privacy.title));
    expect(note).toContain(`href="${escapeHtml(privacy.providerUrl)}"`);
    expect(note).toContain(escapeHtml(privacy.providerLabel));
    expect(note).toContain(`href="${escapeHtml(emailHref)}"`);
    expect(note).not.toMatch(/<(?:details|dialog)\b|\shidden[\s=>]/i);

    const articles = [...note.matchAll(/<article\b[^>]*>([\s\S]*?)<\/article>/g)];
    expect(articles).toHaveLength(privacy.items.length);
    privacy.items.forEach(({ title, text }, index) => {
      expect(articles[index][1]).toContain(`<h3>${escapeHtml(title)}</h3>`);
      expect(articles[index][1]).toContain(`<p>${escapeHtml(text)}</p>`);
    });
  });

  it('renders CMS edits to the privacy list without assuming the initial entries', async () => {
    const { privacy: edited } = parseContactYaml(`
seo: { title: Contact, description: Contact details }
hero:
  title: Get in touch
  intro: Tell me about your project
  reply: I reply by email
  image: { src: /media/example.jpg, alt: Two people at a table }
privacy:
  title: Privacy notice
  items:
    - { title: Your data, text: Contact me to exercise your rights. }
  providerLabel: Hosting provider policy
  providerUrl: https://example.com/privacy
`);
    const note = await container.renderToString(PrivacyNote, { props: { privacy: edited } });

    expect(note.match(/<article\b/g)).toHaveLength(1);
    expect(note).toContain(`<h3>${edited.items[0].title}</h3>`);
    expect(note).toContain(`<p>${edited.items[0].text}</p>`);
    expect(note).toContain(`href="${edited.providerUrl}"`);
    expect(note).toContain(`href="${escapeHtml(emailHref)}"`);
  });

  it('uses plain links without forms, embeds, or third-party resource hints', () => {
    expect(html).not.toMatch(/<(?:form|iframe|embed|object)\b/i);
    expect(html).not.toMatch(/\s(?:src|srcset)\s*=\s*["'](?:https?:)?\/\//i);
    const resourceLinks = html.match(/<link\b[^>]*\brel="(?:dns-prefetch|preconnect|modulepreload|prefetch|preload|stylesheet)"[^>]*>/gi) ?? [];
    for (const link of resourceLinks) {
      expect(link).not.toMatch(/\bhref="(?:https?:)?\/\//i);
    }
  });
});
