/* Thu âm và dựng đề NHÁP cho bộ TCF Đề 2 đến Đề 11 (02/01/2027, chủ dự án).
 *
 *   node scripts/nhap/tcf-de/may.mjs                 kiểm, đếm tệp còn thiếu (không tốn phí)
 *   node scripts/nhap/tcf-de/may.mjs --thu [2 3 …]   thu âm phần Nghe; hỏi token MỘT lần; dừng giữa chừng thì chạy lại là làm tiếp
 *   node scripts/nhap/tcf-de/may.mjs --sql tep.sql   ghi SQL tạo đề « [NHÁP] … »; thiếu tệp âm thanh thì từ chối (thêm --nhap để ghi thử)
 *
 * Tên tệp mang mã băm của lời thoại: sửa lời câu nào thì chỉ câu đó phải thu lại.
 * Canada (39 câu) và Pháp (29 câu rút từ đó) dùng chung tệp. `doan` KHÔNG vào payload, lời chép ở `model` (answer_key). */
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { toRows } from "../../../src/shared/exerciseMap.js";
import { p } from "../lo44_tcf_chung.mjs";
import { PE as PE_CA, PO as PO_CA } from "../lo44_tcf_ca.mjs";
import { PE as PE_TP, PO as PO_TP } from "../lo44_tcf_tp.mjs";
import { rutTP } from "./khuon.mjs";

process.chdir(fileURLToPath(new URL("../../../", import.meta.url)));
const THU = process.argv.includes("--thu"), iSql = process.argv.indexOf("--sql");
const chon = process.argv.slice(2).filter((x) => /^\d+$/.test(x)).map(Number);
const SO = chon.length ? chon : [2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
const GV = "ba1eddf2-d6c5-41f5-9f39-d6a2c515ba9c";
const env = Object.fromEntries(readFileSync(".env", "utf8").split(/\r?\n/).filter((l) => l.includes("=")).map((l) => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1)]));
const KHO = `${env.VITE_SUPABASE_URL}/storage/v1/object/public/nghe/`, ANON = env.VITE_SUPABASE_ANON_KEY;
const hai = (n) => String(n).padStart(2, "0");

/* ── 1. Nạp và kiểm ── */
const BO = [];
for (const n of SO) {
  try { execFileSync(process.execPath, ["scripts/nhap/tcf-de/dung.mjs", String(n)], { stdio: "pipe" }); }
  catch (e) { console.error(`Đề ${n} chưa đạt kiểm:\n${e.stderr}`); process.exit(1); }
  const [{ CE }, { CO }, { MS, PE, PO }] = await Promise.all(["doc", "nghe", "khac"].map((x) => import(`./de${hai(n)}_${x}.mjs`)));
  CO.forEach((q, i) => {
    q.doan = q.doan.map(({ giong, cach, chu }) => ({ giong, cach, chu }));
    q.tep = `tcf-de${hai(n)}-co-${hai(i + 1)}-${createHash("sha1").update(JSON.stringify(q.doan)).digest("hex").slice(0, 8)}`;
    q.audio = `${KHO}${q.tep}.mp3`;
  });
  BO.push({ n, CE, CO, MS, PE, PO });
}
const cau = BO.flatMap((b) => b.CO.map((q, i) => ({ q, ten: `Đề ${b.n} câu ${i + 1}` })));
const theoLo = async (ds, k, f) => { let i = 0; await Promise.all(Array.from({ length: k }, async () => { while (i < ds.length) await f(ds[i++]); })); };
const thieu = [];
await theoLo(cau, 12, async (c) => {
  const r = await fetch(c.q.audio, { method: "HEAD" }).catch(() => null);
  if (!r?.ok) thieu.push(c);
});
thieu.sort((a, b) => cau.indexOf(a) - cau.indexOf(b));
const kyTu = (ds) => ds.reduce((n, c) => n + c.q.doan.reduce((m, d) => m + d.chu.length, 0), 0);
console.error(`${SO.length} đề đạt kiểm. Âm thanh: ${cau.length} tệp, còn thiếu ${thieu.length} tệp (${kyTu(thieu)} ký tự).`);

/* ── 2. Thu âm ── */
if (THU && thieu.length) {
  const hoiToken = () => new Promise((xong) => {
    process.stderr.write("Dán token TTS rồi nhấn Enter (chữ không hiện): ");
    const vao = process.stdin; let chu = "";
    vao.setRawMode?.(true); vao.resume(); vao.setEncoding("utf8");
    const nhan = (c) => {
      for (const k of c) {
        const m = k.charCodeAt(0);
        if (m === 13 || m === 10) { vao.setRawMode?.(false); vao.pause(); vao.off("data", nhan); process.stderr.write("\n"); xong(chu.trim()); return; }
        if (m === 3) process.exit(1);
        if (m === 127 || m === 8) chu = chu.slice(0, -1); else if (m >= 32) chu += k;
      }
    };
    vao.on("data", nhan);
  });
  const raw = await hoiToken();
  if (!raw) { console.error("Chưa có token."); process.exit(1); }
  let dung = null, hong = null, xong = 0;
  const tao = async ({ q }) => {
    let cuoi = "";
    for (const t of dung ? [dung] : [raw, `<${raw}>`]) {
      for (let lan = 0; lan < 4; lan++) {
        if (lan) await new Promise((r) => setTimeout(r, 3000 * lan));
        const r = await fetch(`${env.VITE_SUPABASE_URL}/functions/v1/tao-audio`, {
          method: "POST", headers: { apikey: ANON, Authorization: `Bearer ${ANON}`, "x-admin-token": t, "Content-Type": "application/json" },
          body: JSON.stringify({ ten: q.tep, doan: q.doan }),
        }).then((x) => x.json()).catch((e) => ({ ok: false, ma: String(e) }));
        if (r.ok) { dung = t; return; }
        cuoi = [r.ma ?? r.message ?? "không rõ", r.chi_tiet].filter(Boolean).join(" ").slice(0, 200);
        if (r.ma === "CHI_GIAO_VIEN") break;
      }
    }
    throw new Error(cuoi === "CHI_GIAO_VIEN" ? "Token không đúng." : cuoi);
  };
  const lam = async (c) => {
    if (hong) return;
    try { await tao(c); console.error(`✔ ${++xong}/${thieu.length}  ${c.ten}`); } catch (e) { hong ??= `${c.ten}: ${e.message}`; }
  };
  await lam(thieu[0]);               // câu đầu chạy một mình để chốt token
  await theoLo(thieu.slice(1), 3, lam);
  if (hong) { console.error(`\nDừng ở ${hong}\nChạy lại đúng lệnh này là làm tiếp, không thu lại câu đã xong.`); process.exit(1); }
  console.error("\nXong. Đã có đủ âm thanh. Báo lại cho Kỹ thuật để đưa đề nháp lên web.");
} else if (THU) console.error("Đã có đủ âm thanh, không còn gì để thu.");

/* ── 3. SQL ── */
if (iSql > 0) {
  if (thieu.length && !process.argv.includes("--nhap")) { console.error("Còn thiếu âm thanh, chưa ghi SQL."); process.exit(1); }
  const s = (x) => (x == null ? "null" : "'" + String(x).replace(/'/g, "''").replace(/\n/g, "' || chr(10) || '") + "'");
  const j = (x) => (x == null ? "null" : "'" + JSON.stringify(x).replace(/'/g, "''") + "'::jsonb");
  const chung = { usageType: "practice", targeted: false, assignedTo: [], assignedClasses: [], assignedExtra: [], createdAt: Date.parse("2027-01-02T08:00:00Z") };
  const DIEM = { CO: 699, MS: 699, CE: 699, PE: 20, PO: 20 };
  const TEN = { CO: "Compréhension orale", MS: "Maîtrise des structures de la langue", CE: "Compréhension écrite", PE: "Expression écrite", PO: "Expression orale" };
  const KY = { CO: "Écoute", MS: "Grammaire", CE: "Lecture", PE: "Production écrite", PO: "Production orale" };
  const DAN = {
    CO: (n, ph) => p(`<strong>Compréhension orale : ${n} questions, ${ph} minutes.</strong> Chaque document est diffusé <strong>une seule fois</strong> : l'enregistrement passe d'une question à l'autre sans s'arrêter. Choisissez la bonne réponse avant la question suivante. Pour certaines questions, les propositions ne sont pas écrites : vous les entendez seulement.`),
    MS: (n, ph) => p(`<strong>Maîtrise des structures de la langue : ${n} questions, ${ph} minutes.</strong> Choisissez le mot ou l'expression qui complète correctement chaque phrase.`),
    CE: (n, ph) => p(`<strong>Compréhension écrite : ${n} questions, ${ph} minutes.</strong> Lisez chaque document, puis choisissez la bonne réponse.`),
  };
  const ra = [];
  const ghi = (ex) => {
    const { exRow, qRows } = toRows(ex, "exam");
    const cot = Object.keys(exRow);
    const gt = cot.map((k) => (k === "meta" ? j(exRow[k]) : Array.isArray(exRow[k]) ? `array[${exRow[k].map(s).join(",")}]::text[]` : typeof exRow[k] === "number" ? exRow[k] : s(exRow[k])));
    const them = `insert into public.exercises (${cot.join(", ")}) values (${gt.join(", ")}) on conflict (id) do nothing`;
    if (!qRows.length) { ra.push(them + ";"); return; }
    for (const r of qRows) for (const k of ["doan", "model", "tep", "answer", "explanation"]) if (k in r.payload) throw new Error(`${k} lọt vào payload: ${r.id}`);
    const dong = qRows.map((x) => `  (${s(x.id)}, ${s(x.exercise_id)}, ${x.ord}, ${s(x.type)}, ${s(x.prompt)}, ${j(x.payload)}, ${j(x.answer_key)}, ${s(x.explanation)})`).join(",\n");
    ra.push(`with e as (${them} returning id)\ninsert into public.questions (id, exercise_id, ord, type, prompt, payload, answer_key, explanation)\nselect v.* from e, (values\n${dong}\n) as v(id, exercise_id, ord, type, prompt, payload, answer_key, explanation);`);
  };
  const boc = (goc, [hai2, ba]) => ({ ...goc.bocTham, phan: goc.bocTham.phan.map((x, i) => ({ ...x, sujets: [hai2, ba][i] })) });
  for (const b of BO) for (const de of [
    { ma: "ca", level: "TCF", ten: `TCF Canada · Đề ${b.n}`, CO: b.CO, CE: b.CE, PE: b.PE.ca, PO: b.PO.ca, gocPE: PE_CA, gocPO: PO_CA, phut: { CO: 35, CE: 60, PE: 60, PO: 12 } },
    { ma: "tp", level: "TCF_TP", ten: `TCF Pháp · Đề ${b.n}`, CO: rutTP(b.CO), MS: b.MS, CE: rutTP(b.CE), PE: b.PE.tp, PO: b.PO.tp, gocPE: PE_TP, gocPO: PO_TP, phut: { CO: 25, MS: 15, CE: 45, PE: 60, PO: 12 } },
  ]) {
    const phan = [], goc = `tcf${de.ma}de${b.n}`;
    for (const code of ["CO", "MS", "CE", "PE", "PO"]) {
      if (!(code in de.phut)) continue;
      const id = goc + code.toLowerCase(), ex = { ...chung, id, title: `${de.ten} : ${TEN[code]}`, level: de.level, skills: [KY[code]] };
      if (code === "PO") ghi({ ...ex, consigne: de.gocPO.consigne, bocTham: boc(de.gocPO, de.PO), questions: [] });
      else ghi({ ...ex, timeLimit: de.phut[code], consigne: code === "PE" ? de.gocPE.consigne : DAN[code](de[code].length, de.phut[code]),
        questions: de[code].map(({ doan, tep, ...c }, i) => ({ ...c, id: `${id}${hai(i + 1)}` })) });
      phan.push([code, id]);
    }
    const nhap = `[NHÁP] ${de.ten}`, tong = phan.reduce((n, [c]) => n + de.phut[c], 0);
    ra.push(`insert into public.exams (title, level, duration_min, is_published, created_by, ord)
select ${s(nhap)}, ${s(de.level)}, ${tong}, false, ${s(GV)}, ${b.n}
where not exists (select 1 from public.exams where title in (${s(nhap)}, ${s(de.ten)}) and level = ${s(de.level)});`);
    ra.push(`insert into public.exam_sections (exam_id, code, exercise_id, minutes, points, ord)
select e.id, v.code, v.ex, v.m, v.p, v.o from public.exams e, (values
${phan.map(([c, id], i) => `  (${s(c)}, ${s(id)}, ${de.phut[c]}, ${DIEM[c]}, ${i})`).join(",\n")}
) as v(code, ex, m, p, o)
where e.title = ${s(nhap)} and e.level = ${s(de.level)}
  and not exists (select 1 from public.exam_sections x where x.exam_id = e.id);`);
  }
  writeFileSync(process.argv[iSql + 1], `-- Bộ đề TCF Đề ${SO[0]} đến Đề ${SO.at(-1)} (02/01/2027, chủ dự án): mỗi số một đề TCF Canada và một đề TCF Pháp, đều là NHÁP
-- (is_published false). Máy dựng: scripts/nhap/tcf-de/may.mjs, đừng sửa tay. Chạy lại an toàn: trùng id thì bỏ qua.
-- CHƯA xuất bản khi chủ dự án chưa xác nhận nguồn gốc quyền dùng bộ câu Đọc.
${ra.join("\n\n")}
`);
  console.error(`Đã ghi ${process.argv[iSql + 1]}: ${ra.length} câu lệnh.`);
}
