/* Tiệm quà Léon: danh mục và cấp bậc XP. Tệp thuần, không import gì (check:tiemqua chạy bằng node).
 *
 * Giá, nhóm, giới hạn PHẢI khớp bảng `xp_mon`; ngưỡng cấp bậc PHẢI khớp `xp_cap_bac()` (migration 328).
 * Máy chủ mới là bên trừ XP, số ở đây chỉ để hiển thị. KHÔNG thêm món nào đổi XP ra tiền, ngày VIP hay mã giảm giá.
 * `tenPhap` là tên riêng của khung và danh hiệu, giữ nguyên ở cả ba thứ tiếng. */

export const MON_XP = {
  STREAK_FREEZE_1: { nhom: "chuoi", gia: 120 },
  STREAK_REPAIR_24H: { nhom: "chuoi", gia: 350, toiDa: 1, ky: "thang" },
  EXTRA_PO_1: { nhom: "ve", gia: 180, toiDa: 2, ky: "tuan" },
  EXTRA_PE_1: { nhom: "ve", gia: 150, toiDa: 2, ky: "tuan" },
  UNLOCK_LESSON_1: { nhom: "ve", gia: 100, toiDa: 3, ky: "tuan" },
  FRAME_BERET: { nhom: "khung", gia: 400, tenPhap: "Béret Parisien" },
  FRAME_LAUREAT: { nhom: "khung", gia: 800, tenPhap: "Lauréat DELF" },
  FRAME_MAITRE: { nhom: "khung", gia: 1500, tenPhap: "Maître Francophone" },
  FRAME_LEGENDE: { nhom: "khung", gia: 3000, tenPhap: "Légende de Léon" },
};
export const DA_TOI_DA = 3;

/* Cấp bậc theo TỔNG XP đã kiếm (lifetime_xp). Không phải trình độ tiếng Pháp: chỗ nào hiện thì ghi rõ là cấp XP. */
export const CAP_BAC_XP = [
  ["A0", 0, "Débutant"], ["A1", 150, "Explorateur"], ["A2", 500, "Voyageur"], ["B1", 1200, "Parisien"],
  ["B2", 2500, "Francophone"], ["C1", 5000, "Virtuose"], ["C2", 9000, "Légende"],
];
export const capBacXp = (tong) => [...CAP_BAC_XP].reverse().find(([, tu]) => (Number(tong) || 0) >= tu)[0];
export const tenCapBac = (ma) => { const c = CAP_BAC_XP.find(([m]) => m === ma); return c ? `${c[0]} ${c[2]}` : ""; };
export const tenDanhHieu = (ma) => MON_XP[ma]?.tenPhap ?? "";
