# 11 Archive Manifest · The Ferry Lamp (template)

> Used at station 09 delivery and archive. Every file in the delivery pack needs a SHA-256; regenerate after any rename or re-export.

## Delivery pack structure

```text
ferry-lamp-delivery/
├─ final.mp4
├─ final.srt
├─ cover.png
├─ LICENSE-NOTES.md
├─ license-ledger.csv
├─ cost-time-log.csv
└─ manifest.json
```

## Manifest table (reference measured values)

| File | Type | Bytes | SHA-256 | Note |
|---|---|---|---|---|
| final.mp4 | master | 72,282,965 | 02a944b9ce5acd397324a5ca24cc33295edb92850df6a016e52f8d3c48f34c03 | 1920×1080 / 24 fps / 50.000 s |
| final.srt | subtitles | 394 | f3851bbbee29b718096ec142db9e2bdeee344930aa5fb39c8912084c5e066d2a | UTF-8, 5 cues |
| cover.png | cover | 1,516,302 | a3a40497d6f4a32322bf2a3c1371faca2a5b3419866b2b2c43cc5a313225910c | 1920×1080 |
| license-ledger.csv | ledger | to fill | to fill | licence and evidence per row |
| cost-time-log.csv | log | to fill | to fill | time and cost per station |

## Generate digests

- Windows PowerShell: `Get-FileHash final.mp4 -Algorithm SHA256`
- macOS / Linux: `shasum -a 256 final.mp4`
- Whole folder (Windows): `Get-ChildItem -File | Get-FileHash -Algorithm SHA256`

## Checklist

- [ ] No drafts, caches or proxy files in the delivery pack
- [ ] Every file has a SHA-256
- [ ] No ambiguous suffixes like "final_v2" in file names
- [ ] Archive folder kept separate from the delivery folder