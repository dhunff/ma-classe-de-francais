/* Cửa chung của « Luyện thêm » cho mọi trình độ (02/01/2027, thêm A2): màn hình gọi ở đây, không gọi thẳng a1/ hay a2/.
 * Mã bài học mang sẵn trình độ ở đầu (« a2-cd1-… ») nên tra chung một bảng không lẫn. */
import { LUYEN_THEM_A1, ANH_LUYEN_THEM_A1, luyenThemCua as luyenThemA1 } from "./a1/luyenThem/index.js";
import { NGHIA_ANH } from "./a1/luyenThem/nghiaAnh.js";
import { LUYEN_THEM_A2, ANH_LUYEN_THEM_A2 } from "./a2/luyenThem/index.js";
import { NGHIA_ANH_A2 } from "./a2/luyenThem/nghiaAnh.js";

export const LUYEN_THEM = { ...LUYEN_THEM_A1, ...LUYEN_THEM_A2 };
export const ANH_LUYEN_THEM = { ...ANH_LUYEN_THEM_A1, ...ANH_LUYEN_THEM_A2 };
export const nghiaAnh = (tu) => NGHIA_ANH[tu] ?? NGHIA_ANH_A2[tu];

/* A2 đã mở cho học viên: bài học chỉ có ảnh (không có bài thêm) phải đợi tới khi chủ đề đó có bài « Luyện thêm » đọc được,
 * không thì ảnh hiện trước lúc chủ dự án duyệt. */
export function luyenThemCua(maBai, doiTuong, exercises) {
  const r = luyenThemA1(maBai, doiTuong, exercises, LUYEN_THEM, ANH_LUYEN_THEM);
  if (!r.anh.length || r.baiTap.length || !maBai.startsWith("a2-")) return r;
  const dau = maBai.replace(/^a2-cd(\d)-.*$/, "gta2cd$1l");
  return exercises.some((e) => String(e.id).startsWith(dau)) ? r : { ...r, anh: [] };
}
