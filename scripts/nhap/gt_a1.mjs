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
import { themBienThe, themBuoi } from "./bienTheGT.mjs";
import { MAU_TIN, cauMauTin, DE_DO, cauDeDo } from "./khoiB_doc.mjs";
import { TACH_Y, KE, SUA_LOI, DO_VIET } from "./khoiB_viet.mjs";
import { THE_BAI_2, DO_NOI } from "./khoiB_noi.mjs";
import { cauSoDt, TIN_DOI, DO_NGHE, HINH, DO_VAT, LOI_NGHE, KHO_NGHE, tepNghe } from "./khoiB_nghe.mjs";
import { KT_NGHE, HINH_KT, moDapAn, LOI_NGHE as LOI_KT } from "./kiemTraChang_nghe.mjs";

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
const CD2 = docNguon("a1_cd2.cjs");
const CD3 = docNguon("a1_cd3.cjs");
const CD4 = docNguon("a1_cd4.cjs");
const CD5 = docNguon("a1_cd5.cjs");
const CD6 = docNguon("a1_cd6.cjs");
const CD7 = docNguon("a1_cd7.cjs");
const CD8 = docNguon("a1_cd8.cjs");
const CD9 = docNguon("a1_cd9.cjs");
const KT1 = docNguon("a1_kt1.cjs");
const KT2 = docNguon("a1_kt2.cjs");
const KT3 = docNguon("a1_kt3.cjs");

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
// Đáp án là cả câu thì đã có dấu kết câu: không thêm dấu chấm nữa (migration 371 sửa 352 lời giải « .. », « ?. »).
const cham = (c) => (/[.?!…]$/.test(String(c).trim()) ? String(c).trim() : `${c}.`);
const loiGiai = (dung, chu) => (chu ? `Đáp án: ${cham(dung)} ${chu.charAt(0).toUpperCase()}${cham(chu.slice(1))}` : `Đáp án: ${cham(dung)}`);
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
// Phương án là hình: [[mô tả, url]]; xoay như qcmXoay rồi mới gắn chữ A, B, C. Hình vẽ tay ở
// scripts/giao-trinh/hinh-gt-a1.mjs (public/images/gt-a1), con vật, đồ vật, nơi chốn lấy Icons8 bộ « color ».
const I8 = (id) => `https://img.icons8.com/?id=${id}&format=png&size=192`;
const H = (ten) => `/images/gt-a1/${ten}.svg`;
const anh = (src, alt) => `<p><img src="${src}" alt="${alt}" /></p>`;
const qcmHinh = (prompt, ds, dung, heSo = 2) => {
  const id = `${exId}q${String(soCau + 1).padStart(2, "0")}`;
  const k = [...id].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7) % ds.length;
  const o = [...ds.slice(k), ...ds.slice(0, k)];
  const q = qcm(prompt, o.map((_, i) => "ABC"[i]), o.indexOf(ds[dung]), `Đáp án: ${ds[dung][0]}`);
  return { ...q, optionImages: o.map((x) => x[1]), ...(heSo !== 1 ? { heSo } : {}) };
};
const dien = (prompt, accepted, giai) => {
  // Chính tả 1990 nối gạch mọi số ghép: nhận cả « vingt-et-un » bên cạnh « vingt et un ».
  const them = accepted.flatMap((x) => (/\b(vingt|trente|quarante|cinquante|soixante) et (un|une|onze)\b/i.test(x) ? [x.replace(/\b(vingt|trente|quarante|cinquante|soixante) et (un|une|onze)\b/gi, "$1-et-$2")] : []));
  // Phần 3 (20/12): ba cách đặt câu hỏi, « d' » gõ liền từ sau (scripts/nhap/bienTheGT.mjs).
  const ds = [...new Set(themBienThe(prompt, [...accepted, ...them]).map((x) => x.trim()).filter(Boolean))];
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

/* Câu có « (a / b) » mà đáp án là một trong các phương án: nút chọn ngay trong câu (qcm), không bắt gõ lại
   (file prompt Phần 3, bẫy 1, 20/12). Không có ngoặc lựa chọn thì vẫn là câu điền. */
const dienHoacChon = (s, dung) => {
  const m = s.match(/\(([^()]*\/[^()]*)\)/);
  const pa = m ? m[1].split("/").map((x) => x.trim()) : [];
  const k = pa.findIndex((x) => x.toLowerCase() === String(dung).trim().toLowerCase());
  if (!m || k < 0) return dien(s, String(dung).split(" / ").map((x) => x.trim()));
  let de = s.replace(m[0], "").replace(/\s{2,}/g, " ").replace(/\s+([.,])/g, "$1").trim();
  if (!de.includes("___")) de = de.replace(/^(.*?)(\s)/, "$1 ___$2");
  return qcm(de, pa, k, loiGiai(pa[k]));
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
    // CĐ1 NP5.4: đáp án hiện trong lời giải là bản est-ce que thay cho đảo ngữ (file prompt Phần 3, bẫy 3).
    const hien = exId === "gta1cd1np54" ? themBienThe(s, [bien[0], ...ds], true)[0] : bien[0];
    return dien(s, ds.map((x) => x.replace(/\s*[.]$/, "")), loiGiai(hien, d.chu));
  }),
};

/* ── Danh sách bài ──
 * { id, bai (mã bài học), dt (TP|JR), ten, consigne, van (readingText), cau() } */
const BAI = [];
const them = (b) => { exId = b.id; soCau = 0; BAI.push({ ...b, questions: b.cau() }); };
// Nguồn và chủ đề ĐANG nhập: mỗi chủ đề ghi lại NG, CD, MA trước khi khai bài (khoá đáp án lặp giữa các chủ đề).
let NG = CD1, MA = "a1-cd1";
const lay = (k) => exTruocDapAn(NG, k);
// Bài tập đầu tiên sau tiêu đề khớp `re` (bài kiểm tra cuối chủ đề chỉ có một khoá đáp án chung).
const exSau = (re) => { const i = NG.findIndex((e) => /^h[123]$/.test(e.k) && re.test(e.x)); if (i < 0) throw new Error("Không thấy mục " + re); const j = NG.findIndex((e, k) => k > i && e.k === "ex"); return NG[j]; };
// Đoạn « **[TP]** … » / « **[JR]** … » ngay sau tiêu đề (văn bản luyện đề có hai bản).
const doanTag = (re, tag) => { const i = NG.findIndex((e) => /^h[123]$/.test(e.k) && re.test(e.x)); for (let j = i + 1; NG[j]?.k === "p"; j++) { const s = tron(NG[j].x); if (s.startsWith(`[${tag}]`)) return s.slice(tag.length + 2).trim(); } throw new Error(`Không thấy đoạn ${tag} ở ${re}`); };
const bangHtml = (t) => `<div class="mcf-bang"><table><thead><tr>${t.head.map((h) => `<th>${tron(h)}</th>`).join("")}</tr></thead><tbody>${t.rows.map((r) => `<tr>${r.map((c) => `<td>${tron(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
const pHtml = (ds) => ds.map((p) => `<p>${p}</p>`).join("");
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
/* Bài xếp lớp: 30 câu, NĂM dạng (12/12, chủ dự án): 11 trắc nghiệm, 3 nối cặp, 6 điền từ, 5 xếp câu,
   5 Đúng/Sai về thư của Léa, xếp từ dễ đến khó. Mỗi câu có `hint` (gợi ý tiếng Việt, KHÔNG lộ đáp án):
   gỡ khỏi câu trước toRows và nạp vào goi_y_cau (đã duyệt) bằng `--xepLop`. Đúng/Sai là qcm hai phương án
   cố định Vrai, Faux (dạng `vf` bắt gõ câu chứng minh). `topicTag` = nhóm kiến thức để sau này xếp lớp theo chủ đề.
   Phần Nghe (câu 31 đến 40) chờ audio. */
const GOI_Y_XL = {};
{
  // Lời giải sau khi nộp = đáp án + quy tắc của gợi ý (gợi ý chỉ hiện TRƯỚC khi nộp, lời giải SAU).
  const g = (q, hint, topicTag) => { GOI_Y_XL[q.id] = hint; return { ...q, topicTag, explanation: q.explanation ? `${q.explanation} ${hint}` : hint }; };
  const vf = (prompt, dung, giai) => qcm(prompt, ["Vrai", "Faux"], dung ? 0 : 1, giai);
  const xep = (manh, giai) => { const id = qid(); return { id, type: "ordre", prompt: "Remettez les mots dans l'ordre.", elements: manh.map((texte, k) => ({ id: `${id}e${k + 1}`, texte })), explanation: giai ?? `Câu đúng: ${manh.join(" ")}` }; };
  them({ id: "gta1p0xl", bai: "a1-p0-xep-lop", ten: "Bài kiểm tra xếp lớp", consigne: "Làm một mạch, không xem lại bài học. Kết quả cho biết nên bắt đầu từ chủ đề nào.",
    van: vanSau(P0, /^8\.3/).map((p) => `<p>${p}</p>`).join(""),
    cau: () => [
      g(qcm("« Bonjour » nghĩa là :", ["Tạm biệt", "Xin chào", "Cảm ơn"], 1), "Lời chào phổ biến nhất khi gặp ai đó vào ban ngày.", "chao-hoi"),
      g(qcm("Le chiffre 15 :", ["cinq", "cinquante", "quinze"], 2), "Số 5 là cinq, 50 là cinquante; các số từ 11 đến 16 thường có đuôi -ze.", "so"),
      g(qcm("Le père de mon père est mon :", ["oncle", "grand-père", "frère"], 1), "« père » nghĩa là bố: bố của bố mình thì gọi là gì?", "gia-dinh"),
      g(qcm("On achète du pain à la :", ["boulangerie", "pharmacie", "poste"], 0), "« du pain » là bánh mì: tìm tên cửa hàng bán bánh mì.", "cua-hang"),
      g(qcm("Le jour après lundi, c'est :", ["dimanche", "jeudi", "mardi"], 2), "Đọc lại thứ tự các ngày trong tuần, bắt đầu từ lundi.", "thoi-gian"),
      g(qcm("« Merci beaucoup ! » Quelle réponse est polie ?", ["Au revoir.", "De rien.", "Pardon."], 1), "Câu đáp lại khi người khác cảm ơn mình, không phải lời chào hay lời xin lỗi.", "chao-hoi"),
      g(ghep("Associez chaque situation à la bonne salutation.", ["Le matin, au travail", "Le soir, avant de dormir", "Quand on part", "Le soir, en arrivant chez des amis"], ["Bonsoir", "Au revoir", "Bonjour", "Bonne nuit"], [2, 3, 1, 0]),
        "Chú ý thời điểm trong ngày: buổi sáng, buổi tối, lúc đi ngủ, lúc chia tay.", "chao-hoi"),
      g(ghep("Associez chaque nombre à son écriture.", ["12", "20", "31", "70"], ["trente et un", "soixante-dix", "douze", "vingt"], [2, 3, 0, 1]),
        "Các số 21, 31… có « et un »; số 70 ghép từ hai số nhỏ hơn.", "so"),
      g(ghep("Associez chaque question à sa réponse.", ["Comment tu t'appelles ?", "Tu as quel âge ?", "Où tu habites ?", "Qu'est-ce que tu fais ?"], ["J'habite à Hanoï.", "Je suis étudiante.", "Je m'appelle Hoa.", "J'ai 16 ans."], [2, 3, 0, 1]),
        "Nhìn từ để hỏi (comment, quel âge, où, qu'est-ce que) rồi tìm câu trả lời đúng loại thông tin.", "gioi-thieu"),
      g(dien("Je ___ étudiante à Hanoï. (être)", ["suis"]), "Chia động từ être với chủ ngữ « je ».", "etre-avoir"),
      g(dien("Nous ___ deux enfants. (avoir)", ["avons"]), "Chia động từ avoir với chủ ngữ « nous ».", "etre-avoir"),
      g(dien("Elles ___ français à l'école. (parler)", ["parlent"]), "Động từ nhóm -er với « elles »: đuôi này viết ra nhưng không đọc.", "dong-tu-er"),
      g(dien("J'habite ___ France, à Lyon.", ["en"]), "Tên nước giống cái thì đi với giới từ nào?", "gioi-tu"),
      g(dien("Marie aime ___ chocolat.", ["le"]), "Sau aimer, adorer, détester dùng mạo từ xác định; « chocolat » là giống đực.", "mao-tu"),
      g(dien("Ils ___ au cinéma ce soir. (aller)", ["vont"]), "aller là động từ bất quy tắc; với « ils » dạng chia rất ngắn.", "dong-tu-aller"),
      g(xep(["Je", "ne", "parle", "pas", "anglais."]), "Phủ định: « ne … pas » bao quanh động từ.", "phu-dinh"),
      g(xep(["Est-ce que", "tu", "aimes", "le sport", "?"]), "Câu hỏi mở đầu bằng « Est-ce que », phần sau giữ trật tự câu thường.", "cau-hoi"),
      g(xep(["J'ai", "une", "petite", "voiture", "rouge."]), "« petit » đứng trước danh từ, màu sắc đứng sau danh từ.", "tinh-tu"),
      g(xep(["Nous", "n'habitons", "pas", "à Paris."]), "« n' » dính vào động từ, « pas » theo ngay sau động từ.", "phu-dinh"),
      g(xep(["Où", "est-ce que", "vous", "travaillez", "?"]), "Từ để hỏi đứng đầu câu, ngay sau đó là « est-ce que ».", "cau-hoi"),
      g(qcm("Demain, je ___ visiter le musée.", ["suis", "vais", "ai"], 1), "Tương lai gần: động từ aller chia ở hiện tại + động từ nguyên mẫu.", "tuong-lai-gan"),
      g(qcm("Au café, je voudrais ___ eau, s'il vous plaît.", ["du", "de la", "de l'"], 2), "« eau » giống cái và bắt đầu bằng nguyên âm: mạo từ bộ phận đổi thế nào trước nguyên âm?", "mao-tu"),
      g(qcm("Tu viens avec ___ ? Oui, avec toi !", ["moi", "je", "me"], 0), "Sau giới từ « avec » phải dùng đại từ nhấn mạnh.", "dai-tu"),
      g(qcm("Dans ma rue, ___ une pharmacie et deux cafés.", ["c'est", "il y a", "il est"], 1), "Cần cấu trúc nói « có cái gì ở đâu », dùng được cho cả số ít lẫn số nhiều.", "dia-diem"),
      g(qcm("Hier, nous ___ au cinéma.", ["avons allé", "allons", "sommes allés"], 2), "« Hier » báo quá khứ; aller thuộc nhóm động từ đi với être ở passé composé.", "qua-khu"),
      g(vf("(Văn bản) Julie est la sœur de Léa.", true), "Tìm câu đầu tiên có tên Julie trong thư và xem Léa gọi Julie là gì.", "doc-hieu"),
      g(vf("(Văn bản) La fête est le dimanche.", false), "Tìm ngày được nhắc ngay đầu thư.", "doc-hieu"),
      g(vf("(Văn bản) Thomas doit apporter le gâteau.", false), "Đọc câu có « Apporte » và phần ngay sau dấu « : ».", "doc-hieu"),
      g(vf("(Văn bản) Pour aller chez Léa, Thomas prend le bus 24.", true), "Tìm dòng có « Prends le bus » trong đoạn văn bên trái.", "doc-hieu"),
      g(vf("(Văn bản) Thomas doit répondre avant jeudi.", true), "Đọc câu cuối cùng, ngay trước lời chào « Bises ».", "doc-hieu"),
    ] });
  CHUA_AUDIO.push("gta1p0xl: phần Nghe câu 31 đến 40 (bản chép lời ở mục 8.5 Phần 0)");
}

/* ===== CHỦ ĐỀ 1 ===== */
let CD = "Se présenter";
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
// `cau` là mảng (đã dựng, phải đặt exId trước) hoặc hàm (dựng lúc them() đã đặt exId).
const hamCau = (cau) => (typeof cau === "function" ? cau : () => cau);
const ht = (k, id, re, ten, dt, cau) => bt(k, id, `${MA}-giao-tiep`, ten, hamCau(cau), { dt, consigne: "Đọc hội thoại rồi trả lời.", van: pHtml(hoiThoaiSau(NG, re)) });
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
const dh = (k, id, re, ten, dt, cau, van) => bt(k, id, `${MA}-doc-hieu`, ten, hamCau(cau), { dt, consigne: "Đọc văn bản rồi trả lời.", van: van ?? pHtml(vanSau(NG, re)) });
exId = "gta1cd1dh61"; soCau = 0;
dh("ĐH 6.1", "gta1cd1dh61", /^6\.1/, "Đọc: câu lạc bộ Tandem", undefined, [
  dien("Clara est de quelle nationalité ?", ["Française", "Elle est française"]), dien("Depuis combien de temps elle habite à Hanoï ?", ["Depuis un an", "un an", "1 an", "depuis 1 an"]),
  qcmXoay("Où travaille Clara ?", ["Dans un hôpital", "Dans une école", "Dans une banque"], 1), dien("Quelle langue Clara veut pratiquer ?", ["Le vietnamien", "vietnamien"]),
  dien("Quelle est la profession de Duc ?", ["ingénieur", "Il est ingénieur"]), qcmXoay("Pourquoi Duc étudie le français ?", ["Pour travailler au Canada.", "Pour habiter en France.", "Pour parler avec Clara."], 0),
  qcmXoay("Clara et Duc peuvent se rencontrer quel jour ? Pourquoi ?", ["Le samedi : Clara cherche un partenaire le samedi matin et Duc est libre le samedi.", "Le dimanche : Clara et Duc sont libres le dimanche.", "Le lundi : Duc travaille le samedi."], 0)]);
exId = "gta1cd1dh62tp"; soCau = 0;
dh("ĐH 6.2 [TP]", "gta1cd1dh62tp", /^6\.2 \[TP\]/, "Đọc: email gửi gia đình chủ nhà", "TP", [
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

/* Câu viết theo dòng (open) từ « Gợi ý: a • b » hoặc « Bài mẫu: … ». */
const mauViet = (dap) => tron(dap).replace(/^(Gợi ý|Bài mẫu)[^:]*:\s*/, "").replace(/\s•\s/g, " ");
// Điền từng chỗ của câu nhiều ô: mỗi câu MỘT ô, các ô khác đã điền sẵn.
const tungO = (ds) => ds.map(([p, d]) => dien(p, d));

/* ===== CHỦ ĐỀ 2 (Famille) ===== */
NG = CD2; MA = "a1-cd2"; CD = "Famille";
bt("Kiểm tra đầu vào", "gta1cd2dauvao", "a1-cd2-khoi-dong", "Bạn đã biết gì?", "abc", { consigne: "Chọn đáp án đúng. Làm lại bài này trước bài kiểm tra cuối chủ đề để so sánh." });
bt("1.2", "gta1cd2tu", "a1-cd2-khoi-dong", "Gia đình Việt Nam và gia đình Pháp", (ex, dap) => ex.items.map((it, i) => dien(`${tron(it)} → ___`, [dapAn(dap)[i].v])),
  { consigne: "Tiếng Pháp gọi chung nhiều người mà tiếng Việt tách riêng. Dịch sang tiếng Pháp chỉ bằng một từ." });

const CAY_MARTIN = anh(H("cd2-cay-martin"), "Cây gia đình Martin: Pierre (75 ans) et Jeanne (72 ans), leurs enfants Paul (45 ans) et Sophie (40 ans), Claire (43 ans) la femme de Paul, Karim le mari de Sophie, les petits-enfants Léo (16 ans), Emma (12 ans) et Inès (5 ans), le chien Rex");
bt("TV1", "gta1cd2tv1", "a1-cd2-tv-gia-dinh", "Ai là ai trong nhà Martin?", "chon", { consigne: "Nhìn cây gia đình Martin bên trên, chọn từ đúng.", van: CAY_MARTIN });
bt("TV2", "gta1cd2tv2", "a1-cd2-tv-gia-dinh", "Giống cái của từ chỉ người", (ex, dap) => ex.items.map((it, i) => { const v = dapAn(dap)[i].v; return dien(tron(it), [v, v.replace(/^(la |le |l')/, "")]); }));
bt("TV3", "gta1cd2tv3", "a1-cd2-tv-gia-dinh", "Câu đố gia đình", "dien");
bt("TV4", "gta1cd2tv4", "a1-cd2-tv-hon-nhan", "Tình trạng hôn nhân", "dien");
bt("TV5", "gta1cd2tv5", "a1-cd2-tv-ngoai-hinh", "Tả ngoại hình", () => tungO([
  ["Personne 1 : Il est ___ et il est chauve. Il a une barbe.", ["grand"]], ["Personne 1 : Il est grand et il est ___ . Il a une barbe.", ["chauve"]], ["Personne 1 : Il est grand et il est chauve. Il a une ___ .", ["barbe"]],
  ["Personne 2 : Elle a les cheveux ___ , longs et frisés. Elle a les yeux bleus.", ["blonds"]], ["Personne 2 : Elle a les cheveux blonds, longs et ___ . Elle a les yeux bleus.", ["frisés", "bouclés"]],
  ["Personne 2 : Elle a les cheveux blonds, longs et frisés. Elle a les yeux ___ .", ["bleus"]],
  ["Personne 3 : Il est ___ . Il a les cheveux noirs et courts. Il porte des lunettes.", ["petit"]], ["Personne 3 : Il est petit. Il a les cheveux ___ et courts. Il porte des lunettes.", ["noirs"]],
  ["Personne 3 : Il est petit. Il a les cheveux noirs et courts. Il porte des ___ .", ["lunettes"]],
  ["Personne 4 : Elle est ___ . Elle a les cheveux blancs et courts.", ["âgée", "vieille", "petite"]], ["Personne 4 : Elle est âgée. Elle a les cheveux ___ et courts.", ["blancs"]],
  ["Personne 5 : Elle est ___ . Elle a des taches de rousseur.", ["rousse"]], ["Personne 5 : Elle est rousse. Elle a des taches de ___ .", ["rousseur"]],
]), { consigne: "Nhìn năm người trong hình bên trên, điền từ tiếng Pháp vào chỗ trống.",
  van: anh(H("cd2-tv5-chan-dung"), "Cinq personnes numérotées : 1 un homme grand, chauve, avec une barbe ; 2 une fille aux cheveux blonds, longs et frisés, aux yeux bleus ; 3 un petit garçon aux cheveux noirs et courts, avec des lunettes ; 4 une vieille dame aux cheveux blancs et courts ; 5 une femme rousse avec des taches de rousseur") });
bt("TV6", "gta1cd2tv6", "a1-cd2-tv-tinh-cach", "Tính từ trái nghĩa", "dien");
bt("TV7", "gta1cd2tv7", "a1-cd2-tv-tinh-cach", "Tính cách nào?", "dien");
bt("TV8", "gta1cd2tv8", "a1-cd2-tv-ban-be", "Tả một người em yêu quý", (ex, dap) => [viet(tron(ex.instr), mauViet(dap))]);

bt("NP1.1", "gta1cd2np11", "a1-cd2-np-so-huu", "Chọn tính từ sở hữu", "chon");
bt("NP1.2", "gta1cd2np12", "a1-cd2-np-so-huu", "Điền tính từ sở hữu", "dien");
bt("NP1.3", "gta1cd2np13", "a1-cd2-np-so-huu", "Viết lại với tính từ sở hữu", "dien");
bt("NP1.4", "gta1cd2np14", "a1-cd2-np-so-huu", "Giới thiệu ảnh gia đình", (ex, dap) => [viet("Viết 6 câu giới thiệu ảnh gia đình của em (hoặc nhà Martin trong hình) với mon, ma, mes, son, sa, ses.", mauViet(dap))],
  { consigne: "Écrivez 6 phrases avec mon, ma, mes, son, sa, ses.", van: CAY_MARTIN });

bt("NP2.1", "gta1cd2np21", "a1-cd2-np-mao-tu", "un, une hay des?", "dien");
bt("NP2.2", "gta1cd2np22", "a1-cd2-np-mao-tu", "le, la, l' hay les?", "dien");
bt("NP2.3", "gta1cd2np23", "a1-cd2-np-mao-tu", "Trả lời phủ định", "dien");
bt("NP2.4", "gta1cd2np24", "a1-cd2-np-mao-tu", "Em có... không?", (ex, dap) => [viet(tron(ex.instr), mauViet(dap))]);

bt("NP3.1", "gta1cd2np31", "a1-cd2-np-tinh-tu", "Chọn dạng tính từ", "chon");
bt("NP3.2", "gta1cd2np32", "a1-cd2-np-tinh-tu", "Chuyển tính từ sang giống cái", "dien");
bt("NP3.3", "gta1cd2np33", "a1-cd2-np-tinh-tu", "Chuyển sang số nhiều", "dien");
bt("NP3.4", "gta1cd2np34", "a1-cd2-np-tinh-tu", "Sửa 10 lỗi hợp giống", (ex) => tungO([
  ["Ma famille est ___ .", ["petite"]], ["Ma mère est ___ et mince.", ["grande"]], ["Elle a les cheveux ___ et bruns.", ["longs"]], ["Elle a les cheveux longs et ___ .", ["bruns"]],
  ["Elle est très ___ et un peu bavarde.", ["gentille"]], ["Elle est très gentille et un peu ___ .", ["bavarde"]], ["Mon père est ___ .", ["sérieux"]],
  ["Mes deux sœurs sont ___ et sportives.", ["blondes"]], ["Mes deux sœurs sont blondes et ___ .", ["sportives"]], ["Notre chat est ___ .", ["noir"]],
]), { consigne: "Đoạn văn bên trên có 10 lỗi hợp giống, số của tính từ. Viết lại đúng dạng của tính từ ở mỗi chỗ trống.", van: `<p>${tron(lay("NP3.4").ex.items[0])}</p>` });

bt("NP4.1", "gta1cd2np41", "a1-cd2-np-vi-tri", "Tính từ trước hay sau?", "dien");
bt("NP4.2", "gta1cd2np42", "a1-cd2-np-vi-tri", "Hợp giống và đặt đúng chỗ", (ex, dap) => ex.items.map((it, i) => {
  const m = tron(it).match(/^(.*)\((.*)\)\s*$/);
  const goc = m[1].replace(/___/g, " ").replace(/\s+/g, " ").trim();
  const d = dapAn(dap)[i];
  // « des petits (de petits) enfants »: biến thể nằm GIỮA câu, thay hai từ đầu.
  const giua = d.v.match(/^(\S+\s+\S+)\s*\(([^)]*)\)\s*(.*)$/);
  if (giua) return dien(`${goc} (${m[2]}) → ___`, [`${giua[1]} ${giua[3]}`, `${giua[2]} ${giua[3]}`], `Đáp án: ${giua[1]} ${giua[3]} (cũng viết: ${giua[2]} ${giua[3]}).`);
  return dien(`${goc} (${m[2]}) → ___`, [d.v, ...(d.chu ? [d.chu] : [])], d.chu ? `Đáp án: ${d.v} (cũng viết: ${d.chu}).` : undefined);
}), { consigne: "Viết lại cụm từ với tính từ đã hợp giống, số và đặt đúng chỗ." });
bt("NP4.3", "gta1cd2np43", "a1-cd2-np-vi-tri", "Sắp xếp câu", (ex, dap) => ex.items.map((it, i) => dien(`${tron(it)} → ___`, [dapAn(dap)[i].v.replace(/\.$/, "")])),
  { consigne: "Remettez dans l'ordre. Viết cả câu." });
bt("NP4.4", "gta1cd2np44", "a1-cd2-np-vi-tri", "Viết quảng cáo nhận nuôi", (ex, dap) => [viet(tron(ex.instr), mauViet(dap))],
  { consigne: "Đọc quảng cáo của Félix bên trên rồi viết một quảng cáo như vậy.", van: pHtml(vanSau(NG, /^a\) Văn bản dẫn nhập: quảng cáo/)) });

bt("NP5.1", "gta1cd2np51", "a1-cd2-np-cest", "C'est hay il, elle est?", "dien");
bt("NP5.3", "gta1cd2np53", "a1-cd2-np-cest", "Viết số 70 đến 100 bằng chữ", (ex, dap) => ex.items.map((it, i) => dien(`${tron(it)} = ___`, [dapAn(dap)[i].v])));
bt("NP5.4", "gta1cd2np54", "a1-cd2-np-cest", "Giới thiệu người: C'est và il est", (ex, dap) => ex.items.map((it, i) => viet(tron(it), dapAn(dap)[i].v)),
  { consigne: "Viết hai câu cho mỗi dòng: C'est... rồi Il / Elle est..." });
bt("NP5.5", "gta1cd2np55", "a1-cd2-np-cest", "Tuổi của ai?", () => [["Jeanne", 72, "Elle", "soixante-douze"], ["Pierre", 75, "Il", "soixante-quinze"], ["Robert", 81, "Il", "quatre-vingt-un"], ["Odette", 90, "Elle", "quatre-vingt-dix"], ["Lucien", 96, "Il", "quatre-vingt-seize"]]
  .map(([ten, , dt, chu]) => dien(`C'est ${ten}. ${dt} a ___ ans.`, [chu])),
  { consigne: "Nhìn thẻ tên trong hình bên trên, viết tuổi bằng chữ.", van: anh(H("cd2-np55-tuoi"), "Jeanne 72 ans, Pierre 75 ans, Robert 81 ans, Odette 90 ans, Lucien 96 ans") });

ht("HT 4.1", "gta1cd2ht41", /^4\.1/, "Hội thoại: xem ảnh cưới", "TP", () => [
  qcmXoay("Qui est Nadia ?", ["La femme de Julien, le frère de Claire.", "La sœur de Claire.", "La mère de Claire."], 0),
  qcmXoay("Comment est Nadia ?", ["Elle est très belle, elle a les cheveux longs et noirs.", "Elle est petite, elle a les cheveux courts et blonds.", "Elle est grande, elle porte des lunettes."], 0),
  qcmXoay("Comment est la mère de Claire ?", ["Très gentille, mais un peu bavarde.", "Sérieuse et timide.", "Drôle mais impatiente."], 0),
  qcmXoay("Pourquoi le père de Claire n'est pas sur la photo ?", ["Ses parents sont divorcés, il habite au Canada.", "Il est malade ce jour-là.", "Il prend la photo."], 0),
  dien("Lan a combien de sœurs ?", ["Deux", "2", "deux sœurs", "2 sœurs", "Elle a deux sœurs"])]);
ht("HT 4.2", "gta1cd2ht42", /^4\.2/, "Hội thoại: hàng xóm mới", "TP", () => [
  dien("Hoa habite à quel étage ?", ["Au troisième étage", "troisième étage", "au troisième", "troisième", "au 3e étage", "3e étage", "Elle habite au troisième étage"]),
  qcmXoay("Avec qui habite Hoa ?", ["Avec son mari et sa fille.", "Avec ses parents.", "Seule, avec son chat."], 0),
  dien("Quel âge a la fille de Hoa ?", ["Six ans", "6 ans", "Elle a six ans", "Elle a 6 ans"]),
  qcmXoay("Comment est le chat de Hoa ?", ["Petit, gris, très calme.", "Vieux et gentil.", "Gros, noir et drôle."], 0),
  qcmXoay("Mme Dubois est mariée ?", ["Non, elle est veuve.", "Oui, son mari habite ici.", "Non, elle est divorcée."], 0)]);
ht("HT 4.3", "gta1cd2ht43", /^4\.3/, "Hội thoại: giới thiệu gia đình với bạn trao đổi", "JR", () => [
  dien("Quelle est la profession de la mère de Chloé ?", ["professeure de maths", "prof de maths", "professeur de maths", "Elle est professeure de maths", "Elle est prof de maths"]),
  qcmXoay("Qui est Éric ?", ["Le beau-père de Chloé, il est cuisinier.", "Le père de Chloé, il habite à Marseille.", "Le frère de Chloé, il a huit ans."], 0),
  dien("Où habite le père de Chloé ?", ["À Marseille", "Marseille", "Il habite à Marseille"]),
  dien("Lucas a quel âge ?", ["Huit ans", "8 ans", "Il a huit ans", "Il a 8 ans"]),
  qcmXoay("Comment est Caramel ?", ["Il est marron et blanc, très mignon, il adore les visiteurs.", "Il est gris, un peu pénible avec les visiteurs.", "Il est noir et très timide."], 0)]);
ht("HT 4.4", "gta1cd2ht44", /^4\.4/, "Hội thoại: bạn mới trong lớp", "JR", () => [
  dien("Kenji est de quelle nationalité ?", ["japonais", "Il est japonais", "japonaise"]),
  qcmXoay("Décrivez Kenji physiquement.", ["Grand, mince, cheveux noirs et courts, lunettes rondes.", "Petit, cheveux roux et frisés, sans lunettes.", "Grand, cheveux longs et blonds, lunettes rondes."], 0),
  qcmXoay("Quel est son caractère ?", ["Un peu timide, très gentil.", "Très bavard et drôle.", "Sérieux mais pénible."], 0),
  dien("Quel sport fait Kenji ?", ["Le basket", "basket", "du basket", "Il joue au basket", "Il fait du basket"]),
  qcmXoay("Comment est la nouvelle professeure d'anglais ?", ["Jeune, cheveux roux et frisés, drôle.", "Âgée, cheveux gris, sérieuse.", "Jeune, cheveux noirs et courts, timide."], 0)]);

dh("6.1", "gta1cd2dh61", /^6\.1/, "Đọc: blog « Ma famille » của Inès", undefined, () => [
  dien("Inès habite où ?", ["À Lyon", "Lyon", "Elle habite à Lyon"]), dien("Il y a combien de personnes dans la famille d'Inès ?", ["Cinq", "5", "cinq personnes", "5 personnes", "Ils sont cinq"]),
  dien("Quelle est la profession de son père ?", ["boulanger", "Il est boulanger"]),
  qcmXoay("Comment est sa mère (physique et caractère) ?", ["Petite et brune, très patiente.", "Grande, avec une moustache, très drôle.", "Petite et rousse, un peu timide."], 0),
  qcmXoay("Où habite Yanis ? Pourquoi ?", ["À Paris, il est étudiant.", "À Marseille, chez ses grands-parents.", "À Lyon, il est boulanger."], 0),
  qcm("Vrai ou faux : Nour est bavarde.", ["Vrai : elle parle beaucoup.", "Faux : « Elle est timide »."], 1),
  dien("Quel âge a la grand-mère d'Inès ?", ["Quatre-vingt-deux ans", "82 ans", "quatre-vingt-deux", "82", "Elle a quatre-vingt-deux ans", "Elle a 82 ans"])]);
dh("6.2 [TP]", "gta1cd2dh62tp", /^6\.2 \[TP\]/, "Đọc: email nhờ đón bạn ở sân bay", "TP", () => [
  qcmXoay("Pourquoi Julie écrit à Thomas ?", ["Pour demander d'aller chercher sa cousine à l'aéroport.", "Pour inviter Thomas chez elle samedi.", "Pour présenter Thomas à sa voisine."], 0),
  dien("Emma est qui pour Julie ?", ["Sa cousine", "cousine", "C'est sa cousine"]), dien("Emma arrive à quelle heure ?", ["À 14 h 30", "14 h 30", "14h30", "à 14h30", "Elle arrive à 14 h 30"]),
  qcmXoay("Comment reconnaître Emma ?", ["Elle est grande et mince, elle a les cheveux roux et frisés.", "Elle est petite, elle a les cheveux noirs et courts.", "Elle est grande, elle a les cheveux blonds et longs."], 0),
  qcmXoay("Quel est le caractère d'Emma ?", ["Très sympa, un peu bavarde.", "Timide et sérieuse.", "Drôle mais impatiente."], 0),
  dien("Le numéro d'Emma : 06 ___", ["72 81 94 15", "72819415", "72.81.94.15"]),
  qcmXoay("Où sont les clés ?", ["Chez la voisine de Julie, Madame Petit.", "À l'aéroport.", "Dans la valise d'Emma."], 0)]);
dh("6.2 [JR]", "gta1cd2dh62jr", /^6\.2 \[JR\]/, "Đọc: tin nhắn nhờ đón em ở trường", "JR", () => [
  qcmXoay("Pourquoi la mère est absente ?", ["Elle a un rendez-vous chez le médecin.", "Elle travaille tard.", "Elle est chez Madame Roux."], 0),
  dien("Qui est Théo pour Léo ?", ["Son cousin", "cousin", "C'est son cousin", "Leur cousin"]), dien("Léo doit aller à l'école à quelle heure ?", ["À 16 h 30", "16 h 30", "16h30", "à 16h30"]),
  dien("Théo est dans quelle classe ?", ["En CE2", "CE2", "en CE2, dans la classe de Madame Roux", "Il est en CE2", "dans la classe de Madame Roux"]),
  qcmXoay("Comment reconnaître Théo ?", ["Il est petit, il a les cheveux blonds et courts, un manteau bleu.", "Il est grand, il a les cheveux noirs, un manteau rouge.", "Il est petit, il a les cheveux roux, un sac à dos bleu."], 0),
  qcmXoay("Pourquoi Léo doit dire une phrase spéciale ?", ["Parce que Théo est très timide avec les gens qu'il ne connaît pas.", "Parce que c'est un jeu entre cousins.", "Parce que Madame Roux veut un mot de passe."], 0),
  dien("Qu'est-ce qu'il y a dans la cuisine ?", ["Des gâteaux", "gâteaux", "les gâteaux", "Il y a des gâteaux"])]);

/* Luyện đề Đọc: mỗi bài đọc hai bản TP / JR. Câu chọn hình giữ phương án là hình (qcmHinh). */
{
  const deDoc = (n, dt, id, ten, cau) => them({ id, bai: "a1-cd2-de-doc", dt, ten: `${CD} · ${ten}`, consigne: "Lisez le document et répondez aux questions.",
    van: `<p>${doanTag(new RegExp(`^Bài đọc ${n}\\.`), dt)}</p>`, cau });
  const NOI = ["Une invitation", "Une demande d'aide", "Une excuse"], CACH = ["Par email", "Par téléphone ou message", "En personne"], CHO = [["Au restaurant", I8(12040)], ["À la maison", I8(11920)], ["Au parc", I8("uKq70aYmEQbP")]];
  deDoc(1, "TP", "gta1cd2doc1tp", "Luyện đề Đọc 1: thư mời (tout public)", () => [qcm("Ce message est :", NOI, 0),
    dien("Quelle est la date de la fête ?", ["le samedi 14 juin", "samedi 14 juin", "le 14 juin", "14 juin"]), qcmHinh("La fête est où ?", CHO, 0, 1),
    dien("Qu'est-ce qu'il ne faut pas apporter ?", ["des cadeaux", "cadeaux", "les cadeaux", "pas de cadeaux"]), qcm("Comment répondre ?", CACH, 1)]);
  deDoc(1, "JR", "gta1cd2doc1jr", "Luyện đề Đọc 1: thư mời (Junior)", () => [qcm("Ce message est :", NOI, 0),
    dien("Quelle est la date de la fête ?", ["le mercredi 12 mars", "mercredi 12 mars", "le 12 mars", "12 mars"]), qcmHinh("La fête est où ?", CHO, 1, 1),
    dien("Qu'est-ce qu'il faut apporter ?", ["des jeux vidéo", "jeux vidéo", "ses jeux vidéo", "vos jeux vidéo", "les jeux vidéo"]), qcm("Comment répondre ?", CACH, 1)]);
  deDoc(2, "TP", "gta1cd2doc2tp", "Luyện đề Đọc 2: nhờ đón người (tout public)", () => [
    qcmXoay("Pourquoi l'auteur ne peut pas y aller ?", ["Son train arrive en retard.", "Il est malade.", "Sa femme n'est pas à la maison."], 0),
    dien("Le rendez-vous est à quelle heure ?", ["À 17 h", "17 h", "17h", "à 17h", "à 17 heures", "17 heures"]),
    qcmHinh("Quelle est la personne ?", [["Un monsieur aux cheveux blancs, avec une barbe, un chapeau noir et une canne.", H("cd2-doc2-tp-a")], ["Un monsieur chauve, avec des lunettes.", H("cd2-doc2-tp-b")], ["Un monsieur aux cheveux blancs, sans barbe, avec un chapeau blanc.", H("cd2-doc2-tp-c")]], 0, 1),
    qcmXoay("Pourquoi il faut parler fort ?", ["Il est un peu sourd.", "Il y a beaucoup de bruit à la gare.", "Il ne parle pas bien français."], 0),
    dien("Où emmener le père ?", ["Chez Paul", "chez lui", "chez Paul, à la maison", "à la maison de Paul"])]);
  deDoc(2, "JR", "gta1cd2doc2jr", "Luyện đề Đọc 2: đón bạn mới (Junior)", () => [
    qcmXoay("Pourquoi l'auteur ne peut pas y aller ?", ["Lou est malade.", "Lou est en retard.", "Lou a un cours de piano."], 0),
    dien("Le rendez-vous est à quelle heure ?", ["À 8 h", "8 h", "8h", "à 8h", "à 8 heures", "8 heures"]),
    qcmHinh("Quelle est la personne ?", [["Une fille aux cheveux courts, avec des lunettes violettes.", H("cd2-doc2-jr-a")], ["Une fille aux cheveux longs et noirs avec une tresse, des lunettes violettes et un sac jaune.", H("cd2-doc2-jr-b")], ["Une fille aux cheveux blonds, avec un sac jaune.", H("cd2-doc2-jr-c")]], 1, 1),
    qcmXoay("Quel est le problème d'Aya ?", ["Elle ne parle pas bien français.", "Elle est malade.", "Elle n'a pas de sac."], 0),
    dien("Où emmener Aya ?", ["En classe de 6e B, salle 12", "classe de 6e B", "la classe de 6e B, salle 12", "en 6e B", "salle 12", "dans la classe de 6e B"])]);
  deDoc(3, "TP", "gta1cd2doc3tp", "Luyện đề Đọc 3: email giới thiệu người (tout public)", () => [
    qcmXoay("Victor cherche quoi ?", ["Une professeure de piano pour sa fille.", "Une baby-sitter pour sa fille.", "Un nouvel appartement."], 0),
    dien("Léna a quel âge ?", ["Sept ans", "7 ans", "Elle a sept ans", "Elle a 7 ans"]), dien("Quelle est la profession de Victor ?", ["pilote", "Il est pilote"]),
    qcmXoay("Victor est disponible quand ?", ["Le mardi et le jeudi soir.", "Le lundi et le mercredi matin.", "Le samedi après-midi."], 0),
    dien("Il habite où ?", ["Au 25 avenue Foch", "25 avenue Foch", "au 25 avenue Foch, deuxième étage", "25 avenue Foch, deuxième étage", "avenue Foch"]),
    dien("Écrivez le numéro de téléphone : ___", ["06 83 40 75 99", "0683407599", "06.83.40.75.99"])]);
  deDoc(3, "JR", "gta1cd2doc3jr", "Luyện đề Đọc 3: email giới thiệu người (Junior)", () => [
    dien("Zoé cherche quoi ?", ["Des amis", "amis", "Elle cherche des amis"]), dien("Zoé est en quelle classe ?", ["En quatrième", "quatrième", "4e", "en 4e", "Elle est en quatrième"]),
    dien("Quel sport fait Zoé ?", ["Le handball", "handball", "du handball", "Elle fait du handball"]),
    qcmXoay("Zoé a quels animaux ?", ["Un chien et un lapin.", "Un chat et un chien.", "Un lapin et un poisson."], 0),
    dien("Elle habite où ?", ["Rue Pasteur", "rue Pasteur, à côté de la piscine", "Elle habite rue Pasteur", "à côté de la piscine"]),
    dien("Écrivez le numéro de téléphone : ___", ["07 72 18 96 81", "0772189681", "07.72.18.96.81"])]);
}
{
  const noi = (id, ten, dt, re) => them({ id, bai: "a1-cd2-de-noi-1", dt, ghiAm: true, ten: `${CD} · ${ten}`, consigne: "Đọc câu hỏi của giám khảo, ghi âm câu trả lời: nói thành câu trọn vẹn, thêm một chi tiết nhỏ.", cau: () => exSau(re).items.map((q) => viet(tron(q))) });
  noi("gta1cd2noi1tp", "Entretien dirigé: gia đình (vous)", "TP", /^Bộ câu hỏi 1/);
  noi("gta1cd2noi1jr", "Entretien dirigé: gia đình (tu)", "JR", /^Bộ câu hỏi 2/);
}
bt("ÔL1", "gta1cd2ol1", "a1-cd2-on-lai", "Ôn: être, avoir, s'appeler, habiter", "dien");
bt("ÔL2", "gta1cd2ol2", "a1-cd2-on-lai", "Ôn: đặt câu hỏi", "dien", { them: {
  1: ["Il s'appelle comment ?", "Comment s'appelle-t-il ?"], 2: ["Quel âge a-t-elle ?"], 3: ["Ils habitent où ?", "Où est-ce qu'ils habitent ?"], 4: ["Elle fait quoi ?", "Quelle est sa profession ?"],
  5: ["Tu as des frères ?", "Vous avez des frères et sœurs ?", "Est-ce que tu as des frères et sœurs ?", "Tu as des frères et des sœurs ?"], 6: ["Tu es de quelle nationalité ?", "Vous êtes de quelle nationalité ?", "Quelle est votre nationalité ?"],
  7: ["C'est qui ?", "Qui c'est ?"], 8: ["Comment il est ?", "Comment est-il ?"] } });

/* Bài kiểm tra cuối chủ đề 2 (file prompt Phần 5, 20/12): khung 25 điểm như CĐ3 đến CĐ5, Nghe 6 + Từ vựng
   và ngữ pháp 9 + Đọc 5 + Viết 5 (tin nhắn 40 từ). Phần A (nghe) chờ audio CD2-TEST-01. */
{
  const B = exSau(/^B\. Từ vựng và ngữ pháp/);
  const dB = ["tante", "cousin", "travailleur", "sa", "Mon", "de", "sportives", "gentille", "C'est"];
  them({ id: "gta1cd2kt", bai: "a1-cd2-kiem-tra", ten: `${CD} · Bài kiểm tra cuối chủ đề`, timeLimit: 25,
    consigne: "Ba phần trên máy: Từ vựng và ngữ pháp, Đọc (văn bản bên trên), Viết tin nhắn 40 từ. Phần Nghe vào bài khi có audio. Đạt từ 50% thì sang Chủ đề 3.",
    van: `<p><strong>Phần C.</strong> ${vanSau(NG, /^C\. Đọc hiểu/)[0]}</p>`,
    cau: () => [
      ...B.items.map((it, i) => dienHoacChon(`${i < 3 ? "Từ vựng" : "Ngữ pháp"}. ${tron(it)}`, dB[i])),
      dien("Đọc. Oliver arrive quel jour ?", ["dimanche", "le dimanche", "Il arrive dimanche"]), dien("Đọc. Oliver arrive à quelle heure ?", ["À 11 h", "11 h", "11h", "à 11h", "à 11 heures", "onze heures"]),
      qcmXoay("Đọc. Comment reconnaître Oliver ?", ["Il est grand, il a les cheveux blonds et il porte un pull vert.", "Il est petit, il a les cheveux noirs et il porte un pull bleu.", "Il est grand, il a les cheveux roux et il porte une veste verte."], 0),
      dien("Đọc. Oliver a combien de sœurs ?", ["Deux", "2", "deux sœurs", "Il a deux sœurs"]),
      qcmXoay("Đọc. Qu'est-ce que Hugo demande à Nina ?", ["De venir avec lui à la gare.", "De préparer un gâteau pour Oliver.", "D'écrire un message à Oliver."], 0),
      viet("Viết. Vous avez un nouveau correspondant français, Tom. Écrivez-lui un message pour présenter votre famille : combien de personnes, leur âge, leur physique et leur caractère. Posez-lui une question. (40 mots minimum)",
        "Salut Tom ! Dans ma famille, nous sommes quatre. Mon père a cinquante ans, il est grand et très drôle. Ma mère est petite et gentille. J'ai une sœur, elle a douze ans, elle est bavarde mais sympa. Et toi, tu as des frères et sœurs ? À bientôt ! Minh"),
    ] });
  CHUA_AUDIO.push("gta1cd2kt: phần A (nghe, 6 điểm) chờ audio CD2-TEST-01");
}
for (const [k, ma] of [["NP5.2", "CD2-GR-01"], ["NA1", "CD2-PHON-01"], ["NA2", "CD2-PHON-02"], ["Bài nghe 1 (a1-cd2-de-nghe)", "CD2-CO-01 TP/JR"]]) CHUA_AUDIO.push(`CD2 ${k}: chờ audio ${ma}`);

/* ===== CHỦ ĐỀ 3 (Vie quotidienne) ===== */
NG = CD3; MA = "a1-cd3"; CD = "Vie quotidienne";
bt("Kiểm tra đầu vào", "gta1cd3dauvao", "a1-cd3-khoi-dong", "Bạn đã biết gì?", "abc", { consigne: "Chọn đáp án đúng. Làm lại bài này trước bài kiểm tra cuối chủ đề để so sánh." });
// Giờ: nhận cả có và không có buổi (du matin, de l'après-midi, du soir), Phần 3 bẫy 4.
bt("TV1", "gta1cd3tv1", "a1-cd3-tv-gio", "Đọc giờ bằng chữ", (ex, dap) => ex.items.map((it, i) => dien(`${tron(it)} = ___`, themBuoi(tron(it), [dapAn(dap)[i].v]), loiGiai(dapAn(dap)[i].v))));
bt("TV3", "gta1cd3tv3", "a1-cd3-tv-gio", "Giờ 24 h sang giờ thường", (ex, dap) => ex.items.map((it, i) => { const d = dapAn(dap)[i]; const v = d.v.split(" / ").map((x) => x.trim()); return dien(tron(it), themBuoi(tron(it), [...v, ...(i === 8 ? ["midi et demie"] : [])]), loiGiai(v[0], d.chu)); }));
bt("TV5", "gta1cd3tv5", "a1-cd3-tv-viec-nha", "Công việc nhà", (ex, dap) => {
  // Hình Icons8 bộ « color », theo thứ tự đề: rửa bát, hút bụi, giặt đồ, đổ rác, dọn giường, nấu ăn, dắt chó, tưới cây, dọn bàn, là quần áo.
  const HINH = ["8Imb7z4h6E8M", 13278, 12834, 13086, 12839, "Bao85O4hGewf", "gYAzXGGAG9WE", 16539, 40881, 12267];
  const viecVi = ["rửa bát", "hút bụi", "giặt đồ", "đổ rác", "dọn giường", "nấu ăn", "dắt chó đi dạo", "tưới cây", "dọn bàn ăn", "là quần áo"];
  const themTv5 = { 4: ["sortir les poubelles"], 6: ["cuisiner"], 8: ["arroser les fleurs"], 10: ["repasser les vêtements", "faire le repassage"] };
  return ex.items.map((it, i) => ({ ...dien(`Image ${i + 1} : ___`, [dapAn(dap)[i].v, ...(themTv5[i + 1] || [])]), doc: `<img src="${I8(HINH[i])}" alt="${viecVi[i]}" width="96" height="96" />` }));
}, { consigne: "Nhìn hình, viết việc nhà bằng tiếng Pháp (động từ nguyên mẫu)." });
bt("TV6", "gta1cd3tv6", "a1-cd3-tv-hoat-dong", "Bữa nào?", "dien");
bt("TV7", "gta1cd3tv7", "a1-cd3-tv-tan-suat", "Trạng từ tần suất", "dien", { them: { 5: ["rarement"] } });
bt("TV8", "gta1cd3tv8", "a1-cd3-tv-thoi-gian-bieu", "Ngày của em", (ex, dap) => [viet(tron(ex.instr), mauViet(dap))]);

bt("NP1.1", "gta1cd3np11", "a1-cd3-np-er-doi", "Chọn dạng đúng của động từ -er", "chon");
bt("NP1.2", "gta1cd3np12", "a1-cd3-np-er-doi", "Chia động từ manger, acheter, préférer", "dien");
bt("NP1.3", "gta1cd3np13", "a1-cd3-np-er-doi", "Chuyển số ít, số nhiều", "dien");
bt("NP1.4", "gta1cd3np14", "a1-cd3-np-er-doi", "Sở thích của gia đình em", (ex, dap) => [viet(tron(ex.instr), mauViet(dap))]);

bt("NP2.1", "gta1cd3np21", "a1-cd3-np-phan-than", "Đại từ phản thân", "dien");
bt("NP2.2", "gta1cd3np22", "a1-cd3-np-phan-than", "Chia động từ phản thân", "dien");
bt("NP2.3", "gta1cd3np23", "a1-cd3-np-phan-than", "Phủ định với động từ phản thân", (ex, dap) => ex.items.map((it, i) => dien(`${tron(it)} → ___`, [dapAn(dap)[i].v.replace(/\.$/, "")])),
  { consigne: "Mettez à la forme négative. Viết cả câu." });
bt("NP2.4", "gta1cd3np24", "a1-cd3-np-phan-than", "Buổi sáng của em", (ex, dap) => [viet(tron(ex.instr), mauViet(dap))]);

bt("NP3.1", "gta1cd3np31", "a1-cd3-np-faire-aller", "Chọn dạng faire, aller, prendre", "chon");
bt("NP3.2", "gta1cd3np32", "a1-cd3-np-faire-aller", "au, à la, à l', aux hay chez?", "dien");
bt("NP3.3", "gta1cd3np33", "a1-cd3-np-faire-aller", "Động từ và giới từ", (ex, dap) => ex.items.map((it, i) => dien(tron(it).replace(/___\s+___/, "___"), [dapAn(dap)[i].v])),
  { consigne: "Điền faire, aller hoặc prendre đã chia, kèm du, de la, au, à la nếu cần (có thể là hai từ trong một chỗ trống)." });
bt("NP3.4", "gta1cd3np34", "a1-cd3-np-faire-aller", "Tuần của em", (ex, dap) => [viet("Viết 6 câu về tuần của em với faire, aller, prendre (nơi chốn, thể thao, phương tiện).", mauViet(dap))],
  { consigne: "Écrivez 6 phrases sur votre semaine avec faire, aller, prendre." });

bt("NP4.1", "gta1cd3np41", "a1-cd3-np-hoi-gio", "Nối câu hỏi với câu trả lời", (ex, dap) => {
  const i = NG.indexOf(ex);
  const choix = tron(NG[i + 1].x).replace(/^Réponses\s*:\s*/, "").split(" • ").map((x) => x.replace(/^[a-h]\.\s*/, ""));
  const dap1 = dap.split(" • ").map((x) => "abcdefgh".indexOf(x.trim().slice(-1)));
  return [ghep("Nối mỗi câu hỏi với câu trả lời.", ex.items.map((s) => tron(s).replace(/\s*→\s*___$/, "")), choix, dap1)];
}, { consigne: "Associez la question et la réponse." });
bt("NP4.2", "gta1cd3np42", "a1-cd3-np-hoi-gio", "Đặt trạng từ đúng chỗ", (ex, dap) => ex.items.map((it, i) => dien(`${tron(it)} → ___`, dapAn(dap)[i].v.split(" / ").map((x) => x.replace(/\.$/, "")))),
  { consigne: "Mettez l'adverbe à la bonne place. Viết cả câu." });
bt("NP4.3", "gta1cd3np43", "a1-cd3-np-hoi-gio", "Đặt câu hỏi về giờ và tần suất", (ex, dap) => {
  const themNp43 = {
    1: ["Tu te lèves à quelle heure ?", "À quelle heure est-ce que tu te lèves ?", "À quelle heure vous vous levez ?", "Vous vous levez à quelle heure ?"], 2: ["Il est quelle heure ?"],
    3: ["Tu travailles de quelle heure à quelle heure ?", "Vous travaillez de quelle heure à quelle heure ?", "De quelle heure à quelle heure vous travaillez ?"],
    4: ["Quel jour elle fait du yoga ?", "Elle fait du yoga quand ?", "Quand fait-elle du yoga ?"], 5: ["Combien de fois par mois vous allez au cinéma ?", "Vous allez combien de fois par mois au cinéma ?"],
    6: ["À quelle heure part le train ?", "À quelle heure le train part ?"], 7: ["Est-ce que tu fais souvent la cuisine ?", "Vous faites souvent la cuisine ?"], 8: ["Le cours dure combien de temps ?"],
    9: ["Ils vont à la piscine quand ?", "Quand vont-ils à la piscine ?", "Quel jour ils vont à la piscine ?"], 10: ["Il se couche à quelle heure ?", "À quelle heure se couche-t-il ?", "À quelle heure est-ce qu'il se couche ?"] };
  return ex.items.map((it, i) => dien(`${tron(it.replace(/\*\*(.*?)\*\*/, "« $1 »"))} → ___`, [...dapAn(dap)[i].v.split(" / "), ...(themNp43[i + 1] || [])]));
}, { consigne: "Đặt câu hỏi cho phần trong « » (giờ, ngày, tần suất). Hỏi bằng tu (vous cũng được). Cả ba cách đều đúng: lên giọng, est-ce que, đảo ngữ." });
bt("NP4.4", "gta1cd3np44", "a1-cd3-np-hoi-gio", "Chuẩn bị câu hỏi khảo sát", (ex, dap) => [viet("Viết 6 câu hỏi (giờ, tần suất) để hỏi một người bạn về một ngày bình thường của họ.", tron(dap).replace(/^Gợi ý câu hỏi:\s*/, "").replace(/\sCâu so sánh:.*$/, "").replace(/\s•\s/g, " "))],
  { consigne: "Préparez 6 questions (heure, fréquence)." });

bt("NP5.1", "gta1cd3np51", "a1-cd3-np-gioi-tu", "Chọn giới từ thời gian", "chon");
bt("NP5.2", "gta1cd3np52", "a1-cd3-np-gioi-tu", "Điền giới từ (nếu cần)", () => [
  ...tungO([["Le restaurant est ouvert ___ 12 h à 14 h 30.", ["de"]], ["Le restaurant est ouvert de 12 h ___ 14 h 30.", ["à"]]]),
  qcm("___ samedi prochain, je vais à Paris.", ["∅ (không cần giới từ)", "Le", "En"], 0, "Đáp án: không cần giới từ. « samedi prochain » là một ngày cụ thể."),
  ...tungO([["___ dimanche, je me repose toujours.", ["Le"]], ["La bibliothèque est ouverte ___ mardi au samedi.", ["du"]], ["La bibliothèque est ouverte du mardi ___ samedi.", ["au"]],
    ["Nous allons à la mer ___ août.", ["en"]], ["Je me lève ___ 6 h en semaine.", ["à"]], ["Je me lève à 6 h ___ semaine.", ["en"]], ["___ été, il fait chaud.", ["En"]],
    ["Le film finit ___ minuit.", ["à"]], ["Il est né ___ 2010.", ["en"]], ["Rendez-vous ___ 15 h devant la gare.", ["à"]]]),
], { consigne: "Complétez avec à, de, du, au, en, le. Mỗi câu một chỗ trống." });
bt("NP5.3", "gta1cd3np53", "a1-cd3-np-gioi-tu", "Đọc giờ mở cửa thư viện", () => [
  dien("La bibliothèque est ouverte quels jours ?", ["Du mardi au samedi", "Elle est ouverte du mardi au samedi"]),
  dien("Quels sont les horaires le mercredi ?", ["De 10 h à 19 h", "10 h à 19 h", "de 10h à 19h", "Le mercredi, elle est ouverte de 10 h à 19 h"]),
  dien("Elle ouvre à quelle heure le samedi ?", ["À 9 h", "9 h", "9h", "à 9h", "Le samedi, elle ouvre à 9 h"]),
  qcmXoay("Elle est ouverte le lundi ?", ["Non, elle est fermée le lundi.", "Oui, de 10 h à 19 h.", "Oui, de 9 h à 17 h."], 0),
  qcmXoay("Elle est ouverte samedi 12 avril ?", ["Non, samedi 12 avril, elle est fermée.", "Oui, de 9 h à 17 h.", "Oui, de 10 h à 19 h."], 0),
  dien("Elle ferme à quelle heure le vendredi ?", ["À 19 h", "19 h", "19h", "à 19h", "Le vendredi, elle ferme à 19 h"]),
], { consigne: "Đọc bảng giờ mở cửa thư viện bên trên rồi trả lời.",
  van: pHtml(["<strong>Bibliothèque : horaires</strong>", "Lundi : fermé", "Mardi à vendredi : 10 h à 19 h", "Samedi : 9 h à 17 h", "Dimanche : fermé", "Fermeture exceptionnelle samedi 12 avril"]) });
bt("NP5.4", "gta1cd3np54", "a1-cd3-np-gioi-tu", "Lịch tuần của em", (ex, dap) => [viet("Viết 6 câu về lịch tuần của em (giờ làm việc hoặc thời khoá biểu) với à, de... à, du... au, le + ngày.", mauViet(dap))],
  { consigne: "Écrivez 6 phrases avec à, de... à, du... au, le + jour." });

ht("HT 4.1", "gta1cd3ht41", /^4\.1/, "Hội thoại: hẹn lịch họp", "TP", () => [
  qcmXoay("Pourquoi Minh ne peut pas lundi ?", ["Il est occupé toute la journée.", "Il a un rendez-vous chez le dentiste.", "Il déjeune avec un client."], 0),
  qcmXoay("Pourquoi Sophie ne peut pas mardi matin ?", ["Elle a un rendez-vous chez le dentiste à 10 h.", "Elle est occupée toute la journée.", "Elle envoie un email à l'équipe."], 0),
  qcmXoay("Qu'est-ce que Minh fait à 13 h mardi ?", ["Il déjeune avec un client.", "Il va chez le dentiste.", "Il fait une réunion."], 0),
  qcmXoay("La réunion est quel jour, à quelle heure, où ?", ["Mardi, à 15 h, salle 204.", "Mardi, à 14 h, salle 204.", "Lundi, à 15 h, salle 402."], 0),
  dien("La réunion dure combien de temps ?", ["Une heure, une heure et demie maximum", "une heure et demie maximum", "Une heure ou une heure et demie", "une heure", "une heure et demie"])]);
ht("HT 4.2", "gta1cd3ht42", /^4\.2/, "Hội thoại: khảo sát nếp sinh hoạt", "TP", () => [
  dien("Quelle est la profession de M. Lambert ?", ["boulanger", "Il est boulanger"]),
  dien("Il se lève à quelle heure ?", ["À six heures moins le quart", "six heures moins le quart", "5 h 45", "à 5 h 45", "5h45", "Il se lève à six heures moins le quart"]),
  dien("Il va au travail comment ?", ["À pied", "Il va au travail à pied"]),
  qcmXoay("Pourquoi il fait rarement du sport ?", ["Il est trop fatigué le soir.", "Il n'aime pas le sport.", "Il travaille le soir."], 0),
  dien("Qui fait les courses ?", ["Sa femme", "C'est sa femme", "sa femme fait les courses"])]);
ht("HT 4.3", "gta1cd3ht43", /^4\.3/, "Hội thoại: so sánh thời gian biểu", "JR", () => [
  dien("Linh commence l'école à quelle heure ?", ["À sept heures", "sept heures", "7 h", "à 7 h", "7h", "Elle commence à sept heures"]),
  dien("Lucie finit l'école à quelle heure ?", ["À cinq heures moins le quart", "cinq heures moins le quart", "16 h 45", "à 16 h 45", "16h45", "Elle finit à cinq heures moins le quart"]),
  dien("Où déjeune Lucie ?", ["À la cantine", "cantine", "Elle déjeune à la cantine"]),
  qcmXoay("Qu'est-ce que Linh fait après le déjeuner ?", ["Elle fait la sieste.", "Elle fait de la danse.", "Elle va au cours d'anglais."], 0),
  qcmXoay("Qu'est-ce que Lucie fait le mercredi après-midi ?", ["Elle fait de la danse.", "Elle a cours.", "Elle fait la sieste."], 0)]);
ht("HT 4.4", "gta1cd3ht44", /^4\.4/, "Hội thoại: rủ bạn đi chơi", "JR", () => [
  qcmXoay("Pourquoi Inès ne peut pas aujourd'hui ?", ["Elle a un cours de piano à 17 h.", "Elle promène le chien.", "Elle doit rentrer pour le dîner."], 0),
  qcmXoay("Quel jour sont-ils libres ?", ["Mercredi après-midi.", "Mercredi matin.", "Aujourd'hui après les cours."], 0),
  qcmXoay("Qu'est-ce qu'Inès fait avant le rendez-vous ?", ["Elle déjeune à la maison et promène le chien.", "Elle fait du piano.", "Elle va à la boulangerie."], 0),
  qcmXoay("Le rendez-vous est où, à quelle heure ?", ["Devant la boulangerie, à côté du collège, vers 14 h 30.", "Au skatepark, à 17 h.", "Devant le collège, à 18 h."], 0),
  dien("Inès vient avec quoi ?", ["Avec son vélo", "son vélo", "vélo", "à vélo", "Elle vient avec son vélo"])]);

dh("6.1 [TP]", "gta1cd3dh61tp", /^6\.1 \[TP\]/, "Đọc: một ngày của Paul, thợ làm bánh", "TP", () => [
  dien("Paul se lève à quelle heure ?", ["À 3 h du matin", "3 h", "à 3 h", "3h", "À trois heures du matin", "Il se lève à 3 h"]),
  dien("Il va à la boulangerie comment ?", ["À vélo", "en vélo", "Il va à la boulangerie à vélo"]),
  qcmXoay("Qu'est-ce qu'il fait de 4 h à 7 h ?", ["Il prépare le pain et les croissants.", "Il vend le pain au magasin.", "Il fait la sieste."], 0),
  dien("Qui vend le pain ?", ["Sa femme, Marie", "Sa femme", "Marie", "Sa femme Marie"]),
  qcmXoay("Qu'est-ce qu'il fait après le déjeuner ?", ["Il fait la sieste.", "Il retourne à la boulangerie.", "Il sort avec ses amis."], 0),
  qcm("Vrai ou faux : Paul sort souvent le soir.", ["Vrai : il dîne au restaurant.", "Faux : « Je ne sors jamais le soir »."], 1),
  dien("Quel est son jour de repos ?", ["Le lundi", "lundi", "C'est le lundi"])]);
dh("6.1 [JR]", "gta1cd3dh61jr", /^6\.1 \[JR\]/, "Đọc: một ngày của Chloé, vận động viên bơi", "JR", () => [
  dien("Chloé est dans quelle classe ?", ["En quatrième", "quatrième", "4e", "en 4e", "Elle est en quatrième"]),
  dien("Elle se lève à quelle heure ?", ["À 5 h 45", "5 h 45", "5h45", "à 5h45", "À six heures moins le quart"]),
  dien("Elle nage combien de temps le matin ?", ["Une heure et quart", "1 h 15", "une heure quinze", "Elle nage une heure et quart"]),
  dien("Elle va au collège comment ?", ["En bus", "bus", "Elle va au collège en bus"]),
  qcmXoay("Qu'est-ce qu'elle fait le mercredi après-midi ?", ["De la musculation.", "De la natation en compétition.", "Elle voit ses amis."], 0),
  qcm("Vrai ou faux : Chloé fait ses devoirs à la bibliothèque.", ["Vrai : elle travaille à la bibliothèque.", "Faux : « elle fait ses devoirs à la maison »."], 1),
  qcmXoay("Qu'est-ce qu'elle fait le dimanche ?", ["Elle se repose et elle voit ses amis.", "Elle nage à la piscine.", "Elle fait de la musculation."], 0)]);
{
  const bangSau = (re) => { const i = NG.findIndex((e) => e.k === "h3" && re.test(e.x)); if (NG[i + 1]?.k !== "table") throw new Error("Không thấy bảng " + re); return bangHtml(NG[i + 1]); };
  dh("6.2 [TP]", "gta1cd3dh62tp", null, "Đọc: lịch làm việc của Hoa", "TP", () => [
    qcmXoay("Hoa fait du yoga quels jours ?", ["Le lundi et le jeudi.", "Le mardi et le vendredi.", "Le mercredi et le samedi."], 0),
    dien("Quel jour elle travaille à la maison ?", ["Le mercredi", "mercredi"]),
    dien("Elle a rendez-vous chez le dentiste quand ?", ["Jeudi à 15 h", "le jeudi à 15 h", "jeudi après-midi, à 15 h", "jeudi 15 h", "Jeudi à 15h"]),
    dien("Le vendredi, elle finit le travail à quelle heure ?", ["À 16 h", "16 h", "16h", "à 16h"]),
    qcmXoay("Elle est libre quels soirs ?", ["Le mercredi et le samedi.", "Le lundi et le jeudi.", "Le mardi et le vendredi."], 0),
    qcmXoay("Qu'est-ce qu'elle fait le samedi matin ?", ["Elle va au marché.", "Elle fait le ménage.", "Elle fait du yoga."], 0),
    dien("Avec qui elle va au cinéma ?", ["Avec Paul", "Paul"])], `<p><strong>Agenda de Hoa</strong></p>${bangSau(/^\[TP\] Lịch làm việc/)}`);
  dh("6.2 [JR]", "gta1cd3dh62jr", null, "Đọc: thời khoá biểu của Nathan", "JR", () => [
    qcmXoay("Nathan a sport quels jours ?", ["Le lundi et le jeudi.", "Le mardi et le vendredi.", "Le mercredi et le jeudi."], 0),
    dien("À quelle heure est la récréation ?", ["À 10 h 30", "10 h 30", "10h30", "à 10h30", "de 10 h 30 à 10 h 45"]),
    dien("Le mercredi, il finit à quelle heure ?", ["À 12 h", "12 h", "12h", "à 12h", "À midi", "midi"]),
    dien("Quel cours il a le mardi à 10 h 45 ?", ["Musique", "la musique", "de la musique", "Il a musique"]),
    dien("Il a combien de cours de maths par semaine ?", ["Quatre", "4", "quatre cours", "4 cours"]),
    dien("Qu'est-ce qu'il fait le vendredi à 15 h 30 ?", ["Le club échecs", "club échecs", "le club d'échecs", "Il va au club échecs"]),
    qcmXoay("Il mange à la cantine le mercredi ?", ["Non, il sort à 12 h.", "Oui, de 12 h à 13 h 30.", "Oui, avec ses amis du club."], 0)], `<p><strong>Emploi du temps de Nathan (6e B)</strong></p>${bangSau(/^\[JR\] Emploi du temps/)}`);
}
{
  const deDoc = (dt, id, ten, cau) => them({ id, bai: "a1-cd3-de-doc", dt, ten: `${CD} · ${ten}`, consigne: "Lisez le document et répondez aux questions.", van: `<p>${doanTag(/^7\.2/, dt)}</p>`, cau });
  deDoc("TP", "gta1cd3doctp", "Luyện đề Đọc: lịch hoạt động của thư viện", () => [
    qcmXoay("La médiathèque est ouverte le lundi ?", ["Non, elle est fermée le lundi.", "Oui, de 13 h à 19 h.", "Oui, de 10 h à 18 h."], 0),
    dien("Le vendredi, elle ferme à quelle heure ?", ["À 20 h", "20 h", "20h", "à 20h"]),
    dien("L'atelier de conversation est quel jour ?", ["Le samedi", "samedi", "le samedi de 10 h 30 à 12 h"]),
    qcmXoay("Combien coûte l'atelier ?", ["Il est gratuit.", "10 € par an.", "3 € par séance."], 0),
    dien("On peut garder un livre combien de temps ?", ["3 semaines maximum", "3 semaines", "trois semaines", "trois semaines maximum"])]);
  deDoc("JR", "gta1cd3docjr", "Luyện đề Đọc: lịch hoạt động nhà văn hoá thanh niên", () => [
    qcmXoay("Le Spot est ouvert le lundi ?", ["Non, il est ouvert du mardi au samedi.", "Oui, de 14 h à 19 h.", "Oui, de 10 h à 19 h."], 0),
    dien("Le mercredi, il ouvre à quelle heure ?", ["À 10 h", "10 h", "10h", "à 10h"]),
    dien("Le hip-hop est quel jour ?", ["Le mercredi", "mercredi", "le mercredi à 15 h"]),
    dien("Combien coûte l'inscription ?", ["10 € par an", "10 €", "10 euros", "dix euros par an", "10 euros par an"]),
    dien("Qu'est-ce qu'il faut apporter pour la sortie vélo ?", ["Son casque", "un casque", "casque", "votre casque", "le casque"])]);
}
bt("ÔL1", "gta1cd3ol1", "a1-cd3-on-lai", "Ôn: tính từ sở hữu và giờ", () => tungO([
  ["___ (je) frère se lève à 6 h.", ["Mon"]], ["___ (elle) parents travaillent de 8 h à 17 h.", ["Ses"]], ["Ses parents travaillent ___ 8 h à 17 h.", ["de"]],
  ["___ (nous) professeur est très patient.", ["Notre"]], ["___ (tu) amie Lucie fait du sport le samedi.", ["Ton"]], ["Ton amie Lucie fait du sport ___ samedi.", ["le"]],
  ["___ (ils) fille va à l'école à pied.", ["Leur"]], ["Leur fille va ___ école à pied.", ["à l'"]], ["Ma sœur est (sportif) ___ : elle nage tous les jours.", ["sportive"]],
]), { consigne: "Complétez. Mỗi câu một chỗ trống." });
bt("ÔL2", "gta1cd3ol2", "a1-cd3-on-lai", "Ôn: một người trong gia đình và ngày của họ", (ex, dap) => [viet(tron(ex.instr), mauViet(dap))]);

/* Bài kiểm tra cuối chủ đề 3: B, C, D (25 phút). Phần A (nghe) chờ audio. */
{
  const B = exSau(/^B\. Từ vựng và ngữ pháp/);
  const dB = ["onze heures moins le quart", "mangeons", "achète", "me lève", "vont", "faites", "prends", "Je ne bois jamais de café"];
  them({ id: "gta1cd3kt", bai: "a1-cd3-kiem-tra", ten: `${CD} · Bài kiểm tra cuối chủ đề`, timeLimit: 25,
    consigne: "Ba phần: Từ vựng và ngữ pháp, Đọc (văn bản bên trên), Viết. Đạt từ 50% thì sang phần tiếp theo.",
    van: `<p><strong>Phần C.</strong> ${vanSau(NG, /^C\. Đọc/)[0]}</p>`,
    cau: () => [
      ...B.items.slice(0, 8).map((it, i) => dien(`Từ vựng và ngữ pháp. ${tron(it)}`, [dB[i]])),
      dien("Từ vựng và ngữ pháp. Je travaille ___ 9 h à 18 h.", ["de"]), dien("Từ vựng và ngữ pháp. Je travaille de 9 h ___ 18 h.", ["à"]),
      qcmXoay("Đọc. La piscine est ouverte le dimanche ?", ["Non, elle est fermée le dimanche.", "Oui, de 9 h à 18 h.", "Oui, de 12 h à 20 h."], 0),
      dien("Đọc. Le samedi, elle ouvre à quelle heure ?", ["À 9 h", "9 h", "9h", "à 9h", "à 9 heures"]),
      qcmXoay("Đọc. L'aquagym est quels jours ?", ["Le mardi et le jeudi.", "Le lundi et le mercredi.", "Le samedi."], 0),
      dien("Đọc. Combien coûte l'entrée ?", ["4 €", "4 euros", "quatre euros", "4"]),
      viet("Viết. Racontez votre samedi typique (30 à 40 mots) : heures, activités, une tâche ménagère, un mot de fréquence."),
    ] });
  CHUA_AUDIO.push("gta1cd3kt: phần A (nghe, 6 điểm) chờ audio");
}
for (const [k, ma] of [["TV2", "CD3-VOC-01"], ["NA1", "CD3-PHON-01"], ["NA2", "CD3-PHON-02"], ["Bài nghe 1 đến 3 (a1-cd3-de-nghe)", "CD3-CO-01..03"]]) CHUA_AUDIO.push(`CD3 ${k}: chờ audio ${ma}`);
CHUA_AUDIO.push("CD3 TV4 (xếp thứ tự một ngày, nhiều thứ tự đúng) và NA3 (đánh dấu nối âm) không chuyển: chỉ hợp làm trên lớp");

/* ===== CHỦ ĐỀ 4 (Nourriture et courses) ===== */
NG = CD4; MA = "a1-cd4"; CD = "Nourriture";
// Số viết bằng chữ: chính tả 1990 nối gạch mọi số ghép (« deux-cent-cinquante »), nhận cả hai cách.
const so1990 = (v) => [v, v.replace(/(?<=\p{L}) (?=\p{L})/gu, "-")];
bt("Kiểm tra đầu vào", "gta1cd4dauvao", "a1-cd4-khoi-dong", "Bạn đã biết gì?", "abc", { consigne: "Chọn đáp án đúng. Làm lại bài này trước bài kiểm tra cuối chủ đề để so sánh." });
bt("TV1", "gta1cd4tv1", "a1-cd4-tv-thit-ca", "Nhìn hình, chọn từ", (ex, dap) => {
  // Hình Icons8 bộ « color », theo thứ tự đề: baguette, phô mai, cà chua, cá, chai nước, táo, trứng, gà quay, bánh sừng bò, sữa.
  const HINH = [36767, 12888, 18102, 12881, 13322, 13304, 12882, 33471, 36769, 12874];
  const alt = ["bánh mì que", "phô mai", "cà chua", "cá", "chai nước", "quả táo", "trứng", "gà quay", "bánh sừng bò", "chai sữa"];
  return tuEx.abc(ex, dap).map((q, i) => ({ ...q, doc: `<img src="${I8(HINH[i])}" alt="${alt[i]}" width="96" height="96" />` }));
}, { consigne: "Nhìn hình, chọn từ đúng (có mạo từ)." });
bt("TV3", "gta1cd4tv3", "a1-cd4-tv-cua-hang", "Mua ở đâu?", "dien");
bt("TV4", "gta1cd4tv4", "a1-cd4-tv-don-vi", "Chọn đơn vị", "dien");
bt("TV5", "gta1cd4tv5", "a1-cd4-tv-tien", "Đọc giá", (ex, dap) => ex.items.map((it, i) => dien(tron(it), so1990(dapAn(dap)[i].v))));
bt("TV6", "gta1cd4tv6", "a1-cd4-tv-so-thich", "Tìm từ lạc nhóm", (ex, dap) => ex.items.map((it, i) => { const d = dapAn(dap)[i]; return qcm("Từ nào lạc nhóm?", tron(it).split(" • "), d.v, loiGiai(d.v, d.chu)); }),
  { consigne: "Chọn từ lạc nhóm." });
bt("TV7", "gta1cd4tv7", "a1-cd4-tv-nha-hang", "Hoàn thành thực đơn", "dien", { consigne: "Hoàn thành thực đơn của nhà hàng « Chez Lili » với: entrée, plat, dessert, boisson, menu." });
bt("TV8", "gta1cd4tv8", "a1-cd4-tv-cua-hang", "Danh sách đi chợ", (ex, dap) => [viet(tron(ex.instr), mauViet(dap))]);

bt("NP1.1", "gta1cd4np11", "a1-cd4-np-bo-phan", "Chọn mạo từ bộ phận", "chon");
bt("NP1.2", "gta1cd4np12", "a1-cd4-np-bo-phan", "Mạo từ bộ phận hay mạo từ xác định?", "dien");
bt("NP1.3", "gta1cd4np13", "a1-cd4-np-bo-phan", "Từ thích đến ăn", "dien");
bt("NP1.4", "gta1cd4np14", "a1-cd4-np-bo-phan", "Bữa sáng của em", (ex, dap) => [viet(tron(ex.instr), mauViet(dap))]);

bt("NP2.1", "gta1cd4np21", "a1-cd4-np-pas-de", "Đúng hay sai?", (ex, dap) => ex.items.map((it, i) => {
  const v = dapAn(dap)[i].v; const dung = v.startsWith("V");
  return qcm(`Câu này đúng hay sai? ${tron(it)}`, [DS, SAI], dung ? 0 : 1, dung ? "Đáp án: Đúng." : `Đáp án: Sai. Câu đúng: ${v.replace(/^F:\s*/, "")}`);
}), { consigne: "Câu viết đúng hay sai?" });
bt("NP2.2", "gta1cd4np22", "a1-cd4-np-pas-de", "Điền de, d', le, la, les", "dien");
bt("NP2.3", "gta1cd4np23", "a1-cd4-np-pas-de", "Trả lời phủ định", "dien", { them: { 6: ["n'avons pas d'œufs"] }, consigne: "Répondez négativement. Viết phần sau « Non, »." });
bt("NP2.4", "gta1cd4np24", "a1-cd4-np-pas-de", "Thói quen ăn uống", (ex, dap) => [viet(tron(ex.instr), mauViet(dap))]);

bt("NP3.1", "gta1cd4np31", "a1-cd4-np-so-luong", "Chọn từ chỉ số lượng", "chon");
bt("NP3.2", "gta1cd4np32", "a1-cd4-np-so-luong", "de, d' hay không cần?", (ex, dap) => ex.items.map((it, i) => {
  const v = dapAn(dap)[i].v; const pa = ["de", "d'", "∅ (không cần)"];
  return qcm(tron(it), pa, v === "∅" ? 2 : pa.indexOf(v), v === "∅" ? "Đáp án: không cần. Sau số đếm hoặc quelques thì không có de." : `Đáp án: ${cham(v)}`);
}), { consigne: "Chọn de, d' hoặc không cần gì." });
bt("NP3.3", "gta1cd4np33", "a1-cd4-np-so-luong", "Viết lại với từ chỉ số lượng", (ex, dap) => ex.items.map((it, i) => dien(`${tron(it)} → ___`, [dapAn(dap)[i].v.replace(/\.$/, "")])),
  { consigne: "Réécrivez avec le mot entre parenthèses. Viết cả câu." });
bt("NP3.4", "gta1cd4np34", "a1-cd4-np-so-luong", "Công thức của em", (ex, dap) => [viet(tron(ex.instr), mauViet(dap))]);

bt("NP4.1", "gta1cd4np41", "a1-cd4-np-vouloir", "Chọn dạng đúng của động từ", "chon");
bt("NP4.2", "gta1cd4np42", "a1-cd4-np-vouloir", "Chia vouloir, pouvoir, boire, prendre", "dien");
bt("NP4.3", "gta1cd4np43", "a1-cd4-np-vouloir", "Nói lịch sự hơn", (ex, dap) => ex.items.map((it, i) => viet(tron(it), dapAn(dap)[i].v.split(" / ")[0])),
  { consigne: "Viết lại câu cho lịch sự hơn với je voudrais, j'aimerais hoặc vous pouvez." });
bt("NP4.4", "gta1cd4np44", "a1-cd4-np-vouloir", "Ở quán cà phê", (ex, dap) => [viet(tron(ex.instr), mauViet(dap))]);

bt("NP5.1", "gta1cd4np51", "a1-cd4-np-combien", "Chọn cách viết số đúng", (ex, dap) => ex.items.map((it, i) => {
  const s = tron(it); const m = s.match(/^(.*?)\s*:\s*\((.*)\)$/);
  if (!m) throw new Error("NP5.1 lệch: " + s);
  return qcm(`${m[1]} = ___`, m[2].split(" / ").map((x) => x.trim()), dapAn(dap)[i].v);
}), { consigne: "Chọn cách viết đúng." });
bt("NP5.2", "gta1cd4np52", "a1-cd4-np-combien", "Viết số bằng chữ", (ex, dap) => ex.items.map((it, i) => dien(tron(it), so1990(dapAn(dap)[i].v))));
bt("NP5.3", "gta1cd4np53", "a1-cd4-np-combien", "Đặt câu hỏi với combien", (ex, dap) => {
  const themNp53 = { 1: ["Combien coûte le kilo de cerises ?", "Les cerises coûtent combien ?"], 2: ["Combien de baguettes voulez-vous ?", "Tu veux combien de baguettes ?"], 3: ["Ça fait combien ?", "Je vous dois combien ?"],
    4: ["Combien d'élèves il y a ?", "Combien y a-t-il d'élèves ?"], 5: ["Vous achetez combien d'œufs ?", "Combien d'œufs tu achètes ?"], 6: ["Le menu coûte combien ?", "C'est combien, le menu ?"],
    7: ["Combien d'enfants a-t-elle ?", "Combien d'enfants elle a ?"], 8: ["Le vélo coûte combien ?", "C'est combien, le vélo ?"], 9: ["Vous prenez combien de croissants ?", "Combien de croissants tu prends ?"], 10: ["Le livre coûte combien ?", "C'est combien, le livre ?"] };
  return ex.items.map((it, i) => dien(`${tron(it.replace(/\*\*(.*?)\*\*/, "« $1 »"))} → ___`, [...dapAn(dap)[i].v.split(" / "), ...(themNp53[i + 1] || [])]));
}, { consigne: "Đặt câu hỏi cho phần trong « », dùng tu hoặc vous. Cả ba cách đều đúng: lên giọng, est-ce que, đảo ngữ." });
bt("NP5.4", "gta1cd4np54", "a1-cd4-np-combien", "Giá ở nước em", (ex, dap) => [viet(tron(ex.instr), mauViet(dap))]);

ht("HT 4.1", "gta1cd4ht41", /^4\.1/, "Hội thoại: ở hàng rau quả", "TP", () => [
  dien("Qu'est-ce que Hoa achète d'abord ?", ["Un kilo de tomates", "un kilo de tomates", "des tomates", "Elle achète un kilo de tomates"]),
  dien("Combien coûte une barquette de fraises ?", ["Quatre euros", "4 euros", "4 €", "4€", "quatre"]),
  qcmXoay("Pourquoi Hoa n'achète pas de mangues ?", ["La marchande n'a pas de mangues.", "Les mangues sont trop chères.", "Hoa n'aime pas les mangues."], 0),
  dien("Combien de pêches achète-t-elle ?", ["Quatre", "4", "quatre pêches", "4 pêches"]),
  qcmXoay("Hoa paie combien ? Combien de monnaie reçoit-elle ?", ["Neuf euros ; elle reçoit un euro.", "Dix euros ; elle ne reçoit rien.", "Huit euros ; elle reçoit deux euros."], 0)]);
ht("HT 4.2", "gta1cd4ht42", /^4\.2/, "Hội thoại: gọi món ở nhà hàng", "TP", () => [
  dien("La table est pour combien de personnes ?", ["Pour deux personnes", "deux personnes", "deux", "2", "2 personnes", "pour 2 personnes"]),
  dien("Combien coûte le menu de Mme Duval ?", ["Dix-huit euros", "18 euros", "18 €", "18€", "dix-huit"]),
  qcmXoay("Qu'est-ce que Mme Duval prend comme plat ?", ["Le poisson avec du riz.", "Un steak frites.", "La soupe à l'oignon."], 0),
  qcmXoay("M. Duval prend une entrée ?", ["Non, il ne prend pas d'entrée.", "Oui, la soupe à l'oignon.", "Oui, une salade."], 0),
  qcmXoay("Qu'est-ce qu'ils boivent ?", ["Une carafe d'eau et deux verres de vin rouge.", "Une bouteille d'eau minérale.", "Deux jus d'orange."], 0)]);
ht("HT 4.3", "gta1cd4ht43", /^4\.3/, "Hội thoại: ở căng tin", "JR", () => [
  qcmXoay("Pourquoi Mai ne prend pas la salade ?", ["Elle n'aime pas les carottes.", "Elle est végétarienne.", "Il n'y a plus de salade."], 0),
  dien("Qu'est-ce que Mai prend comme plat ?", ["Du poulet avec des frites", "du poulet frites", "le poulet avec des frites", "poulet frites", "du poulet"]),
  qcmXoay("Pourquoi Léo prend les pâtes ?", ["Il ne mange pas de viande.", "Il adore les pâtes.", "Il n'y a plus de poulet."], 0),
  qcmXoay("Léo mange du poisson ?", ["Oui, mais pas de viande.", "Non, jamais.", "Seulement le vendredi."], 0),
  dien("La cantine ferme à quelle heure ?", ["À 13 h 15", "13 h 15", "13h15", "à 13h15", "À une heure et quart"])]);
ht("HT 4.4", "gta1cd4ht44", /^4\.4/, "Hội thoại: ở quầy rạp phim", "JR", () => [
  dien("Combien coûte le grand pop-corn ?", ["Sept euros", "7 euros", "7 €", "7€", "sept"]),
  qcmXoay("Quelle taille Nina choisit-elle ?", ["Moyen.", "Petit.", "Grand."], 0),
  qcmXoay("Le pop-corn est sucré ou salé ?", ["Sucré.", "Salé.", "On ne sait pas."], 0),
  qcmXoay("Pourquoi Nina ne prend pas de jus de pomme ?", ["Il n'y a plus de jus.", "C'est trop cher.", "Elle préfère le coca."], 0),
  qcmXoay("Nina paie comment ?", ["Par carte.", "Avec un billet de dix euros.", "En pièces."], 0)]);

{
  const sauH2 = (re) => { const i = NG.findIndex((e) => e.k === "h2" && re.test(e.x)); if (i < 0) throw new Error("Không thấy " + re); return i; };
  dh("6.1 [TP]", "gta1cd4dh61tp", /^6\.1 \[TP\]/, "Đọc: tờ khuyến mãi siêu thị", "TP", () => [
    dien("Les promotions durent combien de jours ?", ["Cinq jours", "5 jours", "cinq", "5"]),
    dien("Combien coûte un kilo de tomates pendant la promotion ?", ["1,99 €", "1,99 euro", "1,99", "1,99€", "un euro quatre-vingt-dix-neuf"]),
    dien("Les tomates sont combien d'habitude ?", ["2,90 €", "2,90", "2,90€", "deux euros quatre-vingt-dix"]),
    qcmXoay("Vous achetez deux steaks hachés. Vous en avez combien ?", ["Trois : le troisième est gratuit.", "Deux.", "Quatre."], 0),
    dien("Il y a combien de yaourts dans un paquet ?", ["Huit", "8", "8 yaourts", "huit yaourts"]),
    dien("La livraison est gratuite à partir de combien ?", ["50 €", "50 euros", "50", "À partir de 50 €", "cinquante euros", "50 € d'achats"]),
    qcmXoay("Vrai ou faux : le magasin est fermé le dimanche.", ["Faux : il est ouvert le dimanche de 9 h à 12 h 30.", "Vrai : il est ouvert du lundi au samedi.", "Vrai : il ferme à 20 h."], 0),
    dien("À quelle heure le magasin ferme-t-il le samedi ?", ["À 20 h", "20 h", "20h", "à 20h", "à 20 heures"])]);
  const iJr = sauH2(/^6\.1 \[JR\]/);
  const bangJr = NG.find((e, k) => k > iJr && e.k === "table"), loiJr = NG.find((e, k) => k > iJr && e.k === "p");
  dh("6.1 [JR]", "gta1cd4dh61jr", null, "Đọc: thực đơn căng tin trong tuần", "JR", () => [
    qcmXoay("Qu'est-ce qu'on mange le lundi comme plat ?", ["Du poulet rôti et des haricots verts.", "Du poisson pané et du riz.", "Des lasagnes."], 0),
    dien("Quel jour il y a du poisson ?", ["Le mardi", "mardi"]),
    qcmXoay("Pourquoi il n'y a pas de menu le mercredi ?", ["Il n'y a pas de cantine le mercredi.", "Le chef est malade.", "C'est un jour végétarien."], 0),
    dien("Quel jour il y a un gâteau ?", ["Le jeudi", "jeudi"]),
    qcmXoay("Un élève végétarien peut manger à la cantine tous les jours ?", ["Oui : un repas végétarien est possible chaque jour.", "Non : seulement le jeudi.", "Non : il doit apporter son repas."], 0),
    dien("Combien coûte un repas pour un élève ?", ["3,50 €", "3,50", "3,50€", "3,50 euros", "trois euros cinquante"]),
    qcmXoay("On peut prendre combien de pain ?", ["Autant qu'on veut.", "Un morceau.", "Deux morceaux."], 0),
    dien("La cantine ferme à quelle heure ?", ["À 13 h 30", "13 h 30", "13h30", "à 13h30", "à une heure et demie"])],
    `<p><strong>Menu de la cantine</strong></p>${bangHtml(bangJr)}<p>${tron(loiJr.x)}</p>`);
  dh("6.2 [TP]", "gta1cd4dh62tp", /^6\.2 \[TP\]/, "Đọc: công thức salade de chèvre chaud", "TP", () => [
    dien("Cette recette est pour combien de personnes ?", ["Pour 2 personnes", "2 personnes", "deux personnes", "2", "deux"]),
    dien("On prépare ce plat en combien de temps (préparation et cuisson) ?", ["20 minutes", "vingt minutes", "20 min", "en 20 minutes"]),
    dien("Il faut combien de tomates ?", ["Deux", "2", "2 tomates", "deux tomates"]),
    dien("On coupe le fromage en combien de morceaux ?", ["En quatre morceaux", "quatre", "4", "4 morceaux", "quatre morceaux"]),
    dien("Le pain cuit où ?", ["Au four", "dans le four", "four"]),
    qcmXoay("Avec quoi on fait la sauce ?", ["De l'huile d'olive, du vinaigre et du sel.", "Du fromage et du pain.", "Des tomates et de la salade."], 0),
    qcmXoay("Qui ne peut pas manger ce plat ?", ["Les personnes allergiques au lait.", "Les végétariens.", "Les enfants."], 0)]);
  dh("6.2 [JR]", "gta1cd4dh62jr", /^6\.2 \[JR\]/, "Đọc: email rủ đi picnic", "JR", () => [
    dien("Le pique-nique est quel jour ?", ["Samedi", "le samedi", "C'est samedi"]),
    qcmXoay("Le rendez-vous est où et à quelle heure ?", ["Devant la grande fontaine du parc, à 12 h.", "À l'entrée du parc, à 14 h.", "Chez Camille, à midi et demie."], 0),
    qcmXoay("Qu'est-ce que Camille apporte ?", ["Des sandwichs et des chips.", "Un gâteau au chocolat.", "Des fruits et une couverture."], 0),
    qcmXoay("Qu'est-ce que Lucas doit apporter ?", ["Des boissons : de l'eau ou du jus de fruits.", "Une grande couverture.", "Des sandwichs au fromage."], 0),
    qcmXoay("Lucas peut apporter du coca ?", ["Non : « Pas de soda, s'il te plaît ».", "Oui, c'est sa boisson préférée.", "Oui, avec de l'eau."], 0),
    qcmXoay("Pourquoi Camille fait des sandwichs au fromage ?", ["Parce qu'Inès ne mange pas de porc.", "Parce qu'Hugo est végétarien.", "Parce qu'il n'y a plus de jambon."], 0),
    dien("Ils doivent répondre quand ?", ["Avant jeudi", "jeudi", "avant le jeudi"])]);
}

/* Luyện đề Nói phần 3: mỗi tình huống một bài ghi âm. Tờ giá thành danh sách trong văn bản, mỗi lời của
   giám khảo một lượt ghi âm; bài nói mẫu nằm ở phần đọc (đọc sau khi đã tự nói). */
{
  const tinh = (ma) => {
    const i = NG.findIndex((e) => e.k === "h3" && e.x === ma);
    if (i < 0) throw new Error("Không thấy tình huống " + ma);
    const [the, gia, gk] = [1, 2, 3].map((k) => tron(NG[i + k].x));
    const m = gia.match(/^\[HÌNH: ([^:]*):\s*(.*)\]$/);
    if (!m || !the.startsWith("Thẻ thí sinh:") || !gk.startsWith("Giám khảo")) throw new Error("Tình huống lệch " + ma);
    const dsGia = m[2].split(/\s*(?:•|\/)\s*/).filter(Boolean);
    return { the: the.replace(/^Thẻ thí sinh:\s*/, ""), tieuDe: m[1], dsGia, gk: gk.replace(/^Giám khảo \(gợi ý lời thoại\):\s*/, "").split(" • ") };
  };
  const noi3 = (id, ma, ten, dt) => {
    const t = tinh(ma);
    them({ id, bai: "a1-cd4-de-noi-3", dt, ghiAm: true, ten: `${CD} · ${ten}`,
      consigne: "Đọc thẻ thí sinh và tờ giá. Với mỗi lời của giám khảo, ghi âm câu trả lời: chào, nói số lượng, hỏi giá, trả tiền, cảm ơn. Bạn có tiền giấy 5, 10, 20 euro và tiền xu.",
      van: `<p><strong>Carte du candidat.</strong> <em>${t.the}</em></p><p><strong>${t.tieuDe.charAt(0).toUpperCase() + t.tieuDe.slice(1)}</strong></p><ul>${t.dsGia.map((x) => `<li>${x}</li>`).join("")}</ul>`,
      cau: () => t.gk.map((x) => viet(`L'examinateur : ${x}`)) });
  };
  noi3("gta1cd4noi3tp1", "Bài 1 [TP] (au marché)", "Nói phần 3: au marché", "TP");
  noi3("gta1cd4noi3tp2", "Bài 2 [TP] (à la boulangerie)", "Nói phần 3: à la boulangerie", "TP");
  noi3("gta1cd4noi3tp3", "Bài 3 [TP] (au restaurant)", "Nói phần 3: au restaurant", "TP");
  noi3("gta1cd4noi3jr1", "Bài 1 [JR] (à la cantine)", "Nói phần 3: à la cantine", "JR");
  noi3("gta1cd4noi3jr2", "Bài 2 [JR] (au magasin de cadeaux)", "Nói phần 3: au magasin de cadeaux", "JR");
  noi3("gta1cd4noi3jr3", "Bài 3 [JR] (au stand du cinéma)", "Nói phần 3: au stand du cinéma", "JR");
}

bt("ÔL1", "gta1cd4ol1", "a1-cd4-on-lai", "Ôn tổng hợp Chủ đề 1 đến 3", (ex, dap) => {
  const d = dapAn(dap);
  return ex.items.flatMap((it, i) => {
    const s = tron(it);
    if (i === 1) return tungO([["Ma sœur est ___ (grand) et blonde.", ["grande"]], ["Ma sœur est grande et ___ (blond).", ["blonde"]]]);
    if (i === 11) return tungO([["Je travaille ___ lundi au vendredi.", ["du"]], ["Je travaille du lundi ___ vendredi.", ["au"]]]);
    if (i === 16) return tungO([["C'est un garçon ___ (sportif) et gentil.", ["sportif"]], ["C'est un garçon sportif et ___ (gentil).", ["gentil"]]]);
    if ((s.match(/___/g) || []).length !== 1) throw new Error("ÔL1 câu nhiều ô chưa tách: " + s);
    return [dienHoacChon(s, d[i].v)];
  });
}, { consigne: "Complétez. Mỗi câu một chỗ trống." });

/* Bài kiểm tra cuối chủ đề 4: B, C, D (25 phút). Phần A (nghe) chờ audio. */
{
  const B = exSau(/^B\. Từ vựng và ngữ pháp/);
  const dB = [["du"], ["de"], ["de"], ["les"], ["buvons"], ["veux"], ["peuvent"], so1990("trois cent cinquante"), ["boucherie"]];
  them({ id: "gta1cd4kt", bai: "a1-cd4-kiem-tra", ten: `${CD} · Bài kiểm tra cuối chủ đề`, timeLimit: 25,
    consigne: "Ba phần: Từ vựng và ngữ pháp, Đọc (văn bản bên trên), Viết. Đạt từ 50% thì sang phần tiếp theo.",
    van: `<p><strong>Phần C.</strong> ${vanSau(NG, /^C\. Đọc/)[0]}</p>`,
    cau: () => [
      ...B.items.map((it, i) => dien(`Từ vựng và ngữ pháp. ${tron(it)}`, dB[i])),
      dien("Đọc. Combien coûte une baguette ?", ["1,20 €", "1,20", "1,20€", "un euro vingt", "1,20 euro"]),
      dien("Đọc. Vous payez 5 croissants. Vous repartez avec combien de croissants ?", ["Six", "6", "six croissants", "6 croissants"]),
      dien("Đọc. La boulangerie est fermée quel jour ?", ["Le mardi", "mardi"]),
      dien("Đọc. Elle ferme à quelle heure ?", ["À 19 h 30", "19 h 30", "19h30", "à 19h30", "à sept heures et demie"]),
      dien("Đọc. La tarte est pour combien de personnes ?", ["Six", "6", "six personnes", "6 personnes", "pour six personnes"]),
      viet("Viết. Vous organisez un repas d'anniversaire. Écrivez un message à un(e) ami(e) (30 à 40 mots) : il / elle achète quoi, combien, où ; vous préparez quoi."),
    ] });
  if (B.items.length !== dB.length) throw new Error("KT CD4 phần B đổi số câu");
  CHUA_AUDIO.push("gta1cd4kt: phần A (nghe, 6 điểm) chờ audio CD4-TEST-01");
}
for (const [k, ma] of [["TV2", "CD4-VOC-01"], ["NA1", "CD4-PHON-01"], ["NA2", "CD4-PHON-02"], ["NA3", "CD4-PHON-03"], ["Dictée 5.3", "CD4-PHON-04"], ["Bài nghe 1, 2 (a1-cd4-de-nghe)", "CD4-CO-01..02 TP/JR"]]) CHUA_AUDIO.push(`CD4 ${k}: chờ audio ${ma}`);
CHUA_AUDIO.push("CD4 4.6 (đóng vai hai người) không chuyển: chỉ hợp làm trên lớp");

/* ===== CHỦ ĐỀ 5: La ville et les lieux ===== */
NG = CD5; MA = "a1-cd5"; CD = "Ville";
// Nguồn CĐ5 ghi đáp án đúng ở phương án đầu của « (a / b) »: xoay theo id câu cho cố định (như qcmXoay).
const chonXoay = (ex, dap) => tuEx.chon(ex, dap).map((q) => {
  const k = [...q.id].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7) % q.options.length;
  const o = [...q.options.slice(k), ...q.options.slice(0, k)];
  return { ...q, options: o, answer: o.indexOf(q.options[q.answer]) };
});
bt("Kiểm tra đầu vào", "gta1cd5dauvao", "a1-cd5-khoi-dong", "Bạn đã biết gì?", "abc", { consigne: "Chọn đáp án đúng. Làm lại bài này trước bài kiểm tra cuối chủ đề để so sánh." });
bt("TV1", "gta1cd5tv1", "a1-cd5-tv-noi-cong-cong", "Nhìn hình, chọn từ", (ex, dap) => {
  // Hình Icons8 bộ « color », theo thứ tự đề: bệnh viện, hiệu thuốc, thư viện, rạp phim, bảo tàng, ngân hàng, toà thị chính, công viên, nhà thờ, sân bay.
  const HINH = [14865, "3rJFC2vi1fHH", "fLcGCYSAd69t", "CEik28xST8XJ", 17605, "G28e4CrB8mr1", 11857, "uKq70aYmEQbP", 17331, "qerRQWBCmFLD"];
  const alt = ["bệnh viện", "hiệu thuốc", "thư viện", "rạp chiếu phim", "bảo tàng", "ngân hàng", "toà thị chính", "công viên", "nhà thờ", "sân bay"];
  return tuEx.abc(ex, dap).map((q, i) => ({ ...q, doc: `<img src="${I8(HINH[i])}" alt="${alt[i]}" width="96" height="96" />` }));
}, { consigne: "Nhìn hình, chọn từ đúng (có mạo từ)." });
bt("TV3", "gta1cd5tv3", "a1-cd5-tv-cua-hang", "Đi đâu để làm gì?", "dien");
bt("TV4", "gta1cd5tv4", "a1-cd5-tv-phuong-tien", "en, à hay à pied?", "chon", { consigne: "Chọn en hoặc à." });
bt("TV5", "gta1cd5tv5", "a1-cd5-tv-chi-duong", "Chỉ đường", "dien");
bt("TV6", "gta1cd5tv6", "a1-cd5-tv-ve-tau", "Tìm từ lạc nhóm", (ex, dap) => ex.items.map((it, i) => { const d = dapAn(dap)[i]; return qcm("Từ nào lạc nhóm?", tron(it).split(" • "), d.v, loiGiai(d.v, d.chu)); }),
  { consigne: "Chọn từ lạc nhóm." });
bt("TV7", "gta1cd5tv7", "a1-cd5-tv-bien-bao", "Biển báo nghĩa là gì?", "abc");
bt("TV8", "gta1cd5tv8", "a1-cd5-tv-noi-cong-cong", "Khu phố của em", (ex, dap) => [viet(tron(ex.instr), mauViet(dap))]);

bt("NP1.1", "gta1cd5np11", "a1-cd5-np-gioi-tu", "Chọn giới từ", chonXoay);
bt("NP1.2", "gta1cd5np12", "a1-cd5-np-gioi-tu", "Nhìn sơ đồ, điền giới từ", "dien");
bt("NP1.3", "gta1cd5np13", "a1-cd5-np-gioi-tu", "Nói ngược lại", "dien", { consigne: "Viết vế còn thiếu với từ trái nghĩa: près de ↔ loin de, devant ↔ derrière." });
bt("NP1.4", "gta1cd5np14", "a1-cd5-np-gioi-tu", "Nơi em sống", (ex, dap) => [viet(tron(ex.instr), mauViet(dap))]);

bt("NP2.1", "gta1cd5np21", "a1-cd5-np-au-du", "Chọn au, à la, à l', aux", chonXoay);
bt("NP2.2", "gta1cd5np22", "a1-cd5-np-au-du", "Điền au, à la, à l', aux", "dien");
bt("NP2.3", "gta1cd5np23", "a1-cd5-np-au-du", "Điền du, de la, de l', des", "dien");
bt("NP2.4", "gta1cd5np24", "a1-cd5-np-au-du", "Thứ Bảy của em", (ex, dap) => [viet(tron(ex.instr), mauViet(dap))]);

bt("NP3.1", "gta1cd5np31", "a1-cd5-np-aller-venir", "Chọn dạng đúng của aller, venir", chonXoay);
bt("NP3.2", "gta1cd5np32", "a1-cd5-np-aller-venir", "Điền giới từ trước nơi chốn", "dien");
bt("NP3.3", "gta1cd5np33", "a1-cd5-np-aller-venir", "Từ aller sang venir", "dien", { consigne: "Viết phần sau « venir » với de, du, de la, de l', des hoặc de chez." });
bt("NP3.4", "gta1cd5np34", "a1-cd5-np-aller-venir", "Những người em biết", (ex, dap) => [viet(tron(ex.instr), mauViet(dap))]);

bt("NP4.1", "gta1cd5np41", "a1-cd5-np-menh-lenh", "Chọn dạng mệnh lệnh đúng", chonXoay);
bt("NP4.2", "gta1cd5np42", "a1-cd5-np-menh-lenh", "Chia ở mệnh lệnh thức", "dien");
bt("NP4.3", "gta1cd5np43", "a1-cd5-np-menh-lenh", "Từ câu kể sang lời chỉ dẫn", (ex, dap) => ex.items.map((it, i) => dien(tron(it), [dapAn(dap)[i].v])),
  { consigne: "Viết lại cả câu ở mệnh lệnh thức." });
bt("NP4.4", "gta1cd5np44", "a1-cd5-np-menh-lenh", "Đường đến nhà em", (ex, dap) => [viet(tron(ex.instr), mauViet(dap))]);

bt("NP5.1", "gta1cd5np51", "a1-cd5-np-il-y-a", "Il y a và số thứ tự", chonXoay);
bt("NP5.2", "gta1cd5np52", "a1-cd5-np-il-y-a", "Viết số thứ tự bằng chữ", "dien");
bt("NP5.3", "gta1cd5np53", "a1-cd5-np-il-y-a", "Trả lời phủ định", "dien");
bt("NP5.4", "gta1cd5np54", "a1-cd5-np-il-y-a", "Toà nhà của em", (ex, dap) => [viet(tron(ex.instr), mauViet(dap))]);

ht("HT 4.1", "gta1cd5ht41", /^4\.1/, "Hội thoại: hỏi đường đến bảo tàng", "TP", () => [
  dien("Qu'est-ce que le touriste cherche ?", ["Le musée des Beaux-Arts", "le musée", "Il cherche le musée des Beaux-Arts", "musée des Beaux-Arts"]),
  qcmXoay("Au feu, il faut tourner où ?", ["À gauche, dans la rue de la République.", "À droite, dans la rue de la République.", "Il faut aller tout droit."], 0),
  qcmXoay("Où est le musée ?", ["Sur la place des Terreaux, en face de la mairie.", "À côté de la gare.", "Au bout de la rue de la République."], 0),
  dien("Le musée est à combien de minutes à pied ?", ["Dix minutes", "10 minutes", "dix", "10", "À dix minutes", "à 10 minutes"]),
  dien("Quelle station de métro est près du musée ?", ["Hôtel de Ville", "la station Hôtel de Ville", "station Hôtel de Ville"])]);
ht("HT 4.2", "gta1cd5ht42", /^4\.2/, "Hội thoại: mua vé ở nhà ga", "TP", () => [
  dien("Lan va dans quelle ville ?", ["Marseille", "À Marseille", "Elle va à Marseille"]),
  qcmXoay("Elle achète quel billet ?", ["Un aller-retour.", "Un aller simple.", "Un carnet de tickets."], 0),
  dien("Le train de 9 h 12 arrive à quelle heure ?", ["À 12 h 40", "12 h 40", "12h40", "à 12h40"]),
  dien("Combien coûte le billet ?", ["98 €", "98 euros", "98", "98€", "quatre-vingt-dix-huit euros"]),
  dien("Le train part de quel quai ?", ["Du quai 7", "quai 7", "7", "le quai 7", "quai numéro 7"])]);
ht("HT 4.3", "gta1cd5ht43", /^4\.3/, "Hội thoại: đường đến sân vận động", "JR", () => [
  qcmXoay("Pourquoi Minh va au stade ?", ["Il a entraînement de foot à 17 h.", "Il va voir un match avec son père.", "Il cherche la piscine."], 0),
  qcmXoay("En sortant du collège, Minh tourne où ?", ["À droite.", "À gauche.", "Il va tout droit."], 0),
  dien("Il passe devant quel magasin ?", ["La boulangerie", "devant la boulangerie", "boulangerie", "une boulangerie"]),
  qcmXoay("Après le feu, il prend quelle rue ?", ["La deuxième rue à gauche.", "La première rue à droite.", "La troisième rue à gauche."], 0),
  qcmXoay("Où est le stade ?", ["Au bout de la rue, derrière la piscine.", "En face du collège.", "À côté de la boulangerie."], 0)]);
ht("HT 4.4", "gta1cd5ht44", /^4\.4/, "Hội thoại: hẹn ở trung tâm thành phố", "JR", () => [
  dien("Nam prend quelle ligne de métro ?", ["La ligne 1", "ligne 1", "1", "la 1"]),
  dien("Il descend à quelle station ?", ["Châtelet", "À Châtelet", "à la station Châtelet", "la station Châtelet"]),
  qcmXoay("Où est le rendez-vous ?", ["Devant la fontaine, sortie 3.", "Devant le cinéma, au deuxième étage.", "À la station La Défense."], 0),
  dien("Le film commence à quelle heure ?", ["À 14 h 30", "14 h 30", "14h30", "à 14h30", "à deux heures et demie"]),
  dien("Le cinéma est à quel étage ?", ["Au deuxième étage", "deuxième étage", "au 2e étage", "le deuxième", "deuxième"])]);

dh("6.1 [TP]", "gta1cd5dh61tp", /^6\.1 \[TP\]/, "Đọc: trang web văn phòng du lịch", "TP", () => [
  dien("L'office de tourisme est en face de quel bâtiment ?", ["L'hôtel de ville", "En face de l'hôtel de ville", "hôtel de ville", "de l'hôtel de ville"]),
  qcmXoay("Depuis la gare, on sort de quel côté ?", ["À droite.", "À gauche.", "Tout droit."], 0),
  dien("Combien de temps faut-il à pied depuis la gare ?", ["Environ 10 minutes", "10 minutes", "dix minutes", "environ dix minutes", "10 min"]),
  dien("Quel arrêt de bus faut-il prendre ?", ["Hôtel de Ville", "l'arrêt Hôtel de Ville", "arrêt Hôtel de Ville"]),
  dien("Le dimanche, l'office ferme à quelle heure ?", ["À 13 h", "13 h", "13h", "à 13h", "à une heure"]),
  qcmXoay("Combien coûte une visite guidée pour un enfant de 8 ans ?", ["Elle est gratuite.", "8 €.", "15 €."], 0),
  qcm("Vrai ou faux : le plan de la ville est payant.", ["Vrai : il coûte 8 €.", "Faux : « plans de la ville gratuits »."], 1),
  qcmXoay("Qu'est-ce qu'on peut louer ?", ["Des vélos électriques.", "Des voitures.", "Des scooters."], 0)]);
dh("6.1 [JR]", "gta1cd5dh61jr", /^6\.1 \[JR\]/, "Đọc: thông báo chuyến tham quan của lớp", "JR", () => [
  dien("Quelles classes vont au musée ?", ["Les classes de 5e", "5e", "les 5e", "les classes de cinquième", "cinquième"]),
  qcmXoay("Le rendez-vous est où et à quelle heure ?", ["Dans la cour du collège, à 8 h 15.", "À la gare, à 8 h 52.", "Devant le musée, à 10 h."], 0),
  qcmXoay("Comment les élèves vont à la gare ?", ["À pied.", "En car scolaire.", "En tramway."], 0),
  dien("Quel tramway prennent-ils à Lyon ?", ["Le T1", "T1", "le tramway T1", "le tram T1"]),
  qcmXoay("Où mangent-ils à midi ?", ["Dans le parc, à côté du musée.", "À la cantine du musée.", "Au restaurant de la gare."], 0),
  qcmXoay("Qu'est-ce qu'il faut apporter ?", ["Son repas et une bouteille d'eau.", "12 euros et un cahier.", "Un plan de Lyon."], 0),
  dien("À quelle heure les élèves rentrent au collège ?", ["À 17 h 30", "17 h 30", "17h30", "à 17h30", "à cinq heures et demie"]),
  dien("Il faut rendre l'autorisation avant quel jour ?", ["Avant le lundi 11 mars", "lundi 11 mars", "le lundi 11 mars", "le 11 mars", "lundi"])]);
dh("6.2 [TP]", "gta1cd5dh62tp", /^6\.2 \[TP\]/, "Đọc: email chỉ đường đến bữa tiệc", "TP", () => [
  dien("La fête est quel jour ?", ["Samedi", "samedi soir", "le samedi", "C'est samedi"]),
  dien("Quel tram faut-il prendre ?", ["Le tram A", "tram A", "A", "le A"]),
  dien("À quel arrêt faut-il descendre ?", ["Victor-Hugo", "à l'arrêt Victor-Hugo", "l'arrêt Victor-Hugo", "Victor Hugo"]),
  dien("La rue Sala est à gauche de quel magasin ?", ["La pharmacie", "de la pharmacie", "pharmacie"]),
  qcmXoay("L'immeuble de Karim est entre quels lieux ?", ["Une boulangerie et un restaurant italien.", "Une pharmacie et une fontaine.", "Une boulangerie et une pharmacie."], 0),
  dien("Karim habite à quel étage ?", ["Au quatrième étage", "quatrième étage", "au 4e étage", "quatrième", "le quatrième"]),
  qcm("Vrai ou faux : on peut prendre l'ascenseur.", ["Vrai : l'ascenseur est à droite.", "Faux : « Il n'y a pas d'ascenseur »."], 1),
  dien("La fête commence à quelle heure ?", ["À 20 h", "20 h", "20h", "à 20h", "à huit heures"])]);
dh("6.2 [JR]", "gta1cd5dh62jr", /^6\.2 \[JR\]/, "Đọc: tin nhắn hẹn ở sân trượt ván", "JR", () => [
  qcmXoay("Le rendez-vous est quand ?", ["Mercredi à 14 h.", "Samedi à 14 h.", "Mercredi à 17 h."], 0),
  dien("Léa prend quel bus ?", ["Le bus 7", "bus 7", "7", "le 7"]),
  dien("À quel arrêt elle descend ?", ["Piscine", "à l'arrêt Piscine", "l'arrêt Piscine"]),
  dien("Le skatepark est en face de quel lieu ?", ["La piscine", "de la piscine", "piscine"]),
  qcmXoay("Inès attend Léa où ?", ["À l'entrée, à côté du petit café.", "Devant la mairie.", "Derrière le terrain de foot."], 0),
  dien("Qu'est-ce qui est obligatoire ?", ["Le casque", "casque", "un casque", "son casque"]),
  qcmXoay("S'il pleut, elles vont où ?", ["À la maison des jeunes.", "À la bibliothèque.", "À la piscine."], 0)]);

/* Luyện đề Đọc (7.2): sáu tài liệu, mỗi bài lời dẫn + văn bản. Luyện đề Nghe (7.1) chờ audio. */
{
  const deDoc = (re, dt, id, ten, cau) => {
    const [loiDan, ...van] = vanSau(NG, re);
    them({ id, bai: "a1-cd5-de-doc", dt, ten: `${CD} · ${ten}`, consigne: loiDan, van: pHtml(van), cau });
  };
  deDoc(/^Bài 1 \[TP\]/, "TP", "gta1cd5doctp1", "Luyện đề Đọc: email chỉ đường của đồng nghiệp", () => [
    dien("La réunion est quel jour ?", ["Jeudi", "le jeudi", "C'est jeudi"]),
    qcm("Quelle ligne de métro faut-il prendre ?", ["La ligne 1", "La ligne 2", "La ligne 3"], 1),
    dien("À quelle station faut-il descendre ?", ["Belleville", "à Belleville", "la station Belleville"]),
    qcm("Le bureau est en face de quel lieu ?", ["La gare", "La poste", "Le café"], 1, "Đáp án: La poste. « en face de la poste »; le café est à côté du bureau, pas en face."),
    dien("Sophie propose de faire quoi à 9 h ?", ["Prendre un café ensemble", "prendre un café", "un café", "boire un café", "boire un café ensemble"])]);
  deDoc(/^Bài 1 \[JR\]/, "JR", "gta1cd5docjr1", "Luyện đề Đọc: tin nhắn của bạn thư", () => [
    qcm("Théo et son père attendent où ?", ["Dans le tram", "Devant la sortie principale de la gare", "Au parc"], 1),
    dien("À quelle heure ?", ["À 15 h", "15 h", "15h", "à 15h", "à trois heures"]),
    dien("Quel tram faut-il prendre ?", ["Le tram T2", "T2", "le T2", "tram T2"]),
    qcm("La maison de Théo est à côté de quel lieu ?", ["L'école de musique", "Le stade", "Le terrain de basket"], 2, "Đáp án: Le terrain de basket. « à côté du terrain de basket »; on passe devant l'école de musique."),
    qcmXoay("Qu'est-ce qu'ils font dimanche ?", ["Ils vont voir un match de foot au stade.", "Ils vont au parc à vélo.", "Ils prennent le tram pour la gare."], 0)]);
  deDoc(/^Bài 2 \[TP\]/, "TP", "gta1cd5doctp2", "Luyện đề Đọc: bảng thông tin ở nhà ga", () => [
    dien("Les guichets ferment à quelle heure ?", ["À 21 h", "21 h", "21h", "à 21h", "à neuf heures"]),
    dien("Les toilettes sont à côté de quel lieu ?", ["Du café Le Relais", "le café Le Relais", "le café", "café Le Relais", "du café"]),
    qcm("Vous avez une grosse valise. Où allez-vous la laisser ?", ["À l'accueil", "À la consigne, niveau -1", "Au guichet"], 1),
    dien("Vous allez à l'aéroport. Quelle sortie prenez-vous ?", ["La sortie Villette", "sortie Villette", "Villette"]),
    qcm("Vous avez perdu votre téléphone. Où allez-vous ?", ["À l'accueil, hall 1", "À la pharmacie", "Aux taxis"], 0, "Đáp án: À l'accueil, hall 1. « Objets trouvés : accueil, hall 1 »."),
  ]);
  deDoc(/^Bài 2 \[JR\]/, "JR", "gta1cd5docjr2", "Luyện đề Đọc: sơ đồ trường", () => [
    qcm("Vous êtes malade. Où allez-vous ?", ["À la cantine", "À l'infirmerie", "Au CDI"], 1),
    dien("La salle d'informatique est à quel étage ?", ["Au premier étage", "premier étage", "au 1er étage", "le premier", "premier"]),
    qcmXoay("Où est le CDI ?", ["Au deuxième étage, salle 208.", "Au rez-de-chaussée, à côté de l'accueil.", "Au premier étage, salle 110."], 0),
    qcm("Vous venez à vélo. Où laissez-vous votre vélo ?", ["Derrière le gymnase", "À côté du portail", "Devant la cantine"], 1),
    dien("Quand le CDI est-il fermé ?", ["Le mercredi après-midi", "mercredi après-midi", "le mercredi"])]);
  deDoc(/^Bài 3 \[TP\]/, "TP", "gta1cd5doctp3", "Luyện đề Đọc: lộ trình đi bộ", () => [
    dien("La promenade dure combien de temps ?", ["2 heures", "deux heures", "2 h", "2h"]),
    qcmXoay("Où commence la promenade ?", ["Place Bellecour, devant l'office de tourisme.", "Devant la cathédrale Saint-Jean.", "Sur le pont Bonaparte."], 0),
    qcmXoay("Après le pont, il faut tourner où ?", ["À droite.", "À gauche.", "Il faut aller tout droit."], 0),
    qcm("Comment monte-t-on à la basilique ?", ["À pied", "En bus", "En funiculaire"], 2),
    qcm("Qu'est-ce que l'office de tourisme conseille ?", ["Prendre un taxi", "Mettre de bonnes chaussures", "Partir après 22 h"], 1)]);
  deDoc(/^Bài 3 \[JR\]/, "JR", "gta1cd5docjr3", "Luyện đề Đọc: chuyến đi của câu lạc bộ", () => [
    qcmXoay("Le rendez-vous est où ?", ["À la maison des jeunes, devant la grande porte.", "À la gare routière.", "Au lac, à la plage."], 0),
    qcm("Comment les jeunes vont à la gare routière ?", ["À pied", "À vélo", "En car"], 1),
    dien("À quel arrêt faut-il descendre du car ?", ["Au terminus", "terminus", "le terminus"]),
    qcmXoay("Pourquoi faut-il apporter un pique-nique ?", ["Il n'y a pas de magasin au lac.", "Le restaurant est fermé le samedi.", "Le pique-nique est obligatoire."], 0),
    qcm("Qu'est-ce qui est obligatoire ?", ["Le casque et le maillot de bain", "Le pique-nique et le car", "Les chaussures de sport"], 0)]);
}

bt("ÔL1", "gta1cd5ol1", "a1-cd5-on-lai", "Ôn tổng hợp Chủ đề 1 đến 4", (ex, dap) => {
  const d = dapAn(dap);
  return ex.items.map((it, i) => {
    const s = tron(it);
    if ((s.match(/___/g) || []).length !== 1) throw new Error("ÔL1 CD5 câu nhiều ô: " + s);
    return dienHoacChon(s, d[i].v);
  });
}, { consigne: "Complétez. Mỗi câu một chỗ trống." });

/* Bài kiểm tra cuối chủ đề 5: B, C, D (25 phút). Phần A (nghe) chờ audio. */
{
  const B = exSau(/^B\. Từ vựng và ngữ pháp/);
  const dB = [["de la"], ["au"], ["du"], ["en"], ["Tournez"], ["Prends"], ["de"], ["troisième"], ["guichet"]];
  them({ id: "gta1cd5kt", bai: "a1-cd5-kiem-tra", ten: `${CD} · Bài kiểm tra cuối chủ đề`, timeLimit: 25,
    consigne: "Ba phần: Từ vựng và ngữ pháp, Đọc (văn bản bên trên), Viết. Đạt từ 50% thì sang phần tiếp theo.",
    van: `<p><strong>Phần C.</strong> ${vanSau(NG, /^C\. Đọc/)[0]}</p>`,
    cau: () => [
      ...B.items.map((it, i) => dien(`Từ vựng và ngữ pháp. ${tron(it)}`, dB[i])),
      dien("Đọc. Le rendez-vous est quel jour ?", ["Dimanche", "le dimanche", "dimanche à 11 h"]),
      dien("Đọc. Quelle ligne de métro Paul prend-il ?", ["La ligne 3", "ligne 3", "3", "la 3"]),
      dien("Đọc. À quelle station descend-il ?", ["Opéra", "à Opéra", "la station Opéra"]),
      dien("Đọc. Le marché est derrière quel bâtiment ?", ["Le théâtre", "derrière le théâtre", "théâtre"]),
      dien("Đọc. Le rendez-vous est à quelle heure ?", ["À 11 h", "11 h", "11h", "à 11h", "à onze heures"]),
      viet("Viết. Un(e) ami(e) vient chez vous samedi. Écrivez-lui un message (30 à 40 mots) pour expliquer le chemin de la gare (ou de l'arrêt de bus) jusqu'à chez vous."),
    ] });
  if (B.items.length !== dB.length) throw new Error("KT CD5 phần B đổi số câu");
  CHUA_AUDIO.push("gta1cd5kt: phần A (nghe, 6 điểm) chờ audio CD5-TEST-01");
}
for (const [k, ma] of [["TV2", "CD5-VOC-01"], ["NA1", "CD5-PHON-01"], ["NA2", "CD5-PHON-02"], ["Dictée 5.3", "CD5-PHON-03"], ["Bài nghe 1, 2, 3 (a1-cd5-de-nghe)", "CD5-CO-01..03 TP/JR"]]) CHUA_AUDIO.push(`CD5 ${k}: chờ audio ${ma}`);
CHUA_AUDIO.push("CD5 4.6 (đóng vai hai người) không chuyển: chỉ hợp làm trên lớp");

/* ===== CHỦ ĐỀ 6: Le logement ===== */
NG = CD6; MA = "a1-cd6"; CD = "Logement";
bt("TV10", "gta1cd6tv10", "a1-cd6-tv-nha-o", "Nhà nào, chỗ nào?", "abc");
bt("TV11", "gta1cd6tv11", "a1-cd6-tv-nha-o", "Nhà của em", (ex, dap) => [viet(tron(ex.instr), mauViet(dap))]);
bt("TV3", "gta1cd6tv3", "a1-cd6-tv-phong", "Phòng nào?", "dien");
bt("TV1", "gta1cd6tv1", "a1-cd6-tv-do-dac", "Nhìn hình, chọn đồ đạc", (ex, dap) => {
  // Hình Icons8 bộ « color », theo thứ tự đề.
  const HINH = [12839, 12830, 12841, 26126, 20700, 12823, "xcWBv5MbKpDC", 12844, 12840, 19190];
  const alt = ["giường", "ghế sofa", "cái bàn", "ghế tựa", "cái đèn", "tủ quần áo", "cái gương", "ti vi", "ghế bành", "cây cảnh"];
  return tuEx.abc(ex, dap).map((q, i) => ({ ...q, doc: `<img src="${I8(HINH[i])}" alt="${alt[i]}" width="96" height="96" />` }));
}, { consigne: "Nhìn hình, chọn từ đúng (có mạo từ)." });
bt("TV6", "gta1cd6tv6", "a1-cd6-tv-bep", "Tìm từ lạc nhóm", (ex, dap) => ex.items.map((it, i) => { const d = dapAn(dap)[i]; return qcm("Từ nào lạc nhóm?", tron(it).split(" • "), d.v, loiGiai(d.v, d.chu)); }),
  { consigne: "Chọn từ lạc nhóm." });
bt("TV4", "gta1cd6tv4", "a1-cd6-tv-mau-sac", "Màu gì?", "abc");
bt("TV5", "gta1cd6tv5", "a1-cd6-tv-mieu-ta", "Tìm từ trái nghĩa", "dien");
bt("TV7", "gta1cd6tv7", "a1-cd6-tv-thue-nha", "Đọc chữ viết tắt trong rao vặt", "abc", { dt: "TP" });
bt("TV8", "gta1cd6tv8", "a1-cd6-tv-phong-ngu", "Phòng của Léo", "dien", { dt: "JR" });
bt("TV9", "gta1cd6tv9", "a1-cd6-tv-lop-hoc", "Chọn đồ dùng", "abc");

bt("NP1.1", "gta1cd6np11", "a1-cd6-np-gioi-tu", "Chọn giới từ vị trí", chonXoay);
bt("NP1.2", "gta1cd6np12", "a1-cd6-np-gioi-tu", "Phòng của Chloé", "dien", { them: { 7: ["sur"], 9: ["au dessus de"] } });
bt("NP1.3", "gta1cd6np13", "a1-cd6-np-gioi-tu", "Đổi sang vị trí ngược lại", "dien", { consigne: "Viết vế còn thiếu với từ trái nghĩa: sur ↔ sous, devant ↔ derrière, au-dessus de ↔ au-dessous de." });
bt("NP1.4", "gta1cd6np14", "a1-cd6-np-gioi-tu", "Căn phòng của em", (ex, dap) => [viet(tron(ex.instr), mauViet(dap))]);

bt("NP2.1", "gta1cd6np21", "a1-cd6-np-il-y-a", "Chọn mạo từ", chonXoay);
bt("NP2.2", "gta1cd6np22", "a1-cd6-np-il-y-a", "Điền mạo từ sau il y a", "dien");
bt("NP2.3", "gta1cd6np23", "a1-cd6-np-il-y-a", "Viết ở phủ định", "dien");
bt("NP2.4", "gta1cd6np24", "a1-cd6-np-il-y-a", "Trong bếp có gì?", (ex, dap) => [viet(tron(ex.instr), mauViet(dap))]);

bt("NP3.1", "gta1cd6np31", "a1-cd6-np-mau-sac", "Chọn dạng đúng của màu", chonXoay);
bt("NP3.2", "gta1cd6np32", "a1-cd6-np-mau-sac", "Hợp giống và số", "dien");
bt("NP3.3", "gta1cd6np33", "a1-cd6-np-mau-sac", "Đổi danh từ, đổi màu", "dien", { consigne: "Danh từ đã đổi: viết lại từ chỉ màu cho đúng giống và số." });
bt("NP3.4", "gta1cd6np34", "a1-cd6-np-mau-sac", "Trang trí một căn phòng", (ex, dap) => [viet(tron(ex.instr), mauViet(dap))]);

bt("NP4.1", "gta1cd6np41", "a1-cd6-np-chi-dinh", "Chọn ce, cet, cette, ces", chonXoay);
bt("NP4.2", "gta1cd6np42", "a1-cd6-np-chi-dinh", "Điền ce, cet, cette, ces", "dien");
bt("NP4.3", "gta1cd6np43", "a1-cd6-np-chi-dinh", "Số ít, số nhiều", "dien", { consigne: "Đổi số ít sang số nhiều hoặc ngược lại: viết ce, cet, cette hoặc ces." });
bt("NP4.4", "gta1cd6np44", "a1-cd6-np-chi-dinh", "Ở cửa hàng nội thất", (ex, dap) => [viet(tron(ex.instr), mauViet(dap))]);

bt("NP5.1", "gta1cd6np51", "a1-cd6-np-hoi-nha", "Chọn từ đúng để hỏi", chonXoay);
bt("NP5.2", "gta1cd6np52", "a1-cd6-np-hoi-nha", "Điền từ để hỏi", "dien");
bt("NP5.3", "gta1cd6np53", "a1-cd6-np-hoi-nha", "Tìm câu hỏi", (ex, dap) => ex.items.map((it, i) => dien(tron(it), [dapAn(dap)[i].v])),
  { consigne: "Hoàn thành câu hỏi cho câu trả lời đứng trước. Phần được hỏi nằm trong « »." });
bt("NP5.4", "gta1cd6np54", "a1-cd6-np-hoi-nha", "Hỏi về một căn nhà", (ex, dap) => [viet(tron(ex.instr), mauViet(dap))]);

ht("HT 4.1", "gta1cd6ht41", /^4\.1/, "Hội thoại: gọi điện hỏi thuê căn hộ", "TP", () => [
  dien("L'appartement est libre quand ?", ["Le 1er septembre", "1er septembre", "le premier septembre", "Il est libre le 1er septembre"]),
  dien("Il y a combien de pièces ?", ["Deux pièces", "deux", "2", "2 pièces", "Il y a deux pièces"]),
  dien("L'appartement est à quel étage ?", ["Au quatrième étage", "quatrième étage", "au 4e étage", "le quatrième", "quatrième", "au quatrième"]),
  dien("Le loyer est de combien ?", ["580 euros", "580 €", "580€", "580", "580 euros par mois", "cinq cent quatre-vingts euros"]),
  qcmXoay("Quels appareils y a-t-il dans la cuisine ?", ["Un frigo et un four.", "Un lave-vaisselle et un four.", "Une machine à laver."], 0)]);
ht("HT 4.2", "gta1cd6ht42", /^4\.2/, "Hội thoại: đi xem nhà", "TP", () => [
  qcmXoay("Comment est la cuisine ?", ["Petite, mais claire.", "Grande et moderne.", "Petite et sombre."], 0),
  dien("Qu'est-ce qu'il n'y a pas dans la cuisine ?", ["Un lave-vaisselle", "de lave-vaisselle", "lave-vaisselle", "le lave-vaisselle", "Il n'y a pas de lave-vaisselle"]),
  dien("Qu'est-ce qu'il y a derrière l'immeuble ?", ["Un parc", "parc", "Il y a un parc"]),
  dien("Où sont les chambres ?", ["Au fond du couloir", "au bout du couloir", "Elles sont au fond du couloir"]),
  qcmXoay("Qu'est-ce qu'il y a dans la salle de bains ?", ["Une douche.", "Une baignoire.", "Les toilettes."], 0)]);
ht("HT 4.3", "gta1cd6ht43", /^4\.3/, "Hội thoại: phòng mới của Zoé", "JR", () => [
  dien("De quelle couleur sont les murs de la chambre de Zoé ?", ["Verts", "vert", "Ils sont verts"]),
  dien("Où est le bureau de Zoé ?", ["Devant la fenêtre", "Il est devant la fenêtre"]),
  qcmXoay("Qu'est-ce qu'il y a sur l'étagère ?", ["Des livres, des photos et des peluches.", "Des posters de foot.", "Une console et des jeux."], 0),
  dien("Avec qui Nam partage sa chambre ?", ["Avec son frère", "son frère", "Il partage sa chambre avec son frère"]),
  dien("Où est la console de Nam ?", ["Dans le salon", "le salon", "Elle est dans le salon"])]);
ht("HT 4.4", "gta1cd6ht44", /^4\.4/, "Hội thoại: tìm đồ trong lớp học", "JR", () => [
  dien("Qu'est-ce qu'An cherche ?", ["Sa trousse", "la trousse", "une trousse", "trousse"]),
  qcmXoay("De quelle couleur est la trousse ?", ["Rouge et noire.", "Rouge et bleue.", "Verte."], 0),
  dien("Qu'est-ce qu'il y a sous la chaise d'An ?", ["Son sac", "un sac", "sac", "le sac", "Il y a son sac"]),
  qcmXoay("Où est la trousse ?", ["Sur l'étagère, derrière le dictionnaire.", "Dans le sac, avec les livres.", "Sous la chaise de Lucas."], 0),
  dien("Le professeur demande de prendre un stylo de quelle couleur ?", ["Bleu", "un stylo bleu", "stylo bleu"])]);

dh("6.1 [TP]", "gta1cd6dh61tp", /^6\.1 \[TP\]/, "Đọc: nội quy toà nhà", "TP", () => [
  qcmXoay("Où est la gardienne ?", ["Au rez-de-chaussée, à gauche de l'entrée.", "Au premier étage, à droite.", "Dans la cour, derrière l'immeuble."], 0),
  dien("La gardienne est là quels jours ?", ["Du lundi au vendredi", "lundi au vendredi", "du lundi au vendredi, de 8 h à 12 h"]),
  qcmXoay("La poubelle jaune, c'est pour quoi ?", ["Le papier et le plastique.", "Le verre.", "Les restes du repas."], 0),
  qcmXoay("Où sont les vélos ?", ["Dans le garage à vélos, au sous-sol.", "Dans l'entrée.", "Dans le jardin."], 0),
  dien("Qu'est-ce qui est en panne ?", ["L'ascenseur", "ascenseur"]),
  qcm("Vrai ou faux : on peut faire du bruit à 23 h.", ["Vrai : la fête finit à minuit.", "Faux : « Pas de bruit après 22 h »."], 1),
  dien("La fête des voisins est quel jour ?", ["Le vendredi 29 mai", "vendredi 29 mai", "vendredi", "le 29 mai", "29 mai"]),
  qcmXoay("Qu'est-ce qu'il faut apporter à la fête ?", ["Un plat ou une boisson.", "Une table et des chaises.", "Un vélo."], 0)]);
dh("6.1 [JR]", "gta1cd6dh61jr", /^6\.1 \[JR\]/, "Đọc: nội quy phòng ở trại hè", "JR", () => [
  dien("Il y a combien de personnes par chambre ?", ["Quatre", "4", "quatre personnes", "4 personnes"]),
  dien("Où sont les douches ?", ["Au bout du couloir", "au fond du couloir", "Elles sont au bout du couloir"]),
  qcmXoay("Qu'est-ce qu'il faut faire avant 9 h ?", ["Faire son lit et ranger ses affaires.", "Téléphoner à ses parents.", "Manger une glace."], 0),
  dien("Où faut-il mettre les chaussures ?", ["Sous le lit", "sous son lit"]),
  qcm("Vrai ou faux : on peut manger dans la chambre.", ["Vrai : il y a une table et des chaises.", "Faux : « Il est interdit de manger dans les chambres »."], 1),
  qcmXoay("On peut utiliser son téléphone à quelle heure ?", ["De 18 h à 20 h.", "Avant 9 h.", "Après 22 h."], 0),
  dien("Qu'est-ce qu'on peut gagner le vendredi ?", ["Une glace", "glace", "une glace pour tout le monde"]),
  dien("Julie est dans quelle chambre ?", ["La chambre 12", "chambre 12", "12", "la 12", "dans la chambre 12"])]);
dh("6.2 [TP]", "gta1cd6dh62tp", /^6\.2 \[TP\]/, "Đọc: email giới thiệu nhà mới", "TP", () => [
  dien("Isabelle habite dans quelle ville ?", ["Rennes", "À Rennes", "dans la ville de Rennes"]),
  dien("L'appartement est à quel étage ?", ["Au cinquième étage", "cinquième étage", "au 5e étage", "cinquième", "au cinquième"]),
  dien("Il y a combien de chambres ?", ["Trois", "3", "trois chambres", "3 chambres"]),
  qcmXoay("Comment est la cuisine ?", ["Petite, mais neuve.", "Grande et claire.", "Ancienne et sombre."], 0),
  dien("De quelle couleur est la chambre des enfants ?", ["Jaune", "Elle est jaune"]),
  dien("Quel meuble manque dans l'appartement ?", ["Un canapé", "le canapé", "canapé"]),
  dien("Où est le marché ?", ["Devant l'immeuble", "juste devant l'immeuble", "Il est devant l'immeuble"]),
  qcmXoay("Quel est le problème de l'appartement ?", ["Le loyer est un peu cher.", "Le quartier est bruyant.", "Il n'y a pas de balcon."], 0)]);
dh("6.2 [JR]", "gta1cd6dh62jr", /^6\.2 \[JR\]/, "Đọc: tin nhắn của bạn thư tả nhà", "JR", () => [
  qcmXoay("Minh arrive chez Enzo quand ?", ["Dans une semaine.", "Demain.", "Dans un mois."], 0),
  qcmXoay("Qu'est-ce qu'il y a dans le jardin ?", ["Un arbre et une balançoire.", "Une piscine et un arbre.", "Une table et des chaises."], 0),
  dien("Les chambres sont à quel étage ?", ["Au premier étage", "premier étage", "au 1er étage", "premier", "au premier"]),
  dien("Le lit de Minh est à côté de quoi ?", ["De la fenêtre", "la fenêtre", "à côté de la fenêtre", "fenêtre"]),
  dien("De quelle couleur est la couette de Minh ?", ["Bleue", "bleu", "Elle est bleue"]),
  qcmXoay("Pourquoi faut-il bien fermer l'armoire ?", ["Le chat dort sur les pulls.", "La chambre est en désordre.", "L'armoire est très vieille."], 0),
  dien("Où est la console ?", ["Dans le salon", "le salon", "Elle est dans le salon"])]);

/* Luyện đề Đọc (7.1): rao vặt, quảng cáo; mỗi bài lời dẫn + văn bản. */
{
  const deDoc = (re, dt, id, ten, cau) => {
    const [loiDan, ...van] = vanSau(NG, re);
    them({ id, bai: "a1-cd6-de-doc", dt, ten: `${CD} · ${ten}`, consigne: loiDan, van: pHtml(van), cau });
  };
  deDoc(/^Bài 1 \[TP\]/, "TP", "gta1cd6doctp1", "Luyện đề Đọc: ba tin cho thuê nhà", () => [
    dien("Le studio est à quel étage ?", ["Au 5e étage", "5e étage", "au cinquième étage", "cinquième étage", "cinquième", "5e", "au 5e"]),
    qcm("Vous avez un chien. Quelle annonce choisissez-vous ?", ["L'annonce 1", "L'annonce 2", "L'annonce 3"], 1, "Đáp án: L'annonce 2. « Animaux acceptés »."),
    qcm("Quel appartement est meublé ?", ["Le studio", "Le deux-pièces", "Le trois-pièces"], 0, "Đáp án: Le studio. « Cuisine équipée » ở tin 3 không có nghĩa là nhà có đủ đồ đạc."),
    dien("Quand est-ce qu'on peut visiter le trois-pièces ?", ["Le samedi matin", "samedi matin", "le samedi", "samedi"]),
    qcm("Vous avez une voiture. Quelle annonce est bien pour vous ?", ["L'annonce 1", "L'annonce 2", "L'annonce 3"], 2, "Đáp án: L'annonce 3. Có « garage ».")]);
  deDoc(/^Bài 1 \[JR\]/, "JR", "gta1cd6docjr1", "Luyện đề Đọc: rao vặt ở trường", () => [
    dien("Le bureau et la chaise coûtent combien ?", ["35 €", "35 euros", "35€", "35", "trente-cinq euros"]),
    qcm("On peut téléphoner à Léa à quelle heure ?", ["À 12 h", "À 16 h", "À 18 h"], 2, "Đáp án: À 18 h. « après 17 h »."),
    qcm("Combien coûte l'étagère de Tom ?", ["Elle est gratuite.", "10 €", "35 €"], 0, "Đáp án: Elle est gratuite. « Je donne » nghĩa là cho, không bán."),
    dien("On peut prendre l'étagère quel jour ?", ["Mercredi", "mercredi après-midi", "le mercredi", "le mercredi après-midi"]),
    qcm("Que cherche Inès ?", ["Un bureau", "Une lampe", "Une chaise"], 1)]);
  deDoc(/^Bài 2 \[TP\]/, "TP", "gta1cd6doctp2", "Luyện đề Đọc: quảng cáo cửa hàng nội thất", () => [
    dien("La fête du canapé finit quel jour ?", ["Le 15 octobre", "15 octobre", "le quinze octobre"]),
    qcm("Vous achetez un canapé. Qu'est-ce que vous recevez ?", ["Une lampe", "Deux coussins", "Un tapis"], 1),
    qcm("La livraison est gratuite pour un achat de :", ["100 €", "250 €", "350 €"], 2, "Đáp án: 350 €. « à partir de 300 € d'achat »."),
    dien("Quel jour le magasin est-il toujours fermé ?", ["Le lundi", "lundi"], "Đáp án: Le lundi. Cửa hàng mở từ thứ Ba đến thứ Bảy, thêm một Chủ nhật."),
    qcm("Où est le parking ?", ["Derrière le magasin", "À côté du cinéma", "Devant le magasin"], 0, "Đáp án: Derrière le magasin. Cạnh rạp phim là cửa hàng, không phải bãi đỗ xe.")]);
  deDoc(/^Bài 2 \[JR\]/, "JR", "gta1cd6docjr2", "Luyện đề Đọc: cuộc thi trang trí phòng", () => [
    dien("Quel âge faut-il avoir pour participer ?", ["Entre 11 et 16 ans", "11 à 16 ans", "de 11 à 16 ans", "11-16 ans", "entre onze et seize ans"]),
    dien("Il faut envoyer combien de photos ?", ["Trois", "3", "trois photos", "3 photos"]),
    qcm("Il faut écrire un texte pour :", ["présenter sa famille", "présenter sa chambre", "acheter un bureau"], 1),
    qcm("Le premier prix, c'est :", ["un poster", "une lampe", "un bureau et une chaise"], 2),
    qcm("On a les résultats quel jour ?", ["Le 30 avril", "Le 15 mai", "Le 20 mai"], 1, "Đáp án: Le 15 mai. Ngày 30/4 là hạn gửi bài.")]);
  deDoc(/^Bài 3 \[TP\]/, "TP", "gta1cd6doctp3", "Luyện đề Đọc: tin tìm người ở ghép", () => [
    dien("Quelle est la profession de Paul ?", ["Cuisinier", "Il est cuisinier"]),
    qcm("Dans la chambre, il y a :", ["un lit, un bureau et une armoire", "un canapé et une télé", "une machine à laver"], 0),
    qcm("La fenêtre de la chambre est :", ["sur la rue", "sur le jardin", "sur la cour"], 1),
    dien("Quand est-ce que les colocataires dînent ensemble ?", ["Le dimanche soir", "dimanche soir", "le dimanche", "dimanche"]),
    qcm("Pour avoir la chambre, il faut :", ["téléphoner à Paul", "aller à Lille", "envoyer un message à Sarah"], 2)]);
  deDoc(/^Bài 3 \[JR\]/, "JR", "gta1cd6docjr3", "Luyện đề Đọc: chợ đồ cũ", () => [
    dien("Le vide-grenier est quel jour ?", ["Le dimanche 8 juin", "dimanche 8 juin", "dimanche", "le 8 juin", "8 juin", "le dimanche"]),
    qcm("On peut acheter :", ["des vélos et des voitures", "des petits meubles et des livres", "des fruits et des légumes"], 1),
    qcm("Tu as 13 ans et tu veux vendre tes jeux. C'est combien ?", ["1 €", "20 €", "C'est gratuit"], 2, "Đáp án: C'est gratuit. « gratuit pour les moins de 18 ans »."),
    dien("Qu'est-ce qu'il faut apporter pour l'atelier de 15 h ?", ["Une vieille chaise", "une chaise", "vieille chaise", "sa vieille chaise"]),
    qcm("S'il pleut, le vide-grenier est :", ["dans le gymnase", "à la mairie", "dans la cour"], 0)]);
}

/* Luyện đề Viết bài 2 (7.2): bốn đề tin nhắn, mỗi đề một câu tự luận kèm bài mẫu. */
{
  const deViet = (re, dt, id, ten) => {
    const [de, mau] = vanSau(NG, re);
    if (!/^Bài mẫu:/.test(mau || "")) throw new Error("Đề viết thiếu bài mẫu " + re);
    const bai = mau.replace(/^Bài mẫu:\s*/, "");
    const soTu = bai.split(/\s+/).filter((x) => /[a-zà-ÿœ0-9]/i.test(x)).length;
    if (soTu < 40) throw new Error(`Bài mẫu ${id} chỉ có ${soTu} từ`);
    them({ id, bai: "a1-cd6-de-viet-2", dt, ten: `${CD} · ${ten}`, cau: () => [viet(de, bai)],
      consigne: "Viết tin nhắn ít nhất 40 từ: lời chào, tin chính, phần tả, lời mời hoặc cảm nhận, lời kết và tên." });
  };
  deViet(/^Đề 1 \[TP\]/, "TP", "gta1cd6viettp1", "Viết bài 2: căn hộ mới, mời bạn ăn tối");
  deViet(/^Đề 2 \[TP\]/, "TP", "gta1cd6viettp2", "Viết bài 2: hướng dẫn cho bạn ở nhờ");
  deViet(/^Đề 1 \[JR\]/, "JR", "gta1cd6vietjr1", "Viết bài 2: phòng mới của em");
  deViet(/^Đề 2 \[JR\]/, "JR", "gta1cd6vietjr2", "Viết bài 2: đón bạn thư đến nhà");
}

bt("ÔL1", "gta1cd6ol1", "a1-cd6-on-lai", "Ôn tổng hợp Chủ đề 1 đến 5", (ex, dap) => {
  const d = dapAn(dap);
  return ex.items.map((it, i) => {
    const s = tron(it);
    if ((s.match(/___/g) || []).length !== 1) throw new Error("ÔL1 CD6 câu nhiều ô: " + s);
    if (i === 13) return dien(s, [d[i].v, "quatre-vingt", "quatre vingts"]);
    return dienHoacChon(s, d[i].v);
  });
}, { consigne: "Complétez. Mỗi câu một chỗ trống." });

/* Bài kiểm tra cuối chủ đề 6: B, C, D (25 phút). Phần A (nghe) chờ audio. */
{
  const B = exSau(/^B\. Từ vựng và ngữ pháp/);
  const dB = [["cuisine"], ["sous"], ["de"], ["blanche"], ["verts"], ["Cet"], ["ces"], ["de"], ["quatrième"]];
  if (B.items.length !== dB.length) throw new Error("KT CD6 phần B đổi số câu");
  them({ id: "gta1cd6kt", bai: "a1-cd6-kiem-tra", ten: `${CD} · Bài kiểm tra cuối chủ đề`, timeLimit: 25,
    consigne: "Ba phần: Từ vựng và ngữ pháp, Đọc (văn bản bên trên), Viết. Đạt từ 50% thì sang phần tiếp theo.",
    van: `<p><strong>Phần C.</strong> ${vanSau(NG, /^C\. Đọc/)[0]}</p>`,
    cau: () => [
      ...B.items.map((it, i) => dienHoacChon(`Từ vựng và ngữ pháp. ${tron(it)}`, dB[i][0])),
      dien("Đọc. La maison est dans quelle ville ?", ["Biarritz", "À Biarritz"]),
      dien("Đọc. Il y a combien de chambres ?", ["Deux", "2", "deux chambres", "2 chambres"]),
      dien("Đọc. Les chambres sont à quel étage ?", ["Au premier étage", "premier étage", "au 1er étage", "premier", "au premier"]),
      dien("Đọc. Qu'est-ce qu'il n'y a pas dans la maison ?", ["La télévision", "de télévision", "télévision", "une télévision", "la télé", "de télé"]),
      dien("Đọc. Quel est le prix pour une semaine ?", ["480 €", "480 euros", "480€", "480"]),
      viet("Viết. Vous écrivez un message à un(e) ami(e) pour présenter votre logement ou votre chambre : où c'est, les pièces ou les meubles, les couleurs. (40 mots minimum)"),
    ] });
  CHUA_AUDIO.push("gta1cd6kt: phần A (nghe, 6 điểm) chờ audio CD6-TEST-01");
}
for (const [k, ma] of [["TV2", "CD6-VOC-01"], ["NA1", "CD6-PHON-01"], ["NA2", "CD6-PHON-02"], ["Dictée 5.3", "CD6-PHON-03"]]) CHUA_AUDIO.push(`CD6 ${k}: chờ audio ${ma}`);

/* ===== CHỦ ĐỀ 7: Loisirs, goûts et météo ===== */
NG = CD7; MA = "a1-cd7"; CD = "Loisirs";
bt("TV1", "gta1cd7tv1", "a1-cd7-tv-the-thao", "Nhìn hình, chọn môn thể thao", (ex, dap) => {
  // Hình Icons8 bộ « color », theo thứ tự đề.
  const HINH = [16897, 16953, 12969, 33516, 16931, 16883, 16958, 16954, 16959, 16448];
  return tuEx.abc(ex, dap).map((q, i) => ({ ...q, doc: `<img src="${I8(HINH[i])}" alt="hình ${i + 1}" width="96" height="96" />` }));
}, { consigne: "Nhìn hình, chọn từ đúng (có mạo từ)." });
bt("TV3", "gta1cd7tv3", "a1-cd7-tv-nghe-thuat", "Nghệ sĩ nào, việc gì?", "dien");
bt("TV4", "gta1cd7tv4", "a1-cd7-tv-giai-tri", "Đi đâu, làm gì?", "abc");
bt("TV10", "gta1cd7tv10", "a1-cd7-tv-giai-tri", "Tìm từ lạc nhóm", (ex, dap) => ex.items.map((it, i) => { const d = dapAn(dap)[i]; return qcm("Từ nào lạc nhóm?", tron(it).split(" • "), d.v, loiGiai(d.v, d.chu)); }),
  { consigne: "Chọn từ lạc nhóm." });
bt("TV5", "gta1cd7tv5", "a1-cd7-tv-so-thich", "Thích đến mức nào?", "abc");
bt("TV11", "gta1cd7tv11", "a1-cd7-tv-so-thich", "Thời gian rảnh của em", (ex, dap) => [viet(tron(ex.instr), mauViet(dap))]);
bt("TV6", "gta1cd7tv6", "a1-cd7-tv-thoi-tiet", "Trời thế nào?", (ex, dap) => {
  const HINH = [15352, 15360, 15356, "pLiaaoa41R9n", 15346, 15341, "7q580FH1Tah7", "urESu1vxT0eG"];
  return tuEx.abc(ex, dap).map((q, i) => ({ ...q, doc: `<img src="${I8(HINH[i])}" alt="hình ${i + 1}" width="96" height="96" />` }));
}, { consigne: "Nhìn hình, chọn câu đúng." });
bt("TV7", "gta1cd7tv7", "a1-cd7-tv-mua", "Mùa nào, tháng nào?", "dien");
bt("TV8", "gta1cd7tv8", "a1-cd7-tv-dang-ky", "Ở quầy câu lạc bộ", "abc", { dt: "TP" });
bt("TV9", "gta1cd7tv9", "a1-cd7-tv-cau-lac-bo", "Trại hè của Tom", "dien", { dt: "JR" });

bt("NP1.1", "gta1cd7np11", "a1-cd7-np-jouer-faire", "Chọn giới từ đúng", chonXoay);
bt("NP1.2", "gta1cd7np12", "a1-cd7-np-jouer-faire", "Điền giới từ và mạo từ", "dien");
bt("NP1.3", "gta1cd7np13", "a1-cd7-np-jouer-faire", "Jouer hay faire?", "dien", { them: { 2: ["fais"], 9: ["faisons"] } });
bt("NP1.4", "gta1cd7np14", "a1-cd7-np-jouer-faire", "Gia đình em chơi gì?", (ex, dap) => [viet(tron(ex.instr), mauViet(dap))]);

bt("NP2.1", "gta1cd7np21", "a1-cd7-np-aimer", "Chọn từ đúng sau aimer", chonXoay);
bt("NP2.2", "gta1cd7np22", "a1-cd7-np-aimer", "Moi aussi hay moi non plus?", "dien");
bt("NP2.3", "gta1cd7np23", "a1-cd7-np-aimer", "Từ danh từ sang động từ", "dien", { consigne: "Thay danh từ bằng động từ nguyên mẫu." });
bt("NP2.4", "gta1cd7np24", "a1-cd7-np-aimer", "Thích và ghét", (ex, dap) => [viet(tron(ex.instr), mauViet(dap))]);

bt("NP3.1", "gta1cd7np31", "a1-cd7-np-savoir-devoir", "Chọn dạng đúng của động từ", chonXoay);
bt("NP3.2", "gta1cd7np32", "a1-cd7-np-savoir-devoir", "Chia savoir, devoir, pouvoir", "dien");
bt("NP3.3", "gta1cd7np33", "a1-cd7-np-savoir-devoir", "Savoir, pouvoir hay devoir?", "dien", { them: { 8: ["pouvez"] } });
bt("NP3.4", "gta1cd7np34", "a1-cd7-np-savoir-devoir", "Biết, có thể, phải", (ex, dap) => [viet(tron(ex.instr), mauViet(dap))]);

bt("NP4.1", "gta1cd7np41", "a1-cd7-np-thoi-tiet", "Il fait hay il y a?", chonXoay);
bt("NP4.2", "gta1cd7np42", "a1-cd7-np-thoi-tiet", "Hoàn thành bản tin thời tiết", "dien");
bt("NP4.3", "gta1cd7np43", "a1-cd7-np-thoi-tiet", "Viết ở phủ định", "dien");
bt("NP4.4", "gta1cd7np44", "a1-cd7-np-thoi-tiet", "Thời tiết nơi em ở", (ex, dap) => [viet(tron(ex.instr), mauViet(dap))]);

bt("NP5.1", "gta1cd7np51", "a1-cd7-np-cau-hoi", "Chọn từ để hỏi", chonXoay);
bt("NP5.2", "gta1cd7np52", "a1-cd7-np-cau-hoi", "Quel, quelle, quels, quelles", "dien");
bt("NP5.3", "gta1cd7np53", "a1-cd7-np-cau-hoi", "Tìm câu hỏi", "dien", { consigne: "Điền từ để hỏi. Phần được hỏi nằm trong « ».", them: { 1: ["Quel jour"] } });
bt("NP5.4", "gta1cd7np54", "a1-cd7-np-cau-hoi", "Phỏng vấn một người bạn mới", (ex, dap) => [viet(tron(ex.instr), mauViet(dap))]);

ht("HT 4.1", "gta1cd7ht41", /^4\.1/, "Hội thoại: rủ bạn đi xem ca nhạc", "TP", () => [
  dien("Le concert est quel jour ?", ["Samedi soir", "samedi", "le samedi", "le samedi soir"]),
  qcmXoay("C'est quelle musique ?", ["Du jazz.", "Du rock.", "De la musique classique."], 0),
  dien("Le concert commence à quelle heure ?", ["À 20 h 30", "20 h 30", "20h30", "à 20h30"]),
  qcmXoay("S'il pleut, le concert est où ?", ["Dans la salle des fêtes.", "Dans le parc.", "Chez Mathieu."], 0),
  dien("De quel instrument joue la sœur de Hạnh ?", ["Du saxophone", "le saxophone", "saxophone", "elle joue du saxophone"])]);
ht("HT 4.2", "gta1cd7ht42", /^4\.2/, "Hội thoại: đăng ký lớp bơi", "TP", () => [
  dien("Dũng veut s'inscrire à quel cours ?", ["Un cours de natation", "natation", "la natation", "cours de natation", "au cours de natation"]),
  qcmXoay("Pourquoi est-ce que Dũng ne peut pas venir le mardi ?", ["Il doit travailler.", "Le cours est complet.", "Il ne sait pas nager."], 0),
  dien("Il choisit quel jour ?", ["Le samedi", "samedi"]),
  dien("Quel est le tarif pour trois mois ?", ["120 euros", "120 €", "120€", "120", "cent vingt euros"]),
  qcmXoay("Qu'est-ce que Dũng doit apporter ?", ["Un maillot de bain, une serviette et un bonnet.", "Un ballon et des chaussures de sport.", "Une bouteille d'eau et un parapluie."], 0)]);
ht("HT 4.3", "gta1cd7ht43", /^4\.3/, "Hội thoại: sở thích của hai bạn mới quen", "JR", () => [
  qcmXoay("Où sont Emma et Phong ?", ["En colonie de vacances.", "Au collège.", "À la piscine."], 0),
  qcmXoay("Quels sports fait Phong ?", ["Du basket et du skate.", "Du foot et du judo.", "Du basket et de la natation."], 0),
  dien("De quel instrument joue Emma ?", ["De la batterie", "la batterie", "batterie", "elle joue de la batterie"]),
  qcm("Est-ce qu'Emma aime les jeux vidéo ?", ["Oui, beaucoup.", "Non, pas du tout.", "Oui, un peu."], 1),
  dien("Qu'est-ce que Phong et Emma aiment tous les deux ?", ["Les mangas", "mangas", "lire des mangas", "des mangas"])]);
ht("HT 4.4", "gta1cd7ht44", /^4\.4/, "Hội thoại: trời mưa thì làm gì?", "JR", () => [
  qcmXoay("Quel temps fait-il aujourd'hui ?", ["Il pleut et il y a du vent.", "Il fait beau.", "Il neige et il fait froid."], 0),
  qcmXoay("Pourquoi est-ce que Vy ne peut pas sortir demain ?", ["Elle doit aller chez sa tante.", "Elle doit faire ses devoirs.", "Elle est malade."], 0),
  qcmXoay("Pourquoi est-ce que Vy ne veut pas aller à la patinoire ?", ["Elle n'aime pas le froid.", "C'est trop cher.", "La patinoire est fermée."], 0),
  dien("Le film est à quelle heure ?", ["À 15 h 20", "15 h 20", "15h20", "à 15h20"]),
  dien("Où est le rendez-vous ?", ["Devant le cinéma", "devant le ciné", "au cinéma"])]);

dh("6.1 [TP]", "gta1cd7dh61tp", /^6\.1 \[TP\]/, "Đọc: chương trình nhà văn hoá", "TP", () => [
  dien("Le film est quel jour ?", ["Le mercredi 4 mars", "mercredi 4 mars", "mercredi", "le 4 mars", "4 mars", "le mercredi"]),
  dien("Un enfant paie combien pour le film ?", ["4 €", "4 euros", "4€", "4", "quatre euros"]),
  qcmXoay("Qui joue Mozart ?", ["L'orchestre des jeunes.", "Claire Aubry.", "Marco."], 0),
  qcmXoay("Qu'est-ce qu'il faut faire pour aller au concert ?", ["Réserver par téléphone.", "Payer 6 euros.", "Apporter des chaussures confortables."], 0),
  qcm("Vrai ou faux : on peut voir l'exposition le lundi.", ["Vrai : « de 10 h à 18 h ».", "Faux : « tous les jours sauf le lundi »."], 1),
  qcmXoay("Que montre l'exposition ?", ["Des photos.", "Des peintures.", "Des instruments de musique."], 0),
  dien("Le cours de danse finit à quelle heure ?", ["À 20 h", "20 h", "20h", "à 20h", "vingt heures", "à vingt heures"]),
  dien("Qu'est-ce qu'il faut apporter au cours de danse ?", ["Des chaussures confortables", "des chaussures", "chaussures confortables", "chaussures"])]);
dh("6.1 [JR]", "gta1cd7dh61jr", /^6\.1 \[JR\]/, "Đọc: câu lạc bộ ở trường", "JR", () => [
  dien("Le club théâtre est quel jour ?", ["Le lundi", "lundi"]),
  dien("Le club échecs est où ?", ["Au CDI", "CDI", "le CDI"]),
  dien("Il y a combien de places à l'atelier cuisine ?", ["12", "12 places", "douze", "douze places"]),
  dien("Qu'est-ce qu'il faut apporter à l'atelier cuisine ?", ["Un tablier", "tablier"]),
  qcmXoay("Où est-ce qu'on joue au ping-pong quand il pleut ?", ["Au gymnase.", "Dans la cour.", "À la cantine."], 0),
  qcm("Vrai ou faux : il faut payer pour les clubs.", ["Vrai : « il y a seulement 12 places ».", "Faux : « Les clubs sont gratuits »."], 1),
  dien("Il faut s'inscrire avant quelle date ?", ["Avant le 25 septembre", "le 25 septembre", "25 septembre"])]);
dh("6.2 [TP]", "gta1cd7dh62tp", /^6\.2 \[TP\]/, "Đọc: bưu thiếp từ Bretagne", "TP", () => [
  dien("Nathalie est en vacances dans quelle région ?", ["En Bretagne", "Bretagne", "la Bretagne"]),
  qcmXoay("Quel temps fait-il le matin ?", ["Il y a du brouillard et il fait frais.", "Il fait beau et chaud.", "Il y a un orage."], 0),
  dien("Quel sport fait Thomas ?", ["Du vélo", "vélo", "le vélo", "il fait du vélo"]),
  dien("Quelle activité fait Nathalie ?", ["De la peinture", "la peinture", "peinture", "des cours de peinture", "elle fait de la peinture"]),
  qcmXoay("Comment est l'eau ?", ["Froide.", "Chaude.", "Sale."], 0),
  qcmXoay("Qu'est-ce qu'ils font quand il pleut ?", ["Ils visitent des musées ou ils mangent des crêpes.", "Ils font du vélo.", "Ils restent sur la plage."], 0),
  qcmXoay("Qu'est-ce qu'ils font demain ?", ["Une excursion en bateau.", "Un pique-nique.", "Un concert."], 0),
  dien("Ils rentrent quel jour ?", ["Le 22 août", "22 août", "le vingt-deux août"])]);
dh("6.2 [JR]", "gta1cd7dh62jr", /^6\.2 \[JR\]/, "Đọc: thư từ trại hè", "JR", () => [
  qcmXoay("Où est Jade ?", ["En colo, à la montagne.", "Chez Mai.", "À la mer, avec ses parents."], 0),
  dien("Il y a combien d'animateurs ?", ["Quatre", "4", "quatre animateurs", "4 animateurs"]),
  dien("Avec qui Jade dort sous la tente ?", ["Avec Zoé et Inaya", "Zoé et Inaya", "avec Inaya et Zoé", "Inaya et Zoé"]),
  dien("Quel atelier fait Jade ?", ["Du théâtre", "théâtre", "le théâtre", "l'atelier théâtre"]),
  qcmXoay("Quel temps fait-il la nuit ?", ["Il fait très froid.", "Il fait chaud.", "Il pleut toujours."], 0),
  qcmXoay("Qu'est-ce que Jade n'aime pas trop ?", ["La cuisine de la cantine.", "L'accrobranche.", "Les ateliers."], 0),
  dien("Jade rentre quel jour ?", ["Samedi", "le samedi"])]);

/* Luyện đề Viết bài 2 (7.1): sáu đề tin nhắn, bưu thiếp, mỗi đề một câu tự luận kèm bài mẫu. */
{
  const deViet = (re, dt, id, ten) => {
    const [de, mau] = vanSau(NG, re);
    if (!/^Bài mẫu:/.test(mau || "")) throw new Error("Đề viết thiếu bài mẫu " + re);
    const bai = mau.replace(/^Bài mẫu:\s*/, "");
    const soTu = bai.split(/\s+/).filter((x) => /[a-zà-ÿœ0-9]/i.test(x)).length;
    if (soTu < 40) throw new Error(`Bài mẫu ${id} chỉ có ${soTu} từ`);
    them({ id, bai: "a1-cd7-de-viet-2", dt, ten: `${CD} · ${ten}`, cau: () => [viet(de, bai)],
      consigne: "Viết ít nhất 40 từ: lời chào, trả lời đủ các ý của đề, lời kết và tên." });
  };
  deViet(/^Đề 1 \[TP\]/, "TP", "gta1cd7viettp1", "Viết bài 2: bưu thiếp từ bãi biển");
  deViet(/^Đề 2 \[TP\]/, "TP", "gta1cd7viettp2", "Viết bài 2: rủ bạn đi xem ca nhạc");
  deViet(/^Đề 3 \[TP\]/, "TP", "gta1cd7viettp3", "Viết bài 2: tìm bạn chơi thể thao");
  deViet(/^Đề 1 \[JR\]/, "JR", "gta1cd7vietjr1", "Viết bài 2: bưu thiếp từ trại hè");
  deViet(/^Đề 2 \[JR\]/, "JR", "gta1cd7vietjr2", "Viết bài 2: từ chối và đề nghị việc khác");
  deViet(/^Đề 3 \[JR\]/, "JR", "gta1cd7vietjr3", "Viết bài 2: làm quen bạn thư");
}

/* Luyện đề Nói phần 2 (7.2): ghi âm, rút 6 trong 12 thẻ mỗi lượt. Thẻ KHÔNG trùng sáu thẻ mẫu ở trang bài học. */
{
  const noi2 = (id, dt, ten, the) => {
    if (the.length !== 12) throw new Error(id + " phải đủ 12 thẻ");
    them({ id, bai: "a1-cd7-de-noi-2", dt, ghiAm: true, bocThe: { tien: "Phần 2.", so: 6 }, ten: `${CD} · ${ten}`,
      consigne: "Bạn rút 6 thẻ. Với mỗi thẻ, ghi âm một câu hỏi đầy đủ cho giám khảo: có động từ, dùng « vous », đổi từ để hỏi giữa các thẻ. Bấm Làm lại để rút thẻ khác.",
      cau: () => the.map(([t, m]) => viet(`Phần 2. Posez une question à l'examinateur avec la carte : « ${t} »`, m)) });
  };
  noi2("gta1cd7noi2tp", "TP", "Nói phần 2: 12 thẻ người lớn", [
    ["Musique ?", "Quelle musique est-ce que vous écoutez ?"],
    ["Cinéma ?", "Combien de fois par mois est-ce que vous allez au cinéma ?"],
    ["Vacances ?", "Où est-ce que vous partez en vacances ?"],
    ["Restaurant ?", "Avec qui est-ce que vous allez au restaurant ?"],
    ["Hiver ?", "Qu'est-ce que vous faites en hiver ?"],
    ["Week-end ?", "Qu'est-ce que vous faites le week-end ?"],
    ["Voyage ?", "Est-ce que vous aimez voyager en train ?"],
    ["Cuisine ?", "Est-ce que vous savez cuisiner ?"],
    ["Pluie ?", "Qu'est-ce que vous faites quand il pleut ?"],
    ["Concert ?", "Quand est-ce que vous allez à un concert ?"],
    ["Travail ?", "Comment est-ce que vous allez au travail ?"],
    ["Internet ?", "Combien de temps par jour est-ce que vous surfez sur Internet ?"]]);
  noi2("gta1cd7noi2jr", "JR", "Nói phần 2: 12 thẻ Junior", [
    ["Jeux vidéo ?", "Est-ce que vous jouez aux jeux vidéo ?"],
    ["Animal ?", "Quel est votre animal préféré ?"],
    ["Vélo ?", "Quand est-ce que vous faites du vélo ?"],
    ["Danse ?", "Est-ce que vous savez danser ?"],
    ["Plage ?", "Avec qui est-ce que vous allez à la plage ?"],
    ["Neige ?", "Est-ce que vous aimez la neige ?"],
    ["Chanson ?", "Quelle est votre chanson préférée ?"],
    ["Anniversaire ?", "Qu'est-ce que vous faites pour votre anniversaire ?"],
    ["Photo ?", "Où est-ce que vous prenez des photos ?"],
    ["Guitare ?", "Est-ce que vous jouez de la guitare ?"],
    ["Samedi ?", "Qu'est-ce que vous faites le samedi ?"],
    ["Bande dessinée ?", "Pourquoi est-ce que vous aimez les bandes dessinées ?"]]);
}

bt("ÔL1", "gta1cd7ol1", "a1-cd7-on-lai", "Ôn tổng hợp Chủ đề 1 đến 6", (ex, dap) => {
  const d = dapAn(dap);
  return ex.items.map((it, i) => {
    const s = tron(it);
    if ((s.match(/___/g) || []).length !== 1) throw new Error("ÔL1 CD7 câu nhiều ô: " + s);
    return dienHoacChon(s, d[i].v);
  });
}, { consigne: "Complétez. Mỗi câu một chỗ trống." });

/* Bài kiểm tra cuối chủ đề 7: B, C, D (25 phút). Phần A (nghe) chờ audio. */
{
  const B = exSau(/^B\. Từ vựng và ngữ pháp/);
  const dB = ["au", "de la", "de", "nager", "sais", "pleut", "Il y a", "Quelle", "plus"];
  if (B.items.length !== dB.length) throw new Error("KT CD7 phần B đổi số câu");
  them({ id: "gta1cd7kt", bai: "a1-cd7-kiem-tra", ten: `${CD} · Bài kiểm tra cuối chủ đề`, timeLimit: 25,
    consigne: "Ba phần: Từ vựng và ngữ pháp, Đọc (văn bản bên trên), Viết. Đạt từ 50% thì sang phần tiếp theo.",
    van: `<p><strong>Phần C.</strong> ${vanSau(NG, /^C\. Đọc/)[0]}</p>`,
    cau: () => [
      ...B.items.map((it, i) => dienHoacChon(`Từ vựng và ngữ pháp. ${tron(it)}`, dB[i])),
      dien("Đọc. Avec qui est Maxime ?", ["Avec son cousin", "son cousin", "cousin"]),
      qcmXoay("Đọc. Quel temps fait-il ?", ["Il neige et il fait très froid.", "Il pleut et il y a du vent.", "Il fait beau et chaud."], 0),
      dien("Đọc. Quel sport apprend Maxime ?", ["Le ski", "du ski", "ski"]),
      qcmXoay("Đọc. Qu'est-ce qu'ils font le soir ?", ["Ils jouent aux échecs.", "Ils vont à la patinoire.", "Ils prennent un cours."], 0),
      dien("Đọc. Maxime rentre quel jour ?", ["Le 3 janvier", "3 janvier", "le trois janvier"]),
      viet("Viết. Vous écrivez un message à un(e) ami(e) pour proposer une activité ce week-end : quelle activité, quand, où, et pourquoi vous aimez cette activité. (40 mots minimum)"),
    ] });
  CHUA_AUDIO.push("gta1cd7kt: phần A (nghe, 6 điểm) chờ audio CD7-TEST-01");
}
for (const [k, ma] of [["TV2", "CD7-VOC-01"], ["NA1", "CD7-PHON-01"], ["NA2", "CD7-PHON-02"], ["Dictée 5.3", "CD7-PHON-03"]]) CHUA_AUDIO.push(`CD7 ${k}: chờ audio ${ma}`);

/* ===== CHỦ ĐỀ 8: Vêtements et santé ===== */
NG = CD8; MA = "a1-cd8"; CD = "Vêtements et santé";
bt("TV1", "gta1cd8tv1", "a1-cd8-tv-quan-ao", "Nhìn hình, chọn quần áo", (ex, dap) => {
  // Hình Icons8 bộ « color », theo thứ tự đề.
  const HINH = [16595, 37742, 59495, 20816, 16579, 16586, 16582, 16606, 16587, 62031];
  return tuEx.abc(ex, dap).map((q, i) => ({ ...q, doc: `<img src="${I8(HINH[i])}" alt="hình ${i + 1}" width="96" height="96" />` }));
}, { consigne: "Nhìn hình, chọn từ đúng (có mạo từ)." });
bt("TV3", "gta1cd8tv3", "a1-cd8-tv-phu-kien", "Mang gì, đeo gì?", "dien");
bt("TV4", "gta1cd8tv4", "a1-cd8-tv-ta-quan-ao", "Tả quần áo", "abc");
bt("TV11", "gta1cd8tv11", "a1-cd8-tv-ta-quan-ao", "Hôm nay em mặc gì?", (ex, dap) => [viet(tron(ex.instr), mauViet(dap))]);
bt("TV5", "gta1cd8tv5", "a1-cd8-tv-cua-hang", "Ở cửa hàng quần áo", "dien");
bt("TV6", "gta1cd8tv6", "a1-cd8-tv-co-the", "Bộ phận nào?", (ex, dap) => {
  const HINH = [13758, 14818, "at9eDL1MNn5g", 15434, "1TZ8k82dTTXe", 14868, 123856, 16900];
  return tuEx.abc(ex, dap).map((q, i) => ({ ...q, doc: `<img src="${I8(HINH[i])}" alt="hình ${i + 1}" width="96" height="96" />` }));
}, { consigne: "Nhìn hình, chọn từ đúng (có mạo từ)." });
bt("TV7", "gta1cd8tv7", "a1-cd8-tv-om", "Bị làm sao?", "abc");
bt("TV10", "gta1cd8tv10", "a1-cd8-tv-om", "Tìm từ lạc nhóm", (ex, dap) => ex.items.map((it, i) => { const d = dapAn(dap)[i]; return qcm("Từ nào lạc nhóm?", tron(it).split(" • "), d.v, loiGiai(d.v, d.chu)); }),
  { consigne: "Chọn từ lạc nhóm." });
bt("TV8", "gta1cd8tv8", "a1-cd8-tv-bac-si", "Từ phòng khám đến hiệu thuốc", "dien", { dt: "TP" });
bt("TV9", "gta1cd8tv9", "a1-cd8-tv-phong-y-te", "Sức khoẻ ở trường", "abc", { dt: "JR" });

bt("NP1.1", "gta1cd8np11", "a1-cd8-np-mettre", "Chọn dạng đúng: mettre, porter, essayer", chonXoay);
bt("NP1.2", "gta1cd8np12", "a1-cd8-np-mettre", "Chia mettre, porter, essayer", "dien", { them: { 6: ["essaye"], 8: ["essayent"] } });
bt("NP1.3", "gta1cd8np13", "a1-cd8-np-mettre", "Đổi ngôi", "dien", { them: { 5: ["essayent"], 8: ["essaye"] } });
bt("NP1.4", "gta1cd8np14", "a1-cd8-np-mettre", "Mặc gì, khi nào?", (ex, dap) => [viet(tron(ex.instr), mauViet(dap))]);

bt("NP2.1", "gta1cd8np21", "a1-cd8-np-avoir-mal", "Chọn từ đúng: đau, đói, mệt", chonXoay);
bt("NP2.2", "gta1cd8np22", "a1-cd8-np-avoir-mal", "Đau ở đâu?", "dien");
bt("NP2.3", "gta1cd8np23", "a1-cd8-np-avoir-mal", "Thấy thế nào?", "dien");
bt("NP2.4", "gta1cd8np24", "a1-cd8-np-avoir-mal", "Kể mình bị ốm", (ex, dap) => [viet(tron(ex.instr), mauViet(dap))]);

bt("NP3.1", "gta1cd8np31", "a1-cd8-np-so-sanh", "Très, trop hay plus?", chonXoay);
bt("NP3.2", "gta1cd8np32", "a1-cd8-np-so-sanh", "So sánh bằng con số", "dien");
bt("NP3.3", "gta1cd8np33", "a1-cd8-np-so-sanh", "Hợp giống tính từ khi so sánh", "dien");
bt("NP3.4", "gta1cd8np34", "a1-cd8-np-so-sanh", "So sánh hai người, hai món đồ", (ex, dap) => [viet(tron(ex.instr), mauViet(dap))]);

bt("NP4.1", "gta1cd8np41", "a1-cd8-np-loi-khuyen", "Chọn dạng đúng của lời khuyên", chonXoay);
bt("NP4.2", "gta1cd8np42", "a1-cd8-np-loi-khuyen", "Cho lời khuyên", "dien");
bt("NP4.3", "gta1cd8np43", "a1-cd8-np-loi-khuyen", "Viết câu cấm", "dien");
bt("NP4.4", "gta1cd8np44", "a1-cd8-np-loi-khuyen", "Lời khuyên cho bạn", (ex, dap) => [viet(tron(ex.instr), mauViet(dap))]);

bt("NP5.1", "gta1cd8np51", "a1-cd8-np-dai-tu", "Chọn le, la, l', les", chonXoay);
bt("NP5.2", "gta1cd8np52", "a1-cd8-np-dai-tu", "Điền le, la, l', les", "dien");
bt("NP5.3", "gta1cd8np53", "a1-cd8-np-dai-tu", "Trả lời bằng đại từ", "dien", { consigne: "Trả lời bằng đại từ + động từ. Câu có « Non » thì dùng phủ định." });
bt("NP5.4", "gta1cd8np54", "a1-cd8-np-dai-tu", "Viết hội thoại ở cửa hàng", (ex, dap) => [viet(tron(ex.instr), mauViet(dap))]);

ht("HT 4.1", "gta1cd8ht41", /^4\.1/, "Hội thoại: mua áo khoác", "TP", () => [
  dien("Qu'est-ce que Tuấn cherche ?", ["Un manteau", "manteau", "un manteau pour l'hiver", "il cherche un manteau"]),
  dien("Le manteau est en quelle matière ?", ["En laine", "laine", "la laine", "il est en laine"]),
  qcmXoay("Où est la cabine ?", ["Au fond, à droite.", "À gauche de la caisse.", "Au premier étage."], 0),
  qcmXoay("Pourquoi est-ce que Tuấn demande un L ?", ["Le M est trop petit.", "Le M est trop cher.", "Il n'aime pas le gris."], 0),
  dien("Combien paie Tuấn ?", ["70 euros", "70 €", "70€", "70", "soixante-dix euros"], "Đáp án: 70 euros. 90 euro, giảm 20 euro.")]);
ht("HT 4.2", "gta1cd8ht42", /^4\.2/, "Hội thoại: khám bác sĩ", "TP", () => [
  dien("Où est-ce que Ngọc a mal ?", ["À la gorge", "la gorge", "gorge", "elle a mal à la gorge"]),
  dien("Elle est malade depuis combien de jours ?", ["Trois jours", "3 jours", "depuis trois jours", "depuis 3 jours", "3", "trois"]),
  qcmXoay("Qu'est-ce qu'elle a ?", ["Une petite grippe.", "Une allergie.", "Un problème de dents."], 0),
  dien("Combien de jours est-ce qu'elle doit rester au lit ?", ["Deux jours", "2 jours", "2", "deux"]),
  qcmXoay("Quand est-ce qu'elle doit prendre le sirop ?", ["Matin et soir.", "À midi.", "Trois fois par jour."], 0)]);
ht("HT 4.3", "gta1cd8ht43", /^4\.3/, "Hội thoại: ở phòng y tế của trường", "JR", () => [
  dien("Où est-ce que Bảo a mal ?", ["Au genou", "le genou", "genou", "il a mal au genou"]),
  dien("Quel sport fait Bảo ?", ["Du foot", "le foot", "foot", "du football", "football", "le football", "il joue au foot", "il fait du foot"]),
  qcmXoay("Pourquoi est-ce que Bảo tombe souvent ?", ["Ses baskets sont trop grandes.", "La cour est mouillée.", "Il a mal à la tête."], 0),
  dien("Qu'est-ce que l'infirmière met sur le genou ?", ["Un pansement", "pansement"]),
  dien("Qui est-ce que l'infirmière appelle ?", ["La mère de Bảo", "sa mère", "la mère", "la mère de Bao", "la maman de Bảo", "sa maman"])]);
ht("HT 4.4", "gta1cd8ht44", /^4\.4/, "Hội thoại: chuẩn bị va li", "JR", () => [
  qcmXoay("Où va Vinh ?", ["Au ski, à la montagne.", "À la mer.", "Chez Manon."], 0),
  qcmXoay("Quel temps fait-il là-bas ?", ["Il fait moins 5.", "Il fait 25 degrés.", "Il pleut."], 0),
  dien("Qu'est-ce que Vinh n'a pas ?", ["Des gants", "de gants", "les gants", "gants", "il n'a pas de gants"]),
  dien("Les chaussettes sont en quelle matière ?", ["En laine", "laine", "la laine"]),
  qcmXoay("Pourquoi est-ce que Vinh doit prendre son maillot de bain ?", ["Il y a une piscine à l'hôtel.", "Il y a une plage.", "Il a un cours de natation."], 0)]);

dh("6.1 [TP]", "gta1cd8dh61tp", /^6\.1 \[TP\]/, "Đọc: quảng cáo giảm giá", "TP", () => [
  dien("Les soldes commencent quel jour ?", ["Le mercredi 8 janvier", "mercredi 8 janvier", "le 8 janvier", "8 janvier", "mercredi", "le mercredi"]),
  dien("Quelle est la réduction sur les chemises ?", ["40 %", "40%", "40", "quarante pour cent"]),
  dien("Combien coûte un manteau ?", ["60 euros", "60 €", "60€", "60", "soixante euros"]),
  dien("Les chaussures sont à quel étage ?", ["Au premier étage", "premier étage", "le premier étage", "au premier", "au 1er étage", "1er étage", "premier"]),
  dien("Du lundi au samedi, la boutique ferme à quelle heure ?", ["À 19 h 30", "19 h 30", "19h30", "à 19h30"]),
  dien("On a combien de jours pour échanger un article ?", ["14 jours", "14", "quatorze jours", "quatorze"]),
  qcmXoay("Qu'est-ce qu'il faut garder ?", ["Le ticket de caisse.", "Le sac de la boutique.", "La carte de fidélité."], 0),
  qcm("Vrai ou faux : on peut échanger un maillot de bain.", ["Vrai : « Vous avez 14 jours ».", "Faux : « on ne peut pas échanger les maillots de bain »."], 1)]);
dh("6.1 [JR]", "gta1cd8dh61jr", /^6\.1 \[JR\]/, "Đọc: thông báo của phòng y tế", "JR", () => [
  dien("Comment s'appelle l'infirmière ?", ["Mme Carlier", "Madame Carlier", "Carlier", "elle s'appelle Mme Carlier"]),
  qcmXoay("Quel jour est-ce que l'infirmière n'est pas là ?", ["Le mercredi.", "Le jeudi.", "Le lundi."], 0),
  dien("L'infirmerie est à côté de quoi ?", ["Du CDI", "à côté du CDI", "le CDI", "CDI"]),
  qcmXoay("Avec qui est-ce qu'il faut venir ?", ["Avec un camarade.", "Avec ses parents.", "Avec le professeur."], 0),
  qcmXoay("Quel conseil est dans le texte ?", ["Il faut se laver les mains.", "Il faut manger des fruits.", "Il faut faire du sport."], 0),
  dien("La sortie est à quelle date ?", ["Le 6 février", "6 février", "le six février"]),
  qcm("Vrai ou faux : il faut payer pour l'atelier.", ["Vrai : « atelier Bien dormir en salle 9 ».", "Faux : « C'est gratuit »."], 1)]);
dh("6.2 [TP]", "gta1cd8dh62tp", /^6\.2 \[TP\]/, "Đọc: email xin nghỉ ốm", "TP", () => [
  qcmXoay("Pourquoi est-ce que Camille ne vient pas au bureau ?", ["Elle est malade.", "Elle est en vacances.", "Elle a une réunion chez un client."], 0),
  qcmXoay("Où est-ce qu'elle a mal ?", ["Au dos et à la tête.", "Au ventre et aux jambes.", "À la gorge et aux oreilles."], 0),
  dien("À quelle heure est son rendez-vous chez le médecin ?", ["À 11 h 15", "11 h 15", "11h15", "à 11h15"]),
  dien("La réunion est à quelle heure ?", ["À 9 h", "9 h", "9h", "à 9h", "à neuf heures", "neuf heures", "demain à 9 h", "demain à 9h"]),
  dien("Qui peut préparer la réunion ?", ["Sonia", "sa collègue Sonia", "sa collègue", "Sonia, sa collègue"]),
  qcmXoay("Où sont les documents ?", ["Sur le bureau de Camille, dans un dossier vert.", "Chez Sonia, dans un sac.", "Chez le médecin."], 0),
  dien("Qu'est-ce que Camille envoie cet après-midi ?", ["Son arrêt de travail", "un arrêt de travail", "l'arrêt de travail", "arrêt de travail"]),
  dien("Elle pense revenir quel jour ?", ["Jeudi", "le jeudi"])]);
dh("6.2 [JR]", "gta1cd8dh62jr", /^6\.2 \[JR\]/, "Đọc: buổi tiệc hoá trang", "JR", () => [
  dien("La fête est quel jour ?", ["Samedi", "le samedi"]),
  dien("Quel est le thème de la fête ?", ["Les couleurs", "couleurs", "la couleur"]),
  dien("De quelle couleur est la robe de Clara ?", ["Jaune", "elle est jaune", "en jaune"]),
  dien("Qui est en vert ?", ["Karim", "c'est Karim"]),
  qcmXoay("Pourquoi est-ce qu'il faut mettre des chaussures confortables ?", ["Ils vont danser.", "Ils vont marcher en forêt.", "Ils vont jouer au foot."], 0),
  qcmXoay("Pourquoi est-ce qu'il faut prendre un pull ?", ["Il fait froid le soir dans le jardin.", "Le thème, c'est la laine.", "Clara n'a pas de pull."], 0),
  qcmXoay("Pourquoi est-ce que Hugo ne vient pas ?", ["Il a mal au pied.", "Il a de la fièvre.", "Il n'aime pas les fêtes."], 0)]);

/* Luyện đề Nghe bài 4 (7.1): bản CHỮ của dạng ghép 5 tình huống với 6 hình, làm được khi chưa có audio.
   Sáu hình giữ nguyên thứ tự A đến F ở mọi câu, một hình không dùng, như đề thật. Lời thoại KHÁC hai bài nghe CD8-CO-01, 02. */
{
  const ghepHinh = (id, ten, hinh, ds) => {
    if (hinh.length !== 6 || ds.length !== 5 || new Set(ds.map((x) => x[1])).size !== 5) throw new Error(id + ": phải 6 hình, 5 tình huống, mỗi hình tối đa một lần");
    them({ id, bai: "a1-cd8-de-nghe-4", ten: `${CD} · ${ten}`,
      consigne: "Tập ghép hình bằng chữ trước khi nghe: 5 tình huống, 6 hình, một hình không dùng. Đọc từng hội thoại rồi chọn hình.",
      cau: () => ds.map(([thoai, k], i) => ({
        ...qcm(`Situation ${i + 1}. ${thoai}`, [..."ABCDEF"], k, `Đáp án: ${"ABCDEF"[k]} (${hinh[k][0]}).`), optionImages: hinh.map((h) => I8(h[1])), heSo: 2 })) });
  };
  ghepHinh("gta1cd8nghe4a", "Ghép hình: họ đang ở đâu?", [["la pharmacie", "LGEUYKE1dyZg"], ["le restaurant", 12040], ["la gare", 15189], ["la salle de classe", 13203], ["le cinéma", 12145], ["le magasin de vêtements", 16595]], [
    ["« Bonjour, voici mon ordonnance. » « Merci. Vous prenez ces comprimés matin et soir. »", 0],
    ["« La jupe te va très bien ! » « Tu trouves ? Je l'essaie aussi en noir. »", 5],
    ["« Tu as mal au ventre ? » « Oui, le plat est trop épicé. L'addition, s'il vous plaît ! »", 1],
    ["« Dépêche-toi, il part dans cinq minutes ! » « Attends, j'ai mal aux pieds et la valise est lourde ! »", 2],
    ["« Madame, je peux aller à l'infirmerie ? » « Oui, Hugo. Les autres, ouvrez vos cahiers. »", 3]]);
  ghepHinh("gta1cd8nghe4b", "Ghép hình: họ bị làm sao?", [["avoir de la fièvre", "zBKcaO2I943J"], ["avoir mal aux dents", "OH9Hr36W6Nxi"], ["avoir mal à l'oreille", "5ECwRcKINKVl"], ["avoir la jambe cassée", "orxwRoJLeoma"], ["avoir le nez qui coule", 65539], ["dormir", 13265]], [
    ["« Tu ne manges pas ton gâteau ? » « Non, le sucre, ça me fait mal. J'ai rendez-vous chez le dentiste. »", 1],
    ["« 39,2 ! Tu restes à la maison aujourd'hui. » « Oui, maman. J'ai très chaud. »", 0],
    ["« Vous pouvez parler plus fort, docteur ? J'entends mal à droite. » « D'accord, je regarde. »", 2],
    ["« Atchoum ! Tu as un mouchoir ? » « Oui, tiens, prends le paquet. »", 4],
    ["« Tu ne joues pas au foot avec nous ? » « Impossible, je ne peux pas marcher pendant un mois ! »", 3]]);
}

/* Luyện đề Nói phần 3 (7.2): mỗi lời giám khảo một lượt ghi âm; bài nói mẫu nằm ở trang bài học. */
{
  const noi3 = (id, dt, ten, re, gia, gk) => {
    const [de, mau] = vanSau(NG, re);
    if (!/^Bài mẫu:/.test(mau || "")) throw new Error("Đề nói thiếu bài mẫu " + re);
    them({ id, bai: "a1-cd8-de-noi-3", dt, ghiAm: true, ten: `${CD} · ${ten}`,
      consigne: "Đọc thẻ thí sinh và bảng giá. Với mỗi lời của giám khảo, ghi âm câu trả lời: chào, nói cần gì, hỏi giá, trả tiền, cảm ơn.",
      van: `<p><strong>Carte du candidat.</strong> <em>${de}</em></p><p><strong>Prix</strong></p><ul>${gia.map((x) => `<li>${x}</li>`).join("")}</ul>`,
      cau: () => gk.map((x) => viet(`L'examinateur : ${x}`)) });
  };
  noi3("gta1cd8noi3tp1", "TP", "Nói phần 3: mua đồ dự đám cưới", /^Đề 1 \[TP\]/, ["le costume : 110 €", "la robe longue : 85 €", "la chemise : 30 €", "la cravate : 18 €"],
    ["Bonjour, je peux vous aider ?", "Vous faites quelle taille ?", "Quelle couleur est-ce que vous préférez ?", "Alors, ça vous va ?", "Vous désirez autre chose ?", "Vous payez comment ?"]);
  noi3("gta1cd8noi3tp2", "TP", "Nói phần 3: ở hiệu thuốc", /^Đề 2 \[TP\]/, ["le sirop : 7,50 €", "les comprimés : 4 €", "la crème : 9 €", "les mouchoirs : 2 €"],
    ["Bonjour, qu'est-ce que je peux faire pour vous ?", "Vous êtes malade depuis quand ?", "Vous avez de la fièvre ?", "Vous préférez un sirop ou des comprimés ?", "Vous désirez autre chose ?", "Voilà. Ça fait 9 euros 50."]);
  noi3("gta1cd8noi3jr1", "JR", "Nói phần 3: mua giày thể thao", /^Đề 1 \[JR\]/, ["les baskets blanches : 40 €", "les baskets rouges : 55 €", "les chaussettes : 5 €", "la casquette : 12 €"],
    ["Bonjour ! Qu'est-ce que tu cherches ?", "Quelle est ta pointure ?", "Alors, elles te vont ?", "J'ai aussi ce modèle rouge. Il est à 55 euros. Tu le veux ?", "Tu veux autre chose ?", "Ça fait 45 euros, s'il te plaît."]);
  noi3("gta1cd8noi3jr2", "JR", "Nói phần 3: mua quà cho anh em trai", /^Đề 2 \[JR\]/, ["la casquette : 22 €", "le tee-shirt : 15 €", "le bonnet : 10 €", "les gants : 8 €"],
    ["Bonjour ! Je peux t'aider ?", "Il a quel âge, ton frère ?", "Cette casquette est très à la mode. Elle te plaît ?", "Quelle couleur est-ce qu'il aime ?", "C'est pour offrir ?", "Ça fait 15 euros. Tu as de la monnaie ?"]);
}

bt("ÔL1", "gta1cd8ol1", "a1-cd8-on-lai", "Ôn tổng hợp Chủ đề 1 đến 7", (ex, dap) => {
  const d = dapAn(dap);
  return ex.items.map((it, i) => {
    const s = tron(it);
    if ((s.match(/___/g) || []).length !== 1) throw new Error("ÔL1 CD8 câu nhiều ô: " + s);
    return dienHoacChon(s, d[i].v);
  });
}, { consigne: "Complétez. Mỗi câu một chỗ trống." });

/* Bài kiểm tra cuối chủ đề 8: B, C, D (25 phút). Phần A (nghe) chờ audio. */
{
  const B = exSau(/^B\. Từ vựng và ngữ pháp/);
  const dB = ["mets", "au", "aux", "en", "que", "boire", "Repose-toi", "la", "pointure"];
  if (B.items.length !== dB.length) throw new Error("KT CD8 phần B đổi số câu");
  them({ id: "gta1cd8kt", bai: "a1-cd8-kiem-tra", ten: `${CD} · Bài kiểm tra cuối chủ đề`, timeLimit: 25,
    consigne: "Ba phần: Từ vựng và ngữ pháp, Đọc (văn bản bên trên), Viết. Đạt từ 50% thì sang phần tiếp theo.",
    van: `<p><strong>Phần C.</strong> ${vanSau(NG, /^C\. Đọc/)[0]}</p>`,
    cau: () => [
      ...B.items.map((it, i) => dienHoacChon(`Từ vựng và ngữ pháp. ${tron(it)}`, dB[i])),
      qcmXoay("Đọc. Pourquoi est-ce qu'Élodie ne vient pas au cours ?", ["Elle est malade.", "Elle travaille ce soir.", "Elle est en vacances."], 0),
      dien("Đọc. Où est-ce qu'elle a mal ?", ["Au ventre", "le ventre", "ventre", "elle a mal au ventre"]),
      dien("Đọc. Elle doit rester à la maison jusqu'à quel jour ?", ["Samedi", "jusqu'à samedi", "le samedi"]),
      qcmXoay("Đọc. Qu'est-ce que Đức doit faire ?", ["Prendre des notes pour Élodie.", "Appeler le médecin.", "Acheter une écharpe."], 0),
      dien("Đọc. De quelle couleur est l'écharpe de Đức ?", ["Grise", "gris", "elle est grise"]),
      viet("Viết. Vous êtes malade. Vous écrivez un message à un(e) ami(e) : vous ne pouvez pas aller à sa fête, vous expliquez votre problème de santé et vous proposez un autre jour pour vous voir. (40 mots minimum)"),
    ] });
  CHUA_AUDIO.push("gta1cd8kt: phần A (nghe, 6 điểm) chờ audio CD8-TEST-01");
}
for (const [k, ma] of [["TV2", "CD8-VOC-01"], ["NA1", "CD8-PHON-01"], ["NA2", "CD8-PHON-02"], ["Dictée 5.3", "CD8-PHON-03"], ["Bài nghe 1 (a1-cd8-de-nghe-4)", "CD8-CO-01"], ["Bài nghe 2 (a1-cd8-de-nghe-4)", "CD8-CO-02"]]) CHUA_AUDIO.push(`CD8 ${k}: chờ audio ${ma}`);

/* ===== CHỦ ĐỀ 9: Projets ===== */
NG = CD9; MA = "a1-cd9"; CD = "Projets";
bt("TV3", "gta1cd9tv3", "a1-cd9-tv-thoi-gian", "Hôm qua, ngày mai, tuần tới", "dien", { consigne: "Hôm nay là thứ Tư 10 tháng 6. Điền: hier, demain, après-demain, avant-hier, la semaine prochaine, le mois prochain, l'année prochaine, aujourd'hui." });
bt("TV4", "gta1cd9tv4", "a1-cd9-tv-le-hoi", "Lễ nào, sự kiện nào?", "abc");
bt("TV5", "gta1cd9tv5", "a1-cd9-tv-ky-nghi", "Đi nghỉ ở đâu?", "dien");
bt("TV11", "gta1cd9tv11", "a1-cd9-tv-ky-nghi", "Kỳ nghỉ trong mơ", (ex, dap) => [viet(tron(ex.instr), mauViet(dap))]);
bt("TV1", "gta1cd9tv1", "a1-cd9-tv-hanh-ly", "Nhìn hình, chọn đồ du lịch", (ex, dap) => {
  // Hình Icons8 bộ « color », theo thứ tự đề.
  const HINH = [17622, 17608, 45390, 13075, 13781, 16583, 25212, "YmUB3ye4TMRZ", 16597, "gZYWoCrsvoFU"];
  return tuEx.abc(ex, dap).map((q, i) => ({ ...q, doc: `<img src="${I8(HINH[i])}" alt="hình ${i + 1}" width="96" height="96" />` }));
}, { consigne: "Nhìn hình, chọn từ đúng (có mạo từ)." });
bt("TV6", "gta1cd9tv6", "a1-cd9-tv-hoat-dong", "Họ làm gì trong kỳ nghỉ?", (ex, dap) => {
  const HINH = [16954, "baY2p5EMY3Cw", 17605, 17576, 12040, 16958, 22917, 33516];
  return tuEx.abc(ex, dap).map((q, i) => ({ ...q, doc: `<img src="${I8(HINH[i])}" alt="hình ${i + 1}" width="96" height="96" />` }));
}, { consigne: "Nhìn hình, chọn hoạt động đúng." });
bt("TV10", "gta1cd9tv10", "a1-cd9-tv-hoat-dong", "Tìm từ lạc nhóm", (ex, dap) => ex.items.map((it, i) => { const d = dapAn(dap)[i]; return qcm("Từ nào lạc nhóm?", tron(it).split(" • "), d.v, loiGiai(d.v, d.chu)); }),
  { consigne: "Chọn từ lạc nhóm." });
bt("TV7", "gta1cd9tv7", "a1-cd9-tv-du-dinh", "Dự định của họ", "abc");
bt("TV8", "gta1cd9tv8", "a1-cd9-tv-cong-viec", "Lịch làm việc tuần tới", "dien", { dt: "TP" });
bt("TV9", "gta1cd9tv9", "a1-cd9-tv-truong-hoc", "Năm học và chuyến đi", "abc", { dt: "JR" });

const vietNP = (ex, dap) => [viet(tron(ex.instr), mauViet(dap))];
bt("NP1.1", "gta1cd9np11", "a1-cd9-np-futur-proche", "Chọn dạng đúng: futur proche", chonXoay);
bt("NP1.2", "gta1cd9np12", "a1-cd9-np-futur-proche", "Sắp làm gì?", "dien");
bt("NP1.3", "gta1cd9np13", "a1-cd9-np-futur-proche", "Từ hôm nay sang ngày mai", "dien");
bt("NP1.4", "gta1cd9np14", "a1-cd9-np-futur-proche", "Cuối tuần tới của em", vietNP);
bt("NP2.1", "gta1cd9np21", "a1-cd9-np-thoi-gian", "Chọn từ chỉ thời gian", chonXoay);
bt("NP2.2", "gta1cd9np22", "a1-cd9-np-thoi-gian", "Còn bao lâu, đã bao lâu?", "dien");
bt("NP2.3", "gta1cd9np23", "a1-cd9-np-thoi-gian", "Hôm nay là thứ Năm", "dien");
bt("NP2.4", "gta1cd9np24", "a1-cd9-np-thoi-gian", "Thời gian của em", vietNP);
bt("NP3.1", "gta1cd9np31", "a1-cd9-np-passe-avoir", "Chọn dạng quá khứ", chonXoay);
bt("NP3.2", "gta1cd9np32", "a1-cd9-np-passe-avoir", "Viết phân từ", "dien");
bt("NP3.3", "gta1cd9np33", "a1-cd9-np-passe-avoir", "Từ hôm nay về hôm qua", "dien");
bt("NP3.4", "gta1cd9np34", "a1-cd9-np-passe-avoir", "Hôm qua em làm gì?", vietNP);
bt("NP4.1", "gta1cd9np41", "a1-cd9-np-passe-etre", "Être hay avoir?", chonXoay);
bt("NP4.2", "gta1cd9np42", "a1-cd9-np-passe-etre", "Phân từ hợp với chủ ngữ", "dien");
bt("NP4.3", "gta1cd9np43", "a1-cd9-np-passe-etre", "Đổi chủ ngữ", "dien");
bt("NP4.4", "gta1cd9np44", "a1-cd9-np-passe-etre", "Một chuyến đi đã qua", vietNP);
bt("NP5.1", "gta1cd9np51", "a1-cd9-np-mong-muon", "Chọn mẫu đúng: mong muốn", chonXoay);
bt("NP5.2", "gta1cd9np52", "a1-cd9-np-mong-muon", "Điền từ nối và từ mong muốn", "dien");
bt("NP5.3", "gta1cd9np53", "a1-cd9-np-mong-muon", "Nói cách khác", "dien");
bt("NP5.4", "gta1cd9np54", "a1-cd9-np-mong-muon", "Ước mơ và lý do", vietNP);

ht("HT 4.1", "gta1cd9ht41", /^4\.1/, "Hội thoại: kỳ nghỉ hè của đồng nghiệp", "TP", () => [
  dien("Où est-ce que Hải va partir ?", ["En Corse", "Corse", "la Corse", "il va partir en Corse"]),
  qcmXoay("Où est-ce qu'il va dormir ?", ["Au camping.", "À l'hôtel.", "Chez des amis."], 0),
  dien("Combien de temps est-ce qu'il va rester ?", ["Dix jours", "10 jours", "pendant dix jours", "pendant 10 jours", "10", "dix"]),
  qcmXoay("Qu'est-ce que Béatrice va faire ?", ["Elle va déménager.", "Elle va voyager.", "Elle va se marier."], 0),
  dien("Quand est-ce qu'elle va déménager ?", ["Dans trois semaines", "dans 3 semaines", "trois semaines", "3 semaines"])]);
ht("HT 4.2", "gta1cd9ht42", /^4\.2/, "Hội thoại: kể lại cuối tuần", "TP", () => [
  dien("Où est-ce que Trâm est allée ?", ["À Strasbourg", "Strasbourg", "elle est allée à Strasbourg"]),
  dien("Comment est-ce qu'elle est partie ?", ["En train", "train", "le train", "elle est partie en train"]),
  dien("Qu'est-ce qu'elles ont visité ?", ["La cathédrale", "cathédrale", "elles ont visité la cathédrale"]),
  qcmXoay("Pourquoi est-ce que Gilles est resté chez lui ?", ["Il a plu tout le week-end.", "Il a travaillé.", "Il est malade."], 0),
  qcmXoay("Où vont-ils aller le week-end prochain ?", ["Au marché de Noël de Colmar.", "Au cinéma.", "À la cathédrale de Strasbourg."], 0)]);
ht("HT 4.3", "gta1cd9ht43", /^4\.3/, "Hội thoại: hè này bạn làm gì?", "JR", () => [
  dien("Quand est-ce que Nam va aller au Vietnam ?", ["En juillet", "juillet", "au mois de juillet"]),
  qcmXoay("Qu'est-ce que Nam va faire en août ?", ["Un stage de foot.", "Du cheval.", "Un voyage en Irlande."], 0),
  dien("Où est-ce que Rose va aller ?", ["En Irlande", "Irlande", "chez sa correspondante", "chez sa correspondante en Irlande", "l'Irlande"]),
  dien("Combien de temps est-ce que Rose va rester là-bas ?", ["Deux semaines", "2 semaines", "pendant deux semaines", "pendant 2 semaines"]),
  qcmXoay("Pourquoi est-ce que Rose va faire du cheval ?", ["Sa correspondante a trois chevaux.", "Elle a gagné un cheval.", "C'est un cours du collège."], 0)]);
ht("HT 4.4", "gta1cd9ht44", /^4\.4/, "Hội thoại: bữa tiệc bất ngờ", "JR", () => [
  dien("La fête est quel jour ?", ["Samedi", "le samedi"]),
  qcmXoay("Où est-ce que la fête va avoir lieu ?", ["Chez Anaïs.", "Chez Malik.", "Au collège."], 0),
  dien("Qu'est-ce qu'Anaïs a déjà acheté ?", ["Les ballons", "des ballons", "ballons"]),
  dien("Qu'est-ce que Khang va apporter ?", ["Des jus de fruits", "les jus de fruits", "jus de fruits", "des jus", "du jus de fruits"]),
  qcmXoay("Quel est le cadeau pour Malik ?", ["Un ballon de basket.", "Un gâteau.", "Un livre."], 0)]);

dh("6.1 [TP]", "gta1cd9dh61tp", /^6\.1 \[TP\]/, "Đọc: chuyến đi của câu lạc bộ", "TP", () => [
  dien("Le départ est à quelle heure ?", ["À 6 h 45", "6 h 45", "6h45", "à 6h45", "sept heures moins le quart"]),
  dien("Le car part d'où ?", ["Devant la mairie", "de la mairie", "la mairie", "mairie"]),
  qcmXoay("Où est-ce qu'on mange samedi à midi ?", ["Au bord du lac.", "Au restaurant.", "Au château."], 0),
  dien("Qu'est-ce qu'on visite samedi après-midi ?", ["Le château", "château", "un château"]),
  dien("Combien coûte le week-end ?", ["95 euros", "95 €", "95€", "95", "95 euros par personne"]),
  dien("Combien coûte la location du vélo ?", ["12 euros", "12 €", "12€", "12", "douze euros"]),
  dien("Il faut s'inscrire avant quelle date ?", ["Le 30 avril", "30 avril", "avant le 30 avril"]),
  qcm("Vrai ou faux : l'hôtel est compris dans le prix.", ["Vrai : « Le prix comprend le car, l'hôtel ».", "Faux : « n'est pas comprise (12 euros) »."], 0)]);
dh("6.1 [JR]", "gta1cd9dh61jr", /^6\.1 \[JR\]/, "Đọc: thư báo chuyến đi của trường", "JR", () => [
  dien("Où est-ce que les élèves vont aller ?", ["À Barcelone", "Barcelone", "en Espagne", "Espagne", "à Barcelone en Espagne"]),
  dien("Le voyage commence à quelle date ?", ["Le 12 avril", "12 avril"]),
  dien("Où est le rendez-vous ?", ["Devant le gymnase", "le gymnase", "gymnase", "au gymnase"]),
  qcmXoay("Où est-ce que les élèves vont dormir ?", ["Dans des familles d'accueil.", "À l'hôtel.", "Au camping."], 0),
  qcmXoay("Qu'est-ce que les élèves vont visiter ?", ["Un musée et un stade.", "Un château et un zoo.", "Une ferme et un lac."], 0),
  dien("Qu'est-ce qu'il faut apporter pour la famille ?", ["Un petit cadeau", "un cadeau", "petit cadeau", "cadeau"]),
  qcm("Vrai ou faux : on peut prendre une tablette.", ["Vrai : « Dans votre valise ».", "Faux : « Pas de tablette, s'il vous plaît ! »."], 1)]);
dh("6.2 [TP]", "gta1cd9dh62tp", /^6\.2 \[TP\]/, "Đọc: email báo tin chuyển đi", "TP", () => [
  dien("Où est-ce que Florian va habiter ?", ["À Montréal", "Montréal", "au Canada", "Canada", "à Montréal au Canada"]),
  dien("Quel va être son métier ?", ["Cuisinier", "il va être cuisinier"]),
  dien("Quand est-ce qu'il a signé son contrat ?", ["La semaine dernière", "semaine dernière"]),
  dien("Il part à quelle date ?", ["Le 1er septembre", "1er septembre", "le premier septembre", "le 1 septembre"]),
  dien("La fête est quel jour ?", ["Le samedi 22 août", "samedi 22 août", "samedi", "le 22 août", "22 août", "le samedi"]),
  qcmXoay("Qu'est-ce que les invités doivent apporter ?", ["Une boisson ou un dessert.", "De la viande pour le barbecue.", "Un cadeau."], 0),
  qcmXoay("Qu'est-ce que Florian vend ?", ["Un canapé, un lit et un vélo.", "Une voiture et un vélo.", "Une table et des chaises."], 0),
  qcmXoay("Où est-ce que les amis peuvent dormir à Montréal ?", ["Dans une chambre chez Florian.", "À l'hôtel.", "Dans le restaurant."], 0)]);
dh("6.2 [JR]", "gta1cd9dh62jr", /^6\.2 \[JR\]/, "Đọc: tin nhắn của bạn trao đổi", "JR", () => [
  dien("Combien de temps a duré le voyage ?", ["Quinze heures", "15 heures", "15 h", "15h"]),
  dien("Combien de temps est-ce que Margot est restée chez Hạnh ?", ["Deux semaines", "2 semaines", "pendant deux semaines"]),
  qcmXoay("Qu'est-ce que Margot a montré à sa classe ?", ["Ses photos.", "Un dessin.", "Sa valise."], 0),
  dien("Hạnh va arriver à quelle date ?", ["Le 3 juillet", "3 juillet", "le trois juillet"]),
  dien("Où est-ce que Margot va chercher Hạnh ?", ["À la gare", "la gare", "gare"]),
  dien("Qu'est-ce que le petit frère a préparé ?", ["Un dessin", "dessin", "un dessin pour Hạnh"]),
  qcmXoay("Qu'est-ce que Margot a oublié chez Hạnh ?", ["Sa casquette jaune.", "Son pull.", "Ses photos."], 0)]);

/* Luyện đề Viết bài 2 (7.1): sáu đề, mỗi đề một câu tự luận kèm bài mẫu. */
{
  const deViet = (re, dt, id, ten) => {
    const [de, mau] = vanSau(NG, re);
    if (!/^Bài mẫu:/.test(mau || "")) throw new Error("Đề viết thiếu bài mẫu " + re);
    const bai = mau.replace(/^Bài mẫu:\s*/, "");
    const soTu = bai.split(/\s+/).filter((x) => /[a-zà-ÿœ0-9]/i.test(x)).length;
    if (soTu < 40) throw new Error(`Bài mẫu ${id} chỉ có ${soTu} từ`);
    them({ id, bai: "a1-cd9-de-viet-2", dt, ten: `${CD} · ${ten}`, cau: () => [viet(de, bai)],
      consigne: "Viết ít nhất 40 từ: lời chào, trả lời đủ các ý của đề, lời kết và tên. Chú ý việc đã làm và việc sắp làm." });
  };
  deViet(/^Đề 1 \[TP\]/, "TP", "gta1cd9viettp1", "Viết bài 2: bưu thiếp cho đồng nghiệp");
  deViet(/^Đề 2 \[TP\]/, "TP", "gta1cd9viettp2", "Viết bài 2: báo tin chuyển nhà, nhờ giúp");
  deViet(/^Đề 3 \[TP\]/, "TP", "gta1cd9viettp3", "Viết bài 2: kể chuyện mình cho bạn");
  deViet(/^Đề 1 \[JR\]/, "JR", "gta1cd9vietjr1", "Viết bài 2: bưu thiếp từ chuyến đi của trường");
  deViet(/^Đề 2 \[JR\]/, "JR", "gta1cd9vietjr2", "Viết bài 2: mời bạn dự sinh nhật");
  deViet(/^Đề 3 \[JR\]/, "JR", "gta1cd9vietjr3", "Viết bài 2: đón bạn trao đổi");
}

/* Luyện đề Đọc bài 4 (7.2): mẩu tin, bài báo ngắn; mỗi bài lời dẫn + văn bản. */
{
  const deDoc = (re, dt, id, ten, cau) => {
    const [loiDan, ...van] = vanSau(NG, re);
    them({ id, bai: "a1-cd9-de-doc", dt, ten: `${CD} · ${ten}`, consigne: loiDan, van: pHtml(van), cau });
  };
  deDoc(/^Bài 1 \[TP\]/, "TP", "gta1cd9doctp1", "Đọc bài 4: đạp xe xuyên nước Pháp", () => [
    dien("Quel a été le métier de Bernard ?", ["Boulanger", "il a été boulanger", "ancien boulanger"]),
    dien("Il est parti à quelle date ?", ["Le 2 juin", "2 juin", "le deux juin"]),
    qcm("Il a dormi où ?", ["À l'hôtel", "Au camping", "Chez des amis"], 1, "Đáp án: Au camping. « J'ai dormi au camping »."),
    { ...dien("Quel a été son problème à Lyon ?", ["La pluie", "pluie", "trois jours de pluie", "3 jours de pluie", "il a plu", "il a plu trois jours", "il a plu pendant trois jours"]), heSo: 2 },
    { ...dien("Avec qui est-ce qu'il va voyager l'année prochaine ?", ["Avec sa petite-fille", "sa petite-fille", "sa petite-fille Lola", "avec sa petite-fille Lola", "Lola", "avec Lola", "petite-fille"]), heSo: 2 }]);
  deDoc(/^Bài 1 \[JR\]/, "JR", "gta1cd9docjr1", "Đọc bài 4: nhà vô địch cờ vua", () => [
    dien("Quel âge a Sarah ?", ["12 ans", "12", "douze ans", "elle a 12 ans"]),
    dien("Où est-ce qu'elle a gagné dimanche dernier ?", ["À Dijon", "Dijon"]),
    qcm("Avec qui est-ce qu'elle a commencé les échecs ?", ["Son professeur", "Son frère", "Son grand-père"], 2, "Đáp án: Son grand-père. « avec son grand-père »."),
    { ...dien("Elle joue combien de temps tous les soirs ?", ["Une heure", "1 heure", "1 h", "1h", "pendant une heure"]), heSo: 2 },
    { ...dien("Quand est le championnat de France ?", ["En avril", "avril", "au mois d'avril"]), heSo: 2 }]);
  deDoc(/^Bài 2 \[TP\]/, "TP", "gta1cd9doctp2", "Đọc bài 4: khu cắm trại tuyển người", () => [
    dien("Le camping cherche combien de serveurs ?", ["Trois", "3", "trois serveurs", "3 serveurs"]),
    dien("Quelles langues est-ce qu'il faut parler ?", ["Français et anglais", "le français et l'anglais", "anglais et français", "l'anglais et le français", "français, anglais"]),
    qcm("Le logement :", ["coûte 18 euros", "est gratuit", "est à Paris"], 1, "Đáp án: est gratuit. Số 18 là tuổi, không phải giá."),
    { ...dien("Il faut envoyer son CV avant quelle date ?", ["Le 15 avril", "15 avril", "avant le 15 avril"], "Đáp án: Le 15 avril. Ngày 25/4 là ngày phỏng vấn."), heSo: 2 },
    { ...dien("Comment vont se passer les entretiens ?", ["Par téléphone", "téléphone", "au téléphone"]), heSo: 2 }]);
  deDoc(/^Bài 2 \[JR\]/, "JR", "gta1cd9docjr2", "Đọc bài 4: một tuần không điện thoại", () => [
    dien("Combien d'élèves ont participé ?", ["85", "85 élèves", "quatre-vingt-cinq"]),
    dien("Qui a eu l'idée ?", ["Mme Lemaire", "Madame Lemaire", "Lemaire", "la professeure de sciences", "leur professeure de sciences", "la professeure", "leur professeure"]),
    qcm("Pendant cette semaine, Enzo a :", ["lu des livres", "fait des crêpes", "regardé la télé"], 0, "Đáp án: lu des livres. Người làm bánh crêpe là Awa."),
    { ...dien("Quand est-ce que les élèves vont recommencer ?", ["En mars", "mars", "au mois de mars"]), heSo: 2 },
    { ...dien("Qui va participer aussi la prochaine fois ?", ["Les parents", "parents", "leurs parents"]), heSo: 2 }]);
  deDoc(/^Bài 3 \[TP\]/, "TP", "gta1cd9doctp3", "Đọc bài 4: thư viện mới", () => [
    dien("Les travaux ont duré combien de temps ?", ["Deux ans", "2 ans", "pendant deux ans"]),
    dien("Où est la nouvelle bibliothèque ?", ["À côté de la gare", "au centre-ville", "à côté de la gare, au centre-ville", "près de la gare"]),
    qcm("Vous avez 40 ans. Vous payez :", ["0 euro", "15 euros par an", "25 euros par an"], 1, "Đáp án: 15 euros par an. Miễn phí chỉ dành cho người dưới 25 tuổi."),
    { ...dien("À quelle heure est-ce que Nora Valmont va lire son roman ?", ["À 16 h", "16 h", "16h", "à 16h", "à seize heures", "seize heures"]), heSo: 2 },
    { ...dien("Quel jour est-ce que la bibliothèque est fermée ?", ["Le lundi", "lundi"]), heSo: 2 }]);
  deDoc(/^Bài 3 \[JR\]/, "JR", "gta1cd9docjr3", "Đọc bài 4: cuộc thi nghề tương lai", () => [
    dien("La vidéo doit durer combien de temps ?", ["Deux minutes", "2 minutes", "2 min"]),
    dien("Combien de jeunes ont participé l'année dernière ?", ["300", "300 jeunes", "trois cents"]),
    qcm("Hugo a fait une vidéo sur :", ["les vétérinaires", "les pilotes", "les pompiers"], 2),
    { ...dien("Il faut envoyer la vidéo avant quelle date ?", ["Le 28 février", "28 février", "avant le 28 février"]), heSo: 2 },
    { ...qcmXoay("Qu'est-ce que les gagnants vont faire ?", ["Passer une journée avec un professionnel.", "Conduire un camion.", "Recevoir une tablette."], 0), heSo: 2 }]);
}

bt("ÔL1", "gta1cd9ol1", "a1-cd9-on-lai", "Ôn tổng hợp Chủ đề 1 đến 8", (ex, dap) => {
  const d = dapAn(dap);
  return ex.items.map((it, i) => {
    const s = tron(it);
    if ((s.match(/___/g) || []).length !== 1) throw new Error("ÔL1 CD9 câu nhiều ô: " + s);
    return dienHoacChon(s, d[i].v);
  });
}, { consigne: "Complétez. Mỗi câu một chỗ trống." });

/* Bài kiểm tra cuối chủ đề 9: B, C, D (25 phút). Phần A (nghe) chờ audio. */
{
  const B = exSau(/^B\. Từ vựng và ngữ pháp/);
  const dB = ["allons", "regarder", "mangé", "est", "dans", "depuis", "de", "dernière", "pour"];
  if (B.items.length !== dB.length) throw new Error("KT CD9 phần B đổi số câu");
  them({ id: "gta1cd9kt", bai: "a1-cd9-kiem-tra", ten: `${CD} · Bài kiểm tra cuối chủ đề`, timeLimit: 25,
    consigne: "Ba phần: Từ vựng và ngữ pháp, Đọc (văn bản bên trên), Viết. Đạt từ 50% thì sang phần tiếp theo.",
    van: `<p><strong>Phần C.</strong> ${vanSau(NG, /^C\. Đọc/)[0]}</p>`,
    cau: () => [
      ...B.items.map((it, i) => dienHoacChon(`Từ vựng và ngữ pháp. ${tron(it)}`, dB[i])),
      dien("Đọc. Chez qui est Capucine ?", ["Chez sa cousine", "sa cousine", "cousine"]),
      dien("Đọc. Qu'est-ce qu'elle a visité hier ?", ["Un village", "un village très ancien", "un village ancien", "village"]),
      dien("Đọc. Comment est-ce qu'elle va aller sur l'île ?", ["En bateau", "bateau", "le bateau", "elle va prendre le bateau"]),
      dien("Đọc. Quand est-ce qu'elle rentre à Paris ?", ["Dans cinq jours", "dans 5 jours", "cinq jours", "5 jours"]),
      qcmXoay("Đọc. Qu'est-ce qu'elle a acheté pour Tuyết ?", ["Un cadeau sucré.", "Une carte postale.", "Un billet de bateau."], 0),
      viet("Viết. Vous allez avoir une semaine de vacances. Vous écrivez un message à un(e) ami(e) : vous dites où vous allez partir et quand, ce que vous allez faire, et vous l'invitez à venir avec vous. (40 mots minimum)"),
    ] });
  CHUA_AUDIO.push("gta1cd9kt: phần A (nghe, 6 điểm) chờ audio CD9-TEST-01");
}
for (const [k, ma] of [["TV2", "CD9-VOC-01"], ["NA1", "CD9-PHON-01"], ["NA2", "CD9-PHON-02"], ["Dictée 5.3", "CD9-PHON-03"]]) CHUA_AUDIO.push(`CD9 ${k}: chờ audio ${ma}`);

/* ── Bài kiểm tra giữa chặng 1 (a1_kt1.cjs) ──
 * Ba bài mỗi phiên bản: Đọc (30 phút, 25 đơn vị như barème: câu 2 điểm có heSo 2), Viết (phiếu +
 * tin nhắn 40 từ, 30 phút), Nói (ghi âm: 8 câu phần 1 + 6 thẻ phần 2). Nghe chờ audio.
 * Câu có hình GIỮ hình (chủ dự án 08/12): phương án là hình (optionImages), chữ chỉ là A, B, C; hình người
 * vẽ ở scripts/giao-trinh/hinh-kt1.mjs, con vật và hoạt động lấy Icons8 bộ « color » (khoá ở icons8.json).
 * Câu trả lời dài thành QCM; câu « 2 điểm, 1 mỗi ý » tách thành hai câu 1 điểm. */
{
  NG = KT1; MA = "a1-c1"; CD = "Chặng 1";
  const h1 = (re) => { const i = NG.findIndex((e) => e.k === "h1" && re.test(e.x)); if (i < 0) throw new Error("Không thấy " + re); return i; };
  const h2Sau = (i0, re) => { const i = NG.findIndex((e, k) => k > i0 && e.k === "h2" && re.test(e.x)); if (i < 0) throw new Error("Không thấy " + re); return i; };
  const exTu = (i0) => NG.find((e, k) => k > i0 && e.k === "ex");
  // « [TP] a / [JR] b (1 point) » → đề của bản dt, bỏ điểm và chỗ [HÌNH: …]
  const cauDt = (it, dt) => {
    let s = tron(it).replace(/\s*\(\d+ points?\)\s*$/, "").replace(/^\[HÌNH:[^\]]*\]\s*/, "");
    if (s.includes("[JR]")) { const [tp, jr] = s.split(/\s*\/\s*\[JR\]\s*/); s = dt === "TP" ? tp.replace(/^\[TP\]\s*/, "") : jr; }
    return s.trim();
  };
  // Đoạn « **[TP]** _…_ » ngay sau mục; `tach`: văn bản nằm ở đoạn KẾ TIẾP (lời dẫn + văn bản) hay cùng dòng.
  const doanDt = (i0, dt) => { for (let j = i0 + 1; NG[j]?.k === "p"; j++) { const s = tron(NG[j].x); if (s.startsWith(`[${dt}]`)) return { s: s.slice(dt.length + 2).trim(), j }; } throw new Error("Không thấy " + dt); };
  const ceI = h1(/^2\. Compréhension des écrits/);
  const DOC = [1, 2, 3, 4].map((n) => h2Sau(ceI, new RegExp(`^Bài ${n} `)));
  const vanDoc = (dt) => DOC.map((i, k) => {
    let loiDan, van;
    if (k === 0 || k === 2) { const d = doanDt(i, dt); loiDan = d.s; van = tron(NG[d.j + 1].x); }
    else { loiDan = tron(NG[i + 1].x); van = doanDt(i, dt).s; }
    return `<p><strong>Document ${k + 1}.</strong> <em>${loiDan}</em></p><p>${van}</p>`;
  }).join("");
  const de = (n, k, dt) => `Document ${n}. ${cauDt(exTu(DOC[n - 1]).items[k], dt)}`;
  const ABC = (n, k, dt) => abcTach(cauDt(exTu(DOC[n - 1]).items[k], dt));
  const hai = (q) => ({ ...q, heSo: 2 });
  const gio = (h) => { const [a, b] = h.split(" h "); const ra = [`${a} h ${b}`, `${a}h${b}`, `${a} h${b}`, `${a}h ${b}`, `${a} heures ${b}`]; return [...ra, ...ra.map((x) => "à " + x)]; };
  const gioChan = (a) => [`${a} h`, `${a}h`, `${a} heures`, `à ${a} h`, `à ${a}h`, `à ${a} heures`];
  const NGUOI = { TP: [["un homme grand, aux cheveux bruns, avec une barbe, un manteau gris et un sac à dos noir", H("kt1-tp-a")], ["un homme grand et chauve, avec un manteau gris", H("kt1-tp-b")], ["un homme petit, aux cheveux bruns, avec une barbe et un manteau noir", H("kt1-tp-c")]],
    JR: [["une petite fille aux cheveux longs et blonds avec deux tresses, un manteau rose et des lunettes", H("kt1-jr-a")], ["une petite fille aux cheveux courts et blonds, avec un manteau rose", H("kt1-jr-b")], ["une petite fille aux cheveux bruns avec deux tresses et des lunettes", H("kt1-jr-c")]] };
  const THU = [["un petit chat noir", I8(16017)], ["un gros chien", I8(16018)], ["un lapin blanc", I8(16082)]];
  const cauDoc = {
    TP: () => [
      qcm(`Document 1. ${ABC(1, 0, "TP").de}`, ABC(1, 0, "TP").pa, 1),
      dien(de(1, 1, "TP"), ["italien", "Il est italien"]),
      qcmHinh(de(1, 2, "TP"), THU, 0),
      dien(de(1, 3, "TP"), ["À Nantes", "Nantes", "Ils habitent à Nantes"]),
      qcmXoay(de(1, 4, "TP"), ["De venir chez eux en juillet.", "De travailler dans son lycée.", "De visiter Nantes avec sa sœur."], 0),
      qcm(`Document 2. ${ABC(2, 0, "TP").de}`, ABC(2, 0, "TP").pa, 1),
      qcmXoay(de(2, 1, "TP"), ["Elle est à l'hôpital.", "Elle travaille tard.", "Elle est à Marseille."], 0),
      dien(de(2, 2, "TP"), gio("16 h 50")),
      qcmHinh(de(2, 3, "TP"), NGUOI.TP, 0),
      dien(de(2, 4, "TP"), ["25 ans", "vingt-cinq ans", "Il a 25 ans", "Il a vingt-cinq ans", "25"]),
      qcmXoay(de(3, 0, "TP"), ["Non, il est fermé le dimanche.", "Oui, de 8 h à 20 h.", "Oui, de 6 h 30 à 22 h."], 0),
      dien(de(3, 1, "TP"), [...gioChan(20), "à vingt heures", "Il ferme à 20 h"]),
      qcmHinh(de(3, 2, "TP"), [["la natation", I8(16954)], ["le yoga", I8(16959)], ["la zumba", I8(16883)]], 0),
      dien(de(3, 3, "TP"), ["35 € par mois", "35 €", "35 euros", "35 euros par mois", "35 €/mois", "trente-cinq euros", "35"]),
      qcmXoay(de(3, 4, "TP"), ["Une photo et une pièce d'identité.", "Un certificat médical et une photo.", "Une carte d'étudiant."], 0),
      dien(de(4, 0, "TP"), ["japonaise", "Elle est japonaise", "japonais"]),
      dien(de(4, 1, "TP"), ["architecte", "Elle est architecte"]),
      dien(de(4, 2, "TP"), ["Depuis 2 ans", "Depuis deux ans", "2 ans", "deux ans"]),
      dien(de(4, 3, "TP"), ["Un", "1", "un enfant", "1 enfant", "un fils", "Elle a un fils", "Un fils de 3 ans", "Elle a un enfant"]),
      dien("Document 4. Elle est disponible le mardi : à quel moment ?", ["le soir", "le mardi soir", "après 19 h", "le soir après 19 h", "le mardi soir après 19 h", "soir", "après 19h", "le soir, après 19 h"]),
      dien("Document 4. Elle est disponible quel autre jour ?", ["le samedi matin", "samedi matin", "le samedi", "samedi"]),
      qcmXoay(de(4, 5, "TP").replace("il / elle", "elle"), ["Une personne pour parler français une heure par semaine.", "Un professeur de japonais.", "Un appartement à Lyon."], 0),
    ],
    JR: () => [
      qcm(`Document 1. ${ABC(1, 0, "JR").de}`, ABC(1, 0, "JR").pa, 1),
      dien(de(1, 1, "JR"), ["Sa demi-sœur", "Sa demi-soeur", "C'est sa demi-sœur", "C'est sa demi-soeur", "demi-sœur", "La demi-sœur de Théo"]),
      qcmHinh(de(1, 2, "JR"), THU, 1),
      dien(de(1, 3, "JR"), ["À Paris", "Paris", "Il habite à Paris"]),
      qcmXoay(de(1, 4, "JR"), ["Tu as des frères et sœurs ?", "Tu as un chien ?", "Tu habites où ?"], 0),
      qcm(`Document 2. ${ABC(2, 0, "JR").de}`, ABC(2, 0, "JR").pa, 1),
      qcmXoay(de(2, 1, "JR"), ["Elle a un contrôle de maths.", "Elle est malade.", "Elle travaille tard."], 0),
      dien(de(2, 2, "JR"), gio("16 h 30")),
      qcmHinh(de(2, 3, "JR"), NGUOI.JR, 0),
      dien(de(2, 4, "JR"), ["Timide", "Elle est timide"]),
      dien(de(3, 0, "JR"), ["Le jeudi", "jeudi", "Il a lieu le jeudi"]),
      dien(de(3, 1, "JR"), gio("17 h 30")),
      qcmHinh(de(3, 2, "JR"), [["le club échecs", I8(16448)], ["le club photo", I8(13075)], ["la chorale", I8(11852)]], 0),
      dien(de(3, 3, "JR"), ["Elle est gratuite", "gratuite", "gratuit", "C'est gratuit", "rien", "0 €"]),
      qcmXoay(de(3, 4, "JR"), ["Auprès de Mme Dupont, bureau 3.", "Au CDI.", "Au gymnase."], 0),
      dien(de(4, 0, "JR"), ["belge", "Il est belge"]),
      dien(de(4, 1, "JR"), ["En troisième", "troisième", "3e", "en 3e", "Il est en troisième"]),
      dien(de(4, 2, "JR"), ["À Liège", "Liège", "Il habite à Liège"]),
      dien(de(4, 3, "JR"), ["Trois", "3", "trois frères et sœurs", "3 frères et sœurs", "Un frère et deux sœurs", "un frère et deux soeurs", "Il a trois frères et sœurs"]),
      dien("Document 4. Il est disponible le mercredi : à quel moment ?", ["l'après-midi", "le mercredi après-midi", "après-midi", "l'aprèm"]),
      dien("Document 4. Il est disponible quel autre jour ?", ["le dimanche", "dimanche"]),
      qcmXoay(de(4, 5, "JR").replace("il / elle", "il"), ["Un correspondant vietnamien pour échanger des messages en français.", "Un club de basket.", "Un professeur d'anglais."], 0),
    ],
  };
  const TEN_DT = { TP: "tout public", JR: "Junior" };
  for (const dt of ["TP", "JR"]) them({ id: `gta1kt1doc${dt.toLowerCase()}`, bai: "a1-c1-kiem-tra", dt, ten: `${CD} · Kiểm tra giữa chặng: Đọc (${TEN_DT[dt]})`, timeLimit: 30,
    consigne: "Répondez aux questions en cochant la bonne réponse ou en écrivant l'information demandée. Bốn tài liệu ở trên, 30 phút cho cả phần.", van: vanDoc(dt), cau: cauDoc[dt] });

  // Viết: phiếu (bảng hai cột TP / JR) + tin nhắn, bài mẫu lấy từ mục 5.3.
  const peI = h1(/^3\. Production écrite/);
  const b1 = h2Sau(peI, /^Bài 1/), b2 = h2Sau(peI, /^Bài 2/);
  const bangPhieu = NG.find((e, k) => k > b1 && e.k === "table");
  const mauI = (dt) => { const i = NG.findIndex((e) => e.k === "h3" && e.x.startsWith(`Bài mẫu [${dt}]`)); return tron(NG[i + 1].x); };
  for (const [c, dt] of [[0, "TP"], [1, "JR"]]) them({ id: `gta1kt1viet${dt.toLowerCase()}`, bai: "a1-c1-kiem-tra", dt, ten: `${CD} · Kiểm tra giữa chặng: Viết (${TEN_DT[dt]})`, timeLimit: 30,
    consigne: "Hai bài, 30 phút. Bài 1: điền phiếu (thông tin có thể tưởng tượng nhưng phải hợp lý). Bài 2: viết tin nhắn, ít nhất 40 từ.",
    cau: () => [phieu(doanDt(b1, dt).s, bangPhieu.rows.map((r) => tron(r[c]).replace(/\s*:\s*_*$/, ""))), viet(doanDt(b2, dt).s, mauI(dt))] });

  // Nói: phần 1 lấy 8 trong 10 câu (bỏ « épeler » và câu thứ 7, đề cho chọn 6 đến 8); phần 2: 6 thẻ.
  const poI = h1(/^4\. Production orale/);
  const boHoi = (dt) => { const i = NG.findIndex((e, k) => k > poI && e.k === "h3" && e.x.includes(`[${dt}]`)); const ds = exTu(i).items.map(tron); if (ds.length !== 10) throw new Error("Bộ câu hỏi Nói lệch " + dt); return ds.filter((_, k) => k !== 1 && k !== 6); };
  // Thẻ 1 đến 4 có « Profession ? [TP] / Classe ? [JR] »: hỏi giám khảo « classe » thì lạ, nên cả hai bản dùng Nationalité và Âge.
  const THE = { TP: [["Nationalité ?", "Quelle est votre nationalité ?"], ["Âge ?", "Quel âge avez-vous ?"]] };
  THE.JR = THE.TP;
  // Phần 6 (20/12): đủ 12 thẻ của đề, mỗi lượt bốc 6 (meta.bocThe); câu mẫu ở answer_key, chỉ hiện sau khi nộp.
  const theChung = [["Prénom ?", "Comment vous appelez-vous ?"], ["Frères et sœurs ?", "Vous avez des frères et sœurs ?"], ["Enfants ?", "Vous avez des enfants ?"], ["Animal ?", "Vous avez un animal ?"],
    ["Cheveux ?", "Vous avez les cheveux longs ou courts ?"], ["Réveil ?", "À quelle heure est-ce que vous vous réveillez ?"], ["Petit-déjeuner ?", "Qu'est-ce que vous prenez au petit-déjeuner ?"],
    ["Week-end ?", "Qu'est-ce que vous faites le week-end ?"], ["Ménage ?", "Qui fait le ménage chez vous ?"], ["Profession ?", "Qu'est-ce que vous faites dans la vie ?"]];
  for (const dt of ["TP", "JR"]) them({ id: `gta1kt1noi${dt.toLowerCase()}`, bai: "a1-c1-kiem-tra", dt, ghiAm: true, bocThe: { tien: "Phần 2.", so: 6 }, ten: `${CD} · Kiểm tra giữa chặng: Nói (${TEN_DT[dt]})`,
    consigne: "Phần 1 (Entretien dirigé): trả lời câu hỏi của giám khảo bằng câu trọn vẹn. Phần 2 (Échange d'informations): bạn bốc ngẫu nhiên 6 trong 12 thẻ; với mỗi thẻ, đặt MỘT câu hỏi cho giám khảo (dùng vous, có động từ).",
    cau: () => [...boHoi(dt).map((x) => viet(`Phần 1. ${x}`)), ...[...THE[dt], ...theChung].map(([t, m]) => viet(`Phần 2. Posez une question à l'examinateur avec la carte : « ${t} »`, m))] });

}

/* ── Bài kiểm tra giữa chặng 2 và 3 (a1_kt2.cjs 24/12, a1_kt3.cjs 25/12): một khuôn, `n` là số chặng ──
 * Khuôn như chặng 1 nhưng Nói đủ BA phần (phần 3 mua hàng học ở Chủ đề 4). Chặng 2 chỉ hiện tại và mệnh lệnh; chặng 3 thêm futur proche, passé composé.
 * Nghe chờ audio. Hình Icons8 bộ « color ».
 * dapCua(ham) trả đáp án phần Đọc; loiP3: lời giám khảo phần 3 và câu mẫu; bang: tên bảng giá trên thẻ thí sinh. */
function kiemTraChang(n, nguon, dapCua, loiP3, bang) {
  NG = nguon; MA = `a1-c${n}`; CD = `Chặng ${n}`;
  const tim = (i0, k, re) => { const i = NG.findIndex((e, j) => j > i0 && e.k === k && re.test(e.x ?? "")); if (i < 0) throw new Error(`KT${n} ` + "không thấy " + re); return i; };
  const exSauI = (i0) => NG.find((e, j) => j > i0 && e.k === "ex").items;
  const bangSauI = (i0) => NG.find((e, j) => j > i0 && e.k === "table").rows;
  const doan = (i0, dt) => { const j = tim(i0, "p", new RegExp(`^\\*\\*\\[${dt}\\]`)); return { s: tron(NG[j].x).replace(`[${dt}]`, "").trim(), sau: tron(NG[j + 1].x) }; };
  const cauDt = (it, dt) => {
    const s = tron(it).replace(/\s*\(\d+ points?\)\s*$/, "").replace(/^\[HÌNH:[^\]]*\]\s*/, "");
    if (!s.includes("[JR]")) return s.trim();
    const [tp, jr] = s.split(/\s*\/\s*\[JR\]\s*/);
    return (dt === "TP" ? tp.replace(/^\[TP\]\s*/, "") : jr).trim();
  };
  const ceI = tim(-1, "h1", /^2\. Compréhension des écrits/);
  const DOC = [1, 2, 3, 4].map((so) => tim(ceI, "h2", new RegExp(`^Bài ${so} `)));
  const van = (dt) => DOC.map((i, k) => { const d = doan(i, dt); return `<p><strong>Document ${k + 1}.</strong> <em>${d.s}</em></p><p>${d.sau}</p>`; }).join("");
  const gio = (h, m) => { const ra = m ? [`${h} h ${m}`, `${h}h${m}`, `${h} h${m}`, `${h}h ${m}`, `${h} heures ${m}`] : [`${h} h`, `${h}h`, `${h} heures`]; return [...ra, ...ra.map((x) => "à " + x)]; };
  const tien = (e, c) => [`${e}${c ? "," + c : ""} €`, `${e}${c ? "," + c : ""}€`, `${e}${c ? "," + c : ""} euros`, ...(c ? [`${e} euros ${c}`, `${e},${c}`, `${e}.${c}`, `${e}.${c} €`] : [`${e}`])];
  const tang = (so, chu) => [`Au ${chu} étage`, `${chu} étage`, `au ${so} étage`, `${so} étage`, chu, `au ${chu}`, so, `au ${so}`];
  const DAP = dapCua({ gio, tien, tang });
  const cauDoc = (dt) => DOC.flatMap((i, k) => {
    const de = exSauI(i), d = DAP[dt][k];
    if (de.length !== d.length) throw new Error(`KT${n} Đọc ${dt} bài ${k + 1}: ${de.length} câu, ${d.length} đáp án`);
    return de.map((it, m) => {
      const p = `Document ${k + 1}. ${cauDt(it, dt)}`, x = d[m];
      if (/^\[HÌNH/.test(it) !== !!x.h) throw new Error(`KT${n} ` + "lệch câu hình: " + p);
      return Array.isArray(x) ? dien(p, x) : x.h ? qcmHinh(p, x.h, 0) : qcmXoay(p, x.c, 0);
    });
  });
  const TEN_DT = { TP: "tout public", JR: "Junior" };
  for (const dt of ["TP", "JR"]) them({ id: `gta1kt${n}doc${dt.toLowerCase()}`, bai: `a1-c${n}-kiem-tra`, dt, ten: `${CD} · Kiểm tra giữa chặng: Đọc (${TEN_DT[dt]})`, timeLimit: 30,
    consigne: "Répondez aux questions en cochant la bonne réponse ou en écrivant l'information demandée. Bốn tài liệu ở trên, 30 phút cho cả phần.", van: van(dt), cau: () => cauDoc(dt) });

  const peI = tim(-1, "h1", /^3\. Production écrite/), v1 = tim(peI, "h2", /^Bài 1/), v2 = tim(peI, "h2", /^Bài 2/);
  for (const [c, dt] of [[0, "TP"], [1, "JR"]]) them({ id: `gta1kt${n}viet${dt.toLowerCase()}`, bai: `a1-c${n}-kiem-tra`, dt, ten: `${CD} · Kiểm tra giữa chặng: Viết (${TEN_DT[dt]})`, timeLimit: 30,
    consigne: "Hai bài, 30 phút. Bài 1: điền phiếu (thông tin có thể tưởng tượng nhưng phải hợp lý). Bài 2: viết tin nhắn, ít nhất 40 từ.",
    cau: () => [phieu(doan(v1, dt).s, bangSauI(v1).map((r) => tron(r[c]).replace(/\s*:\s*_*$/, ""))), viet(doan(v2, dt).s, tron(NG[tim(v2, "h3", new RegExp(`^Bài mẫu \\[${dt}\\]`)) + 1].x))] });

  // Nói: 8 câu phần 1, 12 thẻ phần 2 (bốc 6), 6 lời giám khảo phần 3; câu mẫu ở answer_key, chỉ hiện sau khi nộp.
  const poI = tim(-1, "h1", /^4\. Production orale/), n2 = tim(poI, "h2", /^4\.2/), n3 = tim(poI, "h2", /^4\.3/);
  for (const [c, dt] of [[0, "TP"], [1, "JR"]]) {
    const hoi = exSauI(tim(poI, "h3", new RegExp(`\\[${dt}\\]`))).map(tron), the = bangSauI(n2);
    if (hoi.length !== 8 || the.length !== 12) throw new Error(`KT${n} ` + "Nói lệch số câu");
    them({ id: `gta1kt${n}noi${dt.toLowerCase()}`, bai: `a1-c${n}-kiem-tra`, dt, ghiAm: true, bocThe: { tien: "Phần 2.", so: 6 }, ten: `${CD} · Kiểm tra giữa chặng: Nói (${TEN_DT[dt]})`,
      consigne: "Phần 1 (Entretien dirigé): trả lời câu hỏi của giám khảo bằng câu trọn vẹn. Phần 2 (Échange d'informations): bạn bốc ngẫu nhiên 6 thẻ; với mỗi thẻ, đặt MỘT câu hỏi cho giám khảo (dùng vous, có động từ). Phần 3 (Dialogue simulé): đọc thẻ thí sinh và bảng giá ở trên, rồi ghi âm câu trả lời cho mỗi lời của giám khảo.",
      van: `<p><strong>Partie 3. Carte du candidat.</strong> <em>${doan(n3, dt).s}</em></p><p><strong>${bang[dt]}</strong></p><ul>${bangSauI(n3).map((r) => `<li>${tron(r[c])}</li>`).join("")}</ul>`,
      cau: () => [...hoi.map((x) => viet(`Phần 1. ${x}`)), ...the.map(([t, m]) => viet(`Phần 2. Posez une question à l'examinateur avec la carte : « ${t} »`, m)), ...loiP3[dt].map(([g, m]) => viet(`Phần 3. L'examinateur : ${g}`, m))] });
  }
}
{
  const B = { banhMi: ["la baguette", I8(36767)], phoMai: ["le fromage", I8(12888)], nuoc: ["la bouteille d'eau", I8(13322)], tao: ["les pommes", I8(13304)], trung: ["les œufs", I8(12882)], sua: ["le lait", I8(12874)],
    caChua: ["les tomates", I8(18102)], ga: ["le poulet", I8(33471)], ca: ["le poisson", I8(12881)], thuVien: ["la bibliothèque", I8("fLcGCYSAd69t")], nganHang: ["la banque", I8("G28e4CrB8mr1")], baoTang: ["le musée", I8(17605)],
    thuoc: ["la pharmacie", I8("3rJFC2vi1fHH")], congVien: ["le parc", I8("uKq70aYmEQbP")], thiChinh: ["la mairie", I8(11857)] };
  const P3 = {
    TP: [["Bonjour, vous désirez ?", "Bonjour ! Je voudrais un billet pour Lyon, s'il vous plaît."], ["Vous partez quel jour ?", "Je pars samedi. Il y a un train à quelle heure ?"], ["Il y a un train à 9 h 10 et un train à 14 h 40.", "Je prends le train de 9 h 10, s'il vous plaît."], ["Un aller simple ou un aller-retour ?", "Un aller-retour, s'il vous plaît. C'est combien ?"], ["D'accord. L'aller simple est à 32 euros, l'aller-retour est à 58 euros. Vous payez comment ?", "Par carte, s'il vous plaît."], ["Voilà votre billet. Bon voyage !", "Merci beaucoup, au revoir !"]],
    JR: [["Bonjour ! Qu'est-ce que tu veux ?", "Bonjour ! Je voudrais des croissants, s'il vous plaît."], ["Désolé, il n'y a plus de croissants. Tu prends autre chose ?", "Oui, je voudrais des pains au chocolat, s'il vous plaît."], ["D'accord ! C'est pour combien de personnes ?", "Pour quatre personnes : quatre pains au chocolat, s'il vous plaît."], ["Et comme boisson ?", "Je voudrais quatre jus d'orange."], ["C'est tout ?", "Oui, c'est tout. Ça fait combien ?"], ["Voilà ! Tu paies comment ?", "En espèces. Merci beaucoup, au revoir !"]],
  };
  kiemTraChang(2, KT2, ({ gio, tien, tang }) => {
  // Mỗi hàng theo đúng thứ tự câu của nguồn: mảng = đáp án điền, { c } = chọn chữ, { h } = chọn hình (đáp án đúng đứng đầu).
  const DAP = {
    TP: [
      [{ c: ["Pour inviter à dîner.", "Pour vendre son appartement.", "Pour demander une recette."] }, gio(20), { h: [B.banhMi, B.phoMai, B.nuoc] }, ["Son frère", "le frère de Nadia", "frère", "C'est son frère"], { c: ["À pied, par l'escalier.", "Par l'ascenseur.", "Elle habite au rez-de-chaussée."] }],
      [["Le métro", "métro", "en métro", "la ligne A", "le métro ligne A", "le métro, ligne A"], ["Victor Hugo", "à Victor Hugo", "la station Victor Hugo", "à la station Victor Hugo"], { h: [B.thuVien, B.nganHang, B.baoTang] }, { c: ["La deuxième rue à droite.", "La deuxième rue à gauche.", "La première rue à droite."] }, ["15 minutes", "quinze minutes", "15 min", "15", "un quart d'heure"]],
      [["Le lundi", "lundi"], gio(13, 30), { h: [B.trung, B.caChua, B.ga] }, { c: ["Derrière l'église.", "Devant l'accueil.", "À côté de la gare."] }, { c: ["Un cours de cuisine.", "Une baguette gratuite.", "Un repas au restaurant."] }],
      [["Deux", "2", "deux chambres", "2 chambres"], tang("4e", "quatrième"), [...tien(720), "720 € par mois", "720 euros par mois"], { c: ["Un four et un réfrigérateur.", "Un canapé et une table.", "Un four et un canapé."] }, [...gio(18), "à partir de 18 h", "à partir de 18h"], ["Le samedi matin", "samedi matin", "le samedi", "samedi"], { c: ["Un parking.", "Un ascenseur.", "Un balcon."] }],
    ],
    JR: [
      [{ c: ["Pour inviter à son anniversaire.", "Pour demander un gâteau.", "Pour présenter son chat."] }, gio(15), { h: [B.tao, B.trung, B.sua] }, ["Lucas", "C'est Lucas"], { c: ["Le chat de Malo n'aime pas les chiens.", "Le jardin est trop petit.", "Sa mère n'aime pas les animaux."] }],
      [["Le bus 7", "bus 7", "le 7", "7", "le bus numéro 7", "le numéro 7"], ["Mairie", "à Mairie", "l'arrêt Mairie", "à l'arrêt Mairie", "la mairie", "à la mairie"], { h: [B.thuoc, B.congVien, B.thiChinh] }, { c: ["La première rue à gauche.", "La première rue à droite.", "La deuxième rue à gauche."] }, ["La carte du collège", "ma carte du collège", "votre carte du collège", "ta carte du collège", "sa carte du collège", "carte du collège", "la carte", "ma carte"]],
      [["Le mercredi", "mercredi"], gio(13, 15), { h: [B.ca, B.ga, B.phoMai] }, tien(3, 80), ["Le téléphone", "les téléphones", "téléphone", "téléphones", "le portable", "les portables"]],
      [["À la campagne", "la campagne", "campagne", "dans une maison à la campagne", "dans une petite maison à la campagne"], tang("1er", "premier"), ["Jaunes", "jaune", "Ils sont jaunes", "en jaune"], { c: ["Sous la fenêtre.", "À droite de la porte.", "Sous le lit."] }, ["Sa sœur", "sa soeur", "avec sa sœur", "avec sa soeur", "Louise", "avec Louise", "sa sœur Louise", "avec sa sœur Louise"], ["Le mercredi", "mercredi"], { c: ["Une photo de votre chambre.", "Un livre pour le CDI.", "Un dessin de votre maison."] }],
    ],
  };
    return DAP;
  }, P3, { TP: "Horaires et prix", JR: "Prix" });
}
{
  const B = { mayAnh: ["l'appareil photo", I8(13075)], sandwich: ["le sandwich", I8(42626)], nuoc: ["la bouteille d'eau", I8(13322)], guitare: ["la guitare", I8(12203)], pizza: ["la pizza", I8(12867)], basket: ["le ballon de basket", I8(12969)],
    thuoc: ["la pharmacie", I8("3rJFC2vi1fHH")], buuDien: ["la poste", I8(12027)], benhVien: ["l'hôpital", I8(14865)], banChan: ["le pied", I8("1TZ8k82dTTXe")], rang: ["la dent", I8(14868)], mat: ["l'œil", I8(13758)],
    tennis: ["le tennis", I8(16953)], yoga: ["le yoga", I8(16959)], velo: ["le vélo", I8(33516)], jean: ["le jean", I8(37742)], manteau: ["le manteau", I8(16579)], echarpe: ["l'écharpe", I8(16587)] };
  const P3 = {
    TP: [["Bonjour, je peux vous aider ?", "Bonjour ! Je voudrais réserver une activité pour demain, s'il vous plaît."], ["Très bien ! Qu'est-ce que vous aimez faire ?", "J'aime la mer. Je voudrais faire la promenade en bateau. C'est à quelle heure ?"], ["Les heures sont sur l'affiche. Vous êtes combien de personnes ?", "Nous sommes deux adultes. C'est combien ?"], ["Les prix sont aussi sur l'affiche. Vous avez une autre question ?", "Oui. Qu'est-ce que je dois apporter ?"], ["Apportez de l'eau et de la crème solaire. Vous payez comment ?", "Par carte, s'il vous plaît."], ["Voilà vos billets. Bonnes vacances à Nice !", "Merci beaucoup, au revoir !"]],
    JR: [["Bonjour ! Qu'est-ce que tu veux ?", "Bonjour ! Je voudrais trois entrées, s'il vous plaît."], ["D'accord. Et pour les patins à glace ?", "Je voudrais trois paires de patins, s'il vous plaît."], ["Quelles sont vos pointures ?", "Du 37, du 38 et du 40."], ["Il fait très froid à la patinoire ! Vous avez des gants ?", "Non. Les gants coûtent combien ?"], ["Regarde, les prix sont sur l'affiche. C'est tout ?", "Oui, c'est tout. Ça fait combien, s'il vous plaît ?"], ["Je regarde... Voilà le ticket. Tu paies comment ?", "En espèces. Merci, au revoir !"]],
  };
  kiemTraChang(3, KT3, ({ gio, tien }) => ({
    TP: [
      [{ c: ["Pour proposer une randonnée.", "Pour raconter ses vacances.", "Pour demander des chaussures."] }, gio(7, 30), { h: [B.mayAnh, B.sandwich, B.nuoc] }, ["Sami", "son frère", "le frère d'Inès", "son frère Sami", "C'est Sami", "Sami, son frère", "Sami, le frère d'Inès"], { c: ["Elle est tombée.", "Elle a joué au foot.", "Elle a acheté de nouvelles chaussures."] }],
      [["Lundi", "depuis lundi", "le lundi"], gio(19, 15), { h: [B.thuoc, B.buuDien, B.benhVien] }, { c: ["Dans sa boîte aux lettres.", "Chez le médecin.", "À la pharmacie."] }, ["Sa fille", "la fille de Madame Lopez", "la fille de Mme Lopez", "C'est sa fille", "fille"]],
      [["Dimanche 14 juin", "le dimanche 14 juin", "dimanche", "le dimanche", "le 14 juin", "14 juin"], gio(18, 30), { h: [B.tennis, B.yoga, B.velo] }, { c: ["Au gymnase.", "À la mairie.", "Au parc des Érables."] }, [...tien(4), "4 € par personne", "4 euros par personne", "quatre euros"]],
      [["34 ans", "34", "trente-quatre ans", "Elle a 34 ans"], ["Dans une banque", "une banque", "banque", "à la banque", "la banque"], ["Sa tante", "avec sa tante", "tante", "la tante de Nadège"], ["Samedi 3 octobre", "le samedi 3 octobre", "le 3 octobre", "3 octobre", "samedi", "le samedi"], { c: ["Les pulls en laine et les robes à fleurs.", "Les pulls à rayures et les jupes longues.", "Les robes en coton et les chaussures en cuir."] }, ["Le lundi", "lundi"], { c: ["Partir au Portugal.", "Travailler dans une banque.", "Changer de boutique."] }],
    ],
    JR: [
      [{ c: ["Pour inviter à un match.", "Pour vendre une guitare.", "Pour raconter ses vacances."] }, gio(14, 30), { h: [B.guitare, B.pizza, B.basket] }, ["Yanis", "C'est Yanis"], { c: ["Elle est malade.", "Elle n'aime pas le basket.", "Elle doit travailler."] }],
      [["Hier", "c'est hier"], gio(16, 45), { h: [B.banChan, B.rang, B.mat] }, ["Le livre de maths", "son livre de maths", "livre de maths", "maths", "les maths", "de maths", "un livre de maths"], ["Sa grand-mère", "la grand-mère de Basile", "grand-mère", "C'est sa grand-mère", "sa grand mère"]],
      [["Vendredi 5 février", "le vendredi 5 février", "vendredi", "le vendredi", "le 5 février", "5 février"], gio(18, 45), { h: [B.jean, B.manteau, B.echarpe] }, { c: ["Prendre un cours de ski.", "Faire une promenade.", "Visiter un musée."] }, [...tien(12), "12 € par élève", "12 euros par élève", "douze euros"]],
      [["À la piscine", "la piscine", "piscine", "à la piscine de Brest", "à Brest"], ["Six heures", "6 heures", "6 h", "6h", "pendant six heures", "pendant 6 heures"], ["13 ans", "13", "treize ans", "Elle a 13 ans"], { c: ["Aux bras.", "Aux jambes.", "Au dos."] }, { c: ["Il a pris des photos.", "Il a nagé deux kilomètres.", "Il a joué du piano."] }, ["Mardi", "mardi prochain", "le mardi"], { c: ["Un concert.", "Un tournoi de natation.", "Un voyage."] }],
    ],
  }), P3, { TP: "Activités et prix", JR: "Prix" });
}

/* ── Khối B, kỹ năng Đọc (25/12): soạn ở khoiB_doc.mjs ── */
{
  const gio = (h, m) => { const ra = m ? [`${h} h ${m}`, `${h}h${m}`, `${h} h${m}`, `${h}h ${m}`, `${h} heures ${m}`, `${h}:${m}`] : [`${h} h`, `${h}h`, `${h} heures`]; return [...ra, ...ra.map((x) => "à " + x)]; };
  const tien = (e) => [`${e} €`, `${e}€`, `${e} euros`, `${e}`];
  const tang = (so, chu) => [`Au ${chu} étage`, `${chu} étage`, `au ${so} étage`, `${so} étage`, chu, `au ${chu}`, so, `au ${so}`];
  const TEN_DT = { TP: "tout public", JR: "Junior" }, tin = cauMauTin({ gio, tien }), do_ = cauDeDo({ gio, tien, tang, I8 });
  const cau = (p, x) => (Array.isArray(x) ? dien(p, x) : x.h ? qcmHinh(p, x.h, 0) : qcmXoay(p, x.c, 0));
  for (const dt of ["TP", "JR"]) {
    const d = dt.toLowerCase(), m = MAU_TIN[dt];
    them({ id: `gta1kbdoc4${d}`, bai: "a1-kb-doc-4", dt, ten: `Khối B · Đọc: ${m.ten}`, consigne: "Lisez l'article et répondez en quelques mots. Chỉ viết thông tin được hỏi, không cần viết cả câu.",
      van: `<p><em>${m.van[0]}</em></p><p>${m.van[1]}</p>`, cau: () => tin[dt].map(([p, x]) => cau(p, x)) });
    them({ id: `gta1kbdocdo${d}`, bai: "a1-kb-doc-do", dt, ten: `Khối B · Bài kiểm tra Đọc (${TEN_DT[dt]})`, timeLimit: 30,
      consigne: "Répondez aux questions en cochant la bonne réponse ou en écrivant l'information demandée. Bốn tài liệu ở trên, 30 phút cho cả phần.",
      van: DE_DO[dt].map(([s, v, hinh], k) => `<p><strong>Document ${k + 1}.</strong> <em>${s}</em></p><p>${v}</p>${hinh || ""}`).join(""),
      cau: () => do_[dt].flatMap((ds, k) => ds.map(([p, x]) => cau(`Document ${k + 1}. ${p}`, x))) });
    const diem = BAI.at(-1).questions.reduce((n, q) => n + (q.heSo || 1), 0);
    if (diem !== 25) throw new Error(`Bài đo Đọc ${dt}: ${diem} điểm, phải đủ 25`);
  }
}

/* ── Khối B, kỹ năng Viết (25/12): soạn ở khoiB_viet.mjs ── */
{
  const duTu = (m, toi = 40) => { const n = m.trim().split(/\s+/).filter((x) => /[\p{L}\d]/u.test(x)).length; if (n < toi) throw new Error(`Bài mẫu ${n} từ, cần ${toi}: ${m.slice(0, 40)}`); return m; };
  them({ id: "gta1kbviet2y", bai: "a1-kb-viet-2", ten: "Khối B · Viết: tìm ý còn thiếu so với đề", consigne: "Lisez les deux sujets et les deux messages, puis répondez. Mỗi bài làm còn thiếu một ý của đề.",
    van: TACH_Y.van, cau: () => TACH_Y.cau.map(([p, c, giai]) => ({ ...qcmXoay(p, c, 0), explanation: giai })) });
  them({ id: "gta1kbviet4loi", bai: "a1-kb-viet-4", ten: "Khối B · Viết: sửa tám lỗi trong một tin nhắn", consigne: "Mai est une fille. Elle écrit à son ami Paul. Corrigez les huit erreurs en gras. Chỉ viết từ đúng thay cho từ in đậm.",
    van: SUA_LOI.van, cau: () => SUA_LOI.cau.map(([p, d, giai]) => dien(p, d, `Đáp án: ${d[0]}. ${giai}`)) });
  for (const dt of ["TP", "JR"]) {
    const d = dt.toLowerCase(), k = KE[dt], x = DO_VIET[dt];
    if (x.phieu[1].length !== 10) throw new Error(`Phiếu đo ${dt} phải đủ 10 ô`);
    them({ id: `gta1kbviet3${d}`, bai: "a1-kb-viet-3", dt, ten: `Khối B · Viết: ${k.ten}`, consigne: "Kể việc đã làm (passé composé) và việc sắp làm (futur proche).", cau: () => [viet(k.de, duTu(k.mau))] });
    them({ id: `gta1kbvietdo${d}`, bai: "a1-kb-viet-do", dt, ten: `Khối B · Bài kiểm tra Viết (${dt === "TP" ? "tout public" : "Junior"})`, timeLimit: 30,
      consigne: "Faites les deux exercices en 30 minutes. Phiếu 10 điểm, tin nhắn 15 điểm.", cau: () => [phieu(...x.phieu), viet(x.tin[0], duTu(x.tin[1]))] });
  }
}

/* ── Khối B, kỹ năng Nói (25/12): soạn ở khoiB_noi.mjs ── */
{
  const cauThe = (ds, ma) => { if (ds.length !== 12 || new Set(ds.map((x) => x[0])).size !== 12) throw new Error(ma + ": phải đủ 12 thẻ khác nhau"); return ds.map(([t, m]) => viet(`Phần 2. Posez une question à l'examinateur avec la carte : « ${t} »`, m)); };
  const bocThe = { tien: "Phần 2.", so: 6 };
  for (const dt of ["TP", "JR"]) {
    const d = dt.toLowerCase(), x = DO_NOI[dt], ten = dt === "TP" ? "tout public" : "Junior";
    them({ id: `gta1kbnoi2${d}`, bai: "a1-kb-noi-2", dt, ghiAm: true, bocThe, ten: `Khối B · Nói: sáu thẻ, sáu câu hỏi (${ten})`,
      consigne: "Bạn rút 6 thẻ. Với mỗi thẻ, ghi âm một câu hỏi đầy đủ cho giám khảo: có động từ, dùng « vous », đổi khung câu giữa các thẻ. Bấm Làm lại để rút thẻ khác.", cau: () => cauThe(THE_BAI_2[dt], "Nói 2 " + dt) });
    if (x.hoi.length !== 6 || x.loi.length !== 6) throw new Error("Bài đo Nói lệch số câu");
    them({ id: `gta1kbnoido${d}`, bai: "a1-kb-noi-do", dt, ghiAm: true, bocThe, ten: `Khối B · Bài kiểm tra Nói (${ten})`,
      consigne: "Phần 1: trả lời câu hỏi của giám khảo bằng câu trọn vẹn. Phần 2: bạn rút 6 thẻ; với mỗi thẻ, đặt một câu hỏi cho giám khảo (dùng « vous »). Phần 3: đọc thẻ thí sinh và bảng giá, rồi đáp lại từng lời của giám khảo. Chuẩn bị phần 2 và 3 trong 10 phút trước khi ghi âm.",
      van: `<p><strong>Partie 3. Carte du candidat.</strong> <em>${x.carte}</em></p><p><strong>Prix</strong></p><ul>${x.gia.map((v) => `<li>${v}</li>`).join("")}</ul>`,
      cau: () => [...x.hoi.map(([h, m]) => viet(`Phần 1. ${h}`, m)), ...cauThe(x.the, "Đo Nói " + dt), ...x.loi.map(([l, m]) => viet(`Phần 3. L'examinateur : ${l}`, m))] });
  }
}

/* ── Khối B, kỹ năng Nghe (25/12): soạn ở khoiB_nghe.mjs, âm thanh tạo bằng khoiB_nghe_audio.mjs ── */
{
  const gio = (h, m) => { const ra = m ? [`${h} h ${m}`, `${h}h${m}`, `${h} h${m}`, `${h}h ${m}`, `${h} heures ${m}`, `${h}:${m}`] : [`${h} h`, `${h}h`, `${h} heures`, `${h}:00`, `${h}h00`, `${h} h 00`]; return [...ra, ...ra.map((x) => "à " + x)]; };
  const tien = (e) => [`${e} €`, `${e}€`, `${e} euros`, `${e}`];
  const B = Object.fromEntries(Object.entries(DO_VAT).map(([k, [t, id]]) => [k, [t, I8(id)]]));
  const cau = (p, x, heSo) => ({ ...(Array.isArray(x) ? dien(p, x) : x.h ? qcmHinh(p, x.h, 0) : qcmXoay(p, x.c, 0)), ...(heSo > 1 ? { heSo } : {}) });
  const nghe = (b) => them({ ...b, audio: KHO_NGHE + tepNghe(b.id) + ".mp3", loiNghe: LOI_NGHE[b.id] });
  nghe({ id: "gta1kbnghe1tel", bai: "a1-kb-nghe-1", ten: "Khối B · Nghe: số điện thoại", consigne: "Écoutez les six phrases et écrivez les numéros en chiffres. Mỗi số có năm cặp, ví dụ : 01 23 45 67 89.", cau: () => cauSoDt().map(([p, x]) => cau(p, x)) });
  for (const dt of ["TP", "JR"]) {
    const d = dt.toLowerCase(), t = TIN_DOI[dt], x = DO_NGHE[dt];
    nghe({ id: `gta1kbnghe3${d}`, bai: "a1-kb-nghe-3", dt, ten: `Khối B · Nghe: ${t.ten}`, consigne: "Vous entendez ce message sur votre répondeur. Écoutez et répondez aux questions.", cau: () => t.cau({ gio, tien, B }).map(([p, y]) => cau(p, y)) });
    if (x.hinh.length !== 6 || x.thoai.length !== 5 || new Set(x.thoai.map((y) => y[0])).size !== 5) throw new Error("Bài đo Nghe: phải 6 hình, 5 tình huống");
    nghe({ id: `gta1kbnghedo${d}`, bai: "a1-kb-nghe-do", dt, ten: `Khối B · Bài kiểm tra Nghe (${dt === "TP" ? "tout public" : "Junior"})`, timeLimit: 20,
      consigne: "Bấm nghe một lần và để chạy đến hết : quatre documents, deux écoutes. Répondez aux questions en cochant la bonne réponse ou en écrivant l'information demandée.",
      cau: () => [...x.tai.flatMap((y, k) => y.cau({ gio, tien, B }).map(([p, z, n]) => cau(`Document ${k + 1}. ${p}`, z, n))),
        ...x.thoai.map(([noi], i) => { const k = x.hinh.indexOf(noi); return { ...qcm(`Document 4. Situation ${i + 1} : quelle image ?`, [..."ABCDEF"], k, `Đáp án: ${"ABCDEF"[k]} (${HINH[noi][0]}).`), optionImages: x.hinh.map((h) => I8(HINH[h][1])), heSo: 2 }; })] });
    const diem = BAI.at(-1).questions.reduce((n, q) => n + (q.heSo || 1), 0);
    if (diem !== 25) throw new Error(`Bài đo Nghe ${dt}: ${diem} điểm, phải đủ 25`);
  }
}

/* ── Phần Nghe của ba bài kiểm tra giữa chặng (25/12): soạn ở kiemTraChang_nghe.mjs, âm thanh: khoiB_nghe_audio.mjs --nguon=kiemTraChang ── */
{
  const anh = (ten) => { const x = HINH_KT[ten]; if (!x) throw new Error("Nghe chặng: thiếu hình " + ten); return x.t ? H(x.t) : I8(x); };
  const cau = (p, x, heSo) => ({ ...(Array.isArray(x) ? dien(p, moDapAn(x)) : x.h ? qcmHinh(p, x.h.map((t) => [t, anh(t)]), 0) : qcmXoay(p, x.c, 0)), ...(heSo > 1 ? { heSo } : {}) });
  for (const n of [1, 2, 3]) for (const dt of ["TP", "JR"]) {
    const id = `gta1kt${n}nghe${dt.toLowerCase()}`, { hinh, thoai } = KT_NGHE[n];
    if (hinh.length !== 6 || thoai.length !== 5 || new Set(thoai.map((y) => y[0])).size !== 5) throw new Error(id + ": phải 6 hình, 5 tình huống");
    them({ id, bai: `a1-c${n}-kiem-tra`, dt, ten: `Chặng ${n} · Kiểm tra giữa chặng: Nghe (${dt === "TP" ? "tout public" : "Junior"})`, timeLimit: 20, audio: KHO_NGHE + tepNghe(id) + ".mp3", loiNghe: LOI_KT[id],
      consigne: "Bấm nghe một lần và để chạy đến hết : quatre documents, deux écoutes. Répondez aux questions en cochant la bonne réponse ou en écrivant l'information demandée.",
      cau: () => [...KT_NGHE[n][dt].flatMap((y, k) => y.cau.map(([p, z, d]) => cau(`Document ${k + 1}. ${p}`, z, d))),
        ...thoai.map(([k], i) => ({ ...qcm(`Document 4. Situation ${i + 1} : quelle image ?`, [..."ABCDEF"], k, `Đáp án: ${"ABCDEF"[k]} (${hinh[k]}).`), optionImages: hinh.map(anh), heSo: 2 }))] });
    const diem = BAI.at(-1).questions.reduce((t, q) => t + (q.heSo || 1), 0);
    if (diem !== 25) throw new Error(`${id}: ${diem} điểm, phải đủ 25`);
  }
}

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
  // Bài khởi động CĐ1 đến 5 đã bỏ khỏi khung nhưng id còn giữ (xem `dauVao` trong index.js): không tính là lỗi.
  if (!bh) { if (!/^a1-cd[1-5]-khoi-dong$/.test(b.bai)) loi.push(`${b.id}: không có bài học ${b.bai}`); }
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
  // Bài kiểm tra chặng: Nghe soạn sau cùng nhưng làm đầu tiên, như thứ tự đề thật.
  for (const g of Object.values(theoBai)) for (const ds of Object.values(g)) ds.sort((a, b) => /^gta1kt\dnghe/.test(b) - /^gta1kt\dnghe/.test(a));
  const ra = {};
  for (const [ma, g] of Object.entries(theoBai)) {
    ra[ma] = maBai.get(ma)?.doiTuong || (!g.TP.length && !g.JR.length) ? [...g.chung, ...g.TP, ...g.JR] : { TP: [...g.chung, ...g.TP], JR: [...g.chung, ...g.JR] };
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
// --xepLop --so=286: GHI ĐÈ TẠI CHỖ 30 câu bài xếp lớp (giữ id câu, không xoá dòng nào, nên lượt làm cũ còn
// nguyên dù câu đã đổi) + nạp gợi ý vào goi_y_cau ở trạng thái 'duyet' (bước nào lộ đáp án theo
// _goi_y_lo_dap_an thì để 'nhap'). Chạy lại được.
if (process.argv.includes("--xepLop")) {
  const so = process.argv.find((x) => x.startsWith("--so="))?.split("=")[1] || "286";
  const b = BAI.find((x) => x.id === "gta1p0xl");
  if (b.questions.length !== 30 || Object.keys(GOI_Y_XL).length !== 30) { console.error("Bài xếp lớp phải đủ 30 câu, 30 gợi ý"); process.exit(1); }
  const dem = b.questions.reduce((m, x) => { const k = x.type === "qcm" && x.options[0] === "Vrai" ? "vraiFaux" : x.type; m[k] = (m[k] || 0) + 1; return m; }, {});
  const { qRows } = toRows({ id: b.id, title: b.ten, level: "A1", skills: ["Lecture"], questions: b.questions, readingText: b.van }, "assignment");
  const qq = (x) => (x == null ? "null" : "'" + String(x).replace(/'/g, "''") + "'");
  const jj = (x) => (x == null ? "null" : qq(JSON.stringify(x)) + "::jsonb");
  const dong = qRows.map((x) => `(${qq(x.id)}, ${qq(x.exercise_id)}, ${x.ord}, ${qq(x.type)}, ${qq(x.prompt)}, ${jj(x.payload)}, ${jj(x.answer_key)}, ${qq(x.explanation)})`).join(",\n  ");
  const goi = b.questions.map((x) => `(${qq(x.id)}, ${jj([GOI_Y_XL[x.id]])})`).join(",\n  ");
  process.stdout.write([
    `-- ${so}: Bài kiểm tra xếp lớp A1 (gta1p0xl) soạn lại năm dạng câu + gợi ý từng câu (sinh bởi scripts/nhap/gt_a1.mjs --xepLop). Đừng sửa tay.`,
    `-- ${JSON.stringify(dem)}. Ghi đè câu theo id, KHÔNG xoá câu nào (bài có 1 lượt làm cũ).`,
    "begin;",
    `insert into public.questions (id, exercise_id, ord, type, prompt, payload, answer_key, explanation) values\n  ${dong}\non conflict (id) do update set ord = excluded.ord, type = excluded.type, prompt = excluded.prompt, payload = excluded.payload, answer_key = excluded.answer_key, explanation = excluded.explanation;`,
    `insert into public.goi_y_cau (question_id, buoc, trang_thai, nguon)\nselect v.qid, v.buoc, case when public._goi_y_lo_dap_an(v.qid, v.buoc) then 'nhap' else 'duyet' end, 'giao_vien' from (values\n  ${goi}\n) as v(qid, buoc)\non conflict (question_id) do update set buoc = excluded.buoc, trang_thai = excluded.trang_thai, nguon = excluded.nguon, cap_nhat = now();`,
    "commit;", ""].join("\n"));
  console.error("Bài xếp lớp:", dem);
  process.exit(0);
}
const q = (x) => (x == null ? "null" : "'" + String(x).replace(/'/g, "''").replace(/\n/g, "' || chr(10) || '") + "'");
const j = (x) => (x == null ? "null" : q(JSON.stringify(x)) + "::jsonb");
// --chi=a1-cd2,a1-cd3 --so=269: chỉ in bài của các chủ đề đó (migration đã chạy thì không sửa, bài mới vào file mới).
const thamSo = (ten) => process.argv.find((x) => x.startsWith(`--${ten}=`))?.split("=")[1];
const chi = thamSo("chi")?.split(",");
const soMig = thamSo("so") || "268";
// --thay=id1,id2 --so=271: bài nháp ĐÃ có trên production (migration cũ chạy rồi, on conflict do nothing
// không sửa được): xoá câu hỏi cũ rồi chèn bộ mới. Chỉ dùng khi bài còn là nháp, chưa có lượt làm.
const thay = thamSo("thay")?.split(",");
const ra = [
  thay ? `-- ${soMig}: Giáo trình DELF A1. Thay câu hỏi của bài nháp ${thay.join(", ")} (sinh bởi scripts/nhap/gt_a1.mjs --thay=${thay.join(",")}).`
    : `-- ${soMig}: Giáo trình DELF A1. Bài tập ${chi ? chi.join(", ") : "Phần 0 và Chủ đề 1"} dạng NHÁP (sinh bởi scripts/nhap/gt_a1.mjs${chi ? ` --chi=${chi.join(",")}` : ""}).`,
  thay ? "-- Chỉ cho bài còn là nháp: bài đã có lượt làm thì dừng cả migration." : "-- Duyệt và xuất bản ở /professeur/duyet-nhap; id cố định nên chạy lại không nhân đôi (on conflict do nothing).",
  "begin;",
];
for (const [i, b] of BAI.entries()) {
  if (thay ? !thay.includes(b.id) : chi && !chi.some((c) => c === b.id || b.bai.startsWith(c + "-"))) continue;   // --chi nhận cả id bài tập
  const ex = {
    id: b.id, title: `[NHÁP] ${b.ten}`, level: "A1", skills: [b.audio ? "Écoute" : b.ghiAm ? "Production orale" : b.questions.some((x) => x.type === "open" || x.type === "formulaire") && b.questions.every((x) => x.type === "open" || x.type === "formulaire") ? "Production écrite" : b.van ? "Lecture" : "Grammaire"],
    audioUrl: b.audio || "", imageUrl: "", consigne: b.consigne ? `<p>${b.consigne}</p>` : "", readingText: b.van || "", questions: b.questions,
    usageType: "assignment", targeted: true, assignedTo: ["__nhap__"], assignedClasses: [], assignedExtra: [], createdAt: moc + i * 1000,
    giaoTrinh: { cap: "A1", maBai: b.bai, doiTuong: b.dt || null }, ...(b.ghiAm ? { ghiAm: true } : {}), ...(b.bocThe ? { bocThe: b.bocThe } : {}), ...(b.timeLimit ? { timeLimit: b.timeLimit } : {}),
  };
  const { exRow, qRows } = toRows(ex, "assignment");
  exRow.store = "assignment";
  if (b.audio) exRow.meta.audioGoc = b.audio;   // file đã có lời dẫn: lô 57, 58 đừng ghép thêm
  if (exRow.meta.giaoTrinh?.maBai !== b.bai) { console.error("meta.giaoTrinh bị rơi"); process.exit(1); }
  const cot = Object.keys(exRow);
  const gt = cot.map((k) => (k === "meta" ? j(exRow[k]) : Array.isArray(exRow[k]) ? `array[${exRow[k].map(q).join(",")}]::text[]` : typeof exRow[k] === "number" ? exRow[k] : q(exRow[k])));
  const dong = qRows.map((x) => `(${q(x.id)}, ${q(x.exercise_id)}, ${x.ord}, ${q(x.type)}, ${q(x.prompt)}, ${j(x.payload)}, ${j(x.answer_key)}, ${q(x.explanation)})`).join(",\n  ");
  if (thay) {
    ra.push(`do $$ begin if exists (select 1 from public.attempts where exercise_id = ${q(b.id)}) then raise exception 'Bài ${b.id} đã có lượt làm, không thay câu hỏi'; end if; end $$;`);
    // Văn bản và đề bài cũng đổi (ảnh thay chữ): ghi lại hai cột này, không đụng meta, title, quyền giao.
    ra.push(`update public.exercises set reading_text = ${q(exRow.reading_text)}, consigne = ${q(exRow.consigne)} where id = ${q(b.id)};`);  // bài đã xuất bản nằm ở kho practice: không lọc theo kho
    ra.push(`delete from public.questions where exercise_id = ${q(b.id)};`);
    ra.push(`insert into public.questions (id, exercise_id, ord, type, prompt, payload, answer_key, explanation) values\n  ${dong};`);
    continue;
  }
  ra.push(`insert into public.exercises (${cot.join(", ")}) values (${gt.join(", ")}) on conflict (id) do nothing;`);
  ra.push(`insert into public.questions (id, exercise_id, ord, type, prompt, payload, answer_key, explanation) values\n  ${dong}\non conflict (id) do nothing;`);
  if (b.loiNghe) ra.push(`insert into public.loi_nghe (exercise_id, loi) values (${q(b.id)}, ${j(b.loiNghe.map(([giong, chu]) => ({ giong, chu })))}) on conflict (exercise_id) do nothing;`);
}
ra.push("commit;");
process.stdout.write(ra.join("\n") + "\n");
console.error(`${BAI.length} bài nháp, ${BAI.reduce((n, b) => n + b.questions.length, 0)} câu; QCM 3 phương án theo vị trí đáp án A/B/C: ${viTri.join("/")}`);
console.error("Chưa nhập (chờ audio):\n" + CHUA_AUDIO.map((x) => "  · " + x).join("\n"));
