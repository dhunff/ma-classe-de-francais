-- Đối chiếu dữ liệu chép sang lich_on (252). CHỈ ĐỌC, chỉ số đếm.
select (select count(*) from public.ngu_phap_cau_sai) ngu_phap_cu,
       (select count(*) from public.lich_on where nguon = 'chep_ngu_phap') ngu_phap_chep,
       (select count(*) from public.lich_on where nguon = 'chep_cau_sai') cau_sai_chep,
       (select count(*) from public.lich_on where loai = 'cau') cau_tong,
       (select count(distinct user_id) from public.lich_on) so_hoc_sinh,
       (select count(*) from public.lich_on where loai = 'ngu_phap' and han <= (now() at time zone 'Asia/Ho_Chi_Minh')::date) ngu_phap_den_han,
       (select count(*) from pg_trigger where tgname in ('lich_on_answers','lich_on_on_tap','ngay_hoc') and tgrelid in ('public.answers'::regclass,'public.on_tap_luot'::regclass,'public.lich_on'::regclass)) so_trigger,
       has_table_privilege('authenticated','public.lich_on','INSERT') hs_insert,
       has_table_privilege('authenticated','public.lich_on','UPDATE') hs_update,
       has_function_privilege('authenticated','public._lich_on_ghi(uuid,text,text,text,text,text)','EXECUTE') hs_goi_ghi,
       has_function_privilege('anon','public.cham_muc_on(text,text,text,text)','EXECUTE') anon_cham,
       has_function_privilege('anon','public.muc_on_hom_nay(int)','EXECUTE') anon_ds;
