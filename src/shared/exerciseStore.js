import { supabase } from "../storageShim.js";
import { fromRows, toRows } from "./exerciseMap.js";
import { giaoTrinhChuaMo } from "../content/giaoTrinh/phatHanh.js";

/* Lớp truy cập ngân hàng đề — bảng `exercises` + `questions` (migration 010).
 *
 * Thay cho `load("mcf-practice")` / `load("mcf-exercises")`. Lý do đầy đủ ở
 * đầu migration; tóm lại là blob 144 KB, ghi đè mất dữ liệu khi hai giáo viên
 * sửa cùng lúc, và không truy vấn được.
 *
 * HAI KHO: `store` phân biệt bài được giao ('assignment') với thư viện luyện
 * tập ('practice'). Ứng dụng vốn đọc hai khoá khác nhau, nên ranh giới đó phải
 * giữ — gộp làm một là thư viện luyện tập nuốt cả bài đang giao.
 *
 * Phần ánh xạ nằm ở exerciseMap.js — thuần, không I/O, có bộ kiểm riêng
 * (`npm run check:exercises`). Đó là chỗ dễ mất dữ liệu nhất: một trường rơi
 * khỏi payload là một phần đề bài biến mất mà build vẫn xanh.
 */

/* Đọc cả bài lẫn câu rồi ghép ở client. Hai truy vấn phẳng chạy song song
   nhanh hơn một truy vấn lồng, và tránh việc PostgREST trả về cây JSON mà ta
   phải làm phẳng lại. */
/* PostgREST cắt kết quả ở `max-rows` phía máy chủ (Supabase mặc định 1000) và
   KHÔNG báo lỗi khi cắt — chỉ trả về ít dòng hơn. Thư viện hiện có 416 câu nên
   chưa chạm ngưỡng, nhưng chạm rồi thì triệu chứng là vài bài tự dưng thiếu
   câu cuối, build xanh, không có gì trong console. Lấy theo trang cho xong
   chuyện, đừng chờ tới lúc phải đi tìm.

   03/11: lấy theo trang thì thứ tự phải DUY NHẤT, nên luôn thêm `id` sau cùng. Trước đó câu hỏi
   chỉ sắp theo `ord`; hàng nghìn câu có cùng ord nên Postgres trả thứ tự khác nhau giữa hai lần
   gọi `range`, có câu rơi vào khe giữa hai trang và biến mất (bài 5 câu hiện 4, máy chủ vẫn chấm
   trên 5). */
const CO_TRANG = 1000;

/* 10/12 (chủ dự án: « vào phần luyện thi load lâu »): trang đầu xin kèm TỔNG số dòng, các trang còn lại
   tải SONG SONG thay vì lần lượt (6 trang câu hỏi × ~0,6 s nối đuôi nhau). `query(opts)` nhận opts của
   .select() để thêm { count: "exact" } ở trang đầu. Thứ tự giữ đúng vì order() xác định và ghép theo trang. */
async function layHet(query) {
  const dau = await query({ count: "exact" }).range(0, CO_TRANG - 1);
  if (dau.error) return { rows: [], error: dau.error };
  const rows = [...(dau.data || [])];
  const tong = dau.count ?? rows.length;
  if (rows.length < CO_TRANG || tong <= CO_TRANG) return { rows, error: null };
  const trang = [];
  for (let tu = CO_TRANG; tu < tong; tu += CO_TRANG) trang.push(query().range(tu, tu + CO_TRANG - 1));
  for (const { data, error } of await Promise.all(trang)) {
    if (error) return { rows, error };
    rows.push(...(data || []));
  }
  return { rows, error: null };
}

/* Lần tải gần nhất của GIÁO VIÊN có thiếu dữ liệu ẩn (đáp án / neo) không.
 *
 * Chuỗi mô tả thứ thiếu, hoặc `null` khi đủ. saveExercise đọc cờ này và TỪ
 * CHỐI lưu khi nó bật: lưu lúc đó là xoá-rồi-chèn bằng dữ liệu thiếu, tức xoá
 * sạch đáp án hoặc neo của bài. Trước đây chỉ có một dòng console.error nói
 * « ĐỪNG lưu lúc này » — một lời dặn nằm ở chỗ giáo viên không bao giờ nhìn. */
let thieuDuLieuAn = null;

/* `nhe` (10/12, chủ dự án: « vẫn chậm, làm luôn phần tải câu hỏi khi mở bài »): câu hỏi chỉ về mã, thứ tự,
   loại (đủ để đếm câu, ghi loại bài, xét tường phí vì RLS vẫn giấu câu của bài chưa mua). Mỗi câu mang
   `__nhe`, bài mang `__nhe: true`; mở bài thì gọi `taiCauHoiBai(id)` lấy đủ. KHÔNG dùng cho giáo viên
   (họ cần đáp án, neo để lưu bài) và KHÔNG được lưu một bài còn `__nhe` (saveExercise từ chối). */
export async function loadExercises(store, { nhe = false } = {}) {
  thieuDuLieuAn = null;
  const [exRes, qRes] = await Promise.all([
    layHet((o) => supabase.from("exercises").select("*", o).eq("store", store)
      .order("created_at", { ascending: true }).order("id", { ascending: true })),
    /* LIỆT KÊ CỘT, KHÔNG DÙNG `*`.
     *
     * Từ migration 022, `answer_key` không cấp SELECT cho anon/authenticated.
     * PostgREST khai triển `*` thành TẤT CẢ các cột, kể cả cột không có quyền,
     * nên cả câu truy vấn bị từ chối — 401 permission denied, không phải "trả
     * về ít cột hơn". Toàn bộ thư viện bài tập trắng xoá.
     *
     * Đã dính đúng một lần, ngay sau khi chạy 022. Bài học: khi khoá quyền ở
     * mức CỘT thì mọi `select("*")` trên bảng đó thành quả bom hẹn giờ.
     *
     * `explanation` cũng khoá từ 353 (nhiều lời giải ghi thẳng đáp án): đừng thêm lại vào danh sách cột. */
    /* Chỉ câu của bài thuộc kho này (10/12): trước đây đọc HẾT bảng questions (5 600 câu, cả thi thử)
       cho mọi kho. `exercises!inner(store)` lọc ở máy chủ; khoá `exercises` thừa trên mỗi dòng bị bỏ qua. */
    layHet((o) => supabase.from("questions")
      .select(nhe ? "id, exercise_id, ord, type, exercises!inner(store)" : "id, exercise_id, ord, type, prompt, payload, competence, point_gram, exercises!inner(store)", o)
      .eq("exercises.store", store)
      .order("ord", { ascending: true }).order("id", { ascending: true })),
  ]);
  if (exRes.error) return [];

  /* ── Giáo viên phải nhận cả đáp án ──
   *
   * `answer_key` không cấp SELECT cho `authenticated`, và giáo viên cũng nằm
   * trong vai đó — GRANT không phân biệt được người trong cùng một vai. Nên
   * đáp án về qua RPC `get_answer_keys` (migration 040), nơi kiểm `is_teacher()`
   * từng NGƯỜI.
   *
   * Không phải để hiển thị. Là để KHÔNG XOÁ MẤT: `saveExercise` xoá hết câu hỏi
   * rồi chèn lại, nên client không cầm đáp án thì dòng mới sinh ra rỗng — mở
   * bài cũ sửa một dấu phẩy là mất đáp án cả bài.
   *
   * Học sinh không gọi RPC này. Không phải vì hàm sẽ trả 0 dòng (nó có trả),
   * mà để khỏi tốn một vòng mạng cho mỗi lần mở thư viện. */
  const rows = qRes.rows;
  /* Đọc câu hỏi hỏng thì bài hiện 0 câu; lưu lúc đó là xoá sạch câu hỏi của bài. */
  if (qRes.error) {
    console.error("[exercises] không đọc được câu hỏi:", qRes.error.message);
    thieuDuLieuAn = "câu hỏi";
  }
  if (nhe) {
    for (const r of rows) r.payload = { __nhe: true };
    /* Bản nhẹ là của học sinh, khách, giáo viên đối tác: bài của giáo trình chưa phát hành không ra ngoài. */
    return fromRows(exRes.rows, rows).filter((e) => !giaoTrinhChuaMo(e.giaoTrinh)).map((e) => ({ ...e, __nhe: true }));
  }
  if (await laGiaoVien()) {
    const ids = exRes.rows.map((e) => e.id);
    if (ids.length) {
      const { data, error } = await supabase.rpc("get_answer_keys", { p_exercise_ids: ids });
      if (error) {
        /* KHÔNG im lặng. Thiếu đáp án ở đây không làm hỏng màn hình ngay —
           thư viện vẫn hiện đủ bài — nhưng nó biến lần Lưu kế tiếp thành một
           lần xoá. Nói ra để còn lần theo được. */
        console.error("[exercises] không lấy được đáp án cho giáo viên:", error.message,
          "— ĐỪNG sửa và lưu bài lúc này, đáp án sẽ mất.");
        thieuDuLieuAn = "đáp án";
      } else {
        const theoCau = new Map((data ?? []).map((r) => [r.question_id, r.answer_key]));
        for (const r of rows) {
          const ak = theoCau.get(r.id);
          if (ak && typeof ak === "object") {
            Object.assign(r.payload ?? (r.payload = {}), ak);
            r.__coDapAn = true;
          }
        }
      }

      /* ══ NEO CŨNG PHẢI VỀ TAY GIÁO VIÊN (migration 093) ══
       *
       * `questions.evidence` không cấp SELECT cho trình duyệt, và saveExercise
       * xoá rồi CHÈN LẠI câu hỏi — nên giáo viên không cầm neo thì mỗi lần Lưu
       * ghi `evidence: null` và xoá sạch neo của bài. Đã xảy ra thật 23/09: 7
       * neo của « L'impact des locations saisonnières » về rỗng, khôi phục được
       * chỉ nhờ một bản chụp tạm. Cùng cơ chế với answer_key ở ngay trên. */
      const neo = await supabase.rpc("get_neo_giao_vien", { p_exercise_ids: ids });
      if (neo.error) {
        console.error("[exercises] không lấy được neo cho giáo viên:", neo.error.message,
          "— ĐỪNG sửa và lưu bài lúc này, neo sẽ mất.");
        thieuDuLieuAn = thieuDuLieuAn ? thieuDuLieuAn + " và neo" : "neo";
      } else {
        const theoCau = new Map((neo.data ?? []).map((r) => [r.question_id, r.evidence]));
        for (const r of rows) {
          const ev = theoCau.get(r.id);
          if (ev && typeof ev === "object") (r.payload ?? (r.payload = {})).evidence = ev;
        }
      }

      /* ══ LỜI GIẢI CŨNG VẬY (352, 353) ══
       * Cột `explanation` không cấp SELECT cho trình duyệt nữa. Hàm trả MỌI câu, câu chưa có lời giải là null;
       * câu vắng mặt nghĩa là tải thiếu, và lưu lúc đó là xoá lời giải, nên cũng chặn. */
      const lg = await supabase.rpc("loi_giai_quan_tri", { p_exercise_ids: ids });
      const du = !lg.error && lg.data && rows.every((r) => r.id in lg.data);
      if (du) {
        for (const r of rows) r.explanation = lg.data[r.id];
      } else {
        console.error("[exercises] không lấy đủ lời giải cho quản trị:", lg.error?.message ?? "thiếu câu",
          "— ĐỪNG sửa và lưu bài lúc này, lời giải sẽ mất.");
        thieuDuLieuAn = thieuDuLieuAn ? thieuDuLieuAn + " và lời giải" : "lời giải";
      }
    }
  }

  /* ══ CÂU `ordre` TẢI VỀ MÀ KHÔNG KÈM ĐÁP ÁN THÌ ĐÁNH DẤU ══
   *
   * `payload.elements` của câu ordre là bản ĐÃ XÁO; thứ tự đúng chỉ nằm ở
   * `answer_key`. Nếu giáo viên mở bài mà không nhận được đáp án — RPC hỏng,
   * hoặc tab đang chạy bản mã cũ — thì bấm Lưu sẽ lấy bản xáo làm đáp án
   * (exerciseMap.toRows). Đã xảy ra thật: đo 23/09, cả 4 câu ordre trên
   * production mang đáp án bị xáo, học sinh xếp ĐÚNG sẽ bị chấm SAI.
   *
   * Cờ này để toRows TỪ CHỐI lưu những câu đó, thay vì im lặng xáo đè. Học
   * sinh cũng mang cờ (họ không nhận đáp án), nhưng họ không bao giờ lưu. */
  for (const r of rows) {
    if (r.type === "ordre" && !r.__coDapAn) (r.payload ?? (r.payload = {})).__daXao = true;
    delete r.__coDapAn;
  }

  return fromRows(exRes.rows, rows);
}

/* Vai trò đọc từ JWT đang có sẵn trong bộ nhớ — không tốn vòng mạng nào.
 *
 * `app_metadata` là chỗ duy nhất người dùng không tự ghi được (xem
 * shared/authRole.js), và cũng chính là chỗ `is_teacher()` đọc. Ở đây nó chỉ
 * quyết định CÓ GỌI RPC HAY KHÔNG — quyền thật vẫn do hàm SQL kiểm. Đoán sai
 * phía này thì tệ nhất là một lời gọi thừa trả về 0 dòng. */
async function laGiaoVien() {
  try {
    const { data } = await supabase.auth.getUser();
    return ["admin", "prof"].includes(data?.user?.app_metadata?.role);
  } catch {
    return false;
  }
}

export const loadPractice = () => loadExercises("practice");
/* Kho luyện tập bản nhẹ cho học sinh, khách (xem `nhe` ở loadExercises).
   Nhớ tạm 3 phút theo người đang đăng nhập (RLS mỗi người thấy khác nhau): trang chủ tải một lần, mở
   « Luyện thi » dùng lại ngay. `moi: true` bỏ bộ nhớ (vừa mua bài). Lỗi thì không giữ lại. */
const NHO_NHE_MS = 3 * 60 * 1000;
let nhoNhe = null;   // { ai, luc, hua }
/* Vừa mở khoá (mua bài, VIP): RLS giờ trả câu của bài đó, bỏ bộ nhớ để lần đọc sau thấy. */
if (typeof window !== "undefined") for (const s of ["fracile:vip-doi", "fracile:lop-doi"]) window.addEventListener(s, () => { nhoNhe = null; });
export async function loadPracticeNhe({ moi = false } = {}) {
  let ai = "khach";
  try { ai = (await supabase.auth.getSession()).data?.session?.user?.id ?? "khach"; } catch { /* coi như khách */ }
  if (!moi && nhoNhe && nhoNhe.ai === ai && Date.now() - nhoNhe.luc < NHO_NHE_MS) return nhoNhe.hua;
  const hua = loadExercises("practice", { nhe: true });
  nhoNhe = { ai, luc: Date.now(), hua };
  hua.then((ds) => { if (!ds?.length && nhoNhe?.hua === hua) nhoNhe = null; }, () => { if (nhoNhe?.hua === hua) nhoNhe = null; });
  return hua;
}

/* Đủ câu hỏi của MỘT bài (mở bài từ kho nhẹ). Trả mảng câu theo thứ tự, hoặc null khi lỗi mạng.
   Mảng rỗng với bài trả phí = RLS chặn, màn làm bài hiện tường phí như trước. */
export async function taiCauHoiBai(exId) {
  const { data, error } = await supabase.from("questions")
    .select("id, exercise_id, ord, type, prompt, payload, competence, point_gram")
    .eq("exercise_id", exId).order("ord", { ascending: true }).order("id", { ascending: true });
  if (error) return null;
  for (const r of data ?? []) if (r.type === "ordre") (r.payload ?? (r.payload = {})).__daXao = true;
  return fromRows([{ id: exId }], data ?? [])[0]?.questions ?? [];
}
export const loadAssignments = () => loadExercises("assignment");

/* Lưu MỘT bài tập cùng toàn bộ câu hỏi của nó.
 *
 * Câu hỏi thì xoá hết rồi chèn lại, không upsert từng câu: giáo viên xoá một
 * câu giữa bài thì upsert để lại câu đó nằm mồ côi trong bảng, và bài tập có
 * thêm một câu không ai thấy trong trình soạn. Xoá-rồi-chèn tốn hơn vài mili
 * giây và luôn đúng.
 *
 * KHÔNG dùng transaction vì PostgREST không cho. Nếu chèn hỏng sau khi xoá
 * xong thì bài tập còn nguyên nhưng mất câu hỏi — nên nhánh lỗi trả về rõ
 * ràng để giao diện báo và người dùng bấm lưu lại. */
export async function saveExercise(exercise, store) {
  /* toRows có thể TỪ CHỐI (câu ordre chưa có thứ tự đúng — xem nó). Bắt ở
     đây, TRƯỚC lệnh xoá bên dưới: ném sau khi đã xoá là mất cả bài. */
  if (thieuDuLieuAn) {
    return { ok: false, error: { message:
      `Chưa tải được ${thieuDuLieuAn} của thư viện — lưu lúc này sẽ XOÁ chúng khỏi bài. `
      + "Tải lại trang (Ctrl+F5) rồi thử lại." } };
  }
  /* Bài từ kho nhẹ chỉ có mã + loại câu: lưu là xoá trắng nội dung câu hỏi. */
  if (exercise?.__nhe || (exercise?.questions ?? []).some((q) => q?.__nhe)) {
    return { ok: false, error: { message: "Bài chưa tải đủ câu hỏi, không lưu được. Tải lại trang rồi thử lại." } };
  }
  let exRow, qRows;
  try { ({ exRow, qRows } = toRows(exercise, store)); }
  catch (e) { return { ok: false, error: { message: e?.message ?? String(e) } }; }

  const up = await supabase.from("exercises").upsert(exRow, { onConflict: "id" });
  if (up.error) return { ok: false, error: up.error };

  /* GHI ĐÈ THEO ID, KHÔNG XOÁ-RỒI-CHÈN (sửa 24/09).
     `answers.question_id` là ON DELETE CASCADE: bản cũ xoá mọi câu rồi chèn
     lại cùng id, nên MỖI LẦN LƯU là xoá sạch lịch sử trả lời của học sinh cho
     bài đó. Đo được 24/09: answers còn 57 dòng, trong khi sau lần xoá hai tài
     khoản thử (23/09) lẽ ra phải còn 127. Nay chỉ câu bị GỠ khỏi bài mới bị xoá
     — và mất câu trả lời của câu không còn tồn tại là đúng. */
  /* 26/09: ghi qua RPC `luu_cau_hoi` (migration 104), KHÔNG upsert từ client.
     `upsert` = INSERT … ON CONFLICT DO UPDATE, đòi quyền SELECT trên các cột
     bị ghi — mà answer_key/evidence cố ý không cấp SELECT. Bản upsert của
     24/09 vì thế làm HỎNG MỌI LẦN LƯU BÀI ("permission denied for table
     questions"). Hàm máy chủ ghi đè theo id + xoá câu đã gỡ trong MỘT
     transaction: đủ hết hoặc không gì cả. */
  const luu = await supabase.rpc("luu_cau_hoi", { p_exercise_id: exRow.id, p_rows: qRows });
  if (luu.error) return { ok: false, error: luu.error };

  /* ── ĐẾM LẠI TRƯỚC KHI BÁO THÀNH CÔNG ──
   *
   * Đã xảy ra thật với `saveExam`: giáo viên thêm hai bài vào một phần, giao
   * diện hiện đủ, bấm Lưu, thấy "✅ Đã lưu đề" — và database chỉ nhận một
   * dòng. Không lỗi nào được ném ra. Người dùng tin, đi tiếp, rồi phát hiện ở
   * một chỗ hoàn toàn khác và muộn hơn nhiều.
   *
   * `saveExercise` có đúng cùng hình dạng rủi ro, và còn nặng hơn: nó XOÁ
   * SẠCH câu hỏi rồi chèn lại. PostgREST không cho transaction, nên xoá và
   * chèn là hai lời gọi rời — chèn hỏng sau khi xoá xong thì bài tập còn
   * nguyên mà mất hết câu hỏi. Nếu lúc đó vẫn báo thành công, giáo viên đóng
   * tab và bài trở thành vỏ rỗng.
   *
   * Cách duy nhất biết chắc là đếm lại. Một vòng mạng, đổi lấy việc không bao
   * giờ nói dối về một thao tác phá huỷ.
   *
   * `head: true` nên chỉ lấy con số, không kéo về nội dung câu hỏi. */
  const { count, error: demErr } = await supabase
    .from("questions")
    .select("id", { count: "exact", head: true })
    .eq("exercise_id", exRow.id);

  if (demErr) {
    return { ok: false, error: { message:
      "Đã ghi nhưng không đọc lại được để kiểm: " + demErr.message
      + ". Mở lại bài để xem có đủ câu hỏi không." } };
  }
  if (count !== qRows.length) {
    return { ok: false, error: { message:
      `Lưu thiếu: gửi ${qRows.length} câu, database nhận ${count}. `
      + "Bài đang ở trạng thái dở dang — mở lại và lưu một lần nữa." } };
  }

  return { ok: true };
}

/* Xoá bài. `on delete cascade` ở khoá ngoại lo phần câu hỏi. */
export async function deleteExercise(id) {
  const { error } = await supabase.from("exercises").delete().eq("id", id);
  return error ? { ok: false, error } : { ok: true };
}

/* Sửa vài trường trong `meta` mà KHÔNG đụng tới câu hỏi.
 *
 * Đổi thư mục của một bài mà gọi `saveExercise` là xoá sạch rồi chèn lại toàn
 * bộ câu hỏi của bài đó — chỉ để sửa một chuỗi trong jsonb. Vừa phí, vừa mở ra
 * đúng cái cửa sổ hỏng giữa chừng đã cảnh báo ở trên.
 *
 * Đọc-sửa-ghi ở đây an toàn vì phạm vi là MỘT dòng: PostgREST không cho viết
 * `meta = meta || '{…}'`, nhưng hai giáo viên phải cùng sửa đúng một bài trong
 * cùng một khoảnh khắc mới đè nhau — khác hẳn blob, nơi mọi thao tác đều ghi
 * lại cả 37 bài.
 *
 * Giá trị `undefined` hoặc `null` nghĩa là XOÁ khoá, không phải ghi null vào —
 * `folderId: undefined` là cách ứng dụng gỡ bài khỏi thư mục. */
export async function patchExerciseMeta(id, patch) {
  const cur = await supabase.from("exercises").select("meta").eq("id", id).maybeSingle();
  if (cur.error) return { ok: false, error: cur.error };

  const meta = { ...(cur.data?.meta || {}) };
  for (const [k, v] of Object.entries(patch)) {
    if (v === undefined || v === null) delete meta[k];
    else meta[k] = v;
  }

  const { error } = await supabase.from("exercises").update({ meta }).eq("id", id);
  return error ? { ok: false, error } : { ok: true, meta };
}

/* Gỡ mọi bài ra khỏi một thư mục trước khi xoá thư mục đó.
 *
 * Giữ đúng thứ tự của bản blob: giải phóng bài TRƯỚC, xoá thư mục SAU. Làm
 * ngược lại mà nửa chừng hỏng thì bài trỏ tới thư mục không còn tồn tại và
 * biến mất khỏi mọi màn hình — vẫn nằm trong bảng, nhưng không ai thấy.
 *
 * Lọc bằng `meta->>folderId` nên chỉ đụng đúng số dòng cần đụng. */
export async function clearFolder(folderId) {
  const res = await supabase.from("exercises").select("id")
    .eq("meta->>folderId", folderId);
  if (res.error) return { ok: false, error: res.error };

  for (const row of res.data || []) {
    const r = await patchExerciseMeta(row.id, { folderId: undefined });
    if (!r.ok) return r;
  }
  return { ok: true, freed: (res.data || []).length };
}
