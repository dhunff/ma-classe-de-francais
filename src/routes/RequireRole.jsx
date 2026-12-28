import React, { useEffect } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { ROLE_HOME } from "../layout/navItems.js";
import { vaoDuoc } from "../shared/authRole.js";
import { dangNhapRoiVaoLop, maLopTuDiaChi, nhoMaLop } from "../shared/veSauDangNhap.js";

/* Chặn route theo vai trò.

   QUAN TRỌNG — đây KHÔNG phải hàng rào bảo mật. Nó chạy trong trình duyệt,
   cùng phía với người muốn vượt rào, nên chỉ có tác dụng ẩn giao diện và
   giữ điều hướng mạch lạc. Khoá VITE_SUPABASE_ANON_KEY nằm sẵn trong bundle
   gửi xuống máy người dùng, nên ai cũng gọi thẳng được vào Supabase bất kể
   route nào đang mở. Thứ duy nhất thật sự phân quyền dữ liệu là Row Level
   Security cấu hình phía Supabase. */

/* `onDoiGoc`: quản trị, giáo viên bước sang cổng khác mà họ được vào thì đổi góc nhìn, không đăng xuất. */
export default function RequireRole({ session, role, onDoiGoc, children }) {
  const location = useLocation();
  const duoc = !!session && vaoDuoc(session.vaiThat ?? session.role, role);
  const lech = duoc && session.role !== role;
  useEffect(() => { if (lech) onDoiGoc?.(role); }, [lech, role]); // eslint-disable-line react-hooks/exhaustive-deps

  /* Link mời vào lớp mà chưa đăng nhập: nhớ mã trên máy, phòng khi địa chỉ rơi mất ở bước xác nhận email. */
  const lopCho = !session && dangNhapRoiVaoLop(location) ? maLopTuDiaChi(location.search) : null;
  useEffect(() => { if (lopCho) nhoMaLop(lopCho); }, [lopCho]);

  // Chưa đăng nhập → về cổng chung, nhớ nơi định tới để quay lại sau.
  if (!session) {
    return <Navigate to={dangNhapRoiVaoLop(location) ?? "/login"} replace state={{ from: location.pathname + location.search }} />;
  }

  // Sai vai trò → về khu của chính mình, không hiện lỗi, không để lại lịch sử.
  if (!duoc) {
    return <Navigate to={ROLE_HOME[session.role] || "/login"} replace />;
  }

  return lech ? null : children;
}
