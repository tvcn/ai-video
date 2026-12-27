# 04 Character Boards and Sets · Lao Zhou, A Hai and the crossing (template)

> Used at station 04. The boards are the single reference for "same person" in every later shot. The reference machine ran 19 keyframe jobs = 5 boards + 10 first frames + 4 q2 retries, with Qwen-Image 2512 only (Apache-2.0).

## Character board · Lao Zhou

- Age / feel: about 60, lean and sun-darkened, quiet, veins and wrinkles on the backs of his hands
- Clothing: dark navy rough-cloth button jacket, sleeves rolled, a grey-white towel round his neck
- Hair / face: short grey-white hair, wind-blown; **no glasses, no beard**
- Anchors (in every prompt): short grey-white hair + dark navy rough-cloth jacket + grey-white towel + no glasses, no beard
- Forbidden: glasses, beard, hat, any text or logo

### Board prompt (K1 final take t2)

```text
角色设定三视图：老周，约60岁中国男性，清瘦，黝黑风吹日晒的脸，短灰白发，法令纹深，不戴眼镜不蓄胡子，深藏青色粗布对襟外套，袖口卷起，脖子搭一条褪色灰白毛巾；正面、侧面、背面全身三视图并排，站姿自然，素色浅灰背景，柔和棚拍光，写实电影质感，16:9 横构图，画面无文字无水印。
```

## Character board · A Hai

- Age / feel: about 22, short black hair, darker skin, quick and steady
- Clothing: dark olive-green old rain cape (hood down), dark grey rough clothes, wet trouser cuffs
- Anchors: short black hair + dark olive-green rain cape + dark grey rough clothes + about 22
- Forbidden: glasses, beard, hood up hiding the face, any text or logo

### Board prompt (K2)

```text
角色设定三视图：阿海，约22岁中国年轻男性，短黑发，肤色偏深，深橄榄绿色旧雨披（帽兜放下），里面深灰粗布衣，裤脚湿透；正面、侧面、背面全身三视图并排，站姿自然，素色浅灰背景，柔和棚拍光，写实电影质感，16:9 横构图，画面无文字无水印。
```

## Set board · Dusk crossing (K3)

- Space: an old ferry crossing in southern China, grey timber post and plank pier, stone steps and low houses to one side
- Palette: `#1F3A45` cold teal river, `#F2B45C` kerosene amber, `#D9B48A` dusk sky
- Fixed elements: post at frame left third, brass hurricane lamp hanging from its top, distant hills and mist behind
- Forbidden: readable signs, cars, modern neon, people

## Set board · Storm crossing (K4)

- Space: same crossing on a storm night, white-capped river, slick planks, empty mooring rope swinging from the post
- Light: cold teal rain night; the lamp on the post is the only warm source
- Fixed elements: post and lamp at left third; river fills the right two-thirds
- Forbidden: readable text, modern searchlights, cars, indoor light

## Keyframe list (1280×720 landscape first frames)

| File | Shot | Seed | Use | Status |
|---|---|---|---|---|
| v2_kf_s01_q1.png | S01 | 20261234 | first frame | final |
| v2_kf_s02_q1.png | S02 | 20261241 | first frame | final |
| v2_kf_s03_q2.png | S03 | 20262248 | first frame | final (q2 no-person) |
| v2_kf_s04_q2.png | S04 | 20262255 | first frame | final (q2 storm) |
| v2_kf_s05_q2.png | S05 | 20262262 | first frame | final (q2 over-shoulder) |
| v2_kf_s06_q1.png | S06 | 20261269 | first frame | final |
| v2_kf_s07_q1.png | S07 | 20261276 | first frame | final |
| v2_kf_s08_q1.png | S08 | 20261283 | first frame | final |
| v2_kf_s09_q1.png | S09 | 20261290 | first frame | final |
| v2_kf_s10_q2.png | S10 | 20262297 | first frame | final (q2 dawn mist) |

## Checklist

- [ ] Final first frames match the boards for clothing and hair on Lao Zhou and A Hai
- [ ] No readable text anywhere
- [ ] Post and kerosene lamp stay in the left third
- [ ] Every keyframe job logs seed, time and VRAM (reference total 157.8 s, peak 23,678 MiB)