-- 257: đóng đường tự đặt lịch ôn ở trình duyệt (06/12, Phần D chặng 4). Đưa vào migrations 07/12 sau khi chủ dự án xác nhận ôn thẻ thật lưu được; trước đó CHẠY SAU khi bản app gọi
-- cham_muc_on đã deploy và một lần ôn thẻ thật đã lưu được (CLAUDE.md: migration đóng đường cũ thì để
-- ngoài thư mục migrations tới khi đường mới đã mở). Chuyển file này vào supabase/migrations rồi db push.
--
-- Đo 06/12 trên production: authenticated còn UPDATE được due_at, interval_days, ease, reps, lapses của
-- reviews và so_tu, và gọi được cham_the (091, nhận p_due_at, p_interval_days do trình duyệt tự tính).
-- Tức học sinh tự đặt được lịch của mình, và vì trigger ngay_hoc chạy khi UPDATE các bảng đó, tự đắp
-- được cả ngày học. Từ chặng 4 trình duyệt chỉ đi qua cham_muc_on (security definer, tính SM-2 ở máy chủ).
--
-- KHÔNG xoá hàm nào (cham_the, ghi_lan_on, ghi_cau_ngu_phap còn nguyên, chỉ thu quyền gọi của hai hàm
-- tự đặt lịch). ghi_cau_ngu_phap tự tính lịch ở máy chủ nên giữ quyền: tab mở từ trước vẫn ghi được.
-- Tab chạy bản JS cũ sẽ báo « Không lưu được lần ôn này » (lỗi hiện rõ, không im lặng): Ctrl+F5 là hết.

-- reviews: client không còn UPDATE thẳng chỗ nào (hoc_bo, cham_muc_on đều security definer).
revoke update on public.reviews from authenticated;

-- so_tu: chỉ còn sửa chữ trên thẻ (soTu.js › suaTu). REVOKE mức bảng rồi cấp lại từng cột
-- (bài học 063/065: revoke cột không gỡ được quyền mức bảng).
revoke update on public.so_tu from authenticated;
grant update (tu, nghia, ghi_chu, ten_bai) on public.so_tu to authenticated;

revoke execute on function public.cham_the(uuid, date, int, real, int, int) from public, anon, authenticated;
revoke execute on function public.ghi_lan_on(uuid, date, int, real, int, int) from public, anon, authenticated;

notify pgrst, 'reload schema';
