import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { Users, BookOpen, Inbox } from "lucide-react";
import { EmptyState, Rise } from "./parts.jsx";
import DaiDauTrang from "../../shared/DaiDauTrang.jsx";
import { THE_NEN, THE_BAM, HinhChim, OMau, ChanThe } from "../../shared/TheNoiDung.jsx";
import { tr } from "../../shared/i18n.jsx";
import { totalScore, fmtDate } from "../../shared/exercises.js";

/* Trang chủ giáo viên.

   Brief chỉ đặc tả trang chủ học sinh; bản này cố ý gọn. Mọi số đều đếm từ
   dữ liệu thật.

   ══ Ô « BÀI CẦN CHẤM » ĐÃ GỠ — 09/09/2026 ══

   Bản trước mở đầu bằng đúng một câu hỏi: "có gì cần chấm?". Từ khi
   /professeur/copies bị gỡ, giáo viên không chấm bài nữa — nên ô đó đếm một
   việc không ai làm được, và tô màu cảnh báo cho nó.

   Con số ấy KHÔNG sai: những bài đó thật sự chưa có điểm. Nhưng một ô cảnh
   báo là một lời sai bảo — nó nói "chỗ này cần bạn xử lý", và ở đây thì
   không có gì để xử lý, không có nút nào để bấm. Một con số đúng đặt ở chỗ
   gợi ra một hành động không tồn tại vẫn làm người ta mất thời gian đi tìm.

   Muốn biết bài nào chưa có điểm thì danh sách « Bài nộp gần đây » ngay bên
   dưới vẫn ghi rõ từng dòng. */

export default function TeacherDashboard({ exercises, submissions, accounts, t, onOpen }) {
  const navigate = useNavigate();
  const exById = new Map(exercises.map((ex) => [ex.id, ex]));

  const recent = [...submissions]
    .filter((s) => exById.has(s.exerciseId))
    .sort((a, b) => new Date(b.at || 0) - new Date(a.at || 0))
    .slice(0, 6);

  return (
    <div className="mx-auto max-w-6xl pb-10">
        <DaiDauTrang kieu="gv_chu" cam="chao" gon nhan={t("dash.hello")} tieuDe={t("header.teacher")}
          moTa={tr("Bài tập, học sinh và những bài vừa nộp.", "Vos exercices, vos élèves et les derniers rendus.", "Your exercises, your students and the latest submissions.")} />

        {/* Hai ô, nên `sm:grid-cols-2`: để `grid-cols-3` thì chừa một khoảng trống bên phải. */}
        <Rise delay={80} className="grid gap-4 sm:grid-cols-2">
          {[["/professeur/eleves", Users, t("nav.students"), accounts.length, "from-sky-700 to-blue-600", tr("Xem học sinh", "Voir les élèves", "View students")],
            ["/professeur/exercices", BookOpen, t("nav.exercises"), exercises.length, "from-indigo-700 to-violet-600", tr("Mở bài tập", "Ouvrir les exercices", "Open exercises")]].map(([to, Icon, nhan, so, mau, moi]) => (
            <Link key={to} to={to} className={`${THE_BAM} flex h-full flex-col p-5 no-underline`}>
              <HinhChim Icon={Icon} />
              <span className="flex items-center gap-4">
                <OMau mau={mau} Icon={Icon} />
                <span className="min-w-0">
                  <span className="block text-sm font-semibold text-soft">{nhan}</span>
                  <span className="block text-3xl font-extrabold leading-tight tabular-nums text-ink">{so}</span>
                </span>
              </span>
              <ChanThe mau={mau}>{moi}</ChanThe>
            </Link>
          ))}
        </Rise>

        <Rise delay={160} className="mt-4">
        <section className={`${THE_NEN} p-5`}>
          <h2 className="m-0 mb-2 text-base font-extrabold text-ink">{t("dash.recent_submissions")}</h2>
        {recent.length === 0 ? (
          <EmptyState
            Icon={Inbox}
            title={t("empty.no_submission")}
            body={t("dash.recent_empty_body")}
          />
        ) : (
          /* list-none và p-0 là bắt buộc: preflight bị tắt nên <ul> giữ nguyên
             chấm đầu dòng và thụt lề mặc định của trình duyệt. */
          <ul className="m-0 list-none p-0">
            {recent.map((s) => {
              const ex = exById.get(s.exerciseId);
              const { score, max, pending } = totalScore(s, ex);
              return (
                <li key={s.id} className="border-0 border-t border-solid border-line first:border-t-0">
                  <button
                    type="button"
                    onClick={() => (onOpen ? onOpen(ex) : navigate("/professeur/exercices"))}
                    className="flex w-full cursor-pointer items-center gap-3 rounded-xl border-0 bg-transparent px-2 py-3 text-left font-sans transition-colors hover:bg-surface2"
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-bold text-ink">{s.student}</span>
                      <span className="block truncate text-xs text-soft">{ex.title}</span>
                    </span>
                    {s.at && <span className="hidden shrink-0 text-xs text-soft sm:block">{fmtDate(s.at)}</span>}
                    <span
                      className={[
                        "shrink-0 rounded-full px-2.5 py-1 text-xs font-bold",
                        pending ? "bg-warn-soft text-warn" : "bg-ok-soft text-ok",
                      ].join(" ")}
                    >
                      {pending ? t("dash.awaiting") : `${score}/${max}`}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
        </section>
        </Rise>
    </div>
  );
}
