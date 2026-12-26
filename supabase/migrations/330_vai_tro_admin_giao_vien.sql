-- 330 (26/12, chủ dự án « Kênh 3, Prompt 1/4 »): tách QUẢN TRỊ khỏi GIÁO VIÊN ĐỐI TÁC.
--
-- Ba vai: eleve (học viên, chữ lưu trong database giữ nguyên), teacher (giáo viên đối tác), admin (chủ hệ thống).
-- 'prof' là tên cũ của admin: vẫn được nhận vì mã đăng nhập (JWT) cấp trước migration này còn sống tới khi làm mới.
--
-- is_teacher() GIỮ TÊN nhưng từ nay nghĩa là QUẢN TRỊ: khoảng 50 hàm và 80 policy đang gọi nó để canh việc quản trị.
-- Vai teacher KHÔNG nằm trong đó, nên mặc định giáo viên đối tác không có quyền nào; quyền của họ được cấp riêng, hẹp,
-- qua la_doi_tac() và các hàm ở 331, 332. Hàm mới canh việc quản trị thì gọi la_quan_tri().

alter table public.profiles drop constraint profiles_role_check;
alter table public.profiles add constraint profiles_role_check check (role in ('eleve', 'teacher', 'admin', 'prof'));

update auth.users set raw_app_meta_data = raw_app_meta_data || '{"role":"admin"}'::jsonb where raw_app_meta_data ->> 'role' = 'prof';
update public.profiles set role = 'admin' where role = 'prof';

create or replace function public.is_teacher() returns boolean
language sql stable as $$
  select coalesce(nullif(current_setting('request.jwt.claims', true), '')::jsonb -> 'app_metadata' ->> 'role', '') in ('admin', 'prof');
$$;
comment on function public.is_teacher() is 'Từ 330: QUẢN TRỊ (admin, tên cũ prof). KHÔNG phải giáo viên đối tác, xem la_doi_tac().';

create or replace function public.la_quan_tri() returns boolean
language sql stable set search_path = public as $$ select public.is_teacher(); $$;
revoke all on function public.la_quan_tri() from public, anon;
grant execute on function public.la_quan_tri() to authenticated, service_role;

-- Hồ sơ đối tác. Quyền giáo viên đọc từ BẢNG NÀY chứ không từ mã đăng nhập, nên ngưng hợp tác là mất quyền ngay.
create table public.teacher_partner_profiles (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  status text not null default 'active' check (status in ('active', 'suspended')),
  ten_hien_thi text not null check (char_length(btrim(ten_hien_thi)) between 1 and 80),
  promo_code text unique,
  commission_percent int not null default 25 check (commission_percent between 0 and 25),
  bank_name text check (char_length(bank_name) <= 60),
  bank_account text check (bank_account ~ '^[A-Za-z0-9]{4,30}$'),
  bank_holder text check (char_length(bank_holder) <= 80),
  approved_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);
alter table public.teacher_partner_profiles enable row level security;
revoke all on public.teacher_partner_profiles from anon, authenticated;
grant select on public.teacher_partner_profiles to authenticated;
create policy tpp_doc on public.teacher_partner_profiles for select to authenticated
  using (user_id = (select auth.uid()) or public.is_teacher());

create or replace function public._la_doi_tac(p_user uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.teacher_partner_profiles where user_id = p_user and status = 'active');
$$;
revoke all on function public._la_doi_tac(uuid) from public, anon, authenticated;
grant execute on function public._la_doi_tac(uuid) to service_role;

create or replace function public.la_doi_tac() returns boolean
language sql stable security definer set search_path = public as $$ select public._la_doi_tac((select auth.uid())); $$;
revoke all on function public.la_doi_tac() from public, anon;
grant execute on function public.la_doi_tac() to authenticated, service_role;

-- « VIP Giáo viên »: giáo viên đang hợp tác xem được toàn bộ kho bài và đề; hết hợp tác là hết, không cần gỡ cờ nào.
create or replace function public.la_vip(p_user uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select vip_den > now() from public.profiles where id = p_user), false) or public._la_doi_tac(p_user);
$$;

create or replace function public._goi_hien_tai(p_user uuid)
 RETURNS text
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  select case
    when coalesce((select raw_app_meta_data ->> 'role' from auth.users where id = p_user), '') in ('admin', 'prof') then 'VIP_CU'
    when not public.la_vip(p_user) then 'FREE'
    when (select vip_cu_den > now() from public.profiles where id = p_user) then 'VIP_CU'
    else coalesce(
      (select coalesce(goi, 'VIP_30D') from public.vip_giao_dich where user_id = p_user and not thu_hoi and vip_den > now()
        order by (goi is not distinct from 'VIP_7D'), vip_den desc limit 1), 'VIP_30D') end;
$function$;

create or replace function public.chan_tai_khoan(p_email text, p_ly_do text DEFAULT ''::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'auth'
AS $function$
declare v_email text := lower(trim(coalesce(p_email, ''))); v_uid uuid; v_role text; v_id bigint;
begin
  if not public.is_teacher() then raise exception 'CHI_GIAO_VIEN' using errcode = '42501'; end if;
  if v_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' or char_length(coalesce(p_ly_do, '')) > 500 then
    raise exception 'SAI_DU_LIEU' using errcode = '22023';
  end if;

  select u.id into v_uid from auth.users u where lower(u.email) = v_email limit 1;
  if v_uid is not null then
    if v_uid = auth.uid() then raise exception 'KHONG_CHAN_CHINH_MINH' using errcode = '42501'; end if;
    select role into v_role from public.profiles where id = v_uid;
    if v_role in ('admin', 'prof') then raise exception 'KHONG_CHAN_GIAO_VIEN' using errcode = '42501'; end if;
  end if;

  insert into public.danh_sach_den (email, user_id, ly_do, chan_boi)
  values (v_email, v_uid, coalesce(trim(p_ly_do), ''), auth.uid())
  on conflict (email) do update set user_id = excluded.user_id, ly_do = excluded.ly_do,
    chan_boi = excluded.chan_boi, chan_luc = now()
  returning id into v_id;

  if v_uid is not null then
    update auth.users set banned_until = now() + interval '100 years' where id = v_uid;
    delete from auth.refresh_tokens where user_id = v_uid::text;
    delete from auth.sessions where user_id = v_uid;
  end if;

  return jsonb_build_object('ok', true, 'id', v_id, 'co_tai_khoan', v_uid is not null);
end $function$;

create or replace function public.global_search(search_term text)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE
 SET search_path TO 'public'
AS $function$
declare
  tu    text := btrim(coalesce(search_term, ''));
  mau   text;
  gv    boolean := public.is_teacher();
  bai   jsonb;
  hs    jsonb := '[]'::jsonb;
begin
  if char_length(tu) < 2 then
    return jsonb_build_object('exercises', '[]'::jsonb, 'students', '[]'::jsonb);
  end if;
  tu  := left(tu, 60);
  mau := '%' || replace(replace(replace(tu, '\', '\\'), '%', '\%'), '_', '\_') || '%';

  select coalesce(jsonb_agg(x order by x->>'title'), '[]'::jsonb) into bai
    from (
      select jsonb_build_object('id', e.id, 'title', e.title, 'level', e.level,
                                'store', e.store, 'type', 'exercise') as x
        from public.exercises e
       where (e.title ilike mau or coalesce(e.consigne, '') ilike mau)
         and (gv or e.store = 'practice')
       order by e.title
       limit 8
    ) t;

  if gv then
    select coalesce(jsonb_agg(x), '[]'::jsonb) into hs
      from (
        select jsonb_build_object('id', p.id,
                                  'name', coalesce(nullif(p.display_name, ''), p.name, p.email),
                                  'email', p.email, 'type', 'student') as x
          from public.profiles p
         where (p.name ilike mau or p.email ilike mau
                or coalesce(p.display_name, '') ilike mau or coalesce(p.username, '') ilike mau)
           and coalesce(p.role, '') not in ('admin', 'prof')
         order by p.name
         limit 8
      ) t;
  end if;

  return jsonb_build_object('exercises', bai, 'students', hs);
end $function$;

-- Giáo viên đối tác không được dò danh sách học viên của hệ thống: hai ô tìm bạn, gợi ý bạn trả rỗng, không theo dõi được ai.
create or replace function public.tim_ban(p_q text)
 RETURNS TABLE(id uuid, name text, username text, avatar text, dang_theo_doi boolean, theo_doi_toi boolean)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  with q as (select public._slug_ten(ltrim(btrim(coalesce(p_q, '')), '@')) as k)
  select p.id, coalesce(nullif(p.display_name, ''), p.name), p.username, p.avatar,
         exists (select 1 from follows f where f.follower_id = auth.uid() and f.following_id = p.id),
         exists (select 1 from follows f where f.follower_id = p.id and f.following_id = auth.uid())
  from profiles p, q
  where auth.uid() is not null and not public.la_doi_tac() and length(q.k) >= 2
    and p.role = 'eleve' and p.id <> auth.uid()
    and (public._slug_ten(coalesce(p.display_name, '') || ' ' || coalesce(p.name, '')) like '%' || q.k || '%'
         or p.username like q.k || '%')
  order by (p.username like q.k || '%') desc, coalesce(nullif(p.display_name, ''), p.name)
  limit 12
$function$;

create or replace function public.goi_y_ban()
 RETURNS TABLE(id uuid, name text, username text, avatar text, ly_do text, ban_chung integer, theo_doi_toi boolean)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  with toi as (select * from profiles where id = auth.uid()),
  dang as (select following_id as id from follows where follower_id = auth.uid()),
  ung as (
    select p.*,
      exists (select 1 from follows f where f.follower_id = p.id and f.following_id = auth.uid()) as td_toi,
      (select count(*)::int from follows f where f.following_id = p.id and f.follower_id in (select id from dang)) as chung
    from profiles p
    where auth.uid() is not null and not public.la_doi_tac() and p.role = 'eleve' and p.id <> auth.uid()
      and p.id not in (select id from dang)
  )
  select u.id, coalesce(nullif(u.display_name, ''), u.name), u.username, u.avatar,
    case when u.td_toi then 'theo_doi_ban'
         when u.chung > 0 then 'ban_chung'
         when coalesce(nullif(lower(btrim(u.school)), '') = nullif(lower(btrim(t.school)), ''), false) then 'cung_truong'
         when coalesce(u.level = t.level, false) then 'cung_trinh_do'
         when coalesce(u.goal = t.goal, false) then 'cung_muc_tieu'
         when u.created_at > now() - interval '14 days' then 'moi_tham_gia'
         else 'hoc_vien' end,
    u.chung, u.td_toi
  from ung u, toi t
  -- coalesce từng vế: một so sánh với NULL làm cả tổng thành NULL và rơi xuống cuối.
  order by (u.td_toi::int * 100
          + u.chung * 20
          + coalesce(nullif(lower(btrim(u.school)), '') = nullif(lower(btrim(t.school)), ''), false)::int * 30
          + coalesce(u.level = t.level, false)::int * 10
          + coalesce(u.goal = t.goal, false)::int * 5
          + coalesce(u.lan_cuoi_online > now() - interval '7 days', false)::int * 5) desc,
           u.lan_cuoi_online desc nulls last
  limit 12
$function$;

create or replace function public._chan_doi_tac_theo_doi() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if public._la_doi_tac(new.follower_id) then raise exception 'DOI_TAC_KHONG_THEO_DOI' using errcode = '42501'; end if;
  return new;
end $$;
revoke all on function public._chan_doi_tac_theo_doi() from public, anon, authenticated;
create trigger chan_doi_tac_theo_doi before insert on public.follows for each row execute function public._chan_doi_tac_theo_doi();

-- kv_store có danh bạ (mcf-accounts) mà mọi tài khoản đăng nhập đọc được. Policy HẠN CHẾ: giáo viên đối tác chỉ đọc bốn
-- khoá giao diện cần. Restrictive nghĩa là policy rộng tay nào thêm sau này cũng không mở lại được.
create policy kv_doi_tac_han_che on public.kv_store as restrictive for select to authenticated
  using (not (select public.la_doi_tac()) or public._kv_cua_toi(key)
         or key in ('s:mcf-folders', 's:mcf-custom-cats', 's:mcf-payment'));

-- Kho gốc: khoá thêm một lớp ghi, để policy nào lỡ mở sau này cũng không cho giáo viên đối tác sửa bài hay đề.
create policy exercises_doi_tac_them on public.exercises as restrictive for insert to authenticated with check (not (select public.la_doi_tac()));
create policy exercises_doi_tac_sua on public.exercises as restrictive for update to authenticated using (not (select public.la_doi_tac()));
create policy exercises_doi_tac_xoa on public.exercises as restrictive for delete to authenticated using (not (select public.la_doi_tac()));
create policy questions_doi_tac_them on public.questions as restrictive for insert to authenticated with check (not (select public.la_doi_tac()));
create policy questions_doi_tac_sua on public.questions as restrictive for update to authenticated using (not (select public.la_doi_tac()));
create policy questions_doi_tac_xoa on public.questions as restrictive for delete to authenticated using (not (select public.la_doi_tac()));
create policy exams_doi_tac_them on public.exams as restrictive for insert to authenticated with check (not (select public.la_doi_tac()));
create policy exams_doi_tac_sua on public.exams as restrictive for update to authenticated using (not (select public.la_doi_tac()));
create policy exams_doi_tac_xoa on public.exams as restrictive for delete to authenticated using (not (select public.la_doi_tac()));
create policy exam_sec_doi_tac_them on public.exam_sections as restrictive for insert to authenticated with check (not (select public.la_doi_tac()));
create policy exam_sec_doi_tac_sua on public.exam_sections as restrictive for update to authenticated using (not (select public.la_doi_tac()));
create policy exam_sec_doi_tac_xoa on public.exam_sections as restrictive for delete to authenticated using (not (select public.la_doi_tac()));
