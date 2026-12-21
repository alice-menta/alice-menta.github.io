import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import sharp from 'sharp';
import { parse } from 'yaml';
import config from '../../astro.config.mjs';
import { LEGACY_ALIASES, PAGE_KEYS, getCanonicalUrl, getPagePath } from '../../src/lib/routes.ts';

const built = (key) => existsSync(`dist/${getPagePath(key).slice(1)}index.html`);
const pageKeys = PAGE_KEYS.filter(built);
const readDist = (path, encoding) => readFile(`dist/${path}`, encoding);

test('builds metadata and crawl URLs from the configured site', async () => {
  const sitemap = await readDist('sitemap-index.xml', 'utf8');
  assert.ok(sitemap.includes(`<loc>${config.site}/sitemap-0.xml</loc>`));
  const robots = await readDist('robots.txt', 'utf8');
  assert.ok(robots.includes(`Sitemap: ${config.site}/sitemap-index.xml\n`));

  for (const page of pageKeys) {
    const html = await readDist(`${getPagePath(page).slice(1)}index.html`, 'utf8');
    const canonical = getCanonicalUrl(page, config.site);
    assert.ok(html.includes(`<link rel="canonical" href="${canonical}"`));
    assert.ok(html.includes(`<meta property="og:url" content="${canonical}"`));
    const openGraph = html.match(/<meta property="og:image" content="([^"]+)"/)?.[1];
    const twitter = html.match(/<meta name="twitter:image" content="([^"]+)"/)?.[1];
    assert.ok(openGraph);
    assert.equal(twitter, openGraph);
    const coverUrl = new URL(openGraph);
    assert.equal(coverUrl.origin, config.site);
    const cover = await sharp(await readDist(coverUrl.pathname.slice(1))).metadata();
    assert.deepEqual({ format: cover.format, width: cover.width, height: cover.height, hasAlpha: cover.hasAlpha },
      { format: 'jpeg', width: 1200, height: 630, hasAlpha: false });
    assert.equal(coverUrl.pathname, '/social-cover.jpg');
    assert.match(html, /<meta property="og:image:width" content="1200"/);
    assert.match(html, /<meta property="og:image:height" content="630"/);
    const { logo } = parse(await readFile('src/content/site.yml', 'utf8'));
    assert.ok(html.includes(`<meta property="og:image:alt" content="${logo.alt}"`));
    assert.ok(html.includes(`<meta name="twitter:image:alt" content="${logo.alt}"`));

    const jsonLd = html.match(/<script type="application\/ld\+json">(.*?)<\/script>/)?.[1];
    assert.ok(jsonLd);
    for (const entry of JSON.parse(jsonLd)['@graph']) {
      assert.equal(new URL(entry['@id']).origin, config.site);
      assert.equal(new URL(entry.url).origin, config.site);
      if (entry.image) assert.equal(new URL(entry.image).origin, config.site);
    }
  }
  for (const { slug } of LEGACY_ALIASES) {
    const html = await readDist(`${slug}/index.html`, 'utf8');
    assert.ok(html.includes(`<link rel="canonical" href="${config.site}/"`));
  }
});

test('builds opaque icons and links them from canonical and alias pages', async () => {
  for (const [file, size] of [
    ['favicon.png', 64], ['apple-touch-icon.png', 180], ['icon-192.png', 192], ['icon-512.png', 512],
  ]) {
    const { format, width, height, hasAlpha } = await sharp(await readDist(file)).metadata();
    assert.deepEqual({ format, width, height, hasAlpha }, { format: 'png', width: size, height: size, hasAlpha: false });
  }

  const ico = await readDist('favicon.ico');
  assert.equal(ico.readUInt16LE(2), 1);
  assert.equal(ico.readUInt16LE(4), 1);
  assert.deepEqual([ico[6], ico[7]], [32, 32]);
  const pngOffset = ico.readUInt32LE(18);
  assert.equal(ico.readUInt32LE(14), ico.length - pngOffset);
  const { format, width, height } = await sharp(ico.subarray(pngOffset)).metadata();
  assert.deepEqual({ format, width, height }, { format: 'png', width: 32, height: 32 });

  const manifest = JSON.parse(await readDist('site.webmanifest', 'utf8'));
  assert.deepEqual(manifest, {
    name: 'Alice Menta Beauty Consultant', short_name: 'Alice Menta', start_url: '/', display: 'browser',
    background_color: '#FAF8F5', theme_color: '#FAF8F5',
    icons: [192, 512].map((size) => ({
      src: `/icon-${size}.png`, sizes: `${size}x${size}`, type: 'image/png', purpose: 'any maskable',
    })),
  });

  for (const path of [...pageKeys.map(getPagePath), ...LEGACY_ALIASES.map(({ slug }) => `/${slug}/`)]) {
    const html = await readDist(`${path.slice(1)}index.html`, 'utf8');
    const [head] = html.split('</head>');
    assert.match(head, /<link rel="icon" href="\/favicon.ico" sizes="32x32"/);
    assert.match(head, /<link rel="icon" type="image\/png" sizes="64x64" href="\/favicon.png"/);
    assert.match(head, /<link rel="apple-touch-icon" href="\/apple-touch-icon.png"/);
    assert.match(head, /<link rel="manifest" href="\/site.webmanifest"/);
  }
});
