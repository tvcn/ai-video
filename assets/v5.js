/* TVCN V5 外壳交互：主题切换（跨子域持久化）、双语无障碍标签、目录移动端折叠、图片放大、复制反馈与 Service Worker。 */
(function () {
  var doc = document.documentElement;
  var en = String(doc.lang || '').toLowerCase().indexOf('en') === 0;
  var T = en ? {
    toLight: 'Switch to light mode', toDark: 'Switch to dark mode', tocShow: 'Show contents', tocHide: 'Collapse contents',
    copy: 'Copy link', copied: 'Link copied', copyFail: 'Copy failed — press Ctrl+C',
    viewer: 'Image viewer', close: 'Close image', prev: 'Previous image', next: 'Next image', online: 'You are back online', offline: 'You are offline — showing cached pages when available',
  } : {
    toLight: '切换到浅色模式', toDark: '切换到暗色模式', tocShow: '展开目录', tocHide: '收起目录',
    copy: '复制链接', copied: '链接已复制', copyFail: '复制失败，请按 Ctrl+C',
    viewer: '图片查看器', close: '关闭图片', prev: '上一张', next: '下一张', online: '网络已恢复', offline: '当前离线，已优先显示缓存页面',
  };
  var toggles = [].slice.call(document.querySelectorAll('[data-theme-toggle]'));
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
      b.setAttribute('aria-label', dark ? T.toLight : T.toDark);
      b.setAttribute('title', dark ? T.toLight : T.toDark);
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
      location.href = en ? 'https://tvcn.org/en/search/' : 'https://tvcn.org/search/';
      return;
    }
    if (e.key === '/' && !typing && !e.metaKey && !e.ctrlKey && !e.altKey) {
      var mainSearch = document.querySelector('[data-v5-page-search]');
      if (mainSearch) { e.preventDefault(); mainSearch.focus(); }
    }
  });

  // 文章目录：移动端默认折叠，避免目录占满首屏；点击目录项后自动收起。
  var toc = document.querySelector('.article-toc');
  if (toc) {
    var tg = toc.querySelector('[data-toc-toggle]');
    var narrow = window.matchMedia && window.matchMedia('(max-width: 860px)').matches;
    if (narrow && tg && toc.getAttribute('data-collapsed') !== 'true') {
      toc.setAttribute('data-collapsed', 'true');
      tg.setAttribute('aria-expanded', 'false');
      tg.textContent = T.tocShow;
    }
    var links = toc.querySelectorAll('a[href^="#"]');
    for (var li = 0; li < links.length; li++) {
      links[li].addEventListener('click', function () {
        if (window.matchMedia && window.matchMedia('(max-width: 860px)').matches && tg && toc.getAttribute('data-collapsed') === 'false') {
          toc.setAttribute('data-collapsed', 'true');
          tg.setAttribute('aria-expanded', 'false');
          tg.textContent = T.tocShow;
        }
      });
    }
  }

  // 轻量图片放大 + 复制反馈 + 状态播报（静态文章页由 static-ui 提供同类功能，避免重复绑定）。
  var hasLegacyUi = !!document.querySelector('script[src*="static-ui"]');
  var live = document.getElementById('v5-live-region');
  if (!live) {
    live = document.createElement('div');
    live.id = 'v5-live-region';
    live.className = 'v5-sr-only';
    live.setAttribute('role', 'status');
    live.setAttribute('aria-live', 'polite');
    document.body.appendChild(live);
  }
  function announce(msg) { live.textContent = ''; setTimeout(function () { live.textContent = msg; }, 20); }
  if (!hasLegacyUi) {
    var copyBtns = document.querySelectorAll('[data-copy-link]');
    for (var ci = 0; ci < copyBtns.length; ci++) {
      copyBtns[ci].addEventListener('click', function () {
        var btn = this;
        var text = location.href;
        var done = function (ok) {
          announce(ok ? T.copied : T.copyFail);
          var old = btn.getAttribute('data-label') || btn.textContent;
          btn.setAttribute('data-label', old);
          btn.textContent = ok ? '✓' : '!';
          setTimeout(function () { btn.textContent = old; }, 1400);
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(function () { done(true); }).catch(function () { done(false); });
        } else {
          try { var ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta); ta.select(); var ok = document.execCommand('copy'); ta.remove(); done(ok); } catch (e) { done(false); }
        }
      });
    }
    var imgs = [].slice.call(document.querySelectorAll('.v5-prose img, .v5-ai-body img, .v5-entry-body img, .v5-watch-article img'));
    if (imgs.length) {
      var box = document.createElement('div');
      box.className = 'v5-lightbox';
      box.hidden = true;
      box.setAttribute('role', 'dialog');
      box.setAttribute('aria-modal', 'true');
      box.setAttribute('aria-label', T.viewer);
      box.innerHTML = '<button type="button" class="v5-lightbox-close" aria-label="' + T.close + '">✕</button><img alt="" src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw=="><p class="v5-lightbox-cap"></p>';
      document.body.appendChild(box);
      var boxImg = box.querySelector('img');
      var boxCap = box.querySelector('.v5-lightbox-cap');
      var closeBtn = box.querySelector('.v5-lightbox-close');
      var lastFocus = null;
      var closeBox = function () {
        box.hidden = true;
        if (lastFocus && lastFocus.focus) lastFocus.focus();
      };
      imgs.forEach(function (im) {
        im.classList.add('is-zoomable');
        im.setAttribute('tabindex', '0');
        im.setAttribute('role', 'button');
        var open = function () {
          lastFocus = im;
          boxImg.src = im.currentSrc || im.src;
          boxImg.alt = im.alt || '';
          boxCap.textContent = im.alt || '';
          box.hidden = false;
          closeBtn.focus();
        };
        im.addEventListener('click', open);
        im.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
      });
      closeBtn.addEventListener('click', closeBox);
      box.addEventListener('click', function (e) { if (e.target === box) closeBox(); });
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !box.hidden) closeBox(); });
    }
  }

  // Service Worker：每个分站根目录均有 sw.js（离线回退、静态资源缓存与旧缓存清理）。
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    window.addEventListener('load', function () {
      try { navigator.serviceWorker.register('/sw.js').catch(function () {}); } catch (e) {}
    });
  }
  // 离线/恢复在线状态播报
  window.addEventListener('offline', function () { announce(T.offline); });
  window.addEventListener('online', function () { announce(T.online); });
})();