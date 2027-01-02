/* check:goivip (26/12/2026): bốn gói VIP, mã ưu đãi, hạn mức (migration 326).
 *   1. Danh mục JS (_shared/goiVip.js) khớp từng ô với bảng vip_goi mà migration nạp, và khớp giá đã duyệt.
 *   2. Nội dung chuyển khoản: tạo rồi đọc lại được cả bốn mã, kể cả khi ngân hàng chèn chữ hay nuốt dấu cách;
 *      bài lẻ và bộ Flashcard không bị nhận nhầm thành gói VIP.
 *   3. Tiền chỉ thành ngày VIP qua nhan_tien_vip; hàm nhạy cảm không mở cho trình duyệt.
 *   4. Hạn mức in ra màn hình khớp số trong SQL; năm hàm AI đều đi qua dungLuotAi và có hoàn lượt.
 *   5. Bấm « Bắt đầu thi » không trừ lượt; phòng thi báo nhịp.
 *   7. Trang công khai /bang-gia: giữ đúng gói qua bước đăng nhập, không bị lừa sang trang khác, giá không gõ tay. */
import { readFileSync, readdirSync } from "node:fs";
import { VIP_PLANS, FREE, docCkVip, noiDungCk, goiTheoMa } from "../supabase/functions/_shared/goiVip.js";
import { VIP, HAN_MUC, SANG_LAP, goiVip, nhanDanhMuc } from "../src/shared/vip.js";
import { veSauDangNhap, duongDangNhap, goiTuDiaChi } from "../src/shared/veSauDangNhap.js";

let dat = 0, hong = 0;
const ca = (ten, dk) => { if (dk) dat++; else { hong++; console.log("  ✗ " + ten); } };
const doc = (f) => readFileSync(f, "utf8").replace(/\r\n/g, "\n");
const boJs = (s) => s.replace(/\/\*[\s\S]*?\*\//g, "").split("\n").filter((d) => !d.trim().startsWith("//")).join("\n");
const mig = "supabase/migrations/";
const cacMig = readdirSync(mig).filter((x) => x.endsWith(".sql")).sort().map((x) => doc(mig + x).replace(/--.*$/gm, ""));
/* Bản MỚI NHẤT của một hàm SQL: migration sau có thể viết lại. */
const ham = (ten) => cacMig.map((s) => s.match(new RegExp(`create or replace function public\\.${ten}\\([\\s\\S]*?\\n(?:end )?\\$(?:function)?\\$;`))?.[0]).filter(Boolean).at(-1) ?? "";

/* access.js nạp Supabase nên không import được bằng Node: chạy đúng hai hàm memo lấy từ mã nguồn. */
const acc = doc("src/shared/access.js");
const paymentMemo = new Function(`${acc.match(/const memoSafe =[\s\S]*?;\n/)[0]} return ${acc.match(/export const paymentMemo = ([\s\S]*?);\n/)[1]}`)();

/* 1 */
const nap = cacMig.map((s) => s.match(/insert into public\.vip_goi\s*\(([^)]*)\)\s*values\s*([\s\S]*?)on conflict/)).filter(Boolean).at(-1);
ca("tìm thấy câu nạp vip_goi", !!nap);
const cot = nap[1].split(",").map((x) => x.trim());
const dong = [...nap[2].matchAll(/\(([^()]*)\)/g)].map((m) => Object.fromEntries(m[1].split(",").map((v, i) => [cot[i], v.trim().replace(/^'|'$/g, "")])));
ca("vip_goi có đúng bốn gói của danh mục", dong.length === 4 && dong.every((d) => VIP_PLANS[d.goi]));
const so = (x) => (x == null || x === "null" ? null : Number(x));
for (const d of dong) {
  const g = VIP_PLANS[d.goi] ?? { tran: {} }, goi = g.tran.ky === "goi";
  ca(`${d.goi}: mã, giá, giá gốc, số ngày`, d.ma_ck === g.maCk && so(d.gia) === g.gia && so(d.gia_goc) === g.giaGoc && so(d.so_ngay) === g.ngay);
  ca(`${d.goi}: một lần, sáng lập`, (d.mot_lan === "true") === g.one_time_trial && (d.sang_lap === "true") === g.is_founding_member);
  ca(`${d.goi}: hạn mức AI`, goi ? so(d.viet_goi) === g.tran.viet && so(d.noi_goi) === g.tran.noi && so(d.viet_ngay) === null
    : so(d.viet_ngay) === g.tran.viet && so(d.noi_ngay) === g.tran.noi && so(d.viet_goi) === null);
}
ca("giá đã duyệt 26/12", ["VIP_7D:29000:7", "VIP_30D:79000:30", "VIP_90D:199000:90", "VIP_365D:499000:365"].every((x) => { const [k, g, n] = x.split(":"); return VIP_PLANS[k].gia === +g && VIP_PLANS[k].ngay === +n; }));

/* 2 */
for (const g of Object.values(VIP_PLANS)) {
  const m = noiDungCk("Nguyễn Đức Anh Minh", g.maCk);
  const mong = { hocSinh: "NGUYENDUCANH", maCk: g.maCk };
  for (const s of [m, m.replace(/ /g, ""), `MBVCB.123456.${m}.CT tu 0123 GD 998877`, m.toLowerCase()]) ca(`đọc lại « ${s} »`, JSON.stringify(docCkVip(s)) === JSON.stringify(mong));
}
ca("VIP1TH giữ đúng nội dung chuyển khoản cũ", noiDungCk("Hoc Sinh Thu", "VIP1TH") === paymentMemo("Hoc Sinh Thu", "VIP1TH"));
ca("bài lẻ không bị nhận nhầm", docCkVip(paymentMemo("Hoc Sinh", "nhapmuqwmabz00p")) === null && docCkVip("LMS HOCSINH BO12AB") === null && docCkVip("chuyen tien") === null);
ca("tên học sinh có chữ VIP vẫn đọc đúng", docCkVip(noiDungCk("Vip Pro", "VIP3TH"))?.hocSinh === "VIPPRO");
ca("goiTheoMa", goiTheoMa("VIP1NAM")?.goi === "VIP_365D" && goiTheoMa("X") === null);

/* 3 */
const sepay = boJs(doc("supabase/functions/sepay-webhook/index.ts")), xn = boJs(doc("supabase/functions/_shared/momoXacNhan.ts"));
ca("webhook đọc gói VIP TRƯỚC cách 6 ký tự cuối", sepay.indexOf("docCkVip(content)") > 0 && /vip \? \{[^}]*\} : parseMemo\(content\)/.test(sepay));
ca("SePay và MoMo cấp qua nhan_tien_vip", sepay.includes('rpc("nhan_tien_vip"') && xn.includes('rpc("nhan_tien_vip"'));
ca("gia_han_vip chỉ còn ở nhánh lùi", (sepay.match(/rpc\("gia_han_vip"/g) ?? []).length === 1 && /PGRST202[\s\S]*rpc\("gia_han_vip"/.test(sepay) && /PGRST202[\s\S]*rpc\("gia_han_vip"/.test(xn));
const tat = cacMig.join("\n");
for (const h of ["nhan_tien_vip", "_tao_don_vip", "ai_dung", "ai_hoan", "gia_han_vip"]) {
  const thu = [...tat.matchAll(new RegExp(`revoke all on function public\\.${h}\\([^)]*\\) from ([^;]*);`, "g"))].at(-1)?.[1] ?? "";
  const cap = [...tat.matchAll(/grant execute on function ([\s\S]*?) to ([^;]*);/g)].some((m) => m[1].includes(`public.${h}(`) && /authenticated|anon/.test(m[2]));
  ca(`${h} không mở cho trình duyệt`, /anon/.test(thu) && /authenticated/.test(thu) && !cap);
}
ca("đơn MoMo không nhận giá từ trình duyệt", /goi\(\{ hanh_dong: "tao", ve, goi: plan, code \}\)/.test(doc("src/shared/momo.js")));

/* 4 */
const hm = ham("_han_muc_ai"), bd = ham("bat_dau_thi");
ca("quà tân thủ khớp SQL", FREE.tanThu.viet === FREE.tanThu.noi && hm.includes(`v_da < ${FREE.tanThu.viet} then`) && hm.includes(`v_nguon := 'tan_thu'; v_tran := ${FREE.tanThu.viet};`));
ca("hạn mức tuần khớp SQL", FREE.tuan.viet === FREE.tuan.noi && hm.includes(`v_nguon := 'tuan'; v_tran := ${FREE.tuan.viet};`));
ca("lượt thi tuần khớp SQL", bd.includes(`da >= ${FREE.tuan.thiCaDe} `) && bd.includes("_luot_thi_tuan"));
ca("mốc phút tính lượt khớp SQL", ham("_luot_thi_tuan").includes("_luot_thi_tinh(l)") && cacMig.map((s) => s.match(/create (?:or replace )?function public\._luot_thi_tinh\([\s\S]*?\n\$\$;/)?.[0]).filter(Boolean).at(-1).includes(`interval '${FREE.phutTinhLuot} minutes'`));
ca("bảng giá in đúng danh mục", HAN_MUC.vip === VIP_PLANS.VIP_30D.tran && HAN_MUC.tuan === FREE.tuan);
for (const h of ["cham-pe", "cham-po", "cham-tcf", "giam-khao", "nhan-xet-noi"]) {
  const s = boJs(doc(`supabase/functions/${h}/index.ts`));
  ca(`${h}: trừ lượt qua dungLuotAi, lỗi thì hoàn`, /await dungLuotAi\(/.test(s) && /Deno\.serve\(voiHoanLuot\(/.test(s) && (s.match(/await dungLuotAi\(/g).length === (s.match(/if \(cua\.chan\) return cua\.chan;/g) ?? []).length));
}
const pe = boJs(doc("supabase/functions/cham-pe/index.ts"));
ca("cham-pe trừ lượt sau nhánh bài trống, trước lời gọi AI", pe.indexOf("BAI_QUA_NGAN") < pe.indexOf("await dungLuotAi(") && pe.indexOf("await dungLuotAi(") < pe.indexOf("await Promise.all([goi("));

/* 5 */
ca("bat_dau_thi chỉ tính lượt lúc đọc", !/update public\.\w+ set[^;]*(da_dung|so_luot)/.test(bd));
const em = boJs(doc("src/screens/exam/ExamMode.jsx"));
ca("phòng thi báo nhịp mỗi phút", /setInterval\([\s\S]{0,160}rpc\("nhip_thi"[\s\S]{0,120}60000\)/.test(em));

/* 6. Hộp thanh toán (26/12): mọi gói lấy giá từ danh mục, mở chung thì chọn sẵn gói 90 ngày. */
nhanDanhMuc(dong.map((d) => ({ goi: d.goi, gia: +d.gia, gia_goc: +d.gia_goc, dang_ban: true })));
ca("mở chung: gói 90 ngày, vào thẳng thanh toán", goiVip("x").goi === "VIP_90D" && goiVip("x").price === 199000 && goiVip("x").thangTra && VIP.gia === 79000);
ca("đơn có mã ưu đãi thì theo đơn", goiVip("x", true, "VIP_90D", { final_amount: 159200, code: "FOUNDER" }).price === 159200);
nhanDanhMuc([{ goi: "VIP_30D", gia: 88000, gia_goc: 129000, dang_ban: true }]); ca("giá máy chủ đổi thì giá mỗi tháng đổi theo", VIP.gia === 88000);
nhanDanhMuc(dong.map((d) => ({ goi: d.goi, gia: +d.gia, gia_goc: +d.gia_goc, dang_ban: true })));
const tt = boJs(doc("src/screens/student/ThanhToanVip.jsx"));
ca("hộp thanh toán không gõ tay giá gói", !/\b(29|49|79|129|199|387|499)[. ,]?000\b/.test(tt));
ca("mã ưu đãi phải GHI ĐƠN trước khi đổi giá trên mã QR", /await taoDonVip\(/.test(tt) && !tt.includes("kiemMaUuDai") && /final_amount/.test(tt) && /dangMa \? <Loader2/.test(tt));
ca("nội dung chuyển khoản theo gói đang chọn", tt.includes("noiDungCk(student, g.maCk)"));

/* 7 */
for (const g of Object.keys(VIP_PLANS)) ca(`${g}: bấm mua, đăng nhập xong về đúng gói`, goiTuDiaChi(veSauDangNhap(duongDangNhap(g).split("/login")[1]).split("/bang-gia")[1]) === g);
ca("không có redirect: vào trang chủ của vai", veSauDangNhap("") === null && veSauDangNhap("?dang-ky=1") === null);
ca("redirect lạ bị bỏ", ["https://xau.vn", "//xau.vn", "/\\xau.vn", "/bang-gia/../x", "/professeur/dashboard"].every((x) => veSauDangNhap(`?redirect=${encodeURIComponent(x)}&plan=VIP_90D`) === null));
ca("gói bịa trên địa chỉ bị bỏ", veSauDangNhap("?redirect=/bang-gia&plan=toString") === "/bang-gia" && goiTuDiaChi("?plan=__proto__") === null);
const bg = boJs(doc("src/screens/public/BangGia.jsx"));
ca("trang Bảng giá không gõ tay giá gói", !/\b(29|49|79|129|199|387|499)[. ,]000|1[. ,]290[. ,]000/.test(bg.replace(/moTa: tr[\s\S]*?duongDan/, "").replace(/tieuDe: tr\(.*/g, "")));
const app = boJs(doc("src/App.jsx")), pre = boJs(doc("src/prerender.jsx"));
ca("App.jsx: có route và dùng đường về sau đăng nhập", /path="\/bang-gia"/.test(app) && /veSauDangNhap\(window\.location\.search\)/.test(app));
ca("dựng sẵn HTML và có trong sitemap", /"\/bang-gia"/.test(pre) && /path="\/bang-gia"/.test(pre) && doc("public/sitemap.xml").includes("/bang-gia<"));

/* 8. Founding Member (327, 396): trang hứa 100 suất và giữ giá thì máy chủ phải giữ được cả hai. */
const fm = tat.match(/create table if not exists public\.founding_member \(([\s\S]*?)\n\);/)?.[1] ?? "";
const tranSql = [...tat.matchAll(/check \(so between 1 and (\d+)\)/g)].map((m) => Number(m[1])).at(-1);
ca("chặn cứng 100 suất trong database, khớp trình duyệt", SANG_LAP.tran === 100 && tranSql === SANG_LAP.tran && /user_id[^\n]*unique/.test(fm));
ca("hàm nhận suất và câu « còn suất » đếm tới đúng số đó", ham("_nhan_suat_sang_lap").includes(`generate_series(1, ${SANG_LAP.tran})`) && ham("gia_vip_cua_toi").includes(`count(*) < ${SANG_LAP.tran} from`));
ca("số suất in trên trang lấy từ danh mục, không gõ tay", [bg, boJs(doc("src/screens/public/TrangPhapLy.jsx"))].every((m) => (m.match(/\$\{SANG_LAP\.tran\}/g) ?? []).length === 3 && !/\b\d{3} (học viên|premiers|Founding)|first \d{3}/.test(m)));
const nt = ham("nhan_tien_vip"), td = ham("_tinh_don_vip");
ca("đơn và tiền về tính theo giá đã giữ", /v_gia := public\._gia_vip\(p_user/.test(nt) && nt.includes("p_so_tien < v_gia") && /v_gia := public\._gia_vip\(p_user/.test(td) && !/\bg\.gia\b/.test(td + nt));
ca("suất chỉ nhận khi tiền về", nt.includes("perform public._nhan_suat_sang_lap(") && !td.includes("_nhan_suat") && !ham("_tao_don_vip").includes("_nhan_suat"));
ca("thu hồi VIP thì trả suất", ham("gv_thu_hoi_vip").includes("delete from public.founding_member"));
ca("hàm nhận suất không mở cho trình duyệt", /revoke all on function public\._nhan_suat_sang_lap\(uuid, text\) from public, anon, authenticated;/.test(tat));
ca("trang thôi hứa khi hết suất", (bg.match(/conHuaSangLap\(\)/g) ?? []).length >= 4);

/* 9. Tab « Gói VIP & Hạn mức »: menu mở đúng tab, câu chú thích có cho mọi nguồn hạn mức mà SQL trả về. */
const tk = boJs(doc("src/screens/account/GoiVipCuaToi.jsx")), ap = boJs(doc("src/screens/account/AccountPage.jsx")), am = boJs(doc("src/layout/AvatarMenu.jsx"));
ca("menu ảnh đại diện mở thẳng tab VIP", (am.match(/\/etudiant\/compte\?tab=vip/g) ?? []).length >= 2 && /CAC_TAB = \[[^\]]*"vip"/.test(ap) && ap.includes("<GoiVipCuaToi"));
const nguon = [...new Set([...hm.matchAll(/v_nguon := '(\w+)'/g)].map((m) => m[1]))];
ca("đủ chú thích cho mọi nguồn hạn mức", nguon.length === 6 && nguon.every((n) => new RegExp(`\\b${n}: (?:h\\.goi === "GT_3N" \\? )?tr\\(`).test(tk)));

/* 10. Chữ giá và hạn mức (26/12): FAQ, dải mời, cửa sổ hết lượt, thanh bên đọc danh mục; không còn số của luật cũ. */
const fq = boJs(doc("src/screens/public/TrangPhapLy.jsx")), hdap = fq.slice(fq.indexOf("const HOI_DAP ="), fq.indexOf("const HOI_DAP_BAN_QUYEN"));
ca("FAQ: giá và hạn mức lấy từ danh mục", hdap.includes("dongGiaVip()") && hdap.includes("${q.noi} buổi Thi Nói AI") && hdap.includes("${w.thiCaDe} đề thi thử Full") && !/\b(29|79|99|199|499)[. ,]000/.test(hdap) && !/\d+ (lượt|buổi|bài)[^.]{0,20} mỗi (ngày|tuần)/.test(hdap));
ca("FAQ: nói rõ lúc nào mới mất lượt thi", /nộp ít nhất 1 kỹ năng hoặc làm bài trên \$\{FREE\.phutTinhLuot\} phút: lỡ bấm vào rồi thoát ra ngay sẽ không bị mất lượt/.test(hdap));
const dg = boJs(doc("src/shared/tenGoiVip.js"));
ca("dòng giá đủ bốn gói, không gõ tay", ["VIP_7D", "VIP_30D", "VIP_90D", "VIP_365D"].every((g) => dg.split("export const dongGiaVip")[1].includes(g)) && !/\d{2,3}[. ]000/.test(dg));
for (const f of ["src/screens/practice/VipBanner.jsx", "src/shared/HetLuot.jsx"]) ca(`${f} in dòng giá chung`, boJs(doc(f)).includes("dongGiaVip()"));
for (const f of ["src/screens/exam/GhiAmBaiNoi.jsx", "src/screens/student/POSelfEvaluation.jsx", "src/shared/chamPeAI.js", "src/shared/chamTcfAI.js", "src/screens/exam/ExamMode.jsx", "src/shared/i18n.jsx"])
  ca(`${f}: không còn hạn mức hay giá cũ`, !/6 lượt|2 lượt thi (cả đề )?hôm nay|99[. ]000|\{gia\}\/(tháng|mois|month)/.test(boJs(doc(f))));
const tv = boJs(doc("src/layout/TheVip.jsx")), sb = boJs(doc("src/layout/Sidebar.jsx"));
ca("thanh bên: chưa đọc được thì không mời mua, VIP không thấy thẻ mời", tv.indexOf("if (!tt) return null") > 0 && tv.indexOf("if (tt.vip)") < tv.indexOf('data-the-vip="moi"') && /signedIn && role === "eleve"/.test(sb) && (sb.match(/<TheVip /g) ?? []).length === 2);
ca("thanh bên: quản trị, giáo viên xem góc nhìn học viên thì không mời mua", /\(session\?\.vaiThat \?\? "eleve"\) === "eleve", vipThu\)/.test(sb));

console.log(`\n${dat} đạt, ${hong} hỏng`);
process.exit(hong ? 1 : 0);
