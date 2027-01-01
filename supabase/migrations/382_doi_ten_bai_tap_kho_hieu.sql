-- 382: đổi tên bài tập khó hiểu trong Giáo trình cho khớp tên bài học mới (chủ dự án, 01/01/2027).
-- Chỉ thay cụm chữ cũ trong tên, theo đúng mã bài: giữ nguyên « [NHÁP] » nếu còn, không đụng câu hỏi, đáp án, bài đã làm.
-- Chạy lại không đổi gì thêm; tên đã được sửa tay khác bản cũ thì bỏ qua.
update public.exercises e
set title = replace(e.title, v.cu, v.moi)
from (values
  ('gta1kbdocdotp', 'Bài đo', 'Bài kiểm tra'),
  ('gta1kbdocdojr', 'Bài đo', 'Bài kiểm tra'),
  ('gta1kbvietdotp', 'Bài đo', 'Bài kiểm tra'),
  ('gta1kbvietdojr', 'Bài đo', 'Bài kiểm tra'),
  ('gta1kbnoidotp', 'Bài đo', 'Bài kiểm tra'),
  ('gta1kbnoidojr', 'Bài đo', 'Bài kiểm tra'),
  ('gta1kbnghedotp', 'Bài đo', 'Bài kiểm tra'),
  ('gta1kbnghedojr', 'Bài đo', 'Bài kiểm tra'),
  ('gta2kbdocdotp', 'Bài đo', 'Bài kiểm tra'),
  ('gta2kbdocdojr', 'Bài đo', 'Bài kiểm tra'),
  ('gta2kbvietdotp', 'Bài đo', 'Bài kiểm tra'),
  ('gta2kbvietdojr', 'Bài đo', 'Bài kiểm tra'),
  ('gta2kbnoidotp', 'Bài đo', 'Bài kiểm tra'),
  ('gta2kbnoidojr', 'Bài đo', 'Bài kiểm tra'),
  ('gta2kbnghedotp', 'Bài đo', 'Bài kiểm tra'),
  ('gta2kbnghedojr', 'Bài đo', 'Bài kiểm tra'),
  ('gta1kbviet2y', 'đủ ý của đề chưa?', 'tìm ý còn thiếu so với đề'),
  ('gta1kbviet4loi', 'sửa bài trước khi nộp', 'sửa tám lỗi trong một tin nhắn'),
  ('gta2kbnghe4', 'Bốn hội thoại, hai tình huống thừa', 'Ghép bốn hội thoại với tình huống'),
  ('gtb1cd1tv2', 'những bước ngoặt', 'những bước ngoặt trong đời'),
  ('gtb1cd1tv4', 'gọi tên cảm xúc', 'từ chỉ cảm xúc'),
  ('gtb1cd3ll3', 'so hai lựa chọn', 'so sánh hai lựa chọn')
) as v(id, cu, moi)
where e.id = v.id
  and position(v.cu in e.title) > 0
  and position(v.moi in e.title) = 0;
