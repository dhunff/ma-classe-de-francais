/* Tự đưa bài khó hơn (06/12, Phần D chặng 3; docs/phan-tich-C-nguyen-tac.md L9, L10; migration 255).
 *
 * File thuần, không import gì, để check:dokho chạy thật bằng node. Dữ liệu đến từ RPC du_lieu_do_kho
 * (lượt Luyện tập của chính học sinh + tỉ lệ đúng chung của bài) và cau_kiem_con_nho.
 *
 * Chỉ ĐỔI THỨ TỰ GỢI Ý: không khoá bài dễ, không hiện số nào cho học sinh (L10). */

/* « Liên tục đúng trên 90 % » = LUOT_LIEN_TIEP lượt Luyện tập máy chấm gần nhất của cùng kỹ năng
 * đều trên NGUONG_VUOT. Cả hai là GIẢ ĐỊNH (L9: « 85 % » là từ mô hình, không phải ngưỡng chứng minh),
 * kiểm lại bằng bài kiểm tra định kỳ D2.
 * « Cùng kỹ năng » = kỹ năng LỚN trong một trình độ (A2-CO, B1-CE…), không phải kỹ năng nhỏ: một kỹ năng
 * nhỏ chỉ có 2 đến 5 bài, ba lượt liền trong đó gần như không có, nên luật sẽ không bao giờ chạy. */
export const LUOT_LIEN_TIEP = 3;
export const NGUONG_VUOT = 0.9;
/* Tỉ lệ đúng chung chỉ dùng khi bài có từ ngần này câu trả lời (khớp having count(*) >= 20 ở 255). */
export const MAU_TOI_THIEU = 20;
/* Số câu « kiểm còn nhớ » thêm vào một phiên « Ôn hôm nay » (D1: « vài câu đúng từ lâu »). Giả định. */
export const SO_KIEM_CON_NHO = 2;

const CAP = ["A1", "A2", "B1", "B2", "C1", "C2"];
const hang = (level) => CAP.indexOf(String(level || "").toUpperCase());

/* Kỹ năng lớn từ mã kỹ năng nhỏ « A2-CO-3 » → « A2-CO ». null nếu không rõ. */
export const kyLon = (maNho) => {
  const p = String(maNho || "").split("-");
  return p.length >= 2 && p[0] && p[1] ? `${p[0]}-${p[1]}` : null;
};

/* Tập kỹ năng lớn đang « liên tục đúng trên 90 % ».
 * luot: [{ ex, kn, tl, luc }] (thứ tự bất kỳ); kyCua(l) → mã kỹ năng lớn hoặc null. */
export function kyDangVuot(luot, kyCua) {
  const theoKy = new Map();
  for (const l of [...(luot ?? [])].sort((a, b) => String(b.luc).localeCompare(String(a.luc)))) {
    const k = kyCua(l);
    if (!k || !Number.isFinite(Number(l.tl))) continue;
    const ds = theoKy.get(k) ?? [];
    if (ds.length < LUOT_LIEN_TIEP) ds.push(Number(l.tl));
    theoKy.set(k, ds);
  }
  const vuot = new Set();
  for (const [k, ds] of theoKy) if (ds.length === LUOT_LIEN_TIEP && ds.every((t) => t > NGUONG_VUOT)) vuot.add(k);
  return vuot;
}

/* > 0 nếu bài a khó hơn bài b. Trước hết theo cấp CECRL; cùng cấp thì bài có tỉ lệ đúng chung thấp hơn
 * là khó hơn, nhưng CHỈ khi cả hai bài đều có đủ mẫu (doKho chỉ chứa bài đủ mẫu). Không đủ thì coi như bằng. */
export function soDoKho(a, b, doKho = {}) {
  const d = hang(a?.level) - hang(b?.level);
  if (d) return d;
  const ta = doKho[a?.id], tb = doKho[b?.id];
  return ta != null && tb != null ? Number(tb) - Number(ta) : 0;
}

/* Ứng viên khó nhất nếu nó khó hơn bài vừa làm; không có thì null (giữ gợi ý mặc định).
 * Bằng độ khó thì giữ ứng viên đứng trước (thứ tự đường đi). */
export function chonKhoHon(hienTai, ungVien, doKho = {}) {
  let tot = null;
  for (const u of ungVien ?? []) {
    if (!u || u.id === hienTai?.id) continue;
    if (soDoKho(u, hienTai, doKho) <= 0) continue;
    if (!tot || soDoKho(u, tot, doKho) > 0) tot = u;
  }
  return tot;
}

/* Câu « kiểm còn nhớ » cho một phiên. pool: mục 'cau' đã chuẩn hoá (máy chủ xếp: đúng lâu nhất trước).
 * Câu thuộc kỹ năng đang vượt lên trước, khó nhất trước; còn lại giữ thứ tự máy chủ. */
export function chonCauKiem(pool, so, kyVuot, kyCua, doKho = {}) {
  const ds = (pool ?? []).filter(Boolean);
  const bai = (m) => ({ id: m.bai?.id, level: m.bai?.level });
  const vuot = ds.filter((m) => kyVuot.has(kyCua(m)));
  const conLai = ds.filter((m) => !kyVuot.has(kyCua(m)));
  const xep = vuot.map((m, i) => [m, i]).sort((x, y) => soDoKho(bai(y[0]), bai(x[0]), doKho) || x[1] - y[1]).map((x) => x[0]);
  return [...xep, ...conLai].slice(0, Math.max(0, so));
}
