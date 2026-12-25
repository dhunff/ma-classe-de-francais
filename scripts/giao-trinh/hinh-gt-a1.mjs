/* Hình vẽ cho bài tập giáo trình A1 (câu chọn hình, ảnh trong văn bản): người tả ngoại hình, cây gia đình.
 * Vẽ tay bằng SVG để khớp ĐÚNG chi tiết đề tả (cao/thấp, tóc, râu, kính, mũ, gậy, túi, bím tóc…): bộ icon
 * có sẵn không có đủ biến thể. Con vật, đồ vật, hoạt động thì dùng Icons8 bộ « color » (ghi id ở gt_a1.mjs).
 *
 * Hình phương án (một người) khung 4:3 vì màn làm bài cắt hình phương án theo khung ngang (object-cover,
 * h-24 w-32); ba hình của một câu dùng chung khung và mặt đất nên chiều cao so được với nhau.
 *
 * Chạy: node scripts/giao-trinh/hinh-gt-a1.mjs  → public/images/gt-a1/*.svg */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const DICH = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "public", "images", "gt-a1");
fs.mkdirSync(DICH, { recursive: true });

const DA = "#F2C9A0", QUAN = "#34495E", GIAY = "#3B2F2F", NEN = "#F6F8FC", DAT = "#C9D1DE";
const TOC = { nau: "#6B4226", vang: "#E8C25A", den: "#222", bac: "#E3E6EA", do: "#C0502B" };
const AO = { xam: "#8A8F98", den: "#2B2B2B", hong: "#F28DB2", xanh: "#5B8DEF", la: "#4CAF7A", cam: "#F0A04B", tim: "#9B6FD6", be: "#C9B79C" };

/* Một người, toạ độ gốc: đứng trên y = 175, tâm x = 60. Trả về chuỗi các phần tử.
   o: { toc: ngan|hoi|dai|bim|bimMot|xoan, mauToc, rau, kinh, mauKinh, ao, baLo, mu, gay, tui, matXanh, tanNhang } */
function nguoi(o) {
  const t = [];
  const mt = TOC[o.mauToc] || TOC.nau;
  if (o.baLo) t.push(`<rect x="76" y="50" width="22" height="46" rx="6" fill="#1F1F1F"/>`);
  if (o.toc === "xoan") for (const [x, y] of [[40, 30], [38, 44], [40, 58], [42, 70], [80, 30], [82, 44], [80, 58], [78, 70]]) t.push(`<circle cx="${x}" cy="${y}" r="8" fill="${mt}"/>`);
  if (o.toc === "dai" || o.toc === "bimMot") t.push(`<rect x="41" y="18" width="38" height="52" rx="14" fill="${mt}"/>`);
  // Chân, giày, áo khoác, tay
  t.push(`<rect x="46" y="118" width="12" height="50" rx="4" fill="${QUAN}"/><rect x="62" y="118" width="12" height="50" rx="4" fill="${QUAN}"/>`);
  t.push(`<ellipse cx="51" cy="170" rx="9" ry="4" fill="${GIAY}"/><ellipse cx="69" cy="170" rx="9" ry="4" fill="${GIAY}"/>`);
  t.push(`<rect x="36" y="44" width="48" height="80" rx="12" fill="${AO[o.ao]}"/>`);
  t.push(`<rect x="26" y="48" width="12" height="58" rx="6" fill="${AO[o.ao]}"/><rect x="82" y="48" width="12" height="58" rx="6" fill="${AO[o.ao]}"/>`);
  t.push(`<circle cx="32" cy="108" r="6" fill="${DA}"/><circle cx="88" cy="108" r="6" fill="${DA}"/>`);
  t.push(`<line x1="60" y1="48" x2="60" y2="122" stroke="rgba(0,0,0,.25)" stroke-width="2"/>`);
  if (o.baLo) t.push(`<path d="M74 46 L66 92" stroke="#1F1F1F" stroke-width="5" stroke-linecap="round"/>`);
  if (o.tui) t.push(`<path d="M44 46 L80 100" stroke="#B8860B" stroke-width="3"/><rect x="72" y="96" width="24" height="20" rx="4" fill="${o.tui}" stroke="#B8860B" stroke-width="1.5"/>`);
  if (o.gay) t.push(`<path d="M90 108 L98 172" stroke="#7A4E2D" stroke-width="4" stroke-linecap="round"/><path d="M84 108 Q88 100 92 108" stroke="#7A4E2D" stroke-width="4" fill="none" stroke-linecap="round"/>`);
  if (o.toc === "bim") {
    for (const x of [40, 80]) {
      t.push(`<line x1="${x}" y1="30" x2="${x}" y2="72" stroke="${mt}" stroke-width="8" stroke-linecap="round"/>`);
      for (const y of [40, 52, 64]) t.push(`<ellipse cx="${x}" cy="${y}" rx="6" ry="5" fill="${mt}" stroke="rgba(0,0,0,.15)"/>`);
      t.push(`<circle cx="${x}" cy="76" r="3.5" fill="#E74C3C"/>`);
    }
  }
  if (o.toc === "bimMot") {
    for (const y of [74, 86, 98]) t.push(`<ellipse cx="78" cy="${y}" rx="6" ry="6" fill="${mt}" stroke="rgba(255,255,255,.2)"/>`);
    t.push(`<circle cx="78" cy="106" r="3.5" fill="#E74C3C"/>`);
  }
  // Cổ + đầu
  t.push(`<rect x="55" y="36" width="10" height="10" fill="${DA}"/><circle cx="60" cy="24" r="17" fill="${DA}"/>`);
  if (o.toc === "ngan") t.push(`<path d="M43 22 Q44 5 60 5 Q76 5 77 22 Q70 13 60 14 Q50 13 43 22Z" fill="${mt}"/>`);
  if (o.toc === "dai" || o.toc === "bim" || o.toc === "bimMot") t.push(`<path d="M42 26 Q42 5 60 5 Q78 5 78 26 Q72 12 60 13 Q48 12 42 26Z" fill="${mt}"/>`);
  if (o.toc === "xoan") for (const [x, y] of [[46, 12], [54, 7], [62, 6], [70, 8], [76, 14]]) t.push(`<circle cx="${x}" cy="${y}" r="7" fill="${mt}"/>`);
  if (o.toc === "hoi") t.push(`<path d="M50 11 Q55 8 59 10" stroke="#fff" stroke-width="2" fill="none" opacity=".7"/>`);
  // Mắt, tàn nhang, râu hoặc miệng, kính
  const mat = o.matXanh ? "#2F6FE0" : "#333";
  t.push(`<circle cx="54" cy="24" r="${o.matXanh ? 2.4 : 1.8}" fill="${mat}"/><circle cx="66" cy="24" r="${o.matXanh ? 2.4 : 1.8}" fill="${mat}"/>`);
  if (o.tanNhang) for (const [x, y] of [[49, 29], [52, 31], [50, 32], [71, 29], [68, 31], [70, 32]]) t.push(`<circle cx="${x}" cy="${y}" r="0.9" fill="#B5651D"/>`);
  if (o.rau) t.push(`<path d="M45 27 Q46 44 60 44 Q74 44 75 27 Q70 34 60 34 Q50 34 45 27Z" fill="${mt}"/>`);
  else t.push(`<path d="M55 32 Q60 35 65 32" stroke="#A0522D" stroke-width="1.6" fill="none" stroke-linecap="round"/>`);
  if (o.kinh) t.push(`<g fill="none" stroke="${o.mauKinh || "#222"}" stroke-width="${o.mauKinh ? 2.2 : 1.6}"><circle cx="54" cy="24" r="5"/><circle cx="66" cy="24" r="5"/><line x1="59" y1="24" x2="61" y2="24"/></g>`);
  if (o.mu) t.push(`<rect x="38" y="9" width="44" height="5" rx="2" fill="${o.mu}" stroke="rgba(0,0,0,.25)"/><rect x="47" y="-6" width="26" height="17" rx="4" fill="${o.mu}" stroke="rgba(0,0,0,.25)"/>`);
  return t.join("");
}
const dat = (o, x = 60, s = o.cao) => `<g transform="translate(${x} 192) scale(${s}) translate(-60 -175)">${nguoi(o)}</g>`;

// Một người, khung 4:3 (240 × 180) cho hình phương án.
const motNguoi = (o) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-60 12 240 180" width="400" height="300" role="img" aria-label="${o.ten}">` +
  `<rect x="-60" y="12" width="240" height="180" fill="${NEN}"/><line x1="-60" y1="191" x2="180" y2="191" stroke="${DAT}" stroke-width="2"/>${dat(o)}</svg>\n`;

// Nhiều người đánh số (ảnh trong văn bản): mỗi ô rộng 130, nhãn ở trên hoặc thẻ tên dưới chân.
const hangNguoi = (ds, nhan, moTa) => {
  const W = 130, H = 250;
  const o = ds.map((p, i) => {
    const x = i * W + W / 2;
    const tren = nhan === "so" ? `<circle cx="${x}" cy="20" r="14" fill="#2563EB"/><text x="${x}" y="25" font-family="Arial" font-size="15" font-weight="700" fill="#fff" text-anchor="middle">${i + 1}</text>` : "";
    const the = p.the ? `<rect x="${x - 50}" y="206" width="100" height="34" rx="8" fill="#fff" stroke="#2563EB" stroke-width="2"/><text x="${x}" y="229" font-family="Arial" font-size="16" font-weight="700" fill="#1E293B" text-anchor="middle">${p.the}</text>` : "";
    return tren + `<g transform="translate(0 ${nhan === "so" ? 20 : -14})">${dat(p, x, (p.cao || 1) * 0.92)}</g>` + the;
  }).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W * ds.length} ${H}" width="${W * ds.length * 1.5}" height="${H * 1.5}" role="img" aria-label="${moTa}">` +
    `<rect width="${W * ds.length}" height="${H}" rx="12" fill="${NEN}"/>${o}</svg>\n`;
};

/* Cây gia đình Martin (Chủ đề 2, mục 1.1): ba thế hệ, mỗi người một thẻ (mặt, tên, tuổi), Rex cạnh Emma. */
function cayMartin() {
  const mat = (cx, cy, o) => `<g transform="translate(${cx - 60 * 0.9} ${cy - 24 * 0.9}) scale(0.9)">${[
    `<circle cx="60" cy="24" r="17" fill="${DA}"/>`,
    o.toc === "dai" ? `<rect x="41" y="18" width="38" height="30" rx="12" fill="${TOC[o.mauToc]}"/><circle cx="60" cy="24" r="17" fill="${DA}"/><path d="M42 26 Q42 5 60 5 Q78 5 78 26 Q72 12 60 13 Q48 12 42 26Z" fill="${TOC[o.mauToc]}"/>` : "",
    o.toc === "ngan" ? `<path d="M43 22 Q44 5 60 5 Q76 5 77 22 Q70 13 60 14 Q50 13 43 22Z" fill="${TOC[o.mauToc]}"/>` : "",
    o.toc === "xoan" ? [[46, 12], [54, 7], [62, 6], [70, 8], [76, 14], [43, 24], [77, 24]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6" fill="${TOC[o.mauToc]}"/>`).join("") : "",
    `<circle cx="54" cy="24" r="1.8" fill="#333"/><circle cx="66" cy="24" r="1.8" fill="#333"/>`,
    o.rau ? `<path d="M45 27 Q46 44 60 44 Q74 44 75 27 Q70 34 60 34 Q50 34 45 27Z" fill="${TOC[o.mauToc]}"/>` : `<path d="M55 32 Q60 35 65 32" stroke="#A0522D" stroke-width="1.6" fill="none" stroke-linecap="round"/>`,
    o.kinh ? `<g fill="none" stroke="#222" stroke-width="1.6"><circle cx="54" cy="24" r="5"/><circle cx="66" cy="24" r="5"/><line x1="59" y1="24" x2="61" y2="24"/></g>` : "",
  ].join("")}</g>`;
  const the = (x, y, ten, tuoi, o) => `<rect x="${x - 52}" y="${y - 42}" width="104" height="96" rx="12" fill="#fff" stroke="#CBD5E1" stroke-width="2"/>${mat(x, y - 14, o)}` +
    `<text x="${x}" y="${y + 32}" font-family="Arial" font-size="15" font-weight="700" fill="#1E293B" text-anchor="middle">${ten}</text>` +
    (tuoi ? `<text x="${x}" y="${y + 48}" font-family="Arial" font-size="12" fill="#475569" text-anchor="middle">${tuoi} ans</text>` : "");
  const L = (d) => `<path d="${d}" stroke="#94A3B8" stroke-width="2.5" fill="none"/>`;
  const tim = (x, y) => `<text x="${x}" y="${y + 5}" font-family="Arial" font-size="16" fill="#E11D48" text-anchor="middle">♥</text>`;
  const P = { pierre: [250, 70], jeanne: [390, 70], paul: [130, 220], claire: [270, 220], sophie: [430, 220], karim: [570, 220], leo: [130, 370], emma: [270, 370], ines: [500, 370] };
  const g = [
    L("M302 70 H338"), tim(320, 70), L("M320 76 V145 H130 V178"), L("M320 145 H430 V178"),
    L("M182 220 H218"), tim(200, 220), L("M200 226 V295 H130 V328"), L("M200 295 H270 V328"),
    L("M482 220 H518"), tim(500, 220), L("M500 226 V328"),
    the(...P.pierre, "Pierre", 75, { toc: "ngan", mauToc: "bac", kinh: true }), the(...P.jeanne, "Jeanne", 72, { toc: "ngan", mauToc: "bac" }),
    the(...P.paul, "Paul", 45, { toc: "ngan", mauToc: "nau", rau: true }), the(...P.claire, "Claire", 43, { toc: "dai", mauToc: "vang" }),
    the(...P.sophie, "Sophie", 40, { toc: "ngan", mauToc: "nau" }), the(...P.karim, "Karim", null, { toc: "ngan", mauToc: "den" }),
    the(...P.leo, "Léo", 16, { toc: "ngan", mauToc: "nau" }), the(...P.emma, "Emma", 12, { toc: "xoan", mauToc: "nau" }), the(...P.ines, "Inès", 5, { toc: "dai", mauToc: "den" }),
    // Rex: chú chó nhỏ cạnh Emma
    `<g transform="translate(350 372)"><ellipse cx="0" cy="12" rx="22" ry="12" fill="#B07A4A"/><circle cx="20" cy="-2" r="11" fill="#B07A4A"/><ellipse cx="27" cy="-8" rx="4" ry="8" fill="#7A4E2D"/><circle cx="23" cy="-4" r="1.6" fill="#222"/><circle cx="30" cy="0" r="2" fill="#222"/><path d="M-22 6 Q-32 -2 -28 -10" stroke="#B07A4A" stroke-width="4" fill="none" stroke-linecap="round"/><rect x="-14" y="20" width="5" height="12" fill="#B07A4A"/><rect x="8" y="20" width="5" height="12" fill="#B07A4A"/><text x="0" y="50" font-family="Arial" font-size="14" font-weight="700" fill="#1E293B" text-anchor="middle">Rex</text></g>`,
  ];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="60 10 580 430" width="870" height="645" role="img" aria-label="L'arbre généalogique de la famille Martin">` +
    `<rect x="60" y="10" width="580" height="430" rx="14" fill="${NEN}"/>${g.join("")}</svg>\n`;
}

/* Bản đồ của bài đo Đọc, Khối B (25/12): đường ngang chính, hai đường dọc; đi từ ngôi sao sang phải.
   `duong` là các điểm của đường đi vẽ đỏ (chỉ ở phương án trả lời). */
function banDo(nhan, duong) {
  const O = [[50, 30, 180], [290, 30, 210], [560, 30, 210], [50, 290, 180], [290, 290, 210], [560, 290, 210]];
  const pho = (d) => `<path d="${d}" fill="none" stroke="#CBD5E1" stroke-width="44" stroke-linecap="round"/>`;
  const nha = O.map(([x, y, w], i) => `<rect x="${x}" y="${y}" width="${w}" height="160" rx="12" fill="${nhan[i] ? "#EEF2FF" : "#F8FAFC"}" stroke="#94A3B8" stroke-width="2"/>` +
    (nhan[i] ? `<text x="${x + w / 2}" y="${y + 91}" text-anchor="middle" font-size="32" font-weight="700" fill="#0F172A">${nhan[i]}</text>` : "")).join("");
  const di = duong ? `<path d="M${duong.map((p) => p.join(" ")).join("L")}" fill="none" stroke="#DC2626" stroke-width="12" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${duong.at(-1)[0]}" cy="${duong.at(-1)[1]}" r="17" fill="#DC2626"/>` : `<path d="M66 240h54m-16-14 16 14-16 14" fill="none" stroke="#DC2626" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 480" width="800" height="480" font-family="Arial, Helvetica, sans-serif" role="img" aria-label="Plan du quartier"><rect width="800" height="480" fill="#fff"/>` +
    pho("M30 240H770") + pho("M260 24V456") + pho("M530 24V456") + nha + di + `<text x="34" y="256" text-anchor="middle" font-size="50" fill="#DC2626">★</text></svg>\n`;
}
const NHAN_TP = ["hôtel", "boulangerie", "", "poste", "banque", ""], NHAN_JR = ["piscine", "mairie", "", "parc", "", "cinéma"];
const DI = { trai1: [[34, 240], [260, 240], [260, 110]], phai1: [[34, 240], [260, 240], [260, 370]], trai2: [[34, 240], [530, 240], [530, 110]], phai2: [[34, 240], [530, 240], [530, 370]] };

const HINH = {
  // Khối B, bài đo Đọc: bản đồ của tài liệu 2 và ba phương án đường đi (đường đúng: tp-b, jr-c)
  "kb-plan-tp": banDo(NHAN_TP),
  "kb-plan-tp-a": banDo(NHAN_TP, DI.phai2),
  "kb-plan-tp-b": banDo(NHAN_TP, DI.trai2),
  "kb-plan-tp-c": banDo(NHAN_TP, DI.trai1),
  "kb-plan-jr": banDo(NHAN_JR),
  "kb-plan-jr-a": banDo(NHAN_JR, DI.trai1),
  "kb-plan-jr-b": banDo(NHAN_JR, DI.phai2),
  "kb-plan-jr-c": banDo(NHAN_JR, DI.phai1),
  // Kiểm tra giữa chặng 1, Đọc bài 2
  "kt1-tp-a": motNguoi({ ten: "homme grand, cheveux bruns, barbe, manteau gris, sac à dos noir", cao: 1, toc: "ngan", mauToc: "nau", rau: true, ao: "xam", baLo: true }),
  "kt1-tp-b": motNguoi({ ten: "homme grand, chauve, manteau gris", cao: 1, toc: "hoi", ao: "xam" }),
  "kt1-tp-c": motNguoi({ ten: "homme petit, cheveux bruns, barbe, manteau noir", cao: 0.74, toc: "ngan", mauToc: "nau", rau: true, ao: "den" }),
  "kt1-jr-a": motNguoi({ ten: "fille, cheveux longs blonds, deux tresses, manteau rose, lunettes", cao: 0.78, toc: "bim", mauToc: "vang", kinh: true, ao: "hong" }),
  "kt1-jr-b": motNguoi({ ten: "fille, cheveux courts blonds, manteau rose", cao: 0.78, toc: "ngan", mauToc: "vang", ao: "hong" }),
  "kt1-jr-c": motNguoi({ ten: "fille, cheveux bruns, deux tresses, lunettes, manteau bleu", cao: 0.78, toc: "bim", mauToc: "nau", kinh: true, ao: "xanh" }),
  // Kiểm tra giữa chặng 1, Nghe bài 2
  "kt1-nghe-tp-a": motNguoi({ ten: "femme blonde, cheveux courts, lunettes", cao: 0.92, toc: "ngan", mauToc: "vang", kinh: true, ao: "tim" }),
  "kt1-nghe-tp-b": motNguoi({ ten: "femme brune, cheveux longs et frisés", cao: 0.92, toc: "xoan", mauToc: "nau", ao: "tim" }),
  "kt1-nghe-tp-c": motNguoi({ ten: "femme brune, cheveux longs et raides", cao: 0.92, toc: "dai", mauToc: "den", ao: "tim" }),
  "kt1-nghe-jr-a": motNguoi({ ten: "garçon grand et roux", cao: 0.95, toc: "ngan", mauToc: "do", ao: "la" }),
  "kt1-nghe-jr-b": motNguoi({ ten: "garçon petit et brun, lunettes", cao: 0.68, toc: "ngan", mauToc: "den", kinh: true, ao: "la" }),
  "kt1-nghe-jr-c": motNguoi({ ten: "garçon grand et blond", cao: 0.95, toc: "ngan", mauToc: "vang", ao: "la" }),
  // Chủ đề 2, Luyện đề Đọc 2 (đón người)
  "cd2-doc2-tp-a": motNguoi({ ten: "monsieur âgé, cheveux blancs, barbe, chapeau noir, canne", cao: 0.95, toc: "ngan", mauToc: "bac", rau: true, mu: "#222", gay: true, ao: "be" }),
  "cd2-doc2-tp-b": motNguoi({ ten: "monsieur âgé, chauve, lunettes", cao: 0.95, toc: "hoi", kinh: true, ao: "be" }),
  "cd2-doc2-tp-c": motNguoi({ ten: "monsieur âgé, cheveux blancs, sans barbe, chapeau blanc", cao: 0.95, toc: "ngan", mauToc: "bac", mu: "#F8FAFC", ao: "be" }),
  "cd2-doc2-jr-a": motNguoi({ ten: "fille, cheveux courts, lunettes violettes", cao: 0.8, toc: "ngan", mauToc: "nau", kinh: true, mauKinh: "#8B3FD9", ao: "la" }),
  "cd2-doc2-jr-b": motNguoi({ ten: "fille, cheveux longs noirs avec une tresse, lunettes violettes, sac jaune", cao: 0.8, toc: "bimMot", mauToc: "den", kinh: true, mauKinh: "#8B3FD9", tui: "#F4C430", ao: "la" }),
  "cd2-doc2-jr-c": motNguoi({ ten: "fille, cheveux blonds, sac jaune", cao: 0.8, toc: "dai", mauToc: "vang", tui: "#F4C430", ao: "la" }),
  // Chủ đề 2, TV5: năm chân dung đánh số
  "cd2-tv5-chan-dung": hangNguoi([
    { cao: 1, toc: "hoi", rau: true, mauToc: "nau", ao: "xanh" },
    { cao: 0.86, toc: "xoan", mauToc: "vang", matXanh: true, ao: "hong" },
    { cao: 0.62, toc: "ngan", mauToc: "den", kinh: true, ao: "cam" },
    { cao: 0.74, toc: "ngan", mauToc: "bac", ao: "tim" },
    { cao: 0.86, toc: "dai", mauToc: "do", tanNhang: true, ao: "la" },
  ], "so", "Cinq portraits numérotés de 1 à 5"),
  // Chủ đề 2, NP5.5: năm người lớn tuổi có thẻ tên và tuổi
  "cd2-np55-tuoi": hangNguoi([
    { cao: 0.88, toc: "ngan", mauToc: "bac", ao: "tim", the: "Jeanne · 72" },
    { cao: 0.95, toc: "ngan", mauToc: "bac", kinh: true, ao: "be", the: "Pierre · 75" },
    { cao: 0.92, toc: "hoi", rau: true, mauToc: "bac", ao: "xam", the: "Robert · 81" },
    { cao: 0.82, toc: "xoan", mauToc: "bac", kinh: true, ao: "hong", the: "Odette · 90" },
    { cao: 0.88, toc: "hoi", ao: "xanh", gay: true, the: "Lucien · 96" },
  ], "the", "Cinq personnes âgées avec leur prénom et leur âge"),
  "cd2-cay-martin": cayMartin(),
};
for (const [ten, svg] of Object.entries(HINH)) fs.writeFileSync(path.join(DICH, `${ten}.svg`), svg);
console.error(`Đã ghi ${Object.keys(HINH).length} hình vào ${DICH}`);
