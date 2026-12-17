-- 17/12 (chủ dự án): bài « Remplacez le sujet par un pronom », câu 7 « Toi et ta sœur, vous êtes japonaises ? »
-- đã có sẵn đại từ « vous » trong đề nên học sinh hiểu thành câu hỏi và trả lời « Nous sommes japonaises ».
-- Đổi sang chủ ngữ là danh từ, giữ đúng điểm ngữ pháp (vous cho « toi et ta sœur » đã có ở câu khác của bài).
update public.questions
set prompt = 'Ta sœur et ta cousine sont japonaises. → ___',
    answer_key = jsonb_set(answer_key, '{accepted}', '"Elles sont japonaises"'::jsonb),
    explanation = '« Ta sœur et ta cousine » là hai người nữ, nên thay bằng « elles » : Elles sont japonaises.'
where id = 'gta1cd1np13q07';
