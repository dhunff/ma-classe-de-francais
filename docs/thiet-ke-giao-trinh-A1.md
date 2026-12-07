# Thiết kế: Giáo trình DELF A1 trong Luyện thi

Ngày viết: 08/12/2026. Trạng thái: **đã duyệt 08/12/2026** (quyết định ở mục 12), đang làm giai đoạn 1.
Nguồn nội dung: bộ file Word ở OneDrive « Enseignement\DELF A1A2\Giao trinh on A1 » (Phần 0, Chủ đề 1 đến 3, Kiểm tra giữa chặng 1 đã soạn; Chủ đề 4 đến 9, Kiểm tra giữa chặng 2 và 3, Khối B, Khối C đang soạn).

## Mục lục

1. Mục tiêu và phạm vi
2. Hiện trạng liên quan
3. Trải nghiệm học sinh
4. Mô hình nội dung
5. Luật tiến trình
6. Dữ liệu và migration
7. Màn hình và thành phần
8. Phía giáo viên
9. Đường nhập nội dung
10. Bộ kiểm
11. Chia giai đoạn
12. Câu hỏi cho chủ dự án

---

## 1. Mục tiêu và phạm vi

- Ở **Luyện thi → Theo trình độ → DELF A1**, học sinh đi theo **giáo trình**: chặng → chủ đề → bài học, thay cho đường đi theo kỹ năng nhỏ.
- Giáo trình gồm: Phần 0 (làm quen kỳ thi, bài xếp lớp), 9 chủ đề chia 3 chặng, mỗi chặng kết thúc bằng một bài kiểm tra giữa chặng, rồi Khối B (luyện sâu từng kỹ năng) và Khối C (đề thi thử).
- Hai đối tượng: DELF A1 tout public [TP] và Junior [JR]. Cùng khung, khác bối cảnh ở một phần bài.
- A2 dùng lại đúng thiết kế này khi có nội dung.
- **Không đổi**: B1, B2, C1, TCF giữ đường đi theo kỹ năng nhỏ như hiện nay. Cây 20 kỹ năng nhỏ A1 vẫn giữ, chuyển thành chế độ phụ « Ôn theo kỹ năng », **ẩn cho tới khi đủ bài** (mục 12).
- **Miễn phí:** giáo trình A1 (và A2 sau này) miễn phí toàn bộ; VIP bắt đầu từ B1.

## 2. Hiện trạng liên quan

| Thành phần | File | Dùng lại thế nào |
|---|---|---|
| Cây Luyện tập theo trình độ | `src/content/luyenTap/kyNang.js`, `src/screens/practice/LuyenTheoCap.jsx` | Nhánh A1 vẫn còn, thành chế độ « Ôn theo kỹ năng » |
| Luật tiến trình | `src/shared/tienTrinhLuyenTap.js` | Dùng lại `tiLe`, `biF`, `NGUONG_F`, nguyên tắc « không có ngõ cụt », cách xử lý VIP |
| Gắn bài vào kỹ năng | `ex.kyNang` (đọc ở `baiCuaKyNang`) | Mỗi bài tập của giáo trình gắn `kyNang` A1 tương ứng, nên tự hiện ở chế độ ôn theo kỹ năng, không phải soạn hai lần |
| Trang lý thuyết | `src/screens/student/NguPhap.jsx` (khối `doan`, `bang`, `vidu`, `luuY`, `loi`, `luyenNoi`, `chuCai`, `dau`, `ipa`) | Tách phần dựng khối thành thành phần dùng chung, thêm vài loại khối mới (mục 4.3) |
| Kho bài tập và chấm | bảng `exercises` + `questions`, `src/shared/exerciseMap.js`, chấm ở máy chủ, đáp án chỉ qua `get_answer_keys` | Toàn bộ bài tập của giáo trình nằm ở đây, giữ được bảo mật đáp án và lịch sử làm bài (`hist`) |
| Thi thử | `src/screens/exam/ExamMode.jsx`, `examPaper.js` | Bài kiểm tra cuối chủ đề và kiểm tra giữa chặng chạy bằng màn này: tính giờ, **2 lượt nghe do máy chủ kiểm**, quy đổi điểm, luật đạt / trượt |
| Nói | `BocThamNoi.jsx`, `GhiAmBaiNoi.jsx` | Bốc thăm thẻ (Nói phần 2), ghi âm để tự nghe lại (không chấm, giữ đúng nguyên tắc hiện nay) |
| Nhập bài | `scripts/nhap/*.mjs` → nháp `[NHÁP]` → `DuyetNhap.jsx` → RPC `xuat_ban_nhap` | Mỗi chủ đề có một script nhập |
| Trình độ tự khai | migration 263 | Bài xếp lớp của Phần 0 dùng lại cách ghi trình độ khi hồ sơ còn trống |

## 3. Trải nghiệm học sinh

1. Chọn DELF A1 lần đầu: học sinh tự chọn đối tượng [TP] hoặc [JR] (đổi lại được), rồi **bắt buộc** làm bài xếp lớp trước khi vào giáo trình.
2. Màn **Giáo trình A1**: bản đồ 3 chặng, mỗi chặng 3 chủ đề và 1 bài kiểm tra; Phần 0 ở đầu, Khối B và Khối C ở cuối. Mỗi ô có trạng thái: đã xong, đang học, chưa mở. Không hiện số đếm (quy tắc chung của dự án).
3. Vào một chủ đề: danh sách bài học theo đúng thứ tự file Word.

| Nhóm | Bài học (mục trong file Word) |
|---|---|
| Khởi động | 1. Khởi động, kiểm tra đầu vào |
| Học | 2. Từ vựng (mỗi nhóm nghĩa một bài) • 3. Ngữ pháp (mỗi điểm một bài) • 4. Giao tiếp • 5. Ngữ âm • 6. Đọc hiểu |
| Luyện đề | 7. Luyện dạng đề DELF • 8. Ôn lại |
| Tổng kết | 9. Kiểm tra cuối chủ đề • 10. Tự đánh giá • 11. Phiếu tổng kết |

4. Một bài học gồm phần đọc (lý thuyết, bảng, hội thoại, audio) rồi phần bài tập. Bài tập dùng màn làm bài sẵn có; làm xong hiện lời giải từng câu (đáp án trong file Word, mục 12, trở thành lời giải).
5. Qua bài kiểm tra cuối chủ đề thì mở chủ đề sau. Qua kiểm tra giữa chặng thì mở chặng sau. Chưa qua thì màn kết quả chỉ ra mục cần ôn (lấy từ bảng phân tích lỗi của bài kiểm tra).

Mục 13 (phụ lục giáo viên) không đưa lên phía học sinh.

## 4. Mô hình nội dung

### 4.1 Chia hai nơi lưu

| Phần | Lưu ở | Lý do |
|---|---|---|
| Khung giáo trình (chặng, chủ đề, thứ tự bài) và nội dung đọc (lý thuyết, bảng, hội thoại, phiếu tổng kết) | File JS trong repo: `src/content/giaoTrinh/a1/*.js`, giống `src/content/nguPhap/` | Có phiên bản theo git, sửa nhanh, không cần quyền ghi DB, không chứa đáp án |
| Bài tập, bài kiểm tra | Bảng `exercises` + `questions`, kho practice | Đáp án chỉ nằm ở máy chủ, chấm ở máy chủ, lịch sử làm bài dùng chung với phần còn lại của app |

### 4.2 Hình dạng khung

```js
// src/content/giaoTrinh/a1/index.js
export const GIAO_TRINH_A1 = {
  cap: "A1",
  phan0: { ma: "a1-p0", ten: "Découvrir le DELF A1", bai: [/* bài học */], xepLop: "<exerciseId>" },
  chang: [
    { ma: "a1-c1", ten: "Chặng 1", chuDe: ["a1-cd1", "a1-cd2", "a1-cd3"], kiemTra: "<examId>" },
    // chặng 2, 3
  ],
  khoiB: [/* 4 phần, mỗi phần một chuỗi bài */],
  khoiC: [/* đề thi thử: examId */],
};

// src/content/giaoTrinh/a1/cd1.js
export const CD1 = {
  ma: "a1-cd1", ten: "Se présenter", tenVi: "Giới thiệu bản thân",
  bai: [
    { ma: "a1-cd1-tv-chao", nhom: "hoc", ten: "Chào hỏi và tạm biệt",
      khoi: [/* khối đọc */],
      baiTap: ["<exerciseId>", "<exerciseId>"],
      doiTuong: null },            // null: dùng chung • "TP" • "JR"
    { ma: "a1-cd1-kiemtra", nhom: "tongKet", loai: "kiemTra", exam: "<examId>", nguongDat: 0.5 },
  ],
};
```

- `ma` là khoá ổn định; tiến độ đọc lưu theo `ma`, nên **không đổi `ma` sau khi phát hành**.
- Bài tập có hai phiên bản [TP] và [JR] là hai bản ghi `exercises` riêng, `meta.doiTuong` = "TP" hoặc "JR". Khối đọc có hai phiên bản thì gắn `doiTuong` ở từng khối.

### 4.3 Loại khối đọc

Dùng lại 9 loại khối của `NguPhap.jsx`. Thêm:

| Khối mới | Nội dung | Ghi chú |
|---|---|---|
| `hoiThoai` | Danh sách lượt lời (nhân vật, câu), bản dịch ẩn sau nút « Xem bản dịch » | Hội thoại mục 4 |
| `audio` | Tệp nghe, bản chép lời chỉ hiện sau khi làm bài tập đi kèm | Theo nguyên tắc không lộ đáp án |
| `hinh` | Ảnh và chú thích | Thay cho các chỗ [HÌNH: …] |
| `mauCau` | Bảng chức năng, mẫu câu lịch sự / thân mật | Mục 4.5 |
| `tuDanhGia` | Danh sách « Je peux… » với 3 mức, học sinh tự chọn | Mục 10. Chỉ lưu cho học sinh xem lại, không thành điểm |

### 4.4 Ánh xạ loại bài tập

| Bài trong file Word | Loại câu FRACILE |
|---|---|
| Chọn đáp án, câu hỏi có hình | `qcm` |
| Đúng / sai | `vf` |
| Điền chỗ trống, chia động từ | `fill`, `conj` |
| Nối | `apparier` |
| Sắp xếp từ, sắp xếp thứ tự | `ordre` |
| Điền phiếu (Viết bài 1) | `formulaire` |
| Trả lời ngắn (Nghe, Đọc dạng đề) | `court` |
| Viết đoạn, Bậc 4 | `open` (gợi ý chấm AI như PE hiện nay, giáo viên xem) |
| Nói, đóng vai | bài có `meta.ghiAm` hoặc bốc thăm, không chấm điểm |

## 5. Luật tiến trình

Hàm thuần mới `src/shared/tienTrinhGiaoTrinh.js`, không gọi mạng, cùng kiểu với `tienTrinhLuyenTap.js`.

| Đơn vị | Xong khi | Mở khi |
|---|---|---|
| Bài học chỉ có phần đọc | Học sinh đã mở và cuộn đến cuối (ghi một lần) | Bài trước xong |
| Bài học có bài tập | Mọi bài tập đã làm, không bài nào dưới `NGUONG_F` (0,5) | Bài trước xong |
| Kiểm tra cuối chủ đề | Điểm từ `nguongDat` (mặc định 50%) | Mọi bài trong nhóm Học và Luyện đề đã xong |
| Chủ đề | Qua kiểm tra cuối chủ đề | Chủ đề trước xong |
| Chặng | Qua kiểm tra giữa chặng: tổng từ 50/100, không phần nào dưới 5/25 (dùng lại luật thi thử, `check:exam`) | Chặng trước xong |
| Khối B, Khối C | (luyện tự do) | Xong chặng 3 |

Luật bổ sung:
- **Không có ngõ cụt.** Như `tienTrinhLuyenTap.js`: bài chưa có nội dung, bài khoá phí, bài tự luận chờ chấm đều không chặn bước sau.
- **Bài xếp lớp (bắt buộc).** Chưa làm thì mọi chủ đề khoá, kể cả VIP (các bài của Phần 0 vẫn mở). Kết quả cho một điểm bắt đầu (bảng quy đổi ở Phần 0, mục 8.6); mọi chủ đề trước điểm đó coi như mở, không coi là xong.
- **Thứ tự bắt buộc với học sinh thường.** VIP được mở trước **một** bài so với bài đang tới lượt (bài đang tới lượt và bài ngay sau nó); kiểm tra cuối chủ đề và kiểm tra giữa chặng vẫn là cổng, VIP cũng phải qua.
- **Thanh tiến độ chủ đề** (chủ dự án đồng ý 08/12): chỉ là thanh, không kèm chữ số.
- **Đổi đối tượng [TP] ↔ [JR].** Tiến độ giữ nguyên theo `ma` bài học. Bài tập của phiên bản kia không tính lại.
- **Chỉ ở giao diện.** Giống luật hiện nay: máy chủ không chặn theo bước, hàng rào thật vẫn là `isPremium` và `can_open_exercise`.

## 6. Dữ liệu và migration

Một migration mới (số tiếp theo, hiện là 267):

| Bảng / thay đổi | Cột | Quyền |
|---|---|---|
| `giao_trinh_doc` (đã đọc bài học) | `user_id`, `cap`, `ma_bai`, `xong_luc` | Học sinh chỉ đọc và ghi dòng của mình; giáo viên đọc được |
| `giao_trinh_hoc_vien` | `user_id`, `cap`, `doi_tuong` ('TP' / 'JR'), `bat_dau_tu` (ma chủ đề, từ bài xếp lớp), `cap_nhat_luc` | Như trên |
| `giao_trinh_tu_danh_gia` | `user_id`, `ma_bai`, `muc` (jsonb: mỗi « Je peux… » một mức) | Như trên |
| `exercises.meta` | thêm `giaoTrinh` { cap, maBai, doiTuong } | Thêm vào `EX_META` ở `exerciseMap.js`; nếu không thêm, giáo viên lưu bài là mất trường (`check:exercises` bắt lỗi này) |

Điểm bài tập và bài kiểm tra **không thêm bảng**: đọc từ lịch sử làm bài sẵn có (`hist`) và kết quả thi thử.

Nhớ: `npx supabase db push --remote`, rồi `npm run check:db`.

## 7. Màn hình và thành phần

| Thành phần | Vai trò |
|---|---|
| `LuyenTheoCap.jsx` | Khi trình độ là A1: hiện giáo trình. Lựa chọn « Ôn theo kỹ năng » (đường đi hiện tại) chỉ hiện khi mọi kỹ năng nhỏ A1 có ít nhất `duKien` bài |
| `GiaoTrinhBanDo.jsx` (mới) | Bản đồ chặng và chủ đề |
| `GiaoTrinhChuDe.jsx` (mới) | Danh sách bài học của một chủ đề, theo bốn nhóm |
| `GiaoTrinhBai.jsx` (mới) | Đọc khối, rồi danh sách bài tập; ghi `giao_trinh_doc` khi cuộn đến cuối |
| `KhoiNoiDung.jsx` (tách từ `NguPhap.jsx`) | Dựng khối dùng chung cho Học ngữ pháp và Giáo trình; thêm các khối mới ở mục 4.3 |
| `ChonDoiTuong.jsx` (mới) | Chọn [TP] / [JR] lần đầu |
| Màn làm bài, Thi thử | Dùng nguyên; thêm nút « Quay về bài học » khi mở từ giáo trình |
| `preview.html` | Thêm dữ liệu giả cho các màn mới, kèm khoá i18n ở cả từ điển riêng của trang xem thử |

Màn mới tuân quy tắc giao diện hiện có: chữ ba thứ tiếng qua `tr()`, không số đếm phía học sinh (muốn hiện thì hỏi trước), nội dung học không dùng « — ».

## 8. Phía giáo viên

- `TheoDoiHocSinh.jsx` / `HoSoHocTap.jsx`: thêm mục « Giáo trình A1 » cho biết học sinh đang ở chủ đề nào, kết quả các bài kiểm tra, mục tự đánh giá.
- Bài Viết Bậc 4, Viết bài 2 dạng đề: vào luồng chấm bài nộp sẵn có.
- Một màn xem trước toàn bộ giáo trình (cả hai phiên bản) không bị khoá theo tiến độ, để duyệt nội dung.

## 9. Đường nhập nội dung

1. Nội dung các file Word được dựng từ mã nguồn JS (thư mục làm việc của phiên soạn giáo trình), nên **chuyển tự động được**, không phải gõ lại.
2. Mỗi chủ đề sinh hai thứ:
   - `src/content/giaoTrinh/a1/cdN.js`: khung và khối đọc;
   - `scripts/nhap/gt_a1_cdN.mjs`: tạo bài tập dạng nháp `[NHÁP]`, có `kyNang`, `meta.giaoTrinh`, đáp án, lời giải.
3. Giáo viên duyệt ở màn Duyệt nháp rồi xuất bản (luồng hiện tại, không sửa).
4. Sau khi xuất bản, ghi id bài thật vào file khung (script in sẵn danh sách id như `lo18_ids.json`).
5. Audio: thu theo danh sách mục 13.1 của từng chủ đề, tải lên kho tệp hiện dùng, ghi đường dẫn vào khối `audio` và `exercises.audioUrl`.

## 10. Bộ kiểm

`npm run check:giaotrinh` (mới):
- Mọi `ma` là duy nhất; mọi id bài tập và id bài thi trong khung có thật trong kho đã xuất bản (chế độ đọc DB như `check:tiendo`).
- Mọi bài tập có `kyNang` thuộc cây A1 của `kyNang.js`.
- Luật tiến trình: các ca mở / khoá, ngõ cụt (bài chưa có, bài khoá phí, bài tự luận), bài xếp lớp, đổi đối tượng, luật đạt kiểm tra giữa chặng.
- Khối `audio` không đưa bản chép lời ra trước khi làm bài.
- Không có « — » trong nội dung học.
- Không có số đếm trong các màn học sinh mới.

Thêm vào danh sách bộ kiểm trong `CLAUDE.md`.

## 11. Chia giai đoạn

| Giai đoạn | Việc | Xong khi |
|---|---|---|
| 1. Nền (xong 08/12, migration 267 chờ db push) | Migration, `tienTrinhGiaoTrinh.js`, tách `KhoiNoiDung.jsx`, các màn mới, `check:giaotrinh`, trang xem thử | Chạy được với dữ liệu giả trên `preview.html` |
| 2. Làm thử | Nhập Phần 0 và Chủ đề 1, duyệt, mở cho một nhóm học sinh thử | Học sinh đi trọn Chủ đề 1 trên web |
| 3. Chặng 1 | Chủ đề 2, 3 và Kiểm tra giữa chặng 1 | Mở cho mọi học sinh A1 |
| 4. Tiếp tục | Chủ đề 4 đến 9, kiểm tra giữa chặng 2 và 3, Khối B, Khối C khi soạn xong | |

## 12. Quyết định của chủ dự án (08/12/2026)

| Câu hỏi | Quyết định |
|---|---|
| Miễn phí và VIP | A1, A2 miễn phí; từ B1 mới VIP. Bài tập giáo trình A1 nhập với `isPremium = false`. Bài Luyện tập A1, A2 đang khoá VIP **chưa đổi** (việc riêng, chờ chủ dự án xác nhận) |
| Thứ tự | Học sinh thường bắt buộc đi tuần tự. VIP được đi trước một bài |
| « Ôn theo kỹ năng » | Ẩn cho tới khi đủ bài: mọi kỹ năng nhỏ A1 có ít nhất `duKien` bài |
| Bài xếp lớp | Bắt buộc trước khi vào giáo trình |
| [TP] / [JR] | Học sinh tự chọn, đổi lại được |
| Hiện tiến độ | Có: thanh tiến độ của chủ đề, không chữ số |
