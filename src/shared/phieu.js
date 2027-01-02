/* Đề hoặc bài mẫu viết liền « Nom : TRAN • Prénom : Mai • Âge : 28 ans » là một PHIẾU, không phải danh sách ý
 * (02/01/2027, chủ dự án: « bullet point chỉ dùng để liệt ý »). Tách thành các dòng nhãn và nội dung để dựng thẻ;
 * không đủ ba mục, hoặc có mục không theo khuôn « nhãn : nội dung », thì trả null và chữ hiện như cũ. */
export function tachPhieu(chu) {
  const ds = String(chu ?? "").split(/\s+•\s+/).map((s) => /^([^:•\n]{1,40}?)\s*:\s*(\S[^]*)$/.exec(s.trim()));
  return ds.length >= 3 && ds.every(Boolean) ? ds.map((m) => [m[1], m[2]]) : null;
}
