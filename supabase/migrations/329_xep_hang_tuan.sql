/* 329 (26/12/2026, chủ dự án « Prompt XP-2/2 »): xếp hạng theo XP TUẦN NÀY bên cạnh tổng XP.
 *
 * Số tuần dùng chung `_xp_da_nhan`, cùng con số với « Tuần này » ở ví XP. Thưởng mốc chuỗi (30, 100, 300 XP) nằm ngoài
 * trần nên cũng không vào cuộc đua tuần.
 * Sửa kèm: 168 và 277 ghi trò chơi, bài nhỏ chịu trần chung 60/ngày, 300/tuần nhưng `_xp_da_nhan` không đếm hai nguồn
 * đó, nên trần không giữ. XP đã nhận giữ nguyên, chỉ các lần cộng sau này đi đúng luật. */
create or replace function public._xp_da_nhan(p_uid uuid, p_tu timestamptz) returns int
language sql stable security definer set search_path to 'public' as $$
  select coalesce(sum(delta), 0)::int from public.xp_so_cai
   where user_id = p_uid and delta > 0 and created_at >= p_tu and ly_do <> 'moc_chuoi'
$$;

create or replace function public.get_bang_xep_hang() returns jsonb
language sql stable security definer set search_path to 'public' as $$
  with nhom as (
    select auth.uid() as id
    union
    select following_id from public.follows where follower_id = auth.uid()
  )
  select coalesce(jsonb_agg(jsonb_build_object(
           'hang', x.hang, 'hang_tuan', x.hang_tuan, 'id', x.id, 'name', x.ten, 'username', x.username,
           'avatar', x.avatar, 'xp', x.lifetime_xp, 'tuan', x.tuan, 'la_toi', x.id = auth.uid(),
           'khung', x.khung_deo, 'danh_hieu', x.danh_hieu_deo, 'cap_bac', public.xp_cap_bac(x.lifetime_xp)
         ) order by x.hang, x.ten), '[]'::jsonb)
    from (
      select p.id, coalesce(nullif(p.display_name, ''), p.name) as ten, p.username, p.avatar, p.lifetime_xp, p.khung_deo, p.danh_hieu_deo,
             t.tuan, rank() over (order by p.lifetime_xp desc) as hang, rank() over (order by t.tuan desc) as hang_tuan
        from nhom n join public.profiles p on p.id = n.id
        cross join lateral (select public._xp_da_nhan(p.id, public._dau_tuan_vn()) as tuan) t
    ) x
   where auth.uid() is not null;
$$;

revoke all on function public._xp_da_nhan(uuid, timestamptz) from public, anon, authenticated;

notify pgrst, 'reload schema';
