-- 304 (21/12/2026, theo chủ dự án): SẢNH TRƯỚC GIỜ THI.
--
--   1. Thi LẺ một kỹ năng KHÔNG tính vào hạn mức 2 lượt/ngày. Thi cả đề vẫn tính 1 lượt.
--      Lượt lẻ vẫn ghi một dòng luot_thi (ky_nang khác null): exam_start dùng mốc bat_dau
--      của lượt « đang làm » để không nối vào attempt cũ.
--   2. Chế độ thi: 'thuong' | 'cuc_cang' (toàn màn hình + giám sát liêm chính).
--   3. Báo cáo liêm chính: số lần rời tab, số lần thoát toàn màn hình, có bị tự nộp
--      phần nào không. Chỉ ghi qua RPC ghi_su_co_thi (bảng không cấp quyền ghi).
--   4. the_de_thi(): mỗi đề có bao nhiêu thí sinh đã thử (đếm người, không đếm lượt) và
--      người gọi đã có huy hiệu Liêm chính ở đề đó chưa (xong cả đề ở chế độ cực căng,
--      không rời tab, không thoát toàn màn hình). Chỉ trả số đếm, không trả ai là ai.

alter table public.luot_thi add column if not exists ky_nang text;
alter table public.luot_thi add column if not exists che_do text not null default 'thuong';
alter table public.luot_thi add column if not exists roi_tab int not null default 0;
alter table public.luot_thi add column if not exists thoat_toan_man int not null default 0;
alter table public.luot_thi add column if not exists tu_nop int not null default 0;
alter table public.luot_thi drop constraint if exists luot_thi_che_do_hop_le;
alter table public.luot_thi add constraint luot_thi_che_do_hop_le check (che_do in ('thuong', 'cuc_cang'));
alter table public.luot_thi drop constraint if exists luot_thi_ky_nang_hop_le;
alter table public.luot_thi add constraint luot_thi_ky_nang_hop_le check (ky_nang is null or ky_nang in ('CO', 'CE', 'PE', 'PO', 'MS'));

-- Hạn mức chỉ đếm lượt THI CẢ ĐỀ.
create or replace function public.luot_thi_hom_nay()
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'gioi_han', 2,
    'da_dung', (select count(*) from public.luot_thi where user_id = (select auth.uid()) and ngay = public._ngay_vn() and ky_nang is null),
    'khong_gioi_han', public.is_teacher() or public.la_vip((select auth.uid())),
    'vip', public.la_vip((select auth.uid())));
$$;

-- Bỏ chữ ký cũ một tham số: bản mới có tham số mặc định, client cũ gọi { p_exam_id } vẫn trúng.
drop function if exists public.bat_dau_thi(uuid);
create or replace function public.bat_dau_thi(p_exam_id uuid, p_ky_nang text default null, p_che_do text default 'thuong')
returns jsonb language plpgsql security definer set search_path = public as $$
declare u uuid := auth.uid(); da int; v uuid;
begin
  if u is null then return jsonb_build_object('ok', false, 'ma', 'CHUA_DANG_NHAP'); end if;
  if p_ky_nang is not null and p_ky_nang not in ('CO', 'CE', 'PE', 'PO', 'MS') then
    return jsonb_build_object('ok', false, 'ma', 'KY_NANG_LA');
  end if;
  if coalesce(p_che_do, 'thuong') not in ('thuong', 'cuc_cang') then
    return jsonb_build_object('ok', false, 'ma', 'CHE_DO_LA');
  end if;
  if exists (select 1 from public.exams where id = p_exam_id and chi_vip)
     and not public.is_teacher() and not public.la_vip(u) then
    return jsonb_build_object('ok', false, 'ma', 'CAN_VIP');
  end if;
  perform pg_advisory_xact_lock(hashtext('luot_thi:' || u::text));
  select count(*) into da from public.luot_thi where user_id = u and ngay = public._ngay_vn() and ky_nang is null;
  if p_ky_nang is null and da >= 2 and not public.is_teacher() and not public.la_vip(u) then
    return jsonb_build_object('ok', false, 'ma', 'HET_LUOT', 'da_dung', da, 'gioi_han', 2);
  end if;
  update public.luot_thi set trang_thai = 'bo_do', ket_thuc = now() where user_id = u and trang_thai = 'dang_lam';
  insert into public.luot_thi (user_id, exam_id, ngay, ky_nang, che_do)
    values (u, p_exam_id, public._ngay_vn(), p_ky_nang, coalesce(p_che_do, 'thuong')) returning id into v;
  return jsonb_build_object('ok', true, 'luot_id', v,
    'da_dung', da + (case when p_ky_nang is null then 1 else 0 end), 'gioi_han', 2,
    'mien_luot', p_ky_nang is not null);
end $$;

-- Ghi sự cố liêm chính cho lượt ĐANG LÀM của chính người gọi. Trả về bộ đếm sau khi ghi.
create or replace function public.ghi_su_co_thi(p_luot uuid, p_loai text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare r record;
begin
  if p_loai not in ('roi_tab', 'thoat_toan_man', 'tu_nop') then
    return jsonb_build_object('ok', false, 'ma', 'LOAI_LA');
  end if;
  update public.luot_thi set
      roi_tab = roi_tab + (p_loai = 'roi_tab')::int,
      thoat_toan_man = thoat_toan_man + (p_loai = 'thoat_toan_man')::int,
      tu_nop = tu_nop + (p_loai = 'tu_nop')::int
    where id = p_luot and user_id = (select auth.uid()) and trang_thai = 'dang_lam'
    returning roi_tab, thoat_toan_man, tu_nop into r;
  if not found then return jsonb_build_object('ok', false, 'ma', 'KHONG_CO_LUOT'); end if;
  return jsonb_build_object('ok', true, 'roi_tab', r.roi_tab, 'thoat_toan_man', r.thoat_toan_man, 'tu_nop', r.tu_nop);
end $$;

create or replace function public.the_de_thi()
returns table (exam_id uuid, so_thi_sinh int, liem_chinh boolean)
language sql stable security definer set search_path = public as $$
  select e.id,
    (select count(distinct l.user_id)::int from public.luot_thi l where l.exam_id = e.id),
    exists (select 1 from public.luot_thi l where l.exam_id = e.id and l.user_id = (select auth.uid())
              and l.che_do = 'cuc_cang' and l.ky_nang is null and l.trang_thai = 'xong'
              and l.roi_tab = 0 and l.thoat_toan_man = 0 and l.tu_nop = 0)
  from public.exams e;
$$;

revoke all on function public.luot_thi_hom_nay() from public, anon;
revoke all on function public.bat_dau_thi(uuid, text, text) from public, anon;
revoke all on function public.ghi_su_co_thi(uuid, text) from public, anon;
revoke all on function public.the_de_thi() from public, anon;
grant execute on function public.luot_thi_hom_nay() to authenticated;
grant execute on function public.bat_dau_thi(uuid, text, text) to authenticated;
grant execute on function public.ghi_su_co_thi(uuid, text) to authenticated;
grant execute on function public.the_de_thi() to authenticated;
