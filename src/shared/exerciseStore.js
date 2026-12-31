import { supabase } from "../storageShim.js";
import { fromRows, toRows, ghepDuLieuAn, danhDauThieu } from "./exerciseMap.js";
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

/* Một loại dữ liệu ẩn (đáp án, neo, lời giải) của các bài: khối { mã câu: giá trị | null }, hoặc null khi hỏng.
 *
 * Hàm máy chủ PHẢI trả một khối jsonb, không trả bảng: PostgREST cắt cả kết quả RPC ở 1000 dòng mà không báo.
 * `get_answer_keys` trả bảng nên từ khi kho luyện tập vượt 1000 câu, phần lớn bài mở ra trong trình soạn không
 * có đáp án nào mà vẫn Lưu được (28/12/2026; đo lại 30/12 chưa mất câu nào). */
async function docKhoiAn(ham, ids) {
  const { data, error } = await supabase.rpc(ham, { p_exercise_ids: ids });
  if (error) {
    console.error(`[exercises] ${ham} hỏng, bài thiếu dữ liệu sẽ không cho Lưu:`, error.message);
    return { khoi: null, chuaCo: error.code === "PGRST202" };
  }
  return { khoi: data && typeof data === "object" && !Array.isArray(data) ? data : null, chuaCo: false };
}

/* Máy chủ CHƯA chạy 361 thì đi hàm cũ, lấy đủ từng trang. Gỡ được sau khi 361 đã lên production. */
async function docBangCu(ham, cot, ids) {
  const { rows, error } = await layHet((o) => supabase.rpc(ham, { p_exercise_ids: ids }, o).order("question_id"));
  if (error) {
    console.error(`[exercises] ${ham} hỏng, bài thiếu dữ liệu sẽ không cho Lưu:`, error.message);
    return null;
  }
  return Object.fromEntries(rows.map((r) => [r.question_id, r[cot]]));
}

async function docDuLieuAn(ids, rows) {
  const [dapAn, neo, loiGiai] = await Promise.all([
    docKhoiAn("dap_an_quan_tri", ids).then((r) => (r.chuaCo ? docBangCu("get_answer_keys", "answer_key", ids) : r.khoi)),
    docKhoiAn("neo_quan_tri", ids).then(async (r) => {
      if (!r.chuaCo) return r.khoi;
      /* Hàm cũ chỉ trả câu CÓ neo; đã lấy hết trang thì câu vắng mặt nghĩa là không có neo. */
      const co = await docBangCu("get_neo_giao_vien", "evidence", ids);
      return co && { ...Object.fromEntries(rows.map((q) => [q.id, null])), ...co };
    }),
    docKhoiAn("loi_giai_quan_tri", ids).then((r) => r.khoi),
  ]);
  return { dapAn, neo, loiGiai };
}

/* Câu hỏi bản nhẹ qua `cau_nhe` (362): máy chủ xét quyền một lần cho mỗi BÀI. Đọc thẳng bảng thì xét từng CÂU, vượt
   trần 3 giây của khách nên bài hiện 0 câu (30/12). Trả null khi hỏng hoặc máy chủ chưa có 362: đi đường cũ. */
async function docCauNhe(store) {
  const { data, error } = await supabase.rpc("cau_nhe", { p_store: store });
  if (error || !data || typeof data !== "object" || Array.isArray(data)) {
    if (error) console.warn("[exercises] cau_nhe hỏng, đọc thẳng bảng:", error.message);
    return null;
  }
  return Object.entries(data).flatMap(([exercise_id, ds]) => ds.map(([id, ord, type]) => ({ id, exercise_id, ord, type })));
}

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
const COT_CAU = "id, exercise_id, ord, type, prompt, payload, competence, point_gram";
const xepCau = (q) => q.order("ord", { ascending: true }).order("id", { ascending: true });

/* Câu của kho luyện tập. `exercises!inner(store)` lọc ở máy chủ; khoá `exercises` thừa trên mỗi dòng bị bỏ qua. */
async function docCauLuyen(nhe) {
  const rows = nhe ? await docCauNhe("practice") : null;
  if (rows) return { rows, error: null };
  return layHet((o) => xepCau(supabase.from("questions")
    .select(`${nhe ? "id, exercise_id, ord, type" : COT_CAU}, exercises!inner(store)`, o).eq("exercises.store", "practice")));
}

/* Câu của kho nhỏ (bài giao, thi thử): hỏi đích danh mã bài (31/12). Lọc qua exercises!inner thì RLS vẫn xét quyền HẾT
   bảng questions: kho bài giao không có câu nào mà mỗi lần mở trang mất 1,9 giây, máy bận là khách quá trần 3 giây. */
const CO_NHOM_BAI = 100;   // mã nằm trên địa chỉ, dài quá thì máy chủ từ chối
async function docCauTheoBai(bai) {
  const nhom = [];
  for (let i = 0; i < bai.length; i += CO_NHOM_BAI) nhom.push(bai.slice(i, i + CO_NHOM_BAI).map((b) => b.id));
  const kq = await Promise.all(nhom.map((ids) => layHet((o) => xepCau(supabase.from("questions").select(COT_CAU, o).in("exercise_id", ids)))));
  return { rows: kq.flatMap((r) => r.rows), error: kq.find((r) => r.error)?.error ?? null };
}

/* `nhe` (10/12, chủ dự án: « vẫn chậm, làm luôn phần tải câu hỏi khi mở bài »): câu hỏi chỉ về mã, thứ tự,
   loại (đủ để đếm câu, ghi loại bài, xét tường phí vì RLS vẫn giấu câu của bài chưa mua). Mỗi câu mang
   `__nhe`, bài mang `__nhe: true`; mở bài thì gọi `taiCauHoiBai(id)` lấy đủ. KHÔNG dùng cho giáo viên
   (họ cần đáp án, neo để lưu bài) và KHÔNG được lưu một bài còn `__nhe` (saveExercise từ chối). */
export async function loadExercises(store, { nhe = false } = {}) {
  const docBai = layHet((o) => supabase.from("exercises").select("*", o).eq("store", store)
    .order("created_at", { ascending: true }).order("id", { ascending: true }));
  const [exRes, qRes] = await Promise.all([docBai, store === "practice" ? docCauLuyen(nhe) : docBai.then((r) => docCauTheoBai(r.rows))]);
  if (exRes.error) return [];

  const rows = qRes.rows;
  /* Đọc câu hỏi hỏng thì bài hiện 0 câu; lưu lúc đó là xoá sạch câu hỏi, nên MỌI bài đều mang dấu thiếu. */
  if (qRes.error) console.error("[exercises] không đọc được câu hỏi:", qRes.error.message);
  if (nhe) {
    for (const r of rows) r.payload = { __nhe: true };
    /* Bản nhẹ là của học sinh, khách, giáo viên đối tác: bài của giáo trình chưa phát hành không ra ngoài. */
    const ds = fromRows(exRes.rows, rows).filter((e) => !giaoTrinhChuaMo(e.giaoTrinh)).map((e) => ({ ...e, __nhe: true }));
    if (qRes.error) ds.hong = true;   // loadPracticeNhe không nhớ lại lần tải hỏng
    return ds;
  }

  /* ── Quản trị phải nhận đủ đáp án, neo, lời giải ──
   *
   * Ba cột này không cấp SELECT cho `authenticated`, và quản trị cũng nằm trong vai đó, nên chúng về qua ba RPC
   * tự kiểm `is_teacher()` từng NGƯỜI. Không phải để hiển thị, mà để KHÔNG XOÁ MẤT: lưu bài là ghi đè cả câu
   * hỏi, client không cầm cột nào thì cột đó về rỗng. Đã mất thật 7 neo ngày 23/09.
   *
   * Thiếu dù MỘT câu thì bài chứa câu đó mang `__thieu` và saveExercise từ chối. Dấu nằm trên TỪNG BÀI, không
   * phải một cờ chung: cờ chung bị lần tải kho khác đặt lại trong khi kho thiếu vẫn đang mở trên màn hình.
   *
   * Học sinh không gọi (hàm sẽ từ chối), và mọi bài của họ mang dấu thiếu: họ không bao giờ lưu, còn quản trị
   * bị nhận nhầm là học sinh (laGiaoVien hỏi mạng, rớt mạng là trả false) thì không lưu đè được. */
  let thieu = "đáp án";
  if (await laGiaoVien()) {
    const ids = exRes.rows.map((e) => e.id);
    thieu = ids.length ? ghepDuLieuAn(rows, await docDuLieuAn(ids, rows)) : new Map();
  }

  /* ══ CÂU `ordre` TẢI VỀ MÀ KHÔNG KÈM ĐÁP ÁN THÌ ĐÁNH DẤU ══
   *
   * `payload.elements` của câu ordre là bản ĐÃ XÁO; thứ tự đúng chỉ nằm ở `answer_key`. Lưu lúc không cầm đáp
   * án là lấy bản xáo làm đáp án (exerciseMap.toRows). Đã xảy ra thật: đo 23/09, cả 4 câu ordre trên production
   * mang đáp án bị xáo, học sinh xếp ĐÚNG sẽ bị chấm SAI.
   *
   * Cờ này để toRows TỪ CHỐI lưu những câu đó. Học sinh cũng mang cờ (họ không nhận đáp án), nhưng họ không
   * bao giờ lưu. */
  for (const r of rows) {
    if (r.type === "ordre" && !r.__coDapAn) (r.payload ?? (r.payload = {})).__daXao = true;
    delete r.__coDapAn;
  }

  return danhDauThieu(fromRows(exRes.rows, rows), qRes.error ? "câu hỏi" : thieu);
}

/* Vai trò lấy qua auth.getUser(), CÓ gọi mạng: hỏng thì trả false.
 *
 * `app_metadata` là chỗ duy nhất người dùng không tự ghi được (xem
 * shared/authRole.js), và cũng chính là chỗ `is_teacher()` đọc. Ở đây nó chỉ
 * quyết định CÓ GỌI RPC HAY KHÔNG — quyền thật vẫn do hàm SQL kiểm. Đoán sai
 * phía này thì bài mang `__thieu` và không lưu được, chứ không mất gì. */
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
  hua.then((ds) => { if ((!ds?.length || ds.hong) && nhoNhe?.hua === hua) nhoNhe = null; }, () => { if (nhoNhe?.hua === hua) nhoNhe = null; });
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
  /* Mọi lời từ chối phải đứng TRƯỚC lệnh ghi bên dưới. */
  if (exercise?.__thieu) {
    return { ok: false, error: { message:
      `Chưa tải được đủ ${exercise.__thieu} của bài này — lưu lúc này sẽ XOÁ chúng khỏi bài. `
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
