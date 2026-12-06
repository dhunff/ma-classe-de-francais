-- Thử 255 (du_lieu_do_kho, cau_kiem_con_nho) bằng claim giả của một học sinh THẬT có lượt Luyện tập.
-- Hai hàm chỉ đọc; khối vẫn ROLLBACK. Chỉ in tên ca + đạt/hỏng, không in id, tên hay nội dung câu.
-- Chạy: npx supabase db query --remote --yes -f scripts/kiem-do-kho.sql
begin;
create temp table _kq (ca text, dat boolean) on commit drop;
grant all on _kq to authenticated;

do $$
declare
  v_uid uuid; v_claim text; v_r jsonb; v_k jsonb; v_so_cua_toi int;
begin
  select a.user_id into v_uid from public.attempts a join public.profiles p on p.id = a.user_id
   where a.mode = 'practice' and a.finished_at is not null and a.max > 0
   group by a.user_id order by count(*) desc limit 1;
  if v_uid is null then insert into _kq values ('có học sinh để thử', false); return; end if;
  v_claim := json_build_object('sub', v_uid, 'role', 'authenticated', 'app_metadata', json_build_object('role', 'eleve'))::text;
  select count(*) into v_so_cua_toi from public.attempts
   where user_id = v_uid and mode = 'practice' and finished_at is not null and max > 0;

  perform set_config('request.jwt.claims', v_claim, true);
  set local role authenticated;

  v_r := public.du_lieu_do_kho();
  insert into _kq values ('du_lieu_do_kho ok', (v_r->>'ok')::boolean);
  insert into _kq values ('có lượt của chính mình', jsonb_array_length(v_r->'luot') > 0);
  insert into _kq values ('không quá 60 lượt, không quá số lượt thật', jsonb_array_length(v_r->'luot') <= least(60, v_so_cua_toi));
  insert into _kq values ('tỉ lệ trong [0, 1]', not exists (
    select 1 from jsonb_array_elements(v_r->'luot') e where (e->>'tl')::numeric < 0 or (e->>'tl')::numeric > 1));
  insert into _kq values ('do_kho là object', jsonb_typeof(v_r->'do_kho') = 'object');

  v_k := public.cau_kiem_con_nho(30);
  insert into _kq values ('cau_kiem_con_nho ok', (v_k->>'ok')::boolean);
  insert into _kq values ('câu kiểm không lộ đáp án', v_k::text !~ '"(answer_key|explanation|evidence|model|accepted)"');
  insert into _kq values ('câu kiểm không trùng lịch ôn', not exists (
    select 1 from jsonb_array_elements(v_k->'muc') e join public.lich_on l
      on l.user_id = v_uid and l.loai = 'cau' and l.ma = e->>'ma'));
  insert into _kq values ('câu kiểm chỉ qcm/fill/conj', not exists (
    select 1 from jsonb_array_elements(v_k->'muc') e where e->>'type' not in ('qcm', 'fill', 'conj')));

  reset role;
end $$;

insert into _kq values ('anon không gọi được du_lieu_do_kho', not has_function_privilege('anon', 'public.du_lieu_do_kho()', 'execute'));
insert into _kq values ('anon không gọi được cau_kiem_con_nho', not has_function_privilege('anon', 'public.cau_kiem_con_nho(int)', 'execute'));
insert into _kq values ('authenticated gọi được cả hai', has_function_privilege('authenticated', 'public.du_lieu_do_kho()', 'execute')
  and has_function_privilege('authenticated', 'public.cau_kiem_con_nho(int)', 'execute'));

select ca, dat from _kq;
rollback;
