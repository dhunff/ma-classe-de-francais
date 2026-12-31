/* Khối B, kỹ năng Nghe (25/12/2026): số điện thoại, tin nhắn đổi lịch (TP, JR), 2 đề đo (TP, JR).
 * Lời thoại VÀ câu hỏi ở đây. gt_a1.mjs lấy câu hỏi (kèm địa chỉ file âm thanh cố định), khoiB_nghe_audio.mjs
 * lấy lời thoại để tạo file. Dàn ý ở docs/dan-y-khoi-B-A1.md.
 * Số điện thoại lấy trong các dải dành riêng cho phim ảnh ở Pháp (01 99 00, 02 61 91…), không trúng số của ai.
 * Câu: [đề, đáp án, điểm]; đáp án là mảng = điền, { c } = chọn chữ, { h } = chọn hình (đáp án đúng đứng đầu). */
export const KHO_NGHE = "https://cdszvnuaibnnkrvynyck.supabase.co/storage/v1/object/public/nghe/";
/* Bài thu lại tên Pháp (31/12): file tên mới, để đổi cùng lúc với câu hỏi (migration 366) và không vướng bộ nhớ đệm. */
const THU_LAI = ["gta1kbnghe3jr", "gta1kbnghe3tp", "gta1kbnghedojr", "gta1kt1nghejr", "gta1kt1nghetp"];
export const tepNghe = (id) => `kb-${id}${THU_LAI.includes(id) ? "-v2" : ""}`;

const DON = ["zéro", "un", "deux", "trois", "quatre", "cinq", "six", "sept", "huit", "neuf", "dix", "onze", "douze", "treize", "quatorze", "quinze", "seize", "dix-sept", "dix-huit", "dix-neuf"];
const CHUC = ["", "", "vingt", "trente", "quarante", "cinquante", "soixante", "soixante", "quatre-vingt", "quatre-vingt"];
/* Một cặp số đọc như người Pháp đọc số điện thoại: 04 = zéro quatre, 72 = soixante-douze. */
export const docCap = (s) => {
  const n = Number(s);
  if (s[0] === "0") return `zéro ${DON[n]}`;
  if (n < 20) return DON[n];
  const c = Math.floor(n / 10), goc = c === 7 || c === 9 ? (c - 1) * 10 : c * 10, le = n - goc;
  if (n === 80) return "quatre-vingts";
  if (!le) return CHUC[c];
  return c < 8 && (le === 1 || le === 11) ? `${CHUC[c]} et ${DON[le]}` : `${CHUC[c]}-${DON[le]}`;
};
export const docSo = (so) => so.split(" ").map(docCap).join(", ");
const tel = (so) => [so, so.replace(/ /g, ""), so.replace(/ /g, "."), so.replace(/ /g, "-")];

/* Bài 1: sáu số điện thoại, mỗi số có một cặp dễ lẫn. */
export const SO_DT = [
  ["l'hôtel", "01 99 00 16 60"], ["le restaurant", "02 61 91 13 30"], ["le dentiste", "03 53 01 74 64"],
  ["l'école", "04 65 71 92 82"], ["la mairie", "05 36 49 15 50"], ["Julie", "06 39 98 70 77"],
];
export const cauSoDt = () => SO_DT.map(([ai, so], i) => [`Phrase ${i + 1} (${ai}). Quel est le numéro de téléphone ?`, tel(so), 1]);

const S = { TP3: "03 53 01 67 12", JR3: "02 61 91 76 14", TPD: "04 65 71 93 20", JRD: "05 36 49 62 72" };

/* Bài 3: tin nhắn hành chính đổi lịch hẹn. */
export const TIN_DOI = {
  TP: { ten: "La mairie appelle", loi: [["nova", `Bonjour madame Fournier, ici la mairie de Valbois. Vous avez rendez-vous mardi à dix heures pour votre carte de bibliothèque. Je suis désolée, le bureau est fermé mardi. Je vous propose jeudi, à quatorze heures quinze. Apportez votre passeport et une photo. Pour confirmer, appelez le ${docSo(S.TP3)}. Merci, au revoir.`]],
    cau: ({ gio }) => [
      ["Qui appelle ?", { c: ["La mairie", "L'école", "La banque"] }, 1],
      ["Pourquoi est-ce que le rendez-vous change ?", { c: ["Le bureau est fermé.", "La secrétaire est malade.", "Madame Fournier travaille."] }, 1],
      ["Le nouveau rendez-vous est quel jour ?", ["Jeudi", "le jeudi"], 1],
      ["Le nouveau rendez-vous est à quelle heure ?", gio(14, 15), 1],
      ["Qu'est-ce qu'il faut apporter ?", { c: ["Un passeport et une photo", "Un passeport et un livre", "Deux photos"] }, 1],
      ["Quel est le numéro de téléphone ?", tel(S.TP3), 1]] },
  JR: { ten: "Le collège appelle", loi: [["shimmer", `Bonjour, ici le collège Victor-Hugo. C'est un message pour Chloé. Le cours de dessin de lundi est annulé, parce que le professeur est malade. Le cours a lieu mercredi, à treize heures trente, en salle huit. Chloé doit apporter ses crayons de couleur. Vous pouvez rappeler au ${docSo(S.JR3)}. Merci et bonne journée.`]],
    cau: ({ gio }) => [
      ["Qui appelle ?", { c: ["Le collège", "La bibliothèque", "Le médecin"] }, 1],
      ["Pourquoi est-ce que le cours change de jour ?", { c: ["Le professeur est malade.", "La salle est fermée.", "Chloé est en vacances."] }, 1],
      ["Le nouveau cours est quel jour ?", ["Mercredi", "le mercredi"], 1],
      ["Le nouveau cours est à quelle heure ?", gio(13, 30), 1],
      ["Qu'est-ce que Chloé doit apporter ?", { c: ["Des crayons de couleur", "Un cahier", "Une photo"] }, 1],
      ["Quel est le numéro de téléphone ?", tel(S.JR3), 1]] },
};

/* Bài đo: ba tài liệu (4 + 5 + 6 điểm) rồi 5 hội thoại ghép với 6 hình (10 điểm), như đề DELF A1. */
export const DO_NGHE = {
  TP: {
    tai: [
      { canh: "Vous êtes au musée. Vous entendez cette annonce.", loi: [["coral", "Mesdames et messieurs, bonjour et bienvenue au musée de la Mer. Attention : aujourd'hui, le musée ferme à dix-sept heures trente, et pas à dix-neuf heures. La visite avec un guide commence dans dix minutes, devant la boutique. Elle coûte six euros. Les photos sont interdites dans la salle trois. Merci et bonne visite !"]],
        cau: ({ gio, tien }) => [
          ["Aujourd'hui, le musée ferme à quelle heure ?", gio(17, 30), 1],
          ["Où est-ce que la visite commence ?", { c: ["Devant la boutique", "Dans la salle trois", "Devant le café"] }, 1],
          ["Combien coûte la visite avec un guide ?", [...tien(6), "six euros"], 1],
          ["Qu'est-ce qui est interdit dans la salle trois ?", { c: ["Les photos", "Les téléphones", "Les sacs"] }, 1]] },
      { canh: "Vous entendez ce message sur votre répondeur.", loi: [["ash", "Salut, c'est Karim ! Dimanche, on fait un pique-nique au parc avec les collègues. Tu viens ? On se retrouve à midi devant la gare, et on prend le bus ensemble. J'ai déjà le fromage, et Nadia apporte de l'eau. Est-ce que tu peux apporter des pommes ? Appelle-moi ce soir !"]],
        cau: ({ B }) => [
          ["Qu'est-ce que Karim propose ?", { c: ["Un pique-nique", "Un dîner au restaurant", "Un match de foot"] }, 1],
          ["C'est quel jour ?", ["Dimanche", "le dimanche"], 1],
          ["Où est le rendez-vous ?", { c: ["Devant la gare", "Devant le parc", "Dans le bus"] }, 1],
          ["Qu'est-ce que vous devez apporter ?", { h: [B.tao, B.phoMai, B.nuoc] }, 2]] },
      { canh: "Vous entendez ce message sur votre répondeur.", loi: [["sage", `Bonjour monsieur Le, ici le garage Dupuis. Votre voiture n'est pas prête aujourd'hui. Vous pouvez venir vendredi, à partir de huit heures quarante-cinq. La réparation coûte cent quatre-vingts euros. Pour changer de jour, appelez le ${docSo(S.TPD)}. Merci et bonne journée !`]],
        cau: ({ gio, tien }) => [
          ["Qui appelle ?", { c: ["Un garage", "Une agence de voyages", "Un magasin de vélos"] }, 1],
          ["Vous pouvez venir quel jour ?", ["Vendredi", "le vendredi"], 1],
          ["Vous pouvez venir à partir de quelle heure ?", gio(8, 45), 2],
          ["Combien coûte la réparation ?", tien(180), 1],
          ["Quel est le numéro de téléphone ?", tel(S.TPD), 1]] },
    ],
    hinh: ["restaurant", "nganHang", "thuVien", "gare", "cinema", "congVien"],
    thoai: [
      ["restaurant", [["ash", "Vous avez choisi ?"], ["nova", "Oui, je prends le poisson avec du riz, s'il vous plaît."]]],
      ["gare", [["coral", "Je voudrais un aller-retour pour Nantes."], ["onyx", "Oui. Le prochain départ est à quinze heures, voie quatre."]]],
      ["thuVien", [["shimmer", "Je peux garder ces livres combien de temps ?"], ["ash", "Trois semaines, et c'est gratuit."]]],
      ["congVien", [["nova", "Quel beau soleil ! On s'assoit sous cet arbre ?"], ["onyx", "Oui, et les enfants peuvent jouer au ballon."]]],
      ["cinema", [["ash", "Deux places pour le film de vingt heures, s'il vous plaît."], ["coral", "Voilà. C'est la salle cinq."]]]],
  },
  JR: {
    tai: [
      { canh: "Vous êtes au zoo. Vous entendez cette annonce.", loi: [["coral", "Bonjour à tous et bienvenue au zoo de Montclair ! Ce matin, à onze heures quinze, venez voir le repas des lions, à côté du lac. Pour visiter le zoo, prenez le petit train : il coûte deux euros. Attention, ne donnez pas de pain aux animaux ! Bonne journée !"]],
        cau: ({ gio, tien }) => [
          ["Le repas des lions est à quelle heure ?", gio(11, 15), 1],
          ["Où sont les lions ?", { c: ["À côté du lac", "Derrière le restaurant", "À l'entrée du zoo"] }, 1],
          ["Combien coûte le petit train ?", [...tien(2), "deux euros"], 1],
          ["Qu'est-ce qui est interdit ?", { c: ["Donner du pain aux animaux", "Prendre des photos", "Manger dans le train"] }, 1]] },
      { canh: "Vous entendez ce message sur votre répondeur.", loi: [["shimmer", "Salut, c'est Emma ! Samedi après-midi, on fait des gâteaux chez moi avec Tom. Tu viens ? Tu peux arriver à quatorze heures. J'ai déjà le chocolat, et Tom apporte des œufs. Est-ce que tu peux apporter du lait ? Appelle-moi ce soir !"]],
        cau: ({ gio, B }) => [
          ["Qu'est-ce qu'Emma propose ?", { c: ["Faire des gâteaux", "Aller au cinéma", "Jouer au tennis"] }, 1],
          ["C'est quel jour ?", ["Samedi", "le samedi", "samedi après-midi"], 1],
          ["Vous pouvez arriver à quelle heure ?", gio(14), 1],
          ["Qu'est-ce que vous devez apporter ?", { h: [B.sua, B.trung, B.phoMai] }, 2]] },
      { canh: "Vous entendez ce message sur votre répondeur.", loi: [["ash", `Bonjour, ici le club de natation Les Dauphins. C'est un message pour Théo. Le cours de mardi est annulé. Le prochain cours a lieu jeudi, à seize heures quarante. Le bonnet de bain est obligatoire : il coûte sept euros à l'accueil. Pour les questions, appelez le ${docSo(S.JRD)}. À jeudi !`]],
        cau: ({ gio, tien }) => [
          ["Qui appelle ?", { c: ["Un club de natation", "Un magasin de sport", "Un collège"] }, 1],
          ["Le prochain cours est quel jour ?", ["Jeudi", "le jeudi"], 1],
          ["Le prochain cours est à quelle heure ?", gio(16, 40), 2],
          ["Combien coûte le bonnet de bain ?", [...tien(7), "sept euros"], 1],
          ["Quel est le numéro de téléphone ?", tel(S.JRD), 1]] },
    ],
    hinh: ["quanAo", "gare", "lop", "thuoc", "restaurant", "baoTang"],
    thoai: [
      ["quanAo", [["nova", "Ce pantalon est trop petit."], ["ash", "Tu veux essayer le quarante ? La cabine est à gauche."]]],
      ["lop", [["coral", "Ouvrez votre livre page douze."], ["shimmer", "Madame, j'ai oublié mon livre à la maison !"]]],
      ["thuoc", [["onyx", "Bonjour, j'ai mal à la gorge."], ["nova", "Prenez ce sirop, trois fois par jour. Ça fait six euros."]]],
      ["baoTang", [["shimmer", "Regarde ce tableau ! Il a deux cents ans !"], ["ash", "Chut ! Écoute le guide."]]],
      ["restaurant", [["onyx", "Moi, je voudrais une pizza."], ["coral", "Très bien. Et comme dessert ?"]]]],
  },
};
/* Hình: [tên nơi, mã Icons8 bộ « color »]. */
export const HINH = {
  restaurant: ["le restaurant", 12040], nganHang: ["la banque", "G28e4CrB8mr1"], thuVien: ["la bibliothèque", "fLcGCYSAd69t"], gare: ["la gare", 15189], cinema: ["le cinéma", 12145], congVien: ["le parc", "uKq70aYmEQbP"],
  quanAo: ["le magasin de vêtements", 16595], lop: ["la salle de classe", 13203], thuoc: ["la pharmacie", "LGEUYKE1dyZg"], baoTang: ["le musée", 17605],
};
export const DO_VAT = { tao: ["les pommes", 13304], phoMai: ["le fromage", 12888], nuoc: ["la bouteille d'eau", 13322], sua: ["le lait", 12874], trung: ["les œufs", 12882] };

/* ── Kịch bản âm thanh: mảng của [giọng, lời] | số giây lặng. Lời đọc trong « loi » là phần học sinh nghe để trả lời. ── */
const GK = "sage", d = (chu) => [GK, chu];
const cauDtDoc = () => SO_DT.flatMap(([ai, so], i) => [["nova", `Phrase ${i + 1}. Le numéro ${ai.startsWith("la ") ? `de ${ai}` : ai.startsWith("l'") ? `de ${ai}` : ai.startsWith("le ") ? `du ${ai.slice(3)}` : `de ${ai}`}, c'est le ${docSo(so)}.`], 6]);
export const doDoc = (x) => {
  const SO = ["un", "deux", "trois"];
  const lan = (loi) => loi;
  const hoi = x.thoai.flatMap(([, loi], i) => [d(`Situation ${i + 1}.`), ...loi, 10]);
  return [
    d("Compréhension de l'oral. Vous allez entendre quatre documents. Vous écoutez chaque document deux fois."), 2,
    ...x.tai.flatMap((t, k) => [d(`Document ${SO[k]}. ${t.canh} Vous avez trente secondes pour lire les questions.`), 30, d("Première écoute."), 1, ...lan(t.loi), 1, d("Vous avez trente secondes pour répondre."), 30, d("Deuxième écoute."), 1, ...lan(t.loi), 1, d("Vous avez trente secondes pour compléter vos réponses."), 30]),
    d("Document quatre. Vous allez entendre cinq petits dialogues, dans cinq situations différentes. Associez chaque situation à une image. Attention, il y a six images. Vous avez trente secondes pour regarder les images."), 30,
    d("Première écoute."), 1, ...hoi, d("Deuxième écoute."), 1, ...hoi, d("Vous avez trente secondes pour compléter vos réponses."), 30, d("L'épreuve est terminée."),
  ];
};
export const AM_THANH = {
  gta1kbnghe1tel: [d("Les numéros de téléphone. Écoutez les six phrases et écrivez les numéros en chiffres."), 3, ...cauDtDoc()],
  gta1kbnghe3tp: [d("Un rendez-vous change. Écoutez le message et répondez aux questions."), 3, ...TIN_DOI.TP.loi],
  gta1kbnghe3jr: [d("Un cours change de jour. Écoutez le message et répondez aux questions."), 3, ...TIN_DOI.JR.loi],
  gta1kbnghedotp: doDoc(DO_NGHE.TP),
  gta1kbnghedojr: doDoc(DO_NGHE.JR),
};
/* Lời nghe chép lại (bảng loi_nghe, chỉ xem được sau khi nộp): bỏ lời giám thị và lượt nghe thứ hai. */
export const LOI_NGHE = {
  gta1kbnghe1tel: cauDtDoc().filter(Array.isArray),
  gta1kbnghe3tp: TIN_DOI.TP.loi, gta1kbnghe3jr: TIN_DOI.JR.loi,
  ...Object.fromEntries(["TP", "JR"].map((dt) => [`gta1kbnghedo${dt.toLowerCase()}`, [...DO_NGHE[dt].tai.flatMap((t) => t.loi), ...DO_NGHE[dt].thoai.flatMap(([, l]) => l)]])),
};
