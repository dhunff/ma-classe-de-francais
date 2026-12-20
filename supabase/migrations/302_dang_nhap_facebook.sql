-- 302 · Đăng nhập Facebook (21/12/2026).
--
-- Facebook cho đăng ký bằng SỐ ĐIỆN THOẠI, nên Supabase có thể tạo auth.users
-- với email = NULL. profiles.email đang NOT NULL (003) và handle_new_user chép
-- thẳng new.email sang, nên lần đăng nhập Facebook đầu tiên của những người đó
-- hỏng ở trigger: GoTrue báo « Database error saving new user », người dùng
-- quay về trang với một lỗi khó hiểu và không có tài khoản nào được tạo.
--
-- Không bịa email giả: email ở profiles dùng để đối chiếu danh bạ lớp và gửi
-- mail nhắc học, một địa chỉ bịa sẽ nhận thư thật. NULL nói đúng sự thật.
-- Tên lùi về « Bạn FRACILE » khi không có cả tên lẫn email (thực tế Facebook
-- luôn gửi name, đây chỉ là chốt cuối).

alter table public.profiles alter column email drop not null;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  anh text := coalesce(
    nullif(trim(new.raw_user_meta_data ->> 'avatar_url'), ''),
    nullif(trim(new.raw_user_meta_data ->> 'picture'), ''));
begin
  if anh is not null
     and not (anh like 'https://%' and length(anh) between 13 and 308 and anh !~ '\s') then
    anh := null;
  end if;

  insert into public.profiles (id, email, name, role, avatar)
  values (
    new.id,
    new.email,
    coalesce(
      nullif(trim(new.raw_user_meta_data ->> 'name'), ''),
      nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''),
      nullif(split_part(new.email, '@', 1), ''),
      'Bạn FRACILE'
    ),
    coalesce(new.raw_app_meta_data ->> 'role', 'eleve'),
    anh
  )
  on conflict (id) do nothing;
  return new;
end;
$$;
