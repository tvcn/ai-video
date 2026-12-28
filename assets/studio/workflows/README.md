# 实战片场 · ComfyUI 工作流包（API 格式）

本目录是《渡口的灯》（The Ferry Lamp，V2 横屏主样片）主路线的 4 个 **ComfyUI API 格式** 工作流，再加 `models.json` 与这份说明，共 6 个文件。它们不是截图教程，而是可直接提交到本机 ComfyUI（`http://127.0.0.1:8188/prompt`）的节点图。

- 格式：每个 JSON 的键是节点 id，值是 `{class_type, inputs}`；没有 `_meta`、没有注释，可原样作为 `{"prompt": <文件内容>}` 的 `prompt` 字段提交。
- 用法：在资料包中用 `scripts/run-comfy-workflow.mjs` 提交；替换提示词、seed 与首帧文件名即可。
- 模型大小、放置目录与许可限制见 `models.json` 与站点 `stack/models/`、`stack/licenses/`。

## 文件清单

| 文件 | 用途 | 主模型 / 关键依赖 | 默认规格 | 许可提示 |
| --- | --- | --- | --- | --- |
| `qwen-image-2512-t2i-1280x720.json` | 关键帧与设定板（成片实跑模型） | Qwen-Image 2512 FP8 + Lightning 4steps LoRA + Qwen2.5-VL 7B + Qwen-Image VAE | 1280×720 横屏，4 步，cfg 1.0，euler/simple | Apache-2.0，无营收/地域限制 |
| `ltx25-i2v-1280x704-5s.json` | 首帧生视频（成片主线） | LTX-2.5 22B distilled NVFP4 + Gemma4-12B + 视频/音频 VAE | 1280×704 横屏，121 帧 ≈ 5.04s，24fps，带生成音轨（成片静音） | LTX 开放模型许可（附条件免费商用）：合并实体年营收 < US$10M；不得做直接竞争产品；按要求 AI 披露；须登记 |
| `wan22-ti2v-5b-i2v-720p-5s.json` | 首帧生视频（零条件兜底 / 12–16GB 档） | Wan 2.2 TI2V-5B FP16 + umt5 + wan2.2 VAE | 1280×704 横屏，121 帧 ≈ 5.04s，24fps，无音频 | Apache-2.0，无营收/地域/署名门槛（本轮未启用） |
| `upscale-to-1920x1080.json` | 关键帧或静帧放大到 1920×1080 | 无模型（Lanczos） | 1920×1080 | 本文件原创，CC BY-SA 4.0 |
| `models.json` | V2 模型栈、文件目录与许可清单 | — | — | 不随包分发权重 |
| `README.md` | 本说明 | — | — | CC BY-SA 4.0 |

> 不在包内：旧竖屏工作流、Z-Image / FLUX.2 klein 草稿路线、MiniMax H3 工作流。MiniMax H3 本片未使用（仅非美欧英韩发布、年营收 <US$20M 且署名 “Powered by MiniMax H3” 的项目的附条件候选）；需要零条件商用请直接用 Wan 2.2 5B。

## 模型放哪里

ComfyUI 默认把权重放在 `ComfyUI/models/` 下；`models.json` 的 `folder` 列给出每个文件的子目录。参考机（`D:\ComfyUI`）已核对主模型：

| 子目录 | 文件 |
| --- | --- |
| `models/diffusion_models/` | `qwen_image_2512_fp8_e4m3fn.safetensors`、`ltx-2.5-22b-distilled-nvfp4.safetensors`、`wan2.2_ti2v_5B_fp16.safetensors` |
| `models/text_encoders/` | `qwen_2.5_vl_7b_fp8_scaled.safetensors`、`gemma4-12b-with-proj-ltx-2.5-int8-convrot.safetensors`、`umt5_xxl_fp8_e4m3fn_scaled.safetensors` |
| `models/vae/` | `qwen_image_vae.safetensors`、`ltx-2.5-video-vae-bf16.safetensors`、`ltx-2.5-audio-vae-bf16.safetensors`、`wan2.2_vae.safetensors` |
| `models/loras/` | `Qwen-Image-2512-Lightning-4steps-V1.0-fp32.safetensors` |

旁白 `Qwen3-TTS-12Hz-0.6B-CustomVoice` 是独立目录（参考机 `D:\aigc\models\`）；配乐 `ACE-Step 1.5 turbo` 与语音回核 `faster-whisper small` 的许可与位置见 `models.json`。

## 首帧文件放哪里

`LoadImage` 读取的是 `ComfyUI/input/` 目录里的文件名。两个视频工作流默认写 `first-frame.png`；实跑时把选中的 KF-Sxx 首帧复制为 `D:\ComfyUI\input\first-frame.png`（或改 JSON 里 `LoadImage.inputs.image`）。`upscale-to-1920x1080.json` 默认读 `input.png`。

## 各工作流改哪里

### 文生图（1 个）
- 改节点 `5` 的 `inputs.text` 正向词，节点 `6` 的 `inputs.text` 负面词（默认示例是 `[KF-S01]` 黄昏渡口挂灯）。
- 改节点 `8` 的 `seed`（默认 20261234）。
- 输出在 `ComfyUI/output/studio/`，前缀 `qwen_image_2512`。

### 图生视频（2 个）
- 改节点 `0`（`LoadImage`）的 `image`。
- 改提示词：LTX-2.5 节点 `5` 正向 + 节点 `6` 负面（英文）；Wan 2.2 节点 `4` 正向 + 节点 `5` 负面（默认示例是 `[S01]` 缓慢推近渡口与煤油灯）。
- 改 seed：LTX 节点 `14`、Wan 节点 `8`（默认 20261341）。
- 时长：`length=121` 为 121 帧 ≈ 5.04s @ 24fps（4s 用 `97`、3s 用 `73`）；成片剪辑时硬切为 5.000s。
- LTX 会生成音轨；工位 06 规则是导出成片前把视频音轨静音，全片声音统一走工位 05 的四轨。Wan 2.2 无音轨。

## 常见红节点 / 显存说明

- **红节点（missing node）**：只使用 ComfyUI 内置节点；若出现红节点，先把 ComfyUI 升级到较新版本，不需要额外 custom node。
- **模型名报错**：逐个比对 `models.json` 的 `file` 字段与本机 `ComfyUI/models/<folder>/`，大小写、连字符、量化后缀必须一字不差。
- **24GB 显存**：参考机为 RTX 5090 Laptop 24,463 MiB。实测峰值：Qwen-Image 2512 关键帧 23,678 MiB、LTX-2.5 视频 23,936 MiB、ACE-Step 14,600 MiB；大模型不要并跑。
- **12–16GB**：改用 `wan22-ti2v-5b-i2v-720p-5s.json`（Apache-2.0，零条件），必要时把 `width/height/length` 降到 960×544 / 81 帧。
- **LTX-2.5 官方两段式（可选进阶）**：ComfyUI 蓝图 `Image to Video (LTX-2.5).json` 用 2× 潜空间放大 + 第二阶段精修；本包为单段 9 步 distilled 直出 1280×704，便于复现与统计。

## 许可与来源

- 工作流 JSON 由 TVCN 实战片场按 ComfyUI 内置节点整理，采用 CC BY-SA 4.0（署名：TVCN 实战片场）。
- 模型权重不随本包分发；许可归各模型发布方，核验日 2026-12-28。成片使用 LTX-2.5 附条件免费商用许可（<US$10M、不直接竞争、AI 披露），已在 `10-license-ledger.csv` 如实登记；要求零条件的新项目请改用 Wan 2.2 5B。