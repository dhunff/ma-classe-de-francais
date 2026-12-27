/* Điều kiện hợp tác của giáo viên (27/12): trang /doi-tac-giao-vien và màn quản trị cùng đọc ở đây.
 * Số thật nằm ở SQL (`_cap_giao_vien`, `teacher_partner_profiles`, `gv_luu_lop`, `gv_yeu_cau_rut`): đổi thì đổi cả hai, check:kenhgv so. */
export const DOI_TAC = { hoaHong: 25, tranHoaHong: 40, giam: 15, tangNgay: 7, soLop: 50, choNgay: 7, rutTu: 200000 };
export const QUY_MO = ["duoi_10", "10_30", "tren_30"];

/* Gợi ý mã đại sứ từ họ tên khi đơn không ghi mã: hai chữ cuối, bỏ dấu. */
export function maTuTen(ten) {
  const m = String(ten ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[đĐ]/g, "D").toUpperCase()
    .split(/\s+/).slice(-2).join("").replace(/[^A-Z0-9]/g, "").slice(0, 16);
  return m.length < 3 || m.startsWith("QUA") ? `CO${m}`.padEnd(3, "1") : m;
}
export const sachMa = (s) => String(s ?? "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 20);
