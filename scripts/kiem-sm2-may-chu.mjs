/* node scripts/kiem-sm2-may-chu.mjs — so _sm2_buoc trên database THẬT với onLai (sm2.js).
 * Chỉ đọc (db query --remote --read-only). Chạy sau khi migration 252 đã lên production. */
import { execSync } from "node:child_process";
import { onLai, ngayCong } from "../src/shared/sm2.js";

const out = execSync("npx supabase db query --remote --read-only -o json -f scripts/kiem-sm2-may-chu.sql", { encoding: "utf8", maxBuffer: 1 << 26 });
const dau = out.indexOf("[");
const rows = JSON.parse(out.slice(dau, out.lastIndexOf("]") + 1));
const moc = new Date(2026, 11, 6);
let lech = 0;
for (const x of rows) {
  const kq = typeof x.kq === "string" ? JSON.parse(x.kq) : x.kq;
  if (x.ease === 2.5 && x.reps === 5 && x.khoang === 40 && x.q === 5 && kq.khoang <= 10) {
    if (kq.khoang !== 10) { lech++; console.log("  ✗ L6", kq); }
    continue;
  }
  const a = onLai({ ease: x.ease, reps: x.reps, lapses: 2, interval_days: x.khoang }, x.q, moc);
  const ok = a.reps === kq.reps && a.lapses === kq.lapses && a.interval_days === kq.khoang
    && Math.abs(a.ease - kq.ease) < 1e-9 && ngayCong(a.interval_days, moc) === kq.han;
  if (!ok) { lech++; if (lech <= 10) console.log("  ✗", x, a); }
}
console.log(`kiem-sm2-may-chu: ${rows.length} ca, lệch ${lech}`);
process.exit(lech ? 1 : 0);
