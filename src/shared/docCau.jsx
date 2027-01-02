import React, { useEffect, useState } from "react";
import { Volume2 } from "lucide-react";
import { tr } from "./i18n.jsx";
import AM_VD from "../content/nguPhap/amThanhViDu.json";
import { chuoiDoc } from "./chuoiDoc.js";
import { docMay, dungMay, coGiong, coGiongPhap, khiDoiGiong } from "./giongMay.js";

export { chuoiDoc, coGiong, coGiongPhap };

/* Đọc câu tiếng Pháp (tách khỏi KhoiNoiDung.jsx 10/12 để bài nhỏ ở shared/baiNho/ dùng chung
 * mà không import vòng). Âm thanh câu ví dụ / câu đúng A1–A2 (17/10, scripts/ngu-phap/tao-am-vidu.mjs):
 * tra theo chính câu tiếng Pháp. Câu chưa có file (28/11, chủ dự án: « có loa mà không bấm được »)
 * thì đọc bằng giọng Pháp của máy. Máy không có giọng Pháp (02/01/2027) thì KHÔNG đọc bằng giọng khác: xem giongMay.js.
 * Gọi từ một cú bấm loa thì truyền { bam: true } để lời nhắc hiện ra; tự đọc thì im lặng bỏ qua. */

let amDangPhat = null;

const dungTep = () => { try { amDangPhat?.pause(); } catch { /* bỏ qua */ } };
/* Câu này máy đọc được không: có tệp thu sẵn, hoặc máy có giọng Pháp. */
export const docDuoc = (cau) => !!AM_VD[cau] || coGiongPhap();
/* Danh sách giọng của trình duyệt nạp muộn, nên phải nghe thêm sự kiện voiceschanged. */
export function useCoGiongPhap() {
  const [co, setCo] = useState(coGiongPhap);
  useEffect(() => { const xem = () => setCo(coGiongPhap()); xem(); return khiDoiGiong(xem); }, []);
  return co;
}
/* Giọng chọn được (Flashcard, 22/12): "fr-FR" hoặc "fr-CA". Danh sách giọng nạp trễ nên hỏi lại mỗi lần. */
export function docGiong(cau, ma = "fr-FR", { bam = false } = {}) {
  if (ma === "fr-FR" || !coGiong(ma)) { docCau(cau, { bam }); return; }
  dungTep();
  docMay(chuoiDoc(cau), { ma, bam });
}
export function phatUrl(url) {
  if (!url) return;
  try { dungMay(); amDangPhat?.pause(); amDangPhat = new Audio(url); amDangPhat.play().catch(() => {}); } catch { /* bỏ qua */ }
}
export function docCau(cau, { bam = false } = {}) {
  if (!cau) return;
  const url = AM_VD[cau];
  if (url) { phatUrl(url); return; }
  dungTep();
  docMay(chuoiDoc(cau), { bam });
}
export function NutNghe({ cau, lon = false }) {
  if (!cau) return null;
  return (
    <button type="button" onClick={() => docCau(cau, { bam: true })} aria-label={tr("Nghe câu này", "Écouter", "Listen")} title={tr("Nghe câu này", "Écouter", "Listen")}
      className={"ml-1.5 inline-grid shrink-0 cursor-pointer place-items-center rounded-full border-0 bg-primary-soft align-middle text-primary hover:bg-primary hover:text-on-primary " + (lon ? "h-9 w-9" : "h-6 w-6")}>
      <Volume2 size={lon ? 17 : 13} />
    </button>
  );
}
/* Đọc một câu và chờ đọc xong (dùng cho « Nghe lần lượt »). Trả false khi máy không có giọng Pháp để đọc. */
export function docVaCho(cau, toc = 0.9, { bam = false } = {}) {
  if (!cau) return Promise.resolve(true);
  const url = AM_VD[cau];
  dungTep();
  if (!url) return docMay(chuoiDoc(cau), { toc, bam });
  return new Promise((ok) => {
    const han = setTimeout(() => ok(true), 2500 + String(cau).length * 110);
    const xong = () => { clearTimeout(han); ok(true); };
    try {
      dungMay();
      amDangPhat = new Audio(url); amDangPhat.onended = xong; amDangPhat.onerror = xong;
      amDangPhat.play().catch(xong);
    } catch { xong(); }
  });
}
export const dungDoc = () => { dungMay(); dungTep(); };
