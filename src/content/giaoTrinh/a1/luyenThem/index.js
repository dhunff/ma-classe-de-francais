/* « Luyện thêm » (01/01/2027, chủ dự án): bài thêm và ảnh thật của từng bài học Giáo trình A1, KHÔNG bắt buộc.
 * Để riêng với BAI_TAP_A1: tiến độ, khoá bài, chứng nhận chỉ đọc danh sách kia. Mỗi chủ đề một file, sinh bởi
 * scripts/nhap/gt_a1_luyen_them.mjs; thêm chủ đề thì thêm vào đây.
 * Chưa xuất bản thì bài không có trong kho của học viên, nên cả phần này (kể cả ảnh) tự ẩn: màn hình chỉ dựng khi
 * có ít nhất một bài đọc được. Quản trị ở góc nhìn học viên có bài nháp trong kho nên xem trước được. */
import cd1 from "./cd1.js";
import cd2 from "./cd2.js";
import cd3 from "./cd3.js";
import cd4 from "./cd4.js";
import cd5 from "./cd5.js";
import cd6 from "./cd6.js";
import cd7 from "./cd7.js";
import cd8 from "./cd8.js";
import cd9 from "./cd9.js";
import nghe from "./nghe.js";
import anhThem from "./anhThem.js";

const CAC_CHU_DE = [cd1, cd2, cd3, cd4, cd5, cd6, cd7, cd8, cd9];
export const LUYEN_THEM_A1 = Object.assign({}, ...CAC_CHU_DE.map((x) => x.bai));
/* « Luyện nghe » (chín chủ đề, một file) nối vào CUỐI nhóm « Luyện thêm » của bài học. */
for (const [ma, ds] of Object.entries(nghe.bai)) LUYEN_THEM_A1[ma] = { TP: [...(LUYEN_THEM_A1[ma]?.TP || []), ...ds.TP], JR: [...(LUYEN_THEM_A1[ma]?.JR || []), ...ds.JR] };
export const ANH_LUYEN_THEM_A1 = Object.assign({}, ...CAC_CHU_DE.map((x) => x.anh));
for (const [ma, ds] of Object.entries(anhThem)) ANH_LUYEN_THEM_A1[ma] = [...(ANH_LUYEN_THEM_A1[ma] || []), ...ds];

/* { baiTap, anh } của một bài học, theo bản TP hoặc JR. Bài tập của bài này chưa xuất bản thì cả hai rỗng;
 * bài không có « Luyện thêm » nào thì vẫn hiện ảnh. */
export function luyenThemCua(maBai, doiTuong, exercises, bang = LUYEN_THEM_A1, bangAnh = ANH_LUYEN_THEM_A1) {
  const ids = bang[maBai]?.[doiTuong === "JR" ? "JR" : "TP"] || [];
  const baiTap = ids.map((id) => exercises.find((e) => e.id === id)).filter(Boolean);
  return { baiTap, anh: baiTap.length || !ids.length ? bangAnh[maBai] || [] : [] };
}

/* Tranh là SƠ ĐỒ dạy học (bảng dấu, cây gia đình, bảng giờ…), ảnh chụp không thay được: bài có ảnh thật vẫn giữ tranh,
 * đặt dưới ảnh. Tranh của các bài khác chỉ minh hoạ từng từ nên ảnh thật thay hẳn. */
export const GIU_SO_DO = new Set(["a1-cd1-tv-chu-cai", "a1-cd2-tv-gia-dinh", "a1-cd2-tv-hon-nhan", "a1-cd2-tv-ngoai-hinh", "a1-cd3-tv-gio", "a1-cd3-tv-ngay", "a1-cd9-tv-thoi-gian"]);

/* Tên ngắn trên thẻ: « [NHÁP] Ville · Luyện thêm: Ở nhà ga » → « Ở nhà ga ». Bài nghe cũng vậy, « … · Luyện nghe: ». */
export const tenLuyenThem = (t) => String(t ?? "").replace(/^\[NHÁP\]\s*/, "").replace(/^.*?Luyện (?:thêm|nghe)\s*:\s*/, "");
