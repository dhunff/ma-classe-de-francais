/* Giáo trình ôn DELF A1 (08/12/2026, docs/thiet-ke-giao-trinh-A1.md). Khung + nội dung đọc.
 *
 * Nguồn: bộ file Word « Giao trinh on A1 » (Phần 0, Chủ đề 1 đến 9, ba bài kiểm tra giữa chặng,
 * Khối B, Khối C). Bài tập KHÔNG nằm ở đây: chúng ở bảng exercises (đáp án chỉ ở máy chủ), file này
 * chỉ tham chiếu id qua `baiTap`.
 *
 * Bài học: { ma, nhom, ten, tenVi?, loai?, khoi: [khối đọc], baiTap: [id] | { TP: [id], JR: [id] },
 *            doiTuong: null | "TP" | "JR", nguongDat?, exam? }
 *   nhom: "khoiDong" | "hoc" | "luyenDe" | "tongKet" (bốn nhóm trên trang chủ đề)
 *   loai: "kiemTra" | "xepLop" (cổng: VIP cũng không được vượt), bỏ trống là bài học thường
 * `ma` là khoá lưu tiến độ đã đọc: KHÔNG đổi `ma` sau khi phát hành.
 * Bài chưa có khối đọc lẫn bài tập là « Đang soạn » và không chặn đường đi.
 *
 * Nội dung học không dùng « — » (quy tắc 7 của CLAUDE.md); check:giaotrinh canh. */

import { KHOI_P0 } from "./docP0.js";
import { KHOI_CD1 } from "./docCd1.js";
import { BAI_TAP_A1 } from "./baiTapA1.js";

/* Giai đoạn 1 (08/12): khung + màn hình, chưa có nội dung. Còn false thì học sinh vẫn thấy cây kỹ
   năng A1 như cũ; bật khi Phần 0 và Chủ đề 1 đã nhập và duyệt (giai đoạn 2 của bản thiết kế). */
export const MO_GIAO_TRINH_A1 = false;

/* Phần đọc chuyển từ file Word (scripts/giao-trinh/chuyen-doc.cjs), theo mã bài. Khối có `doiTuong`
   chỉ hiện cho bản đó. */
const KHOI = { ...KHOI_P0, ...KHOI_CD1 };

/* Id bài tập sinh bởi scripts/nhap/gt_a1.mjs --ids (baiTapA1.js). */
const b = (ma, nhom, ten, them = {}) => ({ ma, nhom, ten, khoi: KHOI[ma] || [], baiTap: BAI_TAP_A1[ma] || [], doiTuong: null, ...them });

/* Bài học chuẩn của một chủ đề đã có dàn ý (mục 1 đến 11 của file Word; mục 12 đáp án thành lời giải,
   mục 13 phụ lục giáo viên không lên web). */
const CD1 = {
  ma: "a1-cd1", ten: "Se présenter", tenVi: "Giới thiệu bản thân",
  bai: [
    b("a1-cd1-khoi-dong", "khoiDong", "Khởi động, kiểm tra đầu vào"),
    b("a1-cd1-tv-chao-hoi", "hoc", "Chào hỏi và tạm biệt"),
    b("a1-cd1-tv-lich-su", "hoc", "Lịch sự và phép tắc"),
    b("a1-cd1-tv-chu-cai", "hoc", "Bảng chữ cái, dấu và ký hiệu"),
    b("a1-cd1-tv-so", "hoc", "Số từ 0 đến 69"),
    b("a1-cd1-tv-quoc-gia", "hoc", "Quốc gia, quốc tịch, ngôn ngữ"),
    b("a1-cd1-tv-nghe-nghiep", "hoc", "Nghề nghiệp", { doiTuong: "TP" }),
    b("a1-cd1-tv-truong-lop", "hoc", "Trường lớp và môn học", { doiTuong: "JR" }),
    b("a1-cd1-tv-phieu", "hoc", "Thông tin cá nhân trên phiếu"),
    b("a1-cd1-np-dai-tu", "hoc", "Đại từ nhân xưng chủ ngữ"),
    b("a1-cd1-np-etre-avoir", "hoc", "Ba động từ đầu tiên: être, avoir, s'appeler"),
    b("a1-cd1-np-er", "hoc", "Động từ nhóm 1 (đuôi -er) ở thì hiện tại"),
    b("a1-cd1-np-giong", "hoc", "Giống của nghề nghiệp và tính từ quốc tịch"),
    b("a1-cd1-np-cau-hoi", "hoc", "Đặt câu hỏi, giới từ với thành phố và quốc gia"),
    b("a1-cd1-giao-tiep", "hoc", "Giao tiếp: hội thoại, mẫu câu, đóng vai"),
    b("a1-cd1-ngu-am", "hoc", "Ngữ âm và chính tả"),
    b("a1-cd1-doc-hieu", "hoc", "Đọc hiểu theo chủ đề"),
    b("a1-cd1-de-noi-1", "luyenDe", "Nói phần 1: Entretien dirigé"),
    b("a1-cd1-de-viet-1", "luyenDe", "Viết bài 1: Remplir une fiche"),
    b("a1-cd1-de-nghe", "luyenDe", "Nghe: message sur répondeur"),
    b("a1-cd1-kiem-tra", "tongKet", "Bài kiểm tra cuối chủ đề", { loai: "kiemTra", nguongDat: 0.5 }),
    b("a1-cd1-tu-danh-gia", "tongKet", "Tự đánh giá"),
    b("a1-cd1-tong-ket", "tongKet", "Phiếu tổng kết"),
  ],
};

/* Chủ đề chưa soạn: chỉ có tên, trang chủ đề hiện « Đang soạn ». */
const cdMoi = (so, ten, tenVi) => ({ ma: `a1-cd${so}`, ten, tenVi, bai: [] });

export const GIAO_TRINH_A1 = {
  cap: "A1",
  phan0: {
    ma: "a1-p0", ten: "Découvrir le DELF A1", tenVi: "Làm quen kỳ thi",
    bai: [
      b("a1-p0-delf-la-gi", "hoc", "DELF là gì?"),
      b("a1-p0-cau-truc", "hoc", "Cấu trúc đề thi DELF A1"),
      b("a1-p0-cham-diem", "hoc", "Cách chấm điểm và điều kiện đậu"),
      b("a1-p0-de-mau", "hoc", "Mổ xẻ đề mẫu chính thức"),
      b("a1-p0-chien-luoc", "hoc", "Chiến lược làm bài"),
      b("a1-p0-ngay-thi", "hoc", "Ngày thi"),
      b("a1-p0-sinh-ton", "hoc", "Tiếng Pháp sinh tồn trước khi học"),
      b("a1-p0-xep-lop", "tongKet", "Bài kiểm tra xếp lớp", { loai: "xepLop" }),
    ],
  },
  chang: [
    { ma: "a1-c1", ten: "Chặng 1", chuDe: [CD1, cdMoi(2, "Famille", "Gia đình"), cdMoi(3, "Vie quotidienne", "Cuộc sống hằng ngày")],
      kiemTra: b("a1-c1-kiem-tra", "tongKet", "Kiểm tra giữa chặng 1", { loai: "kiemTra", nguongDat: 0.5 }) },
    { ma: "a1-c2", ten: "Chặng 2", chuDe: [cdMoi(4, "Nourriture", "Ăn uống, mua sắm"), cdMoi(5, "Ville", "Thành phố"), cdMoi(6, "Logement", "Nhà ở")],
      kiemTra: b("a1-c2-kiem-tra", "tongKet", "Kiểm tra giữa chặng 2", { loai: "kiemTra", nguongDat: 0.5 }) },
    { ma: "a1-c3", ten: "Chặng 3", chuDe: [cdMoi(7, "Loisirs", "Giải trí"), cdMoi(8, "Vêtements, santé", "Quần áo, sức khoẻ"), cdMoi(9, "Projets", "Dự định")],
      kiemTra: b("a1-c3-kiem-tra", "tongKet", "Kiểm tra giữa chặng 3", { loai: "kiemTra", nguongDat: 0.5 }) },
  ],
  khoiB: { ma: "a1-kb", ten: "Khối B", tenVi: "Luyện sâu từng kỹ năng", bai: [] },
  khoiC: { ma: "a1-kc", ten: "Khối C", tenVi: "Đề thi thử", bai: [] },
};

/* Mọi bài học (kể cả Khối B, C), để tra theo mã và để bộ kiểm duyệt. */
export const moiBai = (gt = GIAO_TRINH_A1) => [
  ...gt.phan0.bai,
  ...gt.chang.flatMap((ch) => [...ch.chuDe.flatMap((cd) => cd.bai), ...(ch.kiemTra ? [ch.kiemTra] : [])]),
  ...(gt.khoiB?.bai || []), ...(gt.khoiC?.bai || []),
];
