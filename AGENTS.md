# FRACILE: hướng dẫn cho mọi trợ lý AI (ChatGPT/Codex, Cursor, Copilot, Gemini, Claude)

FRACILE (fracile.vn) là web tự học tiếng Pháp, luyện DELF A1 đến C1 và TCF.
React 18 + Vite + Tailwind + Supabase. Đẩy lên nhánh `main` là Vercel deploy ngay lên trang thật,
nên với công cụ tự tạo pull request: tạo PR, KHÔNG gộp thẳng vào main.

Bản đầy đủ (nhật ký, lịch sử quyết định, bẫy đã gặp) ở `CLAUDE.md`, rất dài: chỉ đọc phần cần.
Soạn hoặc sửa nội dung giáo trình: đọc `docs/huong-dan-soan-giao-trinh.md` trước.

## Ngôn ngữ

- Trả lời chủ dự án bằng tiếng Việt. Chú thích trong mã viết tiếng Việt; tên biến giữ như mã hiện có
  (phần lớn là tiếng Việt không dấu: `khoi`, `hang`, `cot`, `tieuDe`).
- Nội dung học (đề, câu hỏi, ví dụ tiếng Pháp) KHÔNG dịch.

## Quy tắc bắt buộc

1. **Không bịa dữ liệu.** Mọi con số trên màn hình phải tính từ dữ liệu thật. Chưa có nguồn thì hiện
   trạng thái rỗng kèm lý do. Dữ liệu giả CHỈ nằm trong `src/preview.jsx`.
2. **Màu đi qua token**: `bg-surface`, `text-ink`, `text-soft`, `bg-primary-soft`, `border-line`…
   (`src/styles/tokens.css`, `tailwind.config.js`). Không viết mã màu cứng. Tên lớp sai
   (ví dụ `bg-dangerSoft` thay vì `bg-danger-soft`) không báo lỗi mà chỉ mất màu.
3. **Tailwind preflight đang TẮT.** Mọi `<button>` phải có `border-0` và nền rõ ràng; mọi tiêu đề và
   `<p>` cần `m-0` khi không muốn lề mặc định. Phần tử có viền viết đủ `border border-solid border-line`.
4. **Chữ giao diện đủ ba thứ tiếng**: `tr("vi", "fr", "en")` hoặc `t("khoá")` từ `src/shared/i18n.jsx`.
   KHÔNG gọi `tr()` ở cấp module (hằng số sẽ đứng yên một ngôn ngữ): viết thành hàm `const X = () => …`.
5. **Nội dung học KHÔNG dùng dấu gạch dài « — ».** Dùng « : », dấu phẩy, ngoặc đơn, « • ».
6. **Không tự hiện số đếm cho học sinh** (số câu đúng, số từ đã học…) ở giao diện mới nếu chủ dự án
   chưa yêu cầu.
7. **Không ghi đè file chủ dự án đã sửa tay.** File nội dung có ghi « Đã duyệt thì SỬA TAY TẠI ĐÂY,
   đừng sinh đè »: sửa tại chỗ, không chạy lại máy sinh.
8. **Mã hoá UTF-8.** Trên Windows, KHÔNG sửa file qua đường ống PowerShell (`Get-Content | Set-Content`):
   tiếng Việt thành mojibake. Dùng trình soạn thảo hoặc công cụ sửa file.
9. **Không đụng**: `.env*`, `promo-video/`, `docs/*.docx`, `ho-so-ban-quyen/`. Không đưa khoá API,
   email người thật vào git.
10. **Database chỉ đổi bằng migration** trong `supabase/migrations/` (số kế tiếp, không trùng số).
    Chủ dự án tự chạy `npx supabase db push --remote`. Không sửa dữ liệu production trực tiếp.

## Bản đồ thư mục

| Việc | Ở đâu |
|---|---|
| Vỏ app, thanh bên | `src/screens/AppLayout.jsx` |
| Giáo trình A1: khung bài | `src/content/giaoTrinh/a1/index.js` |
| Giáo trình A1: nội dung đọc | `src/content/giaoTrinh/a1/doc*.js`, `boSung*.js` |
| Dựng các khối giáo trình | `src/screens/giaoTrinh/KhoiGiaoTrinh.jsx`, `src/shared/hocBang.jsx`, `src/shared/KhoiNoiDung.jsx` |
| Bài nhỏ sau nhóm từ | `src/shared/baiNho/` |
| Màn làm bài luyện tập | `src/screens/practice/` (`PracticeWorkspace`, `ManDoc.jsx`) |
| Thi thử | `src/screens/exam/` |
| Ngữ pháp, từ vựng | `src/content/nguPhap/`, `src/content/tuVung/` |
| Chấm bài | `src/shared/gradingEngine.js` (một đường chấm duy nhất) |
| Edge Functions | `supabase/functions/` |
| Dữ liệu giả để xem thử | `src/preview.jsx` |

## Xem thử giao diện

`npm run dev` rồi mở `http://localhost:5173/preview.html`: dựng app thật với dữ liệu giả, không cần
đăng nhập (ô chọn « màn hình phụ », ví dụ « Giáo trình DELF A1 »). Trang này có từ điển i18n riêng:
thêm khoá vào `i18n.jsx` thì thêm cả ở đây. Thay đổi giao diện phải xem ở cả màn rộng và màn điện thoại
(375 px): không tràn ngang, không cắt chữ.

## Bộ kiểm: chạy trước khi đề xuất commit

```bash
npm run build
npm run check:design      # tương phản, token, font
npm run check:css         # lớp Tailwind có sinh CSS thật không
npm run check:imports     # định danh dùng mà chưa import
npm run check:hooks       # hook đặt sau return sớm
npm run check:giaotrinh   # khung giáo trình, không « — », luật tiến trình
```

Danh sách đầy đủ (hơn 40 bộ) ở đầu `CLAUDE.md`; chạy bộ nào liên quan tới phần mình sửa.
Build xanh KHÔNG có nghĩa là đúng.

## Bẫy hay gặp

- Với học sinh, `q.answer` là `undefined` (đáp án nằm ở cột không cấp quyền đọc). Đừng so với nó
  ở phía học sinh; dùng kết quả máy chủ (`correct`, `expected`).
- Một câu `fill` chỉ có MỘT ô trống; `|` trong đáp án là các cách viết được chấp nhận của cùng một đáp án.
- Sau mỗi lần deploy, người thử phải bấm Ctrl+F5: tab cũ chạy bản JS cũ và "lưu thành công" mà không lưu gì.
- `overflow-x: auto` kéo theo cuộn dọc; flex/grid con cần `min-w-0` để không phình.
- Commit kết thúc bằng một dòng `Co-Authored-By:` ghi tên công cụ đã viết.
