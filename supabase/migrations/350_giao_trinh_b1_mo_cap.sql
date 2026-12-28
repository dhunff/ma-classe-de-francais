-- 350 (28/12/2026): Giáo trình DELF B1. Mở trình độ B1 ở các bảng và hàm của giáo trình, vốn chỉ nhận A1, A2:
-- năm bảng nới CHECK, sáu hàm nhận thêm 'B1'. Thân hàm chép nguyên từ 267 và 323, chỉ đổi danh sách trình độ.
-- Không đụng dữ liệu, không đổi quyền (create or replace giữ quyền đang có). Chưa mở B1 cho học sinh: cờ ở phatHanh.js.

alter table public.giao_trinh_hoc_vien drop constraint if exists giao_trinh_hoc_vien_cap_check, add constraint giao_trinh_hoc_vien_cap_check check (cap in ('A1', 'A2', 'B1'));
alter table public.giao_trinh_hoc_vien drop constraint if exists giao_trinh_hoc_vien_bat_dau_tu_check, add constraint giao_trinh_hoc_vien_bat_dau_tu_check check (bat_dau_tu is null or bat_dau_tu ~ '^((a[12]|b1)-cd[1-9]|khoi)$');
alter table public.giao_trinh_doc drop constraint if exists giao_trinh_doc_cap_check, add constraint giao_trinh_doc_cap_check check (cap in ('A1', 'A2', 'B1'));
alter table public.giao_trinh_doc drop constraint if exists giao_trinh_doc_ma_bai_check, add constraint giao_trinh_doc_ma_bai_check check (ma_bai ~ '^(a[12]|b1)-[a-z0-9-]{2,80}$');
alter table public.giao_trinh_tu_danh_gia drop constraint if exists giao_trinh_tu_danh_gia_cap_check, add constraint giao_trinh_tu_danh_gia_cap_check check (cap in ('A1', 'A2', 'B1'));
alter table public.giao_trinh_tu_danh_gia drop constraint if exists giao_trinh_tu_danh_gia_ma_bai_check, add constraint giao_trinh_tu_danh_gia_ma_bai_check check (ma_bai ~ '^(a[12]|b1)-[a-z0-9-]{2,80}$');
alter table public.chung_nhan drop constraint if exists chung_nhan_cap_check, add constraint chung_nhan_cap_check check (cap in ('A1', 'A2', 'B1'));
alter table public.chung_nhan drop constraint if exists chung_nhan_ma_check, add constraint chung_nhan_ma_check check (ma ~ '^FR-(A[12]|B1)-[A-Z0-9]{6}$');
alter table public.ten_chung_nhan drop constraint if exists ten_chung_nhan_loai_check, add constraint ten_chung_nhan_loai_check check (loai ~ '^(a[12]|b1)-cd[0-9]{1,2}$');

create or replace function public.gt_dat_doi_tuong(p_cap text, p_doi_tuong text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := (select auth.uid());
  r public.giao_trinh_hoc_vien;
begin
  if v_uid is null then raise exception 'CHUA_DANG_NHAP' using errcode = '42501'; end if;
  if p_cap not in ('A1', 'A2', 'B1') or p_doi_tuong not in ('TP', 'JR') then raise exception 'GIA_TRI_KHONG_HOP_LE' using errcode = '22023'; end if;
  insert into public.giao_trinh_hoc_vien as h (user_id, cap, doi_tuong)
  values (v_uid, p_cap, p_doi_tuong)
  on conflict (user_id, cap) do update set doi_tuong = excluded.doi_tuong, cap_nhat_luc = now()
  returning * into r;
  return jsonb_build_object('cap', r.cap, 'doi_tuong', r.doi_tuong, 'bat_dau_tu', r.bat_dau_tu);
end $$;

create or replace function public.gt_dat_bat_dau(p_cap text, p_bat_dau text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := (select auth.uid());
  r public.giao_trinh_hoc_vien;
begin
  if v_uid is null then raise exception 'CHUA_DANG_NHAP' using errcode = '42501'; end if;
  if p_cap not in ('A1', 'A2', 'B1') or p_bat_dau is null or p_bat_dau !~ ('^(' || lower(p_cap) || '-cd[1-9]|khoi)$') then
    raise exception 'GIA_TRI_KHONG_HOP_LE' using errcode = '22023';
  end if;
  update public.giao_trinh_hoc_vien set bat_dau_tu = p_bat_dau, cap_nhat_luc = now()
   where user_id = v_uid and cap = p_cap and bat_dau_tu is null;
  select * into r from public.giao_trinh_hoc_vien where user_id = v_uid and cap = p_cap;
  if not found then raise exception 'CHUA_CHON_DOI_TUONG' using errcode = 'P0002'; end if;
  return jsonb_build_object('cap', r.cap, 'doi_tuong', r.doi_tuong, 'bat_dau_tu', r.bat_dau_tu);
end $$;

create or replace function public.gt_danh_dau_doc(p_cap text, p_ma text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := (select auth.uid());
  r public.giao_trinh_doc;
begin
  if v_uid is null then raise exception 'CHUA_DANG_NHAP' using errcode = '42501'; end if;
  if p_cap not in ('A1', 'A2', 'B1') or p_ma is null or p_ma !~ ('^' || lower(p_cap) || '-[a-z0-9-]{2,80}$') then
    raise exception 'GIA_TRI_KHONG_HOP_LE' using errcode = '22023';
  end if;
  select * into r from public.giao_trinh_doc where user_id = v_uid and cap = p_cap and ma_bai = p_ma;
  if not found then
    if (select count(*) from public.giao_trinh_doc where user_id = v_uid) >= 3000 then
      raise exception 'QUA_NHIEU' using errcode = '54000';
    end if;
    insert into public.giao_trinh_doc (user_id, cap, ma_bai) values (v_uid, p_cap, p_ma)
    on conflict do nothing;
    select * into r from public.giao_trinh_doc where user_id = v_uid and cap = p_cap and ma_bai = p_ma;
  end if;
  return jsonb_build_object('ma_bai', r.ma_bai, 'xong_luc', r.xong_luc);
end $$;

create or replace function public.gt_luu_tu_danh_gia(p_cap text, p_ma text, p_muc jsonb)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := (select auth.uid());
  r public.giao_trinh_tu_danh_gia;
begin
  if v_uid is null then raise exception 'CHUA_DANG_NHAP' using errcode = '42501'; end if;
  if p_cap not in ('A1', 'A2', 'B1') or p_ma is null or p_ma !~ ('^' || lower(p_cap) || '-[a-z0-9-]{2,80}$')
     or p_muc is null or jsonb_typeof(p_muc) <> 'object' or length(p_muc::text) > 2000
     or exists (select 1 from jsonb_each(p_muc) e where e.value not in ('"tot"'::jsonb, '"tam"'::jsonb, '"chua"'::jsonb)) then
    raise exception 'GIA_TRI_KHONG_HOP_LE' using errcode = '22023';
  end if;
  insert into public.giao_trinh_tu_danh_gia (user_id, cap, ma_bai, muc) values (v_uid, p_cap, p_ma, p_muc)
  on conflict (user_id, cap, ma_bai) do update set muc = excluded.muc, cap_nhat_luc = now()
  returning * into r;
  return jsonb_build_object('ma_bai', r.ma_bai, 'muc', r.muc);
end $$;

create or replace function public.chot_ten_chung_nhan(p_loai text, p_ten text)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_ten text;
begin
  if v_uid is null then raise exception 'CAN_DANG_NHAP'; end if;
  if p_loai is null or p_loai !~ '^(a[12]|b1)-cd[0-9]{1,2}$' then raise exception 'LOAI_KHONG_HOP_LE'; end if;
  select ten into v_ten from public.ten_chung_nhan where user_id = v_uid and loai = p_loai;
  if v_ten is not null then return v_ten; end if;
  if not public.ten_chung_nhan_hop_le(p_ten) then raise exception 'TEN_KHONG_HOP_LE'; end if;
  insert into public.ten_chung_nhan (user_id, loai, ten)
  values (v_uid, p_loai, public.gon_ten_chung_nhan(p_ten))
  on conflict (user_id, loai) do nothing;
  select ten into v_ten from public.ten_chung_nhan where user_id = v_uid and loai = p_loai;
  return v_ten;
end;
$$;

create or replace function public.cap_chung_nhan(p_cap text, p_ten text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_ten text := public.gon_ten_chung_nhan(p_ten);
  v_phut integer;
  v_ma text;
  v_dong public.chung_nhan;
  v_chu constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  i integer;
begin
  if v_uid is null then raise exception 'CAN_DANG_NHAP'; end if;
  if p_cap not in ('A1', 'A2', 'B1') then raise exception 'CAP_KHONG_HOP_LE'; end if;
  if not exists (select 1 from public.giao_trinh_hoc_vien where user_id = v_uid and cap = p_cap) then
    raise exception 'CHUA_HOC_GIAO_TRINH';
  end if;

  select coalesce(round(sum(g) / 60.0)::int, 0) into v_phut
    from (select least(coalesce(a.giay_lam,
                 case when a.mode = 'exam' and a.started_at is not null
                      then extract(epoch from (a.finished_at - a.started_at))::int end), 10800) as g
            from public.attempts a
           where a.user_id = v_uid and a.finished_at is not null) t
   where g > 0;

  -- Tên chỉ điền MỘT lần: đã có chứng nhận thì chỉ tính lại giờ học, giữ nguyên tên.
  update public.chung_nhan set phut = v_phut, cap_nhat_luc = now()
   where user_id = v_uid and cap = p_cap
  returning * into v_dong;

  if v_dong.ma is null then
    if not public.ten_chung_nhan_hop_le(v_ten) then raise exception 'TEN_KHONG_HOP_LE'; end if;
    loop
      v_ma := 'FR-' || p_cap || '-';
      for i in 1..6 loop
        v_ma := v_ma || substr(v_chu, 1 + floor(random() * length(v_chu))::int, 1);
      end loop;
      exit when not exists (select 1 from public.chung_nhan where ma = v_ma);
    end loop;
    insert into public.chung_nhan (ma, user_id, cap, ten, phut)
    values (v_ma, v_uid, p_cap, v_ten, v_phut)
    returning * into v_dong;
  end if;

  return jsonb_build_object('ma', v_dong.ma, 'cap', v_dong.cap, 'ten', v_dong.ten,
                            'phut', v_dong.phut, 'cap_luc', v_dong.cap_luc);
end;
$$;
