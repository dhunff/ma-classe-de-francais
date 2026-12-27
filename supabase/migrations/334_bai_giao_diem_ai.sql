-- 27/12: trang « Bài tập được giao » của học viên có thêm kỹ năng của bài và điểm từng phần (máy chấm, AI chấm).
-- Quyền hai hàm giữ nguyên như 331 và 333: create or replace không đổi quyền, viết lại để đọc một chỗ là đủ.

-- Như 333, chỉ khác một chỗ: điểm Nói học viên TỰ chấm thì không còn mang nhãn « AI ».
create or replace function public._diem_phan(p_bai uuid, p_hs uuid) returns jsonb
language sql stable security definer set search_path = public as $$
  with a as (select * from public.teacher_assignments where id = p_bai),
  l as (select t.*, coalesce(t.code, public._ky_nang_bai(x.skills)) ky from public._luot_bai_giao(p_bai, p_hs) t join public.exercises x on x.id = t.exercise_id),
  d as (
    select l.ky, l.score::numeric diem, l.max::numeric tong, false ai from l where l.max > 0 and l.ky not in ('PE', 'PO')
    union all select l.ky, v.diem, v.tong, v.ai from l cross join lateral public._diem_viet(l.attempt_id) v where l.ky = 'PE'
    union all select l.ky, c.diem, 25, c.nguon = 'ai' from l join public.po_cham c on c.attempt_id = l.attempt_id where c.diem is not null
    union all select l.ky, c.diem, 20, true from l join public.tcf_cham c on c.attempt_id = l.attempt_id where c.diem is not null
    union all select 'PO', avg(n.d), 10, true from (
        select distinct on (regexp_replace(n.duong_dan, '-[^-/]*$', '')) (n.ket_qua ->> 'diem')::numeric d from a join public.po_ai_nhan_xet n on n.user_id = p_hs and n.created_at >= a.created_at
        where a.loai = 'bai' and jsonb_typeof(n.ket_qua -> 'diem') = 'number' and public._ghi_am_cua_bai(p_bai, n.duong_dan, n.created_at)
        order by regexp_replace(n.duong_dan, '-[^-/]*$', ''), n.created_at desc) n having count(*) > 0)
  select coalesce(jsonb_agg(jsonb_build_object('code', ky, 'diem', round(diem, 1), 'tong', tong, 'ai', ai) order by array_position(array['CO', 'MS', 'CE', 'PE', 'PO'], ky)), '[]'::jsonb)
  from (select ky, sum(diem) diem, sum(tong) tong, coalesce(bool_or(ai), false) ai from d group by ky) x;
$$;

create or replace function public.bai_giao_cua_toi() returns jsonb
language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', a.id, 'loai', a.loai, 'exercise_id', a.exercise_id, 'ma_bai', a.ma_bai, 'exam_id', a.exam_id, 'ky_nang', a.ky_nang,
      'title', a.title, 'teacher_note', a.teacher_note, 'due_at', a.due_at, 'recommended_mode', a.recommended_mode, 'created_at', a.created_at,
      'teacher', public._ten_nguoi(a.teacher_id), 'level', coalesce(e.level, x.level),
      'lop', (select string_agg(c.name, ', ' order by c.name) from public.assignment_classes ac join public.class_members m on m.class_id = ac.class_id join public.teacher_classes c on c.id = ac.class_id
              where ac.assignment_id = a.id and m.student_id = (select auth.uid()) and m.status = 'active'),
      'ky', coalesce(a.ky_nang, case when a.loai = 'bai' then public._ky_nang_bai(e.skills) end),
      'con_han', a.due_at > now(), 'tt', k.tt, 'phan', case when (k.tt ->> 'xong')::boolean or (k.tt ->> 'dang_lam')::boolean then public._diem_phan(a.id, (select auth.uid())) else '[]'::jsonb end,
      'nhan_xet', case when r.assignment_id is not null then to_jsonb(r) - 'assignment_id' - 'student_id' end) order by a.due_at), '[]'::jsonb)
  from public.teacher_assignments a
  left join public.exercises e on e.id = a.exercise_id left join public.exams x on x.id = a.exam_id
  left join public.assignment_reviews r on r.assignment_id = a.id and r.student_id = (select auth.uid())
  cross join lateral (select public._tt_bai_giao(a.id, (select auth.uid())) tt offset 0) k
  where public._hs_nhan_bai(a.id, (select auth.uid())) and public._gv_con_day(a.teacher_id) and (a.is_active or r.assignment_id is not null)
    and a.due_at > now() - interval '180 days';
$$;

revoke all on function public._diem_phan(uuid, uuid) from public, anon, authenticated;
revoke all on function public.bai_giao_cua_toi() from public, anon;
grant execute on function public.bai_giao_cua_toi() to authenticated, service_role;
