-- 368: Giáo trình A2 (điểm C7, chủ dự án duyệt « Áp dụng cả ba » 31/12/2026): Nói phần 2 bốc hai đề, chọn một ở Kiểm tra giữa
-- chặng 2, 3 và Bài đo Nói, giống Chặng 1 (365). Đề, câu mẫu, mã bài, mã câu giữ nguyên. Lời dẫn đã bị sửa tay thì bỏ qua.
-- Nguồn: scripts/nhap/gtA2/kt1.mjs (NOI_2).
begin;
update public.exercises
set consigne = '<p>Partie 1 : répondez aux questions sur vous. Partie 2 : tirez deux sujets, choisissez-en un et parlez seul pendant deux minutes environ. Partie 3 : jouez la scène avec l''examinateur.</p>',
    meta = jsonb_set(meta, '{bocThe}', '{"tien":"Partie 2.","so":2,"chon":1}'::jsonb)
where id in ('gta2kt2noitp', 'gta2kt2noijr', 'gta2kt3noitp', 'gta2kt3noijr', 'gta2kbnoidotp', 'gta2kbnoidojr')
  and consigne = '<p>Partie 1 : répondez aux questions sur vous. Partie 2 : parlez seul pendant deux minutes environ. Partie 3 : jouez la scène avec l''examinateur.</p>';
commit;
