import { VIP_PLANS } from "./vip.js";
import { congTuDuong, vaoDuoc } from "./authRole.js";
import { docMaSach, duongSach } from "./sachGiaoTrinh.js";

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

/* Địa chỉ có thể rơi mất dọc đường (xác nhận email, đăng nhập Google, Facebook), nên mã còn nằm trên máy một ngày.
 * Chỉ để MỞ hộp hỏi, không bao giờ tự vào lớp. */
const KHOA_LOP = "mcf-lop-cho", HAN_LOP = 864e5;
export function nhoMaLop(ma) { try { localStorage.setItem(KHOA_LOP, JSON.stringify({ ma, luc: Date.now() })); } catch { /* máy chặn lưu: còn địa chỉ */ } }
export function maLopCho() { try { const x = JSON.parse(localStorage.getItem(KHOA_LOP)); return x && Date.now() - x.luc < HAN_LOP ? maLopTuDiaChi(`?join=${x.ma}`) : null; } catch { return null; } }
export function quenMaLop() { try { localStorage.removeItem(KHOA_LOP); } catch { /* như trên */ } }
export const veLopCho = () => { const ma = maLopCho(); return ma ? `/etudiant/devoirs?join=${ma}` : null; };

export const goiTuDiaChi = (search) => {
  const g = new URLSearchParams(search || "").get("plan");
  return Object.hasOwn(VIP_PLANS, g ?? "") ? g : null;
};

export const duongDangNhap = (goi) => `/login?redirect=/bang-gia&plan=${goi}`;

/* Trang đang mở lúc hết phiên (RequireRole ghi vào state.from, 28/12). Vai mới đăng nhập không vào được cổng đó thì bỏ. */
export const veTrangDangMo = (from, vai) => (typeof from === "string" && vaoDuoc(vai, congTuDuong(from)) ? from : null);

/* null = không có nơi về riêng, vào trang chủ của vai như cũ. */
export function veSauDangNhap(search) {
  const ve = new URLSearchParams(search || "").get("redirect");
  /* Mã trong sách in (02/01/2027): chỉ nhận mã đọc được, dựng lại đường dẫn chứ không dùng chữ trên địa chỉ. */
  const sach = ve?.startsWith("/s/") ? docMaSach(ve.slice(3)) : null;
  if (sach) return duongSach(sach.ma);
  if (!DUOC_VE.includes(ve)) return null;
  if (ve === "/etudiant/devoirs") {
    const ma = maLopTuDiaChi(search);
    return ma ? `${ve}?join=${ma}` : null;
  }
  const goi = goiTuDiaChi(search);
  return goi ? `${ve}?plan=${goi}` : ve;
}
