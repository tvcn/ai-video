# 主线 C 实跑项目包 · 小渡的工作台（45.84 秒竖屏）

> 证据等级：**L3 完整实跑** · 管线 P4（/talking-head-ugc/）· 生成日期 2026-12-31

## 1. 成片与边界

- 成片：`/assets/studio/mainlines/talking-head-ugc/C-talking-head-xiaodu-final.mp4`；海报：`/assets/studio/mainlines/talking-head-ugc/C-talking-head-xiaodu-poster.jpg`
- 规格：45.84 秒 · 1080×1920 · 24 fps · 9:16 竖屏
- 音频：AAC 192k / 48kHz · Qwen3-TTS 8 句旁白 42.64s · ACE-Step 1.5 XL 配乐低混
- 响度：−15.81 LUFS / TP −1.48 dBTP / LRA 3.10（成片实测）
- 真实证据：真实台账：tts-log.jsonl 8 条 Qwen3-TTS（Serena，合计 42.64s）全部成功；run-log.json 记录 11 条 FFmpeg 命令、8 段合成与 45.84s 终版；抽帧复核 2 张，响度复测 −15.81 LUFS；成片 5,491,609 B，sha256 7d9c444d3632f787…

**如实边界**：本片为“零条件栈”口播样片：Qwen-Image 锚点静帧 + FFmpeg 2.5D 推拉，不含视频扩散与逐字口型 lip-sync；主持人为原创虚构数字人“小渡”，未克隆任何真人；同主线另有既有 12 秒零条件样片 1 条；H3 版本不进入公开成片。B/C 档硬件未实测，不填数字。

## 2. 10 工位实跑记录

| 工位 | 状态 | 本工位真实产出 / 说明 |
| --- | --- | --- |
| 00 立项 | 完成 | 立项：45.84 秒 / 9:16 / 1080×1920 竖屏知识口播；目标人群“只有一台电脑的新手”；出镜为原创虚构 AI 数字人小渡，无真人克隆与授权风险 |
| 01 故事 | 完成 | 故事：开场自报家门 → 三个先想清楚的问题 → 一句开场/三句干货/一句行动 → 字幕试读技巧 → 零条件路线 → 先做完再升级 |
| 02 剧本 | 完成 | 剧本：定稿 8 句 42.64s 旁白（Qwen3-TTS 实测时长），逐句拆字幕，单句不超过 7.2s 读屏 |
| 03 分镜 | 完成 | 分镜：8 段竖屏构图交替——4 段“模糊背景 + 横版人物板”与 4 段“竖屏近景推拉”，顶部栏目标题 + 底部 54px 字幕安全区 |
| 04 关键帧 | 完成 | 关键帧：沿用现有 P4 Qwen-Image 2512 主持人锚点 anchor.png（原创虚构角色“小渡”），无需新增扩散模型与 LoRA |
| 05 声音 | 完成 | 声音：本地 Qwen3-TTS 12Hz 0.6B CustomVoice（Apache-2.0，Serena）生成 8 句；ACE-Step 1.5 XL（MIT）b09 配乐 0.16 低混；成片复测 −15.81 LUFS / TP −1.48 dBTP |
| 06 镜头生成 | 完成 | 镜头：零视频扩散路线——静帧 2.5D 推拉与竖屏裁切 8 段，全部由 FFmpeg 完成；规避 H3 地域条款，公开可复现 |
| 07 剪辑 | 完成 | 剪辑：FFmpeg 逐句生成 8 段音画同步片段（含尾气口），concat 拼接为 45.78s 无声视频，再混入旁白与配乐 |
| 08 混音导出 | 完成 | 混音导出：双字幕轨（中文成片字 + 英文译文 VTT）、海报帧抽取、loudnorm 到 −16 LUFS 档；QC 7/7 |
| 09 交付 | 完成 | 交付：主线实跑页、/pipelines/talking-head-ugc/ 与 /studio/ 互链；ZIP 包 mainline-c-talking-head-pack.zip 含脚本、台词、清单与说明 |

## 3. QC 7 项

| 项 | 检查 | 结果 |
| --- | --- | --- |
| Q1 | 分辨率与画幅 | 1080×1920 · 9:16 通过 |
| Q2 | 帧率 | 24/1 fps 通过 |
| Q3 | 时长 | 45.841s，落在 30–60s 口播口径通过 |
| Q4 | 视频编码 | H.264 yuv420p，faststart，通过 |
| Q5 | 音频参数 | AAC 2 声道 48kHz 192k 通过 |
| Q6 | 响度与真峰值 | −15.81 LUFS（−16±1）· TP −1.48 dBTP（≤ −1）通过 |
| Q7 | 字幕与版本 | 中文 8 条成片硬字幕 + 中/英 VTT 各 8 条，时间码从头到尾连续无重叠通过 |

## 4. 三档硬件说明

| 档位 | 说明 |
| --- | --- |
| A 档 · 24GB 参考机（已实跑） | 本机 RTX 5090 Laptop 24GB / Windows 11：Qwen3-TTS 本地 CPU 8 句 + FFmpeg 合成；本页数字均来自本次日志 |
| B 档 · 12–16GB（未实测） | 可沿用同一路线：Qwen-Image 锚点 + CPU TTS + FFmpeg，显存需求低；本页不填未实测耗时 |
| C 档 · 无独显 / 手机实拍（未实测） | 真人手机实拍 + 本地 TTS 试读 + 字幕剪辑即可完成；如做真人克隆必须先签肖像与声音授权 |

## 5. 失败与修复对照

| 现象 | 原因 | 修复 / 边界 |
| --- | --- | --- |
| 首轮男声与“小渡”形象不一致 | 试听发现声线年龄与锚点角色不匹配 | 整批改为 Serena 女声重生成 8 条，旧 take 与日志已移除，只保留最终一遍 |
| FFmpeg 滤镜链在 Windows 盘符冒号处解析失败 | fontfile/textfile 绝对路径含“C:”被当成滤镜选项 | 把字体与台词文件放项目相对路径，重新运行 8 段成功 |
| 43–52 秒长片若逐字对口型成本高 | 无本地公开可用 lip-sync 权重 | 改用零条件 2.5D 口播路线，并在页面明确“不含逐字口型”，不把静帧写成数字人表演 |

## 6. 复现与下一步

1. 先从 [主线实跑档案](https://ai.tvcn.org/studio/mainlines/talking-head-ugc/) 看视频与引用的真实日志，再打开 [管线页](https://ai.tvcn.org/pipelines/talking-head-ugc/) 与本包 `manifest.json`。
2. 逐站照 [00 立项](https://ai.tvcn.org/studio/brief/) → [09 交付](https://ai.tvcn.org/studio/deliver/) 操作；同路线可先从 [免费素材库](https://res.tvcn.org/ai-assets/) 找可复用空镜与源关键帧。
3. 本包不重复打包大体积成片，成片直链见上面；视频文件与海报的 sha256 记录在 `manifest.json` 与站内页。

---

# Mainline C run pack · Xiaodu’s Workbench (45.84 s vertical)

> Evidence grade: **L3 full run** · pipeline P4 (/talking-head-ugc/) · generated 2026-12-31

## 1. Film and boundary

- Film: `/assets/studio/mainlines/talking-head-ugc/C-talking-head-xiaodu-final.mp4`; poster: `/assets/studio/mainlines/talking-head-ugc/C-talking-head-xiaodu-poster.jpg`
- Spec: 45.84 s · 1080×1920 · 24 fps · 9:16 vertical
- Audio: AAC 192k / 48 kHz · 8 Qwen3-TTS lines (42.64 s) · ACE-Step 1.5 XL bed low in mix
- Loudness: −15.81 LUFS / TP −1.48 dBTP / LRA 3.10 (final measured)
- Real evidence: Real ledger: tts-log.jsonl has 8 Qwen3-TTS lines (Serena, 42.64 s total), all OK; run-log.json records 11 FFmpeg commands, 8 segments and a 45.84 s final; two frames inspected; measured −15.81 LUFS; final 5,491,609 B.

**Honest boundary**: This is a zero-condition talking-head sample: a Qwen-Image still anchor plus FFmpeg 2.5D moves, with no video diffusion and no word-level lip-sync. The host is an original fictional AI character (Xiaodu), not a real-person clone. A separate 12 s zero-condition sample also exists. The H3 version is not published. Tier B/C hardware is not measured and no numbers are claimed.

## 2. Ten-station run log

| Station | Status | Actual output / note |
| --- | --- | --- |
| 00 Brief | Done | Brief: 45.84 s / 9:16 / 1080×1920 knowledge talking-head for beginners with one computer; original fictional AI host Xiaodu; no real-person cloning |
| 01 Story | Done | Story: greeting → three questions to settle first → one opening / three points / one action → caption test-read → zero-condition route → finish first |
| 02 Script | Done | Script: eight final VO lines (42.64 s measured), each split into captions; longest line 7.2 s on screen |
| 03 Storyboard | Done | Storyboard: eight vertical compositions alternating four blurred-background plates and four close-up push-ins; top kicker + 54 px caption safe area |
| 04 Keyframes | Done | Keyframes: reuse the existing P4 Qwen-Image 2512 host anchor (original fictional Xiaodu); no new diffusion model or LoRA |
| 05 Voice | Done | Voice: local Qwen3-TTS 12Hz 0.6B CustomVoice (Apache-2.0, Serena) for eight lines; ACE-Step 1.5 XL (MIT) b09 bed at 0.16; final −15.81 LUFS / TP −1.48 dBTP |
| 06 Shots | Done | Shots: zero video diffusion — FFmpeg still-image 2.5D push-ins and vertical crops across eight segments; H3 avoided so the public route is reproducible |
| 07 Edit | Done | Edit: FFmpeg renders eight audio-synced segments with tail breath, concat into a 45.78 s silent cut, then mix VO and music |
| 08 Finish | Done | Finish: dual subtitle tracks (Chinese burned-in + English translation VTT), poster frame, −16 LUFS-target loudnorm; QC 7/7 |
| 09 Deliver | Done | Deliver: run page linked from the pipeline and /studio/; ZIP pack carries scripts, script text, manifest and notes |

## 3. QC 7 checks

| # | Check | Result |
| --- | --- | --- |
| Q1 | Resolution / aspect | 1080×1920 · 9:16 pass |
| Q2 | Frame rate | 24/1 fps pass |
| Q3 | Duration | 45.841 s, within the 30–60 s talking-head window — pass |
| Q4 | Video codec | H.264 yuv420p, faststart — pass |
| Q5 | Audio params | AAC stereo 48 kHz 192k — pass |
| Q6 | Loudness / true peak | −15.81 LUFS (−16±1) · TP −1.48 dBTP (≤ −1) — pass |
| Q7 | Subtitles / versions | Chinese burned-in + ZH/EN VTT, eight cues each, continuous non-overlapping timing — pass |

## 4. Three hardware tiers

| Tier | Note |
| --- | --- |
| Tier A · 24 GB reference machine (run) | This RTX 5090 Laptop 24 GB / Windows 11 machine ran local CPU Qwen3-TTS for eight lines and FFmpeg assembly; all figures come from this run log |
| Tier B · 12–16 GB (not measured) | Same route should fit (anchor still + CPU TTS + FFmpeg); no unmeasured timing is claimed here |
| Tier C · no dGPU / phone capture (not measured) | Phone-shot real presenter + local TTS test-read + caption editing works; cloning a real person requires signed likeness and voice consent first |

## 5. Failures and fixes

| Symptom | Cause | Fix / boundary |
| --- | --- | --- |
| First male voice did not match Xiaodu | Audition clashed with the host anchor | Regenerated all eight lines with Serena; discarded old takes and rebuilt the log from the final run only |
| FFmpeg filtergraph broke on the Windows drive colon | fontfile/textfile absolute paths with C: parsed as filter options | Moved font and text files to project-relative paths; all eight segments rendered |
| Word-level lip-sync would be costly at 43–52 s | No public local lip-sync weights available | Used the zero-condition 2.5D route and state “no word-level lip-sync” instead of pretending a still anchor is a performance |

## 6. Reproduce

1. Watch the [run file](https://ai.tvcn.org/en/studio/mainlines/talking-head-ugc/) and check the cited logs, then open the [pipeline page](https://ai.tvcn.org/en/pipelines/talking-head-ugc/) and this pack's `manifest.json`.
2. Follow [00 Brief](https://ai.tvcn.org/en/studio/brief/) to [09 Deliver](https://ai.tvcn.org/en/studio/deliver/) in order; free clips and stills live in the [free asset library](https://res.tvcn.org/en/ai-assets/).
3. The pack does not duplicate the large film file; hashes are in `manifest.json` and on the page.
