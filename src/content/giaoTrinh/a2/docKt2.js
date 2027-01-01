/* Phần đọc của Kiểm tra giữa chặng 2, Giáo trình A2 (28/12/2026): hướng dẫn, bảng phân tích lỗi trỏ TÊN BÀI
 * HỌC (đổi tên bài ở index.js thì sửa cả ở đây, check:giaotrinh canh). Bài tập: scripts/nhap/gtA2/kt2.mjs. */
import { doan, bang, luuY } from "./khoi.js";

const traCuu = (cot, hang) => ({ ...bang(cot, hang), traCuu: true });

export const KHOI_KT2 = {
  "a2-c2-kiem-tra": [
    doan("<h3>Bài kiểm tra có gì?</h3><p>Bài kiểm tra gom cả <strong>Chủ đề 4, 5, 6</strong> theo đúng dạng đề DELF A2. Cách làm giống Kiểm tra giữa chặng 1, nhưng bài đọc và bài nghe có nhiều chi tiết dễ nhầm hơn.</p>"),
    bang(["Phần", "Thời gian", "Bạn làm gì"], [
      ["1. Nghe", "khoảng 12 phút", "Ba bài chọn A, B, C, rồi ghép bốn hội thoại với sáu tình huống. Mọi tài liệu được đọc hai lần."],
      ["2. Đọc", "30 phút", "Ghép tin rao với người, đọc một bức thư, một bản chỉ dẫn và một bài báo ngắn."],
      ["3. Viết", "45 phút", "Hai bài, mỗi bài ít nhất 60 từ."],
      ["4. Nói", "khoảng 8 phút", "Ghi âm ba phần: tự giới thiệu, bốc hai đề, chọn một để nói một mình, đóng vai với giám khảo."],
    ]),
    luuY("Trước khi bắt đầu", "Phần Nghe: đeo tai nghe, bấm nghe <strong>một lần</strong> rồi để chạy đến hết. Khoảng lặng trong file là giờ để bạn đọc và trả lời.", "Phần Nói: chuẩn bị giấy nháp. Phần 2, phần 3 được chuẩn bị <strong>10 phút</strong>, chỉ ghi từ khoá."),
    doan("<h3>Thế nào là đạt?</h3><p>Phần Nghe và Đọc được chấm ngay, phần Nói được AI cho điểm từng câu. Bài Viết là tự luận nên chưa có điểm máy chấm. <strong>Mỗi phần có điểm phải đạt từ 5/25</strong>. Khi đủ cả bốn phần có điểm, cần thêm tổng từ 50/100, như điều kiện của DELF.</p>"),
    doan("<h3>Sai ở đâu, ôn ở đó</h3><p>Làm xong, xem lại câu sai rồi tra bảng dưới đây.</p>"),
    traCuu(["Phần", "Kiến thức kiểm tra", "Ôn lại"], [
      ["Nghe bài 1", "Thông báo: khuyến mãi, tàu trễ, đổi giờ học", "Chủ đề 5: Nghe bài 1: thông báo công cộng, Trục trặc khi đi • Chủ đề 4: Mua hàng"],
      ["Nghe bài 2", "Tin nhắn thoại: đổi hẹn, lời dặn, việc cần làm", "Chủ đề 6: Nghe bài 2: tin nhắn thoại, Mệnh lệnh thức với đại từ (L'impératif et les pronoms)"],
      ["Nghe bài 3", "Radio: chuyện đã qua và dự định sắp tới", "Chủ đề 5: Thì tương lai đơn: động từ bất quy tắc (Le futur simple des verbes irréguliers), Mệnh đề thời gian ở tương lai (Quand, dès que et le futur) • Chủ đề 6: Đại từ bổ ngữ gián tiếp (Les pronoms COI)"],
      ["Nghe bài 4", "Đoán tình huống của hội thoại", "Chủ đề 4: Trả tiền, đổi trả hàng • Chủ đề 6: Giao tiếp: hội thoại, mẫu câu, đóng vai"],
      ["Đọc bài 1", "Nhu cầu của từng người, điều kiện nhỏ", "Chủ đề 4: Đọc hiểu theo chủ đề • Chủ đề 6: Môn thể thao"],
      ["Đọc bài 2", "Thư: ai làm gì, đại từ thay cho cái gì", "Chủ đề 4: Đại từ thay số lượng (Le pronom en), Phân biệt hai loại đại từ bổ ngữ (En ou le, la, les) • Chủ đề 6: Tai nạn nhỏ"],
      ["Đọc bài 3", "Chỉ dẫn: liều lượng, giờ giấc, điều cấm", "Chủ đề 6: Đọc bài 3: chỉ dẫn, nội quy, Lời khuyên và sự bắt buộc (Le conseil et l'obligation) • Chủ đề 4: Đọc bài 3: công thức, hướng dẫn"],
      ["Đọc bài 4", "Bài báo: ý chính, chi tiết, Vrai / Faux", "Phần 0: Chiến lược Nghe và Đọc • Chủ đề 6: Đọc hiểu theo chủ đề"],
      ["Viết bài 1", "Kể một chuyến đi, một trận đấu, nêu cảm nhận", "Chủ đề 5: Viết bài 1: kể một chuyến đi, Thời tiết"],
      ["Viết bài 2", "Trả lời lời mời: nhận hoặc từ chối, đề nghị", "Phần 0: Chiến lược Viết và Nói • Chủ đề 4: Cách nói số lượng (L'expression de la quantité), Giao tiếp: hội thoại, mẫu câu, đóng vai"],
      ["Nói phần 1", "Giới thiệu bản thân, ăn uống, sức khoẻ", "Chủ đề 4: Mạo từ và khi nào bỏ mạo từ (Les articles et l'absence d'article) • Chủ đề 6: Thói quen tốt"],
      ["Nói phần 2", "Độc thoại hai phút: chuyến đi, món ăn, thể thao", "Chủ đề 5: Thì tương lai đơn: động từ đều (Le futur simple des verbes réguliers), Cảnh thiên nhiên • Chủ đề 4: Công thức nấu ăn"],
      ["Nói phần 3", "Nêu vấn đề, phản ứng, tìm cách giải quyết", "Chủ đề 4: Nói phần 3: ở cửa hàng, ở nhà hàng • Chủ đề 5: Giao tiếp: hội thoại, mẫu câu, đóng vai"],
    ]),
    traCuu(["Kết quả", "Nhận định", "Việc nên làm"], [
      ["Dưới 40 %", "Chưa nắm Chặng 2", "Học lại Phiếu tổng kết của ba chủ đề, làm lại bài kiểm tra cuối mỗi chủ đề, rồi quay lại bài này sau hai tuần"],
      ["40 đến 49 %", "Gần đạt", "Ôn các bài học ứng với câu sai trong bảng trên, rồi làm lại bài này"],
      ["50 đến 69 %", "Đạt", "Sang Chặng 3, ôn thêm kỹ năng có điểm thấp nhất"],
      ["Từ 70 %", "Nắm chắc", "Sang Chặng 3, có thể học nhanh phần từ vựng"],
    ]),
  ],
};
