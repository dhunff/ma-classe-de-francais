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
const DLG = lines => lines.forEach(l => P(l, { spacing: { after: 40 } }));
const ANS = {}; // key -> text, printed in section 12
const A = (k, t) => { ANS[k] = t; };

// ================= 0. BÌA =================
kids.push(new Paragraph({ heading: HeadingLevel.TITLE, alignment: AlignmentType.CENTER, children: [new TextRun("Giáo trình ôn luyện DELF A1")] }));
kids.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 200 }, children: [new TextRun({ text: "Chủ đề 1. Se présenter (Giới thiệu bản thân)", bold: true, size: 30, color: "2E6DB4" })] }));
kids.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 300 }, children: [new TextRun({ text: "Dùng cho DELF A1 tout public [TP] và DELF A1 Junior [JR]", italics: true })] }));
H1("0. Tổng quan chủ đề");
T(["Mục", "Nội dung"], [
  ["Mục tiêu giao tiếp", "Chào hỏi, tạm biệt • giới thiệu tên, tuổi, quốc tịch, nơi ở, nghề nghiệp hoặc lớp học, ngôn ngữ • đánh vần tên, đọc số điện thoại, địa chỉ email • hỏi thông tin cá nhân của người khác • hỏi lại khi không hiểu"],
  ["Mục tiêu ngôn ngữ", "Đại từ nhân xưng chủ ngữ • être, avoir, s'appeler • động từ -er • giống của nghề nghiệp, quốc tịch • câu hỏi (ngữ điệu, est-ce que, quel) • giới từ với thành phố, quốc gia • số 0 đến 69 • liaison, ngữ điệu câu hỏi"],
  ["Kỹ năng DELF trọng tâm", "Production orale phần 1 (entretien dirigé) • Production écrite bài 1 (remplir une fiche)"],
  ["Kỹ năng DELF phụ", "Compréhension de l'oral (message sur répondeur)"],
  ["Thời lượng gợi ý", "6 buổi x 90 phút (kế hoạch chi tiết ở Phụ lục giáo viên)"],
  ["Nguồn", "Grammaire progressive du français, Débutant • Grammaire essentielle A1 • Vocabulaire essentiel du français A1 • Communication progressive A1 • Phonétique essentielle du français • L'Atelier A1, Unité 1 • Le Nouveau Taxi 1, Unité 1"],
], W2);

// ================= 1. KHỞI ĐỘNG =================
H1("1. Khởi động");
H2("1.1 Tiếng Pháp quanh ta");
P("Tiếng Việt có nhiều từ mượn tiếng Pháp. Đoán từ tiếng Pháp gốc của các từ sau rồi đọc to:");
T(["Tiếng Việt", "Tiếng Pháp", "Tiếng Việt", "Tiếng Pháp"], [
  ["cà phê", "le café", "ga (tàu)", "la gare"],
  ["phô mai", "le fromage", "ô tô", "l'auto"],
  ["bơ", "le beurre", "pa-tê", "le pâté"],
  ["xà phòng", "le savon", "ban công", "le balcon"],
  ["sơ mi", "la chemise", "búp bê", "la poupée"],
], W4);
P("Hoạt động nhóm: mỗi nhóm tìm thêm 5 từ, nhóm nào tìm nhiều nhất thắng.");
H2("1.2 Quan sát tranh");
P("[HÌNH: 6 cảnh chào hỏi: (a) hai người đàn ông bắt tay trong văn phòng buổi sáng; (b) hai thiếu niên đập tay ở cổng trường; (c) người phụ nữ chào bà cụ hàng xóm buổi tối; (d) giáo viên chào lớp học; (e) hai bạn vẫy tay tạm biệt ở bến xe buýt; (f) khách chào lễ tân khách sạn]");
P("Theo bạn, trong mỗi cảnh người ta nói gì? Bonjour, Salut, Bonsoir hay Au revoir?");
H2("1.3 Kiểm tra đầu vào");
EX("Bạn đã biết gì? (làm lại ở cuối chủ đề để so sánh)", "Chọn đáp án đúng.", [
  "Buổi sáng, bạn gặp giám khảo. Bạn nói: A. Salut !  B. Bonjour !  C. Bonsoir !",
  "Je ___ Lan. A. suis  B. m'appelle  C. ai",
  "Tu ___ quel âge ? A. es  B. as  C. a",
  "Elle est ___ . A. vietnamien  B. vietnamienne  C. vietnamiens",
  "J'habite ___ Hanoï. A. à  B. en  C. au",
  "Nous ___ français. A. parlons  B. parlez  C. parlent",
  "« 15 » se dit: A. cinq  B. cinquante  C. quinze",
  "___ est votre nationalité ? A. Quel  B. Quelle  C. Comment",
  "Vous ___ étudiant ? A. êtes  B. es  C. sommes",
  "Pour partir, on dit: A. Merci  B. Pardon  C. Au revoir",
]);
A("Kiểm tra đầu vào", "1B • 2B • 3B • 4B • 5A • 6A • 7C • 8B • 9A • 10C");

// ================= 2. TỪ VỰNG =================
H1("2. Từ vựng");
H2("2.1 Chào hỏi và tạm biệt");
T(["Tiếng Pháp", "Nghĩa", "Mức độ / ví dụ"], [
  ["Bonjour", "Xin chào (ban ngày)", "Mọi tình huống: Bonjour, madame !"],
  ["Bonsoir", "Chào buổi tối", "Từ khoảng 18 giờ"],
  ["Salut", "Chào (gặp hoặc chia tay)", "Thân mật: Salut, Léo !"],
  ["Coucou", "Chào (rất thân)", "Bạn bè, gia đình, tin nhắn"],
  ["Au revoir", "Tạm biệt", "Mọi tình huống"],
  ["À bientôt", "Hẹn sớm gặp lại", ""],
  ["À demain", "Hẹn mai gặp", ""],
  ["À plus tard / À plus", "Hẹn lát nữa / Hẹn gặp sau", "À plus: thân mật"],
  ["Bonne journée !", "Chúc một ngày tốt lành", "Khi chia tay ban ngày"],
  ["Bonne soirée !", "Chúc buổi tối vui vẻ", "Khi chia tay buổi tối"],
  ["Bonne nuit !", "Chúc ngủ ngon", "Trước khi đi ngủ"],
  ["Comment allez-vous ?", "Anh/chị có khỏe không?", "Lịch sự"],
  ["Comment ça va ? / Ça va ?", "Khỏe không?", "Thân mật"],
  ["Ça va bien, merci. / Très bien.", "Khỏe, cảm ơn. / Rất khỏe.", ""],
  ["Pas mal. / Comme ci, comme ça.", "Không tệ. / Tàm tạm.", ""],
  ["Et vous ? / Et toi ?", "Còn anh/chị? / Còn bạn?", ""],
  ["Enchanté / Enchantée", "Rất vui được gặp", "Nữ nói hoặc viết: enchantée"],
], W3);

H2("2.2 Lịch sự và phép tắc");
T(["Tiếng Pháp", "Nghĩa", "Ghi chú"], [
  ["tu", "bạn (thân mật)", "Bạn bè, gia đình, trẻ em, bạn cùng lớp"],
  ["vous", "anh, chị, ông, bà, ngài (lịch sự) / các bạn", "Người lạ, người lớn tuổi, giám khảo, thầy cô"],
  ["monsieur (M.)", "ông, anh", "Bonjour, monsieur."],
  ["madame (Mme)", "bà, chị", "Bonjour, madame."],
  ["mademoiselle (Mlle)", "cô (chưa chồng)", "Nay ít dùng; dùng madame"],
  ["s'il vous plaît / s'il te plaît", "làm ơn", "vous / tu"],
  ["merci (beaucoup)", "cảm ơn (rất nhiều)", ""],
  ["de rien / je vous en prie", "không có gì", "je vous en prie: trang trọng"],
  ["pardon / excusez-moi", "xin lỗi", "Để hỏi lại hoặc xin phép"],
  ["oui / non / si", "có / không / có chứ", "si: trả lời câu hỏi phủ định"],
], W3);
NOTE("Người Việt hay sai:", "dùng **tu** với giám khảo hoặc thầy cô. Ở Pháp, đây là thiếu lịch sự. Quy tắc an toàn: chưa chắc thì dùng **vous**. Trong phòng thi DELF A1 tout public luôn dùng vous; giám khảo Junior có thể dùng tu với bạn, nhưng bạn vẫn dùng vous với giám khảo.");

H2("2.3 Bảng chữ cái, dấu và ký hiệu");
T(["Chữ", "Đọc gần đúng", "Chữ", "Đọc gần đúng"], [
  ["A", "a", "N", "en-nơ"], ["B", "bê", "O", "ô"], ["C", "xê", "P", "pê"], ["D", "đê", "Q", "ky"],
  ["E", "ơ", "R", "e-rơ"], ["F", "ép-phơ", "S", "ét-xơ"], ["G", "giê", "T", "tê"], ["H", "át-sơ", "U", "uy (môi tròn)"],
  ["I", "i", "V", "vê"], ["J", "gi", "W", "đúp-lơ vê"], ["K", "ka", "X", "ích-xơ"], ["L", "eo-lơ", "Y", "i-grếch"],
  ["M", "em-mơ", "Z", "dét"],
], W4);
NOTE("Ghi chú giáo viên:", "phiên âm tiếng Việt chỉ gợi nhớ, gần đúng. Luôn cho nghe [AUDIO: CD1-VOC-01 bảng chữ cái]. Ba cặp người Việt hay nhầm: **E [ə] / I [i]**, **G [ʒe] / J [ʒi]**, **U [y] / OU [u]**.");
T(["Dấu / ký hiệu", "Tên tiếng Pháp", "Ví dụ khi đánh vần"], [
  ["é", "e accent aigu", "Hélène: H, E accent aigu, L, E accent grave, N, E"],
  ["è", "e accent grave", "mère"],
  ["ê", "e accent circonflexe", "forêt"],
  ["ç", "c cédille", "François"],
  ["ë / ï", "e tréma / i tréma", "Noël, Zoë"],
  ["AA, LL", "deux A, deux L", "Isabelle: I, S, A, B, E, deux L, E"],
  ["@", "arobase", "lan@mail.fr: L, A, N, arobase, mail, point, F, R"],
  [".", "point", ""],
  ["-", "tiret", "Jean-Pierre"],
  ["§U", "tiret bas", "minh§Utran"],
  ["chữ hoa / chữ thường", "majuscule / minuscule", "TRAN en majuscules"],
], W3);

H2("2.4 Số từ 0 đến 69");
T(["0 à 16", "17 à 39", "40 à 69"], [
  ["0 zéro • 1 un • 2 deux", "17 dix-sept • 18 dix-huit", "40 quarante • 41 quarante et un"],
  ["3 trois • 4 quatre • 5 cinq", "19 dix-neuf • 20 vingt", "42 quarante-deux"],
  ["6 six • 7 sept • 8 huit", "21 vingt et un • 22 vingt-deux", "50 cinquante • 51 cinquante et un"],
  ["9 neuf • 10 dix • 11 onze", "23 vingt-trois ... 29 vingt-neuf", "55 cinquante-cinq"],
  ["12 douze • 13 treize", "30 trente • 31 trente et un", "60 soixante • 61 soixante et un"],
  ["14 quatorze • 15 quinze • 16 seize", "32 trente-deux ... 39 trente-neuf", "69 soixante-neuf"],
], W3);
B("Từ 17 đến 19 và từ 22 trở đi: nối bằng **gạch nối** (dix-sept, vingt-deux).");
B("Số tận cùng bằng 1 (21, 31, 41, 51, 61): dùng **et** (vingt et un).");
B("Số điện thoại Pháp có 10 chữ số, đọc **theo cặp**: 06 12 45 33 21 → zéro six, douze, quarante-cinq, trente-trois, vingt et un.");
NOTE("Người Việt hay sai:", "đọc **six, huit, dix** sai khi đứng trước danh từ. Đứng một mình: six [sis], dix [dis]. Trước phụ âm: six livres [si], dix stylos [di]. Trước nguyên âm: six ans [siz‿ɑ̃], dix ans [diz‿ɑ̃]. Tương tự **neuf ans** đọc [nœv‿ɑ̃].");

H2("2.5 Quốc gia, quốc tịch, ngôn ngữ");
T(["Quốc gia", "Quốc tịch (nam / nữ)", "Ngôn ngữ"], [
  ["le Vietnam", "vietnamien / vietnamienne", "le vietnamien"],
  ["la France", "français / française", "le français"],
  ["la Belgique", "belge / belge", "le français, le néerlandais"],
  ["la Suisse", "suisse / suisse", "le français, l'allemand"],
  ["le Canada", "canadien / canadienne", "le français, l'anglais"],
  ["la Chine", "chinois / chinoise", "le chinois"],
  ["le Japon", "japonais / japonaise", "le japonais"],
  ["la Corée (du Sud)", "coréen / coréenne", "le coréen"],
  ["la Thaïlande", "thaïlandais / thaïlandaise", "le thaï"],
  ["le Laos", "laotien / laotienne", "le lao"],
  ["le Cambodge", "cambodgien / cambodgienne", "le khmer"],
  ["l'Inde", "indien / indienne", "l'hindi"],
  ["l'Angleterre / le Royaume-Uni", "anglais / anglaise • britannique", "l'anglais"],
  ["les États-Unis", "américain / américaine", "l'anglais"],
  ["l'Australie", "australien / australienne", "l'anglais"],
  ["l'Allemagne", "allemand / allemande", "l'allemand"],
  ["l'Espagne", "espagnol / espagnole", "l'espagnol"],
  ["l'Italie", "italien / italienne", "l'italien"],
  ["le Portugal", "portugais / portugaise", "le portugais"],
  ["la Russie", "russe / russe", "le russe"],
  ["le Brésil", "brésilien / brésilienne", "le portugais"],
  ["le Mexique", "mexicain / mexicaine", "l'espagnol"],
  ["le Maroc", "marocain / marocaine", "l'arabe, le français"],
  ["l'Algérie", "algérien / algérienne", "l'arabe, le français"],
  ["le Sénégal", "sénégalais / sénégalaise", "le français, le wolof"],
], W3);
NOTE("Chính tả:", "tên quốc gia và tên người dân viết hoa (_les Vietnamiens_), nhưng **tính từ quốc tịch và ngôn ngữ viết thường**: _Je suis vietnamien. Je parle français._");

H2("2.6 Nghề nghiệp [TP]");
T(["Nam", "Nữ", "Nghĩa"], [
  ["un étudiant", "une étudiante", "sinh viên"], ["un professeur", "une professeure", "giáo viên"],
  ["un instituteur", "une institutrice", "giáo viên tiểu học"], ["un médecin", "une médecin", "bác sĩ"],
  ["un infirmier", "une infirmière", "y tá"], ["un dentiste", "une dentiste", "nha sĩ"],
  ["un pharmacien", "une pharmacienne", "dược sĩ"], ["un ingénieur", "une ingénieure", "kỹ sư"],
  ["un informaticien", "une informaticienne", "người làm tin học"], ["un architecte", "une architecte", "kiến trúc sư"],
  ["un avocat", "une avocate", "luật sư"], ["un comptable", "une comptable", "kế toán"],
  ["un employé de bureau", "une employée de bureau", "nhân viên văn phòng"], ["un secrétaire", "une secrétaire", "thư ký"],
  ["un vendeur", "une vendeuse", "người bán hàng"], ["un serveur", "une serveuse", "phục vụ bàn"],
  ["un cuisinier", "une cuisinière", "đầu bếp"], ["un boulanger", "une boulangère", "thợ làm bánh"],
  ["un coiffeur", "une coiffeuse", "thợ cắt tóc"], ["un chauffeur", "une chauffeuse", "tài xế"],
  ["un journaliste", "une journaliste", "nhà báo"], ["un photographe", "une photographe", "nhiếp ảnh gia"],
  ["un acteur", "une actrice", "diễn viên"], ["un chanteur", "une chanteuse", "ca sĩ"],
  ["un guide", "une guide", "hướng dẫn viên"],
], W3);
P("Cụm hữu ích: _Je travaille dans une entreprise / dans un hôpital / dans une école / dans un restaurant._ • _Je suis à la retraite._ (Tôi đã nghỉ hưu.) • _Je cherche du travail._ (Tôi đang tìm việc.)");

H2("2.7 Trường lớp và môn học [JR]");
T(["Hệ Pháp", "Tương đương Việt Nam", "Học sinh gọi là"], [
  ["l'école primaire (CP à CM2)", "tiểu học (lớp 1 đến 5)", "un écolier / une écolière"],
  ["le collège: sixième (6e), cinquième (5e), quatrième (4e), troisième (3e)", "THCS: lớp 6, 7, 8, 9", "un collégien / une collégienne"],
  ["le lycée: seconde (2de), première (1re), terminale", "THPT: lớp 10, 11, 12", "un lycéen / une lycéenne"],
], W3);
P("Môn học: les maths (toán) • le français • l'anglais • l'histoire-géographie (sử địa) • les SVT (sinh học) • la physique-chimie • la technologie • l'éducation physique / le sport (thể dục) • la musique • les arts plastiques (mỹ thuật) • l'informatique (tin học) • l'éducation civique (giáo dục công dân).");
P("Cụm hữu ích: _Je suis en quatrième._ • _Je vais au collège Nguyen Du._ • _Ma matière préférée, c'est les maths._ • _Je suis bon / bonne en anglais._ (giỏi)");

H2("2.8 Thông tin cá nhân trên phiếu");
T(["Mục trên phiếu", "Nghĩa", "Ví dụ điền"], [
  ["Nom", "Họ", "TRAN"], ["Prénom", "Tên", "Minh"], ["Sexe : M / F", "Giới tính", "M"],
  ["Date de naissance", "Ngày sinh", "12/05/2010"], ["Lieu de naissance", "Nơi sinh", "Huế (Vietnam)"],
  ["Âge", "Tuổi", "16 ans"], ["Nationalité", "Quốc tịch", "vietnamienne"],
  ["Adresse", "Địa chỉ", "25, rue Hàng Bông, Hanoï"], ["Code postal / Ville / Pays", "Mã bưu chính / Thành phố / Nước", "100000 / Hanoï / Vietnam"],
  ["Téléphone / Portable", "Điện thoại / Di động", "09 12 34 56 21"], ["Courriel / E-mail", "Thư điện tử", "minh.tran@mail.vn"],
  ["Profession / Classe", "Nghề nghiệp / Lớp", "étudiant / en seconde"], ["Situation de famille", "Tình trạng gia đình", "célibataire"],
  ["Langues parlées", "Ngôn ngữ biết nói", "vietnamien, anglais"], ["Loisirs", "Sở thích", "le football, la lecture"],
  ["Signature", "Chữ ký", ""],
], W3);
NOTE("Nguồn:", "Vocabulaire essentiel du français A1 (Saluer, L'identité, Les nombres, Les pays et nationalités, Les professions); L'Atelier A1, Unité 1; Le Nouveau Taxi 1, Unité 1.");

H2("2.9 Bài tập từ vựng");
EX("Bài TV1. Nối lời chào với tình huống (Bậc 1)", "Associez.", [
  "9 giờ sáng, gặp giám đốc → ___", "Gặp bạn thân ở sân trường → ___", "20 giờ, chào hàng xóm → ___", "Chia tay đồng nghiệp lúc 11 giờ trưa → ___",
  "Chào mẹ trước khi đi ngủ → ___", "Chia tay bạn, mai gặp lại ở lớp → ___", "Được giới thiệu với một người mới → ___", "Chia tay bạn, lát nữa gặp lại → ___",
]);
P("Đáp án để chọn: a. Bonne nuit ! • b. Bonjour, monsieur ! • c. Salut ! • d. Bonsoir, madame ! • e. Bonne journée ! • f. À demain ! • g. Enchanté(e) ! • h. À plus tard !");
A("TV1", "1b • 2c • 3d • 4e • 5a • 6f • 7g • 8h");

EX("Bài TV2. Nghe đánh vần và viết lại (Bậc 1)", "[AUDIO: CD1-VOC-02] Écoutez et écrivez.", ["___", "___", "___", "___", "___", "___", "___", "___", "___", "___"]);
NOTE("Bản chép lời (giáo viên đọc):", "1. D-U-P-O-N-T • 2. N-G-U-Y-E-N • 3. H, E accent aigu, L, E accent grave, N, E • 4. F-R-A-N-C cédille-O-I-S • 5. B-E-R-N-A-R-D • 6. P-H-A-M • 7. I-S-A-B-E-deux L-E • 8. J-E-A-N tiret P-I-E-R-R-E • 9. L-A-N arobase M-A-I-L point F-R • 10. W-I-L-L-I-A-M-S");
A("TV2", "1. Dupont • 2. Nguyen • 3. Hélène • 4. François • 5. Bernard • 6. Pham • 7. Isabelle • 8. Jean-Pierre • 9. lan@mail.fr • 10. Williams");

EX("Bài TV3. Nghe số và khoanh số đúng (Bậc 1)", "[AUDIO: CD1-VOC-03] Écoutez et entourez.", [
  "12 / 2 / 22", "13 / 30 / 3", "14 / 40 / 4", "15 / 50 / 5", "16 / 60 / 6", "17 / 27 / 67", "21 / 31 / 41", "44 / 54 / 64", "18 / 28 / 58", "06 12 34 56 21 / 06 12 34 56 61 / 06 21 34 56 21",
]);
NOTE("Bản chép lời:", "1. vingt-deux • 2. trente • 3. quatorze • 4. cinquante • 5. seize • 6. soixante-sept • 7. trente et un • 8. cinquante-quatre • 9. dix-huit • 10. zéro six, douze, trente-quatre, cinquante-six, soixante et un");
A("TV3", "1. 22 • 2. 30 • 3. 14 • 4. 50 • 5. 16 • 6. 67 • 7. 31 • 8. 54 • 9. 18 • 10. 06 12 34 56 61");

EX("Bài TV4. Viết số bằng chữ (Bậc 2)", "Écrivez en lettres.", ["7", "11", "16", "19", "21", "33", "45", "51", "58", "69"]);
A("TV4", "1. sept • 2. onze • 3. seize • 4. dix-neuf • 5. vingt et un • 6. trente-trois • 7. quarante-cinq • 8. cinquante et un • 9. cinquante-huit • 10. soixante-neuf");

EX("Bài TV5. Quốc gia và quốc tịch (Bậc 2)", "Complétez comme dans l'exemple. Ex. : Marco habite en Italie. Il est italien.", [
  "Yuki habite au Japon. Elle est ___ .", "Carlos habite en Espagne. Il est ___ .", "Lan habite au Vietnam. Elle est ___ .", "Hans habite en Allemagne. Il est ___ .",
  "Ji-woo habite en Corée. Elle est ___ .", "Emma habite en Suisse. Elle est ___ .", "Tom habite aux États-Unis. Il est ___ .", "Ana habite au Brésil. Elle est ___ .",
  "Karim habite au Maroc. Il est ___ .", "Lucie habite au Canada. Elle est ___ .",
]);
A("TV5", "1. japonaise • 2. espagnol • 3. vietnamienne • 4. allemand • 5. coréenne • 6. suisse • 7. américain • 8. brésilienne • 9. marocain • 10. canadienne");

EX("Bài TV6. Tu hay vous? (Bậc 2)", "Choisissez « tu » ou « vous ».", [
  "Bạn hỏi tên một bạn mới trong lớp: ___", "Bạn hỏi đường một bà cụ: ___", "Bạn nói chuyện với giám khảo DELF: ___", "Bạn nhắn tin cho anh trai: ___",
  "Bạn hỏi người bán hàng: ___", "Bạn nói với hai người bạn cùng lúc: ___", "Bạn nói với thầy hiệu trưởng: ___", "Bạn nói với em bé 5 tuổi: ___",
]);
A("TV6", "1. tu • 2. vous • 3. vous • 4. tu • 5. vous • 6. vous (số nhiều) • 7. vous • 8. tu");

EX("Bài TV7. Viết giống cái của nghề nghiệp (Bậc 3)", "Il est... → Elle est...", [
  "Il est étudiant. → Elle est ___ .", "Il est infirmier. → Elle est ___ .", "Il est vendeur. → Elle est ___ .", "Il est acteur. → Elle est ___ .",
  "Il est pharmacien. → Elle est ___ .", "Il est journaliste. → Elle est ___ .", "Il est cuisinier. → Elle est ___ .", "Il est avocat. → Elle est ___ .",
  "Il est serveur. → Elle est ___ .", "Il est médecin. → Elle est ___ .",
]);
A("TV7", "1. étudiante • 2. infirmière • 3. vendeuse • 4. actrice • 5. pharmacienne • 6. journaliste • 7. cuisinière • 8. avocate • 9. serveuse • 10. médecin");

EX("Bài TV8. Tôi là ai? (Bậc 4)", "Écrivez 6 phrases sur vous : nom, âge, nationalité, ville, profession ou classe, langues.", ["___", "___", "___", "___", "___", "___"]);
A("TV8", "Bài mở. Ví dụ: Je m'appelle Hoa. J'ai 24 ans. Je suis vietnamienne. J'habite à Đà Nẵng. Je suis comptable. Je parle vietnamien et anglais.");

// ================= 3. NGỮ PHÁP =================
H1("3. Ngữ pháp");
// ---- 3.1
H2("3.1 Đại từ nhân xưng chủ ngữ");
H3("a) Văn bản dẫn nhập");
DLG(["**Le professeur :** Bonjour à tous ! Je m'appelle Marc. Je suis votre professeur. Vous êtes prêts ?",
  "**Les étudiants :** Oui !", "**Le professeur :** Toi, tu t'appelles comment ?", "**Lan :** Je m'appelle Lan. Et elle, c'est Yuki. Elle est japonaise.",
  "**Le professeur :** Et lui ?", "**Lan :** Lui, il s'appelle Carlos. Il est espagnol. Nous sommes dans la même classe. On est contents !"]);
H3("b) Quan sát");
EX("", "", ["Gạch chân tất cả các từ chỉ người làm chủ ngữ (je, tu...).", "Thầy giáo nói « vous » với ai? Nói « tu » với ai?", "Trong câu cuối, « on » có nghĩa là gì?"]);
H3("c) Quy tắc");
T(["Ngôi", "Số ít", "Số nhiều"], [
  ["1", "je (j' trước nguyên âm, h câm): tôi, tớ, mình", "nous: chúng tôi, chúng ta"],
  ["2", "tu: bạn, cậu (thân mật)", "vous: các bạn • hoặc ông, bà, anh, chị (lịch sự, 1 người)"],
  ["3", "il: anh ấy, ông ấy, nó (giống đực) • elle: cô ấy, bà ấy, nó (giống cái) • on: người ta, chúng tôi (khẩu ngữ)", "ils: họ (toàn nam hoặc có cả nam lẫn nữ) • elles: họ (toàn nữ)"],
], W3);
B("**on** luôn chia động từ như **il / elle**: _On est contents._ Trong văn nói, on thường thay cho nous.");
B("Một nhóm 10 cô gái và 1 chàng trai: dùng **ils**.");
B("Đại từ nhấn mạnh (để nhận biết): moi, toi, lui, elle, nous, vous, eux, elles. _Moi, je suis vietnamien. Et toi ?_");
H3("d) Ví dụ");
B("_J'habite à Hanoï._ • _Tu es étudiant ?_ • _Il parle anglais._ • _Elle s'appelle Lucie._ • _On parle français en classe._ • _Nous sommes vietnamiens._ • _Vous êtes madame Martin ?_ • _Ils habitent à Lyon._ • _Elles sont coréennes._");
H3("e) Người Việt hay sai");
T(["Câu sai", "Câu đúng", "Giải thích"], [
  ["Je habite à Huế.", "J'habite à Huế.", "je thành j' trước nguyên âm hoặc h câm"],
  ["Elles sont étudiants. (Lan và Minh)", "Ils sont étudiants.", "Có ít nhất một nam: dùng ils"],
  ["On sommes contents.", "On est contents.", "on chia như il / elle"],
  ["Tu êtes professeur ? (với giám khảo)", "Vous êtes professeur ?", "Lịch sự: vous; và tu đi với es"],
], W3);
H3("f) Bài tập");
EX("Bài NP1.1 (Bậc 1) Chọn đại từ đúng", "Choisissez.", [
  "(Je / J') ___ habite à Paris.", "Marie et Sophie: (ils / elles) ___ sont françaises.", "Paul et Anne: (ils / elles) ___ sont belges.", "Madame, (tu / vous) ___ êtes française ?",
  "Lan: (il / elle) ___ est vietnamienne.", "Toi et moi: (nous / vous) ___ sommes amis.", "Toi et Paul: (nous / vous) ___ êtes amis.", "(Je / J') ___ ai vingt ans.",
  "(On / Nous) ___ est en classe.", "Minh: (il / elle) ___ parle anglais.",
]);
A("NP1.1", "1. J' • 2. elles • 3. ils • 4. vous • 5. elle • 6. nous • 7. vous • 8. J' • 9. On • 10. il");
EX("Bài NP1.2 (Bậc 2) Điền đại từ chủ ngữ", "Complétez avec un pronom sujet.", [
  "___ m'appelle Hoa.", "___ es étudiante ?", "Thomas ? ___ est canadien.", "Julie et moi, ___ sommes amies.", "Monsieur, ___ êtes professeur ?",
  "Les deux frères ? ___ habitent à Nice.", "Ma mère et ma sœur ? ___ parlent chinois.", "___ habite au Vietnam. (moi)", "En France, ___ parle français. (người ta)", "Anna ? ___ a seize ans.",
]);
A("NP1.2", "1. Je • 2. Tu • 3. Il • 4. nous • 5. vous • 6. Ils • 7. Elles • 8. J' • 9. on • 10. Elle");
EX("Bài NP1.3 (Bậc 3) Thay danh từ bằng đại từ", "Remplacez le sujet par un pronom.", [
  "Pierre est français. → ___", "Lan et Mai sont vietnamiennes. → ___", "Le professeur parle anglais. → ___", "Sophie et Marc habitent à Lyon. → ___", "La directrice s'appelle Mme Leroy. → ___",
  "Mon ami et moi, nous sommes étudiants. → ___", "Ta sœur et ta cousine sont japonaises. → ___", "Les étudiants parlent français. → ___", "Yuki est japonaise. → ___", "Les filles habitent à Paris. → ___",
]);
A("NP1.3", "1. Il est français. • 2. Elles sont vietnamiennes. • 3. Il parle anglais. • 4. Ils habitent à Lyon. • 5. Elle s'appelle Mme Leroy. • 6. Nous sommes étudiants. • 7. Elles sont japonaises. • 8. Ils parlent français. • 9. Elle est japonaise. • 10. Elles habitent à Paris.");
EX("Bài NP1.4 (Bậc 4) Giới thiệu người trong ảnh", "[HÌNH: ảnh lớp học quốc tế với 5 người có thẻ tên: Lucas (Brésil), Aiko (Japon), Minh (Vietnam), Sara et Lina (Maroc)] Écrivez une phrase pour chaque personne avec il, elle, ils ou elles.", ["___", "___", "___", "___", "___"]);
A("NP1.4", "Gợi ý: Il s'appelle Lucas, il est brésilien. • Elle s'appelle Aiko, elle est japonaise. • Il s'appelle Minh, il est vietnamien. • Elles s'appellent Sara et Lina, elles sont marocaines. • Ils sont dans la même classe.");

// ---- 3.2
H2("3.2 Ba động từ đầu tiên: être, avoir, s'appeler");
H3("a) Văn bản dẫn nhập: ba hồ sơ sinh viên quốc tế");
P("_Je m'appelle Ana. Je suis brésilienne. J'ai vingt-deux ans. Je suis étudiante en médecine._");
P("_Lui, il s'appelle Kenji. Il est japonais. Il a dix-neuf ans. Il est étudiant en informatique._");
P("_Nous, nous nous appelons Lan et Mai. Nous sommes vietnamiennes. Nous avons vingt ans. Nous sommes étudiantes en économie._");
H3("b) Quan sát");
EX("", "", ["Động từ nào dùng để nói tuổi?", "Động từ nào dùng để nói quốc tịch và nghề nghiệp?", "Sau « je suis » có « une » trước nghề nghiệp không?"]);
H3("c) Quy tắc");
T(["être (là)", "avoir (có)", "s'appeler (tên là)"], [
  ["je suis", "j'ai", "je m'appelle"], ["tu es", "tu as", "tu t'appelles"], ["il / elle / on est", "il / elle / on a", "il / elle / on s'appelle"],
  ["nous sommes", "nous avons", "nous nous appelons"], ["vous êtes", "vous avez", "vous vous appelez"], ["ils / elles sont", "ils / elles ont", "ils / elles s'appellent"],
], W3);
T(["Dùng", "Động từ", "Ví dụ"], [
  ["Tên", "s'appeler / être (c'est)", "Je m'appelle Minh. / C'est Minh."],
  ["Tuổi", "avoir + số + ans", "J'ai dix-sept ans."],
  ["Quốc tịch", "être + tính từ", "Je suis vietnamien."],
  ["Nghề nghiệp", "être + nghề (không mạo từ)", "Elle est infirmière."],
  ["Tình trạng", "être", "Je suis marié(e) / célibataire."],
], W3);
B("**appeler** gấp đôi l ở je, tu, il, ils: _je m'appe**ll**e_, nhưng _nous nous appe**l**ons, vous vous appe**l**ez_.");
H3("d) Ví dụ");
B("_Tu es d'où ?_ (Bạn từ đâu đến?) • _Je suis de Hanoï._ • _Vous avez quel âge ?_ • _Il a trente ans._ • _Comment tu t'appelles ?_ • _Elles s'appellent Lan et Mai._ • _Nous sommes professeurs._ • _Vous êtes étudiant ?_");
H3("e) Người Việt hay sai");
T(["Câu sai", "Câu đúng", "Giải thích"], [
  ["Je suis 25 ans.", "J'ai 25 ans.", "Tuổi dùng avoir và phải có ans"],
  ["J'ai 25.", "J'ai 25 ans.", "Không được bỏ ans"],
  ["Je suis un étudiant.", "Je suis étudiant.", "Sau être + nghề: không mạo từ"],
  ["Je appelle Minh. / Je m'appele Minh.", "Je m'appelle Minh.", "Thiếu me; s'appeler gấp đôi l"],
  ["Ils sont deux enfants.", "Ils ont deux enfants.", "Có = avoir: ils ont [ilz‿ɔ̃]"],
], W3);
H3("f) Bài tập");
EX("Bài NP2.1 (Bậc 1) Chọn dạng đúng", "Choisissez.", [
  "Je (suis / es) ___ étudiant.", "Tu (as / a) ___ vingt ans ?", "Il (s'appelle / t'appelles) ___ Paul.", "Nous (sommes / êtes) ___ vietnamiens.", "Vous (avez / avons) ___ quel âge ?",
  "Elles (sont / ont) ___ coréennes.", "Ils (sont / ont) ___ trois enfants.", "Je (m'appelle / m'appelles) ___ Hoa.", "Vous (vous appelez / vous appelons) ___ comment ?", "Elle (est / a) ___ dix-huit ans.",
]);
A("NP2.1", "1. suis • 2. as • 3. s'appelle • 4. sommes • 5. avez • 6. sont • 7. ont • 8. m'appelle • 9. vous appelez • 10. a");
EX("Bài NP2.2 (Bậc 2) Chia động từ trong ngoặc", "Conjuguez.", [
  "Je (être) ___ infirmière.", "Tu (avoir) ___ un portable ?", "Nous (s'appeler) ___ Lan et Minh.", "Paul (être) ___ belge.", "Vous (avoir) ___ des enfants ?",
  "Elles (s'appeler) ___ Julie et Marie.", "On (être) ___ en classe.", "Mes parents (avoir) ___ cinquante ans.", "Tu (s'appeler) ___ comment ?", "Vous (être) ___ monsieur Dupont ?",
  "J' (avoir) ___ douze ans.", "Ils (être) ___ médecins.",
]);
A("NP2.2", "1. suis • 2. as • 3. nous appelons • 4. est • 5. avez • 6. s'appellent • 7. est • 8. ont • 9. t'appelles • 10. êtes • 11. ai • 12. sont");
EX("Bài NP2.3 (Bậc 3) Viết lại câu ở số nhiều hoặc số ít", "Transformez.", [
  "Je suis étudiant. → Nous ___", "Il a vingt ans. → Ils ___", "Tu t'appelles Marie ? → Vous ___", "Elle est française. → Elles ___", "Nous avons un chat. → J' ___",
  "Vous êtes professeurs ? → Tu ___", "Ils s'appellent Tom et Léo. → Il ___ Tom.", "J'ai quinze ans. → Nous ___", "Elles sont serveuses. → Elle ___", "Tu as un frère ? → Vous ___",
]);
A("NP2.3", "1. Nous sommes étudiants. • 2. Ils ont vingt ans. • 3. Vous vous appelez Marie ? • 4. Elles sont françaises. • 5. J'ai un chat. • 6. Tu es professeur ? • 7. Il s'appelle Tom. • 8. Nous avons quinze ans. • 9. Elle est serveuse. • 10. Vous avez un frère ?");
EX("Bài NP2.4 (Bậc 4) Viết hồ sơ", "Lisez les fiches et écrivez une présentation de 3 phrases pour chaque personne (il / elle).", [
  "Prénom: Sofia • Âge: 28 ans • Nationalité: italienne • Profession: architecte",
  "Prénom: Hugo • Âge: 14 ans • Nationalité: français • Classe: quatrième",
  "Prénom: Linh • Âge: 35 ans • Nationalité: vietnamienne • Profession: pharmacienne",
  "Prénoms: Ali et Omar • Âge: 20 ans • Nationalité: marocains • Profession: étudiants",
]);
A("NP2.4", "1. Elle s'appelle Sofia. Elle a vingt-huit ans. Elle est italienne, elle est architecte. • 2. Il s'appelle Hugo. Il a quatorze ans. Il est français, il est en quatrième. • 3. Elle s'appelle Linh. Elle a trente-cinq ans. Elle est vietnamienne, elle est pharmacienne. • 4. Ils s'appellent Ali et Omar. Ils ont vingt ans. Ils sont marocains, ils sont étudiants.");

// ---- 3.3
H2("3.3 Động từ nhóm 1 (đuôi -er) ở thì hiện tại");
H3("a) Văn bản dẫn nhập: bài đăng làm quen trên diễn đàn");
P("_Salut tout le monde ! Je m'appelle Tuan, j'habite à Hô Chi Minh-Ville. Je travaille dans une banque. Je parle vietnamien et anglais, et j'étudie le français le soir. J'aime la musique et le cinéma. Ma femme et moi, nous habitons près du centre. Elle travaille dans un hôpital. Et vous, vous habitez où ? Vous parlez quelles langues ?_");
H3("b) Quan sát");
EX("", "", ["Tìm 5 động từ có đuôi -er ở dạng nguyên mẫu (ví dụ: habiter).", "So sánh đuôi của « je travaille », « nous habitons », « vous parlez ».", "Vì sao viết « j'habite » mà không viết « je habite »?"]);
H3("c) Quy tắc");
T(["Đuôi", "parler (nói)", "habiter (sống)"], [
  ["je ... -e", "je parle", "j'habite"], ["tu ... -es", "tu parles", "tu habites"], ["il / elle / on ... -e", "il parle", "elle habite"],
  ["nous ... -ons", "nous parlons", "nous habitons"], ["vous ... -ez", "vous parlez", "vous habitez"], ["ils / elles ... -ent", "ils parlent", "elles habitent"],
], W3);
B("Cách chia: bỏ **-er**, thêm đuôi -e, -es, -e, -ons, -ez, -ent.");
B("Bốn dạng **parle, parles, parle, parlent** đọc **giống hệt nhau**. Chỉ nous và vous có âm khác.");
B("Động từ thường gặp: habiter, parler, travailler (làm việc), étudier (học), aimer (thích), adorer, détester, chercher (tìm), écouter (nghe), regarder (xem), jouer (chơi), danser, chanter, visiter.");
B("**aimer / adorer / détester + mạo từ xác định:** _J'aime **la** musique._ hoặc **+ động từ nguyên mẫu:** _J'aime chanter._");
H3("d) Ví dụ");
B("_Tu travailles où ?_ • _Je travaille dans une école._ • _Nous étudions le français._ • _Vous habitez à Paris ?_ • _Elles parlent trois langues._ • _J'adore le sport._ • _On écoute le professeur._ • _Ils aiment danser._");
H3("e) Người Việt hay sai");
T(["Câu sai", "Câu đúng", "Giải thích"], [
  ["Je parler français.", "Je parle français.", "Phải chia động từ, không để nguyên mẫu"],
  ["Ils parlent [paʁ-lɑ̃t]", "Ils parlent [paʁl]", "Đuôi -ent không đọc"],
  ["Je habite à Hanoï.", "J'habite à Hanoï.", "Lược e trước h câm"],
  ["J'aime musique.", "J'aime la musique.", "Sau aimer cần mạo từ xác định"],
  ["Nous étudions français. (khi nói học môn)", "Nous étudions le français.", "étudier + mạo từ; nhưng parler français được"],
], W3);
H3("f) Bài tập");
EX("Bài NP3.1 (Bậc 1) Nghe và chọn chủ ngữ", "[AUDIO: CD1-GR-01] Écoutez. Vous entendez « il parle » ou « vous parlez » ? Cochez.", ["___", "___", "___", "___", "___", "___", "___", "___", "___", "___"]);
NOTE("Bản chép lời:", "1. Vous parlez anglais ? • 2. Il habite ici. • 3. Vous travaillez beaucoup. • 4. Il étudie le français. • 5. Il aime le cinéma. • 6. Vous habitez à Lyon ? • 7. Vous écoutez la radio. • 8. Il travaille le samedi. • 9. Vous étudiez où ? • 10. Il adore danser.");
A("NP3.1", "1. vous • 2. il • 3. vous • 4. il • 5. il • 6. vous • 7. vous • 8. il • 9. vous • 10. il");
EX("Bài NP3.2 (Bậc 2) Chia động từ", "Conjuguez au présent.", [
  "Je (travailler) ___ dans un restaurant.", "Tu (habiter) ___ à Huế ?", "Elle (parler) ___ trois langues.", "Nous (étudier) ___ le français.", "Vous (aimer) ___ le football ?",
  "Ils (chercher) ___ un appartement.", "J' (adorer) ___ la musique.", "On (écouter) ___ le professeur.", "Mes amis (jouer) ___ au tennis.", "Vous (habiter) ___ où ?",
  "Tu (regarder) ___ la télévision.", "Nous (détester) ___ le froid.",
]);
A("NP3.2", "1. travaille • 2. habites • 3. parle • 4. étudions • 5. aimez • 6. cherchent • 7. adore • 8. écoute • 9. jouent • 10. habitez • 11. regardes • 12. détestons");
EX("Bài NP3.3 (Bậc 3) Đổi chủ ngữ", "Transformez avec le sujet entre parenthèses.", [
  "Je parle anglais. (nous) → ___", "Il habite à Nice. (ils) → ___", "Vous travaillez ici ? (tu) → ___", "Elle aime le cinéma. (elles) → ___", "Nous étudions à Paris. (je) → ___",
  "Tu cherches un travail ? (vous) → ___", "On adore danser. (nous) → ___", "Elles habitent en France. (elle) → ___", "J'écoute la radio. (ils) → ___", "Il regarde un film. (vous) → ___",
]);
A("NP3.3", "1. Nous parlons anglais. • 2. Ils habitent à Nice. • 3. Tu travailles ici ? • 4. Elles aiment le cinéma. • 5. J'étudie à Paris. • 6. Vous cherchez un travail ? • 7. Nous adorons danser. • 8. Elle habite en France. • 9. Ils écoutent la radio. • 10. Vous regardez un film.");
EX("Bài NP3.4 (Bậc 4) Trả lời bài đăng của Tuan", "Écrivez une réponse de 5 à 6 phrases au message de Tuan (nom, ville, travail ou études, langues, goûts). Utilisez au moins 4 verbes en -er.", ["___"]);
A("NP3.4", "Bài mẫu: Bonjour Tuan ! Je m'appelle Claire, j'habite à Bordeaux. Je travaille dans une école, je suis professeure. Je parle français et espagnol. J'étudie le vietnamien ! J'aime la cuisine et les voyages. À bientôt !");

// ---- 3.4
H2("3.4 Giống của nghề nghiệp và tính từ quốc tịch");
H3("a) Văn bản dẫn nhập");
P("[TP] _Liste des invités du congrès: M. Pierre Blanc, français, médecin • Mme Julie Blanc, française, médecin • M. Ken Sato, japonais, ingénieur • Mme Ana Costa, brésilienne, avocate • M. Minh Le, vietnamien, informaticien • Mme Hoa Le, vietnamienne, informaticienne._");
P("[JR] _Classe internationale: Léo, français, collégien • Chloé, française, collégienne • Min-jun, coréen, lycéen • Sara, italienne, lycéenne._");
H3("b) Quan sát");
EX("", "", ["So sánh: français / française, vietnamien / vietnamienne, informaticien / informaticienne. Giống cái thêm gì?", "« médecin » có đổi ở giống cái không?", "Tìm các cặp có cách đổi khác (avocat / avocate, collégien / collégienne)."]);
H3("c) Quy tắc");
T(["Quy tắc", "Giống đực", "Giống cái"], [
  ["Thường: thêm -e", "français, allemand, avocat", "française, allemande, avocate"],
  ["-ien → -ienne", "vietnamien, italien, pharmacien", "vietnamienne, italienne, pharmacienne"],
  ["-en → -enne", "coréen, européen", "coréenne, européenne"],
  ["-er → -ère", "infirmier, cuisinier, boulanger", "infirmière, cuisinière, boulangère"],
  ["-eur → -euse", "vendeur, serveur, coiffeur", "vendeuse, serveuse, coiffeuse"],
  ["-teur → -trice", "acteur, instituteur", "actrice, institutrice"],
  ["Đã tận cùng bằng -e: giữ nguyên", "belge, suisse, russe, journaliste, dentiste", "belge, suisse, russe, journaliste, dentiste"],
  ["Một dạng (đổi mạo từ)", "un médecin, un professeur*", "une médecin, une professeure*"],
], W3);
P("*Ngày nay ở Pháp dùng cả _une professeure, une ingénieure, une auteure_.");
B("Số nhiều: thêm **-s** (_étudiants, françaises_). Tận cùng -s hoặc -x thì giữ nguyên (_français, japonais_).");
H3("d) Ví dụ");
B("_Lucie est canadienne, elle est infirmière._ • _Mes amis sont chinois._ • _Mes amies sont chinoises._ • _Ma sœur est actrice._ • _Il est suisse, elle est suisse aussi._");
H3("e) Người Việt hay sai");
T(["Câu sai", "Câu đúng", "Giải thích"], [
  ["Elle est vietnamien.", "Elle est vietnamienne.", "Tiếng Việt không có giống; tiếng Pháp bắt buộc hợp giống"],
  ["Elle est Française.", "Elle est française.", "Tính từ quốc tịch viết thường"],
  ["Ma mère est vendeure.", "Ma mère est vendeuse.", "-eur → -euse (vendeur)"],
  ["Elles sont japonaise.", "Elles sont japonaises.", "Hợp cả số nhiều"],
], W3);
H3("f) Bài tập");
EX("Bài NP4.1 (Bậc 1) Nam hay nữ?", "Lisez. C'est un homme (H), une femme (F) ou on ne sait pas (?) ?", [
  "Je suis américaine.", "Je suis belge.", "Je suis infirmier.", "Je suis vendeuse.", "Je suis journaliste.", "Je suis coréen.", "Je suis actrice.", "Je suis suisse.", "Je suis étudiante.", "Je suis médecin.",
]);
A("NP4.1", "1. F • 2. ? • 3. H • 4. F • 5. ? • 6. H • 7. F • 8. ? • 9. F • 10. ?");
EX("Bài NP4.2 (Bậc 2) Chọn dạng đúng", "Choisissez.", [
  "Sophie est (canadien / canadienne) ___ .", "Mes frères sont (espagnols / espagnoles) ___ .", "Anna est (serveur / serveuse) ___ .", "Marc et Julie sont (italiens / italiennes) ___ .", "Elle est (russe / russes) ___ .",
  "Ils sont (japonais / japonaises) ___ .", "Ma tante est (boulanger / boulangère) ___ .", "Lan et Mai sont (lycéens / lycéennes) ___ .", "Il est (pharmacien / pharmacienne) ___ .", "Elle est (instituteur / institutrice) ___ .",
]);
A("NP4.2", "1. canadienne • 2. espagnols • 3. serveuse • 4. italiens (có nam) • 5. russe • 6. japonais • 7. boulangère • 8. lycéennes • 9. pharmacien • 10. institutrice");
EX("Bài NP4.3 (Bậc 3) Viết lại câu ở giống cái", "Transformez au féminin.", [
  "Il est chinois et il est cuisinier. → Elle ___", "Il est australien et il est coiffeur. → Elle ___", "Il est allemand et il est acteur. → Elle ___", "Ils sont mexicains et ils sont étudiants. → Elles ___", "Il est suisse et il est dentiste. → Elle ___",
  "Il est indien et il est ingénieur. → Elle ___", "Il est portugais et il est avocat. → Elle ___", "Ils sont coréens et ils sont lycéens. → Elles ___", "Il est sénégalais et il est chanteur. → Elle ___", "Il est anglais et il est infirmier. → Elle ___",
]);
A("NP4.3", "1. est chinoise et elle est cuisinière • 2. est australienne et elle est coiffeuse • 3. est allemande et elle est actrice • 4. sont mexicaines et elles sont étudiantes • 5. est suisse et elle est dentiste • 6. est indienne et elle est ingénieure • 7. est portugaise et elle est avocate • 8. sont coréennes et elles sont lycéennes • 9. est sénégalaise et elle est chanteuse • 10. est anglaise et elle est infirmière");
EX("Bài NP4.4 (Bậc 4) Người nổi tiếng", "Choisissez 4 personnes célèbres (2 hommes, 2 femmes). Écrivez leur nom, nationalité et profession. Ex. : Zinédine Zidane est français, il est entraîneur de football.", ["___", "___", "___", "___"]);
A("NP4.4", "Bài mở. Kiểm tra hợp giống quốc tịch và nghề nghiệp.");

// ---- 3.5
H2("3.5 Đặt câu hỏi; giới từ với thành phố và quốc gia");
H3("a) Văn bản dẫn nhập: phỏng vấn ở quầy đăng ký");
DLG(["**L'employée :** Bonjour. Vous vous appelez comment ?", "**Ken :** Ken Sato.", "**L'employée :** Est-ce que vous êtes japonais ?", "**Ken :** Oui, je suis japonais. Je suis de Tokyo.",
  "**L'employée :** Quel est votre numéro de téléphone ?", "**Ken :** C'est le 06 45 21 33 18.", "**L'employée :** Et quelle est votre adresse ?", "**Ken :** J'habite à Lyon, 8, rue Victor Hugo.",
  "**L'employée :** Vous parlez anglais ?", "**Ken :** Oui, et un peu français. J'ai habité au Canada et aux États-Unis."]);
H3("b) Quan sát");
EX("", "", ["Tìm 3 cách khác nhau để đặt câu hỏi Có / Không.", "Khi nào dùng « quel », khi nào dùng « quelle »?", "So sánh: à Lyon, au Canada, aux États-Unis, en France."]);
H3("c) Quy tắc: ba cách hỏi Có / Không");
T(["Cách", "Ví dụ", "Mức độ"], [
  ["Ngữ điệu lên giọng cuối câu", "Vous êtes japonais ?", "Văn nói, phổ biến nhất"],
  ["Est-ce que + câu", "Est-ce que vous êtes japonais ?", "Chuẩn, dùng được mọi lúc"],
  ["Đảo ngữ (để nhận biết)", "Êtes-vous japonais ?", "Trang trọng, văn viết"],
], W3);
H3("Từ để hỏi thông tin");
T(["Từ để hỏi", "Hỏi về", "Ví dụ"], [
  ["Comment ... ?", "cách thức, tên", "Comment vous vous appelez ? / Comment vous appelez-vous ?"],
  ["Où ... ?", "nơi chốn", "Vous habitez où ? / Où est-ce que vous habitez ?"],
  ["D'où ... ?", "xuất xứ", "Vous êtes d'où ?"],
  ["Quel + danh từ giống đực", "cái gì, nào", "Quel âge avez-vous ? Quel est votre nom ?"],
  ["Quelle + danh từ giống cái", "", "Quelle est votre nationalité ? Quelle est votre adresse ?"],
  ["Quels / Quelles + số nhiều", "", "Quelles langues parlez-vous ?"],
  ["Qu'est-ce que ... ?", "cái gì", "Qu'est-ce que vous faites dans la vie ?"],
], W3);
H3("Giới từ với thành phố và quốc gia");
T(["Trường hợp", "Giới từ", "Ví dụ"], [
  ["Thành phố", "à", "à Hanoï, à Paris, à Tokyo"],
  ["Nước giống cái (thường tận cùng -e)", "en", "en France, en Chine, en Corée, en Belgique"],
  ["Nước bắt đầu bằng nguyên âm", "en", "en Italie, en Espagne, en Iran"],
  ["Nước giống đực", "au", "au Vietnam, au Japon, au Canada, au Maroc"],
  ["Nước số nhiều", "aux", "aux États-Unis, aux Philippines"],
  ["Xuất xứ (thành phố)", "de / d'", "Je suis de Huế. Il est d'Osaka."],
], W3);
P("Ngoại lệ hay gặp: _le Mexique, le Cambodge_ tận cùng -e nhưng là giống đực: _au Mexique, au Cambodge_.");
H3("d) Ví dụ");
B("_Est-ce que tu parles anglais ?_ • _Quel est ton prénom ?_ • _Quelle est ta ville ?_ • _Tu habites où ?_ • _J'habite en France, à Marseille._ • _Mes parents habitent au Vietnam._ • _Elle travaille aux États-Unis._ • _Je suis de Đà Lạt._");
H3("e) Người Việt hay sai");
T(["Câu sai", "Câu đúng", "Giải thích"], [
  ["Quel est votre nationalité ?", "Quelle est votre nationalité ?", "nationalité giống cái → quelle"],
  ["J'habite en Hanoï.", "J'habite à Hanoï.", "Thành phố dùng à"],
  ["J'habite à Vietnam.", "J'habite au Vietnam.", "Nước giống đực → au"],
  ["Comment âge avez-vous ?", "Quel âge avez-vous ?", "Hỏi tuổi dùng quel"],
  ["Est-ce que vous habitez où ?", "Où est-ce que vous habitez ? / Vous habitez où ?", "Không ghép est-ce que đầu câu với từ hỏi ở cuối"],
], W3);
H3("f) Bài tập");
EX("Bài NP5.1 (Bậc 1) Câu hỏi hay câu khẳng định?", "[AUDIO: CD1-GR-02] Écoutez. Mettez « ? » ou « . ».", ["Vous êtes français ___", "Il habite à Lyon ___", "Tu parles anglais ___", "Elle s'appelle Lan ___", "Vous travaillez ici ___", "Ils sont étudiants ___", "Tu as vingt ans ___", "On parle français ___", "Vous êtes de Hanoï ___", "Elle est professeure ___"]);
NOTE("Bản chép lời (giáo viên đọc theo ngữ điệu):", "1 ? • 2 . • 3 ? • 4 . • 5 ? • 6 . • 7 ? • 8 . • 9 ? • 10 .");
A("NP5.1", "1 ? • 2 . • 3 ? • 4 . • 5 ? • 6 . • 7 ? • 8 . • 9 ? • 10 .");
EX("Bài NP5.2 (Bậc 2) Quel, quelle, quels hay quelles?", "Complétez.", ["___ est votre nom ?", "___ est votre adresse ?", "___ âge as-tu ?", "___ langues parlez-vous ?", "___ est ta profession ?", "___ est ton numéro de téléphone ?", "___ est votre ville ?", "___ sont vos loisirs ?", "___ est ta classe ?", "___ est votre date de naissance ?"]);
A("NP5.2", "1. Quel • 2. Quelle • 3. Quel • 4. Quelles • 5. Quelle • 6. Quel • 7. Quelle • 8. Quels • 9. Quelle • 10. Quelle");
EX("Bài NP5.3 (Bậc 2) à, en, au hay aux?", "Complétez.", ["J'habite ___ Đà Nẵng.", "Paul travaille ___ Canada.", "Mes amis habitent ___ États-Unis.", "Elle étudie ___ Italie.", "Nous habitons ___ Vietnam.", "Ils sont ___ Paris.", "Tu habites ___ Belgique ?", "Mon frère travaille ___ Japon.", "Elle habite ___ Mexique.", "Vous êtes ___ Chine ?"]);
A("NP5.3", "1. à • 2. au • 3. aux • 4. en • 5. au • 6. à • 7. en • 8. au • 9. au • 10. en");
EX("Bài NP5.4 (Bậc 3) Đặt câu hỏi cho câu trả lời (dùng vous)", "Trouvez la question.", ["___ ? Je m'appelle Laura.", "___ ? J'ai trente et un ans.", "___ ? Je suis canadienne.", "___ ? J'habite à Montréal.", "___ ? Je suis photographe.", "___ ? Je parle français et anglais.", "___ ? C'est le 06 51 22 47 30.", "___ ? Oui, je suis mariée.", "___ ? C'est laura.p@mail.ca.", "___ ? Je suis de Québec."]);
A("NP5.4", "1. Comment vous appelez-vous ? • 2. Quel âge avez-vous ? • 3. Quelle est votre nationalité ? • 4. Où habitez-vous ? / Vous habitez où ? • 5. Qu'est-ce que vous faites dans la vie ? / Quelle est votre profession ? • 6. Quelles langues parlez-vous ? • 7. Quel est votre numéro de téléphone ? • 8. Est-ce que vous êtes mariée ? • 9. Quelle est votre adresse e-mail ? • 10. Vous êtes d'où ?");
EX("Bài NP5.5 (Bậc 4) Phỏng vấn bạn cùng lớp", "Préparez 8 questions différentes (tu pour [JR], vous pour [TP]). Posez-les à un camarade et notez ses réponses dans un tableau.", ["___"]);
A("NP5.5", "Bài mở. Kiểm tra: đủ 8 câu, ít nhất 2 câu dùng est-ce que, đúng quel / quelle.");
NOTE("Nguồn ngữ pháp:", "Grammaire progressive du français, Débutant: les pronoms sujets, être et avoir, les verbes en -er, le féminin des adjectifs et des noms, l'interrogation, les prépositions et les noms de pays (có corrigés); Grammaire essentielle A1; 450 exercices.");

// ================= 4. GIAO TIẾP =================
H1("4. Giao tiếp");
function dialog(title, lines, trad, qs, ak, ans) {
  H2(title); DLG(lines); H3("Bản dịch"); P("_" + trad + "_"); EX("Câu hỏi hiểu", "Répondez.", qs); A(ak, ans);
}
dialog("4.1 [TP] Đăng ký khóa học ở trung tâm tiếng Pháp", [
  "**L'employé :** Bonjour, madame. Je peux vous aider ?", "**Hoa :** Bonjour. Je voudrais m'inscrire au cours de français débutant.", "**L'employé :** Très bien. Votre nom, s'il vous plaît ?",
  "**Hoa :** Nguyen. N-G-U-Y-E-N.", "**L'employé :** Et votre prénom ?", "**Hoa :** Hoa. H-O-A.", "**L'employé :** Vous êtes vietnamienne ?", "**Hoa :** Oui, je suis de Hanoï, mais j'habite à Paris maintenant.",
  "**L'employé :** Vous avez quel âge ?", "**Hoa :** J'ai vingt-sept ans.", "**L'employé :** Qu'est-ce que vous faites dans la vie ?", "**Hoa :** Je suis infirmière. Je travaille dans un hôpital.",
  "**L'employé :** Votre numéro de téléphone ?", "**Hoa :** C'est le 06 32 15 48 27.", "**L'employé :** Parfait. Le cours commence lundi. Bonne journée, madame !", "**Hoa :** Merci, au revoir !"],
  "Nhân viên: Chào chị. Tôi có thể giúp gì ạ? • Hoa: Chào anh. Tôi muốn đăng ký lớp tiếng Pháp sơ cấp. • Nhân viên: Vâng. Xin chị cho biết họ. • Hoa: Nguyen. N-G-U-Y-E-N. • Nhân viên: Còn tên chị? • Hoa: Hoa. H-O-A. • Nhân viên: Chị là người Việt Nam phải không? • Hoa: Vâng, tôi quê Hà Nội, nhưng giờ tôi sống ở Paris. • Nhân viên: Chị bao nhiêu tuổi? • Hoa: Tôi 27 tuổi. • Nhân viên: Chị làm nghề gì? • Hoa: Tôi là y tá. Tôi làm ở bệnh viện. • Nhân viên: Số điện thoại của chị? • Hoa: Là 06 32 15 48 27. • Nhân viên: Tốt rồi. Lớp bắt đầu thứ hai. Chúc chị một ngày tốt lành! • Hoa: Cảm ơn anh, tạm biệt!",
  ["Hoa veut faire quoi ?", "Quelle est sa nationalité ?", "Où est-ce qu'elle habite maintenant ?", "Quelle est sa profession ?", "Le cours commence quel jour ?"],
  "HT 4.1", "1. Elle veut s'inscrire au cours de français débutant. • 2. Elle est vietnamienne. • 3. À Paris. • 4. Elle est infirmière. • 5. Lundi.");
dialog("4.2 [TP] Làm quen đồng nghiệp mới", [
  "**Julien :** Salut ! Tu es nouveau ? Moi, c'est Julien.", "**Minh :** Bonjour, Julien. Oui, je m'appelle Minh. Enchanté.", "**Julien :** Enchanté ! Tu es chinois ?", "**Minh :** Non, je suis vietnamien. Je suis de Huế.",
  "**Julien :** Ah, le Vietnam ! Tu travailles dans quel service ?", "**Minh :** Je suis informaticien. Je travaille avec Sophie.", "**Julien :** Moi, je suis comptable. Tu parles bien français !", "**Minh :** Merci ! J'étudie le français depuis deux ans.",
  "**Julien :** Tu habites où ?", "**Minh :** J'habite à Villeurbanne, près d'ici.", "**Julien :** Moi aussi ! Bon, à plus tard, Minh !", "**Minh :** À plus !"],
  "Julien: Chào! Bạn là người mới à? Tôi là Julien. • Minh: Chào Julien. Ừ, tôi tên Minh. Rất vui được gặp. • Julien: Rất vui được gặp! Bạn là người Trung Quốc à? • Minh: Không, tôi là người Việt, quê Huế. • Julien: À, Việt Nam! Bạn làm ở bộ phận nào? • Minh: Tôi làm tin học. Tôi làm cùng Sophie. • Julien: Tôi là kế toán. Bạn nói tiếng Pháp giỏi quá! • Minh: Cảm ơn! Tôi học tiếng Pháp được hai năm rồi. • Julien: Bạn sống ở đâu? • Minh: Tôi sống ở Villeurbanne, gần đây. • Julien: Tôi cũng vậy! Thôi, lát gặp nhé Minh! • Minh: Gặp sau nhé!",
  ["Minh est chinois ?", "Il est de quelle ville ?", "Quelle est la profession de Julien ?", "Depuis combien de temps Minh étudie le français ?", "Où habite Minh ?"],
  "HT 4.2", "1. Non, il est vietnamien. • 2. De Huế. • 3. Il est comptable. • 4. Depuis deux ans. • 5. À Villeurbanne.");
dialog("4.3 [JR] Ngày đầu ở trường quốc tế", [
  "**Léa :** Salut ! Tu es dans la classe de quatrième B ?", "**An :** Oui ! Salut. Je m'appelle An.", "**Léa :** Moi, c'est Léa. Ça s'écrit comment, ton prénom ?", "**An :** A-N. C'est un prénom vietnamien.",
  "**Léa :** Cool ! Tu as quel âge ?", "**An :** J'ai treize ans. Et toi ?", "**Léa :** Moi aussi, treize ans. Tu parles anglais ?", "**An :** Oui, je parle vietnamien, anglais et un peu français.",
  "**Léa :** Super ! Ta matière préférée, c'est quoi ?", "**An :** C'est les maths. Et toi ?", "**Léa :** Moi, j'adore le dessin. Viens, le cours commence !", "**An :** D'accord !"],
  "Léa: Chào! Bạn học lớp 8B (quatrième B) à? • An: Ừ! Chào bạn. Mình tên An. • Léa: Mình là Léa. Tên bạn viết thế nào? • An: A-N. Là tên tiếng Việt. • Léa: Hay quá! Bạn bao nhiêu tuổi? • An: Mình 13 tuổi. Còn bạn? • Léa: Mình cũng 13. Bạn nói tiếng Anh không? • An: Có, mình nói tiếng Việt, tiếng Anh và một chút tiếng Pháp. • Léa: Tuyệt! Môn bạn thích nhất là gì? • An: Là toán. Còn bạn? • Léa: Mình mê vẽ. Đi thôi, vào học rồi! • An: Ừ!",
  ["An est dans quelle classe ?", "Comment s'écrit son prénom ?", "Quel âge a Léa ?", "Quelles langues parle An ?", "Quelle est la matière préférée de Léa ?"],
  "HT 4.3", "1. En quatrième B. • 2. A-N. • 3. Treize ans. • 4. Vietnamien, anglais et un peu français. • 5. Le dessin.");
dialog("4.4 [JR] Làm quen ở trại hè", [
  "**Moniteur :** Bonjour, les jeunes ! On fait un tour de présentation. Toi, d'abord !", "**Tom :** Salut, je m'appelle Tom, j'ai quatorze ans. Je suis belge, j'habite à Bruxelles.",
  "**Moniteur :** Merci, Tom. Et toi ?", "**Mai :** Bonjour ! Je m'appelle Mai. J'ai quinze ans. Je suis vietnamienne, mais j'habite en France, à Lille.",
  "**Tom :** Tu es au lycée ?", "**Mai :** Oui, je suis en seconde. Et toi ?", "**Tom :** Moi, je suis en troisième. Tu aimes le sport ?", "**Mai :** Oui, j'adore la natation. Et toi ?",
  "**Tom :** Moi, je joue au football.", "**Moniteur :** Très bien ! Bienvenue à tous !"],
  "Huấn luyện viên: Chào các em! Chúng ta giới thiệu một vòng nhé. Em trước! • Tom: Chào, mình là Tom, 14 tuổi. Mình là người Bỉ, sống ở Brussels. • Huấn luyện viên: Cảm ơn Tom. Còn em? • Mai: Chào mọi người! Mình tên Mai, 15 tuổi. Mình là người Việt, nhưng sống ở Pháp, ở Lille. • Tom: Bạn học cấp ba à? • Mai: Ừ, mình học lớp 10 (seconde). Còn bạn? • Tom: Mình học lớp 9 (troisième). Bạn thích thể thao không? • Mai: Có, mình rất thích bơi. Còn bạn? • Tom: Mình chơi bóng đá. • Huấn luyện viên: Tốt lắm! Chào mừng tất cả các em!",
  ["Tom a quel âge ?", "Quelle est la nationalité de Tom ?", "Où habite Mai ?", "Mai est dans quelle classe ?", "Quel sport aime Mai ?"],
  "HT 4.4", "1. Quatorze ans. • 2. Il est belge. • 3. En France, à Lille. • 4. En seconde. • 5. La natation.");

H2("4.5 Mẫu câu chức năng");
T(["Chức năng", "Lịch sự (vous)", "Thân mật (tu)"], [
  ["Chào", "Bonjour, monsieur / madame.", "Salut ! / Coucou !"],
  ["Hỏi thăm", "Comment allez-vous ?", "Ça va ?"],
  ["Hỏi tên", "Comment vous appelez-vous ?", "Tu t'appelles comment ?"],
  ["Giới thiệu mình", "Je m'appelle ... / Je suis ...", "Moi, c'est ..."],
  ["Giới thiệu người khác", "Je vous présente Madame Leroy.", "Voici Léo, c'est mon ami."],
  ["Đáp lời giới thiệu", "Enchanté(e). / Ravi(e) de vous rencontrer.", "Salut ! / Enchanté(e) !"],
  ["Hỏi tuổi", "Quel âge avez-vous ?", "Tu as quel âge ?"],
  ["Hỏi quốc tịch, xuất xứ", "Quelle est votre nationalité ? Vous êtes d'où ?", "Tu es d'où ?"],
  ["Hỏi nơi ở", "Où habitez-vous ?", "Tu habites où ?"],
  ["Hỏi nghề / lớp", "Qu'est-ce que vous faites dans la vie ?", "Tu fais quoi ? / Tu es en quelle classe ?"],
  ["Hỏi ngôn ngữ", "Quelles langues parlez-vous ?", "Tu parles quelles langues ?"],
  ["Hỏi số điện thoại", "Quel est votre numéro de téléphone ?", "C'est quoi, ton numéro ?"],
  ["Hỏi email", "Quelle est votre adresse e-mail ?", "Tu as un mail ?"],
  ["Nhờ đánh vần", "Vous pouvez épeler, s'il vous plaît ?", "Ça s'écrit comment ?"],
  ["Không hiểu", "Pardon, je ne comprends pas.", "Quoi ? / Pardon ?"],
  ["Nhờ nhắc lại", "Vous pouvez répéter, s'il vous plaît ?", "Tu peux répéter ?"],
  ["Nhờ nói chậm", "Vous pouvez parler plus lentement ?", "Plus lentement, s'il te plaît."],
  ["Cảm ơn / đáp", "Merci beaucoup. / Je vous en prie.", "Merci ! / De rien !"],
  ["Tạm biệt", "Au revoir, bonne journée !", "Salut ! À plus ! À demain !"],
  ["Hẹn gặp", "À bientôt.", "À tout à l'heure !"],
], W3);

H2("4.6 Đóng vai");
T(["Tình huống", "Thẻ vai A", "Thẻ vai B"], [
  ["1. [TP] Quầy lễ tân khách sạn", "Bạn là lễ tân. Chào khách, hỏi tên (nhờ đánh vần), quốc tịch, số điện thoại, email. Chúc khách một ngày tốt lành.", "Bạn là khách du lịch. Trả lời câu hỏi (dùng thông tin thật hoặc tưởng tượng). Hỏi lại một lần khi không hiểu."],
  ["2. [TP] [JR] Gặp người mới ở bữa tiệc", "Chào, tự giới thiệu (tên, quốc tịch, nghề hoặc lớp). Hỏi 4 câu về người kia.", "Trả lời, rồi hỏi lại 3 câu. Kết thúc bằng một lời chào tạm biệt."],
  ["3. [JR] Bạn trao đổi thư (correspondant) gọi video lần đầu", "Bạn là học sinh Pháp. Hỏi tên, tuổi, lớp, ngôn ngữ, môn học yêu thích.", "Bạn là học sinh Việt Nam. Trả lời và hỏi lại về thành phố, lớp của bạn Pháp."],
], W3);
NOTE("Nguồn:", "Communication progressive du français A1 (Saluer, Se présenter, Présenter quelqu'un, Demander des informations personnelles); L'Atelier A1, Unité 1.");

// ================= 5. NGỮ ÂM =================
H1("5. Ngữ âm và chính tả");
H2("5.1 Phụ âm cuối câm và liaison bắt buộc");
H3("Mô tả");
B("Hầu hết phụ âm ở **cuối từ không đọc**: _Paris, français, petit, ils parlent, vous_. Người Việt quen đọc rõ phụ âm cuối như tiếng Anh, cần bỏ thói quen này.");
B("Bốn phụ âm cuối **thường được đọc**: **C, R, F, L** (mẹo nhớ: _CaReFuL_): _avec, bonjour, neuf, il_. Ngoại lệ: đuôi **-er** của động từ không đọc r (_parler_ [paʁle]).");
B("**Liaison** (nối âm): phụ âm cuối câm được đọc và nối sang từ sau khi từ sau bắt đầu bằng nguyên âm hoặc h câm. s, x đọc thành [z]; t, d đọc [t]; n đọc [n].");
T(["Liaison bắt buộc", "Ví dụ"], [
  ["Đại từ + động từ", "vous‿êtes [vuz‿ɛt] • nous‿avons • ils‿ont [ilz‿ɔ̃] • elles‿habitent"],
  ["Mạo từ / số + danh từ", "les‿amis • un‿étudiant [œ̃n‿etydjɑ̃] • deux‿ans • trois‿enfants"],
  ["Từ ngắn cố định", "C'est‿un... • Comment‿allez-vous ?"],
  ["Không bao giờ liaison", "sau et (Paul et | Anne) • trước h bật (les | héros)"],
], W2);
H3("20 từ luyện (gạch chữ không đọc)");
P("Paris • français • anglais • japonais • vous • nous • ils parlent • petit • grand • étudiant • avec • bonjour • neuf • il • sept • six (đứng một mình) • chez • et • les • salut");
H3("Cặp tối thiểu");
T(["Không liaison", "Có liaison"], [
  ["ils sont [il sɔ̃] (họ là)", "ils‿ont [ilz‿ɔ̃] (họ có)"], ["elles sont", "elles‿ont"], ["nous savons", "nous‿avons"], ["deux sœurs", "deux‿heures"], ["les cartes", "les‿amis"],
  ["un Canadien", "un‿Italien"], ["trois garçons", "trois‿enfants"], ["vous venez", "vous‿êtes"], ["six livres [si]", "six‿ans [siz]"], ["dix filles [di]", "dix‿amis [diz]"],
], W2);
EX("Bài NA1 (nghe phân biệt) « ils sont » hay « ils ont »?", "[AUDIO: CD1-PHON-01] Écoutez et cochez.", ["___", "___", "___", "___", "___", "___", "___", "___", "___", "___"]);
NOTE("Bản chép lời:", "1. Ils ont vingt ans. • 2. Ils sont français. • 3. Elles ont un chat. • 4. Elles sont étudiantes. • 5. Ils ont des amis. • 6. Ils sont ici. • 7. Elles sont belges. • 8. Ils ont un appartement. • 9. Elles ont quinze ans. • 10. Ils sont contents.");
A("NA1", "1. ont • 2. sont • 3. ont • 4. sont • 5. ont • 6. sont • 7. sont • 8. ont • 9. ont • 10. sont");

H2("5.2 Ngữ điệu câu hỏi và câu khẳng định");
B("Câu khẳng định: giọng **xuống** ở cuối. _Vous êtes français._ ↘");
B("Câu hỏi Có / Không (không có từ để hỏi): giọng **lên** ở cuối. _Vous êtes français ?_ ↗");
B("Câu hỏi có từ để hỏi đứng đầu: giọng bắt đầu cao rồi **xuống**. _Où habitez-vous ?_ ↘");
B("Trọng âm tiếng Pháp rơi vào **âm tiết cuối của nhóm từ**, không nhấn từng từ như tiếng Việt: _Je m'appelle Ma**rie**. J'habite à Pa**ris**._");
P("**5 câu luyện:** _Tu es étudiant. / Tu es étudiant ?_ • _Elle habite ici. / Elle habite ici ?_ • _Vous parlez anglais ?_ • _Comment tu t'appelles ?_ • _Bonjour, je m'appelle Lan, je suis vietnamienne._");

H2("5.3 Chính tả và câu đọc nhanh");
H3("Dictée [AUDIO: CD1-PHON-02] (giáo viên đọc 3 lần: đọc cả bài, đọc từng nhóm, đọc lại)");
P("_Bonjour ! Je m'appelle Hélène et j'ai vingt-cinq ans. Je suis française, mais j'habite au Vietnam, à Hanoï. Je suis professeure de français. Mes amis sont vietnamiens. Ils ont un petit restaurant. Nous parlons français et vietnamien. Vous êtes étudiants ? Vous habitez où ?_ (51 từ)");
P("Điểm cần chú ý: é, è trong Hélène • vingt-cinq có gạch nối • française (giống cái) • au Vietnam, à Hanoï • ils‿ont • professeure.");
H3("Câu đọc nhanh (virelangue)");
P("_Les amis anglais habitent avec les enfants italiens._ (luyện liaison) • _Six cent six saucisses._ (luyện [s])");
NOTE("Nguồn:", "Phonétique essentielle du français (les consonnes finales, la liaison, l'intonation).");

// ================= 6. ĐỌC HIỂU =================
H1("6. Đọc hiểu theo chủ đề");
H2("6.1 Hồ sơ thành viên câu lạc bộ ngôn ngữ « Tandem »");
P("_**Profil n° 1:** Je m'appelle Clara, j'ai vingt-quatre ans. Je suis française et j'habite à Hanoï depuis un an. Je travaille dans une école internationale. Je parle français, anglais et un peu vietnamien. Je cherche un ou une partenaire pour parler vietnamien le samedi matin._");
P("_**Profil n° 2:** Salut ! Moi, c'est Duc. J'ai trente ans, je suis vietnamien. Je suis ingénieur. Je parle vietnamien et anglais. J'étudie le français pour travailler au Canada. Je suis libre le samedi et le dimanche._");
EX("Questions", "Répondez ou cochez.", [
  "Clara est de quelle nationalité ?", "Depuis combien de temps elle habite à Hanoï ?", "Où travaille Clara ? A. Dans un hôpital  B. Dans une école  C. Dans une banque",
  "Quelle langue Clara veut pratiquer ?", "Quelle est la profession de Duc ?", "Pourquoi Duc étudie le français ?", "Clara et Duc peuvent se rencontrer quel jour ? Pourquoi ?",
]);
A("ĐH 6.1", "1. Française. • 2. Depuis un an. • 3. B • 4. Le vietnamien. • 5. Il est ingénieur. • 6. Pour travailler au Canada. • 7. Le samedi: Clara cherche un partenaire le samedi matin et Duc est libre le samedi.");
H2("6.2 [TP] Email gửi gia đình nhận nuôi (famille d'accueil)");
P("_**De:** thao.le@mail.vn  **À:** famille.durand@mail.fr  **Objet:** Présentation_");
P("_Chère famille Durand, je m'appelle Le Thi Thao. J'ai vingt et un ans et je suis vietnamienne. J'habite à Hô Chi Minh-Ville avec mes parents. Je suis étudiante en tourisme. Je parle vietnamien, anglais et un peu français. J'aime la cuisine, la musique et la photo. J'arrive à Montpellier le 3 septembre pour un cours de français de trois mois. Mon numéro de téléphone est le 09 08 41 27 65. Merci beaucoup et à bientôt ! Thao_");
EX("Questions", "Répondez.", [
  "Qui écrit le message ?", "Quel âge a Thao ?", "Avec qui elle habite au Vietnam ?", "Qu'est-ce qu'elle étudie ?", "Elle aime quoi ? (2 choses)", "Elle arrive à Montpellier quand ?", "Le cours de français dure combien de temps ?",
]);
A("ĐH 6.2 [TP]", "1. Le Thi Thao, une étudiante vietnamienne. • 2. Vingt et un ans. • 3. Avec ses parents. • 4. Le tourisme. • 5. Deux parmi: la cuisine, la musique, la photo. • 6. Le 3 septembre. • 7. Trois mois.");
H2("6.2 [JR] Email gửi bạn trao đổi thư (correspondant)");
P("_**De:** bao.ng@mail.vn  **À:** lucas.martin@mail.fr  **Objet:** Salut Lucas !_");
P("_Salut Lucas ! Je m'appelle Bao, je suis ton nouveau correspondant. J'ai treize ans et je suis vietnamien. J'habite à Huế, une belle ville au centre du Vietnam. Je suis en quatrième au collège Quoc Hoc. Ma matière préférée, c'est l'anglais, mais je n'aime pas beaucoup l'histoire. Je parle vietnamien et anglais, et j'étudie le français depuis un an. J'adore le basket et les jeux vidéo. Et toi, tu as quel âge ? Tu aimes quel sport ? Réponds-moi vite ! Bao_");
EX("Questions", "Répondez ou cochez.", [
  "Bao écrit à Lucas pourquoi ? A. Pour l'inviter  B. Pour se présenter  C. Pour le remercier", "Où se trouve Huế ?", "Bao est dans quelle classe ?", "Quelle matière Bao n'aime pas beaucoup ?", "Depuis quand il étudie le français ?", "Quels sont ses loisirs ?", "Bao pose quelles questions à Lucas ?",
]);
A("ĐH 6.2 [JR]", "1. B • 2. Au centre du Vietnam. • 3. En quatrième. • 4. L'histoire. • 5. Depuis un an. • 6. Le basket et les jeux vidéo. • 7. Tu as quel âge ? Tu aimes quel sport ?");
// ================= 7. LUYỆN DẠNG ĐỀ =================
H1("7. Luyện dạng đề DELF A1");
// ---- 7.1 PO1
H2("7.1 Trọng tâm 1: Production orale, phần 1 (Entretien dirigé)");
H3("a) Đề yêu cầu gì?");
P("**Lời dẫn trong đề:** _Vous répondez aux questions de l'examinateur sur vous, votre famille, vos goûts ou vos activités._ (Bạn trả lời các câu hỏi của giám khảo về bản thân, gia đình, sở thích hoặc hoạt động của bạn.)");
B("Thời lượng khoảng **1 phút**, **không có thời gian chuẩn bị**. Đây là phần mở đầu của bài thi Nói.");
B("Giám khảo hỏi những câu đơn giản, nói chậm, có thể nhắc lại. Thí sinh trả lời thành câu, không cần dài.");
B("Câu hỏi thường gặp: tên và đánh vần, tuổi, quốc tịch, nơi ở, nghề hoặc trường lớp, gia đình, sở thích, ngôn ngữ, lý do học tiếng Pháp.");
H3("b) Tiêu chí chấm (theo lưới chấm chính thức, cần đối chiếu bản hiện hành)");
T(["Tiêu chí", "Giám khảo kiểm tra"], [
  ["Hiểu và trả lời đúng câu hỏi", "Thí sinh hiểu câu hỏi đơn giản về bản thân và trả lời phù hợp, có thể xin nhắc lại"],
  ["Giới thiệu bản thân", "Nói được tên, tuổi, quốc tịch, nơi ở, nghề hoặc lớp, sở thích bằng câu đơn giản"],
  ["Từ vựng (toàn bài Nói)", "Có đủ từ cơ bản cho tình huống"],
  ["Ngữ pháp (toàn bài Nói)", "Dùng đúng một số cấu trúc đơn giản đã học (être, avoir, động từ -er, hợp giống)"],
  ["Phát âm (toàn bài Nói)", "Phát âm đủ rõ để người nghe hiểu được"],
], W2);
NOTE("[CẦN KIỂM TRA]", "điểm số chính xác từng tiêu chí: giáo viên đối chiếu lưới chấm trong tài liệu giám khảo của đề mẫu A1 hiện hành (delfdalf.fr, Sujet démo A1 TP) trước khi in.");
H3("c) Chiến lược");
const st1 = newList();
["Bước vào phòng: chào trước, dùng vous. _Bonjour, madame / monsieur._", "Trả lời bằng câu trọn vẹn có động từ, không chỉ một từ: _J'ai vingt ans._ thay vì _Vingt._", "Mỗi câu hỏi nói 1 đến 2 câu. Thêm một chi tiết nhỏ nếu có thể: _J'habite à Hanoï, dans le quartier de Ba Đình._", "Đánh vần chậm, rõ, nhóm theo âm tiết; chuẩn bị trước cách đánh vần họ tên mình.",
 "Không hiểu: nói _Pardon, vous pouvez répéter ?_ Không bị trừ điểm khi xin nhắc lại.", "Nghe kỹ động từ trong câu hỏi để dùng lại: _Où habitez-vous ?_ → _J'habite..._", "Đừng học thuộc một đoạn dài rồi đọc một mạch: giám khảo sẽ hỏi chen câu khác.", "Nhìn giám khảo, nói to vừa phải, mỉm cười. Sai thì tự sửa: _Je suis... pardon, j'ai vingt ans._"].forEach(s => N(s, st1));
H3("d) Bộ câu hỏi 1 [TP] (vous)");
const q1 = newList();
["Bonjour. Comment vous appelez-vous ?", "Vous pouvez épeler votre nom, s'il vous plaît ?", "Quel âge avez-vous ?", "Quelle est votre nationalité ?", "Où habitez-vous ?", "Qu'est-ce que vous faites dans la vie ?", "Où travaillez-vous ?", "Quelles langues parlez-vous ?", "Pourquoi est-ce que vous apprenez le français ?", "Qu'est-ce que vous aimez faire le week-end ?"].forEach(s => N(s, q1));
H3("Bộ câu hỏi 2 [JR] (giám khảo dùng tu)");
const q2 = newList();
["Bonjour ! Tu t'appelles comment ?", "Ça s'écrit comment, ton prénom ?", "Tu as quel âge ?", "Tu es de quelle nationalité ?", "Tu habites où ?", "Tu es en quelle classe ?", "Comment s'appelle ton collège / ton lycée ?", "Quelle est ta matière préférée ?", "Tu parles quelles langues ?", "Qu'est-ce que tu aimes faire après l'école ?"].forEach(s => N(s, q2));
H3("Bộ câu hỏi 3 (câu hỏi bất ngờ, trộn)");
const q3 = newList();
["Vous êtes d'où ? / Tu viens d'où ?", "Vous habitez seul ou avec votre famille ?", "Votre ville est grande ou petite ?", "Vous avez des frères et sœurs ?", "Vous parlez anglais ?", "Quel est votre numéro de téléphone ?", "Vous avez une adresse e-mail ? Vous pouvez épeler ?", "Vous étudiez le français depuis combien de temps ?", "Vous aimez le sport ?", "Vous connaissez la France ?"].forEach(s => N(s, q3));
NOTE("Ghi chú giáo viên:", "các câu về gia đình, sở thích, thời gian sẽ học kỹ ở Chủ đề 2, 3, 7. Ở chủ đề này, học viên chỉ cần trả lời được bằng mẫu câu đơn giản: _Oui, j'ai un frère. / Oui, j'aime le football._ Luyện cặp đôi: một người làm giám khảo dùng bảng câu hỏi, một người trả lời 1 phút, rồi đổi vai. Lần sau giám khảo bốc ngẫu nhiên 6 câu từ cả ba bộ.");
H3("e) Bài nói mẫu đạt điểm cao [TP] (chép lời)");
DLG(["**Examinateur :** Bonjour. Comment vous appelez-vous ?", "**Candidate :** Bonjour, madame. Je m'appelle Pham Thu Trang.", "**Examinateur :** Vous pouvez épeler votre prénom ?", "**Candidate :** Oui. T-R-A-N-G. Trang.",
  "**Examinateur :** Quel âge avez-vous ?", "**Candidate :** J'ai vingt-neuf ans.", "**Examinateur :** Où habitez-vous ?", "**Candidate :** J'habite à Hanoï, dans le quartier de Đống Đa, avec mon mari.",
  "**Examinateur :** Qu'est-ce que vous faites dans la vie ?", "**Candidate :** Je suis comptable. Je travaille dans une entreprise française.", "**Examinateur :** Pourquoi est-ce que vous apprenez le français ?", "**Candidate :** Pardon, vous pouvez répéter, s'il vous plaît ?",
  "**Examinateur :** Pourquoi... vous apprenez le français ?", "**Candidate :** Ah ! Parce que je travaille avec des Français. Et j'aime beaucoup la France."]);
P("**Vì sao đạt:** trả lời thành câu, đúng động từ (j'ai, j'habite, je suis, je travaille), thêm chi tiết nhỏ, xin nhắc lại đúng cách khi chưa hiểu.");
H3("f) Bài nói trung bình [JR], có sửa");
T(["Thí sinh nói", "Vấn đề", "Nên nói"], [
  ["Minh.", "Chỉ một từ", "Je m'appelle Minh."],
  ["Je suis quatorze ans.", "Tuổi dùng avoir", "J'ai quatorze ans."],
  ["Je habite Đà Nẵng.", "Lược âm, thiếu giới từ", "J'habite à Đà Nẵng."],
  ["Je suis troisième.", "Thiếu en", "Je suis en troisième."],
  ["Ma matière préférée est maths.", "Thiếu mạo từ", "Ma matière préférée, c'est les maths."],
  ["(im lặng khi không hiểu)", "Mất điểm hiểu câu hỏi", "Pardon, tu peux répéter ?"],
], W3);
H3("g) Câu nối và câu cứu nguy");
P("_et • mais • aussi • parce que • alors • euh... • Pardon ? • Vous pouvez répéter, s'il vous plaît ? • Je ne comprends pas le mot « ... ». • Comment on dit « ... » en français ? • Un moment, s'il vous plaît._");

// ---- 7.2 PE1
H2("7.2 Trọng tâm 2: Production écrite, bài 1 (Remplir une fiche)");
H3("a) Đề yêu cầu gì?");
B("Thí sinh đọc một tình huống ngắn và điền vào một mẫu phiếu (đăng ký, đặt chỗ, thẻ thành viên...).");
B("Các mục gồm thông tin cá nhân (họ, tên, quốc tịch, địa chỉ...) và một vài mục cần câu trả lời ngắn liên quan đến tình huống (sở thích, lý do, lựa chọn).");
B("Bài 1 thường được làm trong cùng 30 phút với bài 2 (viết tin nhắn). Dành khoảng 10 phút cho bài 1.");
NOTE("[CẦN KIỂM TRA]", "số mục cần điền và điểm từng mục: đối chiếu đề mẫu A1 hiện hành và tài liệu người chấm.");
H3("b) Chiến lược");
const st2 = newList();
["Đọc kỹ tình huống: bạn là ai, đăng ký cái gì. Mọi câu trả lời phải hợp với tình huống.", "Viết **họ bằng chữ in hoa**, tên viết hoa chữ đầu: NGUYEN Lan.", "Quốc tịch hợp giống với bản thân: nữ viết _vietnamienne_.", "Ngày tháng viết dạng số Pháp: ngày/tháng/năm (05/09/2008).",
 "Địa chỉ viết theo thứ tự Pháp: số nhà, tên đường, mã bưu chính, thành phố.", "Mục « Pourquoi ? / Vos motivations » viết một câu ngắn có động từ: _Je voudrais parler avec des Français._", "Không để trống mục nào. Không biết thì viết thông tin hợp lý tưởng tượng.", "Viết dễ đọc. Kiểm tra lại dấu (é, è, ç)."].forEach(s => N(s, st2));
function fiche(title, consigne, rows) {
  H3(title); P("**Đề:** _" + consigne + "_");
  T(["Mục", "Điền thông tin"], rows.map(r => [r, ""]), W2);
}
fiche("Phiếu 1 [TP]: Đăng ký khóa học tiếng Pháp", "Vous habitez à Lyon. Vous voulez suivre un cours de français à l'Institut Langues & Culture. Vous complétez la fiche d'inscription.", ["Nom", "Prénom", "Nationalité", "Date de naissance", "Adresse à Lyon", "Téléphone", "Profession", "Langues parlées", "Cours choisi: le matin / le soir / le samedi (entourez)", "Pourquoi voulez-vous apprendre le français ?"]);
fiche("Phiếu 2 [TP]: Làm thẻ thư viện", "Vous êtes à Bordeaux pour six mois. Vous voulez une carte de la bibliothèque municipale. Vous remplissez le formulaire.", ["Nom", "Prénom", "Sexe : F / M", "Nationalité", "Adresse", "Courriel", "Profession", "Type de documents préférés (livres, films, musique...)", "Langue des documents", "Jours de visite à la bibliothèque"]);
fiche("Phiếu 3 [JR]: Câu lạc bộ ở trường", "Tu es dans un collège français. Tu veux t'inscrire au club de théâtre. Tu complètes la fiche.", ["Nom", "Prénom", "Âge", "Classe", "Nationalité", "Adresse e-mail", "Langues parlées", "Tes loisirs", "Jours libres pour le club", "Pourquoi tu veux faire du théâtre ?"]);
fiche("Phiếu 4 [JR]: Trại hè", "Tu veux participer à une colonie de vacances à la mer en juillet. Tu remplis la fiche d'inscription.", ["Nom", "Prénom", "Date de naissance", "Nationalité", "Ville", "Téléphone des parents", "Sports pratiqués", "Activité préférée: voile / plongée / tennis (entourez)", "Nourriture que tu n'aimes pas", "Pourquoi tu veux participer ?"]);
H3("c) Bài mẫu Phiếu 1 và bài có lỗi được sửa");
T(["Mục", "Bài mẫu tốt", "Bài có lỗi → sửa"], [
  ["Nom", "TRAN", "tran → TRAN (họ viết in hoa)"],
  ["Prénom", "Mai", "Mai"],
  ["Nationalité", "vietnamienne", "Vietnam → vietnamienne (viết quốc tịch, không phải tên nước)"],
  ["Date de naissance", "14/03/1998", "1998/03/14 → 14/03/1998"],
  ["Adresse à Lyon", "12, rue de la République, 69002 Lyon", "Lyon → thiếu số nhà và tên đường"],
  ["Téléphone", "06 74 21 33 58", "đúng"],
  ["Profession", "infirmière", "infirmier → infirmière (hợp giống)"],
  ["Langues parlées", "vietnamien, anglais", "Vietnamien, Anglais → viết thường"],
  ["Cours choisi", "le soir", "(không khoanh) → không để trống"],
  ["Pourquoi ?", "Je travaille dans un hôpital à Lyon et je voudrais parler avec les patients.", "pour travail → câu không có động từ, chưa rõ nghĩa"],
], W3);
P("**Đáp án gợi ý Phiếu 2, 3, 4:** bài mở. Chấm theo: đủ mục, thông tin hợp lý và hợp tình huống, quốc tịch và nghề hợp giống, mục cuối là một câu có động từ.");

// ---- 7.3 CO
H2("7.3 Kỹ năng phụ: Compréhension de l'oral (message sur répondeur)");
P("**Lời dẫn:** _Vous allez entendre un message. Vous avez 30 secondes pour lire les questions. Puis vous écoutez une première fois. Vous avez 30 secondes pour répondre. Vous écoutez une deuxième fois. Vous avez 30 secondes pour compléter vos réponses._");
P("**Chiến lược:** đọc câu hỏi trước, gạch chân từ hỏi (qui, quand, où, à quelle heure, quel numéro). Lần nghe 1 khoanh đáp án chắc chắn, lần 2 kiểm tra và điền số.");
function co(title, code, note, script, qs, ak, ans) {
  H3(title); P("[AUDIO: " + code + "] " + note); EX("", "Répondez aux questions.", qs);
  NOTE("Bản chép lời:", "_" + script + "_"); A(ak, ans);
}
co("Bài nghe 1 [TP]", "CD1-CO-01", "1 giọng nữ, tốc độ chậm vừa, nghe 2 lần, nghỉ 30 giây giữa hai lần.",
  "Bonjour, c'est Sophie Martin, de l'école Bonjour Paris. Votre cours de français commence lundi 12 septembre, à 18 heures, dans la salle 14. Votre professeur s'appelle Monsieur Dubois. Apportez une photo pour votre carte d'étudiant. Pour plus d'informations, appelez le 01 45 32 18 60. Merci et à lundi !",
  ["Qui laisse ce message ? A. Un étudiant  B. Une personne de l'école  C. Le professeur", "Le cours commence quel jour ?", "À quelle heure ?", "Dans quelle salle ?", "Qu'est-ce que vous devez apporter ? [HÌNH: A. ảnh thẻ  B. từ điển  C. bút]", "Quel est le numéro de téléphone de l'école ?"],
  "CO1", "1. B (giải thích: « c'est Sophie Martin, de l'école »; A sai vì người gọi không học; C sai vì giáo viên tên là M. Dubois) • 2. Lundi 12 septembre • 3. 18 heures • 4. Salle 14 (bẫy: 12 là ngày) • 5. A • 6. 01 45 32 18 60");
co("Bài nghe 2 [TP]", "CD1-CO-02", "1 giọng nam, nghe 2 lần.",
  "Bonjour madame Lefèvre, ici Paul Garnier, de l'hôtel du Parc. Vous arrivez vendredi soir, c'est bien ça ? Votre chambre est la chambre 25, au deuxième étage. Le petit-déjeuner est de 7 heures à 10 heures. Pour confirmer, pouvez-vous nous envoyer un e-mail à reservation@hotelduparc.fr ? Merci, bonne journée !",
  ["Paul Garnier travaille où ? A. Dans un restaurant  B. Dans un hôtel  C. Dans une école", "Madame Lefèvre arrive quel jour ?", "Quel est le numéro de la chambre ?", "Le petit-déjeuner commence à quelle heure ?", "Que doit faire madame Lefèvre ? A. Téléphoner  B. Envoyer un e-mail  C. Venir à l'hôtel"],
  "CO2", "1. B • 2. Vendredi (soir) • 3. 25 • 4. 7 heures (bẫy: 10 heures là giờ kết thúc) • 5. B");
co("Bài nghe 3 [JR]", "CD1-CO-03", "1 giọng thiếu niên nam, thân mật, nghe 2 lần.",
  "Salut Minh, c'est Léo ! Le club de foot, c'est mercredi après-midi, à 14 heures, au gymnase du collège. Apporte ton t-shirt bleu et une bouteille d'eau ! Il y a aussi Hugo et Sarah. Si tu as une question, mon numéro, c'est le 06 23 41 15 52. À mercredi !",
  ["Le club de foot, c'est quel jour ?", "À quelle heure ?", "Où ? A. Au parc  B. Au collège  C. Chez Léo", "Qu'est-ce que Minh doit apporter ? (2 choses)", "Quel est le numéro de Léo ?"],
  "CO3", "1. Mercredi • 2. 14 heures • 3. B (« au gymnase du collège ») • 4. Un t-shirt bleu et une bouteille d'eau • 5. 06 23 41 15 52");

// ================= 8. ÔN LẠI =================
H1("8. Ôn lại");
P("Đây là chủ đề đầu tiên nên chưa có phần ôn kiến thức cũ. Học viên **làm lại bài Kiểm tra đầu vào (mục 1.3)** mà không xem đáp án, rồi so sánh với lần đầu. Giáo viên ghi nhận những câu vẫn sai để đưa vào phần Ôn lại của Chủ đề 2.");

// ================= 9. KIỂM TRA =================
H1("9. Bài kiểm tra cuối chủ đề (25 điểm, 25 phút)");
EX("Phần A. Từ vựng (5 điểm, 0,5 điểm/câu) Viết số hoặc từ", "", ["17 = ___", "41 = ___", "60 = ___", "Il est japonais. Elle est ___ .", "Il est vendeur. Elle est ___ .", "Lời chào buổi tối: ___", "Tạm biệt, mai gặp: ___", "Hỏi lại lịch sự, xin người ta nhắc lại: ___", "Quốc gia của người « allemand »: ___", "Người làm việc ở bệnh viện, chăm sóc bệnh nhân (nữ): ___"]);
A("KT A", "1. dix-sept • 2. quarante et un • 3. soixante • 4. japonaise • 5. vendeuse • 6. Bonsoir • 7. À demain • 8. Pardon, vous pouvez répéter ? • 9. l'Allemagne • 10. une infirmière");
EX("Phần B. Ngữ pháp (8 điểm, 1 điểm/câu)", "Complétez.", ["Nous ___ (être) étudiants.", "Elle ___ (avoir) quinze ans.", "Vous ___ (s'appeler) comment ?", "Ils ___ (habiter) ___ Canada.", "Tu ___ (parler) espagnol ?", "___ est votre adresse ?", "J'habite ___ Đà Lạt.", "Marie et Paul ? ___ sont belges."]);
A("KT B", "1. sommes • 2. a • 3. vous appelez • 4. habitent / au • 5. parles • 6. Quelle • 7. à • 8. Ils");
H3("Phần C. Đọc (5 điểm)");
P("_Bonjour ! Je m'appelle Karim, j'ai trente-deux ans. Je suis marocain, mais j'habite en France, à Toulouse. Je suis cuisinier dans un restaurant italien. Je parle arabe, français et un peu anglais. J'aime le football et la musique._");
EX("", "Vrai ou faux ? Corrigez si c'est faux.", ["Karim a vingt-trois ans.", "Il est marocain.", "Il habite au Maroc.", "Il travaille dans un restaurant.", "Il parle trois langues."]);
A("KT C", "1. Faux, il a trente-deux ans. • 2. Vrai • 3. Faux, il habite en France (à Toulouse). • 4. Vrai • 5. Vrai");
H3("Phần D. Nghe (4 điểm) [AUDIO: CD1-TEST-01]");
EX("", "Écoutez deux fois et complétez la fiche.", ["Nom: ___", "Nationalité: ___", "Âge: ___", "Téléphone: ___"]);
NOTE("Bản chép lời:", "_Bonjour, je m'appelle Lucie Moreau, M-O-R-E-A-U. Je suis canadienne, j'ai vingt-six ans. Mon numéro, c'est le 06 15 44 29 37._");
A("KT D", "1. MOREAU • 2. canadienne • 3. 26 ans • 4. 06 15 44 29 37");
H3("Phần E. Viết (3 điểm)");
P("_Vous vous inscrivez à un club de sport. Complétez: Nom • Prénom • Nationalité • Âge • Ville • Profession ou classe._ (0,5 điểm/mục)");
A("KT E", "Bài mở. 0,5 điểm mỗi mục đúng, hợp giống, đúng hình thức.");
P("**Thang đánh giá:** 22 đến 25: rất tốt • 17 đến 21: tốt, ôn lại câu sai • 12 đến 16: cần ôn lại mục ngữ pháp liên quan • dưới 12: học lại chủ đề trước khi sang Chủ đề 2.");

// ================= 10. TỰ ĐÁNH GIÁ =================
H1("10. Tự đánh giá");
T(["Je peux... (Tôi có thể...)", "😊 Tốt", "😐 Tạm", "😟 Chưa"], [
  ["saluer et prendre congé (chào, tạm biệt)", "", "", ""], ["dire mon nom et l'épeler", "", "", ""], ["dire mon âge, ma nationalité, ma ville", "", "", ""], ["parler de ma profession ou de ma classe", "", "", ""],
  ["compter de 0 à 69 et dire un numéro de téléphone", "", "", ""], ["poser des questions sur l'identité de quelqu'un", "", "", ""], ["remplir une fiche avec mes informations", "", "", ""], ["demander de répéter quand je ne comprends pas", "", "", ""],
], [4826, 1400, 1400, 1400]);

// ================= 11. FICHE MÉMO =================
H1("11. Phiếu tổng kết (Fiche mémo)");
T(["Cần nhớ", "Nội dung"], [
  ["Chào", "Bonjour • Bonsoir • Salut • Au revoir • À bientôt • Enchanté(e)"],
  ["Động từ", "être: suis, es, est, sommes, êtes, sont • avoir: ai, as, a, avons, avez, ont • s'appeler: m'appelle, t'appelles, s'appelle, nous appelons, vous appelez, s'appellent • -er: -e, -es, -e, -ons, -ez, -ent"],
  ["Tuổi", "J'ai ... ans (avoir!)"],
  ["Nghề", "Je suis + nghề (không mạo từ)"],
  ["Giống cái", "+e • -ien → -ienne • -er → -ère • -eur → -euse • -teur → -trice • -e giữ nguyên"],
  ["Câu hỏi", "Comment ? • Où ? • Quel (m) / Quelle (f) ? • Qu'est-ce que ? • Est-ce que ... ?"],
  ["Giới từ", "à + thành phố • en + nước giống cái • au + nước giống đực • aux + nước số nhiều"],
  ["Phát âm", "Phụ âm cuối câm (trừ C, R, F, L) • vous‿êtes, ils‿ont • câu hỏi lên giọng ↗"],
  ["Câu cứu nguy", "Pardon, vous pouvez répéter, s'il vous plaît ?"],
], W2);

// ================= 12. ĐÁP ÁN =================
BR();
H1("12. Đáp án");
Object.entries(ANS).forEach(([k, v]) => { H3(k); P(v); });
P("_Các câu hỏi quan sát (mục b) của từng điểm ngữ pháp: giáo viên dẫn dắt để học viên tự nêu quy tắc, đáp án chính là bảng quy tắc ở mục c ngay sau._");

// ================= 13. PHỤ LỤC GIÁO VIÊN =================
H1("13. Phụ lục giáo viên");
H2("13.1 Danh sách audio cần thu âm");
T(["Mã", "Nội dung", "Vị trí"], [
  ["CD1-VOC-01", "Bảng chữ cái, dấu, ký hiệu", "2.3"], ["CD1-VOC-02", "10 tên đánh vần", "TV2"], ["CD1-VOC-03", "10 số", "TV3"],
  ["CD1-GR-01", "il parle / vous parlez", "NP3.1"], ["CD1-GR-02", "ngữ điệu câu hỏi", "NP5.1"], ["CD1-PHON-01", "ils sont / ils ont", "NA1"], ["CD1-PHON-02", "dictée", "5.3"],
  ["CD1-CO-01 đến 03", "3 tin nhắn thoại", "7.3"], ["CD1-TEST-01", "nghe bài kiểm tra", "9 D"], ["(tùy chọn)", "4 hội thoại mục 4", "4.1 đến 4.4"],
], W3);
P("Bản chép lời nằm ngay dưới từng bài (khung « Bản chép lời »). Gợi ý thu âm: giọng người bản ngữ hoặc giáo viên phát âm chuẩn, tốc độ chậm vừa, mỗi bài đọc 2 lần, cách nhau 30 giây khi là bài dạng đề.");
H2("13.2 Kế hoạch 6 buổi (90 phút/buổi)");
T(["Buổi", "Nội dung trên lớp", "Bài về nhà"], [
  ["1", "Khởi động 1.1 đến 1.3 (20') • Chào hỏi, lịch sự 2.1, 2.2 (25') • Đại từ 3.1 (25') • Hội thoại 4.1 hoặc 4.3 (20')", "TV1, TV6, NP1.2, NP1.3"],
  ["2", "Bảng chữ cái, số 2.3, 2.4 (30') • TV2, TV3 trên lớp (15') • être, avoir, s'appeler 3.2 (45')", "TV4, NP2.2, NP2.3; học đánh vần tên mình"],
  ["3", "Quốc tịch, nghề, trường 2.5 đến 2.7 (30') • Giống 3.4 (35') • Phát âm 5.1 (25')", "TV5, TV7, NP4.2, NP4.3, NA1"],
  ["4", "Động từ -er 3.3 (40') • Hội thoại 4.2 hoặc 4.4 (20') • Đọc hiểu 6.1, 6.2 (30')", "NP3.2, NP3.3, NP3.4"],
  ["5", "Câu hỏi, giới từ 3.5 (40') • Ngữ điệu 5.2 (15') • Mẫu câu 4.5 và đóng vai 4.6 (35')", "NP5.2 đến NP5.4; dictée 5.3"],
  ["6", "Luyện đề: Nói phần 1 (35') • Phiếu (25') • Nghe tin nhắn (15') • Kiểm tra cuối chủ đề (25', có thể giao về nhà phần A, B)", "Phiếu 2 đến 4; tự đánh giá mục 10"],
], [800, 5626, 2600]);
H2("13.3 Gợi ý chuyển vào FRACILE");
T(["Bài", "Loại câu hỏi FRACILE"], [
  ["Kiểm tra đầu vào, NP1.1, NP2.1, NP4.2, NP5.2", "Trắc nghiệm một đáp án"], ["TV1", "Nối cặp"], ["TV2, TV3, NP3.1, NP5.1, NA1, CO1 đến CO3", "Nghe rồi chọn / nghe rồi điền"],
  ["TV4, TV5, TV7, NP1.2, NP2.2, NP3.2, NP5.3", "Điền từ vào chỗ trống"], ["NP1.3, NP2.3, NP3.3, NP4.3, NP5.4", "Viết lại câu (chấm theo đáp án, chấp nhận biến thể)"],
  ["TV8, NP2.4, NP3.4, NP4.4, phiếu 7.2", "Tự luận ngắn (giáo viên chấm)"], ["Đóng vai, Nói phần 1", "Ghi âm câu trả lời (nếu FRACILE hỗ trợ) hoặc luyện trên lớp"],
  ["Bài kiểm tra mục 9", "Bài kiểm tra có tính giờ 25 phút"],
], W2);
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
