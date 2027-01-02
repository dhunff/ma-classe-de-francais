#!/usr/bin/env node
/* « Luyện thêm » của Giáo trình A1 (01/01/2027): bài thêm dưới bài tập của mỗi bài học, không bắt buộc.
 * Đọc bàn giao của Học thuật ở docs/_giao-trinh-a1/len-web/cd<N>/ (bai-tap.json, anh.json, anh/), rồi:
 *   node scripts/nhap/gt_a1_luyen_them.mjs --cd=5 --so=372
 *     → supabase/migrations/372_gt_a1_luyen_them_cd5_nhap.sql   bài tập dạng NHÁP, như gt_a1.mjs
 *     → src/content/giaoTrinh/a1/luyenThem/cd5.js               id bài theo bài học + ảnh kèm tác giả, giấy phép
 * Ảnh chép tay vào public/images/gt-a1/lt-cd<N>/. Thêm chủ đề: chạy lại với --cd khác rồi khai ở luyenThem/index.js.
 * « Luyện nghe » (nghe/cd1…cd9.json, 52 bài, mỗi bài một mp3): một lần cho cả chín chủ đề, không đụng các file cd<N>.js.
 *   node scripts/nhap/gt_a1_luyen_them.mjs --nghe --so=381        → migration 381 + luyenThem/nghe.js
 *   node scripts/nhap/gt_a1_luyen_them.mjs --nghe --tai            chỉ tải mp3 lên kho `nghe` (kb-<mã bài>.mp3) và so lại từng byte.
 *     GHI production, cần TTS_ADMIN_TOKEN; đổi âm thanh đã lên kho thì đặt tên mới (-v2), đừng ghi đè.
 * A2 (02/01/2027): thêm --cap=A2, cùng cách chạy. Nguồn docs/_giao-trinh-a1/len-web-a2/, ảnh public/images/gt-a2/lt-cd<N>/, mp3
 *   docs/_nghe-thu/a2-word/ + trường `audio` (tên mp3 khác mã bài), ra src/content/giaoTrinh/a2/luyenThem/.
 *   node scripts/nhap/gt_a1_luyen_them.mjs --cap=A2 --cd=5 --so=387
 * Id KHÔNG được vào BAI_TAP_A1, BAI_TAP_A2: danh sách đó quyết định học xong và chứng nhận. */
import fs from "node:fs";
import path from "node:path";
import { toRows } from "../../src/shared/exerciseMap.js";

const thamSo = (ten) => process.argv.find((x) => x.startsWith(`--${ten}=`))?.split("=")[1];
const CAP = thamSo("cap") || "A1", c = CAP.toLowerCase();   // « a1 », « a2 »: đầu mã bài học, thư mục
if (!["A1", "A2"].includes(CAP)) { console.error("DỪNG: --cap phải là A1 hoặc A2"); process.exit(1); }
const A2 = CAP === "A2", LENH = `scripts/nhap/gt_a1_luyen_them.mjs${A2 ? " --cap=A2" : ""}`;
const { moiBai } = await import(`../../src/content/giaoTrinh/${c}/index.js`);
const BAI_CHINH = (await import(`../../src/content/giaoTrinh/${c}/baiTap${CAP}.js`))[`BAI_TAP_${CAP}`];
const NGHE = process.argv.includes("--nghe"), TAI = process.argv.includes("--tai");
const cd = NGHE ? "nghe" : thamSo("cd"), so = TAI ? "000" : thamSo("so");
const loi = (m) => { console.error("DỪNG: " + m); process.exit(1); };
if ((!NGHE && !/^[1-9]$/.test(cd || "")) || (TAI && !NGHE) || !/^\d{3}$/.test(so || "")) loi("cần --cd=5 --so=372");
const nguon = `docs/_giao-trinh-a1/${A2 ? "len-web-a2" : "len-web"}/${NGHE ? "nghe" : "cd" + cd}`;
const docJson = (f) => JSON.parse(fs.readFileSync(path.join(nguon, f), "utf8"));
const BAI = NGHE ? [1, 2, 3, 4, 5, 6, 7, 8, 9].flatMap((n) => docJson(`cd${n}.json`).baiTap) : docJson("bai-tap.json").baiTap, ANH = NGHE ? [] : docJson("anh.json");
const tepNghe = (b) => path.join(A2 ? "docs/_nghe-thu/a2-word" : "docs/_nghe-thu/a1-luyen-them", b.audio);
const KHO_NGHE = "https://cdszvnuaibnnkrvynyck.supabase.co/storage/v1/object/public/nghe/", urlNghe = (b) => `${KHO_NGHE}kb-${b.id}.mp3`;
/* Bài Nghe có hình trong `van` (« Image 1 » đến « Image 5 »): màn Nghe không có cột văn bản trước khi nộp, nên mỗi hình
 * vào tài liệu riêng (`q.doc`) của đúng câu « Image N. … ». */
if (NGHE) for (const b of BAI.filter((x) => x.van)) {
  const hinh = new Map([...b.van.matchAll(/<strong>Image (\d+)<\/strong><br \/>(<img [^>]+>)/g)].map((m) => [m[1], m[2]]));
  for (const x of b.questions) { const n = x.prompt.match(/^Image (\d+)\./)?.[1]; if (!hinh.has(n)) loi("câu thiếu hình " + x.id); x.doc = hinh.get(n); hinh.delete(n); }
  if (hinh.size || b.van.replace(/<p>.*?<\/p>/g, "").trim()) loi("van còn nội dung ngoài hình " + b.id);
  delete b.van;
}

/* Bài tách riêng bản JR sau này mang mã cuối danh sách: đặt ngay sau bài TP cùng nội dung để thứ tự trong bài học không đổi. */
for (const [moi, goc] of [["gta2cd1lt46", "gta2cd1lt41"], ["gta2cd1lt47", "gta2cd1lt45"]]) {
  const i = BAI.findIndex((b) => b.id === moi);
  if (i < 0) continue;
  const [b] = BAI.splice(i, 1), g = BAI.findIndex((x) => x.id === goc);
  if (g < 0 || BAI[g].bai !== b.bai || BAI[g].dt !== "TP" || b.dt !== "JR") loi("không đặt được bài JR " + moi);
  BAI.splice(g + 1, 0, b);
}

/* Câu mở so với bài mẫu, không gọi AI. Chỉ các bài ghi ở đây mới nhờ AI chấm (tính lượt như bài viết khác). */
const CHAM_AI = new Set(["gta1cd5lt30", "gta1cd2lt38", "gta1cd3lt31", "gta1cd3lt32", "gta1cd4lt30", "gta1cd6lt32", "gta1cd6lt33", "gta1cd7lt30",
  "gta1cd7lt31", "gta1cd7lt32", "gta1cd8lt35", "gta1cd8lt36", "gta1cd9lt33", "gta1cd9lt34",
  "gta2cd1lt38", "gta2cd1lt39", "gta2cd2lt37", "gta2cd2lt38", "gta2cd2lt44", "gta2cd3lt29", "gta2cd3lt30", "gta2cd4lt28", "gta2cd4lt29", "gta2cd5lt27",
  "gta2cd5lt28", "gta2cd5lt34", "gta2cd6lt29", "gta2cd6lt30", "gta2cd7lt27", "gta2cd7lt28", "gta2cd7lt34", "gta2cd8lt28", "gta2cd8lt29", "gta2cd8lt35",
  "gta2cd9lt28", "gta2cd9lt29"]);
const TU_DO = ["open", "formulaire"];   // không có đáp án máy chấm: nộp xong so với bài mẫu

const maBai = new Set(moiBai().map((b) => b.ma)), idChinh = new Set(JSON.stringify(BAI_CHINH).match(/gta[12]\w+/g));
if (/—/.test(JSON.stringify([BAI, ANH]))) loi("có dấu gạch dài");
if (new Set(BAI.map((b) => b.id)).size !== BAI.length) loi("id bài trùng");
for (const b of BAI) {
  const soCd = NGHE ? b.id.match(/^gta[12]cd([1-9])ln/)?.[1] : cd;
  if (!new RegExp(`^gt${c}cd${soCd}${NGHE ? "ln" : "lt"}\\d\\d$`).test(b.id) || idChinh.has(b.id)) loi("id lạ hoặc trùng bài chính: " + b.id);
  if (!maBai.has(b.bai) || !b.bai.startsWith(`${c}-cd${soCd}-`)) loi(`${b.id}: không có bài học ${b.bai}`);
  if (NGHE && ((A2 ? !/^bai\/[\w.-]+\.mp3$/.test(b.audio) : b.audio !== `bai/${b.id}.mp3`) || !fs.existsSync(tepNghe(b)) || !b.loiNghe?.length || b.loiNghe.some((x) => x.length !== 2 || !x[1]))) loi("thiếu âm thanh hoặc lời nghe " + b.id);
  if (!NGHE && (b.audio || b.loiNghe)) loi("bài nghe phải dựng bằng --nghe: " + b.id);
  if (b.questions.some((x) => x.optionImages && x.optionImages.length !== x.options.length)) loi("số hình khác số phương án " + b.id);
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
for (const id of CHAM_AI) if (id.startsWith(`gt${c}cd${cd}lt`) && !BAI.some((b) => b.id === id && b.questions.every((x) => x.type === "open"))) loi("CHAM_AI lạ " + id);
if (NGHE && new Set(BAI.map((b) => b.audio)).size !== BAI.length) loi("một mp3 dùng cho hai bài");
const taiLieu = [...JSON.stringify(BAI).matchAll(/\/images\/[^"\\]+/g)].map((m) => m[0]);
for (const f of [...ANH.map((a) => a.src), ...taiLieu]) if (!fs.existsSync("public" + f)) loi("thiếu file " + f);
for (const a of ANH) if (!maBai.has(a.bai) || !a.tacGia || !a.giayPhep || !/^https:\/\//.test(a.link)) loi("ảnh thiếu nguồn " + a.src);

/* Lời giải « Đáp án: x. hai nơi… »: viết hoa đầu câu tiếng Việt; công thức tiếng Pháp (« de + le = du ») giữ nguyên. */
const vietHoa = (s) => s && s.replace(/^(Đáp án: .*?[.?!…]) (?!(?:de|du|des|à|au|aux|en|le|la|les|l'|un|une|je|tu|il|elle|on|nous|vous|ils|elles)[ ,'])(\p{Ll})/u, (_, a, c) => `${a} ${c.toUpperCase()}`);

if (TAI) {
  const doc = (t) => (fs.existsSync(t) ? Object.fromEntries(fs.readFileSync(t, "utf8").split(/\r?\n/).filter((l) => l.includes("=")).map((l) => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1).replace(/^["']|["']$/g, "").trim()])) : {});
  const env = { ...doc(".env"), ...doc(".env.local") }, token = process.env.TTS_ADMIN_TOKEN || env.TTS_ADMIN_TOKEN;
  if (!token) loi("thiếu TTS_ADMIN_TOKEN");
  for (const b of BAI) {
    const bin = fs.readFileSync(tepNghe(b));
    const giong = async () => { const t = await fetch(`${urlNghe(b)}?t=${Date.now()}`); return t.ok ? Buffer.from(await t.arrayBuffer()).equals(bin) : null; };
    const co = await giong();
    if (co === false) loi("kho đã có file KHÁC tên này, không ghi đè: " + b.id);
    if (co === null) {
      const t = await (await fetch(`${env.VITE_SUPABASE_URL}/functions/v1/tao-audio`, { method: "POST", headers: { apikey: env.VITE_SUPABASE_ANON_KEY, Authorization: `Bearer ${env.VITE_SUPABASE_ANON_KEY}`, "x-admin-token": token, "Content-Type": "application/json" }, body: JSON.stringify({ taiLen: true, ten: `kb-${b.id}`, base64: bin.toString("base64") }) })).json();
      if (!t.ok || t.url !== urlNghe(b)) loi(`${b.id}: ${JSON.stringify(t).slice(0, 200)}`);
      if (!(await giong())) loi("tải lên rồi mà đọc lại không khớp: " + b.id);
    }
    console.log(b.id, co ? "đã có" : "đã tải, khớp");
  }
  process.exit(0);
}

const q = (x) => (x == null ? "null" : "'" + String(x).replace(/'/g, "''").replace(/\n/g, "' || chr(10) || '") + "'");
const j = (x) => (x == null ? "null" : "'" + JSON.stringify(x).replace(/'/g, "''") + "'::jsonb");
const moc = Date.UTC(2027, 0, A2 ? 2 : 1, 12) + (NGHE ? 10 : Number(cd)) * 1e6;
const ra = [
  `-- ${so}: Giáo trình DELF ${CAP}. ${NGHE ? "« Luyện nghe » chín chủ đề" : `« Luyện thêm » Chủ đề ${cd}`} dạng NHÁP (sinh bởi ${LENH} ${NGHE ? "--nghe" : "--cd=" + cd} --so=${so}). Đừng sửa tay.`,
  "-- Học viên chưa thấy. Duyệt và xuất bản ở /admin/duyet-nhap; id cố định nên chạy lại không nhân đôi.",
  "begin;",
];
for (const [i, b] of BAI.entries()) {
  const mo = b.questions.every((x) => TU_DO.includes(x.type));
  if (!mo && b.questions.some((x) => TU_DO.includes(x.type))) loi("bài trộn câu tự do với câu chấm " + b.id);
  const ex = {
    id: b.id, title: `[NHÁP] ${b.ten}`, level: CAP, skills: [b.audio ? "Écoute" : b.ghiAm ? "Production orale" : mo ? "Production écrite" : b.van ? "Lecture" : "Grammaire"],
    audioUrl: b.audio ? urlNghe(b) : "", imageUrl: "", consigne: b.consigne ? `<p>${b.consigne}</p>` : "", readingText: b.van || "",
    questions: b.questions.map((x) => (x.explanation ? { ...x, explanation: vietHoa(x.explanation) } : x)),
    usageType: "assignment", targeted: true, assignedTo: ["__nhap__"], assignedClasses: [], assignedExtra: [], createdAt: moc + i * 1000,
    giaoTrinh: { cap: CAP, maBai: b.bai, doiTuong: b.dt || null }, ...(b.ghiAm ? { ghiAm: true } : {}), ...(mo && !CHAM_AI.has(b.id) ? { soMau: true } : {}),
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
  if (b.loiNghe) ra.push(`insert into public.loi_nghe (exercise_id, loi) values (${q(b.id)}, ${j(b.loiNghe.map(([giong, chu]) => ({ giong, chu })))}) on conflict (exercise_id) do nothing;`);
}
ra.push("commit;");
fs.writeFileSync(`supabase/migrations/${so}_gt_${c}_luyen_them_${NGHE ? "nghe" : "cd" + cd}_nhap.sql`, ra.join("\n") + "\n");

const bai = {};
for (const b of BAI) {
  const g = (bai[b.bai] ||= { TP: [], JR: [] });
  for (const d of ["TP", "JR"]) if (!b.dt || b.dt === d) g[d].push(b.id);
}
const anh = {};
for (const { bai: ma, ...a } of ANH) (anh[ma] ||= []).push(a);
fs.writeFileSync(`src/content/giaoTrinh/${c}/luyenThem/${NGHE ? "nghe" : "cd" + cd}.js`, `/* SINH BỞI ${LENH} ${NGHE ? "--nghe" : "--cd=" + cd}. Đừng sửa tay. */
export default ${JSON.stringify({ bai, anh }, null, 2)};
`);
console.error(`${BAI.length} bài, ${BAI.reduce((n, b) => n + b.questions.length, 0)} câu, ${ANH.length} ảnh.`);
