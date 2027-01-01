import { phanTichBang } from "./phanTichBang.js";

/* Ghép ảnh thật vào đúng thẻ từ của bảng (01/01/2027, chủ dự án: gộp « Nhìn ảnh, đọc từ » với « Từ cần nhớ »).
 * Chữ dưới ảnh và chữ trong bảng hay viết khác nhau (« l'aéroport » và « l'aéroport (m) », « fermé » và « OUVERT / FERMÉ »,
 * « le feu rouge » và « le feu (rouge, vert) ») nên so theo từng cách viết, không so cả ô. */

/* Bảng từ vựng dựng mỗi DÒNG một thẻ (BangTuongTac dùng chung hàm này). */
export const moiDongMotThe = (pt) => !pt.danhMuc && !pt.bangSo && !pt.chiaDongTu && !pt.lich && pt.jNghia != null && pt.cot.length >= 2 && pt.cot.length <= 4;

const MAO = /^(?:l'|les? |la |une? |des |d')/;
const sach = (s) => String(s ?? "").replace(/\[[^\]]*\]/g, "").replace(/[’]/g, "'").replace(/[€→!.]/g, "").toLowerCase().replace(/\s+/g, " ").trim();
const boNgoac = (s) => String(s).replace(/\([^)]*\)/g, "");
const goc = (s) => sach(s).replace(MAO, "").split(" ").map((w) => (w.length > 3 ? w.replace(/[sx]$/, "") : w)).join(" ");

/* Mọi cách viết của một ô: tách « / » và « , », bỏ ngoặc, và ghép từng phần trong ngoặc vào sau từ. */
export function cachViet(o) {
  const ra = [], t = sach(o);
  const truoc = boNgoac(t).replace(/\s+/g, " ").trim();
  ra.push(...truoc.split(/\s*\/\s*|\s*,\s*/));
  for (const m of t.matchAll(/^([^(]+)\(([^)]+)\)/g)) for (const p of m[2].split(/\s*,\s*/)) {
    for (const d of m[1].split(/\s*,\s*/)) ra.push(`${d.trim()} ${p}`);
    if (MAO.test(p)) ra.push(p);
  }
  return ra.map((x) => x.trim()).filter((x) => x.length > 1);
}

/* 3 = đúng từ đó; 2 = một trong các cách viết của ô; 1 = cụm đứng cuối (« tourner à droite » ← « à droite »). */
function khop(tu, o) {
  const a = goc(boNgoac(tu).split(/,/)[0]), cv = cachViet(o);
  if (goc(boNgoac(o)) === a) return 3;
  if (cv.some((x) => goc(x) === a)) return 2;
  const s = sach(tu);
  if (cv.some((x) => x.endsWith(" de") && (s.startsWith(x + " ") || s.startsWith(x.slice(0, -1) + "'")))) return 2;   // « une boîte (de) » ← « une boîte d'œufs »
  return s.includes(" ") && cv.some((x) => x.endsWith(" " + s)) ? 1 : 0;
}

/* bang: các khối bảng; anh: [{ tu, src, … }]. Trả { theoBang: Map(k.hang → { k, anh: { khoá thẻ: [ảnh] } }), du: [ảnh không có thẻ] }.
 * `k` là khối bảng đã đưa dòng có ảnh lên trước, để các nhóm đầu có ảnh ngay (tiêu đề bỏ vì khối bọc ngoài đã in).
 * Khoá thẻ: « d<dòng> » (mỗi dòng một thẻ) hoặc « m<thứ tự từ> » (bảng hai nửa, ô gộp). Mỗi thẻ tối đa hai ảnh. */
export function ghepAnh(bang, anh) {
  const the = [], theoBang = new Map();
  for (const k of bang) {
    const pt = phanTichBang(k), cho = {};
    theoBang.set(k.hang, { k, cho });
    if ((pt.haiNua || pt.gop) && pt.tuGoc.length && !pt.danhMuc && !pt.bangSo) pt.tuGoc.forEach((t, x) => the.push({ cho, khoa: `m${x}`, chinh: t.phap, phu: [] }));
    else if (moiDongMotThe(pt) && pt.cotChinh >= 0) k.hang.forEach((h, i) => the.push({ cho, khoa: `d${i}`, chinh: String(h[pt.cotChinh] ?? ""), phu: h.filter((o, j) => j !== pt.cotChinh && j < 2 && pt.phap[i][j]).map(String) }));
  }
  const du = [];
  for (const a of anh) {
    let nhat = null, diem = 0;
    for (const t of the) {
      if ((t.cho[t.khoa] || []).length >= 2) continue;
      const d = Math.max(khop(a.tu, t.chinh), ...t.phu.map((o) => (khop(a.tu, o) >= 2 ? 2 : 0)));
      if (d > diem) { diem = d; nhat = t; }
    }
    // Ảnh chỉ đúng với một phần của thẻ thì ghi rõ từ của ảnh lên ảnh.
    if (nhat) (nhat.cho[nhat.khoa] ||= []).push({ ...a, ghiTu: diem < 3 });
    else du.push(a);
  }
  for (const [hang, { k, cho }] of theoBang) {
    const tt = hang.map((_, i) => i);
    const moi = Object.keys(cho).some((x) => x[0] === "m") ? tt : [...tt.filter((i) => cho[`d${i}`]), ...tt.filter((i) => !cho[`d${i}`])];
    const a = Object.fromEntries(Object.entries(cho).map(([x, v]) => [x[0] === "d" ? `d${moi.indexOf(+x.slice(1))}` : x, v]));
    theoBang.set(hang, { k: { ...k, tieuDe: null, hang: moi.map((i) => hang[i]) }, anh: a });
  }
  return { theoBang, du };
}
