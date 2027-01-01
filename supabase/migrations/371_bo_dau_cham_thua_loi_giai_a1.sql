-- Bỏ dấu chấm thừa ở lời giải Giáo trình A1 (01/01/2027, chủ dự án yêu cầu): « Durand.. » và « Bonjour !. ».
-- 352 câu, chỉ cột explanation; dấu ba chấm giữ nguyên. Chạy lại không đổi gì thêm.
update public.questions set explanation = regexp_replace(regexp_replace(explanation, '([^.])\.\.(?!\.)', '\1.', 'g'), '([?!])\s*\.(?!\.)', '\1', 'g') where exercise_id like 'gta1%' and explanation ~ '([^.]\.\.(?!\.)|[?!]\s*\.(?!\.))';
