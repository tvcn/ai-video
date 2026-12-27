# 05 Audio Cue Sheet · The Ferry Lamp (template)

> Used at station 05. Narration, BGM, ambience and effects are kept on separate tracks, all 48 kHz / 24-bit WAV. Reference readings: Qwen3-TTS 15 takes → 5, ACE-Step 1.5 turbo 2 takes → 1, ambience and 10 effects synthesised with numpy/scipy.

## Track list

| Track | File | Source | Licence | Length | Processing | Status |
|---|---|---|---|---|---|---|
| Narration | vo_1–vo_5.wav | Qwen3-TTS 0.6B CustomVoice (speaker Uncle_Fu, CPU) | Apache-2.0 | 3.168–3.885 s × 5 | levelled, placed on A1 by timecode | measured |
| Music | bgm.wav | ACE-Step 1.5 turbo (take1) | Apache-2.0 | 50 s | +3 dB, fade in 1.5 s / out 2 s | measured |
| Ambience | amb_weather.wav | self-made synthesis (dusk river → wind → storm → clearing dawn) | original | 50 s | −8 dB, fade in 0.6 s | measured |
| Effects | sfx_lamp_hang.wav and 9 more | self-made synthesis | original | 1.4–4.2 s | each aligned to its action, see below | measured |

## Narration prompt (local TTS)

- Voice: Qwen3-TTS 0.6B CustomVoice, speaker `Uncle_Fu`, Chinese, natural slow pace, low and restrained
- Generate five lines separately, 3 takes each (VO-4 keeps take2, the rest take3); never generate the whole paragraph at once
- Confirm voice licence first: Apache-2.0 model with built-in synthetic voice; no unauthorised real person's voice

```text
明天大桥通车，这个渡口就要撤了。
```

## Timecode alignment

| Time | Event | Track | Note |
|---|---|---|---|
| 0.0 s | BGM and dynamic ambience enter | bgm / amb | BGM fade in 1.5 s; amb fade in 0.6 s |
| 0.6 s | VO-1 starts | vo | ends 4.107 s (S01 hanging the lamp) |
| 2.15 s | Lamp hook clink | sfx-1 | action 2.2 s, −8 dB |
| 5.8 s | VO-2 starts / cloth wipe | vo / sfx-2 | VO-2 to 9.217 s; wipe at 5.9 s, −12 dB |
| 10.1 s | Gale | sfx-3 | flame bends at 10.3 s, −9 dB |
| 11.4 s | Distant thunder | sfx-4 | at 11.6 s, rolling into the storm, −10 dB |
| 15.5 s | VO-3 starts | vo | ends 19.385 s (S04 storm watch) |
| 15.8 s | Mooring rope creaks | sfx-5 | at 16.0 s, −10 dB |
| 25.55 s | Match strike | sfx-6 | at 25.65 s, −7 dB |
| 26.35 s | Flame catches | sfx-7 | at 26.5 s, −8 dB |
| 30.6 s | VO-4 starts | vo | ends 33.768 s (S07 lamp guides the boat) |
| 35.2 s | Boat bumps dock | sfx-8 | at 35.3 s, −7 dB |
| 36.35 s | A Hai's steps | sfx-9 | at 36.45 s, −9 dB |
| 41.45 s | Lamp handle clink | sfx-10 | at 41.55 s, −6 dB |
| 45.4 s | VO-5 starts | vo | ends 48.7 s (S10 dawn afterglow) |
| 48.0 s | BGM fades out | bgm | ends 50.0 s, 2 s fade |

## Checklist

- [ ] Narration, BGM, ambience and effects on separate tracks, never merged
- [ ] Five narration lines, each under 5 s (measured 3.168–3.885 s)
- [ ] All 10 effect cues list start, end, action point and gain
- [ ] Every asset is logged in license-ledger.csv
- [ ] Voice licence traceable (no unauthorised real person's voice)