import { supabase } from "../storageShim.js";

/* Nhãn câu hỏi (Phần E2, migration 265). Chỉ giáo viên: bảng nhan_cau khoá kín, đi qua RPC. */

export async function dsBaiNhanCau() {
  const { data, error } = await supabase.rpc("ds_bai_nhan_cau");
  if (error) throw error;
  return Array.isArray(data) ? data : [];
}

export async function nhanCauCuaBai(exId) {
  const { data, error } = await supabase.rpc("nhan_cau_cua_bai", { p_ex: exId });
  if (error) throw error;
  return { bai: data?.bai ?? null, cau: Array.isArray(data?.cau) ? data.cau : [] };
}

/* Trả dòng vừa ghi; đối chiếu trước khi báo xong (bài học 091). */
export async function luuNhanCau(qid, { ky_nang, cap, diem }, trangThai) {
  const { data, error } = await supabase.rpc("luu_nhan_cau", {
    p_qid: qid, p_ky_nang: ky_nang || null, p_cap: cap || null, p_diem: diem ?? [], p_trang_thai: trangThai,
  });
  if (error) throw error;
  const giong = (a, b) => [...(a ?? [])].sort().join("|") === [...(b ?? [])].sort().join("|");
  if (!data || data.question_id !== qid || data.trang_thai !== trangThai || !giong(data.diem, diem)) throw new Error("Biên nhận không khớp");
  return data;
}

export async function duyetNhanCauBai(exId) {
  const { data, error } = await supabase.rpc("duyet_nhan_cau_bai", { p_ex: exId });
  if (error) throw error;
  return { duyet: Number(data?.duyet) || 0, con_thieu: Number(data?.con_thieu) || 0 };
}
