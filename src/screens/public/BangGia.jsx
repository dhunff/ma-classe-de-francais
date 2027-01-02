import React, { useContext, useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Check, ChevronDown, GraduationCap, Loader2, RefreshCw, ShieldCheck, Zap } from "lucide-react";
import { tr } from "../../shared/i18n.jsx";
import { useSeo } from "../../shared/seo.js";
import { VIP_PLANS, SANG_LAP } from "../../shared/vip.js";
import { goiTuDiaChi } from "../../shared/veSauDangNhap.js";
import { taiMaThayCo } from "../../shared/kenhLop.js";
import { maGioiThieu, maGioiThieuTuDiaChi, nhoMaGioiThieu, uuDaiMa } from "../../shared/maThayCo.js";
import { LE_PHI, LE_PHI_TCF, NAM } from "../../content/lichThi.js";
import KhungCongKhai, { HeroCongKhai, PhienCongKhai, useVaoHoc } from "./KhungCongKhai.jsx";
import { TEN_GOI, giaNgay, tien, useGiaGoi, useMuaGoi } from "./muaGoiVip.jsx";

/* Bảng giá công khai (26/12, chủ dự án, « Prompt 2/4 »). Giá, giá gạch, phần trăm, giá mỗi ngày đều TÍNH từ danh mục
 * gói (_shared/goiVip.js, bảng vip_goi), không gõ tay. Lượt AI trong chữ quyền lợi cũng lấy từ `tran` của gói. */

const giamGia = (g) => Math.floor((1 - g.gia / g.giaGoc) * 100);
const giaThang = (g, thang) => Math.floor(g.gia / thang / 500) * 500;
/* Hết suất (SANG_LAP.tran, 327 và 396) thì trang thôi hứa: bỏ banner và dòng huy hiệu, trừ với người đã là Founding Member. */
const conHuaSangLap = () => SANG_LAP.conSuat || SANG_LAP.cuaToi;
const nghin = (g) => `${g.gia / 1000}k`;

/* Chữ riêng của từng thẻ. */
const THE = {
  VIP_7D: (g) => ({
    nhan: tr("TRẢI NGHIỆM NHANH", "ESSAI RAPIDE", "QUICK TRY"),
    phu: tr("Chưa bằng 1 ly trà sữa · Test full sức mạnh AI hoặc cày tuần nước rút", "Moins cher qu'un bubble tea · Pour tester l'IA ou réviser la dernière semaine", "Less than a bubble tea · Try the full AI or cram the final week"),
    y: [
      tr("Mở toàn bộ 1.030+ bài luyện & mọi kỹ năng nhỏ trong 7 ngày", "Plus de 1 030 exercices et toutes les sous-compétences pendant 7 jours", "All 1,030+ exercises and every sub-skill for 7 days"),
      tr("Không giới hạn đề thi thử DELF A1–C1 & TCF Canada", "Examens blancs DELF A1–C1 et TCF Canada illimités", "Unlimited DELF A1–C1 and TCF Canada mock exams"),
      tr(`Kèm ${g.tran.noi} buổi Thi Nói Giám khảo AI + ${g.tran.viet} bài Chấm Viết AI`, `${g.tran.noi} oraux avec l'examinateur IA + ${g.tran.viet} écrits corrigés par l'IA`, `${g.tran.noi} speaking exams with the AI examiner + ${g.tran.viet} AI-marked texts`),
      /* Phòng giám sát và huy hiệu Liêm chính mở cho MỌI tài khoản, nên không viết « mở khoá ». */
      tr("Có chế độ Phòng thi giám sát & Huy hiệu Liêm chính", "Avec la salle surveillée et le badge Intégrité", "Includes the proctored room and the Integrity badge"),
    ],
    nut: tr(`Thử ngay 7 ngày — ${nghin(g)}`, `Essayer 7 jours : ${nghin(g)}`, `Try 7 days for ${nghin(g)}`),
  }),
  VIP_30D: (g) => ({
    phu: tr(`Chỉ ~${tien(giaNgay(g))}/ngày · Gia hạn cộng nối tiếp ngày`, `Environ ${tien(giaNgay(g))}/jour · Les jours s'ajoutent si vous prolongez`, `About ${tien(giaNgay(g))}/day · Renewals add on to your days`),
    y: [
      tr("Mở khoá toàn bộ 1.030+ bài luyện từ A1 đến C1", "Plus de 1 030 exercices du A1 au C1", "All 1,030+ exercises from A1 to C1"),
      tr("Không giới hạn đề thi thử Full & Phòng thi giám sát", "Examens blancs complets et salle surveillée illimités", "Unlimited full mock exams and proctored room"),
      LUOT_NGAY(g),
      tr("Xem trọn vẹn bài chữa mẫu nâng band & phân tích lỗi chi tiết", "Copies modèles complètes et analyse détaillée des erreurs", "Full model rewrites and detailed error analysis"),
    ],
    nut: tr("Chọn gói 30 ngày", "Choisir 30 jours", "Choose 30 days"),
  }),
  VIP_90D: (g) => ({
    nhan: tr(`🏆 KHUYÊN DÙNG · TIẾT KIỆM ${giamGia(g)}%`, `🏆 RECOMMANDÉ · −${giamGia(g)} %`, `🏆 RECOMMENDED · SAVE ${giamGia(g)}%`),
    pill: tr(`Chỉ ~${tien(giaThang(g, 3))}/tháng (${tien(giaNgay(g))}/ngày)`, `~${tien(giaThang(g, 3))}/mois (${tien(giaNgay(g))}/jour)`, `~${tien(giaThang(g, 3))}/month (${tien(giaNgay(g))}/day)`),
    y: [
      tr("Trọn vẹn 90 ngày — Khớp đúng 1 lộ trình ôn đỗ DELF / TCF", "90 jours, le temps d'une préparation complète au DELF / TCF", "A full 90 days, enough for one DELF / TCF prep plan"),
      tr("Toàn bộ quyền lợi VIP cao nhất (1.030+ bài + Đề thi không giới hạn)", "Tous les avantages VIP (1 030+ exercices, examens illimités)", "Every VIP benefit (1,030+ exercises, unlimited exams)"),
      LUOT_NGAY(g),
      conHuaSangLap() && tr("Huy hiệu Founding Member & khoá giá ưu đãi trọn đời", "Badge Founding Member et tarif garanti à vie", "Founding Member badge and lifetime price lock"),
    ],
    nut: tr("Chọn gói Mùa Thi 90 ngày →", "Choisir 90 jours →", "Choose 90 days →"),
  }),
  VIP_365D: (g) => ({
    nhan: tr(`💎 ĐƯỜNG DÀI · TIẾT KIỆM ${giamGia(g)}%`, `💎 LONGUE DURÉE · −${giamGia(g)} %`, `💎 LONG HAUL · SAVE ${giamGia(g)}%`),
    pill: tr(`Chỉ ~${tien(giaThang(g, 12))}/tháng (${tien(giaNgay(g))}/ngày)`, `~${tien(giaThang(g, 12))}/mois (${tien(giaNgay(g))}/jour)`, `~${tien(giaThang(g, 12))}/month (${tien(giaNgay(g))}/day)`),
    y: [
      tr("Trọn 365 ngày đi xuyên suốt từ A1 lên B2/C1 hoặc định cư Canada", "365 jours pour aller du A1 au B2/C1 ou préparer le Canada", "365 days to go from A1 to B2/C1 or prepare for Canada"),
      tr("Toàn bộ quyền lợi VIP cao nhất suốt 1 năm không lo gián đoạn", "Tous les avantages VIP pendant un an, sans interruption", "Every VIP benefit for a full year, uninterrupted"),
      LUOT_NGAY(g),
      conHuaSangLap() && tr("Huy hiệu Founding Member Vàng & khoá giá ưu đãi trọn đời", "Badge Founding Member Or et tarif garanti à vie", "Gold Founding Member badge and lifetime price lock"),
    ],
    nut: tr("Chọn gói Cả Năm 365 ngày", "Choisir 365 jours", "Choose 365 days"),
  }),
};

function LUOT_NGAY(g) {
  return tr(`Tới ${g.tran.noi} buổi Thi Nói Giám khảo AI + ${g.tran.viet} bài Chấm Viết mỗi ngày`, `Jusqu'à ${g.tran.noi} oraux avec l'examinateur IA + ${g.tran.viet} écrits corrigés par jour`, `Up to ${g.tran.noi} AI speaking exams + ${g.tran.viet} marked texts a day`);
}

/* Viền, nhãn, nút của từng thẻ. Amber và ngọc: màu cố ý của hai gói, có bản tối riêng. */
const KIEU = {
  VIP_7D: { the: "border border-line", nhan: "bg-teal-100 text-teal-800 dark:bg-teal-500/20 dark:text-teal-200", nut: "bg-primary-soft text-primary hover:bg-primary hover:text-on-primary" },
  VIP_30D: { the: "border border-line", nut: "bg-primary-soft text-primary hover:bg-primary hover:text-on-primary" },
  VIP_90D: { the: "border-2 border-[#2563EB] shadow-[0_18px_50px_-12px_rgba(37,99,235,0.45)]", nhan: "bg-[#2563EB] text-white", nut: "bg-[#2563EB] text-white shadow-md shadow-blue-600/30 hover:bg-[#1D4ED8]" },
  VIP_365D: { the: "border border-indigo-300 dark:border-indigo-400/50", nhan: "bg-amber-100 text-amber-900 dark:bg-amber-400/20 dark:text-amber-200", nut: "bg-indigo-600 text-white hover:bg-indigo-700" },
};

function TheGoi({ g, onMua, dang }) {
  const c = THE[g.goi](g), k = KIEU[g.goi], noiBat = g.goi === "VIP_90D";
  return (
    <article id={`goi-${g.goi}`} className={`relative flex flex-col rounded-3xl border-solid bg-surface p-5 text-ink xl:p-6 ${k.the}`}>
      <div className="flex min-h-[28px] items-start pr-2">
        {c.nhan && <span className={`inline-block rounded-full px-3 py-1 text-[11px] font-extrabold leading-snug ${k.nhan}`}>{c.nhan}</span>}
      </div>
      {noiBat && <img src="/leon/phap.webp" alt="" width={72} height={72} className="pointer-events-none absolute -right-2 -top-9 h-[72px] w-[72px] object-contain drop-shadow-md" />}
      <h3 className="m-0 mt-3 text-lg font-extrabold tracking-tight">{TEN_GOI()[g.goi]}</h3>
      <p className="m-0 mt-3 flex items-center gap-2 text-sm text-soft">
        <s>{tien(g.giaGoc)}</s>
        {g.goi === "VIP_30D" && <span className="rounded-md bg-ok-soft px-1.5 py-0.5 text-xs font-extrabold text-ok">-{giamGia(g)}%</span>}
      </p>
      <p className="m-0 mt-0.5 flex flex-wrap items-baseline gap-x-1.5">
        <span className="whitespace-nowrap text-[2rem] font-extrabold leading-tight tracking-tight tabular-nums">{tien(g.gia)}</span>
        <span className="text-sm font-semibold text-soft">/ {g.ngay} {tr("ngày", "jours", "days")}</span>
      </p>
      {/* Cùng chiều cao tối thiểu để danh sách quyền lợi của bốn thẻ bắt đầu ngang nhau. */}
      <div className="mt-2 lg:min-h-[52px]">
        {c.pill && <span className="inline-block rounded-xl bg-primary-soft px-2.5 py-1.5 text-xs font-extrabold tracking-tight text-primary">{c.pill}</span>}
        {c.phu && <p className="m-0 text-[13px] leading-relaxed text-soft">{c.phu}</p>}
      </div>
      <ul className="m-0 mt-4 grid flex-1 list-none content-start gap-2.5 border-0 border-t border-solid border-line p-0 pt-4 text-sm leading-snug">
        {c.y.filter(Boolean).map((x) => <li key={x} className="flex items-start gap-2"><Check size={16} strokeWidth={3} className="mt-0.5 shrink-0 text-ok" /><span>{x}</span></li>)}
      </ul>
      <button type="button" onClick={() => onMua(g.goi)} aria-busy={dang === g.goi}
        className={`mt-6 inline-flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-2xl border-0 px-4 py-3 font-sans text-sm font-extrabold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] ${k.nut}`}>
        {dang === g.goi && <Loader2 size={16} className="mcf-spin" />}{c.nut}
      </button>
    </article>
  );
}

function DaiMienPhi() {
  const vao = useVaoHoc();
  return (
    <section className="mt-6 flex flex-col gap-5 rounded-3xl border border-solid border-line bg-surface p-6 text-ink md:flex-row md:items-center md:justify-between md:gap-8">
      <div className="shrink-0 md:w-52">
        <h3 className="m-0 text-lg font-extrabold tracking-tight">{tr("Khởi động — Miễn phí", "Démarrage gratuit", "Start for free")}</h3>
        <p className="m-0 mt-1 text-2xl font-extrabold">0 ₫ <span className="text-sm font-semibold text-soft">/ {tr("mãi mãi", "pour toujours", "forever")}</span></p>
      </div>
      <div className="min-w-0 flex-1 text-sm leading-relaxed">
        <p className="m-0 font-extrabold">{tr("Học viên Miễn phí (0 ₫)", "Compte gratuit (0 ₫)", "Free learner (0 ₫)")}</p>
        <p className="m-0 mt-1 text-soft">{tr("🎁 Tặng ngay 3 buổi Thi Nói AI + 3 bài Chấm Viết AI Full khi đăng ký · Thi lẻ Nghe/Đọc không giới hạn · 2 đề Full + 2 Viết AI + 2 Nói AI mỗi tuần · Tra Ngữ pháp A0–C1 & đổi XP mở bài",
          "🎁 3 oraux IA + 3 écrits corrigés offerts à l'inscription · Épreuves d'écoute et de lecture illimitées · 2 examens complets + 2 écrits IA + 2 oraux IA par semaine · Grammaire A0–C1 et exercices à débloquer avec vos XP",
          "🎁 3 AI speaking exams + 3 AI-marked texts when you sign up · Unlimited single listening/reading papers · 2 full exams + 2 AI texts + 2 AI speaking a week · A0–C1 grammar and XP unlocks")}</p>
      </div>
      <Link to={vao ? vao.nha : "/login?dang-ky=1"} className="inline-flex min-h-[48px] shrink-0 items-center justify-center rounded-2xl border border-solid border-line-strong px-6 text-sm font-extrabold text-ink no-underline transition-colors hover:bg-surface2">
        {vao ? vao.chu : tr("Bắt đầu miễn phí", "Commencer gratuitement", "Start for free")}
      </Link>
    </section>
  );
}

/* Mức giá bên ngoài do chủ dự án cung cấp (26/12): là mức tham khảo, trang ghi rõ. */
function SoSanh() {
  const phan = (cap) => Math.round((VIP_PLANS.VIP_90D.gia / LE_PHI[cap][0]) * 100);
  const ngoai = [
    [tr("1 buổi gia sư sửa Nói/Viết 1-1", "1 cours particulier d'oral ou d'écrit", "One 1-on-1 speaking/writing lesson"), tr("250.000 ₫ – 400.000 ₫ / buổi", "250 000 – 400 000 ₫ / séance", "250,000 – 400,000 ₫ / lesson")],
    [tr("1 cuốn sách đề DELF nhập khẩu (không có người chấm Nói/Viết)", "1 livre DELF importé (sans correction de l'oral ni de l'écrit)", "One imported DELF book (no speaking/writing marking)"), "~250.000 ₫"],
    [tr("Lệ phí đăng ký thi lại DELF / TCF Canada nếu thiếu 1–2 điểm", "Frais pour repasser le DELF / TCF Canada à 1 ou 2 points près", "Fee to resit DELF / TCF Canada if you miss by 1–2 points"), `${tien(LE_PHI.A1[0])} – ${tien(LE_PHI_TCF.canada)}`],
  ];
  return (
    <section className="mt-20">
      <h2 className="m-0 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">{tr("Tại sao học viên chọn FRACILE VIP?", "Pourquoi choisir FRACILE VIP ?", "Why learners choose FRACILE VIP")}</h2>
      <dl className="m-0 mt-6 grid overflow-hidden rounded-3xl border border-solid border-line bg-surface sm:grid-cols-2 lg:grid-cols-4">
        {ngoai.map(([ten, gia], i) => (
          <div key={ten} className={`flex flex-col justify-between gap-5 border-0 border-solid border-line p-6 ${i ? "border-t sm:border-t-0" : ""} ${i === 1 ? "sm:border-l" : ""} ${i === 2 ? "sm:border-t lg:border-l lg:border-t-0" : ""}`}>
            <dt className="text-sm leading-relaxed text-soft">{ten}</dt>
            <dd className="m-0 text-lg font-extrabold leading-snug text-ink">{gia}</dd>
          </div>
        ))}
        <div className="flex flex-col justify-between gap-5 bg-[#2563EB] p-6 text-white dark:bg-[#1E3A8A]">
          <dt className="text-sm font-bold leading-relaxed">{tr("FRACILE VIP Mùa Thi (90 ngày đối đáp Giám khảo AI 24/7)", "FRACILE VIP 90 jours (examinateur IA 24 h/24)", "FRACILE VIP Exam Season (90 days with the AI examiner, 24/7)")}</dt>
          <dd className="m-0 text-2xl font-extrabold leading-snug">{tr("Chỉ", "Seulement", "Only")} {tien(VIP_PLANS.VIP_90D.gia)}</dd>
        </div>
      </dl>
      <p className="m-0 mt-4 text-sm font-bold leading-relaxed text-ink">{tr(`Gói 3 tháng chỉ bằng khoảng ${phan("B1")}% lệ phí thi DELF B1 và ${phan("B2")}% lệ phí thi DELF B2 năm ${NAM}.`,
        `Le forfait 3 mois représente environ ${phan("B1")} % des frais du DELF B1 et ${phan("B2")} % de ceux du DELF B2 en ${NAM}.`,
        `The 3-month plan costs about ${phan("B1")}% of the ${NAM} DELF B1 fee and ${phan("B2")}% of the DELF B2 fee.`)}</p>
      <p className="m-0 mt-3 text-xs leading-relaxed text-soft">{tr("Giá gia sư, sách và lệ phí thi là mức tham khảo, thay đổi theo nơi. ", "Prix indicatifs, variables selon les lieux. ", "Outside prices are indicative and vary by place. ")}
        <Link to="/lich-thi-delf" className="font-bold text-primary">{tr("Xem lệ phí thi DELF, DALF 2027", "Voir les tarifs DELF, DALF 2027", "See 2027 DELF, DALF fees")}</Link></p>
    </section>
  );
}

const CAM_KET = () => [
  [Zap, tr("Kích hoạt tự động trong 10 giây", "Activation automatique en 10 secondes", "Activated automatically in 10 seconds"),
    tr("Quét VietQR (Napas 247) hoặc Ví MoMo mở khoá tức thì.", "Scannez le VietQR (Napas 247) ou payez avec MoMo : l'accès s'ouvre aussitôt.", "Scan VietQR (Napas 247) or pay with MoMo and it unlocks right away.")],
  [RefreshCw, tr("Không bao giờ tự động trừ tiền", "Aucun prélèvement automatique", "Never any automatic charge"),
    tr("Hết hạn tự quay về tài khoản miễn phí, gia hạn sớm được cộng nối tiếp trọn số ngày còn dư.", "À la fin, vous revenez au compte gratuit ; prolonger plus tôt conserve tous vos jours restants.", "When it ends you go back to the free account; renew early and you keep every remaining day.")],
  [ShieldCheck, tr("Bảo đảm hài lòng 3 ngày đầu", "Satisfait ou remboursé 3 jours", "3-day satisfaction guarantee"),
    tr("Hỗ trợ đổi gói hoặc hoàn tiền 100% trong 72h đầu nếu gặp lỗi kỹ thuật hoặc không phù hợp.", "Changement d'offre ou remboursement intégral sous 72 h en cas de problème technique ou si l'offre ne vous convient pas.", "Switch plans or get a 100% refund within 72 hours if something breaks or it isn't right for you.")],
];

const HOI = () => [
  [tr("Thanh toán xong bao lâu thì dùng được?", "Quand l'accès s'ouvre-t-il après le paiement ?", "How soon can I use VIP after paying?"),
    tr("Ngay khi ngân hàng hoặc MoMo báo đã nhận tiền, thường trong khoảng 10 giây. Nếu chuyển khoản, bạn giữ nguyên nội dung chuyển khoản để hệ thống nhận ra. Quá vài phút chưa mở thì viết cho leon@fracile.vn.",
      "Dès que la banque ou MoMo confirme le paiement, en général en une dizaine de secondes. Pour un virement, ne modifiez pas le libellé. Rien au bout de quelques minutes ? Écrivez à leon@fracile.vn.",
      "As soon as your bank or MoMo confirms the payment, usually in about 10 seconds. For bank transfers, keep the transfer note unchanged. Nothing after a few minutes? Email leon@fracile.vn.")],
  [tr("Hết hạn thì có bị trừ tiền tiếp không?", "Serai-je prélevé à la fin de l'offre ?", "Will I be charged again when it ends?"),
    tr("Không. FRACILE không lưu thẻ và không tự gia hạn. Hết hạn, tài khoản quay về bản miễn phí; điểm, bài đã làm và tiến độ vẫn còn.",
      "Non. FRACILE n'enregistre pas de carte et ne renouvelle rien. Votre compte redevient gratuit ; vos notes et votre progression restent.",
      "No. FRACILE stores no card and never auto-renews. Your account goes back to free, and your scores and progress stay.")],
  [tr("Tôi còn hạn mà mua thêm thì tính thế nào?", "Et si je prolonge avant la fin ?", "What if I renew before it ends?"),
    tr("Số ngày của gói mới được cộng nối tiếp vào ngày hết hạn hiện tại, bạn không mất ngày nào.", "Les jours de la nouvelle offre s'ajoutent à votre date de fin actuelle : aucun jour perdu.", "The new plan's days are added after your current end date, so you lose nothing.")],
  [tr("Gói 7 ngày mua được mấy lần?", "Combien de fois peut-on acheter le pass 7 jours ?", "How many times can I buy the 7-day pass?"),
    tr("Mỗi tài khoản một lần, để dùng thử đủ quyền lợi trước khi quyết định. Lần sau bạn chọn gói 30 ngày trở lên.", "Une seule fois par compte, pour essayer avant de se décider. Ensuite, choisissez 30 jours ou plus.", "Once per account, so you can try everything before deciding. After that, pick 30 days or more.")],
  [tr("Muốn đổi gói hoặc hoàn tiền thì làm sao?", "Comment changer d'offre ou être remboursé ?", "How do I switch plans or get a refund?"),
    tr("Trong 72 giờ kể từ lúc thanh toán, viết cho leon@fracile.vn từ email đăng ký, kèm tên tài khoản và lý do. Chúng tôi đổi gói hoặc hoàn 100% số tiền.",
      "Dans les 72 h suivant le paiement, écrivez à leon@fracile.vn depuis l'e-mail de votre compte, avec votre nom et la raison. Nous changeons l'offre ou remboursons 100 %.",
      "Within 72 hours of paying, email leon@fracile.vn from your account address with your account name and the reason. We'll switch your plan or refund 100%.")],
];

export default function BangGia({ lang, langs, onLang }) {
  const phien = useContext(PhienCongKhai);
  const viTri = useLocation();
  const dieuHuong = useNavigate();
  const goi = useGiaGoi();
  const { mua, dang, hop } = useMuaGoi();
  const hoi = HOI();

  /* Link giới thiệu của thầy cô (?ma=): nhớ mã TRƯỚC khi đoạn dưới xoá địa chỉ. Hộp thanh toán tự điền, máy chủ mới quyết mã dùng được không. */
  const [maGt, setMaGt] = useState(null);
  useEffect(() => { const m = maGioiThieuTuDiaChi(viTri.search); if (m) { nhoMaGioiThieu(m); setMaGt(m); } }, [viTri.search]);

  /* Học viên đang ở lớp của thầy cô đối tác: báo trước mã sẽ tự vào. Đang giữ mã từ link giới thiệu thì mã đó đi trước. */
  const [thay, setThay] = useState(null);
  useEffect(() => {
    if (phien?.role !== "eleve") return undefined;
    let con = true;
    taiMaThayCo().then((m) => { if (con && m?.code && !maGioiThieu()) setThay(m); }, () => {});
    return () => { con = false; };
  }, [phien?.role]);

  /* Vừa đăng nhập xong quay lại: mở đúng gói đã chọn, rồi bỏ ?plan= để tải lại trang không mở nữa. */
  const daMo = useRef(false);
  useEffect(() => {
    const g = phien && goiTuDiaChi(viTri.search);
    if (!g || daMo.current) return;
    daMo.current = true;
    dieuHuong(viTri.pathname, { replace: true });
    mua(g);
  }, [phien, viTri.search]); // eslint-disable-line react-hooks/exhaustive-deps

  useSeo({
    tieuDe: tr("Bảng giá FRACILE VIP: luyện thi DELF, DALF, TCF Canada từ 29.000 ₫", "Tarifs FRACILE VIP : DELF, DALF, TCF Canada", "FRACILE VIP pricing: DELF, DALF, TCF Canada"),
    moTa: tr("Bốn gói VIP 7, 30, 90 và 365 ngày: hơn 1.030 bài luyện, đề thi thử không giới hạn, thi Nói với giám khảo AI. Trả một lần qua VietQR hoặc MoMo, không tự động trừ tiền.",
      "Quatre offres VIP de 7 à 365 jours : plus de 1 030 exercices, examens blancs illimités, oral avec examinateur IA. Paiement unique, sans prélèvement automatique.",
      "Four VIP plans from 7 to 365 days: 1,030+ exercises, unlimited mock exams, speaking with an AI examiner. One-off payment, no automatic charge."),
    duongDan: "/bang-gia",
    jsonLd: { "@context": "https://schema.org", "@graph": [
      { "@type": "Product", name: "FRACILE VIP", description: "Gói luyện thi DELF, DALF, TCF Canada trên FRACILE", brand: { "@type": "Brand", name: "FRACILE" }, image: "https://www.fracile.vn/logo.png",
        offers: goi.map((g) => ({ "@type": "Offer", name: TEN_GOI()[g.goi], price: g.gia, priceCurrency: "VND", availability: "https://schema.org/InStock", url: "https://www.fracile.vn/bang-gia" })) },
      { "@type": "FAQPage", mainEntity: hoi.map(([h, d]) => ({ "@type": "Question", name: h, acceptedAnswer: { "@type": "Answer", text: d } })) },
    ] },
  });

  return (
    <KhungCongKhai heroToi lang={lang} langs={langs} onLang={onLang}>
      <HeroCongKhai cam="tuyet-voi" gon
        nhan={!conHuaSangLap() ? tr("Bảng giá FRACILE VIP", "Tarifs FRACILE VIP", "FRACILE VIP pricing") : tr("✨ ƯU ĐÃI MỞ ĐẦU · FOUNDING MEMBER", "✨ OFFRE DE LANCEMENT · FOUNDING MEMBER", "✨ LAUNCH OFFER · FOUNDING MEMBER")}
        tieuDe={tr("Đỗ DELF & TCF Canada với chi phí chỉ bằng một ly cà phê", "Réussir le DELF et le TCF Canada pour le prix d'un café", "Pass DELF & TCF Canada for the price of a coffee")}
        moTa={tr(<>Mở khoá toàn bộ 1.030+ bài luyện, không giới hạn đề thi thử chuẩn FEI và phòng thi Nói đối đáp trực tiếp cùng Giám khảo AI. Thanh toán 1 lần qua VietQR hoặc MoMo — <strong>không tự động trừ tiền</strong>.</>,
          <>Plus de 1 030 exercices, des examens blancs illimités au format FEI et l'oral en direct avec un examinateur IA. Paiement unique par VietQR ou MoMo, <strong>sans prélèvement automatique</strong>.</>,
          <>Unlock 1,030+ exercises, unlimited FEI-format mock exams and live speaking with an AI examiner. One payment by VietQR or MoMo, <strong>no automatic charge</strong>.</>)} />

      <main className="mx-auto max-w-7xl px-5 pb-4 pt-8">
        {maGt && <p role="status" className="m-0 mb-4 rounded-2xl bg-ok-soft px-5 py-4 text-sm font-semibold leading-relaxed text-ok sm:text-center">{tr(`Mã ${maGt} của thầy cô đã được giữ lại và sẽ tự điền ở bước thanh toán gói 30, 90 hoặc 365 ngày.`, `Le code ${maGt} de votre professeur sera prérempli au paiement (30, 90 ou 365 jours).`, `Your teacher's code ${maGt} is saved and will be filled in at checkout for 30, 90 or 365-day plans.`)}</p>}
        {!maGt && thay && <p role="status" className="m-0 mb-4 flex items-start gap-3 rounded-2xl bg-teal-700 px-5 py-4 text-sm leading-relaxed text-white sm:items-center sm:justify-center">
          <GraduationCap size={22} aria-hidden className="shrink-0" />
          <span><b>{tr(`Ưu đãi học viên lớp ${thay.teacher}:`, `Offre des élèves de ${thay.teacher} :`, `Offer for ${thay.teacher}'s students:`)}</b> {tr(<>mã <b>{thay.code}</b> tự áp ở bước thanh toán gói 30, 90 hoặc 365 ngày ({uuDaiMa(thay)}).</>, <>le code <b>{thay.code}</b> s'applique au paiement (30, 90 ou 365 jours) : {uuDaiMa(thay)}.</>, <>code <b>{thay.code}</b> applies at checkout for 30, 90 or 365-day plans ({uuDaiMa(thay)}).</>)}</span></p>}
        {conHuaSangLap() && <p className="m-0 rounded-2xl border border-solid border-[#2563EB]/35 bg-primary-soft px-5 py-4 text-sm font-semibold leading-relaxed text-ink sm:text-center">
          {SANG_LAP.cuaToi ? tr("Bạn là Founding Member: giá gia hạn của bạn được giữ như lúc tham gia, kể cả khi giá chung tăng.",
            "Vous êtes Founding Member : votre tarif de renouvellement reste celui de votre inscription, même si les prix augmentent.",
            "You're a Founding Member: your renewal price stays as it was when you joined, even if prices go up.") : tr(`🎁 Ưu đãi ${SANG_LAP.tran} học viên Founding Member đầu tiên: Giảm tới 48% & giữ nguyên mức giá ưu đãi này cho mọi lần gia hạn về sau.`,
            `🎁 Pour les ${SANG_LAP.tran} premiers Founding Members : jusqu'à −48 % et ce tarif conservé à chaque renouvellement.`,
            `🎁 For the first ${SANG_LAP.tran} Founding Members: up to 48% off, and you keep this price on every renewal.`)}
        </p>}

        <h2 className="sr-only">{tr("Các gói VIP", "Offres VIP", "VIP plans")}</h2>
        <div className="mt-14 grid grid-cols-1 gap-6 sm:grid-cols-2 sm:gap-y-12 lg:grid-cols-4">
          {goi.map((g) => <TheGoi key={g.goi} g={g} onMua={mua} dang={dang} />)}
        </div>
        <DaiMienPhi />

        <SoSanh />

        <ul className="m-0 mt-16 grid list-none gap-8 p-0 md:grid-cols-3">
          {CAM_KET().map(([Ic, ten, mo]) => (
            <li key={ten} className="flex items-start gap-4">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-primary-soft text-primary"><Ic size={21} /></span>
              <div><h3 className="m-0 text-base font-extrabold text-ink">{ten}</h3><p className="m-0 mt-1 text-sm leading-relaxed text-soft">{mo}</p></div>
            </li>
          ))}
        </ul>

        <section className="mx-auto mt-20 max-w-3xl">
          <h2 className="m-0 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">{tr("Câu hỏi thường gặp", "Questions fréquentes", "Frequently asked questions")}</h2>
          <div className="mt-5 border-0 border-t border-solid border-line">
            {hoi.map(([h, d]) => (
              <details key={h} name="faq-bang-gia" className="group border-0 border-b border-solid border-line">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-base font-bold text-ink [&::-webkit-details-marker]:hidden">
                  {h}<ChevronDown size={18} className="shrink-0 text-soft transition-transform group-open:rotate-180" />
                </summary>
                <p className="m-0 pb-5 pr-8 text-[15px] leading-relaxed text-soft">{d}</p>
              </details>
            ))}
          </div>
          <p className="m-0 mt-8 text-sm text-soft">{tr("Bạn dạy tiếng Pháp hoặc phụ trách CLB?", "Vous enseignez le français ou animez un club ?", "Do you teach French or run a club?")} <Link to="/doi-tac-giao-vien" className="font-bold text-primary">{tr("Mở lớp miễn phí trên FRACILE", "Ouvrez vos classes gratuitement", "Open free classes on FRACILE")}</Link></p>
        </section>
      </main>
      {hop}
    </KhungCongKhai>
  );
}
