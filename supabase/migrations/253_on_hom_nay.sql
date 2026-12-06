-- 253 · « Ôn hôm nay » (Phần D, chặng 2): thu hẹp loại câu vào lịch theo những gì màn ôn dựng được.
--
-- Màn ôn (src/screens/student/OnHomNay.jsx) dựng câu trắc nghiệm (qcm) và câu gõ (fill, conj). Đo 06/12:
-- trong lich_on chỉ có 2 câu tableau, 1 câu apparier ngoài ba loại đó. Để chúng trong lịch thì chúng đến hạn
-- mãi mà không ai ôn được, nên:
--   · _cau_on_duoc chỉ nhận qcm, fill, conj (trigger chặng 1 dùng hàm này, câu loại khác thôi vào lịch);
--   · muc_on_hom_nay lọc lại bằng _cau_on_duoc, nên 3 dòng cũ nằm im (KHÔNG xoá dữ liệu).
-- vf chưa nhận: dạng vf của kho bắt gõ câu chứng minh, màn ôn chưa dựng phần đó.

create or replace function public._cau_on_duoc(p_qid text)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.questions q join public.exercises x on x.id = q.exercise_id
     where q.id = p_qid and q.type in ('qcm', 'fill', 'conj')
       and nullif(trim(q.explanation), '') is not null and x.store in ('practice', 'assignment'))
$$;
revoke all on function public._cau_on_duoc(text) from public, anon, authenticated;

create or replace function public.muc_on_hom_nay(p_gioi_han int default 10)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  v_uid uuid := (select auth.uid());
  v_hom_nay date := (now() at time zone 'Asia/Ho_Chi_Minh')::date;
  v_n int := least(50, greatest(1, coalesce(p_gioi_han, 10)));
  v_ds jsonb;
  v_tong int;
begin
  if v_uid is null then raise exception 'CHUA_DANG_NHAP' using errcode = '42501'; end if;
  with den_han as (
    select 'cau' loai, l.ma, '' cau, l.han, l.ease from public.lich_on l
      join public.questions q on q.id = l.ma join public.exercises x on x.id = q.exercise_id
     where l.user_id = v_uid and l.loai = 'cau' and l.han <= v_hom_nay and public._cau_on_duoc(l.ma) and public.can_open_exercise(x.id)
    union all
    select 'ngu_phap', l.ma, l.cau, l.han, l.ease from public.lich_on l
     where l.user_id = v_uid and l.loai = 'ngu_phap' and l.han <= v_hom_nay
    union all
    -- Thẻ Flashcard bộ giáo viên (học sinh đã mở bộ, bộ còn mở được với họ). Thẻ loi_sai / tu_tao cũ
    -- KHÔNG vào: đường sinh đã tắt 09/09, câu sai giờ vào lịch bằng chính câu hỏi ('cau').
    select 'the', r.card_id::text, '', r.due_at, r.ease from public.reviews r
      join public.cards k on k.id = r.card_id join public.the_bo_the t on t.id = k.bo_the_id
     where r.user_id = v_uid and k.nguon = 'bo_giao_vien' and r.due_at <= v_hom_nay and public.co_quyen_bo(t.bo_id)
    union all
    -- Thẻ học sinh tự ghi (so_tu, 157).
    select 'so_tu', s.id::text, '', s.due_at, s.ease from public.so_tu s
     where s.user_id = v_uid and s.due_at <= v_hom_nay
  ), chon as (
    select * from den_han order by han asc, ease asc limit v_n
  )
  select (select count(*) from den_han),
         coalesce(jsonb_agg(
           case c.loai
             when 'cau' then (select jsonb_build_object('loai', 'cau', 'ma', q.id, 'han', c.han, 'type', q.type,
                                'prompt', q.prompt, 'payload', q.payload, 'point_gram', q.point_gram,
                                'exercise_id', x.id, 'title', x.title, 'level', x.level, 'ky_nang', x.skills[1],
                                'ky_nang_nho', x.meta->>'kyNang', 'audio_url', x.audio_url, 'reading_text', x.reading_text,
                                'image_url', x.image_url)
                                from public.questions q join public.exercises x on x.id = q.exercise_id where q.id = c.ma)
             when 'ngu_phap' then jsonb_build_object('loai', 'ngu_phap', 'ma', c.ma, 'cau', c.cau, 'han', c.han)
             when 'the' then (select jsonb_build_object('loai', 'the', 'ma', k.id, 'han', c.han, 'front', t.mat_truoc,
                                'back', t.mat_sau, 'vi_du', t.vi_du, 'phien_am', t.phien_am)
                     from public.cards k join public.the_bo_the t on t.id = k.bo_the_id where k.id = c.ma::uuid)
             else (select jsonb_build_object('loai', 'so_tu', 'ma', s.id, 'han', c.han, 'front', s.tu, 'back', s.nghia,
                                'ghi_chu', s.ghi_chu)
                     from public.so_tu s where s.id = c.ma::uuid)
           end order by c.han, c.ease), '[]'::jsonb)
    into v_tong, v_ds
    from chon c;
  return jsonb_build_object('ok', true, 'muc', v_ds, 'con_nua', v_tong > jsonb_array_length(v_ds));
end $$;
revoke all on function public.muc_on_hom_nay(int) from public, anon;
grant execute on function public.muc_on_hom_nay(int) to authenticated;

notify pgrst, 'reload schema';
