# Hướng dẫn soạn và sửa nội dung giáo trình FRACILE

Dành cho người và trợ lý AI sửa giáo trình. Đọc kèm `AGENTS.md` (quy tắc chung) và
`docs/thiet-ke-giao-trinh-A1.md` (thiết kế sư phạm).

## 1. Nội dung nằm ở đâu

| File | Chứa gì |
|---|---|
| `src/content/giaoTrinh/a1/index.js` | Khung: danh sách bài, nhóm, thứ tự, id bài tập |
| `src/content/giaoTrinh/a1/docP0.js`, `docCd1.js` đến `docCd5.js`, `docKt1.js` | Phần đọc của từng bài, theo mã bài |
| `src/content/giaoTrinh/a1/boSungCd*.js` | Hội thoại mẫu và « Mẹo của Léon » nối vào cuối bài (hiện ở cột « Góc ngữ cảnh » khi màn rộng) |
| `src/content/giaoTrinh/a1/baiTapA1.js` | Tham chiếu bài tập; câu hỏi và đáp án nằm ở database, KHÔNG ở đây |
| `public/images/gt-a1/` | Ảnh minh hoạ (`.webp`) |

Các file `doc*.js` được sinh từ file Word một lần, rồi **sửa tay tại chỗ**. Không chạy lại máy sinh
(`scripts/giao-trinh/chuyen-doc.cjs`): nó xoá mọi chỉnh sửa đã duyệt.

## 2. Khung một bài (index.js)

```js
{ ma, nhom, ten, tenVi?, loai?, khoi: [...], baiTap: [id] | { TP: [id], JR: [id] }, doiTuong, nguongDat? }
```

- `ma` là khoá lưu tiến độ của học sinh: **không bao giờ đổi `ma`** sau khi phát hành.
- `nhom`: `"khoiDong"` | `"hoc"` | `"luyenDe"` | `"tongKet"`.
- `loai`: `"kiemTra"` | `"xepLop"` là cổng (VIP cũng không vượt được); bỏ trống là bài thường.
- `doiTuong`: `null` (chung), `"TP"` (tout public) hoặc `"JR"` (Junior).
- Mã bài có `-tv-` là bài từ vựng: bảng 2 đến 4 cột tự dựng thành thẻ từ.

## 3. Các loại khối

Mỗi bài là mảng `khoi`, mỗi phần tử có `loai`:

| `loai` | Dạng dữ liệu | Hiển thị |
|---|---|---|
| `doan` | `{ html }` | Đoạn văn. Nếu chỉ gồm một `<ul>` từ 2 mục thì tự thành khung « Ghi nhớ nhanh » |
| `bang` | `{ tieuDe?, cot: [..], hang: [[..], ..] }` | Bảng tương tác: nghe, che nghĩa, chia nhóm, bài nhỏ |
| `mauCau` | `{ tieuDe?, hang: [[chức năng, vous, tu], ..] }` | Bảng mẫu câu lịch sự / thân mật |
| `hinh` | `{ src, alt, chuThich? }` | Ảnh minh hoạ, căn giữa khung, giữ tỉ lệ |
| `hoiThoai` | `{ tieuDe, luot: [{ ai, fr, vi? }] }` | Hội thoại có nút nghe từng lượt |
| `luuY` | `{ tieuDe, ds: [html, ..] }` | Khung lưu ý (« Người Việt hay sai », « Chính tả », « Mẹo của Léon ») |
| `loi` | `{ ds: [[sai, đúng, giải thích], ..] }` | Bảng lỗi thường gặp |
| `audio` | (xem bài có sẵn) | Bài nghe |
| `tomTat` | `{ muc: [{ ten, y: [[fr, vi], ..] }] }` | Tóm tắt cuối chủ đề |
| `tuDanhGia` | `{ muc: [{ ma, fr, vi }] }` | Tự đánh giá; `ma` mục không đổi sau khi phát hành |

Thêm loại khối mới là việc của mã nguồn (`src/screens/giaoTrinh/KhoiGiaoTrinh.jsx`, hàm `KhoiGT`),
không thêm tuỳ ý trong file nội dung: loại lạ sẽ hiện như đoạn văn thường.

## 4. Bảng từ vựng: viết sao cho máy hiểu

Bảng là nguồn của thẻ từ, chia nhóm và bài nhỏ (`src/shared/baiNho/phanTichBang.js`). Để chạy đúng:

- Có MỘT cột tiếng Pháp rõ ràng và một cột nghĩa tiếng Việt (tên cột kiểu « Từ », « Nghĩa »).
- Ô có nhiều dạng thì tách bằng « / » (`vietnamien / vietnamienne`) hoặc « • ». Ô gộp viết `mot : nghĩa`.
- Từ có mạo từ thì ghi kèm (`le Vietnam`, `la France`): bài « Xếp nhóm » dùng mạo từ để phân loại.
- Không đặt chữ số trước từ viết bằng chữ trong cùng một ô nếu không cần (« 0 zéro » vẫn đọc đúng,
  nhưng ô chỉ có chữ thì sạch hơn).
- Bảng thông tin (lịch, thời khoá biểu, mục tiêu bài) không có cột tiếng Pháp thì sẽ không có bài nhỏ:
  đó là cố ý.
- Bảng dài tự chia nhóm khoảng 6 dòng, tối đa 8 từ mỗi nhóm. Không tự chia bảng bằng tay.

Sau khi sửa bảng, chạy `node scripts/giao-trinh/ra-bai-nho.mjs --kiem` để xem bảng nào có bài nhỏ.

## 5. Văn phong và dấu câu

- **Không dùng « — »** ở bất kỳ đâu trong nội dung học. Dùng « : », dấu phẩy, ngoặc đơn, « • ».
- Tiếng Pháp trước « : ; ! ? » có khoảng trắng (`Bonjour !`, `Tu parles quelles langues ?`).
- Giải thích bằng tiếng Việt ngắn, rõ, cho người tự học; ví dụ bằng tiếng Pháp đúng trình độ của bài
  (A1: câu ngắn, thì hiện tại, từ quen).
- Ví dụ tiếng Pháp đặt trong `<em>`; ý cần nhấn trong `<strong>`. HTML chỉ dùng thẻ đơn giản
  (`p`, `h3`, `ul`, `li`, `em`, `strong`, `br`).
- Bối cảnh dùng được cho cả người lớn (tout public) lẫn học sinh (Junior), trừ bài riêng một đối tượng.
- Không bịa số liệu, thống kê, trích dẫn nguồn không có thật.
- Phiên âm đặt trong `[...]`; máy đọc tự bỏ phần này khi phát âm.

## 6. Ảnh minh hoạ

- Định dạng `.webp`, đặt ở `public/images/gt-a1/`, tên theo mã bài (`tv-cd1-pays.webp`).
- Luôn có `alt` mô tả nội dung bằng tiếng Pháp hoặc tiếng Việt.
- Không chèn ảnh bằng thẻ `<img>` trong `doan`: dùng khối `hinh` để ảnh được căn giữa và co giãn đúng.

## 7. Bài tập

Câu hỏi và đáp án KHÔNG nằm trong các file trên: chúng ở bảng `exercises` / `questions` của database,
đáp án chỉ máy chủ đọc được. Bài tập mới được nạp bằng script trong `scripts/nhap/` và một migration.
Trong `index.js` chỉ ghi id bài tập vào `baiTap`.

## 8. Kiểm tra trước khi đề xuất thay đổi

```bash
npm run check:giaotrinh      # khung, mã, không « — », luật tiến trình
npm run build
```

Rồi xem bài vừa sửa ở `http://localhost:5173/preview.html` → « Giáo trình DELF A1 », ở màn rộng
và màn điện thoại. Kiểm: chữ không bị cắt, bảng không tràn ngang, nút nghe đọc đúng tiếng Pháp.

## 9. Ví dụ một bài từ vựng ngắn

```js
"a1-cd1-tv-quoc-gia": [   // rút gọn từ docCd1.js
  { "loai": "hinh", "src": "/images/gt-a1/tv-cd1-pays.webp", "alt": "Les pays : dix drapeaux avec le nom du pays" },
  { "loai": "bang", "cot": ["Quốc gia", "Quốc tịch (nam / nữ)", "Ngôn ngữ"], "hang": [
    ["le Vietnam", "vietnamien / vietnamienne", "le vietnamien"],
    ["la France", "français / française", "le français"]
  ] },
  { "loai": "luuY", "tieuDe": "Chính tả", "ds": [
    "tên quốc gia viết hoa, nhưng <strong>tính từ quốc tịch và ngôn ngữ viết thường</strong>: <em>Je suis vietnamien. Je parle français.</em>"
  ] }
]
```
