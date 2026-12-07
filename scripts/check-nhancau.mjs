/* check:nhancau — nhãn câu hỏi (Phần E2, migration 265).
 *
 *  1. Danh sách điểm kiến thức: bản JS (diemKienThuc.js) = bản SQL (_diem_kien_thuc), mã duy nhất, bài
 *     « Học ngữ pháp » được trỏ tới có thật, bảng chép nhãn cũ (`cu`) JS = SQL, tên không « — ».
 *  2. Bảng khoá kín: RLS, thu quyền, không policy; mọi RPC đòi is_teacher(), không cấp anon; luu_nhan_cau
 *     kiểm mã bằng _diem_kien_thuc và tối đa 2 điểm; trạng thái 'duyet' đòi đủ nhãn (CHECK + hàm).
 *  3. Lô nhãn (scripts/nhan/lo*.json): đúng luật, và migration tương ứng đúng là bản sinh (không sửa tay),
 *     chỉ ghi dòng 'nhap' chưa do giáo viên sửa.
 *  4. Câu mới có dòng nháp (trigger). Màn duyệt dùng danh sách chung, không viết cứng mã. */
import fs from "node:fs";
import path from "node:path";
import { DIEM_KIEN_THUC, MA_DIEM, baiChoDiem, maTuNhanCu } from "../src/shared/diemKienThuc.js";
import { TAT_CA } from "../src/content/nguPhap/index.js";
import { kiemLoNhan, sqlLoNhan } from "./nhan/kiemLo.mjs";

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
const F = path.join(MIG, "265_nhan_cau.sql");
la(fs.existsSync(F), "có migration 265");
const m = boCTSql(doc(F));
const ham = (ten) => hamTrong(m, ten);

/* ── 1. Danh sách ── */
const maSql = [...(ham("_diem_kien_thuc").match(/'([a-z0-9-]+)'/g) ?? [])].map((x) => x.slice(1, -1));
la(maSql.length === DIEM_KIEN_THUC.length && maSql.every((x) => MA_DIEM.has(x)) && new Set(maSql).size === maSql.length,
  `danh sách SQL (${maSql.length}) khớp JS (${DIEM_KIEN_THUC.length})`);
la(MA_DIEM.size === DIEM_KIEN_THUC.length, "mã điểm kiến thức không trùng");
la(DIEM_KIEN_THUC.every((d) => /^(ng|tv|hieu|viet|noi)-[a-z0-9-]+$/.test(d.ma) && d.vi && d.fr && d.en), "mỗi mục có mã đúng khuôn và đủ ba thứ tiếng");
la(DIEM_KIEN_THUC.every((d) => ![d.vi, d.fr, d.en].some((t) => t.includes("—"))), "tên mục không có « — »");
const maBai = new Set(TAT_CA.map((b) => b.ma));
const thieuBai = DIEM_KIEN_THUC.flatMap((d) => (d.bai ?? []).filter((b) => !maBai.has(b)));
la(thieuBai.length === 0, "mọi bài được trỏ tới có trong Học ngữ pháp" + (thieuBai.length ? `: thiếu ${thieuBai.join(", ")}` : ""));
la(DIEM_KIEN_THUC.filter((d) => d.nhom === "ngu_phap").every((d) => d.bai?.length), "mọi điểm ngữ pháp trỏ ít nhất một bài");
la(baiChoDiem("ng-qua-khu", "B2") === "b2-temps-passe" && baiChoDiem("ng-subjonctif", "A2") === "b1-subjonctif-present"
  && baiChoDiem("ng-hien-tai", "C1") === "b1-present" && baiChoDiem("tv-nghia", "B1") === null, "baiChoDiem: cùng trình độ, gần nhất thấp hơn, thấp nhất, không bài");
// Nhãn cũ: mọi giá trị trong khối case của 265 phải khớp maTuNhanCu
const capCu = [...m.matchAll(/when '([a-z_]+)' then '([a-z-]+)'/g)];
la(capCu.length === 15 && capCu.every(([, cu, moi]) => maTuNhanCu(cu) === moi), `bảng chép nhãn cũ SQL khớp JS (${capCu.length} cặp)`);
const cuJs = DIEM_KIEN_THUC.flatMap((d) => d.cu ?? []);
la(cuJs.length === capCu.length, "mọi nhãn cũ trong JS có trong SQL");

/* ── 2. Khoá kín ── */
la(/alter table public\.nhan_cau enable row level security/.test(m), "nhan_cau bật RLS");
la(/revoke all on public\.nhan_cau from public, anon, authenticated/.test(m), "nhan_cau thu mọi quyền");
const sauNay = dsMig.filter((f) => parseInt(f) >= 265).map((f) => boCTSql(doc(path.join(MIG, f)))).join("\n");
la(!/create policy[^;]*on public\.nhan_cau(?![a-z_])/i.test(sauNay), "không policy nào trên nhan_cau");
la(!/grant[^;]*on (table )?public\.nhan_cau(?![a-z_])/i.test(sauNay), "không grant bảng nhan_cau");
for (const t of ["ds_bai_nhan_cau", "nhan_cau_cua_bai", "luu_nhan_cau", "duyet_nhan_cau_bai"]) {
  la(/if not public\.is_teacher\(\) then raise exception/.test(ham(t)), `${t} đòi giáo viên`);
  la(new RegExp(`revoke all on function public\\.${t}\\([^)]*\\) from public, anon;`).test(m), `${t} thu quyền anon`);
  la(!new RegExp(`grant execute on function public\\.${t}\\([^)]*\\) to [^;]*anon`).test(m), `${t} không cấp anon`);
}
for (const t of ["_diem_kien_thuc", "_ky_nang_bai", "_trg_nhan_cau_moi"]) {
  la(new RegExp(`revoke all on function public\\.${t}\\([^)]*\\) from public, anon, authenticated`).test(m), `${t} không ai gọi thẳng`);
}
const luu = ham("luu_nhan_cau");
la(/not d = any\(public\._diem_kien_thuc\(\)\)/.test(luu) && /SAI_DIEM/.test(luu), "luu_nhan_cau từ chối mã lạ");
la(/cardinality\(v_diem\) > 2/.test(luu), "luu_nhan_cau tối đa 2 điểm");
la(/p_trang_thai = 'duyet' and \(cardinality\(v_diem\) < 1 or p_ky_nang is null\)/.test(luu), "duyệt đòi đủ nhãn (hàm)");
la(/check \(trang_thai <> 'duyet' or \(cardinality\(diem\) between 1 and 2 and ky_nang is not null\)\)/.test(m), "duyệt đòi đủ nhãn (CHECK)");
la(/cardinality\(n\.diem\) between 1 and 2 and n\.ky_nang is not null/.test(ham("duyet_nhan_cau_bai")), "duyệt cả bài chỉ duyệt câu đủ nhãn");
la(/return jsonb_build_object\('question_id', v_n\.question_id/.test(luu), "luu_nhan_cau trả dòng vừa ghi");

/* ── 3. Lô nhãn ── */
const DIR = "scripts/nhan";
const lo = fs.readdirSync(DIR).filter((f) => /^lo\d+\.json$/.test(f));
for (const f of lo) {
  const d = JSON.parse(doc(path.join(DIR, f)));
  const loi = kiemLoNhan(d);
  la(loi.length === 0, `${f} đúng luật` + (loi.length ? `: ${loi.slice(0, 3).join("; ")}` : ""));
  const mig = dsMig.find((x) => x.endsWith(`_nhan_cau_${f.replace(".json", "")}.sql`));
  la(!!mig, `${f} có migration`);
  if (mig) {
    const so = parseInt(mig);
    la(doc(path.join(MIG, mig)).replace(/\r\n/g, "\n") === sqlLoNhan(d, f, so).sql, `${mig} đúng bản sinh (không sửa tay)`);
  }
}
for (const mig of dsMig.filter((x) => /_nhan_cau_lo\d+\.sql$/.test(x))) {
  const s = boCTSql(doc(path.join(MIG, mig)));
  la(/n\.trang_thai = 'nhap' and n\.nguon in \('may', 'nhan_cu', 'claude'\)/.test(s) && !/trang_thai\s*=\s*'duyet'/.test(s.replace(/n\.trang_thai = 'nhap'/, "")),
    `${mig} chỉ ghi nháp chưa do giáo viên sửa, không tự duyệt`);
}
// Luật lô tự kiểm (đã thử phá bằng dữ liệu giả)
la(kiemLoNhan({ ghi_chu: "x", cau: [{ id: "a", diem: ["ng-la"] }] }).length > 0, "luật lô bắt mã lạ");
la(kiemLoNhan({ ghi_chu: "x", cau: [{ id: "a", diem: ["tv-nghia", "ng-hien-tai", "ng-qua-khu"] }] }).length > 0, "luật lô bắt quá 2 điểm");
la(kiemLoNhan({ ghi_chu: "x", cau: [{ id: "a", diem: ["tv-nghia"], cap: "B2" }] }).length > 0, "luật lô bắt đổi trình độ không đánh dấu");
la(kiemLoNhan({ ghi_chu: "x", cau: [{ id: "a", diem: ["tv-nghia"] }] }).length === 0, "luật lô nhận lô hợp lệ");

/* ── 4. Câu mới + giao diện ── */
la(/create trigger nhan_cau_moi after insert on public\.questions/.test(m) && /on conflict \(question_id\) do nothing/.test(ham("_trg_nhan_cau_moi")),
  "câu mới có dòng nháp, không đè");
const man = boCTJs(doc("src/screens/teacher/DuyetNhanCau.jsx"));
la(/DIEM_KIEN_THUC/.test(man) && !/"(ng|tv|hieu|viet|noi)-[a-z-]+"/.test(man), "màn duyệt lấy danh sách chung, không viết cứng mã");
la(!/from\("nhan_cau"\)/.test(boCTJs(doc("src/shared/nhanCauDuLieu.js")) + man), "trình duyệt không đọc thẳng bảng");
la(/"\/professeur\/nhan-cau"/.test(doc("src/layout/navItems.js")) && /path="\/professeur\/nhan-cau"/.test(doc("src/App.jsx")), "có mục menu và route");

console.log(`check:nhancau: ${dat} đạt, ${hong} hỏng`);
if (hong) process.exit(1);
