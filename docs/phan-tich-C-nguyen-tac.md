# Phân tích Phần C: Nguyên tắc sư phạm

Ngày: 06/12/2026. Phân tích cho `docs/ke-hoach-tien-bo-that.md`, Phần C. Nguồn nghiên cứu tìm và mở trên web ngày 06/12/2026; mục Tài liệu tham khảo ghi DOI hoặc đường dẫn. Số liệu đo bằng câu SQL CHỈ ĐỌC trên project production `cdszvnuaibnnkrvynyck` (`scripts/do-nguyen-tac-C.sql`).

Lưu ý chung: mọi người dùng đang dùng thử miễn phí, số người ít. Số liệu chỉ cho biết website **đang áp** mỗi nguyên tắc tới đâu, không cho biết nguyên tắc nào « có tác dụng » trên FRACILE. Phần lớn nguồn chỉ đọc được tóm tắt (abstract) và bản ghi thư viện; chỗ nào chưa đọc toàn văn thì ghi rõ.

## Mục lục

1. Sáu nguyên tắc theo nguồn
2. Website đang áp tới đâu
3. Luật thiết kế cho Phần D
4. Ngưỡng T6
5. Câu hỏi cho chủ dự án
Tài liệu tham khảo
Phụ lục: câu SQL đã chạy

---

## 1. Sáu nguyên tắc theo nguồn

### C1. Nhớ lại, không đọc lại

- **Phát biểu theo nguồn:** tự trả lời (kiểm tra thực hành) giúp nhớ lâu hơn học lại cùng nội dung. Tổng quan của Dunlosky và cs. (2013) xếp kiểm tra thực hành và học giãn cách ở mức hữu ích cao nhất trong mười kỹ thuật, còn đọc lại ở mức thấp. Phân tích gộp của Rowland (2014) và Adesope và cs. (2017) cho cùng kết luận; Rowland thấy hiệu quả lớn hơn khi phải tự nhớ ra (recall) so với chọn đáp án (recognition).
- **Độ chắc:** mạnh (nhiều phân tích gộp).
- **Phạm vi ngoại ngữ:** có. Karpicke và Roediger (2008) làm với cặp từ tiếng Swahili và tiếng Anh: kiểm tra lặp lại giúp nhớ sau một tuần, còn học lặp lại thì gần như không thêm gì.
- **Điều kiện:** hiệu quả lớn hơn khi sau lần tự trả lời có phản hồi hoặc cơ hội xem lại (theo các bản tổng quan trích Rowland, 2014; chưa đọc toàn văn phần này). Câu tự nhớ ra mạnh hơn câu trắc nghiệm.
- **Kế hoạch cũ nói đúng**, nhưng thiếu ý « tự nhớ ra mạnh hơn chọn đáp án ».

### C2. Giãn cách

- **Phát biểu theo nguồn:** chia lần học ra nhiều buổi cách nhau nhớ lâu hơn học dồn. Khoảng cách tốt nhất tăng theo thời gian cần nhớ: muốn nhớ lâu thì khoảng cách phải dài hơn (Cepeda và cs., 2006, 839 phép đo trong 317 thí nghiệm).
- **Độ chắc:** mạnh.
- **Phạm vi ngoại ngữ:** có. Kim và Webb (2022) gộp các nghiên cứu học ngoại ngữ: giãn cách có hiệu quả từ vừa đến lớn. Khoảng cách ngắn bằng khoảng cách dài ở bài kiểm tra ngay sau, nhưng kém hơn ở bài kiểm tra muộn. Giãn đều và giãn tăng dần cho kết quả tương đương (theo tóm tắt; số nghiên cứu được gộp mỗi nguồn trích một khác, chưa đọc toàn văn).
- **SM-2:** quãng 1 ngày, 6 ngày, rồi nhân hệ số dễ (khởi đầu 2,5); điểm dưới 3 thì học lại từ đầu (Woźniak, 1990). Đây là một cách giãn tăng dần, không phải cách duy nhất đúng.
- **Kế hoạch cũ:** « ôn lại đúng lúc sắp quên » là cách nói phổ biến nhưng nguồn ở trên không đo « lúc sắp quên »; chính xác hơn là « có khoảng cách, và khoảng cách đủ dài so với lúc cần nhớ (ngày thi) ».

### C3. Xen kẽ

- **Phát biểu theo nguồn:** trộn nhiều loại bài khi luyện có lợi trung bình khoảng nửa độ lệch chuẩn, NHƯNG hiệu quả phụ thuộc chất liệu. Phân tích gộp của Brunmair và Richter (2019, 59 nghiên cứu) thấy xen kẽ có lợi với hình ảnh, còn với **chất liệu là từ ngữ thì học theo khối (không trộn) lại tốt hơn** (g = -0,39); tác giả khuyên thận trọng với từ ngữ và văn bản giải thích.
- **Độ chắc:** vừa, và còn tranh cãi đối với ngôn ngữ.
- **Phạm vi ngoại ngữ:** chưa có phân tích gộp riêng. Vài nghiên cứu lẻ thấy xen kẽ giúp phân biệt thì ngữ pháp gần nhau, ví dụ các thì của ngôn ngữ gốc Latinh (Pan và cs.; Nakata và Suzuki, 2019); chưa đọc toàn văn.
- **Kế hoạch cũ nói quá:** ví dụ « passé composé xen imparfait » hợp với bằng chứng (hai thì dễ lẫn), nhưng câu « trộn nhiều chủ điểm khi ôn » không đúng chung cho từ vựng. Sửa thành: xen kẽ những mục **dễ lẫn với nhau** (thì, cấu trúc), không trộn tràn lan danh sách từ.

### C4. Phản hồi ngay và cụ thể

- **Phát biểu theo nguồn:** phản hồi có hiệu quả trung bình (d = 0,48) nhưng rất khác nhau tuỳ loại; hiệu quả phụ thuộc mạnh vào **lượng thông tin** phản hồi mang theo (Wisniewski và cs., 2020, 435 nghiên cứu). Trong học ngoại ngữ, sửa lỗi có hiệu quả trung bình và còn giữ được về sau (Li, 2010); sửa lỗi bài viết giúp bài viết đúng ngữ pháp hơn, tuỳ trình độ, bối cảnh và thể loại (Kang và Han, 2015).
- **Độ chắc:** mạnh cho « phản hồi có ích », vừa cho « phản hồi nào tốt nhất ».
- **Phạm vi ngoại ngữ:** có (Li, 2010; Kang và Han, 2015).
- **Kế hoạch cũ:** chữ « ngay » chưa có nguồn ở đây; các nguồn nhấn « cụ thể, nhiều thông tin » hơn là « ngay ». Sửa thành « phản hồi cụ thể (nói vì sao sai) ».

### C5. Sản xuất ngôn ngữ

- **Phát biểu theo nguồn:** Swain (1985), từ quan sát lớp học tiếng Pháp theo chương trình hoà nhập, cho rằng chỉ nghe đọc hiểu là chưa đủ; phải nói và viết thì người học mới nhận ra chỗ mình chưa biết (giả thuyết « đầu ra dễ hiểu »).
- **Độ chắc:** vừa. Đây là một giả thuyết được chấp nhận rộng nhưng có phản biện (Krashen cho rằng bằng chứng về đầu ra yếu hơn đầu vào).
- **Phạm vi ngoại ngữ:** có (sinh ra từ học tiếng Pháp).
- **Viết lại sau nhận xét:** nối với C4 (Kang và Han, 2015). Chưa tìm thấy phân tích gộp riêng cho « viết lại bắt buộc ».

### C6. Độ khó vừa sức

- **Phát biểu theo nguồn:** Wilson và cs. (2019) chứng minh trên mô hình học máy và mô hình thần kinh tính toán, cho bài phân loại hai lựa chọn, rằng tốc độ học nhanh nhất khi tỉ lệ lỗi khoảng 15,87 % (đúng khoảng 85 %). Chính trường của tác giả lưu ý nghiên cứu chỉ xét bài đơn giản có đúng sai rõ ràng, chưa chứng minh học sinh nên nhắm 85 % cho bài học ở trường. Bjork và Bjork (2011): một số khó khăn « đáng có » (giãn cách, xen kẽ, tự kiểm tra) giúp nhớ lâu, nhưng nhiều khó khăn khác thì không.
- **Độ chắc:** yếu khi áp cho người học thật. Con số 85 % đến từ mô hình, không phải từ thí nghiệm với học sinh.
- **Phạm vi ngoại ngữ:** chưa tìm thấy nguồn xác nhận.
- **Kế hoạch cũ nói quá:** « đúng khoảng 70 đến 85 % là vùng học tốt nhất » chưa tìm thấy nguồn nào cho cận 70 %. Sửa thành: « tránh bài quá dễ (gần như đúng hết) và quá khó; 85 % là một gợi ý từ mô hình, cần kiểm bằng dữ liệu riêng (D2) ».

## 2. Website đang áp tới đâu

| Nguyên tắc | Đang theo | Chưa có | Làm ngược | Số đo 06/12 |
|---|---|---|---|---|
| C1 nhớ lại | Lời nghe chỉ hiện ở màn kết quả, sau khi nộp (`src/PracticeHub.jsx:1821`); Flashcard lật thẻ sau khi tự nhớ (`src/screens/student/LuyenBoThe.jsx:142`) | Câu ôn kiểu tự nhớ ra (gõ đáp án); hầu hết câu là trắc nghiệm | Không thấy | 21 / 699 thẻ đã ôn một lần; chưa có sự kiện xem lời giải nào (mới ghi từ 06/12) |
| C2 giãn cách | SM-2 cho Flashcard và từ vựng (`src/shared/sm2.js:66`, `src/shared/theGhiNho.js:82`); lịch ôn ngữ pháp nhân đôi 1, 2, 4… tối đa 60 ngày (`supabase/migrations/149_ngu_phap_bao_loi_cau_sai.sql:100`) | Bài Luyện tập, câu Nghe, Đọc sai không có lịch quay lại | Hai thuật toán khác nhau cho hai loại ôn; cả hai tính hoặc báo từ trình duyệt (Phần B mục 2) | 810 / 1 187 lần gặp lại một câu là trong cùng ngày; 694 / 2 707 câu từng gặp lại; 687 / 699 thẻ còn ở quãng 1 ngày |
| C3 xen kẽ | Kiểm tra xếp trình độ trộn 4 câu mỗi cấp (`src/screens/student/NguPhap.jsx:449`) | Phiên ôn trộn các mục dễ lẫn | Câu trong một bài luôn theo thứ tự cố định (`src/shared/exerciseMap.js:131`); chỉ xáo phương án trong câu (`src/shared/exerciseMap.js:219`). Không phải sai theo nguồn (C3 không đúng chung cho từ ngữ) | 92 / 113 ngày học Luyện tập chỉ một kỹ năng; ngày có từ 3 lượt: 25 chỉ một mã kỹ năng nhỏ, 17 có từ 2 mã |
| C4 phản hồi | Câu máy chấm có lời giải: Luyện tập 96 %, thi thử 94 %; chấm Viết AI có lỗi kèm giải thích (`src/screens/practice/LoiVietAI.jsx:209`) | Phản hồi theo từng câu trong lúc làm (hiện chỉ khi nộp cả bài, `src/PracticeHub.jsx:1425`) | Câu Dịch (Traduction) 0 % có lời giải | Phiếu AI Viết thi thử có sau trung vị 0,8 phút (29 phiếu) |
| C5 sản xuất | Vòng viết lại có AI chấm lại và so với bản trước (`src/PracticeHub.jsx:1316`, `src/screens/practice/LoiVietAI.jsx:209`) | Viết lại bắt buộc; lỗi cũ quay lại sau vài ngày | Không thấy | 130 / 4 032 câu trả lời là tự luận (Viết, Nói); số lần viết lại ở Luyện tập chưa đo được (phiếu Luyện tập không lưu vào `pe_ai_goi_y`) |
| C6 vừa sức | T6 cho giáo viên (`src/shared/chiSo.js:30`); hạng S đến F (`src/shared/hangLuyenTap.js:17`), ngưỡng đạt 70 % (`src/shared/tienTrinhLuyenTap.js:27`) | Chọn bài theo độ khó cho học sinh | Không thấy | 310 lượt Luyện tập máy chấm: dưới 60 % 52, 60 đến 70 % 23, 70 đến 85 % 61, 85 đến 90 % 33, trên 90 % 141 |

Đọc bảng: chỗ lệch lớn nhất so với nguồn là **giãn cách** (phần lớn lần gặp lại là ngay trong ngày, tức làm lại ngay) và **độ khó** (gần một nửa lượt Luyện tập đúng trên 90 %). Không thấy màn hình nào làm ngược nguyên tắc theo cách có hại ngay; các điểm « làm ngược » ở trên là thiếu đồng bộ hoặc thiếu nội dung.

## 3. Luật thiết kế cho Phần D

Mỗi luật kiểm được bằng mã hoặc dữ liệu. « Giả định » là luật chưa đủ nguồn, phải kiểm bằng kiểm tra định kỳ (D2).

| Mã | Luật | Nguồn | Áp cho |
|---|---|---|---|
| L1 | Câu ôn hiện đề trước; đáp án, lời giải chỉ hiện sau khi học sinh trả lời hoặc bấm « không nhớ ». | Rowland, 2014; Adesope và cs., 2017 | D1, D4 |
| L2 | Khi có thể, câu ôn dùng dạng tự nhớ ra (gõ, nói) thay vì chọn đáp án. | Rowland, 2014 | D1 |
| L3 | Sau mỗi câu ôn luôn có phản hồi đúng sai và lời giải ngắn nói vì sao. | Wisniewski và cs., 2020; Li, 2010 | D1, D3 |
| L4 | Một câu sai phải được gặp lại ở một ngày KHÁC (không tính lần làm lại ngay trong ngày), rồi ở khoảng cách tăng dần. | Cepeda và cs., 2006; Kim và Webb, 2022 | D1 |
| L5 | Chỉ một thuật toán lịch ôn cho mọi loại câu, tính ở máy chủ; trình duyệt chỉ gửi đúng hay sai. | Phần B mục 2 (độ tin cậy) | D1, F bước 2 |
| L6 | Khi học sinh khai ngày thi, khoảng ôn dài nhất không vượt quá thời gian còn lại tới ngày thi. | Cepeda và cs., 2006 | D1, E4 luật 4 |
| L7 | Xen kẽ những mục dễ lẫn (thì, cấu trúc gần nhau); KHÔNG bắt buộc trộn danh sách từ vựng. | Brunmair và Richter, 2019 | D1 |
| L8 | Mỗi bài viết có một vòng viết lại theo nhận xét; vài ngày sau, lỗi cũ quay lại dưới dạng câu nhỏ. | Swain, 1985; Kang và Han, 2015 | D3 |
| L9 | Giả định: bộ chọn câu tránh để học sinh ở mãi vùng đúng trên 90 %; nhắm quanh 85 % là gợi ý, chưa phải ngưỡng chứng minh. | Wilson và cs., 2019 (mô hình) | D1, E4 luật 3 |
| L10 | Mọi luật trên chỉ đổi cách chọn bài; không hiện cho học sinh số thành thạo hay tỉ lệ khi chưa hỏi chủ dự án. | Kế hoạch Phần G mục 3 | D1 đến D4 |

## 4. Ngưỡng T6

T6 hiện hành (`src/shared/chiSo.js`, `mucT6`): **khó dưới 0.6, dễ trên 0.9**, giữa là vừa.

Nguồn ở mục 1 (C6) không cho một vùng chuẩn cho người học thật; con số 85 % đến từ mô hình. Vùng « vừa » 60 đến 90 % hiện tại có chứa 85 % và không mâu thuẫn với nguồn. **Không đổi ngưỡng** trong Phần C; chú thích nguồn trong `chiSo.js` đã ghi đúng tác giả. Khi có kết quả kiểm tra định kỳ (D2) thì xem lại.

## 5. Câu hỏi cho chủ dự án

Chủ dự án trả lời 06/12: (1) gộp lịch ôn về một thuật toán tính ở máy chủ, làm đầu bước « Ôn hôm nay »; (2) có, « Ôn hôm nay » và lộ trình tự đưa bài khó hơn khi học sinh liên tục đúng trên 90 % (chỉ đổi bài được chọn, không hiện số); (3) có, mỗi bài viết viết lại một lần theo nhận xét: bài chưa tính là xong cho tới khi nộp bản sửa.

1. **Một lịch ôn chung ở máy chủ.** Hiện có hai thuật toán (SM-2 cho Flashcard, nhân đôi cho ngữ pháp), cả hai dựa vào trình duyệt. Có gộp về một thuật toán tính ở máy chủ cho « Ôn hôm nay » không (luật L5)? Khuyên: có, làm ngay đầu bước 2 của Phần F.
2. **Bài quá dễ.** 141 / 310 lượt Luyện tập đúng trên 90 %. Có cho « Ôn hôm nay » và lộ trình tự đẩy học sinh sang bài khó hơn khi liên tục đúng trên 90 % không (luật L9, là giả định)?
3. **Viết lại bắt buộc.** Vòng viết lại đang là tuỳ chọn. Có đưa thành bước bình thường của mỗi bài viết không (luật L8)?

---

## Tài liệu tham khảo

Adesope, O. O., Trevisan, D. A., & Sundararajan, N. (2017). Rethinking the use of tests: A meta-analysis of practice testing. *Review of Educational Research, 87*(3), 659-701. https://doi.org/10.3102/0034654316689306

Bjork, E. L., & Bjork, R. A. (2011). Making things hard on yourself, but in a good way: Creating desirable difficulties to enhance learning. In *Psychology and the real world* (pp. 56-64). Worth Publishers. https://bjorklab.psych.ucla.edu/wp-content/uploads/sites/13/2016/04/EBjork_RBjork_2011.pdf

Brunmair, M., & Richter, T. (2019). Similarity matters: A meta-analysis of interleaved learning and its moderators. *Psychological Bulletin*. (Số tập, số trang chưa kiểm được.) https://pubmed.ncbi.nlm.nih.gov/31556629/

Cepeda, N. J., Pashler, H., Vul, E., Wixted, J. T., & Rohrer, D. (2006). Distributed practice in verbal recall tasks: A review and quantitative synthesis. *Psychological Bulletin, 132*(3), 354-380. https://doi.org/10.1037/0033-2909.132.3.354

Dunlosky, J., Rawson, K. A., Marsh, E. J., Nathan, M. J., & Willingham, D. T. (2013). Improving students' learning with effective learning techniques. *Psychological Science in the Public Interest, 14*(1), 4-58. https://doi.org/10.1177/1529100612453266

Kang, E., & Han, Z. (2015). The efficacy of written corrective feedback in improving L2 written accuracy: A meta-analysis. *The Modern Language Journal, 99*(1), 1-18. https://doi.org/10.1111/modl.12189

Karpicke, J. D., & Roediger, H. L. (2008). The critical importance of retrieval for learning. *Science, 319*(5865), 966-968. https://doi.org/10.1126/science.1152408

Kim, S. K., & Webb, S. (2022). The effects of spaced practice on second language learning: A meta-analysis. *Language Learning, 72*(1), 269-319. https://doi.org/10.1111/lang.12479

Li, S. (2010). The effectiveness of corrective feedback in SLA: A meta-analysis. *Language Learning, 60*(2), 309-365. https://doi.org/10.1111/j.1467-9922.2010.00561.x

Rowland, C. A. (2014). The effect of testing versus restudy on retention: A meta-analytic review of the testing effect. *Psychological Bulletin, 140*(6), 1432-1463. https://doi.org/10.1037/a0037559

Swain, M. (1985). Communicative competence: Some roles of comprehensible input and comprehensible output in its development. In S. Gass & C. Madden (Eds.), *Input in second language acquisition*. Newbury House. (Số trang chưa kiểm được.) https://en.wikipedia.org/wiki/Comprehensible_output

Wilson, R. C., Shenhav, A., Straccia, M., & Cohen, J. D. (2019). The Eighty Five Percent Rule for optimal learning. *Nature Communications, 10*. https://doi.org/10.1038/s41467-019-12552-4

Wisniewski, B., Zierer, K., & Hattie, J. (2020). The power of feedback revisited: A meta-analysis of educational feedback research. *Frontiers in Psychology, 10*, 3087. https://doi.org/10.3389/fpsyg.2019.03087

Woźniak, P. A. (1990). Application of a computer to improve the results obtained in working with the SuperMemo method. https://www-v1.supermemo.com/archives1990-2015/english/ol/sm2

Ghi chú về nguồn: DOI của Kim và Webb (2022) lấy từ bản ghi Thư viện Anh và các bài trích dẫn, chưa mở được trang Wiley. Brunmair và Richter (2019) chưa kiểm được số tập và số trang. Swain (1985) chưa kiểm được số trang; nhà xuất bản ghi theo bản điểm sách trên Cambridge Core.

## Phụ lục: câu SQL đã chạy (chỉ đọc)

- `scripts/do-nguyen-tac-C.sql`: chạy bằng `npx supabase db query --remote --read-only -f scripts/do-nguyen-tac-C.sql` ngày 06/12/2026; chỉ in số đếm và tỉ lệ (sự kiện xem lời giải, thẻ đã ôn, khoảng cách gặp lại cùng câu, lịch ôn ngữ pháp và Flashcard, số kỹ năng mỗi ngày học, độ phủ lời giải, thời gian chờ phiếu AI, tỉ lệ câu tự luận, phân bố tỉ lệ đúng).
- Dùng lại số đo Phần B (`scripts/do-diem-yeu-B.sql`) cho bài đạt không mở lại và câu sai chưa làm lại.
