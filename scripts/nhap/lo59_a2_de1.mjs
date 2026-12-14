/* Lô 59 (14/12/2026): đưa phần Nghe + Đọc của « DELF A2 · Đề 1 » về đúng khung đề DELF A2 format mới
 * (theo chủ dự án). Nội dung: lo59_a2_de1_noi_dung.mjs.
 *
 * Trước: Nghe 5 bài (4, 4, 5, 6, 6 câu), Đọc 3 bài (9, 8, 8 câu), mọi câu 3 đến 4 phương án, không có bài ghép.
 * Sau  : Nghe 4 bài (6, 6, 6 câu + ghép 4 hội thoại với 6 tình huống), Đọc 4 bài (ghép 6 tài liệu với 8 người,
 *        rồi 6, 6, 6 câu; bài cuối có Vrai/Faux), mọi câu trắc nghiệm 3 phương án.
 *
 * Sửa thẳng bài cũ (giữ id bài, cập nhật câu theo `ord`, thêm câu còn thiếu, xoá câu thừa: câu trả lời cũ của
 * câu bị xoá mất theo, như lô 39). Bài Đọc 1 là bài MỚI (kho exam). Bài Nghe thứ 5 (nhapmur4rwiy014) rời khỏi đề,
 * KHÔNG xoá bài (lượt thi cũ trỏ tới). Vrai/Faux là qcm hai phương án cố định như mọi bài A2 (lô 32).
 *
 *   node scripts/nhap/lo59_a2_de1.mjs --kiem    chỉ kiểm
 *   node scripts/nhap/lo59_a2_de1.mjs           kiểm + ghi migration phần Đọc và cấu trúc đề (không cần token)
 *   node scripts/nhap/lo59_a2_de1.mjs --nghe    thêm phần Nghe: HỎI token TTS, dựng file kiểu phòng thi, ghi migration */
import { readFileSync, writeFileSync, mkdtempSync, readdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { toRows } from "../../src/shared/exerciseMap.js";
import { noiDung } from "./lo59_a2_de1_noi_dung.mjs";

const DE_ID = "4f857895-d91d-4ace-8e7a-af21c955ad32";
const BO_KHOI_DE = "nhapmur4rwiy014";          // bài Nghe thứ 5 cũ
const CHI_KIEM = process.argv.includes("--kiem"), LAM_NGHE = process.argv.includes("--nghe");

let hat = 20261214;
const nn = () => ((hat = (hat * 1103515245 + 12345) % 2147483648) / 2147483648);
const q = (prompt, dung, sai, explanation) => {
  const o = [dung, ...sai].map((x, i) => ({ x, d: i === 0 }));
  for (let i = o.length - 1; i > 0; i--) { const k = Math.floor(nn() * (i + 1)); [o[i], o[k]] = [o[k], o[i]]; }
  return { type: "qcm", prompt, options: o.map((y) => y.x), answer: o.findIndex((y) => y.d), explanation };
};
const v = (prompt, dung, explanation) => ({ type: "qcm", vf: true, prompt, options: ["Vrai", "Faux"], answer: dung ? 0 : 1, explanation });
let dem = 0;
const ghep = (prompt, items, choix, dap, explanation) => {
  const I = items.map((texte, k) => ({ id: `l59i${dem}_${k}`, texte })), C = choix.map((texte, k) => ({ id: `l59c${dem}_${k}`, texte }));
  dem++;
  return { type: "apparier", prompt, items: I, choix: C, answers: Object.fromEntries(I.map((x, k) => [x.id, C[dap[k]].id])), explanation };
};
const DE = noiDung({ q, v, ghep });

/* Xáo lại khi đáp án QCM 3 phương án dồn một vị trí (giữ hạt cố định). */
const xao = (c) => { const dung = c.options[c.answer], o = [...c.options];
  for (let i = o.length - 1; i > 0; i--) { const k = Math.floor(nn() * (i + 1)); [o[i], o[k]] = [o[k], o[i]]; }
  c.options = o; c.answer = o.indexOf(dung); };
for (const b of [...DE.CO, ...DE.CE]) {
  const qs = b.cau.filter((c) => c.type === "qcm" && !c.vf);
  for (let lan = 0; lan < 50 && qs.length >= 3 && Math.max(...[0, 1, 2].map((k) => qs.filter((c) => c.answer === k).length)) > Math.ceil(qs.length / 2); lan++) qs.forEach(xao);
}

/* ── Kiểm ── */
const chuan = (s) => String(s).replace(/<[^>]+>/g, " ").toLowerCase().replace(/[’]/g, "'").replace(/\s+/g, " ").trim();
const loi = [];
let dai = 0, tong = 0;
const KHUNG = { CO: ["qqqqqq", "qqqqqq", "qqqqqq", "g"], CE: ["g", "qqqqqq", "qqqqqq", null] };
const kiem = (ten, b, van, kieu) => {
  const thuc = b.cau.map((c) => (c.type === "apparier" ? "g" : c.vf ? "v" : "q")).join("");
  if (kieu && thuc !== kieu) loi.push(`${ten}: khung ${thuc}, cần ${kieu}`);
  if (!kieu && (thuc.length !== 6 || !thuc.includes("v") || !thuc.includes("q"))) loi.push(`${ten}: bài báo cần 6 câu có cả QCM lẫn Vrai/Faux (${thuc})`);
  for (const [i, c] of b.cau.entries()) {
    const t = `${ten} câu ${i + 1}`;
    for (const m of (c.explanation || "").matchAll(/«\s*([^»]+?)\s*»/g)) for (const manh of m[1].split("…").map((x) => x.trim()).filter((x) => x.length >= 4))
      if (!chuan(van).includes(chuan(manh))) loi.push(`${t}: « ${manh} » không có trong bài`);
    if (!/«/.test(c.explanation || "")) loi.push(`${t}: lời giải không trích nguyên văn`);
    if (c.type === "apparier") {
      const dich = Object.values(c.answers);
      if (new Set(dich).size !== dich.length) loi.push(`${t}: hai mục ghép cùng một đích`);
      if (c.choix.length - c.items.length !== 2) loi.push(`${t}: phải thừa đúng hai lựa chọn`);
      continue;
    }
    if (c.vf) continue;
    if (c.options.length !== 3 || new Set(c.options).size !== 3) loi.push(`${t}: phương án hỏng`);
    const dd = c.options.map((x) => x.length), lon = Math.max(...dd);
    tong++; if (dd[c.answer] === lon && dd.filter((x) => x === lon).length === 1) dai++;
  }
  const da = b.cau.filter((c) => c.type === "qcm" && !c.vf).map((c) => c.answer);
  if (da.length >= 3 && Math.max(...[0, 1, 2].map((k) => da.filter((x) => x === k).length)) > Math.ceil(da.length / 2)) loi.push(`${ten}: đáp án dồn một vị trí`);
};
DE.CO.forEach((b, k) => kiem(`Nghe ${k + 1}`, b, b.doan.map((x) => x.chu).join(" "), KHUNG.CO[k]));
DE.CE.forEach((b, k) => kiem(`Đọc ${k + 1}`, b, b.readingText, KHUNG.CE[k]));
if (JSON.stringify(DE).includes("—")) loi.push("Còn dấu gạch dài");
if (dai / tong > 0.4) loi.push(`Đáp án đúng là phương án dài nhất ở ${Math.round((dai / tong) * 100)} % câu (ngưỡng 40 %)`);
if (loi.length) { console.error("LỖI:\n" + loi.join("\n")); process.exit(1); }
console.error(`Kiểm xong: ${tong} câu 3 phương án, đáp án đúng dài nhất ở ${Math.round((dai / tong) * 100)} % câu.`);
for (const b of [...DE.CO, ...DE.CE]) console.error(`  ${b.title}: ${b.cau.map((c) => (c.type === "apparier" ? "ghép" : c.vf ? "VF" : "ABC"[c.answer])).join(" ")}`);
if (CHI_KIEM) process.exit(0);

/* ── SQL ── */
const s = (x) => (x == null ? "null" : "'" + String(x).replace(/'/g, "''").replace(/\n/g, "' || chr(10) || '") + "'");
const j = (x) => (x == null ? "null" : s(JSON.stringify(x)) + "::jsonb");
const chung = { usageType: "practice", targeted: false, assignedTo: [], assignedClasses: [], assignedExtra: [], createdAt: 1 };
const cauRa = (id, cau) => cau.map(({ vf, ...c }, i) => ({ ...c, id: `${id}_l59_${i}` }));
const dongCau = (qRows) => qRows.map((x) => `(${s(x.id)}, ${s(x.exercise_id)}, ${x.ord}, ${s(x.type)}, ${s(x.prompt)}, ${j(x.payload)}, ${j(x.answer_key)}, ${s(x.explanation)})`).join(",\n  ");
/* Bài cũ: cập nhật theo ord, chèn ord còn thiếu, xoá ord thừa. */
const sqlBai = (ex, dat) => {
  const { qRows } = toRows(ex, "exam");
  for (const r of qRows) if ("answer" in r.payload || "answers" in r.payload) throw new Error("Đáp án lọt vào payload: " + ex.id);
  const vals = dongCau(qRows);
  return `-- ${ex.id}\nupdate public.exercises set ${Object.entries(dat).map(([k, x]) => `${k} = ${x}`).join(", ")} where id = ${s(ex.id)};
update public.questions q set type = v.type, prompt = v.prompt, payload = v.payload, answer_key = v.answer_key, explanation = v.explanation
from (values\n  ${vals}\n) as v(id, exercise_id, ord, type, prompt, payload, answer_key, explanation)
where q.exercise_id = v.exercise_id and q.ord = v.ord;
insert into public.questions (id, exercise_id, ord, type, prompt, payload, answer_key, explanation)
select v.* from (values\n  ${vals}\n) as v(id, exercise_id, ord, type, prompt, payload, answer_key, explanation)
where not exists (select 1 from public.questions q where q.exercise_id = v.exercise_id and q.ord = v.ord);
delete from public.questions where exercise_id = ${s(ex.id)} and ord > ${Math.max(...qRows.map((x) => x.ord))};`;
};
const ds = () => readdirSync("supabase/migrations").filter((f) => /^\d+_.*\.sql$/.test(f));
const soMoi = (duoi) => { const f = ds(); const cu = f.find((x) => x.endsWith(duoi)); return cu ? Number(cu.split("_")[0]) : Math.max(...f.map((x) => Number(x.split("_")[0]))) + 1; };
const BO_META = "(meta - 'explications' - 'vocabulaire')";

/* ── Phần Đọc + cấu trúc đề ── */
{
  const ra = [];
  const [moi, ...cu] = DE.CE;
  const exMoi = { ...chung, id: moi.id, title: moi.title, level: "A2", skills: ["Lecture"], consigne: moi.consigne, readingText: moi.readingText, questions: cauRa(moi.id, moi.cau) };
  const { exRow, qRows } = toRows(exMoi, "exam");
  const cot = Object.keys(exRow);
  const gt = cot.map((k) => (k === "meta" ? j(exRow[k]) : Array.isArray(exRow[k]) ? `array[${exRow[k].map(s).join(",")}]::text[]` : typeof exRow[k] === "number" || typeof exRow[k] === "boolean" ? String(exRow[k]) : s(exRow[k])));
  ra.push(`-- ${moi.id} (bài mới)\ninsert into public.exercises (${cot.join(", ")}) values (${gt.join(", ")}) on conflict (id) do nothing;
insert into public.questions (id, exercise_id, ord, type, prompt, payload, answer_key, explanation) values\n  ${dongCau(qRows)}\non conflict (id) do nothing;`);
  for (const b of cu) ra.push(sqlBai({ ...chung, id: b.id, title: b.title, level: "A2", skills: ["Lecture"], consigne: b.consigne, readingText: b.readingText, questions: cauRa(b.id, b.cau) },
    { title: s(b.title), consigne: s(b.consigne), reading_text: s(b.readingText), meta: BO_META }));
  /* Cấu trúc đề: bỏ Nghe 5 khỏi đề, Đọc 1 mới đứng đầu khối CE (mang đồng hồ + điểm), rồi thư, chương trình, bài báo. */
  const E = s(DE_ID);
  ra.push(`-- Cấu trúc đề
delete from public.exam_sections where exam_id = ${E} and exercise_id = ${s(BO_KHOI_DE)};
insert into public.exam_sections (exam_id, code, exercise_id, minutes, points, ord)
select ${E}, 'CE', ${s(moi.id)}, minutes, points, 4 from public.exam_sections where exam_id = ${E} and exercise_id = 'nhapmuqwmabx00m' and points > 0
on conflict do nothing;
update public.exam_sections set points = 0, minutes = (select minutes from public.exam_sections where exam_id = ${E} and exercise_id = 'nhapmur4rwiz016'), ord = 6
where exam_id = ${E} and exercise_id = 'nhapmuqwmabx00m';
update public.exam_sections set ord = 5 where exam_id = ${E} and exercise_id = 'nhapmur4rwiz016';
update public.exam_sections set ord = 7 where exam_id = ${E} and exercise_id = 'nhapmur4rwiy015';`);
  const so = soMoi("_a2_de1_doc_format_moi.sql"), tep = `supabase/migrations/${so}_a2_de1_doc_format_moi.sql`;
  writeFileSync(tep, `-- ${so} (14/12/2026, lô 59): « DELF A2 · Đề 1 », phần ĐỌC theo khung đề DELF A2 format mới (4 bài: ghép 6 tài liệu với 8 người, rồi 6, 6, 6 câu, bài cuối có Vrai/Faux),
-- và bỏ bài Nghe thứ 5 (${BO_KHOI_DE}) khỏi đề (bài vẫn còn trong kho). Sinh bởi scripts/nhap/lo59_a2_de1.mjs. Chạy lại an toàn.
-- Câu trả lời cũ của câu bị xoá (ord thừa) mất theo câu.\n` + ra.join("\n\n") + "\n");
  console.error(`Đã ghi ${tep}.`);
}
if (!LAM_NGHE) { console.error("Phần Nghe chưa làm: chạy lại với --nghe (máy sẽ hỏi token)."); process.exit(0); }

/* ── Phần Nghe ── */
const env = Object.fromEntries(readFileSync(".env", "utf8").split(/\r?\n/).filter((l) => l.includes("=")).map((l) => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1)]));
const URL_FN = `${env.VITE_SUPABASE_URL}/functions/v1/tao-audio`, ANON = env.VITE_SUPABASE_ANON_KEY;
const hoiToken = () => new Promise((xong) => {
  process.stderr.write("Dán token TTS rồi nhấn Enter (chữ không hiện): ");
  const vao = process.stdin; let chu = "";
  vao.setRawMode?.(true); vao.resume(); vao.setEncoding("utf8");
  const nhan = (c) => {
    for (const k of c) {
      const m = k.charCodeAt(0);
      if (m === 13 || m === 10) { vao.setRawMode?.(false); vao.pause(); vao.off("data", nhan); process.stderr.write(String.fromCharCode(10)); xong(chu.trim()); return; }
      if (m === 3) process.exit(1);
      if (m === 127 || m === 8) chu = chu.slice(0, -1); else if (m >= 32) chu += k;
    }
  };
  vao.on("data", nhan);
});
let TOKEN = process.env.TTS_ADMIN_TOKEN;
if (!TOKEN) { try { TOKEN = (readFileSync(".env.local", "utf8").match(/^TTS_ADMIN_TOKEN=(.*)$/m) || [])[1]?.trim(); } catch { /* không có tệp */ } }
if (TOKEN && /\s/.test(TOKEN)) TOKEN = "";
if (!TOKEN) TOKEN = await hoiToken();
let FFMPEG = process.env.FFMPEG;
if (!FFMPEG) { try { FFMPEG = (await import("ffmpeg-static")).default; } catch { /* báo dưới */ } }
if (!TOKEN) { console.error("Thiếu token."); process.exit(1); }
if (!FFMPEG) { console.error("Thiếu ffmpeg: chạy « npm i -D ffmpeg-static » rồi chạy lại."); process.exit(1); }

const GK = "Parle en français de France, ton neutre et posé, comme les consignes d'un examen officiel.";
const goi = async (than) => {
  for (let lan = 0; lan < 3; lan++) {
    try {
      const r = await fetch(URL_FN, { method: "POST", headers: { apikey: ANON, Authorization: `Bearer ${ANON}`, "x-admin-token": TOKEN, "Content-Type": "application/json" }, body: JSON.stringify(than) }).then((x) => x.json());
      if (r.ok) return r;
      console.error("thử lại", than.ten, JSON.stringify(r).slice(0, 150));
    } catch (e) { console.error("thử lại", than.ten, String(e).slice(0, 120)); }
  }
  throw new Error("tao-audio hỏng: " + than.ten);
};
const DIR = mkdtempSync(join(tmpdir(), "nghe-lo59-"));
const taiVe = async (url, f) => writeFileSync(f, Buffer.from(await (await fetch(url)).arrayBuffer()));
const daCo = {};
const loiDan = async (chu) => {
  if (daCo[chu]) return daCo[chu];
  const k = Object.keys(daCo).length, r = await goi({ ten: `lo59-a2-de1-loi-${k}`, doan: [{ giong: "sage", cach: GK, chu }] });
  const f = join(DIR, `loi-${k}.mp3`); await taiVe(r.url, f); return (daCo[chu] = f);
};
const ghepAm = (ten, seq) => {
  const args = ["-y", "-hide_banner", "-loglevel", "error"], nhan = [];
  seq.forEach((x, i) => {
    if (typeof x === "number") args.push("-f", "lavfi", "-t", String(x), "-i", "anullsrc=r=24000:cl=mono"); else args.push("-i", x);
    nhan.push(`[${i}:a]aresample=24000,aformat=channel_layouts=mono[a${i}]`);
  });
  const out = join(DIR, `${ten}-thi.mp3`);
  args.push("-filter_complex", `${nhan.join(";")};${seq.map((_, i) => `[a${i}]`).join("")}concat=n=${seq.length}:v=0:a=1[o]`, "-map", "[o]", "-b:a", "48k", out);
  execFileSync(FFMPEG, args);
  return out;
};
const SO = ["un", "deux", "trois", "quatre"];
const raNghe = [];
for (const [k, b] of DE.CO.entries()) {
  const ten = `a2-de1-l59-co${k + 1}`;
  const r = await goi({ ten: `${ten}-tai-lieu`, doan: b.doan }); const tl = join(DIR, `${ten}-tl.mp3`); await taiVe(r.url, tl);
  const seq = [await loiDan(`Exercice ${SO[k]}. ${b.gioiThieu} Vous allez entendre deux fois le document. Vous avez trente secondes pour lire les questions.`), 30,
    await loiDan("Première écoute."), tl, await loiDan("Fin de la première écoute. Vous avez trente secondes pour commencer à répondre aux questions."), 30,
    await loiDan("Deuxième écoute."), tl, await loiDan("Fin de la deuxième écoute. Vous avez trente secondes pour compléter vos réponses."), 30, await loiDan("Fin de l'exercice.")];
  const bin = readFileSync(ghepAm(ten, seq));
  const up = await goi({ taiLen: true, ten: `${ten}-thi`, base64: bin.toString("base64") });
  console.error(`✔ ${ten}: ${Math.round(bin.length / 1024)} KB`);
  const consigne = `<p>${b.gioiThieu} Lisez les questions, puis écoutez le document.</p><p>Comme à l'examen, l'enregistrement contient tout le déroulement : 30 secondes pour lire les questions, première écoute, 30 secondes de pause, deuxième écoute, puis 30 secondes pour compléter vos réponses.</p>`;
  raNghe.push(sqlBai({ ...chung, id: b.id, title: b.title, level: "A2", skills: ["Écoute"], audioUrl: up.url, consigne, questions: cauRa(b.id, b.cau) },
    { title: s(b.title), consigne: s(consigne), audio_url: s(up.url), meta: `${BO_META} || ${j({ audioLuyen: r.url, ngheKieuThi: true })}` }));
  raNghe.push(`insert into public.loi_nghe (exercise_id, loi, phan_tich) values (${s(b.id)}, ${j(b.doan.map((x) => ({ giong: x.giong, chu: x.chu })))}, ${j(b.phanTich)})\non conflict (exercise_id) do update set loi = excluded.loi, phan_tich = excluded.phan_tich, cap_nhat = now();`);
}
const so = soMoi("_a2_de1_nghe_format_moi.sql"), tepNghe = `supabase/migrations/${so}_a2_de1_nghe_format_moi.sql`;
writeFileSync(tepNghe, `-- ${so} (14/12/2026, lô 59): « DELF A2 · Đề 1 », phần NGHE theo khung đề DELF A2 format mới (6, 6, 6 câu + ghép 4 hội thoại với 6 tình huống).
-- Sinh bởi scripts/nhap/lo59_a2_de1.mjs --nghe. Audio mới ở kho nghe (a2-de1-l59-…), file cũ còn nguyên. Chạy lại an toàn.\n` + raNghe.join("\n\n") + "\n");
console.error(`Đã ghi ${tepNghe}. Chạy « npx supabase db push --remote » để áp dụng.`);
