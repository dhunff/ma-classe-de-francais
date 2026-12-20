/* npm run check:chiso — chỉ số học sinh cho giáo viên (06/12, Phần A bước 6, migration 247).
 *  1. _thang_pe ở SQL khớp thang Viết chuẩn delfGrille.js (mã tiêu chí VÀ điểm tối đa): lệch là
 *     N1 quy sai tỉ lệ, im lặng.
 *  2. Luật « chưa đủ dữ liệu »: SQL chỉ dựng gia_tri trong _chi_so_o; _chi_so_o trả không có
 *     gia_tri khi dưới ngưỡng (chạy lại logic bằng JS); giaTri() phía giao diện cũng chặn.
 *  3. Ngưỡng ở SQL khớp bản phân tích (4 tuần cho H1, 30 câu cho H4); ngưỡng giây của H4 có
 *     chú thích « giả định ».
 *  4. Chỉ giáo viên: chi_so_hoc_sinh kiểm is_teacher() trước mọi thứ; hàm tính bên trong
 *     không cấp cho anon/authenticated; component không màn học sinh nào import (Q3).
 *  5. HoSoHocTap.jsx không đọc gia_tri trực tiếp; T1, T2 trả « chờ Phần E ».
 *  6. Fixture /preview.html có cả hai trạng thái, và ô dưới ngưỡng không mang gia_tri. */
import fs from "node:fs";
import path from "node:path";
import { GRILLE } from "../src/screens/exam/delfGrille.js";
import { giaTri, mucH1, mucT6, datPhanDelf } from "../src/shared/chiSo.js";

let pass = 0, fail = 0;
const la = (dk, ten) => { if (dk) pass++; else { fail++; console.log(`  ✗ ${ten}`); } };

const boChuThichSql = (s) => s.split(/\r?\n/).map((d) => d.replace(/--.*$/, "")).join("\n");
const boChuThichJs = (s) => s.replace(/\/\*[\s\S]*?\*\//g, "").split(/\r?\n/).filter((d) => !/^\s*\/\//.test(d)).join("\n")
  .replace(/\{\s*\}/g, "{}");
const SQL_GOC = fs.readFileSync("supabase/migrations/247_chi_so_hoc_sinh.sql", "utf8");
const sql = boChuThichSql(SQL_GOC);
const than = (ten) => {
  const i = sql.indexOf(`function public.${ten}(`);
  if (i < 0) return "";
  const a = sql.indexOf("$$", i), b = sql.indexOf("$$", a + 2);
  return sql.slice(a + 2, b);
};

// 1. _thang_pe ↔ delfGrille ---------------------------------------------------
/* 20/12: _thang_pe có thể được định nghĩa lại ở migration sau 247 (296: thang Viết A1 mới): đọc bản MỚI NHẤT. */
const tepThangPe = fs.readdirSync("supabase/migrations").filter((f) => /^\d+_.*\.sql$/.test(f)
  && fs.readFileSync(`supabase/migrations/${f}`, "utf8").includes("function public._thang_pe(")).sort().pop();
const sqlPe = boChuThichSql(fs.readFileSync(`supabase/migrations/${tepThangPe}`, "utf8"));
const thangPe = (() => { const i = sqlPe.indexOf("function public._thang_pe("); const x = sqlPe.indexOf("$", i), y = sqlPe.indexOf("$", x + 2); return sqlPe.slice(x + 2, y); })();
for (const cap of ["A1", "A2", "B1", "B2", "C1"]) {
  const m = thangPe.match(new RegExp(`when '${cap}' then '([^']*)'`));
  const sqlObj = m ? JSON.parse(m[1]) : null;
  const jsObj = Object.fromEntries((GRILLE[cap]?.criteres ?? []).map((c) => [c.id, c.max]));
  la(sqlObj && JSON.stringify(sqlObj) === JSON.stringify(jsObj),
    `_thang_pe('${cap}') khớp delfGrille.js\n      SQL: ${JSON.stringify(sqlObj)}\n      JS : ${JSON.stringify(jsObj)}`);
}

// 2. gia_tri chỉ dựng trong _chi_so_o -------------------------------------------
const oBody = than("_chi_so_o");
la(/'gia_tri'/.test(oBody), "_chi_so_o dựng gia_tri");
const ngoaiO = sql.replace(oBody, "");
la(!/'gia_tri'/.test(ngoaiO), "không có 'gia_tri' nào được dựng ngoài _chi_so_o");
la(/when\s+coalesce\(p_so_mau,\s*0\)\s*<\s*p_nguong/.test(oBody) && /'chua_du_du_lieu'/.test(oBody),
  "_chi_so_o: nhánh dưới ngưỡng là nhánh đầu và trả chua_du_du_lieu");
// Nhánh dưới ngưỡng không được nhắc tới gia_tri (cắt tới « else »).
const nhanDuoi = oBody.slice(oBody.indexOf("when"), oBody.indexOf("else"));
la(!/'gia_tri'/.test(nhanDuoi),"_chi_so_o: nhánh dưới ngưỡng không mang gia_tri");
// Mọi ô chỉ số trong kết quả (h1, h3, h4, n1, n2, n3, t6) đi qua _chi_so_o.
for (const v of ["v_h1", "v_h3_thi", "v_h3_lt", "v_h4", "v_n1", "v_n2", "v_n3"]) {
  la(new RegExp(`${v}\\s*:=\\s*public\\._chi_so_o\\(`).test(sql), `${v} gán qua _chi_so_o`);
}
la(/jsonb_object_agg\(kn,\s*public\._chi_so_o\(/.test(sql), "t6: mỗi kỹ năng qua _chi_so_o");
// giaTri() phía giao diện
la(giaTri({ trang_thai: "chua_du_du_lieu", so_mau: 3, nguong: 30, gia_tri: { ti_le: 0.5 } }) === null,
  "giaTri() trả null cho ô chua_du_du_lieu kể cả khi lỡ có gia_tri");
la(giaTri({ trang_thai: "du", so_mau: 30, nguong: 30, gia_tri: { ti_le: 0.5 } })?.ti_le === 0.5, "giaTri() trả giá trị khi đủ mẫu");
la(giaTri({ trang_thai: "cho_phan_e" }) === null && giaTri(null) === null, "giaTri() trả null cho cho_phan_e và null");
// Mức diễn giải
la(mucH1({ ngay_moi_tuan: 4, theo_tuan: [4, 4, 4, 4] }) === "deu", "H1: 4 ngày/tuần là đều");
la(mucH1({ ngay_moi_tuan: 2.5, theo_tuan: [5, 5, 0, 0] }) === "ngung", "H1: hai tuần gần nhất 0 ngày là ngừng");
la(mucT6({ ti_le: 0.95 }) === "de" && mucT6({ ti_le: 0.55 }) === "kho" && mucT6({ ti_le: 0.85 }) === "vua", "T6: dễ / khó / vừa");
la(datPhanDelf({ ky_thi: "B1", diem: 4.5, toi_da: 25 }) === false && datPhanDelf({ ky_thi: "B1", diem: 5, toi_da: 25 }) === true
  && datPhanDelf({ ky_thi: "TCF_TP", diem: 3, toi_da: 20 }) === null, "N3: ngưỡng phần DELF 5/25, TCF không có ngưỡng phần");

// 3. Ngưỡng ↔ bản phân tích -------------------------------------------------------
const ng = JSON.parse(than("_chi_so_nguong").match(/'(\{[\s\S]*?\})'/)[1]);
const doc = fs.readFileSync("docs/phan-tich-A-muc-tieu.md", "utf8");
const docH1 = doc.match(/\*\*(\d+) tuần có dữ liệu\*\* cho H1/)?.[1];
const docH4 = doc.match(/\*\*≥ (\d+) câu trả lời có thời gian\*\* cho H4/)?.[1];
la(docH1 && Number(docH1) === ng.h1_tuan, `ngưỡng H1 khớp bản phân tích (SQL ${ng.h1_tuan}, tài liệu ${docH1})`);
la(docH4 && Number(docH4) === ng.h4_cau, `ngưỡng H4 khớp bản phân tích (SQL ${ng.h4_cau}, tài liệu ${docH4})`);
for (const k of ["h3_luot", "n3_buoi", "n12_phieu", "t6_cau", "h4_ms_voi"]) la(Number.isInteger(ng[k]) && ng[k] > 0, `ngưỡng ${k} là số nguyên dương`);
la(/h4_ms_voi[^\n]*GIẢ ĐỊNH/i.test(SQL_GOC), "ngưỡng giây của H4 có chú thích « giả định »");
for (const k of Object.keys(ng)) la(doc.includes(`\`${k}\``), `bản phân tích ghi ngưỡng \`${k}\``);

// 4. Chỉ giáo viên -----------------------------------------------------------------
const cuaVao = than("chi_so_hoc_sinh");
const iGv = cuaVao.indexOf("is_teacher()"), iTinh = cuaVao.indexOf("_chi_so_tinh(");
la(iGv >= 0 && iTinh > iGv, "chi_so_hoc_sinh kiểm is_teacher() TRƯỚC khi tính");
la(/raise exception 'CHI_GIAO_VIEN' using errcode = '42501'/.test(cuaVao), "không phải giáo viên thì 42501");
la(/function public\.chi_so_hoc_sinh\(p_user uuid\)[\s\S]*?security definer/.test(sql), "chi_so_hoc_sinh là security definer");
for (const f of ["_chi_so_nguong()", "_chi_so_o(int, int, jsonb)", "_thang_pe(text)", "_ky_nang_bai(text[])", "_chi_so_tinh(uuid)", "chi_so_hoc_sinh(uuid)"]) {
  la(sql.includes(`revoke all on function public.${f} from public, anon, authenticated;`), `thu quyền ${f} khỏi public, anon, authenticated`);
}
la(!/grant execute on function public\._/.test(sql), "không cấp execute cho hàm nội bộ nào");
la(/grant execute on function public\.chi_so_hoc_sinh\(uuid\) to authenticated;/.test(sql), "cấp chi_so_hoc_sinh cho authenticated (is_teacher() lọc bên trong)");

const tep = [];
const duyet = (d) => { for (const f of fs.readdirSync(d, { withFileTypes: true })) {
  const p = path.join(d, f.name).split(path.sep).join("/");
  if (f.isDirectory()) duyet(p); else if (/\.(jsx?|mjs)$/.test(f.name)) tep.push(p);
} };
duyet("src");
const nhap = tep.filter((p) => /from\s+["'][^"']*HoSoHocTap(\.jsx)?["']/.test(fs.readFileSync(p, "utf8")));
const choPhep = new Set(["src/screens/teacher/TeacherScreens.jsx", "src/preview.jsx"]);
la(nhap.length > 0 && nhap.every((p) => choPhep.has(p)), `chỉ màn giáo viên và trang xem thử import HoSoHocTap (đang: ${nhap.join(", ")})`);
const goiRpc = tep.filter((p) => fs.readFileSync(p, "utf8").includes('"chi_so_hoc_sinh"'));
la(goiRpc.length === 1 && goiRpc[0] === "src/screens/teacher/HoSoHocTap.jsx", `chỉ HoSoHocTap gọi RPC chi_so_hoc_sinh (đang: ${goiRpc.join(", ")})`);

// 4b. Tên cột tạm không trùng biến plpgsql (06/12: « as r » trùng biến bản ghi r → 42702 lúc chạy,
//     không lỗi lúc tạo hàm nên db push vẫn xanh).
const tinh = than("_chi_so_tinh");
const khai = tinh.slice(tinh.indexOf("declare"), tinh.indexOf("begin"));
const bien = [...khai.matchAll(/(?:^|[\s,;])([a-z_][a-z0-9_]*)\s+(?:jsonb|date|int|numeric|boolean|record|text|uuid)\b/g)].map((m) => m[1]);
la(bien.includes("r") && bien.includes("v_ng"), `đọc được danh sách biến (${bien.length})`);
const biDanh = [...tinh.matchAll(/\bas\s+([a-z_][a-z0-9_]*)/g)].map((m) => m[1]);
const trung = biDanh.filter((a) => bien.includes(a));
la(trung.length === 0, `không cột tạm nào trùng tên biến plpgsql (trùng: ${[...new Set(trung)].join(", ")})`);
// Bản đang chạy = migration số LỚN NHẤT có định nghĩa _chi_so_tinh.
const tepTinh = fs.readdirSync("supabase/migrations").filter((f) => /^\d+_.*\.sql$/.test(f) && f !== "247_chi_so_hoc_sinh.sql"
  && fs.readFileSync(`supabase/migrations/${f}`, "utf8").includes("function public._chi_so_tinh(")).sort().pop();
const s249 = boChuThichSql(fs.readFileSync(`supabase/migrations/${tepTinh}`, "utf8"));
const t249 = s249.slice(s249.indexOf("$$", s249.indexOf("function public._chi_so_tinh(")) + 2);
la(t249.slice(0, t249.indexOf("$$")).trim() === tinh.trim(), `_chi_so_tinh ở ${tepTinh} giống hệt 247 (bản đang chạy = bản bộ kiểm đọc)`);

// 4b'. Phần B (06/12, 251): chỉ số không đọc dữ liệu học sinh tự sửa được.
//     H1 đọc ngay_hoc (trigger), không đọc daily_activity (RPC tự khai); N3 phần Nói bỏ điểm tự chấm.
la(!/daily_activity/.test(tinh) && /from public\.ngay_hoc where user_id = p_user/.test(tinh), "H1 đọc ngay_hoc, không đọc daily_activity");
const khoiPO = tinh.slice(tinh.indexOf("elsif r.code = 'PO' then"), tinh.indexOf("elsif r.code = 'PE' then"));
la(/nguon in \('ai', 'giao_vien'\)/.test(khoiPO) && !/tu_cham/.test(khoiPO.replace(/nguon in \('ai', 'giao_vien'\)/g, "")),
  "N3 phần Nói chỉ lấy điểm nguồn ai/giao_vien (không lấy tự chấm)");
la(/ai_goi_y->'diem'/.test(khoiPO), "N3 phần Nói lùi về điểm tiêu chí AI khi học sinh đã tự chấm đè");

// 4c. Khuôn nguồn: N2 đọc ai_goi_y->'diem' vì cham-po ghi điểm tiêu chí vào khoá « diem »;
//     N1 đọc ket_qua->'tieu_chi' vì goiYPE.js ghi vào « tieu_chi ». (06/12: bản đầu đọc cấp ngoài.)
const chamPo = fs.readFileSync("supabase/functions/cham-po/index.ts", "utf8");
la(/const goiY = \{\s*diem: /.test(chamPo) && /ai_goi_y->'diem' as tc/.test(tinh), "N2 đọc po_cham.ai_goi_y->'diem', khớp khuôn cham-po ghi");
la(/tieu_chi\[c\.id\] = \{/.test(fs.readFileSync("supabase/functions/_shared/goiYPE.js", "utf8")) && /ket_qua->'tieu_chi' as tc/.test(tinh),
  "N1 đọc pe_ai_goi_y.ket_qua->'tieu_chi', khớp khuôn goiYPE.js");

// 5. Component -------------------------------------------------------------------
const comp = boChuThichJs(fs.readFileSync("src/screens/teacher/HoSoHocTap.jsx", "utf8"));
la(!/gia_tri/.test(comp), "HoSoHocTap.jsx không đọc gia_tri trực tiếp (phải qua giaTri())");
la(/giaTri\(o\)/.test(comp), "ô chỉ số đọc giá trị qua giaTri(o)");
for (const k of ["t1", "t2"]) la(new RegExp(`'${k}', jsonb_build_object\\('trang_thai', 'cho_phan_e'\\)`).test(sql), `${k.toUpperCase()} trả cho_phan_e`);
la(/choPhanE\(o\)/.test(comp), "giao diện có nhánh « chờ Phần E »");

// 6. Fixture /preview.html ---------------------------------------------------------
const pv = fs.readFileSync("src/preview.jsx", "utf8");
const fx = pv.match(/const CHI_SO_MAU = \{([\s\S]*?)\n\};/)?.[1] ?? "";
la(/HoSoHocTap duLieu=\{CHI_SO_MAU\}/.test(pv), "trang xem thử dựng HoSoHocTap bằng CHI_SO_MAU");
la(/"chua_du_du_lieu"/.test(fx) && /"du"/.test(fx) && /"cho_phan_e"/.test(fx), "fixture có đủ ba trạng thái");
const dongChuaDu = fx.split(/\r?\n/).filter((d) => d.includes('"chua_du_du_lieu"'));
la(dongChuaDu.length > 0 && dongChuaDu.every((d) => !d.includes("gia_tri")), "ô chua_du_du_lieu trong fixture không mang gia_tri (giống máy chủ)");

console.log(`\ncheck:chiso — ${pass} đạt, ${fail} hỏng`);
process.exit(fail ? 1 : 0);
