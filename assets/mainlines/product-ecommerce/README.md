# 主线 A 实跑项目包 · 渡口冷萃茶

> 证据等级：**L3 完整实跑** · 管线 P3（/product-ecommerce/）· 生成日期 2026-12-31

## 1. 成片与边界

- 成片：`/films/P3-ferry-cold-brew-zh.mp4`；海报：`/films/P3-ferry-cold-brew-zh.jpg`
- 规格：38 秒 · 1920×1080 · 24 fps · 16:9 横屏
- 音频：AAC 192k / 48kHz · 中文旁白 5.52s · ACE-Step 24s BGM 循环
- 响度：−16.19 LUFS / TP −3.43 dBTP / LRA 7.10（中文版实测）
- 真实证据：真实台账：full-films-generation.jsonl 中 P3 记录 4 张锚点 + 6 条 5 秒镜头；被拒候选 P3_D_v1 保留在 rejected 记录，不混入成片；中英两版共用画面，各有独立旁白与字幕轨。

**如实边界**：样片规格为 38 秒横屏（覆盖 15 秒产品短片所需的立项—分镜—出片结构，时长高于 15 秒规格）；LTX-2.5 为附条件免费商用（主体合并年营收 <US$10M、非竞争、AI 披露，已逐项登记）；旁白为单声道 TTS，BGM 为 24 秒循环；未做真人盲评。

## 2. 10 工位实跑记录

| 工位 | 状态 | 本工位真实产出 / 说明 |
| --- | --- | --- |
| 00 立项 | 完成 | 立项：渡口冷萃茶，38 秒 / 1920×1080 / 24fps / 16:9 原创概念广告，中英双语发行 |
| 01 故事 | 完成 | 故事：清晨渡口 → 码头空镜 → 茶匾与倒茶 → 产品定格，单一产品卖点“低温慢萃八小时” |
| 02 剧本 | 完成 | 剧本：中文旁白“渡口冷萃茶，低温慢萃八小时，只留清甜和茶香。”5.52s；英文版独立旁白 7.52s |
| 03 分镜 | 完成 | 分镜：4s 片头卡 + 6 镜 × 5s + 4s 片尾卡，共 38s，8 个切点 |
| 04 关键帧 | 完成 | 关键帧：Qwen-Image 2512 Lightning 4-step 生成 P3_B / P3_C / P3_D 三张新锚点（另有产品原锚点 P3_A），日志 4 条 |
| 05 声音 | 完成 | 声音：Qwen3-TTS 中文/英文旁白；ACE-Step 1.5 XL 生成 24s 原创 BGM，循环铺满 38s，交叉淡化 1.5s |
| 06 镜头生成 | 完成 | 镜头：LTX-2.5 distilled nvfp4 生成 P3_F1–P3_F6 六条 5 秒镜头，日志 6 条全部成功 |
| 07 剪辑 | 完成 | 剪辑：FFmpeg 拼接片头/片尾卡与 6 条镜头，H.264 CRF 19 / yuv420p / 24fps + AAC 192k / 48kHz，+faststart |
| 08 混音导出 | 完成 | 混音导出：成片复测 −16.19 LUFS、TP −3.43 dBTP、LRA 7.10；抽帧海报与 VTT 字幕轨；QC 7/7 |
| 09 交付 | 完成 | 交付：/films/ 成片页、/pipelines/product-ecommerce/ 与主线页互链；项目包 mainline-a-product-ecommerce-pack.zip 含清单与复现说明 |

## 3. QC 7 项

| 项 | 检查 | 结果 |
| --- | --- | --- |
| Q1 | 分辨率与画幅 | 1920×1080 · 16:9 通过 |
| Q2 | 帧率 | 24/1 fps 通过 |
| Q3 | 时长 | 38.000s，落在 30–60s 完整广告口径通过 |
| Q4 | 视频编码 | H.264 yuv420p，faststart，通过 |
| Q5 | 音频参数 | AAC 2 声道 48kHz 192k 通过 |
| Q6 | 响度与真峰值 | −16.19 LUFS（−16±1）· TP −3.43 dBTP（≤ −1）通过 |
| Q7 | 字幕与版本 | 占位/中英双片与 VTT 轨齐全，中文 1 条主字幕时间码 4.9–10.6s 通过 |

## 4. 三档硬件说明

| 档位 | 说明 |
| --- | --- |
| A 档 · 24GB 参考机（已实跑） | RTX 5090 Laptop 24GB 本机完成 4 锚点 + 6 镜 + TTS + ACE-Step + FFmpeg；本页全部数字来自该机真实日志 |
| B 档 · 12–16GB（未实测） | 可改 Wan 2.2 5B I2V / 更少镜头；本页不填未实测耗时与显存数字 |
| C 档 · 无独显 / 云端补位（未实测） | 仅做分镜、字幕、剪辑与素材复用；视频生成放云端补位，不写成已跑路线 |

## 5. 失败与修复对照

| 现象 | 原因 | 修复 / 边界 |
| --- | --- | --- |
| 锚点 P3_D_v1 被拒 | 画面方向或质感未达广告标准 | 重新生成 P3_D 并通过；被拒版本留在 rejected 记录 |
| 中文旁白与 38s 片长不匹配 | 单句旁白 5.52s，整片 38s | 旁白放在 4.9–10.6s 主镜头段，其余用配乐与画面推进，不硬拉 TTS 语速 |
| BGM 只有 24s | 循环素材短于成片 | 循环铺满并做 1.5s 交叉淡化，成片复测响度后写报告 |

## 6. 复现与下一步

1. 先从 [主线实跑档案](https://ai.tvcn.org/studio/mainlines/product-ecommerce/) 看视频与引用的真实日志，再打开 [管线页](https://ai.tvcn.org/pipelines/product-ecommerce/) 与本包 `manifest.json`。
2. 逐站照 [00 立项](https://ai.tvcn.org/studio/brief/) → [09 交付](https://ai.tvcn.org/studio/deliver/) 操作；同路线可先从 [免费素材库](https://res.tvcn.org/ai-assets/) 找可复用空镜与源关键帧。
3. 本包不重复打包大体积成片，成片直链见上面；视频文件与海报的 sha256 记录在 `manifest.json` 与站内页。

---

# Mainline A run pack · Ferry Cold Brew Tea

> Evidence grade: **L3 full run** · pipeline P3 (/product-ecommerce/) · generated 2026-12-31

## 1. Film and boundary

- Film: `/films/P3-ferry-cold-brew-zh.mp4`; poster: `/films/P3-ferry-cold-brew-zh.jpg`
- Spec: 38 s · 1920×1080 · 24 fps · 16:9 landscape
- Audio: AAC 192k / 48 kHz · 5.52 s Chinese VO · 24 s ACE-Step bed looped
- Loudness: −16.19 LUFS / TP −3.43 dBTP / LRA 7.10 (Chinese cut, measured)
- Real evidence: Real ledger: full-films-generation.jsonl holds 4 P3 anchors + 6 five-second clips. Rejected candidate P3_D_v1 stays in rejected records. Chinese and English cuts share picture and have separate VO and subtitle tracks.

**Honest boundary**: The reference film is a 38 s landscape commercial (it covers the brief-to-delivery structure of the 15 s product-spot route, but runs longer than 15 s). LTX-2.5 is conditional free commercial use (combined entity revenue under US$10M, non-competing, AI disclosure, logged). The VO is mono TTS and the bed is a 24 s loop; no human blind review was run.

## 2. Ten-station run log

| Station | Status | Actual output / note |
| --- | --- | --- |
| 00 Brief | Done | Brief: Ferry Cold Brew Tea, 38 s / 1920×1080 / 24 fps / 16:9 original concept commercial, bilingual release |
| 01 Story | Done | Story: dawn pier → pier plates → tea plaque and pour → product hold; one product claim (eight-hour cold brew) |
| 02 Script | Done | Script: Chinese VO line (5.52 s); a separate English VO (7.52 s) for the English cut |
| 03 Storyboard | Done | Storyboard: 4 s title card + six 5 s shots + 4 s end card = 38 s, eight cuts |
| 04 Keyframes | Done | Keyframes: Qwen-Image 2512 Lightning 4-step produced anchors P3_B / P3_C / P3_D (plus product anchor P3_A); four anchors logged |
| 05 Voice | Done | Voice: Qwen3-TTS bilingual VO; ACE-Step 1.5 XL 24 s original bed looped across 38 s with a 1.5 s crossfade |
| 06 Shots | Done | Shots: LTX-2.5 distilled nvfp4 generated P3_F1–P3_F6; all six clips succeeded in the ledger |
| 07 Edit | Done | Edit: FFmpeg assembled cards and six clips; H.264 CRF 19 / yuv420p / 24 fps + AAC 192k / 48 kHz, faststart |
| 08 Finish | Done | Finish: measured −16.19 LUFS, TP −3.43 dBTP, LRA 7.10; poster frame and VTT track; QC 7/7 |
| 09 Deliver | Done | Deliver: /films/ page, pipeline page and this run file cross-link; ZIP pack carries manifest and reproduction notes |

## 3. QC 7 checks

| # | Check | Result |
| --- | --- | --- |
| Q1 | Resolution / aspect | 1920×1080 · 16:9 pass |
| Q2 | Frame rate | 24/1 fps pass |
| Q3 | Duration | 38.000 s, within the 30–60 s full commercial window — pass |
| Q4 | Video codec | H.264 yuv420p, faststart — pass |
| Q5 | Audio params | AAC stereo 48 kHz 192k — pass |
| Q6 | Loudness / true peak | −16.19 LUFS (−16±1) · TP −3.43 dBTP (≤ −1) — pass |
| Q7 | Subtitles / versions | Both cuts and VTT tracks present; Chinese main cue 4.9–10.6 s — pass |

## 4. Three hardware tiers

| Tier | Note |
| --- | --- |
| Tier A · 24 GB reference machine (run) | RTX 5090 Laptop 24 GB ran four anchors, six clips, TTS, ACE-Step and FFmpeg; every figure on this page comes from those logs |
| Tier B · 12–16 GB (not measured) | Use Wan 2.2 5B I2V or fewer shots; no unmeasured time or VRAM numbers are claimed here |
| Tier C · no dGPU / cloud fill (not measured) | Storyboard, subtitles, editing and asset reuse only; video generation moves to cloud fill and is not claimed as run |

## 5. Failures and fixes

| Symptom | Cause | Fix / boundary |
| --- | --- | --- |
| Anchor P3_D_v1 rejected | Direction or texture fell short of the commercial bar | Regenerated as P3_D; rejected take kept in rejected records |
| Chinese VO shorter than 38 s film | A single 5.52 s line against a 38 s runtime | Placed the line at 4.9–10.6 s and let score and picture carry the rest; did not stretch TTS |
| BGM source only 24 s | Loop shorter than the film | Looped across the film with a 1.5 s crossfade; loudness measured on the final cut |

## 6. Reproduce

1. Watch the [run file](https://ai.tvcn.org/en/studio/mainlines/product-ecommerce/) and check the cited logs, then open the [pipeline page](https://ai.tvcn.org/en/pipelines/product-ecommerce/) and this pack's `manifest.json`.
2. Follow [00 Brief](https://ai.tvcn.org/en/studio/brief/) to [09 Deliver](https://ai.tvcn.org/en/studio/deliver/) in order; free clips and stills live in the [free asset library](https://res.tvcn.org/en/ai-assets/).
3. The pack does not duplicate the large film file; hashes are in `manifest.json` and on the page.
