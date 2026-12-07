/* check:kiemtra — bài kiểm tra định kỳ (Phần D chặng 7, D2, migration 261).
 *
 *  1. Không lặp câu của lượt gần: bài (một bài = một bộ câu) chỉ rút lại khi lần gần nhất có nó trong một lượt
 *     của người đó cách từ 56 ngày (262, chủ dự án chọn 07/12); bài chưa từng rút đi trước; bài rút lại được đánh
 *     dấu `lap` cho giáo viên. Bài rút: kho practice, đúng trình độ + kỹ năng, máy chấm.
 *  2. Đúng thời lượng: 15 phút, gia hạn 2 phút, chu kỳ 28 ngày, 3 lần mở / 24 giờ; JS ↔ SQL khớp; han_nop đặt ở
 *     máy chủ từ hằng số, không nhận từ trình duyệt; nộp sau hạn bị từ chối.
 *  3. Chấm ở máy chủ: _kiem_tra_nop_bai chỉ service_role; grade gọi nó với userId từ JWT, KHÔNG ghi attempts /
 *     answers, không trả score; bảng khoá kín; trình duyệt chỉ đi qua RPC + grade.
 *  4. Không lộ đáp án trước khi nộp: trình duyệt không đọc answer_key / get_answer_keys, đáp án và lời giải chỉ
 *     dựng từ kết quả grade; nộp ở Luyện tập trong lúc làm thì không nhận.
 *  5. Học sinh chỉ thấy MỨC: mốc mức khớp T6 (chiSo.js) ở JS và SQL; RPC học sinh chỉ trả mức; màn học sinh
 *     không in dung / tong / tỉ lệ. Giáo viên mới thấy số (is_teacher).
 *  6. Nối giao diện: route, ngoại lệ check:nav, lời mời ở « Ôn hôm nay », khối giáo viên trong StudentDossier. */
import fs from "node:fs";
import { KIEM_TRA, mucKiemTra } from "../src/shared/kiemTraLuat.js";

let dat = 0, hong = 0;
const la = (dk, ten) => { if (dk) dat++; else { hong++; console.log("  HỎNG:", ten); } };
const boCTSql = (s) => s.split(/\r?\n/).map((d) => d.replace(/--.*$/, "")).join("\n");
const boCTJs = (s) => s.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\{\/\*[\s\S]*?\*\/\}/g, "").split(/\r?\n/).filter((d) => !/^\s*\/\//.test(d)).join("\n");
const doc = (f) => (fs.existsSync(f) ? fs.readFileSync(f, "utf8") : "");
/* Lấy bản định nghĩa CUỐI CÙNG của hàm (262 thay một số hàm của 261). */
const hamTrong = (m, ten) => {
  const i = m.lastIndexOf(`create or replace function public.${ten}(`);
  if (i < 0) return "";
  const a = m.indexOf("$$", i), b = m.indexOf("$$", a + 2);
  return m.slice(i, b + 2);
};

const F = "supabase/migrations/261_kiem_tra_dinh_ky.sql";
la(fs.existsSync(F), "có migration 261");
const MIG = "supabase/migrations";
const m = fs.readdirSync(MIG).filter((f) => /^\d+_.*\.sql$/.test(f) && parseInt(f) >= 261).sort((a, b) => parseInt(a) - parseInt(b))
  .map((f) => boCTSql(doc(`${MIG}/${f}`))).join("\n");
la(fs.existsSync(`${MIG}/262_kiem_tra_rut_lai.sql`), "có migration 262 (rút lại sau 56 ngày)");
const ham = (ten) => hamTrong(m, ten);
const batDau = ham("bat_dau_kiem_tra"), nop = ham("_kiem_tra_nop_bai"), hop = ham("_kiem_tra_bai_hop_le");

/* ── 1. Không lặp ── */
const lanGan = batDau.slice(batDau.indexOf("left join lateral"), batDau.indexOf(") r on true"));
la(/max\(l\.bat_dau\) lan from public\.kiem_tra_bai b join public\.kiem_tra_luot l on l\.id = b\.luot_id/.test(lanGan)
  && /where l\.user_id = v_uid and b\.exercise_id = x\.id/.test(lanGan), "lần gần nhất tính trên mọi lượt của chính người đó");
la(lanGan.length > 0 && !/nop_luc/.test(lanGan), "tính cả lượt chưa chốt (bài đã xem dù chưa nộp)");
la(/and \(r\.lan is null or r\.lan <= now\(\) - make_interval\(days => \(v_h->>'rut_lai_ngay'\)::int\)\)/.test(batDau), "bài đã rút chỉ rút lại sau rut_lai_ngay");
la(/order by r\.lan is not null, r\.lan asc nulls first/.test(batDau), "bài chưa từng rút đi trước, rồi tới bài rút lâu nhất");
la(KIEM_TRA.rutLaiNgay >= 2 * KIEM_TRA.chuKyNgay, "khoảng rút lại ≥ 2 chu kỳ: lượt liền sau không trùng bài");
la(/insert into public\.kiem_tra_bai \(luot_id, exercise_id, ky_nang, ord, lap\)/.test(batDau) && /'lap', \(select/.test(ham("kiem_tra_cua_hoc_sinh")), "bài rút lại được đánh dấu lap, giáo viên thấy");
la(/l\.lap\?\.length > 0/.test(boCTJs(doc("src/screens/teacher/KetQuaKiemTraGV.jsx"))), "khối giáo viên hiện dấu bài lặp");
la(/primary key \(luot_id, exercise_id\)/.test(m) && /primary key \(luot_id, question_id\)/.test(m), "khoá chính chặn trùng bài / câu trong một lượt");
la(/public\.can_open_exercise\(x\.id\)/.test(batDau), "chỉ rút bài học sinh mở được");
la(/x\.store = 'practice'/.test(hop) && /like p_cap \|\| '-' \|\| p_kn \|\| '-%'/.test(hop), "bài rút: kho practice, đúng trình độ + kỹ năng (meta.kyNang)");
la(/q\.type not in \('qcm', 'fill', 'conj'\)/.test(hop) && /ghiAm/.test(hop) && /time_limit is null/.test(hop), "bài rút: chỉ câu máy chấm, không ghi âm, không giới hạn giờ riêng");
la(/array\['CO', 'CE'\]/.test(batDau), "một lượt = một bài Nghe + một bài Đọc");

/* ── 2. Thời lượng ── */
const mHang = ham("_kiem_tra_hang");
const hang = (k) => Number((mHang.match(new RegExp(`'${k}', (\\d+)`)) || [])[1]);
la(hang("rut_lai_ngay") === KIEM_TRA.rutLaiNgay && KIEM_TRA.rutLaiNgay === 56, "rút lại sau 56 ngày, JS ↔ SQL khớp");
la(hang("phut") === KIEM_TRA.phut && KIEM_TRA.phut === 15, "15 phút, JS ↔ SQL khớp");
la(hang("gia_han_phut") === KIEM_TRA.giaHanPhut, "gia hạn khớp JS ↔ SQL");
la(hang("chu_ky_ngay") === KIEM_TRA.chuKyNgay && KIEM_TRA.chuKyNgay === 28, "chu kỳ 28 ngày, khớp");
la(hang("cau_min") === KIEM_TRA.cauMin && hang("cau_max") === KIEM_TRA.cauMax, "số câu min/max khớp");
la(hang("mo_toi_da_24h") === KIEM_TRA.moToiDa24h, "hạn mức mở / 24 giờ khớp");
la(/now\(\) \+ make_interval\(mins => \(v_h->>'phut'\)::int\)/.test(batDau), "han_nop đặt ở máy chủ từ hằng số");
la(/function public\.bat_dau_kiem_tra\(p_cap text default null\)/.test(m), "bat_dau_kiem_tra không nhận hạn nộp từ trình duyệt");
la(/if now\(\) > v_l\.han_nop \+ make_interval\(mins => \(public\._kiem_tra_hang\(\)->>'gia_han_phut'\)::int\) then/.test(nop) && /'het_gio'/.test(nop), "nộp sau hạn + gia hạn bị từ chối (het_gio)");
la(/v_toi <= now\(\)/.test(ham("kiem_tra_trang_thai")), "chỉ được làm lượt mới khi đủ chu kỳ");

/* ── 3. Chấm ở máy chủ ── */
la(/revoke all on function public\._kiem_tra_nop_bai\(uuid, uuid, text, jsonb\) from public, anon, authenticated/.test(m)
  && /grant execute on function public\._kiem_tra_nop_bai\(uuid, uuid, text, jsonb\) to service_role/.test(m)
  && !/grant execute on function public\._kiem_tra_nop_bai[^;]*authenticated/.test(m), "_kiem_tra_nop_bai chỉ service_role");
for (const b of ["kiem_tra_luot", "kiem_tra_bai", "kiem_tra_cau"]) {
  la(new RegExp(`alter table public\\.${b} enable row level security`).test(m) && new RegExp(`revoke all on public\\.${b} from public, anon, authenticated`).test(m), `${b} bật RLS và thu mọi quyền`);
}
/* 08/12: chỉ xét policy trên bảng kiem_tra_*: m gồm mọi migration từ 261, nên bảng khác (267 giao_trinh_*) có policy riêng là đúng. */
la(!/create policy [^;]* on (table )?public\.kiem_tra_/i.test(m) && !/grant [^;]* on (table )?public\.kiem_tra_/i.test(m), "không policy / grant nào trên bảng kiểm tra");
for (const h of ["_kiem_tra_hang", "_kiem_tra_muc", "_kiem_tra_cap", "_kiem_tra_bai_hop_le", "_kiem_tra_chot", "_kiem_tra_chi_muc"]) {
  la(new RegExp(`revoke all on function public\\.${h}\\([^)]*\\) from public, anon, authenticated`).test(m), `${h} không cho trình duyệt gọi`);
}
la(/where id = p_luot and user_id = p_user/.test(nop), "_kiem_tra_nop_bai kiểm lượt thuộc người gọi");
la(/where luot_id = p_luot and exercise_id = p_ex/.test(nop) && /'da_nop'/.test(nop), "chỉ nhận bài thuộc lượt, chưa nộp");
la(/from public\.questions q where q\.exercise_id = p_ex/.test(nop) && /false\)/.test(nop), "mọi câu của bài được ghi, bỏ trống = sai");

const G = boCTJs(doc("supabase/functions/grade/index.ts"));
const iK = G.indexOf("const kiemTraId"), iA = G.indexOf("let attemptId");
la(iK > 0 && iA > iK, "grade: nhánh kiemTraId nằm TRƯỚC phần ghi attempts");
const nhanh = G.slice(iK, iA);
la(/admin\.rpc\("_kiem_tra_nop_bai"/.test(nhanh) && /p_user: userId/.test(nhanh), "grade gọi _kiem_tra_nop_bai bằng service_role với userId từ JWT");
la(/if \(!userId\) return json\(401/.test(nhanh), "grade: chưa đăng nhập thì từ chối");
la(/return json\(200/.test(nhanh) && !/from\("attempts"\)|from\("answers"\)/.test(nhanh), "nhánh kiểm tra trả về trước, không ghi attempts / answers");
la(!/\bscore\b|\bmax\b|\bdung\b|\btong\b/.test((nhanh.match(/return json\(200,[^;]*\);/) || [""])[0]), "grade không trả điểm số cho lượt kiểm tra");
la(/kiemTraId/.test(G.slice(0, iA)) && G.indexOf("can_open_exercise") > 0 && G.indexOf("can_open_exercise") < iK, "grade kiểm quyền mở bài trước nhánh kiểm tra");

const JS = boCTJs(doc("src/shared/kiemTra.js"));
const MAN = boCTJs(doc("src/screens/student/KiemTraDinhKy.jsx"));
la(/functions\.invoke\("grade"/.test(JS) && /kiemTraId: luotId/.test(JS), "trình duyệt nộp qua grade với kiemTraId");
la(!/from\("kiem_tra_/.test(JS + MAN) && !/_kiem_tra_nop_bai/.test(JS + MAN), "trình duyệt không đọc / ghi thẳng bảng, không gọi hàm service_role");

/* ── 4. Không lộ đáp án trước khi nộp ── */
la(!/answer_key|get_answer_keys|get_model_answer/.test(JS + MAN), "trình duyệt không đọc answer_key / đáp án");
la(/select\("id, exercise_id, ord, type, prompt, payload, explanation, competence, point_gram"\)/.test(JS), "taiBaiKiemTra liệt kê cột, không select *  trên questions");
la(/kq=\{null\}/.test(MAN), "lúc làm bài, câu hỏi không nhận kết quả");
la(/kq\[x\.exercise_id\]/.test(MAN) && /kiemTra\b|r\.results/.test(MAN), "đáp án / lời giải chỉ dựng từ kết quả grade sau khi nộp");
la(/a\.finished_at >= v_l\.bat_dau/.test(nop) && /'da_lam_o_luyen_tap'/.test(nop), "nộp bài ở Luyện tập trong lúc làm thì lượt không nhận");

/* ── 5. Chỉ mức cho học sinh ── */
const CHI = doc("src/shared/chiSo.js");
la(/ti_le > 0\.9 \? "de" : g\.ti_le < 0\.6 \? "kho"/.test(CHI), "T6 ở chiSo.js vẫn 0,9 / 0,6");
la(/> 0\.9 then 'vung'/.test(ham("_kiem_tra_muc")) && /< 0\.6 then 'can_luyen'/.test(ham("_kiem_tra_muc")), "SQL: mốc mức = T6");
la(mucKiemTra(10, 10) === "vung" && mucKiemTra(9, 10) === "dang_len" && mucKiemTra(6, 10) === "dang_len" && mucKiemTra(5, 10) === "can_luyen" && mucKiemTra(0, 0) === null, "JS: mốc mức = T6 (biên 0,9 và 0,6 thuộc « đang lên »)");
for (const [d, t] of [[10, 10], [9, 10], [6, 10], [59, 100], [91, 100], [3, 7]]) {
  const r = d / t, sql = r > 0.9 ? "vung" : r < 0.6 ? "can_luyen" : "dang_len";
  la(mucKiemTra(d, t) === sql, `mức ${d}/${t} khớp JS ↔ SQL`);
}
la(/'muc_cuoi', case when v_cuoi\.id is not null then public\._kiem_tra_chi_muc\(v_cuoi\.ket_qua\)/.test(ham("kiem_tra_trang_thai")) && !/'ket_qua'/.test(ham("kiem_tra_trang_thai")), "kiem_tra_trang_thai chỉ trả mức, không trả ket_qua");
la(/'muc', case when v_xong then public\._kiem_tra_chi_muc/.test(nop) && !/'ket_qua'/.test(nop), "_kiem_tra_nop_bai chỉ trả mức");
la(!/'ket_qua'/.test(batDau), "bat_dau_kiem_tra không trả kết quả");
la(/if not public\.is_teacher\(\) then raise exception/.test(ham("kiem_tra_cua_hoc_sinh")), "chỉ giáo viên đọc số (kiem_tra_cua_hoc_sinh)");
la(!/\.dung\b|\.tong\b|ket_qua|ti_?le|phanTram|\bscore\b|\/\{baiDs\.length\}/.test(MAN), "màn học sinh không in số đúng / tổng / tỉ lệ / điểm");
const GV = boCTJs(doc("src/screens/teacher/KetQuaKiemTraGV.jsx"));
la(/o\.dung\}\/\{o\.tong/.test(GV), "khối giáo viên hiện số đúng / tổng");

/* ── 6. Nối giao diện ── */
la(/path="\/etudiant\/kiem-tra" element=\{<KiemTraDinhKy \/>\}/.test(doc("src/App.jsx")), "route /etudiant/kiem-tra");
la(/"\/etudiant\/kiem-tra":/.test(doc("scripts/check-nav.mjs")), "check:nav khai ngoại lệ cho route chỉ mời");
la(/<TheKiemTra /.test(boCTJs(doc("src/screens/student/OnHomNay.jsx"))), "lời mời nằm ở « Ôn hôm nay »");
la(/<KetQuaKiemTraGV userId=/.test(boCTJs(doc("src/screens/teacher/TeacherScreens.jsx"))), "khối giáo viên trong StudentDossier");
la(/if \(!tt \|\| !\(tt\.dang_lam \|\| tt\.duoc_lam\)\) return null/.test(MAN), "lời mời chỉ hiện khi được làm hoặc đang dở (không bắt buộc)");

/* ── 7. Tự khai trình độ khi hồ sơ trống (263) ── */
const TK = hamTrong(boCTSql(doc("supabase/migrations/263_tu_khai_trinh_do.sql")), "tu_khai_trinh_do");
la(/where id = v_uid and nullif\(btrim\(coalesce\(level, ''\)\), ''\) is null/.test(TK), "263 chỉ ghi trình độ khi hồ sơ còn trống (không đè)");
la(/if nullif\(btrim\(coalesce\(v_cu, ''\)\), ''\) is not null then return v_cu/.test(TK), "263 hồ sơ đã có trình độ thì trả lại, không ghi");
la(/data\?\.ok && cap\) \{ try \{ await supabase\.rpc\("tu_khai_trinh_do"/.test(boCTJs(doc("src/shared/kiemTra.js"))), "mở lượt có chọn trình độ thì tự khai vào hồ sơ");
la(/rpc\("tu_khai_trinh_do", \{ p_cap: nen \}\)/.test(boCTJs(doc("src/screens/student/NguPhap.jsx"))), "bài xếp trình độ tự khai vào hồ sơ");

console.log(`check:kiemtra  ${dat} đạt, ${hong} hỏng`);
process.exit(hong ? 1 : 0);
