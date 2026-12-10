import React, { useState, useEffect, useMemo, useRef, useCallback } from "react";
import { useLocation } from "react-router-dom";
import { C, S, LEVEL_COLORS, LEVEL_PASTEL, QTYPES, VF_OPTS } from "../../shared/tokens.js";
import TongQuanBaiGiao from "./TongQuanBaiGiao.jsx";
import { load, save, del } from "../../shared/storage.js";
import { supabase } from "../../storageShim.js";
import AccountPage from "../account/AccountPage.jsx";
import { useT, tr } from "../../shared/i18n.jsx";
import { SKILLS, fmtDate, isLate, exSkills, assignedTo, totalScore } from "../../shared/exercises.js";
import { uid, norm, stripHtml, wordCount, vfOk, fillAccepted, fillOk, autoQ, ordreOk, tableauCells, tableauOk, isQuestionAnswered, getUnansweredQuestionsCount, laBanGhi } from "../../shared/questions.js";
import { BanGhiNop } from "../exam/GhiAmBaiNoi.jsx";
import { AVA_COLORS, avaColor, fmtDateFR, fmtDuration, targetedAccounts, fileNameFromUrl, formatLastSeen } from "../../shared/display.js";
import { FloatingLayer, KebabMenu, WrongExplanation } from "../../shared/ui.jsx";
import { PROFILE_FIELDS, LEVELS_PROFILE, GOALS_PROFILE, emptyProfile, calculateProfileCompletion, validateProfile } from "../../shared/profile.js";
import { OrdreChip, OrdreBlocks, TableauCompare, ConfirmSubmitModal } from "./answers.jsx";
import { DienPhieu, tomTatDangMoi } from "./dangMoi.jsx";
import ReadingPanel from "../../editor/ReadingPanel.jsx";
import RichTextEditor from "../../editor/RichTextEditor.jsx";
import { BookOpen, GraduationCap, MoreVertical, Pencil, Copy, Trash2, RotateCcw, Image as ImageIcon, X, Phone, Calendar, Target, Briefcase, ChevronLeft, TrendingUp, Clock, CheckCircle, ListChecks, Headphones, Mic } from "lucide-react";
import { BarChart, Bar, LineChart, Line, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend } from "recharts";
import PracticeHub from "../../PracticeHub.jsx";
import Taking from "./Taking.jsx";
import NeoCauHoi from "./NeoCauHoi.jsx";
import { ChuCoSticker, Leon } from "../../shared/leon.jsx";
import NutTieng from "../../shared/NutTieng.jsx";
import { lamSachHtml } from "../../shared/lamSachHtml.js";
import { phat } from "../../shared/amThanh.js";
import { choTrong } from "../../shared/choTrong.jsx";
import { motion, MotionConfig } from "framer-motion";
import { ListChecks as IcCanLam, CheckCircle2 as IcDaNop, RefreshCw as IcLamLai, MessageCircle as IcNhanXet, FileText as IcTep, ClipboardCheck as IcDaChua, ArrowRight as IcMuiTen, ExternalLink as IcMoTep, ChevronDown as IcMo } from "lucide-react";


/* ================= Student ================= */
function Student({ name, exercises, submissions, setSubmissions, accounts, setAccounts, refresh, routeView }) {
  const [taking, setTaking] = useState(null);

  /* Nhịp tim online đã chuyển lên App.jsx (useNhipTim, migration 123) — chạy
     trên mọi trang của học sinh, ghi vào profiles thay vì blob mcf-presence. */
  /* `routeView` đến từ URL; xem chú thích tương ứng trong Teacher. */
  const [tab, setTab] = useState(routeView || "todo");
  /* Mở thẳng một bài khi đến từ thông báo (16/10): state { moBai } do Bell gửi. Xoá
     state sau khi dùng để quay lại trang không tự mở lại bài. */
  const viTriTB = useLocation();
  useEffect(() => {
    const id = viTriTB.state?.moBai;
    if (!id) return;
    const ex = exercises.find((e) => e.id === id);
    if (ex) setTaking(ex);
    try { window.history.replaceState({ ...window.history.state, usr: null }, ""); } catch { /* bỏ qua */ }
  }, [viTriTB.state, exercises]);
  useEffect(() => { if (routeView) setTab(routeView); }, [routeView]);
  const [showPw, setShowPw] = useState(false);
  const t = useT();

  /* Email và trạng thái xác minh lấy từ chính phiên Supabase, không phải từ
     hồ sơ — hồ sơ do người dùng ghi, còn đây là dữ kiện của tài khoản.

     PHẢI đứng TRƯỚC `if (taking) return …` bên dưới. Ba hook này từng nằm sau
     nó: mở một bài để làm khiến component thoát sớm và bỏ qua chúng, React
     đếm được ít hook hơn lần render trước và ném lỗi #300 — cả trang bị error
     boundary nuốt mất. Mọi hook của component này phải nằm trên mốc đó. */
  const [authEmail, setAuthEmail] = useState("");
  const [emailVerified, setEmailVerified] = useState(false);
  useEffect(() => {
    let off = false;
    supabase.auth.getUser().then(({ data }) => {
      if (off || !data?.user) return;
      setAuthEmail(data.user.email || "");
      setEmailVerified(!!data.user.email_confirmed_at);
    }).catch(() => {});
    return () => { off = true; };
  }, []);

  const mine = (exId) => submissions.find((s) => s.exerciseId === exId && s.student === name);
  const mineDone = (exId) => { const s0 = mine(exId); return s0 && !s0.redo ? s0 : null; };

  /* ⚠️ MỐC HOOK — không thêm hook nào bên dưới dòng này. */
  if (taking) return <Taking ex={taking} name={name} setSubmissions={setSubmissions} done={() => { setTaking(null); refresh(); }} />;

  const visible = exercises.filter((ex) => assignedTo(ex, name));
  const todo = visible.filter((ex) => !mineDone(ex.id))
    .sort((a, b) => (a.deadline ? new Date(a.deadline) : Infinity) - (b.deadline ? new Date(b.deadline) : Infinity));
  const doneList = visible.filter((ex) => mineDone(ex.id));
  const gradedList = doneList.filter((ex) => mine(ex.id).graded || !ex.questions.some((q) => q.type === "open"));

  const myScores = visible.map((ex, i) => {
    const s = mineDone(ex.id); if (!s) return null;
    const t = totalScore(s, ex); if (!t.max) return null;
    return { name: `Ex.${i + 1}`, full: ex.title, pct: Math.round((t.score / t.max) * 100), at: s.at };
  }).filter(Boolean).sort((a, b) => a.at - b.at);

  const radar = SKILLS.map((skill) => {
    const pcts = [];
    visible.filter((e) => exSkills(e).includes(skill)).forEach((ex) => {
      const s = mineDone(ex.id); if (!s) return;
      const t = totalScore(s, ex); if (t.max) pcts.push((t.score / t.max) * 100);
    });
    return { skill, moi: pcts.length ? Math.round(pcts.reduce((a, b) => a + b, 0) / pcts.length) : 0 };
  });

  const stamps = visible.filter((ex) => {
    const s = mineDone(ex.id); if (!s) return false;
    const t = totalScore(s, ex); return t.max && t.score / t.max >= 0.8;
  }).length;
  const JOURNEY = [
    { need: 1, icon: "🥐", label: "La boulangerie" }, { need: 3, icon: "🚉", label: "Gare de Lyon" },
    { need: 5, icon: "🖼️", label: "Le Louvre" }, { need: 8, icon: "🗼", label: "Tour Eiffel" },
    { need: 12, icon: "✈️", label: "Départ pour Paris !" },
  ];

  /* Đổi mật khẩu qua Supabase Auth.

     Trước đây hàm này so sánh với `acc.code` rồi ghi mật khẩu mới dạng thô vào
     kv_store — bảng mà trình duyệt đọc được bằng anon key. Từ khi đăng nhập
     chuyển sang Supabase, nó còn ghi vào chỗ chẳng ai đọc: học sinh đổi mật
     khẩu, thấy báo thành công, rồi lần sau vẫn phải đăng nhập bằng mật khẩu cũ.

     Mật khẩu cũ được kiểm bằng một lần signInWithPassword. updateUser không
     đòi điều đó — có phiên là đổi được — nhưng nếu ai đó ngồi vào máy đang mở
     sẵn, chỉ mỗi bước này chặn họ chiếm tài khoản. */
  const onLogout = async () => {
    try { await supabase.auth.signOut(); } catch {}
    window.location.replace("/login");
  };

  const changePw = async (oldPw, newPw, setMsg) => {
    if (newPw.trim().length < 8) { setMsg("Le nouveau mot de passe doit faire au moins 8 caractères."); return; }

    const { data: sess } = await supabase.auth.getUser();
    const emailOf = sess?.user?.email;
    if (!emailOf) { setMsg(tr("Phiên đăng nhập hết hạn. Hãy đăng nhập lại.", "Session expirée. Reconnectez-vous.", "Session expired. Please sign in again.")); return; }

    const { error: badOld } = await supabase.auth.signInWithPassword({ email: emailOf, password: oldPw });
    if (badOld) { setMsg("Ancien mot de passe incorrect."); return; }

    const { error } = await supabase.auth.updateUser({ password: newPw.trim() });
    setMsg(error ? `Échec : ${error.message}` : "✅ Mot de passe modifié !");
  };

  /* Thẻ bài (làm lại 09/10): ô kỹ năng màu, chip thông tin, chip hạn nộp
     theo mức gấp, điểm dạng huy hiệu, nút bắt đầu nổi khối. */
  const MAU_KN = { "Grammaire": "from-blue-500 to-indigo-600", "Vocabulaire": "from-amber-400 to-orange-500", "Compréhension de l'oral": "from-sky-500 to-blue-600",
    "Compréhension des écrits": "from-emerald-500 to-teal-600", "Production écrite": "from-rose-500 to-pink-600", "Production orale": "from-fuchsia-500 to-purple-600",
    "Traduction": "from-cyan-500 to-sky-600", "Communication": "from-violet-500 to-purple-600" };
  const ICON_KN = { "Compréhension de l'oral": Headphones, "Compréhension des écrits": BookOpen, "Production écrite": Pencil, "Production orale": Mic, "Vocabulaire": BookOpen };
  const Card = ({ ex, i = 0 }) => {
    const subRaw = mine(ex.id);
    const redo = subRaw?.redo;
    const sub = redo ? null : subRaw;
    const late = isLate(ex);
    const t = sub && totalScore(sub, ex);
    const kn = exSkills(ex)[0];
    const IconKN = ICON_KN[kn] ?? GraduationCap;
    const conNgay = ex.deadline ? Math.ceil((new Date(ex.deadline).getTime() - Date.now()) / 86400000) : null;
    const tl = t && t.max ? t.score / t.max : 0;
    return (
      <div className={`mcf-cau-vao group relative overflow-hidden rounded-3xl border border-solid bg-surface p-5 shadow-sm transition-[transform,box-shadow,border-color] duration-300 ease-out hover:-translate-y-1 hover:shadow-[0_18px_40px_rgba(0,0,0,0.1)] motion-reduce:transition-none motion-reduce:hover:translate-y-0 ${!sub && late ? "border-danger/40" : !sub && conNgay != null && conNgay <= 2 ? "border-warn/50" : "border-line"}`}
        style={{ animationDelay: `${Math.min(i, 8) * 60}ms` }}>
        {/* 16/11: vạch màu kỹ năng chạy ra khi rê chuột, cùng kiểu với thẻ ở sảnh Trò chơi. */}
        <span aria-hidden className={`absolute inset-x-0 top-0 h-1.5 origin-left scale-x-0 bg-gradient-to-r ${MAU_KN[kn] ?? "from-blue-500 to-indigo-600"} transition-transform duration-300 ease-out group-hover:scale-x-100 motion-reduce:transition-none`} />
        <div className="flex flex-wrap items-center gap-4">
          <span className={`grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-gradient-to-br ${MAU_KN[kn] ?? "from-blue-500 to-indigo-600"} text-white shadow-md transition-transform duration-300 ease-out group-hover:-rotate-6 group-hover:scale-110 motion-reduce:transition-none motion-reduce:group-hover:transform-none`}>
            <IconKN size={24} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="m-0 text-base font-extrabold leading-snug text-ink">{ex.title}</p>
            <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[11px] font-bold">
              <span style={S.badge(ex.level)}>{ex.level}</span>
              <span className="rounded-full bg-primary-soft px-2 py-0.5 text-primary">{exSkills(ex).join(" · ")}</span>
              <span className="rounded-full bg-surface2 px-2 py-0.5 text-soft">{ex.questions.length} {tr("câu", "question(s)", "question(s)")}</span>
              {ex.audioUrl && <span className="inline-flex items-center gap-1 rounded-full bg-surface2 px-2 py-0.5 text-soft"><Headphones size={11} />{tr("Nghe", "Audio", "Audio")}</span>}
              {ex.timeLimit && <span className="inline-flex items-center gap-1 rounded-full bg-surface2 px-2 py-0.5 text-soft"><Clock size={11} />{ex.timeLimit} {tr("phút", "min", "min")}</span>}
              {ex.deadline && !sub && (
                <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 ${late ? "bg-danger text-white" : conNgay <= 2 ? "bg-warn-soft text-warn" : "bg-surface2 text-soft"}`}>
                  {(late || conNgay <= 2) && <span aria-hidden className="h-1.5 w-1.5 animate-pulse rounded-full bg-current motion-reduce:animate-none" />}
                  <Calendar size={11} />
                  {late ? tr("Quá hạn, nộp sẽ tính muộn", "En retard", "Overdue")
                    : conNgay <= 0 ? tr("Hạn hôm nay", "À rendre aujourd'hui", "Due today")
                      : tr(`Hạn ${fmtDate(ex.deadline)} · còn ${conNgay} ngày`, `Avant le ${fmtDate(ex.deadline)} · ${conNgay} j`, `Due ${fmtDate(ex.deadline)} · ${conNgay} d left`)}
                </span>
              )}
            </div>
          </div>
          {sub ? (
            <span className={`inline-flex shrink-0 items-center gap-2 rounded-2xl px-4 py-2 font-extrabold tabular-nums ${t.pending ? "bg-warn-soft text-warn" : tl >= 0.8 ? "bg-ok-soft text-ok" : tl >= 0.5 ? "bg-primary-soft text-primary" : "bg-danger-soft text-danger"}`}>
              {t.pending ? <Clock size={16} /> : <CheckCircle size={16} />}
              <span className="text-lg">{t.score}<span className="text-xs opacity-70">/{t.max}</span></span>
              {t.pending && <span className="text-[11px] font-bold">{tr("chờ chấm", "en attente", "pending")}</span>}
              {sub.late && <span className="rounded-full bg-surface px-1.5 text-[10px] font-bold text-soft">{tr("muộn", "en retard", "late")}</span>}
            </span>
          ) : (
            <button type="button" onClick={() => { phat("batDau"); setTaking(ex); }}
              className="inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-2xl border-0 border-b-4 border-solid border-blue-800 bg-gradient-to-r from-primary to-indigo-600 px-5 py-2.5 font-sans text-sm font-extrabold text-white shadow-[0_10px_22px_rgba(37,99,235,0.3)] transition-transform hover:-translate-y-0.5 active:translate-y-0.5 active:border-b-0">
              {redo ? tr("Làm lại", "Refaire", "Redo") : tr("Bắt đầu", "Commencer", "Start")}
              <IcMuiTen size={16} className="transition-transform duration-300 group-hover:translate-x-1" />
            </button>
          )}
        </div>
        {redo && (
          <div className="mt-3 flex items-start gap-3 rounded-2xl bg-warn-soft px-4 py-3 text-sm">
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-surface text-warn"><IcLamLai size={16} /></span>
            <div className="min-w-0">
              <p className="m-0 font-extrabold text-warn">{tr("Giáo viên yêu cầu bạn làm lại bài này.", "Le professeur te demande de refaire cet exercice.", "Your teacher asks you to redo this exercise.")}</p>
              {subRaw.redoNote && <p className="m-0 mt-0.5 text-ink">{subRaw.redoNote}</p>}
            </div>
          </div>
        )}
        {sub?.comment && (
          <div className="mt-3 flex items-start gap-3 rounded-2xl bg-surface2 px-4 py-3 text-sm">
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-primary-soft text-primary"><IcNhanXet size={16} /></span>
            <div className="min-w-0">
              <p className="m-0 text-[11px] font-extrabold uppercase tracking-wide text-soft">{tr("Nhận xét của giáo viên", "Commentaire du professeur", "Teacher's comment")}</p>
              <div className="mt-0.5 text-ink"><ChuCoSticker text={sub.comment} /></div>
            </div>
          </div>
        )}
        {sub?.feedbackUrl && (
          <div className="mt-3 flex flex-wrap items-center gap-3 rounded-2xl bg-primary-soft px-4 py-3">
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-surface text-primary"><IcTep size={16} /></span>
            <div className="min-w-[140px] flex-1">
              <p className="m-0 text-[11px] font-extrabold uppercase tracking-wide text-primary">{tr("Bài chữa của giáo viên", "Correction du professeur", "Teacher's correction")}</p>
              <p className="m-0 break-all text-sm font-semibold text-ink">{fileNameFromUrl(sub.feedbackUrl)}</p>
            </div>
            <a href={sub.feedbackUrl} target="_blank" rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-sm font-extrabold text-on-primary no-underline transition-transform hover:-translate-y-0.5">
              {tr("Xem file", "Voir le fichier", "Open file")} <IcMoTep size={14} />
            </a>
          </div>
        )}
        {sub?.graded && ex.questions.some((q) => q.type === "open" || q.type === "vf" || q.type === "tableau" || q.type === "ordre" || q.type === "fill" || q.type === "conj" || q.type === "qcm" || q.type === "apparier" || q.type === "formulaire") && (
          <details className="group/chua mt-3 text-[13.5px]">
            <summary className="inline-flex cursor-pointer list-none items-center gap-2 rounded-xl bg-surface2 px-3.5 py-2 text-sm font-extrabold text-primary transition-colors hover:bg-primary-soft [&::-webkit-details-marker]:hidden">
              <IcDaChua size={16} /> {tr("Xem bài đã chữa", "Voir ma copie corrigée", "See my corrected work")}
              <IcMo size={15} className="transition-transform duration-200 group-open/chua:rotate-180" />
            </summary>
            <div style={{ marginTop: 10, display: "grid", gap: 12 }}>
              {ex.questions.map((q, i) => {
                const a = (sub.answers || {})[q.id];
                if (q.type === "open") return (
                  <div key={q.id} style={{ background: "var(--mcf-surface2)", borderRadius: 14, padding: "12px 15px", border: `1px solid ${C.line}` }}>
                    <div style={{ fontWeight: 700, marginBottom: 6 }}>{i + 1}. {choTrong(q.prompt)}</div>
                    <div style={{ fontSize: 12, color: C.soft, fontWeight: 700, marginBottom: 4 }}>MA RÉPONSE</div>
                    {laBanGhi(a) ? <BanGhiNop a={a} /> : <div style={{ lineHeight: 1.7 }} dangerouslySetInnerHTML={{ __html: lamSachHtml(a) || "—" }} />}
                    {q.model && (
                      <div style={{ marginTop: 10, background: C.okSoft, border: `1.5px solid ${C.ok}55`, borderRadius: 12, padding: "10px 14px" }}>
                        💡 <strong>{tr("Đáp án gợi ý:", "Réponse suggérée :", "Suggested answer:")}</strong>
                        <div style={{ marginTop: 4, fontStyle: "italic", lineHeight: 1.7 }}>{q.model}</div>
                      </div>
                    )}
                  </div>
                );
                if (q.type === "vf") {
                  /* `vfOk` phải đọc `q.answer`, mà từ migration 022 trình duyệt
                     của học sinh không có `answer_key`. Nên `good` luôn ra
                     false và dòng dưới in « Bonne réponse : undefined ».
                     Biết-đáp-án và không-biết là hai trạng thái khác nhau, và
                     màn này nằm ở phía KHÔNG biết: không tô màu một kết luận
                     mình không có, không in một đáp án không tồn tại. Chỗ chỉ
                     ra câu trả lời ở màn này là NEO trong ngữ liệu — cùng lý
                     do nhánh qcm ở đây cũng không hiện « đáp án đúng là B ». */
                  const biet = q.answer !== undefined;
                  const good = biet ? vfOk(q, a) : null;
                  return (
                    <div key={q.id} style={{ background: "var(--mcf-surface2)", borderRadius: 14, padding: "12px 15px", border: `1px solid ${C.line}` }}>
                      <div style={{ fontWeight: 700, marginBottom: 6 }}>{i + 1}. {choTrong(q.prompt)}</div>
                      {tr("Lựa chọn của tôi:", "Mon choix :", "My choice:")} <strong style={{ color: good === null ? C.ink : good ? C.ok : C.danger }}>{a?.choice != null ? VF_OPTS[a.choice] : "—"}</strong>
                      {good === false && <span> {tr("· Đáp án đúng:", "· Bonne réponse :", "· Correct answer:")} <strong>{VF_OPTS[q.answer]}</strong></span>}
                      {a?.just && <div style={{ fontStyle: "italic", marginTop: 4 }}>{tr("Căn cứ của tôi: «", "Ma justification : «", "My justification: «")} {a.just} »</div>}
                      {q.answer !== 2 && q.justification && (
                        <div style={{ marginTop: 8, background: C.okSoft, border: `1.5px solid ${C.ok}55`, borderRadius: 12, padding: "10px 14px" }}>
                          💡 <strong>{tr("Căn cứ đúng:", "Justification attendue :", "Expected justification:")}</strong> <em>{q.justification}</em>
                        </div>
                      )}
                    </div>
                  );
                }
                /* ── TRẮC NGHIỆM ──
                   Nhánh này trước đây KHÔNG tồn tại: bài đọc hiểu toàn trắc
                   nghiệm mở "copie corrigée" ra là một danh sách rỗng, đúng
                   loại bài mà việc chữa quan trọng nhất.

                   KHÔNG hiện "đáp án đúng là B": `answer_key` không cấp SELECT
                   cho học sinh (022), nên phía này không có con số đó và bịa
                   ra một cái là sai. Thay vào đó là NEO — nó chỉ ra chỗ chứa
                   câu trả lời trong bài, dạy được nhiều hơn một chữ cái, và
                   không lộ đáp án của câu chưa làm. */
                if (q.type === "qcm") {
                  const chon = typeof a === "number" ? a : (a?.choice ?? null);
                  return (
                    <div key={q.id} style={{ background: "var(--mcf-surface2)", borderRadius: 14, padding: "12px 15px", border: `1px solid ${C.line}` }}>
                      <div style={{ fontWeight: 700, marginBottom: 6 }}>{i + 1}. {choTrong(q.prompt)}</div>
                      <div>{tr("Lựa chọn của tôi:", "Mon choix :", "My choice:")} <strong>{chon != null ? (q.options?.[chon] ?? "—") : "—"}</strong></div>
                      <NeoCauHoi exerciseId={ex.id} questionId={q.id}
                        vanBan={ex.readingText} chonSai={chon} />
                    </div>
                  );
                }
                if (q.type === "tableau") return (
                  <div key={q.id} style={{ background: "var(--mcf-surface2)", borderRadius: 14, padding: "12px 15px", border: `1px solid ${C.line}` }}>
                    <div style={{ fontWeight: 700, marginBottom: 8 }}>{i + 1}. {choTrong(q.prompt)}</div>
                    <TableauCompare q={q} value={a || {}} readOnly correction />
                  </div>
                );
                if (q.type === "fill" || q.type === "conj") {
                  const good = fillOk(q, a);
                  return (
                    <div key={q.id} style={{ background: "var(--mcf-surface2)", borderRadius: 14, padding: "12px 15px", border: `1px solid ${C.line}` }}>
                      <div style={{ fontWeight: 700, marginBottom: 6 }}>{i + 1}. {choTrong(q.prompt)}</div>
                      <div>{tr("Câu trả lời của tôi:", "Ma réponse :", "My answer:")} <strong style={{ color: good ? C.ok : C.danger }}>{a || "—"}</strong></div>
                      <div style={{ marginTop: 6, background: C.okSoft, border: `1.5px solid ${C.ok}55`, borderRadius: 12, padding: "8px 12px", fontSize: 13.5 }}>
                        💡 <strong style={{ color: C.ok }}>{tr("Đáp án đúng:", "Réponse attendue :", "Expected answer:")}</strong> {String(fillAccepted(q)).split("|").join(" / ")}
                      </div>
                      {/* Lời giải thích chỉ hiện khi sai — đó là lúc nó có việc
                          để làm. Người trả lời đúng không cần đọc lại lý do. */}
                      <WrongExplanation show={!good} explanation={q.explanation || q.explication || ex?.explications} />
                      {/* Chỉ neo khi SAI: người trả lời đúng không cần ai chỉ
                          lại chỗ chứa đáp án. */}
                      {!good && <NeoCauHoi exerciseId={ex.id} questionId={q.id}
                        vanBan={ex.readingText} chonSai={null} />}
                    </div>
                  );
                }
                if (q.type === "ordre") return (
                  <div key={q.id} style={{ background: "var(--mcf-surface2)", borderRadius: 14, padding: "12px 15px", border: `1px solid ${C.line}` }}>
                    <div style={{ fontWeight: 700, marginBottom: 8 }}>{i + 1}. {choTrong(q.prompt)}</div>
                    <OrdreBlocks q={q} value={a || []} readOnly correction />
                  </div>
                );
                /* Ghép cặp: học sinh không có đáp án (022) nên chỉ in lại lựa
                   chọn của mình, không tô đúng/sai — cùng lý do nhánh qcm. */
                if (q.type === "apparier" || q.type === "formulaire") return (
                  <div key={q.id} style={{ background: "var(--mcf-surface2)", borderRadius: 14, padding: "12px 15px", border: `1px solid ${C.line}` }}>
                    <div style={{ fontWeight: 700, marginBottom: 8 }}>{i + 1}. {choTrong(q.prompt)}</div>
                    {q.type === "formulaire" ? <DienPhieu q={q} value={a || {}} readOnly />
                      : <div>{tr("Lựa chọn của tôi:", "Mon choix :", "My choice:")} <strong>{tomTatDangMoi(q, a)}</strong></div>}
                  </div>
                );
                return null;
              })}
            </div>
          </details>
        )}
        {sub && Object.values(sub.qComments || {}).some(Boolean) && (
          <details style={{ marginTop: 8, fontSize: 13 }}>
            <summary style={{ cursor: "pointer", color: C.primary, fontWeight: 600 }}>{tr("Xem nhận xét từng câu", "Voir les remarques question par question", "See comments question by question")}</summary>
            <div style={{ marginTop: 8, display: "grid", gap: 6 }}>
              {ex.questions.map((q, i) => sub.qComments?.[q.id] ? (
                <div key={q.id} style={{ background: "var(--mcf-surface2)", borderRadius: 8, padding: "8px 12px", border: `1px solid ${C.line}` }}>
                  <strong>Q{i + 1} :</strong> {sub.qComments[q.id]}
                </div>
              ) : null)}
            </div>
          </details>
        )}
      </div>
    );
  };

  return (
    <div>
      {/* Hàng tab ngang đã bỏ: nhãn của nó trùng khít với thanh bên, và mỗi
          tab đều đã có route riêng nên không mất lối vào nào. Nút làm mới vốn
          nằm trong prop `trailing` của cụm tab đó, nên được tách ra đây. */}
      {/* Nút « Làm mới » gỡ 08/10 theo chủ dự án: dữ liệu tự nạp khi vào trang. */}

      {(tab === "todo" || tab === "done") && (
        /* 09/11 (chủ dự án: « làm lại cho gọn »): khối đầu thấp hơn, Léon nhỏ lại, dải số liệu nằm luôn
           trong khối này thay cho hàng bốn thẻ lớn bên dưới. */
        <header className="mcf-cau-vao relative mb-4 overflow-hidden rounded-3xl bg-gradient-to-br from-blue-600 via-primary to-indigo-600 p-5 text-white shadow-[0_16px_40px_rgba(37,99,235,0.25)]">
          <span aria-hidden className="absolute -right-12 -top-12 h-48 w-48 rounded-full bg-white/10" />
          <span aria-hidden className="absolute -bottom-20 left-1/3 h-44 w-44 rounded-full bg-sky-300/20 blur-2xl" />
          <div className="relative flex items-center gap-4">
            <Leon cam={todo.length ? "lam-viec" : "yeah"} size={64} className="shrink-0 drop-shadow-[0_8px_14px_rgba(0,0,0,0.25)]" />
            <div className="min-w-0 flex-1">
              <h1 className="m-0 text-2xl font-extrabold tracking-tight">{t("nav.assigned")}</h1>
              <p className="m-0 mt-1 text-sm text-white/85">
                {todo.length
                  ? tr(`Bạn còn ${todo.length} bài cần làm. Allez, courage !`, `Il te reste ${todo.length} devoir(s). Allez, courage !`, `You have ${todo.length} assignment(s) left. Allez, courage!`)
                  : tr("Xong hết bài được giao rồi. C'est super !", "Tous les devoirs sont faits. C'est super !", "All assignments done. C'est super!")}
              </p>
            </div>
            <NutTieng className="border-white/30 bg-white/15 text-white hover:border-white hover:text-white" />
          </div>
          <TongQuanBaiGiao exercises={exercises} submissions={submissions} name={name} t={t} />
        </header>
      )}
      {/* « Bài tập được giao » (08/10): Cần làm + Đã nộp là hai tab của một mục. */}
      {(tab === "todo" || tab === "done") && (
        <MotionConfig reducedMotion="user">
          <div role="tablist" aria-label={t("nav.assigned")} className="mb-4 grid grid-cols-2 gap-2 rounded-3xl border border-solid border-line bg-surface p-2 shadow-sm">
            {[["todo", t("nav.todo"), todo.length, IcCanLam, "from-blue-600 to-indigo-600", "bg-primary-soft text-primary"],
              ["done", t("nav.done"), doneList.length, IcDaNop, "from-emerald-500 to-teal-600", "bg-ok-soft text-ok"]].map(([k, nhan, n, Icon, mau, nen]) => {
              const chon = tab === k;
              return (
                <motion.button key={k} type="button" role="tab" aria-selected={chon} onClick={() => { if (!chon) phat("tiep"); setTab(k); }} whileTap={{ scale: 0.97 }}
                  className={`relative flex cursor-pointer items-center gap-3 overflow-hidden rounded-2xl border-0 bg-transparent px-3 py-2.5 text-left font-sans transition-colors sm:px-4 ${chon ? "text-white" : "text-ink hover:bg-surface2"}`}>
                  {chon && (
                    <motion.span layoutId="bai-giao-tab" transition={{ type: "spring", stiffness: 420, damping: 34 }} aria-hidden className={`absolute inset-0 rounded-2xl bg-gradient-to-br ${mau} shadow-md`}>
                      <span className="absolute -right-6 -top-8 h-24 w-24 rounded-full bg-white/15" />
                    </motion.span>
                  )}
                  <motion.span key={chon ? "chon" : "khong"} initial={chon ? { scale: 0.6, rotate: -15 } : false} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 500, damping: 14 }}
                    className={`relative grid h-10 w-10 shrink-0 place-items-center rounded-xl ${chon ? "bg-white/25 text-white" : nen}`}><Icon size={20} /></motion.span>
                  <span className="relative min-w-0 flex-1 truncate text-[15px] font-extrabold">{nhan}</span>
                  <span className={`relative grid h-7 min-w-7 place-items-center rounded-full px-2 text-xs font-extrabold tabular-nums ${chon ? "bg-white/25 text-white" : "bg-surface2 text-soft"}`}>{n}</span>
                </motion.button>
              );
            })}
          </div>
        </MotionConfig>
      )}
      {tab === "todo" && (
        todo.length === 0
          ? <div className="flex w-full items-center gap-4 rounded-3xl border border-solid border-line bg-surface px-5 py-4">
              <Leon cam="yeah" size={64} className="mcf-nay shrink-0" />
              <div className="min-w-0">
                <p className="m-0 text-base font-extrabold text-ink">{t("todo.empty_title")}</p>
                <p className="m-0 mt-0.5 text-sm text-soft">{t("todo.empty_body")}</p>
              </div>
            </div>
          : (() => {
              /* 16/11: chia theo mức gấp để thấy ngay bài nào phải làm trước. Chỉ một nhóm thì không hiện tiêu đề. */
              const conNgayCua = (ex) => (ex.deadline ? Math.ceil((new Date(ex.deadline).getTime() - Date.now()) / 86400000) : null);
              const nhom = [
                [tr("Quá hạn", "En retard", "Overdue"), "bg-danger", todo.filter((ex) => isLate(ex))],
                [tr("Sắp đến hạn", "À rendre bientôt", "Due soon"), "bg-warn", todo.filter((ex) => !isLate(ex) && conNgayCua(ex) != null && conNgayCua(ex) <= 2)],
                [tr("Chưa gấp", "Plus tard", "Later"), "bg-primary", todo.filter((ex) => !isLate(ex) && !(conNgayCua(ex) != null && conNgayCua(ex) <= 2))],
              ].filter((g) => g[2].length);
              let stt = 0;
              return (
                <div className="grid gap-6">
                  {nhom.map(([ten, cham, ds]) => (
                    <section key={ten} className="grid gap-3.5">
                      {nhom.length > 1 && <h2 className="m-0 flex items-center gap-2 text-sm font-extrabold text-ink"><span aria-hidden className={`h-2.5 w-2.5 rounded-full ${cham}`} />{ten}</h2>}
                      {ds.map((ex) => <Card key={ex.id} ex={ex} i={stt++} />)}
                    </section>
                  ))}
                </div>
              );
            })()
      )}
      {tab === "done" && (
        doneList.length === 0
          ? <div className="flex items-center gap-4 rounded-3xl border border-solid border-line bg-surface px-5 py-4 text-sm text-soft"><Leon cam="buon-ngu" size={64} className="shrink-0" />{t("empty.no_submission")}</div>
          : <div className="grid gap-3.5">{doneList.map((ex, i) => <Card key={ex.id} ex={ex} i={i} />)}</div>
      )}

      {tab === "progress" && (
        <div style={{ display: "grid", gap: 16 }}>
          <div className="mcf-card" style={{ ...S.card }}>
            <div style={S.label}>{tr("🗺️ Hành trình tới Paris:", "🗺️ Mon voyage vers Paris —", "🗺️ My journey to Paris:")} {stamps} timbre(s) collecté(s)</div>
            <div style={{ fontSize: 12.5, color: C.soft, margin: "6px 0 14px" }}>{tr("Đạt từ 80% ở một bài để nhận một con tem!", "Obtiens 80 % ou plus à un exercice pour gagner un timbre !", "Score 80% or more on an exercise to earn a stamp!")}</div>
            <div style={{ display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap" }}>
              {JOURNEY.map((m, i) => {
                const got = stamps >= m.need;
                return (
                  <React.Fragment key={m.need}>
                    {i > 0 && <div style={{ flex: 1, minWidth: 18, height: 3, borderRadius: 2, background: got ? C.ok : C.line }} />}
                    <div style={{ textAlign: "center", opacity: got ? 1 : 0.45 }}>
                      <div style={{ fontSize: 26, filter: got ? "none" : "grayscale(1)" }}>{m.icon}</div>
                      <div style={{ fontSize: 10.5, fontWeight: 700, color: got ? C.ink : C.soft }}>{m.label}</div>
                      <div style={{ fontSize: 10, color: C.soft }}>{m.need} 🏵️</div>
                    </div>
                  </React.Fragment>
                );
              })}
            </div>
          </div>

          <div className="mcf-card" style={{ ...S.card }}>
            <div style={S.label}>{tr("Điểm của tôi theo thời gian", "Mes notes au fil du temps", "My scores over time")}</div>
            {myScores.length === 0 ? <p style={{ color: C.soft, fontSize: 14 }}>{tr("Nộp bài đầu tiên để xem biểu đồ của bạn!", "Rends ta première copie pour voir ta courbe !", "Submit your first work to see your chart!")}</p> : (
              <div style={{ width: "100%", height: 240, marginTop: 10 }}>
                <ResponsiveContainer>
                  <LineChart data={myScores}>
                    <CartesianGrid strokeDasharray="3 3" stroke={C.line} />
                    <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                    <Tooltip formatter={(v) => v + " %"} labelFormatter={(l, p) => p?.[0]?.payload?.full || l} />
                    <Line type="monotone" dataKey="pct" name="Note (%)" stroke={C.primary} strokeWidth={2.5} dot={{ r: 4 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>

          <div className="mcf-card" style={{ ...S.card }}>
            <div style={S.label}>{tr("Điểm mạnh theo kỹ năng", "Mes points forts par compétence", "My strengths by skill")}</div>
            <div style={{ width: "100%", height: 260 }}>
              <ResponsiveContainer>
                <RadarChart data={radar}>
                  <PolarGrid stroke={C.line} />
                  <PolarAngleAxis dataKey="skill" tick={{ fontSize: 12 }} />
                  <PolarRadiusAxis domain={[0, 100]} tick={{ fontSize: 10 }} />
                  <Radar name="Moi" dataKey="moi" stroke={C.primary} fill={C.primary} fillOpacity={0.35} />
                  <Tooltip formatter={(v) => v + " %"} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {tab === "practice" && <PracticeHub role="eleve" name={name} />}
      {/* Trang Mon Compte thay cho hai khối rời trước đây. ProfileForm và
          PasswordForm cũ giờ nằm bên trong nó, dưới hai tab. */}
      {tab === "settings" && (
        <AccountPage
          name={name}
          role="eleve"
          email={authEmail}
          emailVerified={emailVerified}
          onLogout={onLogout}
          changePw={changePw}
        />
      )}
    </div>
  );
}

/* ProfileForm ĐÃ GỠ (migration 049).
 *
 * Nó là biểu mẫu hồ sơ CŨ, chỉ còn được export chứ không màn hình nào dựng —
 * trang « Mon Compte » (AccountPage.jsx) thay nó từ lâu. Gỡ chứ không chuyển
 * sang bảng, vì nó đọc/ghi blob `s:mcf-profiles` mà 052 thu quyền ghi của học
 * sinh: giữ lại thì nó thành một biểu mẫu bấm Lưu không báo lỗi và không lưu
 * được gì — `save()` bọc trong try/catch và trả `false` mà không ai đọc.
 *
 * Mã chết trông vô hại cho tới khi có người dựng lại nó. */

function PasswordForm({ changePw }) {
  const [oldPw, setOldPw] = useState("");
  const [newPw, setNewPw] = useState("");
  const [msg, setMsg] = useState("");
  return (
    <div className="mcf-card" style={{ ...S.card, maxWidth: 420 }}>
      <div style={S.label}>Changer mon mot de passe</div>
      <input style={{ ...S.input, margin: "10px 0" }} type="password" placeholder="Ancien mot de passe" value={oldPw} onChange={(e) => setOldPw(e.target.value)} />
      <input style={{ ...S.input, marginBottom: 12 }} type="password" placeholder="Nouveau mot de passe (min. 4)" value={newPw} onChange={(e) => setNewPw(e.target.value)} />
      <button style={S.btn(true)} onClick={() => changePw(oldPw, newPw, setMsg)}>{tr("Lưu", "Enregistrer", "Save")}</button>
      {msg && <p style={{ fontSize: 13, marginTop: 10, color: msg.startsWith("✅") ? C.ok : C.danger }}>{msg}</p>}
    </div>
  );
}

export { Student, PasswordForm };
export default Student;
