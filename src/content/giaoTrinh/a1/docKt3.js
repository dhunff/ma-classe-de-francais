/* Phần đọc bài Kiểm tra giữa chặng 3 (25/12), soạn tay theo khuôn docKt2.js. Đề ở máy dựng
 * scripts/giao-trinh/nguon/a1_kt3.cjs. Phần Nghe: scripts/nhap/kiemTraChang_nghe.mjs. */
export const KHOI_KT3 = {
 "a1-c3-kiem-tra": [
  { "loai": "doan", "html": "<h3>Bài kiểm tra có gì?</h3><p>Bài kiểm tra này gom <strong>Chủ đề 7, 8, 9</strong> (giải trí, quần áo và sức khoẻ, dự định) theo đúng format DELF A1. Đây là bài kiểm tra chặng cuối cùng, để bạn biết cần ôn lại gì trước khi luyện đề.</p>" },
  {
   "loai": "bang",
   "cot": ["Phần", "Thời gian", "Bạn làm gì"],
   "hang": [
    ["1. Nghe", "khoảng 13 phút", "Bốn tài liệu, mỗi tài liệu được nghe hai lần."],
    ["2. Đọc", "30 phút", "Đọc bốn tài liệu và trả lời câu hỏi."],
    ["3. Viết", "30 phút", "Điền phiếu, rồi viết tin nhắn ít nhất 40 từ."],
    ["4. Nói", "", "Ghi âm, đủ ba phần như đề thật: trả lời về bản thân, đặt câu hỏi từ các thẻ, rồi đóng vai đặt chỗ, mua vé."]
   ]
  },
  { "loai": "luuY", "tieuDe": "Trước khi bắt đầu", "ds": ["Làm bốn phần theo đúng thứ tự trong bảng.", "Phần Nghe: bấm nghe <strong>một lần</strong> rồi để chạy đến hết.", "Bài này dùng cả ba cách nói: việc đang làm, việc <strong>đã làm</strong> (<em>j'ai mangé</em>) và việc <strong>sắp làm</strong> (<em>je vais manger</em>)."] },
  { "loai": "doan", "html": "<h3>Thế nào là đạt?</h3><ul><li><strong>Mỗi phần có điểm phải đạt từ 5/25</strong>, như điều kiện từng kỹ năng của DELF.</li><li>Khi đủ cả bốn phần có điểm, cần thêm tổng từ <strong>50/100</strong>.</li><li>Phần Nghe và Đọc được chấm tự động, phần Nói được AI cho điểm từng câu. Bài Viết là tự luận nên chưa có điểm máy chấm.</li><li>Như bản chấm chính thức, chính tả không bị trừ nếu câu trả lời hiểu được.</li></ul>" },
  { "loai": "doan", "html": "<h3>Sai ở đâu, ôn ở đó</h3><p>Làm xong, xem lại câu sai rồi tra bảng dưới đây.</p>" },
  {
   "loai": "bang", "traCuu": true,
   "cot": ["Phần", "Kiến thức kiểm tra", "Ôn lại"],
   "hang": [
    ["Nghe: Document 1", "Dự báo thời tiết, chương trình trong ngày", "Chủ đề 7: Thời tiết, Câu vô nhân xưng chỉ thời tiết (Il fait, il y a, il pleut et quand) • Chủ đề 9: Thì tương lai gần (Le futur proche)"],
    ["Nghe: Document 2", "Lời mời, đồ cần mặc, giờ", "Chủ đề 7: Giải trí ở nhà và đi chơi • Chủ đề 8: Quần áo, Giày dép và phụ kiện, Động từ chỉ việc mặc và thử đồ (Mettre, porter, essayer)"],
    ["Nghe: Document 3", "Đặt chuyến đi, mua đồ: ngày, giá, giờ, số điện thoại", "Chủ đề 4: Hỏi giá và số từ 100 đến 1 000 (Combien et les nombres) • Chủ đề 8: Ở cửa hàng quần áo • Chủ đề 9: Kỳ nghỉ và chỗ ở"],
    ["Nghe: Document 4", "Hội thoại ngắn: đoán tình huống", "Chủ đề 8: Khi bị ốm, Nghe bài 4: ghép tình huống với hình • Chủ đề 9: Ngày lễ và sự kiện, Hoạt động khi đi chơi xa"],
    ["Đọc: Document 1", "Lời mời, hoạt động, thời tiết, ai mang gì", "Chủ đề 7: Thể thao và trò chơi, Giải trí ở nhà và đi chơi, Thời tiết • Chủ đề 9: Thì tương lai gần (Le futur proche)"],
    ["Đọc: Document 2", "Khi bị ốm, đau ở đâu, nhờ giúp", "Chủ đề 8: Cơ thể, Khi bị ốm, Ở phòng khám và hiệu thuốc, Phòng y tế và giữ sức khoẻ, Cụm từ chỉ cảm giác và nhu cầu (Les expressions avec avoir)"],
    ["Đọc: Document 3", "Áp phích: ngày, giờ, giá, quần áo cần mang", "Chủ đề 7: Đăng ký câu lạc bộ, đặt chỗ, Câu lạc bộ ở trường và trại hè, Đọc hiểu theo chủ đề • Chủ đề 8: Quần áo, Giày dép và phụ kiện"],
    ["Đọc: Document 4", "Bài báo: việc đã qua, việc sắp tới", "Chủ đề 9: Đọc bài 4: mẩu tin, bài báo ngắn, Các mốc thời gian, Thì quá khứ kép với avoir (Le passé composé avec avoir), Thì quá khứ kép với être (Le passé composé avec être)"],
    ["Viết: phiếu", "Chuyến đi, sở thích, sức khoẻ, cỡ áo", "Chủ đề 1: Thông tin cá nhân trên phiếu • Chủ đề 8: Ở cửa hàng quần áo, Khi bị ốm • Chủ đề 9: Kỳ nghỉ và chỗ ở"],
    ["Viết: tin nhắn, kể việc đã làm", "Passé composé, thời tiết, quần áo, sức khoẻ", "Chủ đề 9: Thì quá khứ kép với avoir (Le passé composé avec avoir), Thì quá khứ kép với être (Le passé composé avec être), Viết bài 2: kể kỳ nghỉ, kể dự định"],
    ["Viết: tin nhắn, mời và nói dự định", "Aller + nguyên mẫu, pouvoir, devoir", "Chủ đề 7: Viết bài 2: bưu thiếp, lời mời, Động từ khuyết thiếu và nguyên mẫu (Savoir, devoir, pouvoir) • Chủ đề 9: Thì tương lai gần (Le futur proche), Dự định và ước mơ"],
    ["Nói phần 1", "Sở thích, quần áo, sức khoẻ, việc đã làm, dự định", "Chủ đề 7, 8, 9: Giao tiếp: hội thoại, mẫu câu, đóng vai"],
    ["Nói phần 2", "Đặt câu hỏi", "Chủ đề 7: Đặt câu hỏi từ một từ gợi ý (Poser des questions), Nói phần 2: đặt câu hỏi từ thẻ"],
    ["Nói phần 3", "Đặt chỗ, mua vé, hỏi giờ và giá, trả tiền", "Chủ đề 7: Đăng ký câu lạc bộ, đặt chỗ • Chủ đề 8: Nói phần 3: mua quần áo, mua thuốc • Chủ đề 9: Hoạt động khi đi chơi xa"]
   ]
  },
  {
   "loai": "bang", "traCuu": true,
   "cot": ["Điểm", "Nhận định", "Việc nên làm"],
   "hang": [
    ["Dưới 40 %", "Chưa nắm chặng 3", "Học lại Phiếu tổng kết của 3 chủ đề, làm lại bài kiểm tra cuối mỗi chủ đề, rồi làm lại bài này sau 2 tuần"],
    ["40 đến 49 %", "Gần đạt", "Ôn các bài học ứng với câu sai trong bảng trên (1 tuần), rồi làm lại bài này"],
    ["50 đến 69 %", "Đạt", "Bắt đầu luyện đề; ôn thêm kỹ năng có điểm thấp nhất"],
    ["Từ 70 %", "Nắm chắc", "Sẵn sàng luyện đề DELF A1 có tính giờ"]
   ]
  }
 ]
};
