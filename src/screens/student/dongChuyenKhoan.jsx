import React, { useState } from "react";
import { Copy, Check } from "lucide-react";
import { tr } from "../../shared/i18n.jsx";

/* Một dòng thông tin chuyển khoản kèm nút sao chép. `chep` = chữ được chép khi khác chữ hiện (số tiền chép chữ số trần). */
export default function DongCk({ nhan, giaTri, chep }) {
  const [tt, setTt] = useState("");
  const sao = async () => {
    try { await navigator.clipboard.writeText(String(chep ?? giaTri)); setTt("ok"); } catch { setTt("loi"); }
    setTimeout(() => setTt(""), 1800);
  };
  return (
    <div className="flex items-center justify-between gap-3 border-0 border-b border-solid border-line py-1.5 last:border-b-0">
      <span className="min-w-0">
        <span className="block text-xs text-soft">{nhan}</span>
        <span className="block break-words text-sm font-bold text-ink">{giaTri}</span>
      </span>
      <button type="button" onClick={sao} aria-label={tr(`Sao chép ${nhan}`, `Copier : ${nhan}`, `Copy ${nhan}`)}
        className={`inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-lg border-0 px-2.5 py-1.5 font-sans text-xs font-bold focus:outline-none focus-visible:ring-2 focus-visible:ring-primary ${tt === "ok" ? "bg-ok-soft text-ok" : "bg-surface2 text-ink hover:bg-primary-soft"}`}>
        {tt === "ok" ? null : <Copy size={13} aria-hidden />}
        <span aria-live="polite" className="inline-flex items-center gap-1">
          {tt === "ok" ? <>{tr("Đã sao chép", "Copié", "Copied")} <Check size={13} aria-hidden /></>
            : tt === "loi" ? tr("Hãy chép tay", "Copiez à la main", "Copy by hand") : tr("Chép", "Copier", "Copy")}
        </span>
      </button>
    </div>
  );
}
