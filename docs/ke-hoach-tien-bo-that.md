# Kế hoạch: học sinh tiến bộ thật và lộ trình theo dữ liệu

Ngày soạn: 06/12/2026. Bản để chủ dự án đọc, phân tích và chọn bước làm. Chưa có thay đổi nào trên website.

---

## Phần A. Mục tiêu

Website phải trả lời được, cho TỪNG học sinh, bằng dữ liệu chứ không đoán:

1. **Hành vi**: họ học thế nào (học lúc nào, bao lâu, bỏ ở đâu, có ôn không).
2. **Trình độ**: họ biết gì, chưa biết gì, ở mức điểm kiến thức (ví dụ « passé composé », « nghe số và giờ »).
3. **Năng lực**: họ dùng được tiếng Pháp tới đâu (điểm Viết, Nói theo tiêu chí; điểm bài kiểm tra định kỳ).

Từ ba câu trả lời đó mới dựng được lộ trình thật, và mới chứng minh được học sinh có tiến bộ.

---

## Phần B. Hiện trạng

### B1. Đã có

| Dữ liệu | Nơi lưu | Dùng được cho |
|---|---|---|
| Từng câu trả lời đúng/sai | bảng `answers` | trình độ theo câu |
| Thời gian làm mỗi bài | `attempts.giay_lam` | hành vi (thô) |
| Ngày có học, chuỗi ngày | `daily_activity`, `_chuoi_tinh()` | hành vi |
| Điểm Viết theo tiêu chí, lỗi viết | `pe_ai_goi_y` (`ket_qua.loi`) | năng lực Viết, hồ sơ lỗi |
| Điểm Nói theo tiêu chí, độ trôi chảy | `po_cham`, `nhan-xet-noi` | năng lực Nói |
| Điểm Viết, Nói TCF | `tcf_cham` | năng lực TCF |
| Câu ngữ pháp làm sai, lịch ôn | `ngu_phap_cau_sai` (chỉ VIP) | ôn giãn cách |
| Thẻ Flashcard, lịch ôn SM-2 | `cards`, `reviews` | ôn giãn cách (chỉ Flashcard) |
| Nhãn điểm ngữ pháp, kỹ năng của câu | `questions.point_gram`, `competence` | trình độ theo điểm kiến thức (mới một phần) |

### B2. Còn yếu

1. **Chưa đo được trình độ thật.** Hạng S đến F chấm từng bài. Làm nhiều bài hạng A vẫn có thể không khá lên: bài dễ, hoặc vừa học xong làm ngay.
2. **Ôn chưa thành thói quen.** Ôn giãn cách chỉ có ở Flashcard và ngữ pháp (VIP). Câu sai ở Nghe, Đọc, lỗi viết, từ vựng nằm rải rác, không có một chỗ gom lại.
3. **Học xong rồi bỏ.** Bài đã đạt không bao giờ quay lại; sau 7 đến 30 ngày không nhắc, phần lớn bị quên.
4. **Chỉ biết kết quả, không biết quá trình.** Không biết thời gian từng câu, số lần nghe lại, có xem gợi ý không, bỏ ở câu nào.
5. **Tiến độ Luyện tập nằm trong blob `mcf-ph-<tên>`.** Học sinh tự sửa được, không có lịch sử từng lượt (vì thế mức « Vững » chưa làm được).
6. **Nhãn kỹ năng chưa đủ cho mọi câu.** Thiếu nhãn thì chỉ nói được « bạn sai 30 % bài Nghe », không nói được « bạn yếu phần nghe số ».

---

## Phần C. Cách học giúp tiến bộ thật (nguyên tắc sư phạm)

Các nguyên tắc dưới đây là kết luận phổ biến của nghiên cứu về trí nhớ và học ngoại ngữ, dùng làm cơ sở cho Phần D.

1. **Nhớ lại, không đọc lại.** Tự trả lời câu hỏi giúp nhớ lâu hơn xem lại lời giải.
2. **Giãn cách.** Ôn lại đúng lúc sắp quên (thuật toán SM-2 dự án đã có).
3. **Xen kẽ.** Trộn nhiều chủ điểm khi ôn (passé composé xen imparfait) thay vì ôn hết một chủ điểm. Khó hơn nhưng đúng với cách đề thi hỏi.
4. **Phản hồi ngay và cụ thể.** Đã có ở chấm AI; cần vòng « sửa lại » sau phản hồi.
5. **Sản xuất ngôn ngữ.** Viết, nói, viết lại theo nhận xét; vài ngày sau kiểm tra lại đúng lỗi cũ.
6. **Độ khó vừa sức.** Đúng khoảng 70 đến 85 % là vùng học tốt nhất; quá dễ hay quá khó đều kém.

---

## Phần D. Các đề xuất về tính năng

### D1. « Ôn hôm nay » cho mọi học sinh

- Mỗi ngày khoảng 10 câu: câu từng sai ở bất kỳ đâu (Nghe, Đọc, ngữ pháp, từ vựng, lỗi viết), cộng vài câu đúng từ lâu để kiểm tra còn nhớ không.
- Lịch hỏi lại theo SM-2. Trộn chủ điểm (C3).
- Gắn với chuỗi ngày học: « học hôm nay » = « ôn xong hôm nay ».
- Mở cho mọi người, không riêng VIP.
- Nguyên liệu phần lớn đã có: `answers`, `ngu_phap_cau_sai`, hồ sơ lỗi, `shared/sm2.js`.
- Cần: một bảng lịch ôn chung theo câu (migration).

### D2. Bài kiểm tra đầu vào và định kỳ

- Khoảng 15 phút, mỗi 4 tuần, cùng khung đề nhưng câu khác, rút từ kho theo trình độ.
- Là cách duy nhất trả lời « có tiến bộ thật không », và để biết phần nào của website có tác dụng.
- Đồng thời dùng để đối chiếu mô hình thành thạo (E3) có đoán đúng không.

### D3. Vòng viết lại bắt buộc

- Nút « Sửa bài theo nhận xét » đã có; đưa thành bước bình thường: mỗi bài viết sửa lại một lần.
- Vài ngày sau, đưa lại đúng lỗi cũ dưới dạng câu nhỏ trong « Ôn hôm nay ».

### D4. Gợi ý thay cho đáp án

- Câu khó có gợi ý từng bước. Chỉ câu tự làm đúng không cần gợi ý mới tính là « đã thuộc ».
- Đi cùng việc nâng độ khó B1, B2 đang làm dở.

---

## Phần E. Hệ thống theo dõi để dựng lộ trình

### E1. Nhật ký hành vi (bảng sự kiện)

Ghi các sự kiện học tập, ví dụ:

| Sự kiện | Ý nghĩa |
|---|---|
| mở bài / bỏ dở / nộp | nản ở đâu, bài nào hay bị bỏ |
| thời gian từng câu | hiểu hay đoán (trả lời quá nhanh mà sai) |
| số lần nghe lại audio | độ khó Nghe thật sự với người đó |
| xem gợi ý, xem lời giải | mức tự lực |
| đổi đáp án | phân vân giữa phương án nào |

Kèm việc **chuyển tiến độ Luyện tập từ blob sang bảng** (có lịch sử từng lượt, học sinh không tự sửa được), mở đường cho mức « Vững », hạng, chứng nhận tính ở máy chủ.

### E2. Bản đồ kỹ năng cho MỌI câu hỏi

Mỗi câu ba nhãn:

1. kỹ năng: Nghe, Đọc, Viết, Nói (và Cấu trúc với TCF);
2. điểm kiến thức: ví dụ « passé composé / imparfait », « nghe số », « tìm ý chính », « hiểu hàm ý »;
3. mức CECRL của câu.

Máy dựng các lô bài đã có sẵn mã kỹ năng (`meta.kyNang`) nên phần lớn gắn được bằng script; giáo viên duyệt lại phần còn lại.

### E3. Mô hình mức thành thạo

- Mỗi học sinh × mỗi điểm kiến thức có một mức thành thạo (ví dụ 0,72, đang giảm).
- Câu khó làm đúng được tính nhiều hơn câu dễ. Độ khó của câu tự đo từ dữ liệu mọi học sinh (kiểu xếp hạng Elo).
- Mức thành thạo giảm dần theo thời gian nếu không ôn (vì quên).
- Viết, Nói lấy điểm từng tiêu chí đã có.
- Bài kiểm tra định kỳ (D2) để kiểm mô hình.

### E4. Luật dựng lộ trình

Trên mô hình E3, chỉ vài luật rõ ràng, giải thích được:

1. Điểm yếu nhất mà là nền của phần sau thì học trước.
2. Điểm sắp quên thì vào « Ôn hôm nay ».
3. Điểm đã vững thì chuyển câu khó hơn (giữ vùng đúng 70 đến 85 %).
4. Gần ngày thi (nếu học sinh khai) thì tăng tỉ lệ đề thi thử.

---

## Phần F. Thứ tự làm đề xuất

| Bước | Việc | Cần chủ dự án | Phụ thuộc |
|---|---|---|---|
| 1 | Sửa trang `/bao-mat` (khai dữ liệu mới) + bảng sự kiện + chuyển tiến độ Luyện tập sang bảng | chạy migration | không |
| 2 | « Ôn hôm nay » (D1) | chạy migration, duyệt giao diện | bước 1 (không bắt buộc) |
| 3 | Script gắn nhãn kỹ năng cho kho câu, giáo viên duyệt (E2) | duyệt nhãn | không |
| 4 | Bài kiểm tra định kỳ (D2) | duyệt khung đề | bước 3 |
| 5 | Mô hình thành thạo, màn xem cho GIÁO VIÊN trước (E3) | kiểm số có hợp lý không | bước 1, 3 |
| 6 | Lộ trình cho học sinh (E4), vòng viết lại (D3), gợi ý (D4) | duyệt giao diện | bước 5 |

Bước 2 và 3 có thể làm song song. Bước 2 nhanh nhất và tác dụng rõ nhất.

---

## Phần G. Ràng buộc và rủi ro

1. **Quyền riêng tư.** Có học sinh vị thành niên. Trang `/bao-mat` phải ghi loại dữ liệu mới TRƯỚC khi thu. Chỉ thu dữ liệu phục vụ việc học, không thu kiểu quảng cáo. Nhật ký sự kiện không ghi nội dung bài viết, không ghi vị trí.
2. **Không bịa số.** Chưa đủ dữ liệu thì màn hình nói « chưa đủ dữ liệu », không hiện số ước đoán.
3. **Con số cho học sinh.** Có hiện mức thành thạo, điểm kiểm tra tháng này so với tháng trước hay không: hỏi chủ dự án trước. Mặc định chỉ dùng để chọn bài.
4. **Ít dữ liệu lúc đầu.** Độ khó câu và mô hình thành thạo sẽ thô cho tới khi có nhiều lượt làm bài. Mọi người đang dùng thử miễn phí nên chưa kết luận được cách nào hiệu quả; bài kiểm tra định kỳ là cách để có câu trả lời.
5. **Chi phí.** Bảng sự kiện ghi nhiều dòng; cần gom và dọn định kỳ (ví dụ giữ chi tiết 180 ngày, sau đó chỉ giữ số tổng).
6. **Blob cũ.** Chuyển tiến độ sang bảng theo khuôn migration 005 + 007: tạo bảng, chép, giữ blob làm sao lưu, đối chiếu số lượng rồi mới chuyển ứng dụng.

---

## Phần H. Câu hỏi để chủ dự án quyết

1. Bắt đầu từ bước nào: 1 (nền dữ liệu) hay 2 (« Ôn hôm nay ») trước?
2. « Ôn hôm nay » mở cho mọi người, hay giữ một phần là quyền lợi VIP?
3. Học sinh có được thấy mức thành thạo / điểm kiểm tra định kỳ không?
4. Bài kiểm tra định kỳ: bắt buộc (khoá bớt chức năng khi quá hạn) hay chỉ mời?
5. Thời gian giữ nhật ký sự kiện chi tiết: 180 ngày có hợp không?
