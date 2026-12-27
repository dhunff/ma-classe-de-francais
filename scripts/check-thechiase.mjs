/* Thẻ chia sẻ thành tích (27/12): nội dung thẻ chạy thật bằng node; bộ vẽ và hộp thoại đọc mã nguồn.
   GOC=<thư mục> để thử phá trên bản sao. */
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const GOC = process.env.GOC || process.cwd(), doc = (f) => fs.readFileSync(path.join(GOC, f), "utf8").replace(/\r\n/g, "\n");
const ma = (f) => doc(f).replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, ""); // bỏ chú thích
let dat = 0, hong = 0;
const ca = (ten, ok, them = "") => { if (ok) dat++; else { hong++; console.log(`  ✗ ${ten}${them ? `: ${them}` : ""}`); } };
const T = await import(pathToFileURL(path.join(GOC, "src/shared/theChiaSe.js")).href);
const vi = (a) => a, fr = (_, b) => b, en = (_, __, c) => c;
const NG = { ten: "Nguyễn Ánh", username: "nguyenanh", avatar: "chien", khung: "FRAME_LAUREAT", danhHieu: "FRAME_LAUREAT", tong: 1240 };
const s = (code, score, points = 25) => ({ code, score, points });
const de = (...sections) => ({ variant: "delf_full", de: "DELF B2 · Đề 2", level: "B2", ngay: "2026-12-27T10:00:00", sections });
const nd = (t, n = NG, tr = vi) => T.noiDungThe(t, n, tr);
const CA = (co, ce, pe, po) => ({ variant: "tcf_exam", level: "TCF", sections: [s("CO", co, 699), s("CE", ce, 699), s("PE", pe, 20), s("PO", po, 20)].filter((x) => x.score !== undefined) });
const TP = (co, ms, ce) => ({ variant: "tcf_exam", level: "TCF_TP", sections: [s("CO", co, 699), s("MS", ms, 699), s("CE", ce, 699)] });

/* DELF */
let x = nd(de(s("CO", 21.5), s("CE", 19), s("PE", 17.5), s("PO", 18.5)));
ca("DELF đỗ: 76,5 / 100, đạt chuẩn", x.lon === "76,5" && x.duoi === "/ 100" && x.pill.tot && x.pill.chu === "Đạt chuẩn DELF B2", JSON.stringify([x.lon, x.duoi, x.pill]));
ca("DELF đỗ: gợi ý nền vàng, Léon mừng", x.goiY === "or" && x.leon === "yeah");
ca("bốn ô kỹ năng, thanh đúng tỉ lệ", x.ky.length === 4 && Math.abs(x.ky[0].tiLe - 0.86) < 1e-9 && x.ky[0].thang === 25);
ca("tiếng Anh dùng dấu chấm thập phân", nd(de(s("CO", 21.5), s("CE", 19), s("PE", 17.5), s("PO", 18.5)), NG, en).lon === "76.5");
x = nd(de(s("CO", 25), s("CE", 25), s("PE", 25), s("PO", 4.5)));
ca("một phần dưới 5/25 thì chưa đạt dù tổng cao", !x.pill.tot && x.goiY === null, x.pill.chu);
x = nd(de(s("CO", 10), s("CE", 10), s("PE", 10), s("PO", 19.5)));
ca("49,5 chưa đạt", !x.pill.tot && x.pill.chu === "Đang bứt phá tới mục tiêu");
ca("50 vừa đủ là đạt", nd(de(s("CO", 10), s("CE", 10), s("PE", 10), s("PO", 20))).pill.tot);
x = nd(de(s("CO", 15), s("CE", 15), s("PE", 15)));
ca("bỏ phần Nói: trên 75, ngưỡng 37,5", x.duoi === "/ 75" && x.pill.tot);
x = nd(de(s("CO", 20), s("CE", 20), s("PE", null), s("PO", null)));
ca("còn chờ chấm thì chưa kết luận", !x.pill.tot && x.pill.cho && x.ky[2].so === null && x.ky[2].chu === "Chờ chấm" && x.goiY === null, JSON.stringify(x.pill));
x = nd(de(s("CO", 20)));
ca("chỉ thi một phần thì không nói đạt chuẩn cả kỳ", x.pill.chu !== "Đạt chuẩn DELF B2", x.pill.chu);

/* TCF */
x = nd(CA(512, 487, 12, 13));
ca("TCF Canada: mức chung là mức thấp nhất, NCLC 7", x.lon === "NCLC 7" && x.duoi === null && x.pill.tot && x.goiY === "or", JSON.stringify([x.lon, x.pill]));
ca("TCF Canada không có tổng /699", !/699/.test([x.lon, x.duoi, x.phu].join(" ")));
ca("kỹ năng TCF: /699 và /20, EE, EO", x.ky.map((k) => k.thang).join() === "699,699,20,20" && x.ky[2].ten.includes("EE") && x.ky[3].ten.includes("EO"));
x = nd(CA(512, 487));
ca("TCF Canada mới thi hai kỹ năng: ghi rõ, không nói đủ bốn", !/bốn/.test(x.phu) && !/Đạt mốc/.test(x.pill.chu), x.phu);
x = nd(CA(312, 280));
ca("dưới NCLC 4 thì hiện điểm cao nhất, không hiện NCLC 0", x.lon === "312" && !/NCLC/.test(x.lon + x.pill.chu) && !x.pill.tot);
x = nd(TP(534, 498, 561));
ca("TCF Pháp: bậc chung và điểm trung bình /699", x.lon === "C1" && x.phu.includes("531 / 699") && x.goiY === "or", JSON.stringify([x.lon, x.phu]));
ca("TCF Pháp dưới B2 không gợi ý vàng", nd(TP(320, 320, 320)).goiY === null && !nd(TP(320, 320, 320)).pill.tot);

/* Một kỹ năng */
const mot = (o) => ({ variant: "single_skill", level: "B2", code: "PO", score: 19.5, points: 25, ...o });
x = nd(mot({ trich: "« [leon:yeah] <b>Rất tốt</b>&nbsp;bạn nhé »", chiSo: [{ ten: "Từ vựng", diem: 4, toiDa: 5 }, { ten: "Hỏng", diem: null, toiDa: 5 }, { ten: "Sai", diem: 3, toiDa: 0 }] }));
ca("một kỹ năng: nhãn và điểm", x.nhan === "Luyện chuyên sâu · Production orale B2" && x.lon === "19,5" && x.duoi === "/ 25", x.nhan);
ca("lời AI bỏ mã sticker, thẻ HTML, dấu ngoặc bọc", x.trich === "Rất tốt bạn nhé", x.trich);
ca("chỉ số con thiếu điểm hoặc thang 0 thì bỏ", x.chiSo.length === 1 && x.chiSo[0].tiLe === 0.8);
ca("đạt một kỹ năng DELF không tự gợi ý vàng", x.goiY === null);
x = nd(mot({ level: "TCF", score: 13, points: 20 }));
ca("Nói TCF: NCLC 8 kèm 13 / 20", x.lon === "NCLC 8" && x.phu === "13 / 20" && x.goiY === "or" && x.nhan.includes("Expression orale"), JSON.stringify([x.lon, x.phu, x.nhan]));
ca("0 điểm là 0, chưa chấm là không có số", nd(mot({ score: 0 })).lon === "0" && nd(mot({ score: null })).lon === null && nd(mot({ score: null })).pill.cho);
const dai = T.gonTrich("từ ".repeat(200));
ca("lời dài cắt ở ranh giới từ", dai.length <= 151 && dai.endsWith("từ…"), dai.slice(-8));

/* Cột mốc */
x = nd({ variant: "milestone", kieu: "chuoi", so: 14, tuan: [1, 1, 1, 1, 1, 1, 0] });
ca("chuỗi: số ngày, bảy ô T2 đến CN, tổng XP", x.so === 14 && x.lon.startsWith("14 ngày") && x.tuan.map((t) => t.ten).join() === "T2,T3,T4,T5,T6,T7,CN" && !x.tuan[6].co && x.xp === "1.240 XP tích luỹ", JSON.stringify(x));
ca("không có dữ liệu tuần thì không vẽ tuần giả", nd({ variant: "milestone", kieu: "chuoi", so: 3 }).tuan === null);
ca("không biết tổng XP thì không ghi số", nd({ variant: "milestone", kieu: "chuoi", so: 3 }, { ...NG, tong: null }).xp === null);
ca("khung mới", nd({ variant: "milestone", kieu: "khung", ma: "FRAME_MAITRE" }).lon === "Maître Francophone");
ca("cấp mới: chỉ tên cấp, có ghi là XP", (() => { const c = nd({ variant: "milestone", kieu: "cap", tong: 1240 }); return c.lon && !/^[ABC]\d/.test(c.lon) && /XP/.test(c.nhan); })());

/* Người và link */
ca("cấp XP ghi rõ là XP", /^Cấp XP: /.test(nd(de()).cap));
ca("link và quà theo username", x.link === "https://www.fracile.vn/r/nguyenanh" && x.linkGon === "fracile.vn/r/nguyenanh" && x.qua.includes("+3 ngày VIP"));
x = nd(de(s("CO", 20)), {});
ca("chưa có username: về trang chủ, không hứa VIP", x.link === "https://www.fracile.vn" && x.linkGon === "fracile.vn" && !/VIP/.test(x.qua + T.loiMoiKem(x, vi)) && x.ten === "Học viên FRACILE" && x.cap === null);
ca("username lạ không lọt vào link", nd(de(), { ...NG, username: "a/../b?x" }).link === "https://www.fracile.vn");
for (const [t, tr] of [["vi", vi], ["fr", fr], ["en", en]]) {
  const y = nd(de(s("CO", 20)), NG, tr), loi = T.loiMoiKem(y, tr);
  ca(`${t}: quà gắn với bài đầu tiên, không hứa nhận ngay`, /đầu tiên|premier|first|1er/.test(y.qua) && /đầu tiên|premier|first/.test(loi) && !/nhận ngay/.test(y.qua + loi) && loi.includes(y.link), y.qua);
}

/* Luật chủ dự án: không giám sát, không « trượt », không « — » */
const MOI = [de(s("CO", 3), s("CE", 4), s("PE", 2), s("PO", 1)), de(s("CO", 25), s("CE", 25), s("PE", 25), s("PO", 25)), CA(312, 280, 3, 2), CA(600, 600, 18, 18), TP(120, 120, 120), mot({ score: 2 }), mot({}), { variant: "milestone", kieu: "chuoi", so: 9 }];
const CAM = /li[êe]m ch[íi]nh|gi[áa]m s[áa]t|r[ờo]i tab|fullscreen|to[àa]n m[àa]n h[ìi]nh|surveill|int[ée]grit|proctor|cheat/i;
for (const [t, tr] of [["vi", vi], ["fr", fr], ["en", en]]) {
  const chu = MOI.map((m) => JSON.stringify(nd({ ...m, giamSat: { roiTab: 3 }, liemChinh: true, proctoring: { status: "CLEAN" } }, NG, tr))).join("\n");
  ca(`${t}: không chữ nào về giám sát, kể cả khi dữ liệu có`, !CAM.test(chu) && !/roiTab|CLEAN/.test(chu), chu.match(CAM)?.[0]);
  ca(`${t}: chưa đạt thì khích lệ, không ghi trượt`, !/trượt|échou|échec|fail|không đạt|chưa đạt/i.test(chu), chu.match(/trượt|échou|échec|fail|không đạt|chưa đạt/i)?.[0]);
  ca(`${t}: không gạch dài`, !chu.includes("—"));
}
const TEP = ["src/shared/theChiaSe.js", "src/shared/veTheChiaSe.js", "src/shared/ShareCardModal.jsx"];
for (const f of TEP) { const m = ma(f); ca(`${f}: không nhắc giám sát`, !CAM.test(m), m.match(CAM)?.[0]); ca(`${f}: không gạch dài trong chữ`, !m.includes("—")); }

/* Bộ vẽ và hộp thoại */
const ve = ma("src/shared/veTheChiaSe.js"), hop = ma("src/shared/ShareCardModal.jsx");
ca("đúng hai cỡ ảnh", T.TI_LE.story.join() === "1080,1920" && T.TI_LE.post.join() === "1080,1350");
ca("nạp phông theo đúng chữ sẽ in, trước lượt vẽ thật", ve.indexOf("document.fonts.load(") > 0 && ve.indexOf("document.fonts.load(") < ve.indexOf("taoBut(g, null)"));
ca("ảnh máy khác nạp kèm CORS", /crossOrigin = "anonymous"/.test(ve) && /taiAnh\(khoa, true\)/.test(ve));
ca("mọi chữ đi qua bút, trừ viền số trên lửa", (ve.match(/\.fillText\(/g) ?? []).length === 1);
ca("mã QR đủ viền trắng 4 ô", /w \/ \(n \+ 8\)/.test(ve));
ca("bốn khung đều có hình", ["BERET", "LAUREAT", "MAITRE", "LEGENDE"].every((k) => new RegExp(`FRAME_${k}: \\[`).test(ve)));
for (const l of ["phap", "yeah", "hoc"]) ca(`ảnh Léon ${l} có thật`, fs.existsSync(path.join(GOC, `public/leon/${l}.webp`)) || !!process.env.GOC);
ca("tải về gấp đôi điểm ảnh", /tyLe: 2/.test(hop));
ca("chia sẻ: không chờ vẽ lại giữa cú chạm", /const chiaSe = async \(\) => \{\s*setBao\(null\);\s*try \{ await navigator\.share\(/.test(hop));
ca("nút chia sẻ chỉ hiện khi máy gửi được tệp", /canShare\?\.\(\{ files:/.test(hop) && /\{coChiaSe && <button/.test(hop));
ca("nền vàng chỉ gợi ý, mặc định Royal", /useState\("royal"\)/.test(hop) && /nd\?\.goiY === k/.test(hop));
ca("hộp không gửi gì lên máy chủ", !/supabase|fetch\(|\.rpc\(/.test(hop + ve));

/* Từ kết quả sang thẻ, và chỗ gắn (Prompt 3/3) */
const lt = (level, sections, o = {}) => T.theTuLuotThi({ title: "Đề 2", level, at: "2026-12-27T10:00:00", sections, ...o });
x = lt("B2", [s("CO", 18), s("CE", 4.5), s("PE", 16), s("PO", null)]);
ca("đủ phần DELF: thẻ cả đề, điểm nguyên vẹn, phần chờ chấm giữ là null", x.variant === "delf_full" && x.sections.map((k) => k.score).join() === "18,4.5,16," && x.sections[3].score === null && x.de === "Đề 2");
x = lt("TCF", [s("CO", 470, 699), s("PE", 11, 25)]);
ca("TCF: thẻ TCF, thang 699 và 20", x.variant === "tcf_exam" && x.sections.map((k) => k.points).join() === "699,20");
ca("một phần: thẻ một kỹ năng, bỏ mã « — » và phần không chấm", (() => { const k = lt("B1", [s("CE", 9), s("—", 3), s("PO", null, 0)]); return k.variant === "single_skill" && k.code === "CE" && k.score === 9; })());
ca("0 điểm, chưa chấm, không trình độ hoặc không lưu được thì không có nút", [lt("B1", [s("CO", 0), s("CE", 0)]), lt("B1", [s("PE", null)]), lt(null, [s("CO", 20)]), lt("B1", [{ ...s("CO", 20), luuDuoc: false }, s("CE", 20)]), lt("B1", undefined)].every((k) => k === null));
ca("dữ liệu giám sát của lượt thi không đi theo thẻ", !/roi_tab|liem|cheDo|blur/i.test(JSON.stringify(lt("B2", [{ ...s("CO", 20), blur: 3 }, s("CE", 20)], { roi_tab: 2, liemChinh: true, cheDo: "cuc_cang" }))));
const ph = (o) => T.theTuPhieu({ code: "PE", level: "B2", diem: 18, thang: 25, loi: "Bài rõ ý.", ...o });
ca("phiếu chấm: điểm và lời AI", ph().score === 18 && ph().trich === "Bài rõ ý." && ph({ diem: 0 }) === null && ph({ diem: null }) === null);
ca("bài dưới nửa thang thì không trích lời AI lên thẻ", ph({ diem: 9 }).trich === undefined);
const kq = ma("src/screens/student/ExamResults.jsx"), exam = ma("src/screens/exam/ExamMode.jsx"), nut = ma("src/shared/NutKhoe.jsx");
ca("trang kết quả: hàng thu gọn, hai băng điểm, màn chữa đề đều dùng thẻ của đúng lượt đó", /const khoe = theTuLuotThi\(s\);/.test(kq) && (kq.match(/<NutKhoe[^>]*the=\{khoe\}/g) ?? []).length === 3 && /<XemLaiBaiThi[\s\S]{0,300}khoe=\{khoe\}/.test(kq));
ca("vừa thi xong: cả DELF lẫn TCF có nút, TCF gom điểm AI về sau", (exam.match(/theTuLuotThi\(\{ title: de, level/g) ?? []).length === 2 && /s\.score \?\? diemAi\[s\.code\]/.test(exam) && (exam.match(/ de=\{paper/g) ?? []).length === 2);
ca("phiếu AI Viết ở Luyện tập có nút", /theTuPhieu\(/.test(ma("src/screens/practice/LoiVietAI.jsx")) && /theTuPhieu\(/.test(ma("src/screens/exam/NhanXetTCF.jsx")) && /luyenTap khoe=/.test(ma("src/PracticeHub.jsx")));
ca("phiếu buổi đối đáp với Giám khảo AI có nút, lấy điểm và thang của chính phiên", /diem: kq\.tong\?\.tong, thang: kq\.tong\?\.toiDa/.test(ma("src/screens/practice/DoiDapGiamKhao.jsx")) && /<NutKhoe[^>]*the=\{the\}/.test(ma("src/screens/practice/DoiDapGiamKhao.jsx")));
ca("chuỗi ngày và Tiệm Quà mở cùng một thẻ, khung chưa mở thì không khoe", /<NutKhoe[^>]*kieu: "chuoi", so, tuan/.test(ma("src/screens/dashboard/MungChuoi.jsx")) && /coKhung\(mau\) && [^\n]*<NutKhoe[^\n]*kieu: "khung", ma: mau/.test(ma("src/screens/student/TiemQua.jsx")));
ca("nút khoe: không có thẻ thì không hiện, chốt thẻ lúc bấm, nạp hỏng thì báo", /if \(!the\) return null/.test(nut) && /setMo\(the\)/.test(nut) && /catch \{ setHong\(true\)/.test(nut));
ca("hộp thẻ nằm trên màn mừng chuỗi và không để cú bấm lọt xuống", Number(hop.match(/fixed inset-0 z-\[(\d+)\]/)?.[1]) > 400 && /onClick=\{\(e\) => e\.stopPropagation\(\)\}/.test(hop));

console.log(`\ncheck:thechiase: ${dat} đạt, ${hong} hỏng`);
process.exit(hong ? 1 : 0);
