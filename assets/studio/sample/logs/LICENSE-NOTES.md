# 《渡口的灯》许可说明（LICENSE-NOTES）

- 日期：2026-12-27
- 性质：AI 生成样片（非真人拍摄、非真人配音、非人工盲评、非商业成片交付）；仅本地演示，不上传、不发布。
- 许可选择顺序：**可免费商用（允许附条件，但须逐项登记核对）→ 范围内画质/效果优先 → 同档看管线适配度、社区口碑与限制更少**；Apache-2.0 / MIT 保持为零条件降级。

| 资产 | 模型 / 来源 | 许可 | 商用口径与限制 |
|---|---|---|---|
| 镜头画面 | LTX-2.5 i2v（1280×704 原生，后期放大 1920×1080） | LTX-2.5 许可 | 实体年营收未超约 US$10M 门槛可免费商用；以官方最新条款为准 |
| 关键帧 | Qwen-Image 2512 | Apache-2.0 | 免费商用；保留许可声明 |
| 旁白 | Qwen3-TTS 0.6B CustomVoice（CPU） | Apache-2.0 | 免费商用；合成语音，非真人配音 |
| 配乐 | ACE-Step 1.5 turbo | MIT | 免费商用；instrumental、无 vocals |
| 环境声 / 音效 | Python numpy/scipy 程序化合成 | 项目原创 | 无第三方采样，可随片商用 |
| ASR 自检 | faster-whisper small | MIT（Whisper MIT） | 仅用于听写核对 |
| 字体 | LXGW WenKai Medium v1.530 | SIL OFL 1.1 | 免费商用，可渲染/嵌入；再分发字体文件须附 OFL 文本 |

未进入成片的模型：MiniMax H3 本片未使用（其附条件免费条款排除美欧英韩发布、限年营收 <US$20M 并须署名 “Powered by MiniMax H3”）；Wan 2.2 仅作零条件兜底候选。SeedVR2 本轮未接入、未使用。逐项证据见 `license-ledger.csv` 与本机 `10_logs/`。
