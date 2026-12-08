/* Hình người cho câu « Quelle est la personne ? » của Kiểm tra giữa chặng 1 (giáo trình A1).
 * Vẽ tay bằng SVG để khớp ĐÚNG từng chi tiết đề tả (cao/thấp, tóc, râu, kính, áo, ba lô, bím tóc):
 * bộ icon có sẵn không có đủ biến thể. Ba hình của một câu dùng chung khung và mặt đất, nên chiều cao
 * so được với nhau.
 *
 * Chạy: node scripts/giao-trinh/hinh-kt1.mjs  → public/images/gt-a1/kt1-*.svg */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const DICH = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "public", "images", "gt-a1");
fs.mkdirSync(DICH, { recursive: true });

const DA = "#F2C9A0", QUAN = "#34495E", GIAY = "#3B2F2F";
const TOC = { nau: "#6B4226", vang: "#E8C25A", den: "#222" };
const AO = { xam: "#8A8F98", den: "#2B2B2B", hong: "#F28DB2", xanh: "#5B8DEF" };

/* o: { cao (hệ số), toc: "ngan"|"hoi"|"dai"|"bim", mauToc, rau, kinh, ao, baLo } */
function nguoi(o) {
  const t = [];
  const mt = TOC[o.mauToc] || TOC.nau;
  // Ba lô vẽ trước để nằm sau người.
  if (o.baLo) t.push(`<rect x="76" y="50" width="22" height="46" rx="6" fill="#1F1F1F"/>`);
  // Chân và giày
  t.push(`<rect x="46" y="118" width="12" height="50" rx="4" fill="${QUAN}"/><rect x="62" y="118" width="12" height="50" rx="4" fill="${QUAN}"/>`);
  t.push(`<ellipse cx="51" cy="170" rx="9" ry="4" fill="${GIAY}"/><ellipse cx="69" cy="170" rx="9" ry="4" fill="${GIAY}"/>`);
  // Áo khoác dài + tay
  t.push(`<rect x="36" y="44" width="48" height="80" rx="12" fill="${AO[o.ao]}"/>`);
  t.push(`<rect x="26" y="48" width="12" height="58" rx="6" fill="${AO[o.ao]}"/><rect x="82" y="48" width="12" height="58" rx="6" fill="${AO[o.ao]}"/>`);
  t.push(`<circle cx="32" cy="108" r="6" fill="${DA}"/><circle cx="88" cy="108" r="6" fill="${DA}"/>`);
  t.push(`<line x1="60" y1="48" x2="60" y2="122" stroke="rgba(0,0,0,.25)" stroke-width="2"/>`);
  if (o.baLo) t.push(`<path d="M74 46 L66 92" stroke="#1F1F1F" stroke-width="5" stroke-linecap="round"/>`);
  // Tóc dài / bím: phần sau đầu
  if (o.toc === "dai") t.push(`<rect x="41" y="18" width="38" height="52" rx="14" fill="${mt}"/>`);
  if (o.toc === "bim") {
    for (const x of [40, 80]) {
      t.push(`<line x1="${x}" y1="30" x2="${x}" y2="72" stroke="${mt}" stroke-width="8" stroke-linecap="round"/>`);
      for (const y of [40, 52, 64]) t.push(`<ellipse cx="${x}" cy="${y}" rx="6" ry="5" fill="${mt}" stroke="rgba(0,0,0,.15)"/>`);
      t.push(`<circle cx="${x}" cy="76" r="3.5" fill="#E74C3C"/>`);
    }
  }
  // Cổ + đầu
  t.push(`<rect x="55" y="36" width="10" height="10" fill="${DA}"/><circle cx="60" cy="24" r="17" fill="${DA}"/>`);
  // Tóc phía trước
  if (o.toc === "ngan") t.push(`<path d="M43 22 Q44 5 60 5 Q76 5 77 22 Q70 13 60 14 Q50 13 43 22Z" fill="${mt}"/>`);
  if (o.toc === "dai" || o.toc === "bim") t.push(`<path d="M42 26 Q42 5 60 5 Q78 5 78 26 Q72 12 60 13 Q48 12 42 26Z" fill="${mt}"/>`);
  if (o.toc === "hoi") t.push(`<path d="M50 11 Q55 8 59 10" stroke="#fff" stroke-width="2" fill="none" opacity=".7"/>`);
  // Mắt, miệng
  t.push(`<circle cx="54" cy="24" r="1.8" fill="#333"/><circle cx="66" cy="24" r="1.8" fill="#333"/>`);
  if (o.rau) t.push(`<path d="M45 27 Q46 44 60 44 Q74 44 75 27 Q70 34 60 34 Q50 34 45 27Z" fill="${mt}"/>`);
  else t.push(`<path d="M55 32 Q60 35 65 32" stroke="#A0522D" stroke-width="1.6" fill="none" stroke-linecap="round"/>`);
  if (o.kinh) t.push(`<g fill="none" stroke="#222" stroke-width="1.6"><circle cx="54" cy="24" r="5"/><circle cx="66" cy="24" r="5"/><line x1="59" y1="24" x2="61" y2="24"/></g>`);
  const s = o.cao;
  // Mặt đất y = 192; người cao 175 đơn vị trước khi co.
  // Khung 4:3 (240 × 180) vì màn làm bài cắt hình phương án theo khung ngang (object-cover, h-24 w-32).
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-60 12 240 180" width="400" height="300" role="img" aria-label="${o.ten}">` +
    `<rect x="-60" y="12" width="240" height="180" fill="#F6F8FC"/><line x1="-60" y1="191" x2="180" y2="191" stroke="#C9D1DE" stroke-width="2"/>` +
    `<g transform="translate(60 192) scale(${s}) translate(-60 -175)">${t.join("")}</g></svg>\n`;
}

const HINH = {
  "kt1-tp-a": { ten: "homme grand, cheveux bruns, barbe, manteau gris, sac à dos noir", cao: 1, toc: "ngan", mauToc: "nau", rau: true, ao: "xam", baLo: true },
  "kt1-tp-b": { ten: "homme grand, chauve, manteau gris", cao: 1, toc: "hoi", ao: "xam" },
  "kt1-tp-c": { ten: "homme petit, cheveux bruns, barbe, manteau noir", cao: 0.74, toc: "ngan", mauToc: "nau", rau: true, ao: "den" },
  "kt1-jr-a": { ten: "fille, cheveux longs blonds, deux tresses, manteau rose, lunettes", cao: 0.78, toc: "bim", mauToc: "vang", kinh: true, ao: "hong" },
  "kt1-jr-b": { ten: "fille, cheveux courts blonds, manteau rose", cao: 0.78, toc: "ngan", mauToc: "vang", ao: "hong" },
  "kt1-jr-c": { ten: "fille, cheveux bruns, deux tresses, lunettes, manteau bleu", cao: 0.78, toc: "bim", mauToc: "nau", kinh: true, ao: "xanh" },
};
for (const [ten, o] of Object.entries(HINH)) fs.writeFileSync(path.join(DICH, `${ten}.svg`), nguoi(o));
console.error(`Đã ghi ${Object.keys(HINH).length} hình vào ${DICH}`);
