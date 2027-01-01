/* « Luyện thêm » (01/01/2027, chủ dự án): bài thêm và ảnh thật của từng bài học Giáo trình A1, KHÔNG bắt buộc.
 * Để riêng với BAI_TAP_A1: tiến độ, khoá bài, chứng nhận chỉ đọc danh sách kia. Mỗi chủ đề một file, sinh bởi
 * scripts/nhap/gt_a1_luyen_them.mjs; thêm chủ đề thì thêm vào đây.
 * Chưa xuất bản thì bài không có trong kho của học viên, nên cả phần này (kể cả ảnh) tự ẩn: màn hình chỉ dựng khi
 * có ít nhất một bài đọc được. Quản trị ở góc nhìn học viên có bài nháp trong kho nên xem trước được. */
import cd5 from "./cd5.js";

const CAC_CHU_DE = [cd5];
export const LUYEN_THEM_A1 = Object.assign({}, ...CAC_CHU_DE.map((x) => x.bai));
export const ANH_LUYEN_THEM_A1 = Object.assign({}, ...CAC_CHU_DE.map((x) => x.anh));

/* { baiTap, anh } của một bài học, theo bản TP hoặc JR. Chưa có bài nào trong kho thì cả hai rỗng. */
export function luyenThemCua(maBai, doiTuong, exercises) {
  const baiTap = (LUYEN_THEM_A1[maBai]?.[doiTuong === "JR" ? "JR" : "TP"] || []).map((id) => exercises.find((e) => e.id === id)).filter(Boolean);
  return { baiTap, anh: baiTap.length ? ANH_LUYEN_THEM_A1[maBai] || [] : [] };
}

/* Tên ngắn trên thẻ: « [NHÁP] Ville · Luyện thêm: Ở nhà ga » → « Ở nhà ga ». */
export const tenLuyenThem = (t) => String(t ?? "").replace(/^\[NHÁP\]\s*/, "").replace(/^.*?Luyện thêm\s*:\s*/, "");
