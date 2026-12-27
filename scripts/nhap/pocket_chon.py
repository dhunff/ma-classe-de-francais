"""Chọn lượt đọc tốt nhất cho từng mảnh: chép lại bằng whisper để so lời, rồi ưu tiên lượt có ngữ điệu.
  python pocket_chon.py <thư mục làm việc> [--mau=small] [--chi=ten1,ten2] [--phan=0/3] [--cham=1]
  --phan chia việc cho nhiều tiến trình (mỗi phần ghi chon_<i>.json), xong chạy lại không có --phan để gộp.
Ghi manh/<ten>.mp3 (cân âm lượng; giữ tốc độ gốc, --cham=0.88 là đọc chậm lại) và chon.json; in các mảnh khớp lời dưới 0.9 để nghe lại."""
import difflib, glob, json, os, re, subprocess, sys
import numpy as np
from faster_whisper import WhisperModel
D = sys.argv[1]
co = lambda t, m="": next((x.split("=", 1)[1] for x in sys.argv if x.startswith(f"--{t}=")), m)
CHI, CHAM = set(filter(None, co("chi").split(","))), float(co("cham", "1"))
wm = WhisperModel(co("mau", "small"), device="cpu", compute_type="int8", cpu_threads=2 if co("phan") else 4)

DV = "zéro un deux trois quatre cinq six sept huit neuf dix onze douze treize quatorze quinze seize dix-sept dix-huit dix-neuf".split()
CH = {20: "vingt", 30: "trente", 40: "quarante", 50: "cinquante", 60: "soixante"}
def chu_so(n):
    if n < 20: return DV[n]
    if n < 70: c, r = n // 10 * 10, n % 10; return CH[c] + (" et un" if r == 1 else "-" + DV[r] if r else "")
    if n < 80: return "soixante" + (" et onze" if n == 71 else "-" + DV[n - 60])
    if n < 100: return "quatre-vingt" + ("-" + DV[n - 80] if n > 80 else "")
    if n < 1000: return ("" if n < 200 else DV[n // 100] + " ") + "cent" + (" " + chu_so(n % 100) if n % 100 else "")
    return ("" if n < 2000 else chu_so(n // 1000) + " ") + "mille" + (" " + chu_so(n % 1000) if n % 1000 else "")
def chuan(t):
    t = re.sub(r"(\d+)\s?h\s?(\d*)\b", r"\1 heures \2", t.lower())
    t = re.sub(r"(\d+)[,.](\d\d)\s?€", r"\1 euros \2", t).replace("€", " euros ").replace("œ", "oe").replace("vingts", "vingt")
    t = re.sub(r"\b0(\d)\b", r"0 \1", t)
    t = re.sub(r"\d+", lambda m: " " + chu_so(int(m[0])) + " " if int(m[0]) < 10000 else m[0], t)
    return " ".join(re.findall(r"[^\W_]+", t))
def doc(f):
    r = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", f, "-ac", "1", "-ar", "16000", "-f", "s16le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(r, "<i2").astype(np.float32) / 32768
def ngu_dieu(x):  # độ lệch chuẩn cao độ (nửa cung)
    N, H, o, e = 1024, 160, [], np.sqrt(np.mean(x ** 2))
    w = np.hanning(N); rw = np.fft.irfft(np.abs(np.fft.rfft(w, 2 * N)) ** 2)[:N]; rw = rw / rw[0] + 1e-3
    for i in range(0, len(x) - N, H):
        s = x[i:i + N]
        if np.sqrt(np.mean(s ** 2)) < e * .4: continue
        r = np.fft.irfft(np.abs(np.fft.rfft((s - s.mean()) * w, 2 * N)) ** 2)[:N]; r = r / (r[0] + 1e-12) / rw
        k = 40 + int(np.argmax(r[40:246]))
        if r[k] > .6: o.append(16000 / k)
    if len(o) < 8: return 0.0
    st = 12 * np.log2(np.array(o) / np.median(o)); return float(np.std(st[np.abs(st) < 11]))
def nghe(x):
    x = np.concatenate([x, np.zeros(16000, np.float32)])
    return " ".join(s.text.strip() for s in wm.transcribe(x, language="fr", beam_size=5, condition_on_previous_text=False)[0])

PH = co("phan"); RA = f"{D}/chon_{PH.split('/')[0]}.json" if PH else f"{D}/chon.json"
tai = lambda f: json.load(open(f, encoding="utf8")) if os.path.exists(f) else {}
cu = tai(RA)
if not PH:
    for f in glob.glob(f"{D}/chon_[0-9].json"): cu.update(tai(f)); os.remove(f)
    json.dump(cu, open(RA, "w", encoding="utf8"), ensure_ascii=False, indent=1)
for i, x in enumerate(json.load(open(f"{D}/ds.json", encoding="utf8"))):
    t = x["ten"]
    if PH and i % int(PH.split("/")[1]) != int(PH.split("/")[0]): continue
    if CHI and t not in CHI or (not CHI and t in cu): continue
    b, goc = None, chuan(x["chu"])
    for f in sorted(glob.glob(f"{D}/luot/{t}_*.wav")):
        a = doc(f); l = nghe(a); g = difflib.SequenceMatcher(None, goc, chuan(l), False).ratio(); v = ngu_dieu(a)
        s = g + min(v, 5) * (.004 if x["giong"] == "sage" else .02) - (.1 if len(a) / 16000 > len(x["chu"]) / 7 + 2.5 else 0)
        if b is None or s > b[0]: b = (s, f, round(g, 3), round(v, 2), l, a)
    if b is None: continue
    a = b[5]; k = np.abs(a); rms = np.sqrt(np.mean(a[k > k.max() * .05] ** 2)); gain = 20 * np.log10(.12 / rms)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", b[1], "-af",
        f"silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.08,areverse,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.12,areverse,volume={gain:.2f}dB,alimiter=limit=0.89:level=false,atempo={CHAM},apad=pad_dur=0.3",
        "-ar", "24000", "-ac", "1", "-b:a", "128k", f"{D}/manh/{t}.mp3"], check=True)
    cu[t] = dict(khop=b[2], ngudieu=b[3], luot=os.path.basename(b[1]), nghe=b[4], chu=x["chu"], giong=x["giong"], bai=x["bai"])
    json.dump(cu, open(RA, "w", encoding="utf8"), ensure_ascii=False, indent=1)
    print(t, x["giong"], b[2], b[3], flush=True)
    if b[2] < .9: print("   GOC ", x["chu"], "\n   NGHE", b[4], flush=True)
print("XONG", sum(c["khop"] < .9 for c in cu.values()), "mảnh cần nghe lại trên", len(cu))
