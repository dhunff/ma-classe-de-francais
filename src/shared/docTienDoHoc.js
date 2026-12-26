import { supabase } from "../storageShim.js";
import { moHetTheoVai } from "./kenhLop.js";
import { loadPracticeNhe } from "./exerciseStore.js";
import { hasAccess, isPremium, loadAccess } from "./access.js";

/* Đọc dữ liệu cho « Đã học tới đâu » (tính ở tienDoHoc.js). null = chưa đăng nhập. Mỗi nguồn hỏng riêng
   thì trường đó là null, các mục khác vẫn hiện. */
export async function docTienDoHoc({ name }) {
  const { data: u } = await supabase.auth.getUser();
  const uid = u?.user?.id;
  if (!uid) return null;
  const hoi = (p) => Promise.resolve(p).then((r) => (r.error ? null : r.data ?? []), () => null);
  /* Lọc user_id: giáo viên có policy đọc mọi dòng kết quả. */
  const [baiHoc, man, sao, bai, hist, hoSo, quyen, mo] = await Promise.all([
    hoi(supabase.from("bai_hoc_ket_qua").select("ma_bai").eq("user_id", uid)),
    hoi(supabase.from("lo_trinh_man").select("id, cap, bat")),
    hoi(supabase.from("lo_trinh_ket_qua").select("ma_man, sao").eq("user_id", uid)),
    loadPracticeNhe().catch(() => null),
    hoi(supabase.rpc("tien_do_luyen_tap")),
    hoi(supabase.from("profiles").select("level, has_premium_access, vip_den").eq("id", uid).maybeSingle()),
    loadAccess().catch(() => []),
    moHetTheoVai(),
  ]);
  const toanQuyen = mo || !!hoSo?.has_premium_access || (hoSo?.vip_den && new Date(hoSo.vip_den) > new Date());
  const khoa = toanQuyen ? [] : (bai ?? []).filter((e) => isPremium(e) && !hasAccess(quyen, name, e.id)).map((e) => e.id);
  return { khoa, baiHoc: baiHoc?.map((r) => r.ma_bai) ?? null, man, sao, bai: bai?.length ? bai : null, hist, capHoSo: hoSo?.level ?? null };
}
