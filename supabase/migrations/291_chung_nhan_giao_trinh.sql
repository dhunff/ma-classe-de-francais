-- 291 (17/12/2026): chứng nhận hoàn thành Giáo trình (ChungNhanA1.jsx), theo chủ dự án: « có thêm thông tin
-- QR Code để tra cứu chứng nhận và số giờ học ».
--
--   chung_nhan             mỗi người một chứng nhận cho mỗi cấp; mã NGẪU NHIÊN « FR-A1-XXXXXX » (không đánh số
--                          tuần tự: số tuần tự cho ai cũng dò ra tên mọi người đã nhận chứng nhận).
--   cap_chung_nhan(cap, ten)   học sinh nhận / cập nhật tên; trả về dòng vừa ghi (bài học 091).
--   tra_cuu_chung_nhan(ma)     CÔNG KHAI (anon): trang /chung-nhan/<mã> mà QR trỏ tới.
--
-- Giờ học = tổng thời gian làm bài ĐO ĐƯỢC (attempts.giay_lam, thi thử thì finished_at - started_at, kẹp 3 giờ một
-- lượt: cùng luật get_gio_hoc 106), tính lại mỗi lần nhận. Lượt trước 27/09/2026 không có giay_lam nên không vào.
--
-- GIỚI HẠN: luật « xong giáo trình » chỉ ở trình duyệt (tienTrinhGiaoTrinh), máy chủ không tính lại được; máy chủ
-- chỉ đòi người gọi đã vào Giáo trình cấp đó (giao_trinh_hoc_vien). Ai gọi thẳng RPC vẫn lấy được chứng nhận.

create table if not exists public.chung_nhan (
  ma text primary key check (ma ~ '^FR-A[12]-[A-Z0-9]{6}$'),
  user_id uuid not null references auth.users (id) on delete cascade,
  cap text not null check (cap in ('A1', 'A2')),
  ten text not null check (length(ten) between 1 and 60),
  phut integer not null default 0 check (phut >= 0),
  cap_luc timestamptz not null default now(),
  cap_nhat_luc timestamptz not null default now(),
  unique (user_id, cap)
);

alter table public.chung_nhan enable row level security;
drop policy if exists chung_nhan_doc on public.chung_nhan;
create policy chung_nhan_doc on public.chung_nhan for select to authenticated
  using (user_id = (select auth.uid()) or public.is_teacher());
revoke all on public.chung_nhan from public, anon, authenticated;
grant select on public.chung_nhan to authenticated;

create or replace function public.cap_chung_nhan(p_cap text, p_ten text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_ten text := btrim(coalesce(p_ten, ''));
  v_phut integer;
  v_ma text;
  v_dong public.chung_nhan;
  v_chu constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  i integer;
begin
  if v_uid is null then raise exception 'CAN_DANG_NHAP'; end if;
  if p_cap not in ('A1', 'A2') then raise exception 'CAP_KHONG_HOP_LE'; end if;
  if length(v_ten) < 1 or length(v_ten) > 60 then raise exception 'TEN_KHONG_HOP_LE'; end if;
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

  update public.chung_nhan set ten = v_ten, phut = v_phut, cap_nhat_luc = now()
   where user_id = v_uid and cap = p_cap
  returning * into v_dong;

  if v_dong.ma is null then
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

create or replace function public.tra_cuu_chung_nhan(p_ma text)
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select jsonb_build_object('ma', ma, 'cap', cap, 'ten', ten, 'phut', phut, 'cap_luc', cap_luc)
    from public.chung_nhan
   where ma = upper(btrim(coalesce(p_ma, '')));
$$;

revoke all on function public.cap_chung_nhan(text, text) from public, anon;
grant execute on function public.cap_chung_nhan(text, text) to authenticated;
revoke all on function public.tra_cuu_chung_nhan(text) from public;
grant execute on function public.tra_cuu_chung_nhan(text) to anon, authenticated;
