-- 240 — Sự kiện học tập (Phần A, bước 3; chỉ số H3, H6, T3)
--
-- ══ VÌ SAO CÓ BẢNG NÀY ══
--
-- Trước 06/12 hệ thống chỉ biết KẾT QUẢ (attempts, answers), không biết QUÁ
-- TRÌNH: ai mở bài rồi bỏ, ai nghe audio mấy lần, ai xem lời giải trước khi làm
-- lại. Không có các dấu đó thì không phân biệt được « làm sai vì chưa hiểu » với
-- « làm sai vì bấm vội rồi bỏ ».
--
-- ══ LUẬT ══
--
--  · Danh sách loại ĐÓNG (CHECK). Thêm loại mới là sửa ràng buộc này, có chủ ý.
--  · du_lieu chỉ là số đếm, mã: KHÔNG chứa chữ học sinh gõ. Kẹp kích thước 512 byte
--    để không ai dùng nó làm chỗ chứa bài làm.
--  · KHÔNG policy nào: không ai đọc, không ai ghi thẳng qua API. Đường ghi duy
--    nhất là RPC ghi_su_kien (user_id lấy từ auth.uid(), không nhận từ client).
--    Giáo viên đọc qua RPC chỉ số ở bước 6, không đọc thô.
--  · Thu quyền ĐÍCH DANH anon, authenticated (REVOKE PUBLIC không gỡ quyền cấp
--    riêng cho hai vai đó: bẫy 022, 024, 063).
--  · Hàm TRẢ BIÊN NHẬN (bài học 091): số dòng đã ghi, số bị bỏ, lý do.
--  · Giữ chi tiết 180 ngày, sau đó gom theo tuần (quyết định Q5) bằng
--    don_su_kien_cu(), pg_cron gọi 03:00 VN mỗi Chủ nhật (pg_cron đã bật từ 167).
--
-- Xoá tài khoản: user_id FK on delete cascade, xoa-tai-khoan không phải sửa.
-- Kiểm ở 241 (lượt chạy riêng).

create table if not exists public.su_kien_hoc (
  id          bigserial primary key,
  user_id     uuid not null references auth.users(id) on delete cascade,
  loai        text not null,
  exercise_id text null,
  question_id text null,
  attempt_id  uuid null,
  du_lieu     jsonb not null default '{}'::jsonb,
  luc         timestamptz not null default now(),
  ghi_luc     timestamptz not null default now(),
  constraint su_kien_hoc_loai_hop_le check (loai in
    ('mo_bai','nop_bai','bo_bai','nghe_audio','xem_goi_y','xem_loi_giai')),
  constraint su_kien_hoc_du_lieu_nho check (
    jsonb_typeof(du_lieu) = 'object' and octet_length(du_lieu::text) <= 512),
  constraint su_kien_hoc_ma_ngan check (
    coalesce(length(exercise_id), 0) <= 100 and coalesce(length(question_id), 0) <= 100)
);

create index if not exists su_kien_hoc_user_luc on public.su_kien_hoc (user_id, luc desc);
create index if not exists su_kien_hoc_bai_loai on public.su_kien_hoc (exercise_id, loai);
-- Hạn mức đếm theo lúc MÁY CHỦ ghi (ghi_luc), không theo luc client gửi.
create index if not exists su_kien_hoc_user_ghi on public.su_kien_hoc (user_id, ghi_luc desc);

alter table public.su_kien_hoc enable row level security;
revoke all on public.su_kien_hoc from public, anon, authenticated;
revoke all on sequence public.su_kien_hoc_id_seq from public, anon, authenticated;

-- Bảng gom tuần: tuan = thứ Hai của tuần (giờ VN).
create table if not exists public.su_kien_hoc_tuan (
  user_id uuid not null references auth.users(id) on delete cascade,
  tuan    date not null,
  loai    text not null,
  so_lan  int  not null default 0 check (so_lan >= 0),
  primary key (user_id, tuan, loai)
);
alter table public.su_kien_hoc_tuan enable row level security;
revoke all on public.su_kien_hoc_tuan from public, anon, authenticated;

-- ── Ghi theo lô ──
-- p_ds: mảng tối đa 50 phần tử { loai, exercise_id?, question_id?, attempt_id?, du_lieu?, luc? }.
-- Phần tử hỏng (loại lạ, lúc ngoài now() ± 1 ngày, du_lieu quá lớn) bị BỎ, không
-- làm hỏng cả lô. Vượt 2 000 sự kiện / 24 giờ thì bỏ phần dư.
create or replace function public.ghi_su_kien(p_ds jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  ai uuid := (select auth.uid());
  tong int;
  da_ghi_24h int;
  con_lai int;
  so_ghi int := 0;
begin
  if ai is null then
    raise exception 'chưa đăng nhập' using errcode = '42501';
  end if;
  if p_ds is null or jsonb_typeof(p_ds) <> 'array' then
    raise exception 'p_ds phải là mảng' using errcode = '22023';
  end if;
  tong := jsonb_array_length(p_ds);
  if tong > 50 then
    raise exception 'tối đa 50 sự kiện một lần (gửi %)', tong using errcode = '22023';
  end if;

  select count(*) into da_ghi_24h from public.su_kien_hoc
   where user_id = ai and ghi_luc > now() - interval '24 hours';
  con_lai := greatest(0, 2000 - da_ghi_24h);

  with vao as (
    select e,
           nullif(e->>'luc', '') as luc_txt
      from jsonb_array_elements(p_ds) e
     where jsonb_typeof(e) = 'object'
  ), sach as (
    select e->>'loai' as loai,
           left(nullif(e->>'exercise_id', ''), 100) as exercise_id,
           left(nullif(e->>'question_id', ''), 100) as question_id,
           case when (e->>'attempt_id') ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
                then (e->>'attempt_id')::uuid end as attempt_id,
           case when jsonb_typeof(e->'du_lieu') = 'object' then e->'du_lieu' else '{}'::jsonb end as du_lieu,
           case when luc_txt ~ '^\d{4}-\d{2}-\d{2}T' then luc_txt::timestamptz else now() end as luc
      from vao
  ), hop_le as (
    select * from sach
     where loai in ('mo_bai','nop_bai','bo_bai','nghe_audio','xem_goi_y','xem_loi_giai')
       and octet_length(du_lieu::text) <= 512
       and luc between now() - interval '1 day' and now() + interval '1 day'
     limit con_lai
  ), ghi as (
    insert into public.su_kien_hoc (user_id, loai, exercise_id, question_id, attempt_id, du_lieu, luc)
    select ai, loai, exercise_id, question_id, attempt_id, du_lieu, luc from hop_le
    returning 1
  )
  select count(*) into so_ghi from ghi;

  return jsonb_build_object(
    'uid', ai,
    'nhan', tong,
    'ghi', so_ghi,
    'bo', tong - so_ghi,
    'con_han_muc', con_lai - so_ghi
  );
end;
$$;

revoke all on function public.ghi_su_kien(jsonb) from public, anon, authenticated;
grant execute on function public.ghi_su_kien(jsonb) to authenticated;

-- ── Gom tuần rồi xoá chi tiết cũ hơn 180 ngày ──
create or replace function public.don_su_kien_cu()
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  moc timestamptz := now() - interval '180 days';
  so_gom int; so_xoa int;
begin
  insert into public.su_kien_hoc_tuan (user_id, tuan, loai, so_lan)
  select user_id,
         date_trunc('week', luc at time zone 'Asia/Ho_Chi_Minh')::date,
         loai, count(*)
    from public.su_kien_hoc
   where luc < moc
   group by 1, 2, 3
  on conflict (user_id, tuan, loai) do update
     set so_lan = public.su_kien_hoc_tuan.so_lan + excluded.so_lan;
  get diagnostics so_gom = row_count;

  delete from public.su_kien_hoc where luc < moc;
  get diagnostics so_xoa = row_count;

  return jsonb_build_object('nhom_tuan', so_gom, 'dong_xoa', so_xoa);
end;
$$;

revoke all on function public.don_su_kien_cu() from public, anon, authenticated;

-- 20:00 UTC thứ Bảy = 03:00 VN Chủ nhật. Chạy lại migration thì gỡ lịch cũ trước.
select cron.unschedule('don-su-kien-cu') where exists (select 1 from cron.job where jobname = 'don-su-kien-cu');
select cron.schedule('don-su-kien-cu', '0 20 * * 6', $$select public.don_su_kien_cu()$$);
