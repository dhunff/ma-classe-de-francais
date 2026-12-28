/* Đọc câu trả lời của supabase.auth.getSession() (28/12). Hàm thuần, check:khoidong canh.
 *
 * getSession KHÔNG ném lỗi khi mất mạng: nó trả session null KÈM lỗi AuthRetryableFetchError. Nhìn mỗi session null thì
 * người đang rớt mạng bị đăng xuất oan. AuthRefreshDiscardedError là tab khác vừa đổi phiên giữa chừng: cũng chưa biết.
 * Mọi trường hợp null còn lại, thư viện đã tự xoá mã đăng nhập: chắc chắn hết phiên.
 *   "con" còn phiên | "het" chắc chắn hết | "chua_biet" chưa hỏi được */
const CHUA_BIET = ["AuthRetryableFetchError", "AuthRefreshDiscardedError"];
export function ketLuanPhien(tra) {
  if (tra?.data?.session?.user) return "con";
  return !tra?.data || CHUA_BIET.includes(tra.error?.name) ? "chua_biet" : "het";
}
