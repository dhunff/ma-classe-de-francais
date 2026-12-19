import { useRef } from "react";
import React from "react";
import { PenLine, CheckCircle2, XCircle } from "lucide-react";
import { tr } from "../../shared/i18n.jsx";

/* Ô gõ câu trả lời (câu điền / chia động từ / trả lời ngắn), làm lại 23/10:
   trải hết ngang thẻ, biểu tượng bút bên trái, viền sáng khi gõ, đổi màu khi
   đã chấm (dung = true / false; null là chưa chấm). */
const DAU_PHAP = ["é", "è", "ê", "ë", "à", "â", "ç", "î", "ï", "ô", "ù", "û", "œ"];

/* Ô điền một chỗ trống. `banPhimDau`: thanh ký tự dấu tiếng Pháp bên dưới (12/12, chủ dự án),
   chèn đúng chỗ con trỏ, cho người không có bộ gõ tiếng Pháp. */
/* `kieuSo` (19/12): đáp án là con số, nên bật bàn phím số trên điện thoại và không hiện thanh dấu. */
export default function OTraLoi({ value, onChange, disabled, dung = null, banPhimDau = false, kieuSo = false }) {
  const o = useRef(null);
  const daCham = dung !== null;
  const vien = !daCham ? "border-line focus-within:border-primary focus-within:shadow-[0_0_0_4px_rgba(37,99,235,0.12)]"
    : dung ? "border-ok bg-ok-soft" : "border-danger bg-danger-soft";
  const chen = (k) => {
    const el = o.current; const v = value || "";
    const a = el?.selectionStart ?? v.length, b = el?.selectionEnd ?? v.length;
    onChange(v.slice(0, a) + k + v.slice(b));
    requestAnimationFrame(() => { if (el) { el.focus(); el.setSelectionRange(a + k.length, a + k.length); } });
  };
  /* 17/12 (chủ dự án): Enter nhảy xuống ô trả lời kế tiếp trên trang (bỏ ô đang ẩn hoặc đã khoá). */
  const sangCauSau = (e) => {
    if (e.key !== "Enter" || e.nativeEvent.isComposing) return;
    e.preventDefault();
    const ds = [...document.querySelectorAll("input[data-o-tra-loi]")].filter((x) => !x.disabled && x.offsetParent !== null);
    const sau = ds[ds.indexOf(e.currentTarget) + 1];
    if (sau) { sau.focus({ preventScroll: true }); sau.scrollIntoView({ block: "center", behavior: "smooth" }); }
  };
  return (
    <div className="w-full">
      <label className={`flex w-full items-center gap-3 rounded-2xl border-2 border-solid bg-surface2 px-4 py-1 transition-all ${vien}`}>
        <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-xl ${!daCham ? "bg-primary-soft text-primary" : dung ? "bg-ok text-white" : "bg-danger text-white"}`}>
          {!daCham ? <PenLine size={16} /> : dung ? <CheckCircle2 size={16} /> : <XCircle size={16} />}
        </span>
        {/* data-khong-bang-dau (18/12): ô đã có bảng dấu riêng ngay dưới, bảng nổi ở đáy màn hình bật thêm thì trùng và che dãy số câu. */}
        <input ref={o} data-o-tra-loi data-khong-bang-dau lang="fr" inputMode={kieuSo ? "decimal" : undefined} enterKeyHint="next" onKeyDown={sangCauSau} value={value} disabled={disabled} onChange={(e) => onChange(e.target.value)} autoComplete="off" spellCheck={false}
          placeholder={tr("Gõ câu trả lời của bạn…", "Tape ta réponse…", "Type your answer…")}
          className={`min-w-0 flex-1 border-0 bg-transparent py-2.5 font-sans text-[15px] font-semibold text-ink outline-none placeholder:font-normal placeholder:text-soft ${daCham && !dung ? "line-through" : ""}`} />
      </label>
      {banPhimDau && !kieuSo && !disabled && (
        <div className="mt-2 flex flex-wrap gap-1" aria-label={tr("Ký tự có dấu", "Caractères accentués", "Accented characters")}>
          {DAU_PHAP.map((k) => (
            <button key={k} type="button" lang="fr" onMouseDown={(e) => e.preventDefault()} onClick={() => chen(k)}
              className="h-8 min-w-8 cursor-pointer rounded-lg border border-solid border-line bg-surface px-2 font-sans text-[15px] font-semibold text-ink transition-transform hover:bg-surface2 active:scale-95">{k}</button>
          ))}
        </div>
      )}
    </div>
  );
}
