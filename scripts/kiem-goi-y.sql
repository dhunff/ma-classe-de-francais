-- Thử 259 + 260 (gợi ý từng bước) trên database thật. Mọi thứ trong một khối ROLLBACK: dùng một câu nháp
-- của 260, đo bằng claim giả (học sinh THẬT đầu tiên, rồi vai giáo viên): nháp không lộ, giáo viên duyệt,
-- bản lộ đáp án bị từ chối, mở từng bước, sự kiện được ghi, « đúng nhờ gợi ý » vào lịch ôn. Không gọi AI.
-- Chỉ in tên ca + đạt/hỏng. Chạy SAU khi 259, 260 đã lên:
--   npx supabase db query --remote --yes -f scripts/kiem-goi-y.sql
begin;
create temp table _kq (ca text, dat boolean) on commit drop;
grant all on _kq to authenticated;

do $$
declare
  v_uid uuid; v_q text := 'qmuof28wy008'; v_doi text; v_r jsonb; v_n int; v_ok boolean;
  v_buoc jsonb;
  hs text; gv text;
begin
  select p.id into v_uid from public.profiles p where p.role = 'eleve' order by p.created_at limit 1;
  select g.buoc into v_buoc from public.goi_y_cau g where g.question_id = v_q;
  insert into _kq values ('có học sinh và câu nháp của 260', v_uid is not null and v_buoc is not null);
  if v_buoc is null then return; end if;
  -- câu đối chứng: cùng bài, không có gợi ý, có lời giải (vào được lịch ôn)
  select q.id into v_doi from public.questions q
   where q.exercise_id = (select exercise_id from public.questions where id = v_q) and q.id <> v_q
     and public._cau_on_duoc(q.id) and not exists (select 1 from public.goi_y_cau g where g.question_id = q.id) limit 1;
  delete from public.lich_on l where l.user_id = v_uid and l.loai = 'cau' and l.ma in (v_q, v_doi);
  delete from public.goi_y_da_xem d where d.user_id = v_uid;
  hs := json_build_object('sub', v_uid, 'role', 'authenticated', 'app_metadata', json_build_object('role', 'eleve'))::text;
  gv := json_build_object('sub', v_uid, 'role', 'authenticated', 'app_metadata', json_build_object('role', 'prof'))::text;

  -- Học sinh, lúc còn nháp
  perform set_config('request.jwt.claims', hs, true);
  set local role authenticated;
  insert into _kq values ('bài của câu thử mở được với học sinh', public.can_open_exercise((select exercise_id from public.questions where id = v_q)));
  select count(*) into v_n from public.cau_co_goi_y(array[v_q]);
  insert into _kq values ('nháp: cau_co_goi_y không báo có gợi ý', v_n = 0);
  v_r := public.xem_goi_y(v_q, 1);
  insert into _kq values ('nháp: xem_goi_y từ chối (khong_co)', v_r->>'ly_do' = 'khong_co' and v_r->>'chu' is null);
  begin perform 1 from public.goi_y_cau; v_ok := false; exception when insufficient_privilege then v_ok := true; end;
  insert into _kq values ('học sinh không đọc thẳng goi_y_cau (42501)', v_ok);
  begin perform 1 from public.goi_y_da_xem; v_ok := false; exception when insufficient_privilege then v_ok := true; end;
  insert into _kq values ('học sinh không đọc thẳng goi_y_da_xem (42501)', v_ok);
  begin perform public.luu_goi_y(v_q, v_buoc, 'duyet'); v_ok := false; exception when insufficient_privilege then v_ok := true; end;
  insert into _kq values ('học sinh không duyệt được (42501)', v_ok);
  begin perform public.ds_goi_y_giao_vien(); v_ok := false; exception when insufficient_privilege then v_ok := true; end;
  insert into _kq values ('học sinh không đọc danh sách giáo viên (42501)', v_ok);

  -- Giáo viên
  perform set_config('request.jwt.claims', gv, true);
  begin perform public.luu_goi_y(v_q, jsonb_build_array(v_buoc->>0, 'Đáp án là ont.'), 'duyet'); v_ok := false;
  exception when others then v_ok := sqlerrm like '%GOI_Y_LO_DAP_AN%'; end;
  insert into _kq values ('máy chủ từ chối duyệt bản có bước chứa đáp án', v_ok);
  v_r := public.luu_goi_y(v_q, v_buoc, 'duyet');
  insert into _kq values ('giáo viên duyệt, biên nhận đúng', v_r->>'trang_thai' = 'duyet' and v_r->>'question_id' = v_q);
  insert into _kq values ('danh sách giáo viên có câu thử kèm đáp án',
    exists (select 1 from jsonb_array_elements(public.ds_goi_y_giao_vien()) e where e->>'question_id' = v_q and e ? 'answer_key'));

  -- Học sinh, sau khi duyệt
  perform set_config('request.jwt.claims', hs, true);
  select tong into v_n from public.cau_co_goi_y(array[v_q]);
  insert into _kq values ('đã duyệt: cau_co_goi_y trả đúng số bước', v_n = jsonb_array_length(v_buoc));
  v_r := public.xem_goi_y(v_q, 2);
  insert into _kq values ('không mở nhảy bước 2 trước bước 1', v_r->>'ly_do' = 'chua_xem_buoc_truoc');
  v_r := public.xem_goi_y(v_q, 1);
  insert into _kq values ('mở bước 1: đúng chữ bước 1, không kèm cả mảng', (v_r->>'ok')::boolean and v_r->>'chu' = v_buoc->>0 and jsonb_typeof(v_r->'buoc') = 'number');
  v_r := public.xem_goi_y(v_q, 2);
  insert into _kq values ('sau bước 1 thì mở được bước 2', (v_r->>'ok')::boolean and v_r->>'chu' = v_buoc->>1);
  v_r := public.xem_goi_y(v_q, 9);
  insert into _kq values ('bước ngoài khoảng bị từ chối', v_r->>'ly_do' = 'sai_buoc');
  reset role;

  select count(*) into v_n from public.su_kien_hoc s where s.user_id = v_uid and s.loai = 'xem_goi_y' and s.question_id = v_q and s.ghi_luc > now() - interval '1 minute';
  insert into _kq values ('máy chủ ghi hai sự kiện xem_goi_y', v_n = 2);
  insert into _kq values ('sự kiện chỉ chứa số bước', exists (select 1 from public.su_kien_hoc s where s.user_id = v_uid and s.loai = 'xem_goi_y'
     and s.question_id = v_q and s.du_lieu = jsonb_build_object('buoc', 1, 'tong', jsonb_array_length(v_buoc))));

  -- Đúng nhờ gợi ý (qua « Ôn hôm nay ») → vào lịch; câu đối chứng đúng không gợi ý → không vào
  insert into public.on_tap_luot (user_id, question_id, correct) values (v_uid, v_q, true);
  insert into _kq values ('đúng nhờ gợi ý: câu vào lịch ôn, gặp lại sau 1 ngày',
    exists (select 1 from public.lich_on l where l.user_id = v_uid and l.loai = 'cau' and l.ma = v_q and l.khoang_ngay = 1 and l.reps = 1));
  insert into _kq values ('lần mở gợi ý đã được dùng (dung_luc)', not exists (select 1 from public.goi_y_da_xem d where d.user_id = v_uid and d.question_id = v_q and d.dung_luc is null));
  if v_doi is not null then
    insert into public.on_tap_luot (user_id, question_id, correct) values (v_uid, v_doi, true);
    insert into _kq values ('đối chứng: đúng không gợi ý không tạo dòng lịch', not exists (select 1 from public.lich_on l where l.user_id = v_uid and l.loai = 'cau' and l.ma = v_doi));
  end if;
  -- Bài thường: mở lại gợi ý rồi trả lời sai → sai (q 1), gợi ý vẫn bị dùng
  update public.goi_y_da_xem set dung_luc = null where user_id = v_uid and question_id = v_q and buoc = 1;
  insert into public.on_tap_luot (user_id, question_id, correct) values (v_uid, v_q, false);
  insert into _kq values ('sai sau gợi ý: tính là sai (lapses tăng)', exists (select 1 from public.lich_on l where l.user_id = v_uid and l.ma = v_q and l.lapses >= 1));
end $$;

insert into _kq values ('anon không gọi được xem_goi_y / cau_co_goi_y',
  not has_function_privilege('anon', 'public.xem_goi_y(text, integer)', 'execute') and not has_function_privilege('anon', 'public.cau_co_goi_y(text[])', 'execute'));
insert into _kq values ('hàm nội bộ không ai gọi được', not has_function_privilege('authenticated', 'public._goi_y_vua_dung(uuid, text)', 'execute')
  and not has_function_privilege('authenticated', 'public._goi_y_lo_dap_an(text, jsonb)', 'execute')
  and not has_function_privilege('authenticated', 'public._lich_on_ghi(uuid, text, text, text, text, text)', 'execute'));
insert into _kq values ('authenticated không có quyền bảng gợi ý', not has_table_privilege('authenticated', 'public.goi_y_cau', 'select')
  and not has_table_privilege('anon', 'public.goi_y_cau', 'select') and not has_table_privilege('authenticated', 'public.goi_y_da_xem', 'insert'));

select ca, dat from _kq;
rollback;
