/* Luật thuần cho lô nhãn (dùng chung cho sinh-sql.mjs và check:nhancau). */
import path from "node:path";
import { MA_DIEM, SO_DIEM_TOI_DA } from "../../src/shared/diemKienThuc.js";

const CAP = new Set(["A0", "A1", "A2", "B1", "B2", "C1", "C2"]);

/* Danh sách lỗi (rỗng = hợp lệ). */
export function kiemLoNhan(lo) {
  const loi = [];
  if (!lo || typeof lo.ghi_chu !== "string" || !Array.isArray(lo.cau)) return ["sai khuôn lô"];
  if (lo.ghi_chu.includes("—")) loi.push("ghi_chu có « — »");
  const thay = new Set();
  for (const c of lo.cau) {
    const id = c?.id;
    if (!id || typeof id !== "string") { loi.push("câu thiếu id"); continue; }
    if (thay.has(id)) loi.push(`${id}: trùng id`);
    thay.add(id);
    if (!Array.isArray(c.diem) || c.diem.length < 1 || c.diem.length > SO_DIEM_TOI_DA) loi.push(`${id}: cần 1 đến ${SO_DIEM_TOI_DA} điểm`);
    else {
      for (const d of c.diem) if (!MA_DIEM.has(d)) loi.push(`${id}: mã lạ ${d}`);
      if (new Set(c.diem).size !== c.diem.length) loi.push(`${id}: điểm trùng`);
    }
    if (c.cap != null && !CAP.has(c.cap)) loi.push(`${id}: trình độ lạ ${c.cap}`);
    if (c.lech && !c.ghi_chu) loi.push(`${id}: lệch trình độ mà không ghi lý do`);
    if (c.cap != null && !c.lech) loi.push(`${id}: đổi trình độ mà không đánh dấu lệch`);
    if (c.ghi_chu != null && (String(c.ghi_chu).length > 300 || String(c.ghi_chu).includes("—"))) loi.push(`${id}: ghi_chu quá dài hoặc có « — »`);
  }
  return loi;
}

/* SQL của một lô: chỉ ghi dòng còn 'nhap' và chưa được giáo viên sửa. */
export function sqlLoNhan(lo, tepTen, soMig) {
  const q = (s) => (s == null ? "null" : "'" + String(s).replace(/'/g, "''") + "'");
  const dong = lo.cau.map((c) =>
    `  (${q(c.id)}, array[${c.diem.map(q).join(", ")}]::text[], ${q(c.cap ?? null)}, ${c.lech ? "true" : "false"}, ${q(c.ghi_chu ?? null)})`);
  const ten = path.basename(tepTen, ".json");
  return {
    ten: `${soMig}_nhan_cau_${ten.replace(/-/g, "_")}.sql`,
    sql: `-- ${soMig} · Nhãn NHÁP ${ten} (sinh bởi scripts/nhan/sinh-sql.mjs từ ${tepTen}). Đừng sửa tay.
-- ${lo.ghi_chu}
-- Trạng thái vẫn 'nhap': chưa dùng cho học sinh tới khi giáo viên duyệt ở /professeur/nhan-cau.
-- Chỉ ghi dòng chưa được giáo viên sửa hay duyệt.
update public.nhan_cau n set
  diem = v.diem, cap = coalesce(v.cap, n.cap), cap_lech = v.lech, ghi_chu = v.ghi_chu, nguon = 'claude', cap_nhat = now()
from (values
${dong.join(",\n")}
) v(question_id, diem, cap, lech, ghi_chu)
where n.question_id = v.question_id and n.trang_thai = 'nhap' and n.nguon in ('may', 'nhan_cu', 'claude');
`,
  };
}
