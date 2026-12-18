/* 学习页：目录、滚动高亮、进度、数学渲染 */
(function () {
  'use strict';

  var body = document.body;
  var rail = document.querySelector('.rail');
  var toc = document.getElementById('toc');
  var main = document.querySelector('.main');
  if (!toc || !main) return;
  toc.innerHTML = '';   // 幂等：重复执行（如导出的批注版）不会叠加目录

  /* ---------- 1. 由标题生成侧栏目录 ---------- */
  var nodes = main.querySelectorAll('.part-head, h2.chapter, h3');
  var chapters = [];
  var currentChapter = null;

  function chapterNumberFromId(id) {
    var m = /^ch(\d+)$/.exec(id || '');
    return m ? m[1] : '';
  }

  nodes.forEach(function (el) {
    if (el.classList.contains('part-head')) {
      var p = document.createElement('span');
      p.className = 'toc-part';
      var pnum = el.querySelector('.pnum');
      var ph = el.querySelector('h2');
      p.textContent = (pnum ? pnum.textContent.trim() + '　' : '') + (ph ? ph.textContent.trim() : el.textContent.trim());
      toc.appendChild(p);
      currentChapter = null;
      return;
    }
    if (el.tagName === 'H2' && el.classList.contains('chapter')) {
      var link = document.createElement('a');
      link.className = 'toc-ch';
      link.href = '#' + el.id;
      var num = el.querySelector('.ch-num');
      var n = document.createElement('span');
      n.className = 'n';
      n.textContent = (num ? num.textContent.trim().replace(/[^\dA-Z]/g, '') : '') || chapterNumberFromId(el.id);
      var t = document.createElement('span');
      t.className = 't';
      t.textContent = el.textContent.replace(num ? num.textContent : '', '').trim();
      link.appendChild(n);
      link.appendChild(t);
      toc.appendChild(link);

      var box = document.createElement('div');
      box.className = 'toc-secs';
      toc.appendChild(box);
      chapters.push({ h: el, link: link, box: box, secs: [] });
      currentChapter = chapters[chapters.length - 1];
      return;
    }
    if (el.tagName === 'H3' && currentChapter && el.id) {
      var s = document.createElement('a');
      s.className = 'toc-sec';
      s.href = '#' + el.id;
      s.textContent = el.textContent.trim();
      currentChapter.box.appendChild(s);
      currentChapter.secs.push({ h: el, link: s });
    }
  });

  var tocLinks = toc.querySelectorAll('a');

  /* ---------- 2. 滚动高亮 + 进度 ---------- */
  var headings = [];
  chapters.forEach(function (c) {
    headings.push({ el: c.h, link: c.link, chapter: c });
    c.secs.forEach(function (s) { headings.push({ el: s.h, link: s.link, chapter: c }); });
  });

  var progress = document.querySelector('.progress i');
  var toTop = document.querySelector('.to-top');
  var ticking = false;

  /* 预先量好每个标题的文档纵坐标，滚动时只做二分查找，不再逐项遍历 DOM */
  var spots = [];
  var measuring = false;

  function measure() {
    if (measuring) return;
    measuring = true;
    spots = headings.map(function (h) {
      return { top: h.el.getBoundingClientRect().top + window.scrollY, h: h };
    });
    measuring = false;
  }

  function activeAt(y) {
    var lo = 0, hi = spots.length - 1, ans = 0;
    while (lo <= hi) {
      var mid = (lo + hi) >> 1;
      if (spots[mid].top <= y) { ans = mid; lo = mid + 1; }
      else hi = mid - 1;
    }
    return spots.length ? spots[ans].h : null;
  }

  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      ticking = false;
      var y = window.scrollY || window.pageYOffset;

      if (progress) {
        var max = document.documentElement.scrollHeight - window.innerHeight;
        var ratio = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
        progress.style.transform = 'scaleX(' + ratio + ')';
      }
      if (toTop) toTop.classList.toggle('show', y > 1400);

      if (!spots.length) measure();
      var active = activeAt(y + 130);
      if (!active) active = headings[0];
      if (!active) return;

      tocLinks.forEach(function (l) { l.classList.remove('active'); });
      active.link.classList.add('active');

      var chapter = active.chapter;
      chapters.forEach(function (c) {
        var isActive = c === chapter;
        c.link.classList.toggle('open', isActive);
        if (!isActive) c.link.classList.remove('active');
      });
      chapter.link.classList.add('active');

      if (rail && active.link.offsetParent) {
        var r = active.link.getBoundingClientRect();
        var rr = rail.getBoundingClientRect();
        if (r.top < rr.top + 8 || r.bottom > rr.bottom - 8) {
          active.link.scrollIntoView({ block: 'nearest' });
        }
      }
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', function () { measure(); onScroll(); });
  document.addEventListener('mg:layout', function () { measure(); onScroll(); });
  document.addEventListener('toggle', function () { setTimeout(function () { measure(); onScroll(); }, 60); }, true);
  measure();
  onScroll();

  /* 目录点击：直接定位，不做平滑滚动动画 */
  toc.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a) return;
    var target = document.getElementById(a.getAttribute('href').slice(1));
    if (!target) return;
    e.preventDefault();
    var top = target.getBoundingClientRect().top + window.scrollY - 14;
    window.scrollTo({ top: Math.max(0, top), behavior: 'auto' });
    if (history.replaceState) history.replaceState(null, '', a.getAttribute('href'));
  });

  /* ---------- 3. 移动端抽屉 ---------- */
  var toggle = document.querySelector('.rail-toggle');
  if (toggle) {
    toggle.addEventListener('click', function () {
      body.classList.toggle('rail-open');
    });
  }
  document.addEventListener('click', function (e) {
    if (!body.classList.contains('rail-open')) return;
    if (e.target.closest('.rail') || e.target.closest('.rail-toggle')) return;
    body.classList.remove('rail-open');
  });
  toc.addEventListener('click', function (e) {
    if (e.target.closest('a')) body.classList.remove('rail-open');
  });

  /* ---------- 4. 目录筛选 ---------- */
  var filter = document.getElementById('toc-filter');
  if (filter) {
    filter.addEventListener('input', function () {
      var q = filter.value.trim().toLowerCase();
      chapters.forEach(function (c) {
        var txt = (c.link.textContent + ' ' + c.box.textContent).toLowerCase();
        var hit = !q || txt.indexOf(q) !== -1;
        c.link.hidden = !hit;
        c.box.hidden = !hit;
      });
      toc.querySelectorAll('.toc-part').forEach(function (p) { p.hidden = !!q; });
    });
    filter.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { filter.value = ''; filter.dispatchEvent(new Event('input')); filter.blur(); }
    });
  }

  /* ---------- 5. 打印时展开所有折叠 ---------- */
  window.addEventListener('beforeprint', function () {
    document.querySelectorAll('details:not([open])').forEach(function (d) {
      d.setAttribute('data-was-closed', '1');
      d.open = true;
    });
  });
  window.addEventListener('afterprint', function () {
    document.querySelectorAll('details[data-was-closed]').forEach(function (d) {
      d.open = false;
      d.removeAttribute('data-was-closed');
    });
  });

  /* ---------- 6. 数学渲染 ---------- */
  var KATEX_MACROS = {
    '\\R': '\\mathbb{R}',
    '\\N': '\\mathbb{N}',
    '\\Z': '\\mathbb{Z}',
    '\\C': '\\mathbb{C}',
    '\\CP': '\\mathbb{CP}',
    '\\RP': '\\mathbb{RP}',
    '\\HH': '\\mathbb{H}',
    '\\SS': '\\mathbb{S}',
    '\\dd': '\\mathrm{d}',
    '\\id': '\\operatorname{id}',
    '\\tr': '\\operatorname{tr}',
    '\\Ric': '\\operatorname{Ric}',
    '\\vol': '\\operatorname{vol}',
    '\\grad': '\\operatorname{grad}',
    '\\dive': '\\operatorname{div}'
  };
  window.MG_KATEX_MACROS = KATEX_MACROS;

  function renderMath() {
    if (typeof renderMathInElement !== 'function') return;
    renderMathInElement(document.body, {
      delimiters: [
        { left: '\\[', right: '\\]', display: true },
        { left: '\\(', right: '\\)', display: false }
      ],
      throwOnError: false,
      strict: false,
      trust: true,
      macros: KATEX_MACROS
    });
    document.documentElement.setAttribute('data-math', '1');
    document.dispatchEvent(new CustomEvent('mg:rendered'));
    measure();
    onScroll();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      renderMath();
      onScroll();
    });
  } else {
    renderMath();
    onScroll();
  }

  if (toTop) {
    toTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'auto' });
    });
  }
})();
