/* check:khoidong (26/12): mở thẳng hay F5 một trang trong vỏ app không được ra trang trắng, và mục đang chọn ở
 * thanh bên luôn đọc được. Đọc nguồn; có dist/ thì kiểm luôn bản dựng. */
import { readFileSync, existsSync } from "node:fs";
let dat = 0, rot = 0;
const ca = (ten, dk) => { if (dk) dat++; else { rot++; console.log("RỚT:", ten); } };
const doc = (f) => readFileSync(f, "utf8").replace(/\r\n/g, "\n");

const v = JSON.parse(doc("vercel.json")), luat = v.rewrites.map((r) => [new RegExp(`^${r.source}$`), r.destination]);
const toi = (d) => luat.find(([re]) => re.test(d))?.[1];
for (const d of ["/etudiant/tcf-canada", "/etudiant/compte", "/etudiant/tu-vung/ville", "/professeur/dashboard", "/login", "/etudiant/assets-cu"]) ca(`${d} về app.html`, toi(d) === "/app.html");
ca("tệp mã thiếu thì 404, không trả HTML", toi("/assets/index-cu.js") === undefined);

const kd = doc("public/khoi-dong.js"), html = doc("index.html"), dung = doc("scripts/prerender.mjs");
ca("bộ canh nạp trước mã chính", html.indexOf('src="/khoi-dong.js"') > 0 && html.indexOf('src="/khoi-dong.js"') < html.indexOf("/src/main.jsx"));
ca("chỉ tự tải lại một lần, không trong phòng thi", /60000\) window\.location\.reload\(\); else bao\(\)/.test(kd) && /getElementById\("mcf-phong-thi"\)\) return/.test(kd));
ca("app.html có màn chờ", /writeFileSync\("dist\/app\.html", khuon\.replace\([^\n]*MAN_CHO/.test(dung) && /id="mcf-khoi-dong"/.test(dung) && /data-nut hidden/.test(dung));
if (existsSync("dist/app.html")) { const a = doc("dist/app.html"); ca("bản dựng: màn chờ nằm trong #root, bộ canh đứng trước mã", /<div id="root"><div id="mcf-khoi-dong"/.test(a) && a.indexOf("/khoi-dong.js") > 0 && a.indexOf("/khoi-dong.js") < a.search(/\/assets\/index-[^"]+\.js/)); }

const app = doc("src/App.jsx");
ca("một nguồn dữ liệu hỏng không làm kẹt màn chờ", /Promise\.allSettled\(\[\s*loadAssignments/.test(app));

ca("mạng đứng vẫn vào được trang", /setTimeout\(\(\) => setLoading\(false\), \d+\)/.test(app));

const hoi = app.match(/const hen = setTimeout\(\(\) => \{\s*if \(cancelled\)[\s\S]*?\}, \d+\);/)?.[0] ?? "";
ca("kiểm tra đăng nhập treo vẫn vào được trang, không xoá phiên đã lưu", hoi.includes("setAuthChecked(true)") && hoi.includes("setSessionRaw(saved)") && !hoi.includes("removeItem"));

const tb = doc("src/layout/Sidebar.jsx");
ca("mục đang chọn: nền trắng, chữ xanh đậm trên cùng một thẻ", /isActive \? "bg-white font-bold text-\[#1E3A8A\]/.test(tb));
ca("mục menu không chuyển màu dần", (() => { const m = tb.slice(tb.indexOf("active:scale-[0.98]"), tb.indexOf("<Label expanded")); return m.length > 500 && !/transition-colors|transition-\[[^\]]*color/.test(m); })());
console.log(`check:khoidong: ${dat} đạt, ${rot} rớt`);
process.exit(rot ? 1 : 0);
