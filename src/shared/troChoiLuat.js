/* Luật tính điểm và phần sinh đề của bảy trò chơi nhanh (23/12), tách khỏi TroChoiNhanh.jsx để
 * `npm run check:trochoi` chạy được ngoài trình duyệt. Hàm thuần: đổi một công thức hay thứ tự gọi
 * ngauNhien() ở đây là kỷ lục cũ và trận Thách đấu đang chờ hết so được với nhau. */
import { ngauNhien } from "./ngauNhien.js";
import { tron } from "./troChoiNhanh.js";

/* Đúng 5 câu liền thì nhân thêm một lần điểm (Le hay La, Phán nhanh). */
export const nhanChuoi = (chuoi) => 1 + Math.floor(chuoi / 5);
/* Le hay La: cứ lá thứ 7 là thư hoả tốc, gấp đôi điểm. */
export const laHoaToc = (i) => (i + 1) % 7 === 0;
export const diemGioiTinh = (chuoi, i) => 10 * nhanChuoi(chuoi) * (laHoaToc(i) ? 2 : 1);
export const diemPhan = (chuoi) => 10 * nhanChuoi(chuoi);
export const diemMuaChu = (y, kieu) => 10 + Math.round(y / 4) + (kieu === "go" ? 10 : 0);
export const diemXepCau = (soTu, muc) => 20 + soTu * 5 + (muc === "kho" ? 10 : 0);
export const diemGhepBang = (khop, n, phatLai) => Math.max(0, khop * 50 + (khop === n ? 100 : 0) - (phatLai ? 30 : 0));
export const diemKhoanh = (ms) => 30 + Math.max(0, Math.round(30 - ms / 200));
export const DIEM_THAY = 40;
export const diemMatThu = (tiLe) => Math.round(tiLe * 100);
export const thuongPin = (pin) => pin * 20;
export const diemSanKhau = (ds, muc, soNhac) => Math.max(0, Math.round(ds.reduce((a, b) => a + b, 0) * 100 * (muc === "kho" ? 1.5 : muc === "de" ? 1 : 1.2)) - soNhac * 15);

/* Chuyến tàu: các toa của câu thứ i, mức Vừa / Khó thêm một toa lạ (k = -1) lấy từ câu khác. */
export function chiaToa(ds, i, muc) {
  const cau = ds[i % ds.length];
  const ra = cau.tu.map((w, k) => ({ w, k }));
  if (muc !== "de" && ds.length > 1) {
    const khac = ds[(i + 7) % ds.length].tu.filter((w) => !cau.tu.includes(w) && w.length > 2);
    if (khac.length) ra.push({ w: khac[Math.floor(ngauNhien() * khac.length)], k: -1 });
  }
  return tron(ra);
}
/* Toà soạn: chữ đúng + hai chữ sửa của bản thảo khác, dài gần bằng nhau. */
export function phuongAnSua(ds, cau) {
  const khac = [...new Set(ds.filter((c) => c !== cau).map((c) => c.sua).filter((w) => w && w !== cau.sua && w !== cau.tu[cau.vt]))]
    .sort((a, b) => Math.abs(a.length - cau.sua.length) - Math.abs(b.length - cau.sua.length) + (ngauNhien() - 0.5) * 4);
  return tron([cau.sua, ...khac.slice(0, 2)]);
}

/* ─── Đợt 2 (23/12): sửa gameplay bốn trò. ─── */
/* Le hay La: lá sai quay lại một lần sau `CACH_LAP` lá. `chen` = { vị trí: từ }, ván Thách đấu luôn rỗng nên đề y như cũ. */
export const CACH_LAP = 6;
export const laThu = (ds, i, chen) => chen[i] ?? ds[(i - Object.keys(chen).filter((k) => Number(k) < i).length) % ds.length];

/* Đuôi danh từ báo giống. CHỈ đuôi gần như chắc chắn; -on, -eur, -in… bỏ vì đoán hay sai.
   Từ ngược quy tắc mà không có trong danh sách ngoại lệ thì trả null: thà không nói còn hơn nói sai. */
const DUOI = [
  ["tion", "la", "bastion"], ["sion", "la", ""], ["ette", "la", "squelette"], ["elle", "la", "violoncelle vermicelle polichinelle"], ["esse", "la", ""],
  ["ence", "la", "silence"], ["ance", "la", ""], ["ture", "la", ""], ["ade", "la", "stade grade jade camarade nomade malade"], ["ée", "la", "musée lycée trophée mausolée scarabée camée"],
  ["té", "la", "côté comité comté traité pâté député karaté décolleté velouté"], ["age", "le", "plage page cage nage rage image"], ["ment", "le", "jument"],
  ["isme", "le", ""], ["eau", "le", "peau eau"], ["oir", "le", ""], ["ier", "le", ""], ["et", "le", ""],
].map(([d, m, n]) => [d, m, n.split(" ").filter(Boolean)]);
/* Cụm « la carte de crédit », « la santé publique »: xét chữ đứng đầu, trừ khi đó là tính từ (« la nouvelle maison »). */
const TINH_TU_DAU = new Set(["nouveau", "nouvelle", "beau", "belle", "premier", "dernier"]);
export function quyTacDuoi(tu, mao) {
  const [dau, noi] = String(tu).toLowerCase().split(/\s+/);
  if (!dau || /[-'’(]/.test(dau) || (noi && TINH_TU_DAU.has(dau))) return null;
  const q = DUOI.find(([d]) => dau.endsWith(d) && dau.length > d.length);
  if (!q) return null;
  const [duoi, giong, ngoai] = q, laNgoai = ngoai.includes(dau);
  return laNgoai === (giong !== mao) ? { duoi, giong, ngoaiLe: laNgoai ? dau : null } : null;
}

/* Radio Léon: chia kho thành từng cuộn `k` thẻ, trong một cuộn không có hai thẻ trùng câu chữ. Kho không trùng thì ra đúng
   các lát liền nhau như cũ. Cuộn thừa để thay khi file nghe hỏng. */
export function chiaCuon(kho, k) {
  const gon = (c) => String(c.cau).toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
  const con = [...kho], ra = [];
  for (;;) {
    const cuon = [], co = new Set();
    for (let j = 0; j < con.length && cuon.length < k;) { if (co.has(gon(con[j]))) j++; else { co.add(gon(con[j])); cuon.push(con.splice(j, 1)[0]); } }
    if (cuon.length < k) return ra;
    ra.push(cuon);
  }
}

/* Chuyến tàu: toa ở vị trí k có đứng sai chỗ không (so theo chữ, hai toa cùng chữ đổi chỗ nhau vẫn đúng). */
export const toaSai = (toa, tu, k) => toa[k] !== tu[k];
export const tauDung = (toa, tu) => toa.length === tu.length && toa.every((w, k) => w === tu[k]);

/* Mưa chữ: làn cho giọt mới. Mọi giọt rơi cùng tốc độ, nên lúc sinh ra không chạm nhau là không bao giờ chạm nhau.
   giot: [{ trai, phai, tren }] (px) các giọt đang rơi; trả null = chưa có chỗ, đợi khung hình sau. */
export const soLan = (rong) => (rong < 560 ? 3 : 5);
export const viTriNgang = (lan, L, rong, W) => Math.max(8, Math.min(W - rong - 8, ((lan + 0.5) / L) * W - rong / 2));
export function chonLan({ L, W, rong, day, truoc, giot }) {
  const trong = [];
  for (let l = 0; l < L; l++) {
    const x = viTriNgang(l, L, rong, W);
    if (l !== truoc && !giot.some((g) => g.tren < day + 6 && g.trai < x + rong + 6 && x < g.phai + 6)) trong.push(l);
  }
  return trong.length ? trong[Math.floor(ngauNhien() * trong.length)] : null;
}
