/* TVCN 本地 AI 视频管线：四步选型器 + 管线卡片筛选。纯前端、无依赖、无数据上传。 */
(function () {
  'use strict';

  function setupSelector() {
    var root = document.querySelector('[data-pl-selector]');
    if (!root) return;
    var strings = {};
    try { strings = JSON.parse(root.getAttribute('data-strings') || '{}'); } catch (e) { strings = {}; }
    var typeEl = root.querySelector('[data-pl-type]');
    var tierEl = root.querySelector('[data-pl-tier]');
    var marketEl = root.querySelector('[data-pl-market]');
    var revenueEl = root.querySelector('[data-pl-revenue]');
    var routeEl = root.querySelector('[data-pl-out="route"]');
    var zeroEl = root.querySelector('[data-pl-out="zero"]');
    var licenceEl = root.querySelector('[data-pl-out="licence"]');
    var cautionEl = root.querySelector('[data-pl-out="caution"]');
    var openEl = root.querySelector('[data-pl-open]');
    if (!typeEl || !tierEl || !marketEl || !revenueEl || !routeEl) return;

    var cards = {};
    Array.prototype.forEach.call(document.querySelectorAll('[data-pl-card]'), function (card) {
      if (card.dataset.id) cards[card.dataset.id] = card;
    });

    function update() {
      var slug = typeEl.value;
      var card = null;
      Object.keys(cards).some(function (id) {
        if (cards[id].dataset.slug === slug) { card = cards[id]; return true; }
        return false;
      });
      if (!card) return;
      var tier = tierEl.value;
      var market = marketEl.value;
      var revenue = revenueEl.value;
      var id = card.dataset.id || '';
      var premium = card.dataset.premium || '';
      var zero = card.dataset.zero || '';
      var budget = card.dataset.budget || '';
      var eligibleLtx = revenue === 'r1' || revenue === 'r5' || revenue === 'r10';
      var eligibleH3 = eligibleLtx || revenue === 'r20';
      var noConditions = revenue === 'rZero' || revenue === 'rOver';
      var route = '';
      var caution = '';

      if (tier === 'C') {
        route = budget;
        caution = strings.cNote || '';
      } else if (tier === 'B') {
        if (noConditions) {
          route = zero;
          caution = strings.revenueCap || '';
        } else {
          route = budget;
          caution = strings.tierNote || '';
        }
      } else {
        if (noConditions) {
          route = zero;
          caution = strings.revenueCap || '';
        } else if (market === 'allowed') {
          var h3Primary = id === 'P5' || id === 'P4' || id === 'P13';
          if (h3Primary) {
            if (eligibleH3) { route = premium; caution = strings.h3AllowedNote || ''; }
            else { route = zero; caution = strings.revenueCap || ''; }
          } else if (eligibleLtx) {
            route = premium;
            caution = premium.indexOf('H3') >= 0 ? (strings.h3AllowedNote || '') : '';
          } else {
            route = zero;
            caution = strings.revenueCap || '';
          }
        } else if (market === 'unsure') {
          // 默认与未知区域按全球公开处理：不展示 H3 输出；只有明确限定在非美欧英韩发行的路线才评估 H3 条款。
          if (id === 'P4' || id === 'P5' || id === 'P13' || premium.indexOf('H3') >= 0) {
            route = zero;
            caution = strings.unsureH3 || strings.globalNoH3 || '';
          } else if (eligibleLtx) {
            route = premium;
            caution = strings.unsureH3 || '';
          } else {
            route = zero;
            caution = strings.revenueCap || '';
          }
        } else {
          // 明确面向美欧英韩定向发行：不走 H3 地域排除路线。
          if (id === 'P4' || id === 'P5' || id === 'P13' || premium.indexOf('H3') >= 0) {
            route = zero;
            caution = (strings.globalNoH3 || '') + (eligibleLtx ? '' : ' ' + (strings.revenueCap || ''));
          } else if (eligibleLtx) {
            route = premium;
            caution = strings.globalNoH3 || '';
          } else {
            route = zero;
            caution = strings.revenueCap || '';
          }
        }
      }

      routeEl.textContent = id + ' · ' + (card.dataset.name || '') + ' — ' + route;
      if (zeroEl) zeroEl.textContent = zero;
      if (licenceEl) licenceEl.textContent = card.dataset.licence || '';
      if (cautionEl) {
        cautionEl.textContent = caution;
        cautionEl.hidden = !caution;
      }
      if (openEl) openEl.setAttribute('href', card.dataset.href || '#all-pipelines');
      root.setAttribute('data-pl-active', id + ':' + tier + ':' + market + ':' + revenue);
    }

    [typeEl, tierEl, marketEl, revenueEl].forEach(function (el) {
      el.addEventListener('change', update);
    });
    update();
  }

  function setupBrowse() {
    var root = document.querySelector('[data-pl-browse]');
    if (!root) return;
    var strings = {};
    try { strings = JSON.parse(root.getAttribute('data-strings') || '{}'); } catch (e) { strings = {}; }
    var total = Number(root.getAttribute('data-total') || 0);
    var cards = Array.prototype.slice.call(root.querySelectorAll('[data-pl-card]'));
    var chips = Array.prototype.slice.call(root.querySelectorAll('[data-pl-filter]'));
    var search = root.querySelector('[data-pl-search]');
    var status = root.querySelector('[data-pl-filter-status]');
    var empty = root.querySelector('[data-pl-empty]');
    var group = 'all';

    function apply() {
      var q = search ? String(search.value || '').trim().toLowerCase() : '';
      var shown = 0;
      cards.forEach(function (card) {
        var okGroup = group === 'all' || card.dataset.group === group;
        var hay = (card.textContent + ' ' + (card.dataset.id || '') + ' ' + (card.dataset.name || '')).toLowerCase();
        var okText = !q || q.split(/\s+/).every(function (w) { return hay.indexOf(w) >= 0; });
        var ok = okGroup && okText;
        card.hidden = !ok;
        if (ok) shown++;
      });
      if (status) {
        if (!q && group === 'all') status.textContent = strings.all || (String(shown) + ' / ' + String(total));
        else status.textContent = (strings.showing || '%x / %t').replace('%x', String(shown)).replace('%t', String(total));
      }
      if (empty) empty.hidden = shown !== 0;
    }

    chips.forEach(function (chip) {
      chip.addEventListener('click', function () {
        group = chip.getAttribute('data-pl-filter') || 'all';
        chips.forEach(function (c) {
          var on = c === chip;
          c.classList.toggle('is-active', on);
          c.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
        apply();
      });
    });
    if (search) search.addEventListener('input', apply);
    apply();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { setupSelector(); setupBrowse(); });
  } else {
    setupSelector();
    setupBrowse();
  }
})();