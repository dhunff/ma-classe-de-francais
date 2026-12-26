import { supabase } from "../storageShim.js";
import { nhanDanhMuc, nhanSangLap } from "./vip.js";
import { tr } from "./i18n.jsx";

/* Nối danh mục gói VIP với máy chủ (26/12, migration 326): giá, mã ưu đãi, đơn chờ, hạn mức của tôi. */
/* Giá đọc theo NGƯỜI đang xem (327): Founding Member trả giá đã giữ. Đổi tài khoản thì hỏi lại. */
let dangTai = null, cuaAi = null;
if (typeof window !== "undefined") window.addEventListener("fracile:vip-doi", () => { dangTai = null; });
async function hoiDanhMuc(ai) {
  const { data, error } = await supabase.rpc("gia_vip_cua_toi");
  let dong = data?.goi;
  if (error) {
    if (error.code !== "PGRST202") throw error;
    const cu = await supabase.from("vip_goi").select("goi, gia, gia_goc, dang_ban");   // database chưa có 327
    if (cu.error) throw cu.error;
    dong = cu.data;
  }
  if (cuaAi !== ai) return false;   // vừa đổi tài khoản giữa chừng
  nhanDanhMuc(dong);
  nhanSangLap(data);
  return !!dong?.length;
}
export async function taiDanhMucGoi() {
  const ai = await supabase.auth.getSession().then(({ data }) => data?.session?.user?.id ?? "", () => "");
  if (cuaAi !== ai) { cuaAi = ai; dangTai = null; }
  /* Hỏng thì giữ giá đang có, lần sau hỏi lại. */
  dangTai ??= hoiDanhMuc(ai).catch(() => { dangTai = null; return false; });
  return dangTai;
}

const LOI = () => ({
  KHONG_CO_GOI: tr("Gói này hiện chưa mở bán.", "Cette offre n'est pas disponible.", "This plan isn't available."),
  GOI_DA_DUNG: tr("Gói 7 ngày chỉ mua được một lần. Hãy chọn gói 30 ngày trở lên.", "L'offre 7 jours ne s'achète qu'une fois. Choisissez 30 jours ou plus.", "The 7-day plan can only be bought once. Pick 30 days or more."),
  MA_KHONG_DUNG: tr("Mã ưu đãi không đúng.", "Code promo invalide.", "That promo code isn't valid."),
  MA_HET_HAN: tr("Mã ưu đãi đã hết hạn.", "Ce code promo a expiré.", "That promo code has expired."),
  MA_HET_LUOT: tr("Mã ưu đãi đã hết lượt dùng.", "Ce code promo est épuisé.", "That promo code has been fully used."),
  MA_KHONG_AP_DUNG: tr("Mã này không áp dụng cho gói bạn chọn.", "Ce code ne s'applique pas à cette offre.", "That code doesn't apply to this plan."),
  MA_DA_DUNG: tr("Bạn đã dùng mã này rồi.", "Vous avez déjà utilisé ce code.", "You've already used that code."),
  QUA_NHIEU_DON: tr("Bạn đã tạo nhiều đơn trong một giờ qua. Đợi một lúc rồi thử lại.", "Trop de commandes en une heure. Réessayez plus tard.", "Too many orders in the last hour. Try again later."),
  CHUA_DANG_NHAP: tr("Bạn cần đăng nhập lại rồi thử lại.", "Reconnectez-vous puis réessayez.", "Please sign in again and retry."),
});
export const loiGoiVip = (ma) => LOI()[ma] ?? null;

async function goi(ham, thamSo) {
  const { data, error } = await supabase.rpc(ham, thamSo);
  if (!error && data?.ok) return data;
  return { ok: false, ma: data?.ma ?? error?.code ?? "MANG",
    thongBao: loiGoiVip(data?.ma) ?? tr("Chưa kiểm được với máy chủ. Thử lại sau giây lát.", "Vérification impossible. Réessayez dans un instant.", "Couldn't check with the server. Try again shortly.") };
}

/* Xem trước giá sau mã ưu đãi, không ghi gì: { ok, final_amount, total_days, discount, bonus_days, ma_ck, … }. */
export const kiemMaUuDai = (code, plan) => goi("validate_promo_code", { code, plan_code: plan });
/* Ghi đơn chờ để webhook nhận đúng số tiền đã giảm. BẮT BUỘC gọi trước khi hiện mã VietQR có mã ưu đãi. */
export const taoDonVip = (plan, code = null) => goi("tao_don_vip", { p_goi: plan, p_code: code || null });
/* { goi, vip, vip_den, viet, noi, thi_ca_de }; null = không đọc được. */
export async function docHanMuc() {
  const { data, error } = await supabase.rpc("han_muc_cua_toi");
  return error ? null : data;
}
