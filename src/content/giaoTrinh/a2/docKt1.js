/* Phần đọc của Kiểm tra giữa chặng 1, Giáo trình A2 (27/12/2026): hướng dẫn, bảng phân tích lỗi trỏ TÊN BÀI
 * HỌC (đổi tên bài ở index.js thì sửa cả ở đây, check:giaotrinh canh). Bài tập: scripts/nhap/gtA2/kt1.mjs. */
import { doan, bang, luuY } from "./khoi.js";

const traCuu = (cot, hang) => ({ ...bang(cot, hang), traCuu: true });

export const KHOI_KT1 = {
  "a2-c1-kiem-tra": [
    doan("<h3>Bài kiểm tra có gì?</h3><p>Bài kiểm tra gom cả <strong>Chủ đề 1, 2, 3</strong> theo đúng dạng đề DELF A2, để bạn quen với áp lực phòng thi và biết cần ôn gì trước khi sang Chặng 2.</p>"),
    bang(["Phần", "Thời gian", "Bạn làm gì"], [
      ["1. Nghe", "khoảng 12 phút", "Ba bài chọn A, B, C, rồi ghép bốn hội thoại với sáu tình huống. Mọi tài liệu được đọc hai lần. Đây là bản rút gọn: phần Nghe của đề thật dài khoảng 25 phút."],
      ["2. Đọc", "30 phút", "Ghép tin rao với người, đọc một bức thư, một bản quy định và một bài báo ngắn."],
      ["3. Viết", "45 phút", "Hai bài, mỗi bài ít nhất 60 từ."],
      ["4. Nói", "khoảng 8 phút", "Ghi âm ba phần: tự giới thiệu, bốc hai đề, chọn một để nói một mình, đóng vai với giám khảo."],
    ]),
    luuY("Trước khi bắt đầu", "Phần Nghe: đeo tai nghe, bấm nghe <strong>một lần</strong> rồi để chạy đến hết. Khoảng lặng trong file là giờ để bạn đọc và trả lời.", "Phần Nói: chuẩn bị giấy nháp. Phần 2, phần 3 được chuẩn bị <strong>10 phút</strong>, chỉ ghi từ khoá."),
    doan("<h3>Thế nào là đạt?</h3><p>Phần Nghe và Đọc được chấm ngay, phần Nói được AI cho điểm từng câu. Bài Viết là tự luận nên chưa có điểm máy chấm. <strong>Mỗi phần có điểm phải đạt từ 5/25</strong>. Khi đủ cả bốn phần có điểm, cần thêm tổng từ 50/100, như điều kiện của DELF.</p>"),
    doan("<h3>Sai ở đâu, ôn ở đó</h3><p>Làm xong, xem lại câu sai rồi tra bảng dưới đây.</p>"),
    traCuu(["Phần", "Kiến thức kiểm tra", "Ôn lại"], [
      ["Nghe bài 1", "Thông báo: nơi chốn, giờ, đồ cần mang", "Chủ đề 3: Dịch vụ trong khu, Khu phố và thành phố"],
      ["Nghe bài 2", "Tin nhắn thoại: ai gọi, việc gì, khi nào", "Chủ đề 2: Mốc thời gian trong quá khứ • Chủ đề 3: Giao tiếp: hội thoại, mẫu câu, đóng vai"],
      ["Nghe bài 3", "Radio: kể về trước đây và bây giờ", "Chủ đề 2: Thì quá khứ chưa hoàn thành (L'imparfait), Phối hợp hai thì quá khứ (Passé composé et imparfait)"],
      ["Nghe bài 4", "Đoán tình huống của hội thoại", "Chủ đề 1: Nghe bài 4: ghép hội thoại với tình huống"],
      ["Đọc bài 1", "Nhu cầu của từng người, điều kiện nhỏ", "Chủ đề 3: Đọc bài 1: ghép người với quảng cáo, thông tin"],
      ["Đọc bài 2", "Thư: lý do, cảm xúc, so sánh trước và nay", "Chủ đề 2: Đọc bài 2: thư và email • Chủ đề 3: So sánh hơn, bằng, kém (Le comparatif)"],
      ["Đọc bài 3", "Quy định: được phép, bị cấm, phải làm", "Chủ đề 3: Dịch vụ trong khu, Đọc hiểu theo chủ đề"],
      ["Đọc bài 4", "Bài báo: ý chính, chi tiết, Vrai / Faux", "Phần 0: Chiến lược Nghe và Đọc • Chủ đề 2: Đọc hiểu theo chủ đề"],
      ["Viết bài 1", "Kể một ngày đã qua, nêu cảm nhận", "Chủ đề 2: Viết bài 1: kể một sự kiện, nêu cảm nhận, Thì quá khứ kép với avoir và être (Le passé composé)"],
      ["Viết bài 2", "Trả lời lời mời: cảm ơn, nhận hoặc từ chối", "Phần 0: Chiến lược Viết và Nói • Chủ đề 1: Câu nghi vấn và từ để hỏi (L'interrogation et les mots interrogatifs)"],
      ["Nói phần 1", "Giới thiệu bản thân, bạn bè, chỗ ở", "Chủ đề 1: Nói phần 1: Entretien dirigé, Tính cách"],
      ["Nói phần 2", "Độc thoại hai phút, có mở, thân, kết", "Chủ đề 2: Nói phần 2: Monologue suivi"],
      ["Nói phần 3", "Hỏi, phản ứng, đề nghị cách khác, chốt lại", "Chủ đề 3: Nói phần 3: Exercice en interaction"],
    ]),
    traCuu(["Kết quả", "Nhận định", "Việc nên làm"], [
      ["Dưới 40 %", "Chưa nắm Chặng 1", "Học lại Phiếu tổng kết của ba chủ đề, làm lại bài kiểm tra cuối mỗi chủ đề, rồi quay lại bài này sau hai tuần"],
      ["40 đến 49 %", "Gần đạt", "Ôn các bài học ứng với câu sai trong bảng trên, rồi làm lại bài này"],
      ["50 đến 69 %", "Đạt", "Sang Chặng 2, ôn thêm kỹ năng có điểm thấp nhất"],
      ["Từ 70 %", "Nắm chắc", "Sang Chặng 2, có thể học nhanh phần từ vựng"],
    ]),
  ],
};
