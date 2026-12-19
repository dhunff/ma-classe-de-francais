-- 293 (19/12/2026, chủ dự án): câu điền mà đáp án là CON SỐ thì ô gõ bật bàn phím số và ẩn thanh dấu
-- tiếng Pháp. Học sinh không đọc được answer_key (022), nên ghi kết quả luật vào payload.kieuSo.
-- Luật khớp laDapAnSo() ở src/shared/questions.js: vế đầu của accepted là số, không vế nào có khoảng trắng.
-- Đo 19/12: 28 câu (bỏ 2 câu bài phiếu nhận « 2 nuits », « un fils »). Cờ chỉ nói đáp án là số, điều
-- đề bài vốn đã cho thấy, không lộ đáp án.
-- Lùi: update public.questions set payload = payload - 'kieuSo' where payload ? 'kieuSo';
update public.questions
set payload = coalesce(payload, '{}'::jsonb) || '{"kieuSo": true}'::jsonb
where type = 'fill'
  and split_part(answer_key->>'accepted', '|', 1) ~ '^\s*\d+([.,]\d+)?\s*$'
  and not exists (
    select 1 from unnest(string_to_array(answer_key->>'accepted', '|')) v
    where btrim(v) ~ '\s'
  );
