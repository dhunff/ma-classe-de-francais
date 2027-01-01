/* Chữ tiếng Pháp trên bìa thẻ bài học Giáo trình (01/01/2027, chủ dự án: « bố cục nào đẹp hơn »). Suy từ chính bài,
   không soạn tay từng bài: từ vựng lấy từ đầu tiên của bảng đầu tiên, ngữ pháp lấy phần tiếng Pháp trong ngoặc ở
   tên bài, còn lại theo kỹ năng. Bài có bảng khác khuôn thì ghi ở RIENG. Hàm thuần, check:giaotrinh canh. */
const RIENG = {
  "a1-cd1-tv-lich-su": "tu ou vous ?", "a1-cd1-tv-chu-cai": "A, B, C…", "a1-cd1-tv-so": "un, deux, trois",
  "a1-cd1-tv-phieu": "nom, prénom", "a1-cd1-tv-truong-lop": "l'école", "a1-cd2-tv-ngoai-hinh": "grand, petit",
};
const THEO_KY_NANG = [
  [/giao-tiep/, "On parle !"], [/ngu-am/, "Écoutez, répétez"], [/doc-hieu|de-doc/, "Lire"], [/de-noi/, "Parler"],
  [/de-viet/, "Écrire"], [/de-nghe/, "Écouter"], [/lap-luan/, "À mon avis…"], [/on-lai/, "On révise !"],
  [/tu-danh-gia/, "Je fais le point"], [/tong-ket/, "Bilan"], [/kiem-tra/, "Évaluation"],
];
/* Bỏ chú thích « (f.) », vế sau « / », « → », « : »; giữ nguyên dấu. */
const gon = (s) => String(s || "").replace(/<[^>]+>/g, "").replace(/\([^)]*\)/g, "").split(/\s\/\s|→|:|•|;|\s=\s/)[0].replace(/\s+\+\s.*$/, "").replace(/\s+/g, " ").trim();
/* Chữ cái chỉ tiếng Việt mới có. */
export const coChuViet = (s) => /[áãăđìíòóõơúưýạảãấầẩẫậắằẳẵặẹẻẽếềểễệỉĩịọỏốồổỗộớờởỡợụủũứừửữựỳỵỷỹ]/i.test(s);

/* Tên bài ngữ pháp « Mạo từ (Les articles) » → ["Mạo từ", "Les articles"]; bài khác giữ nguyên tên. */
export function tachTen(bai) {
  const m = /-np-/.test(bai.ma) && /^(.*\S)\s*\(([^()]+)\)$/.exec(bai.ten);
  return m ? [m[1], m[2]] : [bai.ten, null];
}
/* Đuôi « -er » không được xuống dòng giữa gạch nối và chữ: chèn ký tự dính (U+2060). */
export const chuBia = (bai) => layChu(bai).replace(/(^|\s)-(?=\S)/g, "$1-\u2060");
function layChu(bai) {
  if (RIENG[bai.ma]) return RIENG[bai.ma];
  const phap = tachTen(bai)[1];
  if (phap) return phap;
  if (/-tv-/.test(bai.ma)) {
    for (const k of bai.khoi || []) for (const h of k.loai === "bang" ? k.hang || [] : []) for (const o of h) {
      const c = gon(o);
      if (c.length > 1 && c.length <= 32 && !coChuViet(c) && !/^\d/.test(c)) return c;
    }
    return "Les mots";
  }
  return THEO_KY_NANG.find(([r]) => r.test(bai.ma))?.[1] || "En route !";
}
/* Ô lưới sáu cột trên máy tính: hàng cuối luôn đầy, không hở ô trống (4 bài thành 2 + 2, 5 bài thành 3 + 2). */
export function coO(n, i) {
  if (n === 1) return 6;
  const du = n % 3, cuoi = du === 1 ? 4 : du === 2 ? 2 : 0;
  return i >= n - cuoi ? 3 : 2;
}
