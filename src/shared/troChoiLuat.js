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
