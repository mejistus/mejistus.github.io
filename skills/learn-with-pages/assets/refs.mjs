#!/usr/bin/env node
/* 交叉引用检查：node build/refs.mjs course.html */
import fs from 'node:fs';

const html = fs.readFileSync(process.argv[2], 'utf8');
const body = html.slice(html.indexOf('<div class="main">'));

const ids = new Set([...body.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));

/* 环境编号表：类型 -> Set("N.k") */
const envs = {};
for (const m of body.matchAll(/<span class="nm">(定义|定理|命题|引理|推论|例|注)\s+(\d+)\.(\d+)<\/span>/g)) {
  (envs[m[1]] = envs[m[1]] || new Set()).add(`${m[2]}.${m[3]}`);
}

const files = fs.readdirSync('src/chapters').filter((f) => f.endsWith('.html'));
const issues = [];
const push = (f, line, kind, ref) => issues.push(`${f}:${line}  ${kind} ${ref}`);

for (const f of files) {
  const s = fs.readFileSync('src/chapters/' + f, 'utf8');
  const lines = s.split('\n');
  lines.forEach((ln, i) => {
    // 第 N 章
    for (const m of ln.matchAll(/第\s*(\d+)\s*章/g)) {
      if (!ids.has(`ch${m[1]}`)) push(f, i + 1, '章', `第 ${m[1]} 章`);
    }
    // 第 N.M 节
    for (const m of ln.matchAll(/第\s*(\d+)\.(\d+)\s*节/g)) {
      if (!ids.has(`s${m[1]}-${m[2]}`)) push(f, i + 1, '节', `第 ${m[1]}.${m[2]} 节`);
    }
    // 定理/定义/命题/引理/推论/例 N.k（排除公式编号 (N.k) 与“图 N.k”“表 N.k”“习题 N.k”“附录”）
    for (const m of ln.matchAll(/(定义|定理|命题|引理|推论|例)\s*(\d+)\.(\d+)/g)) {
      const type = m[1], chap = m[2], num = `${m[2]}.${m[3]}`;
      if (!envs[type] || !envs[type].has(num)) push(f, i + 1, type, `${type} ${num}`);
    }
  });
}

if (!issues.length) { console.log('交叉引用全部命中。'); process.exit(0); }
console.log(`发现 ${issues.length} 处可疑引用：`);
console.log(issues.join('\n'));
