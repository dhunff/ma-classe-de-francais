/* npm run check:onhomnay — màn « Ôn hôm nay » (Phần D chặng 2; migration 253; luật L1, L3, L7, L10).
 *  1. L1: màn hình không đọc đáp án của câu hỏi kho (answer_key, q.answer, accepted, expected trước khi chấm);
 *     lời giải / đáp án chỉ dựng trong nhánh đã có kết quả (kq).
 *  2. Không đọc thẳng bảng lich_on: chỉ RPC muc_on_hom_nay, cham_muc_on và cham-on-tap.
 *  3. L10: không hiện số mục (không in ds.length, vt + 1, so_dung, phần trăm ra màn hình).
 *  4. Chữ hiển thị đi qua tr(); không gọi tr() ở cấp module.
 *  5. L7: xepXenKe giữ mục cùng nhóm cách nhau, thẻ thành khối ở cuối (chạy thật hàm).
 *  6. Fixture /preview.html đủ: trắc nghiệm, câu gõ, ngữ pháp, thẻ, và trạng thái không có mục.
 *  7. Migration 253: _cau_on_duoc chỉ nhận đúng LOAI_CAU_ON; muc_on_hom_nay vẫn không trả đáp án.
 *  8. cham-on-tap: « Không nhớ » ghi là sai, lời giải cả khi đúng chỉ ở che_do on_hom_nay.
 * Không gọi database. */
import fs from "node:fs";

let pass = 0, fail = 0;
const la = (dk, ten) => { if (dk) pass++; else { fail++; console.log(`  ✗ ${ten}`); } };
const boChuThich = (s) => s.replace(/\/\*[\s\S]*?\*\//g, "").split(/\r?\n/).filter((d) => !/^\s*\/\//.test(d)).join("\n");

const MAN = "src/screens/student/OnHomNay.jsx";
const man = boChuThich(fs.readFileSync(MAN, "utf8"));
const lib = boChuThich(fs.readFileSync("src/shared/onHomNay.js", "utf8") + fs.readFileSync("src/shared/onHomNayLuat.js", "utf8"));

// 1. L1.
la(!/answer_key|\bq\.answer\b|\.accepted\b|correctAnswers/.test(man), "màn ôn không đọc answer_key / q.answer / accepted");
la(!/answer_key|\.answer\b|accepted/.test(lib), "shared/onHomNay.js không đọc đáp án");
la(/kq\.expected/.test(man) && !/expected/.test(man.replace(/kq\.expected/g, "").replace(/expected,/g, "")), "đáp án câu kho chỉ đến từ kết quả chấm (kq.expected)");
const soKetQua = (man.match(/<KetQua(?![A-Za-z])/g) ?? []).length;
la(soKetQua > 0 && soKetQua === (man.match(/kq \? <KetQua(?![A-Za-z])/g) ?? []).length, "mọi khối kết quả (đáp án + lời giải) chỉ dựng khi đã có kq");
la(/\{lat && \(/.test(man), "mặt sau thẻ chỉ dựng khi đã lật");
la(/c\.loai === "qcm" \? \(/.test(man) && /dung = kq && k === c\.dap/.test(man), "câu ngữ pháp chỉ tô đáp án khi đã có kq");

// 2. Không đọc lich_on.
for (const [ten, s] of [[MAN, man], ["shared/onHomNay.js", lib]]) {
  la(!/from\(\s*["']lich_on["']\)/.test(s) && !/lich_on/.test(s.replace(/\/\/.*$/gm, "")), `${ten} không đọc thẳng bảng lich_on`);
}
la(/rpc\("muc_on_hom_nay"/.test(lib) && /rpc\("cham_muc_on"/.test(lib) && /invoke\("cham-on-tap"/.test(lib) && !/rpc\("ghi_cau_ngu_phap"/.test(lib), "đi qua RPC muc_on_hom_nay, cham_muc_on và cham-on-tap (không còn ghi_cau_ngu_phap, chặng 4)");
la(/so_dong !== 1/.test(lib), "chấm thẻ đối chiếu biên nhận (so_dong)");

// 3. L10: không in số ra màn hình.
const jsx = man.replace(/aria-valuenow=\{[^}]*\}/g, "");
la(!/(?<!\$)\{\s*(ds\.length|vt \+ 1|vt|soDung|so_dung)\s*\}/.test(jsx), "không in số mục / thứ tự mục ra màn hình");
la(!/\{[^}]*\.length\s*\}\s*\/|\}\s*\/\s*\{[^}]*\.length/.test(jsx), "không có dạng « x / n »");
la(!/%\s*<|Math\.round\([^)]*\)\s*\}%/.test(jsx.replace(/style=\{\{[^}]*\}\}/g, "")), "không hiện phần trăm");
la(/role="progressbar"/.test(man), "có thanh tiến độ (thay cho con số)");

// 4. i18n.
const moduleTr = man.split(/\r?\n/).filter((d) => /^(const|let|var)\s+\w+\s*=\s*tr\(/.test(d));
la(moduleTr.length === 0, "không gọi tr() ở cấp module");
const chuTho = [...man.matchAll(/>\s*([A-Za-zÀ-ỹ][^<>{}]{3,})\s*</g)].map((m) => m[1].trim()).filter((s) => /[a-zà-ỹ]{3}/i.test(s));
la(chuTho.length === 0, `không có chữ cứng trong JSX${chuTho.length ? `: ${chuTho.slice(0, 3).join(" | ")}` : ""}`);

// 5. L7, chạy thật.
const { xepXenKe } = await import("../src/shared/onHomNayLuat.js");
const ds = [
  { loai: "cau", ma: "1", nhom: "a" }, { loai: "cau", ma: "2", nhom: "a" }, { loai: "the", ma: "t1", nhom: "the" },
  { loai: "cau", ma: "3", nhom: "b" }, { loai: "ngu_phap", ma: "4", nhom: "np:x" }, { loai: "so_tu", ma: "t2", nhom: "the" }, { loai: "cau", ma: "5", nhom: "a" },
];
const xep = xepXenKe(ds);
la(xep.length === ds.length, "xepXenKe không làm mất mục");
const khongThe = xep.filter((m) => m.loai !== "the" && m.loai !== "so_tu");
la(khongThe.every((m, i) => i === 0 || m.nhom !== khongThe[i - 1].nhom), "mục cùng nhóm không đứng liền nhau khi xen được");
la(xep.slice(-2).every((m) => m.loai === "the" || m.loai === "so_tu"), "thẻ gom thành khối ở cuối");
la(xep[0].ma === "1", "giữ mục ưu tiên nhất (đầu danh sách máy chủ) ở đầu");

// 6. Fixture.
const pv = fs.readFileSync("src/preview.jsx", "utf8");
const fx = pv.slice(pv.indexOf("function onHomNayMau"), pv.indexOf("const ON_API_GIA"));
la(/type: "qcm"/.test(fx) && /type: "fill"/.test(fx) && /loai: "ngu_phap"/.test(fx) && /loai: "the"/.test(fx), "fixture có trắc nghiệm, câu gõ, ngữ pháp, thẻ");
la(/<OnHomNay[^>]*muc: \[\]/.test(pv), "fixture có trạng thái không có mục");
la(/\/etudiant\/on-hom-nay"/.test(pv) && /\/etudiant\/on-hom-nay-xong"/.test(pv), "hai màn xem thử nằm trong danh sách màn phụ");

// 7. Migration 253.
const m253 = fs.readFileSync("supabase/migrations/253_on_hom_nay.sql", "utf8").split(/\r?\n/).map((d) => d.replace(/--.*$/, "")).join("\n");
const { LOAI_CAU_ON } = await import("../src/shared/onHomNayLuat.js");
const loaiSql = (m253.match(/q\.type in \(([^)]*)\)/)?.[1] ?? "").split(",").map((x) => x.trim().replace(/'/g, "")).sort();
la(JSON.stringify(loaiSql) === JSON.stringify([...LOAI_CAU_ON].sort()), `_cau_on_duoc nhận đúng LOAI_CAU_ON (${loaiSql.join(", ")})`);
const ham = m253.slice(m253.indexOf("function public.muc_on_hom_nay"));
la(!/answer_key|explanation|evidence/.test(ham), "muc_on_hom_nay (253) không trả đáp án / lời giải");
la(/_cau_on_duoc\(l\.ma\)/.test(ham), "muc_on_hom_nay lọc câu bằng _cau_on_duoc");
la(/revoke all on function public\._cau_on_duoc\(text\) from public, anon, authenticated;/.test(m253), "_cau_on_duoc vẫn thu quyền");

// 8. cham-on-tap.
const ct = fs.readFileSync("supabase/functions/cham-on-tap/index.ts", "utf8");
la(/const ok = kn \? \(autoQ\(q\) \? false : null\)/.test(ct), "« Không nhớ » chấm là sai");
la(/const daLam = kn \|\| isQuestionAnswered/.test(ct), "« Không nhớ » được ghi vào on_tap_luot (tính là đã làm)");
la(/hienLoiGiai = daLam && \(!ok \|\| cheDoOn\)/.test(ct) && /che_do === "on_hom_nay"/.test(ct), "lời giải khi đúng chỉ ở chế độ on_hom_nay");
la(/expected: !ok && daLam/.test(ct), "đáp án chỉ trả cho câu sai đã làm");

// 9. Mọi bảng « Ôn hôm nay » ghi vào đều có trigger ngay_hoc (chuỗi ngày học, 153 + 158 + 254).
const migDir = "supabase/migrations";
const tatCaMig = fs.readdirSync(migDir).filter((f) => f.endsWith(".sql")).map((f) => fs.readFileSync(`${migDir}/${f}`, "utf8").split(/\r?\n/).map((d) => d.replace(/--.*$/, "")).join("\n")).join("\n");
for (const bang of ["on_tap_luot", "ngu_phap_cau_sai", "reviews", "so_tu"]) {
  const coTrigger = new RegExp(String.raw`create trigger ngay_hoc[\s\S]{0,120}?on public\.${bang}(?![A-Za-z_])`).test(tatCaMig) || (bang === "ngu_phap_cau_sai" && /'ngu_phap_cau_sai'/.test(tatCaMig));
  la(coTrigger, `ôn ${bang} được tính là ngày học (trigger ngay_hoc)`);
}

console.log(`check:onhomnay: ${pass} đạt, ${fail} hỏng`);
process.exit(fail ? 1 : 0);
