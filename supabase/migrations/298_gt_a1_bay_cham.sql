-- 298: Giáo trình DELF A1, file prompt Phần 3 (20/12): sửa 5 bẫy chấm tự động.
-- (1) 8 câu « (a / b) ___ » thành nút chọn (qcm); (2) CĐ3 TV6 câu 5, 6, 9 giữ « le » trong đáp án;
-- (3) câu đặt câu hỏi nhận lên giọng, est-ce que, đảo ngữ, đề ghi tu/vous; (4) giờ nhận có hoặc không có buổi;
-- (5) CĐ5 NP1.2 câu 8 có ghi chú de + le = du, sơ đồ ghi rõ gare cạnh hôtel; « d' » nhận cả khi gõ liền từ sau.
-- Các bài ĐÃ có lượt làm: KHÔNG xoá câu, cập nhật tại chỗ theo id (sinh từ scripts/nhap/gt_a1.mjs --thay rồi đổi sang upsert).
begin;
update public.exercises set consigne = '<p>Trouvez la question.</p>' where id = 'gta1cd1np54' and store = 'practice';
insert into public.questions (id, exercise_id, ord, type, prompt, payload, answer_key, explanation) values
  ('gta1cd1np54q01', 'gta1cd1np54', 1, 'fill', '___ ? Je m''appelle Laura.', '{}'::jsonb, '{"accepted":"Comment vous appelez-vous ?|Vous vous appelez comment ?|Comment est-ce que vous vous appelez ?|Comment vous vous appelez ?"}'::jsonb, 'Đáp án: Comment est-ce que vous vous appelez ?.'),
  ('gta1cd1np54q02', 'gta1cd1np54', 2, 'fill', '___ ? J''ai trente et un ans.', '{}'::jsonb, '{"accepted":"Quel âge avez-vous ?|Vous avez quel âge ?|Quel âge vous avez ?|Quel âge est-ce que vous avez ?"}'::jsonb, 'Đáp án: Quel âge est-ce que vous avez ?.'),
  ('gta1cd1np54q03', 'gta1cd1np54', 3, 'fill', '___ ? Je suis canadienne.', '{}'::jsonb, '{"accepted":"Quelle est votre nationalité ?|Vous êtes de quelle nationalité ?"}'::jsonb, 'Đáp án: Quelle est votre nationalité ?.'),
  ('gta1cd1np54q04', 'gta1cd1np54', 4, 'fill', '___ ? J''habite à Montréal.', '{}'::jsonb, '{"accepted":"Où habitez-vous ?|Vous habitez où ?|Où est-ce que vous habitez ?|Où vous habitez ?"}'::jsonb, 'Đáp án: Où est-ce que vous habitez ?.'),
  ('gta1cd1np54q05', 'gta1cd1np54', 5, 'fill', '___ ? Je suis photographe.', '{}'::jsonb, '{"accepted":"Qu''est-ce que vous faites dans la vie ?|Quelle est votre profession ?|Quelle est votre profession|Vous faites quoi dans la vie ?"}'::jsonb, 'Đáp án: Qu''est-ce que vous faites dans la vie ?.'),
  ('gta1cd1np54q06', 'gta1cd1np54', 6, 'fill', '___ ? Je parle français et anglais.', '{}'::jsonb, '{"accepted":"Quelles langues parlez-vous ?|Vous parlez quelles langues ?|Quelles langues vous parlez ?|Quelles langues est-ce que vous parlez ?"}'::jsonb, 'Đáp án: Quelles langues est-ce que vous parlez ?.'),
  ('gta1cd1np54q07', 'gta1cd1np54', 7, 'fill', '___ ? C''est le 06 51 22 47 30.', '{}'::jsonb, '{"accepted":"Quel est votre numéro de téléphone ?|Quel est votre numéro ?|Votre numéro de téléphone ?"}'::jsonb, 'Đáp án: Quel est votre numéro de téléphone ?.'),
  ('gta1cd1np54q08', 'gta1cd1np54', 8, 'fill', '___ ? Oui, je suis mariée.', '{}'::jsonb, '{"accepted":"Est-ce que vous êtes mariée ?|Vous êtes mariée ?|Êtes-vous mariée ?"}'::jsonb, 'Đáp án: Est-ce que vous êtes mariée ?.'),
  ('gta1cd1np54q09', 'gta1cd1np54', 9, 'fill', '___ ? C''est laura.p@mail.ca.', '{}'::jsonb, '{"accepted":"Quelle est votre adresse e-mail ?|Quelle est votre adresse mail ?|Quel est votre e-mail ?|Votre adresse e-mail ?"}'::jsonb, 'Đáp án: Quelle est votre adresse e-mail ?.'),
  ('gta1cd1np54q10', 'gta1cd1np54', 10, 'fill', '___ ? Je suis de Québec.', '{}'::jsonb, '{"accepted":"Vous êtes d''où ?|D''où êtes-vous ?|Vous venez d''où ?|D''où venez-vous ?|D''où vous êtes ?|D''où est-ce que vous êtes ?|D''où vous venez ?|D''où est-ce que vous venez ?"}'::jsonb, 'Đáp án: Vous êtes d''où ?.')
  on conflict (id) do update set type = excluded.type, prompt = excluded.prompt, payload = excluded.payload, answer_key = excluded.answer_key, explanation = excluded.explanation;
update public.exercises set consigne = '<p>Posez la question.</p>' where id = 'gta1cd2ol2' and store = 'practice';
insert into public.questions (id, exercise_id, ord, type, prompt, payload, answer_key, explanation) values
  ('gta1cd2ol2q01', 'gta1cd2ol2', 1, 'fill', '___ ? Il s''appelle Nam.', '{}'::jsonb, '{"accepted":"Comment il s''appelle|Comment s''appelle ton frère|Il s''appelle comment ?|Comment s''appelle-t-il ?|Comment il s''appelle ?|Comment est-ce qu''il s''appelle ?"}'::jsonb, 'Đáp án: Comment il s''appelle.'),
  ('gta1cd2ol2q02', 'gta1cd2ol2', 2, 'fill', '___ ? Elle a quinze ans.', '{}'::jsonb, '{"accepted":"Quel âge elle a|Elle a quel âge|Quel âge a-t-elle ?|Quel âge elle a ?|Elle a quel âge ?|Quel âge est-ce qu''elle a ?"}'::jsonb, 'Đáp án: Quel âge elle a.'),
  ('gta1cd2ol2q03', 'gta1cd2ol2', 3, 'fill', '___ ? Ils habitent à Lyon.', '{}'::jsonb, '{"accepted":"Où ils habitent|Où habitent-ils|Ils habitent où ?|Où est-ce qu''ils habitent ?|Où ils habitent ?|Où habitent-ils ?"}'::jsonb, 'Đáp án: Où ils habitent.'),
  ('gta1cd2ol2q04', 'gta1cd2ol2', 4, 'fill', '___ ? Elle est infirmière.', '{}'::jsonb, '{"accepted":"Quelle est sa profession|Qu''est-ce qu''elle fait|Elle fait quoi ?|Quelle est sa profession ?"}'::jsonb, 'Đáp án: Quelle est sa profession.'),
  ('gta1cd2ol2q05', 'gta1cd2ol2', 5, 'fill', '___ ? Oui, j''ai deux frères.', '{}'::jsonb, '{"accepted":"Tu as des frères et sœurs|Tu as des frères ?|Vous avez des frères et sœurs ?|Est-ce que tu as des frères et sœurs ?|Tu as des frères et des sœurs ?|Tu as des frères et sœurs ?|As-tu des frères et sœurs ?|Est-ce que tu as des frères ?|As-tu des frères ?|Est-ce que vous avez des frères et sœurs ?|Avez-vous des frères et sœurs ?|Est-ce que tu as des frères et des sœurs ?|As-tu des frères et des sœurs ?"}'::jsonb, 'Đáp án: Tu as des frères et sœurs.'),
  ('gta1cd2ol2q06', 'gta1cd2ol2', 6, 'fill', '___ ? Je suis vietnamien.', '{}'::jsonb, '{"accepted":"Quelle est ta nationalité|Tu es de quelle nationalité ?|Vous êtes de quelle nationalité ?|Quelle est votre nationalité ?"}'::jsonb, 'Đáp án: Quelle est ta nationalité.'),
  ('gta1cd2ol2q07', 'gta1cd2ol2', 7, 'fill', '___ ? C''est mon oncle.', '{}'::jsonb, '{"accepted":"Qui est-ce|C''est qui ?|Qui c''est ?"}'::jsonb, 'Đáp án: Qui est-ce.'),
  ('gta1cd2ol2q08', 'gta1cd2ol2', 8, 'fill', '___ ? Il est grand et brun.', '{}'::jsonb, '{"accepted":"Il est comment|Comment il est ?|Comment est-il ?|Il est comment ?|Comment est-ce qu''il est ?"}'::jsonb, 'Đáp án: Il est comment.')
  on conflict (id) do update set type = excluded.type, prompt = excluded.prompt, payload = excluded.payload, answer_key = excluded.answer_key, explanation = excluded.explanation;
update public.exercises set reading_text = '<p><strong>Phần C.</strong> Salut Nina ! Je te présente mon correspondant anglais, Oliver. Il arrive dimanche à 11 h à la gare. Il a 16 ans. Il est grand, il a les cheveux blonds et il porte un pull vert. Il est drôle et très poli. Il a deux sœurs et un chien. Tu peux venir avec moi à la gare ? Merci ! Hugo</p>', consigne = '<p>Bốn phần: Từ vựng, Ngữ pháp, Đọc (văn bản bên trên), Viết. Đạt từ 50% thì sang Chủ đề 3.</p>' where id = 'gta1cd2kt' and store = 'practice';
insert into public.questions (id, exercise_id, ord, type, prompt, payload, answer_key, explanation) values
  ('gta1cd2ktq01', 'gta1cd2kt', 1, 'fill', 'Từ vựng. La sœur de mon père est ma ___ .', '{}'::jsonb, '{"accepted":"tante"}'::jsonb, 'Đáp án: tante.'),
  ('gta1cd2ktq02', 'gta1cd2kt', 2, 'fill', 'Từ vựng. Le fils de ma tante est mon ___ .', '{}'::jsonb, '{"accepted":"cousin"}'::jsonb, 'Đáp án: cousin.'),
  ('gta1cd2ktq03', 'gta1cd2kt', 3, 'fill', 'Từ vựng. Le contraire de « paresseux » : ___ .', '{}'::jsonb, '{"accepted":"travailleur"}'::jsonb, 'Đáp án: travailleur.'),
  ('gta1cd2ktq04', 'gta1cd2kt', 4, 'fill', 'Từ vựng. Ma grand-mère n''a plus de mari, il est mort : elle est ___ .', '{}'::jsonb, '{"accepted":"veuve"}'::jsonb, 'Đáp án: veuve.'),
  ('gta1cd2ktq05', 'gta1cd2kt', 5, 'fill', 'Từ vựng. Il a les cheveux ___ (màu đỏ hung).', '{}'::jsonb, '{"accepted":"roux"}'::jsonb, 'Đáp án: roux.'),
  ('gta1cd2ktq06', 'gta1cd2kt', 6, 'qcm', 'Ngữ pháp. Paul aime ___ sœur.', '{"options":["son","sa"]}'::jsonb, '{"answer":1}'::jsonb, 'Đáp án: sa.'),
  ('gta1cd2ktq07', 'gta1cd2kt', 7, 'qcm', 'Ngữ pháp. ___ amie s''appelle Inès.', '{"options":["Ma","Mon"]}'::jsonb, '{"answer":1}'::jsonb, 'Đáp án: Mon.'),
  ('gta1cd2ktq08', 'gta1cd2kt', 8, 'qcm', 'Ngữ pháp. Je n''ai pas ___ chien.', '{"options":["un","de"]}'::jsonb, '{"answer":1}'::jsonb, 'Đáp án: de.'),
  ('gta1cd2ktq09', 'gta1cd2kt', 9, 'qcm', 'Ngữ pháp. Mes sœurs sont ___.', '{"options":["sportifs","sportives"]}'::jsonb, '{"answer":1}'::jsonb, 'Đáp án: sportives.'),
  ('gta1cd2ktq10', 'gta1cd2kt', 10, 'qcm', 'Ngữ pháp. Chọn câu đúng :', '{"options":["C''est un petit chat noir.","C''est un noir petit chat.","C''est un chat noir petit."]}'::jsonb, '{"answer":0}'::jsonb, 'Đáp án: C''est un petit chat noir. « petit » (nhóm BAGS) đứng trước danh từ, tính từ màu đứng sau.'),
  ('gta1cd2ktq11', 'gta1cd2kt', 11, 'fill', 'Ngữ pháp. Ma mère est (gentil) ___ .', '{}'::jsonb, '{"accepted":"gentille"}'::jsonb, 'Đáp án: gentille.'),
  ('gta1cd2ktq12', 'gta1cd2kt', 12, 'qcm', 'Ngữ pháp. ___ mon voisin.', '{"options":["C''est","Il est"]}'::jsonb, '{"answer":0}'::jsonb, 'Đáp án: C''est.'),
  ('gta1cd2ktq13', 'gta1cd2kt', 13, 'fill', 'Ngữ pháp. 92 en lettres : ___ .', '{}'::jsonb, '{"accepted":"quatre-vingt-douze"}'::jsonb, 'Đáp án: quatre-vingt-douze.'),
  ('gta1cd2ktq14', 'gta1cd2kt', 14, 'fill', 'Đọc. Oliver arrive quel jour ?', '{}'::jsonb, '{"accepted":"dimanche|le dimanche|Il arrive dimanche"}'::jsonb, 'Đáp án: dimanche.'),
  ('gta1cd2ktq15', 'gta1cd2kt', 15, 'fill', 'Đọc. Oliver arrive à quelle heure ?', '{}'::jsonb, '{"accepted":"À 11 h|11 h|11h|à 11h|à 11 heures|onze heures"}'::jsonb, 'Đáp án: À 11 h.'),
  ('gta1cd2ktq16', 'gta1cd2kt', 16, 'qcm', 'Đọc. Comment reconnaître Oliver ?', '{"options":["Il est grand, il a les cheveux blonds et il porte un pull vert.","Il est petit, il a les cheveux noirs et il porte un pull bleu.","Il est grand, il a les cheveux roux et il porte une veste verte."]}'::jsonb, '{"answer":0}'::jsonb, 'Đáp án: Il est grand, il a les cheveux blonds et il porte un pull vert..'),
  ('gta1cd2ktq17', 'gta1cd2kt', 17, 'fill', 'Đọc. Oliver a combien de sœurs ?', '{}'::jsonb, '{"accepted":"Deux|2|deux sœurs|Il a deux sœurs"}'::jsonb, 'Đáp án: Deux.'),
  ('gta1cd2ktq18', 'gta1cd2kt', 18, 'qcm', 'Đọc. Qu''est-ce que Hugo demande à Nina ?', '{"options":["D''écrire un message à Oliver.","De venir avec lui à la gare.","De préparer un gâteau pour Oliver."]}'::jsonb, '{"answer":1}'::jsonb, 'Đáp án: De venir avec lui à la gare..'),
  ('gta1cd2ktq19', 'gta1cd2kt', 19, 'open', 'Viết. Décrivez une personne de votre famille (30 à 40 mots) : nom, âge, profession ou classe, physique, caractère.', '{}'::jsonb, '{}'::jsonb, null)
  on conflict (id) do update set type = excluded.type, prompt = excluded.prompt, payload = excluded.payload, answer_key = excluded.answer_key, explanation = excluded.explanation;
update public.exercises set consigne = '<p>Écrivez l''heure en lettres (langage courant).</p>' where id = 'gta1cd3tv1' and store = 'practice';
insert into public.questions (id, exercise_id, ord, type, prompt, payload, answer_key, explanation) values
  ('gta1cd3tv1q01', 'gta1cd3tv1', 1, 'fill', '8 h 15 = ___', '{}'::jsonb, '{"accepted":"huit heures et quart|huit heures et quart du matin"}'::jsonb, 'Đáp án: huit heures et quart.'),
  ('gta1cd3tv1q02', 'gta1cd3tv1', 2, 'fill', '9 h 30 = ___', '{}'::jsonb, '{"accepted":"neuf heures et demie|neuf heures et demie du matin"}'::jsonb, 'Đáp án: neuf heures et demie.'),
  ('gta1cd3tv1q03', 'gta1cd3tv1', 3, 'fill', '10 h 45 = ___', '{}'::jsonb, '{"accepted":"onze heures moins le quart|onze heures moins le quart du matin"}'::jsonb, 'Đáp án: onze heures moins le quart.'),
  ('gta1cd3tv1q04', 'gta1cd3tv1', 4, 'fill', '12 h 00 = ___', '{}'::jsonb, '{"accepted":"midi"}'::jsonb, 'Đáp án: midi.'),
  ('gta1cd3tv1q05', 'gta1cd3tv1', 5, 'fill', '13 h 20 = ___', '{}'::jsonb, '{"accepted":"une heure vingt|une heure vingt de l''après-midi"}'::jsonb, 'Đáp án: une heure vingt.'),
  ('gta1cd3tv1q06', 'gta1cd3tv1', 6, 'fill', '16 h 40 = ___', '{}'::jsonb, '{"accepted":"cinq heures moins vingt|cinq heures moins vingt de l''après-midi"}'::jsonb, 'Đáp án: cinq heures moins vingt.'),
  ('gta1cd3tv1q07', 'gta1cd3tv1', 7, 'fill', '18 h 50 = ___', '{}'::jsonb, '{"accepted":"sept heures moins dix|sept heures moins dix du soir"}'::jsonb, 'Đáp án: sept heures moins dix.'),
  ('gta1cd3tv1q08', 'gta1cd3tv1', 8, 'fill', '21 h 05 = ___', '{}'::jsonb, '{"accepted":"neuf heures cinq|neuf heures cinq du soir"}'::jsonb, 'Đáp án: neuf heures cinq.'),
  ('gta1cd3tv1q09', 'gta1cd3tv1', 9, 'fill', '23 h 30 = ___', '{}'::jsonb, '{"accepted":"onze heures et demie|onze heures et demie du soir"}'::jsonb, 'Đáp án: onze heures et demie.'),
  ('gta1cd3tv1q10', 'gta1cd3tv1', 10, 'fill', '0 h 00 = ___', '{}'::jsonb, '{"accepted":"minuit"}'::jsonb, 'Đáp án: minuit.')
  on conflict (id) do update set type = excluded.type, prompt = excluded.prompt, payload = excluded.payload, answer_key = excluded.answer_key, explanation = excluded.explanation;
update public.exercises set consigne = '<p>Transformez.</p>' where id = 'gta1cd3tv3' and store = 'practice';
insert into public.questions (id, exercise_id, ord, type, prompt, payload, answer_key, explanation) values
  ('gta1cd3tv3q01', 'gta1cd3tv3', 1, 'fill', '13 h 00 → ___', '{}'::jsonb, '{"accepted":"une heure|une heure de l''après-midi"}'::jsonb, 'Đáp án: une heure. De l''après-midi.'),
  ('gta1cd3tv3q02', 'gta1cd3tv3', 2, 'fill', '14 h 15 → ___', '{}'::jsonb, '{"accepted":"deux heures et quart|deux heures et quart de l''après-midi"}'::jsonb, 'Đáp án: deux heures et quart.'),
  ('gta1cd3tv3q03', 'gta1cd3tv3', 3, 'fill', '15 h 30 → ___', '{}'::jsonb, '{"accepted":"trois heures et demie|trois heures et demie de l''après-midi"}'::jsonb, 'Đáp án: trois heures et demie.'),
  ('gta1cd3tv3q04', 'gta1cd3tv3', 4, 'fill', '17 h 45 → ___', '{}'::jsonb, '{"accepted":"six heures moins le quart|six heures moins le quart de l''après-midi"}'::jsonb, 'Đáp án: six heures moins le quart.'),
  ('gta1cd3tv3q05', 'gta1cd3tv3', 5, 'fill', '19 h 00 → ___', '{}'::jsonb, '{"accepted":"sept heures|sept heures du soir"}'::jsonb, 'Đáp án: sept heures. Du soir.'),
  ('gta1cd3tv3q06', 'gta1cd3tv3', 6, 'fill', '20 h 30 → ___', '{}'::jsonb, '{"accepted":"huit heures et demie|huit heures et demie du soir"}'::jsonb, 'Đáp án: huit heures et demie.'),
  ('gta1cd3tv3q07', 'gta1cd3tv3', 7, 'fill', '21 h 15 → ___', '{}'::jsonb, '{"accepted":"neuf heures et quart|neuf heures et quart du soir"}'::jsonb, 'Đáp án: neuf heures et quart.'),
  ('gta1cd3tv3q08', 'gta1cd3tv3', 8, 'fill', '22 h 40 → ___', '{}'::jsonb, '{"accepted":"onze heures moins vingt|onze heures moins vingt du soir"}'::jsonb, 'Đáp án: onze heures moins vingt.'),
  ('gta1cd3tv3q09', 'gta1cd3tv3', 9, 'fill', '12 h 30 → ___', '{}'::jsonb, '{"accepted":"midi et demi|midi et demie"}'::jsonb, 'Đáp án: midi et demi.'),
  ('gta1cd3tv3q10', 'gta1cd3tv3', 10, 'fill', '18 h 55 → ___', '{}'::jsonb, '{"accepted":"sept heures moins cinq|sept heures moins cinq du soir"}'::jsonb, 'Đáp án: sept heures moins cinq.')
  on conflict (id) do update set type = excluded.type, prompt = excluded.prompt, payload = excluded.payload, answer_key = excluded.answer_key, explanation = excluded.explanation;
update public.exercises set consigne = '<p>Complétez avec : le petit-déjeuner, le déjeuner, le goûter, le dîner.</p>' where id = 'gta1cd3tv6' and store = 'practice';
insert into public.questions (id, exercise_id, ord, type, prompt, payload, answer_key, explanation) values
  ('gta1cd3tv6q01', 'gta1cd3tv6', 1, 'fill', 'À 7 h, je prends ___ .', '{}'::jsonb, '{"accepted":"le petit-déjeuner"}'::jsonb, 'Đáp án: le petit-déjeuner.'),
  ('gta1cd3tv6q02', 'gta1cd3tv6', 2, 'fill', 'À 12 h 30, je prends ___ à la cantine.', '{}'::jsonb, '{"accepted":"le déjeuner"}'::jsonb, 'Đáp án: le déjeuner.'),
  ('gta1cd3tv6q03', 'gta1cd3tv6', 3, 'fill', 'À 16 h 30, les enfants prennent ___ .', '{}'::jsonb, '{"accepted":"le goûter"}'::jsonb, 'Đáp án: le goûter.'),
  ('gta1cd3tv6q04', 'gta1cd3tv6', 4, 'fill', 'À 20 h, la famille prend ___ .', '{}'::jsonb, '{"accepted":"le dîner"}'::jsonb, 'Đáp án: le dîner.'),
  ('gta1cd3tv6q05', 'gta1cd3tv6', 5, 'fill', 'Le matin, pour ___ , je mange des céréales.', '{}'::jsonb, '{"accepted":"le petit-déjeuner"}'::jsonb, 'Đáp án: le petit-déjeuner.'),
  ('gta1cd3tv6q06', 'gta1cd3tv6', 6, 'fill', 'Le soir, pour ___ , on mange de la soupe.', '{}'::jsonb, '{"accepted":"le dîner"}'::jsonb, 'Đáp án: le dîner.'),
  ('gta1cd3tv6q07', 'gta1cd3tv6', 7, 'fill', 'À midi, ___ dure une heure.', '{}'::jsonb, '{"accepted":"le déjeuner"}'::jsonb, 'Đáp án: le déjeuner.'),
  ('gta1cd3tv6q08', 'gta1cd3tv6', 8, 'fill', 'Après l''école, ___ : du pain et du chocolat.', '{}'::jsonb, '{"accepted":"le goûter"}'::jsonb, 'Đáp án: le goûter.'),
  ('gta1cd3tv6q09', 'gta1cd3tv6', 9, 'fill', 'Le matin, je saute ___ : je n''ai pas faim.', '{}'::jsonb, '{"accepted":"le petit-déjeuner"}'::jsonb, 'Đáp án: le petit-déjeuner.'),
  ('gta1cd3tv6q10', 'gta1cd3tv6', 10, 'fill', 'Au restaurant, ___ commence à 19 h 30.', '{}'::jsonb, '{"accepted":"le dîner"}'::jsonb, 'Đáp án: le dîner.')
  on conflict (id) do update set type = excluded.type, prompt = excluded.prompt, payload = excluded.payload, answer_key = excluded.answer_key, explanation = excluded.explanation;
update public.exercises set consigne = '<p>Đặt câu hỏi cho phần trong « » (giờ, ngày, tần suất). Hỏi bằng tu (vous cũng được). Cả ba cách đều đúng: lên giọng, est-ce que, đảo ngữ.</p>' where id = 'gta1cd3np43' and store = 'practice';
insert into public.questions (id, exercise_id, ord, type, prompt, payload, answer_key, explanation) values
  ('gta1cd3np43q01', 'gta1cd3np43', 1, 'fill', 'Je me lève « à 6 h ». → ___', '{}'::jsonb, '{"accepted":"À quelle heure tu te lèves ?|Tu te lèves à quelle heure ?|À quelle heure est-ce que tu te lèves ?|À quelle heure vous vous levez ?|Vous vous levez à quelle heure ?|À quelle heure te lèves-tu ?|À quelle heure est-ce que vous vous levez ?|À quelle heure vous levez-vous ?"}'::jsonb, 'Đáp án: À quelle heure tu te lèves ?.'),
  ('gta1cd3np43q02', 'gta1cd3np43', 2, 'fill', 'Il est « midi ». → ___', '{}'::jsonb, '{"accepted":"Quelle heure est-il ?|Il est quelle heure ?|Quelle heure il est ?|Quelle heure est-ce qu''il est ?"}'::jsonb, 'Đáp án: Quelle heure est-il ?.'),
  ('gta1cd3np43q03', 'gta1cd3np43', 3, 'fill', 'Je travaille « de 8 h à 17 h ». → ___', '{}'::jsonb, '{"accepted":"De quelle heure à quelle heure tu travailles ?|Tu travailles de quelle heure à quelle heure ?|Vous travaillez de quelle heure à quelle heure ?|De quelle heure à quelle heure vous travaillez ?|De quelle heure à quelle heure est-ce que tu travailles ?|De quelle heure à quelle heure travailles-tu ?|De quelle heure à quelle heure est-ce que vous travaillez ?|De quelle heure à quelle heure travaillez-vous ?"}'::jsonb, 'Đáp án: De quelle heure à quelle heure tu travailles ?.'),
  ('gta1cd3np43q04', 'gta1cd3np43', 4, 'fill', 'Elle fait du yoga « le jeudi ». → ___', '{}'::jsonb, '{"accepted":"Quand est-ce qu''elle fait du yoga ?|Elle fait du yoga quel jour ?|Quel jour elle fait du yoga ?|Elle fait du yoga quand ?|Quand fait-elle du yoga ?|Quand elle fait du yoga ?|Quel jour est-ce qu''elle fait du yoga ?|Quel jour fait-elle du yoga ?"}'::jsonb, 'Đáp án: Quand est-ce qu''elle fait du yoga ?.'),
  ('gta1cd3np43q05', 'gta1cd3np43', 5, 'fill', 'Nous allons au cinéma « une fois par mois ». → ___', '{}'::jsonb, '{"accepted":"Vous allez au cinéma combien de fois par mois ?|Combien de fois par mois vous allez au cinéma ?|Vous allez combien de fois par mois au cinéma ?|Combien de fois par mois est-ce que vous allez au cinéma ?|Combien de fois par mois allez-vous au cinéma ?"}'::jsonb, 'Đáp án: Vous allez au cinéma combien de fois par mois ?.'),
  ('gta1cd3np43q06', 'gta1cd3np43', 6, 'fill', 'Le train part « à 14 h 20 ». → ___', '{}'::jsonb, '{"accepted":"Le train part à quelle heure ?|À quelle heure part le train ?|À quelle heure le train part ?|À quelle heure est-ce que le train part ?"}'::jsonb, 'Đáp án: Le train part à quelle heure ?.'),
  ('gta1cd3np43q07', 'gta1cd3np43', 7, 'fill', 'Oui, je fais « souvent » la cuisine. → ___', '{}'::jsonb, '{"accepted":"Tu fais souvent la cuisine ?|Est-ce que tu fais souvent la cuisine ?|Vous faites souvent la cuisine ?|Fais-tu souvent la cuisine ?|Est-ce que vous faites souvent la cuisine ?|Faites-vous souvent la cuisine ?"}'::jsonb, 'Đáp án: Tu fais souvent la cuisine ?.'),
  ('gta1cd3np43q08', 'gta1cd3np43', 8, 'fill', 'Le cours dure « deux heures ». → ___', '{}'::jsonb, '{"accepted":"Combien de temps dure le cours ?|Le cours dure combien de temps ?|Combien de temps le cours dure ?|Combien de temps est-ce que le cours dure ?"}'::jsonb, 'Đáp án: Combien de temps dure le cours ?.'),
  ('gta1cd3np43q09', 'gta1cd3np43', 9, 'fill', 'Ils vont à la piscine « le samedi matin ». → ___', '{}'::jsonb, '{"accepted":"Quand est-ce qu''ils vont à la piscine ?|Ils vont à la piscine quand ?|Quand vont-ils à la piscine ?|Quel jour ils vont à la piscine ?|Quand ils vont à la piscine ?|Ils vont à la piscine quel jour ?|Quel jour est-ce qu''ils vont à la piscine ?|Quel jour vont-ils à la piscine ?"}'::jsonb, 'Đáp án: Quand est-ce qu''ils vont à la piscine ?.'),
  ('gta1cd3np43q10', 'gta1cd3np43', 10, 'fill', 'Il se couche « à minuit ». → ___', '{}'::jsonb, '{"accepted":"À quelle heure il se couche ?|Il se couche à quelle heure ?|À quelle heure se couche-t-il ?|À quelle heure est-ce qu''il se couche ?"}'::jsonb, 'Đáp án: À quelle heure il se couche ?.')
  on conflict (id) do update set type = excluded.type, prompt = excluded.prompt, payload = excluded.payload, answer_key = excluded.answer_key, explanation = excluded.explanation;
update public.exercises set consigne = '<p>Đặt câu hỏi cho phần trong « », dùng tu hoặc vous. Cả ba cách đều đúng: lên giọng, est-ce que, đảo ngữ.</p>' where id = 'gta1cd4np53' and store = 'practice';
insert into public.questions (id, exercise_id, ord, type, prompt, payload, answer_key, explanation) values
  ('gta1cd4np53q01', 'gta1cd4np53', 1, 'fill', 'Les cerises coûtent « 6 € le kilo ». → ___', '{}'::jsonb, '{"accepted":"Combien coûtent les cerises ?|Les cerises, c''est combien ?|Combien coûte le kilo de cerises ?|Les cerises coûtent combien ?|Combien les cerises coûtent ?|Combien est-ce que les cerises coûtent ?"}'::jsonb, 'Đáp án: Combien coûtent les cerises ?.'),
  ('gta1cd4np53q02', 'gta1cd4np53', 2, 'fill', 'Je voudrais « trois » baguettes. → ___', '{}'::jsonb, '{"accepted":"Vous voulez combien de baguettes ?|Combien de baguettes voulez-vous ?|Tu veux combien de baguettes ?|Combien de baguettes vous voulez ?|Combien de baguettes est-ce que vous voulez ?|Combien de baguettes tu veux ?|Combien de baguettes est-ce que tu veux ?|Combien de baguettes veux-tu ?"}'::jsonb, 'Đáp án: Vous voulez combien de baguettes ?.'),
  ('gta1cd4np53q03', 'gta1cd4np53', 3, 'fill', 'Ça fait « 15,40 € » en tout. → ___', '{}'::jsonb, '{"accepted":"Ça fait combien en tout ?|Ça fait combien ?|Je vous dois combien ?|Combien je vous dois ?|Combien est-ce que je vous dois ?"}'::jsonb, 'Đáp án: Ça fait combien en tout ?.'),
  ('gta1cd4np53q04', 'gta1cd4np53', 4, 'fill', 'Il y a « deux cents » élèves. → ___', '{}'::jsonb, '{"accepted":"Il y a combien d''élèves ?|Combien d''élèves il y a ?|Combien y a-t-il d''élèves ?"}'::jsonb, 'Đáp án: Il y a combien d''élèves ?.'),
  ('gta1cd4np53q05', 'gta1cd4np53', 5, 'fill', 'J''achète « six » œufs. → ___', '{}'::jsonb, '{"accepted":"Tu achètes combien d''œufs ?|Vous achetez combien d''œufs ?|Combien d''œufs tu achètes ?|Combien d''œufs est-ce que tu achètes ?|Combien d''œufs achètes-tu ?|Combien d''œufs vous achetez ?|Combien d''œufs est-ce que vous achetez ?|Combien d''œufs achetez-vous ?"}'::jsonb, 'Đáp án: Tu achètes combien d''œufs ?.'),
  ('gta1cd4np53q06', 'gta1cd4np53', 6, 'fill', 'Le menu coûte « 18 € ». → ___', '{}'::jsonb, '{"accepted":"Combien coûte le menu ?|Le menu coûte combien ?|C''est combien, le menu ?|Combien le menu coûte ?|Combien est-ce que le menu coûte ?"}'::jsonb, 'Đáp án: Combien coûte le menu ?.'),
  ('gta1cd4np53q07', 'gta1cd4np53', 7, 'fill', 'Elle a « trois » enfants. → ___', '{}'::jsonb, '{"accepted":"Elle a combien d''enfants ?|Combien d''enfants a-t-elle ?|Combien d''enfants elle a ?|Combien d''enfants est-ce qu''elle a ?"}'::jsonb, 'Đáp án: Elle a combien d''enfants ?.'),
  ('gta1cd4np53q08', 'gta1cd4np53', 8, 'fill', 'Le vélo coûte « 350 € ». → ___', '{}'::jsonb, '{"accepted":"Combien coûte le vélo ?|Le vélo coûte combien ?|C''est combien, le vélo ?|Combien le vélo coûte ?|Combien est-ce que le vélo coûte ?"}'::jsonb, 'Đáp án: Combien coûte le vélo ?.'),
  ('gta1cd4np53q09', 'gta1cd4np53', 9, 'fill', 'Je prends « deux » croissants. → ___', '{}'::jsonb, '{"accepted":"Tu prends combien de croissants ?|Vous prenez combien de croissants ?|Combien de croissants tu prends ?|Combien de croissants est-ce que tu prends ?|Combien de croissants prends-tu ?|Combien de croissants vous prenez ?|Combien de croissants est-ce que vous prenez ?|Combien de croissants prenez-vous ?"}'::jsonb, 'Đáp án: Tu prends combien de croissants ?.'),
  ('gta1cd4np53q10', 'gta1cd4np53', 10, 'fill', 'Le livre coûte « 12 € ». → ___', '{}'::jsonb, '{"accepted":"Combien coûte le livre ?|Le livre coûte combien ?|C''est combien, le livre ?|Combien le livre coûte ?|Combien est-ce que le livre coûte ?"}'::jsonb, 'Đáp án: Combien coûte le livre ?.')
  on conflict (id) do update set type = excluded.type, prompt = excluded.prompt, payload = excluded.payload, answer_key = excluded.answer_key, explanation = excluded.explanation;
update public.exercises set consigne = '<p>Complétez. Mỗi câu một chỗ trống.</p>' where id = 'gta1cd4ol1' and store = 'practice';
insert into public.questions (id, exercise_id, ord, type, prompt, payload, answer_key, explanation) values
  ('gta1cd4ol1q01', 'gta1cd4ol1', 1, 'fill', 'Je ___ (s''appeler) Lan et j''ai 25 ans.', '{}'::jsonb, '{"accepted":"m''appelle"}'::jsonb, 'Đáp án: m''appelle.'),
  ('gta1cd4ol1q02', 'gta1cd4ol1', 2, 'fill', 'Ma sœur est ___ (grand) et blonde.', '{}'::jsonb, '{"accepted":"grande"}'::jsonb, 'Đáp án: grande.'),
  ('gta1cd4ol1q03', 'gta1cd4ol1', 3, 'fill', 'Ma sœur est grande et ___ (blond).', '{}'::jsonb, '{"accepted":"blonde"}'::jsonb, 'Đáp án: blonde.'),
  ('gta1cd4ol1q04', 'gta1cd4ol1', 4, 'fill', '___ (Nous) parents habitent à Huế.', '{}'::jsonb, '{"accepted":"Nos"}'::jsonb, 'Đáp án: Nos.'),
  ('gta1cd4ol1q05', 'gta1cd4ol1', 5, 'fill', 'Le matin, je ___ (se lever) à 6 h 30.', '{}'::jsonb, '{"accepted":"me lève"}'::jsonb, 'Đáp án: me lève.'),
  ('gta1cd4ol1q06', 'gta1cd4ol1', 6, 'fill', 'Il est 7 h 45 : il est ___ (en lettres).', '{}'::jsonb, '{"accepted":"huit heures moins le quart"}'::jsonb, 'Đáp án: huit heures moins le quart.'),
  ('gta1cd4ol1q07', 'gta1cd4ol1', 7, 'fill', 'Le samedi, nous allons ___ marché.', '{}'::jsonb, '{"accepted":"au"}'::jsonb, 'Đáp án: au.'),
  ('gta1cd4ol1q08', 'gta1cd4ol1', 8, 'fill', 'Tu ___ (faire) les courses le dimanche ?', '{}'::jsonb, '{"accepted":"fais"}'::jsonb, 'Đáp án: fais.'),
  ('gta1cd4ol1q09', 'gta1cd4ol1', 9, 'fill', 'Je ne bois ___ café le soir.', '{}'::jsonb, '{"accepted":"jamais de|pas de"}'::jsonb, 'Đáp án: jamais de.'),
  ('gta1cd4ol1q10', 'gta1cd4ol1', 10, 'qcm', 'C''est ___ amie Julie.', '{"options":["mon","ma"]}'::jsonb, '{"answer":0}'::jsonb, 'Đáp án: mon.'),
  ('gta1cd4ol1q11', 'gta1cd4ol1', 11, 'fill', 'Elle est ___ (italien).', '{}'::jsonb, '{"accepted":"italienne"}'::jsonb, 'Đáp án: italienne.'),
  ('gta1cd4ol1q12', 'gta1cd4ol1', 12, 'fill', 'À midi, ils ___ (manger) à la cantine.', '{}'::jsonb, '{"accepted":"mangent"}'::jsonb, 'Đáp án: mangent.'),
  ('gta1cd4ol1q13', 'gta1cd4ol1', 13, 'fill', 'Je travaille ___ lundi au vendredi.', '{}'::jsonb, '{"accepted":"du"}'::jsonb, 'Đáp án: du.'),
  ('gta1cd4ol1q14', 'gta1cd4ol1', 14, 'fill', 'Je travaille du lundi ___ vendredi.', '{}'::jsonb, '{"accepted":"au"}'::jsonb, 'Đáp án: au.'),
  ('gta1cd4ol1q15', 'gta1cd4ol1', 15, 'fill', 'Vous ___ (être) français ?', '{}'::jsonb, '{"accepted":"êtes"}'::jsonb, 'Đáp án: êtes.'),
  ('gta1cd4ol1q16', 'gta1cd4ol1', 16, 'fill', 'Il a ___ (quel) âge ?', '{}'::jsonb, '{"accepted":"quel"}'::jsonb, 'Đáp án: quel.'),
  ('gta1cd4ol1q17', 'gta1cd4ol1', 17, 'fill', 'Nous ___ (prendre) le petit-déjeuner à 7 h.', '{}'::jsonb, '{"accepted":"prenons"}'::jsonb, 'Đáp án: prenons.'),
  ('gta1cd4ol1q18', 'gta1cd4ol1', 18, 'fill', 'Ils ___ (aller) au restaurant une fois par mois.', '{}'::jsonb, '{"accepted":"vont"}'::jsonb, 'Đáp án: vont.'),
  ('gta1cd4ol1q19', 'gta1cd4ol1', 19, 'fill', 'C''est un garçon ___ (sportif) et gentil.', '{}'::jsonb, '{"accepted":"sportif"}'::jsonb, 'Đáp án: sportif.'),
  ('gta1cd4ol1q20', 'gta1cd4ol1', 20, 'fill', 'C''est un garçon sportif et ___ (gentil).', '{}'::jsonb, '{"accepted":"gentil"}'::jsonb, 'Đáp án: gentil.'),
  ('gta1cd4ol1q21', 'gta1cd4ol1', 21, 'fill', 'Je fais ___ natation le mercredi.', '{}'::jsonb, '{"accepted":"de la"}'::jsonb, 'Đáp án: de la.'),
  ('gta1cd4ol1q22', 'gta1cd4ol1', 22, 'fill', 'Mon frère n''a pas ___ voiture.', '{}'::jsonb, '{"accepted":"de"}'::jsonb, 'Đáp án: de.'),
  ('gta1cd4ol1q23', 'gta1cd4ol1', 23, 'fill', 'Le magasin ouvre ___ 9 h.', '{}'::jsonb, '{"accepted":"à"}'::jsonb, 'Đáp án: à.')
  on conflict (id) do update set type = excluded.type, prompt = excluded.prompt, payload = excluded.payload, answer_key = excluded.answer_key, explanation = excluded.explanation;
update public.exercises set consigne = '<p>Regardez le plan de la rue de la Paix et complétez avec : à côté de, en face de, entre, devant, derrière, au bout de, près de, loin de. Plan : d''un côté de la rue, dans l''ordre : le café, la banque, la poste, l''hôtel. De l''autre côté, en face : le parc (en face du café et de la banque), le cinéma (en face de la poste). Derrière la poste : un parking. Devant l''hôtel : une station de taxis. Au bout de la rue, juste après l''hôtel : la gare. Très loin, à 5 km : l''aéroport.</p>' where id = 'gta1cd5np12' and store = 'practice';
insert into public.questions (id, exercise_id, ord, type, prompt, payload, answer_key, explanation) values
  ('gta1cd5np12q01', 'gta1cd5np12', 1, 'fill', 'La banque est ___ le café et la poste.', '{}'::jsonb, '{"accepted":"entre"}'::jsonb, 'Đáp án: entre.'),
  ('gta1cd5np12q02', 'gta1cd5np12', 2, 'fill', 'La poste est ___ la banque.', '{}'::jsonb, '{"accepted":"à côté de"}'::jsonb, 'Đáp án: à côté de.'),
  ('gta1cd5np12q03', 'gta1cd5np12', 3, 'fill', 'Le cinéma est ___ la poste.', '{}'::jsonb, '{"accepted":"en face de"}'::jsonb, 'Đáp án: en face de.'),
  ('gta1cd5np12q04', 'gta1cd5np12', 4, 'fill', 'Le parking est ___ la poste.', '{}'::jsonb, '{"accepted":"derrière"}'::jsonb, 'Đáp án: derrière.'),
  ('gta1cd5np12q05', 'gta1cd5np12', 5, 'fill', 'La station de taxis est ___ l''hôtel.', '{}'::jsonb, '{"accepted":"devant"}'::jsonb, 'Đáp án: devant.'),
  ('gta1cd5np12q06', 'gta1cd5np12', 6, 'fill', 'La gare est ___ la rue.', '{}'::jsonb, '{"accepted":"au bout de"}'::jsonb, 'Đáp án: au bout de.'),
  ('gta1cd5np12q07', 'gta1cd5np12', 7, 'fill', 'L''aéroport est ___ la rue de la Paix.', '{}'::jsonb, '{"accepted":"loin de"}'::jsonb, 'Đáp án: loin de.'),
  ('gta1cd5np12q08', 'gta1cd5np12', 8, 'fill', 'Le parc est ___ café. (chú ý: de + le = du)', '{}'::jsonb, '{"accepted":"en face du"}'::jsonb, 'Đáp án: en face du.'),
  ('gta1cd5np12q09', 'gta1cd5np12', 9, 'fill', 'L''hôtel est ___ la gare.', '{}'::jsonb, '{"accepted":"près de"}'::jsonb, 'Đáp án: près de.'),
  ('gta1cd5np12q10', 'gta1cd5np12', 10, 'fill', 'Le café est ___ la banque.', '{}'::jsonb, '{"accepted":"à côté de"}'::jsonb, 'Đáp án: à côté de.')
  on conflict (id) do update set type = excluded.type, prompt = excluded.prompt, payload = excluded.payload, answer_key = excluded.answer_key, explanation = excluded.explanation;
update public.exercises set consigne = '<p>Répondez négativement.</p>' where id = 'gta1cd5np53' and store = 'practice';
insert into public.questions (id, exercise_id, ord, type, prompt, payload, answer_key, explanation) values
  ('gta1cd5np53q01', 'gta1cd5np53', 1, 'fill', 'Il y a une piscine dans ton quartier ? Non, il n''y a pas ___', '{}'::jsonb, '{"accepted":"de piscine"}'::jsonb, 'Đáp án: de piscine.'),
  ('gta1cd5np53q02', 'gta1cd5np53', 2, 'fill', 'Il y a un hôtel près de la gare ? Non, il n''y a pas ___', '{}'::jsonb, '{"accepted":"d''hôtel"}'::jsonb, 'Đáp án: d''hôtel.'),
  ('gta1cd5np53q03', 'gta1cd5np53', 3, 'fill', 'Il y a des taxis ? Non, il n''y a pas ___', '{}'::jsonb, '{"accepted":"de taxis"}'::jsonb, 'Đáp án: de taxis.'),
  ('gta1cd5np53q04', 'gta1cd5np53', 4, 'fill', 'Il y a un ascenseur ? Non, il n''y a pas ___', '{}'::jsonb, '{"accepted":"d''ascenseur"}'::jsonb, 'Đáp án: d''ascenseur.'),
  ('gta1cd5np53q05', 'gta1cd5np53', 5, 'fill', 'Il y a une pharmacie ici ? Non, il n''y a pas ___', '{}'::jsonb, '{"accepted":"de pharmacie"}'::jsonb, 'Đáp án: de pharmacie.'),
  ('gta1cd5np53q06', 'gta1cd5np53', 6, 'fill', 'Il y a un métro dans ta ville ? Non, il n''y a pas ___', '{}'::jsonb, '{"accepted":"de métro"}'::jsonb, 'Đáp án: de métro.'),
  ('gta1cd5np53q07', 'gta1cd5np53', 7, 'fill', 'Il y a des magasins ? Non, il n''y a pas ___', '{}'::jsonb, '{"accepted":"de magasins"}'::jsonb, 'Đáp án: de magasins.'),
  ('gta1cd5np53q08', 'gta1cd5np53', 8, 'fill', 'Il y a un arrêt de bus ? Non, il n''y a pas ___', '{}'::jsonb, '{"accepted":"d''arrêt de bus"}'::jsonb, 'Đáp án: d''arrêt de bus.'),
  ('gta1cd5np53q09', 'gta1cd5np53', 9, 'fill', 'Il y a une banque ? Non, il n''y a pas ___', '{}'::jsonb, '{"accepted":"de banque"}'::jsonb, 'Đáp án: de banque.'),
  ('gta1cd5np53q10', 'gta1cd5np53', 10, 'fill', 'Il y a un office de tourisme ? Non, il n''y a pas ___', '{}'::jsonb, '{"accepted":"d''office de tourisme"}'::jsonb, 'Đáp án: d''office de tourisme.')
  on conflict (id) do update set type = excluded.type, prompt = excluded.prompt, payload = excluded.payload, answer_key = excluded.answer_key, explanation = excluded.explanation;
update public.exercises set consigne = '<p>Complétez. Mỗi câu một chỗ trống.</p>' where id = 'gta1cd5ol1' and store = 'practice';
insert into public.questions (id, exercise_id, ord, type, prompt, payload, answer_key, explanation) values
  ('gta1cd5ol1q01', 'gta1cd5ol1', 1, 'fill', 'Je ___ (s''appeler) Nam et j''habite à Lyon.', '{}'::jsonb, '{"accepted":"m''appelle"}'::jsonb, 'Đáp án: m''appelle.'),
  ('gta1cd5ol1q02', 'gta1cd5ol1', 2, 'fill', 'Elle est ___ (vietnamien).', '{}'::jsonb, '{"accepted":"vietnamienne"}'::jsonb, 'Đáp án: vietnamienne.'),
  ('gta1cd5ol1q03', 'gta1cd5ol1', 3, 'fill', 'J''ai ___ (20) ans.', '{}'::jsonb, '{"accepted":"vingt"}'::jsonb, 'Đáp án: vingt.'),
  ('gta1cd5ol1q04', 'gta1cd5ol1', 4, 'qcm', '___ école est près de la gare.', '{"options":["Mon","Ma"]}'::jsonb, '{"answer":0}'::jsonb, 'Đáp án: Mon.'),
  ('gta1cd5ol1q05', 'gta1cd5ol1', 5, 'fill', 'Mes parents ___ (avoir) une petite maison.', '{}'::jsonb, '{"accepted":"ont"}'::jsonb, 'Đáp án: ont.'),
  ('gta1cd5ol1q06', 'gta1cd5ol1', 6, 'fill', 'Le matin, nous ___ (se lever) à 6 h 30.', '{}'::jsonb, '{"accepted":"nous levons"}'::jsonb, 'Đáp án: nous levons.'),
  ('gta1cd5ol1q07', 'gta1cd5ol1', 7, 'fill', 'Le bus part à 7 h 15 : il est sept heures et ___ .', '{}'::jsonb, '{"accepted":"quart"}'::jsonb, 'Đáp án: quart.'),
  ('gta1cd5ol1q08', 'gta1cd5ol1', 8, 'fill', 'Le samedi, je fais ___ courses au marché.', '{}'::jsonb, '{"accepted":"les"}'::jsonb, 'Đáp án: les.'),
  ('gta1cd5ol1q09', 'gta1cd5ol1', 9, 'fill', 'Je voudrais ___ kilo de tomates.', '{}'::jsonb, '{"accepted":"un"}'::jsonb, 'Đáp án: un.'),
  ('gta1cd5ol1q10', 'gta1cd5ol1', 10, 'fill', 'Tu bois ___ café le matin ?', '{}'::jsonb, '{"accepted":"du"}'::jsonb, 'Đáp án: du.'),
  ('gta1cd5ol1q11', 'gta1cd5ol1', 11, 'fill', 'Je ne mange pas ___ viande.', '{}'::jsonb, '{"accepted":"de"}'::jsonb, 'Đáp án: de.'),
  ('gta1cd5ol1q12', 'gta1cd5ol1', 12, 'fill', 'Ça coûte 250 € : deux ___ cinquante euros.', '{}'::jsonb, '{"accepted":"cent"}'::jsonb, 'Đáp án: cent.'),
  ('gta1cd5ol1q13', 'gta1cd5ol1', 13, 'fill', 'Ils ___ (prendre) le métro tous les jours.', '{}'::jsonb, '{"accepted":"prennent"}'::jsonb, 'Đáp án: prennent.'),
  ('gta1cd5ol1q14', 'gta1cd5ol1', 14, 'fill', 'C''est une ___ (beau) ville.', '{}'::jsonb, '{"accepted":"belle"}'::jsonb, 'Đáp án: belle.'),
  ('gta1cd5ol1q15', 'gta1cd5ol1', 15, 'fill', 'Nous allons au cinéma ___ samedi soir.', '{}'::jsonb, '{"accepted":"ce"}'::jsonb, 'Đáp án: ce.'),
  ('gta1cd5ol1q16', 'gta1cd5ol1', 16, 'fill', 'Le magasin est ouvert ___ 9 h à 19 h.', '{}'::jsonb, '{"accepted":"de"}'::jsonb, 'Đáp án: de.'),
  ('gta1cd5ol1q17', 'gta1cd5ol1', 17, 'fill', 'Mon frère ___ (aller) au collège à vélo.', '{}'::jsonb, '{"accepted":"va"}'::jsonb, 'Đáp án: va.'),
  ('gta1cd5ol1q18', 'gta1cd5ol1', 18, 'fill', 'Elle a les cheveux ___ (blond).', '{}'::jsonb, '{"accepted":"blonds"}'::jsonb, 'Đáp án: blonds.'),
  ('gta1cd5ol1q19', 'gta1cd5ol1', 19, 'fill', 'Vous ___ (vouloir) un café ?', '{}'::jsonb, '{"accepted":"voulez"}'::jsonb, 'Đáp án: voulez.'),
  ('gta1cd5ol1q20', 'gta1cd5ol1', 20, 'fill', 'Ma sœur ___ (faire) du sport le mercredi.', '{}'::jsonb, '{"accepted":"fait"}'::jsonb, 'Đáp án: fait.')
  on conflict (id) do update set type = excluded.type, prompt = excluded.prompt, payload = excluded.payload, answer_key = excluded.answer_key, explanation = excluded.explanation;
commit;
