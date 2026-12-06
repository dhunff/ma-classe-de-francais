import { supabase } from "../storageShim.js";
import { load } from "./storage.js";

/* Tiến độ Luyện tập { [exId]: { best, max, tries, at } } (06/12, Phần A bước 4, migration 242).
 *
 * Nguồn chính: RPC tien_do_luyen_tap, gộp từ bảng luyen_tap_luot (máy chủ ghi khi nộp bài,
 * học sinh không sửa được). Đo 06/12 trước khi chuyển: 25 người, 248 mục khớp blob tuyệt đối
 * (check:tiendo).
 *
 * Nhánh lùi: blob p:mcf-ph-<tên> (gắn theo TÊN), chỉ khi RPC hỏng. PracticeHub vẫn ghi blob
 * sau mỗi lần nộp để nhánh lùi còn dùng được; đừng gỡ phần ghi đó trước khi bỏ hẳn nhánh lùi.
 *
 * userId: xem tiến độ NGƯỜI KHÁC (chỉ giáo viên, máy chủ kiểm). Bỏ trống = chính mình. */
export async function docTienDo({ name = "", userId = null } = {}) {
  try {
    const { data, error } = await supabase.rpc("tien_do_luyen_tap", userId ? { p_user: userId } : {});
    if (!error && data && typeof data === "object" && !Array.isArray(data)) return data;
    if (error) console.warn("[tienDo] RPC hỏng, lùi về blob:", error.message);
  } catch (e) {
    console.warn("[tienDo] RPC hỏng, lùi về blob:", e?.message ?? e);
  }
  if (!name) return {};
  const raw = await load(`mcf-ph-${name}`, {}, false).catch(() => ({}));
  return raw && typeof raw === "object" ? raw : {};
}
