-- 258: vòng viết lại bắt buộc (07/12, Phần D chặng 5; docs/phan-tich-C-nguyen-tac.md L8, quyết định 3 của
-- chủ dự án: « mỗi bài viết phải viết lại một lần theo nhận xét; chưa nộp bản sửa thì bài chưa tính là xong »).
--
-- ══ THIẾT KẾ ══
--
-- Bài nào phải viết lại (_bai_can_viet_lai): bài Luyện tập thuộc kỹ năng Viết DELF (meta.kyNang dạng
-- « A1-PE-… » đến « C2-PE-… »), không phải bài ghi âm, có 1 hoặc 2 câu tự luận ('open'). Đo 07/12: 70 bài.
-- Ngoài luật, ghi rõ để khỏi tưởng sót:
--   · bài có từ 3 câu tự luận (A2-PE-2 « c'était super », 6 câu): viết lại tốn gấp đôi số lượt AI, vượt hạn
--     mức 6 lượt/ngày của học sinh thường ngay ở bài đó;
--   · bài giáo viên tự soạn không có meta.kyNang (dịch, 10 câu ngắn), bài TCF (chấm ở cham-tcf, thang khác),
--     thi thử (quyết định 5 của chặng 5: viết lại chỉ áp cho Luyện tập).
--
-- Phiếu chấm (pe_ai_goi_y) — cham-pe đã lưu phiếu Luyện tập từ 06/11 (đo 07/12: 4 phiếu). Thêm hai cột,
-- do TRIGGER điền chứ không do client hay function gửi lên, nên không ai khai gian được:
--   · attempt_id: lượt làm của câu trả lời được chấm;
--   · lan_thu: bản thứ mấy của CÙNG câu hỏi, cùng người, ở Luyện tập (1 = bản đầu, từ 2 = bản sửa). Đếm số
--     câu trả lời KHÁC đã có phiếu; chấm lại cùng một câu trả lời (nút « Chấm lại ») giữ số cũ. Thi thử: null.
--
-- Trạng thái bài (luyen_tap_luot.trang_thai): trigger ghi_luot_luyen_tap ghi lượt nộp của bài phải viết lại
-- là 'cho_viet_lai'. Khi phiếu bản sửa (lan_thu ≥ 2) về và MỌI câu tự luận của bài trong lượt đó đều có phiếu
-- bản sửa, các lượt 'cho_viet_lai' của bài đó (tới lượt này) thành 'xong'. tien_do_luyen_tap chỉ đọc 'xong',
-- nên hạng, chứng nhận, khoá thứ tự, « Bài tiếp theo » chỉ thấy bài đã viết lại. Dòng cũ mặc định 'xong':
-- bài viết nộp trước chặng 5 GIỮ trạng thái xong (điều kiện dừng của chặng 5).
--
-- Lỗi cũ quay lại (lich_on loại 'loi_viet'): mỗi lỗi trong ket_qua.loi của PHIẾU BẢN SỬA (tức lỗi vẫn còn
-- sau khi viết lại, cộng lỗi mới) thành một mục, hạn 3 ngày sau, tối đa 8 lỗi một phiếu. ma = '<id phiếu>:<vị
-- trí lỗi>' — lich_on KHÔNG chép chữ nào của bài viết; nội dung đọc từ phiếu lúc ôn, và chỉ đoạn trích ngắn
-- (≤ 160 ký tự) được thành mục. Câu ôn: đoạn sai + lời giải thích, học sinh gõ bản đúng; máy chủ so với
-- `sua` (cham_loi_viet). `sua` không rời máy chủ trước khi trả lời (L1). Không gọi AI thêm.
--
-- Chi phí AI: mỗi bài viết giờ tốn hai lượt chấm (bản đầu + bản sửa), cùng hạn mức cũ của cham-pe.

-- ─────────────────────────── Phiếu: attempt_id, lan_thu ───────────────────────────
alter table public.pe_ai_goi_y
  add column if not exists attempt_id uuid references public.attempts(id) on delete set null,
  add column if not exists lan_thu int check (lan_thu is null or lan_thu >= 1);
create index if not exists pe_ai_goi_y_attempt on public.pe_ai_goi_y (attempt_id);

-- Điền cho phiếu đã có (UPDATE, không kích hoạt trigger INSERT bên dưới: phiếu cũ không sinh mục ôn).
update public.pe_ai_goi_y g set attempt_id = s.attempt_id
  from public.answers s where s.id = g.answer_id and g.attempt_id is null;
with p as (
  select g.id, g.answer_id, g.user_id, s.question_id, min(g.created_at) over (partition by g.answer_id) as dau
    from public.pe_ai_goi_y g
    join public.answers s on s.id = g.answer_id
    join public.attempts a on a.id = s.attempt_id
   where a.mode = 'practice'
), r as (
  select id, dense_rank() over (partition by user_id, question_id order by dau, answer_id) as lan from p
)
update public.pe_ai_goi_y g set lan_thu = r.lan from r where r.id = g.id and g.lan_thu is null;

-- ─────────────────────────── Bài nào phải viết lại ───────────────────────────
create or replace function public._bai_can_viet_lai(p_ex text)
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((
    select coalesce(x.meta->>'kyNang', '') ~ '^[ABC][12]-PE-'
       and coalesce(x.meta->>'ghiAm', '') <> 'true'
       and (select count(*) from public.questions q where q.exercise_id = x.id and q.type = 'open') between 1 and 2
      from public.exercises x where x.id = p_ex
  ), false)
$$;
revoke all on function public._bai_can_viet_lai(text) from public, anon, authenticated;

-- ─────────────────────────── Trạng thái lượt luyện tập ───────────────────────────
alter table public.luyen_tap_luot
  add column if not exists trang_thai text not null default 'xong';
do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'luyen_tap_luot_trang_thai_check') then
    alter table public.luyen_tap_luot add constraint luyen_tap_luot_trang_thai_check
      check (trang_thai in ('xong', 'cho_viet_lai'));
  end if;
end $$;

-- Chép NGUYÊN thân hàm 242, chỉ thêm cột trang_thai vào câu insert.
create or replace function public.ghi_luot_luyen_tap()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  diem numeric := greatest(coalesce(new.score, 0), 0);
  tong numeric := new.max;
  la_noi boolean;
  moc_truoc timestamptz;
  so_cau int; cong int;
begin
  if new.mode is distinct from 'practice' or new.finished_at is null
     or new.user_id is null or new.exercise_id is null then
    return new;
  end if;
  if tg_op = 'UPDATE' and old.finished_at is not null then
    return new;
  end if;

  select coalesce((e.meta->>'ghiAm')::boolean, false) into la_noi
    from public.exercises e where e.id = new.exercise_id;

  if la_noi then
    select max(a.finished_at) into moc_truoc from public.attempts a
     where a.user_id = new.user_id and a.exercise_id = new.exercise_id
       and a.finished_at is not null and a.finished_at < new.finished_at and a.id <> new.id;
    -- Tệp: <uid>/khong-de/<exId>__c<qId>-<mốc>.<đuôi>; mỗi câu lấy bản nhận xét mới nhất.
    select count(*), coalesce(sum(d), 0) into so_cau, cong from (
      select distinct on (substring(n.duong_dan from '__c(.+)-[0-9]+\.[a-z0-9]+$'))
             (n.ket_qua->>'diem')::int as d
        from public.po_ai_nhan_xet n
       where n.user_id = new.user_id
         and n.duong_dan like new.user_id::text || '/khong-de/' || new.exercise_id || '\_\_c%'
         and n.created_at <= new.finished_at
         and n.created_at > coalesce(moc_truoc, '-infinity'::timestamptz)
         and (n.ket_qua->>'diem') ~ '^[0-9]+$'
       order by substring(n.duong_dan from '__c(.+)-[0-9]+\.[a-z0-9]+$'), n.created_at desc
    ) x where d between 0 and 10;
    if so_cau > 0 then
      diem := diem * 10 + cong;
      tong := (coalesce(tong, 0) + so_cau) * 10;
    end if;
  end if;

  insert into public.luyen_tap_luot (user_id, exercise_id, diem, tong, so_lan, luc, nguon, attempt_id, trang_thai)
  values (new.user_id, new.exercise_id, diem, tong, 1, new.finished_at, 'attempt', new.id,
          case when public._bai_can_viet_lai(new.exercise_id) then 'cho_viet_lai' else 'xong' end)
  on conflict (attempt_id) do nothing;
  return new;
end $$;
revoke all on function public.ghi_luot_luyen_tap() from public, anon, authenticated;

-- Đọc tiến độ: chỉ lượt 'xong' (thân hàm 242, thêm một điều kiện).
create or replace function public.tien_do_luyen_tap(p_user uuid default null)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  ai uuid := (select auth.uid());
  ai_xem uuid := coalesce(p_user, ai);
begin
  if ai is null then
    raise exception 'chưa đăng nhập' using errcode = '42501';
  end if;
  if ai_xem <> ai and not public.is_teacher() then
    raise exception 'chỉ giáo viên xem được tiến độ người khác' using errcode = '42501';
  end if;
  return coalesce((
    select jsonb_object_agg(exercise_id, jsonb_build_object(
             'best', best, 'max', tong_moi, 'tries', tries, 'at', at_ms))
      from (
        select exercise_id,
               max(diem) as best,
               (array_agg(tong order by luc desc, id desc))[1] as tong_moi,
               sum(so_lan)::int as tries,
               (extract(epoch from max(luc)) * 1000)::bigint as at_ms
          from public.luyen_tap_luot
         where user_id = ai_xem and trang_thai = 'xong'
         group by exercise_id
      ) t
  ), '{}'::jsonb);
end $$;
revoke all on function public.tien_do_luyen_tap(uuid) from public, anon, authenticated;
grant execute on function public.tien_do_luyen_tap(uuid) to authenticated;

-- Bài học sinh đã nộp bản đầu mà chưa có bản sửa được chấm (để màn Luyện tập nhắc « còn phải viết lại »).
create or replace function public.bai_cho_viet_lai()
returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(distinct l.exercise_id), '[]'::jsonb)
    from public.luyen_tap_luot l
   where l.user_id = (select auth.uid()) and l.trang_thai = 'cho_viet_lai'
     and not exists (select 1 from public.luyen_tap_luot k
                      where k.user_id = l.user_id and k.exercise_id = l.exercise_id and k.trang_thai = 'xong')
$$;
revoke all on function public.bai_cho_viet_lai() from public, anon;
grant execute on function public.bai_cho_viet_lai() to authenticated;

-- ─────────────────────────── Lỗi viết → mục ôn ───────────────────────────
-- Một phần tử của ket_qua.loi có thành câu ôn được không: có đoạn sai và bản sửa, cả hai ngắn, khác nhau.
create or replace function public._loi_viet_on_duoc(p jsonb)
returns boolean language sql immutable set search_path = '' as $$
  select jsonb_typeof(p) = 'object'
     and char_length(trim(coalesce(p->>'trich', ''))) between 1 and 160
     and char_length(trim(coalesce(p->>'sua', ''))) between 1 and 160
     and lower(trim(p->>'trich')) <> lower(trim(p->>'sua'))
$$;
revoke all on function public._loi_viet_on_duoc(jsonb) from public, anon, authenticated;

-- Nội dung một mục 'loi_viet' của chính người đó: { trich, sua, giai_thich, loai_loi } | null.
create or replace function public._loi_viet_noi_dung(p_uid uuid, p_ma text)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  v_l jsonb;
begin
  if p_ma !~ '^[0-9a-f-]{36}:[0-7]$' then return null; end if;
  select g.ket_qua->'loi'->(split_part(p_ma, ':', 2)::int) into v_l
    from public.pe_ai_goi_y g
   where g.id = split_part(p_ma, ':', 1)::uuid and g.user_id = p_uid;
  if v_l is null or not public._loi_viet_on_duoc(v_l) then return null; end if;
  return jsonb_build_object('trich', trim(v_l->>'trich'), 'sua', trim(v_l->>'sua'),
                            'giai_thich', left(coalesce(v_l->>'giai_thich', ''), 400), 'loai_loi', coalesce(v_l->>'loai', ''));
end $$;
revoke all on function public._loi_viet_noi_dung(uuid, text) from public, anon, authenticated;

-- ─────────────────────────── Trigger trên phiếu ───────────────────────────
create or replace function public._trg_pe_goi_y_lan()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  v_att uuid; v_q text; v_mode text; v_cu int;
begin
  select s.attempt_id, s.question_id::text, a.mode into v_att, v_q, v_mode
    from public.answers s join public.attempts a on a.id = s.attempt_id
   where s.id = new.answer_id;
  new.attempt_id := v_att;
  new.lan_thu := null;
  if v_mode = 'practice' then
    select g.lan_thu into v_cu from public.pe_ai_goi_y g
     where g.answer_id = new.answer_id and g.lan_thu is not null order by g.created_at limit 1;
    new.lan_thu := coalesce(v_cu, 1 + (
      select count(distinct g.answer_id) from public.pe_ai_goi_y g
        join public.answers s on s.id = g.answer_id
        join public.attempts a on a.id = s.attempt_id
       where g.user_id = new.user_id and s.question_id::text = v_q and a.mode = 'practice'
         and g.answer_id <> new.answer_id));
  end if;
  return new;
end $$;
revoke all on function public._trg_pe_goi_y_lan() from public, anon, authenticated;
drop trigger if exists pe_goi_y_lan on public.pe_ai_goi_y;
create trigger pe_goi_y_lan before insert on public.pe_ai_goi_y
  for each row execute function public._trg_pe_goi_y_lan();

create or replace function public._trg_pe_goi_y_viet_lai()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  v_ex text; v_xong timestamptz;
  v_hom_nay date := (now() at time zone 'Asia/Ho_Chi_Minh')::date;
  v_l jsonb; v_k int;
begin
  if coalesce(new.lan_thu, 0) < 2 or new.attempt_id is null then return null; end if;
  select a.exercise_id, a.finished_at into v_ex, v_xong from public.attempts a
   where a.id = new.attempt_id and a.mode = 'practice' and a.user_id = new.user_id;
  if v_ex is null or not public._bai_can_viet_lai(v_ex) then return null; end if;

  -- Lỗi còn lại sau khi viết lại → ôn 3 ngày sau. Mục đã có (cùng phiếu, cùng vị trí) thì để nguyên.
  for v_l, v_k in
    select e, (k - 1)::int from jsonb_array_elements(
      case when jsonb_typeof(new.ket_qua->'loi') = 'array' then new.ket_qua->'loi' else '[]'::jsonb end
    ) with ordinality t(e, k) where k <= 8
  loop
    if public._loi_viet_on_duoc(v_l) then
      insert into public.lich_on (user_id, loai, ma, cau, han, khoang_ngay, ease, reps, lapses, nguon)
      values (new.user_id, 'loi_viet', new.id::text || ':' || v_k, '', v_hom_nay + 3, 3, 2.5, 0, 0, 'viet_lai')
      on conflict do nothing;
    end if;
  end loop;

  -- Mọi câu tự luận của bài có phiếu bản sửa trong lượt này → bài xong.
  if not exists (
    select 1 from public.questions q
     where q.exercise_id = v_ex and q.type = 'open'
       and not exists (select 1 from public.pe_ai_goi_y g join public.answers s on s.id = g.answer_id
                        where s.attempt_id = new.attempt_id and s.question_id::text = q.id::text and g.lan_thu >= 2)
  ) then
    update public.luyen_tap_luot l set trang_thai = 'xong'
     where l.user_id = new.user_id and l.exercise_id = v_ex and l.trang_thai = 'cho_viet_lai' and l.luc <= v_xong;
  end if;
  return null;
end $$;
revoke all on function public._trg_pe_goi_y_viet_lai() from public, anon, authenticated;
drop trigger if exists pe_goi_y_viet_lai on public.pe_ai_goi_y;
create trigger pe_goi_y_viet_lai after insert on public.pe_ai_goi_y
  for each row execute function public._trg_pe_goi_y_viet_lai();

-- ─────────────────────────── Chấm một mục 'loi_viet' ───────────────────────────
-- So bản học sinh gõ với `sua`: không phân biệt hoa thường, nháy cong = nháy thẳng, bỏ « » “ ”, gộp khoảng
-- trắng, bỏ dấu câu cuối. Dấu tiếng Pháp VẪN tính (như mọi bộ chấm của dự án).
create or replace function public._chuan_sua(p text)
returns text language sql immutable set search_path = '' as $$
  select regexp_replace(
           btrim(regexp_replace(
             -- ’ ‘ → ' ; hai loại khoảng trắng không ngắt → khoảng trắng; « » “ ” bị bỏ (không có ký tự đích).
             translate(lower(coalesce(p, '')), '’‘' || chr(160) || chr(8239) || '«»“”', '''''  '),
             '\s+', ' ', 'g')),
           '[ .!?…;,:]+$', '')
$$;
revoke all on function public._chuan_sua(text) from public, anon, authenticated;

create or replace function public.cham_loi_viet(p_ma text, p_tra_loi text, p_khong_nho boolean default false)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := (select auth.uid());
  v_nd jsonb;
  v_dung boolean;
  v_kq jsonb;
begin
  if v_uid is null then raise exception 'CHUA_DANG_NHAP' using errcode = '42501'; end if;
  if char_length(coalesce(p_tra_loi, '')) > 400 then raise exception 'QUA_DAI' using errcode = '22023'; end if;
  if not exists (select 1 from public.lich_on l
                  where l.user_id = v_uid and l.loai = 'loi_viet' and l.ma = p_ma and l.cau = '') then
    raise exception 'KHONG_THAY_MUC' using errcode = 'P0002';
  end if;
  v_nd := public._loi_viet_noi_dung(v_uid, p_ma);
  if v_nd is null then raise exception 'KHONG_THAY_MUC' using errcode = 'P0002'; end if;
  v_dung := not coalesce(p_khong_nho, false) and public._chuan_sua(p_tra_loi) <> ''
            and public._chuan_sua(p_tra_loi) = public._chuan_sua(v_nd->>'sua');
  v_kq := public._lich_on_ghi(v_uid, 'loi_viet', p_ma, '',
            case when coalesce(p_khong_nho, false) then 'khong_nho' when v_dung then 'dung' else 'sai' end, 'viet_lai');
  return jsonb_build_object('ok', true, 'dung', v_dung, 'sua', v_nd->>'sua', 'giai_thich', v_nd->>'giai_thich',
                            'so_dong', case when coalesce((v_kq->>'co_dong')::boolean, false) then 1 else 0 end,
                            'han', v_kq->>'han');
end $$;
revoke all on function public.cham_loi_viet(text, text, boolean) from public, anon;
grant execute on function public.cham_loi_viet(text, text, boolean) to authenticated;

-- ─────────────────────────── « Ôn hôm nay » thêm mục 'loi_viet' ───────────────────────────
-- Thân hàm 253, thêm một nhánh. Mục 'loi_viet' trả đoạn sai + lời giải thích + loại lỗi, KHÔNG trả `sua`.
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
    select 'loi_viet', l.ma, '', l.han, l.ease from public.lich_on l
     where l.user_id = v_uid and l.loai = 'loi_viet' and l.han <= v_hom_nay
       and public._loi_viet_noi_dung(v_uid, l.ma) is not null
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
             when 'loi_viet' then (public._loi_viet_noi_dung(v_uid, c.ma) - 'sua')
                                  || jsonb_build_object('loai', 'loi_viet', 'ma', c.ma, 'han', c.han)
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
