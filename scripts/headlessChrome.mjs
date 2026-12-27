// A small DevTools-protocol client and a static server for game/, on Node's standard library only
// (Node 22 has WebSocket built in). captureShots.mjs and smokeTest.mjs both drive the game with it.
import { spawn, spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { extname, join, normalize, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ENTRY = resolve(fileURLToPath(new URL('..', import.meta.url)));
const GAME = join(ENTRY, 'game');
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8' };

export function findChrome() {
  for (const name of [process.env.CHROME, 'google-chrome', 'chromium', 'chromium-browser']) {
    if (name && spawnSync(name, ['--version'], { stdio: 'ignore' }).status === 0) return name;
  }
  throw new Error('No Chrome found. Set CHROME to a Chrome or Chromium binary.');
}

export function serveGame() {
  const server = createServer((request, response) => {
    let path = normalize(decodeURIComponent(new URL(request.url, 'http://localhost').pathname));
    if (path.endsWith('/')) path += 'index.html';
    const file = join(GAME, path);
    try {
      if (!file.startsWith(GAME + sep)) throw new Error('outside game/');
      const body = readFileSync(file);
      response.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' }).end(body);
    } catch {
      response.writeHead(404).end();
    }
  });
  return new Promise((done) => {
    server.listen(0, '127.0.0.1', () => done({ origin: `http://127.0.0.1:${server.address().port}`, close: () => server.close() }));
  });
}

/** Starts Chrome and returns openPage(url), which records every error and every outside request. */
export async function launch(origin) {
  const profile = mkdtempSync(join(tmpdir(), 'nova-moth-'));
  const chrome = spawn(findChrome(), [
    '--headless=new', '--disable-extensions', '--no-sandbox', '--disable-gpu', '--force-device-scale-factor=1',
    '--window-size=1280,800', '--hide-scrollbars', '--no-first-run', '--remote-debugging-port=0', `--user-data-dir=${profile}`, 'about:blank',
  ], { stdio: ['ignore', 'ignore', 'pipe'] });
  const address = await new Promise((done, fail) => {
    let heard = '';
    const timer = setTimeout(() => fail(new Error(`Chrome did not start:\n${heard}`)), 30000);
    chrome.stderr.on('data', (chunk) => {
      heard += chunk;
      const found = /DevTools listening on (ws:\S+)/.exec(heard);
      if (found) { clearTimeout(timer); done(found[1]); }
    });
    chrome.on('exit', () => { clearTimeout(timer); fail(new Error(`Chrome exited:\n${heard}`)); });
  });
  const socket = new WebSocket(address);
  await new Promise((done, fail) => { socket.onopen = done; socket.onerror = fail; });
  const waiting = new Map();
  const listeners = new Set();
  let id = 0;
  socket.onmessage = ({ data }) => {
    const message = JSON.parse(data);
    if (message.id === undefined) { for (const listener of listeners) listener(message); return; }
    const { done, fail } = waiting.get(message.id);
    waiting.delete(message.id);
    if (message.error) fail(new Error(message.error.message)); else done(message.result);
  };
  const send = (method, params = {}, sessionId = undefined) => new Promise((done, fail) => {
    id += 1;
    waiting.set(id, { done, fail });
    socket.send(JSON.stringify({ id, method, params, sessionId }));
  });

  async function openPage(url) {
    const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
    const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
    const problems = [];
    const listener = ({ method, params, sessionId: from }) => {
      if (from !== sessionId) return;
      if (method === 'Runtime.exceptionThrown') problems.push(`page error: ${params.exceptionDetails.exception?.description ?? params.exceptionDetails.text}`);
      if (method === 'Runtime.consoleAPICalled' && ['error', 'assert'].includes(params.type)) problems.push(`console error: ${params.args.map((arg) => arg.value ?? arg.description).join(' ')}`);
      if (method === 'Log.entryAdded' && params.entry.level === 'error') problems.push(`log error: ${params.entry.text}`);
      if (method === 'Network.requestWillBeSent' && !params.request.url.startsWith(`${origin}/`) && !params.request.url.startsWith('data:')) problems.push(`outside request: ${params.request.url}`);
    };
    listeners.add(listener);
    const call = (method, params) => send(method, params, sessionId);
    for (const domain of ['Page', 'Runtime', 'Log', 'Network']) await call(`${domain}.enable`);
    await call('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
    await call('Page.navigate', { url });
    const evaluate = async (expression) => {
      const { result, exceptionDetails } = await call('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
      if (exceptionDetails) throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text);
      return result.value;
    };
    const until = async (expression, seconds = 30) => {
      const end = Date.now() + seconds * 1000;
      while (Date.now() < end) {
        if (await evaluate(expression)) return;
        await new Promise((done) => setTimeout(done, 50));
      }
      throw new Error(`Timed out waiting for ${expression}. ${problems.join('; ')}`);
    };
    const key = async (type, code) => {
      const names = { Space: [' ', 32], Enter: ['Enter', 13], ArrowLeft: ['ArrowLeft', 37], ArrowUp: ['ArrowUp', 38], ArrowRight: ['ArrowRight', 39], ArrowDown: ['ArrowDown', 40] };
      await call('Input.dispatchKeyEvent', { type, code, key: names[code][0], windowsVirtualKeyCode: names[code][1] });
    };
    return {
      problems, evaluate, until,
      keyDown: (code) => key('keyDown', code),
      keyUp: (code) => key('keyUp', code),
      press: async (code) => { await key('keyDown', code); await key('keyUp', code); },
      jpeg: async (quality) => Buffer.from((await call('Page.captureScreenshot', { format: 'jpeg', quality })).data, 'base64'),
      close: async () => { listeners.delete(listener); await send('Target.closeTarget', { targetId }); },
    };
  }

  async function close() {
    const gone = new Promise((done) => chrome.once('exit', done));
    chrome.removeAllListeners('exit');
    chrome.once('exit', () => {});
    socket.close();
    chrome.kill('SIGKILL');
    await Promise.race([gone, new Promise((done) => setTimeout(done, 1000))]);
    rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
  }
  return { openPage, close };
}
