import { CHU_DE_GT, capCoGiaoTrinh, mucCuaMaBai } from "../content/giaoTrinh/mucLucGT.js";

/* Cổng quét mã của sách in (02/01/2027, chủ dự án). Mã QR trong sách chỉ chứa https://www.fracile.vn/s/<mã>.
 * <mã> là mã có sẵn của giáo trình: bài « a1-cd1-giao-tiep », chủ đề « a1-cd1 », Phần 0 « a1-p0 », kiểm tra giữa
 * chặng « a1-c1-kiem-tra ». SÁCH ĐÃ IN THÌ KHÔNG SỬA ĐƯỢC: đổi, bỏ một mã hay đường /s/ là hỏng mã trong tay học sinh.
 *
 * Quét mã nào thì CHỦ ĐỀ chứa bài đó mở ra trên máy này, vì người cầm sách học theo trang sách. Bài kiểm tra cuối
 * chủ đề vẫn theo thứ tự; kiểm tra giữa chặng chỉ mở khi quét đúng mã của nó. Chỉ gỡ ổ khoá thứ tự trên màn hình:
 * bài trả phí vẫn khoá, tiến độ và chứng nhận tính như cũ. Hàm đọc mã là hàm thuần, bộ kiểm gọi thẳng bằng Node. */
export function docMaSach(tho) {
  const ma = String(tho ?? "").trim().toLowerCase();
  const m = /^(a1|a2|b1)-(p0|cd[1-9]|c[1-3]-kiem-tra)((?:-[a-z0-9]+)*)$/.exec(ma);
  if (!m || ma.length > 60) return null;
  const cap = m[1].toUpperCase(), kt = m[2].startsWith("c") && !m[2].startsWith("cd");
  if (!capCoGiaoTrinh().includes(cap) || (kt && m[3])) return null;
  const phan = `${m[1]}-${m[2]}`, muc = kt ? "kt" : m[2];
  return {
    ma, cap, muc, ten: CHU_DE_GT[cap][muc], so: kt ? Number(m[2][1]) : muc.startsWith("cd") ? Number(muc[2]) : 0,
    mo: muc === "p0" ? null : phan,
    viTri: kt || m[3] ? { trang: "bai", ma, tu: muc.startsWith("cd") ? phan : null } : muc === "p0" ? { trang: "banDo" } : { trang: "chuDe", ma: phan },
  };
}
export const duongSach = (ma) => `/s/${ma}`;
export const duongGiaoTrinh = (cap) => `/etudiant/entrainement?exam=delf&level=${cap}`;

/* Bản sách dựng thử trước 02/01/2027 in địa chỉ /etudiant/luyen-thi?exam=delf&level=A1&bai=<mã>. */
export function duongSachCu(search) {
  const p = new URLSearchParams(search || ""), d = docMaSach(p.get("bai")), cap = (p.get("level") || "").toUpperCase();
  return d ? duongSach(d.ma) : duongGiaoTrinh(capCoGiaoTrinh().includes(cap) ? cap : "A1");
}

/* Vị trí đang xem của màn Giáo trình, nhớ riêng từng trình độ. */
export const khoaViTri = (cap) => `mcf-gt-${cap.toLowerCase()}`;

const KHOA_MO = "mcf-sach-mo", KHOA_CHO = "mcf-sach-cho", HAN_CHO = 864e5;
export function phanMoTuSach() {
  try { const x = JSON.parse(localStorage.getItem(KHOA_MO)); return new Set(Array.isArray(x) ? x : []); } catch { return new Set(); }
}
/* `mo`: phần đã mở nhờ sách. Mọi bài học của chủ đề, hoặc đúng bài kiểm tra giữa chặng. */
export const sachMoBai = (mo, bai, noi) => !!mo?.size && (mo.has(bai.ma) || (!!noi.chuDe && mo.has(noi.chuDe) && bai.loai !== "kiemTra"));

/* Đặt chỗ đứng cho màn Giáo trình rồi mới chuyển trang. */
export function moTuSach(d) {
  try {
    if (d.mo) localStorage.setItem(KHOA_MO, JSON.stringify([...phanMoTuSach().add(d.mo)]));
  } catch { /* máy chặn lưu: vẫn vào giáo trình, chỉ không mở trước được */ }
  try {
    sessionStorage.setItem(khoaViTri(d.cap), JSON.stringify(d.viTri));
    const cuon = JSON.parse(sessionStorage.getItem("mcf-lt-cuon") || "{}");
    delete cuon.home;
    sessionStorage.setItem("mcf-lt-cuon", JSON.stringify(cuon));
  } catch { /* như trên */ }
}

/* Khách quét mã rồi mới tạo tài khoản: địa chỉ có thể rơi mất ở bước xác nhận email, nên mã nằm trên máy một ngày. */
export function nhoMaSach(ma) { try { localStorage.setItem(KHOA_CHO, JSON.stringify({ ma, luc: Date.now() })); } catch { /* còn địa chỉ */ } }
export function quenMaSach() { try { localStorage.removeItem(KHOA_CHO); } catch { /* như trên */ } }
export function veSachCho() {
  try {
    const x = JSON.parse(localStorage.getItem(KHOA_CHO)), d = x && Date.now() - x.luc < HAN_CHO ? docMaSach(x.ma) : null;
    return d ? duongSach(d.ma) : null;
  } catch { return null; }
}
