-- 305 (22/12/2026): Thi cực căng phần 2, bổ sung cho 304 (304 đã chạy bản đầu, nên phần thêm
-- tách ra đây thay vì sửa 304).
--   · giay_roi: tổng số giây rời phòng thi; su_co_ngan: số sự cố dưới 3 giây.
--   · ghi_su_co_thi nhận thêm p_giay (đo lúc quay lại), bỏ chữ ký hai tham số cũ.
--   · _luot_liem_chinh: luật huy hiệu ở MỘT chỗ (client chép lại ở ExamMode › sachLiemChinh):
--     cả đề, cực căng, xong, không tự nộp, 0 sự cố hoặc đúng 1 sự cố ngắn.
--   · the_de_thi dùng luật đó; luot_liem_chinh_cua_toi cho trang Kết quả thi.

alter table public.luot_thi add column if not exists giay_roi int not null default 0;
alter table public.luot_thi add column if not exists su_co_ngan int not null default 0;

-- Ghi sự cố liêm chính cho lượt ĐANG LÀM của chính người gọi. Trả về bộ đếm sau khi ghi.
-- p_giay: thời gian rời (giây), client đo lúc QUAY LẠI. Kẹp 0..3600 để một số vô lý không
-- làm hỏng tổng. Đây là giám sát phía trình duyệt: số do trình duyệt báo, không phải bằng chứng.
drop function if exists public.ghi_su_co_thi(uuid, text);
create or replace function public.ghi_su_co_thi(p_luot uuid, p_loai text, p_giay int default 0)
returns jsonb language plpgsql security definer set search_path = public as $$
declare r record; g int := greatest(0, least(coalesce(p_giay, 0), 3600));
begin
  if p_loai not in ('roi_tab', 'thoat_toan_man', 'tu_nop') then
    return jsonb_build_object('ok', false, 'ma', 'LOAI_LA');
  end if;
  update public.luot_thi set
      roi_tab = roi_tab + (p_loai = 'roi_tab')::int,
      thoat_toan_man = thoat_toan_man + (p_loai = 'thoat_toan_man')::int,
      tu_nop = tu_nop + (p_loai = 'tu_nop')::int,
      giay_roi = giay_roi + (case when p_loai = 'tu_nop' then 0 else g end),
      su_co_ngan = su_co_ngan + (p_loai <> 'tu_nop' and g < 3)::int
    where id = p_luot and user_id = (select auth.uid()) and trang_thai = 'dang_lam'
    returning roi_tab, thoat_toan_man, tu_nop, giay_roi into r;
  if not found then return jsonb_build_object('ok', false, 'ma', 'KHONG_CO_LUOT'); end if;
  return jsonb_build_object('ok', true, 'roi_tab', r.roi_tab, 'thoat_toan_man', r.thoat_toan_man,
    'tu_nop', r.tu_nop, 'giay_roi', r.giay_roi);
end $$;

-- Luật huy hiệu « Thi Liêm Chính » (MỘT chỗ, client chép lại ở ExamMode › sachLiemChinh):
-- cả đề, chế độ cực căng, đã xong, không bị tự nộp, và 0 sự cố hoặc đúng 1 sự cố ngắn.
create or replace function public._luot_liem_chinh(l public.luot_thi)
returns boolean language sql immutable set search_path = public as $$
  select l.che_do = 'cuc_cang' and l.ky_nang is null and l.trang_thai = 'xong' and l.tu_nop = 0
    and (l.roi_tab + l.thoat_toan_man = 0 or (l.roi_tab + l.thoat_toan_man = 1 and l.su_co_ngan = 1));
$$;

create or replace function public.the_de_thi()
returns table (exam_id uuid, so_thi_sinh int, liem_chinh boolean)
language sql stable security definer set search_path = public as $$
  select e.id,
    (select count(distinct l.user_id)::int from public.luot_thi l where l.exam_id = e.id),
    exists (select 1 from public.luot_thi l where l.exam_id = e.id and l.user_id = (select auth.uid())
              and public._luot_liem_chinh(l))
  from public.exams e;
$$;

-- Lượt có huy hiệu của chính người gọi, để trang Kết quả thi gắn huy hiệu vào đúng buổi thi.
create or replace function public.luot_liem_chinh_cua_toi()
returns table (exam_id uuid, bat_dau timestamptz, ket_thuc timestamptz)
language sql stable security definer set search_path = public as $$
  select l.exam_id, l.bat_dau, l.ket_thuc from public.luot_thi l
  where l.user_id = (select auth.uid()) and public._luot_liem_chinh(l);
$$;

revoke all on function public.luot_thi_hom_nay() from public, anon;
revoke all on function public.bat_dau_thi(uuid, text, text) from public, anon;
revoke all on function public.ghi_su_co_thi(uuid, text, int) from public, anon;
revoke all on function public.the_de_thi() from public, anon;
revoke all on function public.luot_liem_chinh_cua_toi() from public, anon;
revoke all on function public._luot_liem_chinh(public.luot_thi) from public, anon, authenticated;
grant execute on function public.luot_thi_hom_nay() to authenticated;
grant execute on function public.bat_dau_thi(uuid, text, text) to authenticated;
grant execute on function public.ghi_su_co_thi(uuid, text, int) to authenticated;
grant execute on function public.the_de_thi() to authenticated;
grant execute on function public.luot_liem_chinh_cua_toi() to authenticated;
