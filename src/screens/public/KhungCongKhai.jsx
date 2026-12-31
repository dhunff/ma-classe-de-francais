import React, { createContext, useContext, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router-dom";
import { LogIn, ArrowRight, Menu, X } from "lucide-react";
import { tr } from "../../shared/i18n.jsx";
import { Leon } from "../../shared/leon.jsx";
import { ROLE_HOME } from "../../layout/navItems.js";

/* Phiên đăng nhập cho các trang công khai (23/12, chủ dự án: « đăng nhập rồi vẫn ở được giao diện này »).
   App.jsx cấp giá trị; bản dựng sẵn lúc build không có Provider nên luôn là khách (null). */
export const PhienCongKhai = createContext(null);

/* null = khách. Đã đăng nhập: `nha` là trang chủ của vai, `chu` là chữ trên nút đưa vào đó. */
export function useVaoHoc() {
  const phien = useContext(PhienCongKhai);
  const nha = phien && ROLE_HOME[phien.role];
  if (!nha) return null;
  return { nha, chu: phien.role === "admin" ? tr("Vào trang quản trị", "Administration", "Admin area") : phien.role === "teacher" ? tr("Vào cổng giáo viên", "Espace professeur", "Teacher area") : tr("Vào học", "Continuer à apprendre", "Go to my lessons") };
}

const MUC_MENU = () => [["/ngu-phap", tr("Ngữ pháp", "Grammaire", "Grammar")], ["/decouvrir/entrainement", tr("Luyện thi", "S'entraîner", "Practice")], ["/grille-delf", "Grille DELF"], ["/lich-thi-delf", tr("Lịch thi", "Calendrier", "Exam dates")], ["/bang-gia", tr("Bảng giá", "Tarifs", "Pricing")], ["/faq", "FAQ"]];

/* Menu cho màn hẹp hơn 1024 px (nơi hàng link bị ẩn). Dựng ra body: thanh trên có backdrop-blur nên `fixed` bên trong bị kẹt. */
function NganMenu({ dong, vao, lang, langs, onLang }) {
  const nutDong = useRef(null);
  useEffect(() => {
    const truoc = document.activeElement, cuon = document.body.style.overflow;
    const phim = (e) => { if (e.key === "Escape") dong(); };
    const rong = window.matchMedia("(min-width: 1024px)"), khiRong = () => { if (rong.matches) dong(); };
    document.body.style.overflow = "hidden";
    nutDong.current?.focus();
    window.addEventListener("keydown", phim);
    rong.addEventListener("change", khiRong);
    return () => { document.body.style.overflow = cuon; window.removeEventListener("keydown", phim); rong.removeEventListener("change", khiRong); truoc?.focus?.(); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return createPortal(
    <div data-no-global-accent="true" className="fixed inset-0 z-[60] lg:hidden">
      <div aria-hidden onClick={dong} className="absolute inset-0 bg-black/50" />
      <div role="dialog" aria-modal="true" aria-label={tr("Menu", "Menu", "Menu")} className="absolute inset-y-0 right-0 flex w-72 max-w-[85vw] flex-col gap-4 overflow-y-auto bg-surface p-5 shadow-2xl">
        <div className="flex items-center justify-between">
          <span className="text-base font-extrabold text-ink">Menu</span>
          <button ref={nutDong} type="button" onClick={dong} aria-label={tr("Đóng menu", "Fermer le menu", "Close menu")} className="grid h-11 w-11 cursor-pointer place-items-center rounded-full border-0 bg-surface2 text-ink"><X size={20} /></button>
        </div>
        <nav className="grid">
          {MUC_MENU().map(([to, ten]) => <Link key={to} to={to} onClick={dong} className="flex min-h-[44px] items-center rounded-xl px-3 text-base font-bold text-ink no-underline hover:bg-surface2">{ten}</Link>)}
        </nav>
        {onLang && langs && (
          <div className="flex rounded-full bg-surface2 p-1" role="group" aria-label={tr("Ngôn ngữ", "Langue", "Language")}>
            {langs.map(([ma, , ten, nhan]) => (
              <button key={ma} type="button" onClick={() => onLang(ma)} title={ten} aria-pressed={lang === ma}
                className={`min-h-[40px] flex-1 cursor-pointer rounded-full border-0 font-sans text-sm font-extrabold ${lang === ma ? "bg-surface text-ink shadow-sm" : "bg-transparent text-soft"}`}>{nhan}</button>
            ))}
          </div>
        )}
        {!vao && <Link to="/login" onClick={dong} className="flex min-h-[44px] items-center justify-center gap-2 rounded-2xl border border-solid border-line text-sm font-bold text-ink no-underline"><LogIn size={15} />{tr("Đăng nhập", "Connexion", "Sign in")}</Link>}
      </div>
    </div>, document.body);
}

/* Khung trang công khai dùng chung (21/12): thanh trên cố định + chân trang, để
 * trang chủ, Ngữ pháp và các trang khác cùng một bộ mặt.
 *
 * `heroToi`: trang mở đầu bằng sân khấu nền tối, nên thanh trên TRONG SUỐT chữ
 * trắng ở đỉnh, cuộn quá 24 px mới thu về nền kính mờ. Không có cờ này thì thanh
 * luôn ở dạng kính mờ, và nội dung phải tự chừa 64 px phía trên (pt-16). */

export function ThanhTrenCongKhai({ heroToi = false, lang, langs, onLang }) {
  const [daCuon, setDaCuon] = useState(!heroToi);
  const [moMenu, setMoMenu] = useState(false);
  const vao = useVaoHoc();
  useEffect(() => {
    if (!heroToi) return undefined;
    const xem = () => setDaCuon(window.scrollY >= 24);
    xem();
    window.addEventListener("scroll", xem, { passive: true });
    window.addEventListener("resize", xem, { passive: true });
    return () => { window.removeEventListener("scroll", xem); window.removeEventListener("resize", xem); };
  }, [heroToi]);
  return (
    <nav className={`fixed inset-x-0 top-0 z-50 border-0 border-b border-solid transition-all duration-300 ${daCuon ? "border-line/80 bg-surface/85 shadow-sm backdrop-blur-xl" : "border-transparent bg-transparent py-2"}`}>
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:gap-6 sm:px-8">
        <Link to="/" className={`flex items-center gap-2 text-lg font-extrabold tracking-tight no-underline transition-colors ${daCuon ? "text-ink" : "text-white"}`}>
          <img src="/logo-fracile.webp" alt="" width={34} height={34} className="h-[34px] w-[34px] object-contain" />FRACILE
        </Link>
        <div className="hidden flex-1 items-center gap-3.5 whitespace-nowrap text-sm font-semibold lg:flex xl:gap-6">
          {MUC_MENU().map(([to, ten]) => (
            <Link key={to} to={to} className={`no-underline transition-colors ${daCuon ? "text-soft hover:text-ink" : "text-white/90 hover:text-white"}`}>{ten}</Link>
          ))}
        </div>
        <div className="ml-auto flex min-w-0 items-center gap-2">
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
          {vao ? (
            <Link to={vao.nha} className={`inline-flex min-w-0 items-center gap-1.5 whitespace-nowrap rounded-full px-4 py-2 text-sm font-extrabold no-underline transition-all hover:-translate-y-0.5 ${daCuon ? "bg-primary text-white shadow-md shadow-primary/30" : "bg-white text-primary shadow-lg"}`}><span className="truncate">{vao.chu}</span><ArrowRight size={15} className="hidden shrink-0 sm:block" /></Link>
          ) : (
            <>
              <Link to="/login" className={`hidden items-center gap-1.5 whitespace-nowrap rounded-full px-4 py-2 text-sm font-bold no-underline transition-colors sm:inline-flex ${daCuon ? "text-ink hover:bg-surface2" : "text-white/90 hover:bg-white/10 hover:text-white"}`}><LogIn size={15} />{tr("Đăng nhập", "Connexion", "Sign in")}</Link>
              <Link to="/login?dang-ky=1" className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-4 py-2 text-sm font-extrabold no-underline transition-all hover:-translate-y-0.5 ${daCuon ? "bg-primary text-white shadow-md shadow-primary/30" : "bg-white text-primary shadow-lg"}`}>{tr("Đăng ký", "S'inscrire", "Sign up")}</Link>
            </>
          )}
          <button type="button" onClick={() => setMoMenu(true)} aria-label={tr("Mở menu", "Ouvrir le menu", "Open menu")} aria-haspopup="dialog" aria-expanded={moMenu}
            className={`grid h-11 w-11 shrink-0 cursor-pointer place-items-center rounded-full border-0 lg:hidden ${daCuon ? "bg-surface2 text-ink" : "bg-white/15 text-white"}`}><Menu size={20} /></button>
        </div>
      </div>
      {moMenu && <NganMenu dong={() => setMoMenu(false)} vao={vao} lang={lang} langs={langs} onLang={onLang} />}
    </nav>
  );
}

export function ChanTrangCongKhai() {
  const vao = useVaoHoc();
  return (
    <>
      {/* Dải phân cách mềm phía trên chân trang */}
      <div aria-hidden className="mx-auto mt-24 h-px max-w-5xl bg-gradient-to-r from-transparent via-primary/40 to-transparent" />
      <footer className="mt-10 bg-primary px-6 pb-8 pt-12 text-white dark:bg-[#0e1526]">
        <div className="mx-auto grid max-w-6xl gap-8 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr]">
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
            {[["/bang-gia", tr("Bảng giá & Quyền lợi VIP", "Tarifs et avantages VIP", "Pricing & VIP benefits")], ["/faq", tr("Câu hỏi thường gặp", "Questions fréquentes", "FAQ")], vao ? [vao.nha, vao.chu] : ["/login", tr("Đăng nhập", "Connexion", "Sign in")], ["/dieu-khoan", tr("Điều khoản sử dụng", "Conditions d'utilisation", "Terms of use")], ["/bao-mat", tr("Chính sách bảo mật", "Politique de confidentialité", "Privacy policy")]].map(([to, ten]) => (
              <Link key={to} to={to} className="text-white no-underline hover:text-blue-100">{ten}</Link>
            ))}
          </div>
          <div className="grid content-start gap-2 text-sm">
            <p className="m-0 text-xs font-extrabold uppercase tracking-wider text-blue-200">{tr("Hợp tác", "Partenariat", "Partnership")}</p>
            <Link to="/doi-tac-giao-vien" className="text-white no-underline hover:text-blue-100">{tr("Dành cho Giáo viên", "Espace enseignants", "For teachers")}</Link>
          </div>
        </div>
        <p className="m-0 mx-auto mt-10 max-w-6xl border-0 border-t border-solid border-white/15 pt-6 text-sm text-blue-100">© 2026 FRACILE</p>
      </footer>
    </>
  );
}

export default function KhungCongKhai({ children, heroToi = false, lang, langs, onLang }) {
  return (
    <div data-no-global-accent="true" className="min-h-screen bg-bg">
      <ThanhTrenCongKhai heroToi={heroToi} lang={lang} langs={langs} onLang={onLang} />
      {children}
      <ChanTrangCongKhai />
    </div>
  );
}

/* Hiện dần khi cuộn tới, so le theo `tre` (ms). `xucGiac`: sau khi hiện xong thì
   thẻ nhấc lên khi rê chuột, lún nhẹ khi bấm. Giảm chuyển động thì hiện ngay.
   Bắt đầu hiện khi còn cách khung nhìn 280 px, để cuộn nhanh không thấy khối trống. */
export function HienDan({ children, className = "", tre = 0, xucGiac = false, refNgoai, as: Tag = "div", ...con }) {
  const ref = useRef(null);
  const ganRef = (el) => { ref.current = el; if (refNgoai) refNgoai.current = el; };
  const [thay, setThay] = useState(false);
  const [xong, setXong] = useState(false);
  useEffect(() => {
    const giam = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (giam || !("IntersectionObserver" in window)) { setThay(true); setXong(true); return undefined; }
    const ob = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setThay(true); ob.disconnect(); } }, { rootMargin: "280px 0px", threshold: 0.05 });
    if (ref.current) ob.observe(ref.current);
    return () => ob.disconnect();
  }, []);
  /* Hết lượt hiện (độ trễ + 550 ms) thì bỏ lớp hiện dần, trả transform cho hover. */
  useEffect(() => {
    if (!thay || xong) return undefined;
    const id = setTimeout(() => setXong(true), tre + 600);
    return () => clearTimeout(id);
  }, [thay, xong, tre]);
  return (
    <Tag ref={ganRef} {...con} data-thay={thay ? "1" : "0"}
      className={`${xong ? (xucGiac ? "mcf-xuc-giac" : "") : "mcf-hien"} ${className}`}
      style={xong ? undefined : { transitionDelay: `${tre}ms` }}>
      {children}
    </Tag>
  );
}

/* Khung xương cho trang Ngữ pháp lúc ứng dụng còn kiểm phiên đăng nhập: thanh trên,
   sân khấu, dải trình độ và lưới thẻ xám nhấp nháy, cùng kích thước bố cục thật. */
export function KhungXuongCongKhai() {
  const khoi = "animate-pulse rounded-2xl bg-surface2";
  return (
    <div aria-busy="true" aria-label={tr("Đang tải", "Chargement", "Loading")} className="min-h-screen bg-bg">
      <div className="h-16 border-0 border-b border-solid border-line bg-surface" />
      <div className="bg-gradient-to-br from-[#17359E] via-[#2563EB] to-[#4338CA] px-4 pb-14 pt-12 dark:from-[#0B132B] dark:via-[#1E3A8A] dark:to-[#312E81]">
        <div className="mx-auto max-w-6xl">
          <div className="h-6 w-48 animate-pulse rounded-full bg-white/20" />
          <div className="mt-4 h-10 w-full max-w-xl animate-pulse rounded-2xl bg-white/20" />
          <div className="mt-6 h-14 w-full max-w-2xl animate-pulse rounded-2xl bg-white/30" />
        </div>
      </div>
      <div className="mx-auto max-w-6xl px-4">
        <div className="mt-6 flex gap-2">{Array.from({ length: 7 }, (_, i) => <div key={i} className="h-9 w-16 animate-pulse rounded-full bg-surface2" />)}</div>
        <div className={`mt-6 h-28 ${khoi}`} />
        <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{Array.from({ length: 6 }, (_, i) => <div key={i} className={`h-36 ${khoi}`} />)}</div>
      </div>
    </div>
  );
}

/* Sân khấu đầu trang công khai (21/12): nền xanh như trang chủ (ngoại lệ màu có chủ ý,
   chữ luôn trắng), nhãn viên thuốc, tiêu đề, mô tả, Léon bên phải và một khe `children`
   ở chân (thanh chọn cấp, thanh chọn đối tượng…). Dùng trong KhungCongKhai heroToi. */
export function HeroCongKhai({ nhan, Icon, tieuDe, moTa, cam = "hoc", gon = false, children }) {
  return (
    <header className={`relative overflow-hidden bg-gradient-to-br from-[#17359E] via-[#2563EB] to-[#4338CA] pb-10 pt-28 text-white dark:from-[#0B132B] dark:via-[#1E3A8A] dark:to-[#312E81] ${gon ? "sm:pb-10 sm:pt-28" : "sm:pb-12 sm:pt-32"}`}>
      <span aria-hidden className="pointer-events-none absolute inset-0 [background-image:linear-gradient(rgba(255,255,255,0.07)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.07)_1px,transparent_1px)] [background-size:32px_32px] [mask-image:radial-gradient(ellipse_at_center,black_35%,transparent_80%)]" />
      <span aria-hidden className="absolute -right-24 -top-24 h-80 w-80 rounded-full bg-sky-300/25 blur-3xl" />
      <div className="relative mx-auto grid max-w-7xl items-center gap-8 px-5 lg:grid-cols-[1fr_auto]">
        <div className="min-w-0">
          <span className="inline-flex items-center gap-2 rounded-full border border-solid border-white/25 bg-white/15 px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider backdrop-blur">
            {Icon && <Icon size={14} />} {nhan}
          </span>
          <h1 className={`m-0 mt-4 max-w-3xl font-extrabold leading-tight tracking-tight ${gon ? "text-3xl sm:text-4xl" : "text-3xl sm:text-5xl"}`} style={{ textWrap: "balance" }}>{tieuDe}</h1>
          {moTa && <p className="m-0 mt-3 max-w-2xl text-base text-blue-50/90">{moTa}</p>}
          {children && <div className="mt-7">{children}</div>}
        </div>
        {cam && <Leon cam={cam} size={gon ? 120 : 170} className="mcf-leon-bay hidden shrink-0 drop-shadow-[0_20px_30px_rgba(0,0,0,0.3)] lg:block" />}
      </div>
    </header>
  );
}

/* Dải nút viên thuốc trên nền sân khấu tối (chọn cấp, chọn đối tượng). `luoi`: điện thoại xếp lưới 2 × 2 thay vì cuộn ngang. */
export function DaiChonTrenHero({ ds, chon, onChon, nhanNhom, luoi = false }) {
  return (
    <div className={luoi ? "grid grid-cols-2 gap-2 sm:flex sm:flex-wrap" : "no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 pb-1"} role="tablist" aria-label={nhanNhom}>
      {ds.map(([ma, ten]) => (
        <button key={ma} type="button" role="tab" aria-selected={chon === ma} onClick={() => onChon(ma)}
          className={`shrink-0 cursor-pointer whitespace-nowrap rounded-full border-0 py-2 font-sans text-sm font-extrabold transition-all ${luoi ? "min-h-[44px] px-2 sm:px-4" : "px-4"} ${chon === ma ? "bg-white text-primary shadow-lg" : "bg-white/15 text-white hover:-translate-y-0.5 hover:bg-white/25"}`}>{ten}</button>
      ))}
    </div>
  );
}
