/* npm run check:dokho — tự đưa bài khó hơn (Phần D chặng 3; migration 255; luật L9, L10).
 *  1. kyDangVuot: đúng LUOT_LIEN_TIEP lượt gần nhất cùng kỹ năng lớn, mọi lượt TRÊN NGUONG_VUOT.
 *  2. soDoKho / chonKhoHon: cấp CECRL trước, tỉ lệ đúng chung chỉ khi đủ mẫu.
 *  3. baiTiepTheo (chạy thật trên cây kỹ năng): vượt thì lên bài khó hơn, không thì như cũ; bài gợi ý
 *     không bao giờ vướng thứ tự.
 *  4. chonCauKiem: câu kỹ năng đang vượt lên trước, khó nhất trước.
 *  5. Không hiện số: dữ liệu độ khó không đi vào JSX của PracticeHub / OnHomNay.
 *  6. Migration 255: ngưỡng mẫu khớp MAU_TOI_THIEU, lọc auth.uid(), không trả đáp án, thu quyền anon.
 * Không gọi database. */
import fs from "node:fs";
import { LUOT_LIEN_TIEP, NGUONG_VUOT, MAU_TOI_THIEU, SO_KIEM_CON_NHO, kyLon, kyDangVuot, soDoKho, chonKhoHon, chonCauKiem } from "../src/shared/doKho.js";
import { KY_NANG } from "../src/content/luyenTap/kyNang.js";
import { baiTiepTheo, khoaThuTu } from "../src/shared/tienTrinhLuyenTap.js";

let pass = 0, fail = 0;
const la = (dk, ten) => { if (dk) pass++; else { fail++; console.log(`  ✗ ${ten}`); } };
const boChuThich = (s) => s.replace(/\/\*[\s\S]*?\*\//g, "").split(/\r?\n/).filter((d) => !/^\s*\/\//.test(d)).join("\n");

// 0. Hằng số đúng như định nghĩa của chặng 3 (prompt-phan-D-tinh-nang.md).
la(LUOT_LIEN_TIEP === 3 && NGUONG_VUOT === 0.9 && MAU_TOI_THIEU === 20, "định nghĩa: 3 lượt, trên 90 %, mẫu từ 20 câu");
la(/giả định/i.test(fs.readFileSync("src/shared/doKho.js", "utf8")), "hằng số ghi rõ là giả định (kiểm bằng D2)");

// 1. kyDangVuot.
const L = (ky, tl, luc) => ({ ky, tl, luc: `2026-12-0${luc}T10:00:00Z` });
const kyCua = (l) => l.ky;
la(kyDangVuot([L("A2-CO", 0.95, 1), L("A2-CO", 0.92, 2), L("A2-CO", 1, 3)], kyCua).has("A2-CO"), "3 lượt trên 90 % thì vượt");
la(!kyDangVuot([L("A2-CO", 0.95, 1), L("A2-CO", 0.85, 2), L("A2-CO", 1, 3)], kyCua).has("A2-CO"), "có một lượt dưới 90 % thì không");
la(!kyDangVuot([L("A2-CO", 0.95, 2), L("A2-CO", 1, 3)], kyCua).has("A2-CO"), "mới 2 lượt thì không");
la(!kyDangVuot([L("A2-CO", 0.9, 1), L("A2-CO", 0.95, 2), L("A2-CO", 1, 3)], kyCua).has("A2-CO"), "đúng 90 % chưa phải « trên 90 % »");
la(kyDangVuot([L("A2-CO", 0.3, 1), L("A2-CO", 0.95, 2), L("A2-CO", 0.96, 3), L("A2-CO", 1, 4)], kyCua).has("A2-CO"), "chỉ xét 3 lượt GẦN NHẤT");
la(!kyDangVuot([L("A2-CO", 0.95, 2), L("A2-CO", 0.96, 3), L("A2-CO", 0.5, 4)], kyCua).has("A2-CO"), "lượt mới nhất dưới 90 % thì thôi vượt");
la(!kyDangVuot([L("A2-CO", 0.95, 1), L("A2-CE", 0.96, 2), L("A2-CO", 1, 3)], kyCua).size, "lượt kỹ năng khác không cộng dồn");
la(kyLon("A2-CO-3") === "A2-CO" && kyLon(null) === null && kyLon("x") === null, "kyLon lấy kỹ năng lớn từ mã kỹ năng nhỏ");

// 2. Độ khó.
la(soDoKho({ id: "b", level: "B1" }, { id: "a", level: "A2" }) > 0, "B1 khó hơn A2");
la(soDoKho({ id: "a", level: "A2" }, { id: "c", level: "A2" }, { a: 0.4, c: 0.8 }) > 0, "cùng cấp: tỉ lệ đúng chung thấp hơn là khó hơn");
la(soDoKho({ id: "a", level: "A2" }, { id: "c", level: "A2" }, { a: 0.4 }) === 0, "thiếu mẫu ở một bài thì chỉ dùng cấp");
la(soDoKho({ id: "a", level: "A2" }, { id: "b", level: "B1" }, { a: 0.1, b: 0.99 }) < 0, "cấp đứng trước tỉ lệ đúng");
la(chonKhoHon({ id: "x", level: "A2" }, [{ id: "y", level: "A2" }, { id: "z", level: "A1" }]) === null, "không có bài khó hơn thì giữ gợi ý cũ (null)");
la(chonKhoHon({ id: "x", level: "A2" }, [{ id: "y", level: "B1" }, { id: "z", level: "B1" }])?.id === "y", "bằng độ khó thì giữ bài đứng trước");

// 3. baiTiepTheo trên cây thật: A2-CO bước 1 có hai bài a1, a2; bước 2 một bài c; B1-CO mỗi bước một bài.
const a2 = KY_NANG.A2.CO, b1 = KY_NANG.B1.CO;
const cay = [
  { id: "a1", level: "A2", kyNang: a2[0].ma, thuTu: 1, questions: [] },
  { id: "a2", level: "A2", kyNang: a2[0].ma, thuTu: 2, questions: [] },
  { id: "c", level: "A2", kyNang: a2[1].ma, thuTu: 1, questions: [] },
  ...b1.map((k, i) => ({ id: "b" + i, level: "B1", kyNang: k.ma, thuTu: 1, questions: [] })),
];
const xong = (id, best = 10) => ({ [id]: { best, max: 10, tries: 1, at: 1 } });
const exA1 = cay[0];
const vuotA2 = { kyVuot: new Set(["A2-CO"]), doKho: {} };
la(baiTiepTheo(exA1, cay, xong("a1"))?.id === "a2", "không truyền dữ liệu độ khó: như cũ (bài kế)");
la(baiTiepTheo(exA1, cay, xong("a1"), undefined, false, { kyVuot: new Set(), doKho: {} })?.id === "a2", "chưa vượt: như cũ");
la(baiTiepTheo(exA1, cay, xong("a1"), undefined, false, { kyVuot: new Set(["A2-CE"]), doKho: {} })?.id === "a2", "vượt ở kỹ năng KHÁC: như cũ");
const kho = baiTiepTheo(exA1, cay, xong("a1"), undefined, false, vuotA2);
la(kho?.id === "b0", "vượt A2-CO: lên bài B1-CO đang mở");
la(kho && khoaThuTu(kho, cay, xong("a1")) === null, "bài khó hơn được gợi ý không vướng thứ tự");
la(baiTiepTheo(exA1, cay, xong("a1", 3), undefined, false, vuotA2) === null, "bài vừa làm điểm F: vẫn không gợi ý đi tiếp");
const cayA2 = cay.filter((e) => e.level === "A2");
la(baiTiepTheo(exA1, cayA2, xong("a1"), undefined, true, { kyVuot: new Set(["A2-CO"]), doKho: { a1: 0.7, a2: 0.8, c: 0.4 } })?.id === "c", "cùng cấp, đủ mẫu: chọn bài tỉ lệ đúng chung thấp hơn");
la(baiTiepTheo(exA1, cayA2, xong("a1"), undefined, true, { kyVuot: new Set(["A2-CO"]), doKho: {} })?.id === "a2", "cùng cấp, thiếu mẫu: giữ bài kế");
la(baiTiepTheo(exA1, cay, xong("a1"), (e) => e.level === "B1", false, vuotA2)?.id === "a2", "bài khó hơn khoá phí thì không gợi ý");

// 4. Câu kiểm còn nhớ.
const M = (ma, level, ky) => ({ loai: "cau", ma, ky, bai: { id: "e" + ma, level } });
const pool = [M("1", "A1", "A1-CO"), M("2", "A2", "A2-CE"), M("3", "B1", "A2-CE"), M("4", "A1", "A1-PE")];
const chon = chonCauKiem(pool, 2, new Set(["A2-CE"]), (m) => m.ky);
la(chon.map((m) => m.ma).join() === "3,2", "kỹ năng đang vượt lên trước, câu khó nhất trước");
la(chonCauKiem(pool, 2, new Set(), (m) => m.ky).map((m) => m.ma).join() === "1,2", "không vượt: giữ thứ tự máy chủ (đúng lâu nhất trước)");
la(chonCauKiem(pool, SO_KIEM_CON_NHO, new Set(), (m) => m.ky).length === SO_KIEM_CON_NHO && chonCauKiem([], 2, new Set(), (m) => m.ky).length === 0, "đúng số câu kiểm, kho rỗng thì rỗng");

// 5. Không hiện số (L10).
const ph = boChuThich(fs.readFileSync("src/PracticeHub.jsx", "utf8"));
const dongDoKho = ph.split("\n").filter((d) => /doKhoDL|doKho\b|kyDangVuot/.test(d));
la(dongDoKho.length > 0 && dongDoKho.every((d) => /useState|setDoKhoDL|baiTiepTheo\(|import /.test(d)), "PracticeHub chỉ dùng dữ liệu độ khó để chọn bài tiếp theo");
const ohn = boChuThich(fs.readFileSync("src/screens/student/OnHomNay.jsx", "utf8"));
la(!/\{[^}]*(\.tl\b|doKho\[|dk\.luot)[^}]*\}\s*</.test(ohn) && /chonCauKiem\(/.test(ohn), "OnHomNay không in tỉ lệ / độ khó ra màn hình");
la(/catch\s*\{\s*return \[\];/.test(ohn), "lỗi khi đọc câu kiểm không làm hỏng phiên");
la(/kiem:\s*\[/.test(fs.readFileSync("src/preview.jsx", "utf8")), "fixture /preview.html có câu kiểm còn nhớ");

// 6. Migration 255.
const m = fs.readFileSync("supabase/migrations/255_do_kho_kiem_con_nho.sql", "utf8").split(/\r?\n/).map((d) => d.replace(/--.*$/, "")).join("\n");
la(new RegExp(`having count\\(\\*\\) >= ${MAU_TOI_THIEU}(?![0-9])`).test(m), "255: ngưỡng mẫu khớp MAU_TOI_THIEU");
la((m.match(/v_uid uuid := \(select auth\.uid\(\)\)/g) ?? []).length === 2 && /a\.user_id = v_uid/.test(m) && /o\.user_id = v_uid/.test(m) && /t\.user_id = v_uid/.test(m), "255: chỉ đọc lượt, câu trả lời của chính người gọi");
la(/a\.mode = 'practice'/.test(m) && /ghiAm/.test(m), "255: chỉ lượt Luyện tập máy chấm (bỏ bài ghi âm)");
const kiem = m.slice(m.indexOf("function public.cau_kiem_con_nho"));
la(!/answer_key|explanation|evidence/.test(kiem), "255: câu kiểm không trả đáp án / lời giải");
la(/_cau_on_duoc\(c\.qid\)/.test(kiem) && /can_open_exercise/.test(kiem) && /lich_on/.test(kiem), "255: câu kiểm ôn được, mở được, không trùng lịch");
la(/revoke all on function public\.du_lieu_do_kho\(\) from public, anon;/.test(m) && /revoke all on function public\.cau_kiem_con_nho\(int\) from public, anon;/.test(m), "255: thu quyền public, anon");
la(!/\b(insert|update|delete)\s/i.test(m.replace(/'[^']*'/g, "")), "255: chỉ đọc");

console.log(`check:dokho: ${pass} đạt, ${fail} hỏng`);
process.exit(fail ? 1 : 0);
