import React, { useState } from "react";
import { supabase } from "../../storageShim.js";
import { useLocation } from "react-router-dom";
import { useSeo } from "../../shared/seo.js";
import { AlertTriangle, ChevronRight, CircleHelp, Search, Send, Loader2, X, LifeBuoy, Scale, ShieldCheck, Mail } from "lucide-react";
import KhungCongKhai, { HeroCongKhai, HienDan } from "./KhungCongKhai.jsx";
import { Leon } from "../../shared/leon.jsx";
import DaiDauTrang from "../../shared/DaiDauTrang.jsx";
import { EMAIL_LIEN_HE } from "../../shared/emailLienHe.js";
import { tr } from "../../shared/i18n.jsx";
import { FREE, HAN_MUC, SANG_LAP, VIP_PLANS } from "../../shared/vip.js";
import { MOI_BAN } from "../../shared/moiBan.js";
import { dongGiaVip } from "../../shared/tenGoiVip.js";

/* Ba trang công khai: Câu hỏi thường gặp · Điều khoản sử dụng · Chính sách bảo mật.
 *
 * Chính sách bảo mật: gỡ 21/09, DỰNG LẠI 25/09 khi form « Gửi câu hỏi » bật lại
 * (thêm mục dữ liệu của form đó). Thêm tính năng thu dữ liệu mới thì PHẢI sửa
 * trang này trước.
 *
 * ══ MỌI CÂU Ở ĐÂY PHẢI ĐÚNG VỚI MÃ NGUỒN ══
 *
 * Quy tắc 1 của dự án — không bịa dữ liệu — áp cho ba trang này MẠNH HƠN mọi
 * màn hình khác: đây là lời cam kết pháp lý với người dùng. Nên không có câu
 * mẫu chép từ nơi khác. Mỗi khẳng định đối chiếu được, đo ngày 21/09/2026:
 *
 *   · Không có công cụ quảng cáo / phân tích nào: grep gtag, analytics,
 *     posthog, mixpanel, amplitude, hotjar, pixel trên src/ + index.html = 0.
 *   · Bản ghi âm ở bucket RIÊNG `bai-noi` (migration 057).
 *   · Bài viết gửi cho OpenAI khi học sinh bấm « Xin gợi ý », và TỰ ĐỘNG với
 *     phần viết bài thi thử (08/10, Edge Function `cham-pe`).
 *
 * 08/10: ba trang viết ĐỦ BA THỨ TIẾNG bằng tr(vi, fr, en) — tr nhận cả JSX.
 *   · Thanh toán là CHUYỂN KHOẢN qua mã VietQR, SePay báo về; hệ thống không
 *     bao giờ thấy số thẻ.
 *   · Không có cơ chế tự xoá dữ liệu theo thời hạn — nên chính sách nói thẳng
 *     điều đó, không hứa "xoá sau 12 tháng".
 *
 * Thêm tính năng thu dữ liệu mới (form, tracking, nhà cung cấp mới) mà không
 * sửa trang này là làm trang này nói sai. Đó là việc phải nhớ.
 *
 * ══ ĐÂY LÀ BẢN NHÁP, KHÔNG PHẢI TƯ VẤN PHÁP LÝ ══
 *
 * Viết để ĐÚNG VỚI SẢN PHẨM, chưa qua luật sư. Đặc biệt: Nghị định 13/2023/NĐ-CP
 * về bảo vệ dữ liệu cá nhân có những nghĩa vụ (đánh giá tác động, thông báo
 * khi chuyển dữ liệu ra nước ngoài…) mà một trang văn bản không tự làm thay.
 * Trang này không TUYÊN BỐ đã tuân thủ — nó chỉ mô tả trung thực việc đang làm.
 */

/* Email liên hệ — ĐỂ TRỐNG CÓ CHỦ Ý.
   Chính sách bảo mật bắt buộc có một địa chỉ để người dùng đòi quyền của họ,
   nhưng đưa email cá nhân của ai lên một trang công khai là quyết định của
   người đó, không phải của người viết mã. Điền vào đây là mọi trang tự đổi.
   Trống thì trang HIỆN RÕ là còn thiếu — một chính sách không có chỗ liên hệ
   mà trông như hoàn chỉnh còn tệ hơn một chính sách tự nói nó thiếu. */
export { EMAIL_LIEN_HE };

const CAP_NHAT = "02/01/2027";

function LienHe() {
  if (EMAIL_LIEN_HE) {
    return <a href={`mailto:${EMAIL_LIEN_HE}`} className="font-bold text-primary">{EMAIL_LIEN_HE}</a>;
  }
  return (
    <span className="rounded bg-warn-soft px-1.5 py-0.5 font-bold text-warn">
      {tr("[chưa công bố email liên hệ]", "[e-mail de contact non publié]", "[contact email not published]")}
    </span>
  );
}

/* Hai trang pháp lý (21/12): khung công khai chung (thanh trên + chân trang), sân khấu gọn
   có ngày cập nhật, mục lục neo dính bên trái trên màn rộng. Dải ba liên kết cuối trang cũ
   đã bỏ vì chân trang có đủ. Các khối vẫn hiện lần lượt (mcf-rise, trần 400 ms). */
export function KhungPhapLy({ tieuDe, children, capNhat = CAP_NHAT, Icon = Scale, lang, langs, onLang }) {
  const { pathname } = useLocation();
  useSeo({ tieuDe: `${tieuDe} · FRACILE`, moTa: `${tieuDe} của FRACILE, nền tảng học tiếng Pháp và luyện thi DELF bằng tiếng Việt.`, duongDan: pathname });
  const muc = React.Children.toArray(children).filter(Boolean);
  return (
    <KhungCongKhai heroToi lang={lang} langs={langs} onLang={onLang}>
      <HeroCongKhai gon cam={null} Icon={Icon} nhan={tr("Văn bản pháp lý", "Informations légales", "Legal")} tieuDe={tieuDe}
        moTa={`${tr("Cập nhật lần cuối", "Dernière mise à jour", "Last updated")}: ${capNhat}`} />
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-12 lg:grid-cols-[230px_minmax(0,1fr)]">
        <nav aria-label={tr("Mục lục", "Sommaire", "Contents")} className="hidden lg:block">
          <div className="sticky top-24">
            <p className="m-0 mb-2 text-xs font-extrabold uppercase tracking-wider text-soft">{tr("Mục lục", "Sommaire", "Contents")}</p>
            <ol className="m-0 list-none space-y-0.5 border-0 border-l border-solid border-line p-0">
              {muc.map((con, k) => (
                <li key={k}><a href={`#muc-${k + 1}`} className="-ml-px block border-0 border-l-2 border-solid border-transparent py-1.5 pl-3 text-sm text-soft no-underline transition-colors hover:border-primary hover:text-primary">{con.props.ten}</a></li>
              ))}
            </ol>
          </div>
        </nav>
        <div className="min-w-0 max-w-3xl">
          {!EMAIL_LIEN_HE && (
            <p className="m-0 mb-6 flex items-start gap-2 rounded-xl bg-warn-soft px-4 py-3 text-xs leading-relaxed text-warn">
              <AlertTriangle size={14} className="mt-0.5 shrink-0" aria-hidden="true" />
              <span>{tr("Trang này chưa có địa chỉ liên hệ chính thức.", "Cette page n'a pas encore d'adresse de contact officielle.", "This page has no official contact address yet.")}</span>
            </p>
          )}
          <div className="space-y-7 text-[15px] leading-relaxed text-ink">
            {muc.map((con, k) => (
              <div key={k} id={`muc-${k + 1}`} className="mcf-rise scroll-mt-24" style={{ "--mcf-delay": `${Math.min(k * 50, 400)}ms` }}>{con}</div>
            ))}
          </div>
          <FormLienHe trang={pathname} />
        </div>
      </div>
    </KhungCongKhai>
  );
}

/* Form « Liên hệ » (28/10, theo chủ dự án): cuối cả ba trang. Gửi qua Edge Function
   gui-y-kien: ghi bằng RPC gui_lien_he (có chặn lũ) rồi chuyển mail tới EMAIL_LIEN_HE. */
const O_NHAP = "w-full rounded-xl border border-solid border-line bg-bg px-3.5 py-3 font-sans text-[15px] text-ink outline-none transition-[border-color,box-shadow] duration-150 placeholder:text-soft focus:border-primary focus:ring-2 focus:ring-primary/30";
const CHU_DE_LH = () => [["gop_y", tr("Góp ý", "Suggestion", "Feedback")], ["bao_loi", tr("Báo lỗi", "Signaler un bug", "Report a bug")], ["thanh_toan", tr("Thanh toán, VIP", "Paiement, VIP", "Payment, VIP")], ["ban_quyen", tr("Bản quyền", "Droits d'auteur", "Copyright")], ["khac", tr("Khác", "Autre", "Other")]];
function FormLienHe({ trang, trongKhoi = false }) {
  const [f, setF] = useState({ hoTen: "", email: "", chuDe: "gop_y", noiDung: "" });
  const [tt, setTt] = useState(null);      // null | "gui" | { ok, mail } | { loi, kemMail }
  const doi = (k) => (e) => setF((x) => ({ ...x, [k]: e.target.value }));
  const gui = async (e) => {
    e.preventDefault();
    if (!f.hoTen.trim() || !f.email.trim() || !f.noiDung.trim()) { setTt({ loi: tr("Điền đủ họ tên, email và nội dung nhé.", "Remplissez nom, e-mail et message.", "Please fill in name, email and message.") }); return; }
    setTt("gui");
    const { data, error } = await supabase.functions.invoke("gui-y-kien", { body: { ...f, trang } });
    if (data?.ok) { setTt({ ok: true, mail: data.mail }); setF((x) => ({ ...x, noiDung: "" })); return; }
    let ma = data?.error;
    try { ma = ma || (await error?.context?.json?.())?.error; } catch { /* không đọc được thân lỗi */ }
    setTt({ loi: ma === "GUI_QUA_NHIEU" ? tr("Bạn đã gửi nhiều lần hôm nay. Mai gửi tiếp được, hoặc viết thẳng tới", "Trop d'envois aujourd'hui. Réessayez demain ou écrivez à", "Too many messages today. Try tomorrow or email")
      : ma === "SAI_DU_LIEU" ? tr("Email chưa đúng dạng. Kiểm tra lại giúp nhé.", "E-mail invalide.", "That email doesn't look right.")
      : tr("Chưa gửi được (lỗi kết nối). Thử lại, hoặc viết thẳng tới", "Envoi impossible (connexion). Réessayez ou écrivez à", "Couldn't send (connection). Try again or email"), kemMail: ma !== "SAI_DU_LIEU" });
  };
  return (
    <section id={trongKhoi ? undefined : "lien-he"} className={trongKhoi ? "" : "mcf-rise mt-12 scroll-mt-24"} style={trongKhoi ? undefined : { "--mcf-delay": "150ms" }}>
      {!trongKhoi && <h2 className="m-0 mb-2 px-4 text-[17px] font-semibold tracking-tight text-ink">{tr("Liên hệ", "Contact", "Contact")}</h2>}
      {/* Ô gõ tiếng Việt: không bật thanh ký tự tiếng Pháp (data-no-global-accent, BangDauPhap). */}
      <form onSubmit={gui} className={trongKhoi ? "space-y-3" : "space-y-3 rounded-2xl bg-surface p-4 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_8px_24px_rgba(0,0,0,0.04)] ring-1 ring-line"}>
        <div className="grid gap-3 sm:grid-cols-2">
          <input data-no-global-accent="true" value={f.hoTen} onChange={doi("hoTen")} maxLength={120} autoComplete="name" placeholder={tr("Họ tên", "Nom", "Name")} aria-label={tr("Họ tên", "Nom", "Name")} className={O_NHAP} />
          <input data-no-global-accent="true" type="email" value={f.email} onChange={doi("email")} maxLength={200} autoComplete="email" placeholder="Email" aria-label="Email" className={O_NHAP} />
        </div>
        <div className="flex flex-wrap justify-center gap-2" role="radiogroup" aria-label={tr("Chủ đề", "Sujet", "Topic")}>
          {CHU_DE_LH().map(([ma, ten]) => (
            <button key={ma} type="button" role="radio" aria-checked={f.chuDe === ma} onClick={() => setF((x) => ({ ...x, chuDe: ma }))}
              className={`cursor-pointer rounded-full border border-solid px-3.5 py-1.5 font-sans text-sm font-semibold transition-[background-color,border-color,color,transform] duration-150 active:scale-95 ${f.chuDe === ma ? "border-primary bg-primary text-on-primary" : "border-line bg-surface2 text-ink hover:border-primary/40"}`}>{ten}</button>
          ))}
        </div>
        <textarea data-no-global-accent="true" value={f.noiDung} onChange={doi("noiDung")} maxLength={1900} rows={5} placeholder={tr("Nội dung", "Votre message", "Your message")} aria-label={tr("Nội dung", "Message", "Message")} className={`${O_NHAP} resize-y`} />
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="m-0 min-h-[20px] flex-1 text-sm" aria-live="polite">
            {tt?.ok && <span className="mcf-rise inline-block font-semibold text-ok">{tt.mail ? tr("Đã gửi, cảm ơn bạn! Chúng tôi sẽ trả lời qua email.", "Envoyé, merci ! Réponse par e-mail.", "Sent, thank you! We'll reply by email.") : tr("Đã nhận và lưu lại, nhưng chưa chuyển được tới hộp thư. Chúng tôi vẫn đọc được.", "Reçu et enregistré, mais pas encore transmis par e-mail.", "Received and saved, but not forwarded by email yet.")}</span>}
            {tt?.loi && <span className="mcf-rise inline-block text-danger">{tt.loi}{tt.kemMail && <> <LienHe />.</>}</span>}
          </p>
          <button type="submit" disabled={tt === "gui"} className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full border-0 bg-primary px-6 font-sans text-[15px] font-semibold text-on-primary transition-[transform,opacity] duration-150 active:scale-[0.97] disabled:cursor-wait disabled:opacity-70">
            {tt === "gui" ? <Loader2 size={16} className="mcf-spin" /> : <Send size={16} />} {tr("Gửi", "Envoyer", "Send")}
          </button>
        </div>
      </form>
    </section>
  );
}

/* 28/10 (apple-design-skill): mỗi mục là một khối bo góc kiểu « inset grouped », tiêu đề
   đứng ngoài khối; danh sách thành các dòng ngăn bằng đường kẻ mảnh thay chấm tròn. */
export function Muc({ ten, children }) {
  return (
    <section>
      <h2 className="m-0 mb-2 px-4 text-[17px] font-semibold tracking-tight text-ink">{ten}</h2>
      <div className="space-y-3 rounded-2xl bg-surface px-4 py-4 text-soft shadow-[0_1px_2px_rgba(0,0,0,0.04),0_8px_24px_rgba(0,0,0,0.04)] ring-1 ring-line [&_strong]:font-semibold [&_strong]:text-ink">{children}</div>
    </section>
  );
}

const P = ({ children }) => <p className="m-0">{children}</p>;
const UL = ({ children }) => <ul className="-mx-4 m-0 list-none p-0 [&>li]:border-0 [&>li]:border-t [&>li]:border-solid [&>li]:border-line [&>li]:px-4 [&>li]:py-3 [&>li:first-child]:border-t-0 [&>li:first-child]:pt-0 [&>li:last-child]:pb-0">{children}</ul>;

/* ═══════════════════════════════ FAQ ═══════════════════════════════ */

/* Mỗi câu trả lời phải đúng với mã nguồn Ở THỜI ĐIỂM NÀY (08/10). Hàm, không
   hằng: chữ đổi theo ngôn ngữ đang chọn. */
const HOI_DAP = (q = FREE.tanThu, w = FREE.tuan, v = HAN_MUC.vip, v7 = VIP_PLANS.VIP_7D.tran) => [
  [tr("FRACILE là gì?", "Qu'est-ce que FRACILE ?", "What is FRACILE?"),
   tr("Một nền tảng luyện thi tiếng Pháp DELF từ A1 đến B2 (và DALF C1): bài tập theo kỹ năng, đề thi thử có đồng hồ, lộ trình theo chủ đề và thẻ Flashcard do giáo viên soạn.",
      "Une plateforme de préparation au DELF du A1 au B2 (et au DALF C1) : exercices par compétence, examens blancs chronométrés, parcours thématique et flashcards créées par des enseignants.",
      "A French exam prep platform for DELF A1 to B2 (and DALF C1): skill-based exercises, timed mock exams, a topic-based path and teacher-made flashcards.")],
  [tr("Tạo tài khoản có mất phí không?", "La création de compte est-elle payante ?", "Is creating an account free?"),
   tr("Không. Bạn tự đăng ký bằng email, tài khoản Google hoặc Facebook. Phần lớn bài tập miễn phí; một số bài nâng cao là bài trả phí và có ghi rõ trên thẻ bài.",
      "Non. Inscrivez-vous avec un e-mail, un compte Google ou Facebook. La plupart des exercices sont gratuits ; certains exercices avancés sont payants et clairement signalés.",
      "Yes. Sign up with an email, a Google or a Facebook account. Most exercises are free; some advanced ones are paid and clearly marked.")],
  [tr("Điểm thi thử có phải điểm DELF chính thức không?", "La note de l'examen blanc est-elle une note officielle du DELF ?", "Is the mock exam score an official DELF score?"),
   tr("Không. Đề thi thử mô phỏng cấu trúc và thời gian của kỳ thi thật, nhưng điểm ở đây chỉ để bạn tự đánh giá. Điểm DELF chính thức chỉ do các trung tâm khảo thí được công nhận cấp.",
      "Non. L'examen blanc reproduit la structure et la durée du vrai examen, mais la note sert seulement à vous situer. Seuls les centres d'examen agréés délivrent une note officielle.",
      "No. Mock exams mirror the real exam's structure and timing, but the score is only for self-assessment. Only accredited exam centres issue official DELF scores.")],
  [tr("Ai chấm bài của tôi?", "Qui corrige mes réponses ?", "Who grades my work?"),
   tr("Trắc nghiệm, điền từ, chia động từ, đúng/sai, bảng, sắp xếp câu và ghép cặp được máy chủ chấm ngay khi bạn nộp. Bài viết trong bài thi thử được AI chấm tự động theo thang DELF của đúng trình độ, kèm phiếu nhận xét theo từng tiêu chí; đó là điểm phần viết. Bài viết luyện tập thì bạn tự chấm và có thể xin AI gợi ý. Lượt AI chấm bài của từng loại tài khoản có ở câu « Tài khoản miễn phí được dùng AI và thi thử bao nhiêu? ». Điểm do AI chấm có thể sai và không phải điểm DELF chính thức.",
      "QCM, textes à trous, conjugaison, vrai/faux, tableaux, phrases à remettre en ordre et appariements sont corrigés par le serveur dès l'envoi. La production écrite d'un examen blanc est corrigée automatiquement par l'IA avec la grille DELF du niveau, avec une fiche d'évaluation par critère ; c'est la note de l'écrit. À l'entraînement, vous vous auto-évaluez et pouvez demander une proposition à l'IA. Le nombre de corrections par type de compte est indiqué à la question « Que comprend le compte gratuit ? ». La note de l'IA peut se tromper et n'est pas une note officielle.",
      "Multiple choice, gap fills, conjugation, true/false, tables, sentence ordering and matching are graded by the server the moment you submit. Writing in a mock exam is graded automatically by AI against the DELF grid for that level, with a per-criterion assessment sheet; that is the writing score. In practice you self-assess and can ask the AI for a suggestion. How many gradings each account gets is under « What does a free account include? ». AI scores can be wrong and are not official.")],
  [tr("Bài nói có được chấm điểm không?", "La production orale est-elle notée ?", "Is speaking scored?"),
   tr("Trong bài thi thử: có. Bạn tự chấm bài nói theo grille DELF chính thức của đúng trình độ, AI gợi ý điểm từng tiêu chí và bạn bấm « dùng số này » nếu đồng ý; điểm đó tính vào tổng /100. Bỏ phần nói ở màn chờ thì tổng là /75. Khi luyện tập: không có điểm, bạn ghi âm để nghe lại và có thể bấm « AI nhận xét ». Không có mic vẫn luyện được: chọn « Thi tiêu chuẩn » rồi trả lời giám khảo bằng bàn phím.",
      "À l'examen blanc : oui. Vous vous auto-évaluez avec la grille DELF officielle du niveau, l'IA propose une note par critère que vous validez avec « utiliser ce nombre » ; elle compte dans le total sur 100 (sur 75 si vous retirez l'oral). À l'entraînement : pas de note, vous vous enregistrez et pouvez demander l'« Avis de l'IA ». Sans micro, choisissez « Examen standard » et répondez à l'examinateur au clavier.",
      "In a mock exam: yes. You self-assess with the official DELF grid for the level, the AI suggests a score per criterion that you accept with « use this number »; it counts towards the total out of 100 (out of 75 if you skip speaking). In practice: no score, you record yourself and can ask for « AI feedback ». No microphone? Pick « Standard exam » and answer the examiner with the keyboard.")],
  [tr("Phần nghe trong thi thử diễn ra thế nào?", "Comment se passe la compréhension orale à l'examen blanc ?", "How does listening work in a mock exam?"),
   tr("Như phòng thi thật: mỗi bài nghe là một file gồm 30 giây đọc câu hỏi, lượt nghe 1, 30 giây nghỉ, lượt nghe 2 và 30 giây hoàn thành. Bạn bấm phát một lần, không tạm dừng hay tua lại được. Số lần phát được đếm ở máy chủ.",
      "Comme à l'examen : chaque enregistrement contient 30 secondes de lecture des questions, une 1re écoute, 30 secondes de pause, une 2e écoute et 30 secondes pour compléter. Vous le lancez une seule fois, sans pause ni retour. Les lectures sont comptées par le serveur.",
      "Like the real exam: each recording includes 30 seconds to read the questions, a 1st listening, a 30-second pause, a 2nd listening and 30 seconds to finish. You play it once, with no pausing or rewinding. Plays are counted on the server.")],
  [tr("Tài khoản miễn phí được dùng AI và thi thử bao nhiêu?", "Que comprend le compte gratuit ?", "What does a free account include?"),
   tr(`Tài khoản mới được tặng ${q.noi} buổi Thi Nói AI và ${q.viet} bài Chấm Viết AI Full. Sau đó mỗi tuần có ${w.thiCaDe} đề thi thử Full, ${w.viet} bài Viết AI và ${w.noi} buổi Nói AI miễn phí, mở lại lúc 0 giờ thứ Hai theo giờ Việt Nam. Thi lẻ Nghe CO và Đọc CE miễn phí không giới hạn lượt, trên các đề mở cho tài khoản miễn phí. Lượt thi cả đề chỉ bị tính khi bạn đã nộp ít nhất 1 kỹ năng hoặc làm bài trên ${FREE.phutTinhLuot} phút: lỡ bấm vào rồi thoát ra ngay sẽ không bị mất lượt. VIP thi không giới hạn, mỗi ngày ${v.viet} bài Viết và ${v.noi} buổi Nói với AI (Pass 7 ngày: ${v7.viet} bài Viết và ${v7.noi} buổi Nói cho cả gói).`,
      `Un nouveau compte reçoit ${q.noi} oraux et ${q.viet} écrits corrigés par l'IA. Ensuite, chaque semaine : ${w.thiCaDe} examens blancs complets, ${w.viet} écrits et ${w.noi} oraux avec l'IA, renouvelés le lundi à minuit, heure du Vietnam. Les épreuves isolées de CO et de CE sont gratuites et illimitées, sur les sujets ouverts aux comptes gratuits. Un examen complet n'est décompté que si vous avez rendu au moins une épreuve ou travaillé plus de ${FREE.phutTinhLuot} minutes : entrer par erreur et ressortir aussitôt ne coûte rien. En VIP : examens illimités, ${v.viet} écrits et ${v.noi} oraux avec l'IA par jour (Pass 7 jours : ${v7.viet} écrits et ${v7.noi} oraux pour toute la durée).`,
      `A new account gets ${q.noi} AI speaking sessions and ${q.viet} full AI writing gradings. After that, every week: ${w.thiCaDe} full mock exams, ${w.viet} AI writing gradings and ${w.noi} AI speaking sessions, renewed on Monday at midnight, Vietnam time. Single-skill Listening (CO) and Reading (CE) are free and unlimited, on exams open to free accounts. A full exam only counts once you've submitted at least one skill or worked for more than ${FREE.phutTinhLuot} minutes: opening it by mistake and leaving right away costs nothing. VIP: unlimited exams, ${v.viet} texts and ${v.noi} speaking sessions with AI a day (7-day Pass: ${v7.viet} texts and ${v7.noi} sessions in total).`)],
  [tr("Làm sao để mở khoá bài trả phí?", "Comment débloquer un exercice payant ?", "How do I unlock a paid exercise?"),
   tr("Có hai cách. Đổi 100 XP để mở vĩnh viễn một bài, tối đa 3 lần mỗi tuần. Hoặc đăng ký gói VIP để mở tất cả bài trả phí trong thời hạn gói. Bài bạn đã mua trước đây vẫn mở như cũ.",
      "Deux façons : échanger 100 XP pour débloquer un exercice définitivement, jusqu'à 3 fois par semaine, ou prendre l'offre VIP, qui ouvre tous les exercices payants pendant sa durée. Les exercices déjà achetés restent ouverts.",
      "Two ways: spend 100 XP to unlock an exercise for good, up to 3 times a week, or get VIP, which opens every paid exercise while your plan lasts. Exercises you already bought stay open.")],
  [tr("XP là gì và nhận XP thế nào?", "Que sont les XP et comment les gagner ?", "What is XP and how do I earn it?"),
   tr("XP là điểm kinh nghiệm do máy chủ cộng. Bạn nhận XP khi hoàn thành một bài lần đầu (10 XP cộng 1 XP mỗi điểm), qua một màn Lộ trình lần đầu (5 XP, thử thách cuối chủ đề 15 XP), điểm danh mỗi ngày (5 XP), chơi trò chơi (tối đa 5 XP mỗi ván, 6 ván đầu trong ngày) và làm bài nhỏ trong Giáo trình (tối đa 3 XP). Tất cả cộng lại tối đa 60 XP mỗi ngày và 300 XP mỗi tuần. Giữ chuỗi 7, 30, 100 ngày được thưởng thêm 30, 100, 300 XP, không tính vào giới hạn đó. Bấm vào số XP ở góc trên để xem ví và mở Tiệm Quà Léon. Ở đó bạn đổi được Đá Đóng Băng (120 XP), khôi phục chuỗi vừa đứt (350 XP), vé thi Nói với AI (180 XP), vé AI chấm bài Viết (150 XP), vé mở một bài trả phí hoặc thêm một lượt thi cả đề (100 XP), khung ảnh và danh hiệu (400 đến 3.000 XP). Ba loại vé dành cho tài khoản miễn phí vì VIP đã mở sẵn. Bảng xếp hạng bạn bè có hai bảng: XP tuần này, bắt đầu lại mỗi thứ Hai, và tổng XP đã kiếm. Đổi quà không làm giảm cấp XP hay thứ hạng của bạn. XP không đổi được ra tiền, gói VIP hay mã giảm giá.",
      "Les XP sont des points d'expérience ajoutés par le serveur : 10 XP + 1 XP par point pour un premier exercice terminé, 5 XP par étape du parcours (15 XP pour le défi final), 5 XP de présence quotidienne, jusqu'à 5 XP par partie de jeu (6 premières parties du jour) et jusqu'à 3 XP par mini-exercice du manuel. Maximum 60 XP par jour et 300 par semaine au total. Séries de 7, 30, 100 jours : +30, +100, +300 XP, hors limite. Cliquez sur vos XP en haut de l'écran pour ouvrir la boutique de Léon : Pierre de gel (120 XP), réparation d'une série (350 XP), oral avec l'IA (180 XP), écrit corrigé par l'IA (150 XP), exercice payant ou examen complet de plus (100 XP), cadres et titres (400 à 3 000 XP). Les trois tickets sont réservés aux comptes gratuits, car le VIP les inclut. Le classement entre amis a deux tableaux : les XP de la semaine, remis à zéro chaque lundi, et le total gagné. Un échange ne fait baisser ni votre rang XP ni votre place au classement. Les XP ne se convertissent ni en argent, ni en VIP, ni en code promo.",
      "XP are experience points added by the server: 10 XP + 1 XP per point for a first completed exercise, 5 XP per path level (15 XP for the final challenge), 5 XP daily check-in, up to 5 XP per game round (first 6 rounds of the day) and up to 3 XP per coursebook mini-exercise. The total is capped at 60 XP a day and 300 a week. 7, 30, 100-day streaks give +30, +100, +300 XP on top of the cap. Tap your XP at the top of the screen to open Léon's Gift Shop: Freeze Stone (120 XP), streak repair (350 XP), AI speaking exam (180 XP), AI-marked text (150 XP), one paid exercise or one more full exam (100 XP), frames and titles (400 to 3,000 XP). The three tickets are for free accounts, because VIP already includes them. The friends leaderboard has two boards: this week's XP, which resets every Monday, and total XP earned. Spending never lowers your XP rank or your place on the leaderboard. XP can't be turned into money, VIP or discount codes.")],
  [tr("Gói VIP là gì?", "Qu'est-ce que l'offre VIP ?", "What is VIP?"),
   tr(`${dongGiaVip()}. So sánh bốn gói ở trang Bảng giá. Gói 30 ngày trở lên: mở mọi bài trả phí và đề thi thử, vào thẳng mọi kỹ năng nhỏ trong Luyện tập, không giới hạn lượt thi thử, mỗi ngày ${v.viet} bài Viết và ${v.noi} buổi Nói với AI, có huy hiệu vương miện trên ảnh đại diện. Pass 7 ngày mỗi tài khoản mua một lần, có ${v7.viet} bài Viết và ${v7.noi} buổi Nói với AI cho cả gói. Gia hạn khi còn hạn thì số ngày mới được cộng nối tiếp. Hết hạn thì bài trả phí tự khoá lại, không tự trừ tiền.`,
      `${dongGiaVip()}. Comparez les quatre offres sur la page Tarifs. À partir de 30 jours : tous les exercices payants et examens blancs, accès direct à toutes les sous-compétences de l'entraînement, examens illimités, ${v.viet} écrits et ${v.noi} oraux avec l'IA par jour, badge couronne sur l'avatar. Le Pass 7 jours s'achète une seule fois par compte et comprend ${v7.viet} écrits et ${v7.noi} oraux avec l'IA. Prolonger avant la fin ajoute les nouveaux jours à la suite. À l'expiration, les exercices payants se reverrouillent, sans prélèvement automatique.`,
      `${dongGiaVip()}. Compare the four plans on the Pricing page. From 30 days up: every paid exercise and mock exam, direct access to every practice sub-skill, unlimited mock exams, ${v.viet} texts and ${v.noi} speaking sessions with AI a day, and a crown badge on your avatar. The 7-day Pass can be bought once per account and includes ${v7.viet} texts and ${v7.noi} speaking sessions with AI. Renewing early adds the new days on top. When it expires, paid content locks again, with no automatic charge.`)],
  [tr("Chuỗi ngày học được tính ra sao?", "Comment la série de jours est-elle calculée ?", "How is the study streak counted?"),
   tr("Mỗi ngày nộp ít nhất một bài thì chuỗi tăng một ngày, theo giờ Việt Nam. Hôm nay chưa học thì chuỗi vẫn giữ tới nửa đêm. Lỡ một ngày thì một viên Đá Đóng Băng tự dùng để giữ chuỗi; hết đá thì chuỗi đứt. Tài khoản mới có sẵn 1 viên, đầu tháng mà túi trống thì nhận lại 1 viên, đổi thêm bằng 120 XP một viên, giữ tối đa 3 viên. Chuỗi từ 5 ngày vừa đứt thì khôi phục được bằng 350 XP trong 24 giờ, mỗi tháng một lần. Chuỗi tính ở máy chủ.",
      "Chaque jour avec au moins un exercice rendu ajoute un jour, heure du Vietnam. La série tient jusqu'à minuit. Un jour manqué utilise automatiquement une Pierre de gel ; sans pierre, la série se casse. Un nouveau compte en a 1 ; si vous n'en avez plus, 1 est offerte au début du mois ; chacune coûte 120 XP, 3 au maximum. Une série d'au moins 5 jours qui vient de se casser se répare pour 350 XP dans les 24 heures, une fois par mois. Elle est calculée par le serveur.",
      "Each day you submit at least one exercise adds a day, Vietnam time. The streak holds until midnight. A missed day automatically uses a Freeze Stone; with none left, the streak breaks. New accounts start with 1; if you run out, you get 1 back at the start of the month; extra stones cost 120 XP each, 3 at most. A streak of 5 days or more that just broke can be repaired for 350 XP within 24 hours, once a month. It's calculated on the server.")],
  [tr("Theo dõi bạn học là gì?", "Suivre un camarade, c'est quoi ?", "What does following a classmate do?"),
   tr("Tìm bạn học theo tên hoặc @username (hoặc chọn trong phần gợi ý) để theo dõi, rồi thấy hôm nay bạn đó đã học chưa và đang online hay không. Người khác chỉ thấy tên hiển thị, @username, ảnh đại diện; bạn có thể ẩn trạng thái online.",
      "Cherchez un camarade par son nom ou son @username (ou dans les suggestions) pour le suivre et voir s'il a étudié aujourd'hui et s'il est en ligne. Les autres ne voient que votre nom, @username et avatar ; vous pouvez masquer votre statut en ligne.",
      "Search for a classmate by name or @username (or pick from suggestions) to follow them and see whether they studied today and whether they're online. Others only see your display name, @username and avatar; you can hide your online status.")],
  [tr("Mời bạn học thì được gì?", "Que gagne-t-on en invitant un ami ?", "What do I get for inviting a friend?"),
   tr(`Link mời của bạn là fracile.vn/r/ kèm tên người dùng của bạn. Khi bạn mới đăng ký qua link mời của bạn và làm xong bài đầu tiên một cách nghiêm túc, cả hai được +${MOI_BAN.ngayVip} ngày VIP và +${MOI_BAN.xp} XP. Từ bạn thứ ${MOI_BAN.tranBan + 1} trở đi, bạn nhận +${MOI_BAN.xpSauTran} XP cho mỗi người, còn bạn mới vẫn nhận đủ quà. Bài bỏ trống hoặc làm cho có thì chưa tính. Một người chỉ nhận lời mời một lần, khi mới tạo tài khoản. VIP được tặng có số lượt AI như gói 7 ngày: ${v7.viet} bài Viết và ${v7.noi} buổi Nói cho mỗi đợt ${MOI_BAN.ngayVip} ngày.`,
      `Votre lien d'invitation est fracile.vn/r/ suivi de votre nom d'utilisateur. Quand un nouvel inscrit arrive par votre lien et termine sérieusement son premier exercice, vous recevez tous les deux +${MOI_BAN.ngayVip} jours VIP et +${MOI_BAN.xp} XP. À partir du ${MOI_BAN.tranBan + 1}e ami, vous recevez +${MOI_BAN.xpSauTran} XP par personne et votre ami garde son cadeau complet. Un exercice rendu vide ou bâclé ne compte pas. L'invitation ne s'accepte qu'une fois, à la création du compte. Le VIP offert comprend autant d'IA que l'offre 7 jours : ${v7.viet} écrits et ${v7.noi} oraux par période de ${MOI_BAN.ngayVip} jours.`,
      `Your invite link is fracile.vn/r/ followed by your username. When someone new signs up through your link and seriously completes their first exercise, you both get +${MOI_BAN.ngayVip} VIP days and +${MOI_BAN.xp} XP. From friend number ${MOI_BAN.tranBan + 1} on, you get +${MOI_BAN.xpSauTran} XP per person and your friend still gets the full gift. Blank or token attempts don't count. An invite can be accepted only once, when the account is new. Gifted VIP includes the same AI allowance as the 7-day plan: ${v7.viet} texts and ${v7.noi} speaking sessions per ${MOI_BAN.ngayVip}-day period.`)],
  [tr("Tôi có tự tạo Flashcard được không?", "Puis-je créer mes propres flashcards ?", "Can I make my own flashcards?"),
   tr("Có. Vào Học tập, tab Flashcard, chọn « Thẻ của tôi » rồi nhập từ và nghĩa. Bạn cũng luyện được các bộ thẻ giáo viên soạn sẵn; lịch ôn đưa lại đúng những thẻ bạn sắp quên.",
      "Oui. Dans Apprendre, onglet Flashcard, choisissez « Mes cartes », puis saisissez le mot et son sens. Vous pouvez aussi réviser les paquets créés par les enseignants ; la révision espacée vous repropose les cartes au bon moment.",
      "Yes. Go to Learn, open the Flashcard tab, choose “My cards”, then enter the word and its meaning. You can also practise teacher-made decks; spaced review brings back the cards you're about to forget.")],
  [tr("Tôi quên mật khẩu thì làm sao?", "J'ai oublié mon mot de passe", "I forgot my password"),
   tr("Bấm « Quên mật khẩu? » ở trang đăng nhập và nhập email; liên kết đặt lại sẽ được gửi tới hộp thư. Đăng nhập bằng Google hoặc Facebook thì không cần mật khẩu.",
      "Cliquez sur « Mot de passe oublié ? » et saisissez votre e-mail ; un lien de réinitialisation vous sera envoyé. Avec Google ou Facebook, pas besoin de mot de passe.",
      "Click « Forgot password? » on the sign-in page and enter your email; a reset link will be sent. With Google or Facebook sign-in you don't need a password.")],
  [tr("Dữ liệu của tôi được dùng vào việc gì?", "À quoi servent mes données ?", "What is my data used for?"),
   tr("Chỉ để vận hành việc học của bạn. Không bán dữ liệu, không dùng công cụ quảng cáo hay theo dõi. Chi tiết ở trang Chính sách bảo mật.",
      "Uniquement à faire fonctionner votre apprentissage. Aucune revente, aucun outil publicitaire ni de suivi. Détails dans la politique de confidentialité.",
      "Only to run your learning. No selling, no advertising or tracking tools. Details in the privacy policy.")],
  [tr("Tôi muốn hỏi thêm thì liên hệ ở đâu?", "Où poser d'autres questions ?", "Where can I ask more questions?"),
   tr(`Điền form Liên hệ ở cuối trang này, hoặc viết thư tới ${EMAIL_LIEN_HE}.`,
      `Remplissez le formulaire Contact en bas de cette page, ou écrivez à ${EMAIL_LIEN_HE}.`,
      `Fill in the Contact form at the bottom of this page, or email ${EMAIL_LIEN_HE}.`)],
];

/* Sở hữu trí tuệ (28/10, theo chủ dự án). Chỉ nói điều đúng với dự án: đề thi thử
   soạn theo KHUÔN DELF, không chép đề thật; audio luyện nghe là giọng tổng hợp; không
   tuyên bố đã đăng ký bản quyền hay nhãn hiệu ở đâu. */
const HOI_DAP_BAN_QUYEN = () => [
  [tr("Bài tập và đề thi trên FRACILE thuộc về ai?", "À qui appartiennent les exercices et sujets ?", "Who owns the exercises and exams?"),
   tr("Thuộc về FRACILE hoặc giáo viên soạn ra chúng. Trả phí hay đổi XP chỉ mở quyền dùng để tự học, không chuyển quyền sở hữu. Phạm vi đầy đủ ở mục 5 trang Điều khoản sử dụng.",
      "À FRACILE ou aux enseignants qui les ont créés. Payer ou dépenser des XP ouvre un droit d'usage pour apprendre, pas de propriété. Le détail figure à l'article 5 des Conditions d'utilisation.",
      "To FRACILE or the teachers who made them. Paying or spending XP grants a right to use them for study, not ownership. Full scope in section 5 of the Terms of use.")],
  [tr("Tôi có được chia sẻ, chụp lại hay đăng bài tập lên nơi khác không?", "Puis-je partager ou republier les exercices ?", "Can I share or repost the exercises?"),
   tr("Bạn được ghi chép và in ra để tự học. Không được sao chép, chụp màn hình hàng loạt, tải hoặc trích xuất tự động, bán lại, đăng lên mạng xã hội, nhóm học, trang web hay ứng dụng khác, hoặc dùng để soạn tài liệu, khoá học thương mại khi chưa có đồng ý bằng văn bản. Chia sẻ một vài câu để hỏi bài thì được, miễn ghi rõ nguồn FRACILE. Nội dung trả phí thì không được chia sẻ dưới bất kỳ hình thức nào.",
      "Vous pouvez prendre des notes et imprimer pour vous entraîner. Interdit sans accord écrit : copier, faire des captures en masse, télécharger ou extraire automatiquement, revendre, republier sur réseaux sociaux, groupes, sites ou applis, ou s'en servir pour des supports ou cours commerciaux. Citer quelques questions pour demander de l'aide est permis avec la mention FRACILE. Les contenus payants ne se partagent pas.",
      "You may take notes and print for your own study. Without written permission you may not copy, mass-screenshot, download or scrape, resell, repost on social media, groups, websites or apps, or use them for commercial materials or courses. Quoting a few questions to ask for help is fine if you credit FRACILE. Paid content may not be shared in any form.")],
  [tr("Léon là ai, tôi có được dùng hình Léon không?", "Qui est Léon ? Puis-je utiliser son image ?", "Who is Léon? Can I use his image?"),
   tr("Léon là linh vật của FRACILE. Tên, hình vẽ, các sticker và tính cách của Léon là tài sản của FRACILE. Bạn được dùng sticker Léon ngay trong ứng dụng, và chia sẻ ảnh chụp kết quả học có Léon cho bạn bè. Không được cắt hình Léon ra để in ấn, làm sản phẩm, logo, ảnh đại diện cho trang khác, quảng cáo, hay đưa vào công cụ tạo ảnh AI để làm nhân vật giống Léon.",
      "Léon est la mascotte de FRACILE. Son nom, ses dessins, ses stickers et sa personnalité appartiennent à FRACILE. Vous pouvez utiliser ses stickers dans l'appli et partager une capture de vos résultats avec Léon. Interdit : l'extraire pour imprimer, créer des produits, logos, avatars d'autres pages, publicités, ou le soumettre à une IA pour créer un personnage similaire.",
      "Léon is FRACILE's mascot. His name, drawings, stickers and personality belong to FRACILE. You may use Léon stickers inside the app and share screenshots of your results featuring him. You may not extract him for printing, merchandise, logos, avatars for other pages, ads, or feed him to an AI image tool to make a look-alike.")],
  [tr("Đề thi thử có phải đề DELF thật không? FRACILE có liên quan tới DELF chính thức không?", "Les examens blancs sont-ils de vrais sujets DELF ?", "Are mock exams real DELF papers?"),
   tr("Không. Đề thi thử được FRACILE tự soạn theo cấu trúc, thời gian và thang điểm công khai của kỳ thi, không chép nội dung đề thật. DELF và DALF là các bằng do Bộ Giáo dục Pháp cấp, tổ chức qua France Éducation international; FRACILE là dịch vụ luyện thi độc lập, không liên kết và không được các tổ chức này bảo trợ. Tên DELF, DALF chỉ dùng để mô tả kỳ thi bạn đang luyện.",
      "Non. Les examens blancs sont rédigés par FRACILE d'après la structure, la durée et le barème publics de l'examen, sans reprendre de vrais sujets. Le DELF et le DALF sont des diplômes du ministère français de l'Éducation, gérés par France Éducation international ; FRACILE est un service indépendant, sans lien ni parrainage avec ces organismes. Ces noms ne servent qu'à désigner l'examen préparé.",
      "No. Mock exams are written by FRACILE following the exam's public structure, timing and scoring, without copying real papers. DELF and DALF are diplomas of the French Ministry of Education, run by France Éducation international; FRACILE is an independent prep service, not affiliated with or endorsed by them. The names are used only to describe the exam you are preparing for.")],
  [tr("Bài viết, bản ghi âm của tôi thuộc về ai?", "À qui appartiennent mes textes et enregistrements ?", "Who owns my writing and recordings?"),
   tr("Vẫn là của bạn. Khi nộp, bạn cho phép FRACILE lưu và xử lý chúng (kể cả gửi cho dịch vụ AI để chấm, nhận xét, viết bài mẫu) chỉ nhằm phục vụ việc học của chính bạn. FRACILE không đăng công khai hay dùng bài của bạn làm tài liệu cho người khác khi chưa hỏi bạn.",
      "Ils restent à vous. En les envoyant, vous autorisez FRACILE à les stocker et les traiter (y compris via l'IA pour corriger, commenter ou rédiger un modèle) uniquement pour votre apprentissage. FRACILE ne les publie pas et ne les réutilise pas pour d'autres sans vous demander.",
      "They stay yours. By submitting them you let FRACILE store and process them (including sending them to the AI service for grading, feedback or model answers) only for your own learning. FRACILE won't publish them or reuse them for others without asking you.")],
  [tr("Tôi thấy nội dung FRACILE bị đăng lại ở nơi khác, hoặc FRACILE dùng nội dung của tôi?", "Contenu FRACILE republié ailleurs, ou mon contenu utilisé ?", "Found FRACILE content reposted, or my content used?"),
   tr("Hãy gửi email kèm đường dẫn và mô tả ngắn tới địa chỉ ở cuối trang. Nếu bạn là tác giả và cho rằng một nội dung trên FRACILE vi phạm quyền của bạn, chúng tôi sẽ xem xét và gỡ nội dung đó trong lúc xác minh.",
      "Écrivez-nous avec le lien et une brève description à l'adresse en bas de page. Si vous êtes auteur et pensez qu'un contenu FRACILE enfreint vos droits, nous l'examinerons et le retirerons le temps de vérifier.",
      "Email us the link and a short description at the address at the bottom. If you are an author and believe content on FRACILE infringes your rights, we will review it and take it down while we verify.")],
];

/* Giao diện FAQ (28/10, theo apple-design-skill): tiêu đề lớn, ô tìm kiếm đặt ngay đầu
   (tìm kiếm quan trọng thì không giấu), câu hỏi gom thành danh sách nhóm bo góc kiểu
   « inset grouped », mỗi dòng mở/đóng tại chỗ (tiết lộ dần thay vì bày hết chữ). Nhóm
   theo CHỈ SỐ trong HOI_DAP, nên thêm câu mới ở đó thì nhớ xếp vào nhóm ở đây. */
const NHOM_FAQ = () => [
  [tr("Bắt đầu", "Pour commencer", "Getting started"), [0, 1, 13, 14]],
  [tr("Thi thử và chấm bài", "Examens et correction", "Exams and grading"), [2, 3, 4, 5, 6], tr("Thi thử & Chấm bài", "Examens & correction", "Exams & grading")],
  [tr("Thanh toán, XP và VIP", "Paiement, XP et VIP", "Payment, XP and VIP"), [7, 8, 9], tr("Thanh toán, XP & VIP", "Paiement, XP & VIP", "Payment, XP & VIP")],
  [tr("Học mỗi ngày", "Apprendre au quotidien", "Daily learning"), [10, 11, 12]],
  [tr("Dữ liệu và liên hệ", "Données et contact", "Data and contact"), [15, 16], tr("Dữ liệu & Liên hệ", "Données & contact", "Data & contact")],
];
const boDau = (s) => String(s).normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/gi, "d").toLowerCase();

/* Mỗi câu một thẻ; câu đang mở có viền và vòng sáng màu chính (21/12). */
function DongHoi({ hoi, dap, mo, onDoi, o = false }) {
  return (
    <li className={`overflow-hidden rounded-2xl border border-solid bg-surface transition-[border-color,box-shadow] duration-200 ${mo ? "border-primary/40 shadow-md ring-2 ring-primary/15" : "border-line shadow-sm hover:border-primary/30"}`}>
      <button type="button" onClick={onDoi} aria-expanded={mo}
        className="flex min-h-[52px] w-full cursor-pointer items-center gap-3 border-0 bg-transparent px-4 py-3 text-left font-sans text-[15px] font-bold text-ink transition-[background-color,transform] duration-150 hover:bg-surface2/60 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary/40">
        {o && <span aria-hidden className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl text-white shadow-md transition-transform duration-200 bg-gradient-to-br from-teal-700 to-blue-700 ${mo ? "scale-105" : ""}`}><CircleHelp size={19} /></span>}
        <span className="flex-1">{hoi}</span>
        <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-full transition-colors ${mo ? "bg-primary text-white" : "bg-surface2 text-soft"}`}>
          <ChevronRight size={16} aria-hidden className={`transition-transform duration-200 motion-reduce:transition-none ${mo ? "rotate-90" : ""}`} />
        </span>
      </button>
      {/* Mở/đóng trượt mượt bằng grid-rows 0fr ↔ 1fr (đo được chiều cao tự nhiên, không cần JS). */}
      <div className={`grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(.23,1,.32,1)] motion-reduce:transition-none ${mo ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`} aria-hidden={!mo}>
        <p className="m-0 min-h-0 overflow-hidden px-4 text-[15px] leading-relaxed text-soft"><span className={`block pb-4 ${o ? "pl-[52px]" : ""}`}>{dap}</span></p>
      </div>
    </li>
  );
}

/* FAQ (21/12): bản công khai có sân khấu + ô tìm, dải lọc chủ đề, và khối liên hệ hai
   cột. Bản trongApp (mở từ thanh bên học sinh) giữ khung gọn, không thanh trên/chân trang. */
export function TrangFAQ({ trongApp = false, lang, langs, onLang }) {
  const { pathname, search } = useLocation();
  const [q, setQ] = useState(() => new URLSearchParams(search).get("q") ?? "");   // ?q= mở sẵn câu cần tìm (Tiệm Quà trỏ tới)
  const [chon, setChon] = useState(null);
  const [mo, setMo] = useState(() => new Set());
  const tieuDe = tr("Câu hỏi thường gặp", "Questions fréquentes", "Frequently asked questions");
  useSeo({ tieuDe: `${tieuDe} · FRACILE`, moTa: `${tieuDe} của FRACILE, nền tảng học tiếng Pháp và luyện thi DELF bằng tiếng Việt.`, duongDan: pathname });
  const hd = HOI_DAP();
  const nhom = [...NHOM_FAQ().map(([ten, ids, ngan]) => [ten, ids.map((i) => hd[i]).filter(Boolean), ngan]),
    [tr("Bản quyền và sở hữu trí tuệ", "Droits d'auteur et propriété intellectuelle", "Copyright and intellectual property"), HOI_DAP_BAN_QUYEN(), tr("Bản quyền", "Droits d'auteur", "Copyright")]];
  const k = boDau(q.trim());
  const loc = nhom.filter(([ten]) => !chon || chon === ten)
    /* Khớp tên nhóm (« thanh toán ») thì giữ cả nhóm. */
    .map(([ten, ds, ngan]) => [ten, !k || boDau(`${ten} ${ngan ?? ""}`).includes(k) ? ds : ds.filter(([h, d]) => boDau(h).includes(k) || boDau(d).includes(k))]).filter(([, ds]) => ds.length);
  const doi = (h) => setMo((s) => { const n = new Set(s); n.has(h) ? n.delete(h) : n.add(h); return n; });

  const oTim = (sang) => (
    <label className={`flex items-center gap-2 rounded-2xl px-3 ${sang ? "h-14 bg-white text-slate-500 shadow-[0_20px_50px_rgba(15,23,42,0.28)] focus-within:ring-4 focus-within:ring-sky-300/40" : "h-11 bg-surface2 text-soft focus-within:ring-2 focus-within:ring-primary/40"}`}>
      <Search size={sang ? 20 : 17} aria-hidden className={`shrink-0 ${sang ? "text-primary" : ""}`} />
      <input data-no-global-accent="true" type="text" enterKeyHint="search" value={q} onChange={(e) => setQ(e.target.value)}
        placeholder={tr("Tìm câu hỏi...", "Rechercher une question...", "Search questions...")}
        aria-label={tr("Tìm câu hỏi", "Rechercher une question", "Search questions")}
        className={`h-full w-full border-0 bg-transparent font-sans outline-none ${sang ? "text-base text-slate-900 placeholder:text-slate-500 sm:text-lg" : "text-[15px] text-ink placeholder:text-soft"}`} />
      {q && <button type="button" onClick={() => setQ("")} aria-label={tr("Xoá", "Effacer", "Clear")} className="cursor-pointer border-0 bg-transparent p-1 text-inherit"><X size={17} /></button>}
    </label>
  );

  const loc_chu_de = (
    <div className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 pb-1 md:flex-wrap md:overflow-visible" role="group" aria-label={tr("Lọc theo chủ đề", "Filtrer par thème", "Filter by topic")}>
      {[[null, tr("Tất cả", "Tout", "All")], ...nhom.map(([ten, , ngan]) => [ten, ngan || ten])].map(([ma, ten]) => (
        <button key={ma ?? "tat-ca"} type="button" aria-pressed={chon === ma} onClick={() => setChon(ma)}
          className={`shrink-0 cursor-pointer whitespace-nowrap rounded-full border border-solid px-4 py-1.5 font-sans text-sm font-extrabold transition-all ${chon === ma ? "border-primary bg-primary text-white shadow-md shadow-primary/25" : "border-line bg-surface text-ink hover:-translate-y-0.5 hover:border-primary/50"}`}>{ten}</button>
      ))}
    </div>
  );

  const danhSach = (
    <>
      {loc.length === 0 && <p className="m-0 py-6 text-center text-[15px] text-soft">{q ? tr(`Không có câu nào khớp « ${q} ».`, `Aucune question ne correspond à « ${q} ».`, `No question matches “${q}”.`) : tr("Chưa có câu hỏi nào trong mục này.", "Aucune question dans ce thème.", "No question in this topic.")}</p>}
      {loc.map(([ten, ds]) => (
        <section key={ten} className="mt-8 first:mt-6">
          <h2 className="m-0 mb-3 text-xs font-extrabold uppercase tracking-wider text-soft">{ten}</h2>
          <ul className="m-0 grid list-none gap-2.5 p-0">
            {ds.map(([hoi, dap]) => <DongHoi key={hoi} hoi={hoi} dap={dap} mo={!!k || mo.has(hoi)} onDoi={() => doi(hoi)} o={trongApp} />)}
          </ul>
        </section>
      ))}
    </>
  );

  if (trongApp) {
    return (
      <div data-no-global-accent="true" className="mx-auto max-w-3xl px-5 py-6">
        <DaiDauTrang kieu="tro_giup" cam="hoi" tieuDe={tieuDe}
          moTa={tr("Tìm nhanh câu trả lời, hoặc gửi câu hỏi cho chúng tôi ở cuối trang.", "Trouvez vite une réponse, ou écrivez-nous en bas de page.", "Find a quick answer, or write to us at the bottom of the page.")} />
        <div className="relative -mt-12 px-3 sm:px-8">{oTim(false)}</div>
        <div className="mt-4">{loc_chu_de}</div>
        {danhSach}
        <FormLienHe trang={pathname} />
      </div>
    );
  }

  return (
    <KhungCongKhai heroToi lang={lang} langs={langs} onLang={onLang}>
      <HeroCongKhai Icon={LifeBuoy} cam="mim-cuoi" nhan={tr("Trung tâm trợ giúp", "Centre d'aide", "Help centre")}
        tieuDe={tr("Câu hỏi thường gặp về FRACILE", "Questions fréquentes sur FRACILE", "FRACILE frequently asked questions")}
        moTa={tr("Cách thi thử, chấm bài, thanh toán, dữ liệu của bạn: mọi câu trả lời đối chiếu với cách FRACILE đang chạy.", "Examens blancs, correction, paiement, données : des réponses conformes au fonctionnement réel de FRACILE.", "Mock exams, grading, payment, your data: answers that match how FRACILE actually works.")}>
        <div className="max-w-2xl">{oTim(true)}</div>
      </HeroCongKhai>

      <main className="mx-auto max-w-4xl px-5 py-10">
        <div className="sticky top-16 z-30 -mx-5 bg-bg/90 px-5 py-3 backdrop-blur-xl">{loc_chu_de}</div>
        {danhSach}
      </main>

      {/* Khối liên hệ hai cột, cùng kiểu khối cuối trang chủ */}
      <section id="lien-he" className="mx-auto mt-10 grid max-w-6xl scroll-mt-24 items-stretch gap-6 px-5 lg:grid-cols-12">
        <HienDan className="relative flex flex-col overflow-hidden rounded-[2rem] bg-gradient-to-br from-indigo-600 via-primary to-sky-500 p-7 text-white shadow-[0_20px_50px_rgba(37,99,235,0.28)] lg:col-span-5">
          <span aria-hidden className="absolute -left-16 -top-16 h-48 w-48 rounded-full bg-white/10" />
          <div className="relative">
            <p className="m-0 text-2xl font-extrabold leading-snug" style={{ textWrap: "balance" }}>{tr("Chưa tìm thấy câu trả lời? Nhắn cho đội ngũ FRACILE nhé!", "Pas de réponse ? Écrivez à l'équipe FRACILE !", "Didn't find your answer? Message the FRACILE team!")}</p>
            <p className="m-0 mt-3 text-sm text-white/85">{tr("Góp ý, báo lỗi, thanh toán hay bản quyền: chúng tôi đọc mọi tin nhắn và trả lời qua email.", "Suggestion, bug, paiement ou droits : nous lisons chaque message et répondons par e-mail.", "Feedback, bugs, payment or copyright: we read every message and reply by email.")}</p>
            {EMAIL_LIEN_HE && <a href={`mailto:${EMAIL_LIEN_HE}`} className="mt-5 inline-flex items-center gap-2 rounded-2xl bg-white/15 px-4 py-2 text-sm font-bold text-white no-underline hover:bg-white/25"><Mail size={15} /> {EMAIL_LIEN_HE}</a>}
          </div>
          <Leon cam="phap" size={130} className="mcf-leon-bay relative mt-auto self-end pt-6 drop-shadow-[0_14px_20px_rgba(0,0,0,0.3)]" />
        </HienDan>
        <HienDan tre={65} className="rounded-[2rem] border border-solid border-line bg-surface p-6 shadow-sm sm:p-7 lg:col-span-7">
          <h2 className="m-0 mb-4 text-xl font-extrabold tracking-tight text-ink">{tr("Gửi tin nhắn", "Envoyer un message", "Send a message")}</h2>
          <FormLienHe trang={pathname} trongKhoi />
        </HienDan>
      </section>
    </KhungCongKhai>
  );
}

/* ═══════════════════════════ ĐIỀU KHOẢN ═══════════════════════════ */

export function TrangDieuKhoan({ lang, langs, onLang }) {
  return (
    <KhungPhapLy lang={lang} langs={langs} onLang={onLang} tieuDe={tr("Điều khoản sử dụng", "Conditions d'utilisation", "Terms of use")}>
      <Muc ten={tr("1. Về dịch vụ", "1. Le service", "1. The service")}>
        <P>{tr("FRACILE là nền tảng luyện thi tiếng Pháp DELF, do Đỗ Quốc Hùng xây dựng và vận hành. Khi tạo tài khoản hoặc sử dụng dịch vụ, bạn đồng ý với các điều khoản dưới đây.",
          "FRACILE est une plateforme de préparation au DELF, créée et exploitée par Đỗ Quốc Hùng. En créant un compte ou en utilisant le service, vous acceptez les conditions ci-dessous.",
          "FRACILE is a DELF French exam prep platform built and run by Đỗ Quốc Hùng. By creating an account or using the service, you agree to the terms below.")}</P>
      </Muc>

      <Muc ten={tr("2. Tài khoản", "2. Compte", "2. Account")}>
        <UL>
          <li>{tr("Bạn chịu trách nhiệm giữ bí mật thông tin đăng nhập của mình.", "Vous êtes responsable de la confidentialité de vos identifiants.", "You are responsible for keeping your sign-in details secret.")}</li>
          <li>{tr("Mỗi tài khoản dành cho một người học. Không chia sẻ tài khoản cho người khác dùng chung.", "Un compte par apprenant. Ne partagez pas votre compte.", "One account per learner. Don't share your account.")}</li>
          <li>{tr("Nếu bạn dưới 16 tuổi, cha mẹ hoặc người giám hộ cần biết và đồng ý cho bạn sử dụng dịch vụ.", "Si vous avez moins de 16 ans, un parent ou tuteur doit être informé et donner son accord.", "If you are under 16, a parent or guardian must know about and agree to your use of the service.")}</li>
        </UL>
      </Muc>

      <Muc ten={tr("3. Điểm số và kết quả", "3. Notes et résultats", "3. Scores and results")}>
        <P>{tr(<><strong>Điểm trên FRACILE không phải kết quả DELF chính thức</strong> và không có giá trị thay thế chứng chỉ. Đề thi thử mô phỏng cấu trúc kỳ thi để bạn luyện tập.</>,
          <><strong>Les notes FRACILE ne sont pas des résultats officiels du DELF</strong> et ne remplacent pas le diplôme. Les examens blancs reproduisent la structure de l'examen pour vous entraîner.</>,
          <><strong>FRACILE scores are not official DELF results</strong> and do not replace the certificate. Mock exams mirror the exam's structure for practice.</>)}</P>
        <P>{tr("Một phần điểm do AI chấm hoặc gợi ý, hoặc do chính bạn tự chấm (cách chấm từng phần xem ở trang Câu hỏi thường gặp). Điểm do AI chấm có thể sai, và FRACILE không bảo đảm điểm thi thử khớp với điểm thi thật.",
          "Une partie des notes est donnée ou proposée par l'IA, ou issue de votre auto-évaluation (détails dans la FAQ). Les notes de l'IA peuvent se tromper et FRACILE ne garantit pas qu'une note d'examen blanc corresponde à la note réelle.",
          "Some scores are given or suggested by AI, or come from your own self-assessment (details in the FAQ). AI scores can be wrong, and FRACILE does not guarantee mock scores match real exam scores.")}</P>
      </Muc>

      <Muc ten={tr("4. Thanh toán", "4. Paiement", "4. Payment")}>
        <UL>
          <li>{tr("Một số bài tập là nội dung trả phí, mở bằng XP hoặc gói VIP. Gói VIP có giá và thời hạn ghi rõ khi đăng ký.", "Certains exercices sont payants et s'ouvrent avec des XP ou l'offre VIP. L'offre VIP indique son prix et sa durée.", "Some exercises are paid and unlock with XP or a VIP plan. VIP shows its price and duration when you sign up.")}</li>
          <li>{tr(<>Thanh toán bằng <strong>chuyển khoản ngân hàng</strong> theo mã QR; nội dung được mở sau khi hệ thống nhận thông báo giao dịch.</>, <>Paiement par <strong>virement bancaire</strong> via QR code ; le contenu s'ouvre à réception de la notification.</>, <>Payment by <strong>bank transfer</strong> via QR code; content unlocks once the payment is confirmed.</>)}</li>
          <li>{tr("Gói VIP trả được bằng chuyển khoản hoặc ví MoMo, trả một lần, không tự gia hạn và không tự trừ tiền.", "L'offre VIP se paie par virement ou MoMo, en une fois, sans renouvellement ni prélèvement automatique.", "VIP can be paid by bank transfer or MoMo, one-off, with no auto-renewal and no automatic charge.")}</li>
          <li>{tr("Trong 72 giờ kể từ lúc thanh toán gói VIP, nếu gặp lỗi kỹ thuật hoặc thấy không phù hợp, bạn được đổi gói hoặc hoàn 100% số tiền. Gửi yêu cầu tới", "Dans les 72 heures suivant le paiement de l'offre VIP, en cas de problème technique ou si elle ne vous convient pas, vous pouvez changer d'offre ou être remboursé à 100 %. Écrivez à", "Within 72 hours of paying for VIP, if you hit a technical problem or it isn't right for you, you can switch plans or get a 100% refund. Write to")} <LienHe />.</li>
          <li>{tr(`Founding Member là ${SANG_LAP.tran} học viên đầu tiên thanh toán gói 90 hoặc 365 ngày, tính theo lúc tiền về. Giá các gói đang bán lúc đó được giữ cho mọi lần gia hạn của chính tài khoản đó, không chuyển cho người khác; hoàn tiền thì mất quyền này.`,
            `Les Founding Members sont les ${SANG_LAP.tran} premiers élèves à payer une offre de 90 ou 365 jours, selon la date de réception du paiement. Les prix en vigueur ce jour-là sont conservés pour tous les renouvellements de ce compte, sans transfert possible ; un remboursement y met fin.`,
            `Founding Members are the first ${SANG_LAP.tran} learners to pay for a 90 or 365-day plan, counted when the payment arrives. The prices on sale that day are kept for every renewal of that account and can't be transferred; a refund ends this right.`)}</li>
          <li>{tr("Cần giữ nguyên nội dung chuyển khoản để hệ thống nhận ra giao dịch của bạn.", "Ne modifiez pas le libellé du virement pour que le système le reconnaisse.", "Keep the transfer note unchanged so the system can recognise your payment.")}</li>
          <li>{tr("Nếu chuyển nhầm, chuyển thiếu, hoặc đã chuyển mà nội dung chưa mở, hãy liên hệ", "En cas d'erreur, de montant insuffisant ou de contenu non débloqué, contactez", "If you paid the wrong amount or content didn't unlock, contact")} (<LienHe />).</li>
        </UL>
      </Muc>

      <Muc ten={tr("5. Nội dung và sở hữu trí tuệ", "5. Contenus et propriété intellectuelle", "5. Content and intellectual property")}>
        <P>{tr("Bài tập, đề thi thử, bài học ngữ pháp, bộ Flashcard, câu luyện nghe nói, trò chơi, file âm thanh và giao diện FRACILE thuộc quyền của FRACILE hoặc người soạn. Bạn được dùng chúng để tự học; không sao chép, trích xuất tự động, bán lại hoặc đăng lại ở nơi khác khi chưa có đồng ý bằng văn bản. Trả phí hay đổi XP chỉ mở quyền sử dụng, không chuyển quyền sở hữu.", "Exercices, examens blancs, leçons, flashcards, phrases d'écoute et d'oral, jeux, audio et interface appartiennent à FRACILE ou à leurs auteurs. Usage personnel d'apprentissage uniquement ; pas de copie, d'extraction automatique, de revente ni de republication sans accord écrit. Payer ou dépenser des XP ouvre un droit d'usage, pas de propriété.", "Exercises, mock exams, lessons, flashcards, listening and speaking sentences, games, audio and the interface belong to FRACILE or their authors. Use them for your own study only; no copying, scraping, reselling or reposting without written permission. Paying or spending XP grants a right of use, not ownership.")}</P>
        <P>{tr("Linh vật Léon (tên, hình vẽ, sticker) là tài sản của FRACILE, chỉ dùng trong ứng dụng và khi chia sẻ ảnh chụp kết quả học.", "La mascotte Léon (nom, dessins, stickers) appartient à FRACILE ; usage limité à l'appli et aux captures de vos résultats.", "The Léon mascot (name, drawings, stickers) belongs to FRACILE; use is limited to the app and screenshots of your results.")}</P>
        <P>{tr("Đề thi thử do FRACILE tự soạn theo cấu trúc công khai của kỳ thi, không phải đề thật. FRACILE độc lập, không liên kết với France Éducation international hay đơn vị tổ chức DELF, DALF.", "Les examens blancs sont rédigés par FRACILE d'après la structure publique de l'examen, ce ne sont pas de vrais sujets. FRACILE est indépendant de France Éducation international et des organisateurs du DELF et du DALF.", "Mock exams are written by FRACILE from the exam's public structure; they are not real papers. FRACILE is independent of France Éducation international and the DELF and DALF organisers.")}</P>
        <P>{tr("Bài viết và bản ghi âm bạn tạo ra vẫn là của bạn.", "Vos textes et enregistrements restent les vôtres.", "Your writing and recordings remain yours.")}</P>
        <P>{tr(<>Một phần bài Nghe dùng giọng đọc tổng hợp, tạo bằng Pocket TTS của <a href="https://huggingface.co/kyutai/tts-voices" target="_blank" rel="noreferrer" className="font-bold text-primary">Kyutai</a> từ giọng mẫu của bộ dữ liệu <a href="https://www.openslr.org/146/" target="_blank" rel="noreferrer" className="font-bold text-primary">CML-TTS</a> (giấy phép <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer" className="font-bold text-primary">CC BY 4.0</a>). FRACILE đã cắt ghép, chỉnh âm sắc và âm lượng.</>,
          <>Certains exercices d'écoute utilisent des voix de synthèse, générées avec Pocket TTS de <a href="https://huggingface.co/kyutai/tts-voices" target="_blank" rel="noreferrer" className="font-bold text-primary">Kyutai</a> à partir de voix du corpus <a href="https://www.openslr.org/146/" target="_blank" rel="noreferrer" className="font-bold text-primary">CML-TTS</a> (licence <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer" className="font-bold text-primary">CC BY 4.0</a>). FRACILE en a monté les extraits et ajusté le timbre et le volume.</>,
          <>Some listening exercises use synthetic voices, generated with Pocket TTS by <a href="https://huggingface.co/kyutai/tts-voices" target="_blank" rel="noreferrer" className="font-bold text-primary">Kyutai</a> from voices in the <a href="https://www.openslr.org/146/" target="_blank" rel="noreferrer" className="font-bold text-primary">CML-TTS</a> dataset (<a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer" className="font-bold text-primary">CC BY 4.0</a> licence). FRACILE edited the clips and adjusted their tone and volume.</>)}</P>
        <P>{tr(<>Ảnh chụp trong giáo trình thuộc về các tác giả ghi ở trang <a href="/nguon-anh" className="font-bold text-primary">Nguồn ảnh</a>, dùng theo giấy phép của từng ảnh.</>,
          <>Les photos du parcours appartiennent aux auteurs cités sur la page <a href="/nguon-anh" className="font-bold text-primary">Crédits photo</a> et sont utilisées selon la licence de chacune.</>,
          <>Photos in the course belong to the authors listed on the <a href="/nguon-anh" className="font-bold text-primary">Photo credits</a> page and are used under each photo's licence.</>)}</P>
      </Muc>

      <Muc ten={tr("6. Sử dụng đúng mục đích", "6. Usage loyal", "6. Fair use")}>
        <P>{tr("Không được cố truy cập nội dung trả phí khi chưa mua, can thiệp vào hệ thống chấm điểm, hoặc truy cập dữ liệu của người khác. Tài khoản vi phạm có thể bị khoá.", "Interdit de contourner le paiement, de manipuler la correction ou d'accéder aux données d'autrui. Un compte en infraction peut être bloqué.", "Don't try to access paid content without buying it, tamper with grading or access other people's data. Violating accounts may be blocked.")}</P>
      </Muc>

      <Muc ten={tr("7. Thay đổi", "7. Modifications", "7. Changes")}>
        <P>{tr("Điều khoản có thể được cập nhật khi dịch vụ thay đổi. Ngày cập nhật ghi ở đầu trang.", "Ces conditions peuvent évoluer avec le service. La date de mise à jour figure en haut de page.", "These terms may change as the service changes. The update date is shown at the top.")}</P>
      </Muc>

      <Muc ten={tr("8. Liên hệ", "8. Contact", "8. Contact")}><P><LienHe /></P></Muc>
    </KhungPhapLy>
  );
}

/* ═══════════════════════════ BẢO MẬT ═══════════════════════════ */

export function TrangBaoMat({ lang, langs, onLang }) {
  return (
    <KhungPhapLy lang={lang} langs={langs} onLang={onLang} Icon={ShieldCheck} tieuDe={tr("Chính sách bảo mật", "Politique de confidentialité", "Privacy policy")} capNhat="30/12/2026">
      <Muc ten={tr("Tóm tắt", "En bref", "Summary")}>
        <UL>
          <li>{tr("Chúng tôi chỉ thu những gì cần để bạn học.", "Nous ne collectons que ce qui est nécessaire à votre apprentissage.", "We only collect what's needed for you to learn.")}</li>
          <li><strong>{tr("Không bán dữ liệu. Không có công cụ quảng cáo hay theo dõi nào.", "Aucune revente de données. Aucun outil publicitaire ni de suivi.", "No selling of data. No advertising or tracking tools.")}</strong></li>
          <li>{tr("Bài viết của bạn được gửi cho dịch vụ AI khi bạn bấm « Xin gợi ý », và tự động khi bạn nộp phần viết của một bài thi thử (để chấm điểm).", "Vos textes sont envoyés au service d'IA quand vous demandez une proposition, et automatiquement pour la production écrite d'un examen blanc (pour la noter).", "Your writing is sent to the AI service when you ask for a suggestion, and automatically for mock exam writing (to grade it).")}</li>
          <li>{tr("Dữ liệu được lưu và xử lý qua Supabase, Vercel, OpenAI (bài viết, bài nói, câu hỏi gửi Léon) và Resend (gửi mail nhắc học), máy chủ có thể đặt ngoài Việt Nam. Dữ liệu được giữ khi tài khoản còn tồn tại hoặc tới khi bạn yêu cầu xoá.", "Les données sont hébergées et traitées via Supabase, Vercel, OpenAI (textes, oraux, questions à Léon) et Resend (e-mails de rappel), parfois hors du Vietnam. Elles sont conservées tant que le compte existe ou jusqu'à votre demande de suppression.", "Data is stored and processed via Supabase, Vercel, OpenAI (writing, speaking, questions to Léon) and Resend (reminder emails), possibly outside Vietnam. It is kept while your account exists or until you ask for deletion.")}</li>
          <li>{tr("Bạn có quyền xem, sửa và yêu cầu xoá dữ liệu của mình.", "Vous pouvez consulter, corriger et demander la suppression de vos données.", "You can view, correct and request deletion of your data.")}</li>
        </UL>
      </Muc>

      <Muc ten={tr("1. Chúng tôi thu những gì", "1. Ce que nous collectons", "1. What we collect")}>
        <P>{tr(<><strong>Tài khoản:</strong> email, tên, tên hiển thị và tên người dùng, ảnh đại diện bạn chọn. Nếu đăng nhập bằng Google hoặc Facebook (Meta), chúng tôi nhận email, tên và ảnh đại diện từ dịch vụ đó; tài khoản Facebook không gắn email thì chúng tôi không có email của bạn. Chúng tôi không đọc bạn bè, bài đăng hay dữ liệu nào khác trên Facebook, và không đăng gì thay bạn. Xoá dữ liệu: tự xoá tài khoản ở tab Bảo mật của trang Tài khoản, hoặc viết cho chúng tôi theo địa chỉ ở cuối trang; gỡ FRACILE khỏi phần Ứng dụng và trang web trong cài đặt Facebook không tự xoá tài khoản FRACILE.</>, <><strong>Compte :</strong> e-mail, nom, nom affiché, nom d'utilisateur, avatar. Avec Google ou Facebook (Meta), nous recevons votre e-mail, votre nom et votre photo de profil ; si votre compte Facebook n'a pas d'e-mail, nous n'en avons pas. Nous ne lisons ni vos amis, ni vos publications, ni aucune autre donnée Facebook, et ne publions rien en votre nom. Suppression des données : supprimez vous-même votre compte dans l'onglet Sécurité de la page Compte, ou écrivez-nous à l'adresse en bas de page ; retirer FRACILE des Apps et sites web de Facebook ne supprime pas le compte FRACILE.</>, <><strong>Account:</strong> email, name, display name, username and chosen avatar. With Google or Facebook (Meta) sign-in we receive your email, name and profile picture; if your Facebook account has no email, we don't get one. We don't read your friends, posts or any other Facebook data, and never post on your behalf. Data deletion: delete your account yourself in the Security tab of the Account page, or write to us at the address at the bottom of this page; removing FRACILE from Facebook's Apps and websites does not delete your FRACILE account.</>)}</P>
        <P>{tr(<><strong>Hồ sơ (không bắt buộc):</strong> họ tên, ngày sinh, giới tính, trường, địa chỉ, số điện thoại, trình độ và mục tiêu DELF, chỉ khi bạn tự điền.</>, <><strong>Profil (facultatif) :</strong> nom, date de naissance, genre, établissement, adresse, téléphone, niveau et objectif DELF, seulement si vous les saisissez.</>, <><strong>Profile (optional):</strong> full name, date of birth, gender, school, address, phone, DELF level and goal, only if you fill them in.</>)}</P>
        <P>{tr(<><strong>Việc học:</strong> câu trả lời, điểm, thời gian làm bài, kết quả tự chấm và chấm bằng AI, những ngày bạn học, thời điểm online gần nhất.</>, <><strong>Apprentissage :</strong> réponses, notes, temps passé, auto-évaluations et corrections IA, jours d'étude, dernière connexion.</>, <><strong>Learning:</strong> answers, scores, time spent, self and AI assessments, study days and last time online.</>)}</P>
        <P>{tr(<><strong>Dữ liệu về cách bạn học:</strong> khi bạn làm bài, FRACILE ghi lại thời gian trả lời từng câu, lúc bạn mở và nộp bài, số lần bạn nghe lại đoạn âm thanh, và lúc bạn xem gợi ý hoặc lời giải. Chúng tôi dùng các dữ liệu này để ước lượng phần kiến thức bạn đã vững hay còn yếu, chọn câu cho phần ôn tập và gợi ý lộ trình học. Chúng tôi không ghi nội dung bạn gõ vào nhật ký này, không thu vị trí, không dùng cho quảng cáo và không chia sẻ cho bên thứ ba. Dữ liệu chi tiết được giữ tối đa 180 ngày, sau đó chỉ còn số tổng theo tuần. Khi bạn xoá tài khoản, toàn bộ dữ liệu này bị xoá theo.</>, <><strong>Données sur votre façon d'apprendre :</strong> pendant un exercice, FRACILE enregistre le temps de réponse à chaque question, l'ouverture et la remise de l'exercice, le nombre d'écoutes d'un audio et la consultation d'un indice ou d'une correction. Ces données servent à estimer ce que vous maîtrisez ou non, à choisir les questions de révision et à proposer un parcours. Nous n'y enregistrons pas ce que vous tapez, ne collectons pas votre position, ne les utilisons pas pour la publicité et ne les partageons pas avec des tiers. Le détail est conservé 180 jours au plus, puis seuls des totaux hebdomadaires restent. Si vous supprimez votre compte, ces données sont supprimées avec lui.</>, <><strong>Data about how you learn:</strong> while you work, FRACILE records how long you take on each question, when you open and submit an exercise, how many times you replay audio, and when you view a hint or an explanation. We use this to estimate what you have mastered or not, pick questions for review and suggest a learning path. We do not record what you type in this log, do not collect your location, do not use it for advertising and do not share it with third parties. Detailed data is kept for at most 180 days, after which only weekly totals remain. When you delete your account, this data is deleted with it.</>)}</P>
        <P>{tr(<><strong>Ngày thi và mục tiêu (không bắt buộc):</strong> nếu bạn khai ngày thi dự kiến và kỳ thi mục tiêu, FRACILE dùng chúng để chia thời gian ôn giữa các kỹ năng. Bạn có thể sửa hoặc xoá bất cứ lúc nào trong trang Tài khoản.</>, <><strong>Date d'examen et objectif (facultatif) :</strong> si vous indiquez une date d'examen prévue et l'examen visé, FRACILE s'en sert pour répartir le temps de révision entre les compétences. Vous pouvez les modifier ou les effacer à tout moment dans « Mon compte ».</>, <><strong>Exam date and goal (optional):</strong> if you enter a planned exam date and target exam, FRACILE uses them to split review time between skills. You can change or remove them at any time in your Account page.</>)}</P>
        <P>{tr(<><strong>Bản ghi âm bài nói:</strong> lưu ở kho riêng tư, chỉ bạn và giáo viên nghe được. Khi bạn bấm « AI nhận xét », hệ thống lưu thêm bản chép lời và nhận xét của AI.</>, <><strong>Enregistrements oraux :</strong> stockés en privé, accessibles à vous et à l'enseignant. Avec « Avis de l'IA », la transcription et l'avis sont aussi conservés.</>, <><strong>Speaking recordings:</strong> stored privately, only you and the teacher can listen. With « AI feedback », the transcript and feedback are stored too.</>)}</P>
        <P>{tr(<><strong>Nói theo trong phần Học từ vựng:</strong> tiếng nói được nhận dạng bằng bộ nhận giọng có sẵn của trình duyệt. Tuỳ trình duyệt, đoạn tiếng nói đó có thể được gửi tới máy chủ của Google (Chrome), Microsoft (Edge) hoặc Apple (Safari) để chuyển thành chữ; FRACILE không ghi âm và không lưu đoạn nói này. Không muốn dùng thì bấm « Bỏ qua » hoặc « Không tiện nói lúc này ».</>, <><strong>Répétition orale dans l'étape Vocabulaire :</strong> la voix est reconnue par la reconnaissance vocale intégrée au navigateur. Selon le navigateur, cet extrait peut être envoyé aux serveurs de Google (Chrome), Microsoft (Edge) ou Apple (Safari) pour être transcrit ; FRACILE ne l'enregistre pas et ne le conserve pas. Pour ne pas l'utiliser, cliquez sur « Passer » ou « Pas possible de parler ».</>, <><strong>Speaking practice in Vocabulary:</strong> your voice is recognised by the browser's built-in speech recognition. Depending on the browser, that clip may be sent to Google (Chrome), Microsoft (Edge) or Apple (Safari) servers to turn it into text; FRACILE does not record or store it. To avoid it, press « Skip » or « Can't speak right now ».</>)}</P>
        <P>{tr(<><strong>Câu hỏi đã gửi qua form cũ trên trang giới thiệu (nay đã gỡ):</strong> họ tên, số điện thoại, năm sinh, email, vai trò, mục tiêu và nội dung câu hỏi, kèm địa chỉ IP để chặn gửi hàng loạt. Chỉ dùng để trả lời bạn.</>, <><strong>Questions envoyées par l'ancien formulaire de la page d'accueil (retiré) :</strong> nom, téléphone, année de naissance, e-mail, rôle, objectif et message, avec l'adresse IP contre les envois massifs. Utilisé uniquement pour vous répondre.</>, <><strong>Questions sent through the former home page form (now removed):</strong> name, phone, birth year, email, role, goal and message, plus the IP address to block spam. Used only to reply to you.</>)}</P>
        <P>{tr(<><strong>Form « Liên hệ » cuối các trang thông tin:</strong> họ tên, email, chủ đề và nội dung, kèm địa chỉ IP để chặn gửi hàng loạt. Được lưu lại và chuyển qua Resend tới hộp thư {EMAIL_LIEN_HE}. Chỉ dùng để trả lời bạn.</>, <><strong>Formulaire « Contact » en bas des pages d'information :</strong> nom, e-mail, sujet et message, avec l'adresse IP contre les envois massifs. Conservés et transmis via Resend à {EMAIL_LIEN_HE}. Utilisés uniquement pour vous répondre.</>, <><strong>The « Contact » form at the bottom of the information pages:</strong> name, email, topic and message, plus the IP address to block spam. Stored and forwarded via Resend to {EMAIL_LIEN_HE}. Used only to reply to you.</>)}</P>
        <P>{tr(<><strong>Đơn đăng ký giáo viên đối tác:</strong> họ tên, email, nơi giảng dạy hoặc link trang cá nhân, quy mô lớp, mã ưu đãi mong muốn, kèm địa chỉ IP để chặn gửi hàng loạt. Chỉ dùng để xét đơn và liên hệ với bạn. Giáo viên đối tác muốn rút hoa hồng thì tự khai thêm ngân hàng, số tài khoản và tên chủ tài khoản, chỉ dùng để chuyển tiền.</>, <><strong>Demande de professeur partenaire :</strong> nom, e-mail, lieu d'enseignement ou lien public, effectif, code souhaité, avec l'adresse IP contre les envois massifs. Utilisés pour étudier la demande et vous répondre. Pour recevoir sa commission, le partenaire indique aussi sa banque, son numéro de compte et le titulaire, uniquement pour le virement.</>, <><strong>Partner teacher application:</strong> name, email, where you teach or a public link, class size and preferred code, plus the IP address to block spam. Used only to review your application and contact you. Partners who withdraw commission also give their bank, account number and account holder, used only for the transfer.</>)}</P>
        <P>{tr(<><strong>Thanh toán:</strong> số tiền, nội dung chuyển khoản và thời điểm giao dịch. Chúng tôi <strong>không</strong> nhận số thẻ hay thông tin tài khoản ngân hàng của bạn.</>, <><strong>Paiement :</strong> montant, libellé et date du virement. Nous ne recevons <strong>pas</strong> vos numéros de carte ni vos coordonnées bancaires.</>, <><strong>Payments:</strong> amount, transfer note and time. We do <strong>not</strong> receive your card number or bank account details.</>)}</P>
        <P>{tr(<><strong>Mời bạn học:</strong> nếu bạn tạo tài khoản sau khi mở link mời, chúng tôi ghi lại ai đã mời bạn, và hai người tự động theo dõi nhau. Người mời thấy tên hiển thị, @username, ảnh đại diện, ngày bạn tham gia và bạn đã bắt đầu luyện tập hay chưa. Bạn có thể bỏ theo dõi bất cứ lúc nào. Khi một trong hai người xoá tài khoản, lượt mời không còn gắn với người đó.</>, <><strong>Parrainage :</strong> si vous créez un compte après avoir ouvert un lien d'invitation, nous enregistrons qui vous a invité et vous vous suivez automatiquement l'un l'autre. La personne qui invite voit votre nom affiché, votre @username, votre avatar, votre date d'arrivée et si vous avez commencé à vous entraîner. Vous pouvez cesser de la suivre à tout moment. Si l'un des deux supprime son compte, l'invitation n'est plus liée à cette personne.</>, <><strong>Inviting friends:</strong> if you create an account after opening an invite link, we record who invited you and you automatically follow each other. The person who invited you sees your display name, @username, avatar, join date and whether you have started practising. You can unfollow at any time. If either of you deletes their account, the invite is no longer linked to that person.</>)}</P>
        <P>{tr(<><strong>Trên thiết bị của bạn:</strong> trình duyệt lưu phiên đăng nhập, ngôn ngữ và chế độ sáng/tối. Nếu bạn mở link mời, @username của người mời được lưu 14 ngày. Không dùng cookie quảng cáo.</>, <><strong>Sur votre appareil :</strong> le navigateur garde votre session, votre langue et le thème clair/sombre. Si vous ouvrez un lien d'invitation, le @username de la personne qui invite est gardé 14 jours. Pas de cookies publicitaires.</>, <><strong>On your device:</strong> the browser keeps your session, language and light/dark theme. If you open an invite link, the inviter's @username is kept for 14 days. No advertising cookies.</>)}</P>
      </Muc>

      <Muc ten={tr("2. Dùng vào việc gì", "2. Utilisation", "2. How we use it")}>
        <UL>
          <li>{tr("Cho bạn đăng nhập và lưu tiến độ.", "Vous connecter et enregistrer vos progrès.", "To sign you in and save your progress.")}</li>
          <li>{tr("Chấm bài, hiện kết quả, lời giải và phiếu nhận xét.", "Corriger, afficher résultats, explications et fiches d'évaluation.", "To grade work and show results, explanations and assessment sheets.")}</li>
          <li>{tr("Cho giáo viên theo dõi việc học, cấp quyền bài và quản lý gói VIP.", "Permettre à l'enseignant de suivre les progrès, gérer les accès et l'offre VIP.", "To let teachers track progress, manage access and VIP.")}</li>
          <li>{tr("Trả lời câu hỏi bạn gửi qua form Liên hệ.", "Répondre aux questions envoyées par le formulaire Contact.", "To answer questions sent through the Contact form.")}</li>
        </UL>
        <P>{tr("Không dùng cho quảng cáo, không bán, không chia sẻ cho bên thứ ba vì mục đích thương mại.", "Jamais pour la publicité, ni vendu, ni partagé à des fins commerciales.", "Never used for advertising, sold, or shared for commercial purposes.")}</P>
      </Muc>

      <Muc ten={tr("3. Quyền của bạn", "3. Vos droits", "3. Your rights")}>
        <P>{tr("Bạn có quyền xem, sửa, yêu cầu xoá dữ liệu cá nhân và rút lại sự đồng ý. Nhiều thông tin bạn tự sửa được ở trang Tài khoản, và học sinh tự xoá được tài khoản cùng toàn bộ dữ liệu ở Tài khoản › Bảo mật; với yêu cầu khác, liên hệ", "Vous pouvez consulter, corriger, faire supprimer vos données et retirer votre consentement. Beaucoup se modifient dans « Mon compte », et un élève peut supprimer son compte et toutes ses données dans Mon compte › Sécurité ; sinon, contactez", "You can view, correct and delete your personal data and withdraw consent. Much of it can be edited in your Account page, and students can delete their account and all its data under Account › Security; otherwise contact")}: <LienHe />.</P>
      </Muc>
    </KhungPhapLy>
  );
}
