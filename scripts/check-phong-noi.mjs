/* check:phongnoi (25/12): phòng thi Nói đúng quy chế từng kỳ thi.
 * Chạy thật máy trạng thái (mayThiNoi.js) trên đề mẫu, rồi canh các mối nối giữa màn thi, giám khảo AI và máy chấm. */
import { readFileSync, readdirSync } from "node:fs";
import { lapKeHoach, moMay, tiep, rutDe, chonDe, phanDaMo, deDaBoc, gianGio, conGiay } from "../src/screens/exam/mayThiNoi.js";
import { QUY_CHE, xinNhacLai, luotTinh, deCuaPhan, khoaPhienThi, tachPhienThi, tomPhienThi, vanPhienThi, chuanBiNgoaiGio, xungHo, cauKet, duPhongCua, dungDuPhong, catTruocDuPhong, tenTepLuot, tepLuotHopLe, kichBan } from "../supabase/functions/_shared/phanThiNoi.js";
import { loiNhacGiamKhao, loiPhongThi, boKhen } from "../supabase/functions/_shared/giamKhao.js";
import { locTuNhien } from "../supabase/functions/_shared/loiViet.js";
import { loiNhacTcf } from "../supabase/functions/_shared/chamTcf.js";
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

// Bàn giám khảo (25/12): ai nói trước, độc thoại rồi tranh biện, xin nhắc lại
const cua = (f) => Object.entries(QUY_CHE).map(([c, q]) => `${c}:${q.phan.filter(f).map((p) => p.so)}`).join(" ");
ca("đúng phần thí sinh mở lời", cua((p) => p.moLoi) === "A1:2,3 A2:3 B1:2 B2: C1: TCF:2 TCF_TP:2", cua((p) => p.moLoi));
ca("đúng phần có độc thoại", cua((p) => p.docThoai) === "A1: A2:2 B1:3 B2:1 C1:1 TCF:3 TCF_TP:3", cua((p) => p.docThoai));
const moiPhan = Object.values(QUY_CHE).flatMap((q) => q.phan);
ca("khoảng khuyến nghị nằm trong trần độc thoại", moiPhan.filter((p) => p.docThoai).every((p) => p.nen?.[0] < p.nen?.[1] && p.nen[1] <= p.docThoai && p.docThoai < p.giay));
ca("đúng số lượt theo quy định", cua((p) => p.kieu) === "A1:1,2,3 A2:1,2,3 B1:1,2,3 B2:1 C1:1 TCF:1,2,3 TCF_TP:1,2,3" && moiPhan.filter((p) => p.kieu === "tranh_luan").every((p) => [4, 5].includes(p.luot - 1)) && moiPhan.filter((p) => p.kieu === "nhap_vai").every((p) => p.luot >= 6 && p.luot <= 8) && ["A1", "A2", "B1", "TCF"].every((c) => [5, 6].includes(QUY_CHE[c].phan[0].luot)) && QUY_CHE.A1.phan[1].luot === 6);
ca("lời nhắc không bảo giám khảo mở lời khi thí sinh nói trước", moiPhan.filter((p) => p.moLoi).every((p) => /candidat qui (entre et )?parle en premier/.test(p.luat.join(" ")) && !/Tu ouvres|Ouverture/.test(p.luat.join(" "))));
ca("tranh biện dựa trên bài độc thoại", moiPhan.filter((p) => p.kieu === "tranh_luan").every((p) => /PREMIÈRE intervention du candidat est son exposé/.test(p.luat.join(" "))));
{ const n = loiNhacGiamKhao({ cap: "B2", kieu: "tranh_luan", de: goi("B2", 1, { ma: "1" }).de, luot: [{ ai: "gk", chu: "Allez-y." }, { ai: "hs", chu: "mot ".repeat(2500) + "FINEXPOSE" }] });
  ca("bài độc thoại dài tới được giám khảo nguyên vẹn", n.nguoiDung.includes("FINEXPOSE")); }
ca("nhận ra câu xin nhắc lại", ["Pardon, pouvez-vous répéter ?", "Vous pouvez répétez s'il vous plaît", "Je n'ai pas bien compris.", "Excusez-moi, je ne comprends pas la question."].every(xinNhacLai));
ca("câu trả lời thường không bị coi là xin nhắc lại", !["Oui, j'aime le sport.", "Mon ami n'est pas venu et j'ai mangé seul.", "À mon avis, il faut répéter les mêmes gestes chaque jour pour apprendre un métier, parce que l'expérience compte beaucoup plus que la théorie."].some(xinNhacLai));
ca("xin nhắc lại không tính là một lượt", luotTinh([{ ai: "gk" }, { ai: "hs" }, { ai: "hs", nhac: true }]) === 1);

// Mối nối trong mã
const doc = (p) => readFileSync(p, "utf8");
const man = doc("src/screens/exam/OralExamStageController.jsx"), de = doc("src/screens/exam/ExamMode.jsx"), gk = doc("supabase/functions/giam-khao/index.ts");
ca("giấy nháp và vết bút giữ qua các chặng", /sessionStorage\.getItem\(khoaNhap/.test(man) && /\bben nhom html=\{de\.html\}/.test(man) && /nhapBenTrai && \(/.test(man));
const ban = doc("src/screens/exam/BanGiamKhao.jsx");
ca("phòng giám sát không hiện chữ, không nghe lại, không huỷ lượt", /\(\(\(!l\.audio \|\| tieng\.hong\) && !coGiongPhap\(\)\) \|\| \(!giamSat && hienChu\)\)/.test(ban) && /const nhatKy = !giamSat && hienChu/.test(ban) && /\{!giamSat && loiGk && /.test(ban) && /if \(giamSat \|\| phaA/.test(ban) && /giamSat=\{cheDo === "cuc_cang"\}/.test(de));
ca("độc thoại không kết thúc vì chạm phím hay thả tay", /if \(!phaA\) gui\(\); return;/.test(ban) && /giu && !phaA/.test(ban) && /!phim\.current\.phaA/.test(ban));
ca("giám khảo chỉ đáp khi thí sinh gửi hoặc chạm trần", (ban.match(/\bgui\(\)/g) ?? []).length === 5 && !/silence|VAD|im lặng/i.test(ban.replace(/\/\*[\s\S]*?\*\//g, "")));
ca("gửi hỏng thì câu vừa nói đã nằm trong tệp, hỏi tiếp tại chỗ", /const tep = await bang\.catLuot/.test(ban) && /hoiTaiCho\(ds, than\.tiep \? null : \{ tep/.test(ban) && /than\?\.tiep === true/.test(gk));
ca("phần phỏng vấn không in câu hỏi", /data-phong-van/.test(man));
ca("nộp bài chờ bản ghi", /await nopNoiRef\.current\(\)/.test(de));
ca("nộp xong thì dọn nháp và đề", /xoaPhongNoi\(khoa\)/.test(de));
ca("lượt thi phải của người gọi, chưa nộp", /from\("attempts"\)[^;]*eq\("user_id", userId\)/.test(gk) && /!d\?\.mo/.test(gk));
ca("lời gõ chỉ nhận ở Thi tiêu chuẩn, chế độ đọc ở máy chủ", /if \(thi && !\(await duocGo\(d\.examId\)\)\) return json\(403/.test(gk) && /from\("luot_thi"\)\.select\("che_do"\)\.eq\("user_id", userId\)/.test(gk) && /return !!data && data\.che_do !== "cuc_cang"/.test(gk) && /const goDuoc = [^;]*await duocGo\(d\.examId\)/.test(gk));
ca("bàn giám khảo: phòng giám sát không gõ được", /const go = goBat && !giamSat;/.test(ban) && /\{!giamSat && tt === "nghe" && !tieng\.chan && \(\s*<label data-bat-go/.test(ban));
{ const sanh = doc("src/screens/exam/SanhThi.jsx");
  ca("sảnh: phòng giám sát bắt buộc đạt mic, tiêu chuẩn có lối gõ chữ", /const duocGoChu = coNoi && !cang && \(!chan \|\| choMic\);/.test(sanh) && sanh.indexOf("<KiemTraMic") < sanh.indexOf("data-khong-mic") && sanh.indexOf("data-khong-mic") < sanh.indexOf("{canhBao}\n") && /Vào tự luyện bằng bàn phím \(không cần mic\)/.test(sanh) && /chan && !\(khongMic === true && duocGoChu\)/.test(sanh) && /setKhongMic\(cd !== "cuc_cang" && km\)/.test(de)); }
{ const dp = duPhongCua("B1", QUY_CHE.B1.phan[0], null, "vous"), ds = dungDuPhong(dp, [], [{ chu: "Je m'appelle Linh." }, "tep", null]).filter((l) => l.ai === "hs");
  ca("lượt gõ khi hỏi tại chỗ giữ nguyên chữ", ds[0].chu === "Je m'appelle Linh." && ds[0].go === true && !ds[0].tep && ds[1].tep === "tep" && !ds[1].go && !ds[2].tep);
  const p = [{ exercise_id: khoaPhienThi(U, 1), luot: [{ ai: "gk", chu: "Q" }, { ai: "hs", chu: "A", go: true }] }];
  ca("bài gõ chữ thì báo máy chấm và biên bản", /tapées au clavier/.test(vanPhienThi("B1", p, undefined, true)) && kichBan("B1", p)[0].luot[1].go === true && /BÀN PHÍM: không có căn cứ chấm phát âm/.test(doc("supabase/functions/cham-po/index.ts")) && /data-bao-go/.test(doc("src/screens/exam/KichBanNoi.jsx"))); }
ca("dò bài nói trước khi gọi máy chấm", /coBaiNoi\(/.test(doc("src/screens/student/ExamResults.jsx")) && /deThi\.noi \? coBaiNoi\(/.test(doc("src/screens/exam/NhanXetTCF.jsx")) && /if \(!examId \|\| !attemptId\) return false;/.test(doc("src/shared/baiNoi.js")) && /<NhanXetTCF attemptId=\{s\.attemptId\} deThi=/.test(doc("src/screens/exam/ExamMode.jsx")) && /status === 404 && !than\?\.ma\) \{ khongCoHam = true/.test(doc("src/shared/chamTcfAI.js")) && /x\?\.ket_qua \|\| x\?\.diem != null/.test(doc("src/shared/examResults.js")));
ca("phiên thi không trừ vào lượt luyện tập", /not\("exercise_id", "like", TIEN_TO_THI/.test(gk));
for (const f of ["cham-po", "cham-tcf"]) ca(`${f} chấm trên hội thoại phòng thi`, /tomPhienThi\(/.test(doc(`supabase/functions/${f}/index.ts`)) && /vanPhienThi\(/.test(doc(`supabase/functions/${f}/index.ts`)));

// ── Giám khảo nhập vai, dự phòng, xem lại (25/12) ──
const doDe = (cap, so, them = {}) => goi(cap, so, { ...(cap === "A1" && so === 2 ? { the: ["a", "b", "c", "d", "e", "f"] } : { ma: "1" }), ...them });
const nhacHe = (cap, so, luot, them) => { const d = doDe(cap, so, them); return loiNhacGiamKhao({ cap, kieu: d.kieu, de: d.de, luot }).heThong; };
const HS = (n) => Array.from({ length: n }, (_, i) => [{ ai: "hs", chu: `Réponse ${i}` }, { ai: "gk", chu: "D'accord." }]).flat().slice(0, -1);
ca("trở ngại chỉ ở bốn phần đóng vai", cua((p) => p.troNgai) === "A1:3 A2:3 B1:2 B2: C1: TCF:2 TCF_TP:2", cua((p) => p.troNgai));
for (const hat of ["0", "1"]) {
  const n = 2 + Number(hat), T = { hat };
  ca(`trở ngại rơi đúng lượt ${n}`, doDe("TCF", 2, T).de.troNgai === n && !/OBSTACLE, MAINTENANT/.test(nhacHe("TCF", 2, HS(n - 1), T)) && /OBSTACLE, MAINTENANT/.test(nhacHe("TCF", 2, HS(n), T)));
}
ca("chỉ một trở ngại", /déjà introduit la difficulté/.test(nhacHe("A1", 3, [...HS(3), { ai: "gk", chu: "Il n'y en a plus.", tn: true }, { ai: "hs", chu: "Ah." }], { hat: "0" })));
ca("trước lúc đó không được tự thêm trở ngại", /n'introduis aucune difficulté imprévue/.test(nhacHe("A1", 3, HS(1))) && !/complication/.test(nhacHe("A1", 3, HS(1))));
ca("xin nhắc lại thì hoãn trở ngại và nhắc nguyên văn", (() => { const x = nhacHe("TCF", 2, [...HS(2), { ai: "gk", chu: "Q" }, { ai: "hs", chu: "Pardon ?", nhac: true }], { hat: "0" }); return /presque mot pour mot/.test(x) && !/OBSTACLE, MAINTENANT/.test(x); })());
ca("xin nhắc lại lần hai thì nói đơn giản hơn", /mots plus simples/.test(nhacHe("B1", 1, [{ ai: "gk", chu: "Q" }, { ai: "hs", chu: "Pardon ?", nhac: true }, { ai: "gk", chu: "Q" }, { ai: "hs", chu: "Pardon ?", nhac: true }])));
ca("tranh biện phản bác đúng điều thí sinh nói", moiPhan.filter((p) => p.kieu === "tranh_luan").every((p) => /Vous venez de dire que/.test(p.luat.join(" ")) && /exemple concret/.test(p.luat.join(" "))));
ca("đề Junior thì xưng tu", xungHo("DELF A2 [JR] n°1") === "tu" && xungHo("DELF B1 [TP]") === "vous" && /tu le tutoies/.test(nhacHe("A2", 1, [], { xung: "tu" })) && !/Tu vouvoies/.test(nhacHe("A2", 1, [], { xung: "tu" })));
ca("tối đa hai câu, không khen", loiPhongThi("D'accord. Et vous, que faites-vous le week-end ? Aimez-vous le sport en équipe ? Pourquoi donc, selon vous ?", "tro_chuyen") === "QUA_HAI_CAU" && loiPhongThi("Très bien ! Où habitez-vous exactement ?", "tro_chuyen") === "KHEN" && loiPhongThi("D'accord. Où habitez-vous exactement ?", "tro_chuyen") === null && boKhen("Très bien ! Où habitez-vous exactement ?", "tro_chuyen") === "Où habitez-vous exactement ?");
ca("câu khép đúng phần cuối", cauKet("A1", 3) === "Merci beaucoup, l'épreuve orale est terminée. Bonne journée !" && cauKet("B2", 1) === cauKet("A1", 3) && /tâche suivante/.test(cauKet("TCF", 1)) && /partie suivante/.test(cauKet("A2", 2)));

// Dự phòng: phần nào cũng hỏi được tới câu cuối, không câu nào rỗng hay lặp liền nhau
for (const cap of Object.keys(QUY_CHE)) for (const p of QUY_CHE[cap].phan) for (const xung of ["vous", "tu"]) {
  const dp = duPhongCua(cap, p, null, xung), ds = dungDuPhong(dp, [], Array(p.luot).fill("x")), gkh = ds.filter((l) => l.ai === "gk").map((l) => l.chu);
  ca(`dự phòng ${cap} phần ${p.so} (${xung})`, ds.filter((l) => l.ai === "hs").length === p.luot && gkh.length === p.luot + (p.moLoi ? 0 : 1) && gkh.every((c) => c && !/[{}|]/.test(c)) && gkh.at(-1) === cauKet(cap, p.so) && gkh.slice(0, -1).filter((c) => c === cauKet(cap, p.so)).length === 0 && gkh.every((c, i) => c !== gkh[i - 1]), gkh.join(" / "));
}
ca("đề có câu hỏi soạn sẵn thì hỏi câu đó trước", (() => { const dp = duPhongCua("B2", QUY_CHE.B2.phan[0], { hoiLai: ["<p>Câu A ?</p>", "Câu B ?"] }, "vous"); const g = dungDuPhong(dp, [], ["x", "x", "x"]).filter((l) => l.ai === "gk").map((l) => l.chu); return g[1] === "Câu A ?" && g[2] === "Câu B ?" && g[3] && g[3] !== g[2]; })());
{ const sv = [{ ai: "gk", chu: "", chon: {} }, { ai: "hs", chu: "1" }, { ai: "gk", chu: "a" }, { ai: "hs", chu: "2" }, { ai: "gk", chu: "b" }];
  ca("AI hỏng giữa phần: nối đúng sau lượt cuối đã nghe được", catTruocDuPhong(sv, 1).length === 3 && catTruocDuPhong(sv, 0).length === 1 && catTruocDuPhong(sv, 5).length === 5);
  ca("lượt cuối chưa có câu đáp thì bù câu hỏi", dungDuPhong(duPhongCua("TCF", QUY_CHE.TCF.phan[1], null, "vous"), sv.slice(0, 2), ["x"]).map((l) => l.ai).join() === "gk,hs,gk,hs,gk"); }
{ const t = tenTepLuot("u1", "e1", U, 2, 1766600000000, "webm");
  ca("chỉ nhận tệp trong thư mục của chính thí sinh", tepLuotHopLe(t, "u1", "e1", U, 2) && !tepLuotHopLe(t, "u2", "e1", U, 2) && !tepLuotHopLe(t, "u1", "e1", U, 3) && !tepLuotHopLe("u1/e1/gk/../../u2/x.webm", "u1", "e1", U, 2) && !tepLuotHopLe(`u2/${t}`, "u1", "e1", U, 2)); }
ca("AI nghĩ tối đa 6 giây rồi dùng câu soạn sẵn", /const HAN_NGHI = 6000;/.test(gk) && /nghi\(ph\.cap, ph\.kieu, d\.de, gon, HAN_NGHI\)/.test(gk) && /cauDuPhong\(d\.duPhong, moi\)/.test(gk) && /AbortSignal\.timeout\(hanMs\)/.test(doc("supabase/functions/_shared/loiNhacPE.js")));
ca("trình duyệt luôn có hạn chờ", /Promise\.race\(\[api\(than\)/.test(ban) && !/useState\("hong"\)|"hong"/.test(ban));
ca("hết giờ thì giám khảo nói câu khép", /if \(tt === "nghe"\) \{ khep\(\)/.test(ban) && /viec === "ket"/.test(gk));
ca("lượt hỏi tại chỗ được báo về máy chủ trước khi nộp", /Promise\.all\(\[bang\.luu\(\), guiBu\(\)\]\)/.test(man) && /viec === "bu"/.test(gk));
for (const f of ["cham-po", "cham-tcf"]) { const m = doc(`supabase/functions/${f}/index.ts`);
  ca(`${f} chép lời lượt còn thiếu trước khi chấm`, m.indexOf("chepLuotThieu(admin") > 0 && m.indexOf("chepLuotThieu(admin") < m.indexOf("= tomPhienThi("));
  ca(`${f} có hội thoại thì chấm một lời gọi`, /\? \[await motLuot\(\), \{ ok: false \}\]/.test(m) && /can_luot_ba && !(coPhien|phienThi)\)/.test(m));
  ca(`${f} trả biên bản và gợi ý từng câu`, /kich_ban: kichBan\(/.test(m) && /tu_nhien: locTuNhien\(/.test(m)); }
ca("gợi ý chỉ nhận đoạn có thật, không tiếng Việt", (() => { const g = locTuNhien([{ trich: "je aime le sport", cau: "j'aime le sport" }, { trich: "bịa ra", cau: "x y" }, { trich: "je aime le sport", cau: "lặp" }, { trich: "tous les jours", cau: "mỗi ngày" }], "Oui, je aime  le sport tous les jours."); return g.length === 1 && g[0].cau === "j'aime le sport"; })());
{ const kb = kichBan("B1", [{ exercise_id: khoaPhienThi(U, 2), luot: [{ ai: "gk", chu: "", chon: {} }, { ai: "hs", chu: "A", tep: "t" }] }, r(1)]);
  ca("biên bản xếp đúng phần, bỏ dòng rỗng, giữ tệp", kb.map((p) => p.so).join() === "1,2" && kb[1].luot.length === 1 && kb[1].luot[0].tep === "t");
  ca("số đo của máy vào bài chấm", /temps de parole du candidat 1 min 5 s[\s\S]*interventions 1 sur/.test(vanPhienThi("B1", [{ exercise_id: khoaPhienThi(U, 1), luot: [{ ai: "hs", chu: "A", words: [{ start: 0, end: 1 }, { start: 60, end: 65 }] }] }], undefined, true))); }
ca("màn xem lại nối ở cả DELF và TCF", ["src/screens/student/POSelfEvaluation.jsx", "src/screens/exam/NhanXetTCF.jsx"].every((f) => /<KichBanNoi /.test(doc(f))) && /Cách diễn đạt tự nhiên hơn ở trình độ này:/.test(doc("src/screens/exam/KichBanNoi.jsx")));
ca("TCF có giám khảo thì không ghi « sans examinateur »", !/sans examinateur/i.test(loiNhacTcf({ code: "PO", level: "TCF", coGiamKhao: true })) && /sans examinateur/i.test(loiNhacTcf({ code: "PO", level: "TCF" })));

/* 02/01/2027: giọng giám khảo câm trên trang thật vì CSP chặn `data:` cho tiếng, còn máy lập trình thì không có CSP. */
{ const csp = JSON.stringify(JSON.parse(doc("vercel.json"))).match(/media-src ([^;]*)/)?.[1] ?? "";
  const bo = (f) => doc(f).replace(/\/\*[\s\S]*?\*\//g, "");
  ca("CSP cho phát tiếng dạng blob và kho âm thanh", /(^| )blob:/.test(csp) && /supabase\.co/.test(csp), csp);
  const tep = readdirSync("src", { recursive: true }).map((f) => `src/${String(f).replaceAll("\\", "/")}`).filter((f) => /\.jsx?$/.test(f) && f !== "src/preview.jsx");
  const sai = / data:/.test(csp) ? [] : tep.filter((f) => /data:audio/.test(bo(f)));
  ca("không phát tiếng bằng địa chỉ data: (CSP trang thật chặn)", sai.length === 0, sai.join(", "));
  ca("giọng giám khảo đi qua tiengTuB64, hỏng thì đọc bằng giọng của máy", ["src/screens/exam/BanGiamKhao.jsx", "src/screens/practice/DoiDapGiamKhao.jsx"].every((f) => /tiengTuB64\(audio\)/.test(bo(f)) && /docVaCho\(chu/.test(bo(f)))); }

console.log(`check:phongnoi: ${dat} đạt, ${rot} rớt`);
process.exit(rot ? 1 : 0);
