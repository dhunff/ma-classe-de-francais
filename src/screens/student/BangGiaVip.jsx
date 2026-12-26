import React, { useEffect } from "react";
import { Crown, Check, X, Minus } from "lucide-react";
import { tr } from "../../shared/i18n.jsx";
import { VIP, HAN_MUC } from "../../shared/vip.js";
import { fmtPrice } from "../../shared/access.js";

/* Bảng giá VIP (25/12): so « Miễn phí » với « VIP » từng dòng, là bước đầu của hộp mua VIP (PaymentModal).
 *
 * Trước đó nút « Nâng cấp VIP » mở thẳng mã QR, không chỗ nào cho biết trả tiền thì được thêm gì.
 * CHỈ ghi quyền lợi có thật ở máy chủ. Hạn mức lấy từ HAN_MUC (shared/vip.js), check:momo canh nó khớp
 * hằng số trong Edge Function; thêm hay bỏ quyền lợi VIP thì sửa DONG ở đây.
 *
 * Màn hẹp: tên quyền lợi đứng riêng một hàng, hai gói nằm cạnh nhau bên dưới, nên vẫn so được mà không
 * phải cuộn ngang. Nút đăng ký nằm ở chân hộp, không trôi theo nội dung. */
const KHONG = null;   // tài khoản này không có quyền lợi đó
const CO = true;

const DONG = () => [
  [tr("Đề thi thử", "Examens blancs", "Mock exams"),
    tr(`Đề 1 của mỗi trình độ, ${HAN_MUC.tuan.thiCaDe} lượt thi cả đề mỗi tuần`, `Sujet 1 de chaque niveau, ${HAN_MUC.tuan.thiCaDe} examens complets par semaine`, `Paper 1 of each level, ${HAN_MUC.tuan.thiCaDe} full exams a week`),
    tr("Mọi đề, không giới hạn lượt", "Tous les sujets, sans limite", "Every paper, unlimited attempts")],
  [tr("Bài luyện tập", "Exercices d'entraînement", "Practice exercises"),
    tr("Bài nền, mở lần lượt từng kỹ năng nhỏ", "Exercices de base, une sous-compétence après l'autre", "Core exercises, one sub-skill at a time"),
    tr("Mọi bài trả phí, vào thẳng mọi kỹ năng nhỏ", "Tous les exercices payants, accès direct à chaque sous-compétence", "Every paid exercise, open any sub-skill directly")],
  [tr("AI chấm bài Viết, Nói khi luyện tập", "Correction IA (écrit, oral) à l'entraînement", "AI marking for writing and speaking practice"), KHONG, CO],
  [tr("AI chấm bài Viết, Nói khi thi thử DELF", "Correction IA (écrit, oral) aux examens blancs DELF", "AI marking in DELF mock exams"),
    tr(`Tặng ${HAN_MUC.tanThu.viet} bài Viết và ${HAN_MUC.tanThu.noi} buổi Nói, sau đó mỗi tuần ${HAN_MUC.tuan.viet} bài Viết, ${HAN_MUC.tuan.noi} buổi Nói`, `${HAN_MUC.tanThu.viet} écrits et ${HAN_MUC.tanThu.noi} oraux offerts, puis ${HAN_MUC.tuan.viet} écrits et ${HAN_MUC.tuan.noi} oraux par semaine`, `${HAN_MUC.tanThu.viet} texts and ${HAN_MUC.tanThu.noi} speaking sessions as a welcome gift, then ${HAN_MUC.tuan.viet} and ${HAN_MUC.tuan.noi} a week`),
    tr(`${HAN_MUC.vip.viet} bài Viết và ${HAN_MUC.vip.noi} buổi Nói mỗi ngày`, `${HAN_MUC.vip.viet} écrits et ${HAN_MUC.vip.noi} oraux par jour`, `${HAN_MUC.vip.viet} texts and ${HAN_MUC.vip.noi} speaking sessions a day`)],
  [tr("Hỏi Léon", "Questions à Léon", "Ask Léon"),
    tr(`${HAN_MUC.leon} câu mỗi ngày`, `${HAN_MUC.leon} questions par jour`, `${HAN_MUC.leon} questions a day`),
    tr(`Tới ${HAN_MUC.chung} câu mỗi ngày`, `Jusqu'à ${HAN_MUC.chung} questions par jour`, `Up to ${HAN_MUC.chung} questions a day`)],
  [tr("AI nâng cấp bài viết của bạn", "Votre texte amélioré par l'IA", "AI upgrade of your own writing"), KHONG, CO],
  [tr("Lời nghe và phân tích sau khi nộp bài nghe", "Transcription et analyse après une écoute", "Transcript and analysis after a listening exercise"), KHONG, CO],
  [tr("Tiến độ học tập", "Ma progression", "Learning progress"),
    tr("Xem đã học tới đâu", "Voir où vous en êtes", "See where you are"),
    tr("Thêm báo cáo tuần, lỗi hay mắc, câu cần sửa", "Avec bilan hebdomadaire, erreurs fréquentes et questions à corriger", "Plus weekly report, frequent errors and questions to fix")],
  [tr("Bộ Flashcard trả phí", "Paquets de flashcards payants", "Paid flashcard decks"),
    tr("Mua lẻ từng bộ", "À acheter un par un", "Buy one at a time"),
    tr("Mở tất cả", "Tous ouverts", "All unlocked")],
];

function O({ v, vip }) {
  if (v === CO) return <><Check size={18} strokeWidth={3} aria-hidden className="shrink-0 text-ok" /><span>{tr("Có", "Inclus", "Included")}</span></>;
  if (v === KHONG) return <><Minus size={18} aria-hidden className="shrink-0" /><span>{tr("Không có", "Non inclus", "Not included")}</span></>;
  return <>{vip && <Check size={18} strokeWidth={3} aria-hidden className="shrink-0 text-ok" />}<span>{v}</span></>;
}

const HANG = "grid grid-cols-2 sm:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)_minmax(0,1.15fr)]";

export default function BangGiaVip({ onDangKy, onClose }) {
  useEffect(() => {
    const esc = (e) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [onClose]);
  const dong = DONG();
  const gia = fmtPrice(VIP.gia);

  return (
    <div className="my-auto flex max-h-[calc(100dvh-2rem)] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-solid border-line bg-surface font-sans shadow-2xl"
      onClick={(e) => e.stopPropagation()}>
      <div className="flex shrink-0 items-center justify-between gap-3 px-5 pb-3 pt-4 sm:px-6 sm:pt-5">
        <h2 className="m-0 text-lg font-extrabold text-ink sm:text-xl">{tr("Bảng giá VIP", "Tarif VIP", "VIP pricing")}</h2>
        <button type="button" onClick={onClose} aria-label={tr("Đóng", "Fermer", "Close")}
          className="grid h-10 w-10 shrink-0 cursor-pointer place-items-center rounded-full border-0 bg-surface2 text-soft transition-colors hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-primary">
          <X size={18} />
        </button>
      </div>

      <div role="table" aria-label={tr("So sánh tài khoản miễn phí và VIP", "Comparaison gratuit et VIP", "Free and VIP compared")}
        tabIndex={0} className="min-h-0 flex-1 overflow-y-auto px-5 focus:outline-none sm:px-6">
        <div role="row" className={`${HANG} sticky top-0 z-10 bg-surface`}>
          <span role="columnheader" className="hidden sm:block"><span className="sr-only">{tr("Quyền lợi", "Avantage", "Benefit")}</span></span>
          <div role="columnheader" className="flex flex-col justify-end px-3 py-3 sm:px-4">
            <span className="text-sm font-bold text-soft">{tr("Miễn phí", "Gratuit", "Free")}</span>
            <span className="text-xl font-extrabold tabular-nums text-ink sm:text-2xl">{fmtPrice(0) || "0 ₫"}</span>
            <span className="text-xs text-soft">{tr("không thời hạn", "sans limite de durée", "no time limit")}</span>
          </div>
          <div role="columnheader" className="flex flex-col justify-end rounded-t-2xl bg-amber-400 px-3 py-3 text-amber-950 sm:px-4">
            <span className="flex items-center gap-1.5 text-sm font-extrabold"><Crown size={15} className="fill-current" aria-hidden /> VIP</span>
            <span className="text-xl font-extrabold tabular-nums sm:text-2xl">{gia}</span>
            <span className="text-xs font-semibold">{tr(`cho ${VIP.ngay} ngày`, `pour ${VIP.ngay} jours`, `for ${VIP.ngay} days`)}</span>
          </div>
        </div>

        {dong.map(([ten, thuong, vip]) => (
          <div key={ten} role="row" className={`${HANG} border-0 border-b border-solid border-line last:border-b-0`}>
            <span role="rowheader" className="col-span-2 px-3 pb-1 pt-3 text-sm font-bold text-ink sm:col-span-1 sm:py-3.5 sm:pl-0 sm:pr-4">{ten}</span>
            <span role="cell" className="flex items-start gap-2 px-3 pb-3 pt-1 text-sm leading-snug text-soft sm:px-4 sm:py-3.5"><O v={thuong} /></span>
            <span role="cell" className="flex items-start gap-2 bg-warn-soft px-3 pb-3 pt-2 text-sm font-semibold leading-snug text-ink sm:px-4 sm:py-3.5"><O v={vip} vip /></span>
          </div>
        ))}
      </div>

      <div className="flex shrink-0 flex-col gap-3 border-0 border-t border-solid border-line bg-surface px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p className="m-0 text-xs leading-relaxed text-soft sm:max-w-sm sm:text-sm">
          {tr("Có gói 7, 30, 90 và 365 ngày. Trả một lần, không tự trừ tiền, gia hạn sớm thì cộng nối tiếp.", "Offres de 7, 30, 90 et 365 jours. Paiement unique, sans prélèvement automatique ; les jours restants sont conservés.", "Plans for 7, 30, 90 and 365 days. One-time payment, no automatic charge; remaining days are kept.")}
        </p>
        <button type="button" onClick={onDangKy}
          className="mcf-nut-vip inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-2xl border-0 px-6 py-3.5 font-sans text-base font-extrabold focus-visible:!outline-primary">
          <Crown size={18} className="fill-current" aria-hidden /> {tr("Chọn gói VIP", "Choisir une offre", "Choose a plan")}
        </button>
      </div>
    </div>
  );
}
