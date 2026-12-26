/* Mẫu tin nhắn dán nhóm lớp (27/12). Gửi cho học viên người Việt nên luôn viết tiếng Việt; thầy cô chọn lớp thì tên lớp,
 * mã lớp, link và mã giảm giá điền sẵn. `uuDai` rỗng thì bỏ câu về mã giảm giá, không hứa thứ không có. */
export const mauTinNhan = ({ lop, link, maGiam, uuDai, linkGia }) => {
  const giam = maGiam && uuDai ? maGiam : null;
  return [
    ["moi", ["Mời vào lớp", "Inviter dans la classe", "Class invite"], `Chào cả lớp ${lop.name}! 👋
Từ hôm nay thầy cô giao bài và chấm bài trên FRACILE. Các em vào lớp giúp thầy cô nhé:
1. Bấm link này: ${link}
2. Đăng nhập hoặc tạo tài khoản miễn phí
3. Bấm « Đồng ý vào lớp »
Mã lớp nếu cần gõ tay: ${lop.join_code}`],
    ["nhac", ["Nhắc nộp bài", "Rappel des devoirs", "Homework reminder"], `Các em lớp ${lop.name} ơi, nhớ vào FRACILE xem bài thầy cô vừa giao và nộp đúng hạn nhé.
Xem bài ở đây: ${link.split("?")[0]}
Bài Nói và Viết được AI chấm trước, thầy cô sẽ đọc và nhận xét thêm. Cố lên! 💪`],
    giam && ["giam", ["Mã ưu đãi VIP", "Code de réduction VIP", "VIP discount code"], `Bạn nào trong lớp ${lop.name} muốn luyện thi kỹ hơn thì nhập mã ${giam} khi nâng cấp FRACILE VIP: ${uuDai} (gói 30, 90 và 365 ngày).
Mở link này là mã điền sẵn: ${linkGia}
Không nâng cấp vẫn làm được mọi bài thầy cô giao nhé.`],
    ["phuHuynh", ["Gửi phụ huynh", "Message aux parents", "Note to parents"], `Kính gửi quý phụ huynh lớp ${lop.name},
Lớp mình dùng FRACILE để giao bài tập tiếng Pháp về nhà. Con có thể đăng ký miễn phí và vào lớp bằng mã ${lop.join_code} hoặc link: ${link}
Bài viết và bài nói của con được AI chấm sơ bộ, sau đó giáo viên xem lại và nhận xét. Nhờ quý phụ huynh nhắc con nộp bài đúng hạn. Trân trọng cảm ơn!`],
  ].filter(Boolean);
};
