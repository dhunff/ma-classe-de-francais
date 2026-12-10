/* So GẦN ĐÚNG theo âm cho phần « Nói theo » ở Học từ (10/12, chủ dự án: « học sinh nói l'œuf mà không
 * nhận ra từ; chỉ cần nói giống từ tầm 70 % là cho đúng »).
 *
 * Bộ nhận giọng của trình duyệt hay trả một từ khác nghe gần giống (« l'œuf » → « le neuf », « œufs »,
 * « l'eau »), mà soCau so NGUYÊN TỪ nên những lần đó ra 0. Ở đây đổi cả hai bên thành một chuỗi âm thô
 * (bỏ dấu, gộp các cách viết cùng âm, bỏ đuôi câm, bỏ khoảng trắng) rồi đo độ giống bằng khoảng cách
 * Levenshtein: 1 - khoảng cách / (độ dài chuỗi dài hơn + 1). So với từng cụm từ liền nhau trong câu nghe được,
 * để « un œuf », « c'est un œuf » không bị trừ vì nói thêm. Hàm thuần, không import gì. */

const MEM = [[/œ/g, "oe"], [/æ/g, "ae"], [/c(?=[eiy])/g, "s"], [/g(?=[eiy])/g, "j"]];
const QUY_TAC = [
  [/(eau|aux?|au)/g, "o"], [/(oeu|eu|oe)/g, "E"],
  [/(ain|ein|in|im|un|um|yn)(?![aeiouy])/g, "1"], [/(an|am|en|em)(?![aeiouy])/g, "2"], [/(on|om)(?![aeiouy])/g, "3"],
  [/ou/g, "u"], [/oi/g, "wa"], [/(ai|ei|ez|er$|et$)/g, "e"],
  [/qu/g, "k"], [/(ç|ss)/g, "s"], [/(ch|sh)/g, "S"], [/ph/g, "f"], [/gn/g, "N"],
  [/(ck|cc|c|q)/g, "k"], [/th/g, "t"], [/y/g, "i"], [/h/g, ""],
  [/([a-zA-Z0-9])\1+/g, "$1"],
];

/* Một từ → chuỗi âm thô. */
const amTu = (w) => {
  let k = String(w).toLowerCase().replace(/[’'`´]/g, "").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-zœæ]/g, "");
  for (const [a, b] of MEM) k = k.replace(a, b);
  for (let i = 0; i < 2 && k.length > 2; i++) k = k.replace(/(ent|es|e|s|x|t|d|p)$/, "");
  for (const [a, b] of QUY_TAC) k = k.replace(a, b);
  return k;
};

const tachTu = (s) => String(s ?? "").toLowerCase().replace(/[’`´]/g, "'").replace(/'/g, "' ")
  .replace(/[.,!?;:«»"()…–—\-]/g, " ").split(/\s+/).filter(Boolean);

export const amCum = (s) => tachTu(s).map(amTu).join("");

const levenshtein = (a, b) => {
  const m = a.length, n = b.length;
  if (!m) return n; if (!n) return m;
  let truoc = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    const nay = [i];
    for (let j = 1; j <= n; j++) nay[j] = Math.min(truoc[j] + 1, nay[j - 1] + 1, truoc[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    truoc = nay;
  }
  return truoc[n];
};

/* Mẫu số cộng 1 để từ ngắn không quá khắt khe: « œuf » chỉ còn hai âm, lệch một âm (« neuf ») vẫn ra 0,75. */
const giongChuoi = (a, b) => (a && b ? Math.max(0, 1 - levenshtein(a, b) / (Math.max(a.length, b.length) + 1)) : 0);

/* Độ giống (0..1) giữa từ mẫu và câu nghe được: lấy cụm từ liền nhau giống nhất trong câu nghe. */
export function giongAm(mau, nghe) {
  const k = amCum(mau);
  if (!k) return 0;
  const ds = tachTu(nghe).map(amTu);
  let tot = 0;
  for (let i = 0; i < ds.length; i++) {
    let cum = "";
    for (let j = i; j < ds.length && j < i + 4; j++) {
      cum += ds[j];
      tot = Math.max(tot, giongChuoi(k, cum));
    }
  }
  return Math.round(tot * 1000) / 1000;
}
