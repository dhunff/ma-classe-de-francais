-- 331 (26/12, Kênh 3, Prompt 1/4): lớp của giáo viên, mã lớp 6 ký tự, giao bài có hạn, xem bài làm và nhận xét.
--
-- NGUYÊN TẮC: giáo viên chỉ thấy học sinh ĐÃ TỰ VÀO LỚP (nhập mã, bấm link, hoặc đồng ý lời mời). Thêm bằng @username chỉ
-- là GỬI LỜI MỜI: chưa đồng ý thì giáo viên chưa thấy gì. Rời lớp là hết thấy ngay.
-- Bài làm chi tiết (bài viết, bản ghi, nhận xét AI) chỉ mở với bài giáo viên đó ĐÃ GIAO và làm từ lúc giao.
-- Không bảng nào có policy ghi: mọi đường ghi là hàm dưới đây, và hàm nào cũng trả biên nhận.

create table public.teacher_classes (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null references public.profiles(id) on delete cascade,
  name text not null check (char_length(btrim(name)) between 1 and 80),
  target_exam text check (target_exam in ('DELF A1', 'DELF A2', 'DELF B1', 'DELF B2', 'DALF C1', 'TCF Canada', 'TCF tout public')),
  description text not null default '' check (char_length(description) <= 500),
  join_code text not null unique check (join_code ~ '^[A-Z0-9]{6}$'),
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);
create index teacher_classes_gv on public.teacher_classes (teacher_id);

create table public.class_members (
  id uuid primary key default gen_random_uuid(),
  class_id uuid not null references public.teacher_classes(id) on delete cascade,
  student_id uuid not null references public.profiles(id) on delete cascade,
  status text not null check (status in ('invited', 'active', 'left', 'removed')),
  nguon text not null default 'ma' check (nguon in ('ma', 'moi')),
  joined_at timestamptz,
  created_at timestamptz not null default now(),
  unique (class_id, student_id)
);
create index class_members_hs on public.class_members (student_id, status);

-- Mã gõ sai: đếm để chặn dò mã (20 lần mỗi giờ).
create table public.lop_thu_ma (user_id uuid not null references public.profiles(id) on delete cascade, luc timestamptz not null default now());
create index lop_thu_ma_i on public.lop_thu_ma (user_id, luc);

create table public.teacher_assignments (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null references public.profiles(id) on delete cascade,
  loai text not null check (loai in ('bai', 'ngu_phap', 'de')),
  exercise_id text references public.exercises(id) on delete cascade,
  ma_bai text check (ma_bai ~ '^[A-Za-z0-9_-]{1,60}$'),
  exam_id uuid references public.exams(id) on delete cascade,
  ky_nang text check (ky_nang in ('CO', 'CE', 'PE', 'PO', 'MS')),
  title text not null check (char_length(btrim(title)) between 1 and 160),
  teacher_note text not null default '' check (char_length(teacher_note) <= 1000),
  due_at timestamptz not null,
  recommended_mode text not null default 'tieu_chuan' check (recommended_mode in ('tieu_chuan', 'giam_sat')),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  check ((loai = 'bai' and exercise_id is not null and ma_bai is null and exam_id is null and ky_nang is null)
      or (loai = 'ngu_phap' and ma_bai is not null and exercise_id is null and exam_id is null and ky_nang is null)
      or (loai = 'de' and exam_id is not null and exercise_id is null and ma_bai is null))
);
create index teacher_assignments_gv on public.teacher_assignments (teacher_id, created_at desc);
create table public.assignment_classes (
  assignment_id uuid not null references public.teacher_assignments(id) on delete cascade,
  class_id uuid not null references public.teacher_classes(id) on delete cascade,
  primary key (assignment_id, class_id)
);
create index assignment_classes_lop on public.assignment_classes (class_id);
create table public.assignment_reviews (
  assignment_id uuid not null references public.teacher_assignments(id) on delete cascade,
  student_id uuid not null references public.profiles(id) on delete cascade,
  teacher_feedback text not null default '' check (char_length(teacher_feedback) <= 4000),
  teacher_override_score numeric,
  teacher_override_max numeric,
  reviewed_at timestamptz not null default now(),
  primary key (assignment_id, student_id),
  check ((teacher_override_score is null and teacher_override_max is null)
      or (teacher_override_max > 0 and teacher_override_max <= 1000 and teacher_override_score between 0 and teacher_override_max))
);

-- Giáo viên đang được dùng cổng: đối tác đang hợp tác, hoặc quản trị (để kiểm thử).
create or replace function public._la_gv() returns boolean
language sql stable security definer set search_path = public as $$ select public.is_teacher() or public.la_doi_tac(); $$;
create or replace function public._gv_con_day(p_gv uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select public._la_doi_tac(p_gv) or exists (select 1 from public.profiles where id = p_gv and role in ('admin', 'prof'));
$$;
create or replace function public._lop_cua_gv(p_lop uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select public._la_gv() and exists (select 1 from public.teacher_classes where id = p_lop and teacher_id = (select auth.uid()));
$$;
create or replace function public._bai_cua_gv(p_bai uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select public._la_gv() and exists (select 1 from public.teacher_assignments where id = p_bai and teacher_id = (select auth.uid()));
$$;
-- Học sinh này có nhận bài này qua một lớp mình ĐANG ở không.
create or replace function public._hs_nhan_bai(p_bai uuid, p_hs uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.assignment_classes ac join public.class_members m on m.class_id = ac.class_id
                 where ac.assignment_id = p_bai and m.student_id = p_hs and m.status = 'active');
$$;

do $$ declare t text; begin
  foreach t in array array['teacher_classes', 'class_members', 'lop_thu_ma', 'teacher_assignments', 'assignment_classes', 'assignment_reviews'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
    if t <> 'lop_thu_ma' then execute format('grant select on public.%I to authenticated', t); end if;
  end loop;
end $$;
create policy tc_doc on public.teacher_classes for select to authenticated using (public.is_teacher() or public._lop_cua_gv(id));
create policy cm_doc on public.class_members for select to authenticated
  using (student_id = (select auth.uid()) or public.is_teacher() or public._lop_cua_gv(class_id));
create policy ta_doc on public.teacher_assignments for select to authenticated using (public.is_teacher() or public._bai_cua_gv(id));
create policy ac_doc on public.assignment_classes for select to authenticated using (public.is_teacher() or public._bai_cua_gv(assignment_id));
create policy ar_doc on public.assignment_reviews for select to authenticated
  using (student_id = (select auth.uid()) or public.is_teacher() or public._bai_cua_gv(assignment_id));

-- ───────────── Mở khoá theo bài được giao CÒN HẠN ─────────────
create or replace function public._bai_giao_con_han(p_hs uuid) returns setof public.teacher_assignments
language sql stable security definer set search_path = public as $$
  select a.* from public.teacher_assignments a
  where a.is_active and a.due_at > now() and public._gv_con_day(a.teacher_id)
    and exists (select 1 from public.assignment_classes ac join public.class_members m on m.class_id = ac.class_id
                join public.teacher_classes c on c.id = ac.class_id
                where ac.assignment_id = a.id and m.student_id = p_hs and m.status = 'active' and c.is_active);
$$;
-- p_ky null = thi cả đề: chỉ mở khi được giao cả đề. Giao cả đề thì mở luôn từng phần.
create or replace function public._de_giao_mo(p_hs uuid, p_de uuid, p_ky text) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public._bai_giao_con_han(p_hs) a where a.loai = 'de' and a.exam_id = p_de and (a.ky_nang is null or a.ky_nang = p_ky));
$$;

create or replace function public.can_open_exercise(ex_id text) returns boolean
language sql stable security definer set search_path = public as $$
  select
    not exists (select 1 from public.exercises e where e.id = ex_id and (e.meta ->> 'isPremium')::boolean is true)
    or public.is_teacher()
    or public.la_vip((select auth.uid()))
    or exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.has_premium_access)
    or exists (select 1 from public.exercise_access a join public.profiles p on p.name = a.student
                where a.exercise_id = ex_id and p.id = (select auth.uid()))
    or exists (select 1 from public._bai_giao_con_han((select auth.uid())) g where g.loai = 'bai' and g.exercise_id = ex_id);
$$;

-- Lượt thi cả đề do giáo viên giao: một lượt mỗi đề không trừ vào 2 lượt tuần; thi lại đề đó thì tính như thường.
alter table public.luot_thi add column duoc_giao boolean not null default false;
create or replace function public._luot_thi_tuan(p_user uuid)
 RETURNS integer
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  select count(*)::int from public.luot_thi l
  where l.user_id = p_user and l.ky_nang is null and not l.bang_ve and not l.duoc_giao and l.nhip_cuoi is not null and l.bat_dau >= public._dau_tuan_vn()
    and public._luot_thi_tinh(l);
$function$;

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

create or replace function public.exam_start(p_exercise_id text, p_exam_id uuid DEFAULT NULL::uuid, p_mode text DEFAULT 'exam'::text)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare me uuid := (select auth.uid()); cu uuid; moc timestamptz;
begin
  if me is null then raise exception 'chưa đăng nhập' using errcode = '28000'; end if;
  if p_exam_id is not null and exists (select 1 from public.exams where id = p_exam_id and chi_vip)
     and not public.is_teacher() and not public.la_vip(me)
     and not public._de_giao_mo(me, p_exam_id, (select s.code from public.exam_sections s where s.exam_id = p_exam_id and s.exercise_id = p_exercise_id limit 1)) then
    raise exception 'CAN_VIP' using errcode = '42501';
  end if;
  if p_mode = 'exam' then
    select bat_dau into moc from public.luot_thi where user_id = me and trang_thai = 'dang_lam' order by bat_dau desc limit 1;
  end if;
  select id into cu from public.attempts
   where user_id = me and exercise_id = p_exercise_id and mode = p_mode
     and exam_id is not distinct from p_exam_id and finished_at is null
     and (moc is null or started_at >= moc)
   order by started_at desc limit 1;
  if cu is not null then return cu; end if;
  insert into public.attempts (user_id, exercise_id, mode, exam_id) values (me, p_exercise_id, p_mode, p_exam_id) returning id into cu;
  return cu;
end $function$;

-- ───────────── Lớp ─────────────
create or replace function public._ma_lop_moi() returns text
language plpgsql volatile security definer set search_path = public, extensions as $$
declare bang text := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; b bytea; v text;
begin
  loop
    b := gen_random_bytes(6); v := '';
    for i in 0..5 loop v := v || substr(bang, 1 + get_byte(b, i) % 31, 1); end loop;
    exit when not exists (select 1 from public.teacher_classes where join_code = v);
  end loop;
  return v;
end $$;

create or replace function public._ten_nguoi(p_user uuid) returns text
language sql stable security definer set search_path = public as $$
  select coalesce((select ten_hien_thi from public.teacher_partner_profiles where user_id = p_user),
                  (select coalesce(nullif(display_name, ''), name) from public.profiles where id = p_user));
$$;
-- Tên học sinh hiện với giáo viên: không bao giờ lùi về email.
create or replace function public._ten_hs(p public.profiles) returns text
language sql stable set search_path = public as $$
  select coalesce(nullif(p.display_name, ''), case when position('@' in p.name) > 0 then null else nullif(p.name, '') end, '@' || p.username, 'Học viên');
$$;

-- p_id null = tạo mới. p_ma null = máy tự sinh mã.
create or replace function public.gv_luu_lop(p_id uuid, p_name text, p_target_exam text default null, p_description text default '', p_ma text default null, p_is_active boolean default true)
returns jsonb language plpgsql security definer set search_path = public as $$
declare u uuid := auth.uid(); v_ma text := nullif(upper(btrim(coalesce(p_ma, ''))), ''); r public.teacher_classes;
begin
  if not public._la_gv() then return jsonb_build_object('ok', false, 'ma', 'KHONG_CO_QUYEN'); end if;
  if char_length(btrim(coalesce(p_name, ''))) not between 1 and 80 then return jsonb_build_object('ok', false, 'ma', 'TEN_LOP'); end if;
  if v_ma is not null and v_ma !~ '^[A-Z0-9]{6}$' then return jsonb_build_object('ok', false, 'ma', 'MA_SAI_DANG'); end if;
  begin
    if p_id is null then
      if (select count(*) from public.teacher_classes where teacher_id = u) >= 50 then return jsonb_build_object('ok', false, 'ma', 'QUA_NHIEU_LOP'); end if;
      insert into public.teacher_classes (teacher_id, name, target_exam, description, join_code)
        values (u, btrim(p_name), nullif(p_target_exam, ''), coalesce(btrim(p_description), ''), coalesce(v_ma, public._ma_lop_moi())) returning * into r;
    else
      update public.teacher_classes set name = btrim(p_name), target_exam = nullif(p_target_exam, ''), description = coalesce(btrim(p_description), ''),
        join_code = coalesce(v_ma, join_code), is_active = coalesce(p_is_active, true) where id = p_id and teacher_id = u returning * into r;
      if not found then return jsonb_build_object('ok', false, 'ma', 'KHONG_THAY_LOP'); end if;
    end if;
  exception when unique_violation then return jsonb_build_object('ok', false, 'ma', 'MA_TRUNG');
            when check_violation then return jsonb_build_object('ok', false, 'ma', 'SAI_DU_LIEU'); end;
  return jsonb_build_object('ok', true, 'lop', to_jsonb(r));
end $$;

create or replace function public.gv_doi_ma_lop(p_lop uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
declare v text;
begin
  if not public._lop_cua_gv(p_lop) then return jsonb_build_object('ok', false, 'ma', 'KHONG_THAY_LOP'); end if;
  update public.teacher_classes set join_code = public._ma_lop_moi() where id = p_lop returning join_code into v;
  return jsonb_build_object('ok', true, 'join_code', v);
end $$;

create or replace function public.gv_ds_lop() returns jsonb
language sql stable security definer set search_path = public as $$
  select case when not public._la_gv() then jsonb_build_object('ok', false, 'ma', 'KHONG_CO_QUYEN') else jsonb_build_object('ok', true, 'ds',
    coalesce((select jsonb_agg(to_jsonb(c) - 'teacher_id' || jsonb_build_object(
        'so_hs', (select count(*) from public.class_members m where m.class_id = c.id and m.status = 'active'),
        'cho', (select count(*) from public.class_members m where m.class_id = c.id and m.status = 'invited')) order by c.is_active desc, c.created_at desc)
      from public.teacher_classes c where c.teacher_id = (select auth.uid())), '[]'::jsonb)) end;
$$;

-- Người được mời mà chưa đồng ý thì giáo viên chỉ thấy @username chính mình đã gõ, không thêm gì khác.
create or replace function public.gv_hs_lop(p_lop uuid) returns jsonb
language sql stable security definer set search_path = public as $$
  select case when not public._lop_cua_gv(p_lop) then jsonb_build_object('ok', false, 'ma', 'KHONG_THAY_LOP') else jsonb_build_object('ok', true, 'ds',
    coalesce((select jsonb_agg(case when m.status = 'invited' then jsonb_build_object('id', p.id, 'status', m.status, 'username', p.username)
        else jsonb_build_object('id', p.id, 'status', m.status, 'ten', public._ten_hs(p), 'username', p.username, 'avatar', p.avatar, 'level', p.level, 'goal', p.goal,
          'joined_at', m.joined_at, 'hoat_dong_cuoi', (select max(t.finished_at) from public.attempts t where t.user_id = p.id)) end order by m.status, m.joined_at)
      from public.class_members m join public.profiles p on p.id = m.student_id
      where m.class_id = p_lop and m.status in ('active', 'invited')), '[]'::jsonb)) end;
$$;

create or replace function public.gv_moi_hs(p_lop uuid, p_username text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare v_hs uuid; v_st text; c public.teacher_classes; v_un text := lower(ltrim(btrim(coalesce(p_username, '')), '@'));
begin
  if not public._lop_cua_gv(p_lop) then return jsonb_build_object('ok', false, 'ma', 'KHONG_THAY_LOP'); end if;
  if (select count(*) from public.class_members m join public.teacher_classes x on x.id = m.class_id
      where x.teacher_id = auth.uid() and m.nguon = 'moi' and m.created_at > now() - interval '1 day') >= 100 then
    return jsonb_build_object('ok', false, 'ma', 'QUA_NHIEU_LOI_MOI');
  end if;
  select id into v_hs from public.profiles where username = v_un and role = 'eleve';
  if v_hs is null then return jsonb_build_object('ok', false, 'ma', 'KHONG_THAY_HS'); end if;
  select * into c from public.teacher_classes where id = p_lop;
  select status into v_st from public.class_members where class_id = p_lop and student_id = v_hs;
  if v_st in ('active', 'invited') then return jsonb_build_object('ok', true, 'status', v_st, 'trung', true); end if;
  -- Tự rời lớp thì không bị mời lại: chỉ tự vào lại bằng mã.
  if v_st = 'left' then return jsonb_build_object('ok', false, 'ma', 'HS_DA_ROI'); end if;
  insert into public.class_members (class_id, student_id, status, nguon) values (p_lop, v_hs, 'invited', 'moi')
    on conflict (class_id, student_id) do update set status = 'invited', nguon = 'moi', created_at = now();
  insert into public.notifications (user_id, message) values (v_hs, public._ten_nguoi(auth.uid()) || ' mời bạn vào lớp « ' || c.name || ' ». Mở « Bài tập được giao » để đồng ý hoặc từ chối.');
  return jsonb_build_object('ok', true, 'status', 'invited');
end $$;

create or replace function public.gv_xoa_hs(p_lop uuid, p_hs uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  if not public._lop_cua_gv(p_lop) then return jsonb_build_object('ok', false, 'ma', 'KHONG_THAY_LOP'); end if;
  update public.class_members set status = 'removed' where class_id = p_lop and student_id = p_hs and status in ('active', 'invited');
  return jsonb_build_object('ok', found);
end $$;

-- Mã đúng mới trả tên lớp; mã sai được đếm.
create or replace function public._tim_ma_lop(p_code text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare u uuid := auth.uid(); v text := upper(regexp_replace(coalesce(p_code, ''), '[^A-Za-z0-9]', '', 'g')); c public.teacher_classes;
begin
  if u is null then return jsonb_build_object('ok', false, 'ma', 'CHUA_DANG_NHAP'); end if;
  if (select count(*) from public.lop_thu_ma where user_id = u and luc > now() - interval '1 hour') >= 20 then return jsonb_build_object('ok', false, 'ma', 'THU_QUA_NHIEU'); end if;
  select * into c from public.teacher_classes where join_code = v and is_active;
  if c.id is null or not public._gv_con_day(c.teacher_id) then
    insert into public.lop_thu_ma (user_id) values (u);
    delete from public.lop_thu_ma where user_id = u and luc < now() - interval '1 day';
    return jsonb_build_object('ok', false, 'ma', 'MA_LOP_SAI');
  end if;
  if c.teacher_id = u then return jsonb_build_object('ok', false, 'ma', 'LOP_CUA_MINH'); end if;
  return jsonb_build_object('ok', true, 'class_id', c.id, 'name', c.name, 'target_exam', c.target_exam, 'teacher', public._ten_nguoi(c.teacher_id),
    'status', (select status from public.class_members where class_id = c.id and student_id = u));
end $$;
create or replace function public.xem_ma_lop(code text) returns jsonb
language sql security definer set search_path = public as $$ select public._tim_ma_lop($1); $$;

create or replace function public.join_class_by_code(code text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare u uuid := auth.uid(); k jsonb := public._tim_ma_lop($1);
begin
  if not (k ->> 'ok')::boolean then return k; end if;
  if not exists (select 1 from public.profiles where id = u and role = 'eleve') then return jsonb_build_object('ok', false, 'ma', 'CHI_HOC_SINH'); end if;
  if k ->> 'status' = 'removed' then return jsonb_build_object('ok', false, 'ma', 'DA_BI_MOI_RA'); end if;
  if k ->> 'status' = 'active' then return k || jsonb_build_object('trung', true); end if;
  insert into public.class_members (class_id, student_id, status, nguon, joined_at) values ((k ->> 'class_id')::uuid, u, 'active', 'ma', now())
    on conflict (class_id, student_id) do update set status = 'active', joined_at = now();
  return k || jsonb_build_object('status', 'active');
end $$;

create or replace function public.tra_loi_moi_lop(p_lop uuid, p_dong_y boolean) returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  update public.class_members set status = case when p_dong_y then 'active' else 'left' end, joined_at = case when p_dong_y then now() end
    where class_id = p_lop and student_id = auth.uid() and status = 'invited';
  return jsonb_build_object('ok', found);
end $$;
create or replace function public.roi_lop(p_lop uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  update public.class_members set status = 'left' where class_id = p_lop and student_id = auth.uid() and status = 'active';
  return jsonb_build_object('ok', found);
end $$;
create or replace function public.lop_cua_toi() returns jsonb
language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object('class_id', c.id, 'name', c.name, 'target_exam', c.target_exam, 'description', c.description,
      'teacher', public._ten_nguoi(c.teacher_id), 'status', m.status, 'joined_at', m.joined_at) order by m.status desc, m.joined_at desc), '[]'::jsonb)
  from public.class_members m join public.teacher_classes c on c.id = m.class_id
  where m.student_id = (select auth.uid()) and m.status in ('active', 'invited') and c.is_active and public._gv_con_day(c.teacher_id);
$$;

-- ───────────── Giao bài ─────────────
create or replace function public.gv_giao_bai(p_lops uuid[], p_loai text, p_ref text, p_title text, p_due_at timestamptz,
  p_ky_nang text default null, p_teacher_note text default '', p_recommended_mode text default 'tieu_chuan')
returns jsonb language plpgsql security definer set search_path = public as $$
declare u uuid := auth.uid(); v uuid; v_lops uuid[]; v_ky text := nullif(p_ky_nang, '');
begin
  if not public._la_gv() then return jsonb_build_object('ok', false, 'ma', 'KHONG_CO_QUYEN'); end if;
  select array_agg(id) into v_lops from public.teacher_classes where teacher_id = u and is_active and id = any(coalesce(p_lops, '{}'));
  if v_lops is null or cardinality(v_lops) <> (select count(distinct x) from unnest(p_lops) x) then return jsonb_build_object('ok', false, 'ma', 'KHONG_THAY_LOP'); end if;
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
    insert into public.teacher_assignments (teacher_id, loai, exercise_id, ma_bai, exam_id, ky_nang, title, teacher_note, due_at, recommended_mode)
      values (u, p_loai, case when p_loai = 'bai' then p_ref end, case when p_loai = 'ngu_phap' then p_ref end, case when p_loai = 'de' then p_ref::uuid end,
              case when p_loai = 'de' then v_ky end, btrim(p_title), coalesce(btrim(p_teacher_note), ''), p_due_at, coalesce(p_recommended_mode, 'tieu_chuan')) returning id into v;
  exception when check_violation or not_null_violation then return jsonb_build_object('ok', false, 'ma', 'SAI_DU_LIEU'); end;
  insert into public.assignment_classes select v, x from unnest(v_lops) x;
  insert into public.notifications (user_id, message)
    select distinct m.student_id, public._ten_nguoi(u) || ' vừa giao bài « ' || btrim(p_title) || ' », hạn ' || to_char(p_due_at at time zone 'Asia/Ho_Chi_Minh', 'HH24:MI DD/MM/YYYY') || '. Mở « Bài tập được giao » để làm.'
    from public.class_members m where m.class_id = any(v_lops) and m.status = 'active';
  return jsonb_build_object('ok', true, 'id', v, 'so_lop', cardinality(v_lops));
end $$;

create or replace function public.gv_sua_bai_giao(p_id uuid, p_title text, p_teacher_note text, p_due_at timestamptz, p_is_active boolean) returns jsonb
language plpgsql security definer set search_path = public as $$
declare a public.teacher_assignments;
begin
  if not public._bai_cua_gv(p_id) then return jsonb_build_object('ok', false, 'ma', 'KHONG_THAY_BAI'); end if;
  select * into a from public.teacher_assignments where id = p_id;
  if p_due_at is distinct from a.due_at and (p_due_at is null or p_due_at <= now() or p_due_at > now() + interval '90 days') then return jsonb_build_object('ok', false, 'ma', 'HAN_NOP'); end if;
  begin
    update public.teacher_assignments set title = btrim(p_title), teacher_note = coalesce(btrim(p_teacher_note), ''), due_at = p_due_at, is_active = coalesce(p_is_active, true)
      where id = p_id returning * into a;
  exception when check_violation or not_null_violation then return jsonb_build_object('ok', false, 'ma', 'SAI_DU_LIEU'); end;
  return jsonb_build_object('ok', true, 'bai', to_jsonb(a) - 'teacher_id');
end $$;

-- Lượt làm của một học sinh cho một bài giao: chỉ lượt đã nộp TỪ LÚC GIAO, đúng bài, đúng kỹ năng.
create or replace function public._luot_bai_giao(p_bai uuid, p_hs uuid)
returns table (attempt_id uuid, code text, exercise_id text, finished_at timestamptz, score int, max int)
language sql stable security definer set search_path = public as $$
  select distinct on (t.exercise_id) t.id, s.code, t.exercise_id, t.finished_at, t.score, t.max
  from public.teacher_assignments a
  join public.attempts t on t.user_id = p_hs and t.finished_at >= a.created_at
    and ((a.loai = 'bai' and t.exercise_id = a.exercise_id) or (a.loai = 'de' and t.exam_id = a.exam_id))
  left join public.exam_sections s on a.loai = 'de' and s.exam_id = a.exam_id and s.exercise_id = t.exercise_id
  where a.id = p_bai and (a.loai = 'bai' or s.code is not null and (a.ky_nang is null or s.code = a.ky_nang))
  order by t.exercise_id, t.finished_at desc;
$$;
-- { xong, luc, diem, tong, muon }. Đề: xong khi mọi phần của đề (trừ Nói, phần học sinh được bỏ) hoặc đúng kỹ năng được giao đã nộp.
create or replace function public._tt_bai_giao(p_bai uuid, p_hs uuid) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare a public.teacher_assignments; v_luc timestamptz; v_diem numeric; v_tong numeric; v_xong boolean := false; v_da boolean := false;
begin
  select * into a from public.teacher_assignments where id = p_bai;
  if a.loai = 'ngu_phap' then
    select cap_nhat, diem, tong into v_luc, v_diem, v_tong from public.bai_hoc_ket_qua where user_id = p_hs and ma_bai = a.ma_bai and cap_nhat >= a.created_at;
    v_xong := v_luc is not null;
  elsif a.loai = 'bai' then
    select luc, diem, tong into v_luc, v_diem, v_tong from public.luyen_tap_luot
      where user_id = p_hs and exercise_id = a.exercise_id and luc >= a.created_at order by luc desc limit 1;
    if v_luc is null then select l.finished_at, l.score, l.max into v_luc, v_diem, v_tong from public._luot_bai_giao(p_bai, p_hs) l limit 1; end if;
    v_xong := v_luc is not null;
  else
    select max(l.finished_at) into v_luc from public._luot_bai_giao(p_bai, p_hs) l;
    v_da := v_luc is not null;
    v_xong := v_da and not exists (select 1 from public.exam_sections s where s.exam_id = a.exam_id
      and (s.code = a.ky_nang or (a.ky_nang is null and s.code <> 'PO'))
      and not exists (select 1 from public._luot_bai_giao(p_bai, p_hs) l where l.exercise_id = s.exercise_id));
  end if;
  return jsonb_build_object('xong', v_xong, 'dang_lam', v_da and not v_xong, 'luc', v_luc, 'diem', v_diem, 'tong', nullif(v_tong, 0), 'muon', coalesce(v_luc > a.due_at, false));
end $$;

create or replace function public.gv_ds_bai_giao() returns jsonb
language sql stable security definer set search_path = public as $$
  select case when not public._la_gv() then jsonb_build_object('ok', false, 'ma', 'KHONG_CO_QUYEN') else jsonb_build_object('ok', true, 'ds',
    coalesce((select jsonb_agg(to_jsonb(a) - 'teacher_id' || jsonb_build_object(
        'lop', (select coalesce(jsonb_agg(jsonb_build_object('id', c.id, 'name', c.name) order by c.name), '[]') from public.assignment_classes ac join public.teacher_classes c on c.id = ac.class_id where ac.assignment_id = a.id),
        'so_hs', x.n, 'da_xong', x.xong) order by a.created_at desc)
      from (select * from public.teacher_assignments where teacher_id = (select auth.uid()) order by created_at desc limit 200) a
      cross join lateral (select count(*) n, count(*) filter (where (public._tt_bai_giao(a.id, h.student_id) ->> 'xong')::boolean) xong
        from (select distinct m.student_id from public.assignment_classes ac join public.class_members m on m.class_id = ac.class_id where ac.assignment_id = a.id and m.status = 'active') h) x), '[]'::jsonb)) end;
$$;

create or replace function public.gv_hs_bai_giao(p_id uuid) returns jsonb
language sql stable security definer set search_path = public as $$
  select case when not public._bai_cua_gv(p_id) then jsonb_build_object('ok', false, 'ma', 'KHONG_THAY_BAI') else jsonb_build_object('ok', true, 'ds',
    coalesce((select jsonb_agg(jsonb_build_object('id', p.id, 'ten', public._ten_hs(p), 'username', p.username, 'avatar', p.avatar,
        'tt', public._tt_bai_giao(p_id, p.id), 'nhan_xet', to_jsonb(r) - 'assignment_id' - 'student_id') order by public._ten_hs(p))
      from public.profiles p left join public.assignment_reviews r on r.assignment_id = p_id and r.student_id = p.id
      where public._hs_nhan_bai(p_id, p.id)), '[]'::jsonb)) end;
$$;

-- Tệp ghi âm: <học sinh>/<đề | khong-de>/<bài>…-<mốc>. Chỉ tính bản ghi từ lúc giao bài.
create or replace function public._ghi_am_cua_bai(p_bai uuid, p_ten text, p_luc timestamptz) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.teacher_assignments a where a.id = p_bai and p_luc >= a.created_at and (
      (a.loai = 'bai' and split_part(p_ten, '/', 2) = 'khong-de'
        and (starts_with(split_part(p_ten, '/', 3), a.exercise_id || '__') or starts_with(split_part(p_ten, '/', 3), a.exercise_id || '-')))
   or (a.loai = 'de' and split_part(p_ten, '/', 2) = a.exam_id::text and (a.ky_nang is null or a.ky_nang = 'PO'))));
$$;

-- Bài làm chi tiết: điểm từng phần, câu viết, điểm AI, tệp ghi âm. Chỉ bài mình giao, học sinh đang ở lớp mình.
create or replace function public.gv_bai_lam(p_id uuid, p_hs uuid) returns jsonb
language sql stable security definer set search_path = public as $$
  select case when not public._bai_cua_gv(p_id) or not public._hs_nhan_bai(p_id, p_hs) then jsonb_build_object('ok', false, 'ma', 'KHONG_CO_QUYEN')
  else jsonb_build_object('ok', true, 'tt', public._tt_bai_giao(p_id, p_hs),
    'phan', coalesce((select jsonb_agg(jsonb_build_object('attempt_id', l.attempt_id, 'code', l.code, 'exercise_id', l.exercise_id, 'title', x.title, 'finished_at', l.finished_at, 'score', l.score, 'max', l.max,
        'po', (select jsonb_build_object('cap', c.cap, 'diem', c.diem, 'ai', c.ai_goi_y) from public.po_cham c where c.attempt_id = l.attempt_id),
        'tcf', (select jsonb_build_object('diem', c.diem, 'cap', c.cap, 'nclc', c.nclc, 'ai', c.ket_qua) from public.tcf_cham c where c.attempt_id = l.attempt_id),
        'cau', coalesce((select jsonb_agg(jsonb_build_object('id', q.id, 'type', q.type, 'de', q.prompt, 'raw', n.raw, 'dung', n.correct, 'diem', n.score, 'toi_da', n.max_score, 'tu_cham', n.self_score,
              'ai', case when q.type = 'open' then (select g.ket_qua from public.pe_ai_goi_y g where g.answer_id = n.id order by g.created_at desc limit 1) end) order by q.ord, q.id)
            from public.answers n join public.questions q on q.id = n.question_id where n.attempt_id = l.attempt_id), '[]'::jsonb)) order by l.finished_at)
      from public._luot_bai_giao(p_id, p_hs) l join public.exercises x on x.id = l.exercise_id), '[]'::jsonb),
    'ghi_am', coalesce((select jsonb_agg(jsonb_build_object('path', o.name, 'luc', o.created_at,
          'ai', (select jsonb_build_object('chep_loi', n.chep_loi, 'ket_qua', n.ket_qua) from public.po_ai_nhan_xet n where n.duong_dan = o.name order by n.created_at desc limit 1)) order by o.created_at)
      from storage.objects o where o.bucket_id = 'bai-noi' and split_part(o.name, '/', 1) = p_hs::text and public._ghi_am_cua_bai(p_id, o.name, o.created_at)), '[]'::jsonb),
    'nhan_xet', (select to_jsonb(r) - 'assignment_id' - 'student_id' from public.assignment_reviews r where r.assignment_id = p_id and r.student_id = p_hs)) end;
$$;

create or replace function public._gv_nghe_duoc(p_ten text, p_luc timestamptz) returns boolean
language sql stable security definer set search_path = public as $$
  select public.la_doi_tac() and exists (
    select 1 from public.teacher_assignments a join public.assignment_classes ac on ac.assignment_id = a.id
    join public.class_members m on m.class_id = ac.class_id and m.status = 'active'
    where a.teacher_id = (select auth.uid()) and m.student_id::text = split_part(p_ten, '/', 1) and public._ghi_am_cua_bai(a.id, p_ten, p_luc));
$$;
create policy bai_noi_doi_tac_doc on storage.objects for select to authenticated
  using (bucket_id = 'bai-noi' and public._gv_nghe_duoc(name, created_at));

create or replace function public.gv_nhan_xet(p_id uuid, p_hs uuid, p_feedback text, p_score numeric default null, p_max numeric default null) returns jsonb
language plpgsql security definer set search_path = public as $$
declare r public.assignment_reviews; v_moi boolean;
begin
  if not public._bai_cua_gv(p_id) or not public._hs_nhan_bai(p_id, p_hs) then return jsonb_build_object('ok', false, 'ma', 'KHONG_CO_QUYEN'); end if;
  if nullif(btrim(coalesce(p_feedback, '')), '') is null and p_score is null then return jsonb_build_object('ok', false, 'ma', 'TRONG'); end if;
  v_moi := not exists (select 1 from public.assignment_reviews where assignment_id = p_id and student_id = p_hs);
  begin
    insert into public.assignment_reviews (assignment_id, student_id, teacher_feedback, teacher_override_score, teacher_override_max)
      values (p_id, p_hs, coalesce(btrim(p_feedback), ''), p_score, case when p_score is not null then p_max end)
      on conflict (assignment_id, student_id) do update set teacher_feedback = excluded.teacher_feedback, teacher_override_score = excluded.teacher_override_score,
        teacher_override_max = excluded.teacher_override_max, reviewed_at = now() returning * into r;
  exception when check_violation then return jsonb_build_object('ok', false, 'ma', 'DIEM_SAI'); end;
  if v_moi then
    insert into public.notifications (user_id, message) select p_hs, public._ten_nguoi(auth.uid()) || ' đã nhận xét bài « ' || a.title || ' ». Xem ở « Bài tập được giao ».' from public.teacher_assignments a where a.id = p_id;
  end if;
  return jsonb_build_object('ok', true, 'nhan_xet', to_jsonb(r) - 'assignment_id' - 'student_id');
end $$;

-- Phía học sinh: bài được giao qua lớp, kèm trạng thái và nhận xét. Bài đã gỡ thì chỉ còn hiện khi đã có nhận xét.
create or replace function public.bai_giao_cua_toi() returns jsonb
language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', a.id, 'loai', a.loai, 'exercise_id', a.exercise_id, 'ma_bai', a.ma_bai, 'exam_id', a.exam_id, 'ky_nang', a.ky_nang,
      'title', a.title, 'teacher_note', a.teacher_note, 'due_at', a.due_at, 'recommended_mode', a.recommended_mode, 'created_at', a.created_at,
      'teacher', public._ten_nguoi(a.teacher_id), 'level', coalesce(e.level, x.level),
      'lop', (select string_agg(c.name, ', ' order by c.name) from public.assignment_classes ac join public.class_members m on m.class_id = ac.class_id join public.teacher_classes c on c.id = ac.class_id
              where ac.assignment_id = a.id and m.student_id = (select auth.uid()) and m.status = 'active'),
      'con_han', a.due_at > now(), 'tt', public._tt_bai_giao(a.id, (select auth.uid())),
      'nhan_xet', case when r.assignment_id is not null then to_jsonb(r) - 'assignment_id' - 'student_id' end) order by a.due_at), '[]'::jsonb)
  from public.teacher_assignments a
  left join public.exercises e on e.id = a.exercise_id left join public.exams x on x.id = a.exam_id
  left join public.assignment_reviews r on r.assignment_id = a.id and r.student_id = (select auth.uid())
  where public._hs_nhan_bai(a.id, (select auth.uid())) and public._gv_con_day(a.teacher_id) and (a.is_active or r.assignment_id is not null)
    and a.due_at > now() - interval '180 days';
$$;

-- Quyền hàm: hàm nội bộ (gạch dưới) không ai gọi thẳng được, trừ hàm mà policy cần.
do $$ declare f record; begin
  for f in select oid::regprocedure as s, proname as n from pg_proc where pronamespace = 'public'::regnamespace and proname in (
    '_la_gv', '_gv_con_day', '_lop_cua_gv', '_bai_cua_gv', '_hs_nhan_bai', '_bai_giao_con_han', '_de_giao_mo', '_ma_lop_moi', '_ten_nguoi', '_ten_hs', '_tim_ma_lop',
    '_luot_bai_giao', '_tt_bai_giao', '_ghi_am_cua_bai', '_gv_nghe_duoc', 'gv_luu_lop', 'gv_doi_ma_lop', 'gv_ds_lop', 'gv_hs_lop', 'gv_moi_hs', 'gv_xoa_hs', 'xem_ma_lop', 'join_class_by_code',
    'tra_loi_moi_lop', 'roi_lop', 'lop_cua_toi', 'gv_giao_bai', 'gv_sua_bai_giao', 'gv_ds_bai_giao', 'gv_hs_bai_giao', 'gv_bai_lam', 'gv_nhan_xet', 'bai_giao_cua_toi') loop
    execute format('revoke all on function %s from public, anon, authenticated', f.s);
    execute format('grant execute on function %s to service_role', f.s);
    if f.n !~ '^_' or f.n in ('_lop_cua_gv', '_bai_cua_gv', '_gv_nghe_duoc') then execute format('grant execute on function %s to authenticated', f.s); end if;
  end loop;
end $$;
