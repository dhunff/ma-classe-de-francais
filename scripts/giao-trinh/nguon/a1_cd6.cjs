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
kids.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 200 }, children: [new TextRun({ text: "Chủ đề 6. Le logement (Nhà ở)", bold: true, size: 30, color: "2E6DB4" })] }));
kids.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 300 }, children: [new TextRun({ text: "Dùng cho DELF A1 tout public [TP] và DELF A1 Junior [JR]", italics: true })] }));
H1("0. Tổng quan chủ đề");
T(["Mục", "Nội dung"], [
  ["Mục tiêu giao tiếp", "Nói mình ở loại nhà nào, tầng mấy, có mấy phòng • tả căn nhà, căn phòng và đồ đạc • nói đồ vật ở đâu • hỏi thông tin để thuê nhà [TP] • giới thiệu phòng ngủ của mình [JR] • đọc rao vặt, quảng cáo • viết tin nhắn giới thiệu nhà mới"],
  ["Mục tiêu ngôn ngữ", "Giới từ vị trí sur, sous, dans, devant, derrière • il y a + mạo từ • tính từ màu sắc và hợp giống • tính từ chỉ định ce, cet, cette, ces • câu hỏi où, combien de, à quel étage • âm [e] / [ɛ] • âm [ʒ] / [ʃ]"],
  ["Kỹ năng DELF trọng tâm", "Compréhension des écrits: rao vặt (petite annonce), quảng cáo (publicité)"],
  ["Kỹ năng phụ", "Production écrite bài 2: tin nhắn từ 40 từ giới thiệu nhà mới, phòng mới"],
  ["Thời lượng gợi ý", "6 buổi x 90 phút"],
], W2);
NOTE("Ghi chú về format:", "Đề Đọc DELF A1 dùng các tài liệu ngắn đời thường, trong đó hay có rao vặt và quảng cáo. Câu hỏi là trắc nghiệm hoặc trả lời ngắn. Mục 7.1 luyện dạng này, mục 7.2 luyện bài viết tin nhắn.");

// ================= 1. KHỞI ĐỘNG =================
H1("1. Khởi động");
H2("1.1 Nhà của Emma");
P("[HÌNH: mặt cắt một ngôi nhà hai tầng ở Pháp: tầng trệt có cuisine, salon, toilettes; tầng một có hai chambres và salle de bains; phía sau là jardin, bên cạnh là garage]");
P("Nhìn hình, trả lời bằng tiếng Việt hoặc tiếng Pháp.");
EX("", null, ["Nhà của Emma có mấy tầng?", "Em nhận ra những phòng nào? Đọc tên bằng tiếng Pháp nếu biết.", "Nhà này khác nhà em ở điểm nào?"]);
H2("1.2 Nhà ở Việt Nam và ở Pháp");
T(["", "Ở Việt Nam (thường gặp)", "Ở Pháp (thường gặp)"], [
  ["Cách gọi tầng", "Miền Bắc: tầng 1 là tầng sát đất. Miền Nam: tầng trệt, rồi lầu 1", "Le rez-de-chaussée là tầng sát đất, le premier étage là tầng ngay trên"],
  ["Đếm phòng", "Đếm phòng ngủ", "Đếm « pièces »: phòng khách và phòng ngủ, không tính bếp, phòng tắm, nhà vệ sinh"],
  ["Nhà vệ sinh", "Thường chung với phòng tắm", "Nhiều nhà tách riêng: les toilettes và la salle de bains"],
], W3);
P("Câu hỏi thảo luận: Em thích ở nhà riêng hay căn hộ? Vì sao?");
H2("1.3 Kiểm tra đầu vào");
EX("", "Chọn đáp án đúng.", [
  "On dort dans la ___ . A. cuisine  B. chambre  C. salle de bains",
  "Le chat est ___ la table (ở dưới). A. sur  B. dans  C. sous",
  "Il y a ___ canapé dans le salon. A. un  B. une  C. des",
  "Une table ___ . A. blanc  B. blancs  C. blanche",
  "___ appartement est très clair. A. Ce  B. Cet  C. Cette",
  "Il y a combien ___ pièces ? A. de  B. des  C. les",
  "J'habite ___ troisième étage. A. en  B. à la  C. au",
  "Un logement avec une seule pièce : A. un studio  B. un immeuble  C. un étage",
  "« À louer » veut dire : A. Để bán  B. Cho thuê  C. Đã có người ở",
  "Il n'y a pas ___ ascenseur. A. un  B. de  C. d'",
]);
A("Kiểm tra đầu vào", "1 B • 2 C • 3 A • 4 C • 5 B • 6 A • 7 C • 8 A • 9 B • 10 C. Từ 8 câu đúng: học nhanh mục 2, tập trung mục 3.3, 3.4 và mục 7.");

// ================= 2. TỪ VỰNG =================
BR();
H1("2. Từ vựng");
NOTE("Cách ghi:", "Danh từ luôn học kèm mạo từ (le, la, l', les) để nhớ giống. Từ chỉ dùng cho một đối tượng có dấu [TP] hoặc [JR].");
H2("2.1 Loại nhà ở");
T(["Từ", "Nghĩa", "Ví dụ"], [
  ["le logement", "chỗ ở, nhà ở", "Je cherche un logement près de la gare."],
  ["la maison", "ngôi nhà", "Ma maison a deux étages."],
  ["l'appartement (m)", "căn hộ", "Nous habitons dans un appartement."],
  ["le studio", "căn hộ một phòng", "Elle loue un studio au centre-ville."],
  ["l'immeuble (m)", "toà nhà nhiều căn hộ", "Il y a dix appartements dans l'immeuble."],
  ["la résidence", "khu nhà ở, ký túc xá", "Il habite dans une résidence étudiante."],
  ["l'étage (m)", "tầng", "J'habite au deuxième étage."],
  ["le rez-de-chaussée", "tầng trệt", "La cuisine est au rez-de-chaussée."],
  ["l'ascenseur (m)", "thang máy", "L'ascenseur est en panne."],
  ["l'escalier (m)", "cầu thang", "Je monte par l'escalier."],
  ["le balcon", "ban công", "Il y a des fleurs sur le balcon."],
  ["la terrasse", "sân thượng, sân hiên", "On dîne sur la terrasse."],
  ["le jardin", "vườn", "Les enfants jouent dans le jardin."],
  ["le garage", "nhà để xe", "La voiture est dans le garage."],
  ["la porte", "cửa ra vào", "Ferme la porte, s'il te plaît."],
  ["la fenêtre", "cửa sổ", "J'ouvre la fenêtre le matin."],
  ["la clé", "chìa khoá", "Où est ma clé ?"],
  ["le voisin, la voisine", "hàng xóm", "Ma voisine est très gentille."],
], W3);
H2("2.2 Các phòng trong nhà");
T(["Từ", "Nghĩa", "Ví dụ"], [
  ["la pièce", "phòng (nói chung)", "C'est un appartement de trois pièces."],
  ["l'entrée (f)", "lối vào, sảnh", "Mes chaussures sont dans l'entrée."],
  ["le salon", "phòng khách", "On regarde la télé dans le salon."],
  ["la salle à manger", "phòng ăn", "La salle à manger est à côté du salon."],
  ["la cuisine", "bếp", "Je prépare le dîner dans la cuisine."],
  ["la chambre", "phòng ngủ", "Il y a deux lits dans la chambre."],
  ["la salle de bains", "phòng tắm", "Je me lave dans la salle de bains."],
  ["les toilettes (f)", "nhà vệ sinh", "Les toilettes sont au fond du couloir."],
  ["le couloir", "hành lang", "Le couloir est très long."],
  ["le bureau", "phòng làm việc", "Mon père travaille dans le bureau."],
  ["la cave", "tầng hầm", "Le vélo est dans la cave."],
  ["le mur", "bức tường", "Les murs sont blancs."],
  ["le sol", "sàn nhà", "Le chat dort sur le sol."],
], W3);
NOTE("Chú ý:", "**la chambre** chỉ là phòng NGỦ. Phòng nói chung là **la pièce**. Phòng học là **la salle de classe**. Người Pháp nói _un trois-pièces_: một phòng khách và hai phòng ngủ, không tính bếp và phòng tắm.");
H2("2.3 Đồ đạc trong phòng khách và phòng ngủ");
T(["Từ", "Nghĩa", "Ví dụ"], [
  ["le meuble", "đồ nội thất", "Je voudrais acheter des meubles."],
  ["le lit", "giường", "Mon lit est très confortable."],
  ["la table", "cái bàn", "La table est au milieu de la pièce."],
  ["la table basse", "bàn thấp, bàn trà", "Les magazines sont sur la table basse."],
  ["la chaise", "ghế tựa", "Il y a six chaises autour de la table."],
  ["le canapé", "ghế sofa", "Le chien dort sur le canapé."],
  ["le fauteuil", "ghế bành", "Papi lit dans son fauteuil."],
  ["le bureau", "bàn làm việc", "Mon ordinateur est sur le bureau."],
  ["l'armoire (f)", "tủ quần áo", "Mes chemises sont dans l'armoire."],
  ["la commode", "tủ ngăn kéo", "La commode est à côté du lit."],
  ["le tiroir", "ngăn kéo", "Les clés sont dans le tiroir."],
  ["l'étagère (f)", "kệ, giá", "Il y a des livres sur l'étagère."],
  ["la bibliothèque", "tủ sách", "Cette bibliothèque est pleine de livres."],
  ["la table de nuit", "tủ đầu giường", "Le réveil est sur la table de nuit."],
  ["la lampe", "đèn", "J'allume la lampe le soir."],
  ["le tapis", "tấm thảm", "Le tapis est sous la table."],
  ["le rideau, les rideaux", "rèm cửa", "Les rideaux sont verts."],
  ["le miroir", "gương", "Le miroir est derrière la porte."],
  ["le tableau", "bức tranh", "Il y a un tableau sur le mur."],
  ["l'horloge (f)", "đồng hồ treo tường", "L'horloge est au-dessus de la porte."],
  ["la télévision (la télé)", "ti vi", "La télé est devant le canapé."],
  ["le coussin", "gối tựa", "Il y a trois coussins sur le canapé."],
  ["l'oreiller (m)", "gối nằm", "L'oreiller est sur le lit."],
  ["la couverture", "chăn", "Il fait froid, je prends une couverture."],
  ["la plante", "cây cảnh", "La plante est près de la fenêtre."],
], W3);
H2("2.4 Đồ dùng trong bếp và phòng tắm");
T(["Từ", "Nghĩa", "Ví dụ"], [
  ["le réfrigérateur (le frigo)", "tủ lạnh", "Le lait est dans le frigo."],
  ["le congélateur", "tủ đông", "La glace est dans le congélateur."],
  ["la cuisinière", "bếp nấu", "La casserole est sur la cuisinière."],
  ["le four", "lò nướng", "Le gâteau est dans le four."],
  ["le micro-ondes", "lò vi sóng", "Le micro-ondes est à côté du four."],
  ["l'évier (m)", "bồn rửa bát", "Les verres sont dans l'évier."],
  ["le lave-vaisselle", "máy rửa bát", "Nous n'avons pas de lave-vaisselle."],
  ["la machine à laver", "máy giặt", "La machine à laver est dans la salle de bains."],
  ["le placard", "tủ âm tường, tủ bếp", "Le café est dans le placard."],
  ["la cafetière", "máy pha cà phê", "La cafetière est sur la table."],
  ["la bouilloire", "ấm đun nước", "Je fais du thé avec la bouilloire."],
  ["la poubelle", "thùng rác", "La poubelle est sous l'évier."],
  ["l'assiette (f)", "cái đĩa", "Mets quatre assiettes sur la table."],
  ["le verre", "cái cốc, cái ly", "Je voudrais un verre d'eau."],
  ["la tasse", "tách, chén", "Une tasse de café, s'il vous plaît."],
  ["le couteau", "con dao", "Je coupe le pain avec un couteau."],
  ["la fourchette", "cái nĩa", "La fourchette est à gauche de l'assiette."],
  ["la cuillère", "cái thìa", "Je mange la soupe avec une cuillère."],
  ["la casserole", "cái nồi", "L'eau est dans la casserole."],
  ["la poêle", "cái chảo", "Je fais une omelette dans la poêle."],
  ["le lavabo", "bồn rửa mặt", "Le savon est sur le lavabo."],
  ["la douche", "vòi sen, buồng tắm đứng", "Je prends une douche le matin."],
  ["la baignoire", "bồn tắm", "Il n'y a pas de baignoire."],
  ["la serviette", "khăn tắm", "Les serviettes sont dans l'armoire."],
  ["le savon", "xà phòng", "Il n'y a plus de savon."],
], W3);
H2("2.5 Màu sắc");
T(["Giống đực", "Giống cái", "Nghĩa", "Ví dụ"], [
  ["blanc", "blanche", "trắng", "La porte est blanche."],
  ["noir", "noire", "đen", "J'ai une chaise noire."],
  ["gris", "grise", "xám", "Le canapé est gris."],
  ["bleu", "bleue", "xanh dương", "Ma chambre est bleue."],
  ["vert", "verte", "xanh lá", "La plante est verte."],
  ["violet", "violette", "tím", "C'est une couverture violette."],
  ["rouge", "rouge", "đỏ", "Le tapis est rouge."],
  ["jaune", "jaune", "vàng", "Le mur de la cuisine est jaune."],
  ["rose", "rose", "hồng", "Elle a une lampe rose."],
  ["beige", "beige", "be", "Les rideaux sont beiges."],
  ["marron", "marron", "nâu", "La table est marron."],
  ["orange", "orange", "cam", "J'aime cette chaise orange."],
], W4);
P("Hỏi màu: _C'est de quelle couleur ?_ (Cái đó màu gì?). Trả lời: _C'est bleu._ Nói đậm nhạt: thêm **clair** (nhạt) hoặc **foncé** (đậm): _bleu clair, vert foncé_.");
H2("2.6 Tính từ miêu tả nhà");
T(["Giống đực", "Giống cái", "Nghĩa", "Ví dụ"], [
  ["grand", "grande", "rộng, lớn", "La cuisine est grande."],
  ["petit", "petite", "nhỏ", "C'est un petit studio."],
  ["clair", "claire", "sáng", "Le salon est clair."],
  ["sombre", "sombre", "tối", "Le couloir est sombre."],
  ["lumineux", "lumineuse", "nhiều ánh sáng", "La chambre est lumineuse."],
  ["calme", "calme", "yên tĩnh", "La rue est très calme."],
  ["bruyant", "bruyante", "ồn ào", "Ce quartier est bruyant."],
  ["moderne", "moderne", "hiện đại", "Ils ont une cuisine moderne."],
  ["ancien", "ancienne", "cũ, cổ", "C'est une maison ancienne."],
  ["neuf", "neuve", "mới tinh", "Le frigo est neuf."],
  ["beau", "belle", "đẹp", "Quelle belle terrasse !"],
  ["confortable", "confortable", "thoải mái", "Ce fauteuil est confortable."],
  ["agréable", "agréable", "dễ chịu", "Le jardin est agréable."],
  ["propre", "propre", "sạch", "La salle de bains est propre."],
  ["sale", "sale", "bẩn", "Le tapis est sale."],
  ["meublé", "meublée", "có sẵn đồ đạc", "Je cherche un studio meublé."],
  ["vide", "vide", "trống", "L'appartement est vide."],
  ["cher", "chère", "đắt", "Cette maison est chère."],
], W4);
H2("2.7 Thuê nhà [TP]");
T(["Từ", "Nghĩa", "Ví dụ"], [
  ["louer", "thuê, cho thuê", "Je loue un appartement à Nantes."],
  ["à louer", "cho thuê", "Studio à louer, centre-ville."],
  ["à vendre", "để bán", "Cette maison est à vendre."],
  ["le loyer", "tiền thuê nhà", "Le loyer est de 600 euros par mois."],
  ["les charges (f)", "phí dịch vụ (nước, dọn dẹp...)", "Les charges sont comprises."],
  ["la caution", "tiền đặt cọc", "La caution est d'un mois de loyer."],
  ["la petite annonce", "tin rao vặt", "Je lis les petites annonces sur Internet."],
  ["l'agence immobilière (f)", "công ty môi giới nhà đất", "L'agence immobilière ouvre à 9 h."],
  ["le, la propriétaire", "chủ nhà", "La propriétaire habite au premier étage."],
  ["le, la locataire", "người thuê nhà", "Le nouveau locataire arrive samedi."],
  ["le, la colocataire", "người ở ghép", "Je cherche un colocataire."],
  ["la surface", "diện tích", "La surface est de 40 mètres carrés."],
  ["visiter", "đi xem nhà", "Je peux visiter l'appartement demain ?"],
  ["libre", "còn trống", "Le studio est libre le 1er mai."],
  ["déménager", "chuyển nhà", "Nous déménageons en juin."],
], W3);
P("Chữ viết tắt hay gặp trong rao vặt:");
T(["Viết tắt", "Viết đủ", "Nghĩa"], [
  ["T2, T3", "deux pièces, trois pièces", "căn hộ 2 phòng, 3 phòng (không tính bếp, phòng tắm)"],
  ["40 m²", "quarante mètres carrés", "diện tích 40 mét vuông"],
  ["cc", "charges comprises", "đã gồm phí dịch vụ"],
  ["ch.", "chambre", "phòng ngủ"],
  ["sdb", "salle de bains", "phòng tắm"],
  ["3e ét.", "troisième étage", "tầng ba (kiểu Pháp)"],
  ["asc.", "ascenseur", "thang máy"],
  ["Tél.", "téléphone", "điện thoại"],
], W3);
H2("2.8 Phòng ngủ của tôi [JR]");
T(["Từ", "Nghĩa", "Ví dụ"], [
  ["le poster", "tấm áp phích", "J'ai un poster de foot sur le mur."],
  ["l'ordinateur (m)", "máy vi tính", "Mon ordinateur est sur mon bureau."],
  ["la console (de jeux)", "máy chơi game", "La console est sous la télé."],
  ["le réveil", "đồng hồ báo thức", "Mon réveil sonne à 6 h 30."],
  ["la couette", "chăn bông", "Ma couette est bleue."],
  ["le pouf", "ghế lười", "Je lis sur mon pouf."],
  ["la peluche", "thú nhồi bông", "Ma petite sœur a dix peluches."],
  ["les lits superposés (m)", "giường tầng", "Mon frère et moi, nous avons des lits superposés."],
  ["la corbeille", "sọt rác", "La corbeille est à côté du bureau."],
  ["partager", "dùng chung, ở chung", "Je partage ma chambre avec mon frère."],
  ["ranger", "dọn, xếp gọn", "Le samedi, je range ma chambre."],
  ["faire son lit", "dọn giường", "Je fais mon lit tous les matins."],
  ["décorer", "trang trí", "Je décore ma chambre avec des photos."],
  ["en désordre", "bừa bộn", "Ma chambre est toujours en désordre !"],
  ["bien rangé(e)", "gọn gàng", "Ta chambre est bien rangée."],
], W3);
H2("2.9 Đồ vật trong lớp học");
T(["Từ", "Nghĩa", "Ví dụ"], [
  ["la salle de classe", "phòng học", "La salle de classe est au premier étage."],
  ["le tableau", "cái bảng", "Le professeur écrit au tableau."],
  ["le livre", "quyển sách", "Ouvrez votre livre page 12."],
  ["le cahier", "quyển vở", "J'écris la leçon dans mon cahier."],
  ["le classeur", "bìa hồ sơ, cặp kẹp giấy", "Mes exercices sont dans le classeur."],
  ["la feuille", "tờ giấy", "Prenez une feuille, s'il vous plaît."],
  ["le stylo", "bút mực, bút bi", "Tu as un stylo bleu ?"],
  ["le crayon", "bút chì", "Je dessine avec un crayon."],
  ["le feutre", "bút dạ", "Le feutre rouge ne marche plus."],
  ["la gomme", "cục tẩy", "La gomme est dans ma trousse."],
  ["la règle", "cái thước", "J'ai besoin d'une règle."],
  ["les ciseaux (m)", "cái kéo", "Les ciseaux sont sur la table."],
  ["la colle", "keo dán", "Il n'y a plus de colle."],
  ["la trousse", "hộp bút", "Ma trousse est verte."],
  ["le sac (à dos)", "ba lô", "Mon sac est sous la chaise."],
  ["le dictionnaire", "từ điển", "Le dictionnaire est sur l'étagère."],
], W3);
H2("2.10 Bài tập từ vựng");
EX("Bài TV1. Nhìn hình, chọn từ (Bậc 1)", "[HÌNH: 10 hình nhỏ đánh số: 1. giường; 2. ghế sofa; 3. bàn; 4. ghế tựa; 5. đèn; 6. tủ quần áo; 7. gương; 8. ti vi; 9. ghế bành; 10. cây cảnh] Choisissez le bon mot.", [
  "Image 1 : A. le livre  B. le lit  C. le tapis",
  "Image 2 : A. le canapé  B. le bureau  C. la chaise",
  "Image 3 : A. la lampe  B. l'étagère  C. la table",
  "Image 4 : A. la commode  B. la chaise  C. le fauteuil",
  "Image 5 : A. la lampe  B. la plante  C. le coussin",
  "Image 6 : A. l'oreiller  B. le miroir  C. l'armoire",
  "Image 7 : A. le tiroir  B. le miroir  C. le rideau",
  "Image 8 : A. la télévision  B. le tableau  C. l'horloge",
  "Image 9 : A. la chaise  B. le lit  C. le fauteuil",
  "Image 10 : A. la table  B. la plante  C. la lampe",
]);
A("TV1", "1 B • 2 A • 3 C • 4 B • 5 A • 6 C • 7 B • 8 A • 9 C • 10 B");
EX("Bài TV2. Nghe và chọn (Bậc 1)", "[AUDIO: CD6-VOC-01] Écoutez et choisissez le mot entendu.", [
  "A. la chambre  B. la chaise", "A. le tapis  B. le tableau", "A. le lit  B. le livre", "A. la cuisine  B. la cuillère", "A. l'étage  B. l'étagère",
  "A. le couloir  B. le tiroir", "A. la douche  B. la porte", "A. le four  B. le fauteuil", "A. la clé  B. la cave", "A. blanc  B. blanche",
]);
NOTE("Bản chép lời:", "1. La chambre est grande. • 2. J'aime ce tableau. • 3. Le chat est sur le lit. • 4. Maman est dans la cuisine. • 5. Les livres sont sur l'étagère. • 6. Le couloir est sombre. • 7. La douche est neuve. • 8. Le fauteuil est rouge. • 9. Où est la clé ? • 10. La porte est blanche.");
A("TV2", "1 A • 2 B • 3 A • 4 A • 5 B • 6 A • 7 A • 8 B • 9 A • 10 B");
EX("Bài TV3. Phòng nào? (Bậc 1)", "Complétez avec : la cuisine, la chambre, la salle de bains, le salon, la salle à manger, le garage, le jardin, l'entrée, le bureau, la cave.", [
  "On dort dans ___ .", "On prépare les repas dans ___ .", "On se lave dans ___ .", "On regarde la télé sur le canapé, dans ___ .", "On dîne avec toute la famille dans ___ .",
  "La voiture est dans ___ .", "Les fleurs et les arbres sont dans ___ .", "On enlève ses chaussures dans ___ , près de la porte.", "On travaille sur l'ordinateur dans ___ .", "Le vin est sous la maison, dans ___ .",
]);
A("TV3", "1. la chambre • 2. la cuisine • 3. la salle de bains • 4. le salon • 5. la salle à manger • 6. le garage • 7. le jardin • 8. l'entrée • 9. le bureau • 10. la cave");
EX("Bài TV4. Màu gì? (Bậc 1)", "Choisissez la bonne couleur.", [
  "La neige est : A. blanche  B. noire  C. verte", "Le citron est : A. bleu  B. jaune  C. gris", "La tomate est : A. violette  B. marron  C. rouge", "L'herbe est : A. verte  B. rose  C. orange",
  "La nuit, le ciel est : A. jaune  B. noir  C. beige", "Le chocolat au lait est : A. marron  B. bleu  C. vert", "La carotte est : A. grise  B. blanche  C. orange", "Quand il fait beau, le ciel est : A. rose  B. bleu  C. marron",
]);
A("TV4", "1 A • 2 B • 3 C • 4 A • 5 B • 6 A • 7 C • 8 B");
EX("Bài TV5. Từ trái nghĩa (Bậc 2)", "Écrivez le contraire avec : grande, sombre, bruyant, moderne, sale, vide, petite, belle.", [
  "La cuisine n'est pas petite, elle est ___ .", "Le couloir n'est pas clair, il est ___ .", "Ce quartier n'est pas calme, il est ___ .", "La maison n'est pas ancienne, elle est ___ .",
  "Le tapis n'est pas propre, il est ___ .", "Le studio n'est pas meublé, il est ___ .", "La chambre n'est pas grande, elle est ___ .", "La terrasse n'est pas laide, elle est ___ .",
]);
A("TV5", "1. grande • 2. sombre • 3. bruyant • 4. moderne • 5. sale • 6. vide • 7. petite • 8. belle");
EX("Bài TV6. Tìm từ lạc nhóm (Bậc 1)", "Trouvez l'intrus et dites pourquoi.", [
  "le couteau • la fourchette • la cuillère • le savon", "la douche • la baignoire • le four • le lavabo", "le frigo • la serviette • le congélateur • le micro-ondes", "la tasse • le verre • l'assiette • la poubelle",
  "la casserole • la poêle • le lavabo • la bouilloire", "la machine à laver • le lave-vaisselle • la cafetière • la cuillère", "l'évier • la baignoire • le placard • le lavabo", "le savon • la serviette • la douche • la fourchette",
]);
A("TV6", "1. le savon (không dùng để ăn) • 2. le four (không ở phòng tắm) • 3. la serviette (không phải đồ điện) • 4. la poubelle (không dùng để ăn uống) • 5. le lavabo (không dùng để nấu) • 6. la cuillère (không phải máy) • 7. le placard (không có nước) • 8. la fourchette (không ở phòng tắm)");
EX("Bài TV7. [TP] Đọc chữ viết tắt trong rao vặt (Bậc 2)", "Choisissez le bon sens.", [
  "T3 : A. trois pièces  B. trois étages  C. trois lits", "45 m² : A. le prix  B. l'étage  C. la surface", "620 € cc : A. caution comprise  B. charges comprises  C. cuisine comprise", "sdb : A. salle de bains  B. salon de bureau  C. sol de bois",
  "2e ét. asc. : A. deux étages et un escalier  B. deuxième étage avec ascenseur  C. deux ascenseurs", "2 ch. : A. deux chaises  B. deux chats  C. deux chambres", "À louer : A. để bán  B. cho thuê  C. cần mua", "Libre le 1er juin : A. miễn phí ngày 1/6  B. mở cửa ngày 1/6  C. trống từ ngày 1/6",
]);
A("TV7", "1 A • 2 C • 3 B • 4 A • 5 B • 6 C • 7 B • 8 C");
EX("Bài TV8. [JR] Phòng của Léo (Bậc 2)", "Complétez avec : posters, partage, range, réveil, console, lit, désordre, ordinateur.", [
  "Je ___ ma chambre avec mon petit frère.", "Sur le mur, il y a des ___ de basket.", "Le matin, le ___ sonne à 7 h.", "Je fais mon ___ avant le petit-déjeuner.",
  "Je joue avec ma ___ le week-end.", "Je fais mes devoirs sur l'___ .", "Oh là là ! Ta chambre est en ___ !", "Le samedi, je ___ mes affaires.",
]);
A("TV8", "1. partage • 2. posters • 3. réveil • 4. lit • 5. console • 6. ordinateur • 7. désordre • 8. range");
EX("Bài TV9. Trong lớp học (Bậc 1)", "Choisissez le bon objet.", [
  "Le professeur écrit au : A. tableau  B. tapis  C. tiroir", "Je dessine avec : A. une gomme  B. un crayon  C. une feuille", "Pour couper le papier, je prends : A. la règle  B. la colle  C. les ciseaux", "Pour mesurer, je prends : A. la règle  B. la trousse  C. le feutre",
  "Mes stylos sont dans : A. le tableau  B. ma trousse  C. la gomme", "Je cherche un mot dans : A. le dictionnaire  B. le classeur  C. la colle", "J'efface avec : A. un stylo  B. un cahier  C. une gomme", "Mes livres et mes cahiers sont dans : A. la règle  B. mon sac  C. la feuille",
]);
A("TV9", "1 A • 2 B • 3 C • 4 A • 5 B • 6 A • 7 C • 8 B");
EX("Bài TV10. Nhà nào, chỗ nào? (Bậc 1)", "Choisissez.", [
  "Un logement avec une seule pièce : A. un studio  B. une maison  C. un immeuble", "Un bâtiment avec beaucoup d'appartements : A. un garage  B. un immeuble  C. une terrasse", "Pour monter au sixième étage sans fatigue : A. l'escalier  B. le balcon  C. l'ascenseur", "L'étage au niveau de la rue : A. le rez-de-chaussée  B. le premier étage  C. la cave",
  "On ouvre la porte avec : A. une fenêtre  B. une clé  C. un voisin", "Il habite à côté de chez moi, c'est mon : A. voisin  B. étage  C. logement", "La voiture est dans : A. le balcon  B. l'ascenseur  C. le garage", "Pour avoir de l'air, on ouvre : A. la clé  B. la fenêtre  C. l'escalier",
]);
A("TV10", "1 A • 2 B • 3 C • 4 A • 5 B • 6 A • 7 C • 8 B");
EX("Bài TV11. Nhà của em (Bậc 4)", "Écrivez 6 phrases sur votre logement : le type de logement, l'étage, les pièces, un meuble, une couleur, un adjectif.", ["___"]);
A("TV11", "Bài mẫu: J'habite dans un appartement moderne, au troisième étage. Il y a quatre pièces : un salon et trois chambres. La cuisine est petite, mais elle est claire. Dans le salon, il y a un grand canapé gris. Ma chambre est bleue. J'aime mon appartement parce qu'il est calme.");

// ================= 3. NGỮ PHÁP =================
BR();
H1("3. Ngữ pháp");
// ---- 3.1
H2("3.1 Giới từ vị trí");
H3("a) Văn bản dẫn nhập: où est mon téléphone ?");
P("_Ce matin, Hugo est en retard et il cherche son téléphone. Il regarde sur le bureau : il y a un livre et une lampe, mais pas de téléphone. Il regarde sous le lit : il y a seulement le chat ! Il ouvre l'armoire : dans l'armoire, il y a des chemises et des pulls. Il va dans le salon. Devant la télé, il y a la console. Derrière le canapé, il y a un vieux coussin. Sa mère arrive et demande : « Qu'est-ce que tu cherches ? » « Mon téléphone ! » « Mais Hugo, il est dans ta main ! »_");
H3("b) Quan sát");
EX("", "", ["Tìm năm từ chỉ vị trí trong bài: sur, sous…", "Sau các từ này có « de » không?", "« Sur le bureau » và « sous le lit » khác nhau thế nào?"]);
H3("c) Quy tắc");
T(["Giới từ", "Nghĩa", "Ví dụ"], [
  ["sur", "trên (chạm vào mặt trên)", "Le livre est sur la table."],
  ["sous", "dưới", "Le chat est sous le lit."],
  ["dans", "trong", "Les chemises sont dans l'armoire."],
  ["devant", "phía trước", "La table basse est devant le canapé."],
  ["derrière", "phía sau", "Le jardin est derrière la maison."],
  ["entre... et...", "ở giữa... và...", "La lampe est entre le lit et la fenêtre."],
  ["contre", "sát, dựa vào", "Le lit est contre le mur."],
  ["à côté de", "bên cạnh", "La commode est à côté du lit."],
  ["au-dessus de", "phía trên (không chạm)", "L'horloge est au-dessus de la porte."],
  ["au-dessous de", "phía dưới (không chạm)", "Le salon est au-dessous de ma chambre."],
], W3);
B("**sur, sous, dans, devant, derrière, entre, contre** đi thẳng với danh từ, KHÔNG có de: _sous **la** table_.");
B("**à côté de, au-dessus de, au-dessous de** có **de**, nên nhớ gộp: _à côté **du** lit_, _au-dessus **des** chaises_ (ôn Chủ đề 5).");
B("Đồ treo hoặc dán trên tường: dùng **sur** hoặc **au**: _un poster **sur** le mur_, _un tableau **au** mur_.");
B("Trong phòng, trong nhà: **dans**: _dans la cuisine, dans le salon_. Ở nhà nói chung: _**à** la maison_.");
H3("d) Ví dụ");
["Mes clés sont sur la table.", "Le tapis est sous la table basse.", "Le lait est dans le frigo.", "Il y a un vélo devant la porte.", "La poubelle est derrière la porte.", "Le bureau est entre l'armoire et la fenêtre.", "Le miroir est au-dessus du lavabo.", "La chaise est à côté du bureau."].forEach(x => B("_" + x + "_"));
H3("e) Người Việt hay sai");
T(["Câu sai", "Câu đúng", "Giải thích"], [
  ["Le chat est sous de la table.", "Le chat est sous la table.", "sous không có de"],
  ["Le livre est dans la table.", "Le livre est sur la table.", "Trên mặt bàn: sur. Dans là ở bên trong"],
  ["La lampe est à côté le lit.", "La lampe est à côté du lit.", "à côté de + le = du"],
  ["Les clés est dans le tiroir.", "Les clés sont dans le tiroir.", "Chủ ngữ số nhiều: sont"],
  ["Je suis dans la maison ce soir.", "Je suis à la maison ce soir.", "Ở nhà: à la maison"],
], W3);
H3("f) Bài tập");
EX("Bài NP1.1 (Bậc 1) Chọn giới từ", "Choisissez.", ["Le lait est (dans / sur) ___ le frigo.", "Le chien dort (sous / sous de) ___ la table.", "Les livres sont (sur / dans) ___ le bureau, à côté de la lampe.", "La voiture est (dans / sur) ___ le garage.", "Le jardin est (derrière / derrière de) ___ la maison.", "La table basse est (devant / devant du) ___ le canapé.", "La chaise est (à côté du / à côté le) ___ lit.", "L'horloge est (au-dessus de / au-dessus) ___ la porte.", "Le lit est (contre / contre de) ___ le mur.", "La lampe est (entre / dans) ___ le lit et l'armoire."]);
A("NP1.1", "1. dans • 2. sous • 3. sur • 4. dans • 5. derrière • 6. devant • 7. à côté du • 8. au-dessus de • 9. contre • 10. entre");
EX("Bài NP1.2 (Bậc 2) Phòng của Chloé", "Lisez la description et complétez avec : sur, sous, dans, devant, derrière, entre, à côté du, au-dessus de. La chambre de Chloé : son lit est à gauche, son armoire est à droite, le bureau est au milieu. Un ordinateur est posé en haut du bureau. Le chat est en bas, à l'abri du lit. Les robes sont rangées à l'intérieur de l'armoire. La chaise est de ce côté du bureau, face à l'ordinateur. Un parapluie est caché de l'autre côté de la porte. Une horloge est accrochée au mur, plus haut que la porte. La corbeille est tout près du bureau, à droite.", ["Le bureau est ___ le lit et l'armoire.", "L'ordinateur est ___ le bureau.", "Le chat est ___ le lit.", "Les robes sont ___ l'armoire.", "La chaise est ___ le bureau.", "Le parapluie est ___ la porte.", "Chloé dort ___ son lit.", "L'oreiller est ___ le lit.", "L'horloge est ___ la porte.", "La corbeille est ___ bureau."]);
A("NP1.2", "1. entre • 2. sur • 3. sous • 4. dans • 5. devant • 6. derrière • 7. dans • 8. sur • 9. au-dessus de • 10. à côté du");
EX("Bài NP1.3 (Bậc 3) Nói ngược lại", "Transformez avec le contraire : sur ↔ sous, devant ↔ derrière, au-dessus de ↔ au-dessous de.", ["Le sac est sur la chaise. → Le sac est ___ la chaise.", "La console est sous la télé. → La console est ___ la télé.", "Le vélo est devant la porte. → Le vélo est ___ la porte.", "Le coussin est derrière le canapé. → Le coussin est ___ le canapé.", "Le chat est sous la couverture. → Le chat est ___ la couverture.", "Ma chambre est au-dessus de la cuisine. → Ma chambre est ___ la cuisine.", "Le garage est derrière la maison. → Le garage est ___ la maison.", "Les chaussures sont sur le tapis. → Les chaussures sont ___ le tapis.", "La plante est devant la fenêtre. → La plante est ___ la fenêtre.", "Le bureau est au-dessous du salon. → Le bureau est ___ salon."]);
A("NP1.3", "1. sous • 2. sur • 3. derrière • 4. devant • 5. sur • 6. au-dessous de / en dessous de • 7. devant • 8. sous • 9. derrière • 10. au-dessus du");
EX("Bài NP1.4 (Bậc 4) Căn phòng của em", "Écrivez 6 phrases pour dire où sont les objets dans votre chambre ou votre salon. Utilisez 5 prépositions différentes.", ["___"]);
A("NP1.4", "Bài mẫu: Mon lit est contre le mur. Mon bureau est devant la fenêtre. Sur le bureau, il y a un ordinateur et une lampe. Mes livres sont sur l'étagère. Mon sac est sous la chaise. Mes vêtements sont dans l'armoire, à côté du lit.");

// ---- 3.2
H2("3.2 Il y a + mạo từ");
H3("a) Văn bản dẫn nhập: l'appartement de Linh");
P("_Bonjour ! Je m'appelle Linh et j'habite à Toulouse. Voici mon appartement. Dans le salon, il y a un canapé, une table basse et des plantes. Le canapé est gris et les plantes sont devant la fenêtre. Dans la cuisine, il y a un frigo, un four et un micro-ondes, mais il n'y a pas de lave-vaisselle. Dans la chambre, il y a un grand lit et une armoire. L'armoire est très ancienne. Il n'y a pas d'ascenseur dans l'immeuble, mais il y a une cave. Et chez vous, qu'est-ce qu'il y a ?_");
H3("b) Quan sát");
EX("", "", ["Sau « il y a » là un, une, des hay le, la, les?", "Câu sau nói về đúng chiếc ghế đó thì dùng mạo từ nào: « ___ canapé est gris »?", "Sau « il n'y a pas », un, une, des đổi thành gì?"]);
H3("c) Quy tắc");
T(["Trường hợp", "Mẫu", "Ví dụ"], [
  ["Giới thiệu đồ vật lần đầu", "il y a + un, une, des", "Il y a un canapé. Il y a des chaises."],
  ["Nói tiếp về đồ vật đó", "le, la, l', les", "Le canapé est gris. Les chaises sont neuves."],
  ["Phủ định", "il n'y a pas de (d')", "Il n'y a pas de balcon. Il n'y a pas d'ascenseur."],
  ["Đếm số lượng", "il y a + số", "Il y a deux chambres."],
  ["Hỏi có hay không", "Est-ce qu'il y a... ?", "Est-ce qu'il y a un garage ?"],
  ["Hỏi có những gì", "Qu'est-ce qu'il y a... ?", "Qu'est-ce qu'il y a dans la cuisine ?"],
], W3);
B("**il y a** không đổi theo số ít hay số nhiều: _il y a **un** lit, il y a **trois** lits_.");
B("Mở đầu bằng nơi chốn cho câu tự nhiên: _**Dans le salon**, il y a une table._");
B("Trước tính từ đứng trước danh từ số nhiều, **des** thành **de**: _il y a **de** grandes fenêtres_. Ở A1 chỉ cần nhận ra dạng này.");
H3("d) Ví dụ");
["Il y a une lampe sur la table de nuit.", "Dans la cuisine, il y a des placards blancs.", "Il n'y a pas de baignoire, il y a une douche.", "Est-ce qu'il y a un jardin ?", "Il y a quatre pièces dans cet appartement.", "Il y a un balcon. Le balcon est petit.", "Qu'est-ce qu'il y a dans ta chambre ?", "Il n'y a pas d'armoire dans l'entrée."].forEach(x => B("_" + x + "_"));
H3("e) Người Việt hay sai");
T(["Câu sai", "Câu đúng", "Giải thích"], [
  ["Dans le salon a un canapé.", "Dans le salon, il y a un canapé.", "Phải đủ il y a, không dịch từng chữ « có »"],
  ["Il y a le lit dans la chambre.", "Il y a un lit dans la chambre.", "Nói lần đầu: un, une, des"],
  ["Il n'y a pas un balcon.", "Il n'y a pas de balcon.", "Sau pas: de"],
  ["Ils y ont deux chambres.", "Il y a deux chambres.", "il y a không chia số nhiều"],
  ["Il y a table et chaise.", "Il y a une table et une chaise.", "Danh từ luôn có mạo từ"],
], W3);
H3("f) Bài tập");
EX("Bài NP2.1 (Bậc 1) Chọn mạo từ", "Choisissez.", ["Il y a (un / une / le) ___ armoire dans la chambre.", "Il y a (un / une / des) ___ tapis dans le salon.", "Il y a (un / une / des) ___ chaises dans la cuisine.", "Il n'y a pas (de / un / le) ___ balcon.", "Il n'y a pas (d' / de / une) ___ ascenseur.", "Il y a un jardin. (Le / Un / Des) ___ jardin est très beau.", "Il y a une terrasse. (La / Une / Des) ___ terrasse est grande.", "Est-ce qu'il y a (un / la / de) ___ garage ?", "Il y a (des / une / de) ___ plantes devant la fenêtre.", "Il y a des livres. (Les / Des / Un) ___ livres sont sur l'étagère."]);
A("NP2.1", "1. une • 2. un • 3. des • 4. de • 5. d' • 6. Le • 7. La • 8. un • 9. des • 10. Les");
EX("Bài NP2.2 (Bậc 2) Điền mạo từ", "Complétez avec : un, une, des, de, d', le, la, les.", ["Dans ma chambre, il y a ___ lit.", "Dans la salle de bains, il y a ___ douche.", "Sur le lit, il y a ___ coussins.", "Il n'y a pas ___ four dans le studio.", "Il n'y a pas ___ étagère dans le bureau.", "Il y a une table. ___ table est ronde.", "Il y a un fauteuil. ___ fauteuil est rouge.", "Il y a des rideaux. ___ rideaux sont verts.", "Dans le garage, il y a ___ voiture.", "Il n'y a pas ___ toilettes au premier étage."]);
A("NP2.2", "1. un • 2. une • 3. des • 4. de • 5. d' • 6. La • 7. Le • 8. Les • 9. une • 10. de");
EX("Bài NP2.3 (Bậc 3) Viết ở phủ định", "Mettez à la forme négative.", ["Il y a un jardin. → Il n'y a pas ___ .", "Il y a une cave. → Il n'y a pas ___ .", "Il y a un ascenseur. → Il n'y a pas ___ .", "Il y a des rideaux. → Il n'y a pas ___ .", "Il y a une horloge. → Il n'y a pas ___ .", "Il y a un miroir. → Il n'y a pas ___ .", "Il y a des étagères. → Il n'y a pas ___ .", "Il y a une baignoire. → Il n'y a pas ___ .", "Il y a un évier. → Il n'y a pas ___ .", "Il y a des chaises. → Il n'y a pas ___ ."]);
A("NP2.3", "1. de jardin • 2. de cave • 3. d'ascenseur • 4. de rideaux • 5. d'horloge • 6. de miroir • 7. d'étagères • 8. de baignoire • 9. d'évier • 10. de chaises");
EX("Bài NP2.4 (Bậc 4) Có gì, không có gì?", "Écrivez 6 phrases sur votre cuisine : 4 phrases avec « il y a », 2 phrases avec « il n'y a pas ».", ["___"]);
A("NP2.4", "Bài mẫu: Dans ma cuisine, il y a un frigo et une cuisinière. Il y a une table et quatre chaises. Les chaises sont blanches. Il y a des assiettes dans le placard. Il n'y a pas de four. Il n'y a pas de lave-vaisselle.");

// ---- 3.3
H2("3.3 Tính từ màu sắc và hợp giống");
H3("a) Văn bản dẫn nhập: une chambre toute neuve");
P("_Aujourd'hui, Manon décore sa nouvelle chambre avec son père. Les murs sont blancs et la porte est blanche aussi. Manon choisit des rideaux verts et une couverture verte. Son bureau est noir, sa chaise est noire. Son père apporte une vieille lampe orange et deux coussins orange. « Papa, j'aime bien les coussins, mais l'armoire marron, non ! » « D'accord, on peint l'armoire. De quelle couleur ? » « Bleu clair ! » Maintenant, Manon a une belle armoire bleue. Sa chambre est petite, claire et très jolie._");
H3("b) Quan sát");
EX("", "", ["So sánh « les murs sont blancs » và « la porte est blanche ». Từ chỉ màu đổi thế nào?", "« Une lampe orange », « deux coussins orange »: từ orange có đổi không?", "Từ chỉ màu đứng trước hay sau danh từ? Còn « petite », « belle », « vieille »?"]);
H3("c) Quy tắc");
T(["", "Giống đực", "Giống cái", "Số nhiều"], [
  ["Thêm -e, -s", "noir, bleu, vert, gris", "noire, bleue, verte, grise", "noirs, noires, bleus, vertes"],
  ["Tận cùng -e: giống nhau", "rouge, jaune, rose, beige", "rouge, jaune, rose, beige", "rouges, jaunes, roses, beiges"],
  ["Dạng đặc biệt", "blanc, violet", "blanche, violette", "blancs, blanches, violets, violettes"],
  ["Không đổi", "marron, orange", "marron, orange", "marron, orange"],
  ["Có clair, foncé: không đổi", "bleu clair, vert foncé", "bleu clair, vert foncé", "bleu clair, vert foncé"],
], W4);
B("Từ chỉ màu luôn đứng **SAU** danh từ: _une table **noire**, des murs **blancs**_.");
B("**grand, petit, beau, joli, vieux, nouveau** đứng **TRƯỚC** danh từ (ôn Chủ đề 2): _une **petite** table noire_.");
B("**gris** đã có s: số nhiều giống đực không thêm s: _un canapé gris, deux canapés gris_.");
B("**marron** và **orange** gốc là tên quả (hạt dẻ, cam) nên không đổi: _des chaises **orange**_.");
H3("d) Ví dụ");
["J'ai un canapé gris et une lampe grise.", "Les chaises de la cuisine sont vertes.", "Elle achète une armoire blanche.", "Nous avons un petit tapis rouge.", "Ses rideaux sont violets.", "Il y a deux fauteuils marron dans le salon.", "Ma porte est bleu foncé.", "Les murs du couloir sont jaunes."].forEach(x => B("_" + x + "_"));
H3("e) Người Việt hay sai");
T(["Câu sai", "Câu đúng", "Giải thích"], [
  ["une noire table", "une table noire", "Màu đứng sau danh từ"],
  ["La porte est blanc.", "La porte est blanche.", "blanc, giống cái: blanche"],
  ["des chaises oranges", "des chaises orange", "orange không đổi"],
  ["Les murs sont bleu.", "Les murs sont bleus.", "Danh từ số nhiều: thêm s"],
  ["une couverture bleue claire", "une couverture bleu clair", "Có clair, foncé thì không đổi"],
], W3);
H3("f) Bài tập");
EX("Bài NP3.1 (Bậc 1) Chọn dạng đúng", "Choisissez.", ["La table est (noire / noir / noirs) ___ .", "Les murs sont (blancs / blanc / blanches) ___ .", "J'ai une lampe (verte / vert / verts) ___ .", "Il y a deux chaises (bleues / bleus / bleue) ___ .", "Le canapé est (gris / grise / grises) ___ .", "Ma porte est (blanche / blanc / blancs) ___ .", "Elle a des rideaux (violets / violet / violette) ___ .", "J'aime ces coussins (orange / oranges) ___ .", "Le tapis est (rouge / rouges) ___ .", "Mon armoire est (marron / marronne / marrons) ___ ."]);
A("NP3.1", "1. noire • 2. blancs • 3. verte • 4. bleues • 5. gris • 6. blanche • 7. violets • 8. orange • 9. rouge • 10. marron");
EX("Bài NP3.2 (Bậc 2) Hợp giống và số", "Mettez l'adjectif à la bonne forme.", ["une chaise ___ (blanc)", "des murs ___ (gris)", "une couette ___ (bleu)", "des portes ___ (vert)", "une plante ___ (vert)", "des fauteuils ___ (noir)", "une serviette ___ (violet)", "des tables ___ (marron)", "des assiettes ___ (jaune)", "des lampes ___ (blanc)"]);
A("NP3.2", "1. blanche • 2. gris • 3. bleue • 4. vertes • 5. verte • 6. noirs • 7. violette • 8. marron • 9. jaunes • 10. blanches");
EX("Bài NP3.3 (Bậc 3) Đổi danh từ", "Remplacez le nom et accordez l'adjectif.", ["un tapis noir → une table ___", "un mur blanc → une porte ___", "une chaise verte → un fauteuil ___", "un canapé gris → une couverture ___", "une lampe bleue → des rideaux ___", "un coussin violet → une couette ___", "une tasse rouge → des tasses ___", "un sac orange → des sacs ___", "un stylo bleu → une trousse ___", "une armoire blanche → des placards ___"]);
A("NP3.3", "1. noire • 2. blanche • 3. vert • 4. grise • 5. bleus • 6. violette • 7. rouges • 8. orange • 9. bleue • 10. blancs");
EX("Bài NP3.4 (Bậc 4) Trang trí một căn phòng", "Vous décorez une pièce. Écrivez 6 phrases avec 5 meubles ou objets et 5 couleurs.", ["___"]);
A("NP3.4", "Bài mẫu: Dans mon salon, les murs sont blancs. Je mets un canapé gris et deux coussins jaunes. Devant le canapé, il y a une petite table noire. Les rideaux sont verts. Sur le sol, il y a un tapis bleu clair. J'aime beaucoup mon salon !");

// ---- 3.4
H2("3.4 Tính từ chỉ định ce, cet, cette, ces");
H3("a) Văn bản dẫn nhập: au magasin de meubles");
DLG([
  "**Sofia :** Regarde ce canapé ! Il est super confortable.",
  "**Malik :** Oui, mais il est cher. Et cette table, tu aimes ?",
  "**Sofia :** Elle est trop grande pour notre salon. Je préfère cette petite table ronde.",
  "**Malik :** D'accord. On prend aussi cette étagère ?",
  "**Sofia :** Non, mais cet oreiller est super, et cette armoire aussi.",
  "**Malik :** Et ces chaises ? Elles coûtent 25 euros.",
  "**Sofia :** Ces chaises rouges ? Parfait pour la cuisine !",
  "**Malik :** Bon, on prend cette table, cette armoire et ces quatre chaises.",
]);
H3("b) Quan sát");
EX("", "", ["Tìm các danh từ đi với ce, cette, ces. Khi nào dùng từ nào?", "Vì sao nói « cet oreiller » mà không nói « ce oreiller »?", "« Cette armoire »: armoire bắt đầu bằng nguyên âm, sao vẫn là cette?"]);
H3("c) Quy tắc");
T(["Từ", "Dùng với", "Ví dụ"], [
  ["ce", "danh từ giống đực số ít, bắt đầu bằng phụ âm", "ce lit, ce studio"],
  ["cet", "danh từ giống đực số ít, bắt đầu bằng nguyên âm hoặc h câm", "cet appartement, cet immeuble, cet hôtel"],
  ["cette", "danh từ giống cái số ít (mọi trường hợp)", "cette chambre, cette armoire"],
  ["ces", "danh từ số nhiều, cả hai giống", "ces meubles, ces chaises"],
], W3);
B("Nghĩa: « này, đó, ấy ». Từ chỉ định thay chỗ mạo từ: _**cette** table_, không nói « la cette table ».");
B("**cet** và **cette** đọc giống nhau: [sɛt].");
B("Chữ quyết định là chữ đứng NGAY SAU: _**cet** appartement_ nhưng _**ce** grand appartement_.");
B("Với thời gian: _**ce** matin, **cet** après-midi, **ce** soir, **cette** semaine_ (sáng nay, chiều nay, tối nay, tuần này).");
H3("d) Ví dụ");
["Ce fauteuil est très confortable.", "J'adore cette cuisine moderne.", "Cet immeuble est ancien.", "Ces rideaux sont trop longs.", "Vous louez cet appartement ?", "Cette maison est à vendre.", "Je visite un studio cet après-midi.", "Ces voisins sont très bruyants."].forEach(x => B("_" + x + "_"));
H3("e) Người Việt hay sai");
T(["Câu sai", "Câu đúng", "Giải thích"], [
  ["ce appartement", "cet appartement", "Giống đực, trước nguyên âm: cet"],
  ["cet armoire", "cette armoire", "armoire giống cái: cette"],
  ["la cette chambre", "cette chambre", "Không dùng thêm mạo từ"],
  ["cettes chaises", "ces chaises", "Số nhiều chỉ có ces"],
  ["cet grand immeuble", "ce grand immeuble", "Xét chữ đứng ngay sau"],
], W3);
H3("f) Bài tập");
EX("Bài NP4.1 (Bậc 1) Chọn ce, cet, cette, ces", "Choisissez.", ["(Ce / Cet / Cette) ___ canapé est neuf.", "(Cet / Ce / Cette) ___ appartement est calme.", "(Cette / Ce / Cet) ___ lampe est jolie.", "(Ces / Cette / Ce) ___ meubles sont anciens.", "(Cette / Cet / Ce) ___ étagère est pratique.", "(Ce / Cet / Ces) ___ tapis est trop petit.", "(Cet / Ce / Ces) ___ immeuble a six étages.", "(Ces / Cet / Cette) ___ chaises sont vertes.", "(Ce / Cet / Cette) ___ grand appartement est cher.", "(Cette / Cet / Ces) ___ cuisine est moderne."]);
A("NP4.1", "1. Ce • 2. Cet • 3. Cette • 4. Ces • 5. Cette • 6. Ce • 7. Cet • 8. Ces • 9. Ce • 10. Cette");
EX("Bài NP4.2 (Bậc 2) Điền ce, cet, cette, ces", "Complétez.", ["J'aime beaucoup ___ maison.", "___ ascenseur est en panne.", "Tu connais ___ voisins ?", "___ studio est à louer.", "On visite l'appartement ___ après-midi.", "___ petite chambre est pour toi.", "Combien coûtent ___ coussins ?", "___ soir, on dîne sur la terrasse.", "___ horloge est très ancienne.", "___ oreiller est trop dur."]);
A("NP4.2", "1. cette • 2. Cet • 3. ces • 4. Ce • 5. cet • 6. Cette • 7. ces • 8. Ce • 9. Cette • 10. Cet");
EX("Bài NP4.3 (Bậc 3) Số ít sang số nhiều và ngược lại", "Transformez : du singulier au pluriel, ou du pluriel au singulier.", ["ce meuble → ___ meubles", "cette fenêtre → ___ fenêtres", "cet immeuble → ___ immeubles", "ces lits → ___ lit", "ces armoires → ___ armoire", "ces escaliers → ___ escalier", "ces portes → ___ porte", "cet étage → ___ étages", "ces rideaux → ___ rideau", "ces assiettes → ___ assiette"]);
A("NP4.3", "1. ces • 2. ces • 3. ces • 4. ce • 5. cette • 6. cet • 7. cette • 8. ces • 9. ce • 10. cette");
EX("Bài NP4.4 (Bậc 4) Ở cửa hàng nội thất", "Vous êtes dans un magasin de meubles. Écrivez 6 phrases avec ce, cet, cette ou ces pour donner votre avis.", ["___"]);
A("NP4.4", "Bài mẫu: J'aime ce canapé bleu, il est très confortable. Cette table est trop petite pour ma cuisine. Ces chaises sont belles, mais elles sont chères. Cet oreiller est parfait. Cette armoire est trop grande. Je prends ces deux lampes !");

// ---- 3.5
H2("3.5 Hỏi où, combien de và số tầng");
H3("a) Văn bản dẫn nhập: une nouvelle voisine");
DLG([
  "**Mme Roche :** Bonjour ! Vous êtes la nouvelle voisine ? Vous habitez à quel étage ?",
  "**Thu :** Bonjour madame. J'habite au quatrième étage, avec mon mari.",
  "**Mme Roche :** Ah, moi, j'habite au premier. Il y a combien de pièces chez vous ?",
  "**Thu :** Trois pièces : un salon et deux chambres.",
  "**Mme Roche :** C'est bien. Et votre ancien logement, il est où ?",
  "**Thu :** À Lille. C'est un studio, au rez-de-chaussée.",
  "**Mme Roche :** Alors, bienvenue ! Vous cherchez quelque chose ?",
  "**Thu :** Oui, où sont les poubelles, s'il vous plaît ?",
  "**Mme Roche :** Dans la cour, derrière l'immeuble.",
]);
H3("b) Quan sát");
EX("", "", ["Muốn hỏi ở tầng mấy, bà Roche hỏi thế nào?", "Sau « combien » có từ nào trước danh từ « pièces »? Danh từ ở số ít hay số nhiều?", "« Où sont les poubelles ? »: vì sao là sont mà không phải est?"]);
H3("c) Quy tắc");
T(["Hỏi gì", "Câu hỏi", "Trả lời"], [
  ["ở đâu (người)", "Tu habites où ? / Où est-ce que tu habites ?", "J'habite à Lyon, rue Pasteur."],
  ["ở đâu (một vật)", "Où est la clé ?", "Elle est dans l'entrée."],
  ["ở đâu (nhiều vật)", "Où sont les toilettes ?", "Elles sont au fond du couloir."],
  ["bao nhiêu phòng", "Il y a combien de pièces ?", "Il y a trois pièces."],
  ["bao nhiêu tiền", "Le loyer est de combien ? / C'est combien par mois ?", "Il est de 550 euros."],
  ["tầng mấy", "C'est à quel étage ?", "C'est au deuxième étage."],
], W3);
T(["Ở Pháp", "Ở miền Bắc Việt Nam", "Ở miền Nam Việt Nam"], [
  ["le rez-de-chaussée", "tầng 1", "tầng trệt"],
  ["le premier étage", "tầng 2", "lầu 1"],
  ["le deuxième étage", "tầng 3", "lầu 2"],
  ["le dernier étage", "tầng trên cùng", "lầu trên cùng"],
], W3);
B("**combien de** + danh từ số nhiều, không có mạo từ: _combien **de** chambres_. Trước nguyên âm: _combien **d'**étages_.");
B("Nói mình ở tầng nào: **au** + số thứ tự + **étage**: _**au** cinquième étage_ (ôn Chủ đề 5). Có thể bỏ étage: _J'habite **au** cinquième._");
B("**où** có dấu huyền là « ở đâu ». **ou** không dấu là « hoặc »: _Tu habites **où** ? À Paris **ou** à Lyon ?_");
H3("d) Ví dụ");
["Où est la salle de bains ?", "Où sont mes chaussures ?", "Il y a combien de fenêtres dans le salon ?", "L'immeuble a combien d'étages ?", "Vous habitez à quel étage ?", "Le bureau est au rez-de-chaussée, à droite.", "Mes grands-parents habitent au dernier étage.", "Le loyer est de combien ?"].forEach(x => B("_" + x + "_"));
H3("e) Người Việt hay sai");
T(["Câu sai", "Câu đúng", "Giải thích"], [
  ["Combien des pièces ?", "Combien de pièces ?", "combien de, không có mạo từ"],
  ["Où est les clés ?", "Où sont les clés ?", "Số nhiều: sont"],
  ["J'habite en troisième étage.", "J'habite au troisième étage.", "Tầng: au"],
  ["Tu habites ou ?", "Tu habites où ?", "où có dấu huyền"],
  ["J'habite au trois étage.", "J'habite au troisième étage.", "Tầng dùng số thứ tự"],
], W3);
H3("f) Bài tập");
EX("Bài NP5.1 (Bậc 1) Chọn từ đúng", "Choisissez.", ["(Où / Ou) ___ est la cuisine ?", "Où (sont / est) ___ les assiettes ?", "Il y a combien (de / des) ___ chambres ?", "L'immeuble a combien (d' / de) ___ étages ?", "J'habite (au / en / à la) ___ deuxième étage.", "Tu préfères une maison (ou / où) ___ un appartement ?", "C'est à (quel / quelle) ___ étage ?", "Où (est / sont) ___ l'ascenseur ?", "Elle habite au (sixième / six) ___ étage.", "Le loyer est de (combien / où) ___ ?"]);
A("NP5.1", "1. Où • 2. sont • 3. de • 4. d' • 5. au • 6. ou • 7. quel • 8. est • 9. sixième • 10. combien");
EX("Bài NP5.2 (Bậc 2) Điền từ để hỏi", "Complétez avec : où, combien de, combien d', à quel, est, sont.", ["Tu habites ___ étage ?", "Il y a ___ salles de bains ?", "L'appartement est ___ ? À Nice ou à Cannes ?", "Où ___ les toilettes ?", "Où ___ ma trousse ?", "Il y a ___ armoires dans la chambre ?", "Vous avez ___ chaises ?", "Où ___ tes parents ? Dans le jardin ?", "Vous habitez ___ ? À la campagne ?", "La chambre est ___ étage ?"]);
A("NP5.2", "1. à quel • 2. combien de • 3. où • 4. sont • 5. est • 6. combien d' • 7. combien de • 8. sont • 9. où • 10. à quel");
EX("Bài NP5.3 (Bậc 3) Tìm câu hỏi", "Complétez la question. La réponse est entre guillemets.", ["J'habite « au troisième étage ». → Tu habites à ___ étage ?", "Il y a « deux » chambres. → Il y a ___ chambres ?", "La clé est « sur la table ». → ___ est la clé ?", "Les verres sont « dans le placard ». → Où ___ les verres ?", "Nous habitons « à Bordeaux ». → Vous habitez ___ ?", "Il y a « quatre » étagères. → Il y a ___ étagères ?", "Le loyer est de « 700 euros ». → Le loyer est de ___ ?", "Le chat est « sous le lit ». → Où ___ le chat ?", "La maison a « cinq » pièces. → La maison a ___ pièces ?", "La salle de bains est « au premier étage ». → La salle de bains est à ___ étage ?"]);
A("NP5.3", "1. quel • 2. combien de • 3. Où • 4. sont • 5. où • 6. combien d' • 7. combien • 8. est • 9. combien de • 10. quel");
EX("Bài NP5.4 (Bậc 4) Hỏi về một căn nhà", "Vous voulez louer une maison pour les vacances. Écrivez 6 questions au propriétaire (où, combien de, à quel étage, est-ce qu'il y a).", ["___"]);
A("NP5.4", "Bài mẫu: Bonjour, où est la maison ? Il y a combien de chambres ? Les chambres sont à quel étage ? Est-ce qu'il y a un jardin ? Où sont les toilettes ? Le prix est de combien par semaine ?");

// ================= 4. GIAO TIẾP =================
BR();
H1("4. Giao tiếp");
dialog("4.1 [TP] Gọi điện hỏi thuê căn hộ", [
  "**M. Petit :** Allô, bonjour !",
  "**Hoa :** Bonjour monsieur. Je vous appelle pour l'annonce de l'appartement, rue des Roses. Il est toujours libre ?",
  "**M. Petit :** Oui, madame. Il est libre le 1er septembre.",
  "**Hoa :** Il y a combien de pièces ?",
  "**M. Petit :** C'est un deux-pièces : il y a un salon et une chambre.",
  "**Hoa :** Il est à quel étage ?",
  "**M. Petit :** Au quatrième étage, avec ascenseur.",
  "**Hoa :** Très bien. Et le loyer est de combien ?",
  "**M. Petit :** 580 euros par mois, charges comprises.",
  "**Hoa :** Est-ce que l'appartement est meublé ?",
  "**M. Petit :** Non, mais la cuisine est équipée : il y a un frigo et un four.",
  "**Hoa :** Je peux visiter cette semaine ?",
  "**M. Petit :** Oui, jeudi à 18 h, ça va ?",
  "**Hoa :** Parfait. À jeudi, monsieur !",
],
  "Ông Petit: A lô, xin chào! • Hoa: Chào ông. Tôi gọi về tin đăng căn hộ ở đường Roses. Căn hộ vẫn còn trống chứ ạ? • Ông Petit: Vâng, thưa cô. Trống từ ngày 1 tháng 9. • Hoa: Có bao nhiêu phòng ạ? • Ông Petit: Đó là căn hai phòng: một phòng khách và một phòng ngủ. • Hoa: Ở tầng mấy ạ? • Ông Petit: Tầng bốn (kiểu Pháp), có thang máy. • Hoa: Tốt quá. Tiền thuê là bao nhiêu ạ? • Ông Petit: 580 euro một tháng, đã gồm phí dịch vụ. • Hoa: Căn hộ có sẵn đồ đạc không ạ? • Ông Petit: Không, nhưng bếp có đủ thiết bị: có tủ lạnh và lò nướng. • Hoa: Tuần này tôi đến xem được không ạ? • Ông Petit: Được, thứ Năm lúc 18 giờ nhé? • Hoa: Tuyệt vời. Hẹn gặp ông thứ Năm!",
  ["L'appartement est libre quand ?", "Il y a combien de pièces ?", "L'appartement est à quel étage ?", "Le loyer est de combien ?", "Hoa visite l'appartement quel jour ?"],
  "HT 4.1", "1. Le 1er septembre. • 2. Deux pièces (un salon et une chambre). • 3. Au quatrième étage. • 4. 580 euros par mois, charges comprises. • 5. Jeudi (à 18 h).");
dialog("4.2 [TP] Đi xem nhà", [
  "**Agent :** Entrez, madame. Voici l'appartement. À droite, vous avez la cuisine.",
  "**Lan :** Elle est petite, mais elle est claire. Il y a un lave-vaisselle ?",
  "**Agent :** Non, il n'y a pas de lave-vaisselle, mais le four est neuf.",
  "**Lan :** D'accord. Et le salon ?",
  "**Agent :** Il est ici, à gauche. Regardez cette grande fenêtre !",
  "**Lan :** Oh, c'est très lumineux ! Et la rue est calme ?",
  "**Agent :** Oui, très calme. Il y a un parc derrière l'immeuble.",
  "**Lan :** Où sont les chambres ?",
  "**Agent :** Au fond du couloir. Il y a deux chambres et une salle de bains.",
  "**Lan :** La salle de bains a une baignoire ?",
  "**Agent :** Non, une douche. Et les toilettes sont séparées.",
  "**Lan :** J'aime beaucoup cet appartement. Je vais en parler avec mon mari.",
  "**Agent :** Bien sûr. Appelez-moi avant samedi.",
],
  "Nhân viên: Mời chị vào. Đây là căn hộ. Bên phải là bếp. • Lan: Bếp nhỏ nhưng sáng. Có máy rửa bát không anh? • Nhân viên: Không, không có máy rửa bát, nhưng lò nướng còn mới. • Lan: Vâng. Còn phòng khách ạ? • Nhân viên: Ở đây, bên trái. Chị nhìn cửa sổ lớn này xem! • Lan: Ồ, sáng quá! Đường có yên tĩnh không anh? • Nhân viên: Có, rất yên tĩnh. Có một công viên phía sau toà nhà. • Lan: Các phòng ngủ ở đâu ạ? • Nhân viên: Ở cuối hành lang. Có hai phòng ngủ và một phòng tắm. • Lan: Phòng tắm có bồn tắm không ạ? • Nhân viên: Không, có vòi sen. Và nhà vệ sinh tách riêng. • Lan: Tôi rất thích căn hộ này. Tôi sẽ bàn với chồng tôi. • Nhân viên: Dĩ nhiên rồi. Chị gọi cho tôi trước thứ Bảy nhé.",
  ["Comment est la cuisine ?", "Qu'est-ce qu'il n'y a pas dans la cuisine ?", "Qu'est-ce qu'il y a derrière l'immeuble ?", "Où sont les chambres ?", "Dans la salle de bains, il y a une douche ou une baignoire ?"],
  "HT 4.2", "1. Elle est petite, mais claire. • 2. Il n'y a pas de lave-vaisselle. • 3. Un parc. • 4. Au fond du couloir. • 5. Une douche.");
dialog("4.3 [JR] Phòng mới của Zoé", [
  "**Zoé :** Salut Nam ! Regarde, c'est ma nouvelle chambre !",
  "**Nam :** Waouh, elle est grande ! Et ces murs verts, c'est super beau.",
  "**Zoé :** Merci ! Mon lit est contre le mur, et mon bureau est devant la fenêtre.",
  "**Nam :** Et qu'est-ce qu'il y a sur ton étagère ?",
  "**Zoé :** Des livres, des photos et ma collection de peluches.",
  "**Nam :** Des peluches ? À treize ans ?",
  "**Zoé :** Oui, et alors ? Toi, tu as bien vingt posters de foot !",
  "**Nam :** C'est vrai. Moi, je partage ma chambre avec mon frère. C'est toujours en désordre.",
  "**Zoé :** Vous avez des lits superposés ?",
  "**Nam :** Oui, je dors en haut et lui, en bas.",
  "**Zoé :** Trop bien ! Et où est ta console ?",
  "**Nam :** Dans le salon. Ma mère ne veut pas de console dans la chambre !",
],
  "Zoé: Chào Nam! Nhìn này, phòng mới của mình đấy! • Nam: Ôi, rộng quá! Với lại tường màu xanh lá này đẹp thật. • Zoé: Cảm ơn! Giường của mình kê sát tường, còn bàn học ở trước cửa sổ. • Nam: Trên kệ của bạn có gì vậy? • Zoé: Sách, ảnh và bộ sưu tập thú nhồi bông của mình. • Nam: Thú nhồi bông á? Mười ba tuổi rồi mà? • Zoé: Ừ, thì sao nào? Bạn cũng có đến hai mươi tấm áp phích bóng đá đấy thôi! • Nam: Đúng thật. Còn mình thì ở chung phòng với anh trai. Lúc nào cũng bừa bộn. • Zoé: Các bạn có giường tầng à? • Nam: Ừ, mình ngủ ở trên, còn anh ấy ở dưới. • Zoé: Thích thế! Thế máy chơi game của bạn ở đâu? • Nam: Ở phòng khách. Mẹ mình không muốn có máy chơi game trong phòng ngủ!",
  ["De quelle couleur sont les murs de la chambre de Zoé ?", "Où est le bureau de Zoé ?", "Qu'est-ce qu'il y a sur l'étagère ?", "Avec qui Nam partage sa chambre ?", "Où est la console de Nam ?"],
  "HT 4.3", "1. Verts. • 2. Devant la fenêtre. • 3. Des livres, des photos et des peluches. • 4. Avec son frère. • 5. Dans le salon.");
dialog("4.4 [JR] Tìm đồ trong lớp học", [
  "**Prof :** Bonjour à tous ! Prenez votre cahier et un stylo bleu, s'il vous plaît.",
  "**An :** Oh non ! Je ne trouve pas ma trousse. Tu as vu ma trousse, Lucas ?",
  "**Lucas :** Elle est de quelle couleur ?",
  "**An :** Elle est rouge et noire.",
  "**Lucas :** Regarde sous ta chaise.",
  "**An :** Non, sous ma chaise, il y a seulement mon sac.",
  "**Lucas :** Et dans ton sac ?",
  "**An :** Il y a mes livres et mon classeur, mais pas de trousse.",
  "**Lucas :** Attends... Il y a une trousse rouge derrière le dictionnaire, sur l'étagère !",
  "**An :** Oui, c'est cette trousse ! Merci, Lucas !",
  "**Prof :** An, Lucas, un problème ?",
  "**An :** Non, madame. Tout va bien, j'ai mon stylo !",
],
  "Cô giáo: Chào cả lớp! Các em lấy vở và một cây bút xanh nhé. • An: Ôi không! Mình không tìm thấy hộp bút. Bạn có thấy hộp bút của mình không, Lucas? • Lucas: Nó màu gì? • An: Màu đỏ và đen. • Lucas: Nhìn dưới ghế của bạn xem. • An: Không, dưới ghế chỉ có ba lô của mình thôi. • Lucas: Thế trong ba lô? • An: Có sách và bìa hồ sơ, nhưng không có hộp bút. • Lucas: Khoan đã... Có một hộp bút đỏ sau quyển từ điển, trên kệ kìa! • An: Đúng rồi, chính là hộp bút này! Cảm ơn Lucas! • Cô giáo: An, Lucas, có chuyện gì vậy? • An: Không ạ, thưa cô. Mọi thứ ổn rồi, em có bút rồi ạ!",
  ["Qu'est-ce qu'An cherche ?", "De quelle couleur est la trousse ?", "Qu'est-ce qu'il y a sous la chaise d'An ?", "Où est la trousse ?", "Le professeur demande de prendre un stylo de quelle couleur ?"],
  "HT 4.4", "1. Sa trousse. • 2. Rouge et noire. • 3. Son sac. • 4. Sur l'étagère, derrière le dictionnaire. • 5. Un stylo bleu.");
H2("4.5 Mẫu câu chức năng");
T(["Chức năng", "Mẫu câu", "Ghi chú"], [
  ["Hỏi loại nhà", "Tu habites dans une maison ou dans un appartement ?", ""],
  ["Nói mình ở đâu", "J'habite dans un appartement, au troisième étage.", ""],
  ["Hỏi số phòng", "Il y a combien de pièces ?", ""],
  ["Tả nhà", "C'est un grand appartement clair et calme.", "Màu và clair, calme đứng sau danh từ"],
  ["Hỏi đồ vật ở đâu", "Où est la clé ? / Où sont mes lunettes ?", ""],
  ["Trả lời vị trí", "Elle est sur la table. / Elles sont dans le tiroir.", ""],
  ["Hỏi màu", "C'est de quelle couleur ?", ""],
  ["Khen nhà", "C'est très joli chez toi ! / J'adore cette cuisine !", ""],
  ["Mời vào nhà", "Entrez, je vous en prie. / Entre, fais comme chez toi !", "Câu sau dùng với bạn bè"],
  ["Giới thiệu nhà", "Voici le salon. Ici, c'est ma chambre.", ""],
  ["Gọi về tin rao vặt", "Bonjour, je vous appelle pour l'annonce.", "Dùng khi thuê nhà"],
  ["Hỏi còn trống không", "L'appartement est toujours libre ?", ""],
  ["Hỏi giá thuê", "Le loyer est de combien ? / Les charges sont comprises ?", ""],
  ["Xin đi xem", "Je peux visiter l'appartement demain ?", ""],
  ["Hẹn giờ xem", "Samedi à 10 h, ça va ?", ""],
  ["Từ chối nhẹ nhàng", "C'est un peu cher pour moi. / Je vais réfléchir.", ""],
], W3);
H2("4.6 Đóng vai");
EX("", null, [
  "**Tình huống 1 (dùng chung). Khoe nhà mới.** Thẻ vai A: bạn vừa chuyển nhà, tả nhà cho bạn qua điện thoại (loại nhà, tầng, số phòng, màu). Thẻ vai B: người bạn, hỏi thêm 3 câu.",
  "**Tình huống 2 [TP]. Hỏi thuê căn hộ.** Thẻ vai A: gọi về tin rao vặt, hỏi số phòng, tầng, giá, đồ đạc, hẹn đi xem. Thẻ vai B: chủ nhà.",
  "**Tình huống 2 [JR]. Ở nhà bạn thư.** Thẻ vai A: bạn vừa tới nhà gia đình Pháp, hỏi phòng ngủ, nhà vệ sinh, chỗ để đồ. Thẻ vai B: bạn thư chỉ nhà.",
  "**Tình huống 3 (dùng chung). Tìm chìa khoá.** Thẻ vai A: bạn không thấy chìa khoá, hỏi từng chỗ với sur, sous, dans, derrière. Thẻ vai B: người giấu chìa khoá, trả lời có hoặc không.",
]);

// ================= 5. NGỮ ÂM =================
H1("5. Ngữ âm và chính tả");
H2("5.1 Âm [e] và [ɛ]");
P("**[e]** (é khép): miệng mở ít, hai mép kéo sang hai bên như đang cười, gần giống « ê » tiếng Việt. **[ɛ]** (è mở): miệng mở rộng hơn, hàm dưới hạ xuống, gần giống « e » tiếng Việt. Người Việt có sẵn cả hai âm này, khó ở chỗ nhìn chữ mà biết đọc âm nào.");
T(["Âm", "Cách viết thường gặp", "Ví dụ"], [
  ["[e]", "é", "le canapé, la télé, l'étage, la clé"],
  ["[e]", "-er cuối động từ và nhiều danh từ", "habiter, louer, l'escalier, le loyer"],
  ["[e]", "-ez, les, des, mes, ces", "chez, vous habitez, les meubles"],
  ["[ɛ]", "è, ê", "la pièce, l'étagère, la fenêtre"],
  ["[ɛ]", "ai, ei", "la maison, la chaise, beige"],
  ["[ɛ]", "e + hai phụ âm, hoặc e + phụ âm đọc lên ở cuối", "la serviette, la fourchette, cette, belle"],
], W3);
P("20 từ luyện: _le canapé, la clé, la télé, l'étage, le loyer, l'escalier, louer, chez, meublé, propriété ; la pièce, l'étagère, la fenêtre, la chaise, la maison, la serviette, la fourchette, la poubelle, l'assiette, beige_.");
T(["[e]", "[ɛ]"], [
  ["les (những)", "lait (sữa)"], ["mes (của tôi)", "mais (nhưng)"], ["ces (này, số nhiều)", "cette (này, giống cái)"], ["fée (cô tiên)", "fait (làm)"], ["thé (trà)", "taie (vỏ gối)"],
  ["des (những)", "dès (ngay từ)"], ["ses (của anh ấy)", "sept (bảy)"], ["pré (đồng cỏ)", "prêt (sẵn sàng)"], ["gré (ý thích)", "grès (đá cát)"], ["nez (mũi)", "naît (sinh ra)"],
], W2);
EX("Bài NA1. Nghe và chọn (Bậc 1)", "[AUDIO: CD6-PHON-01] Écoutez et cochez : [e] ou [ɛ] ?", ["le canapé", "la chaise", "l'étagère", "louer", "la fenêtre", "la clé", "la serviette", "chez", "la pièce", "le loyer"]);
NOTE("Bản chép lời:", "1. canapé • 2. chaise • 3. étagère • 4. louer • 5. fenêtre • 6. clé • 7. serviette • 8. chez • 9. pièce • 10. loyer. Xét âm cuối cùng của từ.");
A("NA1", "1. [e] • 2. [ɛ] • 3. [ɛ] • 4. [e] • 5. [ɛ] • 6. [e] • 7. [ɛ] • 8. [e] • 9. [ɛ] • 10. [e]");
H2("5.2 Âm [ʒ] và [ʃ]");
P("Hai âm này cùng một vị trí: **môi tròn và chìa ra trước**, đầu lưỡi nâng lên gần vòm miệng, không chạm. **[ʃ]** (chữ ch) không rung cổ, chỉ có hơi, gần giống « s » nặng trong « sông » đọc kiểu miền Trung, miền Nam. **[ʒ]** (chữ j, g trước e, i, y) thì **rung cổ họng**: đặt tay lên cổ sẽ thấy rung. Người Việt hay đọc [ʒ] thành « gi » hoặc « d », đọc [ʃ] thành « x » hoặc « ch ».");
T(["Âm", "Cách viết", "Ví dụ"], [
  ["[ʒ]", "j", "le jardin, jaune, joli, je"],
  ["[ʒ]", "g trước e, i, y", "rouge, beige, l'étage, le frigidaire"],
  ["[ʒ]", "ge trước a, o", "nous mangeons, nous rangeons, orangeade"],
  ["[ʃ]", "ch", "la chambre, la chaise, la douche, blanche"],
], W3);
P("20 từ luyện: _le jardin, jaune, joli, rouge, beige, l'étage, l'étagère, ranger, le garage, l'horloge ; la chambre, la chaise, la douche, blanche, chez, cher, le chat, la machine, la fourchette, déménager_.");
NOTE("Chú ý:", "**g** trước **a, o, u** đọc [g]: _le garage_ có hai chữ g, chữ đầu đọc [g], chữ sau đọc [ʒ]. Tập nói cả hai âm: _déménager une machine_.");
T(["[ʒ]", "[ʃ]"], [
  ["joue (má)", "chou (bắp cải)"], ["j'ai (tôi có)", "chez (ở nhà ai)"], ["jarre (cái vại)", "char (xe tăng)"], ["bouge (nhúc nhích)", "bouche (miệng)"], ["cage (lồng)", "cache (giấu)"],
  ["âge (tuổi)", "hache (cái rìu)"], ["gêne (sự ngại)", "chêne (cây sồi)"], ["marge (lề)", "marche (đi bộ)"], ["Serge (tên người)", "cherche (tìm)"], ["jute (sợi đay)", "chute (cú ngã)"],
], W2);
EX("Bài NA2. Nghe và chọn (Bậc 1)", "[AUDIO: CD6-PHON-02] Écoutez et cochez le mot entendu.", ["joue / chou", "j'ai / chez", "bouge / bouche", "cage / cache", "âge / hache", "gêne / chêne", "marge / marche", "jute / chute", "rouge / ruche", "les gens / les champs"]);
NOTE("Bản chép lời:", "1. chou • 2. j'ai • 3. bouche • 4. cage • 5. âge • 6. chêne • 7. marche • 8. chute • 9. rouge • 10. les gens");
A("NA2", "1. chou • 2. j'ai • 3. bouche • 4. cage • 5. âge • 6. chêne • 7. marche • 8. chute • 9. rouge • 10. les gens");
P("5 câu luyện:");
["J'ai une chaise rouge dans ma chambre.", "Chez Julie, il y a un joli jardin.", "La douche est au premier étage.", "Le chat cherche une cachette sous l'étagère.", "Je range la chambre jaune."].forEach(x => B("_" + x + "_"));
H2("5.3 Chính tả: dictée");
P("[AUDIO: CD6-PHON-03] Nghe và viết (đọc 3 lần).");
NOTE("Bản chép lời dictée (53 từ):", "J'habite dans un petit appartement, au troisième étage. Il y a deux pièces : un salon et une chambre. Dans le salon, il y a un canapé rouge et une étagère blanche. Ma chambre est claire et calme. Le lit est devant la fenêtre. J'aime cet appartement parce qu'il est près du jardin.");
P("Điểm cần chú ý khi chữa:");
["_troisième étage_ (è rồi é)", "_deux pièces_ (s)", "_une étagère blanche_ (hợp giống)", "_un canapé rouge_", "_la fenêtre_ (ê)", "_cet appartement_ (cet trước nguyên âm)", "_près du jardin_ (de + le = du)"].forEach(x => B(x));
H2("5.4 Câu đọc nhanh");
B("_Les chaussettes de l'archiduchesse sont-elles sèches ?_ (luyện [ʃ] và [s])");
B("_Je range chaque jour ma jolie chambre jaune._ (luyện [ʒ] và [ʃ])");
B("_Hélène préfère l'étagère beige de sa mère._ (luyện [e] và [ɛ])");

// ================= 6. ĐỌC HIỂU =================
BR();
H1("6. Đọc hiểu theo chủ đề");
H2("6.1 [TP] Nội quy toà nhà");
P("_RÉSIDENCE LES TILLEULS. Informations pour les habitants._");
P("_Bienvenue dans votre immeuble ! La gardienne, Mme Costa, est au rez-de-chaussée, à gauche de l'entrée. Elle est là du lundi au vendredi, de 8 h à 12 h._");
P("_Les poubelles sont dans la cour, derrière l'immeuble : la poubelle jaune pour le papier et le plastique, la poubelle verte pour le verre. Les vélos sont dans le garage à vélos, au sous-sol. Ne laissez pas de vélo dans l'entrée !_");
P("_L'ascenseur est en panne cette semaine. Merci de prendre l'escalier._");
P("_Pas de bruit après 22 h, s'il vous plaît. Fête des voisins : vendredi 29 mai à 19 h, dans le jardin. Apportez un plat ou une boisson !_");
EX("Câu hỏi", "Répondez.", ["Où est la gardienne ?", "La gardienne est là quels jours ?", "La poubelle jaune, c'est pour quoi ?", "Où sont les vélos ?", "Qu'est-ce qui est en panne ?", "Vrai ou faux : on peut faire du bruit à 23 h. Justifiez.", "La fête des voisins est quel jour ?", "Qu'est-ce qu'il faut apporter à la fête ?"]);
A("6.1 [TP]", "1. Au rez-de-chaussée, à gauche de l'entrée. • 2. Du lundi au vendredi. • 3. Pour le papier et le plastique. • 4. Dans le garage à vélos, au sous-sol. • 5. L'ascenseur. • 6. Faux : « Pas de bruit après 22 h ». • 7. Le vendredi 29 mai. • 8. Un plat ou une boisson.");
H2("6.1 [JR] Nội quy phòng ở trại hè");
P("_CENTRE DE VACANCES LE GRAND PIN. Votre chambre._");
P("_Bienvenue ! Vous êtes quatre par chambre. Dans chaque chambre, il y a deux lits superposés, une grande armoire et une table avec quatre chaises. Les douches et les toilettes sont au bout du couloir._");
P("_Le matin, faites votre lit et rangez vos affaires avant 9 h. Mettez vos chaussures sous le lit, pas devant la porte ! Les valises sont dans l'armoire._");
P("_Il est interdit de manger dans les chambres. Les téléphones sont autorisés de 18 h à 20 h._");
P("_Chaque vendredi, la chambre bien rangée gagne une glace pour tout le monde ! Un problème ? L'animatrice, Julie, est dans la chambre 12, au premier étage._");
EX("Câu hỏi", "Répondez.", ["Il y a combien de personnes par chambre ?", "Où sont les douches ?", "Qu'est-ce qu'il faut faire avant 9 h ?", "Où sont les chaussures ?", "Vrai ou faux : on peut manger dans la chambre. Justifiez.", "On peut utiliser son téléphone à quelle heure ?", "Qu'est-ce qu'on peut gagner le vendredi ?", "Où est la chambre de Julie ?"]);
A("6.1 [JR]", "1. Quatre. • 2. Au bout du couloir. • 3. Faire son lit et ranger ses affaires. • 4. Sous le lit. • 5. Faux : « Il est interdit de manger dans les chambres ». • 6. De 18 h à 20 h. • 7. Une glace. • 8. Au premier étage (chambre 12).");
H2("6.2 [TP] Email giới thiệu nhà mới");
P("_Bonjour Marc,_");
P("_Ça y est, nous avons notre nouvel appartement ! Il est à Rennes, au cinquième étage d'un immeuble moderne. Il y a quatre pièces : un salon et trois chambres. Le salon est grand et très clair, avec un balcon. La cuisine est petite, mais elle est neuve._");
P("_Les murs sont blancs partout, sauf dans la chambre des enfants : elle est jaune ! Nous n'avons pas encore de canapé, alors nous mangeons et nous regardons la télé par terre._");
P("_Le quartier est calme et il y a un marché le samedi, juste devant l'immeuble. Le seul problème : le loyer est un peu cher, 890 euros._");
P("_Tu viens nous voir le week-end du 14 ? Tu peux dormir dans la chambre des enfants. Bises, Isabelle_");
EX("Câu hỏi", "Répondez.", ["Isabelle habite dans quelle ville ?", "L'appartement est à quel étage ?", "Il y a combien de chambres ?", "Comment est la cuisine ?", "De quelle couleur est la chambre des enfants ?", "Quel meuble manque dans l'appartement ?", "Où est le marché ?", "Quel est le problème de l'appartement ?"]);
A("6.2 [TP]", "1. À Rennes. • 2. Au cinquième étage. • 3. Trois chambres. • 4. Petite, mais neuve. • 5. Jaune. • 6. Un canapé. • 7. Devant l'immeuble. • 8. Le loyer est un peu cher (890 euros).");
H2("6.2 [JR] Tin nhắn của bạn thư tả nhà");
P("_Salut Minh !_");
P("_Dans une semaine, tu es chez moi ! Voici ma maison. Elle n'est pas très grande, mais il y a un jardin avec un arbre et une balançoire. Au rez-de-chaussée, il y a la cuisine, le salon et les toilettes. Au premier étage, il y a trois chambres et la salle de bains._");
P("_Toi, tu dors dans ma chambre : il y a deux lits. Ton lit est à côté de la fenêtre, avec une couette bleue. Ma chambre est un peu en désordre, mais je range tout avant samedi, promis !_");
P("_Attention à mon chat, Biscuit : il dort toujours sur les pulls. Ferme bien l'armoire !_");
P("_Tu aimes les jeux vidéo ? La console est dans le salon. À samedi ! Enzo_");
EX("Câu hỏi", "Répondez.", ["Minh arrive chez Enzo quand ?", "Qu'est-ce qu'il y a dans le jardin ?", "Les chambres sont à quel étage ?", "Où est le lit de Minh ?", "De quelle couleur est la couette de Minh ?", "Pourquoi il faut fermer l'armoire ?", "Où est la console ?"]);
A("6.2 [JR]", "1. Dans une semaine (samedi). • 2. Un arbre et une balançoire. • 3. Au premier étage. • 4. À côté de la fenêtre, dans la chambre d'Enzo. • 5. Bleue. • 6. Le chat dort sur les pulls. • 7. Dans le salon.");

// ================= 7. LUYỆN ĐỀ =================
BR();
H1("7. Luyện dạng đề DELF A1");
H2("7.1 Trọng tâm: Compréhension des écrits (rao vặt, quảng cáo)");
NOTE("Format:", "Đề Đọc DELF A1 có các tài liệu ngắn đời thường, trong đó hay có rao vặt và quảng cáo. Mỗi tài liệu khoảng 5 câu hỏi: trắc nghiệm ba phương án và câu trả lời ngắn. Thời gian: 30 phút cho cả phần Đọc. Câu trả lời lấy nguyên thông tin trong văn bản, không cần viết câu dài.");
H3("Cách đọc một tin rao vặt");
EX("", null, [
  "**Đọc câu hỏi trước:** câu hỏi cần giá, số phòng, tầng, ngày hay số điện thoại?",
  "**Tìm con số và đơn vị:** _€_ là giá, _m²_ là diện tích, _étage_ là tầng, _h_ là giờ. Nhiều câu trả lời nằm ngay cạnh con số.",
  "**Đọc kỹ từ phủ định và giới hạn:** _pas de, non meublé, sauf, seulement, à partir de_. Đây là chỗ hay đặt bẫy.",
  "**So từng điều kiện:** khi đề cho một người cần tìm nhà, gạch từng yêu cầu rồi loại dần các tin không khớp.",
  "**Chép đúng thông tin:** giá ghi kèm _euros_, giờ ghi kèm _h_, số điện thoại chép đủ chữ số.",
]);
H3("Bẫy thường gặp");
T(["Bẫy", "Ví dụ", "Cách tránh"], [
  ["Hai con số giá", "« 550 € + 40 € de charges »", "Đọc xem câu hỏi về tiền thuê hay tổng tiền"],
  ["Có đồ đạc hay không", "« non meublé, cuisine équipée »", "Bếp có thiết bị không có nghĩa là nhà có đồ đạc"],
  ["Ngày và giờ có ngoại lệ", "« tous les jours, sauf le lundi »", "Tìm từ sauf trước khi trả lời"],
  ["Tầng kiểu Pháp", "« au 1er étage »", "Là tầng ngay trên tầng trệt"],
], W3);
H3("Bài 1 [TP] Ba tin cho thuê nhà");
P("_Vous cherchez un appartement en France. Vous lisez ces annonces sur Internet. Lisez les documents et répondez aux questions._");
P("_Annonce 1. STUDIO à louer, 22 m², meublé, au 5e étage sans ascenseur. Près de l'université. 430 € par mois, charges comprises. Libre tout de suite. Tél. : 06 39 98 45 78 (le soir)._");
P("_Annonce 2. DEUX-PIÈCES à louer, 41 m², non meublé, au rez-de-chaussée, avec un petit jardin. Quartier calme, à 10 minutes de la gare. Animaux acceptés. 610 € + 40 € de charges. Libre le 1er juillet. Écrire à : agence.lilas@mail.fr_");
P("_Annonce 3. TROIS-PIÈCES à louer, 65 m², au 3e étage avec ascenseur. Cuisine équipée, balcon, garage. Centre-ville. 850 € charges comprises. Pas d'animaux. Visites le samedi matin. Tél. : 04 65 71 33 21._");
EX("", "Lisez les documents et répondez aux questions.", [
  "Le studio est à quel étage ? (1 point)",
  "Vous avez un chien. Quelle annonce choisissez-vous ? A. L'annonce 1  B. L'annonce 2  C. L'annonce 3  (1 point)",
  "Quel appartement est meublé ? A. Le studio  B. Le deux-pièces  C. Le trois-pièces  (1 point)",
  "Quand est-ce qu'on peut visiter le trois-pièces ? (1 point)",
  "Vous avez une voiture. Quelle annonce est bien pour vous ? A. L'annonce 1  B. L'annonce 2  C. L'annonce 3  (1 point)",
]);
A("Đọc 1 [TP]", "1. Au 5e étage. • 2 B (« Animaux acceptés »). • 3 A (« meublé »). • 4. Le samedi matin. • 5 C (« garage »).");
H3("Bài 1 [JR] Rao vặt ở trường");
P("_Vous lisez ces annonces dans le hall de votre collège. Lisez les documents et répondez aux questions._");
P("_Annonce 1. À VENDRE : bureau blanc avec trois tiroirs et chaise bleue. Très bon état. 35 € le tout. Léa, 4e B. Tél. : 06 39 98 10 48, après 17 h._");
P("_Annonce 2. JE DONNE une étagère marron (hauteur : 1 m 20). Elle est un peu vieille, mais solide. À prendre chez moi, 8 rue des Écoles, mercredi après-midi. Tom, 5e A._");
P("_Annonce 3. JE CHERCHE une lampe et des posters de musique pour décorer ma nouvelle chambre. Petit prix, 10 € maximum. Écris-moi : ines.6c@mail.fr. Inès, 6e C._");
EX("", "Lisez les documents et répondez aux questions.", [
  "Le bureau et la chaise coûtent combien ? (1 point)",
  "On peut téléphoner à Léa à quelle heure ? A. À 12 h  B. À 16 h  C. À 18 h  (1 point)",
  "Combien coûte l'étagère de Tom ? A. Elle est gratuite  B. 10 €  C. 35 €  (1 point)",
  "On peut prendre l'étagère quel jour ? (1 point)",
  "Que cherche Inès ? A. Un bureau  B. Une lampe  C. Une chaise  (1 point)",
]);
A("Đọc 1 [JR]", "1. 35 €. • 2 C (« après 17 h »). • 3 A (« Je donne »). • 4. Mercredi (après-midi). • 5 B (une lampe et des posters).");
H3("Bài 2 [TP] Quảng cáo cửa hàng nội thất");
P("_Vous recevez cette publicité dans votre boîte aux lettres. Lisez le document et répondez aux questions._");
P("_MAISON ET COULEURS : grande fête du canapé, du 3 au 15 octobre !_");
P("_Tous les canapés à moins 30 %. Pour un canapé acheté, deux coussins gratuits !_");
P("_Lits et armoires : moins 20 %. Lampes à partir de 12 €._");
P("_Livraison gratuite à partir de 300 € d'achat. Livraison en 48 heures._");
P("_Nos magasins sont ouverts du mardi au samedi, de 10 h à 19 h, et le dimanche 5 octobre, de 10 h à 18 h. Parking gratuit derrière le magasin._");
P("_12, avenue de la Mer, à côté du cinéma Rex. www.maison-et-couleurs.fr_");
EX("", "Lisez le document et répondez aux questions.", [
  "La fête du canapé finit quel jour ? (1 point)",
  "Vous achetez un canapé. Qu'est-ce que vous recevez ? A. Une lampe  B. Deux coussins  C. Un tapis  (1 point)",
  "La livraison est gratuite pour un achat de : A. 100 €  B. 250 €  C. 350 €  (1 point)",
  "Quel jour le magasin est-il toujours fermé ? (1 point)",
  "Où est le parking ? A. Derrière le magasin  B. À côté du cinéma  C. Devant le magasin  (1 point)",
]);
A("Đọc 2 [TP]", "1. Le 15 octobre. • 2 B (« deux coussins gratuits »). • 3 C (« à partir de 300 € d'achat »). • 4. Le lundi (ouvert du mardi au samedi, et un dimanche). • 5 A (« derrière le magasin »).");
H3("Bài 2 [JR] Quảng cáo cuộc thi trang trí phòng");
P("_Vous lisez cette publicité dans un magazine pour les jeunes. Lisez le document et répondez aux questions._");
P("_CONCOURS « MA CHAMBRE, MON STYLE » ! Tu as entre 11 et 16 ans ? Tu aimes décorer ta chambre ? Participe !_");
P("_C'est simple : 1. Prends trois photos de ta chambre. 2. Écris un petit texte de 40 mots pour présenter ta chambre. 3. Envoie tout avant le 30 avril à concours@deco-jeunes.fr._");
P("_Premier prix : un bureau et une chaise de ton choix. Deuxième prix : une lampe en forme de lune. Pour les 20 premiers mails : un poster gratuit !_");
P("_Résultats le 15 mai, sur notre site. Demande l'autorisation à tes parents._");
EX("", "Lisez le document et répondez aux questions.", [
  "Quel âge faut-il avoir pour participer ? (1 point)",
  "Il faut envoyer combien de photos ? (1 point)",
  "Il faut écrire un texte pour : A. présenter sa famille  B. présenter sa chambre  C. acheter un bureau  (1 point)",
  "Le premier prix, c'est : A. un poster  B. une lampe  C. un bureau et une chaise  (1 point)",
  "On a les résultats quel jour ? A. Le 30 avril  B. Le 15 mai  C. Le 20 mai  (1 point)",
]);
A("Đọc 2 [JR]", "1. Entre 11 et 16 ans. • 2. Trois photos. • 3 B (« pour présenter ta chambre »). • 4 C (« un bureau et une chaise »). • 5 B (« Résultats le 15 mai »).");
H3("Bài 3 [TP] Tin tìm người ở ghép");
P("_Vous cherchez une chambre à Lille. Vous lisez cette annonce. Lisez le document et répondez aux questions._");
P("_COLOCATION À LILLE. Nous sommes deux colocataires, Sarah (26 ans, infirmière) et Paul (28 ans, cuisinier). Nous cherchons une troisième personne, sérieuse et sympa, pour partager notre appartement._");
P("_Votre chambre : 14 m², meublée (lit, bureau, armoire), avec une fenêtre sur le jardin. Le salon, la cuisine et la salle de bains sont pour tout le monde. Il y a une machine à laver et Internet._");
P("_Nous ne fumons pas et nous aimons le calme : pas de fête en semaine ! Nous dînons ensemble le dimanche soir._");
P("_Loyer : 390 € par mois, tout compris. Libre le 1er mars. Envoyez un message à Sarah : 06 39 98 12 30._");
EX("", "Lisez le document et répondez aux questions.", [
  "Quelle est la profession de Paul ? (1 point)",
  "Dans la chambre, il y a : A. un lit, un bureau et une armoire  B. un canapé et une télé  C. une machine à laver  (1 point)",
  "La fenêtre de la chambre est : A. sur la rue  B. sur le jardin  C. sur la cour  (1 point)",
  "Quand est-ce que les colocataires dînent ensemble ? (1 point)",
  "Pour avoir la chambre, il faut : A. téléphoner à Paul  B. aller à Lille  C. envoyer un message à Sarah  (1 point)",
]);
A("Đọc 3 [TP]", "1. Cuisinier. • 2 A (« lit, bureau, armoire »). • 3 B (« une fenêtre sur le jardin »). • 4. Le dimanche soir. • 5 C (« Envoyez un message à Sarah »).");
H3("Bài 3 [JR] Quảng cáo chợ đồ cũ");
P("_Vous voyez cette affiche dans la rue. Lisez le document et répondez aux questions._");
P("_GRAND VIDE-GRENIER DES JEUNES ! Dimanche 8 juin, de 9 h à 17 h, dans la cour de l'école Jean-Moulin._");
P("_Tu veux changer ta chambre ? Viens acheter des petits meubles, des lampes, des jeux, des livres et des posters à petits prix, de 1 € à 20 € !_");
P("_Tu veux vendre tes affaires ? C'est gratuit pour les moins de 18 ans. Il faut réserver une table avant le 1er juin à la mairie._");
P("_À midi : sandwichs et crêpes devant le gymnase. À 15 h : atelier « Je peins ma chaise », avec Clara (apporte une vieille chaise !)._");
P("_S'il pleut, le vide-grenier est dans le gymnase._");
EX("", "Lisez le document et répondez aux questions.", [
  "Le vide-grenier est quel jour ? (1 point)",
  "On peut acheter : A. des vélos et des voitures  B. des petits meubles et des livres  C. des fruits et des légumes  (1 point)",
  "Tu as 13 ans et tu veux vendre tes jeux. C'est combien ? A. 1 €  B. 20 €  C. C'est gratuit  (1 point)",
  "Qu'est-ce qu'il faut apporter pour l'atelier de 15 h ? (1 point)",
  "S'il pleut, le vide-grenier est : A. dans le gymnase  B. à la mairie  C. dans la cour  (1 point)",
]);
A("Đọc 3 [JR]", "1. Le dimanche 8 juin. • 2 B (« des petits meubles », « des livres »). • 3 C (« C'est gratuit pour les moins de 18 ans »). • 4. Une vieille chaise. • 5 A (« dans le gymnase »).");

H2("7.2 Kỹ năng phụ: Production écrite bài 2 (tin nhắn giới thiệu nhà)");
NOTE("Format:", "Bài viết số 2 của DELF A1 là một tin nhắn đơn giản, **ít nhất 40 từ**, gửi cho bạn bè hoặc người quen: kể, mời, cảm ơn, tả nhà, tả người. Phần Viết có 30 phút cho cả hai bài, nên dành khoảng 20 phút cho bài này.");
H3("Khung tin nhắn 5 bước");
EX("", null, [
  "**Lời chào:** _Salut Paul ! / Bonjour Madame,_",
  "**Tin chính:** _J'ai un nouvel appartement ! / J'ai une nouvelle chambre !_",
  "**Tả:** loại nhà, tầng, số phòng, hai đồ đạc và vị trí, một màu, một tính từ.",
  "**Cảm nhận hoặc lời mời:** _J'aime beaucoup... parce que... / Tu viens samedi ?_",
  "**Lời kết và tên:** _À bientôt ! Bises, Lan_",
]);
H3("Từ nối nên dùng");
T(["Từ nối", "Nghĩa", "Ví dụ"], [
  ["et", "và", "Il y a un lit et un bureau."],
  ["mais", "nhưng", "La cuisine est petite, mais elle est claire."],
  ["aussi", "cũng", "Il y a aussi un balcon."],
  ["parce que", "bởi vì", "J'aime ma chambre parce qu'elle est calme."],
], W3);
H3("Lưới chấm (15 điểm)");
P("Năm tiêu chí, mỗi tiêu chí 3 điểm, chấm theo bốn mức 0, 0,5, 2 hoặc 3 (xem Phần 0).");
T(["Tiêu chí", "Điểm", "Áp dụng cho đề này"], [
  ["Làm đúng nhiệm vụ", "0 / 0,5 / 2 / 3", "Đủ các ý đề hỏi, đúng dạng tin nhắn, đủ độ dài"],
  ["Mạch lạc, liên kết", "0 / 0,5 / 2 / 3", "Có từ nối: et, mais, aussi, parce que"],
  ["Phù hợp giao tiếp", "0 / 0,5 / 2 / 3", "Có lời chào, lời kết, ký tên; dùng tu hoặc vous cho đúng"],
  ["Từ vựng", "0 / 0,5 / 2 / 3", "Tên phòng, đồ đạc, màu, tính từ, viết đúng chính tả từ quen"],
  ["Ngữ pháp", "0 / 0,5 / 2 / 3", "il y a, giới từ vị trí, hợp giống, chia động từ"],
], W3);
H3("Đề 1 [TP]");
P("_Vous avez un nouvel appartement. Vous écrivez un message à votre ami français, Paul. Vous décrivez l'appartement (les pièces, les meubles, le quartier) et vous invitez Paul à dîner. (40 mots minimum)_");
P("**Bài mẫu:** _Salut Paul ! J'ai un nouvel appartement ! Il est au troisième étage, près du parc. Il y a deux pièces et une petite cuisine blanche. Dans le salon, il y a un grand canapé gris devant la fenêtre. Le quartier est calme et agréable. Tu viens dîner chez moi samedi à 19 h ? À bientôt ! Lan_");
H3("Đề 1 [JR]");
P("_Tu as une nouvelle chambre. Tu écris un message à ton ami français, Hugo. Tu décris ta chambre (les meubles, les couleurs, les objets) et tu dis pourquoi tu aimes cette chambre. (40 mots minimum)_");
P("**Bài mẫu:** _Salut Hugo ! J'ai une nouvelle chambre ! Les murs sont verts et les rideaux sont blancs. Mon lit est à côté de la fenêtre. Sur mon bureau, il y a un ordinateur et une lampe rouge. J'ai aussi des posters de foot. J'aime cette chambre parce qu'elle est grande et claire. Et toi, comment est ta chambre ? À bientôt ! Nam_");
H3("Đề 2 [TP]");
P("_Vous partez en vacances. Une amie française, Claire, va habiter chez vous pendant une semaine. Vous écrivez un message à Claire : vous dites où est la clé, vous présentez la maison et vous dites où sont les objets importants. (40 mots minimum)_");
P("**Bài mẫu:** _Bonjour Claire ! Bienvenue chez moi ! La clé est chez la voisine, au premier étage. Ta chambre est au bout du couloir, à droite. Les serviettes sont dans l'armoire bleue. Le café et le thé sont dans le placard, au-dessus de l'évier. Il n'y a pas de lave-vaisselle, désolée ! Bonnes vacances ! Hoa_");
H3("Đề 2 [JR]");
P("_Ton correspondant français, Théo, vient chez toi cet été. Tu écris un message à Théo : tu présentes ta maison ou ton appartement, tu dis où il dort et ce que vous faites ensemble. (40 mots minimum)_");
P("**Bài mẫu:** _Salut Théo ! Je suis content : tu arrives bientôt ! J'habite dans une petite maison avec un jardin. Il y a trois chambres au premier étage. Tu dors dans ma chambre, ton lit est contre le mur. Dans le jardin, on joue au badminton et le soir, on regarde des films dans le salon. À bientôt ! Minh_");

// ================= 8. ÔN LẠI =================
H1("8. Ôn lại Chủ đề 1 đến 5");
EX("Bài ÔL1. Tổng hợp", "Choisissez ou complétez.", [
  "Elle ___ (s'appeler) Mai et elle a douze ans.", "Mes cousines sont ___ (français).", "Tu ___ (avoir) quel âge ?", "C'est ___ (mon / ma) sœur, Julie.",
  "Il est grand et il a les yeux ___ (bleu).", "Mes parents ___ (être) très gentils.", "Je ___ (se coucher) à 22 h.", "Le cours commence à neuf heures et ___ (9 h 30).",
  "Je fais du sport ___ (du / le) lundi au vendredi.", "Tu ___ (prendre) le petit-déjeuner à quelle heure ?", "Je voudrais une bouteille ___ eau, s'il vous plaît.", "Il ne boit pas ___ lait.",
  "Nous ___ (manger) à la cantine.", "Ça coûte 80 euros : ___ euros (en lettres).", "Je vais ___ (au / à la) boulangerie.", "Le café est en face ___ cinéma.",
  "Elle vient ___ Vietnam.", "___ (tourner, vous) à gauche après la poste.", "Je vais au travail ___ (en / à) vélo.", "Le musée est entre la mairie ___ la banque.",
]);
A("ÔL1", "1. s'appelle • 2. françaises • 3. as • 4. ma • 5. bleus • 6. sont • 7. me couche • 8. demie • 9. du • 10. prends • 11. d' • 12. de • 13. mangeons • 14. quatre-vingts • 15. à la • 16. du • 17. du • 18. Tournez • 19. à • 20. et");

// ================= 9. KIỂM TRA =================
BR();
H1("9. Bài kiểm tra cuối chủ đề (25 điểm, 25 phút)");
H2("A. Nghe (6 điểm)");
P("[AUDIO: CD6-TEST-01] Nghe 2 lần.");
EX("", "Répondez.", ["Qui téléphone ? A. Une voisine  B. Une agence immobilière  C. Une amie  (1 point)", "L'appartement a combien de pièces ? (1 point)", "Il est à quel étage ? (1 point)", "Le loyer est de combien ? (2 points)", "La visite est quel jour ? A. Mardi  B. Mercredi  C. Vendredi  (1 point)"]);
NOTE("Bản chép lời:", "Bonjour madame Tran, c'est l'agence du Parc. Nous avons un appartement pour vous. C'est un trois-pièces, au deuxième étage, avec un balcon. Le loyer est de 720 euros par mois. Vous pouvez visiter l'appartement mercredi à 17 h 30. Rappelez-nous au 04 56 11 20 30. Merci, au revoir.");
H2("B. Từ vựng và ngữ pháp (9 điểm)");
EX("", "Complétez.", ["On prépare le dîner dans la ___ .", "Le chat dort ___ la table (ở dưới).", "Il n'y a pas ___ balcon.", "J'ai une armoire ___ (blanc).", "Les rideaux sont ___ (vert).", "___ (Ce / Cet / Cette) appartement est très calme.", "J'aime ___ (ce / cette / ces) chaises rouges.", "Il y a combien ___ chambres ?", "Elle habite au ___ (4e) étage."]);
H2("C. Đọc (5 điểm)");
P("_À LOUER pour les vacances : petite maison à Biarritz, à 300 mètres de la plage. Au rez-de-chaussée : un salon, une cuisine équipée et une terrasse. Au premier étage : deux chambres et une salle de bains avec douche. Jardin avec table et chaises. Pas de télévision, mais Internet gratuit. Prix : 480 € la semaine. Animaux interdits. Contact : Mme Etchart, 05 36 49 24 31, après 18 h._");
EX("", "Répondez.", ["La maison est dans quelle ville ? (1 point)", "Il y a combien de chambres ? (1 point)", "Où sont les chambres ? (1 point)", "Qu'est-ce qu'il n'y a pas dans la maison ? (1 point)", "Quel est le prix pour une semaine ? (1 point)"]);
H2("D. Viết (5 điểm)");
P("_Vous écrivez un message à un(e) ami(e) pour présenter votre logement ou votre chambre : où c'est, les pièces ou les meubles, les couleurs. (40 mots minimum)_");
P("Chấm:");
["có lời chào, lời kết, đủ 40 từ (1 đ)", "nói được nhà ở đâu, có gì, thế nào (2 đ)", "il y a, giới từ vị trí, hợp giống màu sắc (1,5 đ)", "từ nối và chính tả (0,5 đ)"].forEach(x => B(x));
A("Bài kiểm tra", "A. 1 B • 2 trois • 3 au deuxième étage • 4 720 euros • 5 B. B. 1 cuisine • 2 sous • 3 de • 4 blanche • 5 verts • 6 Cet • 7 ces • 8 de • 9 quatrième. C. 1 Biarritz • 2 deux • 3 au premier étage • 4 la télévision • 5 480 €. D. Theo thang chấm.");

// ================= 10. TỰ ĐÁNH GIÁ =================
H1("10. Tự đánh giá");
T(["Je peux...", "Tốt", "Tạm được", "Chưa"], [
  ["... gọi tên các phòng và đồ đạc trong nhà kèm mạo từ", "", "", ""],
  ["... nói đồ vật ở đâu với sur, sous, dans, devant, derrière", "", "", ""],
  ["... nói trong nhà có gì, không có gì (il y a, il n'y a pas de)", "", "", ""],
  ["... tả màu sắc và hợp giống, hợp số đúng", "", "", ""],
  ["... dùng ce, cet, cette, ces đúng chỗ", "", "", ""],
  ["... hỏi nhà ở đâu, có bao nhiêu phòng, ở tầng mấy", "", "", ""],
  ["... hiểu một tin rao vặt hoặc quảng cáo (giá, tầng, ngày, liên hệ)", "", "", ""],
  ["... giới thiệu nhà hoặc phòng của mình cho người khác", "", "", ""],
  ["... viết tin nhắn từ 40 từ tả nhà mới, phòng mới", "", "", ""],
  ["... phân biệt [e] với [ɛ], [ʒ] với [ʃ]", "", "", ""],
], W4);

// ================= 11. FICHE MÉMO =================
H1("11. Phiếu tổng kết (Fiche mémo)");
T(["Mục", "Ghi nhớ"], [
  ["Vị trí", "sur, sous, dans, devant, derrière, entre, contre (không có de) • à côté de, au-dessus de, au-dessous de (có de)"],
  ["Il y a", "Il y a un lit • Le lit est grand • Il n'y a pas de balcon • Il n'y a pas d'ascenseur"],
  ["Màu sắc", "blanc, blanche • noir, noire • vert, verte • violet, violette • marron, orange không đổi"],
  ["Chỉ định", "ce lit • cet appartement • cette chambre • ces meubles"],
  ["Hỏi về nhà", "Où est... ? • Où sont... ? • Il y a combien de pièces ? • C'est à quel étage ?"],
  ["Số tầng", "au rez-de-chaussée • au premier étage • au dernier étage"],
  ["Rao vặt", "à louer • le loyer • charges comprises • meublé • libre"],
  ["Ngữ âm", "[e]: clé, chez, louer • [ɛ]: pièce, chaise, fenêtre • [ʒ]: jaune, étage • [ʃ]: chambre, douche"],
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
  ["CD6-VOC-01", "10 câu có tên phòng, đồ đạc", "TV2"], ["CD6-PHON-01", "10 từ [e] / [ɛ]", "NA1"], ["CD6-PHON-02", "10 từ [ʒ] / [ʃ]", "NA2"], ["CD6-PHON-03", "dictée", "5.3"],
  ["CD6-TEST-01", "Tin nhắn thoại bài kiểm tra", "9 A"], ["(tùy chọn)", "4 hội thoại mục 4", "4.1 đến 4.4"],
], W3);
H2("13.2 Kế hoạch 6 buổi (90 phút/buổi)");
T(["Buổi", "Nội dung trên lớp", "Bài về nhà"], [
  ["1", "Khởi động 1.1 đến 1.3 (20') • Nhà ở, phòng 2.1, 2.2 (30') • TV10, TV3 (15') • Il y a 3.2 (25')", "TV2, NP2.2 đến NP2.4"],
  ["2", "Đồ đạc 2.3, 2.4 (35') • Giới từ vị trí 3.1 (40') • TV1 (15')", "TV6, NP1.2 đến NP1.4"],
  ["3", "Màu sắc 2.5 (15') • Hợp giống 3.3 (40') • Hội thoại 4.3 hoặc 4.2 (35')", "TV4, NP3.2 đến NP3.4"],
  ["4", "Tính từ 2.6, thuê nhà 2.7 hoặc phòng ngủ 2.8 (30') • Ce, cet, cette, ces 3.4 (40') • Ngữ âm 5.1 (20')", "TV5, TV7 hoặc TV8, NP4.2 đến NP4.4"],
  ["5", "Hỏi về nhà 3.5 (35') • Hội thoại 4.1 hoặc 4.4, mẫu câu, đóng vai (35') • Ngữ âm 5.2 (20')", "TV9, TV11, NP5.2 đến NP5.4, 6.1, 6.2"],
  ["6", "Luyện đề Đọc 7.1 (30') • Viết 7.2 (25') • Kiểm tra 9 (25') • Chữa nhanh (10')", "Ôn lại 8; tự đánh giá mục 10"],
], [800, 5626, 2600]);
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
