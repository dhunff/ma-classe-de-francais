/* Sinh migration nạp bản NHÁP gợi ý từ scripts/goi-y/nhap-lo<N>.json.
 * node scripts/goi-y/sinh-sql.mjs nhap-lo1.json 260
 * Nạp ở trạng thái 'nhap' (học sinh không thấy) và KHÔNG đè gợi ý đã có (giáo viên có thể đã sửa, đã duyệt).
 * Từ chối nếu bước nào lộ đáp án hoặc sai khuôn. */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buocLoDapAn, kiemBuoc } from "../../src/shared/goiY.js";

const dir = path.dirname(fileURLToPath(import.meta.url));
const [tep, so] = process.argv.slice(2);
if (!tep || !so) { console.error("Cách dùng: node scripts/goi-y/sinh-sql.mjs nhap-lo1.json 260"); process.exit(1); }
const lo = JSON.parse(fs.readFileSync(path.join(dir, tep), "utf8"));
const q = (s) => "'" + String(s).replace(/'/g, "''") + "'";
const dong = [];
for (const c of lo.cau) {
  const k = kiemBuoc(c.buoc);
  if (k.loi) throw new Error(`${c.id}: ${k.loi}`);
  const i = buocLoDapAn(k.sach, c.dapAn);
  if (i >= 0) throw new Error(`${c.id}: bước ${i + 1} chứa đáp án`);
  dong.push(`  (${q(c.id)}, ${q(JSON.stringify(k.sach))}::jsonb, 'nhap', 'ai_nhap')`);
}
const ten = path.basename(tep, ".json").replace(/^nhap-/, "");
const sql = `-- ${so} · Bản NHÁP gợi ý ${ten} (sinh bởi scripts/goi-y/sinh-sql.mjs từ ${tep}). Đừng sửa tay.
-- ${lo.ghi_chu}
-- Trạng thái 'nhap': học sinh không thấy tới khi giáo viên duyệt ở /professeur/goi-y.
-- Chỉ nạp câu còn tồn tại; không đè gợi ý đã có.
insert into public.goi_y_cau (question_id, buoc, trang_thai, nguon)
select v.question_id, v.buoc, v.trang_thai, v.nguon from (values
${dong.join(",\n")}
) v(question_id, buoc, trang_thai, nguon)
where exists (select 1 from public.questions q where q.id = v.question_id)
on conflict (question_id) do nothing;
`;
const ra = path.join(dir, "..", "..", "supabase", "migrations", `${so}_goi_y_nhap_${ten.replace(/-/g, "_")}.sql`);
fs.writeFileSync(ra, sql);
console.log(`Đã ghi ${path.relative(process.cwd(), ra)} (${dong.length} câu)`);
