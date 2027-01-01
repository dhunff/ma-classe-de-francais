import React, { useState } from "react";
import { Languages, ChevronDown } from "lucide-react";
import { tr } from "../../shared/i18n.jsx";
import { dichDe } from "../../content/dichDe.js";

/* Nút « Dịch yêu cầu đề » dưới khối Đề bài (19/12, chủ dự án): chỉ bài A1, A2, chỉ khi có bản dịch soạn
   sẵn (content/dichDe.js, không dịch máy). Mặc định THU GỌN để học sinh tập đọc đề tiếng Pháp trước. */
export default function DichDe({ ex, className = "mt-2", vi: viRieng = null }) {
  const [mo, setMo] = useState(false);
  if (!ex || !["A1", "A2"].includes(ex.level)) return null;
  const vi = viRieng ?? dichDe(ex.consigne);   // viRieng: bản dịch của một phần (bài Nói nhiều phần)
  if (!vi) return null;
  return (
    <div className={className}>
      <button type="button" onClick={() => setMo((v) => !v)} aria-expanded={mo}
        className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border-0 bg-surface2 px-3 py-1 font-sans text-xs font-bold text-soft hover:text-ink">
        <Languages size={13} /> {tr("Dịch yêu cầu đề", "Traduire la consigne", "Translate the instructions")}
        <ChevronDown size={13} className={"transition-transform " + (mo ? "rotate-180" : "")} />
      </button>
      {mo && <p lang="vi" className="m-0 mt-2 rounded-xl bg-primary-soft px-3 py-2 text-sm leading-relaxed text-ink">{vi}</p>}
    </div>
  );
}
