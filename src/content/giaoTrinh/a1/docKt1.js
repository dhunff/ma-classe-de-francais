/* Phần đọc bài Kiểm tra giữa chặng 1, soạn tay từ máy dựng Word (scripts/giao-trinh/nguon/a1_kt1.cjs):
 * mục « Hướng dẫn » viết lại cho bản trực tuyến, mục 6 « Bảng phân tích lỗi » với tham chiếu « Chủ đề N,
 * mục X.Y » đổi thành tên bài học trên web. Phần Nghe thêm 25/12
 * (scripts/nhap/kiemTraChang_nghe.mjs). Phiếu nhận xét (mục 7) và phụ lục giáo viên (mục 8) không lên web. */
export const KHOI_KT1 = {
 "a1-c1-kiem-tra": [
  { "loai": "doan", "html": "<h3>Bài kiểm tra có gì?</h3><p>Bài kiểm tra này gom cả <strong>Chủ đề 1, 2, 3</strong> theo đúng format DELF A1, để bạn quen với áp lực phòng thi và biết cần ôn lại gì trước khi sang Chủ đề 4.</p>" },
  {
   "loai": "bang",
   "cot": ["Phần", "Thời gian", "Bạn làm gì"],
   "hang": [
    ["1. Nghe", "khoảng 13 phút", "Bốn tài liệu, mỗi tài liệu được nghe hai lần."],
    ["2. Đọc", "30 phút", "Đọc bốn tài liệu và trả lời câu hỏi."],
    ["3. Viết", "30 phút", "Điền phiếu, rồi viết tin nhắn ít nhất 40 từ."],
    ["4. Nói", "", "Ghi âm: trả lời câu hỏi về bản thân, rồi đặt câu hỏi cho giám khảo từ các thẻ."]
   ]
  },
  { "loai": "luuY", "tieuDe": "Trước khi bắt đầu", "ds": ["Làm bốn phần theo đúng thứ tự trong bảng.", "Phần Nghe: bấm nghe <strong>một lần</strong> rồi để chạy đến hết."] },
  { "loai": "doan", "html": "<h3>Thế nào là đạt?</h3><ul><li><strong>Mỗi phần có điểm phải đạt từ 5/25</strong>, như điều kiện từng kỹ năng của DELF.</li><li>Khi đủ cả bốn phần có điểm, cần thêm tổng từ <strong>50/100</strong>.</li><li>Phần Nghe và Đọc được chấm tự động, phần Nói được AI cho điểm từng câu. Bài Viết là tự luận nên chưa có điểm máy chấm.</li><li>Như bản chấm chính thức, chính tả không bị trừ nếu câu trả lời hiểu được.</li></ul>" },
  { "loai": "doan", "html": "<h3>Sai ở đâu, ôn ở đó</h3><p>Làm xong, xem lại câu sai rồi tra bảng dưới đây.</p>" },
  {
   "loai": "bang", "traCuu": true,
   "cot": ["Phần", "Kiến thức kiểm tra", "Ôn lại"],
   "hang": [
    ["Nghe: Document 1", "Thông báo: phòng, giờ, đồ cần mang", "Chủ đề 1: Số từ 0 đến 69 • Chủ đề 3: Giờ, Buổi trong ngày và ngày trong tuần"],
    ["Nghe: Document 2", "Tin nhắn thoại: mời, tả người", "Chủ đề 2: Ngoại hình, Tính cách, Nghe: tin nhắn thoại tả người"],
    ["Nghe: Document 3", "Đổi lịch hẹn, giờ, số điện thoại", "Chủ đề 1: Nghe: message sur répondeur • Chủ đề 2: Giới thiệu người và số từ 70 đến 100 (C'est, il est et les nombres) • Chủ đề 3: Giờ, Nghe: tin nhắn thoại"],
    ["Nghe: Document 4", "Hội thoại ngắn: đoán tình huống", "Chủ đề 1: Chào hỏi và tạm biệt • Chủ đề 2: Các thành viên trong gia đình • Chủ đề 3: Hoạt động hằng ngày, Công việc nhà"],
    ["Đọc: Document 1", "Nghề, quốc tịch, gia đình, vật nuôi", "Chủ đề 1: Quốc gia, quốc tịch, ngôn ngữ, Nghề nghiệp • Chủ đề 2: Các thành viên trong gia đình, Vật nuôi"],
    ["Đọc: Document 2", "Mục đích tin nhắn, tả người, giờ hẹn", "Chủ đề 2: Ngoại hình, Tính cách, Đọc: thư mời, tin nhắn, email"],
    ["Đọc: Document 3", "Giờ mở cửa, ngày, giá", "Chủ đề 3: Giới từ chỉ thời gian (Les prépositions de temps), Đọc hiểu theo chủ đề, Đọc: lịch hoạt động"],
    ["Đọc: Document 4", "Hồ sơ cá nhân, tình trạng gia đình", "Chủ đề 1: Thông tin cá nhân trên phiếu, Đọc hiểu theo chủ đề • Chủ đề 2: Tình trạng hôn nhân"],
    ["Viết: phiếu", "Từ vựng phiếu, quốc tịch", "Chủ đề 1: Thông tin cá nhân trên phiếu, Viết bài 1: Remplir une fiche • Chủ đề 2: Tình trạng hôn nhân"],
    ["Viết: tin nhắn, chia động từ", "Hiện tại, phản thân, faire / aller / prendre", "Chủ đề 1: Ba động từ đầu tiên (Être, avoir, s'appeler), Động từ nhóm 1 ở thì hiện tại (Les verbes en -er au présent) • Chủ đề 3: Động từ nhóm 1 đổi chính tả (Les verbes en -er particuliers), Động từ phản thân (Les verbes pronominaux), Động từ bất quy tắc ở thì hiện tại (Faire, aller, prendre)"],
    ["Viết: tin nhắn, hợp giống và sở hữu", "Tính từ, mon / ma / mes", "Chủ đề 2: Tính từ sở hữu (Les adjectifs possessifs), Giống và số của tính từ (L'accord des adjectifs), Vị trí của tính từ (La place des adjectifs)"],
    ["Viết: tin nhắn, lời chào và từ nối", "Tin nhắn thân mật", "Chủ đề 1: Giao tiếp: hội thoại, mẫu câu, đóng vai • Phần 0: Chiến lược làm bài"],
    ["Nói phần 1", "Giới thiệu bản thân, gia đình, một ngày", "Chủ đề 1: Nói phần 1: Entretien dirigé • Chủ đề 2: Nói phần 1: câu hỏi về gia đình • Chủ đề 3: Giao tiếp: hội thoại, mẫu câu, đóng vai"],
    ["Nói phần 2", "Đặt câu hỏi", "Chủ đề 1: Câu hỏi và giới từ chỉ thành phố, quốc gia (Les questions et les prépositions de lieu) • Chủ đề 3: Hỏi giờ và tần suất (L'heure et la fréquence)"]
   ]
  },
  {
   "loai": "bang", "traCuu": true,
   "cot": ["Điểm", "Nhận định", "Việc nên làm"],
   "hang": [
    ["Dưới 40 %", "Chưa nắm chặng 1", "Học lại Phiếu tổng kết của 3 chủ đề, làm lại bài kiểm tra cuối mỗi chủ đề, rồi làm lại bài này sau 2 tuần"],
    ["40 đến 49 %", "Gần đạt", "Ôn các bài học ứng với câu sai trong bảng trên (1 tuần), rồi làm lại bài này"],
    ["50 đến 69 %", "Đạt", "Sang Chủ đề 4; ôn thêm kỹ năng có điểm thấp nhất"],
    ["Từ 70 %", "Nắm chắc", "Sang Chủ đề 4, có thể học nhanh phần từ vựng"]
   ]
  }
 ]
};
