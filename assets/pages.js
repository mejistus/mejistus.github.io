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
// \onecolumn and \twocolumn start a page that is set in the other way.
//
// Nothing is copied, only moved, so line links, figures that are still
// loading and compiled TikZ pictures all keep working. What has yet to come is
// kept at the start of every page: when a figure arrives and changes a height,
// only the pages from there on are set again.
//
// The lines are broken by assets/typeset.js; assets/cuts.js cuts the blocks.
//
//   A4Pages.fonts(setup, maths)     loads the fonts of these pages: a promise
//   A4Pages.late(box)               true if fonts have come since its pages were set
//   A4Pages.prepare(box, setup)     wraps freshly rendered HTML (before HaTeX.enhance)
//   A4Pages.paginate(box, ms)       deals it out over sheets; with ms, stops after that time
//   A4Pages.unfinished(box)         true if it stopped: the next paginate goes on from there
//   A4Pages.touched(box, el)        el changed its size: the next paginate starts from there
//   A4Pages.onchange = (box) => {}  asked when a height changed
//   A4Pages.fit(box)                scales the sheets to the box's width
//   A4Pages.sheets(box), .page(box, scroller) the sheets; the number of the one in view
const A4Pages = (() => {
  'use strict';
  const INLINE = /^(?:#text|SPAN|A|EM|STRONG|B|I|U|S|SUB|SUP|CODE|SMALL|BR|MARK)$/;
  const states = new WeakMap();
  const make = (cls, tag = 'div') => Object.assign(document.createElement(tag), { className: cls });
  const { HEADING, FLOAT, rect, blank, px, split, glueIn, badness } = Cuts;

  function prepare(box, setup) {
    const page = setup, isDoc = (n) => n.nodeType === 1 && n.matches('.hatex-twocolumn');
    const cols = [...box.childNodes].some(isDoc); // two columns, at least somewhere
    const nodes = [...box.childNodes].flatMap(n => (isDoc(n) ? [...n.childNodes].flatMap(f => (f.nodeType === 1 && f.matches('.hatex-cols-flow') ? [...f.childNodes] : [f])) : [n]));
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
    const host = make('a4-host'), stack = make(`a4-stack latex-page ${page.classes.filter(c => c !== 'two').join(' ')}`), flow = make('a4-flow');
    for (const [k, v] of Object.entries(page.vars)) stack.style.setProperty(k, v);
    const px2 = (v) => v.toFixed(2) + 'px';
    for (const [k, v] of Object.entries({ w: page.width, h: page.height, top: page.top, left: page.left, low: page.height - page.top - page.textHeight, tw: page.textWidth, cw: page.columnWidth, sep: page.columnSep, foot: page.height - page.top - page.textHeight - page.foot })) stack.style.setProperty('--a4-' + k, px2(v));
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
    // Nothing is laid out before its turn comes; except columns and vertical
    // text inside the paper, which HaTeX lays out as a whole, and drawings.
    const whole = !!flow.querySelector('.hatex-cols, .hatex-guji, .hatex-vertical, .hatex-jiazhu, .latex-tikz');
    flow.hidden = !whole;
    box.toggleAttribute('data-hatex-pages', !whole);
    stack.append(flow);
    host.append(stack);
    box.replaceChildren(host);
    box.classList.add('a4');
    const two = cols && !(blocks[0] && turnOf(blocks[0]) === 1);
    const state = { whole, host, stack, flow, two, page, notes, low, blocks, tails: [], glued: [], sheets: [], saves: [], fed: new Map(), fitted: new WeakSet(), heights: new Map() };
    // A note is set as wide as the column its reference stands in.
    let wide = !two;
    const where = new Map();
    if (cols && notes.some(n => n.ref)) for (const b of blocks) { if (b.nodeType !== 1) continue; if (turnOf(b)) wide = turnOf(b) === 1; b.querySelectorAll('[id*="-fnref"]').forEach(e => where.set(e.id, wide)); }
    notes.forEach(n => { n.wide = where.has(n.ref) ? where.get(n.ref) : !two; });
    state.watch = new ResizeObserver((entries) => {
      if (!box.clientWidth || !state.host.isConnected) return;
      for (const { target: el } of entries) {
        if (state.heights.has(el) && Math.abs(el.offsetHeight - state.heights.get(el)) > 1) { touched(box, el); if (api.onchange) api.onchange(box); return; }
      }
    });
    states.set(box, state);
  }
  // Text is measured with its fonts, so they come first: a promise. Those of
  // the maths are asked for if there is any.
  function fonts(page, maths) {
    const math = maths ? ['KaTeX_Main', 'italic 10px KaTeX_Math', 'KaTeX_Size1', 'KaTeX_Size2', 'KaTeX_Size3', 'KaTeX_Size4', 'KaTeX_AMS', 'KaTeX_Caligraphic', 'bold 10px KaTeX_Main'].map(f => (f.includes(' ') ? f : `10px ${f}`)) : [];
    return Promise.all([...page.fonts, ...math].map(f => document.fonts.load(f).catch(() => {})));
  }

  // The paragraphs among these blocks, broken into lines as TeX does.
  const TEXT = 'p, li, figcaption, .latex-caption, h1, h2, h3, h4, h5, .hatex-title, .hatex-title-notes > div, .a4-notes > *';
  const NOT = '.latex-table, .latex-alg, pre, .hatex-guji, .hatex-vertical, .hatex-cols, .katex, .latex-cell';
  function typeset(blocks, page, between) {
    const all = blocks.flatMap(b => [...(b.matches(TEXT) ? [b] : []), ...b.querySelectorAll(TEXT)])
      .filter(e => !e.closest(NOT) && !e.classList.contains('pg-tex') && [...e.childNodes].some(n => n.nodeType === 3 ? n.data.trim() : INLINE.test(n.nodeName)));
    const bib = [], text = [];
    all.forEach(e => (e.closest('.latex-bib') ? bib : text).push(e));
    Typeset.lines(text, page.tex, between);
    if (bib.length) Typeset.lines(bib, { ...page.tex, tolerance: 9999, emergency: 3 * page.tex.size, french: true });
  }

  // The number of columns that start here (\onecolumn, \twocolumn), or 0.
  const turnOf = (el) => (el.nodeType === 1 && +el.dataset.columns) || 0;

  // ── Undoing a layout ──
  // Takes the pages from number `from` on apart again: what was cut since is
  // whole, and what was stretched is as it was.
  function undo(st, from) {
    const save = st.saves[from] || { tails: 0, glued: 0 };
    st.watch.disconnect();
    for (const { head, tail } of st.tails.splice(save.tails).reverse()) {
      glue(head, tail);
      tail.remove();
      head.normalize();
    }
    for (const { el, side, old, how } of st.glued.splice(save.glued).reverse()) el.style.setProperty('margin-' + side, old, how);
    for (const s of st.sheets.splice(from)) {
      s.querySelectorAll('.a4-top, .a4-col').forEach(el => st.heights.delete(el));
      s.remove();
    }
    st.saves.length = from;
  }
  // A block as it was before it was put on a page. The second part of one
  // that was cut keeps what it has from the first.
  function clean(block) {
    if (block.nodeType !== 1) return;
    const all = (sel, fn) => { if (block.matches(sel)) fn(block); block.querySelectorAll(sel).forEach(fn); };
    all('.pg-top, .pg-bottom', e => { e.classList.remove('pg-top', 'pg-top-last', 'pg-bottom'); e.style.marginTop = ''; });
    all('.hatex-split-before', e => e.classList.remove('hatex-split-before', 'pg-cut'));
    if (block.matches('.hatex-split-after')) return;
    all('[data-a4-w]', e => { e.style.width = ''; e.removeAttribute('data-a4-w'); });
    all('[data-a4-zoom]', e => { e.style.zoom = e.getAttribute('data-a4-zoom'); if (e.nodeName !== 'TABLE') e.style.width = e.style.marginInline = ''; e.removeAttribute('data-a4-zoom'); });
  }
  // The whole flow as it was first rendered.
  function join(st) {
    undo(st, 0);
    st.heights.clear();
    st.fed.clear();
    st.notes.forEach(n => n.home.append(n.el));
    if (st.low) st.low.remove();
    st.flow.append(...st.blocks);
    st.blocks.forEach(clean);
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

  // Fonts may come after the pages were set: a slow connection, or a face used
  // only here and there. The widths measured without them are wrong.
  let measured = 0;
  const loaded = () => [...(document.fonts || [])].filter(f => f.status === 'loaded' && /HaTeX|KaTeX/.test(f.family)).length;
  const late = (box) => { const st = states.get(box); return !!st && st.faces !== undefined && st.faces !== loaded(); };

  // ── Dealing the blocks out ──
  const isFloat = (n) => n.matches(FLOAT) ||
    (n.matches('.hatex-span') && n.children.length > 0 && [...n.children].every(c => c.matches(FLOAT) || !rect(c).height));
  const isSpan = (n) => n.matches('.hatex-span');
  const heightOn = (n) => rect(n).height;

  // A figure in this block changed its size: pages before the one where the
  // block was first looked at stay as they are.
  // false: it is not on a page yet.
  function touched(box, el) {
    const st = states.get(box);
    if (!st) return false;
    if (st.unfinished && st.flow.contains(el) && ![...st.fed.keys()].some(b => b.contains(el))) return false;
    const at = (n) => { for (let e = n; e && e !== st.stack; e = e.parentNode) if (st.fed.has(e)) return st.fed.get(e); return 0; };
    const from = el.matches('.a4-col, .a4-top') ? Math.min(...[...el.children].filter(c => st.fed.has(c)).map(at), st.sheets.indexOf(el.closest('.a4-sheet'))) : at(el);
    st.from = Math.min(st.from === undefined ? Infinity : st.from, Math.max(0, from));
    return true;
  }

  function paginate(box, ms) {
    const began = performance.now(), st = states.get(box);
    if (!st || !st.host.isConnected || !box.clientWidth) return false;
    const { stack, flow, page } = st;
    st.host.style.height = rect(st.host).height + 'px'; // the scroll position stays valid meanwhile
    stack.style.transform = 'none';
    const faces = loaded(), anew = st.faces !== undefined && st.faces !== faces;
    st.faces = faces;
    if (faces !== measured) Typeset.forget();
    measured = faces;

    // Only from the page on that something changed on, if that is known.
    const first = anew || !st.from || !st.saves[st.from] ? 0 : st.from, saved = first ? st.saves[first] : null;
    const on = st.unfinished && first === st.sheets.length; // just going on
    st.from = undefined;
    st.unfinished = false;
    if (saved) { undo(st, first); if (!on) [...saved.rest, ...saved.waiting, ...saved.waitingWide].forEach(clean); } else join(st);
    if (anew) resetLines(st);
    stack.append(flow);
    flow.hidden = false;

    // ── What the page builder knows between two pages ──
    let two = saved ? saved.two : st.two;
    // Only the next page or two is laid out at a time: each cut moves what
    // follows it, and measuring a long paper anew for every column is slow.
    const rest = saved ? [...saved.rest] : [...flow.children];
    const waiting = saved ? [...saved.waiting] : [], waitingWide = saved ? [...saved.waitingWide] : []; // floats on their way to a column, to a page top
    flow.replaceChildren();
    const noteOf = saved ? new Map(saved.noteOf) : new Map(); // the notes still to come, by the id of their reference
    let carried = saved ? [...saved.carried] : [];            // those that found no room in their column
    let number = saved ? saved.number : 0, digits = saved ? saved.digits : 'arabic';
    let turn = saved ? saved.turn : 0;
    const turns = saved ? new Map(saved.turns) : new Map();   // the order in which floats began to wait
    let clear = saved ? saved.clear : false;                  // after \clearpage the waiting floats come first, on pages of their own
    const save = () => {
      st.saves[st.sheets.length] = {
        rest: [...flow.children, ...rest], waiting: [...waiting], waitingWide: [...waitingWide], noteOf: new Map(noteOf), carried: [...carried],
        number, digits, turn, turns: new Map(turns), clear, two, tails: st.tails.length, glued: st.glued.length,
      };
    };
    const textLeft = () => !!flow.firstElementChild || rest.length > 0;
    flow.classList.toggle('two', two);
    if (saved && waiting.length + waitingWide.length) { // these are not laid out again
      flow.append(...waiting, ...waitingWide);
      fitTables([...flow.children]);
      flow.replaceChildren();
    }

    let sheet, room, full;
    const newSheet = () => {
      sheet = make(`a4-sheet${two ? ' two' : ''}`, 'section');
      sheet.innerHTML = '<div class="a4-head"></div><div class="a4-body"><div class="a4-top"></div><div class="a4-cols"></div></div><div class="a4-num"></div>';
      sheet.number = ++number;
      sheet.digits = digits;
      stack.insertBefore(sheet, flow);
      st.sheets.push(sheet);
      full = room = sheet.querySelector('.a4-body').clientHeight;
    };
    // \pagenumbering and \setcounter{page}: of this page and the next ones.
    const renumber = (node) => { sheet.number = number = +node.dataset.page; if (node.dataset.style) digits = node.dataset.style; sheet.digits = digits; node.remove(); };

    // Lays out the next blocks, up to where the number of columns changes.
    const feed = () => {
      const more = [];
      let bottom = flow.lastElementChild ? rect(flow.lastElementChild).bottom : rect(flow).top;
      const goal = rect(flow).top + 1.3 * (full || page.height);
      while (rest.length && (!more.length || bottom < goal)) {
        let n = rest.slice(0, 6).findIndex(turnOf);
        if (n === 0) { if (!flow.firstElementChild) flow.append(rest.shift()); break; }
        if (n < 0) n = 6;
        // A very long block comes in parts, as if it were cut there already.
        for (let k = 0; k < Math.min(n, rest.length); k++) {
          const tail = Cuts.chop(rest[k], 8);
          if (tail) { st.tails.push({ head: rest[k], tail }); rest.splice(k + 1, 0, tail); n = k + 1; }
        }
        const part = rest.splice(0, n);
        flow.append(...part);
        more.push(...part);
        bottom = rect(part[part.length - 1]).bottom;
      }
      const at = Math.max(0, st.sheets.length - 1);
      more.forEach(b => { if (!st.fed.has(b)) st.fed.set(b, at); });
      hangHeadings(more);
      fitTables(more);
      const maths = more.flatMap(b => [...(b.matches('.katex-display') ? [b] : []), ...b.querySelectorAll('.katex-display')]).filter(d => !d.matches('.pg-still'));
      const fresh = maths.filter(d => !st.fitted.has(d));
      if (!st.whole && fresh.length) HaTeX.fitDisplays(fresh);
      // Measured once, before the lines are set: what comes after must not make
      // the browser look into the formulas again.
      let rows = [];
      typeset(more, page, () => { if (page.tex.rows !== undefined) rows = fresh.map(d => [d, Cuts.rowsIn(d)]).filter(([, how]) => how); freeze(maths); });
      const parts = rows.flatMap(([d, how]) => Cuts.divide(d, how));
      [...fresh, ...parts].forEach(d => st.fitted.add(d));
    };

    // The notes, measured in a column of their own.
    const NOTES = measureNotes(st);
    if (!saved) {
      st.notes.forEach(n => n.el.remove()); // out of the title they came with
      st.notes.forEach(n => { if (n.ref) noteOf.set(n.ref, n); });
      // Those of the title, and any that nothing on the pages refers to.
      const held = new Set(rest.flatMap(b => [...b.querySelectorAll('[id*="-fnref"]')]).map(e => e.id));
      carried = st.notes.filter(n => !n.ref || !held.has(n.ref));
    }
    const refsIn = (el) => (noteOf.size ? [...(el.matches('[id*="-fnref"]') ? [el] : []), ...el.querySelectorAll('[id*="-fnref"]')].filter(e => noteOf.has(e.id)) : []);
    const notesIn = (el) => refsIn(el).map(e => noteOf.get(e.id));

    // ── LaTeX's rules for floats ──
    // Figures and tables that wait keep their order among their own kind;
    // rules: [\topfraction, \bottomfraction, \textfraction, \floatpagefraction,
    // \dbltopfraction, topnumber, totalnumber, dbltopnumber, bottomnumber].
    const rules = page.floats || [0.7, 0.3, 0.2, 0.5, 0.7, 2, 3, 2, 1], FPSEP = 8 * 96 / 72.27;
    const inner = (el) => (el.matches(FLOAT) ? el : el.querySelector(FLOAT) || el);
    const placeOf = (el) => { const p = inner(el).dataset.place || 'tbp'; return /[tbpH]/.test(p) ? p : p + 't'; };
    const kindOf = (el) => (/latex-float-(\w+)/.exec(inner(el).className) || [0, 'other'])[1];
    const wait = (list, el) => { turns.set(el, turn++); list.push(el); el.remove(); };
    const overtakes = (el, others) => others.some(o => kindOf(o) === kindOf(el) && !(turns.get(o) > (turns.has(el) ? turns.get(el) : Infinity)));
    const out = (list, got) => got.forEach(el => list.splice(list.indexOf(el), 1));
    // \@tryfcolumn: which of them make a page or a column of floats alone.
    // flush: at a \clearpage and at the end, whatever is left does.
    const alone = (list, others, tall, flush) => {
      const can = (el) => (flush || /p/.test(placeOf(el))) && !overtakes(el, others), h = (el) => Math.min(tall, heightOn(el));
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
    // \@addtonextcol, \@addtodblcol: which go to the top, with text below.
    const onTop = (list, others, tall, fraction, most) => {
      const got = [], failed = new Set();
      let left = fraction * tall;
      for (const el of list) {
        const h = heightOn(el), has = left + (/!/.test(placeOf(el)) ? tall * (1 - fraction) : 0);
        if (failed.has(kindOf(el)) || overtakes(el, others) || !/[th]/.test(placeOf(el)) || got.length >= most || h > has) { failed.add(kindOf(el)); continue; }
        got.push(el);
        left -= h + page.floatGap;
      }
      return got;
    };

    // ── The top of a page ──
    // The wide floats that waited.
    const placeWide = (flush) => {
      if (!waitingWide.length) return;
      const top = sheet.querySelector('.a4-top'), some = waitingWide.slice(0, 16);
      top.append(...some);
      let got = alone(some, waiting, full, flush);
      const only = got.length > 0;
      if (!only) got = onTop(some, waiting, full, rules[4], rules[7]);
      some.forEach(el => { if (!got.includes(el)) el.remove(); });
      out(waitingWide, got);
      if (only) {
        if (got.length === 1 && heightOn(got[0]) > full) shrink(got[0], full / heightOn(got[0]));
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
    // The title of the paper, and one that starts a page further on.
    const placeTitles = () => {
      const head = (el) => (turnOf(el) ? false : el.matches('.latex-break') ? el.dataset.break === 'number' || (!clear && !waiting.length) : st.sheets.length === 1 ? isSpan(el) || !heightOn(el) : isSpan(el) && !isFloat(el) && !clear);
      while (flow.firstElementChild && head(flow.firstElementChild) && !waitingWide.length) {
        const el = flow.firstElementChild;
        if (el.matches('.latex-break')) { if (el.dataset.break === 'number') renumber(el); else el.remove(); if (rest.length) feed(); continue; }
        if (!across(el)) break;
        if (!flow.firstElementChild && rest.length) feed();
      }
    };

    // ── One column ──
    // c: { col, all: its height, room: that without what stands at its foot,
    //   notes, noteRoom, tops, bottoms, here: floats in it,
    //   used: what its top floats take, taken: the blocks chosen from the flow,
    //   noted: the notes these brought, limit: how far down they may reach,
    //   more: the text goes on after this column, open: so does this page }
    const addNote = (c, n) => { c.noteRoom += n.h + (c.notes.length ? 0 : NOTES); c.notes.push(n); };
    const openColumn = (col) => {
      const c = { col, all: room, low: null, notes: [], noteRoom: 0, tops: [], bottoms: [], here: 0, only: false, used: 0, taken: [], noted: 0, limit: 0, open: true, ended: false };
      if (st.low && st.sheets.length === 1 && !col.previousElementSibling) { // the notice of the conference
        const low = c.low = make('a4-notes latex-footnotes a4-low'), { extra } = page.running.low;
        low.append(st.low);
        col.append(low);
        typeset([st.low], page);
        const h = low.offsetHeight;
        low.style.top = c.all + extra - h + 'px';
        c.all -= Math.max(0, h + page.floatText - extra);
        low.remove();
      }
      const left = carried;
      carried = [];
      left.forEach(n => { if (!c.notes.length || c.noteRoom + n.h < full * 0.5) addNote(c, n); else carried.push(n); });
      c.room = c.all - c.noteRoom;
      return c;
    };
    const topped = (c) => c.tops.forEach((t, i) => { t.classList.add('pg-top'); t.classList.toggle('pg-top-last', i === c.tops.length - 1); });
    // The floats that waited for a column.
    const placeWaiting = (c, flush) => {
      const { col } = c, some = waiting.slice(0, 12);
      some.forEach(el => el.classList.add('pg-top'));
      col.append(...some);
      const head = some[0], h = heightOn(head);
      let got = [];
      if (h > c.room && c.room > full * 0.7 && !overtakes(head, waitingWide)) {
        // Longer than the column: a long table goes on in the next one.
        some.slice(1).forEach(el => el.remove());
        const tail = h > c.room / 0.7 && split(head, rect(col).top + c.room, 'open');
        got = [head];
        out(waiting, got);
        if (tail) { cutInTwo(head, tail); turns.set(tail, -1); waiting.unshift(tail); } else shrink(head, c.room / h);
        c.only = true;
      } else {
        got = alone(some, waitingWide, c.room, flush);
        c.only = got.length > 0;
        if (!c.only) got = onTop(some, waitingWide, c.room, rules[0], rules[5]);
        out(waiting, got);
        if (c.only) { col.classList.add('pg-fp'); col.style.height = c.room + 'px'; }
      }
      some.forEach(el => { if (!got.includes(el)) { el.remove(); el.classList.remove('pg-top', 'pg-top-last'); } });
      c.tops.push(...got);
      if (!c.only) topped(c);
    };
    const cutInTwo = (head, tail) => { st.tails.push({ head, tail }); st.fed.set(tail, st.fed.get(head) || 0); };
    const setLimit = (c) => {
      const el = flow.firstElementChild;
      if (el) c.limit = rect(el).top + c.room - c.noted - c.used - (c.used ? px(getComputedStyle(el).marginTop) : 0);
    };
    // What the notes of a block leave of the column: down to where it may
    // reach, and the notes that then belong to this column.
    const withNotes = (c, el) => {
      const got = [];
      let end = c.limit, extra = 0;
      for (const ref of refsIn(el)) {
        const n = noteOf.get(ref.id), at = rect(ref.parentNode && !rect(ref).height ? ref.parentNode : ref), h = n.h + (c.notes.length + got.length ? 0 : NOTES);
        if (at.bottom <= c.limit - extra - h) { extra += h; end = c.limit - extra; got.push(n); } else if (n.h < full * 0.5) {
          // Its line goes to the next column, unless the note is all there is.
          end = Math.min(end, at.top + 2);
          break;
        }
      }
      return { end, got };
    };
    const settle = (c, got) => got.forEach(n => { noteOf.delete(n.ref); addNote(c, n); const h = n.h + (c.notes.length === 1 ? NOTES : 0); c.limit -= h; c.noted += h; });

    // LaTeX's order for a float: here, the top, the foot of this column, the
    // next one.
    const placeFloat = (c, node, own, fits, next) => {
      const h = heightOn(node), place = placeOf(node), bang = /!/.test(place), before = c.taken.filter(heightOn).pop();
      const text = before ? rect(before).bottom - rect(flow.firstElementChild).top : 0, has = c.room - c.noted - c.used - text;
      const free = !overtakes(node, [...waiting, ...waitingWide]) && (bang || c.tops.length + c.bottoms.length + c.here < rules[6]);
      const sum = c.tops.reduce((n, t) => n + heightOn(t) + page.floatGap, 0);
      if (free && /h/i.test(place) && fits && (before || !next)) {
        c.here++;
        c.taken.push(node);
        settle(c, own.got);
      } else if (free && /t/.test(place) && (bang || (c.tops.length < rules[5] && sum + h <= rules[0] * c.room)) && h + (c.tops.length ? page.floatGap : page.floatText) <= has && !c.bottoms.some(b => kindOf(b) === kindOf(node))) {
        settle(c, own.got);
        c.tops.push(node);
        c.col.append(node);
        topped(c);
        c.used = c.col.offsetHeight;
        if (next) setLimit(c);
      } else if (free && /b/.test(place) && (bang || (c.bottoms.length < rules[8] && h <= rules[1] * c.room)) && h + page.floatText <= has) {
        settle(c, own.got);
        c.bottoms.push(node);
        node.remove();
        c.room -= h + (c.bottoms.length > 1 ? page.floatGap : page.floatText);
        if (next) setLimit(c);
      } else {
        wait(waiting, node);
        if (next) setLimit(c);
      }
    };

    // The page builder: of the lines near the end, the one that needs the least
    // stretching or shrinking of the white space above it, or none of this
    // block. Returns { cut }: 'before' for none, null for all of it.
    const bestEnd = (c, node, own) => {
      const text = c.taken.filter(t => !c.tops.includes(t) && !c.bottoms.includes(t)), top = rect(node).top, bottom = rect(node).bottom;
      const above = glueIn([...text, node], page).filter(g => g.el !== node.nextElementSibling && rect(g.el).top <= own.end), topped_ = c.tops.length || c.used;
      const S = above.reduce((s, g) => s + g.st, 0) + (topped_ ? 2.7 : 0) + (c.notes.length ? 5.3 : 0), K = above.reduce((s, g) => s + g.sh, 0) + (topped_ ? 5.3 : 0) + (c.notes.length ? 2.7 : 0);
      const bad = (y) => (y <= own.end + 0.5 ? badness(own.end - y, S) : y - own.end > K ? Infinity : badness(y - own.end, K));
      const hi = own.end + (own.got.length === refsIn(node).length ? K : 0), found = Cuts.near(node, hi, page.tex.lineHeight, page.tex).filter(x => x.y > top + 4 && x.cost < 10000);
      if (bottom <= hi) found.unshift({ cut: null, y: bottom, cost: 0 });
      const last = text.filter(heightOn).pop();
      if (last && !last.matches(HEADING)) found.push({ cut: 'before', y: rect(last).bottom, cost: node.matches(HEADING) ? -300 : 0 });
      let best = null;
      for (const x of found) { x.total = bad(x.y) + x.cost; if (!best || x.total < best.total) best = x; }
      return best && best.total < Infinity ? best : { cut: 'before' };
    };
    // A block that goes past the end of the column: cut, moved on, or, if it
    // is longer than a page, made to fit.
    const endInside = (c, node, own) => {
      const { top, height } = rect(node), notesOf = () => settle(c, notesIn(node));
      const empty = !c.taken.some(t => heightOn(t) && !t.matches(HEADING)) && !c.used; // headings alone don't fill a column
      // A long table is cut between rows; a short one is moved.
      const whole = node.matches(FLOAT) || (node.matches('.latex-table-wrap, .latex-center') && height < full * 0.6);
      let tail = null;
      if (!whole && !node.matches('.hatex-span')) {
        const best = bestEnd(c, node, own);
        if (!best.cut) { settle(c, own.got); c.taken.push(node); return; }
        if (best.cut !== 'before') tail = split(node, own.end, true, best.cut);
      }
      // Nothing fits under a wide figure: leave the rest of this sheet.
      if (!tail && empty && c.all < full * 0.7) return;
      // Longer than a page: a listing or a table goes on over the next.
      if (!tail && empty) tail = split(node, own.end > top + 15 ? own.end : c.limit, isFloat(node) ? 'open' : true);
      // One formula or picture in it is longer than the page: only that shrinks.
      if (!tail && empty && !isFloat(node)) {
        const big = (Cuts.findCut(node, c.limit, true) || {}).node, b = big && big !== node && big.nodeType === 1 && rect(big);
        if (b && b.bottom > c.limit && b.height > full * 0.5) {
          shrink(big, (c.limit - b.top) / b.height);
          tail = rect(node).bottom > c.limit && split(node, c.limit, true);
          if (!tail) { c.taken.push(node); notesOf(); return; }
        }
      }
      if (tail) cutInTwo(node, tail);
      else if (empty) shrink(node, (c.limit - top) / height);
      else return;
      c.taken.push(node);
      notesOf();
    };
    // \newpage ends the column, \clearpage the page, unless that is empty.
    // Returns true if the column ends here.
    const atBreak = (c, node) => {
      if (node.dataset.break === 'number') { renumber(node); return false; }
      const whole = node.dataset.break === 'page', text = c.taken.some(heightOn), turns = turnOf(node);
      if (!turns) node.remove();
      if (turns || (whole && (text || c.used || c.col.previousElementSibling || sheet.querySelector('.a4-top').offsetHeight))) { clear = true; c.open = false; return true; }
      if (!whole && text) { c.ended = true; return true; }
      return false;
    };

    // Takes blocks from the flow until the column is full. What is left over
    // stays in the flow.
    const takeText = (c) => {
      let node = flow.firstElementChild;
      if (node) setLimit(c);
      while (node) {
        if (!node.nextElementSibling && rest.length) feed();
        const next = node.nextElementSibling;
        if (node.matches('.latex-break')) {
          if (atBreak(c, node)) break;
        } else {
          const r = rect(node), float = isFloat(node) && !/H/.test(placeOf(node)) && !node.matches('.latex-wrap');
          const own = withNotes(c, node), fits = r.height === 0 || r.bottom <= own.end ||
            (r.bottom <= own.end + 6 && node.nodeName === 'P' && !Cuts.findCut(node, own.end, true)); // its last line fits, only the line's leading does not
          if (two && isSpan(node)) {
            if (!float) { c.open = false; break; }
            wait(waitingWide, node);
          } else if (float && r.height) placeFloat(c, node, own, fits, next);
          else if (fits) { settle(c, own.got); c.taken.push(node); } else { endInside(c, node, own); break; }
        }
        if (next && !c.taken.length) setLimit(c); // what was first is gone
        node = next;
      }
      // The text ends here, or its columns do.
      if (!node && rest.length && turnOf(rest[0])) { clear = true; c.open = false; }
      c.more = !!node || rest.length > 0;
    };

    // Puts everything in its place: the text, the floats at the foot, the notes.
    const closeColumn = (c) => {
      const { col, tops, bottoms } = c, text = c.taken.filter(t => !tops.includes(t) && !bottoms.includes(t));
      if (c.more && c.open && !c.ended) { // a heading does not end a column
        let k = text.length;
        while (k > 0 && (text[k - 1].matches(HEADING) || !heightOn(text[k - 1]))) k--;
        if (k > 0 || c.used || tops.length) text.length = k;
      }
      bottoms.forEach(b => b.classList.add('pg-bottom'));
      col.append(...text);
      let base = c.all;
      if (c.notes.length) {
        const foot = make('a4-notes latex-footnotes');
        foot.append(...c.notes.map(n => n.el));
        col.append(foot);
        foot.style.top = Math.max(0, base -= foot.offsetHeight) + 'px';
        base -= 12;
      }
      if (bottoms.length) {
        col.append(...bottoms);
        const push = base - col.offsetHeight;
        if (push > 0) bottoms[0].style.setProperty('margin-top', px(getComputedStyle(bottoms[0]).marginTop) + push + 'px', 'important');
      } else flush(c, text, base);
      if (c.low) col.append(c.low);
    };
    // \flushbottom: the white space gives until the last line stands at the
    // foot. A column that ends with the text, or at a \clearpage, stays.
    const flush = (c, text, base) => {
      const last = text[text.length - 1];
      if (!last || !heightOn(last)) return;
      const gap = base - (rect(last).bottom - rect(c.col).top), glue = glueIn(text, page), more = (c.more || flow.firstElementChild) && c.open && !c.ended;
      if (c.tops.length) glue.push({ el: c.tops[c.tops.length - 1], side: 'bottom', st: 2 * 1.33, sh: 4 * 1.33 });
      if (!(gap < -0.3 || (more && page.tex.flush && gap > 0.3))) return;
      const give = (g) => (gap > 0 ? g.st : g.sh), sum = glue.reduce((s, g) => s + give(g), 0), ratio = sum > 0 ? Math.max(gap / sum, -1) : 0;
      if (!ratio) return;
      const set = glue.filter(g => g.el && give(g)).map(g => {
        const prop = 'margin-' + g.side;
        st.glued.push({ el: g.el, side: g.side, old: g.el.style.getPropertyValue(prop), how: g.el.style.getPropertyPriority(prop) });
        return [g.el, prop, px(getComputedStyle(g.el)[g.side === 'top' ? 'marginTop' : 'marginBottom']) + ratio * give(g)];
      });
      for (const [el, prop, by] of set) el.style.setProperty(prop, by.toFixed(2) + 'px', 'important');
    };
    // Fills one column. Returns false when the rest of the page stays empty.
    const fill = (col, floatsOnly) => {
      feed();
      const c = openColumn(col);
      if (waiting.length) placeWaiting(c, floatsOnly || !textLeft());
      c.used = col.offsetHeight;
      if (floatsOnly || c.only) c.more = textLeft();
      else takeText(c);
      closeColumn(c);
      return c.open;
    };

    // ── Page after page ──
    let last = -1;
    while (textLeft() || waiting.length || waitingWide.length || carried.length) {
      save();
      if (ms && st.sheets.length > first && performance.now() - began > ms) { st.unfinished = true; break; }
      const left = carried.length * 1e-3 + rest.length + flow.childElementCount + waiting.length + waitingWide.length + st.tails.length * 1e4;
      newSheet();
      if (left === last || st.sheets.length > 1500) { // cannot happen; but never loop, and never lose anything
        sheet.querySelector('.a4-top').append(...waitingWide.splice(0), ...waiting.splice(0), ...flow.children, ...rest.splice(0));
        break;
      }
      last = left;
      feed();
      const front = () => flow.firstElementChild, waits = waiting.length + waitingWide.length > 0;
      const floats = waits && (clear || !!(front() && turnOf(front())));
      clear = floats;
      // A break at the start of a page ends nothing; \onecolumn sets this one.
      while (!waits && front() && front().matches('.latex-break')) {
        const el = front(), turns = turnOf(el);
        if (el.dataset.break === 'number') renumber(el); else el.remove();
        if (turns) { two = turns === 2; for (const e of [sheet, flow]) e.classList.toggle('two', two); }
        if (rest.length) feed();
      }
      if (!textLeft() && !waits && !carried.length && st.sheets.length > 1) { st.sheets.pop().remove(); break; }
      placeWide(floats || !textLeft());
      if (two) placeTitles();
      sheet.querySelectorAll('.a4-top [id*="-fnref"]').forEach(e => { const n = noteOf.get(e.id); if (n) { carried.push(n); noteOf.delete(e.id); } });
      if (room < 60) continue;
      const cols = sheet.querySelector('.a4-cols');
      for (let k = 0, open = true; k < (two ? 2 : 1); k++) {
        const col = make('a4-col');
        cols.append(col);
        if (open) open = fill(col, floats);
      }
    }
    if (!st.sheets.length) newSheet();
    flow.hidden = true;
    if (st.unfinished) { flow.append(...waiting, ...waitingWide, ...rest); st.from = st.sheets.length; }
    print(st);
    settleSheets(st, first, full);
    box.setAttribute('data-hatex-pages', ''); // HaTeX.layout leaves them alone
    fit(box);
    st.heights.forEach((h, el) => st.watch.observe(el));
    return true;
  }

  // Once measured, a formula keeps its size and the browser leaves out what is
  // in it: a proof with a hundred of them moves on from page to page, and
  // would be laid out again on each. `thaw` shows them.
  function freeze(maths) {
    maths.map(d => { const cs = getComputedStyle(d); return [d, `${cs.width} ${cs.height}`]; })
      .forEach(([d, size]) => { d.classList.add('pg-still'); d.style.containIntrinsicSize = size; d.style.contentVisibility = 'hidden'; });
  }
  function thaw(root) {
    root.querySelectorAll('.pg-still').forEach(d => { d.classList.remove('pg-still'); d.style.containIntrinsicSize = d.style.contentVisibility = ''; });
  }
  // Fonts have come: every line is set again.
  function resetLines(st) {
    thaw(st.flow);
    Cuts.unrow(st.flow);
    st.fitted = new WeakSet();
    for (const part of [st.flow, ...st.notes.map(n => n.el), ...(st.low ? [st.low] : [])]) {
      for (const e of [part, ...part.querySelectorAll('.pg-tex')]) if (e.classList.contains('pg-tex')) { Typeset.clear(e); delete e.dataset.wide; }
      part.querySelectorAll(HEADING).forEach(h => { if (h.firstElementChild?.matches('.latex-secnum')) h.style.paddingLeft = h.style.textIndent = ''; });
    }
  }
  // The lines of a numbered heading hang behind its number.
  function hangHeadings(blocks) {
    blocks.filter(b => b.matches(HEADING) && b.firstElementChild?.matches('.latex-secnum') && !b.style.textIndent && getComputedStyle(b).textAlign !== 'center')
      .map(b => [b, rect(b.firstElementChild).width + px(getComputedStyle(b.firstElementChild).marginRight)])
      .forEach(([b, w]) => { b.style.paddingLeft = w + 'px'; b.style.textIndent = -w + 'px'; });
  }
  function fitTables(blocks) {
    const all = (sel) => blocks.flatMap(b => [...(b.matches(sel) ? [b] : []), ...b.querySelectorAll(sel)]);
    // Paper has no scrollbars: a table wider than its column is scaled.
    all('.latex-table-wrap').filter(t => !t.closest('.latex-fit') && t.firstElementChild)
      .map(t => [t.firstElementChild, t.clientWidth / t.scrollWidth]).filter(([, z]) => z > 0 && z < 0.995)
      .forEach(([t, z]) => zoom(t, Math.max(0.3, z - 0.004)));
    // \resizebox and \scalebox make a table larger as well as smaller.
    all('.latex-fit').filter(f => f.firstElementChild).map(f => {
      const inner = f.firstElementChild, table = inner.querySelector('table');
      inner.style.zoom = '';
      const has = f.clientWidth, need = table && !(f.scrollWidth > has + 1) ? rect(table).width / rect(f).width * has : f.scrollWidth;
      const z = f.dataset.scale ? Math.min(+f.dataset.scale, has / need) : f.dataset.width && table ? +f.dataset.width * has / need : Math.min(1, has / need);
      return [inner, Math.max(0.25, Math.min(4, z)) - 0.003];
    }).filter(([, z]) => Math.abs(z - 1) > 0.005).forEach(([t, z]) => { t.style.zoom = z.toFixed(3); });
  }
  // Sets the notes and measures them, once. Returns what the line above them
  // and the white around it take.
  function measureNotes(st) {
    if (!st.notes.length) return 0;
    if (st.noteSpace && st.notes.every(n => n.faces === st.faces)) return st.noteSpace;
    for (const wide of [false, true]) {
      const some = st.notes.filter(n => n.wide === wide);
      if (!some.length) continue;
      const list = make('a4-notes latex-footnotes'), col = make('a4-col');
      list.style.position = 'static';
      if (wide) col.style.width = 'var(--a4-tw)';
      list.append(...some.map(n => n.el));
      col.append(list);
      st.stack.append(col);
      typeset(some.map(n => n.el), st.page);
      st.noteSpace = rect(some[0].el).top - rect(col).top + 12;
      some.forEach(n => { n.h = heightOn(n.el); n.faces = st.faces; });
      col.remove();
    }
    return st.noteSpace;
  }
  // Remembers how tall everything is, to notice when something changes.
  function settleSheets(st, from, full) {
    const size = (s) => [...s.querySelectorAll('.a4-top, .a4-col')].map(el => [el, el.offsetHeight]);
    st.sheets.slice(from).map(s => [s, size(s)]).forEach(([s, all]) => {
      let top = 0, most = 0;
      for (const [el, h] of all) {
        st.heights.set(el, h);
        if (el.classList.contains('a4-top')) top = h; else most = Math.max(most, h);
      }
      // Something that could neither be cut nor made small enough: rather a
      // longer sheet than lost lines. (A few pixels go into the margin.)
      if (top + most > full + 28) s.querySelector('.a4-body').style.height = top + most + 'px';
      thaw(s);
      // Out of view a page is not laid out at all, unless a drawing on it may
      // still change its size.
      s.classList.toggle('a4-far', !st.whole);
    });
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

  const unfinished = (box) => !!(states.get(box) || {}).unfinished;
  const api = { fonts, late, prepare, paginate, unfinished, touched, fit, sheets, page, leave, onchange: null };
  return api;
})();
