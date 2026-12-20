-- Thang Viết A1 theo grille chính thức mới (delfdalf.ch « Nouvelles grilles », Grille_PE_A1.pdf, đọc 20/12/2026):
-- bài 1 điền phiếu 10 điểm + bài 2 năm tiêu chí × 3 (réalisation de la tâche, cohérence, adéquation
-- sociolinguistique, lexique, morphosyntaxe). Chép src/screens/exam/delfGrille.js; check:chiso đối chiếu.
-- Điểm tự chấm A1 đã lưu theo thang cũ giữ nguyên; chỉ số học sinh tính theo khoá mới từ nay.
create or replace function public._thang_pe(p_cap text)
returns jsonb language sql immutable set search_path = '' as $$
  select case p_cap
    when 'A1' then '{"fiche":10,"consigne":3,"coherence":3,"sociolang":3,"lexique":3,"morpho":3}'::jsonb
    when 'A2' then '{"consigne":2,"raconter":4,"impressions":3,"coherence":2,"etendue_lex":2,"maitrise_lex":2,"orthographe":2,"phrases":2,"temps":3,"morpho":3}'::jsonb
    when 'B1' then '{"consigne":2,"faits":4,"pensee":4,"coherence":3,"etendue_lex":2,"maitrise_lex":2,"orthographe":1,"phrases":2,"temps":2,"morpho":3}'::jsonb
    when 'B2' then '{"consigne":2,"sociolang":2,"faits":3,"argumenter":4,"coherence":3,"etendue_lex":2,"maitrise_lex":2,"orthographe":1,"phrases":2,"temps":2,"morpho":2}'::jsonb
    when 'C1' then '{"consigne":2,"sociolang":2,"argumenter":5,"coherence":4,"etendue_lex":3,"orthographe":2,"phrases":3,"morpho":4}'::jsonb
  end
$$;
