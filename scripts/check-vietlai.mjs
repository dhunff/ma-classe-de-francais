/* check:vietlai — vòng viết lại bắt buộc (Phần D chặng 5, migration 258).
 *
 *  1. Luật « bài nào phải viết lại » ở JS (shared/vietLai.js) khớp _bai_can_viet_lai trong 258.
 *  2. Bài chưa có bản sửa thì KHÔNG tính xong: trigger ghi lượt 'cho_viet_lai', tien_do_luyen_tap chỉ đọc
 *     'xong', chỉ phiếu lan_thu ≥ 2 của MỌI câu tự luận mới chuyển thành 'xong'. Dòng cũ mặc định 'xong'.
 *  3. lan_thu, attempt_id do trigger điền, không do client hay cham-pe gửi.
 *  4. Mục 'loi_viet' không chứa chữ của bài viết (chỉ mã phiếu:vị trí), đoạn trích ≤ 160 ký tự, và
 *     muc_on_hom_nay không trả bản đúng `sua` trước khi chấm (L1).
 *  5. Màn Luyện tập không ghi « xong » (onFinish) trước bản sửa, không mở « Bài tiếp theo ».
 *  6. Chạy lại logic trên fixture có cả hai trạng thái (bản đầu, bản sửa) và các ca biên. */
import fs from "node:fs";
import { canVietLai, trangThaiVietLai, KY_NANG_VIET, SO_CAU_MO_TOI_DA } from "../src/shared/vietLai.js";

let dat = 0, hong = 0;
const la = (dk, ten) => { if (dk) dat++; else { hong++; console.log("  HỎNG:", ten); } };
const boCTSql = (s) => s.split(/\r?\n/).map((d) => d.replace(/--.*$/, "")).join("\n");
const boCTJs = (s) => s.replace(/\/\*[\s\S]*?\*\//g, "").split(/\r?\n/).filter((d) => !/^\s*\/\//.test(d)).join("\n");

const F = "supabase/migrations/258_viet_lai_bat_buoc.sql";
la(fs.existsSync(F), "có migration 258");
const m = fs.existsSync(F) ? boCTSql(fs.readFileSync(F, "utf8")) : "";
const ham = (ten) => {
  const i = m.indexOf(`function public.${ten}(`);
  if (i < 0) return "";
  const a = m.indexOf("$$", i), b = m.indexOf("$$", a + 2);
  return m.slice(i, b + 2);
};

/* ── 1. Luật chọn bài ── */
const chon = ham("_bai_can_viet_lai");
la(chon.includes(`'${KY_NANG_VIET.source}'`), "kỹ năng Viết: regex JS và SQL giống nhau");
la(new RegExp(`between 1 and ${SO_CAU_MO_TOI_DA}\\b`).test(chon) && /q\.type = 'open'/.test(chon), "số câu tự luận 1..2 ở cả hai bên");
la(/ghiAm/.test(chon), "bài ghi âm không thuộc luật (SQL)");

/* ── 2. Trạng thái ── */
la(/trang_thai text not null default 'xong'/.test(m), "dòng luyen_tap_luot cũ mặc định 'xong' (bài cũ giữ trạng thái xong)");
la(!/update\s+public\.luyen_tap_luot[^;]*set\s+trang_thai\s*=\s*'cho_viet_lai'/i.test(m), "không có lệnh nào đổi dòng cũ thành 'cho_viet_lai'");
const ghi = ham("ghi_luot_luyen_tap");
la(/case when public\._bai_can_viet_lai\(new\.exercise_id\) then 'cho_viet_lai' else 'xong' end/.test(ghi), "trigger ghi lượt bài viết là 'cho_viet_lai'");
/* Thân hàm còn lại phải là của 242 (phần cộng điểm nói không được rơi mất khi chép). */
const g242 = boCTSql(fs.readFileSync("supabase/migrations/242_luyen_tap_luot.sql", "utf8"));
const khoiNoi = (s) => { const a = s.indexOf("if la_noi then"), b = s.indexOf("end if;\n\n  insert", a); return s.slice(a, b).replace(/\s+/g, " "); };
la(khoiNoi(ghi).length > 100 && khoiNoi(ghi) === khoiNoi(g242), "ghi_luot_luyen_tap giữ nguyên phần điểm bài nói của 242");
const td = ham("tien_do_luyen_tap");
la(/where user_id = ai_xem and trang_thai = 'xong'/.test(td), "tien_do_luyen_tap chỉ đọc lượt 'xong'");
const vl = ham("_trg_pe_goi_y_viet_lai");
la(/coalesce\(new\.lan_thu, 0\) < 2/.test(vl), "chỉ phiếu bản sửa (lan_thu ≥ 2) mới làm bài xong");
la(/q\.type = 'open'/.test(vl) && /not exists/.test(vl) && /g\.lan_thu >= 2/.test(vl), "đòi MỌI câu tự luận của lượt có phiếu bản sửa");
la(/set trang_thai = 'xong'/.test(vl) && /a\.mode = 'practice'/.test(vl), "chỉ lượt Luyện tập (thi thử không đổi)");

/* ── 3. lan_thu do trigger điền ── */
const lan = ham("_trg_pe_goi_y_lan");
la(/new\.lan_thu := null/.test(lan) && /before insert on public\.pe_ai_goi_y/.test(m), "lan_thu tính lại trong trigger BEFORE INSERT, bỏ mọi giá trị gửi lên");
la(/g\.answer_id <> new\.answer_id/.test(lan) && /a\.mode = 'practice'/.test(lan), "lan_thu đếm câu trả lời KHÁC ở Luyện tập (chấm lại cùng bài giữ số)");
const chamPe = boCTJs(fs.readFileSync("supabase/functions/cham-pe/index.ts", "utf8"));
la(!/lan_thu/.test(chamPe), "cham-pe không tự gửi lan_thu");

/* ── 4. Mục loi_viet ── */
la(/new\.id::text \|\| ':' \|\| v_k/.test(vl) && /insert into public\.lich_on \(user_id, loai, ma, cau, han/.test(vl), "mục loi_viet chỉ mang mã phiếu:vị trí, cau rỗng");
la(!/ket_qua/.test(vl.slice(vl.indexOf("insert into public.lich_on"), vl.indexOf("on conflict"))), "không chép nội dung phiếu vào lich_on");
la(/v_hom_nay \+ 3/.test(vl), "hạn 3 ngày sau");
la(/between 1 and 160/.test(ham("_loi_viet_on_duoc")), "đoạn trích ≤ 160 ký tự");
const muc = ham("muc_on_hom_nay");
la(/_loi_viet_noi_dung\(v_uid, c\.ma\) - 'sua'/.test(muc), "muc_on_hom_nay bỏ `sua` khỏi mục loi_viet");
la(!/answer_key|explanation|evidence/.test(muc), "muc_on_hom_nay không trả đáp án câu hỏi");
const cham = ham("cham_loi_viet");
la(/auth\.uid\(\)/.test(cham) && /l\.user_id = v_uid and l\.loai = 'loi_viet'/.test(cham), "cham_loi_viet chỉ chấm mục của chính người gọi");
la(/revoke all on function public\.cham_loi_viet\(text, text, boolean\) from public, anon;/.test(m), "cham_loi_viet thu khỏi public, anon");
la(/g\.user_id = p_uid/.test(ham("_loi_viet_noi_dung")), "nội dung mục đọc từ phiếu của chính người đó");

/* ── 5. Màn hình ── */
const hub = boCTJs(fs.readFileSync("src/PracticeHub.jsx", "utf8"));
la(/if \(batBuocVietLai && res\) choGhiXong\.current = /.test(hub), "bản đầu: hoãn onFinish (không ghi lịch sử)");
la(/baiTiep && vietLaiDaXong &&/.test(hub), "chưa viết lại thì không có « Bài tiếp theo »");
la(/batBuoc=\{batBuocVietLai\}/.test(hub), "nhận xét AI biết bài thuộc vòng viết lại");
const lib = boCTJs(fs.readFileSync("src/shared/onHomNay.js", "utf8"));
const nhanh = lib.slice(lib.indexOf('m.loai === "loi_viet"'), lib.indexOf('m.loai === "the"'));
la(nhanh.length > 0 && !/\.sua\b/.test(nhanh), "trình duyệt không đọc `sua` của mục loi_viet trước khi chấm");
la(/rpc\("cham_loi_viet"/.test(lib), "mục loi_viet chấm ở máy chủ (cham_loi_viet)");
const man = boCTJs(fs.readFileSync("src/screens/student/OnHomNay.jsx", "utf8"));
const mlv = man.slice(man.indexOf("function MucLoiViet"), man.indexOf("function ganNoiDung"));
la(mlv.length > 0 && !/muc\.sua/.test(mlv), "màn ôn không có bản đúng trước khi chấm");
const pv = fs.readFileSync("src/preview.jsx", "utf8");
const pvMuc = pv.slice(pv.indexOf('loai: "loi_viet"'), pv.indexOf("\n", pv.indexOf('loai: "loi_viet"')));
la(pvMuc.length > 0 && !/sua:/.test(pvMuc), "fixture /preview.html không mang `sua` trong mục");

/* ── 6. Chạy lại logic ── */
const bai = (kyNang, soMo, ghiAm = false) => ({ kyNang, ghiAm, questions: [...Array(soMo)].map((_, i) => ({ id: `o${i}`, type: "open" })).concat([{ id: "q", type: "qcm" }]) });
la(canVietLai(bai("B1-PE-3", 1)) && canVietLai(bai("A2-PE-1", 2)), "bài Viết 1 hoặc 2 câu tự luận phải viết lại");
la(!canVietLai(bai("A2-PE-2", 6)), "bài 6 câu tự luận không áp (vượt hạn mức AI)");
la(!canVietLai(bai("B1-PO-3", 1)) && !canVietLai(bai("B2-PE-1", 1, true)) && !canVietLai(bai("TCF-PE-1", 1)) && !canVietLai(bai(undefined, 1)), "Nói, ghi âm, TCF, bài không nhãn: không áp");
const b2 = bai("B1-PE-4", 2);
la(trangThaiVietLai(b2, {}) === null && trangThaiVietLai(b2, { o0: 1 }) === null, "còn câu chưa chấm: chưa kết luận");
la(trangThaiVietLai(b2, { o0: 1, o1: 1 }) === "cho_viet_lai", "fixture bản đầu: chưa xong");
la(trangThaiVietLai(b2, { o0: 2, o1: 1 }) === "cho_viet_lai", "một câu còn bản đầu: chưa xong");
la(trangThaiVietLai(b2, { o0: 2, o1: 3 }) === "xong", "fixture bản sửa: xong");
la(trangThaiVietLai(b2, { o0: 2, o1: null }) === "khong_ro", "không đọc được số bản: cư xử như trước 258");

/* Mô phỏng máy chủ: lan_thu (_trg_pe_goi_y_lan) + điều kiện xong (_trg_pe_goi_y_viet_lai). */
function moPhong(phieu, cauMo) {
  const lanCua = new Map(); const luot = new Map();
  for (const p of phieu) {
    if (p.mode !== "practice") { p.lan = null; continue; }
    const cu = phieu.find((x) => x !== p && x.answer === p.answer && x.lan != null);
    p.lan = cu ? cu.lan : 1 + new Set(phieu.filter((x) => x.lan != null && x.q === p.q && x.mode === "practice" && x.answer !== p.answer).map((x) => x.answer)).size;
    lanCua.set(p.answer, p.lan);
    if (p.lan >= 2 && cauMo.every((q) => phieu.some((x) => x.attempt === p.attempt && x.q === q && x.lan >= 2))) luot.set(p.attempt, "xong");
  }
  return luot;
}
const ds1 = [{ attempt: "a1", answer: "s1", q: "o0", mode: "practice" }];
la(!moPhong(ds1, ["o0"]).size, "mô phỏng: chỉ bản đầu thì chưa xong");
const ds2 = [...ds1.map((x) => ({ ...x })), { attempt: "a1", answer: "s1", q: "o0", mode: "practice" }];
la(!moPhong(ds2, ["o0"]).size && ds2[1].lan === 1, "mô phỏng: bấm « Chấm lại » cùng bài không thành bản sửa");
const ds3 = [{ attempt: "a1", answer: "s1", q: "o0", mode: "practice" }, { attempt: "a2", answer: "s2", q: "o0", mode: "practice" }];
la(moPhong(ds3, ["o0"]).get("a2") === "xong" && ds3[1].lan === 2, "mô phỏng: bản sửa ở lượt sau thì xong");
const ds4 = [{ attempt: "e1", answer: "x1", q: "o0", mode: "exam" }, { attempt: "a1", answer: "s1", q: "o0", mode: "practice" }];
la(!moPhong(ds4, ["o0"]).size, "mô phỏng: phiếu thi thử không tính là bản đầu");

console.log(`check:vietlai: ${dat} đạt, ${hong} hỏng`);
process.exit(hong ? 1 : 0);
