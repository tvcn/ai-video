# Project Brief · The Ferry Lamp (template; replace the sample content)

> Used at station 00. Finish this page before station 01. Every number here must be copyable into the acceptance checklist later.

## 1. Logline and delivery spec

- Title: The Ferry Lamp
- Logline: On the eve of a new bridge opening, Lao Zhou, who has kept a ferry crossing for thirty years, relights the lamp in a storm for the last boat still out — and hands the lamp to A Hai, the young ferryman.
- Spec: landscape 16:9 · 1920×1080 · 24 fps · 50.000 s (1200 frames) · H.264 High MP4 · narration + BGM + dynamic ambience + 10 effects
- Deliverables: `final.mp4`, `final.srt`, `cover.png`, `manifest.json` (with SHA-256), `license-ledger.csv`, `cost-time-log.csv`

## 2. Audience and use

- Audience: general viewers who like realistic, restrained, humane short films (sample)
- Channel: own account / client pitch sample (sample)
- Commercial use: yes (this decides the licence ledger standard; never leave blank)

## 3. Style keywords (only what can be seen)

- Three keywords: realistic, restrained, warm-cool contrast
- Palette: `#1F3A45` cold teal storm, `#F2B45C` kerosene lamp amber, `#6B7C7A` dawn mist grey
- Forbidden: readable text, brand logos, real celebrity faces, modern neon, fast camera moves

## 4. Scope limits

- Characters: 2 (Lao Zhou, about 60, lean and weathered, short grey-white hair, dark navy rough-cloth button jacket, grey-white towel round his neck; A Hai, about 22, short black hair, dark olive old rain cape, dark grey rough clothes)
- Locations: 2 (dock and timber post with the lamp; wide riverbank and mid-river — same crossing, same lamp)
- Core prop: 1 (brass kerosene hurricane lamp on the timber post)
- Shots: 10 × 5.000 s = 50.000 s; three acts, ten beats: Keep 0–20 s → Lamp 20–40 s → Handover 40–50 s
- Narration: 5 lines, no dialogue, no lip-sync
- Not doing: lip-sync, crowd staging, on-screen text, model-generated audio

## 5. Acceptance gates

- [ ] 10 shots present, each 5.000 s, total 50.000 s
- [ ] No garbled text, no extra fingers, no character drift; S03 has no people at all
- [ ] 5 narration lines, each under 5 s; master −14 LUFS ±1, true peak ≤ −1 dBTP
- [ ] Every `license-ledger.csv` row names the licence and evidence file
- [ ] Every deliverable in `manifest.json` has a SHA-256 digest

## 6. Licence gate (first gate for new projects)

- Gate 1: the video model must allow free commercial use — conditions such as revenue caps, territory limits, credit or AI disclosure are allowed only when checked and logged clause by clause; Apache-2.0 / MIT models such as Wan 2.2 5B remain zero-condition fallbacks; LTX-2.5 used in this sample is conditional free commercial (under US$10M combined annual revenue, no direct competition, AI disclosure as required) and must be logged; non-commercial or research-only models are banned.
- Gate 2: among models that pass gate 1, choose the highest quality; at equal quality, the fewer restrictions.
- Stack used in the sample: Qwen-Image 2512 (images, Apache-2.0), LTX-2.5 (video, conditional free-commercial terms logged), Qwen3-TTS 0.6B CustomVoice (narration, Apache-2.0), ACE-Step 1.5 turbo (music, MIT), faster-whisper small (ASR, MIT), LXGW WenKai Medium v1.530 (font, OFL 1.1).

## 7. Machine and budget

| Item | Target | Measured / where to log |
|---|---|---|
| GPU / VRAM | Tier A 24GB (reference RTX 5090 Laptop 24,463 MiB) | hardware-log.md |
| Model disk use | ≤ 80GB | hardware-log.md |
| Time per station | Write it in each station page | 09-cost-time-log.csv |
| Cloud top-up cap | 0 CNY (fully local) or 50 CNY | 09-cost-time-log.csv |

## 8. Change log

| Date | What changed | Shots / files affected |
|---|---|---|
| 2026-12-27 | First version | All |