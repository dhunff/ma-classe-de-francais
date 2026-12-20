-- 300: Giáo trình DELF A1, file prompt Phần 5 (20/12): bài kiểm tra cuối CĐ2 theo khung 25 điểm như CĐ3 đến CĐ5
-- (Nghe 6 chờ audio CD2-TEST-01 + Từ vựng và ngữ pháp 9 + Đọc 5 + Viết tin nhắn 40 từ 5). Bài chưa có lượt làm nên thay cả bộ câu.
-- 300: Giáo trình DELF A1. Thay câu hỏi của bài nháp gta1cd2kt (sinh bởi scripts/nhap/gt_a1.mjs --thay=gta1cd2kt).
-- Chỉ cho bài còn là nháp: bài đã có lượt làm thì dừng cả migration.
begin;
do $$ begin if exists (select 1 from public.attempts where exercise_id = 'gta1cd2kt') then raise exception 'Bài gta1cd2kt đã có lượt làm, không thay câu hỏi'; end if; end $$;
update public.exercises set reading_text = '<p><strong>Phần C.</strong> Salut Nina ! Je te présente mon correspondant anglais, Oliver. Il arrive dimanche à 11 h à la gare. Il a 16 ans. Il est grand, il a les cheveux blonds et il porte un pull vert. Il est drôle et très poli. Il a deux sœurs et un chien. Tu peux venir avec moi à la gare ? Merci ! Hugo</p>', consigne = '<p>Ba phần trên máy: Từ vựng và ngữ pháp, Đọc (văn bản bên trên), Viết tin nhắn 40 từ. Phần Nghe vào bài khi có audio. Đạt từ 50% thì sang Chủ đề 3.</p>' where id = 'gta1cd2kt';
delete from public.questions where exercise_id = 'gta1cd2kt';
insert into public.questions (id, exercise_id, ord, type, prompt, payload, answer_key, explanation) values
  ('gta1cd2ktq01', 'gta1cd2kt', 1, 'fill', 'Từ vựng. La sœur de mon père est ma ___ .', '{}'::jsonb, '{"accepted":"tante"}'::jsonb, 'Đáp án: tante.'),
  ('gta1cd2ktq02', 'gta1cd2kt', 2, 'fill', 'Từ vựng. Le fils de ma tante est mon ___ .', '{}'::jsonb, '{"accepted":"cousin"}'::jsonb, 'Đáp án: cousin.'),
  ('gta1cd2ktq03', 'gta1cd2kt', 3, 'fill', 'Từ vựng. Le contraire de « paresseux » : ___ .', '{}'::jsonb, '{"accepted":"travailleur"}'::jsonb, 'Đáp án: travailleur.'),
  ('gta1cd2ktq04', 'gta1cd2kt', 4, 'qcm', 'Ngữ pháp. Paul aime ___ sœur.', '{"options":["son","sa"]}'::jsonb, '{"answer":1}'::jsonb, 'Đáp án: sa.'),
  ('gta1cd2ktq05', 'gta1cd2kt', 5, 'qcm', 'Ngữ pháp. ___ amie s''appelle Inès.', '{"options":["Ma","Mon"]}'::jsonb, '{"answer":1}'::jsonb, 'Đáp án: Mon.'),
  ('gta1cd2ktq06', 'gta1cd2kt', 6, 'qcm', 'Ngữ pháp. Je n''ai pas ___ chien.', '{"options":["un","de"]}'::jsonb, '{"answer":1}'::jsonb, 'Đáp án: de.'),
  ('gta1cd2ktq07', 'gta1cd2kt', 7, 'qcm', 'Ngữ pháp. Mes sœurs sont ___.', '{"options":["sportifs","sportives"]}'::jsonb, '{"answer":1}'::jsonb, 'Đáp án: sportives.'),
  ('gta1cd2ktq08', 'gta1cd2kt', 8, 'fill', 'Ngữ pháp. Ma mère est (gentil) ___ .', '{}'::jsonb, '{"accepted":"gentille"}'::jsonb, 'Đáp án: gentille.'),
  ('gta1cd2ktq09', 'gta1cd2kt', 9, 'qcm', 'Ngữ pháp. ___ mon voisin.', '{"options":["C''est","Il est"]}'::jsonb, '{"answer":0}'::jsonb, 'Đáp án: C''est.'),
  ('gta1cd2ktq10', 'gta1cd2kt', 10, 'fill', 'Đọc. Oliver arrive quel jour ?', '{}'::jsonb, '{"accepted":"dimanche|le dimanche|Il arrive dimanche"}'::jsonb, 'Đáp án: dimanche.'),
  ('gta1cd2ktq11', 'gta1cd2kt', 11, 'fill', 'Đọc. Oliver arrive à quelle heure ?', '{}'::jsonb, '{"accepted":"À 11 h|11 h|11h|à 11h|à 11 heures|onze heures"}'::jsonb, 'Đáp án: À 11 h.'),
  ('gta1cd2ktq12', 'gta1cd2kt', 12, 'qcm', 'Đọc. Comment reconnaître Oliver ?', '{"options":["Il est grand, il a les cheveux roux et il porte une veste verte.","Il est grand, il a les cheveux blonds et il porte un pull vert.","Il est petit, il a les cheveux noirs et il porte un pull bleu."]}'::jsonb, '{"answer":1}'::jsonb, 'Đáp án: Il est grand, il a les cheveux blonds et il porte un pull vert..'),
  ('gta1cd2ktq13', 'gta1cd2kt', 13, 'fill', 'Đọc. Oliver a combien de sœurs ?', '{}'::jsonb, '{"accepted":"Deux|2|deux sœurs|Il a deux sœurs"}'::jsonb, 'Đáp án: Deux.'),
  ('gta1cd2ktq14', 'gta1cd2kt', 14, 'qcm', 'Đọc. Qu''est-ce que Hugo demande à Nina ?', '{"options":["De préparer un gâteau pour Oliver.","D''écrire un message à Oliver.","De venir avec lui à la gare."]}'::jsonb, '{"answer":2}'::jsonb, 'Đáp án: De venir avec lui à la gare..'),
  ('gta1cd2ktq15', 'gta1cd2kt', 15, 'open', 'Viết. Vous avez un nouveau correspondant français, Tom. Écrivez-lui un message pour présenter votre famille : combien de personnes, leur âge, leur physique et leur caractère. Posez-lui une question. (40 mots minimum)', '{}'::jsonb, '{"model":"Salut Tom ! Dans ma famille, nous sommes quatre. Mon père a cinquante ans, il est grand et très drôle. Ma mère est petite et gentille. J''ai une sœur, elle a douze ans, elle est bavarde mais sympa. Et toi, tu as des frères et sœurs ? À bientôt ! Minh"}'::jsonb, null);
commit;
