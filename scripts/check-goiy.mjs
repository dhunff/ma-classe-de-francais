/* check:goiy — gợi ý thay đáp án (Phần D chặng 6, migration 259).
 *
 *  1. Gợi ý CHƯA DUYỆT không bao giờ tới trình duyệt: bảng khoá kín (RLS, thu quyền, không policy, không
 *     grant), RPC học sinh chỉ đọc 'duyet', cau_co_goi_y không trả nội dung, migration nháp chỉ nạp 'nhap',
 *     trình duyệt không đọc thẳng bảng.
 *  2. Đáp án không nằm trong dữ liệu gửi trước khi nộp: luật « bước lộ đáp án » (JS ↔ SQL), mọi bản nháp
 *     qua luật đó, 260 đúng là bản sinh từ JSON (không sửa tay), xem_goi_y không đọc answer_key, nút gợi ý
 *     không nhận đáp án.
 *  3. xem_goi_y được ghi: máy chủ chèn su_kien_hoc 'xem_goi_y'; loại này còn trong CHECK và LOAI_SU_KIEN.
 *  4. Đúng sau khi mở gợi ý → 'dung_co_goi_y' (q = 3) ở cả hai trigger; _lich_on_ghi mới = 252 + một ngoại lệ.
 *  5. Giao diện: khoá khi đã nộp / đã chấm, không hiện số bước, bước sau phải mở bước trước. */
import fs from "node:fs";
import path from "node:path";
import { buocLoDapAn, kiemBuoc, chuanDapAn, dapAnCuaCau, SO_BUOC_TOI_DA } from "../src/shared/goiY.js";

let dat = 0, hong = 0;
const la = (dk, ten) => { if (dk) dat++; else { hong++; console.log("  HỎNG:", ten); } };
const boCTSql = (s) => s.split(/\r?\n/).map((d) => d.replace(/--.*$/, "")).join("\n");
const boCTJs = (s) => s.replace(/\/\*[\s\S]*?\*\//g, "").split(/\r?\n/).filter((d) => !/^\s*\/\//.test(d)).join("\n");
const doc = (f) => (fs.existsSync(f) ? fs.readFileSync(f, "utf8") : "");
const hamTrong = (m, ten) => {
  const i = m.indexOf(`function public.${ten}(`);
  if (i < 0) return "";
  const a = m.indexOf("$$", i), b = m.indexOf("$$", a + 2);
  return m.slice(i, b + 2);
};

const MIG = "supabase/migrations";
const dsMig = fs.readdirSync(MIG).filter((f) => /^\d+_.*\.sql$/.test(f)).sort((a, b) => parseInt(a) - parseInt(b));
const F = path.join(MIG, "259_goi_y_cau.sql");
la(fs.existsSync(F), "có migration 259");
const m = boCTSql(doc(F));
const ham = (ten) => hamTrong(m, ten);

/* ── 1. Chưa duyệt không ra ngoài ── */
la(/alter table public\.goi_y_cau enable row level security/.test(m), "goi_y_cau bật RLS");
la(/revoke all on public\.goi_y_cau from public, anon, authenticated/.test(m), "goi_y_cau thu mọi quyền của anon/authenticated");
la(/alter table public\.goi_y_da_xem enable row level security/.test(m) && /revoke all on public\.goi_y_da_xem from public, anon, authenticated/.test(m), "goi_y_da_xem khoá kín");
const sauNay = dsMig.filter((f) => parseInt(f) >= 259).map((f) => boCTSql(doc(path.join(MIG, f)))).join("\n");
la(!/create policy[^;]*on public\.goi_y_(cau|da_xem)/i.test(sauNay), "không policy nào trên goi_y_cau / goi_y_da_xem");
la(!/grant[^;]*on (table )?public\.goi_y_(cau|da_xem)/i.test(sauNay), "không grant nào trên hai bảng gợi ý");
const coGoiY = ham("cau_co_goi_y");
la(/g\.trang_thai = 'duyet'/.test(coGoiY), "cau_co_goi_y chỉ đọc gợi ý đã duyệt");
la(/returns table \(question_id text, tong int\)/.test(coGoiY) && !/g\.buoc\s*(->|,|$)/m.test(coGoiY.replace(/jsonb_array_length\(g\.buoc\)/, "")), "cau_co_goi_y chỉ trả id + số bước, không trả nội dung");
la(/can_open_exercise/.test(coGoiY) && /store in \('practice', 'assignment'\)/.test(coGoiY), "cau_co_goi_y: bài mở được, không phải kho thi");
const xem = ham("xem_goi_y");
la(/g\.trang_thai = 'duyet'/.test(xem), "xem_goi_y chỉ trả gợi ý đã duyệt");
la(/can_open_exercise\(v_ex\)/.test(xem) && /store in \('practice', 'assignment'\)/.test(xem), "xem_goi_y: bài mở được, không phải kho thi");
la(/v_g\.buoc->>\(p_buoc - 1\)/.test(xem) && !/'buoc', v_g\.buoc\b/.test(xem), "xem_goi_y trả ĐÚNG một bước, không cả mảng");
la(/revoke all on function public\.xem_goi_y\(text, int\) from public, anon/.test(m) && /revoke all on function public\.cau_co_goi_y\(text\[\]\) from public, anon/.test(m), "khách (anon) không gọi được RPC gợi ý");
for (const t of ["ds_goi_y_giao_vien", "luu_goi_y"]) {
  const h = ham(t);
  la(/if not public\.is_teacher\(\) then raise exception/.test(h.slice(0, h.indexOf("begin") + 120)), `${t}: kiểm is_teacher() ngay đầu hàm`);
}
for (const t of ["_goi_y_lo_dap_an", "_goi_y_vua_dung", "_lich_on_ghi"]) {
  la(new RegExp(`revoke all on function public\\.${t}\\([^)]*\\) from public, anon, authenticated`).test(m), `${t} không cho trình duyệt gọi`);
}
/* Migration nháp: chỉ 'nhap', không đè. */
const nhapMig = dsMig.filter((f) => /_goi_y_nhap_/.test(f));
la(nhapMig.length >= 1, "có ít nhất một migration nháp gợi ý");
for (const f of nhapMig) {
  const s = boCTSql(doc(path.join(MIG, f)));
  la(!/'duyet'/.test(s) && /'nhap'/.test(s), `${f}: chỉ nạp trạng thái 'nhap'`);
  la(/on conflict \(question_id\) do nothing/.test(s), `${f}: không đè gợi ý giáo viên đã sửa`);
}
const src = (d) => fs.readdirSync(d, { recursive: true }).filter((f) => /\.(jsx?|mjs)$/.test(f)).map((f) => path.join(d, f));
const tepSrc = src("src");
la(tepSrc.every((f) => !/from\(\s*["']goi_y_(cau|da_xem)["']\s*\)/.test(doc(f))), "trình duyệt không đọc thẳng bảng gợi ý");
la(tepSrc.filter((f) => !f.endsWith("preview.jsx")).every((f) => !/GOI_Y_GIA|GOI_Y_GV_MAU/.test(doc(f))), "dữ liệu giả gợi ý chỉ ở preview.jsx");

/* ── 2. Không lộ đáp án ── */
la(buocLoDapAn(["Chia avoir với « ils »: dạng đúng là ont."], ["ont"]) === 0, "luật: bắt đáp án ngắn đứng riêng");
la(buocLoDapAn(["Dễ lẫn với « sont » của être."], ["ont"]) === -1, "luật: « ont » không khớp trong « sont »");
la(buocLoDapAn(["x", "Chọn « Devant le cinéma »"], ["devant le cinéma."]) === 1, "luật: không phân biệt hoa thường, bỏ dấu câu cuối của đáp án");
la(buocLoDapAn(["Viết là etes"], ["êtes"]) === -1, "luật: dấu tiếng Pháp được tính (giống SQL)");
la(buocLoDapAn(["à"], ["à"]) === -1 && chuanDapAn(" Faux. ") === "faux", "luật: đáp án dưới 2 ký tự bỏ qua; chuẩn hoá bỏ khoảng trắng, dấu câu");
la(kiemBuoc(["a", "b", "c", "d"]).loi === "nhieu" && kiemBuoc([" ", ""]).loi === "it" && kiemBuoc(["a — b"]).loi === "gach_dai" && SO_BUOC_TOI_DA === 3, "luật: 1..3 bước, không « — »");
la(JSON.stringify(dapAnCuaCau("qcm", { answer: 1 }, ["a", "b"])) === '["b"]' && JSON.stringify(dapAnCuaCau("fill", { accepted: "ont|ont-ils" })) === '["ont","ont-ils"]', "đáp án theo answer_key (qcm, fill)");
const lo = ham("_goi_y_lo_dap_an");
la(/\[\^\[:alpha:\]\]/.test(lo) && /char_length\(v_d\) < 2/.test(lo) && /\[\[:space:\]\[:punct:\]\]\+\$/.test(lo) && /lower\(/.test(lo), "SQL _goi_y_lo_dap_an cùng luật với JS (theo từ, < 2 bỏ qua, bỏ dấu câu cuối, chữ thường)");
la(/p_trang_thai = 'duyet' and public\._goi_y_lo_dap_an/.test(ham("luu_goi_y")), "máy chủ từ chối DUYỆT bản lộ đáp án");
la(!/answer_key/.test(xem) && !/answer_key/.test(coGoiY), "RPC học sinh không đụng tới answer_key");
const dirGY = "scripts/goi-y";
const lo1 = fs.readdirSync(dirGY).filter((f) => /^nhap-lo\d+\.json$/.test(f));
la(lo1.length >= 1, "có bản nháp gợi ý");
for (const f of lo1) {
  const j = JSON.parse(doc(path.join(dirGY, f)));
  for (const c of j.cau) {
    const k = kiemBuoc(c.buoc);
    la(!k.loi, `${f} ${c.id}: khuôn bước hợp lệ`);
    la(Array.isArray(c.dapAn) && c.dapAn.length > 0, `${f} ${c.id}: có đáp án để kiểm`);
    la(k.sach && buocLoDapAn(k.sach, c.dapAn) === -1, `${f} ${c.id}: không bước nào chứa đáp án`);
  }
  /* 260 phải đúng là bản sinh ra: so từng dòng (id, bước) với JSON. */
  const ten = f.replace(/^nhap-/, "").replace(/\.json$/, "").replace(/-/g, "_");
  const mg = nhapMig.find((x) => x.endsWith(`_goi_y_nhap_${ten}.sql`));
  la(!!mg, `${f}: có migration sinh từ nó`);
  if (mg) {
    const s = doc(path.join(MIG, mg));
    const q = (x) => "'" + String(x).replace(/'/g, "''") + "'";
    la(j.cau.every((c) => s.includes(`(${q(c.id)}, ${q(JSON.stringify(kiemBuoc(c.buoc).sach))}::jsonb, 'nhap', 'ai_nhap')`))
      && (s.match(/::jsonb, 'nhap'/g) || []).length === j.cau.length, `${mg}: khớp từng dòng với ${f} (không sửa tay)`);
    la(!/dapAn|accepted|answer_key/.test(s.replace(/^--.*$/gm, "")), `${mg}: không nạp đáp án`);
  }
}
const nut = boCTJs(doc("src/screens/practice/NutGoiY.jsx"));
la(nut.length > 0 && !/\b(answer|accepted|expected|dapAn)\b/.test(nut), "nút gợi ý không nhận / không đọc đáp án");

/* ── 3. Ghi sự kiện ── */
la(/insert into public\.su_kien_hoc \(user_id, loai, exercise_id, question_id, du_lieu\)\s*values \(v_uid, 'xem_goi_y'/.test(xem), "xem_goi_y ghi su_kien_hoc ngay ở máy chủ");
la(xem.indexOf("su_kien_hoc") > xem.indexOf("chua_xem_buoc_truoc") && xem.indexOf("su_kien_hoc") < xem.indexOf("'chu'"), "sự kiện ghi sau khi qua mọi phép kiểm, trước khi trả chữ");
la(/LOAI_SU_KIEN = \[[^\]]*"xem_goi_y"/.test(doc("src/shared/suKien.js")) && /'xem_goi_y'/.test(boCTSql(doc(path.join(MIG, "240_su_kien_hoc.sql")))), "'xem_goi_y' còn trong LOAI_SU_KIEN và CHECK 240");
la(!/du_lieu[^;]*v_g\.buoc/.test(xem), "sự kiện không chứa chữ gợi ý (chỉ số bước)");

/* ── 4. Lịch ôn ── */
const m252 = boCTSql(doc(path.join(MIG, "252_lich_on_chung.sql")));
la(/when 'kho' then 3 when 'dung_co_goi_y' then 3|'dung_co_goi_y' then 3/.test(hamTrong(m252, "_q_tu_ket_qua")), "'dung_co_goi_y' = q 3 trong 252");
for (const t of ["_trg_lich_on_answers", "_trg_lich_on_on_tap"]) {
  const h = ham(t);
  la(/public\._goi_y_vua_dung\(/.test(h) && /when v_goi_y then 'dung_co_goi_y'/.test(h), `${t}: đúng sau gợi ý → dung_co_goi_y`);
  la(h.indexOf("_goi_y_vua_dung") < h.indexOf("_cau_on_duoc"), `${t}: lần mở gợi ý được dùng hết cả khi câu không vào lịch`);
}
la(/d\.dung_luc is null and d\.luc > now\(\) - interval '3 hours'/.test(ham("_goi_y_vua_dung")) && /set dung_luc = now\(\)/.test(ham("_goi_y_vua_dung")), "một lần mở gợi ý chỉ tính cho một lần trả lời, trong 3 giờ");
const cuoiGhi = [...dsMig].reverse().find((f) => /function public\._lich_on_ghi\(/.test(boCTSql(doc(path.join(MIG, f)))));
la(cuoiGhi === "259_goi_y_cau.sql", "_lich_on_ghi mới nhất là bản 259");
const chuan = (s) => s.replace(/\s+/g, " ").trim();
const g252 = chuan(hamTrong(m252, "_lich_on_ghi")), g259 = chuan(ham("_lich_on_ghi"));
la(g259 === g252.replace("if v_q >= 3 then return", "if v_q >= 3 and p_ket_qua <> 'dung_co_goi_y' then return") && g259 !== g252, "_lich_on_ghi 259 = 252 + đúng một ngoại lệ (đúng nhờ gợi ý vẫn vào lịch)");

/* ── 5. Giao diện ── */
la(/if \(!tong\) return null/.test(nut), "không có gợi ý duyệt thì không dựng nút");
la(!/\{\s*(tong|buoc\.length)\s*\}/.test(nut) && !/`[^`]*\$\{(tong|buoc\.length)\}/.test(nut), "nút không hiện số bước");
la(/xem\(qid, buoc\.length \+ 1\)/.test(nut), "mở lần lượt: bước kế tiếp sau các bước đã mở");
la(/'chua_xem_buoc_truoc'/.test(xem), "máy chủ chặn mở nhảy bước");
const ph = boCTJs(doc("src/PracticeHub.jsx"));
la(/<NutGoiY qid=\{q\.id\} tong=\{goiY\[q\.id\]\} xem=\{apiGoiY\.xemGoiY\} khoa=\{graded \|\| dangCham\}/.test(ph), "Luyện tập: nút gợi ý khoá khi đang chấm / đã nộp");
const on = boCTJs(doc("src/screens/student/OnHomNay.jsx"));
la(/<NutGoiY qid=\{q\.id\} tong=\{tongGoiY\} xem=\{api\.xemGoiY\} khoa=\{!!kq \|\| dang\}/.test(on), "Ôn hôm nay: nút gợi ý khoá sau khi chấm");
la(/docCauCoGoiY, xemGoiY/.test(on), "Ôn hôm nay: API thật có gợi ý");

console.log(`check:goiy: ${dat} đạt, ${hong} hỏng`);
process.exit(hong ? 1 : 0);
