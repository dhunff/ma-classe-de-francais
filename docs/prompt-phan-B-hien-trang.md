# Prompt thực hiện Phần B: Hiện trạng dữ liệu

Dán nguyên văn phần dưới vào một phiên mới, mở tại `E:\dev\ma-classe`.

---

## Bối cảnh

Dự án FRACILE (React 18, Vite, Tailwind, Supabase), repo `E:\dev\ma-classe`. Kế hoạch gốc nằm ở `docs/ke-hoach-tien-bo-that.md`. Phần A (nền đo lường) đã xong và đóng ngày 06/12/2026, xem `docs/phan-tich-A-muc-tieu.md` mục 8.

Phần A đã làm:

- `answers.ms_spent`: thời gian từng câu.
- `su_kien_hoc` (240): nhật ký sự kiện học.
- `luyen_tap_luot` (242): tiến độ Luyện tập chuyển sang bảng.
- `ky_thi` / `ngay_thi` (244, 246).
- RPC `chi_so_hoc_sinh` (247 đến 250) và khối « Hồ sơ học tập » của giáo viên.

Phần B của kế hoạch gồm hai bảng:

- B1 « Đã có »: 9 nguồn dữ liệu.
- B2 « Còn yếu »: 6 điểm yếu.

Hai bảng này viết ngày 06/12 TRƯỚC Phần A, chưa có số đo, và chưa ai kiểm từng dòng có đúng không.

**Việc của Phần B:** kiểm kê lại hiện trạng bằng mã và số đo thật, sửa lại hai bảng cho đúng, rồi chỉ ra rõ mỗi điểm yếu còn lại sẽ do bước nào của Phần F giải quyết. Phần B là phần đo và ghi tài liệu. Nó KHÔNG làm tính năng mới (Ôn hôm nay, gắn nhãn, mô hình thành thạo đều thuộc Phần D, E).

## Quy tắc bắt buộc (đọc trước khi làm)

1. Đọc `CLAUDE.md` và bộ nhớ trước tiên. Trả lời bằng tiếng Việt.
2. **Dữ liệu và database:**
   - Mọi câu SQL của bạn đều CHỈ ĐỌC: `npx supabase db query --remote --read-only -f <file>`.
   - Chỉ in SỐ ĐẾM, tỉ lệ, ngày. Không in email, tên, nội dung bài viết, bản ghi âm. Có học sinh vị thành niên.
   - Không ghi, không xoá dữ liệu. Nếu phát hiện cần sửa database thì viết migration, dừng lại, báo chủ dự án và để họ tự chạy `db push`.
   - Không bịa số. Chưa đo được thì ghi « chưa đo được » và lý do.
   - Số liệu đang là dùng thử miễn phí: chỉ dùng để biết dữ liệu có được ghi không và dày tới đâu, không kết luận hiệu quả hay thị trường.
3. **Sửa file:**
   - Sửa file bằng Edit/Write, không qua đường ống PowerShell (làm hỏng UTF-8).
   - Không ghi đè file chủ dự án đã sửa. Sửa tại chỗ.
4. **Commit:**
   - Tự commit và push file của mình. Cuối commit có dòng `Co-Authored-By`.
   - KHÔNG BAO GIỜ commit `promo-video/`, `docs/*.docx`, `ho-so-ban-quyen/`, `.env`.
5. Giữ nguyên quyết định ngày 06/12 về 9 blob tiến độ mồ côi: để nguyên, không ghép, không xoá.
6. Lệnh đưa cho chủ dự án: mỗi lệnh một khối, khối nào cũng bắt đầu bằng `cd E:\dev\ma-classe`.

## Các bước

### Bước 0. Đọc bối cảnh (không ghi gì)

Đọc các phần sau:

- `docs/ke-hoach-tien-bo-that.md`: toàn bộ, nhất là B1, B2, D, E, F.
- `docs/phan-tich-A-muc-tieu.md`: mục 0, 5, 8 và Phụ lục SQL. Dùng lại cách viết câu SQL ở Phụ lục.
- `CLAUDE.md`: mục « Dữ liệu: đang chuyển từ blob sang bảng » và « Nền đo lường Phần A ».

Ghi ra (trong đầu, chưa ghi file) danh sách nguồn cần kiểm, gồm 9 dòng B1 và 5 nguồn mới của Phần A:

| Nguồn | Migration tạo ra nó |
|---|---|
| `answers` | 023 |
| `attempts.giay_lam` | 106 |
| `daily_activity`, `_chuoi_tinh()` | 061, 138, 153 |
| `pe_ai_goi_y` | 083 |
| `po_cham` | 135 |
| function `nhan-xet-noi` | (function, không phải migration) |
| `tcf_cham` | 205 |
| `ngu_phap_cau_sai` | 149 |
| `cards`, `reviews` | 063 |
| `questions.point_gram`, `competence` | 010, 011 |
| `answers.ms_spent` | Phần A |
| `su_kien_hoc` | 240 |
| `luyen_tap_luot` | 242 |
| `ky_thi` / `ngay_thi` | 244 |
| `chi_so_hoc_sinh` | 247 |

### Bước 1. Kiểm kê bằng mã: ai ghi, ai đọc, ai sửa được

Với TỪNG nguồn, tìm trong mã và ghi lại:

1. **Nơi ghi:** file và dòng (`src/...:dòng`, `supabase/functions/<tên>/index.ts:dòng`, hoặc trigger trong migration số mấy). Ghi rõ ghi ở trình duyệt hay ở máy chủ.
2. **Nơi đọc:** những màn hình hoặc RPC nào dùng nó.
3. **Ai sửa được:** học sinh có tự ghi hay sửa được qua RLS không. Đọc policy trong migration mới nhất động tới bảng đó. Xếp vào một trong bốn loại:
   - « máy chủ ghi, học sinh không sửa được »
   - « học sinh ghi qua RPC có kiểm »
   - « học sinh ghi thẳng, sửa được »
   - « AI chấm »
4. **Phạm vi:** áp cho ai (mọi người / VIP / chỉ thi thử / chỉ luyện tập), và từ ngày nào có dữ liệu.

Không chạy SQL ở bước này. Nếu thấy một dòng của B1 sai (sai tên bảng, sai cột, sai phạm vi), ghi lại để sửa ở bước 5.

### Bước 2. Đo độ dày dữ liệu (một file SQL chỉ đọc)

Tạo `scripts/do-hien-trang-B.sql` (file của dự án, sẽ commit, chạy lại được về sau). Với mỗi nguồn, in một dòng gồm:

- `nguon`
- `so_dong`
- `so_nguoi`: số user khác nhau
- `ngay_dau`, `ngay_cuoi`
- `dong_30_ngay`, `nguoi_30_ngay`
- cột chính bị null bao nhiêu phần trăm. Ví dụ: `ms_spent` null trong `answers`; `giay_lam` null trong `attempts` đã nộp; `point_gram` null trong `questions`.

Yêu cầu:

- Chỉ in số. Không có cột nào chứa email, tên hay nội dung.
- Chạy: `npx supabase db query --remote --read-only -f scripts/do-hien-trang-B.sql`, đọc kết quả JSON bằng node.
- Nếu `--read-only` bị từ chối quyền trên một hàm nội bộ thì KHÔNG tìm cách lách. Ghi « không đo được bằng quyền chỉ đọc » và đi tiếp.

### Bước 3. Đo độ phủ nhãn kỹ năng (B2 điểm 6)

Thêm vào cùng file SQL (hoặc file `scripts/do-nhan-ky-nang.sql` riêng):

1. **Theo loại đề và cấp:** tỉ lệ câu có `point_gram` và tỉ lệ câu có `competence`.
2. **Theo kỹ năng:** tỉ lệ bài có nhãn kỹ năng.
   - `exercises` không có cột `category`. Kỹ năng lấy từ `skills[1]`: Écoute → CO, Lecture → CE, Production écrite/Écriture → PE, Production orale → PO, Grammaire → GRAM, Vocabulaire → VOC, Traduction → TRAD.
   - Kiểm thêm nhãn trong `meta.kyNang` (danh sách mã nằm ở `src/content/luyenTap/kyNang.js` và `kyNangTCF.js`).
3. **Số giá trị khác nhau** của `point_gram` và 10 giá trị phổ biến nhất (chỉ in mã nhãn và số đếm), để biết bộ nhãn đang có lộn xộn tới đâu.
4. **So sánh hai nhóm câu:** câu do máy dựng lô (`scripts/nhap/lo*.mjs`) và câu nhập tay, nhóm nào thiếu nhãn nhiều hơn.

Kết quả này là đầu vào cho bước 3 của Phần F (gắn nhãn, E2). Phần B CHƯA gắn nhãn gì.

### Bước 4. Đo lại từng điểm yếu của B2

Mỗi điểm cần một con số, hoặc lý do không đo được:

1. **Chưa đo được trình độ thật.**
   - Bao nhiêu học sinh làm lại cùng một bài, hoặc cùng một câu, sau ít nhất 7 ngày.
   - Ở lần làm lại, tỉ lệ đúng tăng hay giảm (chỉ in số tổng).
   - Đây là bằng chứng có hay không có dữ liệu để thấy tiến bộ.
2. **Ôn chưa thành thói quen.**
   - Số người có `reviews` trong 30 ngày.
   - Số người có `ngu_phap_cau_sai` đến hạn ôn mà chưa ôn.
   - Có bao nhiêu câu sai ở Nghe và Đọc chưa từng được làm lại.
3. **Học xong rồi bỏ.**
   - Trong các bài luyện tập đã đạt (`luyen_tap_luot`), tỉ lệ bài từng được mở lại.
   - Phân bố khoảng cách ngày giữa lần đạt và lần mở lại.
4. **Chỉ biết kết quả, không biết quá trình.** Sau Phần A, điểm này đã đỡ một phần.
   - Đo tỉ lệ câu có `ms_spent`.
   - Đếm các loại sự kiện trong `su_kien_hoc`, chỉ đếm theo loại.
   - Liệt kê các loại sự kiện ở bảng E1 mà mã CHƯA ghi: nghe lại audio, xem gợi ý, xem lời giải, đổi đáp án. Mỗi loại tìm trong mã xem có chỗ nào ghi chưa.
5. **Tiến độ trong blob.** Đã xong ở Phần A (242).
   - Ghi trạng thái: bảng là nguồn chính, blob còn làm đường lùi, còn 9 blob mồ côi để nguyên.
   - Đếm lại số dòng `luyen_tap_luot` từ khi chuyển.
6. **Nhãn kỹ năng chưa đủ.** Lấy số từ bước 3.

Ghi chú về ngày: lượt làm bài trên máy chủ chỉ có từ khoảng 25 đến 27/08/2026. Mọi phép đo trước ngày đó phải ghi rõ là không có dữ liệu.

### Bước 5. Viết `docs/phan-tich-B-hien-trang.md`

Viết theo khuôn của `phan-tich-A-muc-tieu.md`:

```
# Phân tích Phần B: Hiện trạng dữ liệu
Ngày, nguồn số liệu, lưu ý dùng thử miễn phí.
## Mục lục
## 1. Kiểm kê nguồn dữ liệu
   Bảng: nguồn | nơi ghi (file:dòng) | nơi đọc | ai sửa được | phạm vi | số dòng | số người | từ ngày | 30 ngày
## 2. Độ tin cậy từng nguồn
   Nguồn nào tin được để tính chỉ số, nguồn nào học sinh tự sửa được, nguồn nào do AI chấm (sai số).
## 3. Độ phủ nhãn kỹ năng
## 4. Sáu điểm yếu của B2, đo lại
   Mỗi điểm: số đo | còn nguyên / đỡ một phần / đã xong | bước nào của Phần F giải quyết
## 5. Chỗ B1, B2 cũ viết sai
## 6. Câu hỏi cho chủ dự án
## Phụ lục: câu SQL đã chạy (chỉ đọc)
```

Quy tắc viết:

- Không dùng dấu « — ». Dùng « : », dấu phẩy, ngoặc đơn.
- Con số nào cũng phải có câu SQL tương ứng ở Phụ lục.
- Không đưa tên hay email học sinh vào file.

### Bước 6. Sửa Phần B trong `docs/ke-hoach-tien-bo-that.md` (sửa tại chỗ)

- **B1:** thêm 5 nguồn mới của Phần A. Sửa các dòng sai theo mục 5. Thêm cột « ai sửa được ».
- **B2:** mỗi điểm thêm trạng thái (« còn nguyên », « đỡ một phần », « đã xong ») và trỏ tới `phan-tich-B-hien-trang.md`.
- Không viết lại các phần khác của file.

### Bước 7. Bộ kiểm `check:hientrang`

Viết `scripts/check-hientrang.mjs`, thêm `"check:hientrang"` vào `package.json`. Không gọi database. Kiểm các điểm sau:

1. Mỗi bảng hoặc cột nêu trong bảng mục 1 của `phan-tich-B-hien-trang.md` có xuất hiện trong ít nhất một migration.
2. Mỗi tham chiếu `file:dòng` trong bảng đó trỏ tới file có thật, và dòng đó không vượt quá độ dài file.
3. `scripts/do-hien-trang-B.sql` không có `insert`, `update`, `delete`, `alter`, `drop`, `truncate`, và không chọn cột `email`.
4. Không có dấu « — » trong `phan-tich-B-hien-trang.md`.

Chứng minh bộ kiểm bắt được lỗi: tạm sửa sai một chỗ, chạy để thấy nó đỏ, rồi trả lại.

Sau đó thêm dòng `check:hientrang` vào danh sách lệnh kiểm trong `CLAUDE.md`.

### Bước 8. Ghi nhận và bàn giao

1. `CLAUDE.md`: thêm một mục ngắn « Hiện trạng Phần B — <ngày> » trong « Việc còn treo ». Ghi các điểm yếu còn lại và bước nào của Phần F lo, cùng mọi bẫy mới gặp (ví dụ quyền `--read-only`).
2. Chạy `npm run check:hientrang` và `npm run build`. Cả hai phải xanh.
3. Commit và push các file:
   - `docs/phan-tich-B-hien-trang.md`
   - `docs/ke-hoach-tien-bo-that.md`
   - `scripts/do-hien-trang-B.sql` (và `do-nhan-ky-nang.sql` nếu có)
   - `scripts/check-hientrang.mjs`
   - `package.json`
   - `CLAUDE.md`
4. Báo cho chủ dự án:
   - tóm tắt 5 đến 8 dòng số liệu chính;
   - các chỗ B1/B2 cũ viết sai;
   - câu hỏi cần họ quyết, hỏi bằng AskUserQuestion. Ví dụ:
     - Bước 2 (Ôn hôm nay) hay bước 3 (gắn nhãn) làm trước, dựa trên số đo độ phủ nhãn.
     - Nguồn nào học sinh tự sửa được thì có loại khỏi chỉ số không.

Phần này không đổi giao diện, nên không cần nhắc Ctrl+F5. Nếu có đổi giao diện thì nhắc.

## Điều kiện dừng giữa chừng

Dừng lại và hỏi chủ dự án, không tự sửa, nếu gặp một trong các trường hợp sau:

- Một nguồn trong B1 hoàn toàn không được ghi, hoặc ngừng ghi từ một ngày nào đó (lỗi thật). Báo nơi hỏng và đề xuất migration hay sửa mã, nhưng chưa làm.
- Một bảng mà học sinh ghi thẳng được lại đang dùng để tính `chi_so_hoc_sinh` (rủi ro chỉ số bị làm giả).
- Đo một con số mà cần đọc nội dung bài viết, ghi âm hay thông tin cá nhân.
- Cần chạy bất kỳ file SQL nào có ghi dữ liệu, kể cả loại thử rồi rollback. Mỗi file như vậy phải được chủ dự án đồng ý riêng và chạy với `--yes`.
