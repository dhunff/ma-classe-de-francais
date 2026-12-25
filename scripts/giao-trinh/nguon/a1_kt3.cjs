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
kids.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 200 }, children: [new TextRun({ text: "Bài kiểm tra giữa chặng 3 (Chủ đề 7 đến 9)", bold: true, size: 30, color: "2E6DB4" })] }));
kids.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 300 }, children: [new TextRun({ text: "Hai phiên bản: tout public [TP] và Junior [JR]", italics: true })] }));
H1("Hướng dẫn");
T(["Mục", "Nội dung"], [
  ["Mục đích", "Kiểm tra kiến thức Chủ đề 7 (Loisirs), Chủ đề 8 (Vêtements et santé), Chủ đề 9 (Projets) theo đúng format DELF A1, để biết cần ôn lại mục nào trước khi luyện đề"],
  ["Phạm vi ngôn ngữ", "Hiện tại, mệnh lệnh, futur proche và passé composé. Không dùng imparfait và futur simple"],
  ["Phiên bản", "Đề [TP] và đề [JR] cùng số bài, số câu, barème; chỉ khác bối cảnh"],
  ["Thời gian", "Nghe: khoảng 20 phút • Đọc: 30 phút • Viết: 30 phút • Nói: 5 đến 7 phút, chuẩn bị 10 phút"],
  ["Thang điểm", "4 phần x 25 điểm = 100. **Đạt chặng 3**: từ 50/100 và không phần nào dưới 5/25"],
  ["Phần Nói", "Đủ ba phần như đề thật: Entretien dirigé, Échange d'informations, Dialogue simulé. Dùng lưới chấm chính thức ở Phần 0"],
  ["Nguyên tắc chấm Nghe, Đọc", "Chính tả và ngữ pháp không bị trừ nếu câu trả lời hiểu được; chấp nhận mọi cách diễn đạt đúng ý"],
], W2);

// ================= 1. NGHE =================
BR();
H1("1. Compréhension de l'oral (25 điểm)");
P("_Vous allez entendre 4 documents. Pour chaque document, vous avez 30 secondes pour lire les questions. Vous entendez le document 2 fois. Après la deuxième écoute, vous avez 30 secondes pour compléter vos réponses._");
H2("Bài 1 (4 điểm)");
P("[AUDIO: KT3-CO-01 TP / KT3-CO-01 JR]");
P("**[TP]** _Vous écoutez la radio. Vous entendez la météo._");
P("**[JR]** _Vous êtes en colonie de vacances. Vous entendez cette annonce._");
EX("", null, [
  "[TP] C'est la météo de quel jour ? / [JR] Quelle activité est-ce qu'on fait ce matin ? (1 point)",
  "[TP] Quel objet est-ce qu'il faut prendre ? / [JR] Quelles chaussures est-ce qu'il faut mettre ? (1 point)",
  "[TP] L'après-midi : A. il pleut  B. il fait beau  C. il neige / [JR] L'après-midi, on va : A. au musée  B. au lac  C. au cinéma (1 point)",
  "[TP] Il va faire combien de degrés ? / [JR] Le déjeuner est à quelle heure ? (1 point)",
]);
NOTE("Bản chép lời [TP]:", "Bonjour à tous ! Voici la météo de demain, dimanche. À Lyon, il va pleuvoir le matin : prenez votre parapluie ! L'après-midi, il va faire beau, avec du soleil. Il va faire dix-sept degrés. À la montagne, il va neiger. Bonne journée !");
NOTE("Bản chép lời [JR]:", "Bonjour les jeunes ! Ce matin, on va faire de l'accrobranche. Mettez vos baskets, pas vos sandales ! Le déjeuner est à midi et quart. Cet après-midi, il va faire chaud : on va nager dans le lac. À tout de suite !");
H2("Bài 2 (5 điểm)");
P("[AUDIO: KT3-CO-02 TP / KT3-CO-02 JR]");
P("_Vous entendez ce message sur votre répondeur._");
EX("", null, [
  "[TP] Farid appelle pour : A. raconter son voyage  B. inviter à un concert  C. demander un médicament / [JR] Manon appelle pour : A. raconter ses vacances  B. inviter à une fête  C. demander un livre (1 point)",
  "C'est quel jour ? (1 point)",
  "[HÌNH: ba món đồ. TP: A. áo khoác dày; B. khăn quàng; C. kính. JR: A. quần bò; B. mũ lưỡi trai; C. váy liền] Qu'est-ce que vous devez mettre ? (2 points)",
  "[TP] Le concert commence à quelle heure ? / [JR] La fête commence à quelle heure ? (1 point)",
]);
NOTE("Bản chép lời [TP]:", "Salut, c'est Farid ! J'ai deux places pour un concert vendredi soir. Tu veux venir avec moi ? C'est un groupe de jazz. Ça commence à vingt heures quarante-cinq. On se retrouve devant la bibliothèque ? Il va faire froid : mets ton écharpe ! Salut !");
NOTE("Bản chép lời [JR]:", "Salut, c'est Manon ! Samedi, je fais une fête chez moi. Tu viens ? On va danser et manger des crêpes. Ça commence à quinze heures trente. Tout le monde porte du bleu : mets ta casquette bleue ! À samedi !");
H2("Bài 3 (6 điểm)");
P("[AUDIO: KT3-CO-03 TP / KT3-CO-03 JR]");
P("_Vous entendez ce message sur votre répondeur._");
EX("", null, [
  "[TP] Qui appelle ? A. Une agence de voyages  B. Un magasin de vêtements  C. Un cabinet médical / [JR] Qui appelle ? A. Un club de tennis  B. Une pharmacie  C. Un magasin de sport (1 point)",
  "[TP] Le séjour commence quel jour ? / [JR] Les baskets sont de quelle couleur ? (1 point)",
  "[TP] Combien coûte l'hôtel ? / [JR] Combien coûtent les baskets ? (2 points)",
  "[TP] Le train part à quelle heure ? / [JR] Vous pouvez venir quel jour ? (1 point)",
  "Écrivez le numéro de téléphone (5 groupes de 2 chiffres) : __ __ __ __ __ (1 point)",
]);
NOTE("Bản chép lời [TP]:", "Bonjour, ici l'agence Soleil Voyages. Votre séjour à la mer est réservé, du quatre au onze août. L'hôtel coûte quatre cent soixante euros pour la semaine. Votre train part à neuf heures cinq. N'oubliez pas vos billets ! Notre numéro : zéro cinq, trente-six, quarante-neuf, soixante-dix-huit, douze. Bonnes vacances !");
NOTE("Bản chép lời [JR]:", "Bonjour, ici le magasin Top Sport. Vos baskets rouges sont arrivées, en pointure trente-neuf. Elles coûtent quarante-cinq euros. Vous pouvez venir au magasin mercredi, jusqu'à dix-neuf heures. Notre numéro : zéro trois, cinquante-trois, zéro un, quatre-vingt-deux, soixante-quatre. À bientôt !");
H2("Bài 4 (10 điểm)");
P("[AUDIO: KT3-CO-04] (chung cho [TP] và [JR])");
P("_Vous allez entendre 5 petits dialogues correspondant à 5 situations différentes. Associez chaque situation à une image. Attention : il y a 6 images (A à F) mais seulement 5 situations._");
P("[HÌNH: 6 hình: A. ở phòng khám; B. tiệc sinh nhật; C. ở tiệm giày; D. ở bãi biển; E. xem trận bóng đá; F. ở sân bay]");
NOTE("Bản chép lời:", "Situation 1. « Vous avez mal ici ? » « Oui, docteur, surtout la nuit. » • Situation 2. « Allez, allez ! On va gagner ! » « Oui ! Notre équipe joue très bien ! » • Situation 3. « Vous faites quelle pointure ? » « Du quarante-deux, s'il vous plaît. » • Situation 4. « Tu as mis de la crème solaire ? » « Oui, maman. Je peux me baigner maintenant ? » • Situation 5. « Tiens, c'est pour toi ! » « Oh, un cadeau ! Merci ! J'ai quinze ans aujourd'hui ! »");

// ================= 2. ĐỌC =================
BR();
H1("2. Compréhension des écrits (25 điểm)");
P("_Répondez aux questions en cochant (☑) la bonne réponse ou en écrivant l'information demandée._");
H2("Bài 1 (6 điểm)");
P("**[TP]** _Vous recevez ce courriel d'une amie française._");
P("_Salut ! Samedi prochain, je vais faire une randonnée à la montagne avec mon frère Sami. Tu veux venir avec nous ? Il va faire beau, mais il fait froid le matin : prends un pull. Nous allons partir de chez moi à 7 h 30, en voiture. Sami va préparer des sandwichs et moi, j'apporte de l'eau. Toi, tu peux apporter ton appareil photo ? Et mets de bonnes chaussures ! Le mois dernier, je suis tombée et j'ai eu mal au pied pendant une semaine. Réponds-moi avant jeudi. Bises, Inès_");
P("**[JR]** _Vous recevez ce courriel d'un ami français._");
P("_Salut ! Mercredi prochain, mon équipe de basket va jouer un match et je t'invite ! C'est à 14 h 30, au gymnase du collège. La semaine dernière, nous avons gagné, c'est génial ! Après le match, on va manger une pizza chez moi. Yanis va apporter les boissons. Toi, tu peux apporter ta guitare ? On va chanter tous ensemble ! Mets un pull : il fait froid dans le gymnase. Ma sœur Lila ne va pas venir : elle a de la fièvre et elle doit rester au lit. À mercredi ! Rayan_");
EX("", null, [
  "[TP] Pourquoi est-ce qu'Inès écrit ce courriel ? / [JR] Pourquoi est-ce que Rayan écrit ce courriel ? (1 point)",
  "[TP] Le départ est à quelle heure ? / [JR] Le match est à quelle heure ? (1 point)",
  "[HÌNH: TP: A. máy ảnh; B. bánh mì kẹp; C. chai nước. JR: A. đàn ghi-ta; B. pizza; C. bóng rổ] Qu'est-ce que vous apportez ? (2 points)",
  "[TP] Qui va préparer les sandwichs ? / [JR] Qui va apporter les boissons ? (1 point)",
  "[TP] Pourquoi est-ce qu'Inès a eu mal au pied ? / [JR] Pourquoi est-ce que Lila ne va pas venir ? (1 point)",
]);
H2("Bài 2 (6 điểm)");
P("**[TP]** _Vous recevez ce message de votre voisine._");
P("_Bonjour, je suis malade depuis lundi : j'ai de la fièvre et je tousse beaucoup. Le médecin est venu ce matin et je dois rester au lit. Est-ce que vous pouvez aller à la pharmacie pour moi, s'il vous plaît ? Elle est à côté de la poste et elle ferme à 19 h 15. J'ai besoin d'un sirop et d'une boîte de comprimés. L'ordonnance est dans ma boîte aux lettres. Demain, ma fille va venir de Lille pour m'aider. Merci beaucoup ! Madame Lopez_");
P("**[JR]** _Vous recevez ce message d'un ami français._");
P("_Salut ! Je suis absent aujourd'hui. Hier, je suis tombé à vélo et j'ai mal au pied. Ma main saigne un peu aussi, mais ce n'est pas grave : j'ai un pansement. Je dois rester à la maison jusqu'à jeudi. Tu peux prendre mon livre de maths ? Il est dans la salle de M. Perrin. La salle est ouverte jusqu'à 16 h 45. Après, viens chez moi ! On va jouer aux cartes, et ma grand-mère a fait un gâteau au citron. Il va pleuvoir ce soir : prends ton parapluie. Merci ! Basile_");
EX("", null, [
  "[TP] Madame Lopez est malade depuis quel jour ? / [JR] Basile est tombé quel jour ? (1 point)",
  "[TP] La pharmacie ferme à quelle heure ? / [JR] La salle de M. Perrin est ouverte jusqu'à quelle heure ? (1 point)",
  "[HÌNH: TP: A. hiệu thuốc; B. bưu điện; C. bệnh viện. JR: A. bàn chân; B. răng; C. mắt] [TP] Où est-ce que vous allez pour Madame Lopez ? / [JR] Basile a mal où ? (2 points)",
  "[TP] Où est l'ordonnance ? / [JR] Quel livre est-ce que Basile demande ? (1 point)",
  "[TP] Qui va venir demain ? / [JR] Qui a fait le gâteau ? (1 point)",
]);
H2("Bài 3 (6 điểm)");
P("**[TP]** _Vous lisez cette affiche dans votre ville._");
P("_LA FÊTE DU SPORT ! Dimanche 14 juin, au parc des Érables, de 10 h à 18 h 30. Le matin : promenade à vélo pour toute la famille et cours de yoga pour débutants. L'après-midi, à 14 h : tournoi de tennis. L'entrée du parc est gratuite, mais le tournoi coûte 4 € par personne. Mettez des baskets et apportez une bouteille d'eau. Il pleut ? La fête va avoir lieu au gymnase. Inscription au tournoi avant le 10 juin, à la mairie._");
P("**[JR]** _Vous lisez cette affiche dans votre collège._");
P("_COLLÈGE LES TILLEULS : UNE JOURNÉE À LA NEIGE ! Vendredi 5 février, les élèves de 5e vont aller à la montagne. Départ à 7 h 15 devant le collège, retour à 18 h 45. Le matin, vous allez prendre un cours de ski. L'après-midi, vous allez faire une promenade dans la neige. Mettez un manteau, des gants et une écharpe. Pas de jean, s'il vous plaît ! Prix : 12 € par élève. Donnez l'autorisation de vos parents à Mme Novak, au CDI, avant le 22 janvier._");
EX("", null, [
  "[TP] La fête est quel jour ? / [JR] La sortie est quel jour ? (1 point)",
  "[TP] La fête finit à quelle heure ? / [JR] Le retour est à quelle heure ? (1 point)",
  "[HÌNH: TP: A. quần vợt; B. yoga; C. xe đạp. JR: A. quần bò; B. áo khoác dày; C. khăn quàng] [TP] Quelle activité est-ce qu'il y a l'après-midi ? / [JR] Quel vêtement est-ce qu'il ne faut pas mettre ? (2 points)",
  "[TP] Quand il pleut, la fête est où ? / [JR] Qu'est-ce que les élèves vont faire le matin ? (1 point)",
  "[TP] Combien coûte le tournoi ? / [JR] Combien coûte la sortie ? (1 point)",
]);
H2("Bài 4 (7 điểm)");
P("**[TP]** _Vous lisez cet article dans le journal de votre ville._");
P("_ELLE VA OUVRIR SA BOUTIQUE ! Nadège Colin, 34 ans, a travaillé pendant dix ans dans une banque. L'année dernière, elle a changé de travail : elle a appris à faire des vêtements avec sa tante. Samedi 3 octobre, elle va ouvrir sa boutique, « Fil et Laine », rue des Marchands. « J'adore les pulls en laine et les robes à fleurs », dit Nadège. Le premier jour, il va y avoir une réduction de 20 % sur les jupes. Attention, la boutique est fermée le lundi. Et les vacances ? « Cet été, je n'ai pas voyagé. Mais en janvier, je vais partir au Portugal ! »_");
P("**[JR]** _Vous lisez cet article dans un journal pour les jeunes._");
P("_ILS ONT NAGÉ POUR L'HÔPITAL ! Samedi dernier, vingt-six élèves du collège Pasteur ont nagé pendant six heures à la piscine de Brest. Pourquoi ? Pour acheter des jeux aux enfants malades. Ils ont gagné 900 € ! « J'ai nagé deux kilomètres. Après, j'ai eu mal aux bras, mais je suis très contente », raconte Maëlys, 13 ans. Son ami Noé n'a pas nagé : il a pris des photos. Mardi prochain, les élèves vont apporter les jeux à l'hôpital. Et en juin, ils vont organiser un concert dans la cour. Tu joues du piano ou tu chantes ? Écris à Mme Le Gall, professeure de musique, avant le 30 avril !_");
EX("", null, [
  "[TP] Quel âge a Nadège ? / [JR] Où est-ce que les élèves ont nagé ? (1 point)",
  "[TP] Où est-ce que Nadège a travaillé pendant dix ans ? / [JR] Ils ont nagé pendant combien de temps ? (1 point)",
  "[TP] Avec qui est-ce qu'elle a appris à faire des vêtements ? / [JR] Quel âge a Maëlys ? (1 point)",
  "[TP] La boutique va ouvrir quel jour ? / [JR] Maëlys a eu mal où ? (1 point)",
  "[TP] Qu'est-ce que Nadège adore ? / [JR] Qu'est-ce que Noé a fait ? (1 point)",
  "[TP] La boutique est fermée quel jour ? / [JR] Les élèves vont aller à l'hôpital quel jour ? (1 point)",
  "[TP] Qu'est-ce que Nadège va faire en janvier ? / [JR] Qu'est-ce que les élèves vont organiser en juin ? (1 point)",
]);

// ================= 3. VIẾT =================
BR();
H1("3. Production écrite (25 điểm)");
H2("Bài 1 (10 điểm)");
P("**[TP]** _Vous allez partir en voyage avec une agence française. Complétez la fiche de l'agence._");
P("**[JR]** _Vous voulez partir en colonie de vacances en France. Complétez la fiche._");
T(["[TP] Fiche de l'agence", "[JR] Fiche de la colonie"], [
  ["Nom : ___", "Nom : ___"], ["Prénom : ___", "Prénom : ___"], ["Nationalité : ___", "Âge : ___"], ["Date de naissance : ___", "Adresse : ___"],
  ["Téléphone : ___", "Téléphone des parents : ___"], ["Ville ou pays de votre voyage : ___", "Langues parlées : ___"], ["Date de départ : ___", "Date d'arrivée : ___"],
  ["Date de retour : ___", "Sport préféré : ___"], ["Activité préférée en vacances : ___", "Taille de tee-shirt : ___"], ["Allergie ou problème de santé : ___", "Allergie ou problème de santé : ___"],
], W2);
H2("Bài 2 (15 điểm)");
P("**[TP]** _Votre ami français, Hugo, vous invite à faire du vélo samedi. Vous êtes malade. Vous écrivez un message à Hugo : vous expliquez votre problème, vous dites ce que vous avez fait hier et vous proposez une activité pour la semaine prochaine. (40 mots minimum)_");
P("**[JR]** _Samedi dernier, vous avez fait une sortie avec votre classe. Vous écrivez un message à votre ami français, Tom : vous racontez la sortie (le temps, les vêtements, les activités) et vous parlez de vos projets pour les vacances. (40 mots minimum)_");
P("Nombre de mots : ___");

// ================= 4. NÓI =================
BR();
H1("4. Production orale (25 điểm)");
P("_L'épreuve se déroule en trois parties. Elle dure de 5 à 7 minutes. Vous avez 10 minutes pour préparer les parties 2 et 3._");
H2("4.1 Phần 1: Entretien dirigé");
H3("Câu hỏi của giám khảo [TP]");
EX("", null, ["Bonjour ! Comment vous appelez-vous ?", "Qu'est-ce que vous faites pendant votre temps libre ?", "Quel sport est-ce que vous aimez ?", "Quelle est votre saison préférée ? Pourquoi ?", "Quels vêtements est-ce que vous portez pour aller au travail ou à l'université ?", "Qu'est-ce que vous faites quand vous êtes malade ?", "Qu'est-ce que vous avez fait le week-end dernier ?", "Qu'est-ce que vous allez faire pendant les prochaines vacances ?"]);
H3("Câu hỏi của giám khảo [JR]");
EX("", null, ["Salut ! Comment tu t'appelles ?", "Qu'est-ce que tu fais pendant ton temps libre ?", "Quel sport est-ce que tu aimes ?", "Quelle est ta saison préférée ? Pourquoi ?", "Quels vêtements est-ce que tu portes pour aller au collège ?", "Qu'est-ce que tu fais quand tu es malade ?", "Qu'est-ce que tu as fait le week-end dernier ?", "Qu'est-ce que tu vas faire pendant les prochaines vacances ?"]);
H2("4.2 Phần 2: Échange d'informations");
P("_Vous tirez 6 cartes au hasard. Pour chaque carte, vous posez une question à l'examinateur._");
T(["Thẻ", "Câu hỏi mẫu (chỉ dùng khi chữa bài)"], [
  ["Sport ?", "Quel sport est-ce que vous faites ?"], ["Musique ?", "Vous jouez d'un instrument de musique ?"], ["Cinéma ?", "Avec qui est-ce que vous allez au cinéma ?"], ["Saison ?", "Quelle saison est-ce que vous préférez ?"],
  ["Pluie ?", "Qu'est-ce que vous faites quand il pleut ?"], ["Vêtements ?", "Où est-ce que vous achetez vos vêtements ?"], ["Chaussures ?", "Quelle est votre pointure ?"], ["Médecin ?", "Quand est-ce que vous allez chez le médecin ?"],
  ["Vacances ?", "Où est-ce que vous allez partir en vacances ?"], ["Voyage ?", "Vous avez déjà visité le Vietnam ?"], ["Anniversaire ?", "C'est quand, votre anniversaire ?"], ["Demain ?", "Qu'est-ce que vous allez faire demain ?"],
], W2);
H2("4.3 Phần 3: Dialogue simulé");
P("**[TP]** _Vous êtes en vacances à Nice. Vous êtes à l'office de tourisme. Vous réservez une activité pour demain. Vous posez des questions sur l'heure et le prix, et vous payez._");
P("**[JR]** _Vous êtes à la patinoire avec deux amis. Vous achetez trois entrées et vous demandez des patins à glace. Vous posez des questions sur les prix, et vous payez._");
T(["[TP] Activités et prix", "[JR] Prix"], [
  ["promenade en bateau, à 10 h : 24 € par personne", "l'entrée : 5 €"], ["randonnée avec un guide, à 8 h 30 : 16 € par personne", "les patins à glace : 3 €"], ["visite de la vieille ville, à 15 h : 9 € par personne", "les gants : 4 €"], ["enfants de moins de 10 ans : gratuit", "le chocolat chaud : 2 €"],
], W2);

// ================= 5. ĐÁP ÁN =================
BR();
H1("5. Đáp án và barème");
H2("5.1 Nghe");
T(["Câu", "[TP]", "[JR]", "Điểm"], [
  ["Bài 1", "dimanche • un parapluie • B • 17 degrés", "l'accrobranche • des baskets • B • 12 h 15", "4"],
  ["Bài 2", "B • vendredi • B (écharpe) • 20 h 45", "B • samedi • B (casquette) • 15 h 30", "5"],
  ["Bài 3", "A • le 4 août • 460 € • 9 h 05 • 05 36 49 78 12", "C • rouges • 45 € • mercredi • 03 53 01 82 64", "6"],
  ["Bài 4", "A: 1 • B: 5 • C: 3 • D: 4 • E: 2 • F: không dùng", "Như [TP]", "10"],
], W4);
H2("5.2 Đọc");
T(["Câu", "[TP]", "[JR]", "Điểm"], [
  ["Bài 1", "inviter à une randonnée • 7 h 30 • appareil photo • Sami, son frère • elle est tombée", "inviter à un match • 14 h 30 • guitare • Yanis • elle est malade", "6"],
  ["Bài 2", "lundi • 19 h 15 • pharmacie • dans la boîte aux lettres • sa fille", "hier • 16 h 45 • pied • le livre de maths • sa grand-mère", "6"],
  ["Bài 3", "dimanche 14 juin • 18 h 30 • tennis • au gymnase • 4 €", "vendredi 5 février • 18 h 45 • jean • un cours de ski • 12 €", "6"],
  ["Bài 4", "34 ans • dans une banque • sa tante • samedi 3 octobre • pulls en laine et robes à fleurs • lundi • partir au Portugal", "à la piscine • six heures • 13 ans • aux bras • des photos • mardi • un concert", "7"],
], W4);
H2("5.3 Viết");
B("Bài 1: 1 điểm mỗi ô, thông tin tưởng tượng được chấp nhận nếu **hợp lý**. Không bị dị ứng thì ghi « aucune » hoặc « non ».");
B("Bài 2: lưới 15 điểm ở Phần 0 (5 tiêu chí x 3 điểm).");
H3("Bài mẫu [TP]");
P("_Salut Hugo ! Merci pour ton invitation, mais je ne peux pas venir samedi : je suis malade. J'ai mal à la gorge et j'ai de la fièvre. Hier, je suis allée chez le médecin et j'ai acheté des médicaments. Je dois me reposer. La semaine prochaine, on va au cinéma ? À bientôt ! Linh_");
H3("Bài mẫu [JR]");
P("_Salut Tom ! Samedi, je suis allé à la montagne avec ma classe. Il a fait froid : j'ai mis un manteau et des gants. Nous avons fait une randonnée et nous avons pris des photos. En juillet, je vais aller à la mer avec mes parents et je vais apprendre à nager. Et toi ? À bientôt ! Khoa_");

// ================= 6. AUDIO =================
H1("6. Danh sách audio cần thu âm");
T(["Mã", "Nội dung", "Ghi chú"], [
  ["KT3-CO-01 TP / JR", "Bản tin thời tiết / thông báo ở trại hè", "Giọng phát thanh / giọng người phụ trách trại, vui"], ["KT3-CO-02 TP / JR", "Tin nhắn mời của bạn", "Giọng tự nhiên"],
  ["KT3-CO-03 TP / JR", "Tin nhắn công ty du lịch / cửa hàng thể thao", "Giọng lịch sự, đọc số rõ"], ["KT3-CO-04", "5 đoạn hội thoại ngắn", "Chung cho cả hai phiên bản, hai giọng nam nữ"],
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
