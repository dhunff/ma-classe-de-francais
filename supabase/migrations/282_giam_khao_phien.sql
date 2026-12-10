-- 282 (10/12/2026, chủ dự án: « cho AI đóng vai giám khảo đối đáp thật, nhưng phải được train để trở thành
-- giám khảo chấm thi »). Bảng phiên đối đáp với giám khảo AI ở bài Nói Luyện tập.
--
-- Một dòng mỗi phiên: các lượt lời (giám khảo / thí sinh, bản CHÉP LỜI, kèm mốc thời gian từng từ để đo độ
-- trôi chảy), và phiếu chấm khi thí sinh bấm chấm. Bản ghi âm KHÔNG lưu ở đâu cả.
--
-- Học sinh chỉ ĐỌC phiên của mình, giáo viên đọc hết. KHÔNG ai ghi qua API: đường ghi duy nhất là Edge
-- Function giam-khao giữ service_role (không thì học sinh tự chèn một phiếu chấm 25/25).
-- exercise_id không có khoá ngoại (như bao_loi_bai): xoá bài không làm mất lịch sử luyện của học sinh.
create table if not exists public.giam_khao_phien (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references public.profiles(id) on delete cascade,
  exercise_id text not null,
  cap         text not null,
  kieu        text not null check (kieu in ('tro_chuyen', 'nhap_vai', 'tranh_luan')),
  luot        jsonb not null default '[]'::jsonb,
  trang_thai  text not null default 'dang' check (trang_thai in ('dang', 'xong')),
  ket_qua     jsonb,
  created_at  timestamptz not null default now(),
  cap_nhat    timestamptz not null default now()
);
create index if not exists giam_khao_phien_user_idx on public.giam_khao_phien (user_id, created_at desc);
alter table public.giam_khao_phien enable row level security;
drop policy if exists giam_khao_phien_doc on public.giam_khao_phien;
create policy giam_khao_phien_doc on public.giam_khao_phien for select to authenticated
  using (user_id = (select auth.uid()) or public.is_teacher());
revoke all on public.giam_khao_phien from anon;
revoke insert, update, delete, truncate on public.giam_khao_phien from authenticated;
