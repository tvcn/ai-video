# 主线 D 实跑项目包 · 回声邮局（两集）

> 证据等级：**L3 完整实跑** · 管线 P5（/vertical-drama/）· 生成日期 2026-12-31

## 1. 成片与边界

- 成片：`/films/P5-echo-post-office-ep1.mp4`；海报：`/films/P5-echo-post-office-ep1.jpg`
- 规格：36 秒 · 1080×1920 · 24 fps · 9:16 竖屏 · 每集 36 秒
- 音频：AAC 192k / 48kHz · 中文画外音旁白（第1集2句/第2集3句）· 中英 VTT
- 响度：第1集 −16.60 LUFS / TP −1.51 dBTP；第2集 −16.23 LUFS / TP −1.47 dBTP
- 真实证据：真实台账：P5 记录 4 张竖版锚点 + 12 条 5 秒竖版镜头 + 5 句 Qwen3-TTS 全部成功，0 条失败；两集成片共 16 个 5 秒级镜头切点（含片头片尾），成片页与 /drama/ 专题互链。

**如实边界**：参考机实跑为 2 集 × 36 秒 / 每集 6 镜（覆盖单集角色板—分镜—生成—混音导出全链路，短于计划 90 秒 / 16 镜的进阶规格）；旁白为画外音，不是逐字口型 lip-sync；英文为字幕译文、无英文音轨；未做真人盲评。

## 2. 10 工位实跑记录

| 工位 | 状态 | 本工位真实产出 / 说明 |
| --- | --- | --- |
| 00 立项 | 完成 | 立项：《回声邮局》竖屏悬疑短剧，9:16 / 1080×1920 / 24fps / 每集 36s，两集连载验证“拍一集—更一集”流程 |
| 01 故事 | 完成 | 故事：第1集“二十年前邮戳的旧信在墙钟响起时出现”；第2集“午夜钟摆停一秒、柜台旧信消失只留新回信”，每集一个钩子+一个悬念 |
| 02 剧本 | 完成 | 剧本：第1集 2 句旁白、第2集 3 句旁白，字幕按旁白实测时间码排布，结尾留续集钩子 |
| 03 分镜 | 完成 | 分镜：每集 2.5s 片头 + 6 镜 × 5s + 3.5s 片尾 = 36s；竖屏中近景为主，先画安全区再排字幕 |
| 04 关键帧 | 完成 | 关键帧：Qwen-Image 2512 生成 P5_VA / P5_VB / P5_VC / P5_VD 四张竖版锚点，角色与邮局场景统一 |
| 05 声音 | 完成 | 声音：Qwen3-TTS Serena 生成 5 句克制女声旁白并核对语音跨度；ACE-Step 配乐铺底；中英双语 VTT |
| 06 镜头生成 | 完成 | 镜头：LTX-2.5 生成 P5_E1_1–6 与 P5_E2_1–6 共 12 条竖版 5 秒镜头，日志 12 条全部成功 |
| 07 剪辑 | 完成 | 剪辑：FFmpeg 按 2.5/5/3.5s 切点拼成两集各 36s，画外音旁白 + 片头片尾卡；中英字幕轨 |
| 08 混音导出 | 完成 | 混音导出：H.264 / 24fps / AAC 192k / faststart；第1集 −16.60 LUFS / TP −1.51，第2集 −16.23 LUFS / TP −1.47；两集 QC 7/7 |
| 09 交付 | 完成 | 交付：/films/ 两集成片页、/drama/ 专题与管线页互链；ZIP 包含角色板说明、分镜、QC 与复现清单 |

## 3. QC 7 项

| 项 | 检查 | 结果 |
| --- | --- | --- |
| Q1 | 分辨率与画幅 | 两集均 1080×1920 · 9:16 通过 |
| Q2 | 帧率 | 两集均 24/1 fps 通过 |
| Q3 | 时长 | 第1集 36.000s / 第2集 36.000s，落在短剧单集 30–60s 样片口径通过 |
| Q4 | 视频编码 | H.264 yuv420p，faststart，通过 |
| Q5 | 音频参数 | AAC 2 声道 48kHz 192k 通过 |
| Q6 | 响度与真峰值 | 第1集 −16.60 LUFS / TP −1.51；第2集 −16.23 LUFS / TP −1.47；均在 −16±1 与 ≤ −1 dBTP 内通过 |
| Q7 | 字幕与版本 | 两集中英 VTT 与中文字幕轨齐全，时间码按旁白实测排布通过 |

## 4. 三档硬件说明

| 档位 | 说明 |
| --- | --- |
| A 档 · 24GB 参考机（已实跑） | RTX 5090 Laptop 24GB 本机完成 4 锚点 + 12 镜 + 5 句旁白 + 混音导出；两集成片规格与响度均为实测 |
| B 档 · 12–16GB（未实测） | 可改用 Wan 2.2 5B 竖版或减少每集镜头数；本页不填未实测耗时与显存 |
| C 档 · 无独显 / 实拍+剪辑（未实测） | 可做实拍短剧 + 本地剪辑与字幕；AI 只补空镜/字卡，不写成已跑 |

## 5. 失败与修复对照

| 现象 | 原因 | 修复 / 边界 |
| --- | --- | --- |
| 第1集旁白只有 2 句，容易被误当默片 | 单集 36s，信息密度不能靠堆台词 | 用片头/片尾卡和配乐撑节拍，把 2 句旁白放在 8.6s 与 27.7s 两个钩子位 |
| 画外音不是逐字口型 | 没有公开本地 lip-sync 权重与真人授权素材 | 明确标“画外音旁白”，不把侧脸/背影视作口型匹配；若需口型改走授权真人 S2V/Kandinsky 路线 |
| 两集均 36s 短于 90s 目标规格 | 参考机生成预算优先验证连载流程 | 如实登记 36s × 2 为 L3 实跑片；90s / 16 镜作为同路线扩集规格，不虚报已达到 |

## 6. 复现与下一步

1. 先从 [主线实跑档案](https://ai.tvcn.org/studio/mainlines/vertical-drama/) 看视频与引用的真实日志，再打开 [管线页](https://ai.tvcn.org/pipelines/vertical-drama/) 与本包 `manifest.json`。
2. 逐站照 [00 立项](https://ai.tvcn.org/studio/brief/) → [09 交付](https://ai.tvcn.org/studio/deliver/) 操作；同路线可先从 [免费素材库](https://res.tvcn.org/ai-assets/) 找可复用空镜与源关键帧。
3. 本包不重复打包大体积成片，成片直链见上面；视频文件与海报的 sha256 记录在 `manifest.json` 与站内页。

---

# Mainline D run pack · Echo Post Office (two episodes)

> Evidence grade: **L3 full run** · pipeline P5 (/vertical-drama/) · generated 2026-12-31

## 1. Film and boundary

- Film: `/films/P5-echo-post-office-ep1.mp4`; poster: `/films/P5-echo-post-office-ep1.jpg`
- Spec: 36 s · 1080×1920 · 24 fps · 9:16 vertical · 36 s per episode
- Audio: AAC 192k / 48 kHz · Chinese VO (2 lines ep1 / 3 lines ep2) · ZH/EN VTT
- Loudness: Ep1 −16.60 LUFS / TP −1.51 dBTP; Ep2 −16.23 LUFS / TP −1.47 dBTP
- Real evidence: Real ledger: P5 has 4 vertical anchors, 12 five-second clips and 5 Qwen3-TTS lines, all OK, zero failures. Both episodes link to the /films/ page and /drama/ hub.

**Honest boundary**: The reference run is 2 × 36 s with 6 shots per episode: it covers the character-board to mix-and-export chain but is shorter than the plan’s 90 s / 16-shot advanced spec. VO is off-screen narration, not word-level lip-sync. English is subtitle translation only, with no English audio. No human blind review was run.

## 2. Ten-station run log

| Station | Status | Actual output / note |
| --- | --- | --- |
| 00 Brief | Done | Brief: Echo Post Office vertical mystery drama, 9:16 / 1080×1920 / 24 fps / 36 s per episode; two episodes validate the episode-to-episode workflow |
| 01 Story | Done | Story: ep1 — a twenty-year-old postmark and a clock that rings; ep2 — midnight stops for a second, the old letter vanishes and a new reply remains; one hook and one cliffhanger each |
| 02 Script | Done | Script: two VO lines in ep1 and three in ep2; captions timed to measured narration; each episode ends with a continuation hook |
| 03 Storyboard | Done | Storyboard: 2.5 s title + six 5 s shots + 3.5 s end card = 36 s per episode; vertical medium close-ups with a caption safe area |
| 04 Keyframes | Done | Keyframes: Qwen-Image 2512 produced vertical anchors P5_VA / P5_VB / P5_VC / P5_VD, keeping character and post-office set consistent |
| 05 Voice | Done | Voice: Qwen3-TTS Serena for five restrained narration lines, with measured speech spans; ACE-Step bed; bilingual VTT |
| 06 Shots | Done | Shots: LTX-2.5 produced P5_E1_1–6 and P5_E2_1–6, twelve vertical 5 s clips, all logged OK |
| 07 Edit | Done | Edit: FFmpeg assembled both 36 s cuts on the 2.5/5/3.5 s grid with off-screen VO, title and end cards, and bilingual subtitle tracks |
| 08 Finish | Done | Finish: H.264 / 24 fps / AAC 192k / faststart; ep1 −16.60 LUFS / TP −1.51, ep2 −16.23 LUFS / TP −1.47; both pass QC 7/7 |
| 09 Deliver | Done | Deliver: /films/ pages, /drama/ hub and pipeline cross-links; ZIP carries character-board notes, storyboard, QC and reproduction manifest |

## 3. QC 7 checks

| # | Check | Result |
| --- | --- | --- |
| Q1 | Resolution / aspect | Both episodes 1080×1920 · 9:16 pass |
| Q2 | Frame rate | Both 24/1 fps pass |
| Q3 | Duration | Ep1 36.000 s / Ep2 36.000 s, within the 30–60 s sample window — pass |
| Q4 | Video codec | H.264 yuv420p, faststart — pass |
| Q5 | Audio params | AAC stereo 48 kHz 192k — pass |
| Q6 | Loudness / true peak | Ep1 −16.60 LUFS / TP −1.51; Ep2 −16.23 LUFS / TP −1.47; both inside −16±1 and ≤ −1 dBTP — pass |
| Q7 | Subtitles / versions | Both episodes have ZH/EN VTT and Chinese caption track, timed to measured VO — pass |

## 4. Three hardware tiers

| Tier | Note |
| --- | --- |
| Tier A · 24 GB reference machine (run) | RTX 5090 Laptop 24 GB ran four anchors, twelve clips, five VO lines and final mixes; both episodes’ specs and loudness are measured |
| Tier B · 12–16 GB (not measured) | Use Wan 2.2 5B vertical or fewer shots per episode; no unmeasured timing or VRAM is claimed here |
| Tier C · no dGPU / live-action edit (not measured) | Shoot live action and edit locally with captions; AI only fills inserts and title cards, not claimed as run |

## 5. Failures and fixes

| Symptom | Cause | Fix / boundary |
| --- | --- | --- |
| Only two VO lines in ep1 | A 36 s episode cannot be carried by dense narration alone | Used title/end cards and score for pacing; placed the two lines at 8.6 s and 27.7 s hooks |
| Off-screen narration is not lip-sync | No public local lip-sync weights or consented live footage | Label it off-screen narration; never present profile/back shots as lip-sync; a lip-sync route requires licensed live S2V/Kandinsky |
| Both episodes are 36 s, below the 90 s target spec | Reference-machine budget prioritised validating the serial workflow | Log 36 s × 2 as the L3 run and treat 90 s / 16 shots as the expansion spec for the same route — do not claim it was reached |

## 6. Reproduce

1. Watch the [run file](https://ai.tvcn.org/en/studio/mainlines/vertical-drama/) and check the cited logs, then open the [pipeline page](https://ai.tvcn.org/en/pipelines/vertical-drama/) and this pack's `manifest.json`.
2. Follow [00 Brief](https://ai.tvcn.org/en/studio/brief/) to [09 Deliver](https://ai.tvcn.org/en/studio/deliver/) in order; free clips and stills live in the [free asset library](https://res.tvcn.org/en/ai-assets/).
3. The pack does not duplicate the large film file; hashes are in `manifest.json` and on the page.
