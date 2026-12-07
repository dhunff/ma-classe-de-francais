-- 262 · Kiểm tra định kỳ: cho rút lại bài cũ sau 56 ngày (chủ dự án chọn hướng (c), 07/12/2026).
--
-- Đo 07/12: học sinh không VIP chỉ rút được bài miễn phí, A2 Đọc và B1 Nghe mỗi loại chỉ có 2 bài, nên sau
-- khoảng 2 lượt sẽ gặp 'chua_co_bai'. Từ nay:
--  · Ưu tiên bài CHƯA TỪNG có trong lượt nào của người đó (như 261), rồi tới bài rút lâu nhất.
--  · Bài đã rút chỉ được rút lại khi lần gần nhất cách từ `rut_lai_ngay` (56 = 2 chu kỳ) trở lên: lượt liền sau
--    không bao giờ trùng bài lượt trước.
--  · kiem_tra_bai.lap = true khi bài là bài rút lại. Giáo viên thấy dấu này (làm lại bài cũ dễ cao hơn: khi dùng
--    kết quả để kiểm L9 / T6 thì tách các lượt này ra).
-- Hằng số mới phải khớp shared/kiemTraLuat.js (check:kiemtra). Sửa bat_dau_kiem_tra / kiem_tra_cua_hoc_sinh lần
-- sau thì chép từ file này, không từ 261.

alter table public.kiem_tra_bai add column if not exists lap boolean not null default false;

create or replace function public._kiem_tra_hang()
returns jsonb language sql immutable set search_path = '' as $$
  select jsonb_build_object('phut', 15, 'chu_ky_ngay', 28, 'cau_min', 4, 'cau_max', 8, 'gia_han_phut', 2, 'mo_toi_da_24h', 3,
                            'rut_lai_ngay', 56)
$$;
revoke all on function public._kiem_tra_hang() from public, anon, authenticated;

create or replace function public.bat_dau_kiem_tra(p_cap text default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := (select auth.uid());
  v_h jsonb := public._kiem_tra_hang();
  v_tt jsonb; v_id uuid; v_cap text; v_kn text; v_ex text; v_lap boolean; v_ord int := 0;
  v_ds text[] := '{}'; v_dslap boolean[] := '{}';
begin
  if v_uid is null then return jsonb_build_object('ok', false, 'ly_do', 'chua_dang_nhap'); end if;
  v_tt := public.kiem_tra_trang_thai();
  if v_tt->'dang_lam' is not null and jsonb_typeof(v_tt->'dang_lam') = 'object' then
    v_id := (v_tt->'dang_lam'->>'id')::uuid;
  else
    if not (v_tt->>'duoc_lam')::boolean then
      return jsonb_build_object('ok', false, 'ly_do', 'chua_toi_han', 'ngay_toi', v_tt->'ngay_toi');
    end if;
    if (select count(*) from public.kiem_tra_luot where user_id = v_uid and bat_dau > now() - interval '24 hours')
       >= (v_h->>'mo_toi_da_24h')::int then
      return jsonb_build_object('ok', false, 'ly_do', 'qua_han_muc');
    end if;
    v_cap := public._kiem_tra_cap(v_uid, p_cap);
    if v_cap is null then return jsonb_build_object('ok', false, 'ly_do', 'chua_co_trinh_do'); end if;
    foreach v_kn in array array['CO', 'CE'] loop
      v_ex := null;
      -- r.lan = lần gần nhất bài này có trong một lượt của chính người đó (kể cả lượt chưa chốt).
      select x.id, r.lan is not null into v_ex, v_lap
        from public.exercises x
        left join lateral (select max(l.bat_dau) lan from public.kiem_tra_bai b join public.kiem_tra_luot l on l.id = b.luot_id
                            where l.user_id = v_uid and b.exercise_id = x.id) r on true
       where public._kiem_tra_bai_hop_le(x.id, v_cap, v_kn) and public.can_open_exercise(x.id)
         and (r.lan is null or r.lan <= now() - make_interval(days => (v_h->>'rut_lai_ngay')::int))
       order by r.lan is not null, r.lan asc nulls first,
                exists (select 1 from public.attempts a where a.user_id = v_uid and a.exercise_id = x.id), random()
       limit 1;
      if v_ex is null then return jsonb_build_object('ok', false, 'ly_do', 'chua_co_bai', 'ky_nang', v_kn, 'cap', v_cap); end if;
      v_ds := v_ds || v_ex; v_dslap := v_dslap || v_lap;
    end loop;
    insert into public.kiem_tra_luot (user_id, cap, han_nop)
    values (v_uid, v_cap, now() + make_interval(mins => (v_h->>'phut')::int)) returning id into v_id;
    foreach v_ex in array v_ds loop
      v_ord := v_ord + 1;
      insert into public.kiem_tra_bai (luot_id, exercise_id, ky_nang, ord, lap)
      values (v_id, v_ex, case when v_ord = 1 then 'CO' else 'CE' end, v_ord, v_dslap[v_ord]);
    end loop;
  end if;
  return (select jsonb_build_object('ok', true, 'id', l.id, 'cap', l.cap, 'han_nop', l.han_nop,
            'bai', (select jsonb_agg(jsonb_build_object('exercise_id', b.exercise_id, 'ky_nang', b.ky_nang, 'ord', b.ord,
                                                        'nop', b.nop_luc is not null) order by b.ord)
                      from public.kiem_tra_bai b where b.luot_id = l.id))
            from public.kiem_tra_luot l where l.id = v_id);
end $$;
revoke all on function public.bat_dau_kiem_tra(text) from public, anon;
grant execute on function public.bat_dau_kiem_tra(text) to authenticated;

-- Giáo viên: thêm `lap` = các kỹ năng có bài rút lại trong lượt đó.
create or replace function public.kiem_tra_cua_hoc_sinh(p_user uuid)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.is_teacher() then raise exception 'CHI_GIAO_VIEN' using errcode = '42501'; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('id', l.id, 'cap', l.cap, 'bat_dau', l.bat_dau, 'nop_luc', l.nop_luc,
                                                       'ket_qua', l.ket_qua, 'muc', public._kiem_tra_chi_muc(l.ket_qua),
                                                       'lap', (select coalesce(jsonb_agg(b.ky_nang order by b.ord), '[]'::jsonb)
                                                                 from public.kiem_tra_bai b where b.luot_id = l.id and b.lap))
                                    order by l.nop_luc desc)
                     from public.kiem_tra_luot l where l.user_id = p_user and l.nop_luc is not null), '[]'::jsonb);
end $$;
revoke all on function public.kiem_tra_cua_hoc_sinh(uuid) from public, anon;
grant execute on function public.kiem_tra_cua_hoc_sinh(uuid) to authenticated;
