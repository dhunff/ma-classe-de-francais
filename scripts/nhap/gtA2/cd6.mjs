/* Bài tập Chủ đề 6 Giáo trình A2: Santé et sport. Hội thoại và bài đọc lấy thẳng từ
 * src/content/giaoTrinh/a2/docCd6KyNang.js, đừng chép lại ở đây.
 * Bài luyện Nghe 2 cho đọc lời tin nhắn thoại bằng chữ (chưa có file âm thanh), như Nghe 1 ở Chủ đề 5. */
import { HOI_THOAI, BAI_DOC } from "../../../src/content/giaoTrinh/a2/docCd6KyNang.js";

const CHON = ["Choisissez la bonne réponse.", "Chọn câu trả lời đúng."];
const HON = ["Répondez aux questions et complétez les phrases.", "Trả lời câu hỏi và điền vào chỗ trống."];
const VIET = ["Écrivez un petit texte. Relisez-vous avant d'envoyer.", "Viết một đoạn ngắn. Đọc lại trước khi gửi."];
const van = (k) => BAI_DOC[k].van.map((p) => `<p>${p}</p>`).join("");
const thoai = (k) => HOI_THOAI[k].luot.map((l) => `<p><strong>${l.ai} :</strong> ${l.fr}</p>`).join("");
const tin = (...ds) => ds.map((x) => `<p>${x}</p>`).join("");
const noiQuy = (ten, ds) => `<p><strong>${ten}</strong></p>` + ds.map((x) => `<p>• ${x}</p>`).join("");

export default ({ them, q, d, v, g }) => {
  const M = "a2-cd6-";
  /* ── Từ vựng ── */
  them({ id: "gta2cd6tv1", bai: M + "tv-co-the", ten: "Từ vựng: cơ thể", consigne: HON, cau: () => [
    g("Avec quelle partie du corps fait-on chaque action ?", ["porter une montre", "avaler", "porter un sac à dos", "écrire un message"], ["les doigts", "les épaules", "le poignet", "les genoux", "la gorge"], [2, 4, 1, 0]),
    q("Entre la jambe et le pied, il y a :", "la cheville", ["le coude", "le poignet"]),
    q("Au milieu du bras, il y a :", "le coude", ["le genou", "l'épaule"]),
    q("J'ai mal ___ tête.", "à la", ["ma", "de la"]),
    q("Je me lave ___ mains.", "les", ["mes", "aux"], "Với động từ phản thân, tiếng Pháp dùng mạo từ."),
    d("J'ai mal à la ___ quand j'avale. (họng)", "gorge"),
    d("Pour s'asseoir par terre, il faut plier les ___ . (đầu gối)", "genoux"),
    d("Elle s'est coupé le ___ avec du papier. (ngón tay)", "doigt"),
    d("La crème solaire protège la ___ . (da)", "peau"),
    d("Il y a du ___ sur ton pantalon. Tu t'es coupé ? (máu)", "sang"),
  ] });
  them({ id: "gta2cd6tv2", bai: M + "tv-trieu-chung", ten: "Từ vựng: triệu chứng", consigne: HON, cau: () => [
    g("Associez chaque phrase à son explication.", ["Il a trente-neuf.", "Elle a mangé des noix et elle a des boutons.", "Tout bouge autour de moi.", "J'ai besoin d'un mouchoir."], ["J'ai la tête qui tourne.", "J'ai le nez qui coule.", "Il a de la fièvre.", "Il a mal au dos.", "Elle a une allergie."], [2, 4, 0, 1]),
    q("Hier, j'étais malade. Aujourd'hui, je vais bien. Je suis :", "guéri", ["blessé", "fatigué"]),
    q("J'ai mal ___ dents.", "aux", ["à les", "des"]),
    q("« Je me sens mieux » veut dire :", "Je suis moins malade.", ["Je suis encore malade.", "Je suis tombé malade."]),
    q("Atchoum ! Quand on fait ce bruit, on :", "éternue", ["vomit", "guérit"]),
    d("Il ___ beaucoup la nuit, il a mal à la gorge. (ho, hiện tại)", "tousse"),
    d("J'ai de la ___ : trente-huit et demi. (sốt)", "fièvre"),
    d("Tu as le nez rouge ! Tu as un ___ ? (cảm, sổ mũi)", "rhume"),
    d("Elle ne va pas au travail, elle est ___ . (bị ốm)", "malade"),
    d("Je ne me ___ pas bien, je vais m'asseoir. (thấy trong người)", "sens"),
  ] });
  them({ id: "gta2cd6tv3", bai: M + "tv-thoi-quen", ten: "Từ vựng: thói quen tốt", consigne: HON, cau: () => [
    g("Associez chaque problème à une bonne habitude.", ["Je dors mal.", "Je reste assis toute la journée.", "Je suis stressé.", "Je mange toujours des frites."], ["Lève-toi et marche un peu toutes les heures.", "Mange aussi des légumes.", "Bois plus de café.", "Éteins ton téléphone avant de te coucher.", "Fais du yoga pour te détendre."], [3, 0, 4, 1]),
    q("« Il a arrêté de fumer » veut dire :", "Il ne fume plus.", ["Il fume moins.", "Il va fumer."]),
    q("Le contraire de « grossir » est :", "maigrir", ["guérir", "bouger"]),
    q("« Prendre l'air », c'est :", "sortir un moment", ["ouvrir un livre", "faire la sieste"]),
    q("Un ordinateur, un téléphone, une télévision ont :", "un écran", ["une habitude", "un sommeil"]),
    d("J'___ le sucre le soir. (tránh, hiện tại)", "évite"),
    d("Après une semaine de vacances, je suis en pleine ___ ! (khoẻ khoắn)", "forme"),
    d("Marcher, c'est bon pour la ___ . (sức khoẻ)", "santé"),
    d("Le ___ est important : il faut dormir huit heures. (giấc ngủ)", "sommeil"),
    d("J'ai pris l'___ de boire un verre d'eau le matin. (thói quen)", "habitude"),
  ] });
  them({ id: "gta2cd6tv4", bai: M + "tv-mon-the-thao", ten: "Từ vựng: môn thể thao", consigne: HON, cau: () => [
    g("Associez chaque sport à une phrase.", ["l'escalade", "la natation", "la course à pied", "la musculation"], ["On monte très haut avec les mains et les pieds.", "On joue à onze sur un terrain.", "On porte des poids pour avoir des muscles.", "On avance dans l'eau.", "On court dans un parc ou dans la rue."], [0, 3, 4, 2]),
    q("Je ___ du vélo le dimanche.", "fais", ["joue", "vais"]),
    q("On joue ___ basket après les cours.", "au", ["du", "à la"]),
    q("Notre équipe a marqué trois points, les autres cinq. Nous avons :", "perdu", ["gagné", "commencé"]),
    q("La personne qui prépare les joueurs, c'est :", "l'entraîneur", ["l'équipe", "le terrain"]),
    d("Samedi, il y a un ___ de football à la télé. (trận đấu)", "match"),
    d("Bravo ! Vous avez ___ ! (thắng)", "gagné"),
    d("Dans une ___ de volley, il y a six joueurs. (đội)", "équipe"),
    d("Je suis débutant : ce cours n'est pas de mon ___ . (trình độ)", "niveau"),
    d("L'___ dure deux heures : on court, puis on joue. (buổi tập)", "entraînement"),
  ] });
  them({ id: "gta2cd6tv5", bai: M + "tv-tai-nan", ten: "Từ vựng: tai nạn nhỏ", consigne: HON, cau: () => [
    g("Associez chaque situation à un accident.", ["Le couteau était très coupant.", "La casserole était trop chaude.", "Le sol était mouillé.", "Ma jambe est dans le plâtre."], ["J'ai glissé.", "Je me suis brûlé.", "J'ai éternué.", "Je me suis cassé la jambe.", "Je me suis coupé."], [4, 1, 0, 3]),
    q("Il y a un accident dans la rue. J'appelle :", "les pompiers", ["les adversaires", "les patients"]),
    q("Pour une très petite blessure au doigt, il faut :", "un pansement", ["une béquille", "un plâtre"]),
    q("Elle s'est ___ le bras.", "cassé", ["cassée", "casser"], "Có « le bras » đứng sau nên phân từ không thêm e."),
    q("Un accident grave ? On va :", "aux urgences", ["à la salle de sport", "en salle de classe"]),
    d("Il s'est ___ au genou pendant le match. (bị thương)", "blessé"),
    d("Je suis ___ dans l'escalier et j'ai mal au dos. (ngã)", "tombé|tombée"),
    d("Je me suis tordu la ___ en courant. (cổ chân)", "cheville"),
    d("Avec sa jambe cassée, il marche avec des ___ . (nạng)", "béquilles"),
    d("Tu ___ du nez ! Prends ce mouchoir. (chảy máu, hiện tại)", "saignes"),
  ] });
  them({ id: "gta2cd6tv6", bai: M + "tv-kham-benh", dt: "TP", ten: "Từ vựng: đi khám bệnh", consigne: HON, cau: () => [
    g("Que dit le médecin dans chaque cas ?", ["Il écoute votre cœur et votre dos.", "Il vous donne une liste de médicaments.", "Vous ne pouvez pas aller au bureau.", "Il veut contrôler votre sang."], ["Voici votre ordonnance.", "Respirez fort.", "Je vous fais un arrêt de travail.", "Vous avez gagné.", "Il faut faire une prise de sang."], [1, 0, 2, 4]),
    q("Avant de voir le médecin, on attend dans :", "la salle d'attente", ["la salle de sport", "la salle de bains"]),
    q("Je vais ___ le médecin.", "chez", ["à", "dans"]),
    q("Le ___ m'a examiné pendant dix minutes.", "médecin", ["médicament", "cabinet"], "un médecin là người, un médicament là thuốc."),
    q("Pour ne pas avoir la grippe, on peut faire :", "un vaccin", ["une tension", "une consultation"]),
    d("Je voudrais prendre ___ avec le docteur Petit. (hẹn)", "rendez-vous"),
    d("Votre ___ est normale : douze sur huit. (huyết áp)", "tension"),
    d("Ce n'est pas ___ , reposez-vous deux jours. (nghiêm trọng)", "grave"),
    d("Le ___ dure une semaine. (liệu trình điều trị)", "traitement"),
    d("Le docteur a vu vingt ___ aujourd'hui. (bệnh nhân)", "patients"),
  ] });
  them({ id: "gta2cd6tv7", bai: M + "tv-hieu-thuoc", dt: "TP", ten: "Từ vựng: ở hiệu thuốc", consigne: HON, cau: () => [
    g("Comment utilise-t-on chaque produit ?", ["un sirop", "une pommade", "un comprimé", "des gouttes"], ["On en met sur la peau.", "On en prend une cuillère.", "On en met dans les yeux.", "On le lit avant d'acheter.", "On l'avale avec de l'eau."], [1, 0, 4, 2]),
    q("Je ___ ce médicament le matin.", "prends", ["bois", "mange"], "Uống thuốc: prendre un médicament."),
    q("« À jeun » veut dire :", "sans manger avant", ["pendant le repas", "juste après le repas"]),
    q("Ce sirop est ___ la toux.", "contre", ["avec", "sans"]),
    q("Le papier dans la boîte de médicaments, c'est :", "la notice", ["l'ordonnance", "le comprimé"]),
    d("La ___ de garde est ouverte toute la nuit. (hiệu thuốc)", "pharmacie"),
    d("On peut acheter ce sirop sans ___ . (đơn thuốc)", "ordonnance"),
    d("Prenez un ___ matin et soir avec de l'eau. (viên thuốc)", "comprimé"),
    d("Une ___ à café trois fois par jour. (thìa)", "cuillère|cuiller"),
    d("Mettez deux ___ dans chaque œil. (giọt thuốc)", "gouttes"),
  ] });
  them({ id: "gta2cd6tv8", bai: M + "tv-phong-y-te", dt: "JR", ten: "Từ vựng: phòng y tế trường", consigne: HON, cau: () => [
    g("Que fait l'infirmière dans chaque situation ?", ["Tu as peut-être de la fièvre.", "Tu as la tête qui tourne.", "Tu dois rentrer à la maison.", "Tu vas mieux."], ["Elle prévient tes parents.", "Elle te dit de t'allonger.", "Elle prend ta température.", "Elle te donne une médaille.", "Elle te laisse retourner en classe."], [2, 1, 0, 4]),
    q("Je suis tombé et j'ai une marque bleue sur la jambe. C'est :", "un bleu", ["une bosse", "un bouton"]),
    q("Elle s'est cogné le front : elle a une grosse :", "bosse", ["température", "fièvre"]),
    q("« Tu es tout pâle » veut dire :", "Tu as le visage blanc.", ["Tu es très grand.", "Tu es en forme."]),
    q("Pour savoir si on a de la fièvre, il faut :", "un thermomètre", ["un lit", "un pansement"]),
    d("Madame, je peux aller à l'___ ? Je ne me sens pas bien. (phòng y tế)", "infirmerie"),
    d("J'ai mal au ___ , j'ai trop mangé à la cantine. (bụng)", "ventre"),
    d("Avec mon plâtre, je suis ___ de sport. (được miễn)", "dispensé|dispensée"),
    d("Il faut ___ tes parents : ils vont venir te chercher. (báo cho)", "prévenir|appeler"),
    d("L'___ est très gentille : elle s'occupe des élèves malades. (cô y tá)", "infirmière"),
  ] });
  them({ id: "gta2cd6tv9", bai: M + "tv-cau-lac-bo", dt: "JR", ten: "Từ vựng: câu lạc bộ thể thao", consigne: HON, cau: () => [
    g("Associez chaque mot à sa définition.", ["un arbitre", "un vestiaire", "un tournoi", "une médaille"], ["On s'y change avant le match.", "Il fait respecter les règles.", "On la gagne quand on est parmi les premiers.", "On y dort en vacances.", "Plusieurs équipes y jouent."], [1, 0, 4, 2]),
    q("Je mets mes ___ pour courir.", "baskets", ["ballons", "buts"]),
    q("L'équipe en face de nous, ce sont nos :", "adversaires", ["entraîneurs", "copains de classe"]),
    q("Au football, quand le ballon entre dans la cage, on :", "marque un but", ["perd le ballon", "arrête le match"]),
    q("Pour jouer au tennis, on utilise :", "une balle", ["un ballon", "une tenue"], "Bóng nhỏ: une balle, bóng to: un ballon."),
    d("Je me suis ___ au club de judo. (đăng ký)", "inscrit|inscrite"),
    d("Pour le club, il faut un ___ médical. (giấy chứng nhận)", "certificat"),
    d("L'entraînement est au ___ parce qu'il pleut. (nhà thi đấu)", "gymnase"),
    d("Passe-moi le ___ , je suis tout seul devant le but ! (quả bóng)", "ballon"),
    d("Notre ___ est jaune et noire. (bộ đồ tập)", "tenue"),
  ] });

  /* ── Ngữ pháp ── */
  let N = M + "np-menh-lenh";
  them({ id: "gta2cd6np11", bai: N, ten: "Mệnh lệnh: chọn dạng đúng", consigne: CHON, cau: () => [
    q("Paul, ___ tes légumes !", "mange", ["manges", "manger"], "Động từ -er: tu bỏ s."),
    q("Tu es fatiguée ? ___ !", "Repose-toi", ["Te repose", "Repose-te"]),
    q("Les enfants, ___ sages !", "soyez", ["êtes", "sont"]),
    q("Ce sirop est bon. ___ matin et soir.", "Prenez-le", ["Le prenez", "Prenez-lui"]),
    q("Ce médicament est dangereux. ___ !", "Ne le prends pas", ["Ne prends-le pas", "Prends ne le pas"], "Phủ định: đại từ quay về trước động từ."),
    q("Il y a des fruits : ___ !", "manges-en", ["mange-en", "en mange"], "Trước en, chữ s quay lại cho dễ đọc."),
    q("Le parc est ouvert ? ___ !", "Allons-y", ["Y allons", "Allons-en"]),
    q("___ peur, le docteur est gentil.", "N'aie pas", ["Ne sois pas", "N'as pas"], "avoir peur: aie, ayons, ayez."),
  ] });
  them({ id: "gta2cd6np12", bai: N, ten: "Mệnh lệnh: chia động từ", consigne: ["Mettez le verbe à l'impératif, à la personne indiquée.", "Chia động từ ở mệnh lệnh thức, theo ngôi cho sẵn."], cau: () => [
    d("___ la bouche, s'il vous plaît. (ouvrir, vous)", "Ouvrez"),
    d("___ ton sirop avant de dormir. (prendre, tu)", "Prends"),
    d("___ un peu, le bus arrive dans dix minutes. (marcher, nous)", "Marchons"),
    d("___ beaucoup d'eau quand il fait chaud. (boire, tu)", "Bois"),
    d("Ne ___ pas si vite, tu vas tomber ! (courir, tu)", "cours"),
    d("___ prudents sur la route ! (être, vous)", "Soyez"),
    d("N'___ pas peur, monsieur. (avoir, vous)", "ayez"),
    d("___ chez le médecin, tu as de la fièvre ! (aller, tu)", "Va"),
  ] });
  them({ id: "gta2cd6np13", bai: N, ten: "Mệnh lệnh với đại từ: khẳng định thành phủ định", consigne: ["Dites le contraire. Écrivez toute la phrase.", "Nói ngược lại. Viết lại cả câu."], cau: () => [
    d("Lève-toi ! → ___", "Ne te lève pas !|Ne te lève pas", "", true),
    d("Prends-la ! → ___", "Ne la prends pas !|Ne la prends pas", "", true),
    d("Appelez-moi ! → ___", "Ne m'appelez pas !|Ne m'appelez pas", "", true),
    d("Ne les mangez pas ! → ___", "Mangez-les !|Mangez-les", "", true),
    d("Ne vous asseyez pas ! → ___", "Asseyez-vous !|Asseyez-vous", "", true),
    d("N'y allons pas ! → ___", "Allons-y !|Allons-y", "", true),
  ] });
  them({ id: "gta2cd6np14", bai: N, ten: "Viết: hướng dẫn một bài tập", consigne: VIET, cau: () => [
    v("Vous êtes entraîneur pour un jour ! Expliquez à un groupe une petite séance de sport : l'échauffement, deux exercices, la fin. Utilisez au moins huit impératifs, avec des formes négatives et des pronoms. (60 mots minimum)", "Bonjour à tous ! Posez vos sacs et prenez un tapis. D'abord, marchez pendant deux minutes et respirez bien. Ensuite, levez les bras et baissez-les dix fois. Ne pliez pas le dos ! Maintenant, couchez-vous et levez une jambe, puis l'autre. Vous avez mal ? Alors arrêtez-vous un moment, ne forcez pas. À la fin, asseyez-vous et buvez un peu d'eau. N'oubliez pas vos affaires et revenez jeudi !"),
  ] });

  N = M + "np-loi-khuyen";
  them({ id: "gta2cd6np21", bai: N, ten: "Il faut, devoir, conseiller de: chọn", consigne: CHON, cau: () => [
    q("Pour être en forme, il ___ bien dormir.", "faut", ["doit", "conseille"]),
    q("Je te conseille ___ boire de l'eau.", "de", ["à", "que"]),
    q("Vous devez ___ deux jours.", "vous reposer", ["de vous reposer", "se reposer"]),
    q("« Tu n'es pas obligé de venir » veut dire :", "Tu peux venir ou rester chez toi.", ["Tu ne dois pas venir.", "Tu dois venir."]),
    q("« Il ne faut pas courir ici » veut dire :", "C'est interdit de courir.", ["On peut courir un peu.", "Il faut courir plus loin."]),
    q("Le médecin me conseille ___ fumer.", "de ne pas", ["ne pas de", "de pas ne"], "ne pas đứng liền nhau trước nguyên mẫu."),
    q("Pour l'inscription, il faut ___ .", "une photo", ["d'une photo", "avoir de photo"]),
    q("Quelle phrase est un conseil et pas une obligation ?", "Vous pouvez essayer la natation.", ["Vous devez nager tous les jours.", "Il faut nager tous les jours."]),
  ] });
  them({ id: "gta2cd6np22", bai: N, ten: "Il faut, devoir, conseiller de: điền", consigne: ["Complétez les phrases.", "Hoàn thành các câu."], cau: () => [
    d("Tu ___ prendre ton médicament maintenant. (devoir)", "dois"),
    d("Les joueurs ___ arriver à l'heure. (devoir)", "doivent"),
    d("Nous ___ montrer un certificat médical. (devoir)", "devons"),
    d("Le pharmacien nous ___ de lire la notice. (conseiller)", "conseille"),
    d("Il ___ se laver les mains avant de manger. (falloir)", "faut"),
    d("Je vous conseille ___ marcher un peu chaque jour.", "de"),
    d("Je suis fatigué : je dois ___ coucher tôt.", "me", "Đại từ phản thân theo chủ ngữ je."),
    d("Ce cours est facultatif : vous n'êtes pas ___ de venir. (bắt buộc)", "obligé|obligés|obligée|obligées"),
  ] });
  them({ id: "gta2cd6np23", bai: N, ten: "Lời khuyên: đổi cấu trúc", consigne: ["Donnez le même conseil avec la structure demandée.", "Nói cùng lời khuyên đó bằng cấu trúc được yêu cầu."], cau: () => [
    d("Dors plus. → Je te conseille ___ plus.", "de dormir"),
    d("Reposez-vous. → Vous devez ___ .", "vous reposer"),
    d("Ne mange pas trop vite. → Il ne ___ pas manger trop vite.", "faut"),
    d("Ne sortez pas ce soir. → Je vous conseille de ne pas ___ ce soir.", "sortir"),
    d("Va chez le dentiste. → Tu dois ___ chez le dentiste.", "aller"),
    d("Faites du sport. → Il faut ___ du sport.", "faire"),
  ] });
  them({ id: "gta2cd6np24", bai: N, ten: "Viết: trả lời một người xin lời khuyên", consigne: VIET, cau: () => [
    v("Sur un forum, Théo écrit : « Je suis toujours fatigué et j'ai souvent mal à la tête. Je travaille tard devant mon ordinateur. Que faire ? » Répondez à Théo. Utilisez « il faut », « tu dois », « je te conseille de » et un impératif. (60 mots minimum)", "Salut Théo ! Je te comprends, j'avais le même problème l'année dernière. D'abord, il faut dormir au moins sept heures par nuit. Tu ne dois pas travailler devant un écran juste avant de te coucher. Je te conseille de faire une pause toutes les heures et de boire plus d'eau. Sors un peu, marche dans un parc ! Et si tu as encore mal à la tête la semaine prochaine, va chez le médecin. Bon courage !"),
  ] });

  N = M + "np-coi";
  them({ id: "gta2cd6np31", bai: N, ten: "Lui, leur hay le, la, les: chọn", consigne: CHON, cau: () => [
    q("Paul est malade, je ___ téléphone.", "lui", ["le", "leur"], "téléphoner à quelqu'un."),
    q("Mes parents sont loin, je ___ écris souvent.", "leur", ["les", "leurs"]),
    q("Tu connais Awa ? Oui, je ___ vois tous les jours.", "la", ["lui", "leur"], "voir quelqu'un: không có à."),
    q("Marie a mal au dos. Je ___ conseille la natation.", "lui", ["la", "elle"]),
    q("J'ai vu le docteur et je ___ mes résultats.", "lui ai montré", ["ai lui montré", "l'ai montré"]),
    q("Les joueurs sont prêts ? Alors ___ un ballon !", "donne-leur", ["leur donne", "donne-les"]),
    q("Dans « Je leur parle », « leur » remplace :", "à mes amis", ["mes amis", "à mon ami"]),
    q("Quel verbe se construit avec « à quelqu'un » ?", "répondre", ["écouter", "aider"], "répondre à quelqu'un, nhưng écouter quelqu'un, aider quelqu'un."),
  ] });
  them({ id: "gta2cd6np32", bai: N, ten: "Lui, leur, le, la, les: điền", consigne: ["Complétez avec « le », « la », « les », « lui » ou « leur ».", "Điền « le », « la », « les », « lui » hoặc « leur »."], cau: () => [
    d("Mon fils a de la fièvre. Je ___ donne du sirop.", "lui"),
    d("Tes copains t'attendent. Tu ___ réponds ?", "leur"),
    d("Ces comprimés sont pour toi. Prends-___ après le repas.", "les"),
    d("Notre entraîneuse est super ! On ___ respecte beaucoup.", "la", "respecter quelqu'un: không có à."),
    d("Les enfants ont peur du médecin : il ___ parle doucement.", "leur"),
    d("Ma grand-mère vit seule. Je vais ___ rendre visite dimanche.", "lui", "rendre visite à quelqu'un."),
    d("Ce match est important, nous voulons ___ gagner !", "le"),
    d("Papa veut des nouvelles : téléphone-___ !", "lui"),
  ] });
  them({ id: "gta2cd6np33", bai: N, ten: "Thay bằng đại từ: viết lại câu", consigne: ["Remplacez les mots entre crochets par un pronom. Écrivez toute la phrase.", "Thay phần trong ngoặc vuông bằng một đại từ. Viết lại cả câu."], cau: () => [
    d("Je parle [à l'infirmière]. → ___", "Je lui parle.|Je lui parle", "", true),
    d("Nous écrivons [à nos cousins]. → ___", "Nous leur écrivons.|Nous leur écrivons", "", true),
    d("Elle a téléphoné [à son médecin]. → ___", "Elle lui a téléphoné.|Elle lui a téléphoné", "", true),
    d("Je ne réponds pas [aux adversaires]. → ___", "Je ne leur réponds pas.|Je ne leur réponds pas", "", true),
    d("Tu vas demander [à ton père]. → ___", "Tu vas lui demander.|Tu vas lui demander", "", true),
    d("Il regarde [les joueurs]. → ___", "Il les regarde.|Il les regarde", "regarder quelqu'un: không có à.", true),
  ] });
  them({ id: "gta2cd6np34", bai: N, ten: "Viết: giúp một người ốm", consigne: VIET, cau: () => [
    v("Un voisin ou un ami était malade ou blessé. Racontez ce que vous avez fait pour cette personne (téléphoner, apporter, demander, expliquer...). Utilisez « lui » ou « leur » au moins cinq fois. (60 mots minimum)", "Le mois dernier, ma voisine, madame Hiền, s'est cassé la jambe. Je lui ai téléphoné et je lui ai demandé : « Vous avez besoin de quelque chose ? » Elle vit seule, alors je lui ai apporté une soupe et des fruits. Ses enfants habitent à l'étranger : je leur ai écrit pour leur donner des nouvelles. Le soir, je lui lisais le journal. Maintenant, elle est guérie et elle m'a offert un beau gâteau !"),
  ] });

  N = M + "np-hai-dai-tu";
  them({ id: "gta2cd6np41", bai: N, ten: "Hai đại từ: chọn thứ tự đúng", consigne: CHON, cau: () => [
    q("Tu me prêtes ton vélo ? Oui, je ___ prête.", "te le", ["le te", "te lui"]),
    q("Tu donnes la clé à Paul ? Oui, je ___ donne.", "la lui", ["lui la", "la leur"]),
    q("Il montre ses photos à ses amis ? Oui, il ___ montre.", "les leur", ["leur les", "les lui"]),
    q("Je veux ce ballon. ___ !", "Donne-le-moi", ["Donne-moi-le", "Me le donne"]),
    q("Vos résultats ? Le médecin ___ demain.", "vous les enverra", ["les vous enverra", "vous enverra les"]),
    q("C'est un secret. Ne ___ dis pas !", "le lui", ["lui le", "lui en"]),
    q("J'adore ce livre. Ma sœur ___ .", "me l'a offert", ["l'a m'offert", "m'a l'offert"]),
    q("Dans « Je te les rends », « les » remplace :", "tes gants", ["à tes amis", "ton sac"]),
  ] });
  them({ id: "gta2cd6np42", bai: N, ten: "Hai đại từ: điền đại từ còn thiếu", consigne: ["Complétez avec le pronom qui manque.", "Điền đại từ còn thiếu."], cau: () => [
    d("Ton sac ? Je te ___ donne tout de suite.", "le"),
    d("Et ton adresse ? Tu ne me ___ donnes jamais !", "la"),
    d("Les notes du cours ? Je vous ___ envoie ce soir.", "les"),
    d("Mon frère veut ma montre, mais je ne la ___ prête pas.", "lui"),
    d("Les enfants veulent ces bonbons. Ne les ___ donne pas !", "leur"),
    d("Je veux voir ta blessure. Montre-la-___ !", "moi"),
    d("Le docteur a trouvé le problème et il me ___ explique.", "l'"),
    d("Tu veux du thé ? Je t'___ prépare une tasse.", "en"),
  ] });
  them({ id: "gta2cd6np43", bai: N, ten: "Trả lời bằng hai đại từ", consigne: ["Répondez avec deux pronoms. Complétez la réponse.", "Trả lời bằng hai đại từ. Hoàn thành câu trả lời."], cau: () => [
    d("Tu me donnes ton numéro ? Oui, je ___ donne.", "te le"),
    d("Vous nous montrez la salle ? Oui, je ___ montre.", "vous la"),
    d("Elle donne les comprimés à son père ? Oui, elle ___ donne.", "les lui"),
    d("Tu prêtes ton ballon aux filles ? Oui, je ___ prête.", "le leur"),
    d("Le club te rend ta photo ? Oui, il ___ rend.", "me la"),
    d("L'infirmière nous explique les règles ? Oui, elle ___ explique.", "nous les|vous les"),
  ] });
  them({ id: "gta2cd6np44", bai: N, ten: "Viết: đồ cho mượn", consigne: VIET, cau: () => [
    v("Vous avez prêté un objet à un ami et vous en avez besoin maintenant. Écrivez un message : rappelez quand vous l'avez prêté, dites pourquoi vous en avez besoin et proposez un rendez-vous. Utilisez au moins trois fois deux pronoms ensemble. (60 mots minimum)", "Salut Bình ! Tu te souviens de ma raquette de badminton ? Je te l'ai prêtée il y a un mois, avant ton tournoi. J'ai un match samedi, alors j'en ai besoin. Tu peux me la rendre demain soir ? Si tu l'as laissée à ton frère, demande-la-lui, s'il te plaît ! Je serai au gymnase à dix-huit heures. Et tes livres ? Je te les apporterai aussi, je les ai tous lus. Merci et à demain !"),
  ] });

  N = M + "np-trang-tu";
  them({ id: "gta2cd6np51", bai: N, ten: "Trạng từ: chọn", consigne: CHON, cau: () => [
    q("Il parle ___ , je comprends tout.", "lentement", ["lent", "lentment"]),
    q("Tu joues très ___ au tennis !", "bien", ["bon", "bonne"], "Tả động từ: bien."),
    q("Conduisez ___ , il y a du brouillard.", "prudemment", ["prudentement", "prudent"]),
    q("J'___ cette nuit.", "ai mal dormi", ["ai dormi mal", "mal ai dormi"], "Từ ngắn đứng giữa avoir và phân từ."),
    q("C'est un ___ joueur.", "bon", ["bien", "mieux"], "Tả danh từ: tính từ bon."),
    q("Elle est tombée, mais ___ , ce n'est pas grave.", "heureusement", ["heureuse", "malheureusement"]),
    q("Le contraire de « rapidement » est :", "lentement", ["vite", "récemment"]),
    q("Quelle phrase est correcte ?", "Nous avons beaucoup marché.", ["Nous avons marché beaucoupement.", "Nous beaucoup avons marché."]),
  ] });
  them({ id: "gta2cd6np52", bai: N, ten: "Trạng từ: biến đổi từ tính từ", consigne: ["Transformez l'adjectif en adverbe.", "Đổi tính từ thành trạng từ."], cau: () => [
    d("Respirez ___ . (doux)", "doucement"),
    d("Il s'entraîne ___ pour le tournoi. (sérieux)", "sérieusement"),
    d("Je suis ___ désolé ! (vrai)", "vraiment"),
    d("Elle s'est inscrite ___ au club. (récent)", "récemment"),
    d("Ils font du sport ___ . (régulier)", "régulièrement"),
    d("L'infirmière m'a répondu ___ . (gentil)", "gentiment"),
    d("Elle parle ___ français et anglais. (courant)", "couramment"),
    d("Demandez ___ à l'arbitre. (poli)", "poliment"),
  ] });
  them({ id: "gta2cd6np53", bai: N, ten: "Trạng từ: đặt đúng chỗ", consigne: ["Mettez l'adverbe à la bonne place. Écrivez toute la phrase.", "Đặt trạng từ đúng chỗ. Viết lại cả câu."], cau: () => [
    d("J'ai mangé. (trop) → ___", "J'ai trop mangé.|J'ai trop mangé", "", true),
    d("Elle nage. (bien) → ___", "Elle nage bien.|Elle nage bien", "", true),
    d("Il a compris. (mal) → ___", "Il a mal compris.|Il a mal compris", "", true),
    d("Nous avons fini. (déjà) → ___", "Nous avons déjà fini.|Nous avons déjà fini", "", true),
    d("Tu cours. (vite) → ___", "Tu cours vite.|Tu cours vite", "", true),
    d("Vous avez travaillé. (beaucoup) → ___", "Vous avez beaucoup travaillé.|Vous avez beaucoup travaillé", "", true),
  ] });
  them({ id: "gta2cd6np54", bai: N, ten: "Viết: một trận đấu, một cuộc đua", consigne: VIET, cau: () => [
    v("Racontez un match, une course ou un cours de sport. Comment avez-vous joué ? Comment vous sentiez-vous ? Utilisez au moins six adverbes, dont trois en « -ment ». (60 mots minimum)", "Samedi dernier, notre équipe a joué contre l'équipe du quartier voisin. Nous avons mal commencé : nos adversaires couraient vite et ils ont rapidement marqué un but. Heureusement, notre entraîneuse nous a parlé calmement pendant la pause. Après, nous avons mieux joué. J'ai beaucoup couru et j'ai finalement marqué ! J'étais vraiment fière. Nous avons gagné trois à deux. Le soir, j'ai très bien dormi."),
  ] });

  /* ── Giao tiếp ── */
  const ht = (k, dt, ten, cau) => them({ id: `gta2cd6${k}${dt.toLowerCase()}`, bai: M + "giao-tiep", dt, ten, consigne: ["Lisez le dialogue, puis répondez aux questions.", "Đọc hội thoại rồi trả lời câu hỏi."], van: thoai(k), cau });
  ht("ht1", "TP", "Hội thoại CĐ6, bài 1: khám đau lưng", () => [
    q("Pourquoi Ngân a-t-elle mal au dos ?", "Elle a porté des meubles", ["Elle est tombée", "Elle a trop nagé"]), q("Quand a-t-elle le plus mal ?", "Le matin", ["Le soir", "Au bureau"]), q("Que doit-elle faire tous les jours ?", "Marcher un peu", ["Rester au lit", "Aller à la piscine"]), q("Quand pourra-t-elle nager ?", "Dans une semaine", ["Dès demain", "Dans cinq jours"], "Năm ngày là thời gian bôi thuốc."), q("Quel médicament le docteur donne-t-il ?", "Une pommade", ["Un sirop", "Des comprimés"]) ]);
  ht("ht2", "TP", "Hội thoại CĐ6, bài 2: đăng ký phòng tập", () => [
    q("Pourquoi Sơn ne court-il plus ?", "Il s'est blessé au genou", ["Il n'a plus le temps", "Il préfère nager"]), q("Combien coûte le premier cours d'aquagym ?", "Rien", ["Trente-cinq euros", "Dix euros"]), q("Pourquoi Sơn choisit-il le samedi ?", "Il travaille tard le mardi", ["Le cours du mardi est complet", "C'est moins cher"], "Anh làm đến 20 giờ, lớp thứ ba bắt đầu lúc 19 giờ."), q("Quand doit-il apporter le certificat ?", "Avant le deuxième cours", ["Avant le premier cours", "À la fin du mois"]), q("Qu'est-ce qui est obligatoire ?", "Le bonnet de bain", ["Les lunettes", "Les baskets"]) ]);
  ht("ht3", "JR", "Hội thoại CĐ6, bài 1: ở phòng y tế", () => [
    q("Comment Vy est-elle tombée ?", "Elle a glissé en courant", ["Un élève l'a poussée", "Elle est tombée dans l'escalier"]), q("Que met-elle sur son poignet ?", "De la glace", ["Un pansement", "Une pommade"]), q("Qui l'infirmière va-t-elle appeler ?", "Son père", ["Sa mère", "Son professeur de sport"], "Vy xin gọi bố vì mẹ đang đi làm."), q("Pourquoi Vy ne peut-elle pas écrire ?", "Elle écrit de la main gauche", ["Elle a oublié son stylo", "Elle a mal aux deux mains"]), q("À la fin, Vy est contente parce que :", "elle ne fera pas le contrôle", ["elle n'a plus rien", "elle va jouer au ballon"]) ]);
  ht("ht4", "JR", "Hội thoại CĐ6, bài 2: trước trận đấu", () => [
    q("À quelle heure l'équipe doit-elle être au stade ?", "À 14 h", ["À 15 h", "À 13 h"]), q("Pourquoi faut-il arriver plus tôt ?", "Pour s'échauffer", ["Pour manger ensemble", "Pour choisir les tenues"]), q("Qu'est-ce que les joueurs peuvent manger ?", "Du riz", ["Des frites", "Rien"]), q("Pourquoi Yanis ne joue-t-il pas ?", "Il est malade", ["Il s'est blessé", "Il regarde un film"]), q("Selon le coach, Nam :", "court vite", ["marque souvent", "est trop fatigué"]) ]);
  them({ id: "gta2cd6gt1", bai: M + "giao-tiep", ten: "Phản ứng đúng tình huống về sức khoẻ", consigne: ["Que dites-vous dans chaque situation ?", "Bạn nói gì trong mỗi tình huống?"], cau: () => [
    q("Un ami a l'air malade.", "Qu'est-ce qui ne va pas ?", ["Ça te dit de courir ?", "Bravo, bien joué !"]),
    q("Vous téléphonez au cabinet du médecin.", "Je voudrais prendre rendez-vous.", ["Je voudrais prendre un médicament.", "Je suis au rendez-vous, au revoir."]),
    q("Vous avez un rhume et vous entrez dans une pharmacie.", "Vous avez quelque chose contre le rhume ?", ["Vous avez un rhume ?", "Vous voulez un rhume ?"]),
    q("Votre collègue rentre chez lui avec de la fièvre.", "Soigne-toi bien !", ["Amuse-toi bien !", "Bonne route et bonnes vacances !"]),
    q("Quelqu'un vient de tomber dans la rue et ne bouge plus.", "Il y a un blessé, venez vite !", ["Il y a un match, venez vite !", "Ne t'inquiète pas, ça ira mieux demain."]),
    q("Votre amie a perdu son match et elle est triste.", "Courage, tu gagneras la prochaine fois !", ["Félicitations, tu as gagné !", "Bon rétablissement !"]),
    q("On vous propose d'aller courir, mais vous êtes fatigué.", "Pas aujourd'hui, je ne me sens pas bien.", ["D'accord, je mets mes baskets !", "Oui, à quelle heure ?"]),
    q("Vous ne savez pas comment prendre un médicament.", "Combien de fois par jour ?", ["Combien de kilos ?", "À quel nom ?"]),
  ] });

  /* ── Ngữ âm ── */
  them({ id: "gta2cd6na1", bai: M + "ngu-am", ten: "Ngữ âm và chính tả: Chủ đề 6", consigne: CHON, cau: () => [
    q("Dans quel mot entend-on le même son que dans « dent » ?", "jambe", ["main", "front"]),
    q("Dans quel mot la dernière consonne ne se prononce-t-elle pas ?", "bras", ["sel", "sac"]),
    q("« Prudemment » finit par le même son que :", "évidemment", ["médecin", "poumon"]),
    q("Dans « Vas-y ! », on entend entre les deux mots :", "[z]", ["[s]", "rien"]),
    q("Dans « un os », la lettre « s » :", "se prononce", ["ne se prononce pas", "se prononce [z]"]),
    q("Quand on donne un ordre, la voix :", "descend à la fin", ["monte à la fin", "s'arrête au milieu"]),
    d("___ tes légumes, s'il te plaît ! (manger, mệnh lệnh, tu)", "Mange", "Ngôi tu của động từ -er không có s."),
    d("Mes amis sont malades, je ___ apporte des fruits. (cho họ)", "leur", "Đại từ leur không bao giờ có s."),
  ] });

  /* ── Đọc hiểu ── */
  const DOC = ["Lisez le texte, puis répondez aux questions.", "Đọc bài rồi trả lời câu hỏi."];
  them({ id: "gta2cd6dh1", bai: M + "doc-hieu", ten: "Đọc: ba mươi phút mỗi ngày", consigne: DOC, van: van("d1"), cau: () => [
    q("Selon le texte, pour rester en forme :", "la marche suffit déjà", ["il faut une salle de sport", "il faut courir trente minutes"]),
    q("Quand les employés ont-ils marché ?", "Après le déjeuner", ["Avant le travail", "Le soir"]),
    q("Combien de personnes sont venues au début ?", "Quinze", ["Trente", "Soixante"]),
    q("Pourquoi les autres sont-ils venus ensuite ?", "Leurs collègues étaient contents", ["Leur chef le demandait", "Ils voulaient maigrir"]),
    q("Qu'est-ce qui a changé pour Sylvie ?", "Elle boit moins de café", ["Elle a changé d'étage", "Elle ne prend plus le bus"]),
    q("Vrai ou faux ? Sylvie parlait souvent avec ses collègues avant l'expérience.", "Faux", ["Vrai"], "« On ne se parlait jamais ! »"),
    q("Quel est le dernier conseil du texte ?", "Marcher avec quelqu'un", ["Monter l'escalier en courant", "Arrêter le téléphone"]),
  ] });
  them({ id: "gta2cd6dh2tp", bai: M + "doc-hieu", dt: "TP", ten: "Đọc: marathon đầu tiên", consigne: DOC, van: van("d2tp"), cau: () => [
    q("Pourquoi l'homme a-t-il arrêté de fumer ?", "Il ne pouvait plus courir", ["Son médecin l'a demandé", "C'était trop cher"]), q("Comment était le premier mois ?", "Très difficile", ["Assez facile", "Amusant"]), q("Quel conseil sa femme lui a-t-elle donné ?", "Courir au lieu de fumer", ["Manger moins", "Aller chez le médecin"]), q("Pourquoi s'est-il blessé ?", "Il voulait progresser trop vite", ["Il avait de mauvaises chaussures", "Il est tombé du bus"]), q("Qu'a-t-il fait pendant ses six semaines sans course ?", "De la natation", ["Du vélo", "Rien"]), q("Vrai ou faux ? Il est arrivé parmi les premiers.", "Faux", ["Vrai"], "« J'étais presque le dernier. »"), q("L'affiche de ses enfants parle :", "du bus de cette matinée", ["de ses cigarettes", "de son travail"]) ] });
  them({ id: "gta2cd6dh2jr", bai: M + "doc-hieu", dt: "JR", ten: "Đọc: nữ thủ môn", consigne: DOC, van: van("d2jr"), cau: () => [
    q("Pourquoi Lina a-t-elle pleuré le premier jour ?", "On ne jouait pas avec elle", ["Elle s'est cassé un doigt", "Elle a perdu le match"]), q("Qui l'a encouragée ?", "Son grand-père", ["Son entraîneur", "Une amie"]), q("Pourquoi est-elle devenue gardienne ?", "Le gardien était malade", ["Elle courait lentement", "Elle était la plus grande"]), q("Combien de ballons a-t-elle arrêtés ?", "Cinq", ["Quatre", "Treize"]), q("Qu'est-ce qui s'est passé en avril ?", "Elle s'est blessée à la main", ["Elle a quitté le club", "Elle a gagné une médaille"]), q("Vrai ou faux ? Lina est toujours la seule fille du club.", "Faux", ["Vrai"], "« Aujourd'hui, il y a quatre filles dans le club. »"), q("Aujourd'hui, que fait-elle avec les nouvelles ?", "Elle leur passe le ballon", ["Elle leur offre un dessin", "Elle leur dit de se taire"]) ] });

  /* ── Luyện dạng đề ── */
  const D3 = ["Lisez le document, puis répondez aux six questions. Durée conseillée : 7 minutes.", "Đọc văn bản rồi trả lời sáu câu hỏi. Thời gian nên dùng: 7 phút."];
  them({ id: "gta2cd6doc1", bai: M + "de-doc-3", ten: "Đọc bài 3: nội quy bể bơi", consigne: D3, van: noiQuy("Piscine des Tilleuls : règlement", [
    "La piscine est ouverte tous les jours de 9 h à 20 h, sauf le lundi matin. La caisse ferme trente minutes avant.",
    "Les enfants de moins de huit ans doivent être avec un adulte dans l'eau.",
    "La douche et le bonnet de bain sont obligatoires. Les lunettes sont conseillées.",
    "Il est interdit de courir au bord du bassin et de manger dans les vestiaires. Vous pouvez manger à la cafétéria ou sur l'herbe.",
    "Mettez vos affaires dans un casier. Il faut une pièce d'un euro : vous la reprenez en partant.",
    "En cas de blessure, même petite, allez voir le maître-nageur. Il a des pansements et il peut appeler les secours."]), cau: () => [
    q("Quand la piscine est-elle fermée ?", "Le lundi matin", ["Le lundi toute la journée", "Le dimanche matin"]),
    q("Jusqu'à quelle heure peut-on acheter un ticket ?", "19 h 30", ["20 h", "20 h 30"], "Quầy vé đóng trước giờ đóng cửa 30 phút."),
    q("Qui doit nager avec un adulte ?", "Un enfant de sept ans", ["Un enfant de huit ans", "Un enfant de dix ans"], "« Moins de huit ans »: tám tuổi thì được đi một mình."),
    q("Qu'est-ce qui n'est pas obligatoire ?", "Les lunettes", ["Le bonnet", "La douche"], "« Conseillées » là nên có, không bắt buộc."),
    q("Où est-il interdit de manger ?", "Dans les vestiaires", ["Sur l'herbe", "À la cafétéria"]),
    q("Combien coûte finalement le casier ?", "Il est gratuit", ["Un euro", "Deux euros"], "Đồng một euro được lấy lại lúc về."),
  ] });
  them({ id: "gta2cd6doc2tp", bai: M + "de-doc-3", dt: "TP", ten: "Đọc bài 3: tờ hướng dẫn dùng thuốc", consigne: D3, van: noiQuy("Sirop Tussilage, contre la toux", [
    "Ce sirop est pour les adultes et les enfants à partir de six ans.",
    "Adultes : une cuillère à soupe, trois fois par jour. Enfants : une cuillère à café, deux fois par jour.",
    "Prenez le sirop après les repas. Attendez au moins quatre heures entre deux prises.",
    "Ne prenez pas ce sirop pendant plus de cinq jours. Si vous toussez encore, consultez un médecin.",
    "Attention : ce médicament peut donner sommeil. Il ne faut pas conduire après la prise du soir.",
    "Après ouverture, gardez la bouteille au réfrigérateur et utilisez-la dans le mois. Rapportez les bouteilles non finies à la pharmacie, ne les jetez pas à la poubelle."]), cau: () => [
    q("Qui ne peut pas prendre ce sirop ?", "Un enfant de cinq ans", ["Un enfant de six ans", "Une personne de soixante ans"]),
    q("Combien de fois par jour un adulte en prend-il ?", "Trois fois", ["Deux fois", "Quatre fois"], "Hai lần là cho trẻ em, « quatre heures » là khoảng cách."),
    q("Quand faut-il le prendre ?", "Après avoir mangé", ["À jeun", "Pendant le repas"]),
    q("Vous toussez encore après cinq jours. Que faites-vous ?", "Vous allez chez le médecin", ["Vous prenez deux cuillères", "Vous achetez une autre bouteille"]),
    q("Quel effet le sirop peut-il avoir ?", "On a envie de dormir", ["On a mal au ventre", "On a très faim"]),
    q("Il reste du sirop. Que faut-il en faire ?", "Le rendre à la pharmacie", ["Le jeter à la poubelle", "Le garder un an au frais"]),
  ] });
  them({ id: "gta2cd6doc2jr", bai: M + "de-doc-3", dt: "JR", ten: "Đọc bài 3: nội quy câu lạc bộ leo núi", consigne: D3, van: noiQuy("Club d'escalade junior : les règles", [
    "Le club est ouvert aux jeunes de onze à quinze ans, débutants ou non.",
    "Pour t'inscrire, apporte une photo, un certificat médical et l'autorisation de tes parents.",
    "Arrive dix minutes avant le cours pour te changer. Après trois absences sans excuse, tu perds ta place.",
    "Mets des vêtements confortables et attache tes cheveux longs. Le club te prête les chaussures et le casque.",
    "Ne monte jamais sans ton moniteur, même si tu es très fort. Il est interdit de porter des bagues ou une montre.",
    "Tu peux inviter un ami une fois par trimestre : préviens l'accueil deux jours avant."]), cau: () => [
    q("Qui peut s'inscrire au club ?", "Une débutante de douze ans", ["Un débutant de neuf ans", "Un garçon de seize ans"]),
    q("Quel document n'est pas demandé ?", "Un bulletin de notes", ["Un certificat médical", "Une autorisation des parents"]),
    q("Le cours est à 14 h. À quelle heure faut-il arriver ?", "À 13 h 50", ["À 14 h", "À 14 h 10"]),
    q("Qu'est-ce que le club prête ?", "Des chaussures", ["Un tee-shirt", "Un sac"]),
    q("Quand peut-on monter ?", "Avec le moniteur", ["Avec un ami", "Tout seul, si on est fort"]),
    q("Tu veux inviter un ami jeudi. Quand préviens-tu l'accueil ?", "Mardi", ["Mercredi", "Jeudi matin"], "Báo trước hai ngày."),
  ] });
  const NGHE = ["Lisez le message, puis répondez aux six questions.", "Đọc lời tin nhắn rồi trả lời sáu câu hỏi."];
  them({ id: "gta2cd6ng1", bai: M + "de-nghe-2", ten: "Nghe bài 2: tin nhắn của phòng khám nha khoa", consigne: NGHE, van: tin(
    "« Bonjour, ici Karine, la secrétaire du docteur Faure, votre dentiste. Je vous appelle au sujet de votre rendez-vous de mardi, à dix heures. Le docteur s'est blessé à la main et il ne pourra pas travailler cette semaine.",
    "Je peux vous proposer jeudi de la semaine prochaine, à neuf heures trente, ou vendredi à seize heures. Si vous avez très mal, vous pouvez voir le docteur Blanchet, au deuxième étage.",
    "N'oubliez pas d'apporter votre dernière radio. Rappelez-moi avant ce soir, dix-huit heures, pour choisir. Demain, le cabinet sera fermé. Merci et bonne journée ! »"), cau: () => [
    q("Qui téléphone ?", "La secrétaire", ["Le docteur Faure", "Le docteur Blanchet"]),
    q("Pourquoi le rendez-vous est-il annulé ?", "Le dentiste s'est blessé", ["Le dentiste est en vacances", "Le cabinet a déménagé"]),
    q("Quel nouveau rendez-vous est possible ?", "Jeudi à 9 h 30", ["Mardi à 10 h", "Vendredi à 18 h"], "Thứ sáu là 16 giờ ; 18 giờ là hạn gọi lại."),
    q("Vous avez très mal. Que pouvez-vous faire ?", "Voir un autre dentiste", ["Aller à la pharmacie", "Venir demain"]),
    q("Que devez-vous apporter ?", "Une radio", ["Une ordonnance", "Une photo"]),
    q("Quand devez-vous rappeler ?", "Aujourd'hui, avant 18 h", ["Demain matin", "Jeudi prochain"]),
  ] });
  them({ id: "gta2cd6ng2tp", bai: M + "de-nghe-2", dt: "TP", ten: "Nghe bài 2: tin nhắn của một người bạn", consigne: NGHE, van: tin(
    "« Salut, c'est Bruno ! Je t'appelle pour la course de dimanche. J'ai une mauvaise nouvelle : je me suis tordu la cheville hier, dans l'escalier du bureau. Le médecin m'a interdit de courir pendant trois semaines.",
    "Mais ma cousine Élodie veut bien prendre ma place. Elle court très bien, tu verras. Le départ est à neuf heures, devant la mairie, mais elle t'attendra à huit heures et quart au café du Port pour te donner ton numéro.",
    "Prends une veste, il fera frais. Moi, je serai à l'arrivée avec des bananes et de l'eau ! Envoie un message à Élodie pour confirmer, je te donne son numéro par SMS. Bonne chance ! »"), cau: () => [
    q("Pourquoi Bruno téléphone-t-il ?", "Il ne pourra pas courir", ["La course est annulée", "Il a changé d'heure"]),
    q("Où Bruno s'est-il blessé ?", "Au travail", ["Pendant une course", "Chez lui"], "« Dans l'escalier du bureau. »"),
    q("Qui est Élodie ?", "Une personne de sa famille", ["Son médecin", "Sa collègue"], "« Ma cousine Élodie »."),
    q("Où devez-vous être à huit heures et quart ?", "Au café", ["À la mairie", "À l'arrivée"]),
    q("Que fera Bruno dimanche ?", "Il apportera à boire et à manger", ["Il restera au lit", "Il donnera les numéros"]),
    q("Que devez-vous faire maintenant ?", "Écrire à Élodie", ["Rappeler Bruno", "Appeler le médecin"]),
  ] });
  them({ id: "gta2cd6ng2jr", bai: M + "de-nghe-2", dt: "JR", ten: "Nghe bài 2: tin nhắn của huấn luyện viên", consigne: NGHE, van: tin(
    "« Bonjour, c'est Medhi, ton entraîneur de basket. Je t'appelle pour le tournoi de samedi. Il n'aura pas lieu dans notre gymnase, parce que le toit est en travaux. On jouera au collège Jules-Verne, à côté de la bibliothèque.",
    "Le premier match est à quatorze heures. On se retrouve tous à treize heures devant le club et on y va ensemble, à pied. Mets la tenue bleue, pas la rouge : l'autre équipe joue en rouge.",
    "Apporte une bouteille d'eau. La maman de Léa s'occupe du goûter. Ah oui ! Tes parents n'ont pas encore signé l'autorisation : donne-la-moi samedi, sinon tu ne pourras pas jouer. À samedi ! »"), cau: () => [
    q("Qu'est-ce qui change samedi ?", "Le lieu du tournoi", ["Le jour du tournoi", "L'entraîneur"]),
    q("Pourquoi ne joue-t-on pas au gymnase du club ?", "Il y a des travaux", ["Il est trop petit", "Il y a un autre match"]),
    q("À quelle heure dois-tu être devant le club ?", "À 13 h", ["À 14 h", "À 15 h"], "14 giờ là giờ trận đầu tiên."),
    q("Comment l'équipe va-t-elle au collège ?", "À pied", ["En bus", "En voiture"]),
    q("De quelle couleur est ta tenue samedi ?", "Bleue", ["Rouge", "Blanche"]),
    q("Que dois-tu absolument donner à Medhi ?", "Un papier signé", ["Un goûter", "Une photo"]),
  ] });

  /* ── Kiểm tra cuối chủ đề: 24 câu máy chấm + 1 bài viết ── */
  them({ id: "gta2cd6kt", bai: M + "kiem-tra", ten: "Kiểm tra Chủ đề 6: Santé et sport", consigne: ["Répondez à toutes les questions, puis écrivez le texte.", "Trả lời tất cả các câu, rồi viết bài."],
    van: "<p><strong>De :</strong> Olivier<br /><strong>À :</strong> Hải</p><p>Salut Hải,</p><p>Je t'écris de mon lit ! Dimanche, pendant le match de foot, j'ai glissé sur l'herbe mouillée et je me suis cassé le pied. J'ai attendu quatre heures aux urgences. Maintenant, j'ai un plâtre et je marche avec des béquilles.</p><p>Le médecin m'a dit de ne pas sortir pendant dix jours. Je m'ennuie un peu, mais ma sœur est géniale : elle m'apporte à manger tous les soirs et elle me raconte ses histoires de bureau. Mes collègues m'ont envoyé des fleurs. Je leur ai répondu avec une photo de mon plâtre !</p><p>Tu peux me rendre un service ? J'ai laissé mon sac au vestiaire du club, avec mes clés dedans. Prends-le, s'il te plaît, et apporte-le-moi samedi. Tu resteras manger, d'accord ? Mais je te conseille de ne pas venir le matin : je dors jusqu'à midi !</p><p>À samedi,<br />Olivier</p>", cau: () => [
    q("Vocabulaire. J'ai trente-neuf : j'ai de la :", "fièvre", ["tension", "toux"]),
    q("Vocabulaire. Pour marcher avec une jambe cassée, il faut :", "des béquilles", ["des baskets", "des gouttes"]),
    q("Vocabulaire. Je ___ de l'escalade le samedi.", "fais", ["joue", "vais"]),
    q("Vocabulaire. Elle nage pour rester :", "en forme", ["en panne", "en retard"]),
    d("Vocabulaire. J'ai mal à la ___ et je tousse. (họng)", "gorge"),
    d("Vocabulaire. Notre équipe a ___ le match trois à zéro. (thắng)", "gagné"),
    d("Vocabulaire. Il s'est ___ au genou en jouant. (bị thương)", "blessé"),
    d("Vocabulaire. Elle est ___ : elle reste au lit. (bị ốm)", "malade"),
    q("Grammaire. Léo, ___ ton sirop !", "avale", ["avales", "avaler"]),
    q("Grammaire. Il est tard : ___ !", "couche-toi", ["te couche", "couche-te"]),
    q("Grammaire. Je conseille à Marie ___ se reposer.", "de", ["à", "pour"]),
    q("Grammaire. Ce livre est à Paul. Je ___ rends demain.", "le lui", ["lui le", "le leur"]),
    d("Grammaire. Ma grand-mère est seule. Je ___ téléphone chaque soir.", "lui"),
    d("Grammaire. Mes cousins vivent au Canada. Je ___ écris souvent.", "leur"),
    d("Grammaire. Les enfants, ___ prudents ! (être, mệnh lệnh)", "soyez"),
    d("Grammaire. Tu ___ boire plus d'eau. (devoir, hiện tại)", "dois"),
    d("Grammaire. Elle court ___ tous les matins. (lent, đổi thành trạng từ)", "lentement"),
    d("Grammaire. Il a ___ joué : il a marqué deux buts ! (bon, đổi thành trạng từ)", "bien"),
    q("Lecture. Comment Olivier s'est-il blessé ?", "Il a glissé sur un terrain", ["Il est tombé de son lit", "Un joueur l'a poussé"]),
    q("Lecture. Combien de jours doit-il rester chez lui ?", "Dix", ["Quatre", "Sept"]),
    q("Lecture. Qui lui apporte ses repas ?", "Sa sœur", ["Ses collègues", "Hải"]),
    q("Lecture. Qu'est-ce qu'il a envoyé à ses collègues ?", "Une photo", ["Des fleurs", "Un dessin"], "Hoa là đồng nghiệp gửi cho anh ấy."),
    q("Lecture. Qu'est-ce que Hải doit apporter ?", "Un sac", ["Un repas", "Un ballon"]),
    q("Lecture. Vrai ou faux ? Hải peut venir samedi à dix heures.", "Faux", ["Vrai"], "« Je te conseille de ne pas venir le matin. »"),
    v("Écriture. Un ami français s'est blessé en faisant du sport et il reste à la maison. Écrivez-lui un message : demandez des nouvelles, donnez trois conseils et proposez votre aide. (60 mots minimum)", "Salut Thomas ! Ta sœur m'a raconté ton accident. Mon pauvre ! Comment te sens-tu aujourd'hui ? Tu as encore mal ? Surtout, repose-toi bien et ne marche pas trop. Il faut écouter ton médecin ! Je te conseille de lire ou de regarder des films, le temps passera plus vite. Ne mange pas trop de chocolat non plus ! Je peux venir jeudi après le travail. Je t'apporterai une soupe et des magazines. Dis-moi si tu as besoin d'autre chose. Soigne-toi bien ! Duy"),
  ] });
};
