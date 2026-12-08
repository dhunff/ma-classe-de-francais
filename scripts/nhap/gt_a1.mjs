/* Giáo trình DELF A1, giai đoạn 2 (08/12/2026): bài tập Phần 0 và Chủ đề 1 dạng NHÁP.
 *
 * Câu hỏi và đáp án lấy THẲNG từ máy dựng Word (scripts/giao-trinh/nguon/*.cjs) qua
 * trich-ngu-nghia.cjs, không gõ lại; file này chỉ khai loại câu, đáp án biến thể và chỗ phải đổi dạng
 * (màn luyện tập chưa có câu `court`, nên câu trả lời ngắn là `fill` nhiều đáp án, câu trả lời dài
 * là `qcm`). Bài nghe CHƯA nhập: chưa có audio (danh sách in ra stderr).
 *
 * Nháp: kho 'assignment', tiêu đề « [NHÁP] … », giao cho `__nhap__` (học sinh không thấy), duyệt và
 * xuất bản ở /professeur/duyet-nhap (RPC xuat_ban_nhap giữ nguyên id). Id CỐ ĐỊNH (gta1…) nên khung
 * src/content/giaoTrinh/a1/index.js ghi id trước được: bài chưa xuất bản không có trong kho luyện tập
 * nên bài học coi như chỉ có phần đọc, không chặn đường đi.
 *
 * Chạy: node scripts/nhap/gt_a1.mjs > supabase/migrations/268_giao_trinh_a1_nhap.sql
 *       node scripts/nhap/gt_a1.mjs --ids   (in id theo bài học, để chép vào khung) */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { toRows } from "../../src/shared/exerciseMap.js";

const GOC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "giao-trinh");
const docNguon = (ten) => {
  const tam = path.join(os.tmpdir(), `gt-nhap-${ten}-${process.pid}.json`);
  execFileSync(process.execPath, [path.join(GOC, "trich-ngu-nghia.cjs"), path.join(GOC, "nguon", ten), tam], { stdio: ["ignore", "ignore", "inherit"] });
  const ev = JSON.parse(fs.readFileSync(tam, "utf8"));
  fs.unlinkSync(tam);
  return ev;
};
const P0 = docNguon("a1_p0.cjs");
const CD1 = docNguon("a1_cd1.cjs");

/* ── Đọc nguồn ── */
const tron = (s) => String(s ?? "").replace(/\*\*/g, "").replace(/(^|[\s(«])_(?!_)/g, "$1").replace(/(?<!_)_(?=$|[\s.,;:!?)»])/g, "").replace(/§U/g, "_").trim();
// Bài tập ngay trước khoá đáp án `k` (Chủ đề 1 ghi đáp án bằng A(k, …) ngay sau EX).
function exTruocDapAn(ev, k) {
  const i = ev.findIndex((e) => e.k === "ans" && e.key === k);
  if (i < 0) throw new Error("Không thấy đáp án " + k);
  for (let j = i - 1; j >= 0; j--) if (ev[j].k === "ex") return { ex: ev[j], dap: ev[i].x, i: j };
  throw new Error("Không thấy bài của đáp án " + k);
}
// Đoạn văn (p) ngay sau tiêu đề khớp `re`, tới khối khác.
function vanSau(ev, re) {
  const i = ev.findIndex((e) => /^h[123]$/.test(e.k) && re.test(e.x));
  if (i < 0) throw new Error("Không thấy mục " + re);
  const ra = [];
  for (let j = i + 1; j < ev.length && ev[j].k === "p"; j++) if (!/^_?Văn bản:_?$/.test(ev[j].x)) ra.push(tron(ev[j].x));
  if (!ra.length) throw new Error("Mục rỗng " + re);
  return ra;
}
const hoiThoaiSau = (ev, re) => {
  const i = ev.findIndex((e) => e.k === "h2" && re.test(e.x));
  const d = ev[i + 1];
  if (d?.k !== "dlg") throw new Error("Không thấy hội thoại " + re);
  return d.lines.map((l) => tron(l));
};
// « 1. a • 2. b » hoặc « 1B • 2B » hoặc « 1 F (ghi chú) » → [{ v, chu }]
const dapAn = (s) => s.split(" • ").map((x) => {
  const m = x.trim().replace(/^\d+\s*\.?\s*/, "").match(/^(.*?)(?:\s*\((.*)\))?$/);
  return { v: m[1].trim(), chu: m[2] ? m[2].trim() : "" };
});
const abcTach = (s) => {
  const phan = s.split(/\s+(?=[A-C]\.\s)/);
  return { de: phan[0].trim(), pa: phan.slice(1).map((p) => p.replace(/^[A-C]\.\s*/, "").trim()) };
};

/* ── Dựng câu ── */
let exId = "", soCau = 0;
const qid = () => `${exId}q${String(++soCau).padStart(2, "0")}`;
const loiGiai = (dung, chu) => (chu ? `Đáp án: ${dung}. ${chu.charAt(0).toUpperCase()}${chu.slice(1)}.` : `Đáp án: ${dung}.`);
const qcm = (prompt, options, dung, giai) => {
  const answer = typeof dung === "number" ? dung : options.indexOf(dung);
  if (answer < 0 || answer >= options.length) throw new Error(`QCM sai đáp án: ${prompt} / ${dung}`);
  return { id: qid(), type: "qcm", prompt, options, answer, explanation: giai ?? loiGiai(options[answer]) };
};
// Câu tự viết (hội thoại, đọc hiểu) ghi đáp án đúng ở vị trí đầu: xoay phương án theo id câu cho cố định.
const qcmXoay = (prompt, options, dung) => {
  const id = `${exId}q${String(soCau + 1).padStart(2, "0")}`;
  const k = [...id].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7) % options.length;
  const o = [...options.slice(k), ...options.slice(0, k)];
  return qcm(prompt, o, options[dung]);
};
const dien = (prompt, accepted, giai) => {
  // Chính tả 1990 nối gạch mọi số ghép: nhận cả « vingt-et-un » bên cạnh « vingt et un ».
  const them = accepted.flatMap((x) => (/\b(vingt|trente|quarante|cinquante|soixante) et (un|une|onze)\b/i.test(x) ? [x.replace(/\b(vingt|trente|quarante|cinquante|soixante) et (un|une|onze)\b/gi, "$1-et-$2")] : []));
  const ds = [...new Set([...accepted, ...them].map((x) => x.trim()).filter(Boolean))];
  if (!ds.length) throw new Error("Điền thiếu đáp án: " + prompt);
  if (ds.some((x) => x.includes("|"))) throw new Error("Đáp án có « | »: " + prompt);
  return { id: qid(), type: "fill", prompt, accepted: ds.join("|"), explanation: giai ?? loiGiai(ds[0]) };
};
const viet = (prompt, model) => ({ id: qid(), type: "open", prompt, ...(model ? { model } : {}) });
const phieu = (prompt, nhan, model) => ({ id: qid(), type: "formulaire", prompt, champs: nhan.map((t, i) => ({ id: `${exId}c${i + 1}`, nhan: t })), ...(model ? { model } : {}) });
const ghep = (prompt, items, choix, dap) => {
  const I = items.map((texte, i) => ({ id: `${exId}i${i + 1}`, texte }));
  const C = choix.map((texte, i) => ({ id: `${exId}k${i + 1}`, texte }));
  return { id: qid(), type: "apparier", prompt, items: I, choix: C, answers: Object.fromEntries(I.map((x, k) => [x.id, C[dap[k]].id])) };
};

/* Bài tách từ một EX theo kiểu chung. */
const tuEx = {
  // « Câu A. x  B. y  C. z » + đáp án chữ cái
  abc: (ex, dap) => ex.items.map((it, i) => { const { de, pa } = abcTach(tron(it)); const d = dapAn(dap)[i]; return qcm(de, pa, "ABC".indexOf(d.v.charAt(0)), loiGiai(pa["ABC".indexOf(d.v.charAt(0))], d.chu)); }),
  // « (a / b) ___ » + đáp án là một phương án
  chon: (ex, dap) => ex.items.map((it, i) => {
    const s = tron(it);
    const m = s.match(/\(([^()]*\/[^()]*)\)/);
    if (!m) throw new Error("Không thấy (a / b): " + s);
    const pa = m[1].split("/").map((x) => x.trim());
    let de = s.replace(m[0], "").replace(/\s{2,}/g, " ").trim();
    if (!de.includes("___")) de = de.replace(/^(.*?)(\s)/, "$1 ___$2");
    const d = dapAn(dap)[i];
    return qcm(de, pa, d.v, loiGiai(d.v, d.chu));
  }),
  // điền: đáp án có thể có biến thể « a / b »; câu « … → X ___ » nhận cả câu đầy đủ lẫn phần sau X
  dien: (ex, dap, them = {}) => ex.items.map((it, i) => {
    const s = tron(it);
    const d = dapAn(dap)[i];
    const bien = d.v.split(" / ").map((x) => x.trim());
    const ds = [...bien];
    const m = s.match(/→\s*(.*?)\s*___\s*(.*)$/);
    for (const b of bien) {
      if (m && m[1] && b.toLowerCase().startsWith(m[1].toLowerCase() + " ")) ds.push(b.slice(m[1].length).trim());
      if (m && m[1] && m[1].endsWith("'") && b.toLowerCase().startsWith(m[1].toLowerCase())) ds.push(b.slice(m[1].length).trim());
      if (m && m[1] && !b.toLowerCase().startsWith(m[1].toLowerCase())) ds.push(`${m[1]} ${b}`);
      if (m && m[2]) ds.push(b.replace(new RegExp("\\s*" + m[2].replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\s*$"), ""));
    }
    ds.push(...(them[i + 1] || []));
    return dien(s, ds.map((x) => x.replace(/\s*[.]$/, "")), loiGiai(bien[0], d.chu));
  }),
};

/* ── Danh sách bài ──
 * { id, bai (mã bài học), dt (TP|JR), ten, consigne, van (readingText), cau() } */
const BAI = [];
const them = (b) => { exId = b.id; soCau = 0; BAI.push({ ...b, questions: b.cau() }); };
const lay = (k) => exTruocDapAn(CD1, k);
const CHUA_AUDIO = [];

/* ===== PHẦN 0 ===== */
const exP0 = P0.filter((e) => e.k === "ex" && e.instr && e.items.length);
const dP0 = Object.fromEntries(P0.filter((e) => e.k === "ans0").map((e) => [e.key, e.x]));
const P0EX = (n) => exP0.find((e) => e === exP0[n - 1]);
const DS = "Đúng (vrai)", SAI = "Sai (faux)";
them({ id: "gta1p0bn1", bai: "a1-p0-delf-la-gi", ten: "DELF là gì? Đúng hay sai", consigne: "Đọc từng câu, chọn Đúng hoặc Sai.",
  cau: () => P0EX(1).items.map((it, i) => { const d = dapAn(dP0["Bài nhỏ 1"])[i]; return qcm(tron(it), [DS, SAI], d.v === "V" ? 0 : 1, loiGiai(d.v === "V" ? "Đúng" : "Sai", d.chu)); }) });
them({ id: "gta1p0bn2", bai: "a1-p0-cau-truc", ten: "Cấu trúc đề: điền số", consigne: "Điền số thích hợp (viết bằng chữ số).",
  cau: () => [
    dien("Đề DELF A1 có ___ phần thi.", ["4", "bốn"]), dien("Tổng điểm của đề DELF A1 là ___ điểm.", ["100"]),
    dien("Mỗi bài nghe được nghe ___ lần.", ["2", "hai"]), dien("Bài Đọc hiểu kéo dài ___ phút.", ["30"]),
    dien("Bài Viết số 2 cần tối thiểu ___ từ.", ["40"]), dien("Bài 1 phần Viết được ___ điểm.", ["10"]), dien("Mỗi ô của bài 1 phần Viết được ___ điểm.", ["1", "một"]),
    dien("Thời gian chuẩn bị bài Nói là ___ phút.", ["10"]), dien("Ở bài Nghe số 4, có ___ tình huống.", ["5", "năm"]), dien("Ở bài Nghe số 4, có ___ hình.", ["6", "sáu"]),
    dien("Phần thi Nói kéo dài khoảng 5 đến ___ phút.", ["7", "bảy"]),
  ] });
them({ id: "gta1p0bn3", bai: "a1-p0-cham-diem", ten: "Đậu hay trượt?", consigne: "Tính tổng điểm (viết bằng chữ số, dùng dấu phẩy cho số lẻ) rồi chọn kết quả.",
  cau: () => {
    // Đáp án nguồn « 52, đậu • 65, trượt (…) • 49,5, trượt (…) • 50, đậu » có dấu phẩy thập phân nên tách tay.
    const kq = [["52", "Đậu", ""], ["65", "Trượt", "Nói chỉ được 4, dưới mức tối thiểu 5/25"], ["49,5", "Trượt", "Thiếu 0,5 điểm để đủ 50"], ["50", "Đậu", ""]];
    if (P0EX(3).items.length !== kq.length) throw new Error("Bài nhỏ 3 đổi số câu");
    return P0EX(3).items.flatMap((it, i) => [
      dien(`${tron(it)}. Tổng điểm: ___`, [kq[i][0], kq[i][0].replace(",", ".")]),
      qcm(`${tron(it)}. Kết quả?`, ["Đậu", "Trượt"], kq[i][1], loiGiai(kq[i][1], kq[i][2])),
    ]);
  } });
{
  const loai = ["giờ", "ngày", "nơi", "vật", "người", "số (giá)", "số", "cách thức (phương tiện)"];
  const nhieu = [["ngày", "nơi"], ["giờ", "người"], ["người", "số"], ["nơi", "người"], ["vật", "giờ"], ["ngày", "nơi"], ["người", "giờ"], ["nơi", "vật"]];
  const tuHoi = ["À quelle heure", "Quel jour", "Où", "Qu'est-ce que", "Avec qui", "Combien", "Quel est le numéro", "Comment"];
  them({ id: "gta1p0bn4", bai: "a1-p0-de-mau", ten: "Từ hỏi và loại thông tin", consigne: "Câu hỏi này đòi loại thông tin gì? Chọn đáp án đúng.",
    cau: () => P0EX(4).items.map((it, i) => qcm(tron(it), [loai[i], ...nhieu[i]].sort((a, b) => a.localeCompare(b, "vi")), loai[i], `Đáp án: ${loai[i]}. Từ hỏi « ${tuHoi[i]} ».`)) });
}
{
  const dung = dapAn(dP0["Bài nhỏ 5"]).map((d) => d.v);
  them({ id: "gta1p0bn5", bai: "a1-p0-sinh-ton", ten: "Hiểu lời dẫn đề", consigne: "Lời dẫn này yêu cầu em làm gì? Chọn nghĩa đúng.",
    cau: () => P0EX(5).items.map((it, i) => qcm(tron(it), [dung[i], dung[(i + 3) % 8], dung[(i + 5) % 8]].sort((a, b) => a.localeCompare(b, "vi")), dung[i])) });
}
/* Bài xếp lớp: 30 câu Từ vựng, Ngữ pháp, Đọc. Phần Nghe (câu 31 đến 40) chờ audio. */
{
  const bangDap = P0.find((e) => e.k === "table" && e.head[0] === "Phần" && e.head[1] === "Đáp án").rows;
  const dTv = dapAn(bangDap[0][1]), dNp = dapAn(bangDap[1][1]);
  const exTv = P0.find((e) => e.k === "ex" && /Chọn đáp án đúng: A, B hoặc C/.test(e.instr || ""));
  const exNp = P0.find((e) => e.k === "ex" && e.items[0]?.startsWith("Je ___ étudiante"));
  const exDoc = P0.find((e) => e.k === "ex" && e.items[0]?.startsWith("Qui écrit le message"));
  const abcVoi = (ex, ds) => ex.items.map((it, i) => { const { de, pa } = abcTach(tron(it)); const k = "ABC".indexOf(ds[i].v.trim().charAt(0)); return qcm(de, pa, k, loiGiai(pa[k], ds[i].chu)); });
  const DOC = { 3: ["Julie", "de Julie", "C'est l'anniversaire de Julie", "Julie, la sœur de Léa", "la sœur de Léa", "de la sœur de Léa"], 4: ["15 ans", "quinze ans", "Elle a 15 ans", "Elle a quinze ans"],
    5: ["samedi", "le samedi", "C'est samedi"], 6: ["19 heures", "19 h", "19h", "à 19 heures", "à 19 h", "à 19h"], 8: ["des boissons", "les boissons", "boissons", "Il doit apporter des boissons"],
    9: ["le bus 24", "bus 24", "24", "le 24", "Il faut prendre le bus 24"], 10: ["avant jeudi", "jeudi", "Il doit répondre avant jeudi"] };
  them({ id: "gta1p0xl", bai: "a1-p0-xep-lop", ten: "Bài kiểm tra xếp lớp", consigne: "Làm một mạch, không xem lại bài học. Kết quả cho biết nên bắt đầu từ chủ đề nào. Phần Nghe sẽ được thêm khi có audio.",
    van: vanSau(P0, /^8\.3/).map((p) => `<p>${p}</p>`).join(""),
    cau: () => [...abcVoi(exTv, dTv), ...abcVoi(exNp, dNp),
      ...exDoc.items.map((it, i) => { const s = tron(it); if (/\sA\.\s/.test(s)) { const { de, pa } = abcTach(s); const k = { 1: 1, 2: 0, 7: 1 }[i + 1]; return qcm(`(Văn bản) ${de}`, pa, k); } return dien(`(Văn bản) ${s}`, DOC[i + 1]); })] });
  CHUA_AUDIO.push("gta1p0xl: phần Nghe câu 31 đến 40 (bản chép lời ở mục 8.5 Phần 0)");
}

/* ===== CHỦ ĐỀ 1 ===== */
const CD = "Se présenter";
const bt = (k, id, bai, ten, kieu, o = {}) => { const { ex, dap } = lay(k); them({ id, bai, ten: `${CD} · ${ten}`, consigne: o.consigne ?? tron(ex.instr || ""), dt: o.dt, van: o.van, timeLimit: o.timeLimit, cau: () => (typeof kieu === "function" ? kieu(ex, dap) : tuEx[kieu](ex, dap, o.them)) }); };

bt("Kiểm tra đầu vào", "gta1cd1dauvao", "a1-cd1-khoi-dong", "Bạn đã biết gì?", "abc", { consigne: "Chọn đáp án đúng. Làm lại bài này trước bài kiểm tra cuối chủ đề để so sánh." });
bt("TV1", "gta1cd1tv1", "a1-cd1-tv-chao-hoi", "Nối lời chào với tình huống", (ex, dap) => {
  const i = CD1.indexOf(ex);
  const choix = tron(CD1[i + 1].x).replace(/^Đáp án để chọn:\s*/, "").split(" • ").map((x) => x.replace(/^[a-h]\.\s*/, ""));
  const dap1 = dap.split(" • ").map((x) => "abcdefgh".indexOf(x.trim().slice(-1)));
  return [ghep("Nối mỗi tình huống với lời chào phù hợp.", ex.items.map((s) => tron(s).replace(/\s*→\s*___$/, "")), choix, dap1)];
}, { consigne: "Associez." });
bt("TV6", "gta1cd1tv6", "a1-cd1-tv-lich-su", "Tu hay vous?", (ex, dap) => ex.items.map((it, i) => { const d = dapAn(dap)[i]; return qcm(tron(it).replace(/:\s*___$/, ""), ["tu", "vous"], d.v, loiGiai(d.v, d.chu)); }));
bt("TV4", "gta1cd1tv4", "a1-cd1-tv-so", "Viết số bằng chữ", (ex, dap) => ex.items.map((it, i) => dien(`${tron(it)} = ___`, [dapAn(dap)[i].v])));
bt("TV5", "gta1cd1tv5", "a1-cd1-tv-quoc-gia", "Quốc gia và quốc tịch", "dien");
bt("TV7", "gta1cd1tv7", "a1-cd1-tv-nghe-nghiep", "Giống cái của nghề nghiệp", "dien", { dt: "TP" });
bt("TV8", "gta1cd1tv8", "a1-cd1-tv-phieu", "Tôi là ai?", (ex, dap) => [viet("Viết 6 câu về bạn: tên, tuổi, quốc tịch, thành phố, nghề nghiệp hoặc lớp, ngôn ngữ.", tron(dap).replace(/^Bài mở\.\s*Ví dụ:\s*/, ""))]);

bt("NP1.1", "gta1cd1np11", "a1-cd1-np-dai-tu", "Chọn đại từ đúng", "chon");
bt("NP1.2", "gta1cd1np12", "a1-cd1-np-dai-tu", "Điền đại từ chủ ngữ", (ex, dap) => ex.items.map((it, i) => { const d = dapAn(dap)[i]; return dien(tron(it), [d.v], loiGiai(d.v, d.chu)); }));
bt("NP1.3", "gta1cd1np13", "a1-cd1-np-dai-tu", "Thay danh từ bằng đại từ", "dien");
bt("NP1.4", "gta1cd1np14", "a1-cd1-np-dai-tu", "Giới thiệu người trong lớp", (ex, dap) => {
  const goiY = dapAn(tron(dap).replace(/^Gợi ý:\s*/, "")).map((d) => d.v);
  return ["Lucas (Brésil)", "Aiko (Japon)", "Minh (Vietnam)", "Sara et Lina (Maroc)", "Lucas, Aiko, Minh, Sara et Lina (la même classe)"].map((n, i) => viet(`${n}: viết một câu với il, elle, ils hoặc elles.`, goiY[i]));
}, { consigne: "Một lớp học quốc tế có năm người: Lucas (Brésil), Aiko (Japon), Minh (Vietnam), Sara et Lina (Maroc). Viết một câu cho mỗi người với il, elle, ils hoặc elles." });

bt("NP2.1", "gta1cd1np21", "a1-cd1-np-etre-avoir", "Chọn être hay avoir", "chon");
bt("NP2.2", "gta1cd1np22", "a1-cd1-np-etre-avoir", "Chia être, avoir, s'appeler", (ex, dap) => ex.items.map((it, i) => dien(tron(it), [dapAn(dap)[i].v])));
bt("NP2.3", "gta1cd1np23", "a1-cd1-np-etre-avoir", "Số ít và số nhiều", "dien");
bt("NP2.4", "gta1cd1np24", "a1-cd1-np-etre-avoir", "Viết hồ sơ", (ex, dap) => ex.items.map((it, i) => viet(tron(it), dapAn(dap)[i].v)));

bt("NP3.2", "gta1cd1np32", "a1-cd1-np-er", "Chia động từ -er", (ex, dap) => ex.items.map((it, i) => dien(tron(it), [dapAn(dap)[i].v])));
bt("NP3.3", "gta1cd1np33", "a1-cd1-np-er", "Đổi chủ ngữ", "dien");
bt("NP3.4", "gta1cd1np34", "a1-cd1-np-er", "Trả lời bài đăng của Tuan", (ex, dap) => [viet(tron(ex.instr), tron(dap).replace(/^Bài mẫu:\s*/, ""))],
  { consigne: "Đọc bài đăng của Tuan rồi viết câu trả lời.", van: `<p>${vanSau(CD1, /^a\) Văn bản dẫn nhập: bài đăng/)[0]}</p>` });

bt("NP4.1", "gta1cd1np41", "a1-cd1-np-giong", "Nam hay nữ?", (ex, dap) => {
  const pa = ["Un homme (H)", "Une femme (F)", "On ne sait pas (?)"];
  return ex.items.map((it, i) => { const v = dapAn(dap)[i].v; return qcm(tron(it), pa, { H: 0, F: 1, "?": 2 }[v]); });
});
bt("NP4.2", "gta1cd1np42", "a1-cd1-np-giong", "Chọn dạng giống đực, giống cái", "chon");
bt("NP4.3", "gta1cd1np43", "a1-cd1-np-giong", "Viết lại ở giống cái", "dien");
bt("NP4.4", "gta1cd1np44", "a1-cd1-np-giong", "Người nổi tiếng", (ex) => [1, 2, 3, 4].map((n) => viet(`Người thứ ${n}: tên, quốc tịch, nghề nghiệp.`)),
  { consigne: "Chọn 4 người nổi tiếng (2 nam, 2 nữ). Viết tên, quốc tịch và nghề nghiệp. Ví dụ: Zinédine Zidane est français, il est entraîneur de football." });

bt("NP5.2", "gta1cd1np52", "a1-cd1-np-cau-hoi", "Quel, quelle, quels, quelles", (ex, dap) => ex.items.map((it, i) => dien(tron(it), [dapAn(dap)[i].v])));
bt("NP5.3", "gta1cd1np53", "a1-cd1-np-cau-hoi", "à, en, au, aux", (ex, dap) => ex.items.map((it, i) => dien(tron(it), [dapAn(dap)[i].v])));
bt("NP5.4", "gta1cd1np54", "a1-cd1-np-cau-hoi", "Tìm câu hỏi", "dien", { them: {
  1: ["Vous vous appelez comment ?", "Comment est-ce que vous vous appelez ?"], 2: ["Vous avez quel âge ?"], 3: ["Vous êtes de quelle nationalité ?"], 4: ["Où est-ce que vous habitez ?"],
  5: ["Quelle est votre profession", "Vous faites quoi dans la vie ?"], 6: ["Vous parlez quelles langues ?"], 7: ["Quel est votre numéro ?", "Votre numéro de téléphone ?"],
  8: ["Vous êtes mariée ?", "Êtes-vous mariée ?"], 9: ["Quelle est votre adresse mail ?", "Quel est votre e-mail ?", "Votre adresse e-mail ?"], 10: ["D'où êtes-vous ?", "Vous venez d'où ?", "D'où venez-vous ?"] } });
bt("NP5.5", "gta1cd1np55", "a1-cd1-np-cau-hoi", "Chuẩn bị câu hỏi phỏng vấn", (ex, dap) => [viet("Viết 8 câu hỏi khác nhau để phỏng vấn một người mới quen (dùng tu nếu bạn học bản Junior, vous nếu bạn học bản tout public). Ít nhất 2 câu dùng est-ce que.")],
  { consigne: "Préparez 8 questions différentes." });

/* Giao tiếp: câu hỏi hiểu hội thoại. Trả lời ngắn = điền nhiều đáp án; trả lời cả câu = trắc nghiệm. */
const ht = (k, id, re, ten, dt, cau) => bt(k, id, "a1-cd1-giao-tiep", ten, () => cau, { dt, consigne: "Đọc hội thoại rồi trả lời.", van: hoiThoaiSau(CD1, re).map((l) => `<p>${l}</p>`).join("") });
exId = "gta1cd1ht41"; soCau = 0;
ht("HT 4.1", "gta1cd1ht41", /^4\.1/, "Hội thoại: đăng ký khoá học", "TP", [
  qcmXoay("Hoa veut faire quoi ?", ["Elle veut s'inscrire au cours de français débutant.", "Elle veut travailler à l'école.", "Elle veut acheter un livre de français."], 0),
  dien("Quelle est sa nationalité ?", ["vietnamienne", "Elle est vietnamienne"]), dien("Où est-ce qu'elle habite maintenant ?", ["À Paris", "Paris", "Elle habite à Paris"]),
  dien("Quelle est sa profession ?", ["infirmière", "Elle est infirmière"]), dien("Le cours commence quel jour ?", ["Lundi", "le lundi", "Le cours commence lundi"])]);
exId = "gta1cd1ht42"; soCau = 0;
ht("HT 4.2", "gta1cd1ht42", /^4\.2/, "Hội thoại: đồng nghiệp mới", "TP", [
  qcmXoay("Minh est chinois ?", ["Non, il est vietnamien.", "Oui, il est chinois.", "Non, il est japonais."], 0),
  dien("Il est de quelle ville ?", ["De Huế", "Huế", "Hue", "De Hue", "Il est de Huế"]), dien("Quelle est la profession de Julien ?", ["comptable", "Il est comptable"]),
  dien("Depuis combien de temps Minh étudie le français ?", ["Depuis deux ans", "deux ans", "2 ans", "depuis 2 ans"]), dien("Où habite Minh ?", ["À Villeurbanne", "Villeurbanne", "Il habite à Villeurbanne"])]);
exId = "gta1cd1ht43"; soCau = 0;
ht("HT 4.3", "gta1cd1ht43", /^4\.3/, "Hội thoại: ngày đầu ở trường", "JR", [
  dien("An est dans quelle classe ?", ["En quatrième B", "quatrième B", "4e B", "en 4e B", "Il est en quatrième B", "Elle est en quatrième B"]),
  dien("Comment s'écrit son prénom ?", ["A-N", "AN", "A N", "A, N"]), dien("Quel âge a Léa ?", ["Treize ans", "13 ans", "Elle a treize ans", "Elle a 13 ans"]),
  qcmXoay("Quelles langues parle An ?", ["Vietnamien, anglais et un peu français.", "Vietnamien et français.", "Anglais et un peu vietnamien."], 0),
  dien("Quelle est la matière préférée de Léa ?", ["Le dessin", "dessin", "C'est le dessin"])]);
exId = "gta1cd1ht44"; soCau = 0;
ht("HT 4.4", "gta1cd1ht44", /^4\.4/, "Hội thoại: trại hè", "JR", [
  dien("Tom a quel âge ?", ["Quatorze ans", "14 ans", "Il a quatorze ans", "Il a 14 ans"]), dien("Quelle est la nationalité de Tom ?", ["belge", "Il est belge"]),
  qcmXoay("Où habite Mai ?", ["En France, à Lille.", "En Belgique, à Bruxelles.", "Au Vietnam, à Hanoï."], 0),
  dien("Mai est dans quelle classe ?", ["En seconde", "seconde", "Elle est en seconde", "en 2de"]), dien("Quel sport aime Mai ?", ["La natation", "natation", "Elle aime la natation"])]);

/* Đọc hiểu theo chủ đề */
const dh = (k, id, re, ten, dt, cau) => bt(k, id, "a1-cd1-doc-hieu", ten, () => cau, { dt, consigne: "Đọc văn bản rồi trả lời.", van: vanSau(CD1, re).map((p) => `<p>${p}</p>`).join("") });
exId = "gta1cd1dh61"; soCau = 0;
dh("ĐH 6.1", "gta1cd1dh61", /^6\.1/, "Đọc: câu lạc bộ Tandem", undefined, [
  dien("Clara est de quelle nationalité ?", ["Française", "Elle est française"]), dien("Depuis combien de temps elle habite à Hanoï ?", ["Depuis un an", "un an", "1 an", "depuis 1 an"]),
  qcmXoay("Où travaille Clara ?", ["Dans un hôpital", "Dans une école", "Dans une banque"], 1), dien("Quelle langue Clara veut pratiquer ?", ["Le vietnamien", "vietnamien"]),
  dien("Quelle est la profession de Duc ?", ["ingénieur", "Il est ingénieur"]), qcmXoay("Pourquoi Duc étudie le français ?", ["Pour travailler au Canada.", "Pour habiter en France.", "Pour parler avec Clara."], 0),
  qcmXoay("Clara et Duc peuvent se rencontrer quel jour ? Pourquoi ?", ["Le samedi : Clara cherche un partenaire le samedi matin et Duc est libre le samedi.", "Le dimanche : Clara et Duc sont libres le dimanche.", "Le lundi : Duc travaille le samedi."], 0)]);
exId = "gta1cd1dh62tp"; soCau = 0;
dh("ĐH 6.2 [TP]", "gta1cd1dh62tp", /^6\.2 \[TP\]/, "Đọc: email gửi gia đình nhận nuôi", "TP", [
  qcmXoay("Qui écrit le message ?", ["Le Thi Thao, une étudiante vietnamienne.", "La famille Durand.", "Le professeur de Thao."], 0),
  dien("Quel âge a Thao ?", ["Vingt et un ans", "21 ans", "Elle a vingt et un ans", "Elle a 21 ans"]), dien("Avec qui elle habite au Vietnam ?", ["Avec ses parents", "ses parents"]),
  dien("Qu'est-ce qu'elle étudie ?", ["Le tourisme", "tourisme", "Elle étudie le tourisme"]), qcmXoay("Elle aime quoi ?", ["La cuisine et la musique.", "Le sport et les voyages.", "Le cinéma et la danse."], 0),
  dien("Elle arrive à Montpellier quand ?", ["Le 3 septembre", "3 septembre", "le trois septembre"]), dien("Le cours de français dure combien de temps ?", ["Trois mois", "3 mois"])]);
exId = "gta1cd1dh62jr"; soCau = 0;
dh("ĐH 6.2 [JR]", "gta1cd1dh62jr", /^6\.2 \[JR\]/, "Đọc: email gửi bạn trao đổi thư", "JR", [
  qcmXoay("Bao écrit à Lucas pourquoi ?", ["Pour l'inviter", "Pour se présenter", "Pour le remercier"], 1), dien("Où se trouve Huế ?", ["Au centre du Vietnam", "centre du Vietnam", "au centre"]),
  dien("Bao est dans quelle classe ?", ["En quatrième", "quatrième", "4e", "en 4e", "Il est en quatrième"]), dien("Quelle matière Bao n'aime pas beaucoup ?", ["L'histoire", "histoire"]),
  dien("Depuis quand il étudie le français ?", ["Depuis un an", "un an", "1 an"]), qcmXoay("Quels sont ses loisirs ?", ["Le basket et les jeux vidéo.", "Le football et la musique.", "Le dessin et la natation."], 0),
  qcmXoay("Bao pose quelles questions à Lucas ?", ["Tu as quel âge ? Tu aimes quel sport ?", "Tu habites où ? Tu parles anglais ?", "Comment tu t'appelles ? Tu es en quelle classe ?"], 0)]);

/* Luyện dạng đề: Nói phần 1 (ghi âm), Viết bài 1 (điền phiếu). */
{
  const boHoi = (re) => { const i = CD1.findIndex((e) => e.k === "h3" && re.test(e.x)); const ds = []; for (let j = i + 1; CD1[j]?.k === "n"; j++) ds.push(tron(CD1[j].x)); if (ds.length !== 10) throw new Error("Bộ câu hỏi lệch " + re); return ds; };
  const noi = (id, ten, dt, ds) => them({ id, bai: "a1-cd1-de-noi-1", dt, ghiAm: true, ten: `${CD} · ${ten}`, consigne: "Đọc câu hỏi của giám khảo, ghi âm câu trả lời: nói thành câu trọn vẹn, thêm một chi tiết nhỏ.", cau: () => ds.map((q) => viet(q)) });
  noi("gta1cd1noi1tp", "Entretien dirigé: câu hỏi vous", "TP", boHoi(/^d\) Bộ câu hỏi 1/));
  noi("gta1cd1noi1jr", "Entretien dirigé: câu hỏi tu", "JR", boHoi(/^Bộ câu hỏi 2/));
  noi("gta1cd1noi3", "Entretien dirigé: câu hỏi bất ngờ", undefined, boHoi(/^Bộ câu hỏi 3/));
}
{
  const fiche = (re) => { const i = CD1.findIndex((e) => e.k === "h3" && re.test(e.x)); const de = tron(CD1[i + 1].x).replace(/^Đề:\s*/, ""); const t = CD1[i + 2]; if (t.k !== "table") throw new Error("Phiếu lệch " + re); return { de, nhan: t.rows.map((r) => tron(r[0])) }; };
  const mau = (() => { const t = CD1.find((e) => e.k === "table" && e.head[1] === "Bài mẫu tốt"); return t.rows.map((r) => `${tron(r[0])}: ${tron(r[1])}`).join(" • "); })();
  const vietPhieu = (id, ten, dt, re, model) => { const f = fiche(re); them({ id, bai: "a1-cd1-de-viet-1", dt, ten: `${CD} · ${ten}`, consigne: f.de, cau: () => [phieu("Điền phiếu (họ viết in hoa, quốc tịch hợp giống, mục cuối là một câu có động từ).", f.nhan, model)] }); };
  vietPhieu("gta1cd1phieu1", "Phiếu đăng ký khoá học", "TP", /^Phiếu 1/, mau);
  vietPhieu("gta1cd1phieu2", "Phiếu làm thẻ thư viện", "TP", /^Phiếu 2/);
  vietPhieu("gta1cd1phieu3", "Phiếu câu lạc bộ ở trường", "JR", /^Phiếu 3/);
  vietPhieu("gta1cd1phieu4", "Phiếu đăng ký trại hè", "JR", /^Phiếu 4/);
}

/* Bài kiểm tra cuối chủ đề: phần A, B, C, E (25 phút). Phần D (nghe) chờ audio. */
{
  const A = lay("KT A"), B = lay("KT B"), C = lay("KT C");
  const dA = dapAn(A.dap);
  const themA = { 8: ["Vous pouvez répéter ?", "Pouvez-vous répéter ?", "Vous pouvez répéter, s'il vous plaît ?", "Pardon, vous pouvez répéter, s'il vous plaît ?", "Pardon, pouvez-vous répéter ?"], 9: ["Allemagne"], 10: ["infirmière"] };
  const dB = dapAn(B.dap);
  them({ id: "gta1cd1kt", bai: "a1-cd1-kiem-tra", ten: `${CD} · Bài kiểm tra cuối chủ đề`, timeLimit: 25,
    consigne: "Bốn phần: Từ vựng, Ngữ pháp, Đọc (văn bản bên trên), Viết. Đạt từ 50% thì sang Chủ đề 2.",
    van: `<p><strong>Phần C.</strong> ${vanSau(CD1, /^Phần C/)[0]}</p>`,
    cau: () => [
      ...A.ex.items.map((it, i) => dien(`Từ vựng. ${tron(it).replace(/\s*=\s*___$/, " = ___")}`, [dA[i].v, ...(themA[i + 1] || [])])),
      ...B.ex.items.flatMap((it, i) => {
        const s = tron(it);
        if (i === 3) return [dien("Ngữ pháp. Ils ___ (habiter) au Canada.", ["habitent"]), dien("Ngữ pháp. Ils habitent ___ Canada.", ["au"])];
        return [dien(`Ngữ pháp. ${s}`, [dB[i].v])];
      }),
      ...C.ex.items.map((it, i) => { const d = dapAn(C.dap)[i]; const dung = /^Vrai/.test(d.v); return qcm(`Đọc. ${tron(it)}`, ["Vrai", "Faux"], dung ? 0 : 1, dung ? "Đáp án: Vrai." : `Đáp án: Faux. ${d.v.replace(/^Faux,\s*/, "").replace(/^./, (c) => c.toUpperCase())}${d.chu ? ` (${d.chu})` : ""}`); }),
      phieu("Viết. Vous vous inscrivez à un club de sport. Complétez la fiche.", ["Nom", "Prénom", "Nationalité", "Âge", "Ville", "Profession ou classe"]),
    ] });
  CHUA_AUDIO.push("gta1cd1kt: phần D (nghe, 4 điểm) chờ audio CD1-TEST-01");
}
for (const [k, ma] of [["TV2", "CD1-VOC-02"], ["TV3", "CD1-VOC-03"], ["NP3.1", "CD1-GR-01"], ["NP5.1", "CD1-GR-02"], ["NA1", "CD1-PHON-01"], ["CO1", "CD1-CO-01"], ["CO2", "CD1-CO-02"], ["CO3", "CD1-CO-03"]]) CHUA_AUDIO.push(`${k}: chờ audio ${ma}`);

/* ── Tự kiểm ── */
const loi = [];
const tenDaGap = new Set(), idDaGap = new Set();
const KHUNG = await import("../../src/content/giaoTrinh/a1/index.js");
const maBai = new Map(KHUNG.moiBai().map((b) => [b.ma, b]));
for (const b of BAI) {
  if (idDaGap.has(b.id)) loi.push("Trùng id " + b.id); idDaGap.add(b.id);
  if (tenDaGap.has(b.ten)) loi.push("Trùng tên " + b.ten); tenDaGap.add(b.ten);
  if (!/^gta1[a-z0-9]+$/.test(b.id)) loi.push("Id lạ " + b.id);
  const bh = maBai.get(b.bai);
  if (!bh) loi.push(`${b.id}: không có bài học ${b.bai}`);
  else if (bh.doiTuong && b.dt && bh.doiTuong !== b.dt) loi.push(`${b.id}: đối tượng ${b.dt} khác bài học ${bh.doiTuong}`);
  if (!b.questions.length) loi.push(b.id + ": không có câu");
  if (JSON.stringify(b).includes("—")) loi.push(b.id + ": có « — »");
  if (/\[(HÌNH|AUDIO)/.test(JSON.stringify(b))) loi.push(b.id + ": lọt [HÌNH]/[AUDIO]");
  if (b.ghiAm && b.questions.some((q) => q.type !== "open")) loi.push(b.id + ": bài ghi âm có câu không phải open");
  for (const q of b.questions) {
    if (!q.prompt) loi.push(`${q.id}: thiếu đề`);
    if (q.type === "qcm" && (new Set(q.options).size !== q.options.length || q.options.length < 2)) loi.push(`${q.id}: phương án trùng hoặc thiếu`);
    if (q.type === "fill" && !q.prompt.includes("___") && !/\?\s*$/.test(q.prompt)) loi.push(`${q.id}: câu điền không có chỗ trống: ${q.prompt}`);
  }
}
const qcmDs = BAI.flatMap((b) => b.questions.filter((q) => q.type === "qcm" && q.options.length === 3));
const viTri = [0, 1, 2].map((k) => qcmDs.filter((q) => q.answer === k).length);
if (loi.length) { console.error(loi.join("\n")); process.exit(1); }

if (process.argv.includes("--xem")) {
  // Bản đọc soát: mỗi câu một dòng.
  for (const b of BAI) {
    console.log(`\n## ${b.id} [${b.bai}${b.dt ? " " + b.dt : ""}] ${b.ten}\n   ${b.consigne || ""}`);
    if (b.van) console.log(`   (văn bản: ${b.van.replace(/<[^>]+>/g, " ").slice(0, 90)}…)`);
    for (const q of b.questions) console.log(`   ${q.id.slice(-3)} ${q.type}: ${q.prompt}${q.options ? "  [" + q.options.map((o, i) => (i === q.answer ? "*" : "") + o).join(" | ") + "]" : ""}${q.accepted ? "  = " + q.accepted : ""}${q.model ? "  ~ " + String(q.model).slice(0, 70) : ""}${q.champs ? "  {" + q.champs.map((c) => c.nhan).join(", ") + "}" : ""}${q.items ? "  " + q.items.map((x, k) => x.texte + " → " + q.choix.find((c) => c.id === q.answers[x.id]).texte).join(" ; ") : ""}`);
  }
  process.exit(0);
}
if (process.argv.includes("--ids")) {
  // Ghi src/content/giaoTrinh/a1/baiTapA1.js: bài học dùng chung mà có bài riêng TP/JR thì thành { TP, JR }.
  const theoBai = {};
  for (const b of BAI) (theoBai[b.bai] ||= { chung: [], TP: [], JR: [] })[b.dt || "chung"].push(b.id);
  const ra = {};
  for (const [ma, g] of Object.entries(theoBai)) {
    ra[ma] = maBai.get(ma).doiTuong || (!g.TP.length && !g.JR.length) ? [...g.chung, ...g.TP, ...g.JR] : { TP: [...g.chung, ...g.TP], JR: [...g.chung, ...g.JR] };
  }
  const dich = path.resolve(GOC, "..", "..", "src", "content", "giaoTrinh", "a1", "baiTapA1.js");
  fs.writeFileSync(dich, `/* SINH BỞI scripts/nhap/gt_a1.mjs --ids: id bài tập (nháp gta1…) theo mã bài học. Đừng sửa tay.
 * Bài chưa xuất bản (còn ở Duyệt nháp) không có trong kho luyện tập nên bị lọc, bài học coi như chỉ có phần đọc. */
export const BAI_TAP_A1 = ${JSON.stringify(ra, null, 2)};
`);
  console.error("Đã ghi " + dich);
  process.exit(0);
}

const moc = Date.UTC(2026, 11, 8, 12);
const q = (x) => (x == null ? "null" : "'" + String(x).replace(/'/g, "''").replace(/\n/g, "' || chr(10) || '") + "'");
const j = (x) => (x == null ? "null" : q(JSON.stringify(x)) + "::jsonb");
const ra = [
  "-- 268: Giáo trình DELF A1, giai đoạn 2. Bài tập Phần 0 và Chủ đề 1 dạng NHÁP (sinh bởi scripts/nhap/gt_a1.mjs).",
  "-- Duyệt và xuất bản ở /professeur/duyet-nhap; id cố định nên chạy lại không nhân đôi (on conflict do nothing).",
  "begin;",
];
for (const [i, b] of BAI.entries()) {
  const ex = {
    id: b.id, title: `[NHÁP] ${b.ten}`, level: "A1", skills: [b.ghiAm ? "Production orale" : b.questions.some((x) => x.type === "open" || x.type === "formulaire") && b.questions.every((x) => x.type === "open" || x.type === "formulaire") ? "Production écrite" : b.van ? "Lecture" : "Grammaire"],
    audioUrl: "", imageUrl: "", consigne: b.consigne ? `<p>${b.consigne}</p>` : "", readingText: b.van || "", questions: b.questions,
    usageType: "assignment", targeted: true, assignedTo: ["__nhap__"], assignedClasses: [], assignedExtra: [], createdAt: moc + i * 1000,
    giaoTrinh: { cap: "A1", maBai: b.bai, doiTuong: b.dt || null }, ...(b.ghiAm ? { ghiAm: true } : {}), ...(b.timeLimit ? { timeLimit: b.timeLimit } : {}),
  };
  const { exRow, qRows } = toRows(ex, "assignment");
  exRow.store = "assignment";
  if (exRow.meta.giaoTrinh?.maBai !== b.bai) { console.error("meta.giaoTrinh bị rơi"); process.exit(1); }
  const cot = Object.keys(exRow);
  const gt = cot.map((k) => (k === "meta" ? j(exRow[k]) : Array.isArray(exRow[k]) ? `array[${exRow[k].map(q).join(",")}]::text[]` : typeof exRow[k] === "number" ? exRow[k] : q(exRow[k])));
  const dong = qRows.map((x) => `(${q(x.id)}, ${q(x.exercise_id)}, ${x.ord}, ${q(x.type)}, ${q(x.prompt)}, ${j(x.payload)}, ${j(x.answer_key)}, ${q(x.explanation)})`).join(",\n  ");
  ra.push(`insert into public.exercises (${cot.join(", ")}) values (${gt.join(", ")}) on conflict (id) do nothing;`);
  ra.push(`insert into public.questions (id, exercise_id, ord, type, prompt, payload, answer_key, explanation) values\n  ${dong}\non conflict (id) do nothing;`);
}
ra.push("commit;");
process.stdout.write(ra.join("\n") + "\n");
console.error(`${BAI.length} bài nháp, ${BAI.reduce((n, b) => n + b.questions.length, 0)} câu; QCM 3 phương án theo vị trí đáp án A/B/C: ${viTri.join("/")}`);
console.error("Chưa nhập (chờ audio):\n" + CHUA_AUDIO.map((x) => "  · " + x).join("\n"));
