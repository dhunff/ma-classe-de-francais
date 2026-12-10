# Prompt: bài nhỏ tương tác nhiều dạng sau mỗi nhóm từ

Dán nguyên phần dưới vào một phiên Claude Code mới, mở trong `E:\dev\ma-classe`.

---

## Bối cảnh

FRACILE (React/Vite/Tailwind, Supabase). Trong giáo trình, mọi bảng từ có từ 9 dòng trở lên được chia thành nhóm (« Nhóm 1, 2… », « Ôn cả bảng »). Học xong mỗi nhóm, học sinh bấm « Làm bài nhỏ ».

Hiện bài nhỏ chỉ có **một dạng duy nhất**: trắc nghiệm 4 phương án, xen kẽ « tiếng Pháp → chọn nghĩa » và « nghĩa → chọn tiếng Pháp ». Học sinh thấy đơn điệu và ít nhớ. Ngoài ra, bảng ngắn hơn 9 dòng hiện không có bài nhỏ nào.

Toàn bộ code nằm trong `src/shared/KhoiNoiDung.jsx`:
- `BangTuongTac`: chia nhóm, tìm cột tiếng Pháp chính (`cotChinh`), cột nghĩa/cột đối (`jNghia`), nhãn cột (`nhanCot`). Nó dựng danh sách từ `{ phap, am, nghia }` qua `tuCua`.
- `BaiNhoNhom`: component bài nhỏ hiện tại.
  - `dungBaiNho` sinh câu hỏi.
  - Cuối bài, `ghiBaiNho` gọi RPC `ghi_bai_nho(p_ma, p_dung, p_tong)`. RPC này cộng tối đa 3 XP, chỉ ở lần đầu mỗi nhóm (migration 277).
- Phát âm có sẵn:
  - `docVaCho(cau)`: đọc và đợi đọc xong.
  - `NutNghe`: nút loa.
  - `phat("dung" | "sai" | "bam")`: tiếng hiệu ứng.
- Chấm phát âm có sẵn: component `PhatAm` (đang dùng trong `KhoiLuyenNoi`). Nó cần đăng nhập và audio mẫu trong bảng `cau_luyen`.

Đọc `CLAUDE.md` trước khi làm.

## Việc cần làm

### 1. Một lượt bài nhỏ = chuỗi nhiều hoạt động khác dạng

Không còn một dãy trắc nghiệm liền. Mỗi lượt gồm khoảng 4 đến 6 hoạt động ngắn, mỗi hoạt động một dạng, đi từ dễ (nhận diện) đến khó (tự nhớ ra). Dạng được chọn theo dữ liệu của nhóm. Lượt sau (« Làm lại ») đổi thứ tự và đổi dạng.

### 2. Các dạng cần có

Mỗi dạng là một component nhỏ, cùng một giao diện chung, ví dụ `({ tu, tatCa, nhanCot, onXong(dungHet, tuSai) })`.

1. **Nối cặp**: hai cột thẻ (tiếng Pháp | nghĩa), bấm một thẻ bên này rồi một thẻ bên kia.
   - Đúng thì cặp mờ đi kèm dấu tích; sai thì rung nhẹ.
   - Bấm thẻ tiếng Pháp thì nghe phát âm.
2. **Nghe và chọn**: chỉ phát âm, không hiện chữ. Học sinh chọn từ đúng trong 4 thẻ (chữ hoặc nghĩa). Có nút nghe lại.
3. **Ghép chữ**: hiện nghĩa, học sinh xếp các ô chữ cái (hoặc ô âm tiết với từ dài) thành từ tiếng Pháp.
   - Có ô dấu (é, è, à, ç…).
   - Thêm 1 đến 2 ô nhiễu.
4. **Gõ lại từ**: hiện nghĩa và nghe phát âm, học sinh gõ từ tiếng Pháp.
   - Chấm mềm: bỏ qua hoa/thường và khoảng trắng thừa.
   - Thiếu dấu thì báo « gần đúng, chú ý dấu » và vẫn tính đúng.
   - Có nút « Gợi ý » mở dần từng chữ cái.
5. **Xếp vào nhóm**: chỉ dùng khi bảng có cột phân loại (ví dụ nam/nữ, le/la, quốc gia/quốc tịch). Kéo thả, hoặc bấm thẻ rồi bấm ô, vào 2 đến 3 cột.
6. **Điền vào câu**: dùng khi bảng có cột ví dụ/mẫu câu. Câu bị khuyết đúng từ đó, học sinh chọn hoặc gõ từ vào chỗ trống.
7. **Lật thẻ nhanh**: thẻ hiện tiếng Pháp, học sinh tự đánh giá « Nhớ » / « Chưa nhớ ». Từ « chưa nhớ » quay lại cuối lượt.
8. **Nói theo** (chỉ khi đã đăng nhập và trình duyệt có micro): đọc to từ, chấm bằng `PhatAm` hoặc nhận giọng nói của trình duyệt. Không bắt buộc, có nút « Bỏ qua ».

Dạng nào thiếu dữ liệu thì không xuất hiện (ví dụ không có cột ví dụ thì không có dạng 6). Từ nào học sinh sai ở một dạng sẽ được hỏi lại bằng dạng khác ở cuối lượt.

### 3. Áp dụng cho mọi bảng, không chỉ bài trong ảnh

- Bảng từ 9 dòng trở lên: bài nhỏ sau mỗi nhóm như hiện nay. « Ôn cả bảng » có thêm nút « Ôn tập tổng hợp », trộn từ của mọi nhóm.
- Bảng có từ 3 đến 8 dòng (không chia nhóm): thêm nút « Làm bài nhỏ » dưới bảng, dùng cùng cơ chế.
- Rà các bài giáo trình A1/A2 trong `src/content/giaoTrinh/` để chắc các bảng đều sinh được bài. Ghi lại bảng nào không sinh được và vì sao.

### 4. Giữ nguyên

- XP: vẫn gọi `ghiBaiNho` **một lần** khi xong cả lượt. `p_dung` = số từ đúng ngay lần đầu, `p_tong` = số từ của nhóm. Mã nhóm (`maNhom`) giữ nguyên để không cộng XP lại cho nhóm đã làm. Không sửa migration 277.
- Màn kết thúc như hiện tại: khen hoặc liệt kê từ cần ôn, chip « +N XP », nút « Làm lại » và « Nhóm tiếp » / « Ôn cả bảng ».

## Luật bắt buộc

- **Không hiện số đếm hay điểm số** cho học sinh (không « 3/6 », không « câu 2 trên 5 », không đếm từ). Tiến độ chỉ dùng thanh hoặc chấm tròn không kèm số. Muốn thêm số thì phải hỏi chủ dự án trước.
- Mọi chữ trên giao diện qua `tr("Tiếng Việt", "Français", "English")`.
- Nội dung học không dùng dấu gạch dài « — ». Dùng « : », dấu phẩy, ngoặc đơn hoặc « • ».
- Chỉ dùng token màu có sẵn (`primary`, `ok`, `ok-soft`, `danger`, `warn`, `surface`, `surface2`, `line`, `ink`, `soft`…), không mã màu cứng. Phải ổn ở chế độ tối và trên điện thoại (375 px).
- Dùng được bằng bàn phím: Enter để kiểm tra/tiếp; với dạng chọn, phím số 1 đến 4 chọn phương án. Kéo thả luôn có cách bấm thay thế.
- Ô chữ tiếng Pháp có `lang="fr"`.
- Không thêm thư viện mới nếu không cần (kéo thả viết bằng pointer events).
- Sửa file bằng Edit/Write, không qua đường ống PowerShell (dễ hỏng UTF-8).
- Tách các dạng ra file riêng, ví dụ `src/shared/baiNho/`, để `KhoiNoiDung.jsx` không phình thêm.

## Kiểm tra trước khi xong

1. `npm run check:design`, `check:css`, `check:imports`, `check:hooks`, trích i18n và `npx vite build` đều qua.
2. Mở preview, vào giáo trình A1 bài « Chào hỏi và tạm biệt » và bài « Quốc gia ». Làm hết một lượt bài nhỏ, thấy ít nhất 4 dạng khác nhau.
   - Cố tình làm sai một từ: từ đó phải được hỏi lại bằng dạng khác.
   - Màn kết thúc liệt kê đúng từ sai.
3. Thử một bảng 3 đến 8 dòng: có nút « Làm bài nhỏ ».
4. Thử trên khổ 375 px và ở chế độ tối.
5. Ghi một mục ngắn vào `CLAUDE.md` (các dạng, nơi đặt file, luật chọn dạng). Commit và push.
