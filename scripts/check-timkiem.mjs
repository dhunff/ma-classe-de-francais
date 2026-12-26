/* Ô tìm kiếm ở thanh trên (23/12): khớp ở chỗ nhìn thấy được, xếp hạng, không dấu, đường dẫn có thật. */
import { readFileSync } from "node:fs";
import { timTrong, manhKhop, lechMot } from "../src/shared/timKiemLuat.js";
import { TAT_CA } from "../src/content/nguPhap/index.js";
import { CHU_DE_TU_VUNG } from "../src/content/tuVung/index.js";

let dat = 0, hong = 0;
const t = (ten, co, muon) => {
  const ok = JSON.stringify(co) === JSON.stringify(muon);
  if (ok) dat++; else { hong++; console.log(`FAIL ${ten}\n  có   ${JSON.stringify(co)}\n  muốn ${JSON.stringify(muon)}`); }
};
const ds = [
  { ten: "Ma chambre", cap: "A1", tenPhu: "Đọc · Remplir une fiche" },   // « re » chỉ nằm giữa từ và ở dòng chữ nhỏ
  { ten: "À la boulangerie", cap: "A1", tenPhu: "Đọc · Đọc quảng cáo", tuKhoa: ["Lecture"] },
  { ten: "À qui parle-t-il ?", cap: "B2", tenPhu: "Nghe", tuKhoa: ["Écoute"] },
  { ten: "Refuser une invitation", cap: "A2", tenPhu: "Viết" },
  { ten: "Le bus en retard", cap: "B1", tenPhu: "Nghe", tuKhoa: ["Écoute"] },
  { ten: "Activité 10", cap: "B1", tenPhu: "Đọc" }, { ten: "Activité 2", cap: "B1", tenPhu: "Đọc" },
  { ten: "Quá khứ kép", tenPhu: "Le passé composé", cap: "A2" },
  { ten: "Thức ăn", tenPhu: "La nourriture", cap: "A1", noiDung: [{ fr: "le croissant", vi: "bánh sừng bò" }, { fr: "l'œuf", vi: "quả trứng" }] },
];
const ten = (q) => timTrong(ds, q).map((r) => r.x.ten);

t("« re » chỉ ra từ bắt đầu bằng re", ten("re"), ["Refuser une invitation", "Le bus en retard"]);
t("một ký tự thì chưa tìm", ten("r"), []);
t("gõ không dấu", ten("qua khu kep"), ["Quá khứ kép"]);
t("gõ có dấu", ten("passé composé"), ["Quá khứ kép"]);
t("kỹ năng kèm trình độ", ten("nghe b1"), ["Le bus en retard"]);
t("tên tiếng Pháp của kỹ năng", ten("écoute b2"), ["À qui parle-t-il ?"]);
t("số xếp theo giá trị", ten("activité"), ["Activité 2", "Activité 10"]);
t("từ trong chủ đề từ vựng", timTrong(ds, "croissant").map((r) => [r.x.ten, r.trung.fr]), [["Thức ăn", "le croissant"]]);
t("nghĩa tiếng Việt của từ vựng", ten("quả trứng"), ["Thức ăn"]);
t("oe tìm được œ", ten("oeuf"), ["Thức ăn"]);
t("gõ lệch một ký tự vẫn ra", ten("boulangrie"), ["À la boulangerie"]);
t("cả cụm ở dòng chữ nhỏ thắng nửa cụm ở tên", timTrong([{ ten: "Kết quả thi", tuKhoa: ["thi thử"] }, { ten: "DELF-DALF", tenPhu: "Thi thử" }], "thi thu").map((r) => r.x.ten), ["DELF-DALF", "Kết quả thi"]);
t("không khớp thì rỗng", ten("zzzz"), []);
t("lechMot: đảo hai chữ", [lechMot("retard", "retrad"), lechMot("retard", "rterad")], [true, false]);
t("tô đúng chỗ khớp, giữ dấu", manhKhop("À la boulangerie", "a bou").filter((m) => m.dam).map((m) => m.chu), ["À", "bou"]);
t("tô qua chữ œ", manhKhop("l'œuf dur", "oeuf").filter((m) => m.dam).map((m) => m.chu), ["œuf"]);

/* Dữ liệu thật: mọi bài ngữ pháp, chủ đề từ vựng phải tìm được bằng đúng tên của nó, trong ba kết quả đầu. */
const that = [...TAT_CA.map((b) => ({ ten: b.ten, tenPhu: b.tenFr, cap: b.cap, tuKhoa: b.tuKhoa })), ...CHU_DE_TU_VUNG.map((c) => ({ ten: c.ten, tenPhu: c.tenFr, cap: c.cap, noiDung: c.tu }))];
t("gõ đúng tên thì ra", that.filter((x) => !timTrong(that, x.ten).slice(0, 3).some((r) => r.x.ten === x.ten)).map((x) => x.ten), []);

/* Mọi đường dẫn mà ô tìm kiếm mở phải có trong App.jsx (bản cũ dẫn giáo viên tới một đường đã gỡ). */
const app = readFileSync("src/App.jsx", "utf8"), nav = readFileSync("src/layout/navItems.js", "utf8");
const co = new Set([...app.matchAll(/path="([^"]+)"/g), ...nav.matchAll(/to:\s*"([^"]+)"/g)].map((m) => m[1]));
const nguon = readFileSync("src/shared/timKiem.js", "utf8") + readFileSync("src/layout/SearchBox.jsx", "utf8");
const den = [...new Set([...nguon.matchAll(/"(\/(?:etudiant|professeur|admin)\/[^"?]+)/g)].map((m) => m[1]))];
t("đường dẫn đều có thật", den.filter((d) => !co.has(d)), []);
t("có đọc được đường dẫn", den.length > 10, true);
t("đường bài học có tham số", ["/etudiant/ngu-phap/:ma", "/admin/ngu-phap/:ma", "/etudiant/tu-vung/:ma", "/etudiant/tro-choi/:ma"].filter((d) => !co.has(d)), []);
t("không tải đề bài về để tìm", /select\([^)]*(consigne|reading_text|\*)/.test(nguon), false);

console.log(`\n${dat} đạt, ${hong} hỏng`);
process.exit(hong ? 1 : 0);
