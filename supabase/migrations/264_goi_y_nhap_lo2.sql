-- 264 · Bản NHÁP gợi ý lo2 (sinh bởi scripts/goi-y/sinh-sql.mjs từ nhap-lo2.json). Đừng sửa tay.
-- Lô 2 (08/12/2026): câu qmuof28wy013 bị bỏ ở lô 1 vì đáp án lưu sai; 263 đã sửa đáp án thành « à ». Đáp án một ký tự nên máy KHÔNG kiểm được lộ đáp án (buocLoDapAn chỉ xét đáp án từ 2 ký tự): các bước dưới đây đã đọc tay, không bước nào viết ra giới từ đúng. dapAn chỉ để máy kiểm, KHÔNG nạp vào bảng.
-- Trạng thái 'nhap': học sinh không thấy tới khi giáo viên duyệt ở /professeur/goi-y.
-- Chỉ nạp câu còn tồn tại; không đè gợi ý đã có.
insert into public.goi_y_cau (question_id, buoc, trang_thai, nguon)
select v.question_id, v.buoc, v.trang_thai, v.nguon from (values
  ('qmuof28wy013', '["« ______ côté de » là một cụm giới từ cố định chỉ vị trí (bên cạnh), học thuộc cả cụm chứ không ghép theo nghĩa từng từ.","Trong cụm này « côté » KHÔNG đi với mạo từ « le », nên không có gì để rút gọn thành « au » hay « du ».","So với các cụm cùng kiểu: « ___ gauche de », « ___ droite de » dùng chung một giới từ với cụm này."]'::jsonb, 'nhap', 'ai_nhap')
) v(question_id, buoc, trang_thai, nguon)
where exists (select 1 from public.questions q where q.id = v.question_id)
on conflict (question_id) do nothing;
