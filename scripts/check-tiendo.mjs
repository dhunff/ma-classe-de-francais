/* npm run check:tiendo — tiến độ Luyện tập: blob ↔ bảng luyen_tap_luot (06/12, Phần A bước 4).
 *
 * Chạy scripts/so-tien-do.sql trên database THẬT (chỉ đọc, chỉ số đếm) rồi đòi mọi
 * mục khớp: best, max, tries tuyệt đối; at lệch ≤ 10 phút. Cần mạng + Supabase CLI.
 *
 * Vì sao khớp hist là đủ cho hạng, chứng nhận, khoá thứ tự: hangLuyenTap.js và
 * tienTrinhLuyenTap.js là hàm THUẦN của (hist, danh sách bài); cùng hist vào thì cùng
 * kết quả ra. Bộ này canh ĐẦU VÀO; check:luyentap canh các luật.
 *
 * Mục chỉ có ở bảng (lượt nộp sau 242 mà blob chưa có) hoặc chỉ ở blob (lượt chấm
 * hỏng ở máy chủ, chấm tại chỗ) được in ra nhưng không đánh hỏng: đó là hai nguồn
 * đi lệch theo thiết kế, không phải lỗi chép. */
import { execFileSync } from "node:child_process";

let out;
try {
  out = execFileSync("npx", ["supabase", "db", "query", "--remote", "--read-only", "-f", "scripts/so-tien-do.sql"],
    { encoding: "utf8", shell: true, stdio: ["ignore", "pipe", "pipe"] });
} catch (e) {
  console.log("check:tiendo không chạy được truy vấn:", (e.stdout || e.message || "").slice(0, 400));
  process.exit(1);
}
const json = JSON.parse(out.slice(out.indexOf("{")));
if (json.error) { console.log("check:tiendo lỗi:", json.error.message?.slice(0, 400)); process.exit(1); }
const r = json.rows?.[0] ?? {};
const n = (k) => Number(r[k] ?? NaN);

console.log(`  ${n("so_nguoi")} người, ${n("so_muc")} mục; chỉ ở bảng ${n("chi_co_o_bang")}, chỉ ở blob ${n("chi_co_o_blob")}`);
let fail = 0;
for (const k of ["lech_best", "lech_max", "lech_tries", "lech_at"]) {
  if (n(k) !== 0) { fail++; console.log(`  ✗ ${k} = ${r[k]}`); } else console.log(`  ✓ ${k} = 0`);
}
if (!(n("so_muc") > 0)) { fail++; console.log("  ✗ không đọc được mục nào: bảng trống hoặc truy vấn sai"); }
console.log(fail ? `check:tiendo ${fail} hỏng` : "check:tiendo khớp");
process.exit(fail ? 1 : 0);
