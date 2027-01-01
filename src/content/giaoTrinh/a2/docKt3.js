/* Phần đọc của Kiểm tra giữa chặng 3, Giáo trình A2 (28/12/2026): hướng dẫn, bảng phân tích lỗi trỏ TÊN BÀI
 * HỌC (đổi tên bài ở index.js thì sửa cả ở đây, check:giaotrinh canh). Bài tập: scripts/nhap/gtA2/kt3.mjs. */
import { doan, bang, luuY } from "./khoi.js";

const traCuu = (cot, hang) => ({ ...bang(cot, hang), traCuu: true });

export const KHOI_KT3 = {
  "a2-c3-kiem-tra": [
    doan("<h3>Bài kiểm tra có gì?</h3><p>Bài kiểm tra gom cả <strong>Chủ đề 7, 8, 9</strong> theo đúng dạng đề DELF A2. Đây là bài kiểm tra chặng cuối cùng: kết quả cho bạn biết cần ôn gì trước khi luyện đề.</p>"),
    bang(["Phần", "Thời gian", "Bạn làm gì"], [
      ["1. Nghe", "khoảng 12 phút", "Ba bài chọn A, B, C, rồi ghép bốn hội thoại với sáu tình huống. Mọi tài liệu được đọc hai lần."],
      ["2. Đọc", "30 phút", "Ghép tin rao với người, đọc một bức thư, một bản nội quy và một bài báo ngắn."],
      ["3. Viết", "45 phút", "Hai bài, mỗi bài ít nhất 60 từ."],
      ["4. Nói", "khoảng 8 phút", "Ghi âm ba phần: tự giới thiệu, bốc hai đề, chọn một để nói một mình, đóng vai với giám khảo."],
    ]),
    luuY("Trước khi bắt đầu", "Phần Nghe: đeo tai nghe, bấm nghe <strong>một lần</strong> rồi để chạy đến hết. Khoảng lặng trong file là giờ để bạn đọc và trả lời.", "Phần Nói: chuẩn bị giấy nháp. Phần 2, phần 3 được chuẩn bị <strong>10 phút</strong>, chỉ ghi từ khoá."),
    doan("<h3>Thế nào là đạt?</h3><p>Phần Nghe và Đọc được chấm ngay, phần Nói được AI cho điểm từng câu. Bài Viết là tự luận nên chưa có điểm máy chấm. <strong>Mỗi phần có điểm phải đạt từ 5/25</strong>. Khi đủ cả bốn phần có điểm, cần thêm tổng từ 50/100, như điều kiện của DELF.</p>"),
    doan("<h3>Sai ở đâu, ôn ở đó</h3><p>Làm xong, xem lại câu sai rồi tra bảng dưới đây.</p>"),
    traCuu(["Phần", "Kiến thức kiểm tra", "Ôn lại"], [
      ["Nghe bài 1", "Thông báo: giờ đóng cửa, vé còn hay hết, điều thay đổi", "Chủ đề 8: Phim ảnh, Sách • Chủ đề 9: Rác và tái chế"],
      ["Nghe bài 2", "Tin nhắn thoại: hẹn gặp, đồ cần mang, việc cần làm", "Chủ đề 7: Thức điều kiện để nói lịch sự (Le conditionnel de politesse), Đại từ sở hữu (Les pronoms possessifs)"],
      ["Nghe bài 3", "Radio: nghề nghiệp, cách làm, dự định", "Chủ đề 8: Nghe bài 3: radio, phỏng vấn ngắn, Câu chỉ sự giới hạn (La restriction ne... que) • Chủ đề 9: Hệ quả (La conséquence)"],
      ["Nghe bài 4", "Đoán tình huống của hội thoại", "Chủ đề 7: Giao tiếp: hội thoại, mẫu câu, đóng vai • Chủ đề 8: Nêu ý kiến (L'expression de l'opinion)"],
      ["Đọc bài 1", "Nhu cầu của từng người, điều kiện nhỏ", "Chủ đề 8: Đọc hiểu theo chủ đề • Chủ đề 9: Hoạt động tình nguyện"],
      ["Đọc bài 2", "Thư: ai làm việc gì, vì sao, kết quả ra sao", "Chủ đề 8: Lối nhấn mạnh (La mise en relief), Đại từ chỉ định (Les pronoms démonstratifs) • Chủ đề 9: Mệnh đề chỉ nguyên nhân (La cause : parce que, comme)"],
      ["Đọc bài 3", "Nội quy: ai được, khi nào, điều cấm", "Chủ đề 7: Thư từ, email • Chủ đề 8: Đồ công nghệ, Mạng xã hội"],
      ["Đọc bài 4", "Bài báo: ý chính, chi tiết, Vrai / Faux", "Phần 0: Chiến lược Nghe và Đọc • Chủ đề 9: Đọc bài 4: bài báo ngắn, Giới từ chỉ nguyên nhân (À cause de, grâce à)"],
      ["Viết bài 1", "Kể một việc đã làm, nêu ý kiến", "Chủ đề 8: Đi chơi, xem biểu diễn, Nêu ý kiến (L'expression de l'opinion) • Chủ đề 9: Hoạt động tình nguyện"],
      ["Viết bài 2", "Trả lời thư: cảm ơn, nhận hoặc xin đổi hẹn, đặt câu hỏi", "Chủ đề 7: Viết bài 2: mời, cảm ơn, xin lỗi, trả lời • Chủ đề 8: Viết bài 2: trả lời lời mời"],
      ["Nói phần 1", "Giới thiệu bản thân, sở thích, thói quen", "Chủ đề 8: Âm nhạc, Phim ảnh • Chủ đề 9: Tiết kiệm điện, nước"],
      ["Nói phần 2", "Độc thoại hai phút: công việc, trường lớp, phim sách, dự định", "Chủ đề 7: Nói phần 2: công việc, trường lớp • Chủ đề 9: Nói phần 2: dự định, thói quen sống xanh, Ước mơ và dự định"],
      ["Nói phần 3", "Trình bày một đề nghị, nêu lý do, tìm cách giải quyết", "Chủ đề 7: Giao tiếp: hội thoại, mẫu câu, đóng vai • Chủ đề 9: Câu điều kiện có thể xảy ra (L'hypothèse avec si), Mục đích (Le but)"],
    ]),
    traCuu(["Kết quả", "Nhận định", "Việc nên làm"], [
      ["Dưới 40 %", "Chưa nắm Chặng 3", "Học lại Phiếu tổng kết của ba chủ đề, làm lại bài kiểm tra cuối mỗi chủ đề, rồi quay lại bài này sau hai tuần"],
      ["40 đến 49 %", "Gần đạt", "Ôn các bài học ứng với câu sai trong bảng trên, rồi làm lại bài này"],
      ["50 đến 69 %", "Đạt", "Chuyển sang luyện đề, tập trung vào kỹ năng có điểm thấp nhất"],
      ["Từ 70 %", "Nắm chắc", "Luyện đề có tính giờ như ngày thi"],
    ]),
  ],
};
