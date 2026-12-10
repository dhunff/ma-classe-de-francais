-- 282: chuyển người dùng còn mang ảnh đại diện con vật cũ sang bộ năm con mới
-- (10/12/2026, chủ dự án đồng ý). Đo trước: 1 người 'abeille', 1 người 'grenouille'.
-- Ghép theo màu cho gần ảnh cũ: Ong (vàng) → Vịt, Ếch (xanh lá) → Cáo (nền xanh lá).
-- Bốn khoá cũ còn lại (chouette, panda, lapin, pingouin) đổi luôn cho chắc, hiện 0 người.
update public.profiles
set avatar = case avatar
  when 'abeille'    then 'canard'
  when 'grenouille' then 'renard'
  when 'chouette'   then 'herisson'
  when 'panda'      then 'chien'
  when 'lapin'      then 'chat'
  when 'pingouin'   then 'chien'
end
where avatar in ('abeille', 'grenouille', 'chouette', 'panda', 'lapin', 'pingouin');
