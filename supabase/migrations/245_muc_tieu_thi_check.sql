-- 245 — kiểm 244 (lượt RIÊNG). Không ghi dữ liệu.
do $$
declare hong int := 0;
begin
  if not exists (select 1 from pg_attribute where attrelid = 'public.profiles'::regclass
                  and attname = 'ky_thi' and not attisdropped)
     or not exists (select 1 from pg_attribute where attrelid = 'public.profiles'::regclass
                  and attname = 'ngay_thi' and not attisdropped) then
    raise exception 'thiếu cột ky_thi / ngay_thi: chạy 244 trước';
  end if;
  if not exists (select 1 from pg_constraint where conname = 'profiles_ky_thi_hop_le'
                  and pg_get_constraintdef(oid) like '%TCF_TP%' and pg_get_constraintdef(oid) like '%DALF_C1%') then
    hong := hong + 1; raise warning 'HỎNG: thiếu CHECK profiles_ky_thi_hop_le';
  end if;
  if has_function_privilege('anon', 'public.dat_muc_tieu_thi(text, text)', 'EXECUTE') then
    hong := hong + 1; raise warning 'HỎNG: anon gọi được dat_muc_tieu_thi';
  end if;
  if not has_function_privilege('authenticated', 'public.dat_muc_tieu_thi(text, text)', 'EXECUTE') then
    hong := hong + 1; raise warning 'HỎNG: authenticated không gọi được dat_muc_tieu_thi';
  end if;
  -- Không policy update mới nào trên profiles cho học sinh (chỉ policy cũ của giáo viên).
  if exists (select 1 from pg_policy where polrelid = 'public.profiles'::regclass and polcmd in ('w', '*')
              and pg_get_expr(polqual, polrelid) ilike '%auth.uid()%'
              and pg_get_expr(polqual, polrelid) not ilike '%is_teacher%') then
    hong := hong + 1; raise warning 'HỎNG: có policy update theo auth.uid() trên profiles';
  end if;
  if hong > 0 then raise exception '245: % phép kiểm hỏng', hong; end if;
  raise notice '245: mọi phép kiểm đạt';
end $$;
