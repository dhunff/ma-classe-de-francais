-- 247 — Chỉ số học tập của một học sinh cho giáo viên (Phần A bước 6).
--
-- Định nghĩa từng chỉ số: docs/phan-tich-A-muc-tieu.md (mục 1.2, 2.2, 3.2). Quyết định Q3:
-- HỌC SINH KHÔNG XEM những số này. Chỉ giáo viên (is_teacher(), đọc app_metadata) gọi được.
--
-- ══ LUẬT CHUNG: SỐ MẪU VÀ « CHƯA ĐỦ DỮ LIỆU » ══
-- Mọi chỉ số đi qua _chi_so_o(so_mau, nguong, gia_tri). Dưới ngưỡng thì CHỈ trả
-- { trang_thai: 'chua_du_du_lieu', so_mau, nguong }, KHÔNG có gia_tri: một tỉ lệ tính trên
-- 3 câu trông y hệt một tỉ lệ tính trên 300 câu khi đã in ra màn hình (CLAUDE.md, quy tắc 1).
-- check:chiso canh không có gia_tri nào được dựng ngoài hàm này.
--
-- ══ NGƯỠNG (_chi_so_nguong) ══
-- h1_tuan 4 và h4_cau 30 lấy từ bản phân tích (mục 1.4). Các ngưỡng còn lại là GIẢ ĐỊNH đặt
-- 06/12, ghi lại trong bản phân tích; đổi ở MỘT chỗ này, giao diện đọc ngưỡng từ kết quả.
-- h4_ms_voi = 3000: « trả lời vội » là dưới 3 giây. GIẢ ĐỊNH: Wise và Kong (2005) đặt ngưỡng
-- theo từng câu; ở đây một hằng số cho mọi câu, nên câu ngắn bị tính vội nhiều hơn thật.
--
-- ══ CÁC CHỈ SỐ ══
-- H1  số ngày học / tuần, 4 tuần gần nhất (ngày VN). Ngày có hoạt động = ngay_hoc (trigger, mọi
--     hoạt động, 153) hoặc ngày nộp bài. KHÔNG đọc daily_activity: bảng đó nhận ngày client gửi qua
--     RPC, tự khai được (sửa 06/12, migration 251, theo Phần B). so_mau = số TUẦN TRỌN kể từ ngày hoạt động đầu tiên (tối đa 4).
-- H3  bỏ dở, 14 ngày, tách hai nguồn: thi thử = lượt attempts mode exam chưa nộp / lượt mở;
--     luyện tập = sự kiện bo_bai / mo_bai (su_kien_hoc, 240). Sự kiện chỉ có từ 06/12, và chỉ
--     từ tab đã tải lại sau deploy.
-- H4  trả lời vội, 30 ngày: câu có ms_spent < h4_ms_voi / câu có ms_spent. ms_spent chỉ có từ
--     06/12 (bước 2), câu cũ không có thời gian nên không vào mẫu.
-- N3  điểm thi thử GẦN NHẤT theo kỹ năng. « Một buổi » = mọi lượt cùng đề, cùng kỹ năng, bắt đầu
--     trong 6 giờ trước lượt nộp cuối (trang Kết quả dùng chiaLuotThi, có thể chia khác ở ca
--     biên). Điểm: CO, CE, MS cộng THÔ rồi quy về points của dòng đầu khối (như 044); PE cộng
--     answers.score đã chấm; PO lấy po_cham.diem CHỈ khi nguon là 'ai' hoặc 'giao_vien', học sinh
--     đã tự chấm đè thì cộng điểm tiêu chí AI trong ai_goi_y->'diem', không có thì bỏ trống (điểm tự
--     chấm không vào chỉ số, sửa 06/12, migration 251); TCF Viết, Nói lấy tcf_cham.diem /20. TCF Nghe,
--     Đọc, Cấu trúc chỉ trả TỈ LỆ ĐÚNG: điểm /699 trên trang là ước lượng theo vị trí câu, tính ở
--     trình duyệt (tcfCanada.js), chép sang đây là có hai bản phải khớp. Làm tròn 0,5.
-- N1  tiêu chí Viết thấp nhất: 5 phiếu AI gần nhất (pe_ai_goi_y), mỗi tiêu chí quy về tỉ lệ
--     điểm / điểm tối đa của thang chuẩn trình độ bài (_thang_pe, chép từ delfGrille.js; tiêu
--     chí không có trong thang chuẩn, ví dụ thang giáo viên tự soạn, bị bỏ). tcf_cham KHÔNG vào:
--     FEI không công bố điểm theo tiêu chí, phiếu TCF chỉ có mức từng tâche.
-- N2  tiêu chí Nói thấp nhất: 5 lượt po_cham có ai_goi_y gần nhất, tối đa theo _thang_po.
--     Bài Nói luyện tập (nhan-xet-noi) chỉ có một điểm 0..10, không có tiêu chí.
-- T6  tỉ lệ đúng 20 câu gần nhất theo kỹ năng (câu máy chấm, correct không null). Kỹ năng: mã
--     phần thi với lượt thi, skills[1] của bài với luyện tập (_ky_nang_bai).
-- T1, T2  để trống: trang_thai 'cho_phan_e' (chờ gắn nhãn điểm kiến thức, Phần E).

-- ── Ngưỡng ─────────────────────────────────────────────────────────────────────
create or replace function public._chi_so_nguong()
returns jsonb language sql immutable set search_path = '' as $$
  select '{"h1_tuan": 4, "h3_luot": 5, "h4_cau": 30, "h4_ms_voi": 3000,
           "n3_buoi": 1, "n12_phieu": 2, "t6_cau": 20}'::jsonb
$$;

-- ── Ô chỉ số: dưới ngưỡng thì không có giá trị ──────────────────────────────────
create or replace function public._chi_so_o(p_so_mau int, p_nguong int, p_gia_tri jsonb)
returns jsonb language sql immutable set search_path = '' as $$
  select case
    when coalesce(p_so_mau, 0) < p_nguong or p_gia_tri is null
      then jsonb_build_object('trang_thai', 'chua_du_du_lieu', 'so_mau', coalesce(p_so_mau, 0), 'nguong', p_nguong)
    else jsonb_build_object('trang_thai', 'du', 'so_mau', p_so_mau, 'nguong', p_nguong, 'gia_tri', p_gia_tri)
  end
$$;

-- ── Thang Viết chuẩn: { tiêu chí: điểm tối đa } (chép src/screens/exam/delfGrille.js) ──
create or replace function public._thang_pe(p_cap text)
returns jsonb language sql immutable set search_path = '' as $$
  select case p_cap
    when 'A1' then '{"consigne":3,"fiche":3,"informer":6,"lexique":5,"morpho":5,"coherence":3}'::jsonb
    when 'A2' then '{"consigne":2,"raconter":4,"impressions":3,"coherence":2,"etendue_lex":2,"maitrise_lex":2,"orthographe":2,"phrases":2,"temps":3,"morpho":3}'::jsonb
    when 'B1' then '{"consigne":2,"faits":4,"pensee":4,"coherence":3,"etendue_lex":2,"maitrise_lex":2,"orthographe":1,"phrases":2,"temps":2,"morpho":3}'::jsonb
    when 'B2' then '{"consigne":2,"sociolang":2,"faits":3,"argumenter":4,"coherence":3,"etendue_lex":2,"maitrise_lex":2,"orthographe":1,"phrases":2,"temps":2,"morpho":2}'::jsonb
    when 'C1' then '{"consigne":2,"sociolang":2,"argumenter":5,"coherence":4,"etendue_lex":3,"orthographe":2,"phrases":3,"morpho":4}'::jsonb
  end
$$;

-- ── Kỹ năng của bài luyện tập ────────────────────────────────────────────────────
create or replace function public._ky_nang_bai(p_skills text[])
returns text language sql immutable set search_path = '' as $$
  select case p_skills[1]
    when 'Écoute' then 'CO' when 'Lecture' then 'CE'
    when 'Production écrite' then 'PE' when 'Écriture' then 'PE'
    when 'Production orale' then 'PO'
    when 'Grammaire' then 'GRAM' when 'Vocabulaire' then 'VOC' when 'Traduction' then 'TRAD'
    else 'KHAC' end
$$;

-- ── Tính ─────────────────────────────────────────────────────────────────────────
create or replace function public._chi_so_tinh(p_user uuid)
returns jsonb language plpgsql stable set search_path = '' as $$
declare
  v_ng jsonb := public._chi_so_nguong();
  v_hom_nay date := (now() at time zone 'Asia/Ho_Chi_Minh')::date;
  v_dau date;
  v_tuan int;
  v_so_ngay int;
  v_theo_tuan jsonb;
  v_h1 jsonb; v_h3_thi jsonb; v_h3_lt jsonb; v_h4 jsonb;
  v_n1 jsonb; v_n2 jsonb; v_n3 jsonb := '{}'::jsonb; v_t6 jsonb;
  v_mo int; v_bo int; v_tong int; v_voi int;
  v_so_phieu int; v_ds jsonb;
  v_n3_du int := 0;
  r record;
  v_la_tcf boolean; v_d numeric; v_max numeric; v_t numeric; v_tmax numeric; v_ti_le numeric;
begin
  -- H1 ----------------------------------------------------------------------
  select min(d) into v_dau from (
    select ngay as d from public.ngay_hoc where user_id = p_user
    union select (finished_at at time zone 'Asia/Ho_Chi_Minh')::date from public.attempts
     where user_id = p_user and finished_at is not null) ngay;
  v_tuan := case when v_dau is null then 0 else least(4, (v_hom_nay - v_dau + 1) / 7) end;
  select jsonb_agg(c order by k desc), sum(c) into v_theo_tuan, v_so_ngay from (
    select k, (select count(*) from (
        select ngay as d from public.ngay_hoc where user_id = p_user
        union select (finished_at at time zone 'Asia/Ho_Chi_Minh')::date from public.attempts
         where user_id = p_user and finished_at is not null) ngay
       where d between v_hom_nay - 7 * k - 6 and v_hom_nay - 7 * k)::int as c
    from generate_series(0, 3) k) x;
  v_h1 := public._chi_so_o(v_tuan, (v_ng->>'h1_tuan')::int,
    jsonb_build_object('ngay_moi_tuan', round(v_so_ngay / 4.0, 1), 'theo_tuan', v_theo_tuan));

  -- H3 ----------------------------------------------------------------------
  select count(*), count(*) filter (where finished_at is null) into v_mo, v_bo
    from public.attempts where user_id = p_user and mode = 'exam' and started_at >= now() - interval '14 days';
  v_h3_thi := public._chi_so_o(v_mo, (v_ng->>'h3_luot')::int,
    case when v_mo > 0 then jsonb_build_object('ti_le', round(v_bo::numeric / v_mo, 2), 'bo', v_bo, 'mo', v_mo) end);
  select count(*) filter (where loai = 'mo_bai'), count(*) filter (where loai = 'bo_bai') into v_mo, v_bo
    from public.su_kien_hoc where user_id = p_user and luc >= now() - interval '14 days';
  v_h3_lt := public._chi_so_o(v_mo, (v_ng->>'h3_luot')::int,
    case when v_mo > 0 then jsonb_build_object('ti_le', round(least(v_bo, v_mo)::numeric / v_mo, 2), 'bo', v_bo, 'mo', v_mo) end);

  -- H4 ----------------------------------------------------------------------
  select count(*), count(*) filter (where a.ms_spent < (v_ng->>'h4_ms_voi')::int) into v_tong, v_voi
    from public.answers a join public.attempts t on t.id = a.attempt_id
   where t.user_id = p_user and a.ms_spent is not null and t.finished_at >= now() - interval '30 days';
  v_h4 := public._chi_so_o(v_tong, (v_ng->>'h4_cau')::int,
    case when v_tong > 0 then jsonb_build_object('ti_le', round(v_voi::numeric / v_tong, 2), 'voi', v_voi,
      'nguong_ms', (v_ng->>'h4_ms_voi')::int) end);

  -- N3 ----------------------------------------------------------------------
  for r in
    with ex as (
      select a.id, a.exam_id, a.score, a.max, a.started_at, a.finished_at, s.code, e.level
        from public.attempts a
        join public.exam_sections s on s.exam_id = a.exam_id and s.exercise_id = a.exercise_id
        join public.exams e on e.id = a.exam_id
       where a.user_id = p_user and a.mode = 'exam' and a.finished_at is not null),
    moi as (select distinct on (code) code, exam_id, level, finished_at from ex order by code, finished_at desc)
    select m.code, m.level, m.finished_at, array_agg(x.id) as ids,
           sum(x.score) as diem_tho, sum(x.max) as max_tho, count(*)::int as so_bai,
           (select s2.points from public.exam_sections s2
             where s2.exam_id = m.exam_id and s2.code = m.code order by s2.ord limit 1) as points
      from moi m
      join ex x on x.code = m.code and x.exam_id = m.exam_id
             and x.started_at >= m.finished_at - interval '6 hours' and x.finished_at <= m.finished_at
     group by m.code, m.exam_id, m.level, m.finished_at
  loop
    v_la_tcf := r.level in ('TCF', 'TCF_TP');
    v_d := null; v_max := null; v_ti_le := null;
    if r.code in ('PE', 'PO') and v_la_tcf then
      select diem into v_d from public.tcf_cham where attempt_id = any(r.ids) and diem is not null limit 1;
      v_max := 20;
    elsif r.code = 'PO' then
      select case when nguon in ('ai', 'giao_vien') then diem
                  else (select sum(x.value::numeric) from jsonb_each_text(ai_goi_y->'diem') x
                         where x.value ~ '^[0-9]+(\.[0-9]+)?$') end
        into v_d from public.po_cham
       where attempt_id = any(r.ids)
         and ((nguon in ('ai', 'giao_vien') and diem is not null) or jsonb_typeof(ai_goi_y->'diem') = 'object')
       limit 1;
      v_max := r.points;
    elsif r.code = 'PE' then
      select sum(score), sum(coalesce(max_score, r.points)) into v_t, v_tmax
        from public.answers where attempt_id = any(r.ids) and score is not null;
      v_max := r.points;
      if v_tmax > 0 then v_d := v_t / v_tmax * r.points; end if;
    elsif r.max_tho > 0 then
      if v_la_tcf then v_ti_le := r.diem_tho::numeric / r.max_tho;
      else v_max := r.points; v_d := r.diem_tho::numeric / r.max_tho * r.points; end if;
    end if;
    if v_d is not null then v_d := round(v_d * 2) / 2; v_ti_le := coalesce(v_ti_le, v_d / nullif(v_max, 0)); end if;
    if v_d is not null or v_ti_le is not null then v_n3_du := v_n3_du + 1; end if;
    v_n3 := v_n3 || jsonb_build_object(r.code, jsonb_build_object(
      'ky_thi', r.level, 'diem', v_d, 'toi_da', v_max, 'ti_le', round(v_ti_le, 2),
      'da_cham', (v_d is not null or v_ti_le is not null), 'so_bai', r.so_bai, 'luc', r.finished_at));
  end loop;
  v_n3 := public._chi_so_o(v_n3_du, (v_ng->>'n3_buoi')::int, case when v_n3 <> '{}'::jsonb then v_n3 end);

  -- N1 ----------------------------------------------------------------------
  with p as (
    select row_number() over () as i, tc, cap from (
      select g.ket_qua->'tieu_chi' as tc, upper(left(coalesce(x.level, ''), 2))
               || case when g.ket_qua->'tieu_chi' ?| array['faits', 'maitrise_lex', 'phrases', 'temps']
                        and upper(left(x.level, 2)) in ('B1', 'B2') then '_cu' else '' end as cap
        from public.pe_ai_goi_y g
        join public.answers a on a.id = g.answer_id
        join public.attempts t on t.id = a.attempt_id
        join public.exercises x on x.id = t.exercise_id
       where g.user_id = p_user and jsonb_typeof(g.ket_qua->'tieu_chi') = 'object'
       order by g.created_at desc limit 5) z),
  d as (
    select p.i, k.key as tieu_chi,
           (k.value->>'diem')::numeric / (public._thang_pe(p.cap)->>k.key)::numeric as ty
      from p, jsonb_each(p.tc) k
     where public._thang_pe(p.cap) ? k.key and jsonb_typeof(k.value->'diem') = 'number')
  select (select count(distinct i) from d)::int,
         (select jsonb_agg(jsonb_build_object('tieu_chi', tieu_chi, 'ti_le', round(tb, 2), 'so_phieu', n)
                           order by tb, tieu_chi)
            from (select tieu_chi, avg(ty) as tb, count(*)::int as n from d group by tieu_chi) s)
    into v_so_phieu, v_ds;
  v_n1 := public._chi_so_o(v_so_phieu, (v_ng->>'n12_phieu')::int,
    case when v_ds is not null then jsonb_build_object('thap_nhat', v_ds->0, 'cac_tieu_chi', v_ds) end);

  -- N2 ----------------------------------------------------------------------
  -- Điểm từng tiêu chí nằm ở ai_goi_y.diem (cham-po, giai đoạn 5); 250 sửa chỗ đọc cấp ngoài.
  v_so_phieu := null; v_ds := null;
  with p as (
    select row_number() over () as i, ai_goi_y->'diem' as tc, cap from (
      select ai_goi_y, cap from public.po_cham
       where user_id = p_user and jsonb_typeof(ai_goi_y->'diem') = 'object'
       order by ai_luc desc nulls last limit 5) z),
  d as (
    select p.i, k.key as tieu_chi,
           (k.value #>> '{}')::numeric / (public._thang_po(p.cap)->k.key->> -1)::numeric as ty
      from p, jsonb_each(p.tc) k
     where public._thang_po(p.cap) ? k.key and jsonb_typeof(k.value) = 'number')
  select (select count(distinct i) from d)::int,
         (select jsonb_agg(jsonb_build_object('tieu_chi', tieu_chi, 'ti_le', round(tb, 2), 'so_phieu', n)
                           order by tb, tieu_chi)
            from (select tieu_chi, avg(ty) as tb, count(*)::int as n from d group by tieu_chi) s)
    into v_so_phieu, v_ds;
  v_n2 := public._chi_so_o(v_so_phieu, (v_ng->>'n12_phieu')::int,
    case when v_ds is not null then jsonb_build_object('thap_nhat', v_ds->0, 'cac_tieu_chi', v_ds) end);

  -- T6 ----------------------------------------------------------------------
  with tl as (
    select a.correct, a.question_id, t.finished_at,
           coalesce(s.code, public._ky_nang_bai(x.skills)) as kn
      from public.answers a
      join public.attempts t on t.id = a.attempt_id
      join public.exercises x on x.id = t.exercise_id
      left join public.exam_sections s
        on t.mode = 'exam' and s.exam_id = t.exam_id and s.exercise_id = t.exercise_id
     where t.user_id = p_user and t.finished_at is not null and a.correct is not null),
  xh as (select kn, correct, row_number() over (partition by kn order by finished_at desc, question_id) as rn from tl)
  select coalesce(jsonb_object_agg(kn, public._chi_so_o(n, (v_ng->>'t6_cau')::int,
           jsonb_build_object('ti_le', round(dung::numeric / n, 2), 'dung', dung))), '{}'::jsonb)
    into v_t6
    from (select kn, count(*)::int as n, (count(*) filter (where correct))::int as dung
            from xh where rn <= (v_ng->>'t6_cau')::int group by kn) z;

  return jsonb_build_object(
    'ok', true, 'user_id', p_user, 'luc', now(),
    'h1', v_h1,
    'h3', jsonb_build_object('thi_thu', v_h3_thi, 'luyen_tap', v_h3_lt),
    'h4', v_h4,
    'n1', v_n1, 'n2', v_n2, 'n3', v_n3,
    't6', v_t6,
    't1', jsonb_build_object('trang_thai', 'cho_phan_e'),
    't2', jsonb_build_object('trang_thai', 'cho_phan_e'));
end $$;

-- ── Cửa vào duy nhất ─────────────────────────────────────────────────────────────
create or replace function public.chi_so_hoc_sinh(p_user uuid)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.is_teacher() then raise exception 'CHI_GIAO_VIEN' using errcode = '42501'; end if;
  if p_user is null or not exists (select 1 from public.profiles where id = p_user) then
    return jsonb_build_object('ok', false, 'error', 'khong_tim_thay');
  end if;
  return public._chi_so_tinh(p_user);
end $$;

-- REVOKE khỏi PUBLIC không gỡ quyền cấp riêng cho anon/authenticated (CLAUDE.md, 024): thu đích danh.
revoke all on function public._chi_so_nguong() from public, anon, authenticated;
revoke all on function public._chi_so_o(int, int, jsonb) from public, anon, authenticated;
revoke all on function public._thang_pe(text) from public, anon, authenticated;
revoke all on function public._ky_nang_bai(text[]) from public, anon, authenticated;
revoke all on function public._chi_so_tinh(uuid) from public, anon, authenticated;
revoke all on function public.chi_so_hoc_sinh(uuid) from public, anon, authenticated;
grant execute on function public.chi_so_hoc_sinh(uuid) to authenticated;
