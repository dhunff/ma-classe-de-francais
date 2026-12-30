-- 353: khoá đọc questions.explanation với anon và authenticated. Bước hai của hai (xem 352).
--
-- Từng để ngoài supabase/migrations chờ bản web dùng 352 lên production. Đo 30/12/2026: gói mã đang chạy trên
-- www.fracile.vn không còn xin cột này, nên đưa vào hàng chạy. Số nhỏ hơn 358 đã chạy: db push cần --include-all.
--
-- Quyền SELECT ở đây là quyền theo cột (022). Vẫn thu mức bảng rồi cấp lại từng cột, để kết quả đúng dù có ai
-- từng cấp lại mức bảng. evidence (075) và answer_key (022) cố ý vắng mặt.
revoke select on public.questions from anon, authenticated;
revoke select (explanation) on public.questions from anon, authenticated;
grant select (id, exercise_id, ord, type, prompt, payload, competence, point_gram)
   on public.questions to anon, authenticated;

notify pgrst, 'reload schema';
