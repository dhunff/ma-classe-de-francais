-- Thử 258 (vòng viết lại bắt buộc) trên database thật. Mọi thứ trong một khối ROLLBACK: dựng hai lượt làm
-- một bài Viết của một học sinh THẬT (bản đầu, bản sửa) cùng hai phiếu giả, rồi đo trigger, tien_do_luyen_tap,
-- mục 'loi_viet', muc_on_hom_nay và cham_loi_viet bằng claim giả. Không gọi AI. Chỉ in tên ca + đạt/hỏng.
-- Chạy SAU khi 258 đã lên: npx supabase db query --remote --yes -f scripts/kiem-viet-lai.sql
begin;
create temp table _kq (ca text, dat boolean) on commit drop;
grant all on _kq to authenticated;

do $$
declare
  v_uid uuid; v_khac uuid; v_ex text; v_q text; v_a1 uuid; v_a2 uuid; v_s1 uuid; v_s2 uuid; v_g2 uuid;
  v_r jsonb; v_m jsonb; v_c jsonb; v_loi jsonb;
begin
  select p.id into v_uid from public.profiles p where p.role = 'eleve' order by p.created_at limit 1;
  select p.id into v_khac from public.profiles p where p.role = 'eleve' and p.id <> v_uid order by p.created_at limit 1;
  select x.id into v_ex from public.exercises x
   where x.store = 'practice' and public._bai_can_viet_lai(x.id)
     and (select count(*) from public.questions q where q.exercise_id = x.id and q.type = 'open') = 1
     and not exists (select 1 from public.luyen_tap_luot l where l.user_id = v_uid and l.exercise_id = x.id)
   order by x.id limit 1;
  select q.id into v_q from public.questions q where q.exercise_id = v_ex and q.type = 'open';
  insert into _kq values ('có học sinh, bài Viết để thử', v_uid is not null and v_khac is not null and v_q is not null);
  if v_q is null then return; end if;
  insert into _kq values ('bài 6 câu tự luận không thuộc luật', not exists (
    select 1 from public.exercises x where public._bai_can_viet_lai(x.id)
       and (select count(*) from public.questions q where q.exercise_id = x.id and q.type = 'open') > 2));

  -- Bản đầu
  insert into public.attempts (user_id, exercise_id, mode, score, max, started_at, finished_at)
  values (v_uid, v_ex, 'practice', 0, 0, now() - interval '20 minutes', now() - interval '15 minutes') returning id into v_a1;
  insert into public.answers (attempt_id, question_id, raw) values (v_a1, v_q, to_jsonb('Nous visiter le musée demain.'::text)) returning id into v_s1;
  insert into _kq values ('bản đầu: lượt ghi là cho_viet_lai',
    (select trang_thai from public.luyen_tap_luot where attempt_id = v_a1) = 'cho_viet_lai');
  insert into public.pe_ai_goi_y (answer_id, user_id, model, ket_qua, lan_thu, attempt_id)
  values (v_s1, v_uid, 'thu', '{"tong": 5, "loi": [{"trich": "Nous visiter", "sua": "Nous visitons", "loai": "conjugaison", "giai_thich": "Chia theo nous."}]}', 9, null);
  insert into _kq values ('bản đầu: lan_thu = 1 (bỏ giá trị gửi lên), attempt_id do trigger điền',
    (select lan_thu = 1 and attempt_id = v_a1 from public.pe_ai_goi_y where answer_id = v_s1));
  insert into _kq values ('bản đầu: vẫn cho_viet_lai, không sinh mục ôn',
    (select trang_thai from public.luyen_tap_luot where attempt_id = v_a1) = 'cho_viet_lai'
    and not exists (select 1 from public.lich_on where user_id = v_uid and loai = 'loi_viet'));

  -- Bản sửa
  insert into public.attempts (user_id, exercise_id, mode, score, max, started_at, finished_at)
  values (v_uid, v_ex, 'practice', 0, 0, now() - interval '10 minutes', now() - interval '5 minutes') returning id into v_a2;
  insert into public.answers (attempt_id, question_id, raw) values (v_a2, v_q, to_jsonb('Nous visitons le musée demain, c''est tres beau.'::text)) returning id into v_s2;
  insert into public.pe_ai_goi_y (answer_id, user_id, model, ket_qua)
  values (v_s2, v_uid, 'thu', '{"tong": 8, "loi": [{"trich": "c''est tres beau", "sua": "c''est très beau", "loai": "orthographe", "giai_thich": "Très có dấu huyền."}, {"trich": "x", "sua": "x"}]}')
  returning id into v_g2;
  insert into _kq values ('bản sửa: lan_thu = 2', (select lan_thu from public.pe_ai_goi_y where id = v_g2) = 2);
  insert into _kq values ('bản sửa: cả hai lượt thành xong',
    (select count(*) from public.luyen_tap_luot where attempt_id in (v_a1, v_a2) and trang_thai = 'xong') = 2);
  insert into _kq values ('bản sửa: một mục loi_viet (lỗi trùng chữ bị bỏ), hạn 3 ngày sau',
    (select count(*) from public.lich_on where user_id = v_uid and loai = 'loi_viet') = 1
    and (select han from public.lich_on where user_id = v_uid and loai = 'loi_viet') = (now() at time zone 'Asia/Ho_Chi_Minh')::date + 3);
  insert into _kq values ('mục loi_viet không chép chữ bài viết', not exists (
    select 1 from public.lich_on where user_id = v_uid and loai = 'loi_viet' and (cau <> '' or ma !~ '^[0-9a-f-]{36}:[0-7]$')));

  -- Cho mục đến hạn hôm nay để đo đường ôn.
  update public.lich_on set han = (now() at time zone 'Asia/Ho_Chi_Minh')::date where user_id = v_uid and loai = 'loi_viet';

  perform set_config('request.jwt.claims', json_build_object('sub', v_uid, 'role', 'authenticated', 'app_metadata', json_build_object('role', 'eleve'))::text, true);
  set local role authenticated;
  v_r := public.tien_do_luyen_tap();
  insert into _kq values ('tien_do thấy bài sau khi viết lại', v_r ? v_ex and (v_r->v_ex->>'tries')::int = 2);
  v_m := public.muc_on_hom_nay(50);
  select e into v_loi from jsonb_array_elements(v_m->'muc') e where e->>'loai' = 'loi_viet' limit 1;
  insert into _kq values ('muc_on_hom_nay có mục loi_viet, kèm đoạn sai', v_loi is not null and v_loi->>'trich' = 'c''est tres beau');
  insert into _kq values ('muc_on_hom_nay KHÔNG trả bản đúng', v_loi is not null and not (v_loi ? 'sua') and v_loi::text !~ 'très');
  v_c := public.cham_loi_viet(v_loi->>'ma', 'C''est  très beau.', false);
  insert into _kq values ('cham_loi_viet: đúng (hoa thường, khoảng trắng, dấu câu cuối) và có biên nhận',
    (v_c->>'dung')::boolean and (v_c->>'so_dong')::int = 1);
  v_c := public.cham_loi_viet(v_loi->>'ma', 'c''est tres beau', false);
  insert into _kq values ('cham_loi_viet: thiếu dấu là sai, trả bản đúng sau khi chấm',
    not (v_c->>'dung')::boolean and v_c->>'sua' = 'c''est très beau');
  insert into _kq values ('học sinh không ghi thẳng được lich_on / luyen_tap_luot',
    not has_table_privilege('authenticated', 'public.lich_on', 'update') and not has_table_privilege('authenticated', 'public.luyen_tap_luot', 'update'));

  -- Người khác không chấm được mục của người này.
  perform set_config('request.jwt.claims', json_build_object('sub', v_khac, 'role', 'authenticated', 'app_metadata', json_build_object('role', 'eleve'))::text, true);
  begin
    perform public.cham_loi_viet(v_loi->>'ma', 'c''est très beau', false);
    insert into _kq values ('người khác chấm mục này bị từ chối', false);
  exception when others then
    insert into _kq values ('người khác chấm mục này bị từ chối', sqlerrm = 'KHONG_THAY_MUC');
  end;
  reset role;
end $$;

insert into _kq values ('anon không gọi được cham_loi_viet', not has_function_privilege('anon', 'public.cham_loi_viet(text, text, boolean)', 'execute'));
insert into _kq values ('anon không gọi được bai_cho_viet_lai', not has_function_privilege('anon', 'public.bai_cho_viet_lai()', 'execute'));
insert into _kq values ('hàm nội bộ không ai gọi được', not has_function_privilege('authenticated', 'public._loi_viet_noi_dung(uuid, text)', 'execute')
  and not has_function_privilege('authenticated', 'public._bai_can_viet_lai(text)', 'execute'));

select ca, dat from _kq;
rollback;
