// Articles as printed pages: the paper size, margins, columns and
// type of the document class, from HaTeX's pageSetup() (hatex/core/src/layout.js).
//
// The rendered blocks are laid out once in a single flow as wide as a column,
// and then dealt out: each column takes blocks until it is full. A paragraph,
// list, theorem, code block or bibliography is cut between two lines, never
// leaving a single line behind; a heading stays with what follows it. Figures
// and tables go where LaTeX puts them: to the top of the column, to its foot,
// where they stand ([h]), or to the next column (or page, when they are as
// wide as the page) while the text runs on. Footnotes stand at the foot of the
// column that refers to them.
//
// Nothing is copied, only moved, so line links, figures that are still
// loading and compiled TikZ pictures all keep working. When a figure arrives
// and changes a height, the blocks are joined again and dealt out anew.
//
//   A4Pages.fonts(setup, maths)     loads the fonts of these pages: a promise
//   A4Pages.late(box)               true if fonts have come since its pages were set
//   A4Pages.prepare(box, setup)     wraps freshly rendered HTML (before HaTeX.enhance)
//   A4Pages.paginate(box)           deals it out over sheets
//   A4Pages.onchange = (box) => {}  asked when a height changed
//   A4Pages.fit(box)                scales the sheets to the box's width
//   A4Pages.sheets(box), .page(box, scroller) the sheets; the number of the one in view
const A4Pages = (() => {
  'use strict';
  const HEADING = 'h1, h2, h3, h4, h5, h6';
  // A listing with a caption stands in the text, unless it asks to float.
  const FLOAT = '.latex-float:not(.latex-listing:not([data-place]))';
  // Never cut open.
  const ATOMIC = `img, svg, .katex, .katex-display, .latex-tikz, ${FLOAT}, .latex-fit, .latex-minipage, .latex-subfloat, ` +
    '.hatex-cols, .hatex-guji, .hatex-vertical, .hatex-titleblock, tr, hr, button, iframe, video, canvas';
  const INLINE = /^(?:#text|SPAN|A|EM|STRONG|B|I|U|S|SUB|SUP|CODE|SMALL|BR|MARK)$/;
  const states = new WeakMap();
  const make = (cls, tag = 'div') => Object.assign(document.createElement(tag), { className: cls });
  const rect = (n) => n.getBoundingClientRect();
  const blank = (n) => n.nodeType === 3 ? !n.data.trim() : n.nodeType !== 1;
  const px = (v) => parseFloat(v) || 0;

  function prepare(box, setup) {
    const doc = box.querySelector(':scope > .hatex-twocolumn');
    const two = !!doc;
    const page = setup;
    let nodes = [...box.childNodes];
    if (two) nodes = nodes.flatMap(n => n === doc ? [...doc.childNodes].flatMap(f => f.nodeType === 1 && f.matches('.hatex-cols-flow') ? [...f.childNodes] : [f]) : [n]);
    // Loose text between blocks gets a block of its own.
    const blocks = [];
    let run = null;
    nodes.forEach(n => {
      if (n.nodeType === 8 || (blank(n) && !run)) return;
      if (INLINE.test(n.nodeName)) {
        if (!run) blocks.push(run = make('a4-run'));
        run.appendChild(n);
      } else { run = null; blocks.push(n); }
    });
    const old = states.get(box);
    if (old) old.watch.disconnect();
    const host = make('a4-host'), stack = make(`a4-stack latex-page ${page.classes.filter(c => c !== 'two').join(' ')}${two ? ' two' : ''}`), flow = make('a4-flow');
    for (const [k, v] of Object.entries(page.vars)) stack.style.setProperty(k, v);
    const px2 = (v) => v.toFixed(2) + 'px';
    for (const [k, v] of Object.entries({ w: page.width, h: page.height, top: page.top, left: page.left, low: page.height - page.top - page.textHeight, tw: page.textWidth, cw: two ? page.columnWidth : page.textWidth, sep: page.columnSep, foot: page.height - page.top - page.textHeight - page.foot })) stack.style.setProperty('--a4-' + k, px2(v));
    if (page.running) for (const [k, v] of Object.entries({ head: px2(page.running.y), 'head-font': page.running.font, rule: px2((page.running.rule || [0])[0]), 'rule-gap': px2((page.running.rule || [0, 0])[1]) })) stack.style.setProperty('--a4-' + k, v);
    if (!page.zh && !stack.lang) stack.lang = 'en';
    flow.append(...blocks);
    // Notes for the foot of a column: \footnote, and \thanks on the first page.
    const notes = [], notesBox = flow.querySelector('.latex-footnotes');
    const take = (el, ref) => notes.push({ el, home: el.parentNode, ref });
    const own = [...flow.querySelectorAll('.hatex-title-notes > div')];
    if (page.name === 'icml') { // \\printAffiliationsAndNotice: one paragraph
      const places = [...flow.querySelectorAll('.hatex-affiliations > div')], all = [...own.filter(e => e.querySelector('.hatex-sym')), ...places, ...own.filter(e => !e.querySelector('.hatex-sym'))];
      if (all.length) {
        const el = make('pg-run');
        all.forEach((d, i) => { d.querySelectorAll('.hatex-sym').forEach(s => { const sup = make('', 'sup'); sup.append(...s.childNodes); s.replaceWith(sup); }); if (i) el.append(' '); el.append(...d.childNodes); if (places.includes(d) && !/[.!?]\s*$/.test(el.textContent) && !places.includes(all[i + 1])) el.append('.'); d.remove(); });
        (flow.querySelector('.hatex-title-notes') || flow.querySelector('.hatex-affiliations')).append(el);
        take(el, null);
      }
    } else own.forEach(el => take(el, null));
    // What the conference prints there: a note, or a box below all notes.
    const extras = page.running || {}, spare = make('a4-notes latex-footnotes'), note = (html, cls) => { const el = make(cls); el.innerHTML = html; spare.append(el); return el; };
    (extras.notes || []).forEach(html => take(note(html, 'pg-venue'), null));
    const low = extras.low ? note(extras.low.html, `pg-low pg-low-${extras.low.rule || 'plain'}`) : null;
    if (notesBox) {
      let n = 0;
      notesBox.querySelectorAll('ol > li').forEach(li => {
        n = +li.getAttribute('value') || n + 1;
        if (!li.matches('.latex-fn-own')) li.dataset.n = n;
        take(li, li.id.replace(/-fn(\d+)$/, '-fnref$1'));
      });
      notesBox.hidden = true;
    }
    flow.querySelectorAll('.latex-bib ol').forEach(ol => ol.style.setProperty('--pg-bib-digits', String(ol.children.length).length));
    stack.append(flow);
    host.append(stack);
    box.replaceChildren(host);
    box.classList.add('a4');
    const state = { host, stack, flow, two, page, notes, low, blocks, tails: [], sheets: [], heights: new Map() };
    state.watch = new ResizeObserver(() => {
      if (!box.clientWidth || !state.host.isConnected) return;
      for (const [el, h] of state.heights) {
        if (Math.abs(el.offsetHeight - h) > 1) { if (api.onchange) api.onchange(box); return; }
      }
    });
    states.set(box, state);
  }
  // Text is measured with its fonts, so they come first: a promise. Those of
  // the maths are asked for if there is any.
  function fonts(page, maths) {
    const math = maths ? ['KaTeX_Main', 'italic 10px KaTeX_Math', 'KaTeX_Size1', 'KaTeX_Size2', 'KaTeX_AMS', 'KaTeX_Caligraphic'].map(f => (f.includes(' ') ? f : `10px ${f}`)) : [];
    return Promise.all([...page.fonts, ...math].map(f => document.fonts.load(f).catch(() => {})));
  }

  // The paragraphs among these blocks, broken into lines as TeX does.
  const TEXT = 'p, li, figcaption, .latex-caption, h1, h2, h3, h4, h5, .hatex-title, .hatex-title-notes > div, .a4-notes > *';
  const NOT = '.latex-table, .latex-alg, pre, .hatex-guji, .hatex-vertical, .hatex-cols, .katex, .latex-cell';
  function typeset(blocks, page) {
    const all = blocks.flatMap(b => [...(b.matches(TEXT) ? [b] : []), ...b.querySelectorAll(TEXT)])
      .filter(e => !e.closest(NOT) && !e.classList.contains('pg-tex') && [...e.childNodes].some(n => n.nodeType === 3 ? n.data.trim() : INLINE.test(n.nodeName)));
    const bib = [], text = [];
    all.forEach(e => (e.closest('.latex-bib') ? bib : text).push(e));
    Typeset.lines(text, page.tex);
    if (bib.length) Typeset.lines(bib, { ...page.tex, tolerance: 9999, emergency: 3 * page.tex.size, french: true });
  }

  // Undoes a layout: the flow as it was first rendered.
  function join(st) {
    st.watch.disconnect();
    st.heights.clear();
    for (const { head, tail } of st.tails.reverse()) {
      glue(head, tail);
      tail.remove();
      head.normalize();
    }
    st.tails = [];
    for (const { el, side, old, how } of (st.glued || []).reverse()) el.style.setProperty('margin-' + side, old, how);
    st.glued = [];
    st.notes.forEach(n => n.home.append(n.el));
    st.flow.append(...st.blocks);
    st.flow.querySelectorAll('.pg-top, .pg-bottom').forEach(e => { e.classList.remove('pg-top', 'pg-top-last', 'pg-bottom'); e.style.marginTop = ''; });
    if (st.low) st.low.remove();
    st.sheets.forEach(s => s.remove());
    st.sheets = [];
    st.flow.querySelectorAll('.hatex-split-before').forEach(e => e.classList.remove('hatex-split-before', 'pg-cut'));
    st.flow.querySelectorAll('[data-a4-tight]').forEach(e => { e.style.marginTop = ''; e.removeAttribute('data-a4-tight'); });
    st.flow.querySelectorAll('[data-a4-w]').forEach(e => { e.style.width = ''; e.removeAttribute('data-a4-w'); });
    st.flow.querySelectorAll('[data-a4-zoom]').forEach(e => { e.style.zoom = e.getAttribute('data-a4-zoom'); if (e.nodeName !== 'TABLE') e.style.width = e.style.marginInline = ''; e.removeAttribute('data-a4-zoom'); });
  }
  function glue(a, b) {
    while (b.firstChild) {
      const n = b.firstChild, last = a.lastChild;
      if (n.nodeType === 1 && n.hasAttribute('data-a4-cont') && last && last.nodeName === n.nodeName) { glue(last, n); n.remove(); }
      else a.appendChild(n);
    }
  }
  function zoom(el, z) {
    if (!el.hasAttribute('data-a4-zoom')) el.setAttribute('data-a4-zoom', el.style.zoom);
    el.style.zoom = z.toFixed(3);
  }
  // A block made smaller as a whole: its width is held, or pictures as wide
  // as the column would stay as they are.
  function shrink(el, room) {
    const own = px(el.style.zoom), z = Math.max(0.5, Math.min(1, room) * 0.98); // a wide formula may be scaled already
    if (!own) {
      const w = el.offsetWidth;
      el.style.width = w + 'px';
      el.style.marginInline = 'auto';
    }
    zoom(el, (own || 1) * z);
  }

  // ── Cutting a block between two lines ──
  // The things that stand on its lines, in order: words, formulas, pictures.
  function unitsOf(el) {
    const out = [];
    const walk = (n) => {
      if (n.nodeType === 3) {
        const re = /[\u2e80-\u9fff\uf900-\uffef]|[^\s\u2e80-\u9fff\uf900-\uffef]+/g;
        for (let m; (m = re.exec(n.data));) out.push({ node: n, from: m.index, to: m.index + m[0].length });
      } else if (n.nodeType === 1 && !n.matches('.hatex-copy, script, style')) {
        if (n.matches(ATOMIC)) out.push({ node: n });
        else n.childNodes.forEach(walk);
      }
    };
    el.childNodes.forEach(walk);
    return out;
  }
  const probe = document.createRange();
  function place(u) {
    let r;
    if (u.node.nodeType === 3) {
      probe.setStart(u.node, u.from);
      probe.setEnd(u.node, u.to);
      const all = probe.getClientRects();   // a hyphenated word is on two lines
      r = all[all.length - 1];
    } else r = rect(u.node);
    return r || { top: 0, bottom: 0, height: 0 };
  }
  // ── White space that gives ──
  // The places in these blocks where TeX's space can stretch or shrink:
  // { el, side, st, sh }, with el's margin on that side.
  function glueIn(blocks, page) {
    const { heads, parskip, display } = page.tex, out = [];
    const add = (el, side, g) => { if (g[0] || g[1]) out.push({ el, side, st: g[0], sh: g[1] }); };
    const PT = 96 / 72.27, eq = [[2 * PT, 5 * PT], [3 * PT, 0], [2 * PT, 5 * PT], [3 * PT, 3 * PT]];
    const inside = (el) => {
      el.querySelectorAll('.katex-display').forEach(d => { const s = d.dataset.short !== undefined; add(d, 'top', eq[s ? 1 : 0]); add(d, 'bottom', eq[s ? 3 : 2]); });
      const items = el.matches('ul, ol, dl') ? el.children : el.querySelectorAll('li + li, dd + dt');
      for (const li of items) if (li.previousElementSibling && !li.classList.contains('hatex-split-after')) add(li, 'top', heads[8]);
      if (parskip) el.querySelectorAll('.latex-theorem > p + p').forEach(p => add(p, 'top', [parskip, 0]));
    };
    blocks.forEach((b, i) => {
      if (i > 0 && !b.classList.contains('hatex-split-after')) {
        const h = { H1: 0, H2: 0, H3: 2, H4: 4, H5: 6 }[b.nodeName];
        if (blocks[i - 1].matches(HEADING) && (h !== undefined || b.classList.contains('latex-runin'))) add(b, 'top', heads[{ H1: 1, H2: 1, H3: 3, H4: 5, H5: 5 }[blocks[i - 1].nodeName]] || [0, 0]);
        else if (h !== undefined) add(b, 'top', heads[h]);
        else if (b.classList.contains('latex-runin')) add(b, 'top', heads[6]);
        else if (b.matches('ul, ol, dl')) add(b, 'top', heads[7]);
        else if (b.matches('.latex-float, .hatex-span')) add(b, 'top', [2 * PT, 2 * PT]);
        else if (b.matches('.latex-theorem')) add(b, 'top', heads[7]);
        else if (b.nodeName === 'P') {
          const p = blocks[i - 1], g = { H1: 1, H2: 1, H3: 3, H4: 5 }[p.nodeName];
          add(b, 'top', g !== undefined ? heads[g] : p.matches('ul, ol, dl, .latex-theorem') ? heads[7] : [parskip, 0]);
        }
      }
      if (b.matches('p, ul, ol, dl, .latex-theorem, blockquote, .latex-bib')) inside(b);
      if (b.matches('.latex-bib')) b.querySelectorAll('li + li').forEach(li => { if (!out.some(o => o.el === li)) add(li, 'top', heads[8]); });
    });
    return out;
  }
  const badness = (t, s) => (t <= 0 ? 0 : s <= 0 ? 10000 : Math.min(10000, Math.floor(100 * (t / s) ** 3 + 0.5)));

  // The lines of a block near `limit` where the page may end, as TeX sees
  // them: [{ cut, y: the bottom of the line before it, cost }].
  function cutsNear(el, limit, line, tex) {
    const out = [];
    let lim = limit;
    for (let k = 0; k < 5; k++) {
      const c = findCut(el, lim, true);
      if (!c || c.node === el || !c.y) { if (c && c.y) lim = c.y; break; }
      let cost = 0;
      if (c.display) cost = 10000;
      else if (c.lines) { if (c.first) cost += tex.club; if (c.last) cost += c.last === 'display' ? 50 : tex.widow; if (c.hyphen) cost += 100; }
      out.push({ cut: c, y: c.y, cost });
      lim = c.y - 2;
      if (c.y < limit - 6 * line) break;
    }
    return out;
  }

  // Where to cut so that all before it ends above `limit`: { node, from }.
  function findCut(el, limit, must) {
    if (el.matches(ATOMIC) && must !== 'open') return { node: el };
    if (must === 'open' && !el.matches('.hatex-span')) must = true;
    const kids = [...el.childNodes].filter(n => !blank(n) && !(n.matches && n.matches('.hatex-copy, script, style, colgroup')));
    const inline = kids.some(n => n.nodeType === 3 || (getComputedStyle(n).display.startsWith('inline') && rect(n).height));
    if (!inline) {
      const over = kids.findIndex(n => rect(n).height && rect(n).bottom > limit);
      if (over < 0) return null;
      // Only the white space below its last line is over: cut after it.
      const cut = findCut(kids[over], limit, must) || (kids[over + 1] ? { node: kids[over + 1], y: rect(kids[over]).bottom } : null);
      if (cut && cut.node === kids[over] && !cut.y && over > 0) { let p = over - 1; while (p > 0 && !rect(kids[p]).height) p--; cut.y = rect(kids[p]).height ? rect(kids[p]).bottom : 0; }
      return cut;
    }
    const units = unitsOf(el);
    let lo = 0, hi = units.length;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (place(units[mid]).bottom > limit) hi = mid; else lo = mid + 1;
    }
    if (lo === units.length) return null;
    // Back to the first thing on that line.
    const lineStart = (i) => {
      const top = place(units[i]).top;
      while (i > 0) {
        const p = place(units[i - 1]);
        if ((p.top + p.bottom) / 2 <= top) break;
        i--;
      }
      return i;
    };
    let at = lineStart(lo);
    if (!must) {
      // At least two lines on either side.
      const lineOf = (i) => { let k = i; const top = place(units[i]).bottom; while (k < units.length && place(units[k]).top < top) k++; return k; };
      if (at > 0 && lineOf(at) >= units.length && !units[at].node.matches?.('.katex-display')) at = lineStart(at - 1);
      if (at === 0 || lineStart(at - 1) === 0) return { node: el };
    }
    const u = units[at];
    if (at === 0) return { node: el };
    // For TeX's page builder: where the line before ends, and what it is.
    const half = px(getComputedStyle(el).lineHeight) / 2, b = place(units[at - 1]), before = units[at - 1].node;
    const shown = before.nodeType === 1 && before.matches('.katex-display');
    let k = at;
    const low = place(u).bottom;
    while (k < units.length && place(units[k]).top < low - 2) k++;
    const start = lineStart(at - 1), br = before.nodeType === 3 && (before.nextSibling || (before.parentNode.matches('.pg-x') && before.parentNode.nextSibling));
    return { ...u, y: shown ? b.bottom : (b.top + b.bottom) / 2 + half, lines: !shown, first: start === 0 || !!units[start - 1].node.matches?.('.katex-display'), last: k >= units.length || (units[k].node.matches?.('.katex-display') ? 'display' : false), display: !!u.node.matches?.('.katex-display'), hyphen: !!(br && br.classList && br.classList.contains('pg-hy')) };
  }
  // Moves what comes after the cut into a copy of the block, and returns that.
  // must: even if that leaves a single line; 'open': even a float.
  function split(el, limit, must, at) {
    const cs = getComputedStyle(el);
    const cut = at || findCut(el, limit - px(cs.paddingBottom) - px(cs.borderBottomWidth), must);
    if (!cut) return null;
    const range = document.createRange();
    let { node, from } = cut;
    if (from && node.data.slice(0, from).trim()) range.setStart(node, from);
    else {
      // At the start of its parent the cut belongs before the parent; and a
      // heading or an empty marker right before it goes along.
      for (let guard = 0; guard < 200; guard++) {
        if (node === el) return null;
        let prev = node.previousSibling;
        while (prev && blank(prev)) prev = prev.previousSibling;
        if (!prev) { node = node.parentNode; continue; }
        if (prev.nodeType === 1 && !prev.matches('br, .pg-hy, .pg-sf, .pg-up, .pg-fill') && (prev.matches(HEADING) || !rect(prev).height)) { node = prev; continue; }
        break;
      }
      range.setStartBefore(node);
    }
    range.setEnd(el, el.childNodes.length);
    // Rows held together by a cell that spans them stay on one page.
    if (node.nodeName === 'TR') {
      let row = node;
      const held = (r) => { let n = 0; for (let p = r.previousElementSibling; p; p = p.previousElementSibling) { n++; if ([...p.cells].some(c => c.rowSpan > n)) return true; } return false; };
      while (row && held(row)) row = row.previousElementSibling;
      if (row && row !== node && row.previousElementSibling) { node = row; range.setStartBefore(row); }
    }
    if (node.nodeName === 'TR') {
      // Both parts keep the columns of the whole table.
      for (const tr of [node, node.closest('table').querySelector('tr')]) {
        const widths = [...tr.cells].map(c => rect(c).width);
        [...tr.cells].forEach((c, i) => { if (!c.style.width) { c.style.width = widths[i] + 'px'; c.setAttribute('data-a4-w', ''); } });
      }
    }
    let depth = 0;
    for (let e = range.startContainer; e !== el; e = e.parentNode) if (e.nodeType === 1) { depth++; e.classList.add('hatex-split-before'); }
    el.classList.add('hatex-split-before');
    // A line that goes on in the next column is a full one.
    const inText = from || (node.previousSibling && node.parentNode !== el.parentNode), last = range.startContainer.nodeType === 3 ? range.startContainer.parentNode.closest('p') : range.startContainer.nodeName === 'P' && inText ? range.startContainer : null;
    if (last && el.contains(last) && !last.querySelector('.katex-display, br')) last.classList.add('pg-cut');
    const items = (list) => [...list.children].filter(c => c.tagName === 'LI').length;
    const tail = el.cloneNode(false);
    tail.appendChild(range.extractContents());
    for (let t = tail, h = el; t && depth >= 0; t = t.firstChild, h = h.lastChild, depth--) {
      t.removeAttribute('id');
      t.removeAttribute('data-line');
      t.classList.remove('hatex-split-before', 'pg-cut');
      t.classList.add('hatex-split-after');
      if (t !== tail) t.setAttribute('data-a4-cont', '');
      if (t.tagName === 'OL') t.setAttribute('start', (+h.getAttribute('start') || 1) + items(h) - (depth > 0 ? 1 : 0));
    }
    el.after(tail);
    return tail;
  }

  // Fonts may come after the pages were set: a slow connection, or a face used
  // only here and there. The widths measured without them are wrong.
  let measured = 0;
  const loaded = () => [...(document.fonts || [])].filter(f => f.status === 'loaded' && /HaTeX|KaTeX/.test(f.family)).length;
  const late = (box) => { const st = states.get(box); return !!st && st.faces !== undefined && st.faces !== loaded(); };

  // ── Dealing the blocks out ──
  const isFloat = (n) => n.matches(FLOAT) ||
    (n.matches('.hatex-span') && n.children.length > 0 && [...n.children].every(c => c.matches(FLOAT) || !rect(c).height));
  const isSpan = (n) => n.matches('.hatex-span');

  function paginate(box) {
    const st = states.get(box);
    if (!st || !st.host.isConnected || !box.clientWidth) return false;
    const { stack, flow, two, page } = st;
    st.host.style.height = rect(st.host).height + 'px'; // the scroll position stays valid meanwhile
    stack.style.transform = 'none';
    join(st);
    const faces = loaded();
    if (faces !== measured) Typeset.forget();
    measured = faces;
    const anew = st.faces !== undefined && st.faces !== faces;
    st.faces = faces;
    if (anew) { // fonts have come since: every line is set again
      for (const part of [flow, ...st.notes.map(n => n.el), ...(st.low ? [st.low] : [])]) {
        for (const e of [part, ...part.querySelectorAll('.pg-tex, [data-wide]')]) if (e.classList.contains('pg-tex')) { Typeset.clear(e); delete e.dataset.wide; }
        part.querySelectorAll(HEADING).forEach(h => { if (h.firstElementChild?.matches('.latex-secnum')) h.style.paddingLeft = h.style.textIndent = ''; });
      }
    }
    stack.append(flow);
    flow.hidden = false;

    // Only the next page or two is laid out at a time: each cut moves what
    // follows it, and measuring a long paper anew for every column is slow.
    const rest = [...flow.children];
    flow.replaceChildren();
    const feed = () => {
      const more = [];
      let bottom = flow.lastElementChild ? rect(flow.lastElementChild).bottom : rect(flow).top;
      const goal = rect(flow).top + 1.3 * (full || page.height);
      while (rest.length && (!more.length || bottom < goal)) {
        const part = rest.splice(0, 6);
        flow.append(...part);
        more.push(...part);
        bottom = rect(part[part.length - 1]).bottom;
      }
      // The lines of a numbered heading hang behind its number.
      const hang = more.filter(b => b.matches(HEADING) && b.firstElementChild?.matches('.latex-secnum') && !b.style.textIndent && getComputedStyle(b).textAlign !== 'center')
        .map(b => [b, rect(b.firstElementChild).width + px(getComputedStyle(b.firstElementChild).marginRight)]);
      hang.forEach(([b, w]) => { b.style.paddingLeft = w + 'px'; b.style.textIndent = -w + 'px'; });
      // Paper has no scrollbars: a table wider than its column is scaled.
      more.flatMap(b => [...(b.matches('.latex-table-wrap') ? [b] : []), ...b.querySelectorAll('.latex-table-wrap')])
        .filter(t => !t.closest('.latex-fit') && t.firstElementChild)
        .map(t => [t.firstElementChild, t.clientWidth / t.scrollWidth]).filter(([, z]) => z > 0 && z < 0.995)
        .forEach(([t, z]) => zoom(t, Math.max(0.3, z - 0.004)));
      // \resizebox and \scalebox make a table larger as well as smaller.
      more.flatMap(b => [...(b.matches('.latex-fit') ? [b] : []), ...b.querySelectorAll('.latex-fit')])
        .filter(f => f.firstElementChild).map(f => {
          const inner = f.firstElementChild, table = inner.querySelector('table');
          inner.style.zoom = '';
          const has = f.clientWidth, need = table && !(f.scrollWidth > has + 1) ? rect(table).width / rect(f).width * has : f.scrollWidth;
          const z = f.dataset.scale ? Math.min(+f.dataset.scale, has / need) : f.dataset.width && table ? +f.dataset.width * has / need : Math.min(1, has / need);
          return [inner, Math.max(0.25, Math.min(4, z)) - 0.003];
        }).filter(([, z]) => Math.abs(z - 1) > 0.005).forEach(([t, z]) => { t.style.zoom = z.toFixed(3); });
      typeset(more, page);
    };

    // The notes, measured in a column of their own.
    const trial = make('a4-notes latex-footnotes');
    trial.style.position = 'static';
    trial.append(...st.notes.map(n => n.el));
    const trialCol = make('a4-col');
    trialCol.append(trial);
    stack.append(trialCol);
    typeset(st.notes.map(n => n.el), page);
    const noteOf = new Map(), NOTES = st.notes.length ? rect(trial.firstElementChild).top - rect(trialCol).top + 12 : 0;
    st.notes.forEach(n => { n.h = rect(n.el).height; if (n.ref) noteOf.set(n.ref, n); });
    trialCol.remove();
    // Those of the title, and any that nothing on the pages refers to.
    const held = new Set([flow, ...rest].flatMap(b => [...b.querySelectorAll('[id*="-fnref"]')]).map(e => e.id));
    let carried = st.notes.filter(n => !n.ref || !held.has(n.ref));

    let sheet, room, full;
    const waiting = [], waitingWide = []; // floats on their way to a column, to a page top
    let number = 0, digits = 'arabic';
    // \\pagenumbering and \\setcounter{page}: of this page and the next ones.
    const renumber = (node) => { sheet.number = number = +node.dataset.page; if (node.dataset.style) digits = node.dataset.style; sheet.digits = digits; node.remove(); };
    const newSheet = () => {
      sheet = make('a4-sheet', 'section');
      sheet.innerHTML = '<div class="a4-head"></div><div class="a4-body"><div class="a4-top"></div><div class="a4-cols"></div></div><div class="a4-num"></div>';
      sheet.number = ++number;
      sheet.digits = digits;
      stack.insertBefore(sheet, flow);
      st.sheets.push(sheet);
      full = room = sheet.querySelector('.a4-body').clientHeight;
    };
    const heightOf = (el) => { const cs = getComputedStyle(el); return rect(el).height + px(cs.marginTop) + px(cs.marginBottom); };
    // ── LaTeX's rules for floats ──
    // Figures and tables that wait keep their order among their own kind;
    // rules: [\\topfraction, \\bottomfraction, \\textfraction, \\floatpagefraction,
    // \\dbltopfraction, topnumber, totalnumber, dbltopnumber, bottomnumber].
    const rules = page.floats || [0.7, 0.3, 0.2, 0.5, 0.7, 2, 3, 2, 1], FPSEP = 8 * 96 / 72.27;
    const inner = (el) => (el.matches(FLOAT) ? el : el.querySelector(FLOAT) || el);
    const placeOf = (el) => { const p = inner(el).dataset.place || 'tbp'; return /[tbpH]/.test(p) ? p : p + 't'; };
    const kindOf = (el) => (/latex-float-(\w+)/.exec(inner(el).className) || [0, 'other'])[1];
    let turn = 0;
    const turns = new Map();
    const wait = (list, el) => { turns.set(el, turn++); list.push(el); el.remove(); };
    const overtakes = (el, others) => others.some(o => kindOf(o) === kindOf(el) && !(turns.get(o) > (turns.has(el) ? turns.get(el) : Infinity)));
    // \\@tryfcolumn: which of them make a page or a column of floats alone.
    // flush: at a \\clearpage and at the end, whatever is left does.
    const alone = (list, others, tall, flush) => {
      const can = (el) => (flush || /p/.test(placeOf(el))) && !overtakes(el, others), h = (el) => Math.min(tall, rect(el).height);
      for (let i = 0; i < list.length; i++) {
        if (!can(list[i]) || list.slice(0, i).some(o => kindOf(o) === kindOf(list[i]))) continue;
        const got = [list[i]], failed = new Set();
        let sum = h(list[i]);
        for (const el of list.slice(i + 1)) {
          if (!failed.has(kindOf(el)) && can(el) && sum + FPSEP + h(el) <= tall + 0.5) { got.push(el); sum += FPSEP + h(el); } else failed.add(kindOf(el));
        }
        if (flush || sum > rules[3] * tall) return got;
      }
      return [];
    };
    // \\@addtonextcol, \\@addtodblcol: which go to the top, with text below.
    const onTop = (list, others, tall, fraction, number) => {
      const got = [], failed = new Set();
      let left = fraction * tall;
      for (const el of list) {
        const h = rect(el).height, has = left + (/!/.test(placeOf(el)) ? tall * (1 - fraction) : 0);
        if (failed.has(kindOf(el)) || overtakes(el, others) || !/[th]/.test(placeOf(el)) || got.length >= number || h > has) { failed.add(kindOf(el)); continue; }
        got.push(el);
        left -= h + page.floatGap;
      }
      return got;
    };
    const out = (list, got) => got.forEach(el => list.splice(list.indexOf(el), 1));
    // The wide ones, at the start of a page.
    const wide = (flush) => {
      if (!waitingWide.length) return;
      const top = sheet.querySelector('.a4-top'), some = waitingWide.slice(0, 16);
      top.append(...some);
      let got = alone(some, waiting, full, flush);
      const only = got.length > 0;
      if (!only) got = onTop(some, waiting, full, rules[4], rules[7]);
      some.forEach(el => { if (!got.includes(el)) el.remove(); });
      out(waitingWide, got);
      if (only) {
        if (got.length === 1 && rect(got[0]).height > full) shrink(got[0], full / rect(got[0]).height);
        top.classList.add('pg-fp');
        top.style.height = full + 'px';
      }
      room = full - top.offsetHeight;
    };
    // Into the top of this sheet, across it. false: no room left there.
    const across = (el) => {
      const top = sheet.querySelector('.a4-top');
      top.append(el);
      if (top.offsetHeight > full && top.children.length > 1) { flow.prepend(el); return false; }
      if (top.offsetHeight > full) shrink(el, full / top.offsetHeight);
      room = full - top.offsetHeight;
      return true;
    };

    // Fills one column. Returns false when a block across the page stopped it.
    const fill = (col, noText) => {
      feed();
      let all = room; // of the column; the notes at its foot take from it
      let low = null;
      if (st.low && st.sheets.length === 1 && !col.previousElementSibling) {
        low = make('a4-notes latex-footnotes a4-low');
        low.append(st.low);
        col.append(low);
        typeset([st.low], page);
        const h = low.offsetHeight, extra = page.running.low.extra;
        low.style.top = all + extra - h + 'px';
        all -= Math.max(0, h + page.floatText - extra);
        low.remove();
      }
      const notes = [];
      let room_ = 0;
      const addNote = (n) => { room_ += n.h + (notes.length ? 0 : NOTES); notes.push(n); };
      const left = carried;
      carried = [];
      left.forEach(n => { if (!notes.length || room_ + n.h < full * 0.5) addNote(n); else carried.push(n); });
      let room2 = all - room_;
      const refsIn = (el) => (noteOf.size ? [...(el.matches('[id*="-fnref"]') ? [el] : []), ...el.querySelectorAll('[id*="-fnref"]')].filter(e => noteOf.has(e.id)) : []);
      const tops = [], bottoms = [];
      let only = false; // a column of floats alone
      const topped = () => tops.forEach((t, i) => { t.classList.add('pg-top'); t.classList.toggle('pg-top-last', i === tops.length - 1); });
      if (waiting.length) {
        const flush = noText || !(flow.firstElementChild || rest.length), some = waiting.slice(0, 12);
        some.forEach(el => el.classList.add('pg-top'));
        col.append(...some);
        const first = some[0], h = rect(first).height;
        let got = [];
        if (h > room2 && room2 > full * 0.7 && !overtakes(first, waitingWide)) {
          // Longer than the column: a long table goes on in the next one.
          some.slice(1).forEach(el => el.remove());
          const tail = h > room2 / 0.7 && split(first, rect(col).top + room2, 'open');
          got = [first];
          out(waiting, got);
          if (tail) { st.tails.push({ head: first, tail }); turns.set(tail, -1); waiting.unshift(tail); } else shrink(first, room2 / h);
          only = true;
        } else {
          got = alone(some, waitingWide, room2, flush);
          only = got.length > 0;
          if (!only) got = onTop(some, waitingWide, room2, rules[0], rules[5]);
          out(waiting, got);
          if (only) { col.classList.add('pg-fp'); col.style.height = room2 + 'px'; }
        }
        some.forEach(el => { if (!got.includes(el)) { el.remove(); el.classList.remove('pg-top', 'pg-top-last'); } });
        tops.push(...got);
        if (!only) topped();
      }
      let used = col.offsetHeight, noted = 0;
      const taken = [];
      let end = null; // end: the bottom of the last line, before the space is stretched
      let here = 0, open = true, ended = false, node = noText || only ? null : flow.firstElementChild, limit = 0;
      const start = () => {
        if (flow.firstElementChild) limit = rect(flow.firstElementChild).top + room2 - noted - used - (used ? px(getComputedStyle(flow.firstElementChild).marginTop) : 0);
      };
      // What the notes of a block leave of the column: down to where it may
      // reach, and the notes that then belong to this column.
      const withNotes = (el) => {
        const got = [];
        let end = limit, extra = 0;
        for (const ref of refsIn(el)) {
          const n = noteOf.get(ref.id), at = rect(ref.parentNode && !rect(ref).height ? ref.parentNode : ref), h = n.h + (notes.length + got.length ? 0 : NOTES);
          if (at.bottom <= limit - extra - h) { extra += h; end = limit - extra; got.push(n); } else {
            // Its line goes to the next column, unless the note is all there is.
            if (n.h < full * 0.5) { end = Math.min(end, at.top + 2); break; }
          }
        }
        return { end, got };
      };
      const settle = (got) => got.forEach(n => { noteOf.delete(n.ref); addNote(n); const h = n.h + (notes.length === 1 ? NOTES : 0); limit -= h; noted += h; });
      if (node) start();
      while (node) {
        if (!node.nextElementSibling && rest.length) feed();
        const next = node.nextElementSibling;
        if (node.matches('.latex-break')) {
          if (node.dataset.break === 'number') { renumber(node); if (next && !taken.length) start(); node = next; continue; }
          // \newpage ends the column, \clearpage the page, unless that is empty.
          const page = node.dataset.break === 'page', text = taken.some(t => rect(t).height);
          node.remove();
          if (page && (text || used || col.previousElementSibling || sheet.querySelector('.a4-top').offsetHeight)) { clear = true; open = false; break; }
          if (!page && text) { ended = true; break; }
          if (next && !taken.length) start();
          node = next;
          continue;
        }
        const r = rect(node);
        const place = isFloat(node) ? placeOf(node) : '', float = place && !/H/.test(place) && !node.matches('.latex-wrap');
        const own = withNotes(node), fits = r.height === 0 || r.bottom <= own.end ||
          (r.bottom <= own.end + 6 && node.nodeName === 'P' && !findCut(node, own.end, true)); // its last line fits, only the line's leading does not
        if (two && isSpan(node)) {
          if (!float) { open = false; break; }
          wait(waitingWide, node);
          if (next && !taken.length) start();
        } else if (float && r.height) {
          // LaTeX's order: here, the top, the foot of this column, the next.
          const h = r.height, bang = /!/.test(place), before = taken.filter(t => rect(t).height).pop();
          const text = before ? rect(before).bottom - rect(flow.firstElementChild).top : 0, has = room2 - noted - used - text;
          const free = !overtakes(node, [...waiting, ...waitingWide]) && (bang || tops.length + bottoms.length + here < rules[6]);
          const sum = tops.reduce((n, t) => n + rect(t).height + page.floatGap, 0), tall = room2;
          if (free && /h/i.test(place) && fits && (before || !next)) {
            here++;
            taken.push(node);
            settle(own.got);
          } else if (free && /t/.test(place) && (bang || (tops.length < rules[5] && sum + h <= rules[0] * tall)) && h + (tops.length ? page.floatGap : page.floatText) <= has && !bottoms.some(b => kindOf(b) === kindOf(node))) {
            settle(own.got);
            tops.push(node);
            col.append(node);
            topped();
            used = col.offsetHeight;
            if (next) start();
          } else if (free && /b/.test(place) && (bang || (bottoms.length < rules[8] && h <= rules[1] * tall)) && h + page.floatText <= has) {
            settle(own.got);
            bottoms.push(node);
            node.remove();
            room2 -= h + (bottoms.length > 1 ? page.floatGap : page.floatText);
            if (next) start();
          } else {
            wait(waiting, node);
            if (next) start();
          }
        } else if (fits) {
          settle(own.got);
          taken.push(node);
        } else {
          const first = !taken.some(t => rect(t).height && !t.matches(HEADING)) && !used; // headings alone don't fill a column
          // A long table is cut between rows; a short one is moved.
          const whole = node.matches(FLOAT) || (node.matches('.latex-table-wrap, .latex-center') && r.height < full * 0.6);
          let tail = null;
          if (!whole && !node.matches('.hatex-span')) {
            // The page builder: of the lines near the end, the one that needs
            // the least stretching or shrinking of the white space above it,
            // or none of this block.
            const glue = glueIn([...taken.filter(t => !tops.includes(t) && !bottoms.includes(t)), node], page).filter(g => g.el !== node.nextElementSibling);
            const above = glue.filter(g => rect(g.el).top <= own.end), S = above.reduce((s, g) => s + g.st, 0) + (tops.length || used ? 2.7 : 0) + (notes.length ? 5.3 : 0), K = above.reduce((s, g) => s + g.sh, 0) + (tops.length || used ? 5.3 : 0) + (notes.length ? 2.7 : 0);
            const cost = (y, pen) => { const b = y <= own.end + 0.5 ? badness(own.end - y, S) : y - own.end > K ? Infinity : badness(y - own.end, K); return b + pen; };
            const hi = own.end + (own.got.length === refsIn(node).length ? K : 0), found = cutsNear(node, hi, page.tex.lineHeight, page.tex).filter(c => c.y > r.top + 4 && c.cost < 10000);
            if (r.bottom <= hi) found.unshift({ cut: null, y: r.bottom, cost: 0 });
            const shown = taken.filter(t => !tops.includes(t) && !bottoms.includes(t) && rect(t).height), last = shown[shown.length - 1];
            if (last && !last.matches(HEADING)) found.push({ cut: 'before', y: rect(last).bottom, cost: node.matches(HEADING) ? -300 : 0 });
            let best = null;
            for (const c of found) { c.total = cost(c.y, c.cost); if (!best || c.total < best.total) best = c; }
            if (best && best.cut !== 'before' && best.total < Infinity) {
              if (!best.cut) { settle(own.got); taken.push(node); end = best.y; node = node.nextElementSibling; break; }
              tail = split(node, own.end, true, best.cut);
              if (tail) end = best.y;
            } else if (best) end = best.y;
          }
          // Nothing fits under a wide figure: leave the rest of this sheet.
          if (!tail && first && all < full * 0.7) break;
          // Longer than a page: a listing or a table goes on over the next.
          if (!tail && first) tail = split(node, own.end > r.top + 15 ? own.end : limit, isFloat(node) ? 'open' : true);
          // One formula or picture in it is longer than the page: only that shrinks.
          if (!tail && first && !isFloat(node)) {
            const big = (findCut(node, limit, true) || {}).node, b = big && big !== node && big.nodeType === 1 && rect(big);
            if (b && b.bottom > limit && b.height > full * 0.5) {
              shrink(big, (limit - b.top) / b.height);
              tail = rect(node).bottom > limit && split(node, limit, true);
              if (!tail) { taken.push(node); settle(refsIn(node).map(e => noteOf.get(e.id))); break; }
            }
          }
          if (tail) {
            st.tails.push({ head: node, tail });
            taken.push(node);
            settle(refsIn(node).map(e => noteOf.get(e.id)));
          } else if (first) {
            shrink(node, (limit - r.top) / r.height);
            settle(refsIn(node).map(e => noteOf.get(e.id)));
            taken.push(node);
          }
          break;
        }
        if (next && !taken.length) start(); // what was first is gone
        node = next;
      }
      // A heading does not end a column.
      const text = taken.filter(t => !tops.includes(t) && !bottoms.includes(t));
      if ((node || rest.length) && open && !ended) {
        let k = text.length;
        while (k > 0 && (text[k - 1].matches(HEADING) || !rect(text[k - 1]).height)) k--;
        if (k > 0 || used || tops.length) text.length = k;
      }
      bottoms.forEach(b => b.classList.add('pg-bottom'));
      const lastText = text[text.length - 1];
      col.append(...text);
      // At the foot of the column: the notes, and above them the floats.
      let base = all;
      if (notes.length) {
        const foot = make('a4-notes latex-footnotes');
        foot.append(...notes.map(n => n.el));
        col.append(foot);
        foot.style.top = Math.max(0, base -= foot.offsetHeight) + 'px';
        base -= 12;
      }
      if (bottoms.length) {
        col.append(...bottoms);
        const push = base - col.offsetHeight;
        if (push > 0) bottoms[0].style.setProperty('margin-top', px(getComputedStyle(bottoms[0]).marginTop) + push + 'px', 'important');
      }
      // \\flushbottom: the white space gives until the last line stands at the
      // foot. A column that ends with the text, or at a \\clearpage, stays.
      const more = (node || rest.length || flow.firstElementChild) && open && !ended;
      if (lastText && !bottoms.length && rect(lastText).height) {
        const gap = base - (rect(lastText).bottom - rect(col).top), glue = glueIn(text, page);
        if (tops.length) glue.push({ el: tops[tops.length - 1], side: 'bottom', st: 2 * 1.33, sh: 4 * 1.33 });
        if (gap < -0.3 || (more && page.tex.flush && gap > 0.3)) {
          const all = glue.reduce((s, g) => s + (gap > 0 ? g.st : g.sh), 0), ratio = all > 0 ? (gap > 0 ? gap / all : Math.max(-1, gap / all)) : 0;
          if (ratio) for (const g of glue) {
            const by = ratio * (gap > 0 ? g.st : g.sh);
            if (!by || !g.el) continue;
            const prop = 'margin-' + g.side, now = px(getComputedStyle(g.el)[g.side === 'top' ? 'marginTop' : 'marginBottom']);
            st.glued.push({ el: g.el, side: g.side, old: g.el.style.getPropertyValue(prop), how: g.el.style.getPropertyPriority(prop) });
            g.new = [prop, now + by];
          }
          for (const g of glue) if (g.new) g.el.style.setProperty(g.new[0], g.new[1].toFixed(2) + 'px', 'important');
        }
      }
      if (low) col.append(low);
      return open;
    };

    let last = -1, clear = false; // clear: after \clearpage the waiting floats come first, on pages of their own
    while (flow.firstElementChild || rest.length || waiting.length || waitingWide.length || carried.length) {
      const left = carried.length * 1e-3 + rest.length + flow.childElementCount + waiting.length + waitingWide.length + st.tails.length * 1e4;
      newSheet();
      if (left === last || st.sheets.length > 1500) { // cannot happen; but never loop, and never lose anything
        sheet.querySelector('.a4-top').append(...waitingWide.splice(0), ...waiting.splice(0), ...flow.children, ...rest.splice(0));
        break;
      }
      last = left;
      const floats = clear && waiting.length + waitingWide.length > 0;
      clear = floats;
      wide(floats || !(flow.firstElementChild || rest.length));
      if (two) {
        feed();
        // The title of the paper, and one that starts a page further on.
        const head = (el) => el.matches('.latex-break') ? el.dataset.break === 'number' || !clear && !waiting.length : st.sheets.length === 1 ? isSpan(el) || !rect(el).height : isSpan(el) && !isFloat(el) && !clear;
        while (flow.firstElementChild && head(flow.firstElementChild) && !waitingWide.length) {
          const el = flow.firstElementChild;
          if (el.matches('.latex-break')) { if (el.dataset.break === 'number') renumber(el); else el.remove(); if (rest.length) feed(); continue; }
          if (!across(el)) break;
          if (!flow.firstElementChild && rest.length) feed();
        }
      }
      sheet.querySelectorAll('.a4-top [id*="-fnref"]').forEach(e => { const n = noteOf.get(e.id); if (n) { carried.push(n); noteOf.delete(e.id); } });
      if (room < 60) continue;
      const cols = sheet.querySelector('.a4-cols');
      for (let c = 0, open = true; c < (two ? 2 : 1); c++) {
        const col = make('a4-col');
        cols.append(col);
        if (open) open = fill(col, floats);
      }
    }
    if (!st.sheets.length) newSheet();
    flow.hidden = true;
    print(st);
    st.sheets.forEach(s => {
      let top = 0, most = 0;
      s.querySelectorAll('.a4-top, .a4-col').forEach(el => {
        const h = el.offsetHeight;
        st.heights.set(el, h);
        if (el.classList.contains('a4-top')) top = h; else most = Math.max(most, h);
      });
      // Something that could neither be cut nor made small enough: rather a
      // longer sheet than lost lines. (A few pixels go into the margin.)
      if (top + most > full + 28) s.querySelector('.a4-body').style.height = top + most + 'px';
    });
    box.setAttribute('data-hatex-pages', ''); // HaTeX.layout leaves them alone
    fit(box);
    st.heights.forEach((h, el) => st.watch.observe(el));
    return true;
  }

  // The running heads and the page numbers, as the class prints them.
  const roman = (n) => [[1000, 'm'], [900, 'cm'], [500, 'd'], [400, 'cd'], [100, 'c'], [90, 'xc'], [50, 'l'], [40, 'xl'], [10, 'x'], [9, 'ix'], [5, 'v'], [4, 'iv'], [1, 'i']].reduce((s, [v, t]) => { while (n >= v) { s += t; n -= v; } return s; }, '');
  const DIGITS = { roman, Roman: (n) => roman(n).toUpperCase(), alph: (n) => String.fromCharCode(96 + n), Alph: (n) => String.fromCharCode(64 + n), gobble: () => '' };
  function print(st) {
    const { page } = st, run = page.running;
    if (!run) { st.sheets.forEach(s => { s.querySelector('.a4-num').textContent = page.numbered ? s.number : ''; }); return; }
    const marks = ['', ''];
    st.sheets.forEach((s, i) => {
      const side = i === 0 ? run.first : s.number % 2 ? run.odd : run.even, head = s.querySelector('.a4-head'), foot = s.querySelector('.a4-num');
      // \\leftmark is the last section on a page, \\rightmark its first subsection.
      const heads = [...s.querySelectorAll('.a4-body h2, .a4-body h3')];
      const text = (h) => { const c = h.cloneNode(true); c.querySelectorAll('.latex-secnum, .katex-mathml, br').forEach(e => e.remove()); const n = h.querySelector('.latex-secnum'); return `${n ? n.textContent.trim() + '\u2002' : ''}${c.textContent.trim()}`; };
      let sub = null;
      heads.forEach(h => { if (h.nodeName === 'H2') { marks[0] = text(h); if (sub === null) marks[1] = ''; } else if (sub === null) marks[1] = sub = text(h); else sub = text(h); });
      const put = (box, cells) => {
        box.replaceChildren(...(cells.some(Boolean) ? cells.map(html => { const c = make('', 'span'); c.innerHTML = html; return c; }) : []));
        box.classList.toggle('mid', !!cells[1]);
        box.querySelectorAll('[data-page]').forEach(e => e.replaceWith((DIGITS[s.digits] || String)(s.number)));
        box.querySelectorAll('[data-mark]').forEach(e => { const t = marks[e.dataset.mark - 1]; e.replaceWith(e.dataset.case ? t.toUpperCase() : t); });
      };
      put(head, side.head);
      put(foot, side.foot);
      if (sub !== null) marks[1] = sub;
      if (side.font) head.style.fontSize = foot.style.fontSize = side.font[0] * 96 / 72.27 + 'px';
      head.classList.toggle('ruled', !!run.rule && side.head.some(Boolean));
    });
  }

  // The sheets fill the pane's width, up to their real size and a little more.
  function fit(box) {
    const st = states.get(box);
    if (!st || !box.clientWidth) return;
    const cs = getComputedStyle(box);
    const scale = Math.min(1.25, (box.clientWidth - px(cs.paddingLeft) - px(cs.paddingRight)) / st.page.width);
    st.scale = scale;
    st.stack.style.transform = `scale(${scale})`;
    st.host.style.width = st.page.width * scale + 'px';
    st.host.style.height = st.stack.offsetHeight * scale + 'px';
  }

  const sheets = (box) => (states.get(box) || { sheets: [] }).sheets;
  // The sheet that crosses the middle of what scrolls the box.
  function page(box, scroller = box) {
    const all = sheets(box), mid = rect(scroller).top + scroller.clientHeight / 2;
    let lo = 0, hi = all.length - 1;
    while (lo < hi) { const m = (lo + hi) >> 1; if (rect(all[m]).bottom < mid) lo = m + 1; else hi = m; }
    return all.length ? lo + 1 : 0;
  }
  function leave(box) {
    const st = states.get(box);
    if (st) st.watch.disconnect();
    states.delete(box);
    box.classList.remove('a4');
    box.removeAttribute('data-hatex-pages');
  }

  const api = { fonts, late, prepare, paginate, fit, sheets, page, leave, onchange: null };
  return api;
})();
