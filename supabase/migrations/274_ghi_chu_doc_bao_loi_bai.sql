-- 274 · Màn làm bài Đọc chia đôi (09/12, theo chủ dự án): tô nhiều màu, ghi chú, báo lỗi bài.
--
-- 1. so_tu (151, 152): đoạn tô (loai 'to') có thêm MÀU; ghi chú là đoạn tô kèm nội dung ở cột
--    ghi_chu có sẵn (≤ 300 ký tự), không cần loại mới. Chủ dự án chọn lưu ở bảng này thay vì
--    localStorage để đổi máy vẫn còn.
-- 2. Đoạn tô KHÔNG phải thẻ ôn. « Ôn hôm nay » (253, 258) lấy mọi dòng so_tu có due_at tới hạn,
--    nên 40 đoạn tô đang có hiện ra như thẻ Flashcard (mặt trước là cả câu, mặt sau trống). Đẩy
--    due_at của đoạn tô ra rất xa (cũ và mới, qua trigger) thay vì viết lại hàm on_hom_nay.
-- 3. bao_loi_bai: học sinh báo lỗi / góp ý về một bài luyện hoặc một câu của bài. Theo khuôn
--    ngu_phap_bao_loi (149): không policy ghi, đường ghi duy nhất là RPC, 20 lần / 24 giờ.

-- 1 ─────────────────────────────────────────────────────────────────────────
alter table public.so_tu
  add column if not exists mau text check (mau in ('vang', 'xanh', 'hong', 'tim'));
-- 257 thu quyền UPDATE mức bảng, cấp lại từng cột; đổi màu một đoạn tô cần cột mau.
grant update (mau) on public.so_tu to authenticated;

-- 2 ─────────────────────────────────────────────────────────────────────────
create or replace function public.so_tu_to_khong_on()
returns trigger language plpgsql set search_path = public as $$
begin
  if new.loai = 'to' then new.due_at := date '9999-12-31'; end if;
  return new;
end $$;
drop trigger if exists so_tu_to_khong_on on public.so_tu;
create trigger so_tu_to_khong_on before insert or update of loai on public.so_tu
  for each row execute function public.so_tu_to_khong_on();
-- Trigger ngay_hoc (254) coi đổi due_at là một lần ôn và ghi ngày học: tắt nó trong lúc dọn,
-- kẻo 40 dòng này đắp ngày học hôm nay cho người không học.
alter table public.so_tu disable trigger ngay_hoc;
update public.so_tu set due_at = date '9999-12-31' where loai = 'to' and due_at <> date '9999-12-31';
alter table public.so_tu enable trigger ngay_hoc;

-- 3 ─────────────────────────────────────────────────────────────────────────
create table if not exists public.bao_loi_bai (
  id           bigserial primary key,
  user_id      uuid not null references auth.users(id) on delete cascade,
  exercise_id  text not null check (char_length(exercise_id) between 1 and 80),
  question_id  text check (char_length(question_id) <= 80),
  loai         text not null check (loai in ('sai_de', 'sai_dap_an', 'chinh_ta', 'gop_y', 'khac')),
  ghi_chu      text not null check (char_length(btrim(ghi_chu)) between 1 and 1000),
  tao_luc      timestamptz not null default now(),
  da_xu_ly     boolean not null default false,
  xu_ly_luc    timestamptz
);
create index if not exists bao_loi_bai_mo on public.bao_loi_bai (da_xu_ly, tao_luc desc);
alter table public.bao_loi_bai enable row level security;
drop policy if exists bao_loi_bai_doc on public.bao_loi_bai;
create policy bao_loi_bai_doc on public.bao_loi_bai for select to authenticated
  using (user_id = (select auth.uid()) or public.is_teacher());
revoke insert, update, delete on public.bao_loi_bai from anon, authenticated;
revoke select on public.bao_loi_bai from anon;
grant select on public.bao_loi_bai to authenticated;

create or replace function public.bao_loi_bai(p_exercise text, p_question text, p_loai text, p_ghi_chu text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_uid uuid := auth.uid(); v_id bigint;
begin
  if v_uid is null then raise exception 'CHUA_DANG_NHAP' using errcode = '42501'; end if;
  if coalesce(char_length(p_exercise), 0) not between 1 and 80
     or char_length(coalesce(p_question, '')) > 80
     or p_loai is null or p_loai not in ('sai_de', 'sai_dap_an', 'chinh_ta', 'gop_y', 'khac')
     or coalesce(char_length(btrim(p_ghi_chu)), 0) not between 1 and 1000 then
    raise exception 'SAI_DU_LIEU' using errcode = '22023';
  end if;
  if not exists (select 1 from public.exercises e where e.id = p_exercise) then
    raise exception 'KHONG_CO_BAI' using errcode = '22023';
  end if;
  if (select count(*) from public.bao_loi_bai where user_id = v_uid and tao_luc > now() - interval '24 hours') >= 20 then
    raise exception 'HET_LUOT_BAO_LOI' using errcode = 'P0001';
  end if;
  insert into public.bao_loi_bai (user_id, exercise_id, question_id, loai, ghi_chu)
  values (v_uid, p_exercise, nullif(p_question, ''), p_loai, btrim(p_ghi_chu)) returning id into v_id;
  return jsonb_build_object('ok', true, 'id', v_id);
end $$;
revoke all on function public.bao_loi_bai(text, text, text, text) from public, anon;
grant execute on function public.bao_loi_bai(text, text, text, text) to authenticated;

create or replace function public.xu_ly_bao_loi_bai(p_id bigint, p_xong boolean)
returns jsonb language plpgsql security definer set search_path = public as $$
declare n int;
begin
  if not public.is_teacher() then raise exception 'CHI_GIAO_VIEN' using errcode = '42501'; end if;
  update public.bao_loi_bai set da_xu_ly = p_xong, xu_ly_luc = case when p_xong then now() end where id = p_id;
  get diagnostics n = row_count;
  return jsonb_build_object('ok', n = 1, 'so_dong', n);
end $$;
revoke all on function public.xu_ly_bao_loi_bai(bigint, boolean) from public, anon;
grant execute on function public.xu_ly_bao_loi_bai(bigint, boolean) to authenticated;
