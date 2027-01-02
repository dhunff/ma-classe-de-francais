import './storageShim.js'
import React, { useState, useEffect, useCallback } from "react";
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom'

import AppLayout from './layout/AppLayout.jsx'
import RequireRole from './routes/RequireRole.jsx'
import LoginGate from './screens/LoginGate.jsx'
import { ROLE_HOME, ADMIN_NAV, STUDENT_NAV } from './layout/navItems.js'
import ExamMode from './screens/exam/ExamMode.jsx'
import TcfCanada, { TcfPhap } from './screens/exam/TcfCanada.jsx'
import TuVung from './screens/student/TuVung.jsx'
import BanMoi from './layout/BanMoi.jsx'
import GuiThongBao from './screens/teacher/GuiThongBao.jsx'
import { useNhipTim } from './shared/hienDien.js'
/* Nhịp tim online (123) cho học sinh, trên MỌI trang, không riêng Student. */
function NhipTim({ bat }) { useNhipTim(bat); return null }
import ExamComposer from './screens/teacher/ExamComposer.jsx'
import BoTheApp from './screens/student/BoTheApp.jsx'
import NgheNoi from './screens/student/NgheNoi.jsx'
import TienBoVip from './screens/student/TienBoVip.jsx'
import NguPhap from './screens/student/NguPhap.jsx'
import BaiLuyenCuaToi from "./screens/student/BaiLuyenCuaToi.jsx";
import OnHomNay from "./screens/student/OnHomNay.jsx";
import TiemQua from "./screens/student/TiemQua.jsx";
import KiemTraDinhKy from "./screens/student/KiemTraDinhKy.jsx";
import LoTrinh from './screens/student/LoTrinh.jsx'
import TroChoiNhanh from './screens/student/TroChoiNhanh.jsx'
import DatNeo from './screens/teacher/DatNeo.jsx'
import DuyetNhap from './screens/teacher/DuyetNhap.jsx'
import BaoLoiNguPhap from './screens/teacher/BaoLoiNguPhap.jsx'
import XemKhieuNai from './screens/teacher/XemKhieuNai.jsx'
import DuyetGoiY from './screens/teacher/DuyetGoiY.jsx'
import DuyetNhanCau from './screens/teacher/DuyetNhanCau.jsx'
import DanhSachDen from './screens/teacher/DanhSachDen.jsx'
import TinLienHe from './screens/teacher/TinLienHe.jsx'
import TangTruong from './screens/teacher/TangTruong.jsx'
import SoanBoThe from './screens/teacher/SoanBoThe.jsx'
import TrangChu from './screens/public/TrangChu.jsx'
import { KhungXuongCongKhai, PhienCongKhai } from './screens/public/KhungCongKhai.jsx'
import { TrangFAQ, TrangDieuKhoan, TrangBaoMat } from './screens/public/TrangPhapLy.jsx'
import HuyNhanMail from './screens/public/HuyNhanMail.jsx'
const TrangNguonAnh = React.lazy(() => import('./screens/public/TrangNguonAnh.jsx'))
const TraCuuChungNhan = React.lazy(() => import('./screens/public/TraCuuChungNhan.jsx'))
import GrilleDelf from './screens/public/GrilleDelf.jsx'
import LichThiDelf from './screens/public/LichThiDelf.jsx'
import BangGia from './screens/public/BangGia.jsx'
import DoiTacGiaoVien from './screens/public/DoiTacGiaoVien.jsx'
import LoiMoiBan, { DuongDangKy, DuongMoiBan } from './screens/public/LoiMoiBan.jsx'
import { ghiNhanLoiMoi } from './shared/moiBan.js'
import { veLopCho, veSauDangNhap, veTrangDangMo } from './shared/veSauDangNhap.js'
import { veSachCho } from './shared/sachGiaoTrinh.js'
import CongSach, { DuongSachCu } from './screens/public/CongSach.jsx'
import { ketLuanPhien } from './shared/phienHetHan.js'
import ExamResults from './screens/student/ExamResults.jsx'

import { C } from './shared/tokens.js'
import { load } from './shared/storage.js'
import { loadSubmissions } from './shared/submissions.js'
import { loadHoSo, SU_KIEN_HO_SO } from './shared/profileStore.js'
import { loadAssignments } from './shared/exerciseStore.js'
import { supabase } from './storageShim.js'
import { resolveRole, chuanVai, phienTheoGoc, congTuDuong } from './shared/authRole.js'
import LopHoc from './screens/giaoVien/LopHoc.jsx'
import TongQuanGV from './screens/giaoVien/TongQuanGV.jsx'
import GiaoBai from './screens/giaoVien/GiaoBai.jsx'
import SoDiem from './screens/giaoVien/SoDiem.jsx'
import DaiSu from './screens/giaoVien/DaiSu.jsx'
import QuanLyGiaoVien from './screens/teacher/QuanLyGiaoVien.jsx'
import { dongBoAnhFacebook } from './shared/googleAuth.js'
import { loadDanhTinh, baoDanhTinhDoi } from './shared/identity.js'
import { loadRoster } from './shared/roster.js'
import { LANG_KEY, LANGS, I18N, getLang, LangCtx, digKey , datLangHienTai, tr } from "./shared/i18n.jsx";

import PracticeHub from './PracticeHub.jsx'
import Bell from './screens/student/Bell.jsx'
import Student from './screens/student/Student.jsx'
import { Teacher } from './screens/teacher/TeacherScreens.jsx'
import StudentDashboard from './screens/dashboard/StudentDashboard.jsx'
import TeacherDashboard from './screens/dashboard/TeacherDashboard.jsx'
import SoftDashboard from './screens/dashboard/SoftDashboard.jsx'
import HomeDashboard from './screens/dashboard/HomeDashboard.jsx'
import CalendarView from './screens/calendar/CalendarView.jsx'
import LoginSplit from './screens/LoginSplit.jsx'
import SetNewPassword from './screens/auth/SetNewPassword.jsx'
import HoiLeon from './shared/HoiLeon.jsx'
import NhacGiongPhap from './shared/NhacGiongPhap.jsx'
import BangDauPhap from './shared/BangDauPhap.jsx'
import HoanThienHoSo from './shared/HoanThienHoSo.jsx'
import { LeonChucMung } from './shared/leon.jsx'

/* App.jsx chỉ còn ba việc: giữ state phiên + dữ liệu, định tuyến, và bắt lỗi.
   Mọi màn hình nằm ở src/screens/, mọi thứ dùng chung ở src/shared/. */
/* ================= Root ================= */
/* Màn chờ của mọi trang trong vỏ app. Quá 10 giây (mạng yếu, máy chủ không đáp) thì có nút tải lại, không để người
   dùng ngồi trước một dòng chữ vô hạn. */
function ManCho({ chu }) {
  const [lau, setLau] = useState(false);
  useEffect(() => { const h = setTimeout(() => setLau(true), 10000); return () => clearTimeout(h); }, []);
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3.5 bg-bg p-6 text-center">
      <img src="/logo-fracile.webp" alt="FRACILE" width={72} height={72} className="object-contain" />
      <p role="status" className="m-0 text-base font-bold text-ink">{chu}</p>
      {lau && <>
        <p className="m-0 text-[15px] text-soft">{tr("Trang tải lâu hơn bình thường. Kiểm tra mạng rồi tải lại.", "Le chargement est plus long que d'habitude. Vérifiez la connexion, puis rechargez.", "This is taking longer than usual. Check your connection, then reload.")}</p>
        <button type="button" onClick={() => window.location.reload()} className="cursor-pointer rounded-full border-0 bg-primary px-6 py-3 font-sans text-[15px] font-bold text-on-primary">{tr("Tải lại trang", "Recharger la page", "Reload the page")}</button>
      </>}
    </div>
  );
}

/* Đã đăng nhập mà đứng ở /login: về gói đang mua, lớp đang vào, trang đang mở lúc hết phiên, rồi mới tới trang chủ của vai. */
function VeSauDangNhap({ session }) {
  const { state } = useLocation();
  return <Navigate to={veSauDangNhap(window.location.search) || (session.role === "eleve" && (veLopCho() || veSachCho())) || veTrangDangMo(state?.from, session.vaiThat) || ROLE_HOME[session.role] || "/login"} replace />;
}

const SESSION_KEY = "mcf-session";
const THEME_KEY = "mcf-theme";

function AppInner() {
  const [dark, setDark] = useState(() => { try { return localStorage.getItem(THEME_KEY) === "dark"; } catch { return false; } });
  const toggleTheme = () => setDark((d) => { const n = !d; try { localStorage.setItem(THEME_KEY, n ? "dark" : "light"); } catch {} return n; });
  const [lang, setLang] = useState(getLang);
  datLangHienTai(lang);   // cho tr() — đặt TRƯỚC khi con render
  const t = React.useCallback((key, vars) => {
    let str = digKey(I18N[lang], key);
    if (typeof str !== "string") str = digKey(I18N.vi, key);
    if (typeof str !== "string") str = key;
    if (vars) Object.entries(vars).forEach(([k, v]) => { str = str.split(`{${k}}`).join(String(v)); });
    return str;
  }, [lang]);
  useEffect(() => { try { localStorage.setItem(LANG_KEY, lang); } catch {} }, [lang]);
  /* `phien` là vai THẬT (lưu trên máy). `session` là góc nhìn đang mở: quản trị, giáo viên sang được góc nhìn học viên (26/12). */
  const [phien, datPhien] = useState(null);
  const [goc, setGoc] = useState(() => (typeof window === "undefined" ? null : congTuDuong(window.location.pathname)));
  const session = React.useMemo(() => phienTheoGoc(phien, goc), [phien, goc]);
  const setSessionRaw = (s) => { if (!s) setGoc(null); datPhien(s && { ...s, role: chuanVai(s.role) ?? "eleve" }); };
  // Duy trì đăng nhập : lưu phiên vào localStorage
  const setSession = (s) => {
    setSessionRaw(s);
    try {
      if (s) localStorage.setItem(SESSION_KEY, JSON.stringify(s));
      else localStorage.removeItem(SESSION_KEY);
    } catch {}
  };
  const [exercises, setExercises] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);

  const [classes, setClasses] = useState([]);
  const refresh = useCallback(async () => {
    /* Danh sách lớp đi qua loadRoster chứ không đọc thẳng mcf-accounts: học
       sinh tự đăng ký nằm ở bảng profiles, còn mcf-accounts chỉ là danh sách
       mời do giáo viên gõ tay. Gộp ở đây nên mọi nơi tiêu thụ `accounts`
       không phải sửa gì. */
    /* Bài nộp đọc qua loadSubmissions(): nó gộp bảng `submissions` với blob cũ
       trong giai đoạn chuyển tiếp, và RLS lo phần phạm vi — học sinh chỉ nhận
       dòng của mình, giáo viên nhận tất. Xem shared/submissions.js. */
    /* allSettled (26/12): một nguồn đọc hỏng thì ba nguồn kia vẫn dùng được. Promise.all ném lỗi là setLoading(false)
       không bao giờ chạy, trang kẹt ở « Đang tải… » mãi. Nguồn hỏng giữ dữ liệu đang có, không ghi đè bằng rỗng. */
    const [ex, sub, ac, cl] = (await Promise.allSettled([
      loadAssignments(), loadSubmissions(), loadRoster(), load("mcf-classes", []),
    ])).map((r) => (r.status === "fulfilled" ? r.value : undefined));
    if (ex !== undefined) setExercises((Array.isArray(ex) ? ex : []).map((e) => ({
      ...e,
      questions: Array.isArray(e.questions) ? e.questions : [],
      level: e.level || "B1",
      title: e.title || "(Sans titre)",
    })));
    if (sub !== undefined) setSubmissions(Array.isArray(sub) ? sub : []);
    if (ac !== undefined) setAccounts(Array.isArray(ac) ? ac : []);
    if (cl !== undefined) setClasses(Array.isArray(cl) ? cl : []);
    setLoading(false);
  }, []);
  useEffect(() => {
    refresh();
    /* Mạng đứng thì lời gọi không xong mà cũng không báo lỗi: quá 12 giây vẫn vào trang, dữ liệu về sau tự điền (26/12). */
    const hen = setTimeout(() => setLoading(false), 12000);
    return () => clearTimeout(hen);
  }, [refresh]);

  /* Auto-login: khôi phục phiên từ localStorage khi app khởi chạy.

     `authChecked` tồn tại để không render route nào trước khi biết chắc
     người dùng đã đăng nhập hay chưa. Thiếu nó, có đúng một lần render với
     loading=false và session=null: RequireRole đẩy về /login, phiên khôi
     phục xong thì /login đẩy tiếp về trang chủ — và địa chỉ người dùng gõ
     vào bị mất giữa hai lần chuyển hướng. Mọi deep-link đều rơi về dashboard. */
  const [authChecked, setAuthChecked] = useState(false);
  const [recovery, setRecovery] = useState(false);
  useEffect(() => {
    if (loading) return;
    let cancelled = false;

    /* Phiên của Supabase là nguồn tin cậy chính. Nó phải được hỏi TRƯỚC
       localStorage, vì đây là đường duy nhất mà Google OAuth và link đặt lại
       mật khẩu quay về: cả hai đều rơi xuống trang với token trên URL, được
       supabase-js nuốt vào rồi dựng thành phiên. Chỉ đọc localStorage thì
       người đăng nhập bằng Google quay lại và thấy màn đăng nhập trắng. */
    /* Hỏi phiên có thể TREO (đang làm mới mã đăng nhập mà mạng đứng: không xong, không lỗi). Quá 4 giây thì mở bằng
       phiên lưu trên máy, không có thì ra trang đăng nhập (26/12). KHÔNG xoá phiên lưu ở đây: chưa biết nó hỏng. Phiên này
       chỉ quyết định vẽ gì, dữ liệu vẫn do máy chủ giữ; khi getSession trả lời thì đoạn dưới đặt lại cho đúng. */
    const hen = setTimeout(() => {
      if (cancelled) return;
      try {
        const saved = JSON.parse(localStorage.getItem(SESSION_KEY) || "null");
        if (saved?.role) setSessionRaw(saved);
      } catch {}
      setAuthChecked(true);
    }, 4000);

    (async () => {
      try {
        const tra = await supabase.auth.getSession().catch(() => null);
        clearTimeout(hen);
        if (cancelled) return;
        const kl = ketLuanPhien(tra);
        if (kl === "con") setSession(resolveRole(tra.data.session.user, accounts));
        /* Chắc chắn hết phiên (28/12): bỏ vỏ lưu trên máy. Giữ lại thì mọi lời gọi đều 401 mà /login lại đá về trang chủ
           của vai, kẹt vòng. RequireRole đưa về /login, đăng nhập xong về lại trang đang mở. */
        else if (kl === "het") setSession(null);
        /* Rớt mạng: chưa biết phiên hỏng, mở tạm như lúc treo. Có mạng lại thì TOKEN_REFRESHED hay SIGNED_OUT báo tiếp. */
        else {
          const saved = JSON.parse(localStorage.getItem(SESSION_KEY) || "null");
          if (saved?.role) setSessionRaw(saved);
        }
      } catch {} finally {
        clearTimeout(hen);
        if (!cancelled) setAuthChecked(true);
      }
    })();

    const { data: sub } = supabase.auth.onAuthStateChange((event, sess) => {
      /* Người dùng vừa bấm link trong email đặt lại mật khẩu. Supabase đã cấp
         một phiên tạm chỉ đủ để đổi mật khẩu — phải đưa họ tới form đổi mật
         khẩu chứ không thả vào app như một lần đăng nhập bình thường. */
      if (event === "PASSWORD_RECOVERY") { setRecovery(true); return; }
      if (event === "SIGNED_OUT") { setSession(null); return; }
      /* INITIAL_SESSION cũng mang null khi chỉ là rớt mạng, nên phải hỏi lại mới kết luận. setTimeout: gọi supabase.auth
         ngay trong hàm báo này có thể tự khoá phiên. */
      if (!sess) {
        setTimeout(() => supabase.auth.getSession().then((tra) => { if (!cancelled && ketLuanPhien(tra) === "het") setSession(null); }, () => {}), 0);
        return;
      }
      if (sess?.user) {
        setSession(resolveRole(sess.user, accounts));
        /* Ảnh Facebook: chép về kho rồi báo AvatarMenu đổi ngay, không đợi tải lại. */
        /* Lời mời của bạn học (336). setTimeout: gọi supabase ngay trong hàm báo này có thể tự khoá phiên. */
        setTimeout(() => ghiNhanLoiMoi(sess.user, (h, ts) => supabase.rpc(h, ts)).then((r) => r && window.dispatchEvent(new CustomEvent("mcf-co-ban-moi"))), 0);
        dongBoAnhFacebook(sess.user, () => loadDanhTinh().then((dt) => dt && baoDanhTinhDoi(dt)).catch(() => {}));
      }
    });

    return () => { cancelled = true; clearTimeout(hen); sub?.subscription?.unsubscribe(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading]);

  // 🌙 Đồng bộ class dark lên <html> để các lớp Portal (ngoài .mcf-root) đọc đúng biến CSS
  useEffect(() => {
    if (typeof document === "undefined") return;
    document.documentElement.classList.toggle("mcf-dark-root", !!dark);
  }, [dark]);
  /* Nút « Bản tối » trên thanh màn làm bài Đọc (09/12) phát sự kiện này, không tự giữ bản tối riêng. */
  useEffect(() => {
    const doi = () => toggleTheme();
    window.addEventListener("mcf-doi-giao-dien", doi);
    return () => window.removeEventListener("mcf-doi-giao-dien", doi);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Hồ sơ học sinh — Dashboard đọc mục tiêu DELF từ đây.
  // Cửa đăng nhập bật lên khi khách bấm vào việc cần tài khoản.
  const [gate, setGate] = useState(null);
  /* Hồ sơ của CHÍNH mình, một dòng, không phải cả lớp.
     Trước migration 048 chỗ này tải nguyên object hồ sơ của mọi người rồi lấy
     ra một phần tử — tức là mọi học sinh đăng nhập đều kéo về địa chỉ và số
     điện thoại của bạn cùng lớp, chỉ để hiện một dòng "Mục tiêu: DELF B1".
     Xem src/shared/profileStore.js. */
  const [profile, setProfile] = useState(null);
  useEffect(() => { loadHoSo().then(setProfile); }, [session?.name]);
  /* Lưu hồ sơ ở bất kỳ đâu (Tài khoản, Hoàn thiện hồ sơ) → đọc lại ngay. */
  useEffect(() => {
    const nap = () => loadHoSo().then(setProfile);
    window.addEventListener(SU_KIEN_HO_SO, nap);
    return () => window.removeEventListener(SU_KIEN_HO_SO, nap);
  }, []);

  if (loading || !authChecked) {
    /* Trang công khai (trang chủ, Ngữ pháp, Grille, Lịch thi, FAQ, pháp lý): khung xương thay cho dòng « Đang tải… »
       (21/12), để lúc chờ kiểm phiên trang không chớp trắng. */
    const duong = typeof window !== "undefined" ? window.location.pathname : "";
    const laNguPhap = duong === "/" || ["/ngu-phap", "/grille-delf", "/lich-thi-delf", "/bang-gia", "/doi-tac-giao-vien", "/faq", "/dieu-khoan", "/nguon-anh", "/bao-mat"].some((d) => duong.startsWith(d));
    return (
      <div className={"mcf-root" + (dark ? " mcf-dark" : "")}>
        {laNguPhap ? <KhungXuongCongKhai /> : <ManCho chu={t("loading")} />}
      </div>
    );
  }

  /* Đặt TRƯỚC router: người vừa bấm link đặt lại mật khẩu phải thấy đúng form
     đổi mật khẩu, bất kể URL họ rơi vào là gì. Để sau router thì một route
     bình thường sẽ giành mất và họ lọt vào app với phiên khôi phục. */
  if (recovery) {
    return (
      <LangCtx.Provider value={lang}>
        <div className={"mcf-root" + (dark ? " mcf-dark" : "")}>
          <SetNewPassword onDone={() => { setRecovery(false); setSession(null); window.location.replace("/login"); }} />
        </div>
      </LangCtx.Provider>
    );
  }

  const shell = (
    <AppLayout
      session={session}
      t={t}
      lang={lang}
      langs={LANGS}
      onLang={setLang}
      dark={dark}
      onToggleDark={toggleTheme}
      /* Phải huỷ cả phiên Supabase, không chỉ phiên cục bộ. Bỏ signOut thì
         getSession ở lần tải trang sau vẫn thấy phiên cũ và đăng nhập lại
         ngay — nút "Đăng xuất" trông như hỏng. */
      onLogout={async () => { try { await supabase.auth.signOut(); } catch {} setSession(null); }}
      bell={session?.role === "eleve"
        ? <Bell name={session.name} exercises={exercises} submissions={submissions} />
        : null}
      /* Thẻ danh sách trong thanh bên. Giáo viên thấy học sinh của mình kèm
         số bài đang chờ chấm; học sinh thấy bạn cùng lớp. Chỉ dữ liệu thật —
         danh sách rỗng thì thẻ tự ẩn, không dựng avatar giả cho đủ chỗ. */
      people={
        session?.role === "admin"
          ? accounts.map((a) => ({
              name: a.name,
              badge: submissions.filter((s) => s.student === a.name && !s.graded).length,
            }))
          : accounts.filter((a) => a.name !== session?.name).map((a) => ({ name: a.name, badge: 0 }))
      }
    />
  );

  /* Mỗi mục điều hướng có `view` sẽ thành một route render đúng tab đó.
     Sinh từ chính bảng nav để hai bên không thể lệch nhau: thêm một mục vào
     navItems.js là có route tương ứng, không phải nhớ sửa hai chỗ. */
  const teacherRoute = (view) => (
    <Teacher routeView={view} {...{ exercises, setExercises, submissions, setSubmissions, accounts, setAccounts, classes, setClasses, refresh }} />
  );
  const studentRoute = (view) => (
    <Student routeView={view} name={session?.name} {...{ exercises, submissions, setSubmissions, accounts, setAccounts, refresh }} />
  );

  return (
    <LangCtx.Provider value={lang}>
      <div className={"mcf-root" + (dark ? " mcf-dark" : "")}>
        <BanMoi />
        <LeonChucMung />
        <NhipTim bat={session?.role === "eleve" && session.vaiThat === "eleve"} />
        <PhienCongKhai.Provider value={session}>
        <BrowserRouter>
          <LoiMoiBan khach={!session} />
          <Routes>
            {/* Bản thiết kế Soft UI — màn hình độc lập, tự dựng sidebar và
                chiếm trọn màn hình nên KHÔNG lồng vào shell của AppLayout. */}
            <Route path="/soft" element={<SoftDashboard />} />

            {/* Đăng nhập: email + mật khẩu qua Supabase Auth. Đường PIN cũ
                (tên + mã giáo viên cấp) đã gỡ sau khi tài khoản di trú xong —
                xem lịch sử git nếu cần dựng lại. */}
            <Route
              path="/login"
              element={
                session ? (
                  <VeSauDangNhap session={session} />
                ) : (
                  <LoginSplit
                    accounts={accounts}
                    onLogin={(s) => { setSession(s); refresh(); }}
                  />
                )
              }
            />

            <Route element={<RequireRole session={session} role="admin" onDoiGoc={setGoc}>{shell}</RequireRole>}>
              <Route path="/admin/dashboard"
                element={<TeacherDashboard {...{ exercises, submissions, accounts, t }} />} />
              {ADMIN_NAV.filter((i) => i.view).map((i) => (
                <Route key={i.to} path={i.to} element={teacherRoute(i.view)} />
              ))}

              {/* Sổ tay lớp: màn hình riêng, không phải một tab của Teacher.jsx
                  nên không sinh ra từ vòng lặp trên. RLS mới là hàng rào thật
                  (policy tips_write dùng is_teacher); RequireRole ở đây chỉ để
                  học sinh khỏi lạc vào một trang mà mọi nút đều báo lỗi. */}
              <Route path="/admin/examens" element={<ExamComposer t={t} />} />
              {/* /admin/copies ĐÃ GỠ — 09/09/2026.
                  Giáo viên không còn chấm bài; học sinh tự chấm theo grille
                  DELF ở màn « Kết quả thi ». Xem navItems.js để biết vì sao
                  gỡ cả mục menu chứ không chỉ giấu lối vào. */}
              {/* /admin/oral ĐÃ GỠ — 23/09/2026, theo quyết định chủ dự án.
                  Giáo viên không chấm cũng không nghe bài nói nữa. Học sinh vẫn
                  ghi âm trong bài thi thử để TỰ nghe lại; bản ghi vẫn nằm ở
                  bucket riêng tư `bai-noi`. */}
              <Route path="/admin/neo" element={<DatNeo />} />
              <Route path="/admin/thong-bao" element={<GuiThongBao />} />
              <Route path="/admin/bo-the" element={<SoanBoThe />} />
              <Route path="/admin/duyet-nhap" element={<DuyetNhap />} />
              <Route path="/admin/bao-loi-ngu-phap" element={<BaoLoiNguPhap />} />
              <Route path="/admin/khieu-nai-diem" element={<XemKhieuNai />} />
              <Route path="/admin/goi-y" element={<DuyetGoiY />} />
              <Route path="/admin/nhan-cau" element={<DuyetNhanCau />} />
              <Route path="/admin/lien-he" element={<TinLienHe />} />
              <Route path="/admin/danh-sach-den" element={<DanhSachDen />} />
              <Route path="/admin/giao-vien" element={<QuanLyGiaoVien />} />
              <Route path="/admin/tang-truong" element={<TangTruong />} />
              <Route path="/admin/ngu-phap/:ma" element={<NguPhap />} />

              <Route path="/admin/*" element={<Navigate to="/admin/dashboard" replace />} />
            </Route>

            {/* Cổng giáo viên đối tác (26/12). Đường /professeur/… cũ là màn quản trị, chuyển sang /admin. */}
            <Route element={<RequireRole session={session} role="teacher" onDoiGoc={setGoc}>{shell}</RequireRole>}>
              <Route path="/professeur/dashboard" element={<TongQuanGV session={session} />} />
              <Route path="/professeur/classes" element={<LopHoc />} />
              <Route path="/professeur/classes/:id" element={<LopHoc />} />
              <Route path="/professeur/devoirs" element={<GiaoBai />} />
              <Route path="/professeur/notes" element={<SoDiem />} />
              <Route path="/professeur/partenaire" element={<DaiSu />} />
              <Route path="/professeur/*" element={<DuongGiaoVienCu quanTri={session?.vaiThat === "admin"} />} />
            </Route>

            <Route element={<RequireRole session={session} role="eleve" onDoiGoc={setGoc}>{shell}</RequireRole>}>
              <Route path="/etudiant/dashboard"
                element={<StudentDashboard name={session?.name} profile={profile}
                  {...{ exercises, submissions, t }} />} />
              {STUDENT_NAV.filter((i) => i.view).map((i) => (
                <Route key={i.to} path={i.to} element={studentRoute(i.view)} />
              ))}

              {/* Lộ trình học tập. Nằm TRONG shell (khác /etudiant/examen):
                  đây là màn để nhìn quanh rồi đi tiếp, nên thanh bên phải có
                  mặt. `name` dùng để lọc bài nộp của chính em đó. */}
              <Route path="/etudiant/lo-trinh" element={<LoTrinh name={session?.name} />} />
              {/* 15/11: Thách đấu gộp vào trò Flashcard (tab « Thách đấu »); đường cũ chuyển hướng. */}
              <Route path="/etudiant/thach-dau" element={<Navigate to="/etudiant/bo-the?tab=dau" replace />} />
              {/* Thi thử (09/11): TRONG vỏ app, có thanh bên. Lúc đang làm bài, ExamMode phủ kín màn
                  hình (portal) để phòng thi không có menu. Hàng rào thật vẫn là RLS + Edge Function. */}
              <Route path="/etudiant/examen" element={<ExamMode name={session?.name} />} />
              <Route path="/etudiant/tcf-canada" element={<TcfCanada name={session?.name} />} />
              <Route path="/etudiant/tcf-phap" element={<TcfPhap name={session?.name} />} />
              <Route path="/etudiant/tro-choi" element={<TroChoiNhanh />} />
              <Route path="/etudiant/tro-choi/:ma" element={<TroChoiNhanh />} />
              {/* FAQ trong vỏ app (28/10): cùng nội dung trang công khai /faq, có thanh bên. */}
              <Route path="/etudiant/faq" element={<TrangFAQ trongApp />} />

              <Route path="/etudiant/calendrier"
                element={<CalendarView name={session?.name} exercises={exercises} t={t} />} />

              {/* « Ma progression » không còn trong thanh bên nhưng route vẫn
                  ở đây: màn hình đó có hành trình tới Paris và biểu đồ điểm
                  theo thời gian, gỡ luôn là mất thật. Trước kia route này do
                  STUDENT_NAV sinh ra tự động, nên phải khai báo tay sau khi
                  mục menu bị bỏ. */}
              <Route path="/etudiant/progression" element={studentRoute("progress")} />
              <Route path="/etudiant/resultats" element={<ExamResults />} />
              {/* Đường cũ của tab « Đã nộp » — giữ cho liên kết đã lưu. */}
              <Route path="/etudiant/rendus" element={studentRoute("done")} />
              {/* Bộ thẻ giáo viên soạn. Hai màn (thư viện + luyện) nằm TRONG
                  một route: đổi route thì React Router tháo màn cũ ngay khi
                  màn mới gắn vào, không còn gì để trượt. Xem BoTheApp.jsx. */}
              <Route path="/etudiant/bo-the" element={<BoTheApp name={session?.name} />} />
              {/* 23/12 (chủ dự án): thẻ tự tạo là phần « Thẻ của tôi » trong tab Flashcard; giữ đường cũ. */}
              <Route path="/etudiant/the-cua-toi" element={<ChuyenTheCuaToi />} />
              <Route path="/etudiant/nghe-noi" element={<NgheNoi />} />
              <Route path="/etudiant/ngu-phap" element={<NguPhap />} />
              {/* Từ vựng theo chủ đề (10/11): tab của mục Học tập. */}
              <Route path="/etudiant/tu-vung" element={<TuVung />} />
              <Route path="/etudiant/tu-vung/:ma" element={<TuVung />} />
              <Route path="/etudiant/bai-luyen" element={<BaiLuyenCuaToi />} />
              <Route path="/etudiant/boutique-xp" element={<TiemQua name={session?.name} />} />
              <Route path="/etudiant/on-hom-nay" element={<OnHomNay />} />
              <Route path="/etudiant/kiem-tra" element={<KiemTraDinhKy />} />
              <Route path="/etudiant/ngu-phap/:ma" element={<NguPhap />} />
              <Route path="/etudiant/tien-bo" element={<TienBoVip name={session?.name} />} />



              <Route path="/etudiant/*" element={<Navigate to="/etudiant/dashboard" replace />} />
            </Route>

            {/* Chế độ khách: thư viện luyện tập mở cho người chưa đăng nhập.
                Không đẩy về /login nữa — khách xem được có gì trước khi quyết
                định lập tài khoản. Chặn nằm ở hành động (bấm vào làm bài),
                không nằm ở đường vào. */}
            {/* Truyền phiên THẬT chứ không ép null. Trang này mở cho cả khách
                lẫn người đã đăng nhập, nên ép null làm thanh bên hiện "Đăng
                nhập" cho người đang đăng nhập, và bấm vào thì bị đá ngược về
                trang chủ của họ. */}
            <Route path="/decouvrir" element={
              <AppLayout
                session={session} t={t} lang={lang} langs={LANGS} onLang={setLang}
                dark={dark} onToggleDark={toggleTheme} bell={null}
                onLogout={async () => { try { await supabase.auth.signOut(); } catch {} setSession(null); }}
              />
            }>
              {/* Trang chủ chung. Khách vào đây trước, thấy banner + kho
                  luyện tập mới nhất; người đã đăng nhập thấy thêm "À faire".
                  Thư viện đầy đủ lùi xuống /decouvrir/entrainement, là đích
                  của "Voir tout" và của nút trên banner. */}
              <Route index element={
                <HomeDashboard
                  session={session}
                  exercises={exercises}
                  submissions={submissions}
                  t={t}
                  onRequireLogin={() => setGate({})}
                />
              } />
              <Route path="entrainement" element={
                <PracticeHub
                  role={session?.role === "admin" ? "prof" : session ? "eleve" : "guest"}
                  name={session?.name || ""}
                  onRequireLogin={() => setGate({})}
                />
              } />
            </Route>

            {/* Trang giới thiệu công khai. Là CỬA TRƯỚC cho khách chưa
                đăng nhập từ 24/09 (theo chủ dự án); /decouvrir vẫn mở được
                bằng đường dẫn trực tiếp. */}
            {/* 21/12 (chủ dự án): trang chủ vào thẳng giao diện dùng được; trang giới
                thiệu cũ bỏ hẳn, /gioi-thieu chuyển về /. 23/12 (chủ dự án): người đã
                đăng nhập CŨNG xem được trang này, nút Đăng nhập đổi thành « Vào học ».
                Riêng ứng dụng cài trên máy (start_url « /?nguon=pwa ») vẫn vào thẳng
                trang chủ của vai. */}
            <Route path="/" element={session && new URLSearchParams(window.location.search).get("nguon") === "pwa"
              ? <Navigate to={ROLE_HOME[session.role] || "/login"} replace />
              : <TrangChu lang={lang} langs={LANGS} onLang={setLang} />} />
            {/* Mã QR trong sách in (02/01/2027): đừng đổi hai đường này, sách đã in không sửa được. */}
            <Route path="/s/:ma" element={<CongSach session={session} />} />
            <Route path="/etudiant/luyen-thi" element={<DuongSachCu />} />
            <Route path="/r/:username" element={<DuongMoiBan session={session} />} />
            <Route path="/register" element={session ? <Navigate to="/login" replace /> : <DuongDangKy />} />
            <Route path="/gioi-thieu" element={<Navigate to="/" replace />} />
            {/* Hai trang pháp lý — công khai, ngoài vỏ app, không cần đăng nhập:
                người đọc chúng thường là người CHƯA có tài khoản và đang quyết
                định có tạo hay không. */}
            <Route path="/faq" element={<TrangFAQ lang={lang} langs={LANGS} onLang={setLang} />} />
            <Route path="/dieu-khoan" element={<TrangDieuKhoan lang={lang} langs={LANGS} onLang={setLang} />} />
            <Route path="/nguon-anh" element={<React.Suspense fallback={null}><TrangNguonAnh lang={lang} langs={LANGS} onLang={setLang} /></React.Suspense>} />
            <Route path="/bao-mat" element={<TrangBaoMat lang={lang} langs={LANGS} onLang={setLang} />} />
            <Route path="/huy-nhan-mail" element={<HuyNhanMail />} />
            {/* Tra cứu chứng nhận Giáo trình (17/12), mã QR trên tờ chứng nhận trỏ tới đây. */}
            <Route path="/chung-nhan/:ma" element={<React.Suspense fallback={null}><TraCuuChungNhan /></React.Suspense>} />
            {/* Ngữ pháp công khai (16/10): 2–3 bài đầu mỗi trình độ đọc không cần đăng
                nhập, bài khác hiện khoá. Kênh thu hút từ tìm kiếm như Vivoire. */}
            <Route path="/grille-delf" element={<GrilleDelf lang={lang} langs={LANGS} onLang={setLang} />} />
            <Route path="/lich-thi-delf" element={<LichThiDelf lang={lang} langs={LANGS} onLang={setLang} />} />
            <Route path="/bang-gia" element={<BangGia lang={lang} langs={LANGS} onLang={setLang} />} />
            <Route path="/doi-tac-giao-vien" element={<DoiTacGiaoVien lang={lang} langs={LANGS} onLang={setLang} />} />
            <Route path="/ngu-phap" element={<NguPhap congKhai lang={lang} langs={LANGS} onLang={setLang} />} />
            <Route path="/ngu-phap/:ma" element={<NguPhap congKhai lang={lang} langs={LANGS} onLang={setLang} />} />

            <Route path="*" element={
              <Navigate to={session ? (ROLE_HOME[session.role] || "/login") : "/"} replace />
            } />
          </Routes>
          {session?.role === "eleve" && <HoiLeon />}
          {session?.role === "eleve" && session.vaiThat === "eleve" && <HoanThienHoSo key={session.name} />}
          <BangDauPhap />
          <NhacGiongPhap />
          {gate && (
            <LoginGate
              accounts={accounts}
              onLogin={(sess) => { setSession(sess); setGate(null); refresh(); }}
              onClose={() => setGate(null)}
            />
          )}
        </BrowserRouter>
        </PhienCongKhai.Provider>
      </div>
    </LangCtx.Provider>
  );
}

/* ---- Xuất dùng chung cho PracticeHub ---- */
/* Không export gì ngoài `App` nữa.
   Trước đây PracticeHub.jsx import ngược 24 thứ từ đây, tạo import vòng
   App ⇄ PracticeHub. Mọi thứ dùng chung nay nằm ở src/shared/, src/editor/
   và src/screens/ — cả hai bên cùng import xuống, không ai import ngang. */


/* ================= 🛡️ Lưới an toàn toàn cục =================
   Bất kỳ lỗi runtime nào cũng hiện hộp đỏ có thông báo + stack
   thay vì màn hình trắng, giúp chẩn đoán ngay lập tức. */
class RootErrorBoundary extends React.Component {
  constructor(p) { super(p); this.state = { err: null, info: null }; }
  static getDerivedStateFromError(err) { return { err }; }
  componentDidCatch(err, info) { this.setState({ info }); }
  render() {
    if (this.state.err) {
      const msg = String(this.state.err?.message || this.state.err);
      const stack = String(this.state.info?.componentStack || this.state.err?.stack || "").split("\n").slice(0, 8).join("\n");
      return (
        <div style={{ minHeight: "100vh", background: "#F8F9FA", padding: 24, fontFamily: "'Be Vietnam Pro', -apple-system, sans-serif", color: "#111827" }}>
          <div style={{ maxWidth: 720, margin: "40px auto", background: "#fff", border: "1px solid #EEF0F4",
            borderTop: "5px solid #DE4B4B", borderRadius: 24, padding: 28, boxShadow: "0 10px 30px rgba(17,24,39,.08)" }}>
            <div style={{ fontSize: 40, marginBottom: 8 }}>⚠️</div>
            <h2 style={{ margin: "0 0 6px", fontSize: 21, fontWeight: 800 }}>Une erreur est survenue</h2>
            <p style={{ fontSize: 13.5, color: "#6B7280", margin: "0 0 16px" }}>
              {tr("Gửi ảnh chụp màn hình này cho người phát triển để được hỗ trợ.", "Envoyez cette capture d'écran au développeur / Gửi ảnh chụp màn hình này để được hỗ trợ.", "Send this screenshot to the developer for support.")}
            </p>
            <div style={{ background: "#FDEEEE", color: "#B42318", border: "1px solid #F5C2C2", borderRadius: 12,
              padding: "12px 16px", fontFamily: "monospace", fontSize: 13.5, fontWeight: 700, wordBreak: "break-word" }}>
              {msg}
            </div>
            {stack && (
              <pre style={{ marginTop: 12, background: "#F4F6FB", borderRadius: 12, padding: "12px 16px",
                fontSize: 11.5, lineHeight: 1.6, overflowX: "auto", color: "#374151", whiteSpace: "pre-wrap" }}>{stack}</pre>
            )}
            <div style={{ display: "flex", gap: 10, marginTop: 18, flexWrap: "wrap" }}>
              <button onClick={() => window.location.reload()}
                style={{ padding: "11px 22px", borderRadius: 999, border: "none", cursor: "pointer",
                  background: C.primary, color: "#fff", fontWeight: 700, fontFamily: "inherit", fontSize: 14 }}>
                ↻ Recharger la page
              </button>
              <button onClick={() => { try { localStorage.removeItem("mcf-session"); } catch {} window.location.reload(); }}
                style={{ padding: "11px 22px", borderRadius: 999, border: "1.5px solid #EEF0F4", cursor: "pointer",
                  background: "#fff", color: "#111827", fontWeight: 700, fontFamily: "inherit", fontSize: 14 }}>
                🚪 Se déconnecter et recharger
              </button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

/* Đường cũ /etudiant/the-cua-toi (Sổ từ mới còn mở kèm ?so-tu=1): giữ nguyên tham số khi chuyển. */
function ChuyenTheCuaToi() {
  const q = new URLSearchParams(useLocation().search);
  q.set("tab", "cua-toi");
  return <Navigate to={`/etudiant/bo-the?${q}`} replace />;
}

/* Liên kết cũ /professeur/<màn quản trị>: quản trị được đưa sang /admin/<màn>, giáo viên về trang chủ của cổng.
   27/12: đường của bản 26/12 (lop, bai-giao, dai-su) chuyển sang tên mới. */
const DUONG_2612 = { lop: "classes", "bai-giao": "notes", "dai-su": "partenaire" };
function DuongGiaoVienCu({ quanTri }) {
  const { pathname } = useLocation();
  const [, , ten, id] = pathname.split("/");
  if (DUONG_2612[ten]) return <Navigate to={`/professeur/${DUONG_2612[ten]}${id ? (ten === "bai-giao" ? `?bai=${id}` : `/${id}`) : ""}`} replace />;
  const moi = pathname.replace(/^\/professeur/, "/admin");
  const co = quanTri && (moi.startsWith("/admin/ngu-phap/") || ADMIN_NAV.some((m) => m.to === moi));
  return <Navigate to={co ? moi : ROLE_HOME.teacher} replace />;
}

export default function App() {
  return <RootErrorBoundary><AppInner /></RootErrorBoundary>;
}
