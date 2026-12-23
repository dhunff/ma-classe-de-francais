# Prompt: sửa gameplay, thiết kế và chuyển động của 11 trò chơi

## 0. Bối cảnh và giới hạn

FRACILE (React 18, Vite, Tailwind **preflight TẮT**, Supabase). Trò chơi nằm ở `/etudiant/tro-choi/:ma`:

- khung chung và bảy trò nhanh: `src/screens/student/TroChoiNhanh.jsx` (`ManChoi`: `chon` → `choi` → `xong`);
- trò dài (cùng thư mục): `thamTu/ThamTu.jsx`, `doVui/DoVui.jsx`, `phienToa/PhienToa.jsx`, `paris/MotNam.jsx`;
- dữ liệu và luật: `src/shared/troChoiNhanh.js`, `troChoiDau.js`, `ngauNhien.js`.

**Giữ nguyên, không đụng:**

1. Sảnh `/etudiant/tro-choi` (bản 16/11) và phong cách khung hiện có. KHÔNG đưa kiểu thẻ màu Flashcard vào: đã thử và bị trả lại.
2. Thế giới riêng của từng trò (bưu điện, phòng thu, toà soạn, sân ga, máy điện báo, sân khấu, toà án…). Đây là điểm mạnh nhất, chỉ làm cho nó sống hơn.
3. Công thức tính điểm, số câu, thời lượng, mức khó, để kỷ lục cũ và trận Thách đấu đang chờ còn so được. Có ba chỗ cố ý làm trò dễ hơn một chút: dừng đồng hồ khi đọc lời giải (chỉ ngoài Thách đấu), giọt sai vỡ ngay ở Mưa chữ, và bấm « Khởi hành » ở Chuyến tàu.
4. RPC `ghi_tro_choi`, `tao_dau_tro_choi`, `nop_dau_tro_choi`. Không migration.
5. Thứ tự gọi `ngauNhien()` khi sinh đề. Thứ gì chỉ để trang trí (pháo giấy, vị trí hạt) KHÔNG được gọi `ngauNhien()`, nếu không hai người đấu sẽ lệch đề.
6. Âm thanh trò chơi giữ như hiện tại, không thêm tiếng mới.

## 1. Hiện trạng

Chiều cao đo từ nút « Dừng » tới đáy bàn chơi. Vùng nhìn là 784 px ở màn hình 1280 × 860 và 768 px ở điện thoại 390 × 844.

| Trò | Máy tính | Điện thoại |
|---|---|---|
| Mưa chữ | 872, **tràn** | 848, **tràn** |
| Chuyến tàu của Léon | 704 | 912, **tràn** |
| Le hay La | khoảng 712 | 776, **tràn** |
| Thám tử (hồ sơ) | 877, **tràn** | chưa đo |
| Đố vui (mở màn / chọn điểm dừng) | 1 484 / chưa đo | 1 264 / 1 082, **tràn** |
| Một năm ở Paris (lịch tuần) | 689 | 1 376, **tràn** |
| Phiên toà | 553 | 754 |

### Lỗi chung (đã thấy khi chơi thử)

- **Biểu ngữ luật chơi còn nguyên trong lúc chơi**: cùng nút « Dừng » nó chiếm 180–200 px ở máy tính, 220–260 px ở điện thoại (gần một phần ba màn hình). Vì vậy ô trả lời của Mưa chữ nằm dưới mép màn hình trong khi chữ vẫn đang rơi.
- **Điện thoại**: ô biểu tượng trong biểu ngữ bị bóp thành viên thuốc hẹp (thiếu `shrink-0`).
- **Màn kết quả giống hệt nhau và đứng im**: Léon, con số, hai nút. Không cho biết sai câu nào.

### Lỗi chung (đọc từ mã)

- « Dừng » quay về màn chọn ngay, **điểm ván đó mất hẳn** mà không hỏi lại, trong khi các bài khác đã có hộp hỏi thoát.
- Hệ quả trong Thách đấu: đang chơi lời thách mà bấm « Dừng » thì chơi lại được đúng đề đó từ đầu, bao nhiêu lần cũng được.
- Không có đếm ngược: đồng hồ chạy ngay khi dữ liệu về.
- Trong ba trò tính giờ, thời gian xem lời giải khi sai vẫn bị trừ: 0,9 giây (Le hay La), 1,6 giây (Phán nhanh), 1,9 giây (Chuyến tàu). Người chơi bị phạt vì đọc lời giải.
- Giờ, điểm, mạng mỗi trò vẽ một kiểu; đúng/sai không báo cho trình đọc màn hình (`aria-live`).
- Mã chết: `LeonBinhLuan`, `Tim`.

## 2. Khung chung (làm trước)

### 2.1 Thanh trong lúc chơi

- Khi ở bước `choi`: BỎ biểu ngữ lớn và hàng « Dừng ». Thay bằng MỘT thanh cao tối đa 52 px: nút thoát (✕), tên trò, nút tạm dừng, nút « ? » mở lại luật chơi.
- Biểu ngữ lớn chỉ còn ở bước `chon`. Ở đó luật chơi chỉ viết MỘT lần (hiện lặp trong biểu ngữ và bóng thoại Léon); bóng thoại chỉ giữ một câu chào ngắn.
- Nút « Bắt đầu » phải thấy ngay ở 1280 × 860 và 390 × 844 mà không cuộn; điện thoại thì dính đáy.
- Vào ván thì `<main>` tự cuộn về đầu thanh.

### 2.2 Đếm ngược 3 · 2 · 1

- Chỉ ở trò có đồng hồ hoặc vật rơi: Le hay La, Mưa chữ, Chuyến tàu, Phán nhanh.
- Bắt đầu SAU khi dữ liệu đã tải. Mỗi số 600 ms: phóng từ 1,6 về 1 rồi mờ đi; hết « 1 » là chạy ngay. Bấm hoặc nhấn phím để bỏ qua.
- Đồng hồ và vật rơi chưa chạy trong lúc đếm.

### 2.3 Thoát và tạm dừng

- ✕ mở hộp « Bỏ ván này? » với « Chơi tiếp » (được chọn sẵn) và « Thoát ». Dùng lại khuôn hộp hỏi thoát của `TroChoiMan.jsx` / `ManDoc.jsx` (`useGiuPhongThi` ở `screens/exam/LuotThi.jsx` cho nút lùi của trình duyệt), không dựng kiểu thứ ba.
- Hộp nói rõ « Điểm ván này sẽ không được lưu ». Giữ đúng hành vi hiện tại: thoát là không ghi gì. Chưa làm câu nào thì thoát thẳng, không hỏi.
- Ván nhận lời thách: hộp đổi thành « Nộp điểm hiện có » hoặc « Chơi tiếp ». Nộp là gọi `onXong` với kết quả tới lúc đó, để không chơi lại được cùng một đề. Tải lại trang vẫn là một kẽ hở, muốn chặn phải sửa ở máy chủ, ngoài phạm vi lần này.
- Tạm dừng: dừng đồng hồ và vật rơi, **che bàn chơi** để không đọc trước câu. Hộp thoát đang mở cũng tạm dừng.
- Trong ván Thách đấu: KHÔNG có nút tạm dừng, và mở hộp thoát không làm đồng hồ dừng.
- `Esc` mở hộp; phím chơi bị khoá khi hộp mở.

### 2.4 Một bộ chỉ số dùng chung

Tạo `src/screens/student/khungTroChoi.jsx`, xuất:

- `<ChiSo trai giua phai />`: hàng giờ / tiến độ / điểm. Vị trí luôn như nhau (giờ hoặc mạng bên trái, điểm bên phải), nhận lớp màu để hợp từng thế giới.
- `<DongHo con tong />`: vòng tròn; 10 giây cuối đổi màu và nhịp nhẹ mỗi giây.
- `<Diem so />`: khi tăng thì số chạy lên trong 300 ms và có « +10 » bay lên rồi mờ. Lấy đúng số điểm vừa cộng.
- `<Mang con tong hinh />`: mất mạng thì hình đó rung rồi xám đi, không biến mất đột ngột.
- `<BaoKetQua />`: vùng `aria-live="polite"` đọc « Đúng » hoặc « Sai, đáp án là … ».
- `<DemNguoc />`, `<HoiThoat />`, `<ManKetQua />`.

Không thêm số đếm mới cho học sinh ngoài những số đang có.

### 2.5 Đọc lời giải không mất giờ

- Trong ba trò tính giờ (Le hay La, Chuyến tàu, Phán nhanh), đồng hồ DỪNG từ lúc báo sai tới khi sang câu.
- Lời giải có nút « Tiếp » (phím Enter, Space) và tự qua khi hết thời gian như hiện nay. Rê chuột hoặc chạm vào khối lời giải thì không tự qua nữa.
- **Riêng ván Thách đấu giữ đúng nhịp cũ** (đồng hồ vẫn chạy), để công bằng với người đã chơi trước.

### 2.6 Màn kết quả

Trình tự, tổng cộng dưới 1,6 giây, bấm vào đâu cũng hiện hết ngay:

1. Léon nảy vào, dáng theo kết quả.
2. Điểm chạy từ 0 lên.
3. Phá kỷ lục: con dấu « Kỷ lục mới » đập xuống (`mcf-dong`) kèm `PhaoGiay`. Không phá thì hiện dòng « Kỷ lục của bạn: N ». Chỉ dùng kỷ lục đã đọc được từ máy chủ.
4. **« Cần ôn lại »**: các từ hoặc câu vừa sai (tiếng Pháp, nghĩa, lời giải ngắn, nút nghe), tối đa 6 dòng, còn lại sau « Xem thêm ». Sai hết hay đúng hết đều phải có câu chữ đúng; không hiện tổng số.
5. Nút « Chơi lại » (chính), « Trò khác », và với từ vựng « Thêm vào thẻ của tôi » qua `themTu` (`shared/soTu.js`), chỉ khi đã đăng nhập.

Mỗi trò truyền thêm `sai: [{ fr, nghia, giai }]` vào `onXong`. Trường này chỉ ở trình duyệt, không gửi máy chủ. Mỗi trò có một hình nền kết quả theo thế giới của nó (thùng thư đầy, vườn hoa, ga cuối…).

## 3. Từng trò nhanh

### 3.1 Le hay La (`GioiTinh`)

- **Gameplay**
  - Sai thì thẻ bay sang đúng bao, để mắt nhớ hướng. Hiện chỉ rung tại chỗ.
  - Lời giải ngắn theo đuôi từ khi chắc chắn (« -té : thường là la », « -age : thường là le »). Bảng quy tắc ghi kèm ngoại lệ (la plage, la page, l'été…). Không khớp quy tắc thì chỉ hiện mạo từ đúng, không đoán.
  - Từ sai quay lại sau khoảng 6 thẻ, một lần. KHÔNG áp dụng trong ván Thách đấu.
  - Bỏ qua phím giữ (`event.repeat`).
  - Thẻ phía sau không được lộ từ tiếp theo.
- **Thiết kế, điện thoại**: hai bao đang là hai cột 64 px ép thẻ còn khoảng 140 px, « fenêtre » đã sát mép. Đổi thành thẻ rộng hết khung ở trên, hai bao thành hai nút lớn cạnh nhau ở dưới (cao ≥ 72 px).
- **Chuyển động**: kéo tới đâu thì bao phía đó nở và sáng dần tới đó; thư rơi vào thì bao nảy; mỗi 5 câu liên tiếp thì hiện con dấu bưu điện « ×2 ».

### 3.2 Mưa chữ (`MuaChu`)

- **Lỗi phải sửa trước**
  - Ở kiểu chọn nghĩa, chọn sai thì trừ mạng nhưng giọt vẫn rơi, nên một từ có thể ăn hai mạng. Sửa: giọt vỡ ngay, hiện nghĩa đúng 800 ms.
  - Bốn đáp án đổi khi giọt thấp nhất đổi, nên có thể bấm trúng đáp án của từ khác. Sửa: khoá mục tiêu tới khi trả lời hoặc chạm đất; đổi mục tiêu thì bỏ qua cú bấm trong 250 ms đầu.
  - Giọt đè lên hàng tim ở mép trên và đè lên nhau. Sửa: chừa 48 px trên cùng, chia làn ngang (3 làn ở điện thoại, 5 ở máy tính), không rơi hai giọt liền nhau cùng làn, kẹp để không bị cắt ở mép.
- **Bố cục**: cảnh rơi co theo chiều cao còn lại (`dvh`), bốn đáp án LUÔN thấy. Phím 1–4 chọn đáp án.
- **Hiệu năng**: đang dựng lại cả bàn mỗi khung hình và dùng `top: %`. Đổi sang `transform: translate3d` ghi thẳng vào ref; React chỉ dựng lại khi thêm hoặc bớt giọt.
- **Chuyển động**: đúng thì giọt vỡ thành tia nước rồi hoa mọc đúng chỗ đó; chạm đất thì bùn bắn và một bông hoa héo.

### 3.3 Radio Léon (`NgheChon`)

- Chạm thẻ cuối là chấm luôn, lỡ tay không sửa được. Thêm nút « Ghép băng »; chạm lại thẻ đã chọn để bỏ. Kéo thả là tuỳ chọn, chạm vẫn là cách chính.
- Chấm xong: các thẻ **trượt về đúng thứ tự** (`layout`), mỗi thẻ có nút nghe riêng.
- Audio lỗi đang bị bỏ qua im lặng nên câu không thể làm đúng. Sửa: thử lại một lần, vẫn lỗi thì thay cuộn khác và nói rõ. Trong ván Thách đấu không đổi cuộn: báo lỗi, có nút tải lại.
- Trong lúc phát: sóng âm chạy trên ô đang phát, cuộn băng quay; ngừng phát thì đứng.
- Phòng xa: hai thẻ trong một cuộn không được trùng câu chữ (chưa đo kho thật có câu trùng hay không).

### 3.4 Chuyến tàu của Léon (`XepCau`)

- Chạm vào toa bất kỳ để tháo toa đó, bỏ dòng chữ nhỏ « Tháo toa cuối ». Phím Backspace tháo toa cuối.
- Đủ số toa thì hiện nút « Khởi hành », không tự chấm. Toa lạ chỉ tính sai khi bấm « Khởi hành » (hiện móc nhầm là trật bánh ngay).
- Sai: chỉ tô đỏ toa sai vị trí, rồi câu đúng hiện ra kèm lời giải `giai` (hiện có trong dữ liệu nhưng không dùng).
- **Điện thoại**: bản đồ ga `min-w-[560px]` bị cắt ở « Avignon ». Thay bằng ga vừa qua, ga hiện tại, ga kế. Các toa xuống dòng thay vì cuộn ngang ẩn.
- Đầu tàu 🚂 thay bằng hình SVG vẽ tay cùng kiểu toa: có Léon ở cửa, khói, bánh quay khi chạy.
- Đúng: tàu chạy ra khỏi khung, chấm tròn trên bản đồ trượt tới ga kế.

### 3.5 Toà soạn Léon (`SanLoi`)

- Khoanh sai chữ mất lọ mực, còn chọn sai cách sửa thì không. Giữ luật điểm, nhưng nói rõ trong luật chơi.
- Lời giải tự qua sau 1,9 giây là quá nhanh. Trò không tính giờ nên BỎ tự qua, thay bằng nút « Trang tiếp ».
- Luật ghi « trước giờ in » nhưng không có đồng hồ. Bỏ câu đó; điểm thưởng nhanh đang ẩn thì hiện khi nhận được.
- Chuyển động: vòng khoanh vẽ dần bằng nét bút (`stroke-dashoffset`), chữ sai bị gạch, chữ đúng viết vào phía trên, trang lật sang.
- Chữ chọn được bằng bàn phím, có viền khi được chọn. Khoảng chạm tối thiểu 44 px.

### 3.6 Phiên toà, bản phán nhanh (`DungSai`)

- Theo 2.5: sai thì đồng hồ dừng để đọc lời giải.
- Hồ sơ mới trượt vào từ chồng hồ sơ; hồ sơ cũ bay sang khay « Vrai » hoặc « Faux ». Con dấu ở nút bấm dập xuống tờ giấy, thay vì hai việc rời nhau.
- Biểu ngữ của màn này phải nói luật phán nhanh. Hiện đang in luật của phiên toà lớn (OBJECTION, bồi thẩm đoàn).
- « Nous allons se reposer » cỡ `text-3xl`: câu dài ở điện thoại hạ xuống `text-xl`.

### 3.7 Mật thư của P.G. (`ChepNhanh`)

- Không phát được thì KHÔNG trừ pin, báo « Không nghe được, thử lại ».
- Đang phát: sóng tín hiệu chạy, nút đổi thành « Đang nhận… »; hiện bấm « Nghe lại » không thấy gì xảy ra.
- Thêm « Nghe chậm » (0,75) cùng giá một vạch pin.
- Giải mã xong: từng ô chữ lật ra, chữ đúng hiện kèm chữ người chơi đã gõ (hiện chỉ còn chữ đúng, không biết mình gõ sai thế nào).
- Chữ phụ xanh đậm trên nền gần đen trông khó đọc: đo và đưa lên ít nhất 4,5:1.

### 3.8 Sân khấu Léon (`NoiMoKhoa`)

- Dùng lượt chấm phát âm trong ngày: báo TRƯỚC khi mở màn nếu đã hết lượt, và khi hết giữa chừng thì cho « Diễn không chấm » để ván vẫn kết thúc được.
- Thời gian nhớ thoại hiện là chữ nhỏ: đổi thành màn nhung khép dần theo thời gian, khép hẳn là hết giờ.
- Hộp ghi âm trắng nằm lạc giữa sân khấu tối: đổi nền theo sân khấu, giữ tương phản.
- Đạt: đèn chiếu sáng lên, khán giả là hàng bóng người SVG vỗ tay, thay cho emoji ở góc.

## 4. Các trò dài

### 4.1 Thám tử Léon

- Ba người liên quan đều là cùng một hình bóng xám. Vẽ chân dung SVG khác nhau (tóc, kính, mũ, áo), theo khuôn chân dung nhân chứng đã có ở `phienToa/NhanVat.jsx`. Cố định theo mã nhân vật, dùng lại ở phần buộc tội.
- Màn hồ sơ tách hai bước ngắn: « Vụ án » (kể chuyện, nhân vật) rồi « Chọn đồ mang theo ».
- Thẻ dụng cụ: tên và công dụng nổi, giá phải trả là nhãn nhỏ.
- Tìm được manh mối: mảnh giấy bay từ câu hỏi về bảng ghim. Buộc tội đúng: chân dung bị đóng dấu « Coupable ».

### 4.2 Đố vui nước Pháp

- Màn mở đầu cao 1 284 px, nút « Lên tàu! » nằm rất xa. Thu còn: lời chào, bản đồ cao tối đa 320 px, nút; ba luật chuyển vào nút « ? ».
- Điện thoại: chọn điểm dừng thì bản đồ thu còn 200 px, ba thẻ thành hàng gọn. Chạm địa danh trên bản đồ cũng chọn được.
- Giữ toàn bộ chuyển động hiện có, đây là trò làm tốt nhất.

### 4.3 Phiên toà ngữ pháp (bản lớn)

- Độ tin cậy là năm biểu tượng cán cân giống nhau: thay bằng thanh có nhãn « Uy tín », mất một nấc thì nứt.
- Bồi thẩm là bảy ô nhỏ không ai hiểu: tăng lên ít nhất 28 px, có mặt người, quay sang bạn khi được thuyết phục, có chú thích.
- Điện thoại: nút « dòng sau » rơi xuống hàng riêng dưới OBJECTION. Xếp lại: ‹ và › hai bên câu khai, OBJECTION rộng hết hàng. « Hỏi thêm », « Tang vật », « Bộ luật » đang cao 32 px, nâng lên 44 px.

### 4.4 Một năm ở Paris

- Điện thoại cao 1 376 px: năm hoạt động thành lưới hai cột gọn, bốn nút phụ thành một hàng biểu tượng có nhãn.
- Đầu lịch ở điện thoại: « Tuần 1/4 · Tháng 1/12 · Mới sang » vỡ thành bốn dòng. Cho xuống dưới tên tháng, rộng hết hàng.
- Mọi nhân vật cùng một hình người: dùng chung bộ chân dung SVG ở 4.1.
- Sức, tinh thần, tiền thay đổi: thanh trượt tới mức mới, số « -10 » bay lên. Sang tuần thì tờ lịch lật.

## 5. Quy tắc bắt buộc

- Chỉ chuyển động `transform` và `opacity`. Bấm phản hồi dưới 150 ms, chuyển câu 250–400 ms.
- `prefers-reduced-motion`: bỏ pháo giấy, bay, lật; giữ đổi màu và chữ. CSS mới phải có nhánh này, framer-motion bọc `MotionConfig reducedMotion="user"`.
- Không dùng hiệu ứng thoát của AnimatePresence cho lưới hay danh sách câu. Logic không được chờ hoạt ảnh kết thúc.
- Đúng/sai luôn kèm biểu tượng và chữ, không chỉ màu.
- Dọn mọi `setTimeout` và `requestAnimationFrame` khi rời ván.
- Emoji dùng làm hình trong bàn chơi thay bằng SVG hoặc lucide.
- Màu qua token. Màu riêng của thế giới từng trò được giữ, ghi lý do tại chỗ, đo tương phản cả sáng lẫn tối.
- Chữ đủ ba thứ tiếng bằng `tr("vi","fr","en")`, không gọi ở cấp module. Không « — » trong nội dung học. Nút có `border-0`, tiêu đề và đoạn văn có `m-0`.

## 6. Thứ tự làm

Mỗi đợt một commit, kiểm xong mới sang đợt sau.

1. **Khung chung** (mục 2), nối vào cả 11 trò.
2. **Sửa lỗi gameplay**: Mưa chữ, Chuyến tàu, Radio Léon, Le hay La.
3. **Bốn trò nhanh còn lại**: Toà soạn, Phán nhanh, Mật thư, Sân khấu.
4. **Trò dài** (mục 4), bắt đầu bằng bộ chân dung SVG dùng chung.

## 7. Nghiệm thu

- Ở 1280 × 860 và 390 × 844, bảy trò nhanh hiện đủ bàn chơi và ô trả lời mà không cuộn; không cuộn ngang.
- Hai lần chơi cùng hạt giống ra cùng một đề, và **trùng đề với bản trước khi sửa** (chụp danh sách câu trước rồi so). Riêng Mưa chữ chỉ so thứ tự từ: vị trí rơi và phương án vốn đã phụ thuộc nhịp chơi của từng người.
- Cùng một chuỗi trả lời ra cùng số điểm như bản cũ, trừ ba chỗ đã nêu ở mục 0.
- Ván Thách đấu: không có tạm dừng, đồng hồ giữ nhịp cũ, không lặp từ sai.
- Thoát giữa chừng luôn có hộp hỏi khi đã làm ít nhất một câu.
- Mỗi trò chơi bằng bàn phím được từ đầu tới cuối (trừ phần nói và nghe).
- Sáng, tối, ba thứ tiếng, giảm chuyển động: không vỡ, không lỗi mới trong console.
- Bộ kiểm mới `npm run check:trochoi`: đề theo hạt giống không đổi so với bản ghim, điểm không đổi, file trò chơi không gọi `Math.random()` khi sinh đề, mọi trò đi qua hộp hỏi thoát. Phải thử phá và thấy nó báo đỏ.
- Chạy đủ bộ kiểm có sẵn, cập nhật dòng Trò chơi trong `CLAUDE.md`.
- Nói rõ phần không kiểm được nếu không có tài khoản thật: lưu điểm, Thách đấu, micro, audio trong kho.
