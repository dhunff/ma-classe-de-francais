import { supabase } from "../storageShim.js";
import { goiLop } from "./kenhLop.js";
import { dsGoiYGiaoVien } from "./goiYDuLieu.js";
import { dsBaiNhanCau } from "./nhanCauDuLieu.js";

/* Số việc chờ quản trị xử lý, cho /admin/dashboard (28/12). Đọc song song, mỗi nguồn tự hỏng riêng.
   null = KHÔNG ĐỌC ĐƯỢC, khác hẳn 0: màn hình không được báo « Sạch » khi chưa biết. */
export const laNhap = (ex) => String(ex?.title || "").startsWith("[NHÁP]");

/* Cộng hai nguồn. Một nguồn hỏng mà nguồn kia bằng 0 thì vẫn là chưa biết. */
export const congCho = (...ds) => {
  const co = ds.filter((n) => n != null), tong = co.reduce((a, b) => a + b, 0);
  return co.length === ds.length || tong > 0 ? tong : null;
};

const hang = async (q) => { const { data, error } = await q; if (error) throw error; return data ?? []; };
const demMo = async (bang, cot) => {
  const { count, error } = await supabase.from(bang).select(cot, { count: "exact", head: true }).eq("da_xu_ly", false);
  if (error || count == null) throw error ?? new Error(`${bang}: không có số đếm`);
  return count;
};
/* Tiền đã về mà chưa cấp được VIP: màn Học sinh và Dashboard cùng đọc một nguồn. */
export const demTreo = () => demMo("thanh_toan_treo", "ref");
const dangCho = (ds, cot) => (ds ?? []).filter((r) => r[cot] === "cho").length;

export async function docHangDoi() {
  const [goiY, nhan, knViet, knNoi, loiNp, loiBai, kenh, treo, tangTruong] = (await Promise.allSettled([
    dsGoiYGiaoVien().then((ds) => ds.filter((r) => r.trang_thai === "nhap").length),
    dsBaiNhanCau().then((ds) => { const con = ds.filter((b) => b.duyet < b.tong); return { bai: con.length, cau: con.reduce((n, b) => n + b.tong - b.duyet, 0) }; }),
    hang(supabase.rpc("ds_khieu_nai", { p_trang_thai: "cho" })).then((ds) => ds.length),
    hang(supabase.rpc("ds_khieu_nai_po")).then((ds) => dangCho(ds, "trang_thai")),
    demMo("ngu_phap_bao_loi", "id"),
    demMo("bao_loi_bai", "id"),
    goiLop("qt_kenh_giao_vien").then((r) => { if (!r.ok) throw new Error(r.ma); return { don: dangCho(r.don, "status"), rut: dangCho(r.rut, "status") }; }),
    demTreo(),
    hang(supabase.rpc("thong_ke_tang_truong")).then((d) => d?.tong ?? null),
  ])).map((r) => (r.status === "fulfilled" ? r.value : null));
  return { goiY, nhan, knViet, knNoi, loiNp, loiBai, kenh, treo, tangTruong };
}
