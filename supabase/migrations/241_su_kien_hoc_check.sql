-- 241 — kiểm 240 (chạy ở lượt RIÊNG, sau khi 240 đã commit; khuôn 035/036)
-- Không ghi dữ liệu. Chạy lại bao nhiêu lần cũng được.

do $$
declare
  hong int := 0;
  r text;
begin
  if to_regclass('public.su_kien_hoc') is null then
    raise exception 'chưa có bảng su_kien_hoc: chạy 240 trước';
  end if;

  -- Không vai nào của trình duyệt được đọc / ghi thẳng.
  foreach r in array array['anon', 'authenticated'] loop
    if has_table_privilege(r, 'public.su_kien_hoc', 'SELECT')
       or has_table_privilege(r, 'public.su_kien_hoc', 'INSERT')
       or has_table_privilege(r, 'public.su_kien_hoc', 'UPDATE')
       or has_table_privilege(r, 'public.su_kien_hoc', 'DELETE') then
      hong := hong + 1; raise warning 'HỎNG: % còn quyền trên su_kien_hoc', r;
    end if;
    if has_table_privilege(r, 'public.su_kien_hoc_tuan', 'SELECT')
       or has_table_privilege(r, 'public.su_kien_hoc_tuan', 'INSERT') then
      hong := hong + 1; raise warning 'HỎNG: % còn quyền trên su_kien_hoc_tuan', r;
    end if;
    if has_function_privilege(r, 'public.don_su_kien_cu()', 'EXECUTE') then
      hong := hong + 1; raise warning 'HỎNG: % gọi được don_su_kien_cu', r;
    end if;
  end loop;

  if has_function_privilege('anon', 'public.ghi_su_kien(jsonb)', 'EXECUTE') then
    hong := hong + 1; raise warning 'HỎNG: anon gọi được ghi_su_kien';
  end if;
  if not has_function_privilege('authenticated', 'public.ghi_su_kien(jsonb)', 'EXECUTE') then
    hong := hong + 1; raise warning 'HỎNG: authenticated không gọi được ghi_su_kien';
  end if;

  -- RLS bật, không policy nào.
  if not (select relrowsecurity from pg_class where oid = 'public.su_kien_hoc'::regclass) then
    hong := hong + 1; raise warning 'HỎNG: su_kien_hoc chưa bật RLS';
  end if;
  if exists (select 1 from pg_policy where polrelid in ('public.su_kien_hoc'::regclass, 'public.su_kien_hoc_tuan'::regclass)) then
    hong := hong + 1; raise warning 'HỎNG: có policy trên bảng sự kiện (phải không có)';
  end if;

  -- CHECK loại đóng đúng sáu loại.
  if not exists (select 1 from pg_constraint
                  where conname = 'su_kien_hoc_loai_hop_le'
                    and pg_get_constraintdef(oid) like '%xem_loi_giai%'
                    and pg_get_constraintdef(oid) like '%nghe_audio%') then
    hong := hong + 1; raise warning 'HỎNG: thiếu CHECK loại sự kiện';
  end if;

  if not exists (select 1 from cron.job where jobname = 'don-su-kien-cu') then
    hong := hong + 1; raise warning 'HỎNG: chưa có lịch pg_cron don-su-kien-cu';
  end if;

  if hong > 0 then
    raise exception '241: % phép kiểm hỏng (xem cảnh báo phía trên)', hong;
  end if;
  raise notice '241: mọi phép kiểm đạt';
end;
$$;
