-- 256: mục ôn MỚI vào lịch chung cũng là một ngày học (06/12, Phần D chặng 4).
--
-- 252 tạo trigger ngay_hoc trên lich_on chỉ cho UPDATE, vì lúc đó còn chép dữ liệu cũ vào bảng (chép
-- không được tự đắp ngày học). Việc chép đã xong. Từ chặng 4 « Học ngữ pháp » báo câu qua cham_muc_on
-- thay ghi_cau_ngu_phap: câu sai LẦN ĐẦU là một INSERT vào lich_on và không còn ghi ngu_phap_cau_sai
-- (bảng có trigger ngay_hoc). Không vá thì ngày chỉ làm ngữ pháp và sai câu mới không giữ chuỗi.
-- Câu 'cau' vào lịch bằng trigger trên on_tap_luot / answers: các bảng đó đã tính ngày học, ghi trùng
-- vào ngay_hoc thì `on conflict do nothing`.

drop trigger if exists ngay_hoc on public.lich_on;
create trigger ngay_hoc after insert or update on public.lich_on
  for each row execute function public._trg_ngay_hoc();
