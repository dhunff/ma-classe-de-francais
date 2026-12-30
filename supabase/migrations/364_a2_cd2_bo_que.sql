-- 364: Giáo trình A2 Chủ đề 2, bỏ hợp phân từ với « que » (điểm C1 bản soát, chủ dự án duyệt 30/12/2026; Chủ đề 7 dạy điểm này).
-- Giữ mã câu, đáp án và vị trí đáp án. Đề đã bị sửa tay khác bản cũ thì bỏ qua câu đó. Nguồn: scripts/nhap/gtA2/cd2.mjs.
update public.questions q set prompt = v.prompt, payload = v.payload, answer_key = v.answer_key, explanation = v.explanation
from (values
  ('gta2cd2np21q07', 'La lettre que tu as ___ est très belle.', 'La lettre ? Tu l''as ___ hier soir.', '{"options":["écrite","écrit","écrits"]}'::jsonb, '{"answer":0}'::jsonb, 'Đáp án: écrite. L'' thay cho la lettre, đứng trước động từ.'),
  ('gta2cd2np23q04', 'Les amis que j''ai ___ sont venus. (inviter)', 'Mes amis ? Je les ai ___ à mon anniversaire. (inviter)', '{}'::jsonb, '{"accepted":"invités"}'::jsonb, 'Đáp án: invités.'),
  ('gta2cd2np23q07', 'La maison que nous avons ___ était trop petite. (visiter)', 'La maison ? Nous l''avons ___ samedi. (visiter)', '{}'::jsonb, '{"accepted":"visitée"}'::jsonb, 'Đáp án: visitée.')
) as v(id, de_cu, prompt, payload, answer_key, explanation)
where q.id = v.id and q.prompt in (v.de_cu, v.prompt);
