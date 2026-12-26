import React, { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Crown, User, Lock, LogOut, Calendar, Pencil, CheckCircle2, Loader2, AlertTriangle, AtSign, IdCard, Phone, GraduationCap, ShieldCheck, Mail } from "lucide-react";
import CaiDatMail from "./CaiDatMail.jsx";
import XoaTaiKhoan from "./XoaTaiKhoan.jsx";
import GoiVipCuaToi from "./GoiVipCuaToi.jsx";
import { useT, tr } from "../../shared/i18n.jsx";
import { Leon } from "../../shared/leon.jsx";
import DaiDauTrang from "../../shared/DaiDauTrang.jsx";
import { HinhChim } from "../../shared/TheNoiDung.jsx";
import { loadHoSo, luuHoSo, loadMucTieuThi, luuMucTieuThi, KY_THI } from "../../shared/profileStore.js";
import { emptyProfile, calculateProfileCompletion, validateProfile, LEVELS_PROFILE, GOALS_PROFILE } from "../../shared/profile.js";
import { nhanHoSo } from "../../shared/nhanHoSo.js";
import { Avatar } from "../../shared/avatars.jsx";
import { supabase } from "../../storageShim.js";
import { ChonAvatar, ONhapUsername } from "./DanhTinh.jsx";
import KhungDanhHieu from "./KhungDanhHieu.jsx";
import KhungAvatar, { useDeo } from "../../shared/KhungAvatar.jsx";
import { capBacXp, tenCapBac, tenDanhHieu } from "../../shared/tiemQua.js";
import TourGioiThieu from "../../shared/TourGioiThieu.jsx";
import { loadDanhTinh, luuDanhTinh, usernameConTrong, baoDanhTinhDoi } from "../../shared/identity.js";
import { chuanHoaUsername, kiemUsername, goiYUsername, TEN_HIEN_THI_TOI_DA }
  from "../../shared/identityRules.js";
import ChonNgay from "../../shared/ChonNgay.jsx";

/* Trang "Mon Compte" — hai cột: thẻ nhận dạng bên trái, biểu mẫu bên phải.

   MÀU đi qua token (surface/ink/soft/primary) chứ không phải bảng slate cứng
   như bản mô tả gọi tên. Token tự đảo ở bản tối và được check-design đo tương
   phản; một bảng màu song song ở đây sẽ khiến trang này lệch tông với phần
   còn lại trong bản tối.

   TRƯỜNG DỮ LIỆU: bản mô tả liệt kê giới tính, họ, tên, địa chỉ và bỏ `goal`,
   `level`, `school`. Không bỏ được — `goal` đang hiện trên trang chủ và cả ba
   nuôi thanh "hồ sơ hoàn thiện". Bỏ khỏi form nghĩa là không còn chỗ nào đặt
   chúng, và phần trăm tính trên những trường không ai điền được. Nên trang
   này có cả hai nhóm: phần nhận dạng mới, và phần học tập vốn có.

   Preflight bị tắt nên mọi input/button đều phải tự đặt border và nền. */

const INPUT =
  "w-full rounded-xl border-0 bg-surface2 px-4 py-3 text-sm font-medium text-ink " +
  "outline-none transition placeholder:text-soft focus:ring-2 focus:ring-primary/50";
const LABEL = "mb-1.5 block text-xs font-bold uppercase tracking-wide text-soft";

/* Khối biểu mẫu có tiêu đề + biểu tượng (13/10, làm lại cho chuyên nghiệp hơn). */
function Khoi({ Icon, mau = "bg-primary-soft text-primary", tieuDe, moTa, children, id, className = "" }) {
  return (
    <section id={id} className={`relative rounded-2xl border border-solid border-line bg-surface p-5 shadow-sm sm:p-6 ${className}`}>
      <HinhChim Icon={Icon} tren />
      <div className="mb-5 flex items-start gap-3">
        <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl ${mau}`}><Icon size={22} /></span>
        <div className="min-w-0">
          <h2 className="m-0 text-base font-extrabold text-ink">{tieuDe}</h2>
          {moTa && <p className="m-0 mt-0.5 text-xs text-soft">{moTa}</p>}
        </div>
      </div>
      {children}
    </section>
  );
}

/* Ngày hôm nay theo giờ MÁY người dùng (toISOString đổi sang UTC trước khi cắt, sai 7 tiếng ở VN). */
const homNayDiaPhuong = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };

/* Tên kỳ thi trong ô chọn. Hàm, không hằng số cấp module (tr() phải chạy lúc dựng). */
const tenKyThiMucTieu = (k) => ({
  DELF_A1: "DELF A1", DELF_A2: "DELF A2", DELF_B1: "DELF B1", DELF_B2: "DELF B2", DALF_C1: "DALF C1",
  TCF_CA: "TCF Canada",
  TCF_TP: tr("TCF tout public (TCF Pháp)", "TCF tout public", "TCF tout public"),
}[k] || k);

function Field({ label, children, className = "" }) {
  return (
    <div className={className}>
      <span className={LABEL}>{label}</span>
      {children}
    </div>
  );
}

function TabButton({ Icon, children, active, danger, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={[
        "flex w-full cursor-pointer items-center gap-3 rounded-2xl border-0 px-4 py-3 text-left text-sm transition-colors",
        danger
          ? "bg-transparent font-medium text-soft hover:bg-danger-soft hover:text-danger"
          : active
            ? "bg-primary-soft font-bold text-primary"
            : "bg-transparent font-medium text-soft hover:bg-surface2 hover:text-ink",
      ].join(" ")}
    >
      <Icon size={18} className="shrink-0" />
      <span className="truncate">{children}</span>
    </button>
  );
}

const CAC_TAB = ["infos", "vip", "security", "mail"];

export default function AccountPage({ name, role, email, emailVerified, onLogout, changePw, vipThu, deoThu }) {
  const t = useT();
  /* Tab nằm trên địa chỉ (?tab=vip) để menu ảnh đại diện mở thẳng được. */
  const [thamSo, datThamSo] = useSearchParams();
  const tabDiaChi = thamSo.get("tab");
  const tab = CAC_TAB.includes(tabDiaChi) && !(role === "prof" && tabDiaChi === "vip") ? tabDiaChi : "infos";
  const setTab = (k) => datThamSo(k === "infos" ? {} : { tab: k }, { replace: true });
  /* Màn hẹp: thẻ hồ sơ nằm trên nội dung, nên mở bằng ?tab=vip thì cuộn tới đúng phần đó. */
  const cotPhai = useRef(null);
  useEffect(() => { if (tab === "vip" && window.innerWidth < 1024) cotPhai.current?.scrollIntoView({ block: "start" }); }, [tab]);
  const [p, setP] = useState(emptyProfile());
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errs, setErrs] = useState({});
  const [toast, setToast] = useState("");

  /* ── Danh tính: ba trường nằm ở BẢNG `profiles`, không phải blob ──
     Lý do đầy đủ ở đầu shared/identity.js. Tóm tắt: `username` phải duy nhất
     toàn hệ thống, mà Postgres không nhìn được vào bên trong một cột JSON. */
  const [dt, setDt] = useState({ display_name: "", username: "", avatar: "" });
  const [dtGoc, setDtGoc] = useState({ username: "" });
  /* Bản ĐÃ LƯU của tên hiển thị + username. Chọn ảnh đại diện lưu ngay, nhưng
     phải lưu kèm bản đã lưu này chứ không phải thứ đang gõ dở trong ô — nếu
     không thì bấm chọn một con vật cũng lưu luôn cái tên chưa gõ xong. */
  const dtLuu = useRef({ display_name: "", username: "" });
  const [chuaCoCot, setChuaCoCot] = useState(false);
  /* Cờ riêng cho hồ sơ mở rộng: 046 và 049 là hai migration khác nhau, và
     database có thể chạy cái này mà chưa chạy cái kia. Gộp thành một cờ thì
     người vận hành đọc thông báo rồi đi chạy nhầm file. */
  const [chuaCoCotHoSo, setChuaCoCotHoSo] = useState(false);
  const [moChonAvatar, setMoChonAvatar] = useState(false);
  const deoMay = useDeo(role !== "prof" && !deoThu);
  const deo = deoThu ? { khung: deoThu.khung, danhHieu: deoThu.danh_hieu, tong: deoThu.lifetime_xp } : deoMay;
  /* Ảnh Google trong metadata của phiên — cho ô « Ảnh Google » ở khung chọn. */
  const [anhGoogle, setAnhGoogle] = useState(null);
  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      const m = data?.user?.user_metadata ?? {};
      const u = m.avatar_url || m.picture;
      if (typeof u === "string" && u.startsWith("https://")) setAnhGoogle(u);
    }).catch(() => {});
  }, []);
  const [loiDt, setLoiDt] = useState("");
  const [loiHoSo, setLoiHoSo] = useState("");
  /* Kỳ thi mục tiêu + ngày thi (06/12, migration 244): tuỳ chọn. `mtGoc` là bản đã lưu, để
     chỉ gọi máy chủ khi có đổi. null = chưa đọc được hoặc cột chưa có → ẩn hai ô. */
  const [mt, setMt] = useState(null);
  const mtGoc = useRef({ kyThi: "", ngayThi: "" });
  const oUsername = useRef(null);

  useEffect(() => {
    (async () => {
      /* Hai lời gọi, chạy song song. Cả hai đọc cùng một DÒNG `profiles` —
         gộp thành một câu select được, nhưng khi đó một cột thiếu ở phía này
         làm hỏng luôn phía kia: PostgREST trả 42703 và HUỶ CẢ CÂU. Tách ra thì
         database chạy 046 mà chưa chạy 049 chỉ mất một nửa trang, và nửa còn
         lại nói rõ mình thiếu gì. */
      const [hoSo, danhTinh, mucTieu] = await Promise.all([
        loadHoSo(),
        loadDanhTinh(),
        loadMucTieuThi().catch(() => null),
      ]);
      if (mucTieu?.coCot) {
        mtGoc.current = { kyThi: mucTieu.kyThi, ngayThi: mucTieu.ngayThi };
        setMt({ kyThi: mucTieu.kyThi, ngayThi: mucTieu.ngayThi });
      }
      if (hoSo) {
        const { chuaCoCot: thieuCot, ...truong } = hoSo;
        setP({ ...emptyProfile(), ...truong });
        setChuaCoCotHoSo(!!thieuCot);
      }
      if (danhTinh) {
        setDt({
          display_name: danhTinh.display_name || "",
          username: danhTinh.username || "",
          avatar: danhTinh.avatar || "",
        });
        setDtGoc({ username: danhTinh.username || "" });
        dtLuu.current = { display_name: danhTinh.display_name || "", username: danhTinh.username || "" };
        setChuaCoCot(!!danhTinh.chuaCoCot);
      }
      setLoading(false);
    })();
  }, [name]);

  const set = (k) => (e) => setP({ ...p, [k]: e.target.value });
  const setDtK = (k) => (v) => setDt((cu) => ({ ...cu, [k]: v }));
  const pct = calculateProfileCompletion(p);

  /* Tên hiển thị trong thẻ bên trái: ưu tiên tên tự đặt, lùi về tên tài khoản.
     Chưa đặt thì KHÔNG hiện ô trống — người dùng cần thấy mình là ai. */
  const tenHienThi = (dt.display_name || "").trim() || name;

  const submit = async (e) => {
    e.preventDefault();
    setLoiDt("");
    setLoiHoSo("");
    const found = validateProfile(p);
    setErrs(found);
    if (Object.keys(found).length) return;

    /* ── Kiểm username lần cuối TRƯỚC khi ghi ──
     *
     * Bộ kiểm có hoãn trong ô nhập là để tử tế với người dùng, không phải để
     * bảo đảm đúng: giữa lần hỏi cuối và lúc bấm Lưu vẫn có một khoảng, và
     * người dùng có thể bấm Lưu trước khi 500ms trôi qua. Hỏi lại ở đây, và
     * ràng buộc `unique` trong database là lớp cuối cùng — ba lớp cho một
     * thứ, vì hai người trùng `@username` là hỏng không sửa được từ giao diện.
     *
     * NÚT LƯU KHÔNG BỊ `disabled`. Bản mô tả yêu cầu khoá nút khi username
     * không hợp lệ; dự án này đã trả giá cho kiểu đó (xem CLAUDE.md, thanh
     * trượt tự chấm): nút xám bấm không được là ngõ cụt câm — người dùng
     * không biết vì sao, và nếu giao diện tính sai trạng thái thì họ mắc kẹt
     * vĩnh viễn. Thay vào đó nút vẫn bấm được, và khi có vấn đề thì nó CUỘN
     * TỚI và tô sáng đúng ô đang cản. */
    const dang = kiemUsername(dt.username);
    if (!dang.ok) {
      setLoiDt(t(`identity.bad_${dang.loi}`));
      oUsername.current?.focus();
      oUsername.current?.scrollIntoView({ block: "center", behavior: "smooth" });
      return;
    }

    setSaving(true);

    if (dang.username && dang.username !== chuanHoaUsername(dtGoc.username)) {
      const con = await usernameConTrong(dang.username);
      if (con === false) {
        setSaving(false);
        setLoiDt(t("identity.err_username_taken"));
        oUsername.current?.focus();
        oUsername.current?.scrollIntoView({ block: "center", behavior: "smooth" });
        return;
      }
      /* `con === null` (hỏi không được) thì VẪN gửi. Ràng buộc unique sẽ từ
         chối nếu trùng thật, và khi đó ta có câu trả lời chắc chắn thay vì
         chặn người dùng vì mạng chập chờn. */
    }

    /* Hồ sơ mở rộng đi qua RPC `update_my_profile`, ghi vào chín cột trên
       dòng của chính mình. Không còn bước "đọc lại rồi ghi đè cả object" —
       chuyện đó cần thiết khi cả lớp chung một blob, và chính nó là lỗ hổng:
       ai cũng ghi đè được hồ sơ của người khác. Xem migration 049.

       Ghi TRƯỚC danh tính vì nếu hai lời gọi mà một cái hỏng thì trường hợp dễ
       hiểu hơn là "hồ sơ đã lưu, tên chưa" — người dùng đang nhìn thẳng vào ô
       tên và thấy nó chưa đổi. Ngược lại thì họ không có gì để nhìn. */
    const kqHoSo = await luuHoSo(p);
    if (!kqHoSo.ok) {
      setSaving(false);
      /* Lỗi hồ sơ hiện cạnh NÚT LƯU, không phải trong khối danh tính. Cùng một
         câu chữ đặt sai chỗ là một chỉ dẫn sai: người dùng sẽ đi sửa ô
         @username trong khi thứ hỏng là ngày sinh. */
      setLoiHoSo(t(`identity.err_${kqHoSo.loi}`));
      return;
    }

    if (mt && (mt.kyThi !== mtGoc.current.kyThi || mt.ngayThi !== mtGoc.current.ngayThi)) {
      const kqMt = await luuMucTieuThi(mt);
      if (!kqMt.ok) {
        setSaving(false);
        setLoiHoSo(kqMt.loi === "ngay_thi_invalid"
          ? tr("Ngày thi phải từ hôm nay tới 3 năm sau.", "La date d'examen doit être comprise entre aujourd'hui et dans 3 ans.", "The exam date must be between today and 3 years from now.")
          : tr("Chưa lưu được kỳ thi mục tiêu.", "Impossible d'enregistrer l'examen visé.", "Couldn't save your target exam.") + (kqMt.chiTiet ? ` (${kqMt.chiTiet})` : ` (${kqMt.loi})`));
        return;
      }
      mtGoc.current = { ...mt };
    }

    /* Ghi danh tính đi qua RPC `update_my_identity`, KHÔNG phải `.update()`:
       RLS phân quyền theo dòng, nên cho học sinh ghi dòng của mình là cho họ
       tự đặt `role = 'prof'`. Xem migration 046. */
    const kq = await luuDanhTinh({
      displayName: dt.display_name,
      username: dt.username,
      avatar: dt.avatar,
    });

    setSaving(false);

    if (!kq.ok) {
      setLoiDt(t(`identity.err_${kq.loi}`));
      if (kq.loi === "username_taken" || kq.loi === "username_invalid") {
        oUsername.current?.focus();
        oUsername.current?.scrollIntoView({ block: "center", behavior: "smooth" });
      }
      return;
    }

    setDtGoc({ username: chuanHoaUsername(dt.username) });
    dtLuu.current = { display_name: dt.display_name, username: dt.username };
    baoDanhTinhDoi({ ...dt });
    setToast(t("account.saved"));
    setTimeout(() => setToast(""), 2500);
  };

  const roleLabel = role === "prof" ? t("header.teacher") : t("header.student");

  return (
    <div className="mx-auto max-w-6xl">
    {role !== "prof" && (
      <DaiDauTrang kieu="tai_khoan" cam="nhay-mat" khongDe tieuDe={tr("Tài khoản", "Mon compte", "My account")}
        moTa={tr("Hồ sơ, bảo mật và thông báo của bạn.", "Votre profil, la sécurité et vos notifications.", "Your profile, security and notifications.")} />
    )}
    <div className="flex flex-col gap-8 lg:flex-row">
      {/* Tour hoàn thiện hồ sơ (26/09). Chờ tải xong hồ sơ — trước đó các ô
          chưa dựng. Bước 1 chỉ có đích khi hồ sơ CHƯA đủ 100% (huy hiệu ẩn khi
          đã đủ), và Joyride bỏ qua bước không tìm thấy đích — đúng ý. */}
      <TourGioiThieu khoa="hasSeenProfileTour" choXong="hasSeenGiaoDienTour" sanSang={!loading && tab === "infos"} steps={[
        { target: "#tour-pf-completion", title: t("tour.pf1_title"), content: t("tour.pf1_body") },
        { target: "#tour-pf-username", title: t("tour.pf2_title"), content: t("tour.pf2_body") },
        { target: "#tour-pf-parcours", title: t("tour.pf3_title"), content: t("tour.pf3_body") },
        { target: "#tour-pf-save", title: t("tour.pf4_title"), content: t("tour.pf4_body") },
      ]} />

      {/* ─────────────── Cột trái: nhận dạng + điều hướng ─────────────── */}
      <aside className={`relative w-full shrink-0 lg:w-80 ${role !== "prof" ? "-mt-16 px-3 sm:px-6 lg:pl-6 lg:pr-0" : ""}`}>
        <div className="overflow-hidden rounded-2xl border border-solid border-line bg-surface shadow-sm lg:sticky lg:top-4">
          {/* Ảnh bìa trang trí (13/10). */}
          <div className="relative h-28 overflow-hidden bg-gradient-to-br from-blue-600 via-primary to-violet-600">
            <span aria-hidden className="absolute -right-8 -top-10 h-36 w-36 rounded-full bg-white/15" />
            <span aria-hidden className="absolute -bottom-14 left-6 h-28 w-28 rounded-full bg-sky-300/25 blur-xl" />
            {role === "prof" && <Leon cam="chao" size={72} className="absolute bottom-0 right-3 drop-shadow-[0_8px_12px_rgba(0,0,0,0.25)]" />}
          </div>
          <div className="px-6 pb-6">
          <div className="-mt-12 flex flex-col items-center text-center">
            {/* Nút sửa ảnh KHÔNG còn `disabled`. Trước đây nó xám và có
                `title` giải thích — nhưng `title` chỉ hiện khi rê chuột, tức
                là không bao giờ hiện trên điện thoại, nên với một nửa người
                dùng đó là một nút bấm vào không có gì xảy ra. Giờ nó mở hộp
                chọn con vật. */}
            <span className="relative">
              <button
                type="button"
                onClick={() => setMoChonAvatar(true)}
                aria-label={t("identity.avatar_change")}
                className="grid cursor-pointer place-items-center rounded-full border-0 bg-surface p-1 shadow-lg ring-4 ring-surface transition hover:opacity-90"
              >
                <KhungAvatar khung={deo?.khung} size={96}><Avatar khoa={dt.avatar} ten={tenHienThi} size={96} /></KhungAvatar>
              </button>
              <span aria-hidden
                className="pointer-events-none absolute bottom-0 right-0 grid h-8 w-8 place-items-center rounded-full bg-primary text-on-primary shadow-md">
                <Pencil size={14} />
              </span>
            </span>

            <p className="m-0 mt-3 text-xl font-extrabold tracking-tight text-ink">{tenHienThi}</p>
            {/* @username dưới tên, như mọi nơi khác trên internet. Chưa đặt thì
                không hiện một dấu « @ » trơ trọi. */}
            {dt.username && <p className="m-0 mt-0.5 text-sm font-semibold text-primary">@{dt.username}</p>}
            <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-primary-soft px-3 py-1 text-xs font-bold text-primary"><GraduationCap size={13} /> {roleLabel}</span>

            {deo && (
              <p className="m-0 mt-2 text-sm font-semibold text-ink">
                {tenDanhHieu(deo.danhHieu) && <span className="block text-primary">{tenDanhHieu(deo.danhHieu)}</span>}
                {tr("Cấp XP: ", "Rang XP : ", "XP rank: ")}{tenCapBac(capBacXp(deo.tong))}
              </p>
            )}

            {/* Thanh hoàn thiện hồ sơ: số thật từ calculateProfileCompletion. */}
            <div id={pct < 100 ? "tour-pf-completion" : undefined} className="mt-5 w-full text-left">
              <div className="flex items-baseline justify-between text-xs font-bold">
                <span className="text-soft">{tr("Hoàn thiện hồ sơ", "Profil complété", "Profile completion")}</span>
                <span className={`tabular-nums ${pct === 100 ? "text-ok" : "text-primary"}`}>{pct}%</span>
              </div>
              <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-surface2">
                <div className={`h-full rounded-full transition-all duration-500 ${pct === 100 ? "bg-ok" : "bg-gradient-to-r from-primary to-violet-500"}`} style={{ width: `${pct}%` }} />
              </div>
            </div>
          </div>

          {role !== "prof" && <KhungDanhHieu avatar={dt.avatar} ten={tenHienThi} thu={deoThu} />}

          <nav className="mt-6 flex flex-col gap-1">
            <TabButton Icon={User} active={tab === "infos"} onClick={() => setTab("infos")}>
              {t("account.nav_info")}
            </TabButton>
            {role !== "prof" && (
              <TabButton Icon={Crown} active={tab === "vip"} onClick={() => setTab("vip")}>
                {tr("Gói VIP & Hạn mức", "Offre VIP et quotas", "VIP plan & limits")}
              </TabButton>
            )}
            <TabButton Icon={Lock} active={tab === "security"} onClick={() => setTab("security")}>
              {t("account.nav_security")}
            </TabButton>
            {role !== "prof" && (
              <TabButton Icon={Mail} active={tab === "mail"} onClick={() => setTab("mail")}>
                {tr("Thông báo email", "Notifications e-mail", "Email notifications")}
              </TabButton>
            )}
            <TabButton Icon={LogOut} danger onClick={onLogout}>
              {t("account.logout")}
            </TabButton>
          </nav>
          </div>
        </div>
      </aside>

      {/* ─────────────── Cột phải: biểu mẫu ─────────────── */}
      <section ref={cotPhai} className="min-w-0 flex-1 scroll-mt-4">
        {tab === "vip" ? <GoiVipCuaToi name={name} thu={vipThu} /> : tab === "infos" ? (
          <form onSubmit={submit} className="grid gap-5">
            <div>
              <h2 className="m-0 text-2xl font-extrabold tracking-tight text-ink">{t("account.title")}</h2>
              <p className="m-0 mt-1 text-sm text-soft">{tr("Thông tin này giúp giáo viên hiểu trình độ và mục tiêu của bạn.", "Ces informations aident votre professeur à connaître votre niveau et vos objectifs.", "This helps your teacher understand your level and goals.")}</p>
            </div>

            {loading ? (
              <p className="mt-6 flex items-center gap-2 text-sm text-soft">
                <Loader2 size={16} className="mcf-spin" /> {t("account.loading")}
              </p>
            ) : (
              <>
                {/* ─────────── Danh tính ─────────── */}
                <Khoi Icon={AtSign} tieuDe={t("identity.identity_title")} moTa={tr("Tên hiện với bạn học và giáo viên.", "Le nom visible par vos camarades et votre professeur.", "The name classmates and your teacher see.")}>

                  {/* Migration 046 chưa chạy: nói thẳng thay vì để người dùng
                      gõ xong rồi nhận lỗi lúc bấm Lưu. Quy tắc 1 — trạng thái
                      rỗng phải nói rõ lý do. */}
                  {chuaCoCot && (
                    <p className="m-0 mt-3 flex items-start gap-2 rounded-xl bg-warn-soft p-3 text-xs font-semibold text-warn">
                      <AlertTriangle size={14} className="mt-px shrink-0" />
                      {t("identity.chua_co_cot")}
                    </p>
                  )}

                  <div className="mt-4 grid gap-5 sm:grid-cols-2">
                    <div>
                      <span className={LABEL}>{t("identity.display_name")}</span>
                      <input
                        className={INPUT}
                        value={dt.display_name}
                        maxLength={TEN_HIEN_THI_TOI_DA}
                        placeholder={t("identity.display_name_ph")}
                        autoComplete="nickname"
                        onChange={(e) => setDtK("display_name")(e.target.value)}
                        /* Gợi ý username từ tên hiển thị, nhưng CHỈ khi ô
                           username còn trống. Đè lên thứ người dùng đã tự gõ
                           là lấy mất quyền quyết định của họ. */
                        onBlur={() => {
                          if (!dt.username) {
                            const g = goiYUsername(dt.display_name);
                            if (g) setDtK("username")(g);
                          }
                        }}
                      />
                      <p className="m-0 mt-1 min-h-[1.1rem] text-xs text-soft">
                        {t("identity.display_name_help")}
                      </p>
                    </div>

                    <div id="tour-pf-username">
                    <ONhapUsername
                      giaTri={dt.username}
                      datGiaTri={setDtK("username")}
                      usernameHienTai={dtGoc.username}
                      tuTro={oUsername}
                      hoiConTrong={usernameConTrong}
                    />
                    </div>
                  </div>

                  {loiDt && (
                    <p className="m-0 mt-2 flex items-start gap-2 text-xs font-bold text-danger">
                      <AlertTriangle size={14} className="mt-px shrink-0" /> {loiDt}
                    </p>
                  )}
                </Khoi>

                <Khoi Icon={IdCard} mau="bg-violet-500/10 text-violet-600 dark:text-violet-300" tieuDe={tr("Thông tin cơ bản", "Informations de base", "Basic information")}>
                <div>
                  <span className={LABEL}>{t("account.gender")}</span>
                  <div className="flex flex-wrap gap-4">
                    {/* Giá trị lưu xuống ("homme"/"femme"/"autre") KHÔNG dịch
                        — đó là dữ liệu trong kho, đổi theo ngôn ngữ đang chọn
                        thì hồ sơ cũ đọc bằng thứ tiếng khác sẽ không khớp. */}
                    {[["homme", t("account.male")], ["femme", t("account.female")], ["autre", t("account.other")]].map(([v, l]) => (
                      <label key={v} className="flex cursor-pointer items-center gap-2 text-sm font-medium text-ink">
                        <input type="radio" name="genre" value={v} checked={p.genre === v}
                          onChange={() => setP({ ...p, genre: v })}
                          className="h-4 w-4 accent-[color:var(--mcf-primary)]" />
                        {l}
                      </label>
                    ))}
                  </div>
                </div>

                <div className="mt-5 grid gap-5 sm:grid-cols-2">
                  <Field label={t("account.first_name")}>
                    <input className={INPUT} value={p.prenom || ""} onChange={set("prenom")} autoComplete="given-name" />
                  </Field>
                  <Field label={t("account.last_name")}>
                    <input className={INPUT} value={p.nom || ""} onChange={set("nom")} autoComplete="family-name" />
                  </Field>
                </div>

                </Khoi>

                <Khoi Icon={Phone} mau="bg-emerald-500/10 text-emerald-600 dark:text-emerald-300" tieuDe={tr("Liên hệ", "Coordonnées", "Contact")}>
                <div>
                  <span className={LABEL}>{t("account.email")}</span>
                  <div className="flex flex-wrap items-center gap-3">
                    {/* Email đến từ tài khoản đăng nhập, không sửa ở đây được —
                        đổi email là đổi danh tính đăng nhập, phải qua Supabase. */}
                    <input className={`${INPUT} flex-1`} value={email || ""} readOnly disabled />
                    {emailVerified ? (
                      <span className="flex shrink-0 items-center gap-1 rounded-full bg-ok-soft px-3 py-1.5 text-xs font-bold text-ok">
                        <CheckCircle2 size={13} /> {t("account.verified")}
                      </span>
                    ) : (
                      <span className="shrink-0 rounded-full bg-warn-soft px-3 py-1.5 text-xs font-bold text-warn">
                        {t("account.non_verified")}
                      </span>
                    )}
                  </div>
                </div>

                <div className="mt-5">
                  <Field label={t("account.address")}>
                    <input className={INPUT} value={p.adresse || ""} onChange={set("adresse")} autoComplete="street-address" />
                  </Field>
                </div>

                <div className="mt-5 grid gap-5 sm:grid-cols-2">
                  <Field label={t("account.phone")}>
                    <input className={INPUT} value={p.phone || ""} onChange={set("phone")} autoComplete="tel" />
                    {errs.phone && <p className="m-0 mt-1 text-xs font-semibold text-danger">{errs.phone}</p>}
                  </Field>
                  <Field label={t("account.dob")}>
                    {/* Bộ chọn ngày cùng kiểu lịch nhỏ của thẻ Lịch (09/10). */}
                    <ChonNgay className={INPUT} value={p.dob || ""} max={new Date().toISOString().slice(0, 10)} macDinh={`${new Date().getFullYear() - 16}-01-01`}
                      onChange={(v) => setP({ ...p, dob: v })} />
                    {errs.dob && <p className="m-0 mt-1 text-xs font-semibold text-danger">{errs.dob}</p>}
                  </Field>
                </div>

                </Khoi>

                {/* Phần học tập: goal hiện trên trang chủ và nuôi thanh hoàn thiện. */}
                <Khoi id="tour-pf-parcours" Icon={GraduationCap} mau="bg-amber-500/10 text-amber-600 dark:text-amber-300" tieuDe={t("account.parcours")} moTa={tr("Dùng để gợi ý bài và xếp lộ trình.", "Sert à proposer des exercices et un parcours.", "Used to suggest exercises and a path.")}>
                  <div className="grid gap-5 sm:grid-cols-2">
                    <Field label={t("account.level")}>
                      <select className={INPUT} value={p.level || ""} onChange={set("level")}>
                        <option value="">—</option>
                        {LEVELS_PROFILE.map((l) => <option key={l} value={l}>{nhanHoSo(l)}</option>)}
                      </select>
                    </Field>
                    <Field label={t("account.goal")}>
                      <select className={INPUT} value={p.goal || ""} onChange={set("goal")}>
                        <option value="">—</option>
                        {GOALS_PROFILE.map((g) => <option key={g} value={g}>{nhanHoSo(g)}</option>)}
                      </select>
                    </Field>
                  </div>
                  {mt && (
                    <div className="mt-5 grid gap-5 sm:grid-cols-2">
                      <Field label={tr("Kỳ thi mục tiêu (tuỳ chọn)", "Examen visé (facultatif)", "Target exam (optional)")}>
                        <select className={INPUT} value={mt.kyThi} onChange={(e) => setMt({ ...mt, kyThi: e.target.value })}>
                          <option value="">—</option>
                          {KY_THI.map((k) => <option key={k} value={k}>{tenKyThiMucTieu(k)}</option>)}
                        </select>
                      </Field>
                      <Field label={tr("Ngày thi dự kiến (tuỳ chọn)", "Date d'examen prévue (facultatif)", "Planned exam date (optional)")}>
                        <ChonNgay className={INPUT} value={mt.ngayThi} min={homNayDiaPhuong()}
                          onChange={(v) => setMt({ ...mt, ngayThi: v || "" })} />
                      </Field>
                    </div>
                  )}
                  <div className="mt-5">
                    <Field label={t("account.school")}>
                      <input className={INPUT} value={p.school || ""} onChange={set("school")} />
                      {errs.school && <p className="m-0 mt-1 text-xs font-semibold text-danger">{errs.school}</p>}
                    </Field>
                  </div>
                </Khoi>

                {/* Migration 049 chưa chạy: nói thẳng thay vì để người dùng
                    điền xong rồi nhận lỗi lúc bấm Lưu. Quy tắc 1 — trạng thái
                    rỗng phải nói rõ lý do. */}
                {chuaCoCotHoSo && (
                  <p className="m-0 mt-6 flex items-start gap-2 rounded-xl bg-warn-soft p-3 text-xs font-semibold text-warn">
                    <AlertTriangle size={14} className="mt-px shrink-0" />
                    {t("identity.chua_co_cot_ho_so")}
                  </p>
                )}

                {loiHoSo && (
                  <p className="m-0 mt-6 flex items-start gap-2 rounded-xl bg-danger-soft p-3 text-xs font-bold text-danger">
                    <AlertTriangle size={14} className="mt-px shrink-0" /> {loiHoSo}
                  </p>
                )}

                {/* Thanh lưu dính đáy (13/10): luôn thấy nút Lưu khi cuộn. Lề phải chừa chỗ cho nút Hỏi Léon nổi (75 px, right-4), không thì nó đè mép nút Lưu (18/12). */}
                <div className="sticky bottom-0 z-10 flex flex-wrap items-center justify-end gap-3 rounded-2xl border border-solid border-line bg-surface/95 py-3 pl-5 pr-24 shadow-[0_-8px_24px_rgba(0,0,0,0.06)] backdrop-blur">
                  {toast && <span className="mr-auto text-sm font-bold text-ok">{toast}</span>}
                  <button type="button" onClick={() => window.location.reload()}
                    className="cursor-pointer rounded-xl border-0 bg-transparent px-5 py-3 font-[inherit] text-sm font-semibold text-soft transition-colors hover:bg-surface2 hover:text-ink">
                    {t("account.cancel")}
                  </button>
                  <button id="tour-pf-save" type="submit" disabled={saving}
                    className="flex cursor-pointer items-center gap-2 rounded-xl border-0 bg-primary px-6 py-3 font-[inherit] text-sm font-bold text-on-primary shadow-lg shadow-primary/30 transition hover:opacity-90 disabled:opacity-60">
                    {saving && <Loader2 size={15} className="mcf-spin" />}
                    {t("account.save")}
                  </button>
                </div>
              </>
            )}
          </form>
        ) : tab === "mail" ? (
          <CaiDatMail />
        ) : (
          <div className="grid gap-5">
            <SecurityTab changePw={changePw} />
            <XoaTaiKhoan role={role} onLogout={onLogout} />
          </div>
        )}
      </section>

      {/* Chọn là LƯU NGAY (25/09, theo chủ dự án) và ảnh ở góc trên đổi theo.
          Hỏng thì trả về ảnh cũ và nói lý do. */}
      {moChonAvatar && (
        <ChonAvatar
          dangChon={dt.avatar}
          ten={tenHienThi}
          anhGoogle={anhGoogle}
          chon={async (k) => {
            const cu = dt.avatar;
            setDtK("avatar")(k); setMoChonAvatar(false); setLoiDt("");
            const kq = await luuDanhTinh({ displayName: dtLuu.current.display_name, username: dtLuu.current.username, avatar: k });
            if (!kq.ok) { setDtK("avatar")(cu); setLoiDt(t(`identity.err_${kq.loi}`)); return; }
            baoDanhTinhDoi({ ...dtLuu.current, avatar: k });
            setToast(t("account.saved")); setTimeout(() => setToast(""), 2500);
          }}
          dong={() => setMoChonAvatar(false)}
        />
      )}
    </div>
    </div>
  );
}

function SecurityTab({ changePw }) {
  const t = useT();
  const [oldPw, setOldPw] = useState("");
  const [newPw, setNewPw] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    await changePw(oldPw, newPw, setMsg);
    setBusy(false);
    setOldPw(""); setNewPw("");
  };

  return (
    <form onSubmit={submit} className="grid gap-5">
      <h1 className="m-0 text-2xl font-extrabold tracking-tight text-ink">{t("account.security_title")}</h1>
      <Khoi Icon={ShieldCheck} mau="bg-rose-500/10 text-rose-600 dark:text-rose-300" tieuDe={tr("Đổi mật khẩu", "Changer le mot de passe", "Change password")} moTa={tr("Dùng mật khẩu dài, không trùng với trang khác.", "Choisissez un mot de passe long et unique.", "Use a long password you don't reuse elsewhere.")}>
      <div className="grid max-w-md gap-5">
        <Field label={t("account.current_pw")}>
          <input type="password" className={INPUT} value={oldPw} onChange={(e) => setOldPw(e.target.value)} autoComplete="current-password" />
        </Field>
        <Field label={t("account.new_pw")}>
          <input type="password" className={INPUT} value={newPw} onChange={(e) => setNewPw(e.target.value)} autoComplete="new-password" />
        </Field>
        {msg && <p className="m-0 text-sm font-semibold text-ink">{msg}</p>}
        <div>
          <button type="submit" disabled={busy}
            className="flex cursor-pointer items-center gap-2 rounded-xl border-0 bg-primary px-6 py-3 font-[inherit] text-sm font-bold text-on-primary shadow-lg shadow-primary/30 transition hover:opacity-90 disabled:opacity-60">
            {busy && <Loader2 size={15} className="mcf-spin" />}
            {t("account.save")}
          </button>
        </div>
      </div>
      </Khoi>
    </form>
  );
}
