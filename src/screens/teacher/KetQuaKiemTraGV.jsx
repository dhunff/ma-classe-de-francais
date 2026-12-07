import React, { useEffect, useState } from "react";
import { ClipboardCheck, Loader2, CircleAlert } from "lucide-react";
import { tr } from "../../shared/i18n.jsx";
import { kiemTraCuaHocSinh } from "../../shared/kiemTra.js";
import { tenMuc } from "../student/KiemTraDinhKy.jsx";

/* Kết quả kiểm tra định kỳ của MỘT học sinh, cho giáo viên (07/12, Phần D chặng 7, migration 261).
 * Giáo viên thấy SỐ (đúng / tổng) kèm mức; học sinh chỉ thấy mức. Đặt cạnh « Hồ sơ học tập » trong StudentDossier.
 * Kết quả này là nguồn để kiểm giả định L9 và ngưỡng T6 về sau (docs/phan-tich-C-nguyen-tac.md).
 * duLieu: mảng giả cho /preview.html. */
const MAU_MUC = { vung: "bg-ok-soft text-ok", dang_len: "bg-primary-soft text-primary", can_luyen: "bg-warn-soft text-warn" };
const tenKy = (k) => (k === "CO" ? tr("Nghe", "CO", "Listening") : tr("Đọc", "CE", "Reading"));
const ngay = (s) => (s ? new Date(s).toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric" }) : "");

export default function KetQuaKiemTraGV({ userId, duLieu = null }) {
  const [ds, setDs] = useState(duLieu);
  const [loi, setLoi] = useState(false);
  const [dangTai, setDangTai] = useState(!duLieu);

  useEffect(() => {
    if (duLieu || !userId) { setDangTai(false); return undefined; }
    let con = true;
    setDangTai(true); setLoi(false);
    kiemTraCuaHocSinh(userId).then((r) => {
      if (!con) return;
      if (r == null) setLoi(true); else setDs(r);
      setDangTai(false);
    });
    return () => { con = false; };
  }, [userId, duLieu]);

  if (!userId && !duLieu) return null;
  return (
    <section className="rounded-2xl border border-solid border-line bg-surface2 p-5">
      <h3 className="m-0 flex items-center gap-2 text-[17px] font-extrabold text-ink">
        <ClipboardCheck size={18} className="text-primary" /> {tr("Kiểm tra định kỳ", "Bilans périodiques", "Progress checks")}
      </h3>
      <p className="m-0 mt-1 text-xs text-soft">
        {tr("Mỗi 4 tuần, 1 bài Nghe + 1 bài Đọc ở trình độ hồ sơ, chỉ mời. Học sinh chỉ thấy mức; số đúng/tổng chỉ giáo viên thấy. Bài chỉ được rút lại sau 56 ngày; lượt có bài lặp được đánh dấu.",
          "Toutes les 4 semaines, une écoute et une lecture au niveau du profil, sur invitation. L'élève ne voit que le niveau ; les chiffres sont réservés à l'enseignant. Un exercice ne revient qu'après 56 jours ; les bilans qui en reprennent un sont signalés.",
          "Every 4 weeks, one listening and one reading task at the profile level, by invitation. Students only see the level; counts are for teachers. An exercise only comes back after 56 days; checks that reuse one are flagged.")}
      </p>
      {dangTai ? (
        <p className="m-0 mt-4 flex items-center gap-2 text-sm text-soft"><Loader2 size={14} className="animate-spin" /> {tr("Đang tải…", "Chargement…", "Loading…")}</p>
      ) : loi ? (
        <p className="m-0 mt-4 flex items-center gap-2 text-sm text-danger"><CircleAlert size={14} /> {tr("Không đọc được kết quả kiểm tra (cần migration 261).", "Lecture impossible (migration 261 requise).", "Could not read results (migration 261 needed).")}</p>
      ) : !ds?.length ? (
        <p className="m-0 mt-4 text-sm text-soft">{tr("Học sinh này chưa làm bài kiểm tra định kỳ nào.", "Aucun bilan pour cet élève.", "No progress check yet.")}</p>
      ) : (
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[420px] border-collapse text-sm">
            <thead>
              <tr className="text-left text-xs text-soft">
                <th className="py-1.5 pr-3 font-bold">{tr("Ngày", "Date", "Date")}</th>
                <th className="py-1.5 pr-3 font-bold">{tr("Trình độ", "Niveau", "Level")}</th>
                <th className="py-1.5 pr-3 font-bold">{tenKy("CO")}</th>
                <th className="py-1.5 font-bold">{tenKy("CE")}</th>
              </tr>
            </thead>
            <tbody>
              {ds.map((l) => (
                <tr key={l.id} className="border-0 border-t border-solid border-line">
                  <td className="py-2 pr-3 tabular-nums text-ink">{ngay(l.nop_luc)}</td>
                  <td className="py-2 pr-3 font-bold text-ink">
                    {l.cap}
                    {/* 262: bài rút lại (đã gặp ở lượt cách từ 56 ngày) thì kết quả dễ cao hơn, ghi rõ để không đọc nhầm tiến bộ. */}
                    {l.lap?.length > 0 && (
                      <span className="ml-1.5 rounded-full bg-warn-soft px-2 py-0.5 text-xs font-bold text-warn"
                        title={tr("Lượt này có bài học sinh đã gặp ở lượt trước", "Ce bilan reprend un exercice déjà vu", "This check reuses an exercise seen before")}>
                        {tr("bài lặp", "déjà vu", "repeat")}: {l.lap.map((k) => tenKy(k)).join(", ")}
                      </span>
                    )}
                  </td>
                  {["CO", "CE"].map((k) => {
                    const o = l.ket_qua?.[k];
                    return (
                      <td key={k} className="py-2 pr-3">
                        {o ? (
                          <span className="inline-flex flex-wrap items-center gap-1.5">
                            <span className="tabular-nums font-bold text-ink">{o.dung}/{o.tong}</span>
                            <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${MAU_MUC[l.muc?.[k]] ?? "bg-surface text-soft"}`}>{tenMuc(l.muc?.[k])}</span>
                          </span>
                        ) : <span className="text-soft">{tr("không nộp", "non rendu", "not submitted")}</span>}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
