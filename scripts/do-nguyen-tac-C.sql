-- Phần C: website đang áp sáu nguyên tắc sư phạm tới đâu. CHỈ ĐỌC, chỉ in số đếm.
-- Chạy: npx supabase db query --remote --read-only -f scripts/do-nguyen-tac-C.sql
-- Cột: nguyen_tac | chi_so | gia_tri
-- Lượt làm bài trên máy chủ chỉ có từ 27/08/2026; sự kiện su_kien_hoc chỉ có từ 06/12/2026.
with nop as (
  select a.id, a.user_id, a.exercise_id, a.mode, a.finished_at, a.score, a.max,
         (a.finished_at at time zone 'Asia/Ho_Chi_Minh')::date as ngay
    from public.attempts a where a.finished_at is not null
),
cau as (
  select n.user_id, x.question_id, n.finished_at
    from public.answers x join nop n on n.id = x.attempt_id where x.correct is not null
),
-- 2. Khoảng cách giữa hai lần gặp liền nhau của cùng một câu, cùng một người.
gap as (
  select finished_at - lag(finished_at) over (partition by user_id, question_id order by finished_at) as k
    from cau
),
-- 3. Mỗi (người, ngày học): bao nhiêu kỹ năng, bao nhiêu mã kỹ năng nhỏ khác nhau.
ngay_hoc as (
  select n.user_id, n.ngay, count(distinct e.skills[1]) as so_ky_nang,
         count(distinct nullif(e.meta->>'kyNang', '')) as so_ma, count(*) as so_luot
    from nop n join public.exercises e on e.id = n.exercise_id
   where n.mode = 'practice' group by n.user_id, n.ngay
),
-- 6. Tỉ lệ đúng từng lượt Luyện tập có thang máy chấm.
ti_le as (
  select score::numeric / max as t from nop where mode = 'practice' and max > 0 and score is not null
)
select '1 nhớ lại' as nguyen_tac, 'sự kiện xem lời giải theo nguồn (từ 06/12)' as chi_so,
       coalesce((select string_agg(coalesce(du_lieu->>'nguon', '?') || ' ' || n, ', ' order by n desc)
                   from (select du_lieu, count(*) n from public.su_kien_hoc where loai = 'xem_loi_giai' group by du_lieu->>'nguon', du_lieu) z), 'chưa có') as gia_tri
union all
select '1 nhớ lại', 'thẻ Flashcard đã ôn ít nhất một lần / đã tạo',
       count(*) filter (where on_luc is not null)::text || ' / ' || count(*) from public.reviews
union all
select '2 giãn cách', 'lần gặp lại cùng câu theo khoảng cách: cùng ngày / 1 đến 6 ngày / 7 đến 29 ngày / từ 30 ngày',
       count(*) filter (where k < interval '1 day') || ' / ' || count(*) filter (where k >= interval '1 day' and k < interval '7 days') || ' / '
       || count(*) filter (where k >= interval '7 days' and k < interval '30 days') || ' / ' || count(*) filter (where k >= interval '30 days')
  from gap where k is not null
union all
select '2 giãn cách', 'câu đã gặp ít nhất hai lần / câu đã gặp (cặp người, câu)',
       (select count(*) from (select 1 from cau group by user_id, question_id having count(*) >= 2) z)::text || ' / '
       || (select count(*) from (select 1 from cau group by user_id, question_id) z)
union all
select '2 giãn cách', 'lịch ôn ngữ pháp theo khoảng (ngày): 0 / 1 đến 6 / 7 đến 29 / từ 30',
       count(*) filter (where khoang_ngay = 0) || ' / ' || count(*) filter (where khoang_ngay between 1 and 6) || ' / '
       || count(*) filter (where khoang_ngay between 7 and 29) || ' / ' || count(*) filter (where khoang_ngay >= 30)
  from public.ngu_phap_cau_sai
union all
select '2 giãn cách', 'thẻ Flashcard theo quãng hiện tại (interval_days): 1 / 2 đến 6 / từ 7',
       count(*) filter (where interval_days <= 1) || ' / ' || count(*) filter (where interval_days between 2 and 6) || ' / '
       || count(*) filter (where interval_days >= 7)
  from public.reviews
union all
select '3 xen kẽ', 'ngày học Luyện tập (người, ngày): tổng / chỉ 1 kỹ năng / từ 2 kỹ năng',
       count(*)::text || ' / ' || count(*) filter (where so_ky_nang = 1) || ' / ' || count(*) filter (where so_ky_nang >= 2)
  from ngay_hoc
union all
select '3 xen kẽ', 'ngày học có từ 3 lượt: chỉ 1 mã kỹ năng nhỏ / từ 2 mã',
       count(*) filter (where so_luot >= 3 and so_ma <= 1)::text || ' / ' || count(*) filter (where so_luot >= 3 and so_ma >= 2)
  from ngay_hoc
union all
select '4 phản hồi', 'câu máy chấm có lời giải (explanation) theo kho: ' || e.store,
       round(100.0 * count(*) filter (where nullif(trim(q.explanation), '') is not null) / nullif(count(*), 0)) || ' % của ' || count(*) || ' câu'
  from public.questions q join public.exercises e on e.id = q.exercise_id
 where q.type <> 'open' group by e.store
union all
select '4 phản hồi', 'câu máy chấm có lời giải theo kỹ năng: ' || coalesce(e.skills[1], '?'),
       round(100.0 * count(*) filter (where nullif(trim(q.explanation), '') is not null) / nullif(count(*), 0)) || ' % của ' || count(*) || ' câu'
  from public.questions q join public.exercises e on e.id = q.exercise_id
 where q.type <> 'open' group by e.skills[1]
union all
select '4 phản hồi', 'phút từ lúc nộp thi thử tới phiếu AI Viết (trung vị, số phiếu)',
       coalesce(round(percentile_cont(0.5) within group (order by extract(epoch from g.created_at - a.finished_at) / 60)::numeric, 1)::text, '-')
       || ' phút, ' || count(*) || ' phiếu'
  from public.pe_ai_goi_y g join public.answers x on x.id = g.answer_id join public.attempts a on a.id = x.attempt_id
 where a.finished_at is not null and g.created_at >= a.finished_at
union all
select '5 sản xuất', 'câu trả lời tự luận (Viết, Nói) / mọi câu trả lời',
       count(*) filter (where q.type = 'open')::text || ' / ' || count(*)
  from public.answers x join public.questions q on q.id = x.question_id
union all
select '5 sản xuất', 'phiếu AI Viết Luyện tập (không gắn câu) / người có từ 2 phiếu trong cùng một giờ',
       count(*) filter (where answer_id is null)::text || ' / '
       || (select count(distinct user_id) from (select user_id, date_trunc('hour', created_at) h from public.pe_ai_goi_y
             where answer_id is null group by 1, 2 having count(*) >= 2) z)
  from public.pe_ai_goi_y
union all
select '6 vừa sức', 'lượt Luyện tập máy chấm theo tỉ lệ đúng: dưới 60 / 60 đến 70 / 70 đến 85 / 85 đến 90 / trên 90 (%)',
       count(*) filter (where t < 0.6) || ' / ' || count(*) filter (where t >= 0.6 and t < 0.7) || ' / '
       || count(*) filter (where t >= 0.7 and t < 0.85) || ' / ' || count(*) filter (where t >= 0.85 and t <= 0.9) || ' / '
       || count(*) filter (where t > 0.9)
  from ti_le
union all
select '6 vừa sức', 'tổng lượt Luyện tập máy chấm', count(*)::text from ti_le;
