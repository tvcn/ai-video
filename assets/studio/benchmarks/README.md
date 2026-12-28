# 《渡口的灯》V2 端到端基准数据（2026-12-27）

本目录只记录《渡口的灯》（The Ferry Lamp，V2 横屏主样片）在参考机上的真实运行数据，不含旧竖屏教学例，也不含未重跑的旧基准。

## 文件

| 文件 | 内容 |
|---|---|
| `v2-main-sample-2026-12-27.json` | 汇总：参考机、各工位耗时与峰值显存、成片规格与哈希实测、7 项 QC、已知边界 |
| `keyframes-log-2026-12-27.jsonl` | 19 条 Qwen-Image 2512 关键帧任务原始记录（5 张设定板 + 10 张首帧 + 4 张返工候选） |
| `takes-log-2026-12-27.jsonl` | 25 条 LTX-2.5 镜头任务原始记录（首轮 24 条 + S03 无人物重跑 1 条） |
| `audio-logs-2026-12-27.json` | Qwen3-TTS 15 take、ACE-Step 2 take、faster-whisper 校准与自制音效资产日志 |
| `finish-logs-2026-12-27.json` | 后期计时、loudnorm 两遍读数、成片 QC 与 ffprobe |
| `stage-summary-2026-12-27.csv` | 各工位模型、许可、条数、耗时、显存汇总表 |
| `ai-review-2026-12-27.md` | 脚本质检 + AI 抽帧走查记录（不是真人观看测试或人工盲评） |

## 参考机

Intel Core Ultra 9 275HX · 63.4 GB RAM · NVIDIA GeForce RTX 5090 Laptop 24,463 MiB · 驱动 621.47 · Windows 11 · ComfyUI 0.50.0 · FFmpeg 9.0.1 · Node v26.8.1。

## 口径

- `elapsed_s` 为 ComfyUI `execution_start → execution_success` 的 GPU 执行时间；`queue_s` 为提交到开跑的排队时间（共享队列），两者分开统计。
- 峰值显存为 `nvidia-smi` 整卡轮询采样，包含桌面空载占用；不同工位直接对比峰值，不换算“净增”。
- 图像 1280×720（横屏），视频原生 1280×704 / 121 帧 / 24 fps / 5.04 秒，硬切为 5.000 秒；成片 1920×1080 / 24 fps / 50.000 秒。
- 关键帧、旁白为 Apache-2.0 模型，配乐 ACE-Step 1.5 为 MIT；视频主线 LTX-2.5 为附条件免费商用（合并年营收 < US$10M、不得直接竞争、按要求 AI 披露，已按官方条款登记）；零条件兜底为 Wan 2.2 5B（Apache-2.0，本轮未启用）。MiniMax H3 本片未使用（仅非美欧英韩且营收 <US$20M 可用，须署名 “Powered by MiniMax H3”）。
- 没有真人盲评；所有观感结论均为 AI 抽帧与短段播放走查。未重跑的项不补数字。

## 重跑

命令与逐站日志见站点 `/studio/run/` 与 `assets/studio/sample/`；关键帧/镜头任务由 `scripts/run-comfy-workflow.mjs` 调用 `workflows/` 下的 API 工作流，后期由 `scripts/render-cut.mjs`、`mix-audio.mjs`、`qc-report.mjs` 完成。