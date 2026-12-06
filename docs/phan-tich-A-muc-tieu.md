# Phân tích Phần A: Mục tiêu đo lường (Hành vi, Trình độ, Năng lực)

Ngày: 06/12/2026. Phân tích cho `docs/ke-hoach-tien-bo-that.md`, Phần A. Không sửa mã, không ghi database. Mọi số liệu đo bằng câu SQL CHỈ ĐỌC (`npx supabase db query --remote --read-only -f …`) trên project `cdszvnuaibnnkrvynyck` (production), ngày 06/12/2026. Câu SQL ở Phụ lục.

Lưu ý chung về số liệu: mọi người dùng đang ở giai đoạn dùng thử miễn phí, số người ít. Các con số dưới đây chỉ dùng để biết **dữ liệu có được ghi hay không, và đủ dày tới đâu**, không dùng để kết luận về hiệu quả hay thị trường.

## Mục lục

0. Hiện trạng dữ liệu (số đo 06/12)
1. Hành vi
2. Trình độ
3. Năng lực
4. Quan hệ giữa ba câu hỏi
5. Tối thiểu khả thi: 8 chỉ số làm trước
6. Quyền riêng tư
7. Câu hỏi cho chủ dự án
8. Trạng thái triển khai
Phụ lục: câu SQL đã chạy

---

## 0. Hiện trạng dữ liệu (số đo 06/12)

| Đại lượng | Số | Ghi chú |
|---|---|---|
| Hồ sơ học sinh (`profiles.role='eleve'`) | 73 | |
| Người có ít nhất một lượt làm bài | 31 | |
| Người có lượt nộp trong 30 ngày | 10 | |
| Lượt làm bài (`attempts`) | 920 | 594 thi thử, 326 luyện tập; dữ liệu từ 27/08/2026 |
| Lượt chưa nộp | 276 | **toàn bộ là thi thử** (luyện tập chỉ tạo lượt lúc nộp) |
| Lượt có `giay_lam` | 309 | toàn bộ là luyện tập; trung vị 69 giây; 1 lượt chạm trần 3 giờ |
| Lượt có `audio_plays` khác rỗng | 82 | chỉ màn thi đếm lượt nghe |
| Lượt có `blur_count > 0` | 57 | |
| Câu trả lời (`answers`) | 4 017 | 138 câu `correct` là null (chờ chấm / không chấm) |
| Câu trả lời có `ms_spent` | **0** | cột có sẵn nhưng chưa từng được ghi (xem 1.3) |
| Lượt nộp mỗi người: trung vị / lớn nhất | 6 / 257 | chỉ 3 người có từ 20 lượt nộp |
| Cặp (người, bài) đã làm | 429 | 119 cặp làm lại ≥ 2 lần; 54 cặp làm lại cách nhau > 7 ngày |
| Câu hỏi trong kho | 4 127 | 294 có `point_gram` (7,1 %), 87 có `competence` (2,1 %) |
| Câu trả lời rơi vào câu có `point_gram` | 418 / 4 017 | 10,4 % |
| Bài có `meta.kyNang` | 476 / 746 | bài thuộc cây Luyện tập còn có thể nằm trong `kyNang.js` |
| Blob tiến độ `p:mcf-ph-<tên>` | 34 | trung bình khoảng 540 ký tự mỗi blob |
| `daily_activity` | 134 dòng | `minutes > 0`: 0 dòng (đúng thiết kế, cột để trống) |
| `ngu_phap_cau_sai` | 516 dòng, 17 người | |
| Thẻ ôn SM-2 (`cards` / `reviews`) | 699 / 699 | |
| `bai_hoc_ket_qua` (ngữ pháp, từ vựng) | 54 | |
| Phiếu AI chấm Viết (`pe_ai_goi_y`) | 29, của 7 người | |
| Chấm Nói thi thử (`po_cham`) | 13 | |
| Chấm TCF (`tcf_cham`) | 1 | |
| Kết quả Nghe & Nói (`cau_luyen_ket_qua`) | 488 | |
| Câu hỏi Hỏi Léon (`leon_hoi`) | 55 | |
| Hồ sơ đã khai trình độ / mục tiêu | 40 / 40 trên 73 | |

Ba phát hiện nền ngay từ bảng này:

1. **Thời gian từng câu chưa bao giờ được ghi.** `answers.ms_spent` có từ migration 023 (`supabase/migrations/023_attempts_answers.sql:56`), Edge Function `grade` sẵn sàng nhận (`supabase/functions/grade/index.ts:387`, `:395`), `gradeRemote.js` chuyển tiếp nếu được truyền (`src/shared/gradeRemote.js:35`), nhưng **không màn nào truyền `msSpent`** (grep `msSpent` trong `src` chỉ ra đúng dòng 35). Đây là mảnh dữ liệu hành vi rẻ nhất để bật.
2. **Nhãn kiến thức gần như trống.** 7,1 % câu có `point_gram`, nên « Trình độ theo điểm kiến thức » hiện chỉ đo được trên khoảng 10 % câu trả lời.
3. **Dữ liệu dày ở rất ít người.** Trung vị 6 lượt nộp mỗi người; mọi chỉ số theo điểm kiến thức sẽ thiếu mẫu cho phần lớn học sinh trong giai đoạn đầu (xem ngưỡng tối thiểu ở từng chỉ số).

---

## 1. Hành vi: học sinh học thế nào

### 1.1 Câu hỏi con (xếp theo mức hữu ích cho lộ trình)

1. Có học đều không (số ngày học mỗi tuần, chuỗi ngày)?
2. Có ôn lại kiến thức cũ, hay chỉ làm bài mới?
3. Có bỏ dở không, bỏ ở đâu?
4. Làm bài nghiêm túc hay đoán bừa (thời gian từng câu)?
5. Học bao nhiêu phút mỗi tuần?
6. Tự lực tới đâu (nghe lại audio, xem gợi ý, xem lời giải trước khi làm)?
7. Có làm theo nhận xét không (viết lại bài sau phiếu AI)?
8. Học vào giờ nào trong ngày?
9. Dùng những kỹ năng, khu vực nào của website (cân đối Nghe, Đọc, Viết, Nói)?

### 1.2 Bảng chỉ số

| # | Chỉ số | Công thức (đơn vị, cửa sổ) | Ngưỡng diễn giải | Nguồn dữ liệu | Sẵn / cần mới | Số đo 06/12 | Độ tin cậy | Quyết định lộ trình |
|---|---|---|---|---|---|---|---|---|
| H1 | Số ngày học / tuần | số ngày khác nhau có `attempts.finished_at` hoặc `daily_activity`, trung bình 4 tuần gần nhất (ngày/tuần) | ≥ 4 đều; 1 đến 3 thưa; 0 trong 14 ngày là đã ngừng. **Giả định**, cần kiểm lại | `attempts`, `daily_activity` (`061_hoat_dong_hang_ngay.sql:32`), `_chuoi_tinh()` (`138_dong_bang_chuoi.sql:15`) | Sẵn | 10 người có lượt nộp trong 30 ngày (chưa tính theo tuần từng người) | Khá: ngày do client gửi, máy chủ chặn ±1 ngày | Thưa thì giảm khối lượng « Ôn hôm nay » xuống 5 câu để giữ thói quen; ngừng 14 ngày thì gửi nhắc (đã có `gui-nhac-hoc`) |
| H2 | Tỉ lệ ôn | số câu trả lời trên câu/bài đã làm trước đó ≥ 1 ngày, chia tổng câu trả lời, 30 ngày (%) | < 20 % là gần như không ôn. **Giả định**; cơ sở: hiệu ứng giãn cách (Cepeda và cs., 2006, *Psychological Bulletin* 132(3)) | `attempts` (cặp người, bài lặp lại), `reviews`, `ngu_phap_cau_sai` | Sẵn (thô, theo bài); theo câu cần bảng lịch ôn chung | 119/429 cặp người–bài làm lại; 54 cặp cách > 7 ngày | Thấp: làm lại một bài có thể là « cày điểm » ngay trong ngày, không phải ôn | Thấp thì đặt « Ôn hôm nay » lên đầu trang chủ |
| H3 | Tỉ lệ bỏ dở | lượt mở không nộp / lượt mở, 14 ngày, tách thi thử và luyện tập (%) | > 40 % là dấu hiệu nản hoặc bài quá dài/khó. **Giả định** | thi thử: `attempts.finished_at is null`; luyện tập: **chưa có** (lượt chỉ tạo lúc nộp) | Thi thử sẵn; luyện tập cần sự kiện `mo_bai` | 276/594 lượt thi thử chưa nộp (46 %) | Thấp với thi thử: lượt chưa nộp gồm cả người xem thử rồi thoát, và lượt bị mở lại sau mất mạng | Bỏ nhiều ở một bài thì đề xuất bài ngắn hơn cùng kỹ năng; bỏ ở một câu cụ thể thì đánh dấu câu đó cho giáo viên xem |
| H4 | Tỉ lệ trả lời vội | câu trả lời có thời gian < ngưỡng (ví dụ 3 giây với QCM có văn bản) / tổng câu, theo lượt (%) | Cơ sở: « rapid-guessing » theo thời gian phản hồi (Wise và Kong, 2005, *Applied Measurement in Education* 18(2)); ngưỡng giây cụ thể là **giả định**, phải hiệu chỉnh theo độ dài câu | `answers.ms_spent` | **Cột sẵn, chưa ghi**: cần trình duyệt gửi `msSpent` | 0/4 017 có số | Chưa đo được | Câu trả lời vội KHÔNG tính vào mức thành thạo (tránh « đúng nhờ may »); vội nhiều thì nhắc chậm lại |
| H5 | Phút học / tuần | tổng `giay_lam` (luyện tập) + thời lượng thi (`finished_at − started_at`, kẹp) + thời gian Nghe & Nói, 7 ngày (phút) | Mục tiêu tuỳ kỳ thi; **giả định** | `attempts.giay_lam` (`106_gio_hoc.sql:18`), RPC `get_gio_hoc` | Sẵn một phần (không tính học ngữ pháp, từ vựng, Flashcard) | 309 lượt có `giay_lam`, trung vị 69 giây | Trung bình: tab nền vẫn đếm giờ; kẹp 3 giờ | Ít phút mà nhiều ngày thì đề xuất phiên ngắn; dùng để ước thời gian còn cần trước ngày thi |
| H6 | Mức tự lực | (lần nghe lại audio + lần xem gợi ý + lần xem lời giải trước khi trả lời) / số câu, 30 ngày | **Giả định** | thi: `attempts.audio_plays`; luyện tập: **chưa có** | Cần sự kiện `nghe_audio`, `xem_goi_y` | 82 lượt có `audio_plays` (chỉ màn thi) | Chưa đo được ở luyện tập | Câu đúng sau khi xem gợi ý không tính là « đã thuộc » (Phần D4 của kế hoạch) |
| H7 | Tỉ lệ viết lại sau nhận xét | số phiếu AI có bản nộp lại / số phiếu AI, 30 ngày (%) | **Giả định** | `pe_ai_goi_y` (phiếu « so với bản trước ») | Sẵn | 29 phiếu của 7 người (chưa tách bản nộp lại) | Thấp: mẫu rất nhỏ | Thấp thì đưa bước viết lại thành bước bắt buộc (D3) |
| H8 | Giờ học | phân bố `finished_at` theo giờ Việt Nam, 30 ngày | Không có ngưỡng | `attempts` | Sẵn | Đông nhất 20 đến 23 giờ (65, 48, 68, 60 lượt); 11 đến 13 giờ (50, 36, 53) | Khá | Chọn giờ gửi nhắc học. Ngoài việc đó **không cần thu thêm** |
| H9 | Cân đối kỹ năng | tỉ lệ lượt theo Nghe/Đọc/Viết/Nói, 30 ngày (%) | Lệch > 70 % về một kỹ năng thì mất cân đối. **Giả định** | `attempts` → `exercises.category`/`meta.kyNang` | Sẵn | Chưa tính theo người | Khá | Đề xuất bài của kỹ năng bị bỏ quên |

### 1.3 Dữ liệu mới cần ghi (Hành vi)

| Sự kiện | Lúc nào | Màn hình | Thay cho |
|---|---|---|---|
| `msSpent` từng câu | lúc nộp | PracticeHub / PracticeWorkspace, ExamMode | đã có cột, chỉ cần đo và gửi |
| `mo_bai` | mở bài luyện tập | PracticeWorkspace | bỏ dở luyện tập (H3) |
| `nghe_audio` | mỗi lần bấm phát | AudioBar, NgheMotLan | tự lực (H6) |
| `xem_goi_y`, `xem_loi_giai` | khi bấm | màn kết quả, Học ngữ pháp | tự lực (H6) |
| `doi_dap_an` | đổi lựa chọn | QCM | (tuỳ chọn, xem mục 6) |

### 1.4 Độ tin cậy chung (Hành vi)

- Tab chạy bản JS cũ (CLAUDE.md, « TAB CHẠY BẢN JS CŨ »): sự kiện mới chỉ ghi từ tab đã tải lại sau deploy.
- `giay_lam` đếm cả lúc tab ở nền; cần thêm thời gian tab hiển thị (Page Visibility) nếu muốn số phút thật.
- Tối thiểu để chỉ số hành vi theo người có nghĩa: **4 tuần có dữ liệu** cho H1, H5; **≥ 30 câu trả lời có thời gian** cho H4.

**Ngưỡng số mẫu đang dùng** (06/12, bước 6; hằng `_chi_so_nguong()` ở migration 247, `check:chiso` đối chiếu bảng này). Dưới ngưỡng, RPC `chi_so_hoc_sinh` chỉ trả « chưa đủ dữ liệu » kèm số mẫu, không trả số.

| Khoá | Giá trị | Chỉ số | Nguồn của ngưỡng |
|---|---|---|---|
| `h1_tuan` | 4 tuần trọn kể từ ngày hoạt động đầu tiên | H1 | dòng trên |
| `h3_luot` | 5 lượt mở trong 14 ngày (tách thi thử, luyện tập) | H3 | **Giả định** |
| `h4_cau` | 30 câu có thời gian trong 30 ngày | H4 | dòng trên |
| `h4_ms_voi` | 3 000 ms: dưới mức này là « trả lời vội » | H4 | **Giả định**: một hằng số cho mọi câu, chưa theo độ dài câu |
| `n3_buoi` | 1 buổi thi có điểm ở một kỹ năng | N3 | lấy lượt gần nhất nên một buổi là đủ |
| `n12_phieu` | 2 phiếu AI (Viết) hoặc 2 lượt chấm Nói có tiêu chí, trong 5 phiếu gần nhất | N1, N2 | **Giả định** |
| `t6_cau` | 20 câu máy chấm của một kỹ năng | T6 | đúng định nghĩa « 20 câu gần nhất » |

---

## 2. Trình độ: biết gì, chưa biết gì, theo điểm kiến thức

### 2.1 Câu hỏi con

1. Điểm kiến thức nào đang yếu nhất (passé composé, nghe số, tìm ý chính…)?
2. Điểm nào sắp quên (lâu không gặp lại)?
3. Điểm nào đã vững (đúng ổn định qua nhiều lần cách ngày)?
4. Trình độ CECRL ước lượng theo từng kỹ năng?
5. Mắc loại lỗi nào lặp lại (ngữ pháp, từ vựng, chính tả)?
6. Đang làm bài vừa sức chưa (tỉ lệ đúng gần đây)?
7. Từ vựng đã nắm được bao nhiêu trong mỗi chủ đề?

### 2.2 Bảng chỉ số

| # | Chỉ số | Công thức | Ngưỡng | Nguồn | Sẵn / mới | Số đo 06/12 | Độ tin cậy | Quyết định |
|---|---|---|---|---|---|---|---|---|
| T1 | Mức thành thạo theo điểm kiến thức | ước lượng 0 đến 1 cho từng (học sinh, điểm kiến thức) từ chuỗi đúng/sai, có trọng số độ khó câu (kiểu Elo; Pelánek, 2016, *Computers & Education* 98) hoặc truy vết tri thức Bayes (Corbett và Anderson, 1995, *User Modeling and User-Adapted Interaction* 4) | < 0,5 yếu; 0,5 đến 0,8 đang học; > 0,8 vững. **Giả định** | `answers` + nhãn câu | Cần nhãn (E2) và bảng mức thành thạo | Đo được trên 10,4 % câu trả lời (câu có `point_gram`) | Thấp cho tới khi đủ nhãn | Yếu và là nền của phần sau thì học trước (E4) |
| T2 | Độ « sắp quên » | thời gian từ lần đúng cuối so với khoảng ôn dự kiến (SM-2: `interval_days`) | quá hạn là sắp quên. Cơ sở: đường cong quên (Ebbinghaus, 1885) và SM-2 | `reviews` (Flashcard), `ngu_phap_cau_sai.han` (`149_ngu_phap_bao_loi_cau_sai.sql:61`); câu bài tập: **chưa có** | Sẵn cho thẻ và ngữ pháp; bài tập cần bảng lịch ôn chung | 699 lịch ôn thẻ; 516 câu ngữ pháp sai của 17 người | Khá với thẻ; chưa đo được với Nghe, Đọc | Vào « Ôn hôm nay » |
| T3 | Điểm vững | số điểm kiến thức có ≥ 3 lần đúng liên tiếp ở ≥ 2 ngày khác nhau, không dùng gợi ý, không trả lời vội | Cơ sở: hiệu ứng kiểm tra (Roediger và Karpicke, 2006, *Psychological Science* 17(3)); con số 3 lần là **giả định** | `answers` + `ms_spent` + sự kiện gợi ý | Cần mới (thời gian, gợi ý, nhãn) | Chưa đo được | | Chuyển sang câu khó hơn; mở mức « Vững » ở cây Luyện tập |
| T4 | CECRL ước lượng theo kỹ năng | Nghe, Đọc: điểm thi thử quy đổi (DELF /25, TCF /699 qua `diemUocLuongTCF`); hoặc tỉ lệ đúng trên câu có nhãn mức | theo thang chính thức đã có trong mã (`shared/tcfCanada.js`, `delfGrille`) | `attempts` mode exam + `answers` | Sẵn (thi thử); theo câu cần nhãn mức | 594 lượt thi thử (chưa tách theo người, theo kỹ năng) | Trung bình: đề thi thử ít, một đề có thể dễ hơn đề thật | Chọn trình độ bắt đầu trong cây Luyện tập; đối chiếu với `profiles.level` tự khai |
| T5 | Lỗi lặp lại | số lỗi mỗi bài theo loại, 30 ngày so 30 ngày trước | đang có trong `gomHoSoLoi` (`src/shared/hoSoLoi.js:17`, cửa sổ 30 ngày dòng 13) | `pe_ai_goi_y.ket_qua.loi`, `po_cham` | Sẵn | 29 phiếu Viết của 7 người | Trung bình: AI có thể chép lỗi sai; máy chủ đã bỏ lỗi không có đoạn trích nguyên văn | Lỗi tăng thì đưa bài ngữ pháp tương ứng (`baiChoLoi`, `hoSoLoi.js:72`) và câu ôn đúng lỗi đó |
| T6 | Độ vừa sức | tỉ lệ đúng 20 câu gần nhất, theo kỹ năng | vùng học tốt khoảng 85 % đúng (Wilson và cs., 2019, « The Eighty Five Percent Rule », *Nature Communications* 10); áp dụng cho học ngoại ngữ là **giả định** | `answers` | Sẵn | Chưa tính theo người | Trung bình | > 90 % thì tăng độ khó; < 60 % thì hạ hoặc đưa bài học lý thuyết |
| T7 | Từ vựng theo chủ đề | số từ đã học / số từ chủ đề; điểm bài luyện từ vựng | | `bai_hoc_ket_qua` (mã `tv-…`, `148_bai_hoc_ngu_phap.sql:5`), `so_tu` | Sẵn (theo chủ đề, không theo từng từ) | 54 dòng `bai_hoc_ket_qua`, 54 thẻ `so_tu` | Thấp: không biết từ nào sai | Đề xuất chủ đề còn yếu; theo từng từ thì cần ghi câu sai của bài từ vựng |

### 2.3 Dữ liệu mới cần (Trình độ)

1. **Nhãn cho mọi câu**: kỹ năng, điểm kiến thức, mức CECRL (Phần E2). Hiện 294/4 127 câu có `point_gram` (`011_tag_questions.sql:1`), 87 có `competence`.
2. **Bảng mức thành thạo** (học sinh, điểm kiến thức, giá trị, lần cập nhật) tính ở máy chủ.
3. **Lịch ôn chung theo câu** cho câu bài tập (giống `ngu_phap_cau_sai` nhưng cho mọi loại câu).
4. **Tiến độ Luyện tập rời blob**: 34 blob `p:mcf-ph-<tên>` (`src/PracticeHub.jsx:188`, `:245`) do học sinh tự ghi; không có lịch sử từng lượt.

### 2.4 Độ tin cậy chung (Trình độ)

- QCM 3 phương án đoán đúng 33 %: một câu đúng gần như không nói gì. Cần **≥ 8 đến 10 câu trả lời cho một điểm kiến thức, trải ≥ 2 ngày** mới bắt đầu tin được mức thành thạo (giả định, kiểm lại khi có dữ liệu).
- Độ khó câu tự đo cần **≥ 20 đến 30 người trả lời mỗi câu**; hiện phần lớn câu dưới mức này, nên giai đoạn đầu dùng mức CECRL của câu làm độ khó ban đầu.
- Blob tiến độ học sinh sửa được: không dùng làm nguồn cho mức thành thạo.

---

## 3. Năng lực: dùng được tiếng Pháp tới đâu

### 3.1 Câu hỏi con

1. Viết được tới mức nào theo thang DELF/TCF (từng tiêu chí)?
2. Nói được tới mức nào (từng tiêu chí, độ trôi chảy)?
3. Điểm thi thử từng kỹ năng, và có đạt ngưỡng kỳ thi mục tiêu không?
4. Năng lực có tăng theo thời gian không (so cùng loại bài)?
5. Phát âm đúng tới đâu?
6. Còn cách mục tiêu (kỳ thi, mức, ngày thi) bao xa?

### 3.2 Bảng chỉ số

| # | Chỉ số | Công thức | Ngưỡng | Nguồn | Sẵn / mới | Số đo 06/12 | Độ tin cậy | Quyết định |
|---|---|---|---|---|---|---|---|---|
| N1 | Điểm Viết theo tiêu chí | điểm từng tiêu chí của phiếu AI hai lượt (đã gộp), quy về tỉ lệ của thang | ngưỡng đạt theo grille chính thức | `pe_ai_goi_y` (`083_goi_y_ai_pe.sql:32`), `tcf_cham` | Sẵn | 29 phiếu (7 người); 1 phiếu TCF | Trung bình: AI hai lượt, lệch thì lượt 3; có cờ `chua_chac` | Tiêu chí thấp nhất quyết định bài Viết kế tiếp (ví dụ « cohérence » thì bài liên kết câu) |
| N2 | Điểm Nói theo tiêu chí + mức trôi chảy | như N1 cho phần Nói; trôi chảy theo `doTroiChay` (chỉ mức, không số với học sinh) | grille PO chính thức | `po_cham` (`135_cham_phan_noi.sql:17`), `nhan-xet-noi` (`ket_qua.troi_chay`) | Sẵn | 13 lượt chấm Nói thi thử | Trung bình: whisper chép sai làm lệch | Như N1; trôi chảy « chậm » thì đưa luyện nói theo mẫu |
| N3 | Điểm thi thử theo kỹ năng | điểm /25 (DELF) hoặc /699, /20 (TCF) từng phần, lấy lượt gần nhất | ngưỡng đạt từng phần (DELF ≥ 5/25, tổng ≥ 50/100) | `attempts` mode exam, `answers.score` | Sẵn | 594 lượt thi thử, 276 chưa nộp | Trung bình | Phần dưới ngưỡng là ưu tiên của lộ trình |
| N4 | Xu hướng năng lực | hệ số góc điểm cùng loại bài theo thời gian, ≥ 3 lần đo cách nhau ≥ 14 ngày | tăng / phẳng / giảm | N1 đến N3 | Sẵn (nhưng cần bài kiểm tra định kỳ cùng khung, D2, để so được) | Chưa đo được: ít người có ≥ 3 lần thi cùng kỹ năng | Thấp: đề khác nhau có độ khó khác nhau | Phẳng sau 2 kỳ đo thì đổi cách học (thêm viết lại, thêm ôn) |
| N5 | Phát âm | tỉ lệ từ đúng ở Nghe & Nói phát âm (`soCau`) | | `cau_luyen_ket_qua` (`131_nghe_noi.sql:32`) | Sẵn | 488 kết quả | Trung bình: so theo âm, bỏ đuôi câm | Đưa câu luyện chứa âm hay sai |
| N6 | Khoảng cách tới mục tiêu | (mức mục tiêu − mức ước lượng hiện tại) theo kỹ năng, kèm số tuần tới ngày thi | | `profiles.goal`, `profiles.level` (`049…sql:68`), N3 | Thiếu: chưa có cột ngày thi | 40/73 hồ sơ khai mục tiêu | Thấp: mục tiêu tự khai | Phân bổ thời gian giữa kỹ năng; gần ngày thi thì tăng đề thi thử |

### 3.3 Dữ liệu mới cần (Năng lực)

1. **Bài kiểm tra định kỳ cùng khung** (D2): không có nó thì N4 không so được vì đề thi thử khác nhau về độ khó.
2. **Ngày thi dự kiến và kỳ thi mục tiêu** (một cột trên `profiles`, học sinh tự khai, tuỳ chọn).

### 3.4 Độ tin cậy chung (Năng lực)

- Điểm AI là ước lượng; nhãn trên màn hình đã nói rõ. Khiếu nại (`pe_khieu_nai`, `po_khieu_nai`) là nguồn hiệu chỉnh; `npm run check:chamai` đo độ lệch.
- Tối thiểu: **2 bài Viết/Nói cùng loại** mới nói được về tiêu chí yếu ổn định; **3 lần đo cách ≥ 14 ngày** mới nói về xu hướng.

---

## 4. Quan hệ giữa ba câu hỏi

**Hành vi giải thích Trình độ.** Mức thành thạo thấp có thể do chưa học (ít lượt), học vội (H4 cao), không ôn (H2 thấp, T2 quá hạn) hay hiểu sai thật (đã học nhiều, làm chậm, vẫn sai). Bốn trường hợp cần bốn cách xử lý khác nhau: đưa bài lý thuyết, nhắc chậm lại, đưa vào ôn, hay đổi cách giải thích. Không có dữ liệu hành vi thì mọi điểm yếu đều trông giống nhau.

**Trình độ khác Năng lực.** Trình độ đo bằng câu nhận biết (QCM, điền từ); năng lực đo bằng sản xuất (viết, nói). Có thể làm đúng QCM passé composé mà bài viết vẫn sai trợ động từ.

**Cách phát hiện độ vênh** (đề xuất):

1. Ánh xạ loại lỗi trong phiếu AI (`ket_qua.loi[].loai`) sang điểm kiến thức (đã có một phần qua `baiChoLoi` trong `hoSoLoi.js`).
2. Với mỗi điểm kiến thức, so: mức thành thạo T1 (nhận biết) và số lỗi cùng loại mỗi bài viết/nói N1, N2 (sản xuất), 30 ngày.
3. **Vênh** = T1 > 0,8 mà lỗi cùng loại vẫn ≥ 1 mỗi bài trong ≥ 2 bài gần nhất. Khi vênh: đưa bài tập sản xuất có kiểm soát (viết lại câu, điền trong ngữ cảnh dài), không đưa thêm QCM.
4. Chiều ngược lại (lỗi viết ít nhưng T1 thấp) thường do thiếu mẫu ở T1 hoặc học sinh tránh dùng cấu trúc đó khi viết; đánh dấu « cần đo thêm » chứ không kết luận.

---

## 5. Tối thiểu khả thi: 8 chỉ số làm trước

| Thứ tự | Chỉ số | Vì sao |
|---|---|---|
| 1 | **H4 Trả lời vội** (bật `msSpent`) | Rẻ nhất: cột, máy chủ, tham số đều có, chỉ thiếu đo ở trình duyệt. Là bộ lọc chất lượng cho mọi chỉ số Trình độ |
| 2 | **T2 Sắp quên** | Nền của « Ôn hôm nay », bước có tác dụng rõ nhất; SM-2 có sẵn |
| 3 | **T1 Mức thành thạo** | Lõi của lộ trình; phụ thuộc gắn nhãn (E2) nên phải khởi động sớm |
| 4 | **H1 Số ngày học / tuần** | Có sẵn, quyết định liều lượng ôn và nhắc học |
| 5 | **N3 Điểm thi thử theo kỹ năng** | Có sẵn; chỉ ra phần dưới ngưỡng |
| 6 | **N1 / N2 Tiêu chí Viết, Nói** | Có sẵn; nối được với T1 để phát hiện vênh |
| 7 | **T6 Độ vừa sức** | Có sẵn; điều chỉnh độ khó bài đề xuất |
| 8 | **H3 Bỏ dở** (thêm `mo_bai` cho luyện tập) | Một sự kiện; chỉ ra bài, câu làm học sinh bỏ |

Để sau: H5, H6, H7, H8, H9, T3 (cần thời gian, gợi ý), T7, N4 (cần bài kiểm tra định kỳ), N5, N6.

---

## 6. Quyền riêng tư

Có học sinh vị thành niên. Nguyên tắc: chỉ thu cái dẫn tới một quyết định học tập ở mục 1 đến 3; không ghi nội dung bài viết vào nhật ký sự kiện; không vị trí, không thiết bị chi tiết, không dữ liệu quảng cáo; không bán, không chia sẻ.

| Dữ liệu mới | Cần thiết? | Giữ bao lâu (đề xuất) |
|---|---|---|
| Thời gian từng câu (`ms_spent`) | Có (H4, T3) | cùng câu trả lời (xoá khi xoá tài khoản) |
| Sự kiện mở bài, nghe audio, xem gợi ý, xem lời giải | Có (H3, H6, T3) | chi tiết 180 ngày, sau đó chỉ giữ số tổng theo tuần |
| Đổi đáp án | Không bắt buộc | không thu ở giai đoạn đầu |
| Mức thành thạo theo điểm kiến thức | Có | tới khi xoá tài khoản (tính lại được từ câu trả lời) |
| Ngày thi dự kiến, kỳ thi mục tiêu | Có (N6), tự khai, tuỳ chọn | tới khi học sinh xoá hoặc xoá tài khoản |
| Thời gian tab hiển thị | Có nếu đo phút thật (H5) | như sự kiện |

Câu đề xuất thêm vào `/bao-mat` (viết sẵn):

> **Dữ liệu về cách bạn học.** Khi bạn làm bài, FRACILE ghi lại thời gian trả lời từng câu, lúc bạn mở và nộp bài, số lần bạn nghe lại đoạn âm thanh, và lúc bạn xem gợi ý hoặc lời giải. Chúng tôi dùng các dữ liệu này để ước lượng phần kiến thức bạn đã vững hay còn yếu, chọn câu cho phần ôn tập hằng ngày và gợi ý lộ trình học. Chúng tôi không ghi nội dung bạn gõ vào nhật ký này, không thu vị trí, không dùng cho quảng cáo và không chia sẻ cho bên thứ ba. Dữ liệu chi tiết được giữ tối đa 180 ngày, sau đó chỉ còn số tổng theo tuần. Khi bạn xoá tài khoản, toàn bộ dữ liệu này bị xoá theo.

> **Ngày thi và mục tiêu (không bắt buộc).** Nếu bạn khai ngày thi dự kiến và kỳ thi mục tiêu, FRACILE dùng chúng để chia thời gian ôn giữa các kỹ năng. Bạn có thể sửa hoặc xoá bất cứ lúc nào trong trang Tài khoản.

Lưu ý: `xoa-tai-khoan` xoá theo CASCADE; bảng mới phải trỏ `auth.users` với `on delete cascade` (CLAUDE.md, mục « Tự xoá tài khoản »).

---

## 7. Câu hỏi cho chủ dự án

1. **Bật đo thời gian từng câu (`msSpent`) ngay, trước mọi việc khác?** Khuyên: có. Không cần migration, chỉ sửa trình duyệt, và mọi chỉ số Trình độ về sau sạch hơn.
2. **Gắn nhãn kiến thức cho 4 127 câu: tự động bằng script rồi giáo viên duyệt, hay chỉ gắn cho câu thuộc cây Luyện tập trước?** Khuyên: cây Luyện tập trước (đã có `meta.kyNang` cho 476 bài), rồi mở rộng.
3. **Học sinh có được thấy mức thành thạo không?** Khuyên: giai đoạn đầu chỉ giáo viên thấy, để kiểm số có hợp lý; học sinh chỉ thấy kết quả của nó (câu ôn, bài gợi ý).
4. **Thêm ô « ngày thi dự kiến » vào hồ sơ?** Khuyên: có, tuỳ chọn, hỏi ở lần đầu vào Luyện tập.
5. **Thời hạn giữ sự kiện chi tiết: 180 ngày?** Khuyên: 180 ngày (đủ cho hai kỳ kiểm tra định kỳ và một mùa thi).
6. **Chuyển tiến độ Luyện tập khỏi blob trước hay sau « Ôn hôm nay »?** Khuyên: trước, hoặc cùng lúc, vì « Ôn hôm nay » và mức « Vững » cần lịch sử từng lượt mà blob không có.

Chủ dự án trả lời 06/12: Q1 đo thời gian từng câu trước; Q2 gắn nhãn KHÔNG thuộc Phần A (để Phần E); Q3 học sinh KHÔNG thấy chỉ số; Q4 thêm ngày thi và kỳ thi, tuỳ chọn; Q5 giữ 180 ngày rồi gộp theo tuần; Q6 chuyển tiến độ khỏi blob.

---

## 8. Trạng thái triển khai (cập nhật 06/12/2026)

| Bước | Việc | Trạng thái | Migration, bộ kiểm |
|---|---|---|---|
| 1 | Câu « Dữ liệu về cách bạn học » + « Ngày thi và mục tiêu » ở `/bao-mat` | Xong | (trang) |
| 2 | Đo `ms_spent` từng câu (Luyện tập, thi thử) | Xong, chưa thấy dòng thật nào có số lúc kiểm (cần lượt nộp từ tab đã tải lại) | `check:thoigian` |
| 3 | Nhật ký sự kiện `su_kien_hoc` (mo_bai, nop_bai, bo_bai, nghe_audio, xem_loi_giai), dọn 180 ngày rồi gộp theo tuần (pg_cron) | Xong; thử quyền bằng claim giả 7/7. `xem_goi_y` chưa gắn: chưa có tính năng gợi ý | 240/241, `check:sukien`, `kiem-rls-240.sql` |
| 4 | Tiến độ Luyện tập rời blob sang `luyen_tap_luot` (trigger ghi khi nộp), app đọc RPC `tien_do_luyen_tap` | Xong; đối chiếu 25 người, 248 mục khớp tuyệt đối. 9 blob (34 mục) không khớp được người nào, còn trong kv_store: đã kiểm 06/12 (tên đúng, tên bỏ dấu, username, tiền tố email, danh sách `mcf-accounts`, lượt nộp cùng bài lệch dưới 10 phút) đều không ra; 8/9 blob có trước khi máy chủ lưu lượt (khoảng 25/08) nên không còn gì để đối chiếu. Hai ứng viên gần giống tên đều là tài khoản tạo SAU mục cuối của blob. Chủ dự án quyết định để nguyên, không ghép, không xoá. Tab « Suivi » của giáo viên chuyển sang đọc bảng cùng ngày (người được mời chưa có tài khoản vẫn đọc blob) | 242/243, `check:tiendo` |
| 5 | `profiles.ky_thi`, `profiles.ngay_thi`, RPC `dat_muc_tieu_thi`, hai ô ở trang Tài khoản | Xong; thử quyền 7/7 (246 sửa ngày không tồn tại) | 244/245/246, `kiem-rls-244.sql` |
| 6 | RPC `chi_so_hoc_sinh` (H1, H3, H4, N1, N2, N3, T6; T1, T2 chờ Phần E) + khối « Hồ sơ học tập » ở trang chi tiết học sinh của giáo viên | Xong; đo trên 73 học sinh thật qua claim giả giáo viên: học sinh gọi bị 42501, 0 ô lộ số dưới ngưỡng, 0 tỉ lệ ngoài 0..1 | 247/248/249/250, `check:chiso`, `kiem-chiso-gv.sql` |

Số ô « đủ dữ liệu » trên 73 học sinh ngày 06/12 (để biết dữ liệu dày tới đâu, không để kết luận): H1 24, H3 thi thử 1, H3 luyện tập 0, H4 0 (ms_spent mới bắt đầu ghi), N1 4, N2 0 (1 lượt chấm Nói có gợi ý AI), N3 12, T6 theo kỹ năng: Nghe 9, Đọc 6, Ngữ pháp 10, Từ vựng 5, Viết 2.

Hai lỗi chỉ lộ ra khi chạy trên dữ liệu thật (db push vẫn xanh): cột tạm `r` trùng biến bản ghi (249), và N2 đọc sai cấp của `po_cham.ai_goi_y` (250). Cả hai đã có ca canh trong `check:chiso`.

Còn mở: T1, T2 (chờ gắn nhãn, Phần E); H5 đến H9, T3, T7, N4 đến N6 (mục 5, « để sau »); bỏ nhánh lùi blob của tiến độ Luyện tập sau khi đường bảng chạy ổn một thời gian.

---

## Phụ lục: câu SQL đã chạy (chỉ đọc)

Tất cả chạy bằng `npx supabase db query --remote --read-only -f <tệp>` ngày 06/12/2026.

**q1 (số tổng):**

```sql
select
 (select count(*) from profiles where role='eleve') hs,
 (select count(*) from attempts) att,
 (select count(*) from attempts where mode='practice') att_pr,
 (select count(*) from attempts where mode='exam') att_ex,
 (select count(*) from attempts where finished_at is null) att_dang_do,
 (select count(*) from attempts where giay_lam is not null) att_giay,
 (select count(*) from attempts where audio_plays <> '{}'::jsonb) att_audio,
 (select count(*) from attempts where blur_count>0) att_blur,
 (select count(*) from answers) ans,
 (select count(*) from answers where ms_spent is not null) ans_ms,
 (select count(*) from answers where correct is null) ans_null,
 (select count(distinct user_id) from attempts) nguoi_co_att,
 (select count(*) from daily_activity) da,
 (select count(*) from daily_activity where minutes>0) da_min,
 (select count(*) from bai_hoc_ket_qua) bhkq,
 (select count(*) from ngu_phap_cau_sai) npcs,
 (select count(*) from cards) cards,(select count(*) from reviews) rv,
 (select count(*) from pe_ai_goi_y) pe,(select count(*) from po_cham) po,(select count(*) from tcf_cham) tcf,
 (select count(*) from so_tu) sotu,(select count(*) from leon_hoi) leon,
 (select count(*) from cau_luyen_ket_qua) clkq,
 (select min(started_at)::date from attempts) tu_ngay;
```

**q2 (nhãn, phân bố, hành vi):** đếm câu có `point_gram`/`competence`, bài có `meta ? 'kyNang'`, câu trả lời rơi vào câu có nhãn, lượt chưa nộp và lượt có `giay_lam` theo `mode`, trung vị và lớn nhất số lượt nộp mỗi người, số người ≥ 20 lượt, người học 30 ngày, phân bố giờ (`finished_at at time zone 'Asia/Ho_Chi_Minh'`), trung vị `giay_lam`, lượt chạm 10 800 giây, cặp (người, bài) làm lại và làm lại cách > 7 ngày, số người có `ngu_phap_cau_sai`, số người có phiếu `pe_ai_goi_y`, hồ sơ đã khai `goal`/`level`. Mọi biểu thức là `count`, `percentile_cont`, `max`, `json_object_agg` trên số đếm; không cột định danh nào được trả về.

**q3, q4 (blob tiến độ):** `left(key,12)` của `kv_store` gom nhóm (chỉ tiền tố khoá); `count(*)` và độ dài trung bình của `kv_store` với `key like 'p:mcf-ph-%'`.
