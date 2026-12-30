-- 361: đáp án và neo cho quản trị soạn bài, trả MỘT khối jsonb thay vì trả bảng.
--
-- Đo 28/12/2026: mở « Les verbes en -IR au présent de l'indicatif » trong trình soạn, không câu nào có đáp án dù
-- database có đủ. get_answer_keys (040) trả bảng, PostgREST cắt kết quả hàm ở 1000 dòng mà không báo, còn kho
-- luyện tập có hơn 10 000 câu. Bấm Lưu ở trạng thái đó là xoá đáp án của bài. get_neo_giao_vien (093) cùng kiểu.
--
-- Theo khuôn loi_giai_quan_tri (352): { mã câu: giá trị | null }, MỌI câu đều có mặt, để trình duyệt phân biệt
-- « chưa có » với « tải thiếu ». File này chỉ MỞ thêm. Hai hàm cũ giữ nguyên vì tab chưa tải lại còn gọi.

create or replace function public.dap_an_quan_tri(p_exercise_ids text[])
returns jsonb
language plpgsql stable security definer set search_path = ''
as $$
begin
  if not public.is_teacher() then
    raise exception 'chỉ quản trị mới đọc được đáp án khi soạn' using errcode = '42501';
  end if;
  return coalesce((
    select jsonb_object_agg(q.id, q.answer_key)
      from public.questions q where q.exercise_id = any(p_exercise_ids)), '{}'::jsonb);
end $$;

create or replace function public.neo_quan_tri(p_exercise_ids text[])
returns jsonb
language plpgsql stable security definer set search_path = ''
as $$
begin
  if not public.is_teacher() then
    raise exception 'chỉ quản trị mới đọc được neo khi soạn' using errcode = '42501';
  end if;
  return coalesce((
    select jsonb_object_agg(q.id, q.evidence)
      from public.questions q where q.exercise_id = any(p_exercise_ids)), '{}'::jsonb);
end $$;

revoke all on function public.dap_an_quan_tri(text[]) from public, anon, authenticated;
revoke all on function public.neo_quan_tri(text[])    from public, anon, authenticated;
grant execute on function public.dap_an_quan_tri(text[]) to authenticated;
grant execute on function public.neo_quan_tri(text[])    to authenticated;

notify pgrst, 'reload schema';
