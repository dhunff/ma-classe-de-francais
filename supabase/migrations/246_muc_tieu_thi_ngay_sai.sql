-- 246 — sửa dat_muc_tieu_thi (244): ngày không tồn tại phải trả ngay_thi_invalid.
--
-- 244 chép giả định của 051: « to_date KHÔNG ném lỗi với 2020-02-31, nó lặng lẽ cuộn
-- sang tháng sau ». Trên Postgres đang chạy thì SAI: to_date('2027-02-31') ném 22008
-- (date/time field value out of range). scripts/kiem-rls-244.sql bắt được 06/12.
-- Ghi vẫn bị chặn, nhưng học sinh đọc một lỗi thô thay vì « ngày không hợp lệ ».
-- Nay bọc phép đổi ngày trong khối exception; vòng to_char vẫn giữ cho bản Postgres
-- nào còn cuộn ngày.

create or replace function public.dat_muc_tieu_thi(p_ky_thi text, p_ngay_thi text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_ky text := nullif(btrim(coalesce(p_ky_thi, '')), '');
  v_txt text := nullif(btrim(coalesce(p_ngay_thi, '')), '');
  v_ngay date;
  v_kq record;
begin
  if v_uid is null then
    return jsonb_build_object('ok', false, 'error', 'not_signed_in');
  end if;
  if v_ky is not null and v_ky not in ('DELF_A1', 'DELF_A2', 'DELF_B1', 'DELF_B2', 'DALF_C1', 'TCF_CA', 'TCF_TP') then
    return jsonb_build_object('ok', false, 'error', 'ky_thi_invalid');
  end if;
  if v_txt is not null then
    if v_txt !~ '^\d{4}-\d{2}-\d{2}$' then
      return jsonb_build_object('ok', false, 'error', 'ngay_thi_invalid');
    end if;
    begin
      v_ngay := to_date(v_txt, 'YYYY-MM-DD');
    exception when others then
      return jsonb_build_object('ok', false, 'error', 'ngay_thi_invalid');
    end;
    if to_char(v_ngay, 'YYYY-MM-DD') <> v_txt
       or v_ngay < current_date - 1 or v_ngay > current_date + interval '3 years' then
      return jsonb_build_object('ok', false, 'error', 'ngay_thi_invalid');
    end if;
  end if;

  update public.profiles set ky_thi = v_ky, ngay_thi = v_ngay
   where id = v_uid
  returning ky_thi, ngay_thi into v_kq;

  if not found then
    return jsonb_build_object('ok', false, 'error', 'no_profile');
  end if;
  return jsonb_build_object('ok', true, 'uid', v_uid, 'ky_thi', v_kq.ky_thi, 'ngay_thi', v_kq.ngay_thi);
end $$;

revoke all on function public.dat_muc_tieu_thi(text, text) from public, anon, authenticated;
grant execute on function public.dat_muc_tieu_thi(text, text) to authenticated;
