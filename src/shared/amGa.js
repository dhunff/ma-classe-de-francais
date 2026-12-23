/* Hiệu ứng âm thanh « nhà ga » của màn chơi Lộ trình (23/12). Tổng hợp bằng Web Audio như amThanh.js, không tải tệp
 * nào. Giai điệu tự đặt, không chép nhạc hiệu của hãng tàu nào.
 *
 * Mỗi tiếng là một hàm (c, o) nhận AudioContext hoặc OfflineAudioContext, gọi qua phat("ga…", o). Mọi lớp đi qua `loa(c)`:
 * nén + một chút vang của gian ga, dựng MỘT lần cho mỗi context. Tiếng báo đúng, sai ngắn dưới nửa giây vì ngay sau
 * đó màn chơi đọc từ tiếng Pháp lên. */
const LOA = new WeakMap();
function loa(c) {
  if (LOA.has(c)) return LOA.get(c);
  const vao = c.createGain(), nen = c.createDynamicsCompressor(), vang = c.createConvolver(), uot = c.createGain();
  nen.threshold.value = -16; nen.ratio.value = 4; nen.attack.value = 0.004; nen.release.value = 0.16;
  const n = Math.floor(c.sampleRate * 1.1), ir = c.createBuffer(2, n, c.sampleRate);
  for (let k = 0; k < 2; k++) { const d = ir.getChannelData(k); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3.2; }
  vang.buffer = ir; uot.gain.value = 0.2;
  vao.connect(nen); vao.connect(vang).connect(uot).connect(nen); nen.connect(c.destination);
  LOA.set(c, vao);
  return vao;
}
const NHIEU = new WeakMap();
function nhieu(c) {
  if (!NHIEU.has(c)) { const b = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; NHIEU.set(c, b); }
  return NHIEU.get(c);
}
/* Đường bao: lên trong `len` giây rồi tắt dần tới hết `dai`. */
function bao(c, bd, dai, to, len = 0.006) {
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, bd); g.gain.exponentialRampToValueAtTime(to, bd + len); g.gain.exponentialRampToValueAtTime(0.0001, bd + dai);
  g.connect(loa(c));
  return g;
}
function not(c, f, t0, dai, to, { song = "sine", f2, len } = {}) {
  const bd = c.currentTime + t0, o = c.createOscillator();
  o.type = song; o.frequency.setValueAtTime(f, bd);
  if (f2) o.frequency.exponentialRampToValueAtTime(f2, bd + dai);
  o.connect(bao(c, bd, dai, to, len)); o.start(bd); o.stop(bd + dai + 0.02);
}
/* Nhiễu qua lọc: hơi cửa, gió, tiếng gõ, tiếng giấy. */
function hoi(c, t0, dai, to, f, { f2, q = 1, loai = "bandpass", len } = {}) {
  const bd = c.currentTime + t0, s = c.createBufferSource(), l = c.createBiquadFilter();
  s.buffer = nhieu(c); l.type = loai; l.Q.value = q;
  l.frequency.setValueAtTime(f, bd); if (f2) l.frequency.exponentialRampToValueAtTime(f2, bd + dai);
  s.connect(l).connect(bao(c, bd, dai, to, len)); s.start(bd, Math.random()); s.stop(bd + dai + 0.02);
}
/* Chuông: hoạ âm lệch nguyên nên nghe ra kim loại chứ không phải tiếng bíp. */
const chuong = (c, f, t0, dai, to) => [[1, 1], [2, 0.3], [2.76, 0.22], [5.4, 0.07]].forEach(([h, m]) => not(c, f * h, t0, dai / Math.sqrt(h), to * m));
/* Kim loại va nhau. */
const cach = (c, t0, to, cao = 1) => { [[415, 1], [667, 0.7], [1130, 0.5], [1870, 0.3]].forEach(([f, m]) => not(c, f * cao, t0, 0.13, to * m, { song: "triangle", len: 0.002 })); hoi(c, t0, 0.045, to * 1.6, 3200 * cao, { len: 0.002 }); };
const thup = (c, t0, to, f = 130) => not(c, f, t0, 0.16, to, { f2: 48, len: 0.004 });

const NGU_CUNG = [523.25, 587.33, 659.25, 783.99, 880, 1046.5];

export const AM_GA = {
  /* Lên tàu: hai tiếng chuông báo, hơi cửa đóng, cửa khép « thụp ». */
  gaLenTau: (c) => {
    chuong(c, 659.25, 0, 0.55, 0.2); chuong(c, 523.25, 0.2, 0.7, 0.2);
    hoi(c, 0.5, 0.42, 0.2, 5200, { f2: 1700, q: 0.7, len: 0.05 }); thup(c, 0.9, 0.42); cach(c, 0.9, 0.05, 0.7);
  },
  /* Tàu chạy sang ga kế: gió lướt và bánh xe qua mối ray, hai nhịp « tạch tạch ». */
  gaTauChay: (c) => {
    hoi(c, 0, 0.72, 0.15, 260, { f2: 1150, q: 0.8, len: 0.32 });
    [0.06, 0.14, 0.36, 0.43].forEach((t, k) => { thup(c, t, k % 2 ? 0.16 : 0.22, 175); hoi(c, t, 0.03, 0.1, 2300, { q: 2, len: 0.002 }); });
  },
  /* Đúng: hai tiếng chuông; càng nối chuỗi dài càng lên cao (ngũ cung, tối đa sáu bậc). */
  gaDung: (c, { bac = 0 } = {}) => { const k = Math.min(bac, NGU_CUNG.length - 1), f = NGU_CUNG[k]; chuong(c, f, 0, 0.3, 0.19); chuong(c, f * 1.5, 0.085, 0.42, 0.21); },
  /* Sai: hai nốt gỗ trầm đi xuống, không chói, không « è è » như còi phạt. */
  gaSai: (c) => { not(c, 233, 0, 0.2, 0.26, { song: "triangle", f2: 208 }); not(c, 174.6, 0.13, 0.32, 0.28, { song: "triangle", f2: 147 }); hoi(c, 0, 0.05, 0.08, 620); },
  /* Mất tim: một tiếng « bộp » rồi mảnh vỡ li ti. */
  gaTimVo: (c) => { thup(c, 0, 0.32, 180); [2637, 2093, 2349, 1568].forEach((f, k) => not(c, f, 0.05 + k * 0.045, 0.1, 0.045)); },
  /* Bấm dấu lên vé. */
  gaBamVe: (c) => { hoi(c, 0, 0.03, 0.2, 2600, { q: 1.5, len: 0.002 }); thup(c, 0.035, 0.42, 155); hoi(c, 0.05, 0.1, 0.07, 900); },
  /* Móc hai toa vào nhau, và gỡ ra. */
  gaMocToa: (c) => { cach(c, 0, 0.1, 1.15); cach(c, 0.075, 0.15, 0.85); thup(c, 0.075, 0.2, 150); },
  gaGoToa: (c) => { cach(c, 0, 0.2, 1.3); hoi(c, 0.02, 0.1, 0.18, 1800, { f2: 700 }); },
  /* Nhặt một thẻ. */
  gaNhat: (c) => { not(c, 610, 0, 0.07, 0.36, { song: "triangle", f2: 820, len: 0.003 }); hoi(c, 0, 0.025, 0.2, 3600, { len: 0.002 }); },
  /* Bảng giờ tàu lật một ô: ba lá nhựa rơi thật nhanh. */
  gaLatChu: (c) => [0, 0.026, 0.056].forEach((t, k) => { hoi(c, t, 0.022, [0.45, 0.6, 0.95][k], [2500, 2150, 1650][k], { q: 2.2, len: 0.0015 }); not(c, 330 - k * 45, t, 0.035, 0.24, { song: "triangle", len: 0.002 }); }),
  /* Ba nốt mở đầu của loa nhà ga; giọng đọc vào sau DAN_LOA mili giây. */
  gaLoa: (c) => [783.99, 587.33, 880].forEach((f, k) => chuong(c, f, k * 0.17, k === 2 ? 0.6 : 0.36, 0.15)),
  /* Nhắc sai dấu: « tinh » hai lần cùng nốt. */
  gaNhacDau: (c) => [0, 0.13].forEach((t) => chuong(c, 740, t, 0.2, 0.13)),
  /* Tới ga: phanh rít nhẹ, xì hơi, rồi chuỗi chuông mừng. */
  gaToiGa: (c) => {
    not(c, 1480, 0, 0.42, 0.028, { f2: 760, len: 0.08 }); hoi(c, 0, 0.45, 0.09, 1500, { f2: 420, len: 0.06 }); hoi(c, 0.42, 0.3, 0.12, 6000, { loai: "highpass", len: 0.02 });
    [523.25, 659.25, 783.99, 1046.5].forEach((f, k) => chuong(c, f, 0.5 + k * 0.1, k === 3 ? 1.1 : 0.5, 0.18));
    [261.63, 329.63, 392].forEach((f) => not(c, f, 0.8, 1.05, 0.07, { song: "triangle", len: 0.05 }));
  },
  /* Từng ngôi sao: sao sau cao hơn sao trước. */
  gaSao: (c, { bac = 0 } = {}) => { const f = [1046.5, 1318.5, 1568][Math.min(bac, 2)]; chuong(c, f, 0, 0.5, 0.22); not(c, f * 2, 0.05, 0.3, 0.06); },
  /* Hết tim: tàu tắt máy, tiếng trầm trôi xuống. */
  gaHetTim: (c) => { not(c, 330, 0, 0.95, 0.15, { song: "triangle", f2: 82, len: 0.02 }); not(c, 247, 0.02, 0.95, 0.1, { f2: 62, len: 0.02 }); hoi(c, 0.55, 0.6, 0.1, 3000, { f2: 500, len: 0.12 }); },
};
export const DAN_LOA = 900;
