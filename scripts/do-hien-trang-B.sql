-- Phần B, mục 1: độ dày từng nguồn dữ liệu. CHỈ ĐỌC, chỉ in số đếm và ngày.
-- Chạy: npx supabase db query --remote --read-only -f scripts/do-hien-trang-B.sql
-- Cột: nguon | so_dong | so_nguoi | ngay_dau | ngay_cuoi | dong_30_ngay | nguoi_30_ngay | ghi_chu
with moc as (select now() - interval '30 days' as t)
select 'attempts (đã nộp)' as nguon, count(*) as so_dong, count(distinct user_id) as so_nguoi,
       min(finished_at)::date as ngay_dau, max(finished_at)::date as ngay_cuoi,
       count(*) filter (where finished_at >= (select t from moc)) as dong_30_ngay,
       count(distinct user_id) filter (where finished_at >= (select t from moc)) as nguoi_30_ngay,
       'thi thử ' || count(*) filter (where mode = 'exam') || ', luyện tập ' || count(*) filter (where mode = 'practice')
       || '; giay_lam trống ' || round(100.0 * count(*) filter (where giay_lam is null) / nullif(count(*), 0)) || ' %'
       || '; giay_lam trống 30 ngày ' || round(100.0 * count(*) filter (where giay_lam is null and finished_at >= (select t from moc))
            / nullif(count(*) filter (where finished_at >= (select t from moc)), 0)) || ' %'
       || '; có audio_plays ' || count(*) filter (where audio_plays <> '{}'::jsonb) as ghi_chu
  from public.attempts where finished_at is not null
union all
select 'attempts (chưa nộp)', count(*), count(distinct user_id), min(started_at)::date, max(started_at)::date,
       count(*) filter (where started_at >= (select t from moc)),
       count(distinct user_id) filter (where started_at >= (select t from moc)),
       'thi thử ' || count(*) filter (where mode = 'exam') || ', luyện tập ' || count(*) filter (where mode = 'practice')
  from public.attempts where finished_at is null
union all
select 'answers', count(*), count(distinct a.user_id), min(a.finished_at)::date, max(a.finished_at)::date,
       count(*) filter (where a.finished_at >= (select t from moc)),
       count(distinct a.user_id) filter (where a.finished_at >= (select t from moc)),
       'ms_spent có ' || round(100.0 * count(*) filter (where x.ms_spent is not null) / nullif(count(*), 0)) || ' %'
       || '; ms_spent có (30 ngày) ' || round(100.0 * count(*) filter (where x.ms_spent is not null and a.finished_at >= (select t from moc))
            / nullif(count(*) filter (where a.finished_at >= (select t from moc)), 0)) || ' %'
       || '; ms_spent đầu tiên ' || coalesce(min(a.finished_at) filter (where x.ms_spent is not null)::date::text, '-')
       || '; correct trống ' || round(100.0 * count(*) filter (where x.correct is null) / nullif(count(*), 0)) || ' %'
  from public.answers x join public.attempts a on a.id = x.attempt_id
union all
select 'daily_activity', count(*), count(distinct user_id), min(day), max(day),
       count(*) filter (where day >= (select t from moc)::date),
       count(distinct user_id) filter (where day >= (select t from moc)::date),
       'tổng phút ' || coalesce(sum(minutes), 0) || '; dòng minutes = 0: ' || count(*) filter (where minutes = 0)
  from public.daily_activity
union all
select 'pe_ai_goi_y', count(*), count(distinct user_id), min(created_at)::date, max(created_at)::date,
       count(*) filter (where created_at >= (select t from moc)),
       count(distinct user_id) filter (where created_at >= (select t from moc)),
       'có tieu_chi ' || count(*) filter (where jsonb_typeof(ket_qua->'tieu_chi') = 'object')
       || '; có loi ' || count(*) filter (where jsonb_typeof(ket_qua->'loi') = 'array')
  from public.pe_ai_goi_y
union all
select 'po_cham', count(*), count(distinct user_id), min(cap_nhat)::date, max(cap_nhat)::date,
       count(*) filter (where cap_nhat >= (select t from moc)),
       count(distinct user_id) filter (where cap_nhat >= (select t from moc)),
       'có diem ' || count(*) filter (where diem is not null) || '; có ai_goi_y.diem ' || count(*) filter (where jsonb_typeof(ai_goi_y->'diem') = 'object')
       || '; tự chấm ' || count(*) filter (where tu_cham is not null and tu_cham <> '{}'::jsonb)
  from public.po_cham
union all
select 'po_ai_nhan_xet (nhan-xet-noi)', count(*), count(distinct user_id), min(created_at)::date, max(created_at)::date,
       count(*) filter (where created_at >= (select t from moc)),
       count(distinct user_id) filter (where created_at >= (select t from moc)), ''
  from public.po_ai_nhan_xet
union all
select 'tcf_cham', count(*), count(distinct user_id), min(tao_luc)::date, max(tao_luc)::date,
       count(*) filter (where tao_luc >= (select t from moc)),
       count(distinct user_id) filter (where tao_luc >= (select t from moc)),
       'có diem ' || count(*) filter (where diem is not null) || '; có nclc ' || count(*) filter (where nclc is not null)
  from public.tcf_cham
union all
select 'ngu_phap_cau_sai', count(*), count(distinct user_id), min(cap_nhat)::date, max(cap_nhat)::date,
       count(*) filter (where cap_nhat >= (select t from moc)),
       count(distinct user_id) filter (where cap_nhat >= (select t from moc)),
       'đến hạn chưa ôn ' || count(*) filter (where han <= current_date) || ' (của '
       || count(distinct user_id) filter (where han <= current_date) || ' người)'
  from public.ngu_phap_cau_sai
union all
select 'cards', count(*), count(distinct user_id), min(created_at)::date, max(created_at)::date,
       count(*) filter (where created_at >= (select t from moc)),
       count(distinct user_id) filter (where created_at >= (select t from moc)),
       'thẻ từ câu hỏi ' || count(*) filter (where source_question_id is not null)
  from public.cards
union all
select 'reviews', count(*), count(distinct user_id), min(on_luc)::date, max(on_luc)::date,
       count(*) filter (where on_luc >= (select t from moc)),
       count(distinct user_id) filter (where on_luc >= (select t from moc)),
       'chưa ôn lần nào ' || count(*) filter (where on_luc is null) || '; đến hạn ' || count(*) filter (where due_at <= current_date)
  from public.reviews
union all
select 'questions', count(*), null, null, null, null, null,
       'point_gram có ' || round(100.0 * count(*) filter (where nullif(trim(point_gram), '') is not null) / nullif(count(*), 0)) || ' %'
       || '; competence có ' || round(100.0 * count(*) filter (where nullif(trim(competence), '') is not null) / nullif(count(*), 0)) || ' %'
  from public.questions
union all
select 'su_kien_hoc', count(*), count(distinct user_id), min(luc)::date, max(luc)::date,
       count(*) filter (where luc >= (select t from moc)),
       count(distinct user_id) filter (where luc >= (select t from moc)),
       (select string_agg(loai || ' ' || n, ', ' order by n desc) from (select loai, count(*) n from public.su_kien_hoc group by loai) z)
  from public.su_kien_hoc
union all
select 'luyen_tap_luot', count(*), count(distinct user_id), min(luc)::date, max(luc)::date,
       count(*) filter (where luc >= (select t from moc)),
       count(distinct user_id) filter (where luc >= (select t from moc)),
       (select string_agg(coalesce(nguon, '?') || ' ' || n, ', ' order by n desc) from (select nguon, count(*) n from public.luyen_tap_luot group by nguon) z)
  from public.luyen_tap_luot
union all
select 'profiles.ky_thi / ngay_thi', count(*) filter (where ky_thi is not null), count(*) filter (where ky_thi is not null),
       null, null, null, null,
       'có ngay_thi ' || count(*) filter (where ngay_thi is not null) || ' trên ' || count(*) filter (where role = 'eleve') || ' hồ sơ học sinh'
  from public.profiles;
