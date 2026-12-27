# 11 归档清单 Manifest · 《渡口的灯》（模板）

> 用在工位 09 交付与归档。交付包里的每个文件都要有 SHA-256，改名或重导后要重新生成。

## 交付包结构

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

## 清单表（参考机实测值）

| 文件 | 类型 | 大小（字节） | SHA-256 | 备注 |
|---|---|---|---|---|
| final.mp4 | 成片 | 72,282,965 | 02a944b9ce5acd397324a5ca24cc33295edb92850df6a016e52f8d3c48f34c03 | 1920×1080 / 24 fps / 50.000 s |
| final.srt | 字幕 | 394 | f3851bbbee29b718096ec142db9e2bdeee344930aa5fb39c8912084c5e066d2a | UTF-8，5 条 |
| cover.png | 封面 | 1,516,302 | a3a40497d6f4a32322bf2a3c1371faca2a5b3419866b2b2c43cc5a313225910c | 1920×1080 |
| license-ledger.csv | 台账 | 待填 | 待填 | 每行有许可与证据 |
| cost-time-log.csv | 日志 | 待填 | 待填 | 每工位耗时与花费 |

## 生成摘要

- Windows PowerShell：`Get-FileHash final.mp4 -Algorithm SHA256`
- macOS / Linux：`shasum -a 256 final.mp4`
- 全目录（Windows）：`Get-ChildItem -File | Get-FileHash -Algorithm SHA256`

## 自检

- [ ] 交付包内没有草稿、缓存、代理文件
- [ ] 每个文件都有 SHA-256
- [ ] 文件名不含版本“最终版2”之类的歧义后缀
- [ ] 归档目录与交付目录分开保存