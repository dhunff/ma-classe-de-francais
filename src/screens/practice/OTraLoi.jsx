import React from "react";
import { tr } from "../../shared/i18n.jsx";

/* Ô gõ câu trả lời (câu điền / chia động từ / trả lời ngắn). 25/12 (chủ dự án) đổi thành dòng kẻ như tờ đề:
 *   trongCau : nằm ngay chỗ trống trong câu, rộng theo chữ gõ; `rong` cho chỗ trống ở cuối câu viết lại.
 *   không    : dòng kẻ hết ngang câu, cho câu hỏi trả lời ngắn.
 * Đã chấm (`dung` = true / false): chữ đúng màu xanh; chữ sai gạch ngang, đáp án đúng ghi ngay cạnh (`dapAn`). */
export const DAU_PHAP = ["é", "è", "ê", "ë", "à", "â", "ç", "î", "ï", "ô", "ù", "û", "œ"];

/* 17/12 (chủ dự án): Enter nhảy xuống ô trả lời kế tiếp trên trang (bỏ ô đang ẩn hoặc đã khoá). */
const sangCauSau = (e) => {
  if (e.key !== "Enter" || e.nativeEvent.isComposing) return;
  e.preventDefault();
  const ds = [...document.querySelectorAll("input[data-o-tra-loi]")].filter((x) => !x.disabled && x.offsetParent !== null);
  const sau = ds[ds.indexOf(e.currentTarget) + 1];
  if (sau) { sau.focus({ preventScroll: true }); sau.scrollIntoView({ block: "center", behavior: "smooth" }); }
};

/* `kieuSo` (19/12): đáp án là con số, nên bật bàn phím số trên điện thoại. */
export default function OTraLoi({ value, onChange, disabled, dung = null, kieuSo = false, trongCau = false, rong = false, dapAn = "", nhan }) {
  const v = value || "";
  if (dung !== null) {
    const chu = v.trim()
      ? <span lang="fr" className={dung ? "border-0 border-b-2 border-solid border-ok px-1 font-bold text-ok" : "px-1 text-danger line-through decoration-2"}>{v}</span>
      : <span className="px-1 text-[15px] italic text-danger">{tr("bỏ trống", "sans réponse", "left blank")}</span>;
    const dungLa = !dung && dapAn ? <strong lang="fr" className="ml-1 border-0 border-b-2 border-solid border-ok px-1 font-bold text-ok">{dapAn}</strong> : null;
    return trongCau ? <>{chu}{dungLa}</> : <p className="m-0 text-[17px] leading-[1.75]">{chu}{dungLa}</p>;
  }
  return (
    /* data-khong-bang-dau (18/12): tờ đề đã có thanh ký tự có dấu ở đầu nhóm câu (ManDoc), bảng nổi ở đáy màn hình bật thêm thì trùng và che dãy số câu. */
    <input data-o-tra-loi data-khong-bang-dau lang="fr" inputMode={kieuSo ? "decimal" : undefined} enterKeyHint="next" onKeyDown={sangCauSau}
      value={v} disabled={disabled} onChange={(e) => onChange(e.target.value)} autoComplete="off" autoCapitalize="off" spellCheck={false}
      aria-label={nhan || tr("Câu trả lời của bạn", "Votre réponse", "Your answer")}
      placeholder={trongCau ? undefined : tr("Viết câu trả lời…", "Écrivez votre réponse…", "Write your answer…")}
      style={trongCau ? { width: rong ? "min(100%, 26rem)" : `${Math.max(7, v.length + 2)}ch` } : undefined}
      className={"max-w-full rounded-none rounded-t-[4px] border-0 border-b-2 border-solid bg-surface2 font-sans font-bold text-ink outline-none transition-[background-color,border-color] duration-150 placeholder:font-normal placeholder:text-soft hover:border-soft focus:border-[color:var(--mau-kn,var(--mcf-primary))] focus:bg-primary-soft "
        + (trongCau ? "mx-1 h-8 px-1.5 text-[17px] " + (rong ? "text-left" : "text-center") : "block h-11 w-full px-3 text-[17px]")
        + (v ? " border-[color:var(--mau-kn,var(--mcf-primary))]" : " border-line-strong")} />
  );
}
