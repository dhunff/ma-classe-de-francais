/* Lô 57 (09/12/2026): thêm LỜI DẪN đọc đề vào đầu audio các bài NGHE luyện tập (theo chủ dự án:
 * « bài nghe audio nào chưa có phần thông báo đề bài thì thêm vào », chọn cách ghép vào từng file).
 *
 * Đo 09/12: 131 bài Nghe kho 'practice' có audio, file vào thẳng nội dung (chỉ 2 bài lô 13 có
 * `audioLuyen` đã có lời dẫn « Exercice N. Vous allez entendre… », bỏ qua). Kho 'exam' (thi thử)
 * KHÔNG đụng.
 *
 * Mỗi bài: lời dẫn = đề bài (consigne, tiếng Pháp, bỏ thẻ HTML; trống thì câu mặc định) đọc bằng
 * giọng người dẫn → nghỉ 2,5 s → tiếng bíp → nghỉ 1 s → audio GỐC giữ nguyên. Ghép bằng ffmpeg trên
 * máy, đưa lên kho `nghe` dưới TÊN MỚI `dd-<id>.mp3` (taiLen của tao-audio), file cũ để nguyên.
 * SQL đổi `audio_url` sang file mới và ghi url cũ vào `meta.audioGoc` để lùi được:
 *   update exercises set audio_url = meta->>'audioGoc', meta = meta - 'audioGoc' where meta ? 'audioGoc';
 * Bài trống consigne được ghi luôn consigne mặc định (phần chữ « Hướng dẫn làm bài »).
 *
 * Chạy:
 *   npx supabase db query --remote --read-only "<câu chọn ở CAU_CHON>" > nghe.json
 *   KHO=1 node scripts/nhap/lo57_loi_dan_nghe.mjs nghe.json          # chỉ in lời dẫn, không gọi mạng
 *   TTS_ADMIN_TOKEN=… node scripts/nhap/lo57_loi_dan_nghe.mjs nghe.json > supabase/migrations/275_loi_dan_nghe.sql
 * Token đọc từ biến môi trường, hoặc từ .env.local (file này KHÔNG được theo dõi). Đừng ghi vào .env
 * (file đó CÓ trong git). Chạy lại được: bài đã có meta.audioGoc thì câu chọn đã loại.
 *
 * LUYEN=1 (đợt 2, cùng ngày): bài có `meta.audioLuyen` (bản tin RFI: audio_url là bản kiểu phòng thi,
 * màn luyện tập phát audioLuyen chưa có lời dẫn). Ghép vào audioLuyen, url cũ vào `meta.audioLuyenGoc`.
 *   Câu chọn: CAU_CHON_LUYEN. Lùi: meta = jsonb_set(meta, '{audioLuyen}', meta->'audioLuyenGoc') - 'audioLuyenGoc'. */
import { readFileSync, writeFileSync, mkdtempSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";

export const CAU_CHON = "select id, level, title, consigne, audio_url from public.exercises where 'Écoute' = any(skills) and store='practice' and audio_url<>'' and not (meta ? 'audioLuyen') and not (meta ? 'audioGoc') and title not like '[NHÁP]%' order by level, id";
export const CAU_CHON_LUYEN = "select id, level, title, consigne, meta->>'audioLuyen' as audio_url from public.exercises where 'Écoute' = any(skills) and store='practice' and (meta ? 'audioLuyen') and not (meta ? 'audioLuyenGoc') and title not like '[NHÁP]%' order by level, id";
const LUYEN = process.env.LUYEN === "1";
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
export const loiDan = (r) => {
  const c = boThe(r.consigne) || MAC_DINH;
  if (/—/.test(c)) throw new Error(`Lời dẫn có « — »: ${r.id}`);
  return c;
};
const tenMoi = (id) => {
  const t = `dd-${String(id).toLowerCase().replace(/[^a-z0-9-]/g, "-")}`.slice(0, 61);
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

const thu = mkdtempSync(join(tmpdir(), "lo57-"));
const ff = (args) => execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", ...args]);
/* Tiếng bíp và khoảng lặng dựng một lần, cùng định dạng (24 kHz mono) với mọi đoạn. */
const WAV = ["-ar", "24000", "-ac", "1", "-c:a", "pcm_s16le"];
ff(["-f", "lavfi", "-i", "anullsrc=r=24000:cl=mono", "-t", "2.5", ...WAV, join(thu, "lang1.wav")]);
ff(["-f", "lavfi", "-i", "sine=frequency=880:duration=0.35", "-af", "volume=0.35,afade=t=in:d=0.02,afade=t=out:st=0.31:d=0.04", ...WAV, join(thu, "bip.wav")]);
ff(["-f", "lavfi", "-i", "anullsrc=r=24000:cl=mono", "-t", "1", ...WAV, join(thu, "lang2.wav")]);

const sql = ["-- 275: lời dẫn đọc đề ở đầu audio bài Nghe luyện tập (sinh bởi scripts/nhap/lo57_loi_dan_nghe.mjs).",
  "-- Lùi: update public.exercises set audio_url = meta->>'audioGoc', meta = meta - 'audioGoc' where meta ? 'audioGoc';", "begin;"];
let xong = 0;
for (const r of rows) {
  const ten = tenMoi(r.id);
  /* 1. Lời dẫn: TTS vào kho dưới tên tạm `<ten>-ld`, tải về. */
  const ld = await goi({ ten: `${ten}-ld`.slice(0, 61), doan: [{ giong: GIONG, cach: CACH, chu: loiDan(r) }] });
  writeFileSync(join(thu, "ld.mp3"), await tai(ld.url));
  writeFileSync(join(thu, "goc.mp3"), await tai(r.audio_url));
  for (const [a, b] of [["ld.mp3", "ld.wav"], ["goc.mp3", "goc.wav"]]) ff(["-i", join(thu, a), ...WAV, join(thu, b)]);
  /* 2. Ghép: lời dẫn, lặng, bíp, lặng, audio gốc. */
  const ds = ["ld.wav", "lang1.wav", "bip.wav", "lang2.wav", "goc.wav"].map((f) => `file '${join(thu, f).replace(/\\/g, "/")}'`).join("\n");
  writeFileSync(join(thu, "ds.txt"), ds);
  ff(["-f", "concat", "-safe", "0", "-i", join(thu, "ds.txt"), "-c:a", "libmp3lame", "-b:a", "64k", join(thu, "moi.mp3")]);
  /* 3. Đưa lên dưới tên mới; file cũ giữ nguyên. Xoá file lời dẫn tạm. */
  const len = await goi({ taiLen: true, ten, base64: readFileSync(join(thu, "moi.mp3")).toString("base64") });
  await goi({ xoa: true, ten: `${ten}-ld`.slice(0, 61) }).catch(() => {});
  const consigneMoi = boThe(r.consigne) ? null : `<p>${MAC_DINH}</p>`;
  sql.push(LUYEN
    ? `update public.exercises set meta = meta || jsonb_build_object('audioLuyen', ${q(len.url)}, 'audioLuyenGoc', ${q(r.audio_url)})`
      + (consigneMoi ? `, consigne = ${q(consigneMoi)}` : "") + ` where id = ${q(r.id)} and meta->>'audioLuyen' = ${q(r.audio_url)};`
    : `update public.exercises set audio_url = ${q(len.url)}, meta = coalesce(meta, '{}'::jsonb) || jsonb_build_object('audioGoc', ${q(r.audio_url)})`
      + (consigneMoi ? `, consigne = ${q(consigneMoi)}` : "") + ` where id = ${q(r.id)} and audio_url = ${q(r.audio_url)};`);
  console.error(`${++xong}/${rows.length} ${r.id} → ${ten}.mp3`);
}
sql.push("commit;");
console.log(sql.join("\n"));
