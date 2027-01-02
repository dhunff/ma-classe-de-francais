/* Gói VIP phía trình duyệt. Hàm thuần: chỉ đọc danh mục dùng chung với máy chủ (_shared/goiVip.js, 26/12).
 *
 * Bảng `vip_goi` (326) và giá đã giữ của Founding Member (327) quyết định giá lúc nhận tiền. Số trong danh mục chỉ để
 * hiện ngay lúc mở; goiVipMay.js nạp giá thật rồi gọi nhanDanhMuc(). check:goivip canh hai bên khớp nhau. */
import { VIP_PLANS, FREE, noiDungCk } from "../../supabase/functions/_shared/goiVip.js";

export { VIP_PLANS, FREE, noiDungCk };

/* Gói 30 ngày: giá « mỗi tháng » in trên các nút và dải giới thiệu. */
export const VIP = { ma: VIP_PLANS.VIP_30D.maCk, goi: "VIP_30D", gia: VIP_PLANS.VIP_30D.gia, ngay: 30 };
/* Gói chọn sẵn khi mở hộp thanh toán mà không chỉ định gói (chủ dự án, 26/12). */
export const GOI_MAC_DINH = "VIP_90D";

export function nhanDanhMuc(dong) {
  for (const d of dong ?? []) {
    const g = VIP_PLANS[d.goi];
    if (g) Object.assign(g, { gia: d.gia, giaGoc: d.gia_goc, dangBan: d.dang_ban });
  }
  VIP.gia = VIP_PLANS.VIP_30D.gia;
}

/* Founding Member (327; 100 suất từ 396): còn suất không, người đang xem đã là chưa. `daNhan` chỉ giáo viên có, nơi khác là null. */
export const SANG_LAP = { tran: 100, conSuat: true, cuaToi: false, daNhan: null };
export function nhanSangLap(d) {
  Object.assign(SANG_LAP, { conSuat: d?.con_suat ?? true, cuaToi: !!d?.sang_lap, daNhan: d?.da_nhan ?? null });
}

export const vipConHan = (vipDen) => !!vipDen && new Date(vipDen).getTime() > Date.now();

/* Hạn mức hiện ở bảng giá (BangGiaVip): quà tân thủ, hạn mức tuần của tài khoản thường, trần ngày của VIP.
 * Máy chủ mới là bên chặn thật; check:goivip và check:momo canh các số này khớp SQL và Edge Function.
 * `leon`, `chung` = hỏi Léon của tài khoản thường và trần chung cho các việc AI còn lại của VIP. */
export const HAN_MUC = { tanThu: FREE.tanThu, tuan: FREE.tuan, vip: VIP_PLANS.VIP_30D.tran, leon: 10, chung: 100 };

/* Đối tượng « bài » giả để đưa vào PaymentModal — không phải bài tập thật. Mặc định vào thẳng bước thanh toán, gói 90
 * ngày chọn sẵn; `thangTra` = false thì mở bảng so quyền lợi trước (nút « Xem bảng giá », « So sánh »).
 * `don` = kết quả taoDonVip() (mã ưu đãi đã áp): giá lấy ở đó. */
export const goiVip = (tieuDe, thangTra = true, goi = GOI_MAC_DINH, don = null) => ({
  id: VIP_PLANS[goi].maCk, goi, code: don?.code ?? null,
  price: don?.final_amount ?? VIP_PLANS[goi].gia, title: tieuDe, laVip: true, thangTra });
