-- 254: chấm thẻ Flashcard tự tạo (so_tu) cũng là một ngày học (06/12, Phần D chặng 2, mục 5).
--
-- Đo 06/12 trên production: trigger ngay_hoc có ở on_tap_luot, ngu_phap_cau_sai, lich_on,
-- reviews, bai_hoc_ket_qua, cau_luyen_ket_qua, lo_trinh_ket_qua, thach_dau; KHÔNG có ở so_tu.
-- Nên một ngày chỉ ôn thẻ của mình (ở « Ôn hôm nay » hoặc tab Flashcard) không giữ chuỗi.
--
-- Chỉ tính khi LỊCH ÔN đổi (reps, lapses, due_at): sửa chữ trên thẻ, tạo thẻ, xoá thẻ không
-- phải là học. Học sinh vẫn còn quyền UPDATE trực tiếp trên so_tu (như reviews) tới chặng 4;
-- khi đó tự sửa cột lịch là tự đắp được ngày học, cùng mức với reviews hiện nay.
-- Không ghi dữ liệu cũ: không đắp ngày học cho quá khứ.

drop trigger if exists ngay_hoc on public.so_tu;
create trigger ngay_hoc
  after update of reps, lapses, due_at on public.so_tu
  for each row
  when (old.reps is distinct from new.reps or old.lapses is distinct from new.lapses or old.due_at is distinct from new.due_at)
  execute function public._trg_ngay_hoc();
