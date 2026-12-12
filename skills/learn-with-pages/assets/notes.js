/* 学习页：持久化笔记 / 批注层
   - 选中正文 → 加笔记 → KaTeX 编辑与实时预览
   - 保存后文字淡黄高亮，右侧卡片预览，红线连接
   - localStorage 持久化，导出 Markdown
*/
(function () {
  'use strict';

  var page = document.querySelector('.page');
  if (!page) return;

  var KEY = 'mg-notes-v1';
  var BLOCK_SEL = 'p,li,h2,h3,h4,figcaption,td,th,dd,dt,caption,pre';
  var layer = document.getElementById('notes-layer');
  var cardsEl = document.getElementById('notes-cards');
  var linesSvg = document.getElementById('note-lines');
  var bubble = document.getElementById('note-bubble');
  var toggle = document.getElementById('notes-toggle');
  var countEl = document.getElementById('notes-count');
  var headCount = document.getElementById('notes-head-count');
  var body = document.body;
  var EMBED = document.getElementById('notes-data');  // 只读批注版携带的 JSON
  var readOnly = false;
  // 在 KaTeX 渲染、批注写入 DOM 之前留一份原始源码，导出时直接用它
  var SOURCE = '<!doctype html>\n' + document.documentElement.outerHTML;

  var notes = [];
  var blocks = [];
  var blockByBid = {};
  var blockIndex = {};
  var marks = {};
  var cards = {};
  var pendingRange = null;
  var draft = null;
  var activeId = null;
  var drawerOpen = false;
  var layoutQueued = false;

  function uid() {
    return 'n' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
  }
  function $all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  /* ---------------- 1. 块索引与可见文本映射 ---------------- */

  function indexBlocks() {
    blocks = $all(BLOCK_SEL, page);
    blockByBid = {};
    blockIndex = {};
    blocks.forEach(function (el, i) {
      if (!el.dataset.bid) el.dataset.bid = 'b' + i;
      blockByBid[el.dataset.bid] = el;
      blockIndex[el.dataset.bid] = i;
    });
  }

  function isHiddenMath(node) {
    var el = node.parentElement;
    return !!(el && el.closest && el.closest('.katex-mathml'));
  }

  function textNodesIn(root) {
    var out = [], w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var n;
    while ((n = w.nextNode())) if (!isHiddenMath(n)) out.push(n);
    return out;
  }

  function blockText(block) {
    return textNodesIn(block).map(function (n) { return n.nodeValue; }).join('');
  }

  function offsetOf(block, node, off) {
    var nodes = textNodesIn(block), pos = 0, i;
    if (node.nodeType === 3) {
      for (i = 0; i < nodes.length; i++) {
        if (nodes[i] === node) return pos + Math.min(off, nodes[i].nodeValue.length);
        pos += nodes[i].nodeValue.length;
      }
      return pos;
    }
    var start = document.createRange();
    start.setStart(node, off);
    start.collapse(true);
    for (i = 0; i < nodes.length; i++) {
      var tr = document.createRange();
      tr.selectNodeContents(nodes[i]);
      if (tr.compareBoundaryPoints(Range.END_TO_START, start) <= 0) {
        pos += nodes[i].nodeValue.length;
      } else break;
    }
    return pos;
  }

  function positionAt(block, off) {
    var nodes = textNodesIn(block), pos = 0, i;
    for (i = 0; i < nodes.length; i++) {
      var len = nodes[i].nodeValue.length;
      if (off <= pos + len) return { node: nodes[i], offset: Math.max(0, off - pos) };
      pos += len;
    }
    if (!nodes.length) return null;
    var last = nodes[nodes.length - 1];
    return { node: last, offset: last.nodeValue.length };
  }

  /* ---------------- 2. 选区 → 分段锚点 ---------------- */

  function segmentsFromRange(range) {
    var map = {}, order = [];
    var root = range.commonAncestorContainer;
    if (root.nodeType === 3) root = root.parentNode;
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var n;
    while ((n = walker.nextNode())) {
      if (isHiddenMath(n) || !n.nodeValue) continue;
      if (!range.intersectsNode(n)) continue;
      var s = range.startContainer === n ? range.startOffset : 0;
      var e = range.endContainer === n ? range.endOffset : n.nodeValue.length;
      if (s >= e) continue;
      var block = n.parentElement && n.parentElement.closest ? n.parentElement.closest(BLOCK_SEL) : null;
      if (!block || !page.contains(block)) continue;
      var bid = block.dataset.bid;
      if (bid === undefined) continue;
      var so = offsetOf(block, n, s);
      var eo = offsetOf(block, n, e);
      if (!map[bid]) {
        map[bid] = { bid: bid, so: so, eo: eo, text: blockText(block).slice(so, eo) };
        order.push(bid);
      } else {
        map[bid].so = Math.min(map[bid].so, so);
        map[bid].eo = Math.max(map[bid].eo, eo);
      }
    }
    return order.map(function (b) { return map[b]; });
  }

  function wrapRange(range, id) {
    var root = range.commonAncestorContainer;
    if (root.nodeType === 3) root = root.parentNode;
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var targets = [], n;
    while ((n = walker.nextNode())) {
      if (isHiddenMath(n) || !n.nodeValue) continue;
      if (!range.intersectsNode(n)) continue;
      var s = range.startContainer === n ? range.startOffset : 0;
      var e = range.endContainer === n ? range.endOffset : n.nodeValue.length;
      if (s < e) targets.push({ node: n, s: s, e: e });
    }
    var created = [];
    targets.forEach(function (t) {
      var r = document.createRange();
      r.setStart(t.node, t.s);
      r.setEnd(t.node, t.e);
      if (r.collapsed) return;
      var mark = document.createElement('mark');
      mark.className = 'note-hl';
      mark.setAttribute('data-note', id);
      try {
        r.surroundContents(mark);
        created.push(mark);
      } catch (err) { /* 跨元素边界时跳过 */ }
    });
    marks[id] = (marks[id] || []).concat(created);
    return created;
  }

  function wrapSegments(segs, id) {
    segs.forEach(function (seg) {
      var block = blockByBid[seg.bid];
      if (!block) return;
      var p1 = positionAt(block, seg.so);
      var p2 = positionAt(block, seg.eo);
      if (!p1 || !p2) return;
      var r = document.createRange();
      try {
        r.setStart(p1.node, p1.offset);
        r.setEnd(p2.node, p2.offset);
        wrapRange(r, id);
      } catch (err) {}
    });
  }

  function removeMarks(id) {
    (marks[id] || []).forEach(function (m) {
      var parent = m.parentNode;
      if (!parent) return;
      while (m.firstChild) parent.insertBefore(m.firstChild, m);
      parent.removeChild(m);
      parent.normalize();
    });
    delete marks[id];
  }

  /* ---------------- 3. 笔记内容的轻量渲染 ---------------- */

  function noteHTML(text) {
    var esc = String(text).replace(/<(?=[a-zA-Z\/!])/g, '&lt;');
    var html = esc
      .replace(/`([^`\n]+)`/g, '<code>$1</code>')
      .replace(/\*\*([^*\n]+)\*\*/g, '<strong>$1</strong>')
      .replace(/(^|[\s（(])\*([^*\n]+)\*/g, '$1<em>$2</em>');
    var parts = html.split(/\n{2,}/);
    if (!String(text).trim()) return '';
    return parts.map(function (p) {
      return '<p>' + p.replace(/\n/g, '<br>') + '</p>';
    }).join('');
  }

  function renderInto(el, text) {
    el.innerHTML = noteHTML(text);
    if (typeof renderMathInElement !== 'function') return;
    try {
      renderMathInElement(el, {
        delimiters: [
          { left: '$$', right: '$$', display: true },
          { left: '\\[', right: '\\]', display: true },
          { left: '$', right: '$', display: false },
          { left: '\\(', right: '\\)', display: false }
        ],
        throwOnError: false,
        strict: false,
        trust: true,
        macros: window.MG_KATEX_MACROS || {}
      });
    } catch (err) {}
  }

  /* ---------------- 4. 卡片 ---------------- */

  function sortedNotes() {
    return notes.slice().sort(function (a, b) {
      var sa = a.segs[0], sb = b.segs[0];
      var ia = blockIndex[sa.bid] === undefined ? 1e9 : blockIndex[sa.bid];
      var ib = blockIndex[sb.bid] === undefined ? 1e9 : blockIndex[sb.bid];
      if (ia !== ib) return ia - ib;
      return sa.so - sb.so;
    });
  }

  function makeCard(note) {
    if (readOnly) return makeCardRO(note);
    var card = document.createElement('article');
    card.className = 'note-card';
    card.setAttribute('data-id', note.id);
    card.innerHTML =
      '<header class="nc-head">' +
        '<span class="nc-num"></span>' +
        '<span class="nc-time"></span>' +
        '<span class="nc-actions"></span>' +
      '</header>' +
      '<div class="nc-body"></div>' +
      '<div class="nc-edit" hidden>' +
        '<textarea spellcheck="false" placeholder="写笔记：支持 $x^2$ 行内公式、$$…$$ 行间公式、**粗体**、`代码`。"></textarea>' +
        '<div class="nc-prev"></div>' +
        '<div class="nc-btns">' +
          '<button type="button" class="primary nc-save">保存</button>' +
          '<button type="button" class="nc-cancel">取消</button>' +
          '<span class="nc-hint">⌘/Ctrl + ↵</span>' +
        '</div>' +
      '</div>';

    card.querySelector('.nc-save').addEventListener('click', function () { saveNote(note.id); });
    card.querySelector('.nc-cancel').addEventListener('click', function () { cancelEdit(note.id); });
    card.querySelector('textarea').addEventListener('input', function (e) {
      var prev = card.querySelector('.nc-prev');
      clearTimeout(card._t);
      card._t = setTimeout(function () { renderInto(prev, e.target.value); }, 140);
    });
    card.querySelector('textarea').addEventListener('keydown', function (e) {
      if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') { e.preventDefault(); commit(note.id); }
      if (e.key === 'Escape') { e.preventDefault(); cancelEdit(note.id); }
    });
    card.addEventListener('mouseenter', function () { setActive(note.id, false); });
    card.addEventListener('click', function (e) {
      if (e.target.closest('button') || e.target.closest('textarea')) return;
      edit(note.id);
    });
    cardsEl.appendChild(card);
    cards[note.id] = card;
    return card;
  }

  function setCardView(note, index) {
    if (readOnly) { setCardViewRO(note, index); return; }
    var card = cards[note.id];
    if (!card) return;
    card.querySelector('.nc-num').textContent = '笔记 ' + (index + 1);
    var t = new Date(note.ts);
    card.querySelector('.nc-time').textContent =
      (t.getMonth() + 1) + '月' + t.getDate() + '日' + (note.lost ? ' · 原文位置已变化' : '');
    var bodyEl = card.querySelector('.nc-body');
    renderInto(bodyEl, note.body || '');
    var acts = card.querySelector('.nc-actions');
    acts.innerHTML = '<button type="button" data-act="edit">编辑</button>' +
                     '<button type="button" data-act="del">删除</button>';
    acts.querySelector('[data-act="edit"]').addEventListener('click', function (e) {
      e.stopPropagation(); edit(note.id);
    });
    acts.querySelector('[data-act="del"]').addEventListener('click', function (e) {
      e.stopPropagation(); del(note.id);
    });
    card.classList.remove('editing');
    card.querySelector('.nc-edit').hidden = true;
    bodyEl.hidden = false;
  }

  function edit(id) {
    var note = notes.filter(function (n) { return n.id === id; })[0];
    var card = cards[id];
    if (!note || !card) return;
    setActive(id, true);
    card.classList.add('editing');
    card.querySelector('.nc-body').hidden = true;
    var box = card.querySelector('.nc-edit');
    box.hidden = false;
    var ta = box.querySelector('textarea');
    ta.value = note.body || '';
    renderInto(box.querySelector('.nc-prev'), ta.value);
    ta.focus({ preventScroll: true });
    ta.setSelectionRange(ta.value.length, ta.value.length);
    setTimeout(layout, 0);
  }

  function cancelEdit(id) {
    var card = cards[id];
    if (!card) return;
    card.classList.remove('editing');
    card.querySelector('.nc-edit').hidden = true;
    card.querySelector('.nc-body').hidden = false;
    setTimeout(layout, 0);
  }

  function saveNote(id) {
    if (draft && draft.id === id) commitDraft();
    else commit(id);
  }

  function commit(id) {
    var note = notes.filter(function (n) { return n.id === id; })[0];
    var card = cards[id];
    if (!note || !card) return;
    var val = card.querySelector('textarea').value.trim();
    if (!val) { del(id); return; }
    note.body = val;
    note.ts = Date.now();
    save();
    card.classList.remove('editing');
    card.querySelector('.nc-edit').hidden = true;
    refresh();
  }

  function del(id) {
    if (!window.confirm('删除这条笔记？')) return;
    var idx = -1;
    notes.forEach(function (n, i) { if (n.id === id) idx = i; });
    if (idx < 0) return;
    notes.splice(idx, 1);
    removeMarks(id);
    if (cards[id]) { cards[id].remove(); delete cards[id]; }
    activeId = null;
    save();
    refresh();
  }

  /* ---------------- 5. 新建笔记 ---------------- */

  function hideBubble() {
    bubble.hidden = true;
  }

  function onSelection() {
    var sel = window.getSelection();
    if (!sel || sel.rangeCount === 0 || sel.isCollapsed) { hideBubble(); return; }
    var range = sel.getRangeAt(0);
    if (!page.contains(range.commonAncestorContainer)) { hideBubble(); return; }
    if (range.toString().trim().length < 1) { hideBubble(); return; }
    var rects = range.getClientRects();
    if (!rects.length) { hideBubble(); return; }
    var r = rects[rects.length - 1];
    pendingRange = range.cloneRange();
    bubble.hidden = false;
    var below = r.top < 54;
    bubble.classList.toggle('below', below);
    bubble.style.left = Math.round(r.left + r.width / 2) + 'px';
    bubble.style.top = Math.round(below ? r.bottom + 10 : r.top - 9) + 'px';
  }

  function startDraft() {
    if (!pendingRange) return;
    var segs = segmentsFromRange(pendingRange);
    hideBubble();
    if (!segs.length) return;
    var id = uid();
    var rect = pendingRange.getBoundingClientRect();
    wrapSegments(segs, id);
    try { window.getSelection().removeAllRanges(); } catch (e) {}

    // 临时高亮参与排版；保存前不写入 notes
    var note = {
      id: id, body: '', ts: Date.now(), segs: segs,
      text: segs.map(function (s) { return s.text; }).join(''),
      draft: true, y: rect.top + window.scrollY
    };
    draft = note;
    var card = makeCard(note);
    cards[id] = card;
    card.classList.add('editing');
    card.querySelector('.nc-body').hidden = true;
    card.querySelector('.nc-edit').hidden = false;
    card.querySelector('.nc-num').textContent = '新笔记';
    card.querySelector('.nc-time').textContent = '';
    card.querySelector('.nc-actions').innerHTML = '';
    refresh();
    var ta = card.querySelector('textarea');
    ta.focus({ preventScroll: true });
    setTimeout(layout, 0);
  }

  function commitDraft() {
    if (!draft) return;
    var card = cards[draft.id];
    if (!card) { draft = null; return; }
    var val = card.querySelector('textarea').value.trim();
    if (!val) { cancelDraft(); return; }
    draft.body = val;
    draft.ts = Date.now();
    delete draft.draft;
    delete draft.y;
    notes.push(draft);
    draft = null;
    save();
    card.classList.remove('editing');
    card.querySelector('.nc-edit').hidden = true;
    card.querySelector('.nc-body').hidden = false;
    refresh();
  }

  function cancelDraft() {
    if (!draft) return;
    var id = draft.id;
    removeMarks(id);
    if (cards[id]) { cards[id].remove(); delete cards[id]; }
    draft = null;
    refresh();
  }

  /* ---------------- 6. 排版：卡片位置与红线 ---------------- */

  function firstVisibleMark(id) {
    var list = marks[id] || [];
    for (var i = 0; i < list.length; i++) {
      var r = list[i].getBoundingClientRect();
      if (r.width > 0 || r.height > 0) return list[i];
    }
    return null;
  }

  function layout() {
    if (layoutQueued) return;
    layoutQueued = true;
    requestAnimationFrame(function () {
      layoutQueued = false;
      doLayout();
    });
  }

  function doLayout() {
    var wide = window.innerWidth >= 1280;
    var d = draft;
    var all = notes.slice();
    if (d) all = all.concat([d]);

    if (!wide) {
      if (layer) {
        layer.classList.toggle('drawer', drawerOpen);
        layer.hidden = !drawerOpen;
      }
      drawLines();
      return;
    }
    layer.hidden = false;
    layer.classList.remove('drawer');

    var pageRect = page.getBoundingClientRect();
    var x = pageRect.right + window.scrollX + 18;
    var avail = window.innerWidth - pageRect.right - 24;
    var w = Math.max(220, Math.min(300, avail));
    var order = all.slice().sort(function (a, b) {
      var ya = a.y !== undefined ? a.y : anchorTop(a);
      var yb = b.y !== undefined ? b.y : anchorTop(b);
      return ya - yb;
    });
    var next = -1e9;
    order.forEach(function (note) {
      var card = cards[note.id];
      if (!card) return;
      var top = note.y !== undefined ? note.y : anchorTop(note);
      if (top < 0) top = next + 12;
      top = Math.max(top - 6, next + 10);
      card.style.left = x + 'px';
      card.style.top = top + 'px';
      card.style.width = w + 'px';
      next = top + card.offsetHeight;
      card.style.visibility = '';
    });
    drawLines();
  }

  function anchorTop(note) {
    var m = firstVisibleMark(note.id);
    if (!m) return -1;
    return m.getBoundingClientRect().top + window.scrollY;
  }

  function drawLines() {
    if (!linesSvg) return;
    if (window.innerWidth < 1280 || layer.classList.contains('drawer')) {
      linesSvg.innerHTML = '';
      return;
    }
    var W = Math.max(document.documentElement.scrollWidth, window.innerWidth);
    var H = Math.max(document.documentElement.scrollHeight, window.innerHeight);
    linesSvg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    linesSvg.setAttribute('width', W);
    linesSvg.setAttribute('height', H);

    var all = notes.slice();
    if (draft) all.push(draft);
    var out = [];
    all.forEach(function (note) {
      var m = firstVisibleMark(note.id);
      var card = cards[note.id];
      if (!m || !card) return;
      var rects = m.getClientRects();
      var a = rects.length ? rects[rects.length - 1] : m.getBoundingClientRect();
      var b = card.getBoundingClientRect();
      if (!a.width && !a.height) return;
      var x1 = a.right + window.scrollX + 3;
      var y1 = a.bottom + window.scrollY + 4;
      var x2 = b.left + window.scrollX - 3;
      var y2 = b.top + window.scrollY + 15;
      if (x2 <= x1 + 6) return;
      var mx = x1 + Math.max(18, (x2 - x1) * 0.45);
      var cls = (note.id === activeId) ? ' class="active"' : '';
      out.push('<path' + cls + ' d="M' + x1.toFixed(1) + ',' + y1.toFixed(1) +
        ' C' + mx.toFixed(1) + ',' + y1.toFixed(1) + ' ' + mx.toFixed(1) + ',' + y2.toFixed(1) +
        ' ' + x2.toFixed(1) + ',' + y2.toFixed(1) + '"/>');
      out.push('<circle cx="' + x1.toFixed(1) + '" cy="' + y1.toFixed(1) + '" r="2.6"/>');
    });
    linesSvg.innerHTML = out.join('');
  }

  /* ---------------- 7. 激活与跳转 ---------------- */

  function setActive(id, scroll) {
    activeId = id;
    Object.keys(marks).forEach(function (k) {
      (marks[k] || []).forEach(function (m) { m.classList.toggle('active', k === id); });
    });
    Object.keys(cards).forEach(function (k) {
      cards[k].classList.toggle('active', k === id);
    });
    drawLines();
    if (scroll) {
      var card = cards[id];
      if (card) {
        var r = card.getBoundingClientRect();
        if (r.top < 60 || r.bottom > window.innerHeight - 20) {
          window.scrollTo({ top: r.top + window.scrollY - 120, behavior: 'auto' });
        }
      }
    }
  }

  function focusFromMark(id) {
    if (window.innerWidth < 1280) {
      drawerOpen = true;
      updateChrome();
    }
    var card = cards[id];
    if (!card) return;
    setActive(id, true);
    card.classList.add('active');
    var m = firstVisibleMark(id);
    if (m) {
      m.classList.remove('flash');
      void m.offsetWidth;
      m.classList.add('flash');
    }
  }

  /* ---------------- 8. 持久化 ---------------- */

  function save() {
    if (readOnly) return;
    try {
      var data = {
        v: 1,
        page: location.pathname.split('/').pop(),
        notes: notes.map(function (n) {
          return { id: n.id, body: n.body, ts: n.ts, segs: n.segs, text: n.text };
        })
      };
      localStorage.setItem(KEY, JSON.stringify(data));
    } catch (err) {}
  }

  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) return;
      var data = JSON.parse(raw);
      if (!data || !Array.isArray(data.notes)) return;
      notes = data.notes.filter(function (n) {
        return n && n.id && Array.isArray(n.segs) && n.segs.length;
      });
    } catch (err) { notes = []; }
  }

  function restore() {
    var kept = [], changed = false;
    notes.forEach(function (n) {
      var placed = 0;
      n.segs.forEach(function (seg) {
        var block = blockByBid[seg.bid];
        if (!block) return;
        var t = blockText(block);
        if (seg.text && t.slice(seg.so, seg.eo) !== seg.text) {
          var at = t.indexOf(seg.text);
          if (at < 0) return;
          seg.so = at;
          seg.eo = at + seg.text.length;
          changed = true;
        }
        if (seg.so < 0 || seg.eo > t.length || seg.eo <= seg.so) return;
        var p1 = positionAt(block, seg.so);
        var p2 = positionAt(block, seg.eo);
        if (!p1 || !p2) return;
        var r = document.createRange();
        try {
          r.setStart(p1.node, p1.offset);
          r.setEnd(p2.node, p2.offset);
          wrapRange(r, n.id);
          placed++;
        } catch (err) {}
      });
      if (!placed) n.lost = true;
      kept.push(n);
    });
    notes = kept;
    if (changed) save();
  }

  /* ---------------- 9. 重新渲染 ---------------- */

  function refresh() {
    var order = sortedNotes();
    if (draft) order = order.concat([draft]);
    var index = 0;
    var seen = {};
    order.forEach(function (note) {
      var card = cards[note.id];
      if (!card) return;
      seen[note.id] = true;
      if (draft && note.id === draft.id) return; // 草稿卡片由 startDraft 管理
      setCardView(note, index);
      index++;
    });
    Object.keys(cards).forEach(function (id) {
      if (!seen[id] && (!draft || id !== draft.id)) {
        // 已被删除的卡片
        if (!notes.some(function (n) { return n.id === id; })) {
          cards[id].remove();
          delete cards[id];
        }
      }
    });
    updateChrome();
    layout();
    setTimeout(reportHeight, 30);
  }

  function updateChrome() {
    var n = notes.length;
    var wide = window.innerWidth >= 1280;
    body.classList.toggle('has-notes', n > 0 || !!draft);
    if (countEl) countEl.textContent = n;
    if (headCount) headCount.textContent = n ? '(' + n + ')' : '';
    if (toggle) toggle.classList.toggle('show', n > 0 && !wide);
    var menuCount = document.getElementById('notes-menu-count');
    if (menuCount) menuCount.textContent = n;
    if (n === 0) {
      var menu = document.getElementById('notes-menu');
      var menuBtn = document.getElementById('notes-menu-btn');
      if (menu) menu.hidden = true;
      if (menuBtn) menuBtn.setAttribute('aria-expanded', 'false');
    }
    if (layer) {
      if (wide) { layer.hidden = false; layer.classList.remove('drawer'); }
      else { layer.classList.toggle('drawer', drawerOpen); layer.hidden = !drawerOpen; }
    }
  }

  function reportHeight() {
    // 让目录的滚动高亮在排版变化后重新测量
    document.dispatchEvent(new CustomEvent('mg:layout'));
  }

  /* ---------------- 10. 事件绑定 ---------------- */

  function bind() {
    if (readOnly) return;
    var selTimer = null;
    document.addEventListener('selectionchange', function () {
      clearTimeout(selTimer);
      selTimer = setTimeout(function () {
        var sel = window.getSelection();
        if (sel && sel.rangeCount && !sel.isCollapsed) onSelection();
      }, 360);
    });

    document.addEventListener('mouseup', function (e) {
      if (e.target.closest && (e.target.closest('.notes-layer') || e.target.closest('.rail') ||
          e.target.closest('.rail-toggle') || e.target.closest('.notes-toggle'))) return;
      setTimeout(onSelection, 0);
    });

    bubble.addEventListener('mousedown', function (e) { e.preventDefault(); });
    bubble.addEventListener('click', startDraft);

    document.addEventListener('mousedown', function (e) {
      if (e.target !== bubble && !bubble.contains(e.target)) hideBubble();
    });

    window.addEventListener('scroll', hideBubble, { passive: true });
    window.addEventListener('resize', function () {
      hideBubble();
      updateChrome();
      layout();
      setTimeout(layout, 60);
    });

    document.addEventListener('click', function (e) {
      if (drawerOpen && window.innerWidth < 1280) {
        var inLayer = e.target.closest && e.target.closest('.notes-layer');
        var onToggle = e.target.closest && e.target.closest('#notes-toggle');
        if (!inLayer && !onToggle) {
          drawerOpen = false; updateChrome(); layout();
        }
      }
      var mark = e.target.closest && e.target.closest('.note-hl');
      if (mark) {
        e.preventDefault();
        var id = mark.getAttribute('data-note');
        if (id) focusFromMark(id);
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      if (draft) { cancelDraft(); return; }
      hideBubble();
      if (drawerOpen) { drawerOpen = false; updateChrome(); layout(); }
    });

    // 在编辑卡片里按 ⌘/Ctrl+Enter 保存
    document.addEventListener('keydown', function (e) {
      if (!(e.metaKey || e.ctrlKey) || e.key !== 'Enter') return;
      var card = e.target.closest && e.target.closest('.note-card.editing');
      if (!card) return;
      e.preventDefault();
      if (draft && draft.id === card.getAttribute('data-id')) commitDraft();
      else commit(card.getAttribute('data-id'));
    }, true);

    if (toggle) toggle.addEventListener('click', function () {
      drawerOpen = !drawerOpen;
      updateChrome();
      layout();
    });
    var closeBtn = document.getElementById('notes-close');
    if (closeBtn) closeBtn.addEventListener('click', function () {
      drawerOpen = false; updateChrome(); layout();
    });
    var menuBtn = document.getElementById('notes-menu-btn');
    var menu = document.getElementById('notes-menu');
    if (menuBtn && menu) {
      var closeMenu = function () {
        menu.hidden = true;
        menuBtn.setAttribute('aria-expanded', 'false');
      };
      var openMenu = function () {
        menu.hidden = false;
        menuBtn.setAttribute('aria-expanded', 'true');
      };
      menuBtn.addEventListener('click', function (e) {
        e.stopPropagation();
        if (menu.hidden) openMenu(); else closeMenu();
      });
      document.addEventListener('click', function (e) {
        if (!menu.hidden && !menu.contains(e.target) && e.target !== menuBtn) closeMenu();
      });
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && !menu.hidden) { e.stopPropagation(); closeMenu(); }
      });
      var miHtml = document.getElementById('notes-menu-html');
      if (miHtml) miHtml.addEventListener('click', function () { closeMenu(); exportAnnotatedHTML(); });
      var miMd = document.getElementById('notes-menu-md');
      if (miMd) miMd.addEventListener('click', function () { closeMenu(); exportMd(); });
      var miPrint = document.getElementById('notes-menu-print');
      if (miPrint) miPrint.addEventListener('click', function () { closeMenu(); window.print(); });
    }

    // 内容高度变化（展开解答、渲染公式、图片）后重排
    if (window.ResizeObserver) {
      var ro = new ResizeObserver(function () {
        clearTimeout(ro._t);
        ro._t = setTimeout(function () { layout(); }, 120);
      });
      ro.observe(page);
    }
    document.addEventListener('toggle', function () { setTimeout(layout, 60); }, true);
    window.addEventListener('load', function () { setTimeout(layout, 200); });
  }

  /* ---------------- 10b. 只读批注版 ---------------- */

  function makeCardRO(note) {
    var card = document.createElement('article');
    card.className = 'note-card';
    card.setAttribute('data-id', note.id);
    card.innerHTML =
      '<header class="nc-head">' +
        '<span class="nc-num"></span>' +
        '<span class="nc-time"></span>' +
      '</header>' +
      '<div class="nc-body"></div>';
    card.addEventListener('mouseenter', function () { setActive(note.id, false); });
    cardsEl.appendChild(card);
    cards[note.id] = card;
    return card;
  }

  function setCardViewRO(note, index) {
    var card = cards[note.id];
    if (!card) return;
    card.querySelector('.nc-num').textContent = '笔记 ' + (index + 1);
    var t = new Date(note.ts);
    card.querySelector('.nc-time').textContent =
      (t.getMonth() + 1) + '月' + t.getDate() + '日';
    renderInto(card.querySelector('.nc-body'), note.body || '');
  }

  function bootEmbedded() {
    readOnly = true;
    body.classList.add('notes-readonly');
    var data = {};
    try { data = JSON.parse(EMBED.textContent || '{}'); } catch (err) {}
    notes = (data.notes || []).filter(function (n) { return n && n.id && n.segs && n.segs.length; });

    indexBlocks();
    restore();                                   // 按 segs 重新包高亮，等同一次“重载”
    notes = notes.filter(function (n) { return marks[n.id] && marks[n.id].length; });
    notes = sortedNotes();
    notes.forEach(function (n) { makeCardRO(n); });
    notes.forEach(function (n, i) { setCardViewRO(n, i); });

    var title = (document.title || '学习页').replace(/ · 批注版$/, '');
    document.title = title + ' · 批注版';
    var meta = document.querySelector('.masthead .meta');
    if (meta && !/批注版/.test(meta.textContent)) {
      meta.appendChild(document.createTextNode(' · 批注版（只读）'));
    }
    var dts = document.querySelectorAll('.howto dt');
    Array.prototype.forEach.call(dts, function (dt) {
      if (dt.textContent.trim() !== '做笔记') return;
      var dd = dt.nextElementSibling;
      if (dd) dd.innerHTML = '本页是<strong>批注版</strong>：黄色高亮与右侧卡片由作者添加，只读；' +
        '选中文字不会弹出编辑器，也不能修改笔记。';
    });

    updateChrome();
    layout();
    bindReadOnly();
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(function () { setTimeout(layout, 50); });
    }
  }

  function bindReadOnly() {
    window.addEventListener('resize', function () {
      updateChrome(); layout(); setTimeout(layout, 60);
    });
    document.addEventListener('click', function (e) {
      if (drawerOpen && window.innerWidth < 1280) {
        var inLayer = e.target.closest && e.target.closest('.notes-layer');
        var onToggle = e.target.closest && e.target.closest('#notes-toggle');
        if (!inLayer && !onToggle) { drawerOpen = false; updateChrome(); layout(); }
      }
      var mark = e.target.closest && e.target.closest('.note-hl');
      if (mark) {
        e.preventDefault();
        var id = mark.getAttribute('data-note');
        if (id) focusFromMark(id);
      }
    });
    var toggle = document.getElementById('notes-toggle');
    if (toggle) toggle.addEventListener('click', function () {
      drawerOpen = !drawerOpen; updateChrome(); layout();
    });
    var closeBtn = document.getElementById('notes-close');
    if (closeBtn) closeBtn.addEventListener('click', function () {
      drawerOpen = false; updateChrome(); layout();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && drawerOpen) { drawerOpen = false; updateChrome(); layout(); }
    });
    if (window.ResizeObserver) {
      var ro = new ResizeObserver(function () {
        clearTimeout(ro._t);
        ro._t = setTimeout(function () { layout(); }, 120);
      });
      ro.observe(page);
    }
    document.addEventListener('toggle', function () { setTimeout(layout, 60); }, true);
    window.addEventListener('load', function () { setTimeout(layout, 200); });
  }

  /* 生成一份自包含的只读批注版：原始源码 + 笔记 JSON。
     打开时 KaTeX 照常渲染，notes.js 再按 segs 恢复高亮与卡片。 */
  function buildAnnotatedHTML() {
    var payload = {
      v: 1,
      title: (document.title || '学习页').replace(/ · 批注版$/, ''),
      exported: new Date().toISOString(),
      notes: notes.map(function (n) {
        return { id: n.id, body: n.body, ts: n.ts, text: n.text, segs: n.segs };
      })
    };
    var json = JSON.stringify(payload).replace(/</g, '\\u003c');
    var tag = '<script type="application/json" id="notes-data">' + json + '<\/script>';

    var src = SOURCE;   // 快照取自渲染前，本身不含 notes-data
    if (src.indexOf('</head>') >= 0) {
      src = src.replace('</head>', function () { return tag + '\n</head>'; });
    } else {
      src = tag + src;
    }
    return src;
  }

  function exportAnnotatedHTML() {
    var html = buildAnnotatedHTML();
    var blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    var name = (document.title || 'notes').replace(/[\\/:*?"<>|]+/g, '-').slice(0, 60);
    a.download = name + '-annotated.html';
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  }

  window.MG = window.MG || {};
  window.MG.buildAnnotatedHTML = buildAnnotatedHTML;

  function exportMd() {
    var order = sortedNotes();
    var lines = ['# ' + (document.title || '学习笔记') + ' · 笔记', '', '导出于 ' + new Date().toLocaleString(), ''];
    order.forEach(function (n, i) {
      var t = n.text || '';
      lines.push('## 笔记 ' + (i + 1));
      lines.push('');
      lines.push('> ' + t.replace(/\n/g, ' '));
      lines.push('');
      lines.push(n.body || '');
      lines.push('');
    });
    var blob = new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = (document.title || 'notes').replace(/[^\w\u4e00-\u9fa5-]+/g,'-') + '-notes.md';
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  }

  /* ---------------- 11. 启动 ---------------- */

  function boot() {
    if (EMBED) { bootEmbedded(); return; }
    indexBlocks();
    load();
    restore();
    notes.forEach(function (n) { makeCard(n); });
    refresh();
    bind();
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(function () { setTimeout(layout, 50); });
    }
  }

  function whenReady() {
    if (EMBED) { bootEmbedded(); return; }
    if (document.documentElement.getAttribute('data-math') === '1') { boot(); return; }
    document.addEventListener('mg:rendered', function () { boot(); }, { once: true });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { setTimeout(whenReady, 0); });
  } else {
    setTimeout(whenReady, 0);
  }
})();
