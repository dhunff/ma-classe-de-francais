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

// ================= BÌA =================
kids.push(new Paragraph({ heading: HeadingLevel.TITLE, alignment: AlignmentType.CENTER, children: [new TextRun("Giáo trình ôn luyện DELF A1")] }));
kids.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 200 }, children: [new TextRun({ text: "Bài kiểm tra giữa chặng 1 (Chủ đề 1 đến 3)", bold: true, size: 30, color: "2E6DB4" })] }));
kids.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 300 }, children: [new TextRun({ text: "Hai phiên bản: tout public [TP] và Junior [JR]", italics: true })] }));
H1("Hướng dẫn");
T(["Mục", "Nội dung"], [
  ["Mục đích", "Kiểm tra kiến thức Chủ đề 1 (Se présenter), Chủ đề 2 (Famille et description), Chủ đề 3 (Vie quotidienne) theo đúng format DELF A1, để học viên làm quen với áp lực phòng thi và biết cần ôn lại mục nào trước khi sang Chủ đề 4"],
  ["Phiên bản", "Đề [TP] và đề [JR] cùng số bài, số câu, barème; chỉ khác bối cảnh. Giáo viên phát đúng phiên bản cho học viên"],
  ["Thời gian", "Nghe: khoảng 20 phút • Đọc: 30 phút • Viết: 30 phút (thi viết tập thể 1 giờ 20) • Nói: 5 phút, chuẩn bị 5 phút (riêng từng học viên)"],
  ["Thang điểm", "4 phần x 25 điểm = 100. **Đạt chặng 1**: từ 50/100 và không phần nào dưới 5/25. Từ 70/100: nắm chắc, có thể học nhanh Chủ đề 4"],
  ["Phần Nói", "Chỉ có phần 1 (Entretien dirigé) và phần 2 (Échange d'informations), vì dạng đóng vai mua hàng (phần 3) thuộc Chủ đề 4. Lưới chấm ở mục 4.3 đã quy về thang 25"],
  ["Nguyên tắc chấm Nghe, Đọc", "Như bản chấm chính thức: chính tả và ngữ pháp không bị trừ nếu câu trả lời hiểu được; chấp nhận mọi cách diễn đạt đúng ý"],
], W2);

// ================= 1. NGHE =================
BR();
H1("1. Compréhension de l'oral (25 điểm)");
P("_Vous allez entendre 4 documents. Pour chaque document, vous avez 30 secondes pour lire les questions. Vous entendez le document 2 fois. Après la deuxième écoute, vous avez 30 secondes pour compléter vos réponses. Répondez aux questions en cochant (☑) la bonne réponse ou en écrivant l'information demandée._");

H2("Bài 1 (4 điểm)");
P("[AUDIO: KT1-CO-01 TP / KT1-CO-01 JR]");
P("**[TP]** _Vous êtes à l'accueil de votre école de langues. Vous entendez cette annonce._");
P("**[JR]** _Vous êtes au collège. Vous entendez cette annonce._");
EX("", null, [
  "[TP] Le cours de français débutant change de : A. jour  B. salle  C. professeur / [JR] Le club de théâtre a lieu : A. le lundi  B. le mercredi  C. le vendredi  (1 point)",
  "[TP] Le cours commence à quelle heure ? / [JR] Le club commence à quelle heure ? (1 point)",
  "[TP] Dans quelle salle ? / [JR] Dans quelle salle ? (1 point)",
  "[TP] Qu'est-ce qu'il faut apporter ? A. Un stylo  B. Une photo  C. Un dictionnaire / [JR] Qu'est-ce qu'il faut apporter ? A. Un costume  B. Une bouteille d'eau  C. Un livre  (1 point)",
]);
NOTE("Bản chép lời [TP]:", "Attention, s'il vous plaît. Information pour les étudiants du cours de français débutant : à partir de lundi, votre cours change de salle. Il commence toujours à dix-huit heures trente, mais il a lieu en salle quatorze, au premier étage. N'oubliez pas d'apporter une photo d'identité pour votre carte d'étudiant. Merci.");
NOTE("Bản chép lời [JR]:", "Information pour les élèves : le club de théâtre reprend cette semaine. Il a lieu le mercredi, de quatorze heures à seize heures, en salle vingt-deux. Apportez une bouteille d'eau et des vêtements confortables. Bonne journée à tous !");

H2("Bài 2 (5 điểm)");
P("[AUDIO: KT1-CO-02 TP / KT1-CO-02 JR]");
P("_Vous entendez ce message sur votre répondeur._");
EX("", null, [
  "Qui appelle ? A. Un collègue / un camarade  B. Un ami  C. Un membre de la famille  (1 point)",
  "[TP] Isabelle présente qui ? / [JR] Léo présente qui ? (1 point)",
  "[HÌNH: TP: 3 người phụ nữ A. tóc vàng ngắn, kính; B. tóc nâu dài, xoăn; C. tóc đen dài, thẳng. JR: 3 cậu bé A. cao, tóc đỏ hung; B. thấp, tóc đen, kính; C. cao, tóc vàng] Cochez la bonne personne. (2 points)",
  "Le rendez-vous est quel jour ? (1 point)",
]);
NOTE("Bản chép lời [TP]:", "Salut Minh, c'est Isabelle, ta collègue du bureau. Samedi, je fais un petit dîner chez moi. Ma sœur Clara est là, elle arrive de Lyon. Elle est très sympa, elle aime beaucoup l'Asie ! Elle est blonde, elle a les cheveux courts et elle porte des lunettes. Tu viens samedi vers vingt heures ? Rappelle-moi !");
NOTE("Bản chép lời [JR]:", "Salut Nam, c'est Léo, de ta classe. Je te présente mon cousin Hugo : il habite chez nous pendant les vacances. Il est grand et roux, il est très drôle. On va au parc dimanche après-midi, tu viens avec nous ? Réponds-moi vite !");

H2("Bài 3 (6 điểm)");
P("[AUDIO: KT1-CO-03 TP / KT1-CO-03 JR]");
P("_Vous entendez ce message sur votre répondeur._");
EX("", null, [
  "[TP] Le message vient : A. d'une banque  B. d'un cabinet médical  C. d'une agence de voyage / [JR] Le message vient : A. du collège  B. de la piscine  C. d'un cours de musique  (1 point)",
  "Le rendez-vous de départ est quel jour ? (1 point)",
  "Le nouveau rendez-vous est à quelle heure ? (2 points)",
  "Qu'est-ce qu'il faut faire ? (1 point)",
  "Écrivez le numéro de téléphone (5 groupes de 2 chiffres) : __ __ __ __ __ (1 point)",
]);
NOTE("Bản chép lời [TP]:", "Bonjour monsieur Tran, ici le cabinet du docteur Leroy. Votre rendez-vous de jeudi est annulé. Nous vous proposons vendredi, à onze heures moins le quart, au lieu de neuf heures. Merci de rappeler pour confirmer au zéro quatre, soixante-dix-huit, quatre-vingt-douze, quinze, trente. Bonne journée !");
NOTE("Bản chép lời [JR]:", "Bonjour, ici l'école de musique Mozart. Le cours de guitare de Lina de mardi est annulé, le professeur est malade. Le cours a lieu samedi à quinze heures quarante-cinq, et pas à quatorze heures. Merci de rappeler l'école pour confirmer au zéro trois, quatre-vingt-un, soixante-quatorze, vingt-deux, quatre-vingt-dix. Merci !");

H2("Bài 4 (10 điểm)");
P("[AUDIO: KT1-CO-04] (chung cho [TP] và [JR])");
P("_Vous allez entendre 5 petits dialogues correspondant à 5 situations différentes. Associez chaque situation à une image. Attention : il y a 6 images (A à F) mais seulement 5 situations. Écrivez le numéro de la situation sous l'image._");
P("[HÌNH: 6 hình: A. hai người bắt tay chào nhau ở văn phòng; B. một người tắt đồng hồ báo thức trên giường; C. một đứa trẻ rửa bát; D. hai người xem ảnh gia đình; E. một người đứng ở trạm xe buýt nhìn đồng hồ; F. một gia đình ăn tối]");
T(["Image A", "Image B", "Image C"], [["Situation n° ___", "Situation n° ___", "Situation n° ___"]], [3008, 3009, 3009]);
T(["Image D", "Image E", "Image F"], [["Situation n° ___", "Situation n° ___", "Situation n° ___"]], [3008, 3009, 3009]);
NOTE("Bản chép lời:", "Situation 1. « Oh là là, il est déjà sept heures ! Je suis en retard ! » « Allez, lève-toi ! » • Situation 2. « Regarde, c'est mon frère et sa femme. » « Il est grand ! Il a quel âge ? » « Trente ans. » • Situation 3. « Le bus arrive à quelle heure ? » « À huit heures dix, normalement. Il est en retard. » • Situation 4. « Bonjour, je m'appelle Sophie Martin, je suis la nouvelle directrice. » « Enchanté, madame. Moi, c'est Paul. » • Situation 5. « Tu fais la vaisselle, s'il te plaît ? » « Oh non, maman, encore ? » « Oui, tous les soirs ! »");

// ================= 2. ĐỌC =================
BR();
H1("2. Compréhension des écrits (25 điểm)");
P("_Répondez aux questions en cochant (☑) la bonne réponse ou en écrivant l'information demandée._");
H2("Bài 1 (6 điểm)");
P("**[TP]** _Vous recevez ce courriel d'une amie française._");
P("_Salut ! Je suis maintenant à Bordeaux pour mon nouveau travail : je suis professeure d'anglais dans un lycée. J'habite avec mon copain, Romain. Il est italien, il est cuisinier dans un restaurant. Nous avons un appartement près de la gare et un petit chat noir, Mistigri. Mes parents habitent toujours à Nantes avec ma petite sœur. Tu viens nous voir en juillet ? Il y a une chambre pour toi ! Bises, Camille_");
P("**[JR]** _Vous recevez ce courriel de votre correspondant français._");
P("_Salut ! Je m'appelle Théo, j'ai 13 ans et j'habite à Rennes. Je suis en cinquième. J'habite avec ma mère, mon beau-père et ma demi-sœur, Jade. Elle a 6 ans, elle est très drôle mais un peu bavarde ! Mon père habite à Paris, je vais chez lui le week-end. J'ai un chien, Oscar, il est gros et très gentil. Et toi, tu as des frères et sœurs ? Écris-moi vite ! Théo_");
EX("", null, [
  "[TP] Camille est : A. étudiante  B. professeure  C. cuisinière / [JR] Théo est en : A. sixième  B. cinquième  C. quatrième  (1 point)",
  "[TP] Quelle est la nationalité de Romain ? / [JR] Qui est Jade ? (1 point)",
  "[HÌNH: A. con mèo đen nhỏ; B. con chó to; C. con thỏ trắng] [TP] Quel est l'animal de Camille ? / [JR] Quel est l'animal de Théo ? (2 points)",
  "[TP] Où habitent les parents de Camille ? / [JR] Où habite le père de Théo ? (1 point)",
  "[TP] Camille propose quoi ? / [JR] Théo pose quelle question ? (1 point)",
]);
H2("Bài 2 (6 điểm)");
P("_Vous recevez ce message._");
P("**[TP]** _Bonjour, c'est Martine, votre voisine. Je suis à l'hôpital jusqu'à jeudi. Mon fils Julien arrive de Marseille demain à 16 h 50, gare Saint-Jean. Vous pouvez aller le chercher, s'il vous plaît ? Il a 25 ans. Il est grand et mince, il a les cheveux bruns et une barbe. Il porte un manteau gris et un sac à dos noir. Son numéro : 06 87 14 93 72. Merci beaucoup ! Martine_");
P("**[JR]** _Coucou ! C'est Inès. Ma mère travaille tard demain. Tu peux attendre ma petite sœur Lou devant l'école à 16 h 30 avec moi ? J'ai un contrôle de maths jusqu'à 16 h 45 ! Lou a 7 ans, elle a les cheveux longs et blonds avec deux tresses. Elle porte un manteau rose et des lunettes. Elle est timide, dis-lui ton prénom ! Merci, tu es super ! Inès_");
EX("", null, [
  "Pourquoi l'auteur écrit ce message ? A. Pour inviter  B. Pour demander un service  C. Pour s'excuser  (1 point)",
  "[TP] Pourquoi Martine ne peut pas aller à la gare ? / [JR] Pourquoi Inès arrive en retard ? (1 point)",
  "Le rendez-vous est à quelle heure ? (1 point)",
  "[HÌNH: TP: A. người đàn ông cao, tóc nâu, có râu, áo khoác xám, ba lô đen; B. người đàn ông cao, hói, áo khoác xám; C. người đàn ông thấp, tóc nâu, có râu, áo khoác đen. JR: A. bé gái tóc vàng dài hai bím, áo khoác hồng, đeo kính; B. bé gái tóc vàng ngắn, áo khoác hồng; C. bé gái tóc nâu hai bím, đeo kính] Quelle est la personne ? (2 points)",
  "[TP] Julien a quel âge ? / [JR] Lou est comment de caractère ? (1 point)",
]);
H2("Bài 3 (6 điểm)");
P("**[TP]** _Vous lisez cette affiche dans votre quartier._");
P("_Centre sportif « Forme et Santé ». Horaires : du lundi au vendredi de 6 h 30 à 22 h • le samedi de 8 h à 20 h • fermé le dimanche. Cours collectifs : yoga le lundi et le mercredi à 19 h • zumba le mardi à 18 h 30 • natation le samedi matin à 9 h. Abonnement : 35 € par mois. Première séance gratuite ! Inscription à l'accueil avec une photo et une pièce d'identité._");
P("**[JR]** _Vous lisez cette affiche dans votre collège._");
P("_Clubs du collège Victor Hugo. Club photo : le lundi de 12 h 15 à 13 h 15, salle 8 • Club échecs : le jeudi de 12 h 30 à 13 h 30, CDI • Chorale : le mardi de 16 h 30 à 17 h 30, salle de musique • Club sport : le mercredi de 13 h 30 à 15 h 30, gymnase. Inscription gratuite auprès de Mme Dupont, bureau 3. Attention : pas de clubs pendant les vacances._");
EX("", null, [
  "[TP] Le centre est ouvert le dimanche ? / [JR] Le club échecs a lieu quel jour ? (1 point)",
  "[TP] Le samedi, il ferme à quelle heure ? / [JR] La chorale finit à quelle heure ? (1 point)",
  "[HÌNH: TP: A. yoga; B. bơi; C. nhảy zumba. JR: A. máy ảnh; B. bàn cờ vua; C. hát hợp xướng] [TP] Quelle activité a lieu le samedi matin ? / [JR] Quelle activité a lieu au CDI ? (2 points)",
  "[TP] Combien coûte l'abonnement ? / [JR] Combien coûte l'inscription ? (1 point)",
  "[TP] Qu'est-ce qu'il faut pour s'inscrire ? / [JR] Où s'inscrire ? (1 point)",
]);
H2("Bài 4 (7 điểm)");
P("_Vous lisez ce profil sur le site d'un club._");
P("**[TP]** _Club d'échange linguistique « Parlons ensemble ». Profil : Yuki Tanaka, 31 ans, japonaise. Profession : architecte. Ville : Lyon depuis 2 ans. Langues : japonais, anglais, un peu de français. Situation de famille : mariée, un fils de 3 ans. Disponibilités : le mardi soir après 19 h et le samedi matin. Loisirs : la cuisine, la photo. Je cherche : une personne pour parler français une heure par semaine. Contact : yuki.t@mail.fr_");
P("**[JR]** _Club des correspondants. Profil : Lucas Moreau, 14 ans, belge. Classe : troisième. Ville : Liège. Famille : un frère, deux sœurs, un hamster. Langues : français, néerlandais, un peu d'anglais. Disponibilités : le mercredi après-midi et le dimanche. Loisirs : le basket, les jeux vidéo. Je cherche : un correspondant vietnamien pour échanger des messages en français. Contact : lucas.m@mail.be_");
EX("", null, [
  "Quelle est la nationalité de la personne ? (1 point)",
  "[TP] Quelle est sa profession ? / [JR] Il est en quelle classe ? (1 point)",
  "[TP] Elle habite à Lyon depuis combien de temps ? / [JR] Il habite dans quelle ville ? (1 point)",
  "[TP] Elle a combien d'enfants ? / [JR] Il a combien de frères et sœurs ? (1 point)",
  "Il / Elle est disponible quand ? (2 points)",
  "Qu'est-ce qu'il / elle cherche ? (1 point)",
]);

// ================= 3. VIẾT =================
BR();
H1("3. Production écrite (25 điểm)");
H2("Bài 1 (10 điểm)");
P("**[TP]** _Vous voulez vous inscrire au centre sportif « Forme et Santé ». Complétez la fiche. Cours proposés : yoga (lundi, mercredi 19 h) • zumba (mardi 18 h 30) • natation (samedi 9 h)._");
P("**[JR]** _Vous voulez vous inscrire au club sport de votre collège. Complétez la fiche._");
T(["[TP] Fiche d'inscription", "[JR] Fiche d'inscription"], [
  ["Nom : ___", "Nom : ___"], ["Prénom : ___", "Prénom : ___"], ["Date de naissance : ___", "Âge : ___"], ["Nationalité : ___", "Nationalité : ___"],
  ["Adresse : ___", "Classe : ___"], ["Téléphone : ___", "Nom du professeur principal : ___"], ["Profession : ___", "Sport préféré : ___"],
  ["Situation de famille : ___", "Jours disponibles : ___"], ["Cours choisi (jour et heure) : ___", "Téléphone des parents : ___"], ["Courriel : ___", "Courriel : ___"],
], W2);
H2("Bài 2 (15 điểm)");
P("**[TP]** _Votre ami français, Pierre, vous demande comment est votre nouvelle vie de travail. Vous lui écrivez un message : vous parlez de vos horaires, de votre journée et de vos collègues. (40 mots minimum)_");
P("**[JR]** _Votre nouveau correspondant français, Hugo, veut vous connaître. Vous lui écrivez un message : vous présentez votre famille et vous racontez une journée normale. (40 mots minimum)_");
P("___");
P("___");
P("___");
P("___");
P("Nombre de mots : ___");

// ================= 4. NÓI =================
BR();
H1("4. Production orale (25 điểm)");
P("_L'épreuve se déroule en deux parties. Elle dure environ 5 minutes. Vous avez 5 minutes pour préparer la partie 2._");
H2("4.1 Phần 1: Entretien dirigé (khoảng 1 phút 30)");
P("_Vous répondez aux questions de l'examinateur sur vous, votre famille, votre journée._");
H3("Câu hỏi của giám khảo [TP] (dùng vous; chọn 6 đến 8 câu)");
EX("", null, ["Bonjour ! Comment vous appelez-vous ?", "Vous pouvez épeler votre nom ?", "Quel âge avez-vous ?", "Vous habitez où ?", "Qu'est-ce que vous faites dans la vie ?", "Vous avez des frères et sœurs ?", "Vous êtes marié(e) ? Vous avez des enfants ?", "Décrivez une personne de votre famille.", "À quelle heure vous vous levez ?", "Qu'est-ce que vous faites le week-end ?"]);
H3("Câu hỏi của giám khảo [JR] (dùng tu; chọn 6 đến 8 câu)");
EX("", null, ["Salut ! Comment tu t'appelles ?", "Tu peux épeler ton prénom ?", "Tu as quel âge ?", "Tu es en quelle classe ?", "Tu habites avec qui ?", "Comment est ton meilleur ami / ta meilleure amie ?", "Tu as un animal ?", "Tu commences l'école à quelle heure ?", "Qu'est-ce que tu fais après l'école ?", "Tu aides à la maison ? Qu'est-ce que tu fais ?"]);
H2("4.2 Phần 2: Échange d'informations (khoảng 2 phút)");
P("_Vous posez des questions à l'examinateur à l'aide des cartes. Vous tirez 6 cartes au hasard. Pour chaque carte, vous posez une question._");
T(["Thẻ 1 đến 4", "Thẻ 5 đến 8", "Thẻ 9 đến 12"], [
  ["Prénom ?", "Frères et sœurs ?", "Réveil ?"], ["Nationalité ?", "Enfants ?", "Petit-déjeuner ?"], ["Âge ?", "Animal ?", "Week-end ?"], ["Profession ? [TP] / Classe ? [JR]", "Cheveux ?", "Ménage ?"],
], W3);
H2("4.3 Lưới chấm Nói (thang 25, điều chỉnh cho bài kiểm tra 2 phần)");
T(["Tiêu chí", "Điểm", "Mô tả mức tối đa"], [
  ["Phần 1. Peut se présenter et parler de soi, de sa famille, de sa journée", "0 đến 7", "Trả lời được mọi câu hỏi bằng câu đầy đủ, có thêm chi tiết; hiểu câu hỏi mà không cần nhắc lại nhiều"],
  ["Phần 2. Peut poser des questions personnelles simples", "0 đến 7", "Đặt được 6 câu hỏi đúng ý thẻ, có động từ, đúng dạng câu hỏi; hiểu câu trả lời"],
  ["Lexique (từ vựng)", "0 đến 4", "Đủ từ cho 3 chủ đề (bản thân, gia đình, sinh hoạt), dùng đúng"],
  ["Morphosyntaxe (ngữ pháp)", "0 đến 4", "Chia đúng être, avoir, -er, phản thân, faire, aller, prendre; hợp giống tính từ; câu hỏi đúng"],
  ["Phonétique (phát âm)", "0 đến 3", "Đủ rõ để người nghe hiểu; nối âm cơ bản; phân biệt [y]/[u] trong từ thông dụng"],
  ["**Tổng**", "**25**", ""],
], W3);
NOTE("Ghi chú giáo viên:", "Lưới này là bản điều chỉnh nội bộ cho bài kiểm tra 2 phần, không phải lưới chính thức của FEI. Lưới chính thức (3 phần) được dùng từ Bài kiểm tra giữa chặng 2.");
// ================= 5. ĐÁP ÁN =================
BR();
H1("5. Đáp án và barème");
H2("5.1 Nghe");
T(["Câu", "[TP]", "[JR]", "Điểm"], [
  ["Bài 1 câu 1", "B (salle)", "B (le mercredi)", "1"], ["Bài 1 câu 2", "18 h 30", "14 h", "1"], ["Bài 1 câu 3", "Salle 14 (au premier étage)", "Salle 22", "1"], ["Bài 1 câu 4", "B (une photo)", "B (une bouteille d'eau)", "1"],
  ["Bài 2 câu 1", "A (une collègue)", "A (un camarade de classe)", "1"], ["Bài 2 câu 2", "Sa sœur, Clara", "Son cousin, Hugo", "1"], ["Bài 2 câu 3", "A", "A", "2"], ["Bài 2 câu 4", "Samedi (vers 20 h)", "Dimanche (après-midi)", "1"],
  ["Bài 3 câu 1", "B", "C", "1"], ["Bài 3 câu 2", "Jeudi", "Mardi", "1"], ["Bài 3 câu 3", "10 h 45 (bẫy: 9 h là giờ cũ)", "15 h 45 (bẫy: 14 h là giờ cũ)", "2"], ["Bài 3 câu 4", "Rappeler (pour confirmer)", "Rappeler (pour confirmer)", "1"], ["Bài 3 câu 5", "04 78 92 15 30", "03 81 74 22 90", "1"],
  ["Bài 4", "A: 4 • B: 1 • C: 5 • D: 2 • E: 3 • F: không dùng", "Như [TP]", "10 (2 mỗi hình)"],
], W4);
H2("5.2 Đọc");
T(["Câu", "[TP]", "[JR]", "Điểm"], [
  ["Bài 1 câu 1", "B", "B", "1"], ["Bài 1 câu 2", "Italienne (il est italien)", "Sa demi-sœur", "1"], ["Bài 1 câu 3", "A (chat noir)", "B (gros chien)", "2"], ["Bài 1 câu 4", "À Nantes", "À Paris", "1"], ["Bài 1 câu 5", "De venir en juillet (chez eux)", "Tu as des frères et sœurs ?", "1"],
  ["Bài 2 câu 1", "B", "B", "1"], ["Bài 2 câu 2", "Elle est à l'hôpital (jusqu'à jeudi)", "Elle a un contrôle de maths (jusqu'à 16 h 45)", "1"], ["Bài 2 câu 3", "16 h 50", "16 h 30", "1"], ["Bài 2 câu 4", "A", "A", "2"], ["Bài 2 câu 5", "25 ans", "Timide", "1"],
  ["Bài 3 câu 1", "Non", "Le jeudi", "1"], ["Bài 3 câu 2", "20 h", "17 h 30", "1"], ["Bài 3 câu 3", "B (natation)", "B (échecs)", "2"], ["Bài 3 câu 4", "35 € par mois (première séance gratuite)", "Elle est gratuite", "1"], ["Bài 3 câu 5", "Une photo et une pièce d'identité", "Auprès de Mme Dupont, bureau 3", "1"],
  ["Bài 4 câu 1", "Japonaise", "Belge", "1"], ["Bài 4 câu 2", "Architecte", "En troisième", "1"], ["Bài 4 câu 3", "Depuis 2 ans", "À Liège", "1"], ["Bài 4 câu 4", "Un (un fils de 3 ans)", "Trois (un frère, deux sœurs)", "1"],
  ["Bài 4 câu 5", "Le mardi soir (après 19 h) et le samedi matin", "Le mercredi après-midi et le dimanche", "2 (1 mỗi ý)"], ["Bài 4 câu 6", "Une personne pour parler français (une heure par semaine)", "Un correspondant vietnamien (pour échanger des messages en français)", "1"],
], W4);
H2("5.3 Viết");
H3("Bài 1: 1 điểm mỗi ô");
B("Cho điểm khi thông tin **hợp lý**, có thể là thông tin tưởng tượng. Ô Nationalité phải là quốc tịch (vietnamien / vietnamienne), ghi tên nước thì 0 điểm; sai giống không bị trừ.");
B("[TP] Situation de famille: célibataire, marié(e), divorcé(e)... • Cours choisi: phải có ngày **và** giờ khớp với áp phích (ví dụ: yoga, lundi 19 h); thiếu một trong hai thì 0,5.");
B("[JR] Classe: một lớp hợp lý (sixième, 6e B...) • Jours disponibles: ít nhất một ngày • Téléphone des parents: dãy số giống số điện thoại.");
H3("Bài 2: lưới chấm 15 điểm");
T(["Tiêu chí", "Điểm", "Áp dụng cho đề này"], [
  ["Respect de la consigne", "0 đến 1", "Đúng dạng tin nhắn, đủ chủ đề; từ 40 từ (29 đến 35 từ: 0,5; dưới 29: 0)"],
  ["Correction sociolinguistique", "0 đến 1", "Có lời chào (Salut Pierre / Hugo,) và lời kết, ký tên; dùng tu"],
  ["Capacité à informer / décrire", "0 đến 4", "[TP] Nói đủ 3 ý: giờ làm, một ngày, đồng nghiệp • [JR] Đủ 2 ý: gia đình (ít nhất 2 người, có tả) và một ngày (có giờ)"],
  ["Lexique, orthographe lexicale", "0 đến 3", "Từ vựng gia đình, ngoại hình, hoạt động hằng ngày, giờ"],
  ["Morphosyntaxe", "0 đến 4", "Chia động từ hiện tại (kể cả phản thân), tính từ sở hữu, hợp giống"],
  ["Cohérence et cohésion", "0 đến 2", "Có từ nối: et, mais, d'abord, ensuite, après"],
], W3);
NOTE("[CẦN KIỂM TRA]", "Điểm tối đa từng tiêu chí theo lưới A1 như ở Phần 0; đối chiếu lại với lưới chính thức hiện hành của FEI.");
H3("Bài mẫu [TP] (68 từ)");
P("_Salut Pierre ! Mon nouveau travail est super. Je travaille du lundi au vendredi, de 8 h 30 à 17 h. Le matin, je me lève à 6 h 30 et je prends le bus. À midi, je déjeune avec mes collègues. Ils sont très sympas ! Ma chef s'appelle Anne, elle est jeune et très patiente. Le soir, je fais souvent du sport. Et toi, ça va ? À bientôt ! Lan_");
H3("Bài mẫu [JR] (66 từ)");
P("_Salut Hugo ! Je m'appelle Minh, j'ai 13 ans. J'habite à Hanoï avec mes parents et ma sœur. Mon père est grand et drôle, ma mère est petite et gentille. Ma sœur a 9 ans, elle est bavarde ! Le matin, je me lève à 6 h et je vais à l'école à vélo. Après l'école, je fais mes devoirs. Et toi ? À bientôt ! Minh_");
H2("5.4 Nói: gợi ý chấm nhanh");
P("Giáo viên bốc 6 trong 12 thẻ cho thí sinh; KHÔNG cho xem câu mẫu trước khi thi. Ví dụ câu hỏi tốt (chỉ dùng khi chữa bài): _Réveil ?_ → _À quelle heure est-ce que vous vous réveillez ?_ • _Animal ?_ → _Vous avez un animal ?_ • _Ménage ?_ → _Qui fait le ménage chez vous ?_");
T(["Mức", "Phần 1 (/7)", "Phần 2 (/7)"], [
  ["Tốt", "6 đến 7: trả lời đủ, câu đầy đủ, có chi tiết", "6 đến 7: 6 câu hỏi đúng, đa dạng (est-ce que, quel, à quelle heure)"],
  ["Đạt", "4 đến 5: trả lời được đa số, câu ngắn, vài lỗi", "4 đến 5: 4 đến 5 câu hỏi hiểu được"],
  ["Yếu", "2 đến 3: nhiều câu trả lời một từ, cần nhắc lại", "2 đến 3: chủ yếu đọc thẻ với giọng hỏi"],
  ["Chưa đạt", "0 đến 1: không trả lời được", "0 đến 1: không đặt được câu hỏi"],
], W3);

// ================= 6. PHÂN TÍCH LỖI =================
BR();
H1("6. Bảng phân tích lỗi");
P("Sau khi chấm, học viên khoanh các câu bị sai. Mỗi câu ứng với một chủ đề và một mục cần ôn.");
T(["Câu", "Kiến thức kiểm tra", "Ôn lại"], [
  ["Nghe bài 1", "Giờ, số phòng, đồ cần mang", "Chủ đề 3, mục 2.1 (giờ), 3.5 (giới từ thời gian) • Chủ đề 1, mục 2.4 (số)"],
  ["Nghe bài 2 câu 2, 3", "Quan hệ gia đình, tả ngoại hình", "Chủ đề 2, mục 2.1, 2.3 • ngữ âm 5.1 (nghe giống)"],
  ["Nghe bài 2 câu 4, bài 3 câu 2, 3", "Ngày, giờ, từ đổi ý (au lieu de, annulé)", "Chủ đề 3, mục 2.1, 2.2, 7.1 (chiến lược)"],
  ["Nghe bài 3 câu 5", "Số điện thoại, số từ 70 đến 99", "Chủ đề 1, mục 2.4 • Chủ đề 2, mục 3.5"],
  ["Nghe bài 4", "Hoạt động hằng ngày, chào hỏi, gia đình", "Chủ đề 3, mục 2.3, 2.4 • Chủ đề 1, mục 2.1"],
  ["Đọc bài 1", "Nghề, quốc tịch, gia đình, vật nuôi", "Chủ đề 1, mục 2.5, 2.6 • Chủ đề 2, mục 2.1, 2.5"],
  ["Đọc bài 2", "Mục đích tin nhắn, tả người, giờ hẹn", "Chủ đề 2, mục 2.3, 2.4, 7.1 (bài đọc 2)"],
  ["Đọc bài 3", "Giờ mở cửa, ngày, giá", "Chủ đề 3, mục 3.5, 6.2, 7.2"],
  ["Đọc bài 4", "Hồ sơ cá nhân, tình trạng gia đình", "Chủ đề 1, mục 2.8, 6.1 • Chủ đề 2, mục 2.2"],
  ["Viết bài 1", "Từ vựng phiếu, quốc tịch", "Chủ đề 1, mục 2.8, 7.2 • Chủ đề 2, mục 2.2"],
  ["Viết bài 2: chia động từ", "Hiện tại, phản thân, faire / aller / prendre", "Chủ đề 1, mục 3.2, 3.3 • Chủ đề 3, mục 3.1 đến 3.3"],
  ["Viết bài 2: hợp giống, sở hữu", "Tính từ, mon / ma / mes", "Chủ đề 2, mục 3.1, 3.3, 3.4"],
  ["Viết bài 2: lời chào, từ nối", "Tin nhắn thân mật", "Chủ đề 1, mục 4.5 • Phần 0, mục 5.4"],
  ["Nói phần 1", "Giới thiệu bản thân, gia đình, một ngày", "Chủ đề 1, mục 7.1 • Chủ đề 2, mục 7.2 • Chủ đề 3, mục 4.5"],
  ["Nói phần 2", "Đặt câu hỏi", "Chủ đề 1, mục 3.5 • Chủ đề 3, mục 3.4"],
], W3);
T(["Tổng điểm", "Nhận định", "Việc nên làm"], [
  ["Dưới 40", "Chưa nắm chặng 1", "Học lại phiếu tổng kết (mục 11) của 3 chủ đề, làm lại bài kiểm tra cuối mỗi chủ đề, rồi làm lại bài này sau 2 tuần"],
  ["40 đến 49", "Gần đạt", "Ôn các mục ứng với câu sai trong bảng trên (1 tuần), rồi sang Chủ đề 4"],
  ["50 đến 69", "Đạt", "Sang Chủ đề 4; ôn thêm kỹ năng có điểm thấp nhất"],
  ["Từ 70", "Nắm chắc", "Sang Chủ đề 4, có thể học nhanh phần từ vựng"],
], W3);

// ================= 7. PHIẾU NHẬN XÉT =================
H1("7. Phiếu nhận xét học viên");
T(["Mục", "Nội dung"], [
  ["Họ tên học viên", ""], ["Phiên bản", "[TP] / [JR]"], ["Ngày kiểm tra", ""],
  ["Nghe", "___ / 25"], ["Đọc", "___ / 25"], ["Viết", "___ / 25"], ["Nói", "___ / 25"], ["Tổng", "___ / 100 • Đạt / Chưa đạt"],
  ["Điểm mạnh", ""], ["Điểm cần cải thiện", ""], ["Mục cần ôn (theo bảng phân tích lỗi)", ""],
  ["Kế hoạch 1 tuần", "Thứ 2: ___ • Thứ 3: ___ • Thứ 4: ___ • Thứ 5: ___ • Thứ 6: ___ • Cuối tuần: ___"],
  ["Học viên tự nhận xét: phần nào em thấy khó nhất? vì sao?", ""],
  ["Chữ ký giáo viên", ""],
], W2);

// ================= 8. PHỤ LỤC =================
H1("8. Phụ lục giáo viên");
H2("8.1 Danh sách audio cần thu âm");
T(["Mã", "Nội dung", "Ghi chú"], [
  ["KT1-CO-01 TP / JR", "Thông báo trung tâm / trường", "Giọng thông báo, có tiếng chuông"],
  ["KT1-CO-02 TP / JR", "Tin nhắn của đồng nghiệp / bạn cùng lớp", "Giọng tự nhiên"],
  ["KT1-CO-03 TP / JR", "Tin nhắn phòng khám / trường nhạc", "Giọng lịch sự, đọc số rõ"],
  ["KT1-CO-04", "5 đoạn hội thoại ngắn", "Chung cho cả hai phiên bản, 2 giọng nam nữ, có giọng trẻ em ở tình huống 5"],
], W3);
P("Mỗi file gồm: 30 giây đọc câu hỏi, lần nghe 1, 30 giây nghỉ, lần nghe 2, 30 giây hoàn thành. Bài 4: mỗi tình huống nghe 2 lần liên tiếp, cách nhau 10 giây.");
H2("8.2 Tổ chức kiểm tra");
B("**Thi viết tập thể (1 giờ 20):** Nghe (theo audio, khoảng 20 phút) → Đọc (30 phút) → Viết (30 phút). Phát đề đúng phiên bản; thu đề sau mỗi phần nếu muốn mô phỏng sát đề thật.");
B("**Thi Nói (khoảng 10 phút một học viên):** 5 phút chuẩn bị phần 2 (rút 6 thẻ) trong khi học viên trước đang thi; 5 phút thi. Một giáo viên thi được khoảng 6 học viên mỗi giờ.");
T(["Giờ", "Phòng chuẩn bị", "Phòng thi"], [["14 h 00", "Học viên 1", "Trống"], ["14 h 05", "Học viên 2", "Học viên 1"], ["14 h 10", "Học viên 3", "Học viên 2"], ["14 h 15", "Học viên 4", "Học viên 3"], ["...", "...", "..."]], W3);
H2("8.3 Gợi ý chuyển vào FRACILE");
T(["Phần", "Loại câu hỏi FRACILE"], [
  ["Nghe bài 1 đến 3", "Nghe rồi chọn / nghe rồi điền, giới hạn 2 lần nghe, tính giờ"],
  ["Nghe bài 4", "Nghe rồi ghép hình (6 hình, 5 tình huống)"],
  ["Đọc bài 1 đến 4", "Trắc nghiệm (có hình) và trả lời ngắn; tính giờ 30 phút cho cả phần"],
  ["Viết bài 1", "Điền phiếu (giáo viên duyệt nhanh hoặc chấm theo từ khóa)"],
  ["Viết bài 2", "Tự luận, giáo viên chấm theo lưới; học viên tự ghi số từ ở cuối bài như đề thật"],
  ["Nói", "Thi trực tiếp; nếu FRACILE hỗ trợ ghi âm thì cho học viên ghi âm phần 1 để luyện trước"],
  ["Phiếu nhận xét", "Phản hồi của giáo viên trong hồ sơ học viên"],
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
