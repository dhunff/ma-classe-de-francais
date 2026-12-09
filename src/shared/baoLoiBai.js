import { supabase } from "../storageShim.js";

/* Báo lỗi / góp ý về một bài luyện hoặc một câu (09/12, migration 274). Đường ghi duy nhất là RPC
 * bao_loi_bai (20 lần / 24 giờ mỗi người); giáo viên đọc bảng bao_loi_bai.
 * Trả { ok: true } hoặc { ok: false, ly_do: 'het' | 'dang_nhap' | 'loi' }. */
export const LOAI_BAO_LOI = ["sai_de", "sai_dap_an", "chinh_ta", "gop_y", "khac"];

export async function baoLoiBai({ exerciseId, questionId, loai, ghiChu }) {
  const { data, error } = await supabase.rpc("bao_loi_bai", {
    p_exercise: String(exerciseId), p_question: questionId ? String(questionId) : "", p_loai: loai, p_ghi_chu: ghiChu,
  });
  if (!error && data?.ok) return { ok: true };
  const m = String(error?.message ?? "");
  return { ok: false, ly_do: m.includes("HET_LUOT_BAO_LOI") ? "het" : m.includes("CHUA_DANG_NHAP") ? "dang_nhap" : "loi" };
}
