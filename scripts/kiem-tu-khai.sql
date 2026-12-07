-- Thử 263 (tu_khai_trinh_do) trên database thật. Mọi thứ trong một khối ROLLBACK, claim giả của học sinh THẬT
-- (một hồ sơ chưa khai trình độ, một hồ sơ đã khai). Chỉ in tên ca + đạt/hỏng. Chạy SAU khi 263 đã lên:
--   npx supabase db query --remote --yes -f scripts/kiem-tu-khai.sql
begin;
create temp table _kq (ca text, dat boolean) on commit drop;
grant all on _kq to authenticated, anon;

do $$
declare
  v_trong uuid; v_trong2 uuid; v_co uuid; v_cu text; v_r text; v_lv text; hs text;
begin
  select p.id into v_trong from public.profiles p
   where p.role = 'eleve' and nullif(btrim(coalesce(p.level, '')), '') is null order by p.created_at limit 1;
  select p.id into v_trong2 from public.profiles p
   where p.role = 'eleve' and nullif(btrim(coalesce(p.level, '')), '') is null and p.id <> v_trong order by p.created_at limit 1;
  select p.id, p.level into v_co, v_cu from public.profiles p
   where p.role = 'eleve' and nullif(btrim(coalesce(p.level, '')), '') is not null order by p.created_at limit 1;
  insert into _kq values ('có hai hồ sơ trống + một hồ sơ đã khai để thử', v_trong is not null and v_trong2 is not null and v_co is not null);
  if v_trong is null or v_trong2 is null or v_co is null then return; end if;

  -- Hồ sơ trống: khai B1 → ghi; gọi lại với A2 → giữ B1
  hs := json_build_object('sub', v_trong, 'role', 'authenticated', 'app_metadata', json_build_object('role', 'eleve'))::text;
  perform set_config('request.jwt.claims', hs, true);
  set local role authenticated;
  v_r := public.tu_khai_trinh_do('B1');
  insert into _kq values ('hồ sơ trống: trả về B1', v_r = 'B1');
  v_r := public.tu_khai_trinh_do('A2');
  insert into _kq values ('gọi lần hai: trả về trình độ đã có (B1), không đè', v_r = 'B1');
  reset role;
  select level into v_lv from public.profiles where id = v_trong;
  insert into _kq values ('hồ sơ trống: profiles.level = B1 sau hai lần gọi', v_lv = 'B1');
  insert into _kq values ('không đụng hồ sơ trống khác', (select nullif(btrim(coalesce(level, '')), '') is null from public.profiles where id = v_trong2));

  -- Giá trị không hợp lệ: không ghi
  hs := json_build_object('sub', v_trong2, 'role', 'authenticated', 'app_metadata', json_build_object('role', 'eleve'))::text;
  perform set_config('request.jwt.claims', hs, true);
  set local role authenticated;
  v_r := public.tu_khai_trinh_do('Z9');
  insert into _kq values ('trình độ lạ (Z9): trả null', v_r is null);
  v_r := public.tu_khai_trinh_do(null);
  insert into _kq values ('trình độ null: trả null', v_r is null);
  reset role;
  insert into _kq values ('trình độ lạ: hồ sơ vẫn trống', (select nullif(btrim(coalesce(level, '')), '') is null from public.profiles where id = v_trong2));

  -- Hồ sơ đã khai: không đè
  hs := json_build_object('sub', v_co, 'role', 'authenticated', 'app_metadata', json_build_object('role', 'eleve'))::text;
  perform set_config('request.jwt.claims', hs, true);
  set local role authenticated;
  v_r := public.tu_khai_trinh_do(case when v_cu = 'C2' then 'A1' else 'C2' end);
  insert into _kq values ('hồ sơ đã khai: trả về trình độ cũ', v_r = v_cu);
  reset role;
  insert into _kq values ('hồ sơ đã khai: level không đổi', (select level from public.profiles where id = v_co) = v_cu);

  -- Không đăng nhập: auth.uid() rỗng → null; và vai anon không có quyền gọi
  perform set_config('request.jwt.claims', '{"role":"anon"}', true);
  set local role anon;
  begin
    perform public.tu_khai_trinh_do('B1');
    insert into _kq values ('anon gọi → 42501', false);
  exception when insufficient_privilege then insert into _kq values ('anon gọi → 42501', true);
  end;
  reset role;
end $$;

select ca, dat from _kq;
rollback;
