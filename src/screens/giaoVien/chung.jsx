import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Check, Copy, Loader2, X } from "lucide-react";
import { tr } from "../../shared/i18n.jsx";
import { Avatar } from "../../shared/avatars.jsx";
import KhungAvatar from "../../shared/KhungAvatar.jsx";
import { chuDiem, goiLop, so } from "../../shared/kenhLop.js";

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

export function NutChep({ chu, children, className = NUT_PHU }) {
  const [xong, setXong] = useState(false);
  const chep = async () => {
    try { await navigator.clipboard.writeText(chu); setXong(true); setTimeout(() => setXong(false), 1800); }
    catch { window.prompt(tr("Chép dòng này:", "Copiez cette ligne :", "Copy this line:"), chu); }
  };
  return <button type="button" onClick={chep} className={className}>{xong ? <Check size={15} /> : <Copy size={15} />} {xong ? tr("Đã chép", "Copié", "Copied") : children}</button>;
}

export function Hop({ tieuDe, onDong, rong = "max-w-lg", lop = "z-[80]", children }) {
  useEffect(() => {
    const esc = (e) => { if (e.key === "Escape") onDong(); };
    document.addEventListener("keydown", esc);
    return () => document.removeEventListener("keydown", esc);
  }, [onDong]);
  return createPortal(
    <div role="dialog" aria-modal="true" aria-label={tieuDe} className={`fixed inset-0 grid place-items-center bg-black/50 p-3 font-sans sm:p-4 ${lop}`}>
      <div className={`flex max-h-[92vh] w-full flex-col rounded-3xl bg-surface text-ink shadow-2xl ${rong}`}>
        <div className="flex items-center gap-3 border-0 border-b border-solid border-line px-5 py-3.5">
          <h2 className="m-0 min-w-0 flex-1 text-lg font-extrabold">{tieuDe}</h2>
          <button type="button" onClick={onDong} aria-label={tr("Đóng", "Fermer", "Close")} className="grid h-9 w-9 cursor-pointer place-items-center rounded-full border-0 bg-surface2 text-soft hover:text-ink"><X size={17} /></button>
        </div>
        <div className="overflow-y-auto p-5">{children}</div>
      </div>
    </div>, document.body);
}

/* ── 27/12: cổng giáo viên làm lại ── */
export { chuDiem, so };
export const THE = "relative rounded-3xl border border-solid border-line bg-surface shadow-sm";

/* Trạng thái một bài của một học viên. `tre` = quá hạn mà chưa nộp. */
export const maTT = (tt, han) => (tt?.xong ? (tt.muon ? "muon" : "nop") : new Date(han) < new Date() ? "tre" : tt?.dang_lam ? "dang" : "chua");
export const TT = (ma) => ({
  nop: [tr("Đã nộp", "Rendu", "Submitted"), "bg-ok-soft text-ok"],
  muon: [tr("Nộp muộn", "Rendu en retard", "Late"), "bg-warn-soft text-warn"],
  tre: [tr("Trễ hạn", "En retard", "Overdue"), "bg-danger-soft text-danger"],
  dang: [tr("Đang làm", "En cours", "In progress"), "bg-primary-soft text-primary"],
  chua: [tr("Chưa nộp", "Non rendu", "Not submitted"), "bg-surface2 text-soft"],
}[ma]);
export const VienTT = ({ ma }) => { const [chu, mau] = TT(ma); return <span className={`inline-flex shrink-0 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-extrabold ${mau}`}>{chu}</span>; };

export const AnhHs = ({ h, size = 40 }) => <KhungAvatar khung={h.khung} size={size}><Avatar khoa={h.avatar} ten={h.ten ?? h.username ?? "?"} size={size} dungYen /></KhungAvatar>;

/* Gọi một hàm đọc rồi giữ kết quả: null = đang tải, { ok:false, thongBao } = hỏng. */
export function useDoc(ham) {
  const [d, setD] = useState(null);
  const goi = useRef(ham); goi.current = ham;
  const tai = useRef(async () => { const r = await goi.current(); setD(r); return r; }).current;
  useEffect(() => { tai(); }, [tai]);
  return [d, tai];
}
export const docLop = () => goiLop("gv_ds_lop");

/* Hỏng thì nói rõ và cho thử lại, không vẽ số 0. */
export function Hong({ d, onLai }) {
  return (
    <div role="alert" className={`${THE} mt-5 grid justify-items-center gap-3 px-6 py-8 text-center`}>
      <p className="m-0 max-w-md text-sm font-semibold text-ink">{d.thongBao}</p>
      <button type="button" onClick={onLai} className={NUT_PHU}>{tr("Thử lại", "Réessayer", "Try again")}</button>
    </div>
  );
}

/* Ngăn trượt từ cạnh phải (điện thoại: kín màn hình). Nền trang không cuộn, Esc đóng, tiêu điểm vào ngăn rồi trả lại. */
export function Ngan({ tieuDe, phu, onDong, rong = "max-w-3xl", chan, children }) {
  const o = useRef(null), dong = useRef(onDong); dong.current = onDong;
  useEffect(() => {
    const truoc = document.activeElement;
    o.current?.focus();
    const phim = (e) => {
      if (document.querySelector("[data-tren-ngan]")) return;
      if (e.key === "Escape") { dong.current(); return; }
      if (e.key !== "Tab" || !o.current) return;
      const ds = [...o.current.querySelectorAll("button:not([disabled]),input,select,textarea,a[href],audio")].filter((x) => x.offsetParent);
      if (!ds.length) return;
      if (e.shiftKey && (document.activeElement === ds[0] || document.activeElement === o.current)) { e.preventDefault(); ds.at(-1).focus(); }
      else if (!e.shiftKey && document.activeElement === ds.at(-1)) { e.preventDefault(); ds[0].focus(); }
    };
    document.addEventListener("keydown", phim);
    return () => { document.removeEventListener("keydown", phim); truoc?.focus?.(); };
  }, []);
  return createPortal(
    <div className="fixed inset-0 z-[70] flex justify-end bg-black/50 font-sans" onMouseDown={(e) => { if (e.target === e.currentTarget) onDong(); }}>
      <div ref={o} role="dialog" aria-modal="true" aria-label={tieuDe} tabIndex={-1} className={`mcf-ngan flex h-full w-full flex-col bg-bg text-ink shadow-2xl outline-none sm:rounded-l-3xl ${rong}`}>
        <div className="flex items-center gap-3 border-0 border-b border-solid border-line bg-surface px-5 py-4 sm:rounded-tl-3xl">
          <div className="min-w-0 flex-1"><h2 className="m-0 text-lg font-extrabold leading-snug">{tieuDe}</h2>{phu && <div className="mt-0.5 text-sm text-soft">{phu}</div>}</div>
          <button type="button" onClick={onDong} aria-label={tr("Đóng", "Fermer", "Close")} className="grid h-10 w-10 shrink-0 cursor-pointer place-items-center rounded-full border-0 bg-surface2 text-soft hover:text-ink"><X size={18} /></button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-5">{children}</div>
        {chan && <div className="border-0 border-t border-solid border-line bg-surface px-4 py-3 sm:rounded-bl-3xl sm:px-5">{chan}</div>}
      </div>
    </div>, document.body);
}

/* Mã QR vẽ ngay trên máy, luôn đen trên trắng để máy chiếu và điện thoại quét được cả ở bản tối. */
export function MaQR({ url, nhan, className = "h-40 w-40" }) {
  const [svg, setSvg] = useState("");
  useEffect(() => {
    let con = true;
    import("qrcode").then((m) => (m.default ?? m).toString(url, { type: "svg", margin: 1, errorCorrectionLevel: "M", color: { dark: "#172554", light: "#ffffff" } })).then((s) => { if (con) setSvg(s); }, () => { if (con) setSvg(null); });
    return () => { con = false; };
  }, [url]);
  if (svg === null) return <p className="m-0 text-sm text-soft">{tr("Không vẽ được mã QR. Hãy dùng link mời.", "QR indisponible, utilisez le lien.", "Couldn't draw the QR code. Use the link.")}</p>;
  return <div role="img" aria-label={nhan ?? tr("Mã QR mời vào lớp", "QR code d'invitation", "Class invite QR code")} className={`shrink-0 overflow-hidden rounded-2xl bg-white p-2 [&>svg]:block [&>svg]:h-full [&>svg]:w-full ${className}`} dangerouslySetInnerHTML={{ __html: svg }} />;
}
