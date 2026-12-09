-- 278: màn kết thúc bài tập hiện số XP vừa cộng (10/12, chủ dự án: « hiện số XP trên màn kết thúc bài tập luôn »).
--
-- XP của lượt nộp do trigger cong_xp_khi_nop cộng (migration 117) trong cùng giao dịch ghi lượt, nên client
-- không biết con số. Hàm này cộng các dòng sổ XP của chính người gọi trong 2 phút gần nhất, loại hoàn thành
-- bài + điểm danh + mốc chuỗi; dùng giờ máy chủ để khỏi lệch đồng hồ máy học sinh.
-- → { xp: số đã cộng, bi_cat: số bị trần cắt }

create or replace function public.xp_vua_nhan()
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object('xp', coalesce(sum(delta), 0), 'bi_cat', coalesce(sum(bi_cat), 0))
  from public.xp_so_cai
  where user_id = auth.uid()
    and created_at >= now() - interval '2 minutes'
    and ly_do in ('hoan_thanh_bai', 'diem_danh', 'moc_chuoi');
$$;
revoke all on function public.xp_vua_nhan() from public, anon;
grant execute on function public.xp_vua_nhan() to authenticated;
