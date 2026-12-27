import React from "react";
import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import { BookOpen, Crown, Headphones, Leaf, Mic, PartyPopper, PenLine, Puzzle, Rocket, Hourglass, Star, Zap } from "lucide-react";
import { CON_VAT } from "./avatars.jsx";
import { LUA_KHUNG, LUA_SO_Y, coSoLua, mauCua, svgLua } from "./anhChuoi.js";
import { TI_LE } from "./theChiaSe.js";

/* Bộ VẼ thẻ chia sẻ (27/12): vẽ thẳng lên canvas, không chụp HTML. Ảnh xem trước chính là tệp PNG này, nên chữ, dấu và
 * ảnh trên màn hình với trong tệp luôn là một.
 *   · Phông: vẽ thử một lượt để gom đúng những chữ sẽ in, nạp đủ các mảnh Plus Jakarta Sans cho các chữ đó, rồi mới vẽ thật.
 *   · Ảnh đại diện từ máy chủ khác nạp kèm CORS; máy chủ không cho thì vẽ chữ cái đầu, không để canvas bị khoá.
 *   · Toạ độ tính trên khung 1080 px; `tyLe` 2 cho ra ảnh gấp đôi.
 * Màu cố định có chủ đích: đây là ảnh in ra, không theo bản sáng / tối. */

const HO = '"Plus Jakarta Sans"', PHONG = `${HO}, "Segoe UI", "Helvetica Neue", Arial, sans-serif`;
const KY_ICON = { CO: Headphones, CE: BookOpen, MS: Puzzle, PE: PenLine, PO: Mic };
const KHUNG = { FRAME_BERET: [Star, "#1D4ED8"], FRAME_LAUREAT: [Leaf, "#047857"], FRAME_MAITRE: [Crown, "#B45309"], FRAME_LEGENDE: [Zap, "#4F46E5"] };

const SAC = {
  royal: {
    nen: ["#0F172A", "#1E3A8A", "#2563EB"], luoi: "rgba(255,255,255,0.07)", quang: ["rgba(45,212,191,0.42)", "rgba(56,189,248,0.30)"], nenChu: "rgba(255,255,255,0.055)",
    chu: "#FFFFFF", mo: "#C7D7FE", nhan: "#99F6E4", so: ["#FFFFFF", "#DBEAFE"], tam: "rgba(15,23,42,0.34)", vien: "rgba(255,255,255,0.20)", o: "rgba(255,255,255,0.10)",
    ray: "rgba(255,255,255,0.18)", thanh: ["#38BDF8", "#5EEAD4"], pill: ["#34D399", "#064E3B"], pillNhe: ["rgba(255,255,255,0.16)", "#FFFFFF"], dau: "rgba(153,246,228,0.85)",
    chan: "#FFFFFF", chanVien: null, chanChu: "#0F172A", chanMo: "#475569", chanLink: "#1D4ED8", vienDanh: ["rgba(255,255,255,0.16)", "#FFFFFF"], tich: "#0F172A", qr: "#0F172A",
  },
  lumiere: {
    nen: ["#F8FAFC", "#F1F6FF", "#DBEAFE"], luoi: "rgba(37,99,235,0.07)", quang: ["rgba(147,197,253,0.55)", "rgba(191,219,254,0.7)"], nenChu: "rgba(37,99,235,0.06)",
    chu: "#0F172A", mo: "#475569", nhan: "#1D4ED8", so: ["#1E3A8A", "#2563EB"], tam: "#FFFFFF", vien: "#BFDBFE", o: "#F1F6FF",
    ray: "#DBEAFE", thanh: ["#1D4ED8", "#38BDF8"], pill: ["#047857", "#FFFFFF"], pillNhe: ["#DBEAFE", "#1E3A8A"], dau: "rgba(29,78,216,0.75)",
    chan: "#1E3A8A", chanVien: null, chanChu: "#FFFFFF", chanMo: "#C7D7FE", chanLink: "#FFFFFF", vienDanh: ["#DBEAFE", "#1E3A8A"], tich: "#FFFFFF", qr: "#0F172A",
  },
  or: {
    nen: ["#0B1030", "#172554", "#2A2466"], luoi: "rgba(253,230,138,0.055)", quang: ["rgba(245,158,11,0.36)", "rgba(253,230,138,0.20)"], nenChu: "rgba(253,230,138,0.06)",
    chu: "#FFFBEB", mo: "#D6D3E8", nhan: "#FDE68A", so: ["#FEF3C7", "#F59E0B"], tam: "rgba(8,11,36,0.46)", vien: "rgba(253,230,138,0.42)", o: "rgba(253,230,138,0.08)",
    ray: "rgba(255,255,255,0.15)", thanh: ["#F59E0B", "#FDE68A"], pill: ["#FBBF24", "#451A03"], pillNhe: ["rgba(253,230,138,0.16)", "#FEF3C7"], dau: "rgba(253,230,138,0.85)",
    chan: "#FFFBEB", chanVien: "#FDE68A", chanChu: "#172554", chanMo: "#57534E", chanLink: "#92400E", vienDanh: ["rgba(253,230,138,0.16)", "#FEF3C7"], tich: "#451A03", qr: "#172554",
  },
};
export const MAU_THU = Object.fromEntries(Object.entries(SAC).map(([k, s]) => [k, { nen: k === "or" ? ["#0B1030", "#172554", "#F59E0B", "#FDE68A"] : s.nen, nhan: s.nhan }]));

/* ── Nạp ảnh ── */
const nho = new Map();
function taiAnh(src, cors = false) {
  const khoa = `${cors}|${src}`;
  if (!nho.has(khoa)) nho.set(khoa, new Promise((ok) => {
    const i = new Image();
    let h = 0;
    const xong = (x) => { clearTimeout(h); if (!x) nho.delete(khoa); ok(x); };
    h = setTimeout(() => xong(null), 8000);
    if (cors) { i.crossOrigin = "anonymous"; i.referrerPolicy = "no-referrer"; }
    i.onload = () => xong(i); i.onerror = () => xong(null); i.src = src;
  }));
  return nho.get(khoa);
}
/* Hình React (lucide, con vật cũ) thành ảnh SVG. */
async function anhTuSvg(nut) {
  await new Promise((ok) => setTimeout(ok)); // flushSync không chạy được khi React đang vẽ dở
  const hop = document.createElement("div"), goc = createRoot(hop);
  flushSync(() => goc.render(nut));
  const s = hop.innerHTML; goc.unmount();
  return taiAnh(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(s.includes("xmlns=") ? s : s.replace("<svg", '<svg xmlns="http://www.w3.org/2000/svg"'))}`);
}
const hinh = (I, mau, dac = false) => anhTuSvg(React.createElement(I, { size: 256, color: mau, strokeWidth: 2.2, fill: dac ? mau : "none" }));

async function anhDaiDien(khoa) {
  if (typeof khoa !== "string" || !khoa) return null;
  if (khoa.startsWith("https://")) {
    /* Lần hai thêm tham số: trình duyệt có thể đang giữ bản tải không kèm CORS của cùng địa chỉ. */
    return (await taiAnh(khoa, true)) ?? taiAnh(`${khoa}${khoa.includes("?") ? "&" : "?"}the=1`, true);
  }
  const con = CON_VAT[khoa];
  if (!con) return null;
  return con.anh ? taiAnh(con.anh) : anhTuSvg(React.createElement("svg", { viewBox: "0 0 64 64", width: 512, height: 512 }, con.ve));
}

/* ── Nét cơ bản ── */
function bo(g, x, y, w, h, r) {
  const k = Math.min(r, w / 2, h / 2);
  g.beginPath(); g.moveTo(x + k, y);
  g.arcTo(x + w, y, x + w, y + h, k); g.arcTo(x + w, y + h, x, y + h, k); g.arcTo(x, y + h, x, y, k); g.arcTo(x, y, x + w, y, k);
  g.closePath();
}
const doc = (g, x0, y0, x1, y1, ds) => { const c = g.createLinearGradient(x0, y0, x1, y1); ds.forEach((m, i) => c.addColorStop(ds.length > 1 ? i / (ds.length - 1) : 0, m)); return c; };
const toa = (g, x, y, r, mau) => { const c = g.createRadialGradient(x, y, 0, x, y, r); c.addColorStop(0, mau); c.addColorStop(1, mau.replace(/[\d.]+\)$/, "0)")); g.fillStyle = c; g.fillRect(x - r, y - r, r * 2, r * 2); };

/* Bút: mọi chữ trên thẻ đi qua đây. `gom` khác null là lượt vẽ thử, chỉ ghi lại chữ và độ đậm. */
function taoBut(g, gom) {
  const dat = (co, dam) => { g.font = `${dam} ${co}px ${PHONG}`; };
  const rong = (s, co, dam) => { dat(co, dam); return g.measureText(s).width; };
  const chu = (s, x, y, { co, dam = 700, mau, canh = "left", toiDa = 1e9, day = false, goc = false }) => {
    const t = String(s ?? ""); if (!t) return 0;
    if (gom) gom.set(dam, (gom.get(dam) ?? "") + t);
    let c = co, w = rong(t, c, dam);
    if (w > toiDa) { c = Math.max(12, Math.floor((c * toiDa / w) * 10) / 10); w = rong(t, c, dam); }
    g.textAlign = canh; g.textBaseline = day ? "alphabetic" : "middle"; g.fillStyle = mau;
    if (!goc) g.fillText(t, x, y);
    return w;
  };
  /* Ngắt dòng theo từ, quá `soDong` thì dòng cuối thêm « … ». */
  const dong = (s, toiDa, co, dam, soDong) => {
    const ra = []; let d = "";
    for (const tu of String(s ?? "").split(/[ \n]+/).filter(Boolean)) {
      if (d && rong(`${d} ${tu}`, co, dam) > toiDa) { ra.push(d); d = tu; } else d = d ? `${d} ${tu}` : tu;
    }
    if (d) ra.push(d);
    if (ra.length <= soDong) return ra;
    let cuoi = ra[soDong - 1];
    while (cuoi && rong(`${cuoi}…`, co, dam) > toiDa) cuoi = cuoi.replace(/\s*\S+$/, "");
    return [...ra.slice(0, soDong - 1), `${cuoi.replace(/[\s,;:.]+$/, "")}…`];
  };
  /* Hai dòng dài gần bằng nhau, không để một từ lẻ rớt xuống. */
  const can = (s, toiDa, co, dam) => {
    if (dong(s, toiDa, co, dam, 9).length !== 2) return dong(s, toiDa, co, dam, 2);
    let w = toiDa; while (w > toiDa / 2 && dong(s, w - 8, co, dam, 9).length === 2) w -= 8;
    return dong(s, w, co, dam, 2);
  };
  return { g, chu, rong, dong, can };
}

/* Ảnh đại diện + khung đang đeo, cùng dáng với `.mcf-khung-*` ở base.css. */
function veAvatar(b, a, nd, S, cx, cy, r) {
  const { g } = b, d = Math.max(6, r / 6.5), k = nd.khung;
  const vong = (ban, kieu) => { g.beginPath(); g.arc(cx, cy, ban, 0, Math.PI * 2); g.fillStyle = kieu; g.fill(); };
  if (KHUNG[k]) {
    const R = r + d;
    const cheo = (ds) => { const c = g.createLinearGradient(cx - R, cy - R * 0.6, cx + R, cy + R * 0.6); ds.forEach(([o, m]) => c.addColorStop(o, m)); return c; };
    g.save();
    if (k === "FRAME_BERET") vong(R, cheo([[0, "#1D4ED8"], [0.36, "#1D4ED8"], [0.42, "#F8FAFC"], [0.58, "#F8FAFC"], [0.64, "#EF4444"], [1, "#EF4444"]]));
    else if (k === "FRAME_LAUREAT") { vong(R + d * 0.62, "#059669"); vong(R + d * 0.32, "#FFFFFF"); vong(R, cheo([[0, "#059669"], [0.5, "#34D399"], [1, "#10B981"]])); }
    else if (k === "FRAME_MAITRE") {
      const vang = ["#D97706", "#FDE68A", "#F59E0B", "#FEF3C7", "#D97706", "#FDE68A", "#D97706"];
      let c; if (g.createConicGradient) { c = g.createConicGradient(-Math.PI / 2, cx, cy); vang.forEach((m, i) => c.addColorStop(i / 6, m)); } else c = cheo(vang.map((m, i) => [i / 6, m]));
      vong(R, c);
    } else { g.shadowColor = "rgba(129,140,248,0.95)"; g.shadowBlur = 40; vong(R, cheo([[0, "#38BDF8"], [0.33, "#2563EB"], [0.66, "#7C3AED"], [1, "#38BDF8"]])); }
    g.restore(); vong(r + d * 0.36, "#FFFFFF");
  } else vong(r + d * 0.5, S.vien);
  const con = CON_VAT[nd.avatar];
  vong(r, con?.nen ?? "#2563EB");
  if (a.avatar) {
    const i = a.avatar, w = i.naturalWidth || i.width, h = i.naturalHeight || i.height, t = Math.max((2 * r) / w, (2 * r) / h);
    g.save(); g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.clip(); g.drawImage(i, cx - (w * t) / 2, cy - (h * t) / 2, w * t, h * t); g.restore();
  } else b.chu([...nd.ten.replace(/^@/, "")][0]?.toUpperCase() ?? "?", cx, cy + r * 0.04, { co: r * 0.9, dam: 800, mau: "#FFFFFF", canh: "center" });
  if (a.huyKhung) {
    const c = r * 0.31, x = cx + r * 0.74, y = cy + r * 0.74;
    g.beginPath(); g.arc(x, y, c + r * 0.05, 0, Math.PI * 2); g.fillStyle = "#FFFFFF"; g.fill();
    g.beginPath(); g.arc(x, y, c, 0, Math.PI * 2); g.fillStyle = KHUNG[k][1]; g.fill();
    g.drawImage(a.huyKhung, x - c * 0.6, y - c * 0.6, c * 1.2, c * 1.2);
  }
}

/* Con dấu tròn như dấu hộ chiếu: chữ Pháp chạy vòng, trình độ hoặc hình kỹ năng ở giữa. */
function veDau(b, a, dau, S, cx, cy, r) {
  const { g } = b;
  g.save(); g.translate(cx, cy); g.rotate(-0.2); g.strokeStyle = S.dau;
  g.lineWidth = 5; g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.stroke();
  g.lineWidth = 2; g.beginPath(); g.arc(0, 0, r * 0.68, 0, Math.PI * 2); g.stroke();
  const co = r * 0.165, mot = `${dau.vong.toUpperCase()}  •  `, ban = r * 0.84, chuVi = 2 * Math.PI * ban;
  const lan = Math.max(1, Math.round(chuVi / (b.rong(mot, co, 800) * 1.12))), ky = [...mot.repeat(lan)];
  b.chu(mot, 0, 0, { co, dam: 800, mau: S.dau, goc: true });
  const rong = ky.map((c) => b.rong(c, co, 800)), them = (chuVi - rong.reduce((x, y) => x + y, 0)) / ky.length;
  let goc = -Math.PI / 2;
  ky.forEach((c, i) => {
    const buoc = (rong[i] + them) / ban; goc += buoc / 2;
    g.save(); g.rotate(goc + Math.PI / 2); g.translate(0, -ban); b.chu(c, 0, 0, { co, dam: 800, mau: S.dau, canh: "center" }); g.restore();
    goc += buoc / 2;
  });
  if (a.dau) g.drawImage(a.dau, -r * 0.34, -r * 0.34, r * 0.68, r * 0.68);
  else b.chu(dau.giua, 0, r * 0.03, { co: r * 0.52, dam: 800, mau: S.dau, canh: "center", toiDa: r * 1.12 });
  g.restore();
}

function vePill(b, a, pill, S, x, y, h, toiDa) {
  const { g } = b, [nen, mau] = pill.tot ? S.pill : S.pillNhe, co = h * 0.44, i = h * 0.5;
  const w = Math.min(toiDa, b.rong(pill.chu, co, 800) + i + h * 0.95);
  bo(g, x, y, w, h, h / 2); g.fillStyle = nen; g.fill();
  if (a.pill) g.drawImage(a.pill, x + h * 0.36, y + (h - i) / 2, i, i);
  b.chu(pill.chu, x + h * 0.36 + i + h * 0.18, y + h * 0.52, { co, dam: 800, mau, toiDa: w - i - h * 0.9 });
}

const veThanh = (g, S, x, y, w, h, tiLe) => {
  bo(g, x, y, w, h, h / 2); g.fillStyle = S.ray; g.fill();
  if (tiLe > 0) { bo(g, x, y, Math.max(h, w * tiLe), h, h / 2); g.fillStyle = doc(g, x, y, x + w, y, S.thanh); g.fill(); }
};

/* Lưới kỹ năng: hai cột, số lẻ thì ô cuối trải hết hàng. */
function veLuoi(b, a, ky, S, x, y, w, h) {
  const { g } = b, hang = Math.ceil(ky.length / 2), kh = 16, cao = Math.min(190, (h - kh * (hang - 1)) / hang), y0 = y + (h - cao * hang - kh * (hang - 1)) / 2;
  ky.forEach((k, i) => {
    const cuoi = i === ky.length - 1 && i % 2 === 0, cw = cuoi ? w : (w - kh) / 2, cx = x + (i % 2) * ((w - kh) / 2 + kh), cy = y0 + Math.floor(i / 2) * (cao + kh);
    bo(g, cx, cy, cw, cao, 26); g.fillStyle = S.o; g.fill(); g.strokeStyle = S.vien; g.lineWidth = 1.5; g.stroke();
    const le = 24, tren = cy + cao * 0.36, bi = Math.min(40, cao * 0.38), soCo = Math.min(42, Math.max(30, cao * 0.36));
    if (a.ky[k.code]) g.drawImage(a.ky[k.code], cx + le, tren - bi / 2, bi, bi);
    let phai = cx + cw - le;
    if (k.so != null) {
      const duoi = ` / ${k.thang}`;
      phai -= b.chu(duoi, phai, tren, { co: Math.max(20, soCo * 0.56), dam: 700, mau: S.mo, canh: "right" });
      phai -= b.chu(k.so, phai, tren, { co: soCo, dam: 800, mau: S.chu, canh: "right" });
    } else phai -= b.chu(k.chu, phai, tren, { co: 24, dam: 700, mau: S.mo, canh: "right" });
    const tx = cx + le + bi + 14, rongTen = phai - tx - 12;
    if (k.phu && cao >= 100) {
      b.chu(k.ten, tx, tren - 15, { co: 25, dam: 700, mau: S.mo, toiDa: rongTen });
      b.chu(k.phu, tx, tren + 16, { co: 24, dam: 800, mau: S.nhan, toiDa: rongTen });
    } else b.chu(k.phu ? `${k.ten} · ${k.phu}` : k.ten, tx, tren, { co: 27, dam: 700, mau: S.mo, toiDa: rongTen });
    veThanh(g, S, cx + le, cy + cao * 0.74, cw - le * 2, Math.min(14, cao * 0.12), k.tiLe);
  });
}

function veKyThi(b, a, nd, S, x, y, w, h) {
  const { g } = b, le = 44, ix = x + le, iw = w - le * 2, rong = h > 730, tRong = iw - 270;
  let cy = y + le + 14;
  b.chu(nd.nhan.toUpperCase(), ix, cy, { co: 27, dam: 800, mau: S.nhan, toiDa: iw }); cy += 42;
  if (nd.tieuDe) b.chu(b.dong(nd.tieuDe, iw / 0.8, 34, 700, 1)[0], ix, cy, { co: 34, dam: 700, mau: S.chu, toiDa: iw });
  const trong = !nd.ky && !nd.chiSo?.length && !nd.trich; // chỉ có điểm: số to hẳn, dàn xuống giữa thẻ
  if (trong) cy += rong ? 130 : 50;
  const coSo = trong ? 230 : rong ? 196 : 168, chan = cy + (trong ? 220 : rong ? 190 : 162);
  if (nd.lon) {
    /* Số lớn và mẫu số co cùng nhau để luôn nằm bên trái con dấu. */
    const duoi = nd.duoi ? ` ${nd.duoi}` : "", tong = b.rong(nd.lon, coSo, 800) + (duoi ? b.rong(duoi, coSo * 0.33, 700) : 0), t = Math.min(1, tRong / tong), c = coSo * t;
    const ws = b.chu(nd.lon, ix - c * 0.04, chan, { co: c, dam: 800, mau: doc(g, 0, chan - c * 0.72, 0, chan, S.so), day: true });
    if (duoi) b.chu(duoi, ix + ws, chan, { co: coSo * 0.33 * t, dam: 700, mau: S.mo, day: true });
  } else b.chu("FRACILE", ix, chan, { co: 120, dam: 800, mau: S.chu, day: true, toiDa: tRong });
  veDau(b, a, nd.dau, S, x + w - le - 106, chan - (rong ? 58 : 48), 118);
  cy = chan + (nd.phu ? 28 : 38);
  if (nd.phu) { cy += 18; b.chu(nd.phu, ix, cy, { co: 32, dam: 700, mau: S.mo, toiDa: iw }); cy += 26; }
  const hp = rong ? 66 : 60;
  vePill(b, a, nd.pill, S, ix, cy + 6, hp, iw); cy += hp + 6 + (rong ? 34 : 26);
  const con = y + h - le + 8 - cy;
  if (nd.ky) { veLuoi(b, a, nd.ky, S, ix, cy, iw, con); return; }
  /* Một kỹ năng: chỉ số con, rồi lời nhận xét. */
  let hy = cy, hc = con;
  if (nd.chiSo?.length) {
    const hang = Math.ceil(nd.chiSo.length / 2), ch = Math.min(84, (nd.trich ? con * 0.46 : con) / hang);
    nd.chiSo.forEach((c, i) => {
      const cw = (iw - 32) / 2, cx = ix + (i % 2) * (cw + 32), t = hy + Math.floor(i / 2) * ch + 18;
      const ws = b.chu(`${c.so}/${c.thang}`, cx + cw, t, { co: 27, dam: 800, mau: S.chu, canh: "right" });
      b.chu(c.ten, cx, t, { co: 26, dam: 700, mau: S.mo, toiDa: cw - ws - 14 });
      veThanh(g, S, cx, t + 24, cw, 10, c.tiLe);
    });
    hy += hang * ch + 6; hc -= hang * ch + 6;
  }
  if (nd.trich) {
    const co = 31, dd = 44, soDong = Math.max(1, Math.min(4, Math.floor((hc - 44) / dd))), ds = b.dong(nd.trich, iw - 128, co, 600, soDong), hh = ds.length * dd + 44, ty = nd.chiSo?.length ? hy : hy + (hc - hh) / 2;
    bo(g, ix, ty, iw, hh, 26); g.fillStyle = S.o; g.fill(); g.strokeStyle = S.vien; g.lineWidth = 1.5; g.stroke();
    b.chu("«", ix + 26, ty + 40, { co: 60, dam: 800, mau: S.nhan });
    ds.forEach((d, i) => b.chu(d, ix + 84, ty + 22 + dd * (i + 0.5), { co, dam: 600, mau: S.chu }));
  } else if (!nd.chiSo?.length && nd.dau.icon) veThanh(g, S, ix, hy + 14, iw, 28, nd.tiLe ?? 0);
}

function veMoc(b, a, nd, S, x, y, w, h) {
  const { g } = b, cx = x + w / 2, le = 44, iw = w - le * 2;
  b.chu(nd.nhan.toUpperCase(), cx, y + le + 14, { co: 28, dam: 800, mau: S.nhan, canh: "center", toiDa: iw });
  const chan = y + h - le, hXp = nd.xp ? 60 : 0, hTuan = nd.tuan ? 118 : 0, yChu = chan - hXp - hTuan - 40, tren = y + le + 48, cao = yChu - 48 - tren, cy = tren + cao / 2;
  toa(g, cx, cy, cao * 0.62, S.quang[0]);
  if (nd.kieu === "chuoi" && a.lua) {
    const [lx, ly, lw, lh] = LUA_KHUNG, t = Math.min(cao / lh, 460 / lw) * 1.04, x0 = cx - (lw * t) / 2, y0 = cy - (lh * t) / 2, m = mauCua(nd.so), xs = x0 + (100 - lx) * t, ys = y0 + (LUA_SO_Y - ly) * t, so = String(nd.so);
    g.save(); g.shadowColor = m[0]; g.shadowBlur = 60; g.drawImage(a.lua, x0, y0, lw * t, lh * t); g.restore();
    g.font = `800 ${coSoLua(nd.so) * t}px ${PHONG}`; g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round"; g.lineWidth = 13 * t; g.strokeStyle = m[4]; g.strokeText(so, xs, ys);
    b.chu(so, xs, ys, { co: coSoLua(nd.so) * t, dam: 800, mau: "#FFFFFF", canh: "center" });
  } else if (nd.kieu === "khung") veAvatar(b, { avatar: a.avatar, huyKhung: a.huyMoi }, { ...nd, khung: nd.ma }, S, cx, cy, cao * 0.37);
  else veDau(b, a, { giua: "XP", vong: "FRACILE" }, S, cx, cy, cao * 0.44);
  b.chu(nd.lon, cx, yChu, { co: nd.kieu === "chuoi" ? 54 : 72, dam: 800, mau: S.chu, canh: "center", toiDa: iw });
  if (nd.tuan) {
    const r = 33, buoc = Math.min(112, iw / 7), x0 = cx - buoc * 3, ty = yChu + 78;
    nd.tuan.forEach((t, i) => {
      const px = x0 + i * buoc;
      g.beginPath(); g.arc(px, ty, r, 0, Math.PI * 2); g.fillStyle = t.co ? doc(g, px - r, ty, px + r, ty, S.thanh) : S.o; g.fill(); g.strokeStyle = S.vien; g.lineWidth = 2; g.stroke();
      if (t.co) { g.strokeStyle = S.tich; g.lineWidth = 6; g.lineCap = "round"; g.lineJoin = "round"; g.beginPath(); g.moveTo(px - 12, ty + 1); g.lineTo(px - 3, ty + 10); g.lineTo(px + 13, ty - 9); g.stroke(); }
      b.chu(t.ten, px, ty + 54, { co: 23, dam: 700, mau: S.mo, canh: "center" });
    });
  }
  if (nd.xp) b.chu(nd.xp, cx, chan - 14, { co: 36, dam: 800, mau: S.nhan, canh: "center", toiDa: iw });
}

function veQR(b, a, S, x, y, w) {
  const { g } = b, n = a.qr.size, o = Math.floor(w / (n + 8)), le = Math.floor((w - o * n) / 2);
  bo(g, x, y, w, w, 30); g.fillStyle = "#FFFFFF"; g.fill(); g.fillStyle = S.qr;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (a.qr.data[i * n + j]) g.fillRect(x + le + j * o, y + le + i * o, o, o);
}

function veChan(b, a, nd, S, x, y, w, h) {
  const { g } = b;
  g.save(); g.shadowColor = "rgba(8,15,45,0.28)"; g.shadowBlur = 40; g.shadowOffsetY = 14; bo(g, x, y, w, h, 40); g.fillStyle = S.chan; g.fill(); g.restore();
  if (S.chanVien) { bo(g, x, y, w, h, 40); g.strokeStyle = S.chanVien; g.lineWidth = 3; g.stroke(); }
  const q = h - 20, qx = x + w - 10 - q;
  veQR(b, a, S, qx, y + 10, q);
  /* Ảnh Léon 400 px, hình thật ở giữa: chân đứng sát mép dưới, đầu nhô khỏi thẻ chân trang. */
  const L = h + 74, lx = x - 14;
  if (a.leon) { g.save(); g.shadowColor = "rgba(8,15,45,0.35)"; g.shadowBlur = 26; g.shadowOffsetY = 10; g.drawImage(a.leon, lx, y + h - L + 4, L, L); g.restore(); }
  const tx = lx + L * 0.94, tw = qx - 24 - tx;
  const y0 = y + h / 2, dsLoi = b.can(nd.loiMoi, tw, 25, 700), dsQua = b.can(nd.qua, tw, 24, 700);
  /* Địa chỉ dài quá thì xuống dòng sau « /r/ » thay vì co tới mức khó đọc. */
  const dai = b.rong(nd.linkGon, 38, 800) > tw * 1.2, dsLink = dai ? [nd.linkGon.slice(0, nd.linkGon.lastIndexOf("/") + 1), nd.linkGon.slice(nd.linkGon.lastIndexOf("/") + 1)] : [nd.linkGon];
  const cao = dsLoi.length * 32 + 12 + dsLink.length * 42 + 10 + dsQua.length * 31, t = Math.min(1, (h - 32) / cao);
  let cy = y0 - (cao * t) / 2;
  for (const d of dsLoi) { b.chu(d, tx, cy + 16 * t, { co: 25 * t, dam: 700, mau: S.chanChu, toiDa: tw }); cy += 32 * t; }
  cy += 12 * t; for (const d of dsLink) { b.chu(d, tx, cy + 21 * t, { co: 38 * t, dam: 800, mau: S.chanLink, toiDa: tw }); cy += 42 * t; }
  cy += 10 * t; for (const d of dsQua) { b.chu(d, tx, cy + 15 * t, { co: 24 * t, dam: 700, mau: S.chanMo, toiDa: tw }); cy += 31 * t; }
}

function veTat(b, a, nd, S, W, H) {
  const { g } = b, story = H > 1500, M = 72, w = W - M * 2;
  g.fillStyle = doc(g, 0, 0, W * 0.55, H, S.nen); g.fillRect(0, 0, W, H);
  toa(g, W * 0.92, H * 0.14, 620, S.quang[0]); toa(g, W * 0.05, H * 0.78, 560, S.quang[1]);
  g.strokeStyle = S.luoi; g.lineWidth = 2;
  for (let k = 54; k < H; k += 54) { g.beginPath(); g.moveTo(0, k); g.lineTo(W, k); g.stroke(); if (k < W) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k, H); g.stroke(); } }
  for (const [c, x, y, co] of story ? [["réussite", 500, 130, 250], ["français", 590, 1800, 250]] : [["réussite", 560, 250, 230], ["français", 560, 1130, 230]]) {
    g.save(); g.translate(x, y); g.rotate(-0.07); b.chu(c, 0, 0, { co, dam: 800, mau: S.nenChu, canh: "center" }); g.restore();
  }
  /* Story: chừa trên và dưới khoảng 230 px, chỗ Instagram và Facebook đè nút, tên của họ lên. */
  let y = story ? 232 : 56; const day = story ? H - 226 : H - 56, kh = story ? 40 : 28;
  if (a.logo) g.drawImage(a.logo, M, y, 68, 68);
  const wl = b.chu("FRACILE", M + 84, y + 35, { co: 44, dam: 800, mau: S.chu }); b.chu(".", M + 84 + wl, y + 35, { co: 44, dam: 800, mau: S.nhan });
  b.chu(nd.ngay, W - M, y + 35, { co: 30, dam: 700, mau: S.mo, canh: "right" }); y += 68 + kh + 6;

  const r = story ? 78 : 66, hh = r * 2 + 12, ax = M + r + 12, tx = ax + r + 36, tw = W - M - tx;
  veAvatar(b, a, nd, S, ax, y + hh / 2, r);
  const haiDong = nd.danhHieu || nd.cap;
  b.chu(b.dong(nd.ten, tw / 0.75, 50, 800, 1)[0], tx, y + hh * (haiDong ? 0.3 : 0.5), { co: 50, dam: 800, mau: S.chu, toiDa: tw });
  let px = tx; const py = y + hh * 0.56, ph = 50;
  if (nd.danhHieu) {
    const pw = b.rong(nd.danhHieu, 26, 800) + 76; bo(g, px, py, pw, ph, 25); g.fillStyle = S.vienDanh[0]; g.fill();
    if (a.danh) g.drawImage(a.danh, px + 18, py + 13, 24, 24);
    b.chu(nd.danhHieu, px + 52, py + 26, { co: 26, dam: 800, mau: S.vienDanh[1] }); px += pw + 20;
  }
  if (nd.cap) b.chu(nd.cap, px, py + 26, { co: 27, dam: 700, mau: S.mo, toiDa: W - M - px });
  y += hh + kh;

  const hc = story ? 252 : 214, yc = day - hc, hTam = yc - y - (story ? 72 : 56);
  g.save(); if (S.tam === "#FFFFFF") { g.shadowColor = "rgba(30,58,138,0.16)"; g.shadowBlur = 50; g.shadowOffsetY = 16; }
  bo(g, M, y, w, hTam, 44); g.fillStyle = S.tam; g.fill(); g.restore();
  bo(g, M, y, w, hTam, 44); g.strokeStyle = S.vien; g.lineWidth = 2; g.stroke();
  (nd.kieu ? veMoc : veKyThi)(b, a, nd, S, M, y, w, hTam);
  veChan(b, a, nd, S, M, yc, w, hc);
}

/* Nạp mọi thứ cần cho một thẻ. Mã QR là phần duy nhất không thiếu được. */
async function chuanBi(nd, S) {
  /* Mức L: ít ô hơn nên mỗi ô to hơn, mã còn đọc được khi mạng xã hội nén nhỏ ảnh. */
  const cho = (p) => p.catch(() => null), QR = import("qrcode").then((m) => (m.default ?? m).create(nd.link, { errorCorrectionLevel: "L" }).modules);
  const maKy = nd.ky?.map((k) => k.code) ?? [], pill = nd.pill && (nd.pill.tot ? PartyPopper : nd.pill.cho ? Hourglass : Rocket);
  const huy = (ma) => (KHUNG[ma] ? cho(hinh(KHUNG[ma][0], "#FFFFFF", true)) : null);
  const [qr, logo, leon, avatar, huyKhung, huyMoi, danh, hPill, dau, lua, ...ds] = await Promise.all([
    QR, taiAnh("/logo-fracile.webp"), taiAnh(`/leon/${nd.leon}.webp`), cho(anhDaiDien(nd.avatar)), huy(nd.khung), huy(nd.ma),
    KHUNG[nd.maDanhHieu] ? cho(hinh(KHUNG[nd.maDanhHieu][0], S.vienDanh[1], true)) : null,
    pill ? cho(hinh(pill, nd.pill.tot ? S.pill[1] : S.pillNhe[1])) : null, nd.dau?.icon ? cho(hinh(KY_ICON[nd.dau.icon], S.dau)) : null,
    nd.kieu === "chuoi" ? taiAnh(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgLua(mauCua(nd.so), 1000))}`) : null,
    ...maKy.map((c) => cho(hinh(KY_ICON[c], S.nhan))),
  ]);
  return { qr, logo, leon, avatar, huyKhung, huyMoi, danh, pill: hPill, dau, lua, ky: Object.fromEntries(maKy.map((c, i) => [c, ds[i]])) };
}

/** Vẽ thẻ. `nd` từ noiDungThe(); `tiLe` "story" | "post"; `chuDe` "royal" | "lumiere" | "or". Trả { blob, phong } hoặc ném lỗi.
 *  `phong` false: Plus Jakarta Sans không tải được (mất mạng), chữ dùng phông của máy. */
export async function veThe(nd, { tiLe = "story", chuDe = "royal", tyLe = 1 } = {}) {
  const [W, H] = TI_LE[tiLe], S = SAC[chuDe], a = await chuanBi(nd, S);
  const cv = document.createElement("canvas"); cv.width = W * tyLe; cv.height = H * tyLe;
  const g = cv.getContext("2d");
  g.scale(tyLe, tyLe); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = "high";
  const gom = new Map(); veTat(taoBut(g, gom), a, nd, S, W, H);
  const nap = Promise.all([...gom].map(([dam, chu]) => document.fonts.load(`${dam} 40px ${HO}`, chu)));
  const mat = await Promise.race([nap, new Promise((ok) => setTimeout(() => ok(null), 7000))]).catch(() => null);
  g.clearRect(0, 0, W, H); veTat(taoBut(g, null), a, nd, S, W, H);
  const blob = await new Promise((ok) => cv.toBlob(ok, "image/png"));
  cv.width = cv.height = 0; // Safari giữ bộ nhớ canvas rất lâu nếu không thu lại
  if (!blob) throw new Error("PNG");
  return { blob, phong: !!mat?.every((x) => x.length) };
}
