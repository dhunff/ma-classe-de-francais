import React from "react";
import { Volume2 } from "lucide-react";
import { tr } from "./i18n.jsx";
import AM_VD from "../content/nguPhap/amThanhViDu.json";
import { chuoiDoc } from "./chuoiDoc.js";

export { chuoiDoc };

/* Đọc câu tiếng Pháp (tách khỏi KhoiNoiDung.jsx 10/12 để bài nhỏ ở shared/baiNho/ dùng chung
 * mà không import vòng). Âm thanh câu ví dụ / câu đúng A1–A2 (17/10, scripts/ngu-phap/tao-am-vidu.mjs):
 * tra theo chính câu tiếng Pháp. Câu chưa có file (28/11, chủ dự án: « có loa mà không bấm được »)
 * thì đọc bằng giọng fr-FR của trình duyệt; trình duyệt không có thì bấm không ra tiếng. */

let amDangPhat = null;

function docBangTrinhDuyet(cau) {
  try {
    const s = window.speechSynthesis; if (!s) return;
    amDangPhat?.pause(); s.cancel();
    const u = new window.SpeechSynthesisUtterance(cau); u.lang = "fr-FR"; u.rate = 0.9;
    const giong = s.getVoices().find((v) => /^fr/i.test(v.lang)); if (giong) u.voice = giong;
    s.speak(u);
  } catch { /* không hỗ trợ */ }
}
/* Giọng chọn được (Flashcard, 22/12): "fr-FR" hoặc "fr-CA". Danh sách giọng nạp trễ nên hỏi lại mỗi lần. */
const timGiong = (ma) => { try { return window.speechSynthesis?.getVoices().find((v) => v.lang.replace("_", "-").toLowerCase() === ma.toLowerCase()) ?? null; } catch { return null; } };
/* Máy có giọng tiếng Pháp nào không (danh sách giọng nạp trễ: gọi sớm một lần rồi hỏi lại). */
export const coGiongPhap = () => { try { return !!window.speechSynthesis?.getVoices().some((v) => /^fr/i.test(v.lang)); } catch { return false; } };
export const coGiong = (ma) => !!timGiong(ma);
export function docGiong(cau, ma = "fr-FR") {
  const giong = ma === "fr-FR" ? null : timGiong(ma);
  if (!giong) { docCau(cau); return; }
  try {
    const s = window.speechSynthesis; amDangPhat?.pause(); s.cancel();
    const u = new window.SpeechSynthesisUtterance(chuoiDoc(cau)); u.lang = ma; u.voice = giong; u.rate = 0.9; s.speak(u);
  } catch { /* không hỗ trợ */ }
}
export function phatUrl(url) {
  if (!url) return;
  try { window.speechSynthesis?.cancel(); amDangPhat?.pause(); amDangPhat = new Audio(url); amDangPhat.play().catch(() => {}); } catch { /* bỏ qua */ }
}
export function docCau(cau) {
  if (!cau) return;
  const url = AM_VD[cau];
  if (url) phatUrl(url); else docBangTrinhDuyet(chuoiDoc(cau));
}
export function NutNghe({ cau, lon = false }) {
  if (!cau) return null;
  return (
    <button type="button" onClick={() => docCau(cau)} aria-label={tr("Nghe câu này", "Écouter", "Listen")} title={tr("Nghe câu này", "Écouter", "Listen")}
      className={"ml-1.5 inline-grid shrink-0 cursor-pointer place-items-center rounded-full border-0 bg-primary-soft align-middle text-primary hover:bg-primary hover:text-on-primary " + (lon ? "h-9 w-9" : "h-6 w-6")}>
      <Volume2 size={lon ? 17 : 13} />
    </button>
  );
}
/* Đọc một câu và chờ đọc xong (dùng cho « Nghe lần lượt »). Không đọc được thì trả về ngay. */
export function docVaCho(cau, toc = 0.9) {
  return new Promise((xongThat) => {
    // Có trình duyệt không bắn onend (không có giọng fr, tab nền): hết hạn thì tự đi tiếp.
    let da = false;
    const han = setTimeout(() => xong(), 2500 + String(cau || "").length * 110);
    function xong() { if (da) return; da = true; clearTimeout(han); xongThat(); }
    if (!cau) { xong(); return; }
    const url = AM_VD[cau];
    const doc = chuoiDoc(cau);
    if (!url && !doc) { xong(); return; }
    try {
      if (url) {
        window.speechSynthesis?.cancel(); amDangPhat?.pause();
        amDangPhat = new Audio(url); amDangPhat.onended = xong; amDangPhat.onerror = xong;
        amDangPhat.play().catch(xong); return;
      }
      const s = window.speechSynthesis; if (!s) { xong(); return; }
      amDangPhat?.pause(); s.cancel();
      const u = new window.SpeechSynthesisUtterance(doc); u.lang = "fr-FR"; u.rate = toc;
      const giong = s.getVoices().find((v) => /^fr/i.test(v.lang)); if (giong) u.voice = giong;
      u.onend = xong; u.onerror = xong; s.speak(u);
    } catch { xong(); }
  });
}
export const dungDoc = () => { try { window.speechSynthesis?.cancel(); amDangPhat?.pause(); } catch { /* bỏ qua */ } };
