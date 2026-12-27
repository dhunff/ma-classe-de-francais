import { GRILLE, GRILLE_CU } from "../screens/exam/delfGrille.js";
import { BAREME, NHOM_CUA, THU_TU_NHOM } from "./peBareme.js";

const lamTron = (n) => Math.round(n * 2) / 2;

/* Thang này có còn ĐÚNG là thang chuẩn không.
 *
 * ══ VÌ SAO KHÔNG DÙNG CỜ "ĐÃ BẤM SỬA" ══
 *
 * Bản đầu đặt `official: false` ngay khi giáo viên chọn « Thang riêng », kể cả
 * khi họ chưa đổi gì. Kết quả có thật trong dữ liệu: một đề mang thang giống
 * hệt thang chuẩn B1 — 10 tiêu chí, 13/5/7, đủ mốc — nhưng học sinh vẫn đọc
 * dòng « không phải thang DELF chính thức ».
 *
 * Cảnh báo sai làm hỏng chính nó. Người đọc nó vài lần rồi sẽ bỏ qua, và lần
 * thang lệch thật thì cũng bỏ qua nốt.
 *
 * Nên so bằng NỘI DUNG, không bằng lịch sử thao tác. So `id`, `name`, `category`
 * và `max_score` — bốn thứ quyết định điểm và cách hiển thị. `description` cố ý
 * KHÔNG so: giáo viên viết lại lời giải thích cho lớp mình là việc nên khuyến
 * khích, và nó không đổi thang điểm chút nào. */
/* Đưa một thang ĐÃ LƯU về dạng dùng được hôm nay.
 *
 * ══ VÌ SAO CẦN ══
 *
 * Thang giáo viên soạn nằm trong `exams.grille` dưới dạng JSON đông cứng —
 * chụp lại thang chuẩn tại thời điểm bấm nút. Nghĩa là mỗi lần thang chuẩn đổi,
 * mọi thang đã lưu vẫn giữ bản cũ. Nhãn tiếng Việt (`label_vi`) và mô tả tiếng
 * Việt (`aide_vi`) thêm sau, nên thang lưu trước đó mang toàn tiếng Pháp.
 *
 * ══ NÂNG CÁI GÌ, VÀ KHÔNG NÂNG CÁI GÌ ══
 *
 * Chỉ thay khi giá trị đang lưu ĐÚNG BẰNG bản mặc định tiếng Pháp — tức là
 * giáo viên chưa đụng vào nó. Khác một chữ nghĩa là họ đã tự viết, và viết lại
 * lời giải thích cho lớp mình là việc nên khuyến khích; ghi đè lên đó là xoá
 * công của người khác.
 *
 * `max_score` KHÔNG bao giờ đụng tới. Đó là con số quyết định điểm; tự ý sửa nó
 * là đổi kết quả chấm của một buổi thi đã diễn ra.
 */
export function chuanHoaGrille(g, level) {
  if (!g || !Array.isArray(g.criteria)) return g ?? null;
  const lv = g.level ?? level;
  /* Đề còn lưu BẢN CHÉP NGUYÊN của thang chuẩn trước 27/12 (giáo viên chưa sửa gì) thì dùng thang chuẩn hiện hành.
     Đã đổi dù chỉ nửa điểm thì là thang của giáo viên: giữ nguyên. */
  if (GRILLE_CU[lv] && khopThang(g, rubricCu(lv))) return grilleToRubric(lv);
  const theoId = new Map(grilleToRubric(lv).criteria.map((c) => [c.id, c]));

  const criteria = g.criteria.map((c) => {
    const g0 = theoId.get(c.id);
    if (!g0) return c;                       // tiêu chí giáo viên tự thêm
    const moi = { ...c };
    if (String(c.name ?? "").trim() === String(g0.name_fr).trim()) moi.name = g0.name;
    if (String(c.description ?? "").trim() === String(g0.description_fr).trim()) {
      moi.description = g0.description;
    }
    return moi;
  });

  /* `official` luôn tính lại. Cờ trong JSON có thể cũ hơn dữ liệu quanh nó, và
     một cảnh báo sai đọc vài lần là người ta bỏ qua — kể cả lần đúng. */
  return { ...g, criteria, official: giongThangChuan({ ...g, criteria }, lv) };
}

export const giongThangChuan = (g, level) => khopThang(g, grilleToRubric(level));

function khopThang(g, chuan) {
  if (!g || !Array.isArray(g.criteria)) return false;
  if (g.criteria.length !== chuan.criteria.length) return false;

  const theoId = new Map(chuan.criteria.map((c) => [c.id, c]));
  return g.criteria.every((c) => {
    const g0 = theoId.get(c.id);
    if (!g0) return false;
    /* Chấp nhận CẢ tên Việt lẫn tên Pháp.
       Thang lưu trước khi có `label_vi` mang tên tiếng Pháp. So chặt với tên
       Việt thì mọi thang cũ đột nhiên bị coi là "giáo viên đã sửa" và học sinh
       đọc một cảnh báo mà không ai gây ra — một lần đổi nhãn hiển thị biến
       thành một lần đổi ý nghĩa dữ liệu. */
    const ten = String(c.name).trim();
    const trungTen = ten === String(g0.name).trim() || ten === String(g0.name_fr).trim();
    return trungTen
      && c.category === g0.category
      && lamTron(Number(c.max_score)) === lamTron(Number(g0.max_score));
  });
}

/* Thang có lưu được không.
 *
 * ══ PHẢI KHỚP VỚI `public.grille_hop_le` (migration 035) ══
 *
 * Ràng buộc thật nằm ở database — đó là lớp không đi vòng được. Hàm này chỉ
 * tồn tại để nói cho giáo viên biết TIÊU CHÍ NÀO sai, thay vì để Postgres trả
 * về "vi phạm ràng buộc exams_grille_hop_le" sau khi họ đã soạn xong.
 *
 * Chặt hơn phía SQL thì không sao — chỉ là từ chối sớm. LỎNG hơn thì hỏng:
 * giao diện cho bấm Lưu, rồi database từ chối, và thông báo lỗi không giúp gì.
 * `check:bareme` chạy lại đúng các ca trong khối tự đối chiếu của 035 để hai
 * đầu không trôi khỏi nhau.
 *
 * Ở đây (JS) chứ không ở GrilleEditor.jsx: bộ kiểm chạy bằng node, và node
 * không đọc được JSX. Một hàm không kiểm được thì sớm muộn cũng sai. */
export function grilleLuuDuoc(g) {
  if (!g) return { ok: true };                       // null = dùng thang chuẩn
  if (!Array.isArray(g.criteria) || !g.criteria.length) {
    return { ok: false, vi: "Thang chưa có tiêu chí nào." };
  }
  const ids = new Set();
  for (const c of g.criteria) {
    const ten = String(c.name || "").trim();
    if (!ten) return { ok: false, vi: "Có tiêu chí chưa đặt tên." };
    if (!String(c.id || "").trim()) return { ok: false, vi: `« ${ten} » thiếu mã.` };
    if (!String(c.key || "").trim()) return { ok: false, vi: `« ${ten} » thiếu khoá.` };
    if (!(Number(c.max_score) > 0)) return { ok: false, vi: `« ${ten} » phải có điểm tối đa lớn hơn 0.` };
    if (!(Number(c.step) > 0)) return { ok: false, vi: `« ${ten} » thiếu bước nhảy.` };
    if (Number(c.max_score) % Number(c.step) !== 0) {
      return { ok: false, vi: `« ${ten} »: ${c.max_score} không chia hết cho bước ${c.step}, nên không kéo tới điểm tối đa được.` };
    }
    if (!THU_TU_NHOM.includes(c.category)) return { ok: false, vi: `« ${ten} » chưa xếp vào nhóm nào.` };
    if (ids.has(c.id)) return { ok: false, vi: "Có hai tiêu chí trùng mã." };
    ids.add(c.id);
  }
  const tong = lamTron(g.criteria.reduce((n, c) => n + Number(c.max_score), 0));
  if (tong !== lamTron(Number(g.total))) {
    return { ok: false, vi: `Tổng ghi ${g.total} nhưng cộng ra ${tong}.` };
  }
  return { ok: true };
}

/* Chuyển `GRILLE` sang lược đồ rubric mà giao diện tự chấm dùng.
 *
 * ══ VÌ SAO CẦN MỘT LỚP CHUYỂN ĐỔI ══
 *
 * Hai dạng dữ liệu tồn tại vì hai lý do khác nhau:
 *
 *   `GRILLE`  — thang chính thức, viết cho người đọc đối chiếu với bản in.
 *               `{ id, max, label, aide }`, không nhóm, không mốc.
 *   `rubric`  — thứ giáo viên sẽ SỬA ĐƯỢC, lưu ở cột `grille jsonb` trên
 *               `exams`. `{ id, key, category, name, max_score, step, bareme }`
 *
 * Giao diện chỉ được biết dạng thứ hai. Nhờ vậy khi cột `grille` có dữ liệu
 * thật, việc duy nhất phải làm là truyền nó vào thay cho hàm này — không phải
 * đi sửa giao diện. Nếu giao diện đọc thẳng `GRILLE` thì mọi thang tuỳ chỉnh
 * đều đòi một nhánh `if` mới ở đâu đó.
 *
 * ══ THIẾU DỮ LIỆU THÌ LÙI, KHÔNG BIẾN MẤT ══
 *
 * `bareme` vắng (A1, A2, hoặc thang giáo viên tự soạn) → dùng `aide` của
 * grille. `category` lạ → xếp vào `pragmatique`, vì rơi ra ngoài mọi nhóm nghĩa
 * là biến mất khỏi màn hình và không ai biết mình đang chấm thiếu tiêu chí.
 */
export const grilleToRubric = (level) => dungRubric(GRILLE[level] ?? GRILLE.B1, BAREME[level] ?? {}, level);
/* Thang B1, B2 trước 27/12, không có mốc: chỉ để đọc phiếu cũ. */
const rubricCu = (level) => dungRubric(GRILLE_CU[level], {}, level);

/* Thang để HIỆN một phiếu đã chấm. Phiếu cũ mang mã tiêu chí của thang cũ: hiện nó bằng thang mới thì mất tiêu chí
   và « 2/2 » thành « 2/5 ». `rubric` (thang của đề hoặc thang chuẩn) thắng khi nó có đủ mã trong phiếu. */
export function rubricCuaPhieu(level, tieuChi, rubric = grilleToRubric(level)) {
  const ma = Object.keys(tieuChi ?? {});
  const du = (x) => ma.every((id) => x.criteria.some((c) => c.id === id));
  if (!rubric?.criteria || du(rubric) || !GRILLE_CU[level]) return rubric;
  const cu = rubricCu(level);
  return du(cu) ? cu : rubric;
}

function dungRubric(g, barLevel, level) {
  const criteria = g.criteres.map((c, i) => ({
    /* `id` ở đây trùng `key` vì `GRILLE` chưa có UUID. Vẫn tách hai trường:
       khi thang chuyển sang cột jsonb, `id` thành UUID còn `key` giữ nguyên,
       và mọi chỗ khoá theo `id` không phải viết lại. */
    id: c.id,
    key: c.id,
    category: NHOM_CUA[c.id] ?? "pragmatique",
    /* Tên hiển thị là tiếng Việt; `label` tiếng Pháp giữ lại ở `name_fr` để đối
       chiếu với bản in của grille. Lùi về tiếng Pháp nếu thiếu — thà hiện tên
       Pháp còn hơn hiện ô trống, và `check:grille` canh không cho thiếu. */
    name: c.label_vi || c.label,
    name_fr: c.label,
    description: c.aide_vi || c.aide,
    description_fr: c.aide,
    max_score: c.max,
    step: 0.5,
    bareme: barLevel[c.id] ?? null,
    order: i + 1,
  }));

  return {
    schema_version: 1,
    level,
    official: !g.adapted,   // bản phỏng theo (nay chỉ còn C1) thì nói ra, đừng để tưởng là chính thức
    adapted: !!g.adapted,
    total: criteria.reduce((n, c) => n + c.max_score, 0),
    min_words: g.minWords ?? null,
    consigne: g.consigne ?? "",
    criteria,
  };
}
