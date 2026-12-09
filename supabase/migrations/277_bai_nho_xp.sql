-- 277: XP cho « bài nhỏ » sau mỗi nhóm từ trong bảng giáo trình (10/12, chủ dự án: « cho bài nhỏ cộng XP luôn »).
--
-- Luật: cộng qua cong_xp (vẫn chịu trần 60/ngày, 300/tuần của migration 117), least(3, 1 + đúng/3) XP,
-- CHỈ lần đầu mỗi nhóm (`p_ma` do client dựng từ nội dung nhóm, trùng ref trong xp_so_cai là thôi),
-- tối đa 10 lần có XP mỗi ngày. Làm lại vẫn được, chỉ không cộng nữa. Có đúng ít nhất một câu mới cộng.
-- Ghi ngày học như trò chơi (_ghi_ngay_hoc).

alter table public.xp_so_cai drop constraint if exists xp_so_cai_ly_do_check;
alter table public.xp_so_cai add constraint xp_so_cai_ly_do_check
  check (ly_do = any (array['hoan_thanh_bai', 'doi_bai', 'qua_man_lo_trinh', 'diem_danh', 'moc_chuoi', 'tro_choi', 'bai_nho']));

create or replace function public.ghi_bai_nho(p_ma text, p_dung int, p_tong int)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_uid uuid := auth.uid();
  v_ngay timestamptz := date_trunc('day', now() at time zone 'Asia/Ho_Chi_Minh') at time zone 'Asia/Ho_Chi_Minh';
  v_ma text := 'bai_nho:' || coalesce(p_ma, '');
  v_xp int := 0;
begin
  if v_uid is null then raise exception 'CHUA_DANG_NHAP' using errcode = '42501'; end if;
  if p_ma is null or p_ma !~ '^[a-z0-9:-]{3,80}$'
     or p_tong is null or p_tong not between 1 and 30
     or p_dung is null or p_dung not between 0 and p_tong then
    raise exception 'SAI_DU_LIEU' using errcode = '22023';
  end if;
  if p_dung > 0
     and not exists (select 1 from public.xp_so_cai where user_id = v_uid and ly_do = 'bai_nho' and ref = v_ma)
     and (select count(*) from public.xp_so_cai where user_id = v_uid and ly_do = 'bai_nho' and created_at >= v_ngay) < 10 then
    v_xp := public.cong_xp(v_uid, least(3, 1 + p_dung / 3), 'bai_nho', v_ma);
  end if;
  perform public._ghi_ngay_hoc(v_uid);
  return jsonb_build_object('ok', true, 'xp', v_xp);
end $$;
revoke all on function public.ghi_bai_nho(text, int, int) from public, anon;
grant execute on function public.ghi_bai_nho(text, int, int) to authenticated;
