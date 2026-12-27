import { tr } from "./i18n.jsx";
import { VIP_PLANS } from "./vip.js";

/* Tên bốn gói VIP: một nơi cho trang Bảng giá, trang chủ, hộp thanh toán và lịch sử giao dịch. */
export const TEN_GOI = () => ({
  VIP_7D: tr("Pass Thử Lửa (7 Ngày)", "Pass Découverte (7 jours)", "Trial Pass (7 days)"),
  VIP_30D: tr("VIP Luyện Tập (30 Ngày)", "VIP Entraînement (30 jours)", "VIP Practice (30 days)"),
  VIP_90D: tr("VIP Mùa Thi (90 Ngày)", "VIP Session d'examen (90 jours)", "VIP Exam Season (90 days)"),
  VIP_365D: tr("VIP Cả Năm (365 Ngày)", "VIP Année (365 jours)", "VIP Full Year (365 days)"),
  GT_3N: tr("VIP quà mời bạn (3 Ngày)", "VIP parrainage (3 jours)", "Invite gift VIP (3 days)"),   // không bán, 336
});

/* Tên ngắn cho ô chọn gói: [tên, thời hạn]. */
export const TEN_GOI_NGAN = () => ({
  VIP_7D: [tr("Pass Thử Lửa", "Pass Découverte", "Trial Pass"), tr("7 ngày", "7 jours", "7 days")],
  VIP_30D: [tr("1 Tháng", "1 mois", "1 Month"), tr("30 ngày", "30 jours", "30 days")],
  VIP_90D: [tr("Mùa Thi", "Session d'examen", "Exam Season"), tr("90 ngày", "90 jours", "90 days")],
  VIP_365D: [tr("Cả Năm", "Année", "Full Year"), tr("365 ngày", "365 jours", "365 days")],
});

const tien = (n) => `${new Intl.NumberFormat("vi-VN").format(n)} ₫`;

/* Một dòng giá cho dải mời VIP, cửa sổ hết lượt và FAQ (26/12). Giá lấy từ danh mục, đừng gõ tay ở chỗ dùng. */
export const dongGiaVip = () => {
  const [a, b, c, d] = ["VIP_7D", "VIP_30D", "VIP_90D", "VIP_365D"].map((g) => tien(VIP_PLANS[g].gia));
  return tr(`Chỉ từ ${a} (Pass 7 ngày) · ${b}/tháng · ${c}/3 tháng (VIP Mùa Thi) · ${d}/năm (VIP Cả Năm)`,
    `Dès ${a} (Pass 7 jours) · ${b}/mois · ${c}/3 mois (VIP Session d'examen) · ${d}/an (VIP Année)`,
    `From ${a} (7-day Pass) · ${b}/month · ${c}/3 months (VIP Exam Season) · ${d}/year (VIP Full Year)`);
};
/* « 29k » cho chỗ hẹp như thanh bên. */
export const giaTuGon = () => `${Math.round(VIP_PLANS.VIP_7D.gia / 1000)}k`;
