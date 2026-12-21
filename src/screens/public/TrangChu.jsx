import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Search, ArrowRight, Headphones, BookOpen, PenLine, Mic, BookA, Languages,
  CalendarCheck, Layers, Gamepad2, Timer, ClipboardList, CalendarDays, HelpCircle, LogIn, Lock, X,
} from "lucide-react";
import { tr } from "../../shared/i18n.jsx";
import { useSeo } from "../../shared/seo.js";
import TeamSection from "./TeamSection.jsx";
import { TAT_CA, CAP, BAI_CONG_KHAI } from "../../content/nguPhap/index.js";

/* Trang chủ công khai (21/12/2026, theo chủ dự án): khách vào là DÙNG ĐƯỢC
 * ngay, không phải trang giới thiệu. Bố cục mượn cách tổ chức của một trang
 * luyện thi khác (ô tra lớn, lưới kỹ năng, công cụ, tài nguyên), không mượn
 * chữ, hình hay màu. Bố cục đã được chủ dự án duyệt; trang giới thiệu cũ
 * (LandingPage, /gioi-thieu) BỎ HẲN, /gioi-thieu chuyển về đây.
 *
 * Quy tắc giữ ở đây: không số liệu (không bịa, không đếm « 100+ đề »), không
 * chạm window/document lúc nạp module (trang được dựng sẵn ở prerender.jsx).
 * Ô tra ngữ pháp lọc ngay trên máy từ TAT_CA, không gọi mạng. */

const boDau = (s) => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/gi, "d").toLowerCase();

const KY_NANG = () => [
  { Icon: Headphones, ten: tr("Nghe hiểu", "Compréhension de l'oral", "Listening"), mo: tr("Thông báo, hội thoại, radio theo đúng dạng đề.", "Annonces, dialogues, radio au format de l'examen.", "Announcements, dialogues, radio in exam format."), mau: "from-sky-500 to-blue-600", to: "/decouvrir/entrainement" },
  { Icon: BookOpen, ten: tr("Đọc hiểu", "Compréhension des écrits", "Reading"), mo: tr("Thư, quảng cáo, bài báo, chấm ngay khi nộp.", "Lettres, annonces, articles, corrigés à l'envoi.", "Letters, ads, articles, graded on submission."), mau: "from-emerald-500 to-teal-600", to: "/decouvrir/entrainement" },
  { Icon: PenLine, ten: tr("Viết", "Production écrite", "Writing"), mo: tr("AI nhận xét theo thang chấm DELF từng trình độ.", "L'IA évalue selon la grille du DELF.", "AI feedback on the DELF grading grid."), mau: "from-amber-500 to-orange-600", to: "/decouvrir/entrainement" },
  { Icon: Mic, ten: tr("Nói", "Production orale", "Speaking"), mo: tr("Ghi âm ngay trên trang, nghe lại và nhận xét.", "Enregistrez-vous et recevez un avis.", "Record yourself and get feedback."), mau: "from-fuchsia-500 to-purple-600", to: "/decouvrir/entrainement" },
  { Icon: BookA, ten: tr("Ngữ pháp", "Grammaire", "Grammar"), mo: tr("Bài A0 đến C1 giải thích bằng tiếng Việt, có bài luyện.", "Leçons A0 à C1 expliquées en vietnamien.", "A0 to C1 lessons explained in Vietnamese."), mau: "from-indigo-500 to-violet-600", to: "/ngu-phap" },
  { Icon: Languages, ten: tr("Từ vựng", "Vocabulaire", "Vocabulary"), mo: tr("Học từ theo chủ đề có hình, nghe, nói theo.", "Vocabulaire par thèmes, en images et à l'oral.", "Topic vocabulary with pictures and audio."), mau: "from-rose-500 to-pink-600", to: "/etudiant/tu-vung", canTk: true },
];

const CONG_CU = () => [
  { Icon: CalendarCheck, ten: tr("Ôn hôm nay", "Révision du jour", "Today's review"), mo: tr("Ôn lại đúng phần sắp quên.", "Revoir ce qui va s'oublier.", "Review what you're about to forget."), to: "/etudiant/on-hom-nay" },
  { Icon: Layers, ten: "Flashcard", mo: tr("Bộ thẻ theo chủ đề, lặp lại ngắt quãng.", "Cartes par thèmes, révision espacée.", "Topic decks with spaced repetition."), to: "/etudiant/bo-the" },
  { Icon: Gamepad2, ten: tr("Trò chơi nhanh", "Jeux rapides", "Quick games"), mo: tr("Ôn từ và ngữ pháp mà không thấy chán.", "Réviser en s'amusant.", "Review without getting bored."), to: "/etudiant/tro-choi" },
  { Icon: Timer, ten: tr("Thi thử DELF, TCF", "Examens blancs DELF, TCF", "DELF, TCF mock exams"), mo: tr("Đồng hồ, thang điểm như kỳ thi thật.", "Chronomètre et barème comme le jour J.", "Timer and scoring like the real exam."), to: "/etudiant/examen" },
];

const TAI_NGUYEN = () => [
  { Icon: ClipboardList, ten: tr("Grille DELF giải thích", "Grilles DELF expliquées", "DELF grids explained"), to: "/grille-delf" },
  { Icon: CalendarDays, ten: tr("Lịch thi DELF, DALF", "Calendrier DELF, DALF", "DELF, DALF dates"), to: "/lich-thi-delf" },
  { Icon: BookA, ten: tr("Ngữ pháp tiếng Pháp", "Grammaire française", "French grammar"), to: "/ngu-phap" },
  { Icon: HelpCircle, ten: tr("Câu hỏi thường gặp", "Questions fréquentes", "FAQ"), to: "/faq" },
];

const GOI_Y = ["passé composé", "subjonctif", "articles", "imparfait", "pronoms"];

export default function TrangChu({ lang, langs, onLang }) {
  const [q, setQ] = useState("");
  const [cap, setCap] = useState(null);
  useSeo({
    tieuDe: "FRACILE: học tiếng Pháp và luyện thi DELF, DALF, TCF bằng tiếng Việt",
    moTa: "Tra ngữ pháp tiếng Pháp A0 đến C1, luyện Nghe, Đọc, Viết, Nói theo đúng khung đề DELF, DALF, TCF, chấm ngay và giải thích bằng tiếng Việt. Học thử không cần tài khoản.",
    duongDan: "/",
    /* Tên thương hiệu dễ bị Google sửa thành « fragile »: khai rõ thực thể. */
    jsonLd: { "@context": "https://schema.org", "@graph": [
      { "@type": "EducationalOrganization", "@id": "https://www.fracile.vn/#org", name: "FRACILE", alternateName: ["Fracile", "fracile.vn", "FRACILE tiếng Pháp"], url: "https://www.fracile.vn/", logo: "https://www.fracile.vn/logo.png", email: "leon@fracile.vn",
        description: "Nền tảng học tiếng Pháp và luyện thi DELF, DALF, TCF bằng tiếng Việt: luyện tập theo trình độ, ngữ pháp A0 đến C1, đề thi thử có chấm điểm." },
      { "@type": "WebSite", "@id": "https://www.fracile.vn/#web", name: "FRACILE", alternateName: "Fracile", url: "https://www.fracile.vn/", inLanguage: "vi", publisher: { "@id": "https://www.fracile.vn/#org" } },
    ] },
  });

  const ketQua = useMemo(() => {
    const k = boDau(q.trim());
    if (!k && !cap) return [];
    return TAT_CA.filter((b) => (!cap || b.cap === cap)
      && (!k || boDau(`${b.ten} ${(b.tuKhoa || []).join(" ")}`).includes(k))).slice(0, 12);
  }, [q, cap]);
  const dangTra = q.trim() || cap;

  return (
    <div className="min-h-screen bg-bg">
      {/* ── THANH TRÊN ── */}
      <nav className="sticky top-0 z-40 border-0 border-b border-solid border-line/70 bg-bg/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-4 sm:gap-6 sm:px-5">
          <Link to="/" className="flex items-center gap-2 text-lg font-extrabold tracking-tight text-ink no-underline">
            <img src="/logo-fracile.webp" alt="" width={34} height={34} className="h-[34px] w-[34px] object-contain" />FRACILE<span className="text-primary">.</span>
          </Link>
          <div className="hidden flex-1 items-center gap-6 text-sm font-semibold lg:flex">
            {[["/ngu-phap", tr("Ngữ pháp", "Grammaire", "Grammar")], ["/decouvrir/entrainement", tr("Luyện thi", "S'entraîner", "Practice")], ["/grille-delf", "Grille DELF"], ["/lich-thi-delf", tr("Lịch thi", "Calendrier", "Exam dates")], ["/faq", "FAQ"]].map(([to, ten]) => (
              <Link key={to} to={to} className="text-soft no-underline transition-colors hover:text-ink">{ten}</Link>
            ))}
          </div>
          <div className="ml-auto flex items-center gap-2">
            {onLang && langs && (
              <div className="hidden items-center rounded-full bg-surface2 p-0.5 sm:flex" role="group" aria-label={tr("Ngôn ngữ", "Langue", "Language")}>
                {langs.map(([ma, , ten, nhan]) => (
                  <button key={ma} type="button" onClick={() => onLang(ma)} title={ten} aria-pressed={lang === ma}
                    className={`cursor-pointer rounded-full border-0 px-2.5 py-1 font-sans text-xs font-extrabold ${lang === ma ? "bg-surface text-ink shadow-sm" : "bg-transparent text-soft hover:text-ink"}`}>{nhan}</button>
                ))}
              </div>
            )}
            <Link to="/login" className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-2 text-sm font-bold text-ink no-underline hover:bg-surface2 sm:px-4"><LogIn size={15} />{tr("Đăng nhập", "Connexion", "Sign in")}</Link>
            <Link to="/login?dang-ky=1" className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-primary px-4 py-2 text-sm font-bold text-white no-underline shadow-md shadow-primary/30">{tr("Đăng ký", "S'inscrire", "Sign up")}</Link>
          </div>
        </div>
      </nav>

      {/* ── ĐẦU TRANG: ô tra ngữ pháp ── */}
      <header className="relative overflow-hidden">
        <span aria-hidden className="pointer-events-none absolute -left-40 -top-40 h-[28rem] w-[28rem] rounded-full bg-primary/15 blur-3xl" />
        <span aria-hidden className="pointer-events-none absolute -right-32 top-10 h-[24rem] w-[24rem] rounded-full bg-indigo-400/15 blur-3xl" />
        <div className="relative mx-auto grid max-w-6xl items-center gap-8 px-5 pb-8 pt-10 lg:grid-cols-[1fr_auto] lg:pt-14">
          <div className="min-w-0">
            <h1 className="m-0 text-3xl font-extrabold leading-tight tracking-tight text-ink sm:text-5xl" style={{ textWrap: "balance" }}>
              {tr("Học tiếng Pháp, luyện thi ", "Apprenez le français, préparez le ", "Learn French, prepare for the ")}
              <span className="bg-gradient-to-r from-primary to-indigo-500 bg-clip-text text-transparent">DELF, DALF, TCF</span>
            </h1>
            <p className="m-0 mt-3 max-w-xl text-base text-soft sm:text-lg">{tr("Tra một điểm ngữ pháp hoặc chọn kỹ năng để luyện ngay, không cần tài khoản.", "Cherchez un point de grammaire ou choisissez une compétence, sans compte.", "Look up a grammar point or pick a skill to practise now, no account needed.")}</p>

            <div className="mt-6 max-w-2xl">
              <label className="flex items-center gap-3 rounded-2xl border border-solid border-line bg-surface px-4 py-3 shadow-[0_14px_34px_rgba(37,99,235,0.12)] focus-within:border-primary">
                <Search size={22} className="shrink-0 text-primary" />
                <input value={q} onChange={(e) => setQ(e.target.value)} type="text" enterKeyHint="search"
                  placeholder={tr("Tra ngữ pháp: passé composé, subjonctif…", "Chercher : passé composé, subjonctif…", "Search grammar: passé composé, subjonctif…")}
                  aria-label={tr("Tra ngữ pháp", "Chercher une leçon de grammaire", "Search grammar")}
                  className="min-w-0 flex-1 border-0 bg-transparent font-sans text-base text-ink outline-none sm:text-lg" />
                {q && <button type="button" onClick={() => setQ("")} aria-label={tr("Xoá", "Effacer", "Clear")} className="cursor-pointer border-0 bg-transparent p-1 text-soft"><X size={18} /></button>}
              </label>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                {!dangTra && GOI_Y.map((g) => (
                  <button key={g} type="button" onClick={() => setQ(g)} className="cursor-pointer rounded-full border border-solid border-line bg-surface px-3 py-1 font-sans text-xs font-bold text-soft hover:border-primary/40 hover:text-ink"><em>{g}</em></button>
                ))}
              </div>
            </div>
          </div>
          <img src="/leon/leon-lon.webp" alt={tr("Léon, linh vật của FRACILE", "Léon, la mascotte de FRACILE", "Léon, FRACILE's mascot")}
            width={220} height={254} className="mcf-leon-bay hidden h-[240px] w-auto object-contain drop-shadow-[0_16px_24px_rgb(0,0,0,0.16)] lg:block" />
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5">
        {/* ── CHỌN TRÌNH ĐỘ + KẾT QUẢ TRA ── */}
        <section aria-label={tr("Chọn trình độ", "Choisir un niveau", "Pick a level")} className="rounded-3xl border border-solid border-line bg-surface p-4 sm:p-5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-1 text-sm font-extrabold text-ink">{tr("Trình độ", "Niveau", "Level")}</span>
            {CAP.map((c) => (
              <button key={c} type="button" onClick={() => setCap(cap === c ? null : c)} aria-pressed={cap === c}
                className={`cursor-pointer rounded-full border-0 px-4 py-1.5 font-sans text-sm font-extrabold ${cap === c ? "bg-primary text-white" : "bg-surface2 text-ink hover:bg-primary-soft"}`}>{c}</button>
            ))}
          </div>
          {dangTra ? (
            ketQua.length ? (
              <ul className="m-0 mt-4 grid list-none gap-2 p-0 sm:grid-cols-2 lg:grid-cols-3">
                {ketQua.map((b) => (
                  <li key={b.ma}>
                    <Link to={`/ngu-phap/${b.ma}`} className="flex items-center gap-3 rounded-2xl bg-surface2 px-4 py-3 text-ink no-underline hover:bg-primary-soft">
                      <span className="shrink-0 rounded-lg bg-surface px-2 py-0.5 text-xs font-extrabold text-primary">{b.cap}</span>
                      <span className="min-w-0 flex-1 truncate text-sm font-bold">{b.ten}</span>
                      {!BAI_CONG_KHAI.has(b.ma) && <Lock size={14} className="shrink-0 text-soft" aria-label={tr("Cần tài khoản", "Compte requis", "Account needed")} />}
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="m-0 mt-4 text-sm text-soft">{tr("Chưa thấy bài khớp. Thử từ khác, hoặc ", "Aucune leçon trouvée. Essayez un autre mot, ou ", "No lesson found. Try another word, or ")}<Link to="/ngu-phap" className="font-bold text-primary no-underline">{tr("xem mọi bài ngữ pháp", "voir toute la grammaire", "browse all grammar")}</Link>.</p>
            )
          ) : (
            <p className="m-0 mt-3 text-sm text-soft">{tr("Chọn trình độ để xem các bài ngữ pháp của trình độ đó.", "Choisissez un niveau pour voir ses leçons de grammaire.", "Pick a level to see its grammar lessons.")}</p>
          )}
        </section>

        {/* ── KỸ NĂNG ── */}
        <section className="mt-12">
          <h2 className="m-0 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">{tr("Luyện theo kỹ năng", "S'entraîner par compétence", "Practise by skill")}</h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {KY_NANG().map(({ Icon, ten, mo, mau, to, canTk }) => (
              <Link key={ten} to={to} className="group flex items-start gap-4 rounded-3xl border border-solid border-line bg-surface p-5 text-ink no-underline transition-transform hover:-translate-y-1 hover:shadow-lg motion-reduce:transition-none">
                <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-br ${mau} text-white shadow-md`}><Icon size={22} /></span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-2 text-base font-extrabold">{ten}{canTk && <Lock size={13} className="text-soft" aria-label={tr("Cần tài khoản", "Compte requis", "Account needed")} />}</span>
                  <span className="mt-1 block text-sm leading-relaxed text-soft">{mo}</span>
                </span>
                <ArrowRight size={18} className="mt-1 shrink-0 text-soft transition-transform group-hover:translate-x-1 group-hover:text-primary" />
              </Link>
            ))}
          </div>
        </section>

        {/* ── CÔNG CỤ HỌC MỖI NGÀY ── */}
        <section className="mt-12">
          <h2 className="m-0 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">{tr("Học mỗi ngày", "Chaque jour", "Every day")}</h2>
          <p className="m-0 mt-1 text-sm text-soft">{tr("Cần tài khoản miễn phí để lưu tiến độ.", "Un compte gratuit garde vos progrès.", "A free account keeps your progress.")}</p>
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {CONG_CU().map(({ Icon, ten, mo, to }) => (
              <Link key={to} to={to} className="rounded-3xl bg-primary-soft p-5 text-ink no-underline transition-transform hover:-translate-y-1 motion-reduce:transition-none">
                <span className="grid h-11 w-11 place-items-center rounded-2xl bg-surface text-primary shadow-sm"><Icon size={20} /></span>
                <span className="mt-4 block text-base font-extrabold">{ten}</span>
                <span className="mt-1 block text-sm text-soft">{mo}</span>
              </Link>
            ))}
          </div>
        </section>

        {/* ── TÀI NGUYÊN MIỄN PHÍ ── */}
        <section className="mt-12">
          <h2 className="m-0 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">{tr("Tài nguyên miễn phí", "Ressources gratuites", "Free resources")}</h2>
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {TAI_NGUYEN().map(({ Icon, ten, to }) => (
              <Link key={to} to={to} className="flex items-center gap-3 rounded-2xl border border-solid border-line bg-surface px-4 py-3.5 text-sm font-bold text-ink no-underline hover:border-primary/40">
                <Icon size={18} className="shrink-0 text-primary" />{ten}
              </Link>
            ))}
          </div>
        </section>

        {/* ── ĐỘI NGŨ XÂY DỰNG (giữ từ trang giới thiệu cũ, theo chủ dự án 21/12) ── */}
        <TeamSection />

        {/* ── LỜI MỜI ── */}
        <section className="relative mt-14 overflow-hidden rounded-[2rem] bg-gradient-to-br from-indigo-600 via-primary to-sky-500 p-7 text-white sm:p-10">
          <div className="relative flex flex-wrap items-center gap-6">
            <div className="min-w-0 flex-1">
              <h2 className="m-0 text-2xl font-extrabold tracking-tight sm:text-3xl">{tr("Lưu tiến độ, mở thi thử và AI chấm bài", "Gardez vos progrès, examens blancs et correction IA", "Save progress, mock exams and AI marking")}</h2>
              <p className="m-0 mt-2 max-w-xl text-base text-white/85">{tr("Tạo tài khoản miễn phí khi bạn muốn đi tiếp.", "Créez un compte gratuit quand vous voulez continuer.", "Create a free account when you want to go further.")}</p>
              <div className="mt-5 flex flex-wrap gap-3">
                <Link to="/login?dang-ky=1" className="inline-flex items-center gap-2 rounded-2xl bg-white px-6 py-3 text-sm font-extrabold text-primary no-underline shadow-lg">{tr("Tạo tài khoản", "Créer un compte", "Create an account")} <ArrowRight size={16} /></Link>
                <Link to="/login" className="inline-flex items-center gap-2 rounded-2xl border border-solid border-white/40 px-6 py-3 text-sm font-bold text-white no-underline hover:bg-white/10">{tr("Đăng nhập", "Connexion", "Sign in")}</Link>
              </div>
            </div>
            <img src="/leon/phap.webp" alt="" width={150} height={150} className="mcf-leon-bay h-[150px] w-auto shrink-0 object-contain max-sm:hidden" />
          </div>
        </section>
      </main>

      {/* ── CHÂN TRANG ── */}
      <footer className="mt-16 bg-primary px-6 pb-8 pt-12 text-white dark:bg-[#0e1526]">
        <div className="mx-auto grid max-w-6xl gap-8 md:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <span className="flex items-center gap-2 text-xl font-extrabold"><img src="/logo-fracile.webp" alt="" width={36} height={36} className="h-9 w-9 object-contain" />FRACILE</span>
            <p className="m-0 mt-3 max-w-sm text-sm leading-relaxed text-blue-100">{tr("Học tiếng Pháp và luyện thi DELF, DALF, TCF bằng tiếng Việt.", "Apprendre le français et préparer le DELF, le DALF, le TCF, en vietnamien.", "Learn French and prepare for the DELF, DALF and TCF, in Vietnamese.")}</p>
            {/* Miễn trừ liên kết: giữ nguyên văn từ /dieu-khoan (xem ghi chú cũ ở lịch sử LandingPage). */}
            <p className="m-0 mt-3 max-w-sm text-xs leading-relaxed text-blue-200">{tr("FRACILE là nền tảng luyện thi độc lập, không liên kết với France Éducation international hay đơn vị tổ chức DELF, DALF. Điểm trên FRACILE không phải kết quả thi chính thức.", "FRACILE est un service de préparation indépendant, sans lien avec France Éducation international ni avec les organisateurs du DELF et du DALF. Les notes FRACILE ne sont pas des résultats officiels.", "FRACILE is an independent exam prep service, not affiliated with France Éducation international or the DELF and DALF organisers. FRACILE scores are not official exam results.")}</p>
          </div>
          <div className="grid content-start gap-2 text-sm">
            <p className="m-0 text-xs font-extrabold uppercase tracking-wider text-blue-200">{tr("Học", "Apprendre", "Learn")}</p>
            {[["/decouvrir", tr("Thư viện bài tập", "Bibliothèque d'exercices", "Exercise library")], ["/ngu-phap", tr("Ngữ pháp tiếng Pháp", "Grammaire française", "French grammar")], ["/lich-thi-delf", tr("Lịch thi DELF, DALF", "Calendrier DELF, DALF", "DELF, DALF dates")], ["/grille-delf", tr("Grille DELF giải thích", "Grilles DELF expliquées", "DELF grids explained")]].map(([to, ten]) => (
              <Link key={to} to={to} className="text-white no-underline hover:text-blue-100">{ten}</Link>
            ))}
          </div>
          <div className="grid content-start gap-2 text-sm">
            <p className="m-0 text-xs font-extrabold uppercase tracking-wider text-blue-200">{tr("Hỗ trợ", "Aide", "Support")}</p>
            {[["/faq", tr("Câu hỏi thường gặp", "Questions fréquentes", "FAQ")], ["/login", tr("Đăng nhập", "Connexion", "Sign in")], ["/dieu-khoan", tr("Điều khoản sử dụng", "Conditions d'utilisation", "Terms of use")], ["/bao-mat", tr("Chính sách bảo mật", "Politique de confidentialité", "Privacy policy")]].map(([to, ten]) => (
              <Link key={to} to={to} className="text-white no-underline hover:text-blue-100">{ten}</Link>
            ))}
          </div>
        </div>
        <p className="m-0 mx-auto mt-10 max-w-6xl border-0 border-t border-solid border-white/15 pt-6 text-sm text-blue-100">© 2026 FRACILE</p>
      </footer>
    </div>
  );
}
