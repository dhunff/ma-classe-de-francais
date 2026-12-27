-- Mời bạn học (27/12, « Prompt 1/3 : Referral »). Link /r/<username> → bạn mới có tài khoản → hai người theo dõi nhau →
-- bạn mới HỌC THẬT thì cả hai mới được thưởng. Số thưởng phải khớp src/shared/moiBan.js (check:moiban).
--
-- « Học thật » = một trong: bài luyện hay phần thi máy chấm được từ 30 % điểm; bài viết từ 40 ký tự; bài nói đã được AI
-- nhận xét; bài ngữ pháp, từ vựng từ 4 câu đạt từ 30 %. Nộp giấy trắng không tính.

create table public.referrals (
  id uuid primary key default gen_random_uuid(),
  -- SET NULL, không CASCADE: xoá tài khoản mà mất luôn dòng thì trần 10 bạn tự lùi, xoá đi mời lại là lấy VIP mãi.
  referrer_id uuid references public.profiles(id) on delete set null,
  referred_id uuid unique references public.profiles(id) on delete set null,
  status text not null default 'pending' check (status in ('pending', 'rewarded')),
  reward_type text check (reward_type in ('vip_days', 'xp')),   -- phần của NGƯỜI MỜI; người được mời luôn nhận VIP + XP
  created_at timestamptz not null default now(),
  rewarded_at timestamptz,
  check (referrer_id <> referred_id),
  check ((status = 'rewarded') = (rewarded_at is not null)),
  check ((status = 'rewarded') = (reward_type is not null)));
create index referrals_nguoi_moi on public.referrals (referrer_id, status);
alter table public.referrals enable row level security;
revoke all on public.referrals from public, anon, authenticated;   -- trình duyệt chỉ đi qua hai RPC ở cuối

alter table public.xp_so_cai drop constraint xp_so_cai_ly_do_check;
alter table public.xp_so_cai add constraint xp_so_cai_ly_do_check
  check (ly_do in ('hoan_thanh_bai', 'doi_bai', 'qua_man_lo_trinh', 'diem_danh', 'moc_chuoi', 'tro_choi', 'bai_nho', 'doi_qua', 'gioi_thieu'));
alter table public.notifications drop constraint notifications_type_hop_le;
alter table public.notifications add constraint notifications_type_hop_le check (type in ('announcement', 'follow', 'tro_choi_dau', 'gioi_thieu'));

-- XP mời bạn nằm ngoài trần 60/ngày, 300/tuần và ngoài cuộc đua tuần: +100 mà tính vào trần thì ngày đầu bạn mới học không được XP nào.
create or replace function public._xp_da_nhan(p_uid uuid, p_tu timestamptz) returns int
language sql stable security definer set search_path to 'public' as $$
  select coalesce(sum(delta), 0)::int from public.xp_so_cai
   where user_id = p_uid and delta > 0 and created_at >= p_tu and ly_do not in ('moc_chuoi', 'gioi_thieu')
$$;

-- VIP mời bạn mang mã 'GT_3N' : hạn mức AI như gói 7 ngày (tính cho từng đợt 3 ngày đang chạy), không phải mức mỗi ngày của gói tháng.
-- Đang có gói mua còn hạn thì dùng mức của gói mua. Không phải gói bán nên không nằm trong vip_goi.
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
        order by (goi is not distinct from 'GT_3N'), (goi is not distinct from 'VIP_7D'), vip_den desc limit 1), 'VIP_30D') end;
$function$;

create or replace function public._han_muc_ai(p_user uuid, p_loai text)
returns jsonb language plpgsql stable security definer set search_path to 'public' as $$
declare v_goi text := public._goi_hien_tai(p_user); g public.vip_goi; v_nguon text; v_tran int; v_da int; v_moi timestamptz; v_tu timestamptz; v_ve int;
begin
  select case p_loai when 'viet' then bonus_pe_credits else bonus_po_credits end into v_ve from public.profiles where id = p_user;
  v_ve := coalesce(v_ve, 0);
  if v_goi = 'FREE' then
    select count(*) into v_da from public.ai_han_muc where user_id = p_user and loai = p_loai and nguon = 'tan_thu';
    if v_da < 3 then v_nguon := 'tan_thu'; v_tran := 3;
    else
      v_nguon := 'tuan'; v_tran := 2; v_tu := public._dau_tuan_vn(); v_moi := v_tu + interval '7 days';
      select count(*) into v_da from public.ai_han_muc where user_id = p_user and loai = p_loai and nguon = 'tuan' and luc >= v_tu;
      if v_da >= v_tran and v_ve > 0 then v_nguon := 've'; v_tran := v_ve; v_da := 0; end if;
    end if;
  elsif v_goi = 'VIP_CU' then
    v_nguon := 'cu'; v_tran := 100; v_moi := public._dau_ngay_vn() + interval '1 day';
    select count(*) into v_da from public.ai_luot where user_id = p_user and ngay = public._ngay_vn();
  else
    select * into g from public.vip_goi where goi = case v_goi when 'GT_3N' then 'VIP_7D' else v_goi end;
    if g.viet_goi is not null then
      v_nguon := 'goi_7n'; v_tran := case p_loai when 'viet' then g.viet_goi else g.noi_goi end;
      select max(tu_luc) into v_tu from public.vip_giao_dich where user_id = p_user and goi = v_goi and not thu_hoi and (v_goi <> 'GT_3N' or tu_luc <= now());
      select count(*) into v_da from public.ai_han_muc where user_id = p_user and loai = p_loai and nguon = 'goi_7n' and luc >= v_tu;
    else
      v_nguon := 'ngay'; v_tran := case p_loai when 'viet' then g.viet_ngay else g.noi_ngay end;
      v_moi := public._dau_ngay_vn() + interval '1 day';
      select count(*) into v_da from public.ai_han_muc where user_id = p_user and loai = p_loai and nguon = 'ngay' and luc >= public._dau_ngay_vn();
    end if;
  end if;
  return jsonb_build_object('goi', v_goi, 'nguon', v_nguon, 'tran', v_tran, 'da_dung', v_da, 'con', greatest(0, v_tran - v_da), 'moc_moi', v_moi, 've', v_ve);
end $$;

-- Cùng một hộp thư: a.b+1@gmail.com và ab@gmail.com là một người.
create function public._email_goc(p text) returns text language sql immutable set search_path = public as $$
  select case when split_part(e, '@', 2) in ('gmail.com', 'googlemail.com') then replace(t, '.', '') || '@gmail.com' else t || '@' || split_part(e, '@', 2) end
    from (select lower(btrim(p)) as e, split_part(split_part(lower(btrim(p)), '@', 1), '+', 1) as t) x where p is not null
$$;

-- Gọi ở lần vào đầu tiên của tài khoản mới. p_ref là mã trên máy; trống thì lấy mã ghi lúc đăng ký (xác nhận email ở máy khác).
create function public.nhan_loi_moi(p_ref text default null) returns jsonb
language plpgsql security definer set search_path = public as $$
declare v_uid uuid := auth.uid(); u record; m public.profiles; b public.profiles; v_ref text; v_id uuid;
begin
  if v_uid is null then return jsonb_build_object('ok', false, 'ma', 'CHUA_DANG_NHAP'); end if;
  if exists (select 1 from public.referrals where referred_id = v_uid) then return jsonb_build_object('ok', false, 'ma', 'DA_CO'); end if;
  select created_at, email_confirmed_at, raw_user_meta_data ->> 'ref' as ref into u from auth.users where id = v_uid;
  select * into b from public.profiles where id = v_uid;
  if b.id is null or b.role <> 'eleve' then return jsonb_build_object('ok', false, 'ma', 'KHONG_PHAI_HOC_SINH'); end if;
  if greatest(u.created_at, coalesce(u.email_confirmed_at, u.created_at)) < now() - interval '2 days' or u.created_at < now() - interval '14 days' then
    return jsonb_build_object('ok', false, 'ma', 'KHONG_PHAI_MOI'); end if;
  v_ref := lower(ltrim(btrim(coalesce(nullif(btrim(coalesce(p_ref, '')), ''), u.ref, '')), '@'));
  if v_ref = '' then return jsonb_build_object('ok', false, 'ma', 'KHONG_CO_LOI_MOI'); end if;
  select * into m from public.profiles where username = v_ref and role = 'eleve';
  if m.id is null then return jsonb_build_object('ok', false, 'ma', 'KHONG_THAY'); end if;
  if m.id = v_uid then return jsonb_build_object('ok', false, 'ma', 'CHINH_MINH'); end if;
  -- Người mời phải có trước: chặn hai tài khoản mới mời vòng lẫn nhau.
  if (select created_at from auth.users where id = m.id) >= u.created_at then return jsonb_build_object('ok', false, 'ma', 'KHONG_THAY'); end if;
  if exists (select 1 from public.profiles where public._email_goc(email) = public._email_goc(b.email) and id <> v_uid) then
    return jsonb_build_object('ok', false, 'ma', 'TRUNG_EMAIL'); end if;
  insert into public.referrals (referrer_id, referred_id) values (m.id, v_uid) on conflict (referred_id) do nothing returning id into v_id;
  if v_id is null then return jsonb_build_object('ok', false, 'ma', 'DA_CO'); end if;
  insert into public.follows (follower_id, following_id) values (v_uid, m.id), (m.id, v_uid) on conflict do nothing;
  return jsonb_build_object('ok', true, 'username', m.username, 'name', coalesce(nullif(m.display_name, ''), m.name));
end $$;

-- Thưởng một lần, trong cùng transaction với lượt nộp. Hỏng thì cuộn lại riêng phần này: bài nộp vẫn được lưu, lời mời vẫn
-- chờ và lần nộp sau thử lại.
create function public._thuong_loi_moi(p_uid uuid) returns void
language plpgsql security definer set search_path = public as $$
declare r public.referrals; v_moi text; v_ban text; v_vip boolean; k jsonb;
begin
  if p_uid is null or not exists (select 1 from public.referrals where referred_id = p_uid and status = 'pending') then return; end if;
  begin
    select * into r from public.referrals where referred_id = p_uid and status = 'pending' for update;
    if r.id is null then return; end if;
    select username into v_ban from public.profiles where id = p_uid;
    -- Khoá người mời rồi mới đếm: hai bạn cùng nộp một lúc không cùng chiếm suất thứ 10.
    select username into v_moi from public.profiles where id = r.referrer_id for update;
    v_vip := (select count(*) from public.referrals where referrer_id = r.referrer_id and status = 'rewarded') < 10;
    update public.referrals set status = 'rewarded', rewarded_at = now(), reward_type = case when v_vip then 'vip_days' else 'xp' end where id = r.id;

    k := public.gia_han_vip(p_uid, 'gt:' || r.id || ':ban', 0, 3, 'GT_3N');
    if not (k ->> 'ok')::boolean then raise exception 'VIP_BAN'; end if;
    perform public.cong_xp(p_uid, 100, 'gioi_thieu', 'gt:' || r.id, true);
    insert into public.notifications (user_id, actor_id, type, message) values (p_uid, r.referrer_id, 'gioi_thieu',
      case when v_moi is null then '🎁 Bạn vừa nhận được +3 ngày VIP & +100 XP vì đã bắt đầu luyện tập trên FRACILE!'
           when v_vip then '🎁 Bạn và @' || v_moi || ' vừa nhận được +3 ngày VIP & +100 XP vì đã cùng bắt đầu luyện tập trên FRACILE!'
           else '🎁 Bạn vừa nhận được +3 ngày VIP & +100 XP vì đã nhận lời mời của @' || v_moi || ' và bắt đầu luyện tập trên FRACILE!' end);

    if v_moi is not null then
      if v_vip then
        k := public.gia_han_vip(r.referrer_id, 'gt:' || r.id || ':moi', 0, 3, 'GT_3N');
        if not (k ->> 'ok')::boolean then raise exception 'VIP_MOI'; end if;
      end if;
      perform public.cong_xp(r.referrer_id, case when v_vip then 100 else 150 end, 'gioi_thieu', 'gt:' || r.id, true);
      insert into public.notifications (user_id, actor_id, type, message) values (r.referrer_id, p_uid, 'gioi_thieu',
        case when v_vip then '🎁 Bạn và @' || v_ban || ' vừa nhận được +3 ngày VIP & +100 XP vì đã cùng bắt đầu luyện tập trên FRACILE!'
             else '🎁 Bạn vừa nhận được +150 XP vì @' || v_ban || ' đã nhận lời mời và bắt đầu luyện tập trên FRACILE!' end);
    end if;
  exception when others then
    raise warning 'thuong_loi_moi %: %', p_uid, sqlerrm;
  end;
end $$;

create function public._trg_loi_moi() returns trigger language plpgsql security definer set search_path = public as $$
begin perform public._thuong_loi_moi(new.user_id); return new; end $$;
create function public._trg_loi_moi_viet() returns trigger language plpgsql security definer set search_path = public as $$
begin
  perform public._thuong_loi_moi((select user_id from public.attempts where id = new.attempt_id and finished_at is not null));
  return new;
end $$;
-- Tên bắt đầu bằng z: chạy sau các trigger cộng XP và chuỗi ngày của cùng lượt nộp.
create trigger z_loi_moi after insert or update of finished_at on public.attempts for each row
  when (new.finished_at is not null and new.max > 0 and new.score * 10 >= new.max * 3) execute function public._trg_loi_moi();
create trigger z_loi_moi after insert or update of raw on public.answers for each row
  when (new.correct is null and jsonb_typeof(new.raw) = 'string' and char_length(btrim(new.raw #>> '{}')) >= 40) execute function public._trg_loi_moi_viet();
create trigger z_loi_moi after insert on public.po_ai_nhan_xet for each row execute function public._trg_loi_moi();
create trigger z_loi_moi after insert or update of diem on public.bai_hoc_ket_qua for each row
  when (new.tong >= 4 and new.diem * 10 >= new.tong * 3) execute function public._trg_loi_moi();

-- Bạn đã xoá tài khoản vẫn tính vào số đã thưởng, nhưng không còn tên trong danh sách.
create function public.get_my_referral_summary() returns jsonb
language sql stable security definer set search_path = public as $$
  with toi as (select id, username from public.profiles where id = (select auth.uid()) and role = 'eleve'),
  r as (select x.* from public.referrals x join toi on toi.id = x.referrer_id)
  select jsonb_build_object(
    'referral_url', 'https://www.fracile.vn/r/' || toi.username,
    'pending_friends_count', (select count(*) from r where status = 'pending' and referred_id is not null),
    'rewarded_friends_count', (select count(*) from r where status = 'rewarded'),
    'vip_days_earned', (select 3 * count(*) from r where reward_type = 'vip_days'),
    'vip_friends_left', (select greatest(0, 10 - count(*)) from r where status = 'rewarded'),
    'xp_earned', (select coalesce(sum(case reward_type when 'vip_days' then 100 else 150 end), 0) from r where status = 'rewarded'),
    'friends', coalesce((select jsonb_agg(jsonb_build_object('id', p.id, 'name', coalesce(nullif(p.display_name, ''), p.name), 'username', p.username,
        'avatar', p.avatar, 'status', r.status, 'reward_type', r.reward_type, 'joined_at', r.created_at, 'rewarded_at', r.rewarded_at) order by r.created_at desc)
      from r join public.profiles p on p.id = r.referred_id), '[]'::jsonb))
  from toi;
$$;

revoke all on function public._email_goc(text), public._thuong_loi_moi(uuid), public._trg_loi_moi(), public._trg_loi_moi_viet(),
  public.nhan_loi_moi(text), public.get_my_referral_summary(), public._xp_da_nhan(uuid, timestamptz), public._goi_hien_tai(uuid), public._han_muc_ai(uuid, text)
  from public, anon, authenticated;
grant execute on function public.nhan_loi_moi(text), public.get_my_referral_summary() to authenticated;
