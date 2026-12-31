// C mainline talking-head final assembly (zero-condition stack: Qwen-Image anchor + local Qwen3-TTS + ACE-Step bed + FFmpeg).
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import crypto from 'node:crypto';

const DIR = path.resolve('generator/v5/mainline-c');
const WORK = path.join(DIR, 'work');
const OUT = path.join(DIR, 'out');
const TTS = path.join(WORK, 'tts');
fs.mkdirSync(OUT, { recursive: true });
const FF = 'ffmpeg';
const FONT = 'generator/v5/mainline-c/work/font.ttc';
const ANCHOR = path.resolve('content/local-ai-video-production/pipelines/assets/P4-talking-head-ugc/anchor.png');
const BGM = path.resolve('content/local-ai-video-production/assets/audio-demos/acestep/b09-5203.mp3');
const log = JSON.parse('[' + fs.readFileSync(path.join(DIR, 'tts-log.jsonl'), 'utf8').trim().split(/\r?\n/).join(',') + ']');
const LINES = log.map((r) => ({ ...r }));
const META = {
  c_l01: { mode: 'wide', kicker: '00 / 开场', text: '你好，我是小渡。' },
  c_l02: { mode: 'portrait', kicker: '01 / 现在就能开始', text: '如果你只有一台电脑，\n也能把 AI 视频做出来。' },
  c_l03: { mode: 'wide', kicker: '02 / 先别急着装模型', text: '别急着装一堆模型，\n先想清楚三件事。' },
  c_l04: { mode: 'wide', kicker: '03 / 三个问题', text: '第一，给谁看。\n第二，横屏还是竖屏。\n第三，你愿意花多少时间。' },
  c_l05: { mode: 'wide', kicker: '04 / 最简单的结构', text: '一句开场，三句干货，一句行动。' },
  c_l06: { mode: 'portrait', kicker: '05 / 字幕跟着旁白走', text: '每一句写成字幕，再用旁白试读；\n超过五秒，就删字。' },
  c_l07: { mode: 'wide', kicker: '06 / 零条件路线', text: '不需要昂贵的视频模型：\n本地图像 + 配音 + 剪辑，就能起步。' },
  c_l08: { mode: 'portrait', kicker: '07 / 先做完，再升级', text: '先做完一条，再升级工具。\n我是小渡，我们在片场见。' },
};
const run = { startedAt: new Date().toISOString(), commands: [], clips: [] };
function sh(args) {
  run.commands.push(['ffmpeg', ...args].join(' '));
  execFileSync(FF, args, { stdio: ['ignore', 'ignore', 'pipe'] });
}
function escFile(p) { return path.relative(path.resolve('.'), p).replace(/\\/g, '/'); }
function durOf(f) {
  const out = execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], { encoding: 'utf8' }).trim();
  return Math.round(parseFloat(out) * 1000) / 1000;
}
let cursor = 0;
const segFiles = [];
const vttLines = ['WEBVTT', ''];
for (let i = 0; i < LINES.length; i++) {
  const r = LINES[i];
  const m = META[r.id];
  const wav = path.join(TTS, `${r.id}.wav`);
  const audioDur = durOf(wav);
  const padTail = i === LINES.length - 1 ? 0.9 : 0.32;
  const segDur = Math.round((audioDur + padTail) * 1000) / 1000;
  const frames = Math.ceil(segDur * 24);
  const tf = path.join(WORK, `${r.id}.txt`);
  fs.writeFileSync(tf, m.text, 'utf8');
  const kf = path.join(WORK, `${r.id}.kicker.txt`);
  fs.writeFileSync(kf, m.kicker, 'utf8');
  const seg = path.join(OUT, `${r.id}.mp4`);
  const isWide = m.mode === 'wide';
  let vf;
  if (isWide) {
    // blurred vertical background + 16:9 anchor plate + dark lower third
    vf = `[0:v]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,boxblur=28:2,eq=brightness=-0.18:saturation=0.9[bg];` +
      `[0:v]scale=1080:608:flags=lanczos[fg];` +
      `[bg][fg]overlay=0:360[base];` +
      `[base]drawbox=x=0:y=1220:w=1080:h=700:color=black@0.42:t=fill,` +
      `drawbox=x=0:y=0:w=1080:h=190:color=black@0.30:t=fill,` +
      `drawtext=fontfile='${FONT}':textfile='${escFile(kf)}':fontsize=40:fontcolor=0xFFE08A:x=(w-text_w)/2:y=72,` +
      `drawtext=fontfile='${FONT}':textfile='${escFile(tf)}':fontsize=54:line_spacing=16:fontcolor=white:borderw=3:bordercolor=black@0.55:x=(w-text_w)/2:y=1310,` +
      `drawtext=fontfile='${FONT}':text='TVCN · 小渡口播实战':fontsize=30:fontcolor=white@0.78:x=(w-text_w)/2:y=1800,format=yuv420p[v]`;
  } else {
    // 9:16 portrait close-up with subtle Ken Burns push
    vf = `[0:v]scale=1920:1920:force_original_aspect_ratio=increase,crop=1080:1920:(iw-1080)/2-200:0,zoompan=z='1.0+0.045*on/${frames}':x='iw/2-(iw/zoom/2)':y='ih*0.45-(ih/zoom/2)':d=${frames}:s=1080x1920:fps=24[z];` +
      `[z]drawbox=x=0:y=0:w=1080:h=190:color=black@0.30:t=fill,` +
      `drawbox=x=0:y=1440:w=1080:h=480:color=black@0.42:t=fill,` +
      `drawtext=fontfile='${FONT}':textfile='${escFile(kf)}':fontsize=40:fontcolor=0xFFE08A:x=(w-text_w)/2:y=72,` +
      `drawtext=fontfile='${FONT}':textfile='${escFile(tf)}':fontsize=54:line_spacing=16:fontcolor=white:borderw=3:bordercolor=black@0.55:x=(w-text_w)/2:y=1530,` +
      `drawtext=fontfile='${FONT}':text='TVCN · 小渡口播实战':fontsize=30:fontcolor=white@0.78:x=(w-text_w)/2:y=1800,format=yuv420p[v]`;
  }
  const args = ['-y', '-v', 'error', '-loop', '1', '-framerate', '24', '-i', ANCHOR, '-i', wav,
    '-filter_complex', vf, '-map', '[v]', '-map', '1:a',
    '-af', `aresample=48000,apad=pad_dur=${padTail},atrim=0:${segDur},afade=t=in:st=0:d=0.06,afade=t=out:st=${Math.max(0, segDur - 0.18)}:d=0.18`,
    '-t', String(segDur), '-r', '24', '-c:v', 'libx264', '-preset', 'medium', '-crf', '19', '-pix_fmt', 'yuv420p',
    '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-ac', '2', seg];
  sh(args);
  const start = cursor; cursor = Math.round((cursor + segDur) * 1000) / 1000;
  segFiles.push(seg);
  run.clips.push({ id: r.id, mode: m.mode, audioSec: audioDur, segSec: segDur, startSec: start, endSec: cursor });
  const ts = (t) => { const hh = String(Math.floor(t / 3600)).padStart(2, '0'); const mm = String(Math.floor((t % 3600) / 60)).padStart(2, '0'); const ss = (t % 60).toFixed(3).padStart(6, '0'); return `${hh}:${mm}:${ss}`; };
  vttLines.push(String(i + 1), `${ts(start)} --> ${ts(cursor)}`, m.text.replace(/\n/g, ' '), '');
}
const list = path.join(WORK, 'concat.txt');
fs.writeFileSync(list, segFiles.map((f) => `file '${f.replace(/\\/g, '/')}'`).join('\n') + '\n', 'utf8');
const silent = path.join(OUT, 'video-silent.mp4');
sh(['-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', silent]);
const final = path.join(OUT, 'C-talking-head-xiaodu-final.mp4');
const bgmDur = durOf(BGM);
const total = cursor;
const fadeStart = Math.max(0, total - 1.6);
const fc = `[0:a]volume=1.0[vo];[1:a]atrim=0:${total},volume=0.16,afade=t=in:st=0:d=1.2,afade=t=out:st=${fadeStart}:d=1.4[bg];` +
  `[vo][bg]amix=inputs=2:duration=first:dropout_transition=0,loudnorm=I=-16:TP=-1.5:LRA=11[a]`;
sh(['-y', '-v', 'error', '-i', silent, '-stream_loop', '-1', '-i', BGM, '-filter_complex', fc, '-map', '0:v', '-map', '[a]',
  '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-ac', '2', '-shortest', '-movflags', '+faststart', final]);
const poster = path.join(OUT, 'C-talking-head-xiaodu-poster.jpg');
sh(['-y', '-v', 'error', '-ss', '1.2', '-i', final, '-frames:v', '1', '-q:v', '2', poster]);
fs.writeFileSync(path.join(OUT, 'C-talking-head-xiaodu-zh.vtt'), vttLines.join('\n') + '\n', 'utf8');
// English translation subtitle track
const EN = {
  c_l01: 'Hi, I am Xiaodu.',
  c_l02: 'With just one computer, you can make AI videos too.',
  c_l03: 'Do not rush into installing a pile of models. Think about three things first.',
  c_l04: 'One: who is it for? Two: landscape or vertical? Three: how much time do you have?',
  c_l05: 'Start simple: one opening, three points, one call to action.',
  c_l06: 'Write one caption per line, test-read it with the voice-over, and cut words if it runs over five seconds.',
  c_l07: 'You do not need an expensive video model: local images, voice and editing are enough to start.',
  c_l08: 'Finish one first, then upgrade your tools. I am Xiaodu. See you on set.',
};
const enLines = ['WEBVTT', ''];
for (let i = 0; i < run.clips.length; i++) {
  const c = run.clips[i];
  const ts = (t) => { const hh = String(Math.floor(t / 3600)).padStart(2, '0'); const mm = String(Math.floor((t % 3600) / 60)).padStart(2, '0'); const ss = (t % 60).toFixed(3).padStart(6, '0'); return `${hh}:${mm}:${ss}`; };
  enLines.push(String(i + 1), `${ts(c.startSec)} --> ${ts(c.endSec)}`, EN[c.id], '');
}
fs.writeFileSync(path.join(OUT, 'C-talking-head-xiaodu-en.vtt'), enLines.join('\n') + '\n', 'utf8');
run.finishedAt = new Date().toISOString();
run.durationSec = total;
run.bgm = { source: 'content/local-ai-video-production/assets/audio-demos/acestep/b09-5203.mp3', model: 'ACE-Step 1.5 XL', license: 'MIT', bgmSec: bgmDur, mixLevel: 0.16 };
run.outputs = { final: path.relative(path.resolve('.'), final).replace(/\\/g, '/'), poster: path.relative(path.resolve('.'), poster).replace(/\\/g, '/'), zhVtt: 'generator/v5/mainline-c/out/C-talking-head-xiaodu-zh.vtt', enVtt: 'generator/v5/mainline-c/out/C-talking-head-xiaodu-en.vtt' };
run.sha256 = Object.fromEntries(['C-talking-head-xiaodu-final.mp4', 'C-talking-head-xiaodu-poster.jpg'].map((n) => [n, crypto.createHash('sha256').update(fs.readFileSync(path.join(OUT, n))).digest('hex')]));
fs.writeFileSync(path.join(DIR, 'run-log.json'), JSON.stringify(run, null, 2) + '\n', 'utf8');
console.log('C ASSEMBLED', total, 'sec', final);


