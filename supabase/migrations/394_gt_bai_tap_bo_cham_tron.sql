-- 394: bài tập Giáo trình, dấu « • » chỉ để liệt kê ý (chủ dự án 02/01/2027). Thực đơn, bảng giá thành bảng; phần còn lại dùng dấu câu.
-- Chỉ đổi cách trình bày, chữ và số liệu giữ nguyên, không đụng câu hỏi hay đáp án. Chạy lại không đổi gì thêm.
with sua(id, cu, moi) as (values
  ('gta1kt2docjr',
   'Menu de la semaine. Lundi : poulet, frites, yaourt • Mardi : poisson, riz, pomme • Jeudi : omelette au fromage, salade, tarte • Vendredi : pâtes aux légumes, glace. Pas de cantine',
   'Menu de la semaine :</p><table><thead><tr><th>Jour</th><th>Menu</th></tr></thead><tbody><tr><td>Lundi</td><td>poulet, frites, yaourt</td></tr><tr><td>Mardi</td><td>poisson, riz, pomme</td></tr><tr><td>Jeudi</td><td>omelette au fromage, salade, tarte</td></tr><tr><td>Vendredi</td><td>pâtes aux légumes, glace</td></tr></tbody></table><p>Pas de cantine'),
  ('gta1kt2doctp',
   'Cette semaine : tomates, 2,50 € le kilo • pommes, 1,90 € le kilo • œufs, 3 € la douzaine • poulet, 9 € la pièce. Samedi',
   'Cette semaine :</p><table><thead><tr><th>Produit</th><th>Prix</th></tr></thead><tbody><tr><td>tomates</td><td>2,50 € le kilo</td></tr><tr><td>pommes</td><td>1,90 € le kilo</td></tr><tr><td>œufs</td><td>3 € la douzaine</td></tr><tr><td>poulet</td><td>9 € la pièce</td></tr></tbody></table><p>Samedi'),
  ('gta2cd8lt20', '</strong> • comédie • 1 h 35</p>', '</strong>, comédie, 1 h 35</p>')
), doc as (
  update public.exercises e set reading_text = replace(e.reading_text, s.cu, s.moi) from sua s where e.id = s.id returning e.id
)
update public.questions
   set prompt = replace(prompt, 'yoga (lundi, mercredi 19 h) • zumba (mardi 18 h 30) • natation (samedi 9 h)', 'yoga (lundi et mercredi à 19 h), zumba (mardi à 18 h 30), natation (samedi à 9 h)')
 where exercise_id = 'gta1kt1viettp';
