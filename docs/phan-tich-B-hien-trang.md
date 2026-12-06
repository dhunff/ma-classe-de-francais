# Phân tích Phần B: Hiện trạng dữ liệu

Ngày: 06/12/2026. Phân tích cho `docs/ke-hoach-tien-bo-that.md`, Phần B (B1 « Đã có », B2 « Còn yếu »). Số liệu đo bằng câu SQL CHỈ ĐỌC trên project production `cdszvnuaibnnkrvynyck`, ngày 06/12/2026, sau khi Phần A đã chạy. Ba file SQL nằm trong `scripts/` (xem Phụ lục), chạy lại được.

Lưu ý chung: mọi người dùng đang ở giai đoạn dùng thử miễn phí, số người ít. Các con số chỉ cho biết **dữ liệu có được ghi hay không và dày tới đâu**, không dùng để kết luận hiệu quả hay thị trường. Lượt làm bài trên máy chủ chỉ có từ 27/08/2026; trước ngày đó không có gì để đo.

## Mục lục

1. Kiểm kê nguồn dữ liệu
2. Độ tin cậy từng nguồn
3. Độ phủ nhãn kỹ năng
4. Sáu điểm yếu của B2, đo lại
5. Chỗ B1, B2 cũ viết sai hoặc thiếu
6. Câu hỏi cho chủ dự án
Phụ lục: câu SQL đã chạy

---

## 1. Kiểm kê nguồn dữ liệu

« Ai sửa được » xếp theo bốn loại: **máy chủ** (chỉ hàm máy chủ hay trigger ghi, học sinh không có quyền ghi bảng), **RPC có kiểm** (học sinh gọi hàm, hàm kiểm một phần dữ liệu), **học sinh sửa được** (học sinh ghi thẳng hoặc tự chọn giá trị), **AI chấm**. Quyền đọc từ `pg_policies` và `has_column_privilege` thật trên database, không đọc từ migration.

| Nguồn | Nơi ghi | Nơi đọc | Ai sửa được | Phạm vi | Số dòng | Số người | Từ ngày | 30 ngày (dòng / người) |
|---|---|---|---|---|---|---|---|---|
| `attempts` (đã nộp) | `supabase/functions/grade/index.ts:373` | `src/screens/teacher/TongQuanHoatDong.jsx:17` | máy chủ | mọi người | 647 (thi thử 318, luyện tập 329) | 29 | 27/08 | 224 / 10 |
| `attempts` (chưa nộp) | `supabase/functions/grade/index.ts:330` | `chi_so_hoc_sinh` (H3) | máy chủ | chỉ thi thử | 276 | 13 | 27/09 | 93 / 7 |
| `attempts.giay_lam` | `src/shared/gradeRemote.js:37` (trình duyệt đo), ghi ở `supabase/functions/grade/index.ts:315` | `src/screens/teacher/TongQuanHoatDong.jsx:55` | máy chủ ghi, số do trình duyệt đo (kẹp 3 giờ) | mọi người | trống 52 % lượt đã nộp | | | trống 36 % |
| `attempts.audio_plays` | `supabase/functions/grade/index.ts:320` | `src/screens/exam/ExamMode.jsx:464` | máy chủ | chỉ thi thử | 82 / 594 lượt thi thử có đếm | | | |
| `answers` | `supabase/functions/grade/index.ts:401` | `src/shared/examResults.js:66` | máy chủ | mọi người | 4 032 | 28 | 27/08 | 1 434 / 10 |
| `answers.ms_spent` | `src/shared/gradeRemote.js:35` (trình duyệt đo), ghi ở `supabase/functions/grade/index.ts:387` | `chi_so_hoc_sinh` (H4) | máy chủ ghi, số do trình duyệt đo | mọi người | 15 / 4 032 | | 06/12 | |
| `daily_activity` | `src/shared/hoatDong.js:35` (RPC `ghi_hoat_dong`), gọi từ `src/shared/gradeRemote.js:69` | `src/screens/teacher/TheoDoiHocSinh.jsx:11`, `chi_so_hoc_sinh` (H1) | RPC có kiểm (chỉ kiểm ngày ±1) | mọi người | 135 | 28 | 03/09 | 46 / 10 |
| `ngay_hoc` (chuỗi ngày) | trigger `_trg_ngay_hoc`, `supabase/migrations/153_chuoi_moi_hoat_dong.sql:54` | `_chuoi_tinh()` | máy chủ (trigger) | mọi người | 183 | 34 | 30/09 | |
| `pe_ai_goi_y` | `supabase/functions/cham-pe/index.ts:278` | `src/screens/student/NhanXetAI.jsx:11`, `chi_so_hoc_sinh` (N1) | AI chấm | mọi người | 29 | 7 | 27/09 | 11 / 3 |
| `answers.score` (Viết, Nói thi thử) | `supabase/functions/cham-pe/index.ts:128` | `chi_so_hoc_sinh` (N3) | AI chấm | thi thử | 41 câu có điểm, 0 do giáo viên chấm | | | |
| `po_cham` | RPC `ket_thuc_po` gọi ở `src/screens/exam/ExamMode.jsx:1459`; điểm AI ở `supabase/functions/cham-po/index.ts:65`; tự chấm ở `src/screens/student/POSelfEvaluation.jsx:49` | `src/shared/examResults.js:72`, `chi_so_hoc_sinh` (N2, N3) | học sinh sửa được (tự chấm thay điểm AI), hoặc AI, hoặc giáo viên | thi thử | 13 (3 có điểm) | 6 | 14/10 | 3 / 3 |
| `po_ai_nhan_xet` (nhan-xet-noi) | `supabase/functions/nhan-xet-noi/index.ts:240` | `supabase/functions/nhan-xet-noi/index.ts:82` (đọc lại bản đã chấm) | AI chấm | mọi người | 24 | 2 | 01/11 | 3 / 2 |
| `tcf_cham` | `supabase/functions/cham-tcf/index.ts:183` | `src/screens/exam/NhanXetTCF.jsx:8`, `chi_so_hoc_sinh` (N3) | AI chấm | thi thử TCF | 1 | 1 | 14/11 | 1 / 1 |
| `ngu_phap_cau_sai` | `src/screens/student/NguPhap.jsx:301` (RPC `ghi_cau_ngu_phap`) | `src/screens/student/TienBoVip.jsx:459` | học sinh sửa được (trình duyệt tự báo đúng, sai) | ghi cho mọi người, màn xem chỉ VIP | 516 | 17 | 16/10 | 319 / 12 |
| `cards` | RPC `tao_the_tu_lo_hong`, `src/shared/theGhiNho.js:57` | `src/shared/theGhiNho.js:16` | RPC có kiểm | mọi người | 699 | 15 | 02/09 | 72 / 3 |
| `reviews` | RPC `cham_the`, `src/shared/theGhiNho.js:82` (SM-2 tính ở trình duyệt) | `src/shared/theGhiNho.js:48` | học sinh sửa được (có quyền UPDATE cột lịch ôn) | mọi người | 699 (678 chưa ôn lần nào) | 15 | 01/11 | 18 / 4 |
| `questions.point_gram`, `competence` | script nhập kho (`scripts/nhap/`) | `src/screens/student/ExamResults.jsx:23` | giáo viên | toàn kho | 4 127 câu | | | |
| `exercises.meta.kyNang` | script dựng lô (`scripts/nhap/lo45_nghe_b2_b.mjs:1`) | `src/PracticeHub.jsx:91` | giáo viên | bài Luyện tập | xem mục 3 | | | |
| `su_kien_hoc` | `src/shared/suKien.js:66` (RPC `ghi_su_kien`) | `chi_so_hoc_sinh` (H3) | RPC có kiểm | mọi người | 8 | 1 | 06/12 | 8 / 1 |
| `luyen_tap_luot` | trigger `ghi_luot_luyen_tap`, `supabase/migrations/242_luyen_tap_luot.sql:56` | `src/shared/tienDoLuyenTap.js:16` | máy chủ | Luyện tập | 251 (chép từ blob 248, từ lượt nộp 3) | 25 | 13/08 | 113 / 8 |
| `profiles.ky_thi`, `ngay_thi` | `src/shared/profileStore.js:232` (RPC `dat_muc_tieu_thi`) | `src/screens/dashboard/KeHoachThi.jsx:31` | RPC có kiểm | tuỳ chọn | 0 / 73 học sinh đã khai | | | |
| `chi_so_hoc_sinh` (RPC) | không ghi, tính khi gọi | `src/screens/teacher/HoSoHocTap.jsx:92` | chỉ giáo viên gọi được | | | | | |

Ghi chú về quyền: học sinh có chính sách RLS « ALL » trên `answers` và `attempts`, nhưng KHÔNG có quyền INSERT hay UPDATE cột nào (đã kiểm `correct`, `raw`, `ms_spent`, `score`, `giay_lam`, `finished_at`). Mọi ghi đi qua hàm `grade` bằng khoá máy chủ. Bảng `reviews` thì học sinh có quyền UPDATE các cột `due_at`, `interval_days`, `ease`, `lapses`, `reps` (migration 065).

## 2. Độ tin cậy từng nguồn

**Tin được để tính chỉ số** (máy chủ ghi, học sinh không chạm): `attempts` (trừ hai cột do trình duyệt đo), `answers.correct`, `luyen_tap_luot`, `ngay_hoc`.

**Trình duyệt đo, máy chủ ghi có kẹp**: `attempts.giay_lam` (kẹp 3 giờ), `answers.ms_spent` (kẹp 30 phút mỗi câu). Học sinh sửa mã trình duyệt thì gửi được số khác, nhưng không có lợi gì rõ ràng. Dùng được cho hành vi, không dùng cho xếp hạng.

**AI chấm (có sai số của mô hình)**: `pe_ai_goi_y`, `answers.score` của câu Viết, Nói thi thử, `po_ai_nhan_xet`, `tcf_cham`, `po_cham` khi `nguon = 'ai'`. Chưa có câu nào do giáo viên chấm lại (`graded_by` trống ở cả 41 câu).

**Học sinh sửa được, đang dùng trong chỉ số** (rủi ro, xem mục 6):

1. `po_cham.diem` khi `nguon = 'tu_cham'`: học sinh tự chọn mức cho từng tiêu chí, máy chủ chỉ kiểm mức có trên tờ grille. Chỉ số N3 (`chi_so_hoc_sinh`, migration 247 dòng 158) lấy cột này mà không phân biệt nguồn. Hiện có 3 dòng có điểm: 2 tự chấm, 1 AI.
2. `daily_activity`: RPC `ghi_hoat_dong` chỉ kiểm ngày lệch tối đa một ngày; gọi RPC mà không làm bài là có một ngày học. Migration 153 đã ghi rõ lý do này khi chuyển chuỗi ngày sang `ngay_hoc`, nhưng chỉ số H1 (migration 250 dòng 24, 30) vẫn đọc `daily_activity`. Ngoài rủi ro bị làm giả, H1 còn thiếu ngày: 108 ngày học có trong `ngay_hoc` (Flashcard, ngữ pháp, Thách đấu...) không có trong `daily_activity`.

**Học sinh sửa được, chưa dùng trong chỉ số**: `ngu_phap_cau_sai` (trình duyệt tự báo đúng, sai), `reviews` (lịch ôn tính ở trình duyệt, học sinh có quyền UPDATE). Nếu sau này « Ôn hôm nay » (Phần F bước 2) dựa vào hai bảng này thì phải chuyển phần tính sang máy chủ trước.

## 3. Độ phủ nhãn kỹ năng

Kho có 4 127 câu. Ba loại nhãn đang tồn tại song song, không trùng nhau:

| Nhãn | Gắn ở | Số giá trị khác nhau | Câu có nhãn |
|---|---|---|---|
| `questions.point_gram` | từng câu | 10 | 7 % |
| `questions.competence` | từng câu | 5 | 2 % |
| `exercises.meta.kyNang` | cả bài (mọi câu của bài cùng một mã) | 91 | 56 % |

Theo kho: Luyện tập 3 146 câu (point_gram 9 %, competence 2 %, kyNang 74 %); thi thử 980 câu (point_gram 0 %, competence 3 %, kyNang 0 %).

Theo kỹ năng:

| Kỹ năng | Số câu | point_gram | competence | kyNang |
|---|---|---|---|---|
| CE (Đọc) | 1 322 | 0 % | 3 % | 57 % |
| CO (Nghe) | 1 287 | 0 % | 4 % | 53 % |
| PE (Viết) | 518 | 0 % | 0 % | 91 % |
| PO (Nói) | 408 | 0 % | 0 % | 100 % |
| GRAM | 402 | 45 % | 0 % | 0 % |
| VOC | 108 | 28 % | 0 % | 0 % |
| TRAD | 82 | 100 % | 0 % | 0 % |

Theo cấp: A1 834 câu (point_gram 18 %, kyNang 68 %), A2 683 (5 %, 56 %), B1 794 (10 %, 54 %), B2 1 137 (2 %, 56 %), TCF 387 (0 %, 79 %), C1 171 và TCF_TP 79 (không nhãn nào).

Bài do máy dựng lô (có `meta.kyNang`, 2 317 câu) không có `point_gram` hay `competence` ở câu nào; bài nhập tay (1 810 câu) có `point_gram` 16 %, `competence` 5 %.

Nhãn phổ biến nhất: `point_gram` là `temps_present` 71, `lexique_thematique` 69, `temps_passe` 30, `cause_consequence` 30; `competence` là `detail` 67, `inference` 8, `chiffre_date` 7.

**Kết luận cho Phần F bước 3 (gắn nhãn, E2):** Nghe và Đọc là hai kỹ năng nhiều câu nhất, mà gần như không có nhãn ở mức câu. `meta.kyNang` phủ được hơn nửa kho nhưng chỉ ở mức bài, nên chưa nói được « yếu phần nghe số » trong một bài có nhiều loại câu. Kho thi thử chưa có nhãn nào.

## 4. Sáu điểm yếu của B2, đo lại

| # | Điểm yếu | Số đo 06/12 | Trạng thái | Bước Phần F lo |
|---|---|---|---|---|
| 1 | Chưa đo được trình độ thật | 47 cặp (người, bài) làm lại cách nhau ít nhất 7 ngày, chỉ của 4 người; điểm trung bình lượt đầu 21 %, lượt cuối 40 %. Ở mức câu: 247 cặp gặp lại, sai thành đúng 44, đúng thành sai 9, giữ đúng 47, giữ sai 147 | còn nguyên (dữ liệu quá ít, chỉ 4 người, không kết luận được) | bước 4 (kiểm tra định kỳ), bước 5 (mô hình thành thạo) |
| 2 | Ôn chưa thành thói quen | 950 cặp (người, câu Nghe/Đọc) làm sai, 353 cặp về sau có làm lại. Flashcard: 699 thẻ, 678 chưa ôn lần nào; 4 người ôn trong 30 ngày (18 lượt). Ngữ pháp: 16 người có 464 câu sai quá hạn ôn hơn 7 ngày | còn nguyên | bước 2 (« Ôn hôm nay ») |
| 3 | Học xong rồi bỏ | 190 cặp (người, bài luyện tập) đạt từ 70 %, của 18 người. Mở lại sau khi đạt: trong 7 ngày 6, từ 8 đến 30 ngày 3, sau 30 ngày 0, chưa bao giờ 181. Trong 181 cặp chưa mở lại, 79 cặp đã đạt từ hơn 30 ngày trước | còn nguyên | bước 2, bước 6 (lộ trình) |
| 4 | Chỉ biết kết quả, không biết quá trình | Thời gian từng câu: 15 / 4 032 câu (mới ghi từ 06/12). Số lần phát audio thi thử: 82 / 594 lượt (có từ 023, B2 cũ bỏ sót). Sự kiện: nop_bai 3, nghe_audio 3, mo_bai 2 (mới từ 06/12). Đã ghi được: mở bài, bỏ dở, nộp (chỉ Luyện tập), nghe audio, xem lời giải. CHƯA ghi: xem gợi ý (loại `xem_goi_y` có trong ràng buộc bảng nhưng không chỗ nào gọi), đổi đáp án (không có loại sự kiện) | đỡ một phần (đường ghi đã có, dữ liệu mới bắt đầu) | bước 6 (gợi ý D4 sẽ cần `xem_goi_y`) |
| 5 | Tiến độ Luyện tập nằm trong blob | `luyen_tap_luot` 251 dòng (blob 248, lượt nộp 3), 25 người; 34 blob `p:mcf-ph-*` vẫn trong kv_store làm đường lùi, trong đó có 9 blob mồ côi để nguyên theo quyết định 06/12 | đã xong (242, 243) | bỏ đường lùi blob sau một thời gian chạy ổn |
| 6 | Nhãn kỹ năng chưa đủ cho mọi câu | point_gram 7 %, competence 2 %, kyNang 56 % (mức bài); Nghe, Đọc 0 % point_gram; thi thử 0 % kyNang (mục 3) | còn nguyên | bước 3 (gắn nhãn) |

## 5. Chỗ B1, B2 cũ viết sai hoặc thiếu

1. **« Ngày có học, chuỗi ngày: `daily_activity`, `_chuoi_tinh()` »** sai. Từ migration 153 (22/10), `_chuoi_tinh()` đọc bảng `ngay_hoc` do trigger ghi, không đọc `daily_activity`. Thêm nữa, cột `daily_activity.minutes` bằng 0 ở cả 135 dòng; đây là cố ý (`src/shared/hoatDong.js:30`: chưa đo được thời gian học thì không ghi số ước lượng), nên bảng này không trả lời được « học bao lâu ».
2. **« Thời gian làm mỗi bài: `attempts.giay_lam` »** đúng nhưng thiếu: số do trình duyệt đo, trống ở 52 % lượt đã nộp (36 % trong 30 ngày gần đây).
3. **« Điểm Nói theo tiêu chí: `po_cham` »** thiếu: `po_cham.diem` có thể là điểm học sinh tự chấm (`nguon = 'tu_cham'`). Chỉ 3 trên 13 dòng có điểm.
4. **« Câu ngữ pháp làm sai, lịch ôn: `ngu_phap_cau_sai` (chỉ VIP) »** chưa đúng hẳn: RPC `ghi_cau_ngu_phap` ghi cho mọi người (không kiểm VIP), chỉ màn xem lịch ôn nằm trong trang VIP. Đúng sai do trình duyệt tự báo.
5. **« Thẻ Flashcard, lịch ôn SM-2: `cards`, `reviews` »** thiếu: 678 trên 699 thẻ chưa ôn lần nào; học sinh có quyền sửa lịch ôn.
6. **« Nhãn điểm ngữ pháp, kỹ năng của câu: `questions.point_gram`, `competence` (mới một phần) »** thiếu số và thiếu nguồn: chỉ 7 % và 2 %; bỏ sót `exercises.meta.kyNang` (91 mã, 56 % câu ở mức bài).
7. **B1 bỏ sót** `attempts.audio_plays` (số lần phát audio từng câu thi thử, có từ migration 023). Vì thế B2 điểm 4 viết « không biết số lần nghe lại » là chưa đúng với thi thử.
8. **B1 bỏ sót** `po_ai_nhan_xet` (nhận xét nói của Nghe và Nói, 24 dòng) và `answers.score` do AI chấm câu Viết, Nói thi thử.

## 6. Câu hỏi cho chủ dự án

Chủ dự án trả lời 06/12: câu 1 chọn (a), N3 chỉ lấy điểm Nói của AI hoặc giáo viên; câu 2 chọn chuyển H1 sang `ngay_hoc`. Cả hai sửa trong migration 251 (`_chi_so_tinh`), bản gốc 247 sửa theo, `check:chiso` có ca canh. Đã áp lên production 06/12 và kiểm bằng `scripts/kiem-chiso-gv.sql` (quyền giáo viên giả, hoàn tác): 0 lỗi ở mọi chỉ số; H1 đủ dữ liệu tăng từ 24 lên 36 học sinh vì `ngay_hoc` có cả ngày học Flashcard, ngữ pháp, Thách đấu; 2 điểm Nói tự chấm không còn vào N3.

1. **Điểm Nói tự chấm trong chỉ số N3.** Chỉ số « điểm thi thử theo phần » đang lấy cả điểm học sinh tự chấm phần Nói. Có nên: (a) chỉ lấy điểm AI hoặc giáo viên, (b) vẫn lấy nhưng ghi rõ « tự chấm » cạnh số, hay (c) để nguyên? Sửa là một migration nhỏ đổi `_chi_so_tinh`.
2. **Chỉ số H1 (nhịp học theo tuần) đọc bảng tự khai được.** Có chuyển H1 sang đọc `ngay_hoc` (máy chủ ghi, đủ mọi hoạt động) không? Khuyên: có, vì `ngay_hoc` vừa khó làm giả hơn vừa đủ ngày hơn (108 ngày học mà `daily_activity` không có). Sửa cũng là một migration nhỏ.
3. **Bước tiếp theo của Phần F.** Số đo cho thấy điểm yếu « ôn » và « học xong rồi bỏ » rõ nhất: 181 trên 190 bài đã đạt chưa bao giờ mở lại, 678 thẻ chưa ôn. Còn nhãn kỹ năng thì Nghe, Đọc gần như trống. Khuyên làm bước 2 (« Ôn hôm nay ») trước, vì không cần nhãn mức câu; bước 3 (gắn nhãn) làm song song hoặc sau. Nếu « Ôn hôm nay » dùng lịch ôn thì phần tính lịch phải chuyển sang máy chủ (mục 2).

---

## Phụ lục: câu SQL đã chạy (chỉ đọc)

Tất cả chạy bằng `npx supabase db query --remote --read-only -f <file>` ngày 06/12/2026, chỉ in số đếm, tỉ lệ, ngày và mã nhãn; không chọn email, tên hay nội dung bài.

- `scripts/do-hien-trang-B.sql`: mục 1 (số dòng, số người, ngày đầu, ngày cuối, 30 ngày, tỉ lệ cột trống của từng nguồn).
- `scripts/do-nhan-ky-nang.sql`: mục 3 (độ phủ nhãn theo kho, cấp, kỹ năng, nguồn bài; số nhãn khác nhau; nhãn phổ biến).
- `scripts/do-diem-yeu-B.sql`: mục 4 và phần độ tin cậy (làm lại sau 7 ngày, câu sai chưa làm lại, bài đạt có mở lại không, độ phủ dữ liệu quá trình, nguồn điểm Nói, nguồn điểm Viết).
- Quyền: `pg_policies` của các bảng ở mục 1; `has_table_privilege` và `has_column_privilege('authenticated', ...)` cho INSERT, UPDATE trên `answers.correct`, `answers.raw`, `answers.ms_spent`, `attempts.score`, `attempts.giay_lam`, `attempts.finished_at`, `reviews.due_at`.
- So `ngay_hoc` với `daily_activity`: số dòng, số người, ngày đầu của `ngay_hoc`; số ngày có ở bảng này mà không có ở bảng kia (từ 03/09).
