/* Vòng viết lại bắt buộc (07/12, Phần D chặng 5; migration 258; docs/phan-tich-C-nguyen-tac.md L8).
 *
 * Luật THẬT ở máy chủ: trigger trên attempts ghi lượt bài viết là 'cho_viet_lai', trigger trên pe_ai_goi_y
 * chuyển thành 'xong' khi mọi câu tự luận đã có phiếu bản sửa (lan_thu ≥ 2). Hai hàm dưới chỉ để màn hình
 * nói đúng điều máy chủ sẽ làm; check:vietlai so luật này với _bai_can_viet_lai trong 258.
 *
 * Bài phải viết lại: kỹ năng Viết DELF (kyNang « A1-PE-… » đến « C2-PE-… »), không ghi âm, 1 hoặc 2 câu
 * tự luận. Bài từ 3 câu tự luận không áp (viết lại vượt hạn mức AI 6 lượt/ngày). */
export const KY_NANG_VIET = /^[ABC][12]-PE-/;
export const SO_CAU_MO_TOI_DA = 2;

export function canVietLai(ex) {
  if (!ex || ex.ghiAm === true) return false;
  if (!KY_NANG_VIET.test(String(ex.kyNang ?? ""))) return false;
  const soMo = (ex.questions ?? []).filter((q) => q.type === "open").length;
  return soMo >= 1 && soMo <= SO_CAU_MO_TOI_DA;
}

/* lanThu: { [qId]: số | null } do phiếu của LƯỢT NÀY báo về.
 *   "xong"         mọi câu tự luận có phiếu bản sửa (lan ≥ 2);
 *   "cho_viet_lai" mọi câu đã chấm, còn câu chỉ có bản đầu;
 *   "khong_ro"     có câu không đọc được số bản (database chưa có 258): màn hình cư xử như trước 258;
 *   null           còn câu chưa chấm xong. */
export function trangThaiVietLai(ex, lanThu) {
  const mo = (ex?.questions ?? []).filter((q) => q.type === "open").map((q) => q.id);
  if (!mo.length) return null;
  const ds = mo.map((id) => lanThu?.[id]);
  if (ds.some((x) => x === undefined)) return null;
  if (ds.some((x) => x === null)) return "khong_ro";
  return ds.every((x) => x >= 2) ? "xong" : "cho_viet_lai";
}
