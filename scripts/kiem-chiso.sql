-- Kiểm chi_so_hoc_sinh trên dữ liệu thật (CHỈ ĐỌC: _chi_so_tinh là hàm stable, không ghi).
-- Chạy: npx supabase db query --remote --read-only -f scripts/kiem-chiso.sql
-- Chỉ in SỐ ĐẾM theo từng chỉ số, không in tên, id hay số liệu của học sinh nào.
-- Ba cột loi_* phải bằng 0 hết.
with k as (
  select p.id, public._chi_so_tinh(p.id) as j from public.profiles p where p.role = 'eleve'),
o as (
  select k.id, e.key, e.value from k, jsonb_each(k.j) e where e.key in ('h1', 'h4', 'n1', 'n2', 'n3')
  union all select k.id, 'h3.' || e.key, e.value from k, jsonb_each(k.j->'h3') e
  union all select k.id, 't6.' || e.key, e.value from k, jsonb_each(k.j->'t6') e)
select key,
  count(*) filter (where value->>'trang_thai' = 'du') as du,
  count(*) filter (where value->>'trang_thai' = 'chua_du_du_lieu') as chua_du,
  count(*) filter (where value->>'trang_thai' = 'chua_du_du_lieu' and value ? 'gia_tri') as loi_lo_so,
  count(*) filter (where value->>'trang_thai' = 'du' and (value->>'so_mau')::int < (value->>'nguong')::int) as loi_nguong,
  count(*) filter (where jsonb_typeof(value #> '{gia_tri,ti_le}') = 'number'
                     and (value #>> '{gia_tri,ti_le}')::numeric not between 0 and 1) as loi_ti_le
from o group by key order by key;
