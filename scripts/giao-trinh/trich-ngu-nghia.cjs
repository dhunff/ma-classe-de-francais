// Trích ngữ nghĩa từ máy dựng Word: bỏ phần đầu (hàm trợ giúp docx) và phần cuối (Document),
// chạy phần nội dung với các hàm trợ giúp ghi sự kiện. node ngu-nghia.cjs <builder.js> <out.json>
const fs = require("fs");
const [, , builder, out] = process.argv;
let src = fs.readFileSync(builder, "utf8");

// Phần nội dung bắt đầu sau dòng định nghĩa W2..W4 và kết thúc trước « const doc = new Document ».
const dau = src.indexOf("const W2 = ");
src = src.slice(src.indexOf("\n", dau) + 1, src.indexOf("const doc = new Document"));
// Bỏ các định nghĩa trợ giúp riêng của chương để dùng bản ghi sự kiện bên dưới.
const bo = [/^const EX = .*$/m, /^const DLG = .*$/m, /^const ANS = \{\};.*$/m, /^const A = .*$/m];
for (const r of bo) src = src.replace(r, "");

const ev = [];
const P = (x) => ev.push({ k: "p", x });
const H1 = (x) => ev.push({ k: "h1", x });
const H2 = (x) => ev.push({ k: "h2", x });
const H3 = (x) => ev.push({ k: "h3", x });
const B = (x, lvl = 0) => ev.push({ k: "b", x, lvl });
const N = (x, ref) => ev.push({ k: "n", x, ref });
const BR = () => ev.push({ k: "br" });
const NOTE = (label, x) => ev.push({ k: "note", label, x });
let nCount = 0;
const newList = () => "n" + (++nCount);
const T = (head, rows) => ev.push({ k: "table", head, rows: rows.map((r) => r.map(String)) });
const EX = (title, instr, items) => ev.push({ k: "ex", title, instr, items });
const DLG = (lines) => ev.push({ k: "dlg", lines });
const A = (key, x) => ev.push({ k: "ans", key, x });
const W2 = [], W3 = [], W4 = [];
class Rec { constructor(o) { this.o = o; } }
const kids = { push: () => ev.push({ k: "raw" }) };
const Paragraph = Rec, TextRun = Rec, PageBreak = Rec;
const HeadingLevel = {}, AlignmentType = {}, ShadingType = {}, BorderStyle = {};

const fn = new Function("P", "H1", "H2", "H3", "B", "N", "BR", "NOTE", "newList", "T", "EX", "DLG", "A", "W2", "W3", "W4", "kids", "Paragraph", "TextRun", "PageBreak", "HeadingLevel", "AlignmentType", "ShadingType", "BorderStyle", "ANS",
  src + "\n;return typeof ANS0 !== 'undefined' ? ANS0 : null;");
const ans0 = fn(P, H1, H2, H3, B, N, BR, NOTE, newList, T, EX, DLG, A, W2, W3, W4, kids, Paragraph, TextRun, PageBreak, HeadingLevel, AlignmentType, ShadingType, BorderStyle, {});
if (ans0) ans0.forEach(([key, x]) => ev.push({ k: "ans0", key, x }));
fs.writeFileSync(out, JSON.stringify(ev, null, 1));
const dem = {}; ev.forEach((e) => (dem[e.k] = (dem[e.k] || 0) + 1));
console.error(out, JSON.stringify(dem));
