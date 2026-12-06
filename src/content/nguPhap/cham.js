/* Luật chấm câu thực hành ngữ pháp, dùng chung cho « Học ngữ pháp » (NguPhap.jsx) và
 * « Ôn hôm nay » (OnHomNay.jsx). Tách ra 06/12 để hai màn KHÔNG chấm khác nhau. */
import { tr } from "../../shared/i18n.jsx";

export const chuan = (s) => String(s ?? "").normalize("NFC").replace(/[’`´]/g, "'").replace(/\s+/g, " ").trim().toLowerCase();
export const boDau = (s) => chuan(s).normalize("NFD").replace(/[̀-ͯ]/g, "");
/* Chấm linh hoạt (16/10): bỏ qua khác biệt dấu câu cuối câu, khoảng trắng quanh dấu
 * câu, ngoặc kép, gạch nối thừa. Dấu thanh (é, è…) VẪN tính. */
export const chuanCham = (s) => chuan(s).replace(/[«»"“”]/g, "").replace(/\s*([?!:;,.])\s*/g, "$1 ").replace(/[.!?…\s]+$/, "").replace(/\s+/g, " ").trim();
/* Khoảng cách sửa (Levenshtein) để báo « gần đúng: sai một ký tự ». */
export const khoangCach = (a, b) => {
  if (Math.abs(a.length - b.length) > 2) return 9;
  let truoc = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const nay = [i];
    for (let j = 1; j <= b.length; j++) nay[j] = Math.min(truoc[j] + 1, nay[j - 1] + 1, truoc[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    truoc = nay;
  }
  return truoc[b.length];
};

/* Dạng bài (16/10): qcm, dien, vf (đúng/sai), sap (sắp xếp từ thành câu), sua (tìm và
 * sửa lỗi). vf quy về qcm hai phương án; sua là dien có câu sai điền sẵn; sap xáo ô từ.
 * Đảo thứ tự phương án trắc nghiệm mỗi lượt: đa số câu soạn với đáp án ở vị trí A. */
export const tronPa = (ds) => ds.map((c) => {
  if (c.loai === "vf") return { ...c, loai: "qcm", dang: "vf", pa: [tr("Đúng", "Vrai", "True"), tr("Sai", "Faux", "False")], dap: c.dung ? 0 : 1 };
  if (c.loai === "sua") return { ...c, loai: "dien", dang: "sua" };
  if (c.loai === "sap") {
    const tu = c.dap[0].split(" ");
    let thuTu = tu.map((_, i) => i);
    for (let n = 0; n < 5 && thuTu.every((x, i) => x === i); n++) thuTu = [...thuTu].sort(() => Math.random() - 0.5);
    return { ...c, tu, thuTu };
  }
  if (c.loai !== "qcm") return c;
  const thuTu = c.pa.map((_, i) => i).sort(() => Math.random() - 0.5);
  return { ...c, pa: thuTu.map((i) => c.pa[i]), dap: thuTu.indexOf(c.dap) };
});

/* Câu đã qua tronPa. v: chỉ số phương án (qcm), chuỗi (dien), mảng chỉ số ô từ (sap). */
export const ghepSap = (c, v) => (v ?? []).map((k) => c.tu[k]).join(" ");
export const dungCauNguPhap = (c, v) => (c.loai === "qcm" ? v === c.dap
  : c.loai === "sap" ? c.dap.some((d) => chuanCham(d) === chuanCham(ghepSap(c, v)))
  : v != null && c.dap.some((d) => chuanCham(d) === chuanCham(v)));
