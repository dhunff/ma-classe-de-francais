import { tr } from "./i18n.jsx";

/* Ảnh chuỗi ngày học để đăng story (14/11, chủ dự án): khổ 1080 × 1920 (9:16, khổ story Instagram /
 * Facebook), vẽ bằng canvas ngay trên máy, không gửi gì lên máy chủ. Cùng hình ngọn lửa và bảng màu
 * với lớp phủ mừng mốc (MungChuoi.jsx) để ảnh giống hệt thứ học sinh vừa thấy.
 * Chia sẻ: Web Share API kèm tệp (điện thoại mở bảng chia sẻ, có Instagram, Facebook…); máy không hỗ
 * trợ thì tải ảnh về để tự đăng. */

/* Ngọn lửa theo ẢNH MẪU chủ dự án gửi (23/12 lần 4), KHÔNG viền trắng: thân bốn lưỡi đầu nhọn, mảng tối ở khe, lớp
   giữa ba ngọn, lõi kem, ba giọt lửa rời. Mỗi hình là một vòng ĐIỂM [x, y, 1 = đỉnh nhọn] nối bằng đường cong
   (viewBox 200 × 240, gốc lửa ở y = 236), nên dáng nào cũng TÍNH được: `hinhLua(cao, pha)` cho dáng ở độ lớn `cao`
   (0 = chưa cháy, 1 = đủ lửa) và nhịp sóng `pha`. Nguồn DUY NHẤT cho màn mừng, ô chuỗi (NgonLua.jsx) và ảnh story.
   Thứ tự: thân, giữa, lõi, mảng tối (vẽ cắt theo thân), giọt lửa. `tre`: lệch nhịp so với thân. */
const HINH_LUA = [
  { tre: 0, vong: [[[103.9, 236], [78.2, 231.1], [52.4, 217.5], [32.7, 199.3], [19.8, 177.3], [15, 153.8], [16.3, 137.2], [20.9, 129.1, 1], [23.3, 138.7], [30.7, 150.8, 1], [29.7, 138.7], [31.9, 123.5], [39.5, 107.6], [47.8, 91.7], [50.9, 78], [50.6, 70.5], [47.4, 62.6, 1], [56.9, 65.9], [65.3, 76.5], [70.1, 97.4, 1], [75.1, 90.2], [76.4, 78], [73.6, 59.8], [74.4, 46.2], [81.2, 31], [94.8, 16.6], [110, 7.5], [119.1, 4.1, 1], [113.3, 14.4], [111.5, 28], [115.3, 43.2], [125.2, 58.3], [138.8, 74.2], [147.1, 88.6], [150.6, 105.3], [150.3, 117.8, 1], [157, 109.9], [159.3, 99.3], [159.6, 88.3, 1], [169.1, 96.2], [178.2, 111.4], [184, 131.1], [185, 153.8], [179.7, 179.6], [168.4, 202.3], [150.9, 220.5], [128.2, 231.9]]] },
  { tre: 0.35, vong: [[[103.9, 232.7], [73.6, 225.1], [52.4, 208.4], [41.8, 187.2], [41, 170.5], [45.6, 153.8], [53.9, 135.6], [55.7, 128.1], [55.4, 120.8, 1], [63, 126.5], [67.6, 141.7, 1], [73.6, 129.6], [85.7, 118.2], [94.8, 106.1], [99.8, 91.7], [99.4, 82.6], [97, 73.2, 1], [110, 78.8], [122.1, 93.2], [129.7, 109.9], [131.2, 126.5], [133.5, 141.7], [138.8, 148.5], [146.4, 143.2], [150.9, 135.6, 1], [157.8, 149.3], [160.6, 167.5], [159.3, 185.7], [150.9, 205.4], [135.8, 222.1]]] },
  { tre: 0.7, vong: [[[103.9, 231.5], [81.2, 225.1], [63, 211.4], [53.9, 196.3], [52.1, 182.6], [53.6, 175.1, 1], [61.5, 182.6], [69.1, 178.1], [75.1, 158.4], [88.8, 140.2], [102.4, 128.1], [106.7, 120.5], [107.7, 113.7, 1], [115.3, 125], [116.8, 137.2], [118.3, 153.8], [125.2, 172], [134.3, 179.6], [141.8, 169, 1], [144.4, 182.6], [141.8, 202.3], [131.2, 217.5], [119.1, 227.4]]] },
  { tre: 0, vong: [[[119.1, 4.1, 1], [104.7, 18.2], [98.9, 37.1], [103.2, 53], [115.3, 68.2], [127.4, 81.1], [134.3, 97.7], [136.5, 117.4], [146.4, 129.6], [157, 122], [163.8, 105.3], [161.5, 90.2], [172.2, 68.9], [141.8, 38.6], [126.7, 11.3]],
    [[53.9, 59.8], [58.5, 78], [59.2, 93.2], [63.8, 105.3], [71.3, 108.7], [81.2, 102.3], [87, 87.1], [84.2, 68.9], [81.7, 53.8], [72.1, 53.8], [69.1, 75], [63, 65.9]],
    [[20.9, 126.5, 1], [20.6, 143.2], [26.6, 158.4], [36.5, 166], [43.3, 158.4], [41.8, 141.7], [39.5, 126.5], [28.1, 125]],
    [[159.6, 85.6, 1], [166.4, 109.9], [164.6, 126.5], [157, 138.7], [160.8, 162.9], [159.3, 184.2], [149.4, 205.4], [170.6, 205.4], [187.3, 159.9], [185.8, 122], [170.6, 91.7]]] },
  { tre: 1.1, vong: [[[135.3, 29.2, 1], [131.2, 37.1], [132, 47.7], [139.6, 55.3], [142.3, 60.8, 1], [145.2, 50.7], [142.6, 41.6], [137, 36.3]],
    [[31.6, 89.9, 1], [29.4, 94.7], [24.4, 102.3], [24.5, 107.6], [27.4, 111.8, 1], [29.7, 105.3], [33.8, 97.7], [33.6, 93.2]],
    [[160.9, 71.1], [158.8, 74.7], [160.9, 78.3], [163.1, 74.7]]] },
];
const so1 = (x) => Math.round(x * 10) / 10;
function duongTron(P) {
  const n = P.length;
  const tay = (p, q, dai) => { const x = q[0] - p[0], y = q[1] - p[1], l = Math.hypot(x, y) || 1; return [(x / l) * dai * 0.36, (y / l) * dai * 0.36]; };
  let d = `M${so1(P[0][0])} ${so1(P[0][1])}`;
  for (let i = 0; i < n; i++) {
    const a = P[(i - 1 + n) % n], b = P[i], c = P[(i + 1) % n], e = P[(i + 2) % n], dai = Math.hypot(c[0] - b[0], c[1] - b[1]);
    /* Đỉnh nhọn: tay nắm hướng vào tay nắm của điểm bên cạnh, nên hai cạnh cong đều và gặp nhau thành mũi. */
    let u = b[2] ? null : tay(a, c, dai), v = c[2] ? null : tay(b, e, dai);
    if (!u) u = tay(b, v ? [c[0] - v[0], c[1] - v[1]] : c, dai);
    if (!v) v = tay([b[0] + u[0], b[1] + u[1]], c, dai);
    d += `C${so1(b[0] + u[0])} ${so1(b[1] + u[1])} ${so1(c[0] - v[0])} ${so1(c[1] - v[1])} ${so1(c[0])} ${so1(c[1])}`;
  }
  return `${d}Z`;
}
/* Sóng chạy từ gốc lên ngọn: gốc đứng yên, càng lên cao càng lượn; các lớp lệch pha nhau. */
export const hinhLua = (cao = 1, pha = 0) => HINH_LUA.map(({ tre, vong }) => vong.map((P) => {
  const f = pha - tre, rong = Math.pow(cao, 0.75);
  return duongTron(P.map(([x, y, nhon]) => {
    const h = (236 - y) / 236;
    const lac = 8 * Math.pow(h, 1.5) * Math.sin(f - h * 3.2) + 2 * h * Math.sin(f * 2 - h * 6 + x * 0.04);
    return [100 + (x - 100) * rong + lac * Math.min(1, cao * 1.4), 236 - (236 - y) * cao * (1 + 0.03 * h * Math.sin(f * 2 + 1)), nhon];
  }));
}).join(""));
export const LUA_KHUNG = [-24, -24, 248, 284];   // chừa chỗ cho quầng sáng
export const LUA_SO_Y = 180;                     // tâm số ngày
export const coSoLua = (so) => [84, 84, 76, 60, 46][Math.min(4, String(so).length)];
/* Chuyển sắc từng lớp: [y trên, y dưới, các chặng [vị trí, màu, độ đục]]. */
export const sacLua = (mau) => [
  [4, 236, [[0, mau[1], 1], [0.62, mau[1], 1], [1, mau[0], 1]]],
  [70, 232, [[0, mau[3], 0.8], [0.55, mau[3], 1], [1, mau[0], 1]]],
  [112, 232, [[0, mau[0], 1], [0.5, mau[2], 0.85], [1, mau[2], 1]]],
  [4, 236, [[0, mau[4], 0.62], [0.55, mau[4], 0.42], [1, mau[4], 0]]],
  [30, 112, [[0, mau[1], 1], [1, mau[0], 1]]],
];
export const NHOE_LUA = [0, 0.7, 1.1, 1.8, 0.3];  // độ nhoè mép từng lớp

/* Bản đứng yên thành chuỗi SVG, để vẽ lên canvas (không có số: phông web không vào được ảnh SVG; quầng sáng do
   canvas vẽ bằng bóng đổ). Máy nào bỏ qua bộ lọc nhoè trong ảnh SVG thì mép chỉ sắc hơn, hình vẫn đúng. */
function svgLua(mau, rong) {
  const [x, y, w, h] = LUA_KHUNG, d = hinhLua(1, 0);
  const to = (k) => `<path d="${d[k]}" fill="url(#s${k})" filter="url(#n${k})"/>`;
  const vien = (k, sac, day, mo) => `<g clip-path="url(#c${k})"><path d="${d[k]}" fill="none" stroke="${sac}" stroke-width="${day}" opacity="${mo}" filter="url(#n3)"/></g>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${rong}" height="${Math.round(rong * h / w)}" viewBox="${x} ${y} ${w} ${h}"><defs>${
    sacLua(mau).map(([y1, y2, ch], k) => `<linearGradient id="s${k}" gradientUnits="userSpaceOnUse" x1="0" y1="${y1}" x2="0" y2="${y2}">${ch.map(([o, m, a]) => `<stop offset="${o}" stop-color="${m}" stop-opacity="${a}"/>`).join("")}</linearGradient><filter id="n${k}" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="${NHOE_LUA[k]}"/></filter>`).join("")
  }<clipPath id="c0"><path d="${d[0]}"/></clipPath><clipPath id="c1"><path d="${d[1]}"/></clipPath></defs><path d="${d[0]}" fill="url(#s0)"/><g clip-path="url(#c0)">${to(3)}</g>${vien(0, mau[0], 6, 0.5)}${to(1)}${vien(1, mau[2], 5, 0.4)}${to(2)}${to(4)}</svg>`;
}

/* Mốc mừng: 3, 10, 30, 100 rồi mỗi 100 ngày. */
export const laMocChuoi = (n) => n === 3 || n === 10 || n === 30 || (n >= 100 && n % 100 === 0);
export const mocGanNhat = (n) => (n >= 100 ? Math.floor(n / 100) * 100 : n >= 30 ? 30 : n >= 10 ? 10 : n >= 3 ? 3 : 0);
export const mocKeTiep = (n) => (n < 3 ? 3 : n < 10 ? 10 : n < 30 ? 30 : n < 100 ? 100 : (Math.floor(n / 100) + 1) * 100);

/* Bảng màu theo mốc: [sáng, thân, lõi, phụ, đậm]. Màu cố định có chủ đích: ngọn lửa là hình minh hoạ
   riêng, không đổi theo sáng / tối như token. */
const BANG_MAU = {
  3: ["#ffc65c", "#ff7a24", "#fff1c9", "#ffab45", "#e03a10"],
  10: ["#ffb59c", "#fb5c72", "#ffeadb", "#ff9a94", "#c9184a"],
  30: ["#9be7ff", "#27b0f5", "#f0fcff", "#7fdcff", "#0f69cf"],
  100: ["#e6b8ff", "#a45cf5", "#faf0ff", "#cf9bff", "#6426cf"],
  200: ["#ffe07a", "#fdae1e", "#fffbe2", "#ffd050", "#cf5f0a"],
  300: ["#ffb8dc", "#e04fe0", "#fff0fa", "#f593e6", "#9c1aa6"],
};
/* Chưa có chuỗi: lửa tắt. */
export const MAU_TAT = ["#e2e8f0", "#b6c2d2", "#f8fafc", "#cbd5e1", "#8a9ab0"];
export const mauCua = (so) => {
  const moc = mocGanNhat(so) || 3;
  if (BANG_MAU[moc]) return BANG_MAU[moc];
  return [BANG_MAU[100], BANG_MAU[200], BANG_MAU[30], BANG_MAU[300]][(moc / 100) % 4];
};

export const loiMung = (so) => {
  const moc = mocGanNhat(so);
  return moc <= 3 ? tr("Khởi đầu rực lửa! Giữ nhịp mỗi ngày nhé.", "Un départ en feu ! Gardez le rythme.", "A blazing start! Keep it daily.")
    : moc === 10 ? tr("Thói quen học tiếng Pháp đang thành hình.", "L'habitude du français s'installe.", "The French habit is forming.")
    : moc === 30 ? tr("Một tháng không nghỉ buổi nào, quá đỉnh!", "Un mois sans pause, bravo !", "A whole month without a break!")
    : moc === 100 ? tr("Thuộc nhóm bền bỉ nhất FRACILE.", "Parmi les plus constants de FRACILE.", "Among FRACILE's most consistent learners.")
    : tr("Huyền thoại thật sự!", "Légendaire !", "Legendary!");
};

const taiAnh = (src) => new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });

/** Vẽ ảnh story (Blob PNG) cho `so` ngày chuỗi. `ten`: tên hiển thị (tuỳ chọn).
 *  23/12: cùng bộ mặt với trang chủ: nền xanh có lưới, chữ có dấu mờ, sóng trắng ở chân, Léon đứng cạnh lửa. */
export async function taoAnhChuoi(so, ten = "") {
  const W = 1080, H = 1920, cx = W / 2, mau = mauCua(so);
  const cv = document.createElement("canvas"); cv.width = W; cv.height = H;
  const g = cv.getContext("2d");
  const PHONG = '"Plus Jakarta Sans", "Segoe UI", sans-serif';
  const RONG_LUA = 790;
  const [lua, leon, logo] = await Promise.all([
    taiAnh(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgLua(mau, RONG_LUA))}`),
    taiAnh("/leon/yeah.webp"), taiAnh("/logo-fracile.webp"),
    document.fonts.load('800 120px "Plus Jakarta Sans"', "Chuỗi ngày học").catch(() => {}),
  ]);
  if (!lua) return null;
  /* Chữ căn giữa, tự thu nhỏ khi dài hơn khung. */
  const chu = (s, y, co, dam, sac, toiDa = 940) => {
    g.font = `${dam} ${co}px ${PHONG}`;
    const w = g.measureText(s).width;
    if (w > toiDa) g.font = `${dam} ${Math.floor(co * toiDa / w)}px ${PHONG}`;
    g.fillStyle = sac; g.fillText(s, cx, y);
  };

  const nen = g.createLinearGradient(0, 0, W, H);
  nen.addColorStop(0, "#17359E"); nen.addColorStop(0.5, "#2563EB"); nen.addColorStop(1, "#4338CA");
  g.fillStyle = nen; g.fillRect(0, 0, W, H);
  g.strokeStyle = "rgba(255,255,255,0.055)"; g.lineWidth = 2;
  for (let k = 60; k < H; k += 72) {
    g.beginPath(); g.moveTo(0, k); g.lineTo(W, k); g.stroke();
    if (k < W) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k, H); g.stroke(); }
  }
  g.textAlign = "center"; g.textBaseline = "middle";
  for (const [c, x, y, co, xoay] of [["é", 118, 520, 130, -0.2], ["ç", 965, 470, 120, 0.18], ["à", 92, 1090, 110, 0.15], ["ê", 985, 800, 96, -0.12], ["«", 150, 190, 96, 0], ["»", 930, 190, 96, 0]]) {
    g.save(); g.translate(x, y); g.rotate(xoay); g.font = `800 ${co}px ${PHONG}`; g.fillStyle = "rgba(255,255,255,0.13)"; g.fillText(c, 0, 0); g.restore();
  }
  const cyLua = 830;
  const quang = g.createRadialGradient(cx, cyLua, 60, cx, cyLua, 620);
  quang.addColorStop(0, "rgba(255,255,255,0.42)"); quang.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = quang; g.fillRect(0, 0, W, H);

  /* Tên dưới phần an toàn ~250 px của story. */
  if (ten) {
    chu(tr("Chuỗi ngày học của", "La série de", "The streak of"), 262, 42, 600, "rgba(255,255,255,0.86)");
    chu(ten, 350, 76, 800, "#ffffff");
  }

  /* Ngọn lửa + số. */
  const tl = RONG_LUA / LUA_KHUNG[2], cao = LUA_KHUNG[3] * tl, x0 = cx - RONG_LUA / 2, y0 = cyLua - cao / 2;
  g.save(); g.shadowColor = mau[0]; g.shadowBlur = 90; g.drawImage(lua, x0, y0, RONG_LUA, cao); g.restore();
  const xSo = x0 + (100 - LUA_KHUNG[0]) * tl, ySo = y0 + (LUA_SO_Y - LUA_KHUNG[1]) * tl;
  g.font = `800 ${coSoLua(so) * tl}px ${PHONG}`; g.lineJoin = "round"; g.lineWidth = 13 * tl; g.strokeStyle = mau[4];
  g.strokeText(String(so), xSo, ySo + 3 * tl); g.strokeText(String(so), xSo, ySo); g.fillStyle = "#ffffff"; g.fillText(String(so), xSo, ySo);

  if (leon) { g.save(); g.shadowColor = "rgba(9,20,70,0.4)"; g.shadowBlur = 40; g.shadowOffsetY = 18; g.drawImage(leon, 690, 930, 370, 370 * (leon.height / leon.width)); g.restore(); }

  chu(tr(`${so} ngày học liên tục`, `${so} jours d'affilée`, `${so}-day streak`), 1392, 96, 800, "#ffffff");
  chu(loiMung(so), 1478, 44, 600, "rgba(255,255,255,0.9)");

  /* Ba lớp sóng như chân sân khấu trang chủ, lớp cuối là nền trắng cho thương hiệu. */
  const song = (y, bien, sac) => {
    g.fillStyle = sac; g.beginPath(); g.moveTo(0, y);
    g.bezierCurveTo(W * 0.28, y - bien, W * 0.52, y + bien, W * 0.74, y + bien * 0.35);
    g.bezierCurveTo(W * 0.86, y, W * 0.94, y - bien * 0.4, W, y - bien * 0.2);
    g.lineTo(W, H); g.lineTo(0, H); g.closePath(); g.fill();
  };
  song(1560, 70, "rgba(255,255,255,0.14)"); song(1596, -54, "rgba(255,255,255,0.2)"); song(1632, 46, "#ffffff");
  g.font = `800 72px ${PHONG}`;
  const rongTen = g.measureText("FRACILE").width, xL = cx - (rongTen + 116) / 2;
  if (logo) g.drawImage(logo, xL, 1692, 92, 92);
  g.textAlign = "left"; g.fillStyle = "#0F172A"; g.fillText("FRACILE", xL + 116, 1741);
  g.textAlign = "center";
  chu(tr("Học tiếng Pháp mỗi ngày tại fracile.vn", "Le français chaque jour sur fracile.vn", "French every day at fracile.vn"), 1826, 38, 700, "#2563EB");

  return await new Promise((ok) => cv.toBlob((b) => ok(b), "image/png"));
}

const tenTep = (so) => `fracile-chuoi-${so}-ngay.png`;

export function luuAnh(blob, so) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a"); a.href = url; a.download = tenTep(so);
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

/** Chia sẻ ảnh (bảng chia sẻ của máy); không hỗ trợ thì tải về. Trả "chia_se" | "huy" | "da_tai". */
export async function chiaSeAnh(blob, so) {
  const file = new File([blob], tenTep(so), { type: "image/png" });
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: "FRACILE", text: tr(`Chuỗi ${so} ngày học tiếng Pháp trên FRACILE!`, `${so} jours de français d'affilée sur FRACILE !`, `${so}-day French streak on FRACILE!`) });
      return "chia_se";
    } catch (e) { if (e?.name === "AbortError") return "huy"; }
  }
  luuAnh(blob, so);
  return "da_tai";
}
