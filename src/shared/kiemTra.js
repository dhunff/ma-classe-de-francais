import { supabase } from "../storageShim.js";
import { fromRows } from "./exerciseMap.js";

/* Bài kiểm tra định kỳ (07/12, Phần D chặng 7, D2; migration 261).
 *
 * Một lượt = 1 bài Nghe + 1 bài Đọc ở trình độ hồ sơ, 15 phút, mỗi 28 ngày. Chỉ MỜI, không bắt buộc.
 * Chấm ở Edge Function `grade` (cùng bộ chấm Luyện tập) với `kiemTraId`: máy chủ KHÔNG ghi attempts /
 * answers và không trả điểm số. Học sinh chỉ thấy MỨC theo kỹ năng (chủ dự án 07/12); giáo viên thấy số
 * qua `kiem_tra_cua_hoc_sinh`.
 *
 * Hằng số phải khớp `_kiem_tra_hang()` trong 261 (check:kiemtra so hai bên). */
export { KIEM_TRA, MUC_KIEM_TRA, mucKiemTra, CAP_KIEM_TRA } from "./kiemTraLuat.js";

/* Trạng thái cho lời mời. null = không đọc được (chưa có 261, mất mạng, chưa đăng nhập): ẩn lời mời. */
export async function docTrangThaiKiemTra() {
  try {
    const { data, error } = await supabase.rpc("kiem_tra_trang_thai");
    if (error || !data?.ok) return null;
    return data;
  } catch {
    return null;
  }
}

/* Bắt đầu hoặc mở lại lượt đang làm. Trả { ok, id, cap, han_nop, bai } hoặc { ok:false, ly_do }. */
export async function batDauKiemTra(cap) {
  try {
    const { data, error } = await supabase.rpc("bat_dau_kiem_tra", { p_cap: cap || null });
    if (error) return { ok: false, ly_do: "loi_mang", chiTiet: error.message };
    /* Hồ sơ chưa khai trình độ (nên mới phải chọn): tự khai trình độ vừa chọn để lần sau không hỏi lại
       (migration 263; máy chủ chỉ ghi khi hồ sơ còn trống). Hỏng thì bỏ qua, lượt vẫn chạy. */
    if (data?.ok && cap) { try { await supabase.rpc("tu_khai_trinh_do", { p_cap: cap }); } catch { /* bỏ qua */ } }
    return data ?? { ok: false, ly_do: "loi_mang" };
  } catch (e) {
    return { ok: false, ly_do: "loi_mang", chiTiet: String(e?.message || e) };
  }
}

/* Tải các bài đã rút (đề + câu hỏi, KHÔNG có đáp án: answer_key không cấp SELECT cho học sinh). */
export async function taiBaiKiemTra(ids) {
  if (!ids?.length) return [];
  const [ex, q] = await Promise.all([
    supabase.from("exercises").select("*").in("id", ids),
    supabase.from("questions")
      .select("id, exercise_id, ord, type, prompt, payload, explanation, competence, point_gram")
      .in("exercise_id", ids).order("ord", { ascending: true }).order("id", { ascending: true }),
  ]);
  if (ex.error || q.error) return null;
  return fromRows(ex.data ?? [], q.data ?? []);
}

/* Nộp MỘT bài. Trả { ok, xong, muc, results } hoặc { ok:false, ly_do }. results chỉ có sau khi nộp (L1). */
export async function chamBaiKiemTra(exerciseId, answers, luotId) {
  try {
    const { data, error } = await supabase.functions.invoke("grade", {
      body: { exerciseId, answers, kiemTraId: luotId },
    });
    if (error) {
      /* 409 mang lý do cụ thể (het_gio, da_nop, da_lam_o_luyen_tap…): đọc thân trả về nếu có. */
      let ly = "loi_mang";
      try { const b = await error.context?.json?.(); if (b?.error) ly = b.error; } catch { /* giữ loi_mang */ }
      return { ok: false, ly_do: ly };
    }
    if (!data?.kiemTra?.ok) return { ok: false, ly_do: data?.error || "loi_mang" };
    return { ok: true, xong: !!data.kiemTra.xong, muc: data.kiemTra.muc ?? null, results: data.results ?? {} };
  } catch {
    return { ok: false, ly_do: "loi_mang" };
  }
}

/* Giáo viên: mọi lượt đã chốt của một học sinh, kèm số. null = lỗi. */
export async function kiemTraCuaHocSinh(userId) {
  try {
    const { data, error } = await supabase.rpc("kiem_tra_cua_hoc_sinh", { p_user: userId });
    if (error) return null;
    return Array.isArray(data) ? data : [];
  } catch {
    return null;
  }
}

export const API_KIEM_TRA = { docTrangThai: docTrangThaiKiemTra, batDau: batDauKiemTra, taiBai: taiBaiKiemTra, cham: chamBaiKiemTra };
