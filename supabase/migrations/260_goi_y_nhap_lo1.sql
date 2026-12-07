-- 260 · Bản NHÁP gợi ý lo1 (sinh bởi scripts/goi-y/sinh-sql.mjs từ nhap-lo1.json). Đừng sửa tay.
-- Lô 1 (07/12/2026): câu kho có tỉ lệ đúng dưới 60 % trên ít nhất 5 câu trả lời (16 câu). Bỏ 6 câu Nghe không có lời chép (không viết gợi ý khi không biết audio nói gì) và qmuof28wy013 (đáp án lưu là « au » trong khi lời giải nói « à côté de »: chờ chủ dự án). dapAn chỉ để máy kiểm gợi ý không lộ đáp án, KHÔNG nạp vào bảng.
-- Trạng thái 'nhap': học sinh không thấy tới khi giáo viên duyệt ở /professeur/goi-y.
-- Chỉ nạp câu còn tồn tại; không đè gợi ý đã có.
insert into public.goi_y_cau (question_id, buoc, trang_thai, nguon)
select v.question_id, v.buoc, v.trang_thai, v.nguon from (values
  ('qmuof28wy008', '["Câu này nói về việc SỞ HỮU (có một ngôi nhà), không miêu tả trạng thái của chủ ngữ.","Sở hữu thì dùng động từ avoir. « Mes parents » thay được bằng đại từ « ils ».","Chia avoir với « ils ». Cẩn thận: dạng đúng rất dễ lẫn với « sont » của être."]'::jsonb, 'nhap', 'ai_nhap'),
  ('qmvxnw06x002', '["Tìm trong tin nhắn câu có động từ « se retrouver » (gặp nhau).","Đừng nhầm chỗ hẹn gặp với nơi cả nhóm sẽ đi SAU khi xem phim.","Câu ngay sau giờ phim bắt đầu nói rõ mọi người gặp nhau ở đâu, lúc mấy giờ."]'::jsonb, 'nhap', 'ai_nhap'),
  ('qmuhwc8h500o', '["Từ « soudain » (bỗng nhiên) cho biết điều gì về hành động trong câu?","Hành động xảy ra bất ngờ, MỘT lần, đã trọn vẹn trong quá khứ: không phải thói quen, cũng không phải khung cảnh.","Hành động trọn vẹn một lần trong quá khứ dùng passé composé, không dùng imparfait."]'::jsonb, 'nhap', 'ai_nhap'),
  ('mrhsyqeiye4c86', '["Câu trả lời nằm ở đoạn CUỐI bài, đoạn nói về cuộc sống của cư dân khu phố cổ.","Đọc hai vế « Fini… » và « adieu… »: cư dân mất đi những gì?","« magasins de quartier » và « boutiques d''autrefois » được diễn đạt lại bằng từ khác trong một phương án."]'::jsonb, 'nhap', 'ai_nhap'),
  ('mrhsymdo9p6ii6', '["Tìm lời của người làm trong ngành khách sạn ở đoạn đầu bài.","Ông Laurent Lopez nói gì về doanh thu (« chiffre d''affaires ») của khách sạn mấy năm gần đây: tăng hay giảm?","Khách du lịch giờ chọn ở đâu thay cho khách sạn? Điều đó tác động thế nào tới số khách của khách sạn?"]'::jsonb, 'nhap', 'ai_nhap'),
  ('qmuof28wy007', '["« chaud » ở đây miêu tả cà phê như thế nào (tính chất của nó), không phải thứ nó sở hữu.","Miêu tả tính chất bằng tính từ thì dùng être. Lưu ý: « avoir chaud » chỉ dùng cho NGƯỜI thấy nóng.","« Le café » là ngôi thứ ba số ít, giống « il »."]'::jsonb, 'nhap', 'ai_nhap'),
  ('qmuof28wy011', '["Ở đâu có nhiều con đường gặp nhau, để người ta có thể « prendre la deuxième rue à droite »?","Từ cần điền chỉ một ĐIỂM giao nhau của các con đường trong thành phố.","Loại các chỗ không có ngã rẽ: bến sông, bãi đỗ xe, cây cầu."]'::jsonb, 'nhap', 'ai_nhap'),
  ('qmuof28wy005', '["« en retard » (bị muộn) miêu tả trạng thái của chủ ngữ.","Tiếng Pháp nói cố định « être en retard », không dùng avoir trong cụm này.","Chia être với « ils »."]'::jsonb, 'nhap', 'ai_nhap'),
  ('qmuof28wy009', '["« gentil » là tính từ miêu tả người: dùng être hay avoir?","Với « vous », phần lớn động từ tận cùng bằng -ez, nhưng être là ngoại lệ.","Nhớ dấu mũ trên chữ e đầu tiên: dấu được tính khi chấm."]'::jsonb, 'nhap', 'ai_nhap')
) v(question_id, buoc, trang_thai, nguon)
where exists (select 1 from public.questions q where q.id = v.question_id)
on conflict (question_id) do nothing;
