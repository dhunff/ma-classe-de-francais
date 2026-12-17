-- 17/12 (chủ dự án): « Le musée est ___ du parc. » đáp án ghi « à côté de » là sai (« à côté de » + « du parc »
-- thành « à côté de du parc »); đúng là « à côté ». Phương án « près » cũng đúng (« près du parc ») nên đổi
-- thành « devant » (« devant du parc » sai) để câu chỉ còn một đáp án.
update public.questions
set payload = jsonb_set(payload, '{options}', '["à côté", "à côté de", "devant"]'::jsonb),
    answer_key = jsonb_set(answer_key, '{answer}', '0'::jsonb),
    explanation = 'Đáp án: à côté. « du parc » đã chứa « de » (de + le = du), nên chỉ cần « à côté ». « à côté de du parc » thừa « de »; « devant » không đi với « de ».'
where id = 'gta1cd5dauvaoq06';
