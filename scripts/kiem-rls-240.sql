-- Thử quyền của su_kien_hoc / ghi_su_kien bằng claim giả (CLAUDE.md). Kết thúc bằng ROLLBACK:
-- không dòng nào ở lại. In ra bảng kết quả, mỗi ca một dòng, cột « dung » phải là true hết.
begin;
create temp table kt (ca text, ket text, dung boolean) on commit drop;
grant all on kt to authenticated;
select set_config('kt.uid', (select id::text from public.profiles where role = 'eleve' order by created_at limit 1), true);
select set_config('kt.uid2', (select id::text from public.profiles where role = 'eleve' order by created_at offset 1 limit 1), true);

set local role authenticated;
select set_config('request.jwt.claims', json_build_object('sub', current_setting('kt.uid'), 'role', 'authenticated',
  'app_metadata', json_build_object('role', 'eleve'))::text, true);

-- 1. Gọi RPC: 2 sự kiện hợp lệ, 1 loại lạ, 1 lúc ngoài khoảng ±1 ngày → ghi 2, bỏ 2, đúng uid.
insert into kt
select 'rpc ghi 2 bo 2', bn::text,
       (bn->>'ghi') = '2' and (bn->>'bo') = '2' and (bn->>'uid') = current_setting('kt.uid')
  from (select public.ghi_su_kien(jsonb_build_array(
          jsonb_build_object('loai', 'mo_bai', 'exercise_id', 'kt-ex'),
          jsonb_build_object('loai', 'nghe_audio', 'du_lieu', jsonb_build_object('lan', 2)),
          jsonb_build_object('loai', 'hack'),
          jsonb_build_object('loai', 'nop_bai', 'luc', '2020-01-01T00:00:00Z'))) as bn) x;

do $$ begin
  perform 1 from public.su_kien_hoc limit 1;
  insert into kt values ('select thang', 'doc duoc', false);
exception when insufficient_privilege then insert into kt values ('select thang', '42501', true); end $$;

do $$ begin
  insert into public.su_kien_hoc (user_id, loai) values (current_setting('kt.uid')::uuid, 'mo_bai');
  insert into kt values ('insert thang', 'ghi duoc', false);
exception when insufficient_privilege then insert into kt values ('insert thang', '42501', true); end $$;

do $$ begin
  perform public.ghi_su_kien((select jsonb_agg(jsonb_build_object('loai', 'mo_bai')) from generate_series(1, 51)));
  insert into kt values ('51 su kien', 'nhan', false);
exception when others then insert into kt values ('51 su kien', sqlstate, sqlstate = '22023'); end $$;

do $$ begin
  perform public.don_su_kien_cu();
  insert into kt values ('goi don_su_kien_cu', 'goi duoc', false);
exception when insufficient_privilege then insert into kt values ('goi don_su_kien_cu', '42501', true); end $$;

reset role;
-- now() cố định trong một transaction: ghi_luc = now() là đúng các dòng vừa ghi trong khối này.
insert into kt select 'dong vua ghi cua hoc sinh 1', count(*)::text, count(*) = 2
  from public.su_kien_hoc where user_id = current_setting('kt.uid')::uuid and ghi_luc = now();
insert into kt select 'dong vua ghi cua nguoi khac', count(*)::text, count(*) = 0
  from public.su_kien_hoc where user_id <> current_setting('kt.uid')::uuid and ghi_luc = now();
select * from kt;
rollback;
