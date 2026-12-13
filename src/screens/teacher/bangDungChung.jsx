import { useState } from "react";
import { ArrowUpDown, Download } from "lucide-react";
import { tr } from "../../shared/i18n.jsx";

/* Khuôn bảng học sinh dùng chung cho các màn giáo viên (13/12, chủ dự án: thiết kế
   giống bảng « Kết quả từng học sinh » ở Thống kê): tab lọc có đếm, khung cao tối
   đa với tiêu đề ghim, cột tên ghim trái, phân trang 10/20/50, xuất CSV theo lọc
   hoặc toàn bộ. Số đếm trên tab do chủ dự án yêu cầu (màn giáo viên). */

export const khongDau = (s) => (s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").replace(/Đ/g, "d").toLowerCase();
export const mauDiem = (v) => (v == null ? "bg-surface2 text-soft" : v >= 80 ? "bg-ok-soft text-ok" : v >= 50 ? "bg-primary-soft text-primary" : "bg-danger-soft text-danger");

export function taiCsv(rows, tenTep) {
  const csv = rows.map((r) => r.map((c) => `"${String(c ?? "").replace(/"/g, '""')}"`).join(",")).join("\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8" }));
  a.download = tenTep; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

const MAU_DEM = { danger: "bg-danger-soft text-danger", ok: "bg-ok-soft text-ok", warn: "bg-warn-soft text-warn" };
export function TabDem({ tabs, loc, setLoc, dem }) {
  return (
    <div role="tablist" className="no-scrollbar mb-3 flex gap-1.5 overflow-x-auto">
      {tabs.map(([v, ten, mau]) => (
        <button key={v} type="button" role="tab" aria-selected={loc === v} onClick={() => setLoc(v)}
          className={"inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-solid px-3 py-1 font-sans text-[12px] font-bold transition-colors duration-150 " + (loc === v ? "border-primary bg-primary-soft text-primary" : "border-line bg-surface text-soft hover:text-ink")}>
          {ten}
          <span className={"rounded-full px-1.5 text-[11px] font-extrabold [font-variant-numeric:tabular-nums] " + (MAU_DEM[mau] || "bg-surface2 text-soft")}>{dem[v]}</span>
        </button>
      ))}
    </div>
  );
}

export function NutXuatCsv({ lua }) {
  const [mo, setMo] = useState(false);
  return (
    <div className="relative">
      <button type="button" onClick={() => setMo((m) => !m)} aria-expanded={mo}
        className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-solid border-line bg-surface px-3 py-1.5 font-sans text-[13px] font-bold text-ink hover:bg-surface2">
        <Download size={15} />{tr("Xuất CSV", "Exporter CSV", "Export CSV")}
      </button>
      {mo && (
        <div className="absolute right-0 top-full z-30 mt-1 grid w-56 gap-0.5 rounded-xl border border-solid border-line bg-surface p-1 shadow-lg">
          {lua.map((m, i) => (
            <button key={i} type="button" onClick={() => { m[2](); setMo(false); }}
              className="flex cursor-pointer items-center justify-between rounded-lg border-0 bg-transparent px-3 py-2 text-left font-sans text-[13px] font-semibold text-ink hover:bg-surface2">
              {m[0]}<span className="text-[11.5px] text-soft">{m[1]}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function TieuDeCot({ cot, sx, setSx, children, phai, ghim }) {
  return (
    <th className={"sticky top-0 z-10 whitespace-nowrap bg-surface2 px-3 py-2 text-[11px] font-extrabold uppercase tracking-wide text-soft " + (phai ? "text-right " : "text-left ") + (ghim ? "left-0 z-20" : "")}>
      {cot ? (
        <button type="button" onClick={() => setSx((s) => ({ cot, tang: s.cot === cot ? !s.tang : false }))}
          className={"inline-flex cursor-pointer items-center gap-1 whitespace-nowrap border-0 bg-transparent p-0 font-sans text-[11px] font-extrabold uppercase tracking-wide " + (sx.cot === cot ? "text-primary" : "text-soft hover:text-ink")}>
          {children}<ArrowUpDown size={11} />
        </button>
      ) : children}
    </th>
  );
}

function soTrang(hienTai, tong) {
  if (tong <= 7) return Array.from({ length: tong }, (_, i) => i + 1);
  const ds = [...new Set([1, tong, hienTai - 1, hienTai, hienTai + 1].filter((x) => x >= 1 && x <= tong))].sort((a, b) => a - b), kq = [];
  ds.forEach((x, i) => { if (i && x - ds[i - 1] > 1) kq.push("…" + i); kq.push(x); });
  return kq;
}

/* Trả về { trongTrang, thanh } : các dòng của trang hiện tại và thanh phân trang. */
export function usePhanTrang(ds, trang, setTrang, moi, setMoi) {
  const tong = Math.max(1, Math.ceil(ds.length / moi));
  const t = Math.min(trang, tong), tu = (t - 1) * moi;
  const trongTrang = ds.slice(tu, tu + moi);
  const nut = "grid h-8 w-8 cursor-pointer place-items-center rounded-lg border border-solid border-line bg-surface font-sans text-ink disabled:cursor-not-allowed disabled:opacity-40";
  const thanh = (
    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[12.5px] text-soft">
      <span>{ds.length ? tr(`Đang xem ${tu + 1}–${tu + trongTrang.length} trên tổng số ${ds.length} học sinh`, `${tu + 1}–${tu + trongTrang.length} sur ${ds.length} élèves`, `Showing ${tu + 1}–${tu + trongTrang.length} of ${ds.length} students`) : ""}</span>
      <div className="flex flex-wrap items-center gap-3">
        <label className="inline-flex items-center gap-1.5">
          {tr("Số dòng", "Lignes", "Rows")}
          <select value={moi} onChange={(e) => { setMoi(Number(e.target.value)); setTrang(1); }} className="cursor-pointer rounded-lg border border-solid border-line bg-surface px-2 py-1 font-sans text-[12.5px] text-ink">
            {[10, 20, 50].map((n) => <option key={n} value={n}>{n}</option>)}
          </select>
        </label>
        {tong > 1 && (
          <nav className="flex items-center gap-1" aria-label={tr("Phân trang", "Pagination", "Pagination")}>
            <button type="button" disabled={t === 1} onClick={() => setTrang(t - 1)} aria-label={tr("Trang trước", "Page précédente", "Previous page")} className={nut}>‹</button>
            {soTrang(t, tong).map((x) => typeof x === "string" ? <span key={x} className="px-1">…</span> : (
              <button key={x} type="button" onClick={() => setTrang(x)} aria-current={x === t ? "page" : undefined}
                className={"h-8 min-w-8 cursor-pointer rounded-lg border border-solid px-2 font-sans text-[12.5px] font-bold " + (x === t ? "border-primary bg-primary text-white" : "border-line bg-surface text-ink hover:bg-surface2")}>{x}</button>
            ))}
            <button type="button" disabled={t === tong} onClick={() => setTrang(t + 1)} aria-label={tr("Trang sau", "Page suivante", "Next page")} className={nut}>›</button>
          </nav>
        )}
      </div>
    </div>
  );
  return { trongTrang, thanh };
}
