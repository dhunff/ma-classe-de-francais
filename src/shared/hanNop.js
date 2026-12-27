/* Hạn nộp bài lớp giao, đếm ngược (27/12). Hàm thuần để check:kenhgv chạy thật.
 * Làm tròn XUỐNG: còn 47 giờ là « còn 1 ngày », nói dư giờ thì học viên nộp muộn. */
export function conLai(due, luc = Date.now()) {
  const ms = new Date(due).getTime() - luc;
  if (!(ms > 0)) return { loai: "qua" };
  const gio = Math.floor(ms / 36e5);
  if (gio < 1) return { loai: "phut", n: Math.max(1, Math.floor(ms / 6e4)) };
  return gio < 24 ? { loai: "gio", n: gio } : { loai: "ngay", n: Math.floor(gio / 24) };
}

/* Điểm học viên thấy ở bài đã nộp. Có điểm từng phần (334) thì dùng nó, máy chủ cũ thì lùi về điểm chung.
 * `kieu`: ai = AI chấm, may = máy so đáp án, ghi = điểm Viết, Nói không do AI (tự chấm hoặc quản trị chấm lại). */
export function diemHien(b) {
  const phan = (b.phan ?? []).filter((p) => p.diem != null && p.tong > 0);
  if (phan.length) return phan.map((p) => ({ ...p, kieu: p.ai ? "ai" : ["PE", "PO"].includes(p.code) ? "ghi" : "may" }));
  return b.tt?.diem != null && b.tt.tong > 0 ? [{ code: null, diem: b.tt.diem, tong: b.tt.tong, kieu: "may" }] : [];
}
