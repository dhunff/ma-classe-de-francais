/* Gói VIP phía trình duyệt. Hàm thuần: chỉ đọc danh mục dùng chung với máy chủ (_shared/goiVip.js, 26/12).
 *
 * Bảng `vip_goi` (migration 326) quyết định giá lúc nhận tiền. Chưa đọc được bảng đó (database chưa có 326)
 * thì `VIP` giữ gói 99.000 đ cũ: bán giá mới khi máy chủ còn đòi giá cũ là học sinh trả thiếu tiền.
 * goiVipMay.js nạp bảng lúc mở vỏ app rồi gọi nhanDanhMuc(). */
import { VIP_PLANS, FREE, noiDungCk } from "../../supabase/functions/_shared/goiVip.js";

export { VIP_PLANS, FREE, noiDungCk };

/* Gói 30 ngày: gói các nút « Đăng ký VIP » đang bán. `moi` = máy chủ đã có danh mục bốn gói. */
export const VIP = { ma: VIP_PLANS.VIP_30D.maCk, goi: "VIP_30D", gia: 99000, ngay: 30, moi: false };

export function nhanDanhMuc(dong) {
  for (const d of dong ?? []) {
    const g = VIP_PLANS[d.goi];
    if (g) Object.assign(g, { gia: d.gia, giaGoc: d.gia_goc, dangBan: d.dang_ban });
  }
  if (!dong?.some((d) => d.goi === "VIP_30D")) return;
  VIP.gia = VIP_PLANS.VIP_30D.gia;
  VIP.moi = true;
}

/* Founding Member (327): còn suất không, người đang xem đã là chưa. `daNhan` chỉ giáo viên có, nơi khác là null. */
export const SANG_LAP = { tran: 300, conSuat: true, cuaToi: false, daNhan: null };
export function nhanSangLap(d) {
  Object.assign(SANG_LAP, { conSuat: d?.con_suat ?? true, cuaToi: !!d?.sang_lap, daNhan: d?.da_nhan ?? null });
}

export const vipConHan = (vipDen) => !!vipDen && new Date(vipDen).getTime() > Date.now();

/* Hạn mức hiện ở bảng giá (BangGiaVip): quà tân thủ, hạn mức tuần của tài khoản thường, trần ngày của VIP.
 * Máy chủ mới là bên chặn thật; check:goivip và check:momo canh các số này khớp SQL và Edge Function.
 * `leon`, `chung` = hỏi Léon của tài khoản thường và trần chung cho các việc AI còn lại của VIP. */
export const HAN_MUC = { tanThu: FREE.tanThu, tuan: FREE.tuan, vip: VIP_PLANS.VIP_30D.tran, leon: 10, chung: 100 };

/* Đối tượng « bài » giả để đưa vào PaymentModal — không phải bài tập thật. Mặc định là gói 30 ngày.
 * Mặc định mở bảng giá trước; `thangTra` vào thẳng bước thanh toán (gia hạn, hoặc vừa đọc quyền lợi xong).
 * `don` = kết quả taoDonVip() (mã ưu đãi đã áp): giá lấy ở đó. */
export const goiVip = (tieuDe, thangTra = false, goi = "VIP_30D", don = null) => ({
  id: VIP_PLANS[goi].maCk, goi, code: don?.code ?? null,
  price: don?.final_amount ?? (goi === "VIP_30D" ? VIP.gia : VIP_PLANS[goi].gia), title: tieuDe, laVip: true, thangTra });
