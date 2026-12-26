import { VIP_PLANS } from "./vip.js";

/* Đường đi và về của nút mua gói VIP ở trang công khai (26/12). Hàm thuần.
 *
 * Khách bấm mua → /login?redirect=/bang-gia&plan=<gói> → đăng nhập xong → /bang-gia?plan=<gói> → hộp thanh toán tự mở.
 * `redirect` do địa chỉ mang vào nên ai cũng sửa được: chỉ nhận đúng các đường trong danh sách này, không thì một
 * liên kết giả đưa được người vừa đăng nhập sang trang khác. */
const DUOC_VE = ["/bang-gia", "/etudiant/devoirs"];

/* Link mời vào lớp (26/12): /etudiant/devoirs?join=B2COAN. Khách bấm thì đi qua đăng nhập, mã đi theo. */
export const maLopTuDiaChi = (search) => {
  const m = (new URLSearchParams(search || "").get("join") ?? "").trim().toUpperCase();
  return /^[A-Z0-9]{6}$/.test(m) ? m : null;
};
export const dangNhapRoiVaoLop = ({ pathname, search }) => {
  const ma = pathname === "/etudiant/devoirs" ? maLopTuDiaChi(search) : null;
  return ma ? `/login?redirect=/etudiant/devoirs&join=${ma}` : null;
};

export const goiTuDiaChi = (search) => {
  const g = new URLSearchParams(search || "").get("plan");
  return Object.hasOwn(VIP_PLANS, g ?? "") ? g : null;
};

export const duongDangNhap = (goi) => `/login?redirect=/bang-gia&plan=${goi}`;

/* null = không có nơi về riêng, vào trang chủ của vai như cũ. */
export function veSauDangNhap(search) {
  const ve = new URLSearchParams(search || "").get("redirect");
  if (!DUOC_VE.includes(ve)) return null;
  if (ve === "/etudiant/devoirs") {
    const ma = maLopTuDiaChi(search);
    return ma ? `${ve}?join=${ma}` : null;
  }
  const goi = goiTuDiaChi(search);
  return goi ? `${ve}?plan=${goi}` : ve;
}
