-- Đăng ký giáo viên đối tác từ trang công khai /doi-tac-giao-vien và đối soát (27/12, « Prompt 4/4 »).
-- 1. Đơn thêm quy mô lớp và mã mong muốn. 2. Duyệt một lần bấm: máy tự lấy mã trong đơn. 3. Hoa hồng riêng tới 40 % (mặc định vẫn 25 %).

alter table public.teacher_applications add column quy_mo text check (quy_mo in ('duoi_10', '10_30', 'tren_30'));
alter table public.teacher_applications add column ma_muon text check (ma_muon ~ '^[A-Z0-9]{3,20}$');

alter table public.teacher_partner_profiles drop constraint teacher_partner_profiles_commission_percent_check;
alter table public.teacher_partner_profiles add constraint teacher_partner_profiles_commission_percent_check check (commission_percent between 0 and 40);
alter table public.teacher_commissions drop constraint teacher_commissions_percent_check;
alter table public.teacher_commissions add constraint teacher_commissions_percent_check check (percent between 0 and 40);

-- Đang đăng nhập thì lấy email của chính tài khoản, không tin email gõ vào: người duyệt phải thấy đúng ai sẽ được cấp quyền.
drop function public.gui_don_giao_vien(text, text, text, text, text);
create function public.gui_don_giao_vien(p_ho_ten text, p_email text, p_noi_day text, p_quy_mo text, p_ma text default null) returns jsonb
language plpgsql security definer set search_path = public as $$
declare v_ip text; v_ma text := nullif(upper(btrim(coalesce(p_ma, ''))), '');
  v_mail text := coalesce((select nullif(lower(email), '') from auth.users where id = auth.uid()), lower(btrim(coalesce(p_email, ''))));
begin
  if nullif(btrim(coalesce(p_ho_ten, '')), '') is null then return jsonb_build_object('ok', false, 'ma', 'THIEU_TEN'); end if;
  if v_mail !~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$' or char_length(v_mail) > 200 then return jsonb_build_object('ok', false, 'ma', 'EMAIL_SAI'); end if;
  if nullif(btrim(coalesce(p_noi_day, '')), '') is null or coalesce(p_quy_mo, '') not in ('duoi_10', '10_30', 'tren_30') then return jsonb_build_object('ok', false, 'ma', 'THIEU_NOI_DAY'); end if;
  if v_ma is not null and (v_ma !~ '^[A-Z0-9]{3,20}$' or v_ma like 'QUA%') then return jsonb_build_object('ok', false, 'ma', 'MA_SAI_DANG'); end if;
  v_ip := nullif(split_part(coalesce(nullif(current_setting('request.headers', true), '')::json ->> 'x-forwarded-for', ''), ',', 1), '');
  if (select count(*) from public.teacher_applications where email = v_mail and created_at > now() - interval '1 day') >= 3
     or (v_ip is not null and (select count(*) from public.teacher_applications where ip = v_ip and created_at > now() - interval '1 hour') >= 10) then
    return jsonb_build_object('ok', false, 'ma', 'GUI_QUA_NHIEU');
  end if;
  insert into public.teacher_applications (user_id, ho_ten, email, noi_day, quy_mo, ma_muon, ip)
    values ((select id from public.profiles where id = auth.uid()), left(btrim(p_ho_ten), 80), v_mail, left(btrim(p_noi_day), 200), p_quy_mo, v_ma, v_ip);
  return jsonb_build_object('ok', true);
end $$;

-- p_ma trống thì dùng mã trong đơn. Đơn thứ hai của người đang hợp tác chỉ khép lại, không đè mã họ đang dùng.
drop function public.qt_duyet_don(uuid, boolean, text);
create function public.qt_duyet_don(p_don uuid, p_duyet boolean, p_ma text default null, p_percent int default null) returns jsonb
language plpgsql security definer set search_path = public as $$
declare a public.teacher_applications; k jsonb; v uuid;
begin
  if not public.la_quan_tri() then return jsonb_build_object('ok', false, 'ma', 'CHI_QUAN_TRI'); end if;
  if p_percent is not null and p_percent not between 0 and 40 then return jsonb_build_object('ok', false, 'ma', 'PHAN_TRAM'); end if;
  select * into a from public.teacher_applications where id = p_don and status = 'cho' for update;
  if a.id is null then return jsonb_build_object('ok', false, 'ma', 'KHONG_THAY_DON'); end if;
  if p_duyet then
    v := coalesce(a.user_id, (select id from auth.users where lower(email) = a.email and email_confirmed_at is not null limit 1));
    if v is null then return jsonb_build_object('ok', false, 'ma', 'CHUA_CO_TAI_KHOAN'); end if;
    if not public._la_doi_tac(v) then
      k := public._cap_giao_vien(v, a.ho_ten, coalesce(nullif(btrim(coalesce(p_ma, '')), ''), a.ma_muon));
      if not (k ->> 'ok')::boolean then return k; end if;
      update public.teacher_partner_profiles set commission_percent = coalesce(p_percent, commission_percent) where user_id = v;
      insert into public.notifications (user_id, message)
        values (v, 'Cổng Giáo viên của bạn đã mở, mã đại sứ là ' || (k ->> 'code') || '. Đăng xuất rồi đăng nhập lại để vào.');
    end if;
  end if;
  update public.teacher_applications set status = case when p_duyet then 'duyet' else 'tu_choi' end, xu_ly_luc = now(), user_id = coalesce(user_id, v) where id = a.id;
  return coalesce(k, jsonb_build_object('ok', true));
end $$;

create or replace function public.qt_dat_doi_tac(p_user uuid, p_active boolean, p_percent int default null) returns jsonb
language plpgsql security definer set search_path = public as $$
declare v_role text := case when p_active then 'teacher' else 'eleve' end; v_pt int;
begin
  if not public.la_quan_tri() then return jsonb_build_object('ok', false, 'ma', 'CHI_QUAN_TRI'); end if;
  if p_percent is not null and p_percent not between 0 and 40 then return jsonb_build_object('ok', false, 'ma', 'PHAN_TRAM'); end if;
  update public.teacher_partner_profiles set status = case when p_active then 'active' else 'suspended' end, commission_percent = coalesce(p_percent, commission_percent)
    where user_id = p_user returning commission_percent into v_pt;
  if not found then return jsonb_build_object('ok', false, 'ma', 'KHONG_THAY_DOI_TAC'); end if;
  update public.promo_codes set is_active = p_active where teacher_id = p_user;
  update public.profiles set role = v_role where id = p_user and role in ('eleve', 'teacher');
  update auth.users set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || jsonb_build_object('role', v_role) where id = p_user and coalesce(raw_app_meta_data ->> 'role', 'eleve') in ('eleve', 'teacher');
  return jsonb_build_object('ok', true, 'status', case when p_active then 'active' else 'suspended' end, 'commission_percent', v_pt);
end $$;

-- Thêm cho đối soát: đơn VIP từ mã, đơn từ lớp (mua không nhập mã), tiền đơn, hoa hồng đã ghi, đã chuyển khoản. Đơn đã hoàn tiền (huy) không tính.
create or replace function public.qt_kenh_giao_vien() returns jsonb
language sql stable security definer set search_path = public as $$
  select case when not public.la_quan_tri() then jsonb_build_object('ok', false, 'ma', 'CHI_QUAN_TRI') else jsonb_build_object('ok', true,
    'don', coalesce((select jsonb_agg(to_jsonb(a) - 'ip' || jsonb_build_object(
          'co_tai_khoan', a.user_id is not null or exists (select 1 from auth.users u where lower(u.email) = a.email and u.email_confirmed_at is not null),
          'ma_trung', exists (select 1 from public.promo_codes c where c.code = a.ma_muon and c.teacher_id is distinct from coalesce(a.user_id, (select u.id from auth.users u where lower(u.email) = a.email and u.email_confirmed_at is not null limit 1))))
          order by a.status = 'cho' desc, a.created_at desc)
        from (select * from public.teacher_applications order by status = 'cho' desc, created_at desc limit 100) a), '[]'::jsonb),
    'doi_tac', coalesce((select jsonb_agg(jsonb_build_object('user_id', t.user_id, 'ten', t.ten_hien_thi, 'username', p.username, 'status', t.status, 'code', t.promo_code, 'commission_percent', t.commission_percent, 'created_at', t.created_at,
          'so_lop', (select count(*) from public.teacher_classes c where c.teacher_id = t.user_id),
          'so_hs', (select count(distinct m.student_id) from public.class_members m join public.teacher_classes c on c.id = m.class_id where c.teacher_id = t.user_id and m.status = 'active'),
          'da_chuyen', (select coalesce(sum(r.amount), 0) from public.teacher_payouts r where r.teacher_id = t.user_id and r.kieu = 'rut' and r.status = 'da_chuyen'))
          || (select jsonb_build_object('don_ma', count(*) filter (where h.nguon = 'ma'), 'don_lop', count(*) filter (where h.nguon = 'lop'), 'tien_don', coalesce(sum(h.so_tien), 0), 'hoa_hong', coalesce(sum(h.amount), 0))
                from public.teacher_commissions h where h.teacher_id = t.user_id and h.status = 'ghi')
          || public._so_du_gv(t.user_id) order by t.created_at desc)
        from public.teacher_partner_profiles t join public.profiles p on p.id = t.user_id), '[]'::jsonb),
    'rut', coalesce((select jsonb_agg(to_jsonb(r) - 'teacher_id' || jsonb_build_object('ten', public._ten_nguoi(r.teacher_id)) order by r.status = 'cho' desc, r.created_at desc)
        from (select * from public.teacher_payouts where kieu = 'rut' order by status = 'cho' desc, created_at desc limit 100) r), '[]'::jsonb)) end;
$$;

do $$ declare f record; begin
  for f in select oid::regprocedure as s, proname as n from pg_proc where pronamespace = 'public'::regnamespace and proname in ('gui_don_giao_vien', 'qt_duyet_don', 'qt_dat_doi_tac', 'qt_kenh_giao_vien') loop
    execute format('revoke all on function %s from public, anon, authenticated', f.s);
    execute format('grant execute on function %s to authenticated, service_role', f.s);
    if f.n = 'gui_don_giao_vien' then execute format('grant execute on function %s to anon', f.s); end if;
  end loop;
end $$;
