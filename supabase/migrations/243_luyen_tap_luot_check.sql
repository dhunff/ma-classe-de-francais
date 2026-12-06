-- 243 — kiểm 242 (lượt RIÊNG, sau khi 242 đã commit). Không ghi dữ liệu.
-- Đối chiếu số lượng theo khuôn 005/007: số mục blob của các blob khớp đúng một tài
-- khoản PHẢI bằng số dòng nguon='blob'. Lệch là dừng, ứng dụng chưa được chuyển.

do $$
declare
  hong int := 0;
  r text;
  muc_blob bigint;
  dong_bang bigint;
  tries_blob bigint;
  tries_bang bigint;
begin
  if to_regclass('public.luyen_tap_luot') is null then
    raise exception 'chưa có bảng luyen_tap_luot: chạy 242 trước';
  end if;

  with acc as (
    select a->>'name' as ten, lower(a->>'email') as email
      from public.kv_store k0, jsonb_array_elements(k0.value::jsonb) a
     where k0.key = 's:mcf-accounts' and jsonb_typeof(k0.value::jsonb) = 'array'
  ), b as (
    select substr(key, 10) as ten, value::jsonb as v from public.kv_store
     where key like 'p:mcf-ph-%' and jsonb_typeof(value::jsonb) = 'object'
  ), khop as (
    select b.ten, b.v, count(distinct u.id) as so
      from b join auth.users u on b.ten in (u.raw_user_meta_data->>'name', u.raw_user_meta_data->>'full_name',
                                            u.email, split_part(u.email, '@', 1))
                               or b.ten = (select p.display_name from public.profiles p where p.id = u.id)
                               or lower(u.email) in (select email from acc where acc.ten = b.ten)
     group by b.ten, b.v
  )
  select count(*), coalesce(sum(greatest(coalesce((m.value->>'tries')::int, 1), 1)), 0)
    into muc_blob, tries_blob
    from khop k, jsonb_each(k.v) m
   where k.so = 1 and jsonb_typeof(m.value) = 'object';

  select count(*), coalesce(sum(so_lan), 0) into dong_bang, tries_bang
    from public.luyen_tap_luot where nguon = 'blob';

  if muc_blob <> dong_bang then
    hong := hong + 1; raise warning 'HỎNG: % mục blob nhưng % dòng nguon=blob', muc_blob, dong_bang;
  end if;
  if tries_blob <> tries_bang then
    hong := hong + 1; raise warning 'HỎNG: tổng tries blob % khác bảng %', tries_blob, tries_bang;
  end if;
  raise notice '243: % mục blob ↔ % dòng, tries % ↔ %', muc_blob, dong_bang, tries_blob, tries_bang;

  foreach r in array array['anon', 'authenticated'] loop
    if has_table_privilege(r, 'public.luyen_tap_luot', 'SELECT')
       or has_table_privilege(r, 'public.luyen_tap_luot', 'INSERT')
       or has_table_privilege(r, 'public.luyen_tap_luot', 'UPDATE')
       or has_table_privilege(r, 'public.luyen_tap_luot', 'DELETE') then
      hong := hong + 1; raise warning 'HỎNG: % còn quyền trên luyen_tap_luot', r;
    end if;
    if has_function_privilege(r, 'public.ghi_luot_luyen_tap()', 'EXECUTE') then
      hong := hong + 1; raise warning 'HỎNG: % gọi được ghi_luot_luyen_tap', r;
    end if;
  end loop;
  if has_function_privilege('anon', 'public.tien_do_luyen_tap(uuid)', 'EXECUTE') then
    hong := hong + 1; raise warning 'HỎNG: anon gọi được tien_do_luyen_tap';
  end if;
  if not has_function_privilege('authenticated', 'public.tien_do_luyen_tap(uuid)', 'EXECUTE') then
    hong := hong + 1; raise warning 'HỎNG: authenticated không gọi được tien_do_luyen_tap';
  end if;
  if not exists (select 1 from pg_trigger where tgname = 'ghi_luot_luyen_tap'
                  and tgrelid = 'public.attempts'::regclass and not tgisinternal) then
    hong := hong + 1; raise warning 'HỎNG: thiếu trigger ghi_luot_luyen_tap trên attempts';
  end if;

  if hong > 0 then raise exception '243: % phép kiểm hỏng', hong; end if;
  raise notice '243: mọi phép kiểm đạt';
end;
$$;
