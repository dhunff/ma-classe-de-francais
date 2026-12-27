import React, { useState } from "react";
import { Eye, EyeOff, AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
import { supabase } from "../../storageShim.js";
import { signInWithGoogle, signInWithFacebook } from "../../shared/googleAuth.js";
import { useT } from "../../shared/i18n.jsx";
import { resolveRole } from "../../shared/authRole.js";
import { veSauDangNhap } from "../../shared/veSauDangNhap.js";
import { nguoiMoi } from "../../shared/moiBan.js";

/* Form xác thực — ba chế độ dùng chung một khung: đăng nhập, đăng ký, quên
   mật khẩu.

   Một form duy nhất cho cả trang /login lẫn cửa bật lên cho khách trong
   LoginGate. Hai form song song là cách chắc chắn để một hôm nào đó sửa chỗ
   này mà quên chỗ kia — nguyên tắc LoginGate đã đặt ra từ đầu.

   Mật khẩu KHÔNG băm ở đây. Băm phía trình duyệt là bảo mật giả: kẻ tấn công
   bỏ qua bước đó và gọi thẳng API. supabase.auth.signUp băm phía server, đó
   mới là chỗ duy nhất có ý nghĩa.

   Preflight bị tắt (tailwind.config.js) nên <input> và <button> giữ viền cùng
   nền mặc định của trình duyệt. Mọi ô đi qua INPUT, mọi nút có border-0. */

const INPUT =
  "w-full rounded-xl border border-solid border-line bg-surface px-4 py-3 text-sm " +
  "font-medium text-ink outline-none transition placeholder:text-soft " +
  "focus:border-primary focus:ring-2 focus:ring-primary/40";

const MIN_PASSWORD = 8;

/* Logo Google, bốn màu chính thức. Vẽ thẳng bằng SVG chứ không tải ảnh: một
   biểu tượng 1KB không đáng một vòng đi mạng, và nút sẽ không bao giờ hiện ra
   trong trạng thái thiếu logo. */
function GoogleMark() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden focusable="false">
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
    </svg>
  );
}

/* Logo Facebook: chữ « f » trắng trên tròn xanh chính thức #0866FF. Màu viết
   cứng có chủ ý — luật token không áp cho logo thương hiệu, giống GoogleMark. */
function FacebookMark() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden focusable="false">
      <circle cx="12" cy="12" r="12" fill="#0866FF" />
      <path fill="#FFFFFF" d="M15.12 15.47 15.65 12h-3.33V9.75c0-.95.47-1.88 1.95-1.88h1.51V4.92s-1.37-.23-2.68-.23c-2.74 0-4.53 1.66-4.53 4.66V12H5.53v3.47h3.04V24a12.1 12.1 0 0 0 3.75 0v-8.53h2.8z" />
    </svg>
  );
}

function Field({ id, label, type = "text", value, onChange, placeholder, autoComplete, autoFocus, children }) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-ink">{label}</label>
      <div className="relative mt-2">
        <input
          id={id}
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          autoComplete={autoComplete}
          autoFocus={autoFocus}
          className={INPUT + (children ? " pr-11" : "")}
        />
        {children}
      </div>
    </div>
  );
}

function PasswordToggle({ visible, onToggle, t }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={visible ? t("login.hide_password") : t("login.show_password")}
      className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer border-0 bg-transparent p-1 font-[inherit] text-soft transition-colors hover:text-ink"
    >
      {visible ? <EyeOff size={18} /> : <Eye size={18} />}
    </button>
  );
}

/* `idTruoc`: tiền tố id cho các ô — trang đăng nhập dựng HAI form cạnh nhau
   (khoang đăng nhập + khoang đăng ký), id trùng thì bấm nhãn nhảy nhầm ô. */
export default function EmailPasswordForm({ accounts = [], onLogin, mode = "login", onModeChange, autoFocus = false, idTruoc = "" }) {
  const t = useT();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const isLogin = mode === "login";
  const isRegister = mode === "register";
  const isReset = mode === "reset";

  /* Kiểm tra tại chỗ trước khi gọi mạng. Không thay cho kiểm tra phía server —
     Supabase vẫn từ chối mật khẩu yếu — nhưng nó trả lời ngay thay vì bắt
     người dùng chờ một vòng đi về rồi mới biết hai ô mật khẩu lệch nhau. */
  /* Không bao giờ đưa thẳng thông điệp của máy chủ ra màn hình.

     Supabase trả lỗi 500 dưới dạng {"code":500,"msg":"Error sending
     confirmation email"}, mà supabase-js không map được `msg` thành `message`
     — kết quả là người dùng nhìn thấy đúng hai dấu ngoặc `{}`. Ngay cả khi
     có chữ, đó là tiếng Anh dành cho lập trình viên, không phải cho học sinh.

     Riêng lỗi gửi thư được tách ra: nó không phải lỗi của người đăng ký, và
     bảo họ "thử lại" là sai — thử bao nhiêu lần cũng hỏng cho tới khi người
     quản trị sửa cấu hình thư. */
  const humanError = (err) => {
    const raw = String(err?.message ?? err?.msg ?? "").trim();
    if (/sending|smtp|mail/i.test(raw)) return t("login.err_mail_down");
    if (/already registered|already exists/i.test(raw)) return t("login.err_email_taken");
    if (/password/i.test(raw) && /weak|short|least/i.test(raw)) {
      return t("login.err_password_short", { n: MIN_PASSWORD });
    }
    if (/invalid|not valid/i.test(raw) && /email/i.test(raw)) return t("login.err_email_invalid");
    /* Không nhận ra thì dùng câu chung — thà mơ hồ còn hơn hiện `{}`. */
    return t("login.err_generic");
  };

  const localError = () => {
    if (!email.trim()) return t("login.err_generic");
    if (isReset) return "";
    if (!password) return t("login.err_generic");
    if (isRegister) {
      if (!name.trim()) return t("login.err_name_required");
      if (password.length < MIN_PASSWORD) return t("login.err_password_short", { n: MIN_PASSWORD });
      if (password !== confirm) return t("login.err_password_mismatch");
    }
    return "";
  };

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setNotice("");

    const bad = localError();
    if (bad) { setError(bad); return; }

    setBusy(true);
    try {
      if (isLogin) {
        const { data, error: err } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        /* Một thông báo duy nhất cho mọi kiểu sai — nói rõ "email này không
           tồn tại" là cho người lạ biết địa chỉ nào có thật trong hệ thống. */
        /* Danh sách đen (migration 197): GoTrue từ chối tài khoản bị khoá bằng mã user_banned.
           Nói rõ « đã bị khoá » thay vì « sai mật khẩu », không thì người đó đặt lại mật khẩu mãi. */
        if (err && (err.code === "user_banned" || /banned/i.test(err.message || ""))) { setError(t("login.err_banned")); return; }
        if (err || !data?.user) { setError(t("login.err_generic")); return; }
        onLogin(resolveRole(data.user, accounts));
        return;
      }

      if (isRegister) {
        const { data, error: err } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            /* Vai trò KHÔNG đặt ở đây. user_metadata do chính người dùng ghi
               được, nên ai cũng có thể tự phong mình làm giáo viên. Để trống
               thì resolveRole rơi về "eleve"; giáo viên phải được cấp quyền
               từ Dashboard bằng service role. */
            data: { name: name.trim(), ...(nguoiMoi() ? { ref: nguoiMoi() } : {}) },   // ref: người mời (336), máy chủ tự kiểm lại
            /* Đang mua gói VIP dở (26/12) thì link xác nhận email mang theo gói đã chọn. */
            emailRedirectTo: `${window.location.origin}/login${veSauDangNhap(window.location.search) ? window.location.search : ""}`,
          },
        });
        if (err) { setError(humanError(err)); return; }

        /* Email đã tồn tại: Supabase cố tình trả về thành công với identities
           rỗng thay vì báo lỗi, để không tiết lộ địa chỉ nào đã đăng ký. Ta
           hiển thị đúng một thông điệp cho cả hai trường hợp. */
        if (data?.session) { onLogin(resolveRole(data.user, accounts)); return; }
        setNotice(t("login.check_inbox", { email: email.trim() }));
        return;
      }

      /* Đặt lại mật khẩu. Luôn báo "đã gửi" kể cả khi email không tồn tại —
         phản hồi khác nhau sẽ biến form này thành công cụ dò tài khoản. */
      const { error: err } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: `${window.location.origin}/login`,
      });
      if (err && !/not found|invalid/i.test(err.message || "")) {
        setError(humanError(err));
        return;
      }
      setNotice(t("login.reset_sent", { email: email.trim() }));
    } catch {
      setError(t("login.err_network"));
    } finally {
      setBusy(false);
    }
  };

  /* Không setBusy(false) khi trót lọt: trình duyệt đang rời trang, bật nút
     sáng lại chỉ kịp nhấp một cái rồi mất. Chỉ tắt cờ ở các nhánh hỏng. */
  const googleLogin = async () => {
    setError("");
    setNotice("");
    setBusy(true);
    const { reason } = await signInWithGoogle();
    if (reason === "disabled") { setError(t("login.err_google_disabled")); setBusy(false); return; }
    if (reason === "network") { setError(t("login.err_network")); setBusy(false); return; }
    if (reason === "failed") { setError(t("auth.google_failed")); setBusy(false); }
  };

  const facebookLogin = async () => {
    setError("");
    setNotice("");
    setBusy(true);
    const { reason } = await signInWithFacebook();
    if (reason === "disabled") { setError(t("login.err_facebook_disabled")); setBusy(false); return; }
    if (reason === "network") { setError(t("login.err_network")); setBusy(false); return; }
    if (reason === "failed") { setError(t("auth.facebook_failed")); setBusy(false); }
  };

  const submitLabel = isLogin ? t("login.submit") : isRegister ? t("login.submit_register") : t("login.submit_reset");

  return (
    <form onSubmit={submit} className="flex flex-col gap-5">
      {isRegister && (
        <Field
          id={`${idTruoc}auth-name`}
          label={t("login.name_label")}
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder={t("login.name_placeholder")}
          autoComplete="name"
          autoFocus={autoFocus}
        />
      )}

      <Field
        id={`${idTruoc}auth-email`}
        label={t("login.email_label")}
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="vous@exemple.com"
        autoComplete="email"
        autoFocus={autoFocus && !isRegister}
      />

      {!isReset && (
        <Field
          id={`${idTruoc}auth-password`}
          label={t("login.password_label")}
          type={visible ? "text" : "password"}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="••••••••"
          autoComplete={isRegister ? "new-password" : "current-password"}
        >
          <PasswordToggle visible={visible} onToggle={() => setVisible((v) => !v)} t={t} />
        </Field>
      )}

      {isRegister && (
        <Field
          id={`${idTruoc}auth-confirm`}
          label={t("login.confirm_label")}
          type={visible ? "text" : "password"}
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          placeholder="••••••••"
          autoComplete="new-password"
        />
      )}

      {/* Quên mật khẩu chỉ hiện ở chế độ đăng nhập — ở chế độ đăng ký nó vô
          nghĩa, ở chế độ đặt lại thì người dùng đã ở đúng chỗ rồi. */}
      {isLogin && (
        <div className="-mt-2 text-right">
          <button
            type="button"
            onClick={() => { setError(""); setNotice(""); onModeChange?.("reset"); }}
            className="cursor-pointer border-0 bg-transparent p-0 font-[inherit] text-xs font-semibold text-primary hover:underline"
          >
            {t("login.forgot")}
          </button>
        </div>
      )}

      {error && (
        <p role="alert" className="m-0 flex items-start gap-2 rounded-xl bg-danger-soft px-3.5 py-2.5 text-sm font-medium text-danger">
          <AlertCircle size={16} className="mt-0.5 shrink-0" /> {error}
        </p>
      )}

      {notice && (
        <p role="status" className="m-0 flex items-start gap-2 rounded-xl bg-ok-soft px-3.5 py-2.5 text-sm font-medium text-ok">
          <CheckCircle2 size={16} className="mt-0.5 shrink-0" /> {notice}
        </p>
      )}

      <button
        type="submit"
        disabled={busy}
        className="mt-1 flex cursor-pointer items-center justify-center gap-2 rounded-xl border-0 bg-primary px-5 py-3.5 font-[inherit] text-sm font-bold text-on-primary shadow-lg shadow-primary/40 transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {busy && <Loader2 size={16} className="mcf-spin" />}
        {busy ? t("login.pending") : submitLabel}
      </button>

      {/* Google và Facebook chỉ hiện ở đăng nhập và đăng ký. Ở màn "quên mật khẩu" nó vô
          nghĩa: tài khoản Google không có mật khẩu ở hệ thống này để mà đặt
          lại. */}
      {!isReset && (
        <>
          <div aria-hidden className="flex items-center gap-3">
            <span className="h-px flex-1 bg-line" />
            <span className="text-xs font-semibold text-soft">{t("auth.or")}</span>
            <span className="h-px flex-1 bg-line" />
          </div>

          <button
            type="button"
            onClick={googleLogin}
            disabled={busy}
            className="flex w-full cursor-pointer items-center justify-center gap-3 rounded-xl border border-solid border-line bg-surface px-5 py-3 font-[inherit] text-sm font-semibold text-ink shadow-sm transition-colors hover:bg-surface2 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <GoogleMark />
            {t("auth.continue_with_google")}
          </button>

          <button
            type="button"
            onClick={facebookLogin}
            disabled={busy}
            className="-mt-2 flex w-full cursor-pointer items-center justify-center gap-3 rounded-xl border border-solid border-line bg-surface px-5 py-3 font-[inherit] text-sm font-semibold text-ink shadow-sm transition-colors hover:bg-surface2 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <FacebookMark />
            {t("auth.continue_with_facebook")}
          </button>
        </>
      )}

      {isReset && (
        <button
          type="button"
          onClick={() => { setError(""); setNotice(""); onModeChange?.("login"); }}
          className="cursor-pointer border-0 bg-transparent p-0 font-[inherit] text-xs font-semibold text-soft hover:text-ink"
        >
          {t("login.back_to_login")}
        </button>
      )}
    </form>
  );
}
