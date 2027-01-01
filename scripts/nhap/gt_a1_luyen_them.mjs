#!/usr/bin/env node
/* « Luyện thêm » của Giáo trình A1 (01/01/2027): bài thêm dưới bài tập của mỗi bài học, không bắt buộc.
 * Đọc bàn giao của Học thuật ở docs/_giao-trinh-a1/len-web/cd<N>/ (bai-tap.json, anh.json, anh/), rồi:
 *   node scripts/nhap/gt_a1_luyen_them.mjs --cd=5 --so=372
 *     → supabase/migrations/372_gt_a1_luyen_them_cd5_nhap.sql   bài tập dạng NHÁP, như gt_a1.mjs
 *     → src/content/giaoTrinh/a1/luyenThem/cd5.js               id bài theo bài học + ảnh kèm tác giả, giấy phép
 * Ảnh chép tay vào public/images/gt-a1/lt-cd<N>/. Thêm chủ đề: chạy lại với --cd khác rồi khai ở luyenThem/index.js.
 * Id KHÔNG được vào BAI_TAP_A1: danh sách đó quyết định học xong và chứng nhận. */
import fs from "node:fs";
import path from "node:path";
import { toRows } from "../../src/shared/exerciseMap.js";
import { moiBai } from "../../src/content/giaoTrinh/a1/index.js";
import { BAI_TAP_A1 } from "../../src/content/giaoTrinh/a1/baiTapA1.js";

const thamSo = (ten) => process.argv.find((x) => x.startsWith(`--${ten}=`))?.split("=")[1];
const cd = thamSo("cd"), so = thamSo("so");
const loi = (m) => { console.error("DỪNG: " + m); process.exit(1); };
if (!/^[1-9]$/.test(cd || "") || !/^\d{3}$/.test(so || "")) loi("cần --cd=5 --so=372");
const nguon = `docs/_giao-trinh-a1/len-web/cd${cd}`;
const docJson = (f) => JSON.parse(fs.readFileSync(path.join(nguon, f), "utf8"));
const BAI = docJson("bai-tap.json").baiTap, ANH = docJson("anh.json");

/* Câu mở so với bài mẫu, không gọi AI. Chỉ các bài ghi ở đây mới nhờ AI chấm (tính lượt như bài viết khác). */
const CHAM_AI = new Set(["gta1cd5lt30", "gta1cd2lt38", "gta1cd3lt31", "gta1cd3lt32", "gta1cd4lt30", "gta1cd6lt32", "gta1cd6lt33", "gta1cd7lt30",
  "gta1cd7lt31", "gta1cd7lt32", "gta1cd8lt35", "gta1cd8lt36", "gta1cd9lt33", "gta1cd9lt34"]);
const TU_DO = ["open", "formulaire"];   // không có đáp án máy chấm: nộp xong so với bài mẫu

const maBai = new Set(moiBai().map((b) => b.ma)), idChinh = new Set(JSON.stringify(BAI_TAP_A1).match(/gta1\w+/g));
if (/—/.test(JSON.stringify([BAI, ANH]))) loi("có dấu gạch dài");
if (new Set(BAI.map((b) => b.id)).size !== BAI.length) loi("id bài trùng");
for (const b of BAI) {
  if (!new RegExp(`^gta1cd${cd}lt\\d\\d$`).test(b.id) || idChinh.has(b.id)) loi("id lạ hoặc trùng bài chính: " + b.id);
  if (!maBai.has(b.bai) || !b.bai.startsWith(`a1-cd${cd}-`)) loi(`${b.id}: không có bài học ${b.bai}`);
  for (const q of b.questions) {
    if (!q.id.startsWith(b.id)) loi("id câu lạ " + q.id);
    if (q.type === "qcm" && !q.options?.[q.answer]) loi("đáp án QCM " + q.id);
    if (q.type === "fill" && (!q.accepted || (q.prompt.match(/_{3,}/g) || []).length > 1)) loi("câu điền " + q.id);
    if (q.type === "apparier" && q.items.some((x) => !q.choix.some((c) => c.id === q.answers[x.id]))) loi("câu nối " + q.id);
    if (TU_DO.includes(q.type) && !q.model) loi("thiếu bài mẫu " + q.id);
    if (q.type === "formulaire" && (!q.champs?.length || q.champs.some((c) => !c.id || !c.nhan))) loi("phiếu thiếu ô " + q.id);
    if (q.type === "open") { delete q.accepted; delete q.explanation; }   // câu mở chỉ so mẫu, không chấm chuỗi
    if (q.heSo !== undefined && !(Number.isInteger(q.heSo * 2) && q.heSo > 0)) loi("hệ số lạ " + q.id);
    if (!["qcm", "fill", "apparier", "open", "formulaire"].includes(q.type)) loi("dạng câu lạ " + q.id);
  }
}
/* Máy chấm chỉ nhận heSo NGUYÊN (diemCau), 1,5 lặng lẽ thành 1: bài có hệ số lẻ thì nhân đôi mọi câu, tỉ lệ giữ nguyên. */
for (const b of BAI) if (b.questions.some((x) => x.heSo && !Number.isInteger(x.heSo))) for (const x of b.questions) x.heSo = (x.heSo ?? 1) * 2;
for (const id of CHAM_AI) if (id.startsWith(`gta1cd${cd}lt`) && !BAI.some((b) => b.id === id && b.questions.every((x) => x.type === "open"))) loi("CHAM_AI lạ " + id);
const taiLieu = [...JSON.stringify(BAI).matchAll(/\/images\/[^"\\]+/g)].map((m) => m[0]);
for (const f of [...ANH.map((a) => a.src), ...taiLieu]) if (!fs.existsSync("public" + f)) loi("thiếu file " + f);
for (const a of ANH) if (!maBai.has(a.bai) || !a.tacGia || !a.giayPhep || !/^https:\/\//.test(a.link)) loi("ảnh thiếu nguồn " + a.src);

/* Lời giải « Đáp án: x. hai nơi… »: viết hoa đầu câu tiếng Việt; công thức tiếng Pháp (« de + le = du ») giữ nguyên. */
const vietHoa = (s) => s && s.replace(/^(Đáp án: .*?[.?!…]) (?!(?:de|du|des|à|au|aux|en|le|la|les|l'|un|une|je|tu|il|elle|on|nous|vous|ils|elles)[ ,'])(\p{Ll})/u, (_, a, c) => `${a} ${c.toUpperCase()}`);

const q = (x) => (x == null ? "null" : "'" + String(x).replace(/'/g, "''").replace(/\n/g, "' || chr(10) || '") + "'");
const j = (x) => (x == null ? "null" : "'" + JSON.stringify(x).replace(/'/g, "''") + "'::jsonb");
const moc = Date.UTC(2027, 0, 1, 12) + Number(cd) * 1e6;
const ra = [
  `-- ${so}: Giáo trình DELF A1. « Luyện thêm » Chủ đề ${cd} dạng NHÁP (sinh bởi scripts/nhap/gt_a1_luyen_them.mjs --cd=${cd} --so=${so}). Đừng sửa tay.`,
  "-- Học viên chưa thấy. Duyệt và xuất bản ở /admin/duyet-nhap; id cố định nên chạy lại không nhân đôi.",
  "begin;",
];
for (const [i, b] of BAI.entries()) {
  const mo = b.questions.every((x) => TU_DO.includes(x.type));
  if (!mo && b.questions.some((x) => TU_DO.includes(x.type))) loi("bài trộn câu tự do với câu chấm " + b.id);
  const ex = {
    id: b.id, title: `[NHÁP] ${b.ten}`, level: "A1", skills: [b.ghiAm ? "Production orale" : mo ? "Production écrite" : b.van ? "Lecture" : "Grammaire"],
    audioUrl: "", imageUrl: "", consigne: b.consigne ? `<p>${b.consigne}</p>` : "", readingText: b.van || "",
    questions: b.questions.map((x) => (x.explanation ? { ...x, explanation: vietHoa(x.explanation) } : x)),
    usageType: "assignment", targeted: true, assignedTo: ["__nhap__"], assignedClasses: [], assignedExtra: [], createdAt: moc + i * 1000,
    giaoTrinh: { cap: "A1", maBai: b.bai, doiTuong: b.dt || null }, ...(b.ghiAm ? { ghiAm: true } : {}), ...(mo && !CHAM_AI.has(b.id) ? { soMau: true } : {}),
  };
  const { exRow, qRows } = toRows(ex, "assignment");
  exRow.store = "assignment";
  if (exRow.meta.giaoTrinh?.maBai !== b.bai || !!exRow.meta.soMau !== !!ex.soMau) loi("meta bị rơi " + b.id);
  const cot = Object.keys(exRow);
  const gt = cot.map((k) => (k === "meta" ? j(exRow[k]) : Array.isArray(exRow[k]) ? `array[${exRow[k].map(q).join(",")}]::text[]` : typeof exRow[k] === "number" ? exRow[k] : q(exRow[k])));
  const dong = qRows.map((x) => `(${q(x.id)}, ${q(x.exercise_id)}, ${x.ord}, ${q(x.type)}, ${q(x.prompt)}, ${j(x.payload)}, ${j(x.answer_key)}, ${q(x.explanation)})`).join(",\n  ");
  if (qRows.some((x) => /"(answer|answers|accepted|model)"/.test(JSON.stringify(x.payload)))) loi("đáp án lọt vào payload " + b.id);
  ra.push(`insert into public.exercises (${cot.join(", ")}) values (${gt.join(", ")}) on conflict (id) do nothing;`);
  ra.push(`insert into public.questions (id, exercise_id, ord, type, prompt, payload, answer_key, explanation) values\n  ${dong}\non conflict (id) do nothing;`);
}
ra.push("commit;");
fs.writeFileSync(`supabase/migrations/${so}_gt_a1_luyen_them_cd${cd}_nhap.sql`, ra.join("\n") + "\n");

const bai = {};
for (const b of BAI) {
  const g = (bai[b.bai] ||= { TP: [], JR: [] });
  for (const d of ["TP", "JR"]) if (!b.dt || b.dt === d) g[d].push(b.id);
}
const anh = {};
for (const { bai: ma, ...a } of ANH) (anh[ma] ||= []).push(a);
fs.writeFileSync(`src/content/giaoTrinh/a1/luyenThem/cd${cd}.js`, `/* SINH BỞI scripts/nhap/gt_a1_luyen_them.mjs --cd=${cd}. Đừng sửa tay. */
export default ${JSON.stringify({ bai, anh }, null, 2)};
`);
console.error(`${BAI.length} bài, ${BAI.reduce((n, b) => n + b.questions.length, 0)} câu, ${ANH.length} ảnh.`);
