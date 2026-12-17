/* TVCN V5 外壳交互：移动端“更多”面板、独立页主题切换（旧文章页由 static-ui 负责主题）。 */
(function () {
  var doc = document.documentElement;
  var sheet = document.getElementById('v5-more-sheet');
  var openBtn = document.querySelector('[data-v5-more]');
  var closeBtn = sheet && sheet.querySelector('.v5-more-close');

  function setOpen(open) {
    if (!sheet || !openBtn) return;
    if (open) sheet.removeAttribute('hidden'); else sheet.setAttribute('hidden', '');
    openBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (open && closeBtn) closeBtn.focus();
    if (!open && openBtn) openBtn.focus();
  }
  if (openBtn && sheet) {
    openBtn.addEventListener('click', function (e) { e.preventDefault(); setOpen(sheet.hasAttribute('hidden')); });
  }
  if (closeBtn) closeBtn.addEventListener('click', function () { setOpen(false); });
  if (sheet) {
    sheet.addEventListener('click', function (e) { if (e.target === sheet) setOpen(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !sheet.hasAttribute('hidden')) setOpen(false); });
  }

  var standalone = document.body && document.body.classList.contains('v5-standalone');
  if (standalone) {
    var toggles = document.querySelectorAll('[data-theme-toggle]');
    function syncLabel() {
      var dark = doc.dataset.theme === 'dark';
      toggles.forEach(function (b) {
        b.setAttribute('aria-label', dark ? '切换到浅色模式' : '切换到暗色模式');
        b.setAttribute('title', dark ? '切换到浅色模式' : '切换到暗色模式');
        var s = b.querySelector('.v5-theme-icon');
        if (s) s.textContent = dark ? '☀️' : '🌙';
      });
    }
    toggles.forEach(function (b) {
      b.addEventListener('click', function () {
        var cur = doc.dataset.theme === 'dark' ? 'light' : 'dark';
        doc.dataset.theme = cur;
        doc.dataset.themePref = cur;
        try { localStorage.setItem('tvcn.theme', cur); } catch (e) {}
        syncLabel();
      });
    });
    syncLabel();

    // 独立页也支持快捷键：/ 或 Ctrl/⌘+K 跳到全站搜索
    document.addEventListener('keydown', function (e) {
      var tag = (e.target && e.target.tagName) || '';
      var typing = /^(INPUT|TEXTAREA|SELECT)$/.test(tag) || (e.target && e.target.isContentEditable);
      if ((e.key === 'k' || e.key === 'K') && (e.metaKey || e.ctrlKey)) { e.preventDefault(); location.href = 'https://tvcn.org/search/'; return; }
      if (e.key === '/' && !typing && !e.metaKey && !e.ctrlKey && !e.altKey && standalone) {
        var mainSearch = document.querySelector('[data-v5-page-search]');
        if (mainSearch) { e.preventDefault(); mainSearch.focus(); }
      }
    });
  }
})();