import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { existsSync, readdirSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { once } from 'node:events';
import { preview } from 'astro';
import { parse } from 'yaml';
import config from '../../astro.config.mjs';
import { encodeContactPayload } from '../../src/lib/contact-payload.ts';
import { FRAGMENTS, LEGACY_ALIASES, PAGE_KEYS, getCanonicalUrl, getPagePath, getProjectPath } from '../../src/lib/routes.ts';
import { launchChrome, until } from './chrome.mjs';

let server;
let pages;
let page;
let origin;
const { channels: { chatLabel, reply }, copy, fallback, error } = parse(await readFile('src/content/contact.yml', 'utf8'));
const channels = { email: 'sample.contact.fixture@example.test', phone: '+39 021 234 5678', chatLabel, reply };
const longEmail = `${'long'.repeat(14)}@${'example'.repeat(8)}.test`;
const contactHash = '#' + FRAGMENTS.contact;
const privacyHash = '#' + FRAGMENTS.privacy;
const emailLink = '[data-channel=email] a';
const headerToggle = '[data-menu-open]';
const menuClose = '[data-menu-close]';
const menuLink = (key) => `.site-menu a[href="${getPagePath(key)}"]`;
const barLink = (key) => `.header-nav a[href="${getPagePath(key)}"]`;
const barKeys = ['profile', 'consulting', 'people', 'training', 'guida', 'onsite'];
const projectSlugs = existsSync('src/content/progetti')
  ? readdirSync('src/content/progetti').filter((file) => file.endsWith('.yml')).map((file) => file.slice(0, -4)) : [];
const builtKeys = PAGE_KEYS.filter((key) => key !== 'projects' || projectSlugs.length > 0);
const builtPaths = [...builtKeys.map(getPagePath), ...projectSlugs.map(getProjectPath)];

before(async () => {
  server = await preview({ logLevel: 'error', server: { host: '127.0.0.1', port: 0 } });
  assert.notEqual(server.port, 4321);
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
    let body;
    if (headers['content-type']?.startsWith('text/html')) {
      const email = url.searchParams.has('long-contact') ? longEmail : channels.email;
      const payload = encodeContactPayload({ ...channels, email, chatLabel: chatLabel?.trim() });
      body = (await proxied.text()).replace(/\bdata-contact="[^"]+"/, `data-contact="${payload}"`);
    } else {
      body = Buffer.from(await proxied.arrayBuffer());
    }
    response.writeHead(proxied.status, headers).end(body);
  }).listen(0, '127.0.0.1');
  await once(pages, 'listening');
  origin = `http://127.0.0.1:${pages.address().port}`;
  assert.notEqual(pages.address().port, 4321);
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

async function key(key, windowsVirtualKeyCode, modifiers = 0) {
  const params = { key, code: key, windowsVirtualKeyCode, modifiers };
  await page.send('Input.dispatchKeyEvent', key === 'Enter'
    ? { type: 'keyDown', text: '\r', ...params }
    : { type: 'rawKeyDown', ...params });
  await page.send('Input.dispatchKeyEvent', { type: 'keyUp', ...params });
}

function isFocused(selector) {
  return page.evaluate(`document.activeElement?.matches(${JSON.stringify(selector)})`);
}

async function tabTo(selector, backwards = false) {
  await key('Tab', 9, backwards ? 8 : 0);
  const unexpected = await page.evaluate(`(() => {
    const active = document.activeElement;
    return active.matches(${JSON.stringify(selector)}) ? null : [active.tagName, active.id, active.className];
  })()`);
  assert.equal(unexpected, null, `Expected ${backwards ? 'Shift+Tab' : 'Tab'} to reach ${selector}`);
}

async function follow(path, target) {
  await key('Enter', 13);
  await expectLocation(path);
  if (target) await until(() => isFocused(target), `focus on ${target}`);
}

async function withPreload(source, run) {
  const { identifier } = await page.send('Page.addScriptToEvaluateOnNewDocument', { source });
  try { await run(); }
  finally { await page.send('Page.removeScriptToEvaluateOnNewDocument', { identifier }); }
}

test('serves exactly the canonical documents with working contacts and separate text underlines', async () => {
  const xml = await fetch(origin + '/sitemap-0.xml').then((response) => response.text());
  const urls = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(([, url]) => url);
  assert.deepEqual(urls.sort(), builtPaths.map((path) => config.site + path).sort());

  for (const path of builtPaths) {
    const raw = await fetch(`http://127.0.0.1:${server.port}` + path).then((response) => response.text());
    assert.match(raw, /data-contact="/);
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
    assert.equal(result.high, path.startsWith('/progetti/') ? Math.min(result.high, 1) : 1);
    assert.equal(result.remainingPayload, false);
    assert.equal(result.privacy, path === getPagePath('contact'));
    assert.equal(result.motion, false);
    assert.equal(result.reply, channels.reply?.trim() || undefined);
  }
});

for (const scripting of [false, true]) {
  test(`reaches the header and the hero action by keyboard ${scripting ? 'with JavaScript' : 'without JavaScript'}`, async () => {
    await viewport(375, 812);
    await page.send('Emulation.setScriptExecutionDisabled', { value: !scripting });
    try {
      await navigate(getPagePath('consulting'));
      await tabTo('.skip-link');
      await tabTo('.brand-link');
      if (scripting) {
        await tabTo('.header-action');
        await tabTo(headerToggle);
        await key('Enter', 13);
        assert.equal(await isFocused(menuClose), true);
        await tabTo(menuLink('home'));
        for (const link of barKeys) await tabTo(menuLink(link));
        await tabTo('.site-menu .action');
        await key('Escape', 27);
        assert.equal(await isFocused(headerToggle), true);
      } else {
        for (const link of barKeys) await tabTo(barLink(link));
        await tabTo('.header-action');
        assert.equal(await page.evaluate(`getComputedStyle(document.querySelector('.site-menu')).display === 'none'`), true);
      }
      await tabTo('.hero-actions .action');
      await follow(getPagePath('consulting') + contactHash, contactHash);
      assert.equal(await page.evaluate("document.querySelectorAll('[data-contact]').length"), scripting ? 0 : 1);
    } finally { await page.send('Emulation.setScriptExecutionDisabled', { value: false }); }
  });
}

test('marks the current page in the header bar and mirrors the menu links', async () => {
  await viewport(1440, 900);
  await navigate(getPagePath('people'));
  const result = await page.evaluate(`(() => ({
    current: [...document.querySelectorAll('.header-nav [aria-current=page]')].map((a) => a.getAttribute('href')),
    bar: [...document.querySelectorAll('.header-nav a')].map((a) => a.getAttribute('href')),
    action: document.querySelector('.header-action').getAttribute('href'),
    logo: document.querySelector('.brand-link').getAttribute('href'),
  }))()`);
  assert.deepEqual(result.current, [getPagePath('people')]);
  assert.deepEqual(result.bar, barKeys.map(getPagePath));
  assert.equal(result.action, getPagePath('contact'));
  assert.equal(result.logo, '/');
});

test('keeps the full bar on one line from 1280px', async () => {
  for (const width of [1280, 1440]) {
    await viewport(width, 900);
    await navigate('/');
    await page.evaluate('document.fonts.ready.then(() => true)');
    const layout = await page.evaluate(`(() => {
      const row = document.querySelector('.header-content').getBoundingClientRect();
      const labels = [...document.querySelectorAll('.header-links .text-link__label')];
      const action = document.querySelector('.header-action').getBoundingClientRect();
      return {
        singleLines: labels.every((label) => label.getClientRects().length === 1),
        fits: action.right <= row.right + 1 && document.documentElement.scrollWidth <= innerWidth,
        toggleHidden: getComputedStyle(document.querySelector('[data-menu-open]')).display === 'none',
        short: row.height <= 100,
      };
    })()`);
    assert.deepEqual(layout, { singleLines: true, fits: true, toggleHidden: true, short: true }, `Header at ${width}px`);
  }
});

test('puts the hero and its action alone on the first screen at 1440x900', async () => {
  await viewport(1440, 900);
  for (const path of builtPaths) {
    await navigate(path);
    const result = await page.evaluate(`(() => {
      const hero = document.querySelector('.hero');
      const action = hero.querySelector('.action');
      return {
        heroBottom: Math.round(hero.getBoundingClientRect().bottom),
        actionBottom: action ? Math.round(action.getBoundingClientRect().bottom) : 0,
        h1: document.querySelectorAll('h1').length,
      };
    })()`);
    assert.equal(result.h1, 1, path);
    assert.ok(result.heroBottom <= 905, `${path}: hero ends at ${result.heroBottom}`);
    if (path !== getPagePath('contact')) assert.ok(result.actionBottom > 0 && result.actionBottom <= 900, `${path}: action at ${result.actionBottom}`);
  }
});

test('keeps the enhanced header on one row at all reviewed mobile widths', async () => {
  await viewport(375, 812);
  await navigate('/');
  await page.evaluate('document.fonts.ready.then(() => true)');
  for (const width of [320, 375, 384, 390, 414, 432]) {
    await viewport(width, 812);
    const layout = await page.evaluate(`(() => {
      const row = document.querySelector('.header-content').getBoundingClientRect();
      const controls = [...document.querySelectorAll('.brand-link, .header-action, .menu-toggle')]
        .map((control) => control.getBoundingClientRect());
      const label = document.querySelector('.menu-toggle__label').getBoundingClientRect();
      return {
        oneRow: controls.every(({ top, bottom }) => Math.abs((top + bottom) / 2 - (row.top + row.bottom) / 2) < 1),
        fits: controls.every(({ left, right }) => left >= row.left && right <= row.right + 1) &&
          document.documentElement.scrollWidth <= innerWidth,
        iconOnly: label.width === 1,
      };
    })()`);
    assert.deepEqual(layout, { oneRow: true, fits: true, iconOnly: width < 432 }, `Header at ${width}px`);
  }
  const canWrap = await page.evaluate(`(() => {
    const label = document.querySelector('.menu-toggle__label');
    const height = label.getBoundingClientRect().height;
    label.textContent = 'Apri il menu di navigazione per scegliere un percorso '.repeat(3);
    return label.getBoundingClientRect().height > height && document.documentElement.scrollWidth <= innerWidth;
  })()`);
  assert.equal(canWrap, true);
});

test('keeps only the two legacy redirects and rewrites nothing else', async () => {
  for (const alias of LEGACY_ALIASES) {
    const path = '/' + alias.slug;
    const source = await fetch(origin + path + '/', { redirect: 'manual' }).then((response) => response.text());
    assert.match(source, /noindex,follow/);
    assert.ok(source.includes(`href="${alias.target}"`));
    await navigate(path + '/', alias.target);
  }
  for (const real of ['/chi-sono/', '/contatti/']) {
    await navigate(real);
    assert.equal(await page.evaluate('!!document.querySelector("h1")'), true);
  }
  await navigate('/chi-sono/#' + FRAGMENTS.education);
  assert.equal(await page.evaluate("!!document.querySelector(':target')"), true);
  await navigate('/contatti/#' + FRAGMENTS.privacy);
  assert.equal(await page.evaluate("!!document.querySelector(':target')"), true);
});

test('mobile menu contains focus and closes across the 1280px breakpoint', async () => {
  const dialog = "document.querySelector('[data-menu-dialog]')";
  await viewport(375, 812);
  await navigate('/');
  await tabTo('.skip-link');
  await tabTo('.brand-link');
  await tabTo('.header-action');
  await tabTo(headerToggle);
  await key('Enter', 13);
  assert.equal(await isFocused(menuClose), true);
  await tabTo(menuLink('home'));
  await tabTo(menuClose, true);
  await key('Escape', 27);
  assert.equal(await isFocused(headerToggle), true);
  assert.equal(await page.evaluate(`!${dialog}.open`), true);
  await key('Enter', 13);
  await tabTo(menuLink('home'));
  await tabTo(menuLink('profile'));
  await tabTo(menuLink('consulting'));
  await tabTo(menuLink('people'));
  await tabTo(menuLink('training'));
  await tabTo(menuLink('guida'));
  await viewport(1280, 900);
  await until(() => page.evaluate(`!${dialog}.open && document.documentElement.style.overflow !== 'hidden'`), 'desktop menu close');
  assert.equal(await isFocused(barLink('guida')), true);
  await viewport(375, 812);
  await withPreload('window.matchMedia = undefined', async () => {
    await navigate(getPagePath('clinic'));
    assert.equal(await page.evaluate("document.querySelector('[data-menu-open]').hidden && document.querySelector('.header-nav').getClientRects().length > 0"), true);
    assert.equal(await page.evaluate("!!document.querySelector('address a[href]')"), true);
  });
});

test('keeps the contact arrow with the final line and preserves selection through emergency wraps', async () => {
  for (const [width, query, email] of [[375, '', channels.email], [320, '?long-contact', longEmail]]) {
    await viewport(width, 812);
    const path = '/' + query + contactHash;
    await navigate(path);
    await until(() => page.evaluate(`!!document.querySelector(${JSON.stringify(emailLink)})`), 'assembled email link');
    await page.evaluate('document.fonts.ready.then(() => true)');
    const layout = await page.evaluate(`(() => {
      const label = document.querySelector('[data-channel=email] .text-link__label');
      const end = label.querySelector('.contact-value__end');
      const range = document.createRange();
      const textRect = (node) => {
        range.selectNodeContents(node);
        return range.getBoundingClientRect();
      };
      const first = textRect(label.firstChild);
      const last = textRect(end.firstChild);
      const arrow = end.querySelector('svg').getBoundingClientRect();
      range.selectNodeContents(label);
      getSelection().removeAllRanges();
      getSelection().addRange(range);
      return {
        wrapped: last.top > first.top,
        attached: arrow.top < last.bottom && arrow.bottom > last.top && Math.abs(arrow.left - last.right - 8) < 1,
        overflow: document.documentElement.scrollWidth > innerWidth,
        breakAfter: label.querySelector('wbr').previousSibling.textContent,
        selection: getSelection().toString(),
      };
    })()`);
    assert.deepEqual(layout, {
      wrapped: true, attached: true, overflow: false, breakAfter: email.split('@')[0] + '@', selection: email,
    }, `Email at ${width}px`);
    await tabTo(emailLink);
  }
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
      const link = document.querySelector('.hero-actions .text-link');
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
