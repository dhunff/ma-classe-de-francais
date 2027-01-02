import React from "react";
import { Check, X } from "lucide-react";
import { tr } from "../../shared/i18n.jsx";
import { choTrong } from "../../shared/choTrong.jsx";
import ThePhieu from "../../shared/ThePhieu.jsx";
import { tachPhieu } from "../../shared/phieu.js";
import OTraLoi from "./OTraLoi.jsx";

/* Một câu trên tờ đề (25/12, chủ dự án: « thiết kế lại phần trả lời nhìn sao cho học thuật mà vẫn đẹp »).
 * Các câu cùng dạng nằm chung một tờ giấy do ManDoc dựng, ngăn bằng gạch mảnh; câu không tự vẽ khung.
 * Số câu ở lề trái, dấu đúng / sai của người chấm ở lề phải. Dùng chung cho PracticeWorkspace và Taking. */

const TRONG = /_{2,}/g;
/** Câu điền có ĐÚNG MỘT chỗ trống thì gõ ngay trong câu; không có hoặc nhiều hơn thì gõ ở dòng kẻ bên dưới. */
export const dienTrongCau = (q) => (q.type === "fill" || q.type === "conj") && (String(q.prompt ?? "").match(TRONG) || []).length === 1;

/* Từ gợi ý trong ngoặc (động từ cần chia…) in nghiêng, như trong sách bài tập. */
const ngoacNghieng = (s) => s.split(/(\([^()]+\))/).map((p, i) => (/^\(.+\)$/.test(p) ? <em key={i} className="font-normal text-soft">{p}</em> : p));

/** Đề của câu điền: chữ trước, ô gõ, chữ sau. `dapAn` chỉ có khi đã chấm và làm sai. */
export function DeDien({ q, dapAn = "", ...o }) {
  const [truoc, sau] = String(q.prompt).split(/_{2,}/);
  const cuoiCau = !/[\p{L}\d]/u.test(sau);
  return <>{ngoacNghieng(truoc)}<OTraLoi {...o} trongCau rong={cuoiCau && truoc.includes("→")} dapAn={dapAn} />{ngoacNghieng(sau)}</>;
}


export default function DongCau({ so, anSo = false, de, dung = null, boc = (x) => x, children, ...con }) {
  const phieu = typeof de === "string" ? tachPhieu(de) : null;
  return (
    <div {...con} className={anSo ? "px-1 py-5" : "grid grid-cols-[1.75rem_minmax(0,1fr)] gap-x-2 px-4 py-5 sm:grid-cols-[2.25rem_minmax(0,1fr)] sm:px-6"}>
      {!anSo && <span className={"pt-px text-right text-[17px] font-bold leading-[1.75] tabular-nums sm:pr-1 " + (dung === true ? "text-ok" : dung === false ? "text-danger" : "text-soft")}>{so}</span>}
      <div className="min-w-0">
        {boc(
          <div className="flex items-start gap-3">
            <div className="m-0 min-w-0 flex-1 text-[17px] font-medium leading-[1.75] text-ink">{phieu ? <ThePhieu muc={phieu} /> : typeof de === "string" ? choTrong(de) : de}</div>
            {dung !== null && (
              <span role="img" aria-label={dung ? tr("Đúng", "Juste", "Correct") : tr("Sai", "Faux", "Wrong")} className={"mt-1 shrink-0 " + (dung ? "text-ok" : "text-danger")}>
                {dung ? <Check size={22} strokeWidth={2.75} /> : <X size={22} strokeWidth={2.75} />}
              </span>
            )}
          </div>
        )}
        {children}
      </div>
    </div>
  );
}
