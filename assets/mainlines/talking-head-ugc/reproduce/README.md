# C 主线复现说明

本目录是 C 主线 45.84 秒竖屏口播成片的真实脚本与本次运行日志（2026-12-31）。

1. `tts.py`：本地 Qwen3-TTS 12Hz 0.6B CustomVoice（Apache-2.0），Serena 音色，8 句台词。运行前按脚本顶部注释设置 TTS 虚拟环境与模型目录、输出目录；成功后生成 8 条 wav 与 tts-log.jsonl。
2. `assemble.mjs`：FFmpeg 8 段合成。把 P4 锚点 `anchor.png` 放到 `assets/studio/mainlines/talking-head-ugc/anchor.png` 相对位置，把 ACE-Step 配乐放到 `assets/audio-demos/acestep/b09-5203.mp3`，字体文件 `font.ttc`（LXGW WenKai / 同类中文字体）复制到工作目录 `work/font.ttc`；按脚本顶部注释传工作目录运行。
3. 两份字幕 `C-talking-head-xiaodu-zh.vtt` / `-en.vtt` 已随站内成片页提供；`tts-log.jsonl` 与 `run-log.json` 是本次实跑原始日志（时长、命令、sha256），未重写。
4. 模型许可：Qwen-Image 2512（Apache-2.0）、Qwen3-TTS 0.6B（Apache-2.0）、ACE-Step 1.5 XL（MIT）；FFmpeg 作为工具使用。无视频扩散模型、无 H3 输出、无真人克隆。
