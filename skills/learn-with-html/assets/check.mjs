#!/usr/bin/env node
/* 章节自检：node build/check.mjs src/chapters/ch03.html */
import fs from 'node:fs';

const file = process.argv[2];
if (!file) { console.error('用法: node build/check.mjs src/chapters/chNN.html'); process.exit(2); }
const s = fs.readFileSync(file, 'utf8');
const name = file.split('/').pop();
const chRaw = (/(\d+)/.exec(name) || [])[1] || '0';
const isAppendix = /^appendix/.test(name);
const ch = String(parseInt(chRaw, 10));
const errors = [];
const warns = [];
const lineOf = (i) => s.slice(0, i).split('\n').length;
const count = (re) => (s.match(re) || []).length;

/* 1. 数学定界符配对 */
const open = count(/(?<!\\)\\\(/g), close = count(/(?<!\\)\\\)/g);
if (open !== close) errors.push(`行内公式 \\( ${open} 个、\\) ${close} 个，不配对`);
const dOpen = count(/(?<!\\)\\\[/g), dClose = count(/(?<!\\)\\\]/g);
if (dOpen !== dClose) errors.push(`行间公式 \\[ ${dOpen} 个、\\] ${dClose} 个，不配对`);

/* 2. 公式编号重复 */
const tags = {};
for (const m of s.matchAll(/\\tag\{([^}]+)\}/g)) (tags[m[1]] = tags[m[1]] || []).push(lineOf(m.index));
for (const [t, ls] of Object.entries(tags)) if (ls.length > 1) errors.push(`公式编号 \\tag{${t}} 重复（第 ${ls.join(', ')} 行）`);

/* 3. 美元符号 */
const dollars = s.match(/(^|[^\\])\$(?!\$)/g);
if (dollars) warns.push(`出现 ${dollars.length} 个 $，确认不是想写行内公式`);

/* 4. id 重复与命名 */
const ids = {};
for (const m of s.matchAll(/\sid="([^"]+)"/g)) (ids[m[1]] = ids[m[1]] || []).push(lineOf(m.index));
const idRe = isAppendix
  ? /^(appendix-[a-d]|s[a-d]-\d+)$/
  : new RegExp(`^(ch${ch}|part-\\d+|s${ch}-\\d+|(?:def|thm|lem|prop|cor|exa|rmk)${ch}-\\d+|ex${ch}-\\d+|ex-ch${ch}|fig${ch}-\\d+|eq${ch}-\\d+)$`);
for (const [id, ls] of Object.entries(ids)) {
  if (ls.length > 1) errors.push(`id="${id}" 重复（第 ${ls.join(', ')} 行）`);
  else if (!idRe.test(id)) warns.push(`id="${id}" 不符合命名规范（ch${ch} / s${ch}-M / 类型${ch}-k / ex${ch}-k / fig${ch}-k）`);
}

/* 5. h3 必须有 id */
for (const m of s.matchAll(/<h3(?![^>]*\sid=)[^>]*>/g)) errors.push(`第 ${lineOf(m.index)} 行的 <h3> 没有 id`);

/* 5b. 每个 math/formula 容器内必须恰好一对 \[ \] */
for (const m of s.matchAll(/<div class="(math|formula)">([\s\S]*?)<\/div>/g)) {
  const body = m[2];
  const o = (body.match(/(?<!\\)\\\[/g) || []).length;
  const c = (body.match(/(?<!\\)\\\]/g) || []).length;
  if (o !== c || o < 1) {
    errors.push(`第 ${lineOf(m.index)} 行的 .${m[1]} 块内 \\[ ${o} 个、\\] ${c} 个（应各 1 个）`);
  }
}

/* 6. 外部资源与脚本 */
if (/<script/i.test(s)) errors.push('包含 <script>');
for (const m of s.matchAll(/<img\b([^>]*)>/gi)) {
  const src = (/\bsrc\s*=\s*["']([^"']+)["']/i.exec(m[1]) || [])[1] || '';
  if (!/^data:image\/(?:png|webp|svg\+xml)(?:;|,)/i.test(src)) {
    errors.push(`第 ${lineOf(m.index)} 行的 <img> 必须是 base64 data:image/png、无损 WebP 或 SVG，不能引用文件`);
  }
}
if (/<img/i.test(s)) warns.push('含位图 <img>：请确认源图是无损 PNG/WebP，并已直接 Base64 内嵌，不是有损转码');
if (/https?:\/\//.test(s)) warns.push('出现 http(s) 链接，确认不是外部资源');

/* 7. 空环境 */
if (/<div class="env[^"]*"[^>]*>\s*<p class="env-head">[^<]*<\/p>\s*<\/div>/.test(s)) errors.push('存在空的 env 盒子');

/* 8. 环境编号连续性（按类型分别计数） */
const envNums = [...s.matchAll(/<span class="nm">(定义|定理|命题|引理|推论|例|注)\s+(\d+)\.(\d+)<\/span>/g)]
  .map((m) => ({ type: m[1], chap: +m[2], n: +m[3], at: lineOf(m.index) }));
const counters = {};
for (const e of envNums) {
  if (e.chap !== +ch) errors.push(`第 ${e.at} 行环境编号章号 ${e.chap} 与文件名第 ${ch} 章不符`);
  counters[e.type] = (counters[e.type] || 0) + 1;
  if (e.n !== counters[e.type]) errors.push(`第 ${e.at} 行「${e.type} ${e.chap}.${e.n}」应为 ${ch}.${counters[e.type]}（同类环境章内连续编号）`);
}

/* 9. 习题与解答 */
const exerNos = [...s.matchAll(/<span class="exer-no">(\d+)\.(\d+)<\/span>/g)].map((m) => m[2]);
const solCount = count(/<details class="sol">/g);
if (exerNos.length !== solCount) errors.push(`习题 ${exerNos.length} 题、解答 ${solCount} 个，不匹配`);
exerNos.forEach((n, i) => { if (+n !== i + 1) errors.push(`习题编号不连续：第 ${i + 1} 题写作 ${ch}.${n}`); });

/* 10. 标签配平 */
for (const t of ['div', 'section', 'figure', 'details', 'table', 'ol', 'ul', 'svg']) {
  const o = count(new RegExp(`<${t}[\\s>]`, 'gi'));
  const c = count(new RegExp(`</${t}>`, 'gi'));
  if (o !== c) errors.push(`<${t}> 开 ${o} 个、闭 ${c} 个`);
}

/* 11. 结构 */
if (isAppendix) {
  if (!/<h2 class="chapter" id="appendix-[a-d]"/.test(s)) errors.push('附录缺少 <h2 class="chapter" id="appendix-x">');
} else {
  if (!/class="chapter" id="ch\d+"/.test(s)) errors.push('缺少 <h2 class="chapter" id="chN">');
  if (!/class="recap"/.test(s)) warns.push('缺少本章小结 .recap');
  if (!/class="exer-head"/.test(s)) errors.push('缺少习题标题 .exer-head');
  if (!/<div class="part-head"/.test(s)) warns.push('本章没有 part-head（只有每部分第一章需要）');
}

const chars = (s.replace(/<[^>]+>/g, '').match(/[\u4e00-\u9fa5]/g) || []).length;
console.log(`${name}: 中文 ${chars} 字，环境 ${envNums.length} 个，习题 ${exerNos.length} 道，图 ${count(/<svg/g)} 张，公式 ${open} 行内 / ${dOpen} 行间`);
if (warns.length) console.log('提醒：\n  - ' + warns.join('\n  - '));
if (errors.length) { console.error('错误：\n  - ' + errors.join('\n  - ')); process.exit(1); }
console.log('通过。');
