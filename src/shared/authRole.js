/* Ánh xạ user của Supabase Auth sang phiên của app: { role, name }.

   Dùng ở hai nơi — form đăng nhập, và cầu nối phiên trong App.jsx sau khi
   Google chuyển hướng về. Để hai bản sao là cách chắc chắn để một hôm nào đó
   người đăng nhập bằng email ra vai trò khác người đăng nhập bằng Google. */

/* 26/12: ba vai. `admin` = quản trị FRACILE (tên cũ « prof », tài khoản chưa chuyển vẫn vào được), `teacher` = giáo viên
   đối tác bên ngoài, `eleve` = học sinh. */
const ROLES = ["admin", "teacher", "eleve"];
export const chuanVai = (vai) => (vai === "prof" ? "admin" : ROLES.includes(vai) ? vai : null);

/* Vai nào mở được cổng nào: quản trị vào cả ba để kiểm thử, giáo viên vào cổng của mình và góc nhìn học viên.
   Đây chỉ là giao diện; dữ liệu do RLS giữ theo vai THẬT trong JWT. */
const CONG = { admin: ["admin", "teacher", "eleve"], teacher: ["teacher", "eleve"], eleve: ["eleve"] };
export const vaoDuoc = (vaiThat, cong) => (CONG[vaiThat] ?? []).includes(cong);
export const congTuDuong = (duong) => (duong.startsWith("/admin") ? "admin" : duong.startsWith("/professeur") ? "teacher" : duong.startsWith("/etudiant") ? "eleve" : null);
/* Phiên đang hiển thị: `role` là góc nhìn, `vaiThat` là vai của tài khoản. */
export const phienTheoGoc = (phien, goc) => (phien && { ...phien, vaiThat: phien.role, role: vaoDuoc(phien.role, goc) ? goc : phien.role });

export function resolveRole(user, accounts = []) {
  const meta = user?.user_metadata || {};
  const appMeta = user?.app_metadata || {};
  const email = String(user?.email || "");

  /* Vai trò CHỈ được đọc từ app_metadata.

     user_metadata thì chính người dùng ghi được — một dòng
     supabase.auth.updateUser({ data: { role: 'prof' } }) gõ trong console
     trình duyệt là xong. Đọc vai trò từ đó nghĩa là bất kỳ học sinh nào cũng
     tự phong mình làm giáo viên và xem được bài với điểm của cả lớp.

     app_metadata chỉ service role hoặc SQL Editor ghi được, client không đụng
     tới. Cấp quyền quản trị bằng (giáo viên đối tác thì duyệt ở /admin/giao-vien):
       update auth.users
       set raw_app_meta_data = raw_app_meta_data || '{"role":"admin"}'
       where email = '…';

     Tên hiển thị thì vẫn lấy từ user_metadata được — người dùng tự sửa tên
     mình là chuyện bình thường, không phải nâng quyền. */
  const vai = chuanVai(appMeta.role);
  if (vai === "admin") {
    return { role: vai, name: meta.name || meta.full_name || email || "FRACILE" };
  }

  /* Kế tiếp: đối chiếu email với bảng tài khoản của lớp, để giữ đúng tên hiển
     thị mà giáo viên đã đặt cho học sinh. */
  const acc = accounts.find((a) => a.email && a.email.toLowerCase() === email.toLowerCase());
  if (acc) return { role: vai ?? "eleve", name: acc.name };

  /* Cuối cùng mới đoán, và luôn đoán về phía học sinh. Nhầm thành học sinh chỉ
     làm người ta thấy thiếu menu; nhầm thành giáo viên là trao quyền xem bài
     và điểm của cả lớp cho một người lạ vừa tự đăng ký. */
  /* Facebook đăng ký bằng số điện thoại thì không có email: tên luôn có mặt
     trong meta, nhưng vẫn để chốt cuối để phiên không bao giờ mang tên rỗng. */
  return { role: vai ?? "eleve", name: meta.name || meta.full_name || email.split("@")[0] || "FRACILE" };
}
