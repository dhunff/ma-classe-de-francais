import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Check, Copy, Loader2, X } from "lucide-react";
import { tr } from "../../shared/i18n.jsx";

/* Mảnh dùng chung của cổng giáo viên (26/12). Preflight tắt nên nút, ô nhập phải tự khai viền và nền. */
export const O_NHAP = "w-full rounded-xl border border-solid border-line bg-surface2 px-3 py-2.5 font-sans text-sm text-ink outline-none focus:border-primary";
export const NUT = "inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-full border-0 bg-primary px-5 py-2.5 font-sans text-sm font-extrabold text-on-primary hover:opacity-90 disabled:cursor-wait disabled:opacity-60";
export const NUT_PHU = "inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-full border border-solid border-line bg-surface px-4 py-2 font-sans text-sm font-bold text-ink hover:border-primary/50 hover:text-primary disabled:opacity-60";
export const tien = (n) => `${Number(n || 0).toLocaleString("vi-VN")} ₫`;

export function Nhan({ ten, children, className = "" }) {
  return <label className={`grid gap-1.5 ${className}`}><span className="text-xs font-extrabold text-ink">{ten}</span>{children}</label>;
}
export function Bao({ bao }) {
  if (!bao) return null;
  return <p role={bao.loi ? "alert" : "status"} className={`m-0 rounded-xl p-3 text-sm font-semibold ${bao.loi ? "bg-danger-soft text-danger" : "bg-ok-soft text-ok"}`}>{bao.loi ?? bao.xong}</p>;
}
export const Cho = () => <p className="m-0 mt-6 flex items-center gap-2 text-sm text-soft"><Loader2 size={15} className="mcf-spin" />{tr("Đang tải…", "Chargement…", "Loading…")}</p>;

export function NutChep({ chu, children }) {
  const [xong, setXong] = useState(false);
  const chep = async () => {
    try { await navigator.clipboard.writeText(chu); setXong(true); setTimeout(() => setXong(false), 1800); }
    catch { window.prompt(tr("Chép dòng này:", "Copiez cette ligne :", "Copy this line:"), chu); }
  };
  return <button type="button" onClick={chep} className={NUT_PHU}>{xong ? <Check size={15} className="text-ok" /> : <Copy size={15} />} {xong ? tr("Đã chép", "Copié", "Copied") : children}</button>;
}

export function Hop({ tieuDe, onDong, rong = "max-w-lg", children }) {
  useEffect(() => {
    const esc = (e) => { if (e.key === "Escape") onDong(); };
    document.addEventListener("keydown", esc);
    return () => document.removeEventListener("keydown", esc);
  }, [onDong]);
  return createPortal(
    <div role="dialog" aria-modal="true" aria-label={tieuDe} className="fixed inset-0 z-[80] grid place-items-center bg-black/50 p-3 font-sans sm:p-4">
      <div className={`flex max-h-[92vh] w-full flex-col rounded-3xl bg-surface text-ink shadow-2xl ${rong}`}>
        <div className="flex items-center gap-3 border-0 border-b border-solid border-line px-5 py-3.5">
          <h2 className="m-0 min-w-0 flex-1 text-lg font-extrabold">{tieuDe}</h2>
          <button type="button" onClick={onDong} aria-label={tr("Đóng", "Fermer", "Close")} className="grid h-9 w-9 cursor-pointer place-items-center rounded-full border-0 bg-surface2 text-soft hover:text-ink"><X size={17} /></button>
        </div>
        <div className="overflow-y-auto p-5">{children}</div>
      </div>
    </div>, document.body);
}
