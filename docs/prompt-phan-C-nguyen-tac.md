# Prompt thực hiện Phần C: Nguyên tắc sư phạm

Dán nguyên văn phần dưới vào một phiên mới, mở tại `E:\dev\ma-classe`.

---

## Bối cảnh

Dự án FRACILE (React 18, Vite, Tailwind, Supabase), repo `E:\dev\ma-classe`. Kế hoạch gốc: `docs/ke-hoach-tien-bo-that.md`.

- Phần A (nền đo lường) đã xong: `docs/phan-tich-A-muc-tieu.md`.
- Phần B (hiện trạng dữ liệu) đã xong ngày 06/12/2026: `docs/phan-tich-B-hien-trang.md`, migration 251.

Phần C của kế hoạch nêu 6 nguyên tắc học giúp tiến bộ thật:

1. Nhớ lại, không đọc lại.
2. Giãn cách.
3. Xen kẽ.
4. Phản hồi ngay và cụ thể.
5. Sản xuất ngôn ngữ.
6. Độ khó vừa sức (đúng khoảng 70 đến 85 %).

Phần C hiện có hai chỗ yếu:

- Mới ghi « kết luận phổ biến của nghiên cứu », **không có nguồn nào**.
- Chưa ai đối chiếu website hiện đang làm đúng hay ngược từng nguyên tắc ở đâu.

**Việc của Phần C:**

1. Tìm nguồn nghiên cứu thật cho từng nguyên tắc, và sửa lời phát biểu nếu nguồn nói khác.
2. Kiểm kê trong mã: màn hình nào đang theo nguyên tắc, màn hình nào đang làm ngược.
3. Đo bằng dữ liệu thật học sinh đang được áp từng nguyên tắc tới đâu.
4. Biến mỗi nguyên tắc thành **luật thiết kế kiểm được** để Phần D (tính năng) phải tuân theo.

Phần C là phần nghiên cứu, đo và ghi tài liệu. KHÔNG làm tính năng mới: « Ôn hôm nay », kiểm tra định kỳ, vòng viết lại, gợi ý đều thuộc Phần D.

## Quy tắc bắt buộc (đọc trước khi làm)

1. Đọc `CLAUDE.md` và bộ nhớ trước tiên. Trả lời bằng tiếng Việt.
2. **Nguồn nghiên cứu.**
   - Mọi nguồn phải tìm thấy thật trên web (WebSearch, hoặc agent `web-fetch` đọc trang). KHÔNG trích từ trí nhớ.
   - Mỗi nguồn ghi đủ: tác giả, năm, tên bài, tạp chí, DOI hoặc đường dẫn đã mở được.
   - Không tìm thấy thì ghi « chưa tìm thấy nguồn xác nhận », không bịa.
   - Mỗi câu trích dưới 15 từ, trong ngoặc kép, có ghi nguồn; còn lại thì tóm tắt bằng lời mình.
   - Ưu tiên tổng quan hoặc phân tích gộp (meta-analysis). Ghi rõ nghiên cứu làm trên ai (sinh viên, trẻ em, người học ngoại ngữ) và có làm với **học ngoại ngữ** không.
3. **Dữ liệu và database.**
   - SQL của bạn đều CHỈ ĐỌC: `npx supabase db query --remote --read-only -f <file>`.
   - Chỉ in số đếm, tỉ lệ, ngày. Không in email, tên, nội dung bài. Có học sinh vị thành niên.
   - Không ghi hay xoá dữ liệu. Cần sửa database thì viết migration, dừng lại, báo chủ dự án.
   - Lệnh push đưa cho chủ dự án là `npx supabase db push --remote` (thiếu `--remote` thì lệnh đẩy vào database trên máy, không lên production).
4. **Không kết luận vội.** Mọi người đang dùng thử miễn phí, số người ít. Không kết luận nguyên tắc nào « có tác dụng » trên FRACILE; chỉ nói website đang áp nó tới đâu.
5. **Sửa file.**
   - Sửa bằng Edit/Write, không qua đường ống PowerShell.
   - Không ghi đè file chủ dự án đã sửa.
   - Tài liệu không dùng dấu « — ».
6. **Commit.**
   - Tự commit và push file của mình. Cuối commit có dòng `Co-Authored-By`.
   - KHÔNG BAO GIỜ commit `promo-video/`, `docs/*.docx`, `ho-so-ban-quyen/`, `.env`.
7. Lệnh đưa cho chủ dự án: mỗi lệnh một khối, khối nào cũng bắt đầu bằng `cd E:\dev\ma-classe`.

## Các bước

### Bước 0. Đọc bối cảnh (không ghi gì)

Đọc các phần sau:

- `docs/ke-hoach-tien-bo-that.md`: Phần C, D, E4, G.
- `docs/phan-tich-B-hien-trang.md`: mục 2 (độ tin cậy) và mục 4 (sáu điểm yếu đo lại). Nhiều con số của Phần C dùng lại từ đây, đừng đo trùng.
- `src/shared/chiSo.js`: chỉ số T6 (độ vừa sức) đang dùng ngưỡng 60 % và 90 %, ghi nguồn « Wilson và cs., 2019 ». Phần C phải kiểm nguồn đó có nói vậy không.

### Bước 1. Tìm nguồn cho 6 nguyên tắc

Mỗi nguyên tắc cần 1 đến 3 nguồn thật. Dưới đây là gợi ý để TÌM, chưa phải sự thật: phải mở được nguồn mới dùng.

| # | Nguyên tắc | Hướng tìm |
|---|---|---|
| 1 | Nhớ lại | testing effect, retrieval practice; tổng quan về kỹ thuật học hiệu quả (Dunlosky và cs.); retrieval practice trong học từ vựng ngoại ngữ |
| 2 | Giãn cách | spacing effect, phân tích gộp về distributed practice; khoảng cách tối ưu so với thời điểm kiểm tra; SM-2 (Woźniak) |
| 3 | Xen kẽ | interleaved practice; có bằng chứng cho ngữ pháp, từ vựng ngoại ngữ không, hay chủ yếu là toán, phân loại hình ảnh |
| 4 | Phản hồi | phân tích gộp về feedback; corrective feedback trong học ngoại ngữ (L2), phản hồi viết |
| 5 | Sản xuất ngôn ngữ | output hypothesis (Swain); viết lại sau phản hồi |
| 6 | Độ khó vừa sức | « 85 % rule » (Wilson và cs., 2019): kiểm nó nói gì thật, làm trên mô hình hay người học, có áp được cho bài trắc nghiệm ngoại ngữ không; desirable difficulties (Bjork) |

Với mỗi nguyên tắc ghi bốn điều:

- **Phát biểu đúng theo nguồn.** Nếu lời trong kế hoạch nói quá hoặc sai thì sửa. Ví dụ: con số « 70 đến 85 % » có nguồn nào không; xen kẽ có chắc đúng với ngữ pháp không.
- **Độ chắc.** Mạnh (nhiều phân tích gộp) / vừa / yếu hoặc còn tranh cãi.
- **Phạm vi.** Đã thử với người học ngoại ngữ chưa, ở trình độ nào.
- **Điều kiện.** Nguyên tắc chỉ đúng khi nào (ví dụ: nhớ lại cần có phản hồi đúng sai sau đó).

### Bước 2. Kiểm kê trong mã: theo, chưa theo, hay làm ngược

Với từng nguyên tắc, tìm trong `src/` và `supabase/` và ghi `file:dòng`. Có ba loại kết luận:

- **Đang theo**: chỗ nào trong website đã làm đúng nguyên tắc.
- **Chưa có**: nơi lẽ ra nên có mà chưa có.
- **Làm ngược**: thiết kế đang đi ngược nguyên tắc.

Gợi ý chỗ cần xem:

1. **Nhớ lại.**
   - Học sinh có phải tự trả lời trước khi thấy đáp án không, hay có nút xem lời giải ngay?
   - Xem các sự kiện `xem_loi_giai` được ghi ở đâu (`src/screens/practice/LoiNgheBai.jsx`, `src/screens/student/PESelfEvaluation.jsx`, `src/screens/exam/XemLaiBaiThi.jsx`).
   - Flashcard có bắt học sinh nhớ trước khi lật thẻ không (`src/screens/student/LuyenBoThe.jsx`).
2. **Giãn cách.**
   - SM-2 ở `src/shared/sm2.js`, `src/shared/theGhiNho.js`, `src/shared/boThe.js`, `src/shared/soTu.js`.
   - Lịch ôn ngữ pháp: RPC `ghi_cau_ngu_phap` (migration 149).
   - Ghi rõ có bao nhiêu bộ lịch ôn KHÁC NHAU đang tồn tại, và chúng có cùng thuật toán không.
   - Nhắc lại từ Phần B: lịch ôn đang tính ở trình duyệt, học sinh sửa được.
3. **Xen kẽ.**
   - Thứ tự câu trong một bài và giữa các bài Luyện tập có cố định không, có trộn chủ điểm không.
   - Tìm hàm xáo câu, xáo bài (ví dụ trong `src/shared/troChoiThe.js`).
   - Lộ trình (`scripts/lo-trinh/`) có xếp khối theo chủ điểm liền nhau không.
4. **Phản hồi.**
   - Phản hồi đến ngay sau từng câu hay chỉ khi nộp cả bài.
   - Lời giải có nói VÌ SAO sai không (cột `questions.explanation`, đo tỉ lệ câu có lời giải).
   - Chấm AI Viết, Nói mất bao lâu.
5. **Sản xuất ngôn ngữ.**
   - Vòng viết lại: `GoiYVietLai` trong `src/screens/practice/LoiVietAI.jsx` và nút « Sửa bài theo nhận xét ».
   - Có bắt buộc không; bài viết lại có được chấm lại không.
   - Lỗi cũ có quay lại sau vài ngày không.
6. **Độ khó vừa sức.**
   - T6 trong `chi_so_hoc_sinh` chỉ giáo viên thấy; học sinh có được đưa bài theo độ khó không.
   - Hạng S đến F (`src/shared/hangLuyenTap.js`) và ngưỡng đạt 70 % (`src/shared/tienTrinhLuyenTap.js`) có hợp với nguyên tắc không.

### Bước 3. Đo mức áp dụng (một file SQL chỉ đọc)

Tạo `scripts/do-nguyen-tac-C.sql`. Cột chung: `nguyen_tac | chi_so | gia_tri`. Gợi ý chỉ số (đo được cái nào thì đo, không đo được thì ghi lý do):

1. **Nhớ lại.** Tỉ lệ lượt Luyện tập có sự kiện `xem_loi_giai` trước `nop_bai` (sự kiện chỉ có từ 06/12, nên có thể chưa đủ mẫu; ghi rõ). Tỉ lệ thẻ Flashcard đã ôn so với đã tạo.
2. **Giãn cách.**
   - Phân bố khoảng cách ngày giữa hai lần gặp lại cùng một câu (dùng lại khuôn `cap_cau` của `scripts/do-diem-yeu-B.sql`).
   - Tỉ lệ lần gặp lại rơi vào đúng hạn SM-2 so với sớm hay trễ (nếu tính được).
3. **Xen kẽ.** Trong một ngày học, mỗi học sinh làm bao nhiêu kỹ năng hoặc chủ điểm khác nhau (đếm `skills[1]`, `meta.kyNang` khác nhau theo người và ngày).
4. **Phản hồi.**
   - Tỉ lệ câu có `questions.explanation` không rỗng, theo kỹ năng và kho.
   - Thời gian từ lúc nộp tới khi có phiếu AI (`pe_ai_goi_y.created_at` trừ `attempts.finished_at`), tính trung vị.
5. **Sản xuất ngôn ngữ.**
   - Số bài viết có lần viết lại.
   - Trong số bài viết được chấm, bao nhiêu có bản sửa.
   - Số câu Viết, Nói trên tổng số câu học sinh đã làm.
6. **Độ khó vừa sức.**
   - Phân bố tỉ lệ đúng theo từng lượt Luyện tập: dưới 60 %, 60 đến 85 %, trên 85 %.
   - Tỉ lệ lượt rơi vào vùng nguồn ở bước 1 xác nhận.
   - So với ngưỡng T6 hiện tại (60 %, 90 %).

Chạy `npx supabase db query --remote --read-only -f scripts/do-nguyen-tac-C.sql` và đọc kết quả bằng node. Bị từ chối quyền thì ghi « không đo được bằng quyền chỉ đọc », không lách.

### Bước 4. Viết luật thiết kế cho Phần D

Mỗi nguyên tắc đổi thành 1 đến 3 **luật kiểm được** mà tính năng Phần D phải tuân theo. Ví dụ dạng luật (phải sửa lại theo nguồn thật ở bước 1):

- C1: câu ôn hiện đề trước, đáp án chỉ hiện sau khi học sinh trả lời hoặc bấm « không nhớ ».
- C2: một câu sai phải gặp lại ít nhất một lần sau 1 ngày và một lần sau 7 ngày; lịch tính ở máy chủ.
- C3: một phiên ôn trên 5 câu phải có ít nhất 2 chủ điểm.
- C6: bộ chọn câu nhắm tỉ lệ đúng trong vùng X đến Y % (X, Y lấy theo nguồn).

Ghi rõ luật nào áp cho tính năng nào của Phần D (D1 đến D4) và bước nào của Phần F. Luật nào chưa đủ nguồn thì đánh dấu « giả định, cần kiểm bằng kiểm tra định kỳ (D2) ».

### Bước 5. Viết `docs/phan-tich-C-nguyen-tac.md`

Khuôn:

```
# Phân tích Phần C: Nguyên tắc sư phạm
Ngày, nguồn số liệu, lưu ý dùng thử miễn phí.
## Mục lục
## 1. Sáu nguyên tắc theo nguồn
   Mỗi nguyên tắc: phát biểu đúng | nguồn | độ chắc | phạm vi (ngoại ngữ?) | điều kiện | chỗ kế hoạch cũ nói sai
## 2. Website đang áp tới đâu
   Bảng: nguyên tắc | đang theo (file:dòng) | chưa có | làm ngược (file:dòng) | số đo
## 3. Luật thiết kế cho Phần D
## 4. Sửa ngưỡng T6 (nếu nguồn ở bước 1 khác 60 % / 90 %)
## 5. Câu hỏi cho chủ dự án
## Tài liệu tham khảo (APA, có DOI hoặc đường dẫn)
## Phụ lục: câu SQL đã chạy (chỉ đọc)
```

### Bước 6. Sửa Phần C trong `docs/ke-hoach-tien-bo-that.md` (sửa tại chỗ)

- Mỗi nguyên tắc thêm nguồn (tác giả, năm) và sửa lời nếu bước 1 cho thấy nói quá.
- Thêm một dòng trỏ tới `phan-tich-C-nguyen-tac.md` và mục « Luật thiết kế ».
- Không viết lại các phần khác.

### Bước 7. Bộ kiểm `check:nguyentac`

Viết `scripts/check-nguyentac.mjs` và thêm vào `package.json`. Không gọi database. Kiểm các điểm sau:

1. Mỗi nguyên tắc trong `phan-tich-C-nguyen-tac.md` có ít nhất một nguồn ở mục Tài liệu tham khảo, và mỗi nguồn có DOI hoặc đường dẫn `http`.
2. Mỗi tham chiếu `file:dòng` ở mục 2 trỏ tới file có thật, dòng không vượt độ dài file (dùng lại cách làm của `scripts/check-hientrang.mjs`).
3. `scripts/do-nguyen-tac-C.sql` không có lệnh ghi và không chọn cột email.
4. Ngưỡng T6 ở `src/shared/chiSo.js` (`mucT6`) khớp ngưỡng ghi ở mục 4 của bản phân tích. Nếu sửa ngưỡng thì cả hai phải đổi cùng nhau.
5. Không có dấu « — » trong bản phân tích.

Chứng minh bộ kiểm bắt được lỗi: tạm làm sai một chỗ, chạy thấy đỏ, rồi trả lại.

Sau đó thêm dòng `check:nguyentac` vào danh sách lệnh kiểm trong `CLAUDE.md`.

### Bước 8. Ghi nhận và bàn giao

1. `CLAUDE.md`: thêm mục ngắn « Nguyên tắc sư phạm Phần C — <ngày> » trong « Việc còn treo ». Ghi các luật thiết kế quan trọng nhất (để phiên làm Phần D đọc được) và mọi bẫy mới gặp.
2. Chạy `npm run check:nguyentac`, `npm run check:chiso`, `npm run build`. Tất cả phải xanh.
3. Commit và push các file:
   - `docs/phan-tich-C-nguyen-tac.md`
   - `docs/ke-hoach-tien-bo-that.md`
   - `scripts/do-nguyen-tac-C.sql`
   - `scripts/check-nguyentac.mjs`
   - `package.json`
   - `CLAUDE.md`
4. Báo chủ dự án:
   - 5 đến 8 dòng kết quả chính: nguyên tắc nào nguồn mạnh, nguyên tắc nào kế hoạch nói quá, website đang làm ngược ở đâu.
   - Câu hỏi cần quyết, hỏi bằng AskUserQuestion. Ví dụ:
     - Có đổi ngưỡng T6 không.
     - Có bắt học sinh trả lời trước khi xem lời giải không.
     - Có gộp các bộ lịch ôn về một thuật toán ở máy chủ không.

Phần này không đổi giao diện, nên không cần nhắc Ctrl+F5. Nếu đổi ngưỡng T6 (giao diện giáo viên đổi theo) thì nhắc.

## Điều kiện dừng giữa chừng

Dừng lại và hỏi chủ dự án, không tự sửa, nếu gặp một trong các trường hợp sau:

- Nguồn cho thấy một nguyên tắc trong kế hoạch **sai hẳn** hoặc có hại với người học ngoại ngữ (không chỉ là nói quá). Báo trước khi viết luật thiết kế dựa trên nó.
- Thấy một màn hình đang làm ngược nguyên tắc theo cách ảnh hưởng nặng tới học sinh. Ví dụ: lịch ôn hỏng làm câu sai không bao giờ quay lại. Báo, đề xuất cách sửa, chưa làm.
- Cần đổi ngưỡng T6 hay bất kỳ hằng số nào trong `chi_so_hoc_sinh`. Việc này cần migration và chủ dự án đồng ý.
- Một nguồn chỉ đọc được qua trang cần đăng nhập hoặc trả phí. Ghi « chỉ đọc được tóm tắt », không tìm cách lách.
