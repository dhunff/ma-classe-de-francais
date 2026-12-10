-- Bỏ tiền tố « Écoute A1 : » khỏi tên bài: thẻ bài đã có chip trình độ và ảnh tai nghe.
update exercises
set title = upper(left(r.ten, 1)) || substr(r.ten, 2)
from (
  select id, btrim(regexp_replace(title, '^Écoute [ABC][12] *: *', '')) as ten
  from exercises
  where title ~ '^Écoute [ABC][12] *:'
) r
where exercises.id = r.id and r.ten <> '';
