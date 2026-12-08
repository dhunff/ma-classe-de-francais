/* Phần đọc bài Kiểm tra giữa chặng 1, soạn tay từ máy dựng Word (scripts/giao-trinh/nguon/a1_kt1.cjs):
 * mục « Hướng dẫn » viết lại cho bản trực tuyến, mục 6 « Bảng phân tích lỗi » với tham chiếu « Chủ đề N,
 * mục X.Y » đổi thành tên bài học trên web. Phần Nghe chưa có (chờ audio) nên các dòng Nghe của bảng
 * chưa đưa vào. Phiếu nhận xét (mục 7) và phụ lục giáo viên (mục 8) không lên web. */
export const KHOI_KT1 = {
 "a1-c1-kiem-tra": [
  {
   "loai": "doan",
   "html": "<p>Bài kiểm tra này gom cả <strong>Chủ đề 1, 2, 3</strong> theo đúng format DELF A1, để bạn quen với áp lực phòng thi và biết cần ôn lại gì trước khi sang Chủ đề 4.</p><p>Có ba phần, làm theo thứ tự: <strong>Đọc</strong> (30 phút, bốn tài liệu), <strong>Viết</strong> (30 phút: điền phiếu, rồi viết tin nhắn ít nhất 40 từ), <strong>Nói</strong> (ghi âm: trả lời câu hỏi về bản thân, rồi đặt câu hỏi cho giám khảo từ các thẻ). Phần Nghe sẽ được thêm khi có audio.</p><p>Phần Đọc được chấm tự động, phần Nói được AI cho điểm từng câu; bài Viết là tự luận nên chưa có điểm máy chấm. <strong>Đạt khi mỗi phần có điểm đạt từ 5/25</strong>, như điều kiện từng kỹ năng của DELF. Khi đủ cả bốn phần có điểm, cần thêm tổng từ 50/100. Như bản chấm chính thức, chính tả không bị trừ nếu câu trả lời hiểu được.</p>"
  },
  {
   "loai": "doan",
   "html": "<p><strong>Sau khi làm xong</strong>, xem lại câu sai rồi tra bảng dưới đây để biết nên ôn bài học nào.</p>"
  },
  {
   "loai": "bang",
   "cot": ["Phần", "Kiến thức kiểm tra", "Ôn lại"],
   "hang": [
    ["Đọc: Document 1", "Nghề, quốc tịch, gia đình, vật nuôi", "Chủ đề 1: Quốc gia, quốc tịch, ngôn ngữ, Nghề nghiệp • Chủ đề 2: Các thành viên trong gia đình, Vật nuôi"],
    ["Đọc: Document 2", "Mục đích tin nhắn, tả người, giờ hẹn", "Chủ đề 2: Ngoại hình, Tính cách, Đọc: thư mời, tin nhắn, email"],
    ["Đọc: Document 3", "Giờ mở cửa, ngày, giá", "Chủ đề 3: Giới từ thời gian, Đọc hiểu theo chủ đề, Đọc: lịch hoạt động"],
    ["Đọc: Document 4", "Hồ sơ cá nhân, tình trạng gia đình", "Chủ đề 1: Thông tin cá nhân trên phiếu, Đọc hiểu theo chủ đề • Chủ đề 2: Tình trạng hôn nhân"],
    ["Viết: phiếu", "Từ vựng phiếu, quốc tịch", "Chủ đề 1: Thông tin cá nhân trên phiếu, Viết bài 1: Remplir une fiche • Chủ đề 2: Tình trạng hôn nhân"],
    ["Viết: tin nhắn, chia động từ", "Hiện tại, phản thân, faire / aller / prendre", "Chủ đề 1: Ba động từ đầu tiên: être, avoir, s'appeler, Động từ nhóm 1 (đuôi -er) ở thì hiện tại • Chủ đề 3: Động từ -er có biến đổi chính tả, Động từ phản thân, Faire, aller, prendre ở hiện tại"],
    ["Viết: tin nhắn, hợp giống và sở hữu", "Tính từ, mon / ma / mes", "Chủ đề 2: Tính từ sở hữu, Hợp giống và số của tính từ, Vị trí tính từ"],
    ["Viết: tin nhắn, lời chào và từ nối", "Tin nhắn thân mật", "Chủ đề 1: Giao tiếp: hội thoại, mẫu câu, đóng vai • Phần 0: Chiến lược làm bài"],
    ["Nói phần 1", "Giới thiệu bản thân, gia đình, một ngày", "Chủ đề 1: Nói phần 1: Entretien dirigé • Chủ đề 2: Nói phần 1: câu hỏi về gia đình • Chủ đề 3: Giao tiếp: hội thoại, mẫu câu, đóng vai"],
    ["Nói phần 2", "Đặt câu hỏi", "Chủ đề 1: Đặt câu hỏi, giới từ với thành phố và quốc gia • Chủ đề 3: Hỏi giờ và hỏi tần suất"]
   ]
  },
  {
   "loai": "bang",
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
