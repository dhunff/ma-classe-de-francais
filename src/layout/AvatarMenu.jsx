import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Settings, Moon, Sun, LogOut, ChevronRight, Compass, Crown, GraduationCap, School, ShieldCheck } from "lucide-react";
import { supabase } from "../storageShim.js";

/* Huy hiệu VIP trên ảnh đại diện (08/10). Nghe sự kiện SU_KIEN_VIP để hiện
   ngay sau khi thanh toán xong, không đợi tải lại trang. */
export const SU_KIEN_VIP = "fracile:vip-doi";
function HuyHieuVip({ size }) {
  const n = Math.round(size * 0.45);
  return (
    <span aria-label="VIP" title={tr("Thành viên VIP", "Membre VIP", "VIP member")}
      className="absolute -right-1 -top-1 grid place-items-center rounded-full border-2 border-solid border-surface bg-amber-500 text-white shadow"
      style={{ width: n, height: n }}>
      <Crown size={Math.round(n * 0.6)} strokeWidth={2.5} />
    </span>
  );
}
import { ROLE_HOME } from "./navItems.js";
import { Avatar } from "../shared/avatars.jsx";
import { loadDanhTinh, SU_KIEN_DANH_TINH } from "../shared/identity.js";
import KhungAvatar, { useDeo } from "../shared/KhungAvatar.jsx";
import { tenDanhHieu } from "../shared/tiemQua.js";
import { tr } from "../shared/i18n.jsx";

/* Menu bật ra từ ảnh đại diện — cửa duy nhất tới cài đặt, đổi nền và đăng
   xuất, sau khi khối hồ sơ ở chân thanh bên bị gỡ.

   MÀU đi qua token chứ không phải slate/blue viết cứng: token tự đảo ở bản
   tối và được scripts/check-design.mjs đo tương phản.

   Preflight bị tắt nên mọi <button> đều tự khai báo border và nền. */

/* Cùng một nhịp cho cả menu này lẫn bảng tin nhắn — hai tấm bật ra từ cùng
   một hàng biểu tượng, lệch nhịp nhau thì thấy rõ là hai thứ chắp vá. */
export const POP_MOTION = {
  initial: { opacity: 0, y: -15, scale: 0.95 },
  animate: { opacity: 1, y: 0, scale: 1 },
  exit: { opacity: 0, y: -10, scale: 0.95 },
  transition: { type: "spring", stiffness: 300, damping: 25 },
};

/* Hàng trong menu. `group` để biểu tượng phóng nhẹ theo khi rê chuột cả dòng,
   chứ không phải chỉ khi trỏ đúng vào biểu tượng. */
function Row({ Icon, children, onClick, to, after }) {
  const cls =
    "group flex w-full cursor-pointer items-center gap-3 rounded-xl border-0 bg-transparent p-3 text-left font-[inherit] text-sm font-semibold text-ink no-underline transition-colors duration-200 hover:bg-surface2";

  const inner = (
    <>
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-surface2 text-ink transition-transform duration-200 group-hover:scale-110">
        <Icon size={17} />
      </span>
      <span className="min-w-0 flex-1 truncate">{children}</span>
      {after}
    </>
  );

  if (to) return <Link to={to} onClick={onClick} className={cls}>{inner}</Link>;
  return <button type="button" onClick={onClick} className={cls}>{inner}</button>;
}

export default function AvatarMenu({ session, t, dark, onToggleDark, onLogout }) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);
  const btnRef = useRef(null);

  const name = session?.name || "";
  /* Ảnh đại diện đã chọn ở trang Tài khoản. Đọc một lần khi dựng, rồi nghe
     sự kiện để đổi ngay khi người dùng chọn con vật khác. */
  const [avatar, setAvatar] = useState("");
  useEffect(() => {
    let con = true;
    loadDanhTinh().then((d) => { if (con && d) setAvatar(d.avatar || ""); }).catch(() => {});
    const nghe = (e) => setAvatar(e.detail?.avatar || "");
    window.addEventListener(SU_KIEN_DANH_TINH, nghe);
    return () => { con = false; window.removeEventListener(SU_KIEN_DANH_TINH, nghe); };
  }, []);
  const deo = useDeo(session?.role === "eleve");
  const [vip, setVip] = useState(null);   // { vip, vip_den } | null
  useEffect(() => {
    if (session?.role !== "eleve") return;
    let con = true;
    const doc = () => supabase.rpc("toi_la_vip").then(({ data }) => { if (con && data) setVip(data); }, () => {});
    doc();
    window.addEventListener(SU_KIEN_VIP, doc);
    return () => { con = false; window.removeEventListener(SU_KIEN_VIP, doc); };
  }, [session?.role]);
  const laVip = !!vip?.vip;
  /* Founding Member (327): giữ suốt đời, kể cả lúc VIP đã hết hạn. */
  const sangLap = !vip?.is_founding_member ? null : vip.founding_goi === "VIP_365D" ? "vang" : "thuong";
  /* Đối tác được mở như VIP nhưng không có ngày hết hạn. */
  const roleLabel = laVip && !vip.vip_den ? tr("Giáo viên, mở toàn bộ kho bài", "Enseignant, accès complet", "Teacher, full access")
    : laVip ? tr(`VIP đến ${new Date(vip.vip_den).toLocaleDateString("vi-VN")}`, `VIP jusqu'au ${new Date(vip.vip_den).toLocaleDateString("vi-VN")}`, `VIP until ${new Date(vip.vip_den).toLocaleDateString("vi-VN")}`)
    : session?.role === "admin" ? tr("Quản trị viên", "Administrateur", "Administrator") : session?.role === "teacher" ? t("header.teacher") : t("header.student");
  const vaiThat = session?.vaiThat ?? session?.role;

  /* `mousedown` chứ không phải `click`: nút mở cũng nghe click, nghe cùng sự
     kiện sẽ thành đóng rồi mở lại ngay trong một nhịp bấm. */
  useEffect(() => {
    if (!open) return;
    const onDown = (e) => { if (!rootRef.current?.contains(e.target)) setOpen(false); };
    const onKey = (e) => { if (e.key === "Escape") { setOpen(false); btnRef.current?.focus(); } };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative">
      <button
        id="tour-gd-avatar"
        ref={btnRef}
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={name || t("header.student")}
        className="grid h-10 w-10 cursor-pointer place-items-center rounded-full border-0 bg-transparent p-0 ring-0 ring-primary/30 transition-all duration-300 hover:ring-4 focus:outline-none focus:ring-4"
      >
        <span className="relative inline-flex">
          <KhungAvatar khung={deo?.khung} size={40}><Avatar khoa={avatar} ten={name} size={40} dungYen /></KhungAvatar>
          {laVip && <HuyHieuVip size={40} />}
        </span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            {...POP_MOTION}
            role="menu"
            /* z-50: tấm thẻ nội dung của AppLayout khoá tràn, nên menu phải nổi
               hẳn lên trên nó thay vì bị cắt. */
            className="absolute right-0 top-full z-50 mt-2 w-80 origin-top-right rounded-2xl border border-solid border-line bg-surface p-2 shadow-[0_20px_50px_rgb(0,0,0,0.22)]"
          >
            <div className="border-0 border-b border-solid border-line px-2 pb-3 pt-1">
              <Link
                to={laVip ? "/etudiant/compte?tab=vip" : "/etudiant/compte"}
                onClick={() => setOpen(false)}
                className="group flex items-center gap-3 rounded-xl p-2 no-underline transition-colors duration-200 hover:bg-surface2"
              >
                <span className="relative inline-flex">
                  <KhungAvatar khung={deo?.khung} size={48}><Avatar khoa={avatar} ten={name} size={48} dungYen /></KhungAvatar>
                  {laVip && <HuyHieuVip size={48} />}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-bold text-ink">{name}</span>
                  <span className={`block truncate text-xs ${laVip ? "font-bold text-warn" : "text-soft"}`}>{roleLabel}</span>
                  {tenDanhHieu(deo?.danhHieu) && <span className="block truncate text-xs font-semibold text-soft">{tenDanhHieu(deo.danhHieu)}</span>}
                  {sangLap && (
                    <span className={`mt-1 inline-block rounded-full px-2 py-0.5 text-[11px] font-extrabold ${sangLap === "vang" ? "bg-warn-soft text-warn" : "bg-primary-soft text-primary"}`}>
                      {sangLap === "vang" ? tr("Founding Member Vàng", "Founding Member Or", "Gold Founding Member") : "Founding Member"}
                    </span>
                  )}
                </span>
                <ChevronRight size={16} className="shrink-0 text-soft transition-transform duration-200 group-hover:translate-x-0.5" />
              </Link>
            </div>

            <div className="mt-1 flex flex-col">
              {/* Đổi góc nhìn (26/12): quản trị vào cả ba cổng, giáo viên sang góc nhìn học viên rồi quay lại. */}
              {vaiThat === "admin" && session.role !== "admin" && <Row Icon={ShieldCheck} to={ROLE_HOME.admin} onClick={() => setOpen(false)}>{tr("Quay lại Cổng Quản trị", "Retour à l'administration", "Back to admin")}</Row>}
              {vaiThat === "admin" && session.role !== "teacher" && <Row Icon={School} to={ROLE_HOME.teacher} onClick={() => setOpen(false)}>{tr("Chuyển sang Cổng Giáo viên", "Voir l'espace professeur", "View teacher area")}</Row>}
              {vaiThat === "teacher" && session.role === "eleve" && <Row Icon={School} to={ROLE_HOME.teacher} onClick={() => setOpen(false)}>{tr("Quay lại Cổng Giáo viên", "Retour à l'espace professeur", "Back to teacher area")}</Row>}
              {["admin", "teacher"].includes(vaiThat) && session.role !== "eleve" && <Row Icon={GraduationCap} to={ROLE_HOME.eleve} onClick={() => setOpen(false)}>{tr("Chuyển sang góc nhìn Học viên", "Voir comme un élève", "View as a student")}</Row>}
              {vip && !laVip && vaiThat === "eleve" && (
                <Row Icon={Crown} to="/etudiant/compte?tab=vip" onClick={() => setOpen(false)}>
                  {tr("Nâng cấp VIP", "Passer VIP", "Go VIP")}
                </Row>
              )}
              <Row Icon={Settings} to="/etudiant/compte" onClick={() => setOpen(false)}>
                {t("header.settings")}
              </Row>

              {/* Đổi nền chuyển vào đây sau khi nút riêng trên thanh trên bị gỡ.
                  Công tắc nhỏ bên phải chỉ để nhìn — cả hàng đều bấm được, nên
                  nó `pointer-events-none` để không nuốt mất cú bấm. */}
              <Row
                Icon={dark ? Sun : Moon}
                onClick={onToggleDark}
                after={
                  <span
                    aria-hidden
                    className={`pointer-events-none flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition-colors duration-200 ${dark ? "bg-primary" : "bg-line-strong"}`}
                  >
                    <span className={`h-5 w-5 rounded-full bg-surface shadow transition-transform duration-200 ${dark ? "translate-x-5" : "translate-x-0"}`} />
                  </span>
                }
              >
                {t("header.dark_mode_label")}
              </Row>

              {/* Xem lại tour giới thiệu (27/09). Mỗi tour chỉ tự hiện MỘT lần trên
                  mỗi trình duyệt (cờ hasSeen…Tour trong localStorage); xoá hết
                  cờ để tour hiện lại khi vào từng màn. */}
              <Row Icon={Compass} onClick={() => {
                setOpen(false);
                try { Object.keys(localStorage).filter((k) => /^hasSeen.*Tour$/.test(k)).forEach((k) => localStorage.removeItem(k)); } catch { /* bỏ qua */ }
                /* Về trang chủ của vai: tour trang chủ bắt đầu ngay ở đó, các tour
                   khác hiện khi vào từng màn. */
                window.location.assign(ROLE_HOME[session?.role] ?? "/etudiant/dashboard");
              }}>
                {t("header.replay_tours")}
              </Row>

              <Row Icon={LogOut} onClick={() => { setOpen(false); onLogout?.(); }}>
                {t("header.logout")}
              </Row>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
