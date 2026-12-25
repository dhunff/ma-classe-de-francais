/* check:phongnoi (25/12): phòng thi Nói đúng quy chế từng kỳ thi.
 * Chạy thật máy trạng thái (mayThiNoi.js) trên đề mẫu, rồi canh các mối nối giữa màn thi, giám khảo AI và máy chấm. */
import { readFileSync } from "node:fs";
import { lapKeHoach, moMay, tiep, rutDe, chonDe, phanDaMo, deDaBoc, gianGio, conGiay } from "../src/screens/exam/mayThiNoi.js";
import { deCuaPhan, khoaPhienThi, tachPhienThi, tomPhienThi, vanPhienThi, chuanBiNgoaiGio } from "../supabase/functions/_shared/phanThiNoi.js";
import { loiNhacGiamKhao } from "../supabase/functions/_shared/giamKhao.js";
import { THOI_GIAN_THI } from "../src/screens/exam/examPaper.js";

let dat = 0, rot = 0;
const ca = (ten, ok, ct = "") => { if (ok) dat++; else { rot++; console.log(`✗ ${ten}${ct ? ` : ${ct}` : ""}`); } };
const ph = (ten, soRut, n = 4) => ({ ten, soRut, cachLam: "", sujets: Array.from({ length: n }, (_, i) => ({ ma: String(i + 1), html: `<p>${ten} sujet ${i + 1}</p>` })) });
const the = { ten: "2.", soRut: 1, sujets: ["a • b • c • d • e • f", "g • h • i • j • k • a"].map((x, i) => ({ ma: "AB"[i], html: `<p>${x}</p>` })) };
const DE = {
  A1: { chuanBi: 10, phan: [the, { ...ph("3.", 1), sujets: [{ ma: "1", html: "<p>Boulangerie</p>", bangGia: [{ ten: "Une baguette", gia: "1,20 €" }] }] }] },
  A2: { chuanBi: 10, phan: [ph("2.", 2), ph("3.", 2)] }, B1: { chuanBi: 10, phan: [ph("2.", 2), ph("3.", 2)] },
  B2: { chuanBi: 30, phan: [ph("U", 2)] }, C1: { chuanBi: 60, phan: [ph("U", 2)] },
  TCF: { chuanBi: 2, phan: [ph("T2", 1), ph("T3", 1)] }, TCF_TP: { chuanBi: 2, phan: [ph("T2", 1), ph("T3", 1)] },
};
/* Đi hết các chặng: « loại phần:giây[phần được xem đề] ». */
const di = (cap) => {
  const kh = lapKeHoach(cap, DE[cap]); let s = moMay(kh, DE[cap], { now: 0 }); const o = [];
  for (;;) { const c = kh.chang[s.i]; o.push(`${c.loai}${c.phan.join("+")}:${c.giay ?? ""}[${phanDaMo(s, kh)}]`); if (c.loai === "xong") return { kh, s, o }; s = tiep(s, kh, DE[cap], 0); }
};
const MONG = {
  A1: "boc2+3:30[] chuanBi2+3:600[2,3] noi1:90[1,2,3] noi2:150[1,2,3] noi3:180[1,2,3] xong:[1,2,3]",
  A2: "boc2+3:30[] chuanBi2+3:600[2,3] noi1:90[1,2,3] noi2:150[1,2,3] noi3:240[1,2,3] xong:[1,2,3]",
  B1: "boc3:30[] chuanBi3:600[3] noi1:180[1,3] docNhanh2:30[1,2,3] noi2:240[1,2,3] noi3:420[1,2,3] xong:[1,2,3]",
  B2: "boc1:30[] chuanBi1:1800[1] noi1:1200[1] xong:[1]",
  C1: "boc1:30[] chuanBi1:3600[1] noi1:1800[1] xong:[1]",
  TCF: "noi1:120[1] sanSang2:120[1,2] noi2:210[1,2] noi3:270[1,2,3] xong:[1,2,3]",
};
MONG.TCF_TP = MONG.TCF;
for (const [cap, m] of Object.entries(MONG)) { const { o } = di(cap); ca(`${cap} đúng thứ tự, thời lượng và lúc mở đề`, o.join(" ") === m, o.join(" ")); }

{ // A1: 6 thẻ, không rút lại, đề gửi đi
  const { kh, s } = di("A1");
  ca("A1 bốc đúng 6 thẻ khác nhau", new Set(s.the).size === 6 && s.the.length === 6);
  ca("không cho bốc lại", rutDe(s, kh, DE.A1, 2) === s && rutDe(s, kh, DE.A1, 3) === s);
  const d = deDaBoc(s, DE.A1, kh);
  ca("A1 gửi 6 thẻ và tình huống lên máy chủ", d.length === 2 && d[0].html.split("•").length === 6 && d[1].ma === "1");
}
{ // B1: phần 2 chưa được rút trong lúc chuẩn bị
  const kh = lapKeHoach("B1", DE.B1); let s = tiep(moMay(kh, DE.B1, { now: 0 }), kh, DE.B1, 0);
  ca("B1 lúc chuẩn bị chưa rút thẻ phần 2", s.rut[0] === undefined && s.rut[1]?.length === 2);
  ca("chỉ chọn được đề đã rút", chonDe(s, kh, 3, "khong-co") === s);
  ca("chờ máy chủ thì giờ đứng lại", conGiay(gianGio(s, 5000), 0) === conGiay(s, 0) + 5);
}
ca("đề giáo viên soạn khác khuôn vẫn thi được", lapKeHoach("B1", { chuanBi: 5, phan: [ph("X", 1)] }).chang.map((c) => c.loai).join() === "boc,chuanBi,noi,xong");
ca("TCF không cộng 2 phút vào giờ thi", !chuanBiNgoaiGio("TCF") && !chuanBiNgoaiGio("TCF_TP") && chuanBiNgoaiGio("B2") && THOI_GIAN_THI.TCF.speakingPrepMinutes === 0 && THOI_GIAN_THI.TCF_TP.speakingPrepMinutes === 0);

// Giám khảo AI: đề lấy ở máy chủ, mã lạ bị từ chối
const goi = (cap, so, x) => deCuaPhan({ cap, bocTham: DE[cap], consigne: "", tieuDe: "PO", so, ...x });
ca("mã đề lạ bị từ chối", goi("B2", 1, { ma: "99" }) === null && goi("B2", 1, {}) === null);
ca("thẻ A1 bịa hoặc thiếu bị từ chối", goi("A1", 2, { the: ["a", "b", "c", "d", "e", "ZZ"] }) === null && goi("A1", 2, { the: ["a", "b"] }) === null && !!goi("A1", 2, { the: ["a", "b", "c", "d", "e", "g"] }));
ca("giám khảo A1 biết bảng giá", /baguette 1,20 €/.test(goi("A1", 3, { ma: "1" }).de.tinhHuong));
const nhac = JSON.stringify(loiNhacGiamKhao({ cap: "TCF", kieu: "nhap_vai", de: goi("TCF", 2, { ma: "1" }).de, luot: [] }));
ca("luật của phần thi vào được lời nhắc giám khảo", /TÂCHE 2/.test(nhac), nhac.slice(0, 200));
const U = "0a1b2c3d-0000-4000-8000-000000000000";
ca("khoá phiên thi đọc lại được", tachPhienThi(khoaPhienThi(U, 2))?.so === 2 && tachPhienThi("gtdv-1") === null);
const r = (so, tt = "xong", chu = "Bonjour") => ({ exercise_id: khoaPhienThi(U, so), trang_thai: tt, luot: [{ ai: "gk", chu: "Q" }, { ai: "hs", chu }] });
ca("đủ phiên thì khỏi nghe bản ghi", tomPhienThi("B1", [r(1), r(2), r(3)]).du);
ca("thiếu phần hoặc phiên dở thì phải nghe bản ghi", !tomPhienThi("B1", [r(1), r(2)]).du && !tomPhienThi("B1", [r(1), r(2), r(3, "dang")]).du && !tomPhienThi("B1", []).du);
ca("hội thoại xếp đúng thứ tự phần", /Partie 2[\s\S]*Partie 3/.test(vanPhienThi("B1", [r(3), r(2)])));

// Mối nối trong mã
const doc = (p) => readFileSync(p, "utf8");
const man = doc("src/screens/exam/OralExamStageController.jsx"), de = doc("src/screens/exam/ExamMode.jsx"), gk = doc("supabase/functions/giam-khao/index.ts");
ca("giấy nháp và vết bút giữ qua các chặng", /sessionStorage\.getItem\(khoaNhap/.test(man) && /\bben nhom html=\{de\.html\}/.test(man) && /nhapBenTrai && \(/.test(man));
ca("nộp bài chờ bản ghi", /await nopNoiRef\.current\(\)/.test(de));
ca("nộp xong thì dọn nháp và đề", /xoaPhongNoi\(khoa\)/.test(de));
ca("lượt thi phải của người gọi, chưa nộp", /from\("attempts"\)[^;]*eq\("user_id", userId\)/.test(gk) && /!d\?\.mo/.test(gk));
ca("phòng thi không nhận lời gõ", /typeof than\?\.chu === "string" && !thi/.test(gk));
ca("phiên thi không trừ vào lượt luyện tập", /not\("exercise_id", "like", TIEN_TO_THI/.test(gk));
for (const f of ["cham-po", "cham-tcf"]) ca(`${f} chấm trên hội thoại phòng thi`, /tomPhienThi\(/.test(doc(`supabase/functions/${f}/index.ts`)) && /vanPhienThi\(/.test(doc(`supabase/functions/${f}/index.ts`)));

console.log(`check:phongnoi: ${dat} đạt, ${rot} rớt`);
process.exit(rot ? 1 : 0);
