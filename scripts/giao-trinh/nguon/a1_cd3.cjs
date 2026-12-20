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
// helpers
const EX = (title, instr, items) => { if (title) H3(title); if (instr) P("_" + instr + "_"); const r = newList(); items.forEach(s => N(s, r)); };
const DLG = lines => lines.forEach(l => P(l, { spacing: { after: 40 } }));
const ANS = {};
const A = (k, t) => { ANS[k] = t; };
function dialog(title, lines, trad, qs, ak, ans) {
  H2(title); DLG(lines); H3("Bản dịch"); P("_" + trad + "_"); EX("Câu hỏi hiểu", "Répondez.", qs); A(ak, ans);
}

// ================= 0. BÌA =================
kids.push(new Paragraph({ heading: HeadingLevel.TITLE, alignment: AlignmentType.CENTER, children: [new TextRun("Giáo trình ôn luyện DELF A1")] }));
kids.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 200 }, children: [new TextRun({ text: "Chủ đề 3. Vie quotidienne (Sinh hoạt hằng ngày)", bold: true, size: 30, color: "2E6DB4" })] }));
kids.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 300 }, children: [new TextRun({ text: "Dùng cho DELF A1 tout public [TP] và DELF A1 Junior [JR]", italics: true })] }));
H1("0. Tổng quan chủ đề");
T(["Mục", "Nội dung"], [
  ["Mục tiêu giao tiếp", "Hỏi và nói giờ • kể một ngày bình thường • nói tần suất làm một việc • nói về công việc nhà • đọc và nói về thời gian biểu • hẹn giờ, nhận lời, từ chối, đề nghị giờ khác"],
  ["Mục tiêu ngôn ngữ", "Động từ -er có biến đổi chính tả (manger, commencer, acheter, préférer) • động từ phản thân • faire, aller, prendre • hỏi giờ, hỏi tần suất • trạng từ tần suất • giới từ thời gian • [y] / [u] • nối âm trong động từ phản thân"],
  ["Kỹ năng DELF trọng tâm", "Compréhension de l'oral: tin nhắn thoại (dạng bài 2 và bài 3 của đề)"],
  ["Kỹ năng DELF phụ", "Compréhension des écrits: thời gian biểu, lịch hoạt động"],
  ["Thời lượng gợi ý", "6 buổi x 90 phút"],
  ["Nguồn", "Grammaire progressive du français, Débutant (verbes en -er, verbes pronominaux, aller, faire, prendre) • Grammaire essentielle A1 • Vocabulaire essentiel du français A1 (l'heure, la journée, les tâches ménagères) • Communication progressive A1 (parler de ses activités quotidiennes, fixer un rendez-vous) • Phonétique essentielle du français ([y]/[u]) • L'Atelier A1, Unité 3 • Le Nouveau Taxi 1, Unité 4 et 5"],
], W2);
NOTE("Ghi chú về format:", "Trong đề mẫu chính thức, bài Nghe 1 là thông báo (sân bay), bài 2 và bài 3 là tin nhắn thoại. Chủ đề này luyện tin nhắn thoại; dạng thông báo được luyện ở Chủ đề 5.");

// ================= 1. KHỞI ĐỘNG =================
H1("1. Khởi động");
H2("1.1 Một ngày của Lucas");
P("[HÌNH: dải tranh 8 khung có đồng hồ ở góc mỗi khung: 1. 6 h 45 Lucas tắt đồng hồ báo thức; 2. 7 h 00 tắm; 3. 7 h 15 ăn sáng với bánh mì và cà phê; 4. 7 h 45 đi xe buýt; 5. 12 h 30 ăn trưa ở căng tin với đồng nghiệp; 6. 18 h 00 chơi tennis; 7. 20 h 00 nấu bữa tối và rửa bát; 8. 23 h 00 đi ngủ]");
EX("", "Nhìn tranh, trả lời bằng tiếng Việt hoặc tiếng Pháp.", [
  "Lucas thức dậy lúc mấy giờ?", "Lucas đi làm bằng gì?", "Lucas ăn trưa ở đâu, với ai?", "Sau giờ làm, Lucas làm gì?", "Em thức dậy sớm hơn hay muộn hơn Lucas?", "Đoán nghĩa: « se lever », « se coucher », « le déjeuner ».",
]);
H2("1.2 Một ngày ở Việt Nam và ở Pháp");
T(["", "Ở Việt Nam (thường gặp)", "Ở Pháp (thường gặp)"], [
  ["Ăn sáng", "6 h đến 7 h, phở, bánh mì, xôi", "7 h đến 8 h, bánh mì, bánh sừng bò, cà phê, sô-cô-la nóng"],
  ["Giờ học ở trường", "7 h đến 11 h 30 và chiều", "8 h 30 đến 16 h 30, nghỉ trưa ăn ở căng tin (cantine)"],
  ["Ăn trưa, nghỉ trưa", "11 h 30, nhiều người ngủ trưa", "12 h đến 14 h, ít người ngủ trưa"],
  ["Ăn tối", "18 h đến 19 h", "19 h 30 đến 20 h 30"],
  ["Thứ tư", "Ngày học bình thường", "Nhiều trường tiểu học, trung học nghỉ chiều thứ tư"],
], W3);
P("Câu hỏi thảo luận: Điều gì giống, điều gì khác? Em thích nhịp sống nào hơn? Vì sao?");
H2("1.3 Kiểm tra đầu vào");
EX("", "Chọn đáp án đúng.", [
  "8 h 30 : A. huit heures et quart  B. huit heures et demie  C. huit heures moins le quart",
  "Je ___ à 7 heures. A. me lève  B. lève  C. se lève",
  "Nous ___ à midi. A. mangons  B. mangeons  C. mangent",
  "Tu ___ le bus ? A. prends  B. prend  C. prenez",
  "Ils ___ au cinéma. A. allent  B. vont  C. vais",
  "Je fais ___ sport. A. le  B. du  C. de la",
  "Le contraire de « toujours » : A. souvent  B. jamais  C. parfois",
  "Je travaille ___ 9 h ___ 17 h. A. de / à  B. à / de  C. en / à",
  "Le cours de français est ___ lundi. A. à  B. le  C. en",
  "À quelle heure ___ ? A. tu te couches  B. tu couches  C. te couches tu",
]);
A("Kiểm tra đầu vào", "1 B • 2 A • 3 B • 4 A • 5 B • 6 B • 7 B • 8 A • 9 B • 10 A. Từ 8 câu đúng: học nhanh mục 2, tập trung mục 3.1, 3.3 và mục 7.");

// ================= 2. TỪ VỰNG =================
BR();
H1("2. Từ vựng");
H2("2.1 Giờ");
T(["Đồng hồ", "Cách nói thường ngày", "Cách nói giờ 24 h (thông báo, lịch)"], [
  ["7 h 00", "sept heures (du matin)", "sept heures"],
  ["7 h 05", "sept heures cinq", "sept heures cinq"],
  ["7 h 15", "sept heures et quart", "sept heures quinze"],
  ["7 h 30", "sept heures et demie", "sept heures trente"],
  ["7 h 40", "huit heures moins vingt", "sept heures quarante"],
  ["7 h 45", "huit heures moins le quart", "sept heures quarante-cinq"],
  ["12 h 00", "midi", "douze heures"],
  ["12 h 30", "midi et demi", "douze heures trente"],
  ["14 h 10", "deux heures dix (de l'après-midi)", "quatorze heures dix"],
  ["19 h 50", "huit heures moins dix (du soir)", "dix-neuf heures cinquante"],
  ["0 h 00", "minuit", "zéro heure"],
], W3);
B("Viết giờ kiểu Pháp: **7 h 30** hoặc **7h30** (không dùng dấu hai chấm như 7:30 trong văn bản Pháp chuẩn).");
B("Cách nói thường ngày chỉ dùng đến 12: _deux heures de l'après-midi_. Thông báo nhà ga, sân bay, lịch thi luôn dùng giờ 24 h: _quatorze heures_.");
B("Từ liên quan: _être à l'heure_ (đúng giờ) • _être en retard_ (muộn) • _être en avance_ (sớm) • _une heure_ (một tiếng) • _une demi-heure_ (nửa tiếng) • _un quart d'heure_ (15 phút) • _une minute_.");

H2("2.2 Buổi trong ngày và ngày trong tuần");
T(["Từ", "Nghĩa", "Ví dụ"], [
  ["le matin", "buổi sáng", "Le matin, je bois un café."],
  ["le midi", "buổi trưa", "Le midi, je mange à la cantine."],
  ["l'après-midi", "buổi chiều", "L'après-midi, je travaille."],
  ["le soir", "buổi tối", "Le soir, je regarde la télé."],
  ["la nuit", "ban đêm", "La nuit, je dors."],
  ["aujourd'hui, demain, hier", "hôm nay, ngày mai, hôm qua", "Demain, c'est samedi."],
  ["ce matin, ce soir, cet après-midi", "sáng nay, tối nay, chiều nay", "Tu es libre ce soir ?"],
  ["la semaine, en semaine", "tuần, ngày thường", "En semaine, je me lève tôt."],
  ["le week-end", "cuối tuần", "Le week-end, je me repose."],
  ["tôt / tard", "sớm / muộn", "Je me couche tard."],
], W3);
NOTE("Quan trọng:", "**lundi** = thứ hai này (một lần): _Lundi, je vais chez le dentiste._ • **le lundi** = mọi thứ hai (thói quen): _Le lundi, j'ai cours de français._ Tương tự: **le matin** = mọi buổi sáng.");

H2("2.3 30 hoạt động hằng ngày");
T(["Buổi sáng", "Trong ngày", "Buổi tối"], [
  ["se réveiller: thức giấc", "aller au travail / à l'école: đi làm, đi học", "rentrer à la maison: về nhà"],
  ["se lever: dậy (ra khỏi giường)", "prendre le bus / le métro: đi xe buýt, tàu điện", "faire les devoirs: làm bài tập"],
  ["se doucher: tắm vòi sen", "travailler: làm việc", "préparer le dîner: nấu bữa tối"],
  ["se laver: rửa, tắm", "étudier: học", "dîner: ăn tối"],
  ["se brosser les dents: đánh răng", "déjeuner: ăn trưa", "regarder la télévision: xem tivi"],
  ["s'habiller: mặc quần áo", "faire une pause: nghỉ giải lao", "lire: đọc"],
  ["se maquiller / se raser: trang điểm / cạo râu", "finir le travail: xong việc", "se reposer: nghỉ ngơi"],
  ["se coiffer: chải tóc", "faire du sport: chơi thể thao", "se déshabiller: cởi đồ"],
  ["prendre le petit-déjeuner: ăn sáng", "faire les courses: đi chợ, mua sắm", "se coucher: đi ngủ (lên giường)"],
  ["partir: rời nhà, đi", "sortir avec des amis: đi chơi với bạn", "dormir: ngủ"],
], W3);
P("Ba bữa ăn: **le petit-déjeuner** (bữa sáng) • **le déjeuner** (bữa trưa) • **le dîner** (bữa tối) • **le goûter** (bữa xế của trẻ em, khoảng 16 h 30).");

H2("2.4 Công việc nhà");
T(["Tiếng Pháp", "Nghĩa", "Tiếng Pháp", "Nghĩa"], [
  ["faire le ménage", "dọn dẹp nhà", "faire la vaisselle", "rửa bát"],
  ["faire la cuisine", "nấu ăn", "faire la lessive", "giặt đồ"],
  ["faire les courses", "đi chợ", "faire le lit", "dọn giường"],
  ["ranger sa chambre", "dọn phòng", "passer l'aspirateur", "hút bụi"],
  ["sortir la poubelle", "đổ rác", "repasser", "là (ủi) quần áo"],
  ["mettre la table", "dọn bàn ăn", "débarrasser la table", "dọn dẹp bàn sau bữa ăn"],
  ["promener le chien", "dắt chó đi dạo", "arroser les plantes", "tưới cây"],
], W4);

H2("2.5 Thời gian biểu");
H3("[TP] Ở chỗ làm");
T(["Từ", "Nghĩa"], [
  ["les horaires (de travail)", "giờ làm việc"], ["une réunion", "cuộc họp"], ["un rendez-vous", "cuộc hẹn"], ["la pause déjeuner", "giờ nghỉ trưa"],
  ["un jour de congé", "ngày nghỉ"], ["l'agenda", "sổ lịch hẹn"], ["être libre / être occupé(e)", "rảnh / bận"], ["à temps plein / à temps partiel", "toàn thời gian / bán thời gian"],
  ["ouvert / fermé", "mở cửa / đóng cửa"], ["du lundi au vendredi", "từ thứ hai đến thứ sáu"],
], W2);
H3("[JR] Ở trường");
T(["Từ", "Nghĩa"], [
  ["l'emploi du temps", "thời khóa biểu"], ["un cours", "tiết học"], ["la récréation (la récré)", "giờ ra chơi"], ["la cantine", "căng tin"],
  ["la sortie", "giờ tan học"], ["les devoirs", "bài tập về nhà"], ["un contrôle", "bài kiểm tra"], ["une heure de permanence (perm)", "giờ tự học (trống tiết)"],
  ["le mercredi après-midi", "chiều thứ tư (thường nghỉ)"], ["les vacances", "kỳ nghỉ"],
], W2);
P("Các môn học (ôn từ Chủ đề 1): les mathématiques, le français, l'anglais, l'histoire-géographie, les sciences, la musique, le dessin (les arts plastiques), le sport (l'EPS).");

H2("2.6 Trạng từ tần suất");
T(["Mức độ", "Trạng từ", "Ví dụ"], [
  ["100%", "toujours (luôn luôn)", "Je prends toujours un café le matin."],
  ["mỗi ngày", "tous les jours, chaque jour", "Je me douche tous les jours."],
  ["thường", "souvent", "Il fait souvent la cuisine."],
  ["thỉnh thoảng", "parfois, quelquefois, de temps en temps", "Parfois, je vais au cinéma."],
  ["hiếm khi", "rarement", "Elle regarde rarement la télé."],
  ["0%", "ne... jamais (không bao giờ)", "Je ne fume jamais."],
  ["số lần", "une fois par semaine, deux fois par jour", "Je fais du sport trois fois par semaine."],
], W3);

H2("2.7 Bài tập từ vựng");
EX("Bài TV1. Đọc giờ (Bậc 1)", "Écrivez l'heure en lettres (langage courant).", ["8 h 15", "9 h 30", "10 h 45", "12 h 00", "13 h 20", "16 h 40", "18 h 50", "21 h 05", "23 h 30", "0 h 00"]);
A("TV1", "1. huit heures et quart • 2. neuf heures et demie • 3. onze heures moins le quart • 4. midi • 5. une heure vingt • 6. cinq heures moins vingt • 7. sept heures moins dix • 8. neuf heures cinq • 9. onze heures et demie • 10. minuit");
EX("Bài TV2. Nghe giờ và viết (Bậc 1)", "[AUDIO: CD3-VOC-01] Écoutez et écrivez l'heure en chiffres.", ["___", "___", "___", "___", "___", "___", "___", "___", "___", "___"]);
NOTE("Bản chép lời:", "1. Il est sept heures et quart. • 2. Le train part à quatorze heures trente. • 3. Rendez-vous à midi. • 4. Il est neuf heures moins le quart. • 5. Le film commence à vingt heures quarante-cinq. • 6. Le cours finit à seize heures. • 7. Il est onze heures dix. • 8. Le magasin ouvre à dix heures et demie. • 9. Le bus arrive à dix-sept heures cinquante. • 10. Il est minuit.");
A("TV2", "1. 7 h 15 • 2. 14 h 30 • 3. 12 h 00 • 4. 8 h 45 • 5. 20 h 45 • 6. 16 h 00 • 7. 11 h 10 • 8. 10 h 30 • 9. 17 h 50 • 10. 0 h 00");
EX("Bài TV3. Giờ 24 h sang giờ thường (Bậc 2)", "Transformez.", ["13 h 00 → ___", "14 h 15 → ___", "15 h 30 → ___", "17 h 45 → ___", "19 h 00 → ___", "20 h 30 → ___", "21 h 15 → ___", "22 h 40 → ___", "12 h 30 → ___", "18 h 55 → ___"]);
A("TV3", "1. une heure (de l'après-midi) • 2. deux heures et quart • 3. trois heures et demie • 4. six heures moins le quart • 5. sept heures (du soir) • 6. huit heures et demie • 7. neuf heures et quart • 8. onze heures moins vingt • 9. midi et demi • 10. sept heures moins cinq");
EX("Bài TV4. Sắp xếp một ngày (Bậc 1)", "Mettez dans l'ordre logique (1 à 10).", ["se coucher", "prendre le petit-déjeuner", "se réveiller", "dîner", "aller au travail", "se doucher", "déjeuner", "rentrer à la maison", "s'habiller", "se lever"]);
A("TV4", "se réveiller (1) • se lever (2) • se doucher (3) • s'habiller (4) • prendre le petit-déjeuner (5) • aller au travail (6) • déjeuner (7) • rentrer à la maison (8) • dîner (9) • se coucher (10). Thứ tự 3 đến 5 có thể đổi.");
EX("Bài TV5. Công việc nhà (Bậc 2)", "[HÌNH: 10 hình nhỏ đánh số: 1. rửa bát; 2. hút bụi; 3. giặt đồ; 4. đổ rác; 5. dọn giường; 6. nấu ăn; 7. dắt chó; 8. tưới cây; 9. dọn bàn ăn; 10. là quần áo] Écrivez l'activité.", ["___", "___", "___", "___", "___", "___", "___", "___", "___", "___"]);
A("TV5", "1. faire la vaisselle • 2. passer l'aspirateur • 3. faire la lessive • 4. sortir la poubelle • 5. faire le lit • 6. faire la cuisine • 7. promener le chien • 8. arroser les plantes • 9. mettre la table • 10. repasser");
EX("Bài TV6. Bữa nào? (Bậc 1)", "Complétez avec : le petit-déjeuner, le déjeuner, le goûter, le dîner.", ["À 7 h, je prends ___ .", "À 12 h 30, je prends ___ à la cantine.", "À 16 h 30, les enfants prennent ___ .", "À 20 h, la famille prend ___ .", "Le matin, pour ___ , je mange des céréales.", "Le soir, pour ___ , on mange de la soupe.", "À midi, ___ dure une heure.", "Après l'école, ___ : du pain et du chocolat.", "Le matin, je saute ___ : je n'ai pas faim.", "Au restaurant, ___ commence à 19 h 30."]);
A("TV6", "1. le petit-déjeuner • 2. le déjeuner • 3. le goûter • 4. le dîner • 5. le petit-déjeuner • 6. le dîner • 7. le déjeuner • 8. le goûter • 9. le petit-déjeuner • 10. le dîner");
EX("Bài TV7. Tần suất (Bậc 3)", "Lisez et complétez avec : toujours, souvent, parfois, rarement, jamais.", ["Je me brosse les dents tous les jours, matin et soir : je me brosse ___ les dents.", "Il va au cinéma une fois par an : il va ___ au cinéma.", "Elle n'aime pas le café, elle ne boit ___ de café.", "Nous faisons du sport quatre fois par semaine : nous faisons ___ du sport.", "Ils mangent au restaurant une fois par mois : ils mangent ___ au restaurant.", "Le samedi matin, et seulement le samedi, je fais le ménage. Je fais ___ le ménage le samedi.", "Il prend le bus, mais quand il pleut, il prend le taxi : il prend ___ le taxi.", "Je ne regarde ___ la télé, je n'ai pas de télé.", "Le soir, elle lit ___ : presque tous les soirs.", "Tu es ___ en retard ! Chaque jour !"]);
A("TV7", "1. toujours • 2. rarement • 3. jamais • 4. souvent • 5. parfois (rarement) • 6. toujours • 7. parfois • 8. jamais • 9. souvent • 10. toujours");
EX("Bài TV8. Ngày của em (Bậc 4)", "Écrivez 6 phrases sur votre journée avec des heures et des mots de fréquence.", ["___"]);
A("TV8", "Bài mẫu: En semaine, je me lève à six heures et demie. Je prends toujours le petit-déjeuner avec ma famille. Je vais au travail à moto. Je déjeune à midi avec mes collègues. Le soir, je fais souvent la cuisine. Je me couche à onze heures.");

// ================= 3. NGỮ PHÁP =================
BR();
H1("3. Ngữ pháp");
// ---- 3.1
H2("3.1 Động từ -er có biến đổi chính tả");
H3("a) Văn bản dẫn nhập: gia đình Moreau đi chợ");
P("_Le samedi, nous commençons la journée tôt. Nous mangeons à 8 heures, puis nous achetons des fruits au marché. Mon père achète toujours des pommes, mais ma sœur préfère les fraises. Moi, je préfère les bananes ! Et vous, vous préférez quoi ? Le dimanche, nous ne commençons pas tôt : nous mangeons à 10 heures !_");
H3("b) Quan sát");
EX("", "", ["Vì sao viết « nous mangeons » (có e) mà không viết « nous mangons »?", "Vì sao viết « nous commençons » (ç)?", "So sánh « j'achète » và « nous achetons », « je préfère » và « vous préférez ». Dấu thay đổi ở đâu?"]);
H3("c) Quy tắc");
T(["Động từ", "Thay đổi", "Chia ở hiện tại"], [
  ["manger (ăn), nager, voyager, ranger", "Thêm -e- trước -ons để giữ âm [ʒ]", "je mange, tu manges, il mange, nous mang**e**ons, vous mangez, ils mangent"],
  ["commencer (bắt đầu), lancer", "c → ç trước -ons để giữ âm [s]", "je commence, tu commences, il commence, nous commen**ç**ons, vous commencez, ils commencent"],
  ["acheter (mua), se lever, se promener", "e → è khi đuôi câm (je, tu, il, ils)", "j'ach**è**te, tu ach**è**tes, il ach**è**te, nous achetons, vous achetez, ils ach**è**tent"],
  ["préférer (thích hơn), répéter", "é → è khi đuôi câm", "je préf**è**re, tu préf**è**res, il préf**è**re, nous préférons, vous préférez, ils préf**è**rent"],
  ["appeler (gọi), s'appeler", "l → ll khi đuôi câm", "j'appe**ll**e, tu appe**ll**es, il appe**ll**e, nous appelons, vous appelez, ils appe**ll**ent"],
], W3);
B("Quy luật chung: thay đổi xảy ra ở **je, tu, il/elle/on, ils/elles** (đuôi không đọc), còn **nous, vous** giữ nguyên gốc. Riêng manger, commencer thì chỉ thay đổi ở **nous**.");
H3("d) Ví dụ");
B("_Nous mangeons à la cantine._ • _Le cours commence à 9 h ; nous commençons par un exercice._ • _Elle achète du pain tous les matins._ • _Tu préfères le thé ou le café ?_ • _Ils se lèvent à 6 h._ • _Je m'appelle Hoa ; nous nous appelons Hoa et Minh._");
H3("e) Người Việt hay sai");
T(["Câu sai", "Câu đúng", "Giải thích"], [
  ["Nous mangons à midi.", "Nous mangeons à midi.", "Giữ âm [ʒ]: thêm e"],
  ["Nous commencons.", "Nous commençons.", "Giữ âm [s]: ç"],
  ["J'achete un livre.", "J'achète un livre.", "Đuôi câm: è"],
  ["Je préfére le thé.", "Je préfère le thé.", "é → è"],
  ["Il s'appele Marc.", "Il s'appelle Marc.", "Hai chữ l"],
], W3);
H3("f) Bài tập");
EX("Bài NP1.1 (Bậc 1) Chọn dạng đúng", "Choisissez.", ["Nous (mangons / mangeons) ___ à 19 h.", "Je (préfère / préfére) ___ le thé.", "Nous (commencons / commençons) ___ à 8 h.", "Elle (achète / achete) ___ des fruits.", "Vous (préférez / préfèrez) ___ le cinéma ?", "Ils (achètent / achetent) ___ du pain.", "Tu (manges / mangeons) ___ à la cantine ?", "Il (s'appelle / s'appele) ___ Léo.", "Nous (nageons / nagons) ___ le samedi.", "Le film (commence / commençe) ___ à 20 h."]);
A("NP1.1", "1. mangeons • 2. préfère • 3. commençons • 4. achète • 5. préférez • 6. achètent • 7. manges • 8. s'appelle • 9. nageons • 10. commence");
EX("Bài NP1.2 (Bậc 2) Chia động từ", "Conjuguez au présent.", ["Nous ___ (manger) au restaurant.", "Tu ___ (acheter) le journal ?", "Ils ___ (préférer) la mer.", "Nous ___ (commencer) le travail à 9 h.", "Je ___ (acheter) des légumes.", "Vous ___ (préférer) le matin ou le soir ?", "Elle ___ (manger) une pomme.", "Nous ___ (ranger) la chambre.", "Tu ___ (préférer) le bus ou le métro ?", "Nous ___ (voyager) en train."]);
A("NP1.2", "1. mangeons • 2. achètes • 3. préfèrent • 4. commençons • 5. achète • 6. préférez • 7. mange • 8. rangeons • 9. préfères • 10. voyageons");
EX("Bài NP1.3 (Bậc 3) Chuyển sang số nhiều hoặc số ít", "Transformez.", ["Je mange à midi. → Nous ___", "J'achète du pain. → Nous ___", "Tu préfères le thé. → Vous ___", "Je commence à 8 h. → Nous ___", "Il achète des fleurs. → Ils ___", "Nous préférons la plage. → Je ___", "Nous mangeons tard. → Elle ___", "Vous achetez un vélo ? → Tu ___", "Elle préfère le chocolat. → Elles ___", "Nous commençons demain. → Tu ___"]);
A("NP1.3", "1. mangeons à midi • 2. achetons du pain • 3. préférez le thé • 4. commençons à 8 h • 5. achètent des fleurs • 6. préfère la plage • 7. mange tard • 8. achètes un vélo • 9. préfèrent le chocolat • 10. commences demain");
EX("Bài NP1.4 (Bậc 4) Sở thích của gia đình em", "Écrivez 5 phrases avec manger, acheter, préférer, commencer (au moins une phrase avec nous).", ["___"]);
A("NP1.4", "Gợi ý: Le matin, nous mangeons du phở. • Ma mère achète les légumes au marché. • Mon père préfère le café, moi je préfère le thé. • Nous commençons le travail à 8 h. • Mes parents achètent souvent des fruits.");

// ---- 3.2
H2("3.2 Động từ phản thân");
H3("a) Văn bản dẫn nhập: buổi sáng của Emma");
P("_Je me réveille à 6 h 30, mais je me lève à 6 h 45 ! Je me douche, je m'habille et je me brosse les dents. Mon frère, lui, se lève très tard. Mes parents se lèvent à 6 h. Le week-end, nous nous reposons. Et vous, vous vous levez à quelle heure ? Moi, le dimanche, je ne me lève pas avant 10 h !_");
H3("b) Quan sát");
EX("", "", ["Gạch chân các từ nhỏ đứng giữa chủ ngữ và động từ (me, se...).", "Từ đó thay đổi theo chủ ngữ thế nào?", "Ở câu phủ định, ne và pas đứng ở đâu?"]);
H3("c) Quy tắc");
T(["Chủ ngữ", "Đại từ phản thân", "se lever", "s'habiller"], [
  ["je", "me (m')", "je me lève", "je m'habille"], ["tu", "te (t')", "tu te lèves", "tu t'habilles"], ["il / elle / on", "se (s')", "il se lève", "elle s'habille"],
  ["nous", "nous", "nous nous levons", "nous nous habillons"], ["vous", "vous", "vous vous levez", "vous vous habillez"], ["ils / elles", "se (s')", "ils se lèvent", "elles s'habillent"],
], W4);
B("Động từ phản thân: hành động chủ ngữ làm cho chính mình. _Je lave la voiture_ (rửa xe) nhưng _Je me lave_ (tôi tắm, rửa mình).");
B("me, te, se thành **m', t', s'** trước nguyên âm hoặc h câm.");
B("Phủ định: **ne + đại từ + động từ + pas**. _Je ne me lève pas._ _Il ne se couche pas tard._");
B("Câu hỏi: _Tu te lèves à quelle heure ?_ _À quelle heure est-ce que vous vous couchez ?_");
B("Các động từ phản thân thường gặp: se réveiller, se lever, se doucher, se laver, se brosser (les dents), s'habiller, se maquiller, se raser, se coiffer, se dépêcher (vội), se reposer, se promener, se coucher, s'appeler.");
H3("d) Ví dụ");
B("_Tu te réveilles tôt ?_ • _Elle se maquille dans la salle de bains._ • _Nous nous promenons le dimanche._ • _Vous vous dépêchez ! Le train part._ • _Les enfants se couchent à 21 h._ • _Je ne me rase pas le week-end._");
H3("e) Người Việt hay sai");
T(["Câu sai", "Câu đúng", "Giải thích"], [
  ["Je lève à 7 h.", "Je me lève à 7 h.", "Thiếu đại từ phản thân"],
  ["Nous se levons.", "Nous nous levons.", "Đại từ hợp với chủ ngữ"],
  ["Je me ne lève pas.", "Je ne me lève pas.", "ne đứng trước đại từ"],
  ["Elle se habille.", "Elle s'habille.", "se → s' trước nguyên âm, h câm"],
  ["Tu se couches tard.", "Tu te couches tard.", "tu đi với te"],
], W3);
H3("f) Bài tập");
EX("Bài NP2.1 (Bậc 1) Chọn đại từ", "Choisissez : me, te, se, nous, vous.", ["Je ___ lève à 7 h.", "Tu ___ couches tard ?", "Il ___ douche le matin.", "Nous ___ reposons le dimanche.", "Vous ___ habillez vite !", "Elles ___ maquillent.", "Je ___ brosse les dents.", "On ___ promène au parc.", "Tu ___ réveilles à quelle heure ?", "Ils ___ dépêchent."]);
A("NP2.1", "1. me • 2. te • 3. se • 4. nous • 5. vous • 6. se • 7. me • 8. se • 9. te • 10. se");
EX("Bài NP2.2 (Bậc 2) Chia động từ", "Conjuguez au présent.", ["Je ___ (s'habiller) en cinq minutes.", "Mon père ___ (se raser) tous les matins.", "Nous ___ (se lever) à 6 h 30.", "Tu ___ (se coucher) à quelle heure ?", "Vous ___ (s'appeler) comment ?", "Les enfants ___ (se laver) les mains.", "Ma sœur ___ (se coiffer) longtemps.", "Je ___ (se reposer) le week-end.", "Ils ___ (se promener) au bord du lac.", "On ___ (se dépêcher) !"]);
A("NP2.2", "1. m'habille • 2. se rase • 3. nous levons • 4. te couches • 5. vous appelez • 6. se lavent • 7. se coiffe • 8. me repose • 9. se promènent • 10. se dépêche");
EX("Bài NP2.3 (Bậc 3) Phủ định", "Mettez à la forme négative.", ["Je me lève tôt.", "Il se rase le dimanche.", "Nous nous couchons à minuit.", "Tu te maquilles.", "Elle s'habille en noir.", "Vous vous reposez.", "Ils se dépêchent.", "Je m'appelle Paul.", "On se promène ce soir.", "Tu te réveilles facilement."]);
A("NP2.3", "1. Je ne me lève pas tôt. • 2. Il ne se rase pas le dimanche. • 3. Nous ne nous couchons pas à minuit. • 4. Tu ne te maquilles pas. • 5. Elle ne s'habille pas en noir. • 6. Vous ne vous reposez pas. • 7. Ils ne se dépêchent pas. • 8. Je ne m'appelle pas Paul. • 9. On ne se promène pas ce soir. • 10. Tu ne te réveilles pas facilement.");
EX("Bài NP2.4 (Bậc 4) Buổi sáng của em và của một người trong gia đình", "Écrivez 6 phrases avec des verbes pronominaux et des heures.", ["___"]);
A("NP2.4", "Gợi ý: Je me réveille à 6 h. Je me lève à 6 h 10. Je me douche et je m'habille. Ma mère se lève à 5 h 30. Elle se coiffe et elle se maquille. Le dimanche, nous ne nous levons pas tôt.");

// ---- 3.3
H2("3.3 Faire, aller, prendre ở hiện tại");
H3("a) Văn bản dẫn nhập: lịch tuần của Karim");
P("_Le lundi, je vais au bureau en métro. Le mercredi, je prends le vélo. Le soir, je fais du sport : je vais à la piscine ou je fais du tennis. Ma femme fait les courses le samedi, et nous allons au marché ensemble. Nos enfants font leurs devoirs le soir. Ils prennent le bus pour aller à l'école. Et toi, tu vas au travail comment ?_");
H3("b) Quan sát");
EX("", "", ["Tìm các dạng của faire, aller, prendre trong văn bản.", "Sau « aller », dùng à, au hay à la? Sau « faire », dùng du hay de la?"]);
H3("c) Quy tắc");
T(["", "faire (làm)", "aller (đi)", "prendre (lấy, đi xe, ăn uống)"], [
  ["je", "fais", "vais", "prends"], ["tu", "fais", "vas", "prends"], ["il / elle / on", "fait", "va", "prend"],
  ["nous", "faisons", "allons", "prenons"], ["vous", "faites", "allez", "prenez"], ["ils / elles", "font", "vont", "prennent"],
], W4);
B("**aller + à**: à + le = **au** (_au bureau, au cinéma_) • à + la = **à la** (_à la piscine, à la maison_) • à + l' = **à l'** (_à l'école_) • à + les = **aux** (_aux toilettes_). Đến nhà ai: **chez** (_chez le médecin, chez moi_).");
B("**faire + de**: de + le = **du** (_du sport, du tennis, du vélo_) • de la (_de la natation, de la danse_) • de l' (_de l'escalade_). Việc nhà: _faire la cuisine, faire les courses_ (mạo từ xác định).");
B("**prendre**: phương tiện (_prendre le bus, le train_), bữa ăn và đồ uống (_prendre le petit-déjeuner, un café_), đồ vật (_prendre son sac_). Cùng cách chia: apprendre (học), comprendre (hiểu).");
B("Đi bằng phương tiện: _en bus, en métro, en voiture, en train_ nhưng _à pied_ (đi bộ), _à vélo, à moto_.");
H3("d) Ví dụ");
B("_Je vais au travail à moto._ • _Nous allons à la plage le week-end._ • _Elle fait de la danse le mercredi._ • _Vous faites quoi ce soir ?_ • _Ils prennent le métro à 8 h._ • _Tu prends un café ?_ • _Je comprends le français, mais je ne parle pas bien._");
H3("e) Người Việt hay sai");
T(["Câu sai", "Câu đúng", "Giải thích"], [
  ["Je vais à le cinéma.", "Je vais au cinéma.", "à + le = au"],
  ["Ils allent à l'école.", "Ils vont à l'école.", "Bất quy tắc: vont"],
  ["Vous faisez du sport ?", "Vous faites du sport ?", "Bất quy tắc: faites"],
  ["Ils prendent le bus.", "Ils prennent le bus.", "Hai chữ n"],
  ["Je fais le sport.", "Je fais du sport.", "faire + du / de la"],
  ["Je vais en pied.", "Je vais à pied.", "à pied, à vélo"],
], W3);
H3("f) Bài tập");
EX("Bài NP3.1 (Bậc 1) Chọn dạng đúng", "Choisissez.", ["Je (vais / va) ___ au marché.", "Nous (faisons / faites) ___ du vélo.", "Ils (prennent / prenent) ___ le train.", "Vous (allez / allons) ___ où ?", "Elle (fait / fais) ___ la cuisine.", "Tu (prends / prend) ___ un thé ?", "Ils (vont / allent) ___ à la piscine.", "Vous (faites / faisez) ___ quoi le week-end ?", "Nous (prenons / prennons) ___ le métro.", "On (va / vont) ___ au cinéma ?"]);
A("NP3.1", "1. vais • 2. faisons • 3. prennent • 4. allez • 5. fait • 6. prends • 7. vont • 8. faites • 9. prenons • 10. va");
EX("Bài NP3.2 (Bậc 2) au, à la, à l', aux hay chez?", "Complétez.", ["Je vais ___ bureau.", "Tu vas ___ piscine ?", "Nous allons ___ école.", "Elle va ___ médecin.", "Ils vont ___ cinéma.", "On va ___ maison.", "Je vais ___ toilettes.", "Vous allez ___ hôpital ?", "Il va ___ ses grands-parents.", "Elles vont ___ boulangerie."]);
A("NP3.2", "1. au • 2. à la • 3. à l' • 4. chez le • 5. au • 6. à la • 7. aux • 8. à l' • 9. chez • 10. à la");
EX("Bài NP3.3 (Bậc 3) Chia động từ và hoàn thành câu", "Complétez avec faire, aller ou prendre conjugué, et du, de la, au, à la si nécessaire.", ["Le samedi, mon frère ___ ___ football.", "Nous ___ ___ marché le dimanche.", "Elle ___ le bus à 7 h 20.", "Vous ___ ___ natation ?", "Les enfants ___ ___ école à pied.", "Je ___ un café avec mes collègues.", "Tu ___ ___ cinéma ce soir ?", "Ils ___ les courses au supermarché.", "Ma sœur ___ ___ danse le mercredi.", "On ___ le train pour Lyon."]);
A("NP3.3", "1. fait du • 2. allons au • 3. prend • 4. faites de la • 5. vont à l' • 6. prends • 7. vas au • 8. font • 9. fait de la • 10. prend");
EX("Bài NP3.4 (Bậc 4) Tuần của em", "[TP] / [JR] Écrivez 6 phrases sur votre semaine avec faire, aller, prendre (lieux, sports, transports).", ["___"]);
A("NP3.4", "Gợi ý [TP]: Je vais au bureau à moto. Le midi, je prends un café. Le mardi, je fais du yoga. Le samedi, je vais au marché. Le dimanche, nous allons chez mes parents. Je prends le bus quand il pleut. Gợi ý [JR]: Je vais au collège à vélo. Je prends le déjeuner à la cantine. Le mercredi, je fais de la natation. Le samedi, je vais au cinéma avec mes amis.");

// ---- 3.4
H2("3.4 Hỏi giờ và hỏi tần suất");
H3("a) Văn bản dẫn nhập: khảo sát trên đường phố");
DLG(["**Journaliste :** Pardon, madame, quelle heure est-il ?", "**Passante :** Il est dix heures et quart.", "**Journaliste :** Merci. Une petite question : à quelle heure vous vous levez ?", "**Passante :** Je me lève toujours à six heures.", "**Journaliste :** Vous faites souvent du sport ?", "**Passante :** Oui, je cours deux fois par semaine.", "**Journaliste :** Et vous allez souvent au restaurant ?", "**Passante :** Non, je ne vais jamais au restaurant. Je préfère cuisiner !"]);
H3("b) Quan sát");
EX("", "", ["Câu hỏi giờ hiện tại và câu hỏi giờ của một hoạt động khác nhau thế nào?", "Trạng từ toujours, souvent đứng ở đâu so với động từ?", "Trong câu với « jamais », có những từ nào?"]);
H3("c) Quy tắc");
T(["Muốn hỏi", "Câu hỏi", "Trả lời"], [
  ["Giờ hiện tại", "Quelle heure est-il ? / Il est quelle heure ? / Vous avez l'heure, s'il vous plaît ?", "Il est huit heures."],
  ["Giờ của hoạt động", "À quelle heure tu te lèves ? / Tu te lèves à quelle heure ? / À quelle heure est-ce que tu te lèves ?", "À sept heures. / Je me lève à sept heures."],
  ["Khoảng thời gian", "De quelle heure à quelle heure tu travailles ?", "De 9 h à 17 h."],
  ["Thời điểm (ngày)", "Quand est-ce que tu fais du sport ? / Tu fais du sport quel jour ?", "Le mardi et le jeudi."],
  ["Tần suất", "Tu fais souvent du sport ? / Tu vas au cinéma combien de fois par mois ?", "Oui, souvent. / Deux fois par mois."],
  ["Thời lượng", "Combien de temps tu restes ?", "Une heure."],
], W3);
B("Trạng từ tần suất đứng **sau động từ** đã chia: _Je mange souvent au restaurant._ Với động từ phản thân: _Je me lève toujours tôt._");
B("**parfois, de temps en temps** có thể đứng đầu câu: _Parfois, je vais à la piscine._");
B("**ne... jamais** bao quanh động từ như ne... pas, và sau jamais thì un, une, des thành **de**: _Je ne prends jamais de café._");
H3("d) Ví dụ");
B("_Tu as l'heure ? Il est midi moins dix._ • _Le magasin ouvre à quelle heure ?_ • _Il fait rarement la vaisselle._ • _Nous allons toujours chez mamie le dimanche._ • _Elle ne se couche jamais avant minuit._");
H3("e) Người Việt hay sai");
T(["Câu sai", "Câu đúng", "Giải thích"], [
  ["Quelle heure tu te lèves ?", "À quelle heure tu te lèves ?", "Giờ của hoạt động: à quelle heure"],
  ["Je souvent mange au restaurant.", "Je mange souvent au restaurant.", "Trạng từ sau động từ"],
  ["Je jamais fais du sport.", "Je ne fais jamais de sport.", "ne... jamais, và du → de"],
  ["Il est 8 heures et demi.", "Il est 8 heures et demie.", "demie sau heures (giống cái); midi et demi"],
], W3);
H3("f) Bài tập");
EX("Bài NP4.1 (Bậc 1) Câu hỏi nào?", "Associez la question et la réponse.", ["Quelle heure est-il ? → ___", "À quelle heure tu te couches ? → ___", "Tu fais souvent du sport ? → ___", "Quand est-ce que tu vas à la piscine ? → ___", "De quelle heure à quelle heure tu travailles ? → ___", "Tu vas combien de fois par semaine au marché ? → ___", "Le film commence à quelle heure ? → ___", "Combien de temps dure le cours ? → ___"]);
P("Réponses : a. Le mercredi. • b. De 8 h à 16 h. • c. Il est trois heures. • d. À 20 h 45. • e. Deux fois. • f. À onze heures. • g. Une heure et demie. • h. Non, rarement.");
A("NP4.1", "1c • 2f • 3h • 4a • 5b • 6e • 7d • 8g");
EX("Bài NP4.2 (Bậc 2) Đặt trạng từ đúng chỗ", "Mettez l'adverbe à la bonne place.", ["Je prends le bus. (souvent)", "Il se lève tôt. (toujours)", "Nous allons au cinéma. (rarement)", "Elle fait la vaisselle. (souvent)", "Tu manges à la cantine ? (toujours)", "Je bois du café. (ne... jamais)", "Ils font du sport. (ne... jamais)", "Vous vous couchez tard ? (souvent)", "On va au restaurant. (parfois)", "Elle se maquille. (ne... jamais)"]);
A("NP4.2", "1. Je prends souvent le bus. • 2. Il se lève toujours tôt. • 3. Nous allons rarement au cinéma. • 4. Elle fait souvent la vaisselle. • 5. Tu manges toujours à la cantine ? • 6. Je ne bois jamais de café. • 7. Ils ne font jamais de sport. • 8. Vous vous couchez souvent tard ? • 9. On va parfois au restaurant. / Parfois, on va au restaurant. • 10. Elle ne se maquille jamais.");
EX("Bài NP4.3 (Bậc 3) Đặt câu hỏi cho phần in đậm", "Posez la question.", ["Je me lève **à 6 h**.", "Il est **midi**.", "Je travaille **de 8 h à 17 h**.", "Elle fait du yoga **le jeudi**.", "Nous allons au cinéma **une fois par mois**.", "Le train part **à 14 h 20**.", "Oui, je fais **souvent** la cuisine.", "Le cours dure **deux heures**.", "Ils vont à la piscine **le samedi matin**.", "Il se couche **à minuit**."]);
A("NP4.3", "1. À quelle heure tu te lèves ? • 2. Quelle heure est-il ? • 3. De quelle heure à quelle heure tu travailles ? • 4. Quand est-ce qu'elle fait du yoga ? / Elle fait du yoga quel jour ? • 5. Vous allez au cinéma combien de fois par mois ? • 6. Le train part à quelle heure ? • 7. Tu fais souvent la cuisine ? • 8. Combien de temps dure le cours ? • 9. Quand est-ce qu'ils vont à la piscine ? • 10. À quelle heure il se couche ?");
EX("Bài NP4.4 (Bậc 4) Khảo sát lớp", "Préparez 6 questions (heure, fréquence) et posez-les à deux camarades. Notez les réponses dans un tableau et écrivez 3 phrases de comparaison.", ["___"]);
A("NP4.4", "Gợi ý câu hỏi: À quelle heure tu te lèves ? • Tu prends le petit-déjeuner tous les jours ? • Tu vas au travail / à l'école comment ? • Tu fais souvent du sport ? • Tu regardes la télé le soir ? • À quelle heure tu te couches ? Câu so sánh: Lan se lève à 6 h, mais Minh se lève à 7 h. Nous faisons souvent du sport.");

// ---- 3.5
H3("Làm quen Nói phần 2: đặt câu hỏi từ thẻ từ khoá");
NOTE("Nói phần 2 (Échange d'informations):", "Ở bài kiểm tra giữa chặng 1 và đề DELF A1, bạn rút thẻ, mỗi thẻ chỉ có MỘT từ khoá (« Réveil ? »). Bạn phải biến nó thành **một câu hỏi đầy đủ có động từ** và hỏi giám khảo. Ví dụ: Réveil ? → À quelle heure est-ce que vous vous réveillez ? • Sport ? → Vous faites du sport ? • Famille ? → Vous avez des frères et sœurs ? Hỏi giám khảo thì dùng **vous**. Không đọc to từ khoá rồi dừng: « Sport ? » một mình không được điểm.");
T(["Thẻ", "Câu hỏi mẫu"], [
  ["Prénom ?", "Comment est-ce que vous vous appelez ?"], ["Famille ?", "Vous avez des enfants ?"], ["Réveil ?", "À quelle heure est-ce que vous vous réveillez ?"],
  ["Petit-déjeuner ?", "Qu'est-ce que vous prenez au petit-déjeuner ?"], ["Sport ?", "Vous faites du sport ? Quand ?"], ["Week-end ?", "Qu'est-ce que vous faites le week-end ?"],
], W2);
P("Trên FRACILE: luyện với giám khảo AI ở cuối bài « Hỏi giờ và hỏi tần suất » (6 thẻ, giám khảo trả lời từng câu hỏi của bạn).");
H2("3.5 Giới từ thời gian");
H3("a) Văn bản dẫn nhập: thông tin câu lạc bộ thể thao");
P("_Club Sport Plus : ouvert du lundi au samedi, de 7 h à 22 h. Fermé le dimanche. Cours de yoga le mardi et le jeudi à 18 h 30. Cours de natation pour enfants le mercredi après-midi. Attention : lundi 25 mai, le club est fermé. En été, en juillet et en août, le club ouvre à 8 h._");
H3("b) Quan sát");
EX("", "", ["Tìm các giới từ đi với giờ (à, de... à).", "« le mardi » và « lundi 25 mai » khác nhau thế nào?", "Với tháng và mùa, dùng giới từ gì?"]);
H3("c) Quy tắc");
T(["Dùng với", "Giới từ", "Ví dụ"], [
  ["Giờ chính xác", "à", "à 8 h, à midi, à minuit"],
  ["Khoảng giờ, ngày", "de... à • du... au", "de 9 h à 17 h • du lundi au vendredi"],
  ["Ngày trong tuần (thói quen)", "le + ngày", "le lundi, le samedi (mọi thứ...)"],
  ["Ngày cụ thể (một lần)", "không giới từ", "lundi, samedi prochain, lundi 25 mai"],
  ["Buổi trong ngày", "le matin, l'après-midi, le soir", "Je travaille le matin."],
  ["Tháng, năm", "en", "en mai, en 2026"],
  ["Mùa", "en été, en automne, en hiver • au printemps", "Au printemps, il fait doux."],
  ["Ngày tháng", "le + số + tháng", "le 14 juillet, le 1er janvier"],
  ["Khoảng thời gian chung", "pendant, vers (khoảng)", "pendant les vacances • vers 8 h"],
], W3);
H3("d) Ví dụ");
B("_Je travaille du lundi au vendredi, de 8 h 30 à 17 h 30._ • _Le samedi, je fais les courses._ • _Samedi, je vais au mariage de ma cousine._ • _En août, nous partons en vacances._ • _Je rentre vers 19 h._ • _Au printemps, je me promène souvent._");
H3("e) Người Việt hay sai");
T(["Câu sai", "Câu đúng", "Giải thích"], [
  ["Je travaille en lundi.", "Je travaille le lundi.", "Ngày trong tuần: le (thói quen)"],
  ["Le cours est à 9 h jusqu'à 11 h.", "Le cours est de 9 h à 11 h.", "Khoảng giờ: de... à"],
  ["en printemps", "au printemps", "Ngoại lệ: au printemps"],
  ["Je pars dans mai.", "Je pars en mai.", "Tháng: en"],
  ["Rendez-vous en 10 heures.", "Rendez-vous à 10 heures.", "Giờ chính xác: à"],
], W3);
H3("f) Bài tập");
EX("Bài NP5.1 (Bậc 1) Chọn giới từ", "Choisissez.", ["Le cours commence (à / en) ___ 9 h.", "Je travaille (de / à) ___ 8 h à 16 h.", "Nous partons (en / au) ___ juillet.", "Il fait froid (en / au) ___ hiver.", "Le musée est fermé (le / en) ___ lundi.", "(Au / En) ___ printemps, les fleurs sont belles.", "Le magasin est ouvert (du / de) ___ lundi au samedi.", "Mon anniversaire est (le / en) ___ 3 mars.", "Je rentre (vers / en) ___ 18 h.", "On se voit (à / en) ___ midi ?"]);
A("NP5.1", "1. à • 2. de • 3. en • 4. en • 5. le • 6. Au • 7. du • 8. le • 9. vers • 10. à");
EX("Bài NP5.2 (Bậc 2) Điền giới từ (nếu cần)", "Complétez avec à, de, du, au, en, le ou rien (∅).", ["Le restaurant est ouvert ___ 12 h ___ 14 h 30.", "___ samedi prochain, je vais à Paris.", "___ dimanche, je me repose toujours.", "La bibliothèque est ouverte ___ mardi ___ samedi.", "Nous allons à la mer ___ août.", "Je me lève ___ 6 h ___ semaine.", "___ été, il fait chaud.", "Le film finit ___ minuit.", "Il est né ___ 2010.", "Rendez-vous ___ 15 h devant la gare."]);
A("NP5.2", "1. de / à • 2. ∅ • 3. Le • 4. du / au • 5. en • 6. à / en • 7. En • 8. à • 9. en • 10. à");
EX("Bài NP5.3 (Bậc 3) Đọc lịch và viết câu", "[HÌNH: bảng giờ mở cửa thư viện: Lundi fermé • Mardi à vendredi 10 h à 19 h • Samedi 9 h à 17 h • Dimanche fermé • Fermeture exceptionnelle samedi 12 avril] Répondez avec une phrase complète.", ["La bibliothèque est ouverte quels jours ?", "Quels sont les horaires le mercredi ?", "Elle ouvre à quelle heure le samedi ?", "Elle est ouverte le lundi ?", "Elle est ouverte samedi 12 avril ?", "Elle ferme à quelle heure le vendredi ?"]);
A("NP5.3", "1. Elle est ouverte du mardi au samedi. • 2. Le mercredi, elle est ouverte de 10 h à 19 h. • 3. Le samedi, elle ouvre à 9 h. • 4. Non, elle est fermée le lundi. • 5. Non, samedi 12 avril, elle est fermée. • 6. Le vendredi, elle ferme à 19 h.");
EX("Bài NP5.4 (Bậc 4) Lịch tuần của em", "[TP] Écrivez vos horaires de travail et vos activités de la semaine (6 phrases) / [JR] Décrivez votre emploi du temps (6 phrases). Utilisez à, de... à, du... au, le + jour.", ["___"]);
A("NP5.4", "Gợi ý [TP]: Je travaille du lundi au vendredi, de 8 h à 17 h. Le midi, je déjeune à 12 h. Le mardi soir, je fais du yoga. Le samedi, je fais les courses. Le dimanche, je vais chez mes parents. En août, je prends mes vacances. Gợi ý [JR]: J'ai cours du lundi au samedi. Le lundi, j'ai maths de 8 h à 9 h. La récré est à 10 h. Le mercredi après-midi, je n'ai pas cours. Le jeudi, j'ai sport. Je rentre à la maison à 17 h.");
// ================= 4. GIAO TIẾP =================
BR();
H1("4. Giao tiếp");
dialog("4.1 [TP] Hẹn lịch họp với đồng nghiệp", [
  "**Sophie :** Bonjour Minh ! On doit faire une réunion pour le projet. Tu es libre quand ?",
  "**Minh :** Bonjour Sophie. Lundi, je suis occupé toute la journée. Mardi matin, peut-être ?",
  "**Sophie :** Mardi matin, je ne peux pas : j'ai un rendez-vous chez le dentiste à 10 h.",
  "**Minh :** Et mardi après-midi ?",
  "**Sophie :** Oui, à partir de 14 h, c'est possible. Tu préfères 14 h ou 15 h ?",
  "**Minh :** 15 h, c'est mieux. Je déjeune avec un client à 13 h.",
  "**Sophie :** D'accord. La réunion dure combien de temps ?",
  "**Minh :** Une heure, une heure et demie maximum.",
  "**Sophie :** Parfait. On fait la réunion dans la salle 204 ?",
  "**Minh :** Oui, très bien. J'envoie un email à toute l'équipe.",
  "**Sophie :** Merci ! Alors, mardi à 15 h, salle 204.",
  "**Minh :** C'est noté. À mardi !",
],
  "Sophie: Chào Minh! Mình phải họp về dự án. Anh rảnh lúc nào? • Minh: Chào Sophie. Thứ hai tôi bận cả ngày. Có lẽ sáng thứ ba? • Sophie: Sáng thứ ba tôi không được: tôi có hẹn nha sĩ lúc 10 giờ. • Minh: Thế chiều thứ ba? • Sophie: Được, từ 14 giờ thì được. Anh muốn 14 giờ hay 15 giờ? • Minh: 15 giờ thì tốt hơn. Tôi ăn trưa với khách hàng lúc 13 giờ. • Sophie: Được. Cuộc họp kéo dài bao lâu? • Minh: Một tiếng, tối đa một tiếng rưỡi. • Sophie: Tốt. Họp ở phòng 204 nhé? • Minh: Vâng, được. Tôi sẽ gửi email cho cả nhóm. • Sophie: Cảm ơn! Vậy thứ ba lúc 15 giờ, phòng 204. • Minh: Ghi nhận rồi. Hẹn thứ ba!",
  ["Pourquoi Minh ne peut pas lundi ?", "Pourquoi Sophie ne peut pas mardi matin ?", "Qu'est-ce que Minh fait à 13 h mardi ?", "La réunion est quel jour, à quelle heure, où ?", "La réunion dure combien de temps ?"],
  "HT 4.1", "1. Il est occupé toute la journée. • 2. Elle a un rendez-vous chez le dentiste à 10 h. • 3. Il déjeune avec un client. • 4. Mardi, à 15 h, salle 204. • 5. Une heure, une heure et demie maximum.");
dialog("4.2 [TP] Khảo sát về nếp sinh hoạt", [
  "**Enquêtrice :** Bonjour monsieur, c'est pour une enquête sur la vie quotidienne. Vous avez cinq minutes ?",
  "**M. Lambert :** Oui, d'accord.",
  "**Enquêtrice :** À quelle heure vous vous levez en semaine ?",
  "**M. Lambert :** À six heures moins le quart. Je suis boulanger, je commence tôt !",
  "**Enquêtrice :** Vous prenez un petit-déjeuner ?",
  "**M. Lambert :** Oui, toujours : un café et une tartine.",
  "**Enquêtrice :** Vous allez au travail comment ?",
  "**M. Lambert :** À pied. La boulangerie est à cinq minutes de chez moi.",
  "**Enquêtrice :** Vous faites souvent du sport ?",
  "**M. Lambert :** Non, rarement. Je suis trop fatigué le soir.",
  "**Enquêtrice :** Et qui fait le ménage chez vous ?",
  "**M. Lambert :** Ma femme et moi. Moi, je fais la cuisine et elle fait les courses.",
  "**Enquêtrice :** Dernière question : vous vous couchez à quelle heure ?",
  "**M. Lambert :** Vers vingt et une heures. Je ne regarde jamais la télé le soir !",
],
  "Người khảo sát: Chào ông, đây là cuộc khảo sát về sinh hoạt hằng ngày. Ông có năm phút không ạ? • Ông Lambert: Có, được. • Người khảo sát: Ngày thường ông dậy lúc mấy giờ? • Ông Lambert: Lúc 6 giờ kém 15. Tôi là thợ làm bánh mì, tôi bắt đầu sớm! • Người khảo sát: Ông có ăn sáng không? • Ông Lambert: Có, luôn luôn: một cà phê và một lát bánh mì phết bơ. • Người khảo sát: Ông đi làm bằng gì? • Ông Lambert: Đi bộ. Tiệm bánh cách nhà tôi năm phút. • Người khảo sát: Ông có hay chơi thể thao không? • Ông Lambert: Không, hiếm khi. Buổi tối tôi mệt quá. • Người khảo sát: Ở nhà ông ai dọn dẹp? • Ông Lambert: Vợ tôi và tôi. Tôi nấu ăn, còn vợ tôi đi chợ. • Người khảo sát: Câu hỏi cuối: ông đi ngủ lúc mấy giờ? • Ông Lambert: Khoảng 21 giờ. Tôi không bao giờ xem tivi buổi tối!",
  ["Quelle est la profession de M. Lambert ?", "Il se lève à quelle heure ?", "Il va au travail comment ?", "Pourquoi il fait rarement du sport ?", "Qui fait les courses ?"],
  "HT 4.2", "1. Il est boulanger. • 2. À six heures moins le quart (5 h 45). • 3. À pied. • 4. Il est trop fatigué le soir. • 5. Sa femme.");
dialog("4.3 [JR] So sánh thời gian biểu với bạn trao đổi", [
  "**Lucie :** Au Vietnam, tu commences l'école à quelle heure ?",
  "**Linh :** À sept heures ! Et je finis à onze heures et demie le matin.",
  "**Lucie :** Sept heures ? C'est tôt ! Moi, je commence à huit heures et demie et je finis à cinq heures moins le quart.",
  "**Linh :** Tu manges où à midi ?",
  "**Lucie :** À la cantine, de midi à une heure et demie. Et toi ?",
  "**Linh :** Je rentre à la maison et je déjeune avec ma grand-mère. Après, je fais la sieste.",
  "**Lucie :** La sieste ? Génial ! Et le mercredi, tu as cours ?",
  "**Linh :** Oui, tous les jours sauf le dimanche. Et toi ?",
  "**Lucie :** Le mercredi après-midi, je n'ai pas cours. Je fais de la danse.",
  "**Linh :** Tu as beaucoup de devoirs ?",
  "**Lucie :** Oui, une heure tous les soirs. C'est long !",
  "**Linh :** Moi aussi ! Et le soir, je vais souvent au cours d'anglais.",
],
  "Lucie: Ở Việt Nam, bạn vào học lúc mấy giờ? • Linh: Bảy giờ! Và mình tan học lúc 11 giờ rưỡi sáng. • Lucie: Bảy giờ? Sớm thế! Mình vào học lúc 8 giờ rưỡi và tan lúc 5 giờ kém 15. • Linh: Buổi trưa bạn ăn ở đâu? • Lucie: Ở căng tin, từ 12 giờ đến 1 giờ rưỡi. Còn bạn? • Linh: Mình về nhà ăn trưa với bà. Sau đó mình ngủ trưa. • Lucie: Ngủ trưa á? Tuyệt quá! Thế thứ tư bạn có học không? • Linh: Có, ngày nào cũng học trừ chủ nhật. Còn bạn? • Lucie: Chiều thứ tư mình được nghỉ. Mình học nhảy. • Linh: Bạn có nhiều bài tập không? • Lucie: Có, mỗi tối một tiếng. Lâu lắm! • Linh: Mình cũng vậy! Và buổi tối mình hay đi học tiếng Anh.",
  ["Linh commence l'école à quelle heure ?", "Lucie finit l'école à quelle heure ?", "Où déjeune Lucie ?", "Qu'est-ce que Linh fait après le déjeuner ?", "Qu'est-ce que Lucie fait le mercredi après-midi ?"],
  "HT 4.3", "1. À sept heures. • 2. À cinq heures moins le quart (16 h 45). • 3. À la cantine. • 4. Elle fait la sieste. • 5. Elle fait de la danse.");
dialog("4.4 [JR] Rủ bạn đi chơi sau giờ học", [
  "**Tom :** Salut Inès ! On va au skatepark après les cours ?",
  "**Inès :** Aujourd'hui ? Je ne peux pas, j'ai mon cours de piano à 17 h.",
  "**Tom :** Dommage ! Et demain ?",
  "**Inès :** Demain, c'est mercredi. Le matin, j'ai cours, mais l'après-midi je suis libre.",
  "**Tom :** Super ! On se retrouve à quelle heure ?",
  "**Inès :** Je déjeune à la maison, puis je promène le chien. Vers 14 h 30 ?",
  "**Tom :** OK. On se retrouve où ?",
  "**Inès :** Devant la boulangerie, à côté du collège.",
  "**Tom :** D'accord. Tu prends ton skate ?",
  "**Inès :** Non, je n'ai pas de skate. Je prends mon vélo.",
  "**Tom :** Pas de problème. Je dois rentrer à 18 h pour le dîner.",
  "**Inès :** Moi aussi. À demain !",
],
  "Tom: Chào Inès! Sau giờ học mình đi công viên trượt ván không? • Inès: Hôm nay à? Mình không được, mình có lớp piano lúc 17 giờ. • Tom: Tiếc thế! Còn mai? • Inès: Mai là thứ tư. Buổi sáng mình có học, nhưng buổi chiều mình rảnh. • Tom: Tuyệt! Mình gặp nhau lúc mấy giờ? • Inès: Mình ăn trưa ở nhà, rồi dắt chó đi dạo. Khoảng 14 giờ 30 nhé? • Tom: Ừ. Gặp ở đâu? • Inès: Trước tiệm bánh mì, cạnh trường. • Tom: Được. Bạn mang ván trượt không? • Inès: Không, mình không có ván. Mình đi xe đạp. • Tom: Không sao. Mình phải về nhà lúc 18 giờ để ăn tối. • Inès: Mình cũng vậy. Hẹn mai nhé!",
  ["Pourquoi Inès ne peut pas aujourd'hui ?", "Quel jour sont-ils libres ?", "Qu'est-ce qu'Inès fait avant le rendez-vous ?", "Le rendez-vous est où, à quelle heure ?", "Inès vient avec quoi ?"],
  "HT 4.4", "1. Elle a un cours de piano à 17 h. • 2. Mercredi (demain) après-midi. • 3. Elle déjeune à la maison et promène le chien. • 4. Devant la boulangerie, à côté du collège, vers 14 h 30. • 5. Avec son vélo.");

H2("4.5 Mẫu câu chức năng");
T(["Chức năng", "Mẫu câu", "Ghi chú"], [
  ["Hỏi giờ", "Quelle heure est-il ? / Vous avez l'heure, s'il vous plaît ?", "Với người lạ: vous"],
  ["Nói giờ", "Il est trois heures pile. / Il est presque midi.", "pile: đúng; presque: gần"],
  ["Hỏi lịch của ai", "Tu es libre samedi ? / Vous êtes disponible quand ?", ""],
  ["Rủ", "On va au cinéma ? / Tu veux venir avec moi ? / Ça te dit de... ?", "Ça te dit: thân mật"],
  ["Nhận lời", "D'accord ! / Avec plaisir ! / Bonne idée ! / Pourquoi pas ?", ""],
  ["Từ chối có lý do", "Désolé(e), je ne peux pas, j'ai cours. / Je suis pris(e).", "Luôn nói lý do"],
  ["Đề nghị giờ khác", "Et samedi, ça va ? / Plutôt à 15 h ?", ""],
  ["Hẹn giờ", "On se retrouve à quelle heure ? / Rendez-vous à 14 h.", ""],
  ["Hẹn chỗ", "On se retrouve où ? / Devant le cinéma.", ""],
  ["Xác nhận", "C'est noté. / Alors, c'est d'accord pour samedi 10 h.", ""],
  ["Báo muộn", "Je suis en retard, désolé(e) ! J'arrive dans dix minutes.", ""],
  ["Hủy, đổi lịch", "Je dois annuler notre rendez-vous. / On peut changer l'heure ?", "Từ khóa trong tin nhắn thoại"],
  ["Hỏi giờ mở cửa", "Le magasin ouvre à quelle heure ? / Vous fermez à quelle heure ?", ""],
  ["Kể thói quen", "D'habitude, je... / En général, je... / Tous les matins, je...", ""],
  ["Kể trình tự", "D'abord... ensuite... puis... après... enfin...", "Nối các hoạt động"],
  ["Hỏi tần suất", "Tu fais ça souvent ? / Combien de fois par semaine ?", ""],
  ["Nói không thích", "Je déteste me lever tôt. / Je n'aime pas faire la vaisselle.", ""],
  ["Nói thích", "J'adore faire la grasse matinée.", "ngủ nướng"],
  ["Hỏi việc nhà", "Qui fait la cuisine chez toi ?", ""],
  ["Chào khi hẹn xong", "À samedi ! / À tout à l'heure ! / À demain !", ""],
], W3);
H2("4.6 Đóng vai");
EX("", null, [
  "**Tình huống 1 (dùng chung). Tìm giờ rảnh chung.** [HÌNH: hai lịch tuần A và B, mỗi lịch có 6 ô đã kín (cours de piano lundi 17 h, dentiste mardi 10 h, sport jeudi 18 h...), chỉ có một khoảng trống chung: samedi 15 h à 18 h] Mỗi người cầm một lịch, không nhìn lịch của bạn. Hỏi và trả lời để tìm thời gian đi xem phim cùng nhau.",
  "**Tình huống 2 [TP].** Em gọi điện cho phòng khám để đổi lịch hẹn: nói tên, ngày giờ cũ, lý do, đề nghị ngày giờ mới, xác nhận.",
  "**Tình huống 2 [JR].** Em rủ bạn đi bơi cuối tuần. Bạn bận buổi sáng thứ bảy. Hai người thống nhất ngày, giờ, chỗ gặp và mang gì.",
  "**Tình huống 3. Phỏng vấn « Une journée typique ».** Một người là nhà báo, hỏi 8 câu về một ngày bình thường (giờ dậy, đi làm hoặc đi học, ăn trưa, việc nhà, thể thao, giờ ngủ). Đổi vai.",
]);

// ================= 5. NGỮ ÂM =================
H1("5. Ngữ âm và chính tả");
H2("5.1 Âm [y] và [u]");
P("**[y]** (chữ **u**): môi tròn và chu ra như khi nói « u », nhưng lưỡi đặt như khi nói « i ». Mẹo: nói « i » rồi giữ nguyên lưỡi, tròn môi lại. **[u]** (chữ **ou**): giống « u » tiếng Việt. Người Việt hay đọc **tu** thành « tu » tiếng Việt, tức là thành **tout**: hai từ khác nghĩa.");
T(["[y] (u)", "[u] (ou)", "Nghĩa"], [
  ["tu", "tout", "bạn / tất cả"], ["vu", "vous", "đã thấy / các bạn"], ["rue", "roue", "đường phố / bánh xe"], ["dessus", "dessous", "bên trên / bên dưới"],
  ["pu", "pou", "đã có thể / con chấy"], ["bu", "bout", "đã uống / đầu mút"], ["lu", "loup", "đã đọc / chó sói"], ["su", "sous", "đã biết / dưới"],
  ["nu", "nous", "trần truồng / chúng tôi"], ["du", "doux", "của (mạo từ) / dịu"],
], W3);
EX("Bài NA1. Nghe và chọn (Bậc 1)", "[AUDIO: CD3-PHON-01] Écoutez et cochez le mot entendu.", ["tu / tout", "rue / roue", "vu / vous", "dessus / dessous", "lu / loup", "nu / nous", "du / doux", "su / sous", "bu / bout", "pu / pou"]);
NOTE("Bản chép lời:", "1. tout • 2. rue • 3. vous • 4. dessus • 5. loup • 6. nous • 7. du • 8. sous • 9. bu • 10. pou");
A("NA1", "1. tout • 2. rue • 3. vous • 4. dessus • 5. loup • 6. nous • 7. du • 8. sous • 9. bu • 10. pou");
EX("Bài NA2. [y] hay [u] trong câu? (Bậc 2)", "[AUDIO: CD3-PHON-02] Écoutez. Combien de fois entendez-vous le son [y] ?", ["Tu bois du jus ?", "Nous allons dans la rue.", "Où est le bus ?", "Il fume une cigarette.", "Je joue avec Lucie.", "Tu travailles tous les jours ?", "Le musée ouvre le lundi.", "Vous voulez une soupe ?"]);
A("NA2", "1. 3 (tu, du, jus) • 2. 1 (rue) • 3. 1 (bus) • 4. 2 (fume, une) • 5. 1 (Lucie) • 6. 1 (tu) • 7. 2 (musée, lundi) • 8. 1 (une)");
H2("5.2 Nối âm trong động từ phản thân");
P("Với **nous, vous** trước động từ bắt đầu bằng nguyên âm hoặc h câm, âm **s** được đọc thành **[z]** và nối sang: _nous‿nous‿habillons_ [nunuzabijɔ̃], _vous‿vous‿appelez_ [vuvuzaple]. Với **ils, elles** + động từ phản thân bắt đầu bằng phụ âm: không nối (_ils se lèvent_). Khi có nguyên âm, so sánh: _ils s'habillent_ [ilsabij] với _ils‿habitent_ [ilzabit] (không phản thân, nối [z]).");
EX("Bài NA3. Đọc to, đánh dấu ‿ nếu có nối âm (Bậc 2)", "Lisez et marquez les liaisons.", ["Nous nous habillons.", "Vous vous appelez comment ?", "Ils se lèvent tôt.", "Elles s'amusent.", "Nous nous levons.", "Vous vous habillez vite.", "Ils habitent à Lyon.", "Nous nous amusons bien."]);
A("NA3", "1. Nous nous‿habillons. • 2. Vous vous‿appelez comment ? • 3. Không nối. • 4. Không nối [z] (s' là [s]). • 5. Không nối. • 6. Vous vous‿habillez vite. • 7. Ils‿habitent à Lyon. • 8. Nous nous‿amusons bien.");
H2("5.3 Chính tả: dictée");
P("[AUDIO: CD3-PHON-03] Nghe và viết (đọc 3 lần).");
NOTE("Bản chép lời dictée (56 từ):", "Le matin, je me lève à six heures et demie. Je me douche, je m'habille et je prends le petit-déjeuner. Nous mangeons toujours ensemble. Ensuite, je vais au bureau en bus. Je travaille de neuf heures à cinq heures. Le soir, je fais souvent du sport. Je ne regarde jamais la télévision.");
P("Điểm cần chú ý khi chữa: _six heures et demie_ (demie có e) • _je me lève_ (è) • _nous mangeons_ (ge) • _au bureau_ • _de... à_ • _je ne regarde jamais_.");
H2("5.4 Câu đọc nhanh");
B("_Tu t'es vu quand t'as bu ?_ (luyện [y])");
B("_Douze douches douces._ (luyện [u])");
B("_Une tortue têtue tue tout._");

// ================= 6. ĐỌC HIỂU =================
BR();
H1("6. Đọc hiểu theo chủ đề");
H2("6.1 [TP] Bài báo « Une journée avec... Paul, boulanger »");
P("_Paul a 38 ans. Il est boulanger à Toulouse. Sa journée commence très tôt : il se lève à 3 h du matin ! Il prend un café et il va à la boulangerie à vélo. De 4 h à 7 h, il prépare le pain et les croissants. La boulangerie ouvre à 7 h. Sa femme, Marie, vend le pain au magasin. À 13 h, Paul rentre à la maison. Il déjeune avec ses enfants, puis il fait la sieste de 14 h à 16 h. L'après-midi, il fait les courses ou il joue avec ses enfants. Le soir, il dîne à 19 h et il se couche à 20 h 30. « Je ne sors jamais le soir, mais j'adore mon travail ! » La boulangerie est fermée le lundi : c'est son jour de repos._");
EX("Câu hỏi", "Répondez.", ["Paul se lève à quelle heure ?", "Il va à la boulangerie comment ?", "Qu'est-ce qu'il fait de 4 h à 7 h ?", "Qui vend le pain ?", "Qu'est-ce qu'il fait après le déjeuner ?", "Vrai ou faux : Paul sort souvent le soir. Justifiez.", "Quel est son jour de repos ?"]);
A("6.1 [TP]", "1. À 3 h du matin. • 2. À vélo. • 3. Il prépare le pain et les croissants. • 4. Sa femme, Marie. • 5. Il fait la sieste (de 14 h à 16 h). • 6. Faux : « Je ne sors jamais le soir ». • 7. Le lundi.");
H2("6.1 [JR] Bài báo « Une journée avec... Chloé, jeune nageuse »");
P("_Chloé a 14 ans. Elle est en quatrième et elle fait de la natation en compétition. Elle se lève à 5 h 45 tous les jours de la semaine. De 6 h 15 à 7 h 30, elle nage à la piscine. Ensuite, elle prend le petit-déjeuner et elle va au collège en bus. Elle a cours de 8 h 30 à 16 h 30. Le mercredi après-midi, elle n'a pas cours : elle fait de la musculation. Après l'école, elle fait ses devoirs à la maison pendant une heure. Elle dîne à 19 h et elle se couche à 21 h. « Je suis souvent fatiguée, mais j'adore nager ! » Le dimanche, elle se repose et elle voit ses amis._");
EX("Câu hỏi", "Répondez.", ["Chloé est dans quelle classe ?", "Elle se lève à quelle heure ?", "Elle nage combien de temps le matin ?", "Elle va au collège comment ?", "Qu'est-ce qu'elle fait le mercredi après-midi ?", "Vrai ou faux : Chloé fait ses devoirs à la bibliothèque. Justifiez.", "Qu'est-ce qu'elle fait le dimanche ?"]);
A("6.1 [JR]", "1. En quatrième. • 2. À 5 h 45. • 3. Une heure et quart (de 6 h 15 à 7 h 30). • 4. En bus. • 5. De la musculation. • 6. Faux : « elle fait ses devoirs à la maison ». • 7. Elle se repose et elle voit ses amis.");
H2("6.2 Thời gian biểu tuần");
H3("[TP] Lịch làm việc của Hoa (agenda)");
T(["Jour", "Matin", "Après-midi", "Soir"], [
  ["Lundi", "Travail 9 h à 12 h", "Travail 13 h 30 à 18 h", "Yoga 19 h"],
  ["Mardi", "Réunion 9 h 30", "Travail 13 h 30 à 18 h", "Dîner chez Lan 20 h"],
  ["Mercredi", "Télétravail", "Télétravail", "Libre"],
  ["Jeudi", "Travail 9 h à 12 h", "Dentiste 15 h", "Yoga 19 h"],
  ["Vendredi", "Travail 9 h à 12 h", "Travail 13 h 30 à 16 h", "Cinéma avec Paul 20 h 30"],
  ["Samedi", "Marché", "Ménage", "Libre"],
], W4);
EX("Câu hỏi", "Répondez.", ["Hoa fait du yoga quels jours ?", "Quel jour elle travaille à la maison ?", "Elle a rendez-vous chez le dentiste quand ?", "Le vendredi, elle finit le travail à quelle heure ?", "Elle est libre quels soirs ?", "Qu'est-ce qu'elle fait le samedi matin ?", "Avec qui elle va au cinéma ?"]);
A("6.2 [TP]", "1. Le lundi et le jeudi (à 19 h). • 2. Le mercredi (télétravail). • 3. Jeudi à 15 h. • 4. À 16 h. • 5. Le mercredi et le samedi. • 6. Elle va au marché. • 7. Avec Paul.");
H3("[JR] Emploi du temps de Nathan (6e B)");
T(["Heure", "Lundi / Mardi", "Mercredi / Jeudi", "Vendredi"], [
  ["8 h 30 à 9 h 30", "Lun : Français • Mar : Maths", "Mer : Anglais • Jeu : Histoire", "Sciences"],
  ["9 h 30 à 10 h 30", "Lun : Maths • Mar : Anglais", "Mer : Maths • Jeu : Français", "Français"],
  ["10 h 30 à 10 h 45", "Récréation", "Récréation", "Récréation"],
  ["10 h 45 à 12 h", "Lun : Histoire • Mar : Musique", "Mer : Français • Jeu : Sciences", "Maths"],
  ["12 h à 13 h 30", "Cantine", "Mer : sortie à 12 h • Jeu : Cantine", "Cantine"],
  ["13 h 30 à 15 h 30", "Lun : Sport • Mar : Arts plastiques", "Mer : pas de cours • Jeu : Sport", "Anglais"],
  ["15 h 30 à 16 h 30", "Lun : Anglais • Mar : Sciences", "Jeu : Technologie", "Club échecs"],
], W4);
EX("Câu hỏi", "Répondez.", ["Nathan a sport quels jours ?", "À quelle heure est la récréation ?", "Le mercredi, il finit à quelle heure ?", "Quel cours il a le mardi à 10 h 45 ?", "Il a combien de cours de maths par semaine ?", "Qu'est-ce qu'il fait le vendredi à 15 h 30 ?", "Il mange à la cantine le mercredi ?"]);
A("6.2 [JR]", "1. Le lundi et le jeudi. • 2. À 10 h 30. • 3. À 12 h. • 4. Musique. • 5. Quatre (lundi, mardi, mercredi, vendredi). • 6. Le club échecs. • 7. Non, il sort à 12 h.");

// ================= 7. LUYỆN ĐỀ =================
BR();
H1("7. Luyện dạng đề DELF A1");
NOTE("Cách làm bài nghe:", "Mỗi tin nhắn được nghe **2 lần**. Có 30 giây đọc câu hỏi trước lần nghe 1, 30 giây giữa hai lần nghe, 30 giây sau lần nghe 2 để hoàn thành. Chính tả không bị trừ điểm. Giáo viên đọc theo bản chép lời nếu chưa có audio.");
H2("7.1 Trọng tâm: Compréhension de l'oral (tin nhắn thoại)");
H3("Bài nghe 1. Bạn rủ đi chơi (5 điểm)");
P("[AUDIO: CD3-CO-01 TP / CD3-CO-01 JR]");
EX("", "Lisez les questions. Écoutez le document et répondez.", [
  "[TP] Antoine propose : A. un restaurant  B. un concert  C. un match / [JR] Max propose : A. le cinéma  B. la piscine  C. le parc  (1 point)",
  "C'est quel jour ? (1 point)",
  "Rendez-vous à quelle heure ? (1 point)",
  "[HÌNH: TP: A. quảng trường có đài phun nước; B. ga tàu; C. hiệu thuốc. JR: A. trạm xe buýt; B. cổng trường; C. tiệm bánh] Rendez-vous où ? (1 point)",
  "Qu'est-ce qu'il faut apporter ? (1 point)",
]);
NOTE("Bản chép lời [TP]:", "Salut Claire, c'est Antoine. Dis, il y a un concert de jazz gratuit dans le parc samedi soir. Tu viens avec moi ? Le concert commence à 21 h, mais on se retrouve à 20 h 15 devant la fontaine, place du Capitole. Apporte une petite couverture pour s'asseoir dans l'herbe. Rappelle-moi au 06 45 81 72 30. Bisous !");
NOTE("Bản chép lời [JR]:", "Salut Léa, c'est Max ! On va à la piscine dimanche après-midi avec Hugo et Sarah. Tu viens ? On se retrouve à 14 h 30 à l'arrêt de bus, devant la mairie. N'oublie pas ton bonnet de bain, c'est obligatoire à la piscine ! Réponds-moi vite. Salut !");
A("Bài nghe 1", "[TP] 1 B • 2 samedi (soir) • 3 20 h 15 • 4 A (fontaine, place) • 5 une (petite) couverture. [JR] 1 B • 2 dimanche (après-midi) • 3 14 h 30 • 4 A (arrêt de bus) • 5 un bonnet de bain.");
H3("Bài nghe 2. Đổi lịch hẹn (6 điểm)");
P("[AUDIO: CD3-CO-02 TP / CD3-CO-02 JR]");
EX("", "Lisez les questions. Écoutez le document et répondez.", [
  "Qui appelle ? A. Un ami  B. Un secrétariat  C. Un collègue  (1 point)",
  "Le rendez-vous de départ est quel jour ? (1 point)",
  "Le nouveau rendez-vous est quel jour ? (1 point)",
  "À quelle heure est le nouveau rendez-vous ? (2 points)",
  "Qu'est-ce qu'il faut faire ? A. Rappeler  B. Envoyer un email  C. Ne rien faire  (1 point)",
]);
NOTE("Bản chép lời [TP]:", "Bonjour madame Nguyen, ici le cabinet du docteur Martin. Votre rendez-vous de mardi à 10 h est annulé : le docteur est malade. Nous vous proposons un nouveau rendez-vous jeudi, non pardon, vendredi 18 avril à 16 h 30. Merci de rappeler le cabinet pour confirmer, au 04 72 85 19 33. Bonne journée !");
NOTE("Bản chép lời [JR]:", "Bonjour, ici le secrétariat du club de tennis. Le cours de Thomas de mercredi à 14 h est annulé : le court est en travaux. Le cours a lieu samedi, à 10 h 15 au lieu de 9 h. Merci de rappeler le club pour confirmer, au 05 61 23 47 88. Bonne journée !");
A("Bài nghe 2", "[TP] 1 B • 2 mardi • 3 vendredi (18 avril). Bẫy: jeudi bị sửa thành vendredi • 4 16 h 30 • 5 A. [JR] 1 B • 2 mercredi • 3 samedi • 4 10 h 15. Bẫy: 9 h là giờ cũ • 5 A.");
H3("Bài nghe 3. Nhờ làm việc nhà và mua đồ (6 điểm)");
P("[AUDIO: CD3-CO-03 TP / CD3-CO-03 JR]");
EX("", "Lisez les questions. Écoutez le document et répondez.", [
  "[TP] Julie rentre à quelle heure ? / [JR] Maman rentre à quelle heure ? (1 point)",
  "[HÌNH: A. rửa bát; B. hút bụi; C. dắt chó; D. tưới cây] Quelles tâches il faut faire ? Cochez 2 images. (2 points)",
  "Qu'est-ce qu'il faut acheter ? (1 point)",
  "Où acheter ? A. Au supermarché  B. À la boulangerie  C. Au marché  (1 point)",
  "Pourquoi ? (1 point)",
]);
NOTE("Bản chép lời [TP]:", "Coucou chéri, c'est Julie. Je rentre tard ce soir, vers 21 h, j'ai une réunion. Tu peux promener le chien et arroser les plantes, s'il te plaît ? Et achète du pain à la boulangerie à côté de la pharmacie, le supermarché est fermé aujourd'hui. Merci ! À ce soir.");
NOTE("Bản chép lời [JR]:", "Coucou Hugo, c'est maman. Je rentre à 19 h 30 ce soir, je suis au travail. Fais la vaisselle et promène le chien, s'il te plaît. Et achète des œufs au supermarché, pour la crêpe partie de ta sœur demain. Il y a de l'argent sur la table de la cuisine. Bisous !");
A("Bài nghe 3", "[TP] 1 vers 21 h • 2 C, D • 3 du pain • 4 B • 5 le supermarché est fermé. [JR] 1 19 h 30 • 2 A, C • 3 des œufs • 4 A • 5 pour la fête (crêpe partie) de sa sœur demain.");
NOTE("Chiến lược rút ra:", "1. Gạch chân từ hỏi trước khi nghe, đoán loại thông tin (giờ, ngày, đồ vật). 2. Tin nhắn có **từ đổi ý**: non pardon, au lieu de, annulé, finalement. Đáp án là thông tin sau các từ này. 3. Lần nghe 1 ghi nhanh số và từ khóa; lần nghe 2 kiểm tra. 4. Câu chọn 2 hình: nghe đủ cả hai việc, đừng dừng ở việc đầu tiên.");
NOTE("Chuẩn bị dạng Nghe bài 4: ghép 5 hội thoại ngắn với 6 hình", "Ở bài kiểm tra giữa chặng 1 và đề DELF A1, bài Nghe 4 có 5 hội thoại rất ngắn và **6 hình**: một hình là **bẫy, không dùng**. Cách làm: 1. Có 30 giây trước khi nghe: nhìn nhanh cả 6 hình, gọi tên bằng tiếng Pháp nơi chốn hoặc hành động của mỗi hình (au café, à la gare, il fait la cuisine...). 2. Mỗi hội thoại chỉ nghe tìm MỘT từ khoá khớp với hình. 3. Không chắc thì để trống, nghe lần 2 rồi điền; hình còn thừa ở cuối thường là hình bẫy. 4. Mỗi hình dùng một lần.");
H2("7.2 Kỹ năng phụ: Compréhension des écrits (lịch hoạt động)");
P("**[TP]** _Médiathèque Jean Moulin. Horaires : mardi et jeudi de 13 h à 19 h • mercredi et samedi de 10 h à 18 h • vendredi de 10 h à 20 h • fermée le dimanche et le lundi. Atelier « Conversation en français » : le samedi de 10 h 30 à 12 h, gratuit, inscription à l'accueil. Prêt de livres : 3 semaines maximum. Fermeture du 1er au 15 août._");
P("**[JR]** _Maison des jeunes « Le Spot ». Ouverte du mardi au samedi, de 14 h à 19 h ; le mercredi de 10 h à 19 h. Activités : théâtre le mardi à 17 h • hip-hop le mercredi à 15 h • jeux vidéo le vendredi de 17 h à 19 h • sortie vélo le samedi à 14 h (apportez votre casque !). Inscription : 10 € par an. Pour les jeunes de 11 à 17 ans._");
EX("", "Répondez aux questions.", [
  "[TP] La médiathèque est ouverte le lundi ? / [JR] Le Spot est ouvert le lundi ? (1 point)",
  "[TP] Le vendredi, elle ferme à quelle heure ? / [JR] Le mercredi, il ouvre à quelle heure ? (1 point)",
  "[TP] L'atelier de conversation est quel jour ? / [JR] Le hip-hop est quel jour ? (1 point)",
  "[TP] Combien coûte l'atelier ? / [JR] Combien coûte l'inscription ? (1 point)",
  "[TP] On peut garder un livre combien de temps ? / [JR] Qu'est-ce qu'il faut apporter pour la sortie vélo ? (2 points)",
]);
A("7.2", "[TP] 1 Non • 2 À 20 h • 3 Le samedi (10 h 30 à 12 h) • 4 Il est gratuit • 5 3 semaines maximum. [JR] 1 Non • 2 À 10 h • 3 Le mercredi (à 15 h) • 4 10 € par an • 5 Son casque.");

// ================= 8. ÔN LẠI =================
H1("8. Ôn lại Chủ đề 1 và 2");
EX("Bài ÔL1. Tính từ sở hữu và giờ", "Complétez.", ["___ (je) frère se lève à 6 h.", "___ (elle) parents travaillent ___ 8 h à 17 h.", "___ (nous) professeur est très patient.", "___ (tu) amie Lucie fait du sport ___ samedi.", "___ (ils) fille va ___ école à pied.", "Ma sœur est (sportif) ___ : elle nage tous les jours."]);
A("ÔL1", "1. Mon • 2. Ses / de • 3. Notre • 4. Ton / le • 5. Leur / à l' • 6. sportive");
EX("Bài ÔL2. Giới thiệu một người trong gia đình và ngày của họ", "Écrivez 6 phrases : nom, âge, physique, profession ou classe, journée (heures), une activité fréquente.", ["___"]);
A("ÔL2", "Bài mẫu: C'est mon père, il s'appelle Tuấn. Il a 50 ans. Il est grand et il porte des lunettes. Il est ingénieur. Il se lève à 5 h 30 et il travaille de 7 h à 16 h. Le dimanche, il fait toujours du vélo.");

// ================= 9. KIỂM TRA =================
BR();
H1("9. Bài kiểm tra cuối chủ đề (25 điểm, 25 phút)");
H2("A. Nghe (6 điểm)");
P("[AUDIO: CD3-TEST-01] Nghe 2 lần.");
EX("", "Répondez.", ["Qui appelle ? (1 point)", "Le rendez-vous est quel jour ? (1 point)", "À quelle heure ? (2 points)", "Où ? (1 point)", "Qu'est-ce qu'il faut apporter ? (1 point)"]);
NOTE("Bản chép lời:", "Salut Nam, c'est Julien. On fait du vélo dimanche ? Rendez-vous à 9 h 15 devant la gare. Prends une bouteille d'eau, il fait chaud ! Salut !");
H2("B. Từ vựng và ngữ pháp (9 điểm)");
EX("", "Complétez.", ["10 h 45 en lettres (langage courant) : ___", "Nous ___ (manger) à 12 h.", "Elle ___ (acheter) le journal.", "Je ___ (se lever) à 7 h.", "Ils ___ (aller) au bureau en métro.", "Vous ___ (faire) du sport ?", "Tu ___ (prendre) le bus ?", "Je bois du café. (ne... jamais) → ___", "Je travaille ___ 9 h ___ 18 h."]);
H2("C. Đọc (5 điểm)");
P("_Piscine municipale : ouverte du lundi au vendredi de 12 h à 20 h, le samedi de 9 h à 18 h. Fermée le dimanche. Cours d'aquagym le mardi et le jeudi à 18 h 30. Entrée : 4 €._");
EX("", "Répondez.", ["La piscine est ouverte le dimanche ? (1 point)", "Le samedi, elle ouvre à quelle heure ? (1 point)", "L'aquagym est quels jours ? (2 points)", "Combien coûte l'entrée ? (1 point)"]);
H2("D. Viết (5 điểm)");
P("_Racontez votre samedi typique (30 à 40 mots) : heures, activités, une tâche ménagère, un mot de fréquence._");
P("Chấm: nội dung đủ 4 yêu cầu (2 đ) • chia động từ đúng, kể cả phản thân (1,5 đ) • giờ và giới từ thời gian đúng (1 đ) • độ dài (0,5 đ).");
A("Bài kiểm tra", "A. 1 Julien (un ami) • 2 dimanche • 3 9 h 15 • 4 devant la gare • 5 une bouteille d'eau. B. 1 onze heures moins le quart • 2 mangeons • 3 achète • 4 me lève • 5 vont • 6 faites • 7 prends • 8 Je ne bois jamais de café. • 9 de / à. C. 1 Non • 2 À 9 h • 3 Le mardi et le jeudi • 4 4 €. D. Theo thang chấm.");

// ================= 10. TỰ ĐÁNH GIÁ =================
H1("10. Tự đánh giá");
T(["Je peux...", "Tốt", "Tạm được", "Chưa"], [
  ["... hỏi và nói giờ (cách nói thường và giờ 24 h)", "", "", ""],
  ["... kể một ngày bình thường của em theo trình tự", "", "", ""],
  ["... dùng động từ phản thân (je me lève...)", "", "", ""],
  ["... chia faire, aller, prendre và manger, acheter, préférer", "", "", ""],
  ["... nói tần suất bằng toujours, souvent, parfois, rarement, ne... jamais", "", "", ""],
  ["... dùng đúng à, de... à, le lundi / lundi, en, au printemps", "", "", ""],
  ["... nói về công việc nhà", "", "", ""],
  ["... hẹn giờ, nhận lời, từ chối và đề nghị giờ khác", "", "", ""],
  ["... hiểu một tin nhắn thoại và ghi đúng ngày, giờ, chỗ hẹn", "", "", ""],
  ["... đọc một thời gian biểu, lịch mở cửa", "", "", ""],
], W4);

// ================= 11. FICHE MÉMO =================
H1("11. Phiếu tổng kết (Fiche mémo)");
T(["Mục", "Ghi nhớ"], [
  ["Giờ", "et quart (15) • et demie (30) • moins le quart (45) • midi, minuit • giờ 24 h trong thông báo: quatorze heures trente"],
  ["-er biến đổi", "nous mangeons • nous commençons • j'achète / nous achetons • je préfère / nous préférons • je m'appelle / nous nous appelons"],
  ["Phản thân", "je me, tu te, il se, nous nous, vous vous, ils se + động từ • m' t' s' trước nguyên âm • je ne me lève pas"],
  ["faire, aller, prendre", "fais, fais, fait, faisons, faites, font • vais, vas, va, allons, allez, vont • prends, prends, prend, prenons, prenez, prennent"],
  ["Đi đâu, làm gì", "aller au / à la / à l' / aux / chez • faire du / de la / de l' • en bus, à pied, à vélo"],
  ["Tần suất", "toujours > souvent > parfois > rarement > ne... jamais • sau động từ • ne... jamais de"],
  ["Giới từ thời gian", "à 8 h • de 9 h à 17 h • du lundi au vendredi • le lundi (mọi thứ hai) / lundi (thứ hai này) • en mai, en été, au printemps"],
  ["Hẹn", "Tu es libre... ? • On se retrouve à quelle heure, où ? • D'accord / Désolé(e), je ne peux pas • Plutôt à... ?"],
  ["Ngữ âm", "tu [y] khác tout [u] • nous‿nous‿habillons"],
], W2);

// ================= 12. ĐÁP ÁN =================
BR();
H1("12. Đáp án");
Object.entries(ANS).forEach(([k, v]) => { H3(k); P(v); });
P("_Các câu hỏi quan sát (mục b) của từng điểm ngữ pháp: giáo viên dẫn dắt để học viên tự nêu quy tắc, đáp án chính là bảng quy tắc ở mục c ngay sau._");

// ================= 13. PHỤ LỤC =================
H1("13. Phụ lục giáo viên");
H2("13.1 Danh sách audio cần thu âm");
T(["Mã", "Nội dung", "Vị trí"], [
  ["CD3-VOC-01", "10 câu có giờ", "TV2"], ["CD3-PHON-01", "10 cặp [y] / [u]", "NA1"], ["CD3-PHON-02", "8 câu đếm âm [y]", "NA2"], ["CD3-PHON-03", "dictée", "5.3"],
  ["CD3-CO-01 TP / JR", "Tin nhắn rủ đi chơi", "7.1 bài 1"], ["CD3-CO-02 TP / JR", "Tin nhắn đổi lịch hẹn", "7.1 bài 2"], ["CD3-CO-03 TP / JR", "Tin nhắn nhờ việc nhà", "7.1 bài 3"],
  ["CD3-TEST-01", "Tin nhắn bài kiểm tra", "9 A"], ["(tùy chọn)", "4 hội thoại mục 4", "4.1 đến 4.4"],
], W3);
P("Tin nhắn thoại mục 7.1: thu với giọng tự nhiên, tốc độ chậm vừa, có tiếng nền nhẹ (đường phố, văn phòng) như đề thật. Mỗi bài để trống 30 giây trước, giữa và sau hai lần nghe.");
H2("13.2 Kế hoạch 6 buổi (90 phút/buổi)");
T(["Buổi", "Nội dung trên lớp", "Bài về nhà"], [
  ["1", "Khởi động 1.1 đến 1.3 (20') • Giờ 2.1, buổi và ngày 2.2 (30') • TV1, TV2 trên lớp (15') • -er biến đổi 3.1 (25')", "TV3, NP1.2, NP1.3"],
  ["2", "Hoạt động hằng ngày 2.3 (20') • Phản thân 3.2 (45') • Hội thoại 4.2 hoặc 4.3 (25')", "TV4, TV6, NP2.2 đến NP2.4"],
  ["3", "Việc nhà 2.4 (15') • faire, aller, prendre 3.3 (45') • Ngữ âm 5.1, 5.2 (30')", "TV5, NP3.2 đến NP3.4"],
  ["4", "Thời gian biểu, tần suất 2.5, 2.6 (25') • Hỏi giờ, tần suất 3.4 (35') • Hội thoại 4.1 hoặc 4.4, mẫu câu 4.5 (30')", "TV7, TV8, NP4.2, NP4.3"],
  ["5", "Giới từ thời gian 3.5 (35') • Đọc hiểu 6.1, 6.2 (35') • Đóng vai 4.6 (20')", "NP5.2 đến NP5.4; dictée 5.3"],
  ["6", "Luyện đề Nghe 7.1, 3 bài (35') • Đọc 7.2 (15') • Ôn lại 8 (10') • Kiểm tra 9 (25')", "Tự đánh giá mục 10; chữa bài kiểm tra"],
], [800, 5626, 2600]);
H2("13.3 Gợi ý chuyển vào FRACILE");
T(["Bài", "Loại câu hỏi FRACILE"], [
  ["Kiểm tra đầu vào, NP1.1, NP2.1, NP3.1, NP5.1", "Trắc nghiệm một đáp án"],
  ["NP4.1", "Nối cặp"],
  ["TV2, NA1, NA2, Bài nghe 1 đến 3, bài kiểm tra A", "Nghe rồi chọn / nghe rồi điền (giới hạn 2 lần nghe)"],
  ["TV1, TV3, TV6, TV7, NP1.2, NP2.2, NP3.2, NP3.3, NP5.2", "Điền từ vào chỗ trống"],
  ["TV4", "Sắp xếp thứ tự"],
  ["NP1.3, NP2.3, NP4.2, NP4.3", "Viết lại câu (chấm theo đáp án, chấp nhận biến thể)"],
  ["TV5, câu chọn hình mục 7.1", "Trắc nghiệm có hình (một hoặc nhiều đáp án)"],
  ["TV8, NP1.4, NP2.4, NP3.4, NP5.4, bài kiểm tra D", "Tự luận ngắn (giáo viên chấm)"],
  ["6.2, 7.2", "Đọc bảng rồi trả lời ngắn"],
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
