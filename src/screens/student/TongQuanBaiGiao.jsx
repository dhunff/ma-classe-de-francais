import React from "react";
import { studentWorkload, averageScore, isLate } from "../../shared/exercises.js";
import { tr } from "../../shared/i18n.jsx";

/* Số liệu bài được giao (08/10): chuyển từ trang chủ sang đây, vì chúng nói về
   đúng danh sách bên dưới. Cùng công thức như trước (studentWorkload /
   averageScore), nên con số không đổi, chỉ đổi chỗ.
   09/11 (chủ dự án: « làm lại cho gọn »): bốn thẻ lớn thành một dải số nằm TRONG khối đầu trang
   (nền xanh, chữ trắng), tiến độ hoàn thành là thanh mảnh thay cho vòng tròn. */
export default function TongQuanBaiGiao({ exercises, submissions, name, t, lopCho = 0, lopXong = 0 }) {
  const { assigned, done, todo } = studentWorkload(exercises, submissions, name);
  const avg = averageScore(exercises, submissions, name);
  const overdue = todo.filter((ex) => isLate(ex)).length;
  /* Bài lớp giao (331) đếm chung; điểm trung bình vẫn chỉ của bài giao riêng vì hai bên khác thang. */
  const soXong = done.length + lopXong, soGiao = assigned.length + lopXong + lopCho;
  const pct = soGiao ? Math.round((soXong / soGiao) * 100) : 0;
  const O = ({ nhan, children, phu }) => (
    <div className="min-w-0 rounded-2xl bg-black/20 px-3 py-2.5">
      <p className="m-0 truncate text-[11px] font-bold text-white/90">{nhan}</p>
      <p className="m-0 mt-0.5 text-xl font-extrabold leading-tight tabular-nums">{children}</p>
      {phu && <p className="m-0 truncate text-[11px] text-white/90">{phu}</p>}
    </div>
  );
  return (
    <div className="relative grid grid-cols-2 gap-2 sm:grid-cols-4">
      <O nhan={t("dash.submitted")}>{soXong}<span className="text-sm font-bold text-white/70">/{soGiao}</span></O>
      <O nhan={t("dash.avg_score")} phu={avg === null ? t("dash.avg_empty") : null}>{avg === null ? "–" : `${avg}%`}</O>
      <O nhan={t("dash.pending")} phu={overdue ? t("dash.overdue", { n: overdue }) : null}>{todo.length + lopCho}</O>
      <div className="min-w-0 rounded-2xl bg-black/20 px-3 py-2.5">
        <p className="m-0 truncate text-[11px] font-bold text-white/90">{t("dash.completion")}</p>
        <p className="m-0 mt-0.5 text-xl font-extrabold leading-tight tabular-nums">{pct}%</p>
        <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/25" title={soGiao ? t("dash.of_assigned", { n: soGiao }) : tr("Chưa có bài nào được giao", "Aucun devoir pour l'instant", "No assignments yet")}>
          <div className="h-full rounded-full bg-white transition-[width] duration-700" style={{ width: `${pct}%` }} />
        </div>
      </div>
    </div>
  );
}
