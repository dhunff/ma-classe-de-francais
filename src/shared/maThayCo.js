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

/* Link giới thiệu /bang-gia?ma=CODE (27/12): mã nằm trên máy người bấm 30 ngày, hộp thanh toán tự điền. Máy chủ mới là
 * nơi quyết mã có dùng được không; mã hỏng thì hộp thanh toán quên nó đi. */
const KHOA_GT = "mcf-ma-gioi-thieu", HAN_GT = 30 * 864e5;
export const linkGioiThieu = (code) => `${typeof window !== "undefined" ? window.location.origin : "https://www.fracile.vn"}/bang-gia?ma=${code}`;
export const maGioiThieuTuDiaChi = (search) => { const m = (new URLSearchParams(search || "").get("ma") ?? "").trim().toUpperCase(); return /^[A-Z0-9]{3,20}$/.test(m) ? m : null; };
export function nhoMaGioiThieu(code) { try { localStorage.setItem(KHOA_GT, JSON.stringify({ ma: code, luc: Date.now() })); } catch { /* máy chặn lưu: bỏ qua */ } }
export function maGioiThieu() { try { const x = JSON.parse(localStorage.getItem(KHOA_GT)); return x && Date.now() - x.luc < HAN_GT ? maGioiThieuTuDiaChi(`?ma=${x.ma}`) : null; } catch { return null; } }
export function quenMaGioiThieu() { try { localStorage.removeItem(KHOA_GT); } catch { /* như trên */ } }
