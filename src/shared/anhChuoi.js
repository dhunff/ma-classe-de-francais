import { tr } from "./i18n.jsx";

/* Ảnh chuỗi ngày học để đăng story (14/11, chủ dự án): khổ 1080 × 1920 (9:16, khổ story Instagram /
 * Facebook), vẽ bằng canvas ngay trên máy, không gửi gì lên máy chủ. Cùng hình ngọn lửa và bảng màu
 * với lớp phủ mừng mốc (MungChuoi.jsx) để ảnh giống hệt thứ học sinh vừa thấy.
 * Chia sẻ: Web Share API kèm tệp (điện thoại mở bảng chia sẻ, có Instagram, Facebook…); máy không hỗ
 * trợ thì tải ảnh về để tự đăng. */

/* Ngọn lửa uốn lượn (23/12 lần 3, chủ dự án: « mềm mại hơn, nhiều đường cong uốn lượn »; KHÔNG viền trắng).
   Mỗi lớp là một vòng ĐIỂM nối bằng đường cong trơn (viewBox 200 × 240, gốc lửa ở y = 236), nên chỗ nào cũng cong
   và dáng nào cũng TÍNH được: `hinhLua(cao, pha)` cho dáng ở độ lớn `cao` (0 = chưa cháy, 1 = đủ lửa) và nhịp sóng
   `pha`. Nguồn DUY NHẤT cho màn mừng, ô chuỗi (NgonLua.jsx) và ảnh story. */
const DIEM_LUA = [
  [[100, 236], [60, 227], [30, 201], [18, 164], [24, 130], [39, 103], [42, 78], [28, 61], [27, 56], [32, 54], [56, 62], [69, 84], [76, 96], [83, 82], [80, 56], [90, 28], [116, 8], [145, 4], [151, 7], [149, 12], [132, 22], [122, 42], [130, 64], [148, 82], [159, 103], [168, 101], [169, 84], [161, 71], [161, 66], [166, 65], [183, 80], [191, 108], [185, 130], [186, 162], [172, 200], [142, 227]],
  [[101, 229], [68, 219], [47, 192], [48, 160], [63, 136], [66, 116], [60, 103], [65, 100], [78, 110], [85, 122], [92, 108], [92, 88], [104, 70], [120, 64], [123, 68], [114, 80], [113, 96], [126, 114], [143, 130], [153, 160], [150, 194], [132, 219]],
  [[101, 223], [79, 214], [67, 193], [72, 170], [87, 153], [93, 136], [104, 122], [109, 125], [108, 140], [118, 154], [132, 171], [135, 194], [122, 214]],
];
const so1 = (x) => Math.round(x * 10) / 10;
function duongTron(P) {
  const n = P.length;
  const tay = (p, q, dai) => { const x = q[0] - p[0], y = q[1] - p[1], l = Math.hypot(x, y) || 1; return [(x / l) * dai * 0.36, (y / l) * dai * 0.36]; };
  let d = `M${so1(P[0][0])} ${so1(P[0][1])}`;
  for (let i = 0; i < n; i++) {
    const a = P[(i - 1 + n) % n], b = P[i], c = P[(i + 1) % n], e = P[(i + 2) % n], dai = Math.hypot(c[0] - b[0], c[1] - b[1]);
    const u = tay(a, c, dai), v = tay(b, e, dai);
    d += `C${so1(b[0] + u[0])} ${so1(b[1] + u[1])} ${so1(c[0] - v[0])} ${so1(c[1] - v[1])} ${so1(c[0])} ${so1(c[1])}`;
  }
  return `${d}Z`;
}
/* Sóng chạy từ gốc lên ngọn: gốc đứng yên, càng lên cao càng lượn; các lớp lệch pha nhau. */
export const hinhLua = (cao = 1, pha = 0) => DIEM_LUA.map((P, lop) => {
  const f = pha - lop * 0.5, rong = Math.pow(cao, 0.75);
  return duongTron(P.map(([x, y]) => {
    const h = (236 - y) / 236;
    const lac = 9 * Math.pow(h, 1.5) * Math.sin(f - h * 3.4) + 2.2 * h * Math.sin(f * 2 - h * 7 + x * 0.05);
    return [100 + (x - 100) * rong + lac * Math.min(1, cao * 1.4), 236 - (236 - y) * cao * (1 + 0.035 * h * Math.sin(f * 2 + 1))];
  }));
});
export const LUA_KHUNG = [-24, -24, 248, 284];   // chừa chỗ cho quầng sáng
export const LUA_SO_Y = 180;                     // tâm số ngày
export const coSoLua = (so) => [84, 84, 76, 60, 46][Math.min(4, String(so).length)];
/* Chuyển sắc từng lớp: [y trên, y dưới, các chặng [vị trí, màu, độ đục]]. */
export const sacLua = (mau) => [
  [0, 236, [[0, mau[4], 1], [0.45, mau[1], 1], [1, mau[0], 1]]],
  [60, 230, [[0, mau[0], 0.9], [1, mau[3], 1]]],
  [126, 224, [[0, mau[2], 0.7], [1, mau[2], 1]]],
];
export const NHOE_LUA = [0, 2.6, 4];             // độ nhoè mép từng lớp

/* Bản đứng yên thành chuỗi SVG, để vẽ lên canvas (không có số: phông web không vào được ảnh SVG; quầng sáng do
   canvas vẽ bằng bóng đổ). Máy nào bỏ qua bộ lọc nhoè trong ảnh SVG thì mép lõi chỉ sắc hơn, hình vẫn đúng. */
function svgLua(mau, rong) {
  const [x, y, w, h] = LUA_KHUNG, d = hinhLua(1, 0);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${rong}" height="${Math.round(rong * h / w)}" viewBox="${x} ${y} ${w} ${h}"><defs>${
    sacLua(mau).map(([y1, y2, ch], k) => `<linearGradient id="s${k}" gradientUnits="userSpaceOnUse" x1="0" y1="${y1}" x2="0" y2="${y2}">${ch.map(([o, m, a]) => `<stop offset="${o}" stop-color="${m}" stop-opacity="${a}"/>`).join("")}</linearGradient><filter id="n${k}" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="${NHOE_LUA[k]}"/></filter>`).join("")
  }<clipPath id="c"><path d="${d[0]}"/></clipPath></defs>${
    d.map((p, k) => `<path d="${p}" fill="url(#s${k})"${k ? ` filter="url(#n${k})"` : ""}/>${k ? "" : `<g clip-path="url(#c)"><path d="${p}" fill="none" stroke="${mau[3]}" stroke-width="7" opacity="0.55" filter="url(#n1)"/></g>`}`).join("")
  }</svg>`;
}

/* Mốc mừng: 3, 10, 30, 100 rồi mỗi 100 ngày. */
export const laMocChuoi = (n) => n === 3 || n === 10 || n === 30 || (n >= 100 && n % 100 === 0);
export const mocGanNhat = (n) => (n >= 100 ? Math.floor(n / 100) * 100 : n >= 30 ? 30 : n >= 10 ? 10 : n >= 3 ? 3 : 0);
export const mocKeTiep = (n) => (n < 3 ? 3 : n < 10 ? 10 : n < 30 ? 30 : n < 100 ? 100 : (Math.floor(n / 100) + 1) * 100);

/* Bảng màu theo mốc: [sáng, thân, lõi, phụ, đậm]. Màu cố định có chủ đích: ngọn lửa là hình minh hoạ
   riêng, không đổi theo sáng / tối như token. */
const BANG_MAU = {
  3: ["#ffb13b", "#ff7a1a", "#fff3c4", "#ffc84a", "#f0431c"],
  10: ["#ff9fb0", "#fb4d7a", "#fff0f4", "#ffc2cf", "#c9184a"],
  30: ["#8ee0ff", "#22b8f5", "#f3fdff", "#b5efff", "#1279d8"],
  100: ["#dcaaff", "#a855f7", "#fbf2ff", "#ecccff", "#6d28d9"],
  200: ["#ffd95a", "#fbad17", "#fffbe0", "#ffeb94", "#d9650c"],
  300: ["#f9a8d8", "#e04bea", "#ffeef9", "#fccdec", "#a21caf"],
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
  const RONG_LUA = 760;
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
