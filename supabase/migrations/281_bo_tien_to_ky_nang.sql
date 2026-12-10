-- Bỏ tiền tố « Lecture / Oral / Écrit A1 : » khỏi tên bài (nối tiếp 280 cho Écoute).
update exercises
set title = upper(left(r.ten, 1)) || substr(r.ten, 2)
from (
  select id, btrim(regexp_replace(title, '^(Lecture|Oral|Écrit) [ABC][12] *: *', '')) as ten
  from exercises
  where title ~ '^(Lecture|Oral|Écrit) [ABC][12] *:'
) r
where exercises.id = r.id and r.ten <> '';
