/* Kiểm bộ sinh ải của Lộ trình (shared/troChoiThe.js) trên CHÍNH các từ đã soạn. Chạy: npm run check:lotrinh */
import { sinhLuot, chonNhieu, tachMao, tinhSao, CHANG } from "../src/shared/troChoiThe.js";
import { CHU_DE } from "./lo-trinh/chu-de.mjs";
import { A1 } from "./lo-trinh/chuong1-a1.mjs";
import { B1_A } from "./lo-trinh/chuong-b1-a.mjs";
import { B1_B } from "./lo-trinh/chuong-b1-b.mjs";
import { CHUONG2_A } from "./lo-trinh/chuong2-a.mjs";
import { CHUONG2_B } from "./lo-trinh/chuong2-b.mjs";
import { CHUONG2_C } from "./lo-trinh/chuong2-c.mjs";
import { CHUONG2_D } from "./lo-trinh/chuong2-d.mjs";
import { AM_GA } from "../src/shared/amGa.js";
import { readFileSync } from "node:fs";

let dat = 0, hong = 0;
const t = (ten, co, muon = true) => { if (JSON.stringify(co) === JSON.stringify(muon)) dat++; else { hong++; console.log(`✗ ${ten}: ra ${JSON.stringify(co)}, cần ${JSON.stringify(muon)}`); } };
/* Bộ ngẫu nhiên có hạt: chạy lại ra y hệt, đỏ thì tìm được. */
const hat = (a) => () => { a = (a + 0x6d2b79f5) | 0; let x = Math.imul(a ^ (a >>> 15), 1 | a); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };

const kho = [], ai = [];
for (const c of CHU_DE) {
  const man = [...c.man, ...[A1, B1_A, B1_B, CHUONG2_A, CHUONG2_B, CHUONG2_C, CHUONG2_D].flatMap((n) => n[c.id] ?? [])];
  const cua = man.map((m, i) => m.tu.map((x, j) => ({ id: `${c.id}-${i}-${j}`, matTruoc: x.fr, matSau: x.vi, loai: x.loai, chuDe: c.id })));
  cua.forEach((the, i) => ai.push({ ten: `${c.id}/${man[i].ten}`, the, soCau: 9 }));
  ai.push({ ten: `${c.id}/thử thách`, the: cua.flat(), soCau: 12 });
  kho.push(...cua.flat());
}
t("nạp đủ ải (464 màn + 16 thử thách)", ai.length >= 400);

const loi = {}, ghi = (k, m) => { (loi[k] ??= []).push(m); };
const chung = new Set();
let r = 0;
for (const { ten, the, soCau } of ai) for (const coNghe of [true, false]) {
  const luot = sinhLuot(the, { soCau, kho, coNghe, rand: hat(++r) });
  const dang = luot.map((c) => c.kieu);
  dang.forEach((k) => chung.add(k));
  if (luot.length !== soCau) ghi("số ga", `${ten}: ${luot.length}/${soCau}`);
  if (new Set(dang).size < 5) ghi("ít nhất 5 dạng", `${ten}: ${dang}`);
  if (dang.some((k, i) => i && k === dang[i - 1])) ghi("hai câu liền nhau cùng dạng", `${ten}: ${dang}`);
  if (!coNghe && dang.includes("nghe")) ghi("máy không có giọng Pháp mà vẫn ra câu nghe", ten);
  if (["toa", "ghep"].some((k) => dang.filter((d) => d === k).length > 1)) ghi("toa, ghép lặp lại", ten);
  if (soCau === 9 && dang.slice(0, 3).some((k) => ["chu", "go"].includes(k))) ghi("chặng đầu đã bắt tự nhớ", ten);
  const gap = new Set();
  for (const c of luot) {
    (c.x ? [c.x] : c.tu ?? c.trai).forEach((x) => gap.add(x.id));
    if (c.luaChon && (c.luaChon.length !== 4 || new Set(c.luaChon.map((p) => p.toLowerCase())).size !== 4 || !c.luaChon.includes(c.dung))) ghi("4 phương án khác nhau có đáp án", `${ten}: ${c.luaChon}`);
    if (c.kieu === "ve" && c.khop !== (c.vi === c.x.matSau)) ghi("soát vé: cờ khớp sai", `${ten}: ${c.x.matTruoc}`);
    if (c.kieu === "chu" && ([...c.manh].sort().join("") !== [...c.dung].sort().join("") || c.manh.join("") === c.dung)) ghi("xếp chữ: mảnh sai", `${ten}: ${c.dung}`);
    if (c.kieu === "cum" && ([...c.manh].sort().join(" ") !== c.dung.split(" ").sort().join(" ") || c.manh.join(" ") === c.dung)) ghi("xếp cụm: mảnh sai", `${ten}: ${c.dung}`);
    if ((c.kieu === "chu" || c.kieu === "go") && /[/()…]/.test(c.dung)) ghi("gõ, xếp chữ: từ có ký hiệu", `${ten}: ${c.dung}`);
    if (c.kieu === "toa" && c.tu.some((x) => x.giong !== x.matTruoc.split(" ")[0].toLowerCase())) ghi("toa: sai giống", ten);
    if (c.kieu === "ghep" && (c.trai.length !== 4 || new Set(c.phai.map((x) => x.matSau.toLowerCase())).size !== 4)) ghi("ghép: nghĩa trùng", ten);
  }
  if (the.length <= 8 && gap.size < Math.min(the.length, 6)) ghi("ải bỏ sót từ", `${ten}: ${gap.size}/${the.length}`);
}
for (const k of ["số ga", "ít nhất 5 dạng", "hai câu liền nhau cùng dạng", "máy không có giọng Pháp mà vẫn ra câu nghe", "toa, ghép lặp lại", "chặng đầu đã bắt tự nhớ", "4 phương án khác nhau có đáp án",
  "soát vé: cờ khớp sai", "xếp chữ: mảnh sai", "xếp cụm: mảnh sai", "gõ, xếp chữ: từ có ký hiệu", "toa: sai giống", "ghép: nghĩa trùng", "ải bỏ sót từ"])
  t(`${ai.length * 2} ải: ${k}`, (loi[k] ?? []).slice(0, 3).concat(loi[k]?.length > 3 ? [`… ${loi[k].length} ải`] : []), []);
t("cả chín dạng đều có mặt", [...new Set(CHANG.flat())].filter((k) => !chung.has(k)), []);

const dt = kho.find((x) => x.loai === "v");
t("nhiễu cùng loại từ", chonNhieu(dt, kho, "matSau").every((v) => kho.some((x) => x.loai === "v" && x.matSau === v)));
t("tách mạo từ", ["la forêt", "l'eau", "les déchets", "se laver", "lever", "trier les déchets"].map(tachMao), [["la", "forêt"], ["l'", "eau"], ["les", "déchets"], ["se", "laver"], ["", "lever"], ["", "trier les déchets"]]);
t("sao", [tinhSao(0, 3), tinhSao(1, 2), tinhSao(2, 1), tinhSao(3, 0)], [3, 2, 1, 0]);

/* Màn chơi có đủ khung cho từng dạng, không dạng nào rơi vào chỗ trống. */
const man = readFileSync("src/screens/student/aiLoTrinh.jsx", "utf8");
t("mỗi dạng có một trò trên màn hình", [...new Set(CHANG.flat())].filter((k) => !new RegExp(`\\b${k}: [A-Z]`).test(man.slice(man.indexOf("export const TRO")))), []);
/* Tên âm sai thì phat() im lặng, không báo lỗi: đối chiếu mọi phat("ga…") của màn chơi với bộ âm, cả hai chiều. */
const maMan = ["TroChoiMan", "aiLoTrinh", "LoTrinh"].map((f) => readFileSync(`src/screens/student/${f}.jsx`, "utf8")).join("\n");
const goi = new Set([...maMan.matchAll(/phat\(([^;]*?)\)/g)].flatMap((m) => [...m[1].matchAll(/"(ga\w+)"/g)].map((x) => x[1])));
t("âm nhà ga: tiếng được gọi đều có thật", [...goi].filter((k) => !AM_GA[k]), []);
t("âm nhà ga: không tiếng nào bỏ không", Object.keys(AM_GA).filter((k) => !goi.has(k)), []);
console.log(`\n${dat} đạt, ${hong} hỏng`);
process.exit(hong ? 1 : 0);
