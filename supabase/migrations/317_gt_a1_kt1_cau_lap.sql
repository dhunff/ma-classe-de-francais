-- 317: Kiểm tra giữa chặng 1, Viết (tout public), câu 1: câu « Cours proposés : … » in hai lần, bỏ một lần.
-- Chỉ sửa đề của đúng câu này, không xoá câu, nên bài đã xuất bản hay đã có lượt làm vẫn chạy được. Chạy lại không đổi gì.
update public.questions
set prompt = replace(prompt,
  'Cours proposés : yoga (lundi, mercredi 19 h) • zumba (mardi 18 h 30) • natation (samedi 9 h). Cours proposés : yoga (lundi, mercredi 19 h) • zumba (mardi 18 h 30) • natation (samedi 9 h).',
  'Cours proposés : yoga (lundi, mercredi 19 h) • zumba (mardi 18 h 30) • natation (samedi 9 h).')
where id = 'gta1kt1viettpq01';
