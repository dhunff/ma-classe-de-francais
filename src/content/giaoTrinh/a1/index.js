/* Giáo trình ôn DELF A1 (08/12/2026, docs/thiet-ke-giao-trinh-A1.md). Khung + nội dung đọc.
 *
 * Nguồn: bộ file Word « Giao trinh on A1 » (Phần 0, Chủ đề 1 đến 9, ba bài kiểm tra giữa chặng,
 * Khối B, Khối C). Bài tập KHÔNG nằm ở đây: chúng ở bảng exercises (đáp án chỉ ở máy chủ), file này
 * chỉ tham chiếu id qua `baiTap`.
 *
 * Bài học: { ma, nhom, ten, tenVi?, loai?, khoi: [khối đọc], baiTap: [id] | { TP: [id], JR: [id] },
 *            doiTuong: null | "TP" | "JR", nguongDat?, exam? }
 *   nhom: "hoc" | "luyenDe" | "tongKet" (ba nhóm trên trang chủ đề)
 *   loai: "kiemTra" | "xepLop" (cổng: VIP cũng không được vượt), bỏ trống là bài học thường
 * `ma` là khoá lưu tiến độ đã đọc: KHÔNG đổi `ma` sau khi phát hành.
 * Bài chưa có khối đọc lẫn bài tập là « Đang soạn » và không chặn đường đi.
 *
 * Nội dung học không dùng « — » (quy tắc 7 của CLAUDE.md); check:giaotrinh canh. */

import { KHOI_P0 } from "./docP0.js";
import { KHOI_CD1 } from "./docCd1.js";
import { KHOI_CD2 } from "./docCd2.js";
import { KHOI_CD3 } from "./docCd3.js";
import { KHOI_CD4 } from "./docCd4.js";
import { KHOI_CD5 } from "./docCd5.js";
import { KHOI_CD6 } from "./docCd6.js";
import { KHOI_CD7 } from "./docCd7.js";
import { KHOI_CD8 } from "./docCd8.js";
import { KHOI_CD9 } from "./docCd9.js";
import { KHOI_KT1 } from "./docKt1.js";
import { KHOI_KT2 } from "./docKt2.js";
import { KHOI_KT3 } from "./docKt3.js";
import { KHOI_KB } from "./docKhoiB.js";
import { KHOI_KB_VIET } from "./vietKhoiB.js";
import { KHOI_KB_NOI } from "./noiKhoiB.js";
import { KHOI_KB_NGHE } from "./ngheKhoiB.js";
import { BO_SUNG_CD1 } from "./boSungCd1.js";
import { BO_SUNG_CD2 } from "./boSungCd2.js";
import { BO_SUNG_CD3 } from "./boSungCd3.js";
import { BO_SUNG_CD4 } from "./boSungCd4.js";
import { BO_SUNG_CD5 } from "./boSungCd5.js";
import { BO_SUNG_CD6 } from "./boSungCd6.js";
import { BO_SUNG_CD7 } from "./boSungCd7.js";
import { BO_SUNG_CD8 } from "./boSungCd8.js";
import { BO_SUNG_CD9 } from "./boSungCd9.js";
import { HOI_NGU_PHAP } from "./boSungHoiNguPhap.js";
import { BAI_TAP_A1 } from "./baiTapA1.js";

/* Bật 09/12 (chủ dự án). Đặt false thì học sinh lại thấy cây kỹ
   năng A1 như cũ thay cho giáo trình. */
export const MO_GIAO_TRINH_A1 = true;

/* Phần đọc chuyển từ file Word (scripts/giao-trinh/chuyen-doc.cjs), theo mã bài. Khối có `doiTuong`
   chỉ hiện cho bản đó. */
/* Hội thoại mẫu + mẹo soạn thêm 11/12, nối vào cuối khối của bài (boSungCdN.js). */
const BO_SUNG = { ...BO_SUNG_CD1, ...BO_SUNG_CD2, ...BO_SUNG_CD3, ...BO_SUNG_CD4, ...BO_SUNG_CD5, ...BO_SUNG_CD6, ...BO_SUNG_CD7, ...BO_SUNG_CD8, ...BO_SUNG_CD9 };
const KHOI = { ...KHOI_P0, ...KHOI_CD1, ...KHOI_CD2, ...KHOI_CD3, ...KHOI_CD4, ...KHOI_CD5, ...KHOI_CD6, ...KHOI_CD7, ...KHOI_CD8, ...KHOI_CD9, ...KHOI_KT1, ...KHOI_KT2, ...KHOI_KT3, ...KHOI_KB, ...KHOI_KB_VIET, ...KHOI_KB_NOI, ...KHOI_KB_NGHE };

/* Id bài tập sinh bởi scripts/nhap/gt_a1.mjs --ids (baiTapA1.js). */
const b = (ma, nhom, ten, them = {}) => ({ ma, nhom, ten, khoi: [...(KHOI[ma] || []), ...(HOI_NGU_PHAP[ma] ? [HOI_NGU_PHAP[ma]] : []), ...(BO_SUNG[ma] || [])], baiTap: BAI_TAP_A1[ma] || [], doiTuong: null, ...them });

/* Bài học Khối B: bài có sẵn trước, bài soạn riêng (TP/JR) sau. */
const bKb = (ma, ten, coSan) => {
  const rieng = BAI_TAP_A1[ma];
  const baiTap = rieng && !Array.isArray(rieng) ? { TP: [...coSan, ...rieng.TP], JR: [...coSan, ...rieng.JR] } : [...coSan, ...(rieng || [])];
  return b(ma, "luyenDe", ten, { baiTap });
};

/* 23/12 (chủ dự án): bỏ bài « Khởi động, kiểm tra đầu vào » ở mọi chủ đề. Nội dung cũ vẫn ở docCdN.js và bài tập
   vẫn ở database. `dauVao` giữ id các bài đó để ai từng đạt từ 80 % không bị khoá lại (tienTrinhGiaoTrinh.js). */
const dauVao = (ma) => BAI_TAP_A1[`${ma}-khoi-dong`] || [];

/* Bài học chuẩn của một chủ đề đã có dàn ý (mục 1 đến 11 của file Word; mục 12 đáp án thành lời giải,
   mục 13 phụ lục giáo viên không lên web). */
const CD1 = {
  ma: "a1-cd1", dauVao: dauVao("a1-cd1"), ten: "Se présenter", tenVi: "Giới thiệu bản thân",
  bai: [
    b("a1-cd1-tv-chao-hoi", "hoc", "Chào hỏi và tạm biệt"),
    b("a1-cd1-tv-lich-su", "hoc", "Lịch sự và phép tắc"),
    b("a1-cd1-tv-chu-cai", "hoc", "Bảng chữ cái, dấu và ký hiệu"),
    b("a1-cd1-tv-so", "hoc", "Số từ 0 đến 69"),
    b("a1-cd1-tv-quoc-gia", "hoc", "Quốc gia, quốc tịch, ngôn ngữ"),
    b("a1-cd1-tv-nghe-nghiep", "hoc", "Nghề nghiệp", { doiTuong: "TP" }),
    b("a1-cd1-tv-truong-lop", "hoc", "Trường lớp và môn học", { doiTuong: "JR" }),
    b("a1-cd1-tv-phieu", "hoc", "Thông tin cá nhân trên phiếu"),
    b("a1-cd1-np-dai-tu", "hoc", "Đại từ nhân xưng chủ ngữ (Les pronoms sujets)"),
    b("a1-cd1-np-etre-avoir", "hoc", "Ba động từ đầu tiên (Être, avoir, s'appeler)"),
    b("a1-cd1-np-er", "hoc", "Động từ nhóm 1 ở thì hiện tại (Les verbes en -er au présent)"),
    b("a1-cd1-np-giong", "hoc", "Giống của nghề nghiệp và quốc tịch (Le genre des professions et des nationalités)"),
    b("a1-cd1-np-cau-hoi", "hoc", "Câu hỏi và giới từ chỉ thành phố, quốc gia (Les questions et les prépositions de lieu)"),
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

/* Từ Chủ đề 2: mục 7 luyện hai dạng đề (trọng tâm + kỹ năng phụ), mục 8 « Ôn lại » chủ đề trước. */
const CD2 = {
  ma: "a1-cd2", dauVao: dauVao("a1-cd2"), ten: "Famille", tenVi: "Gia đình",
  bai: [
    b("a1-cd2-tv-gia-dinh", "hoc", "Các thành viên trong gia đình"),
    b("a1-cd2-tv-hon-nhan", "hoc", "Tình trạng hôn nhân"),
    b("a1-cd2-tv-ngoai-hinh", "hoc", "Ngoại hình"),
    b("a1-cd2-tv-tinh-cach", "hoc", "Tính cách"),
    b("a1-cd2-tv-vat-nuoi", "hoc", "Vật nuôi"),
    b("a1-cd2-tv-ban-be", "hoc", "Bạn bè và người xung quanh"),
    b("a1-cd2-np-so-huu", "hoc", "Tính từ sở hữu (Les adjectifs possessifs)"),
    b("a1-cd2-np-mao-tu", "hoc", "Mạo từ và phủ định (Les articles et la négation)"),
    b("a1-cd2-np-tinh-tu", "hoc", "Giống và số của tính từ (L'accord des adjectifs)"),
    b("a1-cd2-np-vi-tri", "hoc", "Vị trí của tính từ (La place des adjectifs)"),
    b("a1-cd2-np-cest", "hoc", "Giới thiệu người và số từ 70 đến 100 (C'est, il est et les nombres)"),
    b("a1-cd2-giao-tiep", "hoc", "Giao tiếp: hội thoại, mẫu câu, đóng vai"),
    b("a1-cd2-ngu-am", "hoc", "Ngữ âm và chính tả"),
    b("a1-cd2-doc-hieu", "hoc", "Đọc hiểu theo chủ đề"),
    b("a1-cd2-de-doc", "luyenDe", "Đọc: thư mời, tin nhắn, email"),
    b("a1-cd2-de-noi-1", "luyenDe", "Nói phần 1: câu hỏi về gia đình"),
    b("a1-cd2-de-nghe", "luyenDe", "Nghe: tin nhắn thoại tả người"),
    b("a1-cd2-on-lai", "tongKet", "Ôn lại Chủ đề 1"),
    b("a1-cd2-kiem-tra", "tongKet", "Bài kiểm tra cuối chủ đề", { loai: "kiemTra", nguongDat: 0.5 }),
    b("a1-cd2-tu-danh-gia", "tongKet", "Tự đánh giá"),
    b("a1-cd2-tong-ket", "tongKet", "Phiếu tổng kết"),
  ],
};

const CD3 = {
  ma: "a1-cd3", dauVao: dauVao("a1-cd3"), ten: "Vie quotidienne", tenVi: "Cuộc sống hằng ngày",
  bai: [
    b("a1-cd3-tv-gio", "hoc", "Giờ"),
    b("a1-cd3-tv-ngay", "hoc", "Buổi trong ngày và ngày trong tuần"),
    b("a1-cd3-tv-hoat-dong", "hoc", "Hoạt động hằng ngày"),
    b("a1-cd3-tv-viec-nha", "hoc", "Công việc nhà"),
    b("a1-cd3-tv-thoi-gian-bieu", "hoc", "Thời gian biểu"),
    b("a1-cd3-tv-tan-suat", "hoc", "Trạng từ tần suất"),
    b("a1-cd3-np-er-doi", "hoc", "Động từ nhóm 1 đổi chính tả (Les verbes en -er particuliers)"),
    b("a1-cd3-np-phan-than", "hoc", "Động từ phản thân (Les verbes pronominaux)"),
    b("a1-cd3-np-faire-aller", "hoc", "Động từ bất quy tắc ở thì hiện tại (Faire, aller, prendre)"),
    b("a1-cd3-np-hoi-gio", "hoc", "Hỏi giờ và tần suất (L'heure et la fréquence)"),
    b("a1-cd3-np-gioi-tu", "hoc", "Giới từ chỉ thời gian (Les prépositions de temps)"),
    b("a1-cd3-giao-tiep", "hoc", "Giao tiếp: hội thoại, mẫu câu, đóng vai"),
    b("a1-cd3-ngu-am", "hoc", "Ngữ âm và chính tả"),
    b("a1-cd3-doc-hieu", "hoc", "Đọc hiểu theo chủ đề"),
    b("a1-cd3-de-nghe", "luyenDe", "Nghe: tin nhắn thoại"),
    b("a1-cd3-de-doc", "luyenDe", "Đọc: lịch hoạt động"),
    b("a1-cd3-on-lai", "tongKet", "Ôn lại Chủ đề 1 và 2"),
    b("a1-cd3-kiem-tra", "tongKet", "Bài kiểm tra cuối chủ đề", { loai: "kiemTra", nguongDat: 0.5 }),
    b("a1-cd3-tu-danh-gia", "tongKet", "Tự đánh giá"),
    b("a1-cd3-tong-ket", "tongKet", "Phiếu tổng kết"),
  ],
};

const CD4 = {
  ma: "a1-cd4", dauVao: dauVao("a1-cd4"), ten: "Nourriture", tenVi: "Ăn uống, mua sắm",
  bai: [
    b("a1-cd4-tv-rau-qua", "hoc", "Rau và quả"),
    b("a1-cd4-tv-thit-ca", "hoc", "Thịt, cá, trứng, sữa và đồ khô"),
    b("a1-cd4-tv-do-uong", "hoc", "Đồ uống và đồ ngọt"),
    b("a1-cd4-tv-nha-hang", "hoc", "Nhà hàng, quán cà phê, căng tin"),
    b("a1-cd4-tv-cua-hang", "hoc", "Cửa hàng và người bán"),
    b("a1-cd4-tv-don-vi", "hoc", "Bao bì và đơn vị"),
    b("a1-cd4-tv-tien", "hoc", "Tiền và giá"),
    b("a1-cd4-tv-so-thich", "hoc", "Sở thích ăn uống"),
    b("a1-cd4-np-bo-phan", "hoc", "Mạo từ bộ phận (Les articles partitifs)"),
    b("a1-cd4-np-pas-de", "hoc", "Phủ định với số lượng bằng không (La négation avec pas de)"),
    b("a1-cd4-np-so-luong", "hoc", "Từ chỉ số lượng và đơn vị (Les expressions de quantité)"),
    b("a1-cd4-np-vouloir", "hoc", "Động từ ăn uống, ý muốn và khả năng (Manger, boire, prendre, vouloir, pouvoir)"),
    b("a1-cd4-np-combien", "hoc", "Hỏi giá và số từ 100 đến 1 000 (Combien et les nombres)"),
    b("a1-cd4-giao-tiep", "hoc", "Giao tiếp: hội thoại, mẫu câu, đóng vai"),
    b("a1-cd4-ngu-am", "hoc", "Ngữ âm và chính tả"),
    b("a1-cd4-doc-hieu", "hoc", "Đọc hiểu theo chủ đề"),
    b("a1-cd4-de-noi-3", "luyenDe", "Nói phần 3: dialogue simulé"),
    b("a1-cd4-de-nghe", "luyenDe", "Nghe: thông báo trong cửa hàng"),
    b("a1-cd4-on-lai", "tongKet", "Ôn lại Chủ đề 1 đến 3"),
    b("a1-cd4-kiem-tra", "tongKet", "Bài kiểm tra cuối chủ đề", { loai: "kiemTra", nguongDat: 0.5 }),
    b("a1-cd4-tu-danh-gia", "tongKet", "Tự đánh giá"),
    b("a1-cd4-tong-ket", "tongKet", "Phiếu tổng kết"),
  ],
};

const CD5 = {
  ma: "a1-cd5", dauVao: dauVao("a1-cd5"), ten: "Ville", tenVi: "Thành phố và địa điểm",
  bai: [
    b("a1-cd5-tv-noi-cong-cong", "hoc", "Nơi công cộng"),
    b("a1-cd5-tv-cua-hang", "hoc", "Cửa hàng và dịch vụ"),
    b("a1-cd5-tv-phuong-tien", "hoc", "Phương tiện giao thông"),
    b("a1-cd5-tv-chi-duong", "hoc", "Chỉ đường"),
    b("a1-cd5-tv-ve-tau", "hoc", "Ở nhà ga, sân bay: vé và giờ"),
    b("a1-cd5-tv-bien-bao", "hoc", "Biển báo"),
    b("a1-cd5-tv-quanh-truong", "hoc", "Khu phố quanh trường", { doiTuong: "JR" }),
    b("a1-cd5-np-gioi-tu", "hoc", "Giới từ chỉ nơi chốn (Les prépositions de lieu)"),
    b("a1-cd5-np-au-du", "hoc", "Mạo từ rút gọn (Les articles contractés)"),
    b("a1-cd5-np-aller-venir", "hoc", "Động từ đi, đến và giới từ (Aller, venir et les prépositions)"),
    b("a1-cd5-np-menh-lenh", "hoc", "Mệnh lệnh thức (L'impératif)"),
    b("a1-cd5-np-il-y-a", "hoc", "Câu chỉ sự tồn tại và số thứ tự (Il y a et les nombres ordinaux)"),
    b("a1-cd5-giao-tiep", "hoc", "Giao tiếp: hội thoại, mẫu câu, đóng vai"),
    b("a1-cd5-ngu-am", "hoc", "Ngữ âm và chính tả"),
    b("a1-cd5-doc-hieu", "hoc", "Đọc hiểu theo chủ đề"),
    b("a1-cd5-de-nghe", "luyenDe", "Nghe: thông báo công cộng"),
    b("a1-cd5-de-doc", "luyenDe", "Đọc: chỉ đường, bản đồ, sơ đồ"),
    b("a1-cd5-on-lai", "tongKet", "Ôn lại Chủ đề 1 đến 4"),
    b("a1-cd5-kiem-tra", "tongKet", "Bài kiểm tra cuối chủ đề", { loai: "kiemTra", nguongDat: 0.5 }),
    b("a1-cd5-tu-danh-gia", "tongKet", "Tự đánh giá"),
    b("a1-cd5-tong-ket", "tongKet", "Phiếu tổng kết"),
  ],
};

const CD6 = {
  ma: "a1-cd6", ten: "Logement", tenVi: "Nhà ở",
  bai: [
    b("a1-cd6-tv-nha-o", "hoc", "Loại nhà ở"),
    b("a1-cd6-tv-phong", "hoc", "Các phòng trong nhà"),
    b("a1-cd6-tv-do-dac", "hoc", "Đồ đạc phòng khách, phòng ngủ"),
    b("a1-cd6-tv-bep", "hoc", "Đồ dùng bếp và phòng tắm"),
    b("a1-cd6-tv-mau-sac", "hoc", "Màu sắc"),
    b("a1-cd6-tv-mieu-ta", "hoc", "Tính từ miêu tả nhà"),
    b("a1-cd6-tv-thue-nha", "hoc", "Thuê nhà", { doiTuong: "TP" }),
    b("a1-cd6-tv-phong-ngu", "hoc", "Phòng ngủ của tôi", { doiTuong: "JR" }),
    b("a1-cd6-tv-lop-hoc", "hoc", "Đồ vật trong lớp học"),
    b("a1-cd6-np-gioi-tu", "hoc", "Giới từ chỉ vị trí đồ vật (Les prépositions de position)"),
    b("a1-cd6-np-il-y-a", "hoc", "Câu chỉ sự tồn tại với mạo từ (Il y a et les articles)"),
    b("a1-cd6-np-mau-sac", "hoc", "Tính từ chỉ màu sắc (Les adjectifs de couleur)"),
    b("a1-cd6-np-chi-dinh", "hoc", "Tính từ chỉ định (Les adjectifs démonstratifs)"),
    b("a1-cd6-np-hoi-nha", "hoc", "Hỏi nơi chốn, số lượng và số tầng (Où, combien de et les étages)"),
    b("a1-cd6-giao-tiep", "hoc", "Giao tiếp: hội thoại, mẫu câu, đóng vai"),
    b("a1-cd6-ngu-am", "hoc", "Ngữ âm và chính tả"),
    b("a1-cd6-doc-hieu", "hoc", "Đọc hiểu theo chủ đề"),
    b("a1-cd6-de-doc", "luyenDe", "Đọc: rao vặt, quảng cáo"),
    b("a1-cd6-de-viet-2", "luyenDe", "Viết bài 2: tin nhắn tả nhà"),
    b("a1-cd6-on-lai", "tongKet", "Ôn lại Chủ đề 1 đến 5"),
    b("a1-cd6-kiem-tra", "tongKet", "Bài kiểm tra cuối chủ đề", { loai: "kiemTra", nguongDat: 0.5 }),
    b("a1-cd6-tu-danh-gia", "tongKet", "Tự đánh giá"),
    b("a1-cd6-tong-ket", "tongKet", "Phiếu tổng kết"),
  ],
};

const CD7 = {
  ma: "a1-cd7", ten: "Loisirs", tenVi: "Giải trí",
  bai: [
    b("a1-cd7-tv-the-thao", "hoc", "Thể thao và trò chơi"),
    b("a1-cd7-tv-nghe-thuat", "hoc", "Âm nhạc và nghệ thuật"),
    b("a1-cd7-tv-giai-tri", "hoc", "Giải trí ở nhà và đi chơi"),
    b("a1-cd7-tv-so-thich", "hoc", "Nói mình thích hay không thích"),
    b("a1-cd7-tv-thoi-tiet", "hoc", "Thời tiết"),
    b("a1-cd7-tv-mua", "hoc", "Mùa và tháng"),
    b("a1-cd7-tv-dang-ky", "hoc", "Đăng ký câu lạc bộ, đặt chỗ", { doiTuong: "TP" }),
    b("a1-cd7-tv-cau-lac-bo", "hoc", "Câu lạc bộ ở trường và trại hè", { doiTuong: "JR" }),
    b("a1-cd7-np-jouer-faire", "hoc", "Động từ chỉ hoạt động giải trí (Jouer à, jouer de, faire de)"),
    b("a1-cd7-np-aimer", "hoc", "Nói sở thích với danh từ và động từ (Aimer, adorer, détester)"),
    b("a1-cd7-np-savoir-devoir", "hoc", "Động từ khuyết thiếu và nguyên mẫu (Savoir, devoir, pouvoir)"),
    b("a1-cd7-np-thoi-tiet", "hoc", "Câu vô nhân xưng chỉ thời tiết (Il fait, il y a, il pleut et quand)"),
    b("a1-cd7-np-cau-hoi", "hoc", "Đặt câu hỏi từ một từ gợi ý (Poser des questions)"),
    b("a1-cd7-giao-tiep", "hoc", "Giao tiếp: hội thoại, mẫu câu, đóng vai"),
    b("a1-cd7-ngu-am", "hoc", "Ngữ âm và chính tả"),
    b("a1-cd7-doc-hieu", "hoc", "Đọc hiểu theo chủ đề"),
    b("a1-cd7-de-viet-2", "luyenDe", "Viết bài 2: bưu thiếp, lời mời"),
    b("a1-cd7-de-noi-2", "luyenDe", "Nói phần 2: đặt câu hỏi từ thẻ"),
    b("a1-cd7-on-lai", "tongKet", "Ôn lại Chủ đề 1 đến 6"),
    b("a1-cd7-kiem-tra", "tongKet", "Bài kiểm tra cuối chủ đề", { loai: "kiemTra", nguongDat: 0.5 }),
    b("a1-cd7-tu-danh-gia", "tongKet", "Tự đánh giá"),
    b("a1-cd7-tong-ket", "tongKet", "Phiếu tổng kết"),
  ],
};

const CD8 = {
  ma: "a1-cd8", ten: "Vêtements, santé", tenVi: "Quần áo, sức khoẻ",
  bai: [
    b("a1-cd8-tv-quan-ao", "hoc", "Quần áo"),
    b("a1-cd8-tv-phu-kien", "hoc", "Giày dép và phụ kiện"),
    b("a1-cd8-tv-ta-quan-ao", "hoc", "Tả quần áo: chất liệu, hoạ tiết"),
    b("a1-cd8-tv-cua-hang", "hoc", "Ở cửa hàng quần áo"),
    b("a1-cd8-tv-co-the", "hoc", "Cơ thể"),
    b("a1-cd8-tv-om", "hoc", "Khi bị ốm"),
    b("a1-cd8-tv-bac-si", "hoc", "Ở phòng khám và hiệu thuốc", { doiTuong: "TP" }),
    b("a1-cd8-tv-phong-y-te", "hoc", "Phòng y tế và giữ sức khoẻ", { doiTuong: "JR" }),
    b("a1-cd8-np-mettre", "hoc", "Động từ chỉ việc mặc và thử đồ (Mettre, porter, essayer)"),
    b("a1-cd8-np-avoir-mal", "hoc", "Cụm từ chỉ cảm giác và nhu cầu (Les expressions avec avoir)"),
    b("a1-cd8-np-so-sanh", "hoc", "Mức độ và so sánh hơn (Très, trop et le comparatif)"),
    b("a1-cd8-np-loi-khuyen", "hoc", "Lời khuyên và sự cần thiết (Il faut et devoir)"),
    b("a1-cd8-np-dai-tu", "hoc", "Đại từ bổ ngữ trực tiếp (Les pronoms COD)"),
    b("a1-cd8-giao-tiep", "hoc", "Giao tiếp: hội thoại, mẫu câu, đóng vai"),
    b("a1-cd8-ngu-am", "hoc", "Ngữ âm và chính tả"),
    b("a1-cd8-doc-hieu", "hoc", "Đọc hiểu theo chủ đề"),
    b("a1-cd8-de-nghe-4", "luyenDe", "Nghe bài 4: ghép tình huống với hình"),
    b("a1-cd8-de-noi-3", "luyenDe", "Nói phần 3: mua quần áo, mua thuốc"),
    b("a1-cd8-on-lai", "tongKet", "Ôn lại Chủ đề 1 đến 7"),
    b("a1-cd8-kiem-tra", "tongKet", "Bài kiểm tra cuối chủ đề", { loai: "kiemTra", nguongDat: 0.5 }),
    b("a1-cd8-tu-danh-gia", "tongKet", "Tự đánh giá"),
    b("a1-cd8-tong-ket", "tongKet", "Phiếu tổng kết"),
  ],
};

const CD9 = {
  ma: "a1-cd9", ten: "Projets", tenVi: "Dự định",
  bai: [
    b("a1-cd9-tv-thoi-gian", "hoc", "Các mốc thời gian"),
    b("a1-cd9-tv-le-hoi", "hoc", "Ngày lễ và sự kiện"),
    b("a1-cd9-tv-ky-nghi", "hoc", "Kỳ nghỉ và chỗ ở"),
    b("a1-cd9-tv-hanh-ly", "hoc", "Đồ mang đi du lịch"),
    b("a1-cd9-tv-hoat-dong", "hoc", "Hoạt động khi đi chơi xa"),
    b("a1-cd9-tv-du-dinh", "hoc", "Dự định và ước mơ"),
    b("a1-cd9-tv-cong-viec", "hoc", "Công việc sắp tới", { doiTuong: "TP" }),
    b("a1-cd9-tv-truong-hoc", "hoc", "Trường học, chuyến đi của lớp", { doiTuong: "JR" }),
    b("a1-cd9-np-futur-proche", "hoc", "Thì tương lai gần (Le futur proche)"),
    b("a1-cd9-np-thoi-gian", "hoc", "Cách diễn đạt thời gian (Les expressions de temps)"),
    b("a1-cd9-np-passe-avoir", "hoc", "Thì quá khứ kép với avoir (Le passé composé avec avoir)"),
    b("a1-cd9-np-passe-etre", "hoc", "Thì quá khứ kép với être (Le passé composé avec être)"),
    b("a1-cd9-np-mong-muon", "hoc", "Diễn đạt mong muốn và mục đích (Je voudrais, j'espère, pour)"),
    b("a1-cd9-giao-tiep", "hoc", "Giao tiếp: hội thoại, mẫu câu, đóng vai"),
    b("a1-cd9-ngu-am", "hoc", "Ngữ âm và chính tả"),
    b("a1-cd9-doc-hieu", "hoc", "Đọc hiểu theo chủ đề"),
    b("a1-cd9-de-viet-2", "luyenDe", "Viết bài 2: kể kỳ nghỉ, kể dự định"),
    b("a1-cd9-de-doc", "luyenDe", "Đọc bài 4: mẩu tin, bài báo ngắn"),
    b("a1-cd9-on-lai", "tongKet", "Ôn lại Chủ đề 1 đến 8"),
    b("a1-cd9-kiem-tra", "tongKet", "Bài kiểm tra cuối chủ đề", { loai: "kiemTra", nguongDat: 0.5 }),
    b("a1-cd9-tu-danh-gia", "tongKet", "Tự đánh giá"),
    b("a1-cd9-tong-ket", "tongKet", "Phiếu tổng kết"),
  ],
};

export const GIAO_TRINH_A1 = {
  cap: "A1",
  phan0: {
    ma: "a1-p0", ten: "Découvrir le DELF A1", tenVi: "Làm quen kỳ thi",
    bai: [
      b("a1-p0-delf-la-gi", "hoc", "DELF là gì?"),
      b("a1-p0-cau-truc", "hoc", "Cấu trúc đề thi DELF A1"),
      b("a1-p0-cham-diem", "hoc", "Cách chấm điểm và điều kiện đậu"),
      b("a1-p0-de-mau", "hoc", "Phân tích đề mẫu chính thức"),
      b("a1-p0-chien-luoc", "hoc", "Chiến lược làm bài"),
      b("a1-p0-ngay-thi", "hoc", "Ngày thi"),
      b("a1-p0-sinh-ton", "hoc", "Những câu tiếng Pháp cần biết trước khi học"),
      b("a1-p0-xep-lop", "tongKet", "Bài kiểm tra xếp lớp", { loai: "xepLop" }),
    ],
  },
  chang: [
    { ma: "a1-c1", ten: "Chặng 1", chuDe: [CD1, CD2, CD3],
      kiemTra: b("a1-c1-kiem-tra", "tongKet", "Kiểm tra giữa chặng 1", { loai: "kiemTra", nguongDat: 0.5, nguongKyNang: 0.2, soKyNang: 4 }) },
    { ma: "a1-c2", ten: "Chặng 2", chuDe: [CD4, CD5, CD6],
      kiemTra: b("a1-c2-kiem-tra", "tongKet", "Kiểm tra giữa chặng 2", { loai: "kiemTra", nguongDat: 0.5, nguongKyNang: 0.2, soKyNang: 4 }) },
    { ma: "a1-c3", ten: "Chặng 3", chuDe: [CD7, CD8, CD9],
      kiemTra: b("a1-c3-kiem-tra", "tongKet", "Kiểm tra giữa chặng 3", { loai: "kiemTra", nguongDat: 0.5, nguongKyNang: 0.2, soKyNang: 4 }) },
  ],
  khoiB: { ma: "a1-kb", ten: "Khối B", tenVi: "Luyện sâu từng kỹ năng", bai: [
    /* 25/12: đủ bốn kỹ năng (docs/dan-y-khoi-B-A1.md). `coSan` = bài MIỄN PHÍ có sẵn của cây kỹ năng
       (giáo trình A1 miễn phí toàn bộ nên không gắn bài VIP), đứng trước bài soạn riêng cho bài học. */
    bKb("a1-kb-nghe-1", "Nghe bài 1: số, giờ, giá, điện thoại", ["a1co01t4105i", "a1co02xa305j"]),
    bKb("a1-kb-nghe-2", "Nghe bài 2: thông báo nơi công cộng", ["nhapmur351gr014", "a1co15v5x05w"]),
    bKb("a1-kb-nghe-3", "Nghe bài 3: tin nhắn thoại", ["nhapmur34xv8013", "a1co10jna05r"]),
    bKb("a1-kb-nghe-4", "Nghe bài 4: ghép hội thoại với hình", ["a1co209vz061", "a1co21bsc062", "a1co25jk6066", "a1co26m0o067"]),
    b("a1-kb-nghe-do", "tongKet", "Bài kiểm tra Nghe: 20 phút, 25 điểm", { loai: "kiemTra", nguongDat: 0.5 }),
    bKb("a1-kb-doc-1", "Đọc bài 1: email, tin nhắn", ["a1ce0106z04j", "a1ce0207204k"]),
    bKb("a1-kb-doc-2", "Đọc bài 2: chỉ đường, bản đồ", ["a1ce0707204p", "a1ce0807204q"]),
    bKb("a1-kb-doc-3", "Đọc bài 3: áp phích, chương trình, quảng cáo", ["a1ce1207304u", "a1ce1307304v", "a1ce1707304z", "a1ce18073050"]),
    bKb("a1-kb-doc-4", "Đọc bài 4: mẩu tin và câu trả lời ngắn", ["a1ce22074054", "a1ce23074055"]),
    b("a1-kb-doc-do", "tongKet", "Bài kiểm tra Đọc: 30 phút, 25 điểm", { loai: "kiemTra", nguongDat: 0.5 }),
    bKb("a1-kb-viet-1", "Viết bài 1: điền phiếu", ["a1pe01ps904u", "a1pe02pse04v"]),
    bKb("a1-kb-viet-2", "Viết bài 2: tin nhắn ít nhất 40 từ", ["a1pe12psg055", "a1pe13psg056"]),
    bKb("a1-kb-viet-3", "Viết bài 2: mẫu câu giới thiệu, tả và kể", ["a1pe06psf04z", "a1pe07psf050"]),
    bKb("a1-kb-viet-4", "Tự sửa lỗi bài viết trước khi nộp", ["a1pe22psh05f"]),
    b("a1-kb-viet-do", "tongKet", "Bài kiểm tra Viết: 30 phút, 25 điểm", { loai: "kiemTra", nguongDat: 0.5 }),
    bKb("a1-kb-noi-1", "Nói phần 1: trả lời câu hỏi về bản thân", ["a1po017km044", "a1po027ko045"]),
    bKb("a1-kb-noi-2", "Nói phần 2: đặt câu hỏi từ thẻ", ["a1po077kp04a", "a1po087kp04b"]),
    bKb("a1-kb-noi-3", "Nói phần 3: đóng vai mua bán", ["a1po187kq04l", "a1po127kp04f", "a1po137kp04g"]),
    bKb("a1-kb-noi-4", "Phát âm: on và en, u và ou, phụ âm cuối, nối âm", ["a1po227kq04p"]),
    b("a1-kb-noi-do", "tongKet", "Bài kiểm tra Nói: ba phần, 25 điểm", { loai: "kiemTra", nguongDat: 0.5 }),
  ] },
  khoiC: { ma: "a1-kc", ten: "Khối C", tenVi: "Đề thi thử", bai: [] },
};

/* Mọi bài học (kể cả Khối B, C), để tra theo mã và để bộ kiểm duyệt. */
export const moiBai = (gt = GIAO_TRINH_A1) => [
  ...gt.phan0.bai,
  ...gt.chang.flatMap((ch) => [...ch.chuDe.flatMap((cd) => cd.bai), ...(ch.kiemTra ? [ch.kiemTra] : [])]),
  ...(gt.khoiB?.bai || []), ...(gt.khoiC?.bai || []),
];
