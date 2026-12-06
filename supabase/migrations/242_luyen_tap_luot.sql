-- 242 — Tiến độ Luyện tập rời blob (Phần A bước 4, quyết định Q6). Khuôn 005 + 007.
--
-- ══ VÌ SAO ══
--
-- Tiến độ Luyện tập (điểm cao nhất, số lần, lần cuối của từng bài) nằm ở blob
-- `p:mcf-ph-<TÊN>` trong kv_store. Ba vấn đề, đo 06/12:
--   · Gắn theo TÊN HIỂN THỊ, không theo tài khoản: đổi tên là mất tiến độ; 9/34 blob
--     không còn khớp tài khoản nào.
--   · Policy kv_auth_read / kv_student_update (002) cho MỌI người đã đăng nhập đọc
--     và ghi mọi khoá `p:` → học sinh sửa được tiến độ, hạng, chứng nhận của
--     chính mình và của người khác.
--   · Không có lịch sử từng lượt, không truy vấn được.
--
-- ══ CÁCH LÀM ══
--
--  · Bảng luyen_tap_luot: mỗi dòng một lượt nộp (nguon 'attempt', so_lan 1), cộng
--    MỘT dòng tổng hợp cho mỗi mục blob cũ (nguon 'blob', so_lan = tries của blob).
--    Không chép attempts cũ vào: các lượt đó đã nằm trong tries của blob, chép nữa
--    là đếm hai lần.
--  · Từ nay ghi bằng TRIGGER trên attempts (grade đã ghi attempts bằng service
--    role, học sinh không ghi được bảng đó) → học sinh không tự sửa được điểm.
--  · Bài nói (meta.ghiAm): điểm bài = gopDiemNoi(điểm máy chấm, điểm từng câu nói),
--    y như client (tienTrinhLuyenTap.js). Điểm câu nói đọc từ po_ai_nhan_xet do
--    Edge Function nhan-xet-noi ghi (học sinh không ghi được), bản MỚI NHẤT mỗi
--    câu, ghi sau lượt nộp trước của bài này và trước lúc nộp lượt này.
--  · Đọc: RPC tien_do_luyen_tap(p_user) trả đúng hình dạng blob
--    { exId: { best, max, tries, at } } để hạng, chứng nhận, khoá thứ tự chạy y hệt.
--  · GIỮ blob làm sao lưu. Ứng dụng chỉ chuyển sang đọc bảng sau khi 243 + bộ so
--    hai nguồn khớp.
--
-- Đối chiếu tên blob → tài khoản: raw_user_meta_data name / full_name, email, phần
-- trước @ của email, profiles.display_name, và danh sách s:mcf-accounts (tên → email),
-- đúng các nguồn resolveRole() dùng để đặt tên phiên. Chỉ chép blob khớp ĐÚNG MỘT
-- tài khoản; blob không khớp ở lại kv_store, không mất gì.

create table if not exists public.luyen_tap_luot (
  id          bigserial primary key,
  user_id     uuid not null references auth.users(id) on delete cascade,
  exercise_id text not null,
  diem        numeric not null check (diem >= 0),
  tong        numeric null check (tong is null or tong >= 0),
  so_lan      int not null default 1 check (so_lan >= 1),
  luc         timestamptz not null default now(),
  nguon       text not null check (nguon in ('blob', 'attempt')),
  attempt_id  uuid null unique references public.attempts(id) on delete set null,
  ghi_luc     timestamptz not null default now()
);
create index if not exists luyen_tap_luot_user_bai on public.luyen_tap_luot (user_id, exercise_id);

alter table public.luyen_tap_luot enable row level security;
revoke all on public.luyen_tap_luot from public, anon, authenticated;
revoke all on sequence public.luyen_tap_luot_id_seq from public, anon, authenticated;
-- Không policy nào: đọc qua RPC bên dưới, ghi qua trigger.

-- ── Ghi khi nộp lượt luyện tập ──
create or replace function public.ghi_luot_luyen_tap()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  diem numeric := greatest(coalesce(new.score, 0), 0);
  tong numeric := new.max;
  la_noi boolean;
  moc_truoc timestamptz;
  so_cau int; cong int;
begin
  if new.mode is distinct from 'practice' or new.finished_at is null
     or new.user_id is null or new.exercise_id is null then
    return new;
  end if;
  if tg_op = 'UPDATE' and old.finished_at is not null then
    return new;
  end if;

  select coalesce((e.meta->>'ghiAm')::boolean, false) into la_noi
    from public.exercises e where e.id = new.exercise_id;

  if la_noi then
    select max(a.finished_at) into moc_truoc from public.attempts a
     where a.user_id = new.user_id and a.exercise_id = new.exercise_id
       and a.finished_at is not null and a.finished_at < new.finished_at and a.id <> new.id;
    -- Tệp: <uid>/khong-de/<exId>__c<qId>-<mốc>.<đuôi>; mỗi câu lấy bản nhận xét mới nhất.
    select count(*), coalesce(sum(d), 0) into so_cau, cong from (
      select distinct on (substring(n.duong_dan from '__c(.+)-[0-9]+\.[a-z0-9]+$'))
             (n.ket_qua->>'diem')::int as d
        from public.po_ai_nhan_xet n
       where n.user_id = new.user_id
         and n.duong_dan like new.user_id::text || '/khong-de/' || new.exercise_id || '\_\_c%'
         and n.created_at <= new.finished_at
         and n.created_at > coalesce(moc_truoc, '-infinity'::timestamptz)
         and (n.ket_qua->>'diem') ~ '^[0-9]+$'
       order by substring(n.duong_dan from '__c(.+)-[0-9]+\.[a-z0-9]+$'), n.created_at desc
    ) x where d between 0 and 10;
    if so_cau > 0 then
      diem := diem * 10 + cong;
      tong := (coalesce(tong, 0) + so_cau) * 10;
    end if;
  end if;

  insert into public.luyen_tap_luot (user_id, exercise_id, diem, tong, so_lan, luc, nguon, attempt_id)
  values (new.user_id, new.exercise_id, diem, tong, 1, new.finished_at, 'attempt', new.id)
  on conflict (attempt_id) do nothing;
  return new;
end $$;

revoke all on function public.ghi_luot_luyen_tap() from public, anon, authenticated;

drop trigger if exists ghi_luot_luyen_tap on public.attempts;
create trigger ghi_luot_luyen_tap
  after insert or update of finished_at on public.attempts
  for each row execute function public.ghi_luot_luyen_tap();

-- ── Đọc: đúng hình dạng blob ──
-- best = điểm cao nhất (tuyệt đối, như Math.max của saveHist), max = tổng điểm của
-- lượt MỚI NHẤT, tries = tổng số lần, at = mili-giây của lượt mới nhất.
create or replace function public.tien_do_luyen_tap(p_user uuid default null)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  ai uuid := (select auth.uid());
  ai_xem uuid := coalesce(p_user, ai);
begin
  if ai is null then
    raise exception 'chưa đăng nhập' using errcode = '42501';
  end if;
  if ai_xem <> ai and not public.is_teacher() then
    raise exception 'chỉ giáo viên xem được tiến độ người khác' using errcode = '42501';
  end if;
  return coalesce((
    select jsonb_object_agg(exercise_id, jsonb_build_object(
             'best', best, 'max', tong_moi, 'tries', tries, 'at', at_ms))
      from (
        select exercise_id,
               max(diem) as best,
               (array_agg(tong order by luc desc, id desc))[1] as tong_moi,
               sum(so_lan)::int as tries,
               (extract(epoch from max(luc)) * 1000)::bigint as at_ms
          from public.luyen_tap_luot
         where user_id = ai_xem
         group by exercise_id
      ) t
  ), '{}'::jsonb);
end $$;

revoke all on function public.tien_do_luyen_tap(uuid) from public, anon, authenticated;
grant execute on function public.tien_do_luyen_tap(uuid) to authenticated;

-- ── Chép blob → bảng (một lần; chạy lại không nhân đôi nhờ điều kiện not exists) ──
with acc as (
  select a->>'name' as ten, lower(a->>'email') as email
    from public.kv_store k0, jsonb_array_elements(k0.value::jsonb) a
   where k0.key = 's:mcf-accounts' and jsonb_typeof(k0.value::jsonb) = 'array'
), b as (
  select substr(key, 10) as ten, value::jsonb as v
    from public.kv_store
   where key like 'p:mcf-ph-%' and jsonb_typeof(value::jsonb) = 'object'
), khop as (
  select b.ten, b.v, array_agg(distinct u.id) as ids
    from b
    join auth.users u on b.ten in (u.raw_user_meta_data->>'name', u.raw_user_meta_data->>'full_name',
                                   u.email, split_part(u.email, '@', 1))
                      or b.ten = (select p.display_name from public.profiles p where p.id = u.id)
                      or lower(u.email) in (select email from acc where acc.ten = b.ten)
   group by b.ten, b.v
)
insert into public.luyen_tap_luot (user_id, exercise_id, diem, tong, so_lan, luc, nguon)
select k.ids[1], m.key,
       greatest(coalesce((m.value->>'best')::numeric, 0), 0),
       (m.value->>'max')::numeric,
       greatest(coalesce((m.value->>'tries')::int, 1), 1),
       case when (m.value->>'at') ~ '^[0-9]+$' then to_timestamp((m.value->>'at')::bigint / 1000.0) else now() end,
       'blob'
  from khop k, jsonb_each(k.v) m
 where array_length(k.ids, 1) = 1
   and jsonb_typeof(m.value) = 'object'
   and not exists (select 1 from public.luyen_tap_luot l where l.nguon = 'blob' and l.user_id = k.ids[1]);
