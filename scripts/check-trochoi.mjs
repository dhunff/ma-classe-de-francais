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
for (const f of [`${TM}khungTroChoi.jsx`, `${TM}hinhTroChoi.jsx`, `${TM}chanDung.jsx`, `${TM}thamTu/ManhBay.jsx`, `${TM}doVui/Minette.jsx`]) ca(`${f} (trang trí) không gọi ngauNhien()`, !/ngauNhien/.test(boChuThich(doc(f))));

// 3b. Đợt 2: luật chơi mới của bốn trò
const day = Array.from({ length: 12 }, (_, k) => ({ tu: `t${k}` }));
ca("Le hay La: không có lá quay lại thì đề y như cũ", Array.from({ length: 30 }, (_, i) => L.laThu(day, i, {}) === day[i % 12]).every(Boolean));
const vanLap = Array.from({ length: 12 }, (_, i) => L.laThu(day, i, { 8: day[2] }).tu);
ca("Le hay La: lá sai quay lại sau 6 lá, không làm mất lá nào", L.CACH_LAP === 6 && giong(vanLap, ["t0", "t1", "t2", "t3", "t4", "t5", "t6", "t7", "t2", "t8", "t9", "t10"]), vanLap.join(" "));
const duoi = [["plage", "le/plage", "la"], ["fromage", "le/", "le"], ["liberté", "la/", "la"], ["musée", "la/musée", "le"], ["page", "le/page", "la"], ["santé publique", "la/", "la"], ["nouvelle maison", "-", "la"], ["lave-vaisselle", "-", "le"], ["maison", "-", "la"], ["made in France", "-", "le"]];
for (const [t, mong, mao] of duoi) { const q = L.quyTacDuoi(t, mao), co = q ? `${q.giong}/${q.ngoaiLe ?? ""}` : "-"; ca(`quy tắc đuôi « ${mao} ${t} »`, co === mong, `mong ${mong}, ra ${co}`); }
const the = (id, cau) => ({ id, cau }), khoNghe = Array.from({ length: 20 }, (_, k) => the(k, `Câu ${k}`));
ca("Radio Léon: kho không trùng thì cuộn là các lát liền nhau như cũ", giong(L.chiaCuon(khoNghe, 5).map((c) => c.map((x) => x.id)), [0, 1, 2, 3].map((v) => khoNghe.slice(v * 5, v * 5 + 5).map((x) => x.id))));
const trungCau = L.chiaCuon([the(1, "Bonjour !"), the(2, "bonjour"), the(3, "Merci"), the(4, "Oui")], 2);
ca("Radio Léon: một cuộn không có hai thẻ cùng câu chữ", giong(trungCau.map((c) => c.map((x) => x.id)), [[1, 3], [2, 4]]), JSON.stringify(trungCau));
ca("Chuyến tàu: chỉ toa sai chỗ bị tô, hai toa cùng chữ đổi chỗ vẫn đúng", giong(["de", "la", "de"].map((_, k) => L.toaSai(["de", "la", "de"], ["la", "de", "de"], k)), [true, true, false]) && L.tauDung(["a", "de", "de"], ["a", "de", "de"]) && !L.tauDung(["a"], ["a", "b"]));
{ // Mưa chữ: thả 400 giọt chữ dài ngắn khác nhau, không cặp nào được chạm nhau, không giọt nào ra ngoài mép.
  let cham = 0, ngoai = 0, trungLan = 0, tha = 0; L.datHat(5);
  for (const W of [326, 700]) { let ds = [], truoc = -1; for (let b = 0; b < 4000 && tha < 400 * (W > 400 ? 2 : 1); b++) {
    ds.forEach((g) => { g.tren += 4; }); ds = ds.filter((g) => g.tren < 420);
    const rong = 60 + ((b * 37) % 200), lan = b % 8 ? null : L.chonLan({ L: L.soLan(W), W, rong, day: 110, truoc, giot: ds });
    if (lan == null) continue; if (lan === truoc) trungLan++; truoc = lan; tha++;
    const x = L.viTriNgang(lan, L.soLan(W), rong, W), m = { trai: x, phai: x + rong, tren: 68, duoi: 110 }; if (x < 0 || x + rong > W) ngoai++;
    if (ds.some((g) => g.trai < m.phai && m.trai < g.phai && g.tren < 110)) cham++; ds.push(m); } }
  ca("Mưa chữ: giọt không đè nhau, không ra khỏi mép, không hai giọt liền cùng làn", tha > 200 && !cham && !ngoai && !trungLan, JSON.stringify({ tha, cham, ngoai, trungLan }));
}

// 3c. Đợt 3: ô chữ của Mật thư, cảnh không chấm và màn nhung của Sân khấu
const S = await napLuat(`export { soCau } from "./supabase/functions/_shared/soCau.js"; export * from "./src/shared/troChoiLuat.js";`);
const oChu = (cau, go) => { const r = S.gopTheoO(cau, go, S.soCau(cau, go, { dau: true })); return `${r.o.map((x) => `${x.chu}:${x.khop}:${x.viet}`).join(" ")}|${r.thua.join(" ")}`; };
for (const [cau, go, mong] of [
  ["C'est l'été, Marie !", "c'est l'été marie", "C'est:dung:c'est l'été,:dung:l'été Marie:dung:marie !:dung:|"],
  ["Je vais à la gare.", "je vai a la gare", "Je:dung:je vais:thieu:vai à:sai_dau:a la:dung:la gare.:dung:gare|"],
  ["Elle part demain", "elle part vite demain", "Elle:dung:elle part:dung:part demain:dung:demain|vite"],
  ["Elle part demain", "", "Elle:thieu: part:thieu: demain:thieu:|"],
  ["Il a 9 ans", "il a neuf an", "Il:dung:il a:dung:a 9:dung:neuf ans:thieu:an|"],
]) ca(`Mật thư: ô chữ « ${cau} » / « ${go} »`, oChu(cau, go) === mong, `mong ${mong}\n      ra   ${oChu(cau, go)}`);
ca("Sân khấu: cảnh không chấm không vào điểm và không bị tính là sai", giong(S.tongSanKhau([0.9, null, 0.5], "de", 0, 3), { diem: 140, dung: 1, tong: 2 }) && S.tongSanKhau([null, null, null], "kho", 1, 3).tong === 0 && giong(S.tongSanKhau([1, 1, 1], "de", 0, 3), { diem: 300, dung: 3, tong: 3 }));
ca("Sân khấu: màn khép dần, chỉ kín khi hết giờ, chưa hết giờ thì không quá lề", S.khepMan(6, 6) === 0 && S.khepMan(0, 6) === 1 && [5, 4, 3, 2, 1].every((c, k, a) => S.khepMan(c, 6) <= S.LE_MAN && (!k || S.khepMan(c, 6) > S.khepMan(a[k - 1], 6))));
const hanMuc = doc("supabase/functions/cham-phat-am/index.ts").match(/const HAN_MUC = (\d+)/)?.[1];
ca("Sân khấu: hạn mức báo sớm khớp với cham-phat-am", Number(hanMuc) === L.LUOT_PHAT_AM, `máy chủ ${hanMuc}, trình duyệt ${L.LUOT_PHAT_AM}`);

// 3d. Đợt 4: chân dung dùng chung và bốn trò dài
const C4 = await napLuat(`export { CHAN_DUNG, hoSoMat } from "./src/content/troChoi/chanDung.js"; export { VU_AN } from "./src/content/troChoi/thamTu.js"; export { VU_TOA } from "./src/content/troChoi/phienToa.js";
  export { NHAN_VAT } from "./src/content/troChoi/parisNhanh.js"; export { VIEC } from "./src/content/troChoi/parisKyUc.js"; export { CHUONG as CHUONG_PARIS } from "./src/content/troChoi/phieuLuu.js";
  export { anhTrungDapAn } from "./src/screens/student/thamTu/luat.js"; export { VE_DAU, SO_DUNG } from "./src/screens/student/doVui/luat.js";`);
const nguoi = { "Thám tử": C4.VU_AN.flatMap((v) => [...v.nghiPham.map((n) => n.ten), ...v.canh.map((c) => c.ai)]), "Phiên toà": C4.VU_TOA.flatMap((v) => v.nhanChung.map((n) => n.ten)),
  Paris: ["@nu", "@nam", ...Object.values(C4.NHAN_VAT).map((n) => n.ten), ...C4.VIEC.map((v) => v.nguoi), ...C4.CHUONG_PARIS.flatMap((c) => c.canh.map((x) => x.ai))] };
for (const [tro, ds] of Object.entries(nguoi)) { const ten = [...new Set(ds.filter((t) => t && t !== "Léon"))], thieu = ten.filter((t) => !C4.CHAN_DUNG[t]); ca(`${tro}: ai cũng có chân dung riêng`, ten.length > 5 && !thieu.length, `${ten.length} người, thiếu ${thieu.join(", ")}`); }
{ const gap = {}; for (const [t, m] of Object.entries(C4.CHAN_DUNG)) if (typeof m === "object" && !m.vat) (gap[JSON.stringify(m)] ??= []).push(t);
  const trung = Object.values(gap).filter((x) => x.length > 1); ca("không hai người nào trùng hệt một khuôn mặt", !trung.length, trung.map((x) => x.join(" = ")).join("; ")); }
ca("người lạ vẫn có mặt, và luôn là cùng một mặt", !!C4.hoSoMat("Người Chưa Có") && giong(C4.hoSoMat("Người Chưa Có"), C4.hoSoMat("Người Chưa Có")));
ca("Phiên toà: áo trong chân dung đúng màu của nhân chứng", C4.VU_TOA.every((v) => v.nhanChung.every((n) => !n.mau || C4.hoSoMat(n.ten).mauAo === n.mau)));
{ const khong = C4.VU_AN.filter((v) => !C4.anhTrungDapAn(v)).map((v) => v.id), la = C4.VU_AN.filter((v) => C4.anhTrungDapAn(v) && !v.nghiPham.some((n) => n.ten === C4.anhTrungDapAn(v)));
  ca("Thám tử: dấu « Coupable » đóng đúng ảnh nghi phạm trong đáp án", !la.length && khong.length <= 3, `không khớp: ${khong.join(", ")}`); }
const doc4 = (f) => boChuThich(doc(`${TM}${f}.jsx`)), T4 = Object.fromEntries([["tt", doc4("thamTu/ThamTu")], ["bd", doc4("thamTu/BanDo")], ["dv", doc4("doVui/DoVui")], ["pt", doc4("phienToa/PhienToa")], ["nv", doc4("phienToa/NhanVat")], ["mn", doc4("paris/MotNam")]]);
ca("bốn trò dài không còn hình người trống", !["tt", "bd", "pt", "nv", "mn"].some((k) => /UserRound/.test(T4[k])));
ca("Thám tử: ảnh chỉ mờ, chỉ đóng dấu SAU khi trả lời đúng", /const lo = [^;\n]*chon === 0[^;\n]*anhTrungDapAn\(vu\)/.test(T4.tt));
ca("Thám tử: chọn đồ là một bước riêng, có đường quay lại vụ án", /buoc === "mang"\) return/.test(T4.tt) && /setBuoc\("mang"\)/.test(T4.tt) && /setBuoc\("mo"\)/.test(T4.tt));
const dmDoVui = doc(`${TM}danhMucTroChoi.js`).match(/ma: "do_vui"[\s\S]*?\]\) \},/)?.[0] ?? "";
ca("Đố vui: luật ở nút « ? » nói đúng số vé và số điểm dừng", [`Bạn có ${C4.VE_DAU} vé`, `avec ${C4.VE_DAU} billets`, `with ${C4.VE_DAU} tickets`, `đi ${C4.SO_DUNG} nơi`, `compte ${C4.SO_DUNG} étapes`, `has ${C4.SO_DUNG} stops`].every((x) => dmDoVui.includes(x)));
ca("Đố vui: màn chọn mức vẫn in câu giới thiệu, luật dài chỉ ở hộp Luật chơi", !/const luat = [^;]*tc\.luat/.test(boChuThich(doc(`${TM}TroChoiNhanh.jsx`))) && /<HopLuat [^>]*luat=\{tc\.luat \?\? luat\}/.test(boChuThich(doc(`${TM}TroChoiNhanh.jsx`))));
ca("Đố vui: bản đồ thu gọn vẫn chạm được để chọn điểm dừng", /banDo\(\{ onChon: veDich, rong: true/.test(T4.dv) && !/<BanDo\b(?!Phap)/.test(T4.dv));
ca("Paris: tờ lịch lật theo tuần, khung đầu không dựng lại theo tháng (thanh mới trượt được)", /key=\{`\$\{s\.thang\}-\$\{s\.tuan\}`\} className="mcf-pl-to/.test(T4.mn) && !/<div key=\{s\.thang\} className=/.test(T4.mn));
ca("Khung: cờ « đã làm » luôn là đúng / sai (đối tượng mới mỗi lần vẽ thì vẽ lại không dừng)", /setCoLam\(!!\(r && /.test(boChuThich(doc(`${TM}TroChoiNhanh.jsx`))));
{ const css = doc("src/styles/base.css"), giam = [...css.matchAll(/@media \(prefers-reduced-motion: reduce\) \{((?:[^{}]*\{[^{}]*\})*)/g)].map((m) => m[1]).join(" ");
  for (const l of ["mcf-cd-dau", "mcf-pt-nut", "mcf-pt-quay", "mcf-pl-bay"]) ca(`${l}: có kiểu và có bản giảm chuyển động`, css.includes(`.${l} {`) && giam.includes(`.${l}`)); }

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
ca("Le hay La: Thách đấu không lặp lại lá sai", /!laDau && !Object\.values\(chen/.test(ham("GioiTinh")));
ca("Mưa chữ: trả lời sai thì giọt vỡ ngay (một từ chỉ mất một mạng)", /noVo\(d, "sai"[^\n]*bot\(d\.id\)/.test(ham("MuaChu")));
ca("Mưa chữ: mục tiêu khoá tới khi giọt mất", /st\.roi\.some\(\(w\) => w\.id === st\.dich\)\) return/.test(ham("MuaChu")));
ca("Mưa chữ: vừa đổi mục tiêu thì bỏ qua cú bấm", (ham("MuaChu").match(/vuaDoi\(\)\) return/g) ?? []).length === 2);
ca("Radio Léon: Thách đấu không đổi cuộn băng", /if \(laDau \|\| /.test(ham("NgheChon")));
ca("Toà soạn: không tự lật trang, phải bấm « Trang tiếp »", /onClick=\{tiep\}/.test(ham("SanLoi")) && !/useHen\(|\bhen\(/.test(ham("SanLoi")));
ca("Toà soạn: lời nói và luật chơi không nhắc « giờ in » (không có đồng hồ)", !/giờ in|avant l'impression|before print/i.test(ham("SanLoi") + dm));
ca("Phán nhanh: chơi một mình phán nhầm thì đồng hồ dừng, Thách đấu giữ nhịp", /!\(loe && !loe\.ok && !laDau\)/.test(ham("DungSai")));
ca("Phán nhanh có luật riêng ở dải đầu và hộp Luật chơi", /ma: "nhanh"[\s\S]{0,400}\bluat: tr\(/.test(dm) && /<HopLuat [^>]*luat=\{(?:tc\.luat \?\? )?luat\}/.test(ham("ManChoi")) && !/\{tc\.mo\}/.test(ham("ManChoi")));
{ const c = ham("ChepNhanh");
  ca("Mật thư: chỉ trừ pin khi tiếng thật sự phát ra", (c.match(/setPin\(\(p\) => p - 1\)/g) ?? []).length === 1 && /onplaying = [^\n]*setPin\(\(p\) => p - 1\)/.test(c) && !/setPin\(pin/.test(c));
  ca("Mật thư: đứt giữa chừng thì trả lại pin, hỏng thì có đường đi tiếp", /if \(daTru\) setPin\(\(p\) => p \+ 1\)/.test(c) && /nop\(true\)/.test(c) && /pin <= 0 && !daNghe/.test(c)); }
{ const c = ham("NoiMoKhoa");
  ca("Sân khấu: hỏi hạn mức trước khi mở màn, hết lượt vẫn diễn được", /hetLuotPhatAm\(\)/.test(c) && /if \(choMo\) return/.test(c) && /onLoi=\{setLoi\}/.test(c) && /xongCanh\(null\)/.test(c));
  ca("Sân khấu: chưa đồng ý diễn không chấm thì đồng hồ kịch bản chưa chạy", /\|\| choMo \|\|[^\n]*\) return undefined/.test(c)); }
for (const [g, nut] of [["NgheChon", "ghep"], ["XepCau", "khoiHanh"]]) ca(`${g}: chỉ chấm khi bấm nút, không tự chấm`, new RegExp(`onClick=\\{${nut}\\}`).test(ham(g)) && !new RegExp(`[^{]\\b${nut}\\(\\)`).test(ham(g)));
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
