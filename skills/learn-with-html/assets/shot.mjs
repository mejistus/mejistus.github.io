#!/usr/bin/env node
/* 用 Edge 的无头 CDP 截取页面。用法：
   node build/shot.mjs <url> <out.png> [--sel=#ch3] [--w=1440] [--h=980] [--full] */
import { spawn } from 'node:child_process';
import fs from 'node:fs';

const args = process.argv.slice(2);
const url = args[0];
const out = args[1];
const opt = Object.fromEntries(
  args.slice(2).filter((a) => a.startsWith('--')).map((a) => {
    const [k, v] = a.replace(/^--/, '').split('=');
    return [k, v === undefined ? true : v];
  })
);

const W = Number(opt.w || 1440);
const H = Number(opt.h || 980);
const EDGE = '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge';
const PORT = 9333 + (process.pid % 200);

const edge = spawn(EDGE, [
  '--headless=new',
  '--disable-gpu',
  '--no-sandbox',
  '--hide-scrollbars',
  '--no-first-run',
  '--no-default-browser-check',
  `--remote-debugging-port=${PORT}`,
  `--user-data-dir=/tmp/mg-shot-profile-${PORT}`,
  'about:blank'
], { stdio: 'ignore' });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function version() {
  for (let i = 0; i < 100; i++) {
    try {
      const r = await fetch(`http://127.0.0.1:${PORT}/json/version`);
      if (r.ok) return r.json();
    } catch {}
    await sleep(150);
  }
  throw new Error('edge did not start');
}

const v = await version();
const tab = await (await fetch(`http://127.0.0.1:${PORT}/json/new?about:blank`, { method: 'PUT' })).json();
const ws = new WebSocket(tab.webSocketDebuggerUrl);
await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });

let id = 0;
const pending = new Map();
ws.onmessage = (e) => {
  const m = JSON.parse(e.data);
  if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); }
};
const send = (method, params = {}) => new Promise((resolve, reject) => {
  const i = ++id;
  pending.set(i, (m) => (m.error ? reject(new Error(method + ': ' + JSON.stringify(m.error))) : resolve(m.result)));
  ws.send(JSON.stringify({ id: i, method, params }));
});

await send('Page.enable');
if (opt.print) await send('Emulation.setEmulatedMedia', { media: 'print' });
await send('Runtime.enable');
await send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: false });
await send('Page.navigate', { url });
await sleep(400);
for (let i = 0; i < 80; i++) {
  const r = await send('Runtime.evaluate', { expression: 'document.readyState', returnByValue: true });
  if (r.result.value === 'complete') break;
  await sleep(100);
}
await send('Runtime.evaluate', { expression: 'document.fonts && document.fonts.ready', awaitPromise: true });
await sleep(600);

if (opt.sel) {
  await send('Runtime.evaluate', {
    expression: `(() => {
      const el = document.querySelector(${JSON.stringify(opt.sel)});
      if (el) el.scrollIntoView({block:'start', behavior:'instant'});
      else return 'missing';
      return 'ok';
    })()`,
    returnByValue: true
  });
  await sleep(500);
}

let clip;
if (opt.full) {
  const m = await send('Page.getLayoutMetrics');
  const h = Math.ceil(m.cssContentSize.height);
  clip = { x: 0, y: 0, width: W, height: Math.min(h, Number(opt.max || 12000)), scale: 1 };
}
const shot = await send('Page.captureScreenshot', {
  format: 'png',
  captureBeyondViewport: !!opt.full,
  ...(clip ? { clip } : {})
});
fs.writeFileSync(out, Buffer.from(shot.data, 'base64'));
console.log(`${out} ${W}x${clip ? clip.height : H}`);

ws.close();
edge.kill('SIGKILL');
process.exit(0);
