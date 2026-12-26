import { tr } from "./i18n.jsx";

/* Mã ưu đãi của thầy cô mà học viên đang học (26/12, kênh giáo viên). KenhLop.js nạp một lần mỗi phiên; ở đây chỉ giữ
 * và soạn câu gợi ý, không chạm mạng, để loiTranVip.js dùng được cả trong bộ kiểm.
 * KHÔNG viết « không giới hạn lượt AI »: VIP vẫn có trần mỗi ngày. */
let ma = null;
export const datMaThayCo = (m) => { ma = m?.code ? m : null; };
export const maThayCo = () => ma;
export const uuDaiMa = (m) => [
  m.discount_percent > 0 && tr(`giảm ${m.discount_percent}%`, `-${m.discount_percent} %`, `${m.discount_percent}% off`),
  m.bonus_days > 0 && tr(`tặng ${m.bonus_days} ngày`, `+${m.bonus_days} jours`, `+${m.bonus_days} days`),
].filter(Boolean).join(", ");
export const goiYMaThayCo = () => (ma
  ? tr(`Bạn đang học với ${ma.teacher}: dùng mã lớp ${ma.code} khi nâng cấp VIP (${uuDaiMa(ma)}) để có thêm lượt AI chấm mỗi ngày.`,
      `Vous étudiez avec ${ma.teacher} : le code de classe ${ma.code} s'applique à l'offre VIP (${uuDaiMa(ma)}), avec plus de corrections IA chaque jour.`,
      `You study with ${ma.teacher}: use class code ${ma.code} when going VIP (${uuDaiMa(ma)}) for more AI reviews every day.`)
  : "");
