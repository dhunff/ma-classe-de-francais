-- 255 · Tự đưa bài khó hơn (Phần D, chặng 3; L9, quyết định 2) + câu « kiểm còn nhớ » của « Ôn hôm nay » (D1).
--
-- KHÔNG có bảng mới. Hai RPC chỉ đọc cấp dữ liệu; luật chọn bài nằm ở JS thuần (src/shared/doKho.js)
-- để check:dokho chạy được ca mẫu mà không cần database. Lý do không tính hết ở SQL: kỹ năng của một
-- bài nằm ở cây src/content/luyenTap/kyNang.js (trình duyệt) hoặc meta.kyNang, và thứ tự mở bài
-- (khoaThuTu) cũng ở JS; chép cả hai sang SQL là thêm một cặp phải giữ khớp.
--
-- du_lieu_do_kho():
--   · luot: 60 lượt Luyện tập máy chấm gần nhất của CHÍNH người gọi (attempts mode practice, đã nộp,
--     max > 0, trừ bài ghi âm meta.ghiAm vì phần nói do AI chấm). Đọc attempts chứ không đọc
--     luyen_tap_luot: bảng đó mới ghi từng lượt từ 06/12 (đo 06/12: 3 dòng nguon attempt có điểm,
--     310 lượt practice đã nộp trong attempts).
--   · do_kho: tỉ lệ đúng CHUNG của từng bài có từ 20 câu trả lời đã chấm (khớp MAU_TOI_THIEU ở doKho.js;
--     dưới ngưỡng thì không trả, JS chỉ dùng cấp CECRL). Chỉ là số gộp mọi học sinh của một BÀI,
--     không có ai cụ thể. Màn hình KHÔNG hiện con số này (L10), chỉ dùng để xếp gợi ý.
--
-- cau_kiem_con_nho(n): câu người gọi trả lời ĐÚNG ở lần gần nhất, cách đây từ 21 ngày, không nằm
--   trong lich_on (câu trong lịch đã được lịch lo), ôn được (_cau_on_duoc) và còn mở được. Cùng dạng
--   mục 'cau' của muc_on_hom_nay, thêm 'kiem': true, KHÔNG kèm answer_key / explanation. Trả lời ở
--   « Ôn hôm nay » đi qua cham-on-tap: sai thì trigger 252 đưa câu vào lịch, đúng thì không tạo dòng.

create or replace function public.du_lieu_do_kho()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  v_uid uuid := (select auth.uid());
begin
  if v_uid is null then raise exception 'CHUA_DANG_NHAP' using errcode = '42501'; end if;
  return jsonb_build_object(
    'ok', true,
    'luot', coalesce((
      select jsonb_agg(jsonb_build_object('ex', t.exercise_id, 'kn', t.kn, 'tl', t.tl, 'luc', t.finished_at)
                       order by t.finished_at desc)
        from (select a.exercise_id, x.meta->>'kyNang' as kn, a.finished_at,
                     round(a.score::numeric / a.max::numeric, 3) as tl
                from public.attempts a join public.exercises x on x.id = a.exercise_id
               where a.user_id = v_uid and a.mode = 'practice' and a.finished_at is not null and a.max > 0
                 and coalesce(x.meta->>'ghiAm', '') <> 'true'
               order by a.finished_at desc limit 60) t), '[]'::jsonb),
    'do_kho', coalesce((
      select jsonb_object_agg(d.exercise_id, d.tl)
        from (select q.exercise_id, round(avg(case when an.correct then 1 else 0 end)::numeric, 3) as tl
                from public.answers an join public.questions q on q.id = an.question_id
                join public.exercises x on x.id = q.exercise_id
               where an.correct is not null and x.store in ('practice', 'assignment')
               group by q.exercise_id
              having count(*) >= 20) d), '{}'::jsonb));
end $$;
revoke all on function public.du_lieu_do_kho() from public, anon;
grant execute on function public.du_lieu_do_kho() to authenticated;

create or replace function public.cau_kiem_con_nho(p_gioi_han int default 30)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  v_uid uuid := (select auth.uid());
  v_n int := least(60, greatest(1, coalesce(p_gioi_han, 30)));
  v_moc timestamptz := now() - interval '21 days';   -- « đúng từ lâu »: giả định, kiểm bằng D2
  v_ds jsonb;
begin
  if v_uid is null then raise exception 'CHUA_DANG_NHAP' using errcode = '42501'; end if;
  with luot as (
    select o.question_id as qid, o.correct as dung, o.luc as luc_tl from public.on_tap_luot o where o.user_id = v_uid
    union all
    select an.question_id, an.correct, t.finished_at
      from public.answers an join public.attempts t on t.id = an.attempt_id
     where t.user_id = v_uid and t.finished_at is not null and an.correct is not null
  ), cuoi as (
    select distinct on (l.qid) l.qid, l.dung, l.luc_tl from luot l order by l.qid, l.luc_tl desc
  ), chon as (
    select c.qid, c.luc_tl from cuoi c join public.questions q on q.id = c.qid
     where c.dung and c.luc_tl <= v_moc
       and not exists (select 1 from public.lich_on k where k.user_id = v_uid and k.loai = 'cau' and k.ma = c.qid)
       and public._cau_on_duoc(c.qid) and public.can_open_exercise(q.exercise_id)
     order by c.luc_tl asc limit v_n
  )
  select coalesce(jsonb_agg(jsonb_build_object('loai', 'cau', 'kiem', true, 'ma', q.id, 'han', null, 'type', q.type,
           'prompt', q.prompt, 'payload', q.payload, 'point_gram', q.point_gram,
           'exercise_id', x.id, 'title', x.title, 'level', x.level, 'ky_nang', x.skills[1],
           'ky_nang_nho', x.meta->>'kyNang', 'audio_url', x.audio_url, 'reading_text', x.reading_text,
           'image_url', x.image_url) order by c.luc_tl), '[]'::jsonb)
    into v_ds
    from chon c join public.questions q on q.id = c.qid join public.exercises x on x.id = q.exercise_id;
  return jsonb_build_object('ok', true, 'muc', v_ds);
end $$;
revoke all on function public.cau_kiem_con_nho(int) from public, anon;
grant execute on function public.cau_kiem_con_nho(int) to authenticated;

notify pgrst, 'reload schema';
