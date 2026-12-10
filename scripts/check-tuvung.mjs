// npm run check:tuvung — « Học từ vựng theo chủ đề » (src/content/tuVung/index.js).
// Canh dữ liệu (mạo từ, giống, hình có thật trong lucide-react, không trùng, không gạch dài)
// và bộ sinh bài tập (mỗi từ được hỏi, 4 phương án khác nhau, đáp án đúng chỗ).
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import { giongAm, soCauGan, giuXanh } from "../supabase/functions/_shared/giongAm.js";
import { CHU_DE_TU_VUNG, taoBaiTap, maoTu, boMaoTu, giongTu, chuanGo, goDung, MAO_TU } from "../src/content/tuVung/index.js";

const lucide = createRequire(import.meta.url)("lucide-react");
let dat = 0, hong = 0;
const ca = (ten, ok, chiTiet = "") => { if (ok) dat++; else { hong++; console.log(`  ✗ ${ten}${chiTiet ? ` (${chiTiet})` : ""}`); } };

ca("có chủ đề", CHU_DE_TU_VUNG.length >= 1);
ca("mã chủ đề không trùng", new Set(CHU_DE_TU_VUNG.map((c) => c.ma)).size === CHU_DE_TU_VUNG.length);

// Bảng tra hình ở hinhTuVung.jsx phải khai đủ mọi icon mà dữ liệu dùng.
const maHinh = readFileSync(new URL("../src/screens/student/hinhTuVung.jsx", import.meta.url), "utf8");
const khoiIcon = maHinh.slice(maHinh.indexOf("const ICON = {"), maHinh.indexOf("};", maHinh.indexOf("const ICON = {")));
const coTrongBang = new Set(khoiIcon.match(/[A-Z][A-Za-z0-9]+/g) ?? []);

// Hình Icons8 (10/11): bảng HINH_ICONS8 trong hinhTuVung.jsx, khoá bộ ở icons8.json.
const khoiI8 = maHinh.slice(maHinh.indexOf("export const HINH_ICONS8 = {"), maHinh.indexOf("};", maHinh.indexOf("export const HINH_ICONS8 = {")));
const i8 = new Map([...khoiI8.matchAll(/"([^"]+)":\s*"([A-Za-z0-9_-]+)"/g)].map((m) => [m[1], m[2]]));
const lock = JSON.parse(readFileSync(new URL("../icons8.json", import.meta.url), "utf8"));
ca("icons8.json khoá đúng một bộ hình", lock?.icons?.pack === "color", lock?.icons?.pack);
ca("mọi id trong mã có trong icons8.json", [...i8].every(([k, v]) => lock.icons.items[k]?.id === v));
ca("icons8.json không có mục thừa", Object.keys(lock.icons.items).every((k) => i8.has(k)));
ca("không hai từ dùng chung một hình Icons8", new Set(i8.values()).size === i8.size);
// 11/11: chủ dự án bỏ dòng chữ ghi nguồn Icons8 trên trang (vẫn dùng hình); ca kiểm dòng đó đã gỡ.

const moiTu = new Map();
for (const cd of CHU_DE_TU_VUNG) {
  // Mã khớp ràng buộc của bai_hoc_ket_qua.ma_bai (migration 148) và mang tiền tố tv-.
  ca(`${cd.ma}: mã hợp lệ cho bai_hoc_ket_qua`, /^tv-[a-z0-9-]{3,57}$/.test(cd.ma));
  ca(`${cd.ma}: có tên Việt, tên Pháp, trình độ`, !!cd.ten && !!cd.tenFr && !!cd.cap);
  // Cần ít nhất 6 từ: 4 phương án hình + 3 câu mạo từ + 3 câu gõ lấy từ 6 từ đầu đã trộn.
  ca(`${cd.ma}: từ 6 đến 20 từ`, cd.tu.length >= 6 && cd.tu.length <= 20, cd.tu.length);
  ca(`${cd.ma}: không trùng từ trong chủ đề`, new Set(cd.tu.map((t) => t.fr)).size === cd.tu.length);
  ca(`${cd.ma}: không trùng hình trong chủ đề`, new Set(cd.tu.map((t) => t.icon)).size === cd.tu.length);
  for (const t of cd.tu) {
    const ten = `${cd.ma} « ${t.fr} »`;
    ca(`${ten}: có mạo từ`, MAO_TU.includes(maoTu(t.fr)));
    ca(`${ten}: biết giống`, ["m", "f", "pl"].includes(giongTu(t)));
    // « l' » không cho biết giống nên phải ghi g; le / la / les thì KHÔNG ghi (tránh ghi lệch).
    ca(`${ten}: g chỉ ghi khi mạo từ là l'`, (maoTu(t.fr) === "l'") === !!t.g);
    ca(`${ten}: có nghĩa và câu ví dụ kèm nghĩa`, !!t.vi && Array.isArray(t.vd) && !!t.vd[0] && !!t.vd[1]);
    ca(`${ten}: có hình Icons8`, i8.has(t.fr));
    ca(`${ten}: hình có trong lucide-react`, !!lucide[t.icon], t.icon);
    ca(`${ten}: hình có trong bảng tra hinhTuVung.jsx`, coTrongBang.has(t.icon), t.icon);
    ca(`${ten}: không dùng dấu gạch dài`, ![t.fr, t.vi, ...t.vd].some((s) => s.includes("—")));
    // Câu ví dụ phải chứa chính từ đang dạy (bỏ mạo từ, không phân biệt hoa thường).
    const loi = boMaoTu(t.fr).toLowerCase().replace(/s$/, "");
    ca(`${ten}: câu ví dụ có dùng từ`, t.vd[0].toLowerCase().replace(/’/g, "'").includes(loi), t.vd[0]);
    ca(`${ten}: gõ đúng chính từ thì được chấm đúng`, goDung(t.fr, t));
    moiTu.set(t.fr, (moiTu.get(t.fr) ?? 0) + 1);
  }

  // Bộ sinh bài tập, chạy nhiều lượt với bộ ngẫu nhiên có hạt giống.
  for (let hat = 1; hat <= 20; hat++) {
    let s = hat * 9301 + 49297;
    const rnd = () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
    const ds = taoBaiTap(cd, rnd);
    const hoi = new Set(ds.filter((c) => c.loai === "hinh" || c.loai === "tu").map((c) => c.tu.fr));
    ca(`${cd.ma} lượt ${hat}: mỗi từ được hỏi bằng hình ít nhất một lần`, hoi.size === cd.tu.length, `${hoi.size}/${cd.tu.length}`);
    ca(`${cd.ma} lượt ${hat}: tổng số câu vừa bảng bai_hoc_ket_qua (≤ 50)`, ds.length >= 1 && ds.length <= 50, ds.length);
    ca(`${cd.ma} lượt ${hat}: có đủ bốn dạng`, ["hinh", "tu", "mao", "go"].every((l) => ds.some((c) => c.loai === l)));
    for (const c of ds) {
      if (c.loai === "hinh" || c.loai === "tu") {
        ca(`${cd.ma} lượt ${hat}: 4 phương án khác nhau`, c.pa.length === 4 && new Set(c.pa.map((x) => x.fr)).size === 4);
        ca(`${cd.ma} lượt ${hat}: đáp án trỏ đúng từ`, c.pa[c.dap] === c.tu);
      }
      if (c.loai === "mao") ca(`${cd.ma} lượt ${hat}: đáp án mạo từ đúng`, c.pa[c.dap] === maoTu(c.tu.fr));
    }
  }
}

// Chấm bài gõ.
const oeuf = { fr: "l'œuf" };
ca("gõ: hoa thường không tính", goDung("L'Œuf", oeuf));
ca("gõ: « oe » nhận cho « œ »", goDung("l'oeuf", oeuf));
ca("gõ: nháy cong nhận như nháy thẳng", goDung("l’œuf", oeuf));
ca("gõ: khoảng trắng thừa không tính", goDung("  le   chat ", { fr: "le chat" }));
ca("gõ: thiếu mạo từ là sai", !goDung("chat", { fr: "le chat" }));
ca("gõ: sai mạo từ là sai", !goDung("la chat", { fr: "le chat" }));
ca("gõ: thiếu dấu là sai", !goDung("l'ecole", { fr: "l'école" }));
ca("chuanGo rỗng", chuanGo(null) === "");
ca("boMaoTu", boMaoTu("le croissant") === "croissant" && boMaoTu("l'œuf") === "œuf" && boMaoTu("les ciseaux") === "ciseaux");

// Nói theo (10/12): so gần đúng theo âm, ngưỡng 70 %. « l'œuf » nghe ra « le neuf » phải đạt; từ khác hẳn thì không.
const NGUONG_NOI = 0.7;
for (const [mau, nghe] of [["œuf", "neuf"], ["œuf", "le neuf"], ["œuf", "œufs"], ["l'œuf", "l'oeuf"], ["œuf", "un œuf"], ["croissant", "croissants"], ["gâteau", "gâteaux"], ["sandwich", "sandouiche"]])
  ca(`nói « ${mau} » nghe ra « ${nghe} » thì đạt`, giongAm(mau, nghe) >= NGUONG_NOI, String(giongAm(mau, nghe)));
for (const [mau, nghe] of [["œuf", "chat"], ["œuf", "merci"], ["croissant", "pain"], ["lait", "bonjour"]])
  ca(`nói « ${mau} » nghe ra « ${nghe} » thì KHÔNG đạt`, giongAm(mau, nghe) < NGUONG_NOI, String(giongAm(mau, nghe)));
// Cụm dài của bài nhỏ Giáo trình (cửa sổ so dài theo cụm mẫu).
ca("cụm dài nói đủ thì đạt", giongAm("je voudrais un croissant et un café s'il vous plaît", "je voudrais un croissant et un café s il vous plaît") >= NGUONG_NOI);
ca("cụm « nous sommes » nghe ra « vous êtes » thì KHÔNG đạt", giongAm("nous sommes", "vous êtes") < NGUONG_NOI && soCauGan("nous sommes", "vous êtes").diem < NGUONG_NOI);
const CAU_MAU = "Il y a un œuf dans le frigo.";
for (const nghe of ["il y a un neuf dans le frigo", "il y a un oeuf dans le frigot", "il a un œuf dans frigo"])
  ca(`câu « ${nghe} » đạt`, soCauGan(CAU_MAU, nghe).diem >= NGUONG_NOI, String(soCauGan(CAU_MAU, nghe).diem));
ca("câu: « neuf » được tính là khớp « œuf »", soCauGan(CAU_MAU, "il y a un neuf dans le frigo").tu.find((t) => t.goc === "œuf")?.khop === "dung");
for (const nghe of ["il y a des œufs", "bonjour je m'appelle Paul"])
  ca(`câu « ${nghe} » KHÔNG đạt`, soCauGan(CAU_MAU, nghe).diem < NGUONG_NOI, String(soCauGan(CAU_MAU, nghe).diem));
const noi = readFileSync("src/screens/student/noiTuVung.jsx", "utf8");
// Nghe & Nói (10/12): cham-phat-am lấy điểm có lợi hơn giữa soCau và soCauGan; màn hình coi phát âm đạt từ 70 %.
const pa = readFileSync("supabase/functions/cham-phat-am/index.ts", "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
ca("cham-phat-am chấm cả bằng soCauGan", /soCauGan\(cau\.cau, chu\)/.test(pa) && /kg\.diem > k0\.diem \? kg : k0/.test(pa));
ca("soCauGan trả thua (màn Nghe & Nói đọc kq.thua)", Array.isArray(soCauGan("un œuf", "un œuf frais").thua) && soCauGan("un œuf", "un œuf frais").thua.includes("frais"));
const nn = readFileSync("src/screens/student/NgheNoi.jsx", "utf8");
ca("Nghe & Nói: phát âm đạt từ 70 %", /kieu === "phat_am" \? 0\.7 : 0\.9/.test(nn) && /nguongDat\(kieu\)\)\.length/.test(nn));
ca("noiTuVung chấm câu bằng soCauGan", /soCauGan\(cau, n\)/.test(noi));
// 10/12: đọc từ không theo thứ tự vẫn tô xanh từ đúng; thuật ngữ C2 nghe lệch vẫn đạt; nghe liên tục để không chốt giữa chừng.
{ const k = soCauGan("L'abus d'engrais azoté pollue les nappes phréatiques.", "nappes phréatiques pollue azoté engrais");
  const xanh = k.tu.filter((t) => t.khop === "dung").map((t) => t.goc);
  ca("đọc lộn thứ tự: từ đúng vẫn xanh", ["engrais", "azoté", "pollue", "nappes", "phréatiques"].every((w) => xanh.includes(w)), xanh.join(",")); }
ca("« l'engrais azoté » nghe ra « l'engrais à Zoé » thì đạt", giongAm("l'engrais azoté", "l'engrais à Zoé") >= NGUONG_NOI);
ca("« l'engrais azoté » nghe ra « les engrais azotés » thì đạt", soCauGan("l'engrais azoté", "les engrais azotés").diem >= NGUONG_NOI);
// 10/12: bộ nhận giọng cắt từ khác đi (« d'engrais » → « de grès », « labus dengrais »): vẫn phải xanh.
for (const nghe of ["l'abus de grès azoté pollue les nappes phréatiques", "labus dengrais azoté pollue les nappes phréatiques"]) {
  const k = soCauGan("L'abus d'engrais azoté pollue les nappes phréatiques.", nghe);
  ca(`« ${nghe} »: « d'engrais azoté » xanh`, ["d'", "engrais", "azoté"].every((w) => k.tu.find((t) => t.goc === w)?.khop === "dung"), k.tu.map((t) => t.goc + ":" + t.khop).join(" "));
}
ca("câu khác hẳn vẫn KHÔNG đạt (so đoạn con không quá dễ dãi)", soCauGan("L'abus d'engrais azoté pollue les nappes phréatiques.", "bonjour je m'appelle Paul").diem < NGUONG_NOI);
{ const nho = new Set(), M = "L'abus d'engrais azoté pollue les nappes phréatiques.";
  giuXanh(soCauGan(M, "l'abus d'engrais azoté"), nho);
  const sau = giuXanh(soCauGan(M, "pollue les nappes phréatiques"), nho);
  ca("từ đã xanh lần trước vẫn xanh lần sau, câu đạt nhờ gộp", sau.tu.every((t) => t.khop === "dung") && sau.diem === 1, sau.tu.map((t) => t.goc + ":" + t.khop).join(" "));
  ca("giuXanh không tô xanh từ chưa từng nói", giuXanh(soCauGan(M, "l'abus"), new Set()).tu.find((t) => t.goc === "azoté").khop === "thieu"); }
ca("từ đã xanh không mất: LuotNoi gộp mọi lần chấm", (noi.match(/giuXanh\(cham\(mau/g) || []).length === 2 && /useRef\(new Set\(\)\)/.test(noi));
ca("nhận giọng chạy liên tục, tự dừng khi im lặng", /r\.continuous = true/.test(noi) && /henDung\(/.test(noi));
ca("noiTuVung dùng giongAm và ngưỡng từ 0.7", /giongAm\(/.test(noi) && /NGUONG_TU = 0\.7/.test(noi));

console.log(`\n${dat} đạt, ${hong} hỏng`);
process.exit(hong ? 1 : 0);
