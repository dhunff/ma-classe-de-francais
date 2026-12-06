/* npm run check:sukien — sự kiện học tập (06/12, Phần A bước 3, migration 240).
 *  1. Danh sách loại ở JS (LOAI_SU_KIEN) khớp CHECK của bảng VÀ bộ lọc trong ghi_su_kien.
 *  2. Mọi lời gọi ghiSuKien trong src dùng loại có thật và chỉ đưa vào du_lieu các khoá
 *     trong danh sách cho phép (số đếm, mã): không bao giờ chữ học sinh gõ. */
import fs from "node:fs";
import path from "node:path";

let pass = 0, fail = 0;
/* Đọc LOAI_SU_KIEN bằng văn bản: suKien.js import supabase (cần import.meta.env), không chạy được trong node. */
const nguonJs = fs.readFileSync("src/shared/suKien.js", "utf8");
const LOAI_SU_KIEN = [...(nguonJs.match(/LOAI_SU_KIEN = \[([^\]]*)\]/)?.[1] ?? "").matchAll(/"([a-z_]+)"/g)].map((x) => x[1]);
const la = (dk, ten) => { if (dk) pass++; else { fail++; console.log(`  ✗ ${ten}`); } };

const sql = fs.readFileSync("supabase/migrations/240_su_kien_hoc.sql", "utf8")
  .split(/\r?\n/).map((d) => d.replace(/--.*$/, "")).join("\n");
const dsTrong = (re) => { const m = sql.match(re); return m ? [...m[1].matchAll(/'([a-z_]+)'/g)].map((x) => x[1]).sort() : null; };
const jsDs = [...LOAI_SU_KIEN].sort().join(",");
const checkDs = dsTrong(/su_kien_hoc_loai_hop_le check \(loai in\s*\(([^)]*)\)/);
const hamDs = dsTrong(/where loai in \(([^)]*)\)/);
la(checkDs && checkDs.join(",") === jsDs, `CHECK của bảng khớp LOAI_SU_KIEN (${checkDs})`);
la(hamDs && hamDs.join(",") === jsDs, `bộ lọc ghi_su_kien khớp LOAI_SU_KIEN (${hamDs})`);

const KHOA_DU_LIEU = new Set(["lan", "nguon", "da_lam", "giay", "het_gio", "cau", "so_luot", "loai", "so_muc", "so_dung"]);  // 3 khoá sau: « Ôn hôm nay » (loại mục, số mục, số đúng; số đếm, không chữ)
const tep = [];
const duyet = (d) => { for (const f of fs.readdirSync(d, { withFileTypes: true })) {
  const p = path.join(d, f.name);
  if (f.isDirectory()) duyet(p); else if (/\.(jsx?|mjs)$/.test(f.name) && !p.endsWith("suKien.js")) tep.push(p);
} };
duyet("src");
let soGoi = 0;
for (const p of tep) {
  const s = fs.readFileSync(p, "utf8");
  for (const m of s.matchAll(/ghiSuKien\(\s*"([a-z_]+)"([^;]*?)\);/g)) {
    soGoi++;
    la(LOAI_SU_KIEN.includes(m[1]), `${p}: loại lạ « ${m[1]} »`);
    const du = m[2].match(/duLieu:\s*\{([^}]*)\}/);
    if (du) for (const k of du[1].matchAll(/([a-z_]+)\s*:/g)) la(KHOA_DU_LIEU.has(k[1]), `${p}: khoá du_lieu ngoài danh sách « ${k[1]} »`);
  }
}
la(soGoi >= 7, `có đủ chỗ gắn sự kiện (đếm được ${soGoi})`);

console.log(`check:sukien ${pass} đạt, ${fail} hỏng`);
if (fail) process.exit(1);
