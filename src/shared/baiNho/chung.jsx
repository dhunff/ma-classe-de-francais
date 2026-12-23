import React, { useEffect, useRef } from "react";
import { ArrowRight, Check, X, RotateCcw } from "lucide-react";
import { tr } from "../i18n.jsx";
import { OMau, MAU_O } from "../TheNoiDung.jsx";

/* Phần giao diện chung của các dạng bài nhỏ (10/12). Mọi dạng nhận cùng một giao diện:
 *   ({ tu, tatCa, nhom, nhanCot, o, onXong(tuSai) })
 * tu: từ của hoạt động này; nhom: từ của cả lượt (lấy nhiễu); tatCa: cả bảng (nhiễu dự phòng);
 * o: ô đích (chỉ « Xếp vào nhóm »); onXong nhận MẢNG từ đã sai (rỗng nếu đúng hết).
 * Tiến độ: thanh + « x/y » (11/12, chủ dự án yêu cầu cùng kiểu với « Nối cặp »). */

/* Ô bấm chung của mọi dạng (23/12, chủ dự án: « làm lại thiết kế … làm bài ở giáo trình cho đồng bộ »): một bo góc, một
   độ dày viền. Dạng chỉ thêm kích thước và màu trạng thái. */
export const O_BAM = "rounded-2xl border-2 border-solid font-sans";
export const O_NGHI = "border-line bg-surface text-ink hover:border-primary/60 hover:bg-primary-soft/40";

/* Khung một hoạt động: tự lấy tiêu điểm để phím (Enter, 1 đến 4) chỉ tác động lên bài đang làm. */
export function KhungDang({ ten, Icon, mau = MAU_O.xanh, huongDan, hoiLai, onPhim, children }) {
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
      <div className="flex items-center gap-3">
        <OMau mau={mau} Icon={Icon} className="h-11 w-11 [&>svg]:h-5 [&>svg]:w-5" />
        <div className="min-w-0 flex-1">
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="m-0 text-lg font-extrabold leading-snug text-ink">{ten}</h2>
        {hoiLai && <span className="inline-flex items-center gap-1 rounded-full bg-warn-soft px-2.5 py-0.5 text-xs font-extrabold text-warn"><RotateCcw size={12} />{tr("Hỏi lại từ vừa sai", "Mot à revoir", "Second chance")}</span>}
      </div>
      {huongDan && <p className="m-0 mt-0.5 text-sm text-soft">{huongDan}</p>}
        </div>
      </div>
      <div className="mt-5">{children}</div>
    </div>
  );
}

export function NutChinh({ onClick, children, autoFocus = false, disabled = false }) {
  return (
    <button type="button" onClick={onClick} autoFocus={autoFocus} disabled={disabled}
      className="inline-flex cursor-pointer items-center gap-1.5 rounded-2xl border-0 bg-primary px-5 py-2.5 font-sans text-sm font-extrabold text-on-primary hover:opacity-90 disabled:cursor-default disabled:opacity-50">
      {children}
    </button>
  );
}
export function NutPhu({ onClick, children, disabled = false }) {
  return (
    <button type="button" onClick={onClick} disabled={disabled}
      className="inline-flex cursor-pointer items-center gap-1.5 rounded-2xl border border-solid border-line bg-surface px-4 py-2.5 font-sans text-sm font-bold text-ink hover:border-primary disabled:cursor-default disabled:opacity-50">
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
    <div role="status" className={"mcf-cau-vao mt-3 flex items-center gap-2.5 rounded-2xl border border-solid px-3.5 py-2.5 text-sm font-semibold " + (dung ? "border-ok/30 bg-ok-soft text-ok" : "border-danger/30 bg-danger-soft text-ink")}>
      <span className={"grid h-7 w-7 shrink-0 place-items-center rounded-full text-white " + (dung ? "bg-ok" : "bg-danger")}>{dung ? <Check size={15} strokeWidth={3} /> : <X size={15} strokeWidth={3} />}</span>
      <span className="min-w-0">{children}</span>
    </div>
  );
}

/* Tiến độ trong một hoạt động nhiều mục: thanh + « x/y » (mục đã xong / tổng). */
export function ChamTienDo({ tong, dang, nhan }) {
  if (tong <= 1) return null;
  return (
    <div className="mb-4 flex items-center gap-3">
      <div className="h-2 flex-1 overflow-hidden rounded-full bg-line" aria-hidden="true">
        <div className="h-full rounded-full bg-ok transition-[width] duration-500" style={{ width: `${(dang / tong) * 100}%` }} />
      </div>
      <span className="shrink-0 text-xs font-extrabold text-soft">{nhan ?? `${dang}/${tong}`}</span>
    </div>
  );
}

/* Khung đề (câu hỏi) của mọi dạng: nền xanh nhạt, bo lớn, nội dung giữa. */
export function KhungDe({ children, className = "" }) {
  return <div className={"mb-4 grid min-h-[140px] place-items-center content-center gap-2.5 rounded-3xl bg-primary-soft px-4 py-6 text-center " + className}>{children}</div>;
}

/* Bốn phương án dạng thẻ (cùng kiểu thẻ « Nối cặp »): ô số phím tắt bên trái, đúng thì xanh + nháy,
   chọn sai thì rung đỏ. Phím số 1 đến 4 do dạng xử lý. */
export function PhuongAn({ pa, dung, chon, hien, lang, onChon }) {
  return (
    <div className="grid gap-2.5 sm:grid-cols-2">
      {pa.map((x, i) => {
        const laDung = x === dung;
        const mau = !chon ? O_NGHI
          : laDung ? "mcf-nay border-ok bg-ok-soft text-ok" : x === chon ? "mcf-rung border-danger bg-danger-soft text-danger" : "border-line bg-surface text-soft opacity-60";
        return (
          <button key={i} type="button" onClick={() => onChon(x)} disabled={!!chon} aria-keyshortcuts={String(i + 1)} lang={lang}
            className={O_BAM + " relative flex min-h-[60px] cursor-pointer items-center gap-3 px-3.5 py-3 text-left text-base font-bold transition-[border-color,background-color] disabled:cursor-default " + mau}>
            <span aria-hidden="true" className={"grid h-7 w-7 shrink-0 place-items-center rounded-lg text-xs font-extrabold " + (chon && laDung ? "bg-ok text-white" : chon && x === chon ? "bg-danger text-white" : "bg-surface2 text-soft")}>
              {chon && laDung ? <Check size={14} strokeWidth={3} /> : chon && x === chon ? <X size={14} strokeWidth={3} /> : i + 1}
            </span>
            <span className="min-w-0 break-words">{hien(x)}</span>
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

