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
kids.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 200 }, children: [new TextRun({ text: "Chủ đề 8. Vêtements et santé (Quần áo và sức khoẻ)", bold: true, size: 30, color: "2E6DB4" })] }));
kids.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 300 }, children: [new TextRun({ text: "Dùng cho DELF A1 tout public [TP] và DELF A1 Junior [JR]", italics: true })] }));
H1("0. Tổng quan chủ đề");
T(["Mục", "Nội dung"], [
  ["Mục tiêu giao tiếp", "Nói mình mặc gì • mua, thử, đổi quần áo • nói đau ở đâu, bị làm sao • khám bác sĩ, mua thuốc [TP] • phòng y tế ở trường [JR] • khuyên người khác"],
  ["Mục tiêu ngôn ngữ", "mettre, porter, essayer • avoir mal à, avoir froid, avoir faim • trop, très, assez, plus... que • il faut, devoir và mệnh lệnh thức để khuyên • le, la, les thay danh từ • âm [s] / [z] • âm [p] / [b]"],
  ["Kỹ năng DELF trọng tâm", "Compréhension de l'oral bài 4 (ghép 5 tình huống với 6 hình) • kỹ năng phụ: Production orale phần 3 (mua hàng)"],
  ["Thời lượng gợi ý", "7 buổi x 90 phút"],
], W2);

// ================= 2. TỪ VỰNG =================
BR();
H1("2. Từ vựng");
H2("2.1 Quần áo");
T(["Từ", "Nghĩa", "Ví dụ"], [
  ["le vêtement", "quần áo", "J'achète des vêtements en ligne."],
  ["le tee-shirt", "áo phông", "Ce tee-shirt est en coton."],
  ["la chemise", "áo sơ mi", "Il porte une chemise blanche au bureau."],
  ["le pull", "áo len", "Mets un pull, il fait froid !"],
  ["le sweat", "áo nỉ", "Mon fils porte toujours un sweat à capuche."],
  ["la veste", "áo khoác ngắn", "Ta veste est dans l'entrée."],
  ["le manteau", "áo khoác dày", "J'ai besoin d'un manteau pour l'hiver."],
  ["le pantalon", "quần dài", "Ce pantalon est trop long."],
  ["le jean", "quần bò", "Je mets un jean le week-end."],
  ["le short", "quần soóc", "En été, il porte un short."],
  ["la jupe", "chân váy", "Sa jupe est très courte."],
  ["la robe", "váy liền", "Elle met une robe pour la fête."],
  ["le costume", "bộ com lê", "Mon père porte un costume pour son travail."],
  ["le pyjama", "quần áo ngủ", "Les enfants sont en pyjama."],
  ["le maillot de bain", "đồ bơi", "N'oublie pas ton maillot de bain !"],
  ["les sous-vêtements (m)", "đồ lót", "Les sous-vêtements sont dans le tiroir."],
], W3);
NOTE("Chú ý:", "**le pantalon, le jean, le short, le pyjama** là số ít trong tiếng Pháp: _un pantalon_ là một cái quần. **le costume** là bộ com lê; quần áo hoá trang là **le déguisement**.");
H2("2.2 Giày dép và phụ kiện");
T(["Từ", "Nghĩa", "Ví dụ"], [
  ["les chaussures (f)", "giày", "Ces chaussures sont confortables."],
  ["les baskets (f)", "giày thể thao", "Je mets mes baskets pour courir."],
  ["les bottes (f)", "ủng, bốt", "Il pleut, mets tes bottes !"],
  ["les sandales (f)", "dép quai hậu", "À la plage, on porte des sandales."],
  ["les chaussettes (f)", "tất", "Où sont mes chaussettes ?"],
  ["le chapeau", "mũ rộng vành", "Ma grand-mère adore les chapeaux."],
  ["la casquette", "mũ lưỡi trai", "Il porte une casquette rouge."],
  ["le bonnet", "mũ len", "En hiver, je mets un bonnet."],
  ["l'écharpe (f)", "khăn quàng", "Cette écharpe est très chaude."],
  ["les gants (m)", "găng tay", "J'ai froid aux mains : je cherche mes gants."],
  ["la ceinture", "thắt lưng", "Une ceinture noire, s'il vous plaît."],
  ["le sac à main", "túi xách", "Son sac à main est en cuir."],
  ["les lunettes (f)", "kính", "Je porte des lunettes pour lire."],
  ["la montre", "đồng hồ đeo tay", "Ma montre ne marche pas."],
  ["le bijou, les bijoux", "đồ trang sức", "Elle porte beaucoup de bijoux."],
], W3);
H2("2.3 Tả quần áo");
T(["Từ", "Nghĩa", "Ví dụ"], [
  ["en coton", "bằng vải bông", "un tee-shirt en coton"],
  ["en laine", "bằng len", "un pull en laine"],
  ["en cuir", "bằng da", "une ceinture en cuir"],
  ["à rayures", "kẻ sọc", "une chemise à rayures"],
  ["à fleurs", "in hoa", "une robe à fleurs"],
  ["à carreaux", "kẻ ô", "une veste à carreaux"],
  ["uni, unie", "trơn, một màu", "une cravate unie"],
  ["court, courte", "ngắn", "une jupe courte"],
  ["long, longue", "dài", "un manteau long"],
  ["large", "rộng", "un pantalon large"],
  ["serré, serrée", "chật, bó", "des chaussures serrées"],
  ["confortable", "thoải mái", "des baskets confortables"],
  ["élégant, élégante", "thanh lịch", "une robe élégante"],
  ["à la mode", "hợp mốt", "Ce sac est à la mode."],
], W3);
NOTE("Mẹo nhỏ:", "Chất liệu đi với **en** (_en coton_), hoạ tiết đi với **à** (_à fleurs_). Thứ tự khi tả: đồ + màu + chất liệu hoặc hoạ tiết: _une robe bleue à fleurs_.");
H2("2.4 Ở cửa hàng quần áo");
T(["Từ", "Nghĩa", "Ví dụ"], [
  ["la taille", "cỡ quần áo", "Quelle est votre taille ? Du 38."],
  ["la pointure", "cỡ giày", "Je fais du 41 : c'est ma pointure."],
  ["essayer", "thử", "Je peux essayer cette robe ?"],
  ["la cabine d'essayage", "phòng thử đồ", "Les cabines sont au fond du magasin."],
  ["le miroir", "gương", "Il y a un miroir à gauche."],
  ["ça me va", "hợp với tôi, tôi mặc vừa", "Ce pull ne me va pas."],
  ["trop grand, trop grande", "quá rộng", "La chemise est trop grande."],
  ["trop petit, trop petite", "quá chật, quá nhỏ", "Ces bottes sont trop petites."],
  ["le modèle", "mẫu", "Vous avez ce modèle en noir ?"],
  ["les soldes (m)", "đợt giảm giá", "Les soldes commencent mercredi."],
  ["la réduction", "phần giảm giá", "Il y a une réduction de 30 %."],
  ["échanger", "đổi", "Je voudrais échanger ce pantalon."],
  ["le ticket de caisse", "hoá đơn", "Gardez votre ticket de caisse."],
  ["le vendeur, la vendeuse", "người bán hàng", "La vendeuse est très gentille."],
], W3);
NOTE("Chú ý:", "Quần áo dùng **la taille** (_Je fais du 38_), giày dùng **la pointure** (_Je fais du 41_). Người bán hỏi: _Vous faites quelle taille ?_ hoặc _Vous chaussez du combien ?_");
H2("2.5 Cơ thể");
T(["Từ", "Nghĩa", "Ví dụ"], [
  ["le corps", "cơ thể", "Le sport est bon pour le corps."],
  ["la tête", "đầu", "J'ai mal à la tête."],
  ["les cheveux (m)", "tóc", "Elle a les cheveux longs."],
  ["l'œil (m), les yeux", "mắt", "Il a les yeux noirs."],
  ["l'oreille (f)", "tai", "Le bébé a mal à l'oreille."],
  ["le nez", "mũi", "Mon nez coule."],
  ["la bouche", "miệng", "Ouvrez la bouche, s'il vous plaît."],
  ["la dent", "răng", "Je me brosse les dents."],
  ["la gorge", "họng", "J'ai mal à la gorge."],
  ["le cou", "cổ", "Il porte une écharpe autour du cou."],
  ["l'épaule (f)", "vai", "Son sac est sur l'épaule."],
  ["le bras", "cánh tay", "Levez le bras droit."],
  ["la main", "bàn tay", "Lave-toi les mains !"],
  ["le doigt", "ngón tay", "J'ai une bague au doigt."],
  ["le ventre", "bụng", "Il a mal au ventre."],
  ["le dos", "lưng", "Mon grand-père a mal au dos."],
  ["la jambe", "chân (cả chân)", "Elle a les jambes longues."],
  ["le genou, les genoux", "đầu gối", "Elle a un bleu au genou."],
  ["le pied", "bàn chân", "J'ai mal aux pieds."],
], W3);
NOTE("Chú ý:", "**l'œil** số nhiều là **les yeux**. **la jambe** là cả chân, **le pied** chỉ là bàn chân. Tả người dùng **avoir** + mạo từ: _Elle a **les** yeux verts._");
H2("2.6 Khi bị ốm");
T(["Từ", "Nghĩa", "Ví dụ"], [
  ["malade", "ốm", "Lucas est malade aujourd'hui."],
  ["être en forme", "khoẻ khoắn", "Je dors bien, je suis en forme !"],
  ["être fatigué, fatiguée", "mệt", "Tu es fatiguée ? Repose-toi."],
  ["avoir de la fièvre", "bị sốt", "Il a de la fièvre : 39 degrés."],
  ["le rhume", "cảm lạnh", "Ce n'est pas grave, c'est un rhume."],
  ["la grippe", "cúm", "Elle a la grippe, elle reste au lit."],
  ["tousser", "ho", "Je tousse beaucoup la nuit."],
  ["éternuer", "hắt hơi", "Il éternue à cause du chat."],
  ["une allergie", "dị ứng", "J'ai une allergie au lait."],
  ["se blesser", "bị thương", "Il se blesse souvent au foot."],
  ["tomber", "ngã", "Attention, tu vas tomber !"],
  ["la santé", "sức khoẻ", "Fumer est mauvais pour la santé."],
  ["guérir", "khỏi bệnh", "Repose-toi pour guérir vite."],
  ["Bon rétablissement !", "Chúc mau khoẻ!", "Bon rétablissement, à lundi !"],
], W3);
H2("2.7 Ở phòng khám và hiệu thuốc [TP]");
T(["Từ", "Nghĩa", "Ví dụ"], [
  ["le médecin, le docteur", "bác sĩ", "Je vais chez le médecin."],
  ["le cabinet médical", "phòng khám", "Le cabinet ouvre à 8 h 30."],
  ["le dentiste, la dentiste", "nha sĩ", "J'ai rendez-vous chez la dentiste."],
  ["prendre rendez-vous", "đặt lịch hẹn", "Je voudrais prendre rendez-vous."],
  ["l'hôpital (m)", "bệnh viện", "L'hôpital est près de la gare."],
  ["les urgences (f)", "phòng cấp cứu", "Vite, on va aux urgences !"],
  ["l'ordonnance (f)", "đơn thuốc", "Voici votre ordonnance."],
  ["le médicament", "thuốc", "Prenez ce médicament le soir."],
  ["le comprimé", "viên thuốc", "Un comprimé, trois fois par jour."],
  ["le sirop", "xi-rô", "Ce sirop est pour la toux."],
  ["la crème", "kem bôi", "Mettez cette crème sur le bras."],
  ["la carte Vitale", "thẻ bảo hiểm y tế ở Pháp", "Vous avez votre carte Vitale ?"],
  ["l'arrêt de travail (m)", "giấy nghỉ ốm", "Le médecin fait un arrêt de travail de trois jours."],
  ["la pharmacie", "hiệu thuốc", "La pharmacie est ouverte le dimanche."],
], W3);
NOTE("Số khẩn cấp ở Pháp:", "**15** (SAMU, cấp cứu y tế), **112** (số chung toàn châu Âu). Đi khám nói **chez** le médecin, đến nơi nói **à** l'hôpital, **à** la pharmacie.");
H2("2.8 Phòng y tế và giữ sức khoẻ [JR]");
T(["Từ", "Nghĩa", "Ví dụ"], [
  ["l'infirmerie (f)", "phòng y tế ở trường", "Va à l'infirmerie si tu as mal."],
  ["l'infirmier, l'infirmière", "y tá", "L'infirmière appelle mes parents."],
  ["le pansement", "băng cá nhân", "Tu veux un pansement ?"],
  ["le bleu", "vết bầm", "J'ai un bleu sur la jambe."],
  ["saigner", "chảy máu", "Mon doigt saigne un peu."],
  ["être absent, absente", "vắng mặt", "Mehdi est absent aujourd'hui."],
  ["le mot d'absence", "giấy xin phép nghỉ", "Maman écrit un mot d'absence."],
  ["se laver les mains", "rửa tay", "On se lave les mains avant de manger."],
  ["dormir huit heures", "ngủ tám tiếng", "Il faut dormir huit heures par nuit."],
  ["boire de l'eau", "uống nước", "Bois de l'eau quand il fait chaud."],
  ["manger des fruits", "ăn hoa quả", "Mange des fruits tous les jours !"],
  ["bouger", "vận động", "Il faut bouger après l'école."],
  ["l'uniforme (m)", "đồng phục", "Au Vietnam, on porte un uniforme."],
  ["la tenue de sport", "đồ thể thao", "N'oublie pas ta tenue de sport !"],
], W3);
H2("2.9 Bài tập từ vựng");
EX("Bài TV1. Nhìn hình, chọn từ (Bậc 1)", "[HÌNH: 10 hình quần áo] Choisissez le bon mot.", [
  "Image 1 : A. le pull  B. le tee-shirt  C. la chemise", "Image 2 : A. le jean  B. le short  C. la jupe", "Image 3 : A. la veste  B. le pyjama  C. la robe", "Image 4 : A. le pantalon  B. la jupe  C. le short", "Image 5 : A. le manteau  B. le maillot de bain  C. la chemise",
  "Image 6 : A. le jean  B. la robe  C. le short", "Image 7 : A. les gants  B. les chaussettes  C. les bottes", "Image 8 : A. les lunettes  B. la montre  C. la ceinture", "Image 9 : A. le bonnet  B. le sac à main  C. l'écharpe", "Image 10 : A. la montre  B. la casquette  C. les sandales",
]);
A("TV1", "1 B • 2 A • 3 C • 4 B • 5 A • 6 C • 7 B • 8 A • 9 C • 10 B");
EX("Bài TV2. Nghe và chọn (Bậc 1)", "[AUDIO: CD8-VOC-01] Écoutez et choisissez le mot entendu.", [
  "A. la robe  B. la jupe", "A. les chaussures  B. les chaussettes", "A. le dos  B. le doigt", "A. la main  B. la jambe", "A. la taille  B. la pointure", "A. le bras  B. le dos", "A. court  B. long", "A. le rhume  B. la grippe", "A. les gants  B. les dents", "A. le sirop  B. le comprimé",
]);
NOTE("Bản chép lời:", "1. J'aime cette jupe. • 2. Où sont mes chaussettes ? • 3. J'ai mal au dos. • 4. Donne-moi la main. • 5. Quelle est votre pointure ? • 6. Il a mal au bras. • 7. Ce manteau est trop long. • 8. Elle a la grippe. • 9. Mets tes gants ! • 10. Prenez ce sirop le soir.");
A("TV2", "1 B • 2 B • 3 A • 4 A • 5 B • 6 A • 7 B • 8 B • 9 A • 10 A");
EX("Bài TV3. Mang gì, đeo gì? (Bậc 1)", "Complétez avec : bottes, gants, lunettes, baskets, montre, casquette, écharpe, ceinture.", [
  "Pour lire, je mets mes ___ .", "Il est quelle heure ? Je regarde ma ___ .", "Il pleut beaucoup : je mets mes ___ en plastique.", "J'ai froid aux mains : je mets mes ___ .",
  "J'ai froid au cou : je mets une ___ .", "Mon pantalon est trop large : je mets une ___ .", "Pour courir, je mets mes ___ .", "Il y a du soleil : je mets une ___ sur la tête.",
]);
A("TV3", "1. lunettes • 2. montre • 3. bottes • 4. gants • 5. écharpe • 6. ceinture • 7. baskets • 8. casquette");
EX("Bài TV4. Tả thế nào cho đúng? (Bậc 1)", "Choisissez.", [
  "Ce pull est chaud, il est : A. en laine  B. à fleurs  C. serré", "Une chemise blanche et bleue avec des lignes, c'est une chemise : A. unie  B. à rayures  C. en cuir", "Le contraire de « court », c'est : A. large  B. petit  C. long", "Mes chaussures sont trop petites, elles sont : A. serrées  B. larges  C. longues",
  "Une robe d'une seule couleur, c'est une robe : A. à carreaux  B. unie  C. à fleurs", "Cette ceinture est faite avec de la peau d'animal, elle est : A. en coton  B. en laine  C. en cuir", "Dans ces baskets, je marche longtemps sans problème, elles sont : A. confortables  B. élégantes  C. courtes", "Tout le monde achète ce modèle, il est : A. à rayures  B. à la mode  C. en laine",
]);
A("TV4", "1 A • 2 B • 3 C • 4 A • 5 B • 6 C • 7 A • 8 B");
EX("Bài TV5. Ở cửa hàng quần áo (Bậc 2)", "Complétez avec : taille, pointure, essayer, cabines, soldes, ticket, échanger, modèle.", [
  "Vous avez ce ___ en rouge ?", "Pour les chaussures : quelle est votre ___ ?", "Pour la robe : quelle est votre ___ ?", "Je peux ___ ce pantalon, s'il vous plaît ?",
  "Oui, les ___ sont au fond, à droite.", "Super, -50 % ! Ce sont les ___ !", "Ce pull est trop petit, je voudrais l'___ .", "Vous avez votre ___ de caisse ?",
]);
A("TV5", "1. modèle • 2. pointure • 3. taille • 4. essayer • 5. cabines • 6. soldes • 7. échanger • 8. ticket");
EX("Bài TV6. Bộ phận nào? (Bậc 1)", "[HÌNH: 8 hình cơ thể] Choisissez le bon mot.", [
  "Image 1 : A. l'œil  B. le nez  C. la bouche", "Image 2 : A. la main  B. l'oreille  C. la dent", "Image 3 : A. le pied  B. le genou  C. le nez", "Image 4 : A. le bras  B. la main  C. le dos",
  "Image 5 : A. le pied  B. le ventre  C. le doigt", "Image 6 : A. l'œil  B. la tête  C. la dent", "Image 7 : A. l'oreille  B. la bouche  C. le cou", "Image 8 : A. la jambe  B. l'épaule  C. la gorge",
]);
A("TV6", "1 A • 2 B • 3 C • 4 B • 5 A • 6 C • 7 B • 8 A");
EX("Bài TV7. Bị làm sao? (Bậc 1)", "Choisissez.", [
  "Il a 39 degrés : A. il a de la fièvre  B. il est en forme  C. il est allergique", "Elle dort très mal, elle est : A. en forme  B. fatiguée  C. absente", "Atchoum ! A. Il tousse.  B. Il tombe.  C. Il éternue.", "Je ne peux pas boire de lait : A. j'ai une allergie  B. j'ai la grippe  C. j'ai un rhume",
  "Il dort bien et il fait du sport : A. il est malade  B. il est en forme  C. il est fatigué", "Mon ami est malade. Je dis : A. Bon appétit !  B. Bon voyage !  C. Bon rétablissement !", "Le sol est mouillé, attention, tu peux : A. tomber  B. guérir  C. éternuer", "Après une semaine au lit, elle va bien. Elle est : A. malade  B. guérie  C. blessée",
]);
A("TV7", "1 A • 2 B • 3 C • 4 A • 5 B • 6 C • 7 A • 8 B");
EX("Bài TV8. [TP] Từ phòng khám đến hiệu thuốc (Bậc 2)", "Complétez avec : rendez-vous, ordonnance, comprimé, sirop, dentiste, urgences, pharmacie, crème.", [
  "Allô, je voudrais prendre ___ avec le docteur Petit.", "J'ai mal aux dents, je vais chez le ___ .", "Le médecin écrit une ___ .", "J'achète mes médicaments à la ___ .",
  "Prenez un ___ avec un verre d'eau.", "Je tousse : je prends une cuillère de ___ .", "J'ai un problème de peau : je mets une ___ .", "C'est très grave ! Il faut aller aux ___ de l'hôpital.",
]);
A("TV8", "1. rendez-vous • 2. dentiste • 3. ordonnance • 4. pharmacie • 5. comprimé • 6. sirop • 7. crème • 8. urgences");
EX("Bài TV9. [JR] Một ngày ở trường (Bậc 2)", "Choisissez le bon mot.", [
  "Tu as mal au ventre au collège. Tu vas : A. à l'infirmerie  B. à la cantine  C. au gymnase", "Ton doigt saigne un peu. Tu demandes : A. un uniforme  B. un pansement  C. un sirop", "Inès est malade, elle reste à la maison. Elle est : A. en retard  B. en forme  C. absente", "Tu tombes et ta jambe devient violette. Tu as : A. un bleu  B. un rhume  C. une allergie",
  "Avant de manger, il faut : A. dormir  B. se laver les mains  C. mettre un bonnet", "Pour le cours de sport, il faut : A. un costume  B. un pyjama  C. une tenue de sport", "Pour être en forme, il faut dormir : A. huit heures  B. trois heures  C. quinze heures", "Après une absence, tes parents écrivent : A. une carte postale  B. un mot d'absence  C. une ordonnance",
]);
A("TV9", "1 A • 2 B • 3 C • 4 A • 5 B • 6 C • 7 A • 8 B");
EX("Bài TV10. Tìm từ lạc nhóm (Bậc 1)", "Trouvez l'intrus et dites pourquoi.", [
  "la robe • la jupe • le genou • la chemise", "les bottes • les sandales • les baskets • les gants", "le nez • le bras • la bouche • l'œil", "le bonnet • la casquette • le chapeau • la ceinture",
  "le rhume • la grippe • la mode • la fièvre", "en laine • en coton • en cuir • en forme", "le sirop • le miroir • le comprimé • la crème", "tousser • éternuer • essayer • avoir de la fièvre",
]);
A("TV10", "1. le genou (là bộ phận cơ thể) • 2. les gants (đeo ở tay, không phải ở chân) • 3. le bras (không ở trên mặt) • 4. la ceinture (không đội trên đầu) • 5. la mode (không phải bệnh) • 6. en forme (không phải chất liệu) • 7. le miroir (không phải thuốc) • 8. essayer (không phải triệu chứng)");
EX("Bài TV11. Hôm nay em mặc gì? (Bậc 4)", "Écrivez 5 phrases : décrivez vos vêtements d'aujourd'hui (couleurs, matières), puis vos vêtements pour une fête.", ["___"]);
A("TV11", "Bài mẫu: Aujourd'hui, je porte un jean bleu et un tee-shirt blanc en coton. J'ai des baskets noires. Elles sont très confortables. Pour une fête, je mets une robe rouge à fleurs. Je mets aussi des chaussures élégantes et un petit sac noir.");

// ================= 3. NGỮ PHÁP =================
BR();
H1("3. Ngữ pháp");
H2("3.1 Mettre, porter, essayer");
H3("a) Văn bản dẫn nhập: une famille devant l'armoire");
P("_Ce soir, c'est le mariage de ma tante. Tout le monde est devant l'armoire ! Mon père met un costume gris. Ma mère essaie deux robes : la bleue et la verte. Mes sœurs mettent des jupes longues. Moi, je mets une chemise blanche et j'essaie les chaussures de mon frère. Elles sont trop grandes ! Et mon grand-père ? Il porte toujours le même chapeau depuis vingt ans. Il dit : « Vous essayez, vous essayez... et nous sommes en retard ! »_");
H3("b) Quan sát");
EX("", "", ["Trong bài, « met » và « porte » khác nhau thế nào?", "So sánh « je mets » và « elles mettent »: số ít có mấy chữ t?", "« Ma mère essaie » nhưng « vous essayez »: chữ nào thay đổi?"]);
H3("c) Quy tắc");
T(["", "mettre (mặc vào, đi vào)", "porter (đang mặc)", "essayer (thử)"], [
  ["je / j'", "mets", "porte", "essaie"], ["tu", "mets", "portes", "essaies"], ["il / elle / on", "met", "porte", "essaie"],
  ["nous", "mettons", "portons", "essayons"], ["vous", "mettez", "portez", "essayez"], ["ils / elles", "mettent", "portent", "essaient"],
], W4);
B("**mettre** là hành động mặc vào: _Je **mets** mon manteau et je sors._ **porter** là đang mặc trên người: _Il **porte** un jean._");
B("Cả hai dùng cho quần áo, giày, mũ, kính, đồng hồ. Tiếng Việt có mặc, đi, đội, đeo; tiếng Pháp chỉ cần một động từ.");
B("**mettre**: số ít một chữ **t** (_je mets, il met_), số nhiều hai chữ **t** (_nous mettons, ils mettent_).");
B("**essayer** đổi **y** thành **i** trước đuôi câm: _j'essa**i**e, ils essa**i**ent_, nhưng _nous essa**y**ons_. **payer** cũng vậy: _je paie, nous payons_.");
H3("d) Ví dụ");
["Tu mets quelle veste ce soir ?", "Elle porte des lunettes.", "Nous mettons nos bottes parce qu'il pleut.", "Vous portez un uniforme au travail ?", "J'essaie ce pantalon dans la cabine.", "Les enfants mettent leur pyjama à 20 h.", "Vous voulez essayer ces chaussures ?", "Il ne met jamais de cravate."].forEach(x => B("_" + x + "_"));
H3("e) Người Việt hay sai");
T(["Câu sai", "Câu đúng", "Giải thích"], [
  ["Je met un pull.", "Je mets un pull.", "je, tu: mets"],
  ["Ils metent des gants.", "Ils mettent des gants.", "Số nhiều: hai chữ t"],
  ["Je porte ma veste et je sors.", "Je mets ma veste et je sors.", "Hành động mặc vào: mettre"],
  ["Vous essaiez la robe ?", "Vous essayez la robe ?", "nous, vous: giữ y"],
  ["Il porte un lunettes.", "Il porte des lunettes.", "lunettes luôn số nhiều"],
], W3);
H3("f) Bài tập");
EX("Bài NP1.1 (Bậc 1) Chọn dạng đúng", "Choisissez.", ["Je (mets / met) ___ un manteau.", "Elle (porte / portes) ___ une robe noire.", "Nous (mettons / mettent) ___ nos baskets.", "Tu (essaies / essaie) ___ ce chapeau ?", "Ils (mettent / metent) ___ un uniforme.", "Vous (essayez / essaiez) ___ quelle taille ?", "On (met / mets) ___ des gants en hiver.", "Mes parents (portent / porte) ___ des lunettes.", "Il (essaie / essayes) ___ des bottes.", "Vous (mettez / mettons) ___ une cravate ?"]);
A("NP1.1", "1. mets • 2. porte • 3. mettons • 4. essaies • 5. mettent • 6. essayez • 7. met • 8. portent • 9. essaie • 10. mettez");
EX("Bài NP1.2 (Bậc 2) Chia động từ", "Conjuguez au présent.", ["Il pleut, je ___ mes bottes. (mettre)", "Vous ___ des lunettes ? (porter)", "Nous ___ des chaussures de sport. (essayer)", "Elles ___ leur maillot de bain. (mettre)", "Tu ___ une belle montre ! (porter)", "J'___ une jupe à fleurs. (essayer)", "Vous ___ un pull ? (mettre)", "Les clients ___ des vestes. (essayer)", "Mon frère ___ toujours un jean. (porter)", "On ___ la table ? (mettre)"]);
A("NP1.2", "1. mets • 2. portez • 3. essayons • 4. mettent • 5. portes • 6. essaie • 7. mettez • 8. essaient • 9. porte • 10. met");
EX("Bài NP1.3 (Bậc 3) Đổi ngôi", "Réécrivez avec le nouveau sujet.", ["Je mets un bonnet. → Nous ___ un bonnet.", "Il essaie une veste. → Vous ___ une veste.", "Tu portes une écharpe. → Elles ___ une écharpe.", "Nous mettons des gants. → Tu ___ des gants.", "Vous essayez des sandales. → Ils ___ des sandales.", "Ils portent un costume. → Je ___ un costume.", "Elle met une robe. → Elles ___ une robe.", "Nous essayons un manteau. → J'___ un manteau."]);
A("NP1.3", "1. mettons • 2. essayez • 3. portent • 4. mets • 5. essaient • 6. porte • 7. mettent • 8. essaie");
EX("Bài NP1.4 (Bậc 4) Mặc gì, khi nào?", "Écrivez 5 phrases : qu'est-ce que vous mettez quand il fait froid, quand il fait chaud, quand il pleut, pour le travail ou l'école, pour une fête ?", ["___"]);
A("NP1.4", "Bài mẫu: Quand il fait froid, je mets un manteau et un bonnet. Quand il fait chaud, je porte un short et un tee-shirt. Quand il pleut, je mets mes bottes. Pour l'école, je porte un uniforme. Pour une fête, je mets une belle chemise.");

H2("3.2 Avoir mal à, avoir froid, avoir besoin de");
H3("a) Văn bản dẫn nhập: chez le médecin");
DLG([
  "**Le médecin :** Bonjour, qu'est-ce qui ne va pas ?",
  "**M. Dumas :** Bonjour docteur. J'ai mal partout !",
  "**Le médecin :** Où exactement ?",
  "**M. Dumas :** J'ai mal à la tête, au dos, à l'épaule et aux jambes.",
  "**Le médecin :** Vous avez de la fièvre ?",
  "**M. Dumas :** Non, mais j'ai froid et j'ai toujours sommeil.",
  "**Le médecin :** Vous faites du sport ?",
  "**M. Dumas :** Oui, depuis hier : trois heures de judo !",
  "**Le médecin :** Alors, ce n'est pas grave. Vous avez besoin de repos !",
]);
H3("b) Quan sát");
EX("", "", ["Vì sao « mal à la tête » nhưng « mal au dos » và « mal aux jambes »?", "« J'ai froid »: động từ là être hay avoir?", "Sau « avoir besoin » là từ nào?"]);
H3("c) Quy tắc");
T(["Mẫu", "Dùng khi", "Ví dụ"], [
  ["avoir mal au", "bộ phận giống đực", "J'ai mal au ventre."],
  ["avoir mal à la", "bộ phận giống cái", "Il a mal à la gorge."],
  ["avoir mal à l'", "trước nguyên âm", "Tu as mal à l'oreille ?"],
  ["avoir mal aux", "số nhiều", "Elle a mal aux dents."],
], W3);
T(["Cụm với avoir", "Nghĩa", "Ví dụ"], [
  ["avoir froid", "thấy lạnh", "J'ai froid, je mets un pull."],
  ["avoir chaud", "thấy nóng", "Tu as chaud ? Ouvre la fenêtre."],
  ["avoir faim", "đói", "Les enfants ont faim."],
  ["avoir soif", "khát", "J'ai soif, je bois de l'eau."],
  ["avoir sommeil", "buồn ngủ", "Il est tard, j'ai sommeil."],
  ["avoir peur de", "sợ", "Il a peur du dentiste."],
  ["avoir besoin de", "cần", "Vous avez besoin de repos."],
], W3);
B("Tiếng Pháp dùng **mạo từ**, không dùng sở hữu: _J'ai mal **à la** tête_, không nói « à ma tête ».");
B("Các cảm giác này đi với **avoir**, không phải être: _**J'ai** faim, **j'ai** peur_. Nhưng tính từ thì dùng être: _**Je suis** malade, **je suis** fatigué_.");
B("Hỏi: _Où est-ce que vous avez mal ?_ hoặc _Qu'est-ce que tu as ?_ (Bạn bị sao thế?).");
H3("d) Ví dụ");
["Où est-ce que tu as mal ?", "J'ai mal aux yeux devant l'écran.", "Mon fils a mal à l'épaule.", "Nous avons très soif !", "Tu n'as pas sommeil ?", "Elle a besoin de nouvelles lunettes.", "J'ai peur des chiens.", "Vous avez mal au bras droit ou au bras gauche ?"].forEach(x => B("_" + x + "_"));
H3("e) Người Việt hay sai");
T(["Câu sai", "Câu đúng", "Giải thích"], [
  ["J'ai mal à le dos.", "J'ai mal au dos.", "à + le = au"],
  ["J'ai mal à ma tête.", "J'ai mal à la tête.", "Dùng mạo từ, không dùng ma"],
  ["Je suis faim.", "J'ai faim.", "avoir faim"],
  ["Ma tête est mal.", "J'ai mal à la tête.", "Chủ ngữ là người"],
  ["J'ai malade.", "Je suis malade.", "malade là tính từ: être"],
], W3);
H3("f) Bài tập");
EX("Bài NP2.1 (Bậc 1) Chọn từ đúng", "Choisissez.", ["J'ai mal (au / à la) ___ gorge.", "Il a mal (au / à la) ___ ventre.", "Elle a mal (aux / au) ___ dents.", "Tu as mal (à l' / au) ___ oreille ?", "J'ai mal (aux / à l') ___ pieds.", "Il a mal (au / aux) ___ genou.", "(J'ai / Je suis) ___ soif.", "(Je suis / J'ai) ___ fatigué.", "Nous (avons / sommes) ___ faim.", "Elle a besoin (de / à) ___ repos."]);
A("NP2.1", "1. à la • 2. au • 3. aux • 4. à l' • 5. aux • 6. au • 7. J'ai • 8. Je suis • 9. avons • 10. de");
EX("Bài NP2.2 (Bậc 2) Đau ở đâu?", "Complétez avec : au, à la, à l', aux.", ["Il a mal ___ dos.", "J'ai mal ___ yeux.", "Tu as mal ___ main ?", "Elle a mal ___ épaule.", "Nous avons mal ___ jambes.", "Vous avez mal ___ bras ?", "Papi a mal ___ genoux.", "J'ai mal ___ tête.", "Le bébé a mal ___ oreille.", "Il a mal ___ doigt."]);
A("NP2.2", "1. au • 2. aux • 3. à la • 4. à l' • 5. aux • 6. au • 7. aux • 8. à la • 9. à l' • 10. au");
EX("Bài NP2.3 (Bậc 3) Thấy thế nào?", "Complétez avec : froid, chaud, faim, soif, sommeil, peur, mal, besoin.", ["Il est midi, j'ai ___ : on mange ?", "Il est minuit, j'ai ___ : je vais au lit.", "Il fait 2 degrés, j'ai ___ .", "Il fait 38 degrés, j'ai ___ .", "Je voudrais un verre d'eau, j'ai ___ .", "Elle n'aime pas les araignées, elle a ___ .", "Aïe ! J'ai ___ au pied !", "Il pleut : tu as ___ d'un parapluie."]);
A("NP2.3", "1. faim • 2. sommeil • 3. froid • 4. chaud • 5. soif • 6. peur • 7. mal • 8. besoin");
EX("Bài NP2.4 (Bậc 4) Kể mình bị ốm", "Vous êtes malade. Écrivez 5 phrases à un ami : où avez-vous mal, avez-vous froid ou chaud, de quoi avez-vous besoin ?", ["___"]);
A("NP2.4", "Bài mẫu: Je suis malade aujourd'hui. J'ai mal à la gorge et à la tête. J'ai de la fièvre et j'ai très froid. Je n'ai pas faim, mais j'ai soif. J'ai besoin de repos.");

H2("3.3 Très, trop, assez và so sánh plus... que");
H3("a) Văn bản dẫn nhập: quelle paire choisir ?");
DLG([
  "**Yasmine :** Alors, ces bottes noires ?",
  "**Khoa :** Elles sont très belles, mais elles sont trop chères.",
  "**Yasmine :** Et les marron ?",
  "**Khoa :** Elles sont moins chères que les noires, mais elles sont trop petites pour moi.",
  "**Yasmine :** Et ces baskets blanches ?",
  "**Khoa :** Elles sont plus confortables que les bottes et elles sont assez jolies.",
  "**Yasmine :** Elles sont aussi chères que les bottes ?",
  "**Khoa :** Non ! 40 euros. Je les prends !",
]);
H3("b) Quan sát");
EX("", "", ["« Très belles » và « trop chères »: từ nào là khen, từ nào báo có vấn đề?", "Để so sánh hai đôi giày, Khoa dùng những từ nào?", "Từ nào luôn đứng sau tính từ khi so sánh?"]);
H3("c) Quy tắc");
T(["Từ", "Nghĩa", "Ví dụ"], [
  ["assez + tính từ", "khá, đủ", "Cette veste est assez chaude."],
  ["très + tính từ", "rất", "Ce manteau est très chaud."],
  ["trop + tính từ", "quá mức, có vấn đề", "Il fait 30 degrés : ce manteau est trop chaud !"],
], W3);
T(["Mẫu so sánh", "Nghĩa", "Ví dụ"], [
  ["plus + tính từ + que", "hơn", "La robe est plus longue que la jupe."],
  ["moins + tính từ + que", "kém hơn, ít hơn", "Le pull est moins cher que la veste."],
  ["aussi + tính từ + que", "bằng, cũng như", "Lina est aussi grande que sa mère."],
], W3);
B("Tính từ hợp với danh từ đứng **trước**: _**Les bottes** sont plus **chères** que le manteau._");
B("Trước nguyên âm, **que** thành **qu'**: _Il est plus grand **qu'**elle._ Sau que dùng **moi, toi, lui, elle**: _plus petit que **moi**_.");
B("**bon** không đi với plus: _bon, bonne_ → **meilleur, meilleure**: _Ce modèle est **meilleur** que l'autre._");
B("**très** không đi với động từ: _j'aime **beaucoup**_, không nói « j'aime très ».");
H3("d) Ví dụ");
["Ce pantalon est trop court.", "Je suis très fatiguée.", "Mon sac est plus lourd que ton sac.", "Aujourd'hui, il fait moins froid qu'hier.", "Tu es aussi grand que ton père !", "Les baskets sont plus confortables que les sandales.", "Cette crème est meilleure.", "La chambre est assez grande pour deux."].forEach(x => B("_" + x + "_"));
H3("e) Người Việt hay sai");
T(["Câu sai", "Câu đúng", "Giải thích"], [
  ["Il est grand plus que moi.", "Il est plus grand que moi.", "plus đứng trước tính từ"],
  ["La robe est plus belle de la jupe.", "La robe est plus belle que la jupe.", "So sánh: que"],
  ["Ce modèle est plus bon.", "Ce modèle est meilleur.", "bon → meilleur"],
  ["J'aime très ce pull.", "J'aime beaucoup ce pull.", "très chỉ đi với tính từ, trạng từ"],
  ["Ta robe est trop belle, merci ! (ý: rất đẹp)", "Ta robe est très belle !", "trop là quá mức; khen thì dùng très"],
], W3);
H3("f) Bài tập");
EX("Bài NP3.1 (Bậc 1) Chọn từ đúng", "Choisissez.", ["Je fais du 40. Ce 36 est (trop / assez) ___ petit pour moi.", "Bravo ! Ton dessin est (très / trop) ___ beau.", "Mon frère est plus grand (que / de) ___ moi.", "Le bus est (moins / aussi) ___ rapide que l'avion.", "J'aime (beaucoup / très) ___ cette couleur.", "Ce gâteau est (meilleur / plus bon) ___ que l'autre.", "Elle est plus jeune (qu' / que) ___ Anna.", "Cette valise de 40 kilos est (trop / assez) ___ lourde pour l'avion.", "Un pull en laine est (plus / moins) ___ chaud qu'un tee-shirt.", "Je suis (très / beaucoup) ___ malade."]);
A("NP3.1", "1. trop • 2. très • 3. que • 4. moins • 5. beaucoup • 6. meilleur • 7. qu' • 8. trop • 9. plus • 10. très");
EX("Bài NP3.2 (Bậc 2) So sánh", "Complétez avec plus, moins ou aussi.", ["Paul : 1,80 m. Léo : 1,60 m. Paul est ___ grand que Léo.", "La veste : 80 €. Le pull : 30 €. Le pull est ___ cher que la veste.", "Inès : 15 ans. Hugo : 15 ans. Inès est ___ âgée que Hugo.", "Hanoï : 35 degrés. Paris : 20 degrés. À Hanoï, il fait ___ chaud qu'à Paris.", "La jupe : 40 cm. La robe : 90 cm. La jupe est ___ longue que la robe.", "Le sac : 2 kilos. La valise : 2 kilos. Le sac est ___ lourd que la valise.", "Les bottes : 120 €. Les sandales : 25 €. Les bottes sont ___ chères que les sandales.", "Le train : 2 heures. Le bus : 6 heures. Le bus est ___ rapide que le train."]);
A("NP3.2", "1. plus • 2. moins • 3. aussi • 4. plus • 5. moins • 6. aussi • 7. plus • 8. moins");
EX("Bài NP3.3 (Bậc 3) Hoàn thành so sánh", "Complétez avec la bonne forme de l'adjectif.", ["Les bottes sont plus ___ que les baskets. (cher)", "Cette veste est moins ___ que le manteau. (long)", "Mes sœurs sont aussi ___ que moi. (grand)", "La chemise est plus ___ que le tee-shirt. (élégant)", "Cette pointure est plus ___ . (petit)", "Les jupes sont moins ___ que les robes. (court)", "La soupe est ___ que la salade. (bon, comparatif)", "Ces chaussures sont trop ___ . (serré)"]);
A("NP3.3", "1. chères • 2. longue • 3. grandes • 4. élégante • 5. petite • 6. courtes • 7. meilleure • 8. serrées");
EX("Bài NP3.4 (Bậc 4) So sánh hai người, hai món đồ", "Comparez deux vêtements et deux personnes de votre famille. Écrivez 5 phrases avec plus, moins, aussi, très et trop.", ["___"]);
A("NP3.4", "Bài mẫu: Mon manteau est plus chaud que ma veste, mais il est moins joli. Mes bottes sont trop serrées. Ma mère est moins grande que mon père. Mon frère est aussi grand que moi. Il est très drôle !");

H2("3.4 Khuyên người khác: il faut, devoir, mệnh lệnh thức");
H3("a) Văn bản dẫn nhập: les conseils du docteur Santé");
P("_Vous toussez ? Vous êtes fatigué ? Voici les conseils du docteur Santé ! Il faut dormir huit heures par nuit. Buvez beaucoup d'eau et mangez des fruits. Lavez-vous les mains avant les repas. Reposez-vous le week-end. Il ne faut pas fumer. Ne regardez pas votre téléphone au lit ! Vous avez de la fièvre depuis trois jours ? Vous devez aller chez le médecin. Et n'oubliez pas : il faut rire tous les jours !_");
H3("b) Quan sát");
EX("", "", ["Sau « il faut » động từ ở dạng nào?", "Trong « Reposez-vous », « vous » đứng ở đâu so với động từ?", "Ở câu cấm « Ne regardez pas », ne và pas đứng ở đâu?"]);
H3("c) Quy tắc");
T(["Cách khuyên", "Theo sau là", "Ví dụ"], [
  ["il faut", "động từ nguyên mẫu", "Il faut boire de l'eau."],
  ["il ne faut pas", "động từ nguyên mẫu", "Il ne faut pas fumer."],
  ["tu dois, vous devez", "động từ nguyên mẫu", "Vous devez rester au lit."],
  ["mệnh lệnh thức", "không có chủ ngữ", "Prends ce sirop. Prenez ce sirop."],
], W3);
T(["Động từ phản thân", "Khẳng định", "Phủ định"], [
  ["se reposer (tu)", "Repose-toi !", "Ne te repose pas !"],
  ["se reposer (vous)", "Reposez-vous !", "Ne vous reposez pas !"],
  ["se laver (tu)", "Lave-toi les mains !", "Ne te lave pas !"],
  ["se coucher (vous)", "Couchez-vous tôt !", "Ne vous couchez pas tard !"],
], W3);
B("**il faut** luôn ở ngôi **il**, dùng cho tất cả mọi người: _**Il faut** dormir_ (cần phải ngủ).");
B("Mệnh lệnh thức (ôn Chủ đề 5): bỏ chủ ngữ; động từ -er ngôi tu bỏ **s**: _tu manges_ → _**Mange** !_");
B("Câu khẳng định: đại từ đứng **sau** động từ, có gạch nối, **te** thành **toi**: _Repose-**toi** !_ Câu phủ định: đại từ quay về **trước**: _Ne **te** repose pas !_");
B("Khuyên nhẹ nhàng hơn: _Tu peux prendre un thé chaud._");
H3("d) Ví dụ");
["Il faut mettre un manteau aujourd'hui.", "Il ne faut pas manger trop de sucre.", "Couche-toi tôt ce soir !", "Ne prenez pas ce médicament sans ordonnance.", "Vous devez vous reposer deux jours.", "Lavez-vous les mains !", "Ne t'inquiète pas, ce n'est pas grave.", "Bois un thé chaud."].forEach(x => B("_" + x + "_"));
H3("e) Người Việt hay sai");
T(["Câu sai", "Câu đúng", "Giải thích"], [
  ["Il faut tu dors.", "Il faut dormir.", "il faut + nguyên mẫu"],
  ["Je faut partir.", "Il faut partir. / Je dois partir.", "falloir chỉ có ngôi il"],
  ["Te repose !", "Repose-toi !", "Khẳng định: đại từ đứng sau"],
  ["Ne repose-toi pas !", "Ne te repose pas !", "Phủ định: te đứng trước"],
  ["Manges des fruits !", "Mange des fruits !", "Động từ -er, ngôi tu: bỏ s"],
], W3);
H3("f) Bài tập");
EX("Bài NP4.1 (Bậc 1) Chọn dạng đúng", "Choisissez.", ["Il faut (dormir / dors) ___ .", "Tu (dois / doit) ___ te reposer.", "(Mange / Manges) ___ des légumes !", "Il ne faut pas (fumer / fumez) ___ .", "(Repose-toi / Te repose) ___ !", "(Il / On) ___ faut boire de l'eau.", "Vous devez (prendre / prenez) ___ ce sirop.", "Ne (te couche / couche-toi) ___ pas tard !", "(Lavez-vous / Vous lavez) ___ les mains !", "(N'oublie / N'oublies) ___ pas ton écharpe !"]);
A("NP4.1", "1. dormir • 2. dois • 3. Mange • 4. fumer • 5. Repose-toi • 6. Il • 7. prendre • 8. te couche • 9. Lavez-vous • 10. N'oublie");
EX("Bài NP4.2 (Bậc 2) Cho lời khuyên", "Conjuguez à l'impératif.", ["___ beaucoup d'eau ! (boire, vous)", "___ ton manteau ! (mettre, tu)", "___ chez le médecin ! (aller, vous)", "___ ce comprimé ! (prendre, tu)", "___ des fruits ! (manger, tu)", "___ au lit ! (rester, vous)", "___ tes exercices de gym ! (faire, tu)", "___ la bouche ! (ouvrir, vous)"]);
A("NP4.2", "1. Buvez • 2. Mets • 3. Allez • 4. Prends • 5. Mange • 6. Restez • 7. Fais • 8. Ouvrez");
EX("Bài NP4.3 (Bậc 3) Viết câu cấm", "Écrivez le contraire.", ["Mange ! → Ne ___ pas !", "Couchez-vous ! → Ne ___ pas !", "Il faut courir. → Il ___ courir.", "Prends ce médicament ! → Ne ___ pas ce médicament !", "Repose-toi ! → Ne ___ pas !", "Allez au travail ! → N'___ pas au travail !", "Il faut crier. → Il ___ crier.", "Mettez vos gants ! → Ne ___ pas vos gants !"]);
A("NP4.3", "1. mange • 2. vous couchez • 3. ne faut pas • 4. prends • 5. te repose • 6. allez • 7. ne faut pas • 8. mettez");
EX("Bài NP4.4 (Bậc 4) Lời khuyên cho bạn", "Votre ami(e) est toujours fatigué(e). Écrivez 5 conseils avec il faut, il ne faut pas, tu dois et l'impératif.", ["___"]);
A("NP4.4", "Bài mẫu: Il faut dormir huit heures par nuit. Couche-toi avant 23 h ! Il ne faut pas regarder ton téléphone au lit. Tu dois manger des fruits et boire de l'eau. Repose-toi le dimanche !");

H2("3.5 Thay danh từ bằng le, la, les");
H3("a) Văn bản dẫn nhập: au magasin de vêtements");
DLG([
  "**La vendeuse :** Bonjour, je peux vous aider ?",
  "**Mme Royer :** Oui, j'aime bien cette veste. Vous l'avez en bleu ?",
  "**La vendeuse :** Oui, la voilà. Vous voulez l'essayer ?",
  "**Mme Royer :** Oui, merci. Et ce pantalon, je le trouve très beau. Je peux le voir ?",
  "**La vendeuse :** Bien sûr. Les cabines sont là-bas. Vous les voyez ?",
  "**Mme Royer :** Oui, je les vois.",
  "**La vendeuse :** Alors, cette veste, elle vous plaît ?",
  "**Mme Royer :** Oui, je la prends ! Mais le pantalon, je ne le prends pas : il est trop serré.",
]);
H3("b) Quan sát");
EX("", "", ["Trong « je la prends », « la » thay cho từ nào?", "Đại từ đứng trước hay sau động từ đã chia?", "Trong « vous voulez l'essayer », « l' » đứng trước động từ nào?"]);
H3("c) Quy tắc");
T(["Thay cho", "Đại từ", "Ví dụ"], [
  ["danh từ giống đực số ít", "le", "Tu prends ce pull ? Oui, je le prends."],
  ["danh từ giống cái số ít", "la", "Tu mets cette robe ? Oui, je la mets."],
  ["trước nguyên âm", "l'", "Tu aimes ce sac ? Oui, je l'aime beaucoup."],
  ["danh từ số nhiều", "les", "Tu prends ces gants ? Oui, je les prends."],
], W3);
B("Đại từ đứng **trước động từ đã chia**: _Je **le** prends._ Tiếng Việt để sau (tôi lấy **nó**), tiếng Pháp để trước.");
B("Phủ định bao cả đại từ: _Je **ne** le prends **pas**._");
B("Có hai động từ: đại từ đứng trước **nguyên mẫu**: _Je peux **l'**essayer ? Je voudrais **les** voir._");
B("Dùng cho cả người: _Tu connais Marie ? Oui, je **la** connais bien._");
B("Chỉ thay danh từ đã xác định (le, la, les, ce, mon). Ở hiệu: _Je **le** prends_ là câu chốt mua hàng.");
H3("d) Ví dụ");
["Ces chaussures, je les adore !", "Ma montre ? Je la cherche partout.", "Ce sirop, tu le prends le soir.", "Vous connaissez ce médecin ? Oui, je le connais.", "Ton écharpe, tu ne la mets pas ?", "Je voudrais l'échanger, s'il vous plaît.", "Mes lunettes ! Je ne les trouve pas.", "Ce jean est super, je peux l'essayer ?"].forEach(x => B("_" + x + "_"));
H3("e) Người Việt hay sai");
T(["Câu sai", "Câu đúng", "Giải thích"], [
  ["Je prends le. (ý: lấy nó)", "Je le prends.", "Đại từ đứng trước động từ"],
  ["Cette robe, je le prends.", "Cette robe, je la prends.", "robe giống cái: la"],
  ["Je la aime.", "Je l'aime.", "Trước nguyên âm: l'"],
  ["Je le ne prends pas.", "Je ne le prends pas.", "ne đứng trước đại từ"],
  ["Je l'peux essayer ?", "Je peux l'essayer ?", "Đứng trước nguyên mẫu"],
], W3);
H3("f) Bài tập");
EX("Bài NP5.1 (Bậc 1) Chọn đại từ", "Choisissez.", ["Ce manteau ? Je (le / la) ___ prends.", "Cette jupe ? Je (la / le) ___ mets souvent.", "Ces bottes ? Je (les / la) ___ adore.", "Ton pull ? Je (l' / le) ___ aime bien.", "Mes gants ? Je (les / le) ___ cherche.", "La vendeuse ? Je (la / les) ___ connais.", "Le sirop ? Tu (le / l') ___ prends le soir.", "Cette veste ? Je peux (l' / la) ___ essayer ?", "Les lunettes ? Je ne (les / la) ___ trouve pas.", "Le docteur Blanc ? Tu (le / les) ___ appelles ?"]);
A("NP5.1", "1. le • 2. la • 3. les • 4. l' • 5. les • 6. la • 7. le • 8. l' • 9. les • 10. le");
EX("Bài NP5.2 (Bậc 2) Điền le, la, l', les", "Complétez avec le, la, l' ou les.", ["Tu prends cette écharpe ? Oui, je ___ prends.", "Vous connaissez ce magasin ? Oui, je ___ connais.", "Il met ses baskets ? Oui, il ___ met.", "Elle aime sa robe ? Oui, elle ___ adore.", "Tu vois la pharmacie ? Oui, je ___ vois.", "Vous prenez ces comprimés ? Oui, je ___ prends.", "Tu cherches ton bonnet ? Oui, je ___ cherche.", "Je peux essayer ce jean ? Oui, vous pouvez ___ essayer."]);
A("NP5.2", "1. la • 2. le • 3. les • 4. l' • 5. la • 6. les • 7. le • 8. l'");
EX("Bài NP5.3 (Bậc 3) Trả lời bằng đại từ", "Répondez avec un pronom.", ["Tu prends la veste ? → Oui, je ___ .", "Tu mets les gants ? → Oui, je ___ .", "Tu aimes ce sac ? → Oui, je ___ .", "Tu prends le pull ? → Non, je ___ .", "Tu connais les infirmières ? → Oui, je ___ .", "Tu portes la casquette ? → Non, je ___ .", "Tu cherches ton pyjama ? → Oui, je ___ .", "Tu achètes ces sandales ? → Non, je ___ ."]);
A("NP5.3", "1. la prends • 2. les mets • 3. l'aime • 4. ne le prends pas • 5. les connais • 6. ne la porte pas • 7. le cherche • 8. ne les achète pas");
EX("Bài NP5.4 (Bậc 4) Hội thoại ở cửa hàng", "Écrivez un petit dialogue (6 répliques) entre un client et un vendeur. Utilisez le, la, les au moins trois fois.", ["___"]);
A("NP5.4", "Bài mẫu: Bonjour, je cherche une chemise. Regardez cette chemise blanche. Elle est belle, je peux l'essayer ? Bien sûr, la cabine est à gauche. Elle me va bien, je la prends. Et ces chaussures ? Non, je ne les prends pas, elles sont trop chères.");

// ================= 4. GIAO TIẾP =================
BR();
H1("4. Giao tiếp");
dialog("4.1 [TP] Mua áo khoác", [
  "**La vendeuse :** Bonjour monsieur, je peux vous aider ?",
  "**Tuấn :** Bonjour. Je cherche un manteau pour l'hiver.",
  "**La vendeuse :** Vous faites quelle taille ?",
  "**Tuấn :** Je fais du M, je crois.",
  "**La vendeuse :** Regardez ce manteau gris, il est en laine.",
  "**Tuấn :** Il est beau ! Je peux l'essayer ?",
  "**La vendeuse :** Bien sûr, la cabine est au fond, à droite. Alors, il vous va ?",
  "**Tuấn :** Il est trop petit. Vous l'avez en L ?",
  "**La vendeuse :** Oui, le voilà.",
  "**Tuấn :** Parfait ! Il coûte combien ?",
  "**La vendeuse :** 90 euros, et il y a une réduction de 20 euros cette semaine.",
  "**Tuấn :** Très bien, je le prends !",
],
  "Người bán: Chào anh, tôi giúp được gì cho anh ạ? • Tuấn: Chào chị. Tôi tìm một cái áo khoác dày cho mùa đông. • Người bán: Anh mặc cỡ nào ạ? • Tuấn: Tôi mặc cỡ M, chắc vậy. • Người bán: Anh xem cái áo xám này, bằng len đấy ạ. • Tuấn: Đẹp quá! Tôi thử được không? • Người bán: Tất nhiên rồi, phòng thử ở cuối cửa hàng, bên phải. Thế nào, anh mặc có vừa không? • Tuấn: Chật quá. Chị có cỡ L không? • Người bán: Có, đây ạ. • Tuấn: Tuyệt! Bao nhiêu tiền vậy chị? • Người bán: 90 euro, và tuần này được giảm 20 euro. • Tuấn: Tốt quá, tôi lấy cái này!",
  ["Qu'est-ce que Tuấn cherche ?", "Le manteau est en quelle matière ?", "Où est la cabine ?", "Pourquoi est-ce que Tuấn demande un L ?", "Combien paie Tuấn ?"],
  "HT 4.1", "1. Un manteau (pour l'hiver). • 2. En laine. • 3. Au fond, à droite. • 4. Le M est trop petit. • 5. 70 euros.");
dialog("4.2 [TP] Khám bác sĩ", [
  "**Le docteur :** Bonjour madame, qu'est-ce qui vous arrive ?",
  "**Ngọc :** Bonjour docteur. Je suis très fatiguée et j'ai mal à la gorge.",
  "**Le docteur :** Depuis quand ?",
  "**Ngọc :** Depuis trois jours. Et je tousse la nuit.",
  "**Le docteur :** Vous avez de la fièvre ?",
  "**Ngọc :** Oui, 38,5 ce matin.",
  "**Le docteur :** Ouvrez la bouche, s'il vous plaît... Bon, c'est une petite grippe.",
  "**Ngọc :** Je peux aller au travail demain ?",
  "**Le docteur :** Non, vous devez rester au lit deux jours. Prenez ce sirop matin et soir et buvez beaucoup d'eau.",
  "**Ngọc :** D'accord. Merci, docteur.",
  "**Le docteur :** Voici votre ordonnance. Bon rétablissement !",
],
  "Bác sĩ: Chào chị, chị bị làm sao vậy? • Ngọc: Chào bác sĩ. Tôi rất mệt và bị đau họng. • Bác sĩ: Từ bao giờ? • Ngọc: Từ ba hôm nay. Ban đêm tôi còn ho nữa. • Bác sĩ: Chị có sốt không? • Ngọc: Có, sáng nay 38,5 độ. • Bác sĩ: Chị há miệng ra giúp tôi... Rồi, chị bị cúm nhẹ thôi. • Ngọc: Ngày mai tôi đi làm được không? • Bác sĩ: Không, chị phải nằm nghỉ hai ngày. Chị uống xi-rô này sáng và tối, và uống nhiều nước nhé. • Ngọc: Vâng. Cảm ơn bác sĩ. • Bác sĩ: Đơn thuốc của chị đây. Chúc chị mau khoẻ!",
  ["Où est-ce que Ngọc a mal ?", "Elle est malade depuis combien de jours ?", "Qu'est-ce qu'elle a ?", "Combien de jours est-ce qu'elle doit rester au lit ?", "Quand est-ce qu'elle doit prendre le sirop ?"],
  "HT 4.2", "1. À la gorge. • 2. Trois jours. • 3. Une petite grippe. • 4. Deux jours. • 5. Matin et soir.");
dialog("4.3 [JR] Ở phòng y tế của trường", [
  "**L'infirmière :** Entre ! Qu'est-ce que tu as ?",
  "**Bảo :** Bonjour madame. J'ai mal au genou.",
  "**L'infirmière :** Montre-moi. Oh, ça saigne un peu ! Tu fais du skate dans la cour ?",
  "**Bảo :** Non, je joue au foot. Mais mes baskets sont trop grandes et je tombe souvent.",
  "**L'infirmière :** Assieds-toi là. Je nettoie, et je mets un pansement. Ça va ?",
  "**Bảo :** Aïe ! Oui, ça va.",
  "**L'infirmière :** Tu as mal à la tête ?",
  "**Bảo :** Non, pas du tout.",
  "**L'infirmière :** Bon. Pas de sport aujourd'hui, et il faut changer de chaussures !",
  "**Bảo :** D'accord. Vous appelez ma mère ?",
  "**L'infirmière :** Oui, je l'appelle maintenant. Tu peux retourner en classe.",
],
  "Cô y tá: Vào đi! Em bị sao thế? • Bảo: Em chào cô. Em bị đau đầu gối. • Cô y tá: Cho cô xem nào. Ôi, chảy máu một chút này! Em trượt ván trong sân à? • Bảo: Không ạ, em đá bóng. Nhưng giày em rộng quá nên em hay ngã. • Cô y tá: Ngồi xuống đây. Cô rửa sạch rồi dán băng nhé. Ổn không? • Bảo: Ái! Vâng, em ổn. • Cô y tá: Em có đau đầu không? • Bảo: Không ạ, không đau chút nào. • Cô y tá: Được rồi. Hôm nay không chơi thể thao, và phải đổi giày đi nhé! • Bảo: Vâng ạ. Cô gọi cho mẹ em ạ? • Cô y tá: Ừ, cô gọi ngay bây giờ. Em về lớp được rồi.",
  ["Où est-ce que Bảo a mal ?", "Quel sport fait Bảo ?", "Pourquoi est-ce que Bảo tombe souvent ?", "Qu'est-ce que l'infirmière met sur le genou ?", "Qui est-ce que l'infirmière appelle ?"],
  "HT 4.3", "1. Au genou. • 2. Du foot. • 3. Ses baskets sont trop grandes. • 4. Un pansement. • 5. La mère de Bảo.");
dialog("4.4 [JR] Chuẩn bị va li đi trượt tuyết", [
  "**Manon :** Alors, ta valise pour le ski est prête ?",
  "**Vinh :** Presque ! J'ai deux jeans, trois tee-shirts et un short.",
  "**Manon :** Un short ? Il fait moins 5 à la montagne !",
  "**Vinh :** Ah... Alors, qu'est-ce que je dois prendre ?",
  "**Manon :** Des pulls, un bonnet, des gants et une écharpe.",
  "**Vinh :** Je n'ai pas de gants. Je peux les acheter là-bas ?",
  "**Manon :** Là-bas, c'est plus cher. J'ai des gants noirs, tu veux les essayer ?",
  "**Vinh :** Oui, merci ! Et pour les pieds ?",
  "**Manon :** Prends des bottes et des chaussettes en laine.",
  "**Vinh :** D'accord. Et mon maillot de bain, je le laisse à la maison ?",
  "**Manon :** Non, prends-le ! Il y a une piscine à l'hôtel !",
],
  "Manon: Sao rồi, va li đi trượt tuyết của bạn xong chưa? • Vinh: Gần xong rồi! Mình có hai quần bò, ba áo phông và một quần soóc. • Manon: Quần soóc á? Trên núi âm 5 độ đấy! • Vinh: À... Thế mình phải mang gì? • Manon: Áo len, mũ len, găng tay và khăn quàng. • Vinh: Mình không có găng tay. Mình mua ở đó được không? • Manon: Ở đó đắt hơn. Mình có đôi găng đen, bạn thử không? • Vinh: Có, cảm ơn bạn! Còn chân thì sao? • Manon: Mang bốt và tất len đi. • Vinh: Đồng ý. Thế đồ bơi thì mình để ở nhà à? • Manon: Không, mang đi chứ! Khách sạn có bể bơi mà!",
  ["Où va Vinh ?", "Quel temps fait-il là-bas ?", "Qu'est-ce que Vinh n'a pas ?", "Les chaussettes sont en quelle matière ?", "Pourquoi est-ce que Vinh doit prendre son maillot de bain ?"],
  "HT 4.4", "1. Au ski (à la montagne). • 2. Il fait moins 5. • 3. Des gants. • 4. En laine. • 5. Il y a une piscine à l'hôtel.");
H2("4.5 Mẫu câu chức năng");
T(["Chức năng", "Mẫu câu", "Ghi chú"], [
  ["Nói cần mua gì", "Je cherche un pantalon noir.", ""],
  ["Hỏi cỡ", "Vous faites quelle taille ? / Quelle est votre pointure ?", "taille: quần áo; pointure: giày"],
  ["Nói cỡ", "Je fais du 38. / Je fais du 41.", ""],
  ["Xin thử", "Je peux l'essayer, s'il vous plaît ?", ""],
  ["Nhận xét", "Il me va bien. / Elle est trop grande.", ""],
  ["Hỏi màu, cỡ khác", "Vous l'avez en bleu ? / Vous l'avez en L ?", ""],
  ["Quyết định mua", "Je le prends ! / Je la prends !", "Hợp giống với món đồ"],
  ["Không mua", "Je vais réfléchir, merci.", ""],
  ["Đổi hàng", "Je voudrais échanger ce pull : il est trop petit.", "Mang theo ticket de caisse"],
  ["Hỏi bị làm sao", "Qu'est-ce que tu as ? / Où est-ce que vous avez mal ?", ""],
  ["Nói triệu chứng", "J'ai mal au ventre et j'ai de la fièvre depuis hier.", ""],
  ["Đặt lịch khám", "Je voudrais un rendez-vous avec le docteur Blanc.", ""],
  ["Hỏi mua thuốc", "Vous avez quelque chose contre la toux ?", ""],
  ["Hỏi cách dùng", "Je dois le prendre combien de fois par jour ?", ""],
  ["Khuyên", "Repose-toi ! / Il faut boire de l'eau.", ""],
  ["Chúc", "Bon rétablissement ! / Soigne-toi bien !", ""],
], W3);
H2("4.6 Đóng vai");
EX("", null, [
  "**Tình huống 1 (dùng chung). Mua quần áo cho một bữa tiệc.** Thẻ vai A: khách. Thẻ vai B: người bán.",
  "**Tình huống 2 [TP]. Ở hiệu thuốc.** Thẻ vai A: người bệnh. Thẻ vai B: dược sĩ.",
  "**Tình huống 2 [JR]. Bạn bị ốm.** Thẻ vai A: người ốm. Thẻ vai B: bạn cùng lớp.",
  "**Tình huống 3 (dùng chung). Đổi giày chật.** Thẻ vai A: khách. Thẻ vai B: người bán.",
]);

// ================= 5. NGỮ ÂM =================
H1("5. Ngữ âm và chính tả");
H2("5.1 Âm [s] và [z]");
P("**[s]** giống « x » trong « xa »: hơi thoát ra, cổ họng **không rung**. **[z]** giống « d » trong « da » của giọng Hà Nội: cổ họng **rung**. Đặt tay lên cổ để kiểm tra. Đọc nhầm là đổi nghĩa: _ils sont_ (họ là) và _ils ont_ (họ có).");
T(["Âm", "Cách viết", "Ví dụ"], [
  ["[s]", "s đầu từ, ss, c trước e và i, ç, t trong -tion", "le sac, essayer, la ceinture, le garçon, la réduction"],
  ["[z]", "s giữa hai nguyên âm, z", "la chemise, la blouse, le magasin, onze"],
  ["[z]", "nối âm của s, x với nguyên âm sau", "les oreilles, deux heures, vous avez"],
], W3);
P("20 từ luyện: _le sac, la santé, essayer, les chaussures, la ceinture, le garçon, la réduction, tousser, le sirop, la chaussette ; la chemise, le magasin, onze, la cuisine, les oreilles, les yeux, des amis, la valise, vous avez, deux heures_.");
T(["[s]", "[z]"], [
  ["ils sont (họ là)", "ils ont (họ có)"], ["le poisson (con cá)", "le poison (chất độc)"], ["le dessert (món tráng miệng)", "le désert (sa mạc)"], ["le coussin (cái gối tựa)", "le cousin (anh em họ)"], ["la caisse (quầy thu tiền)", "la case (ô vuông)"], ["nous savons (chúng tôi biết)", "nous avons (chúng tôi có)"],
], W2);
EX("Bài NA1. Nghe và chọn (Bậc 1)", "[AUDIO: CD8-PHON-01] Écoutez : vous entendez [s] ou [z] ?", ["le dessert", "le désert", "ils ont", "ils sont", "la chemise", "essayer", "le magasin", "la ceinture", "le cousin", "le coussin"]);
NOTE("Bản chép lời:", "1. dessert • 2. désert • 3. ils ont • 4. ils sont • 5. chemise • 6. essayer • 7. magasin • 8. ceinture • 9. cousin • 10. coussin");
A("NA1", "1. [s] • 2. [z] • 3. [z] • 4. [s] • 5. [z] • 6. [s] • 7. [z] • 8. [s] • 9. [z] • 10. [s]");
H2("5.2 Âm [p] và [b]");
P("**[b]** giống « b » tiếng Việt, cổ họng rung. **[p]** cũng mím môi nhưng cổ họng **không rung**. Tiếng Việt ít có « p » ở đầu từ nên người học hay đọc _pull_ thành « bull ». Cách tập: mím môi, đẩy hơi ra mà chưa phát tiếng, rồi mới đọc nguyên âm. Trong tiếng Pháp [p] bật hơi rất nhẹ, không mạnh như tiếng Anh.");
T(["Âm", "Đầu từ", "Giữa hoặc cuối từ"], [
  ["[p]", "le pull, le pantalon, le pied, la pointure", "le chapeau, le comprimé, la jupe, la grippe"],
  ["[b]", "le bonnet, la botte, le bras, la bouche", "la robe, la jambe, le cabinet, un bobo"],
], W3);
P("20 từ luyện: _le pull, le pantalon, le pied, le pyjama, la peau, la pharmacie, le chapeau, la jupe, la grippe, le sirop (p câm) ; le bonnet, les bottes, le bras, la bouche, les baskets, la robe, la jambe, blanc, le bébé, bleu_.");
T(["[p]", "[b]"], [
  ["le pain (bánh mì)", "le bain (việc tắm)"], ["la peau (da)", "beau (đẹp)"], ["la poule (gà mái)", "la boule (quả bóng nhỏ)"], ["le port (cảng)", "le bord (bờ, mép)"], ["la pierre (hòn đá)", "la bière (bia)"], ["les poissons (những con cá)", "les boissons (đồ uống)"],
], W2);
EX("Bài NA2. Nghe và chọn (Bậc 1)", "[AUDIO: CD8-PHON-02] Écoutez et choisissez : [p] ou [b] ?", ["le pain", "le bain", "la peau", "beau", "la boisson", "le poisson", "la poule", "la boule", "la pierre", "la bière"]);
NOTE("Bản chép lời:", "1. pain • 2. bain • 3. peau • 4. beau • 5. boisson • 6. poisson • 7. poule • 8. boule • 9. pierre • 10. bière");
A("NA2", "1. [p] • 2. [b] • 3. [p] • 4. [b] • 5. [b] • 6. [p] • 7. [p] • 8. [b] • 9. [p] • 10. [b]");
P("5 câu luyện:");
["Ils ont six chemises roses.", "Mes cousins sont dans le magasin.", "Prends ton pull et ton pantalon bleu.", "La robe blanche est plus belle que la jupe.", "Le bébé a mal à la bouche et au bras."].forEach(x => B("_" + x + "_"));
H2("5.3 Chính tả: dictée");
P("[AUDIO: CD8-PHON-03] Nghe và viết (đọc 3 lần).");
NOTE("Bản chép lời dictée:", "Ce matin, Zoé est malade. Elle a mal à la gorge et elle tousse. Elle met un pull et une écharpe et elle va chez le médecin. Il dit : « Vous avez un rhume. Prenez ce sirop et reposez-vous. » Zoé passe à la pharmacie, puis elle dort toute la journée.");
P("Điểm cần chú ý khi chữa:");
["_elle a mal **à la** gorge_ (a động từ, à giới từ có dấu)", "_elle tousse, elle passe_ (ss đọc [s])", "_elle met_ (t câm, một chữ t)", "_chez le médecin_, _à la pharmacie_", "_Prenez_, _reposez-vous_ (đuôi -ez, gạch nối)", "_rhume_, _pharmacie_ (chữ h câm, ph đọc [f])"].forEach(x => B(x));
H2("5.4 Câu đọc nhanh");
B("_Ces six saucissons-ci sont six sous._ (luyện [s])");
B("_Zoé choisit seize chemises roses._ (luyện [s] và [z])");
B("_Papa porte un beau bonnet bleu et une petite botte blanche._ (luyện [p] và [b])");

// ================= 6. ĐỌC HIỂU =================
BR();
H1("6. Đọc hiểu theo chủ đề");
H2("6.1 [TP] Quảng cáo giảm giá");
P("_BOUTIQUE LILAS : LES SOLDES COMMENCENT ! Du mercredi 8 janvier au samedi 1er février._");
P("_Femme : robes et jupes, 30 % de réduction. Homme : costumes et chemises, 40 %. Manteaux : tous à 60 euros !_");
P("_Chaussures au premier étage : pour une paire achetée, la deuxième est à moitié prix._");
P("_Horaires : du lundi au samedi, de 10 h à 19 h 30. Ouvert aussi le dimanche 12 janvier._");
P("_Vous voulez échanger un article ? Vous avez 14 jours. Gardez votre ticket de caisse ! Attention : on ne peut pas échanger les maillots de bain et les sous-vêtements._");
P("_Boutique Lilas, 25 rue des Tanneurs. Tél. : 04 65 71 30 12._");
EX("Câu hỏi", "Répondez.", ["Les soldes commencent quel jour ?", "Quelle est la réduction sur les chemises ?", "Combien coûte un manteau ?", "Les chaussures sont à quel étage ?", "La boutique ferme à quelle heure ?", "On a combien de jours pour échanger un article ?", "Qu'est-ce qu'il faut garder ?", "Vrai ou faux : on peut échanger un maillot de bain. Justifiez."]);
A("6.1 [TP]", "1. Le mercredi 8 janvier. • 2. 40 %. • 3. 60 euros. • 4. Au premier étage. • 5. À 19 h 30. • 6. 14 jours. • 7. Le ticket de caisse. • 8. Faux : « on ne peut pas échanger les maillots de bain ».");
H2("6.1 [JR] Thông báo của phòng y tế");
P("_COLLÈGE VICTOR-HUGO. L'INFIRMERIE._");
P("_L'infirmière, Mme Carlier, est là le lundi, le mardi, le jeudi et le vendredi, de 8 h 30 à 16 h. Bureau 4, à côté du CDI._");
P("_Tu es malade ou tu as mal ? Demande un mot à ton professeur et viens avec un camarade._");
P("_C'est l'hiver : attention à la grippe ! Lave-toi les mains, mets un manteau dans la cour et bois de l'eau._");
P("_Tu as une allergie ? Il faut le dire à l'infirmière avant la sortie du 6 février._");
P("_Jeudi à 13 h, atelier « Bien dormir » en salle 9. C'est gratuit et ouvert à toutes les classes !_");
EX("Câu hỏi", "Répondez.", ["Comment s'appelle l'infirmière ?", "Quel jour d'école est-ce que l'infirmière n'est pas là ?", "L'infirmerie est à côté de quoi ?", "Avec qui est-ce qu'il faut venir ?", "Citez un conseil contre la grippe.", "La sortie est à quelle date ?", "Vrai ou faux : il faut payer pour l'atelier. Justifiez."]);
A("6.1 [JR]", "1. Mme Carlier. • 2. Le mercredi. • 3. À côté du CDI. • 4. Avec un camarade. • 5. Se laver les mains, mettre un manteau ou boire de l'eau. • 6. Le 6 février. • 7. Faux : « C'est gratuit ».");
H2("6.2 [TP] Email xin nghỉ ốm");
P("_De : Camille Besson. À : Monsieur Garnier. Objet : absence._");
P("_Bonjour Monsieur,_");
P("_Je ne peux pas venir au bureau aujourd'hui, je suis malade. J'ai de la fièvre et j'ai mal au dos et à la tête. J'ai rendez-vous chez le médecin à 11 h 15._");
P("_La réunion avec les clients est demain à 9 h. Ma collègue Sonia peut la préparer : les documents sont sur mon bureau, dans un dossier vert._");
P("_Je vous envoie mon arrêt de travail cet après-midi. Je pense revenir jeudi._");
P("_Merci de votre compréhension. Cordialement, Camille Besson_");
EX("Câu hỏi", "Répondez.", ["Pourquoi est-ce que Camille ne vient pas au bureau ?", "Où est-ce qu'elle a mal ?", "À quelle heure est son rendez-vous ?", "La réunion est quand ?", "Qui peut préparer la réunion ?", "Où sont les documents ?", "Qu'est-ce que Camille envoie cet après-midi ?", "Elle pense revenir quel jour ?"]);
A("6.2 [TP]", "1. Elle est malade. • 2. Au dos et à la tête. • 3. À 11 h 15. • 4. Demain à 9 h. • 5. Sonia (sa collègue). • 6. Sur son bureau, dans un dossier vert. • 7. Son arrêt de travail. • 8. Jeudi.");
H2("6.2 [JR] Tin nhắn trước buổi tiệc hoá trang");
P("_Salut Trang !_");
P("_Samedi, c'est mon anniversaire et je fais une fête déguisée chez moi, à 15 h. Le thème, c'est « les couleurs » ! Chaque ami porte une seule couleur, de la tête aux pieds._");
P("_Moi, je suis en jaune : robe jaune, chaussettes jaunes et même un chapeau jaune ! Karim est en vert et Louise est en rouge. Toi, tu peux venir en bleu ? Je sais que tu adores cette couleur._");
P("_Mets des chaussures confortables, parce qu'on va danser ! Et prends un pull : le soir, on mange dans le jardin et il fait froid._");
P("_Hugo ne vient pas, il a mal au pied. Réponds-moi avant jeudi. Bisous, Clara_");
EX("Câu hỏi", "Répondez.", ["La fête est quel jour ?", "Quel est le thème de la fête ?", "De quelle couleur est la robe de Clara ?", "Qui est en vert ?", "Pourquoi est-ce qu'il faut mettre des chaussures confortables ?", "Pourquoi est-ce qu'il faut prendre un pull ?", "Pourquoi est-ce que Hugo ne vient pas ?"]);
A("6.2 [JR]", "1. Samedi. • 2. Les couleurs. • 3. Jaune. • 4. Karim. • 5. On va danser. • 6. Le soir, il fait froid (on mange dans le jardin). • 7. Il a mal au pied.");

// ================= 7. LUYỆN ĐỀ =================
BR();
H1("7. Luyện dạng đề DELF A1");
H2("7.1 Trọng tâm 1: Compréhension de l'oral bài 4 (ghép tình huống với hình)");
NOTE("Format:", "Bạn nghe **5 hội thoại rất ngắn** và nhìn **6 hình**. Ghép mỗi hội thoại với một hình; **một hình thừa**. Mỗi hình đúng được 2 điểm, cả bài **10 điểm**: đây là bài nhiều điểm nhất của phần Nghe. Bạn được nghe 2 lần.");
H3("Làm bài từng bước");
EX("", null, [
  "**Trước khi nghe:** nhìn 6 hình, gọi thầm tên nơi chốn hoặc đồ vật bằng tiếng Pháp: _la pharmacie, la gare, le restaurant_.",
  "**Đoán từ khoá cho mỗi hình:** hiệu thuốc sẽ có _médicament, sirop_; cửa hàng quần áo sẽ có _taille, essayer_.",
  "**Nghe lần 1:** ghi số tình huống dưới hình khi chắc chắn. Chưa chắc thì viết bằng bút chì và nghe tiếp.",
  "**Nghe lần 2:** chỉ tập trung vào tình huống còn trống và hai hình dễ lẫn.",
  "**Cuối cùng:** kiểm tra đủ 5 số từ 1 đến 5, mỗi số dùng một lần, còn đúng một hình trống.",
]);
H3("Từ khoá theo nơi chốn");
T(["Nơi trong hình", "Từ hay nghe thấy", "Câu hay gặp"], [
  ["la pharmacie", "sirop, comprimé, ordonnance", "Vous avez quelque chose contre la toux ?"],
  ["le cabinet du médecin", "mal, fièvre, depuis", "Où est-ce que vous avez mal ?"],
  ["le magasin de vêtements", "taille, essayer, cabine", "Vous l'avez en bleu ?"],
  ["le magasin de chaussures", "pointure, paire, serré", "Vous faites du combien ?"],
  ["le restaurant", "carte, plat, addition", "Vous avez choisi ?"],
  ["la gare", "billet, quai, train", "Un aller-retour pour Lyon, s'il vous plaît."],
  ["l'école", "classe, devoirs, professeur", "Ouvrez vos livres page 12."],
  ["la maison", "clés, dîner, chambre", "À table !"],
], W3);
H3("Bẫy thường gặp");
T(["Bẫy", "Ví dụ", "Cách xử lý"], [
  ["Một từ xuất hiện nhưng không phải chủ đề", "« J'ai mal aux pieds, ces chaussures sont trop petites ! Vous avez du 40 ? »", "Không phải phòng khám: câu cuối cho biết đang ở cửa hàng giày"],
  ["Hai hình gần giống nhau", "hiệu thuốc và phòng khám", "Mua, giá tiền: pharmacie. Hỏi triệu chứng: médecin"],
  ["Bỏ trống vì chưa chắc", "Còn 2 hình, 1 tình huống", "Luôn điền: sai không bị trừ điểm"],
  ["Dừng lại quá lâu ở một tình huống", "Lỡ luôn tình huống sau", "Bỏ qua, chờ lần nghe thứ hai"],
], W3);
H3("Bài nghe 1 (10 điểm)");
P("[AUDIO: CD8-CO-01] _Vous allez entendre 5 petits dialogues correspondant à 5 situations différentes. Associez chaque situation à une image. Attention : il y a 6 images mais seulement 5 situations._");
P("[HÌNH: 6 hình: A. hiệu thuốc; B. cửa hàng giày; C. nha sĩ; D. lớp học; E. bể bơi; F. nhà hàng]");
NOTE("Bản chép lời:", "Situation 1. « Vous avez cette paire en 39 ? » « Oui, asseyez-vous, vous pouvez les essayer. » • Situation 2. « Ouvrez grand la bouche. C'est quelle dent ? » « Celle-ci, à gauche. » • Situation 3. « Mets ton bonnet ! » « Oui maman. L'eau est froide ? » • Situation 4. « Je voudrais un sirop pour la toux. » « Pour un adulte ou un enfant ? » • Situation 5. « Qui est absent aujourd'hui ? » « Thomas, madame. Il est malade. »");
A("Bài nghe 1", "A: 4 • B: 1 • C: 2 • D: 5 • E: 3 • F: không dùng");
H3("Bài nghe 2 (10 điểm)");
P("[AUDIO: CD8-CO-02] _Associez chaque situation à une image._");
P("[HÌNH: 6 hình: A. áo mưa; B. kính; C. váy; D. găng tay; E. va li; F. đồng hồ đeo tay]");
NOTE("Bản chép lời:", "Situation 1. « Je ne vois pas bien le tableau. » « Mets-les, elles sont sur ta table ! » • Situation 2. « Elle est magnifique ! C'est pour le mariage ? » « Oui, mais elle est un peu longue. » • Situation 3. « Il est quelle heure ? » « Je ne sais pas, elle ne marche plus. » • Situation 4. « J'ai froid aux mains ! » « Tiens, prends-les. » • Situation 5. « Elle est trop lourde ! » « C'est normal, il y a tous tes vêtements dedans. »");
A("Bài nghe 2", "A: không dùng • B: 1 • C: 2 • D: 4 • E: 5 • F: 3");
NOTE("Chiến lược rút ra:", "1. Gọi tên 6 hình bằng tiếng Pháp trước khi nghe. 2. Nghe cả tình huống rồi mới quyết định, câu cuối thường là câu rõ nhất. 3. Đại từ _le, la, les_ cho biết giống và số của đồ vật: _Mets-**les**_ là đồ số nhiều. 4. Không bỏ trống hình nào khi còn tình huống.");

H2("7.2 Trọng tâm 2: Production orale phần 3 (mua quần áo, mua thuốc)");
NOTE("Format:", "Phần 3 là đóng vai mua bán với giám khảo trong khoảng 2 phút (đã học ở Chủ đề 4). Ở chủ đề này, tình huống hay gặp là **cửa hàng quần áo, cửa hàng giày, hiệu thuốc**. Bạn có hình đồ vật kèm giá và tiền giả.");
H3("Sáu bước của một lần mua quần áo");
T(["Bước", "Câu của bạn", "Giám khảo có thể nói"], [
  ["1. Chào, nói cần gì", "Bonjour madame, je cherche une chemise.", "Pour vous ? Pour une occasion spéciale ?"],
  ["2. Nói cỡ, màu", "Je fais du 40. Je la voudrais en blanc.", "Désolé, je n'ai plus de blanc."],
  ["3. Thử", "Je peux l'essayer ?", "Oui, les cabines sont à gauche."],
  ["4. Nhận xét", "Elle est trop grande. Vous avez plus petit ?", "Voilà un 38."],
  ["5. Hỏi giá", "Elle coûte combien ?", "35 euros."],
  ["6. Trả tiền, chào", "Je la prends. Voilà 40 euros. Merci, au revoir !", "Et 5 euros de monnaie."],
], W3);
H3("Khi có trục trặc");
T(["Giám khảo nói", "Bạn đáp"], [
  ["Je n'ai plus votre taille.", "Dommage ! Vous avez un autre modèle ?"],
  ["C'est 80 euros.", "C'est trop cher pour moi. Vous avez moins cher ?"],
  ["Vous préférez le bleu ou le noir ?", "Je préfère le noir."],
  ["C'est pour un adulte ou un enfant ?", "C'est pour ma fille, elle a six ans."],
  ["Vous payez comment ?", "En espèces. / Par carte, s'il vous plaît."],
], W2);
H3("Đề 1 [TP]");
P("_Vous êtes dans un magasin de vêtements en France. Vous achetez une tenue pour le mariage d'un ami. Vous demandez la taille, la couleur et le prix, vous essayez et vous payez._");
P("**Bài mẫu:** _Bonjour madame. Je cherche un costume pour un mariage. Je fais du 48. Vous l'avez en bleu ? Très bien, je peux l'essayer ? Il me va bien, mais le pantalon est trop long. Ah, c'est plus court, parfait ! Le costume coûte combien ? 110 euros, d'accord. Je voudrais aussi une chemise blanche. Ça fait combien en tout ? Je les prends. Voilà 140 euros. Merci beaucoup, au revoir !_");
H3("Đề 1 [JR]");
P("_Tu es dans un magasin de sport. Tu achètes des baskets et des chaussettes pour le cours de sport. Tu as 50 euros. Tu demandes la pointure et les prix, tu essaies et tu paies._");
P("**Bài mẫu:** _Bonjour monsieur ! Je cherche des baskets pour le cours de sport. Je fais du 38. Je peux essayer les blanches, s'il vous plaît ? Elles sont trop serrées. Vous les avez en 39 ? Elles sont très confortables ! Elles coûtent combien ? 40 euros, d'accord. Et les chaussettes noires ? 5 euros ? Je les prends aussi. Voilà 50 euros. Merci, au revoir !_");
H3("Đề 2 [TP]");
P("_Vous êtes à la pharmacie. Vous êtes malade depuis deux jours. Vous expliquez votre problème, vous demandez un médicament, le prix et comment le prendre._");
P("**Bài mẫu:** _Bonjour madame. Je suis malade depuis deux jours. Je tousse et j'ai mal à la gorge. Non, je n'ai pas de fièvre. Vous avez un sirop, s'il vous plaît ? Je dois le prendre combien de fois par jour ? Trois fois, d'accord. Il coûte combien ? 7 euros 50. Je voudrais aussi des mouchoirs. Voilà 10 euros. Merci, bonne journée !_");
H3("Đề 2 [JR]");
P("_Tu es dans un magasin de vêtements. Tu achètes un cadeau pour l'anniversaire de ton frère : une casquette ou un tee-shirt. Tu as 20 euros. Tu demandes la couleur, la taille et le prix._");
P("**Bài mẫu:** _Bonjour madame ! Je cherche un cadeau pour mon frère. Il a dix ans. Elle est combien, cette casquette ? 22 euros ? C'est trop cher pour moi, j'ai 20 euros. Et ce tee-shirt ? 15 euros, super ! Vous l'avez en vert ? Mon frère adore le vert. Il fait du 10 ans. Très bien, je le prends. Vous pouvez faire un paquet cadeau ? Merci beaucoup, au revoir !_");

// ================= 8. ÔN LẠI =================
H1("8. Ôn lại Chủ đề 1 đến 7");
EX("Bài ÔL1. Tổng hợp", "Choisissez ou complétez.", [
  "Vous ___ (avoir) quel âge ?", "Ils habitent ___ (au / en) Japon.", "Elle ___ (parler) trois langues.", "Quatre-vingt-dix, c'est ___ (en chiffres).",
  "C'est ___ (mon / ma) amie Julie.", "Mes cousines sont ___ (sportif).", "Je ___ (se coucher) à 23 h.", "Le magasin est ouvert ___ (de / en) 9 h à 19 h.",
  "Il ___ (prendre) le bus tous les matins.", "Tu veux ___ (du / de la) thé ?", "Je voudrais une bouteille ___ eau.", "Il n'y a plus ___ fromage.",
  "La pharmacie est ___ (au / à la) coin de la rue.", "___ (Tourner, vous) à gauche après la banque.", "___ (Cette / Cet) armoire est très grande.", "Il y a des rideaux ___ (vert) dans le salon.",
  "Nous jouons ___ (aux / des) cartes.", "Tu ___ (devoir) faire tes devoirs.", "J'aime ___ (danser / danse) le samedi soir.", "___ (Il fait / Il y a) du soleil aujourd'hui.",
]);
A("ÔL1", "1. avez • 2. au • 3. parle • 4. 90 • 5. mon • 6. sportives • 7. me couche • 8. de • 9. prend • 10. du • 11. d' • 12. de • 13. au • 14. Tournez • 15. Cette • 16. verts • 17. aux • 18. dois • 19. danser • 20. Il y a");

// ================= 9. KIỂM TRA =================
BR();
H1("9. Bài kiểm tra cuối chủ đề (25 điểm, 25 phút)");
H2("A. Nghe (6 điểm)");
P("[AUDIO: CD8-TEST-01] Nghe 2 lần.");
EX("", "Répondez.", ["Qui téléphone ? A. Une pharmacie  B. Un cabinet médical  C. Un magasin  (1 point)", "Le nouveau rendez-vous est quel jour ? (1 point)", "À quelle heure ? (2 points)", "Le cabinet est à quel étage ? (1 point)", "Qu'est-ce qu'il faut apporter ? A. La carte Vitale  B. Un pull  C. Un sirop  (1 point)"]);
NOTE("Bản chép lời:", "Bonjour madame Phạm, ici le cabinet du docteur Faure. Votre rendez-vous de mardi est annulé : le docteur est malade. Nous vous proposons vendredi à 14 h 45. Attention, le cabinet est maintenant au deuxième étage. N'oubliez pas votre carte Vitale. Merci et bonne journée !");
H2("B. Từ vựng và ngữ pháp (9 điểm)");
EX("", "Complétez.", ["Il fait froid, je ___ (mettre) mon manteau.", "J'ai mal ___ (au / à la) dos.", "Elle a mal ___ (aux / au) dents.", "Ce pull ___ (en / à) laine est chaud.", "La robe est plus chère ___ (que / de) la jupe.", "Il faut ___ (boire / bois) de l'eau.", "Tu es fatigué ? ___ (Repose-toi / Te repose) !", "Cette veste ? Je ___ (la / le) prends.", "Pour les chaussures, on dit la ___ (taille / pointure)."]);
H2("C. Đọc (5 điểm)");
P("_Salut Đức ! Je ne viens pas au cours de français ce soir : je suis malade. J'ai mal au ventre depuis hier et j'ai un peu de fièvre. Le médecin dit que je dois rester à la maison jusqu'à samedi. Tu peux prendre des notes pour moi, s'il te plaît ? J'ai aussi ton écharpe grise : je te la donne lundi. Merci ! Élodie_");
EX("", "Répondez.", ["Pourquoi est-ce qu'Élodie ne vient pas au cours ? (1 point)", "Où est-ce qu'elle a mal ? (1 point)", "Elle doit rester à la maison jusqu'à quel jour ? (1 point)", "Qu'est-ce que Đức doit faire ? (1 point)", "De quelle couleur est l'écharpe de Đức ? (1 point)"]);
H2("D. Viết (5 điểm)");
P("_Vous êtes malade. Vous écrivez un message à un(e) ami(e) : vous ne pouvez pas aller à sa fête, vous expliquez votre problème de santé et vous proposez un autre jour pour vous voir. (40 mots minimum)_");
P("Chấm:");
["có lời chào, lời kết, đủ 40 từ (1 đ)", "xin lỗi, nói bệnh, đề nghị ngày khác (2 đ)", "avoir mal à, devoir, ne pas pouvoir đúng (1,5 đ)", "từ nối và chính tả (0,5 đ)"].forEach(x => B(x));
A("Bài kiểm tra", "A. 1 B • 2 vendredi • 3 à 14 h 45 • 4 au deuxième étage • 5 A. B. 1 mets • 2 au • 3 aux • 4 en • 5 que • 6 boire • 7 Repose-toi • 8 la • 9 pointure. C. 1 elle est malade • 2 au ventre • 3 samedi • 4 prendre des notes • 5 grise. D. Theo thang chấm.");

// ================= 10. TỰ ĐÁNH GIÁ =================
H1("10. Tự đánh giá");
T(["Je peux...", "Tốt", "Tạm được", "Chưa"], [
  ["... nói hôm nay mình mặc gì, màu gì, chất liệu gì", "", "", ""],
  ["... hỏi cỡ, xin thử và nói vừa hay chật", "", "", ""],
  ["... chốt mua bằng « Je le prends, je la prends »", "", "", ""],
  ["... nói mình đau ở đâu (avoir mal au, à la, à l', aux)", "", "", ""],
  ["... nói mình đói, khát, lạnh, buồn ngủ bằng avoir", "", "", ""],
  ["... so sánh hai món đồ với plus, moins, aussi... que", "", "", ""],
  ["... khuyên người khác bằng il faut, devoir, mệnh lệnh thức", "", "", ""],
  ["... giải thích bệnh cho bác sĩ, dược sĩ hoặc y tá ở trường", "", "", ""],
  ["... ghép 5 hội thoại ngắn với 6 hình", "", "", ""],
  ["... phân biệt [s] với [z], [p] với [b]", "", "", ""],
], W4);

// ================= 11. FICHE MÉMO =================
H1("11. Phiếu tổng kết (Fiche mémo)");
T(["Mục", "Ghi nhớ"], [["Tổng kết", "Xem bản trực tuyến (docCd8.js, tomTat)"]], W2);

// ================= 12. ĐÁP ÁN =================
BR();
H1("12. Đáp án");
Object.entries(ANS).forEach(([k, v]) => { H3(k); P(v); });

// ================= 13. PHỤ LỤC =================
H1("13. Phụ lục giáo viên");
H2("13.1 Danh sách audio cần thu âm");
T(["Mã", "Nội dung", "Vị trí"], [
  ["CD8-VOC-01", "10 câu về quần áo, cơ thể, bệnh", "TV2"], ["CD8-PHON-01", "10 từ [s] / [z]", "NA1"], ["CD8-PHON-02", "10 từ [p] / [b]", "NA2"], ["CD8-PHON-03", "dictée", "5.3"],
  ["CD8-CO-01", "5 hội thoại ngắn, nơi chốn", "7.1 Bài nghe 1"], ["CD8-CO-02", "5 hội thoại ngắn, đồ vật", "7.1 Bài nghe 2"],
  ["CD8-TEST-01", "Tin nhắn thoại bài kiểm tra", "9 A"], ["(tùy chọn)", "4 hội thoại mục 4", "4.1 đến 4.4"],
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
