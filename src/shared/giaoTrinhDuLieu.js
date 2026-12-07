/* Đọc, ghi tiến độ Giáo trình (migration 267). Luật nằm ở tienTrinhGiaoTrinh.js, file này chỉ nói chuyện
 * với máy chủ. Mọi hàm ghi đối chiếu dòng máy chủ TRẢ VỀ trước khi báo xong (bài học 091: một lệnh ghi
 * « không lỗi » chưa chứng minh đã lưu). */
import { supabase } from "../storageShim.js";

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
