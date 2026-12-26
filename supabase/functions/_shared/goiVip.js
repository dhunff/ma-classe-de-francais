/* Bốn gói VIP và hạn mức (26/12/2026, migration 326). JS thuần: trình duyệt, Edge Function và bộ kiểm cùng đọc.
 *
 * Database (bảng vip_goi) mới là nơi quyết định giá lúc nhận tiền; `npm run check:goivip` canh hai bên khớp nhau. */
const TRAN_NGAY = { viet: 15, noi: 10, ky: "ngay" };

export const VIP_PLANS = {
  VIP_7D: { goi: "VIP_7D", maCk: "VIP7N", gia: 29000, giaGoc: 49000, ngay: 7, one_time_trial: true, is_founding_member: false, tran: { viet: 10, noi: 8, ky: "goi" } },
  VIP_30D: { goi: "VIP_30D", maCk: "VIP1TH", gia: 79000, giaGoc: 129000, ngay: 30, one_time_trial: false, is_founding_member: false, tran: TRAN_NGAY },
  VIP_90D: { goi: "VIP_90D", maCk: "VIP3TH", gia: 199000, giaGoc: 387000, ngay: 90, one_time_trial: false, is_founding_member: true, khuyenDung: true, tran: TRAN_NGAY },
  VIP_365D: { goi: "VIP_365D", maCk: "VIP1NAM", gia: 499000, giaGoc: 1290000, ngay: 365, one_time_trial: false, is_founding_member: true, tran: TRAN_NGAY },
};

/* Tài khoản thường: quà tân thủ dùng một lần, rồi hạn mức mỗi tuần (0 giờ thứ Hai, giờ Việt Nam). */
export const FREE = { tanThu: { viet: 3, noi: 3 }, tuan: { viet: 2, noi: 2, thiCaDe: 2 }, phutTinhLuot: 5 };

export const goiTheoMa = (maCk) => Object.values(VIP_PLANS).find((g) => g.maCk === maCk) ?? null;

/* Ngân hàng bỏ dấu, viết hoa, có thể nuốt dấu cách: chỉ giữ chữ và số. Giống `memoSafe` ở src/shared/access.js. */
export const chuanHoaCk = (s) => String(s ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/gi, "d").toUpperCase().replace(/[^A-Z0-9]/g, "");

export const noiDungCk = (hocSinh, maCk) => `LMS ${chuanHoaCk(hocSinh).slice(0, 12)} ${maCk}`;

/* Tìm mã gói trong nội dung chuyển khoản. Ngân hàng hay chèn chữ trước và sau, nên không neo vào cuối chuỗi. */
export function docCkVip(noiDung) {
  const ma = Object.values(VIP_PLANS).map((g) => g.maCk).join("|");
  const m = chuanHoaCk(noiDung).match(new RegExp(`LMS([A-Z0-9]{1,12}?)(${ma})`));
  return m ? { hocSinh: m[1], maCk: m[2] } : null;
}
