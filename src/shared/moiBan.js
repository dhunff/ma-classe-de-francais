/* Mời bạn học (27/12, migration 336). Link /r/<username>, hoặc ?ref=<username> trên trang nào cũng được.
 *
 * Tên người mời nằm trên máy 14 ngày và đi kèm lúc đăng ký bằng email (người xác nhận email ở máy khác vẫn giữ lời mời).
 * Máy chủ mới quyết lời mời có tính không; chưa ai được thưởng cho tới khi bạn mới nộp bài thật.
 * Các con số ở MOI_BAN phải khớp 336 (check:moiban). */
export const MOI_BAN = { ngayVip: 3, xp: 100, xpSauTran: 150, tranBan: 10, nhoNgay: 14 };

const KHOA = "mcf-nguoi-moi", KHOA_XONG = "mcf-nguoi-moi-xong", HAN = MOI_BAN.nhoNgay * 864e5;

export const linkMoiBan = (username) => `https://www.fracile.vn/r/${encodeURIComponent(username)}`;

/* Địa chỉ do ai cũng gõ được: chỉ nhận đúng dạng @username, không thì coi như không có. Luật chép từ identity.js
 * (check:moiban so hai bản): tệp đó kéo theo kết nối máy chủ, bộ kiểm không nạp được. */
const DANG = /^[a-z_][a-z0-9_]{2,19}$/;
export function tenNguoiMoi(tho) {
  const x = String(tho ?? "").trim().replace(/^@+/, "").toLowerCase();
  return DANG.test(x) ? x : null;
}
export const nguoiMoiTuDiaChi = (search) => tenNguoiMoi(new URLSearchParams(search || "").get("ref"));

export function nhoNguoiMoi(ten) { try { localStorage.setItem(KHOA, JSON.stringify({ ten, luc: Date.now() })); } catch { /* máy chặn lưu: còn địa chỉ */ } }
export function nguoiMoi() {
  try { const x = JSON.parse(localStorage.getItem(KHOA)); return x && Date.now() - x.luc < HAN ? tenNguoiMoi(x.ten) : null; } catch { return null; }
}
export function quenNguoiMoi() { try { localStorage.removeItem(KHOA); } catch { /* như trên */ } }

/* Gọi khi có phiên đăng nhập. `goi` là supabase.rpc (truyền vào để thử được). Máy chủ trả lời dứt khoát thì quên lời mời
 * và không hỏi lại; mạng hỏng hoặc máy chủ chưa có 336 thì giữ để lần sau thử tiếp. */
let dangGoi = null;
export async function ghiNhanLoiMoi(user, goi) {
  const ten = nguoiMoi();
  if (!user?.id || dangGoi === user.id || !(ten || user.user_metadata?.ref)) return null;
  try { if (localStorage.getItem(KHOA_XONG) === user.id) { quenNguoiMoi(); return null; } } catch { /* như trên */ }
  dangGoi = user.id;
  try {
    const { data, error } = await goi("nhan_loi_moi", { p_ref: ten });
    if (error || !data) return null;
    quenNguoiMoi();
    try { localStorage.setItem(KHOA_XONG, user.id); } catch { /* như trên */ }
    return data.ok ? data : null;
  } catch { return null; } finally { dangGoi = null; }
}
