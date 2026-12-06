# Prompt thực hiện Phần D: Các tính năng giúp tiến bộ thật

Dán nguyên văn phần dưới vào một phiên mới, mở tại `E:\dev\ma-classe`. Phần D lớn: làm theo từng **chặng**, mỗi chặng xong (có migration thì chờ chủ dự án `db push --remote`, kiểm trên production, commit) mới sang chặng sau. Có thể dán lại prompt này ở phiên sau và nói « làm tiếp từ chặng X ».

---

## Bối cảnh

Dự án FRACILE (React 18, Vite, Tailwind, Supabase), repo `E:\dev\ma-classe`. Kế hoạch gốc: `docs/ke-hoach-tien-bo-that.md`. Đã xong:

- **Phần A** (nền đo lường): `ms_spent`, `su_kien_hoc` (240), `luyen_tap_luot` (242), `ky_thi` / `ngay_thi` (244), `chi_so_hoc_sinh` (247 đến 251). Xem `docs/phan-tich-A-muc-tieu.md`.
- **Phần B** (hiện trạng): `docs/phan-tich-B-hien-trang.md`.
- **Phần C** (nguyên tắc sư phạm): `docs/phan-tich-C-nguyen-tac.md`. Mục 3 có **10 luật thiết kế L1 đến L10**, Phần D PHẢI theo.

Phần D gồm bốn tính năng:

- **D1** « Ôn hôm nay »: ôn giãn cách cho mọi loại câu.
- **D2** Bài kiểm tra đầu vào và định kỳ.
- **D3** Vòng viết lại bắt buộc.
- **D4** Gợi ý thay cho đáp án.

**Chủ dự án đã quyết** (06/12/2026, đừng hỏi lại):

1. Gộp lịch ôn về **một thuật toán tính ở máy chủ**, làm đầu tiên (L5).
2. Học sinh liên tục đúng trên 90 % thì « Ôn hôm nay » và lộ trình **tự đưa bài khó hơn**. Chỉ đổi bài được chọn, không hiện số (L9, L10).
3. **Mỗi bài viết phải viết lại một lần** theo nhận xét; chưa nộp bản sửa thì bài chưa tính là xong (L8).
4. Học sinh KHÔNG xem mức thành thạo hay chỉ số (Phần A, Q3).

**Còn phải hỏi** (bước 0): « Ôn hôm nay » mở cho mọi người hay giữ một phần cho VIP (Phần H câu 2); bài kiểm tra định kỳ bắt buộc hay chỉ mời (Phần H câu 4).

## Quy tắc bắt buộc (đọc trước khi làm)

1. Đọc `CLAUDE.md` và bộ nhớ trước tiên. Trả lời bằng tiếng Việt.
2. **Database:**
   - Mọi thay đổi database viết thành migration mới (số tiếp theo sau 251), chủ dự án tự chạy.
   - Lệnh đưa cho chủ dự án: `cd E:\dev\ma-classe; npx supabase db push --remote`. **Thiếu `--remote` là không lên production.**
   - Chủ dự án báo đã push thì kiểm bằng `npx supabase migration list --remote` hoặc đọc định nghĩa hàm trên database, rồi mới chạy phép thử.
   - SQL của bạn: chỉ đọc (`--read-only`), chỉ in số đếm. File thử giả quyền rồi hoàn tác (rollback) cần `--yes` và phải được chủ dự án đồng ý cho TỪNG file mới.
   - Không xoá dữ liệu khi chưa hỏi. Chuyển dữ liệu theo khuôn `migrations/005` + `007`: tạo bảng, chép, **giữ bảng cũ làm sao lưu**, đối chiếu số lượng, rồi mới chuyển app.
   - Hàm `security definer`: lọc `auth.uid()` ngay trong câu, `set search_path`, revoke khỏi `public, anon`, chỉ grant cái cần. Kiểm quyền thật bằng `has_column_privilege`, đừng chỉ nhìn RLS.
   - Hàm plpgsql: cột tạm không trùng tên biến (lỗi 42702 chỉ hiện lúc chạy); `to_date` ngày không có thật ném 22008.
3. **Giao diện:**
   - Chữ hiển thị qua `tr(vi, fr, en)`, không gọi ở cấp module.
   - Màu qua token. Nút có `border-0`; phần tử có viền dùng `border border-solid`. Ô lưới có `min-w-0`.
   - **Không tự thêm số đếm cho học sinh.** Muốn hiện « còn 7 câu », « 10 câu hôm nay »… thì hỏi trước.
   - Nội dung học không dùng « — »; dùng « : », dấu phẩy, ngoặc đơn, « • ».
   - Xem thử bằng `/preview.html` (thêm fixture vào `src/preview.jsx`), chụp màn hình làm bằng chứng, kiểm cả màn hẹp (375 px). Đổi giao diện thì nhắc chủ dự án nhấn **Ctrl+F5**.
4. **Sửa file:**
   - Sửa bằng Edit/Write, không qua đường ống PowerShell.
   - Không ghi đè file chủ dự án đã sửa.
5. **Không bịa:** không bịa số, không bịa nội dung học. Gợi ý, lời giải do AI sinh phải qua giáo viên duyệt (khuôn `scripts/nhap/` + màn « duyệt nhập ») trước khi học sinh thấy.
6. **Commit:**
   - Tự commit và push file của mình. Cuối commit có dòng `Co-Authored-By`.
   - KHÔNG BAO GIỜ commit `promo-video/`, `docs/*.docx`, `ho-so-ban-quyen/`, `.env`.
7. Mỗi chặng có một bộ kiểm `check:*` riêng (không gọi database), thêm vào `package.json` và danh sách trong `CLAUDE.md`. Phải chứng minh bộ kiểm bắt được lỗi: tạm làm sai, thấy đỏ, rồi trả lại.

## Chặng 0. Đọc bối cảnh và hỏi hai câu còn mở

1. Đọc:
   - `docs/phan-tich-C-nguyen-tac.md` mục 3 (luật L1 đến L10) và mục 5 (quyết định).
   - `docs/phan-tich-B-hien-trang.md` mục 1 và 2 (nguồn nào học sinh sửa được).
   - `CLAUDE.md`: các mục « Nền đo lường Phần A », « Hiện trạng Phần B », « Nguyên tắc sư phạm Phần C ».
2. Đọc mã các phần sẽ đụng:
   - Lịch ôn hiện có:
     - `src/shared/sm2.js`, `src/shared/theGhiNho.js`;
     - RPC `cham_the` (migration 091) và `tao_the_tu_lo_hong` (067, đã sinh thẻ từ câu làm sai);
     - `ghi_cau_ngu_phap` (149), `src/screens/student/NguPhap.jsx`, `src/screens/student/TienBoVip.jsx`;
     - `src/screens/student/LuyenBoThe.jsx`, `src/shared/soTu.js`.
   - Chuỗi ngày: bảng `ngay_hoc` và các trigger `_trg_ngay_hoc` (153).
   - Luyện tập: `src/PracticeHub.jsx` (nộp bài, `vietLai`, `banTruoc`), `src/screens/practice/LoiVietAI.jsx`, function `cham-pe`, `src/shared/gradeRemote.js`, function `grade`.
   - Sự kiện: `src/shared/suKien.js` (loại `xem_goi_y` đã có trong ràng buộc nhưng chưa nơi nào ghi).
3. Hỏi chủ dự án bằng AskUserQuestion (hai câu trong một lần):
   - « Ôn hôm nay » mở cho mọi người, hay một phần là quyền lợi VIP (ví dụ: mọi người 10 câu, VIP không giới hạn)?
   - Bài kiểm tra định kỳ (D2): chỉ mời, hay bắt buộc (khoá bớt chức năng khi quá hạn)?
4. Ghi câu trả lời vào `docs/ke-hoach-tien-bo-that.md` Phần H (sửa tại chỗ) và `CLAUDE.md`.

## Chặng 1. Lịch ôn chung ở máy chủ (L4, L5, L6)

Mục tiêu: một bảng, một thuật toán, tính ở máy chủ. Trình duyệt chỉ gửi « đúng / sai / không nhớ ».

1. **Thiết kế** (viết vào đầu migration, ngắn gọn):
   - **Bảng `lich_on`:** một dòng mỗi (người, mục). Mục có `loai` và `ma`:
     - `cau`: id câu trong `questions`;
     - `the`: thẻ Flashcard;
     - `ngu_phap`: mã bài và câu của ngữ pháp;
     - `loi_viet`: dành cho D3.
   - **Cột:** `han`, `khoang_ngay`, `ease`, `lan_dung_lien`, `lan_sai`, `nguon`, `tao_luc`, `cap_nhat`.
   - **Thuật toán:** SM-2 (Woźniak, 1990, giống `src/shared/sm2.js`) chuyển sang plpgsql, cộng thêm:
     - (L4) lần gặp lại đầu tiên luôn ở một ngày KHÁC;
     - (L6) nếu học sinh khai `ngay_thi` thì khoảng không vượt quá số ngày còn lại tới ngày thi.
   - **RPC:**
     - `cham_muc_on(p_loai, p_ma, p_ket_qua)`: chỉ nhận `dung`, `sai`, `khong_nho`; tự tính lịch.
     - `muc_on_hom_nay(p_gioi_han)`: trả các mục đến hạn của chính người gọi.
   - **Quyền:** học sinh KHÔNG có quyền INSERT/UPDATE bảng, chỉ đọc dòng của mình. Thêm trigger `ngay_hoc` khi chấm một mục ôn.
2. **Chép dữ liệu cũ** (cùng migration hoặc migration sau):
   - `reviews` sang `loai = 'the'`, giữ nguyên `due_at`, `interval_days`, `ease`, `reps`, `lapses`.
   - `ngu_phap_cau_sai` sang `loai = 'ngu_phap'`.
   - KHÔNG xoá bảng cũ. Kèm câu SQL đối chiếu số dòng.
3. **Nguồn câu sai tự động:**
   - Trigger sau khi `grade` ghi `answers`: câu máy chấm `correct = false` thì thêm hoặc cập nhật `lich_on` (`loai = 'cau'`, `han` = ngày mai).
   - Chỉ câu có `explanation`, để ôn có phản hồi (L3).
   - Làm cho cả thi thử lẫn Luyện tập.
4. **Bộ kiểm** `check:lichon`:
   - Thuật toán plpgsql và `sm2.js` cho cùng kết quả trên một bảng ca mẫu (đọc thân hàm, chạy lại logic bằng JS như `check:chiso` làm);
   - lần đầu luôn ≥ 1 ngày;
   - kẹp theo `ngay_thi`;
   - hàm revoke khỏi `anon`;
   - không còn chỗ trình duyệt gửi `p_due_at` hay `p_interval_days` sau khi chặng 4 chuyển app.
5. **Phép thử rollback** `scripts/kiem-lich-on.sql` (xin phép trước khi chạy):
   - Giả quyền học sinh A: chấm được mục của mình, không đọc được mục của B, không UPDATE thẳng được bảng.
   - Kiểm số dòng chép khớp.
6. Đưa lệnh push, chờ, kiểm trên production, commit.

## Chặng 2. Màn « Ôn hôm nay » (D1; L1, L2, L3, L7, L10)

1. **Vị trí:** một thẻ ở trang chủ học sinh (`src/screens/dashboard/StudentDashboard.jsx`) và một đường dẫn riêng (ví dụ `/etudiant/on-hom-nay`, thêm vào `src/layout/navItems.js` nhóm « hoc » nếu chủ dự án đồng ý). Có hiện số câu không: **hỏi trước**.
2. **Một phiên:** khoảng 10 mục từ `muc_on_hom_nay`, cộng vài câu đã đúng từ lâu để kiểm còn nhớ (theo D1). Số chính xác ghi thành hằng số có chú thích.
3. **Luật:**
   - L1: đề hiện trước. Đáp án và lời giải chỉ hiện sau khi trả lời hoặc bấm « Không nhớ ».
   - L2: câu điền hoặc gõ được thì cho gõ; trắc nghiệm giữ nguyên.
   - L3: sau mỗi câu hiện đúng hoặc sai kèm lời giải ngắn (`questions.explanation`).
   - L7: xen kẽ chỉ những mục dễ lẫn: cùng nhóm `point_gram` hoặc cùng `meta.kyNang` thì đặt cách nhau. Không trộn ngẫu nhiên danh sách từ.
   - L10: không hiện mức thành thạo hay tỉ lệ.
4. **Ghi sự kiện:** `mo_bai`, `nop_bai` với `du_lieu.nguon = 'on_hom_nay'`; `xem_loi_giai` khi bấm « Không nhớ ».
5. **Chuỗi ngày:** chấm xong một mục là có ngày học (trigger chặng 1). Kiểm `_chuoi_tinh()` thấy ngày đó.
6. **Fixture** `/preview.html`: phiên có câu trắc nghiệm, câu gõ, câu sai, câu « không nhớ », và trạng thái « hôm nay đã ôn xong ». Chụp màn hình rộng và 375 px.
7. **Bộ kiểm** `check:onhomnay`:
   - component không render đáp án trước khi có câu trả lời (đọc mã như `check:chiso` làm);
   - mọi chữ qua `tr()`;
   - không đọc thẳng bảng `lich_on` mà qua RPC;
   - fixture có đủ trạng thái.
8. Commit, nhắc Ctrl+F5.

## Chặng 3. Tự đưa bài khó hơn (L9, quyết định 2)

1. **Định nghĩa** (ghi thành hằng số có chú thích « giả định, kiểm bằng D2 »): « liên tục đúng trên 90 % » = 3 lượt Luyện tập máy chấm gần nhất của cùng kỹ năng đều trên 90 %.
2. **Độ khó của bài:** dùng cấp CECRL của bài, rồi tỉ lệ đúng chung của bài từ `answers` (chỉ khi có đủ mẫu, ví dụ từ 20 câu trả lời; dưới ngưỡng thì chỉ dùng cấp).
3. **Áp ở:**
   - (a) gợi ý « bài tiếp theo » trong Luyện tập (`baiTiep` ở `src/PracticeHub.jsx`);
   - (b) câu « kiểm còn nhớ » của « Ôn hôm nay ».
   - Không khoá bài dễ, chỉ đổi thứ tự gợi ý.
4. Tính ở máy chủ (RPC chỉ đọc, `security definer`, lọc `auth.uid()`) hoặc thuần JS từ dữ liệu đã có. Chọn cách ít bảng mới nhất, ghi lý do.
5. **Bộ kiểm:** hàm chọn bài có ca mẫu (3 lượt trên 90 % thì lên bài khó hơn; có một lượt dưới thì không); không hiện số cho học sinh.

## Chặng 4. Chuyển Flashcard và ngữ pháp sang lịch chung

1. `src/shared/theGhiNho.js`, `LuyenBoThe.jsx`, `soTu.js`, `NguPhap.jsx`, `TienBoVip.jsx` gọi `cham_muc_on` / `muc_on_hom_nay` thay `cham_the` và `ghi_cau_ngu_phap`. Giữ nguyên giao diện.
2. Thẻ, câu ngữ pháp đến hạn cũng xuất hiện trong « Ôn hôm nay » (một chỗ gom lại, B2 điểm 2).
3. RPC cũ: KHÔNG xoá ngay. Ghi trong `CLAUDE.md` là đã thôi dùng, kèm ngày; xoá ở một migration sau khi chạy ổn và chủ dự án đồng ý.
4. `check:lichon` thêm ca: không còn chỗ nào trong `src/` gọi `cham_the` hay `ghi_cau_ngu_phap`.
5. Kiểm bằng `/preview.html` và (nếu chủ dự án đồng ý) một tài khoản thử trên production; chụp màn hình.

## Chặng 5. Vòng viết lại bắt buộc (D3; L8, quyết định 3)

1. **Lưu phiếu chấm Viết ở Luyện tập ở máy chủ.** Hiện phiếu Luyện tập không vào `pe_ai_goi_y` (Phần C mục 2). Sửa function `cham-pe` để lưu phiếu kèm `attempt_id` và lần thứ mấy (bản đầu hay bản sửa). Đây là việc của function, có kiểm quyền.
2. **Trạng thái bài:** bài viết Luyện tập chỉ « xong » (tính vào `luyen_tap_luot`, hạng, mức « Vững ») khi đã có bản sửa được chấm.
   - Bản đầu: hiện nhận xét và nút « Viết lại theo nhận xét » làm bước chính, không phải tuỳ chọn.
   - Làm ở máy chủ (trigger `ghi_luot_luyen_tap` hoặc cột trạng thái), không chỉ ẩn ở giao diện.
3. **Lỗi cũ quay lại:** mỗi lỗi trong `ket_qua.loi` của bản sửa mà vẫn còn (hoặc của bản đầu) tạo một mục `lich_on` loại `loi_viet`, hạn 3 ngày sau. Câu ôn là câu nhỏ dựng từ đoạn trích và lời giải thích có sẵn trong phiếu. Không gọi AI thêm.
4. **Chi phí AI:** bản sửa tốn thêm một lượt chấm. Giữ các giới hạn lượt chấm hiện có; ghi rõ trong `CLAUDE.md` mỗi bài viết giờ tốn hai lượt.
5. Thi thử KHÔNG đổi (viết lại chỉ áp cho Luyện tập), trừ khi chủ dự án nói khác.
6. **Bộ kiểm** `check:vietlai`:
   - bài chưa có bản sửa thì không tính xong (đọc trigger, chạy lại logic);
   - mục `loi_viet` không chứa toàn văn bài viết (quy tắc riêng tư: chỉ đoạn trích ngắn);
   - fixture có cả hai trạng thái.

## Chặng 6. Gợi ý thay cho đáp án (D4)

1. **Chỗ chứa:** thêm `goi_y` (mảng bước, tối đa 3) vào `questions.payload` hoặc một cột riêng. Chọn cách không làm lộ đáp án ra `/preview.html` hay trình duyệt trước khi trả lời: gợi ý được, đáp án thì không.
2. **Giao diện:** nút « Gợi ý » trong Luyện tập và « Ôn hôm nay », mở từng bước một; mỗi lần mở ghi sự kiện `xem_goi_y`.
3. **« Đã thuộc »:** câu làm đúng mà có mở gợi ý thì không tính là đúng hẳn trong `cham_muc_on` (gửi `p_ket_qua = 'dung_co_goi_y'`, lịch giãn ít hơn).
4. **Nội dung:** KHÔNG tự viết gợi ý cho cả kho. Làm script sinh nháp cho một lô nhỏ câu khó nhất (tỉ lệ đúng thấp, có đủ mẫu), đưa vào màn duyệt của giáo viên. Học sinh chỉ thấy gợi ý đã duyệt.
5. **Bộ kiểm** `check:goiy`:
   - gợi ý chưa duyệt không ra trình duyệt;
   - đáp án không nằm trong dữ liệu gửi xuống trước khi nộp;
   - sự kiện `xem_goi_y` được ghi.

## Chặng 7. Bài kiểm tra đầu vào và định kỳ (D2)

Phụ thuộc nhãn kỹ năng (Phần F bước 3). Hiện `meta.kyNang` phủ 56 % kho ở mức bài, Nghe và Đọc gần như không có nhãn mức câu (Phần B mục 3). Vì thế:

1. **Trước khi làm,** báo chủ dự án độ phủ nhãn hiện tại và đề xuất một trong hai:
   - (a) làm khung đề theo **mức bài** (`meta.kyNang` + cấp) ngay bây giờ;
   - (b) chờ gắn nhãn mức câu.
   - Hỏi bằng AskUserQuestion.
2. **Khung (nếu làm):**
   - khoảng 15 phút, mỗi 4 tuần, cùng khung nhưng câu khác, rút từ kho theo trình độ hồ sơ;
   - lưu ở bảng riêng (lượt kiểm tra, câu đã rút, điểm theo kỹ năng); chấm ở máy chủ qua `grade`;
   - bắt buộc hay chỉ mời theo câu trả lời ở chặng 0.
3. **Kết quả:**
   - giáo viên thấy (khối « Hồ sơ học tập »);
   - học sinh có thấy điểm không thì **hỏi trước** (Phần A Q3 nói không xem chỉ số).
   - Dùng kết quả để kiểm các giả định L9 và ngưỡng T6 ở `docs/phan-tich-C-nguyen-tac.md` mục 4.
4. **Bộ kiểm** `check:kiemtra`:
   - không rút trùng câu với lần trước;
   - đúng thời lượng;
   - chấm ở máy chủ;
   - học sinh không thấy đáp án trước khi nộp.

## Ghi nhận cuối mỗi chặng

1. `CLAUDE.md`: thêm hoặc cập nhật mục « Phần D: <tên chặng> — <ngày> ». Ghi bảng mới, RPC mới, RPC đã thôi dùng, bẫy mới gặp.
2. `docs/ke-hoach-tien-bo-that.md` Phần D và F: đánh dấu chặng đã xong (sửa tại chỗ).
3. Chạy mọi `check:*` liên quan và `npm run build`. Tất cả phải xanh.
4. Commit và push. Báo chủ dự án:
   - chặng vừa xong, bằng chứng (ảnh chụp, số đo);
   - lệnh `db push --remote` nếu có migration;
   - nhắc Ctrl+F5 nếu đổi giao diện;
   - câu hỏi cho chặng sau.

## Điều kiện dừng giữa chừng

Dừng lại và hỏi chủ dự án nếu gặp một trong các trường hợp sau:

- Chép dữ liệu lịch ôn cũ mà số dòng không khớp, hoặc phải xoá hay sửa dữ liệu của học sinh.
- Một thay đổi làm học sinh mất tiến độ, chuỗi ngày, thẻ đã có, hoặc làm bài đã « xong » thành chưa xong. Riêng bài viết cũ trước chặng 5 thì GIỮ trạng thái xong, chỉ áp luật mới cho bài nộp sau.
- Cần hiện số đếm, tỉ lệ, mức thành thạo cho học sinh.
- Tăng chi phí AI ngoài một lượt chấm thêm cho bản sửa (chặng 5).
- Cần đổi quyền VIP, giá, hay khoá chức năng.
- Phép thử rollback cho thấy học sinh đọc hoặc sửa được dữ liệu của người khác.
