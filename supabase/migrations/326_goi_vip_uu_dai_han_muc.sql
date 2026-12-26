-- 326 (26/12/2026, chủ dự án): BỐN GÓI VIP, MÃ ƯU ĐÃI, HẠN MỨC MỚI.
--
--   1. vip_goi: danh mục bốn gói. PHẢI khớp supabase/functions/_shared/goiVip.js (npm run check:goivip).
--   2. vip_giao_dich ghi thêm gói; gia_han_vip vẫn cộng ngày NỐI TIẾP như 118.
--   3. promo_codes + validate_promo_code + tao_don_vip (đơn chờ, chốt số tiền sau ưu đãi).
--   4. nhan_tien_vip: cửa DUY NHẤT đổi tiền thành ngày VIP (SePay và MoMo cùng gọi).
--      Tiền về mà không cấp được thì nằm ở thanh_toan_treo, không biến mất.
--   5. Hạn mức AI: Viết và Nói đếm riêng (ai_han_muc). Tài khoản thường: quà tân thủ 3 + 3, rồi 2 + 2
--      mỗi tuần. VIP 30/90/365 ngày: 15 + 10 mỗi ngày. VIP 7 ngày: 10 + 8 cho cả kỳ.
--   6. Thi thử cả đề: 2 lượt MỖI TUẦN, chỉ tính khi đã nộp một phần hoặc ở trong phòng từ 5 phút.
--
-- NGƯỜI ĐANG LÀ VIP: giữ nguyên hạn và quyền lợi cũ (100 lượt AI/ngày) tới hết hạn đang có (vip_cu_den).
--
-- THỨ TỰ LÊN PRODUCTION: deploy Edge Function TRƯỚC, db push SAU. Hàm mới tự lùi về cách cũ khi chưa có 326;
-- ngược lại thì giao diện báo giá mới trong khi webhook cũ còn đòi 99.000 đ và bỏ qua giao dịch.

-- ═══ 1. Danh mục gói ═══
create table if not exists public.vip_goi (
  goi          text primary key,
  ma_ck        text not null unique,
  gia          int  not null check (gia > 0),
  gia_goc      int  not null,
  so_ngay      int  not null check (so_ngay > 0),
  mot_lan      boolean not null default false,   -- mỗi tài khoản chỉ mua một lần
  sang_lap     boolean not null default false,   -- mua thì thành founding member
  viet_ngay    int, noi_ngay int,                -- trần AI mỗi ngày
  viet_goi     int, noi_goi  int,                -- hoặc trần cho cả kỳ
  thu_tu       int  not null,
  dang_ban     boolean not null default true
);
insert into public.vip_goi (goi, ma_ck, gia, gia_goc, so_ngay, mot_lan, sang_lap, viet_ngay, noi_ngay, viet_goi, noi_goi, thu_tu) values
  ('VIP_7D',   'VIP7N',    29000,   49000,   7, true,  false, null, null, 10,   8,    1),
  ('VIP_30D',  'VIP1TH',   79000,  129000,  30, false, false, 15,   10,   null, null, 2),
  ('VIP_90D',  'VIP3TH',  199000,  387000,  90, false, true,  15,   10,   null, null, 3),
  ('VIP_365D', 'VIP1NAM', 499000, 1290000, 365, false, true,  15,   10,   null, null, 4)
on conflict (goi) do nothing;
alter table public.vip_goi enable row level security;
drop policy if exists vip_goi_doc on public.vip_goi;
create policy vip_goi_doc on public.vip_goi for select to anon, authenticated using (true);
revoke insert, update, delete, truncate on public.vip_goi from anon, authenticated;
grant select on public.vip_goi to anon, authenticated;

-- ═══ 2. Hồ sơ và giao dịch ═══
alter table public.profiles add column if not exists vip_cu_den timestamptz;
alter table public.profiles add column if not exists is_founding_member boolean not null default false;
alter table public.profiles add column if not exists founding_goi text;
-- Chụp MỘT lần: ai còn hạn lúc này giữ hạn mức cũ tới hết hạn đó.
update public.profiles set vip_cu_den = vip_den where vip_den > now() and vip_cu_den is null;

alter table public.vip_giao_dich add column if not exists goi text;      -- null = giao dịch trước 326 hoặc giáo viên cấp
alter table public.vip_giao_dich add column if not exists tu_luc timestamptz;
alter table public.vip_giao_dich add column if not exists thu_hoi boolean not null default false;
update public.vip_giao_dich set tu_luc = vip_den - make_interval(days => so_ngay) where tu_luc is null;

drop function if exists public.gia_han_vip(uuid, text, int, int);
create or replace function public.gia_han_vip(p_user uuid, p_ref text, p_so_tien int, p_so_ngay int default 30, p_goi text default null)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_cu timestamptz; v_tu timestamptz; v_moi timestamptz;
begin
  select vip_den into v_cu from public.profiles where id = p_user for update;
  if not found then return jsonb_build_object('ok', false, 'loi', 'khong_co_ho_so'); end if;
  if exists (select 1 from public.vip_giao_dich where ref = p_ref) then
    return jsonb_build_object('ok', true, 'trung', true, 'vip_den', v_cu);
  end if;
  v_tu := greatest(coalesce(v_cu, now()), now());
  v_moi := v_tu + make_interval(days => p_so_ngay);
  update public.profiles set vip_den = v_moi where id = p_user;
  insert into public.vip_giao_dich (user_id, ref, so_tien, so_ngay, vip_den, goi, tu_luc)
    values (p_user, p_ref, p_so_tien, p_so_ngay, v_moi, p_goi, v_tu);
  return jsonb_build_object('ok', true, 'vip_den', v_moi);
end $$;

create or replace function public.gv_thu_hoi_vip(p_user uuid)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_co boolean;
begin
  if not public.is_teacher() then return jsonb_build_object('ok', false, 'ma', 'CHI_GIAO_VIEN'); end if;
  update public.profiles set vip_den = null, vip_cu_den = null where id = p_user;
  v_co := found;
  update public.vip_giao_dich set thu_hoi = true where user_id = p_user and vip_den > now();
  return jsonb_build_object('ok', v_co);
end $$;

-- ═══ 3. Mã ưu đãi và đơn chờ ═══
create table if not exists public.promo_codes (
  code             text primary key check (code = upper(code) and code ~ '^[A-Z0-9_]{3,30}$'),
  discount_percent int check (discount_percent between 1 and 90),
  discount_amount  int check (discount_amount > 0),
  bonus_days       int not null default 0 check (bonus_days between 0 and 60),
  applicable_plans text[] not null default '{VIP_30D,VIP_90D,VIP_365D}',
  max_uses         int check (max_uses > 0),            -- null = không giới hạn
  max_per_user     int not null default 1 check (max_per_user > 0),
  used_count       int not null default 0,
  expires_at       timestamptz,
  is_active        boolean not null default true,
  ghi_chu          text,
  created_at       timestamptz not null default now(),
  constraint promo_mot_kieu_giam check (discount_percent is null or discount_amount is null),
  constraint promo_co_uu_dai check (discount_percent is not null or discount_amount is not null or bonus_days > 0)
);
alter table public.promo_codes enable row level security;
drop policy if exists promo_codes_gv on public.promo_codes;
create policy promo_codes_gv on public.promo_codes for all to authenticated
  using (public.is_teacher()) with check (public.is_teacher());
revoke all on public.promo_codes from anon;

create table if not exists public.vip_don (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references public.profiles(id) on delete cascade,
  goi        text not null references public.vip_goi(goi),
  code       text references public.promo_codes(code) on update cascade on delete set null,
  so_tien    int not null check (so_tien > 0),
  so_ngay    int not null check (so_ngay > 0),
  trang_thai text not null default 'cho' check (trang_thai in ('cho', 'da_tra')),
  ref        text unique,
  tao_luc    timestamptz not null default now(),
  xong_luc   timestamptz
);
create index if not exists vip_don_nguoi on public.vip_don (user_id, goi, tao_luc desc);
create index if not exists vip_don_ma on public.vip_don (code, user_id) where trang_thai = 'da_tra';
alter table public.vip_don enable row level security;
drop policy if exists vip_don_doc on public.vip_don;
create policy vip_don_doc on public.vip_don for select to authenticated
  using (user_id = (select auth.uid()) or public.is_teacher());
revoke all on public.vip_don from anon;
revoke insert, update, delete, truncate on public.vip_don from authenticated;

-- Tiền đã về mà máy không cấp được VIP: giáo viên xử lý tay.
create table if not exists public.thanh_toan_treo (
  ref       text primary key,
  user_id   uuid references public.profiles(id) on delete set null,
  noi_dung  text,
  so_tien   int not null,
  ly_do     text not null,
  luc       timestamptz not null default now(),
  da_xu_ly  boolean not null default false
);
alter table public.thanh_toan_treo enable row level security;
drop policy if exists thanh_toan_treo_doc on public.thanh_toan_treo;
create policy thanh_toan_treo_doc on public.thanh_toan_treo for select to authenticated using (public.is_teacher());
revoke all on public.thanh_toan_treo from anon;
revoke insert, update, delete, truncate on public.thanh_toan_treo from authenticated;

create or replace function public.gv_xong_thanh_toan_treo(p_ref text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare n int;
begin
  if not public.is_teacher() then return jsonb_build_object('ok', false, 'ma', 'KHONG_DUOC_PHEP'); end if;
  update public.thanh_toan_treo set da_xu_ly = true where ref = p_ref;
  get diagnostics n = row_count;
  return jsonb_build_object('ok', n = 1);
end $$;
revoke all on function public.gv_xong_thanh_toan_treo(text) from public, anon;
grant execute on function public.gv_xong_thanh_toan_treo(text) to authenticated;

alter table public.momo_don add column if not exists don uuid references public.vip_don(id) on delete set null;

-- Tính tiền cho một người, một gói, một mã. Mã rỗng = giá bán thường.
create or replace function public._tinh_don_vip(p_user uuid, p_goi text, p_code text)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare g public.vip_goi; m public.promo_codes; v_code text := nullif(upper(btrim(coalesce(p_code, ''))), ''); v_tien int;
begin
  select * into g from public.vip_goi where goi = p_goi and dang_ban;
  if not found then return jsonb_build_object('ok', false, 'ma', 'KHONG_CO_GOI'); end if;
  if g.mot_lan and exists (select 1 from public.vip_giao_dich where user_id = p_user and goi = g.goi) then
    return jsonb_build_object('ok', false, 'ma', 'GOI_DA_DUNG');
  end if;
  v_tien := g.gia;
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
    v_tien := case when m.discount_percent is not null then round(g.gia * (100 - m.discount_percent) / 100.0)::int
                   else g.gia - coalesce(m.discount_amount, 0) end;
    v_tien := greatest(v_tien, 1000);   -- MoMo và VietQR không nhận đơn dưới 1.000 đ
  end if;
  return jsonb_build_object('ok', true, 'plan_code', g.goi, 'ma_ck', g.ma_ck, 'code', v_code,
    'price', g.gia, 'list_price', g.gia_goc, 'discount', g.gia - v_tien, 'final_amount', v_tien,
    'days', g.so_ngay, 'bonus_days', coalesce(m.bonus_days, 0), 'total_days', g.so_ngay + coalesce(m.bonus_days, 0));
end $$;

create or replace function public.validate_promo_code(code text, plan_code text)
returns jsonb language sql stable security definer set search_path = public as $$
  select case
    when (select auth.uid()) is null then jsonb_build_object('ok', false, 'ma', 'CHUA_DANG_NHAP')
    when nullif(btrim(coalesce($1, '')), '') is null then jsonb_build_object('ok', false, 'ma', 'MA_KHONG_DUNG')
    else public._tinh_don_vip((select auth.uid()), $2, $1) end;
$$;

create or replace function public._tao_don_vip(p_user uuid, p_goi text, p_code text default null)
returns jsonb language plpgsql security definer set search_path = public as $$
declare k jsonb; v uuid;
begin
  if not exists (select 1 from public.profiles where id = p_user) then return jsonb_build_object('ok', false, 'ma', 'KHONG_CO_HO_SO'); end if;
  k := public._tinh_don_vip(p_user, p_goi, p_code);
  if not (k ->> 'ok')::boolean then return k; end if;
  -- Mở lại hộp thanh toán với đúng lựa chọn cũ thì dùng lại đơn đang chờ.
  update public.vip_don set tao_luc = now() where id = (
    select id from public.vip_don where user_id = p_user and goi = p_goi and trang_thai = 'cho'
      and code is not distinct from (k ->> 'code') and so_tien = (k ->> 'final_amount')::int
      and so_ngay = (k ->> 'total_days')::int and tao_luc > now() - interval '7 days'
    order by tao_luc desc limit 1) returning id into v;
  if v is null then
    if (select count(*) from public.vip_don where user_id = p_user and tao_luc > now() - interval '1 hour') >= 30 then
      return jsonb_build_object('ok', false, 'ma', 'QUA_NHIEU_DON');
    end if;
    insert into public.vip_don (user_id, goi, code, so_tien, so_ngay)
      values (p_user, p_goi, k ->> 'code', (k ->> 'final_amount')::int, (k ->> 'total_days')::int) returning id into v;
  end if;
  return k || jsonb_build_object('don', v);
end $$;

create or replace function public.tao_don_vip(p_goi text, p_code text default null)
returns jsonb language sql security definer set search_path = public as $$
  select case when (select auth.uid()) is null then jsonb_build_object('ok', false, 'ma', 'CHUA_DANG_NHAP')
    else public._tao_don_vip((select auth.uid()), p_goi, p_code) end;
$$;

-- ═══ 4. Tiền về ═══
-- p_ma_ck: mã trong nội dung chuyển khoản. p_don: đơn cụ thể (MoMo); null thì tự tìm đơn chờ khớp số tiền.
create or replace function public.nhan_tien_vip(p_user uuid, p_ma_ck text, p_ref text, p_so_tien int, p_don uuid default null)
returns jsonb language plpgsql security definer set search_path = public as $$
declare g public.vip_goi; d public.vip_don; k jsonb; v_ly_do text;
begin
  perform pg_advisory_xact_lock(hashtext('vip:' || p_user::text));
  if exists (select 1 from public.vip_giao_dich where ref = p_ref) then
    return jsonb_build_object('ok', true, 'trung', true, 'vip_den', (select vip_den from public.profiles where id = p_user));
  end if;
  select * into g from public.vip_goi where ma_ck = p_ma_ck;
  if not found then v_ly_do := 'khong_co_goi';
  elsif g.mot_lan and exists (select 1 from public.vip_giao_dich where user_id = p_user and goi = g.goi) then v_ly_do := 'goi_da_dung';
  else
    if p_don is not null then
      select * into d from public.vip_don where id = p_don and user_id = p_user and goi = g.goi and trang_thai = 'cho' and so_tien <= p_so_tien for update;
    else
      select * into d from public.vip_don where user_id = p_user and goi = g.goi and trang_thai = 'cho'
        and so_tien <= p_so_tien and tao_luc > now() - interval '7 days'
        order by (so_tien = p_so_tien) desc, tao_luc desc limit 1 for update;
    end if;
    if d.id is null and p_so_tien < g.gia then v_ly_do := 'thieu_tien'; end if;
  end if;
  if v_ly_do is not null then
    insert into public.thanh_toan_treo (ref, user_id, noi_dung, so_tien, ly_do) values (p_ref, p_user, p_ma_ck, p_so_tien, v_ly_do) on conflict (ref) do nothing;
    return jsonb_build_object('ok', false, 'ly_do', v_ly_do, 'gia', g.gia);
  end if;
  k := public.gia_han_vip(p_user, p_ref, p_so_tien, coalesce(d.so_ngay, g.so_ngay), g.goi);
  if not coalesce((k ->> 'ok')::boolean, false) then return k; end if;
  if d.id is not null then
    update public.vip_don set trang_thai = 'da_tra', ref = p_ref, xong_luc = now() where id = d.id;
    if d.code is not null then update public.promo_codes set used_count = used_count + 1 where code = d.code; end if;
  end if;
  if g.sang_lap then
    update public.profiles set is_founding_member = true,
      founding_goi = case when founding_goi = 'VIP_365D' then founding_goi else g.goi end where id = p_user;
  end if;
  return k || jsonb_build_object('goi', g.goi, 'so_ngay', coalesce(d.so_ngay, g.so_ngay));
end $$;

-- ═══ 5. Hạn mức AI ═══
create or replace function public._dau_ngay_vn() returns timestamptz language sql stable as $$
  select date_trunc('day', now() at time zone 'Asia/Ho_Chi_Minh') at time zone 'Asia/Ho_Chi_Minh';
$$;
-- date_trunc('week') bắt đầu từ thứ Hai.
create or replace function public._dau_tuan_vn() returns timestamptz language sql stable as $$
  select date_trunc('week', now() at time zone 'Asia/Ho_Chi_Minh') at time zone 'Asia/Ho_Chi_Minh';
$$;

create table if not exists public.ai_han_muc (
  id       uuid primary key default gen_random_uuid(),
  user_id  uuid not null references auth.users(id) on delete cascade,
  loai     text not null check (loai in ('viet', 'noi')),
  khoa     text,                       -- một buổi thi / một bài: nhiều lời gọi AI vẫn là MỘT lượt
  muc      text[] not null default '{}',
  nguon    text not null check (nguon in ('tan_thu', 'tuan', 'ngay', 'goi_7n', 'cu')),
  luot_cu  bigint,                     -- dòng ai_luot đi kèm (VIP trước 326)
  luc      timestamptz not null default now()
);
create index if not exists ai_han_muc_nguoi on public.ai_han_muc (user_id, loai, luc desc);
alter table public.ai_han_muc enable row level security;
revoke all on public.ai_han_muc from anon, authenticated;

-- 'FREE' | 'VIP_CU' | mã gói. Đang có gói dài nào còn hạn thì dùng trần của gói dài, dù gói 7 ngày chưa hết.
create or replace function public._goi_hien_tai(p_user uuid)
returns text language sql stable security definer set search_path = public as $$
  select case
    when coalesce((select raw_app_meta_data ->> 'role' from auth.users where id = p_user), '') = 'prof' then 'VIP_CU'
    when not public.la_vip(p_user) then 'FREE'
    when (select vip_cu_den > now() from public.profiles where id = p_user) then 'VIP_CU'
    else coalesce(
      (select coalesce(goi, 'VIP_30D') from public.vip_giao_dich where user_id = p_user and not thu_hoi and vip_den > now()
        order by (goi is not distinct from 'VIP_7D'), vip_den desc limit 1), 'VIP_30D') end;
$$;

create or replace function public._han_muc_ai(p_user uuid, p_loai text)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare v_goi text := public._goi_hien_tai(p_user); g public.vip_goi; v_nguon text; v_tran int; v_da int; v_moi timestamptz; v_tu timestamptz;
begin
  if v_goi = 'FREE' then
    select count(*) into v_da from public.ai_han_muc where user_id = p_user and loai = p_loai and nguon = 'tan_thu';
    if v_da < 3 then v_nguon := 'tan_thu'; v_tran := 3;
    else
      v_nguon := 'tuan'; v_tran := 2; v_tu := public._dau_tuan_vn(); v_moi := v_tu + interval '7 days';
      select count(*) into v_da from public.ai_han_muc where user_id = p_user and loai = p_loai and nguon = 'tuan' and luc >= v_tu;
    end if;
  elsif v_goi = 'VIP_CU' then
    v_nguon := 'cu'; v_tran := 100; v_moi := public._dau_ngay_vn() + interval '1 day';
    select count(*) into v_da from public.ai_luot where user_id = p_user and ngay = public._ngay_vn();
  else
    select * into g from public.vip_goi where goi = v_goi;
    if g.viet_goi is not null then
      v_nguon := 'goi_7n'; v_tran := case p_loai when 'viet' then g.viet_goi else g.noi_goi end;
      select max(tu_luc) into v_tu from public.vip_giao_dich where user_id = p_user and goi = v_goi and not thu_hoi;
      select count(*) into v_da from public.ai_han_muc where user_id = p_user and loai = p_loai and nguon = 'goi_7n' and luc >= v_tu;
    else
      v_nguon := 'ngay'; v_tran := case p_loai when 'viet' then g.viet_ngay else g.noi_ngay end;
      v_moi := public._dau_ngay_vn() + interval '1 day';
      select count(*) into v_da from public.ai_han_muc where user_id = p_user and loai = p_loai and nguon = 'ngay' and luc >= public._dau_ngay_vn();
    end if;
  end if;
  return jsonb_build_object('goi', v_goi, 'nguon', v_nguon, 'tran', v_tran, 'da_dung', v_da, 'con', greatest(0, v_tran - v_da), 'moc_moi', v_moi);
end $$;

-- Dùng một lượt. Cùng p_khoa thì chỉ trừ lần đầu (buổi Nói gồm nhiều phần). p_muc: từng bài viết trong một lượt
-- làm; chấm bài thứ hai của lượt đó miễn phí, xin chấm LẠI cùng một bài thì là lượt mới.
create or replace function public.ai_dung(p_user uuid, p_loai text, p_khoa text default null, p_muc text default null)
returns jsonb language plpgsql security definer set search_path = public as $$
declare k jsonb; v uuid; v_cu bigint;
begin
  if p_loai not in ('viet', 'noi') then raise exception 'loai la: %', p_loai; end if;
  perform pg_advisory_xact_lock(hashtext('ai_luot:' || p_user::text));
  if p_khoa is not null then
    select id into v from public.ai_han_muc where user_id = p_user and loai = p_loai and khoa = p_khoa
      and (p_muc is null or not (p_muc = any (muc))) order by luc desc limit 1;
    if v is not null then
      if p_muc is not null then update public.ai_han_muc set muc = muc || p_muc where id = v; end if;
      return public._han_muc_ai(p_user, p_loai) || jsonb_build_object('ok', true, 'moi', false, 'id', v);
    end if;
  end if;
  k := public._han_muc_ai(p_user, p_loai);
  if (k ->> 'con')::int <= 0 then return k || jsonb_build_object('ok', false); end if;
  if k ->> 'nguon' = 'cu' then insert into public.ai_luot (user_id, ham) values (p_user, 'ai:' || p_loai) returning id into v_cu; end if;
  insert into public.ai_han_muc (user_id, loai, khoa, muc, nguon, luot_cu)
    values (p_user, p_loai, p_khoa, case when p_muc is null then '{}' else array[p_muc] end, k ->> 'nguon', v_cu) returning id into v;
  return k || jsonb_build_object('ok', true, 'moi', true, 'id', v, 'da_dung', (k ->> 'da_dung')::int + 1, 'con', (k ->> 'con')::int - 1);
end $$;

-- AI hỏng, không nghe rõ… thì trả lại lượt vừa trừ.
create or replace function public.ai_hoan(p_user uuid, p_id uuid)
returns void language plpgsql security definer set search_path = public as $$
declare v_cu bigint;
begin
  delete from public.ai_han_muc where id = p_id and user_id = p_user returning luot_cu into v_cu;
  if v_cu is not null then delete from public.ai_luot where id = v_cu and user_id = p_user; end if;
end $$;

-- ═══ 6. Lượt thi thử cả đề ═══
-- nhip_cuoi: lần cuối phòng thi còn mở (trình duyệt báo mỗi phút). NULL = lượt trước 326, không tính vào tuần.
alter table public.luot_thi add column if not exists nhip_cuoi timestamptz;

create or replace function public._luot_thi_tuan(p_user uuid)
returns int language sql stable security definer set search_path = public as $$
  select count(*)::int from public.luot_thi l
  where l.user_id = p_user and l.ky_nang is null and l.nhip_cuoi is not null and l.bat_dau >= public._dau_tuan_vn()
    and (l.nhip_cuoi - l.bat_dau >= interval '5 minutes'
      or exists (select 1 from public.attempts a where a.user_id = l.user_id and a.exam_id = l.exam_id and a.mode = 'exam'
                  and a.finished_at is not null and a.started_at >= l.bat_dau and a.started_at <= coalesce(l.ket_thuc, 'infinity'::timestamptz)));
$$;

create or replace function public.nhip_thi(p_luot uuid)
returns void language sql security definer set search_path = public as $$
  update public.luot_thi set nhip_cuoi = now() where id = p_luot and user_id = (select auth.uid()) and trang_thai = 'dang_lam';
$$;

-- Giữ tên cũ để tab chưa tải lại vẫn chạy; số trả về nay là của TUẦN.
create or replace function public.luot_thi_hom_nay()
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object('gioi_han', 2, 'da_dung', public._luot_thi_tuan((select auth.uid())), 'ky', 'tuan',
    'moc_moi', public._dau_tuan_vn() + interval '7 days',
    'khong_gioi_han', public.is_teacher() or public.la_vip((select auth.uid())),
    'vip', public.la_vip((select auth.uid())));
$$;

create or replace function public.bat_dau_thi(p_exam_id uuid, p_ky_nang text default null, p_che_do text default 'thuong')
returns jsonb language plpgsql security definer set search_path = public as $$
declare u uuid := auth.uid(); da int; v uuid;
begin
  if u is null then return jsonb_build_object('ok', false, 'ma', 'CHUA_DANG_NHAP'); end if;
  if p_ky_nang is not null and p_ky_nang not in ('CO', 'CE', 'PE', 'PO', 'MS') then
    return jsonb_build_object('ok', false, 'ma', 'KY_NANG_LA');
  end if;
  if coalesce(p_che_do, 'thuong') not in ('thuong', 'cuc_cang') then
    return jsonb_build_object('ok', false, 'ma', 'CHE_DO_LA');
  end if;
  if exists (select 1 from public.exams where id = p_exam_id and chi_vip)
     and not public.is_teacher() and not public.la_vip(u) then
    return jsonb_build_object('ok', false, 'ma', 'CAN_VIP');
  end if;
  perform pg_advisory_xact_lock(hashtext('luot_thi:' || u::text));
  da := public._luot_thi_tuan(u);
  if p_ky_nang is null and da >= 2 and not public.is_teacher() and not public.la_vip(u) then
    return jsonb_build_object('ok', false, 'ma', 'HET_LUOT', 'da_dung', da, 'gioi_han', 2, 'moc_moi', public._dau_tuan_vn() + interval '7 days');
  end if;
  update public.luot_thi set trang_thai = 'bo_do', ket_thuc = now() where user_id = u and trang_thai = 'dang_lam';
  insert into public.luot_thi (user_id, exam_id, ngay, ky_nang, che_do, nhip_cuoi)
    values (u, p_exam_id, public._ngay_vn(), p_ky_nang, coalesce(p_che_do, 'thuong'), now()) returning id into v;
  -- Chưa trừ lượt ở đây: lượt này chỉ được tính khi nộp một phần hoặc ở trong phòng từ 5 phút.
  return jsonb_build_object('ok', true, 'luot_id', v, 'da_dung', da, 'gioi_han', 2, 'mien_luot', p_ky_nang is not null,
    'ky', 'tuan', 'khong_gioi_han', public.is_teacher() or public.la_vip(u));
end $$;

create or replace function public.ket_thuc_thi(p_luot uuid, p_xong boolean)
returns jsonb language sql security definer set search_path = public as $$
  with s as (
    update public.luot_thi set trang_thai = case when p_xong then 'xong' else 'bo_do' end, ket_thuc = now(),
      nhip_cuoi = case when nhip_cuoi is null then null else now() end
    where id = p_luot and user_id = (select auth.uid()) and trang_thai = 'dang_lam' returning id)
  select jsonb_build_object('ok', true, 'so_dong', (select count(*) from s));
$$;

-- ═══ 7. Trình duyệt đọc ═══
create or replace function public.han_muc_cua_toi()
returns jsonb language sql stable security definer set search_path = public as $$
  select case when (select auth.uid()) is null then null else jsonb_build_object(
    'goi', public._goi_hien_tai((select auth.uid())),
    'vip', public.la_vip((select auth.uid())),
    'vip_den', (select vip_den from public.profiles where id = (select auth.uid())),
    'viet', public._han_muc_ai((select auth.uid()), 'viet'),
    'noi', public._han_muc_ai((select auth.uid()), 'noi'),
    'thi_ca_de', public.luot_thi_hom_nay()) end;
$$;

create or replace function public.toi_la_vip()
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object('vip', public.la_vip((select auth.uid())),
    'vip_den', (select vip_den from public.profiles where id = (select auth.uid())),
    'is_founding_member', coalesce((select is_founding_member from public.profiles where id = (select auth.uid())), false),
    'founding_goi', (select founding_goi from public.profiles where id = (select auth.uid())));
$$;

-- ═══ Quyền ═══ (thu đích danh anon, authenticated: xem CLAUDE.md, bẫy 022 và 024)
revoke all on function public.gia_han_vip(uuid, text, int, int, text) from public, anon, authenticated;
revoke all on function public._tinh_don_vip(uuid, text, text) from public, anon, authenticated;
revoke all on function public._tao_don_vip(uuid, text, text) from public, anon, authenticated;
revoke all on function public.nhan_tien_vip(uuid, text, text, int, uuid) from public, anon, authenticated;
revoke all on function public._goi_hien_tai(uuid) from public, anon, authenticated;
revoke all on function public._han_muc_ai(uuid, text) from public, anon, authenticated;
revoke all on function public.ai_dung(uuid, text, text, text) from public, anon, authenticated;
revoke all on function public.ai_hoan(uuid, uuid) from public, anon, authenticated;
revoke all on function public._luot_thi_tuan(uuid) from public, anon, authenticated;
grant execute on function public.gia_han_vip(uuid, text, int, int, text), public._tao_don_vip(uuid, text, text),
  public.nhan_tien_vip(uuid, text, text, int, uuid), public.ai_dung(uuid, text, text, text), public.ai_hoan(uuid, uuid) to service_role;
revoke all on function public.validate_promo_code(text, text) from public, anon;
revoke all on function public.tao_don_vip(text, text) from public, anon;
revoke all on function public.nhip_thi(uuid) from public, anon;
revoke all on function public.han_muc_cua_toi() from public, anon;
grant execute on function public.validate_promo_code(text, text), public.tao_don_vip(text, text), public.nhip_thi(uuid),
  public.han_muc_cua_toi() to authenticated;
