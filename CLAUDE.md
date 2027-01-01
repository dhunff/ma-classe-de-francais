# FRACILE — ghi chú cho phiên làm việc

LMS tự học tiếng Pháp, nhắm DELF B1/B2. React 18 + Vite + Tailwind + Supabase.
Deploy tự động lên Vercel khi push `main` → https://www.fracile.vn (fracile.vercel.app vẫn chạy song song)

---

## Chạy thử

```bash
npm run dev              # ứng dụng thật, cần đăng nhập
npm run build            # vite build + dựng sẵn HTML trang công khai (scripts/prerender.mjs)
```

Trang công khai (giới thiệu, ngữ pháp công khai, grille, FAQ, pháp lý) được
dựng sẵn thành dist/<route>/index.html lúc build (18/10). Thêm trang công khai
mới thì thêm vào DUONG_DAN + Routes trong src/prerender.jsx, và module nào chạm
window/document lúc NẠP sẽ làm build dừng.

`/preview.html` là trang xem thử **không cần đăng nhập** — dựng vỏ app thật với
dữ liệu giả. Đây là cách duy nhất xem được các màn hình sau cổng đăng nhập.
Nó có từ điển i18n RIÊNG; thêm khoá vào `shared/i18n.jsx` mà quên chỗ này thì
trang xem thử hiện khoá thô như `nav.menu`.

## Bộ kiểm — chạy hết trước khi commit

```bash
npm run check:design       # tương phản màu WCAG, token, font
npm run check:imports      # định danh dùng trong JSX mà chưa import
npm run check:grading      # chấm bài tiếng Pháp (46 ca)
npm run check:hooks        # hook đặt sau `return` sớm
npm run check:submissions  # ánh xạ bài nộp ↔ bảng (50 ca)
npm run check:exercises    # ánh xạ bài tập ↔ hai bảng (53 ca)
npm run check:store        # kho đề có chỗ nào còn gọi blob không (8 ca)
npm run check:parity       # bộ chấm server vs client có trôi khỏi nhau không
npm run check:exam         # quy đổi điểm + luật đạt/trượt thi thử (85 ca)
npm run check:timkiem      # ô tìm kiếm: khớp ở chỗ nhìn thấy, xếp hạng, không dấu, đường dẫn có thật (21 ca)
npm run check:nav          # mục menu ↔ route ↔ nhãn i18n, cả hai chiều (74 ca)
npm run check:khoidong     # F5 không ra trang trắng: rewrite, tệp mã thiếu trả 404, màn chờ; mục đang chọn ở thanh bên đọc được (16 ca)
npm run check:grille       # grille DELF A1–B2 cộng đúng 25, đủ mô tả, năm tiêu chí × 5 của A2 B1 B2, phiếu cũ đọc bằng thang cũ (92 ca)
npm run check:cors         # Edge Function có cho trình duyệt gọi không
npm run check:hmac         # chữ ký webhook SePay + bản ghim công thức (45 ca)
npm run check:momo         # MoMo: chuỗi ký, HMAC, giá do database tính, IPN không tự cấp VIP, hạn mức Léon và trần chung khớp máy chủ (17 ca)
npm run check:goivip       # bốn gói VIP: danh mục JS ↔ bảng vip_goi, đọc nội dung chuyển khoản, tiền chỉ vào qua nhan_tien_vip, hạn mức AI và lượt thi tuần ↔ SQL, đường về sau đăng nhập của /bang-gia, suất và giá giữ của Founding Member, hộp thanh toán và tab Gói VIP, chữ giá và hạn mức ở FAQ, dải mời, thanh bên (94 ca)
npm run check:tiemqua      # ví XP và Tiệm quà: danh mục, giá, cấp bậc JS ↔ SQL 328, cộng XP tăng cả hai số, XP không thành tiền hay VIP, quyền hàm, bài không còn bán lẻ, lý do từ chối và món gợi ý, nhãn +XP và giá trong FAQ đúng máy chủ, bố cục Tiệm Quà (72 ca)
npm run check:kenhgv       # kênh giáo viên đối tác: teacher không lọt vào is_teacher(), bảng mới khoá kín, hàm tự kiểm quyền, tên và tham số RPC web ↔ SQL, mỗi mã lỗi có lời báo, ba cổng theo vai, phòng giám sát bắt buộc, sổ điểm, link giới thiệu, phía học viên: hộp vào lớp, đếm ngược, nhãn điểm, trang mời giáo viên và duyệt đơn (255 ca)
npm run check:moiban       # mời bạn học: số thưởng JS ↔ SQL 336, bảng khoá kín, hàm thưởng không gọi được từ web, XP ngoài trần, hạn mức VIP tặng, link và mã 14 ngày, chính sách bảo mật, hộp Mời bạn học (47 ca)
npm run check:thechiase    # thẻ chia sẻ thành tích: điểm, đạt, NCLC đúng luật trang kết quả, không chữ giám sát hay « trượt », quà mời đúng điều kiện, phông và CORS, từ kết quả sang thẻ và mọi chỗ gắn nút (78 ca)
npm run check:leon         # tương phản WCAG các chủ đề màu khung chat Hỏi Léon, sáng và tối (90 ca)
npm run check:bareme       # mốc cho điểm PE, nhãn Việt, đối chiếu với SQL (457 ca)
npm run check:identity     # luật @username + hồ sơ, JS ↔ SQL ↔ i18n (61 ca)
npm run check:notifs       # gửi thông báo + chuông + luật RPC (38 ca)
npm run check:hoatdong     # nhật ký theo ngày + chuỗi ngày học (32 ca)
npm run check:sm2          # SM-2, lời giải, và đường sinh thẻ cũ PHẢI đang tắt (70 ca)
npm run check:hocthe       # màn học Flashcard: chấm gõ, khoét câu ví dụ, phương án, tương phản màu bộ, chế độ luyện không ghi lịch ôn (47 ca)
npm run check:lotrinh      # ải Lộ trình: bộ sinh chín trò chạy trên mọi ải thật, không trò nào thiếu màn, nhiễu cùng loại (20 ca)
npm run check:trochoi      # khung chung các trò chơi: cùng hạt giống ra cùng đề, công thức điểm, trò nào cũng báo kết quả và câu sai, đồng hồ dừng được, hộp hỏi khi thoát, luật chơi mới của tám trò đợt 2 và 3, chân dung và bốn trò dài đợt 4 (226 ca)
npm run check:neo          # neo đáp án vào ngữ liệu (59 ca)
npm run check:champe       # khuôn gợi ý chấm PE do AI trả về (38 ca)
npm run check:troichay     # đo độ trôi chảy bài nói từ dấu thời gian từng từ (21 ca)
npm run check:champo       # gộp điểm hai lượt AI chấm phần nói theo grille PO (19 ca)
npm run check:phongnoi     # phòng thi Nói: thứ tự chặng, giờ, lúc mở đề từng kỳ thi; ai nói trước, độc thoại, giám sát; mối nối giám khảo AI, máy chấm, trả lời bằng bàn phím (115 ca)
npm run check:giamkhao     # giám khảo AI đối đáp: luật hành xử, bộ lọc câu, tiêu chí phiên ↔ grille, không lưu bản ghi (80 ca)
npm run check:tcf          # TCF Canada + tout public: điểm /699, NCLC (IRCC), CECRL (FEI) (127 ca)
npm run check:tuvung       # Học từ vựng: mạo từ, giống, hình (lucide + Icons8), bộ sinh bài tập
npm run check:dapan        # đáp án phía học sinh + chốt chặn câu ordre (33 ca)
npm run check:dovui        # Đố vui: kho câu, địa danh, giả lập 1 500 Tour không kẹt đường
npm run check:phientoa     # Phiên toà: vụ án, điều luật, luật chấm ba nhát
npm run check:luyentap     # cây Luyện tập theo trình độ + luật tiến trình, chống ngõ cụt
npm run check:css          # lớp Tailwind có thật sinh ra CSS không
npm run check:thoigian     # đo ms_spent từng câu: Luyện tập + thi thử gửi đúng
npm run check:sukien       # sự kiện học tập: loại JS ↔ CHECK ↔ hàm ghi, du_lieu không chứa chữ học sinh (28 ca)
npm run check:tiendo       # tiến độ Luyện tập: bảng luyen_tap_luot ↔ blob (gọi DB chỉ đọc)
npm run check:chiso        # chỉ số học sinh: thang Viết SQL ↔ JS, không lộ số dưới ngưỡng, chỉ giáo viên (68 ca)
npm run check:hientrang    # bản kiểm kê Phần B: tham chiếu file:dòng có thật, SQL đo chỉ đọc, không « — » (132 ca)
npm run check:nguyentac    # nguyên tắc sư phạm Phần C: mỗi nguyên tắc có nguồn DOI, ngưỡng T6 khớp chiSo.js, luật L1 đến L10 (85 ca)
npm run check:lichon       # lịch ôn chung 252: SM-2 SQL ↔ sm2.js, không chấm 'cau' qua RPC, không lộ đáp án, quyền, chặng 4 không còn đường tự đặt lịch (59 ca)
npm run check:onhomnay     # « Ôn hôm nay »: không đọc đáp án/lich_on, lời giải chỉ sau khi chấm, không hiện số, xen kẽ L7, 253 khớp loại câu, bảng ôn có trigger ngày học (35 ca)
npm run check:dokho        # bài khó hơn: 3 lượt trên 90 % cùng kỹ năng lớn, cấp rồi tỉ lệ đúng chung (≥ 20 mẫu), không hiện số, 255 chỉ đọc (39 ca)
npm run check:vietlai      # viết lại bắt buộc: luật chọn bài JS ↔ 258, chưa có bản sửa thì không xong, mục loi_viet không chép bài, không lộ bản đúng (43 ca)
npm run check:goiy         # gợi ý từng bước: nháp không ra trình duyệt, bước không chứa đáp án (JS ↔ 259), máy chủ ghi xem_goi_y, đúng nhờ gợi ý = q 3, 260 đúng bản sinh (84 ca)
npm run check:kiemtra      # kiểm tra định kỳ: bài chỉ rút lại sau 56 ngày (262) và có dấu lặp, 15 phút JS ↔ 261, chỉ grade/service_role ghi, không ghi attempts, không lộ đáp án trước khi nộp, học sinh chỉ thấy mức, hồ sơ trống thì tự khai trình độ (263) (75 ca)
npm run check:nhancau      # nhãn câu hỏi: danh sách điểm kiến thức JS ↔ 265, bảng khoá kín, chỉ giáo viên, lô nhãn đúng luật và đúng bản sinh
npm run check:giaotrinh    # Giáo trình A1, A2, B1: khung (mã, nhóm, không « — »), luật tiến trình (tuần tự, VIP trước một bài không vượt cổng, xếp lớp bắt buộc, không ngõ cụt), bảng quy đổi xếp lớp, thanh tiến độ không in số
npm run check:db           # database THẬT có khớp giả định của mã nguồn không
```

## Chạy migration — dùng CLI, đừng dùng SQL Editor

```bash
npx supabase db push --remote --dry-run   # xem sẽ chạy file nào
npx supabase db push --remote             # CLI mới (11/11) mặc định nhắm DB local, phải có --remote
npm run check:db                 # đo lại TỪ NGOÀI
```

Ngày 28–29/08 mất gần hai ngày vì SQL Editor và Table Editor **báo thành
công mà lược đồ không bao giờ tới được PostgREST**. Cột hiện trong Table
Editor, `pg_attribute` lúc thấy lúc không, `notify pgrst` vô ích, Restart
project vô ích. CLI nối thẳng tới Postgres thì tám migration chạy sạch trong
một lượt và PostgREST thấy ngay.

CLI còn hai thứ SQL Editor không có: `--dry-run` cho biết trước sẽ chạy file
nào (nó đọc `supabase_migrations.schema_migrations`, nên không chạy lại file
cũ — kể cả file xoá dữ liệu như 043), và **thông báo lỗi thật**. File đã chạy
tay trước đó sẽ lỗi "already exists"; đánh dấu bằng
`npx supabase migration repair --status applied <số>` rồi đẩy tiếp.

Migration nào ĐÓNG một đường cũ (siết policy, thu quyền) thì tạm dời ra khỏi
thư mục trước khi đẩy, và chỉ chạy sau khi xác nhận đường mới đã mở. Nhánh
lùi trong mã giả định cửa cũ còn đó.

Cần đọc một câu SQL trên database thật thì dùng:

```bash
npx supabase db query --linked "select …"
```

**Nhớ `--linked`** — thiếu nó thì CLI nối tới Postgres CỤC BỘ (cổng 54322,
cần Docker) và báo `ECONNREFUSED`, chứ không phải nối tới production. Đây là
cách duy nhất đọc được những thứ PostgREST không phơi ra: `pg_publication_tables`,
`pg_policy`, `pg_attribute`, quyền theo cột.

**`db query` KHÔNG giữ khối `begin … commit;` tường minh.** Một câu lệnh đơn thì
tự commit và persist. Nhưng một kịch bản có `begin; … commit;` báo chạy xong,
không lỗi, mà `count(*)` đo ngay sau đó vẫn ra 0 — đã dính 09/09 khi tạo bộ
thẻ thử. Cần ghi nhiều bảng thì viết thành MỘT câu lệnh (CTE ghi dữ liệu), hoặc
nhiều câu chạy riêng. Và luôn đếm lại ở một lần chạy khác.

**Câu SQL dài thì chạy bằng `-f <tệp>`, đừng truyền làm tham số.** Trên Windows, chuỗi
quá ~8 nghìn ký tự làm CLI in « The command line is too long » rồi THOÁT KHÔNG LỖI
— vòng lặp `grep ERROR` không bắt được, bài đọc C1 (02/10) lặng lẽ không vào database
và đề thi tham chiếu tới nó hỏng khoá ngoại. Luôn đếm lại sau khi ghi.

Ngược lại, `begin; … rollback;` thì lại rất hữu ích — đó là cách thử RLS mà
không đụng dữ liệu (xem ngay dưới).

**Thử RLS bằng claim giả, không cần mật khẩu của ai.** Đi thẳng bằng `db query`
là đi bằng vai `postgres`, BỎ QUA mọi policy — ghi được bằng đường đó không
chứng minh gì về đường ghi của ứng dụng. Muốn thử đúng cái PostgREST sẽ làm:

```sql
begin;
set local role authenticated;
set local request.jwt.claims = '{"sub":"<uuid>","app_metadata":{"role":"eleve"}}';
insert into public.<bảng> …;          -- phải ra 42501 nếu policy đúng
rollback;
```

`is_teacher()` đọc đúng `request.jwt.claims`, nên claim giả đi qua đúng hàm mà
JWT thật đi qua. Đổi vai giữa chừng được: `set local` lần nữa trong cùng khối.

**Ca "không sửa được" chỉ có nghĩa khi vai đó NHÌN THẤY dòng.** Học sinh xoá
được 0 thẻ lúc mọi bộ còn nháp là đúng một cách VÔ NGHĨA — họ không thấy dòng
nào để xoá. Công khai bộ trước (bằng claim giáo viên, cùng khối), rồi mới thử:
"thấy 8, sửa 0, xoá 0" mới là bằng chứng policy ghi đứng vững.

`check:db` gọi mạng nên không chạy được khi offline, và nó là bộ duy nhất đối
chiếu với hệ thống thật thay vì với mã nguồn. Chạy nó sau mỗi migration.

Mỗi bộ sinh ra từ một lỗi thật đã lọt lên production. **Build xanh không có
nghĩa là đúng** — cả sáu loại lỗi này đều để build đi qua.

Viết bộ kiểm mới thì phải **chứng minh nó bắt được lỗi**: tạm hoàn tác bản sửa,
chạy lại, thấy nó FAIL. Bộ kiểm chỉ biết xanh là đồ trang trí.

---

## Nguyên tắc không thương lượng

### 1. Không bịa dữ liệu

Mọi con số trên màn hình phải tính được từ dữ liệu thật. Chưa có nguồn thì hiện
**trạng thái rỗng nói rõ lý do**, đừng dựng số minh hoạ — học sinh tin vào những
gì trang này nói.

Ví dụ đang áp dụng: "Giờ học" hiện dấu gạch kèm câu giải thích, vì hệ thống
chưa đo được thời gian học thật. Cột `daily_activity.minutes` để sẵn cho lúc
đo được và KHÔNG được điền số ước lượng.

"Chuỗi ngày học" từng là ví dụ chính ở đây suốt nhiều tháng. Nó có nguồn thật
từ 02/09 (migration 061). Câu trả lời đúng cho "chưa có nguồn" cuối cùng vẫn
là DỰNG NGUỒN, không phải giữ mãi một ô trống lịch sự — nhưng chỉ khi dựng
được thật, và trong lúc chờ thì ô trống vẫn hơn một con số bịa.

Dữ liệu giả để xem bố cục **chỉ** sống trong `src/preview.jsx`.

### 2. Màu đi qua token, không viết cứng

`bg-surface`, `text-ink`, `text-soft`, `bg-primary-soft`… định nghĩa ở
`styles/tokens.css`, khai báo cho Tailwind ở `tailwind.config.js`. Token tự đảo
ở bản tối và được `check:design` đo tương phản.

Ngoại lệ có chủ ý, đã ghi lý do tại chỗ: bốn ô số liệu nhiều màu
(`STAT_GRADIENTS`), dải màu trình độ (`LEVEL_COLORS`), và thanh bên dùng trắng
thẳng vì nền khung không đảo theo bản sáng/tối.

### 3. Tailwind preflight ĐANG TẮT

Nên `<button>` còn viền xám mặc định, `<h1>`/`<p>` còn margin. Mọi nút phải có
`border-0` và nền rõ ràng, mọi tiêu đề phải có `m-0`. Bỏ qua là giao diện vỡ.

Nút/ô nhập CÓ viền thì viết `border border-solid border-line` — thiếu
`border-solid` thì trình duyệt giữ kiểu `outset`/`inset` và vẽ viền 3D có
cạnh đen, dù màu viền đã là xám nhạt (dính 25/09 ở trang giới thiệu).

### 4. Sửa file bằng công cụ Edit/Write, KHÔNG qua đường ống PowerShell

`Get-Content` của PowerShell 5.1 đọc mặc định bằng ANSI, nên
`Get-Content x | … | Set-Content x -Encoding utf8` biến chú thích tiếng Việt
thành mojibake. Đã xảy ra một lần với `HomeDashboard.jsx`.

Bash + `node -e` an toàn hơn, nhưng chuỗi JSX nhiều dòng vẫn hay vỡ — với sửa
đổi có cấu trúc thì dùng thẳng công cụ Edit.

### 5. Trả lời bằng tiếng Việt

Kể cả khi câu hỏi viết bằng tiếng Anh. Chú thích trong mã cũng tiếng Việt.
Giữ tiếng Anh cho tên biến, lệnh shell, thuật ngữ không có bản dịch quen.

### 6. Tự commit và push, không hỏi

Trong repo này đã được cấp quyền thường trực. Xong việc thì chạy đủ bộ kiểm,
kiểm chứng trên trình duyệt nếu thay đổi nhìn thấy được, rồi commit + push.
Vẫn phải **nói rõ những gì chưa kiểm chứng được**.

Vẫn dừng lại hỏi khi: xoá dữ liệu, đổi cấu hình hạ tầng, hoặc làm hỏng đường vào
hiện có của người dùng.

### 6b. Chữ giao diện phải đủ BA thứ tiếng (08/10)

Không viết chữ tiếng Việt/Pháp cứng trong JSX. Dùng khoá i18n (`t("…")`)
hoặc `tr("vi", "fr", "en")` từ `shared/i18n.jsx` (nhận cả JSX). KHÔNG gọi
`tr()` ở cấp module: hằng số tính một lần lúc nạp file sẽ đứng yên ở một
ngôn ngữ, viết thành hàm (`const X = () => [...]`). Rà chữ sót bằng
`RONG=1 node scripts/i18n/trich.cjs <file…>`; áp bản dịch bằng
`node scripts/i18n/ap.cjs <ban-dich.json>`. Nội dung học (đề, câu hỏi tiếng
Pháp) KHÔNG dịch.

### 7. Nội dung học KHÔNG dùng dấu gạch dài « — »

Tiêu đề, đề bài, ngữ liệu, câu hỏi, phương án, lời giải, flashcard, tên đề thi:
dùng « : » (tiếng Pháp có khoảng trắng trước), dấu phẩy, ngoặc đơn cho ý chen,
« • » cho gạch đầu dòng. Chủ dự án yêu cầu 06/10; đã dọn toàn bộ database (sao
lưu trước khi sửa ở bảng `_sao_luu_gach_0610`, khoá kín với anon/authenticated).
Chú thích mã nguồn không thuộc quy tắc này.

---

## Kiến trúc

### Vỏ ứng dụng — "thẻ lồng"

`AppLayout.jsx`: nền xanh đặc làm khung, nội dung là tấm thẻ trắng bo góc trái.
Thanh bên **không** `fixed` — nó là phần tử flex cạnh tấm thẻ, để mục đang chọn
chạm được vào mép thẻ (`-mr-3 rounded-l-full bg-bg`) trông như liền khối.

**Trang không cuộn.** Khung cao đúng một màn hình, khoá tràn; chỉ `<main>` cuộn.
Panel phụ (sổ tay) là con `absolute` của tấm thẻ, không phải `fixed` — nhờ vậy
`overflow-hidden` cắt nó theo đúng khung và nó không liếm sang thanh bên.

### Dữ liệu — đang chuyển từ blob sang bảng

| Đã là bảng thật | Còn là blob `kv_store` |
|---|---|
| `profiles`, `exercise_access`, `submissions`, `tips`, `exercises`, `questions` | `mcf-accounts`, `mcf-classes`, `mcf-folders`, `mcf-custom-cats`, `mcf-ph-<tên>`… |

Hồ sơ mở rộng (địa chỉ, điện thoại, ngày sinh, trường, trình độ, mục tiêu) đã
rời `s:mcf-profiles` sang chín cột trên `profiles` — migration 049–052, đi qua
`shared/profileStore.js`. Blob còn đó làm sao lưu nhưng học sinh không đọc,
không ghi được nữa.

Kho đề đi qua `shared/exerciseStore.js`, KHÔNG gọi `load("mcf-practice")` nữa —
`check:store` canh chỗ này. Hai kho phân biệt bằng cột `store`
('practice' | 'assignment'), nên chuyển bài giữa hai bên giờ là một lệnh ghi
chứ không phải ghi hai blob rồi cầu cho đừng hỏng giữa chừng.

Blob có ba vấn đề: đọc-sửa-ghi làm mất dữ liệu khi hai người sửa cùng lúc, chi
phí đọc tăng tuyến tính, không truy vấn được. **Đừng thêm blob mới.**

Chuyển blob → bảng thì theo khuôn `migrations/005` + `007`: tạo bảng, chép dữ
liệu, **giữ blob làm sao lưu**, kèm câu SQL đối chiếu số lượng, chỉ chuyển ứng
dụng sau khi hai số khớp. `009_tips.sql` là bản mẫu gọn nhất.

RLS: dùng lại `public.is_teacher()` (migration 002) — nó đọc `app_metadata`, chỗ
duy nhất người dùng không tự sửa được. Bọc `(select auth.uid())` trong subquery
để Postgres tính một lần cho cả câu.

### Chấm bài

`shared/gradingEngine.js` — hàm thuần. `fillOk()` trong `shared/questions.js`
gọi vào đó; năm màn hình gọi `fillOk`, nên chỉ có **một** đường chấm.

Dấu tiếng Pháp **được tính** (`strictAccents` mặc định `true`): `ou` ≠ `où`,
`a` ≠ `à`. Bài cho người mới đặt cờ riêng qua `q.strictAccents` hoặc
`exercise.strictAccents`.

Đáp án đọc được cả hai lược đồ: mảng `correctAnswers` (mới) và chuỗi ngăn bằng
`|` (đang có trong kho).

---

## Bẫy đã gặp

**Hook sau `return` sớm** → React error #300, error boundary nuốt cả trang.
Lỗi nằm im 5 ngày trong `Student.jsx`. `check:hooks` bắt được.

**`overflow-x: auto` ép luôn `overflow-y` thành `auto`** → thanh cuộn dọc thừa.
Dùng `.no-scrollbar`. Đã cắn hai lần: thanh bên và lịch.

**Flex/grid item mặc định `min-width: auto`** → cột phình theo nội dung thay vì
để con cuộn. Băng chuyền cần `min-w-0` ở cột chứa nó.

**`rAF` đóng băng ở tab nền** → framer-motion và `ResizeObserver` đứng im khi
kiểm chứng bằng công cụ. Không phải lỗi mã; chụp màn hình để kích hoạt tab.

Cùng gốc, khác triệu chứng: **`getComputedStyle` trả về màu ĐANG DỞ của một
transition chưa chạy xong.** Bật bản tối rồi đo nền ô nhập ra `#FAFAFC` (màu
sáng) trong khi biến `--mcf-surface2-rgb` trên chính phần tử đó đã là
`20 20 26`. Không phải lỗi màu — class `transition` khiến `background-color`
nội suy dần, mà tab không vẽ khung thì phép nội suy đứng ở khung đầu tiên,
vĩnh viễn.

Cách phân biệt trong ba mươi giây: nhân bản phần tử, bỏ class `transition`,
gắn vào DOM rồi đo. Ra màu đúng nghĩa là CSS không sai, chỉ có phép đo sai.

**Bẫy này áp cho MỌI thuộc tính có transition, không riêng màu.** Ngày 03/09
nó quay lại ở `transform`, và triệu chứng đọc còn giống một lỗi thật hơn: rê
chuột khỏi thẻ bộ rồi đo, `matches(':hover')` trả `false` mà `transform` vẫn
là `translateY(-6px)`, mũi tên vẫn `translateX(6px)`, bóng vẫn ở mức hover.
Đọc thẳng thì đó là "hiệu ứng dính, không bao giờ trở về" — tôi đã định đi
sửa một thứ hoàn toàn đúng.

Lý do y hệt: chuột rời đi, transition NGƯỢC bắt đầu, tab không vẽ khung nên nó
đóng băng ở khung đầu — tức đúng giá trị hover. Phép nhân bản trả về
`transform: none` và bóng nghỉ, và bản gốc cũng tự về `none` ngay khi trang vẽ
lại.

Đoạn trên viết cho `background-color` nên tôi không nhận ra ngay. Khi đo bất kỳ
thuộc tính nào có `transition`, hỏi trước: **giá trị này có đang trên đường đi
tới đâu đó không?**

**Cờ emoji không hiện trên Windows** — nó vẽ thành hai chữ cái vùng, nên
`🇻🇳 VN` đọc ra "VN VN".

**Trình nhập JSON của Builder** phải được cập nhật khi thêm trường vào câu hỏi —
mọi bài đều vào bằng đường đó, quên là trường mới lặng lẽ bị bỏ.

**Một câu `fill`/`conj` = MỘT ô trống.** Giao diện chỉ dựng một ô nhập, và
`|` trong `accepted` nghĩa là CÁC CÁCH VIẾT được chấp nhận cho cùng một đáp án.
Viết đề hai ô rồi ghi `"arrive|allume"` thì học sinh gõ một vế là được điểm
trọn. Ghi `"a/b"` thì hỏng ngược lại — `/` không phải dấu phân tách nào cả, nên
gõ đúng cả hai vế vẫn sai. Cả 17 câu mắc lỗi này đã tách đôi (migration 017 và
018); **thư viện hiện không còn câu nào ≥2 ô trống**. Đừng tạo câu mới như vậy.

**REVOKE khỏi `PUBLIC` KHÔNG xoá quyền cấp riêng cho `anon` / `authenticated`.**
Supabase cấp thẳng cho hai vai đó (default privileges), nên phải thu đích danh.
Đã dính hai lần: quyền CỘT ở 022, quyền HÀM ở 024 — lần sau suýt cho học sinh
gọi `_exam_play` với `p_max: 999` và nghe không giới hạn. Kiểm bằng
`has_function_privilege`, đừng tin câu REVOKE vừa viết.

**Phép kiểm nằm cùng transaction với thứ nó kiểm thì vô giá trị.** 035 dạy
"đừng đặt khối tự kiểm biết `raise exception` chung transaction với DDL". Tôi
đọc thành "không ném lỗi thì an toàn" và kết thúc 046 bằng một câu `select`
đếm cột. Nó in `cot_moi = 3` trong khi ba cột không hề tồn tại sau đó — bên
trong transaction thì `alter table` đã có hiệu lực, nên select đọc đúng trạng
thái lúc ấy, rồi transaction cuộn ngược.

Sai theo hướng tệ hơn cả 035: khối `do` ném lỗi ít ra còn hỏng to tiếng, còn
một câu select thì BÁO THÀNH CÔNG cho việc sắp bị huỷ. Người vận hành đọc số,
tin là xong, và ta mất một ngày đi tìm ở chỗ khác.

Nguyên tắc: phép kiểm phải chạy ở **một lần Run RIÊNG**, sau khi transaction
kia đã commit. Nay 046 tạo, 048 kiểm, `check:db` đo lần thứ ba từ ngoài.

**`information_schema` lọc theo quyền; `pg_attribute` thì không.** Một cột bị
giấu vì quyền trông y hệt một cột không tồn tại. Và
`information_schema.column_privileges` khai triển quyền mức BẢNG thành từng
dòng cột, nên một bảng cấp mức bảng nhìn qua khung đó giống hệt một bảng cấp
đủ từng cột — tôi đọc nhầm chỗ này và dựng cả một chẩn đoán sai về "GRANT theo
cột" lên trên nó, viết hẳn một migration để sửa thứ không hỏng.

Muốn biết cột có thật hay không, hỏi danh mục thẳng:

```sql
select attnum, attname, attacl from pg_attribute
where attrelid = 'public.<bảng>'::regclass and attnum > 0 and not attisdropped;
```

`attacl = NULL` nghĩa là không có quyền theo cột — cột thêm sau thừa hưởng
quyền mức bảng, không cần cấp gì.

**Mã trạng thái 200 KHÔNG chứng minh tệp tồn tại.** `vercel.json` rewrite mọi
đường dẫn về `/index.html` cho SPA, nên `/preview.html`, `/abc`, và một chuỗi
bịa hẳn tên đều trả 200 với nội dung y hệt trang chủ. Tôi đọc một mã 200 rồi
kết luận "trang xem thử đang được deploy ra internet" và viết nó vào commit —
trong khi `dist/` không hề có tệp đó, và chính phép đo đầu tiên của tôi đã in
ra dấu hiệu ngược lại.

So NỘI DUNG, đừng nhìn mã trạng thái:

```bash
curl -s https://<host>/<đường> -o /tmp/a; curl -s https://<host>/ -o /tmp/b
cmp -s /tmp/a /tmp/b && echo "chỉ là rewrite" || echo "tệp thật"
```

**So hai hệ thống bằng ĐỊNH DANH của chúng, không bằng dữ liệu bên trong.**
Ngày 28–29/08 mất gần một ngày cho câu hỏi "SQL Editor và API có cùng một
database không". Tôi trả lời nó bằng `count(point_gram) = 232` rồi bằng
`current_database() = postgres`. Cả hai đều vô dụng: một bản sao tạo gần đây
trùng hết số liệu, và mọi database Supabase đều tên `postgres`. Bốn con số
`exam_sections/exams/exercises/questions` khớp nhau tuyệt đối — và vẫn không
chứng minh được gì.

Thứ duy nhất trả lời được là định danh: **project ref**. Trong `.env` thì nó
nằm ở `VITE_SUPABASE_URL`; trong trình duyệt thì ở
Project Settings → Data API → Project URL, và trong chính đường dẫn dashboard
`/dashboard/project/<ref>/`. So hai chuỗi ấy mất năm giây.

Dấu hiệu phụ, đo từ trong database: `select … from pg_stat_activity where
usename = 'authenticator'`. PostgREST giữ kết nối thường trực bằng vai đó.
Không có dòng nào nghĩa là PostgREST không nối tới đây.

CLAUDE.md đã ghi sẵn "lần đầu là migration 001 chạy nhầm sang project khác,
triệu chứng giống hệt". Tôi đọc dòng đó, viết lại nó trong một commit, rồi vẫn
đi hết ba giả thuyết khác — vì tôi TƯỞNG mình đã loại khả năng ấy bằng hai dấu
hiệu tự chọn mà không kiểm xem chúng có phân biệt được gì không.

**Trước khi dùng một con số làm dấu hiệu nhận biết, hỏi: nếu hai bên KHÁC
nhau, con số này có chắc chắn khác không?** Không trả lời được thì nó không
phải dấu hiệu, nó là sự trùng hợp đang chờ đánh lừa mình.

**Đừng dùng SỐ LIỆU DỮ LIỆU làm dấu hiệu nhận biết database.** Tôi dùng
`count(point_gram) = 232` để phân biệt production với nhánh, vì hồi đó nhánh
đọc ra 374. Nhánh mới tạo sao chép nguyên dữ liệu, nên nó cũng ra 232 — dấu
hiệu hết tác dụng từ lúc nhánh cũ bị bỏ, mà tôi vẫn dùng thêm mấy lượt nữa.
Dùng `current_database()` và project ref trên thanh địa chỉ.

**PostgREST chỉ NHÚNG được qua khoá ngoại TRỰC TIẾP giữa hai bảng trong schema
được phơi.** `the_bo.tac_gia` ban đầu trỏ `auth.users(id)` — đúng về toàn vẹn,
nhưng `select("…, profiles!the_bo_tac_gia_fkey(display_name)")` sẽ không bao
giờ chạy được: `auth` không được phơi, nên không có đường nào từ `the_bo` sang
`profiles` dù `profiles.id` cũng trỏ tới đúng `auth.users.id` đó. Màn thư viện
học sinh khi đó hiện « Không đọc được thư viện » cho MỌI bộ, và mọi bộ kiểm đọc
mã nguồn vẫn xanh. Migration 087 trỏ lại sang `public.profiles(id)` — không nới
lỏng gì, vì `profiles.id` vốn đã trỏ `auth.users`.

Phân biệt hai loại lỗi mất năm giây, và không cần đăng nhập:

```bash
curl "$URL/rest/v1/the_bo?select=id,profiles!the_bo_tac_gia_fkey(x)" -H "apikey: $ANON"
#   42501 permission denied   → quan hệ GIẢI ĐƯỢC, chỉ là anon không có quyền
#   PGRST200 Could not find a relationship → quan hệ KHÔNG tồn tại
```

PostgREST phân giải quan hệ TRƯỚC khi xét quyền, nên khoá anon — vốn bị từ chối
đọc — vẫn đủ để hỏi câu này. Luôn chạy kèm một câu đối chứng với tên bảng bịa,
để chắc hai mã lỗi đó thật sự khác nhau ở đây.

**Bộ kiểm neo vào SỰ TỒN TẠI của một file màn hình thì VỠ, không báo đỏ.**
`check:sm2` đọc `OTaoThe.jsx` rồi `TheGhiNho.jsx` bằng `readFileSync` — hai lần
trong cùng ngày 09/09, mỗi lần gỡ một tính năng là bộ kiểm chết hẳn với
`ENOENT`, và một bộ kiểm chết thì không ai đọc được nó đang nói gì. Neo ca kiểm
vào BẤT BIẾN còn sống ("đường ghi phải tắt cùng lúc với đường đọc"), không vào
việc một file màn hình còn đó.

**Ghi mà không trả gì về thì "không lỗi" không chứng minh đã lưu.** 21–22/09:
học sinh bấm « Tốt » ở màn Flashcard, màn hình lật thẻ, trình duyệt báo 204 —
và database không đổi một dòng; n_tup_upd của `reviews` đứng yên (đã hiệu
chuẩn: một UPDATE kể cả bị rollback luôn làm nó tăng). Cùng hàm, cùng tài
khoản chạy bằng claim giả thì lưu được; đầu dò qua PostgREST bằng khoá anon
cũng lưu được.

Migration 091 thêm `cham_the()` trả BIÊN NHẬN (uid, số dòng đã sửa, reps
sau), và `chamThe()` đối chiếu biên nhận trước khi lật thẻ — hỏng thì chữ đỏ
kèm nguyên biên nhận. Sau đó, tải lại bằng Ctrl+F5 rồi bấm lại: LƯU ĐƯỢC.

**NGUYÊN NHÂN: TAB CHẠY BẢN JS CŨ — chứng minh 23/09.** Phép thử có đối chứng
trên `luu_loi_giai`: đếm trước = 207 câu có lời giải.

  · Viết một lời giải KHÔNG tải lại trang → dòng xanh, đếm lại vẫn 207,
    n_tup_upd của `questions` không đổi. Ghi không tới database.
  · Ctrl+F5 rồi viết HAI lời giải → dòng xanh, đếm lại 209, n_tup_upd +2.

Lặp lại y hệt trên `luu_neo` ngày 23/09: đặt neo ở một tab CHƯA tải lại →
dòng xanh, 7 neo không đổi một ký tự; Ctrl+F5 NGAY TẠI trang đó rồi đặt lại →
dòng xanh, và nội dung bẫy đổi đúng như vừa sửa. Mỗi TAB giữ riêng bản mã của
nó: tải lại tab này không làm mới tab kia.

Cùng cơ chế giải thích cả ba triệu chứng: chấm thẻ Flashcard (22/09), và
`luu_neo` / `luu_loi_giai` đầu tháng 9 — lần đó không ai bắt được vì cả ba
đường đều "thành công" im lặng.

VÌ SAO NÓ IM LẶNG: SPA không tự nạp lại mã khi điều hướng nội bộ, nên một tab
mở từ trước lúc deploy giữ nguyên bản JS cũ vô thời hạn. Bản cũ gọi hàm cũ —
và với hàm cũ, "không lỗi" được coi là "đã lưu".

HAI VIỆC PHẢI LÀM TỪ NAY:
  · Nhờ ai thử sau một lần deploy thì LUÔN bảo họ Ctrl+F5 TRƯỚC. Không có câu
    đó thì mọi kết quả họ báo về đều có thể là kết quả của bản cũ.
  · Hàm ghi phải TRẢ VỀ thứ nó vừa ghi, và client đối chiếu trước khi báo xong
    (migration 091 cho chấm thẻ, 092 cho lời giải + neo). Một hàm `void` thành
    công trông y hệt một hàm chưa từng chạy — đó là thứ đã giấu lỗi này ba tuần.

**VỚI HỌC SINH, `q.answer` LÀ `undefined` — VÀ NÓ IM LẶNG.** Từ migration 022
`answer_key` không cấp SELECT cho trình duyệt; giáo viên vẫn nhận đáp án qua RPC
`get_answer_keys`, học sinh thì không. Mọi đoạn mã so với `q.answer` vì thế chạy
sai mà không ném lỗi nào.

Chạy trên production nhiều tuần, phát hiện 23/09/2026 nhờ chủ dự án gửi ảnh chụp:
  · mọi câu hiện SAI HẾT, kể cả câu đúng — `j === q.answer` không bao giờ khớp,
    còn nhánh `else if` tô đỏ ô học sinh chọn;
  · chữ gạch ngang trên chính ô đang tô xanh;
  · « Tu as obtenu 0/7 » cho bài làm đúng gần hết, trong khi điểm máy chủ lưu vào
    lịch sử lại ĐÚNG — hai con số cho cùng một bài;
  · màn Devoirs in « Bonne réponse : undefined »;
  · mục « Sujet et Corrigé » mở ra một bảng đáp án rỗng.

VÌ SAO KHÔNG BỘ KIỂM NÀO BẮT ĐƯỢC: build xanh, mọi ca đọc mã nguồn xanh, và
/preview.html KHÔNG lộ ra — dữ liệu giả ở đó có sẵn `answer`. Chỉ một tài khoản
học sinh THẬT mới thấy. Đây là lý do "xem thử bằng dữ liệu giả" không thay được
một lần đăng nhập thật.

NGUỒN ĐÚNG là kết quả máy chủ: Edge Function `grade` trả `correct` cho từng câu
và `expected` (đáp án) cho câu làm sai — nó vốn đã trả từ lâu, màn hình chỉ chưa
bao giờ dùng. Điểm hiển thị cũng phải lấy `score`/`max` của máy chủ, đừng cộng
lại ở client.

`check:dapan` ghim danh sách mọi chỗ còn đọc `q.answer` kèm lý do — thêm một chỗ
mới mà không khai thì đỏ. Đã thử phá ba lần (trả điểm về tính tại chỗ, trả gạch
ngang về `q.answer`, mở lại mục Corrigé cho học sinh): cả ba đều bị bắt.

**Câu `ordre`: 4/4 câu trên production mang ĐÁP ÁN BỊ XÁO — sửa 23/09.** Học
sinh xếp ĐÚNG câu sẽ bị chấm SAI. Chưa ai làm (0 lượt) nên chưa ai bị chấm oan.

Cơ chế: `toRows` lấy thứ tự ĐANG CÓ trong trình duyệt làm `answer_key.elements`
rồi xáo bản gửi cho học sinh. Giáo viên mở bài mà KHÔNG nhận được đáp án (RPC
hỏng, hoặc tab chạy bản mã cũ) thì trình duyệt cầm bản đã xáo — bấm Lưu là bản
xáo thành đáp án, mỗi lần lưu thêm một lớp. Bản sao lưu blob không có các câu
này nên không khôi phục được; chủ dự án duyệt lại 4 câu đúng rồi mới ghi.

Chốt chặn: exerciseStore gắn cờ `__daXao` cho câu ordre tải về không kèm đáp
án; `toRows` TỪ CHỐI lưu câu mang cờ; `saveExercise` bắt lỗi đó TRƯỚC lệnh
xoá câu hỏi (ném sau lệnh xoá là mất cả bài).

Kèm hai sửa:
· `ordreOk` so theo CHỮ, không theo id — câu « Le train de nuit… chutes de
  neige » có hai mảnh « de », đổi chỗ chúng ra đúng câu y hệt mà vẫn bị chấm sai.
· màn Luyện tập tô màu câu ordre theo `expected` của máy chủ — với học sinh
  `q.elements` là bản đã xáo, nên câu đúng bị tô đỏ và « Phrase correcte » in
  ra chuỗi lộn xộn.

Đo trên hàm `grade` đã deploy: xếp đúng → đúng; đổi chỗ hai « de » → đúng;
xếp sai → sai, kèm câu đúng.

**`upsert` (INSERT … ON CONFLICT DO UPDATE) đòi quyền SELECT trên cột bị
ghi.** 24/09 tôi đổi saveExercise sang `upsert` để khỏi xoá lịch sử trả lời;
vì `answer_key`/`evidence` cố ý không cấp SELECT, MỌI lần bấm Lưu bài hỏng
(42501) suốt 24–26/09 — chủ dự án phát hiện qua alert « Échec de
l'enregistrement » không kèm lý do. Phép thử lúc sửa chỉ ghi các cột KHÔNG bị
khoá nên xanh. Sửa: RPC `luu_cau_hoi` (104), một transaction. Bài học kép:
thử quyền thì thử ĐÚNG tập cột ứng dụng gửi; và thông báo lỗi phải kèm
`error.message`, không chỉ một câu chung.

**curl KHÔNG kiểm được CORS.** curl gửi thẳng, không làm preflight. Hàm `grade`
khai thiếu `x-client-info` — header mà `functions.invoke` LUÔN gửi — nên curl
trả 200 với điểm đúng, còn ứng dụng bị trình duyệt huỷ request trước khi nó rời
máy, không log ở đâu cả. Hậu quả: 5 lượt thi mở ra, 0 lượt đóng, 0 dòng
`answers`, mọi phần hiện "chờ chấm 0/0". `check:cors` gửi đúng cái preflight mà
trình duyệt gửi, tới hàm đã deploy.

**Đặt lại ĐÚNG giá trị cũ thì React KHÔNG gọi `onChange`.** React gắn một bộ
theo dõi giá trị lên input; giá trị mới bằng giá trị đang có thì sự kiện bị bỏ.

Thanh trượt tự chấm hiển thị ở vị trí 0 khi chưa chấm, nên người muốn cho 0
điểm kéo tới 0 — và **không có gì được ghi**. Tiêu chí đó không được đếm, nút
Lưu khoá vĩnh viễn, người dùng không có đường thoát: mọi thanh trượt đều nằm
đúng chỗ họ muốn, nút thì im lặng. Một buổi tự chấm mất trắng.

Với `range`/`checkbox`, thêm `onPointerUp` và `onKeyUp` để bắt lần TƯƠNG TÁC
kết thúc, chứ không chỉ lần đổi giá trị.

Hai bài học đi kèm, đắt hơn bản thân lỗi:

- **"Chưa nhập" và "nhập giá trị rỗng/0" phải khác nhau BẰNG MẮT.** Vẽ giống
  nhau thì người dùng tin mình đã xong.
- **Kiểm chứng bằng cách gán giá trị qua JS luôn bỏ sót lỗi này** — gọi setter
  rồi tự bắn sự kiện thì bao giờ cũng chạy. Người thật gặp ngay lần đầu.

**Nút bị `disabled` là ngõ cụt.** Bấm, không có gì xảy ra, không ai nói vì sao.
Thà để nút bấm được rồi chỉ ra chỗ còn thiếu — tô viền, cuộn tới, gọi tên.

**Một phần thi = MỘT khối, MỘT đồng hồ, NHIỀU bài.** Từ migration 044 một kỹ
năng chứa được nhiều bài (`exam_sections` vốn đã là bảng nối; thứ chặn chỉ là
`unique (exam_id, code)`). Chỗ dễ phá nhất là coi mỗi bài như một phần thi
riêng — khi đó đề CO ba bài có ba đồng hồ 25 phút, tức 75 phút cho phần mà kỳ
thi thật cho 25.

`gomTheoKyNang()` giữ đúng mô hình: đồng hồ và điểm lấy từ dòng đầu của khối,
KHÔNG cộng dồn. `check:exam` canh chỗ này.

Kéo theo, ba phép cộng phải nhớ: `duration_min` cộng theo KỸ NĂNG chứ không
theo dòng; số phần hiển thị đếm `new Set(code)` chứ không đếm `sections.length`;
và chấm thì cộng THÔ điểm từng bài rồi mới quy về thang 25 một lần — quy đổi
từng bài rồi cộng khiến bài 7 câu nặng bằng bài 15 câu.

Mọi chỗ dùng `sections.find(s => s.code === …)` đều là bug từ 044: nó lấy đúng
bài đầu và bỏ im phần còn lại. Đã sửa ba chỗ (nút Sửa của trình soạn, bảng tổng
quan màn chờ, danh sách đề); tìm thấy chỗ thứ tư thì sửa tiếp.

**"Lệnh chạy xong" KHÔNG BAO GIỜ là bằng chứng dữ liệu đã đổi.** Đo lại từ phía
ứng dụng: `npm run check:db`, hoặc gọi Edge Function `grade` và xem `max`.

Ngày 27/08, ba migration liên tiếp báo thành công — Supabase in `142 rows`,
khối tự kiểm in ra con số đúng — mà ứng dụng không đổi gì. Nguyên nhân:
**SQL Editor nối tới một database khác với ứng dụng** (nút `Database ▾` cạnh
nút Run; Supabase có branching). Cùng lúc, editor đếm được `374` còn đo từ
ngoài được `232`. Cả hai số đều đúng, chỉ ở hai nơi. Xem RUNBOOK.

Lần thứ HAI dự án dính loại lỗi này — lần đầu là migration 001 chạy nhầm sang
project khác. Triệu chứng giống hệt: lệnh thành công, dữ liệu y nguyên, không
ai sai cả.

**Bài học về cách tôi đã tìm sai.** Trước khi đo, tôi đổ lỗi lần lượt cho: khối
`do $$` ở cuối file, ký tự `« »`, kích thước file, rồi mã hoá PowerShell. Bốn
giả thuyết, đều nghe có lý, đều sai — và mỗi lần tôi lại viết lại file theo giả
thuyết đó. Một câu truy vấn `select current_database(), count(*)` chấm dứt tất
cả trong một lượt. **Khi hai bên nhìn thấy hai sự thật khác nhau, hãy hỏi xem
có phải đang nhìn hai thứ khác nhau không — trước khi sửa bất cứ dòng mã nào.**

**`cat` trong PowerShell làm hỏng file UTF-8 khi ĐỌC**, không chỉ khi ghi:
tiếng Việt ra `bÃ i táº­p trÃ¹ng láº·p`, và copy từ màn hình đó là dán SQL hỏng.
Dùng `Get-Content -Raw -Encoding UTF8 <file> | Set-Clipboard`.

**Migration nên có ĐÚNG MỘT câu lệnh** khi làm được. Không phải vì đã chứng
minh nhiều câu thì hỏng — mà vì một câu thì loại sạch cả một lớp nghi ngờ
(chỉ-chạy-câu-dưới-con-trỏ, cuộn ngược giữa chừng, dán thiếu) mà không tốn gì.

**DDL và phép kiểm không được nằm chung một transaction.** SQL Editor chạy
nguyên file trong một transaction, nên `raise exception` ở khối tự kiểm cuối
file cuộn ngược luôn `alter table` ở đầu file. Bản đầu của 035 dính đúng thế:
người vận hành báo đã chạy, ứng dụng báo chưa có cột, **cả hai đều đúng** —
trạng thái sau khi cuộn ngược không phân biệt được với "chưa chạy bao giờ".

Migration chuyển DỮ LIỆU thì gộp vẫn đúng (hỏng thì không muốn áp dụng nửa
vời). Migration chỉ tạo CẤU TRÚC thì tách: giữ cái đã tạo, và biết cái gì chưa
đạt. Nay 035 tạo, 036 kiểm, `check:db` đối chiếu từ ngoài.

**Số migration trong câu chữ HIỂN THỊ là một chỗ trôi, và trôi im lặng.** Ba
dải cảnh báo trên trang Tài khoản nói thẳng với người vận hành phải chạy file
nào. Sau khi gộp nhánh hồ sơ, 048–051 dời thành 049–052 — nhưng chuỗi i18n vẫn
nói "migration 048", mà 048 lúc đó đã là file KIỂM của việc danh tính. Chạy nó
thì không có gì xảy ra và không có gì giải thích vì sao.

`check:identity` nay tìm file migration THẬT SỰ chứa thứ đang thiếu (theo nội
dung: `add column … display_name`, `create … update_my_identity`) rồi đối chiếu
với con số trong câu chữ. Đánh số lại lần nữa cũng không làm nó xanh nhầm.

**Script sửa file bằng `String.replace` có thể chèn nguyên bản sao của file vào
giữa một câu.** CLAUDE.md từng phình từ ~440 lên 880 dòng đúng như vậy, và
không ai thấy — file vẫn đọc được, `git diff` thì dài nên lướt qua. Sau mỗi
script sửa file lớn, đếm lại:

```bash
grep -c '^## ' CLAUDE.md      # mỗi tiêu đề phải xuất hiện đúng một lần
```

**Hai lớp Tailwind đánh nhau thì lớp sai có thể thắng, và cũng im lặng.**
`line-clamp-2` đặt `display: -webkit-box`; viết kèm `block` là ghi đè đúng
thuộc tính ấy, và `-webkit-line-clamp: 2` vẫn nằm trong CSS mà không cắt gì.
Đo được: `display` ra `block`, chiều cao 520px thay vì hai dòng 40px.

Khác với bẫy ngay dưới: ở đó lớp KHÔNG sinh ra CSS, `check:css` bắt được. Ở
đây lớp có sinh ra, nên `check:css` xanh — chỉ đo giá trị TÍNH RA mới thấy:

```js
getComputedStyle(el).display        // phải là -webkit-box, không phải block
el.scrollHeight > el.clientHeight   // true nghĩa là thật sự có cắt
```

**GHIM phiên bản thư viện trong Edge Function.** `@supabase/supabase-js@2`
trỏ tới bản v2 mới nhất tại lúc hàm khởi động nguội — hành vi đổi được mà
không ai deploy gì, và không có dòng nào trong git ghi lại.

Ngày 28–30/08 mất hai ngày vì đúng chuyện đó: `auth.getUser()` thôi đọc
header `Authorization` đặt ở `global.headers`, nên `grade` không nhận ra
người gọi. Phần ghi `attempts` nằm trong `if (userId)` còn câu `return` nằm
ngoài — hàm vẫn chấm, vẫn trả điểm ĐÚNG, và không lưu gì.

Hai bài học đi kèm:

- **Dùng `auth.getUser(token)`**, không gọi rỗng. Trong Deno không có nơi
  lưu phiên, nên dạng rỗng phụ thuộc vào việc thư viện có tự đọc header hay
  không — điều không nằm trong hợp đồng.
- **Ghim vào bản `@2` ĐANG phân giải ra**, đo bằng header `X-Esm-Path`:
  `curl -sI https://esm.sh/@supabase/supabase-js@2 | grep X-Esm-Path`.
  Ghim vào đúng bản đang chạy thì thay đổi bằng không; chọn một số cũ hơn là
  vừa ghim vừa nâng cấp ngược, và khi hỏng thì không biết vì cái nào.

**Tailwind BỎ QUA lớp không tồn tại, không báo gì.** `tailwind.config.js` khai
`danger: { DEFAULT, soft }` nên lớp đúng là `bg-danger-soft`; viết
`bg-dangerSoft` thì không có lỗi, không cảnh báo, không CSS — phần tử chỉ mất
nền. Đã lọt lên production ở 5 chỗ (thẻ "dưới ngưỡng" của ExamResults và
ExamMode, ô lỗi, bảng chấm PE): mọi nền cảnh báo đỏ đều trong suốt, và không ai
phát hiện vì chữ vẫn đọc được. `check:design` canh chỗ này.

Lưu ý `C.dangerSoft` là chuyện khác — object màu JS cho inline style, camelCase
ở đó là đúng. Bộ kiểm chỉ bắt trong chuỗi lớp.

**`\b` viết qua đường ống shell thành ký tự backspace 0x08.** Bản đầu của bộ
kiểm trên báo XANH trên một file có lỗi thật, vì regex hoá ra đang đòi một byte
điều khiển vô hình. Đọc mã nguồn không thấy gì sai. Đây đúng là loại lỗi bộ
kiểm ấy sinh ra để bắt, và nó tự dính. Dùng `(?![A-Za-z])`, và sửa file có cấu
trúc bằng Edit — quy tắc 4 ở trên, lần thứ năm.

**Bộ kiểm đọc mã nguồn thì PHẢI bỏ chú thích trước khi soi.** Ba lần dính:
check:identity với SQL, rồi lần `
` ngay dưới, rồi check:notifs với JSX. Lý
do luôn giống nhau — chú thích tử tế TRÍCH DẪN đoạn mã sai để giải thích vì
sao không được viết nó, và bộ kiểm đọc trúng câu trích dẫn ấy rồi báo đỏ trên
một file hoàn toàn đúng.

Hậu quả tinh vi hơn con số đỏ: cách nhanh nhất làm nó xanh trở lại là **xoá
đoạn giải thích**. Tức là bộ kiểm phạt đúng thứ ta muốn khuyến khích.

Với JS/JSX, chỉ bỏ khối `/* */` và dòng bắt đầu bằng `//`. Đừng bỏ `//` giữa
dòng — `"https://…"` trong một chuỗi cũng có hai dấu chéo.

**Và đừng ràng ca kiểm vào MỘT lối viết.** Ca "huỷ lượt fetch khi gỡ" tìm
`if (con) setAnnonces`; bản viết lại dùng `if (!con) return;` — đúng hơn, và
làm ca kiểm đỏ. Kiểm cái Ý ĐỊNH, chấp nhận nhiều cách viết.

**Trong JavaScript, `.` không khớp `\r` — không chỉ `\n`.** Bộ lọc chú thích
SQL của `check:identity` viết `d.replace(/--.*$/, "")` trên từng dòng tách bằng
`split("\n")`. Trên file lưu CRLF thì `.*` dừng TRƯỚC `\r`, và `$` (không có cờ
`m`) không khớp ở đó, cả biểu thức trượt, và **không một dòng chú thích nào bị
bỏ**. Hậu quả: ca "046 không thêm policy update nào trên profiles" báo ĐỎ trên
một file đúng, vì nó đọc được câu `create policy … for update` nằm trong khối
chú thích giải thích vì sao KHÔNG viết câu đó. Dùng `split(/\r?\n/)`.

Cùng họ với bẫy `\b` ở trên, và cùng một bài học: bộ kiểm đọc mã nguồn bằng
regex thì chính nó là chỗ dễ sai nhất, vì sai ở đó không tạo ra triệu chứng nào
ngoài một con số pass/fail mà không ai đối chiếu với gì.

**"Thử mọi cách cho chắc" là chỗ trốn của lỗi.** Webhook SePay từng thử bốn
công thức ký và chấp nhận cách nào khớp — hợp lý khi chưa có tài liệu, nhưng
nghĩa là ta không còn biết mình đang xác minh cái gì. Giao dịch #76732769 trả
lời: `ts.raw` (`timestamp + "." + body`, kiểu Stripe), ghi ở `webhook_diag`.
Nay webhook GHIM đúng cách đó; ba cách kia vẫn chạy nhưng CHỈ để chẩn đoán, và
401 in ra `format_would_match` để nếu SePay đổi cách ký thì đọc được ngay thay
vì đoán. Nhánh API Key đã gỡ — độ an toàn do đường yếu nhất quyết định.

Bộ kiểm cho việc này đọc MÃ NGUỒN, vì thứ dễ trôi là một dòng trông vô hại
(`dinhDang = …` → `authed = …`) mà mọi kiểm hành vi vẫn xanh. Bản đầu của ca
kiểm chỉ bắt dạng gán trực tiếp và `authed = !!(await verifyAny(…))` đi lọt.

**Kiểm quyền phải hỏng theo chiều KHOÁ.** `isPremium` cũ đòi thêm `price > 0`,
mà Builder cho tick "trả phí" rồi bỏ trống ô giá → `Number("") === 0` → bài
thành MIỄN PHÍ. Chiều hỏng quan trọng hơn bản thân lỗi: một thiếu sót lúc soạn
bài biến thành nội dung phát không, âm thầm. Nay cờ một mình quyết định khoá.

**Thêm cột rồi quên ghi vào nó.** 026 thêm `attempts.exam_id`, 028 mới điền —
suốt quãng giữa mọi lượt thi để NULL, và ba phần CO/CE/PE của cùng buổi thi
trông như ba lần luyện tập rời rạc. Một cột không ai ghi vào thì im lặng y như
cột không tồn tại, chỉ khác là nó khiến người đọc lược đồ tưởng đã có.

**Đếm ô trống thì đếm SỐ DÃY gạch dưới.** Regex `_{3,}.*_{3,}` khớp được với
một dãy bảy gạch (ba cho vế trước, bốn cho vế sau) và báo động giả. Dùng
`array_length(regexp_split_to_array(prompt, '_{3,}'), 1) - 1`.

---

## Việc còn treo

Xem `docs/roadmap-delf.md` — có nhật ký quyết định ở §5.

- **Đề thi thử do GIÁO VIÊN soạn** (bảng exams + exam_sections, migration 026).
  Đề chỉ THAM CHIẾU bài trong thư viện, không chứa câu hỏi — chép câu hỏi sang
  chỗ khác là tách đôi cả ba thứ: đáp án bị khoá ở answer_key, đường chấm của
  Edge Function, và trình soạn Builder. Màn thi nằm NGOÀI vỏ app (không thanh
  bên); soạn đề ở /professeur/examens.
  19/10: KHÔNG chọn bài từ thư viện nữa. Mỗi phần thi có « Soạn nội dung / Thêm bài » và
  « Sửa nội dung », mở Builder ngay trong ExamComposer, lưu vào kho `exam`.
  « Xem như học sinh » (XemDeThu.jsx): PhanThi với cờ `xemThu` (nghe đếm lượt tại chỗ, tắt ghi
  âm), KHÔNG tạo attempt, không lưu gì. Xem được cả đề đã lưu lẫn bản đang soạn.
- ~~Tự chấm Production écrite~~ — xong 2026-08-27, đã chạy qua người dùng thật.

  Màn chia đôi (`PESelfEvaluation.jsx`): trái là đề + bài làm cuộn độc lập,
  phải là thang chấm. Mở từ trang kết quả thi thử, chiếm cả trang — nhồi vào
  thẻ `max-w-2xl` thì hai cột thành hai cột giấy hẹp.

  Thang chấm đi qua `shared/grilleRubric.js`, KHÔNG đọc thẳng `delfGrille.js`.
  Nhờ vậy thang do giáo viên soạn (`exams.grille`, migration 035) chỉ là một
  nguồn dữ liệu khác, không cần nhánh `if` nào trong giao diện.

  **Thang đã lưu là JSON đông cứng.** Mỗi lần thang chuẩn đổi — thêm `label_vi`,
  thêm `aide_vi` — mọi thang đã lưu vẫn giữ bản cũ. `chuanHoaGrille()` nâng
  chúng lúc ĐỌC, và chỉ nâng khi giá trị đang lưu đúng bằng bản mặc định cũ;
  khác một chữ nghĩa là giáo viên đã tự viết, và đè lên đó là xoá công của
  người khác. `max_score` không bao giờ đụng tới.

  **Cờ suy ra được từ dữ liệu thì đừng để ai tự đặt.** `official` từng được đặt
  cứng thành `false` ngay khi bấm « Thang riêng », nên một thang giống hệt thang
  chuẩn vẫn khiến học sinh đọc "không phải thang DELF chính thức". Nay tính lại
  ở cả đường ghi lẫn đường đọc.

  Kiểm: `check:grille` (59), `check:bareme` (339), `check:db` (18) chạy trên
  database thật, và `037_self_assessment_check.sql` chạy tay để soi dữ liệu học
  sinh mà RLS không cho khoá anon thấy.
- ~~Chấm ở server~~ — xong 2026-08-25. Edge Function `grade` chấm, đáp án nằm
  ở cột `answer_key` KHÔNG cấp SELECT cho anon/authenticated (migration 022).
  `payload` chỉ còn phần để dựng câu hỏi.

  **Khoá quyền ở mức CỘT nghĩa là `select("*")` trên bảng đó trả 401**, không
  phải trả về ít cột hơn. Dính đúng một lần ngay sau 022 — cả thư viện trắng
  xoá. `check:store` canh chỗ này.
- ~~Gắn nhãn phân loại~~ — xong 2026-08-20 (migration 011): 215 câu có
  `point_gram`, 54 câu có `competence`. Số sau thấp vì thư viện chỉ có 54 câu
  đọc/nghe hiểu thật; xem docs/roadmap-delf.md §1.2.
- ~~Viết `explanation` cho các nhóm đã gắn nhãn~~ — xong 2026-08-20.
  **190/416 câu**, hết cả bảy nhóm (012–015), và migration 016 chép ngược vào
  hai blob nên học sinh THẬT SỰ thấy được.

  Câu `vf` không có `explanation` (25 câu): chúng đã có `justification` sẵn
  trong payload và giao diện hiện nó ngay dưới đáp án — thêm nữa là hai khối
  chữ nói cùng một điều.

  Còn **201 câu chưa gắn nhãn `point_gram`** — bài đọc/nghe, dịch, viết. Không
  xếp nhóm được thì cũng không viết theo lô được.

  **Bẫy đã trả giá:** viết vào bảng `questions` là viết vào chỗ ứng dụng CHƯA
  đọc. Ba migration đầu (012–014) nằm im, học sinh không thấy chữ nào, cho tới
  khi 016 chép sang blob. Chừng nào chưa nối xong (mục dưới), mọi thay đổi nội
  dung đều phải chạm vào **cả hai blob** — `mcf-practice` (37 bài) VÀ
  `mcf-exercises` (2 bài). Bản đầu của 016 quên blob thứ hai và bộ đối chiếu
  bắt được: 170 thay vì 190.

  Câu `vf` đã có sẵn `justification` trong payload và giao diện hiện nó ngay
  dưới đáp án, nên **không viết `explanation` cho chúng** — sẽ thành hai khối
  chữ nói cùng một điều. 15 câu vf của `temps_present` bỏ qua vì lý do này.

  Lưu ý: **"câu hay sai" vẫn chưa đo được** — `submissions` chỉ 3 dòng và lịch
  sử luyện tập ghi điểm theo cả bài. Cần bảng `answers` mới xếp được thứ tự ưu
  tiên bằng dữ liệu thay vì bằng phán đoán.
- ~~Nối ứng dụng vào bảng `exercises`/`questions`~~ — xong 2026-08-20. Cả 20
  chỗ gọi đã chuyển, `check:store` (8 ca) canh không cho quay lại blob.

  **Đường ĐỌC đã kiểm chứng trên trình duyệt**: `/decouvrir` không đăng nhập,
  không còn lời gọi `kv_store` nào cho kho đề, sáu nhóm đếm ra đủ 37 bài, số
  câu mỗi bài hiện đúng.

  **Đường GHI CHƯA kiểm chứng được** — RLS đòi `is_teacher()`, mà không mở được
  phiên giáo viên. Cần thử tay: soạn bài mới, sửa bài cũ, xoá bài, đổi thư mục,
  và chuyển bài giữa Entraînement ↔ Devoir.

  Blob `s:mcf-practice` / `s:mcf-exercises` VẪN GIỮ làm sao lưu, cộng bản
  `__backup_016`. Chưa xoá, và đừng xoá cho tới khi đường ghi được thử tay.
- **Production Orale — có, nhưng KHÔNG chấm điểm** (migration 057/058).
  DELF chấm phần nói bằng đối thoại với giám khảo; app tự học không mô phỏng
  được, và cho ra một con số là bịa (quy tắc 1). Nên PO cho đề bài, đồng hồ,
  và ghi âm để tự nghe lại — hết.

  `points: 0` và `khongCham: true`. `verdict` LOẠI HẲN phần không chấm trước
  mọi phép tính: để nó lọt vào thì nó rơi vào nhóm "chờ chấm" và kết luận
  đạt/trượt treo vĩnh viễn ở `null`. Tổng vẫn /75, không phải /100, nên lượt
  thi cũ và mới so sánh được.

  Học sinh bỏ chọn được PO ở màn chờ; khi đó tổng phút cam kết cũng giảm
  theo — hứa "tôi có 130 phút" cho một buổi 115 phút là bắt người ta cam kết
  một điều sai.

  **Bản ghi âm nằm ở bucket RIÊNG (`bai-noi`, `public = false`)**, không phải
  bucket đề bài vốn công khai. Giọng nói của trẻ vị thành niên ở một URL đoán
  được là chuyện khác hẳn về pháp lý lẫn đạo đức. Đường dẫn mang phân quyền:
  `<user_id>/<exam_id>/<exercise_id>-<mốc>.webm`, policy chỉ so đoạn thư mục
  đầu với `auth.uid()`. Không có policy xoá và không có policy sửa — ghi lại
  thì tạo file mới, giữ được cả quá trình luyện tập.

  **`exam_sections.code` có một CHECK đóng** (`CO/CE/PE/PO`, migration 059).
  Trước 059 nó chỉ nhận ba mã, nên toàn bộ tính năng PO — cấu trúc, ô bỏ
  chọn, bộ ghi âm, kho file riêng, màn nghe — không tới được ai, vì không
  ghép nổi PO vào một đề nào. Thêm mã phần thi mới thì phải sửa cả ràng buộc
  này. Dòng PO còn bị chặn cứng `points = 0`.

  **Không bộ kiểm nào bắt được chuyện đó.** `check:exam` đọc mã nguồn,
  `check:db` đọc CỘT chứ không đọc ràng buộc CHECK — cả hai xanh trong khi
  tính năng chết ở tầng dưới cùng. Chỗ canh hiện nay là migration 060, và nó
  chỉ chạy một lần lúc push. Khoảng trống này vẫn còn.

  Giáo viên nghe ở `/professeur/oral`. Màn này KHÔNG có ô điểm — cùng lý do
  ở trên. Nhận xét đi đường THÔNG BÁO đang có, không dựng bảng mới: hệ thống
  đã có cách đưa chữ từ giáo viên tới đúng một học sinh, kèm chuông và dấu đã
  đọc. Đánh đổi: nhận xét không dính vào file, nên phần mở đầu tin nhắn tự
  nói rõ nó nói về bản ghi nào.
- **Chuỗi ngày học — xong 02/09** (migration 061/062). Bảng `daily_activity`,
  một dòng mỗi người mỗi ngày, theo đúng roadmap §1.3.

  **Ngày là ngày của NGƯỜI DÙNG, không của máy chủ.** PostgREST chạy ở UTC, nên
  `current_date` ghi sai cho đúng những giờ hay lệch nhất. Client gửi ngày địa
  phương xuống; máy chủ chặn khoảng ±1 ngày để không ai tự đắp chuỗi. Và
  `toISOString()` KHÔNG dùng được — nó đổi sang UTC trước khi cắt chuỗi.

  **Không có policy ghi.** Đường ghi duy nhất là RPC `ghi_hoat_dong`; cho ghi
  thẳng thì phép chặn khoảng ngày thành đồ trang trí. Chuỗi tính ở máy chủ
  (`chuoi_ngay_hoc`) bằng thủ thuật gaps-and-islands, và vẫn sống nếu hôm nay
  chưa học nhưng hôm qua có — đứt lúc 00:00 là trừng phạt người ta đúng lúc họ
  vừa định học.

  **Ba trạng thái trên màn hình, không hai:** chưa hỏi xong / không đọc được /
  số thật kể cả 0. Gộp "không đọc được" với "0 ngày" là nói với người vừa học
  ba ngày liền rằng họ chưa học buổi nào.
- **Thẻ ghi nhớ SM-2 — xong 02/09, GỠ KHỎI GIAO DIỆN 09/09.** (migration
  063–066). Màn `/etudiant/the-ghi-nho` và `TheGhiNho.jsx` đã đi; flashcard giờ
  là bộ do giáo viên soạn (xem mục « Flashcard » cuối danh sách). Đường SINH
  thẻ ở `gradeRemote.js` cũng tắt cùng lúc — để nguyên thì mỗi lần chấm bài lại
  ghi thẻ vào chỗ không màn nào mở được. Bảng `cards`/`reviews`, 37 thẻ, và
  `shared/theGhiNho.js` + `shared/sm2.js` VẪN CÒN; bật lại là gỡ một khối chú
  thích và dựng lại một route. Phần dưới giữ làm lịch sử quyết định.

  **Thẻ SINH TỪ LỖI SAI, không nhập tay.** Thẻ nhập tay là thứ người học không
  bao giờ làm — mọi app thẻ ghi nhớ đều chết ở đó. Câu vừa sai thì đã có sẵn
  đề bài, lời giải thích, và bằng chứng rằng người này chưa nắm được nó. Sinh
  tự động ngay sau khi máy chủ chấm, không nằm sau một cái nút.

  Mặt sau là LỜI GIẢI THÍCH, không phải đáp án trần — "đáp án là B" không dạy
  gì. Câu chưa có `explanation` thì nói thẳng là chưa có.

  **Sai lại câu đã có thẻ → KÉO thẻ về hôm nay**, không đẻ thẻ mới (ràng buộc
  `unique (user_id, source_question_id)`). "Đã có thẻ rồi nên bỏ qua" là bỏ
  mất đúng tín hiệu quan trọng nhất mà lần làm bài đó cung cấp.

  **Phép tính SM-2 nằm ở JS** (`shared/sm2.js`, thuần, 57 ca kiểm), không ở
  SQL. Ở SQL thì nó chỉ chạy được trên production và không bộ kiểm nào đọc
  nổi; đặt ở cả hai thì có hai bản phải khớp — dự án đã nuôi `check:parity`
  cho đúng một cặp như thế rồi. Database chặn giá trị vô lý bằng CHECK
  (`interval_days` 1–365, `ease` 1.3–3.0). Đánh đổi: người dùng sửa được lịch
  ôn của CHÍNH MÌNH — không ai có động cơ, và người chịu là họ.

  Hai chỗ dễ viết sai, đều có ca kiểm đã thử phá: quãng lần 2 là HẰNG SỐ 6
  chứ không phải `1 × ease`; và `ease` phải có SÀN 1.3, nếu không quên nhiều
  lần làm quãng về 0 và thẻ đến hạn mãi mãi.

  **Lần thứ BA dính bẫy quyền cột** (022, 024, rồi 063): `revoke update (cột)`
  KHÔNG gỡ được quyền cấp ở mức BẢNG. Lần này bộ kiểm ở 064 bắt được và cả
  lượt push dừng lại — 065 thu mức bảng rồi cấp lại năm cột. Đây chính là lý
  do phép kiểm phải nằm ở lần Run riêng và phải THẬT SỰ đo.
- **Câu cần lời giải — xong 02/09** (migration 069/070), `/professeur/loi-giai`.

  Thư viện thiếu 166 lời giải, gần hết là bài đọc–nghe hiểu. Trước đó điều này
  chỉ làm trang kết quả nghèo đi; từ khi có thẻ ghi nhớ nó thành chặn đường —
  đo được 18/18 thẻ đầu tiên đều rỗng nghĩa, vì chỗ người ta SAI và chỗ có lời
  giải gần như không giao nhau.

  Bày cả 166 câu là bày một việc không bao giờ xong. Nhưng chúng KHÔNG đáng
  giá như nhau, và dữ liệu để xếp thứ tự đã nằm sẵn trong `answers` từ lâu —
  chỉ là chưa ai hỏi. Xếp theo SỐ NGƯỜI từng sai; câu đứng đầu hiện có 3 học
  sinh sai 9 lượt.

  Đếm NGƯỜI và đếm LƯỢT là hai con số, hiện cả hai: một người làm lại mười lần
  trông y hệt mười người cùng sai nếu chỉ đếm lượt.

  Câu `vf` bị loại khỏi danh sách — chúng đã có `justification` hiện ngay dưới
  đáp án, đưa vào là tạo ra 25 việc không có thật.

  **NỬA DỄ QUÊN NHẤT: viết lời giải phải KÉO THEO thẻ đã sinh.** `cards.back`
  là bản chép của `explanation` tại lúc thẻ được sinh, và thẻ không bao giờ
  sinh lại (ràng buộc unique). Không đè lên thẻ còn mang câu dự phòng thì giáo
  viên viết xong, thấy "đã lưu", và phía học sinh không đổi gì — mãi mãi, im
  lặng tuyệt đối. `luu_loi_giai` làm cả hai việc và TRẢ VỀ số thẻ vừa làm mới;
  giao diện nói ra con số đó.
- **Thẻ tự tạo + giao diện lật 3D — xong 02/09; thẻ tự tạo GỠ 09/09**
  (migration 073/074; 085 thu `execute` trên `tao_the_tu_viet` khỏi
  `authenticated`). Học sinh không còn tạo thẻ nào. Hàm KHÔNG bị drop — 2 thẻ
  `nguon='tu_tao'` còn đó và câu hỏi "thẻ này từ đâu ra" phải trả lời được.
  `TheLat3D.jsx` SỐNG SÓT và giờ vẽ thẻ ở màn luyện Flashcard: thứ bị bỏ là
  màn ôn SM-2, không phải cách vẽ một cái thẻ.

  **KHÔNG dựng bảng `flashcards` riêng.** Bản mô tả giả định có bảng đó; thứ
  đang có là `cards` + `reviews`. Hai bảng cho cùng một khái niệm nghĩa là màn
  ôn phải đọc hai chỗ rồi trộn, SM-2 phải ghi hai chỗ, `reviews` khoá ngoại
  tới `cards` nên thẻ tự tạo hoặc không có lịch hoặc cần bảng lịch thứ hai, và
  phép đếm hạn mức thành phép cộng hai truy vấn. Nên: một bảng, thêm cột
  `example_sentence` + `nguon` ('loi_sai' | 'tu_tao').

  **Hạn mức 10 thẻ/ngày ở MÁY CHỦ.** `cards` không cấp INSERT cho
  `authenticated`, đường ghi duy nhất là `tao_the_tu_viet`. "Hôm nay" là ngày
  của NGƯỜI DÙNG — client gửi `p_ngay`, máy chủ chặn ±1 ngày; để máy chủ tự
  lấy `current_date` (UTC) thì học sinh ở Hà Nội tạo thẻ lúc 6 giờ sáng bị
  tính vào hạn mức hôm qua.

  Mã lỗi RIÊNG `DAILY_LIMIT_REACHED`: giao diện phải nói "mai tạo tiếp được"
  chứ không phải "thử lại sau" — thử lại sẽ không thành công cho tới sáng mai.
  Con số « 3/10 » đọc TRƯỚC khi người ta gõ.

  **Bốn nút SRS, không phải ba** — khác có chủ đích với bản mô tả. Ba nút thì
  nút thấp nhất vẫn là "nhớ được, hơi khó"; không có cách nào nói "quên sạch",
  mà chính vế đó (q < 3) mới đặt lại quãng và tăng `lapses`.

  **Lật 3D cần đủ bốn mảnh**, thiếu mảnh nào hỏng theo một kiểu khác:
  `perspective` ở thẻ cha (thiếu → quay bẹp), `transform-style: preserve-3d` ở
  lớp quay (thiếu → mặt sau không bao giờ ngửa ra), `backface-visibility:
  hidden` ở CẢ HAI mặt (thiếu → đọc được chữ ngược lúc quay), và mặt sau quay
  sẵn 180°. Tailwind 3 không có tiện ích xoay trục Y nên phải dùng giá trị tuỳ
  ý; `check:css` canh cả bốn lớp đó sinh ra CSS thật.

  Độ lệch chồng thẻ phải TÍNH: `scale-90` thu quanh tâm nên mép trên tụt xuống
  5% chiều cao, và `-translate-y-4` chỉ bù được một phần — bản đầu nhô ra ≈5px
  và trên màn hình không thấy gì. Đo bằng ảnh chụp mới ra.
- **Neo đáp án vào ngữ liệu — nền móng xong 03/09** (migration 075/076).
  roadmap §3.2 gọi đây là "tính năng đáng giá nhất trong cả tài liệu này".

  **`evidence` LÀ ĐÁP ÁN TRÁ HÌNH.** "Đoạn văn chứa câu trả lời" chính là câu
  trả lời, nói vòng. Nên nó bị khoá y như `answer_key`: không cấp SELECT cho
  anon lẫn authenticated, đọc qua RPC `doc_neo` và CHỈ cho những câu người đó
  ĐÃ trả lời (đọc từ `answers`, không đọc `attempts.finished_at` — lượt bỏ dở
  vẫn có câu đã làm và những câu ấy chữa được).

  **Đường rò nguy hiểm nhất không nằm ở SQL mà ở `toRows`:** nó quét MỌI trường
  lạ vào `payload`, mà `payload` thì anon đọc được. Không tách `evidence` đích
  danh thì mỗi lần giáo viên bấm Lưu là neo được bày ra chỗ ai cũng đọc — đúng
  cơ chế đã làm lộ đáp án câu `tableau` trước 022, nơi 022 dọn còn Builder bày
  lại.

  **Lưu ĐOẠN TRÍCH, không lưu offset** — khác roadmap có chủ đích. Offset trôi
  khi giáo viên sửa một dấu phẩy và trôi IM LẶNG; `reading_text` lại là HTML
  nên offset vào chuỗi HTML sẽ cắt giữa một thẻ. Đoạn trích thì hoặc khớp hoặc
  không, và "không khớp" là trạng thái hiện được ra màn hình.

  Dựng bằng MẢNG mảnh + React, không `dangerouslySetInnerHTML`: phải chèn
  `<mark>` vào giữa nên chèn theo vị trí vào chuỗi HTML sẽ có ngày làm vỡ trang.
  Đánh đổi: mất định dạng in đậm của giáo viên. Ở màn chữa bài thì tô sáng
  quan trọng hơn in đậm.

  Chỉ tô bẫy mà CHÍNH học sinh đó đã sa vào. Tô hết mọi bẫy là biến phần chữa
  bài thành bài giảng, và thứ đáng học nhất — vì sao TÔI bị dụ — chìm trong đó.

**Nối vào màn chữa bài — 03/09.** Và việc nối lộ ra một lỗ cũ: câu `qcm`
  KHÔNG hề được dựng trong khối « Voir ma copie corrigée », lại còn không nằm
  trong điều kiện mở khối đó. Nghĩa là một bài đọc hiểu toàn trắc nghiệm mở ra
  là danh sách rỗng — đúng loại bài mà việc chữa quan trọng nhất.

  Nhánh qcm KHÔNG hiện "đáp án đúng là B": `answer_key` không cấp SELECT cho
  học sinh (022), nên phía client không có con số đó, và dựng ra một cái là
  bịa. Neo thay thế nó — chỉ ra CHỖ chứa câu trả lời, dạy nhiều hơn một chữ
  cái, và không lộ đáp án của câu chưa làm.

  Nạp neo đặt ở component CẤP MODULE (`NeoCauHoi`), không trong `Card`: `Card`
  được định nghĩa bên trong `Student` nên nó là component MỚI sau mỗi lần cha
  dựng lại, và mọi state trong đó bị đặt lại theo — một `useEffect` ở đó sẽ gọi
  mạng lại sau mỗi lần gõ phím ở chỗ khác trong trang.

  `docNeo` nhớ theo BÀI và nhớ cả PROMISE, không chỉ kết quả: mười câu cùng bài
  dựng trong một khung hình thì lời gọi thứ hai xuất phát TRƯỚC khi lời gọi thứ
  nhất trả về, nên bộ nhớ chỉ giữ kết quả sẽ không chặn được gì. Hỏng thì quên
  đi, để một lần mất mạng không thành mất neo tới khi tải lại trang.

  Bài không có `reading_text` thì không gọi mạng — phép lọc rẻ nhất, cắt phần
  lớn lời gọi vì bài ngữ pháp không có ngữ liệu.

  **Phát hiện kèm theo, CHƯA sửa:** nhánh `vf` hiện « Bonne réponse :
  {VF_OPTS[q.answer]} », mà `answer` đã bị chuyển sang `answer_key` từ 022 —
  nên học sinh nhiều khả năng đang đọc `undefined` ở đó. Cần đo trên tài khoản
  học sinh thật trước khi sửa.

  **Màn đặt neo — `/professeur/neo`, 03/09.** Giáo viên BÔI ĐEN đoạn văn chứ
  không gõ lại: neo lưu đoạn trích nguyên văn, nên gõ lại là mời một lỗi
  chính tả vào đúng chỗ không chịu được lỗi chính tả — sai một ký tự thì học
  sinh nhận cảnh báo "chỗ đánh dấu không còn khớp" cho một bài chưa ai sửa.

  `window.getSelection()` trả về vùng bôi đen của CẢ TRANG, nên phải kiểm cả
  hai đầu (`anchorNode` và `focusNode`) có nằm trong đoạn văn không. Thiếu
  phép kiểm đó thì bôi đen ở tiêu đề cũng được nhận.

  `kiemNeo` chạy ngay lúc chọn và KHOÁ nút Lưu khi neo hỏng — đừng lưu xong
  rồi để học sinh phát hiện hộ. Khối xem trước dùng thẳng `NeoNguLieu`, không
  dựng lại bản gần giống: hai bản dựng cho cùng dữ liệu là hai chỗ để trôi
  khỏi nhau, và chỗ trôi chỉ lộ ra ở phía học sinh nơi không ai đang nhìn.

  `ChonDoanVan.jsx` tách riêng vì `DatNeo` import `exerciseStore` nên không
  vào được /preview.html — mà `getSelection` phụ thuộc hành vi trình duyệt,
  không bộ kiểm nào thay được việc bôi đen thật một lần.

  CÒN TREO: chưa câu nào trong thư viện có neo, nên chưa chạy được đầu-cuối.
- **Form tư vấn + bảng `leads` — 03/09** (migration 077–080).

  **Đây là bảng DUY NHẤT người chưa đăng nhập ghi được.** Mọi bảng khác đòi
  `auth.uid()`; bảng này thì không, vì cả mục đích của nó là nhận thông tin từ
  người chưa có tài khoản. Nên nó là bề mặt tấn công duy nhất kiểu này:

  · KHÔNG policy INSERT — đường ghi duy nhất là RPC `gui_lien_he`, nơi có chỗ
    để kiểm và chặn. Cho anon insert thẳng thì mọi phép kiểm chỉ còn là lời
    khuyên.
  · `anon` KHÔNG đọc được, hai lớp: không policy SELECT (077) và thu hẳn quyền
    mức bảng (079). Một lớp đủ chặn hôm nay; không đủ cho ngày ai đó thêm một
    policy rộng tay. Dữ liệu ở đây là tên, email, số điện thoại người thật.
  · Giáo viên đọc qua `authenticated` — nên 079 KHÔNG thu quyền của vai đó.

  **Chặn lũ có giới hạn, và giới hạn đó được ghi ra:** 3 lượt/ngày cho một
  email, 10 lượt/giờ cho một IP (`x-forwarded-for` do cổng Supabase đặt; đọc
  không được thì lớp này tự tắt chứ không chặn nhầm người thật). Cả hai KHÔNG
  chặn được tấn công có chủ đích — muốn thế cần captcha. Ghi rõ để lần sau
  không ai đọc hai câu `if` rồi tưởng đã đủ.

  **Thu ít nhất có thể.** Không hỏi năm sinh như form đối thủ: không cần để
  gọi lại, mà lại là dữ liệu cá nhân của người có thể là trẻ vị thành niên.
  Số điện thoại để tuỳ chọn.

  IP lưu trong cột `nguon` dạng `ip:…`, không dựng cột riêng — đủ cho việc
  chặn lũ mà không mời ai đi phân tích nó.

  **FORM ĐÃ GỠ KHỎI TRANG GIỚI THIỆU — 03/09.** Bảng, RPC và màn xem của giáo
  viên (`/professeur/lien-he`) vẫn còn nguyên; chỉ ô nhập biến mất. Nên hiện
  KHÔNG có đường nào để ai gửi thông tin vào, và màn xem nói thẳng điều đó
  thay vì để giáo viên mở mỗi ngày rồi tưởng chưa ai quan tâm.

  Đưa lại thì lấy `FormTuVan.jsx` từ commit 6cc2cd3. Trước khi làm: thu dữ
  liệu cá nhân mà chưa có trang Chính sách bảo mật là chỗ dễ vướng nhất, và
  trang đó vẫn chưa có.

  Màn xem KHÔNG có nút xoá. Xoá một dòng liên hệ là xoá dấu vết duy nhất rằng
  có người đã tìm tới, và một cú bấm nhầm ở đó không hoàn lại được. Cả `anon`
  lẫn `authenticated` đều không có quyền DELETE, nên kể cả có nút cũng không
  chạy — dọn thì dọn bằng SQL, có chủ đích.
- **Chấm PE bằng AI — dựng xong 09/09** (migration 083/084, Edge Function
  `cham-pe`). Đi sau việc gỡ `/professeur/copies` cùng ngày: giáo viên thôi
  chấm bài thì bài viết chỉ còn một đường là học sinh tự chấm, và đây là chỗ
  lấp lại khoảng trống đó.

  **CẦN MỘT BƯỚC TAY TRƯỚC KHI CHẠY ĐƯỢC:**

  ```bash
  npx supabase secrets set OPENAI_API_KEY=sk-...
  ```

  **26/09: đổi sang OpenAI gpt-6-luna** (chủ dự án chọn — rẻ nhất). Nhà cung
  cấp suy ra từ tên model: `gpt-…` → OpenAI + OPENAI_API_KEY, `claude-…` →
  Anthropic + ANTHROPIC_API_KEY. Đổi lại Claude: `secrets set PE_AI_MODEL=claude-haiku-4-5`.
  Trang /bao-mat đã ghi OpenAI là nhà xử lý.

  ```bash
  # (lệnh cũ, khi dùng Claude)
  npx supabase secrets set ANTHROPIC_API_KEY=sk-ant-...
  ```

  Chưa đặt thì hàm trả 503 kèm mã `CHUA_CAU_HINH_KHOA`, và giao diện nói thẳng
  "đây là việc của người quản trị, bạn thử lại bao nhiêu lần cũng vậy" — chứ
  không phải "thử lại sau", vì thử lại sẽ không bao giờ thành công.

  Model mặc định `gpt-6-luna` (trước 26/09 là `claude-sonnet-5`), đổi được bằng biến `PE_AI_MODEL` mà không
  cần deploy. Giá trị mặc định vẫn nằm trong git để câu hỏi "đang chạy model
  nào" luôn trả lời được từ mã nguồn.

  **AI ĐỀ XUẤT, HỌC SINH KÝ.** Gợi ý KHÔNG bao giờ tự điền vào thanh trượt —
  nó nằm cạnh, và phải bấm « dùng số này ». Tự điền thì thao tác duy nhất còn
  lại là bấm Lưu, và cả màn hình này (vốn tồn tại để bắt người học đọc lại bài
  mình qua mắt người chấm) rút xuống một cú bấm: con số vẫn đúng, thứ đáng giá
  thì mất sạch.

  **Bài viết đọc từ DATABASE, không nhận từ client.** Client chỉ gửi
  `answerId`. Nhận chữ do client gửi thì học sinh gửi được một bài khác bài đã
  nộp, và ai đó gửi được 40 nghìn chữ để tiêu tiền token của bạn. Đọc từ DB thì
  cả hai biến mất mà không cần một dòng kiểm nào.

  **Chỗ duy nhất hỏng ÂM THẦM là khuôn mô hình trả về** — mọi thứ khác hỏng thì
  có mã lỗi. `_shared/goiYPE.js` kiểm trước khi ghi, và luật quan trọng nhất là
  **vượt khung thì BỎ, không kẹp về biên**: kẹp 9 về 5.5 tạo ra một điểm tuyệt
  đối cho đúng cái tiêu chí mô hình vừa chứng minh là nó hiểu sai thang, và
  trên màn hình nó trông y hệt một điểm được chấm cẩn thận. Thiếu cũng vậy —
  bỏ, đừng điền 0; điền 0 là bịa ra nhận định nặng nhất đúng lúc ta biết ít
  nhất. `check:champe` (38 ca) đã thử phá và bắt được cả hai.

  **Hạn mức 6 lượt / 24 GIỜ TRƯỢT**, cố ý KHÁC `tao_the_tu_viet` vốn dùng ngày
  địa phương. Ở đó "hôm nay" là khái niệm của người học nên phải theo giờ của
  họ; ở đây hạn mức chỉ để chặn chi phí, và cửa sổ trượt không có nửa đêm để ai
  đứng chờ bấm hai lượt liền, cũng không có múi giờ nào để sai.

  Bảng `pe_ai_goi_y` KHÔNG ghi đè `answers.self_score` — tách ra để sau này còn
  trả lời được "học sinh chấm mình bao nhiêu, AI chấm bao nhiêu, lệch thế nào".
  Không policy ghi; đường ghi duy nhất là Edge Function giữ service_role, nếu
  không thì học sinh tự chèn một "gợi ý của AI" cho 25/25 rồi chụp màn hình.

  Xem thử ở /preview.html mục « Tự chấm Production écrite »: fixture cố ý
  THIẾU hai tiêu chí để nhánh cảnh báo « 2 tiêu chí không có gợi ý » thật sự
  được dựng ra — nhánh đó chỉ chạy khi mô hình trả sai thang, tức là lúc không
  ai đang nhìn.

  CÒN TREO: chưa chạy được đầu-cuối với khoá thật, nên chưa ai từng đọc một
  gợi ý do mô hình sinh ra. Và 10 bài tự luận đang treo vẫn chưa được báo gì.
- **Flashcard do GIÁO VIÊN soạn — xong 09/09, đo đủ đường 21/09**
  (migration 085–088). Học sinh `/etudiant/bo-the`, giáo viên `/professeur/bo-the`.
  Nhãn menu là « Flashcard » ở cả vi/fr/en.

  **KHÔNG có bảng `flashcards` / `flashcard_decks`** dù bản mô tả gọi tên như
  vậy. `the_bo` (bộ, dùng chung) + `the_bo_the` (thẻ trong bộ) là một khái niệm
  KHÁC `cards` (thẻ của một người học). `cards.bo_id` để sẵn cho ngày nối SM-2
  vào bộ giáo viên; hiện chưa ai ghi vào nó.

  **RLS dùng `is_teacher()`, KHÔNG dùng `profiles.role = 'prof'`** — dù bản mô
  tả chỉ định cách sau. `profiles.role` là bản sao để hiển thị; `app_metadata`
  mới là chỗ người dùng không tự sửa được. Cách kia không thủng hôm nay (profiles
  chỉ có một policy ghi, teacher-only), nhưng một dòng `for update using (id =
  auth.uid())` thêm vào sau này — dòng ai cũng có lúc viết để cho người dùng tự
  sửa tên — là học sinh tự phong mình làm giáo viên. 086 có ca canh không policy
  nào của hai bảng được đọc `profiles`.

  Ba policy ghi KHAI RIÊNG, không `for all`: `for all` gộp cả SELECT vào chung
  `using` nên lặng lẽ đè quyền đọc — triệu chứng là « thư viện trống » chứ
  không phải một lỗi.

  **Đã đo đủ, 21/09** (claim giả, mọi lượt `rollback`):
  · Học sinh insert → `42501`. Giáo viên insert → được.
  · Giáo viên bật công khai → 1 dòng. Sau đó học sinh thấy ĐÚNG 1 bộ + 8 thẻ,
    không thấy bộ nháp lẫn thẻ của nó (policy con đi theo bộ cha).
  · Học sinh THẤY 8 thẻ nhưng sửa 0, xoá 0, và không giấu được bộ.
  · Giáo viên xoá bộ → thẻ đi theo (CASCADE), 0 thẻ mồ côi.
  · Và đường INSERT qua GIAO DIỆN đã chạy thật: chủ dự án tạo bộ « Économie »
    ngày 12/09 từ `/professeur/bo-the`, `bocDong` tách đúng ba vế.

  **Chạy thật đầu-cuối 21/09:** bộ « Thông báo ở nhà ga » công khai, học sinh
  mở `/etudiant/bo-the` bằng tài khoản thật và thấy đủ 8 thẻ; bấm vào bộ thì
  trượt sang màn luyện và thẻ lật 3D chạy. Bộ thử « Économie » đã xoá.

  21/09 tối: đủ bốn bộ (Nghe 8 · Đọc 10 · Viết 8 · Nói 9 thẻ), cả bốn công khai;
  học sinh mở bằng tài khoản thật thấy đủ bốn bộ. Ba bộ Đọc/Viết/Nói soạn bằng
  SQL, phiên âm để trống có chủ ý.

  CÒN TREO: nút công khai trên màn soạn chưa ai bấm qua giao diện (bộ đầu tiên
  được bật bằng SQL trực tiếp); đường UPDATE mới chỉ được chứng minh qua claim giả.

  **Lịch ôn SM-2 cho bộ giáo viên — 21/09** (migration 089/090). Trước đó hai
  nút « Chưa nhớ / Nhớ rồi » KHÔNG GHI GÌ. Nay mở bộ lần đầu thì `hoc_bo()` tạo
  cho người đó một dòng `cards` (`nguon='bo_giao_vien'`, `bo_the_id`) + `reviews`
  cho mỗi thẻ; màn chỉ hiện thẻ ĐẾN HẠN, bốn nút SM-2 sau khi lật, ghi qua
  `ghi_lan_on` có sẵn. Chữ trên thẻ đọc từ THẺ GỐC `the_bo_the`, không từ bản
  chép trong `cards` — giáo viên sửa thì học sinh thấy ngay (bẫy luu_loi_giai).

  Bẫy 059 lần hai: `cards_nguon_hop_le` là CHECK đóng chỉ nhận loi_sai|tu_tao;
  không nới thì mọi lần mở bộ bị database từ chối. 090 kiểm NỘI DUNG CHECK.

  Đo bằng claim giả: mở bộ hai lần vẫn 8 thẻ (không nhân đôi); chấm 1 thẻ →
  còn 7 đến hạn, 1 sang mai; giáo viên sửa thẻ gốc → học sinh thấy ngay; bộ nháp
  → 42501; học sinh khác ghi đè lịch → 42501.

  Màn luyện CỐ Ý không có ô SCORE như bản thiết kế gốc: không có mô hình giọng
  nói nào trong dự án, và một con số 68 vẽ ra ở đó là số bịa (quy tắc 1).
- **FAQ · Điều khoản sử dụng — 21/09** (`/faq`, `/dieu-khoan`, file
  `screens/public/TrangPhapLy.jsx`). Mọi câu đối chiếu được với mã nguồn. Bản
  nháp chưa qua luật sư. `EMAIL_LIEN_HE` để trống có chủ ý — trống thì trang tự
  hiện cảnh báo.

  **Chính sách bảo mật: DỰNG LẠI 25/09** (`/bao-mat`) khi form « Gửi câu hỏi »
  bật lại — thêm mục dữ liệu form đó thu (tên, SĐT, năm sinh, email, IP).
  Thêm tính năng thu dữ liệu mới thì sửa trang này TRƯỚC. Lịch sử bên dưới:

  **Chính sách bảo mật: dựng xong rồi GỠ cùng ngày, theo yêu cầu chủ dự án.**
  Nội dung đầy đủ nằm trong commit « Ba trang FAQ · Điều khoản sử dụng · Chính
  sách bảo mật ». Khi trang này vắng mặt: form tư vấn KHÔNG nên bật lại, và
  thêm tính năng thu dữ liệu mới là lúc cân nhắc dựng lại nó.
- **23/09 — dọn theo quyết định chủ dự án.**
  · Gỡ màn nghe bài nói `/professeur/oral`. Học sinh vẫn ghi âm để tự nghe lại.
  · Xoá hai tài khoản thử `doquochung2k6@` và `doquochung8a@` (không có hồ sơ
    học sinh). Kéo theo 41 lượt làm bài, 50 câu trả lời, 36 thẻ + 36 lịch ôn,
    2 thông báo, 1 ngày học; và 3 bài nộp — xoá TƯỜNG MINH, vì khoá ngoại
    `submissions.user_id` là SET NULL, để nguyên thì thành bài nộp không chủ
    vẫn hiện trong thống kê. Sao lưu JSON (không kèm mật khẩu) trước khi xoá,
    để ngoài git vì chứa email người thật.
  · Email liên hệ của FAQ + Điều khoản: contact.fracile@gmail.com.
  · **LƯU BÀI TỪNG XOÁ SẠCH NEO** — `saveExercise` xoá rồi chèn lại câu hỏi,
    mà trình duyệt giáo viên không cầm `evidence` (không cấp SELECT) nên ghi
    `null`. 7 neo mất thật, khôi phục từ bản chụp. Sửa: RPC
    `get_neo_giao_vien` (093/094) nạp neo lúc mở bài; tải thiếu đáp án HOẶC
    neo thì `saveExercise` từ chối lưu. Nay 22 neo / 2 bài (thêm 15 neo + 13
    bẫy cho « Dans le Gard… »). `check:dapan` 33 ca, đã thử phá hai lần.
  · CÒN 5 tài khoản auth KHÔNG có hồ sơ (14 auth.users, 9 profiles) — chưa ai
    xem chúng là gì.
- **XP · theo dõi · đổi XP lấy bài — 26/09** (migration 101–103).
  · XP chỉ máy chủ cộng: trigger `cong_xp_khi_nop` trên `attempts` (học sinh
    không ghi được bảng đó). Chỉ LƯỢT NỘP ĐẦU TIÊN mỗi bài: 10 + điểm. Mọi
    cộng/trừ ghi `xp_so_cai`; 103 cộng bù lịch sử theo cùng quy tắc.
  · Giá đổi ở `exercises.meta.xpCost` (Builder, ô cạnh giá tiền). RPC
    `redeem_exercise_with_xp(id)` KHÔNG nhận tham số giá — đừng thêm. Mở khoá
    ghi `exercise_access` status 'XP' để đi đúng đường `can_open_exercise`.
  · Theo dõi một chiều `follows`, ghi/xoá chỉ qua RPC; danh sách chỉ lộ tên,
    @username, ảnh và cờ "hôm nay đã học".
- **AI nhận xét bài nói — 27/09** (migration 107, Edge Function `nhan-xet-noi`).
  OpenAI `gpt-transcribe` chép lời → gpt-6-luna nhận xét tiếng Việt. KHÔNG điểm
  số. Chỉ file trong thư mục `<user_id>/` của người gọi (so tiền tố — service_role
  bỏ qua RLS kho). 6 lượt/24 giờ; bản đã nhận xét trả lại không tốn lượt.
  OpenAI không nhận .ogg (Firefox) → báo DINH_DANG_KHONG_HO_TRO. Chưa chạy
  đầu-cuối: kho bai-noi đang 0 file.
- **Giờ học — 27/09** (migration 106): `attempts.giay_lam` (mở bài → nộp, kẹp 3 giờ),
  RPC `get_gio_hoc`. Trước đó KHÔNG đo được: bài luyện tập tạo attempt lúc nộp.
- **Lộ trình theo CHỦ ĐỀ — 06/10** (migration 115/116). 16 chủ đề xã hội, 100 màn,
  800 mục từ có LOẠI TỪ, soạn ở `scripts/lo-trinh/chu-de.mjs` rồi sinh 116 bằng
  `scripts/lo-trinh/sinh-sql.mjs` (chạy lại không đè `bat`/`so_cau` giáo viên đã chỉnh).
  Phương án nhiễu (`shared/troChoiThe.js`) BẮT BUỘC cùng loại từ, ưu tiên cùng chủ
  đề + độ dài gần + cùng số/phản thân; thiếu nhiễu cùng loại thì BỎ câu chứ không
  chèn nhiễu khác loại. Lộ trình cũ theo kỹ năng (108–113, khoá `bo:`/`trum:CO`)
  ngừng nhận kết quả mới nhưng dữ liệu cũ GIỮ NGUYÊN. Thách đấu vẫn rút từ bộ
  flashcard, nhiễu chưa theo loại từ.
- **Kinh tế XP — 06/10** (migration 117, `docs/chien-luoc-xp.md`). Trần 60 XP/ngày,
  300 XP/tuần (giờ VN); điểm danh +5; mốc chuỗi 7/30/100 ngày (ngoài trần). MỌI lần
  cộng qua `cong_xp` — thêm nguồn XP mới thì gọi hàm này, đừng `update xp_balance`
  thẳng. Giá đổi `gia_xp(meta)` = giá tiền ÷ 100 (100–600), xpCost < 50 coi là số
  thử; `giaXp()` ở `shared/premium.js` PHẢI khớp.
- **Nghe kiểu phòng thi — 07/10** (migration 119, `scripts/nhap/lo11_de_a2.mjs`).
  File nghe CHỨA SẴN cả trình tự thi: giới thiệu → 30 s đọc câu hỏi → lượt 1 →
  30 s nghỉ → lượt 2 → 30 s hoàn thành. Ghép bằng ffmpeg-static, tải lên qua
  `taiLen`. Bài mang cờ `meta.ngheKieuThi` thì `exam_play_audio` chỉ cho phát
  MỘT lần (không có cờ vẫn 2). Đề A2 · Đề 2 dùng cách này; A1 · Đề 1 chưa.
- **Thu gọn vai giáo viên — 07/10** (theo chủ dự án): giáo viên quản lý học
  sinh, cấp quyền bài, gói VIP (`QuanLyVip.jsx`, RPC 122), giao bài; vẫn soạn
  bài, đề thi thử, Flashcard, neo, duyệt nháp, xem thống kê. ĐÃ GỠ màn « Câu
  cần lời giải », « Sổ tay lớp », « Lộ trình » giáo viên, « Đăng ký tư vấn »,
  và chức năng tạo lớp (dữ liệu `mcf-classes`, `tips`, `leads`, `lo_trinh_*`
  vẫn nguyên). « Thư viện luyện tập » thành tab thứ hai trong « Bài tập ».
  Lấy lại màn nào thì lấy file từ git trước commit 35759f3.
- **Linh vật Léon — 09/10** (tên viết có dấu « Léon » từ 28/11/2026, theo chủ dự án; tên tệp, component `Leon`, đường dẫn `/leon/` giữ nguyên không dấu) (`shared/leon.jsx`, ảnh `public/leon/*.webp` cắt từ bảng sticker, đã bỏ nền và chữ). Logo + favicon: từ 23/11 là ảnh icon nền xanh bo góc chủ dự án gửi (`logo-fracile.webp`, `logo.png`, `icon-*.png`, `favicon.png`, `apple-touch-icon.png` tô nền xanh vì iOS biến trong suốt thành đen). 24 sticker thay bằng bảng mới 23/11 (cùng tên tệp, cùng thứ tự; vị trí 12 của bảng mới là `hoi`); 23/12 (chủ dự án): thay HẾT bằng ba bảng mới, 26 dáng nguyên người viền trắng (ảnh vuông 400 px); thêm mã `ca-phe`, `croissant`, `macaron`, `am-nhac`, `leon`; `buon`, `ok`, `hoi` không còn dáng riêng nên rời bảng chọn, tệp là bản chép của `hum`, `duoc-do`, `suy-nghi` (mã cũ trong nhận xét vẫn hiện); `dau` cắt từ `leon`, `leon-lon` là dáng `chao`; chỗ dưới 40 px dùng `dau` vì dáng nguyên người quá bé. Ảnh có trang phục vai (`mc/`, `tham-tu/`, `mc-lon`, `tham-tu-lon`, `du-hoc-lon`), `cho-hoi` (nút Hỏi Léon) và ảnh chứng nhận A1 vẫn là ảnh cũ vì bộ mới không có trang phục. « Hỏi Léon » (`shared/HoiLeon.jsx`, Edge Function `hoi-leon`, bảng `leon_hoi` migration 125): 10 câu/ngày giờ VN, VIP không giới hạn, lịch sử đọc từ DB chứ không nhận từ client, ẩn ở màn thi và khi `[data-che-do-thi]` đang mở. Sticker trong nhận xét giáo viên là mã `[leon:id]`. AI chấm PE và nhận xét bài nói trả thêm `loi_leon`.
- **Thách đấu theo CHỦ ĐỀ — 10/10** (migration 127). Bảng `chu_de_the` (7 chủ đề, nhóm tu_vung/ngu_phap), `the_bo.chu_de` (giáo viên chọn ở màn soạn bộ). `tao_thach_dau_chu_de` gộp thẻ mọi bộ công khai cùng chủ đề, bỏ trùng mặt trước, rút 10 câu; `thach_dau.bo_id` giờ có thể NULL (trận cũ vẫn theo bộ). `lay_de`/`nop` không đổi.
- **Phương án Thách đấu — 10/10** (migration 128/129). `the_bo_the.loai` (so|cau|nhom_tu|tu_noi|mo_dau|dong_tu, giáo viên chọn ở màn soạn thẻ), `the_bo_the.nhieu` (3 nghĩa sai tự soạn). Nhiễu CÙNG dạng, ưu tiên cùng chủ đề; thẻ không đủ 3 nhiễu cùng dạng thì không vào đề. `sach_pa()` bỏ « (…) » khi HIỆN câu hỏi/phương án, mặt thẻ gốc giữ nguyên. Bộ trả phí (`tra_phi`, `the_bo_quyen`, `co_quyen_bo`) không vào Thách đấu.
- **Nghe & Nói — 10/10** (migration 131, `/etudiant/nghe-noi`). Kho `cau_luyen` (200 chép chính tả + 200 phát âm, soạn ở `scripts/nghe-noi/cau.mjs` + `cau2.mjs`, nạp + tạo audio giọng tổng hợp bằng `nap.mjs`). So từng từ ở `supabase/functions/_shared/soCau.js` (client import thẳng). Phát âm: Edge Function `cham-phat-am` chép lời bằng whisper KHÔNG gửi câu gốc làm prompt, so theo âm (bỏ đuôi câm; từ 10/12 lấy điểm có lợi hơn giữa soCau và `soCauGan` của `_shared/giongAm.js`: mỗi từ khớp khi giống theo âm từ 70 %, từ nói thêm không trừ; màn hình coi câu phát âm là đạt từ 70 %, chép chính tả vẫn 90 %), 20 lượt/ngày; bản ghi âm không lưu; `x-admin-token` = chế độ thử không ghi. 23/12: thanh trình độ là `shared/ThanhTrinhDo.jsx` dùng chung với Từ vựng, Ngữ pháp. Đã thử làm lại thẻ câu và màn làm bài theo kiểu thẻ màu Flashcard (46ce207) rồi TRẢ LẠI bản cũ theo chủ dự án: đừng làm lại khi chưa hỏi. Xem thử: /preview.html?man=/etudiant/nghe-noi (không có audio).
- **Phần nói ĐƯỢC CHẤM — 12/10** (migration 135, Edge Function `cham-po`, theo chủ dự án).
  Thay quyết định « PO không chấm » ở trên. Học sinh TỰ CHẤM theo grille PO chính thức
  (A1–B2, chép từ tờ grille giám khảo chủ dự án cung cấp, ở
  `supabase/functions/_shared/grillePO.js` + bản SQL `_thang_po()` — hai bản phải khớp);
  AI gợi ý từng tiêu chí, phải bấm « dùng số này ». Ghi chỉ qua `ket_thuc_po` (đóng
  attempt PO) và `luu_po_tu_cham` (máy chủ tự cộng, từ chối giá trị không có trên grille).
  Thi PO → /100; bỏ PO ở màn chờ → /75. Ngưỡng tổng TỈ LỆ (`nguongTong`): 50/100 hoặc
  37,5/75. `khongCham` giờ nhận theo ĐIỂM của dòng: PO 0 điểm (đề C1, chưa có grille)
  vẫn không chấm. 13/10 (migration 136): thêm grille C1 (5 tiêu chí × 0/1/3/5), đề C1 PO = 25 điểm.
  13/10 (137, lô 17): BỐC THĂM đề nói + thời gian CHUẨN BỊ như thi thật (`meta.bocTham`, nay là `OralExamStageController.jsx`, xem 25/12): A1 bốc 1, A2–C1 bốc 2 chọn 1; chuẩn bị 10/10/10/30/60 phút, cộng vào đồng hồ phần PO. Đề đã chọn lưu ở `po_cham.de_boc` để tự chấm và AI biết bài nói trả lời đề nào.
- **Đóng băng chuỗi — 13/10** (migration 138). Ngày không làm bài tự đóng băng để giữ chuỗi,
  tối đa 5 ngày mỗi tháng dương lịch (theo tháng của ngày bị lỡ); lỡ ngày thứ 6 thì chuỗi đứt.
  Không lưu trạng thái: `_chuoi_tinh()` tính lại từ `attempts` mỗi lần đọc; `_chuoi_ngay`
  (thưởng XP mốc chuỗi, tổng quan giáo viên) và `get_student_streak` đều đi qua nó. Chuỗi đếm
  NGÀY ĐÃ HỌC, ngày đóng băng chỉ nối. 139: lịch sử ở bảng `chuoi_dong_bang` (ghi khi mở widget
  và khi nộp bài, chỉ ngày đã NỐI được chuỗi), nên ngân sách tháng đếm cả chuỗi đã đứt.
- **Kho bài thi thử RIÊNG — 13/10** (migration 140). `exercises.store` thêm `'exam'`: mọi bài
  đề thi tham chiếu nằm ở đó (giữ nguyên id), không hiện trong thư viện luyện tập lẫn tìm kiếm
  học sinh. 6 bài thư viện gốc từng ghép vào đề được nhân bản lại (`<id>_tv`). Giáo viên sửa
  bài thi ở tab « Bài thi thử » (PracticeHub, biến `kho`); ExamComposer chỉ nạp kho `exam`.
  LƯU Ý: `xuat_ban_nhap` (Duyệt nháp) vẫn xuất bản vào `practice`: đề nháp mới phải chuyển kho.
- **Từ vựng Thách đấu theo Lộ trình — 13/10** (migration 141, sinh bởi
  `scripts/thach-dau/tu-lo-trinh.mjs`). 16 chủ đề Lộ trình → chủ đề Thách đấu (`lt-…`; Môi trường
  và Truyền thông gộp vào mã có sẵn) + 16 bộ « Từ vựng Lộ trình: … » công khai, 800 thẻ. Dạng thẻ
  thêm `tinh_tu`, `thanh_ngu` (n→nhom_tu, v→dong_tu). Thử: 10 câu, 0 phương án lệch dạng.
- **Quyền lợi VIP mới — 14/10** (migration 143, Edge Function `viet-mau`). `exams.chi_vip` (mọi đề không kết thúc bằng « Đề 1 »): `bat_dau_thi` trả CAN_VIP, `exam_start` ném CAN_VIP; màn chờ hiện nhãn + nút mua VIP. Bài viết mẫu: AI viết lại bài PE của chính học sinh, lưu ở `bai_viet_mau` (mỗi answer một bản). `/etudiant/tien-bo` (`TienBoVip.jsx`): `bao_cao_tuan()` + `cau_sai_cua_toi()`, không VIP thì trả CAN_VIP. 23/12 (chủ dự án): trang đổi tên thành « Tiến độ học tập » (đường dẫn, tên tệp giữ nguyên; các mục cũ gọi « Tiến bộ VIP » là trang này). Phần đầu trang « Đã học tới đâu » (`TienDoHoc.jsx`, đọc ở `shared/docTienDoHoc.js`, tính ở `shared/tienDoHoc.js`) MIỄN PHÍ cho mọi học sinh: theo trình độ, ngữ pháp, từ vựng, lộ trình, luyện thi đã xong bao nhiêu và việc kế tiếp; đếm đúng như từng mục, nguồn hỏng là null chứ không phải 0, mục chưa có bài thì không hiện (ca kiểm ở check:luyentap; xem thử tài khoản thường: ?man=/etudiant/tien-bo&vip=0). Phần còn lại chỉ cho VIP; tab: Báo cáo tuần, Lỗi hay mắc, Câu cần sửa, Ngữ pháp cần ôn. Ngày có học = `attempts` ∪ `ngay_hoc` như chuỗi ngày ở trang chủ (trước chỉ đếm attempts, thiếu 124/284 ngày trong 12 tuần); `bao_cao_tuan.ngay_hoc` và `sai_lap` không còn dùng để hiện. `goi_y` của máy chủ lấy kỹ năng yếu nhất TỪ TRƯỚC TỚI NAY và chưa lọc theo trình độ. Đề mới phải đặt `chi_vip` tay (update lúc 143 chỉ chạy một lần).
- **DELF B2 format mới — 15/10** (lô 20, `scripts/nhap/lo20_b2_*.mjs`, khuôn: đề TP68 chủ dự án gửi, KHÔNG chép nội dung đề thật). Nghe 3 bài (9 + 9 + 7 đ; bài 3 = ba tài liệu ngắn nghe 1 lượt), Đọc 3 bài (9 + 9 + 7 đ; bài 3 ghép ý kiến diễn đàn), mọi câu trắc nghiệm A/B/C với ĐIỂM RIÊNG từng câu: `q.heSo` = số NỬA điểm (1,5 đ → 3), `diemCau` nhân theo nó nên score/max vẫn nguyên và quy về /25 như cũ (check:exercises canh). Viết/Nói dùng lại bài đề cũ. Ba đề B2 cũ đổi tên « [Format cũ] … » và ẩn, KHÔNG xoá (lượt thi cũ trỏ tới).
- **Học ngữ pháp — 15–16/10** (`/etudiant/ngu-phap`, công khai `/ngu-phap`; migration 148, 149). 76 bài A0–C1 trong `src/content/nguPhap` (dữ liệu chung ở `index.js`: TAT_CA, chiaPhan, timCau, BAI_CONG_KHAI). Báo lỗi câu → bảng `ngu_phap_bao_loi`, giáo viên xem ở `/professeur/bao-loi-ngu-phap`. Câu sai → `ngu_phap_cau_sai` (ôn giãn cách, tab « Ôn ngữ pháp » ở Tiến bộ VIP); khoá câu là NGUYÊN VĂN đề, nên sửa đề một câu thì lịch ôn cũ của câu đó bị bỏ qua (timCau trả null). Gợi ý bài theo nhãn `point_gram` ở `shared/GoiYNguPhap.jsx`. 17/10: chia CHI TIẾT ở `chiTiet*.js` (346 phần, 2 750 câu) ghi đè `cauTruc.js` / `boSung*.js`: khoi / cau dạng số = chỉ số trong bai.phan / bai.baiTap (giữ câu cũ và lịch ôn), "b:j" = câu bổ sung của phần cũ j. « Ôn tập cả bài » vẫn là bai.baiTap. 23/12: trong Học tập, thanh trình độ là `shared/ThanhTrinhDo.jsx` dùng CHUNG với Học từ vựng (thêm ô « Tất cả », ô tìm nằm dưới); trang công khai `/ngu-phap` giữ dải nút cũ.
- **Kết bạn — 19/10** (migration 150). Trước đó chỉ 11/34 học sinh có @username và theo dõi đòi gõ đúng username. 150 cấp @username cho MỌI hồ sơ từ tên (`_slug_ten`: bỏ dấu kể cả đ, « Ngọc Anh Trịnh » → ngocanhtrinh, trùng thì thêm số) + trigger cấp cho hồ sơ mới / khi xoá trống. RPC `tim_ban(q)` (tên hoặc @username, không dấu, ≥2 ký tự, 12 kết quả), `goi_y_ban()` (lý do: theo_doi_ban, ban_chung, cung_truong, cung_trinh_do, cung_muc_tieu, moi_tham_gia; KHÔNG trả tên trường), `theo_doi_id(id)`. Giao diện: `TimBan.jsx` (portal ra body: thẻ trang chủ có backdrop-blur làm kẹt `fixed`), gợi ý 3 người ngay trên thẻ, link kết bạn `/etudiant/dashboard?ket_ban=<username>`.
- **Lộ trình ba chương — 23/10** (migration 155/156, `scripts/lo-trinh/sinh-ba-chuong.mjs`). Cột `lo_trinh_man.chuong`: 1 = A1–A2 (7 màn/chủ đề), 2 = B1 (10), 3 = B2 (12); tổng 464 màn, 3.712 mục. Màn cũ GIỮ id, chỉ đổi chuong + ord. Thử thách: chương 1 vẫn `trum:<cd>`, chương n là `trum:<cd>:n` (CHECK 156). Chương sau mở khi qua thử thách chương trước. Chạy lại `sinh-sql.mjs` (116) sẽ ghi đè `ord` của màn cũ: chạy `sinh-ba-chuong.mjs` sau nó. 23/12: giao diện là BẢN ĐỒ MÉTRO (`shared/tuyenMetro.jsx`, theo chủ dự án « đặc sắc hơn »): chủ đề = tuyến (số theo thứ tự + `mau` trong DB), màn = trạm, thử thách = trạm cuối, Léon lái tàu chạy theo `offset-path` từ trạm trước tới trạm đang học; dưới 500 px bản đồ là đường thẳng đứng. Chữ trắng trên màu tuyến phải qua `dam()` (check:exam đo cả 16 màu). Luật mở khoá, sao, XP không đổi. Xem thử: /preview.html?man=/etudiant/lo-trinh. Cùng ngày, MÀN CHƠI ẢI làm lại (chủ dự án: « ngoài trắc nghiệm ra còn những trò khác »): mỗi ải là một chuyến tàu (`TroChoiMan.jsx` khung, tim, dải phản hồi, tới ga, hỏi lại khi thoát), CHÍN trò ở `screens/student/aiLoTrinh.jsx` (chọn nghĩa, soát vé, nghe loa, chọn tiếng Pháp, xếp toa le / la, nối cặp, nối toa thành cụm, xếp chữ, gõ từ), luật chọn trò ở `sinhLuot` (`shared/troChoiThe.js`): ba chặng dễ tới khó, hai câu liền nhau không cùng trò, câu nghe chỉ khi máy có giọng Pháp và đang bật tiếng. Thêm trò thì thêm ở `CHANG` + `TRO` + `loiDan`. `npm run check:lotrinh` chạy bộ sinh trên mọi ải thật. Xem thử đủ chín trò: ?man=/etudiant/tro-choi (thêm &tro=toa để chỉ xem một trò). Đã thử bộ âm « nhà ga » riêng cho màn này (ff5a280) rồi GỠ, sau đó tắt luôn mọi tiếng báo cũ, theo chủ dự án: màn chơi ải và trang bản đồ KHÔNG gọi `phat()`, nút loa chỉ còn cho giọng đọc từ, câu nghe và nhạc nền.
- **Luyện tập theo trình độ — 01/11** (`/etudiant/entrainement`, `src/screens/practice/LuyenTheoCap.jsx`, luật ở `shared/tienTrinhLuyenTap.js`). Trình độ → 4 kỹ năng lớn → kỹ năng nhỏ (`content/luyenTap/kyNang.js`, 112 mục) → bài. Học sinh và khách vào cây, giáo viên giữ màn cũ; tab « Thư viện bài » giữ lưới cũ. Bài vào cây bằng id trong `kyNang.js` hoặc `meta.kyNang`. Kỹ năng chưa có bài và bài khoá phí KHÔNG chặn bước sau. Đạt = làm hết bài + trung bình từ 70%. Tiến độ đọc từ blob `mcf-ph-<tên>` như thư viện; mức Vững chưa làm vì blob không có lịch sử từng lượt. VIP không chia theo trình độ: `mienPhi` trong cây là bộ bài nền của kế hoạch, nhưng hàng rào thật vẫn là cờ `isPremium` từng bài, nên đổi kế hoạch KHÔNG tự đổi giá. Chỉ mời mua VIP ở kỹ năng thật sự có bài đang khoá. 01/11: đổi 18 bài theo hướng này (8 về miễn phí, 10 sang VIP giá 19.000 đ); người đã làm 10 bài đó được giữ quyền bằng dòng `exercise_access` có ref `vip0111-…`. Lô 27 (`scripts/nhap/lo27_nghe_a1*.mjs`): 29 bài Nghe A1, gắn cây bằng `meta.kyNang` + `meta.thuTu` + `meta.vong`, không phải sửa `kyNang.js`; ba trường này đã vào danh sách meta của `exerciseMap.js`, thiếu là mất khi giáo viên bấm Lưu.
- **Hạng S, A, B, C, D, F + chứng nhận — 01/11** (`shared/hangLuyenTap.js`, tab « Thành tựu » `screens/practice/ThanhTuu.jsx`). Ngưỡng 95/85/70/60/50, B = `NGUONG_DAT`. Có hạng: bài, kỹ năng nhỏ (làm đủ bài), kỹ năng lớn, trình độ. Bài không có điểm máy chấm (Viết, Nói) KHÔNG có hạng, chỉ ghi Hoàn thành. Chứng nhận kỹ năng lớn đòi đạt mọi kỹ năng nhỏ; kỹ năng đang soạn chặn chứng nhận (dù không chặn đường đi), kỹ năng chỉ có bài VIP thì không. Tính lại từ blob `mcf-ph-<tên>`, KHÔNG lưu riêng: nên học sinh tự sửa được blob của mình, và kỹ năng có thêm bài thì hạng + chứng nhận tạm ẩn. Muốn chứng nhận có giá trị đối chiếu thì phải tính ở máy chủ từ `attempts` và trao một lần.
- **VIP vào thẳng mọi kỹ năng nhỏ — 01/11** (`duongKyLon(..., laVip)`, bước `tuDo` thay `khoa`). `laVip` là `fullAccess` (còn hạn VIP hoặc giáo viên cấp toàn quyền). Bài trong một kỹ năng vẫn mở lần lượt; bước gợi ý và điều kiện chứng nhận không đổi, nhảy cóc không tính là đạt. Chỉ khoá ở giao diện: máy chủ không biết thứ tự bước, gọi thẳng API vẫn lấy được câu hỏi bài miễn phí. Hết hạn VIP thì bước chưa đạt khoá lại, điểm vẫn giữ.
- **26 bài Nói A1 — 01/11** (lô 30, migration 181; `scripts/nhap/lo30_noi_a1*.mjs`). `meta.ghiAm` (trong `EX_META`) bật chế độ nói ở `PracticeWorkspace`: câu `open` chỉ là đề, không có ô gõ; mỗi câu một `GhiAmBaiNoi gon` (examId rỗng nên file vào `<uid>/khong-de/<exId>__c<qId>-<mốc>`, migration 182 đổi đề bài cho khớp; `nhan-xet-noi` tách `__c` để lấy đề của đúng câu, phải deploy lại hàm); số câu đã làm chỉ đếm câu chấm được. Mỗi câu chỉ hiện và chỉ tính BẢN GHI MỚI NHẤT, không hiện lịch sử; nút Ghi lại có sẵn cho tới khi nộp, file cũ vẫn nằm trong kho; Làm lại bài đặt `luotLai` nên bản cũ hơn mốc đó không tính. Chấm điểm (02/11): ghi xong tự gửi `nhan-xet-noi` (chép lời bằng `whisper-1` từ v8, 02/11 chấm được 4/4 bản `.m4a`; v7 dùng `gpt-transcribe` đã chấm được cả 17 bản `.m4a`, còn bản `.webm` chưa có kết quả nào và chưa rõ lý do; `cham-po` cũng đổi sang `whisper-1` từ 02/11), trả `ket_qua.diem` 0 đến 10; câu đọc theo mẫu so từ bằng `soCau`, không gọi AI; hạn mức riêng 30 câu/24 giờ cho học sinh thường, không chung với màn thi. `gopDiemNoi` gộp vào điểm bài, CHỈ tính câu đã có điểm để không có ngõ cụt, nên không ghi cả bài vẫn được Hoàn thành. Điểm nói chỉ vào blob `mcf-ph-<tên>`, KHÔNG vào `attempts`. Ngoài ra không có điểm, trừ câu QCM của A1-PO-4. A1-PO-5 lấy câu và audio từ `cau_luyen` (`q.audioMau`), nhưng KHÔNG chấm từng câu như Nghe & Nói. 6 bài A1-PO-1 chưa có audio câu hỏi: file token TTS không còn, chạy lại máy dựng có `TTS_ADMIN_TOKEN` thì sinh SQL có audio, cần cập nhật `audio_url` và sửa đề từ « Lisez » sang « Écoutez ». Bài nói màu tím riêng (`MAU_NOI`) vì Production orale không nằm trong `CATS`.
- **26 bài Nghe A2 — 02/11** (lô 31, migration 183; `scripts/nhap/lo31_nghe_a2*.mjs`), theo tab « A2 danh sách bài » của Excel kế hoạch (A2-CO-4.1 là bài cũ `lo24mvfc69q702q`, miễn phí, nên bài mới của A2-CO-4 bắt đầu từ thuTu 2). 9 bài miễn phí, 17 VIP, id tiền tố `a2co`, audio `nghe/a2-*.mp3`. Máy dựng dùng lại file đã có trong kho và thử lại 3 lần khi lỗi mạng (lần đầu đứt ở bài 21). Token TTS ở `tts_token.txt` trong scratchpad; giá trị `TTS_ADMIN_TOKEN` trên máy chủ (đặt 02/11) có kèm dấu `<` `>` nên phải gửi `<token>`. A2-CO-1 trong Excel ghi « có tiếng nền », giọng tổng hợp không làm được.
- **16 bài Đọc A2 — 03/11** (lô 32, migration 184; `scripts/nhap/lo32_doc_a2*.mjs`): các dòng « Cần soạn » của A2-CE trong Excel, xếp sau bài Đọc A2 đã có nên phần lớn là VIP (3 miễn phí, 13 VIP), id tiền tố `a2ce`. Vrai/Faux là `qcm` hai phương án cố định, không dùng `vf` (dạng `vf` bắt gõ câu chứng minh mới tính là đã trả lời, đề A2 không đòi). Bảng tick nhiều cột (`tableau`) như bài 1 của đề. A2-CE-4.5 trong Excel tên « Un article à la fin », bài thật tên « le marché de nuit ».
- **27 bài Viết A2 — 03/11** (lô 33, migration 185; `scripts/nhap/lo33_viet_a2*.mjs`): các dòng « Cần soạn » của A2-PE trong Excel, trừ hai bài thi thu nhỏ A2-PE-T3. 7 miễn phí, 20 VIP, id tiền tố `a2pe`; A2-PE-5 xếp sau 2 bài đã có nên cả 4 bài mới là VIP. Viết tự do là câu `open` có bài mẫu từ 60 từ (theo đề A2), không chấm điểm; Excel ghi « AI nhận xét » nhưng màn luyện tập chưa có, nên A2-PE-1 đến PE-4 chỉ ghi Hoàn thành. PE-5, PE-6 là điền từ và xếp thứ tự, có điểm.
- **20 bài Nói A2 — 03/11** (lô 34, migration 186; `scripts/nhap/lo34_noi_a2*.mjs`): các dòng « Cần soạn » của A2-PO trong Excel, trừ hai bài thi thu nhỏ A2-PO-T3. 8 miễn phí, 12 VIP, id tiền tố `a2po`, `meta.ghiAm` như Nói A1. Ba phần như đề: PO-1 hỏi đáp (có audio câu hỏi `nghe/a2-noi-*.mp3`, tạo bằng token TTS có dấu `<` `>`), PO-2 độc thoại một đề, PO-3 nhập vai bốn lượt lời theo thẻ tình huống (`readingText`).
- **Mất câu khi tải theo trang — sửa 03/11** (`exerciseStore.js`). `layHet` lấy 1000 dòng một trang nhưng câu hỏi chỉ sắp theo `ord`; hàng trăm câu cùng ord nên mỗi lần gọi `range` Postgres trả thứ tự khác, 74/2648 câu bị lặp và 74 câu khác mất (bài 5 câu hiện 4, máy chủ vẫn chấm trên 5). Đo lại bằng ba câu select `limit 1000 offset k` riêng rẽ. Mọi truy vấn theo trang phải sắp theo khoá DUY NHẤT: thêm `id` sau cùng. Cùng ngày: nút « Bài tiếp theo » ở màn kết quả (`baiTiepTheo` trong `tienTrinhLuyenTap.js`), migration 187 xoay phương án 3 bài có mọi đáp án QCM cùng vị trí.
- **27 bài Nghe B1 — 03/11** (lô 35, migration 188; `scripts/nhap/lo35_nghe_b1*.mjs`): các dòng « Cần soạn » của B1-CO, trừ hai bài thi thu nhỏ. 4 miễn phí, 23 VIP, id tiền tố `b1co`, audio `nghe/b1-*.mp3`. Theo chủ dự án, không chỉ QCM: câu điền từ nghe được (`nghe`, máy dựng kiểm đáp án khớp nguyên văn ba từ quanh chỗ trống), ô ghi chú (`ghi`), câu xếp lại câu đã nghe (`ordre`). Máy dựng tự trộn lại khi mọi đáp án QCM của một bài cùng vị trí.
- **23 bài Đọc B1 — 04/11** (lô 36, migration 190; `scripts/nhap/lo36_doc_b1*.mjs`): các dòng « Cần soạn » của B1-CE, trừ hai bài thi thu nhỏ. 5 miễn phí, 18 VIP, 139 câu, id tiền tố `b1ce`. B1-CE-1 là bảng tick 4 tài liệu × 4 tiêu chí (chấm từng ô) kèm câu chọn tài liệu, phương án xếp theo chữ A, B, C, D. Có câu tìm từ trong bài (`fill`, máy dựng kiểm đáp án có trong văn bản), ghép đoạn với tiêu đề, xếp thứ tự các phần bài.
- **26 bài Viết B1 — 04/11** (lô 37, migration 191; `scripts/nhap/lo37_viet_b1*.mjs`): các dòng « Cần soạn » của B1-PE, trừ hai bài thi thu nhỏ. 4 miễn phí, 22 VIP, 65 câu, id tiền tố `b1pe`. Viết tự do là `open` có bài mẫu, máy dựng đếm từ theo khoảng trắng (cách DELF đếm) với ngưỡng riêng từng câu (`toi`, không lưu); bài trọn vẹn từ 160 từ. Phân tích đề và lạc đề dùng QCM để có điểm; B1-PE-4, PE-5 có điền từ, xếp thứ tự.
- **24 bài Nói B1 — 04/11** (lô 38, migration 192; `scripts/nhap/lo38_noi_b1*.mjs`): các dòng « Cần soạn » của B1-PO, trừ hai bài thi thu nhỏ. 10 miễn phí, 14 VIP, 65 câu, id tiền tố `b1po`. Ba phần như đề DELF B1: trò chuyện (PO-1, audio câu hỏi `nghe/b1-noi-*.mp3`), tương tác bốn lượt lời (PO-2), quan điểm từ tài liệu (PO-4, bài mẫu từ 170 từ). PO-3 là phần chuẩn bị 10 phút nên KHÔNG có `meta.ghiAm` (viết dàn ý, có QCM).
- **Nghe, Đọc A1 đến B1 theo đúng khung đề — từ 04/11** (theo chủ dự án: mỗi bài = MỘT activité của đề, bám sát đề 100 %, sửa thẳng bài cũ, thứ tự A2 rồi B1 rồi A1). Khung lấy từ mẫu đề chính thức format mới, bản người chấm trên delfdalf.fr (A2: Sujet_démo_A2TP_02; B1: Sujet_démo_B1TP_02; A1: Sujet_démo_A1TP). A2 CO 6/6/6 QCM + ghép 4 hội thoại với 6 tình huống; A2 CE ghép 6 tài liệu với 8 người, rồi 6/6 QCM, bài 4 có thêm Vrai/Faux; B1 CO 6/7/7 QCM; B1 CE bảng OUI/NON 16 ô, rồi 7/7 QCM + Vrai/Faux. Câu điền từ, xếp câu ở Nghe/Đọc B1 (lô 35, 36) sẽ bỏ khi làm tới B1. Ghi đè câu giữ id cũ, chỉ xoá câu thừa (câu trả lời cũ của câu đó mất theo, chủ dự án đồng ý). Lô 39 (migration 193): 28 bài Đọc A2.
- **Lời nghe và phân tích bài nghe, chỉ VIP — 04/11** (migration 194, 195; lô 40): bảng `loi_nghe` (exercise_id, loi [{giong, chu}], phan_tich {loai, chu_de, y_chinh}) bật RLS, KHÔNG policy, thu hết quyền; chỉ đọc qua rpc `xem_loi_nghe(p_ex)` (security definer): giáo viên, hoặc VIP (`la_vip` hay `has_premium_access`) ĐÃ NỘP bài (attempts.finished_at). Trả null (không có lời) / {khoa:"vip"} / {khoa:"chua_nop"} / nội dung. Giao diện `LoiNgheBai.jsx` ở màn kết quả bài có audio (học sinh đăng nhập), không đánh số người nói theo giọng TTS. Lời nghe rút nguyên văn từ script nhập (`lo40_loi_nghe.mjs`, khớp theo tên file audio); 74/98 bài luyện tập có lời, còn lại là bài dựng lời theo cách khác hoặc audio giáo viên tải lên. Bài nghe soạn mới hay viết lại phải nạp `loi_nghe` kèm phân tích.
- **Chấm AI chuyên sâu, giai đoạn 1 — 06/11** (`supabase/functions/_shared/loiViet.js`, `cham-pe`, `screens/practice/LoiVietAI.jsx`). Máy đếm từ theo luật DELF và đọc số từ đề yêu cầu, đưa vào lời nhắc như sự thật đã đo. AI trả thêm `loi` (đoạn trích, sửa, loại, giải thích) và `yeu_cau` (từng ý của đề: co, mot_phan, khong). Lỗi có đoạn trích KHÔNG nằm nguyên văn trong bài bị bỏ ở máy chủ; trình duyệt tô lại bằng cùng `chuThuan` + `chiaDoan`. Chế độ `luyenTap` (attemptId + questionId + rubric): nộp bài xong là AI TỰ chấm câu viết tự do ở Luyện tập, CÓ điểm theo thang DELF của trình độ bài (máy chủ lấy trình độ từ `exercises.level`, từ chối thang khác trình độ, bỏ tiêu chí `fiche`), kèm `tang_diem` (việc cụ thể, tiêu chí, điểm có thể thêm) và `bai_sua` (chính bài học sinh viết lại tốt hơn); chung hạn mức với chấm PE. Câu VIẾT không còn « đáp án gợi ý » của đề (câu nói vẫn giữ câu mẫu). Đề gửi AI = `exercises.consigne` + câu hỏi. Phiếu chấm trước 06/11 không có các trường mới, giao diện tự bỏ khối đó. Phải deploy lại `cham-pe` thì mới chạy.
- **Chấm AI chuyên sâu, giai đoạn 2 — 06/11** (`_shared/loiNhacPE.js`, `goiYPE.js › gopDiemNhieuLuot`, migration 196, `scripts/check-chamai.mjs`). Lời nhắc và lời gọi mô hình nằm ở `loiNhacPE.js`, dùng chung cho `cham-pe` và `check:chamai` (đổi lời nhắc ở MỘT chỗ). Chấm hai lượt: lượt 1 viết cả phiếu, lượt 2 là giám khảo độc lập chỉ cho điểm, chạy song song; lệch quá 1 điểm ở một tiêu chí hoặc quá 2,5 ở tổng thì chấm lượt 3 và lấy trung vị; ba lượt vẫn không có hai lượt gần nhau thì `cham_doi.chua_chac`. Khiếu nại: bảng `pe_khieu_nai` (một phiếu một khiếu nại, 5 lần/24 giờ), RPC `gui_khieu_nai`, `ds_khieu_nai`, `xu_ly_khieu_nai`; giáo viên xem ở `/professeur/khieu-nai-diem`, « Đã chấm lại » bài thi thử thì thay `answers.score`. `npm run check:chamai` chấm lại các khiếu nại đã xử lý (và `scripts/chamai/bo-them.json`, git bỏ qua) bằng máy chấm thật rồi in độ lệch từng tiêu chí; cần OPENAI_API_KEY, tốn tiền, `--tu-kiem` không gọi mạng.
- **Chấm AI chuyên sâu, giai đoạn 3 — 09/11** (`shared/hoSoLoi.js`, `screens/student/HoSoLoiViet.jsx`, vòng viết lại trong `LoiVietAI.jsx` + `PracticeWorkspace`). Tab « Lỗi viết » ở Tiến bộ VIP: cộng dồn `ket_qua.loi` của các phiếu AI (học sinh đọc phiếu của mình), so 30 ngày gần nhất với 30 ngày trước theo số lỗi MỖI BÀI (tăng, giảm, chưa đổi, mới, tháng này không còn); mỗi loại lỗi trỏ bài « Học ngữ pháp » theo trình độ hồ sơ (`baiChoLoi`, `lexique` cố ý không nối). Viết lại: nút « Sửa bài theo nhận xét » giữ bài, mở khoá ô viết, hiện lỗi cũ kèm giải thích nhưng KHÔNG kèm bản sửa; nộp lại thì phiếu mới có « So với bản trước » (lỗi cũ còn nguyên văn, không phân biệt hoa thường, là chưa sửa). Mỗi lần nộp lại tốn một lượt AI. Không có bảng mới.
- **Danh sách đen — 09/11** (migration 197, `/professeur/danh-sach-den`). Chặn bằng `auth.users.banned_until` (+100 năm, không dùng infinity), xoá `auth.sessions` + `auth.refresh_tokens`, trigger BEFORE INSERT trên auth.users chặn đăng ký lại. Không chặn được giáo viên hay chính mình. Email KHÔNG ghi vào git: thêm qua giao diện. Màn đăng nhập báo `login.err_banned` khi GoTrue trả `user_banned`.
- **Chấm AI chuyên sâu, giai đoạn 4 — 09/11** (`_shared/troiChay.js`, `nhan-xet-noi`, `KhoiTroiChay` trong `GhiAmBaiNoi.jsx`, `npm run check:troichay`). `nhan-xet-noi` xin whisper-1 `verbose_json` + dấu thời gian từng từ (kèm câu gợi ý có từ đệm để whisper chép lại « euh »; bản chép chứa nguyên câu gợi ý thì coi như KHONG_NGHE_RO), máy tự đo tốc độ, chỗ ngập ngừng từ 1 giây, từ đệm, lặp từ theo ngưỡng từng trình độ (ước lượng sư phạm, không phải chuẩn DELF), lưu `ket_qua.troi_chay` + `troi_chay_nx`, đưa số đo vào lời nhắc như sự thật. Theo chủ dự án, học sinh CHỈ thấy mức (chậm, vừa, tốt; ít, vừa, nhiều), không thấy số; lời AI có chữ số thì bỏ. Câu đọc theo mẫu và model STT khác whisper-1 thì không đo. Phải deploy lại `nhan-xet-noi`; bản ghi đã nhận xét trước đó trả lại bản cũ (không có khối này).
- **Chấm AI chuyên sâu, giai đoạn 5 (phần NÓI thi thử) — 09/11** (`cham-po` viết lại, `_shared/gopDiemPO.js`, migration 198, `npm run check:champo`). `cham-po` chép lời whisper-1 kèm dấu thời gian từng từ → `doTroiChay` (học sinh chỉ thấy mức); hai giám khảo AI song song (lượt 2 chỉ điểm, qua `goiMoHinh` của loiNhacPE), gộp về ĐÚNG mức có trên grille PO (trung bình rồi lấy mức gần nhất, hoà lấy cao), lệch quá một mức (A1: quá 1 điểm) hoặc tổng quá 3 thì lượt 3 trung vị, `cham_doi.chua_chac`; lượt 1 trả `loi` (lọc bằng `locLoi` trên bản chép, bỏ chính tả/dấu câu), vào hồ sơ lỗi (tab Tiến bộ VIP đổi tên « Lỗi hay mắc », ví dụ có nhãn « bài nói »). Khiếu nại phần nói: bảng `po_khieu_nai` (khoá attempt_id), RPC `gui_khieu_nai_po`, `ds_khieu_nai_po`, `xu_ly_khieu_nai_po` (kiểm bằng `_thang_po`), chung hàng đợi `/professeur/khieu-nai-diem` (giáo viên nghe bản ghi qua signed URL); « Đã chấm lại » ghi `po_cham.nguon = giao_vien` và `luu_po_tu_cham` từ chối tự chấm đè (DA_CO_DIEM_GIAO_VIEN). Phải `db push` (198) và deploy lại `cham-po`.
- **Thi thử trong vỏ app + TCF Canada — 09/11** (theo chủ dự án; `shared/tcfCanada.js`, `screens/exam/TcfCanada.jsx`, `npm run check:tcf`). Thanh bên có nhóm « Thi thử » với hai mục: DELF-DALF (`/etudiant/examen`) và TCF Canada (`/etudiant/tcf-canada`), cả hai TRONG vỏ app; lúc ĐANG làm bài, ExamMode portal phần thi ra body thành lớp phủ kín màn hình (`#mcf-phong-thi`, `data-che-do-thi`), nên cuộn về đầu bài phải qua `cuonLenDau()` chứ không `window.scrollTo`. Đề TCF là đề thi thử thường có `level = 'TCF'` (cột level không ràng buộc, mã phần vẫn CO/CE/PE/PO, KHÔNG migration); `EXAM_STRUCTURE.TCF` mang thời lượng thật (35/60/60/12 phút) và thang 699/699/20/20; trang DELF lọc bỏ, trang TCF chỉ hiện level này; trình soạn đề có nút « TCF Canada » và ẩn tab thang chấm. Kết quả TCF (`KetQuaTCF`): Nghe, Đọc là điểm ƯỚC LƯỢNG (theo chủ dự án, màn hình KHÔNG ghi chữ « ước lượng » nữa) (câu sau nặng hơn, 3/9/15/21/26/33 điểm cho sáu mức, cộng 699; đề ít hơn 39 câu thì trải theo tỉ lệ) + NCLC theo bảng IRCC (canada.ca, đọc 09/11/2026); Viết, Nói CHƯA chấm theo thang TCF (cham-pe, cham-po, `_thang_po` chỉ biết DELF), màn hình nói thẳng. Chưa có đề TCF nào. `/etudiant/resultats` vẫn tính đề TCF theo kiểu DELF.
- **TCF tout public (« TCF Pháp ») — 10/11** (theo chủ dự án; migration 199, `TcfPhap` trong `screens/exam/TcfCanada.jsx`, `/etudiant/tcf-phap`). Đề có `level = 'TCF_TP'`; `EXAM_STRUCTURE.TCF_TP` theo trang FEI (cập nhật cho đợt 01/09/2026): Nghe 29 câu / 25′, **Maîtrise des structures de la langue 18 câu / 15′ (mã phần MS, migration 199 mở `exam_sections_code_check`)**, Đọc 29 câu / 45′ bắt buộc; Viết 3 bài / 60′, Nói 3 phần / 12′ tự chọn. `LA_TCF` nay đúng cho cả TCF và TCF_TP; `loaiDe(level)` chọn trang (delf | tcf | tcf_tp), `tenKyThi(level)` cho tiêu đề tờ đề và trình soạn đề. Kết quả: ba bài trắc nghiệm ra điểm ước lượng /699 (cùng `diemUocLuongTCF`) + trình độ CECRL theo bảng France Compétences RS 6460 (`capTcfTP`: A1 từ 101, Viết/Nói A1 = 1/20); KHÔNG tính « điểm chung QCM » vì FEI không công bố trọng số. Khối đầu màu tím (DELF xanh, Canada đỏ). Viết, Nói chưa chấm theo thang TCF. Chưa có đề. Phải `db push` (199) trước khi soạn đề có bài MS.
- **Học từ vựng theo chủ đề — 10/11** (theo chủ dự án; `content/tuVung/index.js`, `screens/student/TuVung.jsx` + `hinhTuVung.jsx`, `/etudiant/tu-vung(/:ma)`, tab « Từ vựng » của mục Học tập, `npm run check:tuvung`). 10 chủ đề A1 + 7 chủ đề A2 (11/11: quần áo, nghề nghiệp, bếp, du lịch, thiên nhiên, mua sắm, đồ công nghệ) + 6 chủ đề B1 (11/11: bệnh viện, môi trường, văn phòng, thể thao, văn hoá, giao thông) + 6 chủ đề B2 (11/11: khoa học, kinh tế, đời sống công dân, truyền thông, y học, đô thị), + 6 chủ đề C1 (11/11: tư pháp, thiên tai, nghệ thuật, công nghệ số, năng lượng, ẩm thực; từ không có hình trong bộ « color » thì THAY từ, ví dụ huître → crevette, vitrail → statue), + 6 chủ đề C2 (11/11: hàng hải, thiên văn, khảo cổ, tài chính, nông nghiệp, thời trang cao cấp), C1 và C2 là THUẬT NGỮ, CỤM TỪ chuyên ngành (11/11, chủ dự án: « C1 C2 phải là terminologie »: « la présomption d'innocence », « la fabrication additive », « la cessation de paiements »…), không phải danh từ đồ vật; hình Icons8 minh hoạ khái niệm, từ không trùng giữa các trình độ, × 10 từ có hình, danh sách chia theo trình độ (`CAP_TU_VUNG`); 11/11 làm lại giao diện có chuyển động (thanh chọn trình độ, thẻ chủ đề màu xếp quạt, trang chủ đề chia ba bước có vệt trượt; KHÔNG dùng hiệu ứng thoát AnimatePresence cho lưới chủ đề vì thẻ thoát dở nằm lại khi tab ngừng vẽ); mỗi chủ đề HỌC TRƯỚC, LÀM BÀI SAU (11/11, chủ dự án: « đã học đâu mà cho làm thẻ »): bước Học từ hiện ĐỦ hình, từ, giống, nghĩa, ví dụ (đã BỎ thẻ lật vì thẻ lật giấu từ, là kiểm tra chứ chưa phải học); Ghép hình và Luyện tập KHOÁ tới khi xem hết các từ (hoặc chủ đề đã có điểm, hoặc đã học xong trên máy này: localStorage `mcf-tv-da-hoc`, chỉ là tiện lợi, không phải hàng rào); nút « làm bài tập » không disabled mà đưa tới từ chưa xem → ghép hình với từ (pháo giấy khi xong) → bài luyện 16 câu TỰ SINH (`taoBaiTap`: chọn hình, chọn từ, chọn mạo từ, gõ từ; gõ thì dấu tính, « oe » nhận cho « œ »). Tiến độ lưu ở `bai_hoc_ket_qua` với mã `tv-…` qua `ghi_bai_hoc` (chung với Học ngữ pháp, KHÔNG migration). Nghe là giọng đọc của trình duyệt (speechSynthesis fr-FR), không phải audio thu sẵn. HÌNH: Icons8 bộ « color », id ở `HINH_ICONS8`, khoá bộ ở `icons8.json` (gốc dự án; thêm từ thì tìm trong ĐÚNG bộ này, id lấy từ công cụ tìm của Icons8 chứ không tự đặt), tải qua img.icons8.com, hỏng thì lùi về icon lucide (`tu.icon`); bản miễn phí đòi link nguồn, nhưng 11/11 chủ dự án yêu cầu BỎ dòng chữ ghi nguồn trên trang (vẫn dùng hình): điều kiện giấy phép là việc của chủ dự án với Icons8. Chưa xác nhận từng hình thuộc bộ miễn phí hay cần gói trả phí của Icons8. Plugin Icons8 cài ở phạm vi người dùng (`claude plugin install icons8@icons8`); phiên không có công cụ MCP thì gọi được qua `claude -p … --allowedTools mcp__plugin_icons8_icons8mcp__search_icons`.
- **Nói theo trong Học từ — 11/11** (theo chủ dự án; `screens/student/noiTuVung.jsx`). Dưới thẻ học: nói TỪ (kèm mạo từ) rồi CÂU VÍ DỤ; đạt hoặc « Bỏ qua » cả hai thì từ mới tính là đã học (mở Ghép hình, Luyện tập). Nhận giọng bằng Web Speech API của trình duyệt (fr-FR, miễn phí, KHÔNG dùng cham-phat-am vì một chủ đề tới 22 lượt, quá hạn mức 20/ngày); chấm bằng soCau (không dấu, gần theo âm), từ ≥ 70 % (được nuốt mạo từ; từ 10/12 còn so gần đúng theo âm bằng `supabase/functions/_shared/giongAm.js`, Levenshtein trên chuỗi âm thô, nên « neuf » cho « œuf » vẫn đạt), câu ≥ 70 % số từ (từ 10/12 mỗi từ khớp khi giống theo âm từ 70 %, `soCauGan`, KHÔNG cần đúng thứ tự: từ nào nói đúng thì xanh từ đó, từ nói thêm không trừ; còn so mỗi từ, gộp với « l' » « d' » đứng trước, như ĐOẠN CON của cả chuỗi âm câu nghe được (chuỗi từ 4 âm), vì máy hay cắt « d'engrais » thành « de grès »; « é è ê » không bị bỏ như đuôi câm; cụm nhiều từ của thẻ từ cũng chấm thêm bằng soCauGan); từ đã xanh thì GIỮ xanh suốt lượt nói và qua các lần « Nói lại » của cùng thẻ (`giuXanh`, điểm tính lại theo số từ xanh sau khi gộp); nhận giọng `continuous` + tự dừng sau 1,8 s (từ) / 2,5 s (câu) im lặng, vì thuật ngữ C1, C2 hay bị chốt giữa chừng khi học sinh ngập ngừng; không hiện điểm, chỉ tô màu từng từ. « Không tiện nói lúc này » tắt cho mọi chủ đề trên máy (localStorage `mcf-tv-tat-noi`), có nút bật lại. Trình duyệt không có bộ nhận giọng (Firefox) thì học như cũ. Chrome gửi tiếng nói tới máy chủ Google để nhận dạng.
- **Đọc C1 Đề 1 soạn lại + câu trả lời ngắn AI chấm — 12/11** (theo chủ dự án; lô 43, `scripts/nhap/lo43_c1_de1_doc.mjs` → migration 201). Khung theo đề mẫu chủ dự án gửi (KHÔNG chép nội dung): phỏng vấn tưởng tượng ~2 050 từ về nỗi sợ buồn chán, 12 câu = 14 dòng, 25 điểm (`heSo` nửa điểm): QCM 1–4 và 11, Vrai/Faux có trích dẫn (câu 6 ba ý, 8, 12; chấm theo lựa chọn như mọi đề B2/C1), 4 câu trả lời ngắn loại MỚI `court`. `court`: đáp án mẫu `model` + ý bắt buộc `answers` nằm ở answer_key; Edge Function `grade` gom mọi câu court của bài, gọi AI MỘT lần (model `gpt-6-luna`, đổi bằng `CE_AI_MODEL`, khoá OPENAI_API_KEY như cham-pe, KHÔNG trừ hạn mức AI của học sinh), điểm từng câu 0..heSo nửa điểm; AI hỏng thì câu đó `graded:false` và không tính vào tổng; bỏ trống = 0 không gọi AI. Màn thi hiện ô 3 dòng (ExamMode). Bài cũ `nhapmuqwmabz00p` giữ nguyên, migration chỉ đổi exam_sections phần CE của Đề 1. Builder giáo viên CHƯA biết loại `court` (đừng mở bài này trong Builder rồi lưu). Cùng ngày: `grade` lưu điểm + nhận xét câu court vào answers (score/max_score theo ĐIỂM, feedback = JSON {loai, nhan_xet, mau, giai_thich}; UPDATE riêng từng câu, không nhét vào upsert vì sẽ ghi null đè điểm bài viết), trang Kết quả thi hiện ở khung thu gọn « Nhận xét AI cho các câu trả lời ngắn » (`NhanXetCauNgan.jsx`, đọc qua `examResults.js` → `section.cauNgan`; không cộng điểm lần nữa). Lượt thi trước lần deploy này không có nhận xét.
- **Đề TCF đầu tiên — 14/11** (theo chủ dự án; lô 44, `scripts/nhap/lo44_tcf_{chung,ca,tp,de_moi}.mjs` → migration 202 + 203). Khung theo tài liệu đề TCF Canada chủ dự án gửi (OneDrive « TCF TP »: 32 Đọc, 28 Nghe, Viết/Nói theo tháng), KHÔNG chép nội dung. Hai đề NHÁP: « TCF Canada · Đề 1 » (Nghe 39, Đọc 39, mức 4/6/9/10/6/4) và « TCF Pháp · Đề 1 » (Nghe 29, Cấu trúc 18, Đọc 29, mức 3/5/7/7/5/2 theo tỉ lệ của 39); Viết 3 tâche (60–120, 120–150, 120–180 từ, tâche 3 hai tài liệu), Nói 3 tâche (bốc thăm tâche 2 và 3, chuẩn bị 2 phút). MỖI CÂU có ngữ liệu riêng trong payload: `q.doc` (HTML tài liệu đọc), `q.anh` (hình câu tả tranh, Icons8 bộ « cherry » miễn phí), `q.audio` (đoạn nghe riêng của câu, `nghe/tcf-<ca|tp>-de1-co-NN.mp3`, OpenAI TTS); ExamMode dựng ba thứ đó trên đầu câu, audio phát MỘT lần (`AudioGioiHan gon`, questionId = id câu; migration 202 cho `exam_play_audio` trả 1 lượt khi câu có `payload.audio`). Câu tả tranh và câu « 4 lời đáp » KHÔNG in lựa chọn (options rỗng, chỉ nghe), như đề thật. Lời chép audio ở `model` (answer_key); `doan` (kịch bản TTS) bị gỡ trước toRows, máy dựng ném lỗi nếu lọt vào payload. Nhãn điểm từng câu của đề TCF là 3/9/15/21/26/33 pt theo vị trí. Đề tạo ở dạng NHÁP, chủ dự án duyệt rồi migration 204 công khai (bỏ « [NHÁP] », chi_vip false). Tờ đề TCF KHÁC DELF (14/11, chủ dự án, theo bản PDF luyện thi): đầu trang « TCF CANADA – COMPRÉHENSION ORALE », không ô số phần, không « EXERCICE »; mỗi câu một hàng kẻ khung (`cauTCF` trong PhanThi, gọi như HÀM để bộ phát không bị gỡ): ô trái « Question N : (Xpt) » + nút nghe NHỎ (`AudioGioiHan nho`) + tài liệu/hình, ô phải câu hỏi + A–D dọc; câu chỉ nghe là một hàng, A–D ngang. Xem thử: /preview.html → « Một phần thi TCF ».
- **AI chấm Viết, Nói TCF — 14/11** (theo chủ dự án; Edge Function `cham-tcf`, luật ở `_shared/chamTcf.js`, `npm run check:chamtcf`, migration 205). Nguồn đọc 14/11 trên france-education-international.fr (trang « Évaluation des épreuves du TCF » và « TCF - Canada »): hai người chấm độc lập mù đôi, lệch lớn thì người thứ ba; tiêu chí ba nhóm linguistique / pragmatique / sociolinguistique (EE: lexique, grammaire, orthographe, élaboration des phrases, cohérence, développement thématique, adéquation; EO thêm aisance, prononciation, fluidité, interaction). Thang /20 ↔ CECRL lấy bảng France Compétences đã có (`CECRL_TCF_TP.NOTE`), NCLC bảng IRCC; check:chamtcf canh hai bản khớp nhau. FEI KHÔNG công bố trọng số, nên AI cho mức từng tâche + mức tổng + MỘT điểm /20 nằm trong khoảng của mức tổng (lệch khoảng thì lượt đó bị bỏ, không kẹp); hai giám khảo AI song song, lệch > 2 thì lượt 3 trung vị. Viết: đọc 3 câu open từ answers, máy đếm từ từng tâche (60–120, 120–150, 120–180). Nói: bản ghi mới nhất trong bai-noi, whisper-1 + đo trôi chảy (mốc B1), đề đã bốc ở `tcf_cham.de_boc` (ket_thuc_po ghi cho đề TCF). Bảng `tcf_cham` (khoá attempt_id): học sinh chỉ đọc dòng mình, giáo viên đọc hết, KHÔNG ai ghi qua API. 6 lượt chấm mới / 24 giờ (VIP qua tranVip), chấm rồi thì trả lại không tốn lượt. Giao diện `NhanXetTCF.jsx`: màn kết quả ngay sau thi (KetQuaTCF, attemptId đi trong `ketQua`) và trang Kết quả thi (`section.laTcf`, `tcfCham`; ExamResults KHÔNG gọi cham-pe cho đề TCF). Phải `db push` (205) và deploy `cham-tcf`.
- **Xem lại bài thi — 14/11** (theo chủ dự án; migration 207, Edge Function `giai-thich-cau`, `screens/exam/XemLaiBaiThi.jsx`, `shared/xemLaiThi.js`). Mọi đề thi thử (DELF, DALF, TCF): nút « Xem lại bài thi » ở màn kết quả ngay sau khi thi (KetQua, KetQuaTCF; `ketQua[].attemptIds` = mọi lượt làm của phần) và ở từng buổi thi trong trang Kết quả thi (`sitting.attemptIds`). RPC `xem_lai_bai_thi(p_attempts)` (security definer) chỉ trả lượt ĐÃ NỘP, mode exam, của chính người gọi: câu hỏi + answer_key + explanation + answers (raw, correct, score, feedback); bỏ phần PE/PO và câu open/formulaire, KHÔNG trả evidence. Mỗi câu: phương án tô xanh (đáp án đúng) / đỏ (bạn chọn sai), Bỏ trống, « Vì sao » = lời giải có sẵn của đề (vf: câu cần trích), lời chép audio (câu TCF có `payload.audio`), câu court kèm điểm + nhận xét AI. Cùng ngày (chủ dự án): câu chọn/điền KHÔNG dùng AI, chỉ lời giải CỐ ĐỊNH của đề + dòng « Bạn chọn X, đáp án đúng là Y »; AI chỉ cho phần phải tự viết/nói (court, PE, PO). Edge Function `giai-thich-cau` đã GỠ khỏi repo (nếu đã deploy thì xoá được bằng `npx supabase functions delete giai-thich-cau`). Migration 208 viết lời giải cho 6 câu đề thi đang trống; còn 15 câu của hai bài Nghe B1 audio thật (mrenas8c46ri1l, mrhfrmeh70pewi) chưa có lời chép nên chưa có lời giải. Ô « Chỉ xem câu sai và bỏ trống »; KHÔNG hiện số câu đúng/sai. Xem thử: /preview.html → « Xem lại bài thi » (prop `duLieu`). Phải `db push` (207, 208).
- **Câu điền từ phải suy ra được đáp án — 25/12** (chủ dự án: « câu này không có ngữ cảnh sao mà biết được »; migration 322 + `scripts/giao-trinh/nguon/`). Câu từ vựng mà câu văn chưa đủ để ra đúng một từ thì thêm nghĩa tiếng Việt trong ngoặc sau chỗ trống, « ___ . (quầy bán vé) ». Nhiều từ cùng đúng thì nhận hết trong `accepted` (du|un, drôle|amusant). Soạn câu mới cũng theo vậy.
- **Tên trên chứng nhận chỉ điền một lần — 25/12** (chủ dự án: « với từng loại cert chỉ được điền tên đúng 1 lần thôi, không điền tên với từ ngữ không phù hợp »; `screens/giaoTrinh/TenChungNhan.jsx`, `shared/tenChungNhan.js`, migration **323**). Áp cho chứng nhận từng chủ đề (bảng `ten_chung_nhan`, RPC `chot_ten_chung_nhan`) và cả cấp A1 (`chung_nhan`, `cap_chung_nhan` không còn ghi đè tên). Xác nhận hai bước, sau đó khoá; tên chưa chốt không hiện lên tờ giấy và không tải được chứng nhận. Danh sách từ cấm nằm ở HAI nơi phải giống nhau (check:tenchungnhan so); so theo từ trọn vẹn, giữ dấu, để không chặn oan tên thật. Học sinh gõ sai tên thì quản trị sửa bằng SQL. Cùng ngày: khung « Bạn làm được tới đâu? » bỏ icon sao và dòng « Đã lưu » (vẫn báo khi lưu hỏng).
- **Khung viết theo trình độ và loại đề — 25/12** (chủ dự án: « bài tập ở trình độ nào thì xuất hiện khung tương ứng… có bao nhiêu loại đề viết thì bằng đấy khung »; `shared/khungViet.js` = luật, `screens/practice/khungVietMau.jsx` = nội dung, `VietTheoKhung.jsx` = giao diện giấy thi, lề đỏ + `.mcf-dong-ke`). Khung chọn theo lời đề, câu của đề xét trước hướng dẫn; ô « Dạng bài » chỉ liệt kê khung của trình độ đó. Khung theo dòng (câu, câu hỏi, hội thoại, phiếu) lấy số dòng và tên dòng trong đề. Đề viết lại câu, nối câu trả null = không có khung. Thêm loại đề mới: thêm mã vào KHUNG_THEO_CAP, luật, nội dung, ca trong check:exam. Xem thử: preview `/etudiant/luyen-cap` + `&viet=1…5`. Cùng ngày: cột trả lời của ManDoc là tờ giấy trắng trải HẾT nửa phải, không thẻ bo góc, không max-w.
- **Phần trả lời kiểu tờ đề — 25/12** (chủ dự án: « nhìn sao cho học thuật mà vẫn đẹp »; `screens/practice/DongCau.jsx`, `OTraLoi.jsx`, `HangChon` và `ThanhDau` ở ManDoc.jsx). Dùng chung cho Luyện tập, Giáo trình (`PracticeWorkspace`) và bài được giao (`Taking`). Câu cùng dạng nằm chung một tờ giấy do ManDoc dựng, ngăn bằng gạch mảnh: thẻ câu KHÔNG tự vẽ khung. Câu điền có đúng một « ___ » thì gõ ngay trong câu, còn lại gõ ở dòng kẻ bên dưới. Đã chấm: chữ sai gạch ngang, đáp án đúng ghi ngay cạnh (chỉ câu sai). Một thanh ký tự có dấu cho cả nhóm câu điền (cờ `dau` của `cau`), không lặp ở từng câu. Phương án là chữ cái trong vòng tròn, phương án ngắn xếp cột (`luoiChon`). check:dapan canh.
- **Mừng nộp xong bài Giáo trình — 25/12** (`screens/practice/MungHoanThanh.jsx`, mở trong `PracticeWorkspace` khi có prop `mungXong`; chỉ bài mở từ Giáo trình truyền prop này). Lớp phủ màu kỹ năng toả từ góc nút nộp, vòng điểm chạy đầy quanh Léon, dấu hạng, XP, pháo giấy; tự đóng sau 3,4 giây, bấm hay nhấn phím là bỏ qua. Dưới 70% không pháo giấy, không dấu hạng. Giảm chuyển động thì không hiện. Xem thử: `/etudiant/mung-bai` (check:exam canh).
- **Mừng mốc chuỗi ngày học — 14/11** (theo chủ dự án; `screens/dashboard/MungChuoi.jsx`, gắn ở StreakWidget). Mốc 3, 10, 30, 100 rồi mỗi 100 ngày (`laMocChuoi`, `mocGanNhat`). Lớp phủ tối: tia sáng xoay (`mcf-tia-xoay`), ngọn lửa SVG tự vẽ bật lên rồi « thở », dải băng số ngày đếm lên, lấp lánh, pháo giấy rơi (`mcf-giay-roi`), âm `thang`; màu theo mốc (3 cam, 10 hồng đỏ, 30 xanh, 100 tím, 200 vàng, 300 hồng tím, từ 400 xoay vòng); giảm chuyển động thì đứng yên, không pháo giấy. Mỗi mốc mừng MỘT lần trong một chuỗi trên mỗi máy (localStorage `mcf-mung-chuoi` {moc, ngay}; chuỗi đứt rồi lên lại thì mừng lại), chỉ khi vừa qua mốc ≤ 3 ngày; chỉ với số thật từ máy chủ, không với fixture. Thanh tiến độ trong ô chuỗi vẫn theo mốc THƯỞNG XP 7/30/100 (migration 117), khác danh sách mốc mừng. Xem thử: /preview.html → « Mừng mốc chuỗi ». Cùng ngày (lần 2): thanh tiến độ ô chuỗi CHẠY THEO mốc mừng (`mocKeTiep`, `mocGanNhat` ở `shared/anhChuoi.js`), thưởng XP 7/30/100 vẫn ở máy chủ; ngọn lửa BA LỚP (`NgonLua`; lần 3: đường cong trơn, mỗi lớp ba dáng `LUA_*_DANG` cùng số lệnh vẽ, BIẾN HÌNH `d` đứng → nghiêng phải → nghiêng trái theo nhịp lẻ 3,2/2,4/1,7 giây, mép nhoè nhẹ; dáng [0] dùng cho ảnh story) lay lệch nhịp + quầng sáng thở + tàn lửa bay (`mcf-tan-lua`); âm mới `mungChuoi` trong amThanh.js (vút lên, bùng trầm, chuông arpeggio, hợp âm, lấp lánh, qua nén + vang tổng hợp; `_amThu` để render thử vào OfflineAudioContext). (27/12: phần ảnh story sau đây đã THAY bằng thẻ chia sẻ dùng chung, `taoAnhChuoi` không còn; `anhChuoi.js` chỉ giữ ngọn lửa và mốc.) Ảnh STORY 1080 × 1920 vẽ bằng canvas ngay trên máy (`taoAnhChuoi(so, ten)`: tên học sinh ở đầu ảnh, lửa + dải băng cùng màu mốc, Léon `tuyet-voi.webp` + « FRACILE · fracile.vn » ở chân); `NutChiaSeChuoi` (lớp phủ + ô chuỗi trang chủ): « Chia sẻ story » dùng Web Share API kèm tệp (điện thoại mở bảng chia sẻ có Instagram/Facebook), máy không hỗ trợ thì tải ảnh về; « Lưu ảnh » tải `fracile-chuoi-<n>-ngay.png`. Không gửi gì lên máy chủ.
- **35 bài Nghe B2 — 14/11** (lô 45, migration 209; nội dung `scripts/nhap/lo45_nghe_b2_a.mjs` (CO-1, CO-2) + `_b.mjs` (CO-3 đến CO-5), máy dựng `lo45_nghe_b2.mjs`): các dòng « Cần soạn » của B2-CO trong Excel, trừ hai bài thi thu nhỏ. 7 miễn phí, 28 VIP, 221 câu, id tiền tố `b2co`, audio `nghe/b2-*.mp3`. Mọi câu QCM A/B/C theo khung đề DELF B2 (quy định 04/11), không có câu điền. Cùng migration nạp `loi_nghe` (lời + phân tích) cho cả 35 bài. B2-CO-2 « hiểu sau một lần nghe » chỉ dặn trong đề bài: màn luyện tập chưa có cơ chế giới hạn lượt phát. Phương án nhiễu đã viết lại để đáp án đúng không thường là câu dài nhất (còn 25 %, dưới mức ngẫu nhiên 33 %).
- **32 bài Đọc B2 — 14/11** (lô 46, migration 210; nội dung `scripts/nhap/lo46_doc_b2_a.mjs` (CE-1), `_b.mjs` (CE-2, CE-3), `_c.mjs` (CE-4, CE-5), máy dựng `lo46_doc_b2.mjs`): các dòng « Cần soạn » của B2-CE trong Excel, trừ hai bài thi thu nhỏ. 8 miễn phí, 24 VIP, 246 câu, id tiền tố `b2ce`. Mọi câu QCM A/B/C theo khung đề DELF B2; B2-CE-3 ghép ý kiến diễn đàn như bài 3 của đề: BA người (kế hoạch ghi « bốn ý kiến » nhưng giữ đúng khung đề), phương án là tên người, giữ thứ tự. B2-CE-5 (canh 60 phút) có `time_limit` 40/20/60/60: màn làm bài đếm ngược và tự nộp khi hết giờ; bài nhiều văn bản ghép vào một readingText, câu hỏi mở đầu « Texte 1. »… Phương án nhiễu viết lại để đáp án đúng là câu dài nhất chỉ còn 19 %.
- **25 bài Viết B2 — 15/11** (lô 47, migration 211; nội dung `scripts/nhap/lo47_viet_b2_a.mjs` (PE-1, PE-2) + `_b.mjs` (PE-3 đến PE-5), máy dựng `lo47_viet_b2.mjs`): các dòng « Cần soạn » của B2-PE, trừ hai bài thi thu nhỏ. 4 miễn phí, 21 VIP, 104 câu, id tiền tố `b2pe`. Viết tự do là `open` có bài mẫu (máy dựng đếm từ theo `toi`; bài trọn vẹn từ 250 từ, có `time_limit` 60), nộp xong AI tự chấm như mọi câu viết ở Luyện tập. Phân tích đề, giọng văn, liên kết, cấu trúc phức có QCM, điền từ (máy dựng từ chối câu hai ô trống), xếp thứ tự. Số liệu trong bài « quotas » ghi rõ là hư cấu. Trong lời giải, « » chỉ dùng để TRÍCH văn bản; dạng ngữ pháp đặt trong “ ”.
- **26 bài Nói B2 — 15/11** (lô 48, migration 212; nội dung `scripts/nhap/lo48_noi_b2_a.mjs` (PO-1, PO-2), `_b.mjs` (PO-3), `_c.mjs` (PO-4), máy dựng `lo48_noi_b2.mjs`): các dòng « Cần soạn » của B2-PO, trừ hai bài thi thu nhỏ. 10 miễn phí, 16 VIP, 65 câu, id tiền tố `b2po`. Theo đề DELF B2: PO-1 (rút vấn đề) và PO-2 (dàn ý) là 30 phút CHUẨN BỊ nên viết (`ghiAm: false`, có QCM; ba bài chốt có `time_limit` 5/30/30); PO-3 độc thoại từ một tài liệu ngắn (bài mẫu 180 đến 260 từ), PO-4 tranh luận: mỗi câu là một lượt phản biện của giám khảo, đều `meta.ghiAm`. KHÔNG có audio câu hỏi (token TTS trong scratchpad đã mất; lượt lời giám khảo viết trên đề). Máy dựng từ chối time_limit ở bài ghi âm (tự nộp giữa lúc ghi) và QCM trong bài ghi âm.
- **Phần tranh luận trong thi thử Nói B2 và C1 — 15/11** (lô 49, migration 213, dữ liệu `scripts/nhap/lo49_hoi_lai.mjs`): mỗi chủ đề bốc thăm có `meta.bocTham.phan[].sujets[].hoiLai` (B2: 15 chủ đề dùng chung cho 6 đề, 5 câu; C1: 12 chủ đề, 6 câu). `BocThamNoi` thêm bước 4 sau phần độc thoại: câu hỏi giám khảo hiện lần lượt bằng chữ (`st.tl`), mỗi câu một bộ ghi `GhiAmBaiNoi gon nhanXet={false}` (tệp `<exercise>__ctl<n>-…`, B2 180 s, C1 240 s). `cham-po` lấy câu hỏi từ đề trên máy chủ, chép lời từng câu trả lời, chấm `monologue`/`expose` trên độc thoại và `interaction`/`entretien` trên tranh luận, lưu `ai_goi_y.tranh_luan`; chủ đề không có `hoiLai` thì chấm như cũ. Giáo viên sửa câu hỏi ở SoanBocTham (B2, C1, mỗi dòng một câu).
- **PvP cho mọi trò chơi nhanh — 15/11** (theo chủ dự án; migration 214, `shared/troChoiDau.js`, `shared/ngauNhien.js`, `screens/student/DauTroChoi.jsx`). Thách đấu KHÔNG đồng thời, cùng đề: ở màn chọn của mỗi trò chọn « Thách bạn bè » + một người mình theo dõi → chơi với hạt giống mới (`hatMoi`, `datHat`) → nộp điểm thì `tao_dau_tro_choi` mới tạo dòng `tro_choi_dau` và gửi thông báo loại `tro_choi_dau` (CHECK của notifications đã nới); đối thủ mở `/etudiant/tro-choi/<trò>?dau=<id>`, mức + cách chơi bị khoá theo trận, chơi đúng hạt giống, `nop_dau_tro_choi` một lần; điểm cao hơn thắng, bằng điểm thì đúng nhiều hơn. MỌI trò dùng `ngauNhien()` thay `Math.random()` (thêm trò mới cũng phải vậy, không thì hai bên khác đề); dữ liệu phải sắp cố định TRƯỚC khi xáo (`docTuVung` sắp theo chữ, `docCauNghe` order id). Thám tử, Phiên toà: người thách tự chọn vụ, `onXong` trả `kieu: id vụ` → cột `vu`, đối thủ vào thẳng vụ đó (Phiên toà ẩn vụ kháng cáo trong ván đấu); Thám tử thua thì nộp 0 điểm. Một năm ở Paris: ván đấu là MỘT tháng chơi từ đầu, không đọc/ghi ván đã lưu. Đố vui: Tour mới, không ghi ván dở. Điểm do trình duyệt báo (máy chủ chỉ chặn giá trị vô lý); 30 lời thách / 24 giờ. Sảnh có khối « Đấu trường » (đến lượt bạn, đang chờ, kết quả). 23/12: « đang chờ » và « kết quả » là danh sách gọn một dòng mỗi trận, ba dòng đầu, « Xem thêm » mới mở hết (`NhomGon`, `DongGon`). « Đấu Flashcard » = Thách đấu cũ (chấm ở máy chủ), chuyển sang nhóm Ôn luyện cạnh Flashcard. Xem thử: /preview.html → « Sảnh trò chơi » (prop `dauMau`). Phải `db push` (214).
- **Luyện thi TCF: Nghe, Đọc, Viết, Nói đợt 1 — 16/11** (cây `content/luyenTap/kyNangTCF.js`, cap `TCF`). Nghe: lô 50 (`scripts/nhap/lo50_nghe_tcf*.mjs`), ĐỦ kế hoạch: 26 bài 169 câu (đợt 2 ở phần D, E, nối cuối danh sách để id đợt 1 giữ nguyên; 8 miễn phí, 18 VIP; khoảng 40 500 ký tự TTS), mỗi câu một audio `q.audio` phát MỘT lần trước khi nộp (`NgheMotLan.jsx`), máy dựng cần `TTS_ADMIN_TOKEN` rồi mới ghi migration. Đọc: lô 51 (`scripts/nhap/lo51_doc_tcf*.mjs`, không cần token), ĐỦ kế hoạch 26 bài 158 câu: 9 bài đợt 1 ở migration **215** (đã chạy; máy dựng sinh lại y hệt, hạt trộn HAT giữ nguyên) + 17 bài đợt 2 (phần D, E, hạt riêng HAT2, toàn VIP) ở **218**, mỗi câu một tài liệu `q.doc` (HTML) mà PracticeHub dựng dưới câu hỏi. Cả hai: CE/CO-1 đến 4 mỗi kỹ năng 2 bài, kỹ năng 5 là mini-test 12 câu có giới hạn giờ (Nghe 11 phút, Đọc 18 phút); 8 miễn phí, 1 VIP (bài 2 của kỹ năng 4). Máy dựng Đọc kiểm cả tỉ lệ đáp án đúng là phương án dài nhất (≤ 40 %, hiện 24 %). Viết: lô 52 (`scripts/nhap/lo52_viet_tcf*.mjs` → migration **216**), ĐỦ kế hoạch 21 bài (đợt 2 ở `_noi_dung_2.mjs`, hạt trộn riêng HAT2, 14 bài VIP); khuôn: PE-1..3 (QCM phân tích đề + MỘT câu open mang `payload.tache` và `payload.taiLieu` = đề đầy đủ cho AI), PE-4 ba câu open (đề ở `q.doc`, 60 phút). Nộp xong PracticeHub (`LA_VIET_TCF`) KHÔNG gọi cham-pe (thang DELF, sẽ báo SAI_TRINH_DO với level TCF) mà gọi `cham-tcf` chế độ `luyenTap` (attempt luyện tập đã nộp, kyNang TCF-PE): chỉ chấm các tâche bài có (`chiTache` trong lời nhắc), ghi `tcf_cham` như đề thi, chung hạn mức 6/24 giờ; kèm bài mẫu qua get_model_answer. Phải deploy lại `cham-tcf`. Nghe tự lấy số migration lớn nhất + 1 lúc chạy (luôn đứng cuối, không lùi số).
Nói: lô 53 (`scripts/nhap/lo53_noi_tcf*.mjs` → migration **217**), ĐỦ kế hoạch 17 bài `meta.ghiAm` (5/6/6; đợt 2 ở `_noi_dung_2.mjs`, 11 bài VIP), 66 lượt ghi âm; một tâche chia thành nhiều lượt ghi âm (PO-1: 6 câu hỏi giám khảo; PO-2, PO-3: 3 bước), mỗi câu có `payload.giay` (thời lượng tối đa, PracticeHub đọc `q.giay`, mặc định 120) và câu mẫu ở answer_key. `nhan-xet-noi` có lời nhắc riêng khi bài level TCF/TCF_TP (tiêu chí TCF, ước lượng mức CECRL trong tong_quat, trôi chảy theo mốc B1): phải deploy lại. Không có audio câu hỏi (chưa có token TTS lúc soạn).
- **Cửa chọn kỳ thi ở Luyện thi — 16/11** (theo chủ dự án; `screens/practice/ChonKyThi.jsx`). Học sinh mới vào `/etudiant/entrainement` chỉ thấy HAI ô lớn: trái DELF · DALF (sáu tấm bằng xoè quạt), phải TCF (sáu cột cao dần); chọn rồi mới hiện thanh tab + cây kỹ năng. Trạng thái `kyThi` ở PracticeHub, KHÔNG nhớ qua lần vào sau (mỗi lần mở mục lại ở cửa chọn; nhãn « Lần trước bạn ở đây » đọc từ `mcf-luyen-cap`). Trong cây, thanh chuyển DELF/TCF cũ thay bằng nút « Đổi kỳ thi » (`onDoiKyThi`). Chuyển động bằng variants framer-motion của ô cha (an, hien, re), không dùng hiệu ứng thoát. Hai id của tour XP (`tour-xp-grid`, `tour-xp-start`) nằm trên cửa chọn. Giáo viên không qua cửa này.
- **Flashcard vào Học tập + sảnh Trò chơi làm lại — 16/11** (theo chủ dự án). « Flashcard của tôi » rút gọn thành « Flashcard », rời thanh bên, thành một TAB của Học tập (`HocTapTab.jsx`; route `/etudiant/the-cua-toi` giữ nguyên, `BoTheApp` trang `cua-toi` dựng thanh tab; khoá i18n `nav.myCards` còn đó nhưng không mục nào dùng). Sảnh Trò chơi (`SanhTro` trong `TroChoiNhanh.jsx`): thôi xếp 12 thẻ màu cùng cỡ theo năm nhóm; ba trò có ảnh Léon (`x.leon`) lên khối « Phiêu lưu cùng Léon » kiểu áp phích (một to hai nhỏ), các trò còn lại là thẻ nền trắng gọn ở « Chơi nhanh », lọc theo kỹ năng bằng dải nút (lưới dựng lại bằng `key`, không hiệu ứng thoát). Mô tả một dòng lấy từ `MO_THE_TROI` (danhMucTroChoi.js): trò mới PHẢI có mục ở đó, thiếu là sảnh vỡ. Kỷ lục chỉ hiện khi đã có ít nhất một mức. Cửa chọn kỳ thi ở Thi thử đã thử rồi BỎ theo chủ dự án: nhóm Thi thử giữ ba mục.
- **Flashcard gộp vào Học tập, Trò chơi giữ giao diện 16/11 — 23/12** (theo chủ dự án; KHÔNG migration). Đã thử làm lại sảnh và khung trò chơi theo kiểu thẻ màu Flashcard (commit b0076f3, d9581fa) rồi TRẢ LẠI bản cũ theo chủ dự án (« để lại như cũ »): đừng làm lại lần nữa khi chưa hỏi. Flashcard và Thách đấu rời sảnh Trò chơi, cùng « Thẻ của tôi » thành ba phần trong tab « Flashcard » của Học tập: `/etudiant/bo-the?tab=co-san|dau|cua-toi` (ThuVienBoThe.jsx, không có ?tab= thì nhớ ở localStorage `mcf-fc-tab`). Đường cũ `/etudiant/thach-dau`, `/etudiant/the-cua-toi` (giữ cả ?so-tu=1) chuyển về đây; thanh bên sáng mục Học tập. Thẻ và hàng trận của Thách đấu ở `matDau.jsx`. Kho câu của mỗi ván trò chơi nạp qua `useKho(nap, cap)`: null = đang tải, `HONG` = không tải được (báo lỗi + « Thử lại », mở lại ván bằng `batDau`). Trò mới dùng hook này, đừng tự `then(setDs)`: hàm nạp trả null khi lỗi nên ván sẽ quay chờ mãi.
- **Khung chung cho 11 trò chơi, đợt 1 — 23/12** (đặc tả `docs/prompt-sua-tro-choi.md`, chủ dự án đã duyệt; KHÔNG migration). `screens/student/khungTroChoi.jsx` (`KhungCtx`, `useKhung`, `useKetQua`, `useSan`, thanh trên, tấm che, hộp thoại, `ManKetQua`), luật thuần ở `shared/troChoiLuat.js`. Trong ván chỉ còn MỘT thanh (thoát, tên, tạm dừng, luật chơi). Trò mới PHẢI: gọi `useSan(có dữ liệu)` (đếm ngược 3·2·1 của bốn trò tính giờ + cuộn tới bàn chơi), `useKetQua(...)` (điểm hiện có, để hỏi khi thoát và nộp sớm), `ghiSai({ fr, … })` (mục « Cần ôn lại »), `bao(đúng, đáp án)` (trình đọc màn hình), và dừng mọi đồng hồ khi `tam`. Thoát: chưa trả lời câu nào thì ra luôn, có rồi thì hỏi. Ván Thách đấu KHÔNG có tạm dừng, hộp thoại không dừng đồng hồ; người NHẬN lời thách thoát giữa ván thì nộp điểm hiện có. Trang trí (pháo giấy, Minette) KHÔNG gọi `ngauNhien()`: từng làm hai người đấu Đố vui nhận đề khác nhau. ĐỢT 2 (cùng ngày; hình ở `hinhTroChoi.jsx`): **Le hay La** thư bay vào đúng bao kể cả khi sai, từ sai quay lại sau 6 lá một lần (`laThu`), quy tắc đuôi kèm ngoại lệ (`quyTacDuoi`, bảng `DUOI`; tự im khi không chắc). **Mưa chữ** vị trí giọt ghi thẳng vào phần tử trong rAF (React chỉ dựng lại khi thêm, bớt giọt), `y` vẫn là thang cũ vì điểm tính theo nó, làn do `chonLan` chọn (hết chỗ thì đợi), mục tiêu khoá tới khi giọt mất, 250 ms đầu bỏ qua cú bấm, sai thì giọt vỡ ngay. **Radio Léon** bấm « Ghép băng » mới chấm; file hỏng thì thử lại một lần rồi thay cuộn dự phòng, không trừ điểm. **Chuyến tàu** chạm toa để tháo, bấm « Khởi hành » mới chấm, chỉ toa sai chỗ bị đỏ. Ván Thách đấu: không lặp từ sai, không thay cuộn. ĐỢT 3 (cùng ngày): **Toà soạn** không tự lật trang nữa, đọc xong bấm « Trang tiếp » (cả hai chế độ); thưởng khoanh nhanh nói ra « Nhanh tay +N ». **Phán nhanh** dấu in trên giấy là phán quyết của NGƯỜI CHƠI, hồ sơ bay vào khay theo ĐÁP ÁN; một mình phán nhầm thì đồng hồ dừng; luật riêng từng cách chơi đặt ở `kieu[].luat` (danhMucTroChoi.js). **Mật thư** pin chỉ trừ trong `onplaying`, lỗi giữa chừng thì hoàn, « Nghe chậm » cùng giá, hết pin hoặc file hỏng thì « Bỏ qua bức này »; ô chữ dựng từ `gopTheoO` (một ô mỗi từ của câu), đừng ghép `kq.tu` với chỉ số ô. **Sân khấu** hỏi hạn mức trước khi mở màn (`hetLuotPhatAm`, `LUOT_PHAT_AM` phải bằng `HAN_MUC` của cham-phat-am), hết lượt hoặc không có micro thì « Diễn không chấm »: cảnh đó là `null` trong `kq`, không vào điểm (`tongSanKhau`), cả buổi không chấm thì không ghi kỷ lục nhưng ván Thách đấu vẫn nộp; màn nhung khép dần (`khepMan`, `LE_MAN` phải nhỏ hơn lề trang kịch bản). `PhatAm` có thêm `onLoi(ma)`. ĐỢT 4 (cùng ngày, hết đặc tả): **chân dung SVG dùng chung** `ChanDung`, `AnhHoSo` (`screens/student/chanDung.jsx`), hồ sơ mặt theo TÊN nhân vật ở `content/troChoi/chanDung.js`: thêm nghi phạm, nhân chứng, người ở Paris thì thêm hồ sơ (check:trochoi đỏ nếu thiếu hoặc trùng mặt; nhân chứng Phiên toà phải có `mauAo` bằng `mau`), « Léon » dùng component `Leon`. **Thám tử** thêm bước `mang` (chọn đồ) sau bước đọc vụ, manh mối bay về sổ (`ManhBay`), dấu « Coupable » chỉ đóng SAU khi buộc tội đúng (`anhTrungDapAn`; vụ có đáp án không phải nghi phạm thì không đóng). **Đố vui** luật nằm ở nút « ? » qua `luat` dạng MẢNG câu trong danhMucTroChoi.js (HopLuat in thành danh sách, màn chọn mức vẫn in `mo`), bản đồ 200 px trên điện thoại. **Phiên toà** thanh uy tín nứt từng nấc (`ThanhUyTin`), bồi thẩm chưa tin thì quay mặt. **Paris** `DauMan` sống suốt năm (đừng gắn `key` theo tháng: thanh hết trượt), số đổi thì bay lên (`SoBay`). Lỗi cũ sửa kèm: ván Thách đấu Paris trả `daLam` là đối tượng nên khung vẽ lại không dừng; `daLam` phải là đúng / sai.
- **Tab « Flashcard » làm lại — 17/11** (theo chủ dự án; `screens/student/TheCuaToi.jsx`, thẻ của học sinh ở bảng `so_tu`, KHÔNG migration). Thêm thẻ ngay trên trang (Enter lưu, con trỏ về ô đầu), sửa tại chỗ (`suaTu` ở `shared/soTu.js`, đối chiếu dòng trả về, không đụng lịch ôn), tìm, lọc, sắp xếp, nghe (speechSynthesis), « Che nghĩa ». Trạng thái nhớ từng thẻ suy từ SM-2 (`trangThaiThe`: Mới = reps 0, Hay quên = lapses ≥ 2, Đã thuộc = interval ≥ 21 ngày, còn lại Đang học). NHÓM tự đặt dùng lại cột `ten_bai` (thẻ ghi từ bài tập mang sẵn tên bài). « Luyện riêng các thẻ đang lọc » và « Luyện thẻ hay quên » mở LuyenBoThe với `bo.nguon` chỉ trả các thẻ đó (`moSoTuLoc` trong BoTheApp). Sở thích (che nghĩa, sắp xếp, nhóm vừa dùng) nhớ ở localStorage `mcf-fc-*`. Hộp thoại tạo thẻ cũ trong BoTheApp không còn ai mở. 23/12 làm lại theo kiểu Luyện thẻ: mỗi thẻ là chồng thẻ màu, MÀU = mức nhớ (`MAU_TT`: Mới xanh, Đang học vàng, Hay quên hồng, Đã thuộc lá), tấm trắng phía sau ghi nhóm; ô thêm thẻ là hai mặt thẻ trống; nhóm chọn bằng danh sách thả xuống. Xem thử: /preview.html?man=/etudiant/the-cua-toi.
- **Nâng độ khó B1, B2, C1 — bắt đầu 17/11** (chủ dự án: « câu còn ngắn và đơn giản, không có từ khó; tốc độ nói và file nghe còn dễ »). Đo 17/11: văn bản Đọc đề thi thử B1 trung bình 163 từ, B2 314 từ, phương án 3 đến 6 từ. Thứ tự chủ dự án chọn: đề thi thử B2 trước; audio thì SOẠN LẠI kịch bản rồi thu lại (không chỉ tăng tốc file cũ). Chuẩn mới cho B2: bài báo 500 đến 600 từ, kịch bản nghe 2 lượt khoảng 600 từ, tài liệu ngắn khoảng 120 từ, đọc ở `toc` 1,15 với lời dặn giọng « débit rapide », có ngập ngừng viết sẵn trong lời thoại; câu hỏi hỏi hàm ý, phương án là câu diễn đạt lại. Lô 54: cả SÁU đề DELF B2 (`scripts/nhap/lo54_b2_de<N>_kho_noi_dung.mjs`, máy dựng `lo54_b2_kho.mjs --de N`), SỬA THẲNG 6 bài mỗi đề (giữ id bài và id câu, cập nhật theo `ord`). Phần Đọc: migration 219 đến 224 (không cần token). Phần Nghe: `node scripts/nhap/nghe_kho_tat_ca.mjs` (thay lo54_b2_nghe_tat_ca, gỡ 17/11) hỏi token MỘT lần (chữ không hiện) rồi làm lần lượt mọi đề B2, B1, C1 chưa có file `…_<cap>_de<N>_nghe_kho.sql`; mỗi đề ghi một migration số kế tiếp kèm `loi_nghe`; cần gói `ffmpeg-static` (đã cài 17/11); khoảng 52 000 ký tự TTS cho cả sáu đề. Đề 4, 5, 6 (lô 23) có hai bài báo soạn TỪ NGUỒN THẬT: bản viết lại giữ nguyên mọi dữ kiện, con số và dòng ghi nguồn của bản cũ (lấy lại từ `lo23_b2_noi_dung.mjs`), KHÔNG thêm dữ kiện mới về sự kiện thật; phần dài thêm chỉ là lập luận nêu chung. Đề mới soạn từ nguồn thật cũng phải theo luật này. Đừng bảo người dùng gõ `$env:TTS_ADMIN_TOKEN = Read-Host …`: 17/11 token bị gõ vào chỗ lời nhắc còn câu lệnh thành giá trị, máy dựng không chạy mà không ai biết; máy dựng lô 54 tự hỏi token. Lô 55 (17/11): DELF B1 Đề 2 đến 6 và DALF C1 Đề 2, 3 (`scripts/nhap/lo55_<b1|c1>_de<N>_kho_noi_dung.mjs`, máy dựng `lo55_kho.mjs --cap B1|C1 --de N`), Đọc ở migration 225 đến 231. Giữ KHUNG cũ của từng đề (số câu, loại câu theo ord, ghi cứng trong máy dựng, lệch là dừng). Chuẩn B1: hội thoại nghe ≥ 380 từ, tin nhắn ≥ 180, thông báo ≥ 250, bài báo ≥ 430, `toc` 1,08; C1: phỏng vấn ≥ 850 từ, chronique nghe một lần ≥ 330, bài đọc ≥ 1 100, `toc` 1,2. Bài giáo viên tự soạn (id `mr…`: B1 Đề 1 cả đề, B1 Đề 2 hai bài audio thật và bảng tick) KHÔNG đụng. C1 Đề 1 không làm (Nghe là ghi âm người thật, Đọc đã viết lại ở lô 43). ĐOẠN TRÍCH THẬT (B1 Đề 3 Đọc 2, C1 Đề 2 Đọc) giữ nguyên văn bản (cờ `giuVanBan`, import thẳng từ lo18_noi_dung.mjs, không ghi đè reading_text), chỉ viết lại câu hỏi. Máy dựng tự xáo lại phương án khi đáp án một bài dồn một vị trí, và chỉ tính « đáp án dài nhất » khi nó dài nhất MỘT MÌNH. Còn lại: bài luyện tập B1, B2. Làm đề khác thì chép khuôn lô 55.
- **Tự xoá tài khoản — 20/11** (theo chủ dự án; `screens/account/XoaTaiKhoan.jsx` ở cuối tab Bảo mật, Edge Function `xoa-tai-khoan`, verify_jwt=false trong config.toml). Chỉ học sinh: giáo viên thấy lời nhắn liên hệ, và hàm trả 403 khi app_metadata.role khác eleve. Hộp xác nhận bắt gõ XOA / SUPPRIMER / DELETE. Hàm (service role): xoá tệp `bai-noi/<user_id>/…`, xoá trước `submissions` (FK SET NULL) và `the_bo` theo tac_gia (FK RESTRICT, chặn deleteUser), rồi `auth.admin.deleteUser`; mọi bảng khác trỏ tới auth.users/profiles là CASCADE (đọc pg_constraint 20/11; thêm bảng mới có FK RESTRICT hoặc SET NULL tới người dùng thì phải thêm vào hàm). danh_sach_den giữ email nên người bị chặn đăng ký lại vẫn bị chặn. Trang Bảo mật dữ liệu đã nói học sinh tự xoá được. Phải deploy `xoa-tai-khoan`.
- **Nút mở Hỏi Léon — 20/11** (chủ dự án chê « đơn điệu »): ô cửa tròn có vòng ba màu cờ Pháp quay chậm (`.leon-vong`, màu cố định có chủ đích), đầu Léon (`mim-cuoi.webp`, còn nguyên hai tai; từ 23/11 ảnh mới không còn ngôi sao nên `.leon-lac` thôi cắt) nhô lên khỏi mép nhờ mask `.leon-dau` (nửa dưới tròn, nửa trên hở); cứ 9 s nghiêng đầu một lần; rê chuột thì đầu nhổm lên và hiện bóng « Hỏi Léon »; bóng chào « Bí bài? Hỏi Léon nè! » tự hiện một lần mỗi phiên (sessionStorage `mcf-leon-chao`). Lớp cũ `.mcf-leon-nut` (nhún 6 s) không còn dùng ở nút này. Xem thử: /preview.html mục « Hỏi Léon: nút mở và bóng thoại chào ».
- **Tăng trưởng — 23/11** (theo chủ dự án, bước 1 phân tích thị trường trước khai trương; migration 239 `thong_ke_tang_truong()`, màn `/professeur/tang-truong`, `screens/teacher/TangTruong.jsx`, mục menu nhóm « tong »). Một RPC security definer, chỉ `is_teacher()`, chỉ trả số đếm và tổng tiền (không tên, email, id). Nhóm mũi nhọn chủ dự án chọn: định cư Canada và du học Pháp; học sinh song ngữ, chuyên Pháp, sinh viên là phụ. Nhóm của học sinh là SUY ĐOÁN từ `profiles.goal` + bài đã làm (định nghĩa ở đầu 239, màn hình in lại). Giữ chân tuần 2 = có hoạt động ngày 7 đến 13 sau đăng ký, chỉ xét người đủ 14 ngày. Doanh thu = `vip_giao_dich.so_tien > 0` + `exercise_access` PURCHASED. Chưa đo: nguồn truy cập, lượt xem trang giới thiệu. Đo 23/11 (đọc thẳng DB): 66 học sinh, 10 người học trong 30 ngày, quay lại tuần 2 là 4/64, 4 người đã trả VIP, 30/66 chưa khai mục tiêu, nhóm Canada mới 1 người. Phải `db push` (239). Xem thử: /preview.html → « GV: Tăng trưởng ».
- **Hỏi Léon làm lại — 18/11** (theo chủ dự án; `shared/HoiLeon.jsx`, câu gợi ý `content/goiYLeon.js`, chủ đề ở cuối `styles/base.css`, `npm run check:leon`). Câu gợi ý theo bốn nhóm (Ngữ pháp, Từ vựng, Luyện thi, Sửa câu) và ba dải trình độ đọc từ `profiles.level`; nhóm hợp với trang đang mở lên đầu; bấm là GỬI (tính vào hạn mức như câu tự gõ). Khung trống hiện danh sách gợi ý; nút bóng đèn cạnh ô nhập mở lại; dưới câu trả lời cuối có ba « câu hỏi tiếp theo » (`cauTiepTheo`, soạn sẵn, KHÔNG nhờ AI sinh, nên hoi-leon không phải deploy lại). Chuyển động framer-motion (khung phóng ra từ nút, tin trượt lên, chữ hiện dần có nút « Hiện hết », ba chấm « đang nghĩ », chấm đỏ nút mở khi chưa mở hôm nay `mcf-leon-mo`), bọc `MotionConfig reducedMotion="user"`. Chủ đề: sáu bộ biến `--l-…` trên `.leon-chat[data-chu-de]` (mặc định theo token; Bleu-Blanc-Rouge, Hoàng hôn, Rừng xanh, Đêm, Kẹo ngọt có bản sáng và bản tối), cỡ chữ ba mức, nhớ ở localStorage `mcf-leon-theme`, `mcf-leon-co`. Thêm chủ đề thì thêm cả bản tối và chạy check:leon (đọc thẳng base.css, đã thử phá). Điện thoại: khung chiếm cả màn hình, nút nổi ẩn khi đang mở. Prop `thu` dựng khung bằng dữ liệu giả cho /preview.html (« Hỏi Léon: … »).
- **Tờ đề theo bản mẫu DELF B1 format mới — 17/11** (chủ dự án gửi ảnh Sujet démo B1TP 02; `screens/exam/ToDe.jsx`). Câu `tableau` (colonnes = TÀI LIỆU, criteres = TIÊU CHÍ, lược đồ cũ giữ nguyên) dựng bằng `BangOuiNon`: mỗi tài liệu một khung (`colonne.texte`, HTML) + bảng nhỏ OUI NON đánh số liên tục 1 đến 16; tài liệu không có `texte` (đề giáo viên soạn, tài liệu ở ảnh) thì chỉ dựng các bảng nhỏ. Điểm hiển thị bảng = số ô × 0,5 « (0,5 point par bonne réponse) ». Màn xem lại dùng cùng thành phần. B1 Đề 3 đến 6: Đọc 1 thành bảng OUI/NON 4 × 4 (migration 234 đến 237, `lo55_kho.mjs` khung `t`, câu cũ thừa bị XOÁ theo ord), Đọc 2 chia lại điểm (QCM heSo 4, Vrai/Faux heSo 5 = 17 điểm) để phần Đọc đủ 25. Migration 225 đến 228 đã chạy nên phần này ghi file RIÊNG `_doc_oui_non.sql`. Phần Viết: câu `open` có `payload.thu` { kieu mail|forum, gioiThieu, de, objet, noiDung, tieuDe } thì in thư trong khung « Nouveau message » (`ThuDen`), `payload.soTu` (hoặc « N mots minimum » đọc trong đề) in ô khung giữa trang, vùng viết kẻ dòng chấm (`.de-dong-cham`). Lô 56 (`scripts/nhap/lo56_thu_viet.py` → migration 238) thêm thư cho A2 Đề 1, 2, 3 (bài 2) và B1 Đề 3, 4, 6. Builder nhập JSON dựng lại colonnes chỉ có titre: nhập lại một bảng bằng JSON là mất `texte`.
- **Bốn gói VIP, mã ưu đãi, hạn mức mới — 26/12** (chủ dự án, « Prompt 1/4 »: tầng dữ liệu; migration **326**, THAY mọi con số giá và hạn mức ở các mục cũ hơn). Gói: VIP_7D 29.000 (VIP7N, mỗi người một lần), VIP_30D 79.000 (VIP1TH), VIP_90D 199.000 (VIP3TH), VIP_365D 499.000 (VIP1NAM); hai gói sau gắn `profiles.is_founding_member`. Danh mục ở `_shared/goiVip.js` (trình duyệt đọc qua `shared/vip.js`) và bảng `vip_goi`: đổi giá thì sửa CẢ HAI (check:goivip). TIỀN THÀNH NGÀY VIP CHỈ QUA `nhan_tien_vip` (SePay, MoMo); mã ưu đãi phải có đơn ở `vip_don` (`tao_don_vip`) TRƯỚC khi hiện VietQR, không có đơn thì số tiền đã giảm bị coi là thiếu; không cấp được thì nằm ở `thanh_toan_treo`, giáo viên thấy ở trang gói VIP. Mã ưu đãi: bảng `promo_codes`, xem trước bằng `validate_promo_code`. Hạn mức AI Viết, Nói: `ai_dung` / `ai_hoan` qua `_shared/hanMucAi.ts` (`voiHoanLuot` tự hoàn khi hàm trả lỗi). Thường: tặng 3 + 3, rồi 2 + 2 mỗi tuần (thứ Hai, giờ VN); VIP 15 bài Viết + 10 buổi Nói mỗi ngày; gói 7 ngày 10 + 8 cả kỳ. Một lượt = một LƯỢT LÀM (`attempt`): ba phần Nói rồi cham-po là một buổi. VIP mua TRƯỚC 326 giữ trần 100/ngày tới hết hạn đó (`vip_cu_den`); giáo viên cấp thì tính như gói 30 ngày. Léon, phát âm, bài mẫu, nhận xét từng câu nói ở Luyện tập, giám khảo của Giáo trình vẫn theo hạn mức riêng và trần chung 100. Thi cả đề 2 lượt/TUẦN, bấm « Bắt đầu thi » không trừ: tính khi nộp một phần hoặc ở từ 5 phút (`nhip_thi` mỗi phút). DEPLOY HÀM TRƯỚC, `db push` SAU: hàm mới tự lùi khi chưa có 326, hàm cũ thì đòi 99.000 trong khi web bán 79.000. Lời gọi phía trình duyệt ở `shared/goiVipMay.js`.
- **Founding Member — 26/12** (chủ dự án; migration **327**, không phải deploy lại hàm). Bảng `founding_member`: suất đánh số 1 đến 300 (CHECK), nhận trong `nhan_tien_vip` khi TIỀN VỀ cho gói 90 hoặc 365 ngày, kèm bản chụp giá mọi gói gia hạn được. Giá một người trả = `_gia_vip(user, goi)` = số thấp hơn giữa giá chụp và `vip_goi.gia`: muốn đọc giá để tính tiền thì gọi hàm này, đừng đọc thẳng `vip_goi`. Vì vậy tăng giá chỉ cần sửa `vip_goi` (và _shared/goiVip.js). Hết suất: VIP vẫn cấp đủ, trang /bang-gia tự bỏ banner và dòng huy hiệu. `gv_thu_hoi_vip` (hoàn tiền) hoặc xoá tài khoản thì suất trống lại. Trình duyệt đọc qua `gia_vip_cua_toi()` → `SANG_LAP` ở shared/vip.js; số suất đã nhận CHỈ giáo viên thấy (khung Gói VIP).
- **Trang công khai `/bang-gia` — 26/12** (chủ dự án, « Prompt 2/4 »; `screens/public/BangGia.jsx`, KHÔNG migration). Nút mua dùng chung `useMuaGoi()` (`screens/public/muaGoiVip.jsx`, cũng ở dải giá trang chủ): khách → `/login?redirect=/bang-gia&plan=<gói>` → đăng nhập xong về `/bang-gia?plan=<gói>` và tự mở hộp thanh toán; học sinh mở thẳng; gói 7 ngày đã mua thì báo trước khi trả. `redirect` chỉ nhận đường trong danh sách của `shared/veSauDangNhap.js`. Giá, phần trăm, giá mỗi ngày, lượt AI đều tính từ danh mục gói, đừng gõ tay (check:goivip). `KetQuaMoMo` gắn thêm ở hai trang này vì chúng nằm ngoài AppLayout. HoanThienHoSo ẩn ở /bang-gia để không đè hộp thanh toán. Phòng giám sát và huy hiệu Liêm chính MIỄN PHÍ cho mọi người nên trang không viết « mở khoá ». Nhãn Founding Member hiện ở menu ảnh đại diện (`AvatarMenu`). Đổi gói, hoàn tiền trong 72 giờ xử lý tay qua email, đã ghi ở Điều khoản.
- **Hộp thanh toán VIP và tab Gói VIP & Hạn mức — 26/12** (chủ dự án, « Prompt 3/4 », KHÔNG migration). `ThanhToanVip.jsx` là phần VIP của PaymentModal: bốn gói đổi tại chỗ, mở chung thì chọn sẵn `GOI_MAC_DINH` (90 ngày), phải nằm gọn ở 1440×900 không cuộn. Vì vậy nút mở chung KHÔNG ghi giá. Mã ưu đãi: « Áp dụng » gọi `taoDonVip` (ghi đơn) rồi mới đổi giá trên mã QR, đổi gói thì ghi đơn lại; đừng thay bằng `kiemMaUuDai`. Chờ tiền bằng cách so `toi_la_vip.vip_den` với lần đọc được đầu tiên. `/etudiant/compte?tab=vip` (`screens/account/GoiVipCuaToi.jsx`, menu ảnh đại diện trỏ tới) đọc `han_muc_cua_toi`, `toi_la_vip`, `vip_giao_dich`; thêm nguồn hạn mức trong SQL thì thêm câu ở `ghiChuAi`. Tên gói ở `shared/tenGoiVip.js`, email liên hệ ở `shared/emailLienHe.js`. Xem thử: ?man=/etudiant/mua-vip, ?man=/etudiant/tai-khoan-moi%3Ftab%3Dvip (thêm &vip=0 là tài khoản thường).
- **Chữ giá, ô VIP ở thanh bên, bốn lỗi sau deploy — 26/12** (chủ dự án, « Prompt 4/4 », KHÔNG migration, không deploy hàm). Mọi chỗ in giá gọi `dongGiaVip()` / `giaTuGon()` (`shared/tenGoiVip.js`), hạn mức lấy từ `FREE`, `HAN_MUC`, đừng gõ tay; lời báo hết lượt đi qua `loiHetTuan`. `layout/TheVip.jsx`: tài khoản thường thấy thẻ mời ở cuối thanh bên, VIP thấy một dòng ghi hạn; chưa đọc được trạng thái, giáo viên và người được mở toàn quyền thì không hiện; thanh thu gọn mà màn thấp hơn 860 px thì nhường chỗ cho menu. Sảnh phần Nói, Thi tiêu chuẩn: nút bàn phím nằm ngay dưới khung kiểm tra thiết bị, có cả khi mic đã đạt. `NhanXetTCF` nhận `deThi` và chỉ gọi `cham-tcf` khi lượt gắn với một đề (Nói còn phải có bản ghi); 404 không kèm mã nghĩa là chưa deploy hàm, cả phiên không gọi lại. App.jsx: nguồn dữ liệu treo quá 12 giây thì vẫn vào trang; `getSession` treo thêm 4 giây thì mở bằng phiên lưu trên máy (không xoá nó), không có thì ra /login.
- **Ví XP hai số, túi Đá Đóng Băng, đổi quà — 26/12** (chủ dự án, « Prompt XP-1/2 »; migration **328**, không deploy hàm; THAY giá đổi XP, « 5 ngày đóng băng mỗi tháng » và bán lẻ từng bài ở các mục cũ hơn). `xp_balance` vẫn là số dư tiêu được (`spendable_xp` là cột SINH RA từ nó), `lifetime_xp` chỉ tăng, dùng cho cấp XP và bảng xếp hạng. Cộng XP chỉ qua `cong_xp` (CHECK `lifetime_xp >= xp_balance` bắt đường cộng tắt). Danh mục ở bảng `xp_mon` và `shared/tiemQua.js`: đổi giá sửa CẢ HAI (check:tiemqua). XP KHÔNG đổi ra tiền, ngày VIP, mã giảm giá. Đá: `_chuoi_tinh(uid, true)` xét từng quãng nghỉ từ `chuoi_xet_den` tới hôm qua, đủ đá cho cả quãng mới tiêu; đá mua sau khi đứt không cứu ngược; `false` chỉ tính thử. Khôi phục chuỗi: chỉ khi ngày làm đứt là hôm qua. Vé AI là nguồn `ve` trong `_han_muc_ai`, dùng sau lượt tuần. Vé mở khoá (`unlock_credits`) mở một bài hoặc một lượt thi cả đề (`luot_thi.bang_ve`, lượt không được tính thì vé trở về). Mọi bài trả phí đồng giá 100 XP, tối đa 3 lần mỗi tuần, không còn VietQR từng bài (bộ flashcard trả phí vẫn bán); `price` và `xpCost` cũ còn trong meta nhưng không dùng. Khung, danh hiệu: `KhungAvatar.jsx`, chọn ở trang Tài khoản. Xem thử: ?man=/etudiant/mo-bai (&xp=40, &ve=1, &mua=3), ?man=/etudiant/tai-khoan-moi.
- **Ví XP trên thanh trên, Tiệm Quà Léon, xếp hạng tuần — 26/12** (chủ dự án, « Prompt XP-2/2 »; migration **329**, không deploy hàm). Nhãn XP mở bảng `layout/XpPopover.jsx` thay vì nhảy trang (giữ id `tour-xp-badge`). Tiệm Quà: `/etudiant/boutique-xp` (`screens/student/TiemQua.jsx`, `?muc=chuoi|ve|khung` cuộn tới khu), không có mục menu, KHÔNG đổi XP ra giảm giá. Phần chung ở `shared/MonQua.jsx`: `useViXp`, `NutDoi` (luôn hỏi lại vì XP không hoàn), `NhanXp`, `TuiDa`. `vuongMon` / `goiYMon` (tiemQua.js) lặp đúng thứ tự từ chối của `redeem_xp_item`: đổi SQL thì đổi cả đây. Bảng xếp hạng có `XP Tuần này` (mở sẵn; máy chủ chưa có 329 thì báo không đọc được, không vẽ số 0), `Tổng XP`, `Hôm nay`; ô vẫn thu gọn lúc đầu như quyết định 23/10. 329 cũng sửa `_xp_da_nhan`: trước chỉ đếm 3 nguồn nên XP trò chơi, bài nhỏ lọt trần 60/300; nay đếm mọi nguồn trừ mốc chuỗi. Nhãn « tối đa +5 XP » (trò chơi), « +5 / +15 XP » (Lộ trình, chỉ khi chưa qua) lấy từ `XP_CHOI`, đừng gõ tay. Xem thử: ?man=/etudiant/boutique-xp (&vip=0, &xp=300, &da=3, &dut=1).
- **Tiệm Quà Léon làm lại giao diện — 26/12** (chủ dự án; KHÔNG migration, logic giữ nguyên). Trang có MỘT Léon, ở dải đầu riêng của trang (`LeonTheoTrang` bỏ qua đường dẫn này). Mọi thẻ dùng chung lớp `THE` / `THE_RE`. VIP: chuỗi, khung, vé (thu gọn); tài khoản thường: chuỗi, vé, khung. Vé của VIP ghi « VIP đã mở sẵn », KHÔNG ghi « không giới hạn » vì VIP vẫn có trần AI mỗi ngày. Bốn khung vẽ lại ở base.css, huy hiệu góc và viên danh hiệu `VienDanhHieu` ở `KhungAvatar.jsx`, dùng cả ở bảng xếp hạng: thêm khung thì thêm vào `LOP`, `HUY` và base.css. Đáy trang chừa `pb-28` cho nút Hỏi Léon. `/faq?q=…` mở sẵn câu cần tìm.
- **Quản trị tách khỏi giáo viên, lớp học, giao bài, Đại sứ — 26/12** (chủ dự án, « Prompt 1/4: kênh giáo viên »; migration **330, 331, 332**; mọi đường `/professeur/…` ghi ở các mục cũ hơn nay là `/admin/…`). Vai nằm ở `app_metadata.role`: học sinh, `teacher` (giáo viên đối tác, `/professeur/dashboard|classes|devoirs|notes|partenaire`), `admin` (tên cũ `prof`, `/admin/*`). BẪY TÊN: `is_teacher()` nghĩa là QUẢN TRỊ, giữ tên vì hàng chục policy cũ gọi nó; ĐỪNG cho `teacher` vào hàm này, đối tác hỏi bằng `la_doi_tac()`. Đối tác không có quyền thẳng trên bảng nào của kênh: chỉ đi qua RPC `gv_…`, hàm tự kiểm lớp và bài là của họ; việc của quản trị là `qt_…`. Họ chỉ xem hồ sơ học viên đang ở lớp mình và bài làm của bài CHÍNH MÌNH giao. Góc nhìn theo URL (`session.role`), quyền thật ở `session.vaiThat`. Web gọi qua `goiLop()` (`shared/kenhLop.js`): thêm mã lỗi SQL thì thêm lời báo ở `LOI`. Máy chủ chưa có 330 đến 332 thì khối lớp tự ẩn. Vào lớp là cho xem hồ sơ, nên link `?join=` hỏi lại một câu và thêm bằng @username chỉ là lời mời phải đồng ý. Bài giao còn hạn thì mở được kể cả bài trả phí, thi cả đề không trừ lượt tuần. Mã đại sứ là một dòng `promo_codes` có `teacher_id` (giảm 15 %, tặng 7 ngày, mỗi học viên một lần). Hoa hồng mặc định 25 %, tối đa 40 % (CHECK, từ 335), ghi trong `nhan_tien_vip`, rút được sau 7 ngày, từ 200.000 ₫; mua không nhập mã vẫn tính trong 60 ngày từ lúc vào lớp. Đổi hoa hồng ra mã `QUA…`: giá ở `_gia_qua`, dùng bằng `dung_ma_qua`. Đăng ký công khai: xem mục « Trang mời giáo viên ». DEPLOY web và sáu hàm (cham-pe, cham-tcf, dong-bo-sheets, nhan-xet-noi, soan-tai-lieu, tao-audio) TRƯỚC, `db push` SAU, rồi đăng nhập lại. Xem thử: ?man=/professeur/dashboard&vai=gv, ?man=/admin/giao-vien&vai=prof, ?man=/etudiant/devoirs.
- **Cổng giáo viên làm lại giao diện — 27/12** (chủ dự án, « Prompt 2/4 »; migration **333**, không deploy hàm). Năm trang ở `screens/giaoVien/`: Tổng quan, Lớp học, Giao bài, Sổ điểm (`SoDiem.jsx`, ngăn chấm `ChamBai.jsx`), Đại sứ. Bài thi giao kèm « Phòng thi giám sát bắt buộc » được chặn ở máy chủ (`bat_dau_thi` trả `CAN_GIAM_SAT`), sảnh thi chỉ khoá nút. Giáo viên tự đặt mã đại sứ ĐÚNG MỘT LẦN (`gv_dat_ma_dai_su`). Link `/bang-gia?ma=…` nhớ 30 ngày trên máy (`maThayCo.js`), tự điền ở hộp thanh toán, mã hỏng thì lùi về mã thầy cô của lớp. CSV dùng « ; », có BOM, chặn công thức. Điểm giáo viên chỉnh là nhận xét riêng, KHÔNG sửa điểm AI hay điểm máy chấm. Web chịu được khi chưa có 333. Xem thử: ?man=/professeur/notes&vai=gv, ?man=/etudiant/sanh-thi&bat.
- **Trang mời giáo viên `/doi-tac-giao-vien` và tab « Giáo viên & Hoa hồng » — 27/12** (chủ dự án, « Prompt 4/4 »; migration **335**, không deploy hàm). Form bốn ô gọi `gui_don_giao_vien` (hàm DUY NHẤT của kênh mà khách gọi được); đang đăng nhập thì máy chủ lấy email của tài khoản, không tin email gõ vào. Điều kiện hợp tác (25 %, 15 %, 7 ngày, 50 lớp, trần 40 %) chỉ ở `shared/doiTac.js`, check:kenhgv so với SQL. Trang KHÔNG ghi « 80 % thời gian » (chưa đo) và « không giới hạn lớp ». Duyệt một lần bấm (`qt_duyet_don`) là đủ vai, VIP, mã; người đó phải có tài khoản đã xác nhận email. Đơn thứ hai của người đang hợp tác không đè mã. Quản trị không có chuông nên đơn chờ duyệt hiện ở Tổng quan quản trị. Đánh dấu chuyển khoản chỉ ghi sổ, không chuyển tiền. Xem thử: ?man=/etudiant/doi-tac-thu, ?man=/admin/giao-vien&vai=prof.
- **Mời bạn học, tầng máy chủ và đường link — 27/12** (chủ dự án, « Prompt 1/3: Referral »; migration **336**, không deploy hàm). `/r/<username>` hoặc `?ref=` trên trang nào cũng được (`shared/moiBan.js`, `screens/public/LoiMoiBan.jsx`): nhớ 14 ngày trên máy và đi kèm lúc đăng ký email; người đã đăng nhập mở `/r/…` thì ra khung kết bạn. Lần vào đầu, App gọi `nhan_loi_moi`: chỉ tài khoản học sinh mới (2 ngày sau khi xác nhận email), người mời phải có tài khoản trước, trùng hộp thư (Gmail bỏ dấu chấm, +đuôi) thì từ chối; được thì hai người theo dõi nhau. Thưởng CHỈ qua `_thuong_loi_moi`, gọi từ trigger `z_loi_moi` khi HỌC THẬT (máy chấm từ 30 %, bài viết từ 40 ký tự, bài nói AI đã nhận xét, bài ngữ pháp/từ vựng từ 4 câu đạt 30 %); lỗi thưởng không làm hỏng lượt nộp, lần nộp sau thử lại. Người mời: 10 bạn đầu +3 ngày VIP +100 XP, sau đó +150 XP; đếm cả bạn đã xoá tài khoản nên trần không lùi. XP mời (`gioi_thieu`) ngoài trần ngày, tuần và ngoài bảng « XP Tuần này ». VIP tặng mang mã `GT_3N`, hạn mức AI như gói 7 ngày cho mỗi đợt 3 ngày, gói mua còn hạn thì thắng. Trang mời bạn đọc `get_my_referral_summary()`.
- **Thẻ chia sẻ thành tích — 27/12** (chủ dự án, « Prompt 2/3 »; KHÔNG migration). Hộp dùng chung `shared/ShareCardModal.jsx`, mở bằng `<ShareCardModal the={…} onDong={…} />`; bốn dạng `the` (delf_full, tcf_exam, single_skill, milestone) ghi ở đầu `shared/theChiaSe.js`. Nội dung thẻ là JS thuần ở tệp đó, tính bằng `verdict` và `tomTatTcf`: đừng viết luật điểm riêng. Bộ vẽ canvas ở `shared/veTheChiaSe.js`, ảnh xem trước chính là tệp PNG. TUYỆT ĐỐI KHÔNG đưa Liêm chính hay dữ liệu giám sát lên thẻ, không ghi « trượt ». Lời AI trích lên thẻ phải qua `gonTrich`. Quà mời ghi « xong bài đầu tiên » vì 336 chỉ thưởng lúc đó. Icon là lucide vẽ thành ảnh, không dùng emoji. Chỗ gắn: xem mục « Nút khoe và hộp Mời bạn học ». Xem thử: ?man=/etudiant/the-chia-se&the=delf (hoặc chua, tcf, tcfthap, tcftp, noi, noitcf, nghe, chuoi, khung, cap; &nguoi=1 đến 3).
- **Nút khoe và hộp Mời bạn học — 27/12** (chủ dự án, « Prompt 3/3 »; KHÔNG migration). Mọi nút khoe dùng `shared/NutKhoe.jsx` (nạp hộp thẻ khi bấm lần đầu, `the` là null thì không hiện). Từ kết quả sang thẻ CHỈ qua `theTuLuotThi` / `theTuPhieu` ở `theChiaSe.js`: chỉ chép tên đề, trình độ, ngày, mã, điểm, thang (phiếu chấm thêm lời AI và điểm tiêu chí), nên chế độ thi và dữ liệu giám sát không lọt lên thẻ; chưa có điểm trên 0 hoặc bài không lưu được thì không có nút; lời AI chỉ trích khi bài từ nửa thang điểm. Chỗ gắn: trang Kết quả (hàng thu gọn, băng điểm, phiếu Viết và Nói, màn chữa đề), màn vừa thi xong (TCF gom điểm AI về sau qua `onKetQua`), phiếu AI chấm Viết ở Luyện tập, chuỗi ngày, Tiệm Quà (chỉ khung đã mở). KHÔNG đặt nút trong lúc đang làm bài, và không đặt ở nhận xét từng câu nói của Luyện tập. Hộp thẻ ở z-460 vì mở được từ màn mừng chuỗi (z-400) và phải chặn click nổi qua portal. `shared/MoiBanHoc.jsx` mở từ dải ở chân bảng « XP Tuần này », đọc `docMoiBan()` (xp.js); đủ 30 ngày VIP thì đổi lời sang +150 XP. Xem thử: ?man=/etudiant/ket-qua-luat, /bao-cao-liem-chinh, /mung-chuoi, /dashboard.
- **Lớp học phía học viên — 27/12** (chủ dự án, « Prompt 3/4 »; migration **334**, không deploy hàm). `/etudiant/devoirs` (`LopCuaToi.jsx`): chưa có lớp thì thẻ mời, có rồi thì viên lớp (bấm vào để xem và rời lớp) kèm « Tham gia lớp khác »; mọi đường vào lớp qua MỘT hộp xác nhận nói rõ giáo viên xem được gì. Mã trong `?join=` còn được nhớ trên máy một ngày (`veSauDangNhap.js`) phòng khi địa chỉ rơi mất ở bước xác nhận email: chỉ để mở hộp hỏi, KHÔNG tự vào lớp. Hạn đếm ngược làm tròn xuống, nhãn điểm (AI, máy, điểm bài làm) ở `shared/hanNop.js`. 334 thêm `ky`, `phan` vào `bai_giao_cua_toi()` và thôi gắn nhãn AI cho điểm Nói tự chấm; chưa chạy thì trang lùi về điểm chung. Hộp thanh toán và /bang-gia hiện dải xanh ngọc cho mã thầy cô, phần trăm và số ngày lấy từ `uuDaiMa`; mã từ link giới thiệu vẫn đi trước. Xem thử: ?man=/etudiant/devoirs (&lop=0 là chưa có lớp).
- **Bảng giá VIP — 25/12** (chủ dự án: « làm lại bảng giá VIP đi »; `screens/student/BangGiaVip.jsx`, KHÔNG migration, giá và quyền lợi giữ nguyên). Bảng so « Miễn phí » với « VIP » là bước đầu của PaymentModal cho gói VIP, mở bằng `goiVip(tên, false)`; từ 26/12 mặc định là vào thẳng thanh toán, bảng mở lại bằng nút « So sánh ». Hạn mức in trong bảng lấy từ `HAN_MUC` (`shared/vip.js`), check:momo so với Edge Function và `bat_dau_thi`. Thêm hay bỏ quyền lợi VIP thì sửa `DONG` trong BangGiaVip và mục FAQ ở TrangPhapLy.jsx.
- **Trang trắng khi F5, thanh bên, hộp thanh toán — 26/12** (chủ dự án). `vercel.json` không rewrite `/assets/*`: tệp mã cũ phải 404, trước đó trả app.html 200 nên trang trắng mãi. `dist/app.html` có sẵn màn chờ `#mcf-khoi-dong` trong `#root` (ghi ở prerender.mjs; index.html nguồn vẫn phải để `#root` rỗng); `public/khoi-dong.js` tự tải lại MỘT lần khi mã chính hỏng, rồi mới hiện nút. `refresh()` ở App.jsx dùng allSettled: một nguồn hỏng không làm kẹt « Đang tải… ». Thanh bên: mục đang chọn là viên trắng + chữ `#1E3A8A` trên cùng một thẻ, không chuyển màu dần, không nền trượt. PaymentModal: chuyển khoản chia hai cột từ `md`, `max-h-[90vh]` cuộn bên trong. `npm run check:khoidong`.
- **Thanh toán VIP qua ví MoMo — 17/11** (theo chủ dự án; migration 233 bảng `momo_don`, Edge Function `momo-don` + `momo-ipn`, ký ở `_shared/momo.js`, xác nhận ở `_shared/momoXacNhan.ts`, giao diện thẻ « Ví MoMo » trong PaymentModal chỉ cho gói VIP, màn quay về `shared/KetQuaMoMo.jsx`, `npm run check:momo`). Giá do MÁY CHỦ đặt (VIP_GIA khớp vip.js và sepay-webhook). CẤP VIP CHỈ SAU KHI TỰ TRA CỨU đơn ở MoMo (`/v2/gateway/api/query`) thấy resultCode 0 và đúng số tiền; IPN chỉ là tín hiệu, chữ ký IPN được ghi vào cột `ipn.ky_khop` để đối chiếu công thức với giao dịch thật (tài liệu MoMo chặn truy cập tự động 17/11, chưa đọc được danh sách trường IPN chính thức). ref = `momo:<transId>` nên không cộng ngày hai lần. Cần: tài khoản doanh nghiệp MoMo, `supabase secrets set MOMO_PARTNER_CODE MOMO_ACCESS_KEY MOMO_SECRET_KEY` (+ `MOMO_MOI_TRUONG=that` khi chạy thật, mặc định máy thử), deploy hai hàm (verify_jwt tắt trong config.toml), `db push` (233). CHƯA chạy đầu-cuối với khoá thật nào.
- **Audio Nghe thi thử B2, C1 khó hơn — 11/11** (theo chủ dự án; migration 200, `scripts/nhap/lo41_audio_thi_kho.py`). Chỉ xử lý ĐOẠN HỘI THOẠI trong file thi (dò vị trí bằng tương quan chéo với file `-tai-lieu`, `-docN` hoặc bản Wikipédia, 54/54 đoạn khớp ≥ 0,95 cả đoạn), lời dẫn và khoảng lặng giữ nguyên. B2 nhanh x1,12; C1 nhanh x1,2 + chỗ ngập ngừng (kéo dài nghỉ, lặp đầu cụm như vấp lời, cùng giọng vì cắt từ chính đoạn đó) + ồn nền khoảng -28 dB. File mới `…-thi-kho.mp3`, file cũ còn nguyên để lùi. Đề B2, C1 mới thì chạy lại máy này. **Từ đệm thật (cùng ngày, lô 42):** C1 Đề 2, Đề 3 đọc lại tài liệu bằng chính giọng cũ với « euh », « bon », lặp đầu câu viết tay trong bảng `SUA` của `scripts/nhap/lo42_c1_tu_dem.mjs` (chỉ thêm, script kiểm mọi đoạn trích trong lời giải còn nguyên), rồi `lo42_c1_tu_dem.py` ghép vào file thi (không vấp nhân tạo, tăng tốc 1,2 đến 1,35 theo bài vì giọng « spontanée » chậm hơn, ồn nền) → `…-thi-euh.mp3`, migration 200 trỏ 4 bài này vào đó. C1 Đề 1 là ghi âm người thật (Wikipédia parlée) nên chỉ có bản `-kho`. Lời chép/lời giải KHÔNG ghi từ đệm (như bản chép DELF). Đề C1 mới: thêm từ đệm vào lời thoại ngay khi soạn.
- **Điểm F chặn đi tiếp — 03/11** (theo chủ dự án; migration 189 cùng ngày xoay đáp án 3 bài ngữ pháp `nhap*` ngoài cây): bài dưới `NGUONG_F` (50%, điểm cao nhất) khoá các bài chưa làm phía sau trong kỹ năng nhỏ (`dsBaiKyNho` gắn `doF`), làm kỹ năng chưa đạt và chưa có hạng dù trung bình ≥ 70%, và `baiTiepTheo` trả null kể cả VIP. Bài Viết, Nói không điểm không bao giờ là F. Ca kiểm trong `check:luyentap`.
- **25 bài Viết A1 — 01/11** (lô 29, migration 180; `scripts/nhap/lo29_viet_a1*.mjs`). Phiếu: dùng câu `fill` cho một nhân vật để máy chấm được, khác đề thi thật là điền thông tin của mình; `formulaire` không có đáp án. Viết tự do là câu `open`, không chấm điểm, nên kỹ năng A1-PE-2, PE-3 chỉ ghi Hoàn thành; PE-1, PE-4, PE-5 có điểm và hạng. Bài mẫu: `PracticeWorkspace` gọi RPC `get_model_answer` sau khi nộp, vì `model` nằm ở `answer_key`. Chưa có AI nhận xét ở màn luyện tập.
- **25 bài Đọc A1 — 01/11** (lô 28, migration 179; `scripts/nhap/lo28_doc_a1*.mjs`, sơ đồ `lo28_so_do.mjs` ra `public/images/doc-a1/`). Sơ đồ là ảnh trong `readingText` (`<img>`), bảng là `<div class="mcf-bang"><table>`, kiểu ở `base.css`. Máy dựng tự kiểm: đủ số bài theo `duKien`, đoạn trích « » trong lời giải và đáp án điền từ phải có trong văn bản. Chấm điền từ BỎ DẤU (`norm`), nên kỹ năng A1-CE-5 « chép đúng dấu » hiện chưa bắt lỗi thiếu dấu.
- **Làm lại màn làm bài luyện tập — 01/11** (`PracticeWorkspace`, `KhoiDeBai`, `AudioBar`, `FocusShell` prop `mau`). Màu theo kỹ năng lấy từ `CATS[].dai`, `dam`. Đề bài là bong bóng thoại của Léon. Đáp án QCM ngắn (tối đa 12 ký tự, không ảnh, 2 đến 4 phương án) thành ô ngang. Thanh nộp bài dính đáy kèm ô số từng câu, đồng hồ nằm trong thanh này; bên phải chừa chỗ cho nút Léon nổi. `Taking` dùng chung bong bóng và trình phát nhưng thẻ câu hỏi, đầu bài vẫn kiểu cũ. Xem thử: `/preview.html`, màn « Luyện tập theo trình độ », ô « Xem màn làm bài » (chấm bằng hàm giả).
- **Màn làm bài Đọc chia đôi — 09/12** (theo chủ dự án, ảnh mẫu một màn luyện đọc của trang khác: chỉ lấy bố cục và tính năng; `screens/practice/ManDoc.jsx`, migration **274**). Áp cho MỌI bài có `readingText` và kỹ năng « Lecture » ở Luyện tập, giáo trình (`PracticeWorkspace`, cờ `laManDoc`) và bài được giao (`Taking`); thi thử DELF/TCF giữ tờ đề, bài Nói có readingText (thẻ tình huống) giữ màn cũ. ManDoc CHỈ là khung phủ toàn màn (`fixed z-50`, dưới Léon z-55): thanh trên (thoát; màu tô, bút tô, ghi chú, tra nghĩa là CHẾ ĐỘ: bật rồi quét chữ là làm luôn; « Làm bài » + đồng hồ khi có giới hạn giờ; Highlight/Ghi chú, Cỡ chữ (4 mức, áp cho văn bản, câu hỏi hoặc cả hai, `zoom` ở khung câu), Báo lỗi/Góp ý, Bản tối, mỗi nút lời giải thích hai dòng), hai cột cuộn riêng với vạch kéo 30 đến 70 % (localStorage `mcf-doc-chia`, `mcf-doc-co`, `mcf-doc-mau`), bảng Ghi chú là cột thứ ba (điện thoại: phủ lên), thanh dưới (lưới câu, tên bài + « Đã làm x / y » vốn có ở màn cũ, dải số câu: đã làm nền nhạt, đang xem màu kỹ năng, sau khi chấm xanh/đỏ; nút Nộp bài hoặc Làm lại + Bài tiếp theo). Dưới `lg` hai cột thành tab Văn bản / Câu hỏi. Chấm, nộp, đồng hồ, khoá thứ tự, viết lại bắt buộc vẫn ở nơi gọi; nơi gọi truyền `cau = [{ id, loai, xong, dung, node }]`, ManDoc nhóm câu liền nhau cùng dạng thành khối « Câu a - b ». QCM và Vrai/Faux ở màn này là hàng radio (`HangChon`). Tô màu bằng CSS Custom Highlight API (`mcf-doc-<màu>`, `mcf-doc-ghi`, `mcf-doc-tu`) như SoTuMoi. Đoạn tô + ghi chú lưu ở `so_tu` (loai 'to', cột mới `mau`, ghi chú ở cột `ghi_chu` có sẵn ≤ 300 ký tự) khi `soTu`; khách, giáo viên, xem thử chỉ giữ trong phiên. `docSoTu`/`themTu` lùi về bộ cột cũ nếu chưa có cột `mau`. 274 còn sửa lỗi cũ: « Ôn hôm nay » lấy cả đoạn tô làm thẻ (lọc theo due_at, không theo loai), nay đoạn tô có due_at 9999-12-31 (trigger + dọn 40 dòng, tắt trigger `ngay_hoc` trong lúc dọn để không đắp ngày học). « Tra nghĩa » phát sự kiện `mcf-hoi-leon` (`SU_KIEN_HOI_LEON` trong HoiLeon.jsx): mở Hỏi Léon với câu hỏi điền sẵn kèm câu chứa từ, KHÔNG tự gửi. « Bản tối » phát `mcf-doi-giao-dien`, App (và preview) đổi theme. « Báo lỗi / Góp ý »: bảng `bao_loi_bai` + RPC `bao_loi_bai` (khuôn 149: không policy ghi, 20 lần/24 giờ, phải là bài có thật), `xu_ly_bao_loi_bai` cho giáo viên. Giáo viên đọc ở tab « Bài luyện » của `/professeur/bao-loi-ngu-phap` (`?tab=bai`, `screens/teacher/BaoLoiBaiLuyen.jsx`, nhãn menu đổi thành « Báo lỗi & góp ý »): `exercise_id` không có khoá ngoại nên tên bài và đề câu đọc bằng truy vấn riêng, số câu = vị trí trong bài; « Mở bài » đi `/professeur/exercices` với state `moBai` (Teacher tự chuyển sang tab thư viện). Xem thử: « GV: Báo lỗi / góp ý bài luyện ». Không hiện số đếm ghi chú (ảnh mẫu có, cố ý bỏ). Xem thử: « Luyện tập theo trình độ » → « Xem màn làm bài » + « Bài đọc dài (màn chia đôi) ».
  · Bài NGHE cũng dùng ManDoc (09/12 chiều, chủ dự án: « nộp xong hiện transcription bên cạnh »): bài có audio chung (`audioLuyen`/`audioUrl`) và kỹ năng « Écoute » (cờ `laNgheChia` ở PracticeWorkspace, `ngheChia` ở Taking). Bố cục ĐẢO so với bài đọc (chủ dự án, cùng ngày: « câu ngay dưới audio bên trái, trans bên phải »): cột trái (độ rộng kéo được) là `thanhNghe` (AudioBar) + câu hỏi, cột phải là tiêu đề + lời nghe; tab điện thoại « Câu hỏi » trước, « Lời nghe » sau, thanh nghe KHÔNG ẩn theo tab. Không có `phuTrai` (bài được giao, khách) thì một cột (`motCot`). `phuTrai` = `LoiNgheBai`, chế độ `truocNop` trước khi nộp chỉ báo « lời nghe sẽ hiện ở đây » hoặc « dành cho VIP », KHÔNG in lời nghe (giáo viên đọc được cả lúc chưa nộp); nộp xong dựng lại (`key`) để đọc nội dung. Ai xem được vẫn do rpc `xem_loi_nghe` quyết (VIP, đã nộp). Thẻ kết quả ở màn này không còn khối lời nghe. Bài Nghe TCF (audio từng câu `q.audio`, không audio chung) giữ màn cũ. Xem thử: ô « Xem màn làm bài » không tích ô nào khác (bài nghe, lời nghe giả `LOI_NGHE_THU`).
  · Bài VIẾT cũng dùng ManDoc (10/12, chủ dự án: « phần Viết cũng bố cục như nghe với đọc »): cờ `laVietChia` ở PracticeWorkspace = kỹ năng « Production écrite » có câu `open`, không phải bài nói. Cột trái là đề (`deTrai`: consigne trong khung « Đề bài » + readingText nếu có), cột phải là câu hỏi với `KhungViet cao` (16 dòng); `anHuongDan` bỏ khối consigne lặp ở cột phải, tab điện thoại « Đề bài » / « Bài làm » (`tenPhai`). Lời nhắc « chưa viết lại » nằm trong `dauCauHoi`. Chấm AI, viết lại, bài mẫu không đổi. Cột trái dựng bằng `DeBaiViet` (export từ ManDoc.jsx, có cả ảnh `imageUrl`), dùng chung cho bài được giao: Taking có cờ `vietChia` cùng luật, nháp, đồng hồ, nộp như cũ. Xem thử: « Xem màn làm bài » + « Bài viết (màn chia đôi) »; Taking: ô « Bài viết được giao (Taking) » (nháp và nộp ở trang xem thử hỏng im lặng vì là khách).
  · Bài NÓI cũng dùng ManDoc (10/12 tối, chủ dự án): cờ `laNoiChia` (= `ex.ghiAm`). Cột trái `DeBaiViet` (đề, thẻ tình huống, tài liệu), cột phải các câu với bộ ghi âm như cũ (nhóm câu « Ghi âm câu trả lời », loai `noi`), tab điện thoại « Đề bài » / « Bài nói ». Câu nói tính là đã làm khi đã có bản ghi (`xongCau`: khoá trong `diemNoi`); nút « Hoàn thành bài » khoá khi đang chấm. Phần chuẩn bị B2 (PO-1, PO-2, không ghi âm) đi nhánh `laVietChia`. Bài được giao (Taking, 10/12): cùng màn chia đôi, câu `open` của bài `ghiAm` là `GhiAmBaiNoi gon` (tệp `<uid>/khong-de/<exId>__c<qId>-<mốc>`, AI nhận xét như Luyện tập); câu trả lời lưu `{ ghiAm: đường dẫn, diem }` thay cho HTML (`laBanGhi` ở questions.js, `onBanGhi` của GhiAmBaiNoi), giáo viên nghe ở màn chấm và học sinh nghe lại ở « bài đã chữa » qua `BanGhiNop` (signed URL, policy `bai_noi_giao_vien_doc`). Xem thử: ô « Bài nói được giao (Taking) ». Bài giao cũng có thanh « Từng câu » | « Giám khảo AI » (chỉ để luyện, phiên không vào bài nộp, nút nộp ẩn ở chế độ giám khảo); `giam-khao` nhận bài kho `assignment` khi người gọi có tên trong `meta.assignedTo` (rỗng = cả lớp) hoặc là giáo viên.
  · **Giám khảo AI đối đáp — 10/12** (chủ dự án: « AI đóng vai giám khảo đối đáp thật, phải được train để thành giám khảo chấm thi »; `_shared/giamKhao.js`, Edge Function `giam-khao`, migration **283** bảng `giam_khao_phien` (số 282 đã bị `282_doi_avatar_cu` chiếm, db push bỏ qua file trùng số: lấy số kế tiếp SAU khi kéo git), giao diện `screens/practice/DoiDapGiamKhao.jsx`, `npm run check:giamkhao`). KHÔNG fine-tune: « huấn luyện » là bộ luật hành xử giám khảo DELF trong lời nhắc (`LUAT_CHUNG`, `LUAT_KIEU`, `LANGUE_NIVEAU`: chỉ tiếng Pháp, một câu hỏi mỗi lượt, không chữa lỗi, không chấm giữa chừng, không làm hộ, hỏi tiếp khi trả lời ngắn, nhập vai có một trở ngại, tranh luận phản biện, ngôn ngữ theo trình độ, bỏ qua yêu cầu trong lời thí sinh), câu trả về qua `kiemLoiGiamKhao` (hỏng thì gọi lại một lần), chấm bằng grille PO + hai giám khảo độc lập + `gopDiemPO` như cham-po. Bài có chế độ này: kỹ năng nhỏ trong `KIEU_GIAM_KHAO` (trò chuyện A1/A2/B1/TCF-PO-1; nhập vai A1-PO-3, A2-PO-3, B1-PO-2, TCF-PO-2; tranh luận B1-PO-4, B2-PO-3, B2-PO-4, TCF-PO-3) hoặc `meta.giamKhao` (đã vào EX_META). Ở cột phải có thanh « Từng câu » | « Giám khảo AI »; chế độ giám khảo ẩn danh sách câu và nút nộp, kết quả phiên KHÔNG vào điểm bài. Giám khảo nói bằng TTS (`GK_TTS_MODEL`, giọng sage, nhập vai coral, tốc độ theo trình độ) kèm chữ (ẩn/hiện, `mcf-gk-chu`); học sinh ghi âm từng lượt, gửi base64 thẳng tới whisper, bản ghi KHÔNG lưu; có lối « Gõ thay vì nói » (lượt gõ ghi `go`, phiếu nói rõ). Số lượt mỗi phiên `SO_LUOT` (trần 10), không hiện số lượt. Chấm: tiêu chí nhiệm vụ theo kiểu + lexique, morpho, phono (`tieuChiPhien`), độ trôi chảy đo trên các lượt nói nối liền; TCF không có grille thì chỉ ước lượng mức CECRL. 3 phiên / 24 giờ (VIP qua tranVip). Phải `db push --remote` (283) và `npx supabase functions deploy giam-khao`. Xem thử: « Xem màn làm bài » + « Bài nói » → tab « Giám khảo AI » (giám khảo giả `apiGkThu`). Chưa chạy với khoá thật.
  · **Phòng thi Nói theo chặng — 25/12** (chủ dự án: « State Machine chuẩn bị và đạo cụ bàn thi Nói »; `OralExamStageController.jsx` + `BanGiamKhao.jsx` + `bangThu.js`, máy trạng thái thuần `mayThiNoi.js`, quy chế MỘT nguồn ở `_shared/phanThiNoi.js`, dùng chung với `giam-khao`, `cham-po`, `cham-tcf`): A1/A2 chuẩn bị phần 2+3, B1 CHỈ phần 3 (thẻ phần 2 mở tại bàn, đọc 30 giây), B2 30 phút, C1 60 phút, TCF không phòng chuẩn bị (tâche 2 có 2 phút tại bàn, nằm TRONG 12 phút). Phần chưa tới lượt thì giữ kín. Giấy nháp và vết bút theo sang bàn giám khảo (sessionStorage, xoá khi nộp). Phiên giám khảo của phòng thi: `giam_khao_phien.exercise_id = thi~<attempt>~<phần>`; hàm không trả lời thì tự chuyển sang ghi âm. Bản ghi là MỘT tệp cộng dồn cả bài vì máy chấm chỉ đọc tệp mới nhất. A1 phần 3 có `sujets[].bangGia` (migration 325). `npm run check:phongnoi`. Xem thử `/etudiant/boc-tham?cap=A1|B1|B2|TCF`.
  · **Bàn giám khảo đối đáp theo lượt — 25/12** (chủ dự án: « InteractiveExaminerDesk »; `BanGiamKhao.jsx`): ai nói trước do quy chế (`moLoi` = thí sinh mở lời, máy chủ không cho giám khảo nói câu đầu; `docThoai` + `nen` = pha A độc thoại, rồi pha B 3 đến 6 câu tranh biện dựa trên bản chép độc thoại). Lượt chỉ kết thúc khi thí sinh gửi (nút, Space, Enter, thả tay sau khi nhấn giữ) hoặc chạm trần, KHÔNG có tự ngắt theo khoảng lặng; độc thoại chỉ kết thúc bằng nút. Phòng giám sát: không hiện chữ, không nghe lại, không huỷ lượt (trừ khi máy không có tiếng). « Pardon, pouvez-vous répéter ? » không tính lượt (`xinNhacLai`, tối đa 4 lần mỗi phần). Gửi hỏng thì giữ câu vừa nói, `luot { tiep: true }` xin câu đáp cho lời đã lưu. Số « Lượt trao đổi x/y » là chủ dự án yêu cầu. Thử: `?cap=…&giamsat=1&tieng=0`.
  · **Giám khảo nhập vai, dự phòng, chữa bài hội thoại — 25/12**: luật ở `_shared/phanThiNoi.js` + `giamKhao.js`: tối đa hai câu, không khen (`loiPhongThi`, `boKhen`); đúng MỘT trở ngại ở phần đóng vai, lượt 2 hoặc 3 theo ký tự đầu của attempt id (`troNgai`, cờ `tn`); tranh biện bám luận điểm vừa nêu; đề [JR]/Junior xưng `tu`; câu khép `cauKet` do MÃ nối vào, mô hình không tự khép (`fin` = isPartFinished). AI nghĩ quá 6 giây → `cauDuPhong` (`hoiLai` của đề, rồi bộ chung). Không gọi được máy chủ → bàn thi hỏi tại chỗ (`cb`), từng lượt cất ở `bai-noi/<uid>/<exam>/gk/`, cuối phần gửi `viec:"bu"` chỉ gồm TÊN tệp, máy chủ tự dựng lại câu hỏi. Máy chấm chép lời lượt thiếu (`chepLuot.ts`), có hội thoại thì chấm MỘT lời gọi (chủ dự án chọn tiết kiệm; bài không hội thoại vẫn hai giám khảo), trả `kich_ban` + `tu_nhien`; màn xem lại `src/screens/exam/KichBanNoi.jsx` (xem thử `/etudiant/xem-lai-noi`, `?tcf`). Đổi các hàm chung này thì deploy lại `giam-khao cham-po cham-tcf`.
  · **Thi Nói không cần mic — 26/12** (chủ dự án): CHỈ Thi tiêu chuẩn. Sảnh có nút phụ `data-khong-mic` khi chưa đạt mic (`onVao({ khongMic })`), bàn giám khảo có ô chọn « Trả lời bằng bàn phím khi không tiện nói » (`go`). Lượt gõ gửi `luot { chu }`, dự phòng gửi `bu { chu: [...] }` song song với `tep`; máy chủ đọc `luot_thi.che_do`, phòng giám sát (hoặc không có dòng) → 403 `CHI_NHAN_LOI_NOI`. Lượt lưu cờ `go: true` → máy chấm được dặn không chấm phát âm, màn xem lại ghi rõ. Trang kết quả gọi `coBaiNoi` (bản ghi HOẶC hội thoại) trước khi gọi cham-po/cham-tcf; đã có `diem` thì không gọi cham-tcf. Thử `/etudiant/sanh-thi`, `/etudiant/boc-tham?khongmic&cap=…`.
  · Léon NẰM TRONG bảng ghi chú (09/12 tối, chủ dự án: « tra nghĩa gì cho luôn vào phần ghi chú, còn làm bài thì ẩn chatbot »): bảng ghi chú có hai tab « Ghi chú » | « Hỏi Léon »; `HoiLeon nhung cauGui={{ cau, n }}` dựng khung chat trong bảng (luôn mở, không nút nổi/nút đóng), Tra nghĩa mở bảng, sang tab Léon và GỬI LUÔN câu hỏi (trước đây chỉ điền sẵn vào khung nổi). Léon gắn suốt lúc bảng mở (ẩn bằng CSS ở tab Ghi chú) để không mất câu đang chờ. Chặn gửi lặp bằng ref `daGuiN` (StrictMode). Khung Léon nổi tự ẩn khi có `[data-man-doc]` và bỏ qua SU_KIEN_HOI_LEON lúc đó. Bài được giao (Taking) truyền `leon={false}`: không tab Léon, không công cụ Tra nghĩa (bài có chấm, hỏi AI là gian lận).
- **Lời dẫn đọc đề ở đầu audio bài Nghe luyện tập — 09/12** (lô 57, migration **275** + **276**, đã chạy; `scripts/nhap/lo57_loi_dan_nghe.mjs`). Chủ dự án: « bài nghe audio nào chưa có phần thông báo đề bài thì thêm vào », chọn GHÉP VÀO TỪNG FILE. Mỗi file mới `nghe/dd-<id>.mp3` = consigne đọc bằng giọng `sage` (bỏ thẻ HTML; trống thì « Écoutez le document, puis répondez aux questions. », ghi luôn vào consigne) + 2,5 s lặng + bíp 880 Hz + 1 s lặng + audio gốc (dài thêm 8 đến 13 s). File cũ GIỮ NGUYÊN trong kho. 275: 131 bài đổi `audio_url`, url cũ ở `meta.audioGoc`. 276: 2 bản tin RFI có `meta.audioLuyen` (màn luyện phát audioLuyen, audio_url là bản kiểu phòng thi) đổi audioLuyen, url cũ ở `meta.audioLuyenGoc`. Câu lùi ghi đầu mỗi migration. Kho `exam` (thi thử) KHÔNG đụng. Có `meta.audioLuyen` KHÔNG có nghĩa là đã có lời dẫn (đã nhầm một lần). Bài Nghe mới soạn sau này: chạy lại script (câu chọn loại bài đã có audioGoc/audioLuyenGoc). Token `TTS_ADMIN_TOKEN` để ở `.env.local` (không lên git).
- **Lô 58 — 10/12:** lời dẫn đọc thêm TÊN BÀI (bỏ tiền tố « Écoute A2 : ») trước đề, làm lại từ audio gốc (`meta.audioGoc` / `meta.audioLuyenGoc`) thành `nghe/dt-<id>.mp3`, migration **279** (`scripts/nhap/lo58_loi_dan_ten_bai.mjs`). Đã kiểm: không audio gốc nào có sẵn thông báo đề (109 bài qua `loi_nghe`, 24 bài nghe bằng faster-whisper). Bài Nghe mới: chạy lô 57 rồi lô 58, hoặc sửa lô 57 cho đọc tên bài luôn.
- **Kho luyện tập tải nhẹ — 10/12** (chủ dự án: « vào phần luyện thi load lâu », rồi « làm luôn phần tải câu hỏi khi mở bài »). `loadExercises(store, { nhe })`: câu hỏi chỉ về `id, exercise_id, ord, type` (mỗi câu `payload.__nhe`, bài `__nhe: true`), đủ cho số câu, loại bài, tường phí (RLS vẫn giấu cả mã câu của bài chưa mua). `loadPracticeNhe()` nhớ tạm 3 phút theo người đăng nhập; trang chủ (`usePracticeStore`) và « Luyện thi » (PracticeHub, trừ giáo viên) dùng chung, nên mở Luyện thi sau trang chủ là có ngay. Bỏ bộ nhớ khi có sự kiện `fracile:vip-doi` (PaymentModal phát mỗi lần mở khoá). Mở bài: PracticeHub gọi `taiCauHoiBai(id)` rồi thay câu vào danh sách, chờ thì hiện « đang tải ». `saveExercise` TỪ CHỐI bài còn `__nhe`. Mọi lần đọc trang (`layHet`) giờ lấy tổng ở trang đầu rồi tải các trang sau song song; câu hỏi lọc theo `exercises.store` ở máy chủ (trước đọc hết bảng). Giáo viên, DatNeo, access.js, TeacherScreens vẫn tải đủ. Chưa đo được với tài khoản học sinh thật (khách: kho nhẹ ~0,85 s, lần sau 0 ms).
- **Bảng từ chia nhóm — 10/12** (`BangTuongTac` ở shared/KhoiNoiDung.jsx; chủ dự án: « dàn trải như này thì học sinh sao nhớ hết, phải chia dần dần ra »). MỌI bảng tương tác của Giáo trình (`KhoiBang tuongTac`, cả `mauCau`) từ 9 dòng trở lên chia đều (10/12 chiều mở rộng, trước chỉ bảng có cột « Nghĩa ») thành nhóm khoảng 6 dòng; mỗi lần hiện một nhóm, « Nghe lần lượt » và « Che nghĩa » chỉ áp cho nhóm đó, nút « Nhóm tiếp », nhóm đã qua có dấu tích, cuối cùng « Ôn cả bảng » hiện lại toàn bảng. Nhãn chỉ « Nhóm 1, 2… », không số từ. Học ngữ pháp KHÔNG dùng bảng tương tác nên không chia. Sau mỗi nhóm có **bài nhỏ** (`BaiNhoNhom`, cùng ngày, chủ dự án: « thêm bài tập nhỏ sau mỗi nhóm từ »): nút « Làm bài nhỏ » thay bảng bằng một câu cho mỗi từ của nhóm, xen kẽ Pháp → nghĩa (tự phát âm) và nghĩa → Pháp, 4 phương án (nhiễu trong nhóm trước rồi cả bảng), chấm ngay. Kết thúc KHÔNG hiện điểm: đúng hết thì khen, sai thì liệt kê từ cần ôn + « Làm lại » + « Nhóm tiếp ». Bài nhỏ ghép cột tiếng Pháp chính với cột nghĩa, không có thì với cột khác đầu tiên có chữ ở ≥ 60 % dòng; câu hỏi dùng tên cột (« → Quốc tịch (nam / nữ)? »). Bảng không có cột tiếng Pháp: chia nhóm, không bài nhỏ. XP: rpc `ghi_bai_nho(p_ma, p_dung, p_tong)` (migration **277**), `p_ma` = băm nội dung nhóm (`maNhom`), qua `cong_xp` lý do `bai_nho`, least(3, 1 + đúng/3), chỉ lần đầu mỗi nhóm, tối đa 10 lần có XP/ngày; màn kết thúc hiện « +N XP » khi có. Màn kết quả bài tập (`theKetQua` trong PracticeWorkspace, cả ManDoc) cũng hiện « +N XP »: khi có `luotId`, gọi rpc `xp_vua_nhan()` (migration **278**, tổng sổ XP của người gọi trong 2 phút theo giờ máy chủ, loại hoàn thành bài + điểm danh + mốc chuỗi) qua `docXpVuaNhan()` ở `shared/xp.js`; bằng 0 mà bị trần cắt thì báo đã đủ XP hôm nay, làm lại (0 XP) thì không hiện gì.
  · **Bài nhỏ nhiều dạng — 10/12** (chủ dự án: trắc nghiệm 4 phương án đơn điệu; yêu cầu ở `docs/prompt-bai-nho-tuong-tac.md`). `BaiNhoNhom` thay bằng `src/shared/baiNho/BaiNho.jsx`: mỗi lượt 4 đến 6 hoạt động khác dạng, dễ đến khó, lấy trong 8 dạng: Nối cặp, Lật thẻ nhanh (bậc 1), Nghe và chọn, Xếp vào nhóm, Điền vào câu (bậc 2), Ghép chữ, Gõ lại từ (bậc 3), Nói theo (sau cùng). Mỗi dạng một file cùng thư mục, cùng giao diện `({ tu, tatCa, nhom, nhanCot, o, onXong(tuSai) })`. Đọc bảng ở `phanTichBang.js` (thuần: cột tiếng Pháp, cột ghép, ô gộp « mot: nghĩa », câu ví dụ trong bảng, cách phân loại cho Xếp nhóm: mạo từ, cột 2 đến 3 giá trị, hoặc hai cột tiếng Pháp), chọn dạng ở `chonDang.js` (thuần, `lapLuot`, `lapHoiLai`): dạng nào thiếu dữ liệu thì không xuất hiện, từ sai được hỏi lại ở cuối lượt bằng một dạng KHÁC dạng đã sai, « Làm lại » đổi thứ tự và đổi dạng. Nói theo chỉ khi có bộ nhận giọng, chưa tắt nói (`mcf-tv-tat-noi`) và đã đăng nhập, không bao giờ tính sai. XP KHÔNG đổi: `ghiBaiNho` một lần mỗi lượt, p_dung = số từ đúng ngay lần đầu. Bảng 3 đến 8 dòng có nút « Làm bài nhỏ » dưới bảng; bảng chia nhóm thêm « Ôn tập tổng hợp » ở « Ôn cả bảng ». Phím: khung tự lấy tiêu điểm và lấy LẠI khi nút đang giữ tiêu điểm bị gỡ (không thì phím 1 đến 4 chết sau câu đầu); kéo thả luôn có cách bấm. Âm thanh tách ra `shared/docCau.jsx` (tránh import vòng). Rà soát: `node scripts/giao-trinh/ra-bai-nho.mjs [--kiem]` ghi `docs/bai-nho-ra-soat.md` (10/12: 114 bảng, 97 có bài, 17 không vì là bảng thông tin hoặc bảng chữ cái, không có cột tiếng Pháp). Bảng CHIA ĐỘNG TỪ (tên cột là động từ nguyên mẫu, `tuChiaDongTu`; 5 bảng A1) không ghép cột với cột (từng ra « je suis ↔ j'ai »): mỗi dạng chia là một từ « động từ · chủ ngữ » ↔ « nous sommes », Xếp nhóm theo động từ; « il / elle / on est » thành « il est » vì đáp án không được chứa « / » (`bienThe` tách theo đó). Cùng ngày, ba loại bảng nữa: bảng LỊCH (cột đầu « Jour / Heure » là thứ hoặc khung giờ « 8 h 30 à 9 h 30 », hay tên cột là thứ: lịch tuần, thời khoá biểu, thực đơn) là tài liệu đọc hiểu nên KHÔNG có bài nhỏ (`laBangLich`); bảng SỐ viết gộp « 0 zéro • 1 un • 2 deux » tách mỗi số một từ chữ ↔ số (`tuBangSo`); bảng HAI NỬA (tên cột lặp theo khối, « Số | Chữ | Số | Chữ ») xếp chồng nửa phải xuống rồi phân tích như thường (`khoiLap`), trước đó nửa phải không bao giờ được hỏi (gồm cả bảng từ mượn, vật nuôi, việc nhà). Chia nhóm (`chiaDoan`, dùng chung cho BangTuongTac và bản rà soát): theo dòng như trên, nhưng thêm nhóm tới khi không nhóm nào quá `TU_TOI_DA` = 8 từ, ranh giới theo số từ cộng dồn và vẫn cắt ở ranh giới dòng; nên bảng ngắn mà nhiều từ mỗi dòng (bảng số 6 dòng 38 số, chia động từ 6 dòng 18 dạng) giờ cũng chia nhóm. `ra-bai-nho.mjs --kiem` đỏ khi có nhóm quá 8 từ (đã thử phá). Ô gộp có nút nghe NGAY vế tiếng Pháp, nghĩa chữ nhạt phía sau (cùng ngày); ở cột không phải tiếng Pháp chỉ nhận vế sau « : » hoặc vế trước « : » không có chữ số, KHÔNG nhận dạng ngoặc (« Chào (gặp hoặc chia tay) » từng bị đọc thành « Chào » bằng giọng Pháp). Chưa thử: Nói theo và ghi XP với tài khoản thật (preview là khách).
  · **Chuỗi đọc + khu kiến thức làm lại — 12/12** (chủ dự án: bảng số đọc « zéro zéro »). Gốc lỗi: ô hiển thị « 0 zéro • 1 un • 2 deux » được đưa NGUYÊN cho giọng fr-FR (chữ số + chữ). Nay mọi lượt đọc bằng giọng trình duyệt ở `shared/docCau.jsx` đi qua `chuoiDoc` (`shared/chuoiDoc.js`, thuần): bỏ chữ số đứng ngay trước số viết bằng chữ (giữ « 20 euros »), phiên âm [..], ngoặc tiếng Việt, tách theo • → = ; « / », « ... » thành dấu phẩy; tra file âm thanh vẫn theo chuỗi gốc. Ca kiểm trong check:giaotrinh. Giao diện (`shared/hocBang.jsx`): thanh nhóm có viên trượt (framer layoutId) + « x/n nhóm đã xong » (chủ dự án yêu cầu), bảng số thành lưới THẺ MỖI SỐ (bấm cả thẻ là nghe, tô gạch nối và « et »), thẻ từ lưới tự co (auto-fill), loa đang đọc hiện sóng âm `.mcf-eq`, thẻ hiện dần `.mcf-rise`, thanh hành động có vạch ngăn. Đoạn giáo trình CHỈ gồm một `<ul>` ≥ 2 mục thành khung « Ghi nhớ nhanh » (KhoiGiaoTrinh: nhãn = vế trước « : » nếu ngắn, ví dụ tiếng Pháp trong ngoặc thành nhãn nghe, dãy « 06 12 45 33 21 → … » thành khối cặp số). Cùng ngày mở rộng cho MỌI bài từ vựng (mã bài có « -tv- », GiaoTrinhA1 truyền `tuVung` qua KhoiGT → KhoiBang): bảng 2 đến 4 cột bất kỳ thành thẻ, ô phụ/ô đối mang tên cột làm nhãn, ô liệt kê « • » thành nhãn rời; bảng hai nửa và bảng ô gộp mỗi TỪ một thẻ (`TheMuc`; bảng chữ cái không rút được từ thì ghép từng cặp ô). Bài ngữ pháp, khởi động giữ khuôn cũ (chỉ « Từ | Nghĩa » mới là thẻ).
- **Bài xếp lớp năm dạng + gợi ý đầu câu — 12/12** (chủ dự án; migration **286**, sinh bằng `node scripts/nhap/gt_a1.mjs --xepLop --so=286`). 30 câu `gta1p0xl` soạn lại: 11 qcm, 3 apparier, 6 fill, 5 ordre, 5 Đúng/Sai (qcm hai phương án cố định « Vrai », « Faux », KHÔNG dùng `vf`), dễ đến khó, `topicTag` trong payload. Ghi đè câu THEO ID (on conflict do update), không xoá câu nào: bài có 1 lượt làm cũ. Gợi ý KHÔNG nằm trong payload mà ở `goi_y_cau` (một bước, 'duyet', nguon 'giao_vien'; bước lộ đáp án theo `_goi_y_lo_dap_an` thì về 'nhap'), nên đi đúng đường `xem_goi_y` có sẵn (ghi sự kiện, đúng nhờ gợi ý = q 3). Giao diện chung cho MỌI bài luyện tập: `NutGoiY` có `children` = tiêu đề câu thì nút pill « Gợi ý / Ẩn gợi ý » đứng bên phải tiêu đề, khung gợi ý trượt mở (grid-rows 200 ms) giữa đề và phương án; màn kết quả nhắc « Bạn đã mở gợi ý ở N câu » (chủ dự án yêu cầu số này). Mỗi thẻ có nhãn dạng câu (`nhanDang`); Đúng/Sai hai nút lớn, nhóm ManDoc loai `vraiFaux`; ô điền có thanh ký tự dấu (`OTraLoi banPhimDau`, chèn ở con trỏ). Xếp câu, nối cặp dùng lại `OrdreBlocks`, `GhepCap`. Xem thử: « Luyện tập theo trình độ » → « Xem màn làm bài » + « Bài đọc ».
- **Dòng « hoàn thành » + làm bài toàn màn hình — 10/12.** GiaoTrinhA1: dòng xong (bài đọc trong `DongBai`, bài tập trong trang bài) có nền `DONG_XONG` (xanh nhạt, viền ok), huy hiệu `DauBai tt="xong"` ô vuông nổi (lần hai cùng ngày: bỏ đốm lấp lánh), vạch xanh trái `VachXong`, nền chuyển xanh nhạt → trắng, dòng phụ `ChipXong` « Hoàn thành » chữ xanh; bài tập đã làm có nút viên « Làm lại » (biểu tượng RotateCcw), chưa làm có nút xanh « Làm bài ». PracticeWorkspace nhận `toanMan` (PracticeHub truyền cho mọi người trừ giáo viên): vào thẳng chế độ tập trung phủ kín, không thanh bên; FocusShell với `onThoat` đổi nút thành « Quay lại » (rời bài, hỏi lại nếu đang dở `hoiRoi`), KHÔNG gắn Escape. Bài Đọc/Nghe vốn đã toàn màn (ManDoc). Trang BÀI giáo trình (11/12, chủ dự án) cũng toàn màn: `TrangBai` dựng `ManDoc motTrang` (một cột, portal ra body vì cha có transform), có bút tô, ghi chú, tra nghĩa Léon, cỡ chữ, bản tối; đoạn tô lưu ở `so_tu` với exercise_id `gt:<mã bài>`; Báo lỗi gửi exercise_id `gt:<mã bài>` (migration **285** nới rpc bao_loi_bai theo khuôn mã, không đối chiếu DB), giáo viên thấy tên bài giáo trình ở tab « Bài luyện », không có nút « Mở bài ». Bố cục trang bài (11/12, chủ dự án): màn ≥ 1024 px chia 65/35, cột phải dính khi cuộn gồm « Góc ngữ cảnh » (khối hoiThoai, luuY dựng thành « Mẹo của Léon », loi) và thẻ « Bài tập thực hành » (hiện số câu, theo yêu cầu chủ dự án); màn hẹp giữ nguyên thứ tự khối. Thanh dưới có « Phần x/y » + thanh tiến độ (vị trí bài trong chủ đề, `giuaChan` của ManDoc). Bảng từ (cột đầu tiếng Pháp + một cột nghĩa, ≤ 4 cột, không phải chia động từ hay lịch) dựng thành THẺ (`TheTu` trong KhoiNoiDung.jsx): cột phụ thành nhãn màu theo từ khoá (`mauNhan`), câu ví dụ tiếng Pháp thành hộp có loa; KHÔNG có dòng dịch câu ví dụ vì dữ liệu không có. Hội thoại mẫu + « Mẹo của Léon » (11/12, chủ dự án): soạn thêm ở `src/content/giaoTrinh/a1/boSungCd1..5.js` (khối hoiThoai có `vi` cho nút « Xem bản dịch », luuY tiêu đề « Mẹo của Léon ») và `boSungHoiNguPhap.js` (hội thoại cho bài ngữ pháp có văn bản dẫn nhập dạng đoạn văn); index.js nối vào CUỐI khối của bài, không sửa file docCd*.js sinh từ Word. Đủ 60 bài từ vựng + ngữ pháp CĐ1 đến CĐ5; bài đã có « Ghi nhớ » thì không thêm mẹo. Bài chỉ một đối tượng (doiTuong JR) thì khối bổ sung KHÔNG được mang doiTuong khác (check:giaotrinh). Bài nhỏ « Nối cặp » (11/12, chủ dự án): thẻ tiếng Pháp nền đậm có loa, thẻ nghĩa viền mảnh kèm nhãn ngữ cảnh `t.nguCanh` (vế tiếng Việt ≤ 28 ký tự của cột phụ, `phanTichBang`; màu qua `mauNhan`, nay ở baiNho/chung.jsx để KhoiNoiDung và bài nhỏ không import vòng), hiện « x/y cặp » (chủ dự án yêu cầu), nối sai thì nhắc nghĩa của từ vừa chọn, « Xáo lại » làm lại từ đầu. Câu « Điền vào câu » chỉ dùng khi phần còn lại có ≥ 3 từ (`dienDuoc`) và luôn hiện gợi ý nghĩa. Cột phải trang bài: mẹo lên trước hội thoại; thẻ bài tập hiện điểm cao nhất. Cùng ngày, mọi dạng bài nhỏ cùng kiểu đó (`chung.jsx`): `KhungDe` (khung đề nền đậm), `PhuongAn` thành thẻ có ô số phím tắt, đúng nháy xanh, sai rung đỏ; `ChamTienDo` thành thanh + « x/y » (chủ dự án yêu cầu, thay chấm tròn không số); Nghe và chọn có nút nghe tròn lớn; Lật thẻ, Gõ lại hiện nhãn ngữ cảnh.
- **Phiếu tổng kết PDF cho học sinh — 10/12** (chủ dự án; `screens/giaoTrinh/PhieuTongKet.jsx`, kiểu `.mcf-pk-*` trong base.css). Bài « Phiếu tổng kết » (`…-tong-ket`) của mỗi chủ đề có nút « Tải phiếu tổng kết (PDF) »: khung xem trước (tờ A4 co theo `zoom`), ô tên in trên phiếu (lấy sẵn `display_name`, sửa được), « Tải PDF » = `window.print()` (đặt tạm `document.title` làm tên tệp). Trang 1: bảng của bài, mỗi dòng một thẻ, ý ngăn « • » thành từng dòng; trang tự dài ra nếu nhiều mục. Trang 2 CHỨNG NHẬN mang tên học sinh, chỉ khi mọi bài của chủ đề (trừ chính phiếu và bài `sapCo`) có `tt === "xong"`; chưa đủ thì khung nói tên các bài còn lại, không đếm số. In: `body > *:not(.mcf-in-cn):not(.mcf-in-phieu)` ẩn, trang dùng `@page phieu` (A4 dọc, lề 0) để không dính `@page` ngang của chứng nhận Thành tựu. Đã thử ở preview (khung, 375 px, bản tối, giả lập in); CHƯA in thật ra tệp PDF và chưa xem Chủ đề 2 đến 4. Cùng ngày (chủ dự án: bảng « Cần nhớ | Nội dung » nhồi ý bằng « • » « không ai viết kiểu này »): bài tổng kết Chủ đề 1 đến 4 viết lại thành khối `tomTat` { muc: [{ ten, y: [[câu tiếng Pháp, giải thích]], chia: [[động từ, dạng chia]], ghi }] } (sửa tay trong docCdN.js); màn hình dựng `TomTat` ở KhoiGiaoTrinh.jsx (thẻ, nút nghe, bảng chia nhỏ, ghi chú vàng; không chia nhóm, không bài nhỏ), PDF đọc cùng dữ liệu (bài cũ dạng `bang` vẫn đọc được). Chủ đề 5 đến 9 chưa có phiếu: soạn thẳng dạng `tomTat`.
- **Bỏ dòng « voix de synthèse » khỏi đề bài — 01/11** (migration 178, theo chủ dự án, đảo quyết định 02/10). 29 bài Nghe A1; bản cũ ở `_sao_luu_consigne_0111`. Bài nghe mới KHÔNG thêm dòng này. Trang pháp lý vẫn nói audio luyện nghe là giọng tổng hợp, giữ nguyên.
- **Thư viện bài là bài bổ sung — 01/11** (`baiThuVien` ở PracticeHub). 11/11 (chủ dự án): tab « Thư viện bài » ĐÃ ẨN với học sinh; 23/12 (chủ dự án) bỏ luôn thanh « Theo trình độ / Thành tựu »: vào là cây trình độ, « Thành tựu » là nút nhỏ cuối hàng « Đổi kỳ thi » (`LuyenTheoCap`, prop `onThanhTuu`), trang đó có nút « Về bài luyện ». Học sinh chỉ thấy bài KHÔNG thuộc cây (`!kyNhoCuaBai(e)`), không tính vào tiến độ, hạng, chứng nhận; danh mục rỗng thì ẩn. Giáo viên vẫn thấy cả kho để quản lý. Muốn bài vào Thư viện thì đừng gắn `kyNang` và đừng ghi id trong `kyNang.js`.
- **Thứ tự cây áp cả ngoài cây — 01/11** (`khoaThuTu`, `khoaBai` ở PracticeHub). Mở thẳng qua state `moBai` (ô tìm kiếm, Tiến bộ VIP) gặp `ManKhoaThuTu` ở màn quiz. Gợi ý trang chủ lọc bài chưa tới lượt qua `chonDeXuat({ boQua })`. Bài đã làm luôn mở lại được; bài không thuộc cây, bài khoá phí và giáo viên không bị chặn. Bài giao ở kho riêng (`/etudiant/devoirs`), không đi qua đây. Màn quiz phải chờ `loaded` mới xét, chưa có `hist` thì bài đã làm bị khoá nhầm.
- **Nền đo lường Phần A — 06/12** (kế hoạch `docs/ke-hoach-tien-bo-that.md`, phân tích + trạng thái `docs/phan-tich-A-muc-tieu.md` mục 8). Quyết định chủ dự án: học sinh KHÔNG xem chỉ số; gắn nhãn kiến thức để Phần E; sự kiện giữ 180 ngày rồi gộp theo tuần.
  · `answers.ms_spent`: PracticeHub và ExamMode đo thời gian từng câu (`shared/demThoiGianCau.js`), `grade` ghi.
  · `su_kien_hoc` (240): ghi CHỈ qua `ghi_su_kien` (≤ 50 sự kiện/lượt, 2 000/24 giờ, du_lieu ≤ 512 byte, chỉ số đếm và mã), client `shared/suKien.js` gom 10 giây; pg_cron `don-su-kien-cu` (Chủ nhật 03:00 VN) gộp dòng quá 180 ngày vào `su_kien_hoc_tuan` rồi xoá. Thêm loại sự kiện mới thì sửa CẢ CHECK, bộ lọc trong hàm và `LOAI_SU_KIEN` (check:sukien canh).
  · Tiến độ Luyện tập (242): `luyen_tap_luot`, trigger trên attempts ghi khi nộp (bài `meta.ghiAm` cộng điểm nói từ `po_ai_nhan_xet`); đọc qua `docTienDo()` (`shared/tienDoLuyenTap.js`) → RPC `tien_do_luyen_tap`, hỏng thì lùi blob `mcf-ph-<tên>`. PracticeHub VẪN ghi blob sau mỗi lần nộp cho nhánh lùi; tab « Suivi » giáo viên đọc bảng theo id tài khoản từ 06/12 (người được mời chưa đăng ký vẫn đọc blob theo tên). 9 blob `p:mcf-ph-*` (34 mục, phần lớn tháng 7-8) là dữ liệu mồ côi: đã kiểm 06/12 mọi cách ghép (tên, username, email, lượt nộp ±10 phút), không ra ai; chủ dự án chọn ĐỂ NGUYÊN. Đừng ghép theo tên gần giống, đừng xoá khi chưa hỏi; khi bỏ nhánh lùi blob thì chép chúng vào bảng `_sao_luu_*` trước.
  · `profiles.ky_thi`, `profiles.ngay_thi` (244/246): ghi qua `dat_muc_tieu_thi`, KHÔNG qua update_my_profile. `to_date('2027-02-31')` NÉM 22008 trên Postgres này (giả định « cuộn ngày » ở 051 sai): bọc exception.
  · `chi_so_hoc_sinh(p_user)` (247–250, chỉ is_teacher()): mọi chỉ số đi qua `_chi_so_o` (dưới ngưỡng = không có gia_tri), ngưỡng ở `_chi_so_nguong()` khớp bảng trong bản phân tích; `_thang_pe` chép delfGrille.js. Giao diện `screens/teacher/HoSoHocTap.jsx` trong StudentDossier, đọc qua `giaTri()` (`shared/chiSo.js`). Xem thử: /preview.html → « GV: Hồ sơ học tập ». Sửa `_chi_so_tinh` thì sửa 247 VÀ viết migration mới chép nguyên thân hàm (check:chiso so hai bản).
  · Hàm plpgsql: cột tạm trùng tên biến (`as r` cạnh `r record`) không lỗi lúc tạo, chỉ ném 42702 lúc chạy; db push xanh không chứng minh hàm chạy được. Kiểm bằng claim giả trên dữ liệu thật (`scripts/kiem-chiso-gv.sql`). `db query --read-only` chạy bằng vai không có quyền execute hàm đã thu quyền.
- **Hiện trạng Phần B — 06/12** (`docs/phan-tich-B-hien-trang.md`; B1, B2 trong kế hoạch đã sửa theo). Chỉ đo, không đổi mã hay database. Đo lại: `scripts/do-hien-trang-B.sql`, `do-nhan-ky-nang.sql`, `do-diem-yeu-B.sql` (chạy `--read-only`), `check:hientrang` canh tham chiếu và SQL chỉ đọc.
  · Chuỗi ngày đọc `ngay_hoc` (trigger, 153), KHÔNG đọc `daily_activity`; `daily_activity` tự khai được qua RPC và `minutes` luôn 0 (cố ý). H1 của `chi_so_hoc_sinh` đọc `ngay_hoc` từ 251 (chủ dự án quyết 06/12); check:chiso cấm quay lại `daily_activity`.
  · `po_cham.diem` có thể là học sinh tự chấm (`nguon='tu_cham'`), từ 251 N3 KHÔNG lấy điểm tự chấm: chỉ `nguon` ai/giao_vien, tự chấm đè thì cộng điểm tiêu chí AI trong `ai_goi_y->'diem'` (check:chiso canh).
  · `reviews` (học sinh có quyền UPDATE lịch ôn) và `ngu_phap_cau_sai` (trình duyệt tự báo đúng sai) là dữ liệu học sinh sửa được: « Ôn hôm nay » muốn dựa vào thì chuyển phần tính lịch sang máy chủ trước.
  · Nhãn: `point_gram` 7 %, `competence` 2 % (mức câu), `meta.kyNang` 56 % (mức bài); Nghe, Đọc và kho thi thử gần như trống. `xem_goi_y` có trong ràng buộc `su_kien_hoc` nhưng chưa chỗ nào ghi; « đổi đáp án » chưa có loại sự kiện.
  · Đo quyền thật bằng `pg_policies` và `has_column_privilege('authenticated', …)`: RLS « ALL » trên answers/attempts không có nghĩa là học sinh ghi được (không có quyền cột).
- **Nguyên tắc sư phạm Phần C — 06/12** (`docs/phan-tich-C-nguyen-tac.md`; Phần C của kế hoạch đã ghi nguồn). Chỉ nghiên cứu và đo, không đổi mã. Đo lại: `scripts/do-nguyen-tac-C.sql` (`--read-only`).
  · Phần D PHẢI theo 10 luật ở mục 3 của bản phân tích. Quan trọng nhất: L1 đáp án chỉ hiện sau khi trả lời; L4 câu sai gặp lại ở ngày KHÁC rồi giãn dần; L5 MỘT thuật toán lịch ôn ở máy chủ (hiện có hai: SM-2 `shared/sm2.js` cho Flashcard, nhân đôi tối đa 60 ngày ở 149 cho ngữ pháp); L7 xen kẽ chỉ các mục dễ lẫn, không trộn danh sách từ (Brunmair và Richter 2019: từ ngữ thì học khối tốt hơn); L9 « 85 % » là giả định từ mô hình, không phải ngưỡng chứng minh.
  · Bản kế hoạch cũ nói quá hai chỗ, đã sửa: « đúng 70 đến 85 % » (không có nguồn cho 70 %), « trộn nhiều chủ điểm » (không đúng chung cho từ vựng). Ngưỡng T6 (0.6 / 0.9) giữ nguyên; check:nguyentac canh khớp với chiSo.js.
  · Chủ dự án quyết 06/12: GỘP lịch ôn về một thuật toán ở máy chủ (đầu bước « Ôn hôm nay »); liên tục đúng trên 90 % thì tự đưa bài khó hơn (không hiện số); viết lại BẮT BUỘC một lần mỗi bài viết (chưa nộp bản sửa thì bài chưa xong).
  · Số đo: 810 / 1 187 lần gặp lại một câu là ngay trong ngày; 92 / 113 ngày học chỉ một kỹ năng; 141 / 310 lượt Luyện tập đúng trên 90 %; câu Dịch 0 % có lời giải. Phiếu chấm Viết ở Luyện tập không lưu vào `pe_ai_goi_y` nên số lần viết lại chưa đo được.
- **Lịch ôn chung ở máy chủ, Phần D chặng 1 — 06/12** (migration 252, `npm run check:lichon`, `scripts/kiem-sm2-may-chu.mjs`). Quyết định chủ dự án (chặng 0): « Ôn hôm nay » cho mọi người, không giới hạn; kiểm tra định kỳ chỉ mời; học sinh chỉ thấy thanh tiến độ, không số; thẻ ở trang chủ + mục menu nhóm « hoc ».
  · `_sm2_buoc()` chép NGUYÊN công thức `onLai` (sm2.js), làm tròn bằng `round(numeric)`; thêm L4 (đúng khi chưa đến hạn không đổi lịch) và L6 (quãng không vượt ngày thi `profiles.ngay_thi`). Đổi sm2.js thì đổi cả 252 (check:lichon so hằng số và mô phỏng 980 ca; kiem-sm2-may-chu so trên DB thật).
  · Bảng `lich_on` (loai cau | ngu_phap | loi_viet), học sinh chỉ ĐỌC. Câu 'cau' KHÔNG chấm qua RPC: chấm ở `cham-on-tap`, trigger trên `on_tap_luot` và `answers` cập nhật lịch (chỉ câu máy chấm được, có lời giải, kho practice/assignment). `cham_muc_on(loai, ma, ket_qua, cau)` cho 'the' (reviews bộ giáo viên), 'so_tu', 'ngu_phap'. `muc_on_hom_nay(n)` trả mục đến hạn không kèm đáp án, chỉ `con_nua` chứ không tổng số.
  · `ghi_cau_ngu_phap` ghi cả bảng cũ lẫn `lich_on` tới chặng 4; quyền UPDATE lịch của học sinh trên `reviews`/`so_tu` chỉ thu SAU khi trình duyệt chuyển sang `cham_muc_on`.
- **« Ôn hôm nay », Phần D chặng 2 — 06/12** (migration 253, `/etudiant/on-hom-nay`, `screens/student/OnHomNay.jsx`, `shared/onHomNay.js` + luật thuần `shared/onHomNayLuat.js`, `npm run check:onhomnay`). Mục menu nhóm « hoc » + thẻ `TheOnHomNay` trên trang chủ (ẩn khi lỗi). Phiên 10 mục, CHỈ thanh tiến độ, không số (quyết định chặng 0). Câu kho ('cau', chỉ qcm/fill/conj, 253 lọc bằng `_cau_on_duoc`) chấm ở `cham-on-tap` với `che_do: 'on_hom_nay'` (trả lời giải cả khi đúng) và `khong_nho: [qid]` (« Không nhớ » = sai, nhận đáp án + lời giải); câu ngữ pháp chấm tại chỗ bằng `content/nguPhap/cham.js` (tách khỏi NguPhap.jsx để hai màn chấm như nhau) rồi báo qua `ghi_cau_ngu_phap`; thẻ qua `cham_muc_on`, đối chiếu `so_dong`. `xepXenKe`: mục cùng nhóm (point_gram / kỹ năng nhỏ / bài ngữ pháp) không đứng liền, thẻ gom khối cuối. Xem thử: /preview.html → « Ôn hôm nay: … ». Phải `db push` (253) và deploy lại `cham-on-tap`. 254: chấm thẻ `so_tu` (đổi reps/lapses/due_at) cũng ghi `ngay_hoc`; trước đó ôn thẻ tự tạo không giữ chuỗi.
- **Tự đưa bài khó hơn, Phần D chặng 3 — 06/12** (migration 255, luật thuần `shared/doKho.js`, đọc dữ liệu `shared/duLieuDoKho.js`, `npm run check:dokho`). Không bảng mới. `du_lieu_do_kho()` trả 60 lượt Luyện tập máy chấm gần nhất của chính học sinh (đọc `attempts` mode practice, bỏ bài `ghiAm`; KHÔNG đọc `luyen_tap_luot` vì bảng đó mới ghi từng lượt từ 06/12) + tỉ lệ đúng chung từng bài có từ 20 câu trả lời. « Liên tục đúng trên 90 % » = 3 lượt gần nhất của cùng kỹ năng LỚN (A2-CO…) đều > 0,9 (giả định, kiểm bằng D2). Khi đó `baiTiepTheo(..., goiY)` chọn bài khó nhất trong các bài ĐANG TỚI LƯỢT (cả đường đi + cùng kỹ năng ở trình độ kế tiếp): cấp CECRL trước, cùng cấp thì tỉ lệ đúng chung thấp hơn, chỉ khi cả hai bài đủ mẫu. Không mở khoá gì, không hiện số. « Ôn hôm nay » thêm `SO_KIEM_CON_NHO` (2) câu « kiểm còn nhớ » từ `cau_kiem_con_nho()` (đúng ở lần gần nhất, cách từ 21 ngày, không có trong `lich_on`); kỹ năng đang vượt thì câu khó hơn của nó lên trước. Sai ở đó thì vào lịch như mọi câu. Phải `db push` (255). Thử: `scripts/kiem-do-kho.sql` (claim giả, rollback).
- **Flashcard + ngữ pháp vào lịch chung, Phần D chặng 4 — 06/12** (migration 256, 257). Mọi lần chấm thẻ (bộ giáo viên 'the', thẻ tự tạo 'so_tu') đi qua `chamTheChung()` ở `shared/theGhiNho.js` → `cham_muc_on`, trình duyệt KHÔNG còn tự tính và gửi due_at / interval_days; câu « Học ngữ pháp » báo qua `ghiCauNguPhap` → `cham_muc_on('ngu_phap')`. Tab « Ôn ngữ pháp » (TienBoVip) đọc `lich_on` lọc `user_id` (policy giáo viên đọc mọi dòng). Từ 06/12 không còn chỗ nào gọi `cham_the`, `ghi_lan_on`, `ghi_cau_ngu_phap` (hàm chưa drop); `ngu_phap_cau_sai` thôi nhận ghi, giữ làm sao lưu. 256: trigger `ngay_hoc` trên `lich_on` bắt cả INSERT (câu sai lần đầu là một insert). 257 thu quyền UPDATE lịch của học sinh trên `reviews`/`so_tu` (giữ tu, nghia, ghi_chu, ten_bai) và execute hai hàm cũ; đưa vào migrations 07/12 sau khi chủ dự án xác nhận ôn thẻ thật lưu được (tab cũ chưa Ctrl+F5 sẽ báo « Không lưu được »). check:lichon mục 8 canh.
- **Viết lại bắt buộc, Phần D chặng 5 — 07/12** (migration 258, `shared/vietLai.js`, `npm run check:vietlai`, thử DB `scripts/kiem-viet-lai.sql`). Bài Luyện tập thuộc kỹ năng Viết DELF (`meta.kyNang` `…-PE-…`), không ghi âm, 1 hoặc 2 câu tự luận (70 bài đo 07/12) chỉ « xong » khi MỌI câu tự luận có phiếu bản sửa. Không áp: thi thử, TCF (cham-tcf), bài không có `meta.kyNang`, bài từ 3 câu tự luận (A2-PE-2 « c'était super » 6 câu: viết lại vượt hạn mức 6 lượt/ngày).
  · `pe_ai_goi_y.attempt_id`, `lan_thu` do TRIGGER `pe_goi_y_lan` điền (bỏ mọi giá trị gửi lên): bản thứ mấy của cùng câu hỏi, cùng người, ở Luyện tập; « Chấm lại » cùng câu trả lời giữ số cũ. cham-pe KHÔNG đổi, không phải deploy.
  · `luyen_tap_luot.trang_thai` ('xong' mặc định | 'cho_viet_lai'): `ghi_luot_luyen_tap` ghi lượt bài viết là cho_viet_lai; trigger `pe_goi_y_viet_lai` chuyển thành xong khi phiếu lan_thu ≥ 2 phủ mọi câu tự luận của lượt. `tien_do_luyen_tap` chỉ đọc 'xong' (hạng, chứng nhận, khoá thứ tự, « Bài tiếp theo »). Dòng cũ giữ 'xong'. Sửa `ghi_luot_luyen_tap` lần sau thì chép từ 258, không từ 242. RPC `bai_cho_viet_lai()` cho băng nhắc ở màn làm bài.
  · Trình duyệt: PracticeWorkspace HOÃN `onFinish` (lịch sử, blob) tới khi `NhanXetVietLuyen` báo đủ lan_thu ≥ 2 (`trangThaiVietLai`); đọc lan_thu bằng select `pe_ai_goi_y` sau khi chấm. Không đọc được (chưa có 258) thì cư xử như trước.
  · Lỗi còn lại trong phiếu bản sửa (tối đa 8, đoạn trích ≤ 160 ký tự) → `lich_on` loại 'loi_viet', ma = `<id phiếu>:<vị trí>`, hạn 3 ngày sau; không chép chữ bài viết. `muc_on_hom_nay` trả đoạn sai + giải thích, KHÔNG trả `sua`; chấm ở `cham_loi_viet(ma, tra_loi, khong_nho)` (không phân biệt hoa thường, dấu câu cuối, nháy cong; dấu tiếng Pháp vẫn tính).
  · Chi phí AI: mỗi bài viết giờ tốn HAI lượt chấm (bản đầu + bản sửa), cùng hạn mức 6 lượt/ngày của cham-pe (VIP không giới hạn).
- **Gợi ý thay đáp án, Phần D chặng 6 — 07/12** (migration 259, 260; `shared/goiY.js` luật thuần, `shared/goiYDuLieu.js`, `screens/practice/NutGoiY.jsx`, `/professeur/goi-y` = `screens/teacher/DuyetGoiY.jsx`, `npm run check:goiy`, thử DB `scripts/kiem-goi-y.sql`).
  · `goi_y_cau` (tối đa 3 bước, nhap | duyet | bo) KHÔNG nằm trong payload, KHÔNG khoá ngoại tới questions (lưu bài có lúc xoá rồi chèn lại câu). Bảng khoá kín, không policy: học sinh chỉ qua `cau_co_goi_y(qids)` (id + số bước) và `xem_goi_y(qid, buoc)` (một bước, chỉ bản đã duyệt, bước sau đòi bước trước trong 3 giờ, 300 lần / 24 giờ). Giáo viên qua `ds_goi_y_giao_vien()` (kèm đáp án) và `luu_goi_y` (từ chối DUYỆT bản có bước chứa nguyên đáp án, `_goi_y_lo_dap_an` khớp `buocLoDapAn`).
  · `xem_goi_y` tự ghi `su_kien_hoc` 'xem_goi_y' ở máy chủ (client không ghiSuKien loại này). Trigger `answers` và `on_tap_luot`: trả lời ĐÚNG trong 3 giờ sau khi mở gợi ý của câu → 'dung_co_goi_y' (q 3); một lần mở chỉ tính một lần trả lời (`dung_luc`). `_lich_on_ghi` 259 = 252 + một ngoại lệ: đúng nhờ gợi ý ở câu chưa có trong lịch vẫn TẠO dòng (gặp lại sau 1 ngày). Sửa `_lich_on_ghi` lần sau thì chép từ 259.
  · Bản nháp: chọn câu bằng `scripts/goi-y/chon-cau-kho.sql` (chỉ đọc), viết vào `scripts/goi-y/nhap-lo<N>.json` (kèm `dapAn` để máy kiểm, không nạp), sinh migration bằng `node scripts/goi-y/sinh-sql.mjs nhap-lo<N>.json <số>` (chỉ 'nhap', không đè). Không viết gợi ý cho câu Nghe chưa có lời chép. Lô 1: 9 câu. Lô 2 (264): câu `qmuof28wy013` (« ______ côté de la gare »), đáp án sửa thành « à » ở 263; đáp án một ký tự nên máy không kiểm được lộ đáp án, phải đọc tay.
- **Kiểm tra định kỳ, Phần D chặng 7 (D2) — 07/12** (migration 261, `shared/kiemTra.js` + luật thuần `shared/kiemTraLuat.js`, `/etudiant/kiem-tra` = `screens/student/KiemTraDinhKy.jsx`, giáo viên `screens/teacher/KetQuaKiemTraGV.jsx` trong StudentDossier, `npm run check:kiemtra`, thử DB `scripts/kiem-kiem-tra.sql`). Quyết định chủ dự án 07/12: theo nhãn MỨC BÀI (`meta.kyNang` + trình độ), học sinh chỉ thấy mức theo kỹ năng (Vững / Đang lên / Cần luyện thêm), giáo viên thấy số; chỉ MỜI (thẻ `TheKiemTra` ở « Ôn hôm nay », không mục menu).
  · Một lượt = 1 bài Nghe + 1 bài Đọc kho practice ở trình độ hồ sơ (Débutant → A1, C1/C2 → B2, trống thì học sinh chọn), chỉ câu qcm/fill/conj, 4 đến 8 câu, không ghi âm, không time_limit, học sinh mở được; bài đã có trong một lượt trước chỉ được rút lại khi lần gần nhất cách từ 56 ngày (262, chủ dự án chọn 07/12 vì học sinh thường chỉ có 2 bài miễn phí ở A2 Đọc và B1 Nghe), bài chưa từng rút đi trước, rồi bài chưa làm ở Luyện tập; bài rút lại mang `kiem_tra_bai.lap` và giáo viên thấy dấu « bài lặp » (tách các lượt này khi kiểm L9/T6). Sửa `bat_dau_kiem_tra` / `kiem_tra_cua_hoc_sinh` lần sau thì chép từ 262. 15 phút (+2 phút gia hạn cho mạng), mỗi 28 ngày, tối đa 3 lần mở / 24 giờ. Ba bảng `kiem_tra_luot/_bai/_cau` khoá kín.
  · Chấm: `grade` với `kiemTraId` gọi `_kiem_tra_nop_bai` (chỉ service_role, user từ JWT) rồi trả về TRƯỚC phần ghi attempts/answers: không XP, không chuỗi, không tiến độ, không lịch ôn, không trả score. Nộp chính bài đó ở Luyện tập sau khi lượt bắt đầu thì lượt không nhận (`da_lam_o_luyen_tap`), vì grade luyện tập trả đáp án câu sai. Phải `db push` (261) VÀ deploy lại `grade`.
  · Hết giờ: màn tự nộp phần đang làm nếu đã trả lời ít nhất một câu; lượt chốt với phần đã nộp khi đủ bài hoặc quá hạn + 2 phút (`_kiem_tra_chot`, gọi lại trong `kiem_tra_trang_thai`). Mức: > 0,9 vững, < 0,6 cần luyện (= T6).
  · Hồ sơ chưa khai trình độ thì tự khai (263, `tu_khai_trinh_do`, chỉ ghi khi `profiles.level` trống): trình độ chọn khi mở lượt kiểm tra, và kết quả bài xếp trình độ ngữ pháp. Thử DB `scripts/kiem-tu-khai.sql` (11 ca, rollback).
  · Kết quả là nguồn để kiểm L9 và ngưỡng T6 về sau. Xem thử: /preview.html → « Kiểm tra định kỳ: … », « GV: Kết quả kiểm tra định kỳ ».
- **Nhãn câu hỏi, Phần E2 — 08/12** (migration 265, danh sách `shared/diemKienThuc.js`, màn `/professeur/nhan-cau` = `screens/teacher/DuyetNhanCau.jsx`, `npm run check:nhancau`). Quyết định chủ dự án 08/12: điểm kiến thức = 30 chủ đề ngữ pháp (trỏ bài « Học ngữ pháp », `baiChoDiem` chọn bài theo trình độ) + 17 mục từ vựng, hiểu, viết, nói; Claude gắn nháp, giáo viên duyệt; trình độ câu = trình độ bài, câu lệch thì đánh dấu.
  · Bảng `nhan_cau` (khoá kín, không khoá ngoại tới questions): ky_nang CO|CE|PE|PO|MS (suy từ `meta.kyNang` → phần thi → cột skills, `_ky_nang_bai`), cap (TCF để trống), diem 0..2 mã, cap_lech, trang_thai nhap|duyet. 265 nạp sẵn mọi câu và chép nhãn cũ point_gram/competence; trigger tạo dòng nháp cho câu mới. Chỉ giáo viên qua `ds_bai_nhan_cau`, `nhan_cau_cua_bai`, `luu_nhan_cau`, `duyet_nhan_cau_bai`.
  · Thêm mã điểm kiến thức thì sửa CẢ diemKienThuc.js và `_diem_kien_thuc()` (migration mới). Đừng đổi mã đã dùng.
  · Lô nhãn: viết `scripts/nhan/lo<N>.json` ({id, diem, cap?, lech?, ghi_chu?}), sinh migration bằng `node scripts/nhan/sinh-sql.mjs lo<N>.json <số>`; chỉ ghi dòng nháp chưa do giáo viên sửa, không tự duyệt.
- **Giáo trình DELF A1 trong Luyện thi, giai đoạn 1 — 08/12** (thiết kế + quyết định chủ dự án: `docs/thiet-ke-giao-trinh-A1.md`; khung `content/giaoTrinh/a1/index.js`, luật thuần `shared/tienTrinhGiaoTrinh.js`, đọc ghi `shared/giaoTrinhDuLieu.js`, màn `screens/giaoTrinh/GiaoTrinhA1.jsx` + `KhoiGiaoTrinh.jsx`, migration 267, `npm run check:giaotrinh`). Quyết định 08/12: giáo trình A1, A2 miễn phí (VIP từ B1), bài Luyện tập A1, A2 đang khoá VIP giữ nguyên; học sinh thường đi tuần tự, VIP mở trước MỘT bài nhưng không vượt cổng (bài xếp lớp, bài kiểm tra); bài xếp lớp bắt buộc, điểm (thang 40, bảng Phần 0 mục 8.6) cho nơi bắt đầu, chỉ ghi lần đầu; học sinh tự chọn [TP]/[JR]; « Ôn theo kỹ năng » (cây cũ) chỉ hiện khi mọi kỹ năng nhỏ A1 có đủ `duKien` bài; thanh tiến độ chủ đề KHÔNG in số. 23/12 (chủ dự án): « Học tiếp » cuối bài và « Bài tiếp theo » ở màn kết quả đều đi qua `baiKeSau()` (tienTrinhGiaoTrinh.js): sang bài NGAY SAU theo thứ tự, kể cả khi học sinh đã nhảy cóc; `hienTai` chỉ còn cho ô gợi ý trên bản đồ.
  · Cờ `MO_GIAO_TRINH_A1` (content/giaoTrinh/a1/index.js) **BẬT từ 09/12** (chủ dự án): học sinh chọn A1 ở Luyện thi thấy giáo trình thay cây kỹ năng. Bài tập giáo trình còn là NHÁP (268 đến 273) nên lúc bật mỗi bài học chỉ có phần đọc; đặt lại false là về cây cũ. Xem thử: /preview.html → « Giáo trình DELF A1 ».
  · Khối đọc dùng chung tách khỏi NguPhap.jsx sang `shared/KhoiNoiDung.jsx` (Khoi, KhoiBang, NutNghe); khối riêng giáo trình: hoiThoai, audio (bản chép lời chỉ hiện khi đã làm bài tập của bài), hinh, mauCau, tuDanhGia.
  · Bài mở từ giáo trình vào màn làm bài bằng `view.giaoTrinh` (PracticeHub): KHÔNG áp `khoaThuTu` của cây kỹ năng, không gợi ý « Bài tiếp theo » của cây.
  · 267: `giao_trinh_hoc_vien`, `giao_trinh_doc`, `giao_trinh_tu_danh_gia`, ghi chỉ qua RPC `gt_dat_doi_tuong`, `gt_dat_bat_dau`, `gt_danh_dau_doc`, `gt_luu_tu_danh_gia` (trả dòng vừa ghi). Đã lên production 08/12 (chủ dự án push; `check:db` 33/33). Quyền đã thử bằng `scripts/kiem-giao-trinh.sql` (claim giả, rollback): 28/28 ca đạt. Chạy lại khi sửa 267 hoặc RPC: `npx supabase db query --remote --yes -f scripts/kiem-giao-trinh.sql`.
  · Giai đoạn 2 (08/12): phần ĐỌC của Phần 0 và Chủ đề 1 ở `docP0.js`, `docCd1.js`, chuyển từ máy dựng Word (`scripts/giao-trinh/nguon/*.cjs`, bản gốc của giáo trình) bằng `trich-ngu-nghia.cjs` + `chuyen-doc.cjs` RỒI SỬA TAY (đừng sinh lại đè). Bài tập: `scripts/nhap/gt_a1.mjs` lấy câu và đáp án thẳng từ máy dựng, sinh migration 268 (47 bài NHÁP, id cố định `gta1…`, `meta.giaoTrinh` {cap, maBai, doiTuong}, không `kyNang` nên không vào cây) và `--ids` ghi `baiTapA1.js` (đừng sửa tay; bài học chung có bài riêng TP/JR thành { TP, JR }); `--xem` in bản đọc soát. Bài chưa xuất bản bị lọc nên bài học coi như chỉ có phần đọc. Chưa nhập vì chờ audio: TV2, TV3, NP3.1, NP5.1, NA1, CO1 đến 3, phần D bài kiểm tra, phần Nghe bài xếp lớp (câu 31 đến 40). check:giaotrinh canh mọi id trong khung có insert trong migration.
  · Chủ đề 2, 3 (08/12): phần đọc `docCd2.js`, `docCd3.js`; bài tập ở migration 269 (88 bài NHÁP), sinh bằng `node scripts/nhap/gt_a1.mjs --chi=a1-cd2,a1-cd3 --so=269` (`--chi` lọc theo tiền tố mã bài, `--so` đặt số ở dòng đầu; sinh lại P0 + CD1 bằng `--chi=a1-p0,a1-cd1 --so=268` ra đúng 268). Chờ audio: CD2 NP5.2, NA1, NA2; CD3 TV2, NA1, NA2, Bài nghe 1 đến 3, phần A bài kiểm tra. Không nhập (chỉ làm trên lớp): CD3 TV4, NA3. Câu hỏi có hình trong đề Đọc đã viết lại thành QCM chữ.
  · Kiểm tra giữa chặng 1 (08/12): migration 270 (`--chi=a1-c1 --so=270`), mỗi bản TP/JR ba bài Đọc (30 phút, câu 2 điểm có `heSo` 2 để giữ barème /25), Viết (phiếu + tin nhắn 40 từ), Nói (`ghiAm`, 8 câu phần 1 + 6 thẻ phần 2). Nghe (25 điểm) chờ audio KT1-CO-01..04 và 6 hình. Phần đọc `docKt1.js` soạn tay (lời dẫn + bảng phân tích lỗi trỏ tên bài học). Cổng đạt (chủ dự án quyết 08/12): `nguongKyNang: 0.2` + `soKyNang: 4` trong khung, mỗi bài tập có điểm (một kỹ năng) từ 5/25; ngưỡng tổng 50 % chỉ xét khi đủ 4 kỹ năng có điểm (`tinhBai` ở tienTrinhGiaoTrinh.js). Câu có hình GIỮ hình: `optionImages`, hình người tự vẽ (`scripts/giao-trinh/hinh-gt-a1.mjs` → `public/images/gt-a1/`), con vật, hoạt động là Icons8 bộ « color ». 270 đã chạy nên câu Đọc thay ở 271 bằng `--thay=gta1kt1doctp,gta1kt1docjr --so=271` (xoá rồi chèn câu, dừng nếu bài có lượt làm); sinh lại 270 giờ KHÔNG còn ra đúng file đã chạy.
  · CD2/CD3 câu có hình (08/12, chủ dự án « Đổi luôn »): migration 272 (`--thay=` 9 bài). Cây gia đình Martin (TV1, NP1.4), năm chân dung (CD2 TV5), thẻ tên tuổi (NP5.5) là ảnh trong `readingText` (`anh()`); câu chọn người ở Đọc 2 và câu chọn nơi ở Đọc 1 là `qcmHinh` (heSo 1); CD3 TV5 mỗi câu một hình Icons8 ở `q.doc`. `--thay` nay ghi lại cả `reading_text` và `consigne`. Bài nghe có hình vẫn chờ audio.
  · Chủ đề 4 Nourriture (09/12): máy dựng `a1_cd4.cjs` (Word ở OneDrive « Giao trinh on A1 »), phần đọc `docCd4.js` (sinh rồi đổi « [HÌNH: …] » của tờ giá thành chữ trong ngoặc), bài tập migration 273 (44 bài NHÁP, `--chi=a1-cd4 --so=273`). Nói phần 3 (dialogue simulé): 6 bài `ghiAm` TP/JR, tờ giá là danh sách trong `van`, mỗi lời giám khảo một lượt ghi âm, bài nói mẫu ở phần đọc. Số viết bằng chữ nhận cả chính tả 1990 có gạch nối (`so1990`). Chờ audio: TV2, NA1 đến NA3, dictée, Bài nghe 1 và 2, phần A bài kiểm tra. Không nhập: đóng vai 4.6.
  · Chủ đề 5 Ville (11/12): máy dựng `a1_cd5.cjs` (Word `A1_ChuDe5_Ville.docx` cùng thư mục OneDrive), phần đọc `docCd5.js` (phiếu tổng kết viết tay dạng `tomTat`), bài tập migration **284** (44 bài NHÁP, `--chi=a1-cd5 --so=284`). Trọng tâm DELF theo đề cương: Nghe thông báo công cộng (7.1, 3 bài TP/JR, chờ audio) và Đọc chỉ đường, sơ đồ (7.2, 6 bài `a1-cd5-de-doc`, lời dẫn của đề là consigne). TV1 dùng hình Icons8 bộ « color ». Bài chọn « (a / b) » của nguồn ghi đáp án ở phương án đầu nên máy nhập xoay theo id câu (`chonXoay`). Chờ audio: TV2, NA1, NA2, dictée, Bài nghe 1 đến 3, phần A bài kiểm tra. Không nhập: đóng vai 4.6. Phải `npx supabase db push --remote` (284).
  · Chủ đề 6 Logement (24/12): máy dựng `a1_cd6.cjs`, phần đọc `docCd6.js` (SỬA TAY tại đó, đừng sinh đè), bổ sung `boSungCd6.js`, bài tập nháp migration 307, đóng vai AI migration 308 (`gt_a1_dong_vai.mjs --chi=gtdv-cd6`), 13 ảnh Meta AI `*-cd6-*.webp`. Không có bài khởi động. Lưới chấm Viết 2 theo lưới FEI ở Phần 0 (5 tiêu chí x 3 điểm, sửa 24/12). Chờ audio: CD6-VOC-01, CD6-PHON-01..03, CD6-TEST-01.
  · Chủ đề 7 Loisirs (24/12): máy dựng `a1_cd7.cjs`, phần đọc `docCd7.js` (SỬA TAY tại đó, đừng sinh đè), bổ sung `boSungCd7.js`, bài tập nháp migration 309, đóng vai AI migration 310 (`--chi=gtdv-cd7`), 13 ảnh Meta AI `*-cd7-*.webp`. Không có bài khởi động. Trọng tâm Viết 2, Nói 2 (12 thẻ mỗi bản, rút 6). Chờ audio: CD7-VOC-01, CD7-PHON-01..03, CD7-TEST-01.
  · Chủ đề 8 Vêtements et santé (24/12): máy dựng `a1_cd8.cjs`, phần đọc `docCd8.js` (SỬA TAY tại đó, đừng sinh đè), bổ sung `boSungCd8.js`, bài tập nháp migration 311, đóng vai AI migration 312 (`--chi=gtdv-cd8`), 13 ảnh Meta AI `*-cd8-*.webp`. Không có bài khởi động. Trọng tâm Nghe 4 (hai bài ghép hình bằng CHỮ làm được ngay, bản nghe chờ audio), Nói 3. Chờ audio: CD8-VOC-01, CD8-PHON-01..03, CD8-CO-01, CD8-CO-02, CD8-TEST-01.
  · Chủ đề 9 Projets (24/12): máy dựng `a1_cd9.cjs`, phần đọc `docCd9.js` (SỬA TAY tại đó, đừng sinh đè), bổ sung `boSungCd9.js`, bài tập nháp migration 313, đóng vai AI migration 314 (`--chi=gtdv-cd9`), 13 ảnh Meta AI `*-cd9-*.webp`. Không có bài khởi động. Đây là chỗ ĐẦU TIÊN giáo trình dạy futur proche và passé composé. Trọng tâm Viết 2, Đọc 4 (bài báo). Hết chủ đề của Khối A, còn kiểm tra giữa chặng 3, Khối B, C. Chờ audio: CD9-VOC-01, CD9-PHON-01..03, CD9-TEST-01.
  · Kiểm tra giữa chặng 2 (24/12): máy dựng `a1_kt2.cjs`, phần đọc `docKt2.js` (soạn tay), bài tập nháp migration 315 (`--chi=a1-c2 --so=315`): mỗi bản TP/JR ba bài Đọc (/25), Viết, Nói. Nói đủ BA phần (8 câu + bốc 6 trong 12 thẻ + 6 lời dialogue simulé). Cổng đạt như chặng 1. Chỉ dùng hiện tại và mệnh lệnh. Nghe (25 điểm) chờ audio KT2-CO-01..04 và 6 hình.
  · Kiểm tra giữa chặng 3 (25/12): máy dựng `a1_kt3.cjs`, phần đọc `docKt3.js`, bài tập nháp migration 316 (`--chi=a1-c3 --so=316`), cùng khuôn và cổng đạt với chặng 2 (hàm `kiemTraChang` trong gt_a1.mjs sinh cả hai). Thêm futur proche và passé composé. Nghe chờ audio KT3-CO-01..04 và 6 hình. Migration 317 bỏ câu « Cours proposés » in lặp ở Viết chặng 1 (tout public).
- `s:mcf-submissions` vẫn giữ làm sao lưu, chưa xoá.


Cách chắc chắn nhất để biết một lớp có thật: tìm nó trong CSS đã build. Nhưng
Tailwind THOÁT ký tự trong tên selector — `/`, `:`, `[`, `]`, `(`, `)`, `.`
đều được thêm dấu chéo ngược — nên dựng lại bộ thoát bằng regex là chỗ rất dễ
sai. Tôi sai hai lần liên tiếp và suýt "sửa" ba lớp hoàn toàn đúng.

Gỡ hết dấu thoát rồi so chuỗi thô, không còn gì để sai — `npm run check:css`
làm đúng việc đó:

```js
const css = fs.readFileSync(cssDaBuild, "utf8").split("\\").join("");
css.includes(".hover:ring-primary/40");   // tên lớp y như viết trong JSX
```

Nhớ tìm ĐÚNG tên trong mã, kể cả biến thể: `ring-primary/40` không tồn tại
nhưng `hover:ring-primary/40` thì có.
  · **Trang bài rộng hết màn hình, ảnh to, bài nhỏ toàn màn hình — 23/12** (chủ dự án). `motTrang` của ManDoc không còn giới hạn bề ngang; cột phải tối đa 520 px từ `2xl`; ảnh bài (`Hinh` ở KhoiGiaoTrinh) cao tới 66vh. « Làm bài nhỏ » và « Ôn cả bảng » mở `KhungBaiNho` (BaiNho.jsx, portal, z-[80], Esc để đóng), bảng từ vẫn dựng bên dưới.
  · **Ô tìm kiếm làm lại — 23/12** (chủ dự án: gõ « re » ra « À la boulangerie »). Bản cũ để `global_search` tìm trong cả đề bài rồi xếp theo chữ cái. Nay danh mục bài (tên, trình độ, kỹ năng) tải một lần khi chạm vào ô (`shared/timKiem.js`), khớp và xếp hạng tại máy (`shared/timKiemLuat.js`, thuần): chỗ khớp phải nhìn thấy trên dòng kết quả. Tìm cả trang, ngữ pháp, từ vựng (kể cả từ bên trong chủ đề), trò chơi; « nghe b1 » là kỹ năng kèm trình độ. RPC cũ chỉ còn dùng để giáo viên tìm học sinh. Ctrl+K vào ô, Enter mở kết quả đầu; « Mở gần đây » ở localStorage `mcf-tim-gan-<tên>`, không ghi tên học sinh. Thêm trang mới thì thêm tên gọi khác ở `GOI_KHAC`. Dưới 1024 px là nút kính lúp mở ô tìm phủ cả màn hình (`TimManHep`); mỗi lúc chỉ dựng một ô.
  · **Ghép cặp (« apparier »): mỗi đáp án dùng một lần — 23/12** (chủ dự án: « không được trùng đáp án »). Luật ở `shared/ghepCap.js`, áp trong `GhepCap` (dangMoi.jsx) nên đúng cho Luyện tập, giáo trình, bài giao, thi thử: bấm chữ đã dùng thì nó CHUYỂN sang mục mới, không khoá nút. Tự tắt khi ít phương án hơn số mục. Builder không cho lưu câu có hai mục chung đáp án (`dapAnTrung`). Đo 23/12: 26/26 câu trong kho có đáp án khác nhau.
  · **Nội dung bài và bài nhỏ cùng một khuôn thẻ — 23/12** (chủ dự án: « làm lại thiết kế phần giao diện nội dung kiến thức và làm bài ở giáo trình cho đồng bộ »). Khuôn ở `screens/giaoTrinh/khungGT.jsx`: mỗi phần của bài là MỘT thẻ `MucGT vai=…` (ô màu theo VAI TRÒ + tiêu đề), không lồng thẻ viền trong thẻ viền. `NoiDungGT` (KhoiGiaoTrinh.jsx) là đường dựng DUY NHẤT cho cả bài: `gomMuc` mở phần mới ở mỗi khối `doan` có `<h3>` đầu, bảng / mẫu câu / đóng vai đi liền sau thuộc phần đó; thêm loại khối tự có thẻ thì để NGOÀI `VAO_CHUNG`. `ThanDoan` cắt HTML của khối `doan`: danh sách toàn `<em>` thành thẻ ví dụ có nút nghe, đoạn chủ yếu tiếng Pháp thành khung bài đọc. « Học ngữ pháp » vẫn dùng `Khoi` cũ, KHÔNG đổi. Bài nhỏ: mọi dạng qua `KhungDang` (Icon + mau), `KhungDe`, `O_BAM`, `O_NGHI`, `NutChinh`, `NutPhu` ở `baiNho/chung.jsx`, đừng tự đặt bo góc và viền riêng. Xem thử: ?man=/etudiant/gt-bai-doc. Cùng ngày: « bài nhỏ » HIỆN ra là « Luyện tập » (S'entraîner, Practise; tên tệp, chú thích giữ `baiNho`). Ô bảng chứa nhiều từ phải viết « từ = nghĩa • từ = nghĩa » (`tachDanhMuc`): cả cột viết vậy thì `TheNhomTu` dựng mỗi nhóm một thẻ, từ và nghĩa hai cột, từng từ nghe và che nghĩa được; viết liền « grand(e) cao » thì từ dính nghĩa (check:giaotrinh canh). Luyện tập của bảng này hỏi TỪNG TỪ (`danhMuc` trong `phanTichBang`), mỗi hàng một nhóm nên một ô tối đa `TU_TOI_DA` từ, dài hơn thì tách hàng; hai giống thành « grand / grande », chữ Pháp trong ngoặc ở tên nhóm (« les yeux ») là nhãn báo số nhiều.
  · **BỎ bài « Khởi động, kiểm tra đầu vào » ở mọi chủ đề — 23/12** (chủ dự án). Chủ đề mở đầu bằng bài học đầu tiên; đừng thêm lại khi chưa hỏi. Nội dung cũ (`a1-cdN-khoi-dong` trong docCdN.js, tổng quan, văn hoá) và 6 bài tập trong database GIỮ NGUYÊN, chỉ không còn bài nào trỏ tới. Không ai mới được « học nhanh »; người đã đạt đầu vào từ 80 % trước đó vẫn giữ quyền nhờ `cd.dauVao`. check:giaotrinh canh.
  · **Bài khởi động: tổng quan chủ đề — 15/12** (chủ dự án; đã bỏ khỏi giáo trình 23/12, xem dòng trên). Bảng « Mục | Nội dung » đầu mỗi bài khởi động (`laTongQuan`) dựng bằng `screens/giaoTrinh/TongQuanChuDe.jsx`: hai thẻ mục tiêu (mục « • » thành chip), thẻ kỹ năng DELF nhãn Trọng tâm / Phụ với tên kỹ năng tiếng Pháp bấm nghe, thanh thời lượng + « Nguồn giáo trình tham khảo » thu gọn. « Tự kiểm » đánh dấu mục đã nắm, localStorage `mcf-gt-nam:<mã bài>`, không số đếm. Đoạn mở bằng `<h3>…Việt Nam và…</h3>` (`laVanHoa`) thành thẻ văn hoá nền nhấn có Léon, từ `<strong>` thành nhãn nghe; chỉ có tiêu đề (CĐ3 đến CĐ5) thì thành tiêu đề mục có biểu tượng. Xem thử: « Giáo trình: bài khởi động ».
- **Dải đầu chung khu học sinh — 22/12** (chủ dự án duyệt cho Thi thử, rồi « thiết kế tương tự với các thẻ khác »; `shared/DaiDauTrang.jsx`, nền `.mcf-nen-hoc` ở AppLayout). Mọi mục ở thanh bên dùng `<DaiDauTrang kieu=… tieuDe moTa nhan phai duoi khongDe gon>`: `kieu` chọn màu (`MAU`) và chữ chìm (`CHIM`); trang mới thêm một dòng ở cả hai. Khối kế tiếp trồi lên mép sóng bằng `relative -mt-12`, không có khối nào trồi thì đặt `khongDe`; `gon` là bản thấp cho Luyện thi. KHÔNG dùng `primary` trong dải (bản tối thành xanh nhạt). `check:exam` đo tương phản chữ trắng ở mọi chặng màu và canh danh sách trang. Màn đang làm bài (ManDoc, phòng thi, ván chơi, phiên ôn, phần làm Kiểm tra định kỳ) cố ý KHÔNG có dải này.
- **Kiểu thẻ chung khu học sinh — 22/12** (chủ dự án: « thiết kế lại luôn thẻ nội dung từng trang »; `shared/TheNoiDung.jsx`, lấy từ thẻ đề Thi thử). `THE_BAM` (thẻ bấm được) / `THE_NEN` (thẻ tĩnh), `OMau` (ô màu 56px mang số hoặc biểu tượng), `HinhChim` (biểu tượng mờ góc dưới phải; `tren` = góc trên, cho thẻ có ô nhập), `ChanThe` (vạch màu dài ra khi rê chuột + lời mời). Trang mới dùng lại bộ này, đừng tự viết viền và bóng riêng. Thẻ KHÔNG đặt overflow-hidden: HinhChim tự cắt, menu thả trong thẻ không bị cụt. Giữ riêng có chủ ý: áp phích « Phiêu lưu cùng Léon », hai ô lớn cửa chọn kỳ thi, lưới Lịch.
- **Trang chủ học sinh đồng bộ — 22/12** (`StudentDashboard.jsx`): dải đầu là `DaiDauTrang kieu="trang_chu"` trải hết bề ngang, năm lối vào nhanh (`TroChoi`) là thẻ trắng gối mép sóng, dưới đó mới chia hai cột; mọi ô dùng viền mảnh, bo 2xl như `TheNoiDung`. Thứ tự khối giữ như 26/10 và 27/10. `HeroBanner` (parts.jsx) chỉ còn trang chủ chung dùng.
- **Khu giáo viên cùng kiểu với khu học sinh — 22/12** (chủ dự án: « thiết kế tương tự cho các trang giáo viên đi »). Mọi mục giáo viên dùng `<DaiDauTrang kieu="gv_…" gon>` (mười kiểu `gv_` trong `MAU` + `CHIM`; chữ chìm phải NGẮN, dải thấp nên hai từ dài đè lên nhau), nút việc đặt trong `children` với `NUT_DAI` (phụ) hoặc `NUT_DAI_CHINH` (chính). Nội dung dùng `TheNoiDung`; nền `.mcf-nen-hoc` nay có ở cả hai vai. Dải ẩn khi đang mở chi tiết (Nhãn câu hỏi, soạn đề). `check:exam` canh danh sách trang. `check:imports` nay quét thêm theo PHẠM VI bằng Babel: bản cũ bỏ lọt `t` chưa khai báo làm trắng màn Theo dõi học sinh. 23/12 (chủ dự án: « background hơi trống »): nền có chuyển động nhẹ ở `layout/NenHoc.jsx` (ba quầng màu trôi, chữ Pháp lơ lửng hai lề khi khung rộng từ 1400 px, máy bay giấy bay ngang mỗi 48 s); chỉ đổi transform, opacity, dừng khi đang làm bài toàn màn hình hoặc máy bật giảm chuyển động, điện thoại đứng yên (check:exam canh).
- **Thẻ nội dung từng trang giáo viên — 22/12** (chủ dự án: « thiết kế lại luôn thẻ nội dung từng trang giáo viên đi »). `TheNoiDung.jsx` thêm: `OCap` (ô trình độ, màu ở `MAU_CAP`), `MAU_O` (tám màu ô), `DauThe` (đầu khối: ô biểu tượng + tên + mô tả + việc phụ ở `children`), `VachCho` (vạch cam mép trái = việc còn chờ giáo viên), `TheTrong` (chưa có gì), `DaiLoc` (dải lọc), `PhuongAnGV` (phương án A, B, C, đáp án đúng nền xanh), `LoiKem` (lời học sinh gửi). Trang giáo viên mới dùng lại các mảnh này. Thẻ nằm trong `grid` phải có `min-w-0`, không thì ô chọn dài đẩy tràn ngang trên điện thoại (dính ở Nhãn câu hỏi). THE_NEN mang sẵn `relative` nên muốn dính đầu trang phải viết `lg:!sticky`.
- **Trang chủ đề Giáo trình A1 đồng bộ — 22/12** (chủ dự án: « thiết kế lại phần này sao cho đồng bộ đi »; `TrangChuDe`, `DongBai` ở GiaoTrinhA1.jsx). Dải đầu là `DaiDauTrang kieu="gt_cd1…9"` (màu đậm hơn thẻ trên bản đồ để chữ trắng đọc rõ; chủ đề mới thêm một dòng ở `MAU` và `CHIM`). Mỗi bài là một thẻ `THE_BAM`, MỌI trạng thái cùng khuôn: ô màu theo kỹ năng (`tagBai` trả [nhãn, biểu tượng, màu] suy từ mã bài), bài xong thêm dấu tích ở góc ô, bài khoá ô xám. Không tô xanh cả dòng nữa (bỏ `DONG_XONG` 10/12). **31/12: `TrangChuDe` là lộ trình dọc một cột 760px** (`HangTruc`, `NutBuoc`, `TheBuoc`, `TramDich`): chỉ MỘT thẻ « Bài tiếp theo » (`baiNoiBat`), trạm đích dẫn sang chủ đề kế hoặc bài kiểm tra chặng (`sauChuDe`). Hàng xếp sát nhau, khoảng cách để trong padding, dùng margin là trục dọc bị đứt. `DongBai` nay chỉ còn ở `TrangKhoi`.
- **Tab Thành tựu làm lại — 22/12** (chủ dự án: « làm lại phần thành tựu luôn »; `screens/practice/ThanhTuu.jsx`). Dựng bằng `TheNoiDung`, KHÔNG có `DaiDauTrang` riêng vì trang Luyện thi đã có dải đầu ở trên. Thứ tự: lời chào + « Chứng nhận gần nhất » (tỉ lệ đạt cao nhất, bỏ kỹ năng lớn còn phần đang soạn), thang hạng, mỗi trình độ một khối bấm mở; trình độ chưa đạt kỹ năng nào thì thu gọn. Luật hạng và tờ chứng nhận để in không đổi.
- **Mọi bài luyện chung MỘT khung ManDoc — 22/12** (chủ dự án: « đồng bộ thiết kế phần làm bài màu tím giống với mấy bài còn lại »). Ngữ pháp, Từ vựng, Dịch, bài nhỏ « Làm quen kỳ thi », TCF có audio hoặc tài liệu từng câu cũng vào màn chia đôi: đề bên trái (`DeBaiViet`), câu hỏi bên phải, ở cả `PracticeWorkspace` lẫn `Taking` (cờ `laDeChung`). `vaoCauTruoc` (đề ngắn, không ảnh, không văn bản): điện thoại vào thẳng tab Câu hỏi và nhắc lại đề trên câu đầu. Màn cũ (FocusShell, SplitPane, KhoiDeBai, BocSoTu) đã gỡ khỏi hai nơi này; các tệp đó còn trong repo nhưng không màn nào dựng. Bài được giao: hạn nộp hiện đầu khung câu hỏi. Các ghi chú cũ nói « giữ màn cũ » hết hiệu lực.
- **Bài Nói nhiều phần — 01/01/2027** (chủ dự án; `shared/phanNoi.js` = luật, `screens/practice/PhanNoi.jsx` = giao diện, KHÔNG migration). Kiểm tra giữa chặng và Bài đo Nói A1, A2: thanh bước P1, P2, P3 kèm số câu đã ghi (chủ dự án yêu cầu rõ con số này), cột trái chỉ hiện nội dung của phần đang làm, thẻ rút thành lưới, lời giám khảo thành bóng thoại. Phần của câu suy ra từ tiền tố « Phần N. » / « Partie N. » trong `prompt`, hướng dẫn từng phần cắt từ `consigne`: soạn bài mới thì giữ đúng hai kiểu viết đó. Dưới hai phần thì giao diện cũ. Mọi câu vẫn nằm trong cây (ẩn bằng `hidden`) để không mất bản ghi. Gợi ý A1 đi theo phần của câu. Xem thử: ?man=/etudiant/luyen-cap&noi=3 | 2 | a2. check:giaotrinh canh.
- **Hỏi lại khi thoát giữa chừng — 22/12** (chủ dự án; `hoiThoat`, `loiThoat` của ManDoc). Đã làm dở bất kỳ câu nào (`daBatDauLam` ở shared/dangLamDo.js) mà chưa nộp thì nút ✕ và nút Back của trình duyệt mở hộp hỏi, đóng tab thì trình duyệt hỏi (dùng lại `useGiuPhongThi` của phòng thi). Chưa làm gì, đã nộp, hoặc bài lý thuyết giáo trình thì thoát thẳng. Bài được giao nói rõ nháp vẫn giữ và lưu nháp ngay lúc thoát.
- **Flashcard làm lại theo ảnh mẫu — 22/12** (theo chủ dự án; KHÔNG migration). Thư viện (`ThuVienBoThe.jsx`, làm lại 23/12 cho đồng bộ màn học): mỗi bộ là một CHỒNG THẺ cùng dáng tấm thẻ của màn học, tám màu xoay vòng theo vị trí (`shared/mauBo.js`, màu nhận dạng, không đảo sáng tối), phía sau thò lên một tấm trắng ghi từ đầu tiên của bộ (`docTuMau`), rê chuột thì rút cao hơn; « Tất cả » chia nhóm theo kỹ năng; mô tả bộ chỉ còn ở `title`; bộ từ của học sinh là dải riêng phía trên, xoè ba từ thật trong sổ. « x% đã thuộc » từ `docDaThuoc` (quãng ôn ≥ 21 ngày, lapses < 2) chỉ hiện khi lớn hơn 0. Màn học (`LuyenBoThe.jsx`, bố cục làm lại 23/12): thanh tám chế độ trên cùng, tấm thẻ MANG MÀU bộ ở giữa (nền quanh nó chỉ pha nhạt, biến `--nen`; khối câu hỏi `KhoiHoi` của các chế độ khác dùng chung biến này), bốn mức nhớ dưới thẻ bấm được CẢ khi chưa lật (chủ đích, theo mẫu), tuỳ chỉnh là bảng bật ra. Chiều cao thẻ = 100dvh trừ `--tru` để cả màn vừa một màn hình: thêm dòng nào vào màn thì chỉnh số đó. Hai lần ôn đầu SM-2 cho ba mức nhớ được CÙNG một ngày, khi đó nút ghi cảm giác và ngày chỉ nói một lần bên dưới. Hoạt cảnh `DOI_THE`: « Quên » luồn xuống dưới chồng, mức khác bay ra; khoá là `ra.n` nên cùng một thẻ quay lại vẫn chạy; tab xem thử vẽ chậm thì thẻ đang bay còn trong DOM, không phải kẹt. Có ghi chú, thống kê, tuỳ chỉnh (localStorage `mcf-hoc-the`), toàn màn hình, tám chế độ (`CheDoHoc.jsx`: Trắc nghiệm, Nghe, Điền chỗ trống, Đặt câu, Chữ rơi, Gõ từ, Tổng hợp; luật thuần ở `shared/hocThe.js`). CHỈ « Lật thẻ » ghi lịch ôn (`chamThe`), các chế độ khác và « luyện thêm » không ghi. `BoTheApp` GỠ màn học sau khi quay về thư viện: để nó gắn lại thì phím 1 đến 4 vẫn chấm thẻ. Điền chỗ trống chỉ chạy với bộ có câu ví dụ: 23/12 migration **306** điền nốt 835 câu (nguồn `scripts/flashcard/vi-du-lo-1.json`, chưa giáo viên nào duyệt), nay 37/37 bộ. Thẻ mới soạn thì viết `vi_du` chứa từ ĐÚNG NGUYÊN DẠNG mặt trước (động từ để nguyên mẫu), không thì câu không khoét được. Xem thử: /preview.html?man=/etudiant/bo-the (thêm `&hoc=1` để vào thẳng màn học). 23/12: **Thách đấu** làm lại cùng kiểu (chỉ giao diện, luật và RPC giữ nguyên): mỗi chủ đề một màu theo vị trí trong `ds_chu_de_thach_dau` (`mat()` trong ThachDau.jsx) + hình `hinhBo`; trận đến lượt mình lên đầu; mảnh chung của màn đấu và màn xem lại ở `screens/student/matDau.jsx`. Lời gọi máy chủ đi qua prop `api` (`apiDau` ở ThuVienBoThe) để xem thử bằng dữ liệu giả: thêm `&tab=dau`.
- **Trang chủ công khai mở cho cả người đã đăng nhập — 23/12** (chủ dự án: « đăng nhập rồi vẫn ở được giao diện này »). `/` không đẩy về trang của vai nữa, trừ khi mở từ ứng dụng cài trên máy (`/?nguon=pwa`); đăng nhập xong vẫn vào trang của vai. Các trang công khai biết phiên qua context `PhienCongKhai` và `useVaoHoc()` (KhungCongKhai.jsx): nút Đăng nhập, Đăng ký đổi thành « Vào học » hoặc « Vào trang giáo viên ». Lối mời đăng ký mới ở trang công khai PHẢI xét `useVaoHoc()`. Logo ở thanh bên dẫn về `/`.
- **Chuỗi ngày học làm lại — 23/12** (chủ dự án: « đẹp và đồng bộ với website, lửa phải đẹp »). Ngọn lửa uốn lượn, KHÔNG viền trắng (đã thử sticker viền trắng, rồi bản 14/11, dáng hiện nay ĐO từ ẢNH MẪU chủ dự án gửi (đáy tròn đối xứng; ảnh story dùng `pha` null để không dính sóng, nếu không là lửa méo): bốn lưỡi đầu nhọn, mảng tối ở khe, ba giọt lửa rời): mỗi hình là vòng điểm nối bằng đường cong, `hinhLua(cao, pha)` ở `shared/anhChuoi.js` tính dáng theo độ lớn và nhịp sóng, là nguồn DUY NHẤT cho `NgonLua.jsx` (màn mừng, ô chuỗi) và ảnh story. Khi hiện ra thì nhóm lửa (bảng `NHOM`: tia lửa, đốm nhỏ, chao, bùng), số, Léon, chữ vào từ `LUA_BUNG`; giảm chuyển động thì đứng yên đủ lửa; ngoài màn hình thì dừng. Số ngày trong bụng lửa; ảnh story chèn lửa qua chuỗi SVG, số vẽ bằng canvas. Nền xanh có lưới, dấu tiếng Pháp mờ, sóng như sân khấu trang chủ, Léon `yeah`. Tia xoay, tàn lửa, dải băng của bản 14/11 đã bỏ. Xem thử: /preview.html?man=/etudiant/mung-chuoi (có nút « Xem ảnh story »). Cùng ngày, nửa dưới ô chuỗi: Léon và lượt đóng băng chung một bệ `primary-soft`; dải ngày GIỮ sợi xích dấu tích cam (huy hiệu bật, nét tích tự vẽ, dây chảy tới khi dải vào khung nhìn, `mcf-tuan` ở base.css; đã thử thay bằng ngọn lửa bé rồi trả lại theo chủ dự án). Ô « Đang theo dõi » (FollowingStreakWidget) cùng bộ mặt: mảng đầu xanh có sóng, danh sách mở bằng một nút; ngọn lửa bé `LuaNho` chỉ dùng ở dòng « đã học hôm nay ».
- **Giọng Nghe của giáo trình A1 — 27/12** (chủ dự án). 8 bài thi (`gta1kbnghedo*`, `gta1kt1…3nghe*`): lời dẫn (thông báo đề, hướng dẫn, « Situation N ») giữ giọng OpenAI cũ, lời thoại và tin nhắn dùng PocketTTS giọng người Pháp; 3 bài ngắn (`gta1kbnghe1tel`, `3tp`, `3jr`) giữ nguyên giọng cũ. Máy dựng: `pocket_danhsach.mjs` → `pocket_tao.py` → `pocket_chon.py` (chép lời, chọn lượt đúng lời và có ngữ điệu) → `pocket_tunhien.py` (chọn lại theo cao độ tự nhiên: câu kể hạ cuối câu, ngắt gọn) → `khoiB_nghe_audio.mjs --giu=<thư mục mảnh>`. Giữ TỐC ĐỘ GỐC, không kéo chậm (chủ dự án: nghe không giống người thật). Chạy thiếu `--giu` là tạo lại TOÀN BỘ bằng giọng cũ và tốn phí. Mảnh đã trộn, bản cũ để đổi lại: `docs/_giao-trinh-a1/nghe-tn`, `nghe-cu` (ngoài git). Nguồn giọng CML-TTS (CC BY 4.0) phải ghi ở Điều khoản mục 5, đừng gỡ khi còn dùng giọng này.
- **Thang Viết B1, B2 mới — 27/12** (chủ dự án: « Đổi thang luôn »; migration **345**, deploy lại `cham-pe`). Theo grille FEI: năm tiêu chí × 5, bốn mức 0 / 1 / 3 / 5, từ 79 từ (B1), 124 từ (B2) trở xuống là 0 cả bài; Luyện tập tính nửa số từ của CHÍNH đề. Luật nằm ở `loiNhacPE.js` (`laThangFEI`, `laQuaNgan`), chỉ áp khi thang gửi lên đúng là thang đó. Thang trước 27/12 ở `GRILLE_CU`, chỉ để đọc: màn nào hiện phiếu AI đã lưu thì lấy thang qua `rubricCuaPhieu(level, tieu_chi, rubric)`, đừng lấy thẳng `grilleToRubric` (mã trùng nhưng điểm tối đa khác). `_thang_pe` có thêm `B1_cu`, `B2_cu` cho phiếu cũ.
- **Giáo trình DELF A2, mẫu Phần 0 + Chủ đề 1 — 27/12** (chủ dự án duyệt `docs/khung-giao-trinh-A2.md`; migration **337, 338**). Màn `GiaoTrinhA1.jsx` là màn CHUNG, trình độ lấy từ `gt.cap` qua `capGT.js`. Nội dung ở `src/content/giaoTrinh/a2/`; bài tập, bài xếp lớp 40 câu và thẻ vai AI soạn ở `scripts/nhap/gtA2/`, máy dựng `scripts/nhap/gt_a2.mjs` (`--ids` ghi `baiTapA2.js` và `dichDeA2.js`, `--chi=a2-cd2 --so=<số>` in migration, `--xem` để đọc soát). ĐÃ MỞ cho học sinh 27/12 (chủ dự án): `MO_GIAO_TRINH_A2 = true` (ở `content/giaoTrinh/phatHanh.js`; `loadPracticeNhe` và ô tìm kiếm đọc cùng cờ). `GIAO_TRINH_A2.choXuatBan`: bài học khai bài tập mà kho chưa có bài nào (còn nháp) thì hiện « Đang soạn », không chặn, không tính xong vì chỉ đọc; xuất bản ở /admin/duyet-nhap là tự mở, không cần đẩy code. Xếp lớp: 0 đến 18 vào a2-cd1, 19 đến 27 a2-cd4, 28 đến 34 a2-cd7, từ 35 vào « khoi »; 12 câu đầu là nền A1, đúng từ 6 trở xuống thì hiện hộp gợi ý ôn A1 (`docNenA1`, lần nộp đầu), nên đừng xáo thứ tự câu. Bài nghe số 4 đang là bản ĐỌC lời thoại, chưa có audio. Thang Viết A2 nay là grille chính thức: năm tiêu chí × 5 (hai bài × 2,5), dùng cho cả Luyện tập và thi thử; phải `db push` (337) và deploy lại `cham-pe` CÙNG LÚC. Xem thử: ?man=/etudiant/giao-trinh-a2, ?man=/etudiant/gt-bai-doc&bai=a2-cd1-np-tinh-tu. CĐ2 « Souvenirs » xong cùng ngày (migration **339**; `a2/docCd2.js`, `a2/docCd2KyNang.js`, `gtA2/cd2.mjs`); hội thoại và bài đọc xuất từ `docCd…KyNang.js` cho bài tập dùng lại, đừng chép tay. CĐ3 « Chez moi et en ville » cũng trong ngày (migration **340**): Chặng 1 còn thiếu bài kiểm tra giữa chặng. Ô trong `bang`, `tomTat`, `hoiThoai` là chữ thường, KHÔNG nhận thẻ HTML (check:giaotrinh canh); Đọc bài 1 là câu ghép 6 tài liệu với 8 người.
  · Kiểm tra giữa chặng 1 `a2-c1-kiem-tra` (27/12, migration **341**, `--chi=a2-c1 --so=341`): đề ở `gtA2/kt1.mjs`, phần Nghe ở `gtA2/kt1Nghe.mjs`, hướng dẫn và bảng « Ôn lại » ở `a2/docKt1.js` (trỏ TÊN bài học, `check:giaotrinh` canh). Chấm: Nghe 22 câu, Đọc 25; Viết, Nói là câu tự luận. Âm thanh: `node scripts/nhap/a2_nghe.mjs --ds=<thư mục>` ra danh sách lời, đọc bằng PocketTTS (`pocket_tao.py`, `pocket_chon.py`, `pocket_tunhien.py`), `--ghep` ghép file, `--tai` đưa lên kho `nghe` (ghi production: hỏi trước). Xuất bản hai bài Nghe chỉ khi file `kb-gta2kt1nghetp.mp3`, `kb-gta2kt1nghejr.mp3` đã có trên kho.
  · Chủ đề 4 « Cuisine et achats » `a2-cd4` (27/12, migration **342**, `--chi=a2-cd4 --so=342`): 20 bài học, 46 bài tập (`gtA2/cd4.mjs`), bốn thẻ `gtdv-a2cd4-1..4`; phần đọc ở `docCd4.js`, `docCd4KyNang.js`. Trong `gt_a2.mjs`, mục mới phải nối vào CUỐI danh sách nạp (sau kt1): đổi thứ tự là đổi `createdAt` của mọi bài đã sinh.
  · Chủ đề 5 « Voyages » `a2-cd5` (27/12, migration **343**, `--chi=a2-cd5 --so=343`): 22 bài học (`docCd5.js`, `docCd5KyNang.js`, `gtA2/cd5.mjs`), bốn thẻ `gtdv-a2cd5-1..4`. Luyện Nghe bài 1 cho ĐỌC lời thông báo, chưa có âm thanh (như Nghe bài 4 ở Chủ đề 1). 
  · Chủ đề 6 « Santé et sport » `a2-cd6` (27/12, migration **344**, `--chi=a2-cd6 --so=344`): 22 bài học (`docCd6.js`, `docCd6KyNang.js`, `gtA2/cd6.mjs`), bốn thẻ `gtdv-a2cd6-1..4` (thẻ bác sĩ, y tá dặn AI chỉ nói chuyện ốm nhẹ, không nêu tên thuốc thật). Luyện Nghe bài 2 cho ĐỌC lời tin nhắn thoại, chưa có âm thanh. 
  · Chủ đề 7 « Études et travail » `a2-cd7` (27/12, migration **346**, `--chi=a2-cd7 --so=346`): 23 bài học (`docCd7.js`, `docCd7KyNang.js`, `gtA2/cd7.mjs`), bốn thẻ `gtdv-a2cd7-1..4` (thẻ phỏng vấn dặn AI không hỏi địa chỉ, số điện thoại, sức khoẻ, tôn giáo, gia đình). Conditionnel chỉ dạy mức lịch sự, chưa có câu « si ». 
  · Chủ đề 8 « Culture et médias » `a2-cd8` (28/12, migration **347**, `--chi=a2-cd8 --so=347`): 21 bài học (`docCd8.js`, `docCd8KyNang.js`, `gtA2/cd8.mjs`), bốn thẻ `gtdv-a2cd8-1..4`. Luyện Nghe bài 3 cho ĐỌC lời đoạn phát thanh, chưa có âm thanh. Nêu ý kiến chỉ dạy câu khẳng định + indicatif, subjonctif để B1. 
  · Chủ đề 9 « Planète et projets » `a2-cd9` (28/12, migration **348**, `--chi=a2-cd9 --so=348`): 21 bài học (`docCd9.js`, `docCd9KyNang.js`, `gtA2/cd9.mjs`), bốn thẻ `gtdv-a2cd9-1..4`. Câu si chỉ dạy si + hiện tại, si + imparfait và pour que để B1. Bài báo luyện Đọc bài 4 là hư cấu. Đủ chín chủ đề.
  · Kiểm tra giữa chặng 2 `a2-c2-kiem-tra` (28/12, migration **349**, `--chi=a2-c2 --so=349`): `gtA2/kt2.mjs`, `gtA2/kt2Nghe.mjs`, `a2/docKt2.js`, gom Chủ đề 4 đến 6. Khuôn đề dùng chung là `deKiemTra` ở kt1.mjs, `kichBan` và `loiNghe` ở kt1Nghe.mjs: chặng 3 chỉ cần soạn nội dung với `n: 3`. Tạo âm thanh: `a2_nghe.mjs --chi=gta2kt2` (thiếu `--chi` là làm lại cả chặng 1). LỜI DẪN (đọc đề, « Annonce un »…) dùng giọng AI cũ `sage` của OpenAI, tạo bằng `--dan=<thư mục>`; chỉ hội thoại, thông báo, tin nhắn dùng PocketTTS (chủ dự án nhắc lại 28/12, áp cho mọi bài Nghe A1, A2). Hai bài Nghe chỉ xuất bản khi `kb-gta2kt2nghetp.mp3`, `kb-gta2kt2nghejr.mp3` đã có trên kho.
  · Kiểm tra giữa chặng 3 `a2-c3-kiem-tra` (28/12, migration **354**, `--chi=a2-c3 --so=354`): `gtA2/kt3.mjs`, `gtA2/kt3Nghe.mjs`, `a2/docKt3.js`, gom Chủ đề 7 đến 9. Xong nó là hết Khối A của A2; tiếp theo là Khối B, C. Âm thanh: `a2_nghe.mjs --chi=gta2kt3`, 17 câu dẫn chép lại từ chặng 2 vì giống hệt. Hai bài Nghe chỉ xuất bản khi `kb-gta2kt3nghetp.mp3`, `kb-gta2kt3nghejr.mp3` đã có trên kho.
  · Khối B của A2, kỹ năng Đọc (28/12, migration **357**, `--chi=a2-kb-doc --so=357`, dàn ý và năm chốt ở `docs/dan-y-khoi-B-A2.md`): `gtA2/khoiBDoc.mjs`, `a2/docKhoiB.js`, bốn bài `a2-kb-doc-1..4` + bài đo `a2-kb-doc-do`. Bài có sẵn của cây khai ở `bKb` trong `a2/index.js`; bài ngắn soạn mới gắn `kyNang` + `thuTu` nên xuất bản xong hiện cả ở « Ôn theo kỹ năng »; đề đo thì KHÔNG gắn. Bài làm mẫu và bảng bẫy phải có cho cả TP và JR; bảng « Ôn lại » trỏ đúng tên bài (check:giaotrinh canh).
  · Khối B của A2, kỹ năng Viết (28/12, migration **358**, `--chi=a2-kb-viet --so=358`): `gtA2/khoiBViet.mjs`, `a2/vietKhoiB.js` (dùng chung hàm dựng khối xuất từ `docKhoiB.js`), bốn bài `a2-kb-viet-1..4` + bài đo `a2-kb-viet-do` (hai bài 60 từ, 45 phút, thang 5 × 2,5 in ngay trong phần đọc). Bài mẫu trong phần đọc cũng phải đủ 60 từ. Còn Nghe.
  · Khối B của A2, kỹ năng Nói (30/12, migration **359**, `--chi=a2-kb-noi --so=359`): `gtA2/khoiBNoi.mjs`, `a2/noiKhoiB.js`, hai thẻ vai AI `gtdv-a2kb-noi-1|2` (mỗi thẻ có một trở ngại bất ngờ). Bài đọc theo mẫu `gta2kbnoi4` dùng lại mp3 của `cau_luyen` qua `audioMau`: đề phải đúng nguyên văn câu đã thu. Bài này không gắn `kyNang` vì cây A2 chưa có mục phát âm.
  · Khối B của A2, kỹ năng Nghe (30/12, migration **360**, `--chi=a2-kb-nghe --so=360`), hết Khối B: `gtA2/khoiBNghe.mjs` (lời thoại, câu hỏi, kịch bản âm thanh), `a2/ngheKhoiB.js`. Năm file `kb-gta2kbnghe1tp|1jr|4|dotp|dojr.mp3`: `a2_nghe.mjs --chi=gta2kbnghe`, 17 câu dẫn giữ đúng câu chữ của bài kiểm tra chặng nên dùng lại mảnh cũ. Năm bài chỉ xuất bản khi file đã có trên kho.
- **Giáo trình DELF B1, Phần 0 + Chủ đề 1 đến 3 — 28/12** (`docs/khung-giao-trinh-B1.md`; migration **350** mở cấp B1 ở bảng và hàm của 267, 323; **351** bài tập nháp Phần 0 + Chủ đề 1, **355** Chủ đề 2, **356** Chủ đề 3; id `gtb1…`, vai AI `gtdv-b1cd<N>-1` đến `-4`). Bài « Nghe bài 1 » của Chủ đề 2 chưa có audio: học sinh đọc lời hội thoại, chờ thu tiếng và chủ dự án nghe duyệt. Bảng OUI/NON (Đọc bài 1) soạn bằng hàm `b` của gt_b1.mjs, bốn tài liệu nằm ở ngữ liệu dạng « Document N » vì bảng màn Luyện tập chỉ hiện tên cột (xem thử: ?man=/etudiant/luyen-cap&bang=1, tick « Bài đọc nhiều tài liệu »). Chưa mở cho học sinh: `MO_GIAO_TRINH_B1 = false` ở `phatHanh.js`, chờ soạn đủ Chặng 1 và quyết miễn phí hay VIP. Khác A2: mỗi chủ đề có thêm bài `-lap-luan`; lời giải bài tập viết bằng TIẾNG PHÁP. Nội dung ở `src/content/giaoTrinh/b1/`; bài tập soạn ở `scripts/nhap/gtB1/`, sau khi sửa chạy `node scripts/nhap/gt_b1.mjs --ids` (sinh `baiTapB1.js`, `dichDeB1.js`: đừng sửa tay) rồi `--chi=… --so=N` ra migration. 12 câu đầu bài xếp lớp là nền A2, thiếu thì gợi ý ôn A2 (`CAP_NEN`). Xem thử: ?man=/etudiant/giao-trinh-b1, ?man=/etudiant/gt-bai-doc%3Fbai%3Db1-cd1-lap-luan.
- **Ngữ pháp Giáo trình theo khuôn En contexte — 01/01/2027** (chủ dự án: « học cách trình bày ngữ pháp từ sách En contexte »; chỉ học bố cục, không chép nội dung sách; KHÔNG migration, không sửa nội dung bài). Áp cho mọi bài có mã chứa `-np-` (A1, A2, B1): bảng quy tắc dựng bằng `screens/giaoTrinh/BangNguPhap.jsx`, hiện TRỌN, không chia nhóm (bảng từ vựng vẫn chia nhóm bằng `BangTuongTac`). Chủ ngữ xanh, phần phải nhớ đỏ đậm, ở cả bảng lẫn « Ví dụ »: chữ cần tô do `shared/toNguPhap.js` tự suy từ dữ liệu bảng, không đánh dấu tay, không chắc thì không tô. Bảng mới mà tô sai hoặc không tô thì thêm khuôn ở file đó kèm ca trong check:giaotrinh. Xem thử: ?man=/etudiant/gt-bai-doc&bai=<mã bài>.
- **Ôn bằng thẻ trong Giáo trình — 01/01/2027** (chủ dự án: « Làm thử » rồi « Ưng, làm tiếp »; đủ chín chủ đề A1, chưa có A2, B1; KHÔNG migration). Luật ở `shared/theGiaoTrinh.js`: từ Chủ đề 2, hàng thường của bảng « Từ / Nghĩa / Ví dụ » TỰ thành thẻ; hàng gộp nhiều từ và bảng khuôn khác soạn tay ở `content/giaoTrinh/a1/the/theRieng.js` (Chủ đề 1 soạn tay hết ở `theCd1.js`). Thêm hàng gộp vào bài từ vựng mà quên soạn, hoặc hai thẻ trùng nghĩa trong một chủ đề, thì check:giaotrinh đỏ. Chỉ ra từ của bài từ vựng đã học xong, tối đa 15 thẻ mới mỗi lần mở. Lịch ôn nằm ở `so_tu` (`gt-the:<chủ đề>`), dòng chỉ tạo ở lần CHẤM đầu, nên từ đã chấm cũng hiện ở « Thẻ của tôi » và « Ôn hôm nay ». Sửa chữ tiếng Pháp trên thẻ là mất nối với lịch cũ.
- **« Luyện thêm » đủ chín chủ đề A1 — 01/01/2027** (migration 372 đến 380, cả chín chủ đề đã xuất bản 01/01/2027). Nguồn soạn ở `docs/_giao-trinh-a1/len-web/cdN`, máy dựng `scripts/nhap/gt_a1_luyen_them.mjs --cd=N --so=NNN` (chép ảnh vào `public/images/gt-a1/lt-cdN/` trước); đừng sửa tay migration hay `luyenThem/cdN.js`. `q.heSo` phải NGUYÊN (1,5 bị máy chấm coi là 1 mà không báo): máy dựng nhân đôi cả bài khi có hệ số lẻ. Câu `open`, `formulaire` của bài `soMau` nộp xong thì hiện bài mẫu (`BaiMau` ở PracticeHub), không gọi AI; bài viết 40 từ nằm trong `CHAM_AI`. Hình trong văn bản đọc chạm vào là phóng to (`HinhLon`, ManDoc). Xem thử: ?man=/etudiant/luyen-them&bai=<mã bài>. Bài có ảnh thật cho từng từ thì ảnh thật đứng đầu và khối `hinh` (tranh AI) tự ẩn (`coAnhThat` trong TrangBai); khối `hinh` vẫn giữ trong dữ liệu làm bản dự phòng khi bài « Luyện thêm » chưa xuất bản. Ảnh « Bạn có biết? » (có `chu`) không thay tranh. Ảnh tìm thêm sau khi dựng nằm ở `luyenThem/anhThem.js` (sửa tay được), bài nào có ảnh thật thì đủ ít nhất 8.
- **Bản đồ Giáo trình gọn lại — 01/01/2027** (chủ dự án; `BanDo`, `TheChang`, `DuongNoi`, `DuongNoiKhoi` trong `GiaoTrinhA1.jsx`, dùng chung A1, A2, B1; KHÔNG migration). Chỉ chặng hiện tại mở sẵn, chặng khác là thanh ngang bấm để mở. Chặng hiện tại là DUY NHẤT, tính ở `maChangNay` (tienTrinhGiaoTrinh.js), đừng suy từ « có chủ đề đang học » vì mở hết bài thì chặng nào cũng đang học. Chặng đóng KHÔNG dựng thẻ bên trong: thêm chỗ nào cuộn tới hoặc mừng một mục thì phải mở chặng chứa nó trước (`useChangMo`). Xem thử đường nối « đã xong »: ?man=/etudiant/giao-trinh-a1&cong=2 rồi tích « Xong cả giáo trình » và « Đã đọc cả Chủ đề 1 ».
- **Ảnh thật trong mọi bài từ vựng A1 — 01/01/2027** (chủ dự án; KHÔNG migration). Ảnh thêm ngoài bộ « Luyện thêm » ở `luyenThem/anhThem.js` (Wikimedia Commons, giấy phép tự do, nguồn in ở cuối bài). Bài có ảnh thật thì ảnh lên đầu và thay tranh vẽ; bảy tranh là SƠ ĐỒ (`GIU_SO_DO` ở `luyenThem/index.js`) giữ lại dưới ảnh. Chữ dưới ảnh phải đúng với thứ nhìn thấy: ảnh đồng hồ thì phóng to đọc đúng giờ. Còn `a1-cd1-tv-so` (số đếm) chỉ có tranh.
- **« Luyện nghe » chín chủ đề A1 — 01/01/2027** (migration **381**, NHÁP, chờ chủ dự án xem rồi mới xuất bản). 52 bài `gta1cdNlnXX` nối cuối nhóm « Luyện thêm »; nguồn `docs/_giao-trinh-a1/len-web/nghe/cdN.json`, dựng cả chín chủ đề một lượt: `gt_a1_luyen_them.mjs --nghe --so=381` (ra `luyenThem/nghe.js`), `--nghe --tai` tải mp3 lên kho và từ chối ghi đè file khác. mp3 đã chọn lượt đọc bằng tay: dùng nguyên, đừng ghép lại; đổi âm thanh thì đặt tên mới. Hình của bài Nghe đặt ở `q.doc` từng câu: màn Nghe không hiện `readingText` trước khi nộp. Phương án chỉ có hình thì `luoiChon` xếp lưới.
- **Ảnh thật trên thẻ chủ đề Giáo trình — 01/01/2027** (chủ dự án: « ảnh thật, thiết kế chữ sao cho đẹp »; KHÔNG migration). 27 ảnh ở `public/images/chu-de/<mã>.webp` (800 × 600), nguồn ở `content/giaoTrinh/anhChuDe.js`: Burst của Shopify, dùng miễn phí kể cả thương mại, không bắt buộc ghi tên, KHÔNG được bán lại ảnh. Chữ nằm trên ảnh nên lớp tối ở đáy ảnh là bắt buộc; thay ảnh thì chọn ảnh không lộ rõ mặt người và chạy check:giaotrinh.
- **Bài kiểm tra giữa chặng và danh sách bài trong chủ đề — 01/01/2027** (chủ dự án: « thiết kế giống các chủ đề, có bố cục nào đẹp hơn không »; KHÔNG migration). Bài kiểm tra giữa chặng là thẻ ảnh ngang (`DongCong`, ảnh leo núi `cong-1..3.webp` theo số chặng, nguồn ở `ANH_CONG`). Trang chủ đề: thẻ « Bài tiếp theo » nền ảnh ở đầu (`TheTiep`), dưới là lưới thẻ theo cụm, màu theo kỹ năng: bài chưa xong là `TheBuoc` (bìa màu + phần trắng), bài đã xong là `TheXong` (phủ màu cả thẻ, vòng điểm, 100% thì vàng). Bài không có phần đọc (« Ôn lại… », kiểm tra chặng B1, bài đang soạn) dùng `TrangChiBaiTap`: dải ảnh một nút, dưới là các chủ đề cần xem lại. Xem thử: &ol=8, &trong=1. Chữ Pháp lớn trên bìa KHÔNG soạn tay: `shared/biaBai.js` lấy từ đầu tiên của bảng từ vựng, hoặc phần trong ngoặc của tên bài ngữ pháp (nên tên phải giữ khuôn « Khái niệm (Tên Pháp) »); bài có bảng khác khuôn thì ghi ở `RIENG`.
- **Khối B và nội dung bài theo kiểu En contexte — 01/01/2027** (chủ dự án; KHÔNG migration). Khối B dùng chung `DauNhom`, `LuoiBai` với trang chủ đề; chữ bìa từng bài ở `KHOI_B` (`biaBai.js`). Bảng trong phần đọc chọn kiểu ở `kieuBang` (KhoiGiaoTrinh.jsx): `traCuu` hoặc bảng không có từ để luyện → `BangTra` (điện thoại xếp thành từng ô), bảng ngắn có tiếng Pháp → `BangNguPhap` không tô màu, bảng dài → chia nhóm như cũ. Danh sách `<ol>` tự thành các bước đánh số. Kiểm tra giữa chặng A1, A2 mở bằng dải ảnh của `TrangChiBaiTap`, bài tập ngay dưới, hướng dẫn sau cùng. Ô « Ôn lại » viết « Chủ đề N: bài a, bài b • Chủ đề M: … » thì mới tách dòng kèm nhãn chủ đề.
- **Tự đánh giá và Phiếu tổng kết là CÔNG CỤ, không phải bài học — 01/01/2027** (chủ dự án; A1, A2, B1; KHÔNG migration, nội dung và bảng lưu giữ nguyên). Nhận ra bằng mã qua `laTienIchChuDe` (tienTrinhGiaoTrinh.js): không vào `chuoi`, không đánh số, không tính tiến độ, không chặn chủ đề sau; nằm ở `x.tuDanhGia`, `x.tongKet` của chủ đề, mở cùng lúc với chủ đề. Hai thẻ ở trạm đích (`TheCongCu` trong `GiaoTrinhA1.jsx`) mở hộp ngay tại trang chủ đề: `HopTuDanhGia.jsx` (bảng `BangTuDanhGia` dùng chung với phiếu trong bài Khối B) và `PhieuTongKet.jsx` (« Xem nhanh » / « Bản in »). Vị trí cũ trỏ vào hai mã này thì mở trang chủ đề kèm hộp. Chữ trên ba màu mức dùng `text-on-primary`, không `text-white` (bản tối). Hai mục được hiện số mục theo yêu cầu của chủ dự án.
- **Tên bài Giáo trình nói thẳng bài dạy gì — 01/01/2027** (chủ dự án: « bỏ ngay cách đặt tên bài khó hiểu như này: nói rõ để được hiểu là cái gì »; migration 382). Không đặt tên theo mẹo làm bài, khẩu hiệu hay ẩn dụ; ghi nội dung hoặc dạng bài (« Phát âm: on và en, u và ou, phụ âm cuối, nối âm »). Số « bài », « phần » trong tên phải khớp đề thi thật, không phải số thứ tự bài học. Dùng « Bài kiểm tra », không dùng « Bài đo ». Tên bài tập (`exercises.title`) theo cùng luật. Đổi tên bài thì tìm cả chỗ nhắc tên cũ trong `*KhoiB.js` và `scripts/nhap`.
