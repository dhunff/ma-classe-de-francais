-- Phần B, mục 4: đo lại sáu điểm yếu của B2 (docs/ke-hoach-tien-bo-that.md). CHỈ ĐỌC, chỉ in số đếm.
-- Chạy: npx supabase db query --remote --read-only -f scripts/do-diem-yeu-B.sql
-- Cột: diem_yeu | chi_so | gia_tri
-- Lượt làm bài trên máy chủ chỉ có từ 27/08/2026: mọi số dưới đây chỉ tính từ ngày đó.
with nop as (
  select a.id, a.user_id, a.exercise_id, a.mode, a.finished_at, a.score, a.max,
         case when a.max > 0 then a.score::numeric / a.max end as ti_le
    from public.attempts a where a.finished_at is not null
),
-- 1. Làm lại cùng bài sau >= 7 ngày: so lượt đầu với lượt cuối.
cap_bai as (
  select user_id, exercise_id,
         (array_agg(ti_le order by finished_at))[1] as dau,
         (array_agg(ti_le order by finished_at desc))[1] as cuoi,
         max(finished_at) - min(finished_at) as cach
    from nop where ti_le is not null group by user_id, exercise_id having count(*) >= 2
),
-- 1b. Làm lại cùng câu (máy chấm) sau >= 7 ngày.
cau as (
  select n.user_id, x.question_id, x.correct, n.finished_at
    from public.answers x join nop n on n.id = x.attempt_id where x.correct is not null
),
cap_cau as (
  select user_id, question_id,
         (array_agg(correct order by finished_at))[1] as dau,
         (array_agg(correct order by finished_at desc))[1] as cuoi
    from cau group by user_id, question_id having max(finished_at) - min(finished_at) >= interval '7 days'
),
-- 2. Câu Nghe, Đọc làm sai mà về sau không làm lại lần nào.
sai_co_ce as (
  select c.user_id, c.question_id, c.finished_at
    from cau c join public.questions q on q.id = c.question_id join public.exercises e on e.id = q.exercise_id
   where c.correct = false and e.skills[1] in ('Écoute', 'Lecture')
),
-- 3. Bài luyện tập đạt (>= 70 %, NGUONG_DAT ở src/shared/tienTrinhLuyenTap.js): có mở lại không, sau bao lâu.
dat as (
  select user_id, exercise_id, min(finished_at) as luc_dat
    from nop where mode = 'practice' and ti_le >= 0.7 group by user_id, exercise_id
),
lai as (
  select d.user_id, d.exercise_id, d.luc_dat,
         (select min(n.finished_at) from nop n where n.user_id = d.user_id and n.exercise_id = d.exercise_id
             and n.finished_at > d.luc_dat + interval '1 hour') as lan_sau
    from dat d
)
select '1 trình độ thật' as diem_yeu, 'cặp (người, bài) làm lại cách >= 7 ngày' as chi_so,
       count(*)::text || ' cặp, ' || count(distinct user_id) || ' người' as gia_tri
  from cap_bai where cach >= interval '7 days'
union all
select '1 trình độ thật', 'tỉ lệ điểm trung bình lượt đầu → lượt cuối (các cặp trên)',
       coalesce(round(100 * avg(dau)) || ' % → ' || round(100 * avg(cuoi)) || ' %', 'không có cặp nào')
  from cap_bai where cach >= interval '7 days'
union all
select '1 trình độ thật', 'cặp (người, câu máy chấm) gặp lại cách >= 7 ngày',
       count(*)::text || ' cặp, ' || count(distinct user_id) || ' người; sai → đúng ' || count(*) filter (where not dau and cuoi)
       || ', đúng → sai ' || count(*) filter (where dau and not cuoi) || ', giữ đúng ' || count(*) filter (where dau and cuoi)
       || ', giữ sai ' || count(*) filter (where not dau and not cuoi)
  from cap_cau
union all
select '2 ôn', 'câu Nghe/Đọc làm sai (cặp người, câu)', count(distinct (user_id, question_id))::text || ' cặp, ' || count(distinct user_id) || ' người'
  from sai_co_ce
union all
select '2 ôn', 'trong đó về sau có làm lại câu đó',
       count(distinct (s.user_id, s.question_id))::text
  from sai_co_ce s where exists (select 1 from cau c where c.user_id = s.user_id and c.question_id = s.question_id and c.finished_at > s.finished_at)
union all
select '2 ôn', 'người có ôn Flashcard (reviews.on_luc) trong 30 ngày',
       count(distinct user_id)::text || ' người, ' || count(*) || ' lượt ôn'
  from public.reviews where on_luc >= now() - interval '30 days'
union all
select '2 ôn', 'người có câu ngữ pháp sai đã quá hạn ôn > 7 ngày',
       count(distinct user_id)::text || ' người, ' || count(*) || ' câu'
  from public.ngu_phap_cau_sai where han < current_date - 7
union all
select '3 học xong rồi bỏ', 'cặp (người, bài luyện tập) đã đạt >= 70 %', count(*)::text || ' cặp, ' || count(distinct user_id) || ' người' from lai
union all
select '3 học xong rồi bỏ', 'mở lại sau khi đạt: <= 7 ngày / 8 đến 30 ngày / > 30 ngày / chưa bao giờ',
       count(*) filter (where lan_sau <= luc_dat + interval '7 days') || ' / '
       || count(*) filter (where lan_sau > luc_dat + interval '7 days' and lan_sau <= luc_dat + interval '30 days') || ' / '
       || count(*) filter (where lan_sau > luc_dat + interval '30 days') || ' / ' || count(*) filter (where lan_sau is null)
  from lai
union all
select '3 học xong rồi bỏ', 'trong các cặp chưa mở lại: đã đạt từ hơn 30 ngày trước',
       count(*) filter (where lan_sau is null and luc_dat < now() - interval '30 days')::text
  from lai
union all
select '4 quá trình', 'câu trả lời có ms_spent (từ 06/12)',
       count(*) filter (where ms_spent is not null)::text || ' / ' || count(*)
  from public.answers
union all
select '4 quá trình', 'lượt thi thử có đếm số lần phát audio (attempts.audio_plays)',
       count(*) filter (where audio_plays <> '{}'::jsonb)::text || ' / ' || count(*) filter (where mode = 'exam')
  from public.attempts
union all
select '4 quá trình', 'sự kiện theo loại (su_kien_hoc)',
       coalesce((select string_agg(loai || ' ' || n, ', ' order by n desc) from (select loai, count(*) n from public.su_kien_hoc group by loai) z), 'chưa có')
union all
select '5 tiến độ trong blob', 'luyen_tap_luot theo nguồn',
       (select string_agg(coalesce(nguon, '?') || ' ' || n, ', ' order by n desc) from (select nguon, count(*) n from public.luyen_tap_luot group by nguon) z)
union all
select '5 tiến độ trong blob', 'blob p:mcf-ph-* còn trong kv_store', count(*)::text from public.kv_store where key like 'p:mcf-ph-%'
union all
select 'độ tin cậy', 'po_cham theo nguồn điểm (nguon)',
       coalesce((select string_agg(coalesce(nguon, 'trống') || ' ' || n, ', ' order by n desc) from (select nguon, count(*) n from public.po_cham group by nguon) z), '-')
union all
select 'độ tin cậy', 'câu PE/PO có điểm (answers.score): có graded_by / không / có self_score',
       count(*) filter (where x.score is not null and x.graded_by is not null) || ' / '
       || count(*) filter (where x.score is not null and x.graded_by is null) || ' / ' || count(*) filter (where x.self_score is not null)
  from public.answers x join public.questions q on q.id = x.question_id join public.exercises e on e.id = q.exercise_id
 where e.skills[1] in ('Production écrite', 'Écriture', 'Production orale');
