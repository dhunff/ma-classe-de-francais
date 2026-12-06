-- Đối chiếu _sm2_buoc (252) với onLai (src/shared/sm2.js) trên database thật. CHỈ ĐỌC.
-- Chạy qua: node scripts/kiem-sm2-may-chu.mjs  (gọi db query --remote --read-only rồi so từng ca).
select e::float8 as ease, r as reps, k as khoang, q,
       public._sm2_buoc(e::float8, r, 2, k, q, date '2026-12-06') as kq
  from unnest(array[1.3, 1.36, 1.7, 2.18, 2.5, 2.6, 3.0]) e,
       unnest(array[0, 1, 2, 3, 7]) r,
       unnest(array[1, 2, 6, 15, 40, 200, 365]) k,
       unnest(array[1, 3, 4, 5]) q
union all
-- L6: ngày thi còn 10 ngày thì quãng không quá 10.
select 2.5, 5, 40, 5, public._sm2_buoc(2.5, 5, 0, 40, 5, date '2026-12-06', date '2026-12-16');
