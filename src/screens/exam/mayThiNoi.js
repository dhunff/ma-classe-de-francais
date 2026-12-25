/* MÁY TRẠNG THÁI phòng thi Nói (25/12). Thuần, không React: `check:phongnoi` chạy thẳng.
 *
 * Kế hoạch = dãy CHẶNG, sinh từ quy chế (_shared/phanThiNoi.js):
 *   boc       bốc thăm (và chọn) đề của những phần được chuẩn bị đầu giờ
 *   chuanBi   phòng chuẩn bị, một đồng hồ chung
 *   docNhanh  B1 phần 2: mở thẻ tình huống ngay tại bàn, 30 giây
 *   sanSang   TCF tâche 2: 2 phút chuẩn bị tại bàn
 *   noi       ngồi trước giám khảo, một phần
 *   xong
 * Đồng hồ là MỐC THẬT (`het`), nên tab nền không làm chậm giờ; lúc chờ máy chủ thì `gianGio` đẩy mốc ra,
 * vì thời gian mạng không phải thời gian của thí sinh. */
import { phanCuaDe, boTheA1, SO_THE } from "../../../supabase/functions/_shared/phanThiNoi.js";

export const BOC_GIAY = 30;

export function lapKeHoach(cap, bt) {
  const { truoc, phan, chuan } = phanCuaDe(cap, bt);
  const phut = Number(bt?.chuanBi) || 0;
  const chang = [];
  if (truoc.length) {
    chang.push({ loai: "boc", phan: truoc, giay: BOC_GIAY });
    if (phut > 0) chang.push({ loai: "chuanBi", phan: truoc, giay: phut * 60 });
  }
  for (const p of phan) {
    if (p.docNhanh) chang.push({ loai: "docNhanh", phan: [p.so], giay: p.docNhanh });
    if (p.sanSang) chang.push({ loai: "sanSang", phan: [p.so], giay: p.sanSang });
    chang.push({ loai: "noi", phan: [p.so], giay: p.giay });
  }
  chang.push({ loai: "xong", phan: [], giay: null });
  return { cap, truoc, phan, chuan, chang };
}

const tron = (ds, n, rnd) => {
  const a = [...ds];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a.slice(0, n);
};
export const phanSo = (kh, so) => kh.phan.find((p) => p.so === so);
const soRut = (ph) => Math.min(ph.soRut ?? 1, ph.sujets.length);

/* Rút đề cho một phần (đã rút thì giữ nguyên: không cho rút lại để chọn đề dễ). */
export function rutDe(st, kh, bt, so, rnd = Math.random) {
  const p = phanSo(kh, so);
  if (p?.bt == null) return st;
  const i = p.bt, ph = bt.phan[i];
  if (p.the) return st.the?.length ? st : { ...st, the: tron(boTheA1(ph), SO_THE, rnd) };
  if (st.rut[i]) return st;
  const ma = tron(ph.sujets.map((s) => s.ma), soRut(ph), rnd);
  return { ...st, rut: { ...st.rut, [i]: ma }, chon: { ...st.chon, ...(ma.length === 1 ? { [i]: ma[0] } : {}) } };
}
export function chonDe(st, kh, so, ma) {
  const i = phanSo(kh, so)?.bt;
  return i != null && st.rut[i]?.includes(ma) ? { ...st, chon: { ...st.chon, [i]: ma } } : st;
}
export const daCoDe = (st, kh, so) => { const p = phanSo(kh, so); return p.bt == null || (p.the ? st.the?.length === SO_THE : st.chon[p.bt] != null); };

function chotDe(st, kh, bt, ds, rnd) {
  let s = st;
  for (const so of ds) {
    s = rutDe(s, kh, bt, so, rnd);
    const p = phanSo(kh, so);
    if (p.bt != null && !p.the && s.chon[p.bt] == null) s = { ...s, chon: { ...s.chon, [p.bt]: s.rut[p.bt][0] } };
  }
  return s;
}

/* Vào chặng thứ i. Đề của một phần chỉ được rút khi tới chặng đầu tiên của phần đó. */
function vao(st, kh, bt, i, now, rnd) {
  const c = kh.chang[i];
  let s = { ...st, i, het: c.giay ? now + c.giay * 1000 : null };
  if (c.loai === "docNhanh") s = c.phan.reduce((x, so) => rutDe(x, kh, bt, so, rnd), s);
  if (c.loai === "sanSang" || c.loai === "noi") s = chotDe(s, kh, bt, c.phan, rnd);
  return s;
}
export const moMay = (kh, bt, { now = Date.now(), rnd = Math.random, attempt = null } = {}) =>
  vao({ v: 2, attempt, rut: {}, chon: {}, the: [], daHoi: [], phien: {}, i: 0, het: null }, kh, bt, 0, now, rnd);
export function tiep(st, kh, bt, now = Date.now(), rnd = Math.random) {
  if (st.i >= kh.chang.length - 1) return st;
  const c = kh.chang[st.i];
  const s = c.loai === "boc" || c.loai === "docNhanh" ? chotDe(st, kh, bt, c.phan, rnd) : st;
  return vao(s, kh, bt, st.i + 1, now, rnd);
}
export const gianGio = (st, ms) => (st.het ? { ...st, het: st.het + ms } : st);
export const conGiay = (st, now = Date.now()) => (st.het == null ? null : Math.max(0, Math.ceil((st.het - now) / 1000)));

/* Những phần mà tờ đề ĐƯỢC PHÉP hiện lúc này: phần chuẩn bị đầu giờ, cộng những phần đã tới lượt.
   Phần chưa tới thì giữ kín (B1 phần 2, TCF tâche 2 và 3, và phần 1 của mọi kỳ thi). */
export function phanDaMo(st, kh) {
  const mo = new Set();
  kh.chang.slice(0, st.i + 1).forEach((c) => { if (c.loai !== "boc") c.phan.forEach((so) => mo.add(so)); });
  return [...mo].sort((a, b) => a - b);
}

/* Đề đã bốc, dạng gửi lên máy chủ lúc nộp (ket_thuc_po): [{ phan, ma, html }]. */
export function deDaBoc(st, bt, kh) {
  if (!st || !bt) return null;
  return bt.phan.map((ph, i) => {
    const p = kh.phan.find((x) => x.bt === i);
    if (p?.the) return st.the?.length ? { phan: ph.ten, ma: "cartes", html: `<p>${st.the.join(" • ")}</p>` } : null;
    const s = ph.sujets.find((x) => x.ma === st.chon?.[i]);
    return s ? { phan: ph.ten, ma: s.ma, html: s.html } : null;
  }).filter(Boolean);
}
