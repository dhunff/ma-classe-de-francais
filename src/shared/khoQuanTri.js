import { supabase } from "../storageShim.js";
import { fromRows } from "./exerciseMap.js";
import { loadPracticeNhe } from "./exerciseStore.js";

/* Kho Luyện thi khi QUẢN TRỊ xem góc nhìn học viên (28/12, chủ dự án): kho luyện tập, thêm bài giáo trình còn nháp (kho
   `assignment`, tên có « [NHÁP] ») và bài của giáo trình chưa phát hành, để duyệt ngay trên màn học viên. Học viên không
   đi qua đây. Câu hỏi lấy kèm theo từng nhóm bài: đếm tổng số câu qua RLS vượt giới hạn thời gian của máy chủ. */
const NHOM = 500;
const trang = (tu, opts) => supabase.from("exercises").select("*, questions(id, exercise_id, ord, type)", opts)
  .or("store.eq.practice,meta->giaoTrinh.not.is.null")
  .order("created_at", { ascending: true }).order("id", { ascending: true }).range(tu, tu + NHOM - 1);
async function docTrang(tu, opts) {
  let r = await trang(tu, opts);
  if (r.error) r = await trang(tu, opts);
  if (r.error) throw r.error;
  return r;
}

/* Bản nhẹ như loadPracticeNhe: câu hỏi chỉ có mã và loại, mở bài mới tải đủ. */
export async function docKhoQuanTri() {
  const dau = await docTrang(0, { count: "exact" });
  const sau = [];
  for (let tu = NHOM; tu < (dau.count ?? 0); tu += NHOM) sau.push(docTrang(tu));
  const bai = [dau, ...(await Promise.all(sau))].flatMap((r) => r.data);
  const cau = bai.flatMap((e) => e.questions).sort((a, b) => a.ord - b.ord).map((q) => ({ ...q, payload: { __nhe: true } }));
  return fromRows(bai.map(({ questions: _, ...e }) => e), cau).map((e) => ({ ...e, __nhe: true }));
}

let nho = null;
export async function loadKhoHoc({ moHet = false, ...tuyChon } = {}) {
  if (!moHet) return loadPracticeNhe(tuyChon);
  if (!nho || tuyChon.moi) nho = docKhoQuanTri();
  try {
    return await nho;
  } catch (e) {
    nho = null;
    console.error("[khoQuanTri] không đọc được kho quản trị, dùng kho học viên:", e?.message ?? e);
    return loadPracticeNhe(tuyChon);
  }
}
