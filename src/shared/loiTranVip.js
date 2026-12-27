import { tr } from "./i18n.jsx";

/* Lời báo hết lượt AI. `d` là phản hồi 429 của Edge Function (26/12: nguon, loai, han_muc, xem _shared/hanMucAi.ts).
 * Không có `nguon` = hàm dùng trần chung 100 lượt / ngày (Léon, phát âm, bài mẫu) hoặc hàm chưa deploy bản mới. */
export const loiTranVip = (d) => {
  const n = d?.han_muc, viet = d?.loai === "viet";
  if (d?.nguon === "goi_7n") return viet
    ? tr(`Bạn đã dùng hết ${n} lượt AI chấm bài Viết của gói VIP đang dùng.`, `Vous avez utilisé les ${n} corrections IA de l'écrit de votre offre VIP en cours.`, `You've used all ${n} AI writing reviews of your current VIP plan.`)
    : tr(`Bạn đã dùng hết ${n} buổi Nói với AI của gói VIP đang dùng.`, `Vous avez utilisé les ${n} séances d'oral IA de votre offre VIP en cours.`, `You've used all ${n} AI speaking sessions of your current VIP plan.`);
  if (d?.nguon === "ngay") return viet
    ? tr(`Bạn đã dùng hết ${n} lượt AI chấm bài Viết hôm nay. Lượt mới mở lúc 0 giờ.`, `Vous avez utilisé vos ${n} corrections IA de l'écrit du jour. Nouvelles à minuit.`, `You've used today's ${n} AI writing reviews. New ones unlock at midnight.`)
    : tr(`Bạn đã dùng hết ${n} buổi Nói với AI hôm nay. Buổi mới mở lúc 0 giờ.`, `Vous avez utilisé vos ${n} séances d'oral IA du jour. Nouvelles à minuit.`, `You've used today's ${n} AI speaking sessions. New ones unlock at midnight.`);
  return tr(
    "Bạn đã dùng hết 100 lượt AI hôm nay (trần chung của gói VIP). Lượt mới mở lúc 0 giờ.",
    "Vous avez utilisé vos 100 requêtes IA du jour (plafond de l'offre VIP). Nouvelles requêtes à minuit.",
    "You've used today's 100 AI requests (VIP daily cap). New requests unlock at midnight.");
};

/* Tài khoản thường hết lượt trong tuần (HET_LUOT). */
export const loiHetTuan = (d, viet = d?.loai === "viet") => {
  const n = d?.han_muc ?? 2;
  return viet
    ? tr(`Bạn đã dùng hết ${n} lượt AI chấm bài Viết miễn phí của tuần này. Lượt mới mở lúc 0 giờ thứ Hai.`, `Vous avez utilisé vos ${n} corrections IA gratuites de la semaine. Nouvelles lundi à minuit.`, `You've used this week's ${n} free AI writing reviews. New ones unlock on Monday at midnight.`)
    : tr(`Bạn đã dùng hết ${n} buổi Nói với AI miễn phí của tuần này. Buổi mới mở lúc 0 giờ thứ Hai.`, `Vous avez utilisé vos ${n} séances d'oral IA gratuites de la semaine. Nouvelles lundi à minuit.`, `You've used this week's ${n} free AI speaking sessions. New ones unlock on Monday at midnight.`);
};
