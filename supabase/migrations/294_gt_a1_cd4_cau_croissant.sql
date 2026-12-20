-- Giáo trình A1, CĐ4, bài kiểm tra cuối chủ đề, câu Đọc 2: « achetez » dễ hiểu là mua 5 cái,
-- nên đổi thành « payez … repartez avec » (đáp án vẫn là 6). Chỉ đổi lời câu hỏi.
update public.questions
set prompt = 'Đọc. Vous payez 5 croissants. Vous repartez avec combien de croissants ?'
where id = 'gta1cd4ktq11'
  and prompt = 'Đọc. Vous achetez 5 croissants. Vous avez combien de croissants ?';
