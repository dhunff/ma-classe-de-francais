-- 248 — kiểm 247 (lượt RIÊNG). Không ghi dữ liệu.
do $$
declare hong int := 0; v jsonb;
begin
  if to_regprocedure('public.chi_so_hoc_sinh(uuid)') is null then
    raise exception 'thiếu chi_so_hoc_sinh: chạy 247 trước';
  end if;
  if has_function_privilege('anon', 'public.chi_so_hoc_sinh(uuid)', 'EXECUTE') then
    hong := hong + 1; raise warning 'HỎNG: anon gọi được chi_so_hoc_sinh';
  end if;
  if not has_function_privilege('authenticated', 'public.chi_so_hoc_sinh(uuid)', 'EXECUTE') then
    hong := hong + 1; raise warning 'HỎNG: authenticated không gọi được chi_so_hoc_sinh (giáo viên cần)';
  end if;
  -- Hàm tính bên trong không ai gọi thẳng được: gọi thẳng là bỏ qua is_teacher().
  if has_function_privilege('authenticated', 'public._chi_so_tinh(uuid)', 'EXECUTE')
     or has_function_privilege('anon', 'public._chi_so_tinh(uuid)', 'EXECUTE') then
    hong := hong + 1; raise warning 'HỎNG: _chi_so_tinh gọi thẳng được từ API';
  end if;
  -- Luật « chưa đủ dữ liệu »: dưới ngưỡng thì không có gia_tri.
  v := public._chi_so_o(3, 30, '{"ti_le": 0.5}'::jsonb);
  if v ? 'gia_tri' or v->>'trang_thai' <> 'chua_du_du_lieu' then
    hong := hong + 1; raise warning 'HỎNG: _chi_so_o trả giá trị dưới ngưỡng: %', v;
  end if;
  v := public._chi_so_o(30, 30, '{"ti_le": 0.5}'::jsonb);
  if not v ? 'gia_tri' or (v->>'so_mau')::int <> 30 then
    hong := hong + 1; raise warning 'HỎNG: _chi_so_o không trả giá trị khi đủ mẫu: %', v;
  end if;
  if hong > 0 then raise exception '248: % phép kiểm hỏng', hong; end if;
  raise notice '248: mọi phép kiểm đạt';
end $$;
