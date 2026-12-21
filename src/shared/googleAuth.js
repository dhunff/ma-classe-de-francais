import { supabase } from "../storageShim.js";

/* Đăng nhập OAuth (Google, Facebook), dùng chung cho trang /login và cửa bật
   lên cho khách.

   Logic này vốn nằm trong LoginSplit.jsx. Đưa ra đây khi LoginGate cũng cần
   nó: chép sang file thứ hai là bảo đảm một hôm nào đó sửa chỗ này quên chỗ
   kia, và phần đắt giá nhất bên dưới — bước hỏi settings — chính là thứ dễ bị
   bỏ sót khi chép. Facebook (21/12) đi chung đúng đường này vì cùng lý do.

   PHẢI hỏi /auth/v1/settings TRƯỚC khi chuyển hướng. `signInWithOAuth` không
   kiểm tra gì cả: provider đang tắt thì nó vẫn đẩy người dùng sang Supabase,
   và Supabase đáp lại bằng JSON thô giữa màn hình —
   {"code":400,...,"msg":"Unsupported provider: provider is not enabled"}.
   Nhánh `error` phía client không bao giờ chạy, vì trang đã đi mất rồi.

   Không có nhánh "thành công": đi trót lọt nghĩa là trình duyệt đã rời trang.
   Phiên quay về được App.jsx bắt lại qua getSession/onAuthStateChange. */
export async function signInWithProvider(provider, { redirectTo } = {}) {
  const base = import.meta.env.VITE_SUPABASE_URL;
  const key = import.meta.env.VITE_SUPABASE_ANON_KEY;

  let settings;
  try {
    const res = await fetch(`${base}/auth/v1/settings`, { headers: { apikey: key } });
    settings = await res.json();
  } catch {
    return { reason: "network" };
  }

  if (!settings?.external?.[provider]) return { reason: "disabled" };

  const { error } = await supabase.auth.signInWithOAuth({
    provider,
    /* Quay lại ĐÚNG trang đang đứng, không phải /login. Khách bấm vào một bài
       trong thư viện rồi bị hỏi đăng nhập; thả họ về trang chủ là bắt đi tìm
       lại bài đó từ đầu.

       Facebook: Supabase tự xin scope "email". Người đăng ký Facebook bằng số
       điện thoại thì vẫn không có email — xem migration 302 và authRole.js. */
    options: { redirectTo: redirectTo || window.location.href },
  });

  if (error) return { reason: "failed" };
  return { reason: null };   // đang chuyển hướng
}

export const signInWithGoogle = (opts) => signInWithProvider("google", opts);
export const signInWithFacebook = (opts) => signInWithProvider("facebook", opts);

/* Ảnh Facebook → ảnh đại diện (21/12). Edge Function `anh-facebook` chép ảnh
   về kho FRACILE (link Facebook có hạn, vài tuần là vỡ) và chỉ ghi khi avatar
   còn trống hoặc vẫn là link Facebook. Gọi mỗi phiên trình duyệt MỘT lần, chỉ
   cho tài khoản có gắn Facebook; hỏng thì bỏ qua im lặng, ảnh không phải thứ
   đáng chặn việc học. */
const DA_DONG_BO_ANH = "mcf-anh-fb";
export async function dongBoAnhFacebook(user, baoDoi) {
  try {
    if (!user?.identities?.some((x) => x.provider === "facebook")) return;
    if (sessionStorage.getItem(DA_DONG_BO_ANH) === user.id) return;
    sessionStorage.setItem(DA_DONG_BO_ANH, user.id);
    const { data } = await supabase.functions.invoke("anh-facebook", { body: {} });
    if (data?.ma === "DA_CAP_NHAT" && data.avatar) baoDoi?.(data.avatar);
  } catch { /* bỏ qua */ }
}
