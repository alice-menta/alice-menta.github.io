import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { once } from 'node:events';
import { preview } from 'astro';
import { parse } from 'yaml';
import { FRAGMENTS, LEGACY_ALIASES, PAGE_KEYS, getCanonicalUrl, getPagePath } from '../../src/lib/routes.ts';
import { launchChrome, until } from './chrome.mjs';

let server;
let pages;
let page;
let origin;
const { channels, copy, fallback, error } = parse(await readFile('src/content/contact.yml', 'utf8'));
const contactHash = '#' + FRAGMENTS.contact;

before(async () => {
  server = await preview({ logLevel: 'error', server: { host: '127.0.0.1', port: 0 } });
  // `astro preview` answers 404 to slashless paths under trailingSlash "always"; GitHub Pages
  // redirects them to the slash form, so put the same normalization in front of the preview.
  const upstream = `http://127.0.0.1:${server.port}`;
  pages = createServer(async (request, response) => {
    const url = new URL(request.url, upstream);
    if (!url.pathname.endsWith('/') && !/\.[^/]+$/.test(url.pathname)) {
      response.writeHead(301, { location: url.pathname + '/' + url.search }).end();
      return;
    }
    const proxied = await fetch(upstream + request.url, { redirect: 'manual' });
    const headers = Object.fromEntries(proxied.headers);
    for (const name of ['content-encoding', 'content-length', 'transfer-encoding']) delete headers[name];
    response.writeHead(proxied.status, headers).end(Buffer.from(await proxied.arrayBuffer()));
  }).listen(0, '127.0.0.1');
  await once(pages, 'listening');
  origin = `http://127.0.0.1:${pages.address().port}`;
  page = await launchChrome();
  await page.send('Page.enable');
  await viewport(1440, 900);
  await page.send('Emulation.setEmulatedMedia', {
    features: [{ name: 'prefers-reduced-motion', value: 'reduce' }],
  });
});

after(async () => {
  try { await page?.close(); }
  finally {
    pages?.close();
    await server?.stop();
  }
});

async function viewport(width, height) {
  await page.send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false });
}

async function expectLocation(path) {
  await until(() => page.evaluate(
    `location.href === ${JSON.stringify(origin + path)} && document.readyState === 'complete'`,
  ), 'requested document and fragment');
}

async function navigate(path, destination = path) {
  const { errorText } = await page.send('Page.navigate', { url: origin + path });
  assert.equal(errorText, undefined);
  await expectLocation(destination);
}

async function key(key, windowsVirtualKeyCode) {
  await page.send('Input.dispatchKeyEvent', { type: 'rawKeyDown', key, windowsVirtualKeyCode });
  await page.send('Input.dispatchKeyEvent', { type: 'keyUp', key, windowsVirtualKeyCode });
}

async function withPreload(source, run) {
  const { identifier } = await page.send('Page.addScriptToEvaluateOnNewDocument', { source });
  try { await run(); }
  finally { await page.send('Page.removeScriptToEvaluateOnNewDocument', { identifier }); }
}

test('serves exactly the canonical documents with working contacts and separate text underlines', async () => {
  const xml = await fetch(origin + '/sitemap-0.xml').then((response) => response.text());
  const urls = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(([, url]) => url);
  assert.deepEqual(urls.sort(), PAGE_KEYS.map((key) => getCanonicalUrl(key)).sort());

  for (const key of PAGE_KEYS) {
    const path = getPagePath(key);
    const raw = await fetch(origin + path).then((response) => response.text());
    assert.match(raw, /data-contact="/);
    assert.ok(!raw.includes(channels.email) && !raw.includes(channels.phone));
    assert.doesNotMatch(raw, /mailto:|tel:|wa\.me/i);
    await navigate(path + contactHash);
    await until(() => page.evaluate("!!document.querySelector('[data-channel=email] a[href]')"), 'assembled links');
    const result = await page.evaluate(`(() => {
      const links = [...document.querySelectorAll('address a')];
      const label = links[0].querySelector('span');
      return {
        all: links.map(link => [link.getAttribute('href'), link.textContent.trim()]),
        beforeBreak: label.querySelector('wbr')?.previousSibling.textContent,
        outline: getComputedStyle(label).textDecorationLine,
        border: getComputedStyle(links[0]).borderBottomWidth,
        rulers: document.querySelectorAll('hr').length,
        high: document.querySelectorAll('img[fetchpriority=high]').length,
        remainingPayload: !!document.querySelector('[data-contact]'),
        privacy: !!document.getElementById(${JSON.stringify(FRAGMENTS.privacy)}),
        motion: document.documentElement.hasAttribute('data-motion'),
        reply: document.getElementById('contact-reply')?.textContent,
      };
    })()`);
    const compact = channels.phone.replaceAll(' ', '');
    const expected = [['mailto:' + channels.email, channels.email], ['tel:' + compact, channels.phone]];
    if (channels.chatLabel?.trim()) expected.push(['https://wa.me/' + compact.slice(1), channels.chatLabel.trim()]);
    assert.deepEqual(result.all, expected);
    assert.equal(result.beforeBreak, channels.email.split('@')[0] + '@');
    assert.equal(result.outline, 'underline');
    assert.equal(result.border, '0px');
    assert.equal(result.rulers, 0);
    assert.equal(result.high, 1);
    assert.equal(result.remainingPayload, false);
    assert.equal(result.privacy, key === 'guide');
    assert.equal(result.motion, false);
    assert.equal(result.reply, channels.reply?.trim() || undefined);
  }
});

test('keeps canonical content and contact fallback usable without JavaScript', async () => {
  await viewport(375, 812);
  await page.send('Emulation.setScriptExecutionDisabled', { value: true });
  try {
    await navigate('/' + contactHash);
    const state = await page.evaluate(`({
      fallback: document.querySelector('[data-contact-fallback]').textContent,
      channels: document.querySelectorAll('address a').length,
      nav: getComputedStyle(document.querySelector('.header-nav')).display,
      menu: document.querySelector('[data-menu-open]').hidden,
      focusable: document.querySelector('#main').tabIndex,
    })`);
    assert.deepEqual(state, { fallback, channels: 0, nav: 'block', menu: true, focusable: -1 });
    for (const alias of LEGACY_ALIASES) await navigate('/' + alias.slug + '/', alias.target);
  } finally { await page.send('Emulation.setScriptExecutionDisabled', { value: false }); }
});

test('rewrites only the closed list of legacy bookmarks and keeps Back out of the aliases', async () => {
  for (const alias of LEGACY_ALIASES) {
    const path = '/' + alias.slug;
    const source = await fetch(origin + path + '/', { redirect: 'manual' }).then((response) => response.text());
    assert.match(source, /noindex,follow/);
    assert.ok(source.includes(`href="${alias.target}"`));
    await navigate(path + '/#unknown', alias.target);
    await navigate(path, alias.target);
    for (const hash of alias.fragments) {
      const destination = '/#' + hash;
      await navigate(getPagePath('center'));
      await navigate(path + '/#' + hash, destination);
      assert.equal(await page.evaluate("!!document.querySelector(':target')"), true);
      const { entries, currentIndex } = await page.send('Page.getNavigationHistory');
      await page.send('Page.navigateToHistoryEntry', { entryId: entries[currentIndex - 1].id });
      await expectLocation(getPagePath('center'));
    }
  }
});

test('mobile menu contains focus, closes across breakpoints and keeps repeat hash navigation focused', async () => {
  const open = "document.querySelector('[data-menu-open]')";
  const dialog = "document.querySelector('[data-menu-dialog]')";
  await viewport(375, 812);
  await navigate('/');
  await until(() => page.evaluate(`!${open}.hidden`), 'enhanced menu toggle');

  await page.evaluate(`${open}.click()`);
  assert.equal(await page.evaluate("document.activeElement.hasAttribute('data-menu-close')"), true);
  await key('Tab', 9);
  assert.equal(await page.evaluate(`${dialog}.contains(document.activeElement)`), true);
  await key('Escape', 27);
  assert.equal(await page.evaluate(`!${dialog}.open && document.activeElement === ${open}`), true);

  const before = await page.send('Page.getNavigationHistory');
  for (let attempt = 0; attempt < 2; attempt++) {
    await page.evaluate(`${open}.click(); ${dialog}.querySelector('.action').click()`);
    await expectLocation('/' + contactHash);
    await until(() => page.evaluate(`document.activeElement.id === ${JSON.stringify(FRAGMENTS.contact)}`), 'contact fragment focus');
  }

  const after = await page.send('Page.getNavigationHistory');
  assert.equal(after.currentIndex, before.currentIndex + 1);
  await page.send('Page.navigateToHistoryEntry', { entryId: before.entries[before.currentIndex].id });
  await expectLocation('/');
  await page.evaluate(`${open}.click()`);
  await viewport(768, 1024);
  await until(() => page.evaluate(`!${dialog}.open && document.documentElement.style.overflow !== 'hidden'`), 'desktop menu close');
  await viewport(375, 812);
  await withPreload('window.matchMedia = undefined', async () => {
    await navigate(getPagePath('clinic'));
    assert.equal(await page.evaluate(`${open}.hidden && document.querySelector('.header-nav').getClientRects().length > 0`), true);
    assert.equal(await page.evaluate("!!document.querySelector('address a[href]')"), true);
  });
});

test('copies exact values on success, announces repeat and rejection, and preserves focus and manual selection', async () => {
  await withPreload(`
    window.copied = [];
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: {
      writeText(value) {
        window.copied.push(value);
        return window.denyCopy ? Promise.reject(new Error('Denied')) : Promise.resolve();
      }
    } });
  `, async () => {
    await navigate(getPagePath('training') + contactHash);
    const emailButton = "document.querySelector('[data-channel=email] button')";
    const phoneButton = "document.querySelector('[data-channel=phone] button')";
    const announce = async (label) => until(() => page.evaluate(
      `document.querySelector('[role=status]').textContent === ${JSON.stringify(label)}`,
    ), 'copy status announcement');
    await page.evaluate(`${emailButton}.focus(); ${emailButton}.click()`);
    await announce(copy.emailSuccess);
    await page.evaluate(`${emailButton}.click()`);
    await announce(copy.emailSuccess);
    await page.evaluate(`${phoneButton}.focus(); ${phoneButton}.click()`);
    await announce(copy.phoneSuccess);

    const selection = await page.evaluate(`(() => {
      const value = document.querySelector('[data-channel=email] .text-link__label');
      const range = document.createRange();
      range.selectNodeContents(value);
      getSelection().removeAllRanges();
      getSelection().addRange(range);
      window.denyCopy = true;
      ${phoneButton}.click();
      return getSelection().toString();
    })()`);
    assert.equal(selection, channels.email);
    await announce(copy.failure);
    assert.equal(await page.evaluate('getSelection().toString()'), selection);
    assert.equal(await page.evaluate(`document.activeElement === ${phoneButton}`), true);
    assert.deepEqual(await page.evaluate('window.copied'), [channels.email, channels.email, ...Array(2).fill(channels.phone.replaceAll(' ', ''))]);
  });
});

test('keeps manual contact links without clipboard and gives a safe fallback for missing APIs or a corrupt payload', async () => {
  const path = getPagePath('center');
  await withPreload("Object.defineProperty(navigator, 'clipboard', { value: undefined })", async () => {
    await navigate(path);
    assert.equal(await page.evaluate("!!document.querySelector('address a[href]') && !document.querySelector('[data-copy]')"), true);
  });
  await withPreload('window.TextDecoder = undefined', async () => {
    await navigate(getPagePath('training'));
    assert.equal(await page.evaluate("document.querySelector('[data-contact-fallback]').textContent"), fallback);
  });
  await withPreload(`
    new MutationObserver((records, observer) => {
      const contact = document.querySelector('[data-contact]');
      if (contact) { contact.dataset.contact = 'bad'; observer.disconnect(); }
    }).observe(document, { childList: true, subtree: true });
  `, async () => {
    await navigate(path);
    assert.equal(await page.evaluate("document.querySelector('[data-contact-fallback]').textContent"), error);
    assert.equal(await page.evaluate("!!document.querySelector('address a[href]')"), false);
  });
});

test('wraps long link labels without clipping, including in forced colors', async () => {
  await viewport(320, 812);
  await page.send('Emulation.setEmulatedMedia', { features: [
    { name: 'forced-colors', value: 'active' }, { name: 'prefers-reduced-motion', value: 'reduce' },
  ] });
  try {
    await navigate('/');
    const linkStyle = await page.evaluate(`(() => {
      const link = document.querySelector('.guide-contexts .text-link');
      const label = link.firstElementChild;
      label.textContent = label.textContent.repeat(12);
      const icon = link.querySelector('svg');
      link.focus();
      const bounds = label.getBoundingClientRect();
      return {
        multi: bounds.height > 44,
        lines: getComputedStyle(label).textDecorationLine,
        size: icon.getBoundingClientRect().width,
        focus: getComputedStyle(link).outlineWidth,
        overflow: document.documentElement.scrollWidth > innerWidth,
      };
    })()`);
    assert.deepEqual(linkStyle, { multi: true, lines: 'underline', size: 20, focus: '3px', overflow: false });
  } finally {
    await page.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  }
});
