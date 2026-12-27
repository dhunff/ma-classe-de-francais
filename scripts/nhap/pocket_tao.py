"""Đọc từng mảnh lời bằng PocketTTS (Kyutai), nhiều lượt để chọn. Chạy bằng python của engine PocketTTS trong VoiceStudio.
  python pocket_tao.py <thư mục làm việc> [--them=N] [--chi=ten1,ten2]   lượt đã có thì bỏ qua, dừng giữa chừng chạy lại được
Giọng nguồn ở <thư mục>/giong (kyutai/tts-voices): cml-tts/fr CC BY 4.0, fabieng và estelle CC0."""
import glob, json, os, re, sys, wave
import numpy as np, torch
from pocket_tts import TTSModel
D = sys.argv[1]
co = lambda t, m="": next((x.split("=", 1)[1] for x in sys.argv if x.startswith(f"--{t}=")), m)
THEM, CHI = int(co("them", "0")), set(filter(None, co("chi").split(",")))
G = {"sage": "estelle", "nova": "5830", "coral": "3267", "ash": "fabieng", "onyx": "4937", "shimmer": "12977"}
SO = ["zéro", "un", "deux", "trois", "quatre", "cinq", "six", "sept", "huit", "neuf", "dix"]
torch.set_num_threads(4)
m = TTSModel.load_model(language="french_24l", temp=0.7)
gk = {}
for n, x in enumerate(json.load(open(f"{D}/ds.json", encoding="utf8"))):
    if CHI and x["ten"] not in CHI: continue
    v = G[x["giong"]]
    if v not in gk: gk[v] = m.get_state_for_audio_prompt(v if v == "estelle" else glob.glob(f"{D}/giong/{v}*.wav")[0])
    chu = re.sub(r"\b(\d|10)\b", lambda t: SO[int(t[0])], x["chu"])
    for k in range((5 if len(chu) < 60 else 3) + THEM):
        f = f"{D}/luot/{x['ten']}_{k}.wav"
        if os.path.exists(f): continue
        torch.manual_seed(1000 * k + n)
        a = np.clip(m.generate_audio(gk[v], chu).numpy().squeeze(), -1, 1)
        with wave.open(f + ".tam", "wb") as w:
            w.setnchannels(1); w.setsampwidth(2); w.setframerate(m.sample_rate); w.writeframes((a * 32767).astype("<i2").tobytes())
        os.replace(f + ".tam", f)
    print(n, x["ten"], flush=True)
print("XONG", flush=True)
