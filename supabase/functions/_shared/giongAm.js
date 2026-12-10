/* So GẦN ĐÚNG theo âm cho phần « Nói theo » ở Học từ (10/12, chủ dự án: « học sinh nói l'œuf mà không
 * nhận ra từ; chỉ cần nói giống từ tầm 70 % là cho đúng »).
 *
 * Bộ nhận giọng của trình duyệt hay trả một từ khác nghe gần giống (« l'œuf » → « le neuf », « œufs »,
 * « l'eau »), mà soCau so NGUYÊN TỪ nên những lần đó ra 0. Ở đây đổi cả hai bên thành một chuỗi âm thô
 * (bỏ dấu, gộp các cách viết cùng âm, bỏ đuôi câm, bỏ khoảng trắng) rồi đo độ giống bằng khoảng cách
 * Levenshtein: 1 - khoảng cách / (độ dài chuỗi dài hơn + 1). So với từng cụm từ liền nhau trong câu nghe được,
 * để « un œuf », « c'est un œuf » không bị trừ vì nói thêm. Hàm thuần, không import gì. */

const MEM = [[/œ/g, "oe"], [/æ/g, "ae"], [/c(?=[eiyY])/g, "s"], [/g(?=[eiyY])/g, "j"]];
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
  /* « é è ê ë » đọc thành tiếng nên KHÔNG được bỏ như đuôi câm (10/12: « grès » từng rút thành « gr »). Giữ chúng
     dạng « Y » qua bước bỏ đuôi và các quy tắc (« Zoé » không thành âm « eu »), cuối cùng mới đổi về « e ». */
  let k = String(w).toLowerCase().replace(/[’'`´]/g, "").normalize("NFC").replace(/[éèêë]/g, "Y")
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-zœæY]/g, "");
  for (const [a, b] of MEM) k = k.replace(a, b);
  for (let i = 0; i < 2 && k.length > 2; i++) k = k.replace(/(ent|es|e|s|x|t|d|p)$/, "");
  for (const [a, b] of QUY_TAC) k = k.replace(a, b);
  return k.replace(/Y/g, "e").replace(/e+/g, "e");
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

/* Độ giống (0..1) của chuỗi k với ĐOẠN CON giống nhất của chuỗi s (thuật toán Sellers: đầu và cuối trong s tự do). */
const giongDoanCon = (k, s) => {
  if (!k || !s) return 0;
  let truoc = new Array(s.length + 1).fill(0);
  for (let i = 1; i <= k.length; i++) {
    const nay = [i];
    for (let j = 1; j <= s.length; j++) nay[j] = Math.min(truoc[j] + 1, nay[j - 1] + 1, truoc[j - 1] + (k[i - 1] === s[j - 1] ? 0 : 1));
    truoc = nay;
  }
  return Math.max(0, 1 - Math.min(...truoc) / (k.length + 1));
};

/* Độ giống (0..1) giữa từ mẫu và câu nghe được: lấy cụm từ liền nhau giống nhất trong câu nghe. */
export function giongAm(mau, nghe) {
  const k = amCum(mau);
  if (!k) return 0;
  const ds = tachTu(nghe).map(amTu);
  /* Cửa sổ dài bằng cụm mẫu + 3 từ, để cụm dài của Giáo trình (« je m'appelle Paul ») cũng so được cả cụm. */
  const dai = tachTu(mau).length + 3;
  let tot = 0;
  for (let i = 0; i < ds.length; i++) {
    let cum = "";
    for (let j = i; j < ds.length && j < i + dai; j++) {
      cum += ds[j];
      tot = Math.max(tot, giongChuoi(k, cum));
    }
  }
  return Math.round(tot * 1000) / 1000;
}

/* Câu ví dụ (10/12, chủ dự án: « nới luôn phần nói câu ví dụ như vậy », rồi « đọc từ không theo thứ tự nhưng
   đúng thì vẫn bôi xanh »): mỗi từ của câu mẫu tìm một từ CHƯA DÙNG trong câu nghe được, ở BẤT KỲ vị trí nào,
   khớp khi chuỗi âm giống từ 70 % (« neuf » khớp « œuf »); ưu tiên từ giống nhất, rồi từ gần vị trí dự kiến.
   Từ nói THÊM không bị trừ (chỉ liệt kê ở `thua`). Dùng chung cho Học từ (trình duyệt) và Edge Function
   cham-phat-am (Nghe & Nói). → { tu: [{ goc, viet, khop: "dung" | "thieu" }], dung, tong, diem, thua } */
export const NGUONG_TU_GAN = 0.7;
export function soCauGan(mau, nghe) {
  const a = tachTu(mau), b = tachTu(nghe);
  const aa = a.map(amTu), bb = b.map(amTu);
  const n = a.length, m = b.length;
  /* Ghép tham lam trên MỌI cặp (từ mẫu, từ nghe), cặp tốt nhất trước: trùng nguyên chữ > trùng chuỗi âm > giống
     theo âm; hoà thì cặp gần vị trí dự kiến hơn. Nhờ vậy « les » không bị « l' » đứng trước giành mất. */
  const chu = (w) => w.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/['’]/g, "");
  const cap = [];
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) {
    const g = chu(a[i]) === chu(b[j]) ? 3 : aa[i] === bb[j] ? 2 : giongChuoi(aa[i], bb[j]);
    if (g < NGUONG_TU_GAN) continue;
    cap.push({ i, j, g, lech: Math.abs(j - (m > 1 && n > 1 ? (i * (m - 1)) / (n - 1) : 0)) });
  }
  cap.sort((x, y) => y.g - x.g || x.lech - y.lech);
  const ghep = new Array(n).fill(-1), daDung = new Array(m).fill(false);
  for (const c of cap) if (ghep[c.i] < 0 && !daDung[c.j]) { ghep[c.i] = c.j; daDung[c.j] = true; }
  const tu = a.map((goc, i) => (ghep[i] < 0 ? { goc, viet: "", khop: "thieu" } : { goc, viet: b[ghep[i]], khop: "dung" }));
  /* Lượt hai, KHÔNG theo ranh giới từ (10/12, chủ dự án: « l'abus d'engrais azoté mãi không nhận d'engrais azoté »):
     bộ nhận giọng hay cắt, gộp từ khác đi (« d'engrais » → « de grès », « dans grès »; « l'abus d'engrais » →
     « labus dengrais »), nên so từng từ ra 0. Ở đây mỗi từ mẫu (gộp với « l' », « d' »… đứng trước) được tìm như
     một ĐOẠN CON bất kỳ trong cả chuỗi âm câu nghe được (Levenshtein đầu cuối tự do), giống từ 70 % là khớp. Chỉ áp
     cho chuỗi âm từ 4 ký tự: chuỗi ngắn hơn thì đoạn con nào gần giống cũng khớp, quá dễ dãi. */
  const chuoiNghe = bb.join("");
  for (let i = 0; i < n; i++) {
    if (/'$/.test(a[i])) continue;
    let dau = i;
    while (dau > 0 && /'$/.test(a[dau - 1])) dau--;
    const k = aa.slice(dau, i + 1).join("");
    if (k.length < 4 || tu.slice(dau, i + 1).every((t) => t.khop === "dung")) continue;
    if (giongDoanCon(k, chuoiNghe) >= NGUONG_TU_GAN) for (let x = dau; x <= i; x++) if (tu[x].khop !== "dung") tu[x] = { goc: a[x], viet: "", khop: "dung" };
  }
  const thua = b.filter((_, j) => !daDung[j]);
  const dung = tu.filter((t) => t.khop === "dung").length;
  return { tu, dung, tong: n, diem: n ? Math.round((dung / n) * 1000) / 1000 : 0, thua };
}

/* Giữ xanh từ đã từng xanh trong một lượt nói (noiTuVung.jsx › LuotNoi). k = kết quả chấm có `tu`, nho = Set. */
const khoaTu = (goc) => String(goc).toLowerCase().replace(/œ/g, "oe").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]/g, "");
export function giuXanh(k, nho) {
  if (!k?.tu?.length) return k;
  const dem = new Map();
  const tu = k.tu.map((t) => {
    const g = khoaTu(t.goc), lan = (dem.get(g) || 0) + 1;
    dem.set(g, lan);
    const khoa = `${g}#${lan}`;
    if (t.khop !== "thieu") { nho.add(khoa); return t; }
    return nho.has(khoa) ? { ...t, khop: "dung" } : t;
  });
  const dung = tu.filter((t) => t.khop !== "thieu").length;
  return { ...k, tu, dung, diem: Math.max(k.diem, Math.round((dung / tu.length) * 1000) / 1000) };
}

