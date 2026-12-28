import { supabase } from "../storageShim.js";

/* Lời giải của một bài ĐÃ NỘP: { mã câu: lời giải } (RPC loi_giai_bai, migration 352).
 *
 * Từ 353 trình duyệt không đọc được cột questions.explanation: nhiều lời giải ghi thẳng « Đáp án: … ». Câu làm sai
 * thì `grade` đã trả lời giải kèm kết quả; hàm này dành cho chỗ cần lời giải của cả bài, hoặc mở lại bài cũ.
 * Chưa nộp, hoặc lỗi mạng: object rỗng, màn hình bỏ qua phần lời giải chứ không hỏng.
 *
 * Nhớ cả PROMISE như docNeo: nhiều câu cùng bài dựng trong một khung hình chỉ gọi mạng một lần. Kết quả rỗng thì
 * quên đi, để nộp xong còn hỏi lại được. */
const daHoi = new Map();

export function docLoiGiaiBai(exerciseId) {
  if (!exerciseId) return Promise.resolve({});
  if (daHoi.has(exerciseId)) return daHoi.get(exerciseId);
  const chay = supabase.rpc("loi_giai_bai", { p_exercise_id: exerciseId })
    .then(({ data, error }) => (error || !data || typeof data !== "object" ? {} : data), () => ({}));
  daHoi.set(exerciseId, chay);
  chay.then((r) => { if (!Object.keys(r).length) daHoi.delete(exerciseId); });
  return chay;
}
