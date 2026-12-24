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
kids.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 200 }, children: [new TextRun({ text: "Chủ đề 9. Le temps et les projets (Thời gian và dự định)", bold: true, size: 30, color: "2E6DB4" })] }));
kids.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 300 }, children: [new TextRun({ text: "Dùng cho DELF A1 tout public [TP] và DELF A1 Junior [JR]", italics: true })] }));
H1("0. Tổng quan chủ đề");
T(["Mục", "Nội dung"], [
  ["Mục tiêu giao tiếp", "Nói mình sắp làm gì • kể ngắn việc đã làm • lên kế hoạch kỳ nghỉ, ngày lễ • nói mong muốn, ước mơ • nói về công việc sắp tới [TP] • chuyến đi của lớp, bạn trao đổi [JR]"],
  ["Mục tiêu ngôn ngữ", "aller + nguyên mẫu (futur proche) • dans, il y a, depuis, pendant • passé composé với avoir và être • je voudrais, j'espère, j'ai envie de, pour + nguyên mẫu • phân biệt « je mange » và « j'ai mangé » • cụm phụ âm pr, tr, pl, bl"],
  ["Kỹ năng DELF trọng tâm", "Production écrite bài 2 (kể kỳ nghỉ, kể dự định) • Compréhension des écrits bài 4 (mẩu tin, bài báo ngắn)"],
  ["Thời lượng gợi ý", "7 buổi x 90 phút"],
], W2);

// ================= 2. TỪ VỰNG =================
BR();
H1("2. Từ vựng");
H2("2.1 Các mốc thời gian");
T(["Từ", "Nghĩa", "Ví dụ"], [
  ["avant-hier", "hôm kia", "Avant-hier, il a plu."],
  ["hier", "hôm qua", "Hier, j'ai travaillé."],
  ["aujourd'hui", "hôm nay", "Aujourd'hui, c'est mon anniversaire !"],
  ["demain", "ngày mai", "Demain, je vais au cinéma."],
  ["après-demain", "ngày kia", "Le train part après-demain."],
  ["ce week-end", "cuối tuần này", "Qu'est-ce que tu fais ce week-end ?"],
  ["la semaine prochaine", "tuần tới", "La semaine prochaine, je suis en vacances."],
  ["le mois prochain", "tháng tới", "Elle déménage le mois prochain."],
  ["l'année prochaine", "năm tới", "L'année prochaine, je vais à l'université."],
  ["la semaine dernière", "tuần trước", "La semaine dernière, il a fait froid."],
  ["l'année dernière", "năm ngoái", "L'année dernière, nous avons visité Rome."],
  ["bientôt", "sắp, chẳng bao lâu nữa", "Les vacances arrivent bientôt."],
  ["plus tard", "sau này, lát nữa", "Plus tard, je voudrais être pilote."],
  ["le calendrier", "lịch", "Regarde la date sur le calendrier."],
  ["la date", "ngày tháng", "Quelle est la date de ton départ ?"],
], W3);
NOTE("Chú ý:", "**prochain** và **dernier** đứng sau danh từ và hợp giống: _le mois procha**in**_, _la semaine procha**ine**_; _le mois derni**er**_, _l'année derni**ère**_.");
H2("2.2 Ngày lễ và sự kiện");
T(["Từ", "Nghĩa", "Ví dụ"], [
  ["la fête", "ngày lễ, bữa tiệc", "Samedi, il y a une fête chez Marc."],
  ["l'anniversaire (m)", "sinh nhật", "Joyeux anniversaire !"],
  ["Noël (m)", "Giáng sinh", "À Noël, on mange en famille."],
  ["le Nouvel An", "Năm mới dương lịch", "Le Nouvel An, c'est le 1er janvier."],
  ["le Têt", "Tết Nguyên đán", "Pour le Têt, je rentre chez mes parents."],
  ["la fête nationale", "quốc khánh", "En France, la fête nationale est le 14 juillet."],
  ["le mariage", "đám cưới", "Le mariage de ma cousine est en mai."],
  ["la naissance", "sự ra đời", "On fête la naissance du bébé."],
  ["le cadeau, les cadeaux", "món quà", "J'ai un cadeau pour toi."],
  ["le gâteau, les gâteaux", "bánh ngọt", "Papa fait un gâteau au chocolat."],
  ["le feu d'artifice", "pháo hoa", "Le feu d'artifice commence à 23 h."],
  ["l'invité, l'invitée", "khách mời", "Il y a trente invités."],
  ["inviter", "mời", "Je voudrais inviter tous mes amis."],
  ["fêter", "ăn mừng", "On fête les vingt ans d'Emma."],
], W3);
NOTE("Lời chúc:", "_Joyeux anniversaire !_ • _Joyeux Noël !_ • _Bonne année !_ • _Félicitations !_ (đám cưới, em bé mới sinh, thi đỗ) • _Bonnes vacances !_");
H2("2.3 Kỳ nghỉ và chỗ ở");
T(["Từ", "Nghĩa", "Ví dụ"], [
  ["les vacances (f)", "kỳ nghỉ", "Vive les vacances !"],
  ["partir en vacances", "đi nghỉ", "Nous partons en vacances le 3 août."],
  ["le voyage", "chuyến đi", "C'est un long voyage."],
  ["le séjour", "thời gian lưu lại", "Un séjour d'une semaine coûte 400 euros."],
  ["la mer", "biển", "Je préfère la mer."],
  ["la montagne", "núi", "En hiver, on va à la montagne."],
  ["la campagne", "nông thôn", "Ma tante habite à la campagne."],
  ["le lac", "hồ", "On peut nager dans le lac."],
  ["l'île (f)", "đảo", "Phú Quốc est une île."],
  ["l'étranger (m)", "nước ngoài", "Elle voyage souvent à l'étranger."],
  ["l'hôtel (m)", "khách sạn", "L'hôtel est près de la plage."],
  ["le camping", "khu cắm trại", "Le camping est ouvert en été."],
  ["l'auberge de jeunesse (f)", "nhà trọ thanh niên", "L'auberge de jeunesse n'est pas chère."],
  ["réserver", "đặt trước", "Je voudrais réserver une chambre."],
  ["le départ", "sự khởi hành", "Le départ est à 6 h."],
  ["le retour", "chuyến về", "Le retour est dimanche soir."],
], W3);
NOTE("Chú ý:", "Danh từ **les vacances** luôn ở số nhiều. Nói **à la** mer, **à la** montagne, **à la** campagne, nhưng **au** camping, **à l'**hôtel, **à l'**étranger.");
H2("2.4 Đồ mang đi du lịch");
T(["Từ", "Nghĩa", "Ví dụ"], [
  ["les bagages (m)", "hành lý", "Où sont vos bagages ?"],
  ["la valise", "va li", "Ma valise est trop lourde."],
  ["le sac à dos", "ba lô", "Je prends seulement un sac à dos."],
  ["faire sa valise", "xếp đồ vào va li", "Ce soir, je fais ma valise."],
  ["le passeport", "hộ chiếu", "N'oublie pas ton passeport !"],
  ["le visa", "thị thực", "Il faut un visa pour ce pays."],
  ["le billet d'avion", "vé máy bay", "Les billets d'avion sont chers en juillet."],
  ["la carte", "bản đồ", "On regarde la carte de la région."],
  ["le guide", "sách hướng dẫn, hướng dẫn viên", "J'ai un guide sur le Portugal."],
  ["l'appareil photo (m)", "máy ảnh", "Tu prends ton appareil photo ?"],
  ["le chargeur", "cái sạc", "Où est le chargeur de mon téléphone ?"],
  ["la crème solaire", "kem chống nắng", "Mets de la crème solaire !"],
  ["la serviette", "khăn tắm", "Il y a des serviettes à l'hôtel ?"],
  ["la trousse de toilette", "túi đồ vệ sinh cá nhân", "Ma brosse à dents est dans la trousse de toilette."],
], W3);
H2("2.5 Hoạt động khi đi chơi xa");
T(["Từ", "Nghĩa", "Ví dụ"], [
  ["visiter", "tham quan (nơi chốn)", "Nous visitons un château."],
  ["rendre visite à", "đến thăm (người)", "Je rends visite à ma grand-mère."],
  ["découvrir", "khám phá", "Je voudrais découvrir le Maroc."],
  ["se promener", "đi dạo", "On se promène dans les petites rues."],
  ["prendre des photos", "chụp ảnh", "Il prend des photos de la plage."],
  ["se baigner", "tắm biển, tắm hồ", "Les enfants se baignent toute la journée."],
  ["bronzer", "phơi nắng", "Je n'aime pas bronzer."],
  ["goûter", "nếm thử", "Il faut goûter les spécialités !"],
  ["la spécialité", "đặc sản", "Le phở est une spécialité vietnamienne."],
  ["le souvenir", "đồ lưu niệm, kỷ niệm", "J'achète des souvenirs pour mes amis."],
  ["la carte postale", "bưu thiếp", "J'envoie une carte postale à mamie."],
  ["l'excursion (f)", "chuyến dã ngoại trong ngày", "Mardi, on fait une excursion en bateau."],
  ["le monument", "công trình nổi tiếng", "La tour Eiffel est un monument célèbre."],
  ["se reposer", "nghỉ ngơi", "En vacances, je me repose."],
], W3);
NOTE("Mẹo nhỏ:", "**visiter** chỉ dùng cho nơi chốn: _visiter un musée_. Thăm người thì nói **rendre visite à** hoặc **aller voir**: _Je vais voir mon oncle._");
H2("2.6 Dự định và ước mơ");
T(["Từ", "Nghĩa", "Ví dụ"], [
  ["le projet", "dự định, kế hoạch", "Tu as des projets pour cet été ?"],
  ["le rêve", "ước mơ", "Mon rêve, c'est de voir la neige."],
  ["l'avenir (m)", "tương lai", "Elle pense à son avenir."],
  ["apprendre une langue", "học một ngoại ngữ", "Je voudrais apprendre l'italien."],
  ["passer un examen", "dự thi", "Je passe un examen vendredi."],
  ["réussir", "thành công, thi đỗ", "Bravo, tu vas réussir !"],
  ["étudier à l'étranger", "du học", "Mon frère veut étudier à l'étranger."],
  ["trouver un travail", "tìm được việc", "Il espère trouver un travail à Lyon."],
  ["changer de travail", "đổi việc", "Je voudrais changer de travail."],
  ["déménager", "chuyển nhà", "Nous allons déménager en juin."],
  ["se marier", "kết hôn", "Ils vont se marier au printemps."],
  ["avoir un enfant", "có con", "Elle va avoir un enfant."],
  ["acheter une maison", "mua nhà", "Ils veulent acheter une maison."],
  ["faire des économies", "để dành tiền", "Je fais des économies pour mon voyage."],
], W3);
NOTE("Dễ nhầm:", "**passer un examen** là đi thi, chưa biết kết quả. Đỗ thì nói **réussir un examen**.");
H2("2.7 Công việc sắp tới [TP]");
T(["Từ", "Nghĩa", "Ví dụ"], [
  ["l'agenda (m)", "sổ lịch làm việc", "Je note le rendez-vous dans mon agenda."],
  ["la réunion", "cuộc họp", "La réunion est à 10 h."],
  ["le déplacement", "chuyến công tác", "Je suis en déplacement à Lille."],
  ["le collègue, la collègue", "đồng nghiệp", "Ma collègue est en congé."],
  ["être en congé", "đang nghỉ phép", "Je suis en congé jusqu'à lundi."],
  ["prendre des congés", "xin nghỉ phép", "Je prends mes congés en août."],
  ["l'entretien d'embauche (m)", "buổi phỏng vấn xin việc", "J'ai un entretien d'embauche mardi."],
  ["le CV", "sơ yếu lý lịch", "Envoyez votre CV par mail."],
  ["le stage", "đợt thực tập", "Elle fait un stage de trois mois."],
  ["la formation", "khoá đào tạo", "Il suit une formation en informatique."],
  ["le contrat", "hợp đồng", "Vous pouvez signer le contrat ici."],
  ["annuler", "huỷ", "Je dois annuler la réunion."],
  ["reporter", "dời sang ngày khác", "On peut reporter le rendez-vous à jeudi ?"],
  ["libre, occupé(e)", "rảnh, bận", "Je suis occupé ce matin, mais libre à 15 h."],
], W3);
H2("2.8 Trường học, chuyến đi của lớp [JR]");
T(["Từ", "Nghĩa", "Ví dụ"], [
  ["les grandes vacances (f)", "kỳ nghỉ hè", "Les grandes vacances durent deux mois."],
  ["la rentrée", "ngày tựu trường", "En France, la rentrée est en septembre."],
  ["le voyage scolaire", "chuyến đi xa của trường", "Le voyage scolaire est en avril."],
  ["la sortie", "buổi đi chơi, tham quan", "Jeudi, on a une sortie au zoo."],
  ["le car", "xe khách", "Le car part devant le collège."],
  ["l'autorisation (f)", "giấy cho phép", "Tes parents signent l'autorisation."],
  ["le correspondant, la correspondante", "bạn trao đổi thư", "Ma correspondante habite à Nantes."],
  ["l'échange (m)", "chương trình trao đổi", "Je participe à un échange avec le Québec."],
  ["la famille d'accueil", "gia đình đón ở cùng", "Ma famille d'accueil est très gentille."],
  ["le contrôle", "bài kiểm tra", "On a un contrôle de maths demain."],
  ["les notes (f)", "điểm số", "J'ai de bonnes notes en anglais."],
  ["l'exposé (m)", "bài thuyết trình", "Mon exposé est sur les dauphins."],
  ["le métier", "nghề", "Quel métier veux-tu faire plus tard ?"],
  ["participer à", "tham gia", "Je participe au spectacle de l'école."],
], W3);
H2("2.9 Bài tập từ vựng");
EX("Bài TV1. Nhìn hình, chọn từ (Bậc 1)", "[HÌNH: 10 hình đồ du lịch] Choisissez le bon mot.", [
  "Image 1 : A. la serviette  B. la valise  C. la carte", "Image 2 : A. le passeport  B. le guide  C. le chargeur", "Image 3 : A. la valise  B. le billet d'avion  C. le sac à dos", "Image 4 : A. le visa  B. l'appareil photo  C. la carte", "Image 5 : A. la carte  B. la crème solaire  C. la serviette",
  "Image 6 : A. le guide  B. le passeport  C. les lunettes de soleil", "Image 7 : A. le sac à dos  B. le billet d'avion  C. la trousse de toilette", "Image 8 : A. la crème solaire  B. la valise  C. le chargeur", "Image 9 : A. l'appareil photo  B. la carte  C. le parapluie", "Image 10 : A. le billet d'avion  B. le chargeur  C. la serviette",
]);
A("TV1", "1 B • 2 A • 3 C • 4 B • 5 A • 6 C • 7 B • 8 A • 9 C • 10 B");
EX("Bài TV2. Nghe và chọn (Bậc 1)", "[AUDIO: CD9-VOC-01] Écoutez et choisissez le mot entendu.", [
  "A. hier  B. demain", "A. la mer  B. la montagne", "A. le départ  B. le retour", "A. la semaine dernière  B. la semaine prochaine", "A. le cadeau  B. le gâteau", "A. la valise  B. le sac à dos", "A. le passeport  B. le visa", "A. le projet  B. le rêve", "A. l'hôtel  B. le camping", "A. bientôt  B. plus tard",
]);
NOTE("Bản chép lời:", "1. Demain, je me repose. • 2. Nous allons à la montagne. • 3. Le départ est à 7 h. • 4. Je suis en congé la semaine prochaine. • 5. Quel beau gâteau ! • 6. Prends ton sac à dos. • 7. Votre passeport, s'il vous plaît. • 8. C'est mon rêve ! • 9. L'hôtel est complet. • 10. À bientôt !");
A("TV2", "1 B • 2 B • 3 A • 4 B • 5 B • 6 B • 7 A • 8 B • 9 A • 10 A");
EX("Bài TV3. Hôm nay, ngày mai, tuần tới (Bậc 1)", "Nous sommes le mercredi 10 juin. Complétez avec : hier, demain, après-demain, avant-hier, la semaine prochaine, le mois prochain, l'année prochaine, aujourd'hui.", [
  "Mercredi 10 juin, c'est ___ .", "Jeudi 11 juin, c'est ___ .", "Vendredi 12 juin, c'est ___ .", "Mardi 9 juin : ___ .", "Lundi 8 juin : ___ .", "Le mercredi 17 juin, c'est ___ .", "Juillet, c'est ___ .", "Pour fêter mes 20 ans, je dois attendre douze mois : c'est ___ .",
]);
A("TV3", "1. aujourd'hui • 2. demain • 3. après-demain • 4. hier • 5. avant-hier • 6. la semaine prochaine • 7. le mois prochain • 8. l'année prochaine");
EX("Bài TV4. Lễ nào, sự kiện nào? (Bậc 1)", "Choisissez.", [
  "Le 25 décembre, c'est : A. Noël  B. le Nouvel An  C. la fête nationale", "Sur ce gâteau, il y a dix bougies : une pour chaque année. C'est : A. un mariage  B. un anniversaire  C. la rentrée", "Pour souhaiter une bonne année, on dit : A. « Bon appétit ! »  B. « Bon voyage ! »  C. « Bonne année ! »", "Deux amis se marient. Vous dites : A. « Félicitations ! »  B. « Bon rétablissement ! »  C. « Bonne nuit ! »",
  "En France, le 14 juillet au soir, on regarde : A. la neige  B. le feu d'artifice  C. la rentrée", "Au Vietnam, la grande fête de famille en janvier ou en février, c'est : A. Noël  B. le 14 juillet  C. le Têt", "Les personnes qui viennent à votre fête sont : A. vos invités  B. vos cadeaux  C. vos voisins de bus", "Un bébé arrive dans la famille. On fête : A. un départ  B. une naissance  C. un retour",
]);
A("TV4", "1 A • 2 B • 3 C • 4 A • 5 B • 6 C • 7 A • 8 B");
EX("Bài TV5. Đi nghỉ ở đâu? (Bậc 2)", "Complétez avec : mer, montagne, campagne, île, hôtel, camping, réserver, départ.", [
  "On dort sous une tente : on est au ___ .", "J'adore nager et regarder les bateaux : je vais à la ___ .", "En hiver, on fait du ski à la ___ .", "Chez mes grands-parents, il y a des vaches et des champs : ils habitent à la ___ .",
  "La Corse est une ___ .", "Je voudrais ___ une chambre pour deux personnes, s'il vous plaît.", "Le ___ est à 8 h et le retour est à 19 h.", "Notre chambre est au troisième étage de l'___ .",
]);
A("TV5", "1. camping • 2. mer • 3. montagne • 4. campagne • 5. île • 6. réserver • 7. départ • 8. hôtel");
EX("Bài TV6. Họ làm gì trong kỳ nghỉ? (Bậc 1)", "[HÌNH: 8 hình hoạt động] Choisissez la bonne activité.", [
  "Image 1 : A. se baigner  B. faire du ski  C. goûter un plat", "Image 2 : A. bronzer  B. prendre des photos  C. dormir", "Image 3 : A. acheter des souvenirs  B. se baigner  C. visiter un musée", "Image 4 : A. faire du camping  B. prendre l'avion  C. visiter une ville",
  "Image 5 : A. envoyer une carte postale  B. goûter une spécialité  C. faire du vélo", "Image 6 : A. nager  B. se reposer  C. faire une randonnée", "Image 7 : A. envoyer une carte postale  B. bronzer  C. prendre le train", "Image 8 : A. faire du bateau  B. faire du vélo  C. faire sa valise",
]);
A("TV6", "1 A • 2 B • 3 C • 4 A • 5 B • 6 C • 7 A • 8 B");
EX("Bài TV7. Dự định của họ (Bậc 2)", "Choisissez.", [
  "Léa n'aime plus son bureau. Elle veut : A. changer de travail  B. fêter Noël  C. avoir un enfant", "Notre appartement est trop petit, alors nous allons : A. bronzer  B. déménager  C. réussir", "Paul étudie beaucoup parce que, vendredi, il : A. se repose  B. déménage  C. passe un examen", "Mina a 18 sur 20 à son examen. Elle a : A. réussi  B. déménagé  C. réservé",
  "Je mets 50 euros à la banque tous les mois : A. je change de travail  B. je fais des économies  C. je passe un examen", "Quang est vietnamien. Il va à l'université au Canada. Il : A. se marie  B. trouve un travail  C. étudie à l'étranger", "Voir les pyramides d'Égypte, j'y pense depuis dix ans ! C'est : A. mon rêve  B. ma note  C. mon retour", "Inès parle français et anglais. Maintenant, elle suit un cours d'espagnol. Elle : A. achète une maison  B. apprend une langue  C. passe des vacances",
]);
A("TV7", "1 A • 2 B • 3 C • 4 A • 5 B • 6 C • 7 A • 8 B");
EX("Bài TV8. [TP] Lịch làm việc tuần tới (Bậc 2)", "Complétez avec : réunion, agenda, congé, entretien, CV, stage, reporter, déplacement.", [
  "Je note tous mes rendez-vous dans mon ___ .", "Lundi à 9 h, toute l'équipe est dans la salle pour la ___ .", "Je ne travaille pas cette semaine, je suis en ___ .", "Pour demander un travail, envoyez votre lettre et votre ___ .",
  "La directrice veut me rencontrer avant de me donner le travail : j'ai un ___ d'embauche.", "Mardi et mercredi, je travaille à Lille : je suis en ___ .", "Tom est étudiant. Pour découvrir le métier, il fait un ___ de deux mois dans une banque.", "Je ne suis pas libre mardi. On peut ___ le rendez-vous à jeudi ?",
]);
A("TV8", "1. agenda • 2. réunion • 3. congé • 4. CV • 5. entretien • 6. déplacement • 7. stage • 8. reporter");
EX("Bài TV9. [JR] Năm học và chuyến đi (Bậc 2)", "Choisissez le bon mot.", [
  "En France, les cours commencent en septembre. C'est : A. la rentrée  B. la sortie  C. la note", "Pour partir en voyage scolaire, tes parents signent : A. un exposé  B. une autorisation  C. une carte postale", "Tu écris souvent à une fille de Nantes. C'est ta : A. rentrée  B. famille d'accueil  C. correspondante", "En juillet et en août, il n'y a pas d'école. Ce sont : A. les grandes vacances  B. les contrôles  C. les exposés",
  "Tu parles devant la classe pendant dix minutes. Tu fais : A. un échange  B. un exposé  C. un voyage", "Tu habites deux semaines chez les Martin, en France. Les Martin sont : A. tes professeurs  B. tes correspondants d'anglais  C. ta famille d'accueil", "Médecin, pilote, cuisinier, ce sont : A. des métiers  B. des matières  C. des notes", "Toute la classe part ensemble en : A. contrôle  B. car  C. métier",
]);
A("TV9", "1 A • 2 B • 3 C • 4 A • 5 B • 6 C • 7 A • 8 B");
EX("Bài TV10. Tìm từ lạc nhóm (Bậc 1)", "Trouvez l'intrus et dites pourquoi.", [
  "la mer • la montagne • la valise • la campagne", "hier • la semaine dernière • avant-hier • demain", "le passeport • le gâteau • le visa • le billet d'avion", "l'hôtel • le camping • l'auberge de jeunesse • le musée",
  "Noël • le Têt • le Nouvel An • lundi", "se baigner • bronzer • déménager • se promener", "le cadeau • la réunion • l'invité • l'anniversaire", "bientôt • plus tard • l'année prochaine • hier",
]);
A("TV10", "1. la valise (không phải nơi đi nghỉ) • 2. demain (là tương lai) • 3. le gâteau (không phải giấy tờ đi lại) • 4. le musée (không ngủ ở đó) • 5. lundi (không phải ngày lễ) • 6. déménager (không phải hoạt động kỳ nghỉ) • 7. la réunion (không thuộc bữa tiệc) • 8. hier (là quá khứ)");
EX("Bài TV11. Kỳ nghỉ trong mơ (Bậc 4)", "Écrivez 5 phrases : où, avec qui, à quelle période, où vous dormez et ce que vous mettez dans votre valise.", ["___"]);
A("TV11", "Bài mẫu: Mes vacances de rêve sont sur une île. Je pars en juillet avec ma meilleure amie. Nous dormons dans un petit hôtel près de la plage. Dans ma valise, il y a un maillot de bain, une serviette et de la crème solaire. Je prends aussi mon appareil photo.");

// ================= 3. NGỮ PHÁP =================
BR();
H1("3. Ngữ pháp");
H2("3.1 Futur proche: aller + động từ nguyên mẫu");
H3("a) Văn bản dẫn nhập: demain, c'est les vacances !");
P("_Demain, la famille Roussel va partir en vacances. Le père va conduire, la mère va regarder la carte et les enfants vont dormir. Ils vont prendre la route à 6 h. « Nous allons arriver à midi et nous allons manger devant la mer ! », dit la mère. Et le chat ? Il ne va pas partir. Il va rester chez la voisine. « Tu vas être sage, Moustache ? » Moustache regarde le canapé de la voisine. Il va être très content !_");
H3("b) Quan sát");
EX("", "", ["Mỗi việc sắp xảy ra được nói bằng mấy động từ?", "Động từ thứ nhất là động từ nào? Nó có chia theo chủ ngữ không?", "Trong « Il ne va pas partir », ne và pas bao quanh từ nào?"]);
H3("c) Quy tắc");
T(["Chủ ngữ", "aller (chia)", "Nguyên mẫu"], [
  ["je", "vais", "partir"], ["tu", "vas", "partir"], ["il / elle / on", "va", "partir"],
  ["nous", "allons", "partir"], ["vous", "allez", "partir"], ["ils / elles", "vont", "partir"],
], W3);
B("Công thức: **aller ở hiện tại + động từ nguyên mẫu**. Dùng cho việc sắp làm hoặc đã có trong kế hoạch, giống « sắp, sẽ » của tiếng Việt.");
B("Phủ định: **ne... pas** bao quanh **aller**: _Je **ne** vais **pas** travailler demain._");
B("Động từ phản thân: đại từ đứng **trước nguyên mẫu** và đổi theo chủ ngữ: _Je vais **me** lever tôt. Nous allons **nous** promener._");
B("**il y a** → **il va y avoir**: _Il va y avoir du soleil._ **il pleut** → **il va pleuvoir**.");
H3("d) Ví dụ");
["Ce soir, je vais regarder un film.", "Attention, tu vas tomber !", "Elle va avoir vingt ans la semaine prochaine.", "On va fêter le Nouvel An chez Paul.", "Nous n'allons pas prendre la voiture.", "Vous allez rester combien de jours ?", "Ils vont se marier en mai.", "Demain, il va faire très chaud."].forEach(x => B("_" + x + "_"));
H3("e) Người Việt hay sai");
T(["Câu sai", "Câu đúng", "Giải thích"], [
  ["Demain, je vais mange au restaurant.", "Demain, je vais manger au restaurant.", "Sau aller là nguyên mẫu"],
  ["Je vais ne pas sortir.", "Je ne vais pas sortir.", "ne... pas bao quanh aller"],
  ["Je vais se lever à 6 h.", "Je vais me lever à 6 h.", "Đại từ theo chủ ngữ: je, me"],
  ["Je sera partir demain.", "Je vais partir demain.", "« Sẽ » ở A1 nói bằng aller"],
  ["Il va il y a du monde.", "Il va y avoir du monde.", "il y a ở futur proche: il va y avoir"],
], W3);
H3("f) Bài tập");
EX("Bài NP1.1 (Bậc 1) Chọn dạng đúng", "Choisissez.", ["Je (vais / va) ___ partir demain.", "Tu (vas / vais) ___ travailler samedi ?", "Elle (va / vont) ___ visiter Rome.", "Nous (allons / allez) ___ prendre le train.", "Vous (allez / aller) ___ dormir à l'hôtel ?", "Ils (vont / va) ___ se marier.", "On va (manger / mange) ___ au restaurant.", "Regarde le ciel, il va (pleuvoir / pleut) ___ !", "Ce soir, je ne vais (pas sortir / sortir pas) ___ .", "Demain, tu vas (te lever / se lever) ___ à 6 h."]);
A("NP1.1", "1. vais • 2. vas • 3. va • 4. allons • 5. allez • 6. vont • 7. manger • 8. pleuvoir • 9. pas sortir • 10. te lever");
EX("Bài NP1.2 (Bậc 2) Sắp làm gì?", "Conjuguez au futur proche.", ["Demain, je ___ un gâteau. (faire)", "Ce week-end, nous ___ nos cousins. (voir)", "Tu ___ ton examen ! (réussir)", "Ils ___ une maison. (acheter)", "Vous ___ quel train ? (prendre)", "Elle ___ dix ans en mars. (avoir)", "On ___ en retard ! (être)", "Mes parents ___ à 20 h. (arriver)", "Je ___ une carte postale à Zoé. (envoyer)", "Il ___ beau dimanche. (faire)"]);
A("NP1.2", "1. vais faire • 2. allons voir • 3. vas réussir • 4. vont acheter • 5. allez prendre • 6. va avoir • 7. va être • 8. vont arriver • 9. vais envoyer • 10. va faire");
EX("Bài NP1.3 (Bậc 3) Từ hôm nay sang ngày mai", "Mettez au futur proche.", ["Aujourd'hui, je travaille. → Demain, je ___ .", "Aujourd'hui, tu finis à 17 h. → Demain, tu ___ à 17 h.", "Aujourd'hui, elle ne mange pas à la cantine. → Demain, elle ___ à la cantine.", "Aujourd'hui, nous nous reposons. → Demain, nous ___ .", "Aujourd'hui, ils visitent le château. → Demain, ils ___ le château.", "Aujourd'hui, vous ne sortez pas. → Demain, vous ___ .", "Aujourd'hui, il pleut. → Demain, il ___ .", "Aujourd'hui, je me lève à 7 h. → Demain, je ___ à 7 h."]);
A("NP1.3", "1. vais travailler • 2. vas finir • 3. ne va pas manger • 4. allons nous reposer • 5. vont visiter • 6. n'allez pas sortir • 7. va pleuvoir • 8. vais me lever");
EX("Bài NP1.4 (Bậc 4) Cuối tuần tới của em", "Écrivez 5 phrases sur votre week-end prochain avec le futur proche. Utilisez au moins une phrase négative.", ["___"]);
A("NP1.4", "Bài mẫu: Samedi matin, je vais me lever tard. L'après-midi, je vais faire des courses avec ma sœur. Le soir, nous allons manger au restaurant. Dimanche, il va faire beau, alors on va se promener au parc. Je ne vais pas travailler !");

H2("3.2 Nói khi nào: dans, il y a, depuis, pendant");
H3("a) Văn bản dẫn nhập: deux voisins dans l'ascenseur");
DLG([
  "**Mme Vidal :** Bonjour ! Vous habitez ici depuis longtemps ?",
  "**Sơn :** Non, je suis arrivé il y a deux semaines.",
  "**Mme Vidal :** Bienvenue ! Et vous restez longtemps en France ?",
  "**Sơn :** Je vais rester pendant un an. Je suis en stage.",
  "**Mme Vidal :** Très bien. Et vous rentrez au Vietnam pour les vacances ?",
  "**Sơn :** Oui, dans trois mois, pour le Têt.",
  "**Mme Vidal :** Moi, j'habite ici depuis trente ans. Et l'ascenseur est en panne tous les mois !",
]);
H3("b) Quan sát");
EX("", "", ["Từ nào chỉ việc đã xong cách đây hai tuần?", "Từ nào chỉ việc còn ba tháng nữa mới tới?", "« J'habite ici depuis trente ans »: bà Vidal còn ở đây không?"]);
H3("c) Quy tắc");
T(["Từ", "Dùng khi", "Ví dụ"], [
  ["dans + khoảng thời gian", "còn bao lâu nữa (tương lai)", "Je pars dans deux jours."],
  ["il y a + khoảng thời gian", "cách đây bao lâu (đã qua)", "Il est parti il y a une heure."],
  ["depuis + khoảng thời gian", "bắt đầu trước đây và vẫn đang tiếp tục", "J'apprends le français depuis un an."],
  ["pendant + khoảng thời gian", "kéo dài bao lâu", "Nous restons à Nice pendant une semaine."],
], W3);
T(["Mốc", "Mẫu", "Ví dụ"], [
  ["ngày cụ thể", "le + ngày", "Le mariage est le 12 juin."],
  ["tháng, năm", "en + tháng, năm", "Je suis né en 2010. On part en août."],
  ["tới, sắp tới", "prochain, prochaine", "mardi prochain, l'année prochaine"],
  ["vừa qua", "dernier, dernière", "mardi dernier, la semaine dernière"],
], W3);
B("Với **depuis**, động từ ở **hiện tại**, vì việc chưa kết thúc: _J'**habite** ici depuis dix ans._");
B("**il y a** có hai nghĩa. Đi với khoảng thời gian là « cách đây »: _il y a deux ans_. Đi với đồ vật, người là « có »: _il y a deux chats_.");
B("**lundi** không mạo từ là thứ hai tuần này; **le lundi** là mọi thứ hai.");
H3("d) Ví dụ");
["Le film commence dans dix minutes.", "J'ai acheté ce sac il y a trois ans.", "Elle est malade depuis hier.", "Il a dormi pendant douze heures !", "Les vacances sont dans un mois.", "Nous sommes amis depuis l'école.", "Tu es né en quelle année ?", "Je t'appelle lundi prochain."].forEach(x => B("_" + x + "_"));
H3("e) Người Việt hay sai");
T(["Câu sai", "Câu đúng", "Giải thích"], [
  ["Je pars après trois jours. (ý: ba ngày nữa)", "Je pars dans trois jours.", "Tính từ bây giờ: dans"],
  ["J'ai habité ici depuis dix ans. (ý: giờ vẫn ở)", "J'habite ici depuis dix ans.", "Còn tiếp tục: động từ ở hiện tại"],
  ["Il est arrivé avant deux jours.", "Il est arrivé il y a deux jours.", "Cách đây: il y a"],
  ["Je pars en 5 juillet.", "Je pars le 5 juillet.", "Ngày cụ thể: le"],
  ["la semaine prochain", "la semaine prochaine", "semaine giống cái"],
], W3);
H3("f) Bài tập");
EX("Bài NP2.1 (Bậc 1) Chọn từ chỉ thời gian", "Choisissez.", ["Je fais ma valise : je pars (dans / il y a) ___ deux heures.", "J'habite ici (depuis / dans) ___ dix ans.", "Il est arrivé (il y a / dans) ___ deux jours.", "Nous allons rester à Rome (pendant / il y a) ___ une semaine.", "Elle va se marier l'année (prochaine / dernière) ___ .", "J'ai vu ce film la semaine (dernière / prochaine) ___ .", "Les vacances commencent (le / en) ___ 5 juillet.", "Mon anniversaire est (en / le) ___ mars.", "Je suis fatigué (depuis / dans) ___ lundi.", "Le mois (prochain / prochaine) ___ , nous allons déménager."]);
A("NP2.1", "1. dans • 2. depuis • 3. il y a • 4. pendant • 5. prochaine • 6. dernière • 7. le • 8. en • 9. depuis • 10. prochain");
EX("Bài NP2.2 (Bậc 2) Còn bao lâu, đã bao lâu?", "Complétez avec : dans, il y a, depuis, pendant, prochain ou dernier.", ["Il est 9 h. Le film commence à 10 h, ___ une heure.", "Il est 15 h. Le train est parti à 14 h, ___ une heure.", "J'ai commencé le français en janvier et je continue : j'apprends le français ___ janvier.", "On est en mai. Le mois ___ , c'est juin.", "On est en mai. Le mois ___ , c'est avril.", "Il pleut ___ ce matin, et il pleut encore.", "Aujourd'hui, c'est lundi. Le contrôle est mercredi, ___ deux jours.", "Cet été, je vais travailler ___ trois semaines, du 1er au 21 juillet."]);
A("NP2.2", "1. dans • 2. il y a • 3. depuis • 4. prochain • 5. dernier • 6. depuis • 7. dans • 8. pendant");
EX("Bài NP2.3 (Bậc 3) Hôm nay là thứ năm", "Nous sommes jeudi. Écrivez le bon jour.", ["Demain : ___ .", "Après-demain : ___ .", "Hier : ___ .", "Avant-hier : ___ .", "Dans trois jours : ___ .", "Il y a trois jours : ___ .", "Dans une semaine : ___ .", "Dans cinq jours : ___ ."]);
A("NP2.3", "1. vendredi • 2. samedi • 3. mercredi • 4. mardi • 5. dimanche • 6. lundi • 7. jeudi • 8. mardi");
EX("Bài NP2.4 (Bậc 4) Thời gian của em", "Écrivez 5 phrases sur vous avec : depuis, il y a, dans, pendant et prochain.", ["___"]);
A("NP2.4", "Bài mẫu: J'apprends le français depuis un an. J'ai rencontré mon meilleur ami il y a trois ans. Mon examen est dans deux mois. Tous les soirs, je lis pendant vingt minutes. L'été prochain, je vais voyager en France.");

H2("3.3 Passé composé với avoir");
H3("a) Văn bản dẫn nhập: le week-end d'Adrien");
P("_Ce week-end, Adrien a fait beaucoup de choses. Samedi, il a dormi jusqu'à 10 h, puis il a téléphoné à ses amis. Ils ont mangé dans un petit restaurant et ils ont vu un film très drôle. Dimanche, il a pris son vélo et il a visité un château. Le soir, il a voulu faire un gâteau. Il a oublié le gâteau dans le four... Alors, il a mangé une pizza et il n'a pas fait la vaisselle !_");
H3("b) Quan sát");
EX("", "", ["Mỗi việc đã làm được nói bằng mấy từ: một hay hai?", "Từ đứng trước là động từ nào?", "« téléphoner » thành « téléphoné »: đuôi -er thành gì?"]);
H3("c) Quy tắc");
B("Passé composé kể việc **đã làm xong**. Công thức: **avoir ở hiện tại + phân từ quá khứ**: _J'**ai mangé**._ (Tôi đã ăn.)");
T(["Chủ ngữ", "avoir", "Phân từ"], [
  ["j'", "ai", "mangé"], ["tu", "as", "mangé"], ["il / elle / on", "a", "mangé"],
  ["nous", "avons", "mangé"], ["vous", "avez", "mangé"], ["ils / elles", "ont", "mangé"],
], W3);
T(["Động từ", "Phân từ", "Ví dụ"], [
  ["mọi động từ -er", "đuôi é", "visiter → visité ; acheter → acheté"],
  ["finir, dormir, choisir", "đuôi i", "fini, dormi, choisi"],
  ["prendre, mettre", "đuôi is", "pris, mis"],
  ["voir, boire, lire, vouloir", "đuôi u", "vu, bu, lu, voulu"],
  ["faire, écrire", "đuôi it", "fait, écrit"],
  ["avoir, être", "đặc biệt", "eu, été"],
], W3);
B("Phủ định: **ne... pas** bao quanh **avoir**: _Je **n'**ai **pas** mangé._");
B("Ở trình độ A1, bạn cần **hiểu** thì này khi đọc và nghe, và dùng được vài câu quen thuộc khi viết bưu thiếp.");
H3("d) Ví dụ");
["Hier, j'ai acheté un cadeau pour Lucie.", "Tu as bien dormi ?", "Elle a fini son travail à 18 h.", "Nous avons vu la tour Eiffel.", "Vous avez choisi ?", "Ils ont pris l'avion à Hanoï.", "Je n'ai pas lu ce livre.", "On a fait une belle promenade."].forEach(x => B("_" + x + "_"));
H3("e) Người Việt hay sai");
T(["Câu sai", "Câu đúng", "Giải thích"], [
  ["Hier, je mange une pizza.", "Hier, j'ai mangé une pizza.", "Việc đã xong: phải đổi động từ"],
  ["J'ai manger une pizza.", "J'ai mangé une pizza.", "Phân từ đuôi é, không phải er"],
  ["J'ai prendu le bus.", "J'ai pris le bus.", "prendre → pris"],
  ["Je n'ai mangé pas.", "Je n'ai pas mangé.", "pas đứng ngay sau avoir"],
  ["J'ai faisé du vélo.", "J'ai fait du vélo.", "faire → fait"],
], W3);
H3("f) Bài tập");
EX("Bài NP3.1 (Bậc 1) Chọn dạng quá khứ", "Choisissez.", ["Hier, j'ai (mangé / manger) ___ une glace.", "Tu (as / a) ___ fini tes devoirs ?", "Il (a / as) ___ dormi chez nous.", "Nous (avons / avez) ___ visité le musée.", "Vous avez (pris / prendre) ___ le métro ?", "Elles (ont / sont) ___ acheté des souvenirs.", "Je n'ai (pas vu / vu pas) ___ ce film.", "On a (fait / faire) ___ une excursion.", "Elle a (mis / mettre) ___ son manteau.", "J'ai (bu / boire) ___ un café."]);
A("NP3.1", "1. mangé • 2. as • 3. a • 4. avons • 5. pris • 6. ont • 7. pas vu • 8. fait • 9. mis • 10. bu");
EX("Bài NP3.2 (Bậc 2) Viết phân từ", "Écrivez le participe passé.", ["Hier, j'ai ___ mes grands-parents. (voir)", "Elle a ___ une carte postale. (écrire)", "Nous avons ___ le train de 8 h. (prendre)", "Tu as ___ tes amis ? (inviter)", "Ils ont ___ un hôtel près du lac. (choisir)", "J'ai ___ dans une tente. (dormir)", "Vous avez ___ beaucoup de photos ? (faire)", "Il a ___ un livre dans l'avion. (lire)", "On a ___ les spécialités. (goûter)", "Elle a ___ un problème avec son passeport. (avoir)"]);
A("NP3.2", "1. vu • 2. écrit • 3. pris • 4. invité • 5. choisi • 6. dormi • 7. fait • 8. lu • 9. goûté • 10. eu");
EX("Bài NP3.3 (Bậc 3) Từ hôm nay về hôm qua", "Mettez au passé composé.", ["Aujourd'hui, je travaille. → Hier, j'___ .", "Aujourd'hui, tu prends le bus. → Hier, tu ___ le bus.", "Aujourd'hui, elle fait la cuisine. → Hier, elle ___ la cuisine.", "Aujourd'hui, nous mangeons du poisson. → Hier, nous ___ du poisson.", "Aujourd'hui, vous finissez à 18 h. → Hier, vous ___ à 18 h.", "Aujourd'hui, ils voient leurs amis. → Hier, ils ___ leurs amis.", "Aujourd'hui, je ne regarde pas la télé. → Hier, je ___ la télé.", "Aujourd'hui, il met une cravate. → Hier, il ___ une cravate."]);
A("NP3.3", "1. ai travaillé • 2. as pris • 3. a fait • 4. avons mangé • 5. avez fini • 6. ont vu • 7. n'ai pas regardé • 8. a mis");
EX("Bài NP3.4 (Bậc 4) Hôm qua em làm gì?", "Écrivez 5 phrases sur votre journée d'hier au passé composé avec avoir (manger, faire, prendre, voir, regarder...).", ["___"]);
A("NP3.4", "Bài mẫu: Hier matin, j'ai pris le bus à 7 h. À midi, j'ai mangé du riz avec mes amis. L'après-midi, j'ai fait mes devoirs. Le soir, j'ai regardé une série avec ma sœur. Je n'ai pas fait de sport.");

H2("3.4 Passé composé với être");
H3("a) Văn bản dẫn nhập: une carte de Justine");
P("_Chère mamie, je suis arrivée à Biarritz lundi. Papa est venu avec moi et Damien est resté à la maison avec maman. Mardi, nous sommes allés à la plage. Papa est entré dans l'eau et il est sorti tout de suite : 15 degrés ! Mercredi, nous sommes montés au phare, et je suis tombée dans l'escalier. Ce n'est pas grave ! Mes cousines sont parties ce matin. Et toi, tu es allée chez le coiffeur ? Bisous, Justine_");
H3("b) Quan sát");
EX("", "", ["Ở đây, động từ đứng trước phân từ là avoir hay être?", "« Papa est venu » và « je suis arrivée » (Justine viết): vì sao có thêm chữ e?", "« Mes cousines sont parties »: hai chữ cuối es cho biết điều gì?"]);
H3("c) Quy tắc");
B("Một nhóm nhỏ động từ, phần lớn chỉ sự **đi lại**, dùng **être** thay cho avoir: _Je **suis** allé au marché._");
T(["Cặp động từ", "Phân từ", "Ví dụ"], [
  ["aller / venir", "allé / venu", "Il est venu en train."],
  ["arriver / partir", "arrivé / parti", "Le bus est parti."],
  ["entrer / sortir", "entré / sorti", "Elle est sortie à midi."],
  ["monter / descendre", "monté / descendu", "Nous sommes montés à pied."],
  ["rester / tomber", "resté / tombé", "Je suis resté chez moi."],
  ["naître / mourir", "né / mort", "Je suis née à Huế."],
], W3);
T(["Chủ ngữ", "Phân từ thêm", "Ví dụ"], [
  ["nam", "không thêm", "Paul est parti."],
  ["nữ", "e", "Anna est partie."],
  ["nhiều người, có nam", "s", "Paul et Anna sont partis."],
  ["nhiều người, toàn nữ", "es", "Anna et Lise sont parties."],
], W3);
B("Với **avoir**, phân từ không thêm gì theo chủ ngữ: _Elle a mang**é**_. Với **être**, phân từ hợp với chủ ngữ: _Elle est all**ée**_.");
B("Động từ phản thân cũng dùng être: _Je **me suis** levé à 7 h. Elle **s'est** couchée tard._ Ở A1 chỉ cần nhận ra.");
B("Phủ định: _Je **ne** suis **pas** allé à l'école._");
H3("d) Ví dụ");
["Je suis allée au marché ce matin. (nữ nói)", "Tu es né en quelle année ?", "Mon frère est resté à Paris.", "La neige est tombée cette nuit.", "Nous sommes arrivés à 22 h.", "Vous êtes venus comment ?", "Mes amies sont rentrées en taxi.", "Il n'est pas parti en vacances."].forEach(x => B("_" + x + "_"));
H3("e) Người Việt hay sai");
T(["Câu sai", "Câu đúng", "Giải thích"], [
  ["J'ai allé à Paris.", "Je suis allé à Paris.", "aller dùng être"],
  ["Elle est parti hier.", "Elle est partie hier.", "Chủ ngữ nữ: thêm e"],
  ["Ils sont arrivé.", "Ils sont arrivés.", "Số nhiều: thêm s"],
  ["Je suis mangé.", "J'ai mangé.", "manger dùng avoir; « je suis mangé » là « tôi bị ăn »!"],
  ["Je suis né le 2010.", "Je suis né en 2010.", "Trước năm: en"],
], W3);
H3("f) Bài tập");
EX("Bài NP4.1 (Bậc 1) Être hay avoir?", "Choisissez.", ["Je (suis / ai) ___ allé au cinéma.", "Elle (a / est) ___ acheté une robe.", "Ils (sont / ont) ___ arrivés à midi.", "Nous (avons / sommes) ___ mangé une glace.", "Tu (es / as) ___ parti à quelle heure ?", "Vous (avez / êtes) ___ pris des photos ?", "Paul (est / a) ___ resté à la maison.", "Anna (est / a) ___ venue avec son chien.", "On (a / est) ___ visité un château.", "Mes amis (sont / ont) ___ sortis hier soir."]);
A("NP4.1", "1. suis • 2. a • 3. sont • 4. avons • 5. es • 6. avez • 7. est • 8. est • 9. a • 10. sont");
EX("Bài NP4.2 (Bậc 2) Phân từ hợp với chủ ngữ", "Écrivez le participe passé avec le bon accord.", ["Lucie est ___ à 8 h. (arriver)", "Mon père est ___ au Japon. (aller)", "Mes sœurs sont ___ hier. (partir)", "Marc et Léo sont ___ à l'hôtel. (rester)", "Ma grand-mère est ___ en 1950. (naître)", "Le petit garçon est ___ . (tomber)", "Julie et Emma sont ___ au parc. (venir)", "Le train est ___ en gare. (entrer)"]);
A("NP4.2", "1. arrivée • 2. allé • 3. parties • 4. restés • 5. née • 6. tombé • 7. venues • 8. entré");
EX("Bài NP4.3 (Bậc 3) Đổi chủ ngữ", "Réécrivez avec le nouveau sujet.", ["Il est parti. → Elle ___ .", "Elle est arrivée. → Ils ___ .", "Paul est sorti. → Julie et Anna ___ .", "Tu es venu. → Marie ___ .", "Mon frère est resté. → Mes frères ___ .", "Ma sœur est tombée. → Mon cousin ___ .", "Le bus est arrivé. → Les bus ___ .", "Il est né à Lyon. → Ma mère ___ à Lyon."]);
A("NP4.3", "1. est partie • 2. sont arrivés • 3. sont sorties • 4. est venue • 5. sont restés • 6. est tombé • 7. sont arrivés • 8. est née");
EX("Bài NP4.4 (Bậc 4) Một chuyến đi đã qua", "Racontez un voyage ou une sortie en 5 phrases : où êtes-vous allé(e), comment, avec qui, qu'est-ce que vous avez vu et mangé ?", ["___"]);
A("NP4.4", "Bài mẫu: L'été dernier, je suis allé à Hội An avec ma famille. Nous sommes partis en train. Nous sommes restés trois jours dans un petit hôtel. J'ai visité la vieille ville et j'ai mangé du cao lầu. Nous sommes rentrés très contents.");

H2("3.5 Nói mong muốn: je voudrais, j'espère, j'ai envie de");
H3("a) Văn bản dẫn nhập: et vous, vos projets ?");
DLG([
  "**La journaliste :** Bonjour ! Une question : quels sont vos projets pour l'année prochaine ?",
  "**Hélène :** Moi, je voudrais apprendre le vietnamien pour parler avec ma belle-fille.",
  "**La journaliste :** Quelle bonne idée ! Et vous, monsieur ?",
  "**Rachid :** J'espère trouver un travail près de chez moi, parce que je passe deux heures par jour dans le train.",
  "**La journaliste :** Et toi, jeune homme ?",
  "**Milo :** Moi, j'ai envie d'avoir un chien. Mais maman ne veut pas !",
  "**La journaliste :** Et vous, madame ? Vous voulez un chien ?",
  "**La mère de Milo :** Non ! Je veux dormir !",
]);
H3("b) Quan sát");
EX("", "", ["Sau « je voudrais » và « j'espère », động từ thứ hai ở dạng nào?", "Sau « j'ai envie » có thêm từ gì?", "Hélène nói « pour parler », Rachid nói « parce que je passe »: sau pour và sau parce que khác nhau thế nào?"]);
H3("c) Quy tắc");
T(["Mẫu", "Nghĩa", "Ví dụ"], [
  ["je veux + nguyên mẫu", "tôi muốn (rất rõ, hơi mạnh)", "Je veux partir !"],
  ["je voudrais + nguyên mẫu", "tôi muốn (lịch sự, mơ ước)", "Je voudrais visiter le Canada."],
  ["j'espère + nguyên mẫu", "tôi hy vọng", "J'espère réussir mon examen."],
  ["j'ai envie de + nguyên mẫu", "tôi thèm, tôi thích được", "J'ai envie de dormir."],
  ["mon rêve, c'est de + nguyên mẫu", "ước mơ của tôi là", "Mon rêve, c'est de voir la neige."],
], W3);
T(["Nối câu", "Theo sau là", "Ví dụ"], [
  ["pour (để)", "nguyên mẫu", "J'étudie pour réussir."],
  ["parce que (vì)", "chủ ngữ + động từ chia", "J'étudie parce que j'ai un examen."],
  ["alors (vậy nên)", "chủ ngữ + động từ chia", "J'ai un examen, alors j'étudie."],
  ["d'abord, ensuite, enfin", "một câu đầy đủ", "D'abord, je finis mes études. Ensuite, je vais voyager."],
], W3);
B("**de** thành **d'** trước nguyên âm: _J'ai envie **d'**aller à la mer._");
B("Hai động từ liền nhau: động từ thứ hai luôn ở **nguyên mẫu**: _Je voudrais **être** médecin._");
B("**vouloir** ngắn gọn và mạnh. Khi xin hay nhờ, dùng **je voudrais** cho lịch sự.");
H3("d) Ví dụ");
["Je voudrais habiter à la campagne.", "Elle espère avoir de bonnes notes.", "Tu as envie de sortir ce soir ?", "Nous voulons changer d'appartement.", "Je fais des économies pour acheter un vélo.", "Mon rêve, c'est de travailler dans un zoo.", "Je n'ai pas envie de cuisiner.", "Il apprend l'anglais parce qu'il va habiter à Londres."].forEach(x => B("_" + x + "_"));
H3("e) Người Việt hay sai");
T(["Câu sai", "Câu đúng", "Giải thích"], [
  ["Je voudrais visite Paris.", "Je voudrais visiter Paris.", "Động từ thứ hai: nguyên mẫu"],
  ["J'ai envie dormir.", "J'ai envie de dormir.", "avoir envie de"],
  ["J'espère de réussir.", "J'espère réussir.", "espérer không có de"],
  ["J'étudie pour je réussis.", "J'étudie pour réussir.", "pour + nguyên mẫu"],
  ["Parce que je suis malade, alors je reste.", "Je reste parce que je suis malade.", "Tiếng Pháp không ghép « vì... nên... »"],
], W3);
H3("f) Bài tập");
EX("Bài NP5.1 (Bậc 1) Chọn mẫu đúng", "Choisissez.", ["Je voudrais (voyager / voyage) ___ au Japon.", "J'ai envie (de / à) ___ manger une glace.", "J'espère (réussir / de réussir) ___ mon examen.", "J'étudie (pour / parce que) ___ avoir un bon travail.", "Je reste à la maison (parce que / pour) ___ je suis malade.", "Elle veut (être / est) ___ médecin.", "Tu as envie (d' / de) ___ aller à la plage ?", "Il pleut, (alors / parce que) ___ je prends mon parapluie.", "Mon rêve, c'est (de voir / vois) ___ la neige.", "Bonjour madame, je (voudrais / veut) ___ un renseignement."]);
A("NP5.1", "1. voyager • 2. de • 3. réussir • 4. pour • 5. parce que • 6. être • 7. d' • 8. alors • 9. de voir • 10. voudrais");
EX("Bài NP5.2 (Bậc 2) Điền từ nối và từ mong muốn", "Complétez avec : envie, espère, voudrais, rêve, pour, parce que, alors, d'abord.", ["J'ai ___ de dormir.", "Mon ___ , c'est de faire le tour du monde.", "Bonjour, je ___ réserver une chambre, s'il vous plaît.", "Ton examen est demain ? J'___ que ça va aller !", "Je fais des économies ___ partir en Italie.", "Elle est contente ___ Marc arrive demain.", "___ , je vais finir mes devoirs. Ensuite, je vais jouer.", "Le musée est fermé, ___ nous allons au parc."]);
A("NP5.2", "1. envie • 2. rêve • 3. voudrais • 4. espère • 5. pour • 6. parce que • 7. D'abord • 8. alors");
EX("Bài NP5.3 (Bậc 3) Nói cách khác", "Transformez.", ["Je veux voyager. → J'ai envie ___ .", "Elle veut apprendre l'italien. → Elle a envie ___ l'italien.", "Je travaille parce que je veux acheter une moto. → Je travaille pour ___ une moto.", "Je mets un pull parce que je ne veux pas avoir froid. → Je mets un pull pour ne pas ___ froid.", "Je veux être pilote. → Mon rêve, c'est ___ pilote.", "Il est fatigué, alors il dort. → Il dort parce qu'il ___ fatigué.", "Tu veux sortir ? → Tu as envie ___ ?", "Je veux réussir, c'est mon espoir. → J'espère ___ ."]);
A("NP5.3", "1. de voyager • 2. d'apprendre • 3. acheter • 4. avoir • 5. d'être • 6. est • 7. de sortir • 8. réussir");
EX("Bài NP5.4 (Bậc 4) Ước mơ và lý do", "Écrivez 5 phrases sur vos projets et vos rêves avec : je voudrais, j'espère, j'ai envie de, pour et parce que.", ["___"]);
A("NP5.4", "Bài mẫu: Je voudrais étudier en France parce que j'adore la cuisine française. J'espère réussir le DELF cette année. J'ai envie de rencontrer des gens du monde entier. Je travaille le week-end pour faire des économies. Plus tard, je voudrais ouvrir un petit restaurant.");

// ================= 4. GIAO TIẾP =================
BR();
H1("4. Giao tiếp");
dialog("4.1 [TP] Hai đồng nghiệp nói về kỳ nghỉ hè", [
  "**Béatrice :** Alors, Hải, qu'est-ce que tu vas faire cet été ?",
  "**Hải :** Je vais partir en Corse avec ma femme, au mois d'août.",
  "**Béatrice :** Super ! Vous allez dormir à l'hôtel ?",
  "**Hải :** Non, c'est trop cher. Nous allons faire du camping près de la mer.",
  "**Béatrice :** Et vous allez rester combien de temps ?",
  "**Hải :** Dix jours. Nous voulons nous baigner et faire des randonnées. Et toi, tu as des projets ?",
  "**Béatrice :** Moi, je ne vais pas voyager. Je vais déménager !",
  "**Hải :** Ah bon ? Quand ?",
  "**Béatrice :** Dans trois semaines. J'ai trouvé un appartement avec un balcon.",
  "**Hải :** Félicitations ! Je peux t'aider le week-end.",
  "**Béatrice :** Merci, c'est gentil ! Il y a quarante cartons...",
],
  "Béatrice: Sao, Hải, hè này anh định làm gì? • Hải: Tôi sẽ đi đảo Corse với vợ, vào tháng tám. • Béatrice: Tuyệt! Anh chị ngủ ở khách sạn à? • Hải: Không, đắt quá. Chúng tôi sẽ cắm trại gần biển. • Béatrice: Thế ở lại bao lâu? • Hải: Mười ngày. Chúng tôi muốn tắm biển và đi bộ đường dài. Còn chị, có dự định gì không? • Béatrice: Tôi thì không đi đâu cả. Tôi sắp chuyển nhà! • Hải: Thế à? Bao giờ? • Béatrice: Ba tuần nữa. Tôi tìm được một căn hộ có ban công. • Hải: Chúc mừng chị! Cuối tuần tôi giúp chị được. • Béatrice: Cảm ơn anh, anh tốt quá! Có bốn mươi thùng đồ đấy...",
  ["Où est-ce que Hải va partir ?", "Où est-ce qu'il va dormir ?", "Combien de temps est-ce qu'il va rester ?", "Qu'est-ce que Béatrice va faire ?", "Quand est-ce qu'elle va déménager ?"],
  "HT 4.1", "1. En Corse. • 2. Au camping. • 3. Dix jours. • 4. Elle va déménager. • 5. Dans trois semaines.");
dialog("4.2 [TP] Kể lại cuối tuần vừa rồi", [
  "**Gilles :** Salut Trâm ! Tu as passé un bon week-end ?",
  "**Trâm :** Oui, excellent ! Je suis allée à Strasbourg.",
  "**Gilles :** Ah, j'adore cette ville ! Tu es partie en train ?",
  "**Trâm :** Oui, samedi matin, avec mon amie Odile.",
  "**Gilles :** Et qu'est-ce que vous avez fait ?",
  "**Trâm :** Nous avons visité la cathédrale et nous avons goûté une tarte flambée. C'est délicieux !",
  "**Gilles :** Vous avez dormi où ?",
  "**Trâm :** Dans une auberge de jeunesse. Et toi, qu'est-ce que tu as fait ?",
  "**Gilles :** Rien ! Il a plu tout le week-end. Je suis resté chez moi et j'ai regardé des films.",
  "**Trâm :** Le week-end prochain, on va au marché de Noël de Colmar. Tu veux venir ?",
  "**Gilles :** Avec plaisir !",
],
  "Gilles: Chào Trâm! Cuối tuần vừa rồi vui không? • Trâm: Vui lắm! Tôi đã đi Strasbourg. • Gilles: Ôi, tôi mê thành phố ấy! Cô đi tàu à? • Trâm: Ừ, sáng thứ bảy, với bạn tôi là Odile. • Gilles: Hai người đã làm gì? • Trâm: Chúng tôi thăm nhà thờ lớn và nếm món tarte flambée. Ngon tuyệt! • Gilles: Hai người ngủ ở đâu? • Trâm: Ở một nhà trọ thanh niên. Còn anh, anh làm gì? • Gilles: Chẳng làm gì! Mưa suốt cuối tuần. Tôi ở nhà xem phim. • Trâm: Cuối tuần tới chúng tôi đi chợ Giáng sinh ở Colmar. Anh đi không? • Gilles: Rất sẵn lòng!",
  ["Où est-ce que Trâm est allée ?", "Comment est-ce qu'elle est partie ?", "Qu'est-ce qu'elles ont visité ?", "Pourquoi est-ce que Gilles est resté chez lui ?", "Où vont-ils aller le week-end prochain ?"],
  "HT 4.2", "1. À Strasbourg. • 2. En train. • 3. La cathédrale. • 4. Il a plu. • 5. Au marché de Noël de Colmar.");
dialog("4.3 [JR] Hè này bạn làm gì?", [
  "**Rose :** Plus que trois jours de cours ! Tu vas faire quoi pendant les vacances, Nam ?",
  "**Nam :** En juillet, je vais rentrer au Vietnam avec mes parents.",
  "**Rose :** La chance ! Tu vas voir ta famille ?",
  "**Nam :** Oui, mes grands-parents et tous mes cousins. On va aller à la mer ensemble.",
  "**Rose :** Et en août ?",
  "**Nam :** En août, je vais faire un stage de foot. Et toi ?",
  "**Rose :** Moi, je vais aller chez ma correspondante, en Irlande, pendant deux semaines.",
  "**Nam :** Tu vas parler anglais tous les jours !",
  "**Rose :** Oui, j'ai un peu peur... Mais j'ai envie de faire du cheval : elle a trois chevaux !",
  "**Nam :** Génial ! Tu m'envoies des photos ?",
  "**Rose :** Promis ! Et toi, rapporte-moi un souvenir !",
],
  "Rose: Còn ba ngày học nữa thôi! Nghỉ hè bạn định làm gì, Nam? • Nam: Tháng bảy mình về Việt Nam với bố mẹ. • Rose: Sướng thế! Bạn sẽ gặp họ hàng à? • Nam: Ừ, ông bà và tất cả anh chị em họ. Cả nhà sẽ đi biển cùng nhau. • Rose: Còn tháng tám? • Nam: Tháng tám mình tham gia một khoá đá bóng. Còn bạn? • Rose: Mình sẽ đến nhà bạn trao đổi ở Ireland hai tuần. • Nam: Ngày nào bạn cũng nói tiếng Anh! • Rose: Ừ, mình hơi sợ... Nhưng mình rất muốn cưỡi ngựa: bạn ấy có ba con ngựa! • Nam: Tuyệt vời! Gửi ảnh cho mình nhé? • Rose: Hứa! Còn bạn, mang quà lưu niệm về cho mình nhé!",
  ["Quand est-ce que Nam va aller au Vietnam ?", "Qu'est-ce que Nam va faire en août ?", "Où est-ce que Rose va aller ?", "Combien de temps est-ce que Rose va rester là-bas ?", "Pourquoi est-ce que Rose va faire du cheval ?"],
  "HT 4.3", "1. En juillet. • 2. Un stage de foot. • 3. En Irlande (chez sa correspondante). • 4. Deux semaines. • 5. Sa correspondante a trois chevaux.");
dialog("4.4 [JR] Bữa tiệc bất ngờ", [
  "**Anaïs :** Chut ! Samedi, c'est l'anniversaire de Malik. On va faire une fête surprise !",
  "**Khang :** Bonne idée ! On va la faire où ?",
  "**Anaïs :** Chez moi, à 16 h. Mes parents sont d'accord.",
  "**Khang :** Qui va faire le gâteau ?",
  "**Anaïs :** Ma sœur. Moi, j'ai déjà acheté les ballons. Tu peux apporter des jus de fruits ?",
  "**Khang :** Oui, sans problème. Et pour le cadeau ?",
  "**Anaïs :** Il a envie d'un ballon de basket. On est dix, donc c'est trois euros par personne.",
  "**Khang :** D'accord. Mais Malik va venir comment ?",
  "**Anaïs :** Tu vas lui dire : « On va faire nos devoirs chez Anaïs. »",
  "**Khang :** Des devoirs, un samedi ? Il ne va jamais venir !",
],
  "Anaïs: Suỵt! Thứ bảy là sinh nhật Malik. Bọn mình sẽ làm tiệc bất ngờ! • Khang: Ý hay đấy! Mình làm ở đâu? • Anaïs: Ở nhà mình, lúc 16 giờ. Bố mẹ mình đồng ý rồi. • Khang: Ai sẽ làm bánh? • Anaïs: Chị mình. Mình thì đã mua bóng bay rồi. Bạn mang nước hoa quả được không? • Khang: Được, không vấn đề gì. Còn quà thì sao? • Anaïs: Bạn ấy thích một quả bóng rổ. Bọn mình có mười người, vậy mỗi người ba euro. • Khang: Đồng ý. Nhưng làm sao cho Malik đến? • Anaïs: Bạn sẽ bảo bạn ấy: « Bọn mình sang nhà Anaïs làm bài tập. » • Khang: Bài tập, vào thứ bảy á? Không đời nào bạn ấy đến!",
  ["La fête est quel jour ?", "Où est-ce que la fête va avoir lieu ?", "Qu'est-ce qu'Anaïs a déjà acheté ?", "Qu'est-ce que Khang va apporter ?", "Quel est le cadeau pour Malik ?"],
  "HT 4.4", "1. Samedi. • 2. Chez Anaïs. • 3. Les ballons. • 4. Des jus de fruits. • 5. Un ballon de basket.");
H2("4.5 Mẫu câu chức năng");
T(["Chức năng", "Mẫu câu", "Ghi chú"], [
  ["Hỏi dự định", "Qu'est-ce que tu vas faire ce week-end ?", ""],
  ["Nói dự định", "Je vais partir à la mer avec des amis.", "aller + nguyên mẫu"],
  ["Nói không làm", "Je ne vais pas voyager cette année.", ""],
  ["Hỏi bao giờ", "Tu pars quand ? / C'est quand, ton anniversaire ?", ""],
  ["Nói còn bao lâu", "Je pars dans deux semaines.", ""],
  ["Hỏi việc đã qua", "Tu as passé un bon week-end ?", ""],
  ["Kể việc đã qua", "Je suis allé au cinéma et j'ai vu un bon film.", ""],
  ["Nhận xét", "C'est génial ! / C'est délicieux !", ""],
  ["Nói ước mơ", "Mon rêve, c'est de faire le tour du monde.", ""],
  ["Mời", "Tu veux venir avec nous ?", ""],
  ["Nhận lời", "Avec plaisir ! / Bonne idée !", ""],
  ["Từ chối", "Désolé, je ne suis pas libre samedi.", ""],
  ["Đặt phòng", "Je voudrais réserver une chambre pour deux nuits.", ""],
  ["Dời hẹn [TP]", "On peut reporter le rendez-vous à jeudi ?", "tới ngày: à"],
  ["Chúc", "Bon voyage ! / Bonnes vacances ! / Bonne chance !", "Bonne chance: chúc may mắn"],
], W3);
H2("4.6 Đóng vai");
EX("", null, [
  "**Tình huống 1 (dùng chung). Lên kế hoạch một chuyến đi cuối tuần.** Thẻ vai A: người rủ. Thẻ vai B: người bạn.",
  "**Tình huống 2 [TP]. Đặt phòng khách sạn.** Thẻ vai A: khách. Thẻ vai B: lễ tân.",
  "**Tình huống 2 [JR]. Tổ chức tiệc sinh nhật.** Thẻ vai A: người tổ chức. Thẻ vai B: bạn thân.",
  "**Tình huống 3 (dùng chung). Kể về kỳ nghỉ vừa rồi.** Thẻ vai A: người đi về. Thẻ vai B: người hỏi.",
]);

// ================= 5. NGỮ ÂM =================
H1("5. Ngữ âm và chính tả");
H2("5.1 Hiện tại hay quá khứ: je mange, j'ai mangé");
P("Hai câu chỉ khác nhau ở hai âm. **je** đọc [ʒə], môi tròn, ngắn và nhẹ. **j'ai** đọc [ʒe], môi kéo ngang như cười, giống « giê ». Cuối câu, _mange_ dừng ở phụ âm [ʒ], còn _mangé_ kết thúc bằng [e] rõ ràng.");
T(["Hiện tại", "Quá khứ", "Nghe ở đâu"], [
  ["je mange", "j'ai mangé", "je / j'ai và đuôi é"],
  ["je visite", "j'ai visité", "je / j'ai và đuôi é"],
  ["je finis", "j'ai fini", "chỉ khác je / j'ai"],
  ["je dors", "j'ai dormi", "dors / dormi"],
  ["il travaille", "il a travaillé", "thêm [a] và đuôi é"],
  ["elle regarde", "elle a regardé", "thêm [a] và đuôi é"],
], W3);
P("Đuôi **-é, -er, -ez** đọc giống hệt nhau, đều là [e]: _visité, visiter, visitez_. Khi viết phải nhìn từ đứng trước: sau _ai, as, a_ là **-é**; sau _vais, vas, va_ là **-er**; sau _vous_ là **-ez**.");
EX("Bài NA1. Nghe và chọn (Bậc 1)", "[AUDIO: CD9-PHON-01] Écoutez : c'est au présent ou au passé composé ?", ["je mange", "j'ai mangé", "j'ai fini", "je finis", "il a visité", "il visite", "je chante", "j'ai chanté", "elle a dansé", "elle danse"]);
NOTE("Bản chép lời:", "1. Je mange. • 2. J'ai mangé. • 3. J'ai fini. • 4. Je finis. • 5. Il a visité. • 6. Il visite. • 7. Je chante. • 8. J'ai chanté. • 9. Elle a dansé. • 10. Elle danse.");
A("NA1", "1. présent • 2. passé composé • 3. passé composé • 4. présent • 5. passé composé • 6. présent • 7. présent • 8. passé composé • 9. passé composé • 10. présent");
H2("5.2 Hai phụ âm liền nhau: pr, tr, pl, bl...");
P("Tiếng Việt không có hai phụ âm liền nhau ở đầu tiếng, nên người học hay bỏ mất một âm (_plage_ thành « page ») hoặc chen thêm nguyên âm (« pờ-lage »). Cách tập: đọc chậm phụ âm thứ nhất, đặt sẵn lưỡi cho phụ âm thứ hai, rồi đọc liền trong một nhịp.");
T(["Cụm", "Ví dụ", "Lưu ý"], [
  ["pr, br", "prendre, le printemps, le bras", "[ʁ] ở cuống họng, nối ngay sau p, b"],
  ["tr, dr", "le train, trois, dormir puis prendre", "Không đọc như « tr » tiếng Việt"],
  ["cr, gr", "la crème, écrire, grand", "Hai âm đều ở phía sau miệng"],
  ["pl, bl", "la plage, le plan, blanc", "Lưỡi chạm răng trên ngay khi mở môi"],
  ["cl, gl, fl", "la clé, la glace, la fleur", "Không bỏ mất l"],
], W3);
P("20 từ luyện: _prendre, le prix, le printemps, prochain, le bras, le train, trois, travailler, grand, la crème, écrire, la plage, le plan, la place, blanc, la clé, la classe, la glace, la fleur, le climat_.");
T(["Một phụ âm", "Hai phụ âm"], [
  ["la page (trang giấy)", "la plage (bãi biển)"], ["le banc (ghế dài)", "blanc (màu trắng)"], ["tôt (sớm)", "trop (quá)"], ["bas (thấp)", "le bras (cánh tay)"], ["le pas (bước chân)", "le plat (món ăn)"], ["il casse (anh ấy làm vỡ)", "la classe (lớp học)"],
], W2);
EX("Bài NA2. Nghe và chọn (Bậc 1)", "[AUDIO: CD9-PHON-02] Écoutez et choisissez : une consonne ou deux consonnes au début ?", ["la page", "la plage", "blanc", "le banc", "trop", "tôt", "le bras", "bas", "le plat", "le pas"]);
NOTE("Bản chép lời:", "1. page • 2. plage • 3. blanc • 4. banc • 5. trop • 6. tôt • 7. bras • 8. bas • 9. plat • 10. pas");
A("NA2", "1. une • 2. deux • 3. deux • 4. une • 5. deux • 6. une • 7. deux • 8. une • 9. deux • 10. une");
P("5 câu luyện:");
["Hier, j'ai mangé ; aujourd'hui, je mange encore !", "J'ai fini mon travail et je finis mon café.", "Trois amis prennent le train pour la plage.", "Prends la crème et la grande serviette blanche.", "Au printemps prochain, je vais travailler à Grenoble."].forEach(x => B("_" + x + "_"));
H2("5.3 Chính tả: dictée");
P("[AUDIO: CD9-PHON-03] Nghe và viết (đọc 3 lần).");
NOTE("Bản chép lời dictée:", "Samedi dernier, je suis allé à la plage avec mon frère. Nous avons pris le train. J'ai mangé une glace et il a fait des photos. L'été prochain, nous allons visiter la Grèce. Je vais acheter un grand sac à dos.");
P("Điểm cần chú ý khi chữa:");
["_je suis allé_, _j'ai mangé_ (đuôi é)", "_nous allons visiter_, _je vais acheter_ (đuôi er)", "_nous avons pris_, _il a fait_ (s và t câm)", "_samedi dernier_, _l'été prochain_", "_la plage, le train, la Grèce, grand_ (hai phụ âm liền)"].forEach(x => B(x));
H2("5.4 Câu đọc nhanh");
B("_Trois gros rats gris dans trois gros trous ronds._ (luyện tr, gr)");
B("_J'ai mangé, je mange et je vais manger des fraises._ (luyện je và j'ai)");
B("_Clara place la glace dans la classe._ (luyện cl, pl, gl)");

// ================= 6. ĐỌC HIỂU =================
BR();
H1("6. Đọc hiểu theo chủ đề");
H2("6.1 [TP] Chuyến đi cuối tuần của câu lạc bộ");
P("_ASSOCIATION « LES PETITS PAS » : WEEK-END À ANNECY, les 15 et 16 mai._");
P("_Samedi : départ en car à 6 h 45 devant la mairie. Arrivée à 11 h. Pique-nique au bord du lac (apportez votre repas !). L'après-midi, nous allons visiter le château. Le soir, dîner dans un restaurant de spécialités._");
P("_Dimanche : tour du lac à vélo ou promenade en bateau. Retour à 20 h._");
P("_Prix : 95 euros par personne. Le prix comprend le car, l'hôtel, le dîner et l'entrée du château. La location du vélo n'est pas comprise (12 euros)._");
P("_N'oubliez pas des chaussures confortables et un vêtement de pluie. Inscription avant le 30 avril auprès de Mireille : 04 65 71 22 08._");
EX("Câu hỏi", "Répondez.", ["Le départ est à quelle heure ?", "Le car part d'où ?", "Où est-ce qu'on mange samedi à midi ?", "Qu'est-ce qu'on visite samedi après-midi ?", "Combien coûte le week-end ?", "Combien coûte la location du vélo ?", "Il faut s'inscrire avant quelle date ?", "Vrai ou faux : l'hôtel est compris dans le prix. Justifiez."]);
A("6.1 [TP]", "1. À 6 h 45. • 2. Devant la mairie. • 3. Au bord du lac. • 4. Le château. • 5. 95 euros. • 6. 12 euros. • 7. Le 30 avril. • 8. Vrai : « Le prix comprend le car, l'hôtel... ».");
H2("6.1 [JR] Thư báo chuyến đi của trường");
P("_COLLÈGE JEAN-MOULIN : VOYAGE SCOLAIRE EN ESPAGNE. Classes de 4e._");
P("_Chers élèves, nous allons partir à Barcelone du 12 au 16 avril. Rendez-vous le 12 avril à 5 h 30 devant le gymnase : le car ne va pas attendre !_");
P("_Vous allez dormir dans des familles d'accueil, à deux ou trois élèves par famille. Nous allons visiter le musée Picasso et le stade de foot. Mercredi après-midi, vous allez faire un jeu de piste dans la vieille ville._");
P("_Dans votre valise : une serviette, de la crème solaire, un petit cadeau pour la famille. Pas de tablette, s'il vous plaît !_");
P("_Rapportez l'autorisation de vos parents avant le 20 mars. Mme Ferrand, professeure d'espagnol_");
EX("Câu hỏi", "Répondez.", ["Où est-ce que les élèves vont aller ?", "Le voyage commence à quelle date ?", "Où est le rendez-vous ?", "Où est-ce que les élèves vont dormir ?", "Citez un lieu que les élèves vont visiter.", "Qu'est-ce qu'il faut apporter pour la famille ?", "Vrai ou faux : on peut prendre une tablette. Justifiez."]);
A("6.1 [JR]", "1. À Barcelone (en Espagne). • 2. Le 12 avril. • 3. Devant le gymnase. • 4. Dans des familles d'accueil. • 5. Le musée Picasso ou le stade de foot. • 6. Un petit cadeau. • 7. Faux : « Pas de tablette, s'il vous plaît ! ».");
H2("6.2 [TP] Email báo tin chuyển đi");
P("_De : Florian. À : tous mes amis. Objet : grande nouvelle !_");
P("_Bonjour à tous,_");
P("_J'ai une grande nouvelle : je vais habiter à Montréal ! J'ai trouvé un travail dans un restaurant. Je vais être cuisinier. J'ai signé mon contrat la semaine dernière et je pars dans deux mois, le 1er septembre._");
P("_Avant mon départ, je vais faire une fête chez mes parents, le samedi 22 août, à partir de 18 h. Apportez une boisson ou un dessert. Je m'occupe du barbecue !_");
P("_Je vends aussi mes meubles : un canapé, un lit et un vélo presque neuf. Écrivez-moi si vous êtes intéressés._");
P("_Et bien sûr, j'espère vous voir au Canada : j'ai une chambre pour les amis !_");
P("_À très vite, Florian_");
EX("Câu hỏi", "Répondez.", ["Où est-ce que Florian va habiter ?", "Quel va être son métier ?", "Quand est-ce qu'il a signé son contrat ?", "Il part à quelle date ?", "La fête est quel jour ?", "Qu'est-ce que les invités doivent apporter ?", "Qu'est-ce que Florian vend ? (deux réponses)", "Où est-ce que les amis peuvent dormir à Montréal ?"]);
A("6.2 [TP]", "1. À Montréal (au Canada). • 2. Cuisinier. • 3. La semaine dernière. • 4. Le 1er septembre. • 5. Le samedi 22 août. • 6. Une boisson ou un dessert. • 7. Un canapé, un lit, un vélo (hai trong ba). • 8. Dans une chambre chez Florian.");
H2("6.2 [JR] Tin nhắn của bạn trao đổi");
P("_Salut Hạnh !_");
P("_Ça y est, je suis rentrée à Nantes ! Le voyage a duré quinze heures et j'ai dormi pendant tout le vol._");
P("_Merci encore pour ces deux semaines chez toi. J'ai adoré le petit déjeuner de ta mère, surtout le bánh cuốn ! J'ai montré mes photos de la baie d'Hạ Long à ma classe et tout le monde veut partir au Vietnam._");
P("_Et maintenant, c'est ton tour ! Tu vas arriver le 3 juillet, c'est bien ça ? On va venir te chercher à la gare avec papa. Je vais te présenter mes copines et on va aller à la mer. Mon petit frère a déjà préparé un dessin pour toi._");
P("_Prends un pull : même en juillet, il fait parfois frais le soir. J'ai oublié ma casquette jaune dans ta chambre. Tu peux la mettre dans ta valise ?_");
P("_Bisous, Margot_");
EX("Câu hỏi", "Répondez.", ["Combien de temps a duré le voyage ?", "Combien de temps est-ce que Margot est restée chez Hạnh ?", "Qu'est-ce que Margot a montré à sa classe ?", "Hạnh va arriver à quelle date ?", "Où est-ce que Margot va chercher Hạnh ?", "Qu'est-ce que le petit frère a préparé ?", "Qu'est-ce que Margot a oublié chez Hạnh ?"]);
A("6.2 [JR]", "1. Quinze heures. • 2. Deux semaines. • 3. Ses photos (de la baie d'Hạ Long). • 4. Le 3 juillet. • 5. À la gare. • 6. Un dessin. • 7. Sa casquette (jaune).");

// ================= 7. LUYỆN ĐỀ =================
BR();
H1("7. Luyện dạng đề DELF A1");
H2("7.1 Trọng tâm 1: Production écrite bài 2 (kể kỳ nghỉ, kể dự định)");
NOTE("Format:", "Bài viết số 2 là một tin nhắn, email hoặc bưu thiếp, **ít nhất 40 từ**, 15 điểm. Ở chủ đề này, đề hay hỏi ba điều: bạn **đang** ở đâu, bạn **đã** làm gì, bạn **sẽ** làm gì. Mỗi ý cần một thì khác nhau.");
H3("Ba thì trong một bưu thiếp");
T(["Ý của đề", "Dùng", "Câu mẫu"], [
  ["Đang ở đâu, thời tiết", "hiện tại", "Je suis à Nha Trang. Il fait beau."],
  ["Đã làm gì", "passé composé", "Hier, j'ai visité un temple et je suis allé à la plage."],
  ["Sẽ làm gì", "futur proche", "Demain, nous allons faire une excursion en bateau."],
  ["Muốn gì, hy vọng gì", "je voudrais, j'espère", "J'espère te voir bientôt !"],
], W3);
H3("Làm bài từng bước");
EX("", null, [
  "**Gạch chân từ hỏi trong đề:** _où, avec qui, quand, ce que vous allez faire_. Mỗi từ là một ý bắt buộc.",
  "**Ghi thì bên cạnh mỗi ý:** hiện tại, đã qua hay sắp tới.",
  "**Viết mỗi ý một, hai câu ngắn:** thà ngắn mà đúng còn hơn dài mà sai.",
  "**Nối câu:** _d'abord, ensuite, et, mais, parce que, alors_.",
  "**Kiểm tra động từ:** sau _ai, as, a_ là phân từ (é); sau _vais, vas, va_ là nguyên mẫu (er).",
]);
H3("Nếu quên phân từ thì làm sao?");
T(["Muốn nói", "Khó", "Cách nói đơn giản hơn"], [
  ["Hôm qua chúng tôi thuê thuyền", "louer un bateau", "Hier, nous avons fait du bateau."],
  ["Tôi đã đi ngắm bình minh", "le lever du soleil", "J'ai vu le soleil à 5 h du matin."],
  ["Tôi thấy rất vui", "thì khác (imparfait)", "C'est super ! Je suis très content."],
], W3);
H3("Đề 1 [TP]");
P("_Vous êtes en vacances. Vous écrivez une carte postale à votre collègue français, Thierry. Vous dites où vous êtes, ce que vous avez fait hier et ce que vous allez faire demain. (40 mots minimum)_");
P("**Bài mẫu:** _Bonjour Thierry ! Je suis en vacances à Hội An avec ma femme. Il fait très chaud. Hier, nous avons visité la vieille ville et nous avons mangé des spécialités délicieuses. Demain, nous allons faire du vélo à la campagne. Je rentre au bureau lundi prochain. À bientôt ! Tùng_");
H3("Đề 1 [JR]");
P("_Tu es en voyage scolaire. Tu écris une carte postale à tes grands-parents français. Tu dis où tu es, ce que tu as fait hier et ce que tu vas faire demain. (40 mots minimum)_");
P("**Bài mẫu:** _Chers papi et mamie, Je suis à Paris avec ma classe ! Hier, nous avons visité le Louvre et j'ai vu la Joconde. Elle est petite ! J'ai mangé une crêpe au chocolat. Demain, nous allons monter à la tour Eiffel et faire une promenade en bateau. Je rentre vendredi. Gros bisous, Ngân_");
H3("Đề 2 [TP]");
P("_Vous allez déménager. Vous écrivez un message à une amie française, Sylvie. Vous parlez de votre nouvel appartement, vous donnez la date du déménagement et vous demandez de l'aide. (40 mots minimum)_");
P("**Bài mẫu:** _Salut Sylvie ! J'ai une bonne nouvelle : j'ai trouvé un appartement ! Il est petit, mais il a un balcon et il est près du métro. Je vais déménager le samedi 14 juin. Tu es libre ce jour-là ? J'ai besoin d'aide parce que j'ai beaucoup de cartons. Après, on va manger une pizza ! Merci, Phượng_");
H3("Đề 2 [JR]");
P("_Tu vas avoir quatorze ans. Tu écris un message à ton ami français, Basile, pour l'inviter à ta fête. Tu dis quand et où est la fête et ce que vous allez faire. (40 mots minimum)_");
P("**Bài mẫu:** _Salut Basile ! Samedi prochain, je vais avoir quatorze ans et je vais faire une fête chez moi. Elle commence à 15 h. D'abord, on va jouer au foot dans le jardin. Ensuite, on va manger un gâteau et on va regarder un film. Est-ce que tu peux venir ? Réponds-moi vite ! À samedi, Kiên_");
H3("Đề 3 [TP]");
P("_Un ami français, Régis, vous demande des nouvelles. Vous répondez : vous parlez de votre travail ou de vos études, vous dites ce que vous avez fait le week-end dernier et vous parlez de vos projets pour l'été. (40 mots minimum)_");
P("**Bài mẫu:** _Cher Régis, Merci pour ton message ! Je vais bien. J'ai commencé un nouveau travail il y a un mois et mes collègues sont sympathiques. Le week-end dernier, je suis allée au théâtre avec ma sœur. Cet été, je voudrais voyager au Portugal parce que j'adore la mer. Et toi, quels sont tes projets ? Bises, Oanh_");
H3("Đề 3 [JR]");
P("_Ta correspondante française, Élise, va venir chez toi pendant une semaine. Tu écris un message à Élise : tu dis où elle va dormir, ce que vous allez faire et ce qu'elle doit mettre dans sa valise. (40 mots minimum)_");
P("**Bài mẫu:** _Salut Élise ! Tu arrives dans deux semaines, je suis très contente ! Tu vas dormir dans ma chambre, avec moi. Nous allons visiter le lac et nous allons manger des glaces. Mes parents vont aussi nous emmener à la mer. Prends un maillot de bain, une casquette et de la crème solaire, parce qu'il fait très chaud. Bisous, Mỹ_");

H2("7.2 Trọng tâm 2: Compréhension des écrits bài 4 (mẩu tin, bài báo ngắn)");
NOTE("Format:", "Bài 4 của phần Đọc là một văn bản ngắn dạng **mẩu tin, thông báo hoặc bài báo**, khoảng 60 đến 100 từ, kèm 5 câu hỏi, tổng **7 điểm**. Câu trả lời ngắn: chỉ cần chép đúng thông tin, không cần viết cả câu.");
H3("Làm bài từng bước");
EX("", null, [
  "**Đọc tiêu đề trước:** tiêu đề báo cho biết ai và việc gì. Đoán nội dung trong 10 giây.",
  "**Đọc 5 câu hỏi:** mỗi từ hỏi là một loại thông tin: _qui_ (người), _où_ (nơi), _quand_ (lúc), _combien_ (số), _pourquoi_ (lý do).",
  "**Tìm trong bài theo thứ tự:** câu hỏi thường đi theo thứ tự của văn bản.",
  "**Bỏ qua từ lạ:** bài báo luôn có vài từ khó. Nếu câu hỏi không hỏi tới thì không cần hiểu.",
  "**Nhìn thì của động từ:** _a gagné_ là đã xảy ra, _va partir_ là sắp xảy ra. Câu hỏi hay đánh vào chỗ này.",
]);
H3("Từ hay gặp trong bài báo");
T(["Từ", "Nghĩa", "Trả lời cho câu hỏi"], [
  ["avoir lieu", "diễn ra", "Où ? Quand ?"],
  ["gagner", "thắng, giành được", "Qui ? Quoi ?"],
  ["ouvrir, l'ouverture", "mở cửa, khai trương", "Quand ?"],
  ["les habitants", "người dân", "Qui ?"],
  ["gratuit, payant", "miễn phí, mất tiền", "Combien ?"],
  ["à partir de", "từ (giá, giờ, ngày)", "Combien ? Quand ?"],
  ["jusqu'au", "cho đến ngày", "Quand ?"],
  ["recruter", "tuyển người", "Quoi ?"],
], W3);
H3("Bẫy thường gặp");
T(["Bẫy", "Ví dụ", "Cách tránh"], [
  ["Nhiều con số cạnh nhau", "« À 67 ans, il a fait 1 200 km en 20 jours »", "Đọc đơn vị đi kèm: tuổi, km hay ngày"],
  ["Đã qua và sắp tới", "« Elle a visité l'Italie, elle va partir au Pérou »", "Gạch chân a, est và va"],
  ["Chép quá dài", "Chép cả câu có thông tin thừa", "Chỉ chép phần trả lời đúng câu hỏi"],
  ["Hai ngày khác nhau", "« Ouverture le 3 mai, inscription avant le 20 avril »", "Đọc xem câu hỏi hỏi ngày nào"],
], W3);
H3("Bài 1 [TP] Người về hưu đạp xe");
P("_Vous lisez cet article dans le journal. Lisez le document et répondez aux questions._");
P("_À 67 ANS, IL A TRAVERSÉ LA FRANCE À VÉLO. Bernard Lacaze, un ancien boulanger de Lille, a réalisé son rêve : il a traversé la France à vélo, du nord au sud. Il est parti le 2 juin et il est arrivé à Nice vingt jours plus tard._");
P("_« J'ai dormi au camping et j'ai rencontré des gens formidables », raconte Bernard. Il a eu un seul problème : trois jours de pluie à Lyon !_");
P("_Et maintenant ? L'année prochaine, Bernard va traverser l'Italie avec sa petite-fille Lola, 19 ans. « Elle va porter les bagages ! », dit-il._");
EX("", "Lisez le document et répondez aux questions.", [
  "Quel a été le métier de Bernard ? (1 point)",
  "Il est parti à quelle date ? (1 point)",
  "Il a dormi où ? A. À l'hôtel  B. Au camping  C. Chez des amis  (1 point)",
  "Quel a été son problème à Lyon ? (2 points)",
  "Avec qui est-ce qu'il va voyager l'année prochaine ? (2 points)",
]);
A("Đọc 1 [TP]", "1. Boulanger. • 2. Le 2 juin. • 3 B (« J'ai dormi au camping »). • 4. La pluie (trois jours de pluie). • 5. Avec sa petite-fille (Lola).");
H3("Bài 1 [JR] Nhà vô địch nhỏ tuổi");
P("_Tu lis cet article dans un journal pour les jeunes. Lis le document et réponds aux questions._");
P("_SARAH, 12 ANS, CHAMPIONNE D'ÉCHECS ! Dimanche dernier, Sarah Benali a gagné le championnat régional d'échecs, à Dijon. Elle a joué sept matchs et elle n'a pas perdu une seule fois !_");
P("_Sarah a commencé les échecs à l'âge de cinq ans avec son grand-père. « Je joue une heure tous les soirs, après mes devoirs », explique la jeune fille. Elle aime aussi la natation et les mangas._");
P("_En avril, Sarah va participer au championnat de France, à Agen. « J'ai un peu peur, mais je vais faire de mon mieux ! »_");
EX("", "Lis le document et réponds aux questions.", [
  "Quel âge a Sarah ? (1 point)",
  "Où est-ce qu'elle a gagné dimanche dernier ? (1 point)",
  "Avec qui est-ce qu'elle a commencé les échecs ? A. Son professeur  B. Son frère  C. Son grand-père  (1 point)",
  "Elle joue combien de temps tous les soirs ? (2 points)",
  "Quand est le championnat de France ? (2 points)",
]);
A("Đọc 1 [JR]", "1. 12 ans. • 2. À Dijon. • 3 C (« avec son grand-père »). • 4. Une heure. • 5. En avril.");
H3("Bài 2 [TP] Khu cắm trại tuyển người");
P("_Vous cherchez un travail pour l'été. Vous lisez cette annonce dans le journal. Lisez le document et répondez aux questions._");
P("_LE CAMPING DES PINS RECRUTE ! Notre camping, près de Royan, cherche dix personnes pour l'été : quatre animateurs pour les enfants, trois serveurs et trois personnes pour l'accueil._");
P("_Vous avez plus de 18 ans ? Vous parlez français et anglais ? Vous êtes libre du 1er juillet au 31 août ? Ce travail est pour vous ! Vous allez travailler cinq jours par semaine. Le logement est gratuit._");
P("_Envoyez votre CV avant le 15 avril à l'adresse emploi@campingdespins.fr. Les entretiens vont avoir lieu le 25 avril, par téléphone._");
EX("", "Lisez le document et répondez aux questions.", [
  "Le camping cherche combien de serveurs ? (1 point)",
  "Quelles langues est-ce qu'il faut parler ? (1 point)",
  "Le logement : A. coûte 18 euros  B. est gratuit  C. est à Paris  (1 point)",
  "Il faut envoyer son CV avant quelle date ? (2 points)",
  "Comment vont se passer les entretiens ? (2 points)",
]);
A("Đọc 2 [TP]", "1. Trois. • 2. Français et anglais. • 3 B (« Le logement est gratuit »). • 4. Le 15 avril. • 5. Par téléphone.");
H3("Bài 2 [JR] Trường học không điện thoại");
P("_Tu lis cet article sur le site d'un collège. Lis le document et réponds aux questions._");
P("_UNE SEMAINE SANS TÉLÉPHONE ! La semaine dernière, les 85 élèves de 5e du collège Rosa-Parks ont vécu sans téléphone pendant sept jours. C'est une idée de leur professeure de sciences, Mme Lemaire._");
P("_« Le premier jour, c'est difficile », dit Enzo. « Mais j'ai lu deux livres et j'ai joué aux cartes avec ma sœur ! » Son amie Awa a appris à faire des crêpes._");
P("_Les élèves sont contents et ils vont recommencer en mars. Cette fois, les parents vont participer aussi !_");
EX("", "Lis le document et réponds aux questions.", [
  "Combien d'élèves ont participé ? (1 point)",
  "Qui a eu l'idée ? (1 point)",
  "Pendant cette semaine, Enzo a : A. lu des livres  B. fait des crêpes  C. regardé la télé  (1 point)",
  "Quand est-ce que les élèves vont recommencer ? (2 points)",
  "Qui va participer aussi la prochaine fois ? (2 points)",
]);
A("Đọc 2 [JR]", "1. 85. • 2. Mme Lemaire (la professeure de sciences). • 3 A (« j'ai lu deux livres »). • 4. En mars. • 5. Les parents.");
H3("Bài 3 [TP] Thư viện mới của thành phố");
P("_Vous lisez cet article dans le journal de votre ville. Lisez le document et répondez aux questions._");
P("_UNE NOUVELLE BIBLIOTHÈQUE AU CENTRE-VILLE. Les travaux ont duré deux ans, mais c'est fini ! La nouvelle bibliothèque va ouvrir ses portes le samedi 10 octobre, à côté de la gare._");
P("_Sur trois étages, les habitants vont trouver 40 000 livres, une salle de jeux vidéo et un café avec une grande terrasse. L'inscription est gratuite pour les moins de 25 ans. Pour les adultes, elle coûte 15 euros par an._");
P("_Le jour de l'ouverture, l'écrivaine Nora Valmont va lire son dernier roman à 16 h. Attention : la bibliothèque est fermée le lundi._");
EX("", "Lisez le document et répondez aux questions.", [
  "Les travaux ont duré combien de temps ? (1 point)",
  "Où est la nouvelle bibliothèque ? (1 point)",
  "Vous avez 40 ans. Vous payez : A. 0 euro  B. 15 euros par an  C. 25 euros par an  (1 point)",
  "À quelle heure est-ce que Nora Valmont va lire son roman ? (2 points)",
  "Quel jour est-ce que la bibliothèque est fermée ? (2 points)",
]);
A("Đọc 3 [TP]", "1. Deux ans. • 2. À côté de la gare. • 3 B (« Pour les adultes »). • 4. À 16 h. • 5. Le lundi.");
H3("Bài 3 [JR] Cuộc thi « Mon métier de demain »");
P("_Tu lis cet article dans un magazine. Lis le document et réponds aux questions._");
P("_CONCOURS : MON MÉTIER DE DEMAIN. Tu as entre 10 et 15 ans ? Tu rêves d'être vétérinaire, pilote ou cuisinière ? Raconte ton rêve dans une vidéo de deux minutes !_");
P("_L'année dernière, 300 jeunes ont participé. Hugo, 13 ans, a gagné avec une vidéo sur les pompiers. Il a passé une journée entière dans une caserne : « J'ai conduit le camion avec un pompier, c'est génial ! »_");
P("_Envoie ta vidéo avant le 28 février. Les trois gagnants vont passer une journée avec un professionnel. Demande l'autorisation à tes parents !_");
EX("", "Lis le document et réponds aux questions.", [
  "La vidéo doit durer combien de temps ? (1 point)",
  "Combien de jeunes ont participé l'année dernière ? (1 point)",
  "Hugo a fait une vidéo sur : A. les vétérinaires  B. les pilotes  C. les pompiers  (1 point)",
  "Il faut envoyer la vidéo avant quelle date ? (2 points)",
  "Qu'est-ce que les gagnants vont faire ? (2 points)",
]);
A("Đọc 3 [JR]", "1. Deux minutes. • 2. 300. • 3 C (« une vidéo sur les pompiers »). • 4. Le 28 février. • 5. Passer une journée avec un professionnel.");

// ================= 8. ÔN LẠI =================
H1("8. Ôn lại Chủ đề 1 đến 8");
EX("Bài ÔL1. Tổng hợp", "Choisissez ou complétez.", [
  "Je ___ (s'appeler) Linh.", "Nous habitons ___ (à / en) Lyon.", "Soixante-quinze, c'est ___ (en chiffres).", "Ce sont ___ (mes / mon) parents.",
  "Ma mère est ___ (grand) et brune.", "Tu ___ (se lever) à quelle heure ?", "Il est midi et ___ (demi / quart) : on mange !", "Je voudrais un kilo ___ (de / des) tomates.",
  "Nous ___ (boire) du thé le matin.", "Je ne mange pas ___ (de / du) viande.", "Le cinéma est à côté ___ (du / de la) musée.", "Elle vient ___ (du / de) Canada.",
  "___ (Ce / Cette) chambre est claire.", "Le chat dort ___ (sous / entre) la table.", "Elle fait ___ (de la / du) natation.", "Il ___ (pleuvoir) beaucoup en novembre.",
  "J'ai mal ___ (à la / au) tête.", "Il fait froid : ___ (mettre, tu) ton bonnet !", "Ce sac est plus cher ___ (que / de) l'autre.", "Ces gants ? Je ___ (les / le) prends.",
]);
A("ÔL1", "1. m'appelle • 2. à • 3. 75 • 4. mes • 5. grande • 6. te lèves • 7. demi • 8. de • 9. buvons • 10. de • 11. du • 12. du • 13. Cette • 14. sous • 15. de la • 16. pleut • 17. à la • 18. mets • 19. que • 20. les");

// ================= 9. KIỂM TRA =================
BR();
H1("9. Bài kiểm tra cuối chủ đề (25 điểm, 25 phút)");
H2("A. Nghe (6 điểm)");
P("[AUDIO: CD9-TEST-01] Nghe 2 lần.");
EX("", "Répondez.", ["Qui téléphone ? A. Une agence de voyages  B. Un hôtel  C. Une compagnie de train  (1 point)", "La chambre est réservée pour combien de nuits ? (1 point)", "Monsieur Đoàn va arriver à quelle date ? (2 points)", "Le petit déjeuner coûte combien ? (1 point)", "Pour aller à l'hôtel, il faut prendre : A. le bus 6  B. un taxi  C. le métro  (1 point)"]);
NOTE("Bản chép lời:", "Bonjour monsieur Đoàn, ici l'hôtel Bellevue, à Marseille. Nous avons bien reçu votre message. Votre chambre est réservée pour trois nuits, à partir du 18 juin. Le petit déjeuner n'est pas compris, il coûte 9 euros. Pour venir de la gare, prenez le bus 6, il s'arrête devant l'hôtel. À bientôt !");
H2("B. Từ vựng và ngữ pháp (9 điểm)");
EX("", "Complétez.", ["Demain, nous ___ (allons / allez) partir à la mer.", "Ce soir, je vais ___ (regarder / regardé) un film.", "Hier, j'ai ___ (manger) chez ma tante.", "Elle ___ (est / a) allée à Hanoï.", "Le train part ___ (dans / il y a) dix minutes.", "J'apprends le français ___ (depuis / dans) un an.", "J'ai envie ___ (de / à) dormir.", "La semaine ___ (dernière / dernier), il a plu.", "Je travaille ___ (pour / parce que) acheter un vélo."]);
H2("C. Đọc (5 điểm)");
P("_Chère Tuyết, je suis en Bretagne chez ma cousine depuis samedi. Hier, nous avons visité un village très ancien et j'ai mangé des huîtres pour la première fois. Demain, on va prendre le bateau pour aller sur une petite île. Je rentre à Paris dans cinq jours. J'ai acheté un cadeau pour toi : c'est quelque chose de sucré ! Bises, Capucine_");
EX("", "Répondez.", ["Chez qui est Capucine ? (1 point)", "Qu'est-ce qu'elle a visité hier ? (1 point)", "Comment est-ce qu'elle va aller sur l'île ? (1 point)", "Quand est-ce qu'elle rentre à Paris ? (1 point)", "Qu'est-ce qu'elle a acheté pour Tuyết ? (1 point)"]);
H2("D. Viết (5 điểm)");
P("_Vous allez avoir une semaine de vacances. Vous écrivez un message à un(e) ami(e) : vous dites où vous allez partir et quand, ce que vous allez faire, et vous l'invitez à venir avec vous. (40 mots minimum)_");
P("Chấm:");
["có lời chào, lời kết, đủ 40 từ (1 đ)", "nơi đến, thời gian, hoạt động, lời mời (2 đ)", "futur proche và giới từ chỉ nơi, chỉ thời gian đúng (1,5 đ)", "từ nối và chính tả (0,5 đ)"].forEach(x => B(x));
A("Bài kiểm tra", "A. 1 B • 2 trois nuits • 3 le 18 juin • 4 9 euros • 5 A. B. 1 allons • 2 regarder • 3 mangé • 4 est • 5 dans • 6 depuis • 7 de • 8 dernière • 9 pour. C. 1 sa cousine • 2 un village • 3 en bateau • 4 dans cinq jours • 5 un cadeau (sucré). D. Theo thang chấm.");

// ================= 10. TỰ ĐÁNH GIÁ =================
H1("10. Tự đánh giá");
T(["Je peux...", "Tốt", "Tạm được", "Chưa"], [
  ["... nói cuối tuần tới mình sẽ làm gì với aller + nguyên mẫu", "", "", ""],
  ["... nói mình sẽ không làm gì (je ne vais pas...)", "", "", ""],
  ["... dùng dans, il y a, depuis, pendant đúng chỗ", "", "", ""],
  ["... kể ba việc đã làm hôm qua với avoir", "", "", ""],
  ["... nói mình đã đi đâu với je suis allé(e)", "", "", ""],
  ["... nói ước mơ, mong muốn (je voudrais, j'espère, j'ai envie de)", "", "", ""],
  ["... viết bưu thiếp 40 từ có đủ hiện tại, quá khứ, tương lai", "", "", ""],
  ["... đọc một mẩu tin và trả lời ai, ở đâu, khi nào, bao nhiêu", "", "", ""],
  ["... mời bạn và đáp lại một lời mời", "", "", ""],
  ["... nghe ra je mange và j'ai mangé, đọc đúng plage, train, prendre", "", "", ""],
], W4);

// ================= 11. FICHE MÉMO =================
H1("11. Phiếu tổng kết (Fiche mémo)");
T(["Mục", "Ghi nhớ"], [["Tổng kết", "Xem bản trực tuyến (docCd9.js, tomTat)"]], W2);

// ================= 12. ĐÁP ÁN =================
BR();
H1("12. Đáp án");
Object.entries(ANS).forEach(([k, v]) => { H3(k); P(v); });

// ================= 13. PHỤ LỤC =================
H1("13. Phụ lục giáo viên");
H2("13.1 Danh sách audio cần thu âm");
T(["Mã", "Nội dung", "Vị trí"], [
  ["CD9-VOC-01", "10 câu về thời gian, kỳ nghỉ, dự định", "TV2"], ["CD9-PHON-01", "10 câu présent / passé composé", "NA1"], ["CD9-PHON-02", "10 từ một / hai phụ âm", "NA2"], ["CD9-PHON-03", "dictée", "5.3"],
  ["CD9-TEST-01", "Tin nhắn thoại bài kiểm tra", "9 A"], ["(tùy chọn)", "4 hội thoại mục 4", "4.1 đến 4.4"],
], W3);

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
