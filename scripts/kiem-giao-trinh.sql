-- Thử 267 (Giáo trình A1) trên database thật. Mọi thứ trong một khối ROLLBACK, claim giả của hai học sinh THẬT,
-- một giáo viên giả, và vai anon. Chỉ in tên ca + đạt/hỏng, không in id hay dữ liệu học sinh. Chạy SAU khi 267 đã lên:
--   npx supabase db query --remote --yes -f scripts/kiem-giao-trinh.sql
begin;
create temp table _kq (ca text, dat boolean) on commit drop;
grant all on _kq to authenticated, anon;

do $$
declare
  a uuid; b uuid; r jsonb; n int; hs text;
  la_hs text := '{"role":"eleve"}';
begin
  select p.id into a from public.profiles p where p.role = 'eleve'
     and not exists (select 1 from public.giao_trinh_hoc_vien h where h.user_id = p.id) order by p.created_at limit 1;
  select p.id into b from public.profiles p where p.role = 'eleve' and p.id <> a
     and not exists (select 1 from public.giao_trinh_hoc_vien h where h.user_id = p.id) order by p.created_at limit 1;
  insert into _kq values ('có hai học sinh chưa có dòng giáo trình để thử', a is not null and b is not null);
  if a is null or b is null then return; end if;

  -- ── Học sinh A: ghi qua RPC ──
  perform set_config('request.jwt.claims', json_build_object('sub', a, 'role', 'authenticated', 'app_metadata', la_hs::json)::text, true);
  set local role authenticated;
  r := public.gt_dat_doi_tuong('A1', 'TP');
  insert into _kq values ('A chọn TP: RPC trả TP, chưa có điểm bắt đầu', r->>'doi_tuong' = 'TP' and r->>'bat_dau_tu' is null);
  r := public.gt_dat_doi_tuong('A1', 'JR');
  insert into _kq values ('A đổi sang JR: RPC trả JR', r->>'doi_tuong' = 'JR');
  r := public.gt_dat_bat_dau('A1', 'a1-cd3');
  insert into _kq values ('A ghi điểm bắt đầu a1-cd3', r->>'bat_dau_tu' = 'a1-cd3');
  r := public.gt_dat_bat_dau('A1', 'a1-cd5');
  insert into _kq values ('ghi điểm bắt đầu lần hai không đè (vẫn a1-cd3)', r->>'bat_dau_tu' = 'a1-cd3');
  r := public.gt_dat_doi_tuong('A1', 'TP');
  insert into _kq values ('đổi đối tượng giữ điểm bắt đầu', r->>'bat_dau_tu' = 'a1-cd3');
  r := public.gt_danh_dau_doc('A1', 'a1-p0-delf-la-gi');
  insert into _kq values ('A đánh dấu đã đọc: trả đúng mã', r->>'ma_bai' = 'a1-p0-delf-la-gi');
  r := public.gt_danh_dau_doc('A1', 'a1-p0-delf-la-gi');
  insert into _kq values ('đánh dấu lần hai không lỗi, không nhân đôi', r->>'ma_bai' = 'a1-p0-delf-la-gi');
  r := public.gt_luu_tu_danh_gia('A1', 'a1-cd1-tu-danh-gia', '{"saluer":"tot","nom":"chua"}');
  insert into _kq values ('A lưu tự đánh giá', r->'muc'->>'saluer' = 'tot');
  r := public.gt_luu_tu_danh_gia('A1', 'a1-cd1-tu-danh-gia', '{"saluer":"tam"}');
  insert into _kq values ('lưu lại tự đánh giá thì thay', r->'muc'->>'saluer' = 'tam' and r->'muc'->>'nom' is null);
  select count(*) into n from public.giao_trinh_hoc_vien where user_id = a;
  insert into _kq values ('A đọc được dòng của mình', n = 1);
  select count(*) into n from public.giao_trinh_doc where user_id = a;
  insert into _kq values ('A có đúng một dòng đã đọc', n = 1);

  -- Giá trị sai bị từ chối
  begin perform public.gt_danh_dau_doc('A1', 'xx'); insert into _kq values ('mã bài sai → 22023', false);
  exception when invalid_parameter_value then insert into _kq values ('mã bài sai → 22023', true); end;
  begin perform public.gt_danh_dau_doc('A1', 'a2-cd1-abc'); insert into _kq values ('mã bài khác trình độ → 22023', false);
  exception when invalid_parameter_value then insert into _kq values ('mã bài khác trình độ → 22023', true); end;
  begin perform public.gt_dat_bat_dau('A1', 'a1-cd0'); insert into _kq values ('điểm bắt đầu lạ → 22023', false);
  exception when invalid_parameter_value then insert into _kq values ('điểm bắt đầu lạ → 22023', true); end;
  begin perform public.gt_dat_doi_tuong('B1', 'TP'); insert into _kq values ('trình độ B1 → 22023', false);
  exception when invalid_parameter_value then insert into _kq values ('trình độ B1 → 22023', true); end;
  begin perform public.gt_luu_tu_danh_gia('A1', 'a1-cd1-tu-danh-gia', '{"saluer":"rat_tot"}'); insert into _kq values ('mức tự đánh giá lạ → 22023', false);
  exception when invalid_parameter_value then insert into _kq values ('mức tự đánh giá lạ → 22023', true); end;

  -- Ghi thẳng vào bảng bị từ chối
  begin insert into public.giao_trinh_doc (user_id, cap, ma_bai) values (a, 'A1', 'a1-p0-cau-truc'); insert into _kq values ('A insert thẳng giao_trinh_doc → 42501', false);
  exception when insufficient_privilege then insert into _kq values ('A insert thẳng giao_trinh_doc → 42501', true); end;
  begin update public.giao_trinh_hoc_vien set bat_dau_tu = 'khoi' where user_id = a; insert into _kq values ('A update thẳng điểm bắt đầu → 42501', false);
  exception when insufficient_privilege then insert into _kq values ('A update thẳng điểm bắt đầu → 42501', true); end;
  begin delete from public.giao_trinh_doc where user_id = a; insert into _kq values ('A xoá thẳng → 42501', false);
  exception when insufficient_privilege then insert into _kq values ('A xoá thẳng → 42501', true); end;
  reset role;

  -- ── Học sinh B: không thấy dòng của A, chưa chọn bản thì không ghi được điểm bắt đầu ──
  perform set_config('request.jwt.claims', json_build_object('sub', b, 'role', 'authenticated', 'app_metadata', la_hs::json)::text, true);
  set local role authenticated;
  select count(*) into n from public.giao_trinh_hoc_vien where user_id = a;
  insert into _kq values ('B không thấy dòng học viên của A', n = 0);
  select count(*) into n from public.giao_trinh_doc where user_id = a;
  insert into _kq values ('B không thấy bài A đã đọc', n = 0);
  select count(*) into n from public.giao_trinh_tu_danh_gia where user_id = a;
  insert into _kq values ('B không thấy tự đánh giá của A', n = 0);
  begin perform public.gt_dat_bat_dau('A1', 'a1-cd1'); insert into _kq values ('B chưa chọn bản: ghi điểm bắt đầu → P0002', false);
  exception when no_data_found then insert into _kq values ('B chưa chọn bản: ghi điểm bắt đầu → P0002', true); end;
  reset role;

  -- ── Giáo viên (claim giả) đọc được dòng của A ──
  perform set_config('request.jwt.claims', json_build_object('sub', gen_random_uuid(), 'role', 'authenticated', 'app_metadata', json_build_object('role', 'prof'))::text, true);
  set local role authenticated;
  select count(*) into n from public.giao_trinh_hoc_vien where user_id = a;
  insert into _kq values ('giáo viên đọc được dòng học viên của A', n = 1);
  select count(*) into n from public.giao_trinh_doc where user_id = a;
  insert into _kq values ('giáo viên đọc được bài A đã đọc', n = 1);
  reset role;

  -- ── anon ──
  perform set_config('request.jwt.claims', '{"role":"anon"}', true);
  set local role anon;
  begin perform 1 from public.giao_trinh_doc limit 1; insert into _kq values ('anon đọc giao_trinh_doc → 42501', false);
  exception when insufficient_privilege then insert into _kq values ('anon đọc giao_trinh_doc → 42501', true); end;
  begin perform public.gt_danh_dau_doc('A1', 'a1-p0-delf-la-gi'); insert into _kq values ('anon gọi RPC → 42501', false);
  exception when insufficient_privilege then insert into _kq values ('anon gọi RPC → 42501', true); end;
  reset role;
end $$;

select ca, dat from _kq;
rollback;
