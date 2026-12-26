-- 332 (26/12, Kênh 3, Prompt 1/4): giáo viên làm đại sứ. Mã giới thiệu riêng, hoa hồng, rút tiền, mã quà VIP, đơn đăng ký.
--
-- Hoa hồng chỉ sinh ra ở MỘT chỗ: nhan_tien_vip, khi tiền đã về. Chờ 7 ngày (hoàn tiền xử lý trong 72 giờ) rồi mới dùng được.
-- Số dư KHÔNG lưu thành cột: luôn tính lại từ sổ hoa hồng trừ sổ chi, nên không có số nào để lệch. Trần 25 % ở CHECK (330).

alter table public.promo_codes add column teacher_id uuid unique references public.profiles(id) on delete cascade;

create table public.teacher_commissions (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null references public.profiles(id) on delete cascade,
  -- Học viên xoá tài khoản thì hoa hồng vẫn còn, chỉ mất tên người mua.
  student_id uuid references public.profiles(id) on delete set null,
  order_ref text not null unique,
  goi text not null,
  promo_code text,
  nguon text not null check (nguon in ('ma', 'lop')),
  so_tien int not null check (so_tien > 0),
  percent int not null check (percent between 0 and 25),
  amount int not null check (amount >= 0),
  status text not null default 'ghi' check (status in ('ghi', 'huy')),
  available_at timestamptz not null default now() + interval '7 days',
  created_at timestamptz not null default now()
);
create index teacher_commissions_gv on public.teacher_commissions (teacher_id, created_at desc);

-- Sổ chi: rút tiền mặt hoặc đổi mã quà.
create table public.teacher_payouts (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null references public.profiles(id) on delete cascade,
  kieu text not null check (kieu in ('rut', 'doi')),
  amount int not null check (amount > 0),
  status text not null check (status in ('cho', 'da_chuyen', 'tu_choi')),
  bank_name text, bank_account text, bank_holder text,
  ghi_chu text check (char_length(ghi_chu) <= 300),
  created_at timestamptz not null default now(),
  xong_luc timestamptz,
  check (kieu <> 'rut' or amount >= 200000)
);
create index teacher_payouts_gv on public.teacher_payouts (teacher_id, created_at desc);
create unique index teacher_payouts_mot_cho on public.teacher_payouts (teacher_id) where kieu = 'rut' and status = 'cho';

create table public.vip_qua (
  code text primary key check (code ~ '^QUA[A-Z0-9]{8}$'),
  teacher_id uuid not null references public.profiles(id) on delete cascade,
  payout_id uuid not null references public.teacher_payouts(id) on delete cascade,
  goi text not null references public.vip_goi(goi),
  used_by uuid references public.profiles(id) on delete set null,
  used_at timestamptz,
  created_at timestamptz not null default now()
);
create index vip_qua_gv on public.vip_qua (teacher_id, created_at desc);

create table public.teacher_applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete cascade,
  ho_ten text not null check (char_length(ho_ten) between 1 and 80),
  email text not null check (char_length(email) <= 200),
  dien_thoai text check (char_length(dien_thoai) <= 30),
  noi_day text check (char_length(noi_day) <= 200),
  gioi_thieu text check (char_length(gioi_thieu) <= 2000),
  status text not null default 'cho' check (status in ('cho', 'duyet', 'tu_choi')),
  ip text,
  created_at timestamptz not null default now(),
  xu_ly_luc timestamptz
);
create index teacher_applications_tt on public.teacher_applications (status, created_at desc);

do $$ declare t text; begin
  foreach t in array array['teacher_commissions', 'teacher_payouts', 'vip_qua', 'teacher_applications'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
    execute format('grant select on public.%I to authenticated', t);
  end loop;
end $$;
-- Giáo viên chỉ thấy sổ của chính mình; doanh thu chung (vip_don, vip_giao_dich) vẫn chỉ quản trị đọc.
create policy tcm_doc on public.teacher_commissions for select to authenticated using (public.is_teacher() or (teacher_id = (select auth.uid()) and (select public.la_doi_tac())));
create policy tpo_doc on public.teacher_payouts for select to authenticated using (public.is_teacher() or (teacher_id = (select auth.uid()) and (select public.la_doi_tac())));
create policy vq_doc on public.vip_qua for select to authenticated using (public.is_teacher() or (teacher_id = (select auth.uid()) and (select public.la_doi_tac())));
create policy tap_doc on public.teacher_applications for select to authenticated using (public.is_teacher());

create or replace function public._so_du_gv(p_gv uuid) returns jsonb
language sql stable security definer set search_path = public as $$
  with h as (select coalesce(sum(amount) filter (where available_at > now()), 0)::int as cho, coalesce(sum(amount) filter (where available_at <= now()), 0)::int as duoc
             from public.teacher_commissions where teacher_id = p_gv and status = 'ghi'),
       c as (select coalesce(sum(amount), 0)::int as chi from public.teacher_payouts where teacher_id = p_gv and status <> 'tu_choi')
  select jsonb_build_object('pending_balance', h.cho, 'available_balance', h.duoc - c.chi) from h, c;
$$;

-- Ai được hoa hồng: chủ của mã đã dùng; không dùng mã giáo viên thì giáo viên của lớp vào gần nhất, trong 60 ngày.
create or replace function public._ghi_hoa_hong(p_user uuid, p_code text, p_ref text, p_so_tien int, p_goi text) returns void
language plpgsql security definer set search_path = public as $$
declare v_gv uuid; v_nguon text := 'ma'; v_pt int;
begin
  select teacher_id into v_gv from public.promo_codes where code = p_code;
  if v_gv is null then
    v_nguon := 'lop';
    select c.teacher_id into v_gv from public.class_members m join public.teacher_classes c on c.id = m.class_id
      where m.student_id = p_user and m.status = 'active' and m.joined_at > now() - interval '60 days' and public._la_doi_tac(c.teacher_id)
      order by m.joined_at desc limit 1;
  end if;
  if v_gv is null or v_gv = p_user or p_so_tien <= 0 then return; end if;
  select commission_percent into v_pt from public.teacher_partner_profiles where user_id = v_gv and status = 'active';
  if v_pt is null then return; end if;
  insert into public.teacher_commissions (teacher_id, student_id, order_ref, goi, promo_code, nguon, so_tien, percent, amount)
    values (v_gv, p_user, p_ref, p_goi, case when v_nguon = 'ma' then p_code end, v_nguon, p_so_tien, v_pt, floor(p_so_tien * v_pt / 100.0)::int)
    on conflict (order_ref) do nothing;
end $$;

create or replace function public._tinh_don_vip(p_user uuid, p_goi text, p_code text)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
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
    if not found or not m.is_active or m.teacher_id = p_user then return jsonb_build_object('ok', false, 'ma', 'MA_KHONG_DUNG'); end if;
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
end $function$;

create or replace function public.nhan_tien_vip(p_user uuid, p_ma_ck text, p_ref text, p_so_tien integer, p_don uuid DEFAULT NULL::uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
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
  -- Hoa hồng hỏng thì học viên vẫn phải có VIP: bắt lỗi riêng, ghi vào khoản treo để quản trị thấy.
  begin
    perform public._ghi_hoa_hong(p_user, d.code, p_ref, p_so_tien, g.goi);
  exception when others then
    insert into public.thanh_toan_treo (ref, user_id, noi_dung, so_tien, ly_do) values ('hoa_hong:' || p_ref, p_user, p_ma_ck, p_so_tien, 'hoa_hong_loi') on conflict (ref) do nothing;
  end;
  return k || jsonb_build_object('goi', g.goi, 'so_ngay', coalesce(d.so_ngay, g.so_ngay));
end $function$;

create or replace function public.gv_thu_hoi_vip(p_user uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare v_co boolean;
begin
  if not public.is_teacher() then return jsonb_build_object('ok', false, 'ma', 'CHI_GIAO_VIEN'); end if;
  update public.profiles set vip_den = null, vip_cu_den = null where id = p_user;
  v_co := found;
  update public.teacher_commissions set status = 'huy' where order_ref in (select ref from public.vip_giao_dich where user_id = p_user and vip_den > now());
  update public.vip_giao_dich set thu_hoi = true where user_id = p_user and vip_den > now();
  -- Hoàn tiền: không còn lần mua gói sáng lập nào thì trả lại suất.
  if not exists (select 1 from public.vip_giao_dich d join public.vip_goi g on g.goi = d.goi
                 where d.user_id = p_user and g.sang_lap and not d.thu_hoi and d.so_tien > 0) then
    delete from public.founding_member where user_id = p_user;
    update public.profiles set is_founding_member = false, founding_goi = null where id = p_user and is_founding_member;
  end if;
  return jsonb_build_object('ok', v_co);
end $function$;

-- Mã của thầy cô mình đang học, chỉ khi mã còn dùng được với chính người hỏi. Hộp thanh toán tự điền.
create or replace function public.ma_gv_cua_toi() returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object('code', p.code, 'teacher', public._ten_nguoi(c.teacher_id), 'discount_percent', p.discount_percent, 'bonus_days', p.bonus_days)
  from public.class_members m join public.teacher_classes c on c.id = m.class_id and c.is_active
  join public.promo_codes p on p.teacher_id = c.teacher_id and p.is_active
  where m.student_id = (select auth.uid()) and m.status = 'active' and public._la_doi_tac(c.teacher_id)
    and (p.expires_at is null or p.expires_at > now()) and (p.max_uses is null or p.used_count < p.max_uses)
    and (select count(*) from public.vip_don d where d.user_id = (select auth.uid()) and d.code = p.code and d.trang_thai = 'da_tra') < p.max_per_user
  order by m.joined_at desc limit 1;
$$;

-- ───────────── Cổng đại sứ ─────────────
create or replace function public._gia_qua(p_goi text) returns int
language sql immutable set search_path = public as $$ select case p_goi when 'VIP_7D' then 20000 when 'VIP_30D' then 55000 end; $$;

create or replace function public.gv_dai_su() returns jsonb
language sql stable security definer set search_path = public as $$
  select case when not public.la_doi_tac() then jsonb_build_object('ok', false, 'ma', 'KHONG_CO_QUYEN') else
    (select jsonb_build_object('ok', true, 'ten', t.ten_hien_thi, 'code', t.promo_code, 'commission_percent', t.commission_percent,
        'uu_dai', (select jsonb_build_object('discount_percent', discount_percent, 'bonus_days', bonus_days) from public.promo_codes where code = t.promo_code),
        'bank', jsonb_build_object('bank_name', t.bank_name, 'bank_account', t.bank_account, 'bank_holder', t.bank_holder),
        'rut_toi_thieu', 200000, 'gia_qua', jsonb_build_object('VIP_7D', public._gia_qua('VIP_7D'), 'VIP_30D', public._gia_qua('VIP_30D')),
        'hoa_hong', coalesce((select jsonb_agg(to_jsonb(x)) from (select goi, nguon, so_tien, percent, amount, status, available_at, created_at from public.teacher_commissions where teacher_id = t.user_id order by created_at desc limit 100) x), '[]'::jsonb),
        'chi', coalesce((select jsonb_agg(to_jsonb(x)) from (select kieu, amount, status, ghi_chu, created_at, xong_luc from public.teacher_payouts where teacher_id = t.user_id order by created_at desc limit 100) x), '[]'::jsonb),
        'qua', coalesce((select jsonb_agg(to_jsonb(x)) from (select code, goi, used_at, created_at from public.vip_qua where teacher_id = t.user_id order by created_at desc limit 100) x), '[]'::jsonb))
        || public._so_du_gv(t.user_id)
     from public.teacher_partner_profiles t where t.user_id = (select auth.uid())) end;
$$;

create or replace function public.gv_luu_ngan_hang(p_bank_name text, p_bank_account text, p_bank_holder text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare v_stk text := regexp_replace(coalesce(p_bank_account, ''), '\s', '', 'g');
begin
  if not public.la_doi_tac() then return jsonb_build_object('ok', false, 'ma', 'KHONG_CO_QUYEN'); end if;
  if nullif(btrim(coalesce(p_bank_name, '')), '') is null or nullif(btrim(coalesce(p_bank_holder, '')), '') is null or v_stk !~ '^[A-Za-z0-9]{4,30}$' then
    return jsonb_build_object('ok', false, 'ma', 'NGAN_HANG_SAI'); end if;
  update public.teacher_partner_profiles set bank_name = left(btrim(p_bank_name), 60), bank_account = v_stk, bank_holder = left(btrim(p_bank_holder), 80) where user_id = auth.uid();
  return jsonb_build_object('ok', found);
end $$;

create or replace function public.gv_yeu_cau_rut(p_amount int) returns jsonb
language plpgsql security definer set search_path = public as $$
declare u uuid := auth.uid(); t public.teacher_partner_profiles; v uuid;
begin
  if not public.la_doi_tac() then return jsonb_build_object('ok', false, 'ma', 'KHONG_CO_QUYEN'); end if;
  perform pg_advisory_xact_lock(hashtext('hoa_hong:' || u::text));
  select * into t from public.teacher_partner_profiles where user_id = u;
  if t.bank_account is null then return jsonb_build_object('ok', false, 'ma', 'CHUA_CO_NGAN_HANG'); end if;
  if p_amount is null or p_amount < 200000 then return jsonb_build_object('ok', false, 'ma', 'DUOI_MUC_RUT'); end if;
  if exists (select 1 from public.teacher_payouts where teacher_id = u and kieu = 'rut' and status = 'cho') then return jsonb_build_object('ok', false, 'ma', 'DANG_CHO_RUT'); end if;
  if p_amount > (public._so_du_gv(u) ->> 'available_balance')::int then return jsonb_build_object('ok', false, 'ma', 'KHONG_DU_SO_DU'); end if;
  insert into public.teacher_payouts (teacher_id, kieu, amount, status, bank_name, bank_account, bank_holder)
    values (u, 'rut', p_amount, 'cho', t.bank_name, t.bank_account, t.bank_holder) returning id into v;
  return jsonb_build_object('ok', true, 'id', v) || public._so_du_gv(u);
end $$;

create or replace function public.gv_doi_ma_qua(p_goi text) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare u uuid := auth.uid(); v_gia int := public._gia_qua(p_goi); v uuid; v_ma text := 'QUA'; b bytea := gen_random_bytes(8);
begin
  if not public.la_doi_tac() then return jsonb_build_object('ok', false, 'ma', 'KHONG_CO_QUYEN'); end if;
  if v_gia is null then return jsonb_build_object('ok', false, 'ma', 'KHONG_CO_GOI'); end if;
  perform pg_advisory_xact_lock(hashtext('hoa_hong:' || u::text));
  if v_gia > (public._so_du_gv(u) ->> 'available_balance')::int then return jsonb_build_object('ok', false, 'ma', 'KHONG_DU_SO_DU'); end if;
  for i in 0..7 loop v_ma := v_ma || substr('ABCDEFGHJKMNPQRSTUVWXYZ23456789', 1 + get_byte(b, i) % 31, 1); end loop;
  insert into public.teacher_payouts (teacher_id, kieu, amount, status, xong_luc) values (u, 'doi', v_gia, 'da_chuyen', now()) returning id into v;
  insert into public.vip_qua (code, teacher_id, payout_id, goi) values (v_ma, u, v, p_goi);
  return jsonb_build_object('ok', true, 'code', v_ma, 'goi', p_goi) || public._so_du_gv(u);
end $$;

-- Học viên dùng mã quà. Đếm mã sai chung với mã lớp để không dò được.
create or replace function public.dung_ma_qua(p_code text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare u uuid := auth.uid(); q public.vip_qua; k jsonb; v_ngay int;
begin
  if not exists (select 1 from public.profiles where id = u and role = 'eleve') then return jsonb_build_object('ok', false, 'ma', 'CHI_HOC_SINH'); end if;
  if (select count(*) from public.lop_thu_ma where user_id = u and luc > now() - interval '1 hour') >= 20 then return jsonb_build_object('ok', false, 'ma', 'THU_QUA_NHIEU'); end if;
  perform pg_advisory_xact_lock(hashtext('vip:' || u::text));
  select * into q from public.vip_qua where code = upper(btrim(coalesce(p_code, ''))) for update;
  if q.code is null then insert into public.lop_thu_ma (user_id) values (u); return jsonb_build_object('ok', false, 'ma', 'MA_KHONG_DUNG'); end if;
  if q.used_at is not null then return jsonb_build_object('ok', false, 'ma', 'MA_DA_DUNG'); end if;
  if q.goi = 'VIP_7D' and exists (select 1 from public.vip_giao_dich where user_id = u and goi = 'VIP_7D') then return jsonb_build_object('ok', false, 'ma', 'GOI_DA_DUNG'); end if;
  select so_ngay into v_ngay from public.vip_goi where goi = q.goi;
  k := public.gia_han_vip(u, 'qua:' || q.code, 0, v_ngay, q.goi);
  if not coalesce((k ->> 'ok')::boolean, false) then return k; end if;
  update public.vip_qua set used_by = u, used_at = now() where code = q.code;
  return k || jsonb_build_object('goi', q.goi, 'so_ngay', v_ngay);
end $$;

-- ───────────── Đơn đăng ký ─────────────
-- Form công khai: 3 đơn mỗi ngày cho một email, 10 đơn mỗi giờ cho một IP (như gui_lien_he). Không trả lời email đã có tài khoản hay chưa.
create or replace function public.gui_don_giao_vien(p_ho_ten text, p_email text, p_dien_thoai text default null, p_noi_day text default null, p_gioi_thieu text default null) returns jsonb
language plpgsql security definer set search_path = public as $$
declare v_ip text; v_mail text := lower(btrim(coalesce(p_email, '')));
begin
  if nullif(btrim(coalesce(p_ho_ten, '')), '') is null then return jsonb_build_object('ok', false, 'ma', 'THIEU_TEN'); end if;
  if v_mail !~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$' or char_length(v_mail) > 200 then return jsonb_build_object('ok', false, 'ma', 'EMAIL_SAI'); end if;
  v_ip := nullif(split_part(coalesce(nullif(current_setting('request.headers', true), '')::json ->> 'x-forwarded-for', ''), ',', 1), '');
  if (select count(*) from public.teacher_applications where email = v_mail and created_at > now() - interval '1 day') >= 3
     or (v_ip is not null and (select count(*) from public.teacher_applications where ip = v_ip and created_at > now() - interval '1 hour') >= 10) then
    return jsonb_build_object('ok', false, 'ma', 'GUI_QUA_NHIEU');
  end if;
  insert into public.teacher_applications (user_id, ho_ten, email, dien_thoai, noi_day, gioi_thieu, ip)
    values ((select id from public.profiles where id = auth.uid()), left(btrim(p_ho_ten), 80), v_mail, nullif(left(btrim(coalesce(p_dien_thoai, '')), 30), ''),
            nullif(left(btrim(coalesce(p_noi_day, '')), 200), ''), nullif(left(btrim(coalesce(p_gioi_thieu, '')), 2000), ''), v_ip);
  return jsonb_build_object('ok', true);
end $$;

-- ───────────── Quản trị ─────────────
create or replace function public._cap_giao_vien(p_user uuid, p_ten text, p_ma text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare v_ma text := upper(btrim(coalesce(p_ma, ''))); v_role text;
begin
  if not public.la_quan_tri() then return jsonb_build_object('ok', false, 'ma', 'CHI_QUAN_TRI'); end if;
  select role into v_role from public.profiles where id = p_user;
  if v_role is null then return jsonb_build_object('ok', false, 'ma', 'CHUA_CO_TAI_KHOAN'); end if;
  if v_role in ('admin', 'prof') then return jsonb_build_object('ok', false, 'ma', 'LA_QUAN_TRI'); end if;
  if v_ma !~ '^[A-Z0-9]{3,20}$' or v_ma like 'QUA%' then return jsonb_build_object('ok', false, 'ma', 'MA_SAI_DANG'); end if;
  if char_length(btrim(coalesce(p_ten, ''))) not between 1 and 80 then return jsonb_build_object('ok', false, 'ma', 'THIEU_TEN'); end if;
  if exists (select 1 from public.promo_codes where code = v_ma and teacher_id is distinct from p_user) then return jsonb_build_object('ok', false, 'ma', 'MA_TRUNG'); end if;
  if exists (select 1 from public.promo_codes where teacher_id = p_user) then
    update public.promo_codes set code = v_ma, is_active = true where teacher_id = p_user;
  else
    insert into public.promo_codes (code, discount_percent, bonus_days, applicable_plans, max_per_user, teacher_id, ghi_chu)
      values (v_ma, 15, 7, array['VIP_30D', 'VIP_90D', 'VIP_365D'], 1, p_user, 'Mã giáo viên đối tác');
  end if;
  insert into public.teacher_partner_profiles (user_id, ten_hien_thi, promo_code, approved_by) values (p_user, btrim(p_ten), v_ma, auth.uid())
    on conflict (user_id) do update set status = 'active', ten_hien_thi = excluded.ten_hien_thi, promo_code = excluded.promo_code;
  update public.profiles set role = 'teacher' where id = p_user;
  update auth.users set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role":"teacher"}'::jsonb where id = p_user;
  return jsonb_build_object('ok', true, 'code', v_ma);
end $$;

-- Đơn gửi khi chưa đăng nhập thì tìm tài khoản theo email ĐÃ XÁC MINH; email chưa xác minh có thể do người khác đăng ký hộ.
create or replace function public.qt_duyet_don(p_don uuid, p_duyet boolean, p_ma text default null) returns jsonb
language plpgsql security definer set search_path = public as $$
declare a public.teacher_applications; k jsonb; v uuid;
begin
  if not public.la_quan_tri() then return jsonb_build_object('ok', false, 'ma', 'CHI_QUAN_TRI'); end if;
  select * into a from public.teacher_applications where id = p_don and status = 'cho' for update;
  if a.id is null then return jsonb_build_object('ok', false, 'ma', 'KHONG_THAY_DON'); end if;
  if p_duyet then
    v := coalesce(a.user_id, (select id from auth.users where lower(email) = a.email and email_confirmed_at is not null limit 1));
    if v is null then return jsonb_build_object('ok', false, 'ma', 'CHUA_CO_TAI_KHOAN'); end if;
    k := public._cap_giao_vien(v, a.ho_ten, p_ma);
    if not (k ->> 'ok')::boolean then return k; end if;
  end if;
  update public.teacher_applications set status = case when p_duyet then 'duyet' else 'tu_choi' end, xu_ly_luc = now(), user_id = coalesce(user_id, v) where id = a.id;
  return coalesce(k, jsonb_build_object('ok', true));
end $$;

create or replace function public.qt_cap_giao_vien(p_username text, p_ten text, p_ma text) returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  if not public.la_quan_tri() then return jsonb_build_object('ok', false, 'ma', 'CHI_QUAN_TRI'); end if;
  return public._cap_giao_vien((select id from public.profiles where username = lower(ltrim(btrim(coalesce(p_username, '')), '@'))), p_ten, p_ma);
end $$;

-- Ngưng hợp tác: mất quyền giáo viên và VIP giáo viên ngay, mã giới thiệu tắt, lớp còn nguyên để mở lại được. Tiền đã có vẫn nằm trong sổ.
create or replace function public.qt_dat_doi_tac(p_user uuid, p_active boolean, p_percent int default null) returns jsonb
language plpgsql security definer set search_path = public as $$
declare v_role text := case when p_active then 'teacher' else 'eleve' end; v_pt int;
begin
  if not public.la_quan_tri() then return jsonb_build_object('ok', false, 'ma', 'CHI_QUAN_TRI'); end if;
  if p_percent is not null and p_percent not between 0 and 25 then return jsonb_build_object('ok', false, 'ma', 'PHAN_TRAM'); end if;
  update public.teacher_partner_profiles set status = case when p_active then 'active' else 'suspended' end, commission_percent = coalesce(p_percent, commission_percent)
    where user_id = p_user returning commission_percent into v_pt;
  if not found then return jsonb_build_object('ok', false, 'ma', 'KHONG_THAY_DOI_TAC'); end if;
  update public.promo_codes set is_active = p_active where teacher_id = p_user;
  update public.profiles set role = v_role where id = p_user and role in ('eleve', 'teacher');
  update auth.users set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || jsonb_build_object('role', v_role) where id = p_user and coalesce(raw_app_meta_data ->> 'role', 'eleve') in ('eleve', 'teacher');
  return jsonb_build_object('ok', true, 'status', case when p_active then 'active' else 'suspended' end, 'commission_percent', v_pt);
end $$;

-- Bấm sau khi đã chuyển khoản tay (hoặc từ chối: tiền quay lại số dư).
create or replace function public.qt_xu_ly_rut(p_id uuid, p_da_chuyen boolean, p_ghi_chu text default null) returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  if not public.la_quan_tri() then return jsonb_build_object('ok', false, 'ma', 'CHI_QUAN_TRI'); end if;
  update public.teacher_payouts set status = case when p_da_chuyen then 'da_chuyen' else 'tu_choi' end, xong_luc = now(), ghi_chu = nullif(left(btrim(coalesce(p_ghi_chu, '')), 300), '')
    where id = p_id and kieu = 'rut' and status = 'cho';
  return jsonb_build_object('ok', found);
end $$;

create or replace function public.qt_kenh_giao_vien() returns jsonb
language sql stable security definer set search_path = public as $$
  select case when not public.la_quan_tri() then jsonb_build_object('ok', false, 'ma', 'CHI_QUAN_TRI') else jsonb_build_object('ok', true,
    'don', coalesce((select jsonb_agg(to_jsonb(a) - 'ip' || jsonb_build_object('co_tai_khoan', a.user_id is not null or exists (select 1 from auth.users u where lower(u.email) = a.email and u.email_confirmed_at is not null)) order by a.status = 'cho' desc, a.created_at desc)
        from (select * from public.teacher_applications order by status = 'cho' desc, created_at desc limit 100) a), '[]'::jsonb),
    'doi_tac', coalesce((select jsonb_agg(jsonb_build_object('user_id', t.user_id, 'ten', t.ten_hien_thi, 'username', p.username, 'status', t.status, 'code', t.promo_code, 'commission_percent', t.commission_percent, 'created_at', t.created_at,
          'so_lop', (select count(*) from public.teacher_classes c where c.teacher_id = t.user_id),
          'so_hs', (select count(distinct m.student_id) from public.class_members m join public.teacher_classes c on c.id = m.class_id where c.teacher_id = t.user_id and m.status = 'active'))
          || public._so_du_gv(t.user_id) order by t.created_at desc)
        from public.teacher_partner_profiles t join public.profiles p on p.id = t.user_id), '[]'::jsonb),
    'rut', coalesce((select jsonb_agg(to_jsonb(r) - 'teacher_id' || jsonb_build_object('ten', public._ten_nguoi(r.teacher_id)) order by r.status = 'cho' desc, r.created_at desc)
        from (select * from public.teacher_payouts where kieu = 'rut' order by status = 'cho' desc, created_at desc limit 100) r), '[]'::jsonb)) end;
$$;

do $$ declare f record; begin
  for f in select oid::regprocedure as s, proname as n from pg_proc where pronamespace = 'public'::regnamespace and proname in (
    '_so_du_gv', '_ghi_hoa_hong', '_gia_qua', '_cap_giao_vien', 'ma_gv_cua_toi', 'gv_dai_su', 'gv_luu_ngan_hang', 'gv_yeu_cau_rut', 'gv_doi_ma_qua', 'dung_ma_qua',
    'gui_don_giao_vien', 'qt_duyet_don', 'qt_cap_giao_vien', 'qt_dat_doi_tac', 'qt_xu_ly_rut', 'qt_kenh_giao_vien') loop
    execute format('revoke all on function %s from public, anon, authenticated', f.s);
    execute format('grant execute on function %s to service_role', f.s);
    if f.n !~ '^_' then execute format('grant execute on function %s to authenticated', f.s); end if;
    if f.n = 'gui_don_giao_vien' then execute format('grant execute on function %s to anon', f.s); end if;
  end loop;
end $$;
