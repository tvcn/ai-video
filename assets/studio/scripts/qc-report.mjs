#!/usr/bin/env node
// 实战片场 · 成片 QC：ffprobe 规格核对 + loudnorm 实测 + SRT 字幕核对，生成 qc.md 草稿与 qc.json。
// 用法：
//   node qc-report.mjs --file build/final.mp4 --timeline timeline.json --srt build/final.srt --out build/qc.md [--json build/qc.json]
// 判定基线：读取 timeline.grade（画幅/帧率/时长/码率区间）与 timeline.subtitles；
//           固定检查 H.264 High / AAC 192k 48kHz 立体声 / −14±1 LUFS / TP ≤ −1 dBTP / 字幕对齐。
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';

function args(argv) {
  const o = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    if (argv[i].startsWith('--')) o[argv[i].slice(2)] = argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[++i] : true;
    else o._.push(argv[i]);
  }
  return o;
}
const o = args(process.argv.slice(2));
if (!o.file || !o.timeline || !o.out) {
  console.error('用法: node qc-report.mjs --file build/final.mp4 --timeline timeline.json --srt build/final.srt --out build/qc.md');
  process.exit(2);
}
const file = path.resolve(o.file);
const tl = JSON.parse(fs.readFileSync(o.timeline, 'utf8'));
const D = Number(tl.duration_s);
const probe = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-print_format', 'json', '-show_format', '-show_streams', file], { encoding: 'utf8' }));
const v = probe.streams.find((s) => s.codec_type === 'video');
const a = probe.streams.find((s) => s.codec_type === 'audio');
const fmt = probe.format;
const duration = Number(fmt.duration);
const fps = v && v.r_frame_rate ? v.r_frame_rate.split('/').reduce((x, y) => (Number(y) ? x / Number(y) : x)) : 0;

// loudnorm 第一遍（测量）
let lnRaw = '', ln = null;
const lr = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', file, '-af', 'loudnorm=I=-14:TP=-1:LRA=11:print_format=json', '-f', 'null', '-'], { encoding: 'utf8' });
lnRaw = (lr.stderr || '') + (lr.stdout || '');
const blocks = [...lnRaw.matchAll(/\{[\s\S]*?\}/g)].map((m) => m[0]);
for (const b of blocks.reverse()) {
  try { const j = JSON.parse(b); if ('input_i' in j) { ln = j; break; } } catch { /* keep looking */ }
}

// 字幕核对
let srtEntries = 0, srtTimesOk = false, srtText = '';
const srtPath = o.srt ? path.resolve(o.srt) : null;
function parseSrt(text) {
  const out = [];
  const re = /(\d\d):(\d\d):(\d\d)[,.](\d\d\d)\s*-->\s*(\d\d):(\d\d):(\d\d)[,.](\d\d\d)/g;
  let m;
  while ((m = re.exec(text))) {
    const s = (+m[1]) * 3600 + (+m[2]) * 60 + (+m[3]) + (+m[4]) / 1000;
    const e = (+m[5]) * 3600 + (+m[6]) * 60 + (+m[7]) + (+m[8]) / 1000;
    out.push([s, e]);
  }
  return out;
}
if (srtPath && fs.existsSync(srtPath)) {
  srtText = fs.readFileSync(srtPath, 'utf8');
  const cues = parseSrt(srtText);
  srtEntries = cues.length;
  srtTimesOk = cues.length === tl.subtitles.length && cues.every(([s, e], i) => Math.abs(s - tl.subtitles[i].start_s) <= 0.11 && Math.abs(e - tl.subtitles[i].end_s) <= 0.11);
}

const videoKbps = v && v.bit_rate ? Number(v.bit_rate) / 1000 : (Number(fmt.bit_rate) - (a && a.bit_rate ? Number(a.bit_rate) : 0)) / 1000;
const audioKbps = a && a.bit_rate ? Number(a.bit_rate) / 1000 : 0;
const loudI = ln ? Number(ln.input_i) : null;
const truePeak = ln ? Number(ln.input_tp) : null;
const profile = v && (v.profile || '');
const G = tl.grade || {};
const EW = Number(G.width || 1080), EH = Number(G.height || 1920), EFPS = Number(G.fps || 30);
const BR = Array.isArray(G.video_bitrate_mbps) ? G.video_bitrate_mbps : [10, 14];
const BMIN = Number(BR[0]) * 1000, BMAX = Number(BR[1]) * 1000;
const checks = [
  { id: 1, name: '分辨率', expect: `${EW}×${EH}`, actual: v ? `${v.width}×${v.height}` : '无视频流', pass: !!v && v.width === EW && v.height === EH },
  { id: 2, name: '帧率', expect: `${EFPS}fps`, actual: fps ? `${fps.toFixed(2)}fps (${v.r_frame_rate})` : '未知', pass: Math.abs(fps - EFPS) < 0.05 },
  { id: 3, name: '时长', expect: `${D}±1s`, actual: `${duration.toFixed(3)}s`, pass: Math.abs(duration - D) <= 1.0 },
  { id: 4, name: '视频编码/码率', expect: `H.264 High · ${BR[0]}–${BR[1]} Mbps`, actual: `${v ? v.codec_name : '—'} ${profile} · ${videoKbps ? videoKbps.toFixed(0) + ' kbps' : '—'}`, pass: !!v && v.codec_name === 'h264' && /High/i.test(profile) && videoKbps >= BMIN && videoKbps <= BMAX },
  { id: 5, name: '音频编码/参数', expect: 'AAC 192k · 48kHz · 立体声', actual: a ? `${a.codec_name} ${audioKbps ? audioKbps.toFixed(0) + ' kbps' : '—'} · ${a.sample_rate}Hz · ${a.channels}ch` : '无音频流', pass: !!a && a.codec_name === 'aac' && Math.abs(audioKbps - 192) <= 24 && Number(a.sample_rate) === 48000 && Number(a.channels) === 2 },
  { id: 6, name: '响度与真峰值', expect: '−14±1 LUFS · TP ≤ −1 dBTP', actual: ln ? `${loudI} LUFS · ${truePeak} dBTP (LRA ${ln.input_lra})` : 'loudnorm 未返回', pass: !!ln && Math.abs(loudI + 14) <= 1.0 && truePeak <= -0.95 },
  { id: 7, name: '字幕条数与时间码', expect: `${tl.subtitles.length} 条，与旁白入出点一致（±0.11s）`, actual: srtPath ? (fs.existsSync(srtPath) ? `${srtEntries} 条 · ${srtTimesOk ? '对齐' : '未对齐/不符'}` : '缺 final.srt') : '未提供 --srt', pass: srtEntries === tl.subtitles.length && srtTimesOk },
];
const passed = checks.filter((c) => c.pass).length;
const all = passed === checks.length;
const md = [];
md.push('# QC 报告（qc-report.mjs 自动生成草稿）', '');
md.push(`- 文件：\`${path.basename(file)}\` · ${(Number(fmt.size) / 1048576).toFixed(2)} MB · 生成时间 ${new Date().toISOString()}`);
md.push(`- 结论：**${all ? `全部通过（${passed}/${checks.length}）` : `有未通过项（${passed}/${checks.length}）`}**`, '');
md.push('| # | 检查项 | 期望 | 实测 | 结果 |', '| --- | --- | --- | --- | --- |');
for (const c of checks) md.push(`| ${c.id} | ${c.name} | ${c.expect} | ${c.actual} | ${c.pass ? '✅ 通过' : '❌ 未通过'} |`);
md.push('', '## ffprobe 摘要', '```json', JSON.stringify({ format: fmt, video: v && { codec: v.codec_name, profile: v.profile, width: v.width, height: v.height, r_frame_rate: v.r_frame_rate, nb_frames: v.nb_frames, bit_rate: v.bit_rate, pix_fmt: v.pix_fmt }, audio: a && { codec: a.codec_name, sample_rate: a.sample_rate, channels: a.channels, bit_rate: a.bit_rate } }, null, 2), '```', '');
md.push('## loudnorm 第一遍原始读数', '```json', ln ? JSON.stringify(ln, null, 2) : '（解析失败）', '```', '');
md.push('> 说明：本报告只核对技术规格与响度，不评价表演/画面审美；审美与 AI 痕迹请人工复看成片。', '');
const outMd = path.resolve(o.out);
fs.mkdirSync(path.dirname(outMd), { recursive: true });
fs.writeFileSync(outMd, md.join('\n') + '\n', 'utf8');
if (o.json) fs.writeFileSync(path.resolve(o.json), JSON.stringify({ file, checks, passed, total: checks.length, all_pass: all, ffprobe: probe, loudnorm: ln }, null, 2) + '\n', 'utf8');
console.log(JSON.stringify({ out: outMd, passed, total: checks.length, all_pass: all, checks }, null, 2));
process.exit(all ? 0 : 1);