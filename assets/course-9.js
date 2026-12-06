(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const offlineDownload = $('offline-download');
  if (location.protocol === 'file:' && offlineDownload) {
    if (offlineDownload.getAttribute('href')) {
      offlineDownload.textContent = '開啟單檔離線版';
      offlineDownload.removeAttribute('download');
    } else offlineDownload.closest('[data-offline-download]').hidden = true;
  }
  const meta = JSON.parse($('course-meta').textContent);
  const validChapters = new Set(meta.map(ch => ch.id));
  const validUnits = new Set(meta.flatMap(ch => ch.topics.map(t => t.id)));
  const validBookmarks = new Set([...validChapters, ...validUnits]);
  let currentUnit = null;
  const storageKey = 'dsa-course-state-v1';
  const systemDark = window.matchMedia('(prefers-color-scheme: dark)');
  let current = null, toastTimer, storageAvailable = true;
  let state = {theme: 'system', bookmarks: [], completed: [], unitRead: {}, bookmarkEdits: {}, lastAt: 0, last: null};
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || 'null');
    if (saved && typeof saved === 'object') {
      if (['system', 'light', 'dark'].includes(saved.theme)) state.theme = saved.theme;
      for (const key of ['bookmarks', 'completed']) if (Array.isArray(saved[key])) state[key] = [...new Set(saved[key].filter(id => (key === 'bookmarks' ? validBookmarks : validChapters).has(id)))];
      state.lastAt = Number(saved.lastAt) || 0;
      for (const [id, value] of Object.entries(saved.unitRead || {})) {
        if (validUnits.has(id) && value && typeof value.done === 'boolean' && Number.isFinite(value.when)) state.unitRead[id] = {done: value.done, when: value.when};
      }
      if (!saved.unitRead) for (const chapter of meta.filter(ch => state.completed.includes(ch.id))) {
        for (const unit of chapter.topics) state.unitRead[unit.id] = {done: true, when: 0};
      }
      for (const [id, value] of Object.entries(saved.bookmarkEdits || {})) {
        if (validBookmarks.has(id) && value && typeof value.saved === 'boolean' && Number.isFinite(value.when)) state.bookmarkEdits[id] = value;
      }
      if (typeof saved.last === 'string' && document.getElementById(saved.last)?.closest('article')) state.last = saved.last;
    }
  } catch (_) { storageAvailable = false; }
  function mergeReader(saved) {
    if (saved && typeof saved === 'object') {
      const incoming = {
        ...saved,
        bookmarks: (Array.isArray(saved.bookmarks) ? saved.bookmarks : []).filter(id => validBookmarks.has(id)),
        unitRead: Object.fromEntries(Object.entries(saved.unitRead || {}).filter(([id, value]) => validUnits.has(id) && value && typeof value.done === 'boolean' && Number.isFinite(value.when))),
        bookmarkEdits: Object.fromEntries(Object.entries(saved.bookmarkEdits || {}).filter(([id, value]) => validBookmarks.has(id) && value && typeof value.saved === 'boolean' && Number.isFinite(value.when))),
        progress: Object.fromEntries(Object.entries(saved.progress || {}).filter(([id, value]) => validChapters.has(id) && typeof value === 'number' && Number.isFinite(value)).map(([id, value]) => [id, Math.max(0, Math.min(100, value))]))
      };
      if (typeof incoming.last !== 'string' || !$(incoming.last)?.closest('article')) {delete incoming.last; incoming.lastAt = 0;}
      state = window.ProgressTransfer.reader(state, incoming);
    }
    state.completed = meta.filter(ch => ch.topics.length && ch.topics.every(t => state.unitRead[t.id]?.done)).map(ch => ch.id);
  }
  function save() {
    try {
      const raw = localStorage.getItem(storageKey);
      let saved = null; try {saved = JSON.parse(raw || 'null');} catch (_) {}
      mergeReader(saved);
      localStorage.setItem(storageKey, JSON.stringify(state)); storageAvailable = true;
      window.dispatchEvent(new CustomEvent('course:saved'));
    }
    catch (_) { storageAvailable = false; }
    $('storage-note').hidden = storageAvailable;
    if (!storageAvailable) $('storage-note').textContent = '瀏覽器無法保存進度與書籤，關閉後將遺失。';
  }
  function toast(text) {
    clearTimeout(toastTimer);
    $('toast').textContent = text; $('toast').hidden = false;
    toastTimer = setTimeout(() => { $('toast').hidden = true; }, 3000);
  }
  function setTheme() {
    document.documentElement.dataset.theme = state.theme === 'system' ? (systemDark.matches ? 'dark' : 'light') : state.theme;
    $('theme-select').value = state.theme;
  }
  function refreshProgress() {
    const count = Object.values(state.unitRead).filter(u => u.done).length;
    $('course-progress').max = validUnits.size;
    $('course-progress').value = count;
    $('course-progress').textContent = `${count} / ${validUnits.size}`;
    $('course-progress-text').textContent = `${count} / ${validUnits.size}`;
    $('bookmark-count').textContent = state.bookmarks.length;
    document.querySelectorAll('[data-chapter]').forEach(link => {
      const completed = state.completed.includes(link.dataset.chapter);
      link.classList.toggle('is-complete', completed);
      link.querySelector('.nav-done').textContent = completed ? '✓' : '';
      link.setAttribute('aria-label', `${link.textContent.replace('✓', '').trim()}${completed ? '，已完成' : ''}`);
    });
    if (current) {
      const bookmarked = state.bookmarks.includes(currentUnit || current.id), complete = !!state.unitRead[currentUnit]?.done;
      $('bookmark-button').setAttribute('aria-pressed', String(bookmarked));
      $('bookmark-button').setAttribute('aria-label', bookmarked ? '移除本節書籤' : '加入本節書籤');
      $('bookmark-button').querySelector('span').textContent = bookmarked ? '已加入書籤' : '加入書籤';
      $('complete-button').setAttribute('aria-pressed', String(complete));
      $('complete-button').querySelector('span').textContent = complete ? '本節已讀完' : '標記讀完';
    }
    if (state.last) {
      const article = $(state.last)?.closest('article');
      const chapter = meta.find(c => c.id === article?.id);
      if (chapter) {
        $('resume-link').hidden = false;
        $('resume-link').href = '#' + state.last;
        $('resume-link').textContent = `繼續閱讀：${chapter.number} ${chapter.short}`;
      }
    }
  }
  function toggleProgress(key) {
    if (!current) return;
    if (key === 'completed') {
      if (!currentUnit) return;
      state.unitRead[currentUnit] = {done: !state.unitRead[currentUnit]?.done, when: Date.now()};
      save(); refreshProgress();
      document.dispatchEvent(new CustomEvent('course:reading-progress'));
      return;
    }
    const id = currentUnit || current.id;
    const index = state[key].indexOf(id);
    if (index === -1) state[key].push(id); else state[key].splice(index, 1);
    state.bookmarkEdits[id] = {saved: index === -1, when: Date.now()};
    save(); refreshProgress();
    toast(key === 'bookmarks' ? (index === -1 ? '已收藏本節' : '已移除本節書籤') : (index === -1 ? '本章已標記完成' : '已取消完成標記'));
  }
  function setDrawer(open, restoreFocus = true) {
    $('sidebar').classList.toggle('is-open', open);
    $('drawer-backdrop').hidden = !open;
    $('menu-button').setAttribute('aria-expanded', String(open));
    document.body.classList.toggle('drawer-open', open);
    const lock = open && window.matchMedia('(max-width: 900px)').matches;
    $('main-content').inert = lock;
    document.querySelector('.topbar').inert = lock;
    if (open) { $('sidebar').setAttribute('role', 'dialog'); $('sidebar').setAttribute('aria-modal', 'true'); $('sidebar-close').focus(); } else { $('sidebar').removeAttribute('role'); $('sidebar').removeAttribute('aria-modal'); }
    if (!open && restoreFocus) $('menu-button').focus();
  }
  function safeHash() {
    try { return decodeURIComponent(location.hash.slice(1)); } catch (_) { return ''; }
  }
  function updateReadingProgress() {
    if (!current || document.body.classList.contains('is-chapter-gallery')) { $('reading-progress').style.width = '0%'; return; }
    const article = $(current.id), top = article.getBoundingClientRect().top + window.scrollY;
    const length = Math.max(1, article.offsetHeight - window.innerHeight * 0.65);
    const percentage = Math.max(0, Math.min(100, (window.scrollY - top + 110) / length * 100));
    $('reading-progress').style.width = percentage + '%';
  }
  function route() {
    const hash = safeHash(), routeURL = location.href;
    let target = $(hash || 'course-home');
    if (!target || target.closest('dialog')) target = $('course-home');
    const article = target.closest('article');
    current = article ? meta.find(ch => ch.id === article.id) : null;
    const browsingTopics = !!current && (target === article || !!target.closest('[data-chapter-gallery]'));
    $('course-home').hidden = !!current;
    $('reader').hidden = !current;
    meta.forEach(ch => {$(ch.id).hidden = current ? ch.id !== current.id : true;});
    document.querySelectorAll('[data-chapter]').forEach(link => {
      const active = link.dataset.chapter === current?.id;
      link.classList.toggle('is-active', active);
      if (active) link.setAttribute('aria-current', 'page'); else link.removeAttribute('aria-current');
    });
    if (current) {
      document.title = `${current.short}｜資料結構與演算法`;
      $('reader-position').textContent = `${current.number} / ${meta.length}`;
      $('topic-count').textContent = `（${current.topics.length}）`;
      $('topic-list').replaceChildren(...current.topics.map(topic => {
        const li = document.createElement('li'), a = document.createElement('a');
        a.href = '#' + topic.id; a.textContent = topic.text; li.append(a); return li;
      }));
      const position = meta.indexOf(current);
      for (const [id, next] of [['prev-chapter', meta[position - 1]], ['next-chapter', meta[position + 1]]]) {
        const link = $(id);
        link.href = '#' + (next?.id || 'course-home');
        link.querySelector('strong').textContent = next ? `${next.number} ${next.short}` : '章節目錄';
        link.querySelector('span').textContent = next ? (id === 'prev-chapter' ? '上一章' : '下一章') : '回到首頁';
      }
      if (!browsingTopics) state.last = target.id;
    } else document.title = '資料結構與演算法';
    if (window.CourseReader) {
      target = window.CourseReader.show(current, target);
      if (current && !browsingTopics) { state.last = target.id || target.closest('.lesson-unit')?.dataset.lesson || current.id; }
    }
    currentUnit = current && !browsingTopics ? target.closest('.lesson-unit')?.dataset.lesson || current.topics[0]?.id : null;
    if (current && !browsingTopics) {state.lastAt = Date.now(); save();}
    window.CourseTraining?.route(target, current);
    refreshProgress();
    if ($('sidebar').classList.contains('is-open')) setDrawer(false, false);
    if (target.id === 'course-home') {
      window.scrollTo({top: 0, behavior: 'instant'});
      target.focus({preventScroll: true});
    }
    else {
      // Reveal an anchored answer if a deep link points inside a closed details element.
      let ancestor = target.parentElement;
      while (ancestor && ancestor !== document.body) { if (ancestor.tagName === 'DETAILS') ancestor.open = true; ancestor = ancestor.parentElement; }
      const focusRoute = () => {
        if (location.href !== routeURL) return;
        const active = document.activeElement;
        const editing = active?.matches('input, textarea, select') || active?.isContentEditable;
        if (editing && target.contains(active)) return;
        if (window.EngineeringPath?.focusCheckpoint(target)) return;
        target.scrollIntoView({block: 'start'});
        if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
        target.focus({preventScroll: true});
      };
      if (document.readyState === 'complete') requestAnimationFrame(focusRoute);
      else window.addEventListener('load', () => requestAnimationFrame(focusRoute), {once: true});
    }
    updateReadingProgress();
  }
  const searchIndex = [];
  for (const chapter of meta) {
    const article = $(chapter.id);
    const walker = document.createTreeWalker(article, NodeFilter.SHOW_ELEMENT);
    let node, section = {id: chapter.id, chapter: chapter.short, title: chapter.title, text: '', keywords: chapter.keywords, nodes: []};
    while ((node = walker.nextNode())) {
      if (node.closest('[data-chapter-gallery]')) continue;
      if (node.tagName === 'H3' && node.id) { searchIndex.push(section); section = {id: node.id, chapter: chapter.short, title: node.textContent.trim(), text: '', keywords: node.dataset.syllabus || '', nodes: []}; }
      if (['P', 'LI', 'PRE', 'FIGCAPTION', 'TD', 'TH', 'SUMMARY', 'H2', 'H4'].includes(node.tagName)) { section.text += ' ' + node.textContent.trim(); section.nodes.push(node); }
    }
    searchIndex.push(section);
  }
  searchIndex.push(...(window.CourseExtensions?.searchEntries() || []));
  for (const section of searchIndex) {
    section.searchTitle = section.title.toLocaleLowerCase();
    section.searchKeywords = (section.keywords || '').toLocaleLowerCase();
    section.searchIntro = (/^chapter-/.test(section.id) ? '' : (section.nodes || []).find(node => node.tagName === 'P')?.textContent || '').toLocaleLowerCase();
    section.searchSlug = /^(?:c|ch)\d+-/.test(section.id) ? section.id.replace(/^(?:c|ch)\d+-/, '').replace(/[-_]+/g, ' ').toLocaleLowerCase() : '';
    section.searchText = section.text.toLocaleLowerCase();
    section.searchable = [section.searchTitle, section.searchKeywords, section.searchSlug, section.searchText].join(' ');
  }
  function search() {
    const query = $('search-input').value.trim().toLocaleLowerCase();
    $('search-results').replaceChildren();
    if (!query) { $('search-status').textContent = ''; return; }
    const terms = query.split(/\s+/).filter(Boolean);
    const results = searchIndex.filter(s => terms.every(term => s.searchable.includes(term))).map(s => {
      const score = terms.reduce((n, term) => n
        + (s.searchTitle.includes(term) ? 12 : 0)
        + (s.searchSlug.split(' ').includes(term) ? 16 : 0)
        + (s.searchIntro.includes(term) ? 8 : 0)
        + (s.searchKeywords.includes(term) ? (/^chapter-/.test(s.id) ? 2 : 5) : 0)
        + (s.searchText.includes(term) ? 1 : 0), 0);
      const exactSection = s.searchSlug === query;
      const chapterAlias = /^chapter-/.test(s.id) && terms.length > 1 && (s.searchKeywords + " ").startsWith(query + " ");
      return {...s, score: score + (exactSection ? 80 : chapterAlias ? 64 : 0)};
    }).sort((a, b) => b.score - a.score);
    $('search-status').textContent = results.length ? `${results.length} 筆結果${results.length > 40 ? '，顯示前 40 筆' : ''}` : '沒有找到相符內容，試試看較短的關鍵字。';
    for (const result of results.slice(0, 40)) {
      const li = document.createElement('li'), a = document.createElement('a'), small = document.createElement('small'), strong = document.createElement('strong'), p = document.createElement('p');
      a.className = 'search-result'; a.href = result.href || '#' + result.id;
      small.textContent = result.chapter; strong.textContent = result.title;
      const text = result.text.replace(/\s+/g, ' ').trim(), found = Math.max(0, text.toLocaleLowerCase().indexOf(terms[0])), start = Math.max(0, found - 35);
      p.textContent = (start ? '…' : '') + text.slice(start, start + 160) + (text.length > start + 160 ? '…' : '');
      a.append(small, strong, p); li.append(a); $('search-results').append(li);
      a.addEventListener('click', event => {
        if (result.activate && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) { event.preventDefault(); $('search-dialog').close(); result.activate(); return; }
        for (const node of result.nodes) if (terms.some(term => node.textContent.toLocaleLowerCase().includes(term))) { let ancestor = node.closest('details'); while (ancestor) { ancestor.open = true; ancestor = ancestor.parentElement?.closest('details'); } }
        $('search-dialog').close(); if (safeHash() === result.id) route();
      });
    }
  }
  function openDialog(dialog, focusTarget) {
    if (dialog.open) return;
    if ($('sidebar').classList.contains('is-open')) {
      setDrawer(false, false);
      $('menu-button').focus();
    }
    if (typeof dialog.showModal === 'function') dialog.showModal(); else dialog.setAttribute('open', '');
    focusTarget?.focus();
  }
  function showBookmarks() {
    $('bookmark-list').replaceChildren();
    const saved = state.bookmarks.map(id => {
      const chapter = meta.find(ch => ch.id === id || ch.topics.some(topic => topic.id === id));
      return chapter && {...chapter, bookmarkId: id, bookmarkTitle: chapter.topics.find(topic => topic.id === id)?.text || chapter.short};
    }).filter(Boolean);
    $('empty-bookmarks').hidden = saved.length > 0;
    for (const ch of saved) {
      const li = document.createElement('li'), a = document.createElement('a');
      a.className = 'bookmark-result'; a.href = '#' + ch.bookmarkId; a.textContent = `${ch.number}　${ch.bookmarkTitle}`;
      a.addEventListener('click', () => { $('bookmark-dialog').close(); if (safeHash() === ch.bookmarkId) route(); });
      const remove = document.createElement('button');
      remove.type = 'button'; remove.className = 'small-button bookmark-remove'; remove.textContent = '移除';
      remove.setAttribute('aria-label', '移除書籤：' + ch.bookmarkTitle);
      remove.addEventListener('click', () => {
        const next = li.nextElementSibling?.querySelector('a') || li.previousElementSibling?.querySelector('a') || $('close-bookmarks');
        state.bookmarks = state.bookmarks.filter(id => id !== ch.bookmarkId);
        state.bookmarkEdits[ch.bookmarkId] = {saved: false, when: Date.now()};
        save(); refreshProgress(); li.remove(); $('empty-bookmarks').hidden = state.bookmarks.length > 0; next.focus();
      });
      li.append(a, remove); $('bookmark-list').append(li);
    }
    openDialog($('bookmark-dialog'), $('close-bookmarks'));
  }
  const printDetails = [];
  let printing = false;
  function beforePrint() {
    if (printing) return;
    printing = true;
    document.querySelectorAll('#chapters details, #engineering-reading details').forEach(detail => { if (!detail.open) { printDetails.push(detail); detail.open = true; } });
  }
  function afterPrint() { printDetails.splice(0).forEach(detail => { detail.open = false; }); printing = false; }
  document.querySelector('.skip-link').addEventListener('click', event => { event.preventDefault(); $('main-content').focus({preventScroll: true}); });
  $('search-button').addEventListener('click', () => openDialog($('search-dialog'), $('search-input')));
  $('close-search').addEventListener('click', () => $('search-dialog').close());
  $('search-input').addEventListener('input', search);
  $('show-bookmarks').addEventListener('click', showBookmarks);
  $('close-bookmarks').addEventListener('click', () => $('bookmark-dialog').close());
  $('bookmark-button').addEventListener('click', () => toggleProgress('bookmarks'));
  $('complete-button').addEventListener('click', () => toggleProgress('completed'));
  $('theme-select').addEventListener('change', event => {state.theme = event.target.value; setTheme(); save();});
  systemDark.addEventListener('change', () => { if (state.theme === 'system') setTheme(); });
  $('menu-button').addEventListener('click', () => setDrawer(true));
  $('sidebar-close').addEventListener('click', () => setDrawer(false));
  $('sidebar').addEventListener('click', event => { const link = event.target.closest('a[href^="#"]'); if (link && $('sidebar').classList.contains('is-open')) { setDrawer(false, false); if (link.hash === location.hash) route(); } });
  $('drawer-backdrop').addEventListener('click', () => setDrawer(false));
  for (const id of ['print-button', 'sidebar-print']) $(id).addEventListener('click', () => window.print());
  for (const dialog of [$('search-dialog'), $('bookmark-dialog')]) dialog.addEventListener('click', event => {if (event.target === dialog) {const rect = dialog.getBoundingClientRect(); if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();}});
  document.addEventListener('keydown', event => {
    const editing = event.target.matches('input, textarea, select, [contenteditable="true"]');
    if (event.key === '/' && !editing && !$('bookmark-dialog').open) { event.preventDefault(); openDialog($('search-dialog'), $('search-input')); }
    if (event.key === 'Escape' && $('sidebar').classList.contains('is-open')) setDrawer(false);
    if (event.key === 'Tab' && $('sidebar').classList.contains('is-open')) {
      const focusable = [...$('sidebar').querySelectorAll('a, button')].filter(el => el.offsetParent !== null);
      if (event.shiftKey && document.activeElement === focusable[0]) {event.preventDefault(); focusable.at(-1).focus();}
      else if (!event.shiftKey && document.activeElement === focusable.at(-1)) {event.preventDefault(); focusable[0].focus();}
    }
  });
  window.addEventListener('storage', event => {
    if (event.key !== storageKey || !event.newValue) return;
    try {
      mergeReader(JSON.parse(event.newValue)); refreshProgress();
      document.dispatchEvent(new CustomEvent('course:reading-progress'));
    } catch (_) {}
  });
  window.addEventListener('hashchange', route);
  window.addEventListener('scroll', updateReadingProgress, {passive: true});
  window.addEventListener('resize', () => {if (!window.matchMedia('(max-width: 900px)').matches && $('sidebar').classList.contains('is-open')) setDrawer(false, false);});
  window.addEventListener('beforeprint', beforePrint);
  window.addEventListener('afterprint', afterPrint);
  document.addEventListener('course:route', event => {if (event.detail?.chapter) {currentUnit = event.detail.unit; refreshProgress();}});
  window.CourseReaderState = {snapshot: () => JSON.parse(JSON.stringify(state))};
  document.body.classList.remove('no-js'); document.body.classList.add('js');
  setTheme(); save(); route();
  window.DSALabs.init(document);
})();
