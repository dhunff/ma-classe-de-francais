import React from "react";
import { X } from "lucide-react";
import { tr } from "../../shared/i18n.jsx";
import { MUC_BO } from "../../shared/mauBo.js";
import { HinhIcons8 } from "./hinhTuVung.jsx";
import { choTrong } from "../../shared/choTrong.jsx";

/* Các mảnh dùng chung của Thách đấu (23/12): màn đấu, màn xem lại, danh sách trận. Cùng dáng với tấm thẻ của màn học
 * Flashcard (TheLat3D): nền là màu của chủ đề (màu nhận dạng, không đảo sáng tối), chữ luôn MUC_BO, hình ở góc. */

export const NUT_CHINH = "inline-flex cursor-pointer items-center justify-center gap-2 rounded-2xl border-0 bg-primary px-5 py-3 font-sans text-sm font-extrabold text-on-primary outline-none transition-transform active:scale-[0.98] focus-visible:ring-4 focus-visible:ring-primary/40 disabled:cursor-default disabled:opacity-60 motion-reduce:transition-none";
export const NUT_PHU = "inline-flex cursor-pointer items-center justify-center gap-2 rounded-2xl border border-solid border-line bg-surface px-4 py-3 font-sans text-sm font-bold text-ink transition-colors hover:border-primary hover:text-primary";

/* Khung phủ kín màn hình: thanh trên trầm, sân khấu pha nhạt màu chủ đề. `phan` 0 đến 1: vạch tiến độ. */
export function KhungDau({ nen, onDong, dau, cuoi, phan, z = "z-[60]", children }) {
  return (
    <div className={`fixed inset-0 ${z} flex flex-col bg-bg font-sans text-ink`} role="dialog" aria-modal="true" style={{ "--nen": nen }}>
      <div className="border-0 border-b border-solid border-line bg-surface">
        <div className="mx-auto flex w-full max-w-3xl items-center gap-3 px-4 py-3">
          <button type="button" onClick={onDong} aria-label={tr("Đóng", "Fermer", "Close")}
            className="grid h-10 w-10 shrink-0 cursor-pointer place-items-center rounded-full border border-solid border-line bg-surface text-ink transition-colors hover:border-primary hover:text-primary"><X size={19} /></button>
          <div className="flex min-w-0 flex-1 items-center gap-2 text-sm font-extrabold">{dau}</div>
          {cuoi}
        </div>
        {phan != null && <div className="h-1.5 bg-surface2"><div className="h-full rounded-r-full transition-[width] duration-500 ease-out motion-reduce:transition-none" style={{ width: `${phan * 100}%`, background: nen }} /></div>}
      </div>
      <div className="flex flex-1 flex-col overflow-y-auto bg-[color-mix(in_srgb,var(--nen)_20%,transparent)] dark:bg-[color-mix(in_srgb,var(--nen)_9%,transparent)]">
        <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col px-4 py-6">{children}</div>
      </div>
    </div>
  );
}

/* Mặt thẻ đề bài. */
export function MatDe({ cau, hinh, nhan, className = "" }) {
  const chu = String(cau.de ?? "");
  return (
    <div className={"relative flex flex-col items-center justify-center overflow-hidden rounded-[1.75rem] px-12 py-8 text-center shadow-[0_14px_30px_rgba(27,32,51,0.20)] max-sm:px-6 " + className} style={{ background: "var(--nen)", color: MUC_BO }}>
      <span aria-hidden className="absolute left-5 top-5 max-sm:left-4 max-sm:top-4"><HinhIcons8 id={hinh} size={32} /></span>
      <span aria-hidden className="absolute bottom-5 right-5 rotate-180 max-sm:hidden"><HinhIcons8 id={hinh} size={32} /></span>
      <p className="m-0 text-sm font-bold opacity-80">{nhan}</p>
      <p className={"m-0 mt-2 max-w-full break-words font-extrabold leading-tight tracking-tight [text-wrap:balance] " + (chu.length > 60 ? "text-xl" : chu.length > 26 ? "text-2xl" : "text-4xl max-sm:text-3xl")} lang={cau.chieu === "nghia" ? "fr" : "vi"}>{choTrong(cau.de)}</p>
    </div>
  );
}

/* Một phương án. `kieu`: "" | "chon" (vừa bấm, chưa biết đúng sai) | "dung" | "sai" | "mo". */
const O_KIEU = {
  "": "cursor-pointer border-line bg-surface hover:border-primary hover:bg-primary-soft",
  chon: "mcf-nay border-primary bg-primary-soft", dung: "border-ok bg-ok-soft", sai: "mcf-rung border-danger bg-danger-soft", mo: "border-line bg-surface opacity-60",
};
const O_SO = { chon: "bg-primary text-on-primary", dung: "bg-ok text-white", sai: "bg-danger text-white" };
export function OChon({ so, kieu = "", lang, onClick, children }) {
  return (
    <button type="button" onClick={onClick} disabled={kieu !== ""} lang={lang}
      className={"flex items-center gap-3 rounded-2xl border-2 border-solid px-4 py-4 text-left font-sans text-base font-bold leading-snug text-ink outline-none transition-colors focus-visible:ring-4 focus-visible:ring-primary/40 " + O_KIEU[kieu]}>
      <span className={"grid h-8 w-8 shrink-0 place-items-center rounded-lg text-xs font-extrabold " + (O_SO[kieu] ?? "bg-surface2 text-soft")}>{so}</span>
      <span className="min-w-0 flex-1">{children}</span>
    </button>
  );
}
