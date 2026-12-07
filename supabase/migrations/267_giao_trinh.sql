-- 267 (08/12/2026): Giáo trình DELF A1 trong Luyện thi, giai đoạn 1 (docs/thiet-ke-giao-trinh-A1.md mục 6).
--
-- Ba bảng nhỏ, đều theo người học, đều xoá theo tài khoản (CASCADE tới auth.users, nên xoa-tai-khoan
-- không phải sửa):
--   giao_trinh_hoc_vien     đối tượng học sinh tự chọn (TP | JR) + điểm bắt đầu từ bài xếp lớp
--   giao_trinh_doc          bài học chỉ có phần đọc mà học sinh đã đọc hết
--   giao_trinh_tu_danh_gia  phiếu « Je peux… » của mục Tự đánh giá (không thành điểm)
-- Điểm bài tập và bài kiểm tra KHÔNG ở đây: đọc từ lịch sử làm bài có sẵn.
--
-- Không policy ghi: học sinh ghi qua RPC (security definer), mỗi RPC TRẢ VỀ dòng vừa ghi để trình duyệt
-- đối chiếu (bài học 091). Học sinh đọc dòng của mình, giáo viên đọc mọi dòng (is_teacher()).
-- Thứ tự bài chỉ khoá ở giao diện, như Luyện tập: không bảng nào ở đây là hàng rào.

create table if not exists public.giao_trinh_hoc_vien (
  user_id uuid not null references auth.users (id) on delete cascade,
  cap text not null check (cap in ('A1', 'A2')),
  doi_tuong text not null check (doi_tuong in ('TP', 'JR')),
  bat_dau_tu text check (bat_dau_tu is null or bat_dau_tu ~ '^(a[12]-cd[1-9]|khoi)$'),
  cap_nhat_luc timestamptz not null default now(),
  primary key (user_id, cap)
);

create table if not exists public.giao_trinh_doc (
  user_id uuid not null references auth.users (id) on delete cascade,
  cap text not null check (cap in ('A1', 'A2')),
  ma_bai text not null check (ma_bai ~ '^a[12]-[a-z0-9-]{2,80}$'),
  xong_luc timestamptz not null default now(),
  primary key (user_id, cap, ma_bai)
);

create table if not exists public.giao_trinh_tu_danh_gia (
  user_id uuid not null references auth.users (id) on delete cascade,
  cap text not null check (cap in ('A1', 'A2')),
  ma_bai text not null check (ma_bai ~ '^a[12]-[a-z0-9-]{2,80}$'),
  muc jsonb not null check (jsonb_typeof(muc) = 'object' and length(muc::text) <= 2000),
  cap_nhat_luc timestamptz not null default now(),
  primary key (user_id, cap, ma_bai)
);

alter table public.giao_trinh_hoc_vien enable row level security;
alter table public.giao_trinh_doc enable row level security;
alter table public.giao_trinh_tu_danh_gia enable row level security;

drop policy if exists gt_hv_doc on public.giao_trinh_hoc_vien;
create policy gt_hv_doc on public.giao_trinh_hoc_vien for select to authenticated
  using (user_id = (select auth.uid()) or public.is_teacher());
drop policy if exists gt_doc_doc on public.giao_trinh_doc;
create policy gt_doc_doc on public.giao_trinh_doc for select to authenticated
  using (user_id = (select auth.uid()) or public.is_teacher());
drop policy if exists gt_tdg_doc on public.giao_trinh_tu_danh_gia;
create policy gt_tdg_doc on public.giao_trinh_tu_danh_gia for select to authenticated
  using (user_id = (select auth.uid()) or public.is_teacher());

-- Thu đích danh: REVOKE khỏi PUBLIC không gỡ quyền Supabase cấp sẵn cho anon/authenticated.
revoke all on public.giao_trinh_hoc_vien, public.giao_trinh_doc, public.giao_trinh_tu_danh_gia from public, anon, authenticated;
grant select on public.giao_trinh_hoc_vien, public.giao_trinh_doc, public.giao_trinh_tu_danh_gia to authenticated;

-- Chọn hoặc đổi đối tượng. Đổi đối tượng giữ nguyên điểm bắt đầu và tiến độ đọc.
create or replace function public.gt_dat_doi_tuong(p_cap text, p_doi_tuong text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := (select auth.uid());
  r public.giao_trinh_hoc_vien;
begin
  if v_uid is null then raise exception 'CHUA_DANG_NHAP' using errcode = '42501'; end if;
  if p_cap not in ('A1', 'A2') or p_doi_tuong not in ('TP', 'JR') then raise exception 'GIA_TRI_KHONG_HOP_LE' using errcode = '22023'; end if;
  insert into public.giao_trinh_hoc_vien as h (user_id, cap, doi_tuong)
  values (v_uid, p_cap, p_doi_tuong)
  on conflict (user_id, cap) do update set doi_tuong = excluded.doi_tuong, cap_nhat_luc = now()
  returning * into r;
  return jsonb_build_object('cap', r.cap, 'doi_tuong', r.doi_tuong, 'bat_dau_tu', r.bat_dau_tu);
end $$;

-- Ghi điểm bắt đầu từ bài xếp lớp. Chỉ ghi lần ĐẦU: làm lại bài xếp lớp không dời điểm bắt đầu
-- (muốn làm lại thì giáo viên xoá dòng). Trả về giá trị đang lưu, kể cả khi không ghi.
create or replace function public.gt_dat_bat_dau(p_cap text, p_bat_dau text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := (select auth.uid());
  r public.giao_trinh_hoc_vien;
begin
  if v_uid is null then raise exception 'CHUA_DANG_NHAP' using errcode = '42501'; end if;
  if p_cap not in ('A1', 'A2') or p_bat_dau is null or p_bat_dau !~ ('^(' || lower(p_cap) || '-cd[1-9]|khoi)$') then
    raise exception 'GIA_TRI_KHONG_HOP_LE' using errcode = '22023';
  end if;
  update public.giao_trinh_hoc_vien set bat_dau_tu = p_bat_dau, cap_nhat_luc = now()
   where user_id = v_uid and cap = p_cap and bat_dau_tu is null;
  select * into r from public.giao_trinh_hoc_vien where user_id = v_uid and cap = p_cap;
  if not found then raise exception 'CHUA_CHON_DOI_TUONG' using errcode = 'P0002'; end if;
  return jsonb_build_object('cap', r.cap, 'doi_tuong', r.doi_tuong, 'bat_dau_tu', r.bat_dau_tu);
end $$;

-- Đánh dấu đã đọc một bài học (gọi lại không sao). Trần 3 000 dòng mỗi người để không ai lấp bảng.
create or replace function public.gt_danh_dau_doc(p_cap text, p_ma text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := (select auth.uid());
  r public.giao_trinh_doc;
begin
  if v_uid is null then raise exception 'CHUA_DANG_NHAP' using errcode = '42501'; end if;
  if p_cap not in ('A1', 'A2') or p_ma is null or p_ma !~ ('^' || lower(p_cap) || '-[a-z0-9-]{2,80}$') then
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

-- Lưu phiếu tự đánh giá: { "<mục>": "tot" | "tam" | "chua" }.
create or replace function public.gt_luu_tu_danh_gia(p_cap text, p_ma text, p_muc jsonb)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := (select auth.uid());
  r public.giao_trinh_tu_danh_gia;
begin
  if v_uid is null then raise exception 'CHUA_DANG_NHAP' using errcode = '42501'; end if;
  if p_cap not in ('A1', 'A2') or p_ma is null or p_ma !~ ('^' || lower(p_cap) || '-[a-z0-9-]{2,80}$')
     or p_muc is null or jsonb_typeof(p_muc) <> 'object' or length(p_muc::text) > 2000
     or exists (select 1 from jsonb_each(p_muc) e where e.value not in ('"tot"'::jsonb, '"tam"'::jsonb, '"chua"'::jsonb)) then
    raise exception 'GIA_TRI_KHONG_HOP_LE' using errcode = '22023';
  end if;
  insert into public.giao_trinh_tu_danh_gia (user_id, cap, ma_bai, muc) values (v_uid, p_cap, p_ma, p_muc)
  on conflict (user_id, cap, ma_bai) do update set muc = excluded.muc, cap_nhat_luc = now()
  returning * into r;
  return jsonb_build_object('ma_bai', r.ma_bai, 'muc', r.muc);
end $$;

revoke all on function public.gt_dat_doi_tuong(text, text) from public, anon;
revoke all on function public.gt_dat_bat_dau(text, text) from public, anon;
revoke all on function public.gt_danh_dau_doc(text, text) from public, anon;
revoke all on function public.gt_luu_tu_danh_gia(text, text, jsonb) from public, anon;
grant execute on function public.gt_dat_doi_tuong(text, text) to authenticated;
grant execute on function public.gt_dat_bat_dau(text, text) to authenticated;
grant execute on function public.gt_danh_dau_doc(text, text) to authenticated;
grant execute on function public.gt_luu_tu_danh_gia(text, text, jsonb) to authenticated;
