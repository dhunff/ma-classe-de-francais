import { supabase } from "../storageShim.js";

/* Gợi ý thay đáp án (Phần D chặng 6, migration 259). Gợi ý KHÔNG nằm trong payload câu hỏi:
 * trình duyệt chỉ biết câu nào CÓ gợi ý đã duyệt (cau_co_goi_y) và nhận từng bước khi bấm (xem_goi_y).
 * Máy chủ tự ghi sự kiện 'xem_goi_y' và tự tính « đúng nhờ gợi ý » cho lịch ôn. */

/* { [qid]: số bước } — rỗng khi chưa đăng nhập, lỗi, hoặc chưa có 259. */
export async function docCauCoGoiY(qids) {
  const ds = [...new Set((qids ?? []).map(String))].slice(0, 300);
  if (!ds.length) return {};
  try {
    const { data, error } = await supabase.rpc("cau_co_goi_y", { p_qids: ds });
    if (error || !Array.isArray(data)) return {};
    return Object.fromEntries(data.map((r) => [String(r.question_id), Number(r.tong) || 0]));
  } catch { return {}; }
}

/* { ok, buoc, tong, chu } | { ok:false, ly_do } | null khi lỗi mạng. */
export async function xemGoiY(qid, buoc) {
  try {
    const { data, error } = await supabase.rpc("xem_goi_y", { p_qid: String(qid), p_buoc: buoc });
    if (error || !data) return null;
    return data;
  } catch { return null; }
}

export const API_GOI_Y = { docCauCoGoiY, xemGoiY };

/* Giáo viên. */
export async function dsGoiYGiaoVien() {
  const { data, error } = await supabase.rpc("ds_goi_y_giao_vien");
  if (error) throw error;
  return Array.isArray(data) ? data : [];
}

/* Trả dòng vừa ghi; đối chiếu trạng thái trước khi báo xong (bài học 091). */
export async function luuGoiY(qid, buoc, trangThai) {
  const { data, error } = await supabase.rpc("luu_goi_y", { p_qid: qid, p_buoc: buoc, p_trang_thai: trangThai });
  if (error) throw error;
  if (!data || data.question_id !== qid || data.trang_thai !== trangThai) throw new Error("Biên nhận không khớp");
  return data;
}
