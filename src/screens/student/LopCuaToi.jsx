import React, { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { ArrowRight, BookOpen, CalendarClock, GraduationCap, Headphones, Layers, Loader2, LogOut, MessageSquareQuote, Mic, Pencil, Plus, School, ShieldCheck } from "lucide-react";
import { tr } from "../../shared/i18n.jsx";
import { HinhChim, MAU_O, OMau, THE_NEN } from "../../shared/TheNoiDung.jsx";
import { chuDiem, conHan, goiLop, lamMoiLop, ngayGio, TEN_CHE_DO, TEN_KY, useLopCuaToi } from "../../shared/kenhLop.js";
import { conLai, diemHien } from "../../shared/hanNop.js";
import { maLopCho, quenMaLop } from "../../shared/veSauDangNhap.js";
import { loaiDe } from "../exam/examPaper.js";
import { Bao, Hop, NUT, NUT_PHU, O_NHAP } from "../giaoVien/chung.jsx";

/* Lớp và bài lớp giao, phía học viên (26/12, migration 331; làm lại 27/12, « Prompt 3/4 »).
 * Link /etudiant/devoirs?join=MÃ hỏi lại một câu rồi mới vào: vào lớp là cho giáo viên xem hồ sơ học và bài làm, nên
 * không vào ngầm và hộp hỏi luôn nói rõ điều đó. Chưa có lớp thì thẻ mời, có rồi thì thu thành dải viên gọn. */
const DUONG_DE = { delf: "/etudiant/examen", tcf: "/etudiant/tcf-canada", tcf_tp: "/etudiant/tcf-phap" };

const THAY_XEM = () => tr("Giáo viên sẽ xem được tên, trình độ, mục tiêu, chuỗi ngày học, XP tuần, điểm trung bình từng kỹ năng và bài bạn làm khi được giao.",
  "Le professeur verra votre nom, niveau, objectif, série de jours, XP de la semaine, moyennes par compétence et devoirs rendus.",
  "The teacher will see your name, level, goal, streak, weekly XP, average score per skill and assigned work.");
const locMa = (s) => s.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6);

function OMaLop({ ma, setMa, dang, onNop, lon }) {
  return (
    <form className={`flex w-full gap-2 max-sm:flex-col ${lon ? "md:w-auto" : ""}`} onSubmit={(e) => { e.preventDefault(); onNop(); }}>
      <input value={ma} maxLength={6} autoComplete="off" autoCapitalize="characters" spellCheck={false} placeholder={tr("VD: B2COAN", "Ex. : B2COAN", "E.g. B2COAN")} aria-label={tr("Mã lớp, 6 ký tự", "Code de classe, 6 caractères", "Class code, 6 characters")}
        onChange={(e) => setMa(locMa(e.target.value))} className={`${O_NHAP} text-center !text-base font-extrabold tracking-[0.2em] placeholder:font-bold placeholder:tracking-normal placeholder:text-soft ${lon ? "md:!w-44" : ""}`} />
      <button type="submit" disabled={dang} className={`${NUT} shrink-0 whitespace-nowrap`}>{dang ? <Loader2 size={16} className="mcf-spin" /> : null}{tr("Tham gia lớp", "Rejoindre", "Join class")} <ArrowRight size={16} /></button>
    </form>
  );
}

export default function LopCuaToi({ tab }) {
  const { lop, bai } = useLopCuaToi();
  const [thamSo, datThamSo] = useSearchParams();
  const maLink = locMa(thamSo.get("join") ?? "");
  const [ma, setMa] = useState("");
  const [hop, setHop] = useState(null);     // { kieu: "nhap" } | { kieu: "xem", ...lớp vừa tra } | { kieu: "lop", ...lớp đang học }
  const [dang, setDang] = useState(false);
  const [bao, setBao] = useState(null);

  const tra = async (code) => {
    if (dang) return;
    if (code.length !== 6) { setBao({ loi: tr("Mã lớp có đúng 6 ký tự.", "Le code compte 6 caractères.", "Class codes have 6 characters.") }); return; }
    setDang(true); setBao(null);
    const r = await goiLop("xem_ma_lop", { code });
    setDang(false);
    if (!r.ok) setBao({ loi: r.thongBao });
    else if (r.status === "active") { setHop(null); setBao({ xong: tr(`Bạn đang ở lớp « ${r.name} » rồi.`, `Vous êtes déjà dans « ${r.name} ».`, `You're already in “${r.name}”.`) }); }
    else setHop({ ...r, kieu: "xem", code });
  };
  useEffect(() => {
    const m = maLink || maLopCho();
    if (!m) return;
    quenMaLop();
    if (maLink) datThamSo((p) => { const q = new URLSearchParams(p); q.delete("join"); return q; }, { replace: true });
    setMa(m); tra(m);
  }, [maLink]); // eslint-disable-line react-hooks/exhaustive-deps

  if (lop === undefined && !hop) return null;
  if (!Array.isArray(lop) && !bao && !hop) return null;   // máy chủ chưa có phần lớp học: giữ trang như cũ

  const vao = async () => {
    setDang(true); setBao(null);
    const r = await goiLop("join_class_by_code", { code: hop.code });
    setDang(false);
    if (!r.ok) { setBao({ loi: r.thongBao }); return; }
    const ten = r.name ?? hop.name;
    setBao({ xong: tr(`Đã vào lớp « ${ten} ». Bài thầy cô giao sẽ hiện ngay ở trang này.`, `Vous avez rejoint « ${ten} ». Les devoirs apparaîtront ici.`, `You joined “${ten}”. Assigned work will show up on this page.`) });
    setHop(null); setMa(""); lamMoiLop();
  };
  const lam = async (ham, ts, chu) => { setBao(null); const r = await goiLop(ham, ts); setBao(r.ok ? { xong: chu } : { loi: r.thongBao }); if (r.ok) { setHop(null); lamMoiLop(); } };
  const roi = (l) => {
    if (window.confirm(tr(`Rời lớp « ${l.name} »? Giáo viên sẽ không xem được bài của bạn nữa.`, `Quitter « ${l.name} » ? Le professeur ne verra plus vos travaux.`, `Leave “${l.name}”? The teacher will no longer see your work.`)))
      lam("roi_lop", { p_lop: l.class_id }, tr("Đã rời lớp.", "Classe quittée.", "You left the class."));
  };
  const moi = (lop ?? []).filter((l) => l.status === "invited"), trong = (lop ?? []).filter((l) => l.status === "active");
  const ds = (bai ?? []).filter((b) => (tab === "done" ? b.tt?.xong || b.nhan_xet : !b.tt?.xong));
  const dongHop = () => { setHop(null); setBao(null); };

  return (
    <div className="mb-6 grid gap-4">
      {trong.length > 0 && (
        <section aria-label={tr("Lớp của tôi", "Mes classes", "My classes")} className="flex flex-wrap items-center gap-2">
          {trong.map((l) => (
            <button key={l.class_id} type="button" onClick={() => { setBao(null); setHop({ ...l, kieu: "lop" }); }}
              className="inline-flex max-w-full cursor-pointer items-center gap-2.5 rounded-full border border-solid border-line bg-surface py-1.5 pl-1.5 pr-4 text-left font-sans text-sm text-ink shadow-sm transition-colors hover:border-primary/50 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary">
              <span aria-hidden className={`grid h-8 w-8 shrink-0 place-items-center rounded-full bg-gradient-to-br ${MAU_O.troi} text-white`}><School size={16} /></span>
              <span className="min-w-0 truncate"><b>{l.name}</b><span className="text-soft"> · {l.teacher}</span></span>
            </button>))}
          <button type="button" onClick={() => { setBao(null); setMa(""); setHop({ kieu: "nhap" }); }}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border-0 bg-transparent px-3 py-2 font-sans text-sm font-bold text-primary hover:bg-primary-soft focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"><Plus size={16} /> {tr("Tham gia lớp khác", "Rejoindre une autre classe", "Join another class")}</button>
        </section>)}

      {tab !== "done" && Array.isArray(lop) && trong.length === 0 && (
        <section className="flex flex-col items-center justify-between gap-6 rounded-3xl border border-solid border-line bg-surface p-6 shadow-sm md:flex-row">
          <div className="flex min-w-0 items-start gap-4">
            <OMau mau={MAU_O.troi} Icon={School} className="h-12 w-12" />
            <div className="min-w-0">
              <h2 className="m-0 text-lg font-extrabold leading-snug text-ink">{tr("Bạn đang học cùng Thầy/Cô trên lớp?", "Vous suivez un cours avec un professeur ?", "Learning with a teacher in class?")}</h2>
              <p className="m-0 mt-1 max-w-xl text-sm leading-relaxed text-soft">{tr("Nhập Mã Lớp 6 ký tự do giáo viên cung cấp để nhận bài tập về nhà, đồng bộ hạn nộp và nhận ưu đãi VIP dành riêng cho lớp.",
                "Entrez le code à 6 caractères donné par votre professeur pour recevoir les devoirs, leurs échéances et l'offre VIP réservée à la classe.",
                "Enter the 6-character code from your teacher to get homework, due dates and the VIP offer reserved for your class.")}</p>
            </div>
          </div>
          <OMaLop lon ma={ma} setMa={setMa} dang={dang} onNop={() => tra(ma)} />
        </section>)}

      {!hop && <Bao bao={bao} />}
      {tab !== "done" && moi.map((l) => (
        <div key={l.class_id} className="flex flex-wrap items-center gap-3 rounded-2xl bg-warn-soft p-4">
          <p className="m-0 min-w-[200px] flex-1 text-sm leading-relaxed text-ink"><b>{tr(`${l.teacher} mời bạn vào lớp « ${l.name} »`, `${l.teacher} vous invite dans « ${l.name} »`, `${l.teacher} invites you to “${l.name}”`)}</b><span className="block">{THAY_XEM()}</span></p>
          <button type="button" className={NUT} onClick={() => lam("tra_loi_moi_lop", { p_lop: l.class_id, p_dong_y: true }, tr("Đã vào lớp.", "Classe rejointe.", "Joined."))}>{tr("Đồng ý", "Accepter", "Accept")}</button>
          <button type="button" className={NUT_PHU} onClick={() => lam("tra_loi_moi_lop", { p_lop: l.class_id, p_dong_y: false }, tr("Đã từ chối lời mời.", "Invitation refusée.", "Invite declined."))}>{tr("Từ chối", "Refuser", "Decline")}</button>
        </div>))}

      {ds.map((b, i) => <BaiLop key={b.id} b={b} i={i} />)}

      {hop && (
        <Hop onDong={dongHop} rong="max-w-md" lop="z-[420]" tieuDe={hop.kieu === "lop" ? tr("Lớp của tôi", "Ma classe", "My class") : tr("Tham gia lớp", "Rejoindre une classe", "Join a class")}>
          {hop.kieu === "nhap" ? (
            <div className="grid gap-3">
              <p className="m-0 text-sm leading-relaxed text-ink">{tr("Nhập Mã Lớp 6 ký tự do giáo viên cung cấp.", "Entrez le code à 6 caractères donné par votre professeur.", "Enter the 6-character code from your teacher.")}</p>
              <OMaLop ma={ma} setMa={setMa} dang={dang} onNop={() => tra(ma)} />
              <Bao bao={bao} />
            </div>
          ) : (
            <div className="grid gap-4">
              <div className="flex items-start gap-4">
                <OMau mau={MAU_O.troi} Icon={School} className="h-12 w-12" />
                <div className="min-w-0 flex-1">
                  <p className="m-0 text-lg leading-snug text-ink">{hop.kieu === "xem"
                    ? tr(<>Tham gia <b>{hop.name}</b> của <b>{hop.teacher}</b>?</>, <>Rejoindre <b>{hop.name}</b> de <b>{hop.teacher}</b> ?</>, <>Join <b>{hop.name}</b> by <b>{hop.teacher}</b>?</>)
                    : <><b className="block">{hop.name}</b><span className="block text-base">{hop.teacher}</span></>}</p>
                  {hop.target_exam && <p className="m-0 mt-1 text-sm font-bold text-primary">{hop.target_exam}</p>}
                  {hop.description && <p className="m-0 mt-1 whitespace-pre-wrap text-sm leading-relaxed text-soft">{hop.description}</p>}
                </div>
              </div>
              <p className="m-0 text-sm leading-relaxed text-soft">{THAY_XEM()}</p>
              <Bao bao={bao} />
              {hop.kieu === "xem" ? (
                <div className="flex flex-wrap gap-2">
                  <button type="button" autoFocus disabled={dang} onClick={vao} className={`${NUT} flex-1 whitespace-nowrap`}>{dang && <Loader2 size={16} className="mcf-spin" />}{tr("Xác nhận vào lớp", "Confirmer", "Confirm and join")}</button>
                  <button type="button" onClick={dongHop} className={NUT_PHU}>{tr("Để sau", "Plus tard", "Not now")}</button>
                </div>
              ) : <button type="button" className={`${NUT_PHU} justify-self-start`} onClick={() => roi(hop)}><LogOut size={15} /> {tr("Rời lớp", "Quitter la classe", "Leave class")}</button>}
            </div>
          )}
        </Hop>)}
    </div>
  );
}

const KIEU_KY = {
  CO: [Headphones, MAU_O.troi], CE: [BookOpen, MAU_O.luc], PE: [Pencil, MAU_O.hong], PO: [Mic, MAU_O.tim], MS: [Layers, MAU_O.cam],
};
const VIEN = "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-bold";

function HanNop({ due }) {
  const c = conLai(due);
  const mau = c.loai === "qua" ? "bg-danger-soft text-danger" : c.loai === "ngay" && c.n > 2 ? "bg-surface2 text-ink" : "bg-warn-soft text-warn";
  const chu = c.loai === "qua" ? tr("Quá hạn", "En retard", "Overdue")
    : c.loai === "ngay" ? tr(`Còn ${c.n} ngày`, `Encore ${c.n} jour${c.n > 1 ? "s" : ""}`, `${c.n} day${c.n > 1 ? "s" : ""} left`)
      : c.loai === "gio" ? tr(`Còn ${c.n} giờ`, `Encore ${c.n} h`, `${c.n} hour${c.n > 1 ? "s" : ""} left`) : tr(`Còn ${c.n} phút`, `Encore ${c.n} min`, `${c.n} min left`);
  return <span className={`${VIEN} font-extrabold ${mau}`}><CalendarClock size={14} aria-hidden /> {chu}</span>;
}

/* Tên kỹ năng: phần thi hoặc bài lẻ có mã, bài ngữ pháp và cả đề thì nói bằng chữ. */
const chuKy = (b, ky) => (ky ? `${ky} · ${TEN_KY()[ky]}` : b.loai === "ngu_phap" ? tr("Ngữ pháp", "Grammaire", "Grammar") : b.loai === "de" ? tr("Cả đề", "Sujet complet", "Full exam") : null);
const TEN_DIEM = () => ({ ai: tr("Điểm AI chấm", "Note de l'IA", "AI score"), may: tr("Điểm máy chấm", "Score automatique", "Auto score"), ghi: tr("Điểm bài làm", "Note", "Score") });

function BaiLop({ b, i }) {
  const di = useNavigate();
  const nx = b.nhan_xet, xong = !!b.tt?.xong;
  const ky = b.ky ?? b.ky_nang ?? null, [Icon, mau] = KIEU_KY[ky] ?? [GraduationCap, MAU_O.xanh];
  const diem = diemHien(b), tenDiem = TEN_DIEM();
  const vao = () => {
    if (b.loai === "ngu_phap") di(`/etudiant/ngu-phap/${b.ma_bai}`);
    else if (b.loai === "de") di(DUONG_DE[loaiDe(b.level)] ?? DUONG_DE.delf, { state: { moSanh: { id: b.exam_id, kyNang: b.ky_nang ?? null } } });
    else di("/etudiant/entrainement", { state: { moBai: b.exercise_id } });
  };
  return (
    <article className={`mcf-cau-vao ${THE_NEN} p-5`} style={{ animationDelay: `${Math.min(i, 8) * 60}ms` }}>
      <HinhChim Icon={Icon} />
      <div className="flex flex-wrap items-center gap-4">
        <OMau mau={mau} Icon={Icon} className="h-14 w-14" />
        <div className="min-w-[200px] flex-1">
          <h3 className="m-0 text-base font-extrabold leading-snug text-ink">{b.title}</h3>
          <p className="m-0 mt-0.5 text-sm text-soft">{[b.lop, b.teacher].filter(Boolean).join(" · ")}</p>
          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            {b.level && <span className={`${VIEN} bg-surface2 text-ink`}>{String(b.level).replace("_TP", "")}</span>}
            {chuKy(b, ky) && <span className={`${VIEN} bg-primary-soft text-primary`}>{chuKy(b, ky)}</span>}
            {!xong && <HanNop due={b.due_at} />}
            {xong && <span className={`${VIEN} ${b.tt.muon ? "bg-warn-soft text-warn" : "bg-ok-soft text-ok"}`}>{b.tt.muon ? tr("Nộp muộn", "Rendu en retard", "Submitted late") : tr("Đã nộp", "Rendu", "Submitted")}</span>}
            {b.loai === "de" && b.recommended_mode === "giam_sat" && <span className={`${VIEN} bg-warn-soft text-warn`}><ShieldCheck size={14} aria-hidden /> {TEN_CHE_DO("giam_sat")}{!xong && conHan(b) ? tr(", bắt buộc", ", obligatoire", ", required") : ""}</span>}
          </div>
          <p className="m-0 mt-1.5 text-xs text-soft">{tr("Hạn nộp", "À rendre le", "Due")} {ngayGio(b.due_at)}</p>
        </div>
        <button type="button" onClick={vao} className={`${xong ? NUT_PHU : NUT} whitespace-nowrap max-sm:w-full`}>{xong ? tr("Làm lại", "Refaire", "Redo") : b.tt?.dang_lam ? tr("Làm tiếp", "Continuer", "Continue") : tr("Làm bài ngay", "Commencer", "Start now")} <ArrowRight size={16} /></button>
      </div>
      {b.teacher_note && <div className="mt-4 flex items-start gap-2.5 rounded-2xl bg-surface2 px-4 py-3 text-sm leading-relaxed text-ink">
        <MessageSquareQuote size={17} aria-hidden className="mt-0.5 shrink-0 text-primary" />
        <p className="m-0 min-w-0 whitespace-pre-wrap break-words"><b>{tr("Lời dặn của giáo viên:", "Consigne du professeur :", "Teacher's note:")}</b> {b.teacher_note}</p></div>}
      {diem.length > 0 && <dl className="m-0 mt-4 flex flex-wrap gap-2">
        {diem.map((d, k) => (
          <div key={k} className="min-w-[130px] rounded-2xl bg-surface2 px-4 py-2.5">
            <dt className="text-xs font-bold text-soft">{tenDiem[d.kieu]}{diem.length > 1 && d.code ? ` · ${TEN_KY()[d.code]}` : ""}</dt>
            <dd className="m-0 text-xl font-extrabold tabular-nums text-ink">{chuDiem(d)}</dd>
          </div>))}
      </dl>}
      {nx && <section className="mt-4 rounded-2xl border-2 border-solid border-primary/40 bg-primary-soft p-4 text-ink">
        <div className="flex flex-wrap items-center gap-3">
          <h4 className="m-0 flex min-w-0 flex-1 items-center gap-2 text-base font-extrabold text-primary"><GraduationCap size={20} aria-hidden className="shrink-0" />{tr(`Nhận xét của ${b.teacher}`, `Commentaire de ${b.teacher}`, `Feedback from ${b.teacher}`)}</h4>
          {nx.teacher_override_score != null && <p className="m-0 text-sm font-bold">{tr("Điểm giáo viên", "Note du professeur", "Teacher's score")} <b className="ml-1 text-xl font-extrabold tabular-nums">{chuDiem({ diem: nx.teacher_override_score, tong: nx.teacher_override_max })}</b></p>}
        </div>
        {nx.teacher_feedback && <p className="m-0 mt-2 whitespace-pre-wrap break-words text-[15px] leading-relaxed">{nx.teacher_feedback}</p>}
      </section>}
    </article>
  );
}
