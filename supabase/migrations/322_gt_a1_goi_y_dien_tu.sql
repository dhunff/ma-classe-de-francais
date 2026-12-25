-- Giáo trình A1 : câu điền từ không đủ ngữ cảnh để suy ra đáp án.
-- Hai cách chữa : thêm gợi ý trong ngoặc sau chỗ trống, hoặc nhận thêm đáp án cũng đúng.
-- Chỉ sửa câu còn nguyên đề và đáp án cũ, để không ghi đè câu giáo viên đã sửa tay.
update public.questions q
set prompt = v.de_moi,
    answer_key = jsonb_set(q.answer_key, '{accepted}', to_jsonb(v.da_moi))
from (values
  ('gta1cd5ktq09', 'Từ vựng và ngữ pháp. On achète un billet de train au ___ .', 'Từ vựng và ngữ pháp. On achète un billet de train au ___ . (quầy bán vé)', 'guichet', 'guichet'),
  ('gta1cd1ktq07', 'Từ vựng. Tạm biệt, mai gặp: ___', 'Từ vựng. Tạm biệt, mai gặp: ___', 'À demain', 'À demain|Au revoir, à demain'),
  ('gta1cd1ktq08', 'Từ vựng. Hỏi lại lịch sự: ___', 'Từ vựng. Hỏi lại lịch sự, xin người ta nhắc lại: ___', 'Pardon, vous pouvez répéter ?|Vous pouvez répéter ?|Pouvez-vous répéter ?|Vous pouvez répéter, s''il vous plaît ?|Pardon, vous pouvez répéter, s''il vous plaît ?|Pardon, pouvez-vous répéter ?', 'Pardon, vous pouvez répéter ?|Vous pouvez répéter ?|Pouvez-vous répéter ?|Vous pouvez répéter, s''il vous plaît ?|Pardon, vous pouvez répéter, s''il vous plaît ?|Pardon, pouvez-vous répéter ?|Pouvez-vous répéter, s''il vous plaît ?|Pardon, pouvez-vous répéter, s''il vous plaît ?|Est-ce que vous pouvez répéter ?|Est-ce que vous pouvez répéter, s''il vous plaît ?|Répétez, s''il vous plaît'),
  ('gta1cd2ktq03', 'Từ vựng. Le contraire de « paresseux » : ___ .', 'Từ vựng. Le contraire de « paresseux » : ___ .', 'travailleur', 'travailleur|actif'),
  ('gta1cd2np51q02', '___ grande.', '___ grande. (elle)', 'Elle est', 'Elle est'),
  ('gta1cd2np51q06', '___ italien.', '___ italien. (il)', 'Il est', 'Il est'),
  ('gta1cd2tv6q04', 'timide ≠ ___', 'timide ≠ ___ (hòa đồng)', 'sociable', 'sociable|ouvert|extraverti'),
  ('gta1cd2tv6q06', 'calme ≠ ___', 'calme ≠ ___ (hay bồn chồn, căng thẳng)', 'nerveux', 'nerveux|stressé|agité'),
  ('gta1cd2tv6q07', 'bavard ≠ ___', 'bavard ≠ ___ (ít nói)', 'silencieux', 'silencieux|discret|réservé'),
  ('gta1cd2tv6q08', 'drôle ≠ ___', 'drôle ≠ ___ (nghiêm túc)', 'sérieux', 'sérieux'),
  ('gta1cd2tv7q02', 'Elle donne toujours ses affaires aux autres. Elle est ___ .', 'Elle donne toujours ses affaires aux autres. Elle est ___ . (hào phóng)', 'généreuse', 'généreuse'),
  ('gta1cd2tv7q03', 'Il ne fait jamais ses devoirs, il dort. Il est ___ .', 'Il ne fait jamais ses devoirs, il dort. Il est ___ .', 'paresseux', 'paresseux|fainéant'),
  ('gta1cd2tv7q04', 'Elle n''aime pas parler aux personnes qu''elle ne connaît pas. Elle est ___ .', 'Elle n''aime pas parler aux personnes qu''elle ne connaît pas. Elle est ___ .', 'timide', 'timide|réservée'),
  ('gta1cd2tv7q05', 'Il fait rire tout le monde. Il est ___ .', 'Il fait rire tout le monde. Il est ___ .', 'drôle', 'drôle|amusant|comique|rigolo|marrant'),
  ('gta1cd2tv7q06', 'Sa chambre est toujours propre et rangée. Elle est ___ .', 'Sa chambre est toujours propre et rangée. Elle est ___ . (ngăn nắp)', 'ordonnée', 'ordonnée|organisée|soigneuse'),
  ('gta1cd2tv7q10', 'Elle n''a pas peur des chiens, des araignées, du noir. Elle est ___ .', 'Elle n''a pas peur des chiens, des araignées, du noir. Elle est ___ .', 'courageuse', 'courageuse|brave'),
  ('gta1cd3ol1q06', 'Ton amie Lucie fait du sport ___ samedi.', 'Ton amie Lucie fait du sport ___ samedi.', 'le', 'le|ce'),
  ('gta1cd4ktq01', 'Từ vựng và ngữ pháp. Le matin, je bois ___ café.', 'Từ vựng và ngữ pháp. Le matin, je bois ___ café.', 'du', 'du|un'),
  ('gta1cd4np12q10', 'Au marché, j''achète ___ légumes.', 'Au marché, j''achète ___ légumes.', 'des', 'des|les'),
  ('gta1cd4ol1q09', 'Je ne bois ___ café le soir.', 'Je ne bois ___ café le soir. (không bao giờ)', 'jamais de|pas de', 'jamais de|pas de'),
  ('gta1cd5ol1q08', 'Le samedi, je fais ___ courses au marché.', 'Le samedi, je fais ___ courses au marché.', 'les', 'les|des'),
  ('gta1cd5ol1q10', 'Tu bois ___ café le matin ?', 'Tu bois ___ café le matin ?', 'du', 'du|un'),
  ('gta1cd5ol1q15', 'Nous allons au cinéma ___ samedi soir.', 'Nous allons au cinéma ___ samedi soir. (thứ Bảy này)', 'ce', 'ce')
) as v(id, de_cu, de_moi, da_cu, da_moi)
where q.id = v.id
  and q.prompt = v.de_cu
  and q.answer_key->>'accepted' = v.da_cu;
