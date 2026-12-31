-- 366: năm bài Nghe A1 đổi tên người Việt thành tên Pháp (chủ dự án duyệt 31/12/2026). Âm thanh, câu hỏi và lời chép đổi
-- cùng một lượt: file mới mang đuôi « -v2 », file cũ còn nguyên trên kho. Giữ mã bài, mã câu, thứ tự phương án, đáp án.
-- Chạy lại không đổi gì thêm. Nguồn: scripts/nhap/khoiB_nghe.mjs, scripts/nhap/kiemTraChang_nghe.mjs.
begin;
update public.questions set payload = replace(payload::text, 'Linh est en vacances.', 'Chloé est en vacances.')::jsonb
where exercise_id = 'gta1kbnghe3jr' and payload::text like '%Linh est en vacances.%';
update public.questions set prompt = replace(prompt, 'Linh', 'Chloé')
where exercise_id = 'gta1kbnghe3jr' and prompt = 'Qu''est-ce que Linh doit apporter ?';
update public.questions set payload = replace(payload::text, 'Madame Pham travaille.', 'Madame Fournier travaille.')::jsonb
where exercise_id = 'gta1kbnghe3tp' and payload::text like '%Madame Pham travaille.%';
update public.questions set prompt = replace(prompt, 'monsieur Tran', 'monsieur Lambert')
where exercise_id = 'gta1kt1nghetp' and prompt = 'Document 3. Qu''est-ce que monsieur Tran doit faire ?';

update public.loi_nghe set loi = replace(loi::text, 'Linh', 'Chloé')::jsonb where exercise_id = 'gta1kbnghe3jr';
update public.loi_nghe set loi = replace(loi::text, 'madame Pham', 'madame Fournier')::jsonb where exercise_id = 'gta1kbnghe3tp';
update public.loi_nghe set loi = replace(loi::text, 'pour Nam.', 'pour Théo.')::jsonb where exercise_id = 'gta1kbnghedojr';
update public.loi_nghe set loi = replace(loi::text, 'Salut Nam,', 'Salut Lucas,')::jsonb where exercise_id = 'gta1kt1nghejr';
update public.loi_nghe set loi = replace(replace(jsonb_set(loi, '{2,giong}', '"shimmer"')::text, 'Salut Minh,', 'Salut Julien,'), 'monsieur Tran', 'monsieur Lambert')::jsonb
where exercise_id = 'gta1kt1nghetp' and loi #>> '{2,chu}' like 'Bonjour monsieur Tran,%';

update public.exercises set audio_url = replace(audio_url, '/kb-' || id || '.mp3', '/kb-' || id || '-v2.mp3'),
  meta = jsonb_set(meta, '{audioGoc}', to_jsonb(replace(meta->>'audioGoc', '/kb-' || id || '.mp3', '/kb-' || id || '-v2.mp3')))
where id in ('gta1kbnghe3jr', 'gta1kbnghe3tp', 'gta1kbnghedojr', 'gta1kt1nghejr', 'gta1kt1nghetp') and audio_url like '%/kb-' || id || '.mp3';
commit;
