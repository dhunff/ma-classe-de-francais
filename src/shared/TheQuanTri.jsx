import React, { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Search, X } from "lucide-react";
import { MAU_CAP, MAU_O, OMau } from "./TheNoiDung.jsx";
import { tr } from "./i18n.jsx";

/* Bộ thẻ gọn cho /admin/* (28/12, chủ dự án). TheNoiDung là khuôn thẻ rộng của khu học sinh; quản trị đọc danh sách
   dài nên cần ô nhỏ, dòng thấp. Màu và ô gradient vẫn lấy từ TheNoiDung để hai khu cùng một bộ mặt. */
export const THE_QT = "relative isolate rounded-2xl border border-solid border-line bg-surface shadow-sm";
export const THE_QT_GON = "relative isolate rounded-xl border border-solid border-line bg-surface shadow-sm transition-colors hover:border-primary/40";

/* Ô trình độ nhỏ. Không có trình độ thì ô xám trống, không đoán hộ. */
export function OCapGon({ cap, className = "" }) {
  return (
    <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-gradient-to-br text-xs font-extrabold text-white ${MAU_CAP[cap] ?? MAU_O.xam} ${className}`}>
      {String(cap ?? "").split("_")[0] || "·"}
    </span>
  );
}

/* Thẻ số liệu gọn. `so` null = chưa có số (đang đọc, không đọc được, hoặc thẻ chỉ để mở màn): không hiện số 0 giả. */
export function OThongKeGon({ Icon, mau = MAU_O.xanh, nhan, so, phu, xu, to }) {
  const khung = "block min-w-0 rounded-2xl border border-solid border-line bg-surface p-3.5 shadow-sm";
  const ruot = (
    <>
      <span className="flex min-w-0 items-center gap-2.5">
        <OMau mau={mau} Icon={Icon} className="h-8 w-8 !rounded-xl [&>svg]:h-4 [&>svg]:w-4" />
        <span className="min-w-0 text-xs font-bold leading-tight text-soft">{nhan}</span>
      </span>
      <span className="mt-2 flex h-8 items-center gap-2">
        {so == null ? <ArrowRight aria-hidden size={20} className="text-soft" /> : <span className="text-2xl font-extrabold leading-none tabular-nums text-ink">{so}</span>}
        {xu}
      </span>
      {phu && <span className="mt-1 block truncate text-[11.5px] text-soft">{phu}</span>}
    </>
  );
  return to
    ? <Link to={to} className={`${khung} no-underline transition-colors hover:border-primary/50 focus-visible:border-primary`}>{ruot}</Link>
    : <div className={khung}>{ruot}</div>;
}

/* Thanh thao tác hàng loạt, dính đầu vùng cuộn. `tongHien` là số mục ĐANG LỌC, nên « chọn tất cả » không bao giờ chọn
   mục người dùng không nhìn thấy. `tienDo` = { xong, tong, nhan }. */
export function ThanhChonLo({ soChon = 0, tongHien = 0, onChonHet, onBoChon, dangChay = false, tienDo, onDung, children }) {
  const o = useRef(null);
  const het = tongHien > 0 && soChon === tongHien;
  useEffect(() => { if (o.current) o.current.indeterminate = soChon > 0 && !het; }, [soChon, het]);
  const pt = tienDo?.tong ? Math.min(100, Math.round((tienDo.xong / tienDo.tong) * 100)) : 0;
  const nutChu = "cursor-pointer border-0 bg-transparent p-0 font-sans text-xs font-bold hover:underline disabled:cursor-default disabled:opacity-50";
  return (
    <div className="sticky top-2 z-20 mb-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-solid border-primary/30 bg-surface/95 px-3.5 py-2.5 shadow-md backdrop-blur">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
        <label className="flex cursor-pointer items-center gap-2">
          <input ref={o} type="checkbox" checked={het} disabled={dangChay || !tongHien} onChange={() => (het ? onBoChon : onChonHet)?.()}
            aria-label={tr("Chọn tất cả mục đang hiện", "Tout sélectionner", "Select all shown")} className="m-0 h-4 w-4 cursor-pointer accent-primary" />
          <span className="text-xs font-extrabold tabular-nums text-ink">{tr(`Đã chọn ${soChon}/${tongHien}`, `${soChon}/${tongHien} sélectionnés`, `${soChon}/${tongHien} selected`)}</span>
        </label>
        {soChon > 0 && <button type="button" onClick={onBoChon} disabled={dangChay} className={`${nutChu} text-primary`}>{tr("Bỏ chọn", "Désélectionner", "Clear")}</button>}
        {dangChay && tienDo && (
          <span role="status" className="flex items-center gap-2 text-xs font-bold tabular-nums text-soft">
            <span aria-hidden className="block h-1.5 w-32 overflow-hidden rounded-full bg-surface2"><span className="block h-full rounded-full bg-primary transition-[width] duration-300" style={{ width: `${pt}%` }} /></span>
            {tienDo.nhan} ({tienDo.xong}/{tienDo.tong})
            {onDung && <button type="button" onClick={onDung} className={`${nutChu} text-danger`}>{tr("Dừng", "Arrêter", "Stop")}</button>}
          </span>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-2">{children}</div>
    </div>
  );
}

/* Ô tìm gọn. `onChange` nhận CHUỖI, không nhận sự kiện. */
export function O_TimNhanh({ value = "", onChange, placeholder, className = "" }) {
  return (
    <label className={`flex h-9 min-w-0 items-center gap-2 rounded-full border border-solid border-line bg-surface px-3.5 text-xs focus-within:border-primary sm:text-sm ${className}`}>
      <Search size={14} aria-hidden className="shrink-0 text-soft" />
      <input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} aria-label={placeholder}
        className="min-w-0 flex-1 border-0 bg-transparent p-0 font-sans text-xs text-ink outline-none sm:text-sm" />
      {value !== "" && (
        <button type="button" onClick={() => onChange("")} aria-label={tr("Xoá ô tìm", "Effacer", "Clear search")}
          className="grid h-6 w-6 shrink-0 cursor-pointer place-items-center rounded-full border-0 bg-transparent p-0 font-sans text-soft hover:bg-surface2 hover:text-ink"><X size={14} /></button>
      )}
    </label>
  );
}

/* Phương án trắc nghiệm xếp ngang, đáp án đúng nền xanh. */
export function PhuongAnGon({ ds, dung }) {
  return (
    <ul lang="fr" className="m-0 mt-1.5 flex list-none flex-wrap gap-1.5 p-0">
      {ds.map((o, j) => (
        <li key={j} className={`rounded-lg px-2 py-0.5 text-xs ${j === dung ? "bg-ok-soft font-bold text-ok" : "bg-surface2 text-soft"}`}>{String.fromCharCode(65 + j)}. {o}</li>
      ))}
    </ul>
  );
}

/* Các trình độ CÓ trong danh sách, theo thứ tự học, cho DaiLoc: [["", « Tất cả (N) »], ["A1", "A1"], …]. */
const THU_TU_CAP = ["A0", "A1", "A2", "B1", "B2", "B2+", "C1", "C2", "TCF", "TCF_TP"];
const viTri = (c) => { const i = THU_TU_CAP.indexOf(c); return i < 0 ? 99 : i; };
export const mucCap = (ds) => [
  ["", tr(`Tất cả (${ds.length})`, `Tous (${ds.length})`, `All (${ds.length})`)],
  ...[...new Set(ds.map((x) => x.level).filter(Boolean))].sort((a, b) => viTri(a) - viTri(b)).map((c) => [c, c.replace("_", " ")]),
];
