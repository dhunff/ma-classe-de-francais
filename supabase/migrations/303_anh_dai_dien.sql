-- 303 · Kho ảnh đại diện (21/12/2026): ảnh Facebook chép về FRACILE.
--
-- Link ảnh Facebook (platform-lookaside.fbsbx.com, scontent…fbcdn.net) mang chữ
-- ký có hạn: vài tuần sau là 403 và ảnh đại diện vỡ. Edge Function
-- `anh-facebook` tải ảnh bằng service role rồi ghi vào đây, profiles.avatar trỏ
-- tới URL công khai của tệp.
--
-- Công khai đọc (ảnh đại diện vốn hiện cho bạn bè xem). KHÔNG policy ghi: chỉ
-- service role ghi được, nên không ai tải ảnh tuỳ ý lên kho này qua API.
-- Đường dẫn: <user_id>.jpg — xoa-tai-khoan xoá theo đúng tên đó.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('anh-dai-dien', 'anh-dai-dien', true, 2097152,
        array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
  set public = true,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;
