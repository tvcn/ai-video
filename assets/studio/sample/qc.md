# QC 报告（qc-report.mjs 自动生成草稿）

- 文件：`final.mp4` · 68.93 MB · 生成时间 2026-12-27T08:41:37.590Z
- 结论：**全部通过（7/7）**

| # | 检查项 | 期望 | 实测 | 结果 |
| --- | --- | --- | --- | --- |
| 1 | 分辨率 | 1920×1080 | 1920×1080 | ✅ 通过 |
| 2 | 帧率 | 24fps | 24.00fps (24/1) | ✅ 通过 |
| 3 | 时长 | 50±1s | 50.000s | ✅ 通过 |
| 4 | 视频编码/码率 | H.264 High · 10–14 Mbps | h264 High · 11365 kbps | ✅ 通过 |
| 5 | 音频编码/参数 | AAC 192k · 48kHz · 立体声 | aac 194 kbps · 48000Hz · 2ch | ✅ 通过 |
| 6 | 响度与真峰值 | −14±1 LUFS · TP ≤ −1 dBTP | -14.23 LUFS · -1.29 dBTP (LRA 6.40) | ✅ 通过 |
| 7 | 字幕条数与时间码 | 5 条，与旁白入出点一致（±0.11s） | 5 条 · 对齐 | ✅ 通过 |

## ffprobe 摘要
```json
{
  "format": {
    "filename": "C:\\Users\\chenhua\\Desktop\\tvcn\\generator\\studio-local\\ferry-lamp-film\\08_finish\\final.mp4",
    "nb_streams": 2,
    "nb_programs": 0,
    "nb_stream_groups": 0,
    "format_name": "mov,mp4,m4a,3gp,3g2,mj2",
    "format_long_name": "QuickTime / MOV",
    "start_time": "0.000000",
    "duration": "50.000000",
    "size": "72282965",
    "bit_rate": "11565274",
    "probe_score": 100,
    "tags": {
      "major_brand": "isom",
      "minor_version": "512",
      "compatible_brands": "isomiso2avc1mp41",
      "encoder": "Lavf63.1.101"
    }
  },
  "video": {
    "codec": "h264",
    "profile": "High",
    "width": 1920,
    "height": 1080,
    "r_frame_rate": "24/1",
    "nb_frames": "1200",
    "bit_rate": "11365313",
    "pix_fmt": "yuv420p"
  },
  "audio": {
    "codec": "aac",
    "sample_rate": "48000",
    "channels": 2,
    "bit_rate": "194093"
  }
}
```

## loudnorm 第一遍原始读数
```json
{
  "input_i": "-14.23",
  "input_tp": "-1.29",
  "input_lra": "6.40",
  "input_thresh": "-24.62",
  "output_i": "-14.01",
  "output_tp": "-1.00",
  "output_lra": "5.90",
  "output_thresh": "-24.32",
  "normalization_type": "dynamic",
  "target_offset": "0.01"
}
```

> 说明：本报告只核对技术规格与响度，不评价表演/画面审美；审美与 AI 痕迹请人工复看成片。

