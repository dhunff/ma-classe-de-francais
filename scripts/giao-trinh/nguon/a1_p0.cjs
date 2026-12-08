const fs = require("fs");
const { Document, Packer, Paragraph, TextRun, HeadingLevel, Table, TableRow, TableCell, WidthType, ShadingType, AlignmentType, LevelFormat, PageBreak, BorderStyle } = require("docx");

const F = "Arial";
const kids = [];
const P = (t, o = {}) => kids.push(new Paragraph({ spacing: { after: 100 }, ...o, children: runs(t) }));
// **bold** and _italic_ inline
function runs(t) {
  const out = []; let b = false, i = false;
  t.split(/(\*\*|___|_)/).forEach(s => {
    if (!s) return;
    if (s === "**") { b = !b; return; }
    if (s === "_") { i = !i; return; }
    s.replace(/§U/g, "_").split(/(‿)/).forEach(p => { if (p) out.push(new TextRun(p === "‿" ? { text: p, bold: b, italics: i, font: "Cambria Math" } : { text: p, bold: b, italics: i })); });
  });
  return out;
}
const H1 = t => kids.push(new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun(t)] }));
const H2 = t => kids.push(new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun(t)] }));
const H3 = t => kids.push(new Paragraph({ heading: HeadingLevel.HEADING_3, children: [new TextRun(t)] }));
const B = (t, lvl = 0) => kids.push(new Paragraph({ numbering: { reference: "b", level: lvl }, spacing: { after: 60 }, children: runs(t) }));
const N = (t, ref) => kids.push(new Paragraph({ numbering: { reference: ref, level: 0 }, spacing: { after: 60 }, children: runs(t) }));
const BR = () => kids.push(new Paragraph({ children: [new PageBreak()] }));
const NOTE = (label, t) => kids.push(new Paragraph({
  spacing: { before: 100, after: 140 }, shading: { type: ShadingType.CLEAR, fill: "EEF4FB" },
  border: { left: { style: BorderStyle.SINGLE, size: 18, color: "2E6DB4", space: 6 } },
  children: [new TextRun({ text: label + " ", bold: true, color: "2E6DB4" }), ...runs(t)] }));
let nCount = 0; const numRefs = [];
const newList = () => { const r = "n" + (++nCount); numRefs.push(r); return r; };

function T(head, rows, widths) {
  const W = widths.reduce((a, b) => a + b, 0);
  const cell = (t, i, h) => new TableCell({
    width: { size: widths[i], type: WidthType.DXA },
    shading: h ? { type: ShadingType.CLEAR, fill: "2E6DB4" } : undefined,
    margins: { top: 60, bottom: 60, left: 100, right: 100 },
    children: String(t).split("\n").map(l => new Paragraph({ children: h ? [new TextRun({ text: l, bold: true, color: "FFFFFF" })] : runs(l) })) });
  kids.push(new Table({ width: { size: W, type: WidthType.DXA }, columnWidths: widths,
    rows: [new TableRow({ tableHeader: true, children: head.map((t, i) => cell(t, i, true)) }), ...rows.map(r => new TableRow({ children: r.map((t, i) => cell(t, i)) }))] }));
  kids.push(new Paragraph({ spacing: { after: 120 }, children: [] }));
}
const W2 = [3000, 6026], W3 = [2600, 3200, 3226], W4 = [2000, 2400, 2300, 2326];

// helpers specific to full chapter
const EX = (title, instr, items) => { if (title) H3(title); if (instr) P("_" + instr + "_"); const r = newList(); items.forEach(s => N(s, r)); };
// ================= BÌA =================
const ANS0 = [];
kids.push(new Paragraph({ heading: HeadingLevel.TITLE, alignment: AlignmentType.CENTER, children: [new TextRun("Giáo trình ôn luyện DELF A1")] }));
kids.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 200 }, children: [new TextRun({ text: "Phần 0. Découvrir le DELF A1 (Làm quen kỳ thi)", bold: true, size: 30, color: "2E6DB4" })] }));
kids.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 300 }, children: [new TextRun({ text: "Dùng cho DELF A1 tout public [TP] và DELF A1 Junior [JR]", italics: true })] }));
T(["Mục", "Nội dung"], [
  ["Mục tiêu", "Hiểu kỳ thi DELF A1 gồm những gì, chấm thế nào, cần đạt bao nhiêu điểm • nắm chiến lược làm từng kỹ năng • biết trước quy trình ngày thi • học bộ tiếng Pháp tối thiểu để đọc được đề • tự xếp lớp và lập lộ trình học"],
  ["Thời lượng gợi ý", "2 buổi x 90 phút. Buổi 1: mục 1 đến 4. Buổi 2: mục 5 đến 9 (bài kiểm tra xếp lớp làm tại lớp hoặc ở nhà)"],
  ["Cách dùng", "Học viên đọc phần lý thuyết bằng tiếng Việt, làm các bài nhỏ cuối mỗi mục. Giáo viên dùng mục 4 (mổ xẻ đề mẫu) và mục 8 (xếp lớp) làm hoạt động chính trên lớp"],
  ["Nguồn thông tin kỳ thi", "France Éducation International (FEI), đơn vị ra đề và quản lý DELF DALF • đề mẫu chính thức DELF A1 tout public, bản dành cho người chấm (Sujet§Udémo§UA1TP), tải từ delfdalf.fr ngày 08/12/2026 • Khung tham chiếu châu Âu CECRL (Hội đồng châu Âu)"],
], W2);
NOTE("Lưu ý:", "Thông tin về lệ phí, lịch thi, trung tâm thi thay đổi theo năm. Chỗ nào ghi **[CẦN KIỂM TRA]** thì giáo viên đối chiếu với trang chính thức của FEI và Institut français du Vietnam trước khi phát cho học viên.");

// ================= 1. DELF LÀ GÌ =================
H1("1. DELF là gì?");
H2("1.1 Hệ thống DELF và DALF");
P("**DELF** (Diplôme d'études en langue française) và **DALF** (Diplôme approfondi de langue française) là các bằng tiếng Pháp do Bộ Giáo dục Pháp cấp, dành cho người không phải người Pháp. Đề thi do France Éducation International soạn, các trung tâm được công nhận ở hơn 170 nước tổ chức thi theo cùng một chuẩn.");
T(["Bằng", "Trình độ CECRL", "Tên gọi trong khung", "Nói đơn giản"], [
  ["DELF A1", "A1", "Utilisateur élémentaire (introductif)", "Giao tiếp rất cơ bản về bản thân và nhu cầu trước mắt"],
  ["DELF A2", "A2", "Utilisateur élémentaire (intermédiaire)", "Xử lý tình huống quen thuộc hằng ngày"],
  ["DELF B1", "B1", "Utilisateur indépendant (seuil)", "Tự lập trong phần lớn tình huống, kể và nêu ý kiến"],
  ["DELF B2", "B2", "Utilisateur indépendant (avancé)", "Tranh luận, bảo vệ quan điểm; thường là mức yêu cầu để học đại học ở Pháp"],
  ["DALF C1", "C1", "Utilisateur expérimenté (autonome)", "Dùng tiếng Pháp linh hoạt trong học thuật và công việc"],
  ["DALF C2", "C2", "Utilisateur expérimenté (maîtrise)", "Gần như người bản ngữ có học vấn"],
], W4);
P("Mỗi bằng là một kỳ thi độc lập: thí sinh có thể thi thẳng A2 hay B1 mà không cần có A1. Bằng **có giá trị vĩnh viễn**, không cần thi lại.");

H2("1.2 A1 nghĩa là làm được gì?");
P("Bảng dưới đây diễn giải mô tả năng lực A1 của CECRL cho từng kỹ năng. Đây chính là những gì đề thi kiểm tra.");
T(["Kỹ năng", "Ở trình độ A1, em có thể...", "Ví dụ trong đề"], [
  ["Nghe hiểu", "Hiểu những từ quen thuộc và cụm từ rất cơ bản về bản thân, gia đình, môi trường xung quanh, khi người nói nói chậm và rõ", "Nghe tin nhắn thoại hẹn giờ gặp, nghe thông báo ở nhà ga"],
  ["Đọc hiểu", "Hiểu tên riêng, từ quen thuộc, câu rất đơn giản trên biển báo, áp phích, danh mục, tin nhắn ngắn", "Đọc email mời đi chơi, đọc thông báo của thư viện, đọc chỉ đường"],
  ["Nói", "Giới thiệu bản thân, hỏi và trả lời câu hỏi đơn giản về chủ đề quen thuộc, giao tiếp đơn giản nếu người đối diện nói chậm và sẵn sàng giúp", "Trả lời giám khảo về tên, tuổi, sở thích; mua đồ trong cửa hàng"],
  ["Viết", "Điền phiếu có thông tin cá nhân, viết bưu thiếp hay tin nhắn ngắn đơn giản", "Điền phiếu đăng ký câu lạc bộ, viết tin nhắn mời bạn"],
], W3);
P("Theo hướng dẫn thường gặp, cần khoảng **80 đến 150 giờ học có hướng dẫn** để đạt A1, tùy người học. Giáo trình này dự kiến khoảng 128 giờ (85 buổi 90 phút).");

H2("1.3 Tout public và Junior khác nhau thế nào?");
T(["Tiêu chí", "DELF A1 tout public [TP]", "DELF A1 Junior [JR]"], [
  ["Đối tượng", "Người lớn, sinh viên, người đi làm", "Học sinh khoảng 12 đến 17 tuổi"],
  ["Cấu trúc đề, thời gian, barème", "Giống hệt nhau", "Giống hệt nhau"],
  ["Bối cảnh đề", "Công việc, du lịch, mua sắm, nhà ở, thủ tục", "Trường học, bạn bè, gia đình, sở thích, câu lạc bộ, đi chơi"],
  ["Xưng hô ở bài Nói", "Thường dùng vous với giám khảo; khi đóng vai tùy tình huống", "Giám khảo có thể dùng tu với học sinh; học sinh vẫn có thể dùng vous"],
  ["Giá trị bằng", "Như nhau. Trên bằng không ghi chữ Junior", "Như nhau"],
], W3);
P("Trong giáo trình, phần nào chỉ dành cho một đối tượng sẽ có nhãn **[TP]** hoặc **[JR]**. Phần không có nhãn là dùng chung.");

H2("1.4 Đăng ký thi tại Việt Nam");
B("**Nơi thi:** các trung tâm thi được FEI công nhận, chủ yếu thuộc mạng lưới Institut français du Vietnam (IFV) ở Hà Nội, Huế, Đà Nẵng, TP. Hồ Chí Minh. Danh sách trung tâm cập nhật trên trang của IFV. **[CẦN KIỂM TRA]**");
B("**Lịch thi:** mỗi năm có nhiều đợt (thường 3 đến 4 đợt tout public, Junior có thể có đợt riêng). Hạn đăng ký thường đóng trước ngày thi vài tuần. **[CẦN KIỂM TRA]**");
B("**Lệ phí:** kiểm tra lại trên trang chính thức của trung tâm thi trước mỗi đợt. **[CẦN KIỂM TRA]**");
B("**Giấy tờ đăng ký:** phiếu đăng ký, giấy tờ tùy thân có ảnh (CCCD, hộ chiếu, với học sinh có thể là giấy tờ do trung tâm quy định), ảnh thẻ nếu trung tâm yêu cầu. **[CẦN KIỂM TRA]**");
B("**Kết quả:** có sau vài tuần; bằng gốc gửi từ Pháp về trung tâm, thường mất vài tháng. Trong thời gian chờ, trung tâm cấp giấy chứng nhận kết quả (attestation de réussite).");

H3("Bài nhỏ 1. Đúng hay sai?");
EX("", "Ghi V (vrai, đúng) hoặc F (faux, sai).", [
  "Muốn thi DELF A2 thì phải có bằng DELF A1 trước.",
  "Bằng DELF A1 Junior có giá trị thấp hơn bằng tout public.",
  "Đề Junior và tout public có cùng số bài và cùng thời gian.",
  "Bằng DELF hết hạn sau 2 năm.",
  "Ở trình độ A1, em cần hiểu người nói nói nhanh như trên tivi.",
  "Điền phiếu thông tin cá nhân là một kỹ năng A1.",
]);
ANS0.push(["Bài nhỏ 1", "1 F (mỗi bằng độc lập) • 2 F (giá trị như nhau) • 3 V • 4 F (vĩnh viễn) • 5 F (nói chậm, rõ) • 6 V"]);

// ================= 2. CẤU TRÚC ĐỀ =================
BR();
H1("2. Cấu trúc đề thi DELF A1");
P("Đề gồm **4 phần thi, mỗi phần 25 điểm, tổng 100 điểm**. Ba phần đầu thi chung trong phòng (thi viết tập thể), phần Nói thi riêng với giám khảo, có thể khác ngày.");
T(["Phần thi", "Nội dung", "Thời gian", "Điểm"], [
  ["Compréhension de l'oral (CO, Nghe hiểu)", "Trả lời câu hỏi về 4 bài nghe ngắn trong đời sống hằng ngày. Mỗi bài nghe 2 lần", "Khoảng 20 phút", "25"],
  ["Compréhension des écrits (CE, Đọc hiểu)", "Trả lời câu hỏi về 4 văn bản ngắn liên quan tình huống hằng ngày", "30 phút", "25"],
  ["Production écrite (PE, Viết)", "Bài 1: điền phiếu, biểu mẫu. Bài 2: viết câu đơn giản (bưu thiếp, tin nhắn, chú thích) về chủ đề quen thuộc", "30 phút", "25"],
  ["Production orale (PO, Nói)", "3 phần: trả lời phỏng vấn, trao đổi thông tin, đóng vai", "5 đến 7 phút, chuẩn bị 10 phút", "25"],
], W4);
P("Tổng thời gian thi viết tập thể: **1 giờ 20 phút**.");
NOTE("Nguồn:", "Số bài, số câu và điểm từng câu dưới đây lấy theo đề mẫu chính thức DELF A1 tout public, bản dành cho người chấm (Sujet§Udémo§UA1TP, France Éducation International). Các đề thật có thể khác đôi chút về số câu trong từng bài nhưng tổng điểm mỗi bài và mỗi phần không đổi. **[CẦN KIỂM TRA]** khi FEI ra đề mẫu mới.");

H2("2.1 Nghe hiểu (25 điểm)");
T(["Bài", "Tài liệu nghe", "Câu hỏi", "Điểm"], [
  ["Bài 1", "Tin nhắn, thông báo ngắn (ví dụ: thông báo ở sân bay về chuyến bay)", "4 câu: chọn đáp án A/B/C và trả lời ngắn (giờ, số cửa, số hiệu)", "4 (1 điểm mỗi câu)"],
  ["Bài 2", "Tin nhắn thoại của bạn bè (ví dụ: rủ ăn tối, nhờ mua đồ)", "4 câu: chọn đáp án, chọn hình, trả lời ngắn", "5 (1 hoặc 2 điểm mỗi câu)"],
  ["Bài 3", "Tin nhắn thoại hành chính, lịch hẹn (ví dụ: đổi lịch hẹn)", "4 câu: chọn đáp án, trả lời ngắn (ngày, giờ, địa điểm)", "6 (1 hoặc 2 điểm mỗi câu)"],
  ["Bài 4", "5 đoạn hội thoại rất ngắn", "Ghép 5 tình huống với 6 hình (1 hình thừa)", "10 (2 điểm mỗi hình đúng)"],
], W4);
B("Mỗi bài nghe **2 lần**. Trước lần nghe đầu có thời gian đọc câu hỏi; giữa hai lần nghe và sau lần nghe thứ hai có thời gian để trả lời.");
B("Chính tả và ngữ pháp **không bị trừ điểm** ở Nghe và Đọc, trừ khi sai đến mức không hiểu được câu trả lời. Người chấm chấp nhận mọi cách diễn đạt khác nếu đúng ý.");

H2("2.2 Đọc hiểu (25 điểm)");
T(["Bài", "Văn bản", "Câu hỏi", "Điểm"], [
  ["Bài 1", "Email, tin nhắn của bạn bè hoặc người quen", "5 câu: chọn đáp án, trả lời ngắn", "6"],
  ["Bài 2", "Văn bản chỉ dẫn (ví dụ: email chỉ đường kèm bản đồ)", "5 câu, có thể có câu vẽ đường đi trên bản đồ", "6"],
  ["Bài 3", "Thông báo, áp phích, chương trình (ví dụ: chương trình tham quan)", "5 câu: chọn đáp án, chọn hình, trả lời ngắn", "6"],
  ["Bài 4", "Thông báo, quảng cáo, mẩu tin (ví dụ: tin tuyển người, khóa học)", "5 câu: trả lời ngắn (tên, thời gian, địa điểm)", "7"],
], W4);
P("Mỗi câu được 1 hoặc 2 điểm. Câu 2 điểm thường là câu chọn hình hoặc câu cần hiểu chi tiết quan trọng nhất.");

H2("2.3 Viết (25 điểm)");
T(["Bài", "Nhiệm vụ", "Độ dài", "Điểm"], [
  ["Bài 1", "Điền phiếu, biểu mẫu (khoảng 10 ô: tên, ngày sinh, quốc tịch, email, địa chỉ, mã bưu chính, nước, điện thoại, nghề nghiệp, ngày...)", "Từng ô", "10 (1 điểm mỗi ô)"],
  ["Bài 2", "Viết tin nhắn, email, bưu thiếp ngắn: mời, cảm ơn, kể kỳ nghỉ, giới thiệu...", "Tối thiểu 40 từ", "15 (chấm theo lưới)"],
], W4);
B("Bài 1: người chấm cho 1 điểm mỗi ô nếu câu trả lời hợp lý. Ví dụ ô Nationalité: ghi đúng quốc tịch, dù sai giống đực/cái vẫn được điểm; nhưng nếu ghi tên nước (Vietnam) thay vì quốc tịch (vietnamienne) thì **0 điểm**.");
B("Bài 2: viết từ 29 đến 35 từ thì chỉ được 0,5 trên 1 điểm ở tiêu chí độ dài; dưới 29 từ thì 0 điểm tiêu chí đó.");

H2("2.4 Nói (25 điểm)");
T(["Phần", "Nhiệm vụ", "Thời gian", "Chuẩn bị"], [
  ["1. Entretien dirigé", "Giám khảo hỏi về bản thân: tên, tuổi, quốc tịch, nơi ở, gia đình, nghề nghiệp hoặc trường lớp, sở thích", "Khoảng 1 phút", "Không chuẩn bị"],
  ["2. Échange d'informations", "Rút một số thẻ từ khóa (ví dụ: Famille ?, Sport ?, Week-end ?), đặt câu hỏi cho giám khảo với mỗi từ", "Khoảng 2 phút", "Có (trong 10 phút chung)"],
  ["3. Dialogue simulé", "Đóng vai mua hàng, đặt món, hỏi giá với giám khảo, dùng các tờ tiền và hình ảnh đồ vật được phát", "Khoảng 2 phút", "Có (trong 10 phút chung)"],
], W4);
P("Thí sinh có **10 phút chuẩn bị** cho phần 2 và 3 trước khi vào phòng. Phần 1 không được chuẩn bị.");

H3("Bài nhỏ 2. Điền vào bảng tóm tắt");
EX("", "Điền số thích hợp.", [
  "Đề DELF A1 có ___ phần thi, tổng ___ điểm.",
  "Mỗi bài nghe được nghe ___ lần.",
  "Bài Đọc hiểu kéo dài ___ phút.",
  "Bài Viết số 2 cần tối thiểu ___ từ.",
  "Bài 1 phần Viết được ___ điểm, mỗi ô ___ điểm.",
  "Thời gian chuẩn bị bài Nói là ___ phút.",
  "Ở bài Nghe số 4, có ___ tình huống và ___ hình.",
  "Phần thi Nói kéo dài khoảng ___ đến ___ phút.",
]);
ANS0.push(["Bài nhỏ 2", "1. 4; 100 • 2. 2 • 3. 30 • 4. 40 • 5. 10; 1 • 6. 10 • 7. 5; 6 • 8. 5; 7"]);

// ================= 3. CÁCH CHẤM =================
BR();
H1("3. Cách chấm điểm và điều kiện đậu");
H2("3.1 Điều kiện đậu");
B("Tổng điểm **từ 50/100 trở lên**.");
B("**Không phần nào dưới 5/25** (điểm liệt). Một phần dưới 5 thì trượt dù tổng điểm cao.");
B("Điểm từng câu có thể lẻ 0,5. Kết quả tính trên tổng điểm, không có xếp loại trên bằng; giấy kết quả ghi rõ điểm từng phần.");
H2("3.2 Năm ví dụ tính điểm");
T(["Thí sinh", "Nghe / Đọc / Viết / Nói", "Tổng", "Kết quả và lý do"], [
  ["Lan", "15 / 14 / 12 / 13", "54", "**Đậu.** Tổng từ 50, không phần nào dưới 5"],
  ["Minh", "22 / 20 / 4,5 / 18", "64,5", "**Trượt.** Viết 4,5 dưới điểm liệt 5"],
  ["Hoa", "10 / 12 / 13 / 14", "49", "**Trượt.** Tổng thiếu 1 điểm. Chỉ cần thêm 1 câu đúng ở Nghe là đậu"],
  ["Tuấn", "5 / 13 / 16 / 17", "51", "**Đậu**, nhưng sát nút: Nghe vừa đúng 5, là kỹ năng cần luyện nhất"],
  ["Mai", "18,5 / 21 / 19,5 / 22", "81", "**Đậu** rất chắc. Có thể cân nhắc thi thẳng A2 lần sau"],
], [1400, 2600, 1100, 3926]);
NOTE("Bài học:", "Đừng bỏ trống phần nào. Một kỹ năng yếu không được kéo dưới 5, và mỗi điểm đều có thể quyết định đậu hay trượt (trường hợp Hoa).");

H3("Bài nhỏ 3. Đậu hay trượt?");
EX("", "Tính tổng điểm và cho biết kết quả.", [
  "Nghe 12, Đọc 11, Viết 14, Nói 15",
  "Nghe 20, Đọc 21, Viết 20, Nói 4",
  "Nghe 9,5, Đọc 13, Viết 12,5, Nói 14,5",
  "Nghe 6, Đọc 7, Viết 18, Nói 19",
]);
ANS0.push(["Bài nhỏ 3", "1. 52, đậu • 2. 65, trượt (Nói 4 dưới 5) • 3. 49,5, trượt (thiếu 0,5) • 4. 50, đậu"]);

H2("3.3 Lưới chấm bài Viết số 2 (15 điểm)");
P("Bài Viết số 2 chấm theo lưới tiêu chí. Bảng sau diễn giải các tiêu chí của lưới A1 hiện hành. **[CẦN KIỂM TRA]** điểm tối đa từng tiêu chí với lưới chấm chính thức mới nhất của FEI.");
T(["Tiêu chí", "Điểm", "Người chấm kiểm tra gì", "Ví dụ mất điểm"], [
  ["Respect de la consigne (Tôn trọng yêu cầu đề)", "0 đến 1", "Đúng loại văn bản, đúng chủ đề, đủ độ dài tối thiểu", "Đề yêu cầu mời bạn đi ăn sinh nhật, em lại kể kỳ nghỉ; chỉ viết 25 từ"],
  ["Correction sociolinguistique (Phù hợp văn hóa giao tiếp)", "0 đến 1", "Có lời chào và lời kết phù hợp, dùng tu/vous đúng người nhận", "Viết cho bạn thân mà mở đầu Madame, Monsieur; không chào, không ký tên"],
  ["Capacité à informer et/ou à décrire (Khả năng cung cấp thông tin, mô tả)", "0 đến 4", "Trả lời đủ các ý đề hỏi (ngày, giờ, nơi, hoạt động...) bằng câu đơn giản", "Đề hỏi 3 ý, chỉ trả lời 1 ý"],
  ["Lexique, orthographe lexicale (Từ vựng, chính tả từ)", "0 đến 3", "Từ vựng đủ cho chủ đề, viết đúng chính tả từ thông dụng", "Viết « restorant », dùng một từ lặp lại liên tục"],
  ["Morphosyntaxe, orthographe grammaticale (Ngữ pháp)", "0 đến 4", "Chia động từ hiện tại đúng, giống và số đúng, câu đơn giản đúng cấu trúc", "« Je suis 20 ans », « nous mange »"],
  ["Cohérence et cohésion (Mạch lạc, liên kết)", "0 đến 2", "Câu nối với nhau bằng et, mais, après, parce que; ý sắp xếp hợp lý", "Liệt kê các câu rời không nối, ý nhảy lung tung"],
], W4);

H2("3.4 Lưới chấm bài Nói (25 điểm)");
P("Bài Nói chấm theo hai nhóm tiêu chí: tiêu chí riêng cho từng phần thi và tiêu chí ngôn ngữ chung cho cả bài. **[CẦN KIỂM TRA]** điểm tối đa từng tiêu chí với lưới chính thức.");
T(["Nhóm", "Tiêu chí", "Diễn giải"], [
  ["Phần 1. Entretien dirigé", "Peut se présenter et parler de soi", "Giới thiệu được bản thân, trả lời câu hỏi cá nhân đơn giản (tên, tuổi, quốc tịch, sở thích...)"],
  ["Phần 2. Échange d'informations", "Peut poser des questions personnelles simples", "Đặt được câu hỏi đúng ý thẻ từ khóa, hiểu câu trả lời của giám khảo"],
  ["Phần 3. Dialogue simulé", "Peut demander ou donner quelque chose, se débrouiller avec les nombres, les quantités, l'argent", "Hoàn thành giao dịch: hỏi giá, nói số lượng, trả tiền đúng"],
  ["Phần 3. Dialogue simulé", "Peut utiliser les formes de politesse élémentaires", "Dùng Bonjour, s'il vous plaît, merci, au revoir, je voudrais"],
  ["Toàn bài", "Lexique (étendue et maîtrise)", "Có đủ từ cho các chủ đề quen thuộc, dùng từ đúng"],
  ["Toàn bài", "Morphosyntaxe", "Dùng đúng một số cấu trúc đơn giản đã học (chia động từ, câu hỏi, giống, số)"],
  ["Toàn bài", "Maîtrise du système phonologique", "Phát âm đủ rõ để người nghe hiểu, dù còn giọng nước ngoài"],
], W3);

// ================= 4. MỔ XẺ ĐỀ MẪU =================
BR();
H1("4. Mổ xẻ đề mẫu chính thức");
P("Giáo viên tải đề mẫu DELF A1 tout public và bản chấm chính thức tại trang delfdalf.fr (mục Exemples de sujets DELF A1 tous publics) hoặc trang FEI, in cho học viên. Phần dưới đây đi qua từng bài theo thứ tự của đề, tóm tắt nhiệm vụ, cách làm và bẫy thường gặp. Phần tóm tắt không chép lại nội dung đề.");
H2("4.1 Nghe hiểu");
T(["Bài", "Nhiệm vụ trong đề mẫu", "Cách làm", "Bẫy"], [
  ["Bài 1 (4 đ)", "Thông báo ở sân bay: số hiệu chuyến bay, điểm đến, giờ khởi hành, số cửa", "Trước khi nghe: gạch chân từ hỏi (quel vol, quelle heure, quelle porte). Đoán loại đáp án: con số, tên thành phố", "Thông báo đọc nhiều con số; số cửa và giờ dễ lẫn. Ghi số ngay khi nghe, không đợi nghe hết"],
  ["Bài 2 (5 đ)", "Tin nhắn thoại của bạn: rủ ăn tối, hẹn ngày, nhờ mua bánh mì", "Xác định ai gọi, gọi để làm gì, khi nào, cần mang theo gì", "Tin nhắn nhắc nhiều ngày (vendredi, samedi); chỉ một ngày là ngày hẹn"],
  ["Bài 3 (6 đ)", "Tin nhắn của văn phòng: đổi ngày khám nha sĩ, giờ mới, địa điểm", "Chú ý từ chỉ sự thay đổi: changer, annuler, à la place, finalement", "Có giờ cũ và giờ mới; đề hỏi giờ mới"],
  ["Bài 4 (10 đ)", "5 đoạn hội thoại ngắn, ghép với 6 hình; 1 hình không dùng", "Trước khi nghe: nhìn 6 hình, nói nhanh trong đầu từ tiếng Pháp cho mỗi hình (pharmacie, gare, boulangerie...)", "Hai hình gần giống nhau. Nghe từ khóa, không dựa vào một từ đơn lẻ"],
], W4);
H2("4.2 Đọc hiểu");
T(["Bài", "Nhiệm vụ trong đề mẫu", "Cách làm", "Bẫy"], [
  ["Bài 1 (6 đ)", "Email của người quen kể về một nơi (thư viện, cà phê, giờ mở cửa)", "Đọc câu hỏi trước, rồi tìm thông tin trong văn bản theo thứ tự câu hỏi", "Đáp án sai thường dùng đúng từ trong văn bản nhưng sai ý"],
  ["Bài 2 (6 đ)", "Email chỉ đường kèm bản đồ; một câu yêu cầu vẽ đường đi", "Vẽ từng bước theo các từ: tout droit, à droite, à gauche, traverser, jusqu'à", "Chỉ đánh dấu điểm đến mà không vẽ đường thì 0 điểm câu đó"],
  ["Bài 3 (6 đ)", "Chương trình tham quan, hoạt động (bảo tàng, công viên, ngày tháng)", "Tìm tên riêng, ngày, địa điểm; với câu chọn hình, đọc kỹ hoạt động", "Nhiều hoạt động ở nhiều ngày; khớp đúng hoạt động với ngày"],
  ["Bài 4 (7 đ)", "Mẩu tin, thông báo (việc làm, khóa học): tên nơi, thời gian, địa điểm liên hệ", "Câu trả lời ngắn: chỉ cần viết thông tin, không cần câu đầy đủ", "Chép cả đoạn dài có cả thông tin sai sẽ không được điểm"],
], W4);
H2("4.3 Viết");
B("**Bài 1:** phiếu đăng ký có 10 ô (Prénom, Date de naissance, Nationalité, Courriel, Adresse, Code postal, Pays, Téléphone, Profession, Date). Bẫy lớn nhất: ghi tên nước vào ô Nationalité; bỏ trống ô Date (ngày điền phiếu) vì không hiểu.");
B("**Bài 2:** viết tin nhắn tối thiểu 40 từ trả lời đủ các ý đề nêu. Cách làm: gạch chân từng ý đề yêu cầu, đánh số, mỗi ý viết 1 đến 2 câu, đếm từ trước khi nộp.");
H2("4.4 Nói");
B("**Phần 1:** giám khảo hỏi khoảng 6 đến 10 câu. Trả lời bằng câu đầy đủ, thêm một chi tiết (Je m'appelle Lan. J'ai 25 ans et j'habite à Hanoï.).");
B("**Phần 2:** mỗi thẻ có một từ và dấu hỏi. Biến từ đó thành câu hỏi: _Sport ?_ thành _Est-ce que vous faites du sport ?_ Bẫy: chỉ đọc từ trên thẻ với giọng hỏi.");
B("**Phần 3:** tình huống mua sắm có giá trên hình. Bẫy: quên chào, quên hỏi giá, trả tiền sai vì không nghe được số.");
H3("Bài nhỏ 4. Gạch chân từ hỏi");
EX("", "Gạch chân từ hỏi và đoán loại thông tin cần ghi (số, giờ, ngày, nơi, người, vật).", [
  "À quelle heure part le train ?",
  "Quel jour est le rendez-vous ?",
  "Où est-ce que Paul habite ?",
  "Qu'est-ce que Marie doit acheter ?",
  "Avec qui Léa va au cinéma ?",
  "Combien coûte le billet ?",
  "Quel est le numéro de la porte ?",
  "Comment Julien va au travail ?",
]);
ANS0.push(["Bài nhỏ 4", "1. à quelle heure: giờ • 2. quel jour: ngày • 3. où: nơi • 4. qu'est-ce que: vật • 5. avec qui: người • 6. combien: số (giá) • 7. quel numéro: số • 8. comment: cách thức (phương tiện)"]);

// ================= 5. CHIẾN LƯỢC =================
BR();
H1("5. Chiến lược làm bài");
H2("5.1 Chiến lược chung");
B("Học theo mục tiêu 50 điểm an toàn là **60/100**, với mỗi phần ít nhất **12/25**.");
B("Không bỏ trống câu nào: câu chọn đáp án đoán vẫn có 33% cơ hội đúng; câu trả lời ngắn ghi một từ hợp lý vẫn có thể được điểm.");
B("Ôn đều cả 4 kỹ năng mỗi tuần, ưu tiên kỹ năng yếu nhất để tránh điểm liệt.");
B("Làm quen với lời dẫn đề bằng tiếng Pháp (mục 7.6) từ tuần đầu: trong phòng thi không có bản dịch.");
H2("5.2 Nghe hiểu: 10 mẹo");
EX("", null, [
  "Dùng thời gian đọc câu hỏi: gạch chân từ hỏi, khoanh từ khóa trong đáp án A/B/C.",
  "Đoán trước loại thông tin: giờ, ngày, giá, số điện thoại, tên nơi.",
  "Lần nghe thứ nhất: ghi nhanh từ khóa, số, kể cả khi chưa chắc.",
  "Lần nghe thứ hai: kiểm tra và hoàn thiện, đặc biệt các con số.",
  "Viết số bằng chữ số (16 h 30), không cần viết bằng chữ.",
  "Cẩn thận các cặp số dễ lẫn: deux/douze, trois/treize, quatre/quatorze, six/seize, soixante/soixante-dix.",
  "Chú ý từ đổi ý: mais, finalement, non plutôt, à la place, changer, annuler. Thông tin sau các từ này thường là đáp án.",
  "Với bài ghép hình: gọi tên mỗi hình bằng tiếng Pháp trước khi nghe; đánh dấu hình đã dùng.",
  "Đừng dừng lại ở một câu không nghe được: chuyển sang câu tiếp, quay lại ở lần nghe thứ hai.",
  "Chính tả không bị trừ: ghi « dantiste » vẫn được điểm nếu người chấm hiểu là dentiste.",
]);
H2("5.3 Đọc hiểu: 10 mẹo");
EX("", null, [
  "Nhìn hình thức trước: email, áp phích, thông báo. Ai viết, cho ai, để làm gì?",
  "Đọc câu hỏi trước văn bản. Câu hỏi thường theo thứ tự văn bản.",
  "Tìm thông tin bằng mắt (scan): tên riêng, số, ngày tháng, chữ in đậm.",
  "Không cần hiểu mọi từ. Đoán từ lạ nhờ từ giống tiếng Anh (musée, restaurant, parc).",
  "Câu trả lời ngắn chỉ cần thông tin chính: « Le samedi. », « 45 € ».",
  "Cẩn thận đáp án bẫy dùng lại đúng từ trong văn bản nhưng sai ý.",
  "Với câu vẽ đường: vẽ từng bước, đánh dấu điểm xuất phát và điểm đến.",
  "Chú ý các từ phủ định ne... pas, ne... plus, sauf (trừ), fermé (đóng cửa).",
  "Phân bổ khoảng 7 phút mỗi bài, còn 2 phút kiểm tra.",
  "Không bỏ trống: luôn ghi một đáp án.",
]);
H2("5.4 Viết: 10 mẹo");
EX("", null, [
  "Bài 1: đọc tên từng ô trên phiếu, chắc chắn hiểu hết (xem bảng từ vựng phiếu ở Chủ đề 1).",
  "Ô Nationalité ghi quốc tịch (vietnamien / vietnamienne), không ghi Vietnam.",
  "Ngày tháng ghi theo kiểu Pháp: ngày/tháng/năm (08/12/2026).",
  "Có thể dùng thông tin tưởng tượng nếu không muốn ghi thông tin thật; người chấm chỉ xét tính hợp lý.",
  "Bài 2: gạch chân và đánh số từng ý đề yêu cầu; mỗi ý ít nhất một câu.",
  "Luôn có lời chào (Salut Paul, / Bonjour Madame,) và lời kết, ký tên (À bientôt ! Lan).",
  "Dùng tu với bạn bè, vous với người lạ hoặc người lớn tuổi; giữ nguyên một cách xưng hô trong bài.",
  "Viết câu ngắn, đúng. Một câu đơn giản đúng tốt hơn một câu dài sai.",
  "Dùng từ nối: et, mais, parce que, après, alors.",
  "Đếm từ: 40 đến 60 từ là vừa. Dành 3 phút cuối kiểm tra chia động từ và giống (une amie, il est content / elle est contente).",
]);
H2("5.5 Nói: 10 mẹo");
EX("", null, [
  "Chuẩn bị sẵn bài giới thiệu 8 đến 10 câu về bản thân từ trước ngày thi (Chủ đề 1).",
  "Phần 1: trả lời câu đầy đủ, thêm một chi tiết. Không trả lời một từ.",
  "Không hiểu thì hỏi lại bằng tiếng Pháp: « Pardon, vous pouvez répéter, s'il vous plaît ? »",
  "Phần 2: trong 10 phút chuẩn bị, viết nhanh một câu hỏi cho mỗi thẻ có thể gặp.",
  "Biến từ trên thẻ thành câu hỏi đầy đủ bằng est-ce que hoặc ngữ điệu, có động từ.",
  "Phần 3: luôn chào khi bắt đầu, cảm ơn và chào khi kết thúc.",
  "Phần 3: hỏi giá (C'est combien ?), nói số lượng (Je voudrais deux...), trả tiền bằng các tờ tiền được phát.",
  "Nói chậm và rõ; phát âm rõ phụ âm cuối cần đọc và nối âm cơ bản.",
  "Nếu quên từ, mô tả bằng từ khác hoặc chỉ vào hình; đừng im lặng lâu.",
  "Mỉm cười, nhìn giám khảo. Giám khảo muốn giúp em thể hiện được trình độ.",
]);

// ================= 6. NGÀY THI =================
BR();
H1("6. Ngày thi");
H2("6.1 Mang theo");
B("Giấy tờ tùy thân có ảnh, đúng giấy tờ đã dùng khi đăng ký.");
B("Giấy triệu tập (convocation) nếu trung tâm gửi.");
B("Bút bi xanh hoặc đen (2 cây). Không dùng bút chì cho bài làm, không dùng bút xóa nếu trung tâm không cho phép. **[CẦN KIỂM TRA]** quy định của trung tâm.");
B("Đồng hồ không kết nối mạng (điện thoại phải tắt và để ở nơi quy định).");
H2("6.2 Quy trình thi viết tập thể");
EX("", null, [
  "Có mặt sớm 30 phút, tìm phòng theo danh sách.",
  "Xuất trình giấy tờ, ngồi đúng chỗ, tắt điện thoại.",
  "Nhận đề, ghi mã số thí sinh vào các ô quy định trên mỗi trang. Không ghi tên vào bài làm nếu đề không yêu cầu.",
  "Thi Nghe trước (khoảng 20 phút, theo băng), rồi Đọc và Viết (thời gian theo hướng dẫn của giám thị).",
  "Nộp bài khi giám thị yêu cầu, không mang đề ra ngoài.",
]);
H2("6.3 Quy trình thi Nói");
EX("", null, [
  "Chờ gọi tên. Vào phòng chuẩn bị, nhận các thẻ từ khóa (phần 2) và tình huống đóng vai (phần 3).",
  "Chuẩn bị 10 phút: viết ghi chú lên giấy nháp được phát (không viết lên thẻ).",
  "Vào phòng thi, chào giám khảo: « Bonjour Madame / Monsieur. »",
  "Phần 1: giám khảo hỏi về bản thân. Trả lời không nhìn giấy nháp.",
  "Phần 2: đặt câu hỏi với từng thẻ.",
  "Phần 3: đóng vai với giám khảo theo tình huống đã chuẩn bị.",
  "Kết thúc: « Merci, au revoir ! » Trả lại thẻ và giấy nháp.",
]);
H2("6.4 25 câu tiếng Pháp cứu nguy");
T(["Tiếng Pháp", "Nghĩa", "Dùng khi"], [
  ["Bonjour Madame / Monsieur.", "Chào bà / ông.", "Vào phòng"],
  ["Pardon, je n'ai pas compris.", "Xin lỗi, tôi chưa hiểu.", "Không hiểu câu hỏi"],
  ["Vous pouvez répéter, s'il vous plaît ?", "Ông/bà nhắc lại được không ạ?", "Muốn nghe lại"],
  ["Vous pouvez parler plus lentement, s'il vous plaît ?", "Ông/bà nói chậm hơn được không ạ?", "Giám khảo nói nhanh"],
  ["Qu'est-ce que ça veut dire ... ?", "... nghĩa là gì?", "Gặp từ lạ"],
  ["Comment on dit ... en français ?", "... tiếng Pháp nói thế nào?", "Quên từ"],
  ["Je ne sais pas comment dire.", "Tôi không biết nói thế nào.", "Tìm từ"],
  ["Un moment, s'il vous plaît.", "Xin chờ một chút.", "Cần nghĩ"],
  ["Je cherche le mot...", "Tôi đang tìm từ...", "Cần nghĩ"],
  ["C'est-à-dire...", "Nghĩa là...", "Giải thích lại"],
  ["Oui, c'est ça.", "Vâng, đúng vậy.", "Xác nhận"],
  ["Je suis désolé(e).", "Tôi xin lỗi.", "Nhầm lẫn"],
  ["Je peux commencer ?", "Tôi bắt đầu được chưa?", "Bắt đầu phần thi"],
  ["C'est à moi ?", "Đến lượt tôi à?", "Không chắc đến lượt"],
  ["J'ai fini.", "Tôi xong rồi.", "Kết thúc phần"],
  ["Je voudrais..., s'il vous plaît.", "Tôi muốn..., làm ơn.", "Phần 3, mua hàng"],
  ["C'est combien ?", "Bao nhiêu tiền?", "Phần 3, hỏi giá"],
  ["Vous avez... ?", "Ông/bà có... không?", "Phần 3, hỏi hàng"],
  ["Ça fait combien en tout ?", "Tất cả bao nhiêu?", "Phần 3, tính tiền"],
  ["Voilà.", "Đây ạ.", "Đưa tiền"],
  ["Merci beaucoup.", "Cảm ơn nhiều.", "Cảm ơn"],
  ["Excusez-moi, où est la salle ... ?", "Xin lỗi, phòng ... ở đâu?", "Tìm phòng thi"],
  ["Je n'ai pas de stylo.", "Tôi không có bút.", "Quên bút"],
  ["Je peux avoir une feuille, s'il vous plaît ?", "Cho tôi xin một tờ giấy.", "Cần giấy nháp"],
  ["Merci, au revoir !", "Cảm ơn, chào tạm biệt!", "Ra về"],
], W3);

// ================= 7. TIẾNG PHÁP SINH TỒN =================
BR();
H1("7. Tiếng Pháp sinh tồn trước khi học");
H2("7.1 Bảng chữ cái");
T(["Chữ", "Đọc gần giống", "Chữ", "Đọc gần giống"], [
  ["A", "a", "N", "en-nờ"], ["B", "bê", "O", "ô"], ["C", "xê", "P", "pê"], ["D", "đê", "Q", "ky (môi tròn)"],
  ["E", "ơ", "R", "e-rờ (âm họng)"], ["F", "ép-phờ", "S", "ét-xờ"], ["G", "giê", "T", "tê"], ["H", "át-sờ", "U", "uy (môi tròn)"],
  ["I", "i", "V", "vê"], ["J", "gi", "W", "đúp-lơ-vê"], ["K", "ka", "X", "íc-xờ"], ["L", "en-lờ", "Y", "i-grếch"], ["M", "em-mờ", "Z", "dét"],
], W4);
P("Ký hiệu khi đánh vần: **accent aigu** (é), **accent grave** (è, à), **accent circonflexe** (ê, â), **cédille** (ç), **tréma** (ë), **tiret** (-), **arobase** (@), **point** (.), **majuscule** (chữ hoa), **deux L** (hai chữ l).");
H2("7.2 Số từ 0 đến 100");
T(["Số", "Chữ", "Số", "Chữ"], [
  ["0", "zéro", "16", "seize"], ["1", "un", "17", "dix-sept"], ["2", "deux", "18", "dix-huit"], ["3", "trois", "19", "dix-neuf"],
  ["4", "quatre", "20", "vingt"], ["5", "cinq", "21", "vingt et un"], ["6", "six", "22", "vingt-deux"], ["7", "sept", "30", "trente"],
  ["8", "huit", "40", "quarante"], ["9", "neuf", "50", "cinquante"], ["10", "dix", "60", "soixante"], ["11", "onze", "70", "soixante-dix"],
  ["12", "douze", "71", "soixante et onze"], ["13", "treize", "80", "quatre-vingts"], ["14", "quatorze", "90", "quatre-vingt-dix"], ["15", "quinze", "100", "cent"],
], W4);
NOTE("Mẹo:", "70 = 60 + 10 (soixante-dix), 80 = 4 x 20 (quatre-vingts), 90 = 4 x 20 + 10 (quatre-vingt-dix). Ví dụ 75 = soixante-quinze, 92 = quatre-vingt-douze. Số điện thoại Pháp đọc theo cặp: 06 38 46 27 11 = zéro six, trente-huit, quarante-six, vingt-sept, onze.");
H2("7.3 Ngày, tháng, mùa");
T(["Nhóm", "Từ"], [
  ["Ngày trong tuần", "lundi (thứ hai), mardi (thứ ba), mercredi (thứ tư), jeudi (thứ năm), vendredi (thứ sáu), samedi (thứ bảy), dimanche (chủ nhật)"],
  ["Tháng", "janvier, février, mars, avril, mai, juin, juillet, août, septembre, octobre, novembre, décembre"],
  ["Mùa", "le printemps (xuân), l'été (hè), l'automne (thu), l'hiver (đông)"],
  ["Cách nói ngày", "le 8 décembre 2026 • le 1er (premier) mai • lundi 3 juin • aujourd'hui, demain, hier"],
], W2);
H2("7.4 Giờ");
T(["Cách viết", "Cách đọc", "Nghĩa"], [
  ["8 h 00", "huit heures", "8 giờ"],
  ["8 h 15", "huit heures et quart / huit heures quinze", "8 giờ 15"],
  ["8 h 30", "huit heures et demie / huit heures trente", "8 giờ rưỡi"],
  ["8 h 45", "neuf heures moins le quart / huit heures quarante-cinq", "9 giờ kém 15"],
  ["12 h 00", "midi", "12 giờ trưa"],
  ["0 h 00", "minuit", "12 giờ đêm"],
  ["15 h 40", "quinze heures quarante", "3 giờ 40 chiều (giờ 24 h dùng trong thông báo)"],
], W3);
H2("7.5 Màu sắc");
P("rouge (đỏ) • bleu, bleue (xanh dương) • vert, verte (xanh lá) • jaune (vàng) • noir, noire (đen) • blanc, blanche (trắng) • gris, grise (xám) • rose (hồng) • orange (cam) • marron (nâu) • violet, violette (tím).");

H2("7.6 Lời dẫn đề thường gặp (48 lời dẫn)");
T(["Lời dẫn", "Nghĩa"], [
  ["Cochez (☑) la bonne réponse.", "Đánh dấu vào đáp án đúng."],
  ["Cochez la ou les bonnes réponses.", "Đánh dấu một hoặc nhiều đáp án đúng."],
  ["Répondez aux questions.", "Trả lời các câu hỏi."],
  ["Lisez les questions.", "Đọc các câu hỏi."],
  ["Lisez le document, puis répondez.", "Đọc tài liệu, sau đó trả lời."],
  ["Écoutez le document.", "Nghe tài liệu."],
  ["Vous allez entendre deux fois un document.", "Em sẽ nghe một tài liệu hai lần."],
  ["Vous avez 30 secondes pour lire les questions.", "Em có 30 giây để đọc câu hỏi."],
  ["Vous avez 30 secondes pour compléter vos réponses.", "Em có 30 giây để hoàn thành câu trả lời."],
  ["Écrivez le numéro de la situation sous l'image.", "Viết số tình huống dưới hình."],
  ["Associez chaque situation à une image.", "Ghép mỗi tình huống với một hình."],
  ["Attention : il y a 6 images mais seulement 5 situations.", "Chú ý: có 6 hình nhưng chỉ có 5 tình huống."],
  ["Complétez la fiche.", "Điền vào phiếu."],
  ["Complétez le tableau.", "Điền vào bảng."],
  ["Remplissez le formulaire.", "Điền biểu mẫu."],
  ["Écrivez un message.", "Viết một tin nhắn."],
  ["Écrivez une carte postale.", "Viết một bưu thiếp."],
  ["Répondez à votre ami(e).", "Trả lời bạn của em."],
  ["(40 mots minimum)", "(tối thiểu 40 từ)"],
  ["Vous écrivez à...", "Em viết cho..."],
  ["Vous parlez de...", "Em nói về..."],
  ["Vous racontez...", "Em kể..."],
  ["Vous l'invitez à...", "Em mời bạn ấy..."],
  ["Vous proposez...", "Em đề nghị..."],
  ["Vous décrivez...", "Em mô tả..."],
  ["Vous donnez des informations sur...", "Em cung cấp thông tin về..."],
  ["Vrai ou faux ?", "Đúng hay sai?"],
  ["Justifiez votre réponse.", "Giải thích câu trả lời của em (chép câu chứng minh)."],
  ["Soulignez...", "Gạch chân..."],
  ["Entourez...", "Khoanh tròn..."],
  ["Reliez...", "Nối..."],
  ["Dessinez le chemin sur le plan.", "Vẽ đường đi trên bản đồ."],
  ["Indiquez...", "Cho biết, chỉ ra..."],
  ["Choisissez...", "Chọn..."],
  ["Mettez dans l'ordre.", "Sắp xếp theo thứ tự."],
  ["Trouvez l'intrus.", "Tìm từ không cùng nhóm."],
  ["Regardez les images.", "Nhìn các hình."],
  ["Observez le document.", "Quan sát tài liệu."],
  ["Notez...", "Ghi lại..."],
  ["Précisez...", "Nêu rõ..."],
  ["Posez des questions à l'examinateur.", "Đặt câu hỏi cho giám khảo."],
  ["Vous tirez au sort des cartes.", "Em rút thăm các thẻ."],
  ["Vous jouez la scène.", "Em đóng vai tình huống."],
  ["Vous vous présentez.", "Em giới thiệu bản thân."],
  ["Vous demandez le prix.", "Em hỏi giá."],
  ["Vous achetez...", "Em mua..."],
  ["Saluez et prenez congé.", "Chào hỏi và chào tạm biệt."],
  ["Utilisez les formules de politesse.", "Dùng các câu lịch sự."],
], W2);
H3("Bài nhỏ 5. Hiểu lời dẫn");
EX("", "Em sẽ làm gì? Viết câu trả lời bằng tiếng Việt.", [
  "Écrivez le numéro de la situation sous l'image.",
  "Cochez la bonne réponse.",
  "Dessinez le chemin sur le plan.",
  "Complétez la fiche.",
  "Posez des questions à l'examinateur.",
  "Vous l'invitez à votre anniversaire. (40 mots minimum)",
  "Associez chaque situation à une image.",
  "Saluez et prenez congé.",
]);
ANS0.push(["Bài nhỏ 5", "1. Viết số tình huống dưới hình • 2. Đánh dấu đáp án đúng • 3. Vẽ đường đi trên bản đồ • 4. Điền phiếu • 5. Đặt câu hỏi cho giám khảo • 6. Viết thư mời bạn dự sinh nhật, tối thiểu 40 từ • 7. Ghép tình huống với hình • 8. Chào hỏi và chào tạm biệt"]);

// ================= 8. KIỂM TRA XẾP LỚP =================
BR();
H1("8. Bài kiểm tra xếp lớp (40 câu)");
P("Làm trong 40 phút, không dùng từ điển. Mỗi câu đúng 1 điểm. Câu nào không biết thì bỏ qua, **không đoán**, để kết quả phản ánh đúng trình độ. Phần nghe: giáo viên đọc (hoặc phát audio) mỗi câu 2 lần; bản chép lời ở mục 8.5.");
H2("8.1 Từ vựng (câu 1 đến 10)");
EX("", "Chọn đáp án đúng: A, B hoặc C.", [
  "« Bonjour » nghĩa là: A. Tạm biệt  B. Xin chào  C. Cảm ơn",
  "Le chiffre 15 : A. cinq  B. cinquante  C. quinze",
  "Le père de mon père est mon : A. oncle  B. grand-père  C. frère",
  "On achète du pain à la : A. boulangerie  B. pharmacie  C. poste",
  "Le jour après lundi : A. dimanche  B. mardi  C. jeudi",
  "« Rouge » est : A. une couleur  B. un fruit  C. un pays",
  "On dort dans la : A. cuisine  B. chambre  C. salle de bains",
  "Un médecin travaille à : A. l'hôpital  B. la gare  C. la banque",
  "En hiver, il fait : A. chaud  B. froid  C. beau et chaud",
  "Je mets un ___ quand il pleut : A. imperméable  B. maillot de bain  C. short",
]);
H2("8.2 Ngữ pháp (câu 11 đến 20)");
EX("", "Chọn đáp án đúng.", [
  "Je ___ étudiante. A. ai  B. suis  C. es",
  "Nous ___ à Hanoï. A. habitons  B. habitez  C. habite",
  "Elle ___ 20 ans. A. est  B. a  C. ai",
  "C'est ___ amie. A. mon  B. ma  C. mes",
  "Il ne parle ___ anglais. A. rien  B. pas  C. non",
  "J'habite ___ France. A. au  B. à  C. en",
  "Tu veux ___ café ? A. du  B. de la  C. des",
  "___ est-ce que tu habites ? A. Quand  B. Où  C. Qui",
  "Demain, je ___ aller au cinéma. A. vais  B. vas  C. va",
  "Hier, j'___ mangé une pizza. A. suis  B. ai  C. as",
]);
H2("8.3 Đọc hiểu (câu 21 đến 30)");
P("_Văn bản:_");
P("Salut Thomas ! Samedi, c'est l'anniversaire de ma sœur Julie. Elle a 15 ans. On fait une fête à la maison à 19 heures. Tu peux venir ? Apporte des boissons, s'il te plaît : j'ai déjà le gâteau. Mon adresse : 12, rue des Lilas. Prends le bus 24, arrêt Mairie. Réponds-moi avant jeudi ! Bises, Léa");
EX("", "Trả lời câu hỏi (chọn A/B/C hoặc viết câu trả lời ngắn).", [
  "Qui écrit le message ? A. Thomas  B. Léa  C. Julie",
  "C'est un message pour : A. inviter  B. remercier  C. s'excuser",
  "C'est l'anniversaire de qui ?",
  "Julie a quel âge ?",
  "Quel jour est la fête ?",
  "À quelle heure ?",
  "Où est la fête ? A. Au restaurant  B. À la maison  C. Au parc",
  "Qu'est-ce que Thomas doit apporter ?",
  "Quel bus faut-il prendre ?",
  "Thomas doit répondre avant quel jour ?",
]);
H2("8.4 Nghe hiểu (câu 31 đến 40)");
EX("", "Nghe và chọn đáp án đúng, hoặc viết thông tin.", [
  "Elle s'appelle : A. Anne  B. Anna  C. Annie",
  "Il a : A. 13 ans  B. 30 ans  C. 33 ans",
  "Le numéro de téléphone est : 06 ___ ___ ___ ___",
  "Le rendez-vous est : A. lundi  B. mercredi  C. vendredi",
  "Heure du rendez-vous : ___",
  "Le prix du livre : ___ €",
  "La personne veut aller : A. à la gare  B. à la poste  C. au musée",
  "Il fait quel temps ? A. Il pleut.  B. Il fait beau.  C. Il neige.",
  "Elle aime : A. le tennis  B. la natation  C. le football",
  "Le train part de quelle voie ? Voie ___",
]);
H2("8.5 Bản chép lời phần nghe (dành cho giáo viên)");
EX("", null, [
  "Bonjour, je m'appelle Anna. A, deux N, A.",
  "Mon frère s'appelle Paul. Il a trente ans.",
  "Mon numéro, c'est le zéro six, quarante-cinq, douze, soixante-dix-huit, trente.",
  "On se voit mercredi ? Oui, mercredi, c'est parfait.",
  "Le rendez-vous est à dix heures et demie.",
  "Ce livre coûte quatorze euros.",
  "Excusez-moi, pour aller à la poste, s'il vous plaît ?",
  "Aujourd'hui, il pleut beaucoup, prends ton parapluie !",
  "Moi, j'adore la natation. Je vais à la piscine le samedi.",
  "Le train pour Lyon part de la voie seize.",
]);
H2("8.6 Đáp án và bảng quy đổi");
T(["Phần", "Đáp án"], [
  ["Từ vựng 1 đến 10", "1 B • 2 C • 3 B • 4 A • 5 B • 6 A • 7 B • 8 A • 9 B • 10 A"],
  ["Ngữ pháp 11 đến 20", "11 B • 12 A • 13 B • 14 A (mon amie, vì amie bắt đầu bằng nguyên âm) • 15 B • 16 C • 17 A • 18 B • 19 A • 20 B"],
  ["Đọc 21 đến 30", "21 B • 22 A • 23 Julie (la sœur de Léa) • 24 15 ans • 25 samedi • 26 19 heures • 27 B • 28 des boissons • 29 le bus 24 • 30 avant jeudi"],
  ["Nghe 31 đến 40", "31 B • 32 B • 33 45 12 78 30 • 34 B • 35 10 h 30 • 36 14 € • 37 B • 38 A • 39 B • 40 voie 16"],
], W2);
T(["Tổng điểm", "Trình độ hiện tại", "Nên bắt đầu từ"], [
  ["0 đến 10", "Mới bắt đầu hoàn toàn", "Mục 7 của Phần 0, rồi Chủ đề 1. Học đủ 9 chủ đề theo thứ tự"],
  ["11 đến 20", "Biết một ít từ và câu chào hỏi", "Chủ đề 1. Có thể học nhanh mục từ vựng của Chủ đề 1 và 2"],
  ["21 đến 30", "Nắm phần cơ bản, còn yếu ngữ pháp và nghe", "Chủ đề 3 (ôn nhanh Chủ đề 1, 2 bằng phiếu tổng kết và bài kiểm tra cuối chủ đề). Làm Kiểm tra giữa chặng 1 để xác nhận"],
  ["31 đến 36", "Gần A1", "Chủ đề 5 hoặc 6. Làm Kiểm tra giữa chặng 1 và 2 trước để tìm lỗ hổng"],
  ["37 đến 40", "Có thể đã đạt A1", "Làm ngay một đề thi thử ở Khối C. Từ 60/100 trở lên: luyện Khối B và Khối C, hoặc cân nhắc ôn A2"],
], W3);
NOTE("Lưu ý:", "Nếu điểm phần Nghe thấp hơn hẳn các phần khác (dưới 5/10), dù tổng điểm thế nào cũng nên học kỹ mục ngữ âm và nghe của từng chủ đề.");

// ================= 9. LỘ TRÌNH =================
BR();
H1("9. Lộ trình học");
H2("9.1 Toàn khóa");
T(["Chặng", "Phần", "Kỹ năng DELF trọng tâm", "Số buổi"], [
  ["Khởi động", "Phần 0. Découvrir le DELF A1", "Toàn bộ format đề", "2"],
  ["Khối A, chặng 1", "Chủ đề 1. Se présenter", "Nói 1, Viết 1", "6"],
  ["", "Chủ đề 2. Famille et description", "Đọc (tin nhắn)", "6"],
  ["", "Chủ đề 3. Vie quotidienne", "Nghe (tin nhắn thoại)", "6"],
  ["", "Kiểm tra giữa chặng 1", "4 kỹ năng", "1"],
  ["Khối A, chặng 2", "Chủ đề 4. Nourriture et courses", "Nói 3", "7"],
  ["", "Chủ đề 5. La ville et les lieux", "Nghe (thông báo), Đọc (chỉ dẫn)", "7"],
  ["", "Chủ đề 6. Le logement", "Đọc (rao vặt)", "6"],
  ["", "Kiểm tra giữa chặng 2", "4 kỹ năng", "1"],
  ["Khối A, chặng 3", "Chủ đề 7. Loisirs, goûts et météo", "Viết 2, Nói 2", "7"],
  ["", "Chủ đề 8. Vêtements et santé", "Nghe 4 (ghép hình)", "7"],
  ["", "Chủ đề 9. Le temps et les projets", "Viết 2, Đọc (bài báo)", "7"],
  ["", "Kiểm tra giữa chặng 3", "Đề thi thử đầy đủ", "2"],
  ["Khối B", "Luyện chuyên sâu: Nghe, Đọc, Viết, Nói", "Từng kỹ năng", "12"],
  ["Khối C", "4 đề thi thử (2 [TP], 2 [JR])", "Thi thử và chữa", "8"],
  ["", "**Tổng**", "", "**85 buổi** (khoảng 128 giờ)"],
], W4);
P("Lịch gợi ý: 3 buổi một tuần thì xong khóa trong khoảng 7 tháng; 2 buổi một tuần thì khoảng 10 tháng. Nên đăng ký thi sau Kiểm tra giữa chặng 3 nếu đạt từ 55/100.");
H2("9.2 Kế hoạch tự học mỗi ngày (30 đến 45 phút)");
T(["Thời gian", "Việc làm", "Gợi ý"], [
  ["5 phút", "Ôn từ vựng", "Thẻ từ (giấy hoặc ứng dụng), ôn từ của buổi trước và từ cũ đến hạn ôn"],
  ["10 phút", "Nghe", "Nghe lại audio của chủ đề; nghe một đoạn ngắn tiếng Pháp chậm, chép lại 2 câu"],
  ["10 phút", "Bài tập", "Làm 1 đến 2 bài tập trong chủ đề đang học, tự chữa bằng đáp án"],
  ["5 phút", "Nói", "Đọc to hội thoại mẫu; tự ghi âm bài giới thiệu bản thân, nghe lại"],
  ["5 đến 15 phút (không bắt buộc)", "Viết hoặc đọc thêm", "Viết 3 câu về ngày của em; đọc một tin nhắn, áp phích tiếng Pháp"],
], W3);
T(["Ngày trong tuần", "Trọng tâm thêm"], [
  ["Thứ hai, thứ tư, thứ sáu", "Học buổi trên lớp hoặc học bài mới của chủ đề"],
  ["Thứ ba, thứ năm", "Ôn: làm lại bài tập sai, ôn từ vựng"],
  ["Thứ bảy", "Luyện đề: một bài DELF trong chủ đề (Nghe hoặc Đọc), tự chấm"],
  ["Chủ nhật", "Nghỉ hoặc học nhẹ: xem một video ngắn tiếng Pháp, điền phiếu tự đánh giá tuần"],
], W2);

H2("9.3 Phiếu cam kết của học viên");
T(["Mục", "Em ghi vào đây"], [
  ["Tên của em", ""],
  ["Em thi [TP] hay [JR]?", ""],
  ["Điểm bài xếp lớp", "___ / 40, bắt đầu từ: ___"],
  ["Đợt thi dự kiến", ""],
  ["Số buổi học mỗi tuần", ""],
  ["Kỹ năng em lo nhất", ""],
  ["Vì sao em thi DELF A1?", ""],
], W2);

// ================= ĐÁP ÁN BÀI NHỎ =================
H1("Đáp án các bài nhỏ");
T(["Bài", "Đáp án"], ANS0, W2);
const doc = new Document({
  styles: {
    default: { document: { run: { font: F, size: 22 } } },
    paragraphStyles: [
      { id: "Title", name: "Title", basedOn: "Normal", run: { font: F, size: 40, bold: true, color: "1F4E79" }, paragraph: { spacing: { before: 0, after: 120 } } },
      { id: "Heading1", name: "Heading 1", basedOn: "Normal", next: "Normal", quickFormat: true, run: { font: F, size: 32, bold: true, color: "1F4E79" }, paragraph: { spacing: { before: 240, after: 160 }, keepNext: true, outlineLevel: 0 } },
      { id: "Heading2", name: "Heading 2", basedOn: "Normal", next: "Normal", quickFormat: true, run: { font: F, size: 26, bold: true, color: "2E6DB4" }, paragraph: { spacing: { before: 240, after: 100 }, keepNext: true, outlineLevel: 1 } },
      { id: "Heading3", name: "Heading 3", basedOn: "Normal", next: "Normal", quickFormat: true, run: { font: F, size: 23, bold: true, color: "333333" }, paragraph: { spacing: { before: 180, after: 80 }, keepNext: true, outlineLevel: 2 } },
    ],
  },
  numbering: { config: [
    { reference: "b", levels: [{ level: 0, format: LevelFormat.BULLET, text: "•", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 540, hanging: 270 } } } }] },
    ...numRefs.map(r => ({ reference: r, levels: [{ level: 0, format: LevelFormat.DECIMAL, text: "%1.", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 540, hanging: 360 } } } }] })),
  ] },
  sections: [{ properties: { page: { margin: { top: 1300, bottom: 1300, left: 1440, right: 1440 } } }, children: kids }],
});
Packer.toBuffer(doc).then(b => { fs.writeFileSync(process.argv[2], b); console.log("ok"); });
