import React, { useMemo } from "react";
import { X, Play, Trophy, Hourglass } from "lucide-react";
import { Link } from "react-router-dom";
import { tr } from "../../shared/i18n.jsx";
import { MUC_BO } from "../../shared/mauBo.js";
import { Avatar } from "../../shared/avatars.jsx";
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

/* ── Danh sách trận: dùng chung cho Thách đấu Flashcard và sảnh Trò chơi ── */
const NAY = " ease-[cubic-bezier(.34,1.56,.64,1)] motion-reduce:transition-none ";

/* Trận đang chờ MÌNH chơi: chồng thẻ như ở thư viện, tấm trắng phía sau nói ai thách ai. Cả tấm là nút chơi. */
export function TheChoChoi({ to, onClick, i = 0, mat, hinh, avatar, ten, dong, tieuDe, phu, nut }) {
  const The = to ? Link : "button";
  return (
    <The {...(to ? { to } : { type: "button", onClick })} className="mcf-cau-vao group relative block w-full cursor-pointer border-0 bg-transparent p-0 pb-2 pt-12 text-left font-sans no-underline outline-none" style={{ animationDelay: `${Math.min(i, 8) * 45}ms`, color: MUC_BO }}>
      <span aria-hidden className={"absolute inset-x-4 bottom-0 top-20 rounded-3xl transition-transform duration-300 group-hover:translate-y-1.5" + NAY} style={{ background: `color-mix(in srgb, ${mat.nen} 72%, ${mat.dam})` }} />
      <span className={"absolute inset-x-3 top-2 flex h-24 -rotate-1 items-start gap-2 rounded-3xl px-4 pt-2 shadow-[0_4px_12px_rgba(27,32,51,0.14)] transition-transform duration-300 group-hover:-translate-y-2 group-hover:-rotate-2" + NAY} style={{ background: `color-mix(in srgb, ${mat.nen} 7%, #FFFFFF)` }}>
        <Avatar khoa={avatar || ""} ten={ten} size={26} dungYen />
        <span className="min-w-0 truncate pt-0.5 text-sm font-bold">{dong}</span>
      </span>
      <span className={"relative flex h-36 flex-col justify-between overflow-hidden rounded-3xl p-5 shadow-[0_10px_22px_rgba(27,32,51,0.16)] transition-transform duration-300 group-hover:translate-y-0.5 group-focus-visible:ring-4 group-focus-visible:ring-primary group-active:scale-[0.98]" + NAY} style={{ background: mat.nen }}>
        <span className="flex items-start justify-between gap-3">
          <span className="line-clamp-2 text-xl font-extrabold leading-tight tracking-tight">{tieuDe}</span>
          <span aria-hidden className="shrink-0">{hinh}</span>
        </span>
        <span className="flex items-center justify-between gap-3 text-[13px] font-bold">
          <span>{phu}</span>
          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-extrabold text-white" style={{ background: mat.dam }}><Play size={13} fill="currentColor" />{nut}</span>
        </span>
      </span>
    </The>
  );
}

export const BangTran = ({ children }) => <ul className="m-0 list-none overflow-hidden rounded-[1.75rem] border border-solid border-line bg-surface p-2 shadow-sm">{children}</ul>;

/* Một bên của trận. `chinh` null = chưa chơi; `mo`: bên không thắng, chữ nhạt đi. */
function BenDau({ nhan, chinh, phu, thang, mo }) {
  return (
    <span className={"flex min-w-0 flex-col " + (mo ? "text-soft" : "text-ink")}>
      <span className="flex items-center gap-1 text-xs font-semibold"><span className="min-w-0 truncate">{nhan}</span>{thang && <Trophy size={12} className="shrink-0 text-warn" />}</span>
      {chinh != null
        ? <span className="whitespace-nowrap text-sm font-extrabold tabular-nums">{chinh}{phu && <span className="ml-1.5 text-xs font-semibold text-soft">{phu}</span>}</span>
        : <span className="inline-flex items-center gap-1 text-sm font-semibold text-soft"><Hourglass size={12} />{tr("chưa chơi", "pas encore joué", "not played")}</span>}
    </span>
  );
}

/* Một trận mình đã chơi. Bên thắng in đậm, có cúp; hai điểm nằm cạnh nhau để so bằng mắt. `kc`: thang | thua | hoa | null. */
export function HangTran({ mat, hinh, avatar, ten, tieuDe, phu, kc, toi, ho, children }) {
  return (
    <li className="flex flex-wrap items-center gap-x-4 gap-y-2.5 rounded-2xl px-2.5 py-2.5 transition-colors hover:bg-surface2">
      <span className="relative shrink-0">
        <span aria-hidden className="grid h-14 w-11 -rotate-3 place-items-center rounded-xl shadow-sm" style={{ background: mat.nen }}>{hinh}</span>
        <span className="absolute -bottom-1 -right-3 rounded-full ring-2 ring-surface"><Avatar khoa={avatar || ""} ten={ten} size={26} dungYen /></span>
      </span>
      <span className="ml-2 min-w-0 flex-1 basis-32 sm:basis-40">
        <span className="block truncate text-sm font-extrabold text-ink">{tieuDe}</span>
        <span className="block truncate text-[13px] text-soft">{phu}</span>
      </span>
      <span className="grid w-56 grid-cols-2 gap-4 max-sm:order-1 max-sm:w-auto max-sm:flex-1 max-sm:basis-44 max-sm:gap-2">
        <BenDau nhan={tr("Bạn", "Vous", "You")} {...toi} thang={kc === "thang"} mo={kc && kc !== "thang"} />
        <BenDau nhan={ten} {...ho} thang={kc === "thua"} mo={kc && kc !== "thua"} />
      </span>
      {kc && <span className={"w-14 rounded-full py-1 text-center text-xs font-extrabold " + (kc === "thang" ? "bg-ok-soft text-ok" : kc === "thua" ? "bg-danger-soft text-danger" : "bg-surface2 text-ink")}>{kc === "thang" ? tr("Thắng", "Gagné", "Won") : kc === "thua" ? tr("Thua", "Perdu", "Lost") : tr("Hoà", "Nul", "Draw")}</span>}
      {children}
    </li>
  );
}
export const NUT_HANG = "inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border border-solid border-line bg-surface px-3 py-2 font-sans text-[13px] font-bold text-ink no-underline transition-colors hover:border-primary hover:text-primary max-sm:order-2";

/* Pháo giấy (giống màn Lộ trình). */
export function PhaoGiay({ n = 22 }) {
  const mau = ["#22c55e", "#f59e0b", "#3b82f6", "#ef4444", "#a855f7", "#06b6d4"];
  const manh = useMemo(() => Array.from({ length: n }, (_, k) => {
    const goc = (k / n) * Math.PI * 2 + Math.random() * 0.4;
    const xa = 80 + Math.random() * 90;
    return { k, c: mau[k % mau.length], dx: `${Math.cos(goc) * xa}px`, dy: `${Math.sin(goc) * xa - 30}px`, r: `${Math.random() * 540 - 270}deg` };
  }), [n]);
  return (
    <span aria-hidden className="pointer-events-none absolute left-1/2 top-1/2">
      {manh.map((m) => <span key={m.k} className="mcf-phao absolute h-2.5 w-2.5 rounded-[2px]" style={{ background: m.c, "--dx": m.dx, "--dy": m.dy, "--r": m.r }} />)}
    </span>
  );
}
