import React, { useMemo, useState } from "react";
import { chanDan } from "../../shared/chanDan.js";
import { tr } from "../../shared/i18n.jsx";

/* Khung viết đơn giản cho câu tự luận của học sinh (07/10).

   Thay RichTextEditor (phông, cỡ chữ, màu, căn lề…) — chủ dự án thấy thừa:
   bài DELF chấm nội dung, không chấm định dạng. Trình soạn đầy đủ vẫn dùng
   cho giáo viên ở Builder.

   Câu trả lời VẪN LƯU DẠNG HTML để khớp mọi chỗ đang đọc nó (stripHtml khi
   chấm/đếm chữ, dangerouslySetInnerHTML ở màn xem bài): xuống dòng thành
   <br>, ký tự đặc biệt được thoát. Bản nháp cũ viết bằng trình soạn cũ được
   chuyển về chữ thường khi mở, không mất nội dung. */
const thoat = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const veHtml = (txt) => thoat(txt).replace(/\n/g, "<br>");
const veChu = (html) => {
  if (!html) return "";
  const d = document.createElement("div");
  d.innerHTML = String(html)
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|div|li|h\d)>/gi, "\n");
  /* KHÔNG cắt xuống dòng cuối: textarea gửi lại giá trị sau mỗi phím, cắt ở
     đây thì bấm Enter ở cuối bài sẽ không bao giờ xuống được dòng. */
  return d.textContent || "";
};

/* `cao`: màn Viết chia đôi (10/12), khung viết chiếm phần lớn cột phải. */
export default function KhungViet({ value, onChange, readOnly, cao = false, hang = 7 }) {
  const chu = useMemo(() => veChu(value), [value]);
  const soChu = chu.trim() ? chu.trim().split(/\s+/).length : 0;
  /* 14/10: chặn dán vào câu trả lời tự luận (shared/chanDan.js). */
  const [canhDan, setCanhDan] = useState(false);
  return (
    <div className={cao ? "relative" : "overflow-hidden rounded-2xl border border-solid border-line bg-surface focus-within:border-primary"}>
      {/* 25/12: bài Viết trình bày như tờ giấy thi, lề đỏ và dòng kẻ (.mcf-dong-ke, base.css). */}
      {cao && <span aria-hidden className="absolute inset-y-0 left-3 w-px bg-danger/40 sm:left-10" />}
      <textarea lang="fr" value={chu} readOnly={readOnly} rows={cao ? 16 : hang}
        placeholder={readOnly ? "" : tr("Viết câu trả lời của bạn ở đây…", "Écrivez votre réponse ici…", "Write your answer here…")}
        onChange={(e) => onChange(veHtml(e.target.value))} {...chanDan(() => setCanhDan(true))}
        className={"block w-full resize-y border-0 bg-transparent font-sans text-ink outline-none " + (cao ? "mcf-dong-ke py-0 pl-7 pr-0 text-[17px] sm:pl-14" : "px-4 py-3 text-base leading-relaxed")}
        style={{ minHeight: cao ? 408 : hang < 7 ? 92 : 160 }} />
      {canhDan && !readOnly && <p className="m-0 px-4 pb-1 text-xs font-bold text-danger">{tr("Không được dán chữ vào bài viết: hãy tự gõ câu trả lời.", "Coller du texte est interdit : rédigez vous-même votre réponse.", "Pasting is not allowed: type your answer yourself.")}</p>}
      <div className="px-4 py-1.5 text-right text-xs font-semibold tabular-nums text-soft">
        {soChu} {tr("từ", soChu > 1 ? "mots" : "mot", soChu === 1 ? "word" : "words")}
      </div>
    </div>
  );
}
