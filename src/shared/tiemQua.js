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

/* XP mỗi lần chơi, in trên thẻ. Phải khớp ghi_ket_qua_man, ghi_tro_choi (check:tiemqua). */
export const XP_CHOI = { tram: 5, tramCuoi: 15, troChoi: 5, vanCoXp: 6 };

/* Vì sao chưa đổi được món này (null = đổi được). Cùng thứ tự với `redeem_xp_item`; máy chủ vẫn là bên quyết định. */
export function vuongMon(ma, vi) {
  const m = MON_XP[ma];
  if (m.nhom === "ve" && vi.vip) return "vip_da_mo";
  if (m.nhom === "khung" && vi.da_co?.includes(ma)) return "da_co";
  if (ma === "STREAK_FREEZE_1" && vi.streak_freezes >= DA_TOI_DA) return "tui_day";
  if (m.ky && (vi.da_mua?.[ma] ?? 0) >= m.toiDa) return `het_luot_${m.ky}`;
  if (ma === "STREAK_REPAIR_24H" && !vi.sua_chuoi) return "khong_co_chuoi_de_sua";
  return vi.spendable_xp < m.gia ? "khong_du_xp" : null;
}

/* Món nên hiện ở « Đổi nhanh »: cứu chuỗi hoặc nạp đá trước, rồi vé (tài khoản thường) hay khung kế tiếp (VIP). */
export function goiYMon(vi) {
  const con = (ma) => { const v = vuongMon(ma, vi); return !v || v === "khong_du_xp"; };
  const chuoi = ["STREAK_REPAIR_24H", "STREAK_FREEZE_1"].find(con);
  const khung = Object.keys(MON_XP).find((m) => MON_XP[m].nhom === "khung" && con(m));
  const ve = vi.vip ? [] : ["EXTRA_PO_1", "EXTRA_PE_1", "UNLOCK_LESSON_1"].filter(con).slice(0, 2);
  return [chuoi, ...(ve.length ? ve : [khung])].filter(Boolean);
}

export const TRANG_TIEM_QUA = "/etudiant/boutique-xp";
