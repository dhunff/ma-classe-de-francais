-- 285: Báo lỗi / Góp ý cho trang bài GIÁO TRÌNH (11/12, chủ dự án: « thêm báo lỗi cho giáo trình luôn »).
-- Bài giáo trình không nằm trong bảng exercises (nội dung ở src/content/giaoTrinh), nên rpc 274 từ chối
-- (KHONG_CO_BAI). Nay nhận thêm mã « gt:<mã bài> » theo khuôn chữ thường, số, gạch nối; không đối chiếu
-- được với database nên chỉ chặn bằng khuôn. Mọi luật khác giữ nguyên như 274 (20 lần / 24 giờ, độ dài).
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
  if p_exercise like 'gt:%' then
    if p_exercise !~ '^gt:[a-z0-9]+(-[a-z0-9]+)*$' then
      raise exception 'KHONG_CO_BAI' using errcode = '22023';
    end if;
  elsif not exists (select 1 from public.exercises e where e.id = p_exercise) then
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
