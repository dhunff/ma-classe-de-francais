import React, { useContext, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Check, CheckCircle2, GraduationCap, HandCoins, Loader2, MessageSquareText, Users } from "lucide-react";
import { tr } from "../../shared/i18n.jsx";
import { useSeo } from "../../shared/seo.js";
import { supabase } from "../../storageShim.js";
import { VIP_PLANS } from "../../shared/vip.js";
import { DOI_TAC, QUY_MO, sachMa } from "../../shared/doiTac.js";
import { goiLop } from "../../shared/kenhLop.js";
import KhungCongKhai, { HeroCongKhai, PhienCongKhai } from "./KhungCongKhai.jsx";
import { tien } from "./muaGoiVip.jsx";

/* Trang mời giáo viên và CLB tiếng Pháp hợp tác (27/12, chủ dự án, « Prompt 4/4 »). Mọi con số lấy từ DOI_TAC và danh mục gói.
 * Không ghi « 80 % thời gian » (chưa đo được) và không ghi « không giới hạn lớp » (máy chủ chặn ở 50 lớp). */

const O = "w-full rounded-xl border border-solid border-line-strong bg-surface px-3.5 py-3 font-sans text-base text-ink outline-none placeholder:text-soft focus:border-primary focus:ring-2 focus:ring-primary/25 read-only:bg-surface2";
const CTA = "inline-flex min-h-[52px] cursor-pointer items-center justify-center gap-2 rounded-2xl border-0 px-6 py-3 font-sans text-base font-extrabold no-underline transition-colors";

const LOI_ICH = () => [
  [Users, "bg-[#2563EB]", tr("Cổng lớp học và VIP Giáo viên, miễn phí", "Espace classe et VIP Professeur, gratuits", "Class portal and Teacher VIP, free"), [
    tr(`Tạo tới ${DOI_TAC.soLop} lớp, mời cả lớp bằng một mã QR hoặc link gửi Zalo`, `Jusqu'à ${DOI_TAC.soLop} classes, invitation par QR code ou lien`, `Up to ${DOI_TAC.soLop} classes, invite everyone with one QR code or link`),
    tr("Mở toàn bộ kho bài và đề thi để xem trước khi giao", "Tous les exercices et sujets ouverts pour préparer vos devoirs", "Every exercise and mock exam open to you before you assign it"),
    tr("Sổ điểm tự cập nhật, tải về thành bảng tính", "Carnet de notes à jour, exportable en tableur", "Gradebook that fills itself in and exports to a spreadsheet"),
  ]],
  [MessageSquareText, "bg-violet-600", tr("AI chấm sơ bộ theo thang điểm DELF, bạn chốt", "L'IA pré-corrige selon la grille DELF, vous décidez", "AI does a first marking on the DELF scale, you decide"), [
    tr("Học trò luyện Nói với giám khảo AI, bài Viết được chỉ lỗi ngay sau khi nộp", "Oral avec un examinateur IA, erreurs signalées dès la remise de l'écrit", "Students practise speaking with an AI examiner and see writing errors right after submitting"),
    tr("Bạn đọc bản chép lời, nghe ghi âm rồi viết lời phê và điểm của mình", "Vous lisez la transcription, écoutez l'enregistrement, puis notez et commentez", "You read the transcript, listen to the recording, then add your own score and comments"),
    tr("Số lượt AI tính theo tài khoản của từng học trò", "Le quota IA dépend du compte de chaque élève", "AI allowance depends on each student's account"),
  ]],
];

function TheHoaHong() {
  const g = VIP_PLANS.VIP_90D, tra = Math.floor(g.gia * (100 - DOI_TAC.giam) / 100), nhan = Math.floor(tra * DOI_TAC.hoaHong / 100);
  return (
    <article className="flex flex-col rounded-3xl bg-teal-700 p-6 text-white lg:p-7">
      <span className="grid h-12 w-12 place-items-center rounded-2xl bg-white/15"><HandCoins size={24} aria-hidden /></span>
      <h3 className="m-0 mt-5 text-xl font-extrabold leading-snug tracking-tight">{tr(`Mã riêng cho học trò, chia sẻ ${DOI_TAC.hoaHong}% cho bạn`, `Un code pour vos élèves, ${DOI_TAC.hoaHong} % pour vous`, `A code for your students, ${DOI_TAC.hoaHong}% for you`)}</h3>
      <p className="m-0 mt-3 text-[15px] leading-relaxed">{tr(`Học trò dùng mã được giảm ${DOI_TAC.giam}% và tặng ${DOI_TAC.tangNgay} ngày khi mua gói từ 30 ngày. Bạn nhận tiền, hoặc đổi thành thẻ VIP thưởng cho học trò xuất sắc.`,
        `Avec votre code : -${DOI_TAC.giam} % et ${DOI_TAC.tangNgay} jours offerts dès l'offre 30 jours. Vous recevez l'argent, ou l'échangez contre des cartes VIP pour vos meilleurs élèves.`,
        `Your code gives ${DOI_TAC.giam}% off plus ${DOI_TAC.tangNgay} free days on plans of 30 days or more. Take the money, or turn it into VIP cards for your top students.`)}</p>
      <dl className="m-0 mt-5 grid gap-2 rounded-2xl bg-teal-900/50 p-4 text-sm">
        <dt className="font-bold">{tr(`Ví dụ: gói 90 ngày, giá ${tien(g.gia)}`, `Exemple : offre 90 jours à ${tien(g.gia)}`, `Example: 90-day plan at ${tien(g.gia)}`)}</dt>
        <dd className="m-0 flex justify-between gap-3"><span>{tr("Học trò trả", "L'élève paie", "Student pays")}</span><b className="tabular-nums">{tien(tra)}</b></dd>
        <dd className="m-0 flex justify-between gap-3 text-base"><span>{tr("Bạn nhận", "Vous recevez", "You get")}</span><b className="tabular-nums">{tien(nhan)}</b></dd>
      </dl>
      <p className="m-0 mt-4 text-[13px] leading-relaxed">{tr(`Rút được sau ${DOI_TAC.choNgay} ngày kể từ đơn hàng, mỗi lần từ ${tien(DOI_TAC.rutTu)}.`, `Retrait possible ${DOI_TAC.choNgay} jours après la commande, dès ${tien(DOI_TAC.rutTu)}.`, `Available ${DOI_TAC.choNgay} days after each order, from ${tien(DOI_TAC.rutTu)} per payout.`)}</p>
    </article>
  );
}

const BUOC = () => [
  [tr("Gửi đơn", "Envoyez la demande", "Apply"), tr("Điền bốn thông tin ở form này, dùng đúng email tài khoản FRACILE của bạn.", "Quatre informations, avec l'e-mail de votre compte FRACILE.", "Fill in four details, using your FRACILE account email.")],
  [tr("FRACILE duyệt trong 24 giờ", "FRACILE valide sous 24 h", "FRACILE approves within 24 hours"), tr("Bạn nhận thông báo trong tài khoản. Đăng xuất rồi đăng nhập lại là thấy Cổng Giáo viên.", "Une notification vous prévient. Reconnectez-vous pour ouvrir l'Espace professeur.", "You'll get a notification in your account. Sign out and back in to see the Teacher portal.")],
  [tr("Tạo lớp và giao bài đầu tiên", "Créez la classe, donnez un devoir", "Create a class and set your first assignment"), tr("Gửi link lớp cho học trò, chọn bài trong kho, đặt hạn nộp.", "Partagez le lien, choisissez un exercice, fixez l'échéance.", "Share the class link, pick an exercise, set a deadline.")],
];
const TEN_QUY_MO = () => ({ duoi_10: tr("Dưới 10 học viên", "Moins de 10 élèves", "Under 10 students"), "10_30": tr("10 đến 30 học viên", "10 à 30 élèves", "10 to 30 students"), tren_30: tr("Trên 30 học viên", "Plus de 30 élèves", "Over 30 students") });

function Truong({ ten, phu, id, children }) {
  return <div className="grid gap-1.5"><label htmlFor={id} className="text-sm font-extrabold text-ink">{ten}</label>{children}{phu && <p id={`${id}-phu`} className="m-0 text-[13px] leading-relaxed text-soft">{phu}</p>}</div>;
}

function FormDangKy({ phien }) {
  const [f, setF] = useState({ ten: "", email: "", noi: "", quyMo: "", ma: "" });
  const [cuaTk, setCuaTk] = useState(false);
  const [tt, setTt] = useState({});
  const xongRef = useRef(null);
  const dat = (k) => (e) => setF((x) => ({ ...x, [k]: k === "ma" ? sachMa(e.target.value) : e.target.value }));
  /* Đang đăng nhập: máy chủ luôn dùng email của tài khoản, nên khoá ô email để không ai gõ nhầm. */
  useEffect(() => {
    if (!phien) { setCuaTk(false); return undefined; }
    let con = true;
    supabase.auth.getSession().then(({ data }) => {
      const u = data?.session?.user;
      if (!con || !u) return;
      if (u.email) setCuaTk(true);
      setF((x) => ({ ...x, email: u.email ?? x.email, ten: x.ten || (phien.name?.includes("@") ? "" : phien.name ?? "") }));
    }, () => {});
    return () => { con = false; };
  }, [phien]);
  useEffect(() => { if (tt.xong) xongRef.current?.focus(); }, [tt.xong]);

  const gui = async (e) => {
    e.preventDefault();
    if (tt.dang) return;
    setTt({ dang: true });
    const r = await goiLop("gui_don_giao_vien", { p_ho_ten: f.ten, p_email: f.email, p_noi_day: f.noi, p_quy_mo: f.quyMo, p_ma: f.ma });
    setTt(r.ok ? { xong: true } : { loi: r.thongBao });
  };

  if (phien?.role === "teacher") return (
    <div className="grid gap-4">
      <h3 className="m-0 text-xl font-extrabold text-ink">{tr("Tài khoản của bạn đã là Giáo viên", "Votre compte est déjà un compte Professeur", "You already have a Teacher account")}</h3>
      <Link to="/professeur/dashboard" className={`${CTA} bg-primary text-on-primary hover:opacity-90`}>{tr("Vào Cổng Giáo viên", "Ouvrir l'Espace professeur", "Open the Teacher portal")}</Link>
    </div>);

  if (tt.xong) return (
    <div ref={xongRef} tabIndex={-1} role="status" className="grid justify-items-start gap-4 outline-none">
      <CheckCircle2 size={40} className="text-ok" aria-hidden />
      <h3 className="m-0 text-2xl font-extrabold tracking-tight text-ink">{tr("Đã nhận đơn của Thầy/Cô", "Demande bien reçue", "We've received your application")}</h3>
      <p className="m-0 text-base leading-relaxed text-ink">{tr("FRACILE sẽ kích hoạt Cổng Giáo viên & VIP Giáo viên cho Thầy/Cô trong vòng 24 giờ.", "FRACILE activera votre Espace professeur et le VIP Professeur sous 24 heures.", "FRACILE will switch on your Teacher portal and Teacher VIP within 24 hours.")}</p>
      {!phien && <>
        <p className="m-0 text-base leading-relaxed text-soft">{tr(<>Chưa có tài khoản? Hãy tạo bằng đúng email <b className="break-all text-ink">{f.email}</b> và bấm link xác nhận trong thư, vì quyền giáo viên được mở trên tài khoản đó.</>, <>Pas encore de compte ? Créez-le avec <b className="break-all text-ink">{f.email}</b> et confirmez l'adresse : l'accès professeur sera ouvert sur ce compte.</>, <>No account yet? Create one with <b className="break-all text-ink">{f.email}</b> and confirm the address, because teacher access is opened on that account.</>)}</p>
        <Link to="/login?dang-ky=1" className={`${CTA} bg-primary text-on-primary hover:opacity-90`}>{tr("Tạo tài khoản", "Créer un compte", "Create an account")}</Link>
      </>}
    </div>);

  return (
    <form onSubmit={gui} className="grid gap-5">
      <Truong id="gv-ten" ten={tr("Họ tên Thầy/Cô", "Nom et prénom", "Full name")}><input id="gv-ten" required maxLength={80} autoComplete="name" value={f.ten} onChange={dat("ten")} className={O} /></Truong>
      <Truong id="gv-email" ten={tr("Email tài khoản FRACILE", "E-mail du compte FRACILE", "FRACILE account email")} phu={cuaTk ? tr("Đơn gắn với tài khoản bạn đang đăng nhập.", "Demande liée au compte connecté.", "Linked to the account you're signed in with.") : tr("Chưa có tài khoản cũng gửi được, tạo sau bằng email này.", "Sans compte ? Envoyez, puis créez-le avec cette adresse.", "No account yet? Apply now and create one later with this email.")}>
        <input id="gv-email" type="email" required maxLength={200} autoComplete="email" aria-describedby="gv-email-phu" readOnly={cuaTk} value={f.email} onChange={dat("email")} className={O} /></Truong>
      <Truong id="gv-noi" ten={tr("Nơi dạy và quy mô lớp", "Lieu d'enseignement et effectif", "Where you teach and class size")}>
        <input id="gv-noi" required maxLength={200} value={f.noi} onChange={dat("noi")} placeholder={tr("Trung tâm, CLB, link Facebook hoặc TikTok", "Centre, club, lien Facebook ou TikTok", "School, club, Facebook or TikTok link")} className={O} />
        <fieldset className="m-0 grid grid-cols-1 gap-2 border-0 p-0 pt-1 sm:grid-cols-3">
          <legend className="sr-only">{tr("Quy mô lớp hiện tại", "Effectif actuel", "Current class size")}</legend>
          {QUY_MO.map((q) => (
            <label key={q} className={`flex min-h-[46px] cursor-pointer items-center justify-center rounded-xl border border-solid px-2 text-center text-sm font-bold transition-colors focus-within:ring-2 focus-within:ring-primary/40 ${f.quyMo === q ? "border-primary bg-primary-soft text-primary" : "border-line-strong bg-surface text-ink hover:border-primary/60"}`}>
              <input type="radio" name="quy-mo" required value={q} checked={f.quyMo === q} onChange={dat("quyMo")} className="sr-only" />{TEN_QUY_MO()[q]}
            </label>))}
        </fieldset>
      </Truong>
      <Truong id="gv-ma" ten={tr("Mã ưu đãi mong muốn (không bắt buộc)", "Code souhaité (facultatif)", "Preferred code (optional)")} phu={tr("3 đến 20 chữ không dấu hoặc số. Trống thì FRACILE đặt theo tên bạn.", "3 à 20 lettres sans accent ou chiffres. Vide : créé à partir de votre nom.", "3 to 20 plain letters or digits. Leave blank and we'll make one from your name.")}>
        <input id="gv-ma" minLength={3} maxLength={20} autoComplete="off" aria-describedby="gv-ma-phu" value={f.ma} onChange={dat("ma")} placeholder={tr("VD: COANH", "Ex. : COANH", "E.g. COANH")} className={`${O} font-bold tracking-wide`} /></Truong>
      {tt.loi && <p role="alert" className="m-0 rounded-xl bg-danger-soft p-3 text-sm font-semibold text-danger">{tt.loi}</p>}
      <button type="submit" aria-busy={!!tt.dang} className={`${CTA} w-full bg-primary text-on-primary hover:opacity-90`}>{tt.dang && <Loader2 size={18} className="mcf-spin" />}{tr("Gửi đơn đăng ký", "Envoyer ma demande", "Send application")}</button>
      <p className="m-0 text-[13px] leading-relaxed text-soft">{tr(<>Thông tin chỉ dùng để xét đơn và liên hệ với bạn. <Link to="/bao-mat" className="font-bold text-primary">Chính sách bảo mật</Link></>, <>Utilisé uniquement pour étudier votre demande. <Link to="/bao-mat" className="font-bold text-primary">Confidentialité</Link></>, <>Used only to review your application and contact you. <Link to="/bao-mat" className="font-bold text-primary">Privacy policy</Link></>)}</p>
    </form>
  );
}

export default function DoiTacGiaoVien({ lang, langs, onLang }) {
  const phien = useContext(PhienCongKhai);
  const xuongForm = (e) => {
    e.preventDefault();
    const giam = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    document.getElementById("dang-ky")?.scrollIntoView({ behavior: giam ? "auto" : "smooth" });
  };
  useSeo({
    tieuDe: tr("Dành cho giáo viên và CLB tiếng Pháp: lớp học miễn phí | FRACILE", "Professeurs et clubs de français : classes gratuites | FRACILE", "For French teachers and clubs: free classes | FRACILE"),
    moTa: tr(`Tạo lớp miễn phí, giao bài từ kho hơn 1.030 bài luyện và đề thi DELF, TCF. AI chấm sơ bộ Nói và Viết, giáo viên nhận ${DOI_TAC.hoaHong}% hoa hồng.`,
      `Classes gratuites, plus de 1 030 exercices et sujets DELF, TCF à donner. Pré-correction IA de l'oral et de l'écrit, ${DOI_TAC.hoaHong} % de commission.`,
      `Free classes, 1,030+ exercises and DELF, TCF mock exams to assign. AI first marking for speaking and writing, ${DOI_TAC.hoaHong}% commission.`),
    duongDan: "/doi-tac-giao-vien",
  });
  return (
    <KhungCongKhai heroToi lang={lang} langs={langs} onLang={onLang}>
      <HeroCongKhai cam="hoc" gon Icon={GraduationCap}
        nhan={tr("Chương trình đối tác giáo viên & CLB Pháp ngữ", "Programme partenaire professeurs et clubs", "Partner programme for teachers and clubs")}
        tieuDe={tr("Bớt giờ giao bài & chấm Nói/Viết ngoài giờ cho lớp học của bạn", "Moins d'heures passées à donner et corriger l'oral et l'écrit", "Spend fewer after-class hours assigning and marking speaking and writing")}
        moTa={tr("Tạo lớp học miễn phí 100%, giao bài từ kho 1.030+ bài luyện và đề thi DELF/TCF theo khung FEI. Trợ lý AI chấm sơ bộ bài Viết và đối đáp Nói 1-1 với học trò trước khi bạn mở sổ điểm.",
          "Créez vos classes gratuitement et donnez plus de 1 030 exercices et des sujets DELF/TCF au format FEI. L'IA pré-corrige l'écrit et fait passer l'oral avant que vous n'ouvriez le carnet de notes.",
          "Create classes for free and assign from 1,030+ exercises and FEI-format DELF/TCF mock exams. The AI does a first marking of writing and holds 1-on-1 speaking practice before you open the gradebook.")}>
        <a href="#dang-ky" onClick={xuongForm} className={`${CTA} whitespace-nowrap bg-white !px-4 !text-[15px] text-[#17359E] shadow-lg hover:bg-blue-50 sm:!px-6 sm:!text-base`}>{tr("Đăng ký Tài khoản Giáo viên Miễn phí", "Créer mon compte Professeur gratuit", "Get a free Teacher account")} <ArrowRight size={18} aria-hidden /></a>
      </HeroCongKhai>

      <main className="mx-auto max-w-7xl px-5 pb-4 pt-14">
        <h2 className="m-0 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">{tr("Thầy/Cô nhận được gì?", "Ce que vous obtenez", "What you get")}</h2>
        <div className="mt-7 grid gap-6 lg:grid-cols-3">
          {LOI_ICH().map(([Ic, mau, ten, y]) => (
            <article key={ten} className="rounded-3xl border border-solid border-line bg-surface p-6 lg:p-7">
              <span className={`grid h-12 w-12 place-items-center rounded-2xl text-white ${mau}`}><Ic size={24} aria-hidden /></span>
              <h3 className="m-0 mt-5 text-xl font-extrabold leading-snug tracking-tight text-ink">{ten}</h3>
              <ul className="m-0 mt-4 grid list-none gap-3 p-0 text-[15px] leading-relaxed text-ink">
                {y.map((x) => <li key={x} className="flex items-start gap-2.5"><Check size={18} strokeWidth={3} aria-hidden className="mt-1 shrink-0 text-ok" /><span>{x}</span></li>)}
              </ul>
            </article>))}
          <TheHoaHong />
        </div>

        <section id="dang-ky" className="mt-20 grid scroll-mt-24 items-start gap-10 lg:grid-cols-[1fr_1.15fr] lg:gap-16">
          <div>
            <h2 className="m-0 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">{tr("Từ đơn đăng ký tới bài giao đầu tiên", "De la demande au premier devoir", "From application to first assignment")}</h2>
            <ol className="m-0 mt-7 grid list-none gap-7 p-0">
              {BUOC().map(([ten, mo], i) => (
                <li key={ten} className="flex gap-4">
                  <span aria-hidden className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-primary-soft text-base font-extrabold text-primary">{i + 1}</span>
                  <div><h3 className="m-0 text-lg font-extrabold text-ink">{ten}</h3><p className="m-0 mt-1 text-[15px] leading-relaxed text-soft">{mo}</p></div>
                </li>))}
            </ol>
          </div>
          <div className="rounded-3xl border border-solid border-line bg-surface p-5 shadow-[0_18px_50px_-24px_rgba(37,99,235,0.45)] sm:p-8"><FormDangKy phien={phien} /></div>
        </section>
      </main>
    </KhungCongKhai>
  );
}
