/* Grille DELF phải cộng đúng 25, và mỗi tiêu chí phải có đủ thông tin để chấm.
 *
 * Một tiêu chí lệch 1 điểm là MỌI bài chấm lệch theo, và lệch âm thầm — không
 * có gì đỏ, chỉ có điểm sai gửi tới học sinh. Cộng lại là việc máy làm được,
 * nên để máy làm.
 */
import { GRILLE, GRILLE_CU, tongDiem } from "../src/screens/exam/delfGrille.js";
import { BAREME } from "../src/shared/peBareme.js";
import { chuanHoaGrille, grilleToRubric, rubricCuaPhieu } from "../src/shared/grilleRubric.js";
import { tenTieuChi } from "../src/shared/chiSo.js";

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
/* A2 (hai bài × 2,5), B1, B2: năm tiêu chí × 5 theo grille FEI hiện hành. */
for (const lv of ["A2","B1","B2"]) {
  if (GRILLE[lv].criteres.map((c) => c.id + c.max).join() !== "consigne5,coherence5,sociolang5,lexique5,morpho5") no(lv + ": phải là năm tiêu chí × 5 điểm theo grille chính thức"); else pass++;
}

/* Cùng bộ tiêu chí nhưng kỳ vọng khác nhau: mô tả và mốc điểm không được chép từ trình độ này sang trình độ kia. */
for (const [a, b] of [["A2","B1"],["B1","B2"],["A2","B2"]]) {
  for (const c of GRILLE[a].criteres) {
    const d = GRILLE[b].criteres.find((x) => x.id === c.id);
    if (c.aide === d.aide || c.aide_vi === d.aide_vi || BAREME[a][c.id][1][1] === BAREME[b][c.id][1][1]) no(`${a} và ${b}: « ${c.id} » giống hệt nhau, nhiều khả năng chép nhầm`); else pass++;
  }
}
for (const lv of ["B1","B2"]) {
  for (const [id, moc] of Object.entries(BAREME[lv])) {
    if (moc.map((m) => m[0]).join() !== "5,3,1,0") no(`${lv}/${id}: mốc phải là 5, 3, 1, 0`); else pass++;
  }
}

/* Thang cũ: phiếu đã chấm phải đọc bằng đúng thang của nó; đề lưu bản chép nguyên của thang cũ thì lên thang mới, thang
   giáo viên đã sửa thì giữ nguyên. */
const la = (dk, m) => { if (dk) pass++; else no(m); };
for (const lv of ["B1","B2"]) {
  const cu = GRILLE_CU[lv].criteres;
  la(cu.reduce((n, c) => n + c.max, 0) === 25, lv + ": thang cũ phải giữ nguyên (cộng 25)");
  const phieuCu = Object.fromEntries(cu.map((c) => [c.id, { diem: 1 }]));
  const r = rubricCuaPhieu(lv, phieuCu);
  la(r.criteria.length === cu.length && r.criteria.every((c, i) => c.max_score === cu[i].max), lv + ": phiếu cũ phải hiện theo thang cũ");
  const moi = grilleToRubric(lv);
  la(rubricCuaPhieu(lv, { consigne: 1, lexique: 1 }, moi) === moi, lv + ": phiếu mới phải hiện theo thang mới");
  const ban = { level: lv, criteria: r.criteria.map((c) => ({ ...c, name: c.name_fr })), total: 25, official: true };
  la(chuanHoaGrille(ban, lv).criteria.length === 5, lv + ": đề lưu bản chép thang cũ phải lên thang mới");
  const sua = { ...ban, criteria: ban.criteria.map((c, i) => (i ? c : { ...c, max_score: c.max_score - 0.5 })) };
  la(chuanHoaGrille(sua, lv).criteria.length === cu.length && !chuanHoaGrille(sua, lv).official, lv + ": thang giáo viên đã sửa phải giữ nguyên");
  la(cu.every((c) => tenTieuChi(c.id).vi !== c.id), lv + ": tiêu chí cũ phải còn tên ở hồ sơ học tập");
}

console.log(fail ? `\n${pass} đạt, ${fail} hỏng` : `\n${pass} đạt, 0 hỏng`);
process.exit(fail ? 1 : 0);
