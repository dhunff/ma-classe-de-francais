/* Giáo trình ôn DELF B1 (28/12/2026, docs/khung-giao-trinh-B1.md). Cùng khuôn với a2/index.js: phần đọc ở
 * docP0.js, docCdN.js, docCdNKyNang.js; bài tập ở scripts/nhap/gtB1/*.mjs (máy dựng scripts/nhap/gt_b1.mjs,
 * `--ids` sinh baiTapB1.js).
 *
 * Khác A2: mỗi chủ đề có thêm bài « Nói và viết có lập luận » (…-lap-luan); lời giải bài tập bằng tiếng Pháp.
 * `ma` là khoá lưu tiến độ: KHÔNG đổi sau khi phát hành. Chủ đề chưa có bài là « Đang soạn », không chặn
 * đường đi. Nội dung học không dùng « — »; check:giaotrinh canh. */
import { KHOI_P0 } from "./docP0.js";
import { KHOI_CD1 } from "./docCd1.js";
import { KHOI_CD1_KY_NANG } from "./docCd1KyNang.js";
import { KHOI_CD2 } from "./docCd2.js";
import { KHOI_CD2_KY_NANG } from "./docCd2KyNang.js";
import { KHOI_CD3 } from "./docCd3.js";
import { KHOI_CD3_KY_NANG } from "./docCd3KyNang.js";
import { BAI_TAP_B1 } from "./baiTapB1.js";

/* Cờ phát hành đặt ở ../phatHanh.js. Tắt thì học sinh thấy cây kỹ năng B1 như cũ. */
export { MO_GIAO_TRINH_B1 } from "../phatHanh.js";

const KHOI = { ...KHOI_P0, ...KHOI_CD1, ...KHOI_CD1_KY_NANG, ...KHOI_CD2, ...KHOI_CD2_KY_NANG, ...KHOI_CD3, ...KHOI_CD3_KY_NANG };
const b = (ma, nhom, ten, them = {}) => ({ ma, nhom, ten, khoi: KHOI[ma] || [], baiTap: BAI_TAP_B1[ma] || [], doiTuong: null, ...them });
const kiemTraChang = (n) => b(`b1-c${n}-kiem-tra`, "tongKet", `Kiểm tra giữa chặng ${n}`, { loai: "kiemTra", nguongDat: 0.5, nguongKyNang: 0.2, soKyNang: 4 });
const chuaSoan = (n, ten, tenVi) => ({ ma: `b1-cd${n}`, ten, tenVi, bai: [] });

const CD1 = {
  ma: "b1-cd1", ten: "Parcours de vie", tenVi: "Chặng đường đời",
  bai: [
    b("b1-cd1-tv-tinh-cach", "hoc", "Tính cách và cách ứng xử"),
    b("b1-cd1-tv-buoc-ngoat", "hoc", "Những bước ngoặt trong đời"),
    b("b1-cd1-tv-thanh-cong", "hoc", "Thành công và thất bại"),
    b("b1-cd1-tv-cam-xuc", "hoc", "Từ chỉ cảm xúc"),
    b("b1-cd1-tv-doi-nghe", "hoc", "Thay đổi nghề nghiệp", { doiTuong: "TP" }),
    b("b1-cd1-tv-xa-que", "hoc", "Sống xa quê", { doiTuong: "TP" }),
    b("b1-cd1-tv-chuyen-truong", "hoc", "Chuyển trường", { doiTuong: "JR" }),
    b("b1-cd1-tv-tinh-ban", "hoc", "Tình bạn", { doiTuong: "JR" }),
    b("b1-cd1-np-hien-tai", "hoc", "Các giá trị của thì hiện tại (Les valeurs du présent)"),
    b("b1-cd1-np-pc-imparfait", "hoc", "Hai thì quá khứ trong bài kể dài (Passé composé et imparfait)"),
    b("b1-cd1-np-plus-que-parfait", "hoc", "Thì tiền quá khứ (Le plus-que-parfait)"),
    b("b1-cd1-np-cau-hoi", "hoc", "Câu hỏi đảo ngữ và câu hỏi phủ định (L'inversion et l'interro-négation)"),
    b("b1-cd1-lap-luan", "hoc", "Nói và viết có lập luận: ý kiến, lý do, ví dụ"),
    b("b1-cd1-giao-tiep", "hoc", "Giao tiếp: hội thoại, mẫu câu, đóng vai"),
    b("b1-cd1-ngu-am", "hoc", "Ngữ âm và chính tả"),
    b("b1-cd1-doc-hieu", "hoc", "Đọc hiểu theo chủ đề"),
    b("b1-cd1-de-noi-1", "luyenDe", "Nói phần 1: Entretien dirigé"),
    b("b1-cd1-de-viet", "luyenDe", "Viết: kể một trải nghiệm và nêu cảm nhận"),
    b("b1-cd1-kiem-tra", "tongKet", "Bài kiểm tra cuối chủ đề", { loai: "kiemTra", nguongDat: 0.5 }),
    b("b1-cd1-tu-danh-gia", "tongKet", "Tự đánh giá"),
    b("b1-cd1-tong-ket", "tongKet", "Phiếu tổng kết"),
  ],
};

const CD2 = {
  ma: "b1-cd2", ten: "Vivre ensemble", tenVi: "Sống cùng nhau",
  bai: [
    b("b1-cd2-tv-gia-dinh", "hoc", "Gia đình và những mối gắn bó"),
    b("b1-cd2-tv-hang-xom", "hoc", "Hàng xóm láng giềng"),
    b("b1-cd2-tv-viec-nha", "hoc", "Chia việc nhà"),
    b("b1-cd2-tv-hoa-giai", "hoc", "Bất đồng và hoà giải"),
    b("b1-cd2-tv-o-ghep", "hoc", "Ở ghép và thuê nhà", { doiTuong: "TP" }),
    b("b1-cd2-tv-chung-cu", "hoc", "Cuộc sống trong chung cư", { doiTuong: "TP" }),
    b("b1-cd2-tv-cha-me", "hoc", "Cha mẹ và anh chị em", { doiTuong: "JR" }),
    b("b1-cd2-tv-noi-quy", "hoc", "Nội quy và chung sống ở trường", { doiTuong: "JR" }),
    b("b1-cd2-np-cod-coi", "hoc", "Đại từ bổ ngữ trực tiếp và gián tiếp (Les pronoms COD et COI)"),
    b("b1-cd2-np-en-y", "hoc", "Đại từ trạng ngữ và đại từ trung tính (Les pronoms en, y et le neutre)"),
    b("b1-cd2-np-menh-lenh", "hoc", "Đại từ trong câu mệnh lệnh (Les pronoms à l'impératif)"),
    b("b1-cd2-np-conditionnel", "hoc", "Thức điều kiện để nhờ, khuyên, đề nghị (Le conditionnel présent)"),
    b("b1-cd2-lap-luan", "hoc", "Nói và viết có lập luận: đề nghị và nhượng bộ"),
    b("b1-cd2-giao-tiep", "hoc", "Giao tiếp: hội thoại, mẫu câu, đóng vai"),
    b("b1-cd2-ngu-am", "hoc", "Ngữ âm và chính tả"),
    b("b1-cd2-doc-hieu", "hoc", "Đọc hiểu theo chủ đề"),
    b("b1-cd2-de-noi-2", "luyenDe", "Nói phần 2: Exercice en interaction"),
    b("b1-cd2-de-nghe-1", "luyenDe", "Nghe bài 1: hội thoại đời thường"),
    b("b1-cd2-kiem-tra", "tongKet", "Bài kiểm tra cuối chủ đề", { loai: "kiemTra", nguongDat: 0.5 }),
    b("b1-cd2-tu-danh-gia", "tongKet", "Tự đánh giá"),
    b("b1-cd2-tong-ket", "tongKet", "Phiếu tổng kết"),
  ],
};

const CD3 = {
  ma: "b1-cd3", ten: "Voyager autrement", tenVi: "Du lịch kiểu khác",
  bai: [
    b("b1-cd3-tv-luu-tru", "hoc", "Chỗ ở khi đi xa"),
    b("b1-cd3-tv-co-trach-nhiem", "hoc", "Du lịch có trách nhiệm"),
    b("b1-cd3-tv-khac-biet", "hoc", "Khác biệt văn hoá"),
    b("b1-cd3-tv-su-co", "hoc", "Sự cố và khiếu nại"),
    b("b1-cd3-tv-tu-to-chuc", "hoc", "Tự tổ chức chuyến đi", { doiTuong: "TP" }),
    b("b1-cd3-tv-trao-doi", "hoc", "Trao đổi học sinh", { doiTuong: "JR" }),
    b("b1-cd3-np-tuong-lai", "hoc", "Tương lai gần và tương lai đơn (Futur proche et futur simple)"),
    b("b1-cd3-np-futur-anterieur", "hoc", "Thì tiền tương lai (Le futur antérieur)"),
    b("b1-cd3-np-thoi-gian", "hoc", "Giới từ và liên từ chỉ thời gian (Les prépositions et conjonctions de temps)"),
    b("b1-cd3-np-tinh-tu", "hoc", "Vị trí và nghĩa của tính từ (La place et le sens des adjectifs)"),
    b("b1-cd3-lap-luan", "hoc", "Nói và viết có lập luận: so sánh hai lựa chọn"),
    b("b1-cd3-giao-tiep", "hoc", "Giao tiếp: hội thoại, mẫu câu, đóng vai"),
    b("b1-cd3-ngu-am", "hoc", "Ngữ âm và chính tả"),
    b("b1-cd3-doc-hieu", "hoc", "Đọc hiểu theo chủ đề"),
    b("b1-cd3-de-doc-1", "luyenDe", "Đọc bài 1: bảng OUI, NON"),
    b("b1-cd3-de-viet", "luyenDe", "Viết: thư khiếu nại, email kể chuyến đi"),
    b("b1-cd3-kiem-tra", "tongKet", "Bài kiểm tra cuối chủ đề", { loai: "kiemTra", nguongDat: 0.5 }),
    b("b1-cd3-tu-danh-gia", "tongKet", "Tự đánh giá"),
    b("b1-cd3-tong-ket", "tongKet", "Phiếu tổng kết"),
  ],
};

export const GIAO_TRINH_B1 = {
  cap: "B1",
  choXuatBan: true, // bài tập còn nháp thì bài học hiện « Đang soạn » (tienTrinhGiaoTrinh.js)
  phan0: {
    ma: "b1-p0", ten: "Découvrir le DELF B1", tenVi: "Làm quen với kỳ thi",
    bai: [
      b("b1-p0-khac-a2", "hoc", "Từ A2 lên B1: khác gì?"),
      b("b1-p0-cau-truc", "hoc", "Cấu trúc đề thi"),
      b("b1-p0-cham-diem", "hoc", "Cách chấm điểm, cách tính đậu"),
      b("b1-p0-nghe-doc", "hoc", "Chiến lược Nghe và Đọc"),
      b("b1-p0-viet-noi", "hoc", "Chiến lược Viết và Nói"),
      b("b1-p0-ngay-thi", "hoc", "Ngày thi"),
      b("b1-p0-xep-lop", "tongKet", "Bài kiểm tra xếp lớp", { loai: "xepLop" }),
    ],
  },
  chang: [
    { ma: "b1-c1", ten: "Chặng 1", tenVi: "Kể lại và xử lý tình huống", kiemTra: kiemTraChang(1),
      chuDe: [CD1, CD2, CD3] },
    { ma: "b1-c2", ten: "Chặng 2", tenVi: "Nêu ý kiến", kiemTra: kiemTraChang(2),
      chuDe: [chuaSoan(4, "Études et travail", "Học tập và công việc"), chuaSoan(5, "Santé et bien-être", "Sức khoẻ và cân bằng"), chuaSoan(6, "Médias et numérique", "Truyền thông và công nghệ số")] },
    { ma: "b1-c3", ten: "Chặng 3", tenVi: "Lập luận", kiemTra: kiemTraChang(3),
      chuDe: [chuaSoan(7, "Consommer autrement", "Tiêu dùng"), chuaSoan(8, "Environnement et ville", "Môi trường và thành phố"), chuaSoan(9, "Culture et société", "Văn hoá và xã hội")] },
  ],
  khoiB: { ma: "b1-kb", ten: "Khối B", tenVi: "Luyện sâu từng kỹ năng", bai: [] },
  khoiC: { ma: "b1-kc", ten: "Khối C", tenVi: "Đề thi thử", bai: [] },
};

export function moiBai(gt = GIAO_TRINH_B1) {
  return [...gt.phan0.bai, ...gt.chang.flatMap((ch) => [...ch.chuDe.flatMap((cd) => cd.bai), ch.kiemTra]), ...gt.khoiB.bai, ...gt.khoiC.bai];
}
