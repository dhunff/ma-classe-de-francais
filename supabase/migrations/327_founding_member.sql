-- 327 (26/12/2026, chủ dự án): GIỮ LỜI HỨA FOUNDING MEMBER in ở /bang-gia.
--
--   « 300 học viên đầu tiên »: mỗi người giữ một suất đánh số 1 đến 300; suất thứ 301 không tồn tại được (CHECK).
--   « Giữ nguyên mức giá cho mọi lần gia hạn »: lúc nhận suất, chụp giá mọi gói gia hạn được. Về sau người đó trả
--     giá THẤP HƠN giữa giá đã chụp và giá đang bán. Gói mới mở sau này thì theo giá đang bán.
--
-- Thành Founding Member khi TIỀN VỀ cho gói 90 hoặc 365 ngày (vip_goi.sang_lap), không tính lúc bấm mua. Giáo viên
-- cấp tay thì không. Hoàn tiền (thu hồi VIP) hoặc xoá tài khoản thì suất trống lại.
-- Không phải deploy lại Edge Function: giá vẫn do nhan_tien_vip và _tao_don_vip quyết.

create table if not exists public.founding_member (
  so       int primary key check (so between 1 and 300),
  user_id  uuid not null unique references public.profiles(id) on delete cascade,
  gia      jsonb not null,                 -- { "VIP_30D": 79000, … } lúc nhận suất
  luc      timestamptz not null default now()
);
alter table public.founding_member enable row level security;
drop policy if exists founding_member_doc on public.founding_member;
create policy founding_member_doc on public.founding_member for select to authenticated
  using (user_id = (select auth.uid()) or public.is_teacher());
revoke all on public.founding_member from anon;
revoke insert, update, delete, truncate on public.founding_member from authenticated;
grant select on public.founding_member to authenticated;

-- Giá một gói đối với một người. p_user null = khách.
create or replace function public._gia_vip(p_user uuid, p_goi text)
returns int language sql stable security definer set search_path = public as $$
  select least(g.gia, (select (f.gia ->> g.goi)::int from public.founding_member f where f.user_id = p_user))
  from public.vip_goi g where g.goi = p_goi;
$$;

create or replace function public._nhan_suat_sang_lap(p_user uuid, p_goi text)
returns boolean language plpgsql security definer set search_path = public as $$
declare v_so int;
begin
  -- Một khoá chung: hai người trả tiền cùng lúc không tranh nhau suất cuối.
  perform pg_advisory_xact_lock(hashtext('founding_member'));
  if not exists (select 1 from public.founding_member where user_id = p_user) then
    select min(s) into v_so from generate_series(1, 300) s where not exists (select 1 from public.founding_member f where f.so = s);
    if v_so is null then return false; end if;
    insert into public.founding_member (so, user_id, gia)
      select v_so, p_user, jsonb_object_agg(goi, gia) from public.vip_goi where not mot_lan;
  end if;
  update public.profiles set is_founding_member = true,
    founding_goi = case when founding_goi = 'VIP_365D' then founding_goi else p_goi end where id = p_user;
  return true;
end $$;

-- Ai đã mua trước 327 thì nhận suất theo thứ tự mua. Hết suất thì gỡ cờ.
do $$
declare d record;
begin
  for d in select user_id, (array_agg(goi order by (goi = 'VIP_365D') desc))[1] as goi from public.vip_giao_dich
    where goi in (select goi from public.vip_goi where sang_lap) and so_tien > 0 and not thu_hoi group by user_id order by min(tu_luc)
  loop perform public._nhan_suat_sang_lap(d.user_id, d.goi); end loop;
  update public.profiles set is_founding_member = false, founding_goi = null
    where is_founding_member and id not in (select user_id from public.founding_member);
end $$;

-- Ba hàm dưới chép từ 326, chỉ đổi: giá theo _gia_vip, và cách nhận, trả suất.
create or replace function public._tinh_don_vip(p_user uuid, p_goi text, p_code text)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare g public.vip_goi; m public.promo_codes; v_code text := nullif(upper(btrim(coalesce(p_code, ''))), ''); v_tien int; v_gia int;
begin
  select * into g from public.vip_goi where goi = p_goi and dang_ban;
  if not found then return jsonb_build_object('ok', false, 'ma', 'KHONG_CO_GOI'); end if;
  if g.mot_lan and exists (select 1 from public.vip_giao_dich where user_id = p_user and goi = g.goi) then
    return jsonb_build_object('ok', false, 'ma', 'GOI_DA_DUNG');
  end if;
  v_gia := public._gia_vip(p_user, p_goi);
  v_tien := v_gia;
  if v_code is not null then
    select * into m from public.promo_codes where code = v_code;
    if not found or not m.is_active then return jsonb_build_object('ok', false, 'ma', 'MA_KHONG_DUNG'); end if;
    if m.expires_at is not null and m.expires_at <= now() then return jsonb_build_object('ok', false, 'ma', 'MA_HET_HAN'); end if;
    if m.max_uses is not null and m.used_count >= m.max_uses then return jsonb_build_object('ok', false, 'ma', 'MA_HET_LUOT'); end if;
    -- Gói mồi không bao giờ giảm chồng, kể cả khi mã lỡ ghi gói đó.
    if g.mot_lan or not (g.goi = any (m.applicable_plans)) then return jsonb_build_object('ok', false, 'ma', 'MA_KHONG_AP_DUNG'); end if;
    if (select count(*) from public.vip_don where user_id = p_user and code = v_code and trang_thai = 'da_tra') >= m.max_per_user then
      return jsonb_build_object('ok', false, 'ma', 'MA_DA_DUNG');
    end if;
    v_tien := case when m.discount_percent is not null then round(v_gia * (100 - m.discount_percent) / 100.0)::int
                   else v_gia - coalesce(m.discount_amount, 0) end;
    v_tien := greatest(v_tien, 1000);   -- MoMo và VietQR không nhận đơn dưới 1.000 đ
  end if;
  return jsonb_build_object('ok', true, 'plan_code', g.goi, 'ma_ck', g.ma_ck, 'code', v_code,
    'price', v_gia, 'list_price', g.gia_goc, 'discount', v_gia - v_tien, 'final_amount', v_tien,
    'days', g.so_ngay, 'bonus_days', coalesce(m.bonus_days, 0), 'total_days', g.so_ngay + coalesce(m.bonus_days, 0));
end $$;

create or replace function public.nhan_tien_vip(p_user uuid, p_ma_ck text, p_ref text, p_so_tien int, p_don uuid default null)
returns jsonb language plpgsql security definer set search_path = public as $$
declare g public.vip_goi; d public.vip_don; k jsonb; v_ly_do text; v_gia int;
begin
  perform pg_advisory_xact_lock(hashtext('vip:' || p_user::text));
  if exists (select 1 from public.vip_giao_dich where ref = p_ref) then
    return jsonb_build_object('ok', true, 'trung', true, 'vip_den', (select vip_den from public.profiles where id = p_user));
  end if;
  select * into g from public.vip_goi where ma_ck = p_ma_ck;
  v_gia := public._gia_vip(p_user, g.goi);
  if g.goi is null then v_ly_do := 'khong_co_goi';
  elsif g.mot_lan and exists (select 1 from public.vip_giao_dich where user_id = p_user and goi = g.goi) then v_ly_do := 'goi_da_dung';
  else
    if p_don is not null then
      select * into d from public.vip_don where id = p_don and user_id = p_user and goi = g.goi and trang_thai = 'cho' and so_tien <= p_so_tien for update;
    else
      select * into d from public.vip_don where user_id = p_user and goi = g.goi and trang_thai = 'cho'
        and so_tien <= p_so_tien and tao_luc > now() - interval '7 days'
        order by (so_tien = p_so_tien) desc, tao_luc desc limit 1 for update;
    end if;
    if d.id is null and p_so_tien < v_gia then v_ly_do := 'thieu_tien'; end if;
  end if;
  if v_ly_do is not null then
    insert into public.thanh_toan_treo (ref, user_id, noi_dung, so_tien, ly_do) values (p_ref, p_user, p_ma_ck, p_so_tien, v_ly_do) on conflict (ref) do nothing;
    return jsonb_build_object('ok', false, 'ly_do', v_ly_do, 'gia', v_gia);
  end if;
  k := public.gia_han_vip(p_user, p_ref, p_so_tien, coalesce(d.so_ngay, g.so_ngay), g.goi);
  if not coalesce((k ->> 'ok')::boolean, false) then return k; end if;
  if d.id is not null then
    update public.vip_don set trang_thai = 'da_tra', ref = p_ref, xong_luc = now() where id = d.id;
    if d.code is not null then update public.promo_codes set used_count = used_count + 1 where code = d.code; end if;
  end if;
  -- Hết suất thì VIP vẫn được cấp đủ, chỉ không thành Founding Member.
  if g.sang_lap then perform public._nhan_suat_sang_lap(p_user, g.goi); end if;
  return k || jsonb_build_object('goi', g.goi, 'so_ngay', coalesce(d.so_ngay, g.so_ngay));
end $$;

create or replace function public.gv_thu_hoi_vip(p_user uuid)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_co boolean;
begin
  if not public.is_teacher() then return jsonb_build_object('ok', false, 'ma', 'CHI_GIAO_VIEN'); end if;
  update public.profiles set vip_den = null, vip_cu_den = null where id = p_user;
  v_co := found;
  update public.vip_giao_dich set thu_hoi = true where user_id = p_user and vip_den > now();
  -- Hoàn tiền: không còn lần mua gói sáng lập nào thì trả lại suất.
  if not exists (select 1 from public.vip_giao_dich d join public.vip_goi g on g.goi = d.goi
                 where d.user_id = p_user and g.sang_lap and not d.thu_hoi and d.so_tien > 0) then
    delete from public.founding_member where user_id = p_user;
    update public.profiles set is_founding_member = false, founding_goi = null where id = p_user and is_founding_member;
  end if;
  return jsonb_build_object('ok', v_co);
end $$;

-- Trình duyệt đọc: giá ĐỐI VỚI người đang xem, còn suất hay không. Số suất đã nhận chỉ giáo viên thấy.
create or replace function public.gia_vip_cua_toi()
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'goi', (select jsonb_agg(jsonb_build_object('goi', g.goi, 'gia', public._gia_vip((select auth.uid()), g.goi),
              'gia_goc', g.gia_goc, 'dang_ban', g.dang_ban) order by g.thu_tu) from public.vip_goi g),
    'con_suat', (select count(*) < 300 from public.founding_member),
    'sang_lap', exists (select 1 from public.founding_member where user_id = (select auth.uid())),
    'da_nhan', case when public.is_teacher() then (select count(*) from public.founding_member) end);
$$;

revoke all on function public._gia_vip(uuid, text) from public, anon, authenticated;
revoke all on function public._nhan_suat_sang_lap(uuid, text) from public, anon, authenticated;
revoke all on function public.gia_vip_cua_toi() from public;
grant execute on function public.gia_vip_cua_toi() to anon, authenticated;
