# 06 Prompt Pack · The Ferry Lamp (template)

> Used at station 04 keyframes and station 06 shot generation. Every prompt follows “subject + action + scene + light + style + prohibitions”.
> The full film = 5 reference boards (K1 Lao Zhou ×2, K2 A Hai, K3 dusk dock, K4 storm dock) + 10 first frames (KF-S01…KF-S10) + 10 video prompts (S01…S10). Prompts match the production source `content.mjs`. The prompt text is Chinese because the local models were driven in Chinese; keep it verbatim when reproducing.

## A. Keyframe prompts (text-to-image, Qwen-Image 2512, 1280×720 landscape)

Render landscape 1280×720 first frames and compare side by side. The reference machine ran 19 jobs = 5 boards + 10 first frames + 4 q2 retries (S03/S04/S05/S10), 157.8 s in total, peak 23,678 MiB.

```text
[K1_laozhou_t2 · board · seed 20261232] 角色设定三视图：老周，约60岁中国男性，清瘦，黝黑风吹日晒的脸，短灰白发，法令纹深，不戴眼镜不蓄胡子，深藏青色粗布对襟外套，袖口卷起，脖子搭一条褪色灰白毛巾；正面、侧面、背面全身三视图并排，站姿自然，素色浅灰背景，柔和棚拍光，写实电影质感，16:9 横构图，画面无文字无水印。
Negative: 可读文字，汉字，英文字母，招牌，字幕，水印，Logo，现代高楼，汽车，电线杆，塑料雨衣，多余人物，畸形手指，五官崩坏，卡通，插画，过曝，低清晰度，画面脏。
```

```text
[K2_ahai · board · seed 20261231] 角色设定三视图：阿海，约22岁中国年轻男性，短黑发，肤色偏深，深橄榄绿色旧雨披（帽兜放下），里面深灰粗布衣，裤脚湿透；正面、侧面、背面全身三视图并排，站姿自然，素色浅灰背景，柔和棚拍光，写实电影质感，16:9 横构图，画面无文字无水印。
Negative: 可读文字，汉字，英文字母，招牌，字幕，水印，Logo，现代高楼，汽车，电线杆，塑料雨衣，多余人物，畸形手指，五官崩坏，卡通，插画，过曝，低清晰度，画面脏。
```

```text
[K3_dock_dusk · board · seed 20261231] 1990年代中国南方乡村渡口黄昏全景：木板码头伸入薄雾河面，码头尽头一根旧木桩上挂着一盏点亮的黄铜煤油防风灯，左侧泊着一条旧木渡船，远处层叠青山与薄雾，冷蓝灰暮色与暖黄灯光对比，湿润木板反光，无人物，写实电影质感，35mm胶片感，16:9 横构图，画面无文字无招牌无水印。
Negative: 可读文字，汉字，英文字母，招牌，字幕，水印，Logo，现代高楼，汽车，电线杆，塑料雨衣，多余人物，畸形手指，五官崩坏，卡通，插画，过曝，低清晰度，画面脏。
```

```text
[K4_dock_storm · board · seed 20261231] 1990年代中国南方乡村渡口暴雨夜全景：木板码头、旧木桩、翻滚的黑河与白浪、密集雨丝、冷蓝黑雨夜，无人物，无文字无招牌，写实电影质感，35mm胶片感，16:9 横构图。
Negative: 可读文字，汉字，英文字母，招牌，字幕，水印，Logo，现代高楼，汽车，电线杆，塑料雨衣，多余人物，畸形手指，五官崩坏，卡通，插画，过曝，低清晰度，画面脏。
```

```text
[KF-S01 · 5 s Wide · seed 20261234] 黄昏的1990年代中国南方乡村渡口大远景，木板码头伸向薄雾河面，码头尽头的旧木桩上挂着一盏点亮的黄铜煤油防风灯，老周（约60岁中国男性，清瘦黝黑，短灰白发，不戴眼镜，深藏青色粗布对襟外套袖口卷起，脖子搭褪色灰白毛巾）背对镜头站在码头边抬手挂灯，木桩旁泊着旧木渡船，远处层叠青山与薄雾，冷蓝灰暮色与暖黄灯光对比，湿润木板反光，写实电影质感，35mm胶片感，16:9 横构图，画面无文字无招牌无水印。
Negative: 可读文字，汉字，英文字母，招牌，字幕，水印，Logo，现代高楼，汽车，电线杆，塑料雨衣，多余人物，畸形手指，五官崩坏，卡通，插画，过曝，低清晰度，画面脏。
```

```text
[KF-S02 · 5 s Medium · seed 20261241] 黄昏蓝调时刻，渡口木码头中景，老周（约60岁中国男性，清瘦黝黑，短灰白发，不戴眼镜，深藏青色粗布对襟外套袖口卷起，脖子搭褪色灰白毛巾）站在木桩旁低头用旧布轻轻擦拭黄铜防风灯玻璃罩，暖黄灯光从下往上照亮他饱经风霜的侧脸，背景是虚化的薄雾河面与泊着的木船，冷蓝暮色，写实电影质感，50mm浅景深，16:9 横构图，画面无文字无水印。
Negative: 可读文字，汉字，英文字母，招牌，字幕，水印，Logo，现代高楼，汽车，电线杆，塑料雨衣，多余人物，畸形手指，五官崩坏，卡通，插画，过曝，低清晰度，画面脏。
```

```text
[KF-S03 · 5 s Close-up · seed 20262248] 特写镜头：一盏点亮的黄铜煤油马灯挂在江边木桩的铁钩上，占据画面左侧；玻璃罩内的火苗被骤起的江风吹得斜向一侧、拉长摇曳，第一阵雨点开始打在玻璃罩和木桩上，雨丝斜飞；背景是暗下来的蓝灰色风暴天空和虚化的江面；画面中不出现任何人物、不要手、不要脸；16:9 横屏电影感，冷蓝灰风暴色调，灯焰暖黄，高细节，真实电影摄影质感，浅景深。
Negative: 可读文字，汉字，英文字母，招牌，字幕，水印，Logo，现代高楼，汽车，电线杆，塑料雨衣，多余人物，畸形手指，五官崩坏，卡通，插画，过曝，低清晰度，画面脏。
```

```text
[KF-S04 · 5 s Wide · seed 20262255] 暴雨中的渡口全景：老周（约 60 岁清瘦黝黑的中国男性，短灰白发，不戴眼镜，不留胡须，深藏青粗布对襟盘扣外套袖口卷起，脖子搭灰白毛巾）站在画面右侧木栈桥边，背对镜头、微微侧头望向漆黑翻浪的江面；栈桥边只有一盏挂在木桩上的煤油灯亮着，画面中仅此一盏灯，空缆绳被江风吹得晃动，湿木板反光，远处群山隐入黑暗，暴雨斜落，江面白浪翻涌；16:9 横屏电影感，蓝黑夜色，大面积冷青色调，高细节，真实电影摄影质感。
Negative: 可读文字，汉字，英文字母，招牌，字幕，水印，Logo，现代高楼，汽车，电线杆，塑料雨衣，多余人物，畸形手指，五官崩坏，卡通，插画，过曝，低清晰度，画面脏。
```

```text
[KF-S05 · 5 s Over-shoulder MCU · seed 20262262] 过肩视角电影镜头：画面前景左侧是穿深藏青粗布外套、脖搭灰白毛巾、短灰白发的老人肩背与后脑剪影（只看到背影，不露脸）；他正望向漆黑宽阔的暴雨江面；远处江心有一条小木船，船头一盏昏黄的煤油灯正在闪烁，灯光在雨幕和黑水中拉出颤抖的倒影；暴雨斜落，江面暗沉；前景没有亮着的灯，画面其余地方几乎全黑；16:9 横屏电影感，高对比冷蓝黑调，远处一点暖黄，高细节，真实电影摄影质感。
Negative: 可读文字，汉字，英文字母，招牌，字幕，水印，Logo，现代高楼，汽车，电线杆，塑料雨衣，多余人物，畸形手指，五官崩坏，卡通，插画，过曝，低清晰度，画面脏。
```

```text
[KF-S06 · 5 s Close-up · seed 20261269] 特写：老周（约60岁中国男性，清瘦黝黑，短灰白发，不戴眼镜，深藏青色粗布对襟外套袖口卷起，脖子搭褪色灰白毛巾）被雨淋湿的双手捧着一根火柴，凑近黄铜防风灯玻璃罩内被风吹弱的灯芯，另一只手挡风护火，火苗重新燃亮，暖橙火光映在雨水和手背皱纹上，背景深蓝雨夜虚化，写实电影质感，85mm浅景深，16:9 横构图，画面无文字无水印。
Negative: 可读文字，汉字，英文字母，招牌，字幕，水印，Logo，现代高楼，汽车，电线杆，塑料雨衣，多余人物，畸形手指，五官崩坏，卡通，插画，过曝，低清晰度，画面脏。
```

```text
[KF-S07 · 5 s Extreme wide · seed 20261276] 暴雨黑夜的河面大远景：近处木板码头尽头的黄铜煤油灯重新大亮，暖黄光晕切开密集雨幕照亮湿木与河雾，远处漆黑河面上一艘小木渡船正远远朝灯光方向转舵，船头一个模糊人影，冷蓝黑暴雨与暖橙光强对比，写实电影质感，24mm宽银幕感，16:9 横构图，画面无文字无水印。
Negative: 可读文字，汉字，英文字母，招牌，字幕，水印，Logo，现代高楼，汽车，电线杆，塑料雨衣，多余人物，畸形手指，五官崩坏，卡通，插画，过曝，低清晰度，画面脏。
```

```text
[KF-S08 · 5 s Medium wide · seed 20261283] 雨夜渡口木码头中全景：小木渡船刚靠岸，阿海（约22岁中国年轻男性，短黑发，深橄榄绿旧雨披帽兜放下，裤脚湿透）从船头跨上湿滑木板码头，身体微前倾、抬眼望向码头的煤油灯，前景左侧是老周（约60岁中国男性，清瘦黝黑，短灰白发，不戴眼镜，深藏青色粗布对襟外套袖口卷起，脖子搭褪色灰白毛巾）举着灯的肩背与手臂，暖黄灯光与冷蓝雨夜对比，写实电影质感，35mm，16:9 横构图，画面无文字无水印。
Negative: 可读文字，汉字，英文字母，招牌，字幕，水印，Logo，现代高楼，汽车，电线杆，塑料雨衣，多余人物，畸形手指，五官崩坏，卡通，插画，过曝，低清晰度，画面脏。
```

```text
[KF-S09 · 5 s Close-up · seed 20261290] 特写：两只手在雨夜渡口交接黄铜煤油防风灯的提环，一只苍老粗糙布满皱纹与雨水的手（老周）握住提环这端，另一只年轻有力的手（阿海）伸来接住另一端，暖黄灯光从灯罩透出照亮两只手和水珠，背景虚化是漆黑河面与小木船，写实电影质感，85mm浅景深，16:9 横构图，画面无文字无水印。
Negative: 可读文字，汉字，英文字母，招牌，字幕，水印，Logo，现代高楼，汽车，电线杆，塑料雨衣，多余人物，畸形手指，五官崩坏，卡通，插画，过曝，低清晰度，画面脏。
```

```text
[KF-S10 · 5 s Wide · seed 20262297] 清晨渡口大远景：天亮雨停，江面飘着薄雾，薄雾中一座现代斜拉桥横跨远处江面；近景木质栈桥尽头，两个人并肩背对镜头望向大桥：左侧是 22 岁年轻船夫阿海（短黑发，深橄榄绿旧雨披，个头较高较瘦），右侧是老周（约 60 岁，短灰白发，深藏青粗布对襟外套，脖搭灰白毛巾，不戴眼镜）；栈桥前方木桩上放着一盏亮着余温的黄铜煤油灯；晨光淡蓝灰带一丝暖色，湿润木板映出微光；16:9 横屏电影感，宁静舒展的结尾氛围，高细节，真实电影摄影质感。
Negative: 可读文字，汉字，英文字母，招牌，字幕，水印，Logo，现代高楼，汽车，电线杆，塑料雨衣，多余人物，畸形手指，五官崩坏，卡通，插画，过曝，低清晰度，画面脏。
```

## B. Video prompts (image-to-video, LTX-2.5, 1280×704, 121 frames, 24 fps)

First frame = the matching KF-Sxx. Each clip renders 5.04 s and is hard-cut to 5.000 s in the edit. Generated audio is muted; all sound is built on separate tracks at station 05.

```text
[S01 · 5 s Wide · slow push-in] 首帧定稿；镜头极缓慢推近渡口与码头尽头的煤油灯，黄昏微风轻晃灯身，河面薄雾缓慢流动，老周背影抬手把灯挂稳后放下手，动作克制自然，镜头平稳，写实电影感，16:9。
Negative: 可读文字，字幕，水印，Logo，人物脸变形，五官漂移，多余手指，手部畸形，雨丝静止，画面闪烁，跳切，镜头抖动，卡通，过曝。
```

```text
[S02 · 5 s Medium · locked with drift] 首帧定稿；镜头几乎固定，老周低头用布缓慢仔细地擦拭灯罩，手指动作自然，灯焰稳定轻晃，暖光照亮侧脸，背景河雾缓慢流动，写实电影感，16:9。
Negative: 可读文字，字幕，水印，Logo，人物脸变形，五官漂移，多余手指，手部畸形，雨丝静止，画面闪烁，跳切，镜头抖动，卡通，过曝。
```

```text
[S03 · 5 s Close-up · locked] 首帧定稿；江风骤起，火苗被吹得向一侧大幅倾斜摇晃但始终未熄灭，第一阵雨点斜打在玻璃罩和木桩上溅起细小水珠，背景虚化的江面与低沉风暴云缓慢翻涌，镜头固定不动，画面中不出现任何人物，写实电影感，16:9。
Negative: 可读文字，字幕，水印，Logo，人物脸变形，五官漂移，多余手指，手部畸形，雨丝静止，画面闪烁，跳切，镜头抖动，卡通，过曝。
```

```text
[S04 · 5 s Wide · locked] 首帧定稿；暴雨斜落，河面白浪翻涌，空缆绳在风里大幅摇晃，老周背影一动不动望着漆黑河面，雨衣角与毛巾被风掀起，煤油灯火苗摇晃，镜头固定，写实电影感，16:9。
Negative: 可读文字，字幕，水印，Logo，人物脸变形，五官漂移，多余手指，手部畸形，雨丝静止，画面闪烁，跳切，镜头抖动，卡通，过曝。
```

```text
[S05 · 5 s Over-shoulder MCU · slow push-in] 首帧定稿；镜头极缓慢推近前景老人的肩背与后脑勺（全程背影不露脸），他微微前倾凝视漆黑河面，远处河心小木船的暖黄船灯在雨幕里缓慢闪烁三下，暴雨斜落、水面暗沉，画面中没有近处亮灯、没有多余人物，写实电影感，16:9。
Negative: 可读文字，字幕，水印，Logo，人物脸变形，五官漂移，多余手指，手部畸形，雨丝静止，画面闪烁，跳切，镜头抖动，卡通，过曝。
```

```text
[S06 · 5 s Close-up · locked] 首帧定稿；老周双手小心护住火苗，把火柴凑近灯芯，火苗呼地重新亮起并稳定燃烧，暖光映亮湿手与水珠，雨点在灯罩上溅开，镜头固定，写实电影感，16:9。
Negative: 可读文字，字幕，水印，Logo，人物脸变形，五官漂移，多余手指，手部畸形，雨丝静止，画面闪烁，跳切，镜头抖动，卡通，过曝。
```

```text
[S07 · 5 s Extreme wide · slow lateral drift] 首帧定稿；镜头极缓慢向右横移，暴雨如注，码头尽头的煤油灯稳稳大亮，暖光光晕在雨幕里扩散，远处小木船缓慢转向灯光朝渡口驶来，船头人影清晰，写实电影感，16:9。
Negative: 可读文字，字幕，水印，Logo，人物脸变形，五官漂移，多余手指，手部畸形，雨丝静止，画面闪烁，跳切，镜头抖动，卡通，过曝。
```

```text
[S08 · 5 s Medium wide · locked] 首帧定稿；小木船靠稳后轻晃，阿海跨上码头站稳，抬手抹了一把脸上的雨水，抬头望向煤油灯，呼吸急促，前景老周举灯的手臂稳定，雨丝不断，镜头固定，写实电影感，16:9。
Negative: 可读文字，字幕，水印，Logo，人物脸变形，五官漂移，多余手指，手部畸形，雨丝静止，画面闪烁，跳切，镜头抖动，卡通，过曝。
```

```text
[S09 · 5 s Close-up · locked] 首帧定稿；苍老的手稳稳把灯提环递过去，年轻的手接住并握紧，两只手在灯前停了一瞬，灯焰轻晃，水珠从手背滑落，镜头固定，写实电影感，16:9。
Negative: 可读文字，字幕，水印，Logo，人物脸变形，五官漂移，多余手指，手部畸形，雨丝静止，画面闪烁，跳切，镜头抖动，卡通，过曝。
```

```text
[S10 · 5 s Wide · slow pull-back] 首帧定稿；镜头极缓慢向后拉远，清晨薄雾缓缓流动，雨停后的河面平静，远处大桥轮廓在晨雾中隐约可见，码头煤油灯暖光稳定，一老一少两个背影并肩静立不动，写实电影感，16:9。
Negative: 可读文字，字幕，水印，Logo，人物脸变形，五官漂移，多余手指，手部畸形，雨丝静止，画面闪烁，跳切，镜头抖动，卡通，过曝。
```

## C. Variables

| Variable | Options | This project |
|---|---|---|
| Character | Lao Zhou / A Hai | Lao Zhou (about 60), A Hai (about 22) |
| Core prop | Brass kerosene hurricane lamp | The lamp on the timber post |
| Time | Dusk / storm night / dawn | Dusk → storm → night → dawn |
| Mood | Quiet / tense / resolved / afterglow | Quiet → tense → turn → handover → afterglow |
| Frame | 16:9 landscape 1280×720 → 1280×704 | 16:9 |

## D. Rules

- One prompt per shot; never batch several shots into one prompt
- Every prompt carries positive and negative text; negatives must include text, watermark, logo and extra fingers
- Mute the model's audio; narration, music, ambience and effects are made separately at station 05
- Log model, quantisation, seed, time and VRAM for every job in `10_logs/shot-log.csv`
- Licence gate first: Wan 2.2 5B (Apache-2.0) for zero conditions; LTX-2.5 used in this sample is conditional free commercial (under US$10M revenue, no direct competition, AI disclosure) and must be logged (see `/en/studio/stack/models/` and `/en/studio/stack/licenses/`)

## Checklist

- [ ] 5 boards + 10 first frames + 10 video prompts written, each with positive and negative text
- [ ] S03 explicitly says no people, no hands, no faces, matching the S03 shot
- [ ] Every variable is listed in the table
- [ ] No prompt asks for readable text
