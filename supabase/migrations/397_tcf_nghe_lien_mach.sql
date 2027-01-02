-- 397 (02/01/2027, chủ dự án): phần Nghe thi thử TCF phát liền một mạch. Sửa lời dẫn của hai đề:
-- bản cũ bảo thí sinh tự bấm nghe từng câu. Chạy lại an toàn (chỉ đổi khi còn câu cũ).
update public.exercises
set consigne = replace(consigne,
  'lancez l''écoute de la question, puis choisissez la bonne réponse.',
  'l''enregistrement passe d''une question à l''autre sans s''arrêter. Choisissez la bonne réponse avant la question suivante.')
where id in ('lo44cade1co', 'lo44tpde1co')
  and consigne like '%lancez l''écoute de la question%';
