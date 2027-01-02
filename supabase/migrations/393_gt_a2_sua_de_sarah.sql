-- 393: Giáo trình A2, « Luyện thêm »: thư gốc không gửi cho Sarah nên đề là « le message de Sarah », không phải « la réponse » (Học thuật soát 02/01/2027).
-- Chỉ đổi đề của ba câu; đáp án, mã câu giữ nguyên. Chạy lại không đổi gì thêm.
update public.questions
   set prompt = replace(prompt, 'Écrivez la réponse de Sarah.', 'Écrivez le message de Sarah.')
 where id in ('gta2cd7lt25q01', 'gta2cd8lt26q01', 'gta2cd9lt26q01');
