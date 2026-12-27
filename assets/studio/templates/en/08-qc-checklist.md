# 08 QC Checklist · The Ferry Lamp (template)

> Used at station 08 subtitles / mix / grade / export. Tick every item; if any fails, do not move to delivery. The reference master passed 7 / 7 checks.

## A. Technical spec (hard gates)

| Item | Standard | Reference measured | Result |
|---|---|---|---|
| Resolution | 1920×1080 landscape 16:9 | 1920×1080 | pass |
| Frame rate | 24 fps constant (CFR) | 24 fps · 1200 frames | pass |
| Duration | 50.000 s ±0.05 s | 50.000 s | pass |
| Video codec | H.264 High, VBR 10–14 Mbps | H.264 High L4.2 · 11,365 kbps · yuv420p | pass |
| Audio | AAC 48 kHz stereo, 192–256 kbps | AAC 48 kHz stereo · 194 kbps | pass |
| Loudness | −14 LUFS ±1 | −14.23 LUFS | pass |
| True peak | ≤ −1 dBTP | −1.29 dBTP (LRA 6.40) | pass |
| Subtitles | SRT clean, timing error ≤ 0.2 s | 5 cues · error ≤ 0.12 s | pass |

## B. Content acceptance

- [ ] 10 shots present, order matches the shot list (0–50 s, every shot 5.000 s)
- [ ] Three acts clear: Keep 0–20 s → Lamp 20–40 s → Handover 40–50 s
- [ ] S03 has no people at all, only the post lamp and flame
- [ ] Lao Zhou has no glasses and no beard, dark navy jacket and grey towel consistent; A Hai's dark olive cape hood down
- [ ] No readable text, garbled characters or brand logos
- [ ] No extra fingers, twisted limbs or character drift
- [ ] Five narration lines clear, never buried under BGM or ambience; zero dialogue
- [ ] Subtitles break correctly with no typos; ASR homophone slips ("找到岸→找到暗", "桥通了→瞧通了") are machine transcription errors only, checked against SRT by hand
- [ ] Opening title "渡 口 的 灯 / THE FERRY LAMP" (0.8–4.0 s) and 49.7 s fade-out normal
- [ ] Cover `cover.png` 1920×1080, subject clear

## C. Files and ledger

- [ ] `final.mp4`, `final.srt`, `cover.png` present
- [ ] Every `license-ledger.csv` row has licence and evidence
- [ ] `cost-time-log.csv` records time and cost per station
- [ ] Every file in `manifest.json` has a SHA-256

## D. When a check fails

| Symptom | Fix first | Then |
|---|---|---|
| Loudness misses −14 LUFS | loudnorm pass1 measurement | adjust target loudness or compressor threshold |
| True peak above −1 dBTP | limiter ceiling | lower overall gain 0.5 dB and rerun pass2 |
| Garbled subtitles | save subtitle file as UTF-8 | re-burn with LXGW WenKai Medium and proofread |
| Frame rate not CFR | re-export with fixed 24 fps | check mixed source frame rates |
| A stranger appears in S03 | state "no people at all" in prompt and negative | rerun that shot and reselect |