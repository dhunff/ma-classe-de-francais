import { supabase } from "../storageShim.js";

/* Sự kiện học tập (06/12, Phần A bước 3, migration 240).
 *
 * Gom vào hàng đợi, gửi theo lô qua RPC `ghi_su_kien`: mỗi 10 giây, hoặc khi đủ
 * 20 sự kiện, hoặc khi tab bị ẩn (người dùng chuyển tab, đóng máy). Máy chủ trả
 * biên nhận { ghi, bo }; đối chiếu để biết lô có tới không (bài học migration 091).
 *
 * Lỗi thì BỎ QUA IM LẶNG: đây là đo lường, không được làm hỏng việc học. Khách
 * chưa đăng nhập: không ghi (máy chủ cũng từ chối).
 *
 * du_lieu chỉ chứa số đếm, mã ngắn. KHÔNG bao giờ đưa chữ học sinh gõ vào đây.
 *
 * `datBaiDangMo(id)` đặt ngữ cảnh: sự kiện không ghi exercise_id (ví dụ trình phát
 * audio dùng chung) tự mang bài đang mở. */

export const LOAI_SU_KIEN = ["mo_bai", "nop_bai", "bo_bai", "nghe_audio", "xem_goi_y", "xem_loi_giai"];
const MOI_LO = 20;
const CHU_KY_MS = 10000;
const TOI_DA_HANG = 200;

let hang = [];
let hen = null;
let dangGui = false;
let baiDangMo = null;
let daGan = false;
/* Hàm chưa có trên máy chủ (chưa db push 240): tắt cho tới khi tải lại trang, đừng gọi 404 mỗi 10 giây. */
let tat = false;
export const bienNhanCuoi = { current: null };

export function datBaiDangMo(id) { baiDangMo = id ? String(id) : null; }

function ganNghe() {
  if (daGan || typeof document === "undefined") return;
  daGan = true;
  document.addEventListener("visibilitychange", () => { if (document.hidden) guiNgay(); });
  window.addEventListener("pagehide", () => guiNgay());
}

export function ghiSuKien(loai, { exerciseId, questionId, attemptId, duLieu } = {}) {
  if (tat || !LOAI_SU_KIEN.includes(loai)) return;
  ganNghe();
  const ex = exerciseId ?? baiDangMo;
  hang.push({
    loai,
    exercise_id: ex ? String(ex) : null,
    question_id: questionId != null ? String(questionId) : null,
    attempt_id: attemptId || null,
    du_lieu: duLieu && typeof duLieu === "object" ? duLieu : {},
    luc: new Date().toISOString(),
  });
  if (hang.length > TOI_DA_HANG) hang = hang.slice(-TOI_DA_HANG);
  if (hang.length >= MOI_LO) guiNgay();
  else if (!hen) hen = setTimeout(guiNgay, CHU_KY_MS);
}

export async function guiNgay() {
  if (hen) { clearTimeout(hen); hen = null; }
  if (dangGui || !hang.length) return;
  dangGui = true;
  try {
    const { data: s } = await supabase.auth.getSession();
    if (!s?.session) { hang = []; return; }          // khách: không ghi
    while (hang.length) {
      const lo = hang.slice(0, 50);
      const { data, error } = await supabase.rpc("ghi_su_kien", { p_ds: lo });
      hang = hang.slice(lo.length);                    // hỏng cũng bỏ, không gửi lại vô hạn
      bienNhanCuoi.current = error ? { loi: error.message } : data;
      if (error) { if (error.code === "PGRST202" || error.code === "42883") { tat = true; hang = []; } break; }
    }
  } catch { hang = []; }
  finally { dangGui = false; }
}
