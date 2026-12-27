"""Chọn lại lượt đọc theo độ TỰ NHIÊN của cao độ (sau pocket_chon.py): câu kể hạ giọng ở cuối, câu hỏi có/không lên giọng,
biên độ gần giọng người thật (lệch chuẩn khoảng 3,6 nửa cung, không phải càng nhiều càng tốt), ít chỗ ngắt dài.
  python pocket_tunhien.py <thư mục làm việc> <thư mục ra> [--phan=0/2] [--bo=ten1,ten2]
Lời phải khớp không kém lượt đang chọn quá 0,01. Chỗ lặng trong câu dài quá 0,55 giây được rút về 0,55. Ghi tunhien_<i>.json."""
import difflib, glob, json, os, re, subprocess, sys
import numpy as np
D, RA = sys.argv[1], sys.argv[2]
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "pocket_chon.py"), encoding="utf8").read()
exec(src[src.index("import difflib"):src.index("cu = tai(RA)")].replace("D = sys.argv[1]", "").replace("RA = f", "_ra = f"))
BO = set(co("bo").split(","))
I, N = map(int, (PH or "0/1").split("/"))
def do(f, chu):
    x = doc(f); W, H = 1024, 160; w = np.hanning(W); rw = np.fft.irfft(np.abs(np.fft.rfft(w, 2 * W)) ** 2)[:W]; rw = rw / rw[0] + 1e-3; F, E = [], []
    for i in range(0, len(x) - W, H):
        s = x[i:i + W]; r = np.fft.irfft(np.abs(np.fft.rfft((s - s.mean()) * w, 2 * W)) ** 2)[:W]; r = r / (r[0] + 1e-12) / rw; k = 40 + int(np.argmax(r[40:246]))
        E.append(np.sqrt(np.mean(s ** 2))); F.append(16000 / k if r[k] > .6 else np.nan)
    F, E = np.array(F), np.array(E); F[E < E.max() * .06] = np.nan
    if np.sum(~np.isnan(F)) < 10: return -9, 0, 0, 0
    st = 12 * np.log2(F / np.nanmedian(F)); st[np.abs(st) > 12] = np.nan
    im = np.where(E > E.max() * .04)[0]; g = np.diff(im) / 100; ng = g[g > .15]
    v = np.where(~np.isnan(st))[0]; cuoi = float(np.nanmedian(st[v[-25:]][-15:])); sd = float(np.nanstd(st))
    hoi = chu.strip().endswith("?") and not re.search(r"\b(où|quand|combien|comment|pourquoi|quel\w*|qui|que|qu'est)\b", re.split(r"[.!?]\s", chu.strip())[-1].lower())
    p = -min(abs(sd - 3.6) / 1.5, 2) - float(np.sum(np.clip(ng - .5, 0, 1)))
    if hoi: p -= min(max(1 - cuoi, 0) / 3, 1.5)
    elif not chu.strip().endswith("?"): p -= min(max(cuoi + 2, 0) / 3, 1.5)
    # nhảy bậc cao độ giữa hai khung liền nhau: dấu hiệu giọng máy bị gãy
    q = np.abs(np.diff(st)); p -= 8 * float(np.nanmean(q > 4))
    return p, sd, cuoi, float(ng.max()) if len(ng) else 0.0
chon, kq = json.load(open(f"{D}/chon.json", encoding="utf8")), {}
for i, (t, c) in enumerate(chon.items()):
    if i % N != I or t[8:] in BO: continue
    ds = sorted(((do(f, c["chu"]), f) for f in glob.glob(f"{D}/luot/{t}_*.wav")), key=lambda z: -z[0][0]); goc = chuan(c["chu"]); lay = None
    for d, f in ds:
        if os.path.basename(f) == c["luot"]: lay = (d, f); break
        if difflib.SequenceMatcher(None, goc, chuan(nghe(doc(f))), False).ratio() >= max(c["khop"] - .01, .97): lay = (d, f); break
    d, f = lay or ds[0]; cu = next((z[0] for z in ds if os.path.basename(z[1]) == c["luot"]), (0, 0, 0, 0))
    a = doc(f); k = np.abs(a); g = 20 * np.log10(.12 / np.sqrt(np.mean(a[k > k.max() * .05] ** 2)))
    sang = "treble=g=6:f=2500," if c["giong"] == "ash" else ""   # giọng nam fabieng thu hơi đục
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", f, "-af", f"silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.08,areverse,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.12,areverse,silenceremove=stop_periods=-1:stop_duration=0.55:stop_threshold=-42dB,{sang}volume={g:.2f}dB,alimiter=limit=0.89:level=false,apad=pad_dur=0.3", "-ar", "24000", "-ac", "1", "-b:a", "128k", f"{RA}/{t}.mp3"], check=True)
    kq[t] = dict(luot=os.path.basename(f), cu=c["luot"], diem=round(d[0], 2), diemcu=round(cu[0], 2), lech=round(d[1], 1), cuoi=round(d[2], 1), nghi=round(d[3], 2), chu=c["chu"][-60:])
    json.dump(kq, open(f"{D}/tunhien_{I}.json", "w", encoding="utf8"), ensure_ascii=False, indent=1)
print("XONG", len(kq), "đổi lượt", sum(x["luot"] != x["cu"] for x in kq.values()))
