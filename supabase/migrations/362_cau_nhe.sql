-- 362: danh sách câu hỏi bản NHẸ của một kho (mã, thứ tự, loại), xét quyền MỘT lần cho mỗi bài.
--
-- Đo 30/12/2026: khách mở Luyện thi thấy bài nhưng 0 câu hỏi. Policy questions_read gọi can_open_exercise() cho
-- TỪNG CÂU (gần 11 000 lần, khoảng 2 giây), cộng count=exact thì vượt trần 3 giây của vai anon (57014). Bỏ phép
-- đếm không đủ: mười trang tải song song cũng bị cắt cả mười. Học sinh có trần 8 giây nên chỉ thấy chậm.
--
-- Hàm này dùng đúng can_open_exercise(), nhưng cho từng BÀI (1 600 lần): đo 0,33 giây, cùng 9 125 câu. Chỉ trả mã,
-- thứ tự, loại: không đề bài, không đáp án, không lời giải. Policy của bảng giữ nguyên.
--
-- Trả MỘT khối jsonb { mã bài: [[mã câu, ord, loại], …] }: trả bảng thì PostgREST cắt ở 1000 dòng mà không báo.
create or replace function public.cau_nhe(p_store text)
returns jsonb
language sql stable security definer set search_path = ''
as $$
  select coalesce(jsonb_object_agg(t.exercise_id, t.ds), '{}'::jsonb)
    from (select q.exercise_id, jsonb_agg(jsonb_build_array(q.id, q.ord, q.type) order by q.ord, q.id) as ds
            from public.questions q
           where q.exercise_id in (select e.id from public.exercises e
                                    where e.store = p_store and public.can_open_exercise(e.id))
           group by q.exercise_id) t;
$$;

revoke all on function public.cau_nhe(text) from public, anon, authenticated;
grant execute on function public.cau_nhe(text) to anon, authenticated;

notify pgrst, 'reload schema';
