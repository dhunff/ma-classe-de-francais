-- 244 — Ngày thi và kỳ thi mục tiêu (Phần A bước 5; chỉ số N6, quyết định Q4: tuỳ chọn).
--
-- Hai cột trên profiles, đều có thể trống. Ghi qua RPC RIÊNG dat_muc_tieu_thi, không
-- qua update_my_profile: hàm đó ghi đủ chín trường mỗi lần (thiếu một là xoá), và
-- check:identity ghim đúng chín tham số. Không mở policy update nào trên profiles
-- (bẫy « học sinh tự phong giáo viên », 046/086).
--
-- Kiểm ngày ở HÀM, không ở CHECK: CHECK đòi biểu thức IMMUTABLE, « hôm nay » thì không.
-- Khoảng nhận: từ hôm qua (lệch múi giờ VN/UTC) tới 3 năm sau. Ngày đã qua sau khi
-- lưu vẫn giữ nguyên: đó là ngày thi thật của người ta, không phải lỗi.
--
-- Hàm TRẢ BIÊN NHẬN (091): đọc lại hai cột sau khi ghi.

alter table public.profiles add column if not exists ky_thi text null;
alter table public.profiles add column if not exists ngay_thi date null;

alter table public.profiles drop constraint if exists profiles_ky_thi_hop_le;
alter table public.profiles add constraint profiles_ky_thi_hop_le check (ky_thi is null or ky_thi in
  ('DELF_A1', 'DELF_A2', 'DELF_B1', 'DELF_B2', 'DALF_C1', 'TCF_CA', 'TCF_TP'));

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
    -- Như ngày sinh (051): regex chặn dạng, vòng to_date → to_char chặn « 2027-02-31 ».
    -- SAI: to_date ném 22008 với ngày đó. Đã sửa ở 246, đừng chép khuôn này.
    if v_txt !~ '^\d{4}-\d{2}-\d{2}$'
       or to_char(to_date(v_txt, 'YYYY-MM-DD'), 'YYYY-MM-DD') <> v_txt then
      return jsonb_build_object('ok', false, 'error', 'ngay_thi_invalid');
    end if;
    v_ngay := to_date(v_txt, 'YYYY-MM-DD');
    if v_ngay < current_date - 1 or v_ngay > current_date + interval '3 years' then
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
