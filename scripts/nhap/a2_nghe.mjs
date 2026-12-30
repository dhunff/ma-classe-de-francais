/* Âm thanh các bài Nghe Giáo trình A2. Lời dẫn (giọng « sage » : đọc đề, « Annonce un »…) dùng giọng AI cũ của OpenAI
 * như giáo trình A1; hội thoại, thông báo, tin nhắn dùng PocketTTS trên máy (chủ dự án, 28/12).
 *   node scripts/nhap/a2_nghe.mjs --dan=<thư mục>     tạo lời dẫn vào <thư mục>/dan (tốn phí OpenAI, mảnh đã có thì bỏ qua)
 *   node scripts/nhap/a2_nghe.mjs --ds=<thư mục>      ghi ds.json (không có lời dẫn) cho pocket_tao.py
 *   … chạy pocket_tao.py, pocket_chon.py, pocket_tunhien.py <thư mục> <thư mục>/tn (như giáo trình A1)
 *   node scripts/nhap/a2_nghe.mjs --ghep=<thư mục>    ghép mảnh ở <thư mục>/dan và /tn thành <thư mục>/bai/<id>.mp3
 *   node scripts/nhap/a2_nghe.mjs --tai=<thư mục>     tải file bài lên kho công khai `nghe` (GHI production: hỏi chủ dự án trước) */
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { execFileSync, spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { join } from "node:path";
import { AM_THANH as KT1 } from "./gtA2/kt1Nghe.mjs";
import { AM_THANH as KT2 } from "./gtA2/kt2Nghe.mjs";
import { AM_THANH as KT3 } from "./gtA2/kt3Nghe.mjs";
import { AM_THANH as KB } from "./gtA2/khoiBNghe.mjs";

const co = (t) => process.argv.find((x) => x.startsWith(`--${t}=`))?.slice(t.length + 3);
/* --chi=gta2kt2 chỉ làm các bài có id bắt đầu như vậy (đừng tạo hay tải lại bài đã lên kho). */
const AM_THANH = Object.fromEntries(Object.entries({ ...KT1, ...KT2, ...KT3, ...KB }).filter(([id]) => id.startsWith(co("chi") || "")));
const ten = (x) => `kb-manh-${createHash("sha1").update(x.join("|")).digest("hex").slice(0, 10)}`;
const docEnv = (t) => { try { return Object.fromEntries(readFileSync(t, "utf8").split(/\r?\n/).filter((l) => l.includes("=")).map((l) => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1).replace(/^["']|["']$/g, "").trim()])); } catch { return {}; } };
const env = { ...docEnv(".env"), ...docEnv(".env.local") }, TOKEN = process.env.TTS_ADMIN_TOKEN || env.TTS_ADMIN_TOKEN;
const canToken = () => { if (!TOKEN) { console.error("Thiếu TTS_ADMIN_TOKEN"); process.exit(1); } };
const goi = async (than) => (await fetch(`${env.VITE_SUPABASE_URL}/functions/v1/tao-audio`, { method: "POST", headers: { apikey: env.VITE_SUPABASE_ANON_KEY, Authorization: `Bearer ${env.VITE_SUPABASE_ANON_KEY}`, "x-admin-token": TOKEN, "Content-Type": "application/json" }, body: JSON.stringify(than) })).json();
/* Giọng cũ thu nhỏ hơn PocketTTS khoảng 10 dB và to nhỏ không đều: cắt khoảng lặng hai đầu rồi đưa về cùng độ to. */
const canDo = (goc, f) => {
  const cat = "silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.08,areverse,silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.15,areverse";
  const to = Number(spawnSync("ffmpeg", ["-hide_banner", "-i", goc, "-af", `${cat},volumedetect`, "-f", "null", "-"], { encoding: "utf8" }).stderr.match(/mean_volume: (-?[\d.]+)/)[1]);
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", goc, "-af", `${cat},volume=${(-21.5 - to).toFixed(1)}dB,alimiter=limit=0.89:level=false,apad=pad_dur=0.3`, "-ar", "24000", "-ac", "1", "-b:a", "128k", "-f", "mp3", f]);
};
if (co("ds")) {
  const m = new Map();
  for (const [id, kb] of Object.entries(AM_THANH)) for (const x of kb) if (Array.isArray(x) && x[0] !== "sage") {
    if (!m.has(ten(x))) m.set(ten(x), { ten: ten(x), giong: x[0], chu: x[1], bai: [] });
    if (!m.get(ten(x)).bai.includes(id)) m.get(ten(x)).bai.push(id);
  }
  for (const t of ["giong", "luot", "manh", "tn", "bai"]) mkdirSync(join(co("ds"), t), { recursive: true });
  writeFileSync(join(co("ds"), "ds.json"), JSON.stringify([...m.values()], null, 1));
  console.log(m.size, "mảnh,", [...m.values()].reduce((n, x) => n + x.chu.length, 0), "ký tự");
} else if (co("ghep")) {
  const D = co("ghep");
  for (const [id, kb] of Object.entries(AM_THANH)) {
    const args = ["-y", "-hide_banner", "-loglevel", "error"], nhan = [];
    kb.forEach((x, i) => {
      if (typeof x === "number") args.push("-f", "lavfi", "-t", String(x), "-i", "anullsrc=r=24000:cl=mono");
      else if (x === "chuong") args.push("-f", "lavfi", "-t", "1.2", "-i", "aevalsrc='0.25*sin(2*PI*880*t)*exp(-4*t)':s=24000");
      else { const t = join(D, x[0] === "sage" ? "dan" : "tn", ten(x) + ".mp3"); if (!existsSync(t)) throw new Error("Thiếu mảnh: " + x[1]); args.push("-i", t); }
      nhan.push(`[${i}:a]aresample=24000,aformat=channel_layouts=mono[a${i}]`);
    });
    args.push("-filter_complex", `${nhan.join(";")};${kb.map((_, i) => `[a${i}]`).join("")}concat=n=${kb.length}:v=0:a=1[o]`, "-map", "[o]", "-b:a", "64k", join(D, "bai", id + ".mp3"));
    execFileSync("ffmpeg", args);
    console.log(id, Math.round(readFileSync(join(D, "bai", id + ".mp3")).length / 8000), "giây");
  }
} else if (co("tai")) {
  canToken();
  for (const id of Object.keys(AM_THANH)) {
    const r = await goi({ taiLen: true, ten: `kb-${id}`, base64: readFileSync(join(co("tai"), "bai", id + ".mp3")).toString("base64") });
    if (!r.ok) throw new Error(`${id}: ${JSON.stringify(r).slice(0, 200)}`);
    console.log(r.url);
  }
} else if (co("dan")) {
  canToken();
  mkdirSync(join(co("dan"), "dan"), { recursive: true });
  const CACH = "Parle en français de France, ton neutre et posé, comme les consignes d'un examen officiel. Lis exactement chaque mot du texte, jusqu'à la dernière phrase, sans rien changer.";
  const m = new Map(Object.values(AM_THANH).flat().filter((x) => x[0] === "sage").map((x) => [ten(x), x[1]]));
  const ds = [...m].filter(([t]) => !existsSync(join(co("dan"), "dan", t + ".mp3")));
  console.log(ds.length, "mảnh lời dẫn,", ds.reduce((n, x) => n + x[1].length, 0), "ký tự");
  const lam = async ([t, chu]) => {
    const r = await goi({ ten: t, doan: [{ giong: "sage", cach: CACH, chu }] });
    if (!r.ok) throw new Error(`${t}: ${JSON.stringify(r).slice(0, 200)}`);
    const f = join(co("dan"), "dan", t + ".mp3"), goc = join(co("dan"), "dan", t + ".goc");
    writeFileSync(goc, Buffer.from(await (await fetch(`${r.url}?t=${Date.now()}`)).arrayBuffer()));
    canDo(goc, f);
    await goi({ xoa: true, ten: t }).catch(() => {});
  };
  for (let i = 0; i < ds.length; i += 5) await Promise.all(ds.slice(i, i + 5).map((x) => lam(x).catch(() => lam(x))));
} else { console.error("Cần --dan=, --ds=, --ghep= hoặc --tai="); process.exit(1); }
