-- 395: lời dặn bài kiểm tra cuối Chủ đề 2 (A1) thôi hứa « Phần Nghe vào bài khi có audio »: bài chỉ có ba phần.
-- Không đụng câu hỏi hay đáp án. Chạy lại không đổi gì thêm.
update public.exercises
   set consigne = replace(replace(consigne, 'Ba phần trên máy: ', 'Ba phần: '), ' Phần Nghe vào bài khi có audio.', '')
 where id = 'gta1cd2kt';
