-- 352: đường MỚI để đọc lời giải (questions.explanation). Bước một của hai, bước hai là 353 (khoá cột).
--
-- Đo 28/12/2026: khoá anon đọc được 8 157 lời giải qua PostgREST, phần lớn ghi thẳng « Đáp án: … ». Cột
-- answer_key đã khoá từ 022, nhưng lời giải nói ra cùng một điều.
--
-- Sau 353 không trình duyệt nào đọc thẳng cột này nữa. Lời giải đi ba đường:
--   · câu làm sai: Edge Function `grade` / `cham-on-tap` trả kèm kết quả (đã có sẵn, không đổi);
--   · học sinh đã nộp bài: loi_giai_bai() dưới đây (lời nghe tô đáp án, bài đã chữa);
--   · quản trị soạn bài: loi_giai_quan_tri() dưới đây.
-- File này chỉ MỞ thêm, không đóng gì, nên chạy trước khi đưa bản web mới lên.

/* Trả MỘT khối jsonb { mã câu: lời giải | null }, KHÔNG trả bảng: PostgREST cắt cả kết quả hàm ở 1000 dòng mà
   không báo, kho luyện tập có hơn 10 000 câu. Mọi câu đều có mặt trong khối, kể cả câu chưa có lời giải, để
   trình duyệt phân biệt « chưa có » với « tải thiếu »: tải thiếu rồi bấm Lưu là xoá mất lời giải. */
create or replace function public.loi_giai_quan_tri(p_exercise_ids text[])
returns jsonb
language plpgsql stable security definer set search_path = ''
as $$
begin
  if not public.is_teacher() then
    raise exception 'chỉ quản trị mới đọc được lời giải khi soạn' using errcode = '42501';
  end if;
  return coalesce((
    select jsonb_object_agg(q.id, q.explanation)
      from public.questions q where q.exercise_id = any(p_exercise_ids)), '{}'::jsonb);
end $$;

/* Học sinh: chỉ bài mình ĐÃ NỘP, cùng cổng với corrige_bai (126). attempts.finished_at chỉ máy chủ ghi được.
   Bài được giao kiểu cũ (kho assignment) không tạo attempts, nên nhận thêm bài nộp đã chữa. Cột graded do học
   sinh ghi được (submissions_update_own), vì vậy nhánh này chỉ mở cho kho assignment, không mở kho luyện tập
   hay đề thi. */
create or replace function public.loi_giai_bai(p_exercise_id text)
returns jsonb
language plpgsql stable security definer set search_path = ''
as $$
declare u uuid := (select auth.uid());
begin
  if u is null then raise exception 'CHUA_DANG_NHAP' using errcode = '42501'; end if;
  if not (public.is_teacher()
    or exists (select 1 from public.attempts a
                where a.user_id = u and a.exercise_id = p_exercise_id and a.finished_at is not null)
    or exists (select 1 from public.submissions s join public.exercises x on x.id = s.exercise_id
                where s.user_id = u and s.exercise_id = p_exercise_id and s.graded and x.store = 'assignment'))
  then return '{}'::jsonb; end if;
  return coalesce((
    select jsonb_object_agg(q.id, q.explanation)
      from public.questions q
     where q.exercise_id = p_exercise_id and coalesce(btrim(q.explanation), '') <> ''), '{}'::jsonb);
end $$;

revoke all on function public.loi_giai_quan_tri(text[]) from public, anon, authenticated;
revoke all on function public.loi_giai_bai(text)        from public, anon, authenticated;
grant execute on function public.loi_giai_quan_tri(text[]) to authenticated;
grant execute on function public.loi_giai_bai(text)        to authenticated;

/* luu_cau_hoi (104) thêm MỘT chốt: không nhận danh sách rỗng cho bài đang có câu hỏi. Sau 353, tab quản trị còn
   chạy bản web cũ sẽ đọc câu hỏi hỏng và hiện bài 0 câu; bấm Lưu ở đó là xoá sạch câu hỏi, đáp án, lời giải.
   Phần còn lại giữ nguyên văn 104. */
create or replace function public.luu_cau_hoi(p_exercise_id text, p_rows jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  r   jsonb;
  ids text[] := '{}';
  so  int;
begin
  if not public.is_teacher() then
    raise exception 'chỉ giáo viên mới lưu được bài' using errcode = '42501';
  end if;
  if not exists (select 1 from public.exercises where id = p_exercise_id) then
    raise exception 'không có bài %', p_exercise_id using errcode = '22023';
  end if;
  if jsonb_typeof(p_rows) <> 'array' then
    raise exception 'p_rows phải là mảng' using errcode = '22023';
  end if;
  if jsonb_array_length(p_rows) = 0
     and exists (select 1 from public.questions where exercise_id = p_exercise_id) then
    raise exception 'Bài đang có câu hỏi mà bản gửi lên không có câu nào. Tải lại trang (Ctrl+F5) rồi thử lại.'
      using errcode = '22023';
  end if;

  for r in select * from jsonb_array_elements(p_rows) loop
    ids := ids || (r ->> 'id');
    insert into public.questions
      (id, exercise_id, ord, type, prompt, payload, explanation, competence, point_gram, answer_key, evidence)
    values (
      r ->> 'id', p_exercise_id, (r ->> 'ord')::int, r ->> 'type', r ->> 'prompt',
      coalesce(r -> 'payload', '{}'::jsonb), r ->> 'explanation', r ->> 'competence', r ->> 'point_gram',
      case when r ? 'answer_key' and jsonb_typeof(r -> 'answer_key') <> 'null' then r -> 'answer_key' end,
      case when r ? 'evidence'   and jsonb_typeof(r -> 'evidence')   <> 'null' then r -> 'evidence' end)
    on conflict (id) do update set
      exercise_id = excluded.exercise_id, ord = excluded.ord, type = excluded.type,
      prompt = excluded.prompt, payload = excluded.payload, explanation = excluded.explanation,
      competence = excluded.competence, point_gram = excluded.point_gram,
      answer_key = excluded.answer_key, evidence = excluded.evidence;
  end loop;

  delete from public.questions
   where exercise_id = p_exercise_id and not (id = any(ids));

  select count(*) into so from public.questions where exercise_id = p_exercise_id;
  return jsonb_build_object('ok', true, 'so_cau', so);
end $$;

notify pgrst, 'reload schema';
