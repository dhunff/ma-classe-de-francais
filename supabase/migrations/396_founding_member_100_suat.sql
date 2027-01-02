-- 396 (02/01/2027, chủ dự án: « Chốt 100 suất »): Founding Member còn 100 suất thay vì 300 (327).
--
-- Lúc soạn chưa ai nhận suất nào. Nếu lỡ có suất số lớn hơn 100 thì lệnh thêm ràng buộc báo lỗi và cả tệp dừng lại,
-- không ai bị mất suất. Giá, gói, điều kiện 90 hoặc 365 ngày và cách giữ giá không đổi.
-- Hai hàm chép nguyên từ bản đang chạy, chỉ đổi con số.

alter table public.founding_member drop constraint founding_member_so_check;
alter table public.founding_member add constraint founding_member_so_check check (so between 1 and 100);

create or replace function public._nhan_suat_sang_lap(p_user uuid, p_goi text)
returns boolean language plpgsql security definer set search_path = public as $$
declare v_so int;
begin
  -- Một khoá chung: hai người trả tiền cùng lúc không tranh nhau suất cuối.
  perform pg_advisory_xact_lock(hashtext('founding_member'));
  if not exists (select 1 from public.founding_member where user_id = p_user) then
    select min(s) into v_so from generate_series(1, 100) s where not exists (select 1 from public.founding_member f where f.so = s);
    if v_so is null then return false; end if;
    insert into public.founding_member (so, user_id, gia)
      select v_so, p_user, jsonb_object_agg(goi, gia) from public.vip_goi where not mot_lan;
  end if;
  update public.profiles set is_founding_member = true,
    founding_goi = case when founding_goi = 'VIP_365D' then founding_goi else p_goi end where id = p_user;
  return true;
end $$;

create or replace function public.gia_vip_cua_toi()
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'goi', (select jsonb_agg(jsonb_build_object('goi', g.goi, 'gia', public._gia_vip((select auth.uid()), g.goi),
              'gia_goc', g.gia_goc, 'dang_ban', g.dang_ban) order by g.thu_tu) from public.vip_goi g),
    'con_suat', (select count(*) < 100 from public.founding_member),
    'sang_lap', exists (select 1 from public.founding_member where user_id = (select auth.uid())),
    'da_nhan', case when public.is_teacher() then (select count(*) from public.founding_member) end);
$$;
