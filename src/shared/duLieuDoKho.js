import { supabase } from "../storageShim.js";
import { kyLon } from "./doKho.js";
import { kyNhoCuaBai } from "./tienTrinhLuyenTap.js";

/* Đọc dữ liệu cho luật « bài khó hơn » (migration 255, chặng 3). Hỏng thì trả rỗng: luật không chạy,
 * gợi ý giữ như cũ. Không có gì ở đây hiện ra màn hình (L10). */
export async function docDoKho() {
  const { data, error } = await supabase.rpc("du_lieu_do_kho");
  if (error || !data?.ok) return { luot: [], doKho: {} };
  return { luot: Array.isArray(data.luot) ? data.luot : [], doKho: data.do_kho && typeof data.do_kho === "object" ? data.do_kho : {} };
}

/* Kỹ năng lớn của một lượt { ex, kn } hoặc một mục ôn { bai: { id, kyNangNho } }. */
export const kyCuaLuot = (l) => kyLon(kyNhoCuaBai({ id: l.ex, kyNang: l.kn }));
export const kyCuaMuc = (m) => kyLon(kyNhoCuaBai({ id: m.bai?.id, kyNang: m.bai?.kyNangNho }));

/* Kho câu « kiểm còn nhớ » (đã xếp: đúng lâu nhất trước). null khi lỗi. */
export async function docCauKiem(n = 30) {
  const { data, error } = await supabase.rpc("cau_kiem_con_nho", { p_gioi_han: n });
  if (error || !data?.ok) return null;
  return Array.isArray(data.muc) ? data.muc : [];
}
