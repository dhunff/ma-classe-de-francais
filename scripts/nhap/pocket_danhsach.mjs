/* Danh sách mảnh lời đọc của các bài Nghe (Khối B + kiểm tra chặng) cho PocketTTS.
 *   node scripts/nhap/pocket_danhsach.mjs <thư mục làm việc>   ghi ds.json; tên mảnh trùng khoiB_nghe_audio.mjs để ghép bằng --giu */
import { writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { join } from "node:path";
const m = new Map();
for (const n of ["khoiB", "kiemTraChang"]) {
  const { AM_THANH } = await import(`./${n}_nghe.mjs`);
  for (const [id, kb] of Object.entries(AM_THANH)) for (const x of kb) if (Array.isArray(x)) {
    const k = x.join("|");
    if (!m.has(k)) m.set(k, { ten: `kb-manh-${createHash("sha1").update(k).digest("hex").slice(0, 10)}`, giong: x[0], chu: x[1], bai: [] });
    if (!m.get(k).bai.includes(id)) m.get(k).bai.push(id);
  }
}
writeFileSync(join(process.argv[2], "ds.json"), JSON.stringify([...m.values()], null, 1));
console.log(m.size, "mảnh");
