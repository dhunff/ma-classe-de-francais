# Khung Giáo trình DELF A2

Ngày viết: 27/12/2026. Cập nhật: 27/12/2026. Trạng thái: chủ dự án đã duyệt 27/12/2026.

## 1. Giữ nguyên từ giáo trình A1

Theo `docs/thiet-ke-giao-trinh-A1.md` (« A2 dùng lại đúng thiết kế này ») và prompt gốc của A1:

- Phần 0, 9 chủ đề chia 3 chặng, 3 bài kiểm tra giữa chặng, Khối B, Khối C.
- Khuôn một chủ đề: từ vựng, ngữ pháp, giao tiếp (có đóng vai 1-1 với AI), ngữ âm, đọc hiểu, luyện dạng đề, ôn lại, kiểm tra cuối chủ đề, tự đánh giá, phiếu tổng kết. Không có bài khởi động (bỏ từ 23/12).
- Hai bản tout public [TP] và Junior [JR], miễn phí toàn bộ, luật mở khoá, chứng nhận, bài nhỏ, bản đồ.
- Bốn bậc bài tập, mục « Người Việt hay sai », không dùng gạch dài.

## 2. Khác A1

- Kiến thức mới đi tiếp từ chỗ A1 dừng (futur proche, passé composé cơ bản, je voudrais, il y a / depuis / pendant). Chỗ trùng thì chỉ ôn nhanh rồi mở rộng.
- Bài đọc 120 đến 200 từ, hội thoại 14 đến 20 lượt lời, bài viết từ 60 từ.
- Lời dẫn đề chỉ tiếng Pháp, có nút dịch sang tiếng Việt (mặc định ẩn).
- Dạng đề và thang chấm theo mẫu A2 nouveau format (cải cách FEI 2022):
  - **Nghe (CO, khoảng 25 phút, 25 điểm, mỗi băng nghe 2 lần):** 4 bài, toàn bộ là câu hỏi trắc nghiệm (QCM có hình hoặc chữ) và ghép nối (appariement), không có câu hỏi tự luận trả lời ngắn (court).
  - **Đọc (CE, 30 phút, 25 điểm):** 4 bài thực tế đời sống, toàn bộ là QCM, ghép nối và Đúng/Sai không bắt trích dẫn, không có câu tự luận trả lời ngắn.
  - **Viết (PE, 45 phút, 25 điểm):** 2 bài độc lập, mỗi bài tối thiểu 60 từ và chấm 12,5 điểm theo grille chính thức FEI 2022 (5 tiêu chí × 2,5 điểm, bốn mức cứng `0 / 0,5 / 1,5 / 2,5`: Réalisation de la tâche, Cohérence et cohésion, Adéquation sociolinguistique, Lexique, Morphosyntaxe; từ 29 từ trở xuống được 0 điểm cả bài đó). Cập nhật `GRILLE.A2` và `cham-pe` từ bản phỏng theo cũ sang thang chính thức này như đã làm cho A1.
  - **Nói (PO, thi 6 đến 8 phút, chuẩn bị 10 phút, 25 điểm):** 3 phần chấm theo grille chính thức 4 mức (`4 + 4 + 4 + 5 + 4 + 4 = 25` trong `grillePO.js`); lưu ý 10 phút chuẩn bị chỉ dành cho Phần 2 (monologue suivi, bốc 2 chọn 1) và Phần 3 (exercice en interaction, bốc 2 chọn 1), Phần 1 (entretien dirigé) không chuẩn bị trước.
- Soạn thẳng cho website (`src/content/giaoTrinh/a2/*.js` + script nhập `exercises`), không làm file Word (như Chủ đề 6 đến 9 của A1).

## 3. Phần 0. Découvrir le DELF A2

- Khác biệt cốt lõi giữa A1 và A2 (đặc biệt là bước nhảy sang kể chuyện quá khứ và độc thoại Phần 2), cấu trúc đề nouveau format, cách chấm FEI 2022 của Viết (12,5 + 12,5) và Nói, chiến lược từng kỹ năng, quy chế ngày thi.
- **Bài kiểm tra xếp lớp 40 câu** (bắt buộc trước khi vào giáo trình): gồm 12 câu nền A1 cốt lõi, 14 câu kiến thức Chặng 1 A2 và 14 câu kiến thức Chặng 2 đến 3 A2.
  - Đạt `0 đến 18/40`: bắt đầu từ `a2-cd1` (nếu 12 câu nền A1 chỉ đúng từ `6/12` trở xuống thì hiện hộp gợi ý ôn nhanh lại Chặng 3 / Khối B của A1).
  - Đạt `19 đến 27/40`: mở tới `a2-cd4` (vào Chặng 2, các chủ đề Chặng 1 vẫn mở tự do).
  - Đạt `28 đến 34/40`: mở tới `a2-cd7` (vào Chặng 3).
  - Đạt `35 đến 40/40`: mở thẳng tới Khối B và Khối C (`"khoi"`).

## 4. Chín chủ đề

### Chặng 1. Kể về mình

| Chủ đề | Từ vựng | Ngữ pháp | Dạng đề trọng tâm | Phụ |
|---|---|---|---|---|
| 1. Portraits et rencontres (Con người và gặp gỡ) | Tính cách, cảm xúc, quan hệ; [TP] các giai đoạn cuộc đời, đồng nghiệp, làm quen; [JR] bạn thân ở trường, trại hè, thần tượng | Hiện tại của động từ bất quy tắc (-ir, -re, -oir) và phản thân; être en train de, venir de; câu hỏi ba kiểu và qui/qu'est-ce qui/que; giống và vị trí tính từ | Nói phần 1: entretien dirigé | Nghe bài 4: ghép hội thoại với tình huống |
| 2. Souvenirs (Kỷ niệm) | Tuổi thơ, trường cũ, lễ gia đình, sự kiện đáng nhớ, cảm nhận, mốc thời gian | Passé composé (avoir, être, động từ phản thân và hợp phân từ); imparfait; phối hợp passé composé và imparfait; il y a, depuis | Viết bài 1: kể một sự kiện và nêu cảm nhận | Nói phần 2: monologue suivi (kể kỷ niệm, người thân); Đọc bài 2: thư, email |
| 3. Chez moi et en ville (Nơi ở và thành phố) | Đồ đạc, khu phố, dịch vụ; [TP] tìm thuê nhà, làm việc với chủ nhà, hàng xóm; [JR] phòng riêng, chuyển nhà cùng gia đình, khu phố quanh trường | So sánh hơn, bằng, kém (meilleur, mieux); so sánh nhất; đại từ y; đại từ quan hệ où, qui | Đọc bài 1: ghép người với quảng cáo, thông tin | Nói phần 3: [TP] thuê phòng, gặp hàng xóm; [JR] xin đổi phòng, mượn đồ bạn |

### Chặng 2. Xoay xở trong đời sống

| Chủ đề | Từ vựng | Ngữ pháp | Dạng đề trọng tâm | Phụ |
|---|---|---|---|---|
| 4. Cuisine et achats (Nấu ăn và mua sắm) | Công thức, dụng cụ bếp, nhà hàng, mua hàng, đổi trả, trả tiền | Mạo từ (gồm cả khi bỏ mạo từ) và số lượng; đại từ en; phân biệt en với le, la, les; ne... plus, jamais, pas encore, rien, personne | Nói phần 3: exercice en interaction | Đọc bài 3: công thức, hướng dẫn |
| 5. Voyages (Du lịch) | Phương tiện, đặt vé, thời tiết, cảnh thiên nhiên, trục trặc khi đi; [TP] đặt khách sạn, du lịch tự túc; [JR] chuyến đi cùng gia đình, dã ngoại trường | Futur simple (đều và bất quy tắc); giới từ với nước và thành phố; quand + futur; khoảng thời gian pendant, pour, en, dans và câu hỏi thời gian | Nghe bài 1: thông báo công cộng | Viết bài 1: kể chuyến đi |
| 6. Santé et sport (Sức khoẻ và thể thao) | Cơ thể, triệu chứng, thói quen tốt, môn thể thao, tai nạn nhỏ; [TP] khám bệnh, hiệu thuốc; [JR] phòng y tế trường, câu lạc bộ thể thao | Mệnh lệnh thức (khẳng định, phủ định, gắn đại từ); il faut, devoir, conseiller de; đại từ COI lui, leur và ghép hai đại từ cơ bản; trạng từ (-ment và vị trí) | Đọc bài 3: chỉ dẫn, nội quy | Nghe bài 2: tin nhắn thoại |

### Chặng 3. Tham gia vào xã hội

| Chủ đề | Từ vựng | Ngữ pháp | Dạng đề trọng tâm | Phụ |
|---|---|---|---|---|
| 7. Études et travail (Học tập và công việc) | [TP] nghề, tìm việc, công sở, hẹn gặp; [JR] trường, môn học, hướng nghiệp, xin phép giáo viên; thư từ | Conditionnel lịch sự (je voudrais, pourriez-vous, auriez-vous); đại từ quan hệ que; câu hỏi quel, lequel và đảo ngữ trang trọng; chỉ định, sở hữu và đại từ sở hữu (le mien, la tienne) | Viết bài 2: mời, cảm ơn, xin lỗi, yêu cầu | Nói phần 2: monologue suivi ([TP] công việc; [JR] trường lớp); Đọc bài 2: email |
| 8. Culture et médias (Văn hoá và truyền thông) | Phim, sách, âm nhạc, đi chơi, mạng xã hội, đồ công nghệ | Nêu ý kiến (je trouve que, à mon avis); đại từ chỉ định celui, celle; ne... que, phủ định nguyên mẫu (ne pas); nhấn mạnh c'est... qui / que | Nghe bài 3: radio, phỏng vấn ngắn | Viết bài 2: trả lời lời mời (nhận lời hoặc từ chối có lý do) |
| 9. Planète et projets (Môi trường và dự định) | Rác, tái chế, tiết kiệm, thiên nhiên, tình nguyện, ước mơ | Nguyên nhân (parce que, comme, à cause de, grâce à); hệ quả (donc, alors, c'est pourquoi, tellement... que); mục đích (pour + nguyên mẫu); si + hiện tại, futur | Nói phần 2: monologue suivi (dự định, thói quen sống xanh) | Đọc bài 4: bài báo ngắn |

Chủ đề 4, 8, 9 cũng có một bài từ vựng riêng cho [TP] và một bài cho [JR], như A1.

Mỗi chặng kết thúc bằng một bài kiểm tra bốn kỹ năng, 100 điểm (ngưỡng đạt 50/100, không kỹ năng nào dưới 5/25; đủ 3 phần Nói A2 gồm cả monologue suivi).

## 5. Khối B và Khối C

- **Khối B:** mỗi kỹ năng 4 bài theo dạng đề cộng 1 bài đo 25 điểm có bản [TP] và [JR] (cấu trúc như `docs/dan-y-khoi-B-A1.md`). Cây kỹ năng A2 đã có sẵn khoảng 27 bài Nghe, 28 bài Đọc, 29 bài Viết, 20 bài Nói (phần lớn gắn bằng `meta.kyNang` của từng bài, không liệt kê trong `kyNang.js`): dùng lại các bài miễn phí, chỉ soạn bù chỗ thiếu và bài đo; mọi bài tập soạn mới trong 9 chủ đề và Khối B đều gắn `meta.kyNang = "A2-..."` để đồng thời lấp đầy cây « Ôn theo kỹ năng » A2.
- **Khối C:** gắn các đề thi thử DELF A2 đã có trên website.

## 6. Đối chiếu ngữ pháp

Phủ trọn 15 bài A2 của mục « Học ngữ pháp » (`src/content/nguPhap/a2.js`): hiện tại (1), quá khứ (2), tương lai và giả thiết si (5, 9), câu hỏi và lequel (1, 7), phủ định và phủ định nguyên mẫu (4, 8), mạo từ và bỏ mạo từ (4), tính từ (1), so sánh (3), chỉ định và sở hữu gồm cả celui/celle và le mien/la tienne (7, 8), thời gian il y a / depuis / pendant / pour / en / dans (2, 5), trạng từ (6), đại từ bổ ngữ COD / COI / y / en và trật tự hai đại từ (3, 4, 6), mệnh lệnh gắn đại từ (6), đại từ quan hệ qui, que, où (3, 7), nguyên nhân và hệ quả (9).

## 7. Thứ tự làm

1. **Mở rộng khung chạy đa trình độ** (A2 để cờ tắt `MO_GIAO_TRINH_A2 = false`):
   - Tham số hoá `GiaoTrinhA1.jsx` và `ChungNhanA1.jsx` theo `cap` (`"A1" | "A2"`), tách khoá `sessionStorage` theo trình độ (`mcf-gt-a1` / `mcf-gt-a2`) để không lẫn vị trí cuộn, thêm bảng hình quạt `CHU_DE_HINH` cho `a2-cd1..9`.
   - Mở rộng `batDauTuDiem(tl, cap)` trong `tienTrinhGiaoTrinh.js` và cờ bật giáo trình theo cấp trong `LuyenTheoCap.jsx`.
   - Thêm cơ chế lời dẫn tiếng Pháp kèm nút bấm « Dịch lời dẫn » (ẩn mặc định ở A2) và nâng cấp `GRILLE.A2` / `peBareme.A2` / `cham-pe` sang thang FEI 2022 (`12,5 + 12,5`).
2. Soạn Phần 0 và Chủ đề 1, xem thử trên web, duyệt làm mẫu.
3. Soạn các chủ đề còn lại lần lượt; bài tập nhập dạng nháp `[NHÁP]`, chủ dự án duyệt và xuất bản.
4. Soạn kiểm tra giữa chặng sau mỗi ba chủ đề, rồi Khối B, Khối C.
5. Mở A2 cho học sinh khi ít nhất xong Chặng 1. Trước đó học sinh vẫn thấy cây kỹ năng A2 như hiện nay.

Âm thanh theo cách của A1: lời dẫn giữ giọng cũ, lời thoại giọng Pháp PocketTTS, tốc độ gốc, nghe duyệt trước khi thay.
