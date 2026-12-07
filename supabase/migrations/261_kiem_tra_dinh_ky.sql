-- 261 · Bài kiểm tra định kỳ (Phần D chặng 7, D2). 07/12/2026.
--
-- Quyết định chủ dự án (07/12): làm ngay theo nhãn MỨC BÀI (meta.kyNang + trình độ), chưa chờ nhãn mức câu;
-- chỉ MỜI, không bắt buộc (chặng 0); học sinh chỉ thấy MỨC theo kỹ năng, không thấy số; giáo viên thấy số.
--
--  · Một lượt = 1 bài Nghe + 1 bài Đọc ở trình độ hồ sơ, 15 phút, mỗi 28 ngày một lượt đã nộp.
--    Bài rút: kho practice, meta.kyNang '<cap>-CO-…' / '<cap>-CE-…', không ghi âm, mọi câu là qcm/fill/conj
--    (máy chấm, một ô), 4 đến 8 câu, học sinh mở được (can_open_exercise). KHÔNG rút lại bài đã có trong bất kỳ
--    lượt trước nào của người đó; ưu tiên bài chưa làm ở Luyện tập.
--  · Trình độ: profiles.level (Débutant → A1; C1, C2 → B2 vì kho C1 chưa có nhãn kyNang); hồ sơ trống thì
--    học sinh chọn (p_cap). Lượt sau dùng lại trình độ hồ sơ, nên điền hồ sơ thì các lượt so được với nhau.
--  · Chấm: Edge Function `grade` (cùng bộ chấm với Luyện tập, không có đường chấm thứ hai), body có
--    `kiemTraId` thì KHÔNG ghi attempts / answers (không XP, không chuỗi, không tiến độ Luyện tập, không lịch
--    ôn) mà gọi `_kiem_tra_nop_bai` (chỉ service_role). Hạn: han_nop + 2 phút cho mạng chậm.
--  · Mức: tỉ lệ đúng > 0,9 'vung', < 0,6 'can_luyen', còn lại 'dang_len' (cùng mốc T6 ở shared/chiSo.js).
--  · Lượt hết giờ mà đã nộp ít nhất một bài thì chốt với phần đã nộp (_kiem_tra_chot).
--
-- Thử: scripts/kiem-kiem-tra.sql (claim giả, rollback). Bộ kiểm: npm run check:kiemtra.

create table if not exists public.kiem_tra_luot (
  id       uuid primary key default gen_random_uuid(),
  user_id  uuid not null references auth.users(id) on delete cascade,
  cap      text not null check (cap in ('A1', 'A2', 'B1', 'B2')),
  bat_dau  timestamptz not null default now(),
  han_nop  timestamptz not null,
  nop_luc  timestamptz null,
  ket_qua  jsonb null
);
create index if not exists kiem_tra_luot_user on public.kiem_tra_luot (user_id, bat_dau desc);
alter table public.kiem_tra_luot enable row level security;
revoke all on public.kiem_tra_luot from public, anon, authenticated;

create table if not exists public.kiem_tra_bai (
  luot_id     uuid not null references public.kiem_tra_luot(id) on delete cascade,
  exercise_id text not null,
  ky_nang     text not null check (ky_nang in ('CO', 'CE')),
  ord         smallint not null,
  nop_luc     timestamptz null,
  primary key (luot_id, exercise_id)
);
alter table public.kiem_tra_bai enable row level security;
revoke all on public.kiem_tra_bai from public, anon, authenticated;

create table if not exists public.kiem_tra_cau (
  luot_id     uuid not null references public.kiem_tra_luot(id) on delete cascade,
  question_id text not null,
  exercise_id text not null,
  correct     boolean not null,
  primary key (luot_id, question_id)
);
alter table public.kiem_tra_cau enable row level security;
revoke all on public.kiem_tra_cau from public, anon, authenticated;

-- Hằng số (đổi thì đổi cả shared/kiemTra.js; check:kiemtra so hai bên).
create or replace function public._kiem_tra_hang()
returns jsonb language sql immutable set search_path = '' as $$
  select jsonb_build_object('phut', 15, 'chu_ky_ngay', 28, 'cau_min', 4, 'cau_max', 8, 'gia_han_phut', 2, 'mo_toi_da_24h', 3)
$$;
revoke all on function public._kiem_tra_hang() from public, anon, authenticated;

create or replace function public._kiem_tra_muc(p_dung int, p_tong int)
returns text language sql immutable set search_path = '' as $$
  select case when coalesce(p_tong, 0) <= 0 then null
              when p_dung::numeric / p_tong > 0.9 then 'vung'
              when p_dung::numeric / p_tong < 0.6 then 'can_luyen'
              else 'dang_len' end
$$;
revoke all on function public._kiem_tra_muc(int, int) from public, anon, authenticated;

create or replace function public._kiem_tra_cap(p_uid uuid, p_cap text)
returns text language sql stable security definer set search_path = '' as $$
  select coalesce(
    (select case when p.level = 'Débutant' then 'A1' when p.level in ('A1', 'A2', 'B1', 'B2') then p.level
                 when p.level in ('C1', 'C2') then 'B2' end from public.profiles p where p.id = p_uid),
    case when p_cap in ('A1', 'A2', 'B1', 'B2') then p_cap end)
$$;
revoke all on function public._kiem_tra_cap(uuid, text) from public, anon, authenticated;

create or replace function public._kiem_tra_bai_hop_le(p_ex text, p_cap text, p_kn text)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.exercises x
     where x.id = p_ex and x.store = 'practice'
       and coalesce(x.meta->>'kyNang', '') like p_cap || '-' || p_kn || '-%'
       and coalesce((x.meta->>'ghiAm')::boolean, false) = false
       and x.time_limit is null
       and (select count(*) from public.questions q where q.exercise_id = x.id)
           between (public._kiem_tra_hang()->>'cau_min')::int and (public._kiem_tra_hang()->>'cau_max')::int
       and not exists (select 1 from public.questions q where q.exercise_id = x.id and q.type not in ('qcm', 'fill', 'conj')))
$$;
revoke all on function public._kiem_tra_bai_hop_le(text, text, text) from public, anon, authenticated;

-- Chốt một lượt: tính ket_qua theo kỹ năng từ các câu đã chấm. Chỉ chốt khi mọi bài đã nộp, hoặc đã hết hạn và
-- có ít nhất một bài nộp. Trả true khi lượt (đã) chốt.
create or replace function public._kiem_tra_chot(p_luot uuid)
returns boolean language plpgsql security definer set search_path = '' as $$
declare v_l public.kiem_tra_luot; v_con int; v_da int;
begin
  select * into v_l from public.kiem_tra_luot where id = p_luot for update;
  if not found then return false; end if;
  if v_l.nop_luc is not null then return true; end if;
  select count(*) filter (where nop_luc is null), count(*) filter (where nop_luc is not null) into v_con, v_da
    from public.kiem_tra_bai where luot_id = p_luot;
  if v_da = 0 or (v_con > 0 and now() <= v_l.han_nop + make_interval(mins => (public._kiem_tra_hang()->>'gia_han_phut')::int)) then
    return false;
  end if;
  update public.kiem_tra_luot set nop_luc = least(now(), han_nop + make_interval(mins => (public._kiem_tra_hang()->>'gia_han_phut')::int)),
    ket_qua = (select coalesce(jsonb_object_agg(k.ky_nang, jsonb_build_object('dung', k.dung, 'tong', k.tong)), '{}'::jsonb)
                 from (select b.ky_nang, count(*) filter (where c.correct) dung, count(*) tong
                         from public.kiem_tra_cau c join public.kiem_tra_bai b on b.luot_id = c.luot_id and b.exercise_id = c.exercise_id
                        where c.luot_id = p_luot group by b.ky_nang) k)
   where id = p_luot;
  return true;
end $$;
revoke all on function public._kiem_tra_chot(uuid) from public, anon, authenticated;

-- Mức (không số) của một ket_qua, cho học sinh.
create or replace function public._kiem_tra_chi_muc(p_kq jsonb)
returns jsonb language sql immutable set search_path = '' as $$
  select coalesce(jsonb_object_agg(e.key, public._kiem_tra_muc((e.value->>'dung')::int, (e.value->>'tong')::int)), '{}'::jsonb)
    from jsonb_each(coalesce(p_kq, '{}'::jsonb)) e
$$;
revoke all on function public._kiem_tra_chi_muc(jsonb) from public, anon, authenticated;

-- Trạng thái cho lời mời: { dang_lam?, lan_cuoi?, ngay_toi?, duoc_lam, cap, can_chon_cap, muc_cuoi? }
create or replace function public.kiem_tra_trang_thai()
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := (select auth.uid());
  v_mo public.kiem_tra_luot; v_cuoi public.kiem_tra_luot; v_r record; v_cap text; v_toi timestamptz;
begin
  if v_uid is null then return jsonb_build_object('ok', false, 'ly_do', 'chua_dang_nhap'); end if;
  for v_r in select id from public.kiem_tra_luot where user_id = v_uid and nop_luc is null loop
    perform public._kiem_tra_chot(v_r.id);
  end loop;
  select * into v_mo from public.kiem_tra_luot where user_id = v_uid and nop_luc is null
     and now() <= han_nop + make_interval(mins => (public._kiem_tra_hang()->>'gia_han_phut')::int)
   order by bat_dau desc limit 1;
  select * into v_cuoi from public.kiem_tra_luot where user_id = v_uid and nop_luc is not null order by nop_luc desc limit 1;
  v_cap := public._kiem_tra_cap(v_uid, null);
  v_toi := v_cuoi.nop_luc + make_interval(days => (public._kiem_tra_hang()->>'chu_ky_ngay')::int);
  return jsonb_build_object('ok', true,
    'dang_lam', case when v_mo.id is not null then jsonb_build_object('id', v_mo.id, 'han_nop', v_mo.han_nop) end,
    'lan_cuoi', v_cuoi.nop_luc, 'ngay_toi', v_toi,
    'muc_cuoi', case when v_cuoi.id is not null then public._kiem_tra_chi_muc(v_cuoi.ket_qua) end,
    'duoc_lam', v_mo.id is null and (v_toi is null or v_toi <= now()),
    'cap', v_cap, 'can_chon_cap', v_cap is null);
end $$;
revoke all on function public.kiem_tra_trang_thai() from public, anon;
grant execute on function public.kiem_tra_trang_thai() to authenticated;

-- Bắt đầu (hoặc mở lại lượt đang làm). Trả { ok, id, cap, han_nop, bai: [{exercise_id, ky_nang, ord, nop}] }.
create or replace function public.bat_dau_kiem_tra(p_cap text default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := (select auth.uid());
  v_h jsonb := public._kiem_tra_hang();
  v_tt jsonb; v_id uuid; v_cap text; v_kn text; v_ex text; v_ord int := 0; v_ds text[] := '{}';
begin
  if v_uid is null then return jsonb_build_object('ok', false, 'ly_do', 'chua_dang_nhap'); end if;
  v_tt := public.kiem_tra_trang_thai();
  if v_tt->'dang_lam' is not null and jsonb_typeof(v_tt->'dang_lam') = 'object' then
    v_id := (v_tt->'dang_lam'->>'id')::uuid;
  else
    if not (v_tt->>'duoc_lam')::boolean then
      return jsonb_build_object('ok', false, 'ly_do', 'chua_toi_han', 'ngay_toi', v_tt->'ngay_toi');
    end if;
    if (select count(*) from public.kiem_tra_luot where user_id = v_uid and bat_dau > now() - interval '24 hours')
       >= (v_h->>'mo_toi_da_24h')::int then
      return jsonb_build_object('ok', false, 'ly_do', 'qua_han_muc');
    end if;
    v_cap := public._kiem_tra_cap(v_uid, p_cap);
    if v_cap is null then return jsonb_build_object('ok', false, 'ly_do', 'chua_co_trinh_do'); end if;
    foreach v_kn in array array['CO', 'CE'] loop
      select x.id into v_ex from public.exercises x
       where public._kiem_tra_bai_hop_le(x.id, v_cap, v_kn) and public.can_open_exercise(x.id)
         and not exists (select 1 from public.kiem_tra_bai b join public.kiem_tra_luot l on l.id = b.luot_id
                          where l.user_id = v_uid and b.exercise_id = x.id)
       order by exists (select 1 from public.attempts a where a.user_id = v_uid and a.exercise_id = x.id), random()
       limit 1;
      if v_ex is null then return jsonb_build_object('ok', false, 'ly_do', 'chua_co_bai', 'ky_nang', v_kn, 'cap', v_cap); end if;
      v_ds := v_ds || v_ex;
    end loop;
    insert into public.kiem_tra_luot (user_id, cap, han_nop)
    values (v_uid, v_cap, now() + make_interval(mins => (v_h->>'phut')::int)) returning id into v_id;
    foreach v_ex in array v_ds loop
      v_ord := v_ord + 1;
      insert into public.kiem_tra_bai (luot_id, exercise_id, ky_nang, ord)
      values (v_id, v_ex, case when v_ord = 1 then 'CO' else 'CE' end, v_ord);
    end loop;
  end if;
  return (select jsonb_build_object('ok', true, 'id', l.id, 'cap', l.cap, 'han_nop', l.han_nop,
            'bai', (select jsonb_agg(jsonb_build_object('exercise_id', b.exercise_id, 'ky_nang', b.ky_nang, 'ord', b.ord,
                                                        'nop', b.nop_luc is not null) order by b.ord)
                      from public.kiem_tra_bai b where b.luot_id = l.id))
            from public.kiem_tra_luot l where l.id = v_id);
end $$;
revoke all on function public.bat_dau_kiem_tra(text) from public, anon;
grant execute on function public.bat_dau_kiem_tra(text) to authenticated;

-- Ghi kết quả chấm của MỘT bài trong lượt. Chỉ Edge Function `grade` gọi (service_role), user lấy từ JWT ở đó.
-- Trả { ok, xong, muc? } — muc chỉ là chữ, không số.
create or replace function public._kiem_tra_nop_bai(p_luot uuid, p_user uuid, p_ex text, p_kq jsonb)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_l public.kiem_tra_luot; v_b public.kiem_tra_bai; v_xong boolean;
begin
  select * into v_l from public.kiem_tra_luot where id = p_luot and user_id = p_user for update;
  if not found then return jsonb_build_object('ok', false, 'ly_do', 'khong_co'); end if;
  if v_l.nop_luc is not null then return jsonb_build_object('ok', false, 'ly_do', 'da_chot'); end if;
  if now() > v_l.han_nop + make_interval(mins => (public._kiem_tra_hang()->>'gia_han_phut')::int) then
    perform public._kiem_tra_chot(p_luot);
    return jsonb_build_object('ok', false, 'ly_do', 'het_gio');
  end if;
  select * into v_b from public.kiem_tra_bai where luot_id = p_luot and exercise_id = p_ex for update;
  if not found then return jsonb_build_object('ok', false, 'ly_do', 'khong_thuoc_luot'); end if;
  if v_b.nop_luc is not null then return jsonb_build_object('ok', false, 'ly_do', 'da_nop'); end if;
  -- Nộp chính bài này ở Luyện tập sau khi lượt bắt đầu thì grade đã trả đáp án câu sai: không nhận nữa.
  if exists (select 1 from public.attempts a where a.user_id = p_user and a.exercise_id = p_ex
              and a.finished_at >= v_l.bat_dau) then
    return jsonb_build_object('ok', false, 'ly_do', 'da_lam_o_luyen_tap');
  end if;
  -- Mọi câu của bài đều được ghi: câu không có trong p_kq (bỏ trống) tính là sai.
  insert into public.kiem_tra_cau (luot_id, question_id, exercise_id, correct)
  select p_luot, q.id, p_ex, coalesce((select (e->>'correct')::boolean from jsonb_array_elements(p_kq) e
                                         where e->>'question_id' = q.id limit 1), false)
    from public.questions q where q.exercise_id = p_ex
  on conflict (luot_id, question_id) do nothing;
  update public.kiem_tra_bai set nop_luc = now() where luot_id = p_luot and exercise_id = p_ex;
  v_xong := public._kiem_tra_chot(p_luot);
  return jsonb_build_object('ok', true, 'xong', v_xong,
    'muc', case when v_xong then public._kiem_tra_chi_muc((select ket_qua from public.kiem_tra_luot where id = p_luot)) end);
end $$;
revoke all on function public._kiem_tra_nop_bai(uuid, uuid, text, jsonb) from public, anon, authenticated;
grant execute on function public._kiem_tra_nop_bai(uuid, uuid, text, jsonb) to service_role;

-- Giáo viên: mọi lượt đã chốt của một học sinh, KÈM SỐ.
create or replace function public.kiem_tra_cua_hoc_sinh(p_user uuid)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.is_teacher() then raise exception 'CHI_GIAO_VIEN' using errcode = '42501'; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('id', l.id, 'cap', l.cap, 'bat_dau', l.bat_dau, 'nop_luc', l.nop_luc,
                                                       'ket_qua', l.ket_qua, 'muc', public._kiem_tra_chi_muc(l.ket_qua))
                                    order by l.nop_luc desc)
                     from public.kiem_tra_luot l where l.user_id = p_user and l.nop_luc is not null), '[]'::jsonb);
end $$;
revoke all on function public.kiem_tra_cua_hoc_sinh(uuid) from public, anon;
grant execute on function public.kiem_tra_cua_hoc_sinh(uuid) to authenticated;
