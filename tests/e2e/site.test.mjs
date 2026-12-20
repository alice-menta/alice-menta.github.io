import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { once } from 'node:events';
import { preview } from 'astro';
import { parse } from 'yaml';
import { encodeContactPayload } from '../../src/lib/contact-payload.ts';
import { AUDIENCE_KEYS, FRAGMENTS, LEGACY_ALIASES, PAGE_KEYS, getCanonicalUrl, getPagePath } from '../../src/lib/routes.ts';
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
const privacyLink = `footer a[href$="${privacyHash}"]`;
const privacyProvider = '#privacy a[href^="https:"]';
const educationLink = `#alice a[href="#${FRAGMENTS.education}"]`;
const headerToggle = '[data-menu-open]';
const menuClose = '[data-menu-close]';
const menuAction = '.site-menu .action';
const headerLink = (fragment, menu = false) => `${menu ? '.site-menu' : '.header-nav'} a[href="/#${fragment}"]`;
const entrance = (key) => `.guide-contexts a[href="${getPagePath(key)}"]`;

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
  assert.deepEqual(urls.sort(), PAGE_KEYS.map((key) => getCanonicalUrl(key)).sort());

  for (const key of PAGE_KEYS) {
    const path = getPagePath(key);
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
    assert.equal(result.high, 1);
    assert.equal(result.remainingPayload, false);
    assert.equal(result.privacy, key === 'guide');
    assert.equal(result.motion, false);
    assert.equal(result.reply, channels.reply?.trim() || undefined);
  }
});

const workLink = (fragment) => `#lavoro a[href="/#${fragment}"]`;
const footerEntrance = (key) => `footer nav a[href="${getPagePath(key)}"]`;

async function tabPastContacts(scripting, next) {
  if (scripting) {
    const phone = '[data-channel=phone] a';
    await tabTo(emailLink);
    await tabTo(phone);
    await tabTo(emailLink, true);
    await tabTo(phone);
    if (chatLabel?.trim()) await tabTo('[data-channel=chat] a');
  }
  await tabTo(next);
}

for (const scripting of [false, true]) {
  test(`traverses the canonical journeys by keyboard ${scripting ? 'with reduced motion' : 'without JavaScript'}`, async () => {
    await viewport(375, 812);
    await page.send('Emulation.setScriptExecutionDisabled', { value: !scripting });
    try {
      await withPreload("Object.defineProperty(navigator, 'clipboard', { value: undefined })", async () => {
        await navigate(getPagePath('center'));
        await navigate('/');
        await tabTo('.skip-link');
        await tabTo('.brand-link');
        if (scripting) {
          await tabTo('.header-action');
          await tabTo(headerToggle);
          await key('Enter', 13);
          assert.equal(await isFocused(menuClose), true);
          await tabTo(headerLink(FRAGMENTS.contexts, true));
        } else {
          const contexts = headerLink(FRAGMENTS.contexts);
          const method = headerLink(FRAGMENTS.method);
          const profile = headerLink(FRAGMENTS.profile);
          await tabTo(contexts);
          await tabTo(method);
          await tabTo(profile);
          await tabTo('.header-action');
          await tabTo(profile, true);
          await tabTo(method, true);
          await tabTo(contexts, true);
          assert.equal(await page.evaluate(`(() => {
            const nav = document.querySelector('.header-nav');
            const action = document.querySelector('.header-action');
            const dialog = document.querySelector('.site-menu');
            return nav.getBoundingClientRect().bottom <= action.getBoundingClientRect().top &&
              getComputedStyle(dialog).display === 'none';
          })()`), true);
        }
        const contextsHash = '#' + FRAGMENTS.contexts;
        await follow('/' + contextsHash, contextsHash);
        for (const audience of AUDIENCE_KEYS) await tabTo(entrance(audience));
        for (const audience of AUDIENCE_KEYS.slice(0, -1).reverse()) await tabTo(entrance(audience), true);

        for (const [index, audience] of AUDIENCE_KEYS.entries()) {
          if (index > 0) {
            await navigate('/' + contextsHash);
            for (const choice of AUDIENCE_KEYS.slice(0, index + 1)) await tabTo(entrance(choice));
          }
          const path = getPagePath(audience);
          await follow(path);
          await tabTo('.skip-link');
          await follow(path + '#main', '#main');
          await tabTo(workLink(FRAGMENTS.method));
          await tabTo(workLink(FRAGMENTS.profile));
          await tabTo(workLink(FRAGMENTS.method), true);

          if (audience === 'center') {
            const method = '#' + FRAGMENTS.method;
            await follow('/' + method, method);
            await tabTo('.guide-method-action');
            await tabTo(educationLink);
            await tabTo('.guide-method-action', true);
          } else if (audience === 'clinic') {
            await tabTo(workLink(FRAGMENTS.profile));
            const profile = '#' + FRAGMENTS.profile;
            await follow('/' + profile, profile);
            await tabTo(educationLink);
            const education = '#' + FRAGMENTS.education;
            await follow('/' + education, education);
            await tabTo(scripting ? emailLink : privacyProvider);
            await tabTo(educationLink, true);
          }
          if (audience !== 'training') {
            await navigate(path + '#lavoro');
            await tabTo(workLink(FRAGMENTS.method));
          }
          await tabTo(workLink(FRAGMENTS.profile));
          await tabTo('#lavoro .action');
          await follow(path + contactHash, contactHash);
          if (!scripting) {
            assert.equal(await page.evaluate(`document.querySelector('[data-contact-fallback]').textContent ===
              ${JSON.stringify(fallback)} && !document.querySelector('address a')`), true);
          }
          await tabPastContacts(scripting, footerEntrance('center'));
          for (const destination of AUDIENCE_KEYS.slice(1)) await tabTo(footerEntrance(destination));
          await tabTo(privacyLink);
          await tabTo(footerEntrance('training'), true);
          await tabTo(privacyLink);
          await follow('/' + privacyHash, privacyHash);
          await tabTo(privacyProvider);
          const privacyContact = `#privacy a[href="${contactHash}"]`;
          await tabTo(privacyContact);
          await tabTo(privacyProvider, true);
          await tabTo(privacyContact);
          await follow('/' + contactHash, contactHash);
          await tabPastContacts(scripting, privacyProvider);
        }
        if (!scripting) {
          for (const alias of LEGACY_ALIASES) await navigate('/' + alias.slug + '/', alias.target);
        } else {
          assert.equal(await page.evaluate("matchMedia('(prefers-reduced-motion: reduce)').matches && !document.documentElement.hasAttribute('data-motion')"), true);
        }
      });
    } finally { await page.send('Emulation.setScriptExecutionDisabled', { value: false }); }
  });
}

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
  await navigate(getPagePath('center'));
  await navigate('/');
  await tabTo('.skip-link');
  await tabTo('.brand-link');
  await tabTo('.header-action');
  await tabTo(headerToggle);
  await key('Enter', 13);
  assert.equal(await isFocused(menuClose), true);
  await tabTo(headerLink(FRAGMENTS.contexts, true));
  await tabTo(menuClose, true);
  await key('Escape', 27);
  assert.equal(await isFocused(headerToggle), true);
  assert.equal(await page.evaluate(`!${dialog}.open`), true);

  const before = await page.send('Page.getNavigationHistory');
  for (let attempt = 0; attempt < 2; attempt++) {
    await key('Enter', 13);
    for (const fragment of [FRAGMENTS.contexts, FRAGMENTS.method, FRAGMENTS.profile]) {
      await tabTo(headerLink(fragment, true));
    }
    await tabTo(menuAction);
    await follow('/' + contactHash, contactHash);
    await tabTo(emailLink);
    await tabTo(educationLink, true);
    await tabTo('.guide-method-action', true);
    for (const audience of [...AUDIENCE_KEYS].reverse()) await tabTo(entrance(audience), true);
    await tabTo(headerToggle, true);
  }

  const history = await page.send('Page.getNavigationHistory');
  const previous = before.entries[before.currentIndex];
  assert.equal(history.entries[history.currentIndex - 1]?.id, previous.id);
  await key('Enter', 13);
  await tabTo(headerLink(FRAGMENTS.contexts, true));
  await tabTo(headerLink(FRAGMENTS.method, true));
  await viewport(768, 1024);
  await until(() => page.evaluate(`!${dialog}.open && document.documentElement.style.overflow !== 'hidden'`), 'desktop menu close');
  assert.equal(await isFocused(headerLink(FRAGMENTS.method)), true);
  await tabTo(headerLink(FRAGMENTS.profile));
  await tabTo(headerLink(FRAGMENTS.method), true);
  await page.send('Page.navigateToHistoryEntry', { entryId: previous.id });
  await expectLocation('/');
  await viewport(375, 812);
  await withPreload('window.matchMedia = undefined', async () => {
    await navigate(getPagePath('clinic'));
    assert.equal(await page.evaluate(`${open}.hidden && document.querySelector('.header-nav').getClientRects().length > 0`), true);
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
    await tabTo(educationLink, true);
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
