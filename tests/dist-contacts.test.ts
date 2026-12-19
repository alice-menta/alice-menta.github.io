import { mkdtemp, mkdir, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { gzipSync, brotliCompressSync } from 'node:zlib';
import { expect, test } from 'vitest';
import { scanDist } from '../scripts/check-dist-contacts.mjs';
import { encodeContactPayload } from '../src/lib/contact-payload';
import { PAGE_KEYS, LEGACY_ALIASES, getPagePath } from '../src/lib/routes';

const channels = {
  email: 'edited+cms@example.test', phone: '+39 021 234 5678',
  emailLabel: 'Email', phoneLabel: 'Call', chatLabel: 'Chat',
};
const required = [
  ...PAGE_KEYS.map((key) => getPagePath(key).slice(1) + 'index.html'),
  ...LEGACY_ALIASES.map(({ slug }) => slug + '/index.html'),
  'robots.txt', 'sitemap-index.xml', 'sitemap-0.xml', 'favicon.png',
];

async function withArtifact(run: (root: string, write: (path: string, data: string | Buffer) => Promise<void>) => Promise<void>) {
  const root = await mkdtemp('.build-contact-scan-');
  const write = async (path: string, data: string | Buffer) => {
    const file = join(root, path);
    await mkdir(dirname(file), { recursive: true });
    await writeFile(file, data);
  };
  try { await run(root, write); }
  finally { await rm(root, { recursive: true, force: true }); }
}

async function buildFixture(write: (path: string, data: string) => Promise<void>) {
  for (const name of required) await write(name, '<p>Build fixture</p>');
}

test('fails closed for missing, empty and incomplete output', async () => {
  await withArtifact(async (root, write) => {
    await expect(scanDist(join(root, 'absent'), channels)).rejects.toThrow('missing output directory');
    await expect(scanDist(root, channels)).rejects.toThrow('missing or empty');
    await buildFixture(write);
    await write('index.html', '');
    await expect(scanDist(root, channels)).rejects.toThrow('missing or empty');
  });
});

test('accepts only encoded values and allows contact-related editorial labels', async () => {
  await withArtifact(async (root, write) => {
    await buildFixture(write);
    const payload = encodeContactPayload(channels);
    await write('index.html', `<p>Email</p><p>Reply in 24 hours.</p><div data-contact="${payload}"></div>`);
    await expect(scanDist(root, channels)).resolves.toBe(required.length);
    await write('index.html', Buffer.from(payload, 'base64'));
    await expect(scanDist(root, channels)).rejects.toThrow('forbidden contact scheme');
  });
});

test.each<[string, string | Buffer, RegExp]>([
  ['index.html', `<p>${channels.email.replace('@', '<wbr>@')}</p>`, /email address/],
  ['_astro/min.js', 'const a="mAiLtO:";', /forbidden contact/],
  ['_astro/min.js', 'const a="TeL:";', /forbidden contact/],
  ['_astro/min.js', 'const a="https://WA.ME/";', /forbidden contact/],
  ['_astro/min.js.map', '{}', /source or CMS/],
  ['_astro/min.js', '//# sourceMappingURL=data:application/json;base64,e30=', /source map reference/],
  ['_astro/v.css', 'p::before{content:"(+39) 021.234-5678"}', /phone number/],
  ['nested/.hidden/payload', '0212345678', /phone number/],
  ['nested/payload.json', '{"phone":"390212345678"}', /phone number/],
  ['nested/payload.xml', '<item>+39&#32;021&#32;234&#32;5678</item>', /phone number/],
  ['nested/payload.txt', 'another%40example.test', /email address/],
  ['nested/payload.txt', 'We answer at +44 20 7946 0958', /phone number/],
  ['_astro/photo.jpeg', Buffer.concat([Buffer.from([255, 0, 193]), Buffer.from(channels.email)]), /email address/],
  ['_astro/metadata', Buffer.from('WA.ME', 'utf16le'), /forbidden contact/],
  ['nested/bundle.gz', gzipSync('021-234-5678'), /phone number/],
  ['nested/bundle.br', brotliCompressSync('mailto:'), /forbidden contact/],
  ['nested/copy.yml', 'title: Fixture', /source or CMS/],
  ['nested/guide.json.gz', gzipSync('{}'), /source or CMS/],
])('rejects contamination in %s without printing contact values', async (path, data, rule) => {
  await withArtifact(async (root, write) => {
    await buildFixture(write);
    await write(path, data);
    await expect(scanDist(root, channels)).rejects.toThrow(rule);
    try { await scanDist(root, channels); } catch (error) {
      expect(String(error)).not.toContain(channels.email);
      expect(String(error)).not.toContain(channels.phone);
    }
  });
});

test('redacts a contaminated artifact name', async () => {
  await withArtifact(async (root, write) => {
    await buildFixture(write);
    await write(`nested/${channels.email}`, 'asset');
    await expect(scanDist(root, channels)).rejects.toThrow('[redacted artifact path]');
  });
});
