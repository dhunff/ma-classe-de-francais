import React, { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { ArrowRight, BadgeCheck, GraduationCap, Loader2, LogOut, Users } from "lucide-react";
import { tr } from "../../shared/i18n.jsx";
import { MAU_O, OMau, THE_NEN } from "../../shared/TheNoiDung.jsx";
import { chuDiem, conHan, goiLop, lamMoiLop, ngayGio, TEN_CHE_DO, TEN_KY, useLopCuaToi } from "../../shared/kenhLop.js";
import { loaiDe } from "../exam/examPaper.js";
import { Bao, NUT, NUT_PHU, O_NHAP } from "../giaoVien/chung.jsx";

/* Lớp và bài lớp giao, phía học viên (26/12, migration 331). Link /etudiant/devoirs?join=MÃ hỏi lại một câu rồi mới vào:
 * vào lớp là cho giáo viên xem hồ sơ học và bài làm, nên không vào ngầm. Hiện chung ở hai tab Cần làm, Đã nộp. */
const DUONG_DE = { delf: "/etudiant/examen", tcf: "/etudiant/tcf-canada", tcf_tp: "/etudiant/tcf-phap" };

const THAY_XEM = () => tr("Giáo viên sẽ xem được tên, trình độ, mục tiêu, chuỗi ngày học, XP tuần, điểm trung bình từng kỹ năng và bài bạn làm khi được giao.",
  "Le professeur verra votre nom, niveau, objectif, série de jours, XP de la semaine, moyennes par compétence et devoirs rendus.",
  "The teacher will see your name, level, goal, streak, weekly XP, average score per skill and assigned work.");

export default function LopCuaToi({ tab }) {
  const { lop, bai } = useLopCuaToi();
  const [thamSo, datThamSo] = useSearchParams();
  const maLink = (thamSo.get("join") ?? "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6);
  const [ma, setMa] = useState("");
  const [xem, setXem] = useState(null);     // lớp vừa tra, chờ đồng ý
  const [dang, setDang] = useState(false);
  const [bao, setBao] = useState(null);

  const tra = async (code) => {
    if (dang) return;
    setDang(true); setBao(null); setXem(null);
    const r = await goiLop("xem_ma_lop", { code });
    setDang(false);
    if (!r.ok) setBao({ loi: r.thongBao });
    else if (r.status === "active") setBao({ xong: tr(`Bạn đang ở lớp « ${r.name} » rồi.`, `Vous êtes déjà dans « ${r.name} ».`, `You're already in “${r.name}”.`) });
    else setXem({ ...r, code });
  };
  useEffect(() => {
    if (!maLink) return;
    datThamSo((p) => { const q = new URLSearchParams(p); q.delete("join"); return q; }, { replace: true });
    setMa(maLink); tra(maLink);
  }, [maLink]); // eslint-disable-line react-hooks/exhaustive-deps

  if (lop === undefined) return null;
  if (!Array.isArray(lop) && !bao && !xem) return null;   // máy chủ chưa có phần lớp học: giữ trang như cũ

  const vao = async () => {
    setDang(true); setBao(null);
    const r = await goiLop("join_class_by_code", { code: xem.code });
    setDang(false);
    if (!r.ok) { setBao({ loi: r.thongBao }); return; }
    setBao({ xong: tr(`Đã vào lớp « ${r.name ?? xem.name} ».`, `Vous avez rejoint « ${r.name ?? xem.name} ».`, `You joined “${r.name ?? xem.name}”.`) });
    setXem(null); setMa(""); lamMoiLop();
  };
  const lam = async (ham, ts, chu) => { setBao(null); const r = await goiLop(ham, ts); setBao(r.ok ? { xong: chu } : { loi: r.thongBao }); if (r.ok) lamMoiLop(); };
  const moi = (lop ?? []).filter((l) => l.status === "invited"), trong = (lop ?? []).filter((l) => l.status === "active");
  const ds = (bai ?? []).filter((b) => (tab === "done" ? b.tt?.xong || b.nhan_xet : !b.tt?.xong));

  return (
    <div className="mb-6 grid gap-4">
      {tab !== "done" && (
        <section className={`${THE_NEN} grid gap-3 p-4`}>
          <div className="flex flex-wrap items-center gap-3">
            <OMau mau={MAU_O.troi} Icon={Users} className="h-10 w-10" />
            <h2 className="m-0 min-w-[150px] flex-1 text-base font-extrabold text-ink">{trong.length ? tr("Lớp của tôi", "Mes classes", "My classes") : tr("Bạn có mã lớp của thầy cô?", "Vous avez un code de classe ?", "Got a class code?")}</h2>
            <form className="flex gap-2 max-sm:w-full" onSubmit={(e) => { e.preventDefault(); if (ma.length === 6) tra(ma); else setBao({ loi: tr("Mã lớp có đúng 6 ký tự.", "Le code compte 6 caractères.", "Class codes have 6 characters.") }); }}>
              <input value={ma} maxLength={6} autoComplete="off" spellCheck={false} placeholder={tr("Mã 6 ký tự", "Code", "6-char code")} aria-label={tr("Mã lớp", "Code de classe", "Class code")}
                onChange={(e) => setMa(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ""))} className={`${O_NHAP} font-extrabold tracking-widest sm:!w-40`} />
              <button type="submit" disabled={dang} className={`${NUT} shrink-0`}>{dang && <Loader2 size={15} className="mcf-spin" />}{tr("Vào lớp", "Rejoindre", "Join")}</button>
            </form>
          </div>
          <Bao bao={bao} />
          {xem && (
            <div className="flex flex-wrap items-center gap-3 rounded-2xl bg-primary-soft p-4">
              <p className="m-0 min-w-[200px] flex-1 text-sm leading-relaxed text-ink"><b>{tr(`Vào lớp « ${xem.name} » của ${xem.teacher}?`, `Rejoindre « ${xem.name} » de ${xem.teacher} ?`, `Join “${xem.name}” by ${xem.teacher}?`)}</b><span className="block">{THAY_XEM()}</span></p>
              <button type="button" disabled={dang} onClick={vao} className={NUT}>{tr("Đồng ý vào lớp", "Rejoindre", "Join class")}</button>
              <button type="button" onClick={() => setXem(null)} className={NUT_PHU}>{tr("Thôi", "Annuler", "Cancel")}</button>
            </div>)}
          {moi.map((l) => (
            <div key={l.class_id} className="flex flex-wrap items-center gap-3 rounded-2xl bg-warn-soft p-4">
              <p className="m-0 min-w-[200px] flex-1 text-sm text-ink"><b>{tr(`${l.teacher} mời bạn vào lớp « ${l.name} »`, `${l.teacher} vous invite dans « ${l.name} »`, `${l.teacher} invites you to “${l.name}”`)}</b><span className="block">{THAY_XEM()}</span></p>
              <button type="button" className={NUT} onClick={() => lam("tra_loi_moi_lop", { p_lop: l.class_id, p_dong_y: true }, tr("Đã vào lớp.", "Classe rejointe.", "Joined."))}>{tr("Đồng ý", "Accepter", "Accept")}</button>
              <button type="button" className={NUT_PHU} onClick={() => lam("tra_loi_moi_lop", { p_lop: l.class_id, p_dong_y: false }, tr("Đã từ chối lời mời.", "Invitation refusée.", "Invite declined."))}>{tr("Từ chối", "Refuser", "Decline")}</button>
            </div>))}
          {trong.map((l) => (
            <div key={l.class_id} className="flex items-center gap-3 border-0 border-t border-solid border-line pt-3">
              <p className="m-0 min-w-0 flex-1 text-sm text-ink"><b>{l.name}</b><span className="block text-soft">{[l.teacher, l.target_exam].filter(Boolean).join(", ")}</span></p>
              <button type="button" className={NUT_PHU} onClick={() => { if (window.confirm(tr(`Rời lớp « ${l.name} »? Giáo viên sẽ không xem được bài của bạn nữa.`, `Quitter « ${l.name} » ? Le professeur ne verra plus vos travaux.`, `Leave “${l.name}”? The teacher will no longer see your work.`))) lam("roi_lop", { p_lop: l.class_id }, tr("Đã rời lớp.", "Classe quittée.", "You left the class.")); }}><LogOut size={14} /> {tr("Rời lớp", "Quitter", "Leave")}</button>
            </div>))}
        </section>)}
      {ds.map((b) => <BaiLop key={b.id} b={b} />)}
    </div>
  );
}

function BaiLop({ b }) {
  const di = useNavigate();
  const mo = conHan(b), nx = b.nhan_xet;
  const vao = () => {
    if (b.loai === "ngu_phap") di(`/etudiant/ngu-phap/${b.ma_bai}`);
    else if (b.loai === "de") di(DUONG_DE[loaiDe(b.level)] ?? DUONG_DE.delf, { state: { moSanh: { id: b.exam_id, kyNang: b.ky_nang ?? null } } });
    else di("/etudiant/entrainement", { state: { moBai: b.exercise_id } });
  };
  return (
    <article className={`${THE_NEN} p-4 sm:p-5`}>
      <div className="flex flex-wrap items-center gap-3">
        <OMau mau={mo ? MAU_O.xanh : MAU_O.xam} Icon={GraduationCap} className="h-11 w-11" />
        <div className="min-w-[180px] flex-1">
          <h3 className="m-0 text-base font-extrabold text-ink">{b.title}</h3>
          <p className="m-0 mt-0.5 text-xs text-soft">{[b.lop, b.teacher].filter(Boolean).join(", ")}</p>
          <p className={`m-0 mt-0.5 text-sm font-bold ${mo ? "text-ink" : "text-danger"}`}>{mo ? tr(`Hạn ${ngayGio(b.due_at)}`, `À rendre le ${ngayGio(b.due_at)}`, `Due ${ngayGio(b.due_at)}`) : tr(`Đã qua hạn ${ngayGio(b.due_at)}`, `Échéance passée : ${ngayGio(b.due_at)}`, `Was due ${ngayGio(b.due_at)}`)}
            {b.tt?.xong && <span className="ml-2 text-ok">{tr("Đã nộp", "Rendu", "Submitted")}{chuDiem(b.tt) ? `, ${chuDiem(b.tt)}` : ""}</span>}</p>
        </div>
        <button type="button" onClick={vao} className={b.tt?.xong ? NUT_PHU : NUT}>{b.tt?.xong ? tr("Làm lại", "Refaire", "Redo") : b.tt?.dang_lam ? tr("Làm tiếp", "Continuer", "Continue") : tr("Làm bài", "Commencer", "Start")} <ArrowRight size={15} /></button>
      </div>
      {(b.teacher_note || b.loai === "de") && <p className="m-0 mt-3 whitespace-pre-wrap rounded-2xl bg-surface2 px-4 py-3 text-sm leading-relaxed text-ink">{b.teacher_note}{b.loai === "de" && <span className="block font-bold">{b.ky_nang ? TEN_KY()[b.ky_nang] : tr("Cả đề", "Sujet complet", "Full exam")}. {b.recommended_mode === "giam_sat" ? tr("Bắt buộc:", "Obligatoire :", "Required:") : tr("Nên chọn:", "Mode conseillé :", "Recommended:")} {TEN_CHE_DO(b.recommended_mode)}</span>}</p>}
      {nx && <div className="mt-3 rounded-2xl bg-primary-soft px-4 py-3 text-sm text-ink">
        <p className="m-0 mb-1 flex items-center gap-1.5 font-extrabold text-primary"><BadgeCheck size={17} className="shrink-0" />{tr("Giáo viên của bạn đã nhận xét", "Votre professeur a commenté", "Your teacher left feedback")}</p>
        <p className="m-0 font-extrabold">{tr(`Nhận xét của ${b.teacher}`, `Commentaire de ${b.teacher}`, `Feedback from ${b.teacher}`)}{nx.teacher_override_score != null && `: ${chuDiem({ diem: nx.teacher_override_score, tong: nx.teacher_override_max })}`}</p>
        {nx.teacher_feedback && <p className="m-0 mt-1 whitespace-pre-wrap leading-relaxed">{nx.teacher_feedback}</p>}</div>}
    </article>
  );
}
