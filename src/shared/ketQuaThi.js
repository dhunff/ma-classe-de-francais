/* Luật hiển thị trang Kết quả thi (22/12, theo chủ dự án « Scoring & Exam Rules Engine »).
 *
 * JS thuần, chỉ import tcfCanada.js (cũng thuần), để `npm run check:exam` gọi thẳng bằng node.
 *
 * ══ TCF KHÔNG CÓ ĐỖ / TRƯỢT ══ TCF Canada và TCF tout public cho ĐIỂM + MỨC (NCLC hay CECRL), không có
 * ngưỡng đạt và không có điểm liệt. Nên với họ TCF: không « Đạt / Chưa đạt », không vạch 5, không cộng
 * thang /699 với thang /20 (trước 22/12 trang Kết quả cộng ra « /2117 », « /1418 »).
 *
 * ══ MỘT ĐƯỜNG TÍNH ĐIỂM TCF ══ Điểm Nghe, Đọc, Cấu trúc là `diemUocLuongTCF` trên danh sách đúng/sai THEO
 * THỨ TỰ CÂU (câu sau nặng hơn), giống màn kết quả ngay sau khi thi. Trang Kết quả tính MỘT lần ở
 * examResults.js (`diemTcfTuBai`), khối chẩn đoán đọc lại đúng con số đó. Trước 22/12 thẻ đầu chia tỉ lệ
 * thẳng (ra « 582.5/699 ») còn khối chẩn đoán tính có trọng số (« 559/699 »): hai số cho cùng một bài. */
import { diemUocLuongTCF, nclcTCF, capTcfTP } from "./tcfCanada.js";

export const laTcf = (level) => String(level ?? "").toUpperCase().startsWith("TCF");

/* Tên kỳ thi để hiện: không bao giờ in mã thô « TCF_TP ». */
export const nhanKyThi = (level) => {
  const l = String(level ?? "").toUpperCase();
  if (l === "TCF_TP") return "TCF Pháp (Tout public)";
  if (l === "TCF" || l === "TCF_CA") return "TCF Canada";
  if (l === "C1" || l === "C2") return `DALF ${l}`;
  return l ? `DELF ${l}` : "";
};

/* Tiêu đề thẻ: tên đề + tên kỳ thi, không lặp. « TCF Pháp · Đề 1 » → « TCF Pháp (Tout public) · Đề 1 »;
 * « DELF B2 · Đề 2 » giữ nguyên; đề có tên khác thì nối tên kỳ thi vào sau. */
export function tieuDeLuot(title, level) {
  const nhan = nhanKyThi(level);
  const t = String(title ?? "").trim();
  if (!nhan) return t;
  if (!t) return nhan;
  if (t.includes(nhan)) return t;
  const ngan = nhan.replace(/ \(.*\)$/, "");
  if (ngan !== nhan && t.includes(ngan)) return t.replace(ngan, nhan);
  return `${t} · ${nhan}`;
}

/* Điểm 0..699 của một kỹ năng trắc nghiệm TCF, từ dữ liệu rpc xem_lai_bai_thi (`bai`: mỗi bài một phần tử
 * { code, questions: [{ correct, raw }] }, đúng thứ tự đề). Câu bỏ trống tính sai; câu chưa chấm được bỏ khỏi
 * cả tử lẫn mẫu. Thẻ đầu (examResults.js) và khối chẩn đoán (BaoCaoThi.jsx) đều gọi hàm này trên cùng dữ liệu. */
export function diemTcfTuXemLai(bai, code) {
  const ds = (bai ?? []).filter((b) => b.code === code).flatMap((b) => b.questions ?? [])
    .map((q) => (q.correct === true ? true : q.correct === false || q.raw == null ? false : null));
  return diemUocLuongTCF(ds);
}

const MA_QCM = ["CO", "MS", "CE"];
const BAC = ["A1", "A2", "B1", "B2", "C1", "C2"];
export const bacTu = (cap, moc) => BAC.indexOf(cap) >= BAC.indexOf(moc) && BAC.indexOf(cap) >= 0;

/* Tóm tắt đầu thẻ của một lượt TCF.
 *   · TCF Pháp: điểm trung bình (số nguyên) các bài TRẮC NGHIỆM bắt buộc đã thi, thang 699, + bậc CECRL.
 *     Viết, Nói /20 là huy hiệu riêng, KHÔNG cộng vào /699. FEI có điểm chung có trọng số nhưng không
 *     công bố trọng số, nên ở đây là trung bình cộng, và màn hình gọi đúng tên đó.
 *   · TCF Canada: mỗi kỹ năng một mức NCLC; mức chung = mức THẤP NHẤT trong các kỹ năng đã có điểm. */
export function tomTatTcf(sections, level) {
  const tp = String(level ?? "").toUpperCase() === "TCF_TP";
  const ky = (sections ?? []).filter((x) => x.code !== "—").map((x) => {
    const qcm = MA_QCM.includes(x.code);
    const diem = x.score == null ? null : qcm ? Math.round(Number(x.score)) : Number(x.score);
    const thang = qcm ? 699 : 20;
    const muc = diem == null ? null : tp ? capTcfTP(x.code, diem) : x.code === "MS" ? null : nclcTCF(x.code, diem);
    return { code: x.code, diem, thang, muc, qcm };
  });
  const coDiem = ky.filter((k) => k.diem != null);
  if (tp) {
    const qcm = coDiem.filter((k) => k.qcm);
    const tb = qcm.length ? Math.round(qcm.reduce((n, k) => n + k.diem, 0) / qcm.length) : null;
    const cap = tb == null ? null : capTcfTP("CO", tb);
    return { loai: "tp", ky, diemChung: tb, soBaiChung: qcm.length, cap, tot: !!cap && bacTu(cap, "B1"), coDiem: coDiem.some((k) => k.diem > 0) };
  }
  const nclc = coDiem.filter((k) => k.muc != null);
  const chung = nclc.length ? Math.min(...nclc.map((k) => k.muc)) : null;
  return { loai: "ca", ky, nclcChung: chung, tot: chung != null && chung >= 5, coDiem: coDiem.some((k) => k.diem > 0) };
}

/* Kết luận một lượt DELF/DALF cho đầu thẻ. `s`: buổi thi (đã qua verdict()); `laLe`: thi lẻ một kỹ năng.
 * Trả { tone: "dat" | "chua" | "cho" | "cung_co", nhan, loiLiet } — `loiLiet` là câu cảnh báo (hoặc null).
 *   · Thi lẻ: theo ngưỡng của riêng phần đó (≥ 12,5 tốt, 5..12,5 cần củng cố, < 5 dưới điểm sàn).
 *   · Cả đề: « CHƯA ĐẠT dù tổng điểm đủ » CHỈ khi tổng ≥ ngưỡng 50 % mà có phần < 5/25. Tổng chưa đủ thì
 *     nói thẳng là chưa đạt ngưỡng 50 %, phần dưới 5/25 chỉ là lưu ý. */
export function ketLuanDelf(s, { laLe = false, nguongPhan = 5 } = {}) {
  const phan = (s.sections ?? []).filter((x) => x.score != null && Number(x.points) > 0);
  const lit = phan.filter((x) => x.points === 25 && x.score < nguongPhan);
  const so = (x) => `${x.code} ${String(Math.round(x.score * 10) / 10).replace(".", ",")}/25`;
  if (laLe) {
    const p = phan[0];
    if (!p) return { tone: "cho", nhan: "cho", loiLiet: null };
    const tl = p.score / p.points;
    if (tl >= 0.5) return { tone: "dat", nhan: "le_tot", loiLiet: null };
    if (p.score >= nguongPhan * (p.points / 25)) return { tone: "cung_co", nhan: "le_cung_co", loiLiet: null };
    return { tone: "chua", nhan: "le_duoi_san", loiLiet: null };
  }
  if (s.passed === true) return { tone: "dat", nhan: "dat", loiLiet: null };
  if (s.passed == null) return { tone: "cho", nhan: "cho", loiLiet: null };
  /* Ngưỡng 50 % của các phần đã thi (verdict() đã tính sẵn `nguong`; thiếu thì lấy nửa thang). */
  const nguong = Number(s.nguong ?? (Number(s.toiDa ?? s.maxScored) || 0) / 2);
  const tongDu = Number(s.total) > 0 && Number(s.total) >= nguong;
  if (tongDu && lit.length) return { tone: "chua", nhan: "chua", loiLiet: { kieu: "liet", ds: lit.map(so) } };
  return { tone: "chua", nhan: "chua", loiLiet: { kieu: "tong", ds: lit.map(so) } };
}

/* Hình Léon theo kết quả: vui (cờ Pháp) khi đạt / mức tốt, đọc sách khích lệ khi chưa đạt, suy nghĩ khi
 * chưa kết luận. */
export const leonKetQua = (tone) => (tone === "dat" ? "phap" : tone === "cho" ? "suy-nghi" : "hoc");

/* ══ Danh sách lịch sử (22/12, Phần 2 « Compact history ») ══ */

/* Nhóm kỳ thi cho bộ lọc: delf (DELF và DALF), tcf_ca, tcf_tp. */
export const nhomKyThi = (level) => {
  const l = String(level ?? "").toUpperCase();
  return l === "TCF_TP" ? "tcf_tp" : l.startsWith("TCF") ? "tcf_ca" : "delf";
};

/* Lượt bỏ dở: làm dưới 1 phút, HOẶC không phần nào có điểm trên 0 mà cũng không có phần nào đang chờ chấm
 * (bài viết đã nộp chờ AI, phần nói chờ tự chấm). Lượt chỉ có bài Viết chưa chấm KHÔNG phải bỏ dở. */
export function laLuotBoDo(s) {
  if (s.giayLam != null && s.giayLam < 60) return true;
  const ds = (s.sections ?? []).filter((x) => x.code !== "—");
  const coDiem = ds.some((x) => Number(x.score) > 0);
  const choCham = ds.some((x) => x.score == null && (x.choCham || x.po || (x.pe ?? []).some((p) => String(p.raw ?? "").trim())));
  return !coDiem && !choCham;
}

const TEN_KY_NANG = { CO: "co", CE: "ce", MS: "ms", PE: "pe", PO: "po" };

/* Số liệu bento đầu trang, tính trên các lượt HỢP LỆ đang hiện. `liemChinh` = số lượt đạt dấu Liêm chính
 * (do nơi gọi khớp với luot_thi). Kết quả tốt nhất xếp theo tỉ lệ trên thang của chính kỳ thi đó. */
export function thongKeKetQua(ds, liemChinh = 0) {
  let tot = null;
  const xet = (r, chu, s) => { if (r != null && (!tot || r > tot.r)) tot = { r, chu, ky: nhanKyThi(s.level) }; };
  const ky = {};
  for (const s of ds) {
    const n = nhomKyThi(s.level);
    if (n === "delf") {
      const soPhan = (s.sections ?? []).filter((x) => Number(x.points) > 0 && x.score != null).length;
      if (soPhan > 1 && Number(s.maxScored) > 0) xet(s.total / s.maxScored, `${String(s.total).replace(".", ",")}/${s.maxScored}`, s);
    } else {
      const tt = tomTatTcf(s.sections, s.level);
      if (tt.loai === "tp" && tt.diemChung != null) xet(tt.diemChung / 699, `${tt.diemChung}/699${tt.cap ? ` · ${tt.cap}` : ""}`, s);
      if (tt.loai === "ca" && tt.nclcChung != null && tt.nclcChung >= 4) xet(tt.nclcChung / 12, `NCLC ${tt.nclcChung}`, s);
    }
    for (const x of s.sections ?? []) {
      if (!TEN_KY_NANG[x.code] || x.score == null || !(Number(x.points) > 0)) continue;
      const g = (ky[x.code] ??= { code: x.code, tong: 0, n: 0 });
      g.tong += Math.max(0, Math.min(1, Number(x.score) / Number(x.points))); g.n += 1;
    }
  }
  const tb = Object.values(ky).map((g) => ({ code: g.code, tiLe: g.tong / g.n })).sort((a, b) => b.tiLe - a.tiLe);
  return {
    soDe: ds.length,
    totNhat: tot,
    liemChinh,
    manhNhat: tb[0] ?? null,
    uuTien: tb.length > 1 ? tb[tb.length - 1] : null,
  };
}

/* ── Phần 3 (22/12): khu Viết / Nói ──
 * Số từ của một câu trả lời PE: chữ thường hoặc HTML; phiếu (formulaire) là object, đếm chữ trong các ô. */
export function soTuTraLoi(raw) {
  if (raw == null) return 0;
  if (typeof raw === "object") return Object.values(raw).reduce((n, v) => n + soTuTraLoi(v), 0);
  return String(raw).replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").trim().split(/\s+/).filter(Boolean).length;
}
/* Phần Viết bỏ trống: có câu trả lời mà mọi câu đều 0 từ. Khi đó trang chỉ dựng MỘT khối trống,
   không dựng một phiếu « bài viết bỏ trống » cho từng tâche (lỗi lặp 4 khối giống nhau). */
export function laPeTrong(sec) {
  if (!sec || sec.code !== "PE") return false;
  const ds = sec.pe ?? [];
  return ds.length > 0 && ds.every((p) => soTuTraLoi(p.raw) === 0);
}
/* Có nên tự gọi AI chấm nền cho câu viết này khi mở trang không: chưa có điểm, câu tự luận, có chữ. */
export const nenTuChamPe = (p) => p.score == null && !!p.answerId && p.loai === "open" && soTuTraLoi(p.raw) > 0;
/* Mã lỗi của máy chủ nghĩa là « không có gì để chấm »: không tự gọi lại, không báo là lỗi AI. */
export const MA_KHONG_CO_BAI = new Set(["CHUA_CO_BAN_GHI", "KHONG_THAY_BAN_GHI", "KHONG_THAY_BAI_NOI", "KHONG_THAY_BAI", "BAI_QUA_NGAN"]);
