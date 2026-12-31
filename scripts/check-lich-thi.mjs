/* Lịch thi DELF, DALF (31/12/2026): ngày đúng thứ, đăng ký trước ngày thi, phí muộn đúng mức cộng, đếm ngược tự sang đợt sau. */
import fs from "node:fs";
import { DOT_THI, LE_PHI, PHI_MUON, NAM, CAP_THI, dotSapToi, DOT_TCF, LE_PHI_TCF, TRUNG_TAM, VUNG_CUA, locTrungTam } from "../src/content/lichThi.js";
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
for (const d of DOT_TCF) {
  const ngay = d.noi.map(([n]) => n);
  ca(`TCF ${d.loai} ${ngay[0]}: mở trước đóng, đóng trước ngày thi, thi trong năm`, d.mo < d.dong && ngay.every((n) => d.dong < n && n.startsWith(`${NAM}-`)) && [...ngay].sort().join() === ngay.join());
  ca(`TCF ${d.loai} ${ngay[0]}: mỗi thành phố một ngày`, new Set(d.noi.flatMap(([, x]) => x)).size === d.noi.flatMap(([, x]) => x).length);
}
ca("TCF: 5 đợt TP, 4 đợt Canada, 1 đợt IRN", ["tp", "canada", "irn"].map((l) => DOT_TCF.filter((d) => d.loai === l).length).join() === "5,4,1");
ca("TCF: đủ lệ phí", ["tpQcm", "tpViet", "tpNoi", "canada", "irn"].every((k) => LE_PHI_TCF[k] > 0));
ca("lọc vùng: 3 Bắc, 4 Trung, 2 Nam, tất cả 9", ["bac", "trung", "nam", null].map((v) => locTrungTam(v).length).join() === "3,4,2,9");
ca("lọc vùng: thành phố nào cũng có vùng", TRUNG_TAM.every(([tp]) => VUNG_CUA[tp]));
ca("trang lịch thi không dùng hiệu ứng hiện dần (từng làm thẻ trung tâm trong suốt khi đổi vùng)", !/<HienDan/.test(fs.readFileSync("src/screens/public/LichThiDelf.jsx", "utf8")));
console.log(`check:lichthi: ${dat} đạt, ${rot} rớt`);
process.exit(rot ? 1 : 0);
