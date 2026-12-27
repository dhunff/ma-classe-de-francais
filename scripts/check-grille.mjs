/* Grille DELF phải cộng đúng 25, và mỗi tiêu chí phải có đủ thông tin để chấm.
 *
 * Một tiêu chí lệch 1 điểm là MỌI bài chấm lệch theo, và lệch âm thầm — không
 * có gì đỏ, chỉ có điểm sai gửi tới học sinh. Cộng lại là việc máy làm được,
 * nên để máy làm.
 */
import { GRILLE, tongDiem } from "../src/screens/exam/delfGrille.js";

let pass = 0, fail = 0;
const no = (m) => { fail++; console.log("  ✗ " + m); };

for (const [lv, g] of Object.entries(GRILLE)) {
  const tong = tongDiem(lv);
  if (tong !== 25) no(`${lv}: tổng grille phải là 25, đang là ${tong}`); else pass++;

  const ids = g.criteres.map((c) => c.id);
  if (new Set(ids).size !== ids.length) no(`${lv}: có id tiêu chí trùng nhau`); else pass++;

  for (const c of g.criteres) {
    if (!(c.max > 0)) { no(`${lv}/${c.id}: max phải > 0`); continue; }
    if (!c.label || !c.aide) { no(`${lv}/${c.id}: thiếu label hoặc aide`); continue; }
    /* `aide` là mô tả tiêu chí hiện dưới tên trên màn tự chấm. Một dòng trống ở
       đây nghĩa là người học phải tự đoán tiêu chí đó đo cái gì. */
    if (c.aide.length < 25) { no(`${lv}/${c.id}: aide quá ngắn để làm mô tả tiêu chí`); continue; }

    /* `label_vi` là tên học sinh THẬT SỰ đọc trên màn hình; `label` tiếng Pháp
       chỉ còn để đối chiếu với bản in của grille. Thiếu nó thì giao diện lùi về
       tiếng Pháp — chạy được, nên không ai phát hiện, và màn hình thành nửa
       Việt nửa Pháp. Đó là lý do phải kiểm ở đây thay vì tin vào lối lùi. */
    if (!c.label_vi) { no(`${lv}/${c.id}: thiếu label_vi (tên hiện cho học sinh)`); continue; }
    if (c.label_vi === c.label) { no(`${lv}/${c.id}: label_vi chép y label tiếng Pháp`); continue; }

    /* `aide_vi` là mô tả học sinh đọc dưới tên tiêu chí. Thiếu nó thì giao diện
       lùi về `aide` tiếng Pháp — chạy được, nên không ai phát hiện, và màn hình
       thành tên Việt kèm mô tả Pháp. */
    if (!c.aide_vi) { no(`${lv}/${c.id}: thiếu aide_vi (mô tả hiện cho học sinh)`); continue; }
    if (c.aide_vi === c.aide) { no(`${lv}/${c.id}: aide_vi chép y aide tiếng Pháp`); continue; }
    if (c.aide_vi.length < 25) { no(`${lv}/${c.id}: aide_vi quá ngắn để làm mô tả tiêu chí`); continue; }
    pass++;
  }

  if (!(g.minWords > 0)) no(`${lv}: thiếu minWords`); else pass++;
}

/* Bốn trình độ, không thiếu cái nào — thiếu một cái là học sinh trình độ đó
   mở màn tự chấm ra màn hình trống. */
for (const lv of ["A1","A2","B1","B2"]) {
  if (!GRILLE[lv]) no("thiếu grille " + lv); else pass++;
}

/* Từ 27/12 cả bốn trình độ bám grille chính thức: cờ `adapted` (thang phỏng theo) không được còn ở đâu. */
for (const lv of ["A1","A2","B1","B2"]) {
  if (GRILLE[lv] && GRILLE[lv].adapted) no(lv + ": KHÔNG được gắn cờ adapted, thang bám grille chính thức"); else pass++;
}
/* A2: năm tiêu chí × 5 (hai bài × 2,5). */
if (GRILLE.A2.criteres.map((c) => c.id + c.max).join() !== "consigne5,coherence5,sociolang5,lexique5,morpho5") no("A2: phải là năm tiêu chí × 5 điểm theo grille chính thức"); else pass++;

/* Hai trình độ phải khác nhau thật — B2 đòi lập luận, B1 thì không. */
if (JSON.stringify(GRILLE.B1.criteres.map((c) => c.id))
    === JSON.stringify(GRILLE.B2.criteres.map((c) => c.id))) {
  no("B1 và B2 có cùng bộ tiêu chí — nhiều khả năng copy nhầm");
} else pass++;

if (!GRILLE.B2.criteres.some((c) => c.id === "argumenter")) {
  no("B2 thiếu tiêu chí « argumenter » — đó là điểm phân biệt chính với B1");
} else pass++;

console.log(fail ? `\n${pass} đạt, ${fail} hỏng` : `\n${pass} đạt, 0 hỏng`);
process.exit(fail ? 1 : 0);
