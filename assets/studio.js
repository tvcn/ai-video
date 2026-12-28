/* TVCN 实战片场 Studio 交互脚本（仅在 /studio/ 页面加载）
   只做两件事：进度看板（localStorage 键 tvcn.studio.progress.v1）与系统选择器（tvcn.studio.profile.v1）。
   全部在浏览器本地计算与保存：不登录、不上传、不发起任何网络请求；支持键盘与读屏（aria-pressed / aria-live）。 */
(function () {
  'use strict';

  var PROGRESS_KEY = 'tvcn.studio.progress.v1';
  var PROFILE_KEY = 'tvcn.studio.profile.v1';

  function readStore(key) {
    try {
      var raw = window.localStorage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch (e) { return null; }
  }
  function writeStore(key, val) {
    try {
      window.localStorage.setItem(key, JSON.stringify(val));
      return true;
    } catch (e) { return false; }
  }
  function clearStore(key) {
    try { window.localStorage.removeItem(key); } catch (e) { /* ignore */ }
  }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function clock() {
    var d = new Date();
    return pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds());
  }
  function parseJsonAttr(el, name) {
    try { return JSON.parse(el.getAttribute(name) || '{}'); } catch (e) { return {}; }
  }
  function fill(str, map) {
    var out = String(str == null ? '' : str);
    Object.keys(map).forEach(function (k) { out = out.split('%' + k).join(String(map[k])); });
    return out;
  }

  /* ------------------------------------------------------------------ 进度看板 */
  function initProgress(root) {
    var S = parseJsonAttr(root, 'data-strings');
    var rows = Array.prototype.slice.call(root.querySelectorAll('[data-station]'));
    var countEl = root.querySelector('[data-progress-count]');
    var barEl = root.querySelector('[data-progress-bar]');
    var barWrap = root.querySelector('[role="progressbar"]');
    var savedEl = root.querySelector('[data-progress-saved]');
    var state = { version: 1, states: {}, updatedAt: '' };

    function norm(s) { return (s === 'doing' || s === 'done') ? s : 'todo'; }

    function load() {
      var data = readStore(PROGRESS_KEY);
      state.states = {};
      state.updatedAt = '';
      if (data && typeof data === 'object' && data.states && typeof data.states === 'object') {
        rows.forEach(function (row) {
          var id = row.getAttribute('data-station');
          if (data.states[id]) state.states[id] = norm(data.states[id]);
        });
      }
      if (data && data.updatedAt) state.updatedAt = String(data.updatedAt);
    }

    function persist() {
      state.version = 1;
      state.updatedAt = new Date().toISOString();
      var ok = writeStore(PROGRESS_KEY, state);
      if (savedEl) savedEl.textContent = ok ? fill(S.saved || '', { t: clock() }) : (S.failed || '');
    }

    function paint() {
      var done = 0, doing = 0;
      rows.forEach(function (row) {
        var id = row.getAttribute('data-station');
        var st = norm(state.states[id]);
        row.setAttribute('data-active', st);
        var btns = row.querySelectorAll('.studio-tri button');
        for (var i = 0; i < btns.length; i++) {
          btns[i].setAttribute('aria-pressed', btns[i].getAttribute('data-state') === st ? 'true' : 'false');
        }
        if (st === 'done') done++;
        if (st === 'doing') doing++;
      });
      var total = rows.length;
      if (countEl) {
        var txt = fill(S.count || '%d / %t', { d: done, t: total });
        if (doing > 0 && S.doing) txt += ' · ' + fill(S.doing, { n: doing });
        countEl.textContent = txt;
      }
      if (barEl) barEl.style.width = (total ? Math.round((done / total) * 100) : 0) + '%';
      if (barWrap) barWrap.setAttribute('aria-valuenow', String(done));
    }

    root.addEventListener('click', function (ev) {
      var t = ev.target;
      if (!t || !t.closest) return;
      var btn = t.closest('.studio-tri button');
      if (btn) {
        var row = btn.closest('[data-station]');
        if (!row) return;
        var id = row.getAttribute('data-station');
        var next = btn.getAttribute('data-state');
        state.states[id] = (norm(state.states[id]) === next) ? 'todo' : next;
        persist();
        paint();
        return;
      }
      if (t.closest('[data-progress-export]')) {
        var payload = { version: 1, exportedAt: new Date().toISOString(), updatedAt: state.updatedAt || '', states: {} };
        rows.forEach(function (r) { payload.states[r.getAttribute('data-station')] = norm(state.states[r.getAttribute('data-station')]); });
        try {
          var blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
          var url = URL.createObjectURL(blob);
          var d = new Date();
          var a = document.createElement('a');
          a.href = url;
          a.download = (S.exportName || 'studio-progress') + '-' + d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()) + '.json';
          document.body.appendChild(a);
          a.click();
          a.remove();
          window.setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
          if (savedEl) savedEl.textContent = S.exported || '';
        } catch (e) {
          if (savedEl) savedEl.textContent = S.failed || '';
        }
        return;
      }
      if (t.closest('[data-progress-reset]')) {
        if (window.confirm(S.resetConfirm || 'Reset all stations?')) {
          state.states = {};
          persist();
          paint();
          if (savedEl) savedEl.textContent = S.resetDone || '';
        }
      }
    });

    load();
    paint();
  }

  /* ------------------------------------------------------------------ 系统选择器 */
  var TIER_TEXT = {
    zh: {
      tiers: {
        A: { name: 'A 档 · 24GB 及以上显存 · 舒适线', stack: 'Ollama 或 LM Studio + ComfyUI + FFmpeg（DaVinci Resolve / Kdenlive 可选）；Qwen2.5 14B Q4_K_M / Q5_K_M；图像 Qwen-Image 2512（Apache-2.0）主线，FLUX 3 Klein（<US$5M）可作附条件备选；视频主选 LTX-2.5（附条件免费商用：年营收 <US$10M、不直接竞争、AI 披露，全球无地域排除）；非美欧英韩发布且营收 <US$20M 的对白/口型项目可用 MiniMax H3（署名 “Powered by MiniMax H3”）；零条件降级 Wan 2.2 5B / 14B 量化（Apache-2.0）；旁白 Qwen3-TTS 0.6B；音乐 ACE-Step 1.5（MIT）；字幕 faster-whisper', forbid: '4K 批量、LTX-2.5 与 H3 同时驻留、非商用/研究许可权重（FLUX.1 dev、FLUX.2 klein 9B、Qwen-Image 2.1、F5-TTS、ChatTTS、MusicGen）、H3 输出在美国/欧盟/英国/韩国发布或展示', test: 'LTX-2.5 / H3 / Wan 2.2 5B 同题 5 秒耗时与峰值显存；Qwen-Image 2512 24GB 峰值；Qwen3-TTS 安装与单句耗时' },
        'B+': { name: 'B+ 档 · 16GB 显存 · 入门线向上', stack: '在 12GB 基础上：Qwen2.5 14B Q4_K_M、Z-Image Turbo（Apache-2.0）、Wan 2.2 5B 576×1024 / 720p（Apache-2.0）、Qwen3-TTS 0.6B（CPU）、ACE-Step 1.5（MIT）、faster-whisper', forbid: 'LTX-2.5 / H3 满血视频、14B 视频批量、4K 导出、图像与音乐同时跑', test: 'Z-Image Turbo 显存峰值；Wan 2.2 5B 720p 稳定性；Qwen3-TTS 旁白耗时' },
        B: { name: 'B 档 · 12–16GB 显存 · 入门线', stack: 'Ollama 或 LM Studio + ComfyUI + FFmpeg（DaVinci Resolve 免费版 / Kdenlive 可选）+ faster-whisper；Qwen2.5 7B Q4_K_M；16GB 可试 Qwen-Image 2512 降分辨率/量化版，12GB 以 Z-Image Turbo 为主；Wan 2.2 5B 480p / 576p（Apache-2.0）、Qwen3-TTS 0.6B（CPU）、ACE-Step 1.5（MIT）', forbid: 'LTX-2.5 / H3、14B 视频模型、FLUX.1 dev 等非商用权重、同时跑图像与音乐', test: 'Wan 2.2 5B 单条 5 秒耗时与显存；Z-Image Turbo 单张出图；Qwen3-TTS CPU 单句耗时' },
        C: { name: 'C 档 · 16GB 统一内存 / 核显 · 轻量 + 云补位', stack: 'Ollama / LM Studio / MLX + 轻量图像（Z-Image Turbo 或 SDXL 轻量）+ FFmpeg + faster-whisper；Qwen 7B Q4 或 MLX 4bit；视频工位默认云端补位，Wan 2.2 5B 只做最低分辨率试片；旁白 Qwen3-TTS（CPU）', forbid: '本地完整视频流水线、本地 14B、LTX-2.5 / H3、非商用权重、长时间批量', test: '核显 / MPS 兼容性与内存压力；先跑最小样例再装大模型' },
        'C-': { name: 'C− 档 · macOS Intel · 仅文本与轻量图像', stack: '仅文本与轻量图像，或直接云补位；优先 Ollama + 轻量编辑器', forbid: '本地视频、本地 14B 与任何 10GB 以上权重', test: '先做流程练习并记录耗时，再决定是否换机或只用云端' },
        todo: { name: '待检测 · 先跑只读自检脚本', stack: '先跑 check-local-ai.ps1 / .sh，把系统、显卡、显存、内存、磁盘、工具版本六项读出来，再回来选', forbid: '在没检测前下载任何 10GB 以上模型', test: '系统、显卡、显存、内存、磁盘、工具版本' }
      },
      rules: {
        r1: '规则 1 · Windows + NVIDIA 12GB 显存 → B', r2: '规则 2 · Windows + NVIDIA 16GB 显存 → B+', r3: '规则 3 · Windows + NVIDIA 24GB 及以上 → A',
        r4: '规则 4 · macOS Apple 芯片 16GB 统一内存 → C', r5: '规则 5 · macOS Apple 芯片 32GB 及以上 → B', r6: '规则 6 · Ubuntu / Linux + NVIDIA 24GB → A',
        r6b: '规则 6 延伸 · Linux + NVIDIA 16GB → B+（同 16GB 档）', r6c: '规则 6 延伸 · Linux + NVIDIA 12GB → B（同 12GB 档）',
        r7: '规则 7 · AMD / Intel 独显或核显（含低于 12GB 显存）→ C', r7b: '规则 7 延伸 · NVIDIA 8GB 及以下显存 → C（按轻量档处理）', r8: '规则 8 · macOS Intel → C−', r9: '规则 9 · 硬件不清楚或组合不匹配 → 先检测'
      },
      labels: { stack: '推荐栈', forbid: '禁止 / 暂缓', test: '必须先测', goal: '你的目标与约束', links: '下一步' },
      goals: {
        commercial: '目标：商用交付。先过“可免费商用”门槛：允许年营收、地域、署名、AI 标识等附条件，但须逐项登记核对；过门槛后按画质/效果优先，同档看管线适配度与社区口碑，Apache/MIT 作零条件降级；LTX-2.5（<US$10M、不直接竞争、AI 披露）与 MiniMax H3（非美欧英韩、<US$20M、署名 “Powered by MiniMax H3”）逐条确认适用；FLUX.1 dev、FLUX.2 klein 9B、Qwen-Image 2.1、F5-TTS、ChatTTS、MusicGen 不进主线；交付前跑完许可台账复核。',
        hobby: '目标：个人练习。可以多试模型，但别把非商用权重用到商单；时间与显存照样记进日志。',
        learn: '目标：先学流程。用最小可跑配置把 00→09 走完一遍，再按档位升级模型。'
      },
      links: { hardware: '系统与硬件', install: '安装与联调', models: '模型与量化', licenses: '许可与合规', benchmarks: '本机基准' },
      incomplete: '还有题没选完：至少把系统、显卡、显存、内存与磁盘四项选上（不清楚可选“不清楚”）。',
      reset: '已清空，重新选 5 步即可。',
      copied: '分享链接已复制到剪贴板。',
      copyFail: '复制失败：请手动复制地址栏里的链接。',
      mismatch: '组合看起来不一致（例如 macOS 配 NVIDIA 或把统一内存填在 Windows 上），选了“硬件不清楚”的处理方式：先跑只读自检。'
    },
    en: {
      tiers: {
        A: { name: 'Tier A · 24GB+ VRAM · comfort line', stack: 'Ollama or LM Studio + ComfyUI + FFmpeg (DaVinci Resolve / Kdenlive optional); Qwen2.5 14B Q4_K_M / Q5_K_M; image Qwen-Image 2512 (Apache-2.0) as main line, FLUX 3 Klein (under US$5M) as a conditional option; video main pick LTX-2.5 (conditional free commercial: under US$10M revenue, no direct competition, AI disclosure, no regional exclusion); for dialogue/lip-sync releases outside the US/EU/UK/Korea with under US$20M revenue, MiniMax H3 (credit “Powered by MiniMax H3”); zero-condition fallback Wan 2.2 5B / quantised 14B (Apache-2.0); narration Qwen3-TTS 0.6B; music ACE-Step 1.5 (MIT); captions faster-whisper', forbid: '4K batches, LTX-2.5 and H3 loaded together, non-commercial/research weights (FLUX.1 dev, FLUX.2 klein 9B, Qwen-Image 2.1, F5-TTS, ChatTTS, MusicGen), publishing or displaying H3 output in the US/EU/UK/Korea', test: 'LTX-2.5 / H3 / Wan 2.2 5B same-prompt 5s time and peak VRAM; Qwen-Image 2512 peak on 24GB; Qwen3-TTS install and one-line timing' },
        'B+': { name: 'Tier B+ · 16GB VRAM · entry plus', stack: 'Everything in the 12GB tier plus: Qwen2.5 14B Q4_K_M, Z-Image Turbo (Apache-2.0), Wan 2.2 5B at 576×1024 / 720p (Apache-2.0), Qwen3-TTS 0.6B (CPU), ACE-Step 1.5 (MIT), faster-whisper', forbid: 'Full LTX-2.5 / H3, 14B video batches, 4K export, image and music generation at once', test: 'Peak VRAM for Z-Image Turbo; Wan 2.2 5B stability at 720p; Qwen3-TTS delivery time' },
        B: { name: 'Tier B · 12–16GB VRAM · entry line', stack: 'Ollama or LM Studio + ComfyUI + FFmpeg (DaVinci Resolve free / Kdenlive optional) + faster-whisper; Qwen2.5 7B Q4_K_M; 16GB can try Qwen-Image 2512 at lower resolution/quantised, 12GB mainly uses Z-Image Turbo; Wan 2.2 5B at 480p / 576p (Apache-2.0), Qwen3-TTS 0.6B (CPU), ACE-Step 1.5 (MIT)', forbid: 'LTX-2.5 / H3, 14B video models, non-commercial weights such as FLUX.1 dev, image and music generation at once', test: 'Time and VRAM for one 5-second Wan 2.2 5B clip; one Z-Image Turbo image; Qwen3-TTS CPU single-line timing' },
        C: { name: 'Tier C · 16GB unified / iGPU · light + cloud top-up', stack: 'Ollama / LM Studio / MLX + light image tools (Z-Image Turbo or light SDXL) + FFmpeg + faster-whisper; Qwen 7B Q4 or MLX 4bit; video stations use cloud top-up by default, Wan 2.2 5B only as a lowest-resolution trial; narration Qwen3-TTS (CPU)', forbid: 'A full local video pipeline, local 14B, LTX-2.5 / H3, non-commercial weights, long batch runs', test: 'iGPU / MPS compatibility and memory pressure; run a minimal sample before large models' },
        'C-': { name: 'Tier C− · macOS Intel · text and light images only', stack: 'Text and light images only, or cloud top-up; start with Ollama and a light editor', forbid: 'Local video, local 14B and any weight over 10GB', test: 'Practise the workflow and log time first, then decide on a new machine or cloud only' },
        todo: { name: 'To check · run the read-only check first', stack: 'Run check-local-ai.ps1 / .sh to print system, GPU, VRAM, RAM, disk and tool versions, then come back and choose again', forbid: 'Do not download any model over 10GB before checking', test: 'System, GPU, VRAM, RAM, disk, tool versions' }
      },
      rules: {
        r1: 'Rule 1 · Windows + NVIDIA 12GB VRAM → B', r2: 'Rule 2 · Windows + NVIDIA 16GB VRAM → B+', r3: 'Rule 3 · Windows + NVIDIA 24GB+ → A',
        r4: 'Rule 4 · macOS Apple silicon 16GB unified → C', r5: 'Rule 5 · macOS Apple silicon 32GB+ unified → B', r6: 'Rule 6 · Ubuntu / Linux + NVIDIA 24GB → A',
        r6b: 'Rule 6 extension · Linux + NVIDIA 16GB → B+ (same as 16GB)', r6c: 'Rule 6 extension · Linux + NVIDIA 12GB → B (same as 12GB)',
        r7: 'Rule 7 · AMD / Intel GPU or iGPU (also under 12GB VRAM) → C', r7b: 'Rule 7 extension · NVIDIA 8GB VRAM or less → C (light tier)', r8: 'Rule 8 · macOS Intel → C−', r9: 'Rule 9 · Hardware unclear or mismatched → check first'
      },
      labels: { stack: 'Recommended stack', forbid: 'Forbidden or deferred', test: 'Must test first', goal: 'Your goal and limits', links: 'Next steps' },
      goals: {
        commercial: 'Goal: commercial delivery. First pass the free-commercial gate: revenue, territory, credit and AI-disclosure conditions are allowed but must be checked and logged clause by clause; beyond the gate, quality and output lead, then pipeline fit and community reputation at equal quality, with Apache/MIT as zero-condition fallbacks; confirm LTX-2.5 (under US$10M, no direct competition, AI disclosure) or MiniMax H3 (not US/EU/UK/Korea, under US$20M, “Powered by MiniMax H3”) case by case; FLUX.1 dev, FLUX.2 klein 9B, Qwen-Image 2.1, F5-TTS, ChatTTS and MusicGen stay out; review the licence ledger before delivery.',
        hobby: 'Goal: personal practice. Try more models, but keep non-commercial weights out of paid work; still log time and VRAM.',
        learn: 'Goal: learn the workflow. Run 00→09 once on the smallest working setup, then upgrade models by tier.'
      },
      links: { hardware: 'System & hardware', install: 'Install & check', models: 'Models & quantisation', licenses: 'Licences', benchmarks: 'Benchmarks' },
      incomplete: 'Some answers are missing: pick system, GPU, VRAM and RAM/disk at least (choose “Not sure” if you do not know).',
      reset: 'Cleared. Pick the five answers again.',
      copied: 'Share link copied to the clipboard.',
      copyFail: 'Copy failed: please copy the address bar link manually.',
      mismatch: 'The combination looks inconsistent (for example macOS with NVIDIA, or unified memory on Windows); treated as “not sure”: run the read-only check first.'
    }
  };

  function decideChoose(a) {
    if (!a.os || !a.gpu || !a.vram || !a.ramdisk || !a.goal) return { tier: '', rule: '', mismatch: false, missing: true };
    if (a.os === 'unknown' || a.gpu === 'unknown' || a.vram === 'unknown' || a.ramdisk === 'unknown') return { tier: 'todo', rule: 'r9', mismatch: false };
    if (a.os === 'mac') {
      if (a.gpu === 'other') return { tier: 'C-', rule: 'r8', mismatch: false };
      if (a.gpu === 'apple') {
        if (a.vram === 'mem32') return { tier: 'B', rule: 'r5', mismatch: false };
        if (a.vram === 'mem16') return { tier: 'C', rule: 'r4', mismatch: false };
        return { tier: 'todo', rule: 'r9', mismatch: true };
      }
      return { tier: 'todo', rule: 'r9', mismatch: true };
    }
    if (a.gpu === 'other') {
      if (a.vram === 'mem16' || a.vram === 'mem32') return { tier: 'todo', rule: 'r9', mismatch: true };
      return { tier: 'C', rule: 'r7', mismatch: false };
    }
    if (a.gpu === 'nvidia') {
      if (a.vram === 'mem16' || a.vram === 'mem32') return { tier: 'todo', rule: 'r9', mismatch: true };
      if (a.vram === '24') return { tier: 'A', rule: a.os === 'linux' ? 'r6' : 'r3', mismatch: false };
      if (a.vram === '16') return { tier: 'B+', rule: a.os === 'linux' ? 'r6b' : 'r2', mismatch: false };
      if (a.vram === '12') return { tier: 'B', rule: a.os === 'linux' ? 'r6c' : 'r1', mismatch: false };
      return { tier: 'C', rule: 'r7b', mismatch: false };
    }
    return { tier: 'todo', rule: 'r9', mismatch: true };
  }

  function initChoose(root) {
    var lang = root.getAttribute('data-lang') === 'en' ? 'en' : 'zh';
    var T = TIER_TEXT[lang];
    var S = parseJsonAttr(root, 'data-strings');
    var FIELDS = ['os', 'gpu', 'vram', 'ramdisk', 'goal'];
    var VALID = {
      os: ['win', 'mac', 'linux', 'unknown'],
      gpu: ['nvidia', 'apple', 'other', 'unknown'],
      vram: ['24', '16', '12', '8', 'mem16', 'mem32', 'unknown'],
      ramdisk: ['high', 'mid', 'low', 'unknown'],
      goal: ['commercial', 'hobby', 'learn']
    };
    var resultEl = root.querySelector('[data-choose-result]');
    var msgEl = root.querySelector('[data-choose-msg]');
    var hrefs = parseJsonAttr(root, 'data-hrefs');

    function setMsg(t) { if (msgEl) msgEl.textContent = t || ''; }
    function radio(name, val) {
      var list = root.querySelectorAll('input[type="radio"][name="' + name + '"]');
      for (var i = 0; i < list.length; i++) {
        if (list[i].value === val) { list[i].checked = true; return; }
      }
    }
    function gather() {
      var a = {};
      FIELDS.forEach(function (f) {
        var el = root.querySelector('input[type="radio"][name="' + f + '"]:checked');
        a[f] = el ? el.value : '';
      });
      return a;
    }
    function buildQuery(a) {
      var p = [];
      FIELDS.forEach(function (f) { if (a[f]) p.push(f + '=' + encodeURIComponent(a[f])); });
      return p.join('&');
    }
    function syncUrl(a) {
      try {
        var q = buildQuery(a);
        var base = window.location.pathname;
        if (window.history && window.history.replaceState) window.history.replaceState(null, '', q ? (base + '?' + q + window.location.hash) : (base + window.location.hash));
      } catch (e) { /* ignore */ }
    }
    function esc(s) {
      return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    }
    function render(a, res) {
      if (!resultEl) return;
      if (res.missing) { resultEl.hidden = true; setMsg(T.incomplete); return; }
      var tier = T.tiers[res.tier];
      var goalKey = (a.goal === 'commercial' || a.goal === 'hobby' || a.goal === 'learn') ? a.goal : 'learn';
      var linkKeys = ['hardware', 'install', 'models', 'licenses', 'benchmarks'];
      var links = linkKeys.map(function (k) {
        return '<a href="' + esc(hrefs[k] || '#') + '">' + esc(T.links[k]) + ' →</a>';
      }).join('');
      var tierAttr = res.tier === 'C-' ? 'C-' : res.tier;
      resultEl.innerHTML =
        '<div class="studio-result-head">' +
          '<span class="studio-tier" data-tier="' + esc(tierAttr) + '">' + esc(res.tier) + '</span>' +
          '<div><div class="studio-tier-name">' + esc(tier.name) + '</div>' +
          '<span class="studio-tier-rule">' + esc(T.rules[res.rule] || '') + (res.mismatch ? ' · ' + esc(T.mismatch) : '') + '</span></div>' +
        '</div>' +
        '<div class="studio-result-grid">' +
          '<div class="studio-result-cell"><h4>' + esc(T.labels.stack) + '</h4><p>' + esc(tier.stack) + '</p></div>' +
          '<div class="studio-result-cell"><h4>' + esc(T.labels.forbid) + '</h4><p>' + esc(tier.forbid) + '</p></div>' +
          '<div class="studio-result-cell"><h4>' + esc(T.labels.test) + '</h4><p>' + esc(tier.test) + '</p></div>' +
          '<div class="studio-result-cell"><h4>' + esc(T.labels.goal) + '</h4><p>' + esc(T.goals[goalKey]) + '</p></div>' +
        '</div>' +
        '<div class="studio-result-links" aria-label="' + esc(T.labels.links) + '">' + links + '</div>';
      resultEl.hidden = false;
      setMsg('');
    }
    function run(updateUrl, persist) {
      var a = gather();
      var res = decideChoose(a);
      render(a, res);
      if (res.missing) return;
      if (persist) writeStore(PROFILE_KEY, { version: 1, answers: a, updatedAt: new Date().toISOString() });
      if (updateUrl) syncUrl(a);
    }

    // 1) URL 参数优先，其次 localStorage
    var fromUrl = false;
    var saved = {};
    try {
      var qs = new URLSearchParams(window.location.search);
      FIELDS.forEach(function (f) {
        var v = qs.get(f);
        if (v && VALID[f].indexOf(v) !== -1) { saved[f] = v; fromUrl = true; }
      });
    } catch (e) { /* ignore */ }
    if (!fromUrl) {
      var stored = readStore(PROFILE_KEY);
      if (stored && stored.answers && typeof stored.answers === 'object') {
        FIELDS.forEach(function (f) { if (VALID[f].indexOf(stored.answers[f]) !== -1) saved[f] = stored.answers[f]; });
      }
    }
    FIELDS.forEach(function (f) { if (saved[f]) radio(f, saved[f]); });
    var initial = gather();
    if (!decideChoose(initial).missing) run(fromUrl, !fromUrl);

    // 2) 提交（按钮或回车）
    root.addEventListener('submit', function (ev) {
      ev.preventDefault();
      run(true, true);
      if (resultEl && !resultEl.hidden) {
        try { resultEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); } catch (e) { /* ignore */ }
      }
    });
    root.addEventListener('change', function (ev) {
      if (ev.target && ev.target.type === 'radio' && decideChoose(gather()).missing === false) run(true, true);
    });
    root.addEventListener('click', function (ev) {
      var t = ev.target;
      if (!t || !t.closest) return;
      if (t.closest('[data-choose-reset]')) {
        var all = root.querySelectorAll('input[type="radio"]');
        for (var i = 0; i < all.length; i++) all[i].checked = false;
        clearStore(PROFILE_KEY);
        if (resultEl) { resultEl.hidden = true; resultEl.innerHTML = ''; }
        try { window.history.replaceState(null, '', window.location.pathname); } catch (e) { /* ignore */ }
        setMsg(T.reset);
        return;
      }
      if (t.closest('[data-choose-copy]')) {
        var a = gather();
        var q = buildQuery(a);
        var url = window.location.origin + window.location.pathname + (q ? '?' + q : '');
        function fallbackCopy() {
          try {
            var ta = document.createElement('textarea');
            ta.value = url;
            ta.setAttribute('readonly', '');
            ta.style.position = 'fixed';
            ta.style.left = '-9999px';
            document.body.appendChild(ta);
            ta.select();
            var ok = document.execCommand('copy');
            ta.remove();
            setMsg(ok ? T.copied : T.copyFail);
          } catch (e) { setMsg(T.copyFail); }
        }
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(url).then(function () { setMsg(T.copied); }, fallbackCopy);
        } else { fallbackCopy(); }
      }
    });
  }

  function boot() {
    if (typeof document === 'undefined') return;
    var p = document.querySelector('[data-studio-progress]');
    if (p) initProgress(p);
    var c = document.querySelector('[data-studio-choose]');
    if (c) initChoose(c);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();