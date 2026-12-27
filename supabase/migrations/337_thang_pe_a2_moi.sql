-- 337: thang Viết A2 theo grille chính thức hiện hành của France Éducation International (« grille pe a2 »):
-- hai bài × 12,5 điểm, mỗi bài năm tiêu chí × 2,5 (0 / 0,5 / 1,5 / 2,5); gộp hai bài thì mỗi tiêu chí tối đa 5.
-- Chép src/screens/exam/delfGrille.js; check:chiso đối chiếu. Điểm đã lưu theo thang cũ giữ nguyên.
create or replace function public._thang_pe(p_cap text)
returns jsonb language sql immutable set search_path = '' as $$
  select case p_cap
    when 'A1' then '{"fiche":10,"consigne":3,"coherence":3,"sociolang":3,"lexique":3,"morpho":3}'::jsonb
    when 'A2' then '{"consigne":5,"coherence":5,"sociolang":5,"lexique":5,"morpho":5}'::jsonb
    when 'B1' then '{"consigne":2,"faits":4,"pensee":4,"coherence":3,"etendue_lex":2,"maitrise_lex":2,"orthographe":1,"phrases":2,"temps":2,"morpho":3}'::jsonb
    when 'B2' then '{"consigne":2,"sociolang":2,"faits":3,"argumenter":4,"coherence":3,"etendue_lex":2,"maitrise_lex":2,"orthographe":1,"phrases":2,"temps":2,"morpho":2}'::jsonb
    when 'C1' then '{"consigne":2,"sociolang":2,"argumenter":5,"coherence":4,"etendue_lex":3,"orthographe":2,"phrases":3,"morpho":4}'::jsonb
  end
$$;
