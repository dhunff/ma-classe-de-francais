-- 27/12: phần máy chủ cho cổng giáo viên mới (/professeur/dashboard|classes|devoirs|notes|partenaire).
--   • giao bài cho riêng vài học viên; chế độ « Phòng thi giám sát » là BẮT BUỘC chứ không còn là lời khuyên;
--   • tổng quan, sổ điểm, điểm trung bình bốn kỹ năng, bản đối thoại với giám khảo AI;
--   • thầy cô tự đặt mã đại sứ đúng một lần.
-- Mọi hàm gv_ tự kiểm lớp và bài là của người gọi, trong lớp đang mở, chỉ học viên đang ở lớp.

-- `rieng` là cờ, không suy từ bảng con: học viên duy nhất được giao mà xoá tài khoản thì bài KHÔNG được thành bài cả lớp.
alter table public.teacher_assignments add column rieng boolean not null default false;
create table public.assignment_students (
  assignment_id uuid not null references public.teacher_assignments(id) on delete cascade,
  student_id uuid not null references public.profiles(id) on delete cascade,
  primary key (assignment_id, student_id)
);
create index assignment_students_hs on public.assignment_students (student_id);
do $$ declare t text; begin
  foreach t in array array['assignment_students'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
    execute format('grant select on public.%I to authenticated', t);
  end loop;
end $$;
create policy as_doc on public.assignment_students for select to authenticated using (public.is_teacher() or public._bai_cua_gv(assignment_id));

alter table public.teacher_partner_profiles add column ma_tu_dat_luc timestamptz;

-- ───────────── Ai nhận bài ─────────────
create or replace function public._dung_hs(p_bai uuid, p_rieng boolean, p_hs uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select not p_rieng or exists (select 1 from public.assignment_students s where s.assignment_id = p_bai and s.student_id = p_hs);
$$;
create or replace function public._hs_nhan_bai(p_bai uuid, p_hs uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.teacher_assignments a join public.assignment_classes ac on ac.assignment_id = a.id
                 join public.class_members m on m.class_id = ac.class_id
                 where a.id = p_bai and m.student_id = p_hs and m.status = 'active' and public._dung_hs(a.id, a.rieng, p_hs));
$$;
create or replace function public._hs_cua_bai(p_bai uuid) returns setof uuid
language sql stable security definer set search_path = public as $$
  select distinct m.student_id from public.teacher_assignments a join public.assignment_classes ac on ac.assignment_id = a.id
  join public.class_members m on m.class_id = ac.class_id and m.status = 'active'
  where a.id = p_bai and public._dung_hs(a.id, a.rieng, m.student_id);
$$;

create or replace function public._bai_giao_con_han(p_hs uuid) returns setof public.teacher_assignments
language sql stable security definer set search_path = public as $$
  select a.* from public.teacher_assignments a
  where a.is_active and a.due_at > now() and public._gv_con_day(a.teacher_id)
    and exists (select 1 from public.assignment_classes ac join public.class_members m on m.class_id = ac.class_id
                join public.teacher_classes c on c.id = ac.class_id
                where ac.assignment_id = a.id and m.student_id = p_hs and m.status = 'active' and c.is_active and public._dung_hs(a.id, a.rieng, p_hs));
$$;

create or replace function public._gv_nghe_duoc(p_ten text, p_luc timestamptz) returns boolean
language sql stable security definer set search_path = public as $$
  select public.la_doi_tac() and exists (
    select 1 from public.teacher_assignments a join public.assignment_classes ac on ac.assignment_id = a.id
    join public.class_members m on m.class_id = ac.class_id and m.status = 'active'
    where a.teacher_id = (select auth.uid()) and m.student_id::text = split_part(p_ten, '/', 1) and public._dung_hs(a.id, a.rieng, m.student_id) and public._ghi_am_cua_bai(a.id, p_ten, p_luc));
$$;

-- ───────────── Giám sát bắt buộc ─────────────
-- Đề đang được giao với chế độ giám sát, còn hạn và CHƯA nộp xong. Nộp rồi thì thi lại kiểu nào cũng được.
create or replace function public._can_giam_sat(p_hs uuid, p_de uuid, p_ky text) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public._bai_giao_con_han(p_hs) a where a.loai = 'de' and a.exam_id = p_de and a.recommended_mode = 'giam_sat'
    and (a.ky_nang is null or p_ky is null or a.ky_nang = p_ky) and not (public._tt_bai_giao(a.id, p_hs) ->> 'xong')::boolean);
$$;
-- Lượt thi giám sát gần nhất của bài giao. `liem_chinh` theo đúng luật của _luot_liem_chinh, trừ điều kiện « cả đề »: bài giao có thể chỉ là một kỹ năng.
create or replace function public._giam_sat_bai(p_bai uuid, p_hs uuid) returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object('che_do', l.che_do, 'liem_chinh', l.che_do = 'cuc_cang' and l.trang_thai = 'xong' and l.tu_nop = 0
      and (l.roi_tab + l.thoat_toan_man = 0 or (l.roi_tab + l.thoat_toan_man = 1 and l.su_co_ngan = 1)),
    'su_co', l.roi_tab + l.thoat_toan_man, 'tu_nop', l.tu_nop, 'luc', l.bat_dau)
  from public.teacher_assignments a join public.luot_thi l on l.exam_id = a.exam_id and l.user_id = p_hs and l.bat_dau >= a.created_at
    and (l.ky_nang is null or a.ky_nang is null or l.ky_nang = a.ky_nang)
  where a.id = p_bai and a.loai = 'de' and l.trang_thai = 'xong' order by l.bat_dau desc limit 1;
$$;
create or replace function public.bat_dau_thi(p_exam_id uuid, p_ky_nang text DEFAULT NULL::text, p_che_do text DEFAULT 'thuong'::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare u uuid := auth.uid(); da int; v uuid; v_ve boolean := false; v_giao boolean := false;
begin
  if u is null then return jsonb_build_object('ok', false, 'ma', 'CHUA_DANG_NHAP'); end if;
  if p_ky_nang is not null and p_ky_nang not in ('CO', 'CE', 'PE', 'PO', 'MS') then
    return jsonb_build_object('ok', false, 'ma', 'KY_NANG_LA');
  end if;
  if coalesce(p_che_do, 'thuong') not in ('thuong', 'cuc_cang') then
    return jsonb_build_object('ok', false, 'ma', 'CHE_DO_LA');
  end if;
  if exists (select 1 from public.exams where id = p_exam_id and chi_vip)
     and not public.is_teacher() and not public.la_vip(u) and not public._de_giao_mo(u, p_exam_id, p_ky_nang) then
    return jsonb_build_object('ok', false, 'ma', 'CAN_VIP');
  end if;
  if coalesce(p_che_do, 'thuong') <> 'cuc_cang' and public._can_giam_sat(u, p_exam_id, p_ky_nang) then
    return jsonb_build_object('ok', false, 'ma', 'CAN_GIAM_SAT');
  end if;
  perform pg_advisory_xact_lock(hashtext('luot_thi:' || u::text));
  da := public._luot_thi_tuan(u);
  v_giao := p_ky_nang is null and not public.la_vip(u) and public._de_giao_mo(u, p_exam_id, null)
    and not exists (select 1 from public.luot_thi l where l.user_id = u and l.exam_id = p_exam_id and l.duoc_giao and public._luot_thi_tinh(l));
  if p_ky_nang is null and da >= 2 and not v_giao and not public.is_teacher() and not public.la_vip(u) then
    if public._ve_quyet_toan(u) <= 0 then
      return jsonb_build_object('ok', false, 'ma', 'HET_LUOT', 'da_dung', da, 'gioi_han', 2, 'moc_moi', public._dau_tuan_vn() + interval '7 days');
    end if;
    update public.profiles set unlock_credits = unlock_credits - 1 where id = u;
    v_ve := true;
  end if;
  update public.luot_thi set trang_thai = 'bo_do', ket_thuc = now() where user_id = u and trang_thai = 'dang_lam';
  insert into public.luot_thi (user_id, exam_id, ngay, ky_nang, che_do, nhip_cuoi, bang_ve, duoc_giao)
    values (u, p_exam_id, public._ngay_vn(), p_ky_nang, coalesce(p_che_do, 'thuong'), now(), v_ve, v_giao) returning id into v;
  -- Chưa trừ lượt ở đây: lượt này chỉ được tính khi nộp một phần hoặc ở trong phòng từ 5 phút.
  return jsonb_build_object('ok', true, 'luot_id', v, 'da_dung', da, 'gioi_han', 2, 'mien_luot', p_ky_nang is not null or v_giao,
    'ky', 'tuan', 'bang_ve', v_ve, 'khong_gioi_han', public.is_teacher() or public.la_vip(u));
end $function$;

drop function public.gv_giao_bai(uuid[], text, text, text, timestamptz, text, text, text);
create or replace function public.gv_giao_bai(p_lops uuid[], p_loai text, p_ref text, p_title text, p_due_at timestamptz,
  p_ky_nang text default null, p_teacher_note text default '', p_recommended_mode text default 'tieu_chuan', p_hs uuid[] default null)
returns jsonb language plpgsql security definer set search_path = public as $$
declare u uuid := auth.uid(); v uuid; v_lops uuid[]; v_ky text := nullif(p_ky_nang, ''); v_rieng boolean := p_hs is not null;
begin
  if not public._la_gv() then return jsonb_build_object('ok', false, 'ma', 'KHONG_CO_QUYEN'); end if;
  select array_agg(id) into v_lops from public.teacher_classes where teacher_id = u and is_active and id = any(coalesce(p_lops, '{}'));
  if v_lops is null or cardinality(v_lops) <> (select count(distinct x) from unnest(p_lops) x) then return jsonb_build_object('ok', false, 'ma', 'KHONG_THAY_LOP'); end if;
  if v_rieng and (cardinality(p_hs) = 0 or exists (select 1 from unnest(p_hs) x where not exists (
      select 1 from public.class_members m where m.student_id = x and m.status = 'active' and m.class_id = any(v_lops)))) then
    return jsonb_build_object('ok', false, 'ma', 'KHONG_THAY_HS');
  end if;
  if p_due_at is null or p_due_at <= now() or p_due_at > now() + interval '90 days' then return jsonb_build_object('ok', false, 'ma', 'HAN_NOP'); end if;
  if (select count(*) from public.teacher_assignments where teacher_id = u and created_at > now() - interval '1 day') >= 30 then
    return jsonb_build_object('ok', false, 'ma', 'QUA_NHIEU_BAI');
  end if;
  if p_loai = 'bai' and not exists (select 1 from public.exercises where id = p_ref and store = 'practice') then return jsonb_build_object('ok', false, 'ma', 'KHONG_THAY_BAI'); end if;
  if p_loai = 'de' and not exists (select 1 from public.exams e where e.id::text = p_ref and e.is_published
      and (v_ky is null or exists (select 1 from public.exam_sections s where s.exam_id = e.id and s.code = v_ky))) then
    return jsonb_build_object('ok', false, 'ma', 'KHONG_THAY_BAI');
  end if;
  begin
    insert into public.teacher_assignments (teacher_id, loai, exercise_id, ma_bai, exam_id, ky_nang, title, teacher_note, due_at, recommended_mode, rieng)
      values (u, p_loai, case when p_loai = 'bai' then p_ref end, case when p_loai = 'ngu_phap' then p_ref end, case when p_loai = 'de' then p_ref::uuid end,
              case when p_loai = 'de' then v_ky end, btrim(p_title), coalesce(btrim(p_teacher_note), ''), p_due_at, case when p_loai = 'de' then coalesce(p_recommended_mode, 'tieu_chuan') else 'tieu_chuan' end, v_rieng) returning id into v;
  exception when check_violation or not_null_violation then return jsonb_build_object('ok', false, 'ma', 'SAI_DU_LIEU'); end;
  insert into public.assignment_classes select v, x from unnest(v_lops) x;
  if v_rieng then insert into public.assignment_students select distinct v, x from unnest(p_hs) x; end if;
  insert into public.notifications (user_id, message)
    select h, public._ten_nguoi(u) || ' vừa giao bài « ' || btrim(p_title) || ' », hạn ' || to_char(p_due_at at time zone 'Asia/Ho_Chi_Minh', 'HH24:MI DD/MM/YYYY') || '. Mở « Bài tập được giao » để làm.'
    from public._hs_cua_bai(v) h;
  return jsonb_build_object('ok', true, 'id', v, 'so_lop', cardinality(v_lops));
end $$;

create or replace function public.gv_ds_bai_giao() returns jsonb
language sql stable security definer set search_path = public as $$
  select case when not public._la_gv() then jsonb_build_object('ok', false, 'ma', 'KHONG_CO_QUYEN') else jsonb_build_object('ok', true, 'ds',
    coalesce((select jsonb_agg(to_jsonb(a) - 'teacher_id' || jsonb_build_object(
        'lop', (select coalesce(jsonb_agg(jsonb_build_object('id', c.id, 'name', c.name) order by c.name), '[]') from public.assignment_classes ac join public.teacher_classes c on c.id = ac.class_id where ac.assignment_id = a.id),
        'so_hs', x.n, 'da_xong', x.xong) order by a.created_at desc)
      from (select * from public.teacher_assignments where teacher_id = (select auth.uid()) order by created_at desc limit 200) a
      cross join lateral (select count(*) n, count(*) filter (where (public._tt_bai_giao(a.id, h.student_id) ->> 'xong')::boolean) xong
        from (select student_id from public._hs_cua_bai(a.id) student_id) h) x), '[]'::jsonb)) end;
$$;

-- ───────────── Điểm từng phần ─────────────
-- [{ code, diem, tong, ai }]. Nghe, Đọc: máy chấm. Viết: điểm giám khảo sửa, không có thì điểm AI. Nói: po_cham, không có thì trung bình AI nhận xét
-- (bản ghi mới nhất của mỗi câu, thang 10). TCF: phiếu /20. Phần chưa có điểm thì KHÔNG có mặt: không bịa số 0.
create or replace function public._diem_viet(p_attempt uuid) returns table (diem numeric, tong numeric, ai boolean)
language sql stable security definer set search_path = public as $$
  select sum(d), sum(t), bool_and(k) from (
    select coalesce(n.score, (g.ket_qua ->> 'tong')::numeric) d, case when n.score is not null then n.max_score else (g.ket_qua ->> 'tong_toi_da')::numeric end t, n.score is null k
    from public.answers n join public.questions q on q.id = n.question_id and q.type = 'open'
    left join lateral (select ket_qua from public.pe_ai_goi_y g where g.answer_id = n.id and g.ket_qua ? 'tong' order by g.created_at desc limit 1) g on true
    where n.attempt_id = p_attempt) x where d is not null and t > 0 having count(*) > 0;
$$;
create or replace function public._diem_phan(p_bai uuid, p_hs uuid) returns jsonb
language sql stable security definer set search_path = public as $$
  with a as (select * from public.teacher_assignments where id = p_bai),
  l as (select t.*, coalesce(t.code, public._ky_nang_bai(x.skills)) ky from public._luot_bai_giao(p_bai, p_hs) t join public.exercises x on x.id = t.exercise_id),
  d as (
    select l.ky, l.score::numeric diem, l.max::numeric tong, false ai from l where l.max > 0 and l.ky not in ('PE', 'PO')
    union all select l.ky, v.diem, v.tong, v.ai from l cross join lateral public._diem_viet(l.attempt_id) v where l.ky = 'PE'
    union all select l.ky, c.diem, 25, true from l join public.po_cham c on c.attempt_id = l.attempt_id where c.diem is not null
    union all select l.ky, c.diem, 20, true from l join public.tcf_cham c on c.attempt_id = l.attempt_id where c.diem is not null
    union all select 'PO', avg(n.d), 10, true from (
        select distinct on (regexp_replace(n.duong_dan, '-[^-/]*$', '')) (n.ket_qua ->> 'diem')::numeric d from a join public.po_ai_nhan_xet n on n.user_id = p_hs and n.created_at >= a.created_at
        where a.loai = 'bai' and jsonb_typeof(n.ket_qua -> 'diem') = 'number' and public._ghi_am_cua_bai(p_bai, n.duong_dan, n.created_at)
        order by regexp_replace(n.duong_dan, '-[^-/]*$', ''), n.created_at desc) n having count(*) > 0)
  select coalesce(jsonb_agg(jsonb_build_object('code', ky, 'diem', round(diem, 1), 'tong', tong, 'ai', ai) order by array_position(array['CO', 'MS', 'CE', 'PE', 'PO'], ky)), '[]'::jsonb)
  from (select ky, sum(diem) diem, sum(tong) tong, bool_or(ai) ai from d group by ky) x;
$$;
-- Trung bình phần trăm bốn kỹ năng trong 90 ngày, mọi bài đã nộp. Kỹ năng chưa có điểm thì vắng mặt.
create or replace function public._tb_ky_nang(p_hs uuid) returns jsonb
language sql stable security definer set search_path = public as $$
  with t as (
    select t.id, t.score, t.max, coalesce((select min(s.code) from public.exam_sections s where s.exam_id = t.exam_id and s.exercise_id = t.exercise_id), public._ky_nang_bai(x.skills)) ky
    from public.attempts t join public.exercises x on x.id = t.exercise_id
    where t.user_id = p_hs and t.finished_at > now() - interval '90 days'),
  d as (
    select ky, 100.0 * score / max p from t where ky in ('CO', 'CE') and max > 0
    union all select ky, 100.0 * v.diem / v.tong from t cross join lateral public._diem_viet(t.id) v where ky = 'PE'
    union all select c.ky, 100.0 * c.diem / c.tong from (select 'PO' ky, diem, 25 tong, cap_nhat luc from public.po_cham where user_id = p_hs
              union all select code, diem, 20, tao_luc from public.tcf_cham where user_id = p_hs
              union all select 'PO', (ket_qua ->> 'diem')::numeric, 10, created_at from public.po_ai_nhan_xet where user_id = p_hs and jsonb_typeof(ket_qua -> 'diem') = 'number') c
        where c.diem is not null and c.luc > now() - interval '90 days')
  select coalesce(jsonb_object_agg(ky, v), '{}'::jsonb) from (select ky, round(avg(p))::int v from d where ky in ('CO', 'CE', 'PE', 'PO') group by ky) x;
$$;
-- Lần học gần nhất, tính mọi loại hoạt động.
create or replace function public._hoc_cuoi(p_hs uuid) returns timestamptz
language sql stable security definer set search_path = public as $$
  select greatest((select max(finished_at) from public.attempts where user_id = p_hs), (select max(luc) from public.luyen_tap_luot where user_id = p_hs),
                  (select max(cap_nhat) from public.bai_hoc_ket_qua where user_id = p_hs), (select max(created_at) from public.xp_so_cai where user_id = p_hs and delta > 0));
$$;
-- Bài có phần viết tự do hoặc nói: những bài đáng để thầy cô xem tận mắt.
create or replace function public._bai_viet_noi(a public.teacher_assignments) returns boolean
language sql stable security definer set search_path = public as $$
  select case a.loai when 'bai' then exists (select 1 from public.exercises x where x.id = a.exercise_id and public._ky_nang_bai(x.skills) in ('PE', 'PO'))
    when 'de' then exists (select 1 from public.exam_sections s where s.exam_id = a.exam_id and s.code in ('PE', 'PO') and (a.ky_nang is null or a.ky_nang = s.code)) else false end;
$$;
-- Mọi cặp bài giao × học viên của một giáo viên, kèm trạng thái.
create or replace function public._o_cua_gv(p_gv uuid, p_tu timestamptz) returns table (bai uuid, hs uuid, tt jsonb)
language sql stable security definer set search_path = public as $$
  select a.id, h, public._tt_bai_giao(a.id, h) from public.teacher_assignments a cross join lateral public._hs_cua_bai(a.id) h
  where a.teacher_id = p_gv and a.created_at >= p_tu;
$$;

-- ───────────── Tổng quan ─────────────
create or replace function public.gv_tong_quan() returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare u uuid := auth.uid(); kq jsonb;
begin
  if not public._la_gv() then return jsonb_build_object('ok', false, 'ma', 'KHONG_CO_QUYEN'); end if;
  with o as materialized (select x.*, a.title, a.due_at, a.loai, a.is_active, public._bai_viet_noi(a) vn, r.assignment_id is not null da_xem
      from public._o_cua_gv(u, now() - interval '90 days') x join public.teacher_assignments a on a.id = x.bai
      left join public.assignment_reviews r on r.assignment_id = x.bai and r.student_id = x.hs),
  hs as materialized (select m.student_id id, min(m.joined_at) vao, string_agg(distinct c.name, ', ') lop, public._hoc_cuoi(m.student_id) cuoi
      from public.class_members m join public.teacher_classes c on c.id = m.class_id where c.teacher_id = u and c.is_active and m.status = 'active' group by m.student_id),
  nhac as (
    select hs, 'tre' loai, 0 thu, bai, title, due_at luc from o where is_active and not (tt ->> 'xong')::boolean and due_at <= now() and due_at > now() - interval '14 days'
    union all select hs, 'sap_han', 1, bai, title, due_at from o where is_active and not (tt ->> 'xong')::boolean and due_at > now() and due_at <= now() + interval '48 hours'
    union all select id, 'nghi', 2, null, null, coalesce(cuoi, vao) from hs where coalesce(cuoi, vao) < now() - interval '4 days')
  select jsonb_build_object('ok', true,
    'so_lop', (select count(*) from public.teacher_classes where teacher_id = u and is_active),
    'so_hs', (select count(*) from hs), 'hoat_dong_tuan', (select count(*) from hs where cuoi >= public._dau_tuan_vn()),
    'bai_mo', (select count(*) from public.teacher_assignments where teacher_id = u and is_active and due_at > now()),
    'dung_han', (select case when count(*) > 0 then round(100.0 * count(*) filter (where (tt ->> 'xong')::boolean and not (tt ->> 'muon')::boolean) / count(*))::int end from o where due_at <= now() or (tt ->> 'xong')::boolean),
    'cho_xem', (select count(*) from o where vn and not da_xem and (tt ->> 'luc') is not null),
    'nop_gan', coalesce((select jsonb_agg(jsonb_build_object('bai', x.bai, 'title', x.title, 'loai', x.loai, 'viet_noi', x.vn, 'da_xem', x.da_xem, 'tt', x.tt, 'phan', public._diem_phan(x.bai, x.hs),
          'hs', x.hs, 'ten', public._ten_hs(p), 'avatar', p.avatar, 'khung', p.khung_deo) order by x.tt ->> 'luc' desc)
        from (select * from o where (tt ->> 'luc') is not null order by (tt ->> 'luc')::timestamptz desc limit 8) x join public.profiles p on p.id = x.hs), '[]'::jsonb),
    'nhac', coalesce((select jsonb_agg(jsonb_build_object('hs', n.hs, 'ten', public._ten_hs(p), 'username', p.username, 'avatar', p.avatar, 'khung', p.khung_deo, 'ly_do', n.ld) order by n.thu, n.luc)
        from (select hs, min(thu) thu, min(luc) luc, jsonb_agg(jsonb_build_object('loai', loai, 'bai', bai, 'title', title, 'luc', luc) order by thu, luc) ld from nhac group by hs order by 2, 3 limit 12) n
        join public.profiles p on p.id = n.hs), '[]'::jsonb),
    'dai_su', case when public.la_doi_tac() then (select jsonb_build_object('code', t.promo_code, 'thang', (select coalesce(sum(amount), 0)::int from public.teacher_commissions c where c.teacher_id = u and c.status = 'ghi'
          and c.created_at >= date_trunc('month', now() at time zone 'Asia/Ho_Chi_Minh') at time zone 'Asia/Ho_Chi_Minh')) || public._so_du_gv(u) from public.teacher_partner_profiles t where t.user_id = u) end) into kq;
  return kq;
end $$;

-- ───────────── Lớp ─────────────
-- `tien_do`: phần trăm lượt đã nộp trên mọi bài giao cho lớp trong 90 ngày; lớp chưa có bài thì null.
create or replace function public.gv_ds_lop() returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare u uuid := auth.uid(); kq jsonb;
begin
  if not public._la_gv() then return jsonb_build_object('ok', false, 'ma', 'KHONG_CO_QUYEN'); end if;
  with o as materialized (select * from public._o_cua_gv(u, now() - interval '90 days'))
  select jsonb_build_object('ok', true, 'ds', coalesce(jsonb_agg(to_jsonb(c) - 'teacher_id' || jsonb_build_object(
      'so_hs', (select count(*) from public.class_members m where m.class_id = c.id and m.status = 'active'),
      'cho', (select count(*) from public.class_members m where m.class_id = c.id and m.status = 'invited'),
      'bai_mo', (select count(*) from public.assignment_classes ac join public.teacher_assignments a on a.id = ac.assignment_id where ac.class_id = c.id and a.is_active and a.due_at > now()),
      'tien_do', (select case when count(*) > 0 then round(100.0 * count(*) filter (where (o.tt ->> 'xong')::boolean) / count(*))::int end
          from o join public.assignment_classes ac on ac.assignment_id = o.bai and ac.class_id = c.id
          join public.class_members m on m.class_id = c.id and m.student_id = o.hs and m.status = 'active')) order by c.is_active desc, c.created_at desc), '[]'::jsonb)) into kq
  from public.teacher_classes c where c.teacher_id = u;
  return kq;
end $$;
-- Người được mời mà chưa đồng ý thì giáo viên chỉ thấy @username chính mình đã gõ, không thêm gì khác.
create or replace function public.gv_hs_lop(p_lop uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
declare kq jsonb;
begin
  if not public._lop_cua_gv(p_lop) then return jsonb_build_object('ok', false, 'ma', 'KHONG_THAY_LOP'); end if;
  with b as (select a.id, a.rieng from public.teacher_assignments a join public.assignment_classes ac on ac.assignment_id = a.id where ac.class_id = p_lop and a.created_at > now() - interval '180 days')
  select coalesce(jsonb_agg(case when m.status = 'invited' then jsonb_build_object('id', p.id, 'status', m.status, 'username', p.username)
      else jsonb_build_object('id', p.id, 'status', m.status, 'ten', public._ten_hs(p), 'username', p.username, 'avatar', p.avatar, 'khung', p.khung_deo, 'level', p.level, 'goal', p.goal,
        'joined_at', m.joined_at, 'hoat_dong_cuoi', public._hoc_cuoi(p.id), 'vip', public.la_vip(p.id), 'chuoi', (public._chuoi_tinh(p.id, false) ->> 'chuoi')::int,
        'xp_tuan', public._xp_da_nhan(p.id, public._dau_tuan_vn()), 'tb', public._tb_ky_nang(p.id),
        'duoc_giao', (select count(*) from b where public._dung_hs(b.id, b.rieng, p.id)),
        'da_nop', (select count(*) from b where public._dung_hs(b.id, b.rieng, p.id) and (public._tt_bai_giao(b.id, p.id) ->> 'xong')::boolean)) end order by m.status, m.joined_at), '[]'::jsonb) into kq
  from public.class_members m join public.profiles p on p.id = m.student_id where m.class_id = p_lop and m.status in ('active', 'invited');
  return jsonb_build_object('ok', true, 'ds', kq);
end $$;

-- ───────────── Sổ điểm ─────────────
-- Một lớp: 40 bài gần nhất × học viên đang ở lớp. Ô vắng mặt nghĩa là bài không giao cho học viên đó.
create or replace function public.gv_so_diem(p_lop uuid) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare kq jsonb;
begin
  if not public._lop_cua_gv(p_lop) then return jsonb_build_object('ok', false, 'ma', 'KHONG_THAY_LOP'); end if;
  with b as (select a.* from public.teacher_assignments a join public.assignment_classes ac on ac.assignment_id = a.id where ac.class_id = p_lop order by a.created_at desc limit 40),
  h as (select p.* from public.class_members m join public.profiles p on p.id = m.student_id where m.class_id = p_lop and m.status = 'active')
  select jsonb_build_object('ok', true,
    'bai', coalesce((select jsonb_agg(jsonb_build_object('id', b.id, 'title', b.title, 'loai', b.loai, 'ky_nang', b.ky_nang, 'due_at', b.due_at, 'is_active', b.is_active, 'mode', b.recommended_mode, 'viet_noi', public._bai_viet_noi(t)) order by b.created_at desc)
        from b join public.teacher_assignments t on t.id = b.id), '[]'::jsonb),
    'hs', coalesce((select jsonb_agg(jsonb_build_object('id', h.id, 'ten', coalesce(nullif(h.display_name, ''), case when position('@' in h.name) = 0 then nullif(h.name, '') end, '@' || h.username, 'Học viên'),
        'username', h.username, 'avatar', h.avatar, 'khung', h.khung_deo) order by coalesce(nullif(h.display_name, ''), h.name)) from h), '[]'::jsonb),
    'o', coalesce((select jsonb_agg(jsonb_build_object('bai', b.id, 'hs', h.id, 'tt', public._tt_bai_giao(b.id, h.id), 'phan', public._diem_phan(b.id, h.id), 'giam_sat', public._giam_sat_bai(b.id, h.id),
        'nhan_xet', case when r.assignment_id is not null then jsonb_build_object('teacher_feedback', r.teacher_feedback, 'teacher_override_score', r.teacher_override_score, 'teacher_override_max', r.teacher_override_max) end))
        from b cross join h left join public.assignment_reviews r on r.assignment_id = b.id and r.student_id = h.id where public._dung_hs(b.id, b.rieng, h.id)), '[]'::jsonb)) into kq;
  return kq;
end $$;

create or replace function public.gv_bai_lam(p_id uuid, p_hs uuid) returns jsonb
language sql stable security definer set search_path = public as $$
  select case when not public._bai_cua_gv(p_id) or not public._hs_nhan_bai(p_id, p_hs) then jsonb_build_object('ok', false, 'ma', 'KHONG_CO_QUYEN')
  else jsonb_build_object('ok', true, 'tt', public._tt_bai_giao(p_id, p_hs), 'diem_phan', public._diem_phan(p_id, p_hs), 'giam_sat', public._giam_sat_bai(p_id, p_hs),
    'bai', (select jsonb_build_object('id', a.id, 'title', a.title, 'loai', a.loai, 'ky_nang', a.ky_nang, 'due_at', a.due_at, 'mode', a.recommended_mode) from public.teacher_assignments a where a.id = p_id),
    'hs', (select jsonb_build_object('id', p.id, 'ten', public._ten_hs(p), 'username', p.username, 'avatar', p.avatar, 'khung', p.khung_deo) from public.profiles p where p.id = p_hs),
    'phan', coalesce((select jsonb_agg(jsonb_build_object('attempt_id', l.attempt_id, 'code', l.code, 'exercise_id', l.exercise_id, 'title', x.title, 'level', x.level, 'finished_at', l.finished_at, 'score', l.score, 'max', l.max,
        'po', (select jsonb_build_object('cap', c.cap, 'diem', c.diem, 'ai', c.ai_goi_y) from public.po_cham c where c.attempt_id = l.attempt_id),
        'tcf', (select jsonb_build_object('diem', c.diem, 'cap', c.cap, 'nclc', c.nclc, 'ai', c.ket_qua) from public.tcf_cham c where c.attempt_id = l.attempt_id),
        'cau', coalesce((select jsonb_agg(jsonb_build_object('id', q.id, 'type', q.type, 'de', q.prompt, 'raw', n.raw, 'dung', n.correct, 'diem', n.score, 'toi_da', n.max_score, 'tu_cham', n.self_score,
              'ai', case when q.type = 'open' then (select g.ket_qua from public.pe_ai_goi_y g where g.answer_id = n.id order by g.created_at desc limit 1) end) order by q.ord, q.id)
            from public.answers n join public.questions q on q.id = n.question_id where n.attempt_id = l.attempt_id), '[]'::jsonb)) order by l.finished_at)
      from public._luot_bai_giao(p_id, p_hs) l join public.exercises x on x.id = l.exercise_id), '[]'::jsonb),
    'ghi_am', coalesce((select jsonb_agg(jsonb_build_object('path', o.name, 'luc', o.created_at,
          'ai', (select jsonb_build_object('chep_loi', n.chep_loi, 'ket_qua', n.ket_qua) from public.po_ai_nhan_xet n where n.duong_dan = o.name order by n.created_at desc limit 1)) order by o.created_at)
      from storage.objects o where o.bucket_id = 'bai-noi' and split_part(o.name, '/', 1) = p_hs::text and public._ghi_am_cua_bai(p_id, o.name, o.created_at)), '[]'::jsonb),
    -- Đối thoại với giám khảo AI: phòng thi ghi khoá « thi~<lượt>~<phần> », bài luyện tập ghi thẳng mã bài.
    'doi_thoai', coalesce((select jsonb_agg(jsonb_build_object('id', g.id, 'kieu', g.kieu, 'cap', g.cap, 'luc', g.created_at, 'attempt_id', l.attempt_id, 'ket_qua', g.ket_qua,
          'luot', (select coalesce(jsonb_agg(jsonb_build_object('ai', x ->> 'ai', 'chu', x ->> 'chu') order by n), '[]'::jsonb) from jsonb_array_elements(g.luot) with ordinality y(x, n) where coalesce(x ->> 'chu', '') <> '')) order by g.created_at, g.exercise_id)
        from public.giam_khao_phien g join public.teacher_assignments a on a.id = p_id and g.created_at >= a.created_at
        left join public._luot_bai_giao(p_id, p_hs) l on starts_with(g.exercise_id, 'thi~' || l.attempt_id::text || '~')
        where g.user_id = p_hs and (l.attempt_id is not null or (a.loai = 'bai' and g.exercise_id = a.exercise_id))), '[]'::jsonb),
    'nhan_xet', (select to_jsonb(r) - 'assignment_id' - 'student_id' from public.assignment_reviews r where r.assignment_id = p_id and r.student_id = p_hs)) end;
$$;

-- ───────────── Đại sứ ─────────────
create or replace function public.gv_dai_su() returns jsonb
language sql stable security definer set search_path = public as $$
  select case when not public.la_doi_tac() then jsonb_build_object('ok', false, 'ma', 'KHONG_CO_QUYEN') else
    (select jsonb_build_object('ok', true, 'ten', t.ten_hien_thi, 'code', t.promo_code, 'commission_percent', t.commission_percent, 'duoc_dat_ma', t.ma_tu_dat_luc is null,
        'so_hs_dung_ma', (select count(distinct d.user_id) from public.vip_don d where d.code = t.promo_code and d.trang_thai = 'da_tra'),
        'tong_thu', (select coalesce(sum(amount), 0)::int from public.teacher_commissions where teacher_id = t.user_id and status = 'ghi'),
        'uu_dai', (select jsonb_build_object('discount_percent', discount_percent, 'bonus_days', bonus_days) from public.promo_codes where code = t.promo_code),
        'bank', jsonb_build_object('bank_name', t.bank_name, 'bank_account', t.bank_account, 'bank_holder', t.bank_holder),
        'rut_toi_thieu', 200000, 'gia_qua', jsonb_build_object('VIP_7D', public._gia_qua('VIP_7D'), 'VIP_30D', public._gia_qua('VIP_30D')),
        'hoa_hong', coalesce((select jsonb_agg(to_jsonb(x)) from (select goi, nguon, so_tien, percent, amount, status, available_at, created_at from public.teacher_commissions where teacher_id = t.user_id order by created_at desc limit 100) x), '[]'::jsonb),
        'chi', coalesce((select jsonb_agg(to_jsonb(x)) from (select kieu, amount, status, ghi_chu, created_at, xong_luc from public.teacher_payouts where teacher_id = t.user_id order by created_at desc limit 100) x), '[]'::jsonb),
        'qua', coalesce((select jsonb_agg(to_jsonb(x)) from (select code, goi, used_at, created_at from public.vip_qua where teacher_id = t.user_id order by created_at desc limit 100) x), '[]'::jsonb))
        || public._so_du_gv(t.user_id)
     from public.teacher_partner_profiles t where t.user_id = (select auth.uid())) end;
$$;
-- Đổi mã đúng MỘT lần. Đơn VIP cũ trỏ tới mã bằng khoá ngoại on update cascade nên không mất dấu; hoa hồng đã ghi giữ mã lúc đó.
create or replace function public.gv_dat_ma_dai_su(p_code text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare u uuid := auth.uid(); v_ma text := upper(btrim(coalesce(p_code, ''))); t public.teacher_partner_profiles;
begin
  if not public.la_doi_tac() then return jsonb_build_object('ok', false, 'ma', 'KHONG_CO_QUYEN'); end if;
  if v_ma !~ '^[A-Z0-9]{3,20}$' or v_ma like 'QUA%' then return jsonb_build_object('ok', false, 'ma', 'MA_SAI_DANG'); end if;
  select * into t from public.teacher_partner_profiles where user_id = u for update;
  if t.ma_tu_dat_luc is not null then return jsonb_build_object('ok', false, 'ma', 'DA_DAT_MA'); end if;
  if exists (select 1 from public.promo_codes where code = v_ma and teacher_id is distinct from u) then return jsonb_build_object('ok', false, 'ma', 'MA_TRUNG'); end if;
  begin
    update public.promo_codes set code = v_ma where teacher_id = u;
    if not found then return jsonb_build_object('ok', false, 'ma', 'KHONG_CO_QUYEN'); end if;
    update public.teacher_partner_profiles set promo_code = v_ma, ma_tu_dat_luc = now() where user_id = u;
  exception when unique_violation then return jsonb_build_object('ok', false, 'ma', 'MA_TRUNG'); end;
  return jsonb_build_object('ok', true, 'code', v_ma);
end $$;

-- Quyền hàm: như 331, hàm gạch dưới không ai gọi thẳng, trừ hàm mà policy cần.
do $$ declare f record; begin
  for f in select oid::regprocedure as s, proname as n from pg_proc where pronamespace = 'public'::regnamespace and proname in (
    '_dung_hs', '_hs_nhan_bai', '_hs_cua_bai', '_bai_giao_con_han', '_gv_nghe_duoc', '_can_giam_sat', '_giam_sat_bai', '_diem_viet', '_diem_phan', '_tb_ky_nang', '_hoc_cuoi', '_bai_viet_noi', '_o_cua_gv',
    'bat_dau_thi', 'gv_giao_bai', 'gv_ds_bai_giao', 'gv_tong_quan', 'gv_ds_lop', 'gv_hs_lop', 'gv_so_diem', 'gv_bai_lam', 'gv_dai_su', 'gv_dat_ma_dai_su') loop
    execute format('revoke all on function %s from public, anon, authenticated', f.s);
    execute format('grant execute on function %s to service_role', f.s);
    if f.n !~ '^_' or f.n = '_gv_nghe_duoc' then execute format('grant execute on function %s to authenticated', f.s); end if;
  end loop;
end $$;
