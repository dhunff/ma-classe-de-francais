-- Thử lịch ôn chung (252) bằng claim giả của một học sinh THẬT có mục ngữ pháp. MỌI THỨ ROLLBACK.
-- Chỉ in tên ca + đạt/hỏng, không in id, tên hay nội dung câu.
-- Chạy: npx supabase db query --remote --yes -f scripts/kiem-lich-on.sql
begin;
create temp table _kq (ca text, dat boolean) on commit drop;
grant all on _kq to authenticated;  -- các ca ghi kết quả lúc đang mang vai authenticated

do $$
declare
  v_uid uuid; v_ma text; v_cau text; v_r jsonb; v_lap int; v_lap2 int; v_han date; v_qid text; v_so int; v_ok boolean;
  v_hom date := (now() at time zone 'Asia/Ho_Chi_Minh')::date; v_claim text; v_tu uuid; v_reps int;
begin
  select l.user_id, l.ma, l.cau into v_uid, v_ma, v_cau
    from public.lich_on l join public.profiles p on p.id = l.user_id
   where l.loai = 'ngu_phap' and l.han <= v_hom and l.ma ~ '^[a-z0-9-]{3,60}$' limit 1;
  if v_uid is null then insert into _kq values ('có học sinh để thử', false); return; end if;
  v_claim := json_build_object('sub', v_uid, 'role', 'authenticated', 'app_metadata', json_build_object('role', 'eleve'))::text;
  select lapses into v_lap from public.lich_on where user_id = v_uid and loai = 'ngu_phap' and ma = v_ma and cau = v_cau;

  perform set_config('request.jwt.claims', v_claim, true);
  set local role authenticated;

  -- 1. Danh sách hôm nay: chạy được, không lộ đáp án.
  v_r := public.muc_on_hom_nay(50);
  insert into _kq values ('muc_on_hom_nay ok', (v_r->>'ok')::boolean);
  insert into _kq values ('muc_on_hom_nay có mục', jsonb_array_length(v_r->'muc') > 0);
  insert into _kq values ('không có answer_key/explanation/evidence',
    v_r::text !~ '"(answer_key|explanation|evidence|model|accepted)"');
  insert into _kq values ('không trả tổng số', not (v_r ? 'tong'));

  -- 2. Không chấm 'cau' qua RPC.
  begin
    perform public.cham_muc_on('cau', 'x', 'dung');
    insert into _kq values ('cham_muc_on từ chối cau', false);
  exception when others then insert into _kq values ('cham_muc_on từ chối cau', sqlerrm = 'LOAI_KHONG_CHAM_O_DAY');
  end;

  -- 3. Ghi thẳng vào bảng bị chặn.
  begin
    insert into public.lich_on (user_id, loai, ma, han) values (v_uid, 'ngu_phap', 'thu-xyz', v_hom);
    insert into _kq values ('học sinh không insert lich_on', false);
  exception when insufficient_privilege then insert into _kq values ('học sinh không insert lich_on', true);
  end;
  begin
    update public.lich_on set han = v_hom + 300 where user_id = v_uid;
    insert into _kq values ('học sinh không update lich_on', false);
  exception when insufficient_privilege then insert into _kq values ('học sinh không update lich_on', true);
  end;
  begin
    perform public._lich_on_ghi(v_uid, 'ngu_phap', v_ma, v_cau, 'de');
    insert into _kq values ('học sinh không gọi _lich_on_ghi', false);
  exception when insufficient_privilege then insert into _kq values ('học sinh không gọi _lich_on_ghi', true);
  end;

  -- 4. Sai một mục đến hạn: lapses + 1, hạn ngày mai.
  v_r := public.cham_muc_on('ngu_phap', v_ma, 'sai', v_cau);
  select lapses, han into v_lap2, v_han from public.lich_on where user_id = v_uid and loai = 'ngu_phap' and ma = v_ma and cau = v_cau;
  insert into _kq values ('sai: lapses + 1', v_lap2 = v_lap + 1);
  insert into _kq values ('sai: hạn ngày mai', v_han = v_hom + 1);

  -- 5. L4: đúng ngay sau đó (chưa đến hạn) không đổi lịch.
  v_r := public.cham_muc_on('ngu_phap', v_ma, 'dung', v_cau);
  insert into _kq values ('L4: đúng khi chưa đến hạn không đổi', coalesce((v_r->>'chua_den_han')::boolean, false)
    and (select han from public.lich_on where user_id = v_uid and loai = 'ngu_phap' and ma = v_ma and cau = v_cau) = v_hom + 1);

  -- 6. Đúng một câu chưa có trong lịch: không tạo dòng.
  v_r := public.cham_muc_on('ngu_phap', 'thu-khong-co', 'dung', 'Cau thu khong co.');
  insert into _kq values ('đúng mục chưa có: không tạo', (v_r->>'co_dong')::boolean = false);

  -- 7. ghi_cau_ngu_phap cũ vẫn chạy và đồng bộ lich_on.
  v_r := public.ghi_cau_ngu_phap('thu-dong-bo', 'Cau dong bo thu.', false, current_date);
  insert into _kq values ('ghi_cau_ngu_phap còn chạy', (v_r->>'ok')::boolean);
  insert into _kq values ('ghi_cau_ngu_phap ghi sang lich_on',
    exists (select 1 from public.lich_on where user_id = v_uid and loai = 'ngu_phap' and ma = 'thu-dong-bo'));

  -- 8. Thẻ của người khác: từ chối.
  begin
    perform public.cham_muc_on('so_tu', gen_random_uuid()::text, 'dung');
    insert into _kq values ('so_tu lạ bị từ chối', false);
  exception when others then insert into _kq values ('so_tu lạ bị từ chối', sqlerrm = 'KHONG_CO_THE');
  end;

  reset role;

  -- 9. so_tu của chính mình (nếu có): reps tăng theo SM-2.
  select id, reps into v_tu, v_reps from public.so_tu where user_id = v_uid limit 1;
  if v_tu is not null then
    perform set_config('request.jwt.claims', v_claim, true);
    set local role authenticated;
    v_r := public.cham_muc_on('so_tu', v_tu::text, 'tot');
    reset role;
    insert into _kq values ('so_tu: reps + 1', (select reps from public.so_tu where id = v_tu) = v_reps + 1);
  end if;

  -- 10. Trigger on_tap_luot (như cham-on-tap ghi bằng service role): câu sai vào lịch, hạn ngày mai.
  select q.id into v_qid from public.questions q join public.exercises x on x.id = q.exercise_id
   where public._cau_on_duoc(q.id)
     and not exists (select 1 from public.lich_on l where l.user_id = v_uid and l.loai = 'cau' and l.ma = q.id) limit 1;
  insert into public.on_tap_luot (user_id, question_id, correct) values (v_uid, v_qid, false);
  insert into _kq values ('on_tap_luot sai → vào lịch, hạn mai',
    (select han from public.lich_on where user_id = v_uid and loai = 'cau' and ma = v_qid) = v_hom + 1);
  -- Đúng ngay sau đó: chưa đến hạn nên lịch giữ nguyên.
  insert into public.on_tap_luot (user_id, question_id, correct) values (v_uid, v_qid, true);
  insert into _kq values ('on_tap_luot đúng cùng ngày không đổi lịch',
    (select reps from public.lich_on where user_id = v_uid and loai = 'cau' and ma = v_qid) = 0);
  -- Câu không ôn được (open) không vào lịch.
  select q.id into v_qid from public.questions q where q.type = 'open' limit 1;
  insert into public.on_tap_luot (user_id, question_id, correct) values (v_uid, v_qid, false);
  insert into _kq values ('câu open không vào lịch',
    not exists (select 1 from public.lich_on where user_id = v_uid and loai = 'cau' and ma = v_qid));
end $$;

select ca, dat from _kq;
rollback;
