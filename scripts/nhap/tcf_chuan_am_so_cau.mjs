/* Chỉnh 39 tệp « Question N » cho to đều nhau và ngang đoạn nghe (02/01/2027).
 * Giọng tổng hợp trả về mỗi tệp một mức (đo: -36 đến -23 LUFS, đoạn nghe TCF Canada giữa là -23), nên tải từ kho,
 * cắt lặng hai đầu, đưa về -23 LUFS, chừa 0,2 giây trước và 0,8 giây sau, rồi ghi vào public/am-thanh/tcf/.
 * Web phát bản trong public. Không cần token. Thu lại câu nào (tcf_doc_so_cau.mjs --lam-lai N) thì chạy lại tệp này rồi commit.
 *
 * Chạy:  node scripts/nhap/tcf_chuan_am_so_cau.mjs */
import { readFileSync, writeFileSync, mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import ff from "ffmpeg-static";
import { tenTepSoCau, SO_CAU_TOI_DA } from "../../src/shared/bangNgheTcf.js";

process.chdir(fileURLToPath(new URL("../../", import.meta.url)));
const url = readFileSync(".env", "utf8").match(/^VITE_SUPABASE_URL=(.*)$/m)[1].trim();
const RA = "public/am-thanh/tcf", MUC = -23;
mkdirSync(RA, { recursive: true });
const tam = mkdtempSync(path.join(tmpdir(), "tcf-so-"));
const chay = (...a) => { const r = spawnSync(ff, ["-hide_banner", "-y", ...a], { encoding: "utf8" }); if (r.status !== 0) throw new Error(r.stderr.slice(-300)); return r.stderr; };
const doMuc = (f) => Number(chay("-i", f, "-af", "ebur128", "-f", "null", "-").match(/Summary:[\s\S]*?I:\s+([-\d.]+)/)[1]);
const CAT = "silenceremove=start_periods=1:start_threshold=-50dB";
try {
  const ds = Array.from({ length: SO_CAU_TOI_DA }, (_, k) => tenTepSoCau(k + 1));
  await Promise.all(ds.map(async (t) => {
    const r = await fetch(`${url}/storage/v1/object/public/nghe/${t}.mp3`);
    if (!r.ok) throw new Error(`Thiếu ${t} trong kho: chạy tcf_doc_so_cau.mjs trước.`);
    writeFileSync(path.join(tam, `${t}.mp3`), Buffer.from(await r.arrayBuffer()));
  }));
  for (const t of ds) {
    const gon = path.join(tam, `${t}.wav`), ra = `${RA}/${t}.mp3`;
    chay("-i", path.join(tam, `${t}.mp3`), "-af", `${CAT},areverse,${CAT},areverse,afade=t=in:d=0.01`, "-ar", "24000", "-ac", "1", gon);
    const tang = MUC - doMuc(gon);
    chay("-i", gon, "-af", `volume=${tang.toFixed(1)}dB,alimiter=limit=0.89:level=false,adelay=200,apad=pad_dur=0.8`, "-b:a", "64k", ra);
  }
  console.error(`Xong ${ds.length} tệp ở ${RA}/.`);
} finally { rmSync(tam, { recursive: true, force: true }); }
