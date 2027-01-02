/* TVCN 搜索 v2 共享客户端：按语言/站点分片按需加载、URL 状态、高亮摘要、空态推荐与无障碍播报。 */
(function () {
  var cfg = window.TVCN_SEARCH;
  if (!cfg) return;
  var input = document.getElementById('q');
  var results = document.getElementById('results');
  var status = document.getElementById('search-status');
  var moreWrap = document.getElementById('more-wrap');
  var moreBtn = document.getElementById('more-btn');
  var form = document.querySelector('[data-search-form]');
  var siteBtns = [].slice.call(document.querySelectorAll('[data-site-filter]'));
  var facetSels = [].slice.call(document.querySelectorAll('[data-facet-filter]'));
  var FACETS = ['kind', 'type', 'fmt', 'stg', 'era', 'diff'];
  var SITES = ['main', 'learn', 'watch', 'ai', 'his', 'res'];
  var L = cfg.labels || {};
  var state = { q: '', site: 'all', page: 1, size: 24, kind: 'all', type: 'all', fmt: 'all', stg: 'all', era: 'all', diff: 'all' };
  var manifest = null;
  var shardCache = {};
  var loadToken = 0;

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function highlight(text, tokens) {
    var raw = String(text || '');
    if (!tokens || !tokens.length) return esc(raw);
    var parts = [];
    var re = new RegExp('(' + tokens.map(function (t) { return t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }).join('|') + ')', 'gi');
    var last = 0;
    var m;
    while ((m = re.exec(raw)) !== null) {
      if (m.index > last) parts.push(esc(raw.slice(last, m.index)));
      parts.push('<mark>' + esc(m[0]) + '</mark>');
      last = m.index + m[0].length;
      if (m[0].length === 0) re.lastIndex++;
    }
    if (last < raw.length) parts.push(esc(raw.slice(last)));
    return parts.join('');
  }
  function snippet(text, tokens, max) {
    var raw = String(text || '');
    if (raw.length <= max) return raw;
    var lower = raw.toLowerCase();
    var idx = -1;
    for (var i = 0; i < tokens.length; i++) {
      var p = lower.indexOf(tokens[i]);
      if (p !== -1 && (idx === -1 || p < idx)) idx = p;
    }
    if (idx < 0) return raw.slice(0, max - 1) + '…';
    var start = Math.max(0, idx - Math.floor(max / 3));
    var end = Math.min(raw.length, start + max);
    return (start > 0 ? '…' : '') + raw.slice(start, end) + (end < raw.length ? '…' : '');
  }
  function synExpand(q) {
    var qn = String(q).replace(/\s+/g, ' ');
    var compact = qn.replace(/\s+/g, '');
    var out = [];
    var groups = cfg.syn || [];
    for (var i = 0; i < groups.length; i++) {
      var g = groups[i];
      var hit = false;
      for (var j = 0; j < g.k.length; j++) {
        var k = String(g.k[j]).toLowerCase();
        if (qn.indexOf(k) !== -1 || compact.indexOf(k.replace(/\s+/g, '')) !== -1) { hit = true; break; }
      }
      if (hit) out = out.concat(g.e);
    }
    return out;
  }
  function synHits(hay, extra) {
    var c = 0;
    for (var i = 0; i < extra.length; i++) if (hay.indexOf(extra[i]) !== -1) c++;
    return c;
  }
  function score(it, tokens, q, extra) {
    var hay = (it.title + ' ' + it.summary + ' ' + (cfg.siteNames[it.site] || it.siteName || '') + ' ' + (cfg.typeNames[it.type] || it.typeName || '') + ' ' + (it.tags || []).join(' ')).toLowerCase();
    var rawOk = true;
    for (var i = 0; i < tokens.length; i++) { if (hay.indexOf(tokens[i]) === -1) { rawOk = false; break; } }
    var sh = extra.length ? synHits(hay, extra) : 0;
    if (!rawOk) return (extra.length && sh >= 2) ? sh * 2 : -1;
    var s = 1;
    var t = it.title.toLowerCase();
    if (q && t === q) s += 40;
    else if (q && t.indexOf(q) === 0) s += 18;
    else if (q && t.indexOf(q) !== -1) s += 10;
    for (var j = 0; j < tokens.length; j++) if (t.indexOf(tokens[j]) !== -1) s += 4;
    s += sh * 3;
    if (/^(path|ai|resource|short|live)$/.test(it.type || '')) s += 2;
    if (it.lang === cfg.lang) s += 2;
    return s;
  }
  function updateUrl() {
    try {
      var u = new URL(location.href);
      if (state.q.trim()) u.searchParams.set('q', state.q.trim()); else u.searchParams.delete('q');
      if (state.site !== 'all') u.searchParams.set('site', state.site); else u.searchParams.delete('site');
      for (var fi = 0; fi < FACETS.length; fi++) {
        var fk = FACETS[fi];
        if (state[fk] && state[fk] !== 'all') u.searchParams.set(fk, state[fk]); else u.searchParams.delete(fk);
      }
      if (state.page > 1 && state.q.trim()) u.searchParams.set('page', String(state.page)); else u.searchParams.delete('page');
      history.replaceState(null, '', u.pathname + (u.search ? u.search : '') + u.hash);
    } catch (e) {}
  }
  var FACET_BY_SITE = {
    main: FACETS,
    learn: ['kind', 'type', 'fmt', 'stg', 'diff'],
    watch: ['kind', 'type'],
    ai: ['kind', 'type', 'fmt', 'stg', 'diff'],
    his: ['kind', 'type', 'era', 'diff'],
    res: ['kind', 'type']
  };
  function facetVisible(key) {
    var list = FACET_BY_SITE[state.site] || FACETS;
    return list.indexOf(key) !== -1;
  }
  function normalizeFacets() {
    for (var k = 0; k < FACETS.length; k++) if (!facetVisible(FACETS[k])) state[FACETS[k]] = 'all';
  }
  function syncButtons() {
    for (var i = 0; i < siteBtns.length; i++) {
      var on = siteBtns[i].getAttribute('data-site-filter') === state.site;
      siteBtns[i].classList.toggle('is-active', on);
      siteBtns[i].setAttribute('aria-pressed', on ? 'true' : 'false');
    }
    for (var j = 0; j < facetSels.length; j++) {
      var key = facetSels[j].getAttribute('data-facet-filter');
      var lab = facetSels[j].closest('label');
      if (lab) lab.style.display = (key && facetVisible(key)) ? '' : 'none';
      if (key && state[key] !== undefined) facetSels[j].value = state[key];
    }
  }
  function facetMatch(it) {
    if (state.kind !== 'all' && (it.kind || []).indexOf(state.kind) === -1) return false;
    if (state.type !== 'all' && it.type !== state.type) return false;
    if (state.diff !== 'all' && it.diff !== state.diff) return false;
    var keys = ['fmt', 'stg', 'era'];
    for (var k = 0; k < keys.length; k++) {
      var f = keys[k];
      if (state[f] !== 'all' && (it[f] || []).indexOf(state[f]) === -1) return false;
    }
    return true;
  }
  function facetTags(it) {
    var names = cfg.facetNames || {};
    var out = [];
    var push = function (arr, map, max) {
      if (!arr || !map) return;
      var n = 0;
      for (var i = 0; i < arr.length && n < max; i++) {
        var label = map[arr[i]];
        if (label) { out.push('<span class="v5-tag">' + esc(label) + '</span>'); n++; }
      }
    };
    push(it.kind, names.kind, 2);
    push(it.fmt, names.fmt, 2);
    push(it.stg, names.stg, 1);
    push(it.era, names.era, 1);
    if (it.diff && names.diff && names.diff[it.diff]) out.push('<span class="v5-tag v5-tag-mint">' + esc(names.diff[it.diff]) + '</span>');
    return out.join('');
  }
  function applyManifestCounts() {
    if (!manifest) return;
    var langInfo = (manifest.langs && manifest.langs[cfg.lang]) || { total: 0, sites: {} };
    for (var i = 0; i < siteBtns.length; i++) {
      var b = siteBtns[i];
      var key = b.getAttribute('data-site-filter');
      var n = key === 'all' ? langInfo.total : ((langInfo.sites || {})[key] || 0);
      var label = b.getAttribute('data-label') || b.textContent.replace(/\s*\d+\s*$/, '').trim();
      b.setAttribute('data-label', label);
      b.textContent = label + ' ' + n;
    }
  }
  function shardUrl(site) { return cfg.dataBase + cfg.lang + '-' + site + '.json'; }
  function collectItems(site) {
    var list = site === 'all' ? SITES : [site];
    var out = [];
    for (var i = 0; i < list.length; i++) {
      var entry = shardCache[list[i]];
      if (entry && entry.items) out = out.concat(entry.items);
    }
    return out;
  }
  function loadNeeded() {
    var list = state.site === 'all' ? SITES : [state.site];
    var tasks = list.map(function (s) {
      if (shardCache[s] && shardCache[s].items) return Promise.resolve();
      if (shardCache[s] && shardCache[s].promise) return shardCache[s].promise;
      var obj = { items: null, promise: null };
      obj.promise = fetch(shardUrl(s)).then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.json();
      }).then(function (d) { obj.items = d.items || []; });
      shardCache[s] = obj;
      return obj.promise;
    });
    return Promise.all(tasks);
  }
  function card(it, tokens) {
    var title = highlight(it.title, tokens);
    var sum = highlight(snippet(it.summary || '', tokens, 168), tokens);
    var siteLabel = (cfg.siteNames[it.site] || it.siteName || it.site);
    var typeLabel = (cfg.typeNames[it.type] || it.typeName || it.type);
    var cls = (cfg.siteClass || {})[it.site] || '';
    return '<a class="v5-search-result" href="' + esc(it.url) + '"><h3>' + title + '</h3><p>' + sum + '</p><div class="v5-res-meta"><span class="v5-tag ' + cls + '">' + esc(siteLabel) + '</span><span class="v5-tag">' + esc(typeLabel) + '</span>' + facetTags(it) + (cfg.lang !== 'en' && it.lang === 'en' ? '<span class="v5-tag v5-tag-blue">EN</span>' : '') + '</div></a>';
  }
  function renderPicks() {
    var picks = (manifest && manifest.picks && manifest.picks[cfg.lang]) || [];
    if (!picks.length) { results.innerHTML = '<p class="v5-note">' + esc(L.emptyIndex || '') + '</p>'; return; }
    results.innerHTML = picks.map(function (it) { return card(it, []); }).join('');
    status.textContent = (L.picks || '').replace('{n}', picks.length);
    if (moreWrap) moreWrap.hidden = true;
  }
  function renderMatches(items, extra) {
    var q = state.q.trim().toLowerCase();
    var tokens = q ? q.split(/\s+/).filter(Boolean) : [];
    var ranked = [];
    for (var i = 0; i < items.length; i++) {
      var it = items[i];
      if (state.site !== 'all' && it.site !== state.site) continue;
      if (!facetMatch(it)) continue;
      var sc = score(it, tokens, q, extra);
      if (sc >= 0) ranked.push({ it: it, s: sc, order: i });
    }
    ranked.sort(function (a, b) { return b.s - a.s || a.order - b.order; });
    var total = ranked.length;
    var slice = ranked.slice(0, state.page * state.size);
    if (!slice.length) {
      var tips = (L.suggestions || []).map(function (s) {
        return '<button type="button" class="v5-chip" data-search-suggest="' + esc(s) + '">' + esc(s) + '</button>';
      }).join(' ');
      var scopeBtn = state.site !== 'all'
        ? '<div class="v5-search-exit"><strong>' + esc(L.exitScope || '') + '</strong><div class="v5-filter-bar" style="margin-top:6px"><button type="button" class="v5-chip" data-search-reset-site>' + esc(L.resetSite || '') + '</button></div></div>'
        : '';
      var words = tips ? '<div class="v5-search-exit"><strong>' + esc(L.exitWords || '') + '</strong><div class="v5-filter-bar" style="margin-top:6px">' + tips + '</div></div>' : '';
      var links = (cfg.emptyLinks || []).slice(0, 4).map(function (l) {
        return '<a class="v5-btn v5-btn-sm" href="' + esc(l.href) + '">' + esc(l.label) + '</a>';
      }).join('');
      var go = links ? '<div class="v5-search-exit"><strong>' + esc(L.exitGo || '') + '</strong><div class="v5-row" style="margin-top:6px;flex-wrap:wrap">' + links + '</div></div>' : '';
      results.innerHTML = '<div class="v5-note v5-search-empty"><strong>' + esc(L.noResultsTitle || '') + '</strong> ' + esc(L.noResultsHint || '') + scopeBtn + words + go + '</div>';
      status.textContent = (L.zero || '').replace('{q}', state.q.trim());
      if (moreWrap) moreWrap.hidden = true;
      bindSuggest();
      var resetBtn = results.querySelector('[data-search-reset-site]');
      if (resetBtn) resetBtn.addEventListener('click', function () {
        state.site = 'all'; state.page = 1; normalizeFacets(); syncButtons(); run();
      });
      return;
    }
    results.innerHTML = slice.map(function (x) { return card(x.it, tokens); }).join('');
    status.textContent = (L.found || '').replace('{total}', total).replace('{shown}', slice.length).replace('{q}', state.q.trim());
    if (moreWrap) {
      moreWrap.hidden = slice.length >= total;
      if (moreBtn) moreBtn.textContent = (L.more || '').replace('{n}', Math.min(state.size, total - slice.length));
    }
  }
  function bindSuggest() {
    var btns = results.querySelectorAll('[data-search-suggest]');
    for (var i = 0; i < btns.length; i++) {
      btns[i].addEventListener('click', function () {
        state.q = this.getAttribute('data-search-suggest') || '';
        if (input) input.value = state.q;
        state.page = 1;
        run();
      });
    }
  }
  function run() {
    var q = state.q.trim();
    updateUrl();
    syncButtons();
    if (!manifest) return;
    if (!q) { renderPicks(); return; }
    var token = ++loadToken;
    results.setAttribute('aria-busy', 'true');
    status.textContent = L.loading || '';
    loadNeeded().then(function () {
      if (token !== loadToken) return;
      results.setAttribute('aria-busy', 'false');
      renderMatches(collectItems(state.site), synExpand(q.toLowerCase()));
    }).catch(function () {
      if (token !== loadToken) return;
      results.setAttribute('aria-busy', 'false');
      results.innerHTML = '<div class="v5-note"><strong>' + esc(L.errorTitle || '') + '</strong> ' + esc(L.errorHint || '') + '</div><div class="v5-row" style="margin-top:10px"><button type="button" class="v5-btn v5-btn-primary" id="search-retry">' + esc(L.retry || '') + '</button></div>';
      status.textContent = L.errorTitle || '';
      var retry = document.getElementById('search-retry');
      if (retry) retry.addEventListener('click', function () { for (var k in shardCache) if (!shardCache[k].items) delete shardCache[k]; run(); });
    });
  }
  var timer = null;
  function onInput() {
    state.q = input ? input.value || '' : '';
    state.page = 1;
    clearTimeout(timer);
    timer = setTimeout(run, 140);
  }
  if (input) input.addEventListener('input', onInput);
  if (form) form.addEventListener('submit', function (e) { e.preventDefault(); state.q = input ? input.value || '' : ''; state.page = 1; run(); });
  for (var i = 0; i < siteBtns.length; i++) {
    siteBtns[i].addEventListener('click', function () {
      state.site = this.getAttribute('data-site-filter') || 'all';
      state.page = 1;
      normalizeFacets();
      syncButtons();
      run();
    });
  }
  for (var fs = 0; fs < facetSels.length; fs++) {
    facetSels[fs].addEventListener('change', function () {
      var key = this.getAttribute('data-facet-filter');
      if (key && State_facet(key)) state[key] = this.value || 'all';
      state.page = 1;
      run();
    });
  }
  function State_facet(k) { return FACETS.indexOf(k) !== -1; }
  if (moreBtn) moreBtn.addEventListener('click', function () { state.page++; run(); });
  window.addEventListener('popstate', function () {
    var p = new URLSearchParams(location.search);
    state.q = p.get('q') || '';
    state.site = p.get('site') || 'all';
    for (var f = 0; f < FACETS.length; f++) state[FACETS[f]] = p.get(FACETS[f]) || 'all';
    normalizeFacets();
    state.page = Math.max(1, parseInt(p.get('page') || '1', 10) || 1);
    if (input) input.value = state.q;
    syncButtons();
    run();
  });
  var params = new URLSearchParams(location.search);
  state.q = params.get('q') || '';
  state.site = params.get('site') || 'all';
  for (var fi = 0; fi < FACETS.length; fi++) state[FACETS[fi]] = params.get(FACETS[fi]) || 'all';
  normalizeFacets();
  state.page = Math.max(1, parseInt(params.get('page') || '1', 10) || 1);
  if (input && state.q) input.value = state.q;
  syncButtons();
  fetch(cfg.dataBase + 'manifest.json').then(function (r) {
    if (!r.ok) throw new Error('manifest HTTP ' + r.status);
    return r.json();
  }).then(function (m) {
    manifest = m;
    applyManifestCounts();
    run();
  }).catch(function () {
    results.innerHTML = '<div class="v5-note"><strong>' + esc(L.errorTitle || '') + '</strong> ' + esc(L.errorHint || '') + '</div>';
    status.textContent = L.errorTitle || '';
  });
})();