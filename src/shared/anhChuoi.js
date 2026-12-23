import { tr } from "./i18n.jsx";

/* Ảnh chuỗi ngày học để đăng story (14/11, chủ dự án): khổ 1080 × 1920 (9:16, khổ story Instagram /
 * Facebook), vẽ bằng canvas ngay trên máy, không gửi gì lên máy chủ. Cùng hình ngọn lửa và bảng màu
 * với lớp phủ mừng mốc (MungChuoi.jsx) để ảnh giống hệt thứ học sinh vừa thấy.
 * Chia sẻ: Web Share API kèm tệp (điện thoại mở bảng chia sẻ, có Instagram, Facebook…); máy không hỗ
 * trợ thì tải ảnh về để tự đăng. */

/* Ngọn lửa kiểu STICKER (23/12, chủ dự án: « lửa phải đẹp vào », đồng bộ với Léon): viền trắng dày, thân bóng
   tô từ lõi vàng ra mép đậm, lửa trong, vệt sáng, số ngày nằm trong bụng lửa. viewBox 200 × 240. Hai lớp biến
   hình có BA DÁNG cùng số lệnh vẽ (đứng, ngả phải, ngả trái); phần bụng dưới giữ nguyên để số không bị lấn.
   `lopLua` là nguồn DUY NHẤT: màn mừng, ô chuỗi (NgonLua.jsx) và ảnh story cùng vẽ từ đây. */
const THAN_DANG = [
  "M112 6 C116 40 142 58 157 86 C164 80 168 72 168 60 C187 86 195 116 193 146 C189 202 150 234 100 234 C50 234 9 202 8 148 C8 116 22 94 39 74 C41 92 47 104 60 110 C56 70 78 34 112 6 Z",
  "M124 8 C124 42 146 60 159 88 C167 82 173 73 175 61 C190 88 195 118 193 146 C189 202 150 234 100 234 C50 234 9 202 8 148 C8 118 24 95 45 78 C44 94 49 106 61 111 C59 72 86 40 124 8 Z",
  "M99 8 C108 40 138 58 154 86 C160 79 162 70 160 58 C182 84 194 114 193 146 C189 202 150 234 100 234 C50 234 9 202 8 148 C7 114 18 90 31 72 C36 90 44 103 58 109 C51 72 69 36 99 8 Z",
];
const TRONG_DANG = [
  "M108 84 C111 112 137 126 149 154 C161 188 138 221 100 221 C62 221 40 192 48 160 C53 143 66 134 72 118 C77 131 82 138 90 140 C87 118 94 100 108 84 Z",
  "M116 86 C116 114 140 128 150 155 C161 188 138 221 100 221 C62 221 40 192 48 160 C54 144 69 136 77 121 C80 133 85 140 92 141 C91 120 100 102 116 86 Z",
  "M98 86 C105 112 133 126 148 154 C161 188 138 221 100 221 C62 221 40 192 48 160 C51 142 61 132 66 116 C73 130 79 137 88 139 C83 118 88 102 98 86 Z",
];
export const LUA_KHUNG = [-22, -18, 244, 276];   // chừa chỗ cho viền trắng
export const LUA_SO_Y = 172;                     // tâm số ngày
export const coSoLua = (so) => [96, 96, 82, 62, 48][Math.min(4, String(so).length)];

export const lopLua = (mau, id) => ({
  chuyenSac: [
    { id: `${id}-than`, cx: 0.5, cy: 0.86, r: 0.88, diem: [[0, mau[0]], [0.42, mau[1]], [1, mau[4]]] },
    { id: `${id}-trong`, cx: 0.5, cy: 0.82, r: 0.8, diem: [[0, mau[2]], [0.45, mau[0]], [1, mau[1]]] },
  ],
  lop: [
    { dang: THAN_DANG, fill: "#ffffff", stroke: "#ffffff", day: 26, dai: 3.4 },
    { dang: THAN_DANG, fill: `url(#${id}-than)`, stroke: `url(#${id}-than)`, day: 7, dai: 3.4 },
    { dang: TRONG_DANG, fill: `url(#${id}-trong)`, stroke: `url(#${id}-trong)`, day: 5, dai: 2.6 },
    /* Vệt bóng bên trái và một chấm: cho cảm giác nhựa bóng, cùng chất với sticker Léon. */
    { dang: ["M24 160 C22 139 27 122 36 107"], fill: "none", stroke: "rgba(255,255,255,0.62)", day: 8 },
    { dang: ["M29 180 L29.5 181"], fill: "none", stroke: "rgba(255,255,255,0.62)", day: 8 },
  ],
});

/* Bản đứng yên thành chuỗi SVG, để vẽ lên canvas (không có số: phông web không vào được ảnh SVG). */
function svgLua(mau, rong) {
  const { chuyenSac, lop } = lopLua(mau, "s");
  const [x, y, w, h] = LUA_KHUNG;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${rong}" height="${Math.round(rong * h / w)}" viewBox="${x} ${y} ${w} ${h}"><defs>${
    chuyenSac.map((s) => `<radialGradient id="${s.id}" cx="${s.cx}" cy="${s.cy}" r="${s.r}">${s.diem.map(([o, m]) => `<stop offset="${o}" stop-color="${m}"/>`).join("")}</radialGradient>`).join("")
  }</defs>${lop.map((l) => `<path d="${l.dang[0]}" fill="${l.fill}" stroke="${l.stroke}" stroke-width="${l.day}" stroke-linejoin="round" stroke-linecap="round"/>`).join("")}</svg>`;
}

/* Mốc mừng: 3, 10, 30, 100 rồi mỗi 100 ngày. */
export const laMocChuoi = (n) => n === 3 || n === 10 || n === 30 || (n >= 100 && n % 100 === 0);
export const mocGanNhat = (n) => (n >= 100 ? Math.floor(n / 100) * 100 : n >= 30 ? 30 : n >= 10 ? 10 : n >= 3 ? 3 : 0);
export const mocKeTiep = (n) => (n < 3 ? 3 : n < 10 ? 10 : n < 30 ? 30 : n < 100 ? 100 : (Math.floor(n / 100) + 1) * 100);

/* Bảng màu theo mốc: [sáng, thân, lõi, phụ, đậm]. Màu cố định có chủ đích: ngọn lửa là hình minh hoạ
   (như sticker Léon), không đổi theo sáng / tối như token. */
const BANG_MAU = {
  3: ["#ffd24a", "#ff8a1f", "#fff6c2", "#ffa04d", "#ee3f16"],
  10: ["#ffb3c7", "#fb4d7a", "#fff0f4", "#fb7185", "#c9184a"],
  30: ["#a5ecff", "#22b3f5", "#f1fcff", "#38bdf8", "#0b63c9"],
  100: ["#e7b8ff", "#a855f7", "#fbf2ff", "#c084fc", "#6d28d9"],
  200: ["#fff0a6", "#fbb117", "#fffdf0", "#fbbf24", "#c2570c"],
  300: ["#fbb6dc", "#d946ef", "#ffeef9", "#f0abfc", "#a21caf"],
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
  g.save(); g.shadowColor = "rgba(9,20,70,0.45)"; g.shadowBlur = 60; g.shadowOffsetY = 26; g.drawImage(lua, x0, y0, RONG_LUA, cao); g.restore();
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
