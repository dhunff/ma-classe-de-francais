-- So tiến độ Luyện tập: blob p:mcf-ph-<tên> ↔ bảng luyen_tap_luot (gộp như tien_do_luyen_tap).
-- CHỈ ĐỌC, chỉ in số đếm (không tên, không email). Dùng bởi scripts/check-tiendo.mjs.
-- best, max, tries phải khớp tuyệt đối; at lệch tối đa 10 phút (blob ghi Date.now() ở trình duyệt,
-- bảng ghi finished_at của máy chủ).
with acc as (
  select a->>'name' as ten, lower(a->>'email') as email
    from public.kv_store k0, jsonb_array_elements(k0.value::jsonb) a
   where k0.key = 's:mcf-accounts' and jsonb_typeof(k0.value::jsonb) = 'array'
), b as (
  select substr(key, 10) as ten, value::jsonb as v from public.kv_store
   where key like 'p:mcf-ph-%' and jsonb_typeof(value::jsonb) = 'object'
), khop as (
  select b.ten, b.v, array_agg(distinct u.id) as ids
    from b join auth.users u on b.ten in (u.raw_user_meta_data->>'name', u.raw_user_meta_data->>'full_name',
                                          u.email, split_part(u.email, '@', 1))
                             or b.ten = (select p.display_name from public.profiles p where p.id = u.id)
                             or lower(u.email) in (select email from acc where acc.ten = b.ten)
   group by b.ten, b.v
), blob_muc as (
  select k.ids[1] as u, m.key as ex, m.value as r
    from khop k, jsonb_each(k.v) m
   where array_length(k.ids, 1) = 1 and jsonb_typeof(m.value) = 'object'
), bang as (
  select user_id as u, exercise_id as ex, max(diem) as best,
         (array_agg(tong order by luc desc, id desc))[1] as tong, sum(so_lan) as tries,
         (extract(epoch from max(luc)) * 1000)::bigint as at_ms
    from public.luyen_tap_luot group by 1, 2
), so as (
  select coalesce(bm.u, bg.u) as u, bm.r, bg.*
    from blob_muc bm full join bang bg on bg.u = bm.u and bg.ex = bm.ex
   where coalesce(bm.u, bg.u) in (select u from blob_muc)
)
select
  (select count(distinct u) from blob_muc)                                         as so_nguoi,
  count(*)                                                                          as so_muc,
  count(*) filter (where r is null)                                                as chi_co_o_bang,
  count(*) filter (where best is null)                                             as chi_co_o_blob,
  count(*) filter (where r is not null and best is not null
                   and (r->>'best')::numeric is distinct from best)                as lech_best,
  count(*) filter (where r is not null and best is not null
                   and (r->>'max')::numeric is distinct from tong)                 as lech_max,
  count(*) filter (where r is not null and best is not null
                   and coalesce((r->>'tries')::int, 1) <> tries)                   as lech_tries,
  count(*) filter (where r is not null and best is not null and (r->>'at') ~ '^[0-9]+$'
                   and abs((r->>'at')::bigint - at_ms) > 600000)                   as lech_at
from so;
