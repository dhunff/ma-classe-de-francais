/* Giọng đọc của máy (02/01/2027, chủ dự án: « một số máy nói bằng giọng tiếng Anh »).
 * Máy không có giọng Pháp mà vẫn gọi speak() thì trình duyệt đọc chữ Pháp bằng giọng mặc định (Anh, Việt).
 * Luật: chỉ đọc khi tìm được giọng tiếng Pháp; không có thì im, và bấm loa thì hiện lời nhắc. */
import fs from "node:fs";
import path from "node:path";

let dat = 0, hong = 0;
const ca = (ten, ok) => { if (ok) dat++; else { hong++; console.log("  ✗ " + ten); } };
const boCT = (s) => s.replace(/\/\*[\s\S]*?\*\//g, "").split(/\r?\n/).filter((d) => !/^\s*\/\//.test(d)).join("\n");
const doc = (f) => (fs.existsSync(f) ? boCT(fs.readFileSync(f, "utf8")) : "");
const moiTep = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((x) => (x.isDirectory() ? moiTep(path.join(d, x.name)) : /\.jsx?$/.test(x.name) ? [path.join(d, x.name).replaceAll("\\", "/")] : []));

/* ── Một cửa duy nhất ── */
const la = moiTep("src").filter((f) => f !== "src/shared/giongMay.js" && /SpeechSynthesisUtterance|speechSynthesis\??\.speak|getVoices/.test(doc(f)));
ca(`chỉ shared/giongMay.js được gọi giọng máy${la.length ? " (còn: " + la.join(", ") + ")" : ""}`, la.length === 0);
ca("lời nhắc thiếu giọng gắn ở ứng dụng thật và trang xem thử", ["src/App.jsx", "src/preview.jsx"].every((f) => /<NhacGiongPhap \/>/.test(doc(f))));
ca("mọi lượt đọc qua chuoiDoc", /docMay\(chuoiDoc\(cau\)/.test(doc("src/shared/docCau.jsx")) && !/docMay\((?!chuoiDoc\()/.test(doc("src/shared/docCau.jsx")));
/* Người bấm loa mà không nghe thấy gì thì phải được báo: onClick gọi docCau phải kèm { bam: true }. */
const cam = moiTep("src").filter((f) => /onClick=\{[^\n]*\bdocCau\((?![^\n]*bam: true)/.test(doc(f)));
ca(`bấm loa luôn kèm bam${cam.length ? " (thiếu: " + cam.join(", ") + ")" : ""}`, cam.length === 0);

/* ── Hành vi, với trình duyệt giả ── */
if (fs.existsSync("src/shared/giongMay.js")) {
  const may = (ds) => {
    const nghe = new Set(), noi = [];
    const s = {
      ds, noi, cancel() {}, getVoices: () => s.ds,
      addEventListener: (_, f) => nghe.add(f), removeEventListener: (_, f) => nghe.delete(f),
      speak(u) { noi.push(u); setTimeout(() => u.onend?.(), 0); }, nap(d) { s.ds = d; [...nghe].forEach((f) => f()); },
    };
    globalThis.window = { speechSynthesis: s, SpeechSynthesisUtterance: class { constructor(t) { this.text = t; } } };
    return s;
  };
  const G = (lang, name = lang) => ({ lang, name });
  const { docMay, nghePhanAnh, coGiongPhap, dungMay } = await import("../src/shared/giongMay.js");
  let nhac = 0;
  nghePhanAnh(() => { nhac++; });

  let s = may([G("en-US"), G("vi-VN")]);
  ca("máy chỉ có giọng Anh, Việt: không đọc", (await docMay("Bonjour")) === false && s.noi.length === 0);
  ca("tự đọc thì không hiện lời nhắc", nhac === 0);
  await docMay("Bonjour", { bam: true });
  ca("bấm loa thì hiện lời nhắc, vẫn không đọc", nhac === 1 && s.noi.length === 0);

  s = may([G("en-US"), G("fr-CA"), G("fr_FR")]);
  ca("có giọng Pháp: đọc, gán đúng giọng, ưu tiên fr-FR, hiểu cả fr_FR", (await docMay("Bonjour")) === true && s.noi[0].voice?.lang === "fr_FR" && coGiongPhap());
  await docMay("Bonjour", { ma: "fr-CA" });
  ca("chọn giọng Canada", s.noi[1].voice?.lang === "fr-CA" && s.noi[1].lang === "fr-CA");
  s = may([G("en-US"), G("fr-CA")]);
  ca("chỉ có giọng Canada thì vẫn là tiếng Pháp", (await docMay("Bonjour")) === true && s.noi[0].voice?.lang === "fr-CA");
  s = may([G("fy-NL"), G("en-US"), G("frr-DE")]);
  ca("tiếng khác bắt đầu bằng « fr » không phải tiếng Pháp", (await docMay("Bonjour")) === false);

  s = may([]);
  let p = docMay("Bonjour"); s.nap([G("en-US"), G("fr-FR")]);
  ca("danh sách giọng nạp chậm: chờ rồi đọc", (await p) === true && s.noi[0].voice?.lang === "fr-FR");
  s = may([]);
  p = docMay("Bonjour"); dungMay(); s.nap([G("fr-FR")]); await p;
  ca("đã dừng trong lúc chờ giọng thì không đọc nữa", s.noi.length === 0);
  s = may([]);
  p = docMay("un"); const q = docMay("deux"); s.nap([G("fr-FR")]); await Promise.all([p, q]);
  ca("bấm câu khác trong lúc chờ: chỉ đọc câu sau", s.noi.length === 1 && s.noi[0].text === "deux");
  s = may([]);
  ca("không bao giờ có giọng: thôi chờ, không đọc", (await docMay("Bonjour")) === false && s.noi.length === 0);
  globalThis.window = {};
  ca("trình duyệt không có giọng máy: không vỡ", (await docMay("Bonjour")) === false);
  delete globalThis.window;
} else ca("có shared/giongMay.js", false);

/* ── Bài buộc phải nghe ── */
const { lapLuot, lapHoiLai, khoa } = await import("../src/shared/baiNho/chonDang.js");
const nhom = ["le pain", "le lait", "la pomme", "le riz", "la viande"].map((phap, i) => ({ phap, am: phap, nghia: "nghĩa " + i }));
const ds = (coNghe) => [...Array(60)].map((_, lan) => lapLuot(nhom, { lan, coNghe }).map((h) => h.dang));
ca("bài nhỏ: không nghe được thì bỏ « Nghe và chọn », vẫn đủ 4 hoạt động", ds(false).every((d) => !d.includes("nghe") && d.length >= 4 && new Set(d).size === d.length));
ca("bài nhỏ: nghe được thì vẫn có « Nghe và chọn »", ds(true).every((d) => d.includes("nghe")));
const sai = new Map(nhom.map((t) => [khoa(t), { t, dang: new Set(["ghep", "go"]) }]));
ca("hỏi lại cũng không dùng dạng nghe", [...Array(60)].every(() => lapHoiLai(sai, { coNghe: false }).every((h) => h.dang !== "nghe")));

console.log(`\n${dat} đạt, ${hong} hỏng`);
process.exit(hong ? 1 : 0);
