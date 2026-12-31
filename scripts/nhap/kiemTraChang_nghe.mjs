/* Phần Nghe của ba bài kiểm tra giữa chặng (25/12/2026). Nền: mục 1 của giao-trinh/nguon/a1_kt1..3.cjs, đã sửa
 * (danh sách chỗ sửa ở docs/de-nghe-kiem-tra-giua-chang-A1.md). Khi hai nơi khác nhau, file NÀY đúng.
 * Cùng khuôn với DO_NGHE ở khoiB_nghe.mjs. Câu: [đề, đáp án, điểm]; mảng = điền, { c } = chọn chữ, { h } = chọn
 * hình (tên hình, đáp án đúng đứng đầu). Bài 4 dùng chung cho TP và JR.
 * Số điện thoại nằm trong các dải dành riêng cho phim ảnh ở Pháp, không trúng số của ai. */
import { docSo, docCap, doDoc } from "./khoiB_nghe.mjs";

export const SO_KT = { 1: { TP: "04 65 71 78 30", JR: "03 53 01 74 90" }, 2: { TP: "05 36 49 14 76", JR: "04 65 71 85 11" }, 3: { TP: "05 36 49 78 12", JR: "03 53 01 82 64" } };
const so = (n, dt) => docSo(SO_KT[n][dt]);
const tel = (n, dt) => ["Quel est le numéro de téléphone ?", [SO_KT[n][dt]], 1];
const REP = "Vous entendez ce message sur votre répondeur.";

export const KT_NGHE = {
  1: {
    TP: [
      { canh: "Vous êtes à l'accueil de votre école de langues. Vous entendez cette annonce.", loi: [["coral", "Attention, s'il vous plaît. Information pour les étudiants du cours de français débutant : à partir de lundi, votre cours change de salle. Il commence toujours à dix-huit heures trente, mais il a lieu en salle quatorze, au premier étage. N'oubliez pas d'apporter une photo pour votre carte d'étudiant. Merci."]],
        cau: [["Qu'est-ce qui change ?", { c: ["La salle", "Le jour", "Le professeur"] }, 1], ["Le cours commence à quelle heure ?", ["18 h 30"], 1], ["Le cours est dans quelle salle ?", ["14", "salle 14"], 1], ["Qu'est-ce qu'il faut apporter ?", { c: ["Une photo", "Un stylo", "Un dictionnaire"] }, 1]] },
      { canh: REP, loi: [["nova", "Salut Julien, c'est Isabelle, ta collègue du bureau. Samedi, je fais un petit dîner chez moi. Ma sœur Clara est là, elle arrive de Lyon. Elle est très sympa ! Elle est blonde, elle a les cheveux courts et elle porte des lunettes. Tu viens samedi, vers vingt heures ? Rappelle-moi !"]],
        cau: [["Qui appelle ?", { c: ["Une collègue", "Une voisine", "Une cousine"] }, 1], ["Isabelle parle de qui ?", ["sa sœur", "Clara", "sa sœur Clara"], 1], ["Qui est Clara ?", { h: ["une femme blonde, cheveux courts, lunettes", "une femme brune, cheveux longs et frisés", "une femme brune, cheveux longs et raides"] }, 2], ["Le dîner est quel jour ?", ["samedi"], 1]] },
      { canh: REP, loi: [["shimmer", `Bonjour monsieur Lambert, ici le cabinet du docteur Leroy. Votre rendez-vous de jeudi, à neuf heures, est annulé. Nous vous proposons vendredi, à onze heures moins le quart. Merci de rappeler pour confirmer au ${so(1, "TP")}. Bonne journée !`]],
        cau: [["Qui appelle ?", { c: ["Le cabinet d'un médecin", "Une école", "Une banque"] }, 1], ["Le rendez-vous annulé est quel jour ?", ["jeudi"], 1], ["Le nouveau rendez-vous est à quelle heure ?", ["10 h 45", "11 heures moins le quart"], 2], ["Qu'est-ce que monsieur Lambert doit faire ?", { c: ["Rappeler", "Écrire un courriel", "Venir aujourd'hui"] }, 1], tel(1, "TP")] },
    ],
    JR: [
      { canh: "Vous êtes au collège. Vous entendez cette annonce.", loi: [["coral", "Information pour les élèves : le club de théâtre commence cette semaine. Il a lieu le mercredi, de quatorze heures à seize heures, en salle vingt-deux. Apportez une bouteille d'eau. Bonne journée à tous !"]],
        cau: [["Le club de théâtre est quel jour ?", { c: ["Le mercredi", "Le lundi", "Le vendredi"] }, 1], ["Le club commence à quelle heure ?", ["14 h"], 1], ["Le club est dans quelle salle ?", ["22", "salle 22"], 1], ["Qu'est-ce qu'il faut apporter ?", { c: ["Une bouteille d'eau", "Un cahier", "Un livre"] }, 1]] },
      { canh: REP, loi: [["ash", "Salut Lucas, c'est Léo, de ta classe. Mon cousin Hugo est chez nous pendant les vacances. Il est grand et roux, et il est très drôle. On va au parc dimanche après-midi. Tu viens avec nous ? Réponds-moi vite !"]],
        cau: [["Qui appelle ?", { c: ["Un camarade de classe", "Un voisin", "Un cousin"] }, 1], ["Léo parle de qui ?", ["son cousin", "Hugo", "son cousin Hugo"], 1], ["Qui est Hugo ?", { h: ["un garçon grand et roux", "un garçon petit et brun, avec des lunettes", "un garçon grand et blond"] }, 2], ["Ils vont au parc quel jour ?", ["dimanche", "dimanche après-midi"], 1]] },
      { canh: REP, loi: [["shimmer", `Bonjour, ici l'école de musique Mozart. C'est un message pour Lina. Le cours de guitare de mardi est annulé : le professeur est malade. Le cours a lieu samedi, à quinze heures quarante-cinq, et pas à quatorze heures. Merci de rappeler l'école pour confirmer au ${so(1, "JR")}. Merci !`]],
        cau: [["Qui appelle ?", { c: ["Une école de musique", "Une piscine", "Un collège"] }, 1], ["Le cours annulé est quel jour ?", ["mardi"], 1], ["Le nouveau cours est à quelle heure ?", ["15 h 45", "4 heures moins le quart"], 2], ["Qu'est-ce que Lina doit faire ?", { c: ["Rappeler l'école", "Apporter un livre", "Écrire au professeur"] }, 1], tel(1, "JR")] },
    ],
    hinh: ["deux personnes se serrent la main au bureau", "un réveil près d'un lit", "de la vaisselle à laver", "un album de photos de famille", "un arrêt de bus", "une famille à table"],
    thoai: [
      [1, [["nova", "Oh là là, il est déjà sept heures ! Je suis en retard !"], ["ash", "Allez, lève-toi !"]]],
      [3, [["ash", "Regarde, c'est mon frère et sa femme."], ["coral", "Il est grand ! Il a quel âge ?"], ["ash", "Trente ans."]]],
      [4, [["shimmer", "Le bus arrive à quelle heure ?"], ["onyx", "À huit heures dix, normalement. Il est en retard."]]],
      [0, [["coral", "Bonjour, je m'appelle Sophie Martin, je suis la nouvelle directrice."], ["onyx", "Enchanté, madame. Moi, c'est Paul."]]],
      [2, [["nova", "Tu fais la vaisselle, s'il te plaît ?"], ["shimmer", "Oh non, maman, encore ?"], ["nova", "Oui, tous les soirs !"]]]],
  },
  2: {
    TP: [
      { canh: "Vous êtes au supermarché. Vous entendez cette annonce.", loi: [["coral", "Chers clients, aujourd'hui, les fraises sont en promotion : deux euros quatre-vingts le kilo ! Le rayon des fruits et légumes est à l'entrée du magasin, à gauche. Attention, notre magasin ferme ce soir à vingt heures quinze. Merci de votre visite."]],
        cau: [["Quel fruit est en promotion ?", ["les fraises", "la fraise", "fraises"], 1], ["Le kilo coûte combien ?", ["2,80 €"], 1], ["Le rayon est où ?", { c: ["À l'entrée", "Près des caisses", "Au premier étage"] }, 1], ["Le magasin ferme à quelle heure ?", ["20 h 15"], 1]] },
      { canh: REP, loi: [["nova", "Salut, c'est Sonia ! Pour venir chez moi, c'est facile. Prends le tramway et descends à l'arrêt Mairie. Traverse le pont et tourne à droite. Mon immeuble est à côté de l'église. J'habite au deuxième étage, la porte verte. À ce soir !"]],
        cau: [["Pourquoi est-ce que Sonia appelle ?", { c: ["Pour expliquer le chemin", "Pour vendre un meuble", "Pour changer l'heure"] }, 1], ["Vous descendez à quel arrêt ?", ["Mairie", "à l'arrêt Mairie"], 1], ["L'immeuble de Sonia est à côté de quel lieu ?", { h: ["l'église", "la banque", "l'hôpital"] }, 2], ["Sonia habite à quel étage ?", ["2e", "au deuxième étage"], 1]] },
      { canh: REP, loi: [["sage", `Bonjour, ici l'agence Belle Maison. Nous avons un appartement pour vous : trois pièces, au premier étage, avec un balcon. Le loyer est de six cent quatre-vingts euros par mois. Vous pouvez visiter jeudi, à midi. Rappelez-nous au ${so(2, "TP")}. Merci !`]],
        cau: [["Qui appelle ?", { c: ["Une agence immobilière", "Un restaurant", "Une banque"] }, 1], ["L'appartement a combien de pièces ?", ["3", "trois"], 1], ["Quel est le loyer ?", ["680 €", "680 € par mois"], 2], ["La visite est quel jour ?", ["jeudi"], 1], tel(2, "TP")] },
    ],
    JR: [
      { canh: "Vous êtes à la cantine du collège. Vous entendez cette annonce.", loi: [["coral", "Votre attention, s'il vous plaît. Il n'y a plus de poisson. Vous pouvez prendre des pâtes à la tomate : elles sont à gauche des desserts. La glace coûte un euro cinquante. La cantine ferme à treize heures trente. Bon appétit !"]],
        cau: [["Quel plat est-ce qu'il n'y a plus ?", ["le poisson", "poisson", "du poisson"], 1], ["La glace coûte combien ?", ["1,50 €"], 1], ["Les pâtes sont où ?", { c: ["À gauche des desserts", "À l'entrée", "Près de la sortie"] }, 1], ["La cantine ferme à quelle heure ?", ["13 h 30"], 1]] },
      { canh: REP, loi: [["ash", "Salut, c'est Adrien ! Pour venir chez moi, prends le bus vingt-quatre et descends devant la mairie. Continue tout droit. Mon immeuble est en face du parc. C'est au quatrième étage, mais il y a un ascenseur ! À tout à l'heure !"]],
        cau: [["Pourquoi est-ce qu'Adrien appelle ?", { c: ["Pour expliquer le chemin", "Pour demander un livre", "Pour changer l'heure"] }, 1], ["Vous prenez quel bus ?", ["le bus 24", "24"], 1], ["L'immeuble d'Adrien est en face de quel lieu ?", { h: ["le parc", "le musée", "la bibliothèque"] }, 2], ["Adrien habite à quel étage ?", ["4e", "au quatrième étage"], 1]] },
      { canh: REP, loi: [["shimmer", `Bonjour, ici le magasin Meubles et Compagnie. Votre bureau blanc est prêt. Il arrive chez vous vendredi, à dix-sept heures quarante. Il faut une personne à la maison, s'il vous plaît. Notre numéro : ${so(2, "JR")}. Merci et à vendredi !`]],
        cau: [["Qui appelle ?", { c: ["Un magasin de meubles", "Une pizzeria", "Une bibliothèque"] }, 1], ["Le bureau est de quelle couleur ?", ["blanc"], 1], ["Le bureau arrive à quelle heure ?", ["17 h 40"], 2], ["Le bureau arrive quel jour ?", ["vendredi"], 1], tel(2, "JR")] },
    ],
    hinh: ["la boulangerie", "la gare", "un canapé", "le restaurant", "un plan de la ville", "la pharmacie"],
    thoai: [
      [3, [["ash", "Voici la carte, madame."], ["nova", "Merci. Je voudrais une salade et un steak, s'il vous plaît."]]],
      [4, [["coral", "Excusez-moi, monsieur, je cherche le musée."], ["onyx", "C'est la première rue à droite."]]],
      [2, [["ash", "Oh, il est grand ! On le met où, dans le salon ?"], ["shimmer", "Oui, devant la fenêtre."]]],
      [0, [["onyx", "Deux baguettes et un croissant, s'il vous plaît."], ["coral", "Voilà, ça fait trois euros quarante."]]],
      [1, [["nova", "Un billet pour Lille, s'il vous plaît."], ["onyx", "Voilà. Votre train part dans dix minutes, quai trois."]]]],
  },
  3: {
    TP: [
      { canh: "Vous écoutez la radio. Vous entendez la météo.", loi: [["coral", "Bonjour à tous ! Voici la météo de demain, dimanche. À Lyon, il va pleuvoir le matin : prenez votre parapluie ! L'après-midi, il va faire beau, avec du soleil. Il va faire dix-sept degrés. Bonne journée !"]],
        cau: [["C'est la météo de quel jour ?", ["dimanche", "demain", "demain, dimanche"], 1], ["Quel objet est-ce qu'il faut prendre ?", ["un parapluie", "parapluie", "son parapluie", "votre parapluie"], 1], ["Quel temps est-ce qu'il va faire l'après-midi ?", { c: ["Il va faire beau.", "Il va pleuvoir.", "Il va neiger."] }, 1], ["Il va faire combien de degrés ?", ["17", "17 degrés"], 1]] },
      { canh: REP, loi: [["ash", "Salut, c'est Farid ! J'ai deux places pour un concert vendredi soir. Tu veux venir avec moi ? C'est un groupe de jazz. Ça commence à vingt heures quarante-cinq. On se retrouve devant la bibliothèque ? Il va faire froid : mets ton écharpe ! Salut !"]],
        cau: [["Pourquoi est-ce que Farid appelle ?", { c: ["Pour inviter à un concert", "Pour raconter son voyage", "Pour demander un livre"] }, 1], ["Le concert est quel jour ?", ["vendredi", "vendredi soir"], 1], ["Qu'est-ce que vous devez mettre ?", { h: ["une écharpe", "un manteau", "des lunettes"] }, 2], ["Le concert commence à quelle heure ?", ["20 h 45"], 1]] },
      { canh: REP, loi: [["sage", `Bonjour, ici l'agence Soleil Voyages. Votre séjour à la mer est réservé, du quatre au onze août. L'hôtel coûte quatre cent soixante euros pour la semaine. Votre train part à neuf heures cinq. N'oubliez pas vos billets ! Notre numéro : ${so(3, "TP")}. Bonnes vacances !`]],
        cau: [["Qui appelle ?", { c: ["Une agence de voyages", "Un magasin de vêtements", "Un cabinet médical"] }, 1], ["Le séjour commence quel jour ?", ["le 4 août", "4 août"], 1], ["Combien coûte l'hôtel ?", ["460 €"], 2], ["Le train part à quelle heure ?", ["9 h 05"], 1], tel(3, "TP")] },
    ],
    JR: [
      { canh: "Vous êtes en colonie de vacances. Vous entendez cette annonce.", loi: [["coral", "Bonjour les jeunes ! Ce matin, on va faire de l'accrobranche. Mettez vos baskets, pas vos sandales ! Le déjeuner est à midi et quart. Cet après-midi, il va faire chaud : on va nager dans le lac. À tout de suite !"]],
        cau: [["Quelle activité est-ce qu'on fait ce matin ?", { c: ["De l'accrobranche", "De la natation", "Du vélo"] }, 1], ["Quelles chaussures est-ce qu'il faut mettre ?", ["des baskets", "les baskets", "baskets", "vos baskets", "ses baskets"], 1], ["Où est-ce qu'on va l'après-midi ?", { c: ["Au lac", "Au musée", "Au cinéma"] }, 1], ["Le déjeuner est à quelle heure ?", ["12 h 15", "midi et quart"], 1]] },
      { canh: REP, loi: [["shimmer", "Salut, c'est Manon ! Samedi, je fais une fête chez moi. Tu viens ? On va danser et manger des crêpes. Ça commence à quinze heures trente. Tout le monde porte du bleu : mets ta casquette bleue ! À samedi !"]],
        cau: [["Pourquoi est-ce que Manon appelle ?", { c: ["Pour inviter à une fête", "Pour raconter ses vacances", "Pour demander un livre"] }, 1], ["La fête est quel jour ?", ["samedi"], 1], ["Qu'est-ce que vous devez mettre ?", { h: ["une casquette", "un jean", "une robe"] }, 2], ["La fête commence à quelle heure ?", ["15 h 30"], 1]] },
      { canh: REP, loi: [["onyx", `Bonjour, ici le magasin Top Sport. Vos baskets rouges sont arrivées, en pointure trente-neuf. Elles coûtent quarante-cinq euros. Vous pouvez venir au magasin mercredi, jusqu'à dix-neuf heures. Notre numéro : ${so(3, "JR")}. À bientôt !`]],
        cau: [["Qui appelle ?", { c: ["Un magasin de sport", "Un club de tennis", "Une pharmacie"] }, 1], ["Les baskets sont de quelle couleur ?", ["rouges", "rouge"], 1], ["Combien coûtent les baskets ?", ["45 €"], 2], ["Vous pouvez venir quel jour ?", ["mercredi"], 1], tel(3, "JR")] },
    ],
    hinh: ["un médecin", "un gâteau d'anniversaire", "des chaussures", "la plage", "un match de football", "un avion"],
    thoai: [
      [0, [["onyx", "Vous avez mal ici ?"], ["nova", "Oui, docteur, surtout la nuit."]]],
      [4, [["ash", "Allez, allez ! On va gagner !"], ["shimmer", "Oui ! Notre équipe joue très bien !"]]],
      [2, [["coral", "Vous faites quelle pointure ?"], ["onyx", "Du quarante-deux, s'il vous plaît."]]],
      [3, [["nova", "Tu as mis de la crème solaire ?"], ["shimmer", "Oui, maman. Je peux nager maintenant ?"]]],
      [1, [["ash", "Tiens, c'est pour toi !"], ["shimmer", "Oh, un cadeau ! Merci ! J'ai quinze ans aujourd'hui !"]]]],
  },
};

/* Hình theo tên ở KT_NGHE: số hoặc chuỗi = mã Icons8 bộ « color », { t } = hình tự vẽ (giao-trinh/hinh-gt-a1.mjs). */
export const HINH_KT = {
  "une femme blonde, cheveux courts, lunettes": { t: "kt1-nghe-tp-a" }, "une femme brune, cheveux longs et frisés": { t: "kt1-nghe-tp-b" }, "une femme brune, cheveux longs et raides": { t: "kt1-nghe-tp-c" },
  "un garçon grand et roux": { t: "kt1-nghe-jr-a" }, "un garçon petit et brun, avec des lunettes": { t: "kt1-nghe-jr-b" }, "un garçon grand et blond": { t: "kt1-nghe-jr-c" },
  "deux personnes se serrent la main au bureau": 12208, "un réveil près d'un lit": 13026, "de la vaisselle à laver": "8Imb7z4h6E8M", "un album de photos de famille": "RQqwYnryV1d5", "un arrêt de bus": "EADXaFoz6dUT", "une famille à table": 12015,
  "l'église": 17331, "la banque": "G28e4CrB8mr1", "l'hôpital": 14865, "le parc": "uKq70aYmEQbP", "le musée": 17605, "la bibliothèque": "fLcGCYSAd69t",
  "la boulangerie": "YdNknrAImZfY", "la gare": 15189, "un canapé": 12830, "le restaurant": 12040, "un plan de la ville": 13794, "la pharmacie": "LGEUYKE1dyZg",
  "une écharpe": 16587, "un manteau": 16579, "des lunettes": 16606, "une casquette": 16575, "un jean": 37742, "une robe": 59495,
  "un médecin": 23291, "un gâteau d'anniversaire": 12868, "des chaussures": 16615, "la plage": 17569, "un match de football": 16897, "un avion": 15121,
};
/* Đáp án viết tay ở KT_NGHE chỉ ghi một dạng; mở ra các cách viết đúng khác (18h30, dix-huit heures trente, 680 euros…). */
const chu = (n) => docCap(String(Number(n)).padStart(2, "0")).replace(/^zéro /, "");
const THU_TU = { 2: "deuxième", 4: "quatrième" };
export const moDapAn = (ds) => [...new Set(ds.flatMap((x) => {
  let m;
  if ((m = /^(\d+) h(?: (\d+))?$/.exec(x))) {
    const [, h, p] = m, ra = p ? [`${h} h ${p}`, `${h}h${p}`, `${h} h${p}`, `${h}h ${p}`, `${h} heures ${p}`, `${h}:${p}`, `${chu(h)} heures ${chu(p)}`, ...(p[0] === "0" ? [`${h} h ${p[1]}`, `${h}h${p[1]}`, `${h} heures ${p[1]}`] : [])] : [`${h} h`, `${h}h`, `${h} heures`, `${h}:00`, `${h}h00`, `${h} h 00`, `${chu(h)} heures`];
    return [...ra, ...ra.map((y) => "à " + y)];
  }
  if ((m = /^(\d+)(?:,(\d+))? €$/.exec(x))) { const [, e, c] = m, s = c ? `${e},${c}` : e; return [`${s} €`, `${s}€`, `${s} euros`, s, ...(c ? [`${e}.${c}`, `${e}.${c} €`, `${e} € ${c}`, `${e}€${c}`, `${e} euros ${c}`, `${e},${c[0]}`, `${e},${c[0]} €`] : [])]; }
  if (/^\d\d( \d\d){4}$/.test(x)) return ["", " ", ".", "-"].map((n) => x.split(" ").join(n)).sort((a) => (a === x ? -1 : 0));
  if ((m = /^(\d)e$/.exec(x))) { const t = THU_TU[m[1]]; return [`Au ${t} étage`, `${t} étage`, t, `au ${t}`, `${m[1]}e`, `${m[1]}e étage`, `au ${m[1]}e étage`, `au ${m[1]}e`, m[1], `${m[1]}ème`, `${m[1]}ème étage`, `au ${m[1]}ème étage`]; }
  if (/^(lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche)$/.test(x)) return [x, "le " + x];
  return [x];
}))];

/* Kịch bản âm thanh và lời chép lại, cùng khuôn với bài đo Nghe Khối B. */
const moiDe = (f) => Object.fromEntries([1, 2, 3].flatMap((n) => ["TP", "JR"].map((dt) => [`gta1kt${n}nghe${dt.toLowerCase()}`, f(KT_NGHE[n][dt], KT_NGHE[n].thoai)])));
export const AM_THANH = moiDe((tai, thoai) => doDoc({ tai, thoai }));
export const LOI_NGHE = moiDe((tai, thoai) => [...tai.flatMap((t) => t.loi), ...thoai.flatMap(([, l]) => l)]);
