-- 301: Giáo trình DELF A1, file prompt Phần 6 (20/12): Kiểm tra giữa chặng 1. Viết TP in lịch lớp trên phiếu;
-- Nói phần 2 đủ 12 thẻ, mỗi lượt bốc 6 (meta.bocThe). Ba bài chưa có lượt làm nên thay cả bộ câu.
-- 301: Giáo trình DELF A1. Thay câu hỏi của bài nháp gta1kt1viettp, gta1kt1noitp, gta1kt1noijr (sinh bởi scripts/nhap/gt_a1.mjs --thay=gta1kt1viettp,gta1kt1noitp,gta1kt1noijr).
-- Chỉ cho bài còn là nháp: bài đã có lượt làm thì dừng cả migration.
begin;
do $$ begin if exists (select 1 from public.attempts where exercise_id = 'gta1kt1viettp') then raise exception 'Bài gta1kt1viettp đã có lượt làm, không thay câu hỏi'; end if; end $$;
update public.exercises set reading_text = null, consigne = '<p>Hai bài, 30 phút. Bài 1: điền phiếu (thông tin có thể tưởng tượng nhưng phải hợp lý). Bài 2: viết tin nhắn, ít nhất 40 từ.</p>' where id = 'gta1kt1viettp';
delete from public.questions where exercise_id = 'gta1kt1viettp';
insert into public.questions (id, exercise_id, ord, type, prompt, payload, answer_key, explanation) values
  ('gta1kt1viettpq01', 'gta1kt1viettp', 1, 'formulaire', 'Vous voulez vous inscrire au centre sportif « Forme et Santé ». Complétez la fiche. Cours proposés : yoga (lundi, mercredi 19 h) • zumba (mardi 18 h 30) • natation (samedi 9 h). Cours proposés : yoga (lundi, mercredi 19 h) • zumba (mardi 18 h 30) • natation (samedi 9 h).', '{"champs":[{"id":"gta1kt1viettpc1","nhan":"Nom"},{"id":"gta1kt1viettpc2","nhan":"Prénom"},{"id":"gta1kt1viettpc3","nhan":"Date de naissance"},{"id":"gta1kt1viettpc4","nhan":"Nationalité"},{"id":"gta1kt1viettpc5","nhan":"Adresse"},{"id":"gta1kt1viettpc6","nhan":"Téléphone"},{"id":"gta1kt1viettpc7","nhan":"Profession"},{"id":"gta1kt1viettpc8","nhan":"Situation de famille"},{"id":"gta1kt1viettpc9","nhan":"Cours choisi (jour et heure)"},{"id":"gta1kt1viettpc10","nhan":"Courriel"}]}'::jsonb, '{}'::jsonb, null),
  ('gta1kt1viettpq02', 'gta1kt1viettp', 2, 'open', 'Votre ami français, Pierre, vous demande comment est votre nouvelle vie de travail. Vous lui écrivez un message : vous parlez de vos horaires, de votre journée et de vos collègues. (40 mots minimum)', '{}'::jsonb, '{"model":"Salut Pierre ! Mon nouveau travail est super. Je travaille du lundi au vendredi, de 8 h 30 à 17 h. Le matin, je me lève à 6 h 30 et je prends le bus. À midi, je déjeune avec mes collègues. Ils sont très sympas ! Ma chef s''appelle Anne, elle est jeune et très patiente. Le soir, je fais souvent du sport. Et toi, ça va ? À bientôt ! Lan"}'::jsonb, null);
do $$ begin if exists (select 1 from public.attempts where exercise_id = 'gta1kt1noitp') then raise exception 'Bài gta1kt1noitp đã có lượt làm, không thay câu hỏi'; end if; end $$;
update public.exercises set reading_text = null, consigne = '<p>Phần 1 (Entretien dirigé): trả lời câu hỏi của giám khảo bằng câu trọn vẹn. Phần 2 (Échange d''informations): bạn bốc ngẫu nhiên 6 trong 12 thẻ; với mỗi thẻ, đặt MỘT câu hỏi cho giám khảo (dùng vous, có động từ).</p>' where id = 'gta1kt1noitp';
delete from public.questions where exercise_id = 'gta1kt1noitp';
insert into public.questions (id, exercise_id, ord, type, prompt, payload, answer_key, explanation) values
  ('gta1kt1noitpq01', 'gta1kt1noitp', 1, 'open', 'Phần 1. Bonjour ! Comment vous appelez-vous ?', '{}'::jsonb, '{}'::jsonb, null),
  ('gta1kt1noitpq02', 'gta1kt1noitp', 2, 'open', 'Phần 1. Quel âge avez-vous ?', '{}'::jsonb, '{}'::jsonb, null),
  ('gta1kt1noitpq03', 'gta1kt1noitp', 3, 'open', 'Phần 1. Vous habitez où ?', '{}'::jsonb, '{}'::jsonb, null),
  ('gta1kt1noitpq04', 'gta1kt1noitp', 4, 'open', 'Phần 1. Qu''est-ce que vous faites dans la vie ?', '{}'::jsonb, '{}'::jsonb, null),
  ('gta1kt1noitpq05', 'gta1kt1noitp', 5, 'open', 'Phần 1. Vous avez des frères et sœurs ?', '{}'::jsonb, '{}'::jsonb, null),
  ('gta1kt1noitpq06', 'gta1kt1noitp', 6, 'open', 'Phần 1. Décrivez une personne de votre famille.', '{}'::jsonb, '{}'::jsonb, null),
  ('gta1kt1noitpq07', 'gta1kt1noitp', 7, 'open', 'Phần 1. À quelle heure vous vous levez ?', '{}'::jsonb, '{}'::jsonb, null),
  ('gta1kt1noitpq08', 'gta1kt1noitp', 8, 'open', 'Phần 1. Qu''est-ce que vous faites le week-end ?', '{}'::jsonb, '{}'::jsonb, null),
  ('gta1kt1noitpq09', 'gta1kt1noitp', 9, 'open', 'Phần 2. Posez une question à l''examinateur avec la carte : « Nationalité ? »', '{}'::jsonb, '{"model":"Quelle est votre nationalité ?"}'::jsonb, null),
  ('gta1kt1noitpq10', 'gta1kt1noitp', 10, 'open', 'Phần 2. Posez une question à l''examinateur avec la carte : « Âge ? »', '{}'::jsonb, '{"model":"Quel âge avez-vous ?"}'::jsonb, null),
  ('gta1kt1noitpq11', 'gta1kt1noitp', 11, 'open', 'Phần 2. Posez une question à l''examinateur avec la carte : « Prénom ? »', '{}'::jsonb, '{"model":"Comment vous appelez-vous ?"}'::jsonb, null),
  ('gta1kt1noitpq12', 'gta1kt1noitp', 12, 'open', 'Phần 2. Posez une question à l''examinateur avec la carte : « Frères et sœurs ? »', '{}'::jsonb, '{"model":"Vous avez des frères et sœurs ?"}'::jsonb, null),
  ('gta1kt1noitpq13', 'gta1kt1noitp', 13, 'open', 'Phần 2. Posez une question à l''examinateur avec la carte : « Enfants ? »', '{}'::jsonb, '{"model":"Vous avez des enfants ?"}'::jsonb, null),
  ('gta1kt1noitpq14', 'gta1kt1noitp', 14, 'open', 'Phần 2. Posez une question à l''examinateur avec la carte : « Animal ? »', '{}'::jsonb, '{"model":"Vous avez un animal ?"}'::jsonb, null),
  ('gta1kt1noitpq15', 'gta1kt1noitp', 15, 'open', 'Phần 2. Posez une question à l''examinateur avec la carte : « Cheveux ? »', '{}'::jsonb, '{"model":"Vous avez les cheveux longs ou courts ?"}'::jsonb, null),
  ('gta1kt1noitpq16', 'gta1kt1noitp', 16, 'open', 'Phần 2. Posez une question à l''examinateur avec la carte : « Réveil ? »', '{}'::jsonb, '{"model":"À quelle heure est-ce que vous vous réveillez ?"}'::jsonb, null),
  ('gta1kt1noitpq17', 'gta1kt1noitp', 17, 'open', 'Phần 2. Posez une question à l''examinateur avec la carte : « Petit-déjeuner ? »', '{}'::jsonb, '{"model":"Qu''est-ce que vous prenez au petit-déjeuner ?"}'::jsonb, null),
  ('gta1kt1noitpq18', 'gta1kt1noitp', 18, 'open', 'Phần 2. Posez une question à l''examinateur avec la carte : « Week-end ? »', '{}'::jsonb, '{"model":"Qu''est-ce que vous faites le week-end ?"}'::jsonb, null),
  ('gta1kt1noitpq19', 'gta1kt1noitp', 19, 'open', 'Phần 2. Posez une question à l''examinateur avec la carte : « Ménage ? »', '{}'::jsonb, '{"model":"Qui fait le ménage chez vous ?"}'::jsonb, null),
  ('gta1kt1noitpq20', 'gta1kt1noitp', 20, 'open', 'Phần 2. Posez une question à l''examinateur avec la carte : « Profession ? »', '{}'::jsonb, '{"model":"Qu''est-ce que vous faites dans la vie ?"}'::jsonb, null);
do $$ begin if exists (select 1 from public.attempts where exercise_id = 'gta1kt1noijr') then raise exception 'Bài gta1kt1noijr đã có lượt làm, không thay câu hỏi'; end if; end $$;
update public.exercises set reading_text = null, consigne = '<p>Phần 1 (Entretien dirigé): trả lời câu hỏi của giám khảo bằng câu trọn vẹn. Phần 2 (Échange d''informations): bạn bốc ngẫu nhiên 6 trong 12 thẻ; với mỗi thẻ, đặt MỘT câu hỏi cho giám khảo (dùng vous, có động từ).</p>' where id = 'gta1kt1noijr';
delete from public.questions where exercise_id = 'gta1kt1noijr';
insert into public.questions (id, exercise_id, ord, type, prompt, payload, answer_key, explanation) values
  ('gta1kt1noijrq01', 'gta1kt1noijr', 1, 'open', 'Phần 1. Salut ! Comment tu t''appelles ?', '{}'::jsonb, '{}'::jsonb, null),
  ('gta1kt1noijrq02', 'gta1kt1noijr', 2, 'open', 'Phần 1. Tu as quel âge ?', '{}'::jsonb, '{}'::jsonb, null),
  ('gta1kt1noijrq03', 'gta1kt1noijr', 3, 'open', 'Phần 1. Tu es en quelle classe ?', '{}'::jsonb, '{}'::jsonb, null),
  ('gta1kt1noijrq04', 'gta1kt1noijr', 4, 'open', 'Phần 1. Tu habites avec qui ?', '{}'::jsonb, '{}'::jsonb, null),
  ('gta1kt1noijrq05', 'gta1kt1noijr', 5, 'open', 'Phần 1. Comment est ton meilleur ami / ta meilleure amie ?', '{}'::jsonb, '{}'::jsonb, null),
  ('gta1kt1noijrq06', 'gta1kt1noijr', 6, 'open', 'Phần 1. Tu commences l''école à quelle heure ?', '{}'::jsonb, '{}'::jsonb, null),
  ('gta1kt1noijrq07', 'gta1kt1noijr', 7, 'open', 'Phần 1. Qu''est-ce que tu fais après l''école ?', '{}'::jsonb, '{}'::jsonb, null),
  ('gta1kt1noijrq08', 'gta1kt1noijr', 8, 'open', 'Phần 1. Tu aides à la maison ? Qu''est-ce que tu fais ?', '{}'::jsonb, '{}'::jsonb, null),
  ('gta1kt1noijrq09', 'gta1kt1noijr', 9, 'open', 'Phần 2. Posez une question à l''examinateur avec la carte : « Nationalité ? »', '{}'::jsonb, '{"model":"Quelle est votre nationalité ?"}'::jsonb, null),
  ('gta1kt1noijrq10', 'gta1kt1noijr', 10, 'open', 'Phần 2. Posez une question à l''examinateur avec la carte : « Âge ? »', '{}'::jsonb, '{"model":"Quel âge avez-vous ?"}'::jsonb, null),
  ('gta1kt1noijrq11', 'gta1kt1noijr', 11, 'open', 'Phần 2. Posez une question à l''examinateur avec la carte : « Prénom ? »', '{}'::jsonb, '{"model":"Comment vous appelez-vous ?"}'::jsonb, null),
  ('gta1kt1noijrq12', 'gta1kt1noijr', 12, 'open', 'Phần 2. Posez une question à l''examinateur avec la carte : « Frères et sœurs ? »', '{}'::jsonb, '{"model":"Vous avez des frères et sœurs ?"}'::jsonb, null),
  ('gta1kt1noijrq13', 'gta1kt1noijr', 13, 'open', 'Phần 2. Posez une question à l''examinateur avec la carte : « Enfants ? »', '{}'::jsonb, '{"model":"Vous avez des enfants ?"}'::jsonb, null),
  ('gta1kt1noijrq14', 'gta1kt1noijr', 14, 'open', 'Phần 2. Posez une question à l''examinateur avec la carte : « Animal ? »', '{}'::jsonb, '{"model":"Vous avez un animal ?"}'::jsonb, null),
  ('gta1kt1noijrq15', 'gta1kt1noijr', 15, 'open', 'Phần 2. Posez une question à l''examinateur avec la carte : « Cheveux ? »', '{}'::jsonb, '{"model":"Vous avez les cheveux longs ou courts ?"}'::jsonb, null),
  ('gta1kt1noijrq16', 'gta1kt1noijr', 16, 'open', 'Phần 2. Posez une question à l''examinateur avec la carte : « Réveil ? »', '{}'::jsonb, '{"model":"À quelle heure est-ce que vous vous réveillez ?"}'::jsonb, null),
  ('gta1kt1noijrq17', 'gta1kt1noijr', 17, 'open', 'Phần 2. Posez une question à l''examinateur avec la carte : « Petit-déjeuner ? »', '{}'::jsonb, '{"model":"Qu''est-ce que vous prenez au petit-déjeuner ?"}'::jsonb, null),
  ('gta1kt1noijrq18', 'gta1kt1noijr', 18, 'open', 'Phần 2. Posez une question à l''examinateur avec la carte : « Week-end ? »', '{}'::jsonb, '{"model":"Qu''est-ce que vous faites le week-end ?"}'::jsonb, null),
  ('gta1kt1noijrq19', 'gta1kt1noijr', 19, 'open', 'Phần 2. Posez une question à l''examinateur avec la carte : « Ménage ? »', '{}'::jsonb, '{"model":"Qui fait le ménage chez vous ?"}'::jsonb, null),
  ('gta1kt1noijrq20', 'gta1kt1noijr', 20, 'open', 'Phần 2. Posez une question à l''examinateur avec la carte : « Profession ? »', '{}'::jsonb, '{"model":"Qu''est-ce que vous faites dans la vie ?"}'::jsonb, null);
update public.exercises set meta = meta || '{"bocThe":{"tien":"Phần 2.","so":6}}'::jsonb where id in ('gta1kt1noitp','gta1kt1noijr');
commit;
