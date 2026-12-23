import { supabase } from "../storageShim.js";
import { questionFromRow } from "./exerciseMap.js";
import { SO_MUC_PHIEN, LOAI_CAU_ON, NUT_THE, xepXenKe } from "./onHomNayLuat.js";

export { SO_MUC_PHIEN, LOAI_CAU_ON, NUT_THE, xepXenKe };

/* « Ôn hôm nay » (06/12, Phần D chặng 2; migration 252, 253; docs/phan-tich-C-nguyen-tac.md L1, L2, L3, L7, L10).
 *
 * Danh sách mục đến hạn tính ở MÁY CHỦ (muc_on_hom_nay). Màn hình KHÔNG đọc bảng lich_on.
 * Câu hỏi ('cau') chấm ở Edge Function cham-on-tap (đáp án không có ở trình duyệt, L1); câu ngữ
 * pháp chấm tại chỗ bằng content/nguPhap/cham.js rồi báo qua cham_muc_on (từ chặng 4; trước đó qua
 * ghi_cau_ngu_phap); thẻ Flashcard báo qua cham_muc_on (SM-2 tính ở máy chủ). */

/* { muc: [...], conNua } | null khi lỗi. Mục 'cau' được chuẩn hoá về dạng questionFromRow. */
export async function docMucOnHomNay(n = SO_MUC_PHIEN) {
  const { data, error } = await supabase.rpc("muc_on_hom_nay", { p_gioi_han: n });
  if (error || !data?.ok) return null;
  return { muc: (data.muc ?? []).map(chuanHoaMuc).filter(Boolean), conNua: !!data.con_nua };
}

export function chuanHoaMuc(m) {
  if (!m || !m.loai) return null;
  if (m.loai === "cau") {
    if (!LOAI_CAU_ON.includes(m.type)) return null;
    return {
      loai: "cau", ma: m.ma, han: m.han,
      cau: questionFromRow({ id: m.ma, type: m.type, prompt: m.prompt, payload: m.payload, point_gram: m.point_gram }),
      bai: { id: m.exercise_id, title: m.title, level: m.level, kyNang: m.ky_nang, kyNangNho: m.ky_nang_nho,
             audioUrl: m.audio_url || "", readingText: m.reading_text || "", imageUrl: m.image_url || "" },
      nhom: m.point_gram || m.ky_nang_nho || m.exercise_id,
    };
  }
  if (m.loai === "ngu_phap") return { loai: "ngu_phap", ma: m.ma, cauGoc: m.cau, han: m.han, nhom: `np:${m.ma}` };
  /* Lỗi còn lại sau khi viết lại (07/12, Phần D chặng 5, migration 258): đoạn sai + lời giải thích. Bản đúng
     (`sua`) KHÔNG có ở đây: máy chủ chỉ trả nó sau khi chấm (cham_loi_viet), như đáp án câu hỏi (L1). */
  if (m.loai === "loi_viet") {
    if (!m.trich) return null;
    return { loai: "loi_viet", ma: m.ma, han: m.han, trich: m.trich, giaiThich: m.giai_thich ?? "", loaiLoi: m.loai_loi ?? "", nhom: `lv:${m.loai_loi ?? ""}` };
  }
  if (m.loai === "the" || m.loai === "so_tu") {
    return { loai: m.loai, ma: m.ma, han: m.han, truoc: m.front ?? "", sau: m.back ?? "", viDu: m.vi_du ?? m.ghi_chu ?? "", phienAm: m.phien_am ?? "", nhom: "the" };
  }
  return null;
}

/* Chấm một câu hỏi. khongNho = học sinh bấm « Không nhớ » (ghi là sai, nhận đáp án + lời giải).
 * Trả { correct, explanation, expected } | null khi không chấm được (màn hình cho thử lại, không bịa). */
export async function chamCauOn(qid, traLoi, khongNho = false) {
  const body = { answers: { [qid]: khongNho ? null : traLoi }, che_do: "on_hom_nay", ...(khongNho ? { khong_nho: [qid] } : {}) };
  const { data, error } = await supabase.functions.invoke("cham-on-tap", { body });
  const r = data?.results?.[qid];
  if (error || !r || !r.graded) return null;
  return { correct: !!r.correct, explanation: r.explanation || "", expected: r.expected ?? null };
}

/* Thẻ: SM-2 ở máy chủ. Đối chiếu biên nhận (bài học 091): không có so_dong = 1 thì coi như chưa lưu. */
export async function chamThe(loai, ma, ketQua) {
  const { data, error } = await supabase.rpc("cham_muc_on", { p_loai: loai, p_ma: String(ma), p_ket_qua: ketQua });
  if (error || !data?.ok || data.so_dong !== 1) return { ok: false, loi: error?.message || JSON.stringify(data ?? {}) };
  return { ok: true, han: data.due_at };
}

/* Câu ngữ pháp: báo đúng/sai vào lịch chung (06/12, Phần D chặng 4). Dùng chung cho « Học ngữ pháp »,
 * tab « Ngữ pháp cần ôn » của Tiến độ học tập và « Ôn hôm nay ». Từ chặng 4 KHÔNG ghi bảng cũ ngu_phap_cau_sai
 * nữa (ghi_cau_ngu_phap thôi dùng, chỉ còn cho tab mở từ trước khi deploy). Sai: ôn lại ngày mai (L4);
 * đúng một câu chưa có trong lịch: không tạo dòng. */
export async function ghiCauNguPhapOn(ma, cauGoc, dung) {
  const { data, error } = await supabase.rpc("cham_muc_on", { p_loai: "ngu_phap", p_ma: ma, p_ket_qua: dung ? "dung" : "sai", p_cau: cauGoc });
  return !error && !!data?.ok;
}
export const ghiCauNguPhap = ghiCauNguPhapOn;

/* Mục 'loi_viet': học sinh gõ lại đoạn cho đúng, máy chủ so với bản sửa trong phiếu rồi tính lịch.
 * Trả { correct, expected, explanation } | null khi không chấm/không lưu được (biên nhận so_dong = 1). */
export async function chamLoiViet(ma, traLoi, khongNho = false) {
  const { data, error } = await supabase.rpc("cham_loi_viet", { p_ma: String(ma), p_tra_loi: khongNho ? "" : String(traLoi ?? ""), p_khong_nho: !!khongNho });
  if (error || !data?.ok || data.so_dong !== 1) return null;
  return { correct: !!data.dung, expected: data.sua ?? "", explanation: data.giai_thich ?? "" };
}
