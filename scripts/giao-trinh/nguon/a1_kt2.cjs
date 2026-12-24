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
kids.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 200 }, children: [new TextRun({ text: "Bài kiểm tra giữa chặng 2 (Chủ đề 4 đến 6)", bold: true, size: 30, color: "2E6DB4" })] }));
kids.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 300 }, children: [new TextRun({ text: "Hai phiên bản: tout public [TP] và Junior [JR]", italics: true })] }));
H1("Hướng dẫn");
T(["Mục", "Nội dung"], [
  ["Mục đích", "Kiểm tra kiến thức Chủ đề 4 (Nourriture et courses), Chủ đề 5 (La ville et les lieux), Chủ đề 6 (Le logement) theo đúng format DELF A1, để biết cần ôn lại mục nào trước khi sang Chủ đề 7"],
  ["Phạm vi ngôn ngữ", "Chỉ dùng thì hiện tại và mệnh lệnh: futur proche và passé composé đến Chủ đề 9 mới học"],
  ["Phiên bản", "Đề [TP] và đề [JR] cùng số bài, số câu, barème; chỉ khác bối cảnh"],
  ["Thời gian", "Nghe: khoảng 20 phút • Đọc: 30 phút • Viết: 30 phút • Nói: 5 đến 7 phút, chuẩn bị 10 phút"],
  ["Thang điểm", "4 phần x 25 điểm = 100. **Đạt chặng 2**: từ 50/100 và không phần nào dưới 5/25"],
  ["Phần Nói", "Đủ ba phần như đề thật: Entretien dirigé, Échange d'informations, Dialogue simulé. Dùng lưới chấm chính thức ở Phần 0"],
  ["Nguyên tắc chấm Nghe, Đọc", "Chính tả và ngữ pháp không bị trừ nếu câu trả lời hiểu được; chấp nhận mọi cách diễn đạt đúng ý"],
], W2);

// ================= 1. NGHE =================
BR();
H1("1. Compréhension de l'oral (25 điểm)");
P("_Vous allez entendre 4 documents. Pour chaque document, vous avez 30 secondes pour lire les questions. Vous entendez le document 2 fois. Après la deuxième écoute, vous avez 30 secondes pour compléter vos réponses._");
H2("Bài 1 (4 điểm)");
P("[AUDIO: KT2-CO-01 TP / KT2-CO-01 JR]");
P("**[TP]** _Vous êtes au supermarché. Vous entendez cette annonce._");
P("**[JR]** _Vous êtes à la cantine du collège. Vous entendez cette annonce._");
EX("", null, [
  "[TP] Quel fruit est en promotion ? / [JR] Quel plat est-ce qu'il n'y a plus ? (1 point)",
  "[TP] Le kilo coûte combien ? / [JR] Le dessert coûte combien ? (1 point)",
  "[TP] Le rayon est où ? A. À l'entrée  B. Près des caisses  C. Au premier étage / [JR] Les pâtes sont où ? A. À l'entrée  B. À gauche des desserts  C. Près de la sortie (1 point)",
  "[TP] Le magasin ferme à quelle heure ? / [JR] La cantine ferme à quelle heure ? (1 point)",
]);
NOTE("Bản chép lời [TP]:", "Chers clients, aujourd'hui, les fraises de Bretagne sont en promotion : deux euros quatre-vingts le kilo ! Le rayon fruits et légumes est à l'entrée du magasin, à gauche. Attention, notre magasin ferme ce soir à vingt heures quinze. Merci de votre visite.");
NOTE("Bản chép lời [JR]:", "Votre attention, s'il vous plaît. Il n'y a plus de poisson. Vous pouvez prendre des pâtes à la tomate : elles sont à gauche des desserts. La glace coûte un euro cinquante. La cantine ferme à treize heures trente. Bon appétit !");
H2("Bài 2 (5 điểm)");
P("[AUDIO: KT2-CO-02 TP / KT2-CO-02 JR]");
P("_Vous entendez ce message sur votre répondeur._");
EX("", null, [
  "[TP] Sonia appelle pour : A. inviter  B. expliquer le chemin  C. vendre un meuble / [JR] Adrien appelle pour : A. inviter  B. expliquer le chemin  C. demander un livre (1 point)",
  "[TP] Vous descendez à quel arrêt ? / [JR] Vous prenez quel bus ? (1 point)",
  "[HÌNH: ba nơi. TP: A. ngân hàng; B. nhà thờ; C. bệnh viện. JR: A. bảo tàng; B. công viên; C. thư viện] [TP] La maison est à côté de quel lieu ? / [JR] L'immeuble est en face de quel lieu ? (2 points)",
  "C'est à quel étage ? (1 point)",
]);
NOTE("Bản chép lời [TP]:", "Salut, c'est Sonia ! Pour venir chez moi, c'est facile. Prends le tramway et descends à l'arrêt Beaumarchais. Traverse le pont et tourne à droite. Mon immeuble est à côté de l'église. J'habite au deuxième étage, la porte verte. À ce soir !");
NOTE("Bản chép lời [JR]:", "Salut, c'est Adrien ! Pour venir chez moi, prends le bus vingt-quatre et descends devant la mairie. Continue tout droit. Mon immeuble est en face du parc. C'est au quatrième étage, mais il y a un ascenseur ! À tout à l'heure !");
H2("Bài 3 (6 điểm)");
P("[AUDIO: KT2-CO-03 TP / KT2-CO-03 JR]");
P("_Vous entendez ce message sur votre répondeur._");
EX("", null, [
  "[TP] Qui appelle ? A. Une agence immobilière  B. Un restaurant  C. Une banque / [JR] Qui appelle ? A. Une bibliothèque  B. Une pizzeria  C. Un magasin de meubles (1 point)",
  "[TP] L'appartement a combien de pièces ? / [JR] Le bureau est de quelle couleur ? (1 point)",
  "[TP] Quel est le loyer ? / [JR] Le bureau arrive à quelle heure ? (2 points)",
  "[TP] La visite est quel jour ? / [JR] Le bureau arrive quel jour ? (1 point)",
  "Écrivez le numéro de téléphone (5 groupes de 2 chiffres) : __ __ __ __ __ (1 point)",
]);
NOTE("Bản chép lời [TP]:", "Bonjour, ici l'agence Belle Maison. Nous avons un appartement pour vous : trois pièces, au premier étage, avec un balcon. Le loyer est de six cent quatre-vingts euros par mois. Vous pouvez visiter jeudi, à midi. Rappelez-nous au zéro cinq, soixante et un, vingt-huit, quatorze, soixante-seize. Merci !");
NOTE("Bản chép lời [JR]:", "Bonjour, ici le magasin Meubles et Compagnie. Votre bureau blanc est prêt. Notre camion arrive chez vous vendredi, à dix-sept heures quarante. Il faut une personne à la maison, s'il vous plaît. Notre numéro : zéro quatre, soixante-douze, trente-neuf, quatre-vingt-cinq, onze. Merci et à vendredi !");
H2("Bài 4 (10 điểm)");
P("[AUDIO: KT2-CO-04] (chung cho [TP] và [JR])");
P("_Vous allez entendre 5 petits dialogues correspondant à 5 situations différentes. Associez chaque situation à une image. Attention : il y a 6 images (A à F) mais seulement 5 situations._");
P("[HÌNH: 6 hình: A. ở tiệm bánh mì; B. ở quầy vé nhà ga; C. hai người khiêng ghế sofa; D. ở nhà hàng; E. hỏi đường trên phố; F. ở hiệu thuốc]");
NOTE("Bản chép lời:", "Situation 1. « Vous avez choisi, madame ? » « Oui, je prends le poisson, s'il vous plaît. » • Situation 2. « Excusez-moi, monsieur, je cherche le musée. » « C'est la première rue à droite. » • Situation 3. « Oh, il est lourd ! » « On le met où, dans le salon ? » « Oui, devant la fenêtre. » • Situation 4. « Deux baguettes et un croissant, s'il vous plaît. » « Voilà, ça fait trois euros quarante. » • Situation 5. « Un aller-retour pour Lille, s'il vous plaît. » « Pour quelle heure ? »");

// ================= 2. ĐỌC =================
BR();
H1("2. Compréhension des écrits (25 điểm)");
P("_Répondez aux questions en cochant (☑) la bonne réponse ou en écrivant l'information demandée._");
H2("Bài 1 (6 điểm)");
P("**[TP]** _Vous recevez ce courriel d'une amie française._");
P("_Salut ! Samedi, je fais un dîner dans mon nouvel appartement, à 20 h. Je prépare une soupe de légumes et un poulet avec du riz. Karim n'aime pas le fromage, alors il n'y a pas de fromage ! Mon frère apporte les boissons. Toi, tu peux acheter deux baguettes à la boulangerie de ma rue ? Elle ferme à 19 h 30. Mon adresse : 12, rue des Lilas, au troisième étage. L'ascenseur ne marche pas, désolée : il faut prendre l'escalier ! Bises, Nadia_");
P("**[JR]** _Vous recevez ce courriel d'un ami français._");
P("_Salut ! Samedi, c'est mon anniversaire ! On fait un goûter dans mon jardin, à 15 h. Ma mère prépare un gâteau au chocolat et des crêpes avec du lait et des œufs. Emma apporte du jus d'orange et Lucas apporte des chips. Toi, tu peux apporter un kilo de pommes pour la salade de fruits ? À 17 h, on regarde un film dans le salon. Ne viens pas avec ton chien, s'il te plaît : mon petit chat n'aime pas les chiens ! À samedi ! Malo_");
EX("", null, [
  "[TP] Pourquoi est-ce que Nadia écrit ce courriel ? / [JR] Pourquoi est-ce que Malo écrit ce courriel ? (1 point)",
  "[TP] Le dîner commence à quelle heure ? / [JR] Le goûter commence à quelle heure ? (1 point)",
  "[HÌNH: TP: A. baguette; B. phô mai; C. chai nước. JR: A. táo; B. trứng; C. sữa] Qu'est-ce que vous apportez ? (2 points)",
  "[TP] Qui apporte les boissons ? / [JR] Qui apporte les chips ? (1 point)",
  "[TP] Comment est-ce que vous montez chez Nadia ? / [JR] Pourquoi est-ce que vous ne venez pas avec votre chien ? (1 point)",
]);
H2("Bài 2 (6 điểm)");
P("**[TP]** _Vous avez rendez-vous dans une agence. Vous recevez ce message._");
P("_Bonjour, voici le chemin pour venir à l'agence. À la gare, prenez le métro, ligne A, et descendez à la station Victor Hugo. Traversez la place, prenez la deuxième rue à droite et allez tout droit jusqu'à la bibliothèque. L'agence est en face de la bibliothèque, au numéro 28, entre une banque et un café. Montez au premier étage. Le trajet dure quinze minutes. Appelez-moi s'il y a un problème ! Paul Vidal_");
P("**[JR]** _Vous allez au cinéma avec un ami français. Vous recevez ce message._");
P("_Salut ! Rendez-vous à 14 h 15 devant le cinéma Rex. Devant le collège, prends le bus 7 et descends à l'arrêt Mairie. Traverse la rue, prends la première rue à gauche et continue tout droit jusqu'au parc. Le cinéma est à côté du parc, en face d'une pharmacie. Le billet coûte 6 euros pour les élèves : prends ta carte du collège ! Après le film, on mange une glace place du Marché. Enzo_");
EX("", null, [
  "[TP] Quel moyen de transport est-ce que vous prenez ? / [JR] Quel bus est-ce que vous prenez ? (1 point)",
  "[TP] Vous descendez à quelle station ? / [JR] Vous descendez à quel arrêt ? (1 point)",
  "[HÌNH: TP: A. thư viện; B. ngân hàng; C. bảo tàng. JR: A. hiệu thuốc; B. công viên; C. toà thị chính] [TP] L'agence est en face de quel lieu ? / [JR] Le cinéma est en face de quel lieu ? (2 points)",
  "[TP] Après la place, vous prenez quelle rue ? / [JR] À l'arrêt, vous traversez. Après, vous prenez quelle rue ? (1 point)",
  "[TP] Le trajet dure combien de temps ? / [JR] Quel objet est-ce que vous prenez avec vous ? (1 point)",
]);
H2("Bài 3 (6 điểm)");
P("**[TP]** _Vous lisez cette affiche dans votre quartier._");
P("_MARCHÉ DES HALLES. Ouvert du mardi au dimanche, de 7 h à 13 h 30. Cette semaine : tomates, 2,50 € le kilo • pommes, 1,90 € le kilo • œufs, 3 € la douzaine • poulet, 9 € la pièce. Samedi : une baguette gratuite pour 20 € d'achats. Dimanche à 10 h : cours de cuisine avec le chef Bruno (10 places, inscription à l'accueil). Parking gratuit derrière l'église. Vous pouvez payer par carte ou en espèces._");
P("**[JR]** _Vous lisez cette affiche dans votre collège._");
P("_CANTINE DU COLLÈGE JEAN MOULIN. Ouverte de 11 h 45 à 13 h 15. Menu de la semaine. Lundi : poulet, frites, yaourt • Mardi : poisson, riz, pomme • Jeudi : omelette au fromage, salade, tarte • Vendredi : pâtes aux légumes, glace. Pas de cantine le mercredi. Prix d'un repas : 3,80 €. Vous êtes allergique ? Parlez à Mme Roche, bureau 5. Attention : téléphones interdits à table !_");
EX("", null, [
  "[TP] Le marché est fermé quel jour ? / [JR] La cantine est fermée quel jour, du lundi au vendredi ? (1 point)",
  "[TP] Le marché ferme à quelle heure ? / [JR] La cantine ferme à quelle heure ? (1 point)",
  "[HÌNH: TP: A. trứng; B. cà chua; C. gà. JR: A. cá; B. gà; C. phô mai] [TP] Quel produit coûte 3 € ? / [JR] Qu'est-ce qu'on mange le mardi ? (2 points)",
  "[TP] Où est le parking ? / [JR] Combien coûte un repas ? (1 point)",
  "[TP] Qu'est-ce qu'il y a dimanche à 10 h ? / [JR] Qu'est-ce qui est interdit à table ? (1 point)",
]);
H2("Bài 4 (7 điểm)");
P("**[TP]** _Vous cherchez un logement. Vous lisez cette annonce._");
P("_À LOUER, à partir du 1er septembre : appartement de 55 m², rue Pasteur, à Nantes. Quatrième étage avec ascenseur. Salon clair avec un canapé et une table, cuisine avec un four et un réfrigérateur, deux chambres, salle de bains. Petit balcon. Pas de parking. Loyer : 720 € par mois. Quartier calme, à cinq minutes à pied du tramway. Visites : le mercredi à partir de 18 h et le samedi matin. Téléphone : Mme Girard, 02 40 55 18 36._");
P("**[JR]** _Vous lisez cet article dans le journal du collège._");
P("_LA CHAMBRE DE ZOÉ. Zoé, 12 ans, habite à la campagne, dans une petite maison avec un grand jardin. Sa chambre est au premier étage, à côté de la salle de bains. Les murs sont jaunes et les rideaux sont blancs. Il y a un bureau sous la fenêtre et une grande armoire à droite de la porte. Zoé partage cette chambre avec sa sœur Louise, 8 ans. « Louise est gentille, mais ses livres sont toujours sous mon lit ! » Le mercredi, Zoé range la chambre. Et vous, comment est votre chambre ? Donnez une photo au CDI avant le 15 mai !_");
EX("", null, [
  "[TP] Il y a combien de chambres ? / [JR] Où est-ce que Zoé habite ? (1 point)",
  "[TP] L'appartement est à quel étage ? / [JR] La chambre est à quel étage ? (1 point)",
  "[TP] Quel est le loyer ? / [JR] De quelle couleur sont les murs ? (1 point)",
  "[TP] Qu'est-ce qu'il y a dans la cuisine ? / [JR] Où est le bureau ? (1 point)",
  "[TP] Le mercredi, on peut visiter à partir de quelle heure ? / [JR] Avec qui est-ce que Zoé partage sa chambre ? (1 point)",
  "[TP] On peut visiter quel autre jour ? / [JR] Zoé range la chambre quel jour ? (1 point)",
  "[TP] Qu'est-ce qu'il n'y a pas ? / [JR] Qu'est-ce que le journal demande ? (1 point)",
]);

// ================= 3. VIẾT =================
BR();
H1("3. Production écrite (25 điểm)");
H2("Bài 1 (10 điểm)");
P("**[TP]** _Vous cherchez un logement en France. Complétez la fiche de l'agence._");
P("**[JR]** _Vous voulez vous inscrire à la cantine de votre collège. Complétez la fiche._");
T(["[TP] Fiche de l'agence", "[JR] Fiche de la cantine"], [
  ["Nom : ___", "Nom : ___"], ["Prénom : ___", "Prénom : ___"], ["Nationalité : ___", "Âge : ___"], ["Profession : ___", "Classe : ___"],
  ["Adresse : ___", "Adresse : ___"], ["Téléphone : ___", "Téléphone des parents : ___"], ["Type de logement : ___", "Jours de cantine : ___"],
  ["Nombre de pièces : ___", "Plat préféré : ___"], ["Loyer maximum par mois : ___", "Boisson préférée : ___"], ["Date d'arrivée : ___", "Un aliment que vous ne mangez pas : ___"],
], W2);
H2("Bài 2 (15 điểm)");
P("**[TP]** _Vous habitez dans un nouveau quartier. Vous écrivez un message à votre ami français, Julien : vous décrivez votre quartier et votre logement, et vous invitez Julien à déjeuner dimanche. (40 mots minimum)_");
P("**[JR]** _Votre amie française, Chloé, vient chez vous samedi. Vous écrivez un message à Chloé : vous expliquez le chemin, vous décrivez votre chambre et vous dites ce que vous mangez ensemble. (40 mots minimum)_");
P("Nombre de mots : ___");

// ================= 4. NÓI =================
BR();
H1("4. Production orale (25 điểm)");
P("_L'épreuve se déroule en trois parties. Elle dure de 5 à 7 minutes. Vous avez 10 minutes pour préparer les parties 2 et 3._");
H2("4.1 Phần 1: Entretien dirigé");
H3("Câu hỏi của giám khảo [TP]");
EX("", null, ["Bonjour ! Comment vous appelez-vous ?", "Vous habitez où ?", "Vous habitez dans une maison ou dans un appartement ?", "Comment est votre quartier ?", "Comment est-ce que vous allez au travail ou à l'université ?", "Qu'est-ce que vous mangez le matin ?", "Où est-ce que vous faites vos courses ?", "Quelle est votre pièce préférée ? Pourquoi ?"]);
H3("Câu hỏi của giám khảo [JR]");
EX("", null, ["Salut ! Comment tu t'appelles ?", "Tu habites où ?", "Tu habites dans une maison ou dans un appartement ?", "Comment est ta chambre ?", "Comment est-ce que tu vas au collège ?", "Qu'est-ce que tu manges le midi ?", "Quel est ton plat préféré ?", "Qu'est-ce qu'il y a près de chez toi ?"]);
H2("4.2 Phần 2: Échange d'informations");
P("_Vous tirez 6 cartes au hasard. Pour chaque carte, vous posez une question à l'examinateur._");
T(["Thẻ", "Câu hỏi mẫu (chỉ dùng khi chữa bài)"], [
  ["Appartement ?", "Vous habitez dans un appartement ?"], ["Chambres ?", "Il y a combien de chambres chez vous ?"], ["Jardin ?", "Est-ce que vous avez un jardin ?"], ["Couleur ?", "Quelle est votre couleur préférée ?"],
  ["Quartier ?", "Comment est votre quartier ?"], ["Métro ?", "Est-ce que vous prenez le métro ?"], ["Marché ?", "Quel jour est-ce que vous allez au marché ?"], ["Boulangerie ?", "Où est la boulangerie, s'il vous plaît ?"],
  ["Café ?", "Vous buvez du café le matin ?"], ["Dessert ?", "Quel dessert est-ce que vous préférez ?"], ["Fruits ?", "Combien de fruits est-ce que vous mangez par jour ?"], ["Restaurant ?", "Avec qui est-ce que vous allez au restaurant ?"],
], W2);
H2("4.3 Phần 3: Dialogue simulé");
P("**[TP]** _Vous êtes à la gare. Vous achetez un billet pour Lyon pour samedi. Vous posez des questions sur l'heure et le prix, et vous payez._");
P("**[JR]** _Vous êtes à la boulangerie. Vous achetez un goûter pour quatre personnes. Vous posez des questions sur les prix, et vous payez._");
T(["[TP] Horaires et prix", "[JR] Prix"], [
  ["train de 9 h 10 ou de 14 h 40", "le croissant : 1,10 €"], ["aller simple : 32 €", "le pain au chocolat : 1,30 €"], ["aller-retour : 58 €", "la tarte aux pommes : 12 €"], ["café au bar du train : 2,50 €", "le jus d'orange : 2 €"],
], W2);

// ================= 5. ĐÁP ÁN =================
BR();
H1("5. Đáp án và barème");
H2("5.1 Nghe");
T(["Câu", "[TP]", "[JR]", "Điểm"], [
  ["Bài 1", "les fraises • 2,80 € • A • 20 h 15", "le poisson • 1,50 € • B • 13 h 30", "4"],
  ["Bài 2", "B • Beaumarchais • B (église) • 2e", "B • bus 24 • B (parc) • 4e", "5"],
  ["Bài 3", "A • trois • 680 € • jeudi • 05 61 28 14 76", "C • blanc • 17 h 40 • vendredi • 04 72 39 85 11", "6"],
  ["Bài 4", "A: 4 • B: 5 • C: 3 • D: 1 • E: 2 • F: không dùng", "Như [TP]", "10"],
], W4);
H2("5.2 Đọc");
T(["Câu", "[TP]", "[JR]", "Điểm"], [
  ["Bài 1", "inviter à dîner • 20 h • baguettes • son frère • par l'escalier", "inviter à son anniversaire • 15 h • pommes • Lucas • son chat n'aime pas les chiens", "6"],
  ["Bài 2", "le métro • Victor Hugo • bibliothèque • la deuxième à droite • 15 minutes", "le bus 7 • Mairie • pharmacie • la première à gauche • la carte du collège", "6"],
  ["Bài 3", "lundi • 13 h 30 • œufs • derrière l'église • un cours de cuisine", "mercredi • 13 h 15 • poisson • 3,80 € • les téléphones", "6"],
  ["Bài 4", "deux • 4e • 720 € • four et réfrigérateur • 18 h • samedi matin • parking", "à la campagne • 1er • jaunes • sous la fenêtre • sa sœur • mercredi • une photo de votre chambre", "7"],
], W4);
H2("5.3 Viết");
B("Bài 1: 1 điểm mỗi ô, thông tin tưởng tượng được chấp nhận nếu **hợp lý**.");
B("Bài 2: lưới 15 điểm ở Phần 0 (5 tiêu chí x 3 điểm).");
H3("Bài mẫu [TP]");
P("_Salut Julien ! J'habite dans un nouveau quartier, près de la gare. C'est super : il y a un marché, une boulangerie et une station de métro. Mon appartement est petit mais très clair, avec deux chambres et un balcon. Tu viens déjeuner chez moi dimanche, à midi ? Je prépare du poisson avec du riz. À dimanche ! Mai_");
H3("Bài mẫu [JR]");
P("_Salut Chloé ! Je suis content : tu viens samedi ! Prends le bus 12 et descends devant la poste. Va tout droit, puis tourne à gauche : ma maison est en face du parc. Ma chambre est au premier étage. Elle est bleue, avec un grand lit et beaucoup de livres. À midi, on mange des pâtes et une salade de fruits. À samedi ! Nam_");

// ================= 6. AUDIO =================
H1("6. Danh sách audio cần thu âm");
T(["Mã", "Nội dung", "Ghi chú"], [
  ["KT2-CO-01 TP / JR", "Thông báo siêu thị / căng tin", "Giọng thông báo, có tiếng chuông"], ["KT2-CO-02 TP / JR", "Tin nhắn chỉ đường của bạn", "Giọng tự nhiên"],
  ["KT2-CO-03 TP / JR", "Tin nhắn văn phòng nhà đất / cửa hàng nội thất", "Giọng lịch sự, đọc số rõ"], ["KT2-CO-04", "5 đoạn hội thoại ngắn", "Chung cho cả hai phiên bản, hai giọng nam nữ"],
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
