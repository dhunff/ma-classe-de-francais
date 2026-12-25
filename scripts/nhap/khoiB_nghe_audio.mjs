/* Tạo 5 file âm thanh của Khối B, kỹ năng Nghe (lời thoại ở khoiB_nghe.mjs), giọng tổng hợp qua hàm tao-audio.
 * TỐN PHÍ OpenAI và GHI vào kho công khai `nghe` (tên kb-gta1kbnghe…): chỉ chạy khi chủ dự án đồng ý.
 *
 *   node scripts/nhap/khoiB_nghe_audio.mjs --thu        ghép thử bằng tiếng bíp, không gọi mạng, in thời lượng
 *   node scripts/nhap/khoiB_nghe_audio.mjs              tạo thật (TTS_ADMIN_TOKEN ở biến môi trường hoặc .env.local)
 *   … --chi=gta1kbnghe1tel                              chỉ một bài
 *
 * Mỗi lời đọc là một mảnh; mảnh trùng lời chỉ tạo một lần. Ghép bằng ffmpeg cùng khoảng lặng, tải lên, xoá mảnh tạm. */
import { readFileSync, writeFileSync, mkdtempSync, rmSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { AM_THANH, tepNghe } from "./khoiB_nghe.mjs";

const THU = process.argv.includes("--thu");
const chi = process.argv.find((x) => x.startsWith("--chi="))?.slice(6).split(",");
const docEnv = (t) => { try { return Object.fromEntries(readFileSync(t, "utf8").split(/\r?\n/).filter((l) => l.includes("=")).map((l) => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1).replace(/^["']|["']$/g, "").trim()])); } catch { return {}; } };
const env = THU ? {} : { ...docEnv(".env"), ...docEnv(".env.local") };
const TOKEN = process.env.TTS_ADMIN_TOKEN || env.TTS_ADMIN_TOKEN;
if (!THU && !TOKEN) { console.error("Thiếu TTS_ADMIN_TOKEN"); process.exit(1); }
const FF = process.env.FFMPEG || "ffmpeg";
const DIR = mkdtempSync(join(tmpdir(), "kb-nghe-"));
const goi = async (than) => (await fetch(`${env.VITE_SUPABASE_URL}/functions/v1/tao-audio`, { method: "POST", headers: { apikey: env.VITE_SUPABASE_ANON_KEY, Authorization: `Bearer ${env.VITE_SUPABASE_ANON_KEY}`, "x-admin-token": TOKEN, "Content-Type": "application/json" }, body: JSON.stringify(than) })).json();
const CACH = { sage: "Parle en français de France, ton neutre et posé, comme les consignes d'un examen officiel.", "": "Parle en français de France, naturellement mais lentement et clairement, pour des apprenants de niveau A1." };

const manh = new Map();   // « giọng|lời » → { ten, tep }
const bai = Object.entries(AM_THANH).filter(([id]) => !chi || chi.includes(id));
for (const [, kb] of bai) for (const x of kb) if (Array.isArray(x) && !manh.has(x.join("|"))) { const ten = `kb-manh-${String(manh.size + 1).padStart(2, "0")}`; manh.set(x.join("|"), { ten, tep: join(DIR, ten + ".mp3"), giong: x[0], chu: x[1] }); }
console.error(`${bai.length} bài, ${manh.size} mảnh, ${[...manh.values()].reduce((n, m) => n + m.chu.length, 0)} ký tự`);

const tao = async (m) => {
  if (THU) { execFileSync(FF, ["-y", "-loglevel", "error", "-f", "lavfi", "-i", `sine=f=440:r=24000:d=${Math.max(1, m.chu.length / 13).toFixed(1)}`, "-b:a", "64k", m.tep]); return; }
  const lam = async () => {
    const r = await goi({ ten: m.ten, doan: [{ giong: m.giong, cach: CACH[m.giong] || CACH[""], chu: m.chu }] });
    if (!r.ok) throw new Error(`${m.ten}: ${JSON.stringify(r).slice(0, 200)}`);
    writeFileSync(m.tep, Buffer.from(await (await fetch(`${r.url}?t=${Date.now()}`)).arrayBuffer()));
  };
  try { await lam(); } catch { await lam(); }
};
try {
  const ds = [...manh.values()];
  for (let i = 0; i < ds.length; i += 5) await Promise.all(ds.slice(i, i + 5).map(tao));
  for (const [id, kb] of bai) {
    const args = ["-y", "-hide_banner", "-loglevel", "error"], nhan = [];
    kb.forEach((x, i) => {
      if (typeof x === "number") args.push("-f", "lavfi", "-t", String(x), "-i", "anullsrc=r=24000:cl=mono"); else args.push("-i", manh.get(x.join("|")).tep);
      nhan.push(`[${i}:a]aresample=24000,aformat=channel_layouts=mono[a${i}]`);
    });
    const out = join(DIR, `${id}.mp3`);
    args.push("-filter_complex", `${nhan.join(";")};${kb.map((_, i) => `[a${i}]`).join("")}concat=n=${kb.length}:v=0:a=1[o]`, "-map", "[o]", "-b:a", "64k", out);
    execFileSync(FF, args);
    const bin = readFileSync(out);
    console.error(`${id}: khoảng ${Math.round(bin.length / 8000)} giây, ${Math.round(bin.length / 1024)} KB`);
    if (THU) continue;
    const up = await goi({ taiLen: true, ten: tepNghe(id), base64: bin.toString("base64") });
    if (!up.ok) throw new Error(`${id}: ${JSON.stringify(up).slice(0, 200)}`);
    console.log(up.url);
    // Chép lại bằng whisper để đối chiếu số, giờ, giá với kịch bản.
    const chep = await goi({ chepLoi: true, ten: tepNghe(id) });
    console.log(chep.ok ? chep.doan.map((x) => x[2].trim()).join(" ") : "Không chép lại được để đối chiếu");
  }
} finally {
  if (!THU) for (const m of manh.values()) await goi({ xoa: true, ten: m.ten }).catch(() => {});
  rmSync(DIR, { recursive: true, force: true });
}
