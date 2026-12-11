import React, { useEffect, useRef } from "react";
import { ArrowRight, Check, X, RotateCcw } from "lucide-react";
import { tr } from "../i18n.jsx";

/* Phần giao diện chung của các dạng bài nhỏ (10/12). Mọi dạng nhận cùng một giao diện:
 *   ({ tu, tatCa, nhom, nhanCot, o, onXong(tuSai) })
 * tu: từ của hoạt động này; nhom: từ của cả lượt (lấy nhiễu); tatCa: cả bảng (nhiễu dự phòng);
 * o: ô đích (chỉ « Xếp vào nhóm »); onXong nhận MẢNG từ đã sai (rỗng nếu đúng hết).
 * KHÔNG hiện số đếm (luật dự án): tiến độ trong hoạt động chỉ là chấm tròn không số. */

/* Khung một hoạt động: tự lấy tiêu điểm để phím (Enter, 1 đến 4) chỉ tác động lên bài đang làm. */
export function KhungDang({ ten, huongDan, hoiLai, onPhim, children }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (el && !el.contains(document.activeElement)) el.focus({ preventScroll: true });
  }, []);
  // Nút đang giữ tiêu điểm (« Tiếp », phương án) bị gỡ khi sang câu mới thì tiêu điểm rơi về body
  // và phím 1 đến 4, Enter thôi chạy. Sau mỗi lần dựng lại: rơi về body thì lấy lại cho khung.
  useEffect(() => {
    const el = ref.current;
    if (el && (document.activeElement === document.body || !document.activeElement)) el.focus({ preventScroll: true });
  });
  const phim = (e) => {
    if (!onPhim) return;
    // Enter trên một nút đang được chọn thì trình duyệt tự bấm nút đó: không xử lý lần hai.
    if (e.key === "Enter" && e.target.tagName === "BUTTON") return;
    if (e.target.tagName === "INPUT" && e.key !== "Enter") return;
    onPhim(e);
  };
  return (
    <div ref={ref} tabIndex={-1} onKeyDown={phim} className="outline-none">
      <div className="flex flex-wrap items-center gap-2">
        <p className="m-0 text-base font-extrabold text-ink">{ten}</p>
        {hoiLai && <span className="inline-flex items-center gap-1 rounded-full bg-warn-soft px-2.5 py-0.5 text-xs font-extrabold text-warn"><RotateCcw size={12} />{tr("Hỏi lại từ vừa sai", "Mot à revoir", "Second chance")}</span>}
      </div>
      {huongDan && <p className="m-0 mt-0.5 text-sm text-soft">{huongDan}</p>}
      <div className="mt-3">{children}</div>
    </div>
  );
}

export function NutChinh({ onClick, children, autoFocus = false, disabled = false }) {
  return (
    <button type="button" onClick={onClick} autoFocus={autoFocus} disabled={disabled}
      className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border-0 bg-primary px-4 py-2 font-sans text-sm font-extrabold text-on-primary hover:opacity-90 disabled:cursor-default disabled:opacity-50">
      {children}
    </button>
  );
}
export function NutPhu({ onClick, children, disabled = false }) {
  return (
    <button type="button" onClick={onClick} disabled={disabled}
      className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-solid border-line bg-surface px-3 py-2 font-sans text-sm font-bold text-ink hover:border-primary disabled:cursor-default disabled:opacity-50">
      {children}
    </button>
  );
}
export const NutTiep = ({ onClick }) => (
  <div className="mt-3 flex justify-end"><NutChinh autoFocus onClick={onClick}>{tr("Tiếp", "Suivant", "Next")} <ArrowRight size={15} /></NutChinh></div>
);

/* Dòng báo đúng / sai sau khi trả lời. */
export function BaoKetQua({ dung, children }) {
  return (
    <div role="status" className={"mt-3 flex items-start gap-2 rounded-xl px-3 py-2 text-sm font-semibold " + (dung ? "bg-ok-soft text-ok" : "bg-danger-soft text-danger")}>
      {dung ? <Check size={16} strokeWidth={3} className="mt-0.5 shrink-0" /> : <X size={16} strokeWidth={3} className="mt-0.5 shrink-0" />}
      <span className="min-w-0">{children}</span>
    </div>
  );
}

/* Chấm tròn tiến độ trong một hoạt động nhiều mục (không số). */
export function ChamTienDo({ tong, dang }) {
  if (tong <= 1) return null;
  return (
    <div className="mb-2 flex gap-1" aria-hidden="true">
      {Array.from({ length: tong }, (_, i) => (
        <span key={i} className={"h-1.5 w-1.5 rounded-full " + (i < dang ? "bg-ok" : i === dang ? "bg-primary" : "bg-line")} />
      ))}
    </div>
  );
}

/* Bốn phương án (dạng chọn). Phím số 1 đến 4 do dạng gọi `chonTheoPhim`. */
export function PhuongAn({ pa, dung, chon, hien, lang, onChon }) {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      {pa.map((x, i) => {
        const laDung = x === dung;
        const mau = !chon ? "border-line bg-surface text-ink hover:border-primary" : laDung ? "border-ok bg-ok-soft text-ok" : x === chon ? "border-danger bg-danger-soft text-danger" : "border-line bg-surface text-soft";
        return (
          <button key={i} type="button" onClick={() => onChon(x)} disabled={!!chon} aria-keyshortcuts={String(i + 1)} lang={lang}
            className={"flex cursor-pointer items-center gap-2 rounded-xl border border-solid px-3 py-2.5 text-left font-sans text-sm font-bold disabled:cursor-default " + mau}>
            {chon && laDung && <Check size={15} strokeWidth={3} className="shrink-0" />}
            <span className="min-w-0">{hien(x)}</span>
          </button>
        );
      })}
    </div>
  );
}

/* Màu nhãn ngữ cảnh theo nghĩa của chữ (quét mắt nhanh): lịch sự / mọi tình huống xanh dương, thân mật xanh lá,
   buổi tối / ban đêm cam; còn lại trung tính. Chỉ đổi MÀU, chữ trong nhãn là nguyên văn của bảng. */
export function mauNhan(t) {
  const s = String(t).toLowerCase();
  if (/thân|bạn bè|gia đình|tin nhắn|suồng/.test(s)) return "bg-ok-soft text-ok";
  if (/tối|đêm|ngủ|\d+\s*giờ/.test(s)) return "bg-warn-soft text-ink";
  if (/lịch sự|trang trọng|mọi tình huống|ban ngày|vous/.test(s)) return "bg-primary-soft text-primary";
  return "bg-surface2 text-ink";
}

