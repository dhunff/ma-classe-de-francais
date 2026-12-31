/* Lịch thi DELF, DALF (31/12/2026): ngày đúng thứ, đăng ký trước ngày thi, phí muộn đúng mức cộng, đếm ngược tự sang đợt sau. */
import { DOT_THI, LE_PHI, PHI_MUON, NAM, CAP_THI, dotSapToi } from "../src/content/lichThi.js";
let dat = 0, rot = 0;
const ca = (ten, dung) => { if (dung) dat++; else { rot++; console.log("✗", ten); } };
const thu = (s) => new Date(`${s}T00:00:00Z`).getUTCDay();
const cuoi = (d) => Object.values(d.ngay).sort().at(-1);
for (const d of DOT_THI) {
  const ten = `${d.loai} ${d.thang}`;
  ca(`${ten}: đủ cấp`, Object.keys(d.ngay).sort().join() === [...CAP_THI[d.loai]].sort().join());
  ca(`${ten}: mở, đóng, thi đúng thứ tự, cùng năm`, d.mo < d.dong && Object.values(d.ngay).every((n) => d.dong < n && n.startsWith(`${NAM}-${d.thang.slice(0, 2)}`)));
  ca(`${ten}: mở thứ Hai, đóng thứ Sáu, thi cuối tuần`, thu(d.mo) === 1 && thu(d.dong) === 5 && Object.values(d.ngay).every((n) => [0, 6].includes(thu(n))));
}
ca("5 đợt tout public, 2 đợt Junior, 2 đợt Prim", DOT_THI.filter((d) => d.loai === "tp").length === 5 && DOT_THI.filter((d) => d.loai === "junior").length === 2 && DOT_THI.filter((d) => d.loai === "prim").length === 2);
ca("phí muộn = lệ phí chuẩn + mức cộng", Object.values(LE_PHI).every(([c, m]) => m === c + PHI_MUON));
for (const loai of ["tp", "junior", "prim"]) {
  const ds = DOT_THI.filter((d) => d.loai === loai);
  ds.forEach((d, i) => {
    const sau = new Date(Date.parse(`${cuoi(d)}T00:00:00Z`) + 86400000).toISOString().slice(0, 10);
    ca(`${loai} ${d.thang}: còn đếm đúng ngày thi cuối, hôm sau sang đợt kế`, dotSapToi(loai, cuoi(d))[0] === d && dotSapToi(loai, sau)[0] === ds[i + 1]);
  });
  ca(`${loai}: từ 31/12/2026 đếm tới đợt đầu năm 2027`, dotSapToi(loai, "2026-12-31")[0]?.thang === (loai === "prim" ? "05/2027" : "03/2027"));
}
console.log(`check:lichthi: ${dat} đạt, ${rot} rớt`);
process.exit(rot ? 1 : 0);
