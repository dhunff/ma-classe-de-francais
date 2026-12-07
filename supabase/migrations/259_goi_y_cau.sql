-- 259 · Gợi ý thay đáp án (Phần D chặng 6, D4). 07/12/2026.
--
-- Mỗi câu kho (qcm, fill, conj) có thể có tối đa 3 bước gợi ý, mở lần lượt từng bước. Gợi ý KHÔNG
-- nằm trong payload câu hỏi (payload anon đọc được): nó ở bảng riêng, khoá kín, chỉ trả từng bước
-- qua RPC `xem_goi_y` khi học sinh bấm, và chỉ khi giáo viên đã DUYỆT.
--
--  · goi_y_cau: bản gợi ý của câu (nhap → duyet | bo). KHÔNG khoá ngoại tới questions: luu_cau_hoi /
--    saveExercise có lúc xoá rồi chèn lại câu, cascade sẽ xoá mất gợi ý đã duyệt. Gợi ý của câu đã mất
--    thì vô hại, mọi RPC đều join questions.
--  · goi_y_da_xem: học sinh đã mở bước nào của câu nào, lúc nào. Ghi CHỈ qua xem_goi_y.
--  · xem_goi_y cũng ghi su_kien_hoc loại 'xem_goi_y' ngay ở máy chủ (không chờ client gom lô).
--  · Trả lời ĐÚNG trong vòng 3 giờ sau khi mở gợi ý của chính câu đó → lịch ôn nhận 'dung_co_goi_y'
--    (q = 3) thay vì 'dung' (q = 4); một lần mở chỉ tính cho MỘT lần trả lời (dung_luc).
--    Đúng nhờ gợi ý ở câu chưa có trong lịch thì VẪN vào lịch (khác 'dung': chưa nắm được, gặp lại mai).
--  · Bước sau chỉ mở được khi đã mở bước trước (trong 3 giờ).
--  · Giáo viên duyệt qua `luu_goi_y`; máy chủ từ chối duyệt bản có bước chứa nguyên đáp án.
--
-- Thử: scripts/kiem-goi-y.sql (claim giả, rollback). Bộ kiểm: npm run check:goiy.

create table if not exists public.goi_y_cau (
  question_id text primary key,
  buoc        jsonb not null,
  trang_thai  text not null default 'nhap',
  nguon       text not null default 'ai_nhap',
  tao_luc     timestamptz not null default now(),
  cap_nhat    timestamptz not null default now(),
  duyet_boi   uuid null references auth.users(id) on delete set null,
  duyet_luc   timestamptz null,
  constraint goi_y_cau_trang_thai check (trang_thai in ('nhap', 'duyet', 'bo')),
  constraint goi_y_cau_buoc check (jsonb_typeof(buoc) = 'array' and jsonb_array_length(buoc) between 1 and 3),
  constraint goi_y_cau_nguon check (nguon in ('ai_nhap', 'giao_vien'))
);
alter table public.goi_y_cau enable row level security;
revoke all on public.goi_y_cau from public, anon, authenticated;

create table if not exists public.goi_y_da_xem (
  user_id     uuid not null references auth.users(id) on delete cascade,
  question_id text not null,
  buoc        smallint not null check (buoc between 1 and 3),
  luc         timestamptz not null default now(),
  dung_luc    timestamptz null,
  primary key (user_id, question_id, buoc)
);
alter table public.goi_y_da_xem enable row level security;
revoke all on public.goi_y_da_xem from public, anon, authenticated;

-- Bước có chứa NGUYÊN đáp án không (fill/conj: mọi cách viết trong accepted; qcm: chữ của phương án
-- đúng). Đáp án ngắn so theo TỪ trọn vẹn để « ont » không khớp trong « sont ».
create or replace function public._goi_y_lo_dap_an(p_qid text, p_buoc jsonb)
returns boolean language plpgsql stable security definer set search_path = '' as $$
declare
  v_q public.questions;
  v_dap text[] := '{}';
  v_d text;
  v_b text;
begin
  select * into v_q from public.questions q where q.id = p_qid;
  if not found then return false; end if;
  if v_q.type = 'qcm' then
    v_d := v_q.payload->'options'->>((v_q.answer_key->>'answer')::int);
    if v_d is not null then v_dap := array[v_d]; end if;
  else
    select coalesce(array_agg(trim(x)), '{}') into v_dap
      from unnest(string_to_array(coalesce(v_q.answer_key->>'accepted', v_q.answer_key->>'answer', ''), '|')) x
     where trim(x) <> '';
  end if;
  foreach v_d in array v_dap loop
    v_d := regexp_replace(lower(trim(v_d)), '[[:space:][:punct:]]+$', '');
    continue when char_length(v_d) < 2;
    for v_b in select lower(e) from jsonb_array_elements_text(p_buoc) e loop
      if v_b ~ ('(^|[^[:alpha:]])' || regexp_replace(v_d, '([.^$*+?()\[\]{}|\\])', '\\\1', 'g') || '($|[^[:alpha:]])') then
        return true;
      end if;
    end loop;
  end loop;
  return false;
end $$;
revoke all on function public._goi_y_lo_dap_an(text, jsonb) from public, anon, authenticated;

-- Câu nào trong danh sách có gợi ý ĐÃ DUYỆT (và người gọi mở được bài). Chỉ trả id + số bước.
create or replace function public.cau_co_goi_y(p_qids text[])
returns table (question_id text, tong int) language sql stable security definer set search_path = '' as $$
  select g.question_id, jsonb_array_length(g.buoc)
    from public.goi_y_cau g
    join public.questions q on q.id = g.question_id
    join public.exercises x on x.id = q.exercise_id
   where (select auth.uid()) is not null
     and g.trang_thai = 'duyet'
     and g.question_id = any (p_qids[1:300])
     and x.store in ('practice', 'assignment')
     and public.can_open_exercise(x.id)
$$;
revoke all on function public.cau_co_goi_y(text[]) from public, anon;
grant execute on function public.cau_co_goi_y(text[]) to authenticated;

-- Mở MỘT bước gợi ý. Trả { ok, buoc, tong, chu } hoặc { ok:false, ly_do }.
create or replace function public.xem_goi_y(p_qid text, p_buoc int)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := (select auth.uid());
  v_g public.goi_y_cau;
  v_ex text;
  v_tong int;
begin
  if v_uid is null then return jsonb_build_object('ok', false, 'ly_do', 'chua_dang_nhap'); end if;
  if p_buoc is null or p_buoc < 1 or p_buoc > 3 then return jsonb_build_object('ok', false, 'ly_do', 'sai_buoc'); end if;
  select g.* into v_g from public.goi_y_cau g where g.question_id = p_qid and g.trang_thai = 'duyet';
  if not found then return jsonb_build_object('ok', false, 'ly_do', 'khong_co'); end if;
  select x.id into v_ex from public.questions q join public.exercises x on x.id = q.exercise_id
   where q.id = p_qid and x.store in ('practice', 'assignment');
  if v_ex is null or not public.can_open_exercise(v_ex) then return jsonb_build_object('ok', false, 'ly_do', 'khong_co'); end if;
  v_tong := jsonb_array_length(v_g.buoc);
  if p_buoc > v_tong then return jsonb_build_object('ok', false, 'ly_do', 'het', 'tong', v_tong); end if;
  if p_buoc > 1 and not exists (select 1 from public.goi_y_da_xem d where d.user_id = v_uid and d.question_id = p_qid
                                   and d.buoc = p_buoc - 1 and d.luc > now() - interval '3 hours') then
    return jsonb_build_object('ok', false, 'ly_do', 'chua_xem_buoc_truoc');
  end if;
  if (select count(*) from public.goi_y_da_xem d where d.user_id = v_uid and d.luc > now() - interval '24 hours') >= 300 then
    return jsonb_build_object('ok', false, 'ly_do', 'qua_han_muc');
  end if;
  insert into public.goi_y_da_xem (user_id, question_id, buoc, luc, dung_luc) values (v_uid, p_qid, p_buoc, now(), null)
  on conflict (user_id, question_id, buoc) do update set luc = now(), dung_luc = null;
  insert into public.su_kien_hoc (user_id, loai, exercise_id, question_id, du_lieu)
  values (v_uid, 'xem_goi_y', v_ex, p_qid, jsonb_build_object('buoc', p_buoc, 'tong', v_tong));
  return jsonb_build_object('ok', true, 'buoc', p_buoc, 'tong', v_tong, 'chu', v_g.buoc->>(p_buoc - 1));
end $$;
revoke all on function public.xem_goi_y(text, int) from public, anon;
grant execute on function public.xem_goi_y(text, int) to authenticated;

-- Người này vừa mở gợi ý của câu (3 giờ, chưa dùng)? Có thì đánh dấu đã dùng và trả true.
create or replace function public._goi_y_vua_dung(p_uid uuid, p_qid text)
returns boolean language plpgsql security definer set search_path = '' as $$
declare v_n int;
begin
  if p_uid is null then return false; end if;
  update public.goi_y_da_xem d set dung_luc = now()
   where d.user_id = p_uid and d.question_id = p_qid and d.dung_luc is null and d.luc > now() - interval '3 hours';
  get diagnostics v_n = row_count;
  return v_n > 0;
end $$;
revoke all on function public._goi_y_vua_dung(uuid, text) from public, anon, authenticated;

-- ─────────── Lịch ôn: chép NGUYÊN 252, chỉ đổi điều kiện tạo dòng ───────────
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
    -- đúng mà chưa có: không tạo. Ngoại lệ (259): đúng NHỜ GỢI Ý vẫn vào lịch.
    if v_q >= 3 and p_ket_qua <> 'dung_co_goi_y' then return jsonb_build_object('ok', true, 'co_dong', false); end if;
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

-- Trigger câu bài thường (252) + dùng gợi ý.
create or replace function public._trg_lich_on_answers()
returns trigger language plpgsql security definer set search_path = '' as $$
declare v_uid uuid; v_goi_y boolean;
begin
  if new.correct is null or (tg_op = 'UPDATE' and old.correct is not distinct from new.correct) then return new; end if;
  select a.user_id into v_uid from public.attempts a where a.id = new.attempt_id;
  v_goi_y := public._goi_y_vua_dung(v_uid, new.question_id);
  if not public._cau_on_duoc(new.question_id) then return new; end if;
  perform public._lich_on_ghi(v_uid, 'cau', new.question_id, '',
    case when not new.correct then 'sai' when v_goi_y then 'dung_co_goi_y' else 'dung' end, 'bai_thuong');
  return new;
end $$;

-- Trigger câu « Ôn hôm nay » / « Bài luyện của tôi » (252) + dùng gợi ý.
create or replace function public._trg_lich_on_on_tap()
returns trigger language plpgsql security definer set search_path = '' as $$
declare v_goi_y boolean;
begin
  v_goi_y := public._goi_y_vua_dung(new.user_id, new.question_id);
  if public._cau_on_duoc(new.question_id) then
    perform public._lich_on_ghi(new.user_id, 'cau', new.question_id, '',
      case when not new.correct then 'sai' when v_goi_y then 'dung_co_goi_y' else 'dung' end, 'on_tap');
  end if;
  return new;
end $$;

-- ─────────── Giáo viên ───────────
-- Danh sách gợi ý kèm câu hỏi và ĐÁP ÁN (để duyệt), chỉ giáo viên.
create or replace function public.ds_goi_y_giao_vien()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.is_teacher() then raise exception 'CHI_GIAO_VIEN' using errcode = '42501'; end if;
  return coalesce((
    select jsonb_agg(jsonb_build_object(
             'question_id', g.question_id, 'buoc', g.buoc, 'trang_thai', g.trang_thai, 'nguon', g.nguon,
             'cap_nhat', g.cap_nhat, 'type', q.type, 'prompt', q.prompt, 'options', q.payload->'options',
             'answer_key', q.answer_key, 'explanation', q.explanation,
             'exercise_id', x.id, 'title', x.title, 'level', x.level)
           order by case g.trang_thai when 'nhap' then 0 when 'duyet' then 1 else 2 end, x.title, q.ord)
      from public.goi_y_cau g join public.questions q on q.id = g.question_id
      join public.exercises x on x.id = q.exercise_id), '[]'::jsonb);
end $$;
revoke all on function public.ds_goi_y_giao_vien() from public, anon;
grant execute on function public.ds_goi_y_giao_vien() to authenticated;

-- Sửa + đặt trạng thái. Trả dòng vừa ghi (bài học 091).
create or replace function public.luu_goi_y(p_qid text, p_buoc jsonb, p_trang_thai text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := (select auth.uid());
  v_e text;
  v_sach jsonb := '[]'::jsonb;
  v_g public.goi_y_cau;
begin
  if not public.is_teacher() then raise exception 'CHI_GIAO_VIEN' using errcode = '42501'; end if;
  if p_trang_thai not in ('nhap', 'duyet', 'bo') then raise exception 'SAI_TRANG_THAI' using errcode = '22023'; end if;
  if jsonb_typeof(p_buoc) <> 'array' then raise exception 'SAI_BUOC' using errcode = '22023'; end if;
  for v_e in select trim(e) from jsonb_array_elements_text(p_buoc) e loop
    continue when v_e = '';
    if char_length(v_e) > 300 then raise exception 'BUOC_QUA_DAI' using errcode = '22023'; end if;
    v_sach := v_sach || to_jsonb(v_e);
  end loop;
  if jsonb_array_length(v_sach) < 1 or jsonb_array_length(v_sach) > 3 then raise exception 'SAI_SO_BUOC' using errcode = '22023'; end if;
  if not exists (select 1 from public.questions q where q.id = p_qid) then raise exception 'KHONG_CO_CAU' using errcode = '22023'; end if;
  if p_trang_thai = 'duyet' and public._goi_y_lo_dap_an(p_qid, v_sach) then
    raise exception 'GOI_Y_LO_DAP_AN' using errcode = '22023';
  end if;
  insert into public.goi_y_cau (question_id, buoc, trang_thai, nguon, cap_nhat, duyet_boi, duyet_luc)
  values (p_qid, v_sach, p_trang_thai, 'giao_vien', now(),
          case when p_trang_thai = 'duyet' then v_uid end, case when p_trang_thai = 'duyet' then now() end)
  on conflict (question_id) do update set
    buoc = excluded.buoc, trang_thai = excluded.trang_thai, cap_nhat = now(),
    nguon = case when public.goi_y_cau.buoc = excluded.buoc then public.goi_y_cau.nguon else 'giao_vien' end,
    duyet_boi = excluded.duyet_boi, duyet_luc = excluded.duyet_luc
  returning * into v_g;
  return jsonb_build_object('question_id', v_g.question_id, 'buoc', v_g.buoc, 'trang_thai', v_g.trang_thai);
end $$;
revoke all on function public.luu_goi_y(text, jsonb, text) from public, anon;
grant execute on function public.luu_goi_y(text, jsonb, text) to authenticated;
