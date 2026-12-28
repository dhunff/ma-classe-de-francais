import { supabase } from "../storageShim.js";
import { NGUONG_THUOC } from "./hocThe.js";
import { moHetTheoVai } from "./kenhLop.js";

/* Bộ thẻ do GIÁO VIÊN soạn — đường đọc của học sinh.
 *
 * Khác hẳn `shared/theGhiNho.js`: file kia là thẻ CỦA MỘT NGƯỜI, sinh từ chính
 * câu họ làm sai, có lịch SM-2. File này là thư viện bộ thẻ dùng chung, học
 * sinh chọn để luyện.
 *
 * KHÔNG có hàm ghi ở đây, và đó là chủ đích: từ migration 085 học sinh không
 * tạo được thẻ nào nữa. RLS đã chặn ở database (policy ghi đòi `is_teacher()`),
 * nên kể cả có hàm ghi ở đây thì nó cũng chỉ trả về lỗi. Không viết một hàm
 * chỉ để nó thất bại — nó sẽ mời người sau đi tìm xem "vì sao lưu không được".
 */

export { KY_NANG } from "./kyNang.js";

/* Danh sách bộ thẻ.
 *
 * Trả `null` khi KHÔNG ĐỌC ĐƯỢC, `[]` khi đọc được mà chưa có bộ nào. Hai
 * chuyện khác nhau, và gộp lại là nói "chưa có bộ nào" cho một lần mất mạng —
 * đúng lỗi mà màn « Đăng ký tư vấn » đã dính hai lần trong một ngày.
 *
 * `cong_khai` KHÔNG lọc ở đây. RLS đã lọc rồi (policy `the_bo_doc`), và lọc
 * lần nữa ở client là dựng một hàng rào thứ hai trông như hàng rào thật —
 * người sau sẽ tin vào nó và có ngày gỡ nó đi mà tưởng vô hại.
 */
export async function docCacBo() {
  const { data, error } = await supabase
    .from("the_bo")
    .select("id, ten, ky_nang, mo_ta, cong_khai, tra_phi, gia, ord, tac_gia, chu_de, "
          + "the_bo_the(count), profiles!the_bo_tac_gia_fkey(display_name, avatar)")
    .order("ky_nang")
    .order("ord");

  if (error) return null;

  return (data ?? []).map((b) => ({
    id: b.id,
    ten: b.ten,
    kyNang: b.ky_nang,
    moTa: b.mo_ta,
    congKhai: b.cong_khai,
    traPhi: !!b.tra_phi,
    gia: b.gia ?? 0,
    chuDe: b.chu_de ?? null,
    ord: b.ord ?? 0,
    /* PostgREST trả phép đếm lồng dưới dạng [{count: n}]. Không có thẻ nào thì
       nó là mảng rỗng chứ không phải 0 — đọc thẳng `[0].count` sẽ ra undefined
       và giao diện hiện "undefined thẻ". */
    soThe: b.the_bo_the?.[0]?.count ?? 0,
    tacGia: {
      ten: b.profiles?.display_name ?? "Giáo viên",
      avatar: b.profiles?.avatar ?? null,
    },
  }));
}

/* Mở một bộ để HỌC: thẻ kèm lịch ôn SM-2 của chính người đang học.
 *
 * Lần đầu mở, máy chủ tạo cho người này một dòng `cards` + `reviews` cho mỗi
 * thẻ trong bộ (migration 089). Mở lần hai không đẻ thêm — index duy nhất
 * (user_id, bo_the_id) chặn.
 *
 * Chữ trên thẻ đọc từ THẺ GỐC `the_bo_the`, không từ bản chép trong `cards`:
 * giáo viên sửa một lỗi chính tả thì học sinh thấy ngay. Bản chép đông cứng là
 * đúng cái bẫy đã cắn `luu_loi_giai` (069/070).
 *
 * `null` = không đọc được, KHÁC `[]` = bộ chưa có thẻ nào. */
export async function hocBo(boId) {
  if (!boId) return null;
  const { data, error } = await supabase.rpc("hoc_bo", { p_bo: boId });
  if (error || !Array.isArray(data)) return null;
  return data.map((t) => ({
    card_id: t.card_id,           // tên giữ dạng snake: chamThe() và sm2.onLai() đọc đúng các khoá này
    matTruoc: t.mat_truoc,
    matSau: t.mat_sau,
    phienAm: t.phien_am,
    viDu: t.vi_du,
    due_at: t.due_at,
    interval_days: t.interval_days,
    ease: t.ease,
    lapses: t.lapses,
    reps: t.reps,
  }));
}

/* Thẻ trong một bộ, theo đúng thứ tự giáo viên xếp. */
export async function docTheTrongBo(boId) {
  if (!boId) return null;
  const { data, error } = await supabase
    .from("the_bo_the")
    .select("id, mat_truoc, mat_sau, phien_am, vi_du, am_thanh, ord")
    .eq("bo_id", boId)
    .order("ord");

  if (error) return null;
  return (data ?? []).map((t) => ({
    id: t.id,
    matTruoc: t.mat_truoc,
    matSau: t.mat_sau,
    phienAm: t.phien_am,
    viDu: t.vi_du,
    amThanh: t.am_thanh,
  }));
}

/* Bộ trả phí (128): người này mở được bộ nào? VIP mở hết; còn lại theo the_bo_quyen. */
export async function docQuyenBoCuaToi() {
  /* moHetTheoVai: toi_la_vip không tính quản trị, mà RLS (co_quyen_bo) thì cho đọc mọi bộ (28/12). */
  const [{ data: vip }, { data: q }, mo] = await Promise.all([
    supabase.rpc("toi_la_vip"),
    supabase.from("the_bo_quyen").select("bo_id"),
    moHetTheoVai(),
  ]);
  return { vip: mo || !!vip?.vip, bo: new Set((q ?? []).map((r) => r.bo_id)) };
}

/* Vài từ đầu của mỗi bộ, để vẽ trên thẻ chọn bộ (22/12): Map bo_id → [chữ mặt trước]. Bộ trả phí chưa mở thì RLS
   không trả thẻ nào, và thẻ bộ đó chỉ hiện hình. Không đọc được thì Map rỗng: đây là phần trang trí. */
export async function docTuMau() {
  const { data, error } = await supabase.from("the_bo_the").select("bo_id, mat_truoc, ord, id")
    .lte("ord", 14).order("bo_id").order("ord").order("id").limit(1000);
  const m = new Map();
  if (error) return m;
  for (const r of data ?? []) {
    const chu = String(r.mat_truoc ?? "").trim();
    if (!chu || chu.length > 24) continue;
    const ds = m.get(r.bo_id) ?? [];
    if (ds.length < 5) m.set(r.bo_id, [...ds, chu]);
  }
  return m;
}

/* Số thẻ đã thuộc của CHÍNH người đang đăng nhập trong từng bộ (22/12): Map bo_id → số thẻ có quãng ôn từ 21 ngày.
   `null` = không đọc được (giao diện bỏ hẳn phần trăm), khác với Map rỗng = chưa thuộc thẻ nào. */
export async function docDaThuoc() {
  const m = new Map();
  for (let tu = 0; ; tu += 1000) {
    const { data, error } = await supabase.from("reviews")
      .select("card_id, cards!inner(bo_the_id, the_bo_the!inner(bo_id))")
      .gte("interval_days", NGUONG_THUOC).gt("reps", 0).lt("lapses", 2).order("card_id").range(tu, tu + 999);
    if (error) return null;
    for (const r of data ?? []) { const b = r.cards?.the_bo_the?.bo_id; if (b) m.set(b, (m.get(b) ?? 0) + 1); }
    if ((data ?? []).length < 1000) return m;
  }
}
