# Chiến lược XP · đổi bài trả phí (06/10/2026)

## Mục tiêu

1. **Gắn bó:** cho người học một lý do quay lại MỖI NGÀY (điểm danh, chuỗi ngày, trần ngày).
2. **Doanh thu:** XP chỉ đủ để người **chăm** mở khoảng **một bài trả phí mỗi tuần**.
   Muốn nhiều hơn hoặc nhanh hơn thì trả tiền. XP là « mẫu thử » của nội dung trả phí,
   không phải đường thay thế cho thanh toán.

## Kiếm XP

| Nguồn | XP | Tính vào trần |
|---|---|---|
| Nộp một bài **lần đầu** | 10 + điểm đạt được | có |
| Qua một màn Lộ trình lần đầu | 5 | có |
| Thử thách cuối chủ đề | 15 | có |
| Điểm danh (bài nộp đầu tiên trong ngày) | 5 | có |
| Chuỗi 7 / 30 / 100 ngày liên tiếp | 30 / 100 / 300 | **không** |

**Trần:** 60 XP mỗi ngày, 300 XP mỗi tuần (giờ Việt Nam, tuần bắt đầu thứ Hai).
Phần vượt trần không được cộng và không đòi lại được sau. Lần đầu làm một bài đã
« dùng » rồi. Nhờ vậy không cày được bằng cách làm thật nhiều bài trong một buổi.

Vì sao 60/300: một buổi học thật (2–3 bài mới) cho khoảng 50–60 XP, nên người học
đều đặn chạm trần ngày mà không thấy bị « phạt ». Trần tuần 300 < 7 × 60, để học
5 ngày/tuần cũng gần đạt tối đa: không bắt học 7/7.

## Hai số XP (26/12/2026, migration 328)

- **Tổng đã kiếm** (`lifetime_xp`): chỉ tăng. Dùng cho cấp XP và bảng xếp hạng.
- **Khả dụng** (`spendable_xp`): để đổi quà. Kiếm được bao nhiêu thì cộng vào cả hai.

Cấp XP: A0 Débutant 0 · A1 Explorateur 150 · A2 Voyageur 500 · B1 Parisien 1.200 · B2 Francophone 2.500 ·
C1 Virtuose 5.000 · C2 Légende 9.000.

## Đổi quà

| Món | XP | Giới hạn |
|---|---|---|
| Đá Đóng Băng | 120 | giữ tối đa 3 viên |
| Khôi phục chuỗi vừa đứt (từ 5 ngày) | 350 | trong 24 giờ, 1 lần mỗi tháng |
| Vé thi Nói AI | 180 | 2 lần mỗi tuần, tài khoản thường |
| Vé chấm Viết AI | 150 | 2 lần mỗi tuần, tài khoản thường |
| Vé mở 1 bài trả phí hoặc 1 lượt thi cả đề | 100 | 3 lần mỗi tuần, tài khoản thường |
| Khung và danh hiệu | 400 / 800 / 1.500 / 3.000 | giữ vĩnh viễn |

XP không đổi ra tiền, gói VIP hay mã giảm giá. Từng bài không còn bán bằng tiền.

## Chỗ XP chuyển thành doanh thu

- Hộp « Đổi XP » khi THIẾU XP hiện: thanh tiến độ, « còn thiếu N XP, ít nhất K
  ngày học », cách kiếm XP, và nút mở gói VIP.
- Nhãn XP trên thanh trên có vạch « hôm nay đã kiếm bao nhiêu / 60 ». Bấm vào
  mở ví XP: hạn mức ngày, tuần (đầy thì « mai kiếm tiếp nhé »), túi đá, đổi nhanh, Tiệm Quà Léon.

## Cài đặt kỹ thuật

- Migration 329: trần 60/300 đếm mọi nguồn trừ mốc chuỗi (trước đó bỏ sót trò chơi, bài nhỏ);
  bảng xếp hạng có thêm XP tuần, cùng số với ví XP.
- Migration 117: mọi lần cộng đi qua MỘT hàm `cong_xp` (trigger nộp bài, lộ
  trình, điểm danh), nên không có đường cộng nào lách được trần. Sổ cái
  `xp_so_cai` ghi cả phần bị cắt (`bi_cat`).
- Giá ở bảng `xp_mon` và `src/shared/tiemQua.js` phải giống nhau (check:tiemqua).
- `get_xp_tong_quan()`: số dư, đã nhận hôm nay/tuần này, trần, chuỗi.

## Số liệu nên theo dõi (sau 2–4 tuần)

1. **Tỷ lệ chạm trần ngày**: nếu > 50% người hoạt động chạm trần mỗi ngày thì
   trần hơi thấp (hoặc bài quá ngắn). Nếu < 10% thì trần không có tác dụng.
2. **Số lượt đổi XP / tuần** so với **số lượt mua**. Mục tiêu: đổi XP không lấn
   át mua.
3. **Người học quay lại ngày hôm sau** sau khi chạm trần: đo tác dụng của « mai
   quay lại ».
4. Số người giữ chuỗi 7 ngày.

## Việc tiếp theo có thể làm

- Gói tháng (mở toàn bộ) bán qua SePay, đặt giá thấp hơn tổng giá lẻ để người
  học chăm chuyển sang trả theo tháng.
- « Tuần nhân đôi XP » dịp ra mắt nội dung mới: tăng trần tạm thời, có hạn.
