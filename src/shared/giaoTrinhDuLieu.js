/* Đọc, ghi tiến độ Giáo trình (migration 267). Luật nằm ở tienTrinhGiaoTrinh.js, file này chỉ nói chuyện
 * với máy chủ. Mọi hàm ghi đối chiếu dòng máy chủ TRẢ VỀ trước khi báo xong (bài học 091: một lệnh ghi
 * « không lỗi » chưa chứng minh đã lưu). */
import { supabase } from "../storageShim.js";
import { demNenA1 } from "./tienTrinhGiaoTrinh.js";

/* { hocVien: { doi_tuong, bat_dau_tu } | null, daDoc: Set<ma>, tuDanhGia: { ma: muc } } ; ném lỗi khi
   không đọc được (giao diện hiện trạng thái lỗi, không đoán). */
export async function docGiaoTrinh(cap) {
  const { data: s } = await supabase.auth.getSession();
  const uid = s?.session?.user?.id;
  if (!uid) throw new Error("CHUA_DANG_NHAP");
  const [hv, doc, tdg] = await Promise.all([
    supabase.from("giao_trinh_hoc_vien").select("doi_tuong, bat_dau_tu").eq("user_id", uid).eq("cap", cap).maybeSingle(),
    supabase.from("giao_trinh_doc").select("ma_bai").eq("user_id", uid).eq("cap", cap).limit(3000),
    supabase.from("giao_trinh_tu_danh_gia").select("ma_bai, muc").eq("user_id", uid).eq("cap", cap).limit(500),
  ]);
  const loi = hv.error || doc.error || tdg.error;
  if (loi) throw new Error(loi.message);
  return {
    hocVien: hv.data || null,
    daDoc: new Set((doc.data || []).map((x) => x.ma_bai)),
    tuDanhGia: Object.fromEntries((tdg.data || []).map((x) => [x.ma_bai, x.muc])),
  };
}

/* Điểm AI của phần Viết trong các bài kiểm tra giữa chặng: { exId: tỉ lệ cao nhất }. Bảng luyen_tap_luot không có
   điểm viết tự do nên đọc thẳng phiếu chấm của chính mình (RLS pe_ai_goi_y_doc_cua_minh). Chỉ để gợi ý kỹ năng:
   lỗi thì trả {}, trang vẫn chạy như chưa có điểm. */
export async function docDiemViet(ids) {
  if (!ids.length) return {};
  try {
    const { data: s } = await supabase.auth.getSession();
    const uid = s?.session?.user?.id;
    if (!uid) return {};
    const { data, error } = await supabase.from("pe_ai_goi_y")
      .select("tong:ket_qua->tong, toiDa:ket_qua->tong_toi_da, answers!inner(attempts!inner(exercise_id))")
      .eq("user_id", uid).in("answers.attempts.exercise_id", ids).limit(200);
    if (error) return {};
    const kq = {};
    for (const x of data || []) {
      const id = x.answers?.attempts?.exercise_id, tl = Number(x.tong) / Number(x.toiDa);
      if (id && x.tong != null && Number.isFinite(tl)) kq[id] = Math.max(kq[id] ?? 0, tl);
    }
    return kq;
  } catch { return {}; }
}

/* Bài xếp lớp A2 mở đầu bằng 12 câu nền A1 (27/12): số câu đúng ở LẦN NỘP ĐẦU, để gợi ý ôn A1.
   Không đọc được thì null (không gợi ý), đừng coi là 0. */
export async function docNenA1(exId) {
  try {
    const { data: s } = await supabase.auth.getSession();
    const uid = s?.session?.user?.id;
    if (!uid) return null;
    const { data, error } = await supabase.from("attempts").select("id, answers(question_id, correct)")
      .eq("user_id", uid).eq("exercise_id", exId).not("finished_at", "is", null)
      .order("finished_at", { ascending: true }).order("id").limit(1);
    if (error || !data?.length || !data[0].answers?.length) return null;
    return demNenA1(exId, data[0].answers);
  } catch { return null; }
}

const rpc = async (ten, thamSo) => {
  const { data, error } = await supabase.rpc(ten, thamSo);
  if (error) throw new Error(error.message);
  return data;
};

export async function datDoiTuong(cap, doiTuong) {
  const r = await rpc("gt_dat_doi_tuong", { p_cap: cap, p_doi_tuong: doiTuong });
  if (r?.doi_tuong !== doiTuong) throw new Error("KHONG_LUU_DUOC");
  return r;
}

/* Chỉ lần đầu được ghi: máy chủ trả giá trị đang lưu, có thể khác giá trị vừa gửi. */
export async function datBatDau(cap, batDau) {
  const r = await rpc("gt_dat_bat_dau", { p_cap: cap, p_bat_dau: batDau });
  if (!r?.bat_dau_tu) throw new Error("KHONG_LUU_DUOC");
  return r;
}

export async function danhDauDoc(cap, ma) {
  const r = await rpc("gt_danh_dau_doc", { p_cap: cap, p_ma: ma });
  if (r?.ma_bai !== ma) throw new Error("KHONG_LUU_DUOC");
  return r;
}

export async function luuTuDanhGia(cap, ma, muc) {
  const r = await rpc("gt_luu_tu_danh_gia", { p_cap: cap, p_ma: ma, p_muc: muc });
  if (r?.ma_bai !== ma) throw new Error("KHONG_LUU_DUOC");
  return r;
}
