import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { preview } from 'astro';
import { FRAGMENTS, ROUTES, SERVICE_KEYS, getServiceHref } from '../../src/lib/routes.ts';
import { launchChrome, until } from './chrome.mjs';

let server;
let page;
let origin;

before(async () => {
  server = await preview({ logLevel: 'error', server: { host: '127.0.0.1', port: 0 } });
  origin = `http://127.0.0.1:${server.port}`;
  page = await launchChrome();
  await page.send('Page.enable');
  await viewport(1440, 900);
  await page.send('Emulation.setEmulatedMedia', {
    features: [{ name: 'prefers-reduced-motion', value: 'reduce' }],
  });
});

after(async () => {
  try {
    await page?.close();
  } finally {
    await server?.stop();
  }
});

async function viewport(width, height) {
  await page.send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false });
}

async function navigate(path) {
  const { errorText } = await page.send('Page.navigate', { url: origin + path });
  assert.equal(errorText, undefined);
  await until(() => page.evaluate(
    `location.href === ${JSON.stringify(origin + path)} && document.readyState === 'complete'`,
  ), path);
}

async function key(key, windowsVirtualKeyCode) {
  await page.send('Input.dispatchKeyEvent', { type: 'rawKeyDown', key, windowsVirtualKeyCode });
  await page.send('Input.dispatchKeyEvent', { type: 'keyUp', key, windowsVirtualKeyCode });
}

async function expectChapter(href) {
  await until(() => page.evaluate(`(() => {
    if (location.href !== ${JSON.stringify(origin + href)}) return false;
    const heading = document.querySelector('.service-chapter:target h2');
    const bounds = heading?.getBoundingClientRect();
    return bounds && bounds.top >= 0 && bounds.bottom <= innerHeight;
  })()`), `the visible chapter at ${href}`);
}

test('all four direct service hashes bring the requested chapter into view', async () => {
  for (const service of SERVICE_KEYS) {
    const href = getServiceHref(service);
    await navigate(href);
    await expectChapter(href);
  }
});

test('all four Home directory links support navigation, Back, and Forward', async () => {
  for (const service of SERVICE_KEYS) {
    const href = getServiceHref(service);
    await navigate(ROUTES.home);
    await page.evaluate(`document.querySelector('.index-row__link[href="${href}"]').focus()`);
    await key('Enter', 13);
    await expectChapter(href);

    const { entries, currentIndex } = await page.send('Page.getNavigationHistory');
    await page.send('Page.navigateToHistoryEntry', { entryId: entries[currentIndex - 1].id });
    await until(() => page.evaluate(`location.href === ${JSON.stringify(origin + ROUTES.home)}`), 'Back to Home');
    await page.send('Page.navigateToHistoryEntry', { entryId: entries[currentIndex].id });
    await expectChapter(href);
  }
});

test('multiple FAQ answers open and close independently with JavaScript disabled', async () => {
  await page.send('Emulation.setScriptExecutionDisabled', { value: true });
  try {
    await navigate(ROUTES.services);
    const states = () => page.evaluate(`Array.from(document.querySelectorAll('.faq-item')).slice(0, 2).map((item) => ({
      open: item.open,
      visible: item.querySelector('.faq-item__body p').checkVisibility({ contentVisibilityAuto: true }),
    }))`);
    const closed = { open: false, visible: false };
    const open = { open: true, visible: true };

    assert.deepEqual(await states(), [closed, closed]);
    await page.evaluate("document.querySelector('.faq-item summary').focus()");
    await key(' ', 32);
    await key('Tab', 9);
    await key(' ', 32);
    assert.deepEqual(await states(), [open, open]);

    await page.evaluate("document.querySelector('.faq-item summary').focus()");
    await key(' ', 32);
    assert.deepEqual(await states(), [closed, open]);
    await key('Tab', 9);
    await key(' ', 32);
    assert.deepEqual(await states(), [closed, closed]);
  } finally {
    await page.send('Emulation.setScriptExecutionDisabled', { value: false });
  }
});

test('keyboard fragment links focus their destination and resume Tab navigation there', async () => {
  async function expectDestination(id, nextSelector) {
    await key('Enter', 13);
    await until(() => page.evaluate(`document.activeElement.id === '${id}'`), `focus on #${id}`);
    assert.equal(await page.evaluate("document.activeElement.matches(':focus-visible')"), true);
    assert.equal(await page.evaluate('getComputedStyle(document.activeElement).outlineStyle'), 'solid');
    assert.ok(await page.evaluate('parseFloat(getComputedStyle(document.activeElement).outlineOffset) < 0'));
    await key('Tab', 9);
    assert.equal(await page.evaluate(`document.activeElement.matches('${nextSelector}')`), true);
  }

  await navigate(ROUTES.services);
  await key('Tab', 9);
  assert.equal(await page.evaluate("document.activeElement.matches('.skip-link')"), true);
  await expectDestination(FRAGMENTS.main, 'main .action');

  const fragment = getServiceHref('classroom', { inPage: true });
  await page.evaluate(`document.querySelector('.services-index__link[href="${fragment}"]').focus()`);
  await expectDestination(fragment.slice(1), '.faq-item:first-child summary');

  await page.evaluate("document.querySelector('.site-footer__back').focus()");
  await expectDestination(FRAGMENTS.top, '.skip-link');
});

test('mobile navigation stays in flow when matchMedia is unavailable', async () => {
  await viewport(375, 812);
  const { identifier } = await page.send('Page.addScriptToEvaluateOnNewDocument', {
    source: 'window.matchMedia = undefined;',
  });
  try {
    await navigate(`${ROUTES.home}?menu-fallback`);
    assert.equal(await page.evaluate(`document.querySelector('[data-site-header]').hasAttribute('data-menu-enhanced')`), false);
    assert.equal(await page.evaluate("document.querySelector('[data-menu-open]').hidden"), true);
    assert.equal(await page.evaluate("Array.from(document.querySelectorAll('.site-nav a')).filter((link) => link.checkVisibility()).length"), 4);
  } finally {
    await page.send('Page.removeScriptToEvaluateOnNewDocument', { identifier });
    await viewport(1440, 900);
  }
});
