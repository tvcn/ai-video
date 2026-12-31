# -*- coding: utf-8 -*-
"""C mainline talking-head run: local Qwen3-TTS CustomVoice narration (Apache-2.0, CPU)."""
import json, os, time, datetime, sys
import numpy as np, soundfile as sf, torch
from qwen_tts import Qwen3TTSModel
DIR = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(DIR, "work", "tts")
os.makedirs(OUT, exist_ok=True)
MODEL = r"D:\aigc\models\Qwen3-TTS-12Hz-0.6B-CustomVoice"
LINES = [
    ("c_l01", "你好，我是小渡。", "亲切、自然、口语化的年轻女声，像朋友开场，语速适中。"),
    ("c_l02", "如果你只有一台电脑，也能把 AI 视频做出来。", "亲切、自然、口语化的年轻女声，吐字清楚，重音落在“一台电脑”和“做出来”。"),
    ("c_l03", "别急着装一堆模型，先想清楚三件事。", "自然口语年轻女声，像给新手建议，节奏干脆。"),
    ("c_l04", "第一，你的片子给谁看。第二，用横屏还是竖屏。第三，你愿意花多少时间。", "自然口语年轻女声，三个“第一、第二、第三”之间停顿清楚，不赶。"),
    ("c_l05", "今天我们先做最简单的口播：一句开场，三句干货，一句行动。", "自然口语年轻女声，列举时略放慢，语气鼓励。"),
    ("c_l06", "把每一句写成字幕，再用旁白试读；超过五秒，就删字。", "自然口语年轻女声，句尾有停顿，像一条实用技巧。"),
    ("c_l07", "零条件路线不需要昂贵的视频模型，本地图像、配音加剪辑，就能起步。", "自然口语年轻女声，清楚、温和，重音落在“零条件”和“本地”。"),
    ("c_l08", "记住：先做完一条，再升级工具。我是小渡，我们在片场见。", "自然口语年轻女声，最后一句放轻、带一点微笑感。"),
]
log_path = os.path.join(DIR, "tts-log.jsonl")
model = Qwen3TTSModel.from_pretrained(MODEL, device_map="cpu", dtype=torch.float32)
for lid, text, instruct in LINES:
    dst = os.path.join(OUT, f"{lid}.wav")
    if os.path.exists(dst) and os.path.getsize(dst) > 4000:
        print("skip", lid, flush=True); continue
    t1 = time.time()
    wavs, sr = model.generate_custom_voice(text=text, language="Chinese", speaker="Serena", instruct=instruct)
    wav = np.asarray(wavs[0], dtype=np.float32).reshape(-1)
    sf.write(dst, wav, sr, subtype="PCM_16")
    row = {"ts": datetime.datetime.now(datetime.timezone.utc).isoformat(), "stage": "tts", "id": lid, "status": "ok", "model": "Qwen3-TTS-12Hz-0.6B-CustomVoice", "license": "Apache-2.0", "speaker": "Serena", "lang": "zh", "text": text, "instruct": instruct, "sr": int(sr), "durationSec": round(len(wav) / float(sr), 3), "wallSec": round(time.time() - t1, 2), "dst": os.path.relpath(dst, os.path.join(DIR, "..", "..", "..")).replace("\\", "/")}
    with open(log_path, "a", encoding="utf-8") as f: f.write(json.dumps(row, ensure_ascii=False) + "\n")
    print(json.dumps(row, ensure_ascii=False), flush=True)
print("C TTS DONE", flush=True)

