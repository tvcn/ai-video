/* TVCN V5 外壳交互：主题切换（跨子域持久化）、主题色同步与搜索快捷键。 */
(function () {
  var doc = document.documentElement;
  var toggles = document.querySelectorAll('[data-theme-toggle]');
  var themeMetas = document.querySelectorAll('meta[name="theme-color"]');
  var THEME_COLORS = { light: '#FFF8E8', dark: '#0B0A16' };

  function readCookieTheme() {
    var m = document.cookie.match(/(?:^|;\s*)tvcn_theme=(auto|light|dark)/);
    return m ? m[1] : '';
  }
  function writeCookieTheme(value) {
    var base = 'tvcn_theme=' + value + '; Path=/; Max-Age=31536000; SameSite=Lax' + (location.protocol === 'https:' ? '; Secure' : '');
    var host = location.hostname || '';
    if (/(^|\.)tvcn\.org$/i.test(host)) {
      try { document.cookie = base + '; Domain=.tvcn.org'; } catch (e) {}
    }
    if (readCookieTheme() !== value) {
      try { document.cookie = base; } catch (e) {}
    }
  }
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

  // 老用户只存了 localStorage：补写跨子域 Cookie，切到其他分站时保持主题。
  if (!readCookieTheme()) {
    var saved = '';
    try { saved = localStorage.getItem('tvcn.theme') || ''; } catch (e) {}
    if (saved === 'light' || saved === 'dark' || saved === 'auto') writeCookieTheme(saved);
  }

  toggles.forEach(function (b) {
    b.addEventListener('click', function () {
      var cur = doc.dataset.theme === 'dark' ? 'light' : 'dark';
      doc.dataset.theme = cur;
      doc.dataset.themePref = cur;
      try { localStorage.setItem('tvcn.theme', cur); } catch (e) {}
      writeCookieTheme(cur);
      syncLabel();
      syncThemeColor();
    });
  });
  syncLabel();
  syncThemeColor();

  // 快捷键：Ctrl/⌘+K 跳到全站搜索；/ 聚焦页内搜索框
  document.addEventListener('keydown', function (e) {
    var tag = (e.target && e.target.tagName) || '';
    var typing = /^(INPUT|TEXTAREA|SELECT)$/.test(tag) || (e.target && e.target.isContentEditable);
    if ((e.key === 'k' || e.key === 'K') && (e.metaKey || e.ctrlKey)) {
      e.preventDefault();
      location.href = doc.lang === 'en' ? 'https://tvcn.org/en/search/' : 'https://tvcn.org/search/';
      return;
    }
    if (e.key === '/' && !typing && !e.metaKey && !e.ctrlKey && !e.altKey) {
      var mainSearch = document.querySelector('[data-v5-page-search]');
      if (mainSearch) { e.preventDefault(); mainSearch.focus(); }
    }
  });
})();