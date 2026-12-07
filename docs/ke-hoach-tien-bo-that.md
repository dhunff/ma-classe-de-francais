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

Kiểm kê lại bằng mã và số đo ngày 06/12/2026 (sau Phần A): `docs/phan-tich-B-hien-trang.md`. Hai bảng dưới đã sửa theo kết quả đó.

### B1. Đã có

« Ai sửa được »: **máy chủ** (học sinh không ghi được), **RPC có kiểm**, **học sinh sửa được**, **AI chấm**. Số liệu chi tiết ở `phan-tich-B-hien-trang.md` mục 1.

| Dữ liệu | Nơi lưu | Ai sửa được | Dùng được cho |
|---|---|---|---|
| Từng câu trả lời đúng/sai | bảng `answers` (4 032 câu, 28 người) | máy chủ | trình độ theo câu |
| Thời gian làm mỗi bài | `attempts.giay_lam` (trống 52 %) | trình duyệt đo, máy chủ ghi | hành vi (thô) |
| Thời gian từng câu | `answers.ms_spent` (từ 06/12) | trình duyệt đo, máy chủ ghi | hành vi (hiểu hay đoán) |
| Số lần phát audio từng câu thi thử | `attempts.audio_plays` | máy chủ | hành vi Nghe (chỉ thi thử) |
| Ngày có học, chuỗi ngày | `ngay_hoc` (trigger, đủ mọi hoạt động), `_chuoi_tinh()` | máy chủ | hành vi |
| Số mục làm mỗi ngày | `daily_activity` (`minutes` luôn 0, cố ý) | RPC có kiểm (chỉ kiểm ngày) | hành vi (thô, tự khai được) |
| Sự kiện học: mở, bỏ dở, nộp, nghe audio, xem lời giải | `su_kien_hoc` (từ 06/12) | RPC có kiểm | hành vi |
| Tiến độ Luyện tập từng lượt | `luyen_tap_luot` (251 dòng) | máy chủ | hành vi, mức « Vững » |
| Kỳ thi, ngày thi | `profiles.ky_thi`, `ngay_thi` (chưa ai khai) | RPC có kiểm | lộ trình (E4 luật 4) |
| Điểm Viết theo tiêu chí, lỗi viết | `pe_ai_goi_y` (`ket_qua.loi`), `answers.score` câu Viết, Nói thi thử | AI chấm | năng lực Viết, hồ sơ lỗi |
| Điểm Nói theo tiêu chí, độ trôi chảy | `po_cham` (điểm có thể là tự chấm), `po_ai_nhan_xet` | học sinh tự chấm, AI, giáo viên | năng lực Nói |
| Điểm Viết, Nói TCF | `tcf_cham` | AI chấm | năng lực TCF |
| Câu ngữ pháp làm sai, lịch ôn | `ngu_phap_cau_sai` (ghi cho mọi người, màn xem chỉ VIP) | học sinh sửa được | ôn giãn cách |
| Thẻ Flashcard, lịch ôn SM-2 | `cards`, `reviews` (678 / 699 thẻ chưa ôn) | học sinh sửa được lịch ôn | ôn giãn cách (chỉ Flashcard) |
| Nhãn điểm ngữ pháp, kỹ năng của câu | `questions.point_gram` (7 %), `competence` (2 %) | giáo viên | trình độ theo điểm kiến thức |
| Mã kỹ năng nhỏ của bài | `exercises.meta.kyNang` (91 mã, 56 % câu, mức bài) | giáo viên | trình độ theo kỹ năng (thô) |
| Chỉ số học sinh cho giáo viên | RPC `chi_so_hoc_sinh` | chỉ giáo viên gọi | hồ sơ học tập |

### B2. Còn yếu

Trạng thái đo ngày 06/12, chi tiết ở `phan-tich-B-hien-trang.md` mục 4.

1. **Chưa đo được trình độ thật.** Hạng S đến F chấm từng bài. Làm nhiều bài hạng A vẫn có thể không khá lên: bài dễ, hoặc vừa học xong làm ngay. *Còn nguyên: chỉ 4 người có bài làm lại cách 7 ngày.*
2. **Ôn chưa thành thói quen.** Ôn giãn cách chỉ có ở Flashcard và ngữ pháp. Câu sai ở Nghe, Đọc, lỗi viết, từ vựng nằm rải rác, không có một chỗ gom lại. *Còn nguyên: 950 cặp câu Nghe, Đọc làm sai, 353 cặp về sau được làm lại; 678 thẻ chưa ôn.*
3. **Học xong rồi bỏ.** Bài đã đạt gần như không bao giờ quay lại; sau 7 đến 30 ngày không nhắc, phần lớn bị quên. *Còn nguyên: 181 trên 190 bài đạt chưa từng mở lại.*
4. **Chỉ biết kết quả, không biết quá trình.** *Đỡ một phần:* thời gian từng câu và sự kiện học đã ghi từ 06/12, số lần phát audio thi thử có từ trước. Chưa ghi: xem gợi ý, đổi đáp án.
5. **Tiến độ Luyện tập nằm trong blob `mcf-ph-<tên>`.** *Đã xong* (Phần A, `luyen_tap_luot`); blob còn làm đường lùi.
6. **Nhãn kỹ năng chưa đủ cho mọi câu.** Thiếu nhãn thì chỉ nói được « bạn sai 30 % bài Nghe », không nói được « bạn yếu phần nghe số ». *Còn nguyên: Nghe, Đọc 0 % nhãn mức câu; kho thi thử chưa có nhãn nào.*
7. **(Mới) Hai chỉ số đọc dữ liệu học sinh sửa được.** N3 lấy cả điểm Nói tự chấm; H1 đọc `daily_activity` thay vì `ngay_hoc`. *Đã sửa 06/12 (migration 251, chủ dự án quyết): H1 đọc `ngay_hoc`; N3 chỉ lấy điểm Nói của AI hoặc giáo viên.*

---

## Phần C. Cách học giúp tiến bộ thật (nguyên tắc sư phạm)

Các nguyên tắc dưới đây đã kiểm nguồn ngày 06/12/2026; nguồn đầy đủ, độ chắc, số đo website và **10 luật thiết kế cho Phần D** ở `docs/phan-tich-C-nguyen-tac.md` (mục 1, 2, 3).

1. **Nhớ lại, không đọc lại.** Tự trả lời câu hỏi giúp nhớ lâu hơn học lại; tự nhớ ra (gõ, nói) mạnh hơn chọn đáp án. Độ chắc: mạnh, có với từ vựng ngoại ngữ (Dunlosky và cs., 2013; Rowland, 2014; Karpicke và Roediger, 2008).
2. **Giãn cách.** Chia lần ôn ra nhiều ngày; muốn nhớ lâu (tới ngày thi) thì khoảng cách phải dài hơn. Độ chắc: mạnh, có với học ngoại ngữ (Cepeda và cs., 2006; Kim và Webb, 2022). SM-2 dự án đã có là một cách giãn tăng dần.
3. **Xen kẽ.** Trộn những mục **dễ lẫn với nhau** (passé composé xen imparfait). Không áp chung cho danh sách từ: với chất liệu từ ngữ, học theo khối lại tốt hơn. Độ chắc: vừa, còn tranh cãi với ngôn ngữ (Brunmair và Richter, 2019).
4. **Phản hồi cụ thể.** Phản hồi có ích nhất khi mang nhiều thông tin (nói vì sao sai); sửa lỗi có hiệu quả trong học ngoại ngữ, cả bài viết. Độ chắc: mạnh (Wisniewski và cs., 2020; Li, 2010; Kang và Han, 2015). Đã có ở chấm AI; cần vòng « sửa lại » sau phản hồi.
5. **Sản xuất ngôn ngữ.** Viết, nói, viết lại theo nhận xét; vài ngày sau kiểm tra lại đúng lỗi cũ. Độ chắc: vừa, là giả thuyết được chấp nhận rộng (Swain, 1985).
6. **Độ khó vừa sức.** Tránh bài quá dễ (gần như đúng hết) và quá khó. Con số « đúng khoảng 85 % » đến từ mô hình học máy cho bài hai lựa chọn (Wilson và cs., 2019), chưa chứng minh trên học sinh; cận « 70 % » của bản cũ chưa tìm thấy nguồn. Độ chắc: yếu, phải kiểm bằng D2.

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
- **Đã làm 07/12 (Phần D chặng 7, migration 261, `check:kiemtra`):** phần ĐỊNH KỲ, chỉ mời: 1 bài Nghe + 1 bài Đọc theo nhãn mức bài ở trình độ hồ sơ, 15 phút, mỗi 28 ngày, bài chỉ rút lại sau 56 ngày (262, có dấu « bài lặp » cho giáo viên), chấm ở `grade` mà không ghi attempts. Học sinh chỉ thấy mức theo kỹ năng; giáo viên thấy số trong hồ sơ học sinh. Chưa làm: bài đầu vào, nhãn mức câu (chờ Phần E).

### D3. Vòng viết lại bắt buộc

- Nút « Sửa bài theo nhận xét » đã có; đưa thành bước bình thường: mỗi bài viết sửa lại một lần.
- Vài ngày sau, đưa lại đúng lỗi cũ dưới dạng câu nhỏ trong « Ôn hôm nay ».
- **Đã làm 07/12 (Phần D chặng 5, migration 258, `check:vietlai`):** bài Viết DELF ở Luyện tập (1 hoặc 2 câu tự luận) chỉ « xong » khi bản sửa được chấm; lỗi còn lại trong bản sửa thành mục `loi_viet` của « Ôn hôm nay », hạn 3 ngày sau. Thi thử, TCF và bài từ 3 câu tự luận không áp.

### D4. Gợi ý thay cho đáp án

- Câu khó có gợi ý từng bước. Chỉ câu tự làm đúng không cần gợi ý mới tính là « đã thuộc ».
- Đi cùng việc nâng độ khó B1, B2 đang làm dở.
- **Đã làm 07/12 (Phần D chặng 6, migration 259, 260, `check:goiy`):** nút « Gợi ý » ở Luyện tập và « Ôn hôm nay », mở từng bước (tối đa 3), chỉ gợi ý giáo viên đã duyệt ở `/professeur/goi-y`. Đúng sau khi mở gợi ý tính là « đúng nhờ gợi ý » (q 3) và câu vẫn vào lịch ôn. Lô nháp đầu: 9 câu khó nhất có nguồn (6 câu Nghe chưa có lời chép bị bỏ qua).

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
3. Điểm đã vững thì chuyển câu khó hơn (tránh ở mãi vùng đúng trên 90 %; quanh 85 % là gợi ý chưa chứng minh, xem luật L9 ở `phan-tich-C-nguyen-tac.md`).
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

**Chủ dự án đã trả lời (06/12/2026):**

1. Bắt đầu từ bước 1; Phần A đã làm nền đo lường, Phần D đi tiếp từ lịch ôn chung.
2. « Ôn hôm nay » mở cho mọi người, không giới hạn số mục mỗi ngày.
3. Học sinh chỉ thấy thanh tiến độ, không có con số (đi cùng quyết định Phần A: học sinh không xem chỉ số).
4. Bài kiểm tra định kỳ chỉ mời, không khoá chức năng.
5. Nhật ký sự kiện giữ 180 ngày rồi gộp theo tuần (đã làm ở migration 240).
6. « Ôn hôm nay » có thẻ ở trang chủ và một mục menu riêng trong nhóm Học tập.
