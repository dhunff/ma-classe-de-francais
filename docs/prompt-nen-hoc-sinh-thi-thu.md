# Prompt: nền khu học sinh + nhận diện riêng cho nhóm Thi thử

## Bối cảnh

FRACILE (React 18, Vite, Tailwind **preflight TẮT**, token màu ở `src/styles/tokens.css`, khai báo ở `tailwind.config.js`).

Trang chủ công khai (`/`) đẹp nhờ bốn thứ:
1. nền xanh primary đậm có **lưới kẻ ô mờ**;
2. **chữ Pháp có dấu trôi lơ lửng** (é, ê, à, ç, « ») rất nhạt;
3. **mép sóng** chuyển từ nền màu sang nền sáng;
4. **thẻ trắng có quầng màu ở góc**: biểu tượng trong ô màu, biểu tượng lớn mờ ở góc dưới phải, vạch màu ngắn, nhãn nhỏ góc trên phải.

Vỏ ứng dụng học sinh (`/etudiant/*`, `src/layout/AppLayout.jsx`) chỉ có nền `bg` xám phẳng, nên các trang thưa nội dung trông trống. Rõ nhất là nhóm **Thi thử**: `/etudiant/examen` (DELF-DALF), `/etudiant/tcf-canada`, `/etudiant/tcf-phap` và `/etudiant/resultats`.

Mục tiêu: mang ngôn ngữ hình ảnh của trang chủ vào khu học sinh, ở **mức nhẹ hơn**, không làm rối chữ và không làm chậm trang.

## Yêu cầu

### 1. Nền chung cho mọi trang học sinh

Sửa ở MỘT chỗ: lớp nền của tấm thẻ nội dung trong `AppLayout.jsx`, KHÔNG sửa từng màn.

- **Lưới chấm hoặc kẻ ô** phủ cả vùng `<main>`:
  - vẽ bằng `background-image` (radial-gradient chấm, hoặc linear-gradient kẻ ô 32px), màu `rgb(var(--mcf-primary-rgb) / 0.05)`;
  - mờ dần về phía dưới bằng `mask-image: linear-gradient(to bottom, #000, transparent 70%)`.
- **Hai quầng màu loang**:
  - góc trên phải là primary, góc dưới trái là violet;
  - mỗi quầng khoảng 480px, `blur-3xl`, độ mờ 10–14 % ở bản sáng, 8 % ở bản tối;
  - là phần tử `absolute` có `pointer-events-none` và `aria-hidden`, nằm dưới nội dung (`-z-0`, nội dung `relative z-10`).
- Mọi màu đi qua biến token (`--mcf-primary-rgb`…) để bản tối tự đổi. Thêm biến mới (ví dụ `--mcf-nen-luoi`, `--mcf-quang-1`, `--mcf-quang-2`) vào `tokens.css` cho cả hai bản.
- KHÔNG đặt `overflow-hidden` ở chỗ làm cắt panel phụ hoặc menu. Quầng màu nằm trong lớp riêng có `overflow-hidden` của chính nó.
- Chỉ `<main>` cuộn (luật vỏ app). Nền phải cuộn theo nội dung, hoặc đứng yên có chủ đích; chọn đứng yên (`absolute` trong khung không cuộn) để rẻ.

### 2. Dải đầu trang riêng cho nhóm Thi thử

Tạo component dùng chung `src/screens/exam/DaiDauThi.jsx`, đặt ở đầu ba trang sảnh thi và trang Kết quả thi. Trang Kết quả thi dùng nó thay cho header xanh hiện tại.

- **Kích thước và mép sóng:**
  - dải màu cao khoảng 200–240px (điện thoại khoảng 170px), bo theo tấm thẻ;
  - đuôi dưới là **mép sóng SVG** giống trang chủ, hai lớp sóng lệch nhau, lớp sau mờ hơn;
  - nội dung trang bên dưới (khung đề 1-2-3, bento số liệu) **trồi lên đè** dải 40–56px bằng margin âm.
- **Màu theo kỳ thi:** khớp màu khối đầu đang dùng. Tô bằng gradient, có lưới kẻ ô mờ như hero trang chủ.

  | Kỳ thi | Màu |
  |---|---|
  | DELF · DALF | xanh primary → indigo |
  | TCF Canada | đỏ → hồng đỏ |
  | TCF Pháp | tím → violet |
  | Kết quả thi | xanh primary (như cũ) |

- **Họa tiết chìm theo kỳ thi:** chữ to, rất nhạt (`text-white/10`), nằm sau tiêu đề.
  - DELF: « A1 A2 B1 B2 C1 C2 » xếp lệch;
  - TCF Canada: « NCLC » + « 699 » + lá phong nét mảnh (lucide `Leaf` không phải lá phong: vẽ SVG một đường đơn giản, hoặc bỏ lá);
  - TCF Pháp: « CECRL » + « 699 »;
  - Kết quả thi: « /100 » « /699 ».
- **Chữ Pháp có dấu trôi:**
  - 4–6 ký tự « é ê à ç « » », `text-white/15`, trôi lên xuống chậm 8–14 giây, lệch nhịp nhau;
  - chỉ nằm trong dải đầu;
  - `prefers-reduced-motion` thì đứng yên.
- **Léon:**
  - bên phải dải, 120–150px (điện thoại 84px), có bóng đổ;
  - dùng ảnh Léon ĐÃ CÓ qua component `Leon` (`shared/leon.jsx`); chọn cảm xúc hợp: `hoc` cho sảnh thi, cảm xúc hiện tại cho kết quả;
  - KHÔNG tạo ảnh mới.
- **Nội dung chữ:** tiêu đề trang (ví dụ « Thi thử DELF · DALF ») và một dòng mô tả ngắn.
  - KHÔNG thêm số đếm (số đề, số lượt) nếu chưa được duyệt; xem luật « không tự hiện số lượng ».
  - Nút đọc to (`NutTieng`) giữ nguyên nếu trang đang có.
- Mọi chữ qua `tr("vi", "fr", "en")`, không gọi `tr()` ở cấp module.

### 3. Thẻ trong nhóm Thi thử theo kiểu sáu ô kỹ năng của trang chủ

Áp cho khung đề 1-2-3 ở sảnh thi và thẻ đề trong danh sách. Bốn ô bento ở Kết quả thi đã làm lại hôm 22/12; chỉ chỉnh cho đồng bộ nếu cần.

- Thẻ trắng `bg-surface`, viền `border border-solid border-line`, bo 2xl, bóng nhẹ, rê chuột nhấc 2px.
- Ô biểu tượng màu ở góc trên trái, nhãn nhỏ dạng viên thuốc ở góc trên phải (ví dụ « Đúng khung đề », « AI chấm »).
- Biểu tượng lớn mờ (8 %) tràn ra góc dưới phải, vạch màu ngắn 32px trên nút hành động.
- Màu nhấn theo kỳ thi như mục 2.

## Ràng buộc (không thương lượng)

- **Không đổi nền KHI ĐANG LÀM BÀI.**
  - Lớp phủ phòng thi (`#mcf-phong-thi`, `[data-che-do-thi]`), tờ đề (`de-ban`, `de-giay`), Studio « Chữa đề chi tiết » và màn làm bài luyện tập (`ManDoc`) giữ nguyên trắng và yên.
  - Nền mới chỉ ở sảnh và các trang danh sách.
- **Preflight tắt:** nút có `border-0`, tiêu đề có `m-0`, viền viết `border border-solid border-line`.
- **Màu:** qua token. Ngoại lệ có chủ ý (gradient theo kỳ thi) phải ghi lý do tại chỗ, như `STAT_GRADIENTS`.
- **Chữ trên dải màu:** phải đạt tương phản WCAG AA. Chạy `npm run check:design`; thêm cặp màu mới vào bộ kiểm nếu cần.
- **Hiệu năng:**
  - không dùng ảnh nền nặng: chỉ CSS gradient và SVG nội tuyến;
  - phần tử trôi dùng `transform` hoặc `opacity`, không đổi layout;
  - mỗi trang tối đa 6 phần tử chuyển động.
- **Không dùng hiệu ứng thoát `AnimatePresence`** cho phần tử trang trí (bẫy tab không vẽ khung).
- **Điện thoại 390px:** không tràn ngang (`scrollWidth === 390`), Léon thu nhỏ, họa tiết chìm bớt một nửa.
- **Bản tối:** quầng màu và lưới phải nhạt hơn bản sáng, dải màu giữ độ đậm.
- Không dùng « — » trong chữ hiển thị cho học sinh ở phần nội dung học. Chữ giao diện nên tránh luôn cho đồng bộ.

## Kiểm chứng

1. Xem trên `/preview.html`:
   - **trang:** Trang chủ học sinh, sảnh DELF-DALF, TCF Canada, TCF Pháp, Kết quả thi (màn « Kết quả thi: luật đầu thẻ… »);
   - **kích thước:** 1440 × 900, 1280 × 800, 390 × 844;
   - **giao diện:** sáng và tối.
2. Đo bằng JS: không trang nào có `document.documentElement.scrollWidth > innerWidth`.
3. Đo màu thật bằng `getComputedStyle` trên một bản nhân bản bỏ `transition` (bẫy transition trong CLAUDE.md).
4. Mở một đề và vào phòng thi: nền phòng thi vẫn trắng, không thấy quầng màu hay chữ trôi phía sau.
5. Bật « giảm chuyển động » của hệ điều hành: chữ trôi và Léon đứng yên.
6. Chạy `check:design`, `check:css`, `check:imports`, `check:hooks`, `check:nav`, `check:exam` và `npm run build`.
7. Thêm ca kiểm vào `check:exam` (hoặc bộ phù hợp), đọc mã nguồn đã bỏ chú thích:
   - `DaiDauThi` có nhánh giảm chuyển động;
   - lớp nền không nằm trong `#mcf-phong-thi`;
   - không có màu hex mới ngoài chỗ đã ghi lý do.

   Phải thử cố ý làm hỏng một luật để thấy ca kiểm bắt được.
8. Commit chỉ các file đã sửa, rồi push. Báo rõ những gì chưa kiểm được (tài khoản thật, Safari iOS).

## Tiêu chí nghiệm thu

- Mở bất kỳ trang học sinh nào cũng thấy lưới mờ và quầng màu nhẹ, chữ vẫn dễ đọc, bản tối vẫn ổn.
- Ba sảnh thi thử và trang Kết quả thi có dải đầu màu riêng theo kỳ thi:
  - có mép sóng, họa tiết chìm, chữ có dấu trôi và Léon;
  - nội dung trồi lên đè dải, không còn cảm giác trống.
- Thẻ đề cùng kiểu với sáu ô kỹ năng của trang chủ.
- Phòng thi, tờ đề và Studio chữa đề không đổi.
- Ở 390px không có tràn ngang.
