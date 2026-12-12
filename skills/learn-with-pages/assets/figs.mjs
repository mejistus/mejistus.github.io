#!/usr/bin/env node
/* 抓取页面里所有 figure.fig：node build/figs.mjs <url> <outdir> */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
const [url, outdir] = process.argv.slice(2);
const EDGE='/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge';
const PORT=9666;
const edge=spawn(EDGE,['--headless=new','--disable-gpu','--no-sandbox','--hide-scrollbars',`--remote-debugging-port=${PORT}`,`--user-data-dir=/tmp/mg-fig-${PORT}`,'about:blank'],{stdio:'ignore'});
const sleep=(ms)=>new Promise(r=>setTimeout(r,ms));
for(let i=0;i<80;i++){try{const r=await fetch(`http://127.0.0.1:${PORT}/json/version`);if(r.ok)break;}catch{}await sleep(150);}
const tab=await (await fetch(`http://127.0.0.1:${PORT}/json/new?about:blank`,{method:'PUT'})).json();
const ws=new WebSocket(tab.webSocketDebuggerUrl);await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j;});
let id=0;const pending=new Map();
ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id&&pending.has(m.id)){pending.get(m.id)(m);pending.delete(m.id);}};
const send=(method,params={})=>new Promise((res,rej)=>{const i=++id;pending.set(i,m=>m.error?rej(new Error(JSON.stringify(m.error))):res(m.result));ws.send(JSON.stringify({id:i,method,params}));});
await send('Page.enable');await send('Runtime.enable');
await send('Emulation.setDeviceMetricsOverride',{width:900,height:700,deviceScaleFactor:2,mobile:false});
await send('Page.navigate',{url});
await sleep(600);
for(let i=0;i<100;i++){const r=await send('Runtime.evaluate',{expression:'document.readyState',returnByValue:true});if(r.result.value==='complete')break;await sleep(100);}
await sleep(1200);
const n=(await send('Runtime.evaluate',{expression:"document.querySelectorAll('figure.fig').length",returnByValue:true})).result.value;
fs.mkdirSync(outdir,{recursive:true});
for(let i=0;i<n;i++){
  const r=await send('Runtime.evaluate',{expression:`(()=>{const f=document.querySelectorAll('figure.fig')[${i}];f.scrollIntoView({block:'center',behavior:'instant'});const b=f.getBoundingClientRect();return {x:b.x+window.scrollX,y:b.y+window.scrollY,w:b.width,h:b.height,cap:(f.querySelector('figcaption')||{}).innerText||''};})()`,returnByValue:true});
  const {x,y,w,h,cap}=r.result.value;
  await sleep(120);
  const shot=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,clip:{x:Math.max(0,x),y:Math.max(0,y),width:Math.min(w,900),height:Math.min(h,700),scale:1}});
  fs.writeFileSync(`${outdir}/fig-${String(i).padStart(2,'0')}.png`,Buffer.from(shot.data,'base64'));
  fs.appendFileSync(`${outdir}/captions.txt`,`${i}\t${cap.slice(0,90)}\n`);
}
console.log('figures:',n);
ws.close();edge.kill('SIGKILL');process.exit(0);
