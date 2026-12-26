import React from "react";
import { Link } from "react-router-dom";
import { Eye, GraduationCap, Settings } from "lucide-react";
import { ROLE_HOME } from "./navItems.js";
import { tr } from "../shared/i18n.jsx";

/* Đổi cổng (27/12, chủ dự án). Giáo viên đối tác và quản trị xem được góc nhìn học viên, và ở đó phải LUÔN thấy đường
   quay về. Một danh sách dùng cho cả ba chỗ: cuối thanh bên, thanh trên, dải mảnh trên điện thoại. Menu ảnh đại diện
   giữ danh sách riêng vì còn có lối từ cổng quản trị sang. */
export function cacCong(session) {
  const that = session?.vaiThat ?? session?.role, dang = session?.role, ds = [];
  if (dang === "eleve" && ["teacher", "admin"].includes(that)) ds.push({ to: ROLE_HOME.teacher, Icon: GraduationCap, chinh: true, chu: tr("Quay lại Cổng Giáo viên", "Retour à l'espace enseignant", "Back to teacher area"), gon: tr("Cổng Giáo viên", "Espace enseignant", "Teacher area") });
  if (dang === "teacher") ds.push({ to: ROLE_HOME.eleve, Icon: Eye, chu: tr("Xem giao diện Học viên", "Voir côté élève", "See the student view") });
  if (dang !== "admin" && that === "admin") ds.push({ to: ROLE_HOME.admin, Icon: Settings, chu: tr("Quản trị Admin", "Administration", "Administration") });
  return ds;
}

/* Cuối thanh bên. `trenXanh` = nền khung xanh, còn lại là ngăn kéo nền sáng. */
export function ChuyenCongThanhBen({ session, expanded = true, trenXanh = true, onNavigate }) {
  const ds = cacCong(session);
  if (!ds.length) return null;
  return (
    <div className={`flex shrink-0 flex-col gap-1.5 pt-3 ${expanded ? "px-3" : "items-center px-0"}`}>
      {ds.map(({ to, Icon, chu, chinh }) => (
        <Link key={to} to={to} onClick={onNavigate} title={expanded ? undefined : chu} aria-label={chu}
          className={`flex items-center gap-2.5 rounded-2xl border border-solid text-sm font-bold no-underline outline-none focus-visible:ring-2 focus-visible:ring-white/70 active:scale-[0.98] ${expanded ? "min-h-11 px-3 py-2" : "h-11 w-11 justify-center"} ${
            chinh ? "border-amber-300 bg-amber-300 text-[#172554] hover:bg-amber-200"
              : trenXanh ? "border-white/25 bg-white/10 text-white hover:bg-white/20" : "border-line bg-surface2 text-ink hover:border-primary/40"}`}>
          <Icon size={17} className="shrink-0" />{expanded && <span className="min-w-0 leading-snug">{chu}</span>}
        </Link>
      ))}
    </div>
  );
}

/* Trên thanh trên, từ màn rộng. Chỉ ở góc nhìn học viên: đó là nơi dễ quên mình đang đứng ở đâu. */
export function NutVeCong({ session }) {
  const c = cacCong(session).find((x) => x.chinh);
  if (!c) return null;
  return (
    <Link to={c.to} title={c.chu} className="hidden h-10 shrink-0 items-center gap-2 rounded-full bg-amber-300 px-3.5 text-sm font-extrabold text-[#172554] no-underline hover:bg-amber-200 lg:inline-flex">
      <c.Icon size={16} /> <span className="xl:hidden">{c.gon}</span><span className="hidden xl:inline">{c.chu}</span>
    </Link>
  );
}

/* Dải mảnh dưới thanh trên cho điện thoại, nơi thanh bên là ngăn kéo đang đóng. */
export function DaiVeCong({ session }) {
  const ds = cacCong(session);
  if (!ds.some((x) => x.chinh)) return null;
  return (
    <div className="relative z-10 mx-3 mt-2 flex flex-wrap items-center justify-center gap-2 md:hidden">
      {ds.map(({ to, Icon, chu, chinh }) => (
        <Link key={to} to={to} className={`inline-flex min-h-10 items-center gap-1.5 rounded-full px-3.5 text-[13px] font-extrabold no-underline ${chinh ? "bg-amber-300 text-[#172554]" : "bg-surface2 text-ink"}`}><Icon size={15} /> {chu}</Link>
      ))}
    </div>
  );
}
