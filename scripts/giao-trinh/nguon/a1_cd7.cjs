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
kids.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 200 }, children: [new TextRun({ text: "Chủ đề 7. Loisirs, goûts et météo (Giải trí, sở thích, thời tiết)", bold: true, size: 30, color: "2E6DB4" })] }));
kids.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 300 }, children: [new TextRun({ text: "Dùng cho DELF A1 tout public [TP] và DELF A1 Junior [JR]", italics: true })] }));
H1("0. Tổng quan chủ đề");
T(["Mục", "Nội dung"], [
  ["Mục tiêu giao tiếp", "Nói mình chơi môn gì, thích gì, ghét gì • rủ, nhận lời, từ chối lịch sự • hỏi người khác về sở thích • nói thời tiết và chọn hoạt động theo thời tiết • đăng ký câu lạc bộ [TP] • kể về câu lạc bộ, trại hè [JR] • viết tin nhắn, bưu thiếp"],
  ["Mục tiêu ngôn ngữ", "jouer à, jouer de, faire de • aimer + danh từ, aimer + động từ nguyên mẫu • savoir, devoir, pouvoir, vouloir + nguyên mẫu • il fait, il y a, il pleut và quand • đặt câu hỏi từ một từ gợi ý • âm [ø] / [œ] • âm [j]"],
  ["Kỹ năng DELF trọng tâm", "Production écrite bài 2 (tin nhắn, bưu thiếp từ 40 từ) • Production orale phần 2 (échange d'informations)"],
  ["Thời lượng gợi ý", "7 buổi x 90 phút"],
], W2);

// ================= 2. TỪ VỰNG =================
BR();
H1("2. Từ vựng");
H2("2.1 Thể thao và trò chơi");
T(["Từ", "Nghĩa", "Ví dụ"], [
  ["le sport", "thể thao", "Je fais du sport deux fois par semaine."],
  ["le football (le foot)", "bóng đá", "Ils jouent au foot dans le parc."],
  ["le basket", "bóng rổ", "Ma sœur joue au basket."],
  ["le volley", "bóng chuyền", "On joue au volley sur la plage."],
  ["le tennis", "quần vợt", "Je prends un cours de tennis."],
  ["le badminton", "cầu lông", "Le badminton est très populaire au Vietnam."],
  ["le tennis de table (le ping-pong)", "bóng bàn", "Il y a une table de ping-pong au collège."],
  ["la natation", "bơi lội", "Je fais de la natation à la piscine."],
  ["le vélo", "xe đạp, đạp xe", "Le dimanche, je fais du vélo."],
  ["la course à pied", "chạy bộ", "Mon père fait de la course à pied le matin."],
  ["la randonnée", "đi bộ đường dài", "Nous faisons une randonnée en montagne."],
  ["la danse", "múa, nhảy", "Elle prend des cours de danse."],
  ["la gymnastique (la gym)", "thể dục", "Ma grand-mère fait de la gym douce."],
  ["le yoga", "yoga", "Le yoga, c'est bon pour le dos."],
  ["le judo", "võ judo", "Mon fils fait du judo le mercredi."],
  ["le ski", "trượt tuyết", "En hiver, on fait du ski dans les Alpes."],
  ["les échecs (m)", "cờ vua", "Papi joue aux échecs avec moi."],
  ["les cartes (f)", "bài (lá)", "Le soir, on joue aux cartes."],
  ["l'équipe (f)", "đội", "Il y a onze joueurs dans l'équipe."],
  ["le match", "trận đấu", "Le match commence à 20 h."],
], W3);
NOTE("Chú ý:", "**les échecs** (cờ vua) luôn ở số nhiều. **le match** là trận đấu, còn **le jeu** là trò chơi: _un jeu de cartes, un jeu vidéo_.");
H2("2.2 Âm nhạc và nghệ thuật");
T(["Từ", "Nghĩa", "Ví dụ"], [
  ["la musique", "âm nhạc", "J'écoute de la musique dans le bus."],
  ["la chanson", "bài hát", "Je connais cette chanson."],
  ["chanter", "hát", "Elle chante très bien."],
  ["le chanteur, la chanteuse", "ca sĩ", "C'est ma chanteuse préférée."],
  ["la guitare", "đàn ghi-ta", "Je joue de la guitare."],
  ["le piano", "đàn piano", "Le piano est dans le salon."],
  ["le violon", "đàn vi-ô-lông", "Mon voisin joue du violon tous les soirs !"],
  ["la flûte", "sáo", "Au collège, on joue de la flûte."],
  ["la batterie", "bộ trống", "La batterie, c'est très bruyant."],
  ["la chorale", "dàn hợp xướng", "Je chante dans une chorale."],
  ["le dessin", "môn vẽ, bức vẽ", "J'aime beaucoup le dessin."],
  ["dessiner", "vẽ (bút chì)", "Il dessine des animaux."],
  ["la peinture", "hội hoạ, tranh", "Le samedi, je fais de la peinture."],
  ["la photo", "chụp ảnh, tấm ảnh", "Je prends des photos avec mon téléphone."],
  ["le théâtre", "kịch, nhà hát", "Nous faisons du théâtre au lycée."],
  ["l'exposition (f)", "triển lãm", "Il y a une exposition au musée."],
], W3);
H2("2.3 Giải trí ở nhà và đi chơi");
T(["Từ", "Nghĩa", "Ví dụ"], [
  ["les loisirs (m)", "hoạt động giải trí", "Quels sont vos loisirs ?"],
  ["le temps libre", "thời gian rảnh", "Je lis pendant mon temps libre."],
  ["lire un livre", "đọc sách", "J'adore lire un livre le soir."],
  ["la bande dessinée (la BD)", "truyện tranh", "Astérix est une BD célèbre."],
  ["regarder une série", "xem phim bộ", "On regarde une série après le dîner."],
  ["jouer aux jeux vidéo", "chơi điện tử", "Mon frère joue aux jeux vidéo."],
  ["cuisiner", "nấu ăn", "Le dimanche, mon père cuisine."],
  ["jardiner", "làm vườn", "Ma tante jardine le week-end."],
  ["surfer sur Internet", "lướt mạng", "Je surfe sur Internet une heure par jour."],
  ["se reposer", "nghỉ ngơi", "Le dimanche, je me repose."],
  ["sortir avec des amis", "đi chơi với bạn", "Ce soir, je sors avec des amis."],
  ["aller au cinéma", "đi xem phim", "Tu veux aller au cinéma ?"],
  ["aller à un concert", "đi xem ca nhạc", "On va à un concert vendredi."],
  ["visiter un musée", "thăm bảo tàng", "Nous visitons un musée à Paris."],
  ["se promener", "đi dạo", "Je me promène au bord du lac."],
  ["faire un pique-nique", "đi dã ngoại ăn ngoài trời", "On fait un pique-nique au parc."],
  ["faire du shopping", "đi mua sắm", "Elle fait du shopping avec sa sœur."],
  ["voyager", "đi du lịch", "J'aime voyager en train."],
  ["la fête", "bữa tiệc, lễ hội", "Il y a une fête chez Léo samedi."],
], W3);
H2("2.4 Nói mình thích hay không thích");
T(["Cách nói", "Mức độ", "Ví dụ"], [
  ["j'adore", "rất thích, mê", "J'adore la danse !"],
  ["j'aime beaucoup", "thích nhiều", "J'aime beaucoup ce film."],
  ["j'aime bien", "khá thích", "J'aime bien le tennis."],
  ["ça va", "cũng được", "La télé ? Ça va, mais je préfère les livres."],
  ["je n'aime pas beaucoup", "không thích lắm", "Je n'aime pas beaucoup le shopping."],
  ["je n'aime pas", "không thích", "Je n'aime pas les jeux vidéo."],
  ["je n'aime pas du tout", "hoàn toàn không thích", "Je n'aime pas du tout le froid."],
  ["je déteste", "ghét", "Je déteste la pluie !"],
], W3);
P("Từ để khen, chê một hoạt động:");
T(["Từ", "Nghĩa", "Ví dụ"], [
  ["génial, géniale", "tuyệt vời", "Cette série est géniale !"],
  ["super", "tuyệt (không đổi)", "Le concert est super !"],
  ["intéressant, intéressante", "thú vị, hay", "L'exposition est intéressante."],
  ["amusant, amusante", "vui, buồn cười", "Ce jeu est très amusant."],
  ["drôle", "hài hước", "Ce film est drôle."],
  ["facile / difficile", "dễ / khó", "Le ski, c'est difficile."],
  ["ennuyeux, ennuyeuse", "chán", "Ce match est ennuyeux."],
  ["fatigant, fatigante", "mệt", "La randonnée, c'est fatigant."],
  ["mon passe-temps préféré", "thú vui yêu thích nhất của tôi", "La lecture est mon passe-temps préféré."],
], W3);
NOTE("Mẹo nhỏ:", "Khen chê chung một hoạt động thì dùng **c'est** + tính từ giống đực: _La danse, **c'est** génial !_ Tả đúng một thứ cụ thể thì hợp giống: _Cette série est **géniale**._");
H2("2.5 Thời tiết");
T(["Câu", "Nghĩa", "Ví dụ"], [
  ["il fait beau", "trời đẹp", "Il fait beau, on va au parc !"],
  ["il fait mauvais", "trời xấu", "Il fait mauvais aujourd'hui."],
  ["il fait chaud", "trời nóng", "En été, il fait chaud à Hanoï."],
  ["il fait froid", "trời lạnh", "Il fait froid, prends ton manteau."],
  ["il fait frais", "trời mát, se lạnh", "Le soir, il fait frais."],
  ["il fait 25 degrés", "trời 25 độ", "Ce matin, il fait 25 degrés."],
  ["il pleut", "trời mưa", "Il pleut, je prends mon parapluie."],
  ["il neige", "trời có tuyết", "Il neige à Grenoble."],
  ["il y a du soleil", "trời có nắng", "Il y a du soleil sur la plage."],
  ["il y a du vent", "trời có gió", "Il y a du vent, on fait du cerf-volant."],
  ["il y a des nuages", "trời có mây", "Il y a des nuages, mais il ne pleut pas."],
  ["il y a du brouillard", "trời có sương mù", "Il y a du brouillard sur la route."],
  ["il y a un orage", "có giông", "Ce soir, il y a un orage."],
  ["la pluie", "cơn mưa", "Je n'aime pas la pluie."],
  ["la neige", "tuyết", "Les enfants jouent dans la neige."],
  ["le ciel", "bầu trời", "Le ciel est bleu."],
  ["la météo", "bản tin thời tiết", "Je regarde la météo avant de sortir."],
  ["le parapluie", "cái ô", "Où est mon parapluie ?"],
], W3);
P("Hỏi thời tiết: _Quel temps fait-il ?_ hoặc _Il fait quel temps ?_ (Trời thế nào?). Hỏi nhiệt độ: _Il fait combien ?_ (Bao nhiêu độ?).");
H2("2.6 Mùa và tháng");
T(["Mùa", "Nghĩa", "Các tháng ở Pháp", "Ví dụ"], [
  ["le printemps", "mùa xuân", "mars, avril, mai", "Au printemps, il y a des fleurs partout."],
  ["l'été (m)", "mùa hè", "juin, juillet, août", "En été, on va à la plage."],
  ["l'automne (m)", "mùa thu", "septembre, octobre, novembre", "En automne, les arbres sont orange."],
  ["l'hiver (m)", "mùa đông", "décembre, janvier, février", "En hiver, on fait du ski."],
], W4);
T(["Từ", "Nghĩa", "Ví dụ"], [
  ["la saison", "mùa", "Quelle est ta saison préférée ?"],
  ["le mois", "tháng", "Il pleut beaucoup ce mois-ci."],
  ["la saison sèche", "mùa khô", "À Hô Chi Minh-Ville, il y a la saison sèche."],
  ["la saison des pluies", "mùa mưa", "La saison des pluies commence en mai."],
  ["les vacances (f)", "kỳ nghỉ", "Les vacances d'été commencent en juillet."],
  ["la mer", "biển", "L'été, nous allons à la mer."],
  ["la montagne", "núi", "Il neige à la montagne."],
  ["la campagne", "nông thôn", "Mes grands-parents habitent à la campagne."],
], W3);
NOTE("Chú ý:", "**en** été, **en** automne, **en** hiver, nhưng **au** printemps. Với tháng: **en** janvier hoặc **au mois de** janvier. Tên mùa và tháng không viết hoa.");
H2("2.7 Đăng ký câu lạc bộ, đặt chỗ [TP]");
T(["Từ", "Nghĩa", "Ví dụ"], [
  ["le club", "câu lạc bộ", "Je cherche un club de tennis."],
  ["l'association (f)", "hội, hiệp hội", "Cette association propose des cours de théâtre."],
  ["l'activité (f)", "hoạt động", "Il y a beaucoup d'activités le samedi."],
  ["le cours", "lớp, buổi học", "Le cours de yoga dure une heure."],
  ["le débutant, la débutante", "người mới bắt đầu", "C'est un cours pour débutants."],
  ["s'inscrire", "đăng ký", "Je voudrais m'inscrire au cours de danse."],
  ["l'inscription (f)", "việc đăng ký", "Les inscriptions sont ouvertes en septembre."],
  ["le tarif", "giá, biểu giá", "Quel est le tarif pour un an ?"],
  ["le tarif réduit", "giá ưu đãi", "Il y a un tarif réduit pour les étudiants."],
  ["gratuit, gratuite", "miễn phí", "Le premier cours est gratuit."],
  ["l'entrée (f)", "vé vào cửa, lối vào", "L'entrée du musée coûte 8 euros."],
  ["réserver", "đặt trước", "Il faut réserver sur Internet."],
  ["la place", "chỗ ngồi, vé", "Je voudrais deux places pour le concert."],
  ["la séance", "suất chiếu", "La séance commence à 20 h 15."],
  ["complet, complète", "hết chỗ", "Désolé, le spectacle est complet."],
], W3);
H2("2.8 Câu lạc bộ ở trường và trại hè [JR]");
T(["Từ", "Nghĩa", "Ví dụ"], [
  ["l'atelier (m)", "buổi sinh hoạt thực hành", "L'atelier cuisine, c'est le mardi midi."],
  ["le club de sciences", "câu lạc bộ khoa học", "Au club de sciences, on fait des expériences."],
  ["l'entraînement (m)", "buổi tập", "J'ai entraînement de foot le mercredi."],
  ["le tournoi", "giải đấu", "Il y a un tournoi de basket samedi."],
  ["gagner", "thắng", "Notre équipe gagne souvent !"],
  ["perdre", "thua", "Ce n'est pas grave de perdre."],
  ["la colonie de vacances (la colo)", "trại hè", "En juillet, je vais en colo."],
  ["l'animateur, l'animatrice", "người phụ trách trại", "Notre animatrice s'appelle Léna."],
  ["le camping", "cắm trại", "On fait du camping près du lac."],
  ["la tente", "cái lều", "Nous dormons sous une tente."],
  ["l'accrobranche (m)", "trò leo trèo trên cây", "L'accrobranche, c'est génial !"],
  ["la patinoire", "sân trượt băng", "On va à la patinoire samedi ?"],
  ["le skate", "ván trượt", "Il fait du skate après l'école."],
  ["la collection", "bộ sưu tập", "J'ai une collection de cartes."],
  ["s'amuser", "vui chơi", "On s'amuse beaucoup au club."],
], W3);
H2("2.9 Bài tập từ vựng");
EX("Bài TV1. Nhìn hình, chọn từ (Bậc 1)", "[HÌNH: 10 hình nhỏ đánh số: 1. bóng đá; 2. quần vợt; 3. bóng rổ; 4. đạp xe; 5. trượt tuyết; 6. nhảy; 7. đi bộ đường dài; 8. bơi; 9. yoga; 10. cờ vua] Choisissez le bon mot.", [
  "Image 1 : A. le tennis  B. le football  C. le judo",
  "Image 2 : A. le tennis  B. le ski  C. la danse",
  "Image 3 : A. le volley  B. les cartes  C. le basket",
  "Image 4 : A. la natation  B. le vélo  C. le yoga",
  "Image 5 : A. le ski  B. la randonnée  C. la gym",
  "Image 6 : A. les échecs  B. le judo  C. la danse",
  "Image 7 : A. le badminton  B. la randonnée  C. le vélo",
  "Image 8 : A. la natation  B. la course à pied  C. le ski",
  "Image 9 : A. le tennis  B. le football  C. le yoga",
  "Image 10 : A. les cartes  B. les échecs  C. le ping-pong",
]);
A("TV1", "1 B • 2 A • 3 C • 4 B • 5 A • 6 C • 7 B • 8 A • 9 C • 10 B");
EX("Bài TV2. Nghe và chọn (Bậc 1)", "[AUDIO: CD7-VOC-01] Écoutez et choisissez le mot entendu.", [
  "A. la danse  B. le dessin", "A. la natation  B. la randonnée", "A. le violon  B. le volley", "A. la chanson  B. la chorale", "A. il pleut  B. il neige",
  "A. il fait chaud  B. il fait froid", "A. l'été  B. l'hiver", "A. le match  B. le mois", "A. la peinture  B. la photo", "A. le concert  B. le cours",
]);
NOTE("Bản chép lời:", "1. J'aime le dessin. • 2. On fait une randonnée dimanche. • 3. Il joue du violon. • 4. Cette chanson est belle. • 5. Oh, il neige ! • 6. Il fait chaud ici. • 7. Je préfère l'été. • 8. Le match est à 18 h. • 9. Elle fait de la photo. • 10. Le concert est gratuit.");
A("TV2", "1 B • 2 B • 3 A • 4 A • 5 B • 6 A • 7 A • 8 A • 9 B • 10 A");
EX("Bài TV3. Nghệ sĩ nào, việc gì? (Bậc 1)", "Complétez avec : chante, dessine, guitare, chorale, photos, exposition, théâtre, chanson.", [
  "Elle a une belle voix : elle ___ tous les jours.", "Avec mon crayon, je ___ des chats.", "Il y a six cordes sur ma ___ .", "Nous sommes trente chanteurs dans la ___ .",
  "Je prends des ___ avec mon téléphone.", "Il y a une ___ de tableaux au musée.", "Le samedi, je fais du ___ : je joue le rôle du roi.", "J'écoute ma ___ préférée à la radio.",
]);
A("TV3", "1. chante • 2. dessine • 3. guitare • 4. chorale • 5. photos • 6. exposition • 7. théâtre • 8. chanson");
EX("Bài TV4. Đi đâu, làm gì? (Bậc 1)", "Choisissez.", [
  "Pour voir un film avec des amis : A. on va au cinéma  B. on va à la piscine  C. on va à la banque", "Pour écouter un groupe de musique : A. on va à la gare  B. on va à un concert  C. on va au marché", "On mange dehors, sur l'herbe : A. on fait du shopping  B. on fait du ski  C. on fait un pique-nique", "Astérix et Tintin, ce sont : A. des bandes dessinées  B. des chansons  C. des jeux vidéo",
  "Je travaille dans le jardin, avec les fleurs : A. je cuisine  B. je jardine  C. je voyage", "Je suis fatigué, alors : A. je me repose  B. je fais du judo  C. je cours", "On achète des vêtements et des chaussures : A. on visite un musée  B. on lit un livre  C. on fait du shopping", "Je marche tranquillement au bord du lac : A. je surfe sur Internet  B. je me promène  C. je dors",
]);
A("TV4", "1 A • 2 B • 3 C • 4 A • 5 B • 6 A • 7 C • 8 B");
EX("Bài TV5. Thích đến mức nào? (Bậc 1)", "Choisissez la phrase avec le même sens.", [
  "Le foot ? C'est toute ma vie ! A. Je déteste le foot.  B. J'adore le foot.  C. Je n'aime pas beaucoup le foot.", "Beurk, le froid ! A. Je n'aime pas du tout le froid.  B. J'aime bien le froid.  C. J'adore le froid.", "Ce film est très ennuyeux. A. Il est drôle.  B. Il est génial.  C. Il n'est pas intéressant.", "Entre le thé et le café, je choisis le thé. A. Je déteste le thé.  B. Je préfère le thé.  C. J'adore le café.",
  "La télé ? Ça va. A. J'aime un peu la télé.  B. J'adore la télé.  C. Je déteste la télé.", "Ce jeu est très amusant. A. Il est difficile.  B. Il est fatigant.  C. Il est drôle.", "La lecture est mon passe-temps préféré. A. Je n'aime pas lire.  B. J'adore lire.  C. Je ne sais pas lire.", "Après la randonnée, je dors dix heures ! A. C'est fatigant.  B. C'est ennuyeux.  C. C'est facile.",
]);
A("TV5", "1 B • 2 A • 3 C • 4 B • 5 A • 6 C • 7 B • 8 A");
EX("Bài TV6. Trời thế nào? (Bậc 1)", "[HÌNH: 8 hình thời tiết] Regardez l'image et choisissez.", [
  "Quel temps fait-il ? A. Il pleut.  B. Il y a du soleil.  C. Il neige.", "Quel temps fait-il ? A. Il pleut.  B. Il fait chaud.  C. Il y a du brouillard.", "Quel temps fait-il ? A. Il y a du vent.  B. Il y a un orage.  C. Il neige.", "Quel temps fait-il ? A. Il fait chaud.  B. Il y a du vent.  C. Il pleut.",
  "Quel temps fait-il ? A. Il y a un orage.  B. Il neige.  C. Il fait beau.", "Quel temps fait-il ? A. Il y a du soleil.  B. Il fait chaud.  C. Il y a des nuages.", "Quel temps fait-il ? A. Il neige.  B. Il fait chaud.  C. Il fait froid.", "Quel temps fait-il ? A. Il fait froid.  B. Il fait beau.  C. Il fait chaud.",
]);
A("TV6", "1 B • 2 A • 3 C • 4 B • 5 A • 6 C • 7 B • 8 A");
EX("Bài TV7. Mùa nào, tháng nào? (Bậc 1)", "Complétez avec : printemps, été, automne, hiver, mois, saison, neige, mer.", [
  "En décembre, c'est l'___ en France.", "En juillet, c'est l'___ en France.", "En avril, c'est le ___ : il y a des fleurs.", "En octobre, c'est l'___ : les arbres sont orange.",
  "Février est un ___ très court.", "Quelle est ta ___ préférée ? Le printemps ?", "Pour faire du ski, il faut de la ___ .", "En été, on nage dans la ___ .",
]);
A("TV7", "1. hiver • 2. été • 3. printemps • 4. automne • 5. mois • 6. saison • 7. neige • 8. mer");
EX("Bài TV8. [TP] Ở quầy câu lạc bộ (Bậc 2)", "Choisissez le bon mot.", [
  "Je voudrais m'inscrire au cours de danse : A. tôi muốn đăng ký  B. tôi muốn huỷ  C. tôi muốn đổi", "Le premier cours est gratuit : A. il coûte cher  B. on ne paie pas  C. il est complet", "Il n'y a plus de place : A. c'est ouvert  B. c'est gratuit  C. c'est complet", "Un cours pour débutants, c'est pour une personne qui : A. commence  B. gagne  C. est professeur",
  "Un tarif réduit, c'est : A. plus cher  B. moins cher  C. gratuit", "La séance de 20 h, c'est : A. au cinéma  B. à la piscine  C. à la boulangerie", "Pour être sûr d'avoir une place, il faut : A. perdre  B. attendre  C. réserver", "L'entrée coûte 8 euros : A. la porte coûte 8 euros  B. on paie 8 euros pour entrer  C. le musée ferme à 8 heures",
]);
A("TV8", "1 A • 2 B • 3 C • 4 A • 5 B • 6 A • 7 C • 8 B");
EX("Bài TV9. [JR] Trại hè của Tom (Bậc 2)", "Complétez avec : colo, tente, animateur, tournoi, gagne, entraînement, atelier, patinoire.", [
  "En juillet, Tom part en ___ avec trente enfants.", "La nuit, il dort sous une ___ .", "Son ___ s'appelle Karim, il est très drôle.", "Le lundi, il y a un ___ cuisine : on fait des crêpes.",
  "Le vendredi, il y a un ___ de foot entre les équipes.", "Super ! L'équipe de Tom ___ 3 à 1 !", "À la rentrée, Tom a ___ de foot tous les mercredis.", "En hiver, il fait du patin à la ___ .",
]);
A("TV9", "1. colo • 2. tente • 3. animateur • 4. atelier • 5. tournoi • 6. gagne • 7. entraînement • 8. patinoire");
EX("Bài TV10. Tìm từ lạc nhóm (Bậc 1)", "Trouvez l'intrus et dites pourquoi.", [
  "le piano • la guitare • le violon • le vélo", "le foot • le basket • le volley • la flûte", "la pluie • la neige • l'orage • le match", "l'été • l'hiver • le ciel • l'automne",
  "chanter • dessiner • peindre • pleuvoir", "génial • super • ennuyeux • intéressant", "la natation • les échecs • le judo • la gym", "juin • juillet • lundi • août",
]);
A("TV10", "1. le vélo (không phải nhạc cụ) • 2. la flûte (không phải môn bóng) • 3. le match (không phải thời tiết) • 4. le ciel (không phải mùa) • 5. pleuvoir (không phải hoạt động nghệ thuật) • 6. ennuyeux (từ chê, ba từ kia là khen) • 7. les échecs (không vận động cơ thể) • 8. lundi (là thứ, không phải tháng)");
EX("Bài TV11. Thời gian rảnh của em (Bậc 4)", "Écrivez 6 phrases sur vos loisirs : un sport, une activité à la maison, une sortie, une chose que vous adorez, une chose que vous n'aimez pas, et pourquoi.", ["___"]);
A("TV11", "Bài mẫu: Pendant mon temps libre, je fais beaucoup de choses. Je joue au badminton le samedi matin. À la maison, je lis des bandes dessinées. Le dimanche, je vais au cinéma avec mes amis. J'adore la musique parce que c'est amusant. Je n'aime pas les jeux vidéo.");

// ================= 3. NGỮ PHÁP =================
BR();
H1("3. Ngữ pháp");
// ---- 3.1
H2("3.1 Jouer à, jouer de, faire de");
H3("a) Văn bản dẫn nhập: une famille très active");
P("_Chez les Morel, tout le monde bouge ! Le père, Julien, joue au tennis le samedi et il fait du vélo le dimanche. La mère, Sonia, fait de la natation et elle joue du piano. Leur fille Clara a quinze ans : elle joue de la guitare dans un groupe et elle fait de l'escalade. Leur fils Hugo a dix ans. Il joue aux échecs avec son grand-père et il fait du judo. Et le chien, Pacha ? Il ne fait pas de sport : il dort toute la journée sur le canapé !_");
H3("b) Quan sát");
EX("", "", ["Sau « joue », khi nào là au, aux, khi nào là du, de la?", "Sau « fait », luôn có từ nào?", "Trong câu « Il ne fait pas de sport », « du » đổi thành gì?"]);
H3("c) Quy tắc");
T(["Mẫu", "Dùng với", "Ví dụ"], [
  ["jouer au, à la, à l', aux", "môn có trận, trò chơi", "jouer au foot, jouer à la pétanque, jouer aux cartes"],
  ["jouer du, de la, de l', des", "nhạc cụ", "jouer du piano, jouer de la guitare, jouer de l'accordéon"],
  ["faire du, de la, de l', des", "mọi môn thể thao, hoạt động", "faire du judo, faire de la danse, faire de l'escalade"],
], W3);
B("**jouer à** là chơi thể thao có đối thủ hoặc trò chơi: _Je joue **au** tennis. On joue **aux** cartes._");
B("**jouer de** là chơi nhạc cụ: _Elle joue **du** violon. Il joue **de la** batterie._");
B("**faire de** dùng được với mọi môn, kể cả môn có trận: _Je fais **du** tennis_ = _Je joue **au** tennis_. Môn không có trận (bơi, yoga, đi bộ) chỉ dùng **faire**: _Je fais **de la** natation_.");
B("Phủ định: **faire** thì _du, de la, de l'_ thành **de (d')**: _Je ne fais pas **de** yoga_. Còn **jouer à** thì giữ nguyên: _Je ne joue pas **au** foot_.");
H3("d) Ví dụ");
["Mes cousins jouent au volley sur la plage.", "Tu joues aux échecs avec moi ?", "Mon frère joue de la batterie dans le garage.", "Nous faisons de la randonnée en été.", "Vous faites de l'escalade ?", "Je ne fais pas de ski, c'est trop cher.", "Elle ne joue pas aux jeux vidéo.", "Le mercredi, Paul fait du théâtre."].forEach(x => B("_" + x + "_"));
H3("e) Người Việt hay sai");
T(["Câu sai", "Câu đúng", "Giải thích"], [
  ["Je joue le football.", "Je joue au football.", "jouer à + le = au"],
  ["Elle joue au piano.", "Elle joue du piano.", "Nhạc cụ: jouer de"],
  ["Je joue la natation.", "Je fais de la natation.", "Bơi không có trận: faire"],
  ["Il fait le judo.", "Il fait du judo.", "faire de + le = du"],
  ["Je ne fais pas du sport.", "Je ne fais pas de sport.", "Phủ định: pas de"],
], W3);
H3("f) Bài tập");
EX("Bài NP1.1 (Bậc 1) Chọn từ đúng", "Choisissez.", ["Je joue (au / du) ___ tennis le mardi.", "Elle joue (de la / à la) ___ guitare.", "Nous jouons (aux / des) ___ cartes.", "Il fait (du / au) ___ judo.", "Tu fais (de la / à la) ___ danse ?", "Mon oncle joue (du / au) ___ violon.", "Vous jouez (au / de) ___ basket ?", "Ils font (de l' / à l') ___ escalade.", "Mamie joue (aux / de) ___ échecs.", "Je ne fais pas (de / du) ___ yoga."]);
A("NP1.1", "1. au • 2. de la • 3. aux • 4. du • 5. de la • 6. du • 7. au • 8. de l' • 9. aux • 10. de");
EX("Bài NP1.2 (Bậc 2) Điền giới từ và mạo từ", "Complétez avec : au, aux, du, de la, de l', de.", ["Le samedi, je joue ___ football.", "Ma sœur joue ___ piano depuis cinq ans.", "On fait ___ natation à la piscine.", "Les enfants jouent ___ jeux vidéo.", "Il joue ___ flûte au collège.", "Tu fais ___ vélo le dimanche ?", "Nous faisons ___ accrobranche en colo.", "Je ne fais pas ___ ski.", "Vous jouez ___ badminton ?", "Elles font ___ gymnastique."]);
A("NP1.2", "1. au • 2. du • 3. de la • 4. aux • 5. de la • 6. du • 7. de l' • 8. de • 9. au • 10. de la");
EX("Bài NP1.3 (Bậc 3) Jouer hay faire?", "Complétez avec jouer ou faire au présent.", ["Je ___ du yoga le soir.", "Tu ___ de la guitare ?", "Il ___ au tennis avec Marc.", "Nous ___ de la randonnée.", "Vous ___ aux échecs ?", "Elles ___ de la danse.", "Lucas ___ de la natation.", "Mes amis ___ au volley.", "Nous ___ du piano à quatre mains.", "Vous ___ du théâtre ?"]);
A("NP1.3", "1. fais • 2. joues • 3. joue • 4. faisons • 5. jouez • 6. font • 7. fait • 8. jouent • 9. jouons • 10. faites");
EX("Bài NP1.4 (Bậc 4) Gia đình em chơi gì?", "Écrivez 6 phrases sur les activités de votre famille ou de vos amis. Utilisez jouer à, jouer de, faire de et une phrase négative.", ["___"]);
A("NP1.4", "Bài mẫu: Mon père joue au tennis de table. Ma mère fait du yoga le matin. Ma sœur joue de la guitare et elle fait de la danse. Mon meilleur ami joue aux échecs. Moi, je joue au badminton. Je ne fais pas de natation.");

// ---- 3.2
H2("3.2 Aimer + danh từ, aimer + động từ");
H3("a) Văn bản dẫn nhập: deux amis très différents");
DLG([
  "**Rémi :** Tu aimes le sport, Ngọc ?",
  "**Ngọc :** Oui, j'adore nager et j'aime bien le badminton. Et toi ?",
  "**Rémi :** Moi, je n'aime pas le sport. Je préfère la musique.",
  "**Ngọc :** Moi aussi, j'aime la musique ! Tu aimes danser ?",
  "**Rémi :** Ah non, je déteste danser !",
  "**Ngọc :** Dommage ! Et les jeux vidéo ?",
  "**Rémi :** Je n'aime pas beaucoup les jeux vidéo.",
  "**Ngọc :** Moi non plus. Je préfère lire.",
]);
H3("b) Quan sát");
EX("", "", ["Sau « j'aime » có thể là hai loại từ nào?", "« Je n'aime pas le sport »: mạo từ « le » có đổi thành « de » không?", "Khi nào Ngọc nói « moi aussi », khi nào nói « moi non plus »?"]);
H3("c) Quy tắc");
T(["Mẫu", "Cách dùng", "Ví dụ"], [
  ["aimer + le, la, l', les + danh từ", "thích một thứ nói chung", "J'aime le cinéma. J'aime les animaux."],
  ["aimer + động từ nguyên mẫu", "thích làm việc gì", "J'aime lire. J'adore voyager."],
  ["ne pas aimer + le, la, l', les", "phủ định, mạo từ giữ nguyên", "Je n'aime pas le froid."],
  ["préférer A à B", "thích A hơn B", "Je préfère la mer à la montagne."],
], W3);
T(["Người kia nói", "Mình cũng vậy", "Mình thì khác"], [
  ["J'aime le foot.", "Moi aussi !", "Moi non. / Pas moi !"],
  ["Je n'aime pas le foot.", "Moi non plus.", "Moi si !"],
], W3);
B("**aimer, adorer, détester, préférer** đều theo hai mẫu: + mạo từ xác định + danh từ, hoặc + động từ nguyên mẫu: _je déteste **la** pluie, je déteste **attendre**_.");
B("Động từ thứ hai không chia và không có từ nối: _J'aime **danser**_, không nói « j'aime de danser ».");
B("**préférer** đổi dấu: _je préf**è**re, tu préf**è**res, il préf**è**re, nous préf**é**rons, vous préf**é**rez, ils préf**è**rent_.");
B("So với **faire**: _J'aime **le** sport_ (thích thể thao nói chung), nhưng _Je fais **du** sport_ (có tập thể thao).");
H3("d) Ví dụ");
["J'adore les bandes dessinées.", "Ma sœur aime chanter sous la douche.", "Nous n'aimons pas le brouillard.", "Tu préfères le thé ou le café ?", "Ils détestent se lever tôt.", "Vous aimez cuisiner ?", "Je préfère rester à la maison quand il pleut.", "J'aime bien le ski, mais je préfère la natation."].forEach(x => B("_" + x + "_"));
H3("e) Người Việt hay sai");
T(["Câu sai", "Câu đúng", "Giải thích"], [
  ["J'aime musique.", "J'aime la musique.", "Danh từ luôn có mạo từ"],
  ["J'aime du sport.", "J'aime le sport.", "Sau aimer: le, la, les"],
  ["Je n'aime pas de sport.", "Je n'aime pas le sport.", "aimer: mạo từ không đổi ở phủ định"],
  ["J'aime je danse.", "J'aime danser.", "Động từ thứ hai để nguyên mẫu"],
  ["« Je n'aime pas le froid. » « Moi aussi. »", "« Je n'aime pas le froid. » « Moi non plus. »", "Đồng ý với câu phủ định: moi non plus"],
], W3);
H3("f) Bài tập");
EX("Bài NP2.1 (Bậc 1) Chọn từ đúng", "Choisissez.", ["J'aime (le / du) ___ cinéma.", "Elle adore (la / de la) ___ danse.", "Tu aimes (voyager / voyages) ___ ?", "Nous n'aimons pas (le / de) ___ froid.", "Il déteste (les / des) ___ jeux vidéo.", "Je préfère (rester / reste) ___ à la maison.", "Vous aimez (l' / de l') ___ automne ?", "Ils aiment (jouer / jouent) ___ aux cartes.", "Je n'aime pas (la / de) ___ pluie.", "On adore (faire / fait) ___ du vélo."]);
A("NP2.1", "1. le • 2. la • 3. voyager • 4. le • 5. les • 6. rester • 7. l' • 8. jouer • 9. la • 10. faire");
EX("Bài NP2.2 (Bậc 2) Moi aussi hay moi non plus?", "Complétez avec : aussi, non plus.", ["J'aime la musique. → Moi ___ !", "Je n'aime pas le ski. → Moi ___ .", "Je déteste la pluie. → Moi ___ !", "Je ne regarde pas la télé. → Moi ___ .", "J'adore les vacances. → Moi ___ !", "Je n'aime pas attendre. → Moi ___ .", "Je préfère l'été. → Moi ___ !", "Je ne joue pas au tennis. → Moi ___ ."]);
A("NP2.2", "1. aussi • 2. non plus • 3. aussi • 4. non plus • 5. aussi • 6. non plus • 7. aussi • 8. non plus");
EX("Bài NP2.3 (Bậc 3) Từ danh từ sang động từ", "Remplacez le nom par un verbe à l'infinitif.", ["J'aime la danse. → J'aime ___ .", "Elle adore la lecture. → Elle adore ___ .", "Nous aimons les voyages. → Nous aimons ___ .", "Il aime le dessin. → Il aime ___ .", "J'adore la cuisine. → J'adore ___ .", "Tu aimes le chant ? → Tu aimes ___ ?", "Ils aiment le travail. → Ils aiment ___ .", "Vous aimez la marche ? → Vous aimez ___ ?"]);
A("NP2.3", "1. danser • 2. lire • 3. voyager • 4. dessiner • 5. cuisiner • 6. chanter • 7. travailler • 8. marcher");
EX("Bài NP2.4 (Bậc 4) Thích và ghét", "Écrivez 6 phrases sur vos goûts : 2 avec adorer ou aimer, 2 avec détester ou ne pas aimer, 2 avec préférer. Utilisez des noms et des verbes.", ["___"]);
A("NP2.4", "Bài mẫu: J'adore la musique et j'aime chanter. J'aime beaucoup les films drôles. Je n'aime pas le froid. Je déteste attendre le bus. Je préfère l'été à l'hiver. Le week-end, je préfère sortir avec mes amis.");

// ---- 3.3
H2("3.3 Savoir, devoir, pouvoir + động từ nguyên mẫu");
H3("a) Văn bản dẫn nhập: une invitation compliquée");
DLG([
  "**Alice :** Salut Tuấn ! Tu veux aller à la piscine cet après-midi ?",
  "**Tuấn :** Euh... je ne sais pas nager !",
  "**Alice :** Ce n'est pas grave. On peut faire du vélo.",
  "**Tuấn :** D'accord, je sais faire du vélo. Mais je dois rentrer avant 18 h.",
  "**Alice :** Pourquoi ?",
  "**Tuấn :** Je dois préparer le dîner. Mes parents travaillent tard.",
  "**Alice :** Tu sais cuisiner ? Super ! Ma sœur et moi, nous ne savons pas faire une omelette !",
  "**Tuấn :** Alors, vous devez venir dîner chez moi !",
]);
H3("b) Quan sát");
EX("", "", ["Sau « je sais », « je dois », « on peut », động từ thứ hai ở dạng nào?", "« Je ne sais pas nager »: ne và pas bao quanh động từ nào?", "Muốn nói « tôi biết bơi » (đã học), dùng savoir hay pouvoir?"]);
H3("c) Quy tắc");
T(["", "savoir (biết làm)", "devoir (phải)", "pouvoir (có thể)"], [
  ["je", "sais", "dois", "peux"], ["tu", "sais", "dois", "peux"], ["il / elle / on", "sait", "doit", "peut"],
  ["nous", "savons", "devons", "pouvons"], ["vous", "savez", "devez", "pouvez"], ["ils / elles", "savent", "doivent", "peuvent"],
], W4);
B("**savoir** + nguyên mẫu: biết làm vì đã học: _Je **sais nager**. Elle **sait jouer** du piano._");
B("**pouvoir** + nguyên mẫu: có thể (được phép, có điều kiện) (ôn Chủ đề 4): _Je **peux venir** samedi. On **peut entrer** ?_");
B("**devoir** + nguyên mẫu: phải làm: _Je **dois finir** mes devoirs._");
B("**vouloir** + nguyên mẫu: muốn, rủ (ôn Chủ đề 4): _Tu **veux venir** avec nous ?_");
B("Phủ định bao quanh động từ đã chia: _Je **ne** sais **pas** nager. Tu **ne** dois **pas** crier._");
H3("d) Ví dụ");
["Tu sais jouer aux échecs ?", "Ma grand-mère ne sait pas utiliser Internet.", "Nous devons réserver les places.", "Vous ne pouvez pas entrer sans billet.", "Désolé, je ne peux pas venir : je dois travailler.", "Les enfants savent nager.", "On doit arriver à 14 h.", "Vous savez faire du ski ?"].forEach(x => B("_" + x + "_"));
H3("e) Người Việt hay sai");
T(["Câu sai", "Câu đúng", "Giải thích"], [
  ["Je peux nager. (ý: đã học bơi)", "Je sais nager.", "Biết làm vì đã học: savoir"],
  ["Je sais nage.", "Je sais nager.", "Động từ thứ hai: nguyên mẫu"],
  ["Je dois de travailler.", "Je dois travailler.", "Không có de sau devoir"],
  ["Je sais ne pas nager.", "Je ne sais pas nager.", "ne... pas bao quanh động từ đã chia"],
  ["Ils doit partir.", "Ils doivent partir.", "ils doivent"],
], W3);
H3("f) Bài tập");
EX("Bài NP3.1 (Bậc 1) Chọn dạng đúng", "Choisissez.", ["Je (sais / sait) ___ nager.", "Tu (dois / doit) ___ partir à 17 h.", "Elle (peut / peux) ___ venir demain.", "Nous (savons / savent) ___ danser.", "Vous (devez / devons) ___ réserver.", "Ils (savent / sait) ___ faire du ski.", "On (doit / dois) ___ écouter le professeur.", "Mes amis (peuvent / peut) ___ jouer dans le jardin.", "Tu sais (conduire / conduis) ___ ?", "Je dois (finir / finis) ___ mon travail."]);
A("NP3.1", "1. sais • 2. dois • 3. peut • 4. savons • 5. devez • 6. savent • 7. doit • 8. peuvent • 9. conduire • 10. finir");
EX("Bài NP3.2 (Bậc 2) Chia động từ", "Conjuguez au présent.", ["Je ne ___ pas chanter. (savoir)", "Nous ___ acheter les billets. (devoir)", "Ils ___ venir à 20 h. (pouvoir)", "Tu ___ jouer du piano ? (savoir)", "Vous ___ porter un casque. (devoir)", "Elle ___ rester une heure. (pouvoir)", "Vous ___ faire des crêpes ? (savoir)", "Les enfants ___ dormir à 21 h. (devoir)", "On ___ entrer ? (pouvoir)", "Mes parents ne ___ pas nager. (savoir)"]);
A("NP3.2", "1. sais • 2. devons • 3. peuvent • 4. sais • 5. devez • 6. peut • 7. savez • 8. doivent • 9. peut • 10. savent");
EX("Bài NP3.3 (Bậc 3) Savoir, pouvoir hay devoir?", "Complétez avec savoir, pouvoir ou devoir au présent.", ["Le musée est fermé : on ne ___ pas entrer.", "Elle est musicienne : elle ___ jouer du violon.", "Demain, j'ai un examen : je ___ étudier ce soir.", "Mon fils a deux ans : il ne ___ pas lire.", "Tu as une voiture ? Tu ___ venir me chercher ?", "Pour aller en France, nous ___ avoir un passeport.", "Je n'ai pas d'argent : je ne ___ pas acheter ce vélo.", "Vous êtes malade ? Vous ___ aller chez le médecin."]);
A("NP3.3", "1. peut • 2. sait • 3. dois • 4. sait • 5. peux • 6. devons • 7. peux • 8. devez");
EX("Bài NP3.4 (Bậc 4) Biết, có thể, phải", "Écrivez 6 phrases : 2 choses que vous savez faire, 1 chose que vous ne savez pas faire, 1 chose que vous pouvez faire le week-end, 2 choses que vous devez faire cette semaine.", ["___"]);
A("NP3.4", "Bài mẫu: Je sais nager et je sais faire du vélo. Je sais aussi cuisiner. Je ne sais pas jouer du piano. Le week-end, je peux dormir jusqu'à 9 h. Cette semaine, je dois finir mes devoirs. Je dois aussi ranger ma chambre.");

// ---- 3.4
H2("3.4 Il fait, il y a, il pleut và quand");
H3("a) Văn bản dẫn nhập: la météo du week-end");
P("_Bonjour à tous ! Voici la météo du week-end. Samedi, dans le nord, il pleut et il y a du vent : prenez votre parapluie ! À Paris, il y a des nuages, mais il ne pleut pas. Il fait 12 degrés. Dans les Alpes, il neige et il fait très froid. Dans le sud, il fait beau : il y a du soleil et il fait 20 degrés à Nice. Dimanche, il fait beau partout. Quand il fait beau, on peut sortir ! Bon week-end !_");
H3("b) Quan sát");
EX("", "", ["Chủ ngữ của các câu thời tiết là từ nào? Nó có chỉ người nào không?", "Sau « il fait » là danh từ hay tính từ? Sau « il y a » thì sao?", "« Quand il fait beau, on peut sortir »: quand ở đây nghĩa là gì?"]);
H3("c) Quy tắc");
T(["Mẫu", "Theo sau là", "Ví dụ"], [
  ["il fait", "tính từ, số độ", "Il fait beau. Il fait froid. Il fait 30 degrés."],
  ["il y a", "danh từ có du, de la, des, un", "Il y a du soleil. Il y a des nuages. Il y a un orage."],
  ["il pleut, il neige", "không có gì", "Il pleut. Il neige beaucoup."],
], W3);
B("**il** ở đây không chỉ ai cả, không thay bằng « le temps » hay « elle ». Động từ luôn ở ngôi **il**.");
B("Phủ định: _Il **ne** fait **pas** beau. Il **ne** pleut **pas**. Il **n'**y a **pas de** vent._");
B("**Quand** + câu = khi, mỗi khi: _**Quand** il pleut, je reste à la maison._ Đổi chỗ cũng được: _Je reste à la maison **quand** il pleut._");
B("Người thấy nóng, lạnh thì dùng **avoir**: _**J'ai** chaud, **j'ai** froid_. Trời nóng, lạnh thì dùng **il fait**: _**Il fait** chaud, **il fait** froid_.");
H3("d) Ví dụ");
["Quel temps fait-il à Hanoï ?", "Aujourd'hui, il fait 35 degrés.", "Il y a du brouillard ce matin.", "Il ne neige pas au sud du Vietnam.", "Quand il fait chaud, je vais à la piscine.", "Il n'y a pas de soleil aujourd'hui.", "On ne sort pas quand il y a un orage.", "Ferme la fenêtre, j'ai froid !"].forEach(x => B("_" + x + "_"));
H3("e) Người Việt hay sai");
T(["Câu sai", "Câu đúng", "Giải thích"], [
  ["Le temps est chaud aujourd'hui.", "Il fait chaud aujourd'hui.", "Nói thời tiết: il fait"],
  ["Il est froid ce matin.", "Il fait froid ce matin.", "Trời lạnh: il fait, không dùng il est"],
  ["Il fait du soleil et des nuages.", "Il y a du soleil et des nuages.", "Danh từ thời tiết: il y a"],
  ["Je suis froid.", "J'ai froid.", "Người thấy lạnh: avoir froid"],
  ["Il fait pleut.", "Il pleut.", "pleuvoir là động từ, đứng một mình"],
], W3);
H3("f) Bài tập");
EX("Bài NP4.1 (Bậc 1) Chọn mẫu đúng", "Choisissez.", ["(Il fait / Il y a) ___ beau.", "(Il y a / Il fait) ___ du vent.", "(Il fait / Il est) ___ froid ce matin.", "(Il y a / Il fait) ___ des nuages.", "(Il fait / Il y a) ___ 28 degrés.", "(Il pleut / Il fait pleut) ___ beaucoup en été.", "(Il y a / Il fait) ___ un orage ce soir.", "(J'ai / Je suis) ___ froid, je prends un pull.", "(Il fait / Il y a) ___ frais le soir.", "(Il neige / Il fait neige) ___ à la montagne."]);
A("NP4.1", "1. Il fait • 2. Il y a • 3. Il fait • 4. Il y a • 5. Il fait • 6. Il pleut • 7. Il y a • 8. J'ai • 9. Il fait • 10. Il neige");
EX("Bài NP4.2 (Bậc 2) Hoàn thành bản tin thời tiết", "Complétez avec un seul mot : fait, a, pleut, neige, soleil, vent, degrés, chaud, froid, quand.", ["En hiver, dans les Alpes, il ___ : tout est blanc.", "Il ___ beau aujourd'hui, le ciel est bleu.", "Prends ton parapluie, il ___ !", "Il y ___ des nuages ce matin.", "Il fait 38 degrés : il fait très ___ !", "Il fait 2 degrés : il fait très ___ !", "Il y a du ___ : mon chapeau s'envole !", "Il fait 25 ___ à Nice.", "Il y a du ___ : je mets mes lunettes noires.", "Je reste à la maison ___ il pleut."]);
A("NP4.2", "1. neige • 2. fait • 3. pleut • 4. a • 5. chaud • 6. froid • 7. vent • 8. degrés • 9. soleil • 10. quand");
EX("Bài NP4.3 (Bậc 3) Viết ở phủ định", "Mettez à la forme négative.", ["Il fait beau. → Il ___ beau.", "Il pleut. → Il ___ .", "Il y a du vent. → Il ___ vent.", "Il neige. → Il ___ .", "Il fait froid. → Il ___ froid.", "Il y a des nuages. → Il ___ nuages.", "Il y a un orage. → Il ___ orage.", "Il fait chaud. → Il ___ chaud."]);
A("NP4.3", "1. ne fait pas • 2. ne pleut pas • 3. n'y a pas de • 4. ne neige pas • 5. ne fait pas • 6. n'y a pas de • 7. n'y a pas d' • 8. ne fait pas");
EX("Bài NP4.4 (Bậc 4) Thời tiết nơi em ở", "Écrivez 6 phrases sur le temps dans votre ville : les saisons, la température, et ce que vous faites quand il pleut et quand il fait beau.", ["___"]);
A("NP4.4", "Bài mẫu: J'habite à Hanoï. En été, il fait très chaud et il pleut souvent. En hiver, il fait froid, mais il ne neige pas. J'aime l'automne parce qu'il fait frais. Quand il fait beau, je me promène au bord du lac. Quand il pleut, je regarde des films.");

// ---- 3.5
H2("3.5 Đặt câu hỏi từ một từ gợi ý");
H3("a) Văn bản dẫn nhập: un sondage sur les loisirs");
DLG([
  "**Enquêtrice :** Bonjour monsieur ! Une petite enquête sur les loisirs, vous avez deux minutes ?",
  "**M. Lefort :** Oui, bien sûr.",
  "**Enquêtrice :** Est-ce que vous faites du sport ?",
  "**M. Lefort :** Oui, du tennis.",
  "**Enquêtrice :** Vous jouez au tennis où ?",
  "**M. Lefort :** Au club de la rue Victor-Hugo.",
  "**Enquêtrice :** Quand est-ce que vous jouez ? Et avec qui ?",
  "**M. Lefort :** Le jeudi soir, avec mon frère.",
  "**Enquêtrice :** Quelle est votre musique préférée ?",
  "**M. Lefort :** Le jazz !",
  "**Enquêtrice :** Et pourquoi vous aimez le jazz ?",
  "**M. Lefort :** Parce que c'est calme.",
]);
H3("b) Quan sát");
EX("", "", ["Câu hỏi nào trả lời được bằng « oui » hoặc « non »? Nó bắt đầu bằng gì?", "Tìm các từ để hỏi: nơi chốn, thời gian, với ai, lý do.", "« Quelle est votre musique préférée ? »: vì sao là quelle mà không phải quel?"]);
H3("c) Quy tắc");
T(["Muốn hỏi", "Từ để hỏi", "Ví dụ"], [
  ["có hay không", "est-ce que", "Est-ce que vous aimez le cinéma ?"],
  ["cái gì", "qu'est-ce que", "Qu'est-ce que vous faites le week-end ?"],
  ["ở đâu", "où", "Où est-ce que vous faites du sport ?"],
  ["khi nào", "quand", "Quand est-ce que vous partez en vacances ?"],
  ["với ai", "avec qui", "Avec qui est-ce que vous sortez ?"],
  ["thế nào", "comment", "Comment est-ce que vous allez au club ?"],
  ["vì sao", "pourquoi", "Pourquoi est-ce que vous aimez l'hiver ?"],
  ["bao nhiêu lần", "combien de fois", "Combien de fois par semaine est-ce que vous nagez ?"],
  ["cái nào, gì", "quel, quelle, quels, quelles", "Quel est votre sport préféré ?"],
], W3);
T(["", "Số ít", "Số nhiều"], [
  ["Giống đực", "quel sport ?", "quels sports ?"],
  ["Giống cái", "quelle saison ?", "quelles saisons ?"],
], W3);
B("Mẫu chắc chắn nhất: **từ để hỏi + est-ce que + chủ ngữ + động từ**: _Où est-ce que vous habitez ?_");
B("Hỏi « ... yêu thích nhất là gì? »: **Quel est votre** + danh từ + **préféré ?** Hợp giống: _Quel**le** est votre saison préféré**e** ?_");
B("Từ một chữ gợi ý, thêm **động từ** để thành câu: _Cinéma ?_ → _Est-ce que vous **aimez** le cinéma ?_ hoặc _Vous **allez** souvent au cinéma ?_");
B("Trả lời **pourquoi** bằng **parce que** (trước nguyên âm: **parce qu'**): _J'aime l'été **parce qu'**il fait beau._");
H3("d) Ví dụ");
["Est-ce que vous savez nager ?", "Qu'est-ce que tu fais quand il pleut ?", "Où est-ce que vous passez vos vacances ?", "Quel est ton film préféré ?", "Quelle est votre chanson préférée ?", "Avec qui est-ce que tu joues au tennis ?", "Pourquoi est-ce que tu n'aimes pas l'hiver ?", "Combien de fois par mois est-ce que vous allez au cinéma ?"].forEach(x => B("_" + x + "_"));
H3("e) Người Việt hay sai");
T(["Câu sai", "Câu đúng", "Giải thích"], [
  ["Sport ?", "Est-ce que vous faites du sport ?", "Câu hỏi phải có động từ"],
  ["Quel est votre saison préférée ?", "Quelle est votre saison préférée ?", "saison giống cái: quelle"],
  ["Est-ce que où vous habitez ?", "Où est-ce que vous habitez ?", "Từ để hỏi đứng trước est-ce que"],
  ["Qu'est-ce que vous aimez le sport ?", "Est-ce que vous aimez le sport ?", "Hỏi có hay không: est-ce que"],
  ["Vous aimez l'été pourquoi ? Pourquoi il fait beau.", "Pourquoi est-ce que vous aimez l'été ? Parce qu'il fait beau.", "Hỏi: pourquoi, trả lời: parce que"],
], W3);
H3("f) Bài tập");
EX("Bài NP5.1 (Bậc 1) Chọn từ để hỏi", "Choisissez.", ["(Est-ce que / Qu'est-ce que) ___ vous aimez la danse ?", "(Qu'est-ce que / Est-ce que) ___ tu fais dimanche ? Je vais à la mer.", "(Où / Quand) ___ est-ce que tu nages ? À la piscine.", "(Quand / Où) ___ est-ce que vous partez ? En août.", "(Quel / Quelle) ___ est ton sport préféré ?", "(Quelle / Quel) ___ est votre saison préférée ?", "(Pourquoi / Comment) ___ est-ce que tu es fatigué ? Parce que je travaille trop.", "(Avec qui / Pourquoi) ___ est-ce que tu joues ? Avec ma cousine.", "(Comment / Où) ___ est-ce que vous venez ? À vélo.", "(Quels / Quelles) ___ sont tes chansons préférées ?"]);
A("NP5.1", "1. Est-ce que • 2. Qu'est-ce que • 3. Où • 4. Quand • 5. Quel • 6. Quelle • 7. Pourquoi • 8. Avec qui • 9. Comment • 10. Quelles");
EX("Bài NP5.2 (Bậc 2) Quel, quelle, quels, quelles", "Complétez avec quel, quelle, quels ou quelles.", ["___ est votre film préféré ?", "___ est ta couleur préférée ?", "___ sont vos loisirs ?", "___ musique est-ce que tu écoutes ?", "Tu fais ___ sport ?", "___ sont tes activités le mercredi ?", "Il fait ___ temps ?", "Vous préférez ___ saison ?"]);
A("NP5.2", "1. Quel • 2. Quelle • 3. Quels • 4. Quelle • 5. quel • 6. Quelles • 7. quel • 8. quelle");
EX("Bài NP5.3 (Bậc 3) Tìm câu hỏi", "Complétez la question avec le bon mot interrogatif.", ["Je fais du yoga « le lundi ». → ___ est-ce que vous faites du yoga ?", "Je joue au foot « dans le parc ». → ___ est-ce que vous jouez au foot ?", "Je vais au cinéma « avec mes amis ». → Avec ___ est-ce que vous allez au cinéma ?", "J'aime l'été « parce qu'il fait beau ». → ___ est-ce que vous aimez l'été ?", "Je vais au club « à pied ». → ___ est-ce que vous allez au club ?", "Je nage « deux fois » par semaine. → ___ de fois par semaine est-ce que vous nagez ?", "Mon sport préféré est « le judo ». → ___ est votre sport préféré ?", "« Oui », j'aime lire. → ___ vous aimez lire ?"]);
A("NP5.3", "1. Quand • 2. Où • 3. qui • 4. Pourquoi • 5. Comment • 6. Combien • 7. Quel • 8. Est-ce que");
EX("Bài NP5.4 (Bậc 4) Phỏng vấn một người bạn mới", "Vous rencontrez un(e) Français(e). Écrivez 6 questions sur ses loisirs et ses goûts avec 6 mots interrogatifs différents.", ["___"]);
A("NP5.4", "Bài mẫu: Est-ce que vous aimez le sport ? Qu'est-ce que vous faites le week-end ? Quel est votre film préféré ? Où est-ce que vous partez en vacances ? Avec qui est-ce que vous sortez le samedi ? Pourquoi est-ce que vous apprenez le vietnamien ?");

// ================= 4. GIAO TIẾP =================
BR();
H1("4. Giao tiếp");
dialog("4.1 [TP] Rủ bạn đi xem ca nhạc", [
  "**Mathieu :** Salut Hạnh ! Tu fais quoi samedi soir ?",
  "**Hạnh :** Rien de spécial. Pourquoi ?",
  "**Mathieu :** Il y a un concert de jazz au parc. Tu veux venir ?",
  "**Hạnh :** Du jazz ? J'adore ça ! C'est à quelle heure ?",
  "**Mathieu :** À 20 h 30. Et c'est gratuit !",
  "**Hạnh :** Génial ! Mais, s'il pleut ?",
  "**Mathieu :** S'il pleut, le concert est dans la salle des fêtes.",
  "**Hạnh :** Très bien. On se retrouve où ?",
  "**Mathieu :** Devant l'entrée du parc, à 20 h ?",
  "**Hạnh :** D'accord. Je peux inviter ma sœur ? Elle joue du saxophone.",
  "**Mathieu :** Bien sûr ! À samedi !",
],
  "Mathieu: Chào Hạnh! Tối thứ Bảy bạn làm gì? • Hạnh: Không có gì đặc biệt. Sao thế? • Mathieu: Có buổi hoà nhạc jazz ở công viên. Bạn muốn đi không? • Hạnh: Nhạc jazz á? Mình mê lắm! Mấy giờ vậy? • Mathieu: 20 giờ 30. Lại còn miễn phí nữa! • Hạnh: Tuyệt! Nhưng nếu trời mưa thì sao? • Mathieu: Nếu mưa thì buổi hoà nhạc diễn ra trong hội trường. • Hạnh: Hay quá. Mình gặp nhau ở đâu? • Mathieu: Trước cổng công viên, lúc 20 giờ nhé? • Hạnh: Đồng ý. Mình rủ chị mình được không? Chị ấy chơi kèn saxophone. • Mathieu: Tất nhiên rồi! Hẹn thứ Bảy!",
  ["Le concert est quel jour ?", "C'est quelle musique ?", "Le concert commence à quelle heure ?", "S'il pleut, le concert est où ?", "De quel instrument joue la sœur de Hạnh ?"],
  "HT 4.1", "1. Samedi (soir). • 2. Du jazz. • 3. À 20 h 30. • 4. Dans la salle des fêtes. • 5. Du saxophone.");
dialog("4.2 [TP] Đăng ký lớp bơi", [
  "**L'employée :** Bonjour monsieur, je peux vous aider ?",
  "**Dũng :** Bonjour madame. Je voudrais m'inscrire à un cours de natation.",
  "**L'employée :** Vous savez déjà nager ?",
  "**Dũng :** Non, je ne sais pas du tout nager !",
  "**L'employée :** Pas de problème. Il y a un cours pour débutants, le mardi à 19 h et le samedi à 9 h.",
  "**Dũng :** Le mardi, je ne peux pas, je dois travailler. Je préfère le samedi.",
  "**L'employée :** D'accord. Le cours dure quarante-cinq minutes.",
  "**Dũng :** Et quel est le tarif ?",
  "**L'employée :** 120 euros pour trois mois. Le premier cours est gratuit.",
  "**Dũng :** Parfait ! Qu'est-ce que je dois apporter ?",
  "**L'employée :** Un maillot de bain, une serviette et un bonnet.",
  "**Dũng :** Merci, madame. À samedi !",
],
  "Nhân viên: Chào anh, tôi giúp được gì cho anh ạ? • Dũng: Chào chị. Tôi muốn đăng ký một lớp bơi. • Nhân viên: Anh đã biết bơi chưa? • Dũng: Chưa, tôi hoàn toàn không biết bơi! • Nhân viên: Không sao. Có một lớp cho người mới, thứ Ba lúc 19 giờ và thứ Bảy lúc 9 giờ. • Dũng: Thứ Ba tôi không đi được, tôi phải làm việc. Tôi thích thứ Bảy hơn. • Nhân viên: Vâng. Buổi học kéo dài bốn mươi lăm phút. • Dũng: Học phí thế nào ạ? • Nhân viên: 120 euro cho ba tháng. Buổi đầu tiên miễn phí. • Dũng: Tuyệt quá! Tôi phải mang theo gì ạ? • Nhân viên: Đồ bơi, khăn tắm và mũ bơi. • Dũng: Cảm ơn chị. Hẹn thứ Bảy ạ!",
  ["Dũng veut s'inscrire à quel cours ?", "Pourquoi est-ce que Dũng ne peut pas venir le mardi ?", "Il choisit quel jour ?", "Quel est le tarif pour trois mois ?", "Qu'est-ce que Dũng doit apporter ?"],
  "HT 4.2", "1. Un cours de natation (pour débutants). • 2. Il doit travailler. • 3. Le samedi. • 4. 120 euros. • 5. Un maillot de bain, une serviette et un bonnet.");
dialog("4.3 [JR] Sở thích của hai bạn mới quen", [
  "**Emma :** Salut ! Tu es nouveau dans la colo ? Moi, c'est Emma.",
  "**Phong :** Salut, je m'appelle Phong. Tu aimes la colo ?",
  "**Emma :** J'adore ! On fait du camping et de l'accrobranche. Et toi, tu fais du sport ?",
  "**Phong :** Oui, je joue au basket et je fais du skate.",
  "**Emma :** Trop bien ! Moi, je ne sais pas faire de skate.",
  "**Phong :** C'est facile, je peux t'aider. Et toi, quel est ton passe-temps préféré ?",
  "**Emma :** La musique ! Je joue de la batterie.",
  "**Phong :** De la batterie ? Tes parents sont contents ?",
  "**Emma :** Euh... pas beaucoup. C'est un peu bruyant !",
  "**Phong :** Et tu aimes les jeux vidéo ?",
  "**Emma :** Non, pas du tout. Je préfère lire des mangas.",
  "**Phong :** Moi aussi, j'adore les mangas !",
],
  "Emma: Chào! Bạn mới đến trại à? Mình là Emma. • Phong: Chào, mình tên là Phong. Bạn có thích trại hè này không? • Emma: Mê luôn! Bọn mình cắm trại và leo trèo trên cây. Còn bạn, bạn có chơi thể thao không? • Phong: Có, mình chơi bóng rổ và trượt ván. • Emma: Thích thế! Mình thì không biết trượt ván. • Phong: Dễ mà, mình giúp bạn được. Thế thú vui yêu thích nhất của bạn là gì? • Emma: Âm nhạc! Mình chơi trống. • Phong: Trống á? Bố mẹ bạn có vui không? • Emma: Ờ... không vui lắm. Hơi ồn một chút! • Phong: Bạn có thích trò chơi điện tử không? • Emma: Không, không thích chút nào. Mình thích đọc manga hơn. • Phong: Mình cũng vậy, mình mê manga lắm!",
  ["Où sont Emma et Phong ?", "Quels sports fait Phong ?", "De quel instrument joue Emma ?", "Est-ce qu'Emma aime les jeux vidéo ?", "Qu'est-ce que Phong et Emma aiment tous les deux ?"],
  "HT 4.3", "1. En colo (en colonie de vacances). • 2. Du basket et du skate. • 3. De la batterie. • 4. Non, pas du tout. • 5. Les mangas.");
dialog("4.4 [JR] Trời mưa thì làm gì?", [
  "**Louis :** Allô, Vy ? On va toujours au parc cet après-midi ?",
  "**Vy :** Regarde par la fenêtre ! Il pleut et il y a du vent.",
  "**Louis :** Oh non ! Et la météo de demain ?",
  "**Vy :** Demain, il fait beau, mais je ne peux pas. Je dois aller chez ma tante.",
  "**Louis :** Alors, on fait quoi aujourd'hui ? On peut aller à la patinoire ?",
  "**Vy :** Bof, je n'aime pas le froid. Tu veux voir un film ?",
  "**Louis :** Bonne idée ! Il y a un film d'animation à 15 h 20.",
  "**Vy :** C'est combien, la place ?",
  "**Louis :** 5 euros pour les moins de 14 ans.",
  "**Vy :** Super ! On se retrouve devant le cinéma à 15 h.",
  "**Louis :** D'accord. N'oublie pas ton parapluie !",
],
  "Louis: A lô, Vy à? Chiều nay mình vẫn đi công viên chứ? • Vy: Nhìn ra cửa sổ đi! Trời mưa, lại có gió nữa. • Louis: Ôi không! Thế dự báo ngày mai? • Vy: Mai trời đẹp, nhưng mình không đi được. Mình phải đến nhà cô. • Louis: Vậy hôm nay làm gì? Mình đi sân trượt băng được không? • Vy: Thôi, mình không thích lạnh. Bạn muốn xem phim không? • Louis: Ý hay! Có một phim hoạt hình lúc 15 giờ 20. • Vy: Vé bao nhiêu tiền? • Louis: 5 euro cho người dưới 14 tuổi. • Vy: Tuyệt! Mình gặp nhau trước rạp lúc 15 giờ nhé. • Louis: Đồng ý. Đừng quên mang ô đấy!",
  ["Quel temps fait-il aujourd'hui ?", "Pourquoi est-ce que Vy ne peut pas sortir demain ?", "Pourquoi est-ce que Vy ne veut pas aller à la patinoire ?", "Le film est à quelle heure ?", "Où est le rendez-vous ?"],
  "HT 4.4", "1. Il pleut et il y a du vent. • 2. Elle doit aller chez sa tante. • 3. Elle n'aime pas le froid. • 4. À 15 h 20. • 5. Devant le cinéma.");
H2("4.5 Mẫu câu chức năng");
T(["Chức năng", "Mẫu câu", "Ghi chú"], [
  ["Hỏi sở thích", "Qu'est-ce que tu aimes faire pendant ton temps libre ?", ""],
  ["Nói sở thích", "J'adore le cinéma et j'aime bien cuisiner.", ""],
  ["Nói không thích", "Je n'aime pas beaucoup le foot.", ""],
  ["Đồng ý với câu khẳng định", "Moi aussi !", ""],
  ["Đồng ý với câu phủ định", "Moi non plus.", ""],
  ["Rủ đi chơi", "Tu veux venir au cinéma avec moi ? / Ça te dit d'aller au parc ?", ""],
  ["Nhận lời", "Avec plaisir ! / Bonne idée ! / D'accord !", ""],
  ["Từ chối lịch sự", "Désolé(e), je ne peux pas. Je dois travailler.", "Luôn kèm lý do ngắn"],
  ["Đề nghị việc khác", "On peut aller au musée ?", ""],
  ["Hẹn giờ, hẹn chỗ", "On se retrouve où ? / Rendez-vous à 15 h devant le cinéma.", ""],
  ["Nói mình biết làm gì", "Je sais nager, mais je ne sais pas skier.", ""],
  ["Hỏi thời tiết", "Quel temps fait-il ? / Il fait quel temps ?", ""],
  ["Tả thời tiết", "Il fait beau et il y a un peu de vent.", ""],
  ["Hỏi đăng ký", "Je voudrais m'inscrire au cours de danse.", ""],
  ["Hỏi học phí", "Quel est le tarif, s'il vous plaît ?", ""],
  ["Hỏi cần mang gì", "Qu'est-ce que je dois apporter ?", ""],
], W3);
H2("4.6 Đóng vai");
EX("", null, [
  "**Tình huống 1 (dùng chung). Cuối tuần này làm gì?** Thẻ vai A: rủ bạn đi chơi thứ Bảy, hẹn giờ và chỗ. Thẻ vai B: người bạn, bận buổi sáng, thích hoạt động khác.",
  "**Tình huống 2 [TP]. Đăng ký lớp thể thao.** Thẻ vai A: hỏi lớp, ngày giờ, học phí, đồ cần mang. Thẻ vai B: nhân viên trung tâm.",
  "**Tình huống 2 [JR]. Ngày đầu ở trại hè.** Thẻ vai A: làm quen, hỏi và nói sở thích. Thẻ vai B: bạn cùng trại.",
  "**Tình huống 3 (dùng chung). Đổi kế hoạch vì trời mưa.** Thẻ vai A: gọi cho bạn, nói thời tiết, đề nghị việc khác. Thẻ vai B: người bạn khó tính một chút.",
]);

// ================= 5. NGỮ ÂM =================
H1("5. Ngữ âm và chính tả");
H2("5.1 Âm [ø] và [œ]");
P("Cả hai âm đều **tròn môi**, đầu lưỡi chạm răng dưới. **[ø]** (eu khép): miệng mở ít, môi tròn và chụm. **[œ]** (eu mở): miệng mở rộng hơn, hàm dưới hạ xuống. Người Việt hay đọc cả hai thành « ơ » vì không tròn môi. Cách tập: đọc « ê » rồi giữ nguyên lưỡi, tròn môi lại sẽ được [ø].");
T(["Âm", "Thường gặp khi", "Ví dụ"], [
  ["[ø]", "eu đứng cuối từ, sau nó không có phụ âm đọc lên", "deux, le jeu, bleu, il pleut, il peut"],
  ["[ø]", "eu đứng trước âm [z]", "ennuyeuse, joyeuse, heureuse"],
  ["[œ]", "eu, œu đứng trước phụ âm đọc lên", "l'heure, la sœur, jeune, neuf, ils peuvent"],
], W3);
P("20 từ luyện: _deux, bleu, le jeu, il pleut, il peut, il veut, les yeux, un peu, ennuyeux, heureuse ; l'heure, la sœur, jeune, neuf, la peur, la fleur, la couleur, le chanteur, ils peuvent, ils veulent_.");
T(["[ø]", "[œ]"], [
  ["il peut (anh ấy có thể)", "ils peuvent (họ có thể)"], ["il veut (anh ấy muốn)", "ils veulent (họ muốn)"], ["un peu (một chút)", "la peur (nỗi sợ)"], ["des œufs (những quả trứng)", "un œuf (một quả trứng)"], ["des bœufs (những con bò)", "un bœuf (một con bò)"],
  ["le jeu (trò chơi)", "jeune (trẻ)"], ["il pleut (trời mưa)", "il pleure (nó khóc)"], ["eux (họ)", "l'heure (giờ)"],
], W2);
EX("Bài NA1. Nghe và chọn (Bậc 1)", "[AUDIO: CD7-PHON-01] Écoutez et cochez : [ø] ou [œ] ?", ["deux", "la sœur", "il pleut", "jeune", "bleu", "l'heure", "le jeu", "la fleur", "il veut", "ils veulent"]);
NOTE("Bản chép lời:", "1. deux • 2. sœur • 3. pleut • 4. jeune • 5. bleu • 6. heure • 7. jeu • 8. fleur • 9. veut • 10. veulent");
A("NA1", "1. [ø] • 2. [œ] • 3. [ø] • 4. [œ] • 5. [ø] • 6. [œ] • 7. [ø] • 8. [œ] • 9. [ø] • 10. [œ]");
H2("5.2 Âm [j] và cách đọc -il, -ill");
P("**[j]** gần giống chữ « i » đọc lướt ở cuối vần trong « tai », « mai ». Trong tiếng Pháp âm này hay được viết bằng **-il, -ill** hoặc **y**. Người Việt hay đọc nhầm thành « l ».");
T(["Cách viết", "Đọc", "Ví dụ"], [
  ["-eil, -eille", "[ɛj]", "le soleil, la bouteille, le réveil"],
  ["-ail, -aille", "[aj]", "le travail, la taille"],
  ["-euil, -euille", "[œj]", "le fauteuil, la feuille"],
  ["-ouille", "[uj]", "la grenouille, les nouilles"],
  ["-ille", "[ij]", "la fille, la famille, juillet, un billet"],
  ["y trước nguyên âm", "[j]", "le yoga, voyager, ennuyeux"],
], W3);
NOTE("Ngoại lệ:", "Ba từ quen thuộc có -ille nhưng đọc [il]: **ville, mille, tranquille** (và các từ cùng họ: _village, million_).");
T(["[j]", "[l]"], [
  ["la fille (cô con gái)", "la file (hàng người)"], ["la bille (viên bi)", "la bile (mật)"], ["la paille (ống hút)", "pâle (nhợt nhạt)"], ["il mouille (nó làm ướt)", "la moule (con trai biển)"], ["la rouille (gỉ sét)", "il roule (nó lăn)"], ["il fouille (nó lục lọi)", "la foule (đám đông)"],
], W2);
EX("Bài NA2. Nghe và chọn (Bậc 1)", "[AUDIO: CD7-PHON-02] Écoutez : vous entendez [j] ou [l] ?", ["la famille", "la ville", "le soleil", "mille", "le billet", "tranquille", "la feuille", "le village", "juillet", "le travail"]);
NOTE("Bản chép lời:", "1. famille • 2. ville • 3. soleil • 4. mille • 5. billet • 6. tranquille • 7. feuille • 8. village • 9. juillet • 10. travail");
A("NA2", "1. [j] • 2. [l] • 3. [j] • 4. [l] • 5. [j] • 6. [l] • 7. [j] • 8. [l] • 9. [j] • 10. [j]");
P("5 câu luyện:");
["Il pleut depuis deux heures.", "Ma sœur est jeune et heureuse.", "Ils peuvent jouer jusqu'à neuf heures.", "En juillet, ma famille aime le soleil.", "Ma fille fait du yoga dans un village tranquille."].forEach(x => B("_" + x + "_"));
H2("5.3 Chính tả: dictée");
P("[AUDIO: CD7-PHON-03] Nghe và viết (đọc 3 lần).");
NOTE("Bản chép lời dictée (54 từ):", "En juillet, je vais à la mer avec ma famille. Il fait beau et il y a du soleil. Ma sœur joue au volley et mon frère fait du vélo. Moi, je préfère nager. Quand il pleut, nous jouons aux cartes ou nous lisons. Le soir, on peut écouter un concert sur la plage.");
P("Điểm cần chú ý khi chữa:");
["_juillet_, _famille_, _soleil_ (ill, il)", "_il fait beau_, _il y a du soleil_", "_joue au volley_, _fait du vélo_ (au, du)", "_je préfère nager_ (è, động từ nguyên mẫu)", "_il pleut_, _on peut_ (t câm)", "_nous jouons aux cartes_ (s)"].forEach(x => B(x));
H2("5.4 Câu đọc nhanh");
B("_Deux jeunes chanteurs veulent des fleurs bleues._ (luyện [ø] và [œ])");
B("_La vieille abeille s'éveille au soleil._ (luyện [j])");
B("_Quand il pleut, ma sœur a peur des feuilles mouillées._ (luyện cả ba âm)");

// ================= 6. ĐỌC HIỂU =================
BR();
H1("6. Đọc hiểu theo chủ đề");
H2("6.1 [TP] Chương trình nhà văn hoá");
P("_MAISON DE LA CULTURE DE VILLENEUVE. Programme du mois de mars._");
P("_Cinéma : « Un été à la ferme », film drôle pour toute la famille, le mercredi 4 mars à 15 h. Tarif : 6 €, 4 € pour les enfants._");
P("_Concert : l'orchestre des jeunes joue Mozart, le samedi 14 mars à 20 h 30. Entrée gratuite, mais il faut réserver au 04 65 71 22 08._");
P("_Exposition : « Couleurs du Vietnam », photos de Claire Aubry, du 10 au 31 mars, tous les jours sauf le lundi, de 10 h à 18 h._");
P("_Cours de danse pour débutants : le jeudi de 19 h à 20 h, avec Marco. Le premier cours est gratuit. Apportez des chaussures confortables !_");
EX("Câu hỏi", "Répondez.", ["Le film est quel jour ?", "Un enfant paie combien pour le film ?", "Qui joue Mozart ?", "Qu'est-ce qu'il faut faire pour aller au concert ?", "Vrai ou faux : on peut voir l'exposition le lundi. Justifiez.", "Que montre l'exposition ?", "Le cours de danse finit à quelle heure ?", "Qu'est-ce qu'il faut apporter au cours de danse ?"]);
A("6.1 [TP]", "1. Le mercredi 4 mars. • 2. 4 €. • 3. L'orchestre des jeunes. • 4. Il faut réserver (au 04 65 71 22 08). • 5. Faux : « tous les jours sauf le lundi ». • 6. Des photos (du Vietnam). • 7. À 20 h. • 8. Des chaussures confortables.");
H2("6.1 [JR] Câu lạc bộ ở trường");
P("_COLLÈGE MARIE-CURIE. Les clubs du midi, de 12 h 45 à 13 h 30._");
P("_Lundi : club théâtre avec Mme Diallo, salle 12. On prépare un spectacle pour le mois de juin._");
P("_Mardi : club échecs, au CDI. Débutants bienvenus !_");
P("_Jeudi : atelier cuisine avec M. Roux, à la cantine. Attention, il y a seulement 12 places ! Apporte un tablier._");
P("_Vendredi : tournoi de ping-pong. Quand il fait beau, on joue dans la cour. Quand il pleut, on joue au gymnase._");
P("_Les clubs sont gratuits. Pour s'inscrire : écris ton nom et ta classe sur la feuille, devant la vie scolaire, avant le 25 septembre._");
EX("Câu hỏi", "Répondez.", ["Le club théâtre est quel jour ?", "Le club échecs est où ?", "Il y a combien de places à l'atelier cuisine ?", "Qu'est-ce qu'il faut apporter à l'atelier cuisine ?", "Où joue-t-on au ping-pong quand il pleut ?", "Vrai ou faux : il faut payer pour les clubs. Justifiez.", "Il faut s'inscrire avant quelle date ?"]);
A("6.1 [JR]", "1. Le lundi. • 2. Au CDI. • 3. 12 places. • 4. Un tablier. • 5. Au gymnase. • 6. Faux : « Les clubs sont gratuits ». • 7. Avant le 25 septembre.");
H2("6.2 [TP] Bưu thiếp từ Bretagne");
P("_Chers amis,_");
P("_Nous sommes en vacances en Bretagne, dans un petit village au bord de la mer. Le matin, il y a du brouillard et il fait frais, mais l'après-midi, il fait beau !_");
P("_Thomas fait du vélo tous les jours et moi, je prends des cours de peinture. Les enfants adorent la plage, mais l'eau est froide : 16 degrés ! Quand il pleut, nous visitons des musées ou nous mangeons des crêpes. C'est délicieux !_");
P("_Ce soir, il y a un concert de musique bretonne au port. Demain, nous devons nous lever tôt : nous faisons une excursion en bateau._");
P("_Nous rentrons le 22 août. On se retrouve pour un pique-nique ? Grosses bises, Nathalie_");
EX("Câu hỏi", "Répondez.", ["Où est Nathalie ?", "Quel temps fait-il le matin ?", "Quel sport fait Thomas ?", "Quelle activité fait Nathalie ?", "Pourquoi l'eau n'est pas agréable ?", "Qu'est-ce qu'ils font quand il pleut ?", "Que font-ils demain ?", "Ils rentrent quel jour ?"]);
A("6.2 [TP]", "1. En Bretagne (au bord de la mer). • 2. Il y a du brouillard et il fait frais. • 3. Du vélo. • 4. De la peinture. • 5. Elle est froide (16 degrés). • 6. Ils visitent des musées ou ils mangent des crêpes. • 7. Une excursion en bateau. • 8. Le 22 août.");
H2("6.2 [JR] Thư từ trại hè");
P("_Coucou Mai !_");
P("_Je suis en colo à la montagne, près d'Annecy. C'est génial ! Nous sommes vingt-quatre enfants et quatre animateurs. Je dors sous une tente avec deux filles très sympas, Zoé et Inaya._");
P("_Le matin, on fait de la randonnée ou du canoë sur le lac. L'après-midi, il y a des ateliers : moi, je fais du théâtre. Le soir, on chante et on joue de la guitare._");
P("_Il fait beau, mais la nuit, il fait très froid ! Je dors avec deux pulls. Quand il y a un orage, on joue aux cartes dans la grande salle !_");
P("_Je n'aime pas trop la cuisine de la cantine, mais j'adore l'accrobranche. Je rentre samedi. Et toi, qu'est-ce que tu fais cet été ? Bisous, Jade_");
EX("Câu hỏi", "Répondez.", ["Où est Jade ?", "Il y a combien d'animateurs ?", "Avec qui Jade dort sous la tente ?", "Quel atelier fait Jade ?", "Quel temps fait-il la nuit ?", "Qu'est-ce que Jade n'aime pas trop ?", "Jade rentre quel jour ?"]);
A("6.2 [JR]", "1. En colo, à la montagne (près d'Annecy). • 2. Quatre. • 3. Avec Zoé et Inaya. • 4. Du théâtre. • 5. Il fait très froid. • 6. La cuisine de la cantine. • 7. Samedi.");

// ================= 7. LUYỆN ĐỀ =================
BR();
H1("7. Luyện dạng đề DELF A1");
H2("7.1 Trọng tâm 1: Production écrite bài 2 (tin nhắn, bưu thiếp)");
NOTE("Format:", "Bài viết số 2 của DELF A1 là một tin nhắn, email hoặc bưu thiếp đơn giản, **ít nhất 40 từ**: kể kỳ nghỉ, mời, nhận lời, từ chối, nói sở thích. Cả phần Viết có 30 phút cho hai bài, nên dành khoảng 20 phút cho bài này.");
H3("Ba dạng hay gặp trong chủ đề này");
T(["Dạng", "Phải có", "Câu mở"], [
  ["Bưu thiếp kỳ nghỉ", "đang ở đâu, thời tiết, làm gì, cảm nhận, ngày về", "Je suis en vacances à Nice."],
  ["Lời mời", "hoạt động gì, ngày, giờ, chỗ hẹn, câu hỏi cuối", "Tu veux venir au cinéma avec moi ?"],
  ["Trả lời lời mời", "cảm ơn, nhận lời hoặc từ chối kèm lý do, đề nghị khác", "Merci pour ton invitation !"],
], W3);
H3("Làm bài trong 20 phút");
EX("", null, [
  "**Đọc đề (2 phút):** gạch chân viết cho ai (tu hay vous), và đếm số ý phải trả lời.",
  "**Ghi ý (3 phút):** mỗi ý một từ khoá: _où, météo, activités, retour_.",
  "**Viết (10 phút):** mỗi ý một hoặc hai câu ngắn, nối bằng _et, mais, parce que, quand_.",
  "**Đếm từ (1 phút):** từ 40 từ trở lên, nên viết 45 đến 60 từ.",
  "**Soát lỗi (4 phút):** động từ đã chia chưa, _au / du / de la_, hợp giống, lời chào, lời kết, tên.",
]);
H3("Câu dùng được ngay");
T(["Ý", "Mẫu câu", "Nghĩa"], [
  ["Mở đầu", "Salut Marie ! / Chère Marie,", "Chào Marie! / Marie thân mến,"],
  ["Đang ở đâu", "Je suis en vacances à la montagne avec ma famille.", "Mình đang đi nghỉ trên núi với gia đình."],
  ["Thời tiết", "Il fait beau, mais il y a un peu de vent.", "Trời đẹp nhưng hơi có gió."],
  ["Hoạt động", "Le matin, je fais du vélo. L'après-midi, je me promène.", "Buổi sáng mình đạp xe. Buổi chiều mình đi dạo."],
  ["Cảm nhận", "J'adore cet endroit parce que c'est calme.", "Mình mê chỗ này vì yên tĩnh."],
  ["Nhận lời", "Merci pour ton invitation ! Je viens avec plaisir.", "Cảm ơn lời mời của bạn! Mình rất vui được đến."],
  ["Từ chối", "Désolée, je ne peux pas venir samedi, je dois travailler.", "Rất tiếc, thứ bảy mình không đến được, mình phải làm việc."],
  ["Kết thúc", "À bientôt ! / Bises, / Bisous,", "Hẹn sớm gặp lại! / Thân mến,"],
], W3);
H3("Lưới chấm (15 điểm)");
P("Năm tiêu chí, mỗi tiêu chí 3 điểm, chấm theo bốn mức 0, 0,5, 2 hoặc 3 (xem Phần 0).");
T(["Tiêu chí", "Điểm", "Áp dụng cho chủ đề này"], [
  ["Làm đúng nhiệm vụ", "0 / 0,5 / 2 / 3", "Đủ các ý đề hỏi, đúng dạng tin nhắn, đủ độ dài"],
  ["Mạch lạc, liên kết", "0 / 0,5 / 2 / 3", "Câu nối nhau bằng et, mais, parce que, quand"],
  ["Phù hợp giao tiếp", "0 / 0,5 / 2 / 3", "Có lời chào, lời kết, ký tên, dùng tu hoặc vous cho đúng"],
  ["Từ vựng", "0 / 0,5 / 2 / 3", "Từ về hoạt động, sở thích, thời tiết, viết đúng chính tả từ quen"],
  ["Ngữ pháp", "0 / 0,5 / 2 / 3", "jouer à, faire de, aimer + nguyên mẫu, il fait, il y a, chia động từ"],
], W3);
H3("Đề 1 [TP]");
P("_Vous êtes en vacances au bord de la mer. Vous écrivez une carte postale à votre ami français, Antoine. Vous dites où vous êtes, quel temps il fait et ce que vous faites. (40 mots minimum)_");
P("**Bài mẫu:** _Salut Antoine ! Je suis en vacances à Đà Nẵng avec mon mari. Il fait très beau et il y a du soleil tous les jours. Le matin, nous nageons dans la mer et l'après-midi, nous faisons du vélo. J'adore cette ville parce que les plages sont belles. Nous rentrons dimanche. Bises, Hương_");
H3("Đề 1 [JR]");
P("_Tu es en colonie de vacances. Tu écris une carte postale à ton amie française, Lina. Tu dis où tu es, quel temps il fait et quelles activités tu fais. (40 mots minimum)_");
P("**Bài mẫu:** _Coucou Lina ! Je suis en colo à Đà Lạt, à la montagne. Il fait frais et il pleut un peu le soir. Le matin, on fait de la randonnée et l'après-midi, je joue au volley avec mes nouveaux amis. J'adore l'atelier de cuisine ! Je rentre vendredi. Et toi, tu fais quoi ? Bisous, An_");
H3("Đề 2 [TP]");
P("_Vous voulez aller à un concert samedi soir. Vous écrivez un message à une amie française, Pauline, pour l'inviter. Vous parlez du concert (musique, heure, lieu, prix) et vous proposez un rendez-vous. (40 mots minimum)_");
P("**Bài mẫu:** _Salut Pauline ! Tu es libre samedi soir ? Il y a un concert de rock au théâtre de la ville. Il commence à 20 h et la place coûte 12 euros. Je sais que tu aimes beaucoup la musique. Tu veux venir avec moi ? On peut se retrouver devant le théâtre à 19 h 30. À bientôt ! Long_");
H3("Đề 2 [JR]");
P("_Ton ami français, Jules, t'invite à jouer au foot dimanche matin. Tu ne peux pas venir. Tu réponds à Jules : tu remercies, tu expliques pourquoi tu ne peux pas venir et tu proposes une autre activité. (40 mots minimum)_");
P("**Bài mẫu:** _Salut Jules ! Merci pour ton invitation, c'est très gentil. Désolée, je ne peux pas venir dimanche matin : je dois aller chez mes grands-parents. Mais je suis libre samedi après-midi. On peut faire du vélo ou aller à la piscine s'il fait beau. Tu préfères quoi ? À bientôt ! Chi_");
H3("Đề 3 [TP]");
P("_Vous cherchez un partenaire pour faire du sport. Vous écrivez un message sur le site de votre quartier. Vous vous présentez, vous parlez de vos goûts et vous dites quand vous êtes libre. (40 mots minimum)_");
P("**Bài mẫu:** _Bonjour à tous ! Je m'appelle Quang, j'ai trente ans et j'habite près du parc. J'adore le sport : je joue au badminton et je fais de la course à pied. Je cherche une personne sympa pour jouer avec moi. Je suis libre le mardi soir et le dimanche matin. Je ne suis pas très fort, mais je m'amuse ! À bientôt, Quang_");
H3("Đề 3 [JR]");
P("_Tu as un nouveau correspondant français, Noah. Tu écris un message à Noah : tu te présentes, tu parles de tes loisirs et de tes goûts et tu poses deux questions. (40 mots minimum)_");
P("**Bài mẫu:** _Salut Noah ! Je m'appelle Khôi, j'ai treize ans et j'habite à Huế. J'adore les jeux vidéo et je joue au basket deux fois par semaine. J'aime aussi dessiner, mais je n'aime pas beaucoup lire. Quand il pleut, je regarde des dessins animés. Et toi, est-ce que tu fais du sport ? Quelle est ta musique préférée ? À bientôt ! Khôi_");

H2("7.2 Trọng tâm 2: Production orale phần 2 (échange d'informations)");
NOTE("Format:", "Bạn rút **6 thẻ**, mỗi thẻ có một từ và dấu hỏi, ví dụ _Sport ?_. Bạn đặt cho giám khảo **một câu hỏi** với mỗi thẻ, rồi nghe câu trả lời. Phần này kéo dài khoảng 2 phút, chuẩn bị trong 10 phút chung với phần 3.");
H3("Biến một từ thành câu hỏi: 3 bước");
EX("", null, [
  "**Chọn động từ hợp với từ trên thẻ:** _sport_ đi với _faire_, _film_ đi với _regarder_, _vacances_ đi với _partir en_.",
  "**Chọn từ để hỏi:** có hay không thì _est-ce que_; muốn hỏi sâu hơn thì _où, quand, avec qui, quel_.",
  "**Nói cả câu với « vous »**, lên giọng ở cuối câu có hay không, và nhìn giám khảo.",
]);
H3("Thẻ và câu hỏi mẫu");
T(["Thẻ", "Câu hỏi được", "Câu hỏi hay hơn"], [
  ["Sport ?", "Vous faites du sport ?", "Quel sport est-ce que vous faites ?"],
  ["Télévision ?", "Vous regardez la télévision ?", "Qu'est-ce que vous regardez à la télévision ?"],
  ["Livre ?", "Vous aimez lire ?", "Quel est votre livre préféré ?"],
  ["Été ?", "Vous aimez l'été ?", "Qu'est-ce que vous faites en été ?"],
  ["Amis ?", "Vous avez beaucoup d'amis ?", "Qu'est-ce que vous faites avec vos amis ?"],
  ["Dimanche ?", "Vous travaillez le dimanche ?", "Qu'est-ce que vous faites le dimanche ?"],
], W3);
H3("Bẫy thường gặp");
T(["Bẫy", "Vì sao mất điểm", "Cách sửa"], [
  ["Đọc lại thẻ: « Sport ? »", "Không có động từ, chưa phải câu hỏi", "Est-ce que vous faites du sport ?"],
  ["Mọi thẻ đều hỏi « Vous aimez... ? »", "Câu hỏi không đa dạng", "Đổi sang quel, où, quand, avec qui"],
  ["Dùng « tu » với giám khảo", "Không đúng phép lịch sự", "Luôn dùng vous"],
  ["Hỏi xong không nghe trả lời", "Đây là cuộc trao đổi", "Đáp ngắn: Ah, moi aussi ! / C'est intéressant !"],
], W3);
P("Không hiểu câu trả lời thì nói: _Pardon, vous pouvez répéter, s'il vous plaît ?_");

// ================= 8. ÔN LẠI =================
H1("8. Ôn lại Chủ đề 1 đến 6");
EX("Bài ÔL1. Tổng hợp", "Choisissez ou complétez.", [
  "Nous ___ (être) vietnamiens.", "Elle habite ___ (en / au) France.", "Vous ___ (s'appeler) comment ?", "J'ai soixante-dix ans : ___ ans (en chiffres).",
  "C'est l'ami ___ (de / du) mon frère.", "Ma tante est très ___ (gentil).", "Ils ___ (se lever) à 6 h.", "Le film commence ___ (à / en) 20 h.",
  "Je ne mange pas ___ viande.", "Je voudrais un kilo ___ pommes.", "Il y a ___ (du / de la) confiture sur la table.", "Nous ___ (vouloir) deux cafés.",
  "Je vais ___ (au / à la) piscine.", "La banque est à côté ___ (de la / du) poste.", "___ (Prendre, vous) la première rue à droite.", "Elle vient ___ (du / de la) Canada.",
  "Le chat est ___ (sous / sous de) la chaise.", "Il n'y a pas ___ balcon.", "J'aime ___ (ce / cet / cette) appartement.", "Les murs sont ___ (blanc).",
]);
A("ÔL1", "1. sommes • 2. en • 3. vous appelez • 4. 70 • 5. de • 6. gentille • 7. se lèvent • 8. à • 9. de • 10. de • 11. de la • 12. voulons • 13. à la • 14. de la • 15. Prenez • 16. du • 17. sous • 18. de • 19. cet • 20. blancs");

// ================= 9. KIỂM TRA =================
BR();
H1("9. Bài kiểm tra cuối chủ đề (25 điểm, 25 phút)");
H2("A. Nghe (6 điểm)");
P("[AUDIO: CD7-TEST-01] Nghe 2 lần.");
EX("", "Répondez.", ["Qui téléphone ? A. Une amie  B. Le club de sport  C. Un professeur de musique  (1 point)", "Le cours est quel jour ? (1 point)", "Le cours commence à quelle heure ? (1 point)", "Quel est le tarif pour un mois ? (2 points)", "Qu'est-ce qu'il faut apporter ? A. Une bouteille d'eau  B. Un ballon  C. Un parapluie  (1 point)"]);
NOTE("Bản chép lời:", "Bonjour monsieur Lê, c'est le club Tonic Sport. Votre cours de badminton est le jeudi. Il commence à 18 h 30, dans la salle 2. Le tarif est de 35 euros par mois. Apportez une bouteille d'eau et des chaussures de sport. Merci et à jeudi !");
H2("B. Từ vựng và ngữ pháp (9 điểm)");
EX("", "Complétez.", ["Je joue ___ (au / du) tennis le samedi.", "Elle joue ___ (de la / à la) guitare.", "Nous ne faisons pas ___ ski.", "J'aime ___ (nager / nage).", "Tu ___ (savoir) faire du vélo ?", "Prends ton parapluie, il ___ (pleuvoir) !", "___ (Il fait / Il y a) du vent ce matin.", "___ (Quel / Quelle) est votre saison préférée ?", "Je n'aime pas la pluie. Moi non ___ ."]);
H2("C. Đọc (5 điểm)");
P("_Salut Bình ! Je suis à Chamonix, à la montagne, avec mon cousin. Il neige tous les jours et il fait moins 5 degrés ! Le matin, je prends un cours de ski avec un professeur très drôle. C'est difficile, mais j'adore ! Mon cousin ne skie pas : il préfère la patinoire. Le soir, nous jouons aux échecs près du feu. Je rentre le 3 janvier. À bientôt ! Maxime_");
EX("", "Répondez.", ["Avec qui est Maxime ? (1 point)", "Quel temps fait-il ? (1 point)", "Quel sport apprend Maxime ? (1 point)", "Que font-ils le soir ? (1 point)", "Maxime rentre quel jour ? (1 point)"]);
H2("D. Viết (5 điểm)");
P("_Vous écrivez un message à un(e) ami(e) pour proposer une activité ce week-end : quelle activité, quand, où, et pourquoi vous aimez cette activité. (40 mots minimum)_");
P("Chấm:");
["có lời chào, lời kết, đủ 40 từ (1 đ)", "nói được hoạt động, ngày giờ, chỗ hẹn, lý do (2 đ)", "jouer à, faire de, aimer, động từ nguyên mẫu đúng (1,5 đ)", "từ nối và chính tả (0,5 đ)"].forEach(x => B(x));
A("Bài kiểm tra", "A. 1 B • 2 le jeudi • 3 à 18 h 30 • 4 35 euros • 5 A. B. 1 au • 2 de la • 3 de • 4 nager • 5 sais • 6 pleut • 7 Il y a • 8 Quelle • 9 plus. C. 1 avec son cousin • 2 il neige, il fait moins 5 degrés • 3 le ski • 4 ils jouent aux échecs • 5 le 3 janvier. D. Theo thang chấm.");

// ================= 10. TỰ ĐÁNH GIÁ =================
H1("10. Tự đánh giá");
T(["Je peux...", "Tốt", "Tạm được", "Chưa"], [
  ["... nói mình chơi môn gì, chơi nhạc cụ gì (jouer à, jouer de, faire de)", "", "", ""],
  ["... nói mình thích, không thích gì và vì sao", "", "", ""],
  ["... đồng ý bằng moi aussi, moi non plus", "", "", ""],
  ["... nói mình biết, có thể, phải làm gì (savoir, pouvoir, devoir)", "", "", ""],
  ["... nói thời tiết hôm nay và làm gì khi trời mưa, trời đẹp", "", "", ""],
  ["... rủ bạn đi chơi, nhận lời, từ chối lịch sự kèm lý do", "", "", ""],
  ["... hỏi người khác về sở thích với 6 từ để hỏi khác nhau", "", "", ""],
  ["... biến một từ trên thẻ thành câu hỏi có động từ", "", "", ""],
  ["... viết tin nhắn hoặc bưu thiếp từ 40 từ", "", "", ""],
  ["... phân biệt [ø] với [œ], đọc đúng -il, -ill", "", "", ""],
], W4);

// ================= 11. FICHE MÉMO =================
H1("11. Phiếu tổng kết (Fiche mémo)");
T(["Mục", "Ghi nhớ"], [["Tổng kết", "Xem bản trực tuyến (docCd7.js, tomTat)"]], W2);

// ================= 12. ĐÁP ÁN =================
BR();
H1("12. Đáp án");
Object.entries(ANS).forEach(([k, v]) => { H3(k); P(v); });

// ================= 13. PHỤ LỤC =================
H1("13. Phụ lục giáo viên");
H2("13.1 Danh sách audio cần thu âm");
T(["Mã", "Nội dung", "Vị trí"], [
  ["CD7-VOC-01", "10 câu về hoạt động, thời tiết", "TV2"], ["CD7-PHON-01", "10 từ [ø] / [œ]", "NA1"], ["CD7-PHON-02", "10 từ [j] / [l]", "NA2"], ["CD7-PHON-03", "dictée", "5.3"],
  ["CD7-TEST-01", "Tin nhắn thoại bài kiểm tra", "9 A"], ["(tùy chọn)", "4 hội thoại mục 4", "4.1 đến 4.4"],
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
