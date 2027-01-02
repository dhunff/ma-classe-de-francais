/* Mỗi mục trong thanh bên phải dẫn tới một màn hình có thật — ở app THẬT lẫn
 * ở trang xem thử.
 *
 * Bộ kiểm này sinh ra từ hai lỗi cùng một họ, cách nhau vài phút:
 *
 * 1. Thi thử được viết xong, có route trong App.jsx, nhưng KHÔNG có mục menu.
 *    Một màn hình không ai tới được thì chưa làm xong, dù mã có chạy đúng.
 *
 * 2. Vá xong (1) thì lộ ra trang xem thử đã lệch từ lâu: BẢY mục dẫn tới trang
 *    trống, vì các route trong preview.jsx còn trỏ vào những đường dẫn app thật
 *    đã đổi tên (/etudiant/bibliotheque, /etudiant/parametres…). Trang xem thử
 *    tồn tại để kiểm chứng diện mạo — mà chính nó lại nói dối.
 *
 * navItems.js đã tự viết: "Không có mục nào không có màn hình đứng sau."
 * Bộ kiểm này chỉ làm cho câu đó thành ràng buộc thay vì lời hứa.
 *
 * Chứng minh nó bắt được lỗi: xoá dòng `/etudiant/examen` khỏi STUDENT_NAV,
 * hoặc xoá khối sinh Stub trong preview.jsx — phải FAIL.
 */

import { readFileSync } from "node:fs";

const nav = readFileSync("src/layout/navItems.js", "utf8");
const app = readFileSync("src/App.jsx", "utf8");
const prev = readFileSync("src/preview.jsx", "utf8");

let pass = 0, fail = 0;
const no = (m) => { fail++; console.log("  ✗ " + m); };

const muc = [...nav.matchAll(/\{\s*to:\s*"([^"]+)"[^}]*labelKey:\s*"([^"]+)"/g)]
  .map((m) => ({ to: m[1], labelKey: m[2] }));

if (muc.length < 10) no(`chỉ đọc được ${muc.length} mục menu — regex hỏng?`);
else pass++;

/* ── 1. app thật phải có route ──
   Route có thể khai báo tay (`path="/x"`) hoặc sinh từ NAV bằng vòng lặp
   (`{STUDENT_NAV.filter(...).map(...)}`). Nhận cả hai. */
const sinhTuNav = (src, ten) =>
  new RegExp(`\\{\\s*${ten}\\s*\\.\\s*filter\\([\\s\\S]{0,200}?\\.map\\(`).test(src);

const appTayRoutes = [...app.matchAll(/path="([^"]+)"/g)].map((m) => m[1]);
const appSinhStudent = sinhTuNav(app, "STUDENT_NAV");
const appSinhTeacher = sinhTuNav(app, "TEACHER_NAV"), appSinhAdmin = sinhTuNav(app, "ADMIN_NAV");
const cua = (to, hs, gv, qt) => (to.startsWith("/etudiant") ? hs : to.startsWith("/professeur") ? gv : qt);

for (const m of muc) {
  const duocSinh = cua(m.to, appSinhStudent, appSinhTeacher, appSinhAdmin);
  /* Mục sinh tự động chỉ được tính khi nó CÓ `view` — App.jsx lọc theo trường
     đó. Không có view thì phải khai báo tay. */
  const coView = new RegExp(`to:\\s*"${m.to}"[^}]*view:`).test(nav);
  if (appTayRoutes.includes(m.to) || (duocSinh && coView)) pass++;
  else no(`App.jsx không có route cho mục "${m.to}" → bấm vào ra trang trống`);
}

/* ── 2. trang xem thử phải có route ── */
const prevTayRoutes = [...prev.matchAll(/path="([^"]+)"/g)].map((m) => m[1]);
const prevSinhStudent = sinhTuNav(prev, "STUDENT_NAV");
const prevSinhTeacher = sinhTuNav(prev, "TEACHER_NAV"), prevSinhAdmin = sinhTuNav(prev, "ADMIN_NAV");

for (const m of muc) {
  const duocSinh = cua(m.to, prevSinhStudent, prevSinhTeacher, prevSinhAdmin);
  if (prevTayRoutes.includes(m.to) || duocSinh) pass++;
  else no(`preview.jsx không có route cho mục "${m.to}" → trang xem thử nói dối`);
}

/* ── 3. nhãn phải có trong CẢ HAI từ điển ──
   preview.jsx có từ điển RIÊNG. Thiếu khoá ở đó thì thanh bên hiện "nav.exam"
   thay vì "Thi thử" — chính file preview.jsx đã ghi cảnh báo này. */
const i18n = readFileSync("src/shared/i18n.jsx", "utf8");
for (const m of muc) {
  const khoa = m.labelKey.replace(/^nav\./, "");
  const reg = new RegExp(`\\b${khoa}\\s*:`);
  if (!reg.test(i18n)) no(`i18n.jsx thiếu khoá ${m.labelKey}`); else pass++;
  if (!reg.test(prev)) no(`preview.jsx thiếu khoá ${m.labelKey} trong từ điển riêng`); else pass++;
}

/* ── 4. CHIỀU NGƯỢC LẠI: màn hình có route mà không có lối vào ──
 *
 * Ba mục trên chỉ kiểm "mỗi mục menu có màn hình". Chúng KHÔNG bắt được lỗi
 * thật sự đã xảy ra: viết xong Mode Examen, khai route, quên mục menu — và bỏ
 * một mục menu đi thì các mục trên chỉ có ít việc hơn để kiểm, vẫn xanh.
 *
 * Bản đầu của file này dừng ở đó và tôi tưởng đã chứng minh được. Chưa: gỡ
 * đúng dòng đã quên rồi chạy lại vẫn 53/53.
 *
 * Nên phải kiểm cả chiều ngược. Ngoại lệ phải khai báo TƯỜNG MINH ở đây, để
 * "route không có lối vào" luôn là một quyết định ai đó viết ra, chứ không
 * phải một thứ bị quên. */
const CO_Y_KHONG_CO_MUC = {
  "/professeur/classes/:id": "Một lớp (26/12): mở từ danh sách ở /professeur/classes.",
  "/etudiant/kiem-tra":
    "Kiểm tra định kỳ (07/12, Phần D chặng 7): chỉ MỜI, vào từ thẻ TheKiemTra ở « Ôn hôm nay », không có mục menu riêng.",
  "/etudiant/the-cua-toi":
    "Đường cũ (23/12): chuyển về /etudiant/bo-the?tab=cua-toi, phần « Thẻ của tôi » trong tab Flashcard.",
  "/etudiant/tro-choi/:ma":
    "Một trò trong sảnh Trò chơi (27/10): vào từ thẻ ở /etudiant/tro-choi.",
  "/admin/ngu-phap/:ma":
    "Giáo viên mở bài ngữ pháp từ nút « Mở bài » ở màn Báo lỗi ngữ pháp (25/10).",
  "/etudiant/bai-luyen":
    "« Bài luyện của tôi » (23/10): thẻ trên Trang chủ gỡ 31/12 (chủ dự án); route giữ lại để không mất màn hình.",
  "/etudiant/lo-trinh":
    "Tab « Lộ trình » của mục « Học tập » (26/10: Ngữ pháp đứng đầu): vào bằng HocTapTab.jsx; mục menu trỏ /etudiant/ngu-phap, `khop` gồm đường này.",
  "/etudiant/bo-the":
    "Tab « Flashcard » của mục « Học tập » (23/12): vào bằng HocTapTab.jsx; `khop` của mục Học tập gồm đường này.",
  "/etudiant/luyen-thi":
    "Địa chỉ in trong các bản sách dựng thử (02/01/2027): chuyển về /s/<mã> hoặc Giáo trình.",
  "/etudiant/thach-dau":
    "Đường cũ (23/12): chuyển về /etudiant/bo-the?tab=dau, phần « Thách đấu » trong tab Flashcard.",
  "/etudiant/nghe-noi":
    "Tab « Nghe & Nói » của mục « Học tập » (27/10): vào bằng HocTapTab.jsx; `khop` của mục Học tập gồm đường này.",
  "/etudiant/tu-vung":
    "Tab « Từ vựng » của mục « Học tập » (10/11): vào bằng HocTapTab.jsx; `khop` của mục Học tập gồm đường này.",
  "/etudiant/tu-vung/:ma":
    "Trang một chủ đề từ vựng (10/11): mở từ danh sách chủ đề ở /etudiant/tu-vung.",
  "/etudiant/boutique-xp":
    "Tiệm Quà Léon (26/12): vào từ ví XP ở thanh trên, ô chuỗi ngày học và mục FAQ.",
  "/etudiant/on-hom-nay":
    "« Ôn hôm nay » rời thanh bên 10/12 (chủ dự án): thẻ ở trang chủ gỡ 31/12 (chủ dự án); vào bằng ô tìm kiếm.",
  "/etudiant/progression":
    "« Ma progression » đã rời menu theo yêu cầu; route giữ lại để không mất màn hình.",
  "/etudiant/resultats":
    "« Kết quả thi » vào bằng nút trong màn Thi thử (08/10), không nằm ở menu.",
  "/etudiant/ngu-phap/:ma":
    "Trang từng bài học, vào từ danh sách « Học ngữ pháp » (15/10).",
  "/etudiant/rendus":
    "Đường cũ của « Đã nộp », nay là tab trong « Bài tập được giao » (08/10).",
};

const routeNguoiDung = appTayRoutes.filter(
  (r) => /^\/(etudiant|professeur|admin)\//.test(r) && !r.includes("*"),
);
for (const r of routeNguoiDung) {
  if (muc.some((m) => m.to === r)) { pass++; continue; }
  if (CO_Y_KHONG_CO_MUC[r]) { pass++; continue; }
  no(`route "${r}" không có mục menu nào trỏ tới — không ai vào được.\n`
    + `      Thêm vào navItems.js, hoặc khai lý do vào CO_Y_KHONG_CO_MUC trong file này.`);
}

/* 5. FAQ xếp câu vào nhóm theo CHỈ SỐ: câu quên xếp thì biến mất khỏi trang mà không báo gì (câu « liên hệ ở đâu », 30/12). */
{
  const pl = readFileSync("src/screens/public/TrangPhapLy.jsx", "utf8");
  const doan = (tu, den) => pl.slice(pl.indexOf(tu), pl.indexOf(den));
  const soCau = [...doan("const HOI_DAP =", "const HOI_DAP_BAN_QUYEN").matchAll(/^  \[tr\(/gm)].length;
  const xep = [...doan("const NHOM_FAQ =", "const boDau").matchAll(/, \[([\d, ]+)\]/g)].flatMap((m) => m[1].split(",").map(Number)).sort((x, y) => x - y);
  if (soCau > 10 && xep.length === soCau && xep.every((x, i) => x === i)) pass++;
  else no(`FAQ có ${soCau} câu nhưng các nhóm xếp [${xep}]: mỗi câu phải nằm trong đúng một nhóm (NHOM_FAQ).`);
}

console.log(fail ? `\n${pass} đạt, ${fail} hỏng` : `\n${pass} đạt, 0 hỏng`);
process.exit(fail ? 1 : 0);
