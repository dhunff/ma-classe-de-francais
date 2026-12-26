/* 328 (26/12/2026, chủ dự án « Prompt XP-1/2 »): ví XP hai số, túi Đá Đóng Băng, đổi quà bằng XP.
 *
 * XP: `xp_balance` vẫn là số dư tiêu được, KHÔNG dòng nào bị sửa. `spendable_xp` là cột SINH RA từ nó (cùng một
 *   số, không thể lệch). `lifetime_xp` = tổng đã kiếm, chỉ tăng; khởi tạo từ sổ cái nên XP đã đổi quà trước đây
 *   cũng được tính. Lịch sử là `xp_so_cai` thêm `item_code`; `xp_transactions` là khung nhìn trên nó.
 * Đá Đóng Băng: thay « 5 ngày mỗi tháng » bằng túi đá (1 viên tặng, tối đa 3). Trước khi đổi luật, mọi chuỗi đang có
 *   được chốt theo luật cũ vào `chuoi_dong_bang`, nên không chuỗi nào đứt vì migration này.
 * Đổi quà: `redeem_xp_item`. XP không đổi ra tiền, ngày VIP hay mã giảm giá. */

/* ── 1. Chốt mọi chuỗi đang có bằng LUẬT CŨ (hàm cũ còn nguyên ở dòng này) ── */
do $$ begin perform public._chuoi_tinh(id, true) from public.profiles; end $$;

/* ── 2. Cột ── */
alter table public.profiles
  add column lifetime_xp int not null default 0,
  add column spendable_xp int generated always as (xp_balance) stored,
  add column streak_freezes int not null default 1 constraint profiles_da_trong_tui check (streak_freezes between 0 and 3),
  add column da_hoi_thang date,       -- tháng gần nhất đã xét hồi đá
  add column chuoi_xet_den date,      -- mọi ngày trước ngày này đã xét xong (đã tiêu đá hoặc đã đứt)
  add column chuoi_dut_tu date,       -- lần đứt gần nhất: ngày lỡ đầu tiên
  add column chuoi_dut_ngay date,     --                   ngày làm chuỗi đứt (ngày lỡ mà túi hết đá)
  add column chuoi_dut_dai int,       --                   chuỗi dài bao nhiêu trước khi đứt
  add column bonus_po_credits int not null default 0 constraint profiles_ve_noi check (bonus_po_credits >= 0),
  add column bonus_pe_credits int not null default 0 constraint profiles_ve_viet check (bonus_pe_credits >= 0),
  add column unlock_credits int not null default 0 constraint profiles_ve_mo check (unlock_credits >= 0),
  add column khung_deo text,
  add column danh_hieu_deo text;

update public.profiles p set
  lifetime_xp = greatest(p.xp_balance, coalesce((select sum(s.delta) from public.xp_so_cai s where s.user_id = p.id and s.delta > 0), 0)),
  chuoi_xet_den = public._ngay_vn(),
  da_hoi_thang = date_trunc('month', public._ngay_vn())::date;

-- Đường cộng XP nào quên cộng lifetime_xp thì hỏng ngay tại đây, không trôi im lặng.
alter table public.profiles add constraint profiles_lifetime_du check (lifetime_xp >= xp_balance);

alter table public.xp_so_cai add column item_code text;
alter table public.xp_so_cai drop constraint xp_so_cai_ly_do_check;
alter table public.xp_so_cai add constraint xp_so_cai_ly_do_check
  check (ly_do in ('hoan_thanh_bai', 'doi_bai', 'qua_man_lo_trinh', 'diem_danh', 'moc_chuoi', 'tro_choi', 'bai_nho', 'doi_qua'));
create index xp_so_cai_mon on public.xp_so_cai (user_id, item_code, created_at) where item_code is not null;

create view public.xp_transactions with (security_invoker = true) as
  select id, user_id, case when delta > 0 then 'earn' else 'spend' end as type, abs(delta) as amount,
         item_code, ly_do as reason, ref, created_at
    from public.xp_so_cai where delta <> 0;
revoke all on public.xp_transactions from public, anon, authenticated;
grant select on public.xp_transactions to authenticated;

/* Quà giữ vĩnh viễn (khung và danh hiệu đi cùng một mã). */
create table public.xp_vat_pham (
  user_id uuid not null references public.profiles(id) on delete cascade,
  item_code text not null,
  mua_luc timestamptz not null default now(),
  primary key (user_id, item_code));
alter table public.xp_vat_pham enable row level security;
revoke all on public.xp_vat_pham from public, anon, authenticated;
grant select on public.xp_vat_pham to authenticated;
create policy xp_vat_pham_doc on public.xp_vat_pham for select to authenticated
  using (user_id = (select auth.uid()) or public.is_teacher());

alter table public.ai_han_muc drop constraint ai_han_muc_nguon_check;
alter table public.ai_han_muc add constraint ai_han_muc_nguon_check
  check (nguon in ('tan_thu', 'tuan', 'ngay', 'goi_7n', 'cu', 've'));
alter table public.luot_thi add column bang_ve boolean not null default false;

/* ── 3. Danh mục: giá và giới hạn, phải khớp src/shared/tiemQua.js (check:tiemqua) ── */
create table public.xp_mon (
  item_code text primary key,
  nhom text not null check (nhom in ('chuoi', 've', 'khung')),
  gia int not null check (gia > 0),
  toi_da int,
  ky text check (ky in ('tuan', 'thang')),
  check ((toi_da is null) = (ky is null)));
insert into public.xp_mon values
  ('STREAK_FREEZE_1',  'chuoi', 120,  null, null),
  ('STREAK_REPAIR_24H','chuoi', 350,  1, 'thang'),
  ('EXTRA_PO_1',       've',    180,  2, 'tuan'),
  ('EXTRA_PE_1',       've',    150,  2, 'tuan'),
  ('UNLOCK_LESSON_1',  've',    100,  3, 'tuan'),
  ('FRAME_BERET',      'khung', 400,  null, null),
  ('FRAME_LAUREAT',    'khung', 800,  null, null),
  ('FRAME_MAITRE',     'khung', 1500, null, null),
  ('FRAME_LEGENDE',    'khung', 3000, null, null);
alter table public.xp_mon enable row level security;
revoke all on public.xp_mon from public, anon, authenticated;
grant select on public.xp_mon to anon, authenticated;
create policy xp_mon_doc on public.xp_mon for select to anon, authenticated using (true);

/* Cấp bậc theo TỔNG đã kiếm. Không phải trình độ tiếng Pháp. */
create function public.xp_cap_bac(p_tong int) returns text language sql immutable as $$
  select case when p_tong >= 9000 then 'C2' when p_tong >= 5000 then 'C1' when p_tong >= 2500 then 'B2'
              when p_tong >= 1200 then 'B1' when p_tong >= 500 then 'A2' when p_tong >= 150 then 'A1' else 'A0' end
$$;

/* Đồng giá: mọi bài trả phí mở bằng XP đều bằng giá một vé. */
create or replace function public.gia_xp(p_meta jsonb) returns int language sql stable set search_path = public as $$
  select gia from public.xp_mon where item_code = 'UNLOCK_LESSON_1'
$$;

/* ── 4. Cộng XP: cả hai số cùng lúc (trần, lý do, sổ cái giữ nguyên) ── */
create or replace function public.cong_xp(p_uid uuid, p_muon integer, p_ly_do text, p_ref text, p_mien_tran boolean default false)
returns integer language plpgsql security definer set search_path to 'public' as $$
declare
  v_ngay timestamptz := public._dau_ngay_vn();
  v_tuan timestamptz := public._dau_tuan_vn();
  v_cho int;
begin
  if p_uid is null or coalesce(p_muon, 0) <= 0 then return 0; end if;
  -- Khoá dòng hồ sơ: hai lần cộng cùng lúc không cùng đọc một "đã nhận" cũ.
  perform 1 from public.profiles where id = p_uid for update;
  if not found then return 0; end if;
  if p_mien_tran then
    v_cho := p_muon;
  else
    v_cho := greatest(0, least(p_muon,
      (public.xp_tran()->>'ngay')::int - public._xp_da_nhan(p_uid, v_ngay),
      (public.xp_tran()->>'tuan')::int - public._xp_da_nhan(p_uid, v_tuan)));
  end if;
  if v_cho > 0 then
    update public.profiles set xp_balance = xp_balance + v_cho, lifetime_xp = lifetime_xp + v_cho where id = p_uid;
  end if;
  insert into public.xp_so_cai (user_id, delta, ly_do, ref, bi_cat) values (p_uid, v_cho, p_ly_do, p_ref, p_muon - v_cho);
  return v_cho;
end $$;

/* ── 5. Chuỗi ngày với túi đá ──
 * Xét từng quãng nghỉ theo thứ tự thời gian, từ `chuoi_xet_den` tới hôm qua. Đủ đá cho CẢ quãng thì tiêu, thiếu thì
 * chuỗi đứt và giữ nguyên đá. Tháng mới mà túi 0 thì có lại 1 viên. p_ghi = false chỉ tính thử, không ghi gì. */
create or replace function public._chuoi_tinh(p_uid uuid, p_ghi boolean default false)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare
  hom_nay date := public._ngay_vn();
  h public.profiles; ds date[]; dau date; da date[]; moi date[] := '{}'; bang date[] := '{}';
  d date; a date; b date; x date; hong date; noi boolean;
  tui int; thang date; tui2 int; thang2 date; n int := 0;
  dut_tu date; dut_ngay date; dut_dai int;
begin
  if p_ghi then select * into h from public.profiles where id = p_uid for update;
  else select * into h from public.profiles where id = p_uid; end if;
  select array_agg(distinct s.x), min(s.x) into ds, dau from (
    select (t.finished_at at time zone 'Asia/Ho_Chi_Minh')::date x
      from public.attempts t where t.user_id = p_uid and t.finished_at is not null
    union all select nh.ngay from public.ngay_hoc nh where nh.user_id = p_uid) s;
  ds := coalesce(ds, '{}');
  select coalesce(array_agg(ngay), '{}') into da from public.chuoi_dong_bang where user_id = p_uid;

  tui := coalesce(h.streak_freezes, 0);
  thang := coalesce(h.da_hoi_thang, date_trunc('month', coalesce(h.chuoi_xet_den, dau, hom_nay))::date);
  dut_tu := h.chuoi_dut_tu; dut_ngay := h.chuoi_dut_ngay; dut_dai := h.chuoi_dut_dai;

  d := coalesce(h.chuoi_xet_den, dau, hom_nay);
  while d < hom_nay loop
    a := d; b := d;
    if not (d = any(ds) or d = any(da)) then
      while b + 1 < hom_nay and not (b + 1 = any(ds) or b + 1 = any(da)) loop b := b + 1; end loop;
      noi := a - 1 = any(ds) or a - 1 = any(da);
      hong := null; tui2 := tui; thang2 := thang;
      if noi then
        x := a;
        while x <= b loop
          if date_trunc('month', x)::date > thang2 then thang2 := date_trunc('month', x)::date; tui2 := greatest(tui2, 1); end if;
          if tui2 = 0 then hong := x; exit; end if;
          tui2 := tui2 - 1; x := x + 1;
        end loop;
        if hong is null then
          tui := tui2; thang := thang2;
          moi := moi || array(select generate_series(a, b, interval '1 day')::date);
          da := da || moi;
        else
          dut_tu := a; dut_ngay := hong; dut_dai := 0; x := a - 1;
          while x = any(ds) or x = any(da) loop
            if x = any(ds) then dut_dai := dut_dai + 1; end if;
            x := x - 1;
          end loop;
        end if;
      end if;
    end if;
    if date_trunc('month', b)::date > thang then thang := date_trunc('month', b)::date; tui := greatest(tui, 1); end if;
    d := b + 1;
  end loop;
  if date_trunc('month', hom_nay)::date > thang then thang := date_trunc('month', hom_nay)::date; tui := greatest(tui, 1); end if;

  if p_ghi and h.id is not null then
    if array_length(moi, 1) > 0 then
      insert into public.chuoi_dong_bang (user_id, ngay) select p_uid, m from unnest(moi) m on conflict do nothing;
    end if;
    if (tui, thang, hom_nay, dut_ngay) is distinct from (h.streak_freezes, h.da_hoi_thang, h.chuoi_xet_den, h.chuoi_dut_ngay) then
      update public.profiles set streak_freezes = tui, da_hoi_thang = thang, chuoi_xet_den = hom_nay,
        chuoi_dut_tu = dut_tu, chuoi_dut_ngay = dut_ngay, chuoi_dut_dai = dut_dai where id = p_uid;
    end if;
  end if;

  d := case when hom_nay = any(ds) then hom_nay else hom_nay - 1 end;
  while d = any(ds) or d = any(da) loop
    if d = any(ds) then n := n + 1; else bang := bang || d; end if;
    d := d - 1;
  end loop;
  if n = 0 then bang := '{}'; end if;

  return jsonb_build_object('chuoi', n, 'da', tui,
    'dong_bang', coalesce((select jsonb_agg(to_char(y, 'YYYY-MM-DD') order by y) from unnest(bang) y), '[]'::jsonb),
    'dut_tu', dut_tu, 'dut_ngay', dut_ngay, 'dut_dai', dut_dai);
end $$;

/* Chuỗi vừa đứt mà còn sửa được: ngày làm đứt phải là HÔM QUA (đứt lúc 0 giờ, còn sửa tới hết hôm nay = 24 giờ). */
create function public._chuoi_sua(p_uid uuid) returns jsonb
language sql stable security definer set search_path to 'public' as $$
  select jsonb_build_object('dai', chuoi_dut_dai, 'den', (chuoi_dut_ngay + 2)::timestamp at time zone 'Asia/Ho_Chi_Minh')
    from public.profiles
   where id = p_uid and chuoi_dut_dai >= 5 and chuoi_dut_ngay = public._ngay_vn() - 1
$$;

create or replace function public.get_student_streak()
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare
  nguoi uuid := auth.uid();
  hom_nay date := public._ngay_vn();
  ds date[]; thu_hai date; kq jsonb; tuan jsonb; tuan_bang jsonb;
begin
  if nguoi is null then raise exception 'chưa đăng nhập' using errcode = '42501'; end if;
  kq := public._chuoi_tinh(nguoi, true);
  select array_agg(distinct x) into ds from (
    select (a.finished_at at time zone 'Asia/Ho_Chi_Minh')::date x
      from attempts a where a.user_id = nguoi and a.finished_at is not null
    union all select h.ngay from ngay_hoc h where h.user_id = nguoi
  ) s;
  thu_hai := hom_nay - (extract(isodow from hom_nay)::int - 1);
  select jsonb_agg(coalesce((thu_hai + i) = any(ds), false) order by i),
         jsonb_agg((kq -> 'dong_bang') ? to_char(thu_hai + i, 'YYYY-MM-DD') order by i)
    into tuan, tuan_bang
    from generate_series(0, 6) as i;
  return jsonb_build_object(
    'current_streak', (kq ->> 'chuoi')::int,
    'weekly_status',  tuan,
    'weekly_frozen',  tuan_bang,
    'freeze_left',    (kq ->> 'da')::int,
    'max_streak_freezes', 3,
    'freeze_per_month', 3,   -- bản web cũ đọc tên này làm số ô trong túi
    'repair',         public._chuoi_sua(nguoi),
    'today_index',    extract(isodow from hom_nay)::int - 1,
    'today',          hom_nay
  );
end $$;

/* ── 6. Vé AI: hết lượt miễn phí của tuần thì dùng vé ── */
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
  return jsonb_build_object('goi', v_goi, 'nguon', v_nguon, 'tran', v_tran, 'da_dung', v_da, 'con', greatest(0, v_tran - v_da), 'moc_moi', v_moi, 've', v_ve);
end $$;

create function public._ve_ai(p_user uuid, p_loai text, p_them int) returns void
language sql security definer set search_path to 'public' as $$
  update public.profiles set
    bonus_pe_credits = bonus_pe_credits + case when p_loai = 'viet' then p_them else 0 end,
    bonus_po_credits = bonus_po_credits + case when p_loai = 'noi' then p_them else 0 end
  where id = p_user
$$;

create or replace function public.ai_dung(p_user uuid, p_loai text, p_khoa text default null, p_muc text default null)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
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
  if k ->> 'nguon' = 've' then perform public._ve_ai(p_user, p_loai, -1); end if;
  insert into public.ai_han_muc (user_id, loai, khoa, muc, nguon, luot_cu)
    values (p_user, p_loai, p_khoa, case when p_muc is null then '{}' else array[p_muc] end, k ->> 'nguon', v_cu) returning id into v;
  return k || jsonb_build_object('ok', true, 'moi', true, 'id', v, 'da_dung', (k ->> 'da_dung')::int + 1, 'con', (k ->> 'con')::int - 1);
end $$;

create or replace function public.ai_hoan(p_user uuid, p_id uuid)
returns void language plpgsql security definer set search_path to 'public' as $$
declare v public.ai_han_muc;
begin
  delete from public.ai_han_muc where id = p_id and user_id = p_user returning * into v;
  if v.luot_cu is not null then delete from public.ai_luot where id = v.luot_cu and user_id = p_user; end if;
  if v.nguon = 've' then perform public._ve_ai(p_user, v.loai, 1); end if;
end $$;

/* ── 7. Vé mở khoá dùng cho lượt thi cả đề ──
 * Hết 2 lượt của tuần thì bắt đầu thi sẽ giữ một vé. Lượt không đủ điều kiện tính (chưa nộp phần nào, chưa đủ 5 phút)
 * thì vé trở về túi. */
create function public._luot_thi_tinh(l public.luot_thi) returns boolean
language sql stable security definer set search_path to 'public' as $$
  select l.nhip_cuoi - l.bat_dau >= interval '5 minutes'
      or exists (select 1 from public.attempts a where a.user_id = l.user_id and a.exam_id = l.exam_id and a.mode = 'exam'
                  and a.finished_at is not null and a.started_at >= l.bat_dau and a.started_at <= coalesce(l.ket_thuc, 'infinity'::timestamptz))
$$;
create or replace function public._luot_thi_tuan(p_user uuid) returns integer
language sql stable security definer set search_path to 'public' as $$
  select count(*)::int from public.luot_thi l
  where l.user_id = p_user and l.ky_nang is null and not l.bang_ve and l.nhip_cuoi is not null and l.bat_dau >= public._dau_tuan_vn()
    and public._luot_thi_tinh(l);
$$;
-- Vé đang bị giữ bởi một lượt đã bỏ (đóng, hoặc ngừng báo nhịp 3 phút) mà không được tính.
create function public._ve_tra_lai(p_user uuid) returns setof uuid
language sql stable security definer set search_path to 'public' as $$
  select l.id from public.luot_thi l
   where l.user_id = p_user and l.bang_ve and not coalesce(public._luot_thi_tinh(l), false)
     and (l.trang_thai <> 'dang_lam' or l.nhip_cuoi < now() - interval '3 minutes')
$$;
create function public._ve_con(p_user uuid) returns int
language sql stable security definer set search_path to 'public' as $$
  select coalesce((select unlock_credits from public.profiles where id = p_user), 0)
       + (select count(*) from public._ve_tra_lai(p_user))::int
$$;
create function public._ve_quyet_toan(p_user uuid) returns int
language plpgsql security definer set search_path to 'public' as $$
declare v int;
begin
  perform 1 from public.profiles where id = p_user for update;
  update public.luot_thi set bang_ve = false where id in (select public._ve_tra_lai(p_user));
  get diagnostics v = row_count;
  update public.profiles set unlock_credits = unlock_credits + v where id = p_user returning unlock_credits into v;
  return coalesce(v, 0);
end $$;

create or replace function public.luot_thi_hom_nay() returns jsonb
language sql stable security definer set search_path to 'public' as $$
  select jsonb_build_object('gioi_han', 2, 'da_dung', public._luot_thi_tuan((select auth.uid())), 'ky', 'tuan',
    'moc_moi', public._dau_tuan_vn() + interval '7 days',
    've', public._ve_con((select auth.uid())),
    'khong_gioi_han', public.is_teacher() or public.la_vip((select auth.uid())),
    'vip', public.la_vip((select auth.uid())));
$$;

create or replace function public.bat_dau_thi(p_exam_id uuid, p_ky_nang text default null, p_che_do text default 'thuong')
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare u uuid := auth.uid(); da int; v uuid; v_ve boolean := false;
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
    if public._ve_quyet_toan(u) <= 0 then
      return jsonb_build_object('ok', false, 'ma', 'HET_LUOT', 'da_dung', da, 'gioi_han', 2, 'moc_moi', public._dau_tuan_vn() + interval '7 days');
    end if;
    update public.profiles set unlock_credits = unlock_credits - 1 where id = u;
    v_ve := true;
  end if;
  update public.luot_thi set trang_thai = 'bo_do', ket_thuc = now() where user_id = u and trang_thai = 'dang_lam';
  insert into public.luot_thi (user_id, exam_id, ngay, ky_nang, che_do, nhip_cuoi, bang_ve)
    values (u, p_exam_id, public._ngay_vn(), p_ky_nang, coalesce(p_che_do, 'thuong'), now(), v_ve) returning id into v;
  -- Chưa trừ lượt ở đây: lượt này chỉ được tính khi nộp một phần hoặc ở trong phòng từ 5 phút.
  return jsonb_build_object('ok', true, 'luot_id', v, 'da_dung', da, 'gioi_han', 2, 'mien_luot', p_ky_nang is not null,
    'ky', 'tuan', 'bang_ve', v_ve, 'khong_gioi_han', public.is_teacher() or public.la_vip(u));
end $$;

/* ── 8. Tiệm quà ── */
-- Đã mua món này mấy lần trong tuần / tháng này (giờ VN).
create function public._xp_da_mua(p_uid uuid, p_mon text, p_ky text) returns int
language sql stable security definer set search_path to 'public' as $$
  select count(*)::int from public.xp_so_cai where user_id = p_uid and item_code = p_mon and delta < 0
    and created_at >= case p_ky when 'tuan' then public._dau_tuan_vn()
                                else date_trunc('month', now() at time zone 'Asia/Ho_Chi_Minh') at time zone 'Asia/Ho_Chi_Minh' end
$$;

create function public.vi_xp_cua_toi() returns jsonb
language plpgsql security definer set search_path to 'public' as $$
declare u uuid := auth.uid(); h public.profiles; k jsonb;
begin
  if u is null then return null; end if;
  k := public._chuoi_tinh(u, true);
  select * into h from public.profiles where id = u;
  if h.id is null then return null; end if;
  return jsonb_build_object(
    'lifetime_xp', h.lifetime_xp, 'spendable_xp', h.spendable_xp, 'cap_bac', public.xp_cap_bac(h.lifetime_xp),
    'chuoi', (k ->> 'chuoi')::int, 'streak_freezes', h.streak_freezes, 'max_streak_freezes', 3, 'sua_chuoi', public._chuoi_sua(u),
    'bonus_po_credits', h.bonus_po_credits, 'bonus_pe_credits', h.bonus_pe_credits, 'unlock_credits', public._ve_con(u),
    'vip', public.la_vip(u) or public.is_teacher(),
    'khung', h.khung_deo, 'danh_hieu', h.danh_hieu_deo,
    'da_co', (select coalesce(jsonb_agg(item_code order by mua_luc), '[]'::jsonb) from public.xp_vat_pham where user_id = u),
    'da_mua', (select jsonb_object_agg(item_code, public._xp_da_mua(u, item_code, ky)) from public.xp_mon where ky is not null));
end $$;

create function public.redeem_xp_item(p_item_code text) returns jsonb
language plpgsql security definer set search_path to 'public' as $$
declare u uuid := auth.uid(); m public.xp_mon; h public.profiles; n int; v_loi text;
begin
  if u is null then return jsonb_build_object('ok', false, 'loi', 'chua_dang_nhap'); end if;
  select * into m from public.xp_mon where item_code = p_item_code;
  if m.item_code is null then return jsonb_build_object('ok', false, 'loi', 'mon_la'); end if;
  -- Khoá hồ sơ và xét xong các ngày đã lỡ TRƯỚC khi bán: đá mua hôm nay không cứu được ngày hôm qua.
  perform 1 from public.profiles where id = u for update;
  if not found then return jsonb_build_object('ok', false, 'loi', 'khong_co_ho_so'); end if;
  perform public._chuoi_tinh(u, true);
  select * into h from public.profiles where id = u;

  v_loi := case
    when m.nhom = 've' and (public.la_vip(u) or public.is_teacher()) then 'vip_da_mo'
    when m.nhom = 'khung' and exists (select 1 from public.xp_vat_pham where user_id = u and item_code = m.item_code) then 'da_co'
    when m.item_code = 'STREAK_FREEZE_1' and h.streak_freezes >= 3 then 'tui_day'
    when m.ky is not null and public._xp_da_mua(u, m.item_code, m.ky) >= m.toi_da then 'het_luot_' || m.ky
    when m.item_code = 'STREAK_REPAIR_24H' and public._chuoi_sua(u) is null then 'khong_co_chuoi_de_sua'
    when h.xp_balance < m.gia then 'khong_du_xp' end;
  if v_loi is not null then
    return jsonb_build_object('ok', false, 'loi', v_loi, 'gia', m.gia, 'spendable_xp', h.spendable_xp);
  end if;

  if m.nhom = 'khung' then
    insert into public.xp_vat_pham (user_id, item_code) values (u, m.item_code);
  elsif m.item_code = 'STREAK_REPAIR_24H' then
    -- Khôi phục bù đúng ngày làm đứt; các ngày lỡ đứng trước nó vẫn tính vào đá đang có.
    insert into public.chuoi_dong_bang (user_id, ngay)
      select u, g::date from generate_series(h.chuoi_dut_tu, h.chuoi_dut_ngay, interval '1 day') g on conflict do nothing;
    n := h.chuoi_dut_ngay - h.chuoi_dut_tu;
    update public.profiles set streak_freezes = greatest(0, streak_freezes - n),
      chuoi_dut_tu = null, chuoi_dut_ngay = null, chuoi_dut_dai = null where id = u;
  end if;
  update public.profiles set xp_balance = xp_balance - m.gia,
    streak_freezes = streak_freezes + (m.item_code = 'STREAK_FREEZE_1')::int,
    bonus_po_credits = bonus_po_credits + (m.item_code = 'EXTRA_PO_1')::int,
    bonus_pe_credits = bonus_pe_credits + (m.item_code = 'EXTRA_PE_1')::int,
    unlock_credits = unlock_credits + (m.item_code = 'UNLOCK_LESSON_1')::int
  where id = u;
  insert into public.xp_so_cai (user_id, delta, ly_do, item_code) values (u, -m.gia, 'doi_qua', m.item_code);
  return jsonb_build_object('ok', true, 'item_code', m.item_code, 'gia', m.gia, 'vi', public.vi_xp_cua_toi());
end $$;

/* Đeo khung hoặc danh hiệu đã mở; p_item_code = null là tháo. */
create function public.equip_xp_item(p_slot text, p_item_code text default null) returns jsonb
language plpgsql security definer set search_path to 'public' as $$
declare u uuid := auth.uid(); h public.profiles;
begin
  if u is null then return jsonb_build_object('ok', false, 'loi', 'chua_dang_nhap'); end if;
  if p_slot not in ('khung', 'danh_hieu') or p_slot is null then return jsonb_build_object('ok', false, 'loi', 'cho_la'); end if;
  if p_item_code is not null and not exists (
       select 1 from public.xp_vat_pham v join public.xp_mon m using (item_code)
        where v.user_id = u and v.item_code = p_item_code and m.nhom = 'khung') then
    return jsonb_build_object('ok', false, 'loi', 'chua_mo');
  end if;
  update public.profiles set
    khung_deo = case when p_slot = 'khung' then p_item_code else khung_deo end,
    danh_hieu_deo = case when p_slot = 'danh_hieu' then p_item_code else danh_hieu_deo end
  where id = u returning * into h;
  if h.id is null then return jsonb_build_object('ok', false, 'loi', 'khong_co_ho_so'); end if;
  return jsonb_build_object('ok', true, 'khung', h.khung_deo, 'danh_hieu', h.danh_hieu_deo);
end $$;

/* Mở thẳng một bài: dùng vé đang có, hết vé thì đổi 100 XP (tính chung 3 lần mỗi tuần với UNLOCK_LESSON_1).
   p_gia = giá màn hình vừa cho học sinh xem; lệch giá thật thì không trừ gì. */
drop function public.redeem_exercise_with_xp(text);
create function public.redeem_exercise_with_xp(target_exercise_id text, p_gia int default null) returns jsonb
language plpgsql security definer set search_path to 'public' as $$
declare u uuid := auth.uid(); h public.profiles; m public.xp_mon; v_ve int;
begin
  if u is null then return jsonb_build_object('ok', false, 'loi', 'chua_dang_nhap'); end if;
  if not exists (select 1 from public.exercises e where e.id = target_exercise_id and (e.meta ->> 'isPremium')::boolean is true) then
    return jsonb_build_object('ok', false, 'loi', 'khong_doi_duoc');
  end if;
  select * into h from public.profiles where id = u for update;
  if h.id is null then return jsonb_build_object('ok', false, 'loi', 'khong_co_ho_so'); end if;
  if exists (select 1 from public.exercise_access a where a.student = h.name and a.exercise_id = target_exercise_id) then
    return jsonb_build_object('ok', true, 'da_mo_san', true, 'xp_balance', h.xp_balance);
  end if;
  if public.la_vip(u) or h.has_premium_access or public.is_teacher() then
    return jsonb_build_object('ok', false, 'loi', 'vip_da_mo', 'xp_balance', h.xp_balance);
  end if;
  select * into m from public.xp_mon where item_code = 'UNLOCK_LESSON_1';
  v_ve := public._ve_quyet_toan(u);
  if v_ve > 0 then
    update public.profiles set unlock_credits = unlock_credits - 1 where id = u;
  else
    if p_gia is not null and p_gia <> m.gia then return jsonb_build_object('ok', false, 'loi', 'gia_da_doi', 'gia', m.gia, 'xp_balance', h.xp_balance); end if;
    if public._xp_da_mua(u, m.item_code, m.ky) >= m.toi_da then
      return jsonb_build_object('ok', false, 'loi', 'het_luot_tuan', 'gia', m.gia, 'xp_balance', h.xp_balance);
    end if;
    if h.xp_balance < m.gia then
      return jsonb_build_object('ok', false, 'loi', 'khong_du_xp', 'xp_balance', h.xp_balance, 'gia', m.gia);
    end if;
    update public.profiles set xp_balance = xp_balance - m.gia where id = u;
    insert into public.xp_so_cai (user_id, delta, ly_do, ref, item_code) values (u, -m.gia, 'doi_bai', target_exercise_id, m.item_code);
  end if;
  insert into public.exercise_access (student, exercise_id, status, amount, ref)
    values (h.name, target_exercise_id, 'XP', 0, 'xp:' || u || ':' || target_exercise_id);
  return jsonb_build_object('ok', true, 'bang_ve', v_ve > 0, 'gia', case when v_ve > 0 then 0 else m.gia end,
    'xp_balance', case when v_ve > 0 then h.xp_balance else h.xp_balance - m.gia end);
end $$;

/* ── 9. Xếp hạng theo tổng đã kiếm: đổi quà không làm tụt hạng ── */
create or replace function public.get_bang_xep_hang() returns jsonb
language sql stable security definer set search_path to 'public' as $$
  with nhom as (
    select auth.uid() as id
    union
    select following_id from public.follows where follower_id = auth.uid()
  )
  select coalesce(jsonb_agg(jsonb_build_object(
           'hang', x.hang, 'id', x.id, 'name', x.ten, 'username', x.username,
           'avatar', x.avatar, 'xp', x.lifetime_xp, 'la_toi', x.id = auth.uid(),
           'khung', x.khung_deo, 'danh_hieu', x.danh_hieu_deo, 'cap_bac', public.xp_cap_bac(x.lifetime_xp)
         ) order by x.hang, x.ten), '[]'::jsonb)
    from (
      select p.id, coalesce(nullif(p.display_name, ''), p.name) as ten, p.username, p.avatar, p.lifetime_xp, p.khung_deo, p.danh_hieu_deo,
             rank() over (order by p.lifetime_xp desc) as hang
        from nhom n join public.profiles p on p.id = n.id
    ) x
   where auth.uid() is not null;
$$;

/* ── 10. Quyền: thu đích danh, chỉ mở năm hàm cho người đã đăng nhập ── */
revoke all on function public._chuoi_sua(uuid), public._ve_ai(uuid, text, int), public._luot_thi_tinh(public.luot_thi),
  public._ve_tra_lai(uuid), public._ve_con(uuid), public._ve_quyet_toan(uuid), public._xp_da_mua(uuid, text, text)
  from public, anon, authenticated;
revoke all on function public.vi_xp_cua_toi(), public.redeem_xp_item(text), public.equip_xp_item(text, text),
  public.redeem_exercise_with_xp(text, int) from public, anon, authenticated;
grant execute on function public.vi_xp_cua_toi(), public.redeem_xp_item(text), public.equip_xp_item(text, text),
  public.redeem_exercise_with_xp(text, int) to authenticated;

notify pgrst, 'reload schema';
