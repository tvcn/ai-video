/* TVCN V5 外壳交互：独立页主题切换、主题色同步与搜索快捷键。 */
(function () {
  var doc = document.documentElement;
  var standalone = document.body && document.body.classList.contains('v5-standalone');
  if (!standalone) return;

  var toggles = document.querySelectorAll('[data-theme-toggle]');
  var themeMetas = document.querySelectorAll('meta[name="theme-color"]');
  var THEME_COLORS = { light: '#FFF8E8', dark: '#0B0A16' };

  function syncThemeColor() {
    var color = THEME_COLORS[doc.dataset.theme] || THEME_COLORS.light;
    for (var i = 0; i < themeMetas.length; i++) themeMetas[i].setAttribute('content', color);
  }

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
      syncThemeColor();
    });
  });
  syncLabel();
  syncThemeColor();

  // 独立页也支持快捷键：Ctrl/⌘+K 跳到全站搜索；/ 聚焦页内搜索框
  document.addEventListener('keydown', function (e) {
    var tag = (e.target && e.target.tagName) || '';
    var typing = /^(INPUT|TEXTAREA|SELECT)$/.test(tag) || (e.target && e.target.isContentEditable);
    if ((e.key === 'k' || e.key === 'K') && (e.metaKey || e.ctrlKey)) { e.preventDefault(); location.href = 'https://tvcn.org/search/'; return; }
    if (e.key === '/' && !typing && !e.metaKey && !e.ctrlKey && !e.altKey) {
      var mainSearch = document.querySelector('[data-v5-page-search]');
      if (mainSearch) { e.preventDefault(); mainSearch.focus(); }
    }
  });
})();