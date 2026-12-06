/* npm run check:hientrang — bản kiểm kê hiện trạng Phần B (06/12, docs/phan-tich-B-hien-trang.md).
 *  1. Mỗi bảng, cột nêu ở cột « Nguồn » của bảng mục 1 có xuất hiện trong ít nhất một migration.
 *  2. Mỗi tham chiếu `đường/dẫn:dòng` trong bảng mục 1 trỏ tới file có thật, dòng không vượt độ dài file.
 *  3. Ba file SQL đo của Phần B chỉ đọc: không insert/update/delete/alter/drop/truncate/create/grant,
 *     và không chọn cột email (quy tắc: chỉ in số đếm).
 *  4. Bản phân tích không có dấu « — ».
 * Không gọi database. */
import fs from "node:fs";

let pass = 0, fail = 0;
const la = (dk, ten) => { if (dk) pass++; else { fail++; console.log(`  ✗ ${ten}`); } };

const DOC = "docs/phan-tich-B-hien-trang.md";
const doc = fs.readFileSync(DOC, "utf8");

// Bảng mục 1: các dòng bắt đầu bằng « | ` » nằm giữa tiêu đề « ## 1. » và « ## 2. ».
const i1 = doc.indexOf("## 1."), i2 = doc.indexOf("## 2.");
la(i1 >= 0 && i2 > i1, "bản phân tích có mục 1 và mục 2");
const dongBang = doc.slice(i1, i2).split(/\r?\n/).filter((d) => d.startsWith("| `"));
la(dongBang.length >= 15, `bảng mục 1 có ít nhất 15 nguồn (đang có ${dongBang.length})`);

// 1. Tên bảng, cột trong cột « Nguồn ».
const MIG = fs.readdirSync("supabase/migrations").filter((f) => f.endsWith(".sql"))
  .map((f) => fs.readFileSync(`supabase/migrations/${f}`, "utf8")).join("\n");
for (const d of dongBang) {
  const nguon = d.split("|")[1];
  for (const [, ten] of nguon.matchAll(/`([^`]+)`/g)) {
    if (ten.includes("(") || ten.includes(" ")) continue; // tên RPC có ngoặc, ghi chú
    for (const phan of ten.split(".")) {
      la(new RegExp(`\\b${phan.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`).test(MIG), `« ${phan} » (từ ${ten}) có trong migration`);
    }
  }
}

// 2. Tham chiếu file:dòng.
let soThamChieu = 0;
for (const d of dongBang) {
  for (const [, file, dong] of d.matchAll(/`((?:src|supabase|scripts)\/[^`:]+):(\d+)`/g)) {
    soThamChieu++;
    const co = fs.existsSync(file);
    la(co, `${file} tồn tại`);
    if (co) {
      const n = fs.readFileSync(file, "utf8").split(/\r?\n/).length;
      la(Number(dong) >= 1 && Number(dong) <= n, `${file}:${dong} nằm trong file (${n} dòng)`);
    }
  }
}
la(soThamChieu >= 20, `bảng mục 1 có ít nhất 20 tham chiếu file:dòng (đang có ${soThamChieu})`);

// 3. SQL đo chỉ đọc, không chọn email.
for (const f of ["scripts/do-hien-trang-B.sql", "scripts/do-nhan-ky-nang.sql", "scripts/do-diem-yeu-B.sql"]) {
  la(fs.existsSync(f), `${f} tồn tại`);
  if (!fs.existsSync(f)) continue;
  const sql = fs.readFileSync(f, "utf8").split(/\r?\n/).map((d) => d.replace(/--.*$/, "")).join("\n").toLowerCase();
  la(!/\b(insert|update|delete|alter|drop|truncate|create|grant|revoke)\b/.test(sql), `${f} không có lệnh ghi`);
  la(!/\bemail\b/.test(sql), `${f} không chọn cột email`);
  la(doc.includes(f), `${f} được nêu trong Phụ lục`);
}

// 4. Không dùng « — ».
la(!doc.includes("—"), "bản phân tích không có dấu « — »");

console.log(`check:hientrang: ${pass} đạt, ${fail} hỏng`);
process.exit(fail ? 1 : 0);
