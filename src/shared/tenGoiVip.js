import { tr } from "./i18n.jsx";

/* Tên bốn gói VIP: một nơi cho trang Bảng giá, trang chủ, hộp thanh toán và lịch sử giao dịch. */
export const TEN_GOI = () => ({
  VIP_7D: tr("Pass Thử Lửa (7 Ngày)", "Pass Découverte (7 jours)", "Trial Pass (7 days)"),
  VIP_30D: tr("VIP Luyện Tập (30 Ngày)", "VIP Entraînement (30 jours)", "VIP Practice (30 days)"),
  VIP_90D: tr("VIP Mùa Thi (90 Ngày)", "VIP Session d'examen (90 jours)", "VIP Exam Season (90 days)"),
  VIP_365D: tr("VIP Cả Năm (365 Ngày)", "VIP Année (365 jours)", "VIP Full Year (365 days)"),
});

/* Tên ngắn cho ô chọn gói: [tên, thời hạn]. */
export const TEN_GOI_NGAN = () => ({
  VIP_7D: [tr("Pass Thử Lửa", "Pass Découverte", "Trial Pass"), tr("7 ngày", "7 jours", "7 days")],
  VIP_30D: [tr("1 Tháng", "1 mois", "1 Month"), tr("30 ngày", "30 jours", "30 days")],
  VIP_90D: [tr("Mùa Thi", "Session d'examen", "Exam Season"), tr("90 ngày", "90 jours", "90 days")],
  VIP_365D: [tr("Cả Năm", "Année", "Full Year"), tr("365 ngày", "365 jours", "365 days")],
});
