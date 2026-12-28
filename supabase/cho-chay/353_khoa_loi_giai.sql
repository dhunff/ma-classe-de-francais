-- 353: khoá đọc questions.explanation với anon và authenticated. Bước hai của hai (xem 352).
--
-- ĐỂ NGOÀI supabase/migrations cho tới khi bản web dùng 352 đã chạy trên production: bản cũ còn liệt kê cột này
-- trong select, và PostgREST từ chối CẢ câu truy vấn (401) khi có một cột không được phép đọc.
--
-- Quyền SELECT ở đây là quyền theo cột (022). Vẫn thu mức bảng rồi cấp lại từng cột, để kết quả đúng dù có ai
-- từng cấp lại mức bảng. evidence (075) và answer_key (022) cố ý vắng mặt.
revoke select on public.questions from anon, authenticated;
revoke select (explanation) on public.questions from anon, authenticated;
grant select (id, exercise_id, ord, type, prompt, payload, competence, point_gram)
   on public.questions to anon, authenticated;

notify pgrst, 'reload schema';
