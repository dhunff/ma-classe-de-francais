-- 399 (02/01/2027, chủ dự án chọn « Đề 1 free, còn lại VIP »): xuất bản TCF Canada và TCF Pháp, Đề 2 đến Đề 11,
-- chỉ dành cho VIP. Đề 1 giữ miễn phí. Chạy lại an toàn: chỉ đổi đề còn mang chữ [NHÁP]
-- (kể cả đề đã được mở từ màn soạn đề mà chưa đặt VIP).
-- Câu lùi: update public.exams set is_published = false where level in ('TCF','TCF_TP') and title ~ ' · Đề ([2-9]|1[01])$';
do $$
declare n int;
begin
  update public.exams
  set title = replace(title, '[NHÁP] ', ''), chi_vip = true, is_published = true
  where level in ('TCF', 'TCF_TP')
    and title ~ '^\[NHÁP\] TCF (Canada|Pháp) · Đề ([2-9]|1[01])$';
  get diagnostics n = row_count;
  if n not in (0, 20) then raise exception 'Cần đổi 20 đề, tìm thấy % đề. Chưa đổi gì.', n; end if;
end $$;
