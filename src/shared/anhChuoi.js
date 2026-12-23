import { tr } from "./i18n.jsx";

/* Ảnh chuỗi ngày học để đăng story (14/11, chủ dự án): khổ 1080 × 1920 (9:16, khổ story Instagram /
 * Facebook), vẽ bằng canvas ngay trên máy, không gửi gì lên máy chủ. Cùng hình ngọn lửa và bảng màu
 * với lớp phủ mừng mốc (MungChuoi.jsx) để ảnh giống hệt thứ học sinh vừa thấy.
 * Chia sẻ: Web Share API kèm tệp (điện thoại mở bảng chia sẻ, có Instagram, Facebook…); máy không hỗ
 * trợ thì tải ảnh về để tự đăng. */

/* Ngọn lửa BA LỚP mềm của bản 14/11 (23/12: đã thử kiểu sticker viền trắng rồi TRẢ LẠI theo chủ dự án: không viền
   trắng). viewBox 200 × 240; mỗi lớp có BA DÁNG cùng số lệnh vẽ (đứng, nghiêng phải, nghiêng trái) để biến hình.
   Số ngày nằm trong bụng lửa. `lopLua` là nguồn DUY NHẤT cho màn mừng, ô chuỗi (NgonLua.jsx) và ảnh story. */
const LUA_NGOAI_DANG = [
  "M100 4 C116 34 150 52 156 90 C160 112 152 124 146 132 C164 124 178 106 180 88 C194 112 198 140 190 168 C178 210 142 236 100 236 C58 236 22 210 12 170 C4 140 14 108 30 88 C32 106 42 120 56 128 C48 104 52 80 66 60 C78 42 92 26 100 4 Z",
  "M108 2 C120 36 152 56 158 92 C162 114 154 126 148 134 C168 126 182 104 186 84 C198 112 200 142 190 170 C178 210 142 236 100 236 C58 236 22 210 12 170 C6 142 16 112 28 94 C32 110 42 122 56 130 C46 106 50 80 64 60 C80 40 98 24 108 2 Z",
  "M92 6 C110 34 146 50 152 88 C156 110 150 122 144 130 C160 122 172 108 176 92 C192 114 196 140 188 168 C176 210 142 236 100 236 C58 236 24 210 14 170 C6 140 12 106 26 84 C30 102 40 118 54 126 C48 102 52 78 64 58 C74 40 86 24 92 6 Z",
];
const LUA_GIUA_DANG = [
  "M100 56 C110 84 136 100 140 132 C144 160 136 184 126 198 C116 214 108 222 100 222 C80 222 62 206 58 180 C54 154 64 132 78 116 C84 132 92 138 96 136 C90 112 92 82 100 56 Z",
  "M106 54 C116 84 140 102 142 134 C146 162 136 186 126 200 C116 214 108 222 100 222 C80 222 62 206 58 180 C54 156 62 134 76 118 C84 134 92 140 98 138 C92 112 96 80 106 54 Z",
  "M94 58 C106 84 132 100 136 130 C140 158 134 184 124 198 C114 214 106 222 100 222 C80 222 64 206 60 180 C56 152 66 130 80 114 C86 130 92 136 96 134 C88 110 88 82 94 58 Z",
];
const LUA_LOI_DANG = [
  "M100 120 C112 146 128 162 126 190 C124 210 112 222 100 222 C88 222 76 210 74 190 C72 162 88 146 100 120 Z",
  "M104 118 C116 146 130 164 127 191 C124 210 112 222 100 222 C88 222 76 210 75 190 C74 162 92 146 104 118 Z",
  "M97 122 C108 146 126 162 125 190 C123 210 112 222 100 222 C88 222 77 210 74 190 C71 160 86 146 97 122 Z",
];
export const LUA_KHUNG = [-20, -20, 240, 280];   // chừa chỗ cho quầng sáng
export const LUA_SO_Y = 170;                     // tâm số ngày
export const coSoLua = (so) => [90, 90, 78, 60, 46][Math.min(4, String(so).length)];

/* `diem`: [vị trí, màu, độ đục]. `quang`: lớp có quầng sáng toả quanh. */
export const lopLua = (mau, id) => ({
  chuyenSac: [
    { id: `${id}-n`, loai: "linearGradient", hinh: { x1: 0, y1: 0, x2: 0, y2: 1 }, diem: [[0, mau[0], 1], [0.55, mau[1], 1], [1, mau[4], 1]] },
    { id: `${id}-g`, loai: "linearGradient", hinh: { x1: 0, y1: 0.15, x2: 0, y2: 1 }, diem: [[0, mau[2], 0.95], [1, mau[3], 0.85]] },
    { id: `${id}-l`, loai: "radialGradient", hinh: { cx: 0.5, cy: 0.74, r: 0.45 }, diem: [[0, "#ffffff", 1], [0.6, mau[2], 0.85], [1, mau[2], 0.1]] },
  ],
  lop: [
    { dang: LUA_NGOAI_DANG, fill: `url(#${id}-n)`, dai: 3.2, tre: 0, quang: true },
    { dang: LUA_GIUA_DANG, fill: `url(#${id}-g)`, dai: 2.4, tre: 0.3 },
    { dang: LUA_LOI_DANG, fill: `url(#${id}-l)`, dai: 1.7, tre: 0.15 },
  ],
});

/* Bản đứng yên thành chuỗi SVG, để vẽ lên canvas (không có số: phông web không vào được ảnh SVG; quầng sáng do
   canvas vẽ bằng bóng đổ, vì bộ lọc SVG trong ảnh không chắc chạy trên mọi máy). */
function svgLua(mau, rong) {
  const { chuyenSac, lop } = lopLua(mau, "s");
  const [x, y, w, h] = LUA_KHUNG;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${rong}" height="${Math.round(rong * h / w)}" viewBox="${x} ${y} ${w} ${h}"><defs>${
    chuyenSac.map((s) => `<${s.loai} id="${s.id}" ${Object.entries(s.hinh).map(([k, v]) => `${k}="${v}"`).join(" ")}>${s.diem.map(([o, m, d]) => `<stop offset="${o}" stop-color="${m}" stop-opacity="${d}"/>`).join("")}</${s.loai}>`).join("")
  }</defs>${lop.map((l) => `<path d="${l.dang[0]}" fill="${l.fill}"/>`).join("")}</svg>`;
}

/* Mốc mừng: 3, 10, 30, 100 rồi mỗi 100 ngày. */
export const laMocChuoi = (n) => n === 3 || n === 10 || n === 30 || (n >= 100 && n % 100 === 0);
export const mocGanNhat = (n) => (n >= 100 ? Math.floor(n / 100) * 100 : n >= 30 ? 30 : n >= 10 ? 10 : n >= 3 ? 3 : 0);
export const mocKeTiep = (n) => (n < 3 ? 3 : n < 10 ? 10 : n < 30 ? 30 : n < 100 ? 100 : (Math.floor(n / 100) + 1) * 100);

/* Bảng màu theo mốc: [sáng, thân, lõi, phụ, đậm]. Màu cố định có chủ đích: ngọn lửa là hình minh hoạ
   riêng, không đổi theo sáng / tối như token. */
const BANG_MAU = {
  3: ["#ffc46b", "#ff7a1a", "#fff4cc", "#ffa04d", "#e35d00"],
  10: ["#ff9aa2", "#f43f5e", "#ffe3e8", "#fb7185", "#be123c"],
  30: ["#8ee0ff", "#0ea5e9", "#e3f8ff", "#38bdf8", "#0369a1"],
  100: ["#efb6ff", "#a855f7", "#f8eaff", "#c084fc", "#7e22ce"],
  200: ["#fff0a6", "#f59e0b", "#fffbe8", "#fbbf24", "#b45309"],
  300: ["#fbb6dc", "#d946ef", "#ffe8f7", "#f0abfc", "#a21caf"],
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
