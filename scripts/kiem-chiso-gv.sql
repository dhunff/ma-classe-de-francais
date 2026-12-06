-- Kiểm chi_so_hoc_sinh trên dữ liệu thật, đi qua CỬA THẬT bằng claim giả (CLAUDE.md).
-- Chạy: npx supabase db query --remote --yes -f scripts/kiem-chiso-gv.sql   (cần chủ dự án đồng ý)
-- ROLLBACK cuối khối: không ghi gì. Chỉ in SỐ ĐẾM theo từng chỉ số, không in tên hay số liệu ai.
-- (kiem-chiso.sql gọi thẳng _chi_so_tinh nên không chạy được bằng --read-only: vai chỉ-đọc
--  không có quyền execute, đúng như 247 thu.)
-- Phải ra: ca 'hoc sinh goi' dung = true; ba cột loi_* bằng 0 hết.
begin;
create temp table ds (id uuid) on commit drop;
insert into ds select id from public.profiles where role = 'eleve';
create temp table kq (id uuid, j jsonb) on commit drop;
create temp table kt (ca text, dung boolean) on commit drop;
grant all on ds, kq, kt to authenticated;
select set_config('kt.gv', (select id::text from public.profiles where role = 'prof' order by created_at limit 1), true);
select set_config('kt.hs', (select id::text from ds limit 1), true);

set local role authenticated;
-- Học sinh gọi: phải 42501.
select set_config('request.jwt.claims', json_build_object('sub', current_setting('kt.hs'), 'role', 'authenticated',
  'app_metadata', json_build_object('role', 'eleve'))::text, true);
do $$ begin
  perform public.chi_so_hoc_sinh(current_setting('kt.hs')::uuid);
  insert into kt values ('hoc sinh goi', false);
exception when insufficient_privilege then insert into kt values ('hoc sinh goi', true); end $$;
-- Học sinh gọi thẳng hàm tính: phải 42501.
do $$ begin
  perform public._chi_so_tinh(current_setting('kt.hs')::uuid);
  insert into kt values ('goi thang _chi_so_tinh', false);
exception when insufficient_privilege then insert into kt values ('goi thang _chi_so_tinh', true); end $$;

-- Giáo viên gọi cho mọi học sinh.
select set_config('request.jwt.claims', json_build_object('sub', current_setting('kt.gv'), 'role', 'authenticated',
  'app_metadata', json_build_object('role', 'prof'))::text, true);
insert into kq select id, public.chi_so_hoc_sinh(id) from ds;
insert into kt select 'gv khong tim thay uuid la', (public.chi_so_hoc_sinh('00000000-0000-0000-0000-000000000000') ->> 'error') = 'khong_tim_thay';

reset role;
select ca as key, null::bigint as du, null::bigint as chua_du, null::bigint as loi_lo_so, null::bigint as loi_nguong,
       null::bigint as loi_ti_le, dung from kt
union all
select key,
  count(*) filter (where value->>'trang_thai' = 'du'),
  count(*) filter (where value->>'trang_thai' = 'chua_du_du_lieu'),
  count(*) filter (where value->>'trang_thai' = 'chua_du_du_lieu' and value ? 'gia_tri'),
  count(*) filter (where value->>'trang_thai' = 'du' and (value->>'so_mau')::int < (value->>'nguong')::int),
  count(*) filter (where jsonb_typeof(value #> '{gia_tri,ti_le}') = 'number'
                     and (value #>> '{gia_tri,ti_le}')::numeric not between 0 and 1),
  null
from (
  select e.key, e.value from kq, jsonb_each(kq.j) e where e.key in ('h1', 'h4', 'n1', 'n2', 'n3')
  union all select 'h3.' || e.key, e.value from kq, jsonb_each(kq.j->'h3') e
  union all select 't6.' || e.key, e.value from kq, jsonb_each(kq.j->'t6') e
  union all select 'ok=' || (kq.j->>'ok'), '{}'::jsonb from kq) o
group by key order by key;
rollback;
