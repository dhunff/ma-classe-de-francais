/* Quy đổi điểm và luật đạt/trượt của thi thử.
 *
 * Cái đồng hồ không phải chỗ dễ sai. Chỗ dễ sai là ở đây: bài trong thư viện
 * có 7 / 8 / 15 câu, còn DELF chấm mỗi phần trên 25, nên "6 đúng" nghĩa là gì
 * hoàn toàn phụ thuộc vào phép quy đổi. Và luật đạt có HAI vế — quên vế thứ
 * hai thì hệ thống báo "đạt" cho một người sẽ trượt thật.
 */

import { createRequire } from "node:module";
import { EXAM_STRUCTURE, sectionScore, verdict, ghiPhan, gomTheoKyNang, NGUONG_PHAN,
  chiaLuotThi, gopDiemKyNang }
  from "../src/screens/exam/examPaper.js";
import { readFileSync } from "node:fs";
import { chanDoan, keHoach7Ngay } from "../src/shared/chanDoanThi.js";
import { kieuMacDinh, soTuToiThieu, demTuKhung, dongTheoDe, khopO, KHUNG_THEO_CAP } from "../src/shared/khungViet.js";
import { chiCoDe, cauTrungDe } from "../src/shared/deGon.js";
import { laPeTrong, nenTuChamPe, soTuTraLoi, laLuotBoDo, thongKeKetQua, nhomKyThi, tieuDeLuot, tomTatTcf, ketLuanDelf, diemTcfTuXemLai, nhanKyThi, leonKetQua } from "../src/shared/ketQuaThi.js";

/* Bỏ chú thích trước khi soi bằng regex. BẮT BUỘC ở đây: chính các ca bên dưới
   TRÍCH DẪN đoạn mã sai để giải thích vì sao không được viết nó. Không phân
   biệt câu lệnh với lời bàn về câu lệnh thì cách duy nhất làm bộ kiểm xanh là
   XOÁ đoạn giải thích — tức là nó phạt đúng việc viết chú thích tử tế.

   Đây là lần thứ tư cùng cái bẫy này trong dự án. */
const boChuThichJs = (src) =>
  src.replace(/\/\*[\s\S]*?\*\//g, ' ')
     .split(/\r?\n/).map((d) => d.replace(/^\s*\/\/.*$/, '')).join('\n');

let pass = 0, fail = 0;
const t = (ten, got, want) => {
  const ok = JSON.stringify(got) === JSON.stringify(want);
  if (ok) pass++;
  else { fail++; console.log(`  ✗ ${ten}\n        got  ${JSON.stringify(got)}\n        want ${JSON.stringify(want)}`); }
};

/* ── quy đổi ── */
t("8/8 → 25", sectionScore(8, 8), 25);
t("0/8 → 0", sectionScore(0, 8), 0);
t("4/8 → 12.5", sectionScore(4, 8), 12.5);
t("7 câu và 15 câu cùng tỉ lệ thì cùng điểm",
  sectionScore(7, 7) === sectionScore(15, 15), true);
t("làm tròn tới nửa điểm", sectionScore(1, 7), 3.5);
t("bài rỗng không chia cho 0", sectionScore(0, 0), 0);

/* ── luật đạt: HAI vế ── */
const s = (score, points = 25) => ({ score, points });

t("đủ 50 và không phần nào dưới 5 → đạt",
  verdict([s(20), s(18), s(12)]).passed, true);
t("tổng 51 nhưng một phần 4/25 → TRƯỢT",
  verdict([s(24), s(23), s(4)]).passed, false);
t("phần yếu được liệt kê ra",
  verdict([s(24), s(23), s(4)]).weakSections.length, 1);
t("đúng 50 là đạt (ngưỡng bao gồm)",
  verdict([s(20), s(20), s(10)]).passed, true);
/* 12/10: ngưỡng tổng TỈ LỆ — /75 (bỏ PO) cần 37,5; /100 (có PO) cần 50. */
t("bỏ PO: 36/75 là trượt", verdict([s(12), s(12), s(12)]).passed, false);
t("bỏ PO: 38/75 là đạt", verdict([s(13), s(13), s(12)]).passed, true);
t("có PO: 49/100 là trượt", verdict([s(13), s(12), s(12), s(12)]).passed, false);
t("có PO: 50/100 là đạt", verdict([s(13), s(13), s(12), s(12)]).passed, true);
t("ngưỡng của /75 là 37,5", verdict([s(13), s(13), s(12)]).nguong, 37.5);
t("đúng ngưỡng phần 5/25 vẫn đạt",
  verdict([s(25), s(25), s(NGUONG_PHAN)]).passed, true);

/* ── phần chưa chấm: KHÔNG được đoán ── */
const treo = verdict([s(20), s(18), { score: null, points: 25 }]);
t("còn phần chưa chấm → chưa kết luận", treo.passed, null);
t("phần chưa chấm được liệt kê", treo.pending.length, 1);
t("tổng chỉ cộng phần đã chấm", treo.total, 38);

t("chắc chắn trượt dù chưa chấm hết: có phần dưới ngưỡng",
  verdict([s(25), s(3), { score: null, points: 25 }]).passed, false);
t("chắc chắn trượt dù chưa chấm hết: tối đa vẫn không đủ ngưỡng",
  verdict([s(5), s(5), { score: null, points: 25 }]).passed, false);
t("còn cứu được thì vẫn để ngỏ",
  verdict([s(13), s(13), { score: null, points: 25 }]).passed, null);

/* Các ca kiểm `assemblePaper` từng ở đây, gỡ cùng hàm đó — xem examPaper.js. */

/* ══ PHẦN NÓI: CÓ trong đề, nhưng KHÔNG chấm ══
 *
 * Ca này trước đây đòi PO KHÔNG tồn tại — nó canh cho ai đó khỏi lặng lẽ bịa
 * ra một phần thi mà hệ thống không tổ chức được. Ngày 30/08 PO được thêm vào
 * CÓ CHỦ ĐÍCH, ở dạng luyện tập: đề bài, đồng hồ, ghi âm để tự nghe lại, và
 * KHÔNG có điểm.
 *
 * Nên ca kiểm đổi nghĩa chứ không biến mất. Thứ nó canh bây giờ mới là chỗ
 * nguy hiểm: PO lọt vào phép tính điểm.
 *
 * Nếu ai đó cho PO 25 điểm, tổng thành /100 trong khi phần nói luôn null —
 * mọi học sinh tự nhiên trượt. Nếu quên `khongCham`, `verdict` xếp nó vào
 * nhóm chờ chấm và kết luận đạt/trượt treo vĩnh viễn ở "chưa kết luận được". */
t("PO có mặt ở cả bốn trình độ",
  ["A1", "A2", "B1", "B2"].every((lv) => EXAM_STRUCTURE[lv].some((x) => x.code === "PO")), true);
/* 12/10: PO ĐƯỢC CHẤM (tự chấm theo grille chính thức, migration 135). */
t("PO mang 25 điểm ở A1–B2",
  ["A1", "A2", "B1", "B2"].every((lv) => EXAM_STRUCTURE[lv].find((x) => x.code === "PO").points === 25), true);
t("PO chưa tự chấm → chờ chấm, chưa kết luận",
  verdict([s(20), s(20), s(20), { code: "PO", score: null, points: 25 }]).passed, null);
t("PO chưa tự chấm nằm trong nhóm chờ",
  verdict([s(20), s(20), s(20), { code: "PO", score: null, points: 25 }]).pending.length, 1);
t("có PO thì tổng /100",
  verdict([s(20), s(20), s(20), { code: "PO", score: 15, points: 25 }]).toiDa, 100);
/* Đề C1 chưa có grille PO: dòng exam_sections PO mang 0 điểm → vẫn không chấm. */
t("PO 0 điểm (C1) vẫn bị loại khỏi phép tính",
  verdict([s(20), s(20), s(20), { code: "PO", score: null, points: 0 }]).passed, true);
t("PO 0 điểm không làm phồng mẫu số",
  verdict([s(20), s(20), s(20), { code: "PO", score: null, points: 0 }]).toiDa, 75);

/* ── Cả bốn trình độ đều soạn được đề ──
 *
 * Trước 28/08 chỉ có B1/B2, nên giáo viên dạy lớp A1 mở trình soạn ra là gặp
 * một bộ chọn trình độ không có lớp của mình. Không có lỗi nào hiện ra — chỉ
 * là thiếu, và thiếu thì im lặng.
 *
 * Thang chấm ở delfGrille.js đã phủ đủ A1–B2 từ lâu; chỉ cấu trúc đề bị bỏ
 * lại. Ca này buộc hai bên đi cùng nhau. */
for (const lv of ["A1", "A2", "B1", "B2"]) {
  /* `t` là (tên, thực_tế, mong_đợi) — thiếu tham số thứ ba thì `want` là
     undefined và ca luôn đỏ, kể cả khi mọi thứ đúng. Đã quên đúng chỗ này một
     lần ở check:bareme rồi. */
  t(`${lv}: có cấu trúc đề`,
    Array.isArray(EXAM_STRUCTURE[lv]) && EXAM_STRUCTURE[lv].length > 0, true);
  if (!EXAM_STRUCTURE[lv]) continue;
  t(`${lv}: đủ bốn phần CO/CE/PE/PO`,
    EXAM_STRUCTURE[lv].map((x) => x.code).join(","), "CO,CE,PE,PO");
  /* Ba phần CHẤM ĐIỂM đáng 25 mỗi phần; PO đáng 0 vì không chấm. Gộp cả
     bốn vào một phép kiểm thì hoặc phải hạ chuẩn, hoặc phải cho PO 25 điểm —
     và 25 điểm cho phần không bao giờ chấm là cách làm mọi học sinh trượt. */
  t(`${lv}: ba phần chấm điểm đều 25`,
    EXAM_STRUCTURE[lv].filter((x) => x.code !== "PO").every((x) => x.points === 25), true);
  t(`${lv}: thời lượng đều dương`, EXAM_STRUCTURE[lv].every((x) => x.minutes > 0), true);
  t(`${lv}: tổng điểm cả bốn phần là 100`,
    EXAM_STRUCTURE[lv].reduce((n, x) => n + x.points, 0), 100);
  /* Kỹ năng phải khớp HỆT chuỗi trong `exercises.skills`, nếu không bộ lọc của
     trình soạn đề trả về rỗng và giáo viên đọc "Thư viện chưa có bài" trong khi
     thư viện có đủ. */
  t(`${lv}: tên kỹ năng đúng bộ`,
    EXAM_STRUCTURE[lv].map((x) => x.skill).join(","),
    "Écoute,Lecture,Production écrite,Production orale");
}

/* Thời lượng phải TĂNG dần theo trình độ ở phần đọc và viết — đó là thực tế
   của kỳ thi, và một con số chép nhầm sẽ lọt qua mọi ca ở trên. */
for (const code of ["CE", "PE"]) {
  const phut = ["A1", "A2", "B1", "B2"].map(
    (lv) => EXAM_STRUCTURE[lv].find((x) => x.code === code).minutes);
  t(`${code}: thời lượng không giảm khi lên trình độ`,
    phut.every((v, i) => i === 0 || v >= phut[i - 1]), true, phut.join(" → "));
}

/* ── Nộp một phần hai lần không được sinh ra hai bản ghi ──
 *
 * Tái hiện đúng lỗi đã gặp: người dùng bấm « Terminer cette partie » năm lần
 * trong lúc `gradeRemote` còn đang chạy. Bản cũ nối thêm mỗi lần, nên màn kết
 * quả hiện năm thẻ CO và `verdict` cộng cả năm — 47,5/150 thay vì 9,5/75.
 *
 * Kiểm CẢ HAI con số. Chỉ kiểm tử số thì một bản sửa nửa vời — gộp thẻ nhưng
 * vẫn cộng `points` năm lần — sẽ đi lọt. */
const phanCO = (diem) => ({ code: "CO", points: 25, score: diem });

{
  let ds = [];
  for (let i = 0; i < 5; i++) ds = ghiPhan(ds, phanCO(9.5));
  t("bấm nộp 5 lần → vẫn 1 phần", ds.length, 1);
  t("bấm nộp 5 lần → tổng không nhân lên", verdict(ds).total, 9.5);
  t("bấm nộp 5 lần → mẫu số không nhân lên", verdict(ds).maxScored, 25);
}

{
  /* Ba phần khác nhau vẫn phải nối bình thường — bản sửa không được chặn nhầm
     đường đi đúng. */
  let ds = [];
  ds = ghiPhan(ds, { code: "CO", points: 25, score: 20 });
  ds = ghiPhan(ds, { code: "CE", points: 25, score: 15 });
  ds = ghiPhan(ds, { code: "PE", points: 25, score: null });
  t("ba phần khác nhau đều được ghi", ds.length, 3);
  t("tổng cộng đúng ba phần đã chấm", verdict(ds).total, 35);
  t("mẫu số chỉ tính phần đã chấm", verdict(ds).maxScored, 50);
  t("PE vẫn ở trạng thái chờ chấm", verdict(ds).pending.length, 1);
}

{
  /* Nộp lại cùng một phần phải GHI ĐÈ, không giữ điểm cũ. Xảy ra khi lần nộp
     đầu lỗi mạng và người dùng thử lại. */
  let ds = ghiPhan([], phanCO(4));
  ds = ghiPhan(ds, phanCO(18));
  t("nộp lại thì lấy điểm mới", ds[0].score, 18);
  t("nộp lại không sinh thêm dòng", ds.length, 1);
}

{
  /* Thứ tự phải giữ nguyên: CO trước CE trước PE, đúng thứ tự làm bài. Ghi đè
     mà đẩy phần đó xuống cuối thì danh sách kết quả xáo trộn sau mỗi lần thử
     lại — trông như lỗi hiển thị, thật ra là lỗi ở đây. */
  let ds = [];
  ds = ghiPhan(ds, { code: "CO", points: 25, score: 10 });
  ds = ghiPhan(ds, { code: "CE", points: 25, score: 10 });
  ds = ghiPhan(ds, { code: "CO", points: 25, score: 20 });
  t("ghi đè giữ nguyên thứ tự", ds.map((x) => x.code).join(","), "CO,CE");
}

/* ── Gom bài theo kỹ năng (migration 044) ──
 *
 * Một kỹ năng chứa được nhiều bài. Chỗ dễ sai nhất không phải việc gom, mà là
 * ĐỒNG HỒ và ĐIỂM: chúng thuộc về cả khối, không phải từng bài. Cộng dồn thì
 * đề CO ba bài thành 75 phút và 75 điểm — vẫn chạy, vẫn hiện ra số, chỉ là sai
 * hoàn toàn so với kỳ thi thật. */
const bai = (id) => ({ id, questions: [{ id: id + "-q" }] });
const dong = (code, exId, ord, minutes = 25, points = 25) =>
  ({ code, ord, minutes, points, exercise: bai(exId) });

{
  const khoi = gomTheoKyNang([
    dong("CO", "co1", 0), dong("CO", "co2", 1), dong("CO", "co3", 2),
    dong("CE", "ce1", 3, 45), dong("CE", "ce2", 4, 45),
    dong("PE", "pe1", 5, 45),
  ]);
  t("gom thành 3 khối", khoi.map((k) => k.code), ["CO", "CE", "PE"]);
  t("CO giữ đủ 3 bài", khoi[0].exercises.map((e) => e.id), ["co1", "co2", "co3"]);
  t("CE giữ đủ 2 bài", khoi[1].exercises.length, 2);
  t("đồng hồ KHÔNG cộng dồn", khoi[0].minutes, 25);
  t("điểm KHÔNG cộng dồn", khoi[0].points, 25);
  t("tổng điểm cả đề vẫn 75", khoi.reduce((n, k) => n + k.points, 0), 75);
}

{
  /* Thứ tự phải theo `ord`, không theo thứ tự dòng trả về từ database —
     PostgREST không hứa hẹn thứ tự nếu không `order by`. */
  const khoi = gomTheoKyNang([
    dong("PE", "pe1", 5), dong("CO", "co2", 1), dong("CE", "ce1", 3),
    dong("CO", "co1", 0),
  ]);
  t("khối xếp theo thứ tự làm bài", khoi.map((k) => k.code), ["CO", "CE", "PE"]);
  t("bài trong khối xếp theo ord", khoi[0].exercises.map((e) => e.id), ["co1", "co2"]);
}

{
  /* Phần thi trỏ tới bài học sinh không mở được (bài trả phí, RLS 019 giấu) về
     với `exercise` undefined. Khối vẫn phải tồn tại — mất khối là mất luôn
     đồng hồ và điểm của phần ấy, và đề trông như chỉ có hai phần. */
  const khoi = gomTheoKyNang([
    { code: "CO", ord: 0, minutes: 25, points: 25 },
    dong("CE", "ce1", 1, 45),
  ]);
  t("phần thiếu bài vẫn thành khối", khoi.map((k) => k.code), ["CO", "CE"]);
  t("khối thiếu bài có mảng rỗng", khoi[0].exercises.length, 0);
}

t("không có phần thi nào thì không có khối nào", gomTheoKyNang([]).length, 0);
t("đầu vào null không làm nổ", gomTheoKyNang(null).length, 0);

/* ── nhãn kỹ năng ──
 *
 * `exam_sections` chỉ lưu « CO ». Nếu khối không mang theo tên đầy đủ thì
 * thanh tiêu đề lúc đang thi trống trơn, và không có gì báo — chỉ là một
 * dòng chữ không hiện ra. */
{
  const khoi = gomTheoKyNang([dong("CO", "co1", 0), dong("CE", "ce1", 1, 45)]);
  t("khối mang tên đầy đủ của kỹ năng",
    khoi.map((k) => k.label), ["Compréhension de l'oral", "Compréhension des écrits"]);
  t("code lạ không làm nhãn thành undefined",
    gomTheoKyNang([{ code: "XX", ord: 0 }])[0].label, "XX");
}

/* ── màn kết quả không đọc thẳng `.exercise.` ──
 *
 * Đã sập thật trên production: bản ghi kết quả bỏ trường `exercise` khi một
 * phần có nhiều bài, nhưng JSX vẫn đọc `s.exercise.title` → cả trang trắng
 * với « Cannot read properties of undefined ». Một dòng chữ phụ làm mất
 * luôn kết quả cả buổi thi.
 *
 * Kiểm bằng văn bản vì `check:exam` chạy node và không dựng được JSX. Thô,
 * nhưng bắt đúng lớp lỗi đã xảy ra. */
{
  const src = readFileSync(new URL("../src/screens/exam/ExamMode.jsx", import.meta.url), "utf8");
  const xau = src.split(".exercise.").length - 1;
  t("ExamMode không đọc .exercise. mà thiếu ?.", xau, 0);
}

/* ══ TRANG KẾT QUẢ: một kỹ năng = MỘT dòng, một buổi thi = MỘT thẻ ══
 *
 * Hai lỗi đã lọt lên production cùng lúc, và cộng hưởng với nhau:
 *
 *   1. `examResults` làm `list.map(r => …)` — mỗi dòng `attempts` thành một
 *      phần thi. Từ 044 một kỹ năng có nhiều bài, mỗi bài một dòng `attempts`.
 *   2. Gom lượt thi chỉ theo `exam_id`, nên thi lại cùng đề thì mọi buổi dính
 *      vào một khối.
 *
 * Người dùng thấy: một đề ba kỹ năng hiện 13 dòng, tổng 104.5/375 thay vì /75.
 * Và tệ hơn con số — mỗi BÀI bị đo riêng theo ngưỡng 5/25, nên một bài khó kéo
 * cả buổi xuống "Chưa đạt" dù kỹ năng đó đạt. */

/* ── cắt buổi thi theo khoảng trống thời gian ── */
{
  const r = (h, id) => ({ finished_at: "2026-08-28T00:00:00Z".replace("00:", String(h).padStart(2, "0") + ":"), exercise_id: id });
  const lien = [r(9, "a"), r(10, "b"), r(11, "c")];
  t("ba bài liền nhau là MỘT buổi", chiaLuotThi(lien).length, 1);

  const xa = [r(9, "a"), r(10, "b"), r(20, "c")];
  t("cách 10 giờ thì tách thành hai buổi", chiaLuotThi(xa).map((x) => x.length), [2, 1]);

  /* Đúng ngưỡng thì vẫn CÙNG buổi — biên phải nằm về phía gộp, vì cắt đôi một
     buổi có nghỉ giải lao trông như dữ liệu bị mất. */
  t("đúng 4 giờ vẫn là một buổi", chiaLuotThi([r(9, "a"), r(13, "b")]).length, 1);
  t("hơn 4 giờ một chút thì tách", chiaLuotThi([r(9, "a"), r(14, "b")]).length, 2);

  t("đầu vào rỗng không làm nổ", chiaLuotThi([]).length, 0);
  t("null không làm nổ", chiaLuotThi(null).length, 0);

  /* Thứ tự vào lộn xộn vẫn phải ra đúng — `attempts` về theo thời gian GIẢM. */
  t("đầu vào ngược thứ tự vẫn gom đúng",
    chiaLuotThi([r(20, "c"), r(9, "a"), r(10, "b")]).map((x) => x.length), [2, 1]);
}

/* ── gộp nhiều bài của MỘT kỹ năng ── */
{
  /* Đây là ca quan trọng nhất: cộng THÔ rồi quy đổi MỘT LẦN.
     Bài 7 câu đúng 7, bài 15 câu đúng 0 → 7/22, KHÔNG phải (25 + 0) / 2. */
  t("cộng thô rồi quy đổi một lần",
    gopDiemKyNang([{ score: 7, max: 7 }, { score: 0, max: 15 }], 25), sectionScore(7, 22, 25));
  t("KHÔNG phải trung bình của hai bài",
    gopDiemKyNang([{ score: 7, max: 7 }, { score: 0, max: 15 }], 25) === 12.5, false);

  t("một bài thì giống hệt sectionScore", gopDiemKyNang([{ score: 4, max: 8 }], 25), 12.5);
  t("đúng hết mọi bài → trọn điểm", gopDiemKyNang([{ score: 7, max: 7 }, { score: 15, max: 15 }], 25), 25);
  t("sai hết → 0", gopDiemKyNang([{ score: 0, max: 7 }, { score: 0, max: 15 }], 25), 0);

  /* max = 0 nghĩa là không có câu nào máy chấm được (phần viết) → CHỜ CHẤM,
     không phải 0 điểm. Trả 0 ở đây là báo học sinh trượt phần họ chưa được
     chấm. */
  t("không có câu máy chấm → null, không phải 0",
    gopDiemKyNang([{ score: 0, max: 0 }], 25), null);
  t("mảng rỗng → null", gopDiemKyNang([], 25), null);
  t("null → null", gopDiemKyNang(null, 25), null);
}

/* ══ Bài thi KHÔNG lưu được thì phải NÓI RA ══
 *
 * Edge Function `grade` ghi `attempts` bên trong `if (userId)`, còn câu trả
 * về nằm NGOÀI khối đó. Máy chủ không nhận ra người gọi — phiên hết hạn, chưa
 * đăng nhập — thì nó vẫn chấm, vẫn trả điểm ĐÚNG, chỉ là `attemptId: null` và
 * không ghi dòng nào.
 *
 * Đã xảy ra thật: một buổi thi đầy đủ hiện CO 19 / CE 14.5, database không có
 * lấy một dòng. Học sinh chỉ biết khi mở trang Kết quả thi và không thấy buổi
 * thi ấy — lúc đó bài làm đã mất hẳn.
 *
 * Lần thứ TƯ cùng một lỗi trong dự án (saveExam, saveExercise, sendAnnonce).
 * Ca này đọc mã nguồn vì nó canh một dòng trông vô hại. */
{
  const src = readFileSync(new URL("../src/screens/exam/ExamMode.jsx", import.meta.url), "utf8");
  /* Bỏ chú thích trước khi soi — file này TRÍCH DẪN đoạn mã sai để giải thích
     vì sao không được viết nó. Lần thứ tư cùng cái bẫy; xem CLAUDE.md. */
  const ma = src.replace(new RegExp("\\/\\*[\\s\\S]*?\\*\\/", "g"), " ")
    .split(new RegExp("\\r?\\n")).map((x) => x.replace(new RegExp("^\\s*\\/\\/.*$"), "")).join("\n");

  t("theo dõi được attempt có ghi hay không", ma.includes("luuDuoc"), true);
  t("coi attemptId rỗng là KHÔNG lưu được", ma.includes("luuDuoc = false"), true);
  t("cờ đi kèm bản ghi kết quả", ma.includes("      luuDuoc,"), true);
  t("màn kết quả đọc cờ đó", ma.includes("s.luuDuoc === false"), true);
}
/* ══ Edge Function `grade`: hai thứ đã làm mất một buổi thi ══
 *
 * 1. `auth.getUser()` gọi KHÔNG THAM SỐ. Trong Deno không có nơi lưu phiên,
 *    nên nó chỉ chạy nếu thư viện tự đọc header Authorization — việc không
 *    nằm trong hợp đồng và đã đổi giữa các bản v2. Dạng đúng là
 *    `getUser(token)`.
 *
 * 2. Import KHÔNG GHIM phiên bản. `@supabase/supabase-js@2` trỏ tới bản mới
 *    nhất tại thời điểm khởi động nguội, nên hành vi đổi được mà ta không
 *    deploy gì cả. Đúng thứ đã xảy ra: 28/08 ghi được, 30/08 thì không.
 *
 * Hậu quả chung: hàm vẫn chấm, vẫn trả điểm đúng, và không lưu gì. Ca kiểm
 * dùng includes() chứ không regex — chuỗi cần tìm đầy dấu chéo, và regex qua
 * đường ống shell là chỗ đã sai bảy lần trong dự án này. */
{
  const fn = readFileSync(new URL("../supabase/functions/grade/index.ts", import.meta.url), "utf8");

  t("grade truyền token vào getUser", fn.includes("auth.getUser(token)"), true);
  /* Bỏ khối chú thích, không dùng regex: chuỗi cần tìm đầy dấu chéo và
     regex qua đường ống shell đã sai bảy lần trong dự án này. Cắt từ mỗi "/*"
     tới "*" + "/" gần nhất là đủ cho mục đích ở đây. */
  const boKhoi = (src) => src.split("/" + "*")
    .map((x, k) => (k === 0 ? x : x.slice(x.indexOf("*" + "/") + 2))).join("");
  t("grade không gọi getUser() rỗng ngoài chú thích",
    boKhoi(fn).includes("auth.getUser()"), false);
  t("grade ghi log khi không nhận ra người gọi",
    fn.includes("CHẤM NHƯNG KHÔNG LƯU"), true);
}

/* ══ Lượt làm phải GẮN VÀO ĐỀ, kể cả bài chưa mở ══
 *
 * `exam_start` chỉ chạy cho bài ĐANG MỞ. Từ 044 một kỹ năng có nhiều bài, và
 * nộp cả phần mà không mở bài thứ hai là chuyện bình thường — bài đó chưa có
 * attempt, nên hàm `grade` tạo dòng mới. Câu insert đó từng quên `exam_id`.
 *
 * Đo được ngày 30/08, một lượt thi đề 5 bài: bài ĐẦU của mỗi kỹ năng có
 * exam_id, bài THỨ HAI thì NULL. Trang Kết quả gom theo exam_id nên buổi thi
 * hiện thành hai thẻ, và điểm CO tính từ một bài thay vì hai. */
{
  const fn = readFileSync(new URL("../supabase/functions/grade/index.ts", import.meta.url), "utf8");
  const gr = readFileSync(new URL("../src/shared/gradeRemote.js", import.meta.url), "utf8");
  const em = readFileSync(new URL("../src/screens/exam/ExamMode.jsx", import.meta.url), "utf8");

  t("ExamMode gửi examId", em.includes("examId: paper?.id"), true);
  t("gradeRemote chuyển tiếp examId", gr.includes("examId: opts.examId"), true);
  t("grade đặt exam_id khi tạo dòng mới", fn.includes("exam_id: examId,"), true);
  /* Không tin thẳng examId từ body: kiểm bài có thuộc đề thật không. */
  t("grade kiểm bài thuộc đề trước khi gắn",
    fn.includes("from(\"exam_sections\")") && fn.includes("eq(\"exercise_id\", exerciseId)"), true);
}
/* Mọi Edge Function phải GHIM phiên bản thư viện.
 *
 * `@2` trỏ tới bản mới nhất tại thời điểm khởi động nguội, nên hành vi đổi
 * được mà không ai deploy gì. Đã trả giá hai ngày 28–30/08: auth.getUser()
 * thôi đọc header Authorization, và bài thi được chấm mà không lưu.
 *
 * Dùng includes() chứ không regex: chuỗi cần tìm đầy dấu chéo, và regex qua
 * đường ống shell là chỗ đã sai bảy lần trong dự án này. */
{
  const ds = ["grade", "grant-access", "sepay-webhook"];
  const troi = ds.filter((f) => {
    const src = readFileSync(new URL(`../supabase/functions/${f}/index.ts`, import.meta.url), "utf8");
    return src.includes("supabase-js@2\";");
  });
  t("không Edge Function nào để phiên bản trôi", troi, []);
}
/* ══ MÀN SOẠN ĐỀ PHẢI CHỊU ĐƯỢC MỌI MÃ TRONG CẤU TRÚC ══
 *
 * ExamComposer lặp theo EXAM_STRUCTURE và tra icon bằng `ICON[phan.code]`.
 * Thêm một mã vào cấu trúc mà quên dòng icon thì Icon là undefined, React ném
 * "Element type is invalid", và TRẮNG cả màn soạn đề — không phải thiếu một
 * cái hình. Đúng chuyện đã xảy ra khi PO được thêm vào cấu trúc: bản vá làm
 * hỏng một màn hình chẳng liên quan gì tới phần nói, và không có gì báo.
 *
 * Bộ kiểm này để nó không xảy ra lần nữa với mã tiếp theo. */
{
  const src = readFileSync(new URL("../src/screens/teacher/ExamComposer.jsx", import.meta.url), "utf8");
  const icon = (src.match(/const ICON = \{([^}]*)\}/) || [])[1] ?? "";
  const coIcon = (ma) => new RegExp("\\b" + ma + "\\s*:").test(icon);
  const ma = [...new Set(Object.values(EXAM_STRUCTURE).flat().map((x) => x.code))];
  t("mọi mã phần thi đều có icon ở ExamComposer", ma.filter((x) => !coIcon(x)), []);

  /* Phần KHÔNG CHẤM không được tính vào "đề đã đủ chưa". Tính vào thì mọi đề
     đang có bỗng hiện « thiếu phần » màu đỏ, và cảnh báo lúc phát hành nói với
     giáo viên một điều sai: đề không có PO vẫn là đề đủ. */
  t("đếm phần đủ bỏ qua phần không chấm", /!khongCham\(s\)/.test(src), true);
  t("cảnh báo thiếu phần bỏ qua phần không chấm", /!khongCham\(p\) &&/.test(src), true);
}
/* ══ ĐƯỜNG GHI ĐỀ THI ══
 *
 * Hai lỗi đã sống thật, lộ ra trong cùng một lượt bấm Lưu ngày 01/09. */
{
  const src = readFileSync(new URL("../src/shared/examStore.js", import.meta.url), "utf8");
  const ma = boChuThichJs(src);

  /* `Number(x) || 25` đổi 0 thành 25, vì 0 là falsy. Phần PO mang 0 điểm, nên
     nó vừa làm sai dữ liệu vừa đâm vào ràng buộc 059 và làm hỏng cả lượt lưu. */
  t("saveExam không dùng || 25 cho points", /points:[^,]*\|\|[^,]*25/.test(ma), false);
  t("saveExam nhận điểm 0 là điểm hợp lệ", /Number.isFinite\(Number\(s.points\)\)/.test(ma), true);

  /* Xoá-rồi-chèn là hai lời gọi rời — PostgREST không cho transaction. Chèn
     hỏng sau khi xoá xong thì đề mất SẠCH phần thi, và nếu đề đang phát hành
     thì học sinh mở ra gặp một đề rỗng. Đã xảy ra thật, phải khôi phục tay
     bằng SQL — thứ giáo viên không làm được. */
  t("saveExam chụp bản cũ trước khi xoá", /const banCu =/.test(ma), true);
  t("saveExam lùi lại khi chèn hỏng", /insert\(banCu\)/.test(ma), true);
}
/* ══ CỬA PHÒNG THI: KHÔNG CÓ PHIÊN MÁY CHỦ THÌ KHÔNG CHO VÀO ══
 *
 * App có hai đường đăng nhập. `mcf-session` trong localStorage chỉ chứa tên và
 * vai, không có token nào — nhưng nó đủ để đi qua RequireRole. Người đó thi đủ
 * 115 phút và KHÔNG một dòng nào được ghi: `grade` trả `attemptId: null`, còn
 * lượt tải bản ghi âm bị RLS từ chối.
 *
 * Đo được ngày 01/09: một buổi thi ba phần cộng một lần ghi âm, `attempts`
 * đứng yên ở 41, kho bản ghi rỗng. Giao diện thì cư xử như bình thường.
 *
 * Chặn ở CỬA, không báo lỗi ở cuối: mời ai đó bỏ ra gần hai tiếng rồi mới nói
 * "không lưu được gì" là hỏng ở chỗ tệ nhất. */
{
  const src = readFileSync(new URL("../src/screens/exam/ExamMode.jsx", import.meta.url), "utf8");
  const ma = boChuThichJs(src);
  t("màn chờ hỏi phiên máy chủ", /coPhienMayChu\(\)/.test(ma), true);
  t("nút bắt đầu khoá khi không có phiên", /phienThuc !== true|phienThuc === true/.test(ma), true);

  /* Ba trạng thái, không phải hai. Coi "chưa biết" như "không có" thì màn chờ
     chớp một cảnh báo đỏ ngay lần render đầu rồi tự rút lại. */
  t("phân biệt chưa-biết với không-có", /phienThuc === false/.test(ma), true);

  /* Câu "đề này không có phần nói" phải có ĐIỀU KIỆN. Hiện vô điều kiện thì nó
     khẳng định điều ngược hẳn với bảng ngay phía trên nó.
     15/11 chủ dự án bỏ hẳn câu này (commit 886ecf9): không còn câu thì đạt;
     nếu ai đưa nó trở lại thì nó phải nằm sau `!coPhanNoi`. */
  const coCanhBaoPO = /không có phần thi nói/.test(ma);
  t("cảnh báo thiếu PO (nếu có) chỉ hiện khi đề thật sự thiếu", !coCanhBaoPO || /\{!coPhanNoi && \(/.test(ma), true);
}
/* ── Luật đầu thẻ Kết quả thi (22/12, « Scoring & Exam Rules Engine ») ──
 * Lỗi thật trên /etudiant/resultats: TCF cộng /699 với /20 thành « /2117 », điểm « 582.5/699 », vạch « 5/699 »,
 * thẻ đầu và khối chẩn đoán ra hai số khác nhau, và « CHƯA ĐẠT dù tổng điểm đủ » trên lượt 0 điểm. */
{
  const tp = tomTatTcf([{ code: "CO", score: 492 }, { code: "MS", score: 559 }, { code: "CE", score: 492 }, { code: "PE", score: 12 }], "TCF_TP");
  t("TCF Pháp: điểm chung là trung bình 3 bài QCM, số nguyên", tp.diemChung, 514);
  t("TCF Pháp: điểm chung không cộng điểm /20", tp.diemChung <= 699, true);
  t("TCF Pháp: bậc CECRL của điểm chung", tp.cap, "C1");
  t("TCF Pháp: Viết là huy hiệu /20 riêng", tp.ky.find((k) => k.code === "PE")?.thang, 20);
  t("TCF Pháp: Viết 12/20 là B2", tp.ky.find((k) => k.code === "PE")?.muc, "B2");
  t("TCF: điểm QCM lẻ làm tròn, không .5", tomTatTcf([{ code: "MS", score: 582.5 }], "TCF_TP").ky[0].diem, 583);
  const ca = tomTatTcf([{ code: "CO", score: 470 }, { code: "CE", score: 505 }, { code: "PE", score: 11 }, { code: "PO", score: 12 }], "TCF");
  t("TCF Canada: không có điểm tổng", "diemChung" in ca, false);
  t("TCF Canada: NCLC chung = mức thấp nhất", ca.nclcChung, 7);
  t("TCF Canada: NCLC 7 là mức tốt (≥ NCLC 5)", ca.tot, true);
  t("TCF: lượt bỏ dở 0 điểm thì xám", tomTatTcf([{ code: "CO", score: 0 }], "TCF").coDiem, false);
  t("TCF Pháp dưới B1 không phải mức tốt", tomTatTcf([{ code: "CO", score: 250 }], "TCF_TP").tot, false);
  /* Thẻ đầu và khối chẩn đoán gọi CÙNG hàm trên cùng dữ liệu xem lại. */
  const bai = [{ code: "CO", questions: [{ correct: true, raw: 1 }, { correct: false, raw: 2 }, { correct: null, raw: null }] }];
  t("điểm TCF từ bài xem lại: câu bỏ trống tính sai", diemTcfTuXemLai(bai, "CO"), diemTcfTuXemLai([{ code: "CO", questions: [{ correct: true, raw: 1 }, { correct: false }, { correct: false }] }], "CO"));
  const nguonKq = boChuThichJs(readFileSync(new URL("../src/shared/examResults.js", import.meta.url), "utf8"));
  const nguonBc = boChuThichJs(readFileSync(new URL("../src/screens/exam/BaoCaoThi.jsx", import.meta.url), "utf8"));
  t("examResults tính điểm TCF bằng diemTcfTuXemLai", /diemTcfTuXemLai\(/.test(nguonKq), true);
  t("chẩn đoán dùng điểm của thẻ đầu, cùng hàm", /diemTcfTuXemLai\(/.test(nguonBc) && !/diemUocLuongTCF\(/.test(nguonBc), true);
  t("nhãn kỳ thi không lộ mã TCF_TP", nhanKyThi("TCF_TP"), "TCF Pháp (Tout public)");
  t("nhãn TCF Canada", nhanKyThi("TCF"), "TCF Canada");
  t("nhãn DALF C1", nhanKyThi("C1"), "DALF C1");
  t("tiêu đề TCF Pháp đổi tên đẹp, không lặp", tieuDeLuot("TCF Pháp · Đề 1", "TCF_TP"), "TCF Pháp (Tout public) · Đề 1");
  t("tiêu đề DELF không lặp tên kỳ thi", tieuDeLuot("DELF B2 · Đề 2", "B2"), "DELF B2 · Đề 2");
  t("tiêu đề không bao giờ in mã TCF_TP", /TCF_TP/.test(tieuDeLuot("Đề thử", "TCF_TP")), false);

  const sec = (code, score) => ({ code, score, points: 25 });
  const liet = ketLuanDelf({ sections: [sec("CO", 18), sec("CE", 4.5), sec("PE", 16), sec("PO", 15)], total: 53.5, nguong: 50, passed: false });
  t("DELF: tổng ≥ 50 + một phần < 5 → điểm liệt", liet.loiLiet?.kieu, "liet");
  const thap = ketLuanDelf({ sections: [sec("CO", 14), sec("CE", 4.5), sec("PE", 15), sec("PO", 13)], total: 46.5, nguong: 50, passed: false });
  t("DELF: tổng < 50 → chưa đạt ngưỡng 50 %, không nói « dù tổng điểm đủ »", thap.loiLiet?.kieu, "tong");
  t("DELF: tổng < 50 vẫn nhắc phần dưới 5/25", thap.loiLiet?.ds?.length, 1);
  const khong = ketLuanDelf({ sections: [sec("CO", 0), sec("CE", 0), sec("PE", 0), sec("PO", 0)], total: 0, nguong: 50, passed: false });
  t("DELF: lượt 0 điểm không bao giờ là « dù tổng điểm đủ »", khong.loiLiet?.kieu, "tong");
  t("DELF: thiếu nguong vẫn so với nửa thang", ketLuanDelf({ sections: [sec("CO", 4)], total: 46.5, maxScored: 100, passed: false }).loiLiet?.kieu, "tong");
  t("thi lẻ ≥ 12,5/25 → tốt", ketLuanDelf({ sections: [sec("CE", 13)] }, { laLe: true }).nhan, "le_tot");
  t("thi lẻ 5 đến 12/25 → cần củng cố", ketLuanDelf({ sections: [sec("CE", 9)] }, { laLe: true }).nhan, "le_cung_co");
  t("thi lẻ < 5/25 → dưới điểm sàn", ketLuanDelf({ sections: [sec("CE", 4)] }, { laLe: true }).nhan, "le_duoi_san");
  t("thi lẻ không có câu điểm liệt", ketLuanDelf({ sections: [sec("CE", 4)] }, { laLe: true }).loiLiet, null);
  t("Léon vui khi đạt", leonKetQua("dat"), "phap");
  t("Léon học khi chưa đạt", leonKetQua("chua"), "hoc");

  const nguonKqUi = boChuThichJs(readFileSync(new URL("../src/screens/student/ExamResults.jsx", import.meta.url), "utf8"));
  t("ThanhPhan TCF không có vạch ngưỡng 5", /nguong=\{s\.points && !s\.laTcf \? NGUONG_PHAN : null\}/.test(nguonKqUi), true);
  t("đầu thẻ TCF không dùng BangKetLuan Đạt/Chưa đạt", /laTcf\(s\.level\) \? \(\s*<BangKetQuaTcf/.test(nguonKqUi), true);
}
/* ── Danh sách lịch sử + báo cáo ba tab (22/12, Phần 2) ──
 * Lỗi thật: lượt bỏ dở 2 phút (39 câu trống) tự bung, đóng dấu « 0 % CẦN VÁ » khắp nơi, và « Kế hoạch ôn
 * 7 ngày » chỉ có 5 dòng. */
{
  const s25 = (code, score) => ({ code, score, points: 25, pe: [] });
  t("lượt 0 điểm là bỏ dở", laLuotBoDo({ giayLam: 300, sections: [s25("CO", 0), s25("CE", 0)] }), true);
  t("lượt dưới 1 phút là bỏ dở", laLuotBoDo({ giayLam: 40, sections: [s25("CO", 3)] }), true);
  t("lượt có điểm không phải bỏ dở", laLuotBoDo({ giayLam: 3000, sections: [s25("CO", 12)] }), false);
  t("bài viết đang chờ AI chấm không phải bỏ dở", laLuotBoDo({ giayLam: 3000, sections: [{ code: "PE", score: null, points: 25, choCham: true, pe: [{ raw: "Bonjour…" }] }] }), false);
  t("lượt cũ không có thời gian vẫn xét theo điểm", laLuotBoDo({ giayLam: null, sections: [s25("CO", 8)] }), false);
  t("nhóm lọc: DALF vào DELF · DALF", nhomKyThi("C1"), "delf");
  t("nhóm lọc: TCF_TP", nhomKyThi("TCF_TP"), "tcf_tp");
  t("nhóm lọc: TCF Canada", nhomKyThi("TCF"), "tcf_ca");
  const tk = thongKeKetQua([
    { level: "B2", total: 60, maxScored: 100, sections: [s25("CO", 20), s25("CE", 10), s25("PE", 15), s25("PO", 15)] },
    { level: "B1", total: 18, maxScored: 25, sections: [s25("CE", 18)] },
  ], 1);
  t("bento: số đề", tk.soDe, 2);
  t("bento: kết quả tốt nhất bỏ qua lượt thi lẻ", tk.totNhat?.chu, "60/100");
  t("bento: kỹ năng mạnh nhất", tk.manhNhat?.code, "CO");
  t("bento: kỹ năng cần ưu tiên (CE trung bình 0,56 < PE 0,6)", tk.uuTien?.code, "CE");
  t("bento: số lượt Liêm chính do nơi gọi truyền", tk.liemChinh, 1);
  t("bento TCF Canada: NCLC", thongKeKetQua([{ level: "TCF", sections: [{ code: "CO", score: 470 }, { code: "CE", score: 505 }] }]).totNhat?.chu, "NCLC 7");

  /* Dạng bỏ trống hết: « Chưa làm », không vào kế hoạch ôn. */
  const q = (correct, raw) => ({ type: "qcm", correct, raw });
  const bai = [
    { code: "CO", title: "Annonces à la gare", questions: [q(null, null), q(null, null), q(null, null)] },
    { code: "CE", title: "Article de journal", questions: [q(false, 1), q(false, 2), q(true, 0)] },
  ];
  const cd = chanDoan(bai);
  const co = cd.dang.find((g) => g.dang === "co_thong_bao");
  t("dạng bỏ trống hết có daLam = 0", co?.daLam, 0);
  t("dạng bỏ trống hết xếp cuối, không đứng đầu nhóm yếu", cd.dang[cd.dang.length - 1].dang, "co_thong_bao");
  t("dạng đã làm có daLam", cd.dang.find((g) => g.dang === "ce_bao")?.daLam, 3);
  const kh = keHoach7Ngay({ dang: cd.dang, level: "B1" });
  t("kế hoạch không ôn dạng chưa làm", kh.some((v) => v.dang === "co_thong_bao"), false);
  t("kế hoạch vẫn ôn dạng làm sai", kh.some((v) => v.dang === "ce_bao"), true);
  const bc = boChuThichJs(readFileSync(new URL("../src/screens/exam/BaoCaoThi.jsx", import.meta.url), "utf8"));
  t("tiêu đề lộ trình khớp số mục (không « 7 ngày » cho 5 dòng)", /du7 = keHoach\.length >= 7/.test(bc) && /Lộ trình \$\{keHoach\.length\} trọng tâm/.test(bc), true);
  t("bảng dạng câu có nhãn « Chưa làm »", /Chưa làm/.test(bc), true);
  t("không còn nhãn « cần vá »", /cần vá/.test(bc), false);
  const er = boChuThichJs(readFileSync(new URL("../src/screens/student/ExamResults.jsx", import.meta.url), "utf8"));
  t("mặc định ẩn lượt bỏ dở", /useState\(true\)/.test(er) && /laLuotBoDo\(/.test(er), true);
  t("lượt tự mở là lượt hợp lệ gần nhất", /hopLe\[0\]\?\.k/.test(er), true);
}
/* ── Khu Viết / Nói (22/12, Phần 3) ──
 * Lỗi thật: DELF B2 bỏ trống bài viết hiện 4 khối « bỏ trống » giống nhau; nút « Bài viết mẫu » gọi viet-mau
 * trên bài 0 hoặc 5 từ → 422; mở trang là gọi cham-po/cham-tcf cho phần không có bản ghi → 404, kẹt « AI đang
 * chấm »; tự chấm nói C1 in « · /5 »; khung viết lại đề thư trang trọng B2 chỉ có « Bài luận quan điểm ». */
{
  const pe = (raw, loai = "open") => ({ answerId: "a", raw, loai, score: null });
  t("PE bỏ trống cả 4 câu là một phần trống", laPeTrong({ code: "PE", pe: [pe(""), pe("  "), pe("<p></p>"), pe(null)] }), true);
  t("PE có một câu có chữ thì không trống", laPeTrong({ code: "PE", pe: [pe(""), pe("Bonjour Madame")] }), false);
  t("phiếu (formulaire) trống là trống", soTuTraLoi({ nom: "", ville: "" }), 0);
  t("đếm từ bỏ thẻ HTML", soTuTraLoi("<p>Je suis</p><p>content</p>"), 3);
  t("không tự gọi AI chấm câu 0 chữ", nenTuChamPe(pe("")), false);
  t("tự gọi AI chấm câu có chữ, chưa điểm", nenTuChamPe(pe("Je pense que")), true);
  t("không tự gọi lại câu đã có điểm", nenTuChamPe({ ...pe("Je pense"), score: 10 }), false);
  const er = boChuThichJs(readFileSync(new URL("../src/screens/student/ExamResults.jsx", import.meta.url), "utf8"));
  t("trang kết quả lọc câu PE bằng nenTuChamPe trước khi gọi AI", /nenTuChamPe\(p\)/.test(er), true);
  t("phần nói dò bản ghi trước khi gọi cham-po", /if \(!\(await coBaiNoi\(\{[^}]*attemptId: k \}\)\)\)/.test(er)
    && /storage\.from\(KHO\)\.list\([\s\S]*?from\("giam_khao_phien"\)/.test(readFileSync(new URL("../src/shared/baiNoi.js", import.meta.url), "utf8").split("export async function coBaiNoi")[1] ?? ""), true);
  t("khối PE trống thay cho phiếu từng câu", /if \(laPeTrong\(s\)\) return <KhoiPeTrong/.test(er), true);
  const bm = boChuThichJs(readFileSync(new URL("../src/screens/student/BaiVietMau.jsx", import.meta.url), "utf8"));
  t("nút AI nâng cấp khoá khi bài dưới 20 từ", /SO_TU_TOI_THIEU = 20/.test(bm) && /disabled=\{[^}]*quaNgan/.test(bm), true);
  t("không còn nhãn « Bài viết mẫu (VIP) »", /Bài viết mẫu \(VIP\)/.test(bm), false);
  const po = boChuThichJs(readFileSync(new URL("../src/screens/student/POSelfEvaluation.jsx", import.meta.url), "utf8"));
  t("tự chấm nói không còn « {c.vi} · /{c.max} »", /\{c\.vi\} · \/\{c\.max\}/.test(po), false);
  t("nút lưu tự chấm nói ghi tiến độ tiêu chí", /Đã chọn \$\{soDaChon\}/.test(po), true);
  const nx = boChuThichJs(readFileSync(new URL("../src/screens/exam/NhanXetTCF.jsx", import.meta.url), "utf8"));
  t("phiếu TCF: lỗi chấm có nút Chấm lại, 404 không bị gọi lại", /setLanGoi/.test(nx) && /nhoKhongCoBai\(/.test(nx), true);

  t("khung: DELF B2 thư gửi courrier des lecteurs là thư trang trọng", kieuMacDinh("B2", "Vous écrivez une lettre au courrier des lecteurs du journal"), "trang_trong");
  t("khung: B2 écrivez au maire là thư trang trọng", kieuMacDinh("B2", "Vous écrivez au maire de votre ville pour protester"), "trang_trong");
  t("khung: B2 essai là bài luận", kieuMacDinh("B2", "Rédigez un essai argumenté"), "luan");
  t("khung: A2 là thư thân mật", kieuMacDinh("A2", "Écrivez une lettre à votre ami"), "thu");
  t("khung: TCF mỗi tâche một khung", [1, 2, 3].map((n) => kieuMacDinh("TCF_TP", "Expression écrite : 3 tâches.", `Tâche ${n} (60 mots minimum)`)).join(), "tcf1,tcf2,tcf3");
  /* 25/12 (chủ dự án): khung đúng trình độ và đúng loại đề. Lời đề lấy nguyên trong kho. */
  const LOGEMENT = "Écrivez 6 phrases sur votre logement : le type de logement, l'étage, les pièces, un meuble, une couleur, un adjectif.";
  t("khung: A1 « Nhà của em » là viết từng câu, không phải thư", kieuMacDinh("A1", LOGEMENT, LOGEMENT), "cau");
  t("khung: « Nhà của em » có 6 dòng mang tên lấy trong đề", dongTheoDe("cau", "", LOGEMENT).nhan.join("|"), "le type de logement|l'étage|les pièces|un meuble|une couleur|un adjectif");
  t("khung: viết từng câu không bịa số từ tối thiểu", soTuToiThieu("A1", LOGEMENT, "cau"), null);
  for (const [cap, huongDan, cau, dung] of [
    ["A1", "", "Vous écrivez une carte postale à votre ami français, Antoine.", "buu_thiep"],
    ["A1", "Exercice 1. Remplissez le formulaire. Exercice 2. Vous êtes en vacances.", "Exercice 2 : écrivez votre carte postale (40 mots minimum).", "buu_thiep"],
    ["A1", "", "Écrivez un petit dialogue (6 répliques) entre un client et un vendeur.", "hoi_thoai"],
    ["A1", "", "Vous voulez louer une maison. Écrivez 6 questions au propriétaire.", "cau_hoi"],
    ["A1", "Viết lại câu cho lịch sự hơn với je voudrais.", "Je veux un kilo de tomates.", null],
    ["A2", "Racontez un souvenir d'enfance. (60 mots minimum)", "Écrivez votre texte.", "ke"],
    ["A2", "Votre amie vous invite à son mariage, mais vous ne pouvez pas venir. Vous vous excusez.", "Écrivez votre message.", "yeu_cau"],
    ["B1", "Sur le forum de votre lycée, vous donnez votre opinion.", "Écrivez votre texte.", "y_kien"],
    ["B1", "", "Vous écrivez au maire : vous proposez au moins deux actions.", "trang_trong"],
    ["B2", "Écrivez un paragraphe qui présente un argument, puis répond à une objection.", "Écrivez votre paragraphe.", "phan_bien"],
    ["B2", "Réécrivez-le entièrement dans un registre soutenu.", "Écrivez la version soutenue du courriel.", null],
    ["C1", "", "Rédigez votre essai argumenté (250 mots minimum).", "luan"],
  ]) t(`khung: ${cap} « ${cau.slice(0, 40)} » → ${dung}`, kieuMacDinh(cap, huongDan, cau), dung);
  t("khung: đổi sang khung ít ô hơn không mất chữ", khopO(["a", "b", "c", "d"], 2).join("|"), "a|b\nc\nd");
  const mau = readFileSync(new URL("../src/screens/practice/khungVietMau.jsx", import.meta.url), "utf8");
  t("khung: mọi khung trong danh sách đều có nội dung", Object.values(KHUNG_THEO_CAP).flat().filter((k) => !new RegExp(`^ +${k}: \\{`, "m").test(mau)).join(), "");
  t("khung: thư thân mật A1 không lẫn sang B1 trở lên", ["B1", "B2", "C1"].some((c) => KHUNG_THEO_CAP[c].includes("thu")), false);
  const md = boChuThichJs(readFileSync(new URL("../src/screens/practice/ManDoc.jsx", import.meta.url), "utf8"));
  t("cột trả lời trải hết nửa màn, không còn thẻ bo góc", /ref=\{cauRef\} className="(?![^"]*max-w)/.test(md) && !/const TO_GIAY = "[^"]*rounded/.test(md), true);
  {
    const v = (o, n = 1) => ({ consigne: "<p>Écrivez 6 phrases.</p>", questions: Array.from({ length: n }, () => ({ type: "open", prompt: "Écrivez 6  phrases." })), ...o });
    t("một cột: bài Viết chỉ có đề", chiCoDe(v()), true);
    t("một cột: đề chỉ in một lần khi câu chép lại đề", cauTrungDe(v()), true);
    t("một cột: câu khác lời đề thì vẫn in câu", cauTrungDe(v({ questions: [{ type: "open", prompt: "Écrivez ici :" }] })), false);
    t("chia đôi: có văn bản, ảnh hay audio", [{ readingText: "<p>x</p>" }, { imageUrl: "a.webp" }, { audioUrl: "a.mp3" }].some((o) => chiCoDe(v(o))), false);
    t("chia đôi: nhiều câu cùng hỏi về đề dài", chiCoDe(v({ consigne: "a".repeat(400) }, 10)), false);
    t("một cột: đề dài nhưng chỉ một câu viết", chiCoDe(v({ consigne: "a".repeat(400) })), true);
    t("ManDoc: một cột thì bỏ tab, vạch kéo và cột đề", /motCot \|\| motTrang \|\| deGon \? "hidden"/.test(md) && /motCot \|\| deGon \? cotCau/.test(md), true);
    for (const f of ["src/PracticeHub.jsx", "src/screens/student/Taking.jsx"]) {
      const s = boChuThichJs(readFileSync(new URL("../" + f, import.meta.url), "utf8"));
      t(`${f}: dùng chung luật một cột`, /deGon=\{deGon\}/.test(s) && /chiCoDe\(ex\)/.test(s) && /trungDe \? null/.test(s), true);
    }
  }
  t("số từ tối thiểu đọc trong đề", soTuToiThieu("B2", "(250 mots minimum)"), 250);
  t("số từ tối thiểu theo trình độ khi đề không ghi", soTuToiThieu("B1", "Écrivez au maire."), 160);
  t("đếm từ cộng dồn mọi ô khung", demTuKhung(["Madame, Monsieur,", "Je vous écris", "", "Cordialement"]), 6);
  const vk = boChuThichJs(readFileSync(new URL("../src/screens/practice/VietTheoKhung.jsx", import.meta.url), "utf8"));
  t("khung có mẫu thư trang trọng với Veuillez agréer", /trang_trong:/.test(mau) && /Veuillez agréer/.test(mau), true);
  t("thanh hành động khung dính đáy", /sticky bottom-0[^"]*bg-surface\/95[^"]*backdrop-blur/.test(vk) || /sticky bottom-0[^"]*backdrop-blur/.test(vk), true);
}
/* ── Studio Chữa Đề + điện thoại 390px (22/12, Phần 4) ──
 * Lỗi thật: Studio bung 1028px trên điện thoại; TCF Nghe để nửa màn hình báo « chưa có lời nghe » dù mỗi câu
 * có lời chép; nút « Nghe đoạn chứa đáp án » và dòng « tô xanh » hiện khi không có audio / không có chỗ tô;
 * nhãn « Câu N » dính chữ (« toujoursCâu 8 ») và gãy dòng; avatar topbar bị cắt ở 390px. */
{
  const xl = boChuThichJs(readFileSync(new URL("../src/screens/exam/XemLaiBaiThi.jsx", import.meta.url), "utf8"));
  t("Studio: khung cố định h-[100dvh] w-full max-w-[100vw]", /fixed inset-0[^"]*h-\[100dvh\][^"]*w-full[^"]*max-w-\[100vw\]/.test(xl), true);
  t("Studio: không còn min-w-[…] cứng", /min-w-\[\d/.test(xl), false);
  t("Studio: màn hẹp dùng chế độ tab", /che=\{!manRong \? "tab"/.test(xl), true);
  t("Studio: chỉ chỗ đáp án ở chế độ tab tự sang tab văn bản", /cheDo === "tab" && tab !== "van"\) \{ setTab\("van"\)/.test(xl), true);
  t("Studio: TCF Nghe gom lời chép từng câu sang cột trái", /<LoiNgheTungCau /.test(xl) && /q\.payload\?\.audio && String\(q\.answer_key\?\.model/.test(xl), true);
  t("Studio: không có ngữ liệu thì một cột (không cột trắng)", /const cheDo = coNguLieu \? che : "mot"/.test(xl), true);
  t("Studio: nút Nghe đoạn chứa đáp án chỉ khi có audio", /laCO && onNghe && \(p\.audio \|\| onNghe\.coAudioChung\)/.test(xl), true);
  t("Studio: dòng « tô xanh » chỉ khi câu có chỗ tô", /laCO && coCho && \(/.test(xl), true);
  t("Studio: tài liệu riêng của câu không bật « Chỉ chỗ »", /<VanBanDapAn html=\{p\.doc\}[^>]*onCo=/.test(xl), false);
  t("Studio: nhãn Câu N là span de-dap-nhan, không phải sup", /"de-dap-nhan"/.test(xl) && !/createElement\("sup"\)/.test(xl), true);
  const css = readFileSync(new URL("../src/styles/base.css", import.meta.url), "utf8");
  t("nhãn Câu N: nowrap + inline-flex + lề", /\.de-dap-nhan \{[^}]*inline-flex[^}]*white-space: nowrap[^}]*margin: 0 \.25rem/.test(css), true);
  const tb = readFileSync(new URL("../src/layout/Topbar.jsx", import.meta.url), "utf8");
  const xp = readFileSync(new URL("../src/layout/XPBadge.jsx", import.meta.url), "utf8");
  t("topbar < 480px: gap-1, vạch ngăn ẩn", /gap-1 min-\[480px\]:gap-1\.5/.test(tb) && /hidden h-6 w-px[^"]*min-\[480px\]:block/.test(tb), true);
  t("topbar: cụm nút không co, học sinh màn hẹp ẩn tiêu đề (23/12, nút kính lúp)", /ml-auto flex shrink-0/.test(tb) && /max-\[519px\]:sr-only/.test(tb), true);
  t("pill XP < 480px: px-2, ẩn vạch hạn mức", /px-2 py-1\.5 min-\[480px\]:gap-1\.5 min-\[480px\]:px-3/.test(xp) && /hidden h-1\.5 w-8[^"]*min-\[480px\]:block/.test(xp), true);
  const bc = boChuThichJs(readFileSync(new URL("../src/screens/exam/BaoCaoThi.jsx", import.meta.url), "utf8"));
  t("bản đồ câu: nhãn bài là dòng riêng trên điện thoại", /w-full shrink-0 text-\[11px\][^"]*sm:w-24/.test(bc), true);
}
/* ── Nền khu học sinh + dải đầu Thi thử (22/12) ── */
{
  const doc = (f) => boChuThichJs(readFileSync(new URL(`../src/${f}`, import.meta.url), "utf8"));
  const dd = doc("shared/DaiDauTrang.jsx"), em = doc("screens/exam/ExamMode.jsx"), al = doc("layout/AppLayout.jsx");
  const css = doc("styles/base.css"), tk = doc("styles/tokens.css");
  t("nền học sinh: ba biến khai ở cả bản sáng lẫn bản tối", ["nen-luoi", "quang-1", "quang-2"].every((v) => tk.split(`--mcf-${v}:`).length === 3), true);
  t("nền học sinh: không bắt chuột, tự khoá tràn", /mcf-nen-hoc[^"]*pointer-events-none[^"]*overflow-hidden/.test(al), true);
  t("nền chuyển động: dừng khi máy giảm chuyển động và khi đang làm bài", /prefers-reduced-motion: reduce\) \{ \.mcf-nen-hoc \* \{ animation: none/.test(css) && /body:has\(\[data-che-do-thi\], \[data-man-doc\]\) \.mcf-nen-hoc \* \{ animation-play-state: paused/.test(css), true);
  t("nền chuyển động: keyframes chỉ đổi transform, opacity", (css.match(/@keyframes mcf(?:QuangTroi\d|NenChu|NenMayBay).*/g) || []).length === 5 && !/@keyframes mcf(?:QuangTroi\d|NenChu|NenMayBay)[^\n]*(?:left|top|width|height|filter|background)\s*:/.test(css), true);
  t("nền học sinh: chỉ dựng ở vỏ app, không ở màn thi", /mcf-nen-hoc/.test(em) || /mcf-nen-hoc/.test(dd), false);
  t("phòng thi: lớp phủ có nền đặc", /id="mcf-phong-thi"[\s\S]{0,600}?overflow-y-auto bg-bg(?![\w/])/.test(em), true);
  t("dải đầu: chữ trôi đứng yên khi giảm chuyển động", /prefers-reduced-motion: reduce\) \{ \.mcf-chu-troi \{ animation: none/.test(css), true);
  t("dải đầu: tối đa 6 phần tử chuyển động (chữ + Léon)", (dd.match(/const CHU = \[(.*)\];/)?.[1].match(/\["/g)?.length ?? 99) + 1 <= 6, true);
  t("dải đầu: không dùng primary (bản tối thành xanh nhạt)", /(from|via|to)-primary/.test(dd), false);
  t("dải đầu: không có màu hex", /#[0-9a-fA-F]{3,8}(?![\w])/.test(dd), false);
  t("sảnh thi và Kết quả thi dùng chung dải đầu", /<DaiDauTrang kieu=\{loai\}/.test(em) && /<DaiDauTrang kieu="ket_qua"/.test(doc("screens/student/ExamResults.jsx")), true);
  /* 22/12: mọi mục ở thanh bên dùng chung dải đầu. Chữ trắng phải đạt 4,5:1 ở MỌI chặng màu của mọi mục. */
  const mau = [...(dd.match(/const MAU = \{([\s\S]*?)\n\};/)?.[1] ?? "").matchAll(/(\w+): "([^"]+)"/g)];
  const bangMau = createRequire(import.meta.url)("tailwindcss/colors");
  const tuongPhan = (hex) => {
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return 1.05 / (0.2126 * r + 0.7152 * g + 0.0722 * b + 0.05);
  };
  const nhat = mau.flatMap(([, k, lop]) => lop.split(" ").map((l) => { const [, ten, bac] = l.match(/^(?:from|via|to)-(\w+)-(\d+)$/) ?? []; return [k, l, tuongPhan(bangMau[ten]?.[bac] ?? "#ffffff")]; })).filter((x) => x[2] < 4.5);
  t("dải đầu: có đủ màu cho các mục", mau.length >= 15, true);
  t("dải đầu: chữ trắng đạt 4,5:1 ở mọi chặng màu", nhat.map((x) => x.join(" ")).join(", "), "");
  const kieuCo = new Set([...mau.map((m) => m[1]), "ket_qua"]);
  /* Lộ trình: chữ trắng nằm trên màu tuyến đã pha đen (dam) và trên bảng men. */
  const metro = doc("shared/tuyenMetro.jsx"), pha = Number(metro.match(/\$\{mau\} (\d+)%, black/)?.[1]) / 100;
  const mauTuyen = [...readFileSync(new URL("./lo-trinh/chu-de.mjs", import.meta.url), "utf8").matchAll(/mau: "(#[0-9A-F]{6})"/gi)].map((m) => m[1]);
  const toi = (hex) => "#" + [1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * pha).toString(16).padStart(2, "0")).join("");
  t("lộ trình: đủ 16 màu tuyến", mauTuyen.length, 16);
  t("lộ trình: chữ trắng đạt 4,5:1 trên màu tuyến và bảng men", [...mauTuyen.map(toi), metro.match(/MEN = "(#\w{6})"/)?.[1] ?? "#ffffff"].filter((h) => !(tuongPhan(h) >= 4.5)).join(", "), "");
  const TRANG = ["PracticeHub", "screens/practice/ChonKyThi", "screens/student/NguPhap", "screens/student/TuVung", "screens/student/ThuVienBoThe", "screens/student/LoTrinh", "screens/student/NgheNoi", "screens/student/TroChoiNhanh", "screens/student/ThachDau", "screens/student/Student", "screens/student/TienBoVip", "screens/student/OnHomNay", "screens/student/KiemTraDinhKy", "screens/student/BaiLuyenCuaToi", "screens/calendar/CalendarView", "screens/account/AccountPage", "screens/public/TrangPhapLy", "screens/dashboard/TeacherDashboard", ...["TeacherScreens", "ThongKe", "TangTruong", "GuiThongBao", "XemKhieuNai", "DuyetGoiY", "DuyetNhanCau", "DuyetNhap", "DanhSachDen", "ExamComposer", "DatNeo", "SoanBoThe", "BaoLoiNguPhap"].map((x) => `screens/teacher/${x}`)];
  const thieu = TRANG.filter((f) => { const s = doc(`${f}.jsx`), k = [...s.matchAll(/<DaiDauTrang kieu=(?:"(\w+)"|\{cuaToi \? "(\w+)" : "(\w+)"\})/g)].flatMap((m) => m.slice(1).filter(Boolean)); return !k.length || k.some((x) => !kieuCo.has(x)); });
  /* Màn mừng nộp xong bài Giáo trình (25/12): chỉ bài mở từ Giáo trình, tắt khi giảm chuyển động, không bao giờ kẹt. */
  const ph = doc("PracticeHub.jsx"), mg = doc("screens/practice/MungHoanThanh.jsx");
  t("màn mừng: chỉ bài mở từ Giáo trình", /mungXong=\{!!view\.giaoTrinh\}/.test(ph) && /mungXong = false/.test(ph), true);
  t("màn mừng: tôn trọng giảm chuyển động", /if \(mungXong && !window\.matchMedia\?\.\("\(prefers-reduced-motion: reduce\)"\)\.matches\) setMung\(true\)/.test(ph), true);
  t("màn mừng: tự đóng bằng đồng hồ, không chờ hoạt ảnh", /setTimeout\(\(\) => setDong\(true\), HET/.test(mg) && /setTimeout\(\(\) => xong\.current\(\)/.test(mg), true);
  t("mọi mục học sinh và giáo viên dùng dải đầu chung, kiểu có thật", thieu.join(", "), "");
}
console.log(fail ? `\n${pass} đạt, ${fail} hỏng` : `\n${pass} đạt, 0 hỏng`);
process.exit(fail ? 1 : 0);
