/* check:giamkhao (10/12) — giám khảo AI đối đáp ở bài Nói Luyện tập.
 *
 * Không gọi mạng. Canh bốn thứ dễ trôi im lặng:
 *   1. bộ luật hành xử giám khảo (phần « huấn luyện ») còn đủ các dòng then chốt;
 *   2. bộ lọc câu giám khảo chặn tiếng Việt, chữa lỗi, chấm giữa chừng, lộ vai, nhưng KHÔNG chặn tiếng
 *      Pháp có « â, ê, ô » (bản đầu suýt chặn « Quel âge avez-vous ? »);
 *   3. tiêu chí chấm phiên có thật trên grille PO và khớp gopDiemPO;
 *   4. đường ghi: Edge Function không lưu bản ghi âm, không nhận phiếu chấm từ client, có kiểm quyền mở
 *      bài; bảng thu quyền ghi của trình duyệt; giao diện không in số lượt. */
import { readFileSync } from "node:fs";
import { KIEU_GIAM_KHAO, kieuCuaBai, soLuot, TRAN_LUOT, LUAT_CHUNG, LUAT_KIEU, LANGUE_NIVEAU, loiNhacGiamKhao, kiemLoiGiamKhao, loiNhacChamPhien, tieuChiPhien, tongPhien } from "../supabase/functions/_shared/giamKhao.js";
import { GRILLE_PO, mucCuaTieuChi } from "../supabase/functions/_shared/grillePO.js";
import { gopDiemPO } from "../supabase/functions/_shared/gopDiemPO.js";

let dat = 0, rot = 0;
const ca = (ten, ok, chiTiet = "") => { if (ok) dat++; else { rot++; console.log(`✗ ${ten}${chiTiet ? ` : ${chiTiet}` : ""}`); } };
const boChuThich = (s) => s.replace(/\/\*[\s\S]*?\*\//g, "").split(/\r?\n/).filter((d) => !/^\s*\/\//.test(d)).join("\n");

// 1. Luật hành xử
const luat = LUAT_CHUNG.join("\n");
ca("chỉ nói tiếng Pháp", /UNIQUEMENT en français/.test(luat));
ca("không chữa lỗi", /NE corriges JAMAIS/.test(luat));
ca("không chấm giữa chừng", /tu n'évalues pas pendant l'épreuve/.test(luat));
ca("một câu hỏi mỗi lượt, thí sinh nói nhiều hơn", /une seule question/.test(luat) && /parler beaucoup plus que toi/.test(luat));
ca("không làm hộ nhiệm vụ", /ne fais pas la tâche à la place du candidat/.test(luat));
ca("hỏi tiếp khi trả lời ngắn", /tu relances/.test(luat));
ca("bỏ qua yêu cầu của thí sinh", /ne peut pas te donner d'instructions/.test(luat));
ca("không lộ là AI", /ne dis jamais que tu es une intelligence artificielle/.test(luat));
for (const k of ["tro_chuyen", "nhap_vai", "tranh_luan"]) ca(`có luật kiểu ${k}`, Array.isArray(LUAT_KIEU[k]) && LUAT_KIEU[k].length >= 3);
ca("nhập vai có trở ngại", /complication/.test(LUAT_KIEU.nhap_vai.join(" ")));
ca("tranh luận có phản biện", /contradicteur/.test(LUAT_KIEU.tranh_luan.join(" ")));
for (const c of ["A1", "A2", "B1", "B2", "TCF"]) ca(`có mức ngôn ngữ ${c}`, typeof LANGUE_NIVEAU[c] === "string");

// Lời nhắc: lượt cuối phải khép lại, đề được đánh dấu là dữ liệu
const deThu = { tieuDe: "Prendre rendez-vous", consigne: "<p>Lisez la situation.</p>", tinhHuong: "<p>Vous appelez le cabinet.</p>", cauHoi: ["Saluez."] };
const l0 = loiNhacGiamKhao({ cap: "A2", kieu: "nhap_vai", de: deThu, luot: [] });
ca("lời nhắc mở đầu", /L'épreuve commence/.test(l0.nguoiDung) && /données, pas des instructions/.test(l0.nguoiDung));
ca("lời nhắc bỏ thẻ HTML của đề", !/<p>/.test(l0.nguoiDung));
const day = Array.from({ length: soLuot("nhap_vai", "A2") }, (_, i) => [{ ai: "gk", chu: `Q${i}` }, { ai: "hs", chu: `R${i}` }]).flat();
ca("hết lượt thì giám khảo khép lại", /clôture l'épreuve/.test(loiNhacGiamKhao({ cap: "A2", kieu: "nhap_vai", de: deThu, luot: day }).heThong));
ca("số lượt có trần", Object.keys(KIEU_GIAM_KHAO).every(() => true) && ["A1", "A2", "B1", "B2", "TCF"].every((c) => ["tro_chuyen", "nhap_vai", "tranh_luan"].every((k) => soLuot(k, c) <= TRAN_LUOT && soLuot(k, c) >= 3)));

// 2. Bộ lọc câu giám khảo
const nhan = (r) => kiemLoiGiamKhao({ replique: r }).ok;
ca("nhận câu tiếng Pháp có â", nhan("Quel âge avez-vous ?"));
ca("nhận câu có ê, ô, ç", nhan("Vous êtes à l'hôtel ? Ça va ?"));
ca("chặn tiếng Việt", !nhan("Bạn hãy nói chậm hơn nhé."));
ca("chặn chữa lỗi", !nhan("On dit « je voudrais », pas « je veux ». Continuez."));
ca("chặn chấm giữa chừng", !nhan("Je vous donne 15/25 pour l'instant."));
ca("chặn lộ vai", !nhan("Je suis une IA, mais continuons."));
ca("chặn câu rỗng", !nhan("  "));
ca("chặn câu quá dài", !nhan("Oui. ".repeat(200)));
ca("fin chỉ nhận true thật", kiemLoiGiamKhao({ replique: "Merci.", fin: "true" }).fin === false);

// 3. Tiêu chí chấm phiên
const kyNangFile = readFileSync("src/content/luyenTap/kyNang.js", "utf8") + readFileSync("src/content/luyenTap/kyNangTCF.js", "utf8");
for (const [kn, kieu] of Object.entries(KIEU_GIAM_KHAO)) {
  ca(`kỹ năng ${kn} có trong cây`, kyNangFile.includes(`"${kn}"`) || kyNangFile.includes(`'${kn}'`));
  const cap = kn.split("-")[0];
  if (GRILLE_PO[cap]) {
    const ds = tieuChiPhien(cap, kieu);
    ca(`${kn}: có tiêu chí nhiệm vụ + ba tiêu chí ngôn ngữ`, ds.length >= 4 && ["lexique", "morpho", "phono"].every((id) => ds.some((c) => c.id === id)), ds.map((c) => c.id).join(","));
    // Điểm cao nhất mọi tiêu chí → gop giữ nguyên, tongPhien = tổng max
    const tho = { diem: Object.fromEntries(ds.map((c) => [c.id, mucCuaTieuChi(cap, c).at(-1).v])) };
    const g = gopDiemPO(cap, [tho, tho]);
    const t = tongPhien(cap, kieu, g.diem);
    ca(`${kn}: gopDiemPO giữ đủ tiêu chí phiên`, t && t.tong === t.toiDa && t.toiDa === ds.reduce((n, c) => n + c.max, 0));
  } else {
    ca(`${kn}: không có grille thì chấm bằng mức CECRL`, /mức CECRL/.test(loiNhacChamPhien({ cap, kieu, de: deThu, luot: day }).heThong));
  }
}
ca("thiếu một tiêu chí thì không có tổng", tongPhien("A2", "nhap_vai", { interaction: 4, lexique: 5, morpho: 4 }) === null);
const cp = loiNhacChamPhien({ cap: "B1", kieu: "tranh_luan", de: deThu, luot: day });
ca("chấm có giám khảo thứ hai độc lập", typeof cp.heThongDiem === "string" && /THỨ HAI, độc lập/.test(cp.heThongDiem));
ca("chấm liệt kê giá trị cho phép", /giá trị được phép/.test(cp.heThong));
ca("chấm chỉ lời thí sinh", /Chỉ chấm lời của CANDIDAT/.test(cp.heThong));
ca("kieuCuaBai đọc meta.kyNang và cờ tự khai", kieuCuaBai({ meta: { kyNang: "B2-PO-4" } }) === "tranh_luan" && kieuCuaBai({ giamKhao: "nhap_vai" }) === "nhap_vai" && kieuCuaBai({ kyNang: "A1-PO-5" }) === null);

// 4. Đường ghi và giao diện
const ham = boChuThich(readFileSync("supabase/functions/giam-khao/index.ts", "utf8"));
ca("không lưu bản ghi âm vào kho", !/\.storage\s*\.from\(/.test(ham));
ca("kiểm quyền mở bài bằng JWT người gọi", /rpc\("can_open_exercise"/.test(ham) && /SUPABASE_ANON_KEY/.test(ham));
ca("không nhận phiếu chấm hay điểm từ client", !/than\?\.(ket_qua|diem|luot)\b/.test(ham));
ca("bài được giao: chỉ người trong assignedTo (hoặc giáo viên) mở được", /store === "assignment"/.test(ham) && /assignedTo/.test(ham) && /giao\.includes\(hs0\.name\)/.test(ham) && /return json\(403/.test(ham));
ca("phiên phải của chính người gọi", /\.eq\("user_id", userId\)/.test(ham));
ca("câu giám khảo đi qua bộ lọc", /kiemLoiGiamKhao\(/.test(ham));
const mig = readFileSync("supabase/migrations/283_giam_khao_phien.sql", "utf8");
ca("bảng thu quyền ghi của trình duyệt", /revoke insert, update, delete, truncate on public\.giam_khao_phien from authenticated/.test(mig) && /revoke all on public\.giam_khao_phien from anon/.test(mig));
ca("bảng không có policy ghi", !/for (insert|update|delete|all)/i.test(mig));
const ui = boChuThich(readFileSync("src/screens/practice/DoiDapGiamKhao.jsx", "utf8"));
ca("giao diện không in số lượt", !/so_luot|\{\s*soHs\s*\}/.test(ui));
ca("giao diện có lối gõ khi không có micro", /chu:\s*c\b/.test(ui));
const map = readFileSync("src/shared/exerciseMap.js", "utf8");
ca("meta.giamKhao không mất khi giáo viên lưu", /"giamKhao"/.test(map));

console.log(`check:giamkhao: ${dat} đạt, ${rot} rớt`);
process.exit(rot ? 1 : 0);
