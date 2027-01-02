/* Tạo 39 tệp giọng đọc « Question 1 » đến « Question 39 » cho phần Nghe thi thử TCF (02/01/2027).
 * Dùng chung mọi đề TCF: nghe/tcf-question-01.mp3 … Tệp đã có thì bỏ qua, chạy lại là làm tiếp.
 * Hỏi token TTS một lần (chữ gõ không hiện). KHÔNG cần db push.
 *
 * Chạy:  node scripts/nhap/tcf_doc_so_cau.mjs        (thêm --lam-lai 7 12 để thu lại câu 7 và 12) */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { GIAM_KHAO } from "./lo44_tcf_chung.mjs";
import { tenTepSoCau, SO_CAU_TOI_DA } from "../../src/shared/bangNgheTcf.js";

process.chdir(fileURLToPath(new URL("../../", import.meta.url)));
const env = Object.fromEntries(readFileSync(".env", "utf8").split(/\r?\n/).filter((l) => l.includes("=")).map((l) => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1)]));
const KHO = `${env.VITE_SUPABASE_URL}/storage/v1/object/public/nghe/`, ANON = env.VITE_SUPABASE_ANON_KEY;

const LE = ["", "un", "deux", "trois", "quatre", "cinq", "six", "sept", "huit", "neuf", "dix", "onze", "douze", "treize", "quatorze", "quinze", "seize", "dix-sept", "dix-huit", "dix-neuf"];
const bangChu = (n) => {
  if (n < 20) return LE[n];
  const chuc = ["", "", "vingt", "trente"][Math.floor(n / 10)], d = n % 10;
  return d === 0 ? chuc : d === 1 ? `${chuc} et un` : `${chuc}-${LE[d]}`;
};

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

const i = process.argv.indexOf("--lam-lai");
const lamLai = new Set(i < 0 ? [] : process.argv.slice(i + 1).map(Number));
const tatCa = Array.from({ length: SO_CAU_TOI_DA }, (_, k) => k + 1);
const co = await Promise.all(tatCa.map((n) => fetch(`${KHO}${tenTepSoCau(n)}.mp3`, { method: "HEAD" }).then((r) => r.ok).catch(() => false)));
const can = tatCa.filter((n, k) => !co[k] || lamLai.has(n));
if (!can.length) { console.error("Đã có đủ 39 tệp. Không còn gì để làm."); process.exit(0); }
console.error(`Cần tạo ${can.length} tệp.`);
if (process.argv.includes("--kho")) { console.error(can.map((n) => `Question ${bangChu(n)}.`).join(" ")); process.exit(0); }

const moi = process.env.TTS_ADMIN_TOKEN;
const raw = moi && !/\s/.test(moi.trim()) ? moi.trim() : await hoiToken();
if (!raw) { console.error("Chưa có token."); process.exit(1); }
let dung = null;
const tao = async (n) => {
  let cuoi = "";
  for (const t of dung ? [dung] : [raw, `<${raw}>`]) {
    for (let lan = 0; lan < 3; lan++) {
      const r = await fetch(`${env.VITE_SUPABASE_URL}/functions/v1/tao-audio`, {
        method: "POST", headers: { apikey: ANON, Authorization: `Bearer ${ANON}`, "x-admin-token": t, "Content-Type": "application/json" },
        body: JSON.stringify({ ten: tenTepSoCau(n), doan: [{ giong: "sage", cach: GIAM_KHAO, chu: `Question ${bangChu(n)}.` }] }),
      }).then((x) => x.json()).catch((e) => ({ ok: false, ma: String(e) }));
      if (r.ok) { dung = t; return; }
      cuoi = r.ma ?? r.message ?? "không rõ";
      if (cuoi === "CHI_GIAO_VIEN") break;
    }
  }
  throw new Error(cuoi === "CHI_GIAO_VIEN" ? "Token không đúng." : cuoi);
};
for (const n of can) {
  try { await tao(n); console.error("✔ Question", n); }
  catch (e) { console.error(`Dừng ở câu ${n}: ${e.message} Chạy lại lệnh này là làm tiếp.`); process.exit(1); }
}
console.error("\nXong. Đã có đủ 39 tệp. Chạy tiếp: node scripts/nhap/tcf_chuan_am_so_cau.mjs");
