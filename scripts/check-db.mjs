/* Đối chiếu database THẬT với những gì mã nguồn đang giả định.
 *
 * ══ VÌ SAO CẦN ══
 *
 * Migration ở dự án này chạy tay qua SQL Editor. Nghĩa là luôn có khả năng lệch
 * giữa "mã đã deploy" và "database đã có gì" — và cách duy nhất phát hiện, cho
 * tới nay, là chờ một người dùng thật gặp lỗi.
 *
 * Đã xảy ra hai lần đắt giá:
 *   · Migration 001 chạy nhầm sang project khác. Webhook deploy trót lọt và chỉ
 *     vỡ khi có người trả tiền thật (xem supabase/RUNBOOK.md).
 *   · Bản đầu của 035 gộp DDL với khối tự kiểm vào một transaction. Khối kiểm
 *     `raise exception` → cuộn ngược luôn `alter table`. Người vận hành báo đã
 *     chạy, ứng dụng báo chưa có cột, và cả hai đều đúng.
 *
 * ══ CHẠY BẰNG KHOÁ ANON ══
 *
 * Không cần bí mật nào. Nghĩa là bộ kiểm này còn trả lời được một câu quan
 * trọng hơn: người lạ nhìn thấy gì? Ca `answer_key` bên dưới chính là chỗ đó —
 * nó phải THẤT BẠI khi đọc, và thất bại là kết quả ĐÚNG.
 *
 *   npm run check:db
 */

import { readFileSync } from "node:fs";

const env = Object.fromEntries(
  readFileSync(".env", "utf8").split(/\r?\n/).filter(Boolean)
    .map((l) => [l.slice(0, l.indexOf("=")).trim(), l.slice(l.indexOf("=") + 1).trim()]),
);
const URL_BASE = env.VITE_SUPABASE_URL;
const ANON = env.VITE_SUPABASE_ANON_KEY;

if (!URL_BASE || !ANON) {
  console.log("✗ .env thiếu VITE_SUPABASE_URL hoặc VITE_SUPABASE_ANON_KEY");
  process.exit(1);
}

const ref = URL_BASE.replace(/^https:\/\//, "").replace(/\.supabase\.co.*$/, "");
console.log(`project-ref: ${ref}\n`);

let pass = 0, fail = 0;
const ket = (ok, ten, ghi = "") => {
  if (ok) { pass++; console.log(`  ✓ ${ten}`); }
  else { fail++; console.log(`  ✗ ${ten}${ghi ? "\n      " + ghi : ""}`); }
};

const rest = async (duong) => {
  const r = await fetch(`${URL_BASE}/rest/v1/${duong}`, { headers: { apikey: ANON } });
  let body = null;
  try { body = await r.json(); } catch { /* không phải JSON */ }
  return { status: r.status, body };
};

/* ── 1. Bảng đọc được ──
   Không kiểm nội dung, chỉ kiểm "gọi được và không lỗi". RLS quyết định thấy
   bao nhiêu dòng, và số 0 dòng là hợp lệ với khoá anon. */
for (const bang of ["exercises", "questions", "exams", "exam_sections", "profiles", "tips"]) {
  const { status, body } = await rest(`${bang}?select=id&limit=1`);
  ket(status === 200, `bảng ${bang} đọc được`, `HTTP ${status} · ${body?.message ?? ""}`);
}

/* ── 2. Cột mà mã nguồn đang giả định ──
   Cột thiếu → PostgREST trả 42703 và HUỶ CẢ CÂU, chứ không trả về ít cột hơn.
   Nghĩa là một cột thiếu làm hỏng nguyên màn hình, không phải hỏng một ô. */
const COT_CAN = [
  ["exercises", "id,title,meta,store", "kho đề"],
  ["questions", "id,exercise_id,ord,type,prompt,payload,competence,point_gram", "câu hỏi"],
  ["exams", "id,title,level,duration_min,is_published", "đề thi thử"],
  ["exams", "grille", "thang chấm PE (migration 035)"],
  ["exam_sections", "exam_id,code,exercise_id,minutes,points,ord", "phần thi"],
];
for (const [bang, cot, nhan] of COT_CAN) {
  const { status, body } = await rest(`${bang}?select=${cot}&limit=1`);
  ket(status === 200, `${bang}: ${nhan}`,
    body?.code === "42703"
      ? `THIẾU CỘT — ${body.message}`
      : `HTTP ${status} · ${body?.message ?? ""}`);
}

/* ── 3. Hàm gọi được qua RPC ──
   PGRST202 nghĩa là hàm không có TRONG BỘ NHỚ ĐỆM lược đồ của PostgREST — có
   thể vì hàm chưa tồn tại, cũng có thể vì tồn tại rồi mà chưa nạp lại. Hai thứ
   khác nhau, nên thông báo phải nói ra cả hai. */
const rpc = async (ten, thamSo) => {
  const r = await fetch(`${URL_BASE}/rest/v1/rpc/${ten}`, {
    method: "POST",
    headers: { apikey: ANON, "Content-Type": "application/json" },
    body: JSON.stringify(thamSo),
  });
  let body = null;
  try { body = await r.json(); } catch { /* không phải JSON */ }
  return { status: r.status, body };
};

/* ── 3b. Hành vi của grille_hop_le, chạy trên DATABASE THẬT ──
 *
 * Cùng bộ ca với khối tự đối chiếu trong migration 036 và với `check:bareme`.
 * Ba nơi, ba mục đích:
 *
 *   036          chạy một lần lúc migration, kiểm được cả quyền cấp cột
 *   check:bareme kiểm bản JS (`grilleLuuDuoc`), chạy offline
 *   ở đây        kiểm bản SQL đang CHẠY THẬT, chạy bất cứ lúc nào
 *
 * Cái thứ ba là cái duy nhất phát hiện được việc ai đó `create or replace` đè
 * lên hàm bằng một bản lỏng hơn. Hàm gọi được mà luôn trả `true` thì ràng buộc
 * là đồ trang trí — và không ai nhìn ra điều đó từ bên ngoài.
 *
 * Gọi hàm thuần nên KHÔNG ghi gì. Chạy trên production cũng an toàn. */
const HOP_LE = {
  schema_version: 1, level: "B2", official: true, total: 5,
  criteria: [
    { id: "a", key: "consigne", category: "pragmatique", name: "Bám sát đề", max_score: 2, step: 0.5 },
    { id: "b", key: "argumenter", category: "pragmatique", name: "Lập luận", max_score: 3, step: 0.5 },
  ],
};
const doi = (duong, gia) => {
  const g = structuredClone(HOP_LE);
  const k = duong.split(".");
  let o = g;
  for (const x of k.slice(0, -1)) o = o[x];
  o[k[k.length - 1]] = gia;
  return g;
};

const CA_GRILLE = [
  ["thang hợp lệ được NHẬN", HOP_LE, true],
  ["null được NHẬN (dùng thang chuẩn)", null, true],
  ["tổng lệch bị TỪ CHỐI", doi("total", 6), false],
  ["nhóm lạ bị TỪ CHỐI", doi("criteria.0.category", "linh tinh"), false],
  ["tên rỗng bị TỪ CHỐI", doi("criteria.0.name", ""), false],
  ["thiếu key bị TỪ CHỐI", doi("criteria.0.key", ""), false],
  ["thiếu id bị TỪ CHỐI", doi("criteria.0.id", ""), false],
  ["max_score = 0 bị TỪ CHỐI", doi("criteria.0.max_score", 0), false],
  ["step không chia hết max bị TỪ CHỐI", doi("criteria.0.step", 0.3), false],
  /* step = 0 là ca mà thứ tự đánh giá của OR quyết định: `max % step` là chia
     cho 0, và SQL không hứa hẹn short-circuit. Phải TỪ CHỐI, không được NỔ. */
  ["step = 0 bị TỪ CHỐI, không nổ vì chia 0", doi("criteria.0.step", 0), false],
  ["id trùng bị TỪ CHỐI", doi("criteria.1.id", "a"), false],
  ["mảng tiêu chí rỗng bị TỪ CHỐI", { total: 0, criteria: [] }, false],
  ["không phải object bị TỪ CHỐI", "khong phai object", false],
  ["criteria không phải mảng bị TỪ CHỐI", { total: 0, criteria: "x" }, false],
];

{
  const dau = await rpc("grille_hop_le", { g: null });
  if (dau.status !== 200) {
    ket(false, "hàm grille_hop_le gọi được (migration 035)",
      dau.body?.code === "PGRST202"
        ? "chưa có hàm, HOẶC có rồi mà PostgREST chưa nạp lại lược đồ\n"
          + "      → chạy: notify pgrst, 'reload schema';"
        : `HTTP ${dau.status} · ${JSON.stringify(dau.body)?.slice(0, 120)}`);
    ket(false, "hành vi grille_hop_le (14 ca)", "bỏ qua — chưa gọi được hàm");
  } else {
    ket(true, "hàm grille_hop_le gọi được (migration 035)");
    let hongCa = 0;
    for (const [ten, g, mong] of CA_GRILLE) {
      const { status, body } = await rpc("grille_hop_le", { g });
      if (!(status === 200 && body === mong)) {
        hongCa++;
        console.log(`      ✗ ${ten} → trả về ${JSON.stringify(body)?.slice(0, 60)}, mong ${mong}`);
      }
    }
    ket(hongCa === 0, `hành vi grille_hop_le (${CA_GRILLE.length} ca)`,
      `${hongCa} ca sai — ràng buộc không chặn đúng thứ nó phải chặn`);
  }
}

/* ── 3c. Cửa đọc đáp án của giáo viên phải đóng với khoá anon ──
 *
 * `get_answer_keys` (migration 040) tồn tại để giáo viên sửa bài mà không xoá
 * mất đáp án. Nó là cửa THỨ HAI tới cùng một dữ liệu mà migration 022 đã khoá,
 * nên nó phải khoá chặt bằng đúng chừng ấy.
 *
 * Hai tầng, kiểm cả hai: quyền EXECUTE thu khỏi `anon`, VÀ thân hàm đòi
 * `is_teacher()`. Chỉ kiểm một tầng thì tầng kia hỏng lúc nào không biết. */
{
  const { status, body } = await rpc("get_answer_keys", { p_exercise_ids: ["bat-ky"] });

  /* Bộ kiểm này KHÔNG khẳng định được hàm có tồn tại hay không, và đó là hệ quả
     tất yếu của thiết kế chứ không phải thiếu sót:

       hàm chưa tạo            → PGRST202
       hàm có, anon bị thu quyền → PGRST202 (PostgREST lọc theo quyền của vai)

     Hai trạng thái ấy giống hệt nhau từ phía ngoài. Bản đầu của ca này đòi
     "hàm phải tồn tại", tức là đòi khoá anon nhìn thấy một hàm mà ta vừa cố ý
     giấu — nó không thể xanh, dù mọi thứ đều đúng.

     Việc khẳng định hàm tồn tại + đúng SECURITY DEFINER + đúng quyền do khối tự
     đối chiếu của chính migration 040 làm, nơi đọc được pg_proc.

     Ở đây chỉ kiểm điều DUY NHẤT anon quan sát được, và cũng là điều quan
     trọng nhất: người lạ không lấy được đáp án. */
  const anToan = status !== 200
    || (Array.isArray(body) && body.length === 0);
  ket(anToan, "anon KHÔNG lấy được đáp án qua get_answer_keys",
    `HTTP ${status} · trả về ${JSON.stringify(body)?.slice(0, 100)}`);

  if (status === 200 && Array.isArray(body) && body.length === 0) {
    console.log("      ⓘ gọi được nhưng trả 0 dòng: is_teacher() chặn, còn quyền"
      + " EXECUTE thì chưa thu khỏi anon — xem 040.");
  }
}

/* ── 4. Thứ KHÔNG được lộ ──
 *
 * Đây là phần quan trọng nhất của cả file. `answer_key` giữ đáp án và bài mẫu;
 * migration 022 thu quyền SELECT của anon/authenticated trên đúng cột đó.
 *
 * Nếu ca này chuyển sang ✓ thì nghĩa là ai cũng curl được cả ngân hàng đáp án.
 * Nó đã từng như vậy một lần. */
{
  const { status, body } = await rest("questions?select=answer_key&limit=1");
  ket(status !== 200, "answer_key KHÔNG đọc được bằng khoá anon",
    `HTTP ${status} — đáp án đang lộ! Xem migration 022.\n      ${JSON.stringify(body)?.slice(0, 160)}`);
}

/* Lời giải nói ra đáp án (« Đáp án: guide. »): khoá cột từ 353. Đo 28/12/2026 khoá anon đọc được 8 157 lời giải.
   Đòi đúng 42501: mã lỗi khác (sai tên cột, mất mạng) không chứng minh là đã khoá. */
{
  const { status, body } = await rest("questions?select=explanation&limit=1");
  ket(status !== 200 && body?.code === "42501", "explanation (lời giải) KHÔNG đọc được bằng khoá anon",
    `HTTP ${status} · ${JSON.stringify(body)?.slice(0, 160)} — xem migration 353`);
  for (const [ten, thamSo] of [["loi_giai_bai", { p_exercise_id: "bat-ky" }], ["loi_giai_quan_tri", { p_exercise_ids: ["bat-ky"] }],
    ["dap_an_quan_tri", { p_exercise_ids: ["bat-ky"] }], ["neo_quan_tri", { p_exercise_ids: ["bat-ky"] }]]) {
    const r = await rpc(ten, thamSo);
    ket(r.status !== 200, `anon KHÔNG gọi được ${ten} (352, 361)`, `HTTP ${r.status} · ${JSON.stringify(r.body)?.slice(0, 100)}`);
  }
}

/* Khách mở Luyện thi phải có câu hỏi (362). Trần của vai anon là 3 giây; 30/12 truy vấn cũ vượt trần nên bài nào cũng
   0 câu mà không ai biết. Mỗi câu chỉ được mang đúng ba thứ: mã, thứ tự, loại. */
{
  const luc = Date.now();
  const { status, body } = await rpc("cau_nhe", { p_store: "practice" });
  const cau = status === 200 && body ? Object.values(body).flat() : [];
  ket(cau.length > 1000, "khách đọc được danh sách câu của kho luyện tập (362)",
    `HTTP ${status} · ${cau.length} câu sau ${Date.now() - luc} ms · ${body?.message ?? ""}`);
  ket(cau.length > 0 && cau.every((c) => c.length === 3 && typeof c[0] === "string" && typeof c[2] === "string"),
    "cau_nhe chỉ trả mã, thứ tự, loại câu");
}

/* Bài làm và lượt thi là dữ liệu RIÊNG của từng học sinh. RLS lọc theo
   `auth.uid()`, nên khoá anon phải nhận về MẢNG RỖNG — không phải lỗi, mà là
   không có dòng nào thuộc về "không ai".

   Ca này khác hai ca trên: `answer_key` bị chặn ở mức CỘT (401), còn đây bị
   chặn ở mức DÒNG (200 + rỗng). Nhầm hai cơ chế là chỗ dễ tưởng đã an toàn —
   một bảng trả 200 trông như đọc được, và chỉ số dòng mới nói lên sự thật. */
for (const bang of ["attempts", "answers", "submissions"]) {
  const { status, body } = await rest(`${bang}?select=id&limit=1`);
  ket(status === 200 && Array.isArray(body) && body.length === 0,
    `${bang}: khoá anon KHÔNG thấy dòng nào`,
    status !== 200
      ? `HTTP ${status} · ${body?.message ?? ""}`
      : `thấy ${body?.length} dòng — RLS đang để lộ bài làm của học sinh`);
}

/* Không kiểm đáp án của bảng OUI/NON ở đây được.
 *
 * Từ migration 022, đáp án nằm ở `questions.answer_key` — cột KHÔNG cấp SELECT
 * cho anon, đúng như phải thế. Bản đầu của ca này đọc `payload.answers` và báo
 * "thiếu 16/16 ô" cho một bảng hoàn toàn lành lặn: đáp án của nó đã chuyển sang
 * answer_key từ lâu.
 *
 * Một bộ kiểm không nhìn thấy dữ liệu mà vẫn phán xét thì chỉ sinh ra báo động
 * giả. Phép kiểm ấy chuyển sang 038_tableau_answers_check.sql, chạy trong
 * database nơi đọc được cả hai cột. */

/* `select=*` trên questions cũng phải hỏng, vì PostgREST khai triển `*` thành
   mọi cột kể cả cột bị thu quyền. Đây là lý do exerciseStore phải liệt kê cột,
   và `check:store` canh chỗ đó trong mã nguồn. Ca này canh ở đầu database. */
{
  const { status } = await rest("questions?select=*&limit=1");
  ket(status !== 200, "select=* trên questions bị từ chối (đúng như mong đợi)",
    `HTTP ${status} — cột answer_key có thể đã được cấp lại quyền`);
}

/* ── Migration 046: ba cột danh tính ──
 *
 * PostgREST trả 42703 và HUỶ CẢ CÂU khi gặp cột lạ, nên câu này phân biệt được
 * ba chuyện mà từ phía ứng dụng trông giống hệt nhau:
 *
 *   200 + []      cột có, RLS không cho khoá anon thấy dòng nào — ĐÚNG
 *   42703         cột chưa có, tức 046 chưa vào database NÀY
 *   401/403       cột có nhưng bị thu quyền ở mức cột
 *
 * Ca này tồn tại vì "đã chạy migration rồi" đã bốn lần không đồng nghĩa với
 * "dữ liệu đã đổi" trong dự án này — hai lần vì SQL Editor nối tới database
 * khác, một lần vì khối tự kiểm cuối file cuộn ngược cả DDL ở đầu file. Xem
 * CLAUDE.md. Một câu đo từ ngoài chấm dứt mọi tranh luận trong ba giây. */
{
  const { status, body } = await rest("profiles?select=id,display_name,username,avatar&limit=1");
  ket(status === 200 && Array.isArray(body),
    "046: ba cột danh tính có mặt (display_name, username, avatar)",
    body?.code === "42703"
      ? "PostgREST không thấy cột. Hỏi danh mục hệ thống TRƯỚC, đừng đoán: "
        + "select attnum, attname, attacl from pg_attribute where attrelid = "
        + "'public.profiles'::regclass and attnum > 0 and not attisdropped;  ·  "
        + "Không có 3 cột trong danh sách → 046 chưa thật sự chạy ở đây; câu kiểm "
        + "cuối file cũ từng in cot_moi=3 cho một transaction sau đó cuộn ngược, "
        + "nên ĐỪNG tin số đọc trong cùng lần Run — chạy 048 riêng.  ·  "
        + "Có đủ 3 cột mà ca này vẫn đỏ → bộ nhớ đệm lược đồ của PostgREST, "
        + "chạy notify pgrst, 'reload schema';  ·  "
        + "ĐỪNG dùng information_schema để kết luận: nó lọc theo quyền, và "
        + "column_privileges khai triển quyền mức bảng thành từng cột nên trông "
        + "y hệt quyền cấp theo cột."
      : `HTTP ${status} · ${body?.message ?? ""}`);
}

/* ── Cột thiếu: là CHƯA CÓ, hay là PostgREST CHƯA BIẾT? ──
 *
 * Đường ĐỌC không phân biệt được. Cả hai trường hợp đều ra 42703 với
 * details/hint rỗng, giống hệt một cột bịa hẳn tên.
 *
 * Đường GHI thì nói thẳng. PostgREST kiểm thân yêu cầu với bộ nhớ đệm TRƯỚC
 * khi chạm database, nên nó trả về đúng chữ "schema cache":
 *
 *   PGRST204  Could not find the 'display_name' column of 'profiles'
 *             in the schema cache
 *
 * Đây là PATCH với bộ lọc không khớp dòng nào, và `anon` cũng không có policy
 * update nào trên `profiles` — không ghi được gì kể cả khi muốn. Nó chỉ hỏi
 * bộ nhớ đệm.
 *
 * Còn lại: PGRST204 vẫn KHÔNG phân biệt được "bộ nhớ đệm cũ" với "cột không
 * tồn tại trong database mà PostgREST nối tới". Muốn tách nốt hai cái đó thì
 * phải nhìn từ phía database — xem đầu migration 048. */
{
  const KHONG_KHOP = "id=eq.00000000-0000-0000-0000-000000000000";
  const patch = async (than) => {
    const r = await fetch(`${URL_BASE}/rest/v1/profiles?${KHONG_KHOP}`, {
      method: "PATCH",
      headers: { apikey: ANON, "Content-Type": "application/json" },
      body: JSON.stringify(than),
    });
    let body = null;
    try { body = await r.json(); } catch { /* 204 không có thân */ }
    return { status: r.status, body };
  };

  const cu = await patch({ name: "x" });
  const moi = await patch({ display_name: "x" });

  ket(moi.body?.code !== "PGRST204",
    "046: PostgREST BIẾT cột display_name (bộ nhớ đệm lược đồ)",
    cu.body?.code === "PGRST204"
      ? "cả cột CŨ cũng không thấy — vấn đề rộng hơn 046, đừng dừng ở đây"
      : "bộ nhớ đệm thiếu cột. Cột cũ thì bình thường, nên KHÔNG phải hỏng cả bảng. "
        + "Thử: notify pgrst, 'reload schema'; — nếu chạy rồi mà vẫn vậy thì "
        + "PostgREST đang nối tới database khác với SQL Editor, và cách duy nhất "
        + "buộc nó dựng lại từ đầu là khởi động lại project (Settings → General → "
        + "Restart project). Đó là thao tác hạ tầng, hỏi người vận hành trước.");
}

/* ── Hai hàm RPC phải VÔ HÌNH với khoá anon ──
 *
 * Cả hai là `security definer`. Nếu anon gọi được `update_my_identity` thì bất
 * kỳ ai trên internet cũng ghi được vào hồ sơ người khác; nếu gọi được
 * `username_available` thì cả internet dò được danh sách username.
 *
 * CẢNH BÁO khi đọc kết quả: một hàm đã khoá quyền và một hàm KHÔNG TỒN TẠI trả
 * về cùng một thứ — 404 PGRST202. Ca này chỉ chứng minh "anon không gọi được",
 * KHÔNG chứng minh hàm đã được tạo. Việc đó do ca cột ở trên và khối tự kiểm
 * cuối file 046 lo. Ghi rõ ở đây vì đúng chỗ này dễ tưởng đã xanh là đã xong. */
/* ── Migration 048: chín cột hồ sơ mở rộng ──
 *
 * Cùng cách đọc kết quả với ca 046 ở trên: 200 + [] là ĐÚNG (cột có, RLS
 * không cho khoá anon thấy dòng nào), 42703 nghĩa là 048 chưa vào database
 * NÀY.
 *
 * Ca này quan trọng hơn vẻ ngoài của nó: chừng nào 048 chưa chạy mà mã đã
 * deploy thì trang « Mon Compte » rơi vào nhánh lùi và hiện băng cảnh báo —
 * người dùng vẫn dùng được, nhưng KHÔNG lưu được hồ sơ. Còn nếu ai đó chạy
 * 051 trước 048 thì họ mất cả đường ghi cũ lẫn đường ghi mới. */
{
  const cot = "genre,prenom,nom,adresse,phone,dob,level,goal,school";
  const { status, body } = await rest(`profiles?select=id,${cot}&limit=1`);
  ket(status === 200 && Array.isArray(body),
    "048: chín cột hồ sơ mở rộng có mặt",
    body?.code === "42703"
      ? "PostgREST không thấy cột — 048 chưa chạy trên database NÀY, hoặc bị "
        + "cuộn ngược, hoặc bộ nhớ đệm lược đồ cũ. Chạy trong SQL Editor: "
        + "notify pgrst, 'reload schema'; select current_database(), "
        + "(select count(*) from information_schema.columns where "
        + "table_schema='public' and table_name='profiles' and column_name in "
        + "('genre','prenom','nom','adresse','phone','dob','level','goal',"
        + "'school')) as cot_moi;  ·  cot_moi phải là 9."
      : `HTTP ${status} · ${body?.message ?? ""}`);
}

/* ── Hồ sơ của học sinh KHÔNG được lộ cho khoá anon ──
 *
 * Đây là chính cái lỗ hổng mà 048–051 vá. Trước đó địa chỉ và số điện thoại
 * của cả lớp nằm trong `s:mcf-profiles`, và `kv_auth_read` của 002 cho mọi
 * người ĐÃ ĐĂNG NHẬP đọc nó.
 *
 * Bộ kiểm này chạy bằng khoá anon nên chỉ chứng minh được nửa dưới: người
 * CHƯA đăng nhập không đọc được. Nửa còn lại — học sinh A không đọc được hồ sơ
 * của học sinh B — do RLS `profiles_read_self` (003) giữ, và muốn đo thì phải
 * có phiên đăng nhập thật. Ghi rõ ở đây vì đúng chỗ này dễ tưởng đã xanh là
 * đã xong. */
{
  const { status, body } = await rest("profiles?select=phone,adresse&limit=1");
  ket(status === 200 && Array.isArray(body) && body.length === 0,
    "khoá anon KHÔNG đọc được điện thoại/địa chỉ của ai",
    status !== 200
      ? `HTTP ${status} · ${body?.message ?? ""}`
      : `thấy ${body?.length} dòng — hồ sơ học sinh đang lộ ra ngoài`);
}

/* ── Blob cũ phải ĐÓNG với khoá anon ──
 *
 * `s:mcf-profiles` vẫn còn trong kv_store làm sao lưu (049 cố ý không xoá).
 * Sao lưu thì được, đọc được từ ngoài thì không — bản sao lưu chứa đúng cái
 * dữ liệu vừa đem đi giấu. 002 vốn đã cấm anon; ca này canh cho nó ở nguyên
 * chỗ cấm sau khi 051 viết lại policy đọc. */
{
  const { status, body } = await rest("kv_store?select=key&key=eq.s:mcf-profiles");
  ket(status !== 200 || (Array.isArray(body) && body.length === 0),
    "s:mcf-profiles KHÔNG đọc được bằng khoá anon",
    `HTTP ${status} — blob hồ sơ đang lộ! Xem 002 và 051.`);
}

for (const ham of ["username_available", "update_my_identity"]) {
  const r = await fetch(`${URL_BASE}/rest/v1/rpc/${ham}`, {
    method: "POST",
    headers: { apikey: ANON, "Content-Type": "application/json" },
    body: JSON.stringify({ p_username: "kiem_tra_tu_dong" }),
  });
  ket(r.status === 404 || r.status === 401 || r.status === 403,
    `046: khoá anon KHÔNG gọi được ${ham}()`,
    `HTTP ${r.status} — hàm đang mở cho anon, thu quyền lại ngay`);
}

/* `update_my_profile` (050) mang đúng rủi ro ấy, nặng hơn: nó GHI vào hồ sơ.
   Anon gọi được nghĩa là bất kỳ ai trên internet cũng xoá được địa chỉ và số
   điện thoại của học sinh — cùng lỗ hổng vừa vá, chỉ đổi cửa. */
{
  const r = await fetch(`${URL_BASE}/rest/v1/rpc/update_my_profile`, {
    method: "POST",
    headers: { apikey: ANON, "Content-Type": "application/json" },
    body: JSON.stringify({ p_genre: null, p_prenom: null, p_nom: null,
      p_adresse: null, p_phone: null, p_dob: null,
      p_level: null, p_goal: null, p_school: null }),
  });
  ket(r.status === 404 || r.status === 401 || r.status === 403,
    "050: khoá anon KHÔNG gọi được update_my_profile()",
    `HTTP ${r.status} — hàm đang mở cho anon, thu quyền lại ngay`);
}

/* ── 240: sự kiện học tập ──
   Bảng không cấp quyền nào cho anon/authenticated: đọc phải bị TỪ CHỐI (không
   phải 200 + rỗng như bảng chặn theo dòng). Hàm ghi chỉ cho authenticated; anon
   phải bị từ chối, và từ chối vì QUYỀN (42501), không vì hàm chưa có (PGRST202). */
{
  const { status, body } = await rest("su_kien_hoc?select=id&limit=1");
  ket(status !== 200 && body?.code !== "42P01" && body?.code !== "PGRST205",
    "240: khoá anon KHÔNG đọc được su_kien_hoc",
    status === 200 ? "đọc được: quyền bảng chưa thu" : `HTTP ${status} · ${body?.code} · ${body?.message ?? ""} (bảng chưa có?)`);
  const r = await rpc("ghi_su_kien", { p_ds: [] });
  ket(r.body?.code === "42501",
    "240: ghi_su_kien có trên máy chủ và khoá anon KHÔNG gọi được",
    r.body?.code === "PGRST202" ? "hàm chưa có trong bộ nhớ đệm PostgREST: 240 chưa chạy hoặc cần notify pgrst"
      : `HTTP ${r.status} · ${JSON.stringify(r.body)?.slice(0, 160)}`);
}

/* ── 244: kỳ thi mục tiêu + ngày thi ── cột có (200 + rỗng với anon), hàm ghi không mở cho anon. */
{
  const { status, body } = await rest("profiles?select=id,ky_thi,ngay_thi&limit=1");
  ket(status === 200 && Array.isArray(body), "244: cột profiles.ky_thi, ngay_thi có mặt",
    body?.code === "42703" ? "chưa có cột: 244 chưa chạy" : `HTTP ${status} · ${body?.message ?? ""}`);
  const r = await rpc("dat_muc_tieu_thi", { p_ky_thi: null, p_ngay_thi: null });
  ket(r.body?.code === "42501", "244: dat_muc_tieu_thi có và khoá anon KHÔNG gọi được",
    r.body?.code === "PGRST202" ? "hàm chưa có: 244 chưa chạy" : `HTTP ${r.status} · ${JSON.stringify(r.body)?.slice(0, 160)}`);
}

/* ── 247: chỉ số học sinh ── chỉ giáo viên; anon gọi phải 42501, và hàm tính bên trong
   không phơi qua API (gọi thẳng là bỏ qua is_teacher()). */
{
  const r = await rpc("chi_so_hoc_sinh", { p_user: "00000000-0000-0000-0000-000000000000" });
  ket(r.body?.code === "42501", "247: chi_so_hoc_sinh có và khoá anon KHÔNG gọi được",
    r.body?.code === "PGRST202" ? "hàm chưa có: 247 chưa chạy" : `HTTP ${r.status} · ${JSON.stringify(r.body)?.slice(0, 160)}`);
  const t = await rpc("_chi_so_tinh", { p_user: "00000000-0000-0000-0000-000000000000" });
  ket(t.body?.code === "42501" || t.body?.code === "PGRST202", "247: khoá anon KHÔNG gọi thẳng được _chi_so_tinh",
    `HTTP ${t.status} · ${JSON.stringify(t.body)?.slice(0, 160)}`);
}

console.log(fail
  ? `\n${pass} đạt, ${fail} hỏng — database chưa khớp với mã nguồn`
  : `\n${pass} đạt, 0 hỏng — database khớp với mã nguồn`);
process.exit(fail ? 1 : 0);
