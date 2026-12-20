-- Thang chấm Nói A1 theo grille mới (bản « Nouvelles grilles » delfdalf.ch, đọc 20/12/2026):
-- Réalisation de la tâche entretien dirigé / échange d'informations / dialogue simulé 0, 1, 2,5, 4;
-- Lexique 0, 1, 3, 5; Morphosyntaxe, Phonologie 0, 1, 2,5, 4 (cộng 25). Bỏ tiêu chí « politesse » riêng
-- (nay nằm trong dialogue simulé). Phải khớp supabase/functions/_shared/grillePO.js.
-- Phiếu A1 đã lưu theo thang cũ giữ nguyên; luu_po_tu_cham chỉ nhận giá trị mới từ nay.
create or replace function public._thang_po(p_cap text)
returns jsonb language sql immutable as $$
  select case p_cap
    when 'A1' then '{"entretien":[0,1,2.5,4],"echange":[0,1,2.5,4],"dialogue":[0,1,2.5,4],"lexique":[0,1,3,5],"morpho":[0,1,2.5,4],"phono":[0,1,2.5,4]}'::jsonb
    when 'A2' then '{"entretien":[0,1,2.5,4],"monologue":[0,1,2.5,4],"interaction":[0,1,2.5,4],"lexique":[0,1,3,5],"morpho":[0,1,2.5,4],"phono":[0,1,2.5,4]}'::jsonb
    when 'B1' then '{"entretien":[0,1,2.5,4],"interaction":[0,1,2.5,4],"point_de_vue":[0,1,2.5,4],"lexique":[0,1,3,5],"morpho":[0,1,2.5,4],"phono":[0,1,2.5,4]}'::jsonb
    when 'B2' then '{"monologue":[0,1,3,5],"interaction":[0,1,3,5],"lexique":[0,1,3,5],"morpho":[0,1,3,5],"phono":[0,1,3,5]}'::jsonb
    when 'C1' then '{"expose":[0,1,3,5],"entretien":[0,1,3,5],"lexique":[0,1,3,5],"morpho":[0,1,3,5],"phono":[0,1,3,5]}'::jsonb
  end
$$;
