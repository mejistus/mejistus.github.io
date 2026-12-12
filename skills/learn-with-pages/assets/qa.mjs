#!/usr/bin/env node
/* 页面体检：node build/qa.mjs <url> */
import { spawn } from 'node:child_process';

const url = process.argv[2];
const EDGE = process.env.BROWSER || '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge';
const PORT = 9555 + (process.pid % 300);
const edge = spawn(EDGE, ['--headless=new', '--disable-gpu', '--no-sandbox', '--hide-scrollbars',
  `--remote-debugging-port=${PORT}`, `--user-data-dir=/tmp/mg-qa-${PORT}`, 'about:blank'], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

for (let i = 0; i < 60; i++) {
  try { const r = await fetch(`http://127.0.0.1:${PORT}/json/version`); if (r.ok) break; } catch {}
  await sleep(150);
}
const tab = await (await fetch(`http://127.0.0.1:${PORT}/json/new?about:blank`, { method: 'PUT' })).json();
const ws = new WebSocket(tab.webSocketDebuggerUrl);
await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
let id = 0; const pending = new Map();
const requests = []; const failed = [];
ws.onmessage = (e) => {
  const m = JSON.parse(e.data);
  if (m.method === 'Network.requestWillBeSent') requests.push(m.params.request.url);
  if (m.method === 'Network.loadingFailed') failed.push(m.params.errorText || 'failed');
  if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); }
};
const send = (method, params = {}) => new Promise((res, rej) => {
  const i = ++id; pending.set(i, (m) => m.error ? rej(new Error(JSON.stringify(m.error))) : res(m.result));
  ws.send(JSON.stringify({ id: i, method, params }));
});
await send('Page.enable');
await send('Runtime.enable');
await send('Network.enable');
await send('Network.setCacheDisabled', { cacheDisabled: true }).catch(() => {});
if (process.env.OFFLINE === '1') {
  await send('Network.emulateNetworkConditions', {
    offline: true, latency: 0, downloadThroughput: 0, uploadThroughput: 0
  });
}
await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
await send('Page.navigate', { url });
await sleep(500);
for (let i = 0; i < 100; i++) {
  const r = await send('Runtime.evaluate', { expression: 'document.readyState', returnByValue: true });
  if (r.result.value === 'complete') break;
  await sleep(100);
}
await sleep(1500);
const expr = `(() => {
  const q = (s) => [...document.querySelectorAll(s)];
  const errs = q('.katex-error').map(e => e.textContent.slice(0, 160));
  const ids = q('[id]').map(e => e.id);
  const dup = ids.filter((v, i) => ids.indexOf(v) !== i);
  const links = q('a[href^="#"]').map(a => a.getAttribute('href').slice(1));
  const broken = [...new Set(links)].filter(id => id && !document.getElementById(id));
  const h2 = q('h2.chapter').map(h => h.id);
  const h3 = q('h3').map(h => h.id);
  const noIdH3 = q('h3').filter(h => !h.id).length;
  const text = document.body.innerText;
  // 每张图的绘制内容必须落在 viewBox 内，否则 svg{overflow:hidden} 会裁掉文字
  const clipped = [];
  q('figure.fig svg').forEach((svg, i) => {
    const vb = svg.viewBox.baseVal;
    let b;
    try { b = svg.getBBox(); } catch (e) { return; }
    const over = [], tol = 0.6;
    if (b.x < vb.x - tol) over.push('left ' + (vb.x - b.x).toFixed(1));
    if (b.y < vb.y - tol) over.push('top ' + (vb.y - b.y).toFixed(1));
    if (b.x + b.width  > vb.x + vb.width  + tol) over.push('right '  + (b.x + b.width  - vb.x - vb.width ).toFixed(1));
    if (b.y + b.height > vb.y + vb.height + tol) over.push('bottom ' + (b.y + b.height - vb.y - vb.height).toFixed(1));
    if (over.length) {
      const cap = svg.closest('figure');
      const no = cap && cap.querySelector('.fig-no') ? cap.querySelector('.fig-no').textContent : ('figure#' + i);
      clipped.push({ fig: no, over });
    }
  });
  return {
    chars: (text.match(/[\\u4e00-\\u9fa5]/g) || []).length,
    katexErrors: errs.length, katexSamples: errs.slice(0, 8),
    dupIds: [...new Set(dup)].slice(0, 10), brokenAnchors: broken.slice(0, 10),
    chapters: h2.length, sections: h3.length, noIdH3,
    chapterIds: h2, sectionIds: h3,
    figures: q('figure.fig').length, exercises: q('.exer-item').length,
    svgOverflow: clipped,
    details: q('details').length,
    words: text.split(/\\s+/).length,
    height: document.documentElement.scrollHeight
  };
})()`;
const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true });
const external = [...new Set(requests)].filter((u) => !/^(file:|data:|blob:|about:)/i.test(u));
const out = {
  ...r.result.value,
  requests: requests.length,
  externalRequests: external,
  failedRequests: failed
};
console.log(JSON.stringify(out, null, 2));
if (external.length) {
  console.error('\nNON-STANDALONE: the page requested ' + external.length + ' external URL(s).');
  process.exitCode = 1;
}
const clipped = r.result.value && r.result.value.svgOverflow;
if (clipped && clipped.length) {
  console.error('\nCLIPPED FIGURES: drawing outside the viewBox will be cut off.');
  for (const c of clipped) console.error(`  - ${c.fig}: ${c.over.join(', ')}`);
  process.exitCode = 1;
}
ws.close(); edge.kill('SIGKILL'); process.exit(process.exitCode || 0);
