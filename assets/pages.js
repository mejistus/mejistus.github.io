// The editor's preview as printed pages: the paper size, margins, columns and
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
//   A4Pages.prepare(box, setup)     wraps freshly rendered HTML (before HaTeX.enhance)
//   A4Pages.paginate(box)           deals it out over sheets
//   A4Pages.onchange = (box) => {}  asked when a height changed
//   A4Pages.fit(box)                scales the sheets to the box's width
//   A4Pages.sheets(box), .page(box) the sheets; the number of the one in view
const A4Pages = (() => {
  'use strict';
  const HEADING = 'h1, h2, h3, h4, h5, h6';
  // Never cut open.
  const ATOMIC = 'img, svg, .katex, .katex-display, .latex-tikz, .latex-float, .latex-fit, .latex-minipage, .latex-subfloat, ' +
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
    const page = typeof setup === 'function' ? setup(two ? 2 : 1) : setup;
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
    const st = states.get(box);
    if (st) st.watch.disconnect();
    const host = make('a4-host'), stack = make(`a4-stack latex-page ${page.classes.filter(c => c !== 'two').join(' ')}${two ? ' two' : ''}`), flow = make('a4-flow');
    for (const [k, v] of Object.entries(page.vars)) stack.style.setProperty(k, v);
    const px2 = (v) => v.toFixed(2) + 'px';
    for (const [k, v] of Object.entries({ w: page.width, h: page.height, top: page.top, left: page.left, low: page.height - page.top - page.textHeight, tw: page.textWidth, cw: two ? page.columnWidth : page.textWidth, sep: page.columnSep, foot: page.height - page.top - page.textHeight - page.foot })) stack.style.setProperty('--a4-' + k, px2(v));
    if (!page.zh && !stack.lang) stack.lang = 'en';
    flow.append(...blocks);
    // Notes for the foot of a column: \footnote, and \thanks on the first page.
    const notes = [], notesBox = flow.querySelector('.latex-footnotes');
    const take = (el, ref) => notes.push({ el, home: el.parentNode, ref });
    flow.querySelectorAll('.hatex-title-notes > div').forEach(el => take(el, null));
    if (page.name === 'icml') flow.querySelectorAll('.hatex-affiliations > div').forEach(el => take(el, null));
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
    const state = { host, stack, flow, two, page, notes, blocks, tails: [], sheets: [], heights: new Map() };
    state.watch = new ResizeObserver(() => {
      if (!box.clientWidth || !state.host.isConnected) return;
      for (const [el, h] of state.heights) {
        if (Math.abs(el.offsetHeight - h) > 1) { if (api.onchange) api.onchange(box); return; }
      }
    });
    states.set(box, state);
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
    st.notes.forEach(n => n.home.append(n.el));
    st.flow.append(...st.blocks);
    st.flow.querySelectorAll('.pg-top, .pg-bottom').forEach(e => { e.classList.remove('pg-top', 'pg-top-last', 'pg-bottom'); e.style.marginTop = ''; });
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
      return findCut(kids[over], limit, must) || (kids[over + 1] ? { node: kids[over + 1] } : null);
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
    return units[at];
  }
  // Moves what comes after the cut into a copy of the block, and returns that.
  // must: even if that leaves a single line; 'open': even a float.
  function split(el, limit, must) {
    const cs = getComputedStyle(el);
    const cut = findCut(el, limit - px(cs.paddingBottom) - px(cs.borderBottomWidth), must);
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
        if (prev.nodeType === 1 && (prev.matches(HEADING) || !rect(prev).height)) { node = prev; continue; }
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

  // ── Dealing the blocks out ──
  const isFloat = (n) => n.matches('.latex-float') ||
    (n.matches('.hatex-span') && n.children.length > 0 && [...n.children].every(c => c.matches('.latex-float') || !rect(c).height));
  const isSpan = (n) => n.matches('.hatex-span');

  function paginate(box) {
    const st = states.get(box);
    if (!st || !st.host.isConnected || !box.clientWidth) return false;
    const { stack, flow, two, page } = st;
    st.host.style.height = rect(st.host).height + 'px'; // the scroll position stays valid meanwhile
    stack.style.transform = 'none';
    join(st);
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
    };

    // The notes, measured in a column of their own.
    const trial = make('a4-notes latex-footnotes');
    trial.style.position = 'static';
    trial.append(...st.notes.map(n => n.el));
    const trialCol = make('a4-col');
    trialCol.append(trial);
    stack.append(trialCol);
    const noteOf = new Map(), NOTES = st.notes.length ? rect(trial.firstElementChild).top - rect(trialCol).top + 12 : 0;
    st.notes.forEach(n => { n.h = rect(n.el).height; if (n.ref) noteOf.set(n.ref, n); });
    trialCol.remove();
    // Those of the title, and any that nothing on the pages refers to.
    const held = new Set([flow, ...rest].flatMap(b => [...b.querySelectorAll('[id*="-fnref"]')]).map(e => e.id));
    let carried = st.notes.filter(n => !n.ref || !held.has(n.ref));

    let sheet, room, full;
    const waiting = [], waitingWide = []; // floats on their way to a column, to a page top
    const newSheet = () => {
      sheet = make('a4-sheet', 'section');
      sheet.innerHTML = '<div class="a4-body"><div class="a4-top"></div><div class="a4-cols"></div></div><div class="a4-num"></div>';
      sheet.querySelector('.a4-num').textContent = page.numbered ? st.sheets.length + 1 : '';
      stack.insertBefore(sheet, flow);
      st.sheets.push(sheet);
      full = room = sheet.firstChild.clientHeight;
    };
    const heightOf = (el) => { const cs = getComputedStyle(el); return rect(el).height + px(cs.marginTop) + px(cs.marginBottom); };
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
      const all = room; // of the column; the notes at its foot take from it
      const notes = [];
      let room_ = 0;
      const addNote = (n) => { room_ += n.h + (notes.length ? 0 : NOTES); notes.push(n); };
      const left = carried;
      carried = [];
      left.forEach(n => { if (!notes.length || room_ + n.h < full * 0.5) addNote(n); else carried.push(n); });
      let room2 = all - room_;
      const refsIn = (el) => (noteOf.size ? [...(el.matches('[id*="-fnref"]') ? [el] : []), ...el.querySelectorAll('[id*="-fnref"]')].filter(e => noteOf.has(e.id)) : []);
      const tops = [], bottoms = [];
      while (waiting.length) {
        const el = waiting[0];
        el.classList.add('pg-top', 'pg-top-last');
        if (tops.length) tops[tops.length - 1].classList.remove('pg-top-last');
        col.append(el);
        const fits = col.offsetHeight <= room2;
        if (fits && (!tops.length || tops.length < 3 || col.offsetHeight > full * 0.6)) { tops.push(waiting.shift()); continue; }
        if (!tops.length && room2 > full * 0.7) {
          const w = waiting.shift(), tail = col.offsetHeight > room2 / 0.7 && split(w, rect(col).top + room2, 'open');
          if (tail) {
            st.tails.push({ head: w, tail });
            waiting.unshift(tail);
          } else shrink(w, room2 / col.offsetHeight);
          tops.push(w);
        } else {
          el.classList.remove('pg-top', 'pg-top-last');
          if (tops.length) tops[tops.length - 1].classList.add('pg-top-last');
          flow.append(el); // parked; taken out below
        }
        break;
      }
      waiting.forEach(w => w.remove());
      const used = col.offsetHeight;
      const taken = [];
      let topped = used, footed = 0;
      let open = true, ended = false, node = noText ? null : flow.firstElementChild, limit = 0;
      const start = () => {
        limit = rect(flow.firstElementChild).top + room2 - used - (used ? px(getComputedStyle(flow.firstElementChild).marginTop) : 0);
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
      const settle = (got) => got.forEach(n => { noteOf.delete(n.ref); addNote(n); limit -= n.h + (notes.length === 1 ? NOTES : 0); });
      if (node) start();
      while (node) {
        if (!node.nextElementSibling && rest.length) feed();
        const next = node.nextElementSibling;
        if (node.matches('.latex-break')) {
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
        const place = node.dataset.place || (node.firstElementChild && node.firstElementChild.dataset.place) || 'tbp';
        const float = isFloat(node) && place !== 'H' && !node.matches('.latex-wrap');
        const own = withNotes(node), fits = r.height === 0 || r.bottom <= own.end ||
          (r.bottom <= own.end + 6 && node.nodeName === 'P' && !findCut(node, own.end, true)); // its last line fits, only the line's leading does not
        if (two && isSpan(node)) {
          if (!float && node.querySelector(`.hatex-titleblock, ${HEADING}`)) { open = false; break; }
          waitingWide.push(node);
          node.remove();
        } else if (float && r.height) {
          // LaTeX's order: here, the top, the foot of this column, the next.
          const free = !waiting.length && fits, h = r.height;
          const here = free && /h/i.test(place) && taken.some(t => rect(t).height);
          const top = !here && free && /t/.test(place) && tops.length < 2 && topped + h <= full * page.topFraction;
          const foot = !here && !top && free && /b/.test(place) && !bottoms.length && h <= full * 0.3;
          const alone = !waiting.length && !taken.length && !used && room2 >= full * 0.7;
          if (here || top || foot) {
            if (top) { tops.push(node); topped += h; } else if (foot) bottoms.push(node);
            taken.push(node);
            settle(own.got);
          } else if (alone) {
            const tail = r.height > full / 0.7 && split(node, limit, 'open');
            if (tail) st.tails.push({ head: node, tail }); else if (r.bottom > limit) shrink(node, (limit - r.top) / r.height);
            tops.push(node);
            taken.push(node);
            if (tail || r.height > full * 0.7) break;
          } else {
            waiting.push(node);
            node.remove();
          }
        } else if (fits) {
          settle(own.got);
          taken.push(node);
        } else {
          const first = !taken.some(t => rect(t).height) && !used;
          // A long table is cut between rows; a short one is moved.
          const whole = node.matches('.latex-float') || (node.matches('.latex-table-wrap, .latex-center') && r.height < full * 0.6);
          let tail = whole || own.end - r.top < 15 ? null : split(node, own.end, false);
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
      const up = tops.filter(t => t.parentNode !== col);
      if (up.length) {
        tops.forEach(t => { t.classList.add('pg-top'); t.classList.remove('pg-top-last'); });
        tops[tops.length - 1].classList.add('pg-top-last');
      }
      bottoms.forEach(b => b.classList.add('pg-bottom'));
      col.append(...up, ...text);
      // At the foot of the column: the notes, and above them the floats.
      let base = all;
      if (notes.length) {
        const foot = make('a4-notes latex-footnotes');
        foot.append(...notes.map(n => n.el));
        col.append(foot);
        foot.style.top = Math.max(0, base -= foot.offsetHeight) + 'px';
        base -= 12;
        // A line or two of glue too much: the white above headings and floats
        // gives way, as in TeX.
        const end = text.length ? text[text.length - 1] : null;
        let over = end ? rect(end).bottom - rect(col).top - base : 0;
        if (over > 0) for (const t of text.slice(1).filter(t => t.matches(HEADING) || isFloat(t))) {
          const m = px(getComputedStyle(t).marginTop), less = Math.min(over, m * 0.4);
          if (less <= 0) continue;
          t.style.setProperty('margin-top', m - less + 'px', 'important');
          t.setAttribute('data-a4-tight', '');
          if ((over -= less) <= 0) break;
        }
      }
      if (bottoms.length) {
        col.append(...bottoms);
        const push = base - col.offsetHeight;
        if (push > 0) bottoms[0].style.setProperty('margin-top', px(getComputedStyle(bottoms[0]).marginTop) + push + 'px', 'important');
      }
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
      while (waitingWide.length && across(waitingWide[0])) waitingWide.shift();
      waitingWide.forEach(w => w.remove());
      if (two) {
        feed();
        if (st.sheets.length === 1) while (flow.firstElementChild && (isSpan(flow.firstElementChild) || !rect(flow.firstElementChild).height) && !waitingWide.length) {
          const el = flow.firstElementChild;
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
    st.sheets.forEach(s => {
      let top = 0, most = 0;
      s.querySelectorAll('.a4-top, .a4-col').forEach(el => {
        const h = el.offsetHeight;
        st.heights.set(el, h);
        if (el.classList.contains('a4-top')) top = h; else most = Math.max(most, h);
      });
      // Something that could neither be cut nor made small enough: rather a
      // longer sheet than lost lines. (A few pixels go into the margin.)
      if (top + most > full + 28) s.firstChild.style.height = top + most + 'px';
    });
    fit(box);
    st.heights.forEach((h, el) => st.watch.observe(el));
    return true;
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
  // The sheet that crosses the middle of the pane.
  function page(box) {
    const all = sheets(box), mid = rect(box).top + box.clientHeight / 2;
    let lo = 0, hi = all.length - 1;
    while (lo < hi) { const m = (lo + hi) >> 1; if (rect(all[m]).bottom < mid) lo = m + 1; else hi = m; }
    return all.length ? lo + 1 : 0;
  }
  function leave(box) {
    const st = states.get(box);
    if (st) st.watch.disconnect();
    states.delete(box);
    box.classList.remove('a4');
  }

  const api = { prepare, paginate, fit, sheets, page, leave, onchange: null };
  return api;
})();
