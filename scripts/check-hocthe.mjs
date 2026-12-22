/* Kiểm phần thuần của màn học Flashcard (shared/hocThe.js, mauBo.js). Chạy: npm run check:hocthe */
import { soGo, nhanGo, goDuoc, khoetViDu, soanLuot, soanCau, hopCheDo, coDungTu, trangThaiThe, CO_LUOT } from "../src/shared/hocThe.js";
import { MAU_BO, MUC_BO, mauCuaBo, tenNgan, hinhBo } from "../src/shared/mauBo.js";
import { readFileSync } from "node:fs";

let dat = 0, hong = 0;
const t = (ten, co, muon = true) => { if (JSON.stringify(co) === JSON.stringify(muon)) dat++; else { hong++; console.log(`✗ ${ten}: ra ${JSON.stringify(co)}, cần ${JSON.stringify(muon)}`); } };
const the = (matTruoc, matSau, viDu = "") => ({ id: matTruoc, matTruoc, matSau, viDu });

t("gõ đúng", soGo("l'œuf", "l'œuf"), "dung");
t("nháy cong, oe, hoa thường", soGo("L’Oeuf ", "l'œuf"), "dung");
t("thiếu mạo từ vẫn nhận", soGo("gare", "la gare"), "thieu_mao");
t("sai giống được nhắc", soGo("le gare", "la gare"), "thieu_mao");
t("sai dấu không nhận", [soGo("la foret", "la forêt"), nhanGo("dau")], ["dau", false]);
t("ou khác où", nhanGo(soGo("ou", "où")), false);
t("bỏ trống là sai", soGo("  ", "la gare"), "sai");
t("khung câu, hai cách viết không gõ", [goDuoc(the("Il faudrait que…", "")), goDuoc(the("bah / ben", "")), goDuoc(the("muni(e) de", "")), goDuoc(the("la gare", ""))], [false, false, false, true]);

t("khoét đúng nguyên văn", khoetViDu(the("faute de", "", "Faute de moyens, le projet a été abandonné.")), { truoc: "", tu: "Faute de", sau: " moyens, le projet a été abandonné." });
t("khoét khi câu dùng mạo từ khác", khoetViDu(the("un quai", "", "Le train part du quai numéro trois."))?.tu, "quai");
t("không khớp giữa từ", khoetViDu(the("an", "", "Il habite dans une maison.")), null);
t("động từ đã chia thì bỏ", khoetViDu(the("faire état de", "", "Le rapport fait état de retards.")), null);
t("câu chỉ có đúng từ thì bỏ", khoetViDu(the("Mobilisons-nous !", "", "Mobilisons-nous !")), null);
t("ghép lại ra nguyên câu", (() => { const v = "Votre attention, s'il vous plaît : le magasin ferme.", k = khoetViDu(the("s'il vous plaît", "", v)); return k.truoc + k.tu + k.sau === v; })());

const BO = [["la gare", "nhà ga", "Je vais à la gare."], ["le quai", "sân ga", "Le train part du quai."], ["le billet", "tấm vé", "J'achète un billet."], ["voyager", "đi du lịch", ""], ["partir", "khởi hành", "Je veux partir demain matin."],
  ["en retard", "trễ", "Le train est en retard."], ["la voie", "đường ray", ""], ["le guichet", "quầy vé", ""], ["composter", "dập vé", ""], ["la valise", "va li", ""], ["l'arrivée", "sự đến", ""], ["Il est interdit de…", "cấm", ""]].map((x) => the(...x));
let xau = 0, trung = 0, lech = 0;
for (let i = 0; i < 300; i++) for (const c of soanLuot("quiz", BO, BO, { chieu: i % 2 ? "fr" : "vi" })) {
  if (c.pa[c.dung] !== (c.chieu === "fr" ? c.the.matSau : c.the.matTruoc)) xau++;
  if (new Set(c.pa).size !== c.pa.length || c.pa.length !== 4) trung++;
}
t("trắc nghiệm: chỉ số đáp án đúng", xau, 0);
t("trắc nghiệm: 4 phương án khác nhau", trung, 0);
for (let i = 0; i < 100; i++) { const c = soanCau("quiz", BO[0], BO, { chieu: "vi" }); if (c.pa.some((p) => !/^(la |le |l')/.test(p))) lech++; }
t("nhiễu cùng dạng với đáp án khi đủ", lech, 0);
t("một lượt không quá " + CO_LUOT, soanLuot("quiz", BO, BO).length, CO_LUOT);
t("trùng nghĩa không thành hai phương án", soanCau("quiz", the("a", "x"), [the("a", "x"), the("b", "X.")]), null);
t("điền câu chỉ lấy thẻ khoét được", hopCheDo("dien", BO).map((x) => x.id), ["la gare", "le quai", "le billet", "partir", "en retard"]);
t("điền câu: « au ___ » thì phương án bỏ mạo từ", soanCau("dien", the("le guichet", "quầy vé", "Demandez au guichet, s'il vous plaît."), BO).pa.filter((p) => /^(la |le |l')/.test(p)), []);
t("điền câu: câu có mạo từ thì giữ", (() => { const c = soanCau("dien", BO[0], BO); return c.pa[c.dung]; })(), "la gare");
t("tổng hợp có từ ba kiểu câu", new Set(soanLuot("tong", BO, BO).map((c) => c.kieu)).size >= 3);

t("đặt câu: dùng đúng từ", coDungTu("Je suis à la gare.", the("la gare", "")), true);
t("đặt câu: động từ đã chia", coDungTu("Nous voyageons souvent.", the("voyager", "")), "co_le");
t("đặt câu: không có từ", coDungTu("Il fait beau.", the("la gare", "")), false);

t("trạng thái nhớ", [{ reps: 0 }, { reps: 0, lapses: 1 }, { reps: 3, lapses: 2 }, { reps: 4, interval_days: 21 }, { reps: 2, interval_days: 6 }].map(trangThaiThe), ["moi", "hoc", "quen", "thuoc", "hoc"]);

const sang = (h) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const tp = (a, b) => { const [x, y] = [sang(a), sang(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
for (const [k, m] of Object.entries(MAU_BO)) { t(`màu ${k}: chữ mực trên nền ≥ 7`, tp(MUC_BO, m.nen) >= 7); t(`màu ${k}: chữ trắng trên màu đậm ≥ 4,5`, tp("#FFFFFF", m.dam) >= 4.5); }
t("tám bộ liền nhau tám màu", new Set(Array.from({ length: 8 }, (_, i) => mauCuaBo(i))).size, 8);
t("tên ngắn", tenNgan("Từ vựng Lộ trình: Giáo dục"), "Giáo dục");
/* Hình phải là id đã có trong bảng Icons8 của Học từ vựng, không tự đặt. */
const bang = readFileSync(new URL("../src/screens/student/hinhTuVung.jsx", import.meta.url), "utf8");
t("hình bộ lấy từ bảng Icons8", ["moi-truong", "lt-nang-luong", "lt-suc-khoe", "lt-giao-duc", "lt-nghien", "truyen-thong", "lt-cong-dong", "lt-tieu-dung", "lt-du-lich", "lt-nhap-cu", "lt-viec-lam", "lt-mang-xa-hoi", "lt-cong-nghe-so", "lt-do-thi", "lt-gia-dinh", "lt-binh-dang-gioi", "tu-noi", "y-kien", "di-lai-so", "thu-tu", "ke-chuyen", null]
  .filter((c) => !bang.includes(`"${hinhBo({ chuDe: c, kyNang: "CE" })}"`)), []);
/* Chỉ lật thẻ được ghi lịch ôn: file các chế độ luyện không được chạm đường ghi. */
const cd = readFileSync(new URL("../src/screens/student/CheDoHoc.jsx", import.meta.url), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
t("chế độ luyện không ghi lịch ôn", /chamThe|onTheSoTu|cham_muc_on|supabase/.test(cd), false);

console.log(`${dat} đạt, ${hong} hỏng`);
process.exit(hong ? 1 : 0);
