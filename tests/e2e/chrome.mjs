import { spawn, spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { once } from 'node:events';
import { dirname, resolve } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';

export async function until(read, description) {
  const deadline = Date.now() + 8_000;
  do {
    const result = await read();
    if (result) return result;
    await delay(50);
  } while (Date.now() < deadline);
  throw new Error(`Timed out waiting for ${description}`);
}

export async function connectPage(port) {
  const response = await fetch(`http://127.0.0.1:${port}/json/list`);
  const targets = await response.json();
  const tab = targets.find(({ type }) => type === 'page');
  const socket = new WebSocket(tab.webSocketDebuggerUrl);
  await once(socket, 'open');

  let nextId = 0;
  const pending = new Map();
  socket.addEventListener('message', ({ data }) => {
    const { id, result, error } = JSON.parse(data);
    const request = pending.get(id);
    if (!request) return;
    pending.delete(id);
    clearTimeout(request.timer);
    if (error) request.reject(new Error(error.message));
    else request.resolve(result);
  });
  socket.addEventListener('close', () => {
    for (const { reject, timer } of pending.values()) {
      clearTimeout(timer);
      reject(new Error('Chrome disconnected'));
    }
    pending.clear();
  });

  function send(method, params = {}) {
    return new Promise((resolve, reject) => {
      const id = ++nextId;
      socket.send(JSON.stringify({ id, method, params }));
      const timer = setTimeout(() => {
        pending.delete(id);
        reject(new Error(`Chrome did not respond to ${method}`));
      }, 8_000);
      pending.set(id, { resolve, reject, timer });
    });
  }

  async function evaluate(expression) {
    const { result, exceptionDetails } = await send('Runtime.evaluate', {
      expression,
      awaitPromise: true,
      returnByValue: true,
    });
    if (exceptionDetails) throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text);
    return result.value;
  }

  return { send, evaluate, disconnect: () => socket.close() };
}

function killProfileProcesses(profile) {
  if (process.platform === 'win32') {
    const script = `Get-CimInstance Win32_Process -Filter "Name like 'chrome%'" | Where-Object { $_.CommandLine -like '*' + $env:CHROME_PROFILE + '*' } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }`;
    spawnSync('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', script], {
      stdio: 'ignore', windowsHide: true, env: { ...process.env, CHROME_PROFILE: profile },
    });
  } else {
    spawnSync('pkill', ['-9', '-f', `--user-data-dir=${profile}`], { stdio: 'ignore' });
  }
}

export async function launchChrome() {
  const chrome = process.env.CHROME_BIN || [
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
  ].find(existsSync);
  if (!chrome) throw new Error('Install Chrome or set CHROME_BIN to a Chromium executable');

  const workspace = resolve('.');
  const profile = await mkdtemp(resolve(workspace, '.build-chrome-'));
  const browser = spawn(chrome, [
    '--headless=new', '--no-first-run', '--disable-background-networking', '--disable-gpu',
    ...(process.env.CHROME_NO_SANDBOX === '1' ? ['--no-sandbox'] : []),
    '--remote-debugging-port=0', `--user-data-dir=${profile}`, 'about:blank',
  ], { stdio: 'ignore', windowsHide: true });
  const exited = once(browser, 'exit');
  // Attach a handler immediately in case Chrome cannot be spawned.
  exited.catch(() => {});

  let page;
  async function close() {
    if (page) {
      await page.send('Browser.close').catch(() => {});
      page.disconnect();
    }
    browser.kill();
    await Promise.race([exited.catch(() => {}), delay(2_000)]);
    // The launcher may have handed off to detached processes, so also stop whatever still uses the profile.
    killProfileProcesses(profile);
    await delay(200);
    if (dirname(profile) === workspace) {
      await rm(profile, { recursive: true, force: true, maxRetries: 8, retryDelay: 100 });
    }
  }

  try {
    const port = await Promise.race([
      until(async () => {
        const info = await readFile(resolve(profile, 'DevToolsActivePort'), 'utf8').catch((error) => {
          if (error.code !== 'ENOENT') throw error;
        });
        return info?.split('\n')[0];
      }, 'Chrome DevTools'),
      // On Windows the launcher process can hand off to a detached browser process and exit with 0
      // (e.g. when an update is staged); keep polling DevToolsActivePort in that case.
      exited.then(([code]) => {
        if (code !== 0) throw new Error(`Chrome exited during startup (${code})`);
        return new Promise(() => {});
      }),
    ]);
    page = await connectPage(port);
    return { ...page, close };
  } catch (error) {
    await close();
    throw error;
  }
}
