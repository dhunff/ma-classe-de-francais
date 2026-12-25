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
kids.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 200 }, children: [new TextRun({ text: "Chủ đề 4. Nourriture et courses (Ăn uống và mua sắm)", bold: true, size: 30, color: "2E6DB4" })] }));
kids.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 300 }, children: [new TextRun({ text: "Dùng cho DELF A1 tout public [TP] và DELF A1 Junior [JR]", italics: true })] }));
H1("0. Tổng quan chủ đề");
T(["Mục", "Nội dung"], [
  ["Mục tiêu giao tiếp", "Nói về thức ăn, đồ uống và bữa ăn • nói mình thích, không thích ăn gì • mua hàng ở chợ, tiệm bánh, siêu thị: hỏi hàng, nói số lượng, hỏi giá, trả tiền • gọi món ở nhà hàng, quán cà phê, căng tin • hiểu một thông báo trong cửa hàng • đọc tờ khuyến mãi, thực đơn, công thức đơn giản"],
  ["Mục tiêu ngôn ngữ", "Mạo từ bộ phận du, de la, de l', des • phủ định pas de • từ chỉ số lượng và đơn vị + de • manger, boire, prendre, vouloir, pouvoir ở hiện tại • je voudrais, j'aimerais • combien, combien de • số 100 đến 1 000 và giá tiền • âm mũi [ɑ̃] / [ɔ̃] / [ɛ̃] • âm mũi mất đi ở giống cái (bon / bonne)"],
  ["Kỹ năng DELF trọng tâm", "Production orale phần 3: dialogue simulé (đóng vai mua bán, có giá tiền)"],
  ["Kỹ năng DELF phụ", "Compréhension de l'oral: thông báo trong cửa hàng (dạng bài Nghe 1 của đề)"],
  ["Thời lượng gợi ý", "7 buổi x 90 phút"],
  ["Nguồn", "Grammaire progressive du français, Débutant (l'article partitif, la négation, les quantités, vouloir, pouvoir, boire) • Grammaire essentielle A1 • Vocabulaire essentiel du français A1 (les aliments, les commerces, les quantités, l'argent) • Communication progressive A1 (faire des achats, commander au restaurant) • Phonétique essentielle du français (les voyelles nasales) • Le Nouveau Taxi 1, Unité 6 • En contexte A1 (au marché, au restaurant)"],
], W2);
NOTE("Ghi chú về format:", "Phần 3 bài Nói của DELF A1 (dialogue simulé) là một cuộc đóng vai ngắn với giám khảo: thí sinh mua hàng hoặc gọi món, hỏi giá, nói số lượng và trả tiền bằng các tờ tiền giả được phát. Thí sinh được chuẩn bị phần 2 và phần 3 trong 10 phút chung. Mục 7.1 luyện đúng dạng này.");

// ================= 1. KHỞI ĐỘNG =================
H1("1. Khởi động");
H2("1.1 Giỏ đồ đi chợ của Léa");
P("[HÌNH: giỏ đi chợ đầy đồ, mỗi món có nhãn giá: une baguette 1,20 € • un kilo de tomates 2,90 € • six œufs 2,40 € • un paquet de pâtes 1,10 € • une bouteille de lait 1,05 € • un fromage 3,50 € • un kilo de pommes 2,60 € • un pot de confiture 2,80 €]");
P("Nhìn hình, trả lời bằng tiếng Việt hoặc tiếng Pháp.");
EX("", null, [
  "Em nhận ra những món nào trong giỏ? Đọc tên bằng tiếng Pháp nếu biết.",
  "Món nào đắt nhất? Món nào rẻ nhất?",
  "Đoán nghĩa: « un paquet de », « une bouteille de », « un pot de ».",
  "Léa đi chợ cho bữa nào: bữa sáng, bữa trưa hay bữa tối? Vì sao?",
  "Ở Việt Nam, em mua những món này ở đâu: chợ, siêu thị hay cửa hàng nhỏ?",
  "Tất cả giỏ đồ khoảng bao nhiêu euro? Đọc to số tiền.",
]);
H2("1.2 Bữa ăn ở Việt Nam và ở Pháp");
T(["", "Ở Việt Nam (thường gặp)", "Ở Pháp (thường gặp)"], [
  ["Bữa sáng", "Phở, bún, bánh mì, xôi, thường ăn ở ngoài", "Le petit-déjeuner ở nhà: bánh mì phết bơ và mứt, bánh sừng bò, ngũ cốc, cà phê, sô-cô-la nóng, nước cam"],
  ["Bữa trưa", "Cơm, canh, món mặn, 11 h 30 đến 12 h 30", "Le déjeuner: 12 h đến 14 h; ở nhà hàng thường có l'entrée (món khai vị), le plat (món chính), le dessert (tráng miệng)"],
  ["Bữa xế", "Ăn vặt, chè, trái cây", "Le goûter của trẻ em lúc 16 h 30: bánh mì với sô-cô-la, bánh quy, trái cây"],
  ["Bữa tối", "18 h đến 19 h, cả nhà ăn chung, nhiều món cùng lúc", "Le dîner: 19 h 30 đến 20 h 30, các món ăn lần lượt; có thể có phô mai (le fromage) trước tráng miệng"],
  ["Đi chợ", "Chợ sáng, mua ít mỗi ngày", "Le marché một hai lần mỗi tuần, siêu thị (le supermarché), tiệm bánh mì (la boulangerie) mỗi ngày"],
  ["Ở trường", "Mang cơm hoặc ăn ở trường", "La cantine: khay (le plateau) có món khai vị, món chính, phô mai hoặc sữa chua, tráng miệng"],
], W3);
P("Câu hỏi thảo luận: Bữa ăn nào giống nhau, bữa nào khác? Em muốn thử bữa ăn Pháp nào? Vì sao?");
H2("1.3 Kiểm tra đầu vào");
EX("", "Chọn đáp án đúng.", [
  "Le matin, je bois ___ café. A. du  B. de la  C. des",
  "Je ne mange pas ___ viande. A. de la  B. de  C. la",
  "Je voudrais un kilo ___ pommes. A. des  B. de  C. les",
  "« Combien ça coûte ? » veut dire : A. Bạn muốn gì?  B. Bao nhiêu tiền?  C. Bạn có không?",
  "Nous ___ de l'eau. A. buvons  B. boivons  C. boivent",
  "Tu ___ un dessert ? A. veux  B. voulez  C. veut",
  "350 : A. trois cent cinquante  B. trente-cinq cents  C. trois cents cinquante",
  "On achète le pain à la ___ . A. boucherie  B. boulangerie  C. pharmacie",
  "Au restaurant, à la fin du repas, on demande : A. la carte  B. l'addition  C. le menu",
  "Une ___ d'eau. A. bouteille  B. tranche  C. douzaine",
]);
A("Kiểm tra đầu vào", "1 A • 2 B • 3 B • 4 B • 5 A • 6 A • 7 A • 8 B • 9 B • 10 A. Từ 8 câu đúng: học nhanh mục 2, tập trung mục 3.1, 3.2 và mục 7.");

// ================= 2. TỪ VỰNG =================
BR();
H1("2. Từ vựng");
NOTE("Cách ghi:", "Danh từ luôn học kèm mạo từ (le, la, l', les) để nhớ giống. Từ chỉ dùng cho một đối tượng có dấu [TP] hoặc [JR].");
H2("2.1 Rau và quả");
T(["Từ", "Nghĩa", "Ví dụ"], [
  ["la tomate", "cà chua", "Je voudrais un kilo de tomates."],
  ["la carotte", "cà rốt", "Les carottes sont à 1,50 € le kilo."],
  ["la pomme de terre", "khoai tây", "On mange des pommes de terre avec le poulet."],
  ["la salade", "rau xà lách", "Une salade, s'il vous plaît."],
  ["l'oignon (m)", "hành tây", "Il y a des oignons dans la soupe."],
  ["le concombre", "dưa chuột", "Un concombre coûte 0,90 €."],
  ["le haricot vert", "đậu que", "J'aime les haricots verts."],
  ["le chou", "bắp cải", "Le chou est gros."],
  ["le champignon", "nấm", "Une pizza aux champignons."],
  ["l'ail (m)", "tỏi", "Je n'aime pas l'ail."],
  ["la pomme", "táo", "Je mange une pomme à 10 h."],
  ["la banane", "chuối", "Les bananes viennent de Guadeloupe."],
  ["l'orange (f)", "cam", "Un jus d'orange, s'il vous plaît."],
  ["la fraise", "dâu tây", "Les fraises sont chères en hiver."],
  ["la poire", "lê", "Une tarte aux poires."],
  ["le citron", "chanh", "Un thé au citron."],
  ["le raisin", "nho", "Je voudrais du raisin blanc."],
  ["la cerise", "anh đào", "Les cerises arrivent en juin."],
  ["la pêche", "đào", "Les pêches sont bonnes en été."],
  ["la mangue", "xoài", "Au Vietnam, j'adore les mangues."],
  ["les fruits (m) / les légumes (m)", "trái cây / rau củ", "Mangez cinq fruits et légumes par jour !"],
], W3);
H2("2.2 Thịt, cá, trứng, sữa và đồ khô");
T(["Từ", "Nghĩa", "Ví dụ"], [
  ["la viande", "thịt", "Je ne mange pas de viande."],
  ["le poulet", "thịt gà", "Un poulet rôti avec des frites."],
  ["le bœuf", "thịt bò", "Le phở au bœuf est délicieux."],
  ["le porc", "thịt lợn", "Il ne mange pas de porc."],
  ["le jambon", "giăm bông", "Un sandwich au jambon."],
  ["le steak", "miếng thịt bò bít tết", "Un steak frites, s'il vous plaît."],
  ["le poisson", "cá", "Le vendredi, on mange du poisson."],
  ["les crevettes (f)", "tôm", "Une salade aux crevettes."],
  ["l'œuf (m), les œufs", "trứng (số ít đọc [œf], số nhiều đọc [ø])", "Une boîte de six œufs."],
  ["le lait", "sữa", "Je bois du lait le matin."],
  ["le fromage", "phô mai", "La France a plus de mille fromages."],
  ["le beurre", "bơ", "Du pain avec du beurre."],
  ["le yaourt", "sữa chua", "Un yaourt nature."],
  ["la crème", "kem tươi (nấu ăn)", "Les pâtes à la crème."],
  ["le pain", "bánh mì", "Le pain est frais."],
  ["la baguette", "bánh mì que", "Une baguette, s'il vous plaît."],
  ["le croissant", "bánh sừng bò", "Deux croissants au beurre."],
  ["le riz", "gạo, cơm", "Les Vietnamiens mangent du riz."],
  ["les pâtes (f)", "mì Ý, nui", "Ce soir, on mange des pâtes."],
  ["la farine, le sucre, le sel, l'huile (f)", "bột mì, đường, muối, dầu ăn", "Pour les crêpes, il faut de la farine et du sucre."],
], W3);
H2("2.3 Đồ uống và đồ ngọt");
T(["Từ", "Nghĩa", "Ví dụ"], [
  ["l'eau (f) (minérale, gazeuse)", "nước (khoáng, có ga)", "Une bouteille d'eau minérale."],
  ["le jus (d'orange, de pomme)", "nước ép (cam, táo)", "Un jus de pomme, s'il te plaît."],
  ["le café", "cà phê", "Un café au lait."],
  ["le thé", "trà", "Tu bois du thé vert ?"],
  ["le chocolat chaud", "sô-cô-la nóng", "Les enfants boivent un chocolat chaud."],
  ["le soda, le coca", "nước ngọt có ga", "Pas de soda à la cantine !"],
  ["la limonade", "nước chanh có ga", "Une limonade bien fraîche."],
  ["le vin (rouge, blanc) [TP]", "rượu vang (đỏ, trắng)", "Un verre de vin rouge, s'il vous plaît."],
  ["la bière [TP]", "bia", "Il commande une bière."],
  ["le gâteau", "bánh ngọt", "Un gâteau au chocolat."],
  ["la tarte", "bánh tart", "Une part de tarte aux pommes."],
  ["le chocolat", "sô-cô-la", "Une tablette de chocolat."],
  ["la glace", "kem", "Une glace à la vanille."],
  ["les bonbons (m)", "kẹo", "Un paquet de bonbons."],
  ["le biscuit", "bánh quy", "Des biscuits pour le goûter."],
  ["la confiture", "mứt", "Du pain avec de la confiture."],
  ["le pop-corn [JR]", "bỏng ngô", "Un grand pop-corn au cinéma."],
], W3);
H2("2.4 Ở nhà hàng, quán cà phê và căng tin");
T(["Từ", "Nghĩa", "Ví dụ"], [
  ["le restaurant, le café", "nhà hàng, quán cà phê", "On déjeune au restaurant ?"],
  ["la carte", "thực đơn (danh sách món)", "La carte, s'il vous plaît."],
  ["le menu", "suất ăn định sẵn (nhiều món, một giá)", "Le menu à 15 € : entrée, plat, dessert."],
  ["l'entrée (f)", "món khai vị", "En entrée, je prends une salade."],
  ["le plat (principal)", "món chính", "Comme plat, je voudrais le poisson."],
  ["le dessert", "món tráng miệng", "Et comme dessert ?"],
  ["la boisson", "đồ uống", "Le menu ne comprend pas la boisson."],
  ["commander", "gọi món", "Vous êtes prêts à commander ?"],
  ["le serveur, la serveuse", "người phục vụ (nam, nữ)", "Le serveur apporte la carte."],
  ["l'addition (f)", "hóa đơn tính tiền", "L'addition, s'il vous plaît !"],
  ["le pourboire", "tiền boa", "Il laisse un petit pourboire."],
  ["la cantine [JR]", "căng tin trường", "Je mange à la cantine."],
  ["le plateau [JR]", "khay ăn", "Je prends un plateau."],
  ["le self [JR]", "căng tin tự phục vụ", "Au self, on choisit son dessert."],
  ["le sandwich", "bánh mì kẹp", "Un sandwich au thon."],
  ["les frites (f)", "khoai tây chiên", "Un steak avec des frites."],
], W3);
H2("2.5 Cửa hàng và người bán");
T(["Cửa hàng", "Người bán", "Bán gì"], [
  ["la boulangerie", "le boulanger, la boulangère", "le pain, la baguette, les croissants"],
  ["la pâtisserie", "le pâtissier, la pâtissière", "les gâteaux, les tartes"],
  ["la boucherie", "le boucher, la bouchère", "la viande"],
  ["la charcuterie", "le charcutier, la charcutière", "le jambon, le saucisson"],
  ["la poissonnerie", "le poissonnier, la poissonnière", "le poisson, les crevettes"],
  ["la fromagerie", "le fromager, la fromagère", "le fromage"],
  ["l'épicerie (f)", "l'épicier, l'épicière", "un peu de tout: pâtes, riz, conserves"],
  ["le marché", "le marchand, la marchande", "les fruits, les légumes, le fromage"],
  ["le supermarché", "le caissier, la caissière", "tout"],
  ["la caisse", "(chỗ trả tiền)", "Payez à la caisse, s'il vous plaît."],
  ["le magasin de cadeaux [JR]", "le vendeur, la vendeuse", "les souvenirs, les cartes, les jouets"],
], W3);
P("Câu dùng nhiều: _aller **à la** boulangerie, **au** marché, **au** supermarché_ (ôn Chủ đề 3) • _aller **chez le** boulanger, **chez le** boucher_ (chez + người).");
H2("2.6 Bao bì và đơn vị");
T(["Đơn vị", "Nghĩa", "Ví dụ"], [
  ["un kilo (de)", "một ký", "un kilo de pommes"],
  ["un demi-kilo / 500 grammes (de)", "nửa ký", "un demi-kilo de cerises"],
  ["un litre (de)", "một lít", "un litre de lait"],
  ["une bouteille (de)", "một chai", "une bouteille d'eau"],
  ["un paquet (de)", "một gói", "un paquet de pâtes"],
  ["une boîte (de)", "một hộp", "une boîte de six œufs"],
  ["un pot (de)", "một hũ, một hộp nhỏ", "un pot de confiture"],
  ["une tranche (de)", "một lát", "quatre tranches de jambon"],
  ["un morceau (de)", "một miếng", "un morceau de fromage"],
  ["une part (de)", "một phần (bánh)", "une part de tarte"],
  ["une douzaine (de)", "một tá (12)", "une douzaine d'œufs"],
  ["un verre, une tasse (de)", "một ly, một tách", "un verre d'eau, une tasse de thé"],
], W3);
NOTE("Quan trọng:", "Sau đơn vị luôn là **de** (hoặc **d'** trước nguyên âm), không có mạo từ: _un kilo **de** tomates_, _une bouteille **d'**eau_. Không viết _un kilo des tomates_.");
H2("2.7 Tiền và giá");
T(["Từ", "Nghĩa", "Ví dụ"], [
  ["l'euro (m) (€)", "đồng euro", "Ça coûte deux euros."],
  ["le centime", "xu (1/100 euro)", "Cinquante centimes."],
  ["le billet", "tờ tiền giấy", "Un billet de dix euros."],
  ["la pièce", "đồng xu", "Une pièce de deux euros."],
  ["la monnaie", "tiền lẻ, tiền thối lại", "Vous avez de la monnaie ? Voici votre monnaie."],
  ["coûter", "có giá", "Combien coûte le gâteau ?"],
  ["payer (par carte, en espèces)", "trả tiền (bằng thẻ, bằng tiền mặt)", "Je paie par carte."],
  ["le prix", "giá", "Le prix est sur l'étiquette."],
  ["cher / pas cher", "đắt / rẻ", "C'est trop cher !"],
  ["en promotion, la promo", "đang khuyến mãi", "Les fraises sont en promotion."],
  ["gratuit", "miễn phí", "Le deuxième café est gratuit."],
], W3);
NOTE("Đọc giá:", "Giá viết **2,50 €** (dấu phẩy, ký hiệu € sau số) và đọc _deux euros cinquante_. **1,20 €** = _un euro vingt_. **0,80 €** = _quatre-vingts centimes_. Người Pháp không đọc chữ « virgule » khi nói giá.");
H2("2.8 Sở thích ăn uống");
T(["Từ", "Nghĩa", "Ví dụ"], [
  ["j'adore / j'aime / je n'aime pas / je déteste", "rất thích / thích / không thích / ghét", "J'adore le chocolat, je déteste le poisson."],
  ["préférer", "thích hơn", "Je préfère le thé au café."],
  ["avoir faim / avoir soif", "đói / khát", "J'ai soif : je voudrais de l'eau."],
  ["bon, bonne / délicieux, délicieuse", "ngon / rất ngon", "Ce gâteau est délicieux !"],
  ["sucré / salé", "ngọt / mặn", "Je préfère le salé."],
  ["épicé", "cay", "La cuisine vietnamienne est parfois épicée."],
  ["chaud / froid", "nóng / lạnh", "Une soupe chaude."],
  ["végétarien, végétarienne", "ăn chay", "Elle est végétarienne : pas de viande."],
  ["être allergique à", "bị dị ứng với", "Je suis allergique aux crevettes."],
], W3);
H2("2.9 Bài tập từ vựng");
EX("Bài TV1. Nhìn hình, chọn từ (Bậc 1)", "[HÌNH: 10 hình nhỏ đánh số: 1. bánh mì que; 2. phô mai; 3. cà chua; 4. cá; 5. chai nước; 6. táo; 7. trứng; 8. thịt gà; 9. bánh sừng bò; 10. sữa] Choisissez le bon mot.", [
  "Image 1 : A. la baguette  B. le croissant  C. le gâteau",
  "Image 2 : A. le beurre  B. le fromage  C. le yaourt",
  "Image 3 : A. la pomme  B. la carotte  C. la tomate",
  "Image 4 : A. le poisson  B. le poulet  C. le porc",
  "Image 5 : A. le jus  B. l'eau  C. le lait",
  "Image 6 : A. la poire  B. la pomme  C. la pêche",
  "Image 7 : A. les œufs  B. les pâtes  C. le riz",
  "Image 8 : A. le bœuf  B. le jambon  C. le poulet",
  "Image 9 : A. le croissant  B. la tarte  C. le biscuit",
  "Image 10 : A. le café  B. le lait  C. le thé",
]);
A("TV1", "1 A • 2 B • 3 C • 4 A • 5 B • 6 B • 7 A • 8 C • 9 A • 10 B");
EX("Bài TV2. Nghe và chọn (Bậc 1)", "[AUDIO: CD4-VOC-01] Écoutez et choisissez le produit entendu.", [
  "A. du pain  B. du vin", "A. des pommes  B. des poires", "A. du poisson  B. du poulet", "A. un gâteau  B. un bateau", "A. du thé  B. du lait",
  "A. des cerises  B. des fraises", "A. du riz  B. du rôti", "A. de la glace  B. de la crème", "A. un citron  B. un melon", "A. des bonbons  B. des biscuits",
]);
NOTE("Bản chép lời:", "1. Je voudrais du pain. • 2. Un kilo de poires, s'il vous plaît. • 3. Ce soir, on mange du poisson. • 4. J'achète un gâteau pour l'anniversaire. • 5. Tu veux du thé ? • 6. Les cerises sont à cinq euros le kilo. • 7. Je fais du riz. • 8. Une glace à la vanille. • 9. Un citron, s'il vous plaît. • 10. Un paquet de biscuits.");
A("TV2", "1 A • 2 B • 3 A • 4 A • 5 A • 6 A • 7 A • 8 A • 9 A • 10 B");
EX("Bài TV3. Mua ở đâu? (Bậc 1)", "Où achète-t-on ces produits ? Complétez avec : la boulangerie, la boucherie, la poissonnerie, la fromagerie, la pâtisserie.", [
  "Une baguette : à ___ .", "Un steak : à ___ .", "Des crevettes : à ___ .", "Un camembert : à ___ .", "Un gâteau d'anniversaire : à ___ .",
  "Des croissants : à ___ .", "Du poulet : à ___ .", "Du saumon : à ___ .", "Une tarte aux fraises : à ___ .", "Du fromage de chèvre : à ___ .",
]);
A("TV3", "1. la boulangerie • 2. la boucherie • 3. la poissonnerie • 4. la fromagerie • 5. la pâtisserie / la boulangerie • 6. la boulangerie • 7. la boucherie • 8. la poissonnerie • 9. la pâtisserie / la boulangerie • 10. la fromagerie");
EX("Bài TV4. Chọn đơn vị (Bậc 2)", "Complétez avec : un kilo, une bouteille, un paquet, une boîte, un pot, une tranche, une douzaine, une part, un morceau, un litre.", [
  "___ de pommes de terre", "___ d'huile", "___ de riz", "___ de six œufs", "___ de confiture",
  "___ de jambon", "___ d'œufs", "___ de gâteau", "___ de fromage", "___ de lait",
]);
A("TV4", "1. un kilo • 2. une bouteille / un litre • 3. un paquet / un kilo • 4. une boîte • 5. un pot • 6. une tranche • 7. une douzaine • 8. une part • 9. un morceau • 10. un litre / une bouteille");
EX("Bài TV5. Đọc giá (Bậc 2)", "Écrivez le prix en lettres.", [
  "1,50 € → ___", "2,80 € → ___", "0,90 € → ___", "4,25 € → ___", "12,00 € → ___",
  "7,60 € → ___", "15,99 € → ___", "3,10 € → ___", "20,50 € → ___", "9,75 € → ___",
]);
A("TV5", "1. un euro cinquante • 2. deux euros quatre-vingts • 3. quatre-vingt-dix centimes • 4. quatre euros vingt-cinq • 5. douze euros • 6. sept euros soixante • 7. quinze euros quatre-vingt-dix-neuf • 8. trois euros dix • 9. vingt euros cinquante • 10. neuf euros soixante-quinze");
EX("Bài TV6. Tìm từ lạc nhóm (Bậc 1)", "Trouvez l'intrus et dites pourquoi.", [
  "la pomme • la poire • la carotte • la fraise", "le poulet • le bœuf • le porc • le fromage", "le café • le thé • le gâteau • le jus", "la boulangerie • la boucherie • la pharmacie • la poissonnerie",
  "l'entrée • le plat • le dessert • la caisse", "un kilo • un litre • un paquet • un serveur", "sucré • salé • épicé • cher", "le billet • la pièce • la monnaie • la tarte",
]);
A("TV6", "1. la carotte (légume) • 2. le fromage (pas une viande) • 3. le gâteau (pas une boisson) • 4. la pharmacie (pas un commerce de nourriture) • 5. la caisse (pas un plat) • 6. un serveur (pas une quantité) • 7. cher (pas un goût) • 8. la tarte (pas de l'argent)");
EX("Bài TV7. Hoàn thành thực đơn (Bậc 3)", "[HÌNH: tấm bảng đen trước nhà hàng « Chez Lili », có ba mục trống] Complétez la carte avec les mots : entrée, plat, dessert, boisson, menu.", [
  "___ du jour : 16 € (entrée + plat + dessert).", "En ___ : salade de tomates ou soupe de légumes.", "Comme ___ : poulet rôti et frites ou poisson et riz.", "En ___ : tarte aux pommes ou glace.", "La ___ n'est pas comprise : eau minérale 2 €, jus d'orange 3 €.",
]);
A("TV7", "1. Menu • 2. entrée • 3. plat • 4. dessert • 5. boisson");
EX("Bài TV8. Danh sách đi chợ (Bậc 4)", "Vous organisez un pique-nique pour 6 personnes. Écrivez votre liste de courses (8 produits avec une quantité) et le magasin pour chaque produit.", ["___"]);
A("TV8", "Bài mẫu: deux baguettes (à la boulangerie) • un kilo de tomates (au marché) • un morceau de fromage (à la fromagerie) • huit tranches de jambon (à la charcuterie) • un paquet de chips (au supermarché) • deux bouteilles d'eau (au supermarché) • une tarte aux fraises (à la pâtisserie) • un kilo de cerises (au marché).");

// ================= 3. NGỮ PHÁP =================
BR();
H1("3. Ngữ pháp");
// ---- 3.1
H2("3.1 Mạo từ bộ phận du, de la, de l', des");
H3("a) Văn bản dẫn nhập: bữa sáng nhà Garnier");
P("_Chez les Garnier, le petit-déjeuner, c'est sacré ! Monsieur Garnier boit du café et il mange du pain avec du beurre et de la confiture. Madame Garnier préfère le thé : elle boit du thé vert et elle mange des céréales avec du lait. Les enfants, Hugo et Zoé, boivent du chocolat chaud. Hugo adore les croissants, mais Zoé préfère le pain. Le dimanche, ils mangent des crêpes et ils boivent de l'eau ou du jus d'orange. Et vous, qu'est-ce que vous mangez le matin ?_");
H3("b) Quan sát");
EX("", "", ["Gạch chân các từ đứng trước tên đồ ăn, đồ uống (du, de la, de l', des).", "So sánh: « il mange du pain » và « Zoé préfère le pain ». Vì sao một câu dùng du, câu kia dùng le?", "Khi nào dùng du, khi nào dùng de la, khi nào dùng de l'?"]);
H3("c) Quy tắc");
T(["Danh từ", "Mạo từ bộ phận", "Ví dụ"], [
  ["giống đực số ít", "du", "du pain, du café, du fromage"],
  ["giống cái số ít", "de la", "de la confiture, de la viande, de la salade"],
  ["trước nguyên âm hoặc h câm", "de l'", "de l'eau, de l'huile, de l'ail"],
  ["số nhiều", "des", "des céréales, des pâtes, des frites"],
], W3);
B("Mạo từ bộ phận chỉ **một phần, một lượng không đếm**: _Je bois **du** lait_ (một ít sữa, không nói bao nhiêu).");
B("Sau động từ chỉ **thích, không thích** (aimer, adorer, préférer, détester), dùng mạo từ xác định **le, la, l', les** vì nói về cả loại: _J'aime **le** café. Je bois **du** café._");
B("Vật đếm được, một cái: **un, une**: _Je mange **une** pomme_ (một quả). Một lượng không đếm: _Je mange **de la** salade._");
B("Động từ thường đi với mạo từ bộ phận: manger, boire, prendre, acheter, vouloir, il y a, faire (de la soupe).");
H3("d) Ví dụ");
B("_Tu veux du thé ?_ • _Il y a de la salade dans le frigo._ • _Je prends de l'eau, s'il vous plaît._ • _Elle achète des fruits au marché._ • _Nous mangeons du riz tous les jours._ • _J'adore le chocolat : je mange du chocolat tous les soirs._ • _Il boit un café_ (một tách) / _Il boit du café_ (cà phê nói chung).");
H3("e) Người Việt hay sai");
T(["Câu sai", "Câu đúng", "Giải thích"], [
  ["Je mange pain.", "Je mange du pain.", "Tiếng Pháp cần mạo từ trước danh từ"],
  ["Je bois le café le matin.", "Je bois du café le matin.", "Một lượng: du"],
  ["J'aime du chocolat.", "J'aime le chocolat.", "Sau aimer: le, la, les"],
  ["Je voudrais de la eau.", "Je voudrais de l'eau.", "Trước nguyên âm: de l'"],
  ["Il mange de les frites.", "Il mange des frites.", "de + les = des"],
], W3);
H3("f) Bài tập");
EX("Bài NP1.1 (Bậc 1) Chọn mạo từ", "Choisissez.", ["Je bois (du / de la) ___ lait.", "Tu veux (du / de la) ___ confiture ?", "Il mange (de l' / du) ___ ail.", "Nous achetons (des / du) ___ pommes.", "Elle prend (du / de la) ___ soupe.", "Vous voulez (de l' / de la) ___ eau ?", "On mange (des / de la) ___ pâtes ce soir.", "Je prends (du / des) ___ fromage.", "Ils boivent (du / de la) ___ limonade.", "Tu mets (de l' / du) ___ huile ?"]);
A("NP1.1", "1. du • 2. de la • 3. de l' • 4. des • 5. de la • 6. de l' • 7. des • 8. du • 9. de la • 10. de l'");
EX("Bài NP1.2 (Bậc 2) du, de la, de l', des hay le, la, l', les?", "Complétez.", ["J'adore ___ fraises.", "Le matin, je mange ___ céréales.", "Il déteste ___ poisson.", "Tu veux ___ eau ?", "Nous aimons ___ cuisine vietnamienne.", "Je voudrais ___ pain, s'il vous plaît.", "Elle préfère ___ thé.", "Il y a ___ viande dans la soupe.", "Mes enfants aiment ___ glace.", "Au marché, j'achète ___ légumes."]);
A("NP1.2", "1. les • 2. des • 3. le • 4. de l' • 5. la • 6. du • 7. le • 8. de la • 9. la • 10. des");
EX("Bài NP1.3 (Bậc 3) Từ thích đến ăn", "Transformez comme dans l'exemple : J'aime le café. → Je bois du café. / J'aime les pommes. → Je mange des pommes.", ["J'aime le pain. → Je mange ___", "J'aime l'eau gazeuse. → Je bois ___", "J'aime la salade. → Je mange ___", "J'aime le thé. → Je bois ___", "J'aime les frites. → Je mange ___", "J'aime le fromage. → Je mange ___", "J'aime la limonade. → Je bois ___", "J'aime le riz. → Je mange ___", "J'aime les crevettes. → Je mange ___", "J'aime le jus d'orange. → Je bois ___"]);
A("NP1.3", "1. du pain • 2. de l'eau gazeuse • 3. de la salade • 4. du thé • 5. des frites • 6. du fromage • 7. de la limonade • 8. du riz • 9. des crevettes • 10. du jus d'orange");
EX("Bài NP1.4 (Bậc 4) Bữa sáng của em", "Écrivez 5 phrases sur votre petit-déjeuner et celui d'une personne de votre famille (avec du, de la, de l', des et un verbe d'opinion).", ["___"]);
A("NP1.4", "Bài mẫu: Le matin, je mange du pain avec des œufs. Je bois du lait. Ma mère prend du phở et elle boit du café. J'adore le chocolat, mais je ne mange pas de chocolat le matin. Le dimanche, nous mangeons des crêpes.");

// ---- 3.2
H2("3.2 Phủ định với pas de");
H3("a) Văn bản dẫn nhập: tủ lạnh trống của Thomas");
P("_Thomas est étudiant. Ce soir, il a faim, mais son frigo est presque vide ! Il n'y a pas de viande, il n'y a pas de légumes et il n'y a plus de lait. Il y a encore du beurre et un peu de fromage, mais il n'y a pas de pain. « Bon, je ne mange pas de pâtes ce soir, je n'ai pas de sauce. » Thomas téléphone à son amie Inès : « Tu as des œufs ? On fait une omelette ? » Inès répond : « Désolée, je n'ai pas d'œufs. Mais ce n'est pas un problème : on va au restaurant ! »_");
H3("b) Quan sát");
EX("", "", ["Tìm các câu phủ định trong văn bản. Sau « pas », mạo từ du, de la, des đổi thành gì?", "Trước « œufs », vì sao viết « pas d' »?", "Câu « ce n'est pas un problème » có dùng « de » không? Vì sao?"]);
H3("c) Quy tắc");
T(["Câu khẳng định", "Câu phủ định", "Quy tắc"], [
  ["Je mange **du** pain.", "Je ne mange **pas de** pain.", "du → de"],
  ["Il boit **de la** bière.", "Il ne boit **pas de** bière.", "de la → de"],
  ["Tu veux **de l'**eau ?", "Je ne veux **pas d'**eau.", "de l' → d'"],
  ["J'achète **des** œufs.", "Je n'achète **pas d'**œufs.", "des → d' (trước nguyên âm)"],
  ["Il y a **un** croissant.", "Il n'y a **pas de** croissant.", "un, une → de"],
  ["J'aime **le** poisson.", "Je n'aime **pas le** poisson.", "le, la, les **giữ nguyên**"],
  ["C'est **du** thé.", "Ce n'est **pas du** thé, c'est du café.", "Sau être: giữ nguyên"],
], W3);
B("**ne... plus de** (không còn nữa) theo cùng quy tắc: _Il n'y a plus **de** lait._");
B("Với từ chỉ không ăn uống bao giờ: _Je ne bois **jamais de** café_ (ôn Chủ đề 3).");
B("Trong văn nói thân mật, người Pháp hay bỏ « ne », nhưng khi thi và khi viết, hãy giữ đủ **ne... pas**.");
H3("d) Ví dụ");
B("_Je ne mange pas de viande, je suis végétarien._ • _Il n'y a pas de sucre dans mon café._ • _Nous n'avons pas d'enfants._ • _Elle n'achète pas de bonbons._ • _Je n'aime pas les bananes_ (giữ les). • _Désolé, nous n'avons plus de croissants._");
H3("e) Người Việt hay sai");
T(["Câu sai", "Câu đúng", "Giải thích"], [
  ["Je ne mange pas du pain.", "Je ne mange pas de pain.", "Sau pas: de"],
  ["Il n'y a pas des œufs.", "Il n'y a pas d'œufs.", "des → d' trước nguyên âm"],
  ["Je ne aime pas le lait.", "Je n'aime pas le lait.", "ne → n' trước nguyên âm"],
  ["Je n'aime pas de poisson.", "Je n'aime pas le poisson.", "Sau aimer: giữ le"],
  ["Je mange pas de viande.", "Je ne mange pas de viande.", "Khi viết: đủ ne... pas"],
], W3);
H3("f) Bài tập");
EX("Bài NP2.1 (Bậc 1) Đúng hay sai?", "Vrai (V) ou faux (F) ? Corrigez les phrases fausses.", ["Je ne bois pas de café.", "Il n'y a pas du lait.", "Nous ne mangeons pas de viande.", "Tu n'as pas des enfants ?", "Elle n'aime pas le fromage.", "Je n'achète pas de œufs.", "Ce n'est pas du sucre, c'est du sel.", "Ils ne prennent pas de dessert.", "Je n'aime pas de pommes.", "Il n'y a plus de pain."]);
A("NP2.1", "1 V • 2 F: Il n'y a pas de lait. • 3 V • 4 F: Tu n'as pas d'enfants ? • 5 V • 6 F: Je n'achète pas d'œufs. • 7 V • 8 V • 9 F: Je n'aime pas les pommes. • 10 V");
EX("Bài NP2.2 (Bậc 2) Điền de, d', le, la, les", "Complétez.", ["Je ne bois pas ___ alcool.", "Il ne mange pas ___ porc.", "Nous n'aimons pas ___ poisson.", "Il n'y a plus ___ eau.", "Elle ne prend pas ___ sucre.", "Je ne déteste pas ___ légumes.", "Tu ne veux pas ___ frites ?", "Ils n'achètent pas ___ oranges.", "Je n'aime pas ___ cuisine épicée.", "Désolé, nous n'avons pas ___ croissants."]);
A("NP2.2", "1. d' • 2. de • 3. le • 4. d' • 5. de • 6. les • 7. de • 8. d' • 9. la • 10. de");
EX("Bài NP2.3 (Bậc 3) Trả lời phủ định", "Répondez négativement.", ["Tu bois du thé ? Non, ___", "Il y a des tomates ? Non, ___", "Vous voulez de l'eau ? Non, ___", "Elle mange de la viande ? Non, ___", "Tu aimes les crevettes ? Non, ___", "Vous avez des œufs ? Non, nous ___", "Ils prennent un dessert ? Non, ___", "C'est du poulet ? Non, ___ (du porc)", "Il y a encore du lait ? Non, ___ (plus)", "Tu achètes du fromage ? Non, ___"]);
A("NP2.3", "1. je ne bois pas de thé. • 2. il n'y a pas de tomates. • 3. je ne veux pas d'eau. • 4. elle ne mange pas de viande. • 5. je n'aime pas les crevettes. • 6. nous n'avons pas d'œufs. • 7. ils ne prennent pas de dessert. • 8. ce n'est pas du poulet, c'est du porc. • 9. il n'y a plus de lait. • 10. je n'achète pas de fromage.");
EX("Bài NP2.4 (Bậc 4) Thói quen ăn uống", "Écrivez 6 phrases : 3 choses que vous mangez ou buvez, 3 choses que vous ne mangez pas ou ne buvez pas (et pourquoi).", ["___"]);
A("NP2.4", "Bài mẫu: Je mange du riz tous les jours. Je bois de l'eau et du thé. J'aime les fruits, je mange des mangues. Je ne bois pas de café : je n'aime pas ça. Je ne mange pas de crevettes, je suis allergique. Le soir, je ne prends pas de dessert.");

// ---- 3.3
H2("3.3 Từ chỉ số lượng và đơn vị");
H3("a) Văn bản dẫn nhập: công thức crêpe");
P("_Les crêpes de Mamie Jeanne (pour 4 personnes) : 250 grammes de farine, un demi-litre de lait, 3 œufs, un peu de sel, deux cuillères de sucre et un peu de beurre. Mélangez la farine, les œufs et le lait. Attention : pas trop de sucre ! Laissez reposer une heure. Faites cuire les crêpes dans une poêle chaude. Avec les crêpes, mangez de la confiture ou du chocolat. Vous n'avez pas assez de lait ? Ajoutez un peu d'eau. Avec cette recette, il y a beaucoup de crêpes : quinze ou seize !_");
H3("b) Quan sát");
EX("", "", ["Tìm các từ chỉ số lượng: un peu, beaucoup, trop, assez. Sau các từ này là từ gì?", "So sánh « du lait » và « un demi-litre de lait ». Mạo từ thay đổi thế nào?", "Viết lại danh sách nguyên liệu bằng tiếng Việt."]);
H3("c) Quy tắc");
T(["Từ chỉ số lượng", "Nghĩa", "Ví dụ"], [
  ["beaucoup de", "nhiều", "Il mange beaucoup de légumes."],
  ["un peu de", "một chút, một ít (không đếm được)", "Je voudrais un peu de lait."],
  ["peu de", "ít (nghĩa tiêu cực)", "Il boit peu d'eau : ce n'est pas bien."],
  ["assez de", "đủ", "Nous avons assez de pain ?"],
  ["trop de", "quá nhiều", "Il y a trop de sel !"],
  ["pas de", "không có", "Pas de sucre, merci."],
  ["quelques", "vài (đếm được, không có de)", "J'achète quelques pommes."],
  ["un kilo de, une bouteille de, un paquet de...", "đơn vị (mục 2.6)", "Un paquet de riz."],
], W3);
B("Sau từ chỉ số lượng và sau đơn vị: luôn **de / d'**, không có le, la, du, des: _beaucoup **de** fruits_, _un peu **d'**eau_.");
B("**Số đếm + danh từ**, không có de: _trois œufs_, _deux baguettes_.");
B("**beaucoup** đi một mình sau động từ: _J'aime beaucoup les fruits_ (rất thích), _Il mange beaucoup_ (ăn nhiều).");
H3("d) Ví dụ");
B("_Mettez un peu de beurre._ • _Il y a beaucoup de monde au marché._ • _Tu as assez d'argent ?_ • _Je mange trop de chocolat !_ • _Je voudrais deux kilos de pommes de terre et quatre tranches de jambon._ • _Elle boit peu de café._");
H3("e) Người Việt hay sai");
T(["Câu sai", "Câu đúng", "Giải thích"], [
  ["beaucoup des fruits", "beaucoup de fruits", "Sau beaucoup: de"],
  ["un kilo des tomates", "un kilo de tomates", "Sau đơn vị: de"],
  ["un peu de pommes", "quelques pommes", "un peu de cho vật không đếm; vật đếm dùng quelques"],
  ["trois de œufs", "trois œufs", "Sau số: không có de"],
  ["une bouteille de l'eau", "une bouteille d'eau", "Không có mạo từ sau de"],
], W3);
H3("f) Bài tập");
EX("Bài NP3.1 (Bậc 1) Chọn đáp án", "Choisissez.", ["Il y a (beaucoup de / beaucoup des) ___ touristes.", "Un kilo (de / des) ___ carottes.", "Je voudrais (un peu de / quelques) ___ sucre.", "Il mange (quelques / un peu de) ___ fraises.", "Nous avons (assez de / assez du) ___ temps.", "Une bouteille (d' / de l') ___ huile.", "Il y a (trop de / trop du) ___ bruit.", "J'achète (trois / trois de) ___ baguettes.", "Elle boit (beaucoup / beaucoup d') ___ eau.", "Un paquet (de / du) ___ café."]);
A("NP3.1", "1. beaucoup de • 2. de • 3. un peu de • 4. quelques • 5. assez de • 6. d' • 7. trop de • 8. trois • 9. beaucoup d' • 10. de");
EX("Bài NP3.2 (Bậc 2) Điền de, d' hoặc ∅", "Complétez avec de, d' ou rien (∅).", ["Je voudrais un litre ___ lait.", "Il achète cinq ___ croissants.", "Nous mangeons beaucoup ___ légumes.", "Tu veux un peu ___ eau ?", "Elle prend quelques ___ cerises.", "Il n'y a pas assez ___ chaises.", "Une douzaine ___ œufs, s'il vous plaît.", "Il met trop ___ sel.", "J'achète deux ___ paquets de pâtes.", "Un morceau ___ fromage."]);
A("NP3.2", "1. de • 2. ∅ • 3. de • 4. d' • 5. ∅ • 6. de • 7. d' • 8. de • 9. ∅ • 10. de");
EX("Bài NP3.3 (Bậc 3) Viết lại với từ trong ngoặc", "Réécrivez avec le mot entre parenthèses.", ["Je mange du chocolat. (trop)", "Il boit de l'eau. (beaucoup)", "Nous achetons des tomates. (un kilo)", "Tu prends du sucre ? (un peu)", "Elle a de l'argent. (assez)", "Je voudrais du jambon. (quatre tranches)", "Il y a des œufs. (une douzaine)", "Ils boivent du jus. (une bouteille)", "Nous mangeons des fruits. (beaucoup)", "Il met du beurre. (un peu)"]);
A("NP3.3", "1. Je mange trop de chocolat. • 2. Il boit beaucoup d'eau. • 3. Nous achetons un kilo de tomates. • 4. Tu prends un peu de sucre ? • 5. Elle a assez d'argent. • 6. Je voudrais quatre tranches de jambon. • 7. Il y a une douzaine d'œufs. • 8. Ils boivent une bouteille de jus. • 9. Nous mangeons beaucoup de fruits. • 10. Il met un peu de beurre.");
EX("Bài NP3.4 (Bậc 4) Công thức của em", "Écrivez la recette simple d'un plat de votre pays (ingrédients avec quantités et 3 étapes).", ["___"]);
A("NP3.4", "Bài mẫu (nem rán, pour 4 personnes): 300 grammes de porc haché, un paquet de galettes de riz, deux carottes, un peu de champignons, un oignon, deux œufs, un peu de sel et de poivre, de l'huile. Mélangez la viande, les légumes et les œufs. Mettez un peu de mélange dans chaque galette et roulez. Faites cuire dans beaucoup d'huile chaude.");

// ---- 3.4
H2("3.4 Manger, boire, prendre, vouloir, pouvoir và je voudrais");
H3("a) Văn bản dẫn nhập: ở quán cà phê");
DLG(["**Serveur :** Bonjour ! Vous voulez boire quelque chose ?", "**Léa :** Oui, je voudrais un café, s'il vous plaît.", "**Marc :** Moi, je prends un jus d'orange. On peut manger ici ?", "**Serveur :** Bien sûr. Vous pouvez prendre un sandwich ou une salade.", "**Léa :** Nous voulons deux sandwichs au jambon, alors.", "**Marc :** Et j'aimerais aussi un croissant.", "**Serveur :** Désolé, nous ne pouvons pas servir de croissants l'après-midi. Ils boivent tous du café ici, vous savez !", "**Marc :** Ah, d'accord. Alors je bois juste mon jus."]);
H3("b) Quan sát");
EX("", "", ["Tìm các dạng của vouloir, pouvoir, boire, prendre trong đoạn hội thoại.", "« Je voudrais » và « je veux »: câu nào lịch sự hơn?", "Sau vouloir và pouvoir, động từ thứ hai ở dạng nào?"]);
H3("c) Quy tắc");
T(["", "vouloir (muốn)", "pouvoir (có thể)", "boire (uống)"], [
  ["je", "veux", "peux", "bois"], ["tu", "veux", "peux", "bois"], ["il / elle / on", "veut", "peut", "boit"],
  ["nous", "voulons", "pouvons", "buvons"], ["vous", "voulez", "pouvez", "buvez"], ["ils / elles", "veulent", "peuvent", "boivent"],
], W4);
B("**manger** (ăn) là động từ -er, nhưng _nous mang**e**ons_ (ôn Chủ đề 3). **prendre** (ăn, uống, lấy, gọi món): _je prends, tu prends, il prend, nous prenons, vous prenez, ils prennent_.");
B("**vouloir / pouvoir + động từ nguyên mẫu**: _Je veux **manger**. Tu peux **payer** par carte._");
B("Lịch sự khi mua hàng, gọi món: **je voudrais** (tôi muốn, lịch sự) và **j'aimerais** (tôi muốn, nhẹ nhàng). _Je veux_ nghe khá thẳng, dễ thành thô với người bán.");
B("Hỏi lịch sự: **Vous pouvez** + động từ ? _Vous pouvez répéter, s'il vous plaît ?_ • **Je peux** + động từ ? _Je peux payer par carte ?_");
B("Ở nhà hàng: **prendre** dùng để gọi món: _Je prends le menu à 15 €. Comme dessert, je prends une glace._");
H3("d) Ví dụ");
B("_Qu'est-ce que vous voulez manger ?_ • _Je voudrais un kilo de pommes, s'il vous plaît._ • _Nous buvons de l'eau pendant le repas._ • _Tu peux acheter du pain ?_ • _Les enfants veulent une glace._ • _J'aimerais réserver une table pour deux._ • _On ne peut pas manger dans la bibliothèque._");
H3("e) Người Việt hay sai");
T(["Câu sai", "Câu đúng", "Giải thích"], [
  ["Je veux un café ! (với người phục vụ)", "Je voudrais un café, s'il vous plaît.", "Lịch sự: je voudrais"],
  ["Nous boivons de l'eau.", "Nous buvons de l'eau.", "nous buvons (bất quy tắc)"],
  ["Ils veut manger.", "Ils veulent manger.", "ils veulent"],
  ["Tu peux payes par carte ?", "Tu peux payer par carte ?", "Sau pouvoir: nguyên mẫu"],
  ["Je voudrais de manger.", "Je voudrais manger.", "Không có de sau voudrais + động từ"],
], W3);
H3("f) Bài tập");
EX("Bài NP4.1 (Bậc 1) Chọn dạng đúng", "Choisissez.", ["Nous (buvons / boivons) ___ du thé.", "Tu (veux / veut) ___ un dessert ?", "Ils (peuvent / pouvent) ___ venir demain.", "Je (bois / boit) ___ de l'eau.", "Vous (voulez / voulons) ___ commander ?", "Elle (peut / peux) ___ payer par carte.", "Ils (boivent / buvent) ___ du jus.", "On (veut / veulent) ___ une table pour quatre.", "Je (peux / peut) ___ goûter ?", "Nous (voulons / voulez) ___ deux cafés."]);
A("NP4.1", "1. buvons • 2. veux • 3. peuvent • 4. bois • 5. voulez • 6. peut • 7. boivent • 8. veut • 9. peux • 10. voulons");
EX("Bài NP4.2 (Bậc 2) Chia động từ", "Conjuguez au présent.", ["Qu'est-ce que tu ___ (boire) le matin ?", "Nous ___ (vouloir) un menu enfant.", "Vous ___ (pouvoir) répéter, s'il vous plaît ?", "Elles ___ (manger) à la cantine.", "Je ___ (prendre) le plat du jour.", "Les enfants ___ (boire) du lait.", "Tu ___ (pouvoir) acheter des œufs ?", "Il ___ (vouloir) une glace.", "Nous ___ (manger) du poisson le vendredi.", "Vous ___ (prendre) un dessert ?"]);
A("NP4.2", "1. bois • 2. voulons • 3. pouvez • 4. mangent • 5. prends • 6. boivent • 7. peux • 8. veut • 9. mangeons • 10. prenez");
EX("Bài NP4.3 (Bậc 3) Nói lịch sự hơn", "Rendez les phrases plus polies avec je voudrais, j'aimerais ou vous pouvez.", ["Je veux un kilo de tomates.", "Donnez-moi l'addition.", "Je veux réserver une table.", "Répétez le prix.", "Je veux un café au lait.", "Donnez-moi un sac.", "Je veux payer par carte.", "Je veux deux baguettes.", "Apportez la carte.", "Je veux goûter le fromage."]);
A("NP4.3", "1. Je voudrais un kilo de tomates, s'il vous plaît. • 2. Vous pouvez m'apporter l'addition, s'il vous plaît ? / L'addition, s'il vous plaît. • 3. J'aimerais réserver une table. • 4. Vous pouvez répéter le prix, s'il vous plaît ? • 5. Je voudrais un café au lait. • 6. Vous pouvez me donner un sac, s'il vous plaît ? • 7. Je voudrais payer par carte. / Je peux payer par carte ? • 8. Je voudrais deux baguettes. • 9. Vous pouvez apporter la carte, s'il vous plaît ? • 10. J'aimerais goûter le fromage.");
EX("Bài NP4.4 (Bậc 4) Ở quán cà phê", "[TP] Vous êtes au café avec un collègue. / [JR] Vous êtes au snack avec un ami. Écrivez un petit dialogue (8 répliques) avec vouloir, pouvoir, boire, prendre et je voudrais.", ["___"]);
A("NP4.4", "Bài mẫu: Serveur : Bonjour, vous voulez boire quelque chose ? • Lan : Je voudrais un thé, s'il vous plaît. • Paul : Moi, je prends un café. • Serveur : Vous voulez manger ? • Lan : Oui, on peut avoir deux croissants ? • Serveur : Bien sûr. • Paul : Je peux payer par carte ? • Serveur : Oui, pas de problème.");

// ---- 3.5
H2("3.5 Combien, combien de và số 100 đến 1 000");
H3("a) Văn bản dẫn nhập: bảng giá ở chợ");
DLG(["**Cliente :** Bonjour ! Les fraises, c'est combien ?", "**Marchand :** Quatre euros cinquante la barquette de cinq cents grammes.", "**Cliente :** Et les tomates, combien coûte le kilo ?", "**Marchand :** Deux euros quatre-vingt-dix.", "**Cliente :** Alors, je voudrais deux kilos de tomates et une barquette de fraises.", "**Marchand :** Vous voulez combien de citrons ? Ils sont en promotion : trois pour un euro.", "**Cliente :** Trois, merci. Ça fait combien en tout ?", "**Marchand :** Ça fait onze euros trente. Avec un billet de cent euros ? Oh là là, je n'ai pas assez de monnaie !"]);
H3("b) Quan sát");
EX("", "", ["Tìm các câu hỏi có « combien ». Khi nào dùng « combien de »?", "« cinq cents grammes » và « deux cent cinquante grammes »: chữ « cents » có s khi nào?", "Tìm ba cách hỏi giá trong đoạn hội thoại."]);
H3("c) Quy tắc");
T(["Muốn hỏi", "Câu hỏi", "Trả lời"], [
  ["Giá một món", "C'est combien ? / Combien ça coûte ? / Combien coûte le kilo ?", "Deux euros cinquante."],
  ["Tổng tiền", "Ça fait combien (en tout) ? / Je vous dois combien ?", "Ça fait douze euros."],
  ["Số lượng", "Combien de + danh từ ? Vous voulez combien de pommes ?", "Six, s'il vous plaît."],
  ["Số lượng (người bán hỏi)", "Combien en voulez-vous ? / Combien vous en voulez ?", "Un kilo."],
], W3);
T(["Số", "Viết", "Ghi chú"], [
  ["100", "cent", "không có « un » trước cent"],
  ["101, 150", "cent un, cent cinquante", ""],
  ["200", "deux cents", "cents có s khi chẵn trăm"],
  ["250", "deux cent cinquante", "không có s khi có số theo sau"],
  ["300 đến 900", "trois cents, quatre cents... neuf cents", ""],
  ["580", "cinq cent quatre-vingts", "quatre-vingts có s khi đứng cuối"],
  ["999", "neuf cent quatre-vingt-dix-neuf", ""],
  ["1 000", "mille", "mille không bao giờ có s, không có « un »"],
], W3);
B("Viết số lớn kiểu Pháp: **1 000** (khoảng trắng), giá **1 250,00 €**. Dấu phẩy là phần thập phân.");
B("Chính tả 1990 cho phép nối mọi số bằng gạch nối: _deux-cent-cinquante_. Cả hai cách đều được chấp nhận khi thi.");
H3("d) Ví dụ");
B("_Combien coûte ce gâteau ? Vingt-deux euros._ • _Tu veux combien de croissants ?_ • _Ce vélo coûte trois cent cinquante euros._ • _Il y a deux cents élèves dans mon collège._ • _L'ordinateur coûte mille euros._ • _Je vous dois combien ?_");
H3("e) Người Việt hay sai");
T(["Câu sai", "Câu đúng", "Giải thích"], [
  ["Combien des pommes ?", "Combien de pommes ?", "combien de + danh từ"],
  ["un cent euros", "cent euros", "Không có un trước cent, mille"],
  ["deux cent euros", "deux cents euros", "Chẵn trăm: cents"],
  ["trois cents vingt", "trois cent vingt", "Có số theo sau: cent"],
  ["deux milles", "deux mille", "mille không có s"],
  ["Combien c'est coûte ?", "Combien ça coûte ? / C'est combien ?", "Không trộn hai mẫu"],
], W3);
H3("f) Bài tập");
EX("Bài NP5.1 (Bậc 1) Chọn cách viết đúng", "Choisissez.", ["200 : (deux cents / deux cent)", "350 : (trois cents cinquante / trois cent cinquante)", "100 : (cent / un cent)", "1 000 : (mille / un mille)", "480 : (quatre cent quatre-vingts / quatre cents quatre-vingt)", "600 : (six cents / six cent)", "2 000 : (deux mille / deux milles)", "715 : (sept cent quinze / sept cents quinze)", "900 : (neuf cents / neuf cent)", "120 : (cent vingt / cent-et-vingt)"]);
A("NP5.1", "1. deux cents • 2. trois cent cinquante • 3. cent • 4. mille • 5. quatre cent quatre-vingts • 6. six cents • 7. deux mille • 8. sept cent quinze • 9. neuf cents • 10. cent vingt");
EX("Bài NP5.2 (Bậc 2) Viết số bằng chữ", "Écrivez en lettres.", ["150 = ___", "200 = ___", "275 = ___", "300 = ___", "460 = ___", "500 = ___", "690 = ___", "780 = ___", "850 = ___", "1 000 = ___"]);
A("NP5.2", "1. cent cinquante • 2. deux cents • 3. deux cent soixante-quinze • 4. trois cents • 5. quatre cent soixante • 6. cinq cents • 7. six cent quatre-vingt-dix • 8. sept cent quatre-vingts • 9. huit cent cinquante • 10. mille");
EX("Bài NP5.3 (Bậc 3) Đặt câu hỏi", "Posez la question pour la partie en gras.", ["Les cerises coûtent **6 € le kilo**.", "Je voudrais **trois** baguettes.", "Ça fait **15,40 €** en tout.", "Il y a **deux cents** élèves.", "J'achète **six** œufs.", "Le menu coûte **18 €**.", "Elle a **trois** enfants.", "Le vélo coûte **350 €**.", "Je prends **deux** croissants.", "Le livre coûte **12 €**."]);
A("NP5.3", "1. Combien coûtent les cerises ? / Les cerises, c'est combien ? • 2. Vous voulez combien de baguettes ? • 3. Ça fait combien en tout ? • 4. Il y a combien d'élèves ? • 5. Tu achètes combien d'œufs ? • 6. Combien coûte le menu ? • 7. Elle a combien d'enfants ? • 8. Combien coûte le vélo ? • 9. Tu prends combien de croissants ? • 10. Combien coûte le livre ?");
EX("Bài NP5.4 (Bậc 4) Giá ở nước em", "Écrivez 6 phrases : le prix de 6 choses au Vietnam en euros (environ), avec combien et des nombres de 100 à 1 000 si possible.", ["___"]);
A("NP5.4", "Bài mẫu: Au Vietnam, un bol de phở coûte environ deux euros. Un café coûte un euro. Un kilo de mangues coûte deux euros cinquante. Un vélo coûte environ cent cinquante euros. Un téléphone coûte trois cents euros. Un ordinateur portable coûte environ six cents euros.");

// ================= 4. GIAO TIẾP =================
BR();
H1("4. Giao tiếp");
dialog("4.1 [TP] Ở hàng rau quả ngoài chợ", [
  "**Marchande :** Bonjour madame ! Qu'est-ce que je vous sers ?",
  "**Hoa :** Bonjour ! Je voudrais un kilo de tomates, s'il vous plaît.",
  "**Marchande :** Voilà. Et avec ceci ?",
  "**Hoa :** Les fraises, c'est combien ?",
  "**Marchande :** Quatre euros la barquette. Elles sont très bonnes, elles viennent de la région.",
  "**Hoa :** Bon, une barquette alors. Vous avez des mangues ?",
  "**Marchande :** Non, désolée, je n'ai pas de mangues. Mais j'ai des pêches et des abricots.",
  "**Hoa :** Alors, quatre pêches, s'il vous plaît.",
  "**Marchande :** Très bien. Ce sera tout ?",
  "**Hoa :** Oui, c'est tout. Ça fait combien ?",
  "**Marchande :** Alors, tomates deux euros quatre-vingts, fraises quatre euros, pêches deux euros vingt. Ça fait neuf euros.",
  "**Hoa :** Voilà un billet de dix euros.",
  "**Marchande :** Et voici un euro de monnaie. Merci, bonne journée !",
  "**Hoa :** Merci, au revoir !",
],
  "Người bán: Chào chị! Chị lấy gì ạ? • Hoa: Chào chị! Tôi muốn một ký cà chua. • Người bán: Đây ạ. Còn gì nữa không? • Hoa: Dâu tây bao nhiêu tiền? • Người bán: Bốn euro một hộp. Dâu rất ngon, trồng ở vùng này. • Hoa: Vậy lấy một hộp. Chị có xoài không? • Người bán: Không, xin lỗi, tôi không có xoài. Nhưng tôi có đào và mơ. • Hoa: Vậy cho bốn quả đào. • Người bán: Được ạ. Vậy là đủ chưa? • Hoa: Vâng, đủ rồi. Bao nhiêu tiền? • Người bán: Cà chua 2,80 euro, dâu 4 euro, đào 2,20 euro. Tất cả 9 euro. • Hoa: Đây là tờ 10 euro. • Người bán: Thối lại chị 1 euro. Cảm ơn, chúc chị một ngày tốt lành! • Hoa: Cảm ơn, chào chị!",
  ["Qu'est-ce que Hoa achète d'abord ?", "Combien coûte une barquette de fraises ?", "Pourquoi Hoa n'achète pas de mangues ?", "Combien de pêches achète-t-elle ?", "Hoa paie combien ? Combien de monnaie reçoit-elle ?"],
  "HT 4.1", "1. Un kilo de tomates. • 2. Quatre euros. • 3. La marchande n'a pas de mangues. • 4. Quatre. • 5. Neuf euros (avec un billet de dix euros) ; elle reçoit un euro.");
dialog("4.2 [TP] Gọi món ở nhà hàng", [
  "**Serveur :** Bonsoir, vous avez réservé ?",
  "**M. Duval :** Oui, une table pour deux, au nom de Duval.",
  "**Serveur :** Très bien, suivez-moi. Voici la carte.",
  "**Serveur :** Vous avez choisi ?",
  "**Mme Duval :** Oui. Moi, je prends le menu à dix-huit euros. En entrée, la soupe à l'oignon.",
  "**Serveur :** Et comme plat ?",
  "**Mme Duval :** Le poisson avec du riz, s'il vous plaît.",
  "**M. Duval :** Pour moi, un steak frites. Je ne prends pas d'entrée.",
  "**Serveur :** Quelle cuisson pour le steak ?",
  "**M. Duval :** À point, s'il vous plaît.",
  "**Serveur :** Et comme boisson ?",
  "**M. Duval :** Une carafe d'eau et deux verres de vin rouge.",
  "**Serveur :** Parfait. Vous prendrez un dessert ?",
  "**Mme Duval :** Peut-être après. Vous pouvez nous apporter du pain, s'il vous plaît ?",
  "**Serveur :** Bien sûr, tout de suite.",
],
  "Người phục vụ: Chào ông bà, ông bà đã đặt bàn chưa ạ? • Ông Duval: Rồi, một bàn cho hai người, tên Duval. • Người phục vụ: Vâng, mời theo tôi. Đây là thực đơn. • Người phục vụ: Ông bà chọn xong chưa ạ? • Bà Duval: Rồi. Tôi lấy suất ăn 18 euro. Món khai vị là súp hành. • Người phục vụ: Còn món chính? • Bà Duval: Cá với cơm. • Ông Duval: Phần tôi, một bít tết khoai tây chiên. Tôi không lấy khai vị. • Người phục vụ: Thịt bò làm chín mức nào ạ? • Ông Duval: Chín vừa. • Người phục vụ: Còn đồ uống? • Ông Duval: Một bình nước và hai ly vang đỏ. • Người phục vụ: Vâng. Ông bà dùng tráng miệng không ạ? • Bà Duval: Có lẽ để sau. Anh mang giúp chúng tôi ít bánh mì được không? • Người phục vụ: Vâng, có ngay.",
  ["La table est pour combien de personnes ?", "Combien coûte le menu de Mme Duval ?", "Qu'est-ce que Mme Duval prend comme plat ?", "M. Duval prend une entrée ?", "Qu'est-ce qu'ils boivent ?"],
  "HT 4.2", "1. Pour deux personnes. • 2. Dix-huit euros. • 3. Le poisson avec du riz. • 4. Non, il ne prend pas d'entrée. • 5. Une carafe d'eau et deux verres de vin rouge.");
dialog("4.3 [JR] Ở căng tin trường", [
  "**Léo :** Salut Mai ! Tu manges à la cantine aujourd'hui ?",
  "**Mai :** Oui ! Qu'est-ce qu'il y a au menu ?",
  "**Léo :** En entrée, il y a de la salade de carottes ou de la soupe.",
  "**Mai :** Beurk, je n'aime pas les carottes. Je prends la soupe. Et comme plat ?",
  "**Léo :** Du poulet avec des frites, ou des pâtes aux légumes pour les végétariens.",
  "**Mai :** Super, j'adore les frites ! Tu prends quoi, toi ?",
  "**Léo :** Les pâtes. Je ne mange pas de viande.",
  "**Mai :** Ah bon ? Tu es végétarien ?",
  "**Léo :** Oui, depuis un an. Je mange du poisson, mais pas de viande.",
  "**Mai :** Et le dessert, c'est quoi ?",
  "**Léo :** Un yaourt ou une pomme.",
  "**Mai :** Je prends un yaourt. Tu peux me passer un plateau, s'il te plaît ?",
  "**Léo :** Tiens. Dépêche-toi, la cantine ferme à 13 h 15 !",
],
  "Léo: Chào Mai! Hôm nay bạn ăn ở căng tin không? • Mai: Có! Thực đơn có gì? • Léo: Khai vị có xà lách cà rốt hoặc súp. • Mai: Eo, mình không thích cà rốt. Mình lấy súp. Còn món chính? • Léo: Gà với khoai tây chiên, hoặc mì Ý rau củ cho người ăn chay. • Mai: Tuyệt, mình mê khoai tây chiên! Bạn lấy gì? • Léo: Mì Ý. Mình không ăn thịt. • Mai: Thật à? Bạn ăn chay à? • Léo: Ừ, được một năm rồi. Mình ăn cá nhưng không ăn thịt. • Mai: Còn tráng miệng là gì? • Léo: Một hộp sữa chua hoặc một quả táo. • Mai: Mình lấy sữa chua. Bạn đưa giúp mình cái khay được không? • Léo: Đây. Nhanh lên, căng tin đóng cửa lúc 13 giờ 15!",
  ["Pourquoi Mai ne prend pas la salade ?", "Qu'est-ce que Mai prend comme plat ?", "Pourquoi Léo prend les pâtes ?", "Léo mange du poisson ?", "La cantine ferme à quelle heure ?"],
  "HT 4.3", "1. Elle n'aime pas les carottes. • 2. Du poulet avec des frites. • 3. Il ne mange pas de viande, il est végétarien. • 4. Oui. • 5. À 13 h 15.");
dialog("4.4 [JR] Ở quầy đồ ăn rạp phim", [
  "**Vendeur :** Bonjour ! Qu'est-ce que tu veux ?",
  "**Nina :** Bonjour ! Je voudrais un pop-corn, s'il vous plaît.",
  "**Vendeur :** Petit, moyen ou grand ?",
  "**Nina :** C'est combien, le grand ?",
  "**Vendeur :** Sept euros. Le moyen, cinq euros, et le petit, trois euros cinquante.",
  "**Nina :** Un moyen, alors. Sucré, s'il vous plaît.",
  "**Vendeur :** Et avec ça, une boisson ?",
  "**Nina :** Oui, une bouteille d'eau. Vous avez du jus de pomme ?",
  "**Vendeur :** Non, désolé, il n'y a plus de jus. J'ai de l'eau, du coca et de la limonade.",
  "**Nina :** Une limonade, alors.",
  "**Vendeur :** Ça fait huit euros en tout.",
  "**Nina :** Je peux payer par carte ?",
  "**Vendeur :** Oui, bien sûr. Bon film !",
],
  "Người bán: Chào em! Em muốn gì? • Nina: Chào anh! Em muốn một bỏng ngô. • Người bán: Nhỏ, vừa hay lớn? • Nina: Loại lớn bao nhiêu tiền ạ? • Người bán: Bảy euro. Loại vừa năm euro, loại nhỏ ba euro rưỡi. • Nina: Vậy một loại vừa. Vị ngọt ạ. • Người bán: Thêm đồ uống không? • Nina: Có, một chai nước. Anh có nước táo không? • Người bán: Không, xin lỗi, hết nước ép rồi. Anh có nước lọc, coca và nước chanh có ga. • Nina: Vậy một nước chanh có ga. • Người bán: Tất cả tám euro. • Nina: Em trả bằng thẻ được không? • Người bán: Được chứ. Xem phim vui nhé!",
  ["Combien coûte le grand pop-corn ?", "Quelle taille Nina choisit-elle ?", "Le pop-corn est sucré ou salé ?", "Pourquoi Nina ne prend pas de jus de pomme ?", "Nina paie comment ?"],
  "HT 4.4", "1. Sept euros. • 2. Moyen. • 3. Sucré. • 4. Il n'y a plus de jus. • 5. Par carte.");

H2("4.5 Mẫu câu chức năng");
T(["Chức năng", "Mẫu câu", "Ghi chú"], [
  ["Chào khi vào cửa hàng", "Bonjour madame / monsieur !", "Luôn chào trước khi hỏi, người Pháp rất chú ý"],
  ["Người bán hỏi", "Qu'est-ce que je vous sers ? / Vous désirez ? / Je peux vous aider ?", "Các câu mở đầu của người bán"],
  ["Hỏi có hàng không", "Vous avez des mangues ? / Est-ce qu'il y a du pain aux céréales ?", ""],
  ["Xin mua", "Je voudrais un kilo de pommes, s'il vous plaît. / J'aimerais deux croissants.", "Lịch sự"],
  ["Nói số lượng", "Une douzaine, s'il vous plaît. / Six, merci. / Un peu moins, s'il vous plaît.", ""],
  ["Hỏi giá một món", "C'est combien ? / Combien ça coûte ? / Combien coûte le kilo ?", ""],
  ["Người bán hỏi thêm", "Et avec ceci ? / Ce sera tout ? / Autre chose ?", ""],
  ["Kết thúc mua", "C'est tout, merci. / Ce sera tout.", ""],
  ["Hỏi tổng tiền", "Ça fait combien ? / Je vous dois combien ?", ""],
  ["Trả tiền", "Voilà dix euros. / Je peux payer par carte ? / Je paie en espèces.", ""],
  ["Nhận tiền thối", "Voici votre monnaie. / Merci, gardez la monnaie.", "Gardez la monnaie: không lấy tiền thối"],
  ["Nói giá đắt", "C'est un peu cher. / Vous avez moins cher ?", ""],
  ["Gọi món", "Je prends le menu. / Comme plat, je voudrais... / En dessert, une glace.", "Ở nhà hàng"],
  ["Hỏi món", "Qu'est-ce que c'est, le « plat du jour » ? / Il y a de la viande dans ce plat ?", ""],
  ["Nói không ăn được", "Je ne mange pas de porc. / Je suis végétarien(ne). / Je suis allergique aux noix.", ""],
  ["Gọi người phục vụ", "S'il vous plaît ! / Excusez-moi !", "Không gọi « Garçon ! »"],
  ["Xin tính tiền", "L'addition, s'il vous plaît.", ""],
  ["Khen món", "C'est délicieux ! / C'est très bon !", ""],
  ["Không nghe rõ giá", "Pardon ? Vous pouvez répéter le prix, s'il vous plaît ?", "Câu cứu nguy quan trọng khi thi"],
  ["Chào khi đi", "Merci, au revoir ! / Bonne journée ! / Bonne soirée !", ""],
], W3);
H2("4.6 Đóng vai");
EX("", null, [
  "**Tình huống 1 (dùng chung). Ở tiệm bánh mì.** Thẻ vai A (khách): mua hai baguette, ba croissant và một bánh ngọt cho sinh nhật, hỏi giá, trả bằng tờ 20 euro. Thẻ vai B (người bán) [HÌNH: bảng giá tiệm bánh: baguette 1,20 € • croissant 1,10 € • pain au chocolat 1,30 € • tarte aux fraises 18 € • gâteau au chocolat 22 € • éclair 2,50 €]: chào, hỏi thêm, báo hết bánh sô-cô-la, tính tiền, thối lại.",
  "**Tình huống 2 [TP]. Ở quán cà phê.** Thẻ vai A (khách): gọi đồ uống và đồ ăn cho hai người, hỏi có món chay không, xin hóa đơn. Thẻ vai B (người phục vụ): giới thiệu món trong ngày, báo hết một món, tính tiền.",
  "**Tình huống 2 [JR]. Mua quà ở cửa hàng.** Thẻ vai A (khách): mua quà sinh nhật cho bạn, chỉ có 15 euro, hỏi giá ba món, chọn một món. Thẻ vai B (người bán) [HÌNH: kệ quà: bút 3 € • cốc 8 € • móc khóa 4,50 € • áo phông 16 € • sổ tay 6 €]: gợi ý món, nói giá, tính tiền.",
  "**Tình huống 3. Chuẩn bị bữa tiệc.** A và B cùng lập danh sách mua đồ cho bữa tiệc 8 người với 50 euro. Mỗi người đề nghị 4 món kèm số lượng, hai người thống nhất, rồi tính tổng tiền với bảng giá [HÌNH: bảng giá siêu thị: pain 1,20 € • tomates 1,99 € le kilo • fromage 2,20 € • jambon (4 tranches) 2,50 € • chips 1,50 € • eau (6 bouteilles) 2,40 € • jus d'orange 1,60 € • gâteau 9 € • pommes 2,60 € le kilo • poulet 7,50 € • yaourts (8) 1,80 € • bonbons 2 €].",
]);

// ================= 5. NGỮ ÂM =================
H1("5. Ngữ âm và chính tả");
H2("5.1 Ba âm mũi [ɑ̃], [ɔ̃], [ɛ̃]");
P("Tiếng Pháp có nguyên âm mũi: hơi đi ra cả miệng lẫn mũi, và **không có phụ âm n hay ng ở cuối**. Người Việt hay đọc _vin_ thành « vanh », _bon_ thành « bông » (có âm ng ở cuối): đó là lỗi. Mẹo: đọc nguyên âm, giữ nguyên miệng, cho hơi ra mũi, lưỡi **không chạm** vòm miệng.");
T(["Âm", "Cách viết", "Miệng", "Ví dụ"], [
  ["[ɑ̃]", "an, am, en, em", "Miệng mở rộng, môi không tròn, gần « a » kéo dài qua mũi", "vent, blanc, viande, cent, jambon, enfant"],
  ["[ɔ̃]", "on, om", "Môi tròn và nhỏ, gần « ô » qua mũi", "vont, bon, poisson, oignon, combien, nombre"],
  ["[ɛ̃]", "in, im, ain, ein, un, um, (i)en", "Miệng hé, môi căng ngang, gần « e » qua mũi", "vin, pain, bain, plein, un, parfum, italien"],
], W4);
P("20 từ luyện: _pain, vin, viande, jambon, poisson, oignon, citron, orange, menthe, gourmand, bonbon, lapin, combien, cinquante, cent, croissant, blanc, vingt, melon, saumon_.");
NOTE("Chú ý:", "Khi sau n hoặc m là một nguyên âm (hoặc một n, m nữa), **không có âm mũi**: _ba**n**ane_ [banan], _to**m**ate_, _a**nn**ée_, _po**mm**e_. So sánh: _bon_ [bɔ̃] / _bonne_ [bɔn] (mục 5.2).");
T(["[ɑ̃]", "[ɔ̃]", "[ɛ̃]"], [
  ["vent (gió)", "vont (họ đi)", "vin (rượu vang)"], ["lent (chậm)", "long (dài)", "lin (vải lanh)"], ["sang (máu)", "son (âm thanh)", "saint (thánh)"],
  ["banc (ghế dài)", "bon (ngon, tốt)", "bain (tắm)"], ["temps (thời gian)", "thon (cá ngừ)", "thym (cỏ xạ hương)"], ["rang (hàng)", "rond (tròn)", "rein (quả thận)"],
  ["pan (vạt)", "pont (cầu)", "pain (bánh mì)"], ["blanc (trắng)", "blond (vàng hoe)", ""], ["franc (thẳng thắn)", "front (trán)", "frein (phanh)"], ["dent (răng)", "don (quà tặng)", "daim (da lộn)"],
], W3);
EX("Bài NA1. Nghe và chọn (Bậc 1)", "[AUDIO: CD4-PHON-01] Écoutez et cochez le mot entendu.", ["vent / vin", "bon / bain", "long / lent", "pain / pont", "sang / son", "thon / temps", "blanc / blond", "dent / don", "saint / sang", "frein / front"]);
NOTE("Bản chép lời:", "1. vin • 2. bon • 3. lent • 4. pain • 5. son • 6. thon • 7. blanc • 8. don • 9. saint • 10. front");
A("NA1", "1. vin • 2. bon • 3. lent • 4. pain • 5. son • 6. thon • 7. blanc • 8. don • 9. saint • 10. front");
EX("Bài NA2. Âm mũi nào? (Bậc 2)", "[AUDIO: CD4-PHON-02] Écoutez. Le mot souligné a le son [ɑ̃], [ɔ̃] ou [ɛ̃] ?", ["Je voudrais du _pain_.", "Un kilo d'_oranges_.", "Combien coûte le _melon_ ?", "J'aime le vin _blanc_.", "Il y a du _poisson_ ?", "Un pot de _confiture_.", "Les _enfants_ mangent à la cantine.", "_Cinq_ croissants, s'il vous plaît.", "Un _citron_ vert.", "Une _viande_ délicieuse."]);
A("NA2", "1. [ɛ̃] • 2. [ɑ̃] • 3. [ɔ̃] • 4. [ɑ̃] • 5. [ɔ̃] • 6. [ɔ̃] • 7. [ɑ̃] • 8. [ɛ̃] • 9. [ɔ̃] • 10. [ɑ̃]");
P("5 câu luyện ngữ điệu (lên giọng ở câu hỏi, xuống giọng ở câu khẳng định): _Vous avez du pain ? ↗_ • _Oui, j'ai du pain blanc. ↘_ • _C'est combien ? ↗_ • _Cinq euros cinquante. ↘_ • _Bon appétit ! ↘_");
H2("5.2 Âm mũi mất đi ở giống cái");
P("Khi thêm **-ne** hoặc **-e** sau n, âm mũi biến mất và ta đọc rõ phụ âm **[n]**: _bon_ [bɔ̃] → _bonne_ [bɔn]. Điều này giúp nghe ra giống đực, giống cái. Người Việt hay đọc _bonne_ vẫn là âm mũi, hoặc đọc _bon_ có [n] ở cuối.");
T(["Giống đực (âm mũi)", "Giống cái (có [n])", "Nghĩa"], [
  ["bon [bɔ̃]", "bonne [bɔn]", "ngon, tốt"], ["américain [amerikɛ̃]", "américaine [amerikɛn]", "người Mỹ"], ["italien [italjɛ̃]", "italienne [italjɛn]", "người Ý"],
  ["plein [plɛ̃]", "pleine [plɛn]", "đầy"], ["brun [bʁœ̃]", "brune [bʁyn]", "nâu"], ["un [œ̃]", "une [yn]", "một"],
  ["vietnamien [vjɛtnamjɛ̃]", "vietnamienne [vjɛtnamjɛn]", "người Việt"], ["végétarien", "végétarienne", "ăn chay"], ["voisin [vwazɛ̃]", "voisine [vwazin]", "hàng xóm"], ["cousin", "cousine", "anh chị em họ"],
], W3);
EX("Bài NA3. Giống đực hay giống cái? (Bậc 2)", "[AUDIO: CD4-PHON-03] Écoutez. Masculin (M) ou féminin (F) ?", ["C'est bon.", "Elle est italienne.", "Mon voisin est sympa.", "La bouteille est pleine.", "Il est végétarien.", "C'est une américaine.", "Mon cousin habite à Lyon.", "La tarte est bonne.", "Il est vietnamien.", "Ma voisine est boulangère."]);
A("NA3", "1 M • 2 F • 3 M • 4 F • 5 M • 6 F • 7 M • 8 F • 9 M • 10 F");
H2("5.3 Chính tả: dictée");
P("[AUDIO: CD4-PHON-04] Nghe và viết (đọc 3 lần).");
NOTE("Bản chép lời dictée (52 từ):", "Le samedi, je vais au marché avec ma mère. Nous achetons des légumes, des fruits et du fromage. Je voudrais aussi du poisson, mais il est un peu cher. À la boulangerie, nous prenons deux baguettes et quatre croissants. Ça fait sept euros cinquante. Le dimanche, nous ne mangeons pas de viande.");
P("Điểm cần chú ý khi chữa: _des légumes_ (é) • _du fromage_ • _deux baguettes_ (s số nhiều) • _quatre croissants_ (không có s ở quatre) • _sept euros cinquante_ • _ne... pas de viande_ • _nous mangeons_ (ge).");
H2("5.4 Câu đọc nhanh");
B("_Un grand plat blanc plein de bons bonbons._ (ba âm mũi)");
B("_Ton thon ne fond pas, mon bon Léon._ (luyện [ɔ̃])");
B("_Cinq pains, cinq vins, c'est bien pour demain._ (luyện [ɛ̃])");

// ================= 6. ĐỌC HIỂU =================
BR();
H1("6. Đọc hiểu theo chủ đề");
H2("6.1 [TP] Tờ khuyến mãi của siêu thị");
P("_SUPER FRAIS : les promos de la semaine, du mercredi 12 au dimanche 16 mars. Fruits et légumes : tomates 1,99 € le kilo (au lieu de 2,90 €) • pommes 1,50 € le kilo • fraises de Provence 3 € la barquette. Boucherie : poulet fermier 7,50 € pièce • steak haché, 2 achetés, 1 gratuit ! Crèmerie : yaourts nature, le paquet de 8 à 1,80 € • camembert 2,20 €. Boissons : jus d'orange, 1 litre à 1,60 € • eau minérale, le pack de 6 bouteilles à 2,40 €. Livraison gratuite à domicile à partir de 50 € d'achats. Magasin ouvert du lundi au samedi de 8 h 30 à 20 h, le dimanche de 9 h à 12 h 30._");
EX("Câu hỏi", "Répondez.", ["Les promotions durent combien de jours ?", "Combien coûte un kilo de tomates pendant la promotion ?", "Les tomates sont combien d'habitude ?", "Vous achetez deux steaks hachés. Vous en avez combien ?", "Il y a combien de yaourts dans un paquet ?", "La livraison est gratuite à partir de combien ?", "Vrai ou faux : le magasin est fermé le dimanche. Justifiez.", "À quelle heure le magasin ferme-t-il le samedi ?"]);
A("6.1 [TP]", "1. Cinq jours (du mercredi au dimanche). • 2. 1,99 €. • 3. 2,90 €. • 4. Trois (2 achetés, 1 gratuit). • 5. Huit. • 6. À partir de 50 € d'achats. • 7. Faux : « le dimanche de 9 h à 12 h 30 ». • 8. À 20 h.");
H2("6.1 [JR] Thực đơn căng tin trong tuần");
T(["Jour", "Entrée", "Plat", "Dessert"], [
  ["Lundi", "Salade de tomates", "Poulet rôti et haricots verts", "Yaourt à la fraise"],
  ["Mardi", "Soupe de légumes", "Poisson pané et riz", "Pomme"],
  ["Mercredi", "Pas de cantine", "", ""],
  ["Jeudi", "Carottes râpées", "Lasagnes (plat végétarien : lasagnes aux légumes)", "Gâteau au chocolat"],
  ["Vendredi", "Œuf mayonnaise", "Spaghettis bolognaise", "Fromage et banane"],
], W4);
P("_Repas végétarien possible chaque jour : demandez au chef. Prix du repas : 3,50 € (élèves), 5 € (professeurs). Le pain est servi à volonté. Cantine ouverte de 11 h 45 à 13 h 30._");
EX("Câu hỏi", "Répondez.", ["Qu'est-ce qu'on mange le lundi comme plat ?", "Quel jour il y a du poisson ?", "Pourquoi il n'y a pas de menu le mercredi ?", "Quel jour il y a un gâteau ?", "Un élève végétarien peut manger à la cantine tous les jours ?", "Combien coûte un repas pour un élève ?", "On peut prendre combien de pain ?", "La cantine ferme à quelle heure ?"]);
A("6.1 [JR]", "1. Du poulet rôti et des haricots verts. • 2. Le mardi. • 3. Il n'y a pas de cantine le mercredi. • 4. Le jeudi. • 5. Oui : « Repas végétarien possible chaque jour ». • 6. 3,50 €. • 7. Autant qu'on veut (à volonté). • 8. À 13 h 30.");
H2("6.2 [TP] Công thức « Salade de chèvre chaud »");
P("_Pour 2 personnes. Préparation : 15 minutes. Cuisson : 5 minutes. Ingrédients : une salade, 2 tomates, un petit fromage de chèvre, 4 tranches de pain, un peu d'huile d'olive, un peu de vinaigre, du sel. Lavez la salade et coupez les tomates. Coupez le fromage en quatre morceaux. Mettez un morceau de fromage sur chaque tranche de pain. Faites cuire au four 5 minutes. Mélangez l'huile, le vinaigre et le sel. Servez la salade avec les tomates et le pain au fromage chaud. Bon appétit ! Attention : ce plat ne convient pas aux personnes allergiques au lait._");
EX("Câu hỏi", "Répondez.", ["Cette recette est pour combien de personnes ?", "On prépare ce plat en combien de temps (préparation et cuisson) ?", "Il faut combien de tomates ?", "On coupe le fromage en combien de morceaux ?", "Le pain cuit où ?", "Avec quoi on fait la sauce ?", "Qui ne peut pas manger ce plat ?"]);
A("6.2 [TP]", "1. Pour 2 personnes. • 2. 20 minutes (15 minutes de préparation et 5 minutes de cuisson). • 3. Deux. • 4. En quatre morceaux. • 5. Au four. • 6. Avec de l'huile d'olive, du vinaigre et du sel. • 7. Les personnes allergiques au lait.");
H2("6.2 [JR] Email rủ đi picnic");
P("_De : Camille. À : Lucas, Inès, Hugo. Objet : Pique-nique samedi ! Salut tout le monde ! Samedi, il fait beau : on fait un pique-nique au parc de la Tête d'Or ? Rendez-vous à 12 h devant la grande fontaine. Moi, j'apporte des sandwichs au jambon et des chips. Lucas, tu peux apporter des boissons ? Pas de soda, s'il te plaît : de l'eau ou du jus de fruits. Inès, tu fais ton gâteau au chocolat ? Il est délicieux ! Hugo, prends des fruits et une grande couverture. Attention, Inès ne mange pas de porc : je fais aussi deux sandwichs au fromage. Répondez avant jeudi ! Bisous, Camille._");
EX("Câu hỏi", "Répondez.", ["Le pique-nique est quel jour ?", "Le rendez-vous est où et à quelle heure ?", "Qu'est-ce que Camille apporte ?", "Qu'est-ce que Lucas doit apporter ?", "Lucas peut apporter du coca ? Justifiez.", "Pourquoi Camille fait des sandwichs au fromage ?", "Ils doivent répondre quand ?"]);
A("6.2 [JR]", "1. Samedi. • 2. Devant la grande fontaine du parc de la Tête d'Or, à 12 h. • 3. Des sandwichs au jambon (et au fromage) et des chips. • 4. Des boissons (de l'eau ou du jus de fruits). • 5. Non : « Pas de soda, s'il te plaît ». • 6. Parce qu'Inès ne mange pas de porc. • 7. Avant jeudi.");

// ================= 7. LUYỆN ĐỀ =================
BR();
H1("7. Luyện dạng đề DELF A1");
H2("7.1 Trọng tâm: Production orale, phần 3 (dialogue simulé)");
NOTE("Format:", "Thí sinh rút một tình huống, chuẩn bị trong 10 phút chung với phần 2. Trong phòng thi, giám khảo đóng vai người bán hoặc người phục vụ. Thí sinh có tờ hình đồ vật kèm giá và các tờ tiền giả. Nhiệm vụ: chào, hỏi hàng, nói số lượng, hỏi giá, mua, trả tiền đúng, cảm ơn và chào. Thời lượng khoảng 2 phút.");
H3("Lưới chấm phần 3 (theo tiêu chí chính thức)");
T(["Tiêu chí", "Thí sinh cần làm được", "Dấu hiệu chưa đạt"], [
  ["Peut demander ou donner quelque chose, se débrouiller avec les nombres, les quantités, l'argent", "Nói rõ món muốn mua, số lượng, hỏi giá, hiểu giá giám khảo nói, đưa đúng số tiền, kiểm tra tiền thối", "Chỉ đọc tên món, không nói số lượng, đưa sai tiền vì không nghe được giá"],
  ["Peut utiliser les formes de politesse élémentaires", "Bonjour, s'il vous plaît, merci, au revoir, je voudrais, vous avez... ?", "Không chào, dùng « je veux » với người bán, quên cảm ơn"],
  ["Lexique, morphosyntaxe, phonologie (chung cho cả bài nói)", "Từ thực phẩm và đơn vị đúng, mạo từ bộ phận, số và giá đọc rõ", "Lẫn du / de la, đọc số sai, âm mũi thành « ng »"],
], W3);
P("**[CẦN KIỂM TRA]** điểm tối đa từng tiêu chí với lưới chấm chính thức hiện hành (xem Phần 0, mục 3.4).");
H3("Phân tích một tình huống mẫu từng bước");
EX("", null, [
  "**Đọc thẻ đề:** gạch chân nơi chốn (tiệm bánh, chợ…), vai của mình (khách) và nhiệm vụ (mua gì, cho ai, có bao nhiêu tiền).",
  "**Nhìn tờ hình:** đọc to tên từng món kèm mạo từ và giá trong đầu: _une baguette, un euro vingt_.",
  "**Chuẩn bị 6 câu khung:** Bonjour madame • Vous avez... ? • Je voudrais... • C'est combien ? • Ça fait combien en tout ? • Voilà... Merci, au revoir.",
  "**Tính trước:** cộng thử giá các món định mua để biết đưa tờ tiền nào.",
  "**Trong phòng thi:** nói chậm, nhìn giám khảo, nghe kỹ giá. Không nghe rõ thì hỏi lại: _Pardon, vous pouvez répéter ?_",
  "**Kết thúc:** đếm tiền thối thành tiếng, cảm ơn, chào.",
]);
H3("Bẫy thường gặp và câu cứu nguy");
T(["Bẫy", "Cách xử lý", "Câu cứu nguy"], [
  ["Giám khảo nói « Je n'en ai plus » (hết hàng)", "Chọn món khác trên tờ hình", "Ah, dommage. Alors, je prends..."],
  ["Giá không có trên tờ hình", "Hỏi giá", "C'est combien, s'il vous plaît ?"],
  ["Nghe không ra số", "Xin nhắc lại hoặc xin viết", "Vous pouvez répéter le prix ? / Vous pouvez l'écrire, s'il vous plaît ?"],
  ["Không đủ tiền", "Bớt một món", "Je n'ai pas assez d'argent. Je ne prends pas le gâteau."],
  ["Quên từ", "Chỉ vào hình và dùng « ça »", "Je voudrais ça, s'il vous plaît."],
  ["Giám khảo hỏi thêm (Et avec ceci ?)", "Trả lời rõ có hoặc không", "Non, c'est tout, merci."],
], W3);

// ---- Tình huống
function tinhHuong(ma, the, gia, giamKhao, mau, dap) {
  H3(ma);
  P("**Thẻ thí sinh:** _" + the + "_");
  P(gia);
  P("**Giám khảo (gợi ý lời thoại):** " + giamKhao);
  NOTE("Bài nói mẫu (chép lời):", mau);
  A(ma.replace(/\s*\(.*$/, ""), dap);
}
P("**Lời dẫn chung:** _Vous allez simuler une situation avec l'examinateur. Vous avez des billets de 5, 10 et 20 euros et des pièces._");
H3("Bài 1. Mua đồ ăn");
tinhHuong("Bài 1 [TP] (au marché)",
  "Vous êtes au marché. Vous achetez des fruits et des légumes pour un repas avec des amis. Vous demandez les prix et vous payez.",
  "[HÌNH: quầy chợ có 8 món và giá: tomates 2,80 € le kilo • pommes de terre 1,50 € le kilo • salade 1,20 € pièce • carottes 1,90 € le kilo • fraises 4 € la barquette • melon 2,50 € pièce • pommes 2,60 € le kilo • citrons 0,50 € pièce]",
  "Bonjour madame / monsieur, qu'est-ce que je vous sers ? • Combien de kilos ? • Et avec ceci ? • Désolé(e), je n'ai plus de fraises. • Ce sera tout ? • Alors, ça fait... euros.",
  "Candidat : Bonjour monsieur ! • Examinateur : Bonjour, qu'est-ce que je vous sers ? • Candidat : Je voudrais un kilo de tomates, s'il vous plaît. • Examinateur : Voilà. Et avec ceci ? • Candidat : Une salade et deux kilos de pommes de terre. Les fraises, c'est combien ? • Examinateur : Quatre euros la barquette, mais je n'en ai plus, désolé. • Candidat : Ah, dommage. Alors, je prends un melon. • Examinateur : Très bien. Ce sera tout ? • Candidat : Oui, c'est tout. Ça fait combien ? • Examinateur : Neuf euros cinquante. • Candidat : Voilà un billet de dix euros. • Examinateur : Et cinquante centimes de monnaie. • Candidat : Merci beaucoup, au revoir !",
  "Thí sinh đạt khi: chào và chào kết thúc • nói ít nhất 3 món kèm số lượng đúng đơn vị (un kilo de, une salade, deux kilos de) • hỏi giá ít nhất một lần • phản ứng khi hết hàng (chọn món khác) • tính đúng: 2,80 + 1,20 + 3,00 + 2,50 = 9,50 €, đưa 10 € và nhận 0,50 €.");
tinhHuong("Bài 1 [JR] (à la cantine)",
  "Tu es à la cantine (le self) du collège. Tu choisis ton repas : une entrée, un plat, un dessert et une boisson. Tu as une carte de 6 euros.",
  "[HÌNH: bảng giá self: salade 1 € • soupe 1 € • poulet frites 3 € • pâtes aux légumes 2,50 € • poisson riz 3 € • yaourt 0,80 € • fruit 0,50 € • gâteau 1,20 € • eau 0,50 € • jus de pomme 1 €]",
  "Bonjour ! Qu'est-ce que tu veux comme entrée ? • Et comme plat ? • Il n'y a plus de poulet, désolé(e). • Un dessert ? • Une boisson ? • Ça fait... euros.",
  "Candidat : Bonjour madame ! • Examinatrice : Bonjour ! Qu'est-ce que tu veux comme entrée ? • Candidat : Une soupe, s'il vous plaît. • Examinatrice : Et comme plat ? • Candidat : Je voudrais du poulet avec des frites. • Examinatrice : Désolée, il n'y a plus de poulet. • Candidat : Ah... Alors, les pâtes aux légumes. • Examinatrice : D'accord. Un dessert ? • Candidat : Oui, un gâteau. C'est combien ? • Examinatrice : Un euro vingt. • Candidat : D'accord. Et un jus de pomme, s'il vous plaît. Ça fait combien en tout ? • Examinatrice : Ça fait cinq euros soixante-dix. • Candidat : Voilà ma carte. Merci, au revoir !",
  "Thí sinh đạt khi: chọn đủ 4 phần (khai vị, món chính, tráng miệng, đồ uống) • đổi món khi hết gà • hỏi giá • tổng không quá 6 €: 1 + 2,50 + 1,20 + 1 = 5,70 € • chào, cảm ơn.");
H3("Bài 2. Ở tiệm bánh hoặc cửa hàng quà");
tinhHuong("Bài 2 [TP] (à la boulangerie)",
  "Vous êtes à la boulangerie. Vous achetez le pain pour la semaine et un gâteau pour l'anniversaire de votre collègue (8 personnes). Vous avez 30 euros.",
  "[HÌNH: tủ bánh có giá: baguette 1,20 € • pain aux céréales 2,40 € • croissant 1,10 € • pain au chocolat 1,30 € • tarte aux fraises (6 parts) 16 € • gâteau au chocolat (8 parts) 22 € • éclair 2,50 €]",
  "Bonjour, vous désirez ? • Combien de baguettes ? • Pour combien de personnes, le gâteau ? • Il est à 22 euros. • Autre chose ? • Vous payez comment ?",
  "Candidat : Bonjour madame. • Examinatrice : Bonjour, vous désirez ? • Candidat : Je voudrais deux baguettes et un pain aux céréales, s'il vous plaît. • Examinatrice : Voilà. Autre chose ? • Candidat : Oui, j'aimerais un gâteau pour un anniversaire. Pour huit personnes. • Examinatrice : J'ai la tarte aux fraises, six parts, ou le gâteau au chocolat, huit parts. • Candidat : Le gâteau au chocolat, c'est combien ? • Examinatrice : Vingt-deux euros. • Candidat : Parfait, je le prends. Ça fait combien en tout ? • Examinatrice : Vingt-six euros quatre-vingts. • Candidat : Je peux payer par carte ? • Examinatrice : Bien sûr. • Candidat : Merci, bonne journée !",
  "Thí sinh đạt khi: mua bánh mì kèm số lượng • nêu yêu cầu « pour huit personnes » và chọn bánh đủ 8 phần (gâteau au chocolat, không phải tarte 6 parts) • hỏi giá • tổng 1,20 x 2 + 2,40 + 22 = 26,80 € ≤ 30 € • hỏi cách trả tiền, chào.");
tinhHuong("Bài 2 [JR] (au magasin de cadeaux)",
  "Tu es dans un magasin de cadeaux. Tu achètes un cadeau pour l'anniversaire de ton ami(e). Tu as 15 euros. Tu demandes les prix et tu choisis.",
  "[HÌNH: kệ quà có giá: stylo 3 € • tasse 8 € • porte-clés 4,50 € • tee-shirt 16 € • carnet 6 € • poster 5 € • bracelet 7 €]",
  "Bonjour, je peux t'aider ? • C'est pour qui ? • Le tee-shirt est à 16 euros. • Tu veux un paquet cadeau ? C'est gratuit. • Ça fait... euros.",
  "Candidat : Bonjour monsieur ! • Examinateur : Bonjour, je peux t'aider ? • Candidat : Oui, je cherche un cadeau pour mon amie. C'est son anniversaire. • Examinateur : J'ai des tee-shirts, des tasses, des bracelets... • Candidat : Le tee-shirt, c'est combien ? • Examinateur : Seize euros. • Candidat : Oh, c'est trop cher, j'ai quinze euros. Et le bracelet ? • Examinateur : Sept euros. • Candidat : Je prends le bracelet et un carnet, s'il vous plaît. Ça fait combien ? • Examinateur : Treize euros. Tu veux un paquet cadeau ? • Candidat : Oui, merci ! Voilà un billet de dix euros et un billet de cinq euros. • Examinateur : Et deux euros de monnaie. • Candidat : Merci, au revoir !",
  "Thí sinh đạt khi: nói mục đích (cadeau, anniversaire) • hỏi giá ít nhất hai món • phản ứng « trop cher » vì chỉ có 15 € • tổng đúng: 7 + 6 = 13 €, đưa 15 € và nhận 2 € • chào, cảm ơn.");
H3("Bài 3. Ở nhà hàng hoặc quầy rạp phim");
tinhHuong("Bài 3 [TP] (au restaurant)",
  "Vous êtes au restaurant. Vous commandez un repas complet (entrée, plat, dessert) et une boisson. Vous ne mangez pas de viande. Vous demandez l'addition.",
  "[HÌNH: thực đơn « Le Petit Bistrot »: Entrées: soupe de légumes 5 € • salade de chèvre 6,50 € • jambon de pays 7 € / Plats: steak frites 15 € • poulet à la crème 14 € • saumon et riz 16 € • omelette aux champignons 11 € / Desserts: crème brûlée 6 € • tarte aux pommes 5,50 € • glace 4 € / Boissons: eau minérale 3 € • jus d'orange 3,50 € • verre de vin 4,50 €]",
  "Bonjour, vous avez choisi ? • Comme entrée ? • Et comme plat ? • Il y a de la viande dans... • Comme boisson ? • Vous prenez un dessert ? • Voici l'addition.",
  "Candidat : Bonjour monsieur. • Examinateur : Bonjour, vous avez choisi ? • Candidat : Oui. En entrée, je voudrais la soupe de légumes. • Examinateur : Et comme plat ? • Candidat : Il y a de la viande dans l'omelette ? • Examinateur : Non, c'est une omelette aux champignons. • Candidat : Alors, je prends l'omelette, s'il vous plaît. Je ne mange pas de viande. • Examinateur : Très bien. Comme boisson ? • Candidat : Une eau minérale. • Examinateur : Et en dessert ? • Candidat : Une tarte aux pommes, s'il vous plaît. • Examinateur : Voilà. Bon appétit ! • Candidat : Merci. ... L'addition, s'il vous plaît. • Examinateur : Ça fait vingt-quatre euros cinquante. • Candidat : Voilà vingt-cinq euros. Gardez la monnaie. Merci, au revoir !",
  "Thí sinh đạt khi: gọi đủ khai vị, món chính, tráng miệng, đồ uống • hỏi món có thịt không và chọn món chay (soupe, omelette, saumon cũng có thể nếu nói ăn cá) • gọi tính tiền lịch sự • tính đúng: 5 + 11 + 3 + 5,50 = 24,50 € • chào.");
tinhHuong("Bài 3 [JR] (au stand du cinéma)",
  "Tu es au cinéma avec ton petit frère. Tu achètes à manger et à boire pour vous deux avant le film. Tu as 20 euros.",
  "[HÌNH: bảng giá quầy rạp phim: pop-corn petit 3,50 € • moyen 5 € • grand 7 € • bonbons 2,50 € • glace 3 € • eau 2 € • soda 3 € • jus de fruits 3 € • menu duo (1 grand pop-corn + 2 boissons) 11 €]",
  "Bonjour ! Qu'est-ce que tu veux ? • Petit, moyen ou grand ? • Sucré ou salé ? • Et à boire ? • Il y a le menu duo... • Ça fait... euros. • Bon film !",
  "Candidat : Bonjour madame ! • Examinatrice : Bonjour ! Qu'est-ce que tu veux ? • Candidat : Je voudrais du pop-corn pour moi et mon petit frère. • Examinatrice : Tu peux prendre le menu duo : un grand pop-corn et deux boissons pour onze euros. • Candidat : Super ! Le pop-corn sucré, s'il vous plaît. • Examinatrice : Et les boissons ? • Candidat : Une eau et un jus de fruits. Et aussi un paquet de bonbons. • Examinatrice : Ça fait treize euros cinquante. • Candidat : Voilà un billet de vingt euros. • Examinatrice : Et six euros cinquante de monnaie. • Candidat : Merci beaucoup, au revoir !",
  "Thí sinh đạt khi: nói mua cho hai người • hiểu và chấp nhận (hoặc từ chối) gợi ý menu duo • nói rõ sucré / salé và đồ uống • tính đúng: 11 + 2,50 = 13,50 €, đưa 20 € và nhận 6,50 € • chào, cảm ơn.");
NOTE("Chiến lược rút ra:", "1. Luôn mở đầu bằng **Bonjour** và kết thúc bằng **Merci, au revoir**: hai câu này có điểm riêng. 2. Mỗi món kèm **số lượng**: une, deux, un kilo de, une bouteille de. 3. Hỏi giá **ít nhất một lần**, kể cả khi giá có trên hình. 4. Giám khảo luôn tạo một **trục trặc** (hết hàng, quá đắt, hỏi thêm): phản ứng ngay bằng một câu ngắn. 5. Đếm tiền và tiền thối thành tiếng: giám khảo chấm khả năng xử lý số.");

H2("7.2 Kỹ năng phụ: Compréhension de l'oral (thông báo trong cửa hàng)");
NOTE("Cách làm bài nghe:", "Dạng bài Nghe 1 của đề: một thông báo ngắn, 4 câu hỏi, mỗi câu 1 điểm. Nghe **2 lần**, có 30 giây đọc câu hỏi trước, 30 giây giữa hai lần nghe và 30 giây sau để hoàn thành. Câu trả lời ngắn chỉ cần thông tin (giá, giờ, số), không cần câu đầy đủ.");
H3("Bài nghe 1. Thông báo khuyến mãi (4 điểm)");
P("[AUDIO: CD4-CO-01 TP / CD4-CO-01 JR]");
EX("", "Lisez les questions. Écoutez le document et répondez.", [
  "[TP] Quel produit est en promotion ? A. Le poisson  B. Le fromage  C. Les fruits / [JR] Quel produit est en promotion ? A. Les jeux vidéo  B. Les livres  C. Les jouets  (1 point)",
  "Quel est le prix ? (1 point)",
  "[HÌNH: TP: A. quầy cá; B. quầy phô mai; C. quầy bánh mì. JR: A. kệ đồ chơi; B. kệ sách; C. quầy thu ngân] Où est le produit ? (1 point)",
  "Le magasin ferme à quelle heure ? (1 point)",
]);
NOTE("Bản chép lời [TP]:", "Chers clients, bonjour ! Aujourd'hui, au rayon poissonnerie, profitez de notre promotion : le saumon frais est à quinze euros quatre-vingt-dix le kilo, au lieu de vingt euros. Rendez-vous au fond du magasin, à côté de la boulangerie. Nous vous rappelons que le magasin ferme exceptionnellement à dix-neuf heures ce soir. Merci et bonnes courses !");
NOTE("Bản chép lời [JR]:", "Bonjour à tous ! Cette semaine, chez Ludo Planète, tous les jeux de société sont à moitié prix ! Par exemple, le jeu « Rapido » est à douze euros cinquante au lieu de vingt-cinq euros. Les jeux de société sont au premier étage, au rayon jouets. Attention : le magasin ferme à dix-huit heures trente aujourd'hui. Bonne visite !");
A("Bài nghe 1", "[TP] 1 A (le saumon, poisson) • 2 15,90 € le kilo. Bẫy: 20 € là giá cũ (au lieu de) • 3 A • 4 19 h. [JR] 1 C (les jeux de société, rayon jouets) • 2 12,50 €. Bẫy: 25 € là giá cũ • 3 A • 4 18 h 30.");
H3("Bài nghe 2. Thông báo thông tin cho khách (4 điểm)");
P("[AUDIO: CD4-CO-02 TP / CD4-CO-02 JR]");
EX("", "Lisez les questions. Écoutez le document et répondez.", [
  "[TP] Qu'est-ce qu'on peut goûter ? / [JR] Qu'est-ce qu'on peut gagner ? (1 point)",
  "C'est à quelle heure ? (1 point)",
  "Où ? A. À l'entrée  B. Au premier étage  C. À la caisse  (1 point)",
  "[TP] Quel jour le magasin est fermé ? / [JR] Il faut avoir quel âge ? (1 point)",
]);
NOTE("Bản chép lời [TP]:", "Chers clients, venez goûter les fromages de Normandie ! Dégustation gratuite cet après-midi, de quinze heures à dix-sept heures, à l'entrée du magasin. Et n'oubliez pas : demain lundi, votre magasin est fermé. Nous vous attendons mardi à partir de huit heures trente. Bonne journée !");
NOTE("Bản chép lời [JR]:", "Salut les jeunes ! Grand concours de dessin à la librairie Papyrus ! Gagnez un livre de bandes dessinées ! Le concours commence à quatorze heures, au premier étage. C'est pour les enfants de huit à quatorze ans. Apportez vos crayons de couleur. À tout à l'heure !");
A("Bài nghe 2", "[TP] 1 Des fromages (de Normandie) • 2 De 15 h à 17 h • 3 A • 4 Le lundi (demain lundi). [JR] 1 Un livre de bandes dessinées • 2 À 14 h • 3 B • 4 De 8 à 14 ans.");
NOTE("Chiến lược rút ra:", "1. Thông báo trong cửa hàng hay có **giá mới và giá cũ**: đáp án là giá sau « à », giá sau « au lieu de » là giá cũ. 2. Ghi số bằng chữ số khi nghe (15,90), không viết chữ. 3. Chú ý từ chỉ vị trí: à l'entrée, au fond, au premier étage, à côté de, à la caisse. 4. Từ « exceptionnellement », « aujourd'hui », « ce soir » báo giờ khác thường: nghe kỹ con số sau đó.");

// ================= 8. ÔN LẠI =================
H1("8. Ôn lại Chủ đề 1 đến 3");
EX("Bài ÔL1. Tổng hợp", "Choisissez ou complétez.", [
  "Je ___ (s'appeler) Lan et j'ai 25 ans.", "Ma sœur est ___ (grand) et ___ (blond).", "___ (Nous) parents habitent à Huế.", "Le matin, je ___ (se lever) à 6 h 30.",
  "Il est 7 h 45 : il est ___ (en lettres).", "Le samedi, nous allons ___ marché.", "Tu ___ (faire) les courses le dimanche ?", "Je ne bois ___ café le soir. (không bao giờ)",
  "C'est ___ (mon / ma) amie Julie.", "Elle est ___ (italien).", "À midi, ils ___ (manger) à la cantine.", "Je travaille ___ lundi ___ vendredi.",
  "Vous ___ (être) français ?", "Il a ___ (quel) âge ?", "Nous ___ (prendre) le petit-déjeuner à 7 h.", "Ils ___ (aller) au restaurant une fois par mois.",
  "C'est un garçon ___ (sportif) et ___ (gentil).", "Je fais ___ natation le mercredi.", "Mon frère n'a pas ___ voiture.", "Le magasin ouvre ___ 9 h.",
]);
A("ÔL1", "1. m'appelle • 2. grande / blonde • 3. Nos • 4. me lève • 5. huit heures moins le quart • 6. au • 7. fais • 8. jamais de / pas de • 9. mon • 10. italienne • 11. mangent • 12. du / au • 13. êtes • 14. quel • 15. prenons • 16. vont • 17. sportif / gentil • 18. de la • 19. de • 20. à");

// ================= 9. KIỂM TRA =================
BR();
H1("9. Bài kiểm tra cuối chủ đề (25 điểm, 25 phút)");
H2("A. Nghe (6 điểm)");
P("[AUDIO: CD4-TEST-01] Nghe 2 lần.");
EX("", "Répondez.", ["Où est la personne ? A. Au supermarché  B. Au restaurant  C. Au marché  (1 point)", "Quel produit est en promotion ? (1 point)", "Quel est le prix ? (2 points)", "Le produit est où dans le magasin ? (1 point)", "Le magasin ferme à quelle heure ? (1 point)"]);
NOTE("Bản chép lời:", "Bonjour à tous ! Aujourd'hui, dans votre supermarché, les pommes de France sont à un euro quatre-vingts le kilo, au lieu de deux euros cinquante. Elles sont au rayon fruits et légumes, à l'entrée du magasin. Attention, le magasin ferme à vingt heures. Bonnes courses !");
H2("B. Từ vựng và ngữ pháp (9 điểm)");
EX("", "Complétez.", ["Le matin, je bois ___ café.", "Je ne mange pas ___ viande.", "Je voudrais un kilo ___ tomates.", "J'adore ___ fraises.", "Nous ___ (boire) de l'eau.", "Tu ___ (vouloir) un dessert ?", "Ils ___ (pouvoir) payer par carte.", "350 € en lettres : ___ euros", "On achète la viande à la ___ ."]);
H2("C. Đọc (5 điểm)");
P("_Boulangerie Martin : baguette 1,20 € • croissant 1,10 € • pain au chocolat 1,30 € • tarte aux pommes (6 parts) 14 €. Offre : 5 croissants achetés, le 6e gratuit ! Ouvert tous les jours de 7 h à 19 h 30, sauf le mardi._");
EX("", "Répondez.", ["Combien coûte une baguette ? (1 point)", "Vous achetez 5 croissants. Vous avez combien de croissants ? (1 point)", "La boulangerie est fermée quel jour ? (1 point)", "Elle ferme à quelle heure ? (1 point)", "La tarte est pour combien de personnes ? (1 point)"]);
H2("D. Viết (5 điểm)");
P("_Vous organisez un repas d'anniversaire. Écrivez un message à un(e) ami(e) (30 à 40 mots) : il / elle achète quoi, combien, où ; vous préparez quoi._");
P("Chấm: nội dung đủ yêu cầu (món, số lượng, nơi mua, việc của mình) (2 đ) • mạo từ bộ phận, đơn vị + de, phủ định đúng (1,5 đ) • chia động từ đúng (1 đ) • độ dài và lời chào (0,5 đ).");
A("Bài kiểm tra", "A. 1 A • 2 les pommes (de France) • 3 1,80 € le kilo (bẫy: 2,50 € là giá cũ) • 4 au rayon fruits et légumes, à l'entrée • 5 à 20 h. B. 1 du • 2 de • 3 de • 4 les • 5 buvons • 6 veux • 7 peuvent • 8 trois cent cinquante • 9 boucherie. C. 1 1,20 € • 2 six (le 6e gratuit) • 3 le mardi • 4 à 19 h 30 • 5 six personnes (6 parts). D. Theo thang chấm.");

// ================= 10. TỰ ĐÁNH GIÁ =================
H1("10. Tự đánh giá");
T(["Je peux...", "Tốt", "Tạm được", "Chưa"], [
  ["... gọi tên thức ăn, đồ uống thường gặp kèm mạo từ", "", "", ""],
  ["... nói mình thích, không thích, không ăn được món gì", "", "", ""],
  ["... dùng du, de la, de l', des và pas de đúng", "", "", ""],
  ["... nói số lượng với un kilo de, une bouteille de, beaucoup de, un peu de", "", "", ""],
  ["... hỏi giá và hiểu giá (đến 1 000 euro)", "", "", ""],
  ["... mua hàng ở chợ, tiệm bánh, cửa hàng một cách lịch sự", "", "", ""],
  ["... gọi món ở nhà hàng, quán cà phê, căng tin và xin tính tiền", "", "", ""],
  ["... đóng vai mua bán ở phần 3 bài Nói DELF A1", "", "", ""],
  ["... hiểu một thông báo trong cửa hàng (sản phẩm, giá, chỗ, giờ)", "", "", ""],
  ["... phát âm ba âm mũi không thêm âm ng ở cuối", "", "", ""],
], W4);

// ================= 11. FICHE MÉMO =================
H1("11. Phiếu tổng kết (Fiche mémo)");
T(["Mục", "Ghi nhớ"], [
  ["Mạo từ bộ phận", "du pain • de la viande • de l'eau • des pâtes • sau aimer, adorer, préférer, détester: le, la, les"],
  ["Phủ định", "pas de / pas d': Je ne mange pas de viande • giữ le, la, les: Je n'aime pas le lait • sau être giữ nguyên: Ce n'est pas du thé"],
  ["Số lượng", "beaucoup de, un peu de, assez de, trop de, peu de • quelques (đếm được) • un kilo de, une bouteille d', un paquet de, une douzaine d' • số + danh từ (trois œufs)"],
  ["Động từ", "veux, veux, veut, voulons, voulez, veulent • peux, peux, peut, pouvons, pouvez, peuvent • bois, bois, boit, buvons, buvez, boivent • prends... prennent • nous mangeons"],
  ["Lịch sự", "Je voudrais... • J'aimerais... • Vous pouvez... ? • Je peux payer par carte ?"],
  ["Giá", "C'est combien ? • Combien coûte... ? • Ça fait combien ? • Combien de... ? • 2,50 € = deux euros cinquante"],
  ["Số 100 đến 1 000", "cent • deux cents • deux cent cinquante • quatre cent quatre-vingts • mille (không s, không un)"],
  ["Mua bán", "Bonjour • Vous avez... ? • Je voudrais... • Et avec ceci ? • C'est tout, merci • Voilà... • Voici votre monnaie • Au revoir"],
  ["Nhà hàng", "la carte, le menu • en entrée, comme plat, en dessert • L'addition, s'il vous plaît • Je ne mange pas de..."],
  ["Ngữ âm", "[ɑ̃] an, en • [ɔ̃] on • [ɛ̃] in, ain, un • không có âm ng ở cuối • bon / bonne, italien / italienne"],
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
  ["CD4-VOC-01", "10 câu có tên thực phẩm", "TV2"], ["CD4-PHON-01", "10 từ âm mũi", "NA1"], ["CD4-PHON-02", "10 câu, từ gạch chân", "NA2"], ["CD4-PHON-03", "10 câu giống đực, giống cái", "NA3"],
  ["CD4-PHON-04", "dictée", "5.3"], ["CD4-CO-01 TP / JR", "Thông báo khuyến mãi", "7.2 bài 1"], ["CD4-CO-02 TP / JR", "Thông báo thông tin", "7.2 bài 2"], ["CD4-TEST-01", "Thông báo bài kiểm tra", "9 A"],
  ["(tùy chọn)", "4 hội thoại mục 4 và 6 bài nói mẫu mục 7.1", "4.1 đến 4.4, 7.1"],
], W3);
P("Thông báo mục 7.2: một giọng, giọng loa siêu thị, tốc độ chậm vừa, có tiếng nền cửa hàng nhẹ. Mỗi bài để trống 30 giây trước, giữa và sau hai lần nghe. Bài nói mẫu mục 7.1: hai giọng (thí sinh, giám khảo), tốc độ tự nhiên chậm.");
H2("13.2 Kế hoạch 7 buổi (90 phút/buổi)");
T(["Buổi", "Nội dung trên lớp", "Bài về nhà"], [
  ["1", "Khởi động 1.1 đến 1.3 (20') • Rau, quả, thịt, cá 2.1, 2.2 (30') • TV1, TV2 (15') • Mạo từ bộ phận 3.1 (25')", "TV3, NP1.2, NP1.3"],
  ["2", "Đồ uống, nhà hàng 2.3, 2.4 (20') • Phủ định pas de 3.2 (40') • Hội thoại 4.3 (30')", "TV6, NP2.2 đến NP2.4"],
  ["3", "Cửa hàng, đơn vị 2.5, 2.6 (25') • Số lượng 3.3 (40') • Ngữ âm 5.1 (25')", "TV4, NP3.2 đến NP3.4"],
  ["4", "Tiền và giá 2.7 (15') • Số 100 đến 1 000, combien 3.5 (40') • Hội thoại 4.1 (20') • Mẫu câu 4.5 (15')", "TV5, NP5.2 đến NP5.4"],
  ["5", "Vouloir, pouvoir, boire 3.4 (40') • Hội thoại 4.2 hoặc 4.4 (25') • Đóng vai 4.6 (25')", "TV7, TV8, NP4.2 đến NP4.4"],
  ["6", "Luyện đề Nói phần 3, mục 7.1 (60') • Ngữ âm 5.2, dictée 5.3 (30')", "Luyện lại 3 tình huống với bạn; NA3"],
  ["7", "Nghe 7.2 (20') • Đọc 6.1, 6.2 (30') • Ôn lại 8 (15') • Kiểm tra 9 (25')", "Tự đánh giá mục 10; chữa bài kiểm tra"],
], [800, 5626, 2600]);
H2("13.3 Gợi ý chuyển vào FRACILE");
T(["Bài", "Loại câu hỏi FRACILE"], [
  ["Kiểm tra đầu vào, TV1, NP1.1, NP3.1, NP4.1, NP5.1", "Trắc nghiệm một đáp án (TV1 có hình)"],
  ["TV2, NA1, NA2, NA3, Bài nghe 7.2, bài kiểm tra A", "Nghe rồi chọn / nghe rồi điền (giới hạn 2 lần nghe)"],
  ["TV3, TV4, TV5, TV7, NP1.2, NP2.2, NP3.2, NP4.2, NP5.2", "Điền từ vào chỗ trống"],
  ["TV6, NP2.1", "Trắc nghiệm (chọn từ lạc nhóm, đúng sai)"],
  ["NP1.3, NP2.3, NP3.3, NP4.3, NP5.3", "Viết lại câu (chấm theo đáp án, chấp nhận biến thể)"],
  ["TV8, NP1.4, NP2.4, NP3.4, NP4.4, NP5.4, bài kiểm tra D", "Tự luận ngắn (AI nhận xét)"],
  ["Tình huống mục 7.1", "Bài nói ghi âm: tờ giá dạng hình, lời giám khảo dạng chữ, bài mẫu sau khi nộp"],
  ["6.1, 6.2", "Đọc rồi trả lời ngắn"],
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
