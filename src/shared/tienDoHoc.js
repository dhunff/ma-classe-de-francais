import { tongCap, CAP_DO, CAP_TCF } from "./tienTrinhLuyenTap.js";
import { TAT_CA } from "../content/nguPhap/index.js";
import { CHU_DE_TU_VUNG } from "../content/tuVung/index.js";

/* « Đã học tới đâu » ở trang Tiến độ học tập (23/12, theo chủ dự án). Miễn phí cho mọi học sinh.
 *
 * Đếm ĐÚNG như từng mục đang đếm, để hai màn không cho hai con số khác nhau:
 *   Ngữ pháp, Từ vựng  bài có dòng ở bai_hoc_ket_qua (đã làm phần luyện tập cuối bài)
 *   Lộ trình           màn đang bật có ít nhất 1 sao (không tính thử thách cuối chương)
 *   Luyện thi          bài trong cây kỹ năng đã làm ít nhất một lần (tongCap)
 *
 * File này chỉ TÍNH (chạy được bằng node); đọc dữ liệu ở docTienDoHoc.js.
 * Nguồn đọc hỏng là `null`, KHÁC rỗng: màn hình báo « chưa đọc được » chứ không báo 0. */
export const CAC_CAP = ["A0", "A1", "A2", "B1", "B2", "C1", "C2"];

/* Trình độ mở sẵn: hồ sơ, rồi kết quả bài xếp trình độ, rồi A1. */
export function capMoSan(capHoSo, capXep) {
  for (const c of [capHoSo, capXep]) {
    const x = String(c ?? "").toUpperCase().slice(0, 2);
    if (CAC_CAP.includes(x)) return x;
  }
  return "A1";
}

/* → [{ ma, xong, tong, tiep }] cho một trình độ; mục không có nội dung ở trình độ đó thì vắng mặt.
   `xong: null` = không đọc được. `tiep` = { ten, den } việc tiếp theo, null khi đã xong hết. */
export function tinhMuc(d, cap) {
  const ra = [];
  const daHoc = d.baiHoc && new Set(d.baiHoc);
  const them = (ma, ds, den) => {
    if (!ds.length) return;
    const b = daHoc && ds.find((x) => !daHoc.has(x.ma));
    ra.push({ ma, tong: ds.length, xong: daHoc ? ds.filter((x) => daHoc.has(x.ma)).length : null, tiep: b ? { ten: b.tenDay ?? b.ten, den: `${den}/${b.ma}` } : null });
  };
  them("ngu_phap", TAT_CA.filter((b) => b.cap === cap), "/etudiant/ngu-phap");
  them("tu_vung", CHU_DE_TU_VUNG.filter((c) => c.cap === cap), "/etudiant/tu-vung");

  const man = d.man?.filter((m) => m.bat && m.cap === cap) ?? null;
  if (!man) { if (["A1", "A2", "B1", "B2"].includes(cap)) ra.push({ ma: "lo_trinh", tong: null, xong: null, tiep: null }); }
  else if (man.length) {
    const qua = d.sao && new Set(d.sao.filter((r) => r.sao > 0).map((r) => r.ma_man));
    const xong = qua ? man.filter((m) => qua.has("man:" + m.id)).length : null;
    ra.push({ ma: "lo_trinh", tong: man.length, xong, tiep: qua && xong < man.length ? { ten: null, den: "/etudiant/lo-trinh" } : null });
  }

  const lt = CAP_DO.includes(cap) ? mucLuyenThi(d, cap) : null;
  if (lt) ra.push(lt);
  return ra;
}

function mucLuyenThi(d, cap) {
  const ma = cap === CAP_TCF ? "tcf" : "luyen_thi";
  if (!d.bai || !d.hist) return { ma, tong: null, xong: null, tiep: null };
  const khoa = d.khoa && new Set(d.khoa);   // bài trả phí chưa mở, như « Luyện thi »
  const t = tongCap(cap, d.bai, d.hist, (e) => !!khoa?.has(e.id));
  if (!t.soBai) return null;
  return { ma, tong: t.soBai, xong: t.baiXong, tiep: t.tiepTheo ? { ten: { vi: t.tiepTheo.kn.vi, fr: t.tiepTheo.kn.fr, en: t.tiepTheo.kn.en }, den: `/etudiant/entrainement?level=${cap}` } : null };
}

/* TCF không chia trình độ: chỉ hiện khi người học đã bắt đầu. */
export function mucTcf(d) {
  const m = mucLuyenThi(d, CAP_TCF);
  return m?.xong > 0 ? m : null;
}
