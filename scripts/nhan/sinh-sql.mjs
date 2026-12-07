/* Sinh migration ghi nhãn NHÁP (Claude gắn) từ scripts/nhan/lo<N>.json.
 *   node scripts/nhan/sinh-sql.mjs lo1.json 266
 * JSON: { ghi_chu, cau: [{ id, diem: [mã…], cap?, lech?, ghi_chu? }] }
 * · diem: 1 đến 2 mã trong src/shared/diemKienThuc.js.
 * · cap: chỉ khi câu lệch trình độ bài (kèm lech: true và ghi_chu giải thích).
 * Từ chối lô sai luật (kiemLo.mjs). Không đè dòng giáo viên đã sửa hay duyệt. */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { kiemLoNhan, sqlLoNhan } from "./kiemLo.mjs";

const dir = path.dirname(fileURLToPath(import.meta.url));
const [tep, so] = process.argv.slice(2);
if (!tep || !so) { console.error("Cách dùng: node scripts/nhan/sinh-sql.mjs lo1.json 266"); process.exit(1); }
const lo = JSON.parse(fs.readFileSync(path.join(dir, tep), "utf8"));
const loi = kiemLoNhan(lo);
if (loi.length) { console.error(loi.join("\n")); process.exit(1); }
const { ten, sql } = sqlLoNhan(lo, tep, so);
const ra = path.join(dir, "..", "..", "supabase", "migrations", ten);
fs.writeFileSync(ra, sql);
console.log(`Đã ghi ${path.relative(process.cwd(), ra)} (${lo.cau.length} câu)`);
