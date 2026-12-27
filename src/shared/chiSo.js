import { GRILLE, GRILLE_CU } from "../screens/exam/delfGrille.js";
import { GRILLE_PO } from "../../supabase/functions/_shared/grillePO.js";

/* Chỉ số học tập (Phần A bước 6, migration 247). HÀM THUẦN: check:chiso import thẳng.
 *
 * MỌI chỗ đọc giá trị một chỉ số phải đi qua giaTri(). Máy chủ đã không trả gia_tri khi
 * dưới ngưỡng, nhưng giao diện vẫn chặn thêm một lớp: một bản fixture viết tay, hay một
 * phiên bản RPC sau này lỡ trả số kèm « chua_du_du_lieu », sẽ không lọt ra màn hình.
 * check:chiso canh HoSoHocTap.jsx không đọc `gia_tri` trực tiếp. */

export const giaTri = (o) => (o && o.trang_thai === "du" && o.gia_tri != null ? o.gia_tri : null);
export const choPhanE = (o) => o?.trang_thai === "cho_phan_e";
export const phanTram = (x) => (typeof x === "number" && Number.isFinite(x) ? Math.round(x * 100) : null);

/* Mức diễn giải, theo cột « Ngưỡng diễn giải » của docs/phan-tich-A-muc-tieu.md. Mọi ngưỡng
 * dưới đây là GIẢ ĐỊNH của bản phân tích, chưa kiểm bằng dữ liệu. */

// H1: ≥ 4 ngày/tuần là đều; 0 ngày trong 2 tuần gần nhất là đã ngừng; còn lại thưa.
export function mucH1(g) {
  if (!g) return null;
  const tt = Array.isArray(g.theo_tuan) ? g.theo_tuan : [];
  if (tt.length >= 2 && tt[tt.length - 1] === 0 && tt[tt.length - 2] === 0) return "ngung";
  return g.ngay_moi_tuan >= 4 ? "deu" : "thua";
}

// H3: bỏ dở trên 40 % là dấu hiệu nản hoặc bài quá dài, khó.
export const mucH3 = (g) => (g ? (g.ti_le > 0.4 ? "cao" : "binh_thuong") : null);

// T6: trên 90 % đúng thì bài quá dễ, dưới 60 % thì quá khó (vùng học tốt ~85 %, Wilson và cs., 2019).
export const mucT6 = (g) => (g ? (g.ti_le > 0.9 ? "de" : g.ti_le < 0.6 ? "kho" : "vua") : null);

// N3: ngưỡng từng phần DELF là 5/25, tức 20 %. TCF không có ngưỡng đạt từng phần.
export function datPhanDelf(o) {
  if (!o || o.diem == null || !o.toi_da || /^TCF/.test(o.ky_thi || "")) return null;
  return o.diem / o.toi_da >= 0.2;
}

/* Tên tiêu chí: tìm id trong thang Viết (delfGrille) hoặc Nói (grillePO) của MỌI trình độ.
 * Trả { vi, fr }; không thấy thì trả chính id để không bao giờ hiện ô trống. */
export function tenTieuChi(id, loai) {
  const ds = loai === "noi"
    ? Object.values(GRILLE_PO).flatMap((g) => g?.criteres ?? g?.tieuChi ?? [])
    : [...Object.values(GRILLE_CU), ...Object.values(GRILLE)].flatMap((g) => g?.criteres ?? []);
  // Tìm từ trình độ CAO xuống: nhãn A1 của thang Nói là cả câu mô tả, nhãn B1–C1 gọn hơn.
  const c = [...ds].reverse().find((x) => x.id === id);
  if (!c) return { vi: id, fr: id };
  return loai === "noi" ? { vi: c.vi || c.label, fr: c.label } : { vi: c.label_vi || c.label, fr: c.label };
}

/* Thứ tự và mã kỹ năng (khớp _ky_nang_bai và exam_sections.code ở 247). */
export const THU_TU_KY_NANG = ["CO", "CE", "PE", "PO", "MS", "GRAM", "VOC", "TRAD", "KHAC"];
export const sapKyNang = (obj) =>
  Object.keys(obj || {}).sort((a, b) => {
    const ia = THU_TU_KY_NANG.indexOf(a), ib = THU_TU_KY_NANG.indexOf(b);
    return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
  });
