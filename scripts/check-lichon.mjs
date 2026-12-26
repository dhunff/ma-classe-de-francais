/* npm run check:lichon — lịch ôn chung ở máy chủ (Phần D chặng 1, migration 252).
 *  1. _sm2_buoc chép đúng hằng số của src/shared/sm2.js (sàn, trần ease, quãng tối đa, ngưỡng nhớ,
 *     quãng 1 rồi 6, làm tròn bằng numeric chứ không phải double).
 *  2. Mô phỏng _sm2_buoc bằng JS (đọc từ SQL các con số) và so với onLai trên lưới trạng thái.
 *  3. cham_muc_on KHÔNG chấm loại 'cau' (đáp án không rời máy chủ, L1); muc_on_hom_nay không trả
 *     answer_key, explanation, evidence.
 *  4. Quyền: bảng lich_on không cấp ghi cho authenticated; hàm nội bộ thu quyền khỏi public/anon/authenticated
 *     (Supabase cấp thẳng cho anon/authenticated, thu PUBLIC không đủ).
 *  5. L4: kết quả đúng của mục chưa đến hạn không đổi lịch; quãng mới luôn >= 1.
 *  6. L6: có giới hạn theo ngay_thi.
 *  7. Trigger ngay_hoc của lich_on tạo SAU câu chép dữ liệu cũ.
 *  8. Chặng 4: src/ không gọi cham_the / ghi_cau_ngu_phap, không gửi lịch tự tính; 256, 257.
 * Không gọi database. */
import fs from "node:fs";
import { onLai, EASE_SAN, EASE_TRAN, QUANG_TOI_DA, NGUONG_NHO } from "../src/shared/sm2.js";

let pass = 0, fail = 0;
const la = (dk, ten) => { if (dk) pass++; else { fail++; console.log(`  ✗ ${ten}`); } };

const F = "supabase/migrations/252_lich_on_chung.sql";
const goc = fs.readFileSync(F, "utf8");
// Bỏ chú thích -- (tách dòng bằng \r?\n: '.' không khớp \r).
const sql = goc.split(/\r?\n/).map((d) => d.replace(/--.*$/, "")).join("\n");
const thanHam = (ten) => {
  const a = sql.indexOf(`function public.${ten}(`);
  if (a < 0) return "";
  const b = sql.indexOf("end $$;", a);
  const c = sql.indexOf("$$;", sql.indexOf("$$", sql.indexOf(" as $$", a) + 4));
  return sql.slice(a, b > 0 ? b : c > 0 ? c : sql.length);
};

// 1. Hằng số.
const sm2 = thanHam("_sm2_buoc");
la(sm2.length > 0, "có hàm _sm2_buoc");
const ke = sm2.match(/least\(([\d.]+),\s*greatest\(([\d.]+),\s*coalesce\(p_ease,\s*([\d.]+)\)/);
la(!!ke, "_sm2_buoc kẹp ease bằng least(trần, greatest(sàn, …))");
const TRAN = ke ? Number(ke[1]) : NaN, SAN = ke ? Number(ke[2]) : NaN, EASE0 = ke ? Number(ke[3]) : NaN;
la(TRAN === EASE_TRAN, `trần ease SQL ${TRAN} = sm2.js ${EASE_TRAN}`);
la(SAN === EASE_SAN, `sàn ease SQL ${SAN} = sm2.js ${EASE_SAN}`);
la(EASE0 === 2.5, "ease mặc định 2.5 như onLai");
const nn = sm2.match(/if p_q < (\d+) then/);
la(!!nn && Number(nn[1]) === NGUONG_NHO, `ngưỡng nhớ SQL = ${NGUONG_NHO}`);
const qt = sm2.match(/least\((\d+),\s*greatest\(1,\s*v_khoang\)\)/);
la(!!qt && Number(qt[1]) === QUANG_TOI_DA, `quãng tối đa SQL = ${QUANG_TOI_DA}`);
la(/when v_reps = 1 then 1 when v_reps = 2 then 6/.test(sm2), "quãng lần 1 = 1, lần 2 = 6 (hằng số, không nhân ease)");
la(/round\(\(coalesce\(p_khoang, 1\) \* v_ease\)::numeric\)/.test(sm2), "làm tròn bằng numeric (round(double) làm tròn về số chẵn)");
la(/0\.1 - v_d \* \(0\.08 \+ v_d \* 0\.02\)/.test(sm2), "công thức ease SM-2 nguyên văn");
la(/v_reps := 0; v_lapses := v_lapses \+ 1; v_khoang := 1;/.test(sm2), "quên: reps 0, lapses + 1, quãng 1");

// 2. Mô phỏng bằng JS theo đúng các số đọc từ SQL, so với onLai.
const roundNumeric = (x) => Math.sign(x) * Math.floor(Math.abs(x) + 0.5); // half away from zero
const sqlBuoc = (ease, reps, lapses, khoang, q, conLai = null) => {
  const d = 5 - q;
  const e = Math.min(TRAN, Math.max(SAN, ease + (0.1 - d * (0.08 + d * 0.02))));
  let r = reps, l = lapses, k;
  if (q < Number(nn?.[1])) { r = 0; l += 1; k = 1; }
  else { r += 1; k = r === 1 ? 1 : r === 2 ? 6 : roundNumeric(khoang * e); k = Math.min(Number(qt?.[1]), Math.max(1, k)); }
  if (conLai != null && conLai > 0) k = Math.min(k, Math.max(1, conLai));
  return { ease: e, reps: r, lapses: l, khoang: k };
};
const moc = new Date(2026, 11, 6);
let lech = 0, soCa = 0;
for (const ease of [1.3, 1.36, 1.7, 2.18, 2.5, 2.6, 3.0]) for (const reps of [0, 1, 2, 3, 7]) for (const khoang of [1, 2, 6, 15, 40, 200, 365]) for (const q of [1, 3, 4, 5]) {
  soCa++;
  const a = onLai({ ease, reps, lapses: 2, interval_days: khoang }, q, moc);
  const b = sqlBuoc(ease, reps, 2, khoang, q);
  if (a.reps !== b.reps || a.lapses !== b.lapses || a.interval_days !== b.khoang || Math.abs(a.ease - b.ease) > 1e-9) lech++;
}
la(lech === 0, `mô phỏng _sm2_buoc khớp onLai trên ${soCa} ca (lệch ${lech})`);

// 3. Không chấm 'cau' qua RPC, không lộ đáp án.
const cham = thanHam("cham_muc_on");
la(cham.length > 0, "có hàm cham_muc_on");
la(!/p_loai\s*=\s*'cau'/.test(cham), "cham_muc_on không có nhánh chấm 'cau'");
la(/raise exception 'LOAI_KHONG_CHAM_O_DAY'/.test(cham), "loại khác the / so_tu / ngu_phap bị từ chối");
la(/r\.user_id = v_uid/.test(cham) && /s\.user_id = v_uid/.test(cham), "thẻ phải thuộc người gọi");
const ds = thanHam("muc_on_hom_nay");
la(ds.length > 0, "có hàm muc_on_hom_nay");
la(!/answer_key|explanation|evidence|\bmodel\b/.test(ds), "muc_on_hom_nay không trả answer_key / explanation / evidence");
la(/can_open_exercise\(/.test(ds), "muc_on_hom_nay lọc câu theo can_open_exercise");
la(/co_quyen_bo\(/.test(ds), "thẻ bộ giáo viên lọc theo co_quyen_bo");
la(/least\(50, greatest\(1,/.test(ds), "giới hạn số mục 1 đến 50");
la(/'con_nua'/.test(ds) && !/'tong'|'so_muc'|'dem'/.test(ds), "chỉ trả con_nua, không trả tổng số (không hiện số lượng)");

// 4. Quyền.
la(/revoke all on public\.lich_on from anon, authenticated;/.test(sql), "lich_on thu hết quyền của anon, authenticated");
la(/grant select on public\.lich_on to authenticated;/.test(sql), "lich_on chỉ cấp lại SELECT");
la(!/grant (insert|update|delete|all)[^;]*on public\.lich_on/i.test(sql), "không cấp ghi lich_on cho ai");
for (const h of ["_q_tu_ket_qua(text)", "_cau_on_duoc(text)", "_lich_on_ghi(uuid, text, text, text, text, text)"]) {
  la(sql.includes(`revoke all on function public.${h} from public, anon, authenticated;`), `${h} thu quyền khỏi public, anon, authenticated`);
}
for (const h of ["cham_muc_on(text, text, text, text)", "muc_on_hom_nay(int)", "ghi_cau_ngu_phap(text, text, boolean, date)"]) {
  la(sql.includes(`revoke all on function public.${h} from public, anon;`) && sql.includes(`grant execute on function public.${h} to authenticated;`), `${h}: thu anon, cấp authenticated`);
}
for (const h of ["_sm2_buoc", "_q_tu_ket_qua", "_cau_on_duoc", "_lich_on_ghi", "_trg_lich_on_answers", "_trg_lich_on_on_tap", "cham_muc_on", "muc_on_hom_nay"]) {
  const a = sql.indexOf(`function public.${h}(`);
  const dau = a < 0 ? "" : sql.slice(a, sql.indexOf("$$", a));
  la(/set search_path = ''/.test(dau), `${h} đặt search_path rỗng`);
}

// 5. L4.
const ghi = thanHam("_lich_on_ghi");
la(/if v_q >= 3 and v_dong\.han > v_hom_nay then/.test(ghi), "L4: đúng khi chưa đến hạn thì không đổi lịch");
la(/if v_q >= 3 then return jsonb_build_object\('ok', true, 'co_dong', false\)/.test(ghi), "đúng mà chưa có mục thì không tạo mục");
la(/greatest\(1, p_ngay_thi - p_hom_nay\)/.test(sm2), "L6 vẫn giữ quãng >= 1");

// 6. L6.
la(/p_ngay_thi > p_hom_nay/.test(sm2), "L6: kẹp quãng theo ngày thi");
la((ghi.match(/ngay_thi/g) || []).length >= 1 && (cham.match(/ngay_thi/g) || []).length >= 2, "_lich_on_ghi và cham_muc_on đọc profiles.ngay_thi");
la(/Asia\/Ho_Chi_Minh/.test(ghi) && /Asia\/Ho_Chi_Minh/.test(cham) && /Asia\/Ho_Chi_Minh/.test(ds), "hôm nay tính theo giờ Việt Nam");

// 7. Thứ tự trong file.
const chep = sql.indexOf("insert into public.lich_on (user_id, loai, ma, cau, han");
const trg = sql.indexOf("create trigger ngay_hoc after update on public.lich_on");
la(chep > 0 && trg > chep, "trigger ngay_hoc của lich_on tạo sau câu chép dữ liệu cũ");
la(/'chep_ngu_phap'/.test(sql) && /'chep_cau_sai'/.test(sql), "chép cả ngu_phap_cau_sai lẫn câu sai cũ");

// 8. Chặng 4 (06/12): trình duyệt chỉ đi qua cham_muc_on, không còn tự tính và gửi lịch.
const boCT = (s) => s.replace(/\/\*[\s\S]*?\*\//g, "").split(/\r?\n/).filter((d) => !/^\s*\/\//.test(d)).join("\n");
const tatCaSrc = [];
const duyet = (d) => { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const p = `${d}/${f.name}`; if (f.isDirectory()) duyet(p); else if (/\.(js|jsx)$/.test(f.name)) tatCaSrc.push([p, boCT(fs.readFileSync(p, "utf8"))]); } };
duyet("src");
const goiCu = tatCaSrc.filter(([, s]) => /rpc\(\s*["'](cham_the|ghi_cau_ngu_phap|ghi_lan_on)["']/.test(s)).map(([p]) => p);
la(goiCu.length === 0, `không còn chỗ nào trong src/ gọi cham_the / ghi_cau_ngu_phap / ghi_lan_on${goiCu.length ? ": " + goiCu.join(", ") : ""}`);
const guiLich = tatCaSrc.filter(([, s]) => /p_due_at|p_interval_days/.test(s.replace(/goiLop\("gv_(giao_bai|sua_bai_giao)"[^\n]*/g, "")))   /* hạn nộp bài lớp giao (331) cùng tên nhưng là việc khác */.map(([p]) => p);
la(guiLich.length === 0, `trình duyệt không gửi p_due_at / p_interval_days${guiLich.length ? ": " + guiLich.join(", ") : ""}`);
const ghiThang = tatCaSrc.filter(([, s]) => /from\(\s*["'](reviews|so_tu|lich_on|ngu_phap_cau_sai)["']\s*\)[\s\S]{0,200}?\.(update|upsert|insert)\([^)]*\b(due_at|interval_days|ease|reps|lapses|han)\b/.test(s)).map(([p]) => p);
la(ghiThang.length === 0, `không chỗ nào ghi thẳng cột lịch${ghiThang.length ? ": " + ghiThang.join(", ") : ""}`);
const gn = boCT(fs.readFileSync("src/shared/theGhiNho.js", "utf8"));
la(/rpc\("cham_muc_on"/.test(gn) && /so_dong !== 1/.test(gn), "chamTheChung đi qua cham_muc_on và đối chiếu biên nhận");
la(/return chamTheChung\("the"/.test(gn), "thẻ bộ giáo viên chấm bằng loai 'the'");
la(/return chamTheChung\("so_tu"/.test(boCT(fs.readFileSync("src/shared/soTu.js", "utf8"))), "thẻ tự tạo chấm bằng loai 'so_tu'");
const ohn = boCT(fs.readFileSync("src/shared/onHomNay.js", "utf8"));
la(/p_loai: "ngu_phap"/.test(ohn) && /p_ket_qua: dung \? "dung" : "sai"/.test(ohn), "câu ngữ pháp báo qua cham_muc_on('ngu_phap')");
la(/ghiCauNguPhap\(/.test(boCT(fs.readFileSync("src/screens/student/NguPhap.jsx", "utf8"))), "« Học ngữ pháp » ghi qua ghiCauNguPhap");
const tbv = boCT(fs.readFileSync("src/screens/student/TienBoVip.jsx", "utf8"));
la(/from\("lich_on"\)[\s\S]{0,120}\.eq\("user_id"/.test(tbv) && !/from\("ngu_phap_cau_sai"\)/.test(tbv), "tab « Ngữ pháp cần ôn » đọc lich_on của chính mình (giáo viên đọc được mọi dòng)");
const m256 = fs.readFileSync("supabase/migrations/256_ngay_hoc_lich_on_insert.sql", "utf8").split(/\r?\n/).map((d) => d.replace(/--.*$/, "")).join("\n");
la(/create trigger ngay_hoc after insert or update on public\.lich_on/.test(m256), "256: câu mới vào lịch cũng là ngày học");
const p257 = ["supabase/cho-chay-sau/257_dong_lich_on_cu.sql", "supabase/migrations/257_dong_lich_on_cu.sql"].find((p) => fs.existsSync(p));
const m257 = p257 ? fs.readFileSync(p257, "utf8").split(/\r?\n/).map((d) => d.replace(/--.*$/, "")).join("\n") : "";
la(/revoke update on public\.reviews from authenticated/.test(m257) && /revoke update on public\.so_tu from authenticated/.test(m257)
  && /grant update \(tu, nghia, ghi_chu, ten_bai\) on public\.so_tu to authenticated/.test(m257)
  && /revoke execute on function public\.cham_the\(/.test(m257), "257: thu quyền tự đặt lịch (reviews, so_tu, cham_the), giữ sửa chữ trên thẻ");
la(!/\bdrop\s+(function|table)/i.test(m257), "257: không xoá hàm hay bảng nào");

console.log(`check:lichon: ${pass} đạt, ${fail} hỏng`);
process.exit(fail ? 1 : 0);
