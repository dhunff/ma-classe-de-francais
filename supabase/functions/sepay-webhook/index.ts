/* Webhook SePay → cấp quyền tự động.
 *
 * Chạy phía máy chủ, giữ service_role, nên là nơi DUY NHẤT ghi được vào
 * exercise_access. Trình duyệt bị RLS chặn hoàn toàn (xem migration 001).
 *
 * Biến môi trường cần đặt (supabase secrets set ...):
 *   SEPAY_HMAC_SECRET        bí mật ký HMAC-SHA256 — cách nên dùng
 *   (SEPAY_TOKEN đã bỏ — API Key thay bằng HMAC, xem phần xác thực bên dưới)
 *   SUPABASE_URL             có sẵn trong môi trường Edge Function
 *   SUPABASE_SERVICE_ROLE_KEY có sẵn trong môi trường Edge Function
 */

/* GHIM PHIÊN BẢN — đừng đổi thành `@2`.
 *
 * `@supabase/supabase-js@2` trỏ tới bản v2 MỚI NHẤT tại thời điểm hàm khởi
 * động nguội. Hành vi của hàm đổi được mà không ai deploy gì, và không có
 * dòng nào trong git ghi lại việc đó.
 *
 * Đã trả giá ngày 28–30/08/2026: `auth.getUser()` thôi đọc header
 * `Authorization` đặt ở `global.headers`. Hàm `grade` vì thế không nhận ra
 * người gọi, và vì phần ghi `attempts` nằm trong `if (userId)` còn câu
 * `return` nằm ngoài, nó vẫn chấm và vẫn TRẢ ĐIỂM ĐÚNG trong khi không lưu
 * gì cả. Hai ngày đi tìm một lỗi không nằm trong mã của mình.
 *
 * 2.112.4 là bản `@2` đang phân giải ra tại lúc ghim (đo bằng header
 * `X-Esm-Path` của esm.sh), tức là ĐÚNG bản đang chạy — ghim vào nó không
 * đổi hành vi gì, chỉ khoá lại chuyện trôi.
 *
 * Nâng cấp thì sửa số ở đây, deploy, rồi KIỂM: một lượt thi phải để lại dòng
 * trong `attempts`. Nâng phiên bản là một quyết định, không phải chuyện xảy
 * ra sau lưng. */
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.112.4";
// @ts-ignore — JS thuần, dùng chung với bộ kiểm chạy bằng Node
import { findSignature, findTimestamp, candidateBodies, verifyAny, verifySignature,
  timestampConLai, CUA_SO_GIAY } from "../_shared/hmac.js";
// @ts-ignore — JS thuần, dùng chung với trình duyệt và bộ kiểm
import { docCkVip } from "../_shared/goiVip.js";

/* Công thức ký của SePay: `timestamp + "." + body`.
 *
 * ĐO ĐƯỢC, không đoán. Hàm từng thử bốn cách và ghi lại cách nào khớp; giao
 * dịch #76732769 (26/08 11:37) trả về `ts.raw`, lưu trong `webhook_diag`. */
const CONG_THUC = "ts.raw";

/* Ngân hàng thường viết hoa và bỏ dấu nội dung chuyển khoản, nên phải chuẩn
   hoá cả hai phía trước khi so. "Đỗ Hùng" có thể về thành "DO HUNG". */
/* PHẢI GIỐNG HỆT `memoSafe` trong src/shared/access.js.
   Ngân hàng chỉ giữ chữ và số trong nội dung chuyển khoản — dấu gạch, dấu
   chấm, dấu tiếng Việt đều bị nuốt. Bỏ hết ở cả hai đầu thì dù ngân hàng có
   cắt gì cũng vẫn khớp. */
const normalize = (s: string) =>
  String(s ?? "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/gi, "d")
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "");

/* Giá của gói duy nhất trước migration 326. Chỉ dùng khi database chưa có nhan_tien_vip. */
const GIA_CU = 99000;

/* Memo do client sinh: `LMS <tên đã bỏ khoảng trắng, tối đa 12> <6 ký tự cuối id>` */
const parseMemo = (content: string) => {
  const m = normalize(content).match(/LMS([A-Z0-9]{1,12})([A-Z0-9]{6})$/);
  if (m) return { student: m[1], exSuffix: m[2] };
  const loose = String(content ?? "").trim().split(/\s+/);
  const i = loose.findIndex((w) => normalize(w) === "LMS");
  if (i >= 0 && loose.length >= i + 3) {
    return { student: normalize(loose[i + 1]), exSuffix: normalize(loose[i + 2]) };
  }
  return null;
};

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });

Deno.serve(async (req) => {
  if (req.method !== "POST") return json(405, { error: "method_not_allowed" });

  /* ── 1. Xác thực ──
   *
   * Thiếu bước này thì bất kỳ ai cũng gọi được và tự cấp quyền cho mình.
   *
   * CHỈ MỘT ĐƯỜNG: HMAC-SHA256. Bí mật không bao giờ rời khỏi hai đầu, và chữ
   * ký phủ từng byte nên sửa số tiền giữa đường là chữ ký hỏng.
   *
   * Từng có thêm nhánh API Key, cố ý, để không cắt đường trong lúc chuyển đổi
   * — đổi cấu hình bên SePay và deploy hàm này không xảy ra cùng lúc, và nếu
   * hàm chỉ nhận HMAC trong khi SePay còn gửi API Key thì mọi giao dịch ở
   * quãng giữa bị từ chối. Đã xảy ra thật: 94.000₫ phải cấp quyền bằng tay
   * (migration 033).
   *
   * Chuyển xong thì nhánh đó bị GỠ. Giữ một đường xác thực yếu hơn nghĩa là độ
   * an toàn do đường yếu nhất quyết định, và một nhánh không ai đi cũng là
   * nhánh không ai thấy khi nó hỏng.
   *
   * Body phải đọc dưới dạng CHUỖI THÔ. Chữ ký tính trên từng byte nhận được;
   * `req.json()` rồi `JSON.stringify` lại có thể đổi thứ tự khoá hay cách
   * escape unicode, và chữ ký sẽ hỏng dù dữ liệu y hệt. */
  const raw = await req.text();

  const hmacSecret = Deno.env.get("SEPAY_HMAC_SECRET") ?? "";

  const sig = findSignature(req.headers);
  const ts = findTimestamp(req.headers);
  let authed = false;
  let cach = "";
  let dinhDang = "";

  if (hmacSecret && sig) {
    /* CHỈ chấp nhận CONG_THUC. Nhận nhiều công thức nghĩa là không còn biết
       mình đang xác minh cái gì: nếu SePay đổi cách ký, bản "thử cả bốn" vẫn
       khớp một cách nào đó và ta không hay biết, còn bản ghim trả 401 ngay và
       hiện trong nhật ký SePay. Hỏng ồn ào hơn hẳn hỏng lặng lẽ. */
    const canKy = candidateBodies(raw, ts).find((c: any) => c.label === CONG_THUC);
    if (canKy) {
      authed = await verifySignature(hmacSecret, canKy.value, sig.value);
      if (authed) { dinhDang = CONG_THUC; cach = `hmac:${sig.header}:${CONG_THUC}`; }
    }

    /* Không khớp → thử nốt các cách khác, CHỈ để chẩn đoán. Không chấp nhận
       chúng: biết SePay đã đổi sang kiểu nào là thông tin quý, nhưng lặng lẽ
       chấp nhận kiểu mới thì lại quay về đúng chỗ vừa thoát ra. */
    if (!authed) {
      dinhDang = (await verifyAny(hmacSecret, candidateBodies(raw, ts), sig.value)) ?? "";
    }
  }

  /* Timestamp quá cũ → từ chối. Kiểm SAU khi chữ ký hợp lệ: timestamp nằm
     trong phần được ký, nên chữ ký sai thì bàn về tuổi của nó là vô nghĩa. */
  if (authed && ts) {
    const tuoi = timestampConLai(ts);
    if (!tuoi.ok) {
      return json(401, { error: "timestamp_too_old", age_seconds: tuoi.age,
                         window_seconds: CUA_SO_GIAY });
    }
  }

  if (!authed) {
    /* Liệt kê TÊN header đã nhận, không kèm giá trị. Tài liệu SePay không nằm
       trong tay lúc viết, nên nếu họ dùng một tên header khác danh sách đã
       biết, dòng này là thứ chỉ ra ngay — thay vì để ta đoán mò. */
    return json(401, {
      error: "unauthorized",
      hmac_configured: !!hmacSecret,
      signature_header_found: sig?.header ?? null,
      timestamp_header_found: ts ? true : false,
      format_pinned: CONG_THUC,
      /* Nếu chữ ký khớp một công thức KHÁC, nói ra. Đó là dấu hiệu SePay đã
         đổi cách ký — thứ cần biết ngay, và là lý do bản ghim vẫn chạy hết
         các cách để CHẨN ĐOÁN dù chỉ chấp nhận một. */
      format_would_match: dinhDang || null,
      formats_known: candidateBodies("", ts).map((c) => c.label),
      headers_seen: [...req.headers.keys()].filter((h) => h !== "authorization"),
    });
  }

  let payload: Record<string, unknown>;
  try { payload = JSON.parse(raw); } catch { return json(400, { error: "bad_json" }); }

  // SePay chỉ quan tâm tiền VÀO.
  const direction = String(payload.transferType ?? "");
  if (direction && direction !== "in") return json(200, { auth: cach, ignored: "not_incoming" });

  const content = String(payload.content ?? payload.description ?? "");
  const amount = Math.round(Number(payload.transferAmount ?? payload.amount ?? 0));
  const ref = String(payload.id ?? payload.referenceCode ?? "");
  if (!ref) return json(400, { error: "missing_reference" });

  /* Mã gói dài 5, 6 hoặc 7 ký tự nên nhận riêng, trước cách « 6 ký tự cuối » của bài lẻ. */
  const vip = docCkVip(content);
  const parsed = vip ? { student: vip.hocSinh, exSuffix: vip.maCk } : parseMemo(content);
  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  );

  const treo = (lyDo: string) => supabase.from("thanh_toan_treo").upsert({ ref, noi_dung: content.slice(0, 300), so_tien: amount, ly_do: lyDo }, { onConflict: "ref", ignoreDuplicates: true });

  /* Tiền vào mà không nhận ra nội dung (30/12): để lại ở thanh_toan_treo cho quản trị xem, KHÔNG cấp gì. Tài khoản
     cũng nhận tiền ngoài FRACILE, nên nhãn chỉ nói « chưa nhận ra nội dung ». Ghi hỏng thì trả 500 để SePay gửi lại:
     trả 200 lúc này là mất dấu khoản tiền. */
  const deLai = async (lyDo: string, them: Record<string, unknown>) => {
    if (amount > 0) {
      const { error } = await treo(lyDo);
      if (error) return json(500, { error: "hold_write_failed", detail: error.message });
    }
    return json(200, { auth: cach, ignored: lyDo, ...them });
  };
  if (!parsed) return await deLai("memo_unrecognised", { content });

  /* Ghi lại công thức ký đã khớp — xem migration 034.
   *
   * PHẢI `await`. Bản đầu bắn promise rồi đi tiếp, với lý do "không chặn
   * luồng". Nhưng Edge Function huỷ isolate ngay sau khi trả phản hồi, nên một
   * promise không await gần như chắc chắn chết trước khi ghi xong — nó không
   * chặn luồng bằng cách KHÔNG BAO GIỜ CHẠY. Bảng vẫn trống sau giao dịch
   * thành công, và ta lại không biết vì sao.
   *
   * Await một upsert nhỏ tốn vài mili-giây. Bọc try/catch để giữ đúng nguyên
   * tắc ban đầu: ghi hỏng thì học sinh vẫn phải được cấp quyền — quan sát vận
   * hành không bao giờ quan trọng hơn người đã trả tiền. */
  if (dinhDang) {
    try {
      const { error: diagErr } = await supabase.from("webhook_diag").upsert({
        ten: "sepay_signature_format",
        gia_tri: dinhDang,
        lan_cuoi: new Date().toISOString(),
      }, { onConflict: "ten" });
      if (diagErr) console.warn("[webhook] không ghi được webhook_diag:", diagErr.message);
    } catch (e) {
      console.warn("[webhook] webhook_diag ném lỗi:", (e as Error)?.message);
    }
  }

  /* ── BỐN GÓI VIP (26/12, migration 326) ──
     Nội dung `LMS <tên> VIP7N | VIP1TH | VIP3TH | VIP1NAM`. Giá, mã ưu đãi, số ngày do nhan_tien_vip quyết ở
     database: có đơn chờ khớp số tiền thì theo đơn, không thì theo giá bán. Tiền về mà không cấp được thì
     nằm ở thanh_toan_treo cho giáo viên xử lý. */
  if (vip) {
    const { data: ps, error: hsErr } = await supabase.from("profiles").select("id, name").eq("role", "eleve").range(0, 9999);
    if (hsErr) return json(500, { error: "profile_read_failed", detail: hsErr.message });
    const hop = (ps ?? []).filter((p: any) => normalize(String(p.name ?? "")).slice(0, 12) === vip.hocSinh);
    /* Hai học sinh trùng 12 ký tự đầu tên thì không đoán: cấp nhầm là người
       này trả tiền, người kia được VIP. */
    if (hop.length !== 1) {
      const lyDo = hop.length ? "vip_student_ambiguous" : "student_not_found";
      await treo(lyDo);
      return json(200, { auth: cach, ignored: lyDo, memo: vip });
    }
    const { data: kq, error: vipErr } = await supabase.rpc("nhan_tien_vip", { p_user: hop[0].id, p_ma_ck: vip.maCk, p_ref: ref, p_so_tien: amount });
    if (vipErr?.code === "PGRST202" && vip.maCk === "VIP1TH") {
      /* Database chưa có 326: gói 30 ngày với giá cũ, như trước. */
      if (amount < GIA_CU) return json(200, { auth: cach, ignored: "vip_amount_too_low", amount, price: GIA_CU });
      const { data: cu, error: cuErr } = await supabase.rpc("gia_han_vip", { p_user: hop[0].id, p_ref: ref, p_so_tien: amount, p_so_ngay: 30 });
      if (cuErr) return json(500, { error: "vip_write_failed", detail: cuErr.message });
      return json(200, { ok: true, auth: cach, vip: cu, student: hop[0].name, amount });
    }
    if (vipErr) return json(500, { error: "vip_write_failed", detail: vipErr.message });
    if (!kq?.ok) return json(200, { auth: cach, ignored: `vip_${kq?.ly_do ?? "rejected"}`, amount, price: kq?.gia });
    return json(200, { ok: true, auth: cach, vip: kq, student: hop[0].name, amount });
  }

  /* ── BỘ FLASHCARD TRẢ PHÍ (10/10, migration 130) ──
     Nội dung `LMS <tên> BO<4 ký tự cuối id bộ>`. Giá đọc ở máy chủ; mua_bo_the
     tự từ chối khi thiếu tiền và bỏ qua giao dịch đã xử lý (ref duy nhất).
     Không khớp bộ nào thì rơi xuống nhánh bài tập như cũ. Không cấp được thì để lại ở thanh_toan_treo (30/12). */
  if (parsed.exSuffix.startsWith("BO")) {
    const { data: bos, error: boErr } = await supabase.from("the_bo").select("id, ten").eq("tra_phi", true);
    if (boErr) return json(500, { error: "deck_read_failed", detail: boErr.message });
    const khopBo = (bos ?? []).filter((b: any) => normalize(String(b.id)).slice(-4) === parsed.exSuffix.slice(2));
    if (khopBo.length > 1) return await deLai("deck_ambiguous", { memo: parsed });
    if (khopBo.length === 1) {
      const { data: ps, error: hsErr } = await supabase.from("profiles").select("id, name").eq("role", "eleve");
      if (hsErr) return json(500, { error: "profiles_read_failed", detail: hsErr.message });
      const hop = (ps ?? []).filter((p: any) => normalize(String(p.name ?? "")).slice(0, 12) === parsed.student);
      if (hop.length !== 1) return await deLai(hop.length ? "deck_student_ambiguous" : "deck_student_not_found", { memo: parsed });
      const { data: kq, error: muaErr } = await supabase.rpc("mua_bo_the", { p_bo: khopBo[0].id, p_user: hop[0].id, p_ref: ref, p_so_tien: amount });
      if (muaErr) return json(500, { error: "deck_write_failed", detail: muaErr.message });
      if (!kq?.ok) return await deLai(`deck_${String(kq?.ly_do ?? "rejected").toLowerCase()}`, { amount, price: kq?.gia });
      return json(200, { ok: true, auth: cach, deck: khopBo[0].ten, student: hop[0].name, amount, duplicate: !!kq?.trung });
    }
  }

  // 2. Tìm bài tập. Giá lấy từ máy chủ, KHÔNG lấy từ bất cứ thứ gì client gửi.
  /* ── Tìm bài tập trong BẢNG `exercises` ──
   *
   * Trước đây đoạn này đọc hai blob `s:mcf-practice` và `s:mcf-exercises`.
   * Đó là nguồn đúng cho tới migration 010; từ khi ứng dụng ghi thẳng vào bảng
   * `exercises`, hai blob đó đóng băng thành bản sao lưu.
   *
   * Hậu quả: mọi bài tạo SAU lần chuyển đổi đều không có trong blob, nên
   * webhook trả `exercise_not_found` và KHÔNG BAO GIỜ cấp quyền. Học sinh
   * chuyển tiền xong, màn hình chờ quay mãi, không ai biết vì sao. Đã đối
   * chiếu trên dữ liệu thật: 41 bài trong bảng, 39 trong blob, 2 bài chỉ có ở
   * bảng.
   *
   * Bài học chung: chuyển nguồn dữ liệu thì phải đi hết MỌI nơi đọc nó — kể cả
   * những nơi không nằm trong `src/`. Edge Function không bị `check:store` soi
   * vì bộ kiểm đó chỉ quét thư mục src.
   *
   * `isPremium` và `price` nằm trong cột `meta` (jsonb), không phải cột riêng —
   * xem EX_META trong shared/exerciseMap.js. */
  const { data: exRows, error: readErr } = await supabase
    .from("exercises").select("id, title, meta");
  if (readErr) return json(500, { error: "exercise_read_failed", detail: readErr.message });

  /* Chuẩn hoá TRƯỚC rồi mới cắt 6 ký tự cuối — ngược lại thì "prac-paid"
     ra "C-PAID" trong khi ngân hàng gửi về "CPAID". */
  const khop = (exRows ?? []).filter(
    (e: any) => normalize(String(e?.id ?? "")).slice(-6) === parsed.exSuffix,
  );

  /* Hai bài trùng 6 ký tự cuối thì không đoán bừa. Cấp nhầm bài là học sinh
     trả tiền cho bài A mà mở được bài B, và không có gì lần ra được. */
  if (khop.length > 1) {
    return json(200, { auth: cach, ignored: "exercise_ambiguous", memo: parsed,
                       ids: khop.map((e: any) => e.id) });
  }
  const row: any = khop[0];
  /* Gõ sai mã gói (« VIP1T ») bị đọc thành mã bài và rơi vào đây. */
  if (!row) return await deLai("memo_unrecognised", { memo: parsed });

  const exercise = { id: row.id, title: row.title, ...(row.meta ?? {}) };

  // 3. Đối chiếu số tiền. Thiếu thì không cấp — chuyển thiếu vẫn là chưa mua.
  const price = Math.round(Number(exercise.price ?? 0));
  if (!exercise.isPremium || price <= 0) return json(200, { auth: cach, ignored: "exercise_not_paid" });
  if (amount < price) return json(200, { auth: cach, ignored: "amount_too_low", amount, price });

  /* 4. Khớp tên học sinh với người có thật, để không cấp cho tên bịa.

     Tìm ở CẢ HAI nơi. `profiles` là những người đã tự đăng ký — kể từ khi có
     đăng ký tự phục vụ thì phần lớn học sinh chỉ nằm ở đó. `s:mcf-accounts`
     là danh bạ giáo viên gõ tay, vẫn còn dùng cho người được ghi danh trước.
     Chỉ tra một nơi thì người ở nơi kia trả tiền xong vẫn bị khoá ngoài. */
  let student: string | null = null;

  const { data: profiles } = await supabase
    .from("profiles").select("name").eq("role", "eleve");
  student = (profiles ?? [])
    .find((p: any) => normalize(String(p.name ?? "")).slice(0, 12) === parsed.student)?.name ?? null;

  if (!student) {
    const { data: accRows } = await supabase
      .from("kv_store").select("value").eq("key", "s:mcf-accounts").maybeSingle();
    try {
      const accounts = JSON.parse(accRows?.value ?? "[]");
      student = accounts.find((a: any) => normalize(a.name).slice(0, 12) === parsed.student)?.name ?? null;
    } catch { /* danh sách hỏng — coi như không khớp */ }
  }

  if (!student) return json(200, { auth: cach, ignored: "student_not_found", memo: parsed });

  // 5. Ghi quyền. `ref` là unique nên SePay gửi lại cùng giao dịch cũng không
  //    tạo bản ghi thứ hai; upsert theo (student, exercise_id) để mua lại không vỡ.
  const { error: writeErr } = await supabase
    .from("exercise_access")
    .upsert(
      { student, exercise_id: exercise.id, status: "PURCHASED", amount, ref },
      { onConflict: "student,exercise_id" },
    );
  if (writeErr) {
    // Trùng `ref` nghĩa là đã xử lý giao dịch này rồi — không phải lỗi.
    if (String(writeErr.code) === "23505") return json(200, { ok: true, auth: cach, duplicate: true });
    return json(500, { error: "write_failed", detail: writeErr.message });
  }

  /* `auth` cho biết request này qua cửa nào. Cần nó để biết chắc SePay đã
     chuyển sang HMAC thật — không có nó thì ta chỉ thấy "ok" và tưởng đã
     chuyển xong trong khi vẫn đang đi cửa API Key. */
  return json(200, { ok: true, auth: cach, student, exercise_id: exercise.id, amount });
});
