/* Luật chọn của câu ghép cặp (« apparier »), hàm THUẦN (23/12, chủ dự án: « bài này không được trùng đáp án »).
 *
 * Mỗi phương án chỉ dùng cho MỘT mục. Bấm phương án đang nằm ở mục khác thì nó CHUYỂN sang mục mới, mục cũ
 * trống lại; không khoá nút, vì khoá thì muốn đổi hai mục cho nhau phải bỏ chọn trước.
 * Ít phương án hơn số mục thì buộc phải dùng lại, nên luật tự tắt (nếu không là ngõ cụt).
 * Không đặt trong questions.js: tệp đó phải giống hệt bản của Edge Function (check:parity). */
export const ghepMotLan = (q) => (q.choix || []).length >= (q.items || []).length;

export function chonGhep(q, value, mucId, paId) {
  const moi = { ...(value || {}) };
  if (moi[mucId] === paId) { moi[mucId] = undefined; return moi; }
  if (ghepMotLan(q)) for (const k of Object.keys(moi)) if (moi[k] === paId) moi[k] = undefined;
  moi[mucId] = paId;
  return moi;
}

/* Đáp án của giáo viên có hai mục chung một phương án: học sinh không thể làm đúng hết, Builder không cho lưu. */
export const dapAnTrung = (q) => {
  if (!ghepMotLan(q)) return false;
  const ds = (q.items || []).map((it) => q.answers?.[it.id]).filter(Boolean);
  return new Set(ds).size < ds.length;
};
