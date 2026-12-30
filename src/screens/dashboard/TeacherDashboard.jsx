import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Users, BookOpen, Inbox, FileCheck2, Lightbulb, Tags, Scale, Flag, School, BarChart3, TrendingUp, Plus, Anchor, Megaphone, TriangleAlert, ArrowRight } from "lucide-react";
import { EmptyState, Rise } from "./parts.jsx";
import DaiDauTrang from "../../shared/DaiDauTrang.jsx";
import { MAU_O, OMau, VachCho } from "../../shared/TheNoiDung.jsx";
import { THE_QT, OThongKeGon } from "../../shared/TheQuanTri.jsx";
import { tr } from "../../shared/i18n.jsx";
import { totalScore, fmtDate } from "../../shared/exercises.js";
import { docHangDoi, congCho, laNhap } from "../../shared/hangDoiQuanTri.js";

/* Trang chủ quản trị (28/12, chủ dự án): việc chờ xử lý, số liệu chung, bài nộp gần đây. Mọi số đọc thật từ máy chủ.

   Ô « Bài cần chấm » gỡ 09/09/2026 và KHÔNG quay lại đây: quản trị không chấm bài, nên hàng đợi chỉ gồm việc có
   màn để bấm vào xử lý. Bài chưa có điểm vẫn ghi ở « Bài nộp gần đây ». */

/* Một hàng đợi. `so`: undefined = đang đọc, null = không đọc được (không được nói « Sạch »), 0 = hết việc. */
function TheHangDoi({ to, Icon, mau, nhan, so, phu }) {
  const cho = so > 0;
  const [chu, lop] = cho ? [tr("Cần xử lý", "À traiter", "To do"), "bg-warn-soft text-warn"]
    : so === 0 ? [tr("✓ Sạch", "✓ À jour", "✓ Clear"), "bg-ok-soft text-ok"]
      : so === undefined ? [tr("Đang đọc…", "Lecture…", "Loading…"), "bg-surface2 text-soft"]
        : [tr("Chưa đọc được", "Indisponible", "Unavailable"), "bg-surface2 text-soft"];
  return (
    <Link to={to} className={`relative isolate flex min-w-0 items-center gap-3 rounded-2xl border border-solid bg-surface p-3.5 no-underline transition-all ${cho ? "border-warn/50 shadow-sm hover:border-primary" : "border-line opacity-80 hover:opacity-100"}`}>
      {cho && <VachCho />}
      <OMau mau={cho ? mau : MAU_O.xam} Icon={Icon} className="h-9 w-9 !rounded-xl [&>svg]:h-4 [&>svg]:w-4" />
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-bold leading-snug text-ink">{nhan}</span>
        {phu && <span className="block text-[11.5px] leading-snug text-soft">{phu}</span>}
      </span>
      <span className="flex shrink-0 flex-col items-end gap-1">
        {so != null && <span className="text-xl font-extrabold leading-none tabular-nums text-ink">{so}</span>}
        <span className={`rounded-full px-2 py-0.5 text-[11px] font-extrabold ${lop}`}>{chu}</span>
      </span>
    </Link>
  );
}

/* « 2 đơn, 1 rút tiền »: chỉ kể phần có việc. */
const ke = (...ds) => ds.filter(([n]) => n > 0).map(([n, chu]) => `${n} ${chu}`).join(", ");

/* `thu`: số dựng sẵn cho /preview.html (không gọi mạng). */
export default function TeacherDashboard({ exercises, submissions, accounts, t, onOpen, thu }) {
  const navigate = useNavigate();
  const [doc, setDoc] = useState(thu ?? null);
  useEffect(() => {
    if (thu) return undefined;
    let con = true;
    docHangDoi().then((d) => { if (con) setDoc(d); });
    return () => { con = false; };
  }, [thu]);

  const baiGiao = exercises.filter((ex) => !laNhap(ex));
  /* Kho rỗng nghĩa là chưa tải được bài nào, không phải hết nháp. */
  const soNhap = exercises.length ? exercises.length - baiGiao.length : null;
  const d = doc ?? {};
  const khi = (v) => (doc ? v : undefined);
  const { don, rut } = d.kenh ?? {};
  const doiTac = d.kenh ? don + rut : null;

  const hangDoi = [
    { to: "/admin/duyet-nhap", Icon: FileCheck2, mau: MAU_O.xanh, nhan: tr("Bài nháp chờ xuất bản", "Brouillons à publier", "Drafts to publish"), so: soNhap },
    { to: "/admin/goi-y", Icon: Lightbulb, mau: MAU_O.cam, nhan: tr("Gợi ý chờ duyệt", "Indices à valider", "Hints to review"), so: khi(d.goiY) },
    { to: "/admin/nhan-cau", Icon: Tags, mau: MAU_O.tim, nhan: tr("Bài còn nhãn câu chưa duyệt", "Exercices à étiqueter", "Exercises with tags to review"), so: khi(d.nhan ? d.nhan.bai : null),
      phu: d.nhan?.cau > 0 && tr(`${d.nhan.cau} câu còn chờ`, `${d.nhan.cau} questions en attente`, `${d.nhan.cau} questions waiting`) },
    { to: "/admin/khieu-nai-diem", Icon: Scale, mau: MAU_O.do, nhan: tr("Khiếu nại điểm AI", "Contestations de notes IA", "AI score appeals"), so: khi(congCho(d.knViet, d.knNoi)),
      phu: ke([d.knViet, tr("bài viết", "écrits", "writing")], [d.knNoi, tr("bài nói", "oraux", "speaking")]) },
    { to: `/admin/bao-loi-ngu-phap${d.loiBai > 0 && !d.loiNp ? "?tab=bai" : ""}`, Icon: Flag, mau: MAU_O.hong, nhan: tr("Báo lỗi & góp ý", "Signalements", "Reports"), so: khi(congCho(d.loiNp, d.loiBai)),
      phu: ke([d.loiNp, tr("ngữ pháp", "grammaire", "grammar")], [d.loiBai, tr("bài luyện", "exercices", "exercises")]) },
    { to: !doiTac && d.treo > 0 ? "/admin/eleves?tab=vip" : "/admin/giao-vien", Icon: School, mau: MAU_O.luc, nhan: tr("Giáo viên & thanh toán", "Professeurs et paiements", "Teachers & payments"), so: khi(congCho(doiTac, d.treo)),
      phu: ke([don, tr("đơn đăng ký", "candidatures", "applications")], [rut, tr("rút tiền", "versements", "payouts")], [d.treo, tr("thanh toán treo", "paiements bloqués", "stuck payments")]) },
  ];
  const loiTat = [
    ["/admin/examens", Plus, tr("Soạn đề thi thử", "Créer un examen blanc", "Create a mock exam")],
    ["/admin/bo-the", Plus, tr("Soạn Flashcard", "Créer des flashcards", "Create flashcards")],
    ["/admin/neo", Anchor, tr("Đặt neo đọc hiểu", "Placer les ancres de lecture", "Set reading anchors")],
    ["/admin/thong-bao", Megaphone, tr("Gửi thông báo", "Envoyer une annonce", "Send an announcement")],
  ];

  const exById = new Map(baiGiao.map((ex) => [ex.id, ex]));
  const recent = [...submissions]
    .filter((s) => exById.has(s.exerciseId))
    .sort((a, b) => new Date(b.at || 0) - new Date(a.at || 0))
    .slice(0, 6);
  const tt = d.tangTruong;
  const TIEU_DE = "m-0 mb-2.5 text-base font-extrabold text-ink";

  return (
    <div className="mx-auto max-w-6xl pb-10">
      <DaiDauTrang kieu="gv_chu" cam="chao" gon nhan={t("dash.hello")} tieuDe={t("header.teacher")}
        moTa={tr("Việc cần xử lý, tình hình chung và những bài vừa nộp.", "Ce qui vous attend, la vue d'ensemble et les derniers rendus.", "What needs you, the overall picture and the latest submissions.")} />

      {d.treo > 0 && (
        <Link to="/admin/eleves?tab=vip" className="mb-4 flex flex-wrap items-center gap-x-3 gap-y-1 rounded-2xl border border-solid border-warn/50 bg-warn-soft px-4 py-2.5 text-sm font-bold text-ink no-underline hover:border-warn">
          <TriangleAlert size={17} aria-hidden className="shrink-0 text-warn" />
          <span className="min-w-0 flex-1">{tr(`${d.treo} khoản tiền đã về nhưng chưa cấp được VIP hoặc flashcard`, `${d.treo} paiement(s) reçu(s), VIP ou flashcards non activés`, `${d.treo} payment(s) received, VIP or flashcards not granted`)}</span>
          <span className="inline-flex items-center gap-1 text-primary">{tr("Xử lý ngay", "Traiter", "Resolve")} <ArrowRight size={15} aria-hidden /></span>
        </Link>
      )}

      <Rise delay={60} as="section">
        <h2 className={TIEU_DE}>{tr("Việc chờ duyệt", "À traiter", "Waiting for you")}</h2>
        <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">{hangDoi.map((h) => <TheHangDoi key={h.nhan} {...h} />)}</div>
      </Rise>

      <Rise delay={120} as="section" className="mt-6">
        <h2 className={TIEU_DE}>{tr("Tổng quan", "Vue d'ensemble", "Overview")}</h2>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <OThongKeGon to="/admin/eleves" Icon={Users} mau={MAU_O.troi} nhan={tr("Học sinh", "Élèves", "Students")} so={accounts.length} phu={tr("Theo dõi, VIP, quyền mở bài", "Suivi, VIP, accès", "Progress, VIP, access")} />
          <OThongKeGon to="/admin/exercices" Icon={BookOpen} mau={MAU_O.xanh} nhan={tr("Bài tập đã giao", "Exercices donnés", "Assigned exercises")} so={baiGiao.length} phu={tr("Không tính bài nháp", "Hors brouillons", "Drafts not counted")} />
          <OThongKeGon to="/admin/statistiques" Icon={BarChart3} mau={MAU_O.luc} nhan={tr("Thống kê lớp", "Statistiques", "Class statistics")} phu={tr("Hoạt động, đồng bộ Sheets", "Activité, synchro Sheets", "Activity, Sheets sync")} />
          <OThongKeGon to="/admin/tang-truong" Icon={TrendingUp} mau={MAU_O.cam} nhan={tr("Tăng trưởng & VIP", "Croissance et VIP", "Growth & VIP")} so={tt?.vip}
            phu={tt ? tr(`VIP còn hạn, ${tt.hd7} học 7 ngày`, `VIP actifs, ${tt.hd7} actifs 7 j`, `active VIP, ${tt.hd7} active 7d`) : tr("Mở báo cáo", "Ouvrir le rapport", "Open report")} />
        </div>
        <nav aria-label={tr("Lối tắt", "Raccourcis", "Shortcuts")} className="mt-3 flex flex-wrap items-center gap-2 rounded-2xl border border-solid border-line bg-surface p-2.5">
          {loiTat.map(([to, Icon, chu]) => (
            <Link key={to} to={to} className="inline-flex items-center gap-1.5 rounded-full bg-primary-soft px-3.5 py-1.5 text-xs font-extrabold text-primary no-underline transition-colors hover:bg-primary hover:text-on-primary"><Icon size={14} aria-hidden /> {chu}</Link>
          ))}
        </nav>
      </Rise>

      <Rise delay={180} as="section" className={`${THE_QT} mt-6 p-4`}>
        <h2 className="m-0 mb-1.5 text-base font-extrabold text-ink">{t("dash.recent_submissions")}</h2>
        {recent.length === 0 ? (
          <EmptyState Icon={Inbox} title={t("empty.no_submission")} body={t("dash.recent_empty_body")} />
        ) : (
          <ul className="m-0 list-none p-0">
            {recent.map((s) => {
              const ex = exById.get(s.exerciseId);
              const { score, max, pending } = totalScore(s, ex);
              return (
                <li key={s.id} className="border-0 border-t border-solid border-line first:border-t-0">
                  <button type="button" onClick={() => (onOpen ? onOpen(ex) : navigate("/admin/exercices"))}
                    className="flex w-full cursor-pointer items-center gap-3 rounded-lg border-0 bg-transparent px-2.5 py-2 text-left font-sans text-xs transition-colors hover:bg-surface2 sm:text-sm">
                    <span className="min-w-0 flex-1 sm:flex sm:items-baseline sm:gap-3">
                      <span className="block truncate font-bold text-ink sm:w-44 sm:shrink-0">{s.student}</span>
                      <span className="block min-w-0 truncate text-xs text-soft">{ex.title}</span>
                    </span>
                    {s.at && <span className="hidden shrink-0 text-xs text-soft sm:block">{fmtDate(s.at)}</span>}
                    <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-bold tabular-nums ${pending ? "bg-warn-soft text-warn" : "bg-ok-soft text-ok"}`}>{pending ? t("dash.awaiting") : `${score}/${max}`}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </Rise>
    </div>
  );
}
