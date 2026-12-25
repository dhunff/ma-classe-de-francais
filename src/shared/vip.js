/* Gói VIP 1 tháng (06/10, migration 118). Hàm thuần, không import gì.
 *
 * Mã, giá, số ngày PHẢI khớp hằng số trong supabase/functions/sepay-webhook.
 * Lệch giá thì học sinh chuyển đúng số trên màn hình mà webhook báo thiếu tiền.
 *
 * Nội dung chuyển khoản dùng lại paymentMemo(student, id) của bài lẻ: id gói
 * là đúng mã VIP1TH nên 6 ký tự cuối chính là mã — webhook nhận ra ở đó. */
export const VIP = { ma: "VIP1TH", gia: 99000, ngay: 30 };

export const vipConHan = (vipDen) => !!vipDen && new Date(vipDen).getTime() > Date.now();

/* Hạn mức hiện ở bảng giá (BangGiaVip): tài khoản thường, và trần AI chung của VIP. Máy chủ mới là bên
 * chặn thật; check:momo canh các số này khớp Edge Function và migration bat_dau_thi. */
export const HAN_MUC = { thiCaDe: 2, viet: 3, noi: 6, leon: 10, vip: 100 };

/* Đối tượng « bài » giả để đưa vào PaymentModal — không phải bài tập thật.
 * Mặc định mở bảng giá trước; `thangTra` vào thẳng bước thanh toán (gia hạn, hoặc vừa đọc quyền lợi xong). */
export const goiVip = (tieuDe, thangTra = false) => ({ id: VIP.ma, price: VIP.gia, title: tieuDe, laVip: true, thangTra });
