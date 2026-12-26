/* Bài trả phí — hàm thuần, không import gì, nên `check:exercises` chạy được
 * thẳng bằng node.
 *
 * ══ LỖI ĐÃ SỬA Ở ĐÂY ══
 *
 * Bản cũ:
 *     isPremium = (ex) => !!ex.isPremium && Number(ex.price) > 0;
 *
 * Builder cho phép tick « bài trả phí » rồi để trống ô giá. Khi đó
 * `Number("") === 0`, nên hàm trên trả về FALSE và bài hiện ra **miễn phí** với
 * học sinh — đúng lỗi giáo viên báo: "đặt trả phí mà bên học sinh thấy free".
 *
 * Điều tệ nhất không phải là nó sai, mà là nó sai theo chiều MỞ KHOÁ. Một
 * thiếu sót khi soạn bài (quên gõ giá) biến thành nội dung phát miễn phí, âm
 * thầm, không có gì báo cho ai.
 *
 * Nay cờ `isPremium` MỘT MÌNH quyết định khoá. Giá chỉ dùng để hiển thị và để
 * dựng mã thanh toán. Thiếu giá là lỗi cấu hình — bài vẫn khoá, và giao diện
 * nói rõ là chưa có giá thay vì im lặng mở cửa.
 */

/* Bài này có khoá không. KHÔNG phụ thuộc giá — xem chú thích trên. */
export const isPremium = (ex) => !!ex?.isPremium;

/* Có bán được không: đã đặt giá hợp lệ chưa.
 * Tách khỏi `isPremium` vì hai câu hỏi khác nhau — "có khoá không" và "trả
 * tiền được chưa" — và gộp chúng lại chính là lỗi vừa sửa. */
export const hasPrice = (ex) => Number(ex?.price) > 0;

/* Cấu hình lỗi: đã khoá nhưng chưa có giá. Học sinh không mua được, giáo viên
 * cần biết. Giao diện dùng hàm này để hiện cảnh báo đúng chỗ. */
export const premiumThieuGia = (ex) => isPremium(ex) && !hasPrice(ex);

/* Giá đổi XP của một bài trả phí: ĐỒNG GIÁ bằng một vé mở khoá (26/12, migration 328).
   Phải bằng UNLOCK_LESSON_1 trong tiemQua.js và bảng xp_mon; máy chủ mới là bên trừ XP. */
export const TRAN_XP = { ngay: 60, tuan: 300 };
export const GIA_XP_BAI = 100;
export const giaXp = (ex) => (isPremium(ex) ? GIA_XP_BAI : null);
