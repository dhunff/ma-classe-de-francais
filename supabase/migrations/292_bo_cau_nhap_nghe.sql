-- 19/12 (chủ dự án): câu nội bộ « Phần Nghe sẽ được thêm khi có audio. » hiện nguyên trên đề bài kiểm tra
-- xếp lớp và ba bài kiểm tra cuối chủ đề của Giáo trình A1. Bỏ đúng câu đó, phần còn lại giữ nguyên.
-- Lùi: không cần (câu chỉ là ghi chú nội bộ).
update public.exercises
set consigne = regexp_replace(consigne, '\s*Phần Nghe sẽ được thêm khi có audio\.', '', 'g')
where id in ('gta1p0xl', 'gta1cd3kt', 'gta1cd4kt', 'gta1cd5kt')
  and consigne like '%Phần Nghe sẽ được thêm khi có audio.%';
