/* Phần đọc bài Kiểm tra giữa chặng 2 (24/12), soạn tay theo khuôn docKt1.js. Đề ở máy dựng
 * scripts/giao-trinh/nguon/a1_kt2.cjs. Phần Nghe: scripts/nhap/kiemTraChang_nghe.mjs. */
export const KHOI_KT2 = {
 "a1-c2-kiem-tra": [
  { "loai": "doan", "html": "<h3>Bài kiểm tra có gì?</h3><p>Bài kiểm tra này gom <strong>Chủ đề 4, 5, 6</strong> (ăn uống, thành phố, nhà ở) theo đúng format DELF A1, để bạn biết cần ôn lại gì trước khi sang Chủ đề 7.</p>" },
  {
   "loai": "bang",
   "cot": ["Phần", "Thời gian", "Bạn làm gì"],
   "hang": [
    ["1. Nghe", "khoảng 13 phút", "Bốn tài liệu, mỗi tài liệu được nghe hai lần."],
    ["2. Đọc", "30 phút", "Đọc bốn tài liệu và trả lời câu hỏi."],
    ["3. Viết", "30 phút", "Điền phiếu, rồi viết tin nhắn ít nhất 40 từ."],
    ["4. Nói", "", "Ghi âm, lần này đủ ba phần như đề thật: trả lời về bản thân, đặt câu hỏi từ các thẻ, rồi đóng vai mua hàng."]
   ]
  },
  { "loai": "luuY", "tieuDe": "Trước khi bắt đầu", "ds": ["Làm bốn phần theo đúng thứ tự trong bảng.", "Phần Nghe: bấm nghe <strong>một lần</strong> rồi để chạy đến hết."] },
  { "loai": "doan", "html": "<h3>Thế nào là đạt?</h3><ul><li><strong>Mỗi phần có điểm phải đạt từ 5/25</strong>, như điều kiện từng kỹ năng của DELF.</li><li>Khi đủ cả bốn phần có điểm, cần thêm tổng từ <strong>50/100</strong>.</li><li>Phần Nghe và Đọc được chấm tự động, phần Nói được AI cho điểm từng câu. Bài Viết là tự luận nên chưa có điểm máy chấm.</li><li>Như bản chấm chính thức, chính tả không bị trừ nếu câu trả lời hiểu được.</li></ul>" },
  { "loai": "doan", "html": "<h3>Sai ở đâu, ôn ở đó</h3><p>Làm xong, xem lại câu sai rồi tra bảng dưới đây.</p>" },
  {
   "loai": "bang", "traCuu": true,
   "cot": ["Phần", "Kiến thức kiểm tra", "Ôn lại"],
   "hang": [
    ["Nghe: Document 1", "Thông báo ở siêu thị, căng tin: món, giá, vị trí, giờ", "Chủ đề 4: Tiền và giá, Rau và quả, Đồ uống và đồ ngọt, Nghe: thông báo trong cửa hàng"],
    ["Nghe: Document 2", "Đường đến nhà bạn, tầng", "Chủ đề 5: Chỉ đường, Phương tiện giao thông, Câu chỉ sự tồn tại và số thứ tự (Il y a et les nombres ordinaux) • Chủ đề 6: Hỏi nơi chốn, số lượng và số tầng (Où, combien de et les étages)"],
    ["Nghe: Document 3", "Nhà ở, đồ đạc, ngày giờ hẹn, số điện thoại", "Chủ đề 6: Các phòng trong nhà, Đồ đạc phòng khách, phòng ngủ • Chủ đề 4: Hỏi giá và số từ 100 đến 1 000 (Combien et les nombres) • Chủ đề 3: Giờ"],
    ["Nghe: Document 4", "Hội thoại ngắn: đoán nơi chốn", "Chủ đề 4: Nhà hàng, quán cà phê, căng tin • Chủ đề 5: Cửa hàng và dịch vụ, Ở nhà ga, sân bay: vé và giờ, Nghe: thông báo công cộng"],
    ["Đọc: Document 1", "Lời mời, đồ ăn, ai mang gì", "Chủ đề 4: Thịt, cá, trứng, sữa và đồ khô, Đồ uống và đồ ngọt, Mạo từ bộ phận (Les articles partitifs)"],
    ["Đọc: Document 2", "Phương tiện, đường đi, vị trí", "Chủ đề 5: Phương tiện giao thông, Chỉ đường, Giới từ chỉ nơi chốn (Les prépositions de lieu), Đọc: chỉ đường, bản đồ, sơ đồ"],
    ["Đọc: Document 3", "Giờ mở cửa, giá, thực đơn", "Chủ đề 4: Tiền và giá, Rau và quả, Đọc hiểu theo chủ đề • Chủ đề 5: Biển báo"],
    ["Đọc: Document 4", "Tả nhà, tả phòng, tin cho thuê", "Chủ đề 6: Các phòng trong nhà, Đồ đạc phòng khách, phòng ngủ, Giới từ chỉ vị trí đồ vật (Les prépositions de position), Đọc: rao vặt, quảng cáo"],
    ["Viết: phiếu", "Thông tin cá nhân, nhà ở, món ăn", "Chủ đề 1: Thông tin cá nhân trên phiếu • Chủ đề 4: Sở thích ăn uống • Chủ đề 6: Loại nhà ở"],
    ["Viết: tin nhắn, tả nơi ở", "Il y a, tính từ, màu sắc", "Chủ đề 6: Câu chỉ sự tồn tại với mạo từ (Il y a et les articles), Tính từ chỉ màu sắc (Les adjectifs de couleur), Tính từ miêu tả nhà, Viết bài 2: tin nhắn tả nhà"],
    ["Viết: tin nhắn, chỉ đường và mời", "Mệnh lệnh thức, au, du, mạo từ", "Chủ đề 5: Mệnh lệnh thức (L'impératif), Mạo từ rút gọn (Les articles contractés) • Chủ đề 4: Mạo từ bộ phận (Les articles partitifs)"],
    ["Nói phần 1", "Nhà ở, khu phố, bữa ăn", "Chủ đề 4, 5, 6: Giao tiếp: hội thoại, mẫu câu, đóng vai"],
    ["Nói phần 2", "Đặt câu hỏi", "Chủ đề 4: Hỏi giá và số từ 100 đến 1 000 (Combien et les nombres) • Chủ đề 6: Hỏi nơi chốn, số lượng và số tầng (Où, combien de et les étages)"],
    ["Nói phần 3", "Mua hàng, mua vé, hỏi giá, trả tiền", "Chủ đề 4: Nói phần 3: dialogue simulé, Động từ ăn uống, ý muốn và khả năng (Manger, boire, prendre, vouloir, pouvoir) • Chủ đề 5: Ở nhà ga, sân bay: vé và giờ"]
   ]
  },
  {
   "loai": "bang", "traCuu": true,
   "cot": ["Điểm", "Nhận định", "Việc nên làm"],
   "hang": [
    ["Dưới 40 %", "Chưa nắm chặng 2", "Học lại Phiếu tổng kết của 3 chủ đề, làm lại bài kiểm tra cuối mỗi chủ đề, rồi làm lại bài này sau 2 tuần"],
    ["40 đến 49 %", "Gần đạt", "Ôn các bài học ứng với câu sai trong bảng trên (1 tuần), rồi làm lại bài này"],
    ["50 đến 69 %", "Đạt", "Sang Chủ đề 7; ôn thêm kỹ năng có điểm thấp nhất"],
    ["Từ 70 %", "Nắm chắc", "Sang Chủ đề 7, có thể học nhanh phần từ vựng"]
   ]
  }
 ]
};
