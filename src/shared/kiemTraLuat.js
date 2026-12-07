/* Luật thuần của bài kiểm tra định kỳ (Phần D chặng 7, migration 261). Không import supabase để check:kiemtra
 * đọc được trong node. Hằng số phải khớp `_kiem_tra_hang()` trong 261 (check:kiemtra so hai bên). */
export const KIEM_TRA = { phut: 15, chuKyNgay: 28, cauMin: 4, cauMax: 8, giaHanPhut: 2, moToiDa24h: 3, rutLaiNgay: 56 };
/* Mốc mức: cùng T6 ở chiSo.js (> 0,9 vững, < 0,6 cần luyện). */
export const MUC_KIEM_TRA = ["vung", "dang_len", "can_luyen"];
export function mucKiemTra(dung, tong) {
  if (!tong || tong <= 0) return null;
  const t = dung / tong;
  return t > 0.9 ? "vung" : t < 0.6 ? "can_luyen" : "dang_len";
}
export const CAP_KIEM_TRA = ["A1", "A2", "B1", "B2"];

