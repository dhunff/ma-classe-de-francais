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
kids.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 200 }, children: [new TextRun({ text: "Chủ đề 2. Famille et description (Gia đình và miêu tả người)", bold: true, size: 30, color: "2E6DB4" })] }));
kids.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 300 }, children: [new TextRun({ text: "Dùng cho DELF A1 tout public [TP] và DELF A1 Junior [JR]", italics: true })] }));
H1("0. Tổng quan chủ đề");
T(["Mục", "Nội dung"], [
  ["Mục tiêu giao tiếp", "Giới thiệu các thành viên trong gia đình • nói tình trạng hôn nhân • tả ngoại hình và tính cách một người • nói về vật nuôi • giới thiệu bạn bè, hàng xóm, bạn cùng lớp • hỏi về gia đình người khác • nhận ra một người qua lời tả"],
  ["Mục tiêu ngôn ngữ", "Tính từ sở hữu • mạo từ xác định, không xác định, pas de • hợp giống và số của tính từ • vị trí tính từ • c'est / il est • số 70 đến 100 • nghe phân biệt giống đực, giống cái • [ə] / [e]"],
  ["Kỹ năng DELF trọng tâm", "Compréhension des écrits: tin nhắn, email ngắn (mời, nhờ đón, giới thiệu người)"],
  ["Kỹ năng DELF phụ", "Production orale phần 1: câu hỏi về gia đình"],
  ["Thời lượng gợi ý", "6 buổi x 90 phút (kế hoạch chi tiết ở Phụ lục giáo viên)"],
  ["Nguồn", "Grammaire progressive du français, Débutant (adjectifs possessifs, articles, adjectifs) • Grammaire essentielle A1 • Vocabulaire essentiel du français A1 (la famille, la description physique, le caractère) • Communication progressive A1 (décrire une personne) • Phonétique essentielle du français (le féminin des adjectifs, [ə]/[e]) • L'Atelier A1, Unité 2 • Le Nouveau Taxi 1, Unité 2 et 3"],
], W2);

// ================= 1. KHỞI ĐỘNG =================
H1("1. Khởi động");
H2("1.1 Ai là ai?");
P("[HÌNH: cây gia đình ba thế hệ nhà Martin. Hàng trên: ông Pierre (75 tuổi, tóc bạc, đeo kính) và bà Jeanne (72 tuổi). Hàng giữa: con trai Paul (45 tuổi, có râu) và vợ Claire (43 tuổi, tóc vàng dài); con gái Sophie (40 tuổi, tóc nâu ngắn) và chồng Karim. Hàng dưới: con của Paul là Léo (16 tuổi, cao) và Emma (12 tuổi, tóc xoăn); con của Sophie là bé Inès (5 tuổi). Bên cạnh Emma có con chó Rex]");
EX("", "Nhìn tranh và trả lời bằng tiếng Việt hoặc tiếng Pháp nếu em biết.", [
  "Ai là người nhiều tuổi nhất trong gia đình?",
  "Léo và Emma là gì của nhau?",
  "Sophie là gì của Léo?",
  "Inès là gì của Emma?",
  "Gia đình có vật nuôi gì?",
  "Em đoán: « grand-père », « tante », « cousine » nghĩa là gì?",
]);
H2("1.2 Gia đình Việt Nam và gia đình Pháp");
P("Trong tiếng Việt, ta phân biệt bác, chú, cô, dì, cậu (bên nội, bên ngoại, lớn tuổi hay nhỏ tuổi hơn bố mẹ). Tiếng Pháp đơn giản hơn: **oncle** là mọi người đàn ông anh em của bố mẹ (và chồng của cô, dì), **tante** là mọi người phụ nữ chị em của bố mẹ (và vợ của chú, cậu). Tương tự, **cousin / cousine** dùng cho mọi anh chị em họ.");
EX("", "Dịch sang tiếng Pháp chỉ bằng một từ.", ["bác trai (anh của bố)", "dì (em gái của mẹ)", "chú (em trai của bố)", "mợ (vợ của cậu)", "chị họ", "anh họ"]);
A("1.2", "1. oncle • 2. tante • 3. oncle • 4. tante • 5. cousine • 6. cousin");
H2("1.3 Kiểm tra đầu vào");
EX("", "Chọn đáp án đúng.", [
  "La mère de ma mère est ma : A. tante  B. grand-mère  C. sœur",
  "Le contraire de « grand » : A. petit  B. gros  C. jeune",
  "C'est ___ frère. A. ma  B. mon  C. mes",
  "Elle a les yeux ___ . A. bleu  B. bleus  C. bleue",
  "Il n'a pas ___ chien. A. un  B. de  C. le",
  "___ est mon ami Paul. A. Il  B. C'  C. Elle",
  "Une fille ___ . A. gentil  B. gentille  C. gentils",
  "80 : A. huitante  B. quatre-vingts  C. soixante-vingt",
  "J'ai ___ maison. A. une grande  B. un grand  C. une maison grande",
  "Mes parents sont ___ : ils ne sont plus mariés. A. célibataires  B. divorcés  C. veufs",
]);
A("Kiểm tra đầu vào", "1 B • 2 A • 3 B • 4 B • 5 B • 6 B • 7 B • 8 B • 9 A • 10 B. Từ 8 câu đúng: có thể học nhanh mục 2, tập trung mục 3.3 đến 3.5 và mục 7.");

// ================= 2. TỪ VỰNG =================
BR();
H1("2. Từ vựng");
H2("2.1 Gia đình");
T(["Giống đực", "Giống cái", "Số nhiều / nghĩa"], [
  ["le père (papa)", "la mère (maman)", "les parents: bố mẹ"],
  ["le fils", "la fille", "les enfants: con cái"],
  ["le frère", "la sœur", "anh em trai / chị em gái"],
  ["le grand-père (papi)", "la grand-mère (mamie)", "les grands-parents: ông bà"],
  ["le petit-fils", "la petite-fille", "les petits-enfants: cháu (của ông bà)"],
  ["l'oncle", "la tante", "chú, bác, cậu / cô, dì, mợ, thím"],
  ["le cousin", "la cousine", "anh chị em họ"],
  ["le neveu", "la nièce", "cháu (của cô, chú)"],
  ["le mari", "la femme", "chồng / vợ"],
  ["l'époux", "l'épouse", "chồng / vợ (trang trọng, giấy tờ)"],
  ["le bébé", "le bébé", "em bé (luôn giống đực)"],
  ["l'aîné", "l'aînée", "con cả"],
  ["le cadet", "la cadette", "con thứ, em"],
  ["le fils unique", "la fille unique", "con một"],
  ["le jumeau", "la jumelle", "anh em sinh đôi"],
], W3);
H3("Gia đình tái hôn (chỉ cần nhận biết)");
T(["Từ", "Nghĩa"], [
  ["le beau-père / la belle-mère", "bố dượng / mẹ kế (cũng có nghĩa bố chồng, bố vợ / mẹ chồng, mẹ vợ)"],
  ["le demi-frère / la demi-sœur", "anh em cùng cha khác mẹ hoặc cùng mẹ khác cha"],
  ["le beau-frère / la belle-sœur", "anh rể, em rể / chị dâu, em dâu"],
  ["une famille recomposée", "gia đình tái hôn"],
  ["une famille nombreuse", "gia đình đông con (từ 3 con trở lên)"],
], W2);
P("Cụm từ hay dùng: _une grande famille_ (gia đình đông người) • _une petite famille_ • _avoir deux enfants_ • _être enfant unique_ (là con một) • _J'ai un frère et deux sœurs._ • _Je n'ai pas de frère._");

H2("2.2 Tình trạng hôn nhân");
T(["Tiếng Pháp", "Nghĩa", "Ví dụ"], [
  ["célibataire", "độc thân", "Il est célibataire."],
  ["marié / mariée", "đã kết hôn", "Elle est mariée avec Paul."],
  ["pacsé / pacsée", "chung sống có đăng ký (PACS, ở Pháp)", "Ils sont pacsés."],
  ["en couple", "đang có đôi", "Je suis en couple."],
  ["divorcé / divorcée", "đã ly hôn", "Mes parents sont divorcés."],
  ["séparé / séparée", "đã ly thân", "Ils sont séparés."],
  ["veuf / veuve", "góa vợ / góa chồng", "Ma grand-mère est veuve."],
  ["fiancé / fiancée", "đã đính hôn; vị hôn phu, hôn thê", "Mon frère est fiancé."],
  ["le copain / la copine", "bạn trai / bạn gái (thân mật)", "C'est la copine de Léo."],
  ["se marier", "kết hôn", "Ils se marient en juin."],
], W3);
P("Trên phiếu DELF có thể gặp ô **Situation de famille** (tình trạng gia đình): célibataire, marié(e), divorcé(e), veuf (veuve).");

H2("2.3 Ngoại hình");
T(["Nhóm", "Từ vựng", "Mẫu câu"], [
  ["Vóc dáng", "grand(e) cao • petit(e) thấp • de taille moyenne tầm thước • mince thon thả • gros (grosse) mập (tránh nói trực tiếp) • rond(e) tròn trịa • sportif (sportive) dáng thể thao • maigre gầy", "Il est grand et mince."],
  ["Tuổi", "jeune trẻ • âgé(e) lớn tuổi • vieux (vieille) già • d'âge moyen trung niên • un bébé, un enfant, un adolescent (un ado), un adulte", "Elle est jeune. Il a environ 50 ans."],
  ["Tóc (les cheveux)", "courts ngắn • longs dài • mi-longs ngang vai • raides thẳng • frisés xoăn • bouclés gợn sóng • bruns nâu sẫm • blonds vàng • roux đỏ hung • noirs đen • gris xám • blancs bạc • châtains nâu hạt dẻ • chauve hói", "Elle a les cheveux longs et noirs. Il est chauve."],
  ["Mắt (les yeux)", "noirs đen • marron nâu (không đổi) • bleus xanh dương • verts xanh lá • gris xám • grands to • petits nhỏ", "Il a les yeux marron."],
  ["Đặc điểm", "une barbe râu quai nón • une moustache ria mép • des lunettes kính • un grain de beauté nốt ruồi • des taches de rousseur tàn nhang • un tatouage hình xăm • un piercing", "Il porte des lunettes. Il a une barbe."],
  ["Đánh giá chung", "beau (belle) đẹp • joli(e) xinh • mignon (mignonne) dễ thương • élégant(e) thanh lịch • laid(e) xấu (tránh dùng)", "Elle est très jolie."],
], W3);
NOTE("Cấu trúc:", "**être + tính từ** (Il est grand.) • **avoir + les cheveux / les yeux + tính từ** (Elle a les cheveux courts.) • **porter + đồ vật** (Il porte des lunettes.) • **avoir + une barbe / une moustache**.");

H2("2.4 Tính cách (15 cặp trái nghĩa)");
T(["Tính từ", "Trái nghĩa", "Nghĩa"], [
  ["gentil / gentille", "méchant / méchante", "tốt bụng / xấu tính"],
  ["sympathique (sympa)", "antipathique", "dễ mến / khó ưa"],
  ["drôle", "sérieux / sérieuse", "vui tính / nghiêm túc"],
  ["calme", "nerveux / nerveuse", "điềm tĩnh / hay lo, bồn chồn"],
  ["timide", "sociable", "nhút nhát / hòa đồng"],
  ["bavard / bavarde", "silencieux / silencieuse", "nói nhiều / ít nói"],
  ["travailleur / travailleuse", "paresseux / paresseuse", "chăm chỉ / lười"],
  ["patient / patiente", "impatient / impatiente", "kiên nhẫn / thiếu kiên nhẫn"],
  ["généreux / généreuse", "égoïste", "hào phóng / ích kỷ"],
  ["poli / polie", "impoli / impolie", "lễ phép / vô lễ"],
  ["ordonné / ordonnée", "désordonné / désordonnée", "ngăn nắp / bừa bộn"],
  ["optimiste", "pessimiste", "lạc quan / bi quan"],
  ["intelligent / intelligente", "bête", "thông minh / ngốc"],
  ["courageux / courageuse", "peureux / peureuse", "dũng cảm / nhát gan"],
  ["dynamique", "fatigué / fatiguée (lúc này) • mou / molle", "năng động / uể oải"],
], W3);
P("Từ chỉ mức độ: _très_ (rất) • _assez_ (khá) • _un peu_ (hơi, dùng với tính từ tiêu cực) • _trop_ (quá) • _pas du tout_ (không hề). Ví dụ: _Il est un peu timide. Elle n'est pas du tout méchante._");

H2("2.5 Vật nuôi");
T(["Tiếng Pháp", "Nghĩa", "Tiếng Pháp", "Nghĩa"], [
  ["un chien / une chienne", "con chó", "un poisson rouge", "cá vàng"],
  ["un chat / une chatte", "con mèo", "un oiseau (des oiseaux)", "con chim"],
  ["un lapin", "con thỏ", "une tortue", "con rùa"],
  ["un hamster", "chuột hamster", "un cheval (des chevaux)", "con ngựa"],
  ["un perroquet", "con vẹt", "un cochon d'Inde", "chuột lang"],
], W4);
P("Mẫu câu: _J'ai un chat. Il s'appelle Minou. Il a trois ans. Il est noir et blanc, il est très mignon._ • _Je n'ai pas d'animal._ • _Tu as un animal ?_");

H2("2.6 Bạn bè và người xung quanh");
H3("[TP] Bạn bè, hàng xóm, đồng nghiệp");
T(["Từ", "Nghĩa"], [
  ["un ami / une amie", "bạn"], ["un copain / une copine", "bạn (thân mật); bạn trai / bạn gái"], ["le meilleur ami / la meilleure amie", "bạn thân nhất"],
  ["un voisin / une voisine", "hàng xóm"], ["un collègue / une collègue", "đồng nghiệp"], ["un colocataire (un coloc)", "bạn ở chung nhà"],
  ["une connaissance", "người quen"], ["un invité / une invitée", "khách mời"],
], W2);
H3("[JR] Ở trường");
T(["Từ", "Nghĩa"], [
  ["un camarade de classe", "bạn cùng lớp"], ["un copain / une copine de classe", "bạn cùng lớp (thân mật)"], ["le / la meilleur(e) ami(e)", "bạn thân nhất"],
  ["le professeur principal (le prof principal)", "giáo viên chủ nhiệm"], ["un / une élève", "học sinh"], ["un / une correspondant(e)", "bạn trao đổi thư"],
  ["un délégué / une déléguée", "lớp trưởng (đại diện lớp)"], ["un nouveau / une nouvelle", "học sinh mới"],
], W2);
P("Mẫu câu: _Je te présente ma voisine, Madame Dubois._ • _C'est mon meilleur ami, il s'appelle Hugo._ • _On est dans la même classe._ • _On se connaît depuis l'école primaire._");

H2("2.7 Bài tập từ vựng");
EX("Bài TV1. Ai là ai? (Bậc 1)", "Nhìn cây gia đình nhà Martin ở mục 1.1, chọn từ đúng.", [
  "Pierre est le (père / grand-père) ___ de Léo.",
  "Claire est la (mère / tante) ___ d'Emma.",
  "Sophie est la (sœur / cousine) ___ de Paul.",
  "Inès est la (sœur / cousine) ___ de Léo.",
  "Karim est le (mari / frère) ___ de Sophie.",
  "Léo est le (fils / neveu) ___ de Sophie.",
  "Jeanne est la (femme / fille) ___ de Pierre.",
  "Emma est la (petite-fille / nièce) ___ de Jeanne.",
  "Paul est l'(oncle / père) ___ d'Inès.",
  "Léo et Emma sont les (parents / enfants) ___ de Paul et Claire.",
]);
A("TV1", "1. grand-père • 2. mère • 3. sœur • 4. cousine • 5. mari • 6. neveu • 7. femme • 8. petite-fille • 9. oncle • 10. enfants");
EX("Bài TV2. Giống cái của từ (Bậc 1)", "Donnez le féminin.", ["le père → ___", "le fils → ___", "le frère → ___", "le grand-père → ___", "l'oncle → ___", "le cousin → ___", "le neveu → ___", "le mari → ___", "le petit-fils → ___", "le voisin → ___"]);
A("TV2", "1. la mère • 2. la fille • 3. la sœur • 4. la grand-mère • 5. la tante • 6. la cousine • 7. la nièce • 8. la femme • 9. la petite-fille • 10. la voisine");
EX("Bài TV3. Câu đố gia đình (Bậc 2)", "Qui est-ce ? Complétez.", [
  "Le frère de mon père, c'est mon ___ .", "La fille de ma tante, c'est ma ___ .", "Le père de ma mère, c'est mon ___ .", "La sœur de ma mère, c'est ma ___ .",
  "Le fils de mon frère, c'est mon ___ .", "La mère de mon père, c'est ma ___ .", "Le fils de mes parents, c'est mon ___ .", "La femme de mon oncle, c'est ma ___ .",
  "La fille de ma sœur, c'est ma ___ .", "Les parents de mes parents, ce sont mes ___ .",
]);
A("TV3", "1. oncle • 2. cousine • 3. grand-père • 4. tante • 5. neveu • 6. grand-mère • 7. frère • 8. tante • 9. nièce • 10. grands-parents");
EX("Bài TV4. Tình trạng hôn nhân (Bậc 2)", "Complétez avec : célibataire, marié(e), divorcé(e), veuve, fiancé(e).", [
  "Paul a une femme et deux enfants. Il est ___ .", "Lucie n'a pas de mari, pas de copain. Elle est ___ .", "Le mari de Jeanne est mort. Elle est ___ .",
  "Marc et Julie ne sont plus mariés. Ils sont ___ .", "Thomas va se marier avec Léa en mai. Il est ___ .", "Ma tante a un mari depuis 20 ans. Elle est ___ .",
  "Hugo, 25 ans, habite seul. Il n'a pas de copine. Il est ___ .", "Mes grands-parents sont ___ depuis 50 ans.", "Sarah a une bague : elle est ___ avec Karim.", "Après le divorce, ma mère est ___ .",
]);
A("TV4", "1. marié • 2. célibataire • 3. veuve • 4. divorcés • 5. fiancé • 6. mariée • 7. célibataire • 8. mariés • 9. fiancée • 10. divorcée");
EX("Bài TV5. Ngoại hình: chọn từ (Bậc 2)", "[HÌNH: 5 chân dung đánh số: 1. người đàn ông cao, hói, có râu; 2. cô gái tóc vàng dài xoăn, mắt xanh; 3. cậu bé thấp, tóc đen ngắn, đeo kính; 4. bà cụ tóc bạc, ngắn, nhỏ nhắn; 5. người phụ nữ tóc đỏ hung, có tàn nhang] Complétez.", [
  "Personne 1 : Il est ___ et il est ___ . Il a une ___ .",
  "Personne 2 : Elle a les cheveux ___ , longs et ___ . Elle a les yeux ___ .",
  "Personne 3 : Il est ___ . Il a les cheveux ___ et courts. Il porte des ___ .",
  "Personne 4 : Elle est ___ . Elle a les cheveux ___ et courts.",
  "Personne 5 : Elle est ___ . Elle a des taches de ___ .",
]);
A("TV5", "1. grand, chauve, barbe • 2. blonds, frisés (bouclés), bleus • 3. petit, noirs, lunettes • 4. âgée (vieille, petite), blancs • 5. rousse, rousseur");
EX("Bài TV6. Trái nghĩa (Bậc 1)", "Donnez le contraire.", ["grand ≠ ___", "jeune ≠ ___", "gentil ≠ ___", "timide ≠ ___ (hòa đồng)", "travailleur ≠ ___", "calme ≠ ___ (hay bồn chồn, căng thẳng)", "bavard ≠ ___ (ít nói)", "drôle ≠ ___ (nghiêm túc)", "ordonné ≠ ___", "patient ≠ ___"]);
A("TV6", "1. petit • 2. âgé / vieux • 3. méchant • 4. sociable • 5. paresseux • 6. nerveux • 7. silencieux • 8. sérieux • 9. désordonné • 10. impatient");
EX("Bài TV7. Tính cách nào? (Bậc 3)", "Lisez et trouvez l'adjectif.", [
  "Il parle beaucoup, tout le temps. Il est ___ .", "Elle donne toujours ses affaires aux autres. Elle est ___ . (hào phóng)", "Il ne fait jamais ses devoirs, il dort. Il est ___ .",
  "Elle n'aime pas parler aux personnes qu'elle ne connaît pas. Elle est ___ .", "Il fait rire tout le monde. Il est ___ .", "Sa chambre est toujours propre et rangée. Elle est ___ . (ngăn nắp)",
  "Il n'aime pas attendre. Il est ___ .", "Elle dit toujours bonjour, merci, s'il vous plaît. Elle est ___ .", "Il pense seulement à lui. Il est ___ .", "Elle n'a pas peur des chiens, des araignées, du noir. Elle est ___ .",
]);
A("TV7", "1. bavard • 2. généreuse • 3. paresseux • 4. timide • 5. drôle • 6. ordonnée • 7. impatient • 8. polie • 9. égoïste • 10. courageuse");
EX("Bài TV8. Tả một người em yêu quý (Bậc 4)", "Écrivez 5 à 6 phrases : qui est-ce ? son âge, son physique, son caractère, un animal ou une activité.", ["___"]);
A("TV8", "Bài mẫu: Je vous présente ma grand-mère. Elle s'appelle Lan, elle a 70 ans. Elle est petite et un peu ronde. Elle a les cheveux blancs et courts, et elle porte des lunettes. Elle est très gentille et drôle. Elle a un chat, il s'appelle Mimi.");

// ================= 3. NGỮ PHÁP =================
BR();
H1("3. Ngữ pháp");
// ---- 3.1
H2("3.1 Tính từ sở hữu");
H3("a) Văn bản dẫn nhập: ảnh gia đình của Linh");
P("_Voici ma famille. Mon père s'appelle Hùng, il est médecin. Ma mère s'appelle Mai. Mes parents sont très gentils. J'ai un frère : son prénom est Nam. Sa copine s'appelle Julie, elle est française. Ses yeux sont bleus. Et voici notre chien, Bông ! Et vous, comment s'appelle votre chien ? Vos enfants aiment les animaux ?_");
H3("b) Quan sát");
EX("", "", ["Gạch chân các từ đứng trước danh từ chỉ người hoặc vật sở hữu (ma, mon...).", "Vì sao nói « mon père » nhưng « ma mère »?", "« Sa copine » là bạn gái của ai? Từ « sa » có cho biết người sở hữu là nam hay nữ không?"]);
H3("c) Quy tắc");
T(["Người sở hữu", "Đồ vật giống đực số ít", "Giống cái số ít", "Số nhiều (đực, cái)"], [
  ["je (của tôi)", "mon père", "ma mère", "mes parents"],
  ["tu (của bạn)", "ton frère", "ta sœur", "tes cousins"],
  ["il / elle (của anh ấy, cô ấy)", "son oncle", "sa tante", "ses enfants"],
  ["nous (của chúng tôi)", "notre fils", "notre fille", "nos enfants"],
  ["vous (của các bạn, của ông bà)", "votre chat", "votre maison", "vos amis"],
  ["ils / elles (của họ)", "leur père", "leur mère", "leurs parents"],
], W4);
B("Tính từ sở hữu hợp giống, số với **vật hoặc người được sở hữu**, không phải với người sở hữu. _Paul et sa sœur_ (em gái của Paul). _Marie et son frère_ (anh trai của Marie).");
B("Trước danh từ giống cái bắt đầu bằng nguyên âm hoặc h câm, dùng **mon, ton, son** thay cho ma, ta, sa: _mon amie, ton école, son histoire_.");
B("Phát âm nối: _mes‿amis, nos‿enfants, son‿oncle_.");
H3("d) Ví dụ");
B("_Ma sœur a vingt ans._ • _Ton chien est mignon !_ • _Lucas habite avec ses grands-parents._ • _Notre professeur est sympa._ • _Comment s'appelle votre fils ?_ • _Leurs enfants sont à Paris._ • _Mon amie Laura est italienne._");
H3("e) Người Việt hay sai");
T(["Câu sai", "Câu đúng", "Giải thích"], [
  ["Paul aime son sœur.", "Paul aime sa sœur.", "sœur giống cái: sa, dù Paul là nam"],
  ["Ma amie s'appelle Lan.", "Mon amie s'appelle Lan.", "amie bắt đầu bằng nguyên âm: mon"],
  ["Marie et sa frère.", "Marie et son frère.", "frère giống đực: son, dù Marie là nữ"],
  ["Ils aiment leur enfants.", "Ils aiment leurs enfants.", "enfants số nhiều: leurs"],
  ["Le père de moi est médecin.", "Mon père est médecin.", "Không dịch « bố của tôi » từng chữ"],
], W3);
H3("f) Bài tập");
EX("Bài NP1.1 (Bậc 1) Chọn từ đúng", "Choisissez.", [
  "(mon / ma) ___ mère", "(ton / ta) ___ frère", "(son / sa) ___ voiture", "(mes / mon) ___ parents", "(ma / mon) ___ amie Julie",
  "(notre / nos) ___ enfants", "(votre / vos) ___ fille", "(leur / leurs) ___ grand-mère", "(ses / son) ___ cousins", "(ta / ton) ___ école",
]);
A("NP1.1", "1. ma • 2. ton • 3. sa • 4. mes • 5. mon • 6. nos • 7. votre • 8. leur • 9. ses • 10. ton");
EX("Bài NP1.2 (Bậc 2) Điền tính từ sở hữu", "Complétez.", [
  "Je te présente ___ sœur, Lan. (je)", "Tu habites avec ___ parents ? (tu)", "Paul adore ___ chat. (il)", "Marie parle avec ___ père. (elle)", "Nous aimons ___ professeur. (nous)",
  "Madame, ___ fils a quel âge ? (vous)", "Les enfants jouent avec ___ chien. (ils)", "Léa et ___ amie Inès vont au cinéma. (elle)", "J'adore ___ grands-parents. (je)", "Ils habitent dans ___ maison à la campagne. (ils)",
]);
A("NP1.2", "1. ma • 2. tes • 3. son • 4. son • 5. notre • 6. votre • 7. leur • 8. son • 9. mes • 10. leur");
EX("Bài NP1.3 (Bậc 3) Viết lại câu", "Transformez avec un adjectif possessif.", [
  "C'est le frère de Paul. → C'est ___", "C'est la maison de mes parents. → C'est ___", "Ce sont les enfants de Marie. → Ce sont ___", "C'est le chien de Léo et Emma. → C'est ___", "C'est l'amie de Sophie. → C'est ___",
  "C'est la voiture de toi ? → C'est ___ ?", "Ce sont les livres de moi. → Ce sont ___", "C'est l'école de nous. → C'est ___", "C'est le bébé de vous ? → C'est ___ ?", "Ce sont les parents de Lan et Minh. → Ce sont ___",
]);
A("NP1.3", "1. son frère • 2. leur maison • 3. ses enfants • 4. leur chien • 5. son amie • 6. ta voiture • 7. mes livres • 8. notre école • 9. votre bébé • 10. leurs parents");
EX("Bài NP1.4 (Bậc 4) Giới thiệu ảnh gia đình", "[HÌNH: ảnh gia đình của em hoặc ảnh nhà Martin ở mục 1.1] Écrivez 6 phrases avec mon, ma, mes, son, sa, ses.", ["___", "___", "___", "___", "___", "___"]);
A("NP1.4", "Gợi ý: Voici mon père, il s'appelle Pierre. • Ma mère est infirmière. • Mes parents habitent à Đà Nẵng. • Mon frère a 18 ans. • Sa copine est très sympa. • Ses yeux sont noirs.");

// ---- 3.2
H2("3.2 Mạo từ và phủ định « pas de »");
H3("a) Văn bản dẫn nhập: cuộc gọi video");
DLG(["**Hugo :** Tu as des frères et sœurs ?", "**Nam :** J'ai une sœur, elle s'appelle Linh.", "**Hugo :** Et tu as un animal ?", "**Nam :** Non, je n'ai pas d'animal. Mais ma sœur a un chat. Le chat de Linh est très gros !", "**Hugo :** Moi, je n'ai pas de frère, mais j'ai des cousins. Les cousins de ma mère habitent au Canada."]);
H3("b) Quan sát");
EX("", "", ["Tìm các từ un, une, des và le, la, les. Khi nào dùng nhóm nào?", "Sau « je n'ai pas », un / une / des biến thành gì?"]);
H3("c) Quy tắc");
T(["", "Giống đực", "Giống cái", "Số nhiều"], [
  ["Không xác định (một, vài)", "un frère", "une sœur", "des enfants"],
  ["Xác định (cái đó, đã biết, chung)", "le père (l'oncle)", "la mère (l'amie)", "les parents"],
  ["Sau phủ định ne... pas", "pas de frère (pas d'oncle)", "pas de sœur", "pas d'enfants"],
], W4);
B("**un, une, des**: nói lần đầu, một người hay vật bất kỳ. _J'ai un frère._");
B("**le, la, les**: người hay vật đã xác định (_le frère de Paul_), duy nhất, hoặc nói chung sau động từ chỉ sở thích (_J'aime les chats._).");
B("**le, la** thành **l'** trước nguyên âm hoặc h câm: _l'oncle, l'enfant, l'homme_.");
B("Sau **ne... pas** (với avoir và đa số động từ), **un, une, des** thành **de / d'**: _J'ai un chien. → Je n'ai pas de chien._ Nhưng **le, la, les** giữ nguyên: _J'aime les chats. → Je n'aime pas les chats._");
B("Với **être**, không đổi: _C'est un chat. → Ce n'est pas un chat._");
H3("d) Ví dụ");
B("_Il a une fille et deux fils._ • _La fille s'appelle Rose._ • _Tu as des cousins en France ?_ • _Non, je n'ai pas de cousins en France._ • _Elle n'a pas d'enfants._ • _J'adore les animaux._ • _L'oncle de Léa est pilote._");
H3("e) Người Việt hay sai");
T(["Câu sai", "Câu đúng", "Giải thích"], [
  ["J'ai frère.", "J'ai un frère.", "Danh từ cần mạo từ"],
  ["Je n'ai pas un chien.", "Je n'ai pas de chien.", "Sau pas: de"],
  ["Je n'ai pas des enfants.", "Je n'ai pas d'enfants.", "des thành d' trước nguyên âm"],
  ["J'aime chats.", "J'aime les chats.", "Sau aimer, adorer: le, la, les"],
  ["Le oncle de Paul.", "L'oncle de Paul.", "le thành l' trước nguyên âm"],
], W3);
H3("f) Bài tập");
EX("Bài NP2.1 (Bậc 1) un, une hay des?", "Complétez.", ["J'ai ___ frère.", "Elle a ___ sœur.", "Nous avons ___ cousins.", "Il a ___ chat.", "Tu as ___ animaux ?", "C'est ___ fille sympa.", "Paul a ___ enfants.", "J'ai ___ amie française.", "Ils ont ___ maison.", "Elle a ___ oncle au Canada."]);
A("NP2.1", "1. un • 2. une • 3. des • 4. un • 5. des • 6. une • 7. des • 8. une • 9. une • 10. un");
EX("Bài NP2.2 (Bậc 2) le, la, l' hay les?", "Complétez.", ["___ père de Marie est grand.", "___ amie de Lan est japonaise.", "J'aime ___ chiens.", "___ enfants jouent dans le jardin.", "___ oncle de Paul est médecin.", "___ grand-mère de Léo a 80 ans.", "Tu aimes ___ chats ?", "___ voisins sont gentils.", "___ fille de mon voisin s'appelle Zoé.", "___ hôtel est grand."]);
A("NP2.2", "1. Le • 2. L' • 3. les • 4. Les • 5. L' • 6. La • 7. les • 8. Les • 9. La • 10. L'");
EX("Bài NP2.3 (Bậc 3) Trả lời phủ định", "Répondez négativement.", ["Tu as un frère ? Non, ___", "Elle a une sœur ? Non, ___", "Vous avez des enfants ? Non, ___", "Il a un chien ? Non, ___", "Tu as un animal ? Non, ___", "Ils ont des cousins ? Non, ___", "Tu aimes les chats ? Non, ___", "C'est ta sœur ? Non, ___", "Elle a une voiture ? Non, ___", "Vous avez un oncle en France ? Non, ___"]);
A("NP2.3", "1. je n'ai pas de frère • 2. elle n'a pas de sœur • 3. nous n'avons pas d'enfants • 4. il n'a pas de chien • 5. je n'ai pas d'animal • 6. ils n'ont pas de cousins • 7. je n'aime pas les chats • 8. ce n'est pas ma sœur • 9. elle n'a pas de voiture • 10. nous n'avons pas d'oncle en France");
EX("Bài NP2.4 (Bậc 4) Em có... không?", "Écrivez 6 phrases sur vous : ce que vous avez et ce que vous n'avez pas (frère, sœur, animal, cousin, voiture, vélo...).", ["___", "___", "___", "___", "___", "___"]);
A("NP2.4", "Gợi ý: J'ai une sœur. • Je n'ai pas de frère. • J'ai des cousins à Huế. • Je n'ai pas d'animal. • J'ai un vélo. • Je n'ai pas de voiture.");

// ---- 3.3
H2("3.3 Hợp giống và số của tính từ");
H3("a) Văn bản dẫn nhập: hai anh em sinh đôi");
P("_Tom et Zoé sont jumeaux, mais ils sont très différents ! Tom est grand et brun. Zoé est grande et blonde. Tom est sportif, Zoé est sportive aussi. Tom est sérieux, Zoé est un peu paresseuse. Tom est gentil, Zoé est gentille aussi. Leurs parents sont très fiers ! Ils sont beaux, mais leur grand-mère dit : « Ma petite-fille est la plus belle ! »_");
H3("b) Quan sát");
EX("", "", ["So sánh tính từ đi với Tom và với Zoé. Thêm chữ gì cho giống cái?", "sportif thành gì? sérieux thành gì? gentil thành gì?", "Khi nói về « leurs parents », tính từ thay đổi thế nào?"]);
H3("c) Quy tắc");
T(["Quy tắc", "Giống đực", "Giống cái"], [
  ["Thông thường: thêm -e", "grand, petit, brun, blond, joli, poli", "grande, petite, brune, blonde, jolie, polie"],
  ["Đã tận cùng bằng -e: giữ nguyên", "jeune, mince, calme, timide, drôle, sympathique", "jeune, mince, calme, timide, drôle, sympathique"],
  ["-eux → -euse", "sérieux, paresseux, généreux, courageux", "sérieuse, paresseuse, généreuse, courageuse"],
  ["-if → -ive", "sportif, actif, créatif", "sportive, active, créative"],
  ["-eur → -euse", "travailleur", "travailleuse"],
  ["-ien → -ienne, -on → -onne", "italien, mignon", "italienne, mignonne"],
  ["-el → -elle", "naturel, cruel", "naturelle, cruelle"],
  ["Bất quy tắc A1", "beau (bel), vieux (vieil), nouveau (nouvel), gentil, gros, blanc, roux, long, fou", "belle, vieille, nouvelle, gentille, grosse, blanche, rousse, longue, folle"],
  ["Không đổi", "marron, orange, sympa, super", "marron, orange, sympa, super"],
], W3);
B("**Số nhiều**: thêm **-s** (_grands, grandes_). Tận cùng -s hoặc -x thì giữ nguyên (_gros, sérieux_). **beau → beaux, nouveau → nouveaux**.");
B("Nhóm có cả nam và nữ: tính từ ở giống đực số nhiều. _Paul et Marie sont grands._");
B("**bel, vieil, nouvel** dùng trước danh từ giống đực bắt đầu bằng nguyên âm: _un bel homme, un vieil ami, un nouvel élève_.");
H3("d) Ví dụ");
B("_Ma mère est petite et brune._ • _Mes sœurs sont sportives._ • _Mon grand-père est vieux, ma grand-mère est vieille aussi._ • _Elle a les cheveux longs ; elle a une longue robe._ • _Les chats blancs sont beaux._");
H3("e) Người Việt hay sai");
T(["Câu sai", "Câu đúng", "Giải thích"], [
  ["Ma sœur est grand.", "Ma sœur est grande.", "Chủ ngữ giống cái: thêm -e"],
  ["Elle est sérieuxe.", "Elle est sérieuse.", "-eux → -euse"],
  ["Ma mère est gentile.", "Ma mère est gentille.", "gentil → gentille (hai chữ l)"],
  ["Mes amis sont sympathique.", "Mes amis sont sympathiques.", "Số nhiều: thêm -s"],
  ["Elle a les yeux marrons.", "Elle a les yeux marron.", "marron không đổi"],
  ["Elle est vieux.", "Elle est vieille.", "Bất quy tắc"],
], W3);
H3("f) Bài tập");
EX("Bài NP3.1 (Bậc 1) Chọn dạng đúng", "Choisissez.", ["Ma sœur est (petit / petite) ___ .", "Mon père est (grand / grande) ___ .", "Elles sont (blonds / blondes) ___ .", "Lucie est (timide / timides) ___ .", "Mes frères sont (sportifs / sportives) ___ .", "Ma tante est (gentil / gentille) ___ .", "Le chat est (blanc / blanche) ___ .", "La maison est (vieux / vieille) ___ .", "Ma grand-mère est (généreux / généreuse) ___ .", "Paul et Lan sont (grands / grandes) ___ ."]);
A("NP3.1", "1. petite • 2. grand • 3. blondes • 4. timide • 5. sportifs • 6. gentille • 7. blanc • 8. vieille • 9. généreuse • 10. grands");
EX("Bài NP3.2 (Bậc 2) Chuyển sang giống cái", "Mettez au féminin.", ["Il est brun. → Elle ___", "Il est sérieux. → Elle ___", "Il est sportif. → Elle ___", "Il est beau. → Elle ___", "Il est travailleur. → Elle ___", "Il est italien. → Elle ___", "Il est roux. → Elle ___", "Il est calme. → Elle ___", "Il est gros. → Elle ___", "Il est nouveau. → Elle ___"]);
A("NP3.2", "1. est brune • 2. est sérieuse • 3. est sportive • 4. est belle • 5. est travailleuse • 6. est italienne • 7. est rousse • 8. est calme • 9. est grosse • 10. est nouvelle");
EX("Bài NP3.3 (Bậc 3) Chuyển sang số nhiều", "Mettez au pluriel.", ["Mon frère est grand. → Mes frères ___", "Ma cousine est drôle. → Mes cousines ___", "Le chien est gentil. → Les chiens ___", "La fille est sportive. → Les filles ___", "Mon oncle est sérieux. → Mes oncles ___", "L'enfant est beau. → Les enfants ___", "Ma voisine est bavarde. → Mes voisines ___", "Le garçon est roux. → Les garçons ___", "Mon ami est généreux. → Mes amis ___", "La tante est jeune. → Les tantes ___"]);
A("NP3.3", "1. sont grands • 2. sont drôles • 3. sont gentils • 4. sont sportives • 5. sont sérieux • 6. sont beaux • 7. sont bavardes • 8. sont roux • 9. sont généreux • 10. sont jeunes");
EX("Bài NP3.4 (Bậc 4) Tìm 10 lỗi", "Lisez et corrigez les 10 erreurs d'accord.", ["Ma famille est petit. Ma mère est grand et mince. Elle a les cheveux long et brun. Elle est très gentil et un peu bavard. Mon père est sérieuse. Mes deux sœurs sont blond et sportifs. Notre chat est noire."]);
A("NP3.4", "1. petite • 2. grande • 3. longs • 4. bruns • 5. gentille • 6. bavarde • 7. sérieux • 8. blondes • 9. sportives • 10. noir");

// ---- 3.4
H2("3.4 Vị trí tính từ");
H3("a) Văn bản dẫn nhập: quảng cáo nhận nuôi thú cưng");
P("_Adoptez Félix ! C'est un petit chat noir, très mignon. Il a de grands yeux verts. C'est un jeune chat calme et gentil. Il cherche une famille sympathique et une jolie maison avec un grand jardin._");
H3("b) Quan sát");
EX("", "", ["Tìm các tính từ đứng **trước** danh từ.", "Tìm các tính từ đứng **sau** danh từ.", "Tính từ chỉ màu đứng trước hay sau?"]);
H3("c) Quy tắc");
B("Đa số tính từ đứng **sau** danh từ, khác tiếng Anh: _un chat noir, une fille sympathique, un homme sérieux, une voiture française_. Màu sắc, quốc tịch, hình dạng luôn đứng sau.");
B("Một nhóm tính từ ngắn, thông dụng đứng **trước** danh từ. Nhớ bằng chữ **BAGS**: **B**eauty (beau, joli), **A**ge (jeune, vieux, nouveau), **G**oodness (bon, mauvais, gentil), **S**ize (grand, petit, gros).");
B("Trước tính từ số nhiều đứng trước danh từ, **des** thành **de**: _des yeux verts_ nhưng _de grands yeux_ (văn viết chuẩn).");
T(["Đứng trước (BAGS)", "Đứng sau"], [
  ["un beau garçon, une jolie fille", "un garçon sportif, une fille timide"],
  ["un jeune homme, une vieille dame, un nouvel ami", "un homme sérieux, une dame élégante"],
  ["une bonne amie, un gentil voisin", "une amie fidèle, un voisin bavard"],
  ["une grande maison, un petit chien, un gros chat", "une maison moderne, un chien noir, un chat roux"],
], W2);
H3("d) Ví dụ");
B("_J'ai une petite sœur._ • _C'est un ami vietnamien._ • _Elle a un beau sourire._ • _Ils ont une grande maison blanche._ • _C'est une jeune femme sympathique._");
H3("e) Người Việt hay sai");
T(["Câu sai", "Câu đúng", "Giải thích"], [
  ["un noir chat", "un chat noir", "Màu sắc đứng sau"],
  ["une fille petite", "une petite fille", "petit đứng trước (nhóm Size)"],
  ["un français ami", "un ami français", "Quốc tịch đứng sau"],
  ["une maison grande blanche", "une grande maison blanche", "grand trước, màu sau"],
], W3);
H3("f) Bài tập");
EX("Bài NP4.1 (Bậc 1) Trước hay sau?", "Mettez l'adjectif à la bonne place.", ["un chien (petit) → ___", "une fille (sportive) → ___", "un ami (vietnamien) → ___", "une maison (grande) → ___", "un chat (gris) → ___", "une femme (jeune) → ___", "un garçon (timide) → ___", "une voiture (rouge) → ___", "un livre (vieux) → ___", "une amie (bonne) → ___"]);
A("NP4.1", "1. un petit chien • 2. une fille sportive • 3. un ami vietnamien • 4. une grande maison • 5. un chat gris • 6. une jeune femme • 7. un garçon timide • 8. une voiture rouge • 9. un vieux livre • 10. une bonne amie");
EX("Bài NP4.2 (Bậc 2) Hợp giống và đặt đúng chỗ", "Complétez avec l'adjectif accordé.", ["une ___ maison ___ (beau)", "une ___ fille ___ (italien)", "des ___ enfants ___ (petit)", "une ___ dame ___ (vieux)", "un ___ ami ___ (nouveau)", "des ___ chats ___ (blanc)", "une ___ voisine ___ (gentil)", "un ___ élève ___ (sérieux)", "une ___ amie ___ (bon)", "des ___ cheveux ___ (long)"]);
A("NP4.2", "1. une belle maison • 2. une fille italienne • 3. des petits (de petits) enfants • 4. une vieille dame • 5. un nouvel ami • 6. des chats blancs • 7. une gentille voisine • 8. un élève sérieux • 9. une bonne amie • 10. des cheveux longs (de longs cheveux)");
EX("Bài NP4.3 (Bậc 3) Sắp xếp câu", "Remettez dans l'ordre.", ["un / chien / j'ai / petit / noir", "sœur / une / a / il / grande", "est / c' / française / une / amie", "maison / blanche / ils / une / ont / grande", "a / yeux / elle / bleus / les", "un / c'est / jeune / sympathique / homme", "ma / nouvelle / voici / voisine", "chat / un / roux / gros / c'est", "une / dame / élégante / vieille / c'est", "ont / ils / enfants / deux / blonds"]);
A("NP4.3", "1. J'ai un petit chien noir. • 2. Il a une grande sœur. • 3. C'est une amie française. • 4. Ils ont une grande maison blanche. • 5. Elle a les yeux bleus. • 6. C'est un jeune homme sympathique. • 7. Voici ma nouvelle voisine. • 8. C'est un gros chat roux. • 9. C'est une vieille dame élégante. • 10. Ils ont deux enfants blonds.");
EX("Bài NP4.4 (Bậc 4) Viết quảng cáo nhận nuôi", "Écrivez une petite annonce (5 phrases) pour un animal, sur le modèle de Félix.", ["___"]);
A("NP4.4", "Bài mẫu: Adoptez Biscuit ! C'est un petit chien marron. Il a de longues oreilles et de grands yeux noirs. C'est un jeune chien drôle et très gentil. Il cherche une famille calme avec des enfants.");

// ---- 3.5
H2("3.5 C'est / il est; số 70 đến 100");
H3("a) Văn bản dẫn nhập: trên mạng xã hội");
P("_Sur la photo, c'est ma tante Huong. Elle est professeure, elle est très drôle. C'est une femme dynamique. Elle a soixante-douze ans ! À côté, c'est mon oncle Marc. Il est français. C'est un homme calme. Il a quatre-vingt-un ans._");
H3("b) Quan sát");
EX("", "", ["Sau « c'est » là gì: tên người, mạo từ + danh từ, hay tính từ?", "Sau « elle est / il est » là gì?"]);
H3("c) Quy tắc: c'est hay il / elle est?");
T(["Dùng C'EST (ce sont) + ...", "Dùng IL / ELLE EST (ils / elles sont) + ..."], [
  ["tên riêng: C'est Paul.", "tính từ: Il est grand."],
  ["mạo từ / tính từ sở hữu + danh từ: C'est un ami. C'est ma mère.", "nghề nghiệp không mạo từ: Elle est médecin."],
  ["mạo từ + danh từ + tính từ: C'est une femme dynamique.", "quốc tịch: Il est français."],
  ["đại từ nhấn mạnh: C'est moi. C'est lui.", "nơi chốn: Elle est à Paris."],
  ["để giới thiệu, nhận diện: Qui est-ce ? C'est...", "để mô tả thêm về người đã nói"],
], W2);
B("Số nhiều: **ce sont** + danh từ số nhiều (_Ce sont mes parents._). Văn nói thường vẫn dùng c'est.");
B("Nghề nghiệp: _Il est médecin._ = _C'est un médecin._ Không nói _Il est un médecin._");
H3("Số 70 đến 100");
T(["Số", "Chữ", "Số", "Chữ"], [
  ["70", "soixante-dix", "80", "quatre-vingts"], ["71", "soixante et onze", "81", "quatre-vingt-un"], ["72", "soixante-douze", "82", "quatre-vingt-deux"],
  ["73", "soixante-treize", "85", "quatre-vingt-cinq"], ["75", "soixante-quinze", "90", "quatre-vingt-dix"], ["77", "soixante-dix-sept", "91", "quatre-vingt-onze"],
  ["78", "soixante-dix-huit", "95", "quatre-vingt-quinze"], ["79", "soixante-dix-neuf", "99", "quatre-vingt-dix-neuf"], ["", "", "100", "cent"],
], W4);
B("**quatre-vingts** có -s, nhưng **quatre-vingt-un, quatre-vingt-deux**... thì không. **81** không có « et » (khác 21, 31... 71).");
B("Ở Bỉ và Thụy Sĩ: septante (70), nonante (90); Thụy Sĩ: huitante (80). Chỉ cần nhận biết.");
H3("d) Ví dụ");
B("_Qui est-ce ? C'est mon grand-père. Il est vieux, il a quatre-vingt-cinq ans._ • _Ce sont mes cousins. Ils sont belges._ • _C'est une amie. Elle est infirmière._");
H3("e) Người Việt hay sai");
T(["Câu sai", "Câu đúng", "Giải thích"], [
  ["Il est un ami.", "C'est un ami.", "Mạo từ + danh từ: c'est"],
  ["C'est grand.", "Il est grand. (nói về người)", "Tính từ chỉ người: il est"],
  ["Elle est une professeure.", "Elle est professeure. / C'est une professeure.", "Nghề không mạo từ sau elle est"],
  ["quatre-vingts-deux", "quatre-vingt-deux", "Mất -s khi có số theo sau"],
  ["quatre-vingt et un", "quatre-vingt-un", "81 không có et"],
], W3);
H3("f) Bài tập");
EX("Bài NP5.1 (Bậc 1) C'est hay il/elle est?", "Complétez.", ["___ ma sœur.", "___ grande. (elle)", "___ Marie.", "___ médecin. (il)", "___ un garçon timide.", "___ italien. (il)", "___ mes parents.", "___ à Lyon. (elle)", "___ moi !", "___ une voisine sympa."]);
A("NP5.1", "1. C'est • 2. Elle est • 3. C'est • 4. Il est • 5. C'est • 6. Il est • 7. Ce sont • 8. Elle est • 9. C'est • 10. C'est");
EX("Bài NP5.2 (Bậc 1) Nghe và viết số", "[AUDIO: CD2-GR-01] Écoutez et écrivez le nombre.", ["___", "___", "___", "___", "___", "___", "___", "___", "___", "___"]);
NOTE("Bản chép lời:", "1. soixante et onze • 2. soixante-quinze • 3. quatre-vingts • 4. quatre-vingt-quatre • 5. quatre-vingt-dix • 6. soixante-dix-huit • 7. quatre-vingt-seize • 8. cent • 9. quatre-vingt-onze • 10. soixante-treize");
A("NP5.2", "1. 71 • 2. 75 • 3. 80 • 4. 84 • 5. 90 • 6. 78 • 7. 96 • 8. 100 • 9. 91 • 10. 73");
EX("Bài NP5.3 (Bậc 2) Viết số bằng chữ", "Écrivez en lettres.", ["70", "72", "76", "79", "81", "83", "88", "92", "97", "99"]);
A("NP5.3", "1. soixante-dix • 2. soixante-douze • 3. soixante-seize • 4. soixante-dix-neuf • 5. quatre-vingt-un • 6. quatre-vingt-trois • 7. quatre-vingt-huit • 8. quatre-vingt-douze • 9. quatre-vingt-dix-sept • 10. quatre-vingt-dix-neuf");
EX("Bài NP5.4 (Bậc 3) Giới thiệu người", "Faites deux phrases : C'est... + Il / Elle est...", ["mon oncle / pilote", "Lucie / une amie / drôle", "mes grands-parents / vieux", "Monsieur Bernard / mon voisin / sympathique", "ma cousine / japonaise", "Hugo / un élève / sérieux", "ma mère / infirmière", "mes sœurs / sportives", "Karim / le mari de Sophie / marocain", "Mme Petit / ma professeure / patiente"]);
A("NP5.4", "1. C'est mon oncle. Il est pilote. • 2. C'est Lucie, c'est une amie. Elle est drôle. • 3. Ce sont mes grands-parents. Ils sont vieux. • 4. C'est Monsieur Bernard, mon voisin. Il est sympathique. • 5. C'est ma cousine. Elle est japonaise. • 6. C'est Hugo, c'est un élève. Il est sérieux. • 7. C'est ma mère. Elle est infirmière. • 8. Ce sont mes sœurs. Elles sont sportives. • 9. C'est Karim, le mari de Sophie. Il est marocain. • 10. C'est Mme Petit, ma professeure. Elle est patiente.");
EX("Bài NP5.5 (Bậc 4) Tuổi của ai?", "[HÌNH: 5 người lớn tuổi có thẻ tên và tuổi: Jeanne 72, Pierre 75, Robert 81, Odette 90, Lucien 96] Écrivez une phrase pour chaque personne : C'est... Il / Elle a ... ans (en lettres).", ["___", "___", "___", "___", "___"]);
A("NP5.5", "C'est Jeanne. Elle a soixante-douze ans. • C'est Pierre. Il a soixante-quinze ans. • C'est Robert. Il a quatre-vingt-un ans. • C'est Odette. Elle a quatre-vingt-dix ans. • C'est Lucien. Il a quatre-vingt-seize ans.");
// ================= 4. GIAO TIẾP =================
BR();
H1("4. Giao tiếp");
dialog("4.1 [TP] Xem ảnh cưới", [
  "**Claire :** Regarde, ce sont les photos du mariage de mon frère.",
  "**Lan :** Oh, c'est joli ! Qui est-ce, la femme en blanc ?",
  "**Claire :** C'est Nadia, sa femme. Elle est algérienne. Elle est architecte.",
  "**Lan :** Elle est très belle ! Elle a les cheveux longs et noirs. Et l'homme à côté, avec la barbe ?",
  "**Claire :** C'est mon frère, Julien. Il a trente-cinq ans.",
  "**Lan :** Il est grand ! Et la dame avec les lunettes ?",
  "**Claire :** C'est ma mère. Elle est très gentille, mais un peu bavarde !",
  "**Lan :** Et ton père, il est où ?",
  "**Claire :** Mon père n'est pas sur la photo. Mes parents sont divorcés. Il habite au Canada.",
  "**Lan :** Ah d'accord. Et les deux petits garçons ?",
  "**Claire :** Ce sont les neveux de Nadia, Sami et Yanis. Ils sont jumeaux.",
  "**Lan :** Ils sont mignons ! Tu as d'autres frères et sœurs ?",
  "**Claire :** Non, j'ai seulement un frère. Et toi ?",
  "**Lan :** Moi, j'ai deux sœurs. Je suis l'aînée.",
],
  "Claire: Xem này, đây là ảnh đám cưới anh tôi. • Lan: Ồ, đẹp quá! Người phụ nữ mặc váy trắng là ai vậy? • Claire: Là Nadia, vợ anh ấy. Chị ấy người Algérie, là kiến trúc sư. • Lan: Chị ấy đẹp quá! Tóc dài và đen. Còn người đàn ông bên cạnh, có râu? • Claire: Là anh tôi, Julien. Anh ấy 35 tuổi. • Lan: Anh ấy cao nhỉ! Còn bà đeo kính? • Claire: Là mẹ tôi. Mẹ rất tốt bụng, nhưng hơi nói nhiều! • Lan: Còn bố cậu đâu? • Claire: Bố tôi không có trong ảnh. Bố mẹ tôi ly hôn rồi. Bố sống ở Canada. • Lan: À ra vậy. Còn hai cậu bé? • Claire: Là cháu của Nadia, Sami và Yanis. Hai đứa sinh đôi. • Lan: Dễ thương quá! Cậu còn anh chị em nào khác không? • Claire: Không, tôi chỉ có một anh trai. Còn cậu? • Lan: Tôi có hai em gái. Tôi là chị cả.",
  ["Qui est Nadia ?", "Comment est Nadia ? (physique)", "Comment est la mère de Claire ? (caractère)", "Pourquoi le père de Claire n'est pas sur la photo ?", "Lan a combien de sœurs ?"],
  "HT 4.1", "1. La femme de Julien, le frère de Claire. • 2. Elle est très belle, elle a les cheveux longs et noirs. • 3. Elle est très gentille, un peu bavarde. • 4. Les parents de Claire sont divorcés, il habite au Canada. • 5. Deux.");
dialog("4.2 [TP] Giới thiệu hàng xóm mới", [
  "**Mme Dubois :** Bonjour ! Vous êtes la nouvelle voisine ?",
  "**Hoa :** Oui, bonjour madame. Je m'appelle Hoa. J'habite au troisième étage.",
  "**Mme Dubois :** Enchantée. Moi, c'est Madame Dubois. Vous habitez seule ?",
  "**Hoa :** Non, avec mon mari et notre fille. Elle a six ans.",
  "**Mme Dubois :** Ah, c'est bien ! Il y a beaucoup d'enfants dans l'immeuble. Mes petits-enfants viennent le mercredi.",
  "**Hoa :** Vous avez combien de petits-enfants ?",
  "**Mme Dubois :** J'en ai quatre ! Et vous avez un animal ?",
  "**Hoa :** Oui, un petit chat gris. Il est très calme.",
  "**Mme Dubois :** Pas de problème. Moi, j'ai un vieux chien, Max. Il est gentil.",
  "**Hoa :** Votre mari habite ici aussi ?",
  "**Mme Dubois :** Non, je suis veuve. J'habite seule avec Max.",
  "**Hoa :** Bon, au revoir, madame. Bonne journée !",
  "**Mme Dubois :** Bonne journée, et bienvenue !",
],
  "Bà Dubois: Chào cô! Cô là hàng xóm mới à? • Hoa: Vâng, chào bà. Cháu tên Hoa. Cháu ở tầng ba. • Bà Dubois: Rất vui được gặp. Tôi là bà Dubois. Cô sống một mình à? • Hoa: Không ạ, cùng chồng và con gái. Cháu bé sáu tuổi. • Bà Dubois: À, hay quá! Tòa nhà có nhiều trẻ con lắm. Các cháu tôi đến chơi vào thứ tư. • Hoa: Bà có mấy cháu ạ? • Bà Dubois: Tôi có bốn đứa! Cô có nuôi con gì không? • Hoa: Có ạ, một con mèo xám nhỏ. Nó rất hiền. • Bà Dubois: Không sao. Tôi có một con chó già, Max. Nó hiền lắm. • Hoa: Chồng bà cũng sống ở đây ạ? • Bà Dubois: Không, tôi góa chồng rồi. Tôi sống một mình với Max. • Hoa: Vâng, chào bà. Chúc bà một ngày tốt lành! • Bà Dubois: Chúc cô một ngày tốt lành, và chào mừng cô!",
  ["Hoa habite à quel étage ?", "Avec qui habite Hoa ?", "Quel âge a la fille de Hoa ?", "Comment est le chat de Hoa ?", "Mme Dubois est mariée ?"],
  "HT 4.2", "1. Au troisième étage. • 2. Avec son mari et sa fille. • 3. Six ans. • 4. Petit, gris, très calme. • 5. Non, elle est veuve.");
dialog("4.3 [JR] Giới thiệu gia đình với bạn trao đổi", [
  "**Chloé :** Salut An ! Bienvenue chez moi ! Je te présente ma famille.",
  "**An :** Merci, Chloé !",
  "**Chloé :** Là, c'est ma mère. Elle est prof de maths. Elle est sérieuse mais très sympa.",
  "**An :** Bonjour, madame !",
  "**Chloé :** Et le grand monsieur avec les cheveux gris, c'est mon beau-père, Éric. Il est cuisinier !",
  "**An :** Ton beau-père ?",
  "**Chloé :** Oui, mes parents sont divorcés. Mon père habite à Marseille. Je vais chez lui pendant les vacances.",
  "**An :** D'accord. Et le petit garçon ?",
  "**Chloé :** C'est Lucas, mon demi-frère. Il a huit ans. Il est drôle mais un peu pénible !",
  "**An :** Ha ha ! Moi aussi, j'ai un petit frère. Il s'appelle Bảo, il a dix ans.",
  "**Chloé :** Et voici Caramel, notre chien. Il adore les visiteurs !",
  "**An :** Il est trop mignon ! Il est marron et blanc, comme mon chien au Vietnam.",
],
  "Chloé: Chào An! Chào mừng đến nhà mình! Mình giới thiệu gia đình mình nhé. • An: Cảm ơn Chloé! • Chloé: Kia là mẹ mình. Mẹ là giáo viên toán. Mẹ nghiêm túc nhưng rất dễ mến. • An: Cháu chào cô ạ! • Chloé: Còn chú cao, tóc xám là bố dượng mình, chú Éric. Chú là đầu bếp! • An: Bố dượng của bạn à? • Chloé: Ừ, bố mẹ mình ly hôn. Bố mình sống ở Marseille. Mình đến nhà bố vào kỳ nghỉ. • An: Ừ. Còn cậu bé? • Chloé: Là Lucas, em trai cùng mẹ khác cha của mình. Em tám tuổi. Em vui tính nhưng hơi phiền! • An: Ha ha! Mình cũng có một em trai. Em tên Bảo, mười tuổi. • Chloé: Còn đây là Caramel, chó nhà mình. Nó rất thích khách! • An: Dễ thương quá! Nó màu nâu và trắng, giống chó của mình ở Việt Nam.",
  ["Quelle est la profession de la mère de Chloé ?", "Qui est Éric ?", "Où habite le père de Chloé ?", "Lucas a quel âge ?", "Comment est Caramel ?"],
  "HT 4.3", "1. Elle est professeure de maths. • 2. Le beau-père de Chloé, il est cuisinier. • 3. À Marseille. • 4. Huit ans. • 5. Il est marron et blanc, très mignon, il adore les visiteurs.");
dialog("4.4 [JR] Tả bạn mới trong lớp", [
  "**Mai :** Tu connais le nouveau dans notre classe ?",
  "**Hugo :** Non. Il est comment ?",
  "**Mai :** Il s'appelle Kenji. Il est japonais. Il est grand et mince, il a les cheveux noirs et courts.",
  "**Hugo :** Il porte des lunettes ?",
  "**Mai :** Oui, des lunettes rondes. Il est un peu timide, mais il est très gentil.",
  "**Hugo :** Il aime le sport ?",
  "**Mai :** Oui, il joue au basket. Il est très bon !",
  "**Hugo :** Super ! On a besoin d'un joueur. Il a des frères et sœurs ?",
  "**Mai :** Il a une grande sœur. Elle est au lycée Victor Hugo.",
  "**Hugo :** Et la nouvelle prof d'anglais, elle est comment ?",
  "**Mai :** Elle est jeune, elle a les cheveux roux et frisés. Elle est drôle !",
  "**Hugo :** Cool. Allez, on va parler à Kenji !",
],
  "Mai: Cậu biết bạn mới trong lớp mình chưa? • Hugo: Chưa. Bạn ấy thế nào? • Mai: Bạn ấy tên Kenji, người Nhật. Cao và gầy, tóc đen và ngắn. • Hugo: Bạn ấy đeo kính không? • Mai: Có, kính tròn. Bạn ấy hơi nhút nhát nhưng rất tốt bụng. • Hugo: Bạn ấy thích thể thao không? • Mai: Có, bạn ấy chơi bóng rổ. Giỏi lắm! • Hugo: Tuyệt! Bọn mình đang cần một cầu thủ. Bạn ấy có anh chị em không? • Mai: Bạn ấy có một chị gái. Chị ấy học trường cấp ba Victor Hugo. • Hugo: Còn cô giáo tiếng Anh mới thì sao? • Mai: Cô trẻ, tóc đỏ hung và xoăn. Cô vui tính lắm! • Hugo: Hay đấy. Nào, mình đi nói chuyện với Kenji!",
  ["Kenji est de quelle nationalité ?", "Décrivez Kenji physiquement.", "Quel est son caractère ?", "Quel sport fait Kenji ?", "Comment est la nouvelle professeure d'anglais ?"],
  "HT 4.4", "1. Japonaise (il est japonais). • 2. Grand, mince, cheveux noirs et courts, lunettes rondes. • 3. Un peu timide, très gentil. • 4. Le basket. • 5. Jeune, cheveux roux et frisés, drôle.");

H2("4.5 Mẫu câu chức năng");
T(["Chức năng", "Hỏi", "Trả lời"], [
  ["Hỏi về anh chị em", "Tu as des frères et sœurs ? / Vous avez des frères et sœurs ?", "J'ai un frère et une sœur. / Je suis fils (fille) unique."],
  ["Hỏi về con cái [TP]", "Vous avez des enfants ?", "Oui, j'ai deux enfants. / Non, je n'ai pas d'enfants."],
  ["Hỏi số lượng", "Combien de frères et sœurs as-tu ?", "J'en ai trois. / Deux sœurs."],
  ["Hỏi tên", "Comment s'appelle ton frère ?", "Il s'appelle Minh."],
  ["Hỏi tuổi", "Quel âge a ta sœur ?", "Elle a dix-sept ans."],
  ["Hỏi nghề [TP]", "Qu'est-ce que fait ton père ?", "Il est ingénieur."],
  ["Hỏi lớp [JR]", "Ton frère est en quelle classe ?", "Il est en sixième."],
  ["Hỏi tình trạng hôn nhân", "Vous êtes marié(e) ?", "Oui, je suis marié(e). / Non, je suis célibataire."],
  ["Nhận diện", "Qui est-ce ?", "C'est ma cousine, Lucie."],
  ["Tả ngoại hình", "Il est comment ? / Elle est comment, physiquement ?", "Il est grand, il a les cheveux courts."],
  ["Tả tính cách", "Elle est comment, de caractère ?", "Elle est gentille et un peu timide."],
  ["Hỏi về vật nuôi", "Tu as un animal ?", "Oui, j'ai un chat. / Non, je n'ai pas d'animal."],
  ["Giới thiệu người", "", "Je te présente... / Je vous présente... / Voici..."],
  ["Đáp lời giới thiệu", "", "Enchanté(e) ! / Ravi(e) de vous rencontrer."],
  ["Nói nơi ở của người thân", "Où habitent tes parents ?", "Ils habitent à Đà Lạt."],
  ["Nói quan hệ", "Vous êtes de la même famille ?", "Oui, c'est mon cousin. / Non, c'est un ami."],
  ["Khen", "", "Elle est jolie ! / Il est trop mignon !"],
  ["Nói thời gian quen biết", "Vous vous connaissez depuis quand ?", "Depuis l'école primaire. / Depuis cinq ans."],
  ["Nói điểm giống", "", "Il ressemble à son père. / Elle a les yeux de sa mère."],
  ["Hỏi lại tên", "Pardon, il s'appelle comment ?", "Il s'appelle Bảo. B-A-O."],
], W3);

H2("4.6 Đóng vai");
EX("", null, [
  "**Tình huống 1 (dùng chung).** Em và bạn trao đổi ảnh gia đình (ảnh thật hoặc ảnh nhà Martin ở 1.1). Mỗi người giới thiệu ít nhất 4 người: tên, quan hệ, tuổi, ngoại hình, tính cách. Người nghe đặt 3 câu hỏi.",
  "**Tình huống 2 [TP].** Em gặp người hàng xóm mới ở thang máy. Chào hỏi, giới thiệu bản thân và gia đình, hỏi về gia đình và vật nuôi của người đó, chào tạm biệt.",
  "**Tình huống 2 [JR].** Em giới thiệu học sinh mới trong lớp cho bạn thân: tên, quốc tịch, tuổi, ngoại hình, tính cách, sở thích.",
  "**Tình huống 3 (trò chơi « Qui est-ce ? »).** [HÌNH: lưới 12 khuôn mặt khác nhau về tóc, mắt, kính, râu, mũ] Một người chọn một khuôn mặt bí mật. Người kia hỏi câu Có/Không (Il porte des lunettes ? Elle a les cheveux longs ?) để đoán trong tối đa 6 câu.",
]);

// ================= 5. NGỮ ÂM =================
H1("5. Ngữ âm và chính tả");
H2("5.1 Nghe phân biệt giống đực, giống cái");
P("Ở nhiều tính từ, chữ -e của giống cái làm **phụ âm cuối được đọc lên**: _grand_ [grɑ̃] đọc không có âm d, _grande_ [grɑ̃d] có âm d. Vì thế khi nghe, nếu thấy phụ âm cuối rõ ràng, thường đó là giống cái.");
T(["Giống đực (phụ âm câm)", "Giống cái (phụ âm được đọc)"], [
  ["petit [pəti]", "petite [pətit]"], ["grand [grɑ̃]", "grande [grɑ̃d]"], ["blond [blɔ̃]", "blonde [blɔ̃d]"], ["français [frɑ̃sɛ]", "française [frɑ̃sɛz]"],
  ["gris [gri]", "grise [griz]"], ["vert [vɛr]", "verte [vɛrt]"], ["gentil [ʒɑ̃ti]", "gentille [ʒɑ̃tij]"], ["sérieux [serjø]", "sérieuse [serjøz]"],
  ["sportif [spɔrtif]", "sportive [spɔrtiv]"], ["brun [brœ̃]", "brune [bryn]"],
], W2);
P("Ngược lại, **jeune, mince, calme, timide, drôle, joli/jolie, poli/polie** đọc giống nhau ở cả hai giống: không thể nghe ra, phải dựa vào il / elle hoặc mạo từ.");
EX("Bài NA1. Nghe: il hay elle? (Bậc 1)", "[AUDIO: CD2-PHON-01] Écoutez. On parle d'un homme (H), d'une femme (F) ou on ne sait pas (?)", ["___", "___", "___", "___", "___", "___", "___", "___", "___", "___"]);
NOTE("Bản chép lời (chỉ đọc phần sau dấu « : », không đọc chủ ngữ):", "1. ... est petite. • 2. ... est grand. • 3. ... est blonde. • 4. ... est jeune. • 5. ... est française. • 6. ... est sérieux. • 7. ... est sportive. • 8. ... est timide. • 9. ... est gris. • 10. ... est gentille.");
A("NA1", "1 F • 2 H • 3 F • 4 ? • 5 F • 6 H • 7 F • 8 ? • 9 H • 10 F");
H2("5.2 Âm [ə] và [e]");
P("**[ə]** như « ơ » nhẹ, môi hơi tròn: _le, de, ce, me, je_. **[e]** như « ê » căng, môi dẹt: _les, des, ces, mes, tes, ses, et, né, café_. Nghe sai hai âm này thì lẫn số ít và số nhiều: _le frère_ (một anh) và _les frères_ (nhiều anh).");
T(["[ə] (số ít)", "[e] (số nhiều)"], [["le cousin", "les cousins"], ["de", "des"], ["ce garçon", "ces garçons"], ["me", "mes"], ["te", "tes"], ["se", "ses"], ["le neveu", "les neveux"], ["je dis", "j'ai dit"], ["le chat", "les chats"], ["ce chien", "ces chiens"]], W2);
EX("Bài NA2. Nghe: số ít hay số nhiều? (Bậc 2)", "[AUDIO: CD2-PHON-02] Écoutez et cochez : singulier (S) ou pluriel (P).", ["___", "___", "___", "___", "___", "___", "___", "___", "___", "___"]);
NOTE("Bản chép lời:", "1. le frère • 2. les sœurs • 3. ce chien • 4. ces chats • 5. le neveu • 6. les enfants • 7. mon oncle • 8. mes oncles • 9. le cousin • 10. ces amis");
A("NA2", "1 S • 2 P • 3 S • 4 P • 5 S • 6 P (nối les‿enfants) • 7 S • 8 P (nối mes‿oncles) • 9 S • 10 P");
NOTE("Mẹo nghe:", "Với danh từ bắt đầu bằng nguyên âm, số nhiều có âm nối [z]: _les‿enfants_ [lezɑ̃fɑ̃], _mes‿amis_. Âm [z] này là dấu hiệu số nhiều rất rõ.");
H2("5.3 Chính tả: dictée");
P("[AUDIO: CD2-PHON-03] Nghe và viết (giáo viên đọc 3 lần: lần 1 đọc bình thường, lần 2 đọc chậm từng cụm, lần 3 đọc lại để kiểm tra).");
NOTE("Bản chép lời dictée (54 từ):", "Je vous présente ma famille. Mon père est grand et brun. Ma mère est petite et blonde. Elle est très gentille. J'ai deux sœurs : elles sont sportives et drôles. Mes grands-parents ont quatre-vingts ans. Nous avons un chat gris, il s'appelle Minou. Je n'ai pas de chien.");
P("Điểm cần chú ý khi chữa: _grand / petite_ (hợp giống) • _gentille_ (hai chữ l) • _sportives, drôles_ (số nhiều giống cái) • _quatre-vingts_ (có s) • _pas de chien_.");
H2("5.4 Câu đọc nhanh");
B("_Ton thé t'a-t-il ôté ta toux ?_ (luyện [t] và [ə]/[e])");
B("_Les cousins de ces cousines sont les cousins de mes cousins._");
B("_Ma tante a de grandes dents et mon oncle a de longs ongles._");

// ================= 6. ĐỌC HIỂU =================
BR();
H1("6. Đọc hiểu theo chủ đề");
H2("6.1 Blog « Ma famille » của Inès");
P("_Bonjour à tous ! Je m'appelle Inès, j'ai 24 ans et j'habite à Lyon. Aujourd'hui, je vous présente ma famille. Nous sommes cinq. Mon père, Karim, a 52 ans. Il est grand, il a une moustache et il est très drôle. Il est boulanger. Ma mère, Sophie, a 50 ans. Elle est petite et brune. Elle est infirmière et très patiente. J'ai un frère et une sœur. Mon frère Yanis a 20 ans, il est étudiant à Paris. Il est sportif mais un peu désordonné ! Ma petite sœur Nour a 15 ans, elle est au lycée. Elle est timide mais très intelligente. Nous avons aussi un chat roux, il s'appelle Pacha. Il est gros et paresseux ! Mes grands-parents habitent à Marseille. Ma grand-mère a quatre-vingt-deux ans. Le dimanche, toute la famille mange ensemble._");
EX("Câu hỏi", "Répondez.", [
  "Inès habite où ?",
  "Il y a combien de personnes dans la famille d'Inès ?",
  "Quelle est la profession de son père ?",
  "Comment est sa mère (physique et caractère) ?",
  "Où habite Yanis ? Pourquoi ?",
  "Vrai ou faux : Nour est bavarde. Justifiez.",
  "Quel âge a la grand-mère d'Inès ?",
]);
A("6.1", "1. À Lyon. • 2. Cinq (personnes). • 3. Il est boulanger. • 4. Petite et brune, très patiente. • 5. À Paris, il est étudiant. • 6. Faux : « Elle est timide ». • 7. Quatre-vingt-deux ans (82 ans).");
H2("6.2 [TP] Email nhờ đón bạn ở sân bay");
P("_De : julie.martin@mail.fr • À : thomas.leroy@mail.fr • Objet : Ma cousine arrive samedi !_");
P("_Salut Thomas, je suis au travail samedi et ma cousine Emma arrive de Montréal à l'aéroport à 14 h 30. Tu peux aller la chercher, s'il te plaît ? Elle a 28 ans. Elle est grande et mince, elle a les cheveux roux et frisés. Elle porte des lunettes rouges. Elle a une valise verte. Elle est très sympa, un peu bavarde ! Son numéro de téléphone : 06 72 81 94 15. Elle va dormir chez moi, voici les clés de mon appartement chez ma voisine, Madame Petit. Merci beaucoup ! Bises, Julie_");
EX("Câu hỏi", "Répondez.", [
  "Pourquoi Julie écrit à Thomas ?",
  "Emma est qui pour Julie ?",
  "Emma arrive à quelle heure ?",
  "Comment reconnaître Emma ? (2 éléments)",
  "Quel est le caractère d'Emma ?",
  "Le numéro d'Emma : 06 ___ ___ ___ ___",
  "Où sont les clés ?",
]);
A("6.2 [TP]", "1. Pour demander d'aller chercher sa cousine à l'aéroport. • 2. Sa cousine. • 3. À 14 h 30. • 4. Grande, mince, cheveux roux et frisés, lunettes rouges, valise verte (2 ý bất kỳ). • 5. Très sympa, un peu bavarde. • 6. 72 81 94 15. • 7. Chez la voisine de Julie, Madame Petit.");
H2("6.2 [JR] Tin nhắn nhờ đón em ở trường");
P("_Coucou Léo ! Maman a un rendez-vous chez le médecin ce soir. Tu peux aller chercher notre cousin Théo à l'école à 16 h 30 ? Il est en CE2, dans la classe de Madame Roux. Il a huit ans. Il est petit, il a les cheveux blonds et courts. Il porte un manteau bleu et un sac à dos rouge. Attention, il est très timide avec les gens qu'il ne connaît pas. Dis-lui : « Je suis Léo, le grand frère de Clara. » Après, vous pouvez goûter à la maison. Il y a des gâteaux dans la cuisine. Merci ! Clara_");
EX("Câu hỏi", "Répondez.", [
  "Pourquoi la mère est absente ?",
  "Qui est Théo pour Léo ?",
  "Léo doit aller à l'école à quelle heure ?",
  "Théo est dans quelle classe ?",
  "Comment reconnaître Théo ? (2 éléments)",
  "Pourquoi Léo doit dire une phrase spéciale ?",
  "Qu'est-ce qu'il y a dans la cuisine ?",
]);
A("6.2 [JR]", "1. Elle a un rendez-vous chez le médecin. • 2. Son cousin. • 3. À 16 h 30. • 4. En CE2, dans la classe de Madame Roux. • 5. Petit, cheveux blonds et courts, manteau bleu, sac à dos rouge (2 ý bất kỳ). • 6. Parce que Théo est très timide avec les gens qu'il ne connaît pas. • 7. Des gâteaux.");

// ================= 7. LUYỆN ĐỀ =================
BR();
H1("7. Luyện dạng đề DELF A1");
NOTE("Nhắc lại format:", "Đọc hiểu DELF A1 gồm 4 bài, mỗi bài khoảng 5 câu (chọn A/B/C, chọn hình, trả lời ngắn), 6 hoặc 7 điểm, tổng 25 điểm trong 30 phút. Ba bài dưới đây luyện dạng **tin nhắn, email** (bài 1 của đề thật). Mỗi bài làm trong **7 phút**. Chính tả không bị trừ điểm.");
H2("7.1 Trọng tâm: Compréhension des écrits");
H3("Bài đọc 1. Thư mời (6 điểm)");
P("**[TP]** _Bonjour à tous ! Mon mari Antoine et moi, nous fêtons nos dix ans de mariage le samedi 14 juin. Nous vous invitons à dîner au restaurant « La Belle Époque », 8 place de la République, à 20 heures. Les enfants sont les bienvenus ! Apportez seulement votre bonne humeur, pas de cadeaux s'il vous plaît. Merci de répondre avant le 1er juin par téléphone au 07 85 92 13 44. À bientôt ! Céline_");
P("**[JR]** _Salut tout le monde ! Mon petit frère Nathan a dix ans le mercredi 12 mars. Ma mère organise une fête surprise à la maison, 15 rue des Roses, à 15 heures. Chut ! Nathan ne sait pas ! Apportez vos jeux vidéo : il adore ça. Ma mère prépare un gâteau au chocolat. Répondez-moi avant lundi par message au 06 91 77 38 52. Merci ! Jade_");
EX("", "Répondez aux questions.", [
  "Ce message est : A. une invitation  B. une demande d'aide  C. une excuse  (1 point)",
  "Quelle est la date de la fête ? (1 point)",
  "[HÌNH: 3 hình A. nhà hàng; B. ngôi nhà; C. công viên] La fête est où ? (2 points)",
  "[TP] Qu'est-ce qu'il ne faut pas apporter ? / [JR] Qu'est-ce qu'il faut apporter ? (1 point)",
  "Comment répondre ? A. Par email  B. Par téléphone ou message  C. En personne  (1 point)",
]);
A("Bài đọc 1", "[TP] 1 A • 2 le samedi 14 juin • 3 A (restaurant) • 4 des cadeaux • 5 B. [JR] 1 A • 2 le mercredi 12 mars • 3 B (maison) • 4 des jeux vidéo • 5 B.");
H3("Bài đọc 2. Tin nhắn nhờ đón người (6 điểm)");
P("**[TP]** _Salut Marc ! Mon train arrive en retard, je ne peux pas aller chercher mon père à la gare à 17 h. Tu peux y aller ? Il arrive de Bordeaux, voie 7. Il a 78 ans. Il a les cheveux blancs, une barbe et il porte un chapeau noir. Il marche avec une canne. Il est un peu sourd : parle fort ! Emmène-le chez moi, ma femme est à la maison. Merci mille fois ! Paul_");
P("**[JR]** _Coucou Sarah ! Je suis malade aujourd'hui. Tu peux accueillir la nouvelle élève, Aya, devant le collège à 8 h ? Elle a 12 ans, elle est marocaine. Elle a les cheveux longs et noirs avec une tresse. Elle porte des lunettes violettes et un sac jaune. Elle est sympa mais elle ne parle pas bien français. Montre-lui la classe de 6e B, salle 12. Merci ! Lou_");
EX("", "Répondez aux questions.", [
  "Pourquoi l'auteur ne peut pas y aller ? (1 point)",
  "Le rendez-vous est à quelle heure ? (1 point)",
  "[HÌNH: TP: 3 ông cụ A. tóc bạc, râu, mũ đen, gậy; B. hói, đeo kính; C. tóc bạc, không râu, mũ trắng. JR: 3 bé gái A. tóc ngắn, kính tím; B. tóc dài đen thắt bím, kính tím, túi vàng; C. tóc vàng, túi vàng] Quelle est la personne ? (2 points)",
  "[TP] Pourquoi il faut parler fort ? / [JR] Quel est le problème d'Aya ? (1 point)",
  "[TP] Où emmener le père ? / [JR] Où emmener Aya ? (1 point)",
]);
A("Bài đọc 2", "[TP] 1 Son train arrive en retard. • 2 À 17 h. • 3 A • 4 Il est un peu sourd. • 5 Chez Paul. [JR] 1 Lou est malade. • 2 À 8 h. • 3 B • 4 Elle ne parle pas bien français. • 5 En classe de 6e B, salle 12.");
H3("Bài đọc 3. Email giới thiệu người (7 điểm)");
P("**[TP]** _Chère Anne, je te présente mon voisin, Victor. Il cherche une professeure de piano pour sa fille Léna. Léna a sept ans, elle est très dynamique et elle adore la musique. Victor est veuf, il travaille beaucoup : il est pilote. Il est disponible le mardi et le jeudi soir. Il habite au 25 avenue Foch, deuxième étage. Tu peux l'appeler au 06 83 40 75 99. C'est un homme très gentil et poli. Bisous, Martine_");
P("**[JR]** _Salut Emma, je te présente ma cousine Zoé. Elle arrive à Nantes en septembre et elle cherche des amis ! Elle a 14 ans, elle est en quatrième comme toi. Elle est drôle et très sportive : elle fait du handball. Elle a un chien, Pixel, et un lapin. Elle habite rue Pasteur, à côté de la piscine. Tu peux lui écrire sur son portable, le 07 72 18 96 81. Vous allez bien vous entendre ! Bises, Margot_");
EX("", "Répondez aux questions.", [
  "[TP] Victor cherche quoi ? / [JR] Zoé cherche quoi ? (1 point)",
  "[TP] Léna a quel âge ? / [JR] Zoé est en quelle classe ? (1 point)",
  "[TP] Quelle est la profession de Victor ? / [JR] Quel sport fait Zoé ? (2 points)",
  "[TP] Victor est disponible quand ? / [JR] Zoé a quels animaux ? (1 point)",
  "Il / Elle habite où ? (1 point)",
  "Écrivez le numéro de téléphone. (1 point)",
]);
A("Bài đọc 3", "[TP] 1 Une professeure de piano pour sa fille. • 2 Sept ans. • 3 Il est pilote. • 4 Le mardi et le jeudi soir. • 5 Au 25 avenue Foch, deuxième étage. • 6 06 83 40 75 99. [JR] 1 Des amis. • 2 En quatrième. • 3 Le handball. • 4 Un chien (Pixel) et un lapin. • 5 Rue Pasteur, à côté de la piscine. • 6 07 72 18 96 81.");
NOTE("Chiến lược rút ra:", "1. Câu hỏi đầu luôn hỏi **mục đích** tin nhắn: đọc câu đầu và câu cuối. 2. Câu chọn hình: gạch chân **mọi chi tiết ngoại hình** trong văn bản rồi loại hình thiếu một chi tiết. 3. Số điện thoại, ngày, giờ: chép đúng, không cần câu đầy đủ. 4. Bẫy thường gặp: văn bản nói « pas de cadeaux », đề hỏi cần mang gì.");
H2("7.2 Kỹ năng phụ: Production orale, phần 1 (câu hỏi về gia đình)");
H3("Bộ câu hỏi 1 [TP] (giám khảo dùng vous)");
EX("", null, ["Vous avez des frères et sœurs ?", "Comment s'appellent-ils ?", "Vous êtes marié(e) ?", "Vous avez des enfants ?", "Où habitent vos parents ?", "Qu'est-ce que fait votre père / votre mère ?", "Décrivez une personne de votre famille.", "Vous avez un animal ?", "Vous voyez souvent votre famille ?", "Qui est votre meilleur(e) ami(e) ? Il / Elle est comment ?"]);
H3("Bộ câu hỏi 2 [JR] (giám khảo dùng tu)");
EX("", null, ["Tu as des frères et sœurs ?", "Ils ont quel âge ?", "Tu habites avec qui ?", "Tes parents travaillent ? Qu'est-ce qu'ils font ?", "Comment est ta mère ?", "Tu as un animal ? Comment il s'appelle ?", "Tu as des cousins ?", "Comment s'appelle ton meilleur ami / ta meilleure amie ?", "Il / Elle est comment ?", "Tu ressembles à ton père ou à ta mère ?"]);
H3("Bài nói mẫu tốt [TP]");
P("_J'ai une sœur, elle s'appelle Linh. Elle a vingt-huit ans, elle est mariée et elle a un petit garçon. Moi, je suis célibataire. Mes parents habitent à Huế. Mon père est professeur et ma mère est commerçante. Ma mère est petite, elle a les cheveux longs et noirs. Elle est très gentille et un peu bavarde. Je n'ai pas d'animal, mais ma sœur a un chat._");
P("Vì sao tốt: câu đầy đủ, có thêm chi tiết, dùng đúng mon / ma / mes, hợp giống tính từ (petite, gentille, bavarde), có pas de / pas d'.");
H3("Bài nói trung bình có sửa [JR]");
T(["Học sinh nói", "Sửa", "Lý do"], [
  ["J'ai un frère. Il est 12 ans.", "Il a 12 ans.", "Tuổi dùng avoir"],
  ["Mon mère est professeur.", "Ma mère est professeure.", "mère giống cái: ma"],
  ["Elle est grand et gentil.", "Elle est grande et gentille.", "Hợp giống tính từ"],
  ["Je n'ai pas un chien.", "Je n'ai pas de chien.", "Sau pas: de"],
  ["Mon ami ? Grand. Sympa.", "Mon ami s'appelle Bảo. Il est grand et sympa.", "Trả lời câu đầy đủ, thêm chi tiết"],
], W3);

H2("7.3 Kỹ năng phụ: Compréhension de l'oral (tin nhắn thoại tả người)");
NOTE("Cách làm bài nghe:", "Dạng bài Nghe 2 của đề (tin nhắn thoại) và câu tả người ở bài kiểm tra giữa chặng 1: nghe **2 lần**, có 30 giây đọc câu hỏi trước. Câu chọn hình: trước khi nghe, nhìn 3 hình và gọi tên điểm KHÁC nhau (tóc dài hay ngắn, có kính hay không, cao hay thấp). Lúc nghe chỉ cần bắt đúng các từ đó.");
H3("Bài nghe 1. Tin nhắn thoại: ai đến đón? (5 điểm)");
P("[AUDIO: CD2-CO-01 TP / CD2-CO-01 JR]");
EX("", "Lisez les questions. Écoutez le message et répondez.", [
  "[TP] Qui va chercher Claire à l'aéroport ? A. Son frère  B. Son cousin  C. Son oncle / [JR] Qui va chercher Léo à l'école ? A. Sa grand-mère  B. Sa tante  C. Sa sœur  (1 point)",
  "[HÌNH: TP: A. người đàn ông cao, tóc ngắn màu nâu, đeo kính; B. người đàn ông thấp, tóc dài, không kính; C. người đàn ông cao, hói, không kính. JR: A. người phụ nữ thấp, tóc trắng ngắn, đeo kính; B. người phụ nữ cao, tóc vàng dài; C. người phụ nữ thấp, tóc đen dài, không kính] Quelle est la personne ? (2 points)",
  "[TP] Il a quel âge ? / [JR] Elle a quel âge ? (1 point)",
  "[TP] Il arrive à quelle heure ? / [JR] Elle arrive à quelle heure ? (1 point)",
]);
NOTE("Bản chép lời [TP]:", "Allô Claire, c'est Marc. Désolé, je ne peux pas venir à l'aéroport ce soir. C'est mon cousin Julien qui vient te chercher. Il a trente-deux ans. Il est grand, il a les cheveux courts et bruns, et il porte des lunettes. Il arrive à vingt heures quinze, devant la sortie numéro deux. Bon voyage, à demain !");
NOTE("Bản chép lời [JR]:", "Coucou Léo, c'est maman. Ce soir, je travaille tard. C'est ta grand-mère qui vient te chercher à l'école. Elle a soixante-huit ans. Elle est petite, elle a les cheveux blancs et courts, et elle porte des lunettes. Elle arrive à seize heures trente, devant le portail. Bisous, à ce soir !");
A("Bài nghe 1 CĐ2", "[TP] 1 B (mon cousin Julien) • 2 A (grand, cheveux courts et bruns, lunettes) • 3 32 ans • 4 20 h 15. [JR] 1 A (ta grand-mère) • 2 A (petite, cheveux blancs et courts, lunettes) • 3 68 ans • 4 16 h 30.");
NOTE("Chiến lược rút ra:", "1. Câu « Qui ? » trả lời bằng **quan hệ gia đình** (cousin, grand-mère), không phải tên riêng. 2. Bẫy hay gặp: người nhắn tin (Marc, maman) KHÔNG phải người đến đón. 3. Hình đúng phải khớp CẢ BA chi tiết (chiều cao, tóc, kính); hình sai thường đúng một chi tiết, sai chi tiết còn lại. 4. Số tuổi từ 70 đến 99 nghe kỹ: soixante-huit (68) khác soixante-dix-huit (78).");

// ================= 8. ÔN LẠI =================
H1("8. Ôn lại Chủ đề 1");
EX("Bài ÔL1. Hoàn thành hồ sơ", "Complétez avec être, avoir, s'appeler, habiter.", ["Ma sœur ___ Linh.", "Elle ___ vingt ans.", "Elle ___ étudiante.", "Elle ___ à Hanoï.", "Mes parents ___ vietnamiens.", "Ils ___ deux enfants.", "Nous ___ un chat.", "Tu ___ comment ?", "Vous ___ à Paris ?", "Je ___ fille unique."]);
A("ÔL1", "1. s'appelle • 2. a • 3. est • 4. habite • 5. sont • 6. ont • 7. avons • 8. t'appelles • 9. habitez • 10. suis");
EX("Bài ÔL2. Đặt câu hỏi", "Posez la question.", ["___ ? Il s'appelle Nam.", "___ ? Elle a quinze ans.", "___ ? Ils habitent à Lyon.", "___ ? Elle est infirmière.", "___ ? Oui, j'ai deux frères.", "___ ? Je suis vietnamien.", "___ ? C'est mon oncle.", "___ ? Il est grand et brun."]);
A("ÔL2", "1. Comment il s'appelle / Comment s'appelle ton frère • 2. Quel âge elle a / Elle a quel âge • 3. Où ils habitent / Où habitent-ils • 4. Quelle est sa profession / Qu'est-ce qu'elle fait • 5. Tu as des frères et sœurs • 6. Quelle est ta nationalité • 7. Qui est-ce • 8. Il est comment");

// ================= 9. KIỂM TRA =================
BR();
H1("9. Bài kiểm tra cuối chủ đề (25 điểm, 25 phút)");
H2("A. Nghe (6 điểm)");
P("[AUDIO: CD2-TEST-01] Nghe 2 lần.");
EX("", "Répondez.", ["Qui parle ? A. La mère de Sophie  B. La tante de Sophie  C. L'amie de Sophie  (1 point)", "[HÌNH: A. cô bé cao, tóc vàng dài, váy đỏ; B. cô bé thấp, tóc nâu ngắn, kính, váy đỏ; C. cô bé thấp, tóc nâu ngắn, không kính, áo xanh] Quelle est Emma ? (2 points)", "Emma a quel âge ? (1 point)", "Emma a combien de frères ? (1 point)", "Comment est Emma ? A. Timide  B. Bavarde  C. Paresseuse  (1 point)"]);
NOTE("Bản chép lời:", "Bonjour Sophie, c'est Nathalie, ta tante. Demain, ma fille Emma vient chez toi pour la fête. Elle a neuf ans. Elle est petite, elle a les cheveux bruns et courts, elle porte des lunettes et une robe rouge. Elle a deux frères, mais ils ne viennent pas. Attention, Emma est un peu timide ! Merci et à demain !");
H2("B. Từ vựng và ngữ pháp (9 điểm)");
EX("", "Choisissez ou complétez.", [
  "La sœur de mon père est ma ___ .", "Le fils de ma tante est mon ___ .", "Le contraire de « paresseux » : ___ .",
  "Paul aime (son / sa) ___ sœur.", "(Ma / Mon) ___ amie s'appelle Inès.", "Je n'ai pas (un / de) ___ chien.", "Mes sœurs sont (sportifs / sportives) ___ .",
  "Ma mère est (gentil) ___ .", "(C'est / Il est) ___ mon voisin.",
]);
H2("C. Đọc hiểu (5 điểm)");
P("_Salut Nina ! Je te présente mon correspondant anglais, Oliver. Il arrive dimanche à 11 h à la gare. Il a 16 ans. Il est grand, il a les cheveux blonds et il porte un pull vert. Il est drôle et très poli. Il a deux sœurs et un chien. Tu peux venir avec moi à la gare ? Merci ! Hugo_");
EX("", "Répondez.", ["Oliver arrive quel jour et à quelle heure ? (1 point)", "Comment reconnaître Oliver ? (2 éléments, 2 points)", "Oliver a combien de sœurs ? (1 point)", "Qu'est-ce que Hugo demande à Nina ? (1 point)"]);
NOTE("Cách viết tin nhắn 40 từ chuẩn DELF A1 (Viết bài 2):", "Bài kiểm tra giữa chặng 1 và đề DELF A1 có bài viết tin nhắn **tối thiểu 40 từ** (15 trên 25 điểm phần Viết). Viết theo khung 4 bước: **1. Lời chào**: Salut Tom ! / Bonjour Madame, • **2. Trả lời ĐỦ mọi ý đề hỏi**, mỗi ý một câu, nối bằng et, mais • **3. Một câu hỏi ngắn** cho người nhận: Et toi, tu as des frères ? • **4. Lời kết + ký tên**: À bientôt ! Lan. Đếm từ trước khi nộp: lời chào và tên cũng tính là từ, nhưng thiếu một ý của đề là mất điểm nội dung dù đủ 40 từ.");
H2("D. Viết (5 điểm)");
P("_Vous avez un nouveau correspondant français, Tom. Écrivez-lui un message pour présenter votre famille : combien de personnes, leur âge, leur physique et leur caractère. Posez-lui une question. (40 mots minimum)_");
P("Chấm: lời chào, lời kết, câu hỏi cho người nhận (1 đ) • nội dung đủ các ý (1,5 đ) • hợp giống, tính từ sở hữu đúng (1,5 đ) • từ nối, độ dài từ 40 từ (1 đ).");
P("_Bài mẫu: Salut Tom ! Dans ma famille, nous sommes quatre. Mon père a cinquante ans, il est grand et très drôle. Ma mère est petite et gentille. J'ai une sœur, elle a douze ans, elle est bavarde mais sympa. Et toi, tu as des frères et sœurs ? À bientôt ! Minh (49 mots)_");
A("Bài kiểm tra", "A. 1 B (ta tante) • 2 B (petite, cheveux bruns et courts, lunettes, robe rouge) • 3 9 ans • 4 deux • 5 A (timide). B. 1 tante • 2 cousin • 3 travailleur • 4 sa • 5 Mon • 6 de • 7 sportives • 8 gentille • 9 C'est. C. 1 dimanche, 11 h • 2 grand, cheveux blonds, pull vert (2 ý) • 3 deux • 4 de venir avec lui à la gare. D. Theo thang chấm.");

// ================= 10. TỰ ĐÁNH GIÁ =================
H1("10. Tự đánh giá");
T(["Je peux...", "Tốt", "Tạm được", "Chưa"], [
  ["... giới thiệu các thành viên gia đình em", "", "", ""],
  ["... nói tình trạng hôn nhân của một người", "", "", ""],
  ["... tả ngoại hình một người (vóc dáng, tóc, mắt, đặc điểm)", "", "", ""],
  ["... tả tính cách bằng ít nhất 10 tính từ", "", "", ""],
  ["... dùng đúng mon / ma / mes, son / sa / ses", "", "", ""],
  ["... hợp giống, số tính từ và đặt đúng vị trí", "", "", ""],
  ["... phân biệt c'est và il / elle est", "", "", ""],
  ["... đọc và viết số từ 70 đến 100", "", "", ""],
  ["... hiểu một tin nhắn mời, nhờ đón, giới thiệu người", "", "", ""],
  ["... trả lời câu hỏi của giám khảo về gia đình", "", "", ""],
], W4);

// ================= 11. FICHE MÉMO =================
H1("11. Phiếu tổng kết (Fiche mémo)");
T(["Mục", "Ghi nhớ"], [
  ["Tính từ sở hữu", "mon / ma / mes • ton / ta / tes • son / sa / ses • notre / nos • votre / vos • leur / leurs. Hợp với vật sở hữu. mon amie (nguyên âm)"],
  ["Mạo từ", "un / une / des (lần đầu) • le / la / l' / les (xác định, sau aimer) • pas de / pas d' (sau phủ định)"],
  ["Tính từ giống cái", "+e • -eux → -euse • -if → -ive • -eur → -euse • -ien → -ienne • beau/belle, vieux/vieille, nouveau/nouvelle, gentil/gentille, blanc/blanche, roux/rousse, long/longue"],
  ["Vị trí", "Đa số sau danh từ. BAGS trước: beau, joli, jeune, vieux, nouveau, bon, gentil, grand, petit, gros"],
  ["C'est / il est", "C'est + tên, mạo từ + danh từ • Il / Elle est + tính từ, nghề (không mạo từ), quốc tịch"],
  ["Số 70 đến 100", "soixante-dix, soixante et onze... quatre-vingts, quatre-vingt-un... quatre-vingt-dix... cent"],
  ["Tả người", "Il est grand. • Elle a les cheveux longs / les yeux bleus. • Il porte des lunettes. • Il a une barbe."],
  ["Ngữ âm", "petit / petite: phụ âm cuối đọc ở giống cái • le [ə] / les [e]"],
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
  ["CD2-GR-01", "10 số từ 70 đến 100", "NP5.2"], ["CD2-PHON-01", "10 tính từ: nam hay nữ", "NA1"], ["CD2-PHON-02", "10 cụm số ít / số nhiều", "NA2"],
  ["CD2-PHON-03", "dictée", "5.3"], ["CD2-CO-01 TP / JR", "Tin nhắn thoại tả người đến đón", "7.3"], ["CD2-TEST-01", "Tin nhắn thoại của dì: tả Emma", "9 A"], ["(tùy chọn)", "4 hội thoại mục 4", "4.1 đến 4.4"], ["(tùy chọn)", "Bộ câu hỏi Nói 1 và 2 (giọng giám khảo)", "7.2"],
], W3);
P("Bản chép lời nằm ngay dưới từng bài (khung « Bản chép lời »). Tốc độ chậm vừa, mỗi bài đọc 2 lần.");
H2("13.2 Kế hoạch 6 buổi (90 phút/buổi)");
T(["Buổi", "Nội dung trên lớp", "Bài về nhà"], [
  ["1", "Khởi động 1.1 đến 1.3 (20') • Gia đình, hôn nhân 2.1, 2.2 (30') • Tính từ sở hữu 3.1 (40')", "TV1 đến TV4, NP1.2, NP1.3"],
  ["2", "Mạo từ, pas de 3.2 (35') • Hội thoại 4.1 hoặc 4.3 (25') • Đọc hiểu 6.1 (30')", "NP2.2 đến NP2.4"],
  ["3", "Ngoại hình, tính cách 2.3, 2.4 (35') • Hợp giống tính từ 3.3 (40') • Ngữ âm 5.1 (15')", "TV5 đến TV7, NP3.2 đến NP3.4"],
  ["4", "Vị trí tính từ 3.4 (35') • Vật nuôi, bạn bè 2.5, 2.6 (20') • Hội thoại 4.2 hoặc 4.4, đóng vai 4.6 (35')", "TV8, NP4.2 đến NP4.4"],
  ["5", "C'est / il est, số 70 đến 100 3.5 (40') • Ngữ âm 5.2, dictée 5.3 (25') • Đọc hiểu 6.2 (25')", "NP5.3 đến NP5.5; mẫu câu 4.5"],
  ["6", "Luyện đề Đọc 7.1, 3 bài tính giờ (35') • Nói phần 1, 7.2 (25') • Ôn lại 8 (10') • Kiểm tra 9 (20')", "Tự đánh giá mục 10; chữa lại bài kiểm tra"],
], [800, 5626, 2600]);
H2("13.3 Gợi ý chuyển vào FRACILE");
T(["Bài", "Loại câu hỏi FRACILE"], [
  ["Kiểm tra đầu vào, NP1.1, NP3.1, NP5.1", "Trắc nghiệm một đáp án"],
  ["TV1, TV6", "Nối cặp hoặc trắc nghiệm"],
  ["NP5.2, NA1, NA2", "Nghe rồi chọn / nghe rồi điền"],
  ["TV2 đến TV4, TV7, NP1.2, NP2.1, NP2.2, NP3.2, NP3.3, NP4.2, NP5.3", "Điền từ vào chỗ trống"],
  ["NP4.3", "Sắp xếp từ thành câu"],
  ["NP1.3, NP2.3, NP4.1, NP5.4", "Viết lại câu (chấm theo đáp án, chấp nhận biến thể)"],
  ["TV5, Bài đọc 1 đến 3 (câu chọn hình)", "Trắc nghiệm có hình"],
  ["TV8, NP1.4, NP2.4, NP4.4, NP5.5, bài kiểm tra phần D", "Tự luận ngắn (giáo viên chấm)"],
  ["Bài đọc 1 đến 3 mục 7.1", "Bài luyện có tính giờ 7 phút mỗi bài"],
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
