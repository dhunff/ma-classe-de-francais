/* Giáo trình DELF B1: bài tập và đóng vai dạng NHÁP (28/12/2026). Nội dung ở scripts/nhap/gtB1/*.mjs, soạn
 * thẳng cho web (không qua Word như gt_a1.mjs); id CỐ ĐỊNH gtb1….
 *   node scripts/nhap/gt_b1.mjs --ids                          ghi baiTapB1.js và dichDeB1.js
 *   node scripts/nhap/gt_b1.mjs --chi=b1-p0,b1-cd1 --so=351    in migration
 *   node scripts/nhap/gt_b1.mjs --xem                          in để đọc soát */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { toRows } from "../../src/shared/exerciseMap.js";
import { themBienThe } from "./bienTheGT.mjs";
import p0 from "./gtB1/p0.mjs";
import cd1 from "./gtB1/cd1.mjs";
import cd2 from "./gtB1/cd2.mjs";
import cd3 from "./gtB1/cd3.mjs";
import { DONG_VAI } from "./gtB1/dongVai.mjs";

const GOC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
let exId = "", soCau = 0;
const qid = () => `${exId}q${String(++soCau).padStart(2, "0")}`;
const bam = (s) => [...s].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0, 7);
const loiGiai = (dung, chu) => `Réponse : ${dung}${/[.!?]$/.test(dung) ? "" : "."}${chu ? " " + chu : ""}`;

/* Vị trí đáp án đúng đi vòng theo id bài + số câu nên chia đều A, B, C và không đổi giữa các lần chạy. */
const q = (prompt, dung, sai, chu) => {
  const id = qid(), n = sai.length + 1, k = (bam(exId) + soCau * 2 + (soCau >> 2)) % n;
  const options = [...sai]; options.splice(k, 0, dung);
  // Vrai / Faux giữ thứ tự quen thuộc.
  if (n === 2 && options.includes("Vrai")) options.sort().reverse();
  return { id, type: "qcm", prompt, options, answer: options.indexOf(dung), explanation: loiGiai(dung, chu) };
};
/* dungY: chỉ nhận đúng các cách viết đã ghi (câu bắt đổi dạng: biến thể tự thêm có thể chính là câu gốc). */
const d = (prompt, dap, chu, dungY = false) => {
  const ds = [...new Set((dungY ? dap.split("|") : themBienThe(prompt, dap.split("|"))).map((x) => x.trim()).filter(Boolean))];
  return { id: qid(), type: "fill", prompt, accepted: ds.join("|"), explanation: loiGiai(dap.split("|")[0], chu) };
};
const v = (prompt, model) => ({ id: qid(), type: "open", prompt, ...(model ? { model } : {}) });
const g = (prompt, items, choix, dap) => {
  const id = qid();
  const I = items.map((texte, i) => ({ id: `${id}i${i + 1}`, texte })), C = choix.map((texte, i) => ({ id: `${id}k${i + 1}`, texte }));
  if (dap.length !== I.length || new Set(dap).size !== dap.length || dap.some((x) => !C[x])) throw new Error("Ghép lệch: " + id);
  return { id, type: "apparier", prompt, items: I, choix: C, answers: Object.fromEntries(I.map((x, k) => [x.id, C[dap[k]].id])) };
};

/* Bảng OUI/NON (Đọc bài 1 của DELF B1): cột = tài liệu, hàng = tiêu chí; dapAn là một chuỗi O/N cho mỗi tài liệu. */
const b = (prompt, taiLieu, tieuChi, dapAn, chu) => {
  const id = qid();
  if (dapAn.length !== taiLieu.length || dapAn.some((x) => x.length !== tieuChi.length || /[^ON]/.test(x))) throw new Error("Bảng lệch: " + id);
  const colonnes = taiLieu.map((titre, i) => ({ id: `d${i + 1}`, titre })), criteres = tieuChi.map((texte, i) => ({ id: `c${i + 1}`, texte }));
  const answers = {};
  criteres.forEach((cr, r) => colonnes.forEach((co, k) => { answers[`${cr.id}_${co.id}`] = dapAn[k][r] === "O" ? "OUI" : "NON"; }));
  return { id, type: "tableau", prompt, colonnes, criteres, answers, explanation: chu };
};

const BAI = [];
const them = (b) => { exId = b.id; soCau = 0; BAI.push({ ...b, questions: b.cau() }); };
for (const nap of [p0, cd1, cd2, cd3]) nap({ them, q, d, v, g, b });
export { BAI };

const KHUNG = await import("../../src/content/giaoTrinh/b1/index.js");
const maBai = new Map(KHUNG.moiBai().map((b) => [b.ma, b]));
const loi = [], idGap = new Set(), tenGap = new Set();
for (const b of BAI) {
  if (idGap.has(b.id)) loi.push("Trùng id " + b.id); idGap.add(b.id);
  if (tenGap.has(b.ten)) loi.push("Trùng tên " + b.ten); tenGap.add(b.ten);
  if (!/^gtb1[a-z0-9]+$/.test(b.id)) loi.push("Id lạ " + b.id);
  const bh = maBai.get(b.bai);
  if (!bh) loi.push(`${b.id}: không có bài học ${b.bai}`);
  else if (bh.doiTuong && bh.doiTuong !== b.dt) loi.push(`${b.id}: đối tượng khác bài học`);
  if (!Array.isArray(b.consigne) || b.consigne.length !== 2) loi.push(b.id + ": consigne phải có [Pháp, Việt]");
  if (JSON.stringify(b).includes("—")) loi.push(b.id + ": có « — »");
  if (b.ghiAm && b.questions.some((x) => x.type !== "open")) loi.push(b.id + ": bài ghi âm có câu không phải open");
  const de = new Set();
  for (const x of b.questions) {
    if (!x.prompt) loi.push(x.id + ": thiếu đề");
    if (de.has(x.prompt + (x.options || ""))) loi.push(x.id + ": trùng đề"); de.add(x.prompt + (x.options || ""));
    if (x.type === "qcm" && (new Set(x.options).size !== x.options.length || x.options.length < 2)) loi.push(x.id + ": phương án trùng hoặc thiếu");
    if (x.type === "fill" && (x.prompt.match(/_{3,}/g) || []).length !== 1 && !/\?\s*(\([^)]*\))?$/.test(x.prompt)) loi.push(`${x.id}: phải có đúng một chỗ trống: ${x.prompt}`);
    if (x.type === "fill" && x.accepted.split("|").some((o) => o.length > 6 && x.prompt.startsWith(o))) loi.push(`${x.id}: chép lại câu gốc cũng được điểm`);
    // Bài viết đòi N từ thì bài mẫu phải đủ N từ (đếm theo khoảng trắng như DELF).
    const n = x.type === "open" && +x.prompt.match(/\((\d+) mots minimum\)/)?.[1];
    if (n && x.model.split(/\s+/).filter((t) => /[\p{L}\d]/u.test(t)).length < n) loi.push(`${x.id}: bài mẫu thiếu từ`);
  }
}
const xl = BAI.find((b) => b.id === "gtb1p0xl");
if (xl.questions.length !== 40) loi.push(`Bài xếp lớp có ${xl.questions.length} câu, phải 40`);
const theAI = new Set(KHUNG.moiBai().flatMap((b) => b.khoi.filter((k) => k.loai === "dongVaiAI").map((k) => k.id)));
for (const x of theAI) if (!DONG_VAI.some((b) => b.id === x)) loi.push("Thiếu thẻ vai AI " + x);
for (const b of DONG_VAI) { if (!theAI.has(b.id)) loi.push("Thẻ vai không gắn bài nào " + b.id); if (/—/.test(JSON.stringify(b))) loi.push(b.id + ": có « — »"); }
if (loi.length) { console.error(loi.join("\n")); process.exit(1); }

const thamSo = (ten) => process.argv.find((x) => x.startsWith(`--${ten}=`))?.split("=")[1];
const dong = (x) => `${x.id} [${x.type}] ${x.prompt}\n    ${x.type === "qcm" ? x.options.map((o, i) => (i === x.answer ? `*${o}*` : o)).join(" / ") : x.accepted || x.model || JSON.stringify(x.answers)}`;
if (process.argv.includes("--xem")) {
  for (const b of BAI) console.log(`\n## ${b.id} ${b.ten} (${b.bai}${b.dt ? " " + b.dt : ""})\n${b.questions.map(dong).join("\n")}`);
} else if (process.argv.includes("--ids")) {
  const theoBai = {};
  for (const b of BAI) (theoBai[b.bai] ||= { chung: [], TP: [], JR: [] })[b.dt || "chung"].push(b.id);
  const ra = {};
  for (const [ma, x] of Object.entries(theoBai)) ra[ma] = maBai.get(ma).doiTuong || (!x.TP.length && !x.JR.length) ? [...x.chung, ...x.TP, ...x.JR] : { TP: [...x.TP, ...x.chung], JR: [...x.JR, ...x.chung] };
  fs.writeFileSync(path.join(GOC, "src/content/giaoTrinh/b1/baiTapB1.js"), `/* SINH BỞI scripts/nhap/gt_b1.mjs --ids: id bài tập theo mã bài học. Đừng sửa tay.\n * Bài chưa xuất bản không có trong kho luyện tập nên bị lọc, bài học coi như chỉ có phần đọc. */\nexport const BAI_TAP_B1 = ${JSON.stringify(ra, null, 2)};\n`);
  const cap = [...new Map([...BAI.map((b) => b.consigne), ...DONG_VAI.map((b) => b.consigne)].map((c) => [c[0], c])).values()];
  fs.writeFileSync(path.join(GOC, "src/content/dichDeB1.js"), `/* SINH BỞI scripts/nhap/gt_b1.mjs --ids: lời dẫn tiếng Pháp của Giáo trình B1 và bản dịch cho nút « Dịch lời dẫn ». Đừng sửa tay. */\nexport const CAP_B1 = [\n${cap.map((c) => "  " + JSON.stringify(c) + ",").join("\n")}\n];\n`);
  console.error(`Đã ghi ${BAI.length} bài, ${cap.length} lời dẫn`);
} else {
  const s = (x) => (x == null ? "null" : "'" + String(x).replace(/'/g, "''") + "'");
  const j = (x) => (x == null ? "null" : s(JSON.stringify(x)) + "::jsonb");
  const chi = thamSo("chi")?.split(","), so = thamSo("so");
  if (!chi || !so) { console.error("Cần --chi=b1-p0,b1-cd1 và --so=<số migration>"); process.exit(1); }
  const hang = (r) => { r.store = "assignment"; const c = Object.keys(r); return [c.join(", "), c.map((k) => (k === "meta" ? j(r[k]) : Array.isArray(r[k]) ? `array[${r[k].map(s).join(",")}]::text[]` : typeof r[k] === "number" ? r[k] : s(r[k]))).join(", ")]; };
  const chung = { level: "B1", audioUrl: "", imageUrl: "", usageType: "assignment", targeted: true, assignedClasses: [], assignedExtra: [] };
  const moc = Date.UTC(2026, 11, 28, 12);
  const ra = [`-- ${so}: Giáo trình DELF B1, bài tập ${chi.join(", ")} dạng NHÁP + thẻ đóng vai AI (sinh bởi scripts/nhap/gt_b1.mjs). Đừng sửa tay.`, "-- Duyệt và xuất bản ở /admin/duyet-nhap; id cố định nên chạy lại không nhân đôi.", "begin;"];
  let nB = 0, nC = 0;
  for (const [i, b] of BAI.entries()) {
    if (!chi.some((c) => b.bai.startsWith(c + "-"))) continue;
    const chiViet = b.questions.every((x) => x.type === "open");
    const { exRow, qRows } = toRows({ ...chung, id: b.id, title: `[NHÁP] ${b.ten}`, skills: [b.audio ? "Écoute" : b.ghiAm ? "Production orale" : chiViet ? "Production écrite" : b.van ? "Lecture" : "Grammaire"],
      consigne: `<p>${b.consigne[0]}</p>`, readingText: b.van || "", questions: b.questions, assignedTo: ["__nhap__"], createdAt: moc + i * 1000,
      giaoTrinh: { cap: "B1", maBai: b.bai, doiTuong: b.dt || null }, ...(b.ghiAm ? { ghiAm: true } : {}), ...(b.bocThe ? { bocThe: b.bocThe } : {}), ...(b.timeLimit ? { timeLimit: b.timeLimit } : {}), ...(b.audio ? { audioUrl: b.audio } : {}) }, "assignment");
    if (b.audio) exRow.meta.audioGoc = b.audio;   // file đã có lời dẫn: đừng ghép thêm
    if (exRow.meta.giaoTrinh?.maBai !== b.bai) throw new Error("meta.giaoTrinh bị rơi");
    const [cot, gt] = hang(exRow);
    ra.push(`insert into public.exercises (${cot}) values (${gt}) on conflict (id) do nothing;`);
    ra.push(`insert into public.questions (id, exercise_id, ord, type, prompt, payload, answer_key, explanation) values\n  ${qRows.map((x) => `(${s(x.id)}, ${s(x.exercise_id)}, ${x.ord}, ${s(x.type)}, ${s(x.prompt)}, ${j(x.payload)}, ${j(x.answer_key)}, ${s(x.explanation)})`).join(",\n  ")}\non conflict (id) do nothing;`);
    if (b.loiNghe) ra.push(`insert into public.loi_nghe (exercise_id, loi) values (${s(b.id)}, ${j(b.loiNghe.map(([giong, chu]) => ({ giong, chu })))}) on conflict (exercise_id) do nothing;`);
    nB++; nC += qRows.length;
  }
  for (const [i, b] of DONG_VAI.entries()) {
    if (!chi.some((c) => b.id.startsWith("gtdv-" + c.replace("-", "") + "-"))) continue;
    const { exRow } = toRows({ ...chung, id: b.id, title: `Đóng vai: ${b.ten}`, skills: ["Production orale"], consigne: `<p>${b.consigne[0]}</p>`, readingText: b.the, questions: [], assignedTo: ["__giao_trinh__"], createdAt: moc + i * 1000, giamKhao: "nhap_vai", dongVaiGT: true, soLuot: b.soLuot || 7 }, "assignment");
    if (exRow.meta.dongVaiGT !== true) throw new Error("meta đóng vai bị rơi");
    const [cot, gt] = hang(exRow);
    ra.push(`insert into public.exercises (${cot}) values (${gt})\n  on conflict (id) do update set consigne = excluded.consigne, reading_text = excluded.reading_text, meta = excluded.meta, title = excluded.title;`);
  }
  ra.push("commit;");
  process.stdout.write(ra.join("\n") + "\n");
  const Q = BAI.flatMap((b) => b.questions.filter((x) => x.type === "qcm" && x.options.length === 3));
  console.error(`${nB} bài, ${nC} câu; vị trí đáp án A/B/C: ${[0, 1, 2].map((k) => Q.filter((x) => x.answer === k).length).join("/")}; đáp án dài nhất một mình: ${Math.round(100 * Q.filter((x) => x.options.every((o, i) => i === x.answer || o.length < x.options[x.answer].length)).length / Q.length)} %`);
}
