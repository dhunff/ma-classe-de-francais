/* Lô 58 (10/12/2026): lời dẫn đầu audio bài Nghe luyện tập đọc thêm TÊN BÀI (chủ dự án: « bỏ qua mấy bài có
 * titre thông báo kiểu như này, cho tên bài tập luôn », mọi trình độ). Tên bài bỏ tiền tố « Écoute A2 : »
 * (mọi trình độ), rồi tới đề: « La météo du week-end. Écoutez le document, puis répondez aux questions. »
 *
 * Làm lại từ audio GỐC đã lưu ở lô 57 (meta.audioGoc / meta.audioLuyenGoc), nên không chồng hai lời dẫn.
 * Trước khi làm đã kiểm: 109 bài có lời nghe (bảng loi_nghe) và 24 bài còn lại (nghe 25 s đầu bằng
 * faster-whisper) đều KHÔNG có thông báo đề sẵn trong audio gốc, nên mọi bài đều có lời dẫn.
 * File mới tên `dt-<id>.mp3` (khác tên lô 57 để khỏi dính bộ nhớ đệm), file `dd-` cũ để nguyên.
 *
 *   npx supabase db query --remote --read-only "<CAU_CHON>" > nghe.json
 *   KHO=1 node scripts/nhap/lo58_loi_dan_ten_bai.mjs nghe.json     # chỉ in lời dẫn
 *   node scripts/nhap/lo58_loi_dan_ten_bai.mjs nghe.json > supabase/migrations/279_loi_dan_ten_bai.sql
 * Lùi về lô 57: không cần, url `dd-` còn trong 275/276. */
import { readFileSync, writeFileSync, mkdtempSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";

export const CAU_CHON = "select id, level, title, consigne, case when meta ? 'audioLuyenGoc' then meta->>'audioLuyenGoc' else meta->>'audioGoc' end as goc, (meta ? 'audioLuyenGoc') as luyen from public.exercises where 'Écoute' = any(skills) and store='practice' and (meta ? 'audioGoc' or meta ? 'audioLuyenGoc') and title not like '[NHÁP]%' order by level, id";
const MAC_DINH = "Écoutez le document, puis répondez aux questions.";
const GIONG = "sage";
const CACH = "Voix de présentateur d'examen de français, neutre, posée et claire, débit modéré.";

const docEnv = (f) => (existsSync(f) ? Object.fromEntries(readFileSync(f, "utf8").split(/\r?\n/).filter((l) => l.includes("=") && !l.startsWith("#")).map((l) => [l.slice(0, l.indexOf("=")).trim(), l.slice(l.indexOf("=") + 1).trim().replace(/^["']|["']$/g, "")])) : {});
const env = { ...docEnv(".env"), ...docEnv(".env.local") };
const TOKEN = process.env.TTS_ADMIN_TOKEN || env.TTS_ADMIN_TOKEN;
const KHO = process.env.KHO === "1";
if (!TOKEN && !KHO) { console.error("Thiếu TTS_ADMIN_TOKEN (biến môi trường hoặc .env.local)"); process.exit(1); }

const vao = process.argv[2];
if (!vao) { console.error("Thiếu tệp JSON kết quả câu chọn"); process.exit(1); }
const tho = readFileSync(vao, "utf8");
const rows = JSON.parse(tho.slice(tho.indexOf("{"))).rows;

const boThe = (h) => String(h ?? "").replace(/<br\s*\/?>/gi, " ").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
const tenBai = (r) => {
  const t = String(r.title ?? "").replace(/^\s*[ÉE]coute\s+(A1|A2|B1|B2|C1|C2)\s*:\s*/i, "").trim();
  if (!t) return "";
  const hoa = t.charAt(0).toUpperCase() + t.slice(1);
  return /[.?!…]$/.test(hoa) ? hoa : `${hoa}.`;
};
export const loiDan = (r) => {
  const c = [tenBai(r), boThe(r.consigne) || MAC_DINH].filter(Boolean).join(" ");
  if (/—/.test(c)) throw new Error(`Lời dẫn có « — »: ${r.id}`);
  return c;
};
const tenMoi = (id) => {
  const t = `dt-${String(id).toLowerCase().replace(/[^a-z0-9-]/g, "-")}`.slice(0, 61);
  if (!/^[a-z0-9][a-z0-9-]{2,60}$/.test(t)) throw new Error(`Tên không hợp lệ: ${t}`);
  return t;
};
const q = (x) => "'" + String(x).replace(/'/g, "''") + "'";

if (KHO) {
  for (const r of rows) console.log(`${r.level}\t${r.id}\t${tenMoi(r.id)}\t${loiDan(r)}`);
  console.error(`${rows.length} bài, ${rows.reduce((n, r) => n + loiDan(r).length, 0)} ký tự TTS`);
  process.exit(0);
}

const URL_FN = `${env.VITE_SUPABASE_URL}/functions/v1/tao-audio`;
const goi = async (than) => {
  const r = await fetch(URL_FN, { method: "POST", headers: { apikey: env.VITE_SUPABASE_ANON_KEY, Authorization: `Bearer ${env.VITE_SUPABASE_ANON_KEY}`, "x-admin-token": TOKEN, "Content-Type": "application/json" }, body: JSON.stringify(than) });
  const d = await r.json().catch(() => ({}));
  if (!r.ok || !d.ok) throw new Error(`tao-audio ${r.status}: ${JSON.stringify(d)}`);
  return d;
};
const tai = async (url) => {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`Tải ${url}: ${r.status}`);
  return Buffer.from(await r.arrayBuffer());
};

const thu = mkdtempSync(join(tmpdir(), "lo58-"));
const ff = (args) => execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", ...args]);
/* Tiếng bíp và khoảng lặng dựng một lần, cùng định dạng (24 kHz mono) với mọi đoạn. */
const WAV = ["-ar", "24000", "-ac", "1", "-c:a", "pcm_s16le"];
ff(["-f", "lavfi", "-i", "anullsrc=r=24000:cl=mono", "-t", "2.5", ...WAV, join(thu, "lang1.wav")]);
ff(["-f", "lavfi", "-i", "sine=frequency=880:duration=0.35", "-af", "volume=0.35,afade=t=in:d=0.02,afade=t=out:st=0.31:d=0.04", ...WAV, join(thu, "bip.wav")]);
ff(["-f", "lavfi", "-i", "anullsrc=r=24000:cl=mono", "-t", "1", ...WAV, join(thu, "lang2.wav")]);

const sql = ["-- 279: lời dẫn đầu audio bài Nghe luyện tập đọc thêm tên bài (sinh bởi scripts/nhap/lo58_loi_dan_ten_bai.mjs).", "begin;"];
let xong = 0;
for (const r of rows) {
  const ten = tenMoi(r.id);
  /* 1. Lời dẫn: TTS vào kho dưới tên tạm `<ten>-ld`, tải về. */
  const ld = await goi({ ten: `${ten}-ld`.slice(0, 61), doan: [{ giong: GIONG, cach: CACH, chu: loiDan(r) }] });
  writeFileSync(join(thu, "ld.mp3"), await tai(ld.url));
  writeFileSync(join(thu, "goc.mp3"), await tai(r.goc));
  for (const [a, b] of [["ld.mp3", "ld.wav"], ["goc.mp3", "goc.wav"]]) ff(["-i", join(thu, a), ...WAV, join(thu, b)]);
  /* 2. Ghép: lời dẫn, lặng, bíp, lặng, audio gốc. */
  const ds = ["ld.wav", "lang1.wav", "bip.wav", "lang2.wav", "goc.wav"].map((f) => `file '${join(thu, f).replace(/\\/g, "/")}'`).join("\n");
  writeFileSync(join(thu, "ds.txt"), ds);
  ff(["-f", "concat", "-safe", "0", "-i", join(thu, "ds.txt"), "-c:a", "libmp3lame", "-b:a", "64k", join(thu, "moi.mp3")]);
  /* 3. Đưa lên dưới tên mới; file cũ giữ nguyên. Xoá file lời dẫn tạm. */
  const len = await goi({ taiLen: true, ten, base64: readFileSync(join(thu, "moi.mp3")).toString("base64") });
  await goi({ xoa: true, ten: `${ten}-ld`.slice(0, 61) }).catch(() => {});
  sql.push(r.luyen
    ? `update public.exercises set meta = jsonb_set(meta, '{audioLuyen}', to_jsonb(${q(len.url)}::text)) where id = ${q(r.id)};`
    : `update public.exercises set audio_url = ${q(len.url)} where id = ${q(r.id)};`);
  console.error(`${++xong}/${rows.length} ${r.id} → ${ten}.mp3`);
}
sql.push("commit;");
console.log(sql.join("\n"));
