/* Kênh giáo viên đối tác (26/12, migration 330 đến 332): vai admin tách khỏi teacher, lớp, bài giao, đại sứ.
 * Phần nguy hiểm nhất là quyền, nên kiểm trước: teacher không được lọt vào is_teacher() (= quyền QUẢN TRỊ ở mọi policy cũ),
 * bảng mới phải khoá, hàm nội bộ không mở. Phần sau: mọi lời gọi RPC ở web có hàm thật, đúng tên tham số, đủ lời báo lỗi.
 * GOC=<thư mục> để phá thử trên bản sao. */
import { readFileSync, readdirSync, existsSync } from "node:fs";
const G = process.env.GOC ?? ".";
const doc = (p) => readFileSync(`${G}/${p}`, "utf8").replace(/\r/g, "");
const boSql = (s) => s.replace(/--.*$/gm, "");
const boJs = (s) => s.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
let dat = 0, hong = 0;
const ca = (ten, ok, them = "") => { if (ok) dat++; else { hong++; console.log(`  ✗ ${ten}${them ? `: ${them}` : ""}`); } };

const mig = readdirSync(`${G}/supabase/migrations`).filter((f) => f.endsWith(".sql")).sort((a, b) => parseInt(a) - parseInt(b));
const tat = mig.map((f) => [parseInt(f), boSql(doc(`supabase/migrations/${f}`))]);
const moi = tat.filter(([n]) => n >= 330).map(([, s]) => s).join("\n");
/* Bản cuối của một hàm: { ts: tham số, than }. */
const ham = (ten) => tat.flatMap(([, s]) => [...s.matchAll(new RegExp(`create (?:or replace )?function public\\.${ten}\\s*\\(([\\s\\S]*?)\\)\\s*returns([\\s\\S]*?)as (\\$\\w*\\$)([\\s\\S]*?)\\3`, "gi"))]).map((m) => ({ ts: m[1], dau: m[2], than: m[4] })).at(-1);

/* 1. Vai và quyền */
const it = ham("is_teacher")?.than ?? "";
ca("is_teacher() chỉ nhận admin và prof, không nhận teacher", /'admin'/.test(it) && /'prof'/.test(it) && !/'teacher'/.test(it));
ca("la_quan_tri() không nhận teacher", !!ham("la_quan_tri") && !/'teacher'/.test(ham("la_quan_tri").than));
for (const b of ["exercises", "questions", "exams", "exam_sections"]) ca(`${b} có policy RESTRICTIVE`, /as restrictive/i.test(moi) && new RegExp(`'${b}'|public\\.${b}\\b`).test(moi));
const bang = [...moi.matchAll(/create table (?:if not exists )?public\.(\w+)/g)].map((m) => m[1]);
ca("đọc được các bảng mới", bang.length >= 8, bang.join(", "));
const khoiRls = [...moi.matchAll(/foreach t in array array\[([^\]]+)\] loop([\s\S]*?)end loop/g)].filter((m) => /enable row level security/.test(m[2]) && /revoke all on public/.test(m[2])).map((m) => m[1]).join(",");
for (const b of bang) ca(`${b}: bật RLS và thu quyền mặc định`, khoiRls.includes(`'${b}'`) || (new RegExp(`alter table public\\.${b} enable row level security`).test(moi) && new RegExp(`revoke all on (?:table )?public\\.${b}\\b`).test(moi)));
ca("không cấp quyền ghi bảng nào cho trình duyệt", !/grant[^;']*\b(insert|update|delete|all)\b[^;']*\bon (?!function)[^;']*to[^;']*\b(anon|authenticated)\b/i.test(moi));
for (const h of moi.matchAll(/create or replace function public\.(\w+)\s*\([\s\S]*?as \$/gi)) if (/security definer/i.test(h[0])) ca(`${h[1]}: khoá search_path`, /set search_path (=|to) (?:'?public|'')/i.test(h[0]));
for (const h of [...new Set([...moi.matchAll(/function public\.(gv_\w+|qt_\w+)\(/g)].map((m) => m[1]))]) {
  if (h === "gv_thu_hoi_vip") continue;
  const t = ham(h).than;
  ca(`${h}: tự kiểm quyền`, h.startsWith("qt_") ? /la_quan_tri\(\)/.test(t) : /la_doi_tac\(\)|_la_gv\(\)|_lop_cua_gv\(|_bai_cua_gv\(|la_quan_tri\(\)/.test(t));
}
const anon = [...moi.matchAll(/[^;]*grant [^;]* to [^;]*\banon\b[^;]*;/g)].map((m) => m[0])
  // 353 cấp lại từng cột của `questions` để khoá lời giải, không thuộc kênh giáo viên: check:dapan canh danh sách cột đó.
  .filter((x) => !/grant select \([^)]*\)\s*on public\.questions to anon, authenticated;/.test(x))
  // 362: danh sách mã câu của kho bài, khách cũng đọc; check:db canh hàm này không trả đề hay đáp án.
  .filter((x) => !/grant execute on function public\.cau_nhe\(text\) to anon, authenticated;/.test(x));
ca("khách chưa đăng nhập chỉ gọi được gui_don_giao_vien", anon.length >= 1 && anon.every((x) => /if f\.n = 'gui_don_giao_vien' then/.test(x)), String(anon.length));
/* Trần hoa hồng (335: 40 %, để dành mức riêng cho KOL): bản CUỐI của hai CHECK và ba hàm phải cùng một số với web. */
const { DOI_TAC, QUY_MO, maTuTen, sachMa } = await import("../src/shared/doiTac.js");
const chot = (ten) => +([...moi.matchAll(new RegExp(`add constraint ${ten} check \\(\\w+ between 0 and (\\d+)\\)`, "g"))].at(-1)?.[1] ?? 0);
const tran = [chot("teacher_partner_profiles_commission_percent_check"), chot("teacher_commissions_percent_check"), ...["qt_dat_doi_tac", "qt_duyet_don"].map((h) => +(ham(h).than.match(/p_percent not between 0 and (\d+)/)?.[1] ?? 0))];
ca("trần hoa hồng giống nhau ở CHECK, hàm và web", tran.every((n) => n === DOI_TAC.tranHoaHong), tran.join(", "));
ca("hoa hồng hỏng không chặn việc cấp VIP", /_ghi_hoa_hong[\s\S]*?exception when others/.test(ham("nhan_tien_vip")?.than ?? ""));

/* 2. Web gọi gì thì máy chủ có nấy */
const tep = [];
const di = (d) => { for (const f of readdirSync(`${G}/${d}`, { withFileTypes: true })) f.isDirectory() ? di(`${d}/${f.name}`) : /\.jsx?$/.test(f.name) && f.name !== "preview.jsx" && tep.push(`${d}/${f.name}`); };
di("src");
const src = Object.fromEntries(tep.map((p) => [p, boJs(doc(p))]));
const goi = Object.entries(src).flatMap(([p, s]) => [...(/kenhLop\.js/.test(s) ? s : "").matchAll(/\b(?:goiLop|lam)\("(\w+_\w+)"(?:,\s*\{([^}]*)\})?/g), ...s.matchAll(/\bdoc\("(ma_gv_cua_toi|lop_cua_toi|bai_giao_cua_toi)"\)/g)].map((m) => [p, m[1], m[2] ?? ""]));
ca("thấy các lời gọi RPC", goi.length >= 25, String(goi.length));
for (const [p, h, ts] of goi) {
  const f = ham(h);
  if (!f) { ca(`${h} (${p}) có trong SQL`, false); continue; }
  const can = f.ts.split(/,(?![^(]*\))/).map((x) => x.trim()).filter(Boolean).map((x) => [x.split(/\s+/)[0], /default|=/i.test(x)]);
  const gui = [...ts.matchAll(/(?:^|,)\s*(\w+)\s*(?::|(?=,|\s*$))/g)].map((m) => m[1]).filter((x) => x.startsWith("p_") || x === "code");
  ca(`${h}: tham số khớp`, gui.every((g) => can.some(([c]) => c === g)) && can.every(([c, d]) => d || gui.includes(c)), `web ${gui} · SQL ${can.map(([c]) => c)}`);
}
const kl = src["src/shared/kenhLop.js"];
const maSql = [...new Set([...tat.filter(([n]) => n >= 331).map(([, s]) => s).join("\n").matchAll(/create or replace function public\.((?:gv|qt)_\w+|_cap_giao_vien|xem_ma_lop|join_class_by_code|tra_loi_moi_lop|roi_lop|dung_ma_qua|gui_don_giao_vien)\([\s\S]*?\$\$;/g)].flatMap((m) => [...m[0].matchAll(/'ma', '([A-Z_0-9]+)'/g)].map((x) => x[1])))];
for (const m of maSql) if (m !== "CHI_GIAO_VIEN") ca(`có lời báo cho lỗi ${m}`, new RegExp(`\\b${m}:`).test(kl));

/* 3. Luật ở màn hình */
const mtc = src["src/shared/maThayCo.js"];
ca("gợi ý mã thầy cô không hứa « không giới hạn »", !/không giới hạn|illimité|unlimited/i.test(mtc));
ca("gói 7 ngày không tự áp mã thầy cô", /k === "VIP_7D" && maDung === tuMa\.current/.test(src["src/screens/student/ThanhToanVip.jsx"]) && /goiRef\.current !== "VIP_7D"/.test(src["src/screens/student/ThanhToanVip.jsx"]));
ca("link mời hỏi lại, không vào lớp ngầm", !/useEffect\([^;]*join_class_by_code/.test(src["src/screens/student/LopCuaToi.jsx"]) && /xem_ma_lop/.test(src["src/screens/student/LopCuaToi.jsx"]));
const nav = src["src/layout/navItems.js"];
ca("ba trang chủ theo vai", /admin: "\/admin\/dashboard"/.test(nav) && /teacher: "\/professeur\/dashboard"/.test(nav));
ca("menu giáo viên không trỏ vào /admin", !/"\/admin/.test(nav.match(/TEACHER_NAV = [\s\S]*?\n\];/)?.[0] ?? '"/admin'));
const { vaoDuoc } = await import(existsSync("src/shared/authRole.js") ? "../src/shared/authRole.js" : "");
ca("giáo viên không vào cổng quản trị", !vaoDuoc("teacher", "admin") && vaoDuoc("teacher", "teacher") && vaoDuoc("teacher", "eleve"));
ca("học viên chỉ vào góc học viên", !vaoDuoc("eleve", "teacher") && !vaoDuoc("eleve", "admin") && vaoDuoc("eleve", "eleve"));
ca("quản trị vào được cả ba", ["admin", "teacher", "eleve"].every((c) => vaoDuoc("admin", c)));
ca("/admin không lập chỉ mục", /Disallow: \/admin\//.test(doc("public/robots.txt")));

/* 4. Cổng giáo viên làm lại (27/12, migration 333) */
const than = (h) => ham(h)?.than ?? "";
ca("phòng giám sát bắt buộc ở máy chủ", /_can_giam_sat\(/.test(than("bat_dau_thi")) && /CAN_GIAM_SAT/.test(than("bat_dau_thi")));
ca("phòng giám sát bắt buộc ở sảnh thi", /batGiamSat=\{phaiGiamSat\(/.test(src["src/screens/exam/ExamMode.jsx"]) && /CAN_GIAM_SAT/.test(src["src/screens/exam/ExamMode.jsx"]) && /batGiamSat \? "cuc_cang"/.test(src["src/screens/exam/SanhThi.jsx"]));
ca("mã đại sứ đặt đúng một lần, khoá dòng", /ma_tu_dat_luc is not null[\s\S]*?DA_DAT_MA/.test(than("gv_dat_ma_dai_su")) && /for update/.test(than("gv_dat_ma_dai_su")));
for (const h of ["gv_so_diem", "gv_hs_lop"]) ca(`${h} chỉ lớp của mình`, /_lop_cua_gv\(p_lop\)/.test(than(h)));
ca("gv_bai_lam chỉ bài của mình và học viên được giao", /not public\._bai_cua_gv\(p_id\) or not public\._hs_nhan_bai\(p_id, p_hs\)/.test(than("gv_bai_lam")));
const gvJs = Object.entries(src).filter(([p]) => p.startsWith("src/screens/giaoVien/"));
ca("màn giáo viên không chạm bảng riêng tư", gvJs.every(([, s]) => !/from\("(profiles|attempts|answers|vip_\w+|submissions|po_cham|tcf_cham|pe_ai_goi_y)"\)/.test(s)));
ca("màn giáo viên không ghi thẳng bảng nào", gvJs.every(([, s]) => !/\.(insert|update|upsert|delete)\(/.test(s.replace(/\b\w+\.delete\("?\w+"?\)/g, ""))));
ca("CSV có BOM và chặn công thức", /\\ufeff/.test(src["src/screens/giaoVien/SoDiem.jsx"]) && src["src/screens/giaoVien/SoDiem.jsx"].includes("[=+\\-@"));
const cuCu = Object.entries(src).filter(([p, s]) => p !== "src/App.jsx" && /\/professeur\/(lop|bai-giao|dai-su)\b/.test(s)).map(([p]) => p);
ca("không còn lối nào trỏ đường cũ", cuCu.length === 0, cuCu.join(", "));
const duong = [...src["src/App.jsx"].matchAll(/path="(\/professeur\/[\w-]+)"/g)].map((m) => m[1]);
const tro = [...new Set(gvJs.flatMap(([, s]) => [...s.matchAll(/["`](\/professeur\/[\w-]+)/g)].map((m) => m[1])))];
ca("mọi lối trong cổng giáo viên có route", tro.length >= 4 && tro.every((d) => duong.includes(d)), tro.filter((d) => !duong.includes(d)).join(", "));
const { maGioiThieuTuDiaChi } = await import("../src/shared/maThayCo.js").catch(() => ({}));
if (maGioiThieuTuDiaChi) ca("link giới thiệu chỉ nhận chữ và số", maGioiThieuTuDiaChi("?ma=cogiaoan") === "COGIAOAN" && maGioiThieuTuDiaChi("?ma=<b>x</b>") === null && maGioiThieuTuDiaChi("?ma=ab") === null);
else ca("link giới thiệu chỉ nhận chữ và số", /\^\[A-Z0-9\]\{3,20\}\$/.test(mtc));

/* 5. Phía học viên (27/12, migration 334) */
const lct = src["src/screens/student/LopCuaToi.jsx"], ttv = src["src/screens/student/ThanhToanVip.jsx"], bg = src["src/screens/public/BangGia.jsx"];
ca("hộp xác nhận nói rõ giáo viên xem được gì", (lct.match(/\{THAY_XEM\(\)\}/g) ?? []).length >= 2 && /kieu: "xem"/.test(lct));
ca("mã nhớ trên máy chỉ mở hộp hỏi", /maLink \|\| maLopCho\(\)/.test(lct) && /quenMaLop\(\)/.test(lct) && !/join_class_by_code/.test(src["src/shared/veSauDangNhap.js"] + src["src/routes/RequireRole.jsx"] + src["src/App.jsx"]));
ca("chưa đăng nhập thì nhớ mã", /nhoMaLop\(lopCho\)/.test(src["src/routes/RequireRole.jsx"]) && /veLopCho\(\)/.test(src["src/App.jsx"]));
ca("trang bài tập không có Léon thứ hai", /\/etudiant\/devoirs"\s*\|\|/.test(src["src/shared/leon.jsx"].match(/function LeonTheoTrang[\s\S]*?return null/)?.[0] ?? ""));
ca("banner mã thầy cô lấy số từ máy chủ", /laMaThay/.test(ttv) && /uuDaiMa\(/.test(ttv) && /uuDaiMa\(thay\)/.test(bg) && ![ttv, bg, lct].some((s) => /15\s*%|7 ngày VIP/.test(s)));
ca("học viên đọc được điểm từng phần", /'phan'/.test(than("bai_giao_cua_toi")) && /_diem_phan\(a\.id, \(select auth\.uid\(\)\)\)/.test(than("bai_giao_cua_toi")) && !/answer_key/.test(than("bai_giao_cua_toi")));
ca("điểm Nói tự chấm không mang nhãn AI", /c\.nguon = 'ai'/.test(than("_diem_phan")));
const { conLai, diemHien } = await import("../src/shared/hanNop.js");
const L0 = Date.parse("2026-12-27T10:00:00Z"), con = (g) => { const c = conLai(new Date(L0 + g * 36e5), L0); return c.loai + (c.n ?? ""); };
ca("đếm ngược hạn nộp làm tròn xuống", [con(49), con(47), con(23.5), con(0.5), con(0.001), con(0), con(-1)].join() === "ngay2,ngay1,gio23,phut30,phut1,qua,qua", [con(49), con(47), con(23.5), con(0.5), con(0.001), con(0), con(-1)].join());
ca("nhãn điểm theo người chấm", diemHien({ phan: [{ code: "PE", diem: 1, tong: 25, ai: true }, { code: "PO", diem: 0, tong: 25, ai: false }, { code: "CO", diem: 3, tong: 7, ai: false }] }).map((d) => d.kieu).join() === "ai,ghi,may");
ca("máy chủ chưa có 334 vẫn hiện điểm cũ, không có điểm thì để trống", diemHien({ tt: { diem: 5, tong: 7 } })[0]?.diem === 5 && diemHien({ tt: { diem: null, tong: null } }).length === 0);
/* 6. Trang mời giáo viên và duyệt đơn (27/12, migration 335) */
const dt = src["src/screens/public/DoiTacGiaoVien.jsx"], qlg = src["src/screens/teacher/QuanLyGiaoVien.jsx"], cap = than("_cap_giao_vien");
ca("điều kiện hợp tác trên web khớp SQL", cap.includes(`(v_ma, ${DOI_TAC.giam}, ${DOI_TAC.tangNgay},`) && new RegExp(`commission_percent int not null default ${DOI_TAC.hoaHong}\\b`).test(moi) && moi.includes(`>= ${DOI_TAC.soLop} then`) && moi.includes(`interval '${DOI_TAC.choNgay} days'`) && moi.includes(`amount >= ${DOI_TAC.rutTu}`));
ca("trang mời không gõ tay con số của chương trình", !/\b(15|25|40)\s?%/.test(dt) && !/80\s?%/.test(dt));
ca("trang mời không hứa « không giới hạn »", !/không giới hạn|illimité|unlimited/i.test(dt));
ca("quy mô lớp web ↔ SQL", QUY_MO.every((q) => than("gui_don_giao_vien").includes(`'${q}'`) && dt.includes(q) && qlg.includes(q)));
ca("đang đăng nhập thì đơn lấy email của tài khoản", /from auth\.users where id = auth\.uid\(\)\), lower\(btrim/.test(than("gui_don_giao_vien")));
ca("đơn thứ hai không đè mã đang dùng", /if not public\._la_doi_tac\(v\) then\s*k := public\._cap_giao_vien/.test(than("qt_duyet_don")));
ca("màn quản trị không nhận IP người gửi đơn", /to_jsonb\(a\) - 'ip'/.test(than("qt_kenh_giao_vien")));
ca("mã gợi ý từ họ tên luôn đúng dạng", ["Nguyễn Thị Lan Anh", "Đỗ Đức", "An", "", "李", "Quang A", "Marie-Claire D'Arc"].every((t) => /^[A-Z0-9]{3,20}$/.test(maTuTen(t)) && !maTuTen(t).startsWith("QUA")) && maTuTen("Nguyễn Thị Lan Anh") === "LANANH" && sachMa("cô anh-1") === "CANH1");
ca("trang mời có route, dựng sẵn HTML, sitemap, chân trang và bảng giá", /path="\/doi-tac-giao-vien"/.test(src["src/App.jsx"]) && (doc("src/prerender.jsx").match(/"\/doi-tac-giao-vien"/g) ?? []).length === 2 && doc("public/sitemap.xml").includes("/doi-tac-giao-vien<") && /"\/doi-tac-giao-vien"/.test(src["src/screens/public/KhungCongKhai.jsx"]) && /"\/doi-tac-giao-vien"/.test(bg));
ca("chính sách bảo mật có mục đơn giáo viên", /Đơn đăng ký giáo viên đối tác/.test(src["src/screens/public/TrangPhapLy.jsx"]));
const gb = boJs(doc("src/screens/giaoVien/GiaoBai.jsx")), mucLuc = boJs(doc("src/content/giaoTrinh/mucLucGT.js"));
ca("giao bài lọc được theo giáo trình: đọc e.giaoTrinh, có nút, ô chọn chủ đề, tìm theo tên chủ đề", /from "\.\.\/\.\.\/content\/giaoTrinh\/mucLucGT\.js"/.test(gb) && /gt: gtCua\(e\.giaoTrinh\)/.test(gb) && /khopGT\(x\.gt, loc\)/.test(gb) && /doi\("gt"\)/.test(gb) && /dsMucLocGT\(loc\.cap, tr\)/.test(gb) && /x\.chuGT \?\? ""/.test(gb));
ca("giao bài không kéo cả giáo trình về, mục lục chạy được bằng Node", !/giaoTrinh\/a[12]\//.test(gb + mucLuc) && !/\.jsx"|from "\.\/a[12]\//.test(mucLuc));
console.log(`check:kenhgv: ${dat} đạt, ${hong} hỏng`);
process.exit(hong ? 1 : 0);
