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
kids.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 200 }, children: [new TextRun({ text: "Chủ đề 5. La ville et les lieux (Thành phố và địa điểm)", bold: true, size: 30, color: "2E6DB4" })] }));
kids.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 300 }, children: [new TextRun({ text: "Dùng cho DELF A1 tout public [TP] và DELF A1 Junior [JR]", italics: true })] }));
H1("0. Tổng quan chủ đề");
T(["Mục", "Nội dung"], [
  ["Mục tiêu giao tiếp", "Gọi tên các địa điểm trong thành phố và nói chúng ở đâu • hỏi đường và chỉ đường • nói mình đi đâu, từ đâu đến, đi bằng gì • mua vé tàu, hỏi giờ tàu, sân ga • hiểu thông báo ở nhà ga, sân bay, ga tàu điện ngầm, trường học • đọc biển báo, bản đồ đơn giản, lời chỉ đường trong tin nhắn"],
  ["Mục tiêu ngôn ngữ", "Giới từ nơi chốn à côté de, en face de, près de, loin de, entre, devant, derrière • à + le = au, de + le = du • aller, venir + giới từ (à, au, en, de, du, chez) • mệnh lệnh thức của động từ -er, aller, venir, prendre • il y a / il n'y a pas de • số thứ tự (premier, deuxième...) • âm [ʁ] tiếng Pháp • nhịp câu và trọng âm cuối nhóm"],
  ["Kỹ năng DELF trọng tâm", "Compréhension de l'oral: thông báo công cộng (nhà ga, sân bay, tàu điện ngầm, trường học) • Compréhension des écrits: lời chỉ đường, bản đồ, sơ đồ"],
  ["Thời lượng gợi ý", "7 buổi x 90 phút"],
  ["Nguồn", "Grammaire progressive du français, Débutant (les prépositions de lieu, l'article contracté, l'impératif, aller et venir, il y a) • Grammaire essentielle A1 • Vocabulaire essentiel du français A1 (la ville, les transports, s'orienter) • Communication progressive A1 (demander son chemin, acheter un billet) • Phonétique essentielle du français (le son [ʁ], le rythme) • Le Nouveau Taxi 1, Unités 7 et 8 • En contexte A1 (en ville, à la gare)"],
], W2);
NOTE("Ghi chú về format:", "Ở chủ đề này có HAI kỹ năng trọng tâm. Nghe: đề DELF A1 có các bài nghe ngắn (thông báo, tin nhắn thoại) với câu hỏi trắc nghiệm và câu trả lời ngắn, mỗi bài nghe 2 lần. Đọc: đề có các tài liệu ngắn đời thường (tin nhắn, thông báo, quảng cáo, chỉ đường) với câu hỏi trắc nghiệm và câu trả lời ngắn. Mục 7.1 và 7.2 luyện đúng hai dạng này.");

// ================= 1. KHỞI ĐỘNG =================
H1("1. Khởi động");
H2("1.1 Khu phố của Minh");
P("[HÌNH: bản đồ một khu phố nhỏ ở Pháp, nhìn từ trên xuống: rue Victor-Hugo nằm ngang, avenue de la Gare nằm dọc, ở giữa là place de la République có đài phun nước. Trên rue Victor-Hugo, từ trái sang phải: la poste, la banque, la pharmacie, la boulangerie. Đối diện: le parc, le cinéma. Ở góc phố: l'arrêt de bus. Cuối avenue de la Gare: la gare. Nhà của Minh (một ngôi nhà có ngôi sao) ở cạnh tiệm bánh]");
P("Nhìn hình, trả lời bằng tiếng Việt hoặc tiếng Pháp.");
EX("", null, [
  "Em nhận ra những địa điểm nào? Đọc tên bằng tiếng Pháp nếu biết.",
  "Nhà của Minh ở cạnh địa điểm nào?",
  "Đoán nghĩa: « la place », « l'arrêt de bus », « en face de ».",
  "Từ nhà Minh đến nhà ga, Minh đi bộ hay đi xe buýt? Vì sao?",
  "Trong khu phố của em có những địa điểm nào giống trên bản đồ?",
  "Em muốn đi đâu đầu tiên nếu đến khu phố này? Vì sao?",
]);
H2("1.2 Thành phố ở Việt Nam và ở Pháp");
T(["", "Ở Việt Nam (thường gặp)", "Ở Pháp (thường gặp)"], [
  ["Đi lại", "Xe máy là chính, xe buýt, ở Hà Nội và TP.HCM có tàu điện", "Le métro ở thành phố lớn, le tramway, le bus, le vélo; giữa các thành phố đi le train hoặc le TGV"],
  ["Trung tâm", "Chợ, phố đi bộ, hồ hoặc quảng trường", "Le centre-ville có la mairie (toà thị chính), la place, l'église, phố đi bộ và cửa hàng"],
  ["Địa chỉ", "Số nhà, tên đường, phường, quận", "Số nhà + tên đường: 12, rue Victor-Hugo, 69002 Lyon (mã bưu chính 5 số)"],
  ["Hỏi đường", "Hỏi người bán hàng, xe ôm", "Hỏi người đi đường: « Excusez-moi, pour aller à la gare, s'il vous plaît ? »"],
  ["Vé xe", "Mua vé trên xe buýt, ứng dụng gọi xe", "Le ticket de métro, la carte de transport; vé tàu mua ở le guichet, máy bán vé hoặc trên mạng"],
  ["Quanh trường", "Hàng quán, nhà sách, tiệm photo", "La boulangerie, la papeterie, l'arrêt du car scolaire, le gymnase, la maison des jeunes"],
], W3);
P("Câu hỏi thảo luận: Ở thành phố của em, người ta đi lại bằng gì? Em thích đi bằng phương tiện nào? Vì sao?");
H2("1.3 Kiểm tra đầu vào");
EX("", "Chọn đáp án đúng.", [
  "On prend le train à la ___ . A. gare  B. poste  C. banque",
  "La pharmacie est ___ la banque et la poste. A. entre  B. dans  C. sur",
  "Je vais ___ cinéma ce soir. A. à la  B. au  C. aux",
  "« Tournez à gauche » veut dire : A. Rẽ phải  B. Rẽ trái  C. Đi thẳng",
  "Il ___ de Lyon. A. vient  B. va  C. viens",
  "Le musée est ___ du parc. A. à côté  B. à côté de  C. près",
  "___ la première rue à droite ! A. Prenez  B. Prendre  C. Prends-vous",
  "Dans mon quartier, il n'y a pas ___ piscine. A. une  B. la  C. de",
  "Le 2e étage : A. le deuxième étage  B. le second étages  C. le deux étage",
  "On achète un billet de train au ___ . A. guichet  B. quai  C. feu",
]);
A("Kiểm tra đầu vào", "1 A • 2 A • 3 B • 4 B • 5 A • 6 B • 7 A • 8 C • 9 A • 10 A. Từ 8 câu đúng: học nhanh mục 2, tập trung mục 3.3, 3.4 và mục 7.");

// ================= 2. TỪ VỰNG =================
BR();
H1("2. Từ vựng");
NOTE("Cách ghi:", "Danh từ luôn học kèm mạo từ (le, la, l', les) để nhớ giống. Từ chỉ dùng cho một đối tượng có dấu [TP] hoặc [JR].");
H2("2.1 Nơi công cộng");
T(["Từ", "Nghĩa", "Ví dụ"], [
  ["la ville", "thành phố", "Lyon est une grande ville."],
  ["le quartier", "khu phố", "J'habite dans un quartier calme."],
  ["le centre-ville", "trung tâm thành phố", "Le musée est au centre-ville."],
  ["la rue", "đường, phố", "La boulangerie est dans la rue Victor-Hugo."],
  ["l'avenue (f)", "đại lộ", "L'avenue de la Gare est très longue."],
  ["la place", "quảng trường", "On se retrouve sur la place ?"],
  ["la mairie", "toà thị chính", "La mairie est ouverte le samedi matin."],
  ["la poste", "bưu điện", "J'achète des timbres à la poste."],
  ["la banque", "ngân hàng", "La banque est en face de la poste."],
  ["l'hôpital (m)", "bệnh viện", "L'hôpital est loin du centre."],
  ["la pharmacie", "hiệu thuốc", "Il y a une pharmacie au coin de la rue."],
  ["la gare", "nhà ga (tàu hoả)", "Le train part de la gare à 8 h."],
  ["l'aéroport (m)", "sân bay", "L'aéroport est à 30 minutes en bus."],
  ["la station de métro", "ga tàu điện ngầm", "La station de métro est à deux minutes."],
  ["l'arrêt de bus (m)", "trạm xe buýt", "Attendez-moi à l'arrêt de bus."],
  ["le parc", "công viên", "Le dimanche, je cours dans le parc."],
  ["la bibliothèque", "thư viện", "La bibliothèque est gratuite."],
  ["le musée", "bảo tàng", "Le musée ferme le lundi."],
  ["le cinéma", "rạp chiếu phim", "On va au cinéma ce soir ?"],
  ["le théâtre", "nhà hát", "Le théâtre est sur la place."],
  ["l'église (f)", "nhà thờ", "L'église est très ancienne."],
  ["le commissariat (de police)", "đồn cảnh sát", "Le commissariat est à côté de la mairie."],
  ["le stade", "sân vận động", "Le match est au stade à 20 h."],
  ["la piscine", "bể bơi", "La piscine ouvre à 7 h."],
  ["l'office de tourisme (m)", "văn phòng du lịch", "Demandez un plan à l'office de tourisme."],
], W3);
H2("2.2 Cửa hàng và dịch vụ");
T(["Từ", "Nghĩa", "Ví dụ"], [
  ["le magasin", "cửa hàng", "Les magasins ferment à 19 h."],
  ["le supermarché", "siêu thị", "Le supermarché est près de chez moi."],
  ["le centre commercial", "trung tâm thương mại", "Le samedi, le centre commercial est plein."],
  ["le marché", "chợ", "Le marché est sur la place le mardi."],
  ["la boulangerie", "tiệm bánh mì", "La boulangerie ouvre à 6 h 30."],
  ["la librairie", "hiệu sách", "J'achète un livre à la librairie."],
  ["le restaurant", "nhà hàng", "Il y a un bon restaurant en face du cinéma."],
  ["le café", "quán cà phê", "On prend un café au coin de la rue ?"],
  ["l'hôtel (m)", "khách sạn", "L'hôtel est à côté de la gare."],
  ["le parking", "bãi đỗ xe", "Le parking est gratuit le dimanche."],
  ["la station-service", "trạm xăng", "La station-service est à la sortie de la ville."],
  ["le distributeur (de billets)", "máy rút tiền", "Il y a un distributeur devant la banque."],
  ["le bureau de tabac [TP]", "quầy thuốc lá, báo, vé", "On achète des tickets au bureau de tabac."],
  ["la laverie [TP]", "tiệm giặt tự động", "Je lave mes vêtements à la laverie."],
  ["le magasin de sport [JR]", "cửa hàng đồ thể thao", "Je cherche des baskets au magasin de sport."],
], W3);
P("Câu dùng nhiều (ôn Chủ đề 3, 4): _aller **à la** poste, **au** parc, **à l'**hôpital_ • _aller **chez le** médecin_ (chez + người).");
H2("2.3 Phương tiện giao thông");
T(["Từ", "Nghĩa", "Ví dụ"], [
  ["le bus", "xe buýt", "Je prends le bus 12."],
  ["le métro", "tàu điện ngầm", "À Paris, je prends le métro."],
  ["le tramway (le tram)", "tàu điện mặt đất", "Le tram passe toutes les cinq minutes."],
  ["le train", "tàu hoả", "Le train pour Lyon part à 9 h."],
  ["le TGV", "tàu cao tốc", "En TGV, Paris-Lyon, c'est deux heures."],
  ["l'avion (m)", "máy bay", "Je vais à Hanoï en avion."],
  ["le taxi", "xe taxi", "Il prend un taxi pour aller à l'aéroport."],
  ["la voiture", "ô tô", "Mes parents vont au travail en voiture."],
  ["le vélo", "xe đạp", "Je vais au collège à vélo."],
  ["la moto", "xe máy (phân khối lớn)", "Au Vietnam, il y a beaucoup de motos."],
  ["le scooter", "xe tay ga", "Il va à la fac en scooter."],
  ["à pied", "đi bộ", "L'école est près : j'y vais à pied."],
  ["prendre (le bus, le métro)", "đi (xe buýt, tàu điện ngầm)", "Prenez le métro, ligne 4."],
  ["monter dans / descendre de", "lên / xuống (xe)", "Je descends du bus à la gare."],
  ["le conducteur, la conductrice", "người lái xe", "Le conducteur du bus est sympa."],
  ["le passager, la passagère", "hành khách", "Les passagers attendent sur le quai."],
], W3);
NOTE("Quan trọng:", "Đi bằng xe có thể ngồi BÊN TRONG: **en** (_en bus, en métro, en train, en voiture, en avion, en taxi_). Đi bằng xe NGỒI LÊN: **à** (_à vélo, à moto, à scooter_). Đi bộ: **à pied**. Người Pháp nói cả _en vélo_ trong văn nói, nhưng khi thi hãy dùng _à vélo_.");
H2("2.4 Chỉ đường");
T(["Từ", "Nghĩa", "Ví dụ"], [
  ["tourner à droite / à gauche", "rẽ phải / rẽ trái", "Tournez à droite après la banque."],
  ["aller tout droit", "đi thẳng", "Allez tout droit jusqu'à la place."],
  ["continuer", "đi tiếp", "Continuez sur 200 mètres."],
  ["traverser", "băng qua", "Traversez la rue au feu."],
  ["prendre la première rue (à droite)", "đi vào con đường đầu tiên (bên phải)", "Prenez la deuxième rue à gauche."],
  ["jusqu'à", "cho đến", "Allez jusqu'au feu."],
  ["au bout de la rue", "ở cuối đường", "La gare est au bout de la rue."],
  ["au coin de la rue", "ở góc phố", "Le café est au coin de la rue."],
  ["le carrefour", "ngã tư", "Au carrefour, tournez à gauche."],
  ["le feu (rouge, vert)", "đèn giao thông (đỏ, xanh)", "Au feu, traversez."],
  ["le rond-point", "vòng xuyến", "Au rond-point, prenez la deuxième sortie."],
  ["le pont", "cây cầu", "Traversez le pont."],
  ["le passage piéton", "vạch qua đường", "Traversez sur le passage piéton !"],
  ["le plan", "bản đồ (thành phố)", "Vous avez un plan de la ville ?"],
  ["c'est près / c'est loin", "gần / xa", "La poste, c'est près d'ici ?"],
  ["à cinq minutes à pied", "đi bộ năm phút", "La gare est à cinq minutes à pied."],
  ["se perdre, être perdu(e)", "bị lạc", "Excusez-moi, je suis perdu."],
  ["chercher", "tìm", "Je cherche la station de métro."],
], W3);
H2("2.5 Ở nhà ga, sân bay: vé và giờ");
T(["Từ", "Nghĩa", "Ví dụ"], [
  ["le billet (de train, d'avion)", "vé (tàu, máy bay)", "Un billet pour Lyon, s'il vous plaît."],
  ["le ticket (de métro, de bus)", "vé (tàu điện, xe buýt)", "Un carnet de dix tickets."],
  ["un aller simple", "vé một chiều", "Un aller simple pour Nice."],
  ["un aller-retour", "vé khứ hồi", "Un aller-retour Paris-Lille."],
  ["le guichet", "quầy bán vé", "Le guichet est à gauche de l'entrée."],
  ["le quai", "sân ga", "Le train part du quai numéro 3."],
  ["la voie", "đường ray (số)", "Le TGV arrive voie B."],
  ["le départ / l'arrivée (f)", "giờ đi / giờ đến", "Départ à 10 h 15, arrivée à 12 h 20."],
  ["partir / arriver", "khởi hành / đến", "Le train part à 8 h et arrive à 10 h."],
  ["le retard / être en retard", "sự chậm trễ / bị trễ", "Le train a vingt minutes de retard."],
  ["à l'heure", "đúng giờ", "L'avion est à l'heure."],
  ["annulé(e)", "bị huỷ", "Le vol AF 254 est annulé."],
  ["la ligne", "tuyến (tàu, xe)", "Prenez la ligne 2 du métro."],
  ["la correspondance", "chỗ đổi tuyến", "Correspondance avec la ligne A."],
  ["le vol", "chuyến bay", "Le vol pour Hanoï part à 23 h."],
  ["la porte (d'embarquement)", "cửa ra máy bay", "Embarquement porte 12."],
  ["l'horaire (m)", "lịch giờ chạy", "Regardez les horaires des trains."],
], W3);
H2("2.6 Biển báo");
T(["Biển báo", "Nghĩa", "Gặp ở đâu"], [
  ["ENTRÉE / SORTIE", "lối vào / lối ra", "cửa hàng, nhà ga, bảo tàng"],
  ["SORTIE DE SECOURS", "lối thoát hiểm", "toà nhà, rạp phim"],
  ["OUVERT / FERMÉ", "đang mở cửa / đóng cửa", "cửa hàng"],
  ["POUSSEZ / TIREZ", "đẩy / kéo", "cửa ra vào"],
  ["INTERDIT DE FUMER", "cấm hút thuốc", "nơi công cộng"],
  ["ACCÈS INTERDIT", "cấm vào", "khu vực riêng"],
  ["TOILETTES (WC)", "nhà vệ sinh", "nhà ga, quán cà phê"],
  ["ACCUEIL / INFORMATIONS", "quầy tiếp đón / thông tin", "nhà ga, bệnh viện, trường"],
  ["ATTENTION TRAVAUX", "chú ý: đang thi công", "đường phố"],
  ["RALENTIR / ÉCOLE", "đi chậm lại / trường học", "đường gần trường"],
  ["CENTRE-VILLE →", "hướng trung tâm thành phố", "biển chỉ đường"],
  ["RDC (rez-de-chaussée)", "tầng trệt", "thang máy, sơ đồ toà nhà"],
], W3);
H2("2.7 Khu phố quanh trường [JR]");
T(["Từ", "Nghĩa", "Ví dụ"], [
  ["le collège / le lycée", "trường trung học cơ sở / phổ thông", "Mon collège est près de la gare."],
  ["la cour (de récréation)", "sân trường", "On joue au foot dans la cour."],
  ["le gymnase", "nhà thi đấu", "Le cours de sport est au gymnase."],
  ["le CDI", "thư viện trường", "Je fais mes devoirs au CDI."],
  ["la cantine", "căng tin", "La cantine est à côté du gymnase."],
  ["le car scolaire", "xe đưa đón học sinh", "Le car scolaire part à 17 h."],
  ["la papeterie", "cửa hàng văn phòng phẩm", "J'achète un cahier à la papeterie."],
  ["le skatepark", "sân trượt ván", "Le skatepark est derrière le stade."],
  ["la maison des jeunes", "nhà văn hoá thanh thiếu niên", "Il y a un atelier théâtre à la maison des jeunes."],
  ["le terrain de foot", "sân bóng đá", "Rendez-vous au terrain de foot à 15 h !"],
], W3);
H2("2.8 Bài tập từ vựng");
EX("Bài TV1. Nhìn hình, chọn từ (Bậc 1)", "[HÌNH: 10 hình nhỏ đánh số: 1. bệnh viện; 2. hiệu thuốc; 3. thư viện; 4. rạp chiếu phim; 5. bảo tàng; 6. ngân hàng; 7. toà thị chính; 8. công viên; 9. nhà thờ; 10. sân bay] Choisissez le bon mot.", [
  "Image 1 : A. l'hôtel  B. l'hôpital  C. la poste",
  "Image 2 : A. la pharmacie  B. la piscine  C. la place",
  "Image 3 : A. la librairie  B. la boulangerie  C. la bibliothèque",
  "Image 4 : A. le cinéma  B. le théâtre  C. le café",
  "Image 5 : A. le marché  B. le musée  C. le magasin",
  "Image 6 : A. la gare  B. la mairie  C. la banque",
  "Image 7 : A. la mairie  B. l'école  C. l'église",
  "Image 8 : A. le parking  B. le parc  C. le pont",
  "Image 9 : A. le stade  B. l'hôtel  C. l'église",
  "Image 10 : A. l'aéroport  B. la gare  C. le port",
]);
A("TV1", "1 B • 2 A • 3 C • 4 A • 5 B • 6 C • 7 A • 8 B • 9 C • 10 A");
EX("Bài TV2. Nghe và chọn (Bậc 1)", "[AUDIO: CD5-VOC-01] Écoutez et choisissez le lieu entendu.", [
  "A. la poste  B. la place", "A. le pont  B. le parc", "A. la gare  B. la guerre", "A. le musée  B. le marché", "A. la rue  B. la roue",
  "A. le bus  B. le vélo", "A. à droite  B. tout droit", "A. le quai  B. le café", "A. la banque  B. la plage", "A. le métro  B. le tram",
]);
NOTE("Bản chép lời:", "1. Je vais à la poste. • 2. On se promène dans le parc. • 3. Le train part de la gare. • 4. Le musée ferme à 18 h. • 5. J'habite dans cette rue. • 6. Je prends le bus. • 7. Tournez à droite. • 8. Le train part du quai 2. • 9. La banque est fermée. • 10. Prenez le métro, ligne 1.");
A("TV2", "1 A • 2 B • 3 A • 4 A • 5 A • 6 A • 7 A • 8 A • 9 A • 10 A");
EX("Bài TV3. Đi đâu để làm gì? (Bậc 1)", "Où va-t-on ? Complétez avec : la poste, la pharmacie, la gare, la banque, la bibliothèque, l'hôpital, la piscine, la mairie, l'office de tourisme, la boulangerie.", [
  "Pour acheter des timbres, on va à ___ .", "Pour prendre le train, on va à ___ .", "Pour acheter des médicaments, on va à ___ .", "Pour emprunter un livre, on va à ___ .", "Pour nager, on va à ___ .",
  "Pour retirer de l'argent, on va à ___ .", "Pour acheter du pain, on va à ___ .", "Pour demander un plan de la ville, on va à ___ .", "Pour voir un médecin en urgence, on va à ___ .", "Pour se marier, on va à ___ .",
]);
A("TV3", "1. la poste • 2. la gare • 3. la pharmacie • 4. la bibliothèque • 5. la piscine • 6. la banque • 7. la boulangerie • 8. l'office de tourisme • 9. l'hôpital • 10. la mairie");
EX("Bài TV4. en, à hay à pied? (Bậc 2)", "Choisissez.", [
  "Je vais au travail (en / à) ___ bus.", "Elle va au collège (en / à) ___ vélo.", "Nous allons à Lyon (en / à) ___ train.", "Ils vont à Hanoï (en / à) ___ avion.", "Tu vas à la fac (en / à) ___ scooter ?",
  "Mon père va au bureau (en / à) ___ voiture.", "On va au musée (en / à) ___ métro.", "L'école est près, j'y vais (en / à) ___ pied.", "Il va à la gare (en / à) ___ taxi.", "Le dimanche, je me promène (en / à) ___ moto.",
]);
A("TV4", "1. en • 2. à • 3. en • 4. en • 5. à • 6. en • 7. en • 8. à • 9. en • 10. à");
EX("Bài TV5. Chỉ đường (Bậc 2)", "Complétez avec : tournez, traversez, continuez, prenez, au bout, au coin, tout droit, jusqu'au, le pont, le feu.", [
  "Allez ___ , la gare est en face.", "___ à gauche après la pharmacie.", "___ la rue sur le passage piéton.", "___ la deuxième rue à droite.", "La poste est ___ de la rue, il n'y a pas d'autre maison après.",
  "Le café est ___ de la rue Victor-Hugo et de l'avenue Foch.", "___ sur 100 mètres, c'est à droite.", "Allez ___ carrefour.", "Pour aller sur l'autre rive, traversez ___ .", "Attendez ___ vert pour traverser.",
]);
A("TV5", "1. tout droit • 2. Tournez • 3. Traversez • 4. Prenez • 5. au bout • 6. au coin • 7. Continuez • 8. jusqu'au • 9. le pont • 10. le feu");
EX("Bài TV6. Tìm từ lạc nhóm (Bậc 1)", "Trouvez l'intrus et dites pourquoi.", [
  "le bus • le métro • le tram • le quai", "la poste • la banque • la mairie • la voiture", "à droite • à gauche • tout droit • en retard", "le billet • le ticket • l'aller-retour • le pont",
  "la gare • l'aéroport • la station de métro • la librairie", "traverser • tourner • continuer • manger", "le parc • le stade • la piscine • le guichet", "le départ • l'arrivée • le retard • le carrefour",
]);
A("TV6", "1. le quai (pas un moyen de transport) • 2. la voiture (pas un lieu) • 3. en retard (pas une direction) • 4. le pont (pas un billet) • 5. la librairie (pas un lieu pour les transports) • 6. manger (pas un verbe pour indiquer le chemin) • 7. le guichet (pas un lieu de sport ou de loisir) • 8. le carrefour (pas un mot des horaires)");
EX("Bài TV7. Biển báo nghĩa là gì? (Bậc 2)", "Choisissez le sens du panneau.", [
  "SORTIE : A. lối vào  B. lối ra  C. nhà vệ sinh",
  "TIREZ : A. đẩy  B. kéo  C. đóng cửa",
  "INTERDIT DE FUMER : A. cấm hút thuốc  B. cấm vào  C. cấm đỗ xe",
  "FERMÉ : A. đang mở cửa  B. đóng cửa  C. lối ra",
  "ATTENTION TRAVAUX : A. chú ý trường học  B. chú ý tàu đến  C. chú ý đang thi công",
  "ACCUEIL : A. quầy tiếp đón  B. quầy bán vé  C. phòng chờ",
  "RDC : A. tầng hai  B. tầng hầm  C. tầng trệt",
  "SORTIE DE SECOURS : A. lối thoát hiểm  B. lối ra chính  C. cửa phụ",
]);
A("TV7", "1 B • 2 B • 3 A • 4 B • 5 C • 6 A • 7 C • 8 A");
EX("Bài TV8. Khu phố của em (Bậc 4)", "Écrivez 6 phrases sur votre quartier : les lieux, où ils sont, et comment vous allez au travail ou à l'école.", ["___"]);
A("TV8", "Bài mẫu: J'habite dans un quartier calme, près du centre-ville. Dans mon quartier, il y a une poste, une pharmacie et un petit marché. La boulangerie est à côté de chez moi. Le parc est en face de mon immeuble. Il n'y a pas de cinéma, mais il y a une bibliothèque. Je vais au travail en bus : l'arrêt est au coin de la rue.");

// ================= 3. NGỮ PHÁP =================
BR();
H1("3. Ngữ pháp");
// ---- 3.1
H2("3.1 Giới từ nơi chốn");
H3("a) Văn bản dẫn nhập: tin nhắn của Julie");
P("_Salut Hoa ! Bienvenue dans mon quartier ! Voici où sont les lieux importants. Mon immeuble est au 8, rue des Lilas, entre la boulangerie et la pharmacie. En face de mon immeuble, il y a un joli parc. La poste est à côté de la banque, sur la place. Le supermarché est près de la place, derrière l'église. La gare n'est pas loin : elle est à dix minutes à pied, au bout de l'avenue. Devant la gare, il y a un arrêt de bus. Attention, l'hôpital est loin de chez moi : il faut prendre le bus. À bientôt ! Julie_");
H3("b) Quan sát");
EX("", "", ["Gạch chân các từ chỉ vị trí (entre, en face de, à côté de…).", "Sau « à côté », « en face », « près », « loin » luôn có từ nào?", "So sánh « près de la place » và « loin de chez moi ». « Entre » đi với những từ nào?"]);
H3("c) Quy tắc");
T(["Giới từ", "Nghĩa", "Ví dụ"], [
  ["à côté de", "bên cạnh", "La poste est à côté de la banque."],
  ["en face de", "đối diện", "Le parc est en face de mon immeuble."],
  ["près de", "gần", "Le supermarché est près de la place."],
  ["loin de", "xa", "L'hôpital est loin de chez moi."],
  ["entre... et...", "ở giữa... và...", "L'immeuble est entre la boulangerie et la pharmacie."],
  ["devant", "phía trước", "Il y a un arrêt de bus devant la gare."],
  ["derrière", "phía sau", "Le supermarché est derrière l'église."],
  ["au coin de", "ở góc", "Le café est au coin de la rue."],
  ["au bout de", "ở cuối", "La gare est au bout de l'avenue."],
  ["au milieu de", "ở giữa (một nơi)", "La fontaine est au milieu de la place."],
  ["dans / sur", "trong (đường, khu phố) / trên (quảng trường, đại lộ)", "dans la rue des Lilas • sur la place • sur l'avenue"],
], W3);
B("Bảy giới từ đầu có **de**: _à côté **de**, en face **de**, près **de**, loin **de**, au coin **de**, au bout **de**, au milieu **de**_. **devant, derrière, entre** thì KHÔNG có de.");
B("**de** gặp **le** thành **du**, gặp **les** thành **des**: _à côté **du** parc_, _en face **des** magasins_ (xem mục 3.2). **de la, de l'** giữ nguyên: _près **de la** gare_, _loin **de l'**hôpital_.");
B("Với người hoặc nhà ai đó: _près **de chez** moi_, _loin **de chez** Julie_.");
B("Đứng một mình, không có danh từ theo sau: bỏ **de**: _La gare ? C'est **tout près**. C'est **à côté**. C'est **loin**._");
H3("d) Ví dụ");
B("_La pharmacie est à côté de la poste._ • _Le cinéma est en face du parc._ • _J'habite près de la gare._ • _Le stade est loin du centre-ville._ • _La banque est entre le café et l'hôtel._ • _Il y a un taxi devant l'hôtel._ • _Le parking est derrière le supermarché._ • _La fontaine est au milieu de la place._");
H3("e) Người Việt hay sai");
T(["Câu sai", "Câu đúng", "Giải thích"], [
  ["La poste est à côté la banque.", "La poste est à côté de la banque.", "Không bỏ de"],
  ["Le café est en face de le parc.", "Le café est en face du parc.", "de + le = du"],
  ["La gare est devant de l'hôtel.", "La gare est devant l'hôtel.", "devant không có de"],
  ["J'habite près de moi.", "J'habite près de chez moi.", "Nhà của ai: chez"],
  ["La banque est entre le café, l'hôtel.", "La banque est entre le café et l'hôtel.", "entre... et..."],
], W3);
H3("f) Bài tập");
EX("Bài NP1.1 (Bậc 1) Chọn giới từ", "Choisissez.", ["La pharmacie est (à côté de / devant de) ___ la poste.", "Le parc est (en face du / en face de le) ___ cinéma.", "La gare est (loin / loin de) ___ l'hôpital.", "La banque est (entre / à côté) ___ le café et l'hôtel.", "Il y a un arrêt de bus (devant / devant de) ___ l'école.", "Le parking est (derrière / derrière de) ___ le supermarché.", "J'habite (près de chez / près de) ___ Julie.", "La fontaine est (au milieu de / au milieu) ___ la place.", "Le café est (au coin de la / au coin la) ___ rue.", "La piscine ? C'est (tout près / tout près de) ___ !"]);
A("NP1.1", "1. à côté de • 2. en face du • 3. loin de • 4. entre • 5. devant • 6. derrière • 7. près de chez • 8. au milieu de • 9. au coin de la • 10. tout près");
EX("Bài NP1.2 (Bậc 2) Nhìn sơ đồ, điền giới từ", "Regardez le plan de la rue de la Paix et complétez avec : à côté de, en face de, entre, devant, derrière, au bout de, près de, loin de. Plan : d'un côté de la rue, dans l'ordre : le café, la banque, la poste, l'hôtel. De l'autre côté, en face : le parc (en face du café et de la banque), le cinéma (en face de la poste). Derrière la poste : un parking. Devant l'hôtel : une station de taxis. Au bout de la rue, juste après l'hôtel : la gare. Très loin, à 5 km : l'aéroport.", ["La banque est ___ le café et la poste.", "La poste est ___ la banque.", "Le cinéma est ___ la poste.", "Le parking est ___ la poste.", "La station de taxis est ___ l'hôtel.", "La gare est ___ la rue.", "L'aéroport est ___ la rue de la Paix.", "Le parc est ___ café. (chú ý: de + le = du)", "L'hôtel est ___ la gare.", "Le café est ___ la banque."]);
A("NP1.2", "1. entre • 2. à côté de • 3. en face de • 4. derrière • 5. devant • 6. au bout de • 7. loin de • 8. en face du • 9. près de • 10. à côté de");
EX("Bài NP1.3 (Bậc 3) Nói ngược lại", "Transformez avec le contraire : près de ↔ loin de, devant ↔ derrière.", ["La gare est près du centre. → La gare est ___ centre.", "Le parc est loin de l'école. → Le parc est ___ l'école.", "Le vélo est devant la maison. → Le vélo est ___ la maison.", "La piscine est derrière le stade. → La piscine est ___ le stade.", "J'habite loin de la mer. → J'habite ___ la mer.", "L'arrêt est devant la mairie. → L'arrêt est ___ la mairie.", "Le marché est près des magasins. → Le marché est ___ magasins.", "Le café est loin du musée. → Le café est ___ musée.", "Le jardin est derrière l'église. → Le jardin est ___ l'église.", "L'hôtel est près de chez moi. → L'hôtel est ___ moi."]);
A("NP1.3", "1. loin du • 2. près de • 3. derrière • 4. devant • 5. près de • 6. derrière • 7. loin des • 8. près du • 9. devant • 10. loin de chez");
EX("Bài NP1.4 (Bậc 4) Nơi em sống", "Écrivez 6 phrases pour situer des lieux autour de chez vous (ou de votre école) avec 6 prépositions différentes.", ["___"]);
A("NP1.4", "Bài mẫu: J'habite près du lac. Ma maison est entre un café et une pharmacie. En face de chez moi, il y a une école. Le marché est derrière l'école. Devant le marché, il y a un arrêt de bus. La gare est loin de mon quartier.");

// ---- 3.2
H2("3.2 à + le = au, de + le = du");
H3("a) Văn bản dẫn nhập: samedi en ville");
P("_Le samedi, Thomas fait beaucoup de choses en ville ! Le matin, il va au marché, puis à la boulangerie et à l'office de tourisme pour son ami. À midi, il mange au restaurant à côté du musée. L'après-midi, il va aux Galeries Lafayette pour acheter un cadeau. Le soir, il revient du centre-ville à pied et il passe devant la mairie. Il rentre de la piscine vers 19 h. Sa sœur, elle, rentre des magasins très tard, avec beaucoup de sacs !_");
H3("b) Quan sát");
EX("", "", ["Tìm các dạng của « à » trước tên nơi chốn: à la, à l', au, aux. Khi nào dùng au?", "Tìm các dạng của « de »: du, de la, des. « du musée » là de + gì?", "Vì sao viết « à l'office » mà không viết « au office »?"]);
H3("c) Quy tắc");
T(["Mạo từ", "à + mạo từ", "de + mạo từ"], [
  ["le (giống đực)", "à + le = **au**: au parc, au cinéma", "de + le = **du**: du parc, du cinéma"],
  ["la (giống cái)", "**à la**: à la gare, à la poste", "**de la**: de la gare, de la poste"],
  ["l' (trước nguyên âm, h câm)", "**à l'**: à l'école, à l'hôpital", "**de l'**: de l'école, de l'hôpital"],
  ["les (số nhiều)", "à + les = **aux**: aux magasins, aux toilettes", "de + les = **des**: des magasins, des toilettes"],
], W3);
B("**à** chỉ nơi mình ĐẾN hoặc nơi mình Ở: _Je vais **au** cinéma. Je suis **à la** gare._");
B("**de** chỉ nơi mình TỪ ĐÓ đến, hoặc đi sau giới từ có de: _Je viens **du** parc. C'est à côté **du** musée._");
B("Tên thành phố: không có mạo từ: _à Paris, de Lyon_. Tên nước xem mục 3.3.");
B("Không bao giờ viết « à le », « à les », « de le », « de les ». Với **le** đã thay bằng **l'** thì không gộp: _à l'aéroport_, không viết « au aéroport ».");
H3("d) Ví dụ");
B("_On va au stade ce soir ?_ • _Elle est à la bibliothèque._ • _Les enfants vont à l'école à 8 h._ • _Je vais aux toilettes._ • _Il sort du cinéma à 22 h._ • _Nous revenons de la plage._ • _L'hôtel est près de l'aéroport._ • _C'est loin des magasins._");
H3("e) Người Việt hay sai");
T(["Câu sai", "Câu đúng", "Giải thích"], [
  ["Je vais à le parc.", "Je vais au parc.", "à + le = au"],
  ["Je vais au école.", "Je vais à l'école.", "Trước nguyên âm: à l'"],
  ["Il vient de le marché.", "Il vient du marché.", "de + le = du"],
  ["C'est à côté de les magasins.", "C'est à côté des magasins.", "de + les = des"],
  ["Je vais à la Paris.", "Je vais à Paris.", "Thành phố: không mạo từ"],
], W3);
H3("f) Bài tập");
EX("Bài NP2.1 (Bậc 1) Chọn đáp án", "Choisissez.", ["Je vais (au / à la) ___ parc.", "Elle travaille (à la / au) ___ poste.", "Nous allons (à l' / au) ___ hôpital.", "Tu vas (aux / à les) ___ toilettes ?", "Ils sont (au / à la) ___ cinéma.", "On mange (au / à la) ___ restaurant.", "Je vais (à l' / à la) ___ aéroport.", "Il est (à la / au) ___ gare.", "Vous allez (au / aux) ___ magasins ?", "Les enfants jouent (au / à l') ___ jardin."]);
A("NP2.1", "1. au • 2. à la • 3. à l' • 4. aux • 5. au • 6. au • 7. à l' • 8. à la • 9. aux • 10. au");
EX("Bài NP2.2 (Bậc 2) Điền au, à la, à l', aux", "Complétez.", ["Je vais ___ banque.", "Il va ___ stade.", "Nous allons ___ office de tourisme.", "Elle est ___ marché.", "Tu vas ___ piscine ?", "On se retrouve ___ arrêt de bus.", "Les touristes vont ___ musée.", "Je vais ___ États-Unis en juillet.", "Mon frère est ___ lycée.", "Ils vont ___ boulangerie."]);
A("NP2.2", "1. à la • 2. au • 3. à l' • 4. au • 5. à la • 6. à l' • 7. au • 8. aux • 9. au • 10. à la");
EX("Bài NP2.3 (Bậc 3) Điền du, de la, de l', des", "Complétez.", ["La pharmacie est à côté ___ poste.", "Le café est en face ___ cinéma.", "J'habite près ___ aéroport.", "Il sort ___ magasins à 18 h.", "Nous revenons ___ piscine.", "L'hôtel est loin ___ centre-ville.", "Elle arrive ___ gare.", "Le parking est au bout ___ rue.", "Je viens ___ hôpital.", "Le marché est près ___ musée."]);
A("NP2.3", "1. de la • 2. du • 3. de l' • 4. des • 5. de la • 6. du • 7. de la • 8. de la • 9. de l' • 10. du");
EX("Bài NP2.4 (Bậc 4) Thứ Bảy của em", "Écrivez 6 phrases sur votre samedi : où vous allez, d'où vous revenez (au, à la, à l', aux, du, de la, de l', des).", ["___"]);
A("NP2.4", "Bài mẫu: Le samedi matin, je vais au marché avec ma mère. Ensuite, nous allons à la boulangerie. À midi, je mange au restaurant avec mes amis. L'après-midi, je vais à la bibliothèque ou à l'école de musique. Je reviens de la bibliothèque à 17 h. Le soir, je vais au cinéma, et je reviens du cinéma à pied.");

// ---- 3.3
H2("3.3 Aller, venir và giới từ");
H3("a) Văn bản dẫn nhập: à l'auberge de jeunesse");
DLG(["**Inès :** Salut ! Tu viens d'où ?", "**Lucas :** Je viens du Canada, de Montréal. Et toi ?", "**Inès :** Moi, je viens d'Espagne. Mes amis viennent des États-Unis.", "**Lucas :** Vous allez où après Paris ?", "**Inès :** Nous allons en Italie, à Rome. Et vous, vous venez avec nous ?", "**Lucas :** Non, demain je vais au Portugal, à Lisbonne. Mais ce soir, on va chez Marco ? Il vient de la boulangerie avec des croissants !", "**Inès :** D'accord ! Je viens avec toi."]);
H3("b) Quan sát");
EX("", "", ["Tìm các dạng của venir trong đoạn hội thoại.", "« Je viens du Canada », « je viens d'Espagne », « ils viennent des États-Unis »: vì sao có du, d', des?", "Đi đến nước nào thì dùng en, đi đến nước nào thì dùng au?"]);
H3("c) Quy tắc");
T(["", "aller (đi)", "venir (đến, đến từ)"], [
  ["je", "vais", "viens"], ["tu", "vas", "viens"], ["il / elle / on", "va", "vient"],
  ["nous", "allons", "venons"], ["vous", "allez", "venez"], ["ils / elles", "vont", "viennent"],
], W3);
T(["Nơi chốn", "aller à (đi đến)", "venir de (đến từ)"], [
  ["thành phố", "à Paris, à Hanoï", "de Paris, d'Hanoï"],
  ["nước giống cái (thường tận cùng -e)", "en France, en Italie", "de France, d'Italie"],
  ["nước giống đực", "au Vietnam, au Japon, au Canada", "du Vietnam, du Japon, du Canada"],
  ["nước số nhiều", "aux États-Unis", "des États-Unis"],
  ["nơi chốn có mạo từ", "au parc, à la gare, à l'école", "du parc, de la gare, de l'école"],
  ["nhà của ai", "chez moi, chez Marco, chez le médecin", "de chez moi, de chez Marco"],
], W3);
B("**venir** còn nghĩa là « đi cùng, đến chỗ người nói »: _Tu **viens** au cinéma avec nous ?_");
B("Tên nước bắt đầu bằng nguyên âm dùng **en** dù là giống đực: _en Iran, en Irak_. Ở A1 chỉ cần nhớ: _au Vietnam, en France_.");
B("Ôn Chủ đề 1: _Je **suis** vietnamien(ne), je **viens du** Vietnam, j'**habite à** Hanoï._");
H3("d) Ví dụ");
B("_Je vais à la poste, tu viens avec moi ?_ • _Elle vient de Lyon._ • _Nous allons au Japon en avion._ • _Ils viennent du marché._ • _Vous allez chez le dentiste demain ?_ • _Mon prof vient de Belgique._ • _On va en Italie cet été._ • _Je viens de chez Lan._");
H3("e) Người Việt hay sai");
T(["Câu sai", "Câu đúng", "Giải thích"], [
  ["Je vais à France.", "Je vais en France.", "Nước giống cái: en"],
  ["Il vient de le Vietnam.", "Il vient du Vietnam.", "de + le = du"],
  ["Je vais à la maison de Lan.", "Je vais chez Lan.", "Nhà của ai: chez"],
  ["Ils venent de Paris.", "Ils viennent de Paris.", "ils viennent (hai chữ n)"],
  ["Nous venons de la Hanoï.", "Nous venons d'Hanoï.", "Thành phố: không mạo từ"],
], W3);
H3("f) Bài tập");
EX("Bài NP3.1 (Bậc 1) Chọn dạng đúng", "Choisissez.", ["Je (viens / vient) ___ du Vietnam.", "Ils (viennent / venent) ___ de Lyon.", "Nous (allons / venons) ___ à la piscine demain.", "Tu (viens / vas) ___ avec moi au cinéma ?", "Elle (vient / viennent) ___ d'Italie.", "Vous (venez / venons) ___ du Canada ?", "On (va / vont) ___ en France en août.", "Mes amis (vont / vient) ___ au Japon.", "Je (viens / vais) ___ chez le médecin à 10 h.", "Paul (va / vient) ___ du parc, il est fatigué."]);
A("NP3.1", "1. viens • 2. viennent • 3. allons • 4. viens • 5. vient • 6. venez • 7. va • 8. vont • 9. vais • 10. vient");
EX("Bài NP3.2 (Bậc 2) Điền giới từ", "Complétez avec : à, en, au, aux, de, d', du, des, chez.", ["Je vais ___ Paris.", "Elle vient ___ Japon.", "Nous allons ___ Italie.", "Il vient ___ États-Unis.", "Tu vas ___ Lan ce soir ?", "Ils viennent ___ Espagne.", "Je vais ___ Vietnam en décembre.", "Vous venez ___ Marseille ?", "On va ___ Canada.", "Elle va ___ le dentiste."]);
A("NP3.2", "1. à • 2. du • 3. en • 4. des • 5. chez • 6. d' • 7. au • 8. de • 9. au • 10. chez");
EX("Bài NP3.3 (Bậc 3) Từ aller sang venir", "Transformez : il va… / il revient… Utilisez venir de.", ["Je vais à la poste. → Je viens ___", "Elle va au marché. → Elle vient ___", "Nous allons à l'école. → Nous venons ___", "Ils vont aux magasins. → Ils viennent ___", "Tu vas en Italie. → Tu viens ___", "Il va au Japon. → Il vient ___", "Vous allez chez Paul. → Vous venez ___", "Je vais à Lyon. → Je viens ___", "Elles vont à la piscine. → Elles viennent ___", "On va au cinéma. → On vient ___"]);
A("NP3.3", "1. de la poste • 2. du marché • 3. de l'école • 4. des magasins • 5. d'Italie • 6. du Japon • 7. de chez Paul • 8. de Lyon • 9. de la piscine • 10. du cinéma");
EX("Bài NP3.4 (Bậc 4) Những người em biết", "Écrivez 6 phrases : d'où viennent 3 personnes que vous connaissez, et où elles vont cette année (aller, venir, à, en, au, de, du).", ["___"]);
A("NP3.4", "Bài mẫu: Mon professeur de français vient de France, de Lyon. Cet été, il va au Japon. Ma voisine vient du Canada. Elle va en Italie en avril. Mon cousin vient de Huế, il habite à Hanoï. En décembre, il va aux États-Unis pour ses études.");

// ---- 3.4
H2("3.4 Mệnh lệnh thức (l'impératif)");
H3("a) Văn bản dẫn nhập: pour aller chez moi");
P("_Salut Maxime ! Pour venir chez moi samedi, c'est facile. Prends le métro, ligne 3, et descends à la station République. Sors du métro et va tout droit dans l'avenue. Au feu, traverse et tourne à gauche, rue des Roses. Continue jusqu'à la boulangerie : j'habite au numéro 12, au troisième étage. Ne prends pas l'ascenseur, il est en panne ! Viens vers 19 h. Et n'oublie pas ta guitare ! Sarah_");
P("_Message de la mairie : Visitez notre vieille ville ! Allez à l'office de tourisme, prenez un plan gratuit et suivez les flèches bleues. Venez nombreux !_");
H3("b) Quan sát");
EX("", "", ["Tìm các động từ ra lệnh, chỉ dẫn trong hai văn bản. Có chủ ngữ (tu, vous) không?", "So sánh « prends » và « prenez », « va » và « allez ». Khi nào dùng dạng nào?", "« Tourne » ở mệnh lệnh khác « tu tournes » ở hiện tại thế nào?"]);
H3("c) Quy tắc");
T(["Động từ", "(tu)", "(nous)", "(vous)"], [
  ["tourner (-er)", "tourne", "tournons", "tournez"],
  ["traverser (-er)", "traverse", "traversons", "traversez"],
  ["aller", "va", "allons", "allez"],
  ["venir", "viens", "venons", "venez"],
  ["prendre", "prends", "prenons", "prenez"],
  ["être (đặc biệt)", "sois", "soyons", "soyez"],
  ["avoir (đặc biệt)", "aie", "ayons", "ayez"],
], W4);
B("Mệnh lệnh thức **không có chủ ngữ**: lấy dạng hiện tại của tu, nous, vous rồi bỏ chủ ngữ: _tu prends → **Prends** !_ • _vous prenez → **Prenez** !_");
B("Động từ **-er** và **aller**: ở ngôi tu **bỏ s**: _tu tournes → **Tourne** !_ • _tu vas → **Va** !_ (riêng _Vas-y !_ giữ s).");
B("Ngôi **nous** = rủ nhau: _**Allons** au parc !_ (Chúng ta đi công viên đi!).");
B("Phủ định: **ne** + động từ + **pas**: _**Ne** tourne **pas** à droite ! **Ne** prenez **pas** l'ascenseur !_");
B("Dùng để chỉ đường, hướng dẫn, khuyên: chỉ đường cho người lạ thì dùng **vous** (lịch sự).");
H3("d) Ví dụ");
B("_Tournez à droite au feu._ • _Prends le bus 12._ • _Allez tout droit._ • _Traversez la place._ • _Viens chez moi samedi !_ • _Prenons un taxi !_ • _Ne traverse pas, le feu est rouge !_ • _Soyez à l'heure à la gare._");
H3("e) Người Việt hay sai");
T(["Câu sai", "Câu đúng", "Giải thích"], [
  ["Tu tourne à gauche ! (ra lệnh)", "Tourne à gauche !", "Mệnh lệnh: bỏ chủ ngữ"],
  ["Tournes à gauche !", "Tourne à gauche !", "Động từ -er, ngôi tu: bỏ s"],
  ["Vas tout droit !", "Va tout droit !", "aller, ngôi tu: va"],
  ["Prendez le métro.", "Prenez le métro.", "prendre → prenez"],
  ["Pas traversez !", "Ne traversez pas !", "Phủ định: ne... pas"],
], W3);
H3("f) Bài tập");
EX("Bài NP4.1 (Bậc 1) Chọn dạng đúng", "Choisissez.", ["(Tourne / Tournes) ___ à droite, Léo !", "(Prends / Prend) ___ le bus 5, Lan.", "(Va / Vas) ___ tout droit !", "Monsieur, (traversez / traverser) ___ au feu.", "(Venez / Venir) ___ chez nous samedi !", "(Allons / Allez) ___ au cinéma ce soir, toi et moi !", "Madame, (prenez / prendez) ___ la deuxième rue.", "(Ne traverse pas / Ne pas traverse) ___ , c'est rouge !", "(Sois / Es) ___ sage, Tom !", "(Continuez / Continuer) ___ jusqu'au pont, monsieur."]);
A("NP4.1", "1. Tourne • 2. Prends • 3. Va • 4. traversez • 5. Venez • 6. Allons • 7. prenez • 8. Ne traverse pas • 9. Sois • 10. Continuez");
EX("Bài NP4.2 (Bậc 2) Chia ở mệnh lệnh", "Mettez le verbe à l'impératif.", ["___ (tourner, vous) à gauche après la poste.", "___ (prendre, tu) le métro, ligne 2.", "___ (aller, vous) jusqu'au carrefour.", "___ (traverser, tu) la place.", "___ (venir, tu) avec moi !", "___ (descendre, vous) à la station Bastille.", "___ (aller, nous) à la plage !", "___ (continuer, tu) tout droit.", "___ (prendre, nous) un taxi !", "___ (être, vous) à l'heure !"]);
A("NP4.2", "1. Tournez • 2. Prends • 3. Allez • 4. Traverse • 5. Viens • 6. Descendez • 7. Allons • 8. Continue • 9. Prenons • 10. Soyez");
EX("Bài NP4.3 (Bậc 3) Từ câu kể sang lời chỉ dẫn", "Transformez à l'impératif.", ["Vous prenez la première rue à droite. → ___", "Tu vas tout droit. → ___", "Vous traversez le pont. → ___", "Tu tournes à gauche au feu. → ___", "Nous allons au musée. → ___", "Vous ne prenez pas l'ascenseur. → ___", "Tu viens à 19 h. → ___", "Tu ne traverses pas ici. → ___", "Vous descendez au terminus. → ___", "Vous continuez jusqu'à la gare. → ___"]);
A("NP4.3", "1. Prenez la première rue à droite • 2. Va tout droit • 3. Traversez le pont • 4. Tourne à gauche au feu • 5. Allons au musée • 6. Ne prenez pas l'ascenseur • 7. Viens à 19 h • 8. Ne traverse pas ici • 9. Descendez au terminus • 10. Continuez jusqu'à la gare");
EX("Bài NP4.4 (Bậc 4) Đường đến nhà em", "Écrivez un message (40 mots) à un(e) ami(e) pour expliquer le chemin de l'école (ou de la gare) jusqu'à chez vous. Utilisez 5 verbes à l'impératif.", ["___"]);
A("NP4.4", "Bài mẫu: Salut Nam ! Pour venir chez moi, c'est simple. Sors de l'école et va tout droit jusqu'au feu. Traverse et tourne à droite, rue Hàng Bông. Continue cent mètres : ma maison est à côté de la pharmacie, au numéro 25. Viens à 15 h ! À samedi, Mai.");

// ---- 3.5
H2("3.5 Il y a / il n'y a pas de và số thứ tự");
H3("a) Văn bản dẫn nhập: le plan du centre commercial");
P("_Bienvenue au centre commercial Les Arcades ! Au rez-de-chaussée, il y a un supermarché, une pharmacie et deux cafés. Au premier étage, il y a des magasins de vêtements et une librairie. Au deuxième étage, il y a un cinéma et des restaurants. Au troisième étage, il y a un parking. Attention : il n'y a pas de toilettes au rez-de-chaussée, elles sont au premier étage. Il n'y a pas de banque, mais il y a un distributeur à l'entrée. Est-ce qu'il y a un ascenseur ? Oui, il y a deux ascenseurs, à droite de l'entrée principale._");
H3("b) Quan sát");
EX("", "", ["Tìm các câu có « il y a » và « il n'y a pas ». Sau « il n'y a pas », mạo từ un, une, des thành gì?", "Tìm các từ chỉ thứ tự: premier, deuxième… Chúng được tạo thế nào từ số đếm?", "« Au rez-de-chaussée » là tầng mấy theo cách đếm ở Việt Nam?"]);
H3("c) Quy tắc");
T(["Câu", "Mẫu", "Ví dụ"], [
  ["khẳng định", "il y a + un, une, des", "Il y a un parc. Il y a des magasins."],
  ["phủ định", "il n'y a pas de (d') + danh từ", "Il n'y a pas de piscine. Il n'y a pas d'hôtel."],
  ["câu hỏi", "Est-ce qu'il y a... ? / Il y a... ? / Y a-t-il... ?", "Est-ce qu'il y a une banque près d'ici ?"],
  ["với số lượng", "il y a + số / beaucoup de", "Il y a deux ascenseurs. Il y a beaucoup de monde."],
], W3);
T(["Số đếm", "Số thứ tự", "Viết tắt"], [
  ["un, une", "premier, première", "1er, 1re"], ["deux", "deuxième (second, seconde)", "2e"], ["trois", "troisième", "3e"], ["quatre", "quatrième (bỏ e của quatre)", "4e"],
  ["cinq", "cinquième (thêm u)", "5e"], ["six", "sixième", "6e"], ["neuf", "neuvième (f thành v)", "9e"], ["dix", "dixième", "10e"],
  ["onze", "onzième", "11e"], ["vingt", "vingtième", "20e"], ["vingt et un", "vingt et unième", "21e"],
], W3);
B("Số thứ tự = số đếm + **-ième** (bỏ **e** cuối nếu có: _quatre → quatrième, onze → onzième_). Chỉ **un** có dạng riêng: **premier / première**.");
B("Số thứ tự đứng **trước** danh từ và có mạo từ: _**la** deuxième rue, **le** troisième étage, **au** premier étage_.");
B("Tầng ở Pháp: **le rez-de-chaussée (RDC)** là tầng trệt, **le premier étage** là tầng trên tầng trệt (ở Việt Nam thường gọi là tầng 2).");
B("Ngày đầu tháng: _le **premier** mai_; các ngày khác dùng số đếm: _le deux mai_ (ôn Chủ đề 3).");
H3("d) Ví dụ");
B("_Il y a une pharmacie au coin de la rue._ • _Dans mon quartier, il n'y a pas de cinéma._ • _Est-ce qu'il y a un bus pour l'aéroport ?_ • _Prenez la première rue à gauche._ • _J'habite au cinquième étage._ • _C'est la troisième station._ • _Il n'y a pas d'ascenseur._ • _Mon fils est en sixième (lớp 6)._");
H3("e) Người Việt hay sai");
T(["Câu sai", "Câu đúng", "Giải thích"], [
  ["Il n'y a pas une piscine.", "Il n'y a pas de piscine.", "Sau pas: de (ôn Chủ đề 4)"],
  ["Il a un parc ici.", "Il y a un parc ici.", "Không quên y"],
  ["la deuxième étage", "le deuxième étage", "étage giống đực"],
  ["le unième étage", "le premier étage", "1: premier, première"],
  ["la cinqième rue", "la cinquième rue", "cinq → cinquième (thêm u)"],
], W3);
H3("f) Bài tập");
EX("Bài NP5.1 (Bậc 1) Chọn đáp án", "Choisissez.", ["Dans ma rue, (il y a / il a) ___ une boulangerie.", "Il n'y a pas (de / une) ___ cinéma ici.", "Prenez la (premier / première) ___ rue à droite.", "J'habite au (deuxième / deuxièmes) ___ étage.", "(Est-ce qu'il y a / Est-ce qu'il a) ___ une gare ?", "Il n'y a pas (d' / de l') ___ hôpital dans le village.", "C'est la (troisième / troizième) ___ station.", "Le bureau est au (cinquième / cinqième) ___ étage.", "Il y a (beaucoup de / beaucoup des) ___ touristes.", "C'est le (neuvième / neufième) ___ arrondissement."]);
A("NP5.1", "1. il y a • 2. de • 3. première • 4. deuxième • 5. Est-ce qu'il y a • 6. d' • 7. troisième • 8. cinquième • 9. beaucoup de • 10. neuvième");
EX("Bài NP5.2 (Bậc 2) Viết số thứ tự bằng chữ", "Écrivez en lettres.", ["1re rue = la ___ rue", "2e étage = le ___ étage", "3e station = la ___ station", "4e rue = la ___ rue", "5e étage = le ___ étage", "6e (classe) = en ___", "9e arrondissement = le ___ arrondissement", "10e étage = le ___ étage", "11e rue = la ___ rue", "20e siècle = le ___ siècle"]);
A("NP5.2", "1. première • 2. deuxième • 3. troisième • 4. quatrième • 5. cinquième • 6. sixième • 7. neuvième • 8. dixième • 9. onzième • 10. vingtième");
EX("Bài NP5.3 (Bậc 3) Trả lời phủ định", "Répondez négativement.", ["Il y a une piscine dans ton quartier ? Non, il n'y a pas ___", "Il y a un hôtel près de la gare ? Non, il n'y a pas ___", "Il y a des taxis ? Non, il n'y a pas ___", "Il y a un ascenseur ? Non, il n'y a pas ___", "Il y a une pharmacie ici ? Non, il n'y a pas ___", "Il y a un métro dans ta ville ? Non, il n'y a pas ___", "Il y a des magasins ? Non, il n'y a pas ___", "Il y a un arrêt de bus ? Non, il n'y a pas ___", "Il y a une banque ? Non, il n'y a pas ___", "Il y a un office de tourisme ? Non, il n'y a pas ___"]);
A("NP5.3", "1. de piscine • 2. d'hôtel • 3. de taxis • 4. d'ascenseur • 5. de pharmacie • 6. de métro • 7. de magasins • 8. d'arrêt de bus • 9. de banque • 10. d'office de tourisme");
EX("Bài NP5.4 (Bậc 4) Toà nhà của em", "Écrivez 6 phrases sur votre immeuble, votre école ou un centre commercial : ce qu'il y a à chaque étage et ce qu'il n'y a pas.", ["___"]);
A("NP5.4", "Bài mẫu: Mon école a quatre étages. Au rez-de-chaussée, il y a la cantine et le bureau du directeur. Au premier étage, il y a les classes de sixième. Au deuxième étage, il y a la bibliothèque. Au troisième étage, il y a la salle d'informatique. Il n'y a pas d'ascenseur et il n'y a pas de piscine.");

// ================= 4. GIAO TIẾP =================
BR();
H1("4. Giao tiếp");
dialog("4.1 [TP] Hỏi đường đến bảo tàng", [
  "**Touriste :** Excusez-moi, madame. Je suis perdu. Je cherche le musée des Beaux-Arts.",
  "**Passante :** Le musée des Beaux-Arts ? Ce n'est pas loin. Vous êtes à pied ?",
  "**Touriste :** Oui, je suis à pied.",
  "**Passante :** Alors, allez tout droit jusqu'au feu.",
  "**Touriste :** Jusqu'au feu, d'accord.",
  "**Passante :** Au feu, tournez à gauche, dans la rue de la République.",
  "**Touriste :** À gauche... Et après ?",
  "**Passante :** Continuez jusqu'à la place des Terreaux. Le musée est sur la place, en face de la mairie.",
  "**Touriste :** C'est loin d'ici ?",
  "**Passante :** Non, c'est à dix minutes à pied environ.",
  "**Touriste :** Et il y a une station de métro près du musée ?",
  "**Passante :** Oui, la station Hôtel de Ville, ligne A, juste à côté.",
  "**Touriste :** Merci beaucoup, madame !",
  "**Passante :** Je vous en prie. Bonne visite !",
],
  "Du khách: Xin lỗi chị. Tôi bị lạc. Tôi đang tìm bảo tàng Mỹ thuật. • Người đi đường: Bảo tàng Mỹ thuật à? Không xa đâu. Anh đi bộ à? • Du khách: Vâng, tôi đi bộ. • Người đi đường: Vậy anh đi thẳng đến đèn giao thông. • Du khách: Đến đèn giao thông, vâng. • Người đi đường: Đến đèn thì rẽ trái, vào đường République. • Du khách: Rẽ trái... Rồi sao nữa? • Người đi đường: Đi tiếp đến quảng trường Terreaux. Bảo tàng ở trên quảng trường, đối diện toà thị chính. • Du khách: Có xa đây không? • Người đi đường: Không, đi bộ khoảng mười phút. • Du khách: Gần bảo tàng có ga tàu điện ngầm không? • Người đi đường: Có, ga Hôtel de Ville, tuyến A, ngay bên cạnh. • Du khách: Cảm ơn chị nhiều! • Người đi đường: Không có gì. Chúc anh tham quan vui vẻ!",
  ["Qu'est-ce que le touriste cherche ?", "Au feu, il faut tourner à droite ou à gauche ?", "Le musée est en face de quel bâtiment ?", "Le musée est à combien de minutes à pied ?", "Quelle station de métro est près du musée ?"],
  "HT 4.1", "1. Le musée des Beaux-Arts. • 2. À gauche. • 3. En face de la mairie. • 4. À dix minutes à pied environ. • 5. La station Hôtel de Ville (ligne A).");
dialog("4.2 [TP] Mua vé ở nhà ga", [
  "**Employé :** Bonjour madame, je vous écoute.",
  "**Lan :** Bonjour. Je voudrais un billet pour Marseille, s'il vous plaît.",
  "**Employé :** Un aller simple ou un aller-retour ?",
  "**Lan :** Un aller-retour. Je pars samedi et je reviens lundi.",
  "**Employé :** Samedi, il y a un TGV à 9 h 12 et un autre à 14 h 30.",
  "**Lan :** Le train de 9 h 12, il arrive à quelle heure ?",
  "**Employé :** Il arrive à Marseille à 12 h 40. C'est un train direct.",
  "**Lan :** Parfait. Et pour le retour, lundi, vers 17 h ?",
  "**Employé :** Il y a un TGV à 17 h 05. Il arrive ici à 20 h 30.",
  "**Lan :** Très bien. Ça fait combien ?",
  "**Employé :** Alors, l'aller-retour, ça fait quatre-vingt-dix-huit euros.",
  "**Lan :** Je peux payer par carte ?",
  "**Employé :** Bien sûr. Voici votre billet. Le train part du quai 7, voie B.",
  "**Lan :** Merci, bonne journée !",
],
  "Nhân viên: Chào chị, tôi nghe đây ạ. • Lan: Chào anh. Tôi muốn mua một vé đi Marseille. • Nhân viên: Vé một chiều hay khứ hồi ạ? • Lan: Khứ hồi. Tôi đi thứ Bảy và về thứ Hai. • Nhân viên: Thứ Bảy có một chuyến TGV lúc 9 giờ 12 và một chuyến khác lúc 14 giờ 30. • Lan: Chuyến 9 giờ 12 đến lúc mấy giờ? • Nhân viên: Đến Marseille lúc 12 giờ 40. Đó là tàu chạy thẳng. • Lan: Tuyệt. Còn chiều về, thứ Hai, khoảng 17 giờ? • Nhân viên: Có một chuyến TGV lúc 17 giờ 05. Về đến đây lúc 20 giờ 30. • Lan: Được. Hết bao nhiêu tiền? • Nhân viên: Vé khứ hồi là chín mươi tám euro. • Lan: Tôi trả bằng thẻ được không? • Nhân viên: Tất nhiên. Vé của chị đây. Tàu chạy từ sân ga 7, đường ray B. • Lan: Cảm ơn anh, chúc một ngày tốt lành!",
  ["Lan va dans quelle ville ?", "Elle achète un aller simple ou un aller-retour ?", "Le train de 9 h 12 arrive à quelle heure ?", "Combien coûte le billet ?", "Le train part de quel quai ?"],
  "HT 4.2", "1. À Marseille. • 2. Un aller-retour. • 3. À 12 h 40. • 4. Quatre-vingt-dix-huit euros (98 €). • 5. Du quai 7 (voie B).");
dialog("4.3 [JR] Đường đến sân vận động", [
  "**Hugo :** Salut ! Tu es nouveau au collège ?",
  "**Minh :** Oui, je suis arrivé lundi. Dis, le stade, c'est où ? J'ai entraînement de foot à 17 h.",
  "**Hugo :** Le stade ? C'est près d'ici. Tu sors du collège et tu tournes à droite.",
  "**Minh :** À droite, d'accord.",
  "**Hugo :** Tu vas tout droit et tu passes devant la boulangerie.",
  "**Minh :** Il y a une boulangerie ? Super, j'ai faim !",
  "**Hugo :** Ensuite, tu traverses au feu, et tu prends la deuxième rue à gauche.",
  "**Minh :** La deuxième rue à gauche... C'est loin ?",
  "**Hugo :** Non, cinq minutes à pied. Le stade est au bout de la rue, derrière la piscine.",
  "**Minh :** Derrière la piscine. Merci !",
  "**Hugo :** De rien. Attends, moi aussi je joue au foot ! Viens, on y va ensemble.",
  "**Minh :** Génial ! Allons-y !",
],
  "Hugo: Chào! Bạn mới đến trường à? • Minh: Ừ, mình đến hôm thứ Hai. Này, sân vận động ở đâu vậy? Mình có buổi tập bóng đá lúc 17 giờ. • Hugo: Sân vận động à? Gần đây thôi. Bạn ra khỏi trường rồi rẽ phải. • Minh: Rẽ phải, được. • Hugo: Bạn đi thẳng và đi qua trước tiệm bánh mì. • Minh: Có tiệm bánh à? Tuyệt, mình đói rồi! • Hugo: Sau đó bạn băng qua đường ở đèn giao thông, rồi rẽ vào đường thứ hai bên trái. • Minh: Đường thứ hai bên trái... Có xa không? • Hugo: Không, đi bộ năm phút. Sân vận động ở cuối đường, phía sau bể bơi. • Minh: Phía sau bể bơi. Cảm ơn nhé! • Hugo: Không có gì. Khoan, mình cũng chơi bóng đá! Đi nào, mình đi cùng nhau. • Minh: Tuyệt! Đi thôi!",
  ["Pourquoi Minh va au stade ?", "En sortant du collège, il tourne à droite ou à gauche ?", "Il passe devant quel magasin ?", "Il prend quelle rue après le feu ?", "Où est le stade ?"],
  "HT 4.3", "1. Il a entraînement de foot à 17 h. • 2. À droite. • 3. Devant la boulangerie. • 4. La deuxième rue à gauche. • 5. Au bout de la rue, derrière la piscine.");
dialog("4.4 [JR] Hẹn nhau ở trung tâm thành phố", [
  "**Chloé :** Allô, Nam ? C'est Chloé. On va au centre commercial samedi ?",
  "**Nam :** Oui, bonne idée ! Je viens comment ? Je ne connais pas bien la ville.",
  "**Chloé :** C'est facile. Prends le métro, ligne 1, direction La Défense.",
  "**Nam :** Ligne 1, direction La Défense. Je descends où ?",
  "**Chloé :** Descends à la station Châtelet. C'est la quatrième station.",
  "**Nam :** La quatrième station, d'accord. Et après ?",
  "**Chloé :** Prends la sortie 3, « Forum des Halles ». Je t'attends devant la fontaine.",
  "**Nam :** À quelle heure ?",
  "**Chloé :** À 14 h. Ne sois pas en retard, le film au cinéma commence à 14 h 30 !",
  "**Nam :** Il y a un cinéma dans le centre commercial ?",
  "**Chloé :** Oui, au deuxième étage. Et il y a aussi un magasin de sport.",
  "**Nam :** Super ! À samedi !",
  "**Chloé :** À samedi, et prends ton ticket de métro !",
],
  "Chloé: A lô, Nam à? Chloé đây. Thứ Bảy mình đi trung tâm thương mại nhé? • Nam: Ừ, ý hay đó! Mình đến bằng cách nào? Mình không rành thành phố lắm. • Chloé: Dễ thôi. Bạn đi tàu điện ngầm tuyến 1, hướng La Défense. • Nam: Tuyến 1, hướng La Défense. Mình xuống ở đâu? • Chloé: Xuống ở ga Châtelet. Đó là ga thứ tư. • Nam: Ga thứ tư, được rồi. Rồi sao nữa? • Chloé: Đi lối ra số 3, « Forum des Halles ». Mình đợi bạn trước đài phun nước. • Nam: Lúc mấy giờ? • Chloé: Lúc 14 giờ. Đừng đến muộn nhé, phim ở rạp bắt đầu lúc 14 giờ 30! • Nam: Trong trung tâm thương mại có rạp phim à? • Chloé: Có, ở tầng hai. Và còn có một cửa hàng đồ thể thao nữa. • Nam: Tuyệt! Hẹn thứ Bảy nhé! • Chloé: Hẹn thứ Bảy, và nhớ mang vé tàu điện ngầm nhé!",
  ["Nam prend quelle ligne de métro ?", "Il descend à quelle station ?", "Où est le rendez-vous ?", "Le film commence à quelle heure ?", "Le cinéma est à quel étage ?"],
  "HT 4.4", "1. La ligne 1 (direction La Défense). • 2. À la station Châtelet (la quatrième station). • 3. Devant la fontaine (sortie 3, Forum des Halles). • 4. À 14 h 30. • 5. Au deuxième étage.");

H2("4.5 Mẫu câu chức năng");
T(["Chức năng", "Mẫu câu", "Ghi chú"], [
  ["Bắt chuyện với người lạ", "Excusez-moi, madame / monsieur.", "Luôn mở đầu bằng câu này"],
  ["Hỏi đường", "Pour aller à la gare, s'il vous plaît ? / Où est la poste, s'il vous plaît ?", ""],
  ["Hỏi có ở gần không", "Est-ce qu'il y a une pharmacie près d'ici ?", ""],
  ["Nói mình bị lạc", "Je suis perdu(e). / Je cherche le musée.", ""],
  ["Hỏi khoảng cách", "C'est loin ? / C'est près d'ici ? / C'est à combien de minutes ?", ""],
  ["Chỉ đường", "Allez tout droit. / Tournez à droite. / Prenez la deuxième rue à gauche.", "Mệnh lệnh với vous"],
  ["Chỉ vị trí", "C'est à côté de la banque. / C'est en face du parc. / C'est au bout de la rue.", ""],
  ["Nói khoảng cách", "C'est à cinq minutes à pied. / C'est tout près. / C'est assez loin, prenez le bus.", ""],
  ["Hỏi phương tiện", "Quel bus va à l'aéroport ? / C'est quelle ligne ?", ""],
  ["Hỏi chỗ xuống", "Je descends où ? / C'est quelle station ?", ""],
  ["Mua vé", "Un aller-retour pour Lyon, s'il vous plaît. / Un ticket de métro, s'il vous plaît.", ""],
  ["Hỏi giờ tàu", "Le prochain train pour Nice part à quelle heure ? / Il arrive à quelle heure ?", ""],
  ["Hỏi sân ga", "Le train part de quel quai ?", ""],
  ["Kiểm tra lại", "Donc, je vais tout droit et je tourne à gauche, c'est ça ?", "Nhắc lại để chắc chắn"],
  ["Không hiểu", "Pardon, vous pouvez répéter plus lentement, s'il vous plaît ?", "Câu cứu nguy"],
  ["Cảm ơn", "Merci beaucoup ! / Merci, c'est très gentil.", ""],
  ["Đáp lời cảm ơn", "Je vous en prie. / De rien. / Bonne journée !", ""],
  ["Không biết đường", "Désolé(e), je ne suis pas d'ici.", "Khi người khác hỏi mình"],
], W3);
H2("4.6 Đóng vai");
EX("", null, [
  "**Tình huống 1 (dùng chung). Hỏi đường.** Thẻ vai A (người hỏi): bạn ở trước nhà ga, bạn muốn đến bưu điện, hỏi đường, hỏi có xa không, cảm ơn. Thẻ vai B (người đi đường) (bản đồ: nhà ga ở cuối avenue Foch; đi thẳng 200 m tới ngã tư có đèn; rẽ phải vào rue Pasteur; bưu điện ở bên trái, cạnh ngân hàng, đối diện công viên): chỉ đường bằng mệnh lệnh thức, nói vị trí và thời gian đi bộ.",
  "**Tình huống 2 [TP]. Ở quầy bán vé.** Thẻ vai A (khách): mua vé khứ hồi đi Lyon, đi thứ Sáu buổi sáng, về Chủ nhật buổi tối, hỏi giá, hỏi sân ga. Thẻ vai B (nhân viên) (bảng giờ tàu: vendredi 7 h 45 → 9 h 50, 10 h 15 → 12 h 20 ; dimanche 18 h 30 → 20 h 35, 20 h 10 → 22 h 15 ; aller-retour 76 € ; quai 5): đưa giờ tàu, giá, sân ga.",
  "**Tình huống 2 [JR]. Bạn mới ở trường.** Thẻ vai A (học sinh mới): hỏi đường đến căng tin, nhà thi đấu và thư viện trường. Thẻ vai B (học sinh cũ) (sơ đồ trường: tầng trệt có căng tin bên phải cửa vào và sân trường phía sau; tầng một có thư viện CDI ở cuối hành lang; nhà thi đấu ở sau sân trường): chỉ đường, rủ đi cùng.",
  "**Tình huống 3. Lên kế hoạch một ngày ở thành phố.** A và B có một ngày ở thành phố. Mỗi người đề nghị 3 nơi muốn đến, cùng chọn thứ tự, phương tiện đi lại và chỗ hẹn gặp (bản đồ thành phố có musée, parc, centre commercial, cinéma, tour panoramique, các tuyến métro 1 và 2).",
]);

// ================= 5. NGỮ ÂM =================
H1("5. Ngữ âm và chính tả");
H2("5.1 Âm [ʁ] tiếng Pháp");
P("Âm **r** tiếng Pháp [ʁ] phát ra ở **cuống lưỡi, gần cổ họng**: cuống lưỡi nâng lên gần lưỡi gà, hơi đi qua khe hẹp tạo tiếng hơi rung nhẹ, gần giống âm « g » tiếng Việt nói nhẹ và kéo dài (như khi súc miệng rất khẽ). **Đầu lưỡi nằm yên ở răng dưới.** Người Việt hay đọc thành « r » rung đầu lưỡi kiểu miền Nam, thành « z » (_rue_ thành « duy »), hoặc **bỏ hẳn** r ở cuối từ (_bonjour_ thành « bông-giu »).");
T(["Vị trí", "Cách đọc", "Ví dụ"], [
  ["đầu từ", "đọc rõ, không thành « z » hay « d »", "rue, rouge, rond-point, restaurant, retard"],
  ["giữa từ", "đọc nhẹ, nối với nguyên âm sau", "carrefour, Paris, arrêt, direction, tourner"],
  ["cuối từ", "phải đọc, kéo nhẹ ra (không bỏ)", "bonjour, car, tour, quatre, mer, jour"],
  ["sau phụ âm", "đọc liền với phụ âm trước", "train, prendre, droite, traverser, trois"],
], W3);
P("20 từ luyện: _rue, route, rouge, gare, car, tour, droite, traverser, carrefour, tramway, train, prendre, arrêt, retard, quartier, bureau, centre, théâtre, aéroport, rond-point_.");
NOTE("Chú ý:", "Chữ **r** cuối các động từ **-er** KHÔNG đọc: _tourner_ [tuʁne], _traverser_ [tʁavɛʁse] (chỉ đọc r giữa từ). Nhưng **r** cuối _car, tour, mer, jour, sur_ PHẢI đọc.");
T(["[ʁ]", "[l]"], [
  ["rue (đường)", "lu (đã đọc)"], ["roue (bánh xe)", "loue (thuê)"], ["rit (cười)", "lit (giường)"], ["rampe (tay vịn)", "lampe (đèn)"],
  ["rond (tròn)", "long (dài)"], ["prix (giá)", "pli (nếp gấp)"], ["grand (lớn)", "gland (quả sồi)"], ["rang (hàng)", "lent (chậm)"],
  ["rire (cười)", "lire (đọc)"], ["rame (mái chèo)", "lame (lưỡi dao)"],
], W2);
EX("Bài NA1. Nghe và chọn (Bậc 1)", "[AUDIO: CD5-PHON-01] Écoutez et cochez le mot entendu.", ["rue / lu", "roue / loue", "rit / lit", "rampe / lampe", "rond / long", "prix / pli", "grand / gland", "rire / lire", "rame / lame", "rang / lent"]);
NOTE("Bản chép lời:", "1. rue • 2. loue • 3. rit • 4. lampe • 5. rond • 6. prix • 7. grand • 8. rire • 9. lame • 10. rang");
A("NA1", "1. rue • 2. loue • 3. rit • 4. lampe • 5. rond • 6. prix • 7. grand • 8. rire • 9. lame • 10. rang");
P("5 câu luyện (r ở mọi vị trí): _Traversez la rue au carrefour._ • _Prenez le train pour Rouen._ • _Le tram arrive en retard._ • _Bonjour, je cherche la gare._ • _Le restaurant est à droite, rue de Rivoli._");
H2("5.2 Nhịp câu và trọng âm cuối nhóm");
P("Tiếng Pháp không nhấn trọng âm từng từ như tiếng Anh. Câu được chia thành **nhóm nhịp** (nhóm từ có nghĩa), và **âm tiết cuối mỗi nhóm** được kéo dài hơn một chút. Các âm tiết khác đọc **đều nhau**. Người Việt hay đọc từng từ rời rạc như tiếng Việt (mỗi tiếng một nhịp), hoặc nhấn ngẫu nhiên. Hãy đọc liền cả nhóm như một từ dài.");
T(["Câu", "Chia nhóm nhịp (âm tiết kéo dài in đậm)"], [
  ["Allez tout droit.", "Allez tout **droit**."],
  ["Tournez à gauche au feu.", "Tournez à **gauche** / au **feu**."],
  ["La poste est à côté de la banque.", "La **poste** / est à côté de la **banque**."],
  ["Prenez la deuxième rue à droite.", "Prenez la deuxième **rue** / à **droite**."],
  ["Le train pour Lyon part du quai trois.", "Le train pour Ly**on** / part du quai **trois**."],
  ["Excusez-moi, où est la gare, s'il vous plaît ?", "Excusez-**moi** / où est la **gare** / s'il vous **plaît** ?"],
], W2);
EX("Bài NA2. Nhóm nhịp (Bậc 2)", "[AUDIO: CD5-PHON-02] Écoutez et marquez les groupes avec une barre (/).", ["Le musée est en face de la mairie.", "Continuez jusqu'au pont.", "Le bus numéro douze va à l'aéroport.", "Il y a une pharmacie au coin de la rue.", "Descendez à la troisième station.", "Le train de neuf heures a dix minutes de retard.", "Mon collège est près de la gare.", "Traversez la place et tournez à droite.", "On se retrouve devant le cinéma à huit heures.", "La bibliothèque est fermée le lundi."]);
A("NA2", "1. Le musée / est en face de la mairie. • 2. Continuez / jusqu'au pont. • 3. Le bus numéro douze / va à l'aéroport. • 4. Il y a une pharmacie / au coin de la rue. • 5. Descendez / à la troisième station. • 6. Le train de neuf heures / a dix minutes de retard. • 7. Mon collège / est près de la gare. • 8. Traversez la place / et tournez à droite. • 9. On se retrouve / devant le cinéma / à huit heures. • 10. La bibliothèque / est fermée le lundi.");
H2("5.3 Chính tả: dictée");
P("[AUDIO: CD5-PHON-03] Nghe và viết (đọc 3 lần).");
NOTE("Bản chép lời dictée (55 từ):", "J'habite dans un quartier agréable, près du centre-ville. Il y a une boulangerie, une pharmacie et un grand parc. Pour aller au travail, je prends le métro. La station est à côté de la poste. Le soir, je rentre à pied. Je traverse le pont et je tourne à droite. Ma maison est au bout de la rue.");
P("Điểm cần chú ý khi chữa: _près du centre-ville_ (du, gạch nối) • _au travail_ • _je prends_ (s) • _à côté de la poste_ • _à pied_ • _je traverse, je tourne_ (e, không có s) • _au bout de la rue_.");
H2("5.4 Câu đọc nhanh");
B("_Trois trains très rapides roulent sur trois rails ronds._ (luyện [ʁ])");
B("_Rue de Rivoli, Robert roule à vélo rouge._ (luyện [ʁ] đầu từ)");
B("_Le rat de la gare court tard dans le car._ (luyện [ʁ] cuối từ)");

// ================= 6. ĐỌC HIỂU =================
BR();
H1("6. Đọc hiểu theo chủ đề");
H2("6.1 [TP] Trang web văn phòng du lịch");
P("_Office de tourisme d'Annecy. Où sommes-nous ? Au 1, rue Jean-Jaurès, au centre-ville, en face de l'hôtel de ville et à côté du lac. Venir à pied : depuis la gare, sortez à droite, prenez l'avenue de Chevênes jusqu'au rond-point, puis continuez tout droit (environ 10 minutes). Venir en bus : lignes 1 et 3, arrêt « Hôtel de Ville ». Horaires : du lundi au samedi, de 9 h à 18 h ; le dimanche, de 10 h à 13 h. Fermé le 1er janvier et le 25 décembre. Services : plans de la ville gratuits, réservation de visites guidées (8 €, gratuit pour les enfants de moins de 12 ans), location de vélos électriques (15 € la journée). Toilettes et wifi gratuits._");
EX("Câu hỏi", "Répondez.", ["L'office de tourisme est en face de quel bâtiment ?", "Depuis la gare, on va à droite ou à gauche ?", "Combien de temps faut-il à pied depuis la gare ?", "Quel arrêt de bus faut-il prendre ?", "Le dimanche, l'office ferme à quelle heure ?", "Combien coûte une visite guidée pour un enfant de 8 ans ?", "Vrai ou faux : le plan de la ville est payant. Justifiez.", "Qu'est-ce qu'on peut louer ?"]);
A("6.1 [TP]", "1. En face de l'hôtel de ville. • 2. À droite (« sortez à droite »). • 3. Environ 10 minutes. • 4. L'arrêt « Hôtel de Ville » (lignes 1 et 3). • 5. À 13 h. • 6. C'est gratuit (moins de 12 ans). • 7. Faux : « plans de la ville gratuits ». • 8. Des vélos électriques.");
H2("6.1 [JR] Thông báo chuyến tham quan của lớp");
P("_Collège Jules-Verne. Sortie scolaire des classes de 5e au musée des Sciences, le jeudi 14 mars. Rendez-vous à 8 h 15 dans la cour du collège. Nous allons à la gare à pied, puis nous prenons le train de 8 h 52 pour Lyon. À Lyon, nous prenons le tramway T1, direction Debourg, et nous descendons à l'arrêt « Musée des Confluences ». Visite du musée de 10 h à 12 h. Pique-nique dans le parc, à côté du musée (apportez votre repas et une bouteille d'eau). Atelier « Les planètes » de 13 h 30 à 15 h. Retour au collège à 17 h 30. Prix : 12 euros. Rendez l'autorisation signée par vos parents avant le lundi 11 mars._");
EX("Câu hỏi", "Répondez.", ["Quelles classes vont au musée ?", "Le rendez-vous est où et à quelle heure ?", "Comment les élèves vont à la gare ?", "Quel tramway prennent-ils à Lyon ?", "Où mangent-ils à midi ?", "Qu'est-ce qu'il faut apporter ?", "À quelle heure les élèves rentrent au collège ?", "Il faut rendre l'autorisation avant quel jour ?"]);
A("6.1 [JR]", "1. Les classes de 5e (cinquième). • 2. Dans la cour du collège, à 8 h 15. • 3. À pied. • 4. Le tramway T1 (direction Debourg). • 5. Dans le parc, à côté du musée (pique-nique). • 6. Son repas et une bouteille d'eau. • 7. À 17 h 30. • 8. Avant le lundi 11 mars.");
H2("6.2 [TP] Email chỉ đường đến bữa tiệc");
P("_De : Karim. À : Hoa. Objet : Ma fête samedi ! Salut Hoa ! Je suis content : tu viens à ma fête samedi soir ! Voici le chemin. Prends le tram A à la gare et descends à l'arrêt « Victor-Hugo », c'est le troisième arrêt. Traverse la place Victor-Hugo, passe devant la fontaine et prends la rue Sala, à gauche de la pharmacie. J'habite au numéro 18, un immeuble bleu, entre une boulangerie et un petit restaurant italien. Mon appartement est au quatrième étage, porte de droite. Il n'y a pas d'ascenseur, désolé ! La fête commence à 20 h. Apporte une boisson si tu veux. Mon numéro : 06 45 21 87 30. À samedi ! Karim_");
EX("Câu hỏi", "Répondez.", ["La fête est quel jour ?", "Quel tram faut-il prendre ?", "À quel arrêt faut-il descendre ?", "La rue Sala est à gauche de quel magasin ?", "L'immeuble de Karim est entre quels lieux ?", "Karim habite à quel étage ?", "Vrai ou faux : on peut prendre l'ascenseur. Justifiez.", "La fête commence à quelle heure ?"]);
A("6.2 [TP]", "1. Samedi (soir). • 2. Le tram A. • 3. À l'arrêt « Victor-Hugo » (le troisième arrêt). • 4. De la pharmacie. • 5. Entre une boulangerie et un restaurant italien. • 6. Au quatrième étage. • 7. Faux : « Il n'y a pas d'ascenseur ». • 8. À 20 h.");
H2("6.2 [JR] Tin nhắn hẹn ở sân trượt ván");
P("_Salut Léa ! Rendez-vous au skatepark mercredi à 14 h ? Tu ne connais pas ? C'est facile. Du collège, va jusqu'à l'arrêt de bus devant la mairie et prends le bus 7, direction Stade. Descends à l'arrêt « Piscine », c'est le cinquième arrêt. Le skatepark est en face de la piscine, derrière le terrain de foot. Je t'attends à l'entrée, à côté du petit café. Prends ton casque, c'est obligatoire ! Et n'oublie pas ta carte de bus. S'il pleut, on va à la maison des jeunes, à côté de la bibliothèque. Bisous, Inès_");
EX("Câu hỏi", "Répondez.", ["Le rendez-vous est quel jour et à quelle heure ?", "Léa prend quel bus ?", "À quel arrêt elle descend ?", "Le skatepark est en face de quel lieu ?", "Inès attend Léa où ?", "Qu'est-ce qui est obligatoire ?", "S'il pleut, elles vont où ?"]);
A("6.2 [JR]", "1. Mercredi à 14 h. • 2. Le bus 7 (direction Stade). • 3. À l'arrêt « Piscine » (le cinquième arrêt). • 4. En face de la piscine. • 5. À l'entrée, à côté du petit café. • 6. Le casque. • 7. À la maison des jeunes (à côté de la bibliothèque).");

// ================= 7. LUYỆN ĐỀ =================
BR();
H1("7. Luyện dạng đề DELF A1");
H2("7.1 Trọng tâm 1: Compréhension de l'oral (thông báo công cộng)");
NOTE("Format:", "Trong đề DELF A1, các bài nghe đầu là tài liệu ngắn đời thường: thông báo ở nhà ga, sân bay, tàu điện ngầm, cửa hàng, trường học, hoặc tin nhắn thoại. Mỗi bài có khoảng 4 câu hỏi: trắc nghiệm ba phương án (có thể là hình) và câu trả lời ngắn (một con số, một giờ, một nơi). Mỗi bài nghe **2 lần**: 30 giây đọc câu hỏi, nghe lần 1, 30 giây nghỉ, nghe lần 2, 30 giây hoàn thành.");
H3("Phân tích một bài mẫu từng bước");
EX("", null, [
  "**Đọc lời dẫn:** _Vous êtes à la gare. Vous entendez cette annonce._ Biết trước nơi chốn (nhà ga) là đoán được từ sẽ nghe: train, quai, voie, retard, départ.",
  "**Đọc câu hỏi, gạch từ hỏi:** _à quelle heure_ → nghe một giờ • _quel quai_ → nghe một số • _où_ → nghe một nơi.",
  "**Dự đoán:** với câu trắc nghiệm có hình, nói thầm tên từng hình bằng tiếng Pháp trước khi nghe (_le bus, le train, l'avion_).",
  "**Lần nghe 1:** chỉ ghi nhanh con số và từ khoá bằng chữ số (9 h 15, quai 4), chưa cần viết đẹp.",
  "**Lần nghe 2:** kiểm tra lại, chú ý chỗ có « mais », « attention », « au lieu de », « exceptionnellement »: thông tin hay bị đổi ngay sau đó.",
  "**Hoàn thành:** câu trả lời ngắn chỉ cần thông tin, không cần câu đầy đủ (_quai 4_ là đủ).",
]);
H3("Bẫy thường gặp");
T(["Bẫy", "Ví dụ", "Cách xử lý"], [
  ["Hai giờ trong cùng thông báo", "« Le train de 10 h 20 partira à 10 h 45 »", "Câu hỏi « part à quelle heure ? » → giờ MỚI: 10 h 45"],
  ["Thông tin bị đổi", "« Le train part voie B, et non voie A »", "Nghe tiếp sau « et non », « au lieu de », « exceptionnellement »"],
  ["Số gần giống nhau", "« seize » / « six », « treize » / « trois »", "Lần nghe 2 tập trung riêng vào con số"],
  ["Giờ 24 h", "« dix-neuf heures » = 19 h = 7 h tối", "Ghi bằng chữ số theo đúng giờ nghe được"],
  ["Lời dặn ở cuối", "« N'oubliez pas votre billet »", "Câu hỏi « Qu'est-ce qu'il ne faut pas oublier ? » thường ở cuối"],
], W3);
H3("Bài nghe 1. Ở nhà ga (4 điểm)");
P("[AUDIO: CD5-CO-01 TP / CD5-CO-01 JR]");
P("_Vous êtes à la gare. Vous entendez cette annonce._");
EX("", "Lisez les questions. Écoutez le document et répondez.", [
  "[TP] Le train va à quelle ville ? A. Lyon  B. Nice  C. Nantes / [JR] Le train va à quelle ville ? A. Bordeaux  B. Bayonne  C. Bourges  (1 point)",
  "Le train part à quelle heure ? (1 point)",
  "Le train part de quelle voie ? (1 point)",
  "[TP] Qu'est-ce qu'il ne faut pas oublier ? A. Son billet  B. Ses bagages  C. Sa carte d'identité / [JR] Où est le point de rendez-vous du groupe ? A. Devant les guichets  B. À l'entrée de la gare  C. Au café de la gare  (1 point)",
]);
NOTE("Bản chép lời [TP]:", "Mesdames et messieurs, votre attention, s'il vous plaît. Le TGV numéro 6123 à destination de Nice, prévu à 10 h 20, partira avec un retard de vingt-cinq minutes, à 10 h 45. Il partira voie B, et non voie A. Nous vous rappelons de ne pas oublier vos bagages. Merci de votre compréhension.");
NOTE("Bản chép lời [JR]:", "Attention, s'il vous plaît. Le train numéro 8534 à destination de Bordeaux partira à 9 h 15, voie 3. Les élèves du collège Victor-Hugo sont attendus devant les guichets, à 8 h 50. Attention : la voie 3 est au fond du hall, à droite. Bon voyage !");
A("Bài nghe 1", "[TP] 1 B (Nice) • 2 10 h 45. Bẫy: 10 h 20 là giờ dự kiến cũ, tàu trễ 25 phút • 3 voie B. Bẫy: « et non voie A » • 4 B (« ne pas oublier vos bagages »; billet và carte d'identité không được nhắc). [JR] 1 A (Bordeaux) • 2 9 h 15. Bẫy: 8 h 50 là giờ hẹn nhóm • 3 voie 3 • 4 A (« devant les guichets »).");
H3("Bài nghe 2. [TP] Ở sân bay / [JR] Trong ga tàu điện ngầm (4 điểm)");
P("[AUDIO: CD5-CO-02 TP / CD5-CO-02 JR]");
P("_[TP] Vous êtes à l'aéroport. Vous entendez cette annonce. / [JR] Vous êtes dans le métro. Vous entendez cette annonce._");
EX("", "Lisez les questions. Écoutez le document et répondez.", [
  "[TP] Le vol va à quelle destination ? / [JR] Quelle ligne de métro ne fonctionne pas ? (1 point)",
  "[TP] Les passagers doivent aller à quelle porte ? / [JR] Jusqu'à quel jour ? (1 point)",
  "[TP] L'embarquement commence à quelle heure ? / [JR] Quel transport prendre à la place ? A. Le tramway  B. Le bus  C. Le taxi (1 point)",
  "[TP] Qu'est-ce qu'il faut préparer ? A. Le passeport et la carte d'embarquement  B. Le billet de train  C. Les bagages / [JR] Où trouver plus d'informations ? A. Sur le site internet  B. À la mairie  C. À l'office de tourisme  (1 point)",
]);
NOTE("Bản chép lời [TP]:", "Mesdames et messieurs, les passagers du vol AF 254 à destination de Hanoï sont priés de se présenter porte 32. Attention, changement de porte : porte 32, et non porte 23. L'embarquement commence à 22 h 10. Merci de préparer votre passeport et votre carte d'embarquement.");
NOTE("Bản chép lời [JR]:", "Information voyageurs : à cause de travaux, la ligne 4 du métro est fermée jusqu'au dimanche 12 mai. Prenez le bus 38 entre les stations Gare du Nord et Châtelet. Pour plus d'informations, consultez notre site internet ou l'application. Merci de votre compréhension.");
A("Bài nghe 2", "[TP] 1 Hanoï • 2 porte 32. Bẫy: « et non porte 23 » (hai số đảo chữ số) • 3 22 h 10 • 4 A. [JR] 1 la ligne 4 • 2 jusqu'au dimanche (12 mai) • 3 B (le bus 38) • 4 A (« notre site internet »; mairie và office de tourisme không được nhắc).");
H3("Bài nghe 3. [TP] Trong tàu điện ngầm / [JR] Thông báo ở trường (4 điểm)");
P("[AUDIO: CD5-CO-03 TP / CD5-CO-03 JR]");
P("_[TP] Vous êtes dans le tramway. Vous entendez cette annonce. / [JR] Vous êtes au collège. Vous entendez cette annonce._");
EX("", "Lisez les questions. Écoutez le document et répondez.", [
  "[TP] Quel est le prochain arrêt ? / [JR] L'annonce est pour quelle classe ? (1 point)",
  "[TP] À cet arrêt, il y a une correspondance avec quoi ? A. Le métro  B. Le train  C. Le bus / [JR] Les élèves vont où ? A. Au gymnase  B. À la cantine  C. Au CDI  (1 point)",
  "[TP] Pour aller au musée, il faut descendre à quel arrêt ? / [JR] À quelle heure ? (1 point)",
  "[TP] Qu'est-ce qui est interdit dans le tramway ? A. Manger  B. Fumer  C. Téléphoner / [JR] Qu'est-ce qu'il faut apporter ? (1 point)",
]);
NOTE("Bản chép lời [TP]:", "Prochain arrêt : Hôtel de Ville. Correspondance avec le métro, ligne B. Pour le musée des Beaux-Arts, descendez à l'arrêt suivant, Bellecour. Nous vous rappelons qu'il est interdit de fumer dans le tramway. Bonne journée sur notre réseau.");
NOTE("Bản chép lời [JR]:", "Bonjour à tous. Information pour les élèves de 4e B : aujourd'hui, le cours de sport n'est pas au gymnase, il est au stade, derrière la piscine. Ah, pardon, petite erreur : les élèves vont d'abord au CDI, à 10 h, pour un film sur les Jeux olympiques. Apportez votre cahier et un stylo. Merci !");
A("Bài nghe 3", "[TP] 1 Hôtel de Ville • 2 A (le métro, ligne B) • 3 Bellecour (l'arrêt suivant). Bẫy: Hôtel de Ville là trạm sắp tới, không phải trạm của bảo tàng • 4 B (fumer). [JR] 1 la 4e B • 2 C (au CDI). Bẫy: gymnase và stade bị sửa lại sau « petite erreur » • 3 à 10 h • 4 un cahier et un stylo.");
NOTE("Chiến lược rút ra:", "1. Thông báo công cộng luôn theo một khuôn: **ai / chuyến nào → đi đâu → mấy giờ → ở đâu (quai, voie, porte) → lời dặn**. Đọc câu hỏi theo khuôn này. 2. Ghi số bằng chữ số khi nghe. 3. Nghe kỹ sau **et non, au lieu de, attention, pardon, petite erreur**: đáp án thường là thông tin MỚI. 4. « Prochain arrêt » là trạm sắp tới, « l'arrêt suivant » là trạm sau trạm đang nói.");

H2("7.2 Trọng tâm 2: Compréhension des écrits (chỉ đường, bản đồ)");
NOTE("Format:", "Đề Đọc DELF A1 có 4 tài liệu ngắn đời thường (tin nhắn, email, thông báo, quảng cáo, sơ đồ, lời chỉ đường), mỗi tài liệu khoảng 5 câu hỏi: trắc nghiệm ba phương án (chữ hoặc hình) và câu trả lời ngắn. Thời gian: 30 phút cho cả phần Đọc. Câu trả lời lấy nguyên thông tin trong văn bản (giờ, nơi, số), không cần viết câu dài.");
H3("Cách đọc một lời chỉ đường");
EX("", null, [
  "**Đọc câu hỏi trước:** biết mình cần tìm gì (một trạm, một đường, một tầng, một giờ).",
  "**Gạch các động từ mệnh lệnh** theo thứ tự: _prenez, descendez, traversez, tournez, continuez_. Mỗi động từ là một bước.",
  "**Khoanh các giới từ nơi chốn:** _en face de, à côté de, derrière, au bout de, entre_. Câu hỏi « Où est… ? » thường lấy đúng cụm này.",
  "**Vẽ nhanh** lộ trình bằng mũi tên bên lề nếu tài liệu dài: dễ trả lời câu « Quel chemin ? ».",
  "**Câu đúng / sai có trích dẫn:** chép đúng câu trong văn bản để chứng minh.",
]);
H3("Bài 1 [TP] Email của đồng nghiệp");
P("_Vous avez reçu ce message d'une collègue. Lisez le document et répondez aux questions._");
P("_Bonjour, Pour la réunion de jeudi, voici le chemin pour venir à notre nouveau bureau. À la gare, prenez le métro, ligne 2, direction Nation, et descendez à la station Belleville (c'est la troisième station). Prenez la sortie 1, « Rue de Belleville ». Montez la rue sur 100 mètres et tournez à droite, rue des Pyrénées. Notre bureau est au numéro 25, en face de la poste, au deuxième étage. La réunion commence à 9 h 30. Il y a un café à côté du bureau : on prend un café ensemble à 9 h ? Bonne journée, Sophie_");
EX("", "Lisez le document et répondez aux questions.", [
  "La réunion est quel jour ? (1 point)",
  "Quelle ligne de métro faut-il prendre ? A. La ligne 1  B. La ligne 2  C. La ligne 3  (1 point)",
  "À quelle station faut-il descendre ? (1 point)",
  "Le bureau est en face de quel lieu ? A. La gare  B. La poste  C. Le café  (1 point)",
  "Sophie propose de faire quoi à 9 h ? (1 point)",
]);
A("Đọc 1 [TP]", "1. Jeudi. • 2 B (ligne 2). • 3. Belleville (la troisième station). • 4 B (« en face de la poste »; le café est à côté du bureau, pas en face). • 5. Prendre un café ensemble.");
H3("Bài 1 [JR] Tin nhắn của bạn thư");
P("_Vous avez reçu ce message de votre correspondant français. Lisez le document et répondez aux questions._");
P("_Salut ! Je suis trop content : tu arrives samedi ! Mon père et moi, on t'attend à la gare à 15 h, devant la sortie principale. De la gare, on va chez moi en tramway : on prend le tram T2 et on descend à l'arrêt « Parc », c'est le quatrième arrêt. Ma maison est à cinq minutes à pied : on traverse le parc, on passe devant l'école de musique et on tourne à gauche. J'habite dans une maison jaune, à côté du terrain de basket. Dimanche, on va au stade voir un match de foot ! À samedi ! Théo_");
EX("", "Lisez le document et répondez aux questions.", [
  "Théo et son père attendent où ? A. Dans le tram  B. Devant la sortie principale de la gare  C. Au parc  (1 point)",
  "À quelle heure ? (1 point)",
  "Quel tram faut-il prendre ? (1 point)",
  "La maison de Théo est à côté de quel lieu ? A. L'école de musique  B. Le stade  C. Le terrain de basket  (1 point)",
  "Qu'est-ce qu'ils font dimanche ? (1 point)",
]);
A("Đọc 1 [JR]", "1 B. • 2. À 15 h. • 3. Le tram T2. • 4 C (« à côté du terrain de basket »; on passe devant l'école de musique). • 5. Ils vont au stade voir un match de foot.");
H3("Bài 2 [TP] Bảng thông tin ở nhà ga");
P("_Vous êtes à la gare de Lyon Part-Dieu. Vous lisez ce panneau. Lisez le document et répondez aux questions._");
P("_GARE DE LYON PART-DIEU : où trouver… ? Guichets SNCF : rez-de-chaussée, hall 1, à gauche de l'entrée principale (de 6 h à 21 h). Toilettes : hall 2, à côté du café « Le Relais » (0,50 €). Consigne à bagages : niveau -1, en face des quais A et B. Taxis : sortie Vivier-Merle, à droite. Tramway pour l'aéroport (Rhônexpress) : sortie Villette, toutes les 15 minutes, de 5 h à minuit. Tramways T3 et T4 : sortie Villette. Métro ligne B : sortie Vivier-Merle. Objets trouvés : accueil, hall 1. Pharmacie : centre commercial, en face de la gare, premier étage._");
EX("", "Lisez le document et répondez aux questions.", [
  "Les guichets ferment à quelle heure ? (1 point)",
  "Les toilettes sont à côté de quel lieu ? (1 point)",
  "Vous avez une grosse valise. Où allez-vous la laisser ? A. À l'accueil  B. À la consigne, niveau -1  C. Au guichet  (1 point)",
  "Vous allez à l'aéroport. Quelle sortie prenez-vous ? (1 point)",
  "Vous avez perdu votre téléphone. Où allez-vous ? A. À l'accueil, hall 1  B. À la pharmacie  C. Aux taxis  (1 point)",
]);
A("Đọc 2 [TP]", "1. À 21 h. • 2. À côté du café « Le Relais ». • 3 B (consigne à bagages). • 4. La sortie Villette (Rhônexpress). • 5 A (objets trouvés : accueil, hall 1).");
H3("Bài 2 [JR] Sơ đồ trường");
P("_Vous êtes nouveau ou nouvelle au collège. Vous lisez ce document à l'entrée. Lisez le document et répondez aux questions._");
P("_COLLÈGE PAUL-ÉLUARD : bienvenue ! Rez-de-chaussée : accueil et bureau du directeur (à gauche de l'entrée), cantine (au fond du couloir, à droite), infirmerie (à côté de l'accueil). Premier étage : salles 101 à 112, salle d'informatique (salle 110), toilettes (au bout du couloir). Deuxième étage : salles de sciences (201 à 206), CDI (salle 208). Dans la cour : gymnase (derrière le bâtiment principal) et parking à vélos (à côté du portail). Horaires : le collège ouvre à 7 h 45 ; la cantine est ouverte de 11 h 30 à 13 h 30. Le CDI est fermé le mercredi après-midi._");
EX("", "Lisez le document et répondez aux questions.", [
  "Vous êtes malade. Où allez-vous ? A. À la cantine  B. À l'infirmerie  C. Au CDI  (1 point)",
  "La salle d'informatique est à quel étage ? (1 point)",
  "Où est le CDI ? (1 point)",
  "Vous venez à vélo. Où laissez-vous votre vélo ? A. Derrière le gymnase  B. À côté du portail  C. Devant la cantine  (1 point)",
  "Quand le CDI est-il fermé ? (1 point)",
]);
A("Đọc 2 [JR]", "1 B (infirmerie). • 2. Au premier étage (salle 110). • 3. Au deuxième étage, salle 208. • 4 B (parking à vélos à côté du portail). • 5. Le mercredi après-midi.");
H3("Bài 3 [TP] Lộ trình đi bộ của văn phòng du lịch");
P("_Vous visitez Lyon. Vous lisez ce document de l'office de tourisme. Lisez le document et répondez aux questions._");
P("_Promenade à pied dans le Vieux Lyon (durée : 2 heures). Départ : place Bellecour, devant l'office de tourisme. Prenez la rue Colonel-Chambonnet jusqu'au pont Bonaparte. Traversez le pont : vous êtes dans le Vieux Lyon. Tournez à droite et allez jusqu'à la cathédrale Saint-Jean. Derrière la cathédrale, prenez le funiculaire (ticket de métro accepté) pour monter à la basilique de Fourvière. Admirez la vue sur toute la ville ! Pour descendre, prenez le chemin du Rosaire, à pied, jusqu'à la rue Saint-Jean. Fin de la promenade. Conseil : mettez de bonnes chaussures. Le funiculaire ne fonctionne pas après 22 h._");
EX("", "Lisez le document et répondez aux questions.", [
  "La promenade dure combien de temps ? (1 point)",
  "Où commence la promenade ? (1 point)",
  "Après le pont, il faut tourner à droite ou à gauche ? (1 point)",
  "Comment monte-t-on à la basilique ? A. À pied  B. En bus  C. En funiculaire  (1 point)",
  "Qu'est-ce que l'office de tourisme conseille ? A. Prendre un taxi  B. Mettre de bonnes chaussures  C. Partir après 22 h  (1 point)",
]);
A("Đọc 3 [TP]", "1. 2 heures. • 2. Place Bellecour, devant l'office de tourisme. • 3. À droite. • 4 C (le funiculaire; on descend à pied). • 5 B.");
H3("Bài 3 [JR] Chuyến đi chơi của câu lạc bộ");
P("_Vous faites partie du club nature de la maison des jeunes. Vous lisez ce message. Lisez le document et répondez aux questions._");
P("_Club nature : sortie au lac, samedi 6 juin ! Rendez-vous à 9 h à la maison des jeunes, devant la grande porte. Nous allons à vélo jusqu'à la gare routière (15 minutes), puis nous prenons le car numéro 52, direction Lac d'Aiguebelette. Descendez au terminus. Au lac, il y a une plage, un petit restaurant et des toilettes, mais il n'y a pas de magasin : apportez votre pique-nique ! Activités : canoë le matin, balade en forêt l'après-midi. Retour à 18 h à la maison des jeunes. Prix : 10 euros. Attention : le casque et le maillot de bain sont obligatoires. Inscription avant mercredi auprès de Karim._");
EX("", "Lisez le document et répondez aux questions.", [
  "Le rendez-vous est où ? (1 point)",
  "Comment les jeunes vont à la gare routière ? A. À pied  B. À vélo  C. En car  (1 point)",
  "À quel arrêt faut-il descendre du car ? (1 point)",
  "Pourquoi faut-il apporter un pique-nique ? (1 point)",
  "Qu'est-ce qui est obligatoire ? A. Le casque et le maillot de bain  B. Le pique-nique et le car  C. Les chaussures de sport  (1 point)",
]);
A("Đọc 3 [JR]", "1. À la maison des jeunes, devant la grande porte. • 2 B. • 3. Au terminus. • 4. Il n'y a pas de magasin au lac. • 5 A.");
NOTE("Chiến lược rút ra:", "1. Câu hỏi đi theo **thứ tự của văn bản**: tìm câu 2 ở sau chỗ trả lời câu 1. 2. Phương án sai thường là **một nơi có thật trong văn bản** nhưng ở vị trí khác (_à côté_ chứ không phải _en face_): đọc kỹ giới từ. 3. Câu hỏi « Pourquoi ? » trả lời bằng _parce que_ hoặc chép đúng ý trong văn bản (_il n'y a pas de magasin_). 4. Với câu hỏi « Vous… Où allez-vous ? », tìm từ khoá tương ứng: _malade → infirmerie, valise → consigne, perdu → objets trouvés_.");

// ================= 8. ÔN LẠI =================
H1("8. Ôn lại Chủ đề 1 đến 4");
EX("Bài ÔL1. Tổng hợp", "Choisissez ou complétez.", [
  "Je ___ (s'appeler) Nam et j'habite à Lyon.", "Elle est ___ (vietnamien).", "J'ai ___ (20) ans.", "___ (Mon / Ma) école est près de la gare.",
  "Mes parents ___ (avoir) une petite maison.", "Le matin, nous ___ (se lever) à 6 h 30.", "Le bus part à 7 h 15 : il est sept heures et ___ .", "Le samedi, je fais ___ courses au marché.",
  "Je voudrais ___ kilo de tomates.", "Tu bois ___ café le matin ?", "Je ne mange pas ___ viande.", "Ça coûte 250 € : deux ___ cinquante euros.",
  "Ils ___ (prendre) le métro tous les jours.", "C'est une ___ (beau) ville.", "Nous allons au cinéma ___ samedi soir. (thứ Bảy này)", "Le magasin est ouvert ___ 9 h à 19 h.",
  "Mon frère ___ (aller) au collège à vélo.", "Elle a les cheveux ___ (blond).", "Vous ___ (vouloir) un café ?", "Ma sœur ___ (faire) du sport le mercredi.",
]);
A("ÔL1", "1. m'appelle • 2. vietnamienne • 3. vingt • 4. Mon • 5. ont • 6. nous levons • 7. quart • 8. les • 9. un • 10. du • 11. de • 12. cent • 13. prennent • 14. belle • 15. ce • 16. de • 17. va • 18. blonds • 19. voulez • 20. fait");

// ================= 9. KIỂM TRA =================
BR();
H1("9. Bài kiểm tra cuối chủ đề (25 điểm, 25 phút)");
H2("A. Nghe (6 điểm)");
P("[AUDIO: CD5-TEST-01] Nghe 2 lần.");
EX("", "Répondez.", ["Où êtes-vous ? A. À l'aéroport  B. À la gare  C. Dans le métro  (1 point)", "Le train va à quelle ville ? (1 point)", "Le train part à quelle heure ? (2 points)", "Il part de quel quai ? (1 point)", "Où est le quai ? A. Au fond du hall, à gauche  B. Au fond du hall, à droite  C. À l'entrée  (1 point)"]);
NOTE("Bản chép lời:", "Votre attention, s'il vous plaît. Le train à destination de Strasbourg, prévu à 14 h 10, partira à 14 h 30, quai numéro 6. Le quai 6 est au fond du hall, à gauche. Nous vous souhaitons un bon voyage.");
H2("B. Từ vựng và ngữ pháp (9 điểm)");
EX("", "Complétez.", ["La pharmacie est à côté ___ poste.", "Je vais ___ cinéma ce soir.", "Il vient ___ Japon.", "Nous allons ___ France en juillet.", "___ (tourner, vous) à droite au feu.", "___ (prendre, tu) le bus 12.", "Dans mon quartier, il n'y a pas ___ piscine.", "J'habite au ___ (3e) étage.", "On achète un billet de train au ___ . (quầy bán vé)"]);
H2("C. Đọc (5 điểm)");
P("_Salut Paul ! Rendez-vous dimanche à 11 h au marché aux fleurs. Prends le métro, ligne 3, et descends à la station Opéra. Sors à droite et traverse la place. Le marché est derrière le théâtre, à côté d'un grand café. On déjeune ensemble au restaurant à midi et demi ? Bises, Claire_");
EX("", "Répondez.", ["Le rendez-vous est quel jour et à quelle heure ? (1 point)", "Quelle ligne de métro Paul prend-il ? (1 point)", "À quelle station descend-il ? (1 point)", "Le marché est derrière quel bâtiment ? (1 point)", "Qu'est-ce que Claire propose à midi et demi ? (1 point)"]);
H2("D. Viết (5 điểm)");
P("_Un(e) ami(e) vient chez vous samedi. Écrivez-lui un message (30 à 40 mots) pour expliquer le chemin de la gare (ou de l'arrêt de bus) jusqu'à chez vous._");
P("Chấm: lộ trình rõ ràng, đủ để tìm đến (mở đầu, các bước, vị trí nhà) (2 đ) • mệnh lệnh thức và giới từ nơi chốn đúng (1,5 đ) • au, du, số thứ tự, chính tả (1 đ) • độ dài, lời chào (0,5 đ).");
A("Bài kiểm tra", "A. 1 B • 2 Strasbourg • 3 14 h 30 (bẫy: 14 h 10 là giờ dự kiến cũ) • 4 quai 6 • 5 A. B. 1 de la • 2 au • 3 du • 4 en • 5 Tournez • 6 Prends • 7 de • 8 troisième • 9 guichet. C. 1 dimanche à 11 h • 2 la ligne 3 • 3 Opéra • 4 derrière le théâtre • 5 déjeuner ensemble au restaurant. D. Theo thang chấm.");

// ================= 10. TỰ ĐÁNH GIÁ =================
H1("10. Tự đánh giá");
T(["Je peux...", "Tốt", "Tạm được", "Chưa"], [
  ["... gọi tên các địa điểm thường gặp trong thành phố kèm mạo từ", "", "", ""],
  ["... nói một nơi ở đâu với à côté de, en face de, près de, entre", "", "", ""],
  ["... dùng au, à la, à l', aux và du, de la, de l', des đúng", "", "", ""],
  ["... nói mình đi đâu, từ đâu đến, đi bằng phương tiện gì", "", "", ""],
  ["... hỏi đường và hiểu lời chỉ đường đơn giản", "", "", ""],
  ["... chỉ đường bằng mệnh lệnh thức (tournez, prenez, allez)", "", "", ""],
  ["... mua vé tàu, hỏi giờ tàu và sân ga", "", "", ""],
  ["... hiểu một thông báo ở nhà ga, sân bay, tàu điện ngầm (chuyến, giờ, nơi)", "", "", ""],
  ["... đọc biển báo, sơ đồ, tin nhắn chỉ đường", "", "", ""],
  ["... phát âm [ʁ] ở đầu, giữa và cuối từ", "", "", ""],
], W4);

// ================= 11. FICHE MÉMO =================
H1("11. Phiếu tổng kết (Fiche mémo)");
T(["Mục", "Ghi nhớ"], [
  ["Vị trí", "à côté de, en face de, près de, loin de, au coin de, au bout de • devant, derrière, entre... et... (không có de)"],
  ["à và de + mạo từ", "au parc, à la gare, à l'école, aux magasins • du parc, de la gare, de l'école, des magasins"],
  ["aller, venir", "vais, vas, va, allons, allez, vont • viens, viens, vient, venons, venez, viennent • en France, au Vietnam, aux États-Unis • de France, du Vietnam, des États-Unis • chez Lan"],
  ["Mệnh lệnh", "Tourne / Tournez • Va / Allez • Viens / Venez • Prends / Prenez • Allons ! • Ne tournez pas !"],
  ["Il y a", "Il y a un parc • Il n'y a pas de piscine • Est-ce qu'il y a une banque ?"],
  ["Số thứ tự", "premier, première • deuxième • troisième • quatrième • cinquième • neuvième • au rez-de-chaussée, au premier étage"],
  ["Phương tiện", "en bus, en métro, en train, en voiture, en avion • à vélo, à moto • à pied"],
  ["Hỏi đường", "Excusez-moi, pour aller à... ? • C'est loin ? • Allez tout droit • Tournez à droite • C'est à cinq minutes à pied"],
  ["Nhà ga", "un aller simple, un aller-retour • le quai, la voie • le départ, l'arrivée • en retard, à l'heure"],
  ["Ngữ âm", "[ʁ] ở cuống lưỡi, đầu lưỡi nằm yên • đọc r cuối: car, tour, jour • kéo dài âm tiết cuối nhóm"],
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
  ["CD5-VOC-01", "10 câu có tên địa điểm, phương tiện", "TV2"], ["CD5-PHON-01", "10 từ [ʁ] / [l]", "NA1"], ["CD5-PHON-02", "10 câu chia nhóm nhịp", "NA2"], ["CD5-PHON-03", "dictée", "5.3"],
  ["CD5-CO-01 TP / JR", "Thông báo ở nhà ga", "7.1 bài 1"], ["CD5-CO-02 TP / JR", "Thông báo ở sân bay / ga tàu điện ngầm", "7.1 bài 2"], ["CD5-CO-03 TP / JR", "Thông báo trong tàu điện / ở trường", "7.1 bài 3"], ["CD5-TEST-01", "Thông báo bài kiểm tra", "9 A"],
  ["(tùy chọn)", "4 hội thoại mục 4", "4.1 đến 4.4"],
], W3);
P("Thông báo mục 7.1: một giọng, giọng loa nhà ga hoặc sân bay (rõ, hơi chậm, có tiếng « ding » trước khi nói), có tiếng nền nhà ga nhẹ. Thông báo ở trường [JR]: giọng người lớn tự nhiên. Mỗi bài để trống 30 giây trước, giữa và sau hai lần nghe.");
H2("13.2 Kế hoạch 7 buổi (90 phút/buổi)");
T(["Buổi", "Nội dung trên lớp", "Bài về nhà"], [
  ["1", "Khởi động 1.1 đến 1.3 (20') • Nơi công cộng, cửa hàng 2.1, 2.2 (30') • TV1, TV3 (15') • Giới từ nơi chốn 3.1 (25')", "TV2, NP1.2, NP1.3"],
  ["2", "Phương tiện 2.3 (15') • à, de + mạo từ 3.2 (40') • Hội thoại 4.3 hoặc 4.4 (35')", "TV4, NP2.2 đến NP2.4"],
  ["3", "Chỉ đường 2.4 (20') • Mệnh lệnh thức 3.4 (40') • Hội thoại 4.1, mẫu câu 4.5 (30')", "TV5, NP4.2 đến NP4.4"],
  ["4", "Vé và giờ 2.5, biển báo 2.6 (25') • Aller, venir 3.3 (40') • Hội thoại 4.2 (25')", "TV6, TV7, NP3.2 đến NP3.4"],
  ["5", "Il y a, số thứ tự 3.5 (40') • Ngữ âm 5.1, 5.2 (30') • Đóng vai 4.6 (20')", "TV8, NP5.2 đến NP5.4, NA2"],
  ["6", "Luyện đề Nghe 7.1 (50') • Đọc hiểu 6.1, 6.2 (40')", "Dictée 5.3; nghe lại 3 thông báo"],
  ["7", "Luyện đề Đọc 7.2 (35') • Ôn lại 8 (15') • Kiểm tra 9 (25') • Chữa nhanh (15')", "Tự đánh giá mục 10; chữa bài kiểm tra"],
], [800, 5626, 2600]);
H2("13.3 Gợi ý chuyển vào FRACILE");
T(["Bài", "Loại câu hỏi FRACILE"], [
  ["Kiểm tra đầu vào, TV1, TV7, NP1.1, NP2.1, NP3.1, NP4.1, NP5.1", "Trắc nghiệm một đáp án (TV1 có hình)"],
  ["TV2, NA1, Bài nghe 7.1, bài kiểm tra A", "Nghe rồi chọn / nghe rồi điền (giới hạn 2 lần nghe)"],
  ["TV3, TV4, TV5, NP1.2, NP2.2, NP2.3, NP3.2, NP4.2, NP5.2", "Điền từ vào chỗ trống"],
  ["TV6", "Trắc nghiệm (chọn từ lạc nhóm)"],
  ["NP1.3, NP3.3, NP4.3, NP5.3", "Viết lại câu (chấm theo đáp án, chấp nhận biến thể)"],
  ["TV8, NP1.4, NP2.4, NP3.4, NP4.4, NP5.4, bài kiểm tra D", "Tự luận ngắn (AI nhận xét)"],
  ["6.1, 6.2, Bài đọc 7.2", "Đọc rồi trả lời ngắn hoặc trắc nghiệm"],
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
