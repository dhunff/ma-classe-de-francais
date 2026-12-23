/* Trò chơi (23/12): cùng hạt giống phải ra đúng đề đã ghim, cùng câu trả lời phải ra đúng điểm cũ,
 * đề không dùng Math.random(), và cả 11 trò đều đi qua khung chung (hỏi lại khi thoát, đồng hồ dừng được).
 * Bản ghim (scripts/tro-choi/ghim.json) tính bằng công thức chép nguyên từ mã TRƯỚC khi sửa: đỏ ở đây nghĩa là
 * kỷ lục cũ và trận Thách đấu đang chờ hết so được. Đừng ghim lại cho xanh. */
import { readFileSync, readdirSync } from "node:fs";
import { napLuat } from "./tro-choi/nap.mjs";

let hong = 0, dat = 0;
const ca = (ten, ok, them = "") => { if (ok) dat++; else { hong++; console.log(`  ✗ ${ten}${them ? `\n      ${them}` : ""}`); } };
const giong = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const doc = (p) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");
const boChuThich = (s) => s.replace(/\/\*[\s\S]*?\*\//g, "").split(/\r?\n/).filter((d) => !/^\s*\/\//.test(d)).join("\n");

const { de, diem } = JSON.parse(doc("scripts/tro-choi/ghim.json"));
const L = await napLuat(`export * from "./src/shared/troChoiNhanh.js"; export * from "./src/shared/ngauNhien.js"; export * from "./src/shared/troChoiLuat.js";`);

// 1. Đề theo hạt giống
const ra = {};
for (const hat of [7, 20261223]) for (const muc of ["de", "vua", "kho"]) {
  const cap = L.MUC_CHOI[muc].cap, k = (t) => `${t}:${muc}:${hat}`; let d;
  L.datHat(hat); ra[k("gioi_tinh")] = (await L.docDanhTuGioi(cap)).map((x) => `${x.mao} ${x.tu}|${x.vi}`);
  L.datHat(hat); d = await L.docMuaChu(cap); ra[k("mua_chu")] = d.kho.map((x) => `${x.fr}|${x.vi}`); ra[k("mua_chu_pa")] = d.kho.slice(0, 4).map((x) => L.phuongAnNghia(x, d.tatCa).join("|"));
  L.datHat(hat); ra[k("nghe")] = (await L.docCauNghe(cap)).map((x) => x.id);
  L.datHat(hat); ra[k("chep")] = (await L.docCauNghe(cap, ["chinh_ta"])).map((x) => x.id);
  L.datHat(hat); d = await L.docXepCau(cap); ra[k("xep_cau")] = [0, 1, 2, 3].map((i) => L.chiaToa(d, i, muc).map((m) => `${m.w}:${m.k}`).join(" "));
  L.datHat(hat); d = await L.docSanLoi(cap); ra[k("san_loi")] = d.slice(0, 5).map((c) => `${c.tu.join(" ")}>${c.vt}>${L.phuongAnSua(d, c).join("|")}`);
  L.datHat(hat); ra[k("dung_sai")] = (await L.docDungSai(cap)).map((c) => `${c.cau}|${c.dung}|${c.giai}|${c.kieu}`);
}
ca("bản ghim đủ 48 danh sách, không danh sách rỗng", Object.keys(de).length === 48 && Object.values(de).every((x) => x.length));
for (const k of Object.keys(de)) {
  const i = de[k].findIndex((x, j) => x !== ra[k]?.[j]);
  ca(`đề ${k} đúng bản ghim`, giong(de[k], ra[k]), i < 0 ? "khác số câu" : `câu ${i + 1}: ghim « ${de[k][i]} », nay « ${ra[k]?.[i]} »`);
}

// 2. Cách tính điểm
const nay = {
  gioi_tinh: [[0, 0], [1, 0], [4, 3], [5, 4], [7, 6], [12, 13], [20, 20]].map(([c, i]) => L.diemGioiTinh(c, i)),
  mua_chu: [["nghia", 0], ["nghia", 37], ["bat", 91.5], ["go", 50]].map(([k, y]) => L.diemMuaChu(y, k)),
  xep_cau: [["de", 3], ["vua", 8], ["kho", 12]].map(([m, n]) => L.diemXepCau(n, m)),
  nghe: [[0, 3, false], [3, 3, false], [4, 4, true], [2, 4, true], [0, 4, true]].map((x) => L.diemGhepBang(...x)),
  khoanh: [0, 1500, 5999, 60000].map(L.diemKhoanh), thay: L.DIEM_THAY,
  phan: [1, 4, 5, 11].map(L.diemPhan),
  mat_thu: [0, 0.834, 1].map(L.diemMatThu), pin: [0, 3].map(L.thuongPin),
  san_khau: [["de", [1, .5, .7], 0], ["vua", [.9, .8, .33], 2], ["kho", [1, 1, 1], 1], ["vua", [0, 0, .1], 3]].map(([m, k, n]) => L.diemSanKhau(k, m, n)),
};
for (const k of Object.keys(diem)) ca(`điểm ${k} không đổi`, giong(diem[k], nay[k]), `ghim ${JSON.stringify(diem[k])}, nay ${JSON.stringify(nay[k])}`);

// 3. Ngẫu nhiên: đề chỉ qua ngauNhien(), trang trí thì không được đụng tới hạt giống
const TM = "src/screens/student/";
const thuMuc = (d) => readdirSync(new URL(`../${TM}${d}/`, import.meta.url)).filter((f) => /\.jsx?$/.test(f)).map((f) => `${TM}${d}/${f}`);
const luat = ["src/shared/troChoiNhanh.js", "src/shared/troChoiLuat.js", `${TM}TroChoiNhanh.jsx`, ...["thamTu", "doVui", "phienToa", "paris"].flatMap(thuMuc)];
for (const f of luat) if (!f.endsWith("doVui/Minette.jsx")) ca(`${f} không dùng Math.random()`, !/Math\s*\.\s*random/.test(boChuThich(doc(f))));
for (const f of [`${TM}khungTroChoi.jsx`, `${TM}doVui/Minette.jsx`]) ca(`${f} (trang trí) không gọi ngauNhien()`, !/ngauNhien/.test(boChuThich(doc(f))));

// 4. Khung chung
const nhanh = boChuThich(doc(`${TM}TroChoiNhanh.jsx`));
const ham = (ten) => { const i = nhanh.search(new RegExp(`function ${ten}\\(`)); if (i < 0) return ""; const j = nhanh.slice(i + 9).search(/\n(export )?(default )?function /); return nhanh.slice(i, j < 0 ? undefined : i + 9 + j); };
const chon = nhanh.match(/const Game = [^;]+;/)?.[0] ?? "";
const dm = boChuThich(doc(`${TM}danhMucTroChoi.js`));
const cacMa = [...new Set([...dm.matchAll(/\bma:\s*"([a-z_]+)",\s*nhom:/g)].map((m) => m[1]))];
const bang = Object.fromEntries([...chon.matchAll(/([a-z_]+):\s*([A-Z]\w+)/g)].map((m) => [m[1], m[2]]));
const tep = { ThamTu: "thamTu/ThamTu.jsx", DoVui: "doVui/DoVui.jsx", PhienToa: "phienToa/PhienToa.jsx", MotNam: "paris/MotNam.jsx" };
const cac = [...new Set([...Object.values(bang), "DungSai", "PhienToa"])];
const nguon = (g) => (tep[g] ? boChuThich(doc(TM + tep[g])) : ham(g));
ca("danh mục có 11 trò", cacMa.length === 11, cacMa.join(" "));
for (const m of cacMa) ca(`trò ${m} có màn chơi trong ManChoi`, m === "dung_sai" || !!bang[m]);
for (const g of cac) {
  const s = nguon(g);
  ca(`${g}: báo kết quả tới lúc này cho hộp thoát (useKetQua)`, /useKetQua\(/.test(s));
  ca(`${g}: ghi câu sai cho « Cần ôn lại »`, /ghiSai\(/.test(s));
  ca(`${g}: đọc đúng / sai cho trình đọc màn hình`, /\b(bao|doc)\(/.test(s));
}
for (const g of cac.filter((x) => !tep[x])) ca(`${g}: báo dữ liệu đã về để đếm ngược và cuộn tới bàn chơi (useSan)`, /useSan\(/.test(ham(g)));
for (const g of cac.filter((x) => !tep[x])) ca(`${g}: không hẹn giờ ngoài khung`, !/setTimeout\(/.test(ham(g)) && (!/set(Interval)\(|requestAnimationFrame\(/.test(ham(g)) || /\btam\b[^\n]*\) return/.test(ham(g))));
for (const [g, f, n] of [["DoVui", tep.DoVui, 1], ["PhienToa", tep.PhienToa, 2], ["Tình huống khẩn của Thám tử", "thamTu/SuKien.jsx", 1]]) ca(`${g}: ${n} đồng hồ theo cờ tạm dừng`, (boChuThich(doc(TM + f)).match(/(\|\| |if \()tam\) return undefined/g) ?? []).length === n);
const mc = ham("ManChoi");
ca("ManChoi dựng hộp hỏi thoát", /<HoiThoat\b/.test(mc) && /onThoat=\{moThoat\}/.test(mc));
ca("nút Back và đóng tab cũng hỏi (useGiuPhongThi)", /useGiuPhongThi\([^;]*moThoat\)/.test(mc));
ca("Escape mở hộp thoát", /"Escape"/.test(mc) && /else moThoat\(\)/.test(mc));
ca("Thách đấu không tạm dừng được", /cheVan\s*=\s*!laDau\s*&&/.test(mc));
ca("Thách đấu thoát thì nộp điểm hiện có", /"thach"\s*\?\s*nopSom/.test(mc));

console.log(hong ? `\n${hong} ca HỎNG, ${dat} ca đạt` : `check:trochoi: ${dat} ca đạt`);
process.exit(hong ? 1 : 0);
