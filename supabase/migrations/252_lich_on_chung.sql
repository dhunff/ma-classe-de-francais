-- 252 · Lịch ôn chung tính ở máy chủ (Phần D, chặng 1; docs/phan-tich-C-nguyen-tac.md luật L4, L5, L6).
--
-- Chủ dự án quyết 06/12/2026: gộp lịch ôn về MỘT thuật toán, tính ở máy chủ. Trước đây có hai:
-- SM-2 chạy ở trình duyệt cho Flashcard (src/shared/sm2.js, gửi kết quả qua cham_the) và « nhân đôi
-- tối đa 60 ngày » cho ngữ pháp (ghi_cau_ngu_phap, 149), cả hai dựa vào số trình duyệt gửi lên.
--
-- ══ THIẾT KẾ ══
-- _sm2_buoc(): SM-2 (Woźniak, 1990), chép ĐÚNG công thức của src/shared/sm2.js (onLai) để hai bản
--   cho cùng kết quả (check:lichon so hằng số, scripts/kiem-sm2-may-chu.sql so kết quả):
--   ease' = ease + (0.1 - d*(0.08 + d*0.02)), d = 5 - q, kẹp [1.3, 3.0]; q < 3 thì reps = 0, quãng 1;
--   ngược lại quãng 1, rồi 6, rồi round(quãng * ease), kẹp [1, 365]. Thêm hai luật của Phần C:
--   L4  quãng luôn >= 1 ngày: lần gặp lại đầu tiên ở một ngày KHÁC (không tính làm lại ngay trong ngày).
--   L6  học sinh khai ngay_thi (244) thì quãng không vượt quá số ngày còn lại tới ngày thi.
-- lich_on: một dòng mỗi (người, loại, mã, câu). Loại:
--   'cau'      câu máy chấm trong questions (ma = questions.id). KHÔNG chấm qua RPC: chấm ở cham-on-tap
--              (bộ chấm dùng chung, như « Bài luyện của tôi »), kết quả vào on_tap_luot, trigger cập nhật
--              lịch. Câu làm sai ở bài Luyện tập thường (answers) cũng vào lịch qua trigger.
--   'ngu_phap' câu của bài Học ngữ pháp (ma = mã bài, cau = nguyên văn câu, như ngu_phap_cau_sai). Nội dung
--              nằm trong bundle, trình duyệt báo đúng sai qua cham_muc_on.
--   'loi_viet' để dành cho chặng 5 (vòng viết lại).
--   Thẻ Flashcard VẪN ở chỗ cũ, chỉ đổi cách tính: thẻ bộ giáo viên ở reviews (cham_muc_on('the', ...)),
--   thẻ học sinh tự ghi ở so_tu (cham_muc_on('so_tu', ...)). Trình duyệt chuyển sang các RPC này ở chặng 4;
--   tới lúc đó quyền UPDATE lịch ôn của học sinh (065, 151) mới thu.
-- Chấm đúng một mục CHƯA đến hạn thì không đổi lịch (làm lại ngay không phải ôn giãn cách, L4).
-- Chấm sai thì luôn tính là quên.
-- Học sinh KHÔNG có quyền ghi bảng; chỉ đọc dòng của mình.
--
-- Dữ liệu cũ: ngu_phap_cau_sai chép sang (GIỮ bảng cũ làm sao lưu, ghi_cau_ngu_phap vẫn ghi cả hai cho
-- tới chặng 4). Câu sai cũ ở Luyện tập: chép những câu mà lần làm GẦN NHẤT vẫn sai, đến hạn hôm nay.
-- Trigger ngay_hoc của lich_on tạo SAU khi chép, để việc chép không tự đắp ngày học cho ai.

-- ─────────────────────────── Thuật toán ───────────────────────────
create or replace function public._sm2_buoc(
  p_ease double precision, p_reps int, p_lapses int, p_khoang int, p_q int,
  p_hom_nay date, p_ngay_thi date default null)
returns jsonb language plpgsql immutable set search_path = '' as $$
declare
  v_d int := 5 - p_q;
  v_ease double precision;
  v_reps int := greatest(0, coalesce(p_reps, 0));
  v_lapses int := greatest(0, coalesce(p_lapses, 0));
  v_khoang int;
begin
  if p_q is null or p_q < 0 or p_q > 5 then raise exception 'SAI_Q' using errcode = '22023'; end if;
  v_ease := least(3.0, greatest(1.3, coalesce(p_ease, 2.5) + (0.1 - v_d * (0.08 + v_d * 0.02))));
  if p_q < 3 then
    v_reps := 0; v_lapses := v_lapses + 1; v_khoang := 1;
  else
    v_reps := v_reps + 1;
    v_khoang := case when v_reps = 1 then 1 when v_reps = 2 then 6
                     else round((coalesce(p_khoang, 1) * v_ease)::numeric)::int end;
    v_khoang := least(365, greatest(1, v_khoang));
  end if;
  -- L6: không giãn quá ngày thi đã khai (vẫn tối thiểu 1 ngày, L4).
  if p_ngay_thi is not null and p_ngay_thi > p_hom_nay then
    v_khoang := least(v_khoang, greatest(1, p_ngay_thi - p_hom_nay));
  end if;
  return jsonb_build_object('ease', v_ease, 'reps', v_reps, 'lapses', v_lapses, 'khoang', v_khoang,
                            'han', p_hom_nay + v_khoang);
end $$;
-- Hàm thuần, không đọc bảng nào: cho mọi vai gọi được để scripts/kiem-sm2-may-chu.sql chạy bằng --read-only.
grant execute on function public._sm2_buoc(double precision, int, int, int, int, date, date) to public;

-- Kết quả trình duyệt / bộ chấm báo → thang 0–5 của SM-2 (bốn nút của Flashcard giữ nguyên nghĩa: MUC ở sm2.js).
create or replace function public._q_tu_ket_qua(p text)
returns int language sql immutable set search_path = '' as $$
  select case p when 'sai' then 1 when 'khong_nho' then 1 when 'kho' then 3 when 'dung_co_goi_y' then 3
                when 'dung' then 4 when 'de' then 5 end
$$;
revoke all on function public._q_tu_ket_qua(text) from public, anon, authenticated;

-- ─────────────────────────── Bảng ───────────────────────────
create table if not exists public.lich_on (
  user_id      uuid not null references auth.users on delete cascade,
  loai         text not null check (loai in ('cau', 'ngu_phap', 'loi_viet')),
  ma           text not null,
  cau          text not null default '',
  han          date not null,
  khoang_ngay  int  not null default 1 check (khoang_ngay between 0 and 365),
  ease         real not null default 2.5 check (ease between 1.3 and 3.0),
  reps         int  not null default 0 check (reps >= 0),
  lapses       int  not null default 0 check (lapses >= 0),
  nguon        text not null default 'tu_dong',
  tao_luc      timestamptz not null default now(),
  on_luc       timestamptz,
  cap_nhat     timestamptz not null default now(),
  primary key (user_id, loai, ma, cau),
  check (char_length(ma) between 1 and 80 and char_length(cau) <= 600)
);
create index if not exists lich_on_den_han on public.lich_on (user_id, han);
alter table public.lich_on enable row level security;
drop policy if exists lich_on_doc on public.lich_on;
create policy lich_on_doc on public.lich_on for select to authenticated using (user_id = (select auth.uid()));
drop policy if exists lich_on_gv_doc on public.lich_on;
create policy lich_on_gv_doc on public.lich_on for select to authenticated using (public.is_teacher());
revoke all on public.lich_on from anon, authenticated;
grant select on public.lich_on to authenticated;

-- Câu nào được vào lịch: máy chấm được, có lời giải (L3), thuộc kho Luyện tập / bài giao (không lộ đề thi).
create or replace function public._cau_on_duoc(p_qid text)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.questions q join public.exercises x on x.id = q.exercise_id
     where q.id = p_qid and q.type not in ('open', 'court', 'formulaire')
       and nullif(trim(q.explanation), '') is not null and x.store in ('practice', 'assignment'))
$$;
revoke all on function public._cau_on_duoc(text) from public, anon, authenticated;

-- Ghi MỘT kết quả vào lich_on. Dùng chung cho trigger và cham_muc_on; không tự kiểm người gọi.
-- p_chi_khi_den_han: kết quả ĐÚNG chỉ được tính khi mục đã đến hạn (L4).
create or replace function public._lich_on_ghi(p_uid uuid, p_loai text, p_ma text, p_cau text, p_ket_qua text,
                                               p_nguon text default 'tu_dong')
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_q int := public._q_tu_ket_qua(p_ket_qua);
  v_hom_nay date := (now() at time zone 'Asia/Ho_Chi_Minh')::date;
  v_thi date;
  v_dong public.lich_on;
  v_moi jsonb;
begin
  if p_uid is null then return jsonb_build_object('ok', false, 'ly_do', 'khong_nguoi'); end if;
  if v_q is null then raise exception 'SAI_KET_QUA' using errcode = '22023'; end if;
  select p.ngay_thi into v_thi from public.profiles p where p.id = p_uid;
  select * into v_dong from public.lich_on l
   where l.user_id = p_uid and l.loai = p_loai and l.ma = p_ma and l.cau = coalesce(p_cau, '') for update;
  if not found then
    if v_q >= 3 then return jsonb_build_object('ok', true, 'co_dong', false); end if;  -- đúng mà chưa có: không tạo
    v_moi := public._sm2_buoc(2.5, 0, 0, 1, v_q, v_hom_nay, v_thi);
    insert into public.lich_on (user_id, loai, ma, cau, han, khoang_ngay, ease, reps, lapses, nguon, on_luc)
    values (p_uid, p_loai, p_ma, coalesce(p_cau, ''), (v_moi->>'han')::date, (v_moi->>'khoang')::int,
            (v_moi->>'ease')::real, (v_moi->>'reps')::int, (v_moi->>'lapses')::int, coalesce(p_nguon, 'tu_dong'), now());
    return jsonb_build_object('ok', true, 'co_dong', true, 'moi', true, 'han', v_moi->>'han');
  end if;
  if v_q >= 3 and v_dong.han > v_hom_nay then
    return jsonb_build_object('ok', true, 'co_dong', true, 'chua_den_han', true, 'han', v_dong.han);
  end if;
  v_moi := public._sm2_buoc(v_dong.ease, v_dong.reps, v_dong.lapses, v_dong.khoang_ngay, v_q, v_hom_nay, v_thi);
  update public.lich_on l
     set han = (v_moi->>'han')::date, khoang_ngay = (v_moi->>'khoang')::int, ease = (v_moi->>'ease')::real,
         reps = (v_moi->>'reps')::int, lapses = (v_moi->>'lapses')::int, on_luc = now(), cap_nhat = now()
   where l.user_id = p_uid and l.loai = p_loai and l.ma = p_ma and l.cau = coalesce(p_cau, '');
  return jsonb_build_object('ok', true, 'co_dong', true, 'han', v_moi->>'han', 'reps_truoc', v_dong.reps,
                            'reps_sau', (v_moi->>'reps')::int);
end $$;
revoke all on function public._lich_on_ghi(uuid, text, text, text, text, text) from public, anon, authenticated;

-- ─────────────────────────── Chép dữ liệu cũ ───────────────────────────
-- Ngữ pháp: giữ hạn và quãng hiện tại; reps suy từ quãng (0 → 0, 1 → 1, lớn hơn → 2) để lần đúng tiếp theo
-- đi tiếp theo SM-2 chứ không về đầu. ease khởi đầu 2.5 (bảng cũ không có).
insert into public.lich_on (user_id, loai, ma, cau, han, khoang_ngay, ease, reps, lapses, nguon, tao_luc, cap_nhat)
select n.user_id, 'ngu_phap', n.ma_bai, n.cau, n.han, least(365, n.khoang_ngay), 2.5,
       case when n.khoang_ngay = 0 then 0 when n.khoang_ngay = 1 then 1 else 2 end,
       greatest(0, n.lan_sai), 'chep_ngu_phap', n.cap_nhat, n.cap_nhat
  from public.ngu_phap_cau_sai n
 where char_length(n.ma_bai) between 1 and 80 and char_length(n.cau) <= 600
on conflict do nothing;

-- Câu Luyện tập: lần làm GẦN NHẤT (bài thường hoặc « Bài luyện của tôi ») vẫn sai, câu ôn được. Đến hạn hôm nay.
insert into public.lich_on (user_id, loai, ma, han, khoang_ngay, ease, reps, lapses, nguon, tao_luc, cap_nhat)
select m.user_id, 'cau', m.question_id, (now() at time zone 'Asia/Ho_Chi_Minh')::date, 1, 2.5, 0, 1, 'chep_cau_sai', m.luc, now()
  from (
    select distinct on (k.user_id, k.question_id) k.user_id, k.question_id, k.correct, k.luc
      from (select a.user_id, an.question_id, an.correct, a.finished_at luc
              from public.answers an join public.attempts a on a.id = an.attempt_id
             where an.correct is not null and a.finished_at is not null
            union all
            select o.user_id, o.question_id, o.correct, o.luc from public.on_tap_luot o) k
     order by k.user_id, k.question_id, k.luc desc) m
 where m.correct = false and public._cau_on_duoc(m.question_id)
on conflict do nothing;

-- Đối chiếu (chạy tay, chỉ đọc):
--   select (select count(*) from ngu_phap_cau_sai) cu, (select count(*) from lich_on where nguon = 'chep_ngu_phap') moi;

-- ─────────────────────────── Trigger ───────────────────────────
-- Câu làm ở bài thường (grade ghi answers): sai thì vào lịch / tính là quên; đúng chỉ tính khi đã đến hạn.
create or replace function public._trg_lich_on_answers()
returns trigger language plpgsql security definer set search_path = '' as $$
declare v_uid uuid;
begin
  if new.correct is null or (tg_op = 'UPDATE' and old.correct is not distinct from new.correct) then return new; end if;
  if not public._cau_on_duoc(new.question_id) then return new; end if;
  select a.user_id into v_uid from public.attempts a where a.id = new.attempt_id;
  perform public._lich_on_ghi(v_uid, 'cau', new.question_id, '', case when new.correct then 'dung' else 'sai' end, 'bai_thuong');
  return new;
end $$;
drop trigger if exists lich_on_answers on public.answers;
create trigger lich_on_answers after insert or update of correct on public.answers
  for each row execute function public._trg_lich_on_answers();

-- Câu chấm ở cham-on-tap (« Ôn hôm nay », « Bài luyện của tôi »).
create or replace function public._trg_lich_on_on_tap()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if public._cau_on_duoc(new.question_id) then
    perform public._lich_on_ghi(new.user_id, 'cau', new.question_id, '', case when new.correct then 'dung' else 'sai' end, 'on_tap');
  end if;
  return new;
end $$;
drop trigger if exists lich_on_on_tap on public.on_tap_luot;
create trigger lich_on_on_tap after insert on public.on_tap_luot
  for each row execute function public._trg_lich_on_on_tap();

-- Ngày học: tạo SAU khi chép dữ liệu cũ.
drop trigger if exists ngay_hoc on public.lich_on;
create trigger ngay_hoc after update on public.lich_on for each row execute function public._trg_ngay_hoc();

-- ─────────────────────────── RPC cho trình duyệt ───────────────────────────
-- Chấm một mục mà trình duyệt biết đáp án (thẻ Flashcard, câu ngữ pháp). Câu 'cau' KHÔNG chấm ở đây:
-- đáp án không được rời máy chủ trước khi trả lời (L1), nên chúng đi qua cham-on-tap.
create or replace function public.cham_muc_on(p_loai text, p_ma text, p_ket_qua text, p_cau text default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := (select auth.uid());
  v_q int := public._q_tu_ket_qua(p_ket_qua);
  v_hom_nay date := (now() at time zone 'Asia/Ho_Chi_Minh')::date;
  v_thi date;
  v_the public.reviews;
  v_moi jsonb;
begin
  if v_uid is null then raise exception 'CHUA_DANG_NHAP' using errcode = '42501'; end if;
  if v_q is null then raise exception 'SAI_KET_QUA' using errcode = '22023'; end if;
  if p_loai = 'the' then
    select * into v_the from public.reviews r where r.card_id = p_ma::uuid and r.user_id = v_uid for update;
    if not found then raise exception 'KHONG_CO_THE' using errcode = '42501'; end if;
    select p.ngay_thi into v_thi from public.profiles p where p.id = v_uid;
    v_moi := public._sm2_buoc(v_the.ease, v_the.reps, v_the.lapses, v_the.interval_days, v_q, v_hom_nay, v_thi);
    update public.reviews r
       set due_at = (v_moi->>'han')::date, interval_days = (v_moi->>'khoang')::int, ease = (v_moi->>'ease')::real,
           reps = (v_moi->>'reps')::int, lapses = (v_moi->>'lapses')::int
     where r.card_id = v_the.card_id and r.user_id = v_uid;
    return jsonb_build_object('ok', true, 'uid', v_uid, 'so_dong', 1, 'reps_truoc', v_the.reps,
                              'reps_sau', (v_moi->>'reps')::int, 'due_at', v_moi->>'han', 'interval_days', (v_moi->>'khoang')::int);
  elsif p_loai = 'so_tu' then
    declare v_s public.so_tu;
    begin
      select * into v_s from public.so_tu s where s.id = p_ma::uuid and s.user_id = v_uid for update;
      if not found then raise exception 'KHONG_CO_THE' using errcode = '42501'; end if;
      select p.ngay_thi into v_thi from public.profiles p where p.id = v_uid;
      v_moi := public._sm2_buoc(v_s.ease, v_s.reps, v_s.lapses, v_s.interval_days, v_q, v_hom_nay, v_thi);
      update public.so_tu s
         set due_at = (v_moi->>'han')::date, interval_days = (v_moi->>'khoang')::int, ease = (v_moi->>'ease')::real,
             reps = (v_moi->>'reps')::int, lapses = (v_moi->>'lapses')::int
       where s.id = v_s.id and s.user_id = v_uid;
      return jsonb_build_object('ok', true, 'uid', v_uid, 'so_dong', 1, 'reps_truoc', v_s.reps,
                                'reps_sau', (v_moi->>'reps')::int, 'due_at', v_moi->>'han', 'interval_days', (v_moi->>'khoang')::int);
    end;
  elsif p_loai = 'ngu_phap' then
    if p_ma is null or p_ma !~ '^[a-z0-9-]{3,60}$' or coalesce(char_length(p_cau), 0) not between 1 and 600 then
      raise exception 'SAI_DU_LIEU' using errcode = '22023';
    end if;
    return public._lich_on_ghi(v_uid, 'ngu_phap', p_ma, p_cau, p_ket_qua, 'ngu_phap');
  end if;
  raise exception 'LOAI_KHONG_CHAM_O_DAY' using errcode = '22023';
end $$;
revoke all on function public.cham_muc_on(text, text, text, text) from public, anon;
grant execute on function public.cham_muc_on(text, text, text, text) to authenticated;

-- Các mục đến hạn của chính người gọi. Câu 'cau' trả đề và tư liệu, KHÔNG trả answer_key hay lời giải (L1).
-- con_nua: còn mục đến hạn ngoài số trả về (giao diện không hiện con số, chỉ biết còn hay hết).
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
     where l.user_id = v_uid and l.loai = 'cau' and l.han <= v_hom_nay and public.can_open_exercise(x.id)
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

-- ghi_cau_ngu_phap (149) vẫn chạy cho tới chặng 4: giữ nguyên phần ghi bảng cũ, ghi THÊM vào lich_on để hai
-- bên không lệch nhau trong lúc chuyển. Chữ ký và biên nhận giữ nguyên.
create or replace function public.ghi_cau_ngu_phap(p_ma text, p_cau text, p_dung boolean, p_ngay date)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_uid uuid := auth.uid(); r public.ngu_phap_cau_sai;
begin
  if v_uid is null then raise exception 'CHUA_DANG_NHAP' using errcode = '42501'; end if;
  if p_ma is null or p_ma !~ '^[a-z0-9-]{3,60}$' or coalesce(char_length(p_cau), 0) not between 1 and 600 or p_dung is null then
    raise exception 'SAI_DU_LIEU' using errcode = '22023';
  end if;
  if p_ngay is null or p_ngay < current_date - 1 or p_ngay > current_date + 1 then
    raise exception 'SAI_NGAY' using errcode = '22023';
  end if;
  if not p_dung then
    insert into public.ngu_phap_cau_sai (user_id, ma_bai, cau, lan_sai, khoang_ngay, han)
    values (v_uid, p_ma, p_cau, 1, 0, p_ngay)
    on conflict (user_id, ma_bai, cau) do update
      set lan_sai = ngu_phap_cau_sai.lan_sai + 1, khoang_ngay = 0, han = p_ngay, cap_nhat = now()
    returning * into r;
  else
    update public.ngu_phap_cau_sai
      set khoang_ngay = least(60, greatest(1, khoang_ngay * 2)),
          han = p_ngay + least(60, greatest(1, khoang_ngay * 2)), cap_nhat = now()
      where user_id = v_uid and ma_bai = p_ma and cau = p_cau
      returning * into r;
  end if;
  perform public._lich_on_ghi(v_uid, 'ngu_phap', p_ma, p_cau, case when p_dung then 'dung' else 'sai' end, 'ngu_phap');
  return jsonb_build_object('ok', true, 'co_dong', r.user_id is not null, 'han', r.han, 'khoang', r.khoang_ngay);
end $$;
revoke all on function public.ghi_cau_ngu_phap(text, text, boolean, date) from public, anon;
grant execute on function public.ghi_cau_ngu_phap(text, text, boolean, date) to authenticated;

notify pgrst, 'reload schema';
