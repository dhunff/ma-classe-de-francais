-- Thử 261 + 262 (kiểm tra định kỳ) trên database thật. Mọi thứ trong một khối ROLLBACK, claim giả của học sinh THẬT
-- đầu tiên (vai giáo viên để đọc số). Không gọi Edge Function: phần grade làm thì gọi thẳng _kiem_tra_nop_bai
-- bằng vai postgres, đúng như service_role làm. Chỉ in tên ca + đạt/hỏng. Chạy SAU khi 261 đã lên:
--   npx supabase db query --remote --yes -f scripts/kiem-kiem-tra.sql
begin;
create temp table _kq (ca text, dat boolean) on commit drop;
grant all on _kq to authenticated;

do $$
declare
  v_uid uuid; v_khac uuid; v_r jsonb; v_r2 jsonb; v_id uuid; v_id2 uuid; v_co text; v_ce text; v_n int; v_ok boolean;
  v_kq jsonb; hs text; hs2 text; gv text; v_cu text[];
begin
  select p.id into v_uid from public.profiles p where p.role = 'eleve' order by p.created_at limit 1;
  select p.id into v_khac from public.profiles p where p.role = 'eleve' and p.id <> v_uid order by p.created_at limit 1;
  insert into _kq values ('có hai học sinh để thử', v_uid is not null and v_khac is not null);
  if v_uid is null or v_khac is null then return; end if;
  delete from public.kiem_tra_luot where user_id in (v_uid, v_khac);
  hs := json_build_object('sub', v_uid, 'role', 'authenticated', 'app_metadata', json_build_object('role', 'eleve'))::text;
  hs2 := json_build_object('sub', v_khac, 'role', 'authenticated', 'app_metadata', json_build_object('role', 'eleve'))::text;
  gv := json_build_object('sub', v_uid, 'role', 'authenticated', 'app_metadata', json_build_object('role', 'prof'))::text;

  -- Học sinh: trạng thái, bắt đầu (trình độ A2 nếu hồ sơ trống), mở lại cùng lượt
  perform set_config('request.jwt.claims', hs, true);
  set local role authenticated;
  v_r := public.kiem_tra_trang_thai();
  insert into _kq values ('trạng thái: được làm, chưa có lượt', (v_r->>'duoc_lam')::boolean and v_r->'dang_lam' = 'null'::jsonb);
  v_r := public.bat_dau_kiem_tra('A2');
  insert into _kq values ('bắt đầu được: một bài CO + một bài CE', (v_r->>'ok')::boolean and jsonb_array_length(v_r->'bai') = 2
    and v_r->'bai'->0->>'ky_nang' = 'CO' and v_r->'bai'->1->>'ky_nang' = 'CE');
  if not coalesce((v_r->>'ok')::boolean, false) then
    insert into _kq values ('(lý do không bắt đầu được: ' || coalesce(v_r->>'ly_do', '?') || ' ' || coalesce(v_r->>'ky_nang', '') || ')', false);
    reset role; return;
  end if;
  v_id := (v_r->>'id')::uuid; v_co := v_r->'bai'->0->>'exercise_id'; v_ce := v_r->'bai'->1->>'exercise_id';
  insert into _kq values ('hạn nộp = 15 phút', abs(extract(epoch from ((v_r->>'han_nop')::timestamptz - now())) - 900) < 5);
  insert into _kq values ('kết quả bắt đầu không chứa đáp án / kết quả', v_r::text !~ '(answer_key|ket_qua|accepted|"answer")');
  v_r2 := public.bat_dau_kiem_tra('B2');
  insert into _kq values ('mở lại trả đúng lượt đang làm', (v_r2->>'id')::uuid = v_id);
  insert into _kq values ('học sinh không đọc thẳng bảng', not has_table_privilege('authenticated', 'public.kiem_tra_luot', 'select')
    and not has_table_privilege('authenticated', 'public.kiem_tra_cau', 'insert'));
  insert into _kq values ('học sinh không gọi được _kiem_tra_nop_bai', not has_function_privilege('authenticated', 'public._kiem_tra_nop_bai(uuid, uuid, text, jsonb)', 'execute'));
  begin
    perform public.kiem_tra_cua_hoc_sinh(v_uid);
    insert into _kq values ('học sinh đọc số → 42501', false);
  exception when insufficient_privilege then insert into _kq values ('học sinh đọc số → 42501', true);
  end;
  reset role;

  -- Vai service_role (grade): nộp bằng người khác bị từ chối, bài ngoài lượt bị từ chối
  v_kq := public._kiem_tra_nop_bai(v_id, v_khac, v_co, '[]'::jsonb);
  insert into _kq values ('nộp lượt của người khác → khong_co', v_kq->>'ly_do' = 'khong_co');
  v_kq := public._kiem_tra_nop_bai(v_id, v_uid, 'khong-co-bai-nay', '[]'::jsonb);
  insert into _kq values ('bài không thuộc lượt → khong_thuoc_luot', v_kq->>'ly_do' = 'khong_thuoc_luot');

  -- Nộp CO: đúng mọi câu
  select jsonb_agg(jsonb_build_object('question_id', q.id, 'correct', true)) into v_kq from public.questions q where q.exercise_id = v_co;
  v_kq := public._kiem_tra_nop_bai(v_id, v_uid, v_co, v_kq);
  insert into _kq values ('nộp CO được, chưa xong', (v_kq->>'ok')::boolean and not (v_kq->>'xong')::boolean and v_kq->'muc' = 'null'::jsonb);
  v_kq := public._kiem_tra_nop_bai(v_id, v_uid, v_co, '[]'::jsonb);
  insert into _kq values ('nộp lại CO → da_nop', v_kq->>'ly_do' = 'da_nop');
  -- Nộp CE: chỉ gửi một câu đúng, còn lại bỏ trống = sai
  select jsonb_build_array(jsonb_build_object('question_id', q.id, 'correct', true)) into v_kq
    from public.questions q where q.exercise_id = v_ce order by q.ord limit 1;
  v_kq := public._kiem_tra_nop_bai(v_id, v_uid, v_ce, v_kq);
  insert into _kq values ('nộp CE → xong, có mức cả hai kỹ năng', (v_kq->>'xong')::boolean and v_kq->'muc'->>'CO' = 'vung' and v_kq->'muc'->>'CE' = 'can_luyen');
  insert into _kq values ('kết quả nộp chỉ có mức, không số', v_kq::text !~ '"(dung|tong)"');
  select count(*) into v_n from public.kiem_tra_cau where luot_id = v_id;
  insert into _kq values ('mọi câu của hai bài được ghi', v_n = (select count(*) from public.questions where exercise_id in (v_co, v_ce)));
  select count(*) into v_n from public.attempts a where a.user_id = v_uid and a.exercise_id in (v_co, v_ce) and a.finished_at >= now() - interval '1 minute';
  insert into _kq values ('không tạo attempts', v_n = 0);

  -- Học sinh: chỉ thấy mức, chưa tới lượt mới
  perform set_config('request.jwt.claims', hs, true);
  set local role authenticated;
  v_r := public.kiem_tra_trang_thai();
  insert into _kq values ('sau khi nộp: chưa được làm, mức cuối có, không số', not (v_r->>'duoc_lam')::boolean
    and v_r->'muc_cuoi'->>'CO' = 'vung' and v_r::text !~ '"(dung|tong|ket_qua)"');
  v_r := public.bat_dau_kiem_tra(null);
  insert into _kq values ('bắt đầu lượt mới trước 28 ngày → chua_toi_han', v_r->>'ly_do' = 'chua_toi_han');
  -- Học sinh khác không thấy lượt này
  perform set_config('request.jwt.claims', hs2, true);
  v_r := public.kiem_tra_trang_thai();
  insert into _kq values ('học sinh khác không thấy lượt này', v_r->'lan_cuoi' = 'null'::jsonb);
  -- Giáo viên thấy số
  perform set_config('request.jwt.claims', gv, true);
  v_r := public.kiem_tra_cua_hoc_sinh(v_uid);
  insert into _kq values ('giáo viên thấy số đúng / tổng', jsonb_array_length(v_r) = 1 and (v_r->0->'ket_qua'->'CO'->>'tong')::int > 0
    and (v_r->0->'ket_qua'->'CE'->>'dung')::int = 1);
  reset role;

  -- 29 ngày sau: lượt mới không lặp bài cũ
  update public.kiem_tra_luot set bat_dau = bat_dau - interval '29 days', han_nop = han_nop - interval '29 days', nop_luc = nop_luc - interval '29 days' where id = v_id;
  perform set_config('request.jwt.claims', hs, true);
  set local role authenticated;
  -- hồ sơ trống thì học sinh chọn lại trình độ (can_chon_cap), nên truyền đúng trình độ lượt đầu
  v_r := public.bat_dau_kiem_tra('A2');
  reset role;
  if coalesce((v_r->>'ok')::boolean, false) then
    v_id2 := (v_r->>'id')::uuid;
    select array_agg(b->>'exercise_id') into v_cu from jsonb_array_elements(v_r->'bai') b;
    insert into _kq values ('lượt sau 29 ngày không lặp bài (nên không lặp câu) của lượt trước', v_id2 <> v_id and not (v_cu && array[v_co, v_ce]));
    insert into _kq values ('bài chưa từng rút thì lap = false (262)', not exists (select 1 from public.kiem_tra_bai where luot_id = v_id2 and lap));
    -- Hết giờ: nộp sau hạn + 2 phút bị từ chối, lượt được chốt với phần đã nộp (ở đây: chưa nộp gì → không chốt)
    update public.kiem_tra_luot set han_nop = now() - interval '3 minutes' where id = v_id2;
    v_kq := public._kiem_tra_nop_bai(v_id2, v_uid, v_cu[1], '[]'::jsonb);
    insert into _kq values ('nộp sau hạn + gia hạn → het_gio', v_kq->>'ly_do' = 'het_gio');
  else
    insert into _kq values ('lượt sau (kho không đủ bài: ' || coalesce(v_r->>'ly_do', '?') || ')', v_r->>'ly_do' = 'chua_co_bai');
  end if;
end $$;

insert into _kq values ('hàm nội bộ không ai gọi được', not has_function_privilege('authenticated', 'public._kiem_tra_chot(uuid)', 'execute')
  and not has_function_privilege('authenticated', 'public._kiem_tra_cap(uuid, text)', 'execute')
  and not has_function_privilege('anon', 'public.bat_dau_kiem_tra(text)', 'execute'));

select ca, dat from _kq;
rollback;
