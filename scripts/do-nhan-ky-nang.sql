-- Phần B, mục 3: độ phủ nhãn kỹ năng trên kho câu hỏi. CHỈ ĐỌC, chỉ in số đếm và mã nhãn.
-- Chạy: npx supabase db query --remote --read-only -f scripts/do-nhan-ky-nang.sql
-- Cột: muc | nhom | so_cau | point_gram_pt | competence_pt | kyNang_pt
-- kyNang_pt = % câu thuộc bài có meta.kyNang (mã kỹ năng nhỏ của Luyện tập, src/content/luyenTap/kyNang*.js).
with q as (
  select q.id, nullif(trim(q.point_gram), '') as pg, nullif(trim(q.competence), '') as comp,
         e.store, coalesce(e.level, '?') as cap, nullif(e.meta->>'kyNang', '') as kn,
         case e.skills[1]
           when 'Écoute' then 'CO' when 'Lecture' then 'CE'
           when 'Production écrite' then 'PE' when 'Écriture' then 'PE'
           when 'Production orale' then 'PO' when 'Grammaire' then 'GRAM'
           when 'Vocabulaire' then 'VOC' when 'Traduction' then 'TRAD'
           else coalesce(e.skills[1], '?') end as ky_nang
    from public.questions q join public.exercises e on e.id = q.exercise_id
), tong as (
  select 'kho' as muc, store as nhom, count(*) as so_cau,
         round(100.0 * count(pg) / count(*)) as point_gram_pt, round(100.0 * count(comp) / count(*)) as competence_pt,
         round(100.0 * count(kn) / count(*)) as kyNang_pt
    from q group by store
  union all
  select 'cap', cap, count(*), round(100.0 * count(pg) / count(*)), round(100.0 * count(comp) / count(*)), round(100.0 * count(kn) / count(*))
    from q group by cap
  union all
  select 'ky_nang', ky_nang, count(*), round(100.0 * count(pg) / count(*)), round(100.0 * count(comp) / count(*)), round(100.0 * count(kn) / count(*))
    from q group by ky_nang
  union all
  select 'nguon_bai', case when kn is not null then 'bài có meta.kyNang (máy dựng lô)' else 'bài không có meta.kyNang' end,
         count(*), round(100.0 * count(pg) / count(*)), round(100.0 * count(comp) / count(*)), null
    from q group by 2
  union all
  select 'so_nhan_khac_nhau', 'point_gram', count(distinct pg), null, null, null from q
  union all
  select 'so_nhan_khac_nhau', 'competence', count(distinct comp), null, null, null from q
  union all
  select 'so_nhan_khac_nhau', 'meta.kyNang', count(distinct kn), null, null, null from q
  union all
  select 'top_point_gram', pg, n, null, null, null
    from (select pg, count(*) n from q where pg is not null group by pg order by n desc limit 10) z
  union all
  select 'top_competence', comp, n, null, null, null
    from (select comp, count(*) n from q where comp is not null group by comp order by n desc limit 10) z
)
select * from tong order by muc, so_cau desc;
