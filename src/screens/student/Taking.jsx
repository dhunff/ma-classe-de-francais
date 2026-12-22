import React, { useState, useEffect, useMemo, useRef, useCallback } from "react";
import { C, S, LEVEL_COLORS, LEVEL_PASTEL, QTYPES, VF_OPTS } from "../../shared/tokens.js";
import { load, save, del } from "../../shared/storage.js";
import { loadSubmissions, saveSubmission } from "../../shared/submissions.js";
import { useT, tr } from "../../shared/i18n.jsx";
import { SKILLS, fmtDate, isLate, exSkills, assignedTo, totalScore } from "../../shared/exercises.js";
import { cauKieuSo, uid, norm, stripHtml, wordCount, vfOk, fillAccepted, fillOk, autoQ, ordreOk, tableauCells, tableauOk, diemCau, isQuestionAnswered, getUnansweredQuestionsCount, laBanGhi } from "../../shared/questions.js";
import { daBatDauLam } from "../../shared/dangLamDo.js";
import GhiAmBaiNoi from "../exam/GhiAmBaiNoi.jsx";
import GoiYNoi from "../practice/GoiYNoi.jsx";
import DoiDapGiamKhao from "../practice/DoiDapGiamKhao.jsx";
import { kieuCuaBai } from "../../../supabase/functions/_shared/giamKhao.js";
import { AVA_COLORS, avaColor, fmtDateFR, fmtDuration, targetedAccounts, fileNameFromUrl, formatLastSeen } from "../../shared/display.js";
import { FloatingLayer, KebabMenu } from "../../shared/ui.jsx";
import { PROFILE_FIELDS, LEVELS_PROFILE, GOALS_PROFILE, emptyProfile, calculateProfileCompletion, validateProfile } from "../../shared/profile.js";
import { OrdreChip, OrdreBlocks, TableauCompare, ConfirmSubmitModal } from "./answers.jsx";
import { GhepCap, DienPhieu, AnhLuaChon } from "./dangMoi.jsx";
import KhungViet from "../practice/KhungViet.jsx";
import ManDoc, { DeBaiViet } from "../practice/ManDoc.jsx";
import AudioBar from "../practice/AudioBar.jsx";
import RichTextEditor from "../../editor/RichTextEditor.jsx";
import { BookOpen, GraduationCap, MoreVertical, Pencil, Copy, Trash2, RotateCcw, Image as ImageIcon, X, Phone, Calendar, Target, Briefcase, ChevronLeft, TrendingUp, Clock, CheckCircle, Volume2 } from "lucide-react";
import { BarChart, Bar, LineChart, Line, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend } from "recharts";
import { leonChucMung } from "../../shared/leon.jsx";
import { choTrong } from "../../shared/choTrong.jsx";
import OTraLoi from "../practice/OTraLoi.jsx";


/* ================= Taking (with auto-save) ================= */
/* ============ ORDONNANCEMENT — Duolingo-style word ordering (dnd-kit) ============ */

function Taking({ ex, name, setSubmissions, done, apiGiamKhao = null }) {
  const draftKey = `mcf-draft-${ex.id}-${name}`;
  const startKey = `mcf-start-${ex.id}-${name}`;
  const [answers, setAnswers] = useState({});
  const [saving, setSaving] = useState(false);
  const [savedAt, setSavedAt] = useState(null);
  const [err, setErr] = useState("");
  const [remaining, setRemaining] = useState(null); // giây còn lại (null = không giới hạn)
  const [locked, setLocked] = useState(false);
  const answersRef = React.useRef(answers);
  answersRef.current = answers;
  const [confirmCount, setConfirmCount] = useState(null);   // ⚠️ modal copie incomplète
  const t = useT();
  const startedAtRef = React.useRef(Date.now());   // ⏱ đo thời lượng làm bài
  React.useEffect(() => {
    (async () => {
      const saved = await load(`mcf-began-${ex.id}-${name}`, null, false);
      if (saved) startedAtRef.current = saved;
      else await save(`mcf-began-${ex.id}-${name}`, startedAtRef.current, false);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ⏱ Đồng hồ đếm ngược : giờ bắt đầu lưu lại để reload trang không reset
  useEffect(() => {
    if (!ex.timeLimit) return;
    let timer;
    (async () => {
      let started = await load(startKey, null, false);
      if (!started) { started = Date.now(); await save(startKey, started, false); }
      const limitMs = Number(ex.timeLimit) * 60 * 1000;
      const tick = () => {
        const left = Math.max(0, Math.round((started + limitMs - Date.now()) / 1000));
        setRemaining(left);
        if (left <= 0) { clearInterval(timer); setLocked(true); autoSubmit(); }
      };
      tick();
      timer = setInterval(tick, 1000);
    })();
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ex.id]);

  const autoSubmit = async () => {
    const a = answersRef.current;
    const autos = ex.questions.filter(autoQ);
    /* Cộng qua `diemCau` để khớp Edge Function `grade`. Tự cộng riêng ở đây là
       mở đường cho bài được giao và bài thi chấm cùng một câu ra hai điểm khác
       nhau — và bảng OUI/NON đúng là loại câu làm chuyện đó xảy ra: 1 đơn vị ở
       một bên, 16 ở bên kia. */
    const diem = autos.reduce((acc, q) => {
      const r = diemCau(q, a[q.id], ex);
      return { dung: acc.dung + r.dung, tong: acc.tong + r.tong };
    }, { dung: 0, tong: 0 });
    const sub = {
      id: uid(), exerciseId: ex.id, student: name, answers: a,
      autoScore: diem.dung, autoMax: diem.tong, openMarks: {}, qComments: {},
      late: isLate(ex), at: Date.now(), comment: "", graded: false, timedOut: true,
      durationMs: Date.now() - startedAtRef.current,
    };
    /* Ghi vào bảng `submissions`, không còn ghi đè blob của cả lớp.
       Hết giờ thì vẫn nộp kể cả khi ghi hỏng — mất bài vì lỗi mạng còn tệ hơn
       là lưu được một bản chưa hoàn hảo, nên ở nhánh này không chặn lại. */
    await saveSubmission(sub);
    setSubmissions(await loadSubmissions());
    await del(draftKey); await del(startKey);
    setTimeout(done, 1800); // cho học sinh thấy thông báo hết giờ rồi thoát
  };

  useEffect(() => { load(draftKey, null, false).then((d) => d && setAnswers(d)); }, [draftKey]);
  useEffect(() => {
    const t = setTimeout(async () => {
      if (Object.keys(answers).length) { await save(draftKey, answers, false); setSavedAt(new Date()); }
    }, 1200);
    return () => clearTimeout(t);
  }, [answers, draftKey]);

  const allAnswered = ex.questions.every((q) =>
    q.type === "qcm" ? answers[q.id] != null
    : q.type === "tableau" ? tableauCells(q).every((k) => answers[q.id] && answers[q.id][k])
    : q.type === "ordre" ? (Array.isArray(answers[q.id]) && answers[q.id].length === (q.elements || []).length)
    : q.type === "vf" ? (answers[q.id]?.choice != null && (answers[q.id].choice === 2 || (answers[q.id].just || "").trim() !== ""))
    : q.type === "open" ? isQuestionAnswered(q, answers)
    : q.type === "apparier" || q.type === "formulaire" ? isQuestionAnswered(q, answers)
    : (answers[q.id] || "").trim() !== "");

  const answeredCount = ex.questions.length - getUnansweredQuestionsCount(answers, ex.questions);

  const submit = async () => {
    setSaving(true); setErr("");
    const autos = ex.questions.filter(autoQ);
    /* Cùng phép cộng với `autoSubmit` ở trên và với Edge Function `grade`. */
    const diem = autos.reduce((acc, q) => {
      const r = diemCau(q, answers[q.id], ex);
      return { dung: acc.dung + r.dung, tong: acc.tong + r.tong };
    }, { dung: 0, tong: 0 });
    const sub = {
      id: uid(), exerciseId: ex.id, student: name, answers,
      durationMs: Date.now() - startedAtRef.current,
      autoScore: diem.dung, autoMax: diem.tong, openMarks: {}, qComments: {},
      late: isLate(ex), at: Date.now(), comment: "", graded: false,
    };
    const { ok } = await saveSubmission(sub);
    if (ok) {
      setSubmissions(await loadSubmissions());
      await del(draftKey); await del(startKey);
      leonChucMung(null);   // không dựa vào điểm tính ở client: trình duyệt học sinh không có đáp án
      done();
    } else {
      /* Giữ nguyên bản nháp khi ghi hỏng: học sinh bấm lại là nộp được, không
         phải làm lại từ đầu. */
      setErr(tr("Không lưu được bài làm. Thử lại nhé.", "Impossible d'enregistrer la copie. Réessaie.", "Couldn't save your work. Try again."));
      setSaving(false);
    }
  };

  /* Bài Đọc có văn bản, bài Nghe có audio chung, bài Viết có câu tự luận: màn chia đôi (ManDoc),
     cùng nháp tự lưu, đồng hồ, nộp như màn cũ. Viết (10/12): đề bên trái, khung viết cao bên phải. */
  const ngheChia = !!(ex.audioLuyen || ex.audioUrl) && exSkills(ex).includes("Écoute");
  /* Bài Nói (10/12, chủ dự án: « làm luôn ghi âm Nói cho bài tập được giao »): câu `open` của bài `ghiAm` là
     bộ ghi âm như Luyện tập; câu trả lời lưu { ghiAm: đường dẫn, diem } để giáo viên nghe lại ở màn chấm.
     Bản ghi nằm ở kho bai-noi `<uid>/khong-de/<exId>__c<qId>-<mốc>`, AI nhận xét như Luyện tập. */
  const laNoi = !!ex.ghiAm;
  const vietChia = !ngheChia && !laNoi && exSkills(ex).includes("Production écrite") && ex.questions.some((q) => q.type === "open");
  /* Giám khảo AI (10/12): như Luyện tập, chỉ để luyện; phiên KHÔNG vào bài nộp, nộp bài vẫn bằng bản ghi từng câu. */
  const coGiamKhao = laNoi && !!kieuCuaBai(ex);
  const [cheDoGk, setCheDoGk] = useState(false);
  const dangGk = coGiamKhao && cheDoGk && !locked;
  const ganBanGhi = useCallback((id, duongDan) => setAnswers((x) => (x[id]?.ghiAm === duongDan ? x : { ...x, [id]: { ghiAm: duongDan } })), []);
  const ganDiemNoi = useCallback((id, d) => {
    if (d === "cho") return;
    setAnswers((x) => (laBanGhi(x[id]) && x[id].diem !== d ? { ...x, [id]: { ...x[id], diem: Number.isInteger(d) ? d : undefined } } : x));
  }, []);

  const questionCards = ex.questions.map((q, i) => (
    <div key={q.id} className={"mcf-card rounded-3xl border border-solid bg-surface p-5 shadow-[0_6px_24px_rgba(15,23,42,0.05)] transition-colors " + (isQuestionAnswered(q, answers[q.id]) ? "border-primary/40" : "border-line")}>
      <div className="mb-3.5 flex items-start gap-3">
        <span className={"grid h-8 w-8 shrink-0 place-items-center rounded-xl text-sm font-extrabold tabular-nums " + (isQuestionAnswered(q, answers[q.id]) ? "bg-gradient-to-br from-primary to-indigo-600 text-white shadow-[0_4px_12px_rgba(37,99,235,0.3)]" : "bg-primary-soft text-primary")}>{i + 1}</span>
        <div className="min-w-0 flex-1">
          <span className="mb-1 inline-block rounded-full bg-surface2 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-soft">{laNoi && q.type === "open" ? tr("Nói", "À l'oral", "Speak") : QTYPES[q.type]}</span>
          <p className="m-0 text-[15.5px] font-bold leading-snug text-ink">{choTrong(q.prompt)}</p>
        </div>
      </div>
      {q.type === "qcm" ? (
        <div style={{ display: "grid", gap: 8 }}>
          {q.options.map((o, j) => (
            <label key={j} className={locked ? "" : "transition-all duration-150 hover:-translate-y-px hover:shadow-[0_4px_14px_rgba(37,99,235,0.12)]"}
              style={{ fontSize: 15, display: "flex", gap: 12, alignItems: "center", padding: "9px 12px", borderRadius: 14, cursor: "pointer",
              border: `1.5px solid ${answers[q.id] === j ? C.primary : C.line}`,
              background: answers[q.id] === j ? C.primarySoft : "var(--mcf-surface)",
              color: answers[q.id] === j ? C.primary : C.ink }}>
              <input type="radio" className="sr-only" name={q.id} disabled={locked} checked={answers[q.id] === j} onChange={() => setAnswers({ ...answers, [q.id]: j })} />
              <span className={"grid h-7 w-7 shrink-0 place-items-center rounded-lg text-xs font-extrabold " + (answers[q.id] === j ? "bg-primary text-on-primary" : "bg-surface2 text-soft")}>{String.fromCharCode(65 + j)}</span> <AnhLuaChon q={q} j={j} /> {o}
            </label>
          ))}
        </div>
      ) : q.type === "ordre" ? (
        <OrdreBlocks q={q} value={answers[q.id] || []} readOnly={locked}
          onChange={(v) => setAnswers({ ...answers, [q.id]: v })} />
      ) : q.type === "apparier" ? (
        <GhepCap q={q} value={answers[q.id] || {}} readOnly={locked} onChange={(v) => setAnswers({ ...answers, [q.id]: v })} />
      ) : q.type === "formulaire" ? (
        <DienPhieu q={q} value={answers[q.id] || {}} readOnly={locked} onChange={(v) => setAnswers({ ...answers, [q.id]: v })} />
      ) : q.type === "tableau" ? (
        <TableauCompare q={q} value={answers[q.id] || {}} readOnly={locked}
          onChange={(v) => setAnswers({ ...answers, [q.id]: v })} />
      ) : q.type === "vf" ? (
        <div style={{ display: "grid", gap: 10 }}>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            {VF_OPTS.map((o, j) => {
              const sel = answers[q.id]?.choice === j;
              return (
                <button key={j} disabled={locked}
                  onClick={() => setAnswers({ ...answers, [q.id]: { choice: j, just: j === 2 ? "" : (answers[q.id]?.just || "") } })}
                  style={{ padding: "10px 22px", borderRadius: 999, fontSize: 14.5, fontWeight: 700, cursor: locked ? "default" : "pointer",
                    fontFamily: "inherit", border: `1.5px solid ${sel ? C.primary : C.line}`,
                    background: sel ? C.primarySoft : "var(--mcf-surface)", color: sel ? C.primary : C.ink }}>
                  {o}
                </button>
              );
            })}
          </div>
          {(answers[q.id]?.choice === 0 || answers[q.id]?.choice === 1) && (
            <textarea lang="fr" disabled={locked} value={answers[q.id]?.just || ""}
              placeholder={tr("Giải thích câu trả lời bằng cách trích bài đọc…", "Justifiez votre réponse en citant le texte…", "Justify your answer by quoting the text…")}
              onChange={(e) => setAnswers({ ...answers, [q.id]: { ...answers[q.id], just: e.target.value } })}
              style={{ ...S.input, minHeight: 60, resize: "vertical" }} />
          )}
        </div>
      ) : q.type === "open" && laNoi ? (
        <div className="grid gap-3">
          {q.audioMau && (
            <button type="button" onClick={() => new Audio(q.audioMau).play().catch(() => {})}
              className="inline-flex w-fit cursor-pointer items-center gap-2 rounded-xl border-0 bg-surface2 px-3 py-2 font-sans text-sm font-bold text-ink">
              <Volume2 size={16} aria-hidden /> {tr("Nghe câu mẫu", "Écouter le modèle", "Listen to the model")}
            </button>
          )}
          {!locked && <GoiYNoi ex={ex} q={q} i={i} />}
          <GhiAmBaiNoi gon exerciseId={ex.id} cauId={q.id} gioiHanGiay={q.giay > 0 ? Math.min(q.giay, 300) : 120} khoa={locked}
            onBanGhi={ganBanGhi} onDiem={ganDiemNoi} />
        </div>
      ) : q.type === "open" ? (
        <KhungViet cao={vietChia} value={answers[q.id] || ""} readOnly={locked} onChange={(html) => setAnswers({ ...answers, [q.id]: html })} />
      ) : (
        <OTraLoi value={answers[q.id] || ""} disabled={locked} kieuSo={cauKieuSo(q)} onChange={(v) => setAnswers({ ...answers, [q.id]: v })} />
      )}
    </div>
  ));

  /* 22/12 (chủ dự án): mọi bài còn lại (Ngữ pháp, Từ vựng, Dịch…) cũng vào khung chia đôi, đề bên trái. */
  const laDeChung = !ngheChia && !vietChia && !laNoi && !(ex.readingText && exSkills(ex).includes("Lecture"));
  const deBenTrai = vietChia || laNoi || laDeChung;

  return (
    <ManDoc ex={ex} luu leon={false} remaining={locked ? null : remaining} daNop={locked}
      /* Nháp tự lưu trễ 1,2 giây: lưu ngay lúc thoát để không mất mấy chữ cuối. */
      onThoat={() => { if (!locked && daBatDauLam(answers)) save(draftKey, answers, false); done(); }}
      hoiThoat={!locked && !saving && (daBatDauLam(answers) || dangGk)}
      loiThoat={tr("Bài chưa nộp cho giáo viên. Bài làm được lưu nháp, mở lại là làm tiếp.", "La copie n'est pas rendue. Le brouillon est gardé : vous pourrez reprendre.", "Not submitted to your teacher yet. A draft is kept, so you can resume later.")
        + (remaining != null ? " " + tr("Đồng hồ vẫn chạy khi bạn rời bài.", "Le temps continue de s'écouler.", "The timer keeps running while you're away.") : "")}
      moTaThoat={t("quit_draft")}
      thanhNghe={ngheChia ? <AudioBar src={ex.audioLuyen || ex.audioUrl} stickyTop={0} /> : null}
      tenTrai={ngheChia ? tr("Lời nghe", "Transcription", "Transcript") : deBenTrai ? tr("Đề bài", "Sujet", "Task") : null}
      tenPhai={vietChia ? tr("Bài làm", "Votre copie", "Your answer") : laNoi ? tr("Bài nói", "À l'oral", "Speaking") : null}
      anHuongDan={deBenTrai}
      vaoCauTruoc={laDeChung && !ex.imageUrl && !ex.readingText}
      tungCau={laNoi}
      deTrai={deBenTrai ? <DeBaiViet ex={ex} /> : null}
      cau={dangGk ? [] : ex.questions.map((q, i) => ({ id: q.id, loai: laNoi && q.type === "open" ? "noi" : q.type, xong: isQuestionAnswered(q, answers), node: questionCards[i] }))}
      tenPhan={ex.title}
      dongDaLam={`${t("taking.answered")} ${answeredCount} / ${ex.questions.length}` + (savedAt ? ` · ${tr("đã lưu nháp", "brouillon enregistré", "draft saved")} ${savedAt.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}` : "")}
      dauCauHoi={<>
        {locked && <p className="m-0 mb-4 rounded-2xl bg-danger-soft px-4 py-3 text-sm font-bold text-danger">{tr("Hết giờ: bài của bạn đã được nộp tự động.", "Temps écoulé : ta copie a été rendue automatiquement.", "Time's up: your work was submitted automatically.")}</p>}
        {ex.deadline && !locked && (
          <p className={"m-0 mb-4 text-sm font-semibold " + (isLate(ex) ? "text-danger" : "text-soft")}>
            {isLate(ex) ? tr("Đã quá hạn nộp, bài sẽ bị tính muộn", "Date limite dépassée, copie marquée en retard", "Deadline passed, submission marked late") : tr(`Hạn nộp: ${fmtDate(ex.deadline)}`, `À rendre avant le ${fmtDate(ex.deadline)}`, `Due ${fmtDate(ex.deadline)}`)}
          </p>
        )}
        {err && <p className="m-0 mb-4 rounded-2xl bg-danger-soft px-4 py-3 text-sm font-bold text-danger">{err}</p>}
        {coGiamKhao && !locked && (
          <div role="tablist" className="mb-4 inline-flex rounded-xl bg-surface2 p-1">
            {[[false, tr("Từng câu", "Question par question", "One by one")], [true, tr("Giám khảo AI", "Examinateur IA", "AI examiner")]].map(([gt, nhan]) => (
              <button key={String(gt)} type="button" role="tab" aria-selected={cheDoGk === gt} onClick={() => setCheDoGk(gt)}
                className={"cursor-pointer rounded-lg border-0 px-3 py-1.5 font-sans text-sm font-bold " + (cheDoGk === gt ? "bg-surface text-ink shadow-sm" : "bg-transparent text-soft")}>
                {nhan}
              </button>
            ))}
          </div>
        )}
        {dangGk && <>
          <p className="m-0 mb-3 text-sm leading-relaxed text-soft">{tr("Phần đối đáp chỉ để luyện, không nộp cho giáo viên. Muốn nộp bài, quay lại « Từng câu » và ghi âm từng câu.", "L'échange sert à s'entraîner et n'est pas envoyé au professeur. Pour rendre la copie, revenez à « Question par question ».", "The exchange is practice only and isn't sent to your teacher. To submit, go back to « One by one ».")}</p>
          <DoiDapGiamKhao ex={ex} {...(apiGiamKhao ? { api: apiGiamKhao } : {})} />
        </>}
      </>}
      nutPhai={!locked && !dangGk && (
        <>
          <button type="button" disabled={saving}
            onClick={() => { const n = getUnansweredQuestionsCount(answers, ex.questions); if (n > 0) setConfirmCount(n); else submit(); }}
            className="h-10 shrink-0 cursor-pointer rounded-xl border-0 bg-primary px-5 font-sans text-sm font-bold text-on-primary transition-opacity hover:opacity-90 disabled:opacity-60">
            {saving ? t("sending") : t("submit_copy")}
          </button>
          {confirmCount != null && (
            <ConfirmSubmitModal count={confirmCount} onCancel={() => setConfirmCount(null)} onConfirm={() => { setConfirmCount(null); submit(); }} />
          )}
        </>
      )} />
  );
}

export default Taking;
