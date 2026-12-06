/* npm run check:nguyentac — bản phân tích nguyên tắc sư phạm Phần C (06/12, docs/phan-tich-C-nguyen-tac.md).
 *  1. Mỗi nguyên tắc C1 đến C6 ở mục 1 trích ít nhất một tác giả có trong Tài liệu tham khảo, và mỗi
 *     mục tham khảo có DOI hoặc đường dẫn http.
 *  2. Mỗi tham chiếu `đường/dẫn:dòng` ở bảng mục 2 trỏ tới file có thật, dòng không vượt độ dài file.
 *  3. scripts/do-nguyen-tac-C.sql chỉ đọc và không chọn cột email.
 *  4. Ngưỡng T6 ghi ở mục 4 khớp mucT6 trong src/shared/chiSo.js (đổi một bên mà quên bên kia là đỏ).
 *  5. Luật thiết kế L1 đến L10 đủ, mỗi luật có cột nguồn không rỗng.
 *  6. Không có dấu « — ».
 * Không gọi database. */
import fs from "node:fs";
import { mucT6 } from "../src/shared/chiSo.js";

let pass = 0, fail = 0;
const la = (dk, ten) => { if (dk) pass++; else { fail++; console.log(`  ✗ ${ten}`); } };

const DOC = "docs/phan-tich-C-nguyen-tac.md";
const doc = fs.readFileSync(DOC, "utf8");
const muc = (dau, cuoi) => { const a = doc.indexOf(dau), b = cuoi ? doc.indexOf(cuoi, a + 1) : doc.length; return a < 0 ? "" : doc.slice(a, b < 0 ? doc.length : b); };

// 1. Nguồn cho từng nguyên tắc.
const tk = muc("## Tài liệu tham khảo", "## Phụ lục");
const dongTk = tk.split(/\r?\n/).filter((d) => /^[A-ZÀ-Ỹ][^\s,]+, [A-Z]\./.test(d));
la(dongTk.length >= 10, `Tài liệu tham khảo có ít nhất 10 mục (đang có ${dongTk.length})`);
for (const d of dongTk) la(/https?:\/\//.test(d), `mục tham khảo có DOI/đường dẫn: ${d.slice(0, 40)}…`);
const hoTk = dongTk.map((d) => d.split(",")[0].trim());
const m1 = muc("## 1.", "## 2.");
for (let i = 1; i <= 6; i++) {
  const khoi = m1.slice(m1.indexOf(`### C${i}.`), i < 6 ? m1.indexOf(`### C${i + 1}.`) : m1.length);
  la(khoi.length > 0, `mục 1 có C${i}`);
  la(hoTk.some((ho) => khoi.includes(ho)), `C${i} trích ít nhất một tác giả có trong Tài liệu tham khảo`);
}

// 2. Tham chiếu file:dòng ở mục 2.
const m2 = muc("## 2.", "## 3.");
let soThamChieu = 0;
for (const [, file, dong] of m2.matchAll(/`((?:src|supabase|scripts)\/[^`:]+):(\d+)`/g)) {
  soThamChieu++;
  const co = fs.existsSync(file);
  la(co, `${file} tồn tại`);
  if (co) {
    const n = fs.readFileSync(file, "utf8").split(/\r?\n/).length;
    la(Number(dong) >= 1 && Number(dong) <= n, `${file}:${dong} nằm trong file (${n} dòng)`);
  }
}
la(soThamChieu >= 10, `bảng mục 2 có ít nhất 10 tham chiếu file:dòng (đang có ${soThamChieu})`);

// 3. SQL chỉ đọc.
const F = "scripts/do-nguyen-tac-C.sql";
const sql = fs.readFileSync(F, "utf8").split(/\r?\n/).map((d) => d.replace(/--.*$/, "")).join("\n").toLowerCase();
la(!/\b(insert|update|delete|alter|drop|truncate|create|grant|revoke)\b/.test(sql), `${F} không có lệnh ghi`);
la(!/\bemail\b/.test(sql), `${F} không chọn cột email`);
la(doc.includes(F), `${F} được nêu trong Phụ lục`);

// 4. Ngưỡng T6 khớp chiSo.js.
const m4 = muc("## 4.", "## 5.");
const kho = m4.match(/khó dưới (0\.\d+)/), de = m4.match(/dễ trên (0\.\d+)/);
la(!!kho && !!de, "mục 4 ghi ngưỡng « khó dưới x » và « dễ trên y »");
if (kho && de) {
  const k = Number(kho[1]), d = Number(de[1]);
  la(mucT6({ ti_le: k - 0.001 }) === "kho" && mucT6({ ti_le: k + 0.001 }) === "vua", `mucT6 đổi từ khó sang vừa ở ${k}`);
  la(mucT6({ ti_le: d + 0.001 }) === "de" && mucT6({ ti_le: d - 0.001 }) === "vua", `mucT6 đổi từ vừa sang dễ ở ${d}`);
}

// 5. Luật thiết kế.
const m3 = muc("## 3.", "## 4.");
for (let i = 1; i <= 10; i++) {
  const d = m3.split(/\r?\n/).find((x) => x.startsWith(`| L${i} |`));
  la(!!d, `có luật L${i}`);
  if (d) la((d.split("|")[3] ?? "").trim().length > 0, `luật L${i} có cột nguồn`);
}

// 6. Không dùng « — ».
la(!doc.includes("—"), "bản phân tích không có dấu « — »");

console.log(`check:nguyentac: ${pass} đạt, ${fail} hỏng`);
process.exit(fail ? 1 : 0);
