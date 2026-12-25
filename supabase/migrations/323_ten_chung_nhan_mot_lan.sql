-- 323 (25/12/2026), theo chủ dự án: « với từng loại chứng nhận chỉ được điền tên đúng 1 lần thôi, không điền tên với
-- từ ngữ không phù hợp ». Chốt ở máy chủ, giao diện chỉ là lớp ngoài.
--
--   ten_chung_nhan_hop_le(ten)       chỉ chữ cái, dấu cách, . ' -; không từ cấm. Cùng luật src/shared/tenChungNhan.js
--                                    (check:tenchungnhan so hai danh sách).
--   ten_chung_nhan                   tên đã chốt cho chứng nhận từng chủ đề, mỗi người một dòng mỗi chủ đề.
--   chot_ten_chung_nhan(loai, ten)   ghi lần đầu; gọi lại thì trả tên cũ, KHÔNG đổi.
--   cap_chung_nhan(cap, ten)         chép từ 291: chứng nhận cả cấp cũng giữ tên lần đầu (trước đây mỗi lần gọi là ghi đè).
--
-- Không sửa, không xoá dòng nào đang có. Học sinh gõ sai tên thật thì chỉ quản trị sửa được bằng SQL.

create or replace function public.gon_ten_chung_nhan(p text)
returns text language sql immutable set search_path = public
as $$ select btrim(regexp_replace(normalize(coalesce(p, ''), NFC), '\s+', ' ', 'g')) $$;

create or replace function public.ten_chung_nhan_hop_le(p text)
returns boolean
language plpgsql
immutable
set search_path = public
as $$
declare
  v text := public.gon_ten_chung_nhan(p);
  v_cau text := btrim(regexp_replace(lower(v), '[^[:alpha:]]+', ' ', 'g'));
  v_roi text := '';
  v_cam constant text[] := array[
    'lồn', 'cặc', 'cặk', 'buồi', 'địt', 'đjt', 'đĩ', 'đéo', 'đếch', 'đụ', 'đệt', 'cứt', 'ỉa', 'đái', 'dái',
    'vú', 'nứng', 'chịch', 'dâm', 'điếm', 'hiếp', 'chó', 'mày', 'thằng ngu', 'con ngu', 'đồ ngu', 'ngu ngốc',
    'ngu học', 'ngu như', 'ngu vl', 'thằng điên', 'con điên', 'đồ điên', 'con lợn', 'đồ lợn', 'khốn nạn',
    'mất dạy', 'súc vật', 'biến thái', 'bố mày', 'ma túy', 'ma tuý', 'dit me', 'du ma may', 'con cac',
    'cai lon', 'mat lon', 'dau buoi', 'oc cho', 'thang ngu', 'ngu hoc', 'ngu nhu', 'me may',
    'bo may', 'dcm', 'đcm', 'đkm', 'dkm', 'đmm', 'dmm', 'vcl', 'vkl', 'vãi', 'clgt', 'cc', 'đm', 'vl',
    'merde', 'putain', 'connard', 'connasse', 'salope', 'salaud', 'enculé', 'encule', 'enculer', 'pute',
    'bite', 'couille', 'couilles', 'nique', 'niquer', 'foutre', 'cul', 'fuck', 'fucker', 'fucking', 'fuk',
    'motherfucker', 'shit', 'bullshit', 'bitch', 'asshole', 'pussy', 'cunt', 'nigger', 'nigga', 'whore',
    'slut', 'bastard', 'porn', 'sex', 'sexy', 'penis', 'vagina', 'rape', 'nazi', 'hitler', 'ẩn danh',
    'không tên', 'test', 'admin', 'fracile', 'anonymous', 'abc', 'asdf', 'qwerty'
  ];
begin
  if length(v) < 2 or length(v) > 60 then return false; end if;
  if v !~ '^[[:alpha:] .''’-]+$' then return false; end if;
  if lower(v) ~ '(.)\1\1' then return false; end if;
  if length(replace(v_cau, ' ', '')) < 2 then return false; end if;
  -- Viết rời từng chữ (« f u c k ») thì ghép lại rồi so.
  if v_cau ~ '^[[:alpha:]]( [[:alpha:]]){2,}$' then v_roi := replace(v_cau, ' ', ''); end if;
  return not exists (select 1 from unnest(v_cam) c
                      where position(' ' || c || ' ' in ' ' || v_cau || ' ') > 0 or c = v_roi);
end;
$$;

create table if not exists public.ten_chung_nhan (
  user_id uuid not null references auth.users (id) on delete cascade,
  loai text not null check (loai ~ '^a[12]-cd[0-9]{1,2}$'),
  ten text not null check (length(ten) between 2 and 60),
  luc timestamptz not null default now(),
  primary key (user_id, loai)
);
alter table public.ten_chung_nhan enable row level security;
drop policy if exists ten_chung_nhan_doc on public.ten_chung_nhan;
create policy ten_chung_nhan_doc on public.ten_chung_nhan for select to authenticated
  using (user_id = (select auth.uid()) or public.is_teacher());
revoke all on public.ten_chung_nhan from public, anon, authenticated;
grant select on public.ten_chung_nhan to authenticated;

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
  if p_loai is null or p_loai !~ '^a[12]-cd[0-9]{1,2}$' then raise exception 'LOAI_KHONG_HOP_LE'; end if;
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
  if p_cap not in ('A1', 'A2') then raise exception 'CAP_KHONG_HOP_LE'; end if;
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

revoke all on function public.gon_ten_chung_nhan(text) from public, anon, authenticated;
revoke all on function public.ten_chung_nhan_hop_le(text) from public, anon, authenticated;
revoke all on function public.chot_ten_chung_nhan(text, text) from public, anon;
grant execute on function public.chot_ten_chung_nhan(text, text) to authenticated;
revoke all on function public.cap_chung_nhan(text, text) from public, anon;
grant execute on function public.cap_chung_nhan(text, text) to authenticated;
