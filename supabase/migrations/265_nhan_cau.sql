-- 265 · Nhãn từng câu hỏi (Phần E2, chủ dự án chọn 08/12/2026).
--
-- Mỗi câu: kỹ năng (CO, CE, PE, PO, MS), trình độ (mặc định = trình độ bài), 1 đến 2 điểm kiến thức
-- trong danh sách `src/shared/diemKienThuc.js` (bản SQL `_diem_kien_thuc()` phải khớp: check:nhancau).
-- Nhãn ở trạng thái 'nhap' (máy hoặc Claude soạn) chưa dùng cho học sinh; giáo viên duyệt thành 'duyet'
-- ở /professeur/nhan-cau. Bảng khoá kín, không policy: chỉ đọc/ghi qua hàm (giáo viên).
-- KHÔNG khoá ngoại tới questions (như goi_y_cau): lưu bài có lúc xoá rồi chèn lại câu.

create table if not exists public.nhan_cau (
  question_id text primary key,
  ky_nang     text check (ky_nang in ('CO', 'CE', 'PE', 'PO', 'MS')),
  cap         text check (cap in ('A0', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2')),
  cap_lech    boolean not null default false,   -- câu dễ/khó hẳn so với trình độ bài (người gắn đánh dấu)
  diem        text[] not null default '{}' check (cardinality(diem) <= 2),
  ghi_chu     text check (char_length(ghi_chu) <= 300),
  trang_thai  text not null default 'nhap' check (trang_thai in ('nhap', 'duyet')),
  nguon       text not null default 'may' check (nguon in ('may', 'nhan_cu', 'claude', 'giao_vien')),
  cap_nhat    timestamptz not null default now(),
  duyet_boi   uuid,
  duyet_luc   timestamptz,
  check (trang_thai <> 'duyet' or (cardinality(diem) between 1 and 2 and ky_nang is not null))
);
alter table public.nhan_cau enable row level security;
revoke all on public.nhan_cau from public, anon, authenticated;

-- Danh sách mã hợp lệ: chép từ src/shared/diemKienThuc.js (check:nhancau so hai bản).
create or replace function public._diem_kien_thuc()
returns text[] language sql immutable set search_path = '' as $$
  select array[
    'ng-etre-avoir', 'ng-hien-tai', 'ng-qua-khu', 'ng-tuong-lai', 'ng-phoi-hop-thi', 'ng-menh-lenh',
    'ng-conditionnel', 'ng-subjonctif', 'ng-bi-dong', 'ng-phan-tu', 'ng-cau-hoi', 'ng-phu-dinh', 'ng-il-cest',
    'ng-mao-tu', 'ng-tinh-tu', 'ng-chi-dinh-so-huu', 'ng-so-sanh', 'ng-trang-tu', 'ng-dai-tu-bo-ngu',
    'ng-dai-tu-quan-he', 'ng-bat-dinh', 'ng-noi-chon', 'ng-thoi-gian', 'ng-gian-tiep', 'ng-nguyen-nhan',
    'ng-gia-thiet', 'ng-doi-lap', 'ng-tu-noi', 'ng-van-phong', 'ng-chinh-ta',
    'tv-nghia', 'tv-ket-hop', 'tv-cau-tao',
    'hieu-y-chinh', 'hieu-chi-tiet', 'hieu-so-lieu', 'hieu-ham-y', 'hieu-quan-diem', 'hieu-muc-dich',
    'hieu-dien-dat-lai', 'hieu-lap-luan',
    'viet-yeu-cau', 'viet-bo-cuc', 'viet-the-loai',
    'noi-tuong-tac', 'noi-doc-thoai', 'noi-phat-am'
  ]::text[]
$$;
revoke all on function public._diem_kien_thuc() from public, anon, authenticated;

-- Kỹ năng suy từ bài: meta.kyNang (« A2-CE-3 ») → phần thi chứa bài → cột skills.
create or replace function public._ky_nang_bai(p_ex text)
returns text language sql stable security definer set search_path = '' as $$
  select coalesce(
    (select case split_part(x.meta->>'kyNang', '-', 2) when 'CO' then 'CO' when 'CE' then 'CE'
            when 'PE' then 'PE' when 'PO' then 'PO' end from public.exercises x where x.id = p_ex),
    (select min(s.code) from public.exam_sections s where s.exercise_id = p_ex and s.code in ('CO', 'CE', 'PE', 'PO', 'MS')),
    (select case
       when 'Écoute' = any(x.skills) then 'CO'
       when 'Lecture' = any(x.skills) then 'CE'
       when 'Production orale' = any(x.skills) then 'PO'
       when 'Production écrite' = any(x.skills) or 'Écriture' = any(x.skills) then 'PE'
       when x.skills && array['Grammaire', 'Vocabulaire', 'Traduction'] then 'MS' end
     from public.exercises x where x.id = p_ex))
$$;
revoke all on function public._ky_nang_bai(text) from public, anon, authenticated;

-- Nạp sẵn cho mọi câu đang có. Trình độ: B2+ → B2; TCF chưa rõ (null). Nhãn cũ point_gram/competence
-- chép sang mã mới (bảng `cu` trong diemKienThuc.js). Chạy lại không đè dòng đã có.
insert into public.nhan_cau (question_id, ky_nang, cap, diem, nguon)
select q.id, public._ky_nang_bai(x.id),
       case when x.level in ('A0', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2') then x.level when x.level = 'B2+' then 'B2' end,
       d.diem, case when cardinality(d.diem) > 0 then 'nhan_cu' else 'may' end
  from public.questions q join public.exercises x on x.id = q.exercise_id
  cross join lateral (
    select coalesce(array_agg(m) filter (where m is not null), '{}') as diem from (
      select distinct m from unnest(array[
        case q.point_gram
          when 'temps_present' then 'ng-hien-tai' when 'temps_passe' then 'ng-qua-khu'
          when 'temps_futur' then 'ng-tuong-lai' when 'modes_verbaux' then 'ng-subjonctif'
          when 'cause_consequence' then 'ng-nguyen-nhan' when 'but_hypothese' then 'ng-gia-thiet'
          when 'articulation_logique' then 'ng-tu-noi' when 'morphosyntaxe' then 'ng-chinh-ta'
          when 'lexique_thematique' then 'tv-nghia' when 'formation_mots' then 'tv-cau-tao' end,
        case q.competence
          when 'detail' then 'hieu-chi-tiet' when 'chiffre_date' then 'hieu-so-lieu'
          when 'inference' then 'hieu-ham-y' when 'opinion_ton' then 'hieu-quan-diem'
          when 'structure_logique' then 'hieu-lap-luan' end
      ]) m) t) d
on conflict (question_id) do nothing;

-- ─────────── Giáo viên ───────────
-- Tóm tắt theo bài: số câu từng trạng thái (để chọn bài cần duyệt).
create or replace function public.ds_bai_nhan_cau()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.is_teacher() then raise exception 'CHI_GIAO_VIEN' using errcode = '42501'; end if;
  return coalesce((
    select jsonb_agg(jsonb_build_object('exercise_id', b.id, 'title', b.title, 'level', b.level, 'store', b.store,
             'ky_nang', b.ky_nang, 'tong', b.tong, 'duyet', b.duyet, 'co_diem', b.co_diem)
           order by b.duyet::numeric / greatest(b.tong, 1), b.store, b.level, b.title)
      from (select x.id, x.title, x.level, x.store, min(n.ky_nang) ky_nang, count(*)::int tong,
                   count(*) filter (where n.trang_thai = 'duyet')::int duyet,
                   count(*) filter (where cardinality(n.diem) > 0)::int co_diem
              from public.exercises x join public.questions q on q.exercise_id = x.id
              join public.nhan_cau n on n.question_id = q.id
             group by x.id) b), '[]'::jsonb);
end $$;
revoke all on function public.ds_bai_nhan_cau() from public, anon;
grant execute on function public.ds_bai_nhan_cau() to authenticated;

-- Câu của một bài kèm nhãn và đáp án (để giáo viên đối chiếu khi duyệt).
create or replace function public.nhan_cau_cua_bai(p_ex text)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.is_teacher() then raise exception 'CHI_GIAO_VIEN' using errcode = '42501'; end if;
  return jsonb_build_object(
    'bai', (select jsonb_build_object('id', x.id, 'title', x.title, 'level', x.level, 'store', x.store,
              'consigne', x.consigne, 'co_van_ban', coalesce(x.reading_text, '') <> '', 'co_audio', coalesce(x.audio_url, '') <> '')
              from public.exercises x where x.id = p_ex),
    'cau', coalesce((
      select jsonb_agg(jsonb_build_object('question_id', q.id, 'ord', q.ord, 'type', q.type, 'prompt', q.prompt,
               'options', q.payload->'options', 'answer_key', q.answer_key, 'explanation', q.explanation,
               'ky_nang', n.ky_nang, 'cap', n.cap, 'cap_lech', n.cap_lech, 'diem', to_jsonb(n.diem),
               'ghi_chu', n.ghi_chu, 'trang_thai', n.trang_thai, 'nguon', n.nguon) order by q.ord, q.id)
        from public.questions q join public.nhan_cau n on n.question_id = q.id where q.exercise_id = p_ex), '[]'::jsonb));
end $$;
revoke all on function public.nhan_cau_cua_bai(text) from public, anon;
grant execute on function public.nhan_cau_cua_bai(text) to authenticated;

-- Sửa + đặt trạng thái một câu. Trả dòng vừa ghi (bài học 091).
create or replace function public.luu_nhan_cau(p_qid text, p_ky_nang text, p_cap text, p_diem text[], p_trang_thai text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := (select auth.uid());
  v_diem text[];
  v_n public.nhan_cau;
begin
  if not public.is_teacher() then raise exception 'CHI_GIAO_VIEN' using errcode = '42501'; end if;
  if p_trang_thai not in ('nhap', 'duyet') then raise exception 'SAI_TRANG_THAI' using errcode = '22023'; end if;
  if p_ky_nang is not null and p_ky_nang not in ('CO', 'CE', 'PE', 'PO', 'MS') then raise exception 'SAI_KY_NANG' using errcode = '22023'; end if;
  if p_cap is not null and p_cap not in ('A0', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2') then raise exception 'SAI_TRINH_DO' using errcode = '22023'; end if;
  select coalesce(array_agg(distinct d), '{}') into v_diem from unnest(coalesce(p_diem, '{}')) d where d <> '';
  if exists (select 1 from unnest(v_diem) d where not d = any(public._diem_kien_thuc())) then
    raise exception 'SAI_DIEM' using errcode = '22023';
  end if;
  if cardinality(v_diem) > 2 then raise exception 'QUA_NHIEU_DIEM' using errcode = '22023'; end if;
  if p_trang_thai = 'duyet' and (cardinality(v_diem) < 1 or p_ky_nang is null) then raise exception 'THIEU_NHAN' using errcode = '22023'; end if;
  if not exists (select 1 from public.questions q where q.id = p_qid) then raise exception 'KHONG_CO_CAU' using errcode = '22023'; end if;
  insert into public.nhan_cau (question_id, ky_nang, cap, diem, trang_thai, nguon, cap_nhat, duyet_boi, duyet_luc)
  values (p_qid, p_ky_nang, p_cap, v_diem, p_trang_thai, 'giao_vien', now(),
          case when p_trang_thai = 'duyet' then v_uid end, case when p_trang_thai = 'duyet' then now() end)
  on conflict (question_id) do update set
    ky_nang = excluded.ky_nang, cap = excluded.cap, diem = excluded.diem, trang_thai = excluded.trang_thai, cap_nhat = now(),
    nguon = case when public.nhan_cau.diem = excluded.diem and public.nhan_cau.ky_nang is not distinct from excluded.ky_nang
                  and public.nhan_cau.cap is not distinct from excluded.cap then public.nhan_cau.nguon else 'giao_vien' end,
    duyet_boi = excluded.duyet_boi, duyet_luc = excluded.duyet_luc
  returning * into v_n;
  return jsonb_build_object('question_id', v_n.question_id, 'ky_nang', v_n.ky_nang, 'cap', v_n.cap,
                            'diem', to_jsonb(v_n.diem), 'trang_thai', v_n.trang_thai);
end $$;
revoke all on function public.luu_nhan_cau(text, text, text, text[], text) from public, anon;
grant execute on function public.luu_nhan_cau(text, text, text, text[], text) to authenticated;

-- Duyệt cả bài: mọi câu nháp ĐỦ nhãn (1 đến 2 điểm, có kỹ năng). Trả số câu vừa duyệt và số câu còn thiếu.
create or replace function public.duyet_nhan_cau_bai(p_ex text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := (select auth.uid());
  v_duyet int; v_thieu int;
begin
  if not public.is_teacher() then raise exception 'CHI_GIAO_VIEN' using errcode = '42501'; end if;
  update public.nhan_cau n set trang_thai = 'duyet', duyet_boi = v_uid, duyet_luc = now(), cap_nhat = now()
    from public.questions q
   where q.id = n.question_id and q.exercise_id = p_ex and n.trang_thai = 'nhap'
     and cardinality(n.diem) between 1 and 2 and n.ky_nang is not null;
  get diagnostics v_duyet = row_count;
  select count(*) into v_thieu from public.nhan_cau n join public.questions q on q.id = n.question_id
   where q.exercise_id = p_ex and n.trang_thai = 'nhap';
  return jsonb_build_object('duyet', v_duyet, 'con_thieu', v_thieu);
end $$;
revoke all on function public.duyet_nhan_cau_bai(text) from public, anon;
grant execute on function public.duyet_nhan_cau_bai(text) to authenticated;

-- Câu thêm sau này (soạn bài, nhập lô) cũng có dòng nháp: kỹ năng + trình độ từ bài, chưa có điểm.
create or replace function public._trg_nhan_cau_moi()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.nhan_cau (question_id, ky_nang, cap)
  select new.id, public._ky_nang_bai(x.id),
         case when x.level in ('A0', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2') then x.level when x.level = 'B2+' then 'B2' end
    from public.exercises x where x.id = new.exercise_id
  on conflict (question_id) do nothing;
  return new;
end $$;
revoke all on function public._trg_nhan_cau_moi() from public, anon, authenticated;
drop trigger if exists nhan_cau_moi on public.questions;
create trigger nhan_cau_moi after insert on public.questions for each row execute function public._trg_nhan_cau_moi();
