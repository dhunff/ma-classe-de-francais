/* Giáo trình ôn DELF A2 (27/12/2026, docs/khung-giao-trinh-A2.md). Cùng khuôn với a1/index.js; khác A1 ở
 * chỗ soạn THẲNG cho web, không qua file Word: phần đọc ở docP0.js, docCdN.js; bài tập ở
 * scripts/nhap/gtA2/*.mjs (máy dựng scripts/nhap/gt_a2.mjs, `--ids` sinh baiTapA2.js).
 *
 * Bài học: { ma, nhom, ten, loai?, khoi, baiTap: [id] | { TP, JR }, doiTuong: null | "TP" | "JR", nguongDat? }
 * `ma` là khoá lưu tiến độ: KHÔNG đổi sau khi phát hành. Chủ đề chưa có bài là « Đang soạn », không chặn
 * đường đi. Nội dung học không dùng « — »; check:giaotrinh canh. */
import { KHOI_P0 } from "./docP0.js";
import { KHOI_CD1 } from "./docCd1.js";
import { KHOI_CD1_KY_NANG } from "./docCd1KyNang.js";
import { KHOI_CD2 } from "./docCd2.js";
import { KHOI_CD2_KY_NANG } from "./docCd2KyNang.js";
import { KHOI_CD3 } from "./docCd3.js";
import { KHOI_CD3_KY_NANG } from "./docCd3KyNang.js";
import { KHOI_CD4 } from "./docCd4.js";
import { KHOI_CD4_KY_NANG } from "./docCd4KyNang.js";
import { KHOI_CD5 } from "./docCd5.js";
import { KHOI_CD5_KY_NANG } from "./docCd5KyNang.js";
import { KHOI_CD6 } from "./docCd6.js";
import { KHOI_CD6_KY_NANG } from "./docCd6KyNang.js";
import { KHOI_CD7 } from "./docCd7.js";
import { KHOI_CD7_KY_NANG } from "./docCd7KyNang.js";
import { KHOI_CD8 } from "./docCd8.js";
import { KHOI_CD8_KY_NANG } from "./docCd8KyNang.js";
import { KHOI_CD9 } from "./docCd9.js";
import { KHOI_CD9_KY_NANG } from "./docCd9KyNang.js";
import { KHOI_KT1 } from "./docKt1.js";
import { KHOI_KT2 } from "./docKt2.js";
import { KHOI_KT3 } from "./docKt3.js";
import { KHOI_KB_DOC } from "./docKhoiB.js";
import { KHOI_KB_VIET } from "./vietKhoiB.js";
import { KHOI_KB_NOI } from "./noiKhoiB.js";
import { KHOI_KB_NGHE } from "./ngheKhoiB.js";
import { BAI_TAP_A2 } from "./baiTapA2.js";

/* Cờ phát hành đặt ở ../phatHanh.js. Tắt thì học sinh thấy lại cây kỹ năng A2 như cũ. */
export { MO_GIAO_TRINH_A2 } from "../phatHanh.js";

const KHOI = { ...KHOI_P0, ...KHOI_CD1, ...KHOI_CD1_KY_NANG, ...KHOI_CD2, ...KHOI_CD2_KY_NANG, ...KHOI_CD3, ...KHOI_CD3_KY_NANG, ...KHOI_CD4, ...KHOI_CD4_KY_NANG, ...KHOI_CD5, ...KHOI_CD5_KY_NANG, ...KHOI_CD6, ...KHOI_CD6_KY_NANG, ...KHOI_CD7, ...KHOI_CD7_KY_NANG, ...KHOI_CD8, ...KHOI_CD8_KY_NANG, ...KHOI_CD9, ...KHOI_CD9_KY_NANG, ...KHOI_KT1, ...KHOI_KT2, ...KHOI_KT3, ...KHOI_KB_DOC, ...KHOI_KB_VIET, ...KHOI_KB_NOI, ...KHOI_KB_NGHE };
const b = (ma, nhom, ten, them = {}) => ({ ma, nhom, ten, khoi: KHOI[ma] || [], baiTap: BAI_TAP_A2[ma] || [], doiTuong: null, ...them });

/* Bài học Khối B: `coSan` = bài MIỄN PHÍ có sẵn của cây « Ôn theo kỹ năng » A2, đứng trước bài soạn riêng.
   Mã bắt buộc là a2-kb-<ky>-…: TrangKhoi và goiYKyNang đọc theo tiền tố này. */
const bKb = (ma, ten, coSan = []) => {
  const rieng = BAI_TAP_A2[ma];
  const baiTap = rieng && !Array.isArray(rieng) ? { TP: [...coSan, ...rieng.TP], JR: [...coSan, ...rieng.JR] } : [...coSan, ...(rieng || [])];
  return b(ma, "luyenDe", ten, { baiTap });
};
const kiemTraChang = (n) => b(`a2-c${n}-kiem-tra`, "tongKet", `Kiểm tra giữa chặng ${n}`, { loai: "kiemTra", nguongDat: 0.5, nguongKyNang: 0.2, soKyNang: 4 });

const CD1 = {
  ma: "a2-cd1", ten: "Portraits et rencontres", tenVi: "Con người và gặp gỡ",
  bai: [
    b("a2-cd1-tv-tinh-cach", "hoc", "Tính cách"),
    b("a2-cd1-tv-cam-xuc", "hoc", "Cảm xúc và tâm trạng"),
    b("a2-cd1-tv-quan-he", "hoc", "Các mối quan hệ"),
    b("a2-cd1-tv-cuoc-doi", "hoc", "Các giai đoạn cuộc đời", { doiTuong: "TP" }),
    b("a2-cd1-tv-dong-nghiep", "hoc", "Đồng nghiệp và công sở", { doiTuong: "TP" }),
    b("a2-cd1-tv-lam-quen", "hoc", "Làm quen", { doiTuong: "TP" }),
    b("a2-cd1-tv-ban-than", "hoc", "Bạn thân ở trường", { doiTuong: "JR" }),
    b("a2-cd1-tv-trai-he", "hoc", "Trại hè", { doiTuong: "JR" }),
    b("a2-cd1-tv-than-tuong", "hoc", "Thần tượng", { doiTuong: "JR" }),
    b("a2-cd1-np-bat-quy-tac", "hoc", "Thì hiện tại của động từ đuôi -ir, -re, -oir (Le présent des verbes en -ir, -re, -oir)"),
    b("a2-cd1-np-phan-than", "hoc", "Động từ phản thân ở thì hiện tại (Les verbes pronominaux au présent)"),
    b("a2-cd1-np-venir-de", "hoc", "Hiện tại tiếp diễn và quá khứ gần (Le présent progressif et le passé récent)"),
    b("a2-cd1-np-cau-hoi", "hoc", "Câu nghi vấn và từ để hỏi (L'interrogation et les mots interrogatifs)"),
    b("a2-cd1-np-tinh-tu", "hoc", "Giống, số và vị trí của tính từ (L'accord et la place des adjectifs)"),
    b("a2-cd1-giao-tiep", "hoc", "Giao tiếp: hội thoại, mẫu câu, đóng vai"),
    b("a2-cd1-ngu-am", "hoc", "Ngữ âm và chính tả"),
    b("a2-cd1-doc-hieu", "hoc", "Đọc hiểu theo chủ đề"),
    b("a2-cd1-de-noi-1", "luyenDe", "Nói phần 1: Entretien dirigé"),
    b("a2-cd1-de-nghe-4", "luyenDe", "Nghe bài 4: ghép hội thoại với tình huống"),
    b("a2-cd1-kiem-tra", "tongKet", "Bài kiểm tra cuối chủ đề", { loai: "kiemTra", nguongDat: 0.5 }),
    b("a2-cd1-tu-danh-gia", "tongKet", "Tự đánh giá"),
    b("a2-cd1-tong-ket", "tongKet", "Phiếu tổng kết"),
  ],
};
const CD2 = {
  ma: "a2-cd2", ten: "Souvenirs", tenVi: "Kỷ niệm",
  bai: [
    b("a2-cd2-tv-tuoi-tho", "hoc", "Tuổi thơ"),
    b("a2-cd2-tv-truong-cu", "hoc", "Trường cũ"),
    b("a2-cd2-tv-le-gia-dinh", "hoc", "Lễ và tiệc gia đình"),
    b("a2-cd2-tv-su-kien", "hoc", "Sự kiện đáng nhớ"),
    b("a2-cd2-tv-cam-nhan", "hoc", "Cảm nhận và ấn tượng"),
    b("a2-cd2-tv-moc-thoi-gian", "hoc", "Mốc thời gian trong quá khứ"),
    b("a2-cd2-np-pc", "hoc", "Thì quá khứ kép với avoir và être (Le passé composé)"),
    b("a2-cd2-np-hop-phan-tu", "hoc", "Động từ phản thân ở quá khứ kép (Les verbes pronominaux au passé composé)"),
    b("a2-cd2-np-imparfait", "hoc", "Thì quá khứ chưa hoàn thành (L'imparfait)"),
    b("a2-cd2-np-phoi-hop", "hoc", "Phối hợp hai thì quá khứ (Passé composé et imparfait)"),
    b("a2-cd2-np-il-y-a-depuis", "hoc", "Mốc và khoảng thời gian (Il y a, depuis, depuis que)"),
    b("a2-cd2-giao-tiep", "hoc", "Giao tiếp: hội thoại, mẫu câu, đóng vai"),
    b("a2-cd2-ngu-am", "hoc", "Ngữ âm và chính tả"),
    b("a2-cd2-doc-hieu", "hoc", "Đọc hiểu theo chủ đề"),
    b("a2-cd2-de-viet-1", "luyenDe", "Viết bài 1: kể một sự kiện, nêu cảm nhận"),
    b("a2-cd2-de-noi-2", "luyenDe", "Nói phần 2: Monologue suivi"),
    b("a2-cd2-de-doc-2", "luyenDe", "Đọc bài 2: thư và email"),
    b("a2-cd2-kiem-tra", "tongKet", "Bài kiểm tra cuối chủ đề", { loai: "kiemTra", nguongDat: 0.5 }),
    b("a2-cd2-tu-danh-gia", "tongKet", "Tự đánh giá"),
    b("a2-cd2-tong-ket", "tongKet", "Phiếu tổng kết"),
  ],
};
const CD3 = {
  ma: "a2-cd3", ten: "Chez moi et en ville", tenVi: "Nơi ở và thành phố",
  bai: [
    b("a2-cd3-tv-do-dac", "hoc", "Đồ đạc trong nhà"),
    b("a2-cd3-tv-khu-pho", "hoc", "Khu phố và thành phố"),
    b("a2-cd3-tv-dich-vu", "hoc", "Dịch vụ trong khu"),
    b("a2-cd3-tv-thue-nha", "hoc", "Tìm thuê nhà", { doiTuong: "TP" }),
    b("a2-cd3-tv-chu-nha", "hoc", "Sự cố và chủ nhà", { doiTuong: "TP" }),
    b("a2-cd3-tv-hang-xom", "hoc", "Hàng xóm", { doiTuong: "TP" }),
    b("a2-cd3-tv-phong-rieng", "hoc", "Phòng của tôi", { doiTuong: "JR" }),
    b("a2-cd3-tv-chuyen-nha", "hoc", "Chuyển nhà cùng gia đình", { doiTuong: "JR" }),
    b("a2-cd3-tv-quanh-truong", "hoc", "Quanh trường học", { doiTuong: "JR" }),
    b("a2-cd3-np-so-sanh", "hoc", "So sánh hơn, bằng, kém (Le comparatif)"),
    b("a2-cd3-np-so-sanh-nhat", "hoc", "So sánh nhất (Le superlatif)"),
    b("a2-cd3-np-dai-tu-y", "hoc", "Đại từ thay nơi chốn (Le pronom y)"),
    b("a2-cd3-np-qui-ou", "hoc", "Đại từ quan hệ (Les pronoms relatifs qui, où)"),
    b("a2-cd3-giao-tiep", "hoc", "Giao tiếp: hội thoại, mẫu câu, đóng vai"),
    b("a2-cd3-ngu-am", "hoc", "Ngữ âm và chính tả"),
    b("a2-cd3-doc-hieu", "hoc", "Đọc hiểu theo chủ đề"),
    b("a2-cd3-de-doc-1", "luyenDe", "Đọc bài 1: ghép người với quảng cáo, thông tin"),
    b("a2-cd3-de-noi-3", "luyenDe", "Nói phần 3: Exercice en interaction"),
    b("a2-cd3-kiem-tra", "tongKet", "Bài kiểm tra cuối chủ đề", { loai: "kiemTra", nguongDat: 0.5 }),
    b("a2-cd3-tu-danh-gia", "tongKet", "Tự đánh giá"),
    b("a2-cd3-tong-ket", "tongKet", "Phiếu tổng kết"),
  ],
};
const CD4 = {
  ma: "a2-cd4", ten: "Cuisine et achats", tenVi: "Nấu ăn và mua sắm",
  bai: [
    b("a2-cd4-tv-cong-thuc", "hoc", "Công thức nấu ăn"),
    b("a2-cd4-tv-dung-cu", "hoc", "Dụng cụ bếp"),
    b("a2-cd4-tv-nha-hang", "hoc", "Ở nhà hàng"),
    b("a2-cd4-tv-mua-hang", "hoc", "Mua hàng"),
    b("a2-cd4-tv-doi-tra", "hoc", "Trả tiền, đổi trả hàng"),
    b("a2-cd4-tv-moi-khach", "hoc", "Mời khách đến ăn tối", { doiTuong: "TP" }),
    b("a2-cd4-tv-cang-tin", "hoc", "Căng tin và tiền tiêu vặt", { doiTuong: "JR" }),
    b("a2-cd4-np-mao-tu", "hoc", "Mạo từ và khi nào bỏ mạo từ (Les articles et l'absence d'article)"),
    b("a2-cd4-np-so-luong", "hoc", "Cách nói số lượng (L'expression de la quantité)"),
    b("a2-cd4-np-en", "hoc", "Đại từ thay số lượng (Le pronom en)"),
    b("a2-cd4-np-en-le", "hoc", "Phân biệt hai loại đại từ bổ ngữ (En ou le, la, les)"),
    b("a2-cd4-np-phu-dinh", "hoc", "Các dạng phủ định (La négation)"),
    b("a2-cd4-giao-tiep", "hoc", "Giao tiếp: hội thoại, mẫu câu, đóng vai"),
    b("a2-cd4-ngu-am", "hoc", "Ngữ âm và chính tả"),
    b("a2-cd4-doc-hieu", "hoc", "Đọc hiểu theo chủ đề"),
    b("a2-cd4-de-noi-3", "luyenDe", "Nói phần 3: ở cửa hàng, ở nhà hàng"),
    b("a2-cd4-de-doc-3", "luyenDe", "Đọc bài 3: công thức, hướng dẫn"),
    b("a2-cd4-kiem-tra", "tongKet", "Bài kiểm tra cuối chủ đề", { loai: "kiemTra", nguongDat: 0.5 }),
    b("a2-cd4-tu-danh-gia", "tongKet", "Tự đánh giá"),
    b("a2-cd4-tong-ket", "tongKet", "Phiếu tổng kết"),
  ],
};
const CD5 = {
  ma: "a2-cd5", ten: "Voyages", tenVi: "Du lịch",
  bai: [
    b("a2-cd5-tv-phuong-tien", "hoc", "Phương tiện đi lại"),
    b("a2-cd5-tv-dat-ve", "hoc", "Đặt vé"),
    b("a2-cd5-tv-thoi-tiet", "hoc", "Thời tiết"),
    b("a2-cd5-tv-thien-nhien", "hoc", "Cảnh thiên nhiên"),
    b("a2-cd5-tv-truc-trac", "hoc", "Trục trặc khi đi"),
    b("a2-cd5-tv-khach-san", "hoc", "Đặt khách sạn", { doiTuong: "TP" }),
    b("a2-cd5-tv-tu-tuc", "hoc", "Du lịch tự túc", { doiTuong: "TP" }),
    b("a2-cd5-tv-gia-dinh-di", "hoc", "Chuyến đi cùng gia đình", { doiTuong: "JR" }),
    b("a2-cd5-tv-da-ngoai", "hoc", "Dã ngoại cùng trường", { doiTuong: "JR" }),
    b("a2-cd5-np-futur-simple", "hoc", "Thì tương lai đơn: động từ đều (Le futur simple des verbes réguliers)"),
    b("a2-cd5-np-futur-bat-quy-tac", "hoc", "Thì tương lai đơn: động từ bất quy tắc (Le futur simple des verbes irréguliers)"),
    b("a2-cd5-np-gioi-tu-noi", "hoc", "Giới từ với nước và thành phố (Les prépositions avec les pays et les villes)"),
    b("a2-cd5-np-quand-futur", "hoc", "Mệnh đề thời gian ở tương lai (Quand, dès que et le futur)"),
    b("a2-cd5-np-khoang-thoi-gian", "hoc", "Giới từ chỉ khoảng thời gian (Pendant, pour, en, dans)"),
    b("a2-cd5-giao-tiep", "hoc", "Giao tiếp: hội thoại, mẫu câu, đóng vai"),
    b("a2-cd5-ngu-am", "hoc", "Ngữ âm và chính tả"),
    b("a2-cd5-doc-hieu", "hoc", "Đọc hiểu theo chủ đề"),
    b("a2-cd5-de-nghe-1", "luyenDe", "Nghe bài 1: thông báo công cộng"),
    b("a2-cd5-de-viet-1", "luyenDe", "Viết bài 1: kể một chuyến đi"),
    b("a2-cd5-kiem-tra", "tongKet", "Bài kiểm tra cuối chủ đề", { loai: "kiemTra", nguongDat: 0.5 }),
    b("a2-cd5-tu-danh-gia", "tongKet", "Tự đánh giá"),
    b("a2-cd5-tong-ket", "tongKet", "Phiếu tổng kết"),
  ],
};
const CD6 = {
  ma: "a2-cd6", ten: "Santé et sport", tenVi: "Sức khoẻ và thể thao",
  bai: [
    b("a2-cd6-tv-co-the", "hoc", "Cơ thể"),
    b("a2-cd6-tv-trieu-chung", "hoc", "Triệu chứng, đau ốm"),
    b("a2-cd6-tv-thoi-quen", "hoc", "Thói quen tốt"),
    b("a2-cd6-tv-mon-the-thao", "hoc", "Môn thể thao"),
    b("a2-cd6-tv-tai-nan", "hoc", "Tai nạn nhỏ"),
    b("a2-cd6-tv-kham-benh", "hoc", "Đi khám bệnh", { doiTuong: "TP" }),
    b("a2-cd6-tv-hieu-thuoc", "hoc", "Ở hiệu thuốc", { doiTuong: "TP" }),
    b("a2-cd6-tv-phong-y-te", "hoc", "Phòng y tế trường", { doiTuong: "JR" }),
    b("a2-cd6-tv-cau-lac-bo", "hoc", "Câu lạc bộ thể thao", { doiTuong: "JR" }),
    b("a2-cd6-np-menh-lenh", "hoc", "Mệnh lệnh thức với đại từ (L'impératif et les pronoms)"),
    b("a2-cd6-np-loi-khuyen", "hoc", "Lời khuyên và sự bắt buộc (Le conseil et l'obligation)"),
    b("a2-cd6-np-coi", "hoc", "Đại từ bổ ngữ gián tiếp (Les pronoms COI)"),
    b("a2-cd6-np-hai-dai-tu", "hoc", "Hai đại từ đi liền nhau (Les doubles pronoms)"),
    b("a2-cd6-np-trang-tu", "hoc", "Trạng từ: cấu tạo và vị trí (Les adverbes)"),
    b("a2-cd6-giao-tiep", "hoc", "Giao tiếp: hội thoại, mẫu câu, đóng vai"),
    b("a2-cd6-ngu-am", "hoc", "Ngữ âm và chính tả"),
    b("a2-cd6-doc-hieu", "hoc", "Đọc hiểu theo chủ đề"),
    b("a2-cd6-de-doc-3", "luyenDe", "Đọc bài 3: chỉ dẫn, nội quy"),
    b("a2-cd6-de-nghe-2", "luyenDe", "Nghe bài 2: tin nhắn thoại"),
    b("a2-cd6-kiem-tra", "tongKet", "Bài kiểm tra cuối chủ đề", { loai: "kiemTra", nguongDat: 0.5 }),
    b("a2-cd6-tu-danh-gia", "tongKet", "Tự đánh giá"),
    b("a2-cd6-tong-ket", "tongKet", "Phiếu tổng kết"),
  ],
};
const CD7 = {
  ma: "a2-cd7", ten: "Études et travail", tenVi: "Học tập và công việc",
  bai: [
    b("a2-cd7-tv-thu-tu", "hoc", "Thư từ, email"),
    b("a2-cd7-tv-nghe", "hoc", "Nghề nghiệp", { doiTuong: "TP" }),
    b("a2-cd7-tv-tim-viec", "hoc", "Tìm việc", { doiTuong: "TP" }),
    b("a2-cd7-tv-cong-so", "hoc", "Ở công sở", { doiTuong: "TP" }),
    b("a2-cd7-tv-hen-gap", "hoc", "Hẹn gặp", { doiTuong: "TP" }),
    b("a2-cd7-tv-truong", "hoc", "Trường học", { doiTuong: "JR" }),
    b("a2-cd7-tv-mon-hoc", "hoc", "Môn học", { doiTuong: "JR" }),
    b("a2-cd7-tv-huong-nghiep", "hoc", "Nghề mơ ước", { doiTuong: "JR" }),
    b("a2-cd7-tv-xin-phep", "hoc", "Xin phép thầy cô", { doiTuong: "JR" }),
    b("a2-cd7-np-lich-su", "hoc", "Thức điều kiện để nói lịch sự (Le conditionnel de politesse)"),
    b("a2-cd7-np-que", "hoc", "Đại từ quan hệ với que (Les pronoms relatifs qui, que, où)"),
    b("a2-cd7-np-cau-hoi", "hoc", "Tính từ, đại từ nghi vấn và đảo ngữ (Quel, lequel et l'inversion)"),
    b("a2-cd7-np-ce-mon", "hoc", "Tính từ chỉ định và sở hữu (Les adjectifs démonstratifs et possessifs)"),
    b("a2-cd7-np-le-mien", "hoc", "Đại từ sở hữu (Les pronoms possessifs)"),
    b("a2-cd7-giao-tiep", "hoc", "Giao tiếp: hội thoại, mẫu câu, đóng vai"),
    b("a2-cd7-ngu-am", "hoc", "Ngữ âm và chính tả"),
    b("a2-cd7-doc-hieu", "hoc", "Đọc hiểu theo chủ đề"),
    b("a2-cd7-de-viet-2", "luyenDe", "Viết bài 2: mời, cảm ơn, xin lỗi, trả lời"),
    b("a2-cd7-de-noi-2", "luyenDe", "Nói phần 2: công việc, trường lớp"),
    b("a2-cd7-de-doc-2", "luyenDe", "Đọc bài 2: email công việc, nhà trường"),
    b("a2-cd7-kiem-tra", "tongKet", "Bài kiểm tra cuối chủ đề", { loai: "kiemTra", nguongDat: 0.5 }),
    b("a2-cd7-tu-danh-gia", "tongKet", "Tự đánh giá"),
    b("a2-cd7-tong-ket", "tongKet", "Phiếu tổng kết"),
  ],
};
const CD8 = {
  ma: "a2-cd8", ten: "Culture et médias", tenVi: "Văn hoá và truyền thông",
  bai: [
    b("a2-cd8-tv-phim", "hoc", "Phim ảnh"),
    b("a2-cd8-tv-sach", "hoc", "Sách"),
    b("a2-cd8-tv-am-nhac", "hoc", "Âm nhạc"),
    b("a2-cd8-tv-di-choi", "hoc", "Đi chơi, xem biểu diễn"),
    b("a2-cd8-tv-mang-xa-hoi", "hoc", "Mạng xã hội"),
    b("a2-cd8-tv-cong-nghe", "hoc", "Đồ công nghệ"),
    b("a2-cd8-tv-bao-chi", "hoc", "Báo chí, truyền hình", { doiTuong: "TP" }),
    b("a2-cd8-tv-tro-choi", "hoc", "Trò chơi, truyện tranh", { doiTuong: "JR" }),
    b("a2-cd8-np-y-kien", "hoc", "Nêu ý kiến (L'expression de l'opinion)"),
    b("a2-cd8-np-celui", "hoc", "Đại từ chỉ định (Les pronoms démonstratifs)"),
    b("a2-cd8-np-ne-que", "hoc", "Câu chỉ sự giới hạn (La restriction ne... que)"),
    b("a2-cd8-np-ne-pas", "hoc", "Phủ định động từ nguyên mẫu (La négation de l'infinitif)"),
    b("a2-cd8-np-nhan-manh", "hoc", "Lối nhấn mạnh (La mise en relief)"),
    b("a2-cd8-giao-tiep", "hoc", "Giao tiếp: hội thoại, mẫu câu, đóng vai"),
    b("a2-cd8-ngu-am", "hoc", "Ngữ âm và chính tả"),
    b("a2-cd8-doc-hieu", "hoc", "Đọc hiểu theo chủ đề"),
    b("a2-cd8-de-nghe-3", "luyenDe", "Nghe bài 3: radio, phỏng vấn ngắn"),
    b("a2-cd8-de-viet-2", "luyenDe", "Viết bài 2: trả lời lời mời"),
    b("a2-cd8-kiem-tra", "tongKet", "Bài kiểm tra cuối chủ đề", { loai: "kiemTra", nguongDat: 0.5 }),
    b("a2-cd8-tu-danh-gia", "tongKet", "Tự đánh giá"),
    b("a2-cd8-tong-ket", "tongKet", "Phiếu tổng kết"),
  ],
};
const CD9 = {
  ma: "a2-cd9", ten: "Planète et projets", tenVi: "Môi trường và dự định",
  bai: [
    b("a2-cd9-tv-rac", "hoc", "Rác và tái chế"),
    b("a2-cd9-tv-tiet-kiem", "hoc", "Tiết kiệm điện, nước"),
    b("a2-cd9-tv-thien-nhien", "hoc", "Thiên nhiên, cây cối, con vật"),
    b("a2-cd9-tv-o-nhiem", "hoc", "Môi trường và khí hậu"),
    b("a2-cd9-tv-tinh-nguyen", "hoc", "Hoạt động tình nguyện"),
    b("a2-cd9-tv-uoc-mo", "hoc", "Ước mơ và dự định"),
    b("a2-cd9-tv-tieu-dung", "hoc", "Mua sắm và đi lại thân thiện với môi trường", { doiTuong: "TP" }),
    b("a2-cd9-tv-truong-xanh", "hoc", "Trường học xanh", { doiTuong: "JR" }),
    b("a2-cd9-np-nguyen-nhan", "hoc", "Mệnh đề chỉ nguyên nhân (La cause : parce que, comme)"),
    b("a2-cd9-np-nho-vi", "hoc", "Giới từ chỉ nguyên nhân (À cause de, grâce à)"),
    b("a2-cd9-np-he-qua", "hoc", "Hệ quả (La conséquence)"),
    b("a2-cd9-np-muc-dich", "hoc", "Mục đích (Le but)"),
    b("a2-cd9-np-si", "hoc", "Câu điều kiện có thể xảy ra (L'hypothèse avec si)"),
    b("a2-cd9-giao-tiep", "hoc", "Giao tiếp: hội thoại, mẫu câu, đóng vai"),
    b("a2-cd9-ngu-am", "hoc", "Ngữ âm và chính tả"),
    b("a2-cd9-doc-hieu", "hoc", "Đọc hiểu theo chủ đề"),
    b("a2-cd9-de-noi-2", "luyenDe", "Nói phần 2: dự định, thói quen sống xanh"),
    b("a2-cd9-de-doc-4", "luyenDe", "Đọc bài 4: bài báo ngắn"),
    b("a2-cd9-kiem-tra", "tongKet", "Bài kiểm tra cuối chủ đề", { loai: "kiemTra", nguongDat: 0.5 }),
    b("a2-cd9-tu-danh-gia", "tongKet", "Tự đánh giá"),
    b("a2-cd9-tong-ket", "tongKet", "Phiếu tổng kết"),
  ],
};

export const GIAO_TRINH_A2 = {
  cap: "A2",
  choXuatBan: true, // bài tập còn nháp thì bài học hiện « Đang soạn » (tienTrinhGiaoTrinh.js)
  phan0: {
    ma: "a2-p0", ten: "Découvrir le DELF A2", tenVi: "Làm quen với kỳ thi",
    bai: [
      b("a2-p0-khac-a1", "hoc", "Từ A1 lên A2: khác gì?"),
      b("a2-p0-cau-truc", "hoc", "Cấu trúc đề thi"),
      b("a2-p0-cham-diem", "hoc", "Cách chấm điểm, cách tính đậu"),
      b("a2-p0-nghe-doc", "hoc", "Chiến lược Nghe và Đọc"),
      b("a2-p0-viet-noi", "hoc", "Chiến lược Viết và Nói"),
      b("a2-p0-ngay-thi", "hoc", "Ngày thi"),
      b("a2-p0-xep-lop", "tongKet", "Bài kiểm tra xếp lớp", { loai: "xepLop" }),
    ],
  },
  chang: [
    { ma: "a2-c1", ten: "Chặng 1", tenVi: "Kể về mình", kiemTra: kiemTraChang(1),
      chuDe: [CD1, CD2, CD3] },
    { ma: "a2-c2", ten: "Chặng 2", tenVi: "Xoay xở trong đời sống", kiemTra: kiemTraChang(2),
      chuDe: [CD4, CD5, CD6] },
    { ma: "a2-c3", ten: "Chặng 3", tenVi: "Tham gia vào xã hội", kiemTra: kiemTraChang(3),
      chuDe: [CD7, CD8, CD9] },
  ],
  khoiB: { ma: "a2-kb", ten: "Khối B", tenVi: "Luyện sâu từng kỹ năng", bai: [
    /* 28/12, docs/dan-y-khoi-B-A2.md: Đọc làm trước, rồi Viết, Nói, Nghe. */
    bKb("a2-kb-doc-1", "Đọc bài 1: ghép người với thông tin", ["lo25mvg3fe85026", "a2ce051sw03p"]),
    bKb("a2-kb-doc-2", "Đọc bài 2: thư và email", ["nhapmuof28x103u", "lo25mvg3fe8101y", "lo25mvg3fe86027", "a2ce121sy03w"]),
    bKb("a2-kb-doc-3", "Đọc bài 3: hướng dẫn, nội quy", ["lo25mvg3fe85023", "lo25mvg3fe8401z", "lo25mvg3fe84021"]),
    bKb("a2-kb-doc-4", "Đọc bài 4: bài báo, Vrai / Faux", ["lo25mvg3fe84022", "lo25mvg3fe85025", "a2ce131sy03x"]),
    b("a2-kb-doc-do", "tongKet", "Bài kiểm tra Đọc: 30 phút, 25 điểm", { loai: "kiemTra", nguongDat: 0.5 }),
    bKb("a2-kb-viet-1", "Viết bài 1: kể một sự kiện", ["a2pe01pgz03j", "a2pe02ph003k"]),
    bKb("a2-kb-viet-2", "Viết bài 1: nêu cảm nhận và lý do", ["a2pe07ph103p"]),
    bKb("a2-kb-viet-3", "Viết bài 2: trả lời thư, tin nhắn", ["a2pe11ph203t", "a2pe12ph203u", "a2pe16ph403y"]),
    bKb("a2-kb-viet-4", "Tự sửa lỗi bài viết trước khi nộp", ["nhapmuof28x003s", "a2pe24ph5046"]),
    b("a2-kb-viet-do", "tongKet", "Bài kiểm tra Viết: 45 phút, 25 điểm", { loai: "kiemTra", nguongDat: 0.5 }),
    bKb("a2-kb-noi-1", "Nói phần 1: tự giới thiệu, trả lời câu hỏi", ["a2po016lb01r", "a2po028oq01s"]),
    bKb("a2-kb-noi-2", "Nói phần 2: nói một mình khoảng 2 phút", ["a2po07hhh01x", "a2po08hhq01y", "a2po09hhr01z"]),
    bKb("a2-kb-noi-3", "Nói phần 3: đóng vai, cùng bàn kế hoạch", ["a2po14hhs024", "a2po15hht025", "a2po16hht026"]),
    bKb("a2-kb-noi-4", "Cách dùng 10 phút chuẩn bị và luyện phát âm"),
    b("a2-kb-noi-do", "tongKet", "Bài kiểm tra Nói: ba phần, 25 điểm", { loai: "kiemTra", nguongDat: 0.5 }),
    bKb("a2-kb-nghe-1", "Nghe bài 1: thông báo nơi công cộng", ["a2co01ttd05f", "a2co02txs05g"]),
    bKb("a2-kb-nghe-2", "Nghe bài 2: tin nhắn thoại, bản tin ngắn", ["a2co07uoh05l", "a2co08uts05m"]),
    bKb("a2-kb-nghe-3", "Nghe bài 3: phỏng vấn trên radio", ["a2co13vkl05r", "a2co14vr605s"]),
    bKb("a2-kb-nghe-4", "Nghe bài 4: ghép hội thoại với tình huống", ["a2co19wnr05x", "a2co23729061", "a2co24a3h062"]),
    b("a2-kb-nghe-do", "tongKet", "Bài kiểm tra Nghe: bốn bài như đề, 25 điểm", { loai: "kiemTra", nguongDat: 0.5 }),
  ] },
  khoiC: { ma: "a2-kc", ten: "Khối C", tenVi: "Đề thi thử", bai: [] },
};

export function moiBai(gt = GIAO_TRINH_A2) {
  return [...gt.phan0.bai, ...gt.chang.flatMap((ch) => [...ch.chuDe.flatMap((cd) => cd.bai), ch.kiemTra]), ...gt.khoiB.bai, ...gt.khoiC.bai];
}
