import React, { useState } from "react";
import { Eye, EyeOff, Search } from "lucide-react";
import { tr } from "../../shared/i18n.jsx";

/* Mục « b) Quan sát » của bài ngữ pháp (20/12, chủ dự án, file prompt Phần 2 Mẫu 3). Bản sách ghi chú
 * là « giáo viên dẫn dắt trên lớp », nên trên web người tự học đọc câu hỏi xong không có ai trả lời.
 * Nay mỗi câu có nút « Xem giải đáp nhanh » mở lời giải ngay bên dưới, để tự đối chiếu trước khi đọc
 * phần « c) Quy tắc ». Không chấm, không đếm (luật không tự thêm số đếm).
 *
 * Khối: { loai: "quanSat", tieuDe, cau: [{ hoi, dap }] }   (hoi, dap là HTML ngắn, nội dung của dự án). */

function Cau({ c, i }) {
  const [mo, setMo] = useState(false);
  return (
    <li className="mcf-rise rounded-2xl border border-solid border-line bg-surface p-3.5" style={{ "--mcf-delay": `${i * 50}ms` }}>
      <div className="flex gap-3">
        <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-primary-soft text-[13px] font-extrabold text-primary">{i + 1}</span>
        <div className="min-w-0 flex-1">
          <p className="m-0 text-[15px] leading-relaxed text-ink" dangerouslySetInnerHTML={{ __html: c.hoi }} />
          <button type="button" onClick={() => setMo((x) => !x)} aria-expanded={mo}
            className="mt-2 inline-flex cursor-pointer items-center gap-1.5 rounded-lg border-0 bg-transparent p-0 font-sans text-xs font-bold text-soft hover:text-primary">
            {mo ? <EyeOff size={13} /> : <Eye size={13} />}
            {mo ? tr("Ẩn giải đáp", "Masquer la réponse", "Hide answer") : tr("Xem giải đáp nhanh", "Voir la réponse rapide", "Show quick answer")}
          </button>
          {mo && <div className="mt-2 rounded-xl bg-ok-soft px-3 py-2 text-[14px] leading-relaxed text-ink" dangerouslySetInnerHTML={{ __html: c.dap }} />}
        </div>
      </div>
    </li>
  );
}

export function TheQuanSat({ k }) {
  return (
    <section className="my-4">
      <h3 className="m-0 mb-1 flex items-center gap-2 text-lg font-extrabold text-ink"><Search size={18} className="text-primary" />{k.tieuDe || "b) Quan sát"}</h3>
      <p className="m-0 mb-3 text-sm text-soft">{tr("Tự trả lời trong đầu trước, rồi mở giải đáp để đối chiếu.", "Répondez d'abord seul, puis ouvrez la réponse pour vérifier.", "Answer on your own first, then open the answer to check.")}</p>
      <ol className="m-0 grid list-none gap-2.5 p-0">
        {(k.cau || []).map((c, i) => <Cau key={i} c={c} i={i} />)}
      </ol>
    </section>
  );
}
