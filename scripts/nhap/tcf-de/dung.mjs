/* Dựng và kiểm đề TCF Canada + TCF Pháp từ tcf-de/deNN_{doc,nghe,khac}.mjs (từ Đề 2).
 * Canada lấy đủ 39 câu Nghe, Đọc; Pháp lấy 29 câu trong số đó (3 A1, 5 A2, 7 B1, 7 B2, 5 C1, 2 C2), thêm 18 câu Cấu trúc.
 *   node scripts/nhap/tcf-de/dung.mjs 2 --xem tep.html    kiểm rồi ghi trang đọc duyệt (không đụng database) */
import { writeFileSync } from "node:fs";
import { MUC, rutTP } from "./khuon.mjs";
const so = Number(process.argv[2]), NN = String(so).padStart(2, "0");
const [{ CE }, { CO }, { MS, PE, PO }] = await Promise.all(["doc", "nghe", "khac"].map((x) => import(`./de${NN}_${x}.mjs`)));
const mucCua = MUC.flatMap(([m, n]) => Array(n).fill(m));
const loi = [], chu = (h) => String(h || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
const kiem = (ten, ds, n, nguon) => {
  const vt = [0, 0, 0, 0];
  if (ds.length !== n) loi.push(`${ten}: ${ds.length} câu, cần ${n}`);
  ds.forEach((q, i) => {
    const o = `${ten} ${i + 1}`; vt[q.answer]++;
    if (q.options.length !== 4 || !(q.answer in q.options)) loi.push(`${o}: lựa chọn hỏng`);
    if (q.options[0] && new Set(q.options).size !== 4) loi.push(`${o}: lựa chọn trùng`);
    if (!q.explanation) loi.push(`${o}: thiếu giải thích`);
    for (const m of q.explanation.matchAll(/«\s*([^»]+?)\s*»/g)) if (nguon && m[1].length >= 8 && !chu(nguon(q)).includes(m[1].replace(/\.$/, ""))) loi.push(`${o}: trích « ${m[1]} » không có trong bài`);
    if (q.options[0]) { const dai = q.options.map((x) => x.length), d = dai[q.answer]; q._dai = d === Math.max(...dai) && d > 1.5 * [...dai].sort((a, b) => b - a)[1]; }
  });
  if (Math.max(...vt) > ds.length * 0.45) loi.push(`${ten}: đáp án dồn ${vt.join("/")}`);
  console.error(`${ten}: ${ds.length} câu, A/B/C/D ${vt.join("/")}, đáp án dài lộ liễu: ${ds.filter((q) => q._dai).length}`);
};
kiem("Nghe Canada", CO, 39, (q) => q.model); kiem("Nghe Pháp", rutTP(CO), 29, (q) => q.model);
kiem("Đọc Canada", CE, 39, (q) => q.doc); kiem("Đọc Pháp", rutTP(CE), 29, (q) => q.doc); kiem("Cấu trúc", MS, 18);
if (/—/.test(JSON.stringify([CO, CE, MS, PE, PO]))) loi.push("Có dấu « — »");
if (new Set(CE.map((q) => chu(q.doc))).size !== 39 || new Set(CO.map((q) => q.model)).size !== 39) loi.push("Có câu trùng");
console.error(`Nghe: ${CO.reduce((n, q) => n + q.doan.reduce((m, s) => m + s.chu.length, 0), 0)} ký tự cần thu, 39 tệp dùng chung hai đề.`);
if (loi.length) { console.error("LỖI:\n" + loi.join("\n")); process.exit(1); }
console.error("Kiểm đạt.");
const k = process.argv.indexOf("--xem");
if (k > 0) {
  const tp = new Set([...rutTP(CO), ...rutTP(CE)]), A = "ABCD", xd = (s) => s.replace(/\n/g, "<br>");
  const cau = (q, i, co) => `<section><h3>Câu ${i + 1}${mucCua[i] && co ? ` · ${mucCua[i]}` : ""}${co && !tp.has(q) ? " · chỉ Canada" : ""}</h3>${q.anh ? `<img src="${q.anh}" alt="">` : ""}${q.doc ? `<div class="bai">${q.doc}</div>` : ""}${q.model ? `<div class="bai">${xd(q.model)}</div>` : ""}${q.doc || !co ? `<p><b>${q.prompt}</b></p>` : ""}${q.options[0] ? `<ol type="A">${q.options.map((o, n) => `<li${n === q.answer ? ' class="dung"' : ""}>${o}</li>`).join("")}</ol>` : ""}<p class="gt">Đáp án ${A[q.answer]}. ${q.explanation}</p></section>`;
  const vn = (t, x) => `<h2>${t} · Viết</h2>${PE[x].map((q) => `<div class="bai">${xd(q.prompt)}</div>`).join("")}<h2>${t} · Nói</h2>${PO[x].flat().map((s) => `<div class="bai"><b>${s.ma}</b> ${s.html}</div>`).join("")}`;
  writeFileSync(process.argv[k + 1], `<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>TCF Đề ${so}: bản duyệt</title><style>body{font:17px/1.6 Lexend,system-ui,sans-serif;max-width:760px;margin:24px auto;padding:0 16px;color:#1c2333}h2{margin-top:48px;border-bottom:2px solid #2563eb}h3{margin:28px 0 6px;color:#2563eb}.bai{background:#f3f6fc;border-radius:12px;padding:10px 16px;margin:8px 0}.dung{font-weight:700;color:#067647}.gt{color:#4b5565}img{max-width:220px}nav a{margin-right:14px}</style><h1>TCF Đề ${so}: bản duyệt</h1><p>Canada dùng cả 39 câu Nghe và 39 câu Đọc. Pháp dùng 29 câu trong số đó, cộng 18 câu Cấu trúc. Chữ xanh đậm là đáp án đúng.</p><nav><a href="#doc">Đọc</a><a href="#nghe">Nghe</a><a href="#ms">Cấu trúc</a><a href="#vn">Viết, Nói</a></nav><h2 id="doc">Đọc</h2>${CE.map((q, i) => cau(q, i, 1)).join("")}<h2 id="nghe">Nghe (lời sẽ thu âm)</h2>${CO.map((q, i) => cau(q, i, 1)).join("")}<h2 id="ms">Cấu trúc ngôn ngữ (chỉ TCF Pháp)</h2>${MS.map((q, i) => cau(q, i, 0)).join("")}<div id="vn">${vn("TCF Canada", "ca")}${vn("TCF Pháp", "tp")}</div></html>`);
  console.error("Đã ghi", process.argv[k + 1]);
}
