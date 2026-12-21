# Bật đăng nhập Facebook cho FRACILE: việc chủ dự án tự làm

Mã đã lên ở commit a917fa4. Nút « Tiếp tục với Facebook » đã hiện, nhưng khi chưa bật thì nó chỉ báo « chưa được bật ». Làm theo thứ tự dưới đây.

## 0. Chạy migration 302 (BẮT BUỘC trước khi bật)
Facebook cho phép đăng ký bằng số điện thoại, nên có người không có email. Hiện cột `profiles.email` đang bắt buộc phải có, nên người đó sẽ bị lỗi « Database error saving new user ». Migration 302 bỏ ràng buộc này. Chế độ tự động đã chặn tôi đẩy migration lên production, nên bạn chạy:

    npx supabase db push --remote --dry-run   (phải thấy đúng 302_dang_nhap_facebook.sql)
    npx supabase db push --remote
    npm run check:db

Ảnh đại diện lấy từ Facebook cần thêm migration 303 (kho ảnh, cùng lệnh push trên) và deploy hai hàm:

    npx supabase functions deploy anh-facebook
    npx supabase functions deploy xoa-tai-khoan

## 1. Tạo app ở Meta for Developers
1. Vào https://developers.facebook.com → My Apps → Create App.
2. Use case: « Authenticate and request data from users with Facebook Login ». Loại app: Consumer (nếu được hỏi).
3. Đặt tên app « FRACILE », điền email liên hệ contact.fracile@gmail.com.

## 2. Lấy App ID và App Secret
App settings → Basic: chép **App ID**, bấm Show ở **App Secret** (Facebook sẽ hỏi lại mật khẩu). Không gửi Secret qua chat cho ai.

## 3. Dán vào Supabase
Supabase Dashboard → project ma-classe → Authentication → Sign In / Providers → Facebook → bật Enable → dán App ID vào « Facebook client ID », App Secret vào « Facebook secret » → Save.
Chép dòng **Callback URL** ở ngay ô đó (dạng `https://cdszvnuaibnnkrvynyck.supabase.co/auth/v1/callback`).

## 4. Valid OAuth Redirect URIs
Meta → Facebook Login → Settings:
- Dán Callback URL vừa chép vào « Valid OAuth Redirect URIs ».
- Bật Client OAuth login và Web OAuth login. Save.

Kiểm thêm ở Supabase → Authentication → URL Configuration: Site URL = https://www.fracile.vn, Redirect URLs có `https://www.fracile.vn/**` và `https://fracile.vercel.app/**` (Google đã dùng nên có thể đã có).

## 5. Domain
Meta → App settings → Basic:
- App Domains: `fracile.vn`, `www.fracile.vn`
- Add Platform → Website → Site URL `https://www.fracile.vn`
- Privacy Policy URL: `https://www.fracile.vn/bao-mat`
- Terms of Service URL: `https://www.fracile.vn/dieu-khoan`
- User data deletion: chọn « Data deletion instructions URL », dán `https://www.fracile.vn/bao-mat` (trang đã ghi cách xoá: tự xoá ở tab Bảo mật của trang Tài khoản, hoặc viết email).
- App icon 1024×1024: dùng `public/icon-*.png` hoặc logo. Category: Education.

## 6. Quyền (permissions)
Use cases → Authentication → Customize: chỉ cần `public_profile` và `email`. Hai quyền này không cần App Review. Đừng thêm quyền nào khác (sẽ phải xét duyệt).

## 7. Chuyển sang Live
Thanh trên cùng: App Mode « Development » → « Live ». Khi còn Development, chỉ tài khoản có vai trò trong app (Roles → Administrators/Testers) đăng nhập được. Meta có thể đòi Business Verification hoặc xác minh danh tính trước khi cho Live; làm theo hướng dẫn trên màn hình.

## 8. Thử
Mở https://www.fracile.vn/login, nhấn Ctrl+F5 trước, bấm « Tiếp tục với Facebook ». Đăng nhập lần đầu thì phải hiện hộp « Hoàn thiện hồ sơ » như người đăng ký mới. Nếu còn báo « chưa được bật » thì kiểm lại bước 3.

## Ghi chú
- Trang /bao-mat (FAQ + Chính sách) đã thêm Facebook: nhận email, tên, ảnh; không đọc bạn bè/bài đăng; cách xoá dữ liệu.
- Người dùng Facebook không có email: trang Tài khoản hiện ô email trống với nhãn « chưa xác minh »; họ không nhận được mail nhắc học. Danh bạ lớp bỏ qua email trống.
- Cùng một email đăng ký bằng Google rồi Facebook: Supabase tự gộp vào một tài khoản nếu email đã xác minh ở cả hai bên.
