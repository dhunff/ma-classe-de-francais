-- Chọn câu cần gợi ý (Phần D chặng 6): câu kho máy chấm được, tỉ lệ đúng thấp, đủ mẫu, chưa có gợi ý.
-- Chạy chỉ đọc: npx supabase db query --remote --read-only -f scripts/goi-y/chon-cau-kho.sql -o json
-- Kết quả có đáp án (để người soạn viết gợi ý KHÔNG chứa nó); đừng dán ra chỗ công khai.
with t as (
  select s.question_id, count(*) n, avg(case when s.correct then 1.0 else 0 end) tl
    from public.answers s join public.attempts a on a.id = s.attempt_id
   where s.correct is not null group by 1)
select q.id, q.type, x.title, x.level, round(t.tl, 2) tl, t.n, q.prompt, q.payload->'options' opts,
       q.answer_key, q.explanation, (x.reading_text is not null) co_bai_doc,
       exists (select 1 from public.loi_nghe l where l.exercise_id = x.id) co_loi_nghe
  from t join public.questions q on q.id = t.question_id join public.exercises x on x.id = q.exercise_id
 where x.store in ('practice', 'assignment') and q.type in ('qcm', 'fill', 'conj')
   and t.n >= 5 and t.tl < 0.6
   and not exists (select 1 from public.goi_y_cau g where g.question_id = q.id)
 order by t.tl, t.n desc
 limit 40;
