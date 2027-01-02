#!/usr/bin/env node
/* check:giaotrinh (08/12/2026): khung Giáo trình DELF A1 + luật tiến trình (shared/tienTrinhGiaoTrinh.js)
 * + vài bất biến của màn hình. Lỗi đáng sợ nhất vẫn là NGÕ CỤT, và thứ hai là VIP vượt cổng. */
import fs from "node:fs";
import { ANH_CHU_DE, ANH_CONG, anhChuDe, anhCong } from "../src/content/giaoTrinh/anhChuDe.js";
import { chuBia, coChuViet, coO, tachTen } from "../src/shared/biaBai.js";
import { chuoiDoc } from "../src/shared/chuoiDoc.js";
import { locKhoiTheoBan } from "../src/shared/locBan.js";
import { GIAO_TRINH_A1, moiBai, MO_GIAO_TRINH_A1 } from "../src/content/giaoTrinh/a1/index.js";
import { LUYEN_THEM_A1, ANH_LUYEN_THEM_A1, GIU_SO_DO, luyenThemCua, tenLuyenThem } from "../src/content/giaoTrinh/a1/luyenThem/index.js";
import { TAT_CA as NP_TAT_CA } from "../src/content/nguPhap/index.js";
import { tachDanhMuc, laTiengViet, phanTichBang, chiaDoan, chamGo, TU_TOI_DA } from "../src/shared/baiNho/phanTichBang.js";
import { khoaChang, maChangNay, xongChang, tienTrinhGiaoTrinh, baiKeSau, batDauTuDiem, moDuoc, duBaiOnKyNang, idBaiTap, goiYKyNang, kyKiemTra, baiNoiBat, sauChuDe, laTienIchChuDe } from "../src/shared/tienTrinhGiaoTrinh.js";

let dau = 0, rot = 0;
const ca = (ten, dung) => { if (dung) dau++; else { rot++; console.log("  RỚT:", ten); } };

/* ── 1. Khung thật ── */
const tat = moiBai();
/* « Luyện thêm » (01/01/2027): không bắt buộc, nên id không được lọt vào khung; ảnh giấy phép tự do phải ghi nguồn. */
{
  const ltId = Object.values(LUYEN_THEM_A1).flatMap((x) => [...x.TP, ...x.JR]), chinh = new Set(tat.flatMap((x) => [...idBaiTap(x, "TP"), ...idBaiTap(x, "JR")]));
  const anh = Object.values(ANH_LUYEN_THEM_A1).flat();
  ca("Luyện thêm: mỗi danh sách gắn vào một bài học có thật", [...Object.keys(LUYEN_THEM_A1), ...Object.keys(ANH_LUYEN_THEM_A1)].every((ma) => tat.some((x) => x.ma === ma)));
  ca("Luyện thêm: không id nào nằm trong bài tập bắt buộc", ltId.length > 0 && ltId.every((id) => !chinh.has(id)));
  const sqlLt = fs.readdirSync("supabase/migrations").filter((f) => /_gt_a1_luyen_them_/.test(f)).map((f) => fs.readFileSync(`supabase/migrations/${f}`, "utf8")).join("\n");
  ca("Luyện thêm: bài nào cũng có trong migration, ở dạng nháp", [...new Set(ltId)].every((id) => sqlLt.includes(`values ('${id}', 'assignment', '[NHÁP] `)) && !sqlLt.includes("—"));
  ca("Luyện thêm: ảnh có file, tác giả, giấy phép, link gốc, ghi rõ có cắt hay không", anh.every((a) => fs.existsSync("public" + a.src) && a.tu && a.tacGia && a.giayPhep && /^https:/.test(a.link) && typeof a.daCat === "boolean"));
  ca("Luyện thêm: bài từ vựng có ảnh thật thì đủ ít nhất 8 ảnh, không ảnh nào lặp", new Set(anh.map((a) => a.src)).size === anh.length && Object.entries(ANH_LUYEN_THEM_A1).every(([ma, ds]) => { const n = ds.filter((a) => !a.chu).length; return !n || n >= 8; }));
  ca("Luyện thêm: chủ đề A1 nào cũng có, không bài nào nằm ở hai bài học", GIAO_TRINH_A1.chang.flatMap((c) => c.chuDe).every((c) => c.bai.some((b) => LUYEN_THEM_A1[b.ma])) && (() => { const o = new Map(); return Object.entries(LUYEN_THEM_A1).every(([ma, x]) => [...x.TP, ...x.JR].every((id) => !o.has(id) ? o.set(id, ma) : o.get(id) === ma)); })());
  ca("Luyện thêm: hệ số câu là số nguyên (máy chấm coi 1,5 là 1)", !/"heSo":\d+\.\d/.test(sqlLt) && /"heSo":/.test(sqlLt));
  ca("Luyện thêm: nội dung không có « — »", !JSON.stringify([LUYEN_THEM_A1, anh]).includes("—"));
  /* « Luyện nghe » (52 bài): mỗi bài một mp3 đặt theo mã bài, có lời chép, nằm cuối nhóm; hình nằm cạnh câu chứ không ở văn bản đọc. */
  const lnId = [...new Set(ltId.filter((id) => /ln\d\d$/.test(id)))], sqlLn = sqlLt.split("\n");
  ca("Luyện nghe: bài nào cũng đúng file nghe của nó và có lời chép", lnId.length > 0 && lnId.every((id) => { const d = sqlLn.find((l) => l.startsWith("insert into public.exercises") && l.includes(`values ('${id}'`)); return d?.includes(`/nghe/kb-${id}.mp3'`) && d.includes("array['Écoute']") && sqlLn.some((l) => l.startsWith("insert into public.loi_nghe") && l.includes(`values ('${id}'`)); }));
  ca("Luyện nghe: nằm cuối nhóm « Luyện thêm » của bài học", Object.values(LUYEN_THEM_A1).every((x) => [x.TP, x.JR].every((ds) => { const i = ds.findIndex((id) => /ln\d\d$/.test(id)); return i < 0 || ds.slice(i).every((id) => /ln\d\d$/.test(id)); })));
  ca("Luyện nghe: hình trong câu hỏi có file", (() => { const h = [...sqlLt.matchAll(/\/images\/gt-a1\/lt-nghe\/[\w.-]+/g)].map((m) => m[0]); return h.length > 0 && h.every((f) => fs.existsSync("public" + f)); })());
  ca("Luyện nghe: tên trên thẻ bỏ phần đầu", tenLuyenThem("[NHÁP] Ville · Luyện nghe: Họ đang ở đâu?") === "Họ đang ở đâu?" && tenLuyenThem("Ville · Luyện thêm: Ở nhà ga") === "Ở nhà ga");
  const maAnh = Object.keys(ANH_LUYEN_THEM_A1)[0];
  ca("Luyện thêm: chưa xuất bản (kho học viên không có bài) thì ẩn cả ảnh", (() => { const r = luyenThemCua(maAnh, "TP", []); return !r.baiTap.length && !r.anh.length; })());
  ca("bài không có « Luyện thêm » vẫn hiện ảnh thật", Object.keys(ANH_LUYEN_THEM_A1).filter((ma) => !LUYEN_THEM_A1[ma]).every((ma) => luyenThemCua(ma, "TP", []).anh.length > 0));
  ca("tranh sơ đồ giữ dưới ảnh thật: mã bài có thật, bài có cả tranh lẫn ảnh", [...GIU_SO_DO].every((ma) => tat.find((x) => x.ma === ma)?.khoi.some((k) => k.loai === "hinh") && ANH_LUYEN_THEM_A1[ma]?.length));
  const ctx = (hist, themBai) => ({ exercises: [...chinh, ...(themBai ? ltId : [])].map((id) => ({ id, questions: [{}] })), hist, daDoc: new Set(), doiTuong: "TP", batDauTu: "a1-cd5", laVip: true, biKhoa: () => false });
  const tt = (c) => JSON.stringify(tienTrinhGiaoTrinh(GIAO_TRINH_A1, c).chang.flatMap((x) => x.chuDe.flatMap((y) => y.bai.map((o) => [o.bai.ma, o.tt, o.xong]))));
  ca("Luyện thêm: làm hay không làm thì tiến độ, khoá bài vẫn như nhau", tt(ctx({}, false)) === tt(ctx({}, true)) && tt(ctx({}, false)) === tt(ctx(Object.fromEntries(ltId.map((id) => [id, { tries: 1, best: 0, max: 5 }])), true)));
  const hub = fs.readFileSync("src/PracticeHub.jsx", "utf8");
  ca("Phiếu có bài mẫu (soMau): nộp xong tải và hiện mẫu", /ex\.soMau && q\.type === "formulaire"/.test(hub) && /<DienPhieu[^\n]*\n\s*\{graded && ex\.soMau && <BaiMau/.test(hub));
  ca("Câu so bài mẫu (soMau): không gọi AI chấm viết, không gọi AI nhận xét nói", /!ex\.soMau && !chiVipAi && !LA_VIET_TCF\(ex\)/.test(hub) && /nhanXet=\{!chiVipAi && !ex\.soMau\}/.test(hub));
}
/* « Luyện thêm » A2 (02/01/2027): cùng bất biến với A1. Khác: A2 ĐÃ mở cho học viên nên ảnh của bài không có bài thêm cũng phải đợi xuất bản. */
{
  const { LUYEN_THEM_A2, ANH_LUYEN_THEM_A2 } = await import("../src/content/giaoTrinh/a2/luyenThem/index.js");
  const { luyenThemCua: chung, nghiaAnh, ANH_LUYEN_THEM } = await import("../src/content/giaoTrinh/luyenThem.js");
  const { GIAO_TRINH_A2, moiBai: moiBaiA2 } = await import("../src/content/giaoTrinh/a2/index.js");
  const { ghepAnh } = await import("../src/shared/baiNho/ghepAnh.js");
  const bai2 = new Map(moiBaiA2().map((b) => [b.ma, b])), id2 = [...new Set(Object.values(LUYEN_THEM_A2).flatMap((x) => [...x.TP, ...x.JR]))], anh2 = Object.values(ANH_LUYEN_THEM_A2).flat();
  const chinh2 = new Set([...bai2.values()].flatMap((x) => [...idBaiTap(x, "TP"), ...idBaiTap(x, "JR")]));
  const sql2 = fs.readdirSync("supabase/migrations").filter((f) => /_gt_a2_luyen_them_/.test(f)).map((f) => fs.readFileSync(`supabase/migrations/${f}`, "utf8")).join("\n"), dong2 = sql2.split("\n");
  const dongCua = (id) => dong2.find((l) => l.startsWith(`insert into public.exercises `) && l.includes(`values ('${id}', 'assignment', '[NHÁP] `));
  ca("Luyện thêm A2: gắn vào bài học có thật, chủ đề nào cũng có, không nằm trong bài tập bắt buộc", [...Object.keys(LUYEN_THEM_A2), ...Object.keys(ANH_LUYEN_THEM_A2)].every((ma) => bai2.has(ma)) && GIAO_TRINH_A2.chang.flatMap((c) => c.chuDe).every((c) => c.bai.some((b) => LUYEN_THEM_A2[b.ma])) && id2.length > 0 && id2.every((id) => !chinh2.has(id)));
  ca("Luyện thêm A2: bài nào cũng có trong migration, dạng nháp, đúng trình độ A2; hệ số câu nguyên; không « — »", id2.every((id) => /"cap":"A2"/.test(dongCua(id) || "")) && !/"heSo":\d+\.\d/.test(sql2) && !/—/.test(sql2 + JSON.stringify(anh2)));
  ca("Luyện thêm A2: học viên thấy đúng bản của mình", Object.entries(LUYEN_THEM_A2).every(([, x]) => ["TP", "JR"].every((d) => x[d].every((id) => !dongCua(id).includes(`"doiTuong":"${d === "TP" ? "JR" : "TP"}"`)))));
  ca("Luyện nghe A2: đúng file nghe, có lời chép, nằm cuối nhóm", (() => { const ln = id2.filter((id) => /ln\d\d$/.test(id)); return ln.length > 0 && ln.every((id) => dongCua(id).includes(`/nghe/kb-${id}.mp3'`) && dongCua(id).includes("array['Écoute']") && dong2.some((l) => l.startsWith("insert into public.loi_nghe") && l.includes(`values ('${id}'`))) && Object.values(LUYEN_THEM_A2).every((x) => [x.TP, x.JR].every((ds) => { const i = ds.findIndex((id) => /ln\d\d$/.test(id)); return i < 0 || ds.slice(i).every((id) => /ln\d\d$/.test(id)); })); })());
  ca("Luyện thêm A2: ảnh có file, tác giả, giấy phép, link gốc, không lặp trong một bài", anh2.length > 0 && Object.values(ANH_LUYEN_THEM_A2).every((ds) => new Set(ds.map((a) => a.src)).size === ds.length) && anh2.every((a) => fs.existsSync("public" + a.src) && a.tu && a.tacGia && a.giayPhep && /^https:/.test(a.link) && typeof a.daCat === "boolean"));
  const le2 = Object.keys(ANH_LUYEN_THEM_A2).flatMap((ma) => { const b = bai2.get(ma), a = ANH_LUYEN_THEM_A2[ma].filter((x) => !x.chu); return [b.khoi || [], ...["TP", "JR"].map((dt) => locKhoiTheoBan((b.khoi || []).filter((k) => !k.doiTuong || k.doiTuong === dt), dt).khoi)].flatMap((kh) => ghepAnh(kh.filter((k) => k.loai === "bang" && !k.traCuu), a).du.map((x) => x.tu)); });
  const thieu2 = [...new Set(le2)].filter((t) => !nghiaAnh(t));
  ca("Luyện thêm A2: ảnh lẻ có nghĩa tiếng Việt" + (thieu2.length ? ": thiếu " + thieu2.join(", ") : ""), !thieu2.length);
  ca("Luyện thêm A2: chưa xuất bản thì học viên không thấy gì, kể cả ảnh của bài không có bài thêm", Object.keys({ ...LUYEN_THEM_A2, ...ANH_LUYEN_THEM_A2 }).every((ma) => ["TP", "JR"].every((d) => { const r = chung(ma, d, [...chinh2].map((id) => ({ id }))); return !r.baiTap.length && !r.anh.length; })));
  const chiAnh = Object.keys(ANH_LUYEN_THEM_A2).filter((ma) => !LUYEN_THEM_A2[ma]);
  ca("Luyện thêm A2: xuất bản rồi thì bài chỉ có ảnh cũng hiện ảnh", chiAnh.length > 0 && chiAnh.every((ma) => chung(ma, "TP", id2.map((id) => ({ id }))).anh.length > 0));
  ca("Cửa chung: bài A1 vẫn như cũ", Object.keys(ANH_LUYEN_THEM_A1).every((ma) => JSON.stringify(chung(ma, "TP", [])) === JSON.stringify(luyenThemCua(ma, "TP", []))));
  ca("Trang nguồn ảnh đọc ảnh của mọi trình độ", /Object\.entries\(ANH_LUYEN_THEM\)/.test(fs.readFileSync("src/screens/public/TrangNguonAnh.jsx", "utf8")) && anh2.every((a) => Object.values(ANH_LUYEN_THEM).flat().includes(a)));
}
/* Tên bài ngữ pháp (01/01/2027, chủ dự án): khái niệm tiếng Việt, rồi tiếng Pháp trong ngoặc; không đặt tên bằng công thức. */
for (const cap of ["a1", "a2", "b1"]) {
  const np = [...fs.readFileSync(`src/content/giaoTrinh/${cap}/index.js`, "utf8").matchAll(/b\("([ab]\d-cd\d-np-[a-z0-9-]+)", "hoc", "([^"]*)"/g)];
  const lech = np.filter(([, , t]) => !/^[^()+=«»]{4,} \([^()+=«»]{3,}\)$/.test(t) || !laTiengViet(t.split(" (")[0]));
  ca(`${cap}: tên bài ngữ pháp là « khái niệm (tiếng Pháp) »: ${lech.map((x) => x[1]).join(", ")}`, np.length > 0 && !lech.length && new Set(np.map((x) => x[2])).size === np.length);
}
/* « Học ngữ pháp » (01/01/2027): cùng khuôn tên, và màn hình in `tenDay` chứ không in riêng tên tiếng Việt. */
{
  const lech = NP_TAT_CA.filter((b) => !b.tenFr || b.tenDay !== `${b.ten} (${b.tenFr})` || /[()+=«»/]/.test(b.ten) || /[()]/.test(b.tenFr) || /passé|conditionnel|subjonctif|gérondif|être|avoir/i.test(b.ten));
  ca(`Học ngữ pháp: tên bài là « khái niệm (tiếng Pháp) »: ${lech.map((b) => b.ma).join(", ")}`, NP_TAT_CA.length > 0 && !lech.length);
  const man = { "src/screens/student/NguPhap.jsx": /(?<!\$)\{(bai|b|sau)\.ten\}/, "src/shared/GoiYNguPhap.jsx": /\{b\.ten\}/, "src/screens/public/TrangChu.jsx": /\{b\.ten\}/, "src/screens/dashboard/TrangChuKhoi.jsx": /tiep\.ten\}/, "src/screens/exam/BaoCaoThi.jsx": /v\.bai\.ten\}/ };
  const sot = Object.entries(man).filter(([f, re]) => re.test(fs.readFileSync(f, "utf8"))).map(([f]) => f);
  ca(`Học ngữ pháp: mọi màn in tên đầy đủ: ${sot.join(", ")}`, !sot.length);
}
ca("mã bài không trùng", new Set(tat.map((x) => x.ma)).size === tat.length);
ca("mã bài bắt đầu bằng a1-", tat.every((x) => /^a1-[a-z0-9-]+$/.test(x.ma)));
ca("nhóm bài hợp lệ", tat.every((x) => ["hoc", "luyenDe", "tongKet"].includes(x.nhom)));
ca("không còn bài khởi động, không câu nào nhắc tới bài kiểm tra đầu vào", tat.every((x) => !/khoi-dong/.test(x.ma) && !/[Kk]hởi động|đầu vào/.test(x.ten + JSON.stringify(x.khoi))));
ca("loại bài hợp lệ", tat.every((x) => !x.loai || ["kiemTra", "xepLop"].includes(x.loai)));
ca("đối tượng hợp lệ", tat.every((x) => [null, undefined, "TP", "JR"].includes(x.doiTuong)));
ca("baiTap là mảng hoặc { TP, JR }", tat.every((x) => Array.isArray(x.baiTap) || (x.baiTap && Object.keys(x.baiTap).every((k) => ["TP", "JR"].includes(k)))));
ca("Phần 0 có đúng một bài xếp lớp", GIAO_TRINH_A1.phan0.bai.filter((x) => x.loai === "xepLop").length === 1);
ca("mỗi chặng có bài kiểm tra", GIAO_TRINH_A1.chang.every((ch) => ch.kiemTra?.loai === "kiemTra"));
/* Id bài tập trong khung phải có bài thật trong một migration (insert vào exercises), không thì bài học
   trỏ vào id ma: im lặng coi như chỉ có phần đọc mãi mãi. */
{
  const sql = fs.readdirSync("supabase/migrations").filter((f) => f.endsWith(".sql")).map((f) => fs.readFileSync(`supabase/migrations/${f}`, "utf8")).join("\n");
  const ids = [...new Set(tat.flatMap((x) => [...idBaiTap(x, "TP"), ...idBaiTap(x, "JR")]))];
  // Hai bài Nghe miễn phí nạp thẳng (lô 27), không qua migration: đã đối chiếu trên production 25/12/2026.
  const NAP_THANG = ["a1co01t4105i", "a1co02xa305j"];
  const ma = ids.filter((id) => !NAP_THANG.includes(id)).filter((id) => !sql.includes(`insert into public.exercises (id, store`) || !new RegExp(`values \\('${id}', '`).test(sql));
  ca(`id bài tập trong khung có bài thật trong migration${ma.length ? " (thiếu: " + ma.join(", ") + ")" : ""}`, ids.length > 0 && !ma.length);
  ca("bài xếp lớp, bài kiểm tra Chủ đề 1 đến 3 và Kiểm tra giữa chặng 1 có bài tập", ["a1-p0-xep-lop", "a1-cd1-kiem-tra", "a1-cd2-kiem-tra", "a1-cd3-kiem-tra", "a1-c1-kiem-tra"].every((m) => idBaiTap(tat.find((x) => x.ma === m), "TP").length > 0));
  // Kiểm tra giữa chặng 1 (08/12): hai bản đủ bốn bài Nghe, Đọc, Viết, Nói, và có phần đọc dẫn vào (bảng phân tích lỗi).
  for (const n of [1, 2, 3]) { const kt = tat.find((x) => x.ma === `a1-c${n}-kiem-tra`); ca(`Kiểm tra giữa chặng ${n}: TP và JR đủ bốn kỹ năng, Nghe đứng đầu, có phần đọc`, idBaiTap(kt, "TP").length === 4 && idBaiTap(kt, "JR").length === 4 && [...idBaiTap(kt, "TP"), ...idBaiTap(kt, "JR")].filter((id, i) => i % 4 === 0).every((id) => id.includes("nghe")) && kt.khoi.length > 0); }
  ca("bài học riêng một bản chỉ dùng mảng id", tat.every((x) => !x.doiTuong || Array.isArray(x.baiTap)));
}
ca("chủ đề đã có bài thì kết thúc nhóm Học bằng đúng một bài kiểm tra", GIAO_TRINH_A1.chang.flatMap((ch) => ch.chuDe).filter((cd) => cd.bai.length).every((cd) => cd.bai.filter((x) => x.loai === "kiemTra").length === 1));
ca("mã chủ đề a1-cd1 đến a1-cd9 theo thứ tự", GIAO_TRINH_A1.chang.flatMap((ch) => ch.chuDe.map((cd) => cd.ma)).join() === [1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => `a1-cd${n}`).join());
const chuHoc = JSON.stringify(GIAO_TRINH_A1);
ca("nội dung học không có « — »", !chuHoc.includes("—"));
ca("cờ phát hành là boolean", typeof MO_GIAO_TRINH_A1 === "boolean");
/* Phần đọc chuyển từ Word (giai đoạn 2, 08/12): bài nào cũng có khối, khối đúng loại, không lọt chỗ
   dành cho người soạn ([HÌNH], [AUDIO], [CẦN KIỂM TRA], đáp án) và đối tượng khối hợp lệ. */
const LOAI_KHOI = ["doan", "bang", "luuY", "loi", "vidu", "hoiThoai", "audio", "hinh", "mauCau", "tuDanhGia", "luyenNoi", "chuCai", "dau", "ipa", "tomTat", "tinhHuong", "quanSat", "dongVaiAI"];
// Chủ đề 2, 3 (08/12): mục « Ôn lại » chỉ có bài tập, không có phần đọc, nên nhận bài có bài tập thay cho phần đọc.
const daNhap = [...GIAO_TRINH_A1.phan0.bai, ...GIAO_TRINH_A1.chang[0].chuDe.slice(0, 3).flatMap((cd) => cd.bai)].filter((b) => !b.loai);
ca("Phần 0, Chủ đề 1 đến 3: mọi bài học thường có phần đọc hoặc bài tập", daNhap.every((b) => b.khoi.length > 0 || idBaiTap(b, "TP").length + idBaiTap(b, "JR").length > 0));
ca("Phần 0, Chủ đề 1 đến 3: chỉ bài Ôn lại được thiếu phần đọc", daNhap.filter((b) => !b.khoi.length).every((b) => /-on-lai$/.test(b.ma)));
const moiKhoi = tat.flatMap((b) => b.khoi.map((k) => ({ b, k })));
ca("khối có loại hợp lệ", moiKhoi.every(({ k }) => LOAI_KHOI.includes(k.loai)));
// Phiếu tổng kết (10/12): khối tomTat, mỗi mục có tên và ít nhất một ví dụ hoặc một dòng chia; không còn ý nhồi « • » trong ô.
const tomTat = moiKhoi.filter(({ k }) => k.loai === "tomTat").map(({ k }) => k);
ca("khối tomTat: mục có tên + nội dung", tomTat.length > 0 && tomTat.every((k) => (k.muc || []).every((m) => m.ten && ((m.y || []).length || (m.chia || []).length))));
ca("đối tượng của khối hợp lệ", moiKhoi.every(({ k }) => [undefined, "TP", "JR"].includes(k.doiTuong)));
ca("khối không đè bài một đối tượng bằng đối tượng kia", moiKhoi.every(({ b, k }) => !b.doiTuong || !k.doiTuong || b.doiTuong === k.doiTuong));
ca("phần đọc không lọt chỗ dành cho người soạn", !/\[HÌNH|\[AUDIO|CẦN KIỂM TRA|Phụ lục giáo viên|Đáp án các bài/.test(JSON.stringify(moiKhoi.map(({ k }) => k))));
ca("hội thoại có lượt lời, bảng có hàng", moiKhoi.every(({ k }) => (k.loai !== "hoiThoai" || k.luot.length > 0) && (k.loai !== "bang" || k.hang.length > 0)));
ca("tự đánh giá có mã mục không trùng", moiKhoi.filter(({ k }) => k.loai === "tuDanhGia").every(({ k }) => new Set(k.muc.map((m) => m.ma)).size === k.muc.length));
const idDung = tat.flatMap((x) => [...idBaiTap(x, "TP"), ...idBaiTap(x, "JR")]);
ca("một bài tập không nằm ở hai bài học (trừ bản dùng chung TP/JR)", (() => { const m = new Map(); for (const x of tat) for (const id of new Set([...idBaiTap(x, "TP"), ...idBaiTap(x, "JR")])) m.set(id, (m.get(id) || 0) + 1); return [...m.values()].every((n) => n === 1) || idDung.length === 0; })());

/* ── 2. Luật, trên một giáo trình giả ── */
const B = (ma, them = {}) => ({ ma, nhom: "hoc", ten: ma, khoi: [], baiTap: [], doiTuong: null, ...them });
const doc = (ma, them) => B(ma, { khoi: [{ loai: "doan", html: "<p>x</p>" }], ...them });
const GT = {
  phan0: { ma: "p0", bai: [doc("p0-a"), B("p0-xl", { loai: "xepLop", baiTap: ["xl"] })] },
  chang: [
    { ma: "c1", chuDe: [
      { ma: "a1-cd1", bai: [doc("1a"), B("1b", { baiTap: ["e1", "e2"] }), doc("1c"), B("1kt", { loai: "kiemTra", baiTap: ["k1"], nguongDat: 0.5 })] },
      { ma: "a1-cd2", bai: [doc("2a"), B("2trong"), doc("2tp", { doiTuong: "TP" }), doc("2jr", { doiTuong: "JR" }), B("2kt", { loai: "kiemTra", baiTap: ["k2"] })] },
      { ma: "a1-cd3", bai: [doc("3a"), doc("3b")] },
    ], kiemTra: B("c1kt", { loai: "kiemTra", exam: "ex1" }) },
    { ma: "c2", chuDe: [{ ma: "a1-cd4", bai: [doc("4a")] }, { ma: "a1-cd5", bai: [doc("5a")] }, { ma: "a1-cd6", bai: [] }], kiemTra: B("c2kt", { loai: "kiemTra", exam: "ex2" }) },
  ],
  khoiB: { ma: "kb", bai: [doc("kb1")] },
  khoiC: { ma: "kc", bai: [] },
};
const EX = ["xl", "e1", "e2", "k1", "k2"].map((id) => ({ id }));
const lam = (id, best = 9, max = 10) => ({ [id]: { best, max, tries: 1, at: 1 } });
const XL = lam("xl", 5, 40);
const chay = (o = {}) => tienTrinhGiaoTrinh(GT, { exercises: EX, hist: {}, daDoc: new Set(), doiTuong: "TP", batDauTu: "a1-cd1", ...o, daDoc: new Set(o.daDoc || []) });
const tt = (r, ma) => r.timBai(ma)?.tt;

let r = chay({ hist: {} });
ca("chưa làm gì: Phần 0 luôn mở, không theo thứ tự; bài xếp lớp là bài hiện tại", tt(r, "p0-a") === "mo" && r.hienTai?.bai.ma === "p0-xl");
ca("chưa xếp lớp: chủ đề khoá", tt(r, "1a") === "khoa" && !r.daXepLop);
r = chay({ daDoc: ["p0-a"] });
ca("tới bài xếp lớp: nó là cổng", tt(r, "p0-xl") === "hienTai");
ca("VIP không vượt bài xếp lớp", tt(chay({ daDoc: ["p0-a"], laVip: true }), "1a") === "khoa");
ca("chưa xếp lớp thì batDauTu bị bỏ qua", chay({ daDoc: ["p0-a"], batDauTu: "a1-cd3" }).batDau === null && tt(chay({ daDoc: ["p0-a"], batDauTu: "a1-cd3" }), "1a") === "khoa");
r = chay({ daDoc: ["p0-a"], hist: XL });
ca("xếp lớp xong: mở bài đầu chủ đề 1, bài sau khoá", tt(r, "1a") === "hienTai" && tt(r, "1b") === "khoa");
r = chay({ daDoc: ["p0-a"], hist: XL, laVip: true });
ca("VIP: mở trước đúng MỘT bài", tt(r, "1a") === "hienTai" && tt(r, "1b") === "mo" && tt(r, "1c") === "khoa");
r = chay({ daDoc: ["p0-a", "1a"], hist: { ...XL, ...lam("e1") } });
ca("bài có bài tập: làm một nửa chưa xong", tt(r, "1b") === "hienTai");
r = chay({ daDoc: ["p0-a", "1a"], hist: { ...XL, ...lam("e1"), ...lam("e2", 3) } });
ca("bài có bài tập: một bài F thì chưa xong", tt(r, "1b") === "hienTai" && tt(r, "1c") === "khoa");
r = chay({ daDoc: ["p0-a", "1a"], hist: { ...XL, ...lam("e1"), ...lam("e2", 5) } });
ca("bài có bài tập: đủ bài, không F thì xong", tt(r, "1b") === "xong" && tt(r, "1c") === "hienTai");
ca("bài tự luận không điểm không chặn", tt(chay({ daDoc: ["p0-a", "1a"], hist: { ...XL, ...lam("e1", 0, 0), ...lam("e2", 0, 0) } }), "1b") === "xong");
const tiepKt = { daDoc: ["p0-a", "1a", "1c"], hist: { ...XL, ...lam("e1"), ...lam("e2") } };
r = chay({ ...tiepKt, laVip: true });
ca("tới bài kiểm tra: VIP không mở bài sau cổng", tt(r, "1kt") === "hienTai" && tt(r, "2a") === "khoa");
ca("kiểm tra 40 %: chưa qua", tt(chay({ ...tiepKt, hist: { ...tiepKt.hist, ...lam("k1", 4) } }), "1kt") === "hienTai");
ca("kiểm tra đúng 50 %: qua", tt(chay({ ...tiepKt, hist: { ...tiepKt.hist, ...lam("k1", 5) } }), "1kt") === "xong");
ca("kiểm tra không điểm máy chấm: không chặn", tt(chay({ ...tiepKt, hist: { ...tiepKt.hist, ...lam("k1", 0, 0) } }), "1kt") === "xong");
/* Ngưỡng từng kỹ năng (Kiểm tra giữa chặng 1): mỗi bài tập là một kỹ năng, 5/25 mỗi kỹ năng; ngưỡng tổng chỉ khi đủ soKyNang. */
{
  const GK = { ...GT, chang: [{ ...GT.chang[0], chuDe: [{ ma: "a1-cd1", bai: [B("kn", { loai: "kiemTra", baiTap: ["e1", "e2"], nguongDat: 0.5, nguongKyNang: 0.2, soKyNang: 3 })] }, ...GT.chang[0].chuDe.slice(1)] }, ...GT.chang.slice(1)] };
  const c = (h) => tienTrinhGiaoTrinh(GK, { exercises: EX, hist: { ...XL, ...h }, daDoc: new Set(["p0-a"]), doiTuong: "TP", batDauTu: "a1-cd1" }).timBai("kn")?.tt;
  ca("kiểm tra theo kỹ năng: chưa đủ phần, mỗi kỹ năng từ 5/25 là qua dù trung bình dưới 50 %", c({ ...lam("e1", 5, 25), ...lam("e2", 6, 25) }) === "xong");
  ca("kiểm tra theo kỹ năng: một kỹ năng dưới 5/25 thì chưa qua", c({ ...lam("e1", 4, 25), ...lam("e2", 25, 25) }) === "hienTai");
  ca("kiểm tra theo kỹ năng: kỹ năng không có điểm máy chấm không chặn", c({ ...lam("e1", 5, 25), ...lam("e2", 0, 0) }) === "xong");
  const GK3 = JSON.parse(JSON.stringify(GK)); GK3.chang[0].chuDe[0].bai[0].soKyNang = 2;
  const c3 = (h) => tienTrinhGiaoTrinh(GK3, { exercises: EX, hist: { ...XL, ...h }, daDoc: new Set(["p0-a"]), doiTuong: "TP", batDauTu: "a1-cd1" }).timBai("kn")?.tt;
  ca("kiểm tra theo kỹ năng: đủ phần thì xét thêm tổng từ 50 %", c3({ ...lam("e1", 5, 25), ...lam("e2", 6, 25) }) === "hienTai" && c3({ ...lam("e1", 10, 25), ...lam("e2", 15, 25) }) === "xong");
}
const quaCd1 = { daDoc: [...tiepKt.daDoc, "2a"], hist: { ...tiepKt.hist, ...lam("k1") } };
r = chay(quaCd1);
ca("bài đang soạn không chặn, là sapCo", tt(r, "2trong") === "sapCo" && tt(r, "2tp") === "hienTai");
ca("[TP] không thấy bài [JR]", r.timBai("2jr") === null);
ca("[JR] không thấy bài [TP]", (() => { const j = chay({ ...quaCd1, doiTuong: "JR" }); return j.timBai("2tp") === null && tt(j, "2jr") === "hienTai"; })());
ca("bài mọi bài tập khoá phí không chặn", tt(chay({ ...quaCd1, daDoc: [...quaCd1.daDoc, "2tp"], biKhoa: (e) => e.id === "k2" }), "2kt") === "sapCo");
ca("kiểm tra giữa chặng theo kết quả thi thử", (() => {
  const h = { ...quaCd1.hist, ...lam("k2") }; const d = [...quaCd1.daDoc, "2tp", "3a", "3b"];
  const chua = chay({ daDoc: d, hist: h }); const qua = chay({ daDoc: d, hist: h, kiemTraThi: { c1kt: { dat: true } } });
  return tt(chua, "c1kt") === "hienTai" && tt(chua, "4a") === "khoa" && tt(qua, "c1kt") === "xong" && tt(qua, "4a") === "hienTai";
})());
r = chay({ daDoc: ["p0-a"], hist: XL, batDauTu: "a1-cd3" });
ca("bắt đầu từ chủ đề 3: chủ đề 1, 2 mở, không xong", tt(r, "1a") === "mo" && tt(r, "1kt") === "mo" && tt(r, "2a") === "mo" && r.chang[0].chuDe[0].tt !== "xong");
ca("bắt đầu từ chủ đề 3: bài hiện tại ở chủ đề 3", r.hienTai?.bai.ma === "3a" && tt(r, "3b") === "khoa");
r = chay({ daDoc: ["p0-a"], hist: XL, batDauTu: "a1-cd5" });
ca("bắt đầu từ chủ đề 5: kiểm tra chặng 1 mở (bỏ qua), chặng 2 vẫn là cổng", tt(r, "c1kt") === "mo" && tt(r, "5a") === "hienTai" && tt(r, "c2kt") === "khoa");
ca("khối B khoá khi chưa xong đường chính", r.khoiB.tt === "khoa");
r = chay({ daDoc: ["p0-a"], hist: XL, batDauTu: "khoi" });
ca("khối B: mở thì bài mở, đọc xong là xong; hết khối thì không nhảy ra chỗ khác", (() => {
  const x = chay({ daDoc: ["p0-a"], hist: XL, batDauTu: "khoi" }), y = chay({ daDoc: ["p0-a", "kb1"], hist: XL, batDauTu: "khoi" });
  return tt(x, "kb1") === "mo" && tt(y, "kb1") === "xong" && baiKeSau(y, "kb1") === null;
})());
ca("khối B khoá thì bài trong khối không mở được bằng đường dẫn", !moDuoc(chay({ daDoc: ["p0-a"], hist: XL, batDauTu: "a1-cd1" }).timBai("kb1")));
for (const ky of ["nghe", "doc", "viet", "noi"]) ca(`khối B thật: kỹ năng « ${ky} » có 4 bài học và 1 bài đo, TP và JR cùng số bài tập`, (() => {
  const d = GIAO_TRINH_A1.khoiB.bai.filter((x) => x.ma.startsWith(`a1-kb-${ky}-`));
  const x = tienTrinhGiaoTrinh(GIAO_TRINH_A1, { exercises: [], hist: {}, doiTuong: "TP", batDauTu: "khoi" });
  return d.length === 5 && d.filter((b) => b.loai === "kiemTra").length === 1 && d.every((b) => b.khoi.length && idBaiTap(b, "TP").length === idBaiTap(b, "JR").length && idBaiTap(b, "TP").length > 0) && x.khoiB.bai.length === GIAO_TRINH_A1.khoiB.bai.length;
})());
/* Gợi ý kỹ năng ở Khối B, chạy trên khung thật. */
{
  const idKt = GIAO_TRINH_A1.chang.flatMap((c) => idBaiTap(c.kiemTra, "TP"));
  ca("bài tập kiểm tra chặng đều nhận ra kỹ năng, kể cả bản Junior", idKt.length > 0 && [...idKt, ...GIAO_TRINH_A1.chang.flatMap((c) => idBaiTap(c.kiemTra, "JR"))].every((id) => kyKiemTra(id)) && kyKiemTra("gta1cd1kt") === null);
  const idXl = idBaiTap(GIAO_TRINH_A1.phan0.bai.find((b) => b.loai === "xepLop"), "TP");
  const goi = (hist, viet = {}, daDoc = []) => goiYKyNang(tienTrinhGiaoTrinh(GIAO_TRINH_A1, { exercises: [...idXl, ...idKt].map((id) => ({ id })), hist: { ...hist, ...Object.fromEntries(idXl.map((id) => [id, { best: 40, max: 40, tries: 1 }])) }, daDoc: new Set(daDoc), doiTuong: "TP", batDauTu: "khoi" }), hist, viet);
  const h = (best, max = 20) => ({ best, max, tries: 1 });
  ca("gợi ý: chưa có điểm hoặc mới một kỹ năng thì không gọi tên kỹ năng yếu", goi({}).tt === "thieu" && goi({ gta1kt1doctp: h(4) }).tt === "thieu" && goi({ gta1kt1doctp: h(4), gta1kt1noitp: h(0, 0) }).tt === "thieu");
  const a = goi({ gta1kt1doctp: h(16), gta1kt1noitp: h(10) });
  ca("gợi ý: kỹ năng thấp điểm nhất, mở đúng bài đầu, kê kỹ năng chưa có điểm", a.tt === "goiY" && a.ky === "noi" && a.bai.bai.ma === "a1-kb-noi-1" && a.chuaCo.join() === "nghe,viet");
  ca("gợi ý: điểm Viết lấy từ phiếu AI, không lấy từ hist", goi({ gta1kt1doctp: h(16), gta1kt1viettp: h(20) }, { gta1kt1viettp: 0.4 }).ky === "viet" && goi({ gta1kt1doctp: h(16), gta1kt1viettp: h(1) }).tt === "thieu");
  ca("gợi ý: lấy trung bình các chặng", goi({ gta1kt1doctp: h(6), gta1kt2doctp: h(20), gta1kt1noitp: h(12) }).ky === "noi");
  ca("gợi ý: điểm ngang nhau thì không gọi tên", goi({ gta1kt1doctp: h(16), gta1kt1noitp: h(16) }).tt === "deu");
  const xongNoi = GIAO_TRINH_A1.khoiB.bai.map((b) => b.ma).filter((m) => /kb-noi/.test(m));
  ca("gợi ý: học hết kỹ năng yếu nhất thì sang kỹ năng kế tiếp, hết cả thì thôi", goi({ gta1kt1doctp: h(16), gta1kt1noitp: h(10) }, {}, xongNoi).ky === "doc" && goi({ gta1kt1doctp: h(16), gta1kt1noitp: h(10) }, {}, GIAO_TRINH_A1.khoiB.bai.map((b) => b.ma)).tt === "het");
}
ca("bắt đầu « khoi »: khối B, C mở, chủ đề mở", r.khoiB.tt === "mo" && r.khoiC.tt === "mo" && tt(r, "1a") === "mo" && r.hienTai === null);
ca("thanh tiến độ chủ đề trong [0, 1]", chay(quaCd1).chang.flatMap((c) => c.chuDe).every((c) => c.tienDo >= 0 && c.tienDo <= 1));
ca("chủ đề qua kiểm tra là xong", chay(quaCd1).chang[0].chuDe[0].tt === "xong" && chay(quaCd1).chang[0].chuDe[1].tt === "dang");
ca("chủ đề chưa có bài là sapCo", chay(quaCd1).chang[1].chuDe[2].tt === "sapCo");
ca("moDuoc: xong, hiện tại, mở thì được; khoá, đang soạn thì không", ["xong", "hienTai", "mo"].every((t) => moDuoc({ tt: t })) && !["khoa", "sapCo"].some((t) => moDuoc({ tt: t })) && !moDuoc(null));
ca("không ngõ cụt: mọi bài đã đọc thì không còn bài khoá", (() => {
  const d = ["p0-a", "1a", "1c", "2a", "2tp", "3a", "3b", "4a", "5a"];
  const x = chay({ daDoc: d, hist: { ...XL, ...lam("e1"), ...lam("e2"), ...lam("k1"), ...lam("k2") }, kiemTraThi: { c1kt: { dat: true }, c2kt: { dat: true } } });
  return x.hienTai === null && x.khoiB.tt === "mo";
})());
ca("khung thật: Phần 0 mở hết, học sinh mới không bị Phần 0 chặn (bắt đầu ở bài xếp lớp, hoặc Chủ đề 1 khi bài đó chưa có), JR không thấy bài nghề nghiệp", (() => {
  const x = tienTrinhGiaoTrinh(GIAO_TRINH_A1, { exercises: [], hist: {}, doiTuong: "JR" });
  const p0Mo = x.phan0.bai.every((o) => o.bai.loai === "xepLop" || o.tt === "mo" || o.tt === "sapCo");
  return p0Mo && (x.hienTai?.bai.loai === "xepLop" || x.hienTai?.bai.ma === "a1-cd1-tv-chao-hoi") && x.timBai("a1-cd1-tv-nghe-nghiep") === null;
})());
ca("khung thật: đọc hết Phần 0 và Chủ đề 1 thì không còn ngõ cụt trước Chủ đề 2", (() => {
  const doc = moiBai().map((b) => b.ma);
  const x = tienTrinhGiaoTrinh(GIAO_TRINH_A1, { exercises: [], hist: {}, doiTuong: "TP", daDoc: new Set(doc), batDauTu: "a1-cd1" });
  return x.timBai("a1-cd1-tong-ket")?.tt === "mo" && x.chang[0].chuDe[0].tt === "xong";
})());

const boCT = (s) => s.replace(/\/\*[\s\S]*?\*\//g, "").split(/\r?\n/).filter((l) => !/^\s*\/\//.test(l)).join("\n");
/* ── « Học tiếp » sang bài NGAY SAU, không nhảy tới bài đang dở ở chủ đề khác (23/12) ── */
{
  const ks = (o, ma) => baiKeSau(chay(o), ma)?.bai.ma ?? null;
  const coc = { hist: { ...XL, ...lam("e1"), ...lam("e2"), ...lam("k1") }, daDoc: ["p0-a", "1a", "1c", "4a"], batDauTu: "a1-cd5" };
  ca("học tiếp: đã nhảy cóc tới chủ đề 5, quay lại chủ đề 1 vẫn sang bài ngay sau", chay(coc).hienTai?.bai.ma === "5a" && ks(coc, "1a") === "1b" && ks(coc, "1b") === "1c" && ks(coc, "1c") === "1kt");
  ca("học tiếp: hết chủ đề thì sang chủ đề kế, hết chặng thì sang kiểm tra chặng", ks(coc, "1kt") === "2a" && ks(coc, "3b") === "c1kt" && ks(coc, "c1kt") === "4a");
  ca("học tiếp: bỏ qua bài đang soạn", ks(coc, "2a") === "2tp");
  const f = { hist: { ...XL, ...lam("e1", 2), ...lam("e2", 2) }, daDoc: ["p0-a", "1a"] };
  ca("học tiếp: chưa qua mà bài sau còn khoá thì ở lại", ks(f, "1b") === "1b");
  ca("học tiếp: xong bài xếp lớp thì vào nơi bắt đầu", ks({ hist: XL, daDoc: ["p0-a"], batDauTu: "a1-cd3" }, "p0-xl") === "3a");
  const m = boCT(fs.readFileSync("src/screens/giaoTrinh/GiaoTrinhA1.jsx", "utf8"));
  ca("học tiếp: cả hai nút đi qua baiKeSau", /onTiep=\{\(\) => \{ const sau = baiKeSau\(/.test(m) && /"tiep"[\s\S]{0,80}baiKeSau\(r, viTri\.tu\)/.test(m));
}

/* ── Lộ trình dọc của trang chủ đề (31/12) ── */
{
  const b = (...tt) => tt.map((t, i) => ({ tt: t, bai: { ma: String(i) } }));
  ca("thẻ nổi bật: bài đang tới lượt, kể cả khi có bài mở đứng trước", baiNoiBat(b("xong", "mo", "hienTai", "khoa"))?.bai.ma === "2");
  ca("thẻ nổi bật: bài tới lượt ở chủ đề khác thì lấy bài mở đầu tiên; hết bài thì không có", baiNoiBat(b("xong", "mo", "mo"))?.bai.ma === "1" && baiNoiBat(b("xong", "sapCo", "khoa")) === null);
  const cd = (ma, tt) => ({ cd: { ma }, tt }), r = { chang: [{ chuDe: [cd("a", "xong"), cd("b", "sapCo"), cd("c", "khoa")], kiemTra: { tt: "khoa" } }, { chuDe: [cd("d", "khoa")], kiemTra: null }] };
  ca("trạm đích: sang chủ đề kế (bỏ qua phần đang soạn), cuối chặng thì bài kiểm tra, hết thì null", sauChuDe(r, "a").chuDe.cd.ma === "c" && !!sauChuDe(r, "c").kiemTra && sauChuDe(r, "d") === null);
}

/* ── Chặng đóng mở trên bản đồ (01/01/2027) ── */
{
  const ch = (ma, tts, kt) => ({ ch: { ma }, chuDe: tts.map((tt, i) => ({ cd: { ma: ma + i }, tt })), kiemTra: kt ? { tt: kt, bai: { ma: `${ma}kt` } } : null });
  const ba = [ch("c1", ["dang", "dang"], "mo"), ch("c2", ["dang", "dang"], "mo"), ch("c3", ["khoa", "khoa"], "khoa")];
  ca("chặng hiện tại: theo bài đang tới lượt, kể cả khi nhiều chặng cùng đang học", maChangNay({ chang: ba, hienTai: { noi: { chang: "c2" } } }) === "c2");
  ca("chặng hiện tại: không có bài tới lượt thì chặng đang học đầu tiên, rồi tới chặng đầu", maChangNay({ chang: ba, hienTai: null }) === "c1" && maChangNay({ chang: [ba[2], ba[0]], hienTai: null }) === "c1" && maChangNay({ chang: [ba[2]], hienTai: { noi: { phan: "p0" } } }) === "c3" && maChangNay({ chang: [], hienTai: null }) === undefined);
  ca("chặng xong phải qua cả bài kiểm tra chặng", xongChang(ch("x", ["xong"], "xong")) && !xongChang(ch("x", ["xong"], "hienTai")) && xongChang(ch("x", ["xong"])));
  ca("chặng khoá: chưa chủ đề nào và cả bài kiểm tra đều chưa mở", khoaChang(ba[2]) && !khoaChang(ba[0]) && !khoaChang(ch("x", ["khoa"], "hienTai")) && khoaChang(ch("x", ["sapCo"], "sapCo")));
  const g = boCT(fs.readFileSync("src/screens/giaoTrinh/GiaoTrinhA1.jsx", "utf8"));
  ca("bản đồ: tiêu đề chặng là nút có aria-expanded, chặng hiện tại mở sẵn", /aria-expanded=\{mo\} aria-controls=\{than\}/.test(g) && /chon\[ma\] \?\? ma === maNay/.test(g));
  ca("bản đồ: quay về từ chủ đề hoặc vừa mở khoá thì mở đúng chặng chứa nó", /sessionStorage\.getItem\(KHOA_CUON_VE\)/.test(g) && /if \(ch\) dat\(\{ \[ch\.ch\.ma\]: true \}\)/.test(g));
}

/* ── 3. Bảng quy đổi bài xếp lớp (Phần 0, mục 8.6, thang 40) ── */
const q = (d) => batDauTuDiem(d / 40);
ca("xếp lớp 0 đến 20 → chủ đề 1", q(0) === "a1-cd1" && q(20) === "a1-cd1");
ca("xếp lớp 21 đến 30 → chủ đề 3", q(21) === "a1-cd3" && q(30) === "a1-cd3");
ca("xếp lớp 31 đến 36 → chủ đề 5", q(31) === "a1-cd5" && q(36) === "a1-cd5");
ca("xếp lớp 37 đến 40 → khối B, C", q(37) === "khoi" && q(40) === "khoi");
ca("xếp lớp không điểm → chủ đề 1", batDauTuDiem(null) === "a1-cd1");

/* ── 4. « Ôn theo kỹ năng » chỉ hiện khi đủ bài ── */
const cay = { CO: [{ ma: "x", duKien: 2 }], CE: [{ ma: "y", duKien: 1 }] };
ca("ôn theo kỹ năng: thiếu một kỹ năng thì ẩn", !duBaiOnKyNang(cay, (k) => (k.ma === "x" ? 1 : 1)));
ca("ôn theo kỹ năng: đủ thì hiện", duBaiOnKyNang(cay, (k) => k.duKien));

/* ── 5. Màn hình ── */
const man = ["GiaoTrinhA1.jsx", "KhoiGiaoTrinh.jsx", "HopTuDanhGia.jsx"].map((f) => `src/screens/giaoTrinh/${f}`);
ca("có đủ file màn hình", man.every((f) => fs.existsSync(f)));
const src = man.filter((f) => fs.existsSync(f)).map((f) => boCT(fs.readFileSync(f, "utf8"))).join("\n");
ca("thanh tiến độ không in chữ số (tienDo chỉ vào width)", !/\{[^}]*tienDo[^}]*\}\s*%|Math\.round\([^)]*tienDo|tienDo\s*\*\s*100\)\s*\}/.test(src.replace(/width:\s*`\$\{[^`]*tienDo[^`]*`/g, "")));
ca("không gọi tr() ở cấp module trong màn giáo trình", !/^const\s+\w+\s*=\s*tr\(/m.test(src));
ca("khối audio: bản chép lời chỉ hiện khi đã làm bài", /chepLoi[\s\S]{0,200}daLam|daLam[\s\S]{0,200}chepLoi/.test(src));
ca("cờ phát hành được đọc ở Luyện tập", /MO_GIAO_TRINH_A1/.test(boCT(fs.readFileSync("src/screens/practice/LuyenTheoCap.jsx", "utf8"))));

/* ── Ảnh thật từng chủ đề (01/01/2027): đủ 27, tệp là webp thật và nhẹ, có nguồn, không dùng lại một ảnh ── */
const MA_CD = ["a1", "a2", "b1"].flatMap((c) => Array.from({ length: 9 }, (_, i) => `${c}-cd${i + 1}`));
const tepAnh = (ma) => `public${anhChuDe(ma)}`;
ca("mỗi chủ đề có ảnh, ghi tên trang gốc", MA_CD.every((ma) => /^[a-z0-9-]{5,}$/.test(ANH_CHU_DE[ma]?.goc || "") && ANH_CHU_DE[ma].alt));
ca("tệp ảnh chủ đề là webp thật, không quá 150 KB", MA_CD.every((ma) => fs.existsSync(tepAnh(ma)) && fs.readFileSync(tepAnh(ma)).subarray(8, 12).toString() === "WEBP" && fs.statSync(tepAnh(ma)).size < 150 * 1024));
ca("không hai chủ đề nào dùng chung ảnh", new Set(MA_CD.map((ma) => ANH_CHU_DE[ma]?.goc)).size === MA_CD.length);
ca("bài kiểm tra giữa chặng 1, 2, 3 có ảnh webp nhẹ, có nguồn", [1, 2, 3].every((n) => { const t = `public${anhCong(n)}`; return ANH_CONG[n].goc && ANH_CONG[n].alt && fs.existsSync(t) && fs.readFileSync(t).subarray(8, 12).toString() === "WEBP" && fs.statSync(t).size < 150 * 1024; }));
ca("thẻ bài học: chữ bìa là tiếng Pháp, có ở mọi bài, không dài quá", (await Promise.all(["a1", "a2", "b1"].map((c) => import(`../src/content/giaoTrinh/${c}/index.js`)))).map((m) => Object.values(m).find((v) => v?.chang)).every((g) => g.chang.flatMap((c) => c.chuDe).flatMap((c) => c.bai || []).every((b) => { const s = chuBia(b); return s && s !== "Les mots" && s !== "En route !" && !coChuViet(s) && s.length <= 60 && tachTen(b)[0]; })));
{
  const gt = (await Promise.all(["a1", "a2"].map((c) => import(`../src/content/giaoTrinh/${c}/index.js`)))).map((m) => Object.values(m).find((v) => v?.chang));
  const kb = gt.map((g) => g.khoiB?.bai || []);
  ca("thẻ bài Khối B: chữ bìa tiếng Pháp riêng từng bài trong một kỹ năng", kb.every((ds) => ds.length >= 20 && ["nghe", "doc", "viet", "noi"].every((ky) => {
    const s = ds.filter((b) => b.ma.includes(`-kb-${ky}-`)).map(chuBia);
    return s.length >= 5 && new Set(s).size === s.length && s.every((x) => x && x !== "En route !" && !coChuViet(x));
  })));
  ca("Khối B dùng chung lưới thẻ với trang chủ đề", (src.match(/<LuoiBai /g) || []).length === 2 && (src.match(/<DauNhom /g) || []).length === 2);
  ca("tiêu đề đứng ngay trước bảng nằm chung thẻ với bảng", /k\.loai === "bang" && tieuDeCho\) \{ ra\.push\(\{ ds: \[khoi\[i - 1\], k\] \}\)/.test(fs.readFileSync("src/screens/giaoTrinh/LuyenDeGT.jsx", "utf8")));
}
{
  /* Gộp ảnh với bảng từ (01/01/2027): ảnh nằm đúng thẻ từ, không mất ảnh nào, không mất dòng nào của bảng. */
  const { ghepAnh } = await import("../src/shared/baiNho/ghepAnh.js");
  const tatBang = GIAO_TRINH_A1.chang.flatMap((c) => c.chuDe).flatMap((c) => c.bai).filter((b) => ANH_LUYEN_THEM_A1[b.ma]).map((b) => {
    const anh = ANH_LUYEN_THEM_A1[b.ma].filter((a) => !a.chu), bang = (b.khoi || []).filter((k) => k.loai === "bang" && !k.traCuu);
    return { ma: b.ma, anh, bang, g: ghepAnh(bang, anh) };
  });
  const { NGHIA_ANH } = await import("../src/content/giaoTrinh/a1/luyenThem/nghiaAnh.js");
  const anhLe = GIAO_TRINH_A1.chang.flatMap((c) => c.chuDe).flatMap((c) => c.bai).filter((b) => ANH_LUYEN_THEM_A1[b.ma]).flatMap((b) => {
    const anh = ANH_LUYEN_THEM_A1[b.ma].filter((a) => !a.chu);
    return [b.khoi || [], ...["TP", "JR"].map((dt) => locKhoiTheoBan((b.khoi || []).filter((k) => !k.doiTuong || k.doiTuong === dt), dt).khoi)]
      .flatMap((kh) => ghepAnh(kh.filter((k) => k.loai === "bang" && !k.traCuu), anh).du.map((a) => a.tu));
  });
  const thieuNghia = [...new Set(anhLe)].filter((t) => !NGHIA_ANH[t]);
  ca("ảnh không có thẻ từ nào cũng có nghĩa tiếng Việt" + (thieuNghia.length ? ": thiếu " + thieuNghia.join(", ") : ""), anhLe.length > 90 && !thieuNghia.length && !/—/.test(Object.values(NGHIA_ANH).join("")));
  const tren = (x) => [...x.g.theoBang.values()].flatMap((v) => Object.values(v.anh).flat());
  ca("gộp ảnh với từ: không ảnh nào mất hay lặp", tatBang.every((x) => { const s = [...tren(x), ...x.g.du].map((a) => a.src); return s.length === x.anh.length && new Set(s).size === s.length; }));
  ca("gộp ảnh với từ: bảng đủ dòng, dòng có ảnh đứng trước", tatBang.every((x) => x.bang.every((k) => { const v = x.g.theoBang.get(k.hang), d = Object.keys(v.anh).filter((q) => q[0] === "d").map((q) => +q.slice(1)); return v.k.hang.length === k.hang.length && k.hang.every((h) => v.k.hang.includes(h)) && d.every((i) => i < d.length); })));
  const tuCua = (ma, tu) => { const x = tatBang.find((y) => y.ma === ma); for (const v of x.g.theoBang.values()) for (const [q, ds] of Object.entries(v.anh)) if (ds.some((a) => a.tu === tu)) return v.k.hang[+q.slice(1)][0]; return null; };
  ca("gộp ảnh với từ: nhận ra cách viết khác nhau", tuCua("a1-cd5-tv-noi-cong-cong", "l'aéroport") === "l'aéroport (m)" && tuCua("a1-cd5-tv-bien-bao", "fermé") === "OUVERT / FERMÉ" && tuCua("a1-cd5-tv-chi-duong", "le feu vert") === "le feu (rouge, vert)" && tuCua("a1-cd4-tv-don-vi", "une boîte d'œufs") === "une boîte (de)" && tuCua("a1-cd8-tv-quan-ao", "la cravate") === null);
}
ca("bài có ảnh thật: ảnh nằm trong khối từ vựng, bỏ tranh vẽ; không có thì giữ tranh", /if \(!anhTu\.length\) return locBan\.khoi;/.test(src) && /hinh = GIU_SO_DO\.has\(o\.bai\.ma\)/.test(src) && /noiDung\(khoiTrai, anhTu\)/.test(src));
ca("bài không có phần đọc dùng màn riêng, không để nửa trang trống", /deTrai=\{chiBaiTap \|\| daiKiemTra \? <>\s*<TrangChiBaiTap /.test(src) && /chiBaiTap = !khoi\.length && \(o\.baiTap\.length > 0 \|\| o\.tt === "sapCo"\)/.test(src));
ca("bài đã xong có thẻ riêng, mọi thẻ mừng mở khoá có ổ khoá", /o\.tt === "xong" \? <TheXong /.test(src) && (src.match(/<OKhoaMung pha=/g) || []).length === 2);
ca("lưới bài học: hàng cuối luôn đầy, không hở ô", Array.from({ length: 20 }, (_, i) => i + 1).every((n) => { let t = 0; for (let i = 0; i < n; i++) { t += coO(n, i); if (t > 6) return false; if (t === 6) t = 0; } return t === 0; }));
ca("thẻ chủ đề dựng ảnh thật", /function TheChuDe[\s\S]{0,3500}<AnhChuDe ma=\{x\.cd\.ma\}/.test(src));

/* ── Chuỗi đọc (12/12): giọng fr-FR không đọc lặp chữ số + chữ, không đọc ký hiệu, không đọc tiếng Việt ── */
ca("đọc bảng số một lần mỗi số", chuoiDoc("0 zéro • 1 un • 2 deux") === "zéro, un, deux" && chuoiDoc("40 quarante • 41 quarante et un") === "quarante, quarante et un");
ca("dãy « ... » trong bảng số", chuoiDoc("23 vingt-trois ... 29 vingt-neuf") === "vingt-trois, vingt-neuf");
ca("số điện thoại: chỉ đọc cách viết bằng chữ", chuoiDoc("06 12 45 33 21 → zéro six, douze") === "zéro six, douze");
ca("giữ chữ số không phải bản lặp (20 euros, 3 juin)", chuoiDoc("20 euros") === "20 euros" && chuoiDoc("lundi 3 juin") === "lundi 3 juin");
ca("bỏ phiên âm và chú thích tiếng Việt", chuoiDoc("six livres [si]") === "six livres" && chuoiDoc("le vent (gió)") === "le vent");
ca("mọi chỗ đọc bằng giọng trình duyệt đi qua chuoiDoc", (() => { const d = boCT(fs.readFileSync("src/shared/docCau.jsx", "utf8")); return (d.match(/new window\.SpeechSynthesisUtterance\((\w+)\)/g) || []).every((x) => /\((cau|doc)\)/.test(x)) && /docBangTrinhDuyet\(chuoiDoc\(cau\)\)/.test(d) && /const doc = chuoiDoc\(cau\)/.test(d); })());

/* ── Phần 7 (20/12): lọc bản TP/JR bên trong khối + học nhanh cho người đã đạt đầu vào từ 80 % trước 23/12 ── */
{
  const k = [{ loai: "bang", cot: ["a"], hang: [["le vin [TP]"], ["la cantine [JR]"], ["le pain"]] },
    { loai: "doan", html: "<h3>X</h3><p><strong>[TP]</strong> <em>Camille</em></p><p>suite TP</p><p><strong>[JR]</strong> <em>Théo</em></p><h3>Y</h3><p>chung</p>" }];
  const tp = locKhoiTheoBan(k, "TP"), jr = locKhoiTheoBan(k, "JR");
  ca("lọc bản: dòng bảng của bản kia bị bỏ, nhãn bản mình gỡ", JSON.stringify(tp.khoi[0].hang) === '[["le vin"],["le pain"]]' && JSON.stringify(jr.khoi[0].hang) === '[["la cantine"],["le pain"]]');
  ca("lọc bản: nhánh HTML theo nhãn tới tiêu đề kế", /Camille/.test(tp.khoi[1].html) && /suite TP/.test(tp.khoi[1].html) && !/Théo/.test(tp.khoi[1].html) && !/Camille|suite TP/.test(jr.khoi[1].html) && /chung/.test(jr.khoi[1].html) && tp.daLoc);
  ca("lọc bản: « a / [JR] b »", locKhoiTheoBan([{ html: "<h3>Ở sân bay / [JR] Trong ga</h3>" }], "JR").khoi[0].html === "<h3>Trong ga</h3>");
  ca("lọc bản: không còn nhãn [TP]/[JR] nào sau khi lọc nội dung thật", Object.values(GIAO_TRINH_A1).length > 0 && moiBai(GIAO_TRINH_A1).filter((b) => !b.ma.startsWith("a1-p0")).every((b) => ["TP", "JR"].every((dt) => !/\[(TP|JR)\]/.test(JSON.stringify(locKhoiTheoBan(b.khoi || [], dt).khoi)))));
  const G = GIAO_TRINH_A1;
  const idKd = G.chang[0].chuDe[0].dauVao, xl = idBaiTap(G.phan0.bai.find((b) => b.loai === "xepLop"), "TP");
  const exG = [...idKd, ...xl].map((id) => ({ id, questions: [{}] }));
  const r = (d) => tienTrinhGiaoTrinh(G, { exercises: exG, doiTuong: "TP", batDauTu: "a1-cd1", daDoc: new Set(G.phan0.bai.map((b) => b.ma)),
    hist: Object.fromEntries([...idKd.map((id) => [id, { tries: 1, best: d, max: 10, lastScore: d, lastMax: 10 }]), ...xl.map((id) => [id, { tries: 1, best: 5, max: 10 }])]) });
  const r8 = r(8), r7 = r(7), c8 = r8.chang[0].chuDe[0], c7 = r7.chang[0].chuDe[0];
  ca("học nhanh: 8/10 đầu vào mở mọi bài, chỉ kiểm tra cuối chủ đề còn trên đường", idKd.length > 0 && c8.hocNhanh && c8.bai.every((o) => o.tt !== "khoa") && r8.hienTai?.bai.ma === "a1-cd1-kiem-tra");
  ca("học nhanh: chủ đề sau vẫn khoá tới khi qua kiểm tra cuối", r8.chang[0].chuDe[1].bai.some((o) => o.tt === "khoa"));
  ca("học nhanh: 7/10 giữ đường tuần tự", !c7.hocNhanh && c7.bai.some((o) => o.tt === "khoa"));
}

/* 23/12 (chủ dự án: « nghĩa tiếng Việt cứ nối liền »): ô « Từ vựng » nhiều mục phải ngăn từ và nghĩa bằng « = ». */
{
  const o = [];
  const di = (x) => { if (Array.isArray(x)) x.forEach(di); else if (x && typeof x === "object") {
    if (x.loai === "bang" && Array.isArray(x.hang)) (x.cot || []).forEach((c, j) => { if (/^từ( vựng)?$/i.test(String(c).trim())) x.hang.forEach((h) => { if (/ • /.test(h[j]) && laTiengViet(h[j])) o.push(h[j]); }); });
    else Object.values(x).forEach(di); } };
  di(GIAO_TRINH_A1);
  const hong = o.filter((s) => !tachDanhMuc(s));
  ca(`ô từ vựng nhiều mục: từ và nghĩa ngăn bằng « = »${hong.length ? " (hỏng: " + hong.map((s) => s.slice(0, 40)).join(" | ") + ")" : ""}`, o.length >= 6 && !hong.length);
  const m = tachDanhMuc("grand(e) = cao • gros (grosse) = mập (tránh nói trực tiếp) • mince = thon thả");
  ca("ô danh mục: tách từ, nghĩa, chú thích, đọc cả hai giống", m?.[0].am === "grand, grande" && m[1].am === "gros, grosse" && m[1].nghia === "mập" && m[1].chuThich === "tránh nói trực tiếp" && m[2].am === "mince");
  // Luyện tập hỏi TỪNG TỪ của ô danh mục, mỗi nhóm không quá TU_TOI_DA từ.
  {
    let bg; const tim = (x) => { if (Array.isArray(x)) x.forEach(tim); else if (x && typeof x === "object") { if (x.loai === "bang" && x.hang?.some((h) => h.some((c) => /^grand\(e\) = cao/.test(c)))) bg = x; else Object.values(x).forEach(tim); } };
    tim(GIAO_TRINH_A1);
    const pt = phanTichBang(bg), tu = pt.tuGoc, doan = chiaDoan(bg.hang.length, tu);
    const co = (p) => tu.find((t) => t.phap === p);
    ca("ô danh mục: luyện tập có đủ từng từ trong bảng", tu.length === bg.hang.reduce((s, h) => s + h[1].split(" • ").length, 0) && !!co("grand / grande") && !tu.some((t) => /[.]/.test(t.phap)));
    ca("ô danh mục: nhóm nào cũng từ 2 tới TU_TOI_DA từ", doan?.every(([a, b]) => { const n = tu.filter((t) => t.dong >= a && t.dong < b).length; return n >= 2 && n <= TU_TOI_DA; }));
    ca("ô danh mục: gõ giống nào cũng đúng, số nhiều có nhãn", !!co("grand / grande") && chamGo("grand", co("grand / grande")) === "dung" && chamGo("grande", co("grand / grande")) === "dung" && tu.filter((t) => t.phap === "noirs").map((t) => t.nguCanh).join() === "les cheveux,les yeux");
  }
  ca("ô danh mục: viết liền không dấu thì không nhận", tachDanhMuc("grand(e) cao • petit(e) thấp • mince thon thả") === null);
}

/* ── Giáo trình A2 (27/12, docs/khung-giao-trinh-A2.md): khung, nội dung, xếp lớp. Chủ đề chưa soạn thì `bai: []`. ── */
{
  const { GIAO_TRINH_A2, moiBai: moiBaiA2, MO_GIAO_TRINH_A2 } = await import("../src/content/giaoTrinh/a2/index.js");
  const { demNenA1, nenOnA1 } = await import("../src/shared/tienTrinhGiaoTrinh.js");
  const { dichDe } = await import("../src/content/dichDe.js");
  const { CAP_A2 } = await import("../src/content/dichDeA2.js");
  const ds = moiBaiA2(), khoi = ds.flatMap((b) => b.khoi.map((k) => ({ b, k }))), chuDe = GIAO_TRINH_A2.chang.flatMap((c) => c.chuDe);
  const chu = JSON.stringify(GIAO_TRINH_A2);
  ca("A2: mã bài đúng dạng, không trùng", new Set(ds.map((x) => x.ma)).size === ds.length && ds.every((x) => /^a2-[a-z0-9-]+$/.test(x.ma)));
  ca("A2: nhóm, loại, đối tượng hợp lệ", ds.every((x) => ["hoc", "luyenDe", "tongKet"].includes(x.nhom) && (!x.loai || ["kiemTra", "xepLop"].includes(x.loai)) && [null, undefined, "TP", "JR"].includes(x.doiTuong)));
  ca("A2: một bài xếp lớp, chín chủ đề theo thứ tự, chặng nào cũng có kiểm tra", GIAO_TRINH_A2.phan0.bai.filter((x) => x.loai === "xepLop").length === 1 && chuDe.map((c) => c.ma).join() === [1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => `a2-cd${i}`).join() && GIAO_TRINH_A2.chang.every((c) => c.kiemTra?.loai === "kiemTra"));
  ca("A2: chủ đề đã soạn có đúng một bài kiểm tra, có tự đánh giá và phiếu tổng kết", chuDe.filter((c) => c.bai.length).every((c) => c.bai.filter((x) => x.loai === "kiemTra").length === 1 && ["tu-danh-gia", "tong-ket"].every((s) => c.bai.some((x) => x.ma === `${c.ma}-${s}`))));
  ca("A2: bài nào của chủ đề đã soạn cũng có phần đọc", [...GIAO_TRINH_A2.phan0.bai, ...chuDe.flatMap((c) => c.bai)].every((b) => b.loai === "xepLop" || b.khoi.length > 0));
  ca("A2: không « — », không chỗ dành cho người soạn", !/—|\[HÌNH|\[AUDIO|CẦN KIỂM TRA/.test(chu));
  ca("A2: khối đúng loại, đối tượng hợp lệ, không đè đối tượng của bài", khoi.every(({ b, k }) => LOAI_KHOI.includes(k.loai) && [undefined, "TP", "JR"].includes(k.doiTuong) && (!b.doiTuong || !k.doiTuong || b.doiTuong === k.doiTuong)));
  ca("A2: hội thoại có lượt lời, bảng có hàng và đủ cột", khoi.every(({ k }) => (k.loai !== "hoiThoai" || k.luot.length > 0) && (k.loai !== "bang" || (k.hang.length > 0 && k.hang.every((h) => h.length === k.cot.length)))));
  /* 27/12: ô bảng, tổng kết, hội thoại in chữ thường, thẻ <strong> hiện nguyên ra màn hình. */
  ca("A2: bảng, tổng kết, hội thoại không lẫn thẻ HTML", khoi.every(({ k }) => !["bang", "tomTat", "hoiThoai", "tuDanhGia"].includes(k.loai) || !/<\/?[a-z]/i.test(JSON.stringify(k))));
  ca("A2: lọc theo bản thì hết nhãn [TP], [JR]", ["TP", "JR"].every((dt) => ds.every((b) => !/\[(TP|JR)\]/.test(JSON.stringify(locKhoiTheoBan(b.khoi.filter((k) => !k.doiTuong || k.doiTuong === dt), dt).khoi)))));
  ca("A2: hai bản đều có bài tập ở giao tiếp, đọc, luyện đề, kiểm tra của Chủ đề 1 đến 9", ["TP", "JR"].every((dt) => ["a2-cd1-giao-tiep", "a2-cd1-doc-hieu", "a2-cd1-de-noi-1", "a2-cd1-de-nghe-4", "a2-cd1-kiem-tra", "a2-cd2-giao-tiep", "a2-cd2-doc-hieu", "a2-cd2-de-viet-1", "a2-cd2-de-noi-2", "a2-cd2-de-doc-2", "a2-cd2-kiem-tra", "a2-cd3-giao-tiep", "a2-cd3-doc-hieu", "a2-cd3-de-doc-1", "a2-cd3-de-noi-3", "a2-cd3-kiem-tra", "a2-cd4-giao-tiep", "a2-cd4-doc-hieu", "a2-cd4-de-noi-3", "a2-cd4-de-doc-3", "a2-cd4-kiem-tra", "a2-cd5-giao-tiep", "a2-cd5-doc-hieu", "a2-cd5-de-nghe-1", "a2-cd5-de-viet-1", "a2-cd5-kiem-tra", "a2-cd6-giao-tiep", "a2-cd6-doc-hieu", "a2-cd6-de-doc-3", "a2-cd6-de-nghe-2", "a2-cd6-kiem-tra", "a2-cd7-giao-tiep", "a2-cd7-doc-hieu", "a2-cd7-de-viet-2", "a2-cd7-de-noi-2", "a2-cd7-de-doc-2", "a2-cd7-kiem-tra", "a2-cd8-giao-tiep", "a2-cd8-doc-hieu", "a2-cd8-de-nghe-3", "a2-cd8-de-viet-2", "a2-cd8-kiem-tra", "a2-cd9-giao-tiep", "a2-cd9-doc-hieu", "a2-cd9-de-noi-2", "a2-cd9-de-doc-4", "a2-cd9-kiem-tra"].every((m) => idBaiTap(ds.find((x) => x.ma === m), dt).length > 0)));
  const sql = fs.readdirSync("supabase/migrations").filter((f) => f.endsWith(".sql")).map((f) => fs.readFileSync(`supabase/migrations/${f}`, "utf8")).join("\n");
  const idBai = (x) => [...new Set([...idBaiTap(x, "TP"), ...idBaiTap(x, "JR")])], ids = ds.flatMap(idBai);
  const vai = khoi.filter(({ k }) => k.loai === "dongVaiAI").map(({ k }) => k.id);
  /* Khối B dùng lại bài có sẵn của cây (không phải gta2…): chỉ bài tập soạn riêng mới nằm ở migration của giáo trình. */
  const thieu = [...ids.filter((id) => id.startsWith("gta2")), ...vai].filter((id) => !sql.includes(`values ('${id}', 'assignment'`));
  ca(`A2: bài tập và thẻ đóng vai có thật trong migration${thieu.length ? " (thiếu: " + thieu.join(", ") + ")" : ""}`, ids.length > 0 && !thieu.length);
  {
    /* 28/12: Khối B của A2. Mỗi kỹ năng đã soạn đủ 4 bài + 1 bài đo; bài có sẵn chỉ được dùng ở đây; nhãn cây chỉ gắn cho bài tập ngắn. */
    const kb = GIAO_TRINH_A2.khoiB.bai, kyKb = [...new Set(kb.map((x) => x.ma.split("-")[2]))];
    ca("A2: Khối B có mã a2-kb-<ky>-1..4 và -do, đủ bài, TP và JR cùng số bài tập", kyKb.length > 0 && kyKb.every((k) => ["doc", "viet", "noi", "nghe"].includes(k)
      && kb.filter((x) => x.ma.startsWith(`a2-kb-${k}-`)).map((x) => x.ma).join() === ["1", "2", "3", "4", "do"].map((s) => `a2-kb-${k}-${s}`).join())
      && kb.every((x) => (x.loai === "kiemTra") === x.ma.endsWith("-do") && x.khoi.length > 0 && idBaiTap(x, "TP").length > 0 && idBaiTap(x, "TP").length === idBaiTap(x, "JR").length));
    ca("A2: bài có sẵn chỉ dùng ở Khối B", ds.filter((x) => !kb.includes(x)).flatMap(idBai).every((id) => id.startsWith("gta2")));
    const dong = (id) => sql.split("\n").find((l) => l.includes(`values ('${id}', 'assignment'`)) || "";
    ca("A2: Khối B, bài tập ngắn có kyNang của cây, đề đo thì không", kb.flatMap((x) => idBai(x).filter((id) => id.startsWith("gta2")).map((id) => [x, dong(id)])).every(([x, l]) => l && (x.ma === "a2-kb-noi-4" || /"kyNang":"A2-(CO|CE|PE|PO)-\d"/.test(l) === !x.ma.endsWith("-do"))));
    ca("A2: Khối B, bài đọc nào cũng có bài làm mẫu và bẫy cho cả hai bản", kb.filter((x) => x.loai !== "kiemTra").every((x) => ["TP", "JR"].every((dt) => x.khoi.some((k) => k.doiTuong === dt) && JSON.stringify(x.khoi).includes(`[${dt}]`))));
    const lac = kb.flatMap((x) => x.khoi.filter((k) => k.traCuu && /[Ôô]n lại|học lại/.test(k.cot.at(-1))).flatMap((k) => k.hang.flatMap((h) => h.at(-1).split(" • ")))).filter((s) => {
      const m = /^(?:Chủ đề (\d)|(Phần 0)|(Khối B)): (.+)$/.exec(s), cho = !m ? [] : m[1] ? chuDe[m[1] - 1].bai : m[2] ? GIAO_TRINH_A2.phan0.bai : kb;
      return !cho.some((x) => x.ten === m[4]); });
    ca(`A2: Khối B, bảng « Ôn lại » trỏ đúng tên bài ở đúng chủ đề${lac.length ? " (lạc: " + lac.join(" | ") + ")" : ""}`, !lac.length);
  }
  ca("A2: một bài tập không nằm ở hai bài học", new Set(ids).size === ids.length);
  ca("A2: bài xếp lớp có đúng 40 câu trong migration", (sql.match(/\('gta2p0xlq\d\d', 'gta2p0xl'/g) || []).length === 40);
  ca("A2: lời dẫn nào cũng có bản dịch", CAP_A2.length > 0 && CAP_A2.every(([fr]) => !!dichDe(`<p>${fr}</p>`)));
  ca("A2: bảng quy đổi xếp lớp vào đầu một chặng", [[0, "a2-cd1"], [18, "a2-cd1"], [19, "a2-cd4"], [27, "a2-cd4"], [28, "a2-cd7"], [34, "a2-cd7"], [35, "khoi"], [40, "khoi"]].every(([d, m]) => batDauTuDiem(d / 40, "A2") === m) && batDauTuDiem(null, "A2") === "a2-cd1");
  const tl = Array.from({ length: 40 }, (_, i) => ({ question_id: `gta2p0xlq${String(i + 1).padStart(2, "0")}`, correct: i < 5 || i >= 12 }));
  ca("A2: đếm nền A1 chỉ trong 12 câu đầu, từ 6 trở xuống mới gợi ý ôn, không đọc được thì im", demNenA1("gta2p0xl", tl) === 5 && nenOnA1("A2", "a2-cd1", 6) && !nenOnA1("A2", "a2-cd1", 7) && !nenOnA1("A2", "a2-cd4", 3) && !nenOnA1("A2", "a2-cd1", null) && !nenOnA1("A1", "a1-cd1", 0));
  /* Không ngõ cụt: học lần lượt bài đang chờ thì phải đi hết những gì đã soạn, ở cả hai bản. */
  for (const dt of ["TP", "JR"]) {
    const ex = ids.map((id) => ({ id })), hist = {}, daDoc = new Set(), qua = [];
    for (let i = 0; i < 200; i++) {
      const h = tienTrinhGiaoTrinh(GIAO_TRINH_A2, { exercises: ex, hist, daDoc, doiTuong: dt, batDauTu: "a2-cd1", kiemTraThi: {}, biKhoa: () => false, laVip: false }).hienTai;
      if (!h || qua.includes(h.bai.ma)) break;
      qua.push(h.bai.ma); daDoc.add(h.bai.ma); for (const id of idBaiTap(h.bai, dt)) hist[id] = { best: 9, max: 10, tries: 1, at: i + 1 };
    }
    const can = GIAO_TRINH_A2.chang.flatMap((c) => c.chuDe).flatMap((c) => c.bai).filter((b) => !laTienIchChuDe(b) && (!b.doiTuong || b.doiTuong === dt)).map((b) => b.ma), sot = can.filter((m) => !qua.includes(m));
    ca(`A2 ${dt}: đi hết các chủ đề đã soạn không ngõ cụt${sot.length ? " (sót: " + sot.join(", ") + ")" : ""}`, can.length > 136 && !sot.length);
  }
  {
    /* 27/12, mở khi Chủ đề 3 trở đi còn là nháp: đọc không thôi thì không được tính xong; xuất bản rồi thì chặn lại như thường. */
    const di = (co, dt) => {
      const ex = ids.filter(co).map((id) => ({ id })), hist = {}, daDoc = new Set();
      const tinh = () => tienTrinhGiaoTrinh(GIAO_TRINH_A2, { exercises: ex, hist, daDoc, doiTuong: dt, batDauTu: "a2-cd1", kiemTraThi: {}, biKhoa: () => false, laVip: false });
      for (let i = 0; i < 200; i++) { const h = tinh().hienTai; if (!h) break; if (daDoc.has(h.bai.ma)) return null; daDoc.add(h.bai.ma); for (const id of idBaiTap(h.bai, dt)) hist[id] = { best: 9, max: 10, tries: 1, at: i + 1 }; }
      return tinh();
    };
    const tt = (r) => r && [...r.chang.flatMap((c) => c.chuDe.map((x) => x.tt)), r.chang[0].kiemTra.tt].join();
    ca("A2: chủ đề và bài kiểm tra còn là nháp thì « Đang soạn », không chặn, không tính xong vì chỉ đọc", ["TP", "JR"].every((dt) =>
      tt(di((id) => /^gta2(p0|cd[12])/.test(id), dt)) === ["xong", "xong", ...Array(7).fill("sapCo"), "sapCo"].join()
      && tt(di((id) => /^gta2(p0|cd[1-3])/.test(id), dt)) === ["xong", "xong", "xong", ...Array(6).fill("sapCo"), "sapCo"].join()));
  }
  ca("A2: cờ phát hành là boolean, màn Luyện thi đọc cờ", typeof MO_GIAO_TRINH_A2 === "boolean" && /A2: MO_GIAO_TRINH_A2/.test(fs.readFileSync("src/screens/practice/LuyenTheoCap.jsx", "utf8")));
  {
    /* 27/12: 91 bài A2 xuất bản xong là hiện ở tìm kiếm và thư viện dù giáo trình còn ẩn. */
    const { giaoTrinhChuaMo } = await import("../src/content/giaoTrinh/phatHanh.js");
    ca("A2: cờ còn tắt thì bài A2 bị coi là chưa mở, A1 và bài thường thì không", giaoTrinhChuaMo({ cap: "A2" }) === !MO_GIAO_TRINH_A2 && !giaoTrinhChuaMo({ cap: "A1" }) && !giaoTrinhChuaMo(undefined));
    ca("A2: kho bản nhẹ và ô tìm kiếm của học sinh lọc bài giáo trình chưa mở", /filter\(\(e\) => !giaoTrinhChuaMo\(e\.giaoTrinh\)\)/.test(boCT(fs.readFileSync("src/shared/exerciseStore.js", "utf8"))) && /filter\(\(e\) => !giaoTrinhChuaMo\(e\.gt\)\)/.test(boCT(fs.readFileSync("src/shared/timKiem.js", "utf8"))));
  }
  {
    /* Kiểm tra giữa chặng 1 (27/12), chặng 2, 3 (28/12): đủ Nghe, Đọc, Viết, Nói ở cả hai bản; bảng « Ôn lại » trỏ đúng tên bài học. */
    for (const n of [1, 2, 3]) {
    const kt = ds.find((x) => x.ma === `a2-c${n}-kiem-tra`), b1 = kt.khoi.filter((k) => k.traCuu)[0], ten = ds.map((x) => x.ten);
    ca(`A2: Kiểm tra giữa chặng ${n} có đủ bốn kỹ năng theo thứ tự Nghe, Đọc, Viết, Nói ở cả hai bản`, ["TP", "JR"].every((dt) => idBaiTap(kt, dt).join() === ["nghe", "doc", "viet", "noi"].map((k) => `gta2kt${n}${k}${dt.toLowerCase()}`).join()));
    ca(`A2: bài Nghe của kiểm tra chặng ${n} có file âm thanh và lời chép`, ["tp", "jr"].every((k) => sql.includes(`/nghe/kb-gta2kt${n}nghe${k}.mp3'`) && sql.includes(`insert into public.loi_nghe (exercise_id, loi) values ('gta2kt${n}nghe${k}'`)));
    const lac = (b1?.hang || []).flatMap((h) => h[2].split(" • ").map((x) => x.replace(/^(Chủ đề \d|Phần 0): /, ""))).filter((x) => { let s = x; for (const t of [...ten].sort((a, b) => b.length - a.length)) s = s.split(t).join(""); return s.replace(/[,\s]/g, "") !== ""; });
    ca(`A2: bảng « Ôn lại » chặng ${n} chỉ trỏ tên bài học có thật${lac.length ? " (lạc: " + lac.join(" | ") + ")" : ""}`, (b1?.hang.length || 0) > 0 && !lac.length);
    }
  }
  ca("A2: chưa soạn xong Chặng 1 thì chưa mở cho học sinh", !MO_GIAO_TRINH_A2 || (GIAO_TRINH_A2.chang[0].chuDe.every((c) => c.bai.length) && idBai(GIAO_TRINH_A2.chang[0].kiemTra).length > 0));
}

/* ── Giáo trình B1 (28/12, docs/khung-giao-trinh-B1.md): đang soạn. Chủ đề chưa soạn thì `bai: []`. ── */
{
  const { GIAO_TRINH_B1: G, moiBai: moiBaiB1, MO_GIAO_TRINH_B1 } = await import("../src/content/giaoTrinh/b1/index.js");
  const { demNenA1, nenOnA1 } = await import("../src/shared/tienTrinhGiaoTrinh.js");
  const { dichDe } = await import("../src/content/dichDe.js");
  const { CAP_B1 } = await import("../src/content/dichDeB1.js");
  const { giaoTrinhChuaMo } = await import("../src/content/giaoTrinh/phatHanh.js");
  const ds = moiBaiB1(), khoi = ds.flatMap((b) => b.khoi.map((k) => ({ b, k }))), chuDe = G.chang.flatMap((c) => c.chuDe), daSoan = chuDe.filter((c) => c.bai.length);
  ca("B1: mã bài đúng dạng, không trùng; nhóm, loại, đối tượng hợp lệ", new Set(ds.map((x) => x.ma)).size === ds.length && ds.every((x) => /^b1-[a-z0-9-]+$/.test(x.ma) && ["hoc", "luyenDe", "tongKet"].includes(x.nhom) && (!x.loai || ["kiemTra", "xepLop"].includes(x.loai)) && [null, undefined, "TP", "JR"].includes(x.doiTuong)));
  ca("B1: một bài xếp lớp, chín chủ đề theo thứ tự, chặng nào cũng có kiểm tra", G.phan0.bai.filter((x) => x.loai === "xepLop").length === 1 && chuDe.map((c) => c.ma).join() === [1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => `b1-cd${i}`).join() && G.chang.every((c) => c.kiemTra?.loai === "kiemTra"));
  ca("B1: chủ đề đã soạn có một bài kiểm tra, bài lập luận, tự đánh giá, phiếu tổng kết", daSoan.length > 0 && daSoan.every((c) => c.bai.filter((x) => x.loai === "kiemTra").length === 1 && ["lap-luan", "tu-danh-gia", "tong-ket"].every((s) => c.bai.some((x) => x.ma === `${c.ma}-${s}`))));
  ca("B1: bài nào đã soạn cũng có phần đọc", [...G.phan0.bai, ...daSoan.flatMap((c) => c.bai)].every((b) => b.loai === "xepLop" || b.khoi.length > 0));
  ca("B1: không « — », không chỗ dành cho người soạn", !/—|\[HÌNH|\[AUDIO|CẦN KIỂM TRA/.test(JSON.stringify(G)));
  ca("B1: khối đúng loại, không đè đối tượng của bài", khoi.every(({ b, k }) => LOAI_KHOI.includes(k.loai) && [undefined, "TP", "JR"].includes(k.doiTuong) && (!b.doiTuong || !k.doiTuong || b.doiTuong === k.doiTuong)));
  ca("B1: hội thoại có lượt lời, bảng đủ cột", khoi.every(({ k }) => (k.loai !== "hoiThoai" || k.luot.length > 0) && (k.loai !== "bang" || (k.hang.length > 0 && k.hang.every((h) => h.length === k.cot.length)))));
  ca("B1: bảng, tổng kết, hội thoại không lẫn thẻ HTML", khoi.every(({ k }) => !["bang", "tomTat", "hoiThoai", "tuDanhGia"].includes(k.loai) || !/<\/?[a-z]/i.test(JSON.stringify(k))));
  ca("B1: lọc theo bản thì hết nhãn [TP], [JR]", ["TP", "JR"].every((dt) => ds.every((b) => !/\[(TP|JR)\]/.test(JSON.stringify(locKhoiTheoBan(b.khoi.filter((k) => !k.doiTuong || k.doiTuong === dt), dt).khoi)))));
  const sql = fs.readdirSync("supabase/migrations").filter((f) => /_gt_b1_.*\.sql$/.test(f)).map((f) => fs.readFileSync(`supabase/migrations/${f}`, "utf8")).join("\n");
  const idBai = (x) => [...new Set([...idBaiTap(x, "TP"), ...idBaiTap(x, "JR")])], ids = ds.flatMap(idBai), vai = khoi.filter(({ k }) => k.loai === "dongVaiAI").map(({ k }) => k.id);
  const thieu = [...ids, ...vai].filter((id) => !sql.includes(`values ('${id}', 'assignment'`));
  ca(`B1: bài tập và thẻ đóng vai có thật trong migration${thieu.length ? " (thiếu: " + thieu.join(", ") + ")" : ""}`, ids.length > 0 && vai.length > 0 && !thieu.length);
  ca("B1: một bài tập không nằm ở hai bài học", new Set(ids).size === ids.length);
  ca("B1: bài xếp lớp có đúng 40 câu", (sql.match(/\('gtb1p0xlq\d\d', 'gtb1p0xl'/g) || []).length === 40);
  ca("B1: lời dẫn nào cũng có bản dịch", CAP_B1.length > 0 && CAP_B1.every(([fr]) => !!dichDe(`<p>${fr}</p>`)));
  ca("B1: xếp lớp vào đầu một chặng", [[0, "b1-cd1"], [18, "b1-cd1"], [19, "b1-cd4"], [27, "b1-cd4"], [28, "b1-cd7"], [34, "b1-cd7"], [35, "khoi"], [40, "khoi"]].every(([d, m]) => batDauTuDiem(d / 40, "B1") === m) && batDauTuDiem(null, "B1") === "b1-cd1");
  const tl = Array.from({ length: 40 }, (_, i) => ({ question_id: `gtb1p0xlq${String(i + 1).padStart(2, "0")}`, correct: i < 5 || i >= 12 }));
  ca("B1: thiếu nền A2 thì gợi ý ôn", demNenA1("gtb1p0xl", tl) === 5 && nenOnA1("B1", "b1-cd1", 6) && !nenOnA1("B1", "b1-cd1", 7) && !nenOnA1("B1", "b1-cd4", 3));
  for (const dt of ["TP", "JR"]) {
    const ex = ids.map((id) => ({ id })), hist = {}, daDoc = new Set(), qua = [];
    for (let i = 0; i < 300; i++) {
      const h = tienTrinhGiaoTrinh(G, { exercises: ex, hist, daDoc, doiTuong: dt, batDauTu: "b1-cd1", kiemTraThi: {}, biKhoa: () => false, laVip: false }).hienTai;
      if (!h || qua.includes(h.bai.ma)) break;
      qua.push(h.bai.ma); daDoc.add(h.bai.ma); for (const id of idBaiTap(h.bai, dt)) hist[id] = { best: 9, max: 10, tries: 1, at: i + 1 };
    }
    const can = daSoan.flatMap((c) => c.bai).filter((b) => !laTienIchChuDe(b) && (!b.doiTuong || b.doiTuong === dt)), sot = can.filter((b) => !qua.includes(b.ma)).map((b) => b.ma);
    ca(`B1 ${dt}: đi hết phần đã soạn không ngõ cụt${sot.length ? " (sót: " + sot.join(", ") + ")" : ""}`, can.length > 0 && !sot.length);
    ca(`B1 ${dt}: giao tiếp, đọc, luyện đề, kiểm tra đều có bài tập`, can.filter((b) => /-(giao-tiep|doc-hieu|de-[a-z0-9-]+|kiem-tra)$/.test(b.ma)).every((b) => idBaiTap(b, dt).length > 0));
  }
  ca("B1: cờ phát hành khớp mọi nơi đọc nó", typeof MO_GIAO_TRINH_B1 === "boolean" && giaoTrinhChuaMo({ cap: "B1" }) === !MO_GIAO_TRINH_B1 && /B1: MO_GIAO_TRINH_B1/.test(fs.readFileSync("src/screens/practice/LuyenTheoCap.jsx", "utf8")));
  ca("B1: chưa soạn xong Chặng 1 thì chưa mở cho học sinh", !MO_GIAO_TRINH_B1 || (G.chang[0].chuDe.every((c) => c.bai.length) && idBai(G.chang[0].kiemTra).length > 0));
}

/* Mục lục nhẹ của màn giao bài (28/12): tên không được lệch với giáo trình thật, bài nào cũng nhận ra mục, bộ lọc không tự rơi vào chỗ rỗng. */
{
  const M = await import("../src/content/giaoTrinh/mucLucGT.js");
  const A2 = await import("../src/content/giaoTrinh/a2/index.js");
  const B1 = await import("../src/content/giaoTrinh/b1/index.js");
  for (const [cap, G, ds] of [["A1", GIAO_TRINH_A1, tat], ["A2", A2.GIAO_TRINH_A2, A2.moiBai()], ["B1", B1.GIAO_TRINH_B1, B1.moiBai()]]) {
    const that = [["p0", G.phan0], ...G.chang.flatMap((c) => c.chuDe).map((c) => [c.ma.slice(3), c]), ["kb", { ten: M.CHU_DE_GT[cap].kb.ten, tenVi: G.khoiB.tenVi }]];
    const lech = that.filter(([m, x]) => M.CHU_DE_GT[cap][m]?.ten !== x.ten || M.CHU_DE_GT[cap][m]?.tenVi !== x.tenVi).map(([m]) => m);
    ca(`mục lục giao bài ${cap}: tên Phần 0, chín chủ đề, Khối B khớp giáo trình${lech.length ? " (lệch: " + lech.join(", ") + ")" : ""}`, that.length === 11 && !lech.length);
    ca(`mục lục giao bài ${cap}: đúng 12 mục theo thứ tự học`, Object.keys(M.CHU_DE_GT[cap]).join() === "p0,cd1,cd2,cd3,cd4,cd5,cd6,cd7,cd8,cd9,kt,kb" && M.dsMucLocGT(cap).length === 12 * (M.capCoGiaoTrinh().includes(cap) ? 1 : M.capCoGiaoTrinh().length));
    const cho = (b) => (G.phan0.bai.includes(b) ? "p0" : G.khoiB.bai.includes(b) ? "kb" : G.chang.some((c) => c.kiemTra === b) ? "kt" : G.chang.flatMap((c) => c.chuDe).find((c) => c.bai.includes(b))?.ma.slice(3));
    const sot = ds.filter((b) => !M.mucCuaMaBai(b.ma) || M.mucCuaMaBai(b.ma) !== cho(b)).map((b) => b.ma);
    ca(`mục lục giao bài ${cap}: mọi bài học về đúng mục${sot.length ? " (sai: " + sot.join(", ") + ")" : ""}`, ds.length > 0 && !sot.length);
  }
  ca("mục lục giao bài: trình độ đã mở khớp các cờ phát hành", M.capCoGiaoTrinh().join() === [MO_GIAO_TRINH_A1 && "A1", A2.MO_GIAO_TRINH_A2 && "A2", B1.MO_GIAO_TRINH_B1 && "B1"].filter(Boolean).join());
  ca("mục lục giao bài: mã lạ thì không đoán", [null, undefined, "", "b2-cd1-x", "a1-cd10-x", "a1-c4-kiem-tra"].every((x) => M.mucCuaMaBai(x) === null));
  ca("mục lục giao bài: nhãn bài và nhãn ô chọn", M.nhanBaiGT({ cap: "A2", maBai: "a2-cd2-tv-tuoi-tho", doiTuong: "TP" }) === "Giáo trình A2 · Chủ đề 2: Kỷ niệm · [TP]" && M.dsMucLocGT("").length === 12 * M.capCoGiaoTrinh().length && M.dsMucLocGT("")[0][1].startsWith("A1 · ") && M.dsMucLocGT("A1")[0][1] === "Phần 0: Làm quen kỳ thi");
  const loc = (...b) => b.reduce((l, [k, v]) => M.doiLoc(l, k, v), M.LOC_TRONG), tatGT = (l) => !l.gt && !l.muc && !l.dt && !M.hienThanhGT(l);
  const chon = [["gt"], ["muc", "A2:cd2"], ["dt", "TP"]];
  ca("lọc giao bài: DALF, TCF, trình độ chưa có giáo trình và Đề Full đều tắt lọc giáo trình", [["thi", "DALF"], ["thi", "TCF"], ["cap", "B2"], ["ky", "DE"]].every((b) => tatGT(loc(...chon, b))));
  ca("lọc giao bài: DELF và kỹ năng thì giữ chủ đề, đổi A2 sang A1 thì bỏ chủ đề A2", loc(...chon, ["thi", "DELF"], ["ky", "CO"]).muc === "A2:cd2" && loc(...chon, ["cap", "A2"]).muc === "A2:cd2" && loc(...chon, ["cap", "A1"]).muc === "" && loc(...chon, ["cap", "A1"]).gt);
  ca("lọc giao bài: bật Theo Giáo trình thì gỡ lọc đang chặn, bấm lại thì tắt", (() => { const l = loc(["thi", "TCF"], ["cap", "B2"], ["ky", "DE"], ["gt"]); return l.gt && !l.thi && !l.cap && !l.ky && tatGT(M.doiLoc(l, "gt")); })());
  ca("lọc giao bài: chọn A1 thì hiện thanh lọc nhưng chưa bó vào giáo trình", M.hienThanhGT(loc(["cap", "A1"])) && M.khopGT(null, loc(["cap", "A1"])));
  const g = (doiTuong) => ({ cap: "A2", muc: "cd2", doiTuong });
  ca("lọc giao bài: TP gồm bài dùng chung và bài TP, không có JR; bài thường không lọt", M.khopGT(g(null), loc(...chon)) && M.khopGT(g("TP"), loc(...chon)) && !M.khopGT(g("JR"), loc(...chon)) && !M.khopGT(null, loc(...chon)) && !M.khopGT({ ...g(null), cap: "A1" }, loc(...chon)));
}

/* Quản trị ở góc nhìn học viên mở được mọi bài (28/12); học viên và VIP vẫn theo thứ tự. */
{
  const { GIAO_TRINH_A2 } = await import("../src/content/giaoTrinh/a2/index.js");
  const { GIAO_TRINH_B1 } = await import("../src/content/giaoTrinh/b1/index.js");
  for (const G of [GIAO_TRINH_A1, GIAO_TRINH_A2, GIAO_TRINH_B1]) for (const doiTuong of ["TP", "JR"]) {
    const gom = (o) => (Array.isArray(o) ? o : Object.values(o ?? {})).flatMap((x) => (x && typeof x === "object" ? gom(x) : x));
    const dsBai = [...G.phan0.bai, ...G.chang.flatMap((c) => [...c.chuDe.flatMap((x) => x.bai), c.kiemTra]), ...(G.khoiB?.bai ?? []), ...(G.khoiC?.bai ?? [])].filter(Boolean);
    const exercises = [...new Set(dsBai.flatMap((b) => gom(b.baiTap)))].map((id) => ({ id }));
    const tt = (them) => { const r = tienTrinhGiaoTrinh(G, { exercises, hist: {}, daDoc: new Set(), doiTuong, ...them });
      return [...r.phan0.bai, ...r.chang.flatMap((c) => [...c.chuDe.flatMap((x) => x.bai), ...(c.kiemTra ? [c.kiemTra] : [])]), ...(r.khoiB?.bai ?? []), ...(r.khoiC?.bai ?? [])].map((o) => o.tt); };
    ca(`${G.cap} ${doiTuong}: quản trị không gặp bài khoá nào, học viên VIP vẫn theo thứ tự`, !tt({ moHet: true }).includes("khoa") && tt({ laVip: true }).includes("khoa"));
  }
  const d = (f) => boCT(fs.readFileSync(f, "utf8"));
  ca("mở hết đọc vai thật và chỉ dành cho quản trị", /laMoHet = \(phien\) => phien\?\.vaiThat === "admin"/.test(d("src/shared/moHet.js")));
  ca("kho nháp chỉ tải khi mở hết", /if \(!moHet\) return loadPracticeNhe\(tuyChon\)/.test(d("src/shared/khoQuanTri.js")) && !/docKhoQuanTri/.test(d("src/PracticeHub.jsx")));
}

/* ── Bốc thẻ ở bài Nói (31/12): bốc một như cũ; bốc hai chọn một thì đề kia ẩn, chưa chọn chỉ tính một câu. ── */
{
  const { rutThe, apBoc } = await import("../src/shared/bocThe.js");
  const BAI = [];   // gọi thẳng khuôn đề, không nạp gt_a2.mjs (máy sinh, tự thoát khi thiếu tham số)
  for (const f of ["kt1", "kt2", "kt3", "khoiBNoi"]) (await import(`./nhap/gtA2/${f}.mjs`)).default({ them: (b) => BAI.push(b), v: (prompt) => ({ prompt }) });
  const cau = [["a", "Partie 1. x"], ["b", "Partie 2. 1"], ["c", "Partie 2. 2"], ["d", "Partie 2. 3"], ["e", "Partie 3. y"]].map(([id, prompt]) => ({ id, prompt }));
  const mot = { bocThe: { tien: "Partie 2.", so: 1 }, questions: cau }, hai = { bocThe: { tien: "Partie 2.", so: 2, chon: 1 }, questions: cau };
  const ids = (x) => x.questions.map((q) => q.id).join("");
  ca("bốc một: còn đúng một đề phần 2, không hỏi chọn", Array.from({ length: 60 }, () => apBoc(mot, rutThe(mot))).every((x) => /^a[bcd]e$/.test(ids(x)) && !x.questions.some((q) => q.chonDe)));
  ca("bốc hai: hai đề khác nhau, chưa chọn thì gộp một câu", Array.from({ length: 60 }, () => rutThe(hai)).every((r) => new Set(r).size === 2 && (() => { const x = apBoc(hai, r); return x.questions.length === 3 && x.questions[1].chonDe.length === 2; })()));
  ca("chọn rồi: chỉ còn đề đã chọn, đề ngoài lượt bốc không lọt vào", ids(apBoc(hai, ["b", "d"], "d")) === "ade" && !apBoc(hai, ["b", "d"], "d").questions[1].chonDe && !!apBoc(hai, ["b", "d"], "c").questions[1].chonDe);
  ca("mọi đề đều có lúc được bốc", new Set(Array.from({ length: 200 }, () => rutThe(hai)).flat()).size === 3);
  ca("bài không bốc thẻ giữ nguyên", apBoc({ questions: cau }, rutThe({ questions: cau })).questions === cau);
  const boc = (id) => JSON.stringify(BAI.find((b) => b.id === id).bocThe);
  ca("A2: cả ba kiểm tra chặng và Bài đo Nói đều bốc hai chọn một, kho đủ ba đề", ["tp", "jr"].every((k) => [`gta2kt1noi${k}`, `gta2kt2noi${k}`, `gta2kt3noi${k}`, `gta2kbnoido${k}`].every((x) => boc(x) === '{"tien":"Partie 2.","so":2,"chon":1}' && BAI.find((b) => b.id === x).cau().filter((c) => c.prompt.startsWith("Partie 2.")).length === 3)));
}

/* ── A2 Chủ đề 1, « Nghe bài 4 » (31/12): bài nghe thật, trước khi nộp không chỗ nào ghi lời thoại. ── */
{
  const { toRows } = await import("../src/shared/exerciseMap.js");
  const g = (prompt, items, choix, dap) => ({ id: "x", type: "apparier", prompt, items: items.map((texte, i) => ({ id: "i" + i, texte })), choix: choix.map((texte, i) => ({ id: "k" + i, texte })), answers: Object.fromEntries(dap.map((k, i) => ["i" + i, "k" + k])) });
  const rong = () => ({}), BAI = [];
  (await import("./nhap/gtA2/cd1.mjs")).default({ them: (b) => BAI.push(b), q: rong, d: rong, v: rong, g });
  const ng = BAI.filter((b) => /^gta2cd1ng\d$/.test(b.id));
  ca("A2 CĐ1 Nghe bài 4: hai bài có âm thanh và lời chép", ng.length === 2 && ng.every((b) => b.audio.endsWith(`/nghe/kb-${b.id}.mp3`) && b.loiNghe.length === 8));
  ca("A2 CĐ1 Nghe bài 4: đề bài, câu hỏi, payload không lộ lời thoại; lời giải có đủ", ng.every((b) => {
    const { exRow, qRows } = toRows({ level: "A2", usageType: "assignment", targeted: true, assignedClasses: [], assignedExtra: [], skills: ["Écoute"], createdAt: 0, id: b.id, title: b.ten, consigne: b.consigne[0], readingText: "", questions: b.cau(), assignedTo: [] }, "assignment");
    const ho = JSON.stringify([exRow, qRows.map(({ prompt, payload }) => ({ prompt, payload }))]);
    return b.loiNghe.every(([, chu]) => !ho.includes(chu) && qRows[0].explanation.includes(chu)) && /^Lời thoại\n/.test(qRows[0].explanation);
  }));
}

/* ── Tô chữ cần nhớ ở bảng ngữ pháp (01/01/2027, khuôn En contexte; shared/toNguPhap.js) ── */
{
  const { toBang, toTrongCau } = await import("../src/shared/toNguPhap.js");
  const nho = (m) => (m || []).filter((x) => x[1] === "nho").map((x) => x[0]).join("|");
  const etre = { cot: ["être"], hang: ["je suis", "tu es", "il / elle / on est", "nous sommes", "vous êtes", "ils / elles sont"].map((x) => [x]) };
  const b = toBang(etre);
  ca("bảng chia: chủ ngữ và dạng chia là hai vai, tô trọn dạng bất quy tắc", b.chia && b.o["2:0"][0].join() === "il / elle / on ,chu" && nho(b.o["0:0"]) === "suis");
  ca("bảng chia: gốc chung thì chỉ tô đuôi", nho(toBang({ cot: ["", "aimer"], hang: [["je", "aimerais"], ["tu", "aimerais"], ["nous", "aimerions"], ["ils", "aimeraient"]] }).o["2:1"]) === "ions");
  ca("phần Ví dụ tô động từ, không tô chủ ngữ", nho(toTrongCau("Elle est de Lyon.", b.khoa)) === "est");
  const aller = toBang({ cot: ["Chủ ngữ", "aller"], hang: [["je", "vais"], ["tu", "vas"], ["il / elle / on", "va"], ["nous", "allons"]] });
  ca("chủ ngữ ở cột riêng cũng tô được phần Ví dụ", nho(toTrongCau("On va fêter.", aller.khoa)) === "va");
  const gt = toBang({ cot: ["Giới từ", "Nghĩa", "Ví dụ"], hang: [["près de", "gần", "C'est près de la gare."], ["loin de", "xa", "C'est loin de chez moi."]] });
  ca("giới từ: tô cả cột mẫu lẫn câu ví dụ, nhận dạng rút gọn du", nho(gt.o["0:0"]) === "près de" && nho(gt.o["0:2"]) === "près de" && nho(toTrongCau("Il est loin du parc.", gt.khoa)) === "loin du");
  const cacKhung = [GIAO_TRINH_A1, (await import("../src/content/giaoTrinh/a2/index.js")), (await import("../src/content/giaoTrinh/b1/index.js"))];
  const bang = []; const tim = (x, sau) => { if (!x || typeof x !== "object" || sau > 14) return; if (x.loai === "bang" && x.hang) bang.push(x); for (const v of Object.values(x)) tim(v, sau + 1); };
  cacKhung.forEach((k) => tim(k, 0));
  ca("tô không làm mất hay đổi một ký tự nào của mọi bảng", bang.length > 100 && bang.every((k) => Object.entries(toBang(k).o).every(([m, x]) => { const [i, j] = m.split(":"); return x.map((y) => y[0]).join("") === String(k.hang[i][j]).trim(); })));
}

/* ── Thẻ ghi nhớ theo chủ đề (01/01/2027, chín chủ đề A1) ── */
{
  const { THE_CD1 } = await import("../src/content/giaoTrinh/a1/the/theCd1.js");
  const { THE_RIENG } = await import("../src/content/giaoTrinh/a1/the/theRieng.js");
  const { theCuaChuDe, ghepLich, THE_MOI_MOI_LAN, tachO, capCot } = await import("../src/shared/theGiaoTrinh.js");
  const cdA1 = GIAO_TRINH_A1.chang.flatMap((c) => c.chuDe), baiA1 = cdA1.flatMap((c) => c.bai), cd1 = cdA1[0];
  const cua = (ma) => { const r = THE_RIENG[ma] ?? THE_CD1[ma] ?? []; return Array.isArray(r) ? r : Object.values(r).flat(); };
  /* So từng chữ: « les cheveux courts » ghép từ hai ô của bảng vẫn là từ đã học. */
  const chuCua = (x) => new Set((x.toLowerCase().replace(/(\p{L}+)\(e\)/gu, "$1 $1e").match(/\p{L}+/gu) ?? []));
  const maThe = [...Object.keys(THE_CD1), ...Object.keys(THE_RIENG)];
  const vo = maThe.flatMap((ma) => { const b = baiA1.find((x) => x.ma === ma); if (!b) return [`không có bài ${ma}`]; const co = chuCua(JSON.stringify(b.khoi));
    return cua(ma).filter(([tu]) => [...chuCua(tu)].some((c) => !co.has(c))).map(([tu]) => `${ma}: ${tu}`); });
  ca(`thẻ: từ nào cũng có trong bài học của nó: ${vo.join(", ")}`, !vo.length);
  const sot = baiA1.filter((b) => /-cd[2-9]-tv-/.test(b.ma)).flatMap((b) => b.khoi.filter((k) => k.loai === "bang").flatMap((k) => capCot(k.cot).flatMap(([a]) => k.hang.map((h) => (h[a] || "").replace(/\s*\[(TP|JR)\]/, ""))
    .filter((o) => o && !tachO(o) && !cua(b.ma).some(([tu]) => [...chuCua(tu.split(" / ")[0])].every((c) => chuCua(o).has(c)))).map((o) => `${b.ma}: ${o}`))));
  ca(`thẻ: hàng gộp nhiều từ nào cũng đã soạn tay: ${sot.join(", ")}`, !sot.length);
  for (const cd of cdA1) for (const dt of ["TP", "JR"]) {
    const bai = cd.bai.filter((b) => !b.doiTuong || b.doiTuong === dt), ds = theCuaChuDe(bai, dt);
    const rong = bai.filter((b) => /-tv-/.test(b.ma) && b.ma !== "a1-cd1-tv-chu-cai" && !theCuaChuDe([b], dt).length).map((b) => b.ma);
    ca(`thẻ ${cd.ma} ${dt}: bài từ vựng nào cũng ra thẻ ${rong}`, ds.length > 50 && !rong.length);
    ca(`thẻ ${cd.ma} ${dt}: đủ nghĩa, chữ sạch, vừa cột so_tu`, ds.every((t) => t.tu && t.nghia && t.tu.length <= 120 && t.nghia.length <= 300 && t.viDu.length <= 300 && !/[—<[]/.test(t.tu + t.nghia + t.viDu) && !laTiengViet(t.viDu.replace(/Tr[aầ]n|Hàng Bông|Huế|Hanoï|phở|Phú Quốc/gi, ""))));
    /* Trùng nghĩa thì câu trắc nghiệm hỏi từ tiếng Việt có hai đáp án đúng. */
    const n = ds.map((t) => t.nghia.toLowerCase()), lap = ds.filter((t, i) => n.indexOf(n[i]) !== i).map((t) => t.tu);
    ca(`thẻ ${cd.ma} ${dt}: không hai thẻ cùng nghĩa: ${lap.join(", ")}`, !lap.length);
  }
  ca("thẻ: chưa học bài từ vựng nào thì không có thẻ", !theCuaChuDe(cd1.bai.filter((b) => !/-tv-/.test(b.ma)), "TP").length);
  const ds = theCuaChuDe(cd1.bai.filter((b) => /tv-(chao-hoi|lich-su)$/.test(b.ma)), "TP");
  const g = ghepLich(ds, [{ id: "x", tu: "si", due_at: "2027-02-01", interval_days: 6, ease: 2.4, reps: 2, lapses: 1 }], "2027-01-01");
  ca("thẻ: mỗi lần chỉ thêm một ít thẻ mới, thẻ đã học giữ đúng lịch và không bị cắt", g.filter((t) => !t.id).length === THE_MOI_MOI_LAN && g.find((t) => t.matTruoc === "si")?.due_at === "2027-02-01");
  const so = fs.readFileSync("src/shared/soTu.js", "utf8");
  ca("thẻ: chỉ tạo dòng so_tu khi chấm hoặc ghi chú, không tạo lúc mở bộ", !/themTu/.test(so.match(/doc: async[\s\S]*?\n    \},/)?.[0] ?? "themTu"));
}

/* ── Bài Nói nhiều phần (01/01/2027): tách phần theo tiền tố trong đề. Đề mẫu chép từ kho thật (previewNoi.js). ── */
{
  const { tachPhanNoi, tachHuongDan, tuKhoaThe, loiGiamKhao, tachTaiLieuNoi, tinhHuongChung, boTien } = await import("../src/shared/phanNoi.js");
  const { BAI_NOI_PHAN_THU: P } = await import("../src/previewNoi.js");
  const { rutThe, apBoc } = await import("../src/shared/bocThe.js");
  const { dichDe } = await import("../src/content/dichDe.js");
  const hinh = (ex) => (tachPhanNoi(apBoc(ex, rutThe(ex)).questions) ?? []).map((p) => `${p.so}:${p.cau.length}`).join(" ");
  ca("nói nhiều phần: sau khi bốc thẻ, A1 chặng 3 là 8 + 6 + 6, chặng 1 là 8 + 6, A2 là 3 + 1 + 5", hinh(P["3"]) === "1:8 2:6 3:6" && hinh(P["2"]) === "1:8 2:6" && hinh(P.a2) === "1:3 2:1 3:5");
  ca("nói nhiều phần: tách rồi gộp lại đúng thứ tự gốc, không mất câu", Object.values(P).every((x) => tachPhanNoi(x.questions).flatMap((p) => p.cau).every((c, i) => c === x.questions[i])));
  ca("nói một phần, hoặc không có tiền tố: giữ giao diện cũ", tachPhanNoi(P["3"].questions.slice(8, 14)) === null && tachPhanNoi([{ prompt: "Parlez de vous." }, { prompt: "Phần 1. a" }, { prompt: "Phần 2. b" }]) === null);
  const hd = tachHuongDan(P["3"].consigne);
  ca("hướng dẫn: mỗi phần một đoạn, không lẫn sang phần khác, không còn « ở trên »", Object.keys(hd.phan).join("") === "123" && /^Trả lời/.test(hd.phan[1]) && !/thẻ/.test(hd.phan[1]) && !/Phần \d/.test(Object.values(hd.phan).join()) && !/ở trên/.test(hd.phan[3]));
  const kb = tachHuongDan("<p>Phần 1: trả lời. Phần 2: rút thẻ. Phần 3: đáp lại từng lời. Chuẩn bị phần 2 và 3 trong 10 phút trước khi ghi âm.</p>");
  ca("hướng dẫn: lời dặn chuẩn bị là của cả bài, không dính vào phần 3", kb.phan[3] === "Đáp lại từng lời." && /^Chuẩn bị phần 2 và 3/.test(kb.chung));
  ca("hướng dẫn A2: cả ba phần đều có bản dịch", Object.keys(tachHuongDan(dichDe(P.a2.consigne)).phan).length === 3);
  ca("thẻ: câu phần 2 A1 nào cũng lấy được chữ trên thẻ", ["3", "2"].every((k) => tachPhanNoi(P[k].questions)[1].cau.every((c) => tuKhoaThe(c.prompt))) && tuKhoaThe("Phần 2. Posez une question à l'examinateur avec la carte : « Vêtements ? »") === "Vêtements ?");
  ca("giám khảo: mọi câu phần 3 tách được lời nói, không mất chữ", ["3", "a2"].every((k) => tachPhanNoi(P[k].questions)[2].cau.every((c) => { const g = loiGiamKhao(c.prompt), moi = [g.truoc, g.loi, g.sau].join(""); return g.loi && moi.replace(/\s/g, "") === boTien(c.prompt).replace(/^L'examinateur\s*:/, "").replace(/[«»\s]/g, ""); })));
  ca("giám khảo: câu hỏi có từ trong « » mà không phải lời nói thì để nguyên", loiGiamKhao("Partie 2. Que veut dire « bonjour » ?") === null);
  const tl = tachTaiLieuNoi(P["3"].readingText);
  ca("tài liệu: thẻ thí sinh và bảng giá tách rời, giá ở cột phải, giờ không bị cắt nhầm", tl.tenThe === "Carte du candidat" && tl.dong.length === 4 && tl.dong.every(([a, b]) => a && b && !/ : /.test(b)) && tachTaiLieuNoi("<p>x</p>") === null);
  ca("A2: tình huống chung lấy từ câu đầu phần 3", /^Vous voulez proposer/.test(tinhHuongChung(tachPhanNoi(P.a2.questions)[2].cau)));
  const { goiYNoi } = await import("../src/content/noi/goiYNoi.js");
  ca("gợi ý: phần 1 là trả lời, phần 2 là khung đặt câu hỏi hợp thẻ, phần 3 mới là đáp lời", tachPhanNoi(P["3"].questions).every((p) => p.cau.every((c, i) => { const g = goiYNoi(P["3"], c, i); return g.dang === ["hoi", "datCau", "vai"][p.so - 1] && (p.so !== 2 || !g.cau[0].startsWith("Est-ce que … ?")); })));
  const md = fs.readFileSync("src/screens/practice/ManDoc.jsx", "utf8");
  ca("ManDoc: mọi câu vẫn nằm trong cây, chỉ ẩn, để bản ghi không mất khi đổi phần", /\{cau\.map\(\(x\) => <div key=\{x\.id\}[^>]*hidden=\{x\.id !== c\.id\}/.test(md));
}

/* ── Tự đánh giá, Phiếu tổng kết là công cụ, không phải bài học (01/01/2027) ── */
const GT_BA_CAP = (await Promise.all(["a1", "a2", "b1"].map((c) => import(`../src/content/giaoTrinh/${c}/index.js`)))).map((m) => Object.values(m).find((v) => v?.chang));
for (const G of GT_BA_CAP) {
  const cap = G.cap.toLowerCase(), hoc = (b) => !laTienIchChuDe(b), cd1 = G.chang[0].chuDe[0], cd2 = G.chang[0].chuDe[1];
  const bai = [...G.phan0.bai, ...cd1.bai].filter(hoc), ids = [...new Set([...G.phan0.bai, ...cd1.bai, ...cd2.bai].flatMap((b) => idBaiTap(b, "TP")))];
  const chayG = (ds) => tienTrinhGiaoTrinh(G, { exercises: ids.map((id) => ({ id })), doiTuong: "TP", batDauTu: `${cap}-cd1`, daDoc: new Set(ds.map((b) => b.ma)),
    hist: Object.fromEntries(ds.flatMap((b) => idBaiTap(b, "TP")).map((id) => [id, { best: 9, max: 10, tries: 1 }])) });
  const x = chayG(bai), [a, b2] = x.chang[0].chuDe;
  ca(`${G.cap}: hai công cụ không nằm trong danh sách bài, không đánh số, không thành bài đang tới lượt`, x.chang.flatMap((c) => c.chuDe).every((c) => c.bai.every((o) => hoc(o.bai))) && a.tuDanhGia?.bai.ma === `${cap}-cd1-tu-danh-gia` && a.tongKet?.bai.ma === `${cap}-cd1-tong-ket`);
  ca(`${G.cap}: qua bài kiểm tra cuối là xong chủ đề, thanh đầy, sang thẳng chủ đề sau`, a.tt === "xong" && a.tienDo === 1 && x.hienTai?.noi.chuDe === cd2.ma && baiKeSau(x, `${cap}-cd1-kiem-tra`)?.noi.chuDe === cd2.ma);
  const y = chayG(G.phan0.bai);
  ca(`${G.cap}: công cụ mở cùng chủ đề, khoá khi chủ đề còn khoá, vẫn tìm được theo mã`, a.tuDanhGia.tt === "mo" && y.chang[0].chuDe[0].tongKet.tt === "mo" && y.chang[0].chuDe[1].tt === "khoa" && y.chang[0].chuDe[1].tuDanhGia.tt === "khoa" && b2.tongKet.tt === "mo" && x.timBai(`${cap}-cd1-tong-ket`) === a.tongKet);
}
ca("công cụ của chủ đề chưa xuất bản thì « Đang soạn »", tienTrinhGiaoTrinh(GT_BA_CAP[1], { exercises: [{ id: "gta2p0xl" }], doiTuong: "TP", batDauTu: "a2-cd1" }).chang[0].chuDe[0].tongKet.tt === "sapCo");

/* Cổng quét mã của sách in (02/01/2027): mã đã in không sửa được, nên mọi mã phải mở đúng chỗ mãi mãi. */
{
  const S = await import("../src/shared/sachGiaoTrinh.js");
  const { veSauDangNhap } = await import("../src/shared/veSauDangNhap.js");
  const G = GIAO_TRINH_A1, cds = G.chang.flatMap((c) => c.chuDe);
  const xl = idBaiTap(G.phan0.bai.find((b) => b.loai === "xepLop"), "TP");
  const r = (mo, xepLop = true) => tienTrinhGiaoTrinh(G, { exercises: xl.map((id) => ({ id })), doiTuong: "TP", batDauTu: "a1-cd1", daDoc: new Set(),
    hist: xepLop ? Object.fromEntries(xl.map((id) => [id, { tries: 1, best: 5, max: 10 }])) : {}, moSach: new Set(mo) });
  const hong = [...cds.flatMap((cd) => [cd.ma, ...cd.bai.map((b) => b.ma)]), ...G.chang.map((c) => c.kiemTra.ma), ...G.phan0.bai.map((b) => b.ma)].filter((ma) => {
    const d = S.docMaSach(ma);
    if (!d || d.ma !== ma || d.cap !== "A1" || !d.ten) return true;
    if (d.viTri.trang === "chuDe") return !cds.some((cd) => cd.ma === d.viTri.ma);
    const o = r(d.mo ? [d.mo] : [], false).timBai(ma);
    return d.viTri.ma !== ma || (o && o.noi.phan !== "tienIch" && o.bai.loai !== "kiemTra" && !o.sapCo && !moDuoc(o));
  });
  ca("sách: mọi mã chủ đề, bài, kiểm tra của A1 đều đọc được và mở đúng chỗ, kể cả chưa xếp lớp" + (hong.length ? " (hỏng: " + hong.join(", ") + ")" : ""), cds.length === 9 && !hong.length);
  ca("sách: chữ hoa vẫn đọc được, mã lạ thì không", S.docMaSach("A1-CD5")?.ma === "a1-cd5" && ["", null, "a1", "a1-cd10", "a1-c4-kiem-tra", "a1-kb-doc-1", "c1-cd1", "a1-cd1/../x", "a1-cd1?x=1", "a1-c1-kiem-tra-x", "//xau.vn"].every((x) => S.docMaSach(x) === null));
  const tr = (x, ma) => x.chang.flatMap((c) => c.chuDe).find((c) => c.cd.ma === ma);
  const x0 = r([]), x5 = r(["a1-cd5"]), kt = r(["a1-c2-kiem-tra"]);
  ca("sách: chưa quét thì chủ đề 5 khoá; quét rồi chỉ chủ đề 5 mở, bài kiểm tra cuối chủ đề vẫn khoá", tr(x0, "a1-cd5").tt === "khoa" && tr(x5, "a1-cd5").bai.filter((o) => o.tt !== "sapCo").every((o) => (o.bai.loai === "kiemTra" ? o.tt !== "mo" : o.tt === "mo")) && tr(x5, "a1-cd4").tt === "khoa" && tr(x5, "a1-cd6").tt === "khoa");
  ca("sách: bài đang tới lượt giữ nguyên, không tính là xong", x0.hienTai && x5.hienTai?.bai.ma === x0.hienTai.bai.ma && kt.hienTai?.bai.ma === x0.hienTai.bai.ma && tr(x5, "a1-cd5").tienDo === 0 && x5.khoiB.tt === "khoa");
  ca("sách: kiểm tra giữa chặng chỉ mở khi quét đúng mã của nó", S.sachMoBai(new Set(["a1-c2-kiem-tra"]), G.chang[1].kiemTra, { chang: "a1-c2" }) && !S.sachMoBai(new Set(["a1-c2-kiem-tra"]), G.chang[0].kiemTra, { chang: "a1-c1" }) && !S.sachMoBai(new Set(["a1-cd4", "a1-cd5", "a1-cd6"]), G.chang[1].kiemTra, { chang: "a1-c2" }));
  ca("sách: đăng nhập xong về đúng mã, mã lạ hay địa chỉ ngoài bị bỏ", veSauDangNhap("?redirect=/s/a1-cd5-giao-tiep") === "/s/a1-cd5-giao-tiep" && veSauDangNhap("?dang-ky=1&redirect=/s/a1-cd5") === "/s/a1-cd5" && ["/s/", "/s/../admin", "/s//xau.vn", "/s/a1-cd1/x"].every((v) => veSauDangNhap("?redirect=" + encodeURIComponent(v)) === null));
  ca("sách: địa chỉ của bản in thử cũ vẫn vào được", S.duongSachCu("?exam=delf&level=A1&bai=a1-cd1-ngu-am") === "/s/a1-cd1-ngu-am" && S.duongSachCu("?exam=delf&level=A1") === S.duongGiaoTrinh("A1") && S.duongSachCu("?level=Z9") === S.duongGiaoTrinh("A1"));
  const app = boCT(fs.readFileSync("src/App.jsx", "utf8"));
  ca("sách: App.jsx giữ đường /s/:ma và /etudiant/luyen-thi, nhớ mã qua bước đăng nhập", /path="\/s\/:ma" element=\{<CongSach/.test(app) && /path="\/etudiant\/luyen-thi" element=\{<DuongSachCu/.test(app) && /veSachCho\(\)/.test(app));
  const ds = fs.readFileSync("docs/ma-qr-sach-A1.md", "utf8"), maIn = [...ds.matchAll(/fracile\.vn\/s\/([a-z0-9-]+)/g)].map((m) => m[1]);
  ca("sách: danh sách giao bên làm sách chỉ gồm mã có thật", maIn.length === 43 && maIn.every((ma) => S.docMaSach(ma) && (S.docMaSach(ma).viTri.trang !== "bai" || moiBai(G).some((b) => b.ma === ma))));
}

/* Phiên âm bảng chữ cái (02/01/2027): sách in và web cùng có. */
{
  const { laBangChuCai, PHIEN_AM_CHU } = await import("../src/shared/baiNho/chuCai.js");
  const bang = moiBai(GIAO_TRINH_A1).flatMap((b) => (b.khoi || []).filter(laBangChuCai).map((k) => [b.ma, k]));
  ca("chữ cái: hai bảng (Phần 0, Chủ đề 1) được nhận ra, đủ 26 chữ đều có phiên âm", bang.length === 2 && bang.every(([, k]) => { const c = k.hang.flatMap((h) => [h[0], h[2]]); return new Set(c).size === 26 && c.every((x) => /^\/.+\/$/.test(PHIEN_AM_CHU[x] || "")); }));
  const kn = boCT(fs.readFileSync("src/shared/KhoiNoiDung.jsx", "utf8")), gt = boCT(fs.readFileSync("src/screens/giaoTrinh/KhoiGiaoTrinh.jsx", "utf8"));
  ca("chữ cái: thẻ chữ hiện phiên âm, và ẩn đi khi đang « Che nghĩa »", /PHIEN_AM_CHU\[/.test(kn) && /t\.ipa && !che/.test(kn) && /laBangChuCai\(k\)\) return <KhoiGT/.test(gt));
}

/* Phiếu thông tin (02/01/2027): « nhãn : nội dung • … » dựng thành thẻ, danh sách ý thì giữ nguyên. */
{
  const { tachPhieu } = await import("../src/shared/phieu.js");
  const p = tachPhieu("Prénom: Sofia • Âge: 28 ans • Nationalité: italienne • Profession: architecte");
  ca("phiếu: bốn mục thành bốn dòng nhãn và nội dung, giờ « 8:30 » không bị cắt", p?.length === 4 && p[1][0] === "Âge" && p[1][1] === "28 ans" && tachPhieu("Nom : A • Ville : B • Heure : 8:30")[2][1] === "8:30");
  ca("phiếu: câu thường, danh sách ý, dưới ba mục thì để nguyên", [null, "", "Il est belge.", "Nom : A • Ville : B", "un café • un thé • un jus", "Nom : A • oui • Ville : B"].every((x) => tachPhieu(x) === null));
  ca("phiếu: đề bài và bài mẫu đều dựng bằng thẻ", ["src/screens/practice/DongCau.jsx", "src/PracticeHub.jsx"].every((f) => /tachPhieu\([\s\S]*<ThePhieu muc=/.test(boCT(fs.readFileSync(f, "utf8")))));
}

/* 02/01/2027: bài nghe đã có trên web, nội dung không được hứa « khi thu âm xong » hay in mã bản thu (CD2-CO-01). */
{
  const thu = "src/content/giaoTrinh/a1/";
  const sot = fs.readdirSync(thu).filter((f) => f.endsWith(".js") && /khi thu âm xong|khi có audio|CD\d-(?:CO|TEST)-\d/.test(boCT(fs.readFileSync(thu + f, "utf8"))));
  const trong = fs.readdirSync(thu).filter((f) => f.endsWith(".js") && /<h3>Bài nghe \d|phần: (?:<strong>)?Nghe/.test(boCT(fs.readFileSync(thu + f, "utf8"))));
  ca("bài học A1 không có tiêu đề « Bài nghe 1 » để trống, bài kiểm tra chủ đề không ghi phần Nghe (" + (trong.join(", ") || "sạch") + ")", trong.length === 0);
  ca("bài học A1 không còn câu hứa « khi thu âm xong » (" + (sot.join(", ") || "sạch") + ")", sot.length === 0);
}

/* 02/01/2027: mẹo « Chiến lược rút ra » là mẹo chung, bản nào cũng phải thấy (từng có ba bài chỉ hiện cho một bản). */
{
  const lech = GIAO_TRINH_A1.chang.flatMap((c) => c.chuDe).flatMap((d) => d.bai).filter((b) => {
    const k = (b.khoi || []).filter((x) => /^Chiến lược/.test(x.tieuDe || ""));
    return k.length > 0 && !["TP", "JR"].every((dt) => k.some((x) => !x.doiTuong || x.doiTuong === dt));
  }).map((b) => b.ma);
  ca("mẹo « Chiến lược rút ra » hiện cho cả Tout public lẫn Junior (" + (lech.join(", ") || "đủ") + ")", lech.length === 0);
}

console.log(`check:giaotrinh: ${dau} đạt, ${rot} rớt`);
process.exit(rot ? 1 : 0);
