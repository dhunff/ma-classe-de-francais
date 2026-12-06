-- Thử dat_muc_tieu_thi bằng claim giả (CLAUDE.md). ROLLBACK cuối khối, không dòng nào đổi.
-- Cột « dung » phải true hết.
begin;
create temp table kt (ca text, ket text, dung boolean) on commit drop;
grant all on kt to authenticated;
select set_config('kt.uid', (select id::text from public.profiles where role = 'eleve' order by created_at limit 1), true);
select set_config('kt.uid2', (select id::text from public.profiles where role = 'eleve' order by created_at offset 1 limit 1), true);
select set_config('kt.truoc2', (select coalesce(ky_thi, '-') || '|' || coalesce(ngay_thi::text, '-') from public.profiles where id = current_setting('kt.uid2')::uuid), true);

set local role authenticated;
select set_config('request.jwt.claims', json_build_object('sub', current_setting('kt.uid'), 'role', 'authenticated',
  'app_metadata', json_build_object('role', 'eleve'))::text, true);

insert into kt select 'ghi hop le', r::text, (r->>'ok')::boolean and r->>'ky_thi' = 'TCF_CA' and r->>'uid' = current_setting('kt.uid')
  from (select public.dat_muc_tieu_thi('TCF_CA', to_char(current_date + 60, 'YYYY-MM-DD')) r) x;
insert into kt select 'ky thi la', r->>'error', r->>'error' = 'ky_thi_invalid'
  from (select public.dat_muc_tieu_thi('DELF_Z9', null) r) x;
insert into kt select 'ngay da qua', r->>'error', r->>'error' = 'ngay_thi_invalid'
  from (select public.dat_muc_tieu_thi(null, to_char(current_date - 10, 'YYYY-MM-DD')) r) x;
insert into kt select 'ngay khong ton tai', r->>'error', r->>'error' = 'ngay_thi_invalid'
  from (select public.dat_muc_tieu_thi(null, '2027-02-31') r) x;
insert into kt select 'xoa ca hai', r::text, (r->>'ok')::boolean and r->>'ky_thi' is null and r->>'ngay_thi' is null
  from (select public.dat_muc_tieu_thi(null, null) r) x;

do $$
declare n int;
begin
  update public.profiles set ky_thi = 'DELF_A1' where id = current_setting('kt.uid2')::uuid;
  get diagnostics n = row_count;
  insert into kt values ('update thang dong nguoi khac', n::text, n = 0);
exception when insufficient_privilege then insert into kt values ('update thang dong nguoi khac', '42501', true); end $$;

reset role;
insert into kt select 'dong nguoi khac khong doi', '', (coalesce(ky_thi, '-') || '|' || coalesce(ngay_thi::text, '-')) = current_setting('kt.truoc2')
  from public.profiles where id = current_setting('kt.uid2')::uuid;
select * from kt;
rollback;
