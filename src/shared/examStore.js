import { supabase } from "../storageShim.js";
import { fromRows } from "./exerciseMap.js";
import { giongThangChuan } from "./grilleRubric.js";

/* Lớp truy cập đề thi thử (migration 026).
 *
 * Đề thi KHÔNG chứa câu hỏi. Nó chỉ trỏ tới ba bài trong thư viện — một cho
 * mỗi kỹ năng. Lý do đầy đủ ở đầu migration; tóm tắt: đáp án đang được khoá ở
 * `questions.answer_key`, việc chấm đi qua đúng một Edge Function, và trình
 * soạn bài đã có. Chép câu hỏi sang chỗ khác là tách đôi cả ba.
 */

/* Cột phải LIỆT KÊ, không dùng `*`.
   Từ migration 022, `answer_key` không cấp SELECT cho anon/authenticated, và
   PostgREST khai triển `*` thành mọi cột rồi trả 401 nguyên câu — không phải
   trả về ít cột hơn. `check:store` canh chỗ này. `explanation` cũng khoá (353). */
const Q_COLS = "id, exercise_id, ord, type, prompt, payload, competence, point_gram";
const EX_COLS = "*";   // bảng exercises không có cột bị khoá


/* ── Cột `grille` có thể chưa tồn tại ──
 *
 * Migration 035 do người vận hành chạy tay ở SQL Editor, nên có một quãng —
 * ngắn hay dài tuỳ lúc — mà mã đã deploy còn database thì chưa. PostgREST
 * không bỏ qua cột lạ: nó trả 42703 và HUỶ CẢ CÂU. Nghĩa là chỉ cần nhắc tới
 * `grille` sớm một nhịp là toàn bộ danh sách đề thi biến mất, chứ không phải
 * mất riêng cột đó.
 *
 * Nên: thử có `grille`, gặp đúng mã lỗi ấy thì thử lại không có. Ứng dụng lùi
 * về thang chuẩn — đúng thứ nó vẫn làm trước migration này.
 *
 * KHÔNG nuốt các lỗi khác. Mạng hỏng hay RLS chặn mà cũng lặng lẽ thử lại thì
 * mất luôn thông báo lỗi thật. */
const THIEU_COT = "42703";

async function chonCoGrille(dungCau) {
  const co = await dungCau(true);
  if (!co.error) return { ...co, coGrille: true };
  if (co.error.code !== THIEU_COT) return { ...co, coGrille: true };
  const khong = await dungCau(false);
  return { ...khong, coGrille: false };
}

/* Giao diện cần phân biệt "chưa chạy migration" với "giáo viên chưa soạn
   thang". Hai thứ đều cho ra thang chuẩn, nhưng một cái là việc phải làm. */
let cotGrilleCoSan = true;
export const cotGrilleSanSang = () => cotGrilleCoSan;

/* Danh sách đề. RLS lo phần phạm vi: học sinh chỉ nhận đề đã phát hành, giáo
   viên nhận cả bản nháp. Không lọc `is_published` ở đây — lọc ở client là thứ
   xoá được trong DevTools, và lọc hai nơi thì sớm muộn hai nơi lệch nhau. */
export async function loadExams() {
  const { data, error, coGrille } = await chonCoGrille((coGrille) => supabase
    .from("exams")
    .select("id, title, level, duration_min, is_published, created_at, chi_vip, ord, "
          + (coGrille ? "grille, " : "")
          + "exam_sections (id, code, exercise_id, minutes, points, ord)")
    /* 25/10 (migration 164): thứ tự do giáo viên sắp, trong từng trình độ. */
    .order("ord", { ascending: true }).order("created_at", { ascending: false }));
  cotGrilleCoSan = coGrille;
  if (error) { console.error("[exam] không đọc được danh sách đề:", error.message); return []; }
  return (data ?? []).map((e) => ({
    ...e,
    sections: [...(e.exam_sections ?? [])].sort((a, b) => a.ord - b.ord),
  }));
}

/* Một đề đầy đủ, kèm nội dung ba bài.
 *
 * Trả `missing` thay vì ném lỗi khi một phần trỏ tới bài không đọc được —
 * chuyện đó xảy ra thật: bài trả phí mà học sinh chưa mua sẽ bị RLS 019 giấu,
 * và khi đó phần thi rỗng. Giao diện cần biết để nói rõ, chứ không phải hiện
 * một phần thi trắng không lời giải thích. */
/* Ghi lại thứ tự đề của MỘT trình độ: ord = vị trí trong danh sách. Trả số dòng máy chủ
   xác nhận đã ghi (RLS chỉ cho giáo viên); khác số đề nghĩa là chưa lưu hết. */
export async function luuThuTuDe(ids) {
  const kq = await Promise.all(ids.map((id, i) => supabase.from("exams").update({ ord: i }).eq("id", id).select("id")));
  return kq.reduce((n, r) => n + (r.error ? 0 : (r.data ?? []).length), 0);
}

export async function loadExam(examId) {
  const { data: exam, error, coGrille } = await chonCoGrille((coGrille) => supabase
    .from("exams")
    .select("id, title, level, duration_min, is_published, chi_vip, "
          + (coGrille ? "grille, " : "")
          + "exam_sections (id, code, exercise_id, minutes, points, ord)")
    .eq("id", examId)
    .maybeSingle());
  cotGrilleCoSan = coGrille;
  if (error || !exam) return null;

  const secs = [...(exam.exam_sections ?? [])].sort((a, b) => a.ord - b.ord);
  const ids = secs.map((s) => s.exercise_id);
  if (!ids.length) return { ...exam, sections: [], missing: [] };

  const [exRes, qRes] = await Promise.all([
    supabase.from("exercises").select(EX_COLS).in("id", ids),
    supabase.from("questions").select(Q_COLS).in("exercise_id", ids)
      .order("ord", { ascending: true }),
  ]);

  const baiTheoId = Object.fromEntries(
    fromRows(exRes.data ?? [], qRes.data ?? []).map((e) => [e.id, e]),
  );

  const sections = [];
  const missing = [];
  for (const s of secs) {
    const bai = baiTheoId[s.exercise_id];
    /* PO không có câu hỏi: đề nằm ở consigne, màn thi dựng bộ ghi âm theo MÃ
     * phần. Đòi questions > 0 ở đây làm PO của MỌI đề bị coi là « thiếu bài ». */
    if (bai && (s.code === "PO" || (bai.questions?.length ?? 0) > 0)) sections.push({ ...s, exercise: bai });
    else missing.push(s);
  }
  return { ...exam, sections, missing };
}

/* Lưu đề. Xoá hết phần rồi chèn lại, KHÔNG upsert từng phần.
 *
 * Cùng lý do như `saveExercise`: giáo viên gỡ phần PE khỏi đề thì upsert để
 * lại dòng PE cũ nằm mồ côi, và đề vẫn có ba phần trong khi trình soạn hiện
 * hai. Xoá-rồi-chèn tốn thêm vài mili giây và luôn đúng.
 *
 * PostgREST không cho transaction, nên nhánh lỗi trả về rõ ràng để giao diện
 * báo và người dùng bấm lưu lại. */
export async function saveExam(exam, sections) {
  const row = {
    title: String(exam.title || "").trim() || "(Đề chưa đặt tên)",
    level: exam.level || "B1",
    /* Cộng theo KỸ NĂNG, không theo dòng.
       Từ migration 044 một kỹ năng có nhiều dòng, và ba bài CO đều mang
       `minutes: 25` — cộng thẳng thì đề hiện 75 phút cho riêng phần nghe. Đồng
       hồ thuộc về cả phần, không phải từng bài. */
    duration_min: [...new Map(sections.map((s) => [s.code, Number(s.minutes) || 0])).values()]
      .reduce((n, m) => n + m, 0) || null,
    is_published: !!exam.is_published,
    /* Đề VIP hay đề thường (19/10): máy chủ chặn thật ở bat_dau_thi / exam_start (143). */
    chi_vip: !!exam.chi_vip,
  };
  if (exam.id) row.id = exam.id;
  /* Chỉ gửi `grille` khi có thật. Gửi `null` cũng chạm vào cột, nên trước
     migration 035 mọi lần lưu đề đều hỏng — kể cả đề không dùng thang riêng. */
  if (exam.grille) {
    /* Tính lại `official` ở ĐƯỜNG GHI, không chỉ lúc sửa trong trình soạn.
       Hai lý do: đề đã lưu với cờ sai sẽ tự đúng khi mở ra lưu lại, và bất kỳ
       đường ghi nào về sau cũng không phải nhớ làm việc này. Cờ suy ra được từ
       dữ liệu thì đừng để ai phải tự đặt. */
    row.grille = { ...exam.grille, official: giongThangChuan(exam.grille, row.level) };
  }

  const up = await supabase.from("exams").upsert(row, { onConflict: "id" })
    .select("id").maybeSingle();
  if (up.error) return { ok: false, error: up.error };
  const examId = up.data?.id;
  if (!examId) return { ok: false, error: { message: "không lấy được id đề" } };

  /* ── CHỤP BẢN CŨ TRƯỚC KHI XOÁ ──
   *
   * PostgREST không cho transaction, nên "xoá hết rồi chèn lại" là hai lời gọi
   * rời. Lượt chèn hỏng sau khi lượt xoá đã xong thì đề mất SẠCH phần thi — và
   * nếu đề đang phát hành thì học sinh mở ra gặp một đề rỗng.
   *
   * Không phải chuyện giả định: đã xảy ra ngày 01/09, một dòng PO mang 25 điểm
   * bị ràng buộc từ chối, và một đề đang phát hành thành trống. Phải khôi phục
   * tay bằng SQL — thứ giáo viên không làm được.
   *
   * Nên chụp lại bản cũ trước, để còn đường lùi. Một vòng mạng, đổi lấy việc
   * không bao giờ để lại một đề dở dang. */
  const cu = await supabase.from("exam_sections")
    .select("code, exercise_id, minutes, points, ord").eq("exam_id", examId);
  if (cu.error) return { ok: false, error: cu.error };
  const banCu = (cu.data ?? []).map((r) => ({ ...r, exam_id: examId }));

  const del = await supabase.from("exam_sections").delete().eq("exam_id", examId);
  if (del.error) return { ok: false, error: del.error };

  const rows = sections
    .filter((s) => s.exercise_id)
    .map((s, i) => ({
      exam_id: examId,
      code: s.code,
      exercise_id: s.exercise_id,
      minutes: Number(s.minutes) || 0,
      /* KHÔNG dùng `|| 25`. Phần PO mang 0 điểm, và 0 là falsy — nên `|| 25`
         lặng lẽ đổi nó thành 25, rồi đâm vào ràng buộc
         `exam_sections_po_khong_diem` (migration 059) và làm HỎNG CẢ LƯỢT LƯU.

         Đã xảy ra thật, và cái giá không dừng ở một thông báo lỗi: xoá và chèn
         là hai lời gọi rời (PostgREST không cho transaction), nên lượt xoá đã
         chạy xong trước khi lượt chèn bị từ chối — đề đang phát hành bỗng
         không còn phần nào. Phải khôi phục tay bằng SQL.

         Nếu không có ràng buộc ở 059 thì mọi dòng PO đã lặng lẽ mang 25 điểm,
         và sai số chỉ lộ ra ở một bảng thống kê nào đó rất lâu sau. */
      points: Number.isFinite(Number(s.points)) ? Number(s.points) : 25,
      ord: i,
    }));
  if (rows.length) {
    const ins = await supabase.from("exam_sections").insert(rows);
    if (ins.error) {
      /* Trả đề về đúng như trước khi bấm Lưu. Thất bại một lượt sửa là chuyện
         bình thường; để lại một đề rỗng thì không.

         Lượt lùi cũng có thể hỏng (mất mạng giữa chừng). Khi đó phải NÓI RA
         thật rõ, kèm số phần đã mất — im lặng ở đây nghĩa là giáo viên tin đề
         vẫn nguyên trong khi nó đã trống. */
      if (banCu.length) {
        const lui = await supabase.from("exam_sections").insert(banCu);
        if (lui.error) {
          return { ok: false, error: { message:
            "Không lưu được: " + ins.error.message
            + " — VÀ không khôi phục được bản cũ: " + lui.error.message
            + `. Đề đang MẤT ${banCu.length} phần. Đừng đóng trang; `
            + "báo người quản trị trước khi thao tác tiếp." } };
        }
      }
      return { ok: false, error: { message:
        ins.error.message + " (đề đã được trả về như cũ, không mất gì)" } };
    }
  }

  /* ── ĐỌC LẠI ĐỂ CHẮC ──
   *
   * Đã xảy ra thật: giáo viên thêm hai bài vào phần CE, giao diện hiện đủ ba
   * dòng, bấm Lưu, thấy "✅ Đã lưu đề" — và database chỉ có MỘT dòng CE. Không
   * lỗi nào được ném ra, không cảnh báo nào hiện lên.
   *
   * Báo thành công cho một việc chưa làm là kiểu hỏng tệ nhất: người dùng tin
   * và đi tiếp, rồi phát hiện ở một chỗ hoàn toàn khác, muộn hơn nhiều.
   *
   * PostgREST không cho transaction, nên xoá-rồi-chèn là hai lời gọi rời và
   * không có gì bảo đảm cả hai cùng thành công. Cách duy nhất biết chắc là ĐẾM
   * LẠI. Một vòng mạng nữa, đổi lấy việc không bao giờ nói dối. */
  const { count, error: demErr } = await supabase
    .from("exam_sections")
    .select("id", { count: "exact", head: true })
    .eq("exam_id", examId);

  if (demErr) {
    return { ok: false, error: { message:
      "Đã ghi nhưng không đọc lại được để kiểm: " + demErr.message
      + ". Mở lại đề để xem có đủ bài không." } };
  }
  if (count !== rows.length) {
    return { ok: false, error: { message:
      `Lưu thiếu: gửi ${rows.length} bài, database nhận ${count}. `
      + "Đề đang ở trạng thái dở dang — mở lại và lưu một lần nữa." } };
  }

  return { ok: true, id: examId };
}

export async function deleteExam(id) {
  const { error } = await supabase.from("exams").delete().eq("id", id);
  return error ? { ok: false, error } : { ok: true };
}
