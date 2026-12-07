-- 263 (07/12/2026, theo chủ dự án):
--
-- 1. Câu qmuof28wy013 « L'hôtel est ______ côté de la gare. »: đáp án lưu là chỉ số 1 (« au ») trong khi
--    đúng là « à » (chỉ số 2, « à côté de »), lời giải vốn đã nói đúng. Chỉ đổi khi đáp án còn là 1 để chạy
--    lại không hỏng. Câu trả lời cũ trong `answers` giữ nguyên (lịch sử chấm lúc đó).
--
-- 2. Hồ sơ chưa khai trình độ thì tự khai bằng trình độ có được từ một bài kiểm tra: bài xếp trình độ ngữ
--    pháp (trình độ nên bắt đầu) và trình độ học sinh chọn khi mở bài kiểm tra định kỳ. CHỈ ghi khi
--    `profiles.level` đang trống: trình độ học sinh hoặc giáo viên đã khai không bao giờ bị đè.
--    Học sinh vốn tự sửa được trình độ của mình qua update_my_profile, nên hàm này không mở thêm quyền gì.

update public.questions
   set answer_key = jsonb_set(answer_key, '{answer}', '2'::jsonb)
 where id = 'qmuof28wy013' and answer_key->>'answer' = '1';

create or replace function public.tu_khai_trinh_do(p_cap text)
returns text language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := (select auth.uid());
  v_cu text;
begin
  if v_uid is null then return null; end if;
  select level into v_cu from public.profiles where id = v_uid;
  if not found then return null; end if;
  if nullif(btrim(coalesce(v_cu, '')), '') is not null then return v_cu; end if;
  if p_cap is null or p_cap not in ('A1', 'A2', 'B1', 'B2', 'C1', 'C2') then return null; end if;
  update public.profiles set level = p_cap
   where id = v_uid and nullif(btrim(coalesce(level, '')), '') is null;
  return p_cap;
end $$;

revoke all on function public.tu_khai_trinh_do(text) from public, anon;
grant execute on function public.tu_khai_trinh_do(text) to authenticated;
