#!/usr/bin/env node
// 实战片场 · 五轨混音：按 timeline.json 把旁白、音效、音乐、环境声摆到时间码上，输出 mix.wav（48kHz / 24bit / 立体声）。
// 用法：
//   node mix-audio.mjs --timeline timeline.json --audio 05_audio --out build/mix.wav [--log mix-audio.log]
// 约定（--audio 目录）：
//   bgm.wav（BGM，按 timeline.music.gain_db 与首尾淡入淡出）
//   amb_rain.wav（环境声，按 timeline.ambience.gain_db 与淡入；不够长会循环）
//   vo_1.wav / vo_2.wav / vo_3.wav（每句旁白独立文件；也接受已经对齐好的整条 vo.wav，此时只按 0 秒入轨）
//   sfx_switch.wav / sfx_drawer.wav（音效文件，按 timeline.sfx[].file / start_s / gain_db 摆位）
// 说明：脚本只做摆位、增益、淡入淡出与叠加；响度归一化在工位 08 用 qc-report.mjs / loudnorm 复测。
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

function args(argv) {
  const o = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    if (argv[i].startsWith('--')) o[argv[i].slice(2)] = argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[++i] : true;
    else o._.push(argv[i]);
  }
  return o;
}
const o = args(process.argv.slice(2));
if (!o.timeline || !o.audio || !o.out) {
  console.error('用法: node mix-audio.mjs --timeline timeline.json --audio 05_audio --out build/mix.wav');
  process.exit(2);
}
const tl = JSON.parse(fs.readFileSync(o.timeline, 'utf8'));
const D = Number(tl.duration_s);
const audioDir = path.resolve(o.audio);
const out = path.resolve(o.out);
fs.mkdirSync(path.dirname(out), { recursive: true });
const inputs = [];
const filters = [];
let n = 0;
function addInput(file, opts = {}) {
  const p = path.join(audioDir, file);
  if (!fs.existsSync(p)) return null;
  const idx = n++;
  inputs.push(...(opts.loop ? ['-stream_loop', '-1'] : []), '-i', p);
  return idx;
}
function chain(idx, label, expr) {
  filters.push(`[${idx}:a]${expr}[${label}]`);
}

// 旁白：优先 vo_1..3 独立文件；否则整条 vo.wav
const voFiles = tl.voice.map((_, i) => `vo_${i + 1}.wav`);
const hasSplitVo = voFiles.every((f) => fs.existsSync(path.join(audioDir, f)));
if (hasSplitVo) {
  tl.voice.forEach((v, i) => {
    const idx = addInput(voFiles[i]);
    const ms = Math.round(Number(v.start_s) * 1000);
    chain(idx, `vo${i}`, `aresample=48000,aformat=sample_fmts=fltp:channel_layouts=stereo,adelay=${ms}|${ms},atrim=0:${D},asetpts=PTS-STARTPTS`);
  });
} else if (fs.existsSync(path.join(audioDir, 'vo.wav'))) {
  const idx = addInput('vo.wav');
  chain(idx, 'vo0', `aresample=48000,aformat=sample_fmts=fltp:channel_layouts=stereo,atrim=0:${D},asetpts=PTS-STARTPTS`);
} else throw new Error('缺少旁白文件：需要 vo_1.wav/vo_2.wav/vo_3.wav 或 vo.wav');

// 音效
const sfxChains = [];
tl.sfx.forEach((s, i) => {
  const idx = addInput(s.file);
  if (idx === null) throw new Error(`缺少音效文件：${s.file}`);
  const ms = Math.round(Number(s.start_s) * 1000);
  const gain = Number(s.gain_db || 0);
  const label = `sfx${i}`;
  chain(idx, label, `aresample=48000,aformat=sample_fmts=fltp:channel_layouts=stereo,volume=${gain}dB,adelay=${ms}|${ms},atrim=0:${D},asetpts=PTS-STARTPTS`);
  sfxChains.push(label);
});

// 环境声与音乐：timeline 的 beds[] 是真源（BGM / AMB 两项），旧的 ambience/music 字段仅作兼容覆盖
const beds = Array.isArray(tl.beds) ? tl.beds : [];
const bedOf = (id) => beds.find((b) => String(b.id || '').toUpperCase() === id) || {};
const amb = { ...bedOf('AMB'), ...(tl.ambience || {}) };
const ambIdx = addInput(amb.file || 'amb_rain.wav', { loop: true });
let ambLabel = null;
if (ambIdx !== null) {
  ambLabel = 'amb';
  const g = Number(amb.gain_db || 0), fi = Number(amb.fade_in_s || 0.5);
  chain(ambIdx, ambLabel, `aresample=48000,aformat=sample_fmts=fltp:channel_layouts=stereo,atrim=0:${D},asetpts=PTS-STARTPTS,volume=${g}dB,afade=t=in:st=0:d=${fi}`);
}

// 音乐
const mus = { ...bedOf('BGM'), ...(tl.music || {}) };
const musIdx = addInput(mus.file || 'bgm.wav', { loop: true });
let musLabel = null;
if (musIdx !== null) {
  musLabel = 'bgm';
  const g = Number(mus.gain_db || 0), fi = Number(mus.fade_in_s || 1.5), fo = Number(mus.fade_out_s || 1.5);
  chain(musIdx, musLabel, `aresample=48000,aformat=sample_fmts=fltp:channel_layouts=stereo,atrim=0:${D},asetpts=PTS-STARTPTS,volume=${g}dB,afade=t=in:st=0:d=${fi},afade=t=out:st=${Math.max(0, D - fo)}:d=${fo}`);
}

// 汇总
const labels = [];
// 旁白标签
if (hasSplitVo) tl.voice.forEach((_, i) => labels.push(`vo${i}`)); else labels.push('vo0');
labels.push(...sfxChains);
if (ambLabel) labels.push(ambLabel);
if (musLabel) labels.push(musLabel);
const mixIn = labels.map((l) => `[${l}]`).join('');
filters.push(`${mixIn}amix=inputs=${labels.length}:normalize=0:dropout_transition=0[mixraw]`);
filters.push(`[mixraw]alimiter=limit=0.89:attack=5:release=50,atrim=0:${D},asetpts=PTS-STARTPTS[mix]`);

const argv = ['-y', '-hide_banner', '-loglevel', 'error', ...inputs, '-filter_complex', filters.join(';'), '-map', '[mix]', '-ar', '48000', '-ac', '2', '-c:a', 'pcm_s24le', out];
const cmdLine = `ffmpeg ${argv.map((a) => (/[\s&|;()]/.test(a) ? JSON.stringify(a) : a)).join(' ')}`;
console.log('$ ' + cmdLine);
execFileSync('ffmpeg', argv, { stdio: ['ignore', 'pipe', 'pipe'] });
const pr = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration:stream=codec_name,sample_rate,channels', '-of', 'json', out], { encoding: 'utf8' }));
if (o.log) fs.writeFileSync(path.resolve(o.log), `$ ${cmdLine}\n${JSON.stringify(pr, null, 2)}\n`, 'utf8');
console.log(JSON.stringify({ out, inputs: inputs.filter((x) => x !== '-i').map((x) => path.basename(x)), tracks: labels, ffprobe: pr }, null, 2));