import React, { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Search, ArrowRight, Headphones, BookOpen, PenLine, Mic, BookA, Languages,
  CalendarCheck, Layers, Gamepad2, Timer, ClipboardList, CalendarDays, HelpCircle, LogIn, Lock, X,
  Map,
} from "lucide-react";
import { tr } from "../../shared/i18n.jsx";
import { useSeo } from "../../shared/seo.js";
import { Leon } from "../../shared/leon.jsx";
import { TAT_CA, CAP, BAI_CONG_KHAI } from "../../content/nguPhap/index.js";
import TeamSection from "./TeamSection.jsx";

/* Trang chủ công khai (21/12/2026, theo chủ dự án): khách vào là DÙNG ĐƯỢC
 * ngay, không phải trang giới thiệu. Bố cục mượn cách tổ chức của một trang
 * luyện thi khác (ô tra lớn, lưới kỹ năng, công cụ, tài nguyên), không mượn
 * chữ, hình hay màu. Bố cục đã được chủ dự án duyệt; trang giới thiệu cũ
 * (LandingPage, /gioi-thieu) BỎ HẲN, /gioi-thieu chuyển về đây.
 *
 * Cùng ngày, chủ dự án: « sao không đẹp như cũ ». Nên phần TRÌNH BÀY lấy lại từ
 * trang cũ: nền chấm + quầng màu, nhãn viên thuốc, ảnh màn hình thật trong khung
 * trình duyệt có Léon mời, thẻ gradient, hiện dần khi cuộn, dải ảnh chụp thật.
 *
 * Quy tắc giữ ở đây: không số liệu (không bịa, không đếm « 100+ đề »), không
 * chạm window/document lúc nạp module (trang được dựng sẵn ở prerender.jsx).
 * Ô tra ngữ pháp lọc ngay trên máy từ TAT_CA, không gọi mạng. */

const boDau = (s) => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/gi, "d").toLowerCase();

/* Hiện dần khi cuộn tới (tắt khi giảm chuyển động). Lấy từ trang giới thiệu cũ. */
function HienDan({ children, className = "", tre = 0, as: Tag = "div", ...con }) {
  const ref = useRef(null);
  const [thay, setThay] = useState(false);
  useEffect(() => {
    const giam = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (giam || !("IntersectionObserver" in window)) { setThay(true); return undefined; }
    const ob = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setThay(true); ob.disconnect(); } }, { threshold: 0.12 });
    if (ref.current) ob.observe(ref.current);
    return () => ob.disconnect();
  }, []);
  return (
    <Tag ref={ref} {...con} className={`transition-all duration-700 ease-out ${thay ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"} ${className}`}
      style={{ transitionDelay: `${tre}ms` }}>
      {children}
    </Tag>
  );
}

/* Ảnh màn hình sản phẩm trong khung trình duyệt. Hỏng ảnh thì không hiện gì. */
function KhungTrinhDuyet({ src, alt, className = "" }) {
  const [hong, setHong] = useState(false);
  if (hong) return null;
  return (
    <div className={`overflow-hidden rounded-2xl border border-solid border-line bg-surface shadow-[0_30px_70px_rgba(15,23,42,0.18)] ${className}`}>
      <div className="flex items-center gap-1.5 border-0 border-b border-solid border-line bg-surface2 px-4 py-2.5">
        <span className="h-2.5 w-2.5 rounded-full bg-danger/60" /><span className="h-2.5 w-2.5 rounded-full bg-warn/60" /><span className="h-2.5 w-2.5 rounded-full bg-ok/60" />
        <span className="ml-3 truncate rounded-full bg-surface px-3 py-0.5 text-[11px] font-semibold text-soft">fracile.vn</span>
      </div>
      <img src={src} alt={alt} onError={() => setHong(true)} loading="lazy" className="block w-full" />
    </div>
  );
}

const KY_NANG = () => [
  { ma: "CO", Icon: Headphones, ten: tr("Nghe hiểu", "Compréhension de l'oral", "Listening"), mo: tr("Thông báo, hội thoại, radio theo đúng dạng đề, xem lại lời nghe sau khi làm.", "Annonces, dialogues, radio au format de l'examen, transcription après coup.", "Announcements, dialogues, radio in exam format, transcripts afterwards."), mau: "from-sky-500 to-blue-600", to: "/decouvrir/entrainement" },
  { ma: "CE", Icon: BookOpen, ten: tr("Đọc hiểu", "Compréhension des écrits", "Reading"), mo: tr("Thư, quảng cáo, bài báo: trắc nghiệm, bảng tick, ghép tài liệu như trong đề.", "Lettres, annonces, articles : QCM, tableaux, appariements.", "Letters, ads, articles: multiple choice, tick tables, matching."), mau: "from-emerald-500 to-teal-600", to: "/decouvrir/entrainement" },
  { ma: "PE", Icon: PenLine, ten: tr("Viết", "Production écrite", "Writing"), mo: tr("AI chấm theo thang DELF từng trình độ, nhận xét từng tiêu chí.", "L'IA évalue selon la grille du DELF, critère par critère.", "AI marks on the DELF grid, criterion by criterion."), mau: "from-amber-500 to-orange-600", to: "/decouvrir/entrainement" },
  { ma: "PO", Icon: Mic, ten: tr("Nói", "Production orale", "Speaking"), mo: tr("Ghi âm ngay trên trang, nghe lại và nhận xét của AI.", "Enregistrez-vous et recevez l'avis de l'IA.", "Record yourself and get AI feedback."), mau: "from-fuchsia-500 to-purple-600", to: "/decouvrir/entrainement" },
  { ma: "Gr", Icon: BookA, ten: tr("Ngữ pháp", "Grammaire", "Grammar"), mo: tr("Bài A0 đến C1 giải thích bằng tiếng Việt, ví dụ có âm thanh, bài luyện chấm ngay.", "Leçons A0 à C1 en vietnamien, exemples audio, exercices corrigés.", "A0 to C1 lessons in Vietnamese, audio examples, graded practice."), mau: "from-indigo-500 to-violet-600", to: "/ngu-phap" },
  { ma: "Voc", Icon: Languages, ten: tr("Từ vựng", "Vocabulaire", "Vocabulary"), mo: tr("Học từ theo chủ đề có hình, nghe và nói theo.", "Vocabulaire par thèmes, en images et à l'oral.", "Topic vocabulary with pictures and audio."), mau: "from-rose-500 to-pink-600", to: "/etudiant/tu-vung", canTk: true },
];

const CONG_CU = () => [
  { Icon: CalendarCheck, ten: tr("Ôn hôm nay", "Révision du jour", "Today's review"), mo: tr("Ôn lại đúng phần sắp quên, mỗi ngày vài phút.", "Revoir ce qui va s'oublier, quelques minutes par jour.", "Review what you're about to forget, a few minutes a day."), mau: "from-sky-500 to-blue-600", to: "/etudiant/on-hom-nay" },
  { Icon: Layers, ten: "Flashcard", mo: tr("Bộ thẻ theo chủ đề, lặp lại ngắt quãng đúng lúc.", "Cartes par thèmes, révision espacée.", "Topic decks with spaced repetition."), mau: "from-fuchsia-500 to-purple-600", to: "/etudiant/bo-the" },
  { Icon: Gamepad2, ten: tr("Trò chơi nhanh", "Jeux rapides", "Quick games"), mo: tr("Ôn từ, giống, chính tả mà không thấy chán.", "Réviser vocabulaire, genre, orthographe en jouant.", "Review vocabulary, gender, spelling by playing."), mau: "from-indigo-500 to-violet-600", to: "/etudiant/tro-choi" },
  { Icon: Timer, ten: tr("Thi thử DELF, TCF", "Examens blancs DELF, TCF", "DELF, TCF mock exams"), mo: tr("Đồng hồ, giới hạn lượt nghe, thang điểm như kỳ thi thật.", "Chronomètre, écoutes limitées, barème du jour J.", "Timer, limited listening, real exam scoring."), mau: "from-rose-500 to-red-600", to: "/etudiant/examen" },
];

const TAI_NGUYEN = () => [
  { Icon: ClipboardList, ten: tr("Grille DELF giải thích", "Grilles DELF expliquées", "DELF grids explained"), mo: tr("Từng tiêu chí chấm, bằng tiếng Việt.", "Chaque critère, en vietnamien.", "Every criterion, in Vietnamese."), mau: "from-amber-500 to-orange-600", to: "/grille-delf" },
  { Icon: CalendarDays, ten: tr("Lịch thi DELF, DALF", "Calendrier DELF, DALF", "DELF, DALF dates"), mo: tr("Các đợt thi và hạn đăng ký.", "Sessions et inscriptions.", "Sessions and registration."), mau: "from-sky-500 to-blue-600", to: "/lich-thi-delf" },
  { Icon: BookA, ten: tr("Ngữ pháp tiếng Pháp", "Grammaire française", "French grammar"), mo: tr("Đọc miễn phí, không cần tài khoản.", "En accès libre, sans compte.", "Free to read, no account."), mau: "from-indigo-500 to-violet-600", to: "/ngu-phap" },
  { Icon: HelpCircle, ten: tr("Câu hỏi thường gặp", "Questions fréquentes", "FAQ"), mo: tr("Mọi điều về FRACILE và kỳ thi.", "Tout sur FRACILE et l'examen.", "All about FRACILE and the exam."), mau: "from-emerald-500 to-teal-600", to: "/faq" },
];

/* Ảnh chụp thật từ bản đang chạy (public/images/landing-*.webp), chữ chỉ nói thứ có thật. */
const TRUNG_BAY = () => [
  { anh: "/images/landing-thi-thu.webp", Icon: Timer, mau: "from-rose-500 to-red-600",
    ten: tr("Thi thử như ngồi trong phòng thi", "Un examen blanc comme le jour J", "Mock exams that feel real"),
    mo: tr("Tờ đề như đề DELF thật, đồng hồ đếm ngược cho cả phần thi.", "Un sujet comme au DELF, chronomètre pour toute l'épreuve.", "A paper like the real DELF, with a countdown."),
    alt: tr("Màn thi thử DELF A2, phần Nghe hiểu", "Examen blanc DELF A2, compréhension de l'oral", "DELF A2 mock exam, listening") },
  { anh: "/images/landing-ngu-phap.webp", Icon: BookA, mau: "from-amber-500 to-orange-600",
    ten: tr("Ngữ pháp giải thích bằng tiếng Việt", "La grammaire expliquée en vietnamien", "Grammar explained in Vietnamese"),
    mo: tr("Mỗi bài chia phần nhỏ, có bảng, ví dụ có âm thanh và bài luyện.", "Petites parties, tableaux, exemples audio et exercices.", "Small parts, tables, audio examples and practice."),
    alt: tr("Bài ngữ pháp Être và avoir", "Leçon Être et avoir", "The Être and avoir lesson") },
  { anh: "/images/landing-lo-trinh.webp", Icon: Map, mau: "from-sky-500 to-blue-600",
    ten: tr("Lộ trình từ vựng theo chủ đề", "Un parcours de vocabulaire", "A vocabulary path by topic"),
    mo: tr("Từng màn ngắn: nghe từ, chọn nghĩa, mở thử thách cuối chương.", "Niveaux courts : écouter, choisir le sens, relever le défi.", "Short levels: listen, pick the meaning, take the challenge."),
    alt: tr("Một câu hỏi trong Lộ trình từ vựng", "Une question du parcours", "A question from the vocabulary path") },
];

/* Cụm từ xoay vòng trong khung chọn ở tiêu đề. */
const TU_XOAY = () => ["DELF · DALF", tr("TCF Canada", "TCF Canada", "TCF Canada"), tr("TCF Pháp", "TCF France", "TCF France"), tr("Ngữ pháp A0–C1", "Grammaire A0–C1", "Grammar A0–C1")];

/* Hạt trang trí trên sân khấu (vị trí cố định để bản dựng sẵn và bản chạy giống nhau). */
const HAT = [
  { x: "6%", y: "22%", chu: "é", co: "2.6rem", t: 15, tre: 2, dx: 14, xoay: 10 },
  { x: "14%", y: "78%", co: "6px", t: 11, tre: 4, dx: -10, xoay: 0 },
  { x: "24%", y: "12%", co: "4px", t: 13, tre: 1, dx: 8, xoay: 0 },
  { x: "38%", y: "86%", chu: "ç", co: "2.2rem", t: 17, tre: 6, dx: -12, xoay: -8 },
  { x: "47%", y: "18%", co: "5px", t: 12, tre: 3, dx: 10, xoay: 0 },
  { x: "55%", y: "64%", chu: "« »", co: "1.8rem", t: 19, tre: 5, dx: 16, xoay: 6 },
  { x: "63%", y: "9%", chu: "ê", co: "2.4rem", t: 16, tre: 8, dx: -14, xoay: -10 },
  { x: "72%", y: "40%", co: "6px", t: 10, tre: 2, dx: 12, xoay: 0 },
  { x: "82%", y: "16%", co: "4px", t: 14, tre: 7, dx: -8, xoay: 0 },
  { x: "90%", y: "70%", chu: "à", co: "2.3rem", t: 18, tre: 3, dx: 10, xoay: 12 },
  { x: "94%", y: "34%", co: "5px", t: 12, tre: 9, dx: -10, xoay: 0 },
  { x: "31%", y: "46%", co: "3px", t: 13, tre: 5, dx: 8, xoay: 0 },
];

const GOI_Y = ["passé composé", "subjonctif", "articles", "imparfait", "pronoms"];

function TieuDeKhoi({ nhan, ten, phu }) {
  return (
    <HienDan>
      <p className="m-0 text-sm font-extrabold text-primary">{nhan}</p>
      <h2 className="m-0 mt-2 max-w-2xl text-3xl font-extrabold tracking-tight text-ink sm:text-4xl" style={{ textWrap: "balance" }}>{ten}</h2>
      {phu && <p className="m-0 mt-2 max-w-xl text-base text-soft">{phu}</p>}
    </HienDan>
  );
}

export default function TrangChu({ lang, langs, onLang }) {
  const [q, setQ] = useState("");
  const [cap, setCap] = useState(null);
  const [daCuon, setDaCuon] = useState(false);
  const [tuXoay, setTuXoay] = useState(0);
  const dieuHuong = useNavigate();
  /* Thanh trên đổi kiểu khi rời đỉnh sân khấu (24px). */
  useEffect(() => {
    const xem = () => setDaCuon(window.scrollY >= 24);
    xem();
    window.addEventListener("scroll", xem, { passive: true });
    return () => window.removeEventListener("scroll", xem);
  }, []);
  /* Cụm từ xoay vòng; giảm chuyển động thì đứng yên ở cụm đầu. */
  useEffect(() => {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return undefined;
    const id = setInterval(() => setTuXoay((i) => (i + 1) % TU_XOAY().length), 2600);
    return () => clearInterval(id);
  }, []);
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
  /* Nút « Tìm » / Enter: mở bài khớp đầu tiên, không có thì sang trang ngữ pháp. */
  const timNgay = (e) => { e.preventDefault(); dieuHuong(ketQua[0] ? `/ngu-phap/${ketQua[0].ma}` : "/ngu-phap"); };
  const khoa = <Lock size={13} className="shrink-0 text-soft" aria-label={tr("Cần tài khoản", "Compte requis", "Account needed")} />;

  return (
    <div className="min-h-screen bg-bg">
      {/* ── THANH TRÊN: trong suốt khi ở đỉnh sân khấu, thu về nền mờ khi cuộn ── */}
      <nav className={`fixed inset-x-0 top-0 z-50 border-0 border-b border-solid transition-all duration-300 ${daCuon ? "border-line/80 bg-surface/85 shadow-sm backdrop-blur-xl" : "border-transparent bg-transparent py-2"}`}>
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:gap-6 sm:px-8">
          <Link to="/" className={`flex items-center gap-2 text-lg font-extrabold tracking-tight no-underline transition-colors ${daCuon ? "text-ink" : "text-white"}`}>
            <img src="/logo-fracile.webp" alt="" width={34} height={34} className="h-[34px] w-[34px] object-contain" />FRACILE<span className={daCuon ? "text-primary" : "text-sky-300"}>.</span>
          </Link>
          <div className="hidden flex-1 items-center gap-6 text-sm font-semibold lg:flex">
            {[["/ngu-phap", tr("Ngữ pháp", "Grammaire", "Grammar")], ["/decouvrir/entrainement", tr("Luyện thi", "S'entraîner", "Practice")], ["/grille-delf", "Grille DELF"], ["/lich-thi-delf", tr("Lịch thi", "Calendrier", "Exam dates")], ["/faq", "FAQ"]].map(([to, ten]) => (
              <Link key={to} to={to} className={`no-underline transition-colors ${daCuon ? "text-soft hover:text-ink" : "text-white/90 hover:text-white"}`}>{ten}</Link>
            ))}
          </div>
          <div className="ml-auto flex items-center gap-2">
            {onLang && langs && (
              <div className={`hidden items-center rounded-full border border-solid p-0.5 sm:flex ${daCuon ? "border-transparent bg-surface2" : "border-white/20 bg-white/15 backdrop-blur"}`} role="group" aria-label={tr("Ngôn ngữ", "Langue", "Language")}>
                {langs.map(([ma, , ten, nhan]) => (
                  <button key={ma} type="button" onClick={() => onLang(ma)} title={ten} aria-pressed={lang === ma}
                    className={`cursor-pointer rounded-full border-0 px-2.5 py-1 font-sans text-xs font-extrabold transition-colors ${lang === ma
                      ? (daCuon ? "bg-surface text-ink shadow-sm" : "bg-white text-primary shadow-sm")
                      : (daCuon ? "bg-transparent text-soft hover:text-ink" : "bg-transparent text-white/85 hover:text-white")}`}>{nhan}</button>
                ))}
              </div>
            )}
            <Link to="/login" className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-2 text-sm font-bold no-underline transition-colors sm:px-4 ${daCuon ? "text-ink hover:bg-surface2" : "text-white/90 hover:bg-white/10 hover:text-white"}`}><LogIn size={15} />{tr("Đăng nhập", "Connexion", "Sign in")}</Link>
            <Link to="/login?dang-ky=1" className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-4 py-2 text-sm font-extrabold no-underline transition-all hover:-translate-y-0.5 ${daCuon ? "bg-primary text-white shadow-md shadow-primary/30" : "bg-white text-primary shadow-lg"}`}>{tr("Đăng ký", "S'inscrire", "Sign up")}</Link>
          </div>
        </div>
      </nav>

      {/* ── SÂN KHẤU HERO ──
          Nền gradient xanh là NGOẠI LỆ có chủ ý với quy tắc 2 (màu viết cứng), cùng
          loại với dải mời cuối trang: chữ trên nó luôn trắng, nên tương phản không
          phụ thuộc sáng/tối; bản tối chỉ đổi sang tông đêm cho đỡ chói. */}
      <header className="relative flex min-h-[88vh] flex-col justify-between overflow-hidden bg-gradient-to-br from-[#17359E] via-[#2563EB] to-[#4338CA] dark:from-[#0B132B] dark:via-[#1E3A8A] dark:to-[#312E81] lg:min-h-[92vh]">
        {/* Lưới mảnh 32px, mờ dần ở rìa */}
        <span aria-hidden className="pointer-events-none absolute inset-0 [background-image:linear-gradient(rgba(255,255,255,0.09)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.09)_1px,transparent_1px)] [background-size:32px_32px] [mask-image:radial-gradient(ellipse_at_center,black_35%,transparent_80%)]" />
        <span aria-hidden className="pointer-events-none absolute -left-32 -top-32 h-[26rem] w-[26rem] rounded-full bg-indigo-400/25 blur-3xl" />
        <span aria-hidden className="pointer-events-none absolute bottom-10 right-[8%] h-[30rem] w-[30rem] rounded-full bg-sky-300/20 blur-3xl" />
        {/* Hạt trang trí: đốm sáng + dấu tiếng Pháp, rất mờ */}
        {HAT.map((h, i) => (
          <span key={i} aria-hidden style={{ left: h.x, top: h.y, "--t": `${h.t}s`, "--tre": `${-h.tre}s`, "--dx": `${h.dx}px`, "--xoay": `${h.xoay}deg` }}
            className={`mcf-hat-troi pointer-events-none absolute select-none font-extrabold text-white ${h.chu ? "opacity-[0.12]" : "opacity-40"}`}>
            {h.chu ? <span style={{ fontSize: h.co }}>{h.chu}</span> : <span className="block rounded-full bg-white" style={{ width: h.co, height: h.co }} />}
          </span>
        ))}

        <div className="relative mx-auto grid w-full max-w-7xl flex-1 items-center gap-8 px-5 pb-28 pt-28 sm:px-8 lg:grid-cols-[1.15fr_0.85fr] lg:pb-32 lg:pt-32">
          <div className="mcf-cau-vao min-w-0">
            <span className="inline-flex items-center gap-2 rounded-full border border-solid border-white/25 bg-white/15 px-3 py-1 text-xs font-extrabold text-white backdrop-blur">
              <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-300" />{tr("Học thử ngay, không cần tài khoản", "Essai immédiat, sans compte", "Try now, no account needed")}
            </span>
            <h1 className="m-0 mt-5">
              <span className="block text-2xl font-extrabold tracking-tight text-white/90 sm:text-4xl">{tr("Học tiếng Pháp mỗi ngày,", "Le français chaque jour,", "French every day,")}</span>
              <span className="mt-1 block text-4xl font-extrabold leading-[1.06] tracking-tight text-white sm:text-6xl lg:text-[4rem]">
                {tr("Luyện thi ", "Préparez ", "Prepare ")}
                <span className="relative mt-2 inline-flex items-center rounded-xl bg-white/20 px-3 py-0.5 backdrop-blur-sm sm:mt-0">
                  <span key={tuXoay} className="mcf-tu-vao whitespace-nowrap">{TU_XOAY()[tuXoay]}</span>
                  <span aria-hidden className="mcf-con-tro ml-1 inline-block h-[0.85em] w-[3px] rounded-full bg-white" />
                  <span className="absolute -right-2 -top-3 rounded-md bg-white px-2 py-0.5 text-[10px] font-black uppercase tracking-wider text-primary shadow-sm">FRACILE</span>
                </span>
              </span>
            </h1>
            <p className="m-0 mt-5 max-w-xl text-base text-blue-50/90 sm:text-lg">{tr("Tra ngữ pháp, chọn trình độ hoặc kỹ năng rồi luyện ngay. Bài theo đúng khung đề, giải thích bằng tiếng Việt.", "Cherchez une leçon, choisissez un niveau ou une compétence et entraînez-vous. Au format de l'examen, expliqué en vietnamien.", "Look up grammar, pick a level or a skill and practise. Exam format, explained in Vietnamese.")}</p>

            {/* Khối lệnh: ô tra + gợi ý + trình độ */}
            <form role="search" onSubmit={timNgay} className="mt-7 max-w-2xl">
              <div className="flex items-center gap-2 rounded-2xl bg-white p-1.5 text-slate-900 shadow-[0_20px_50px_rgba(15,23,42,0.28)] focus-within:ring-4 focus-within:ring-sky-300/40">
                <Search size={21} className="ml-2.5 shrink-0 text-primary" />
                <input value={q} onChange={(e) => setQ(e.target.value)} type="text" enterKeyHint="search"
                  placeholder={tr("Tra ngữ pháp: passé composé, subjonctif…", "Chercher : passé composé, subjonctif…", "Search grammar: passé composé, subjonctif…")}
                  aria-label={tr("Tra ngữ pháp", "Chercher une leçon de grammaire", "Search grammar")}
                  className="min-w-0 flex-1 border-0 bg-transparent py-2 font-sans text-base text-slate-900 outline-none placeholder:text-slate-500 sm:text-lg" />
                {q && <button type="button" onClick={() => setQ("")} aria-label={tr("Xoá", "Effacer", "Clear")} className="cursor-pointer border-0 bg-transparent p-1 text-slate-500"><X size={18} /></button>}
                <button type="submit" className="cursor-pointer rounded-xl border-0 bg-primary px-4 py-2.5 font-sans text-sm font-bold text-white transition-colors hover:bg-blue-700">{tr("Tìm", "Chercher", "Search")}</button>
              </div>

              {dangTra && (
                <div className="mt-3 rounded-2xl border border-solid border-line bg-surface p-2.5 shadow-xl">
                  {ketQua.length ? (
                    <ul className="m-0 grid max-h-72 list-none gap-1 overflow-y-auto p-0 sm:grid-cols-2">
                      {ketQua.map((b) => (
                        <li key={b.ma}>
                          <Link to={`/ngu-phap/${b.ma}`} className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-ink no-underline hover:bg-primary-soft">
                            <span className="shrink-0 rounded-lg bg-primary-soft px-2 py-0.5 text-xs font-extrabold text-primary">{b.cap}</span>
                            <span className="min-w-0 flex-1 truncate text-sm font-bold">{b.ten}</span>
                            {!BAI_CONG_KHAI.has(b.ma) && khoa}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="m-0 p-2 text-sm text-soft">{tr("Chưa thấy bài khớp. Thử từ khác, hoặc ", "Aucune leçon trouvée. Essayez un autre mot, ou ", "No lesson found. Try another word, or ")}<Link to="/ngu-phap" className="font-bold text-primary no-underline">{tr("xem mọi bài ngữ pháp", "voir toute la grammaire", "browse all grammar")}</Link>.</p>
                  )}
                </div>
              )}

              <div className="mt-4 flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold text-white/80">{tr("Thử:", "Essayez :", "Try:")}</span>
                {GOI_Y.map((g) => (
                  <button key={g} type="button" onClick={() => setQ(g)} className="cursor-pointer rounded-full border border-solid border-white/20 bg-white/[0.12] px-3 py-1 font-sans text-xs font-bold text-white transition-colors hover:bg-white/25"><em>{g}</em></button>
                ))}
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <span className="mr-1 text-xs font-bold text-white/80">{tr("Trình độ:", "Niveau :", "Level:")}</span>
                {CAP.map((c) => (
                  <button key={c} type="button" onClick={() => setCap(cap === c ? null : c)} aria-pressed={cap === c}
                    className={`cursor-pointer rounded-xl border-0 px-3 py-1.5 font-sans text-sm font-extrabold transition-all hover:-translate-y-0.5 ${cap === c ? "bg-white text-primary shadow-md" : "bg-white/15 text-white hover:bg-white hover:text-primary"}`}>{c}</button>
                ))}
              </div>
            </form>
          </div>

          {/* Cột phải: ảnh màn hình thật nghiêng nhẹ phía sau, Léon lớn ở tiền cảnh */}
          <div className="relative mx-auto h-[360px] w-full max-w-[520px] sm:h-[450px] lg:h-[520px]">
            <div className="absolute right-4 top-4 hidden w-[88%] [transform:perspective(1200px)_rotateY(-14deg)_rotateX(4deg)] sm:block">
              <div className="overflow-hidden rounded-2xl border border-solid border-white/25 bg-white/10 shadow-[0_30px_70px_rgba(15,23,42,0.35)] backdrop-blur">
                <div className="flex items-center gap-1.5 border-0 border-b border-solid border-white/20 px-4 py-2.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-white/50" /><span className="h-2.5 w-2.5 rounded-full bg-white/50" /><span className="h-2.5 w-2.5 rounded-full bg-white/50" />
                  <span className="ml-3 truncate rounded-full bg-white/20 px-3 py-0.5 text-[11px] font-semibold text-white">fracile.vn</span>
                </div>
                <img src="/images/landing-luyen-tap.webp" alt={tr("Màn Luyện tập theo trình độ của FRACILE", "L'écran d'entraînement par niveau de FRACILE", "FRACILE's level-based practice screen")} className="block w-full opacity-95" />
              </div>
            </div>
            <img src="/leon/leon-lon.webp" alt={tr("Léon, linh vật của FRACILE, đang chào bạn", "Léon, la mascotte de FRACILE, vous accueille", "Léon, FRACILE's mascot, welcomes you")}
              width={300} height={346} className="mcf-leon-bay absolute bottom-0 right-0 h-[340px] w-auto object-contain drop-shadow-[0_24px_30px_rgba(0,0,0,0.35)] sm:h-[430px] lg:h-[490px]" />
            <Link to="/decouvrir/entrainement"
              className="mcf-bong-nhun group absolute bottom-[58%] left-0 z-10 max-w-[14rem] rounded-3xl rounded-br-md bg-white px-4 py-3 text-slate-900 no-underline shadow-[0_18px_40px_rgba(0,0,0,0.25)] sm:left-[4%]">
              <span className="block text-base font-extrabold"><em>Bonjour !</em> 🐾</span>
              <span className="mt-0.5 block text-[13px] leading-snug text-slate-600">{tr("Mình là Léon. Làm thử 1 câu cùng mình nhé!", "Moi, c'est Léon. Fais un exercice avec moi !", "I'm Léon. Try a question with me!")}</span>
              <span className="mt-1.5 inline-flex items-center gap-1 text-sm font-bold text-primary">{tr("Vào luyện", "C'est parti", "Let's go")} <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" /></span>
            </Link>
          </div>
        </div>

        {/* Sóng đáy: lớp mờ trôi chậm phía sau, lớp dưới cùng trùng màu nền trang */}
        <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-24 overflow-hidden sm:h-32">
          <svg className="mcf-song-troi-cham absolute bottom-3 left-0 h-full w-[200%] fill-white/15" viewBox="0 0 2880 120" preserveAspectRatio="none">
            <path d="M0 70 C240 20 480 20 720 60 C960 100 1200 100 1440 60 C1680 20 1920 20 2160 60 C2400 100 2640 100 2880 60 V120 H0 Z" />
          </svg>
          <svg className="mcf-song-troi absolute bottom-0 left-0 h-[85%] w-[200%] fill-white/15" viewBox="0 0 2880 120" preserveAspectRatio="none">
            <path d="M0 60 C200 100 520 10 720 50 C920 90 1240 20 1440 60 C1640 100 1960 10 2160 50 C2360 90 2680 20 2880 60 V120 H0 Z" />
          </svg>
          <svg className="absolute bottom-0 left-0 h-[60%] w-full" viewBox="0 0 1440 80" preserveAspectRatio="none" style={{ fill: "rgb(var(--mcf-bg-rgb))" }}>
            <path d="M0 40 C180 70 360 10 540 30 C720 50 900 75 1080 45 C1260 15 1350 30 1440 40 V80 H0 Z" />
          </svg>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5">
        {/* ── KỸ NĂNG ── */}
        <section className="mt-10">
          <TieuDeKhoi nhan="DELF · DALF · TCF" ten={tr("Chọn kỹ năng, luyện ngay", "Choisissez une compétence", "Pick a skill, practise now")} />
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {KY_NANG().map(({ ma, Icon, ten, mo, mau, to, canTk }, i) => (
              <HienDan key={ma} tre={i * 70}>
                <Link to={to} className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-solid border-line bg-surface p-6 text-ink no-underline transition-all duration-300 hover:-translate-y-1 hover:shadow-xl motion-reduce:transition-none">
                  <span aria-hidden className={`pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-gradient-to-br ${mau} opacity-[0.12] transition-transform duration-500 group-hover:scale-125`} />
                  <span className="relative flex items-center gap-3">
                    <span className={`grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br ${mau} text-white shadow-md transition-transform duration-300 group-hover:rotate-[-6deg] group-hover:scale-110`}><Icon size={22} /></span>
                    <span className="text-2xl font-extrabold text-ink">{ma}</span>
                  </span>
                  <span className="relative mt-4 flex items-center gap-2 text-base font-extrabold">{ten}{canTk && khoa}</span>
                  <span className="relative mt-1.5 block flex-1 text-sm leading-relaxed text-soft">{mo}</span>
                  <span className="relative mt-4 inline-flex items-center gap-1 text-sm font-extrabold text-primary">{tr("Luyện ngay", "S'entraîner", "Practise")} <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" /></span>
                </Link>
              </HienDan>
            ))}
          </div>
        </section>

        {/* ── HỌC MỖI NGÀY ── */}
        <section className="mt-24">
          <div className="grid items-end gap-6 lg:grid-cols-[1fr_auto]">
            <TieuDeKhoi nhan={tr("Ngoài giờ luyện đề", "En dehors des sujets", "Beyond exam practice")} ten={tr("Học đều mỗi ngày mà không thấy chán", "Apprendre chaque jour sans s'ennuyer", "Study every day without getting bored")}
              phu={tr("Tạo tài khoản miễn phí để lưu tiến độ.", "Un compte gratuit garde vos progrès.", "A free account keeps your progress.")} />
            <HienDan tre={150} className="hidden lg:block"><Leon cam="hoc" size={120} className="mcf-leon-bay" /></HienDan>
          </div>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {CONG_CU().map(({ Icon, ten, mo, mau, to }, i) => (
              <HienDan key={to} tre={i * 70}>
                <Link to={to} className="group flex h-full flex-col gap-4 rounded-3xl border border-solid border-line bg-surface p-5 text-ink no-underline transition-all duration-300 hover:-translate-y-1 hover:shadow-lg motion-reduce:transition-none">
                  <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-br ${mau} text-white shadow-md transition-transform duration-300 group-hover:rotate-[-6deg] group-hover:scale-110`}><Icon size={22} /></span>
                  <span>
                    <span className="flex items-center gap-2 text-base font-extrabold">{ten}{khoa}</span>
                    <span className="mt-1 block text-sm leading-relaxed text-soft">{mo}</span>
                  </span>
                </Link>
              </HienDan>
            ))}
          </div>
        </section>

        {/* ── BÊN TRONG FRACILE: ảnh chụp thật ── */}
        <section className="mt-24">
          <TieuDeKhoi nhan={tr("Bên trong FRACILE", "Dans FRACILE", "Inside FRACILE")} ten={tr("Màn hình thật, không phải ảnh minh hoạ", "De vrais écrans, pas des maquettes", "Real screens, not mock-ups")} />
          <div className="mt-8 grid gap-6 lg:grid-cols-3">
            {TRUNG_BAY().map((m, i) => (
              <HienDan key={m.anh} tre={i * 90} className="flex flex-col">
                <KhungTrinhDuyet src={m.anh} alt={m.alt} />
                <div className="mt-5 flex items-start gap-3">
                  <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br ${m.mau} text-white shadow-md`}><m.Icon size={18} /></span>
                  <div className="min-w-0">
                    <h3 className="m-0 text-base font-extrabold text-ink">{m.ten}</h3>
                    <p className="m-0 mt-1 text-sm leading-relaxed text-soft">{m.mo}</p>
                  </div>
                </div>
              </HienDan>
            ))}
          </div>
        </section>

        {/* ── TÀI NGUYÊN MIỄN PHÍ ── */}
        <section className="mt-24">
          <TieuDeKhoi nhan={tr("Miễn phí", "Gratuit", "Free")} ten={tr("Tài nguyên cho kỳ thi", "Ressources pour l'examen", "Exam resources")} />
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {TAI_NGUYEN().map(({ Icon, ten, mo, mau, to }, i) => (
              <HienDan key={to} tre={i * 70}>
                <Link to={to} className="group flex h-full items-start gap-3 rounded-2xl border border-solid border-line bg-surface p-4 text-ink no-underline transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md">
                  <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br ${mau} text-white shadow-sm`}><Icon size={18} /></span>
                  <span className="min-w-0">
                    <span className="block text-sm font-extrabold">{ten}</span>
                    <span className="mt-0.5 block text-xs leading-relaxed text-soft">{mo}</span>
                  </span>
                </Link>
              </HienDan>
            ))}
          </div>
        </section>

        {/* ── ĐỘI NGŨ XÂY DỰNG (giữ từ trang giới thiệu cũ, theo chủ dự án 21/12) ── */}
        <TeamSection />

        {/* ── LỜI MỜI ── */}
        <HienDan as="section" className="relative mt-24 overflow-hidden rounded-[2rem] bg-gradient-to-br from-indigo-600 via-primary to-sky-500 p-8 text-white shadow-[0_24px_60px_rgba(37,99,235,0.3)] sm:p-12">
          <span aria-hidden className="absolute -left-20 -top-20 h-64 w-64 rounded-full bg-white/10" />
          <span aria-hidden className="absolute -bottom-24 right-1/3 h-56 w-56 rounded-full bg-sky-300/20 blur-2xl" />
          <div className="relative flex flex-wrap items-center gap-8">
            <div className="min-w-0 flex-1">
              <h2 className="m-0 text-3xl font-extrabold tracking-tight sm:text-4xl" style={{ textWrap: "balance" }}>{tr("Sẵn sàng cho kỳ thi của bạn?", "Prêt pour votre examen ?", "Ready for your exam?")}</h2>
              <p className="m-0 mt-3 max-w-xl text-base text-white/85">{tr("Tạo tài khoản miễn phí để lưu tiến độ, mở thi thử và nhận AI chấm bài.", "Créez un compte gratuit pour garder vos progrès, passer des examens blancs et être corrigé par l'IA.", "Create a free account to save progress, sit mock exams and get AI marking.")}</p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link to="/login?dang-ky=1" className="inline-flex items-center gap-2 rounded-2xl bg-white px-6 py-3 text-sm font-extrabold text-primary no-underline shadow-lg transition-transform hover:-translate-y-0.5">{tr("Tạo tài khoản", "Créer un compte", "Create an account")} <ArrowRight size={16} /></Link>
                <Link to="/login" className="inline-flex items-center gap-2 rounded-2xl border border-solid border-white/40 px-6 py-3 text-sm font-bold text-white no-underline transition-colors hover:bg-white/10">{tr("Đăng nhập", "Connexion", "Sign in")}</Link>
              </div>
            </div>
            <Leon cam="phap" size={170} className="mcf-leon-bay shrink-0 drop-shadow-[0_16px_24px_rgba(0,0,0,0.3)] max-sm:hidden" />
          </div>
        </HienDan>
      </main>

      {/* ── CHÂN TRANG ── */}
      <footer className="mt-24 bg-primary px-6 pb-8 pt-12 text-white dark:bg-[#0e1526]">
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
