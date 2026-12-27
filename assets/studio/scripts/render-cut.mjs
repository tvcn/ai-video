#!/usr/bin/env node
// 实战片场 · 无剪辑软件路线：按 timeline.json 逐镜裁剪、等比铺满 timeline.grade 画幅、硬切拼接成 edit_v1.mp4。
// 用法：
//   node render-cut.mjs --timeline timeline.json --shots takes/good --out build/edit_v1.mp4
//        [--width W --height H --fps FPS] [--crf 16] [--log render-cut.log]（默认读取 timeline.grade）
// 约定：--shots 目录下放 S01.mp4 … S08.mp4（也接受小写 s01.mp4）。
// 说明：每镜静音（声音走 mix-audio.mjs 的四轨）；逐条 FFmpeg 命令打印并写入日志，不是黑箱。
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
const q = (s) => `"${String(s).replace(/"/g, '\\"')}"`;
const logLines = [];
function run(cmd, argv, cwd) {
  const line = `${cmd} ${argv.map((a) => (/[\s&|;()]/.test(a) ? q(a) : a)).join(' ')}`;
  logLines.push(`$ ${line}`);
  console.log(`$ ${line}`);
  const out = execFileSync(cmd, argv, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
  if (out && out.trim()) logLines.push(out.trim());
}

const o = args(process.argv.slice(2));
if (!o.timeline || !o.shots || !o.out) {
  console.error('用法: node render-cut.mjs --timeline timeline.json --shots takes/good --out build/edit_v1.mp4');
  process.exit(2);
}
const tl = JSON.parse(fs.readFileSync(o.timeline, 'utf8'));
const G = tl.grade || {};
const W = Number(o.width || G.width || 1080), H = Number(o.height || G.height || 1920), FPS = Number(o.fps || G.fps || 30), CRF = String(o.crf || 16);
const out = path.resolve(o.out);
const tmp = path.join(path.dirname(out), '_cuts');
fs.mkdirSync(tmp, { recursive: true });
fs.mkdirSync(path.dirname(out), { recursive: true });

const rows = [];
const concatLines = [];
for (const shot of tl.shots) {
  let src = path.resolve(o.shots, `${shot.id}.mp4`);
  if (!fs.existsSync(src)) src = path.resolve(o.shots, `${shot.id.toLowerCase()}.mp4`);
  if (!fs.existsSync(src)) throw new Error(`缺少镜头文件：${shot.id}.mp4（目录 ${path.resolve(o.shots)}）`);
  const seg = path.join(tmp, `${shot.id}.mp4`);
  const dur = Number(shot.duration_s);
  run('ffmpeg', [
    '-y', '-hide_banner', '-loglevel', 'error',
    '-i', src, '-t', String(dur), '-an',
    '-vf', `scale=${W}:${H}:force_original_aspect_ratio=increase,crop=${W}:${H},fps=${FPS},setsar=1`,
    '-c:v', 'libx264', '-preset', 'medium', '-crf', CRF, '-pix_fmt', 'yuv420p', '-r', String(FPS),
    seg,
  ], tmp);
  concatLines.push(`file '${seg.replace(/'/g, "'\\''")}'`);
  rows.push({ shot: shot.id, beat: shot.beat, duration_s: dur, source: src, segment: seg });
}
const list = path.join(tmp, 'concat.txt');
fs.writeFileSync(list, concatLines.join('\n') + '\n', 'utf8');
run('ffmpeg', ['-y', '-hide_banner', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', '-an', out], tmp);

// 核对输出
let meta = {};
try {
  const pr = execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration:stream=width,height,r_frame_rate,nb_frames', '-of', 'json', out], { encoding: 'utf8' });
  meta = JSON.parse(pr);
  logLines.push('ffprobe: ' + JSON.stringify(meta));
} catch (e) { logLines.push('ffprobe failed: ' + e.message); }
const csv = ['shot,beat,duration_s,source'];
for (const r of rows) csv.push(`${r.shot},${r.beat},${r.duration_s},"${r.source.replace(/"/g, '""')}"`);
const csvPath = path.join(path.dirname(out), 'timeline.csv');
fs.writeFileSync(csvPath, csv.join('\n') + '\n', 'utf8');
if (o.log) fs.writeFileSync(path.resolve(o.log), logLines.join('\n') + '\n', 'utf8');
console.log(JSON.stringify({ out, timeline_csv: csvPath, shots: rows.length, expected_duration_s: tl.duration_s, ffprobe: meta }, null, 2));