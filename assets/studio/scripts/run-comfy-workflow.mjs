#!/usr/bin/env node
// 实战片场 · ComfyUI API 工作流执行器（无第三方依赖，Node 18+）。
// 用法：
//   node run-comfy-workflow.mjs <workflow.json> --prompt "正向提示词" [--negative "负面词"]
//        [--image first-frame.png] [--seed 42] [--width 1280 --height 704] [--length 121]
//        [--prefix studio/out] [--out ./out] [--server http://127.0.0.1:8188] [--timeout 1800]
// 说明：
//   - 自动识别本包 4 个工作流（Qwen-Image 2512、LTX-2.5、Wan 2.2 5B、放大）的正/负提示词节点；自定义工作流用 --prompt-node/--negative-node 指定。
//   - --image 会先调 ComfyUI /upload/image 上传，再写进所有 LoadImage 节点。
//   - 轮询 /history 期间用 nvidia-smi 采样显存与利用率；只读，不修改 ComfyUI 配置。
import fs from 'node:fs';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { pathToFileURL } from 'node:url';

const KNOWN = {
  'qwen-image-2512-t2i-1280x720': { pos: ['5'], neg: ['6'] },
  'ltx25-i2v-1280x704-5s': { pos: ['5'], neg: ['6'] },
  'wan22-ti2v-5b-i2v-720p-5s': { pos: ['4'], neg: ['5'] },
  'upscale-to-1920x1080': { pos: [], neg: null },
};

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function parseArgs(argv) {
  const out = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const k = a.slice(2);
      const v = argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[++i] : true;
      out[k] = v;
    } else out._.push(a);
  }
  return out;
}

function snapLength(kind, n) {
  n = Number(n);
  if (!Number.isFinite(n)) return n;
  if (kind === 'ltx' || kind === 'wan') {
    // 8n+1（LTX 97/121；Wan 81/121 亦满足 4n+1）
    return Math.round((n - 1) / 8) * 8 + 1;
  }
  return n;
}

function patchWorkflow(wf, baseName, opts) {
  const rule = KNOWN[baseName] || {};
  const posIds = opts['prompt-node'] ? [String(opts['prompt-node'])] : (rule.pos || []);
  const negIds = opts['negative-node'] ? [String(opts['negative-node'])] : (rule.neg || []);
  const isLtx = Object.values(wf).some((n) => n.class_type === 'LTXVImgToVideo');
  const isWan = Object.values(wf).some((n) => n.class_type === 'Wan22ImageToVideoLatent');
  let snapped = null;

  for (const [id, node] of Object.entries(wf)) {
    if (id.startsWith('_')) continue;
    const inp = node.inputs || {};
    const key = rule.key || 'text';
    if (posIds.includes(id) && opts.prompt !== undefined && key in inp) inp[key] = String(opts.prompt);
    if (negIds.includes(id) && opts.negative !== undefined && 'text' in inp) inp.text = String(opts.negative);
    if (opts.seed !== undefined) {
      if ('seed' in inp) inp.seed = Number(opts.seed);
      if ('noise_seed' in inp) inp.noise_seed = Number(opts.seed);
    }
    if (opts.width !== undefined && 'width' in inp) inp.width = Number(opts.width);
    if (opts.height !== undefined && 'height' in inp) inp.height = Number(opts.height);
    if (opts.prefix !== undefined && 'filename_prefix' in inp) inp.filename_prefix = String(opts.prefix);
    if (opts.length !== undefined) {
      if (isLtx) {
        if (node.class_type === 'LTXVImgToVideo' || node.class_type === 'LTXVEmptyLatentAudio') {
          if ('length' in inp) inp.length = snapLength('ltx', opts.length);
          if ('frames_number' in inp) inp.frames_number = snapLength('ltx', opts.length);
          snapped = snapLength('ltx', opts.length);
        }
      } else if (isWan && node.class_type === 'Wan22ImageToVideoLatent') {
        inp.length = snapLength('wan', opts.length);
        snapped = inp.length;
      }
    }
  }
  return { posIds, negIds, snapped };
}

async function uploadImage(server, imagePath) {
  const buf = fs.readFileSync(imagePath);
  const form = new FormData();
  form.append('image', new Blob([buf], { type: 'image/png' }), path.basename(imagePath));
  form.append('overwrite', 'true');
  const res = await fetch(`${server}/upload/image`, { method: 'POST', body: form });
  if (!res.ok) throw new Error(`upload failed HTTP ${res.status}: ${(await res.text()).slice(0, 300)}`);
  const j = await res.json();
  return j.subfolder ? `${j.subfolder}/${j.name}` : j.name;
}

function sampleGpu() {
  return new Promise((resolve) => {
    execFile('nvidia-smi', ['--query-gpu=memory.used,memory.total,utilization.gpu', '--format=csv,noheader,nounits'], { timeout: 3000 }, (err, stdout) => {
      if (err || !stdout) return resolve(null);
      const [used, total, util] = stdout.trim().split(/\s*,\s*/).map(Number);
      resolve({ used_mib: used, total_mib: total, util_pct: util });
    });
  });
}

export async function runWorkflow(options = {}) {
  const server = (options.server || 'http://127.0.0.1:8188').replace(/\/$/, '');
  const wfPath = path.resolve(options.workflow);
  const baseName = path.basename(wfPath).replace(/\.json$/, '');
  const raw = JSON.parse(fs.readFileSync(wfPath, 'utf8'));
  const wf = Object.fromEntries(Object.entries(raw).filter(([k]) => !k.startsWith('_')));
  const patch = patchWorkflow(wf, baseName, options);
  let uploaded = null;
  if (options.image) {
    uploaded = await uploadImage(server, path.resolve(options.image));
    for (const node of Object.values(wf)) {
      if (node.class_type === 'LoadImage' && node.inputs && 'image' in node.inputs) node.inputs.image = uploaded;
    }
  }
  const outDir = path.resolve(options.out || './out');
  fs.mkdirSync(outDir, { recursive: true });

  const t0 = Date.now();
  const res = await fetch(`${server}/prompt`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ prompt: wf, client_id: `tvcn-studio-${process.pid}` }),
  });
  const bodyText = await res.text();
  if (!res.ok) throw new Error(`/prompt HTTP ${res.status}: ${bodyText.slice(0, 1200)}`);
  const submitted = JSON.parse(bodyText);
  if (!submitted.prompt_id) throw new Error(`no prompt_id: ${bodyText.slice(0, 800)}`);
  const pid = submitted.prompt_id;

  const timeoutMs = Number(options.timeout || 1800) * 1000;
  let peakVram = 0, peakUtil = 0;
  let history = null;
  while (Date.now() - t0 < timeoutMs) {
    await sleep(2000);
    const g = await sampleGpu();
    if (g && g.used_mib > peakVram) peakVram = g.used_mib;
    if (g && g.util_pct > peakUtil) peakUtil = g.util_pct;
    const hr = await fetch(`${server}/history/${pid}`);
    if (!hr.ok) continue;
    const h = await hr.json();
    if (h[pid]) { history = h[pid]; break; }
  }
  const elapsed = (Date.now() - t0) / 1000;
  if (!history) throw new Error(`timeout after ${elapsed.toFixed(1)}s (prompt_id=${pid})`);
  const st = history.status || {};
  if (st.status_str === 'error') {
    const msg = JSON.stringify(st.messages || [], null, 0).slice(0, 3000);
    throw new Error(`ComfyUI execution error (${elapsed.toFixed(1)}s): ${msg}`);
  }
  const files = [];
  for (const [nodeId, out] of Object.entries(history.outputs || {})) {
    for (const key of ['images', 'videos', 'gifs', 'audio']) {
      for (const item of out[key] || []) {
        const q = new URLSearchParams({ filename: item.filename, subfolder: item.subfolder || '', type: item.type || 'output' });
        const fr = await fetch(`${server}/view?${q}`);
        if (!fr.ok) throw new Error(`/view failed for ${item.filename}: HTTP ${fr.status}`);
        const buf = Buffer.from(await fr.arrayBuffer());
        const dest = path.join(outDir, item.filename);
        fs.writeFileSync(dest, buf);
        files.push({ node: nodeId, kind: key, file: dest, bytes: buf.length });
      }
    }
  }
  return {
    prompt_id: pid, workflow: baseName, elapsed_s: Number(elapsed.toFixed(1)),
    peak_vram_mib: peakVram || null, peak_util_pct: peakUtil || null,
    uploaded_image: uploaded, snapped_length: patch.snapped, files,
  };
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (!opts._[0]) {
    console.error('用法: node run-comfy-workflow.mjs <workflow.json> --prompt "..." [--negative "..."] [--image x.png] [--seed N] [--length N] [--out dir]');
    process.exit(2);
  }
  opts.workflow = opts._[0];
  const r = await runWorkflow(opts);
  console.log(JSON.stringify(r, null, 2));
  if (!r.files.length) console.error('警告：完成但没有下载到产物，检查工作流输出节点');
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  main().catch((e) => { console.error('[FAIL] ' + (e && e.message ? e.message : e)); process.exit(1); });
}