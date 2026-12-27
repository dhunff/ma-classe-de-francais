/* Bài tập Chủ đề 9 Giáo trình A2: Planète et projets. Hội thoại và bài đọc lấy thẳng từ
 * src/content/giaoTrinh/a2/docCd9KyNang.js, đừng chép lại ở đây. Bài báo, tên người, con số đều hư cấu. */
import { HOI_THOAI, BAI_DOC } from "../../../src/content/giaoTrinh/a2/docCd9KyNang.js";

const CHON = ["Choisissez la bonne réponse.", "Chọn câu trả lời đúng."];
const HON = ["Répondez aux questions et complétez les phrases.", "Trả lời câu hỏi và điền vào chỗ trống."];
const VIET = ["Écrivez un petit texte. Relisez-vous avant d'envoyer.", "Viết một đoạn ngắn. Đọc lại trước khi gửi."];
const van = (k) => BAI_DOC[k].van.map((p) => `<p>${p}</p>`).join("");
const thoai = (k) => HOI_THOAI[k].luot.map((l) => `<p><strong>${l.ai} :</strong> ${l.fr}</p>`).join("");
const bao = (ten, ds) => `<p><strong>${ten}</strong></p>` + ds.map((p) => `<p>${p}</p>`).join("");

export default ({ them, q, d, v, g }) => {
  const M = "a2-cd9-";
  /* Câu viết lại cả câu: nhận cả khi thiếu dấu chấm cuối */
  const c = (de, dap, chu = "") => d(`${de} → ___`, `${dap}.|${dap}`, chu, true);

  /* ── Từ vựng ── */
  them({ id: "gta2cd9tv1", bai: M + "tv-rac", ten: "Từ vựng: rác và tái chế", consigne: HON, cau: () => [
    g("Dans quelle matière est l'objet ?", ["une bouteille de vin", "une grosse boîte de livraison", "un sac de supermarché transparent", "une boîte de sardines"], ["en bois", "en carton", "en métal", "en plastique", "en verre"], [4, 1, 3, 2]),
    q("Mettre le papier ici et le verre là, c'est :", "trier", ["jeter", "ramasser"]),
    q("Le papier autour d'un biscuit, c'est :", "un emballage", ["un recyclage", "un conteneur"]),
    q("Une table ___ bois.", "en", ["à", "dans"], "Chất liệu: en."),
    q("Ils ___ tout dans la même poubelle.", "jettent", ["jetent", "jetons"], "Đuôi câm: gấp đôi t."),
    d("La ___ est pleine, il faut la sortir. (thùng rác)", "poubelle"),
    d("On peut ___ ces journaux pour faire du papier neuf. (tái chế)", "recycler"),
    d("Les enfants ont ___ les papiers dans la cour. (nhặt, quá khứ)", "ramassé"),
    d("Cette famille produit peu de ___ . (rác thải)", "déchets"),
    d("Je prends un ___ réutilisable pour faire les courses. (túi)", "sac"),
  ] });
  them({ id: "gta2cd9tv2", bai: M + "tv-tiet-kiem", ten: "Từ vựng: tiết kiệm điện nước", consigne: HON, cau: () => [
    g("Quel geste économise quoi ? Associez.", ["L'eau coule et personne ne l'utilise.", "Il fait jour et la lampe est allumée.", "Il fait vingt-cinq degrés dans le salon en hiver.", "Le téléphone est chargé."], ["On baisse le chauffage.", "On ferme le robinet.", "On débranche le chargeur.", "On ouvre le frigo.", "On éteint la lumière."], [1, 4, 0, 2]),
    q("Le contraire de « économiser », c'est :", "gaspiller", ["réutiliser", "débrancher"]),
    q("Le papier qui dit combien il faut payer, c'est :", "une facture", ["une ampoule", "une affiche"]),
    q("Il faut faire des économies ___ énergie.", "d'", ["l'", "en"]),
    q("Un vieux frigo ___ beaucoup d'électricité.", "consomme", ["économise", "éteint"]),
    d("L'___ de la cuisine ne marche plus, il fait noir. (bóng đèn)", "ampoule"),
    d("Ferme le ___ , l'eau coule ! (vòi nước)", "robinet"),
    d("Il ne faut pas ___ la nourriture. (lãng phí)", "gaspiller"),
    d("Je mets un pull et je baisse le ___ . (hệ thống sưởi)", "chauffage"),
    d("Je ___ les bocaux pour ranger mes boutons. (dùng lại, hiện tại)", "réutilise"),
  ] });
  them({ id: "gta2cd9tv3", bai: M + "tv-thien-nhien", ten: "Từ vựng: cây cối và con vật", consigne: HON, cau: () => [
    g("Qui suis-je ?", ["Je fais du miel.", "Je chante le matin et j'ai un nid.", "Je suis très petite et je deviens une plante.", "J'ai de jolies ailes et j'étais une chenille."], ["un papillon", "une abeille", "un nuage", "une graine", "un oiseau"], [1, 4, 3, 0]),
    q("Donner de l'eau aux fleurs, c'est :", "arroser", ["planter", "protéger"]),
    q("La Terre est :", "une planète", ["une plante", "une espèce"]),
    q("Un animal, des :", "animaux", ["animals", "animales"]),
    q("Une espèce qui disparaît :", "devient très rare", ["change de couleur", "vit en ville"]),
    d("Nous avons ___ un pommier dans le jardin. (trồng, quá khứ)", "planté"),
    d("Il faut ___ les tortues de mer. (bảo vệ)", "protéger"),
    d("Le dimanche, nous marchons dans la ___ . (thiên nhiên)", "nature"),
    d("Cette ___ a besoin de soleil et d'eau. (cây)", "plante"),
    d("Ne donnez pas de pain aux animaux ___ . (hoang dã)", "sauvages"),
  ] });
  them({ id: "gta2cd9tv4", bai: M + "tv-o-nhiem", ten: "Từ vựng: môi trường và khí hậu", consigne: HON, cau: () => [
    g("Quel est le problème ?", ["Il y a un mètre d'eau dans la rue.", "Il n'a pas plu depuis quatre mois.", "La forêt brûle.", "Le vent a cassé des arbres et des toits."], ["une inondation", "une usine", "un incendie", "une tempête", "une sécheresse"], [0, 4, 2, 3]),
    q("Le contraire de « sale », c'est :", "propre", ["pollué", "dangereux"]),
    q("Quelle phrase parle du climat ?", "Ici, les étés sont longs et secs.", ["Il pleut depuis ce matin.", "Demain, il fera froid."]),
    q("Quel moyen de transport ne pollue pas ?", "le vélo", ["le camion", "l'avion"]),
    q("On ne peut pas se baigner, la rivière est :", "polluée", ["pollution", "polluer"]),
    d("La ___ de l'air est mauvaise pour la santé. (ô nhiễm)", "pollution"),
    d("Les camions ___ beaucoup. (polluer, hiện tại)", "polluent"),
    d("Une ___ noire sort de la cheminée. (khói)", "fumée"),
    d("Ce produit est ___ , ne le touche pas ! (nguy hiểm)", "dangereux"),
    d("Il travaille dans une ___ de voitures. (nhà máy)", "usine"),
  ] });
  them({ id: "gta2cd9tv5", bai: M + "tv-tinh-nguyen", ten: "Từ vựng: hoạt động tình nguyện", consigne: HON, cau: () => [
    g("Complétez chaque phrase avec le bon mot.", ["Il travaille pour aider, sans salaire : c'est...", "Des gens qui se réunissent pour aider, c'est...", "Un cadeau en argent ou en vêtements, c'est...", "Demander à tout le monde d'apporter des jouets, c'est..."], ["une association", "une facture", "un bénévole", "une collecte", "un don"], [2, 0, 4, 3]),
    q("Je participe ___ projet du quartier.", "au", ["dans le", "du"], "participer à + le = au."),
    q("J'aide mon voisin ___ porter ses sacs.", "à", ["de", "pour"]),
    q("Ma grand-mère est seule. Je ___ aide.", "l'", ["lui", "la"], "aider quelqu'un: l' trước nguyên âm."),
    q("Faire quelque chose « ensemble », c'est le faire :", "avec d'autres personnes", ["très rapidement", "sans aucune aide"]),
    d("Elle a ___ ses vieux manteaux à une association. (tặng, quá khứ)", "donné"),
    d("Les ___ servent la soupe tous les soirs. (tình nguyện viên)", "bénévoles"),
    d("J'ai envie d'être ___ aux autres. (có ích)", "utile"),
    d("Notre ___ compte huit personnes. (đội)", "équipe"),
    d("La mairie va ___ une journée de nettoyage. (tổ chức)", "organiser"),
  ] });
  them({ id: "gta2cd9tv6", bai: M + "tv-uoc-mo", ten: "Từ vựng: ước mơ và dự định", consigne: HON, cau: () => [
    g("Quel est le rêve de chacun ?", ["Sonia adore les animaux malades.", "Rudy veut voir le monde.", "Mai aime le silence et les vaches.", "Jo chante du matin au soir."], ["s'installer à la campagne", "devenir vétérinaire", "réparer des voitures", "donner un concert", "faire un grand voyage"], [1, 4, 0, 3]),
    q("Il rêve ___ ouvrir un restaurant.", "d'", ["à", "pour"]),
    q("J'espère ___ mon examen.", "réussir", ["de réussir", "à réussir"], "espérer + nguyên mẫu, không giới từ."),
    q("« J'ai l'intention de partir » veut dire :", "Je veux partir.", ["Je suis déjà parti.", "Je n'aime pas partir."]),
    q("J'espère que vous ___ bientôt.", "viendrez", ["venir", "venu"]),
    d("L'année ___ , je passerai le DELF. (tới, sau)", "prochaine"),
    d("Je mets de l'argent de ___ pour mon voyage. (để dành)", "côté"),
    d("Plus tard, elle voudrait ___ pilote. (trở thành)", "devenir"),
    d("Quels sont tes ___ pour cet été ? (dự định)", "projets|plans"),
    d("Les jeunes pensent à leur ___ . (tương lai)", "avenir|futur"),
  ] });
  them({ id: "gta2cd9tv7", bai: M + "tv-tieu-dung", dt: "TP", ten: "Từ vựng: mua sắm và đi lại xanh", consigne: HON, cau: () => [
    g("Que conseillez-vous à ces personnes ?", ["Je voudrais un canapé, mais pas trop cher.", "J'habite loin et je suis seul dans ma voiture.", "J'ai besoin d'une perceuse pour une heure.", "Je ne veux plus d'emballages."], ["Achetez en vrac.", "Essayez le covoiturage.", "Cherchez un meuble d'occasion.", "Demandez à un voisin de vous la prêter.", "Prenez l'avion."], [2, 1, 3, 0]),
    q("Des fraises en décembre, ce n'est pas :", "de saison", ["d'occasion", "en vrac"]),
    q("Une « friperie » vend :", "des vêtements déjà portés", ["des frites bio", "des tissus très chers"]),
    q("Les vélos roulent sur :", "la piste cyclable", ["le trottoir roulant", "la voie ferrée"]),
    q("Mon frère n'a plus besoin de son vélo cette semaine. Il me le :", "prête", ["emprunte", "loue cher"]),
    d("J'achète des légumes ___ , ils viennent du village. (địa phương)", "locaux"),
    d("En ville, je prends les transports en ___ . (công cộng)", "commun"),
    d("Sa voiture ___ ne fait pas de bruit. (điện)", "électrique"),
    d("Comment est-ce que vous vous ___ en ville ? (đi lại, hiện tại)", "déplacez"),
    d("Ces chaussures sont ___ , elles vont vivre dix ans ! (bền)", "durables|solides"),
  ] });
  them({ id: "gta2cd9tv8", bai: M + "tv-truong-xanh", dt: "JR", ten: "Từ vựng: trường học xanh", consigne: HON, cau: () => [
    g("Qu'est-ce qu'on utilise ?", ["Pour boire pendant la journée", "Pour jeter une peau de banane", "Pour annoncer un concours", "Pour apporter un gâteau sans papier"], ["une affiche", "une boîte à goûter", "un ballon", "une gourde", "le compost"], [3, 4, 0, 1]),
    q("Dans un potager, on trouve :", "des légumes", ["des poissons", "des poubelles"]),
    q("Je remplace le plastique ___ du carton.", "par", ["pour", "de"]),
    q("Une tasse ___ café est vide sur la table. (tách để uống cà phê)", "à", ["de", "en"], "Đồ dùng để: à."),
    q("Je te donne ma BD et tu me donnes la tienne. On :", "échange", ["trie", "gaspille"]),
    d("Lina est éco-___ de sa classe. (đại biểu, giống cái)", "déléguée"),
    d("Une semaine sans plastique : quel ___ ! (thử thách)", "défi"),
    d("Notre classe a gagné le ___ . (cuộc thi)", "concours"),
    d("On a ___ un robot avec des boîtes. (chế tạo, quá khứ)", "fabriqué"),
    d("On donne les ___ de la cantine aux poules. (đồ ăn thừa)", "restes"),
  ] });

  /* ── Ngữ pháp ── */
  let N = M + "np-nguyen-nhan";
  them({ id: "gta2cd9np11", bai: N, ten: "Parce que, comme: chọn", consigne: CHON, cau: () => [
    q("___ il fait froid, je mets un manteau.", "Comme", ["Parce qu'", "Pourquoi"]),
    q("Je mets un manteau ___ il fait froid.", "parce qu'", ["comme", "pourquoi"]),
    q("Pourquoi ris-tu ? ___ c'est drôle !", "Parce que", ["Comme", "Donc"]),
    q("___ est-ce que tu tries tes déchets ?", "Pourquoi", ["Parce que", "Comme"]),
    q("Quelle phrase est correcte ?", "Comme il est tard, je rentre.", ["Comme il est tard, donc je rentre.", "Je rentre, comme il est tard donc."]),
    q("Elle est triste parce ___ son chat est malade.", "que", ["qu'", "de"]),
    q("Quelle phrase a le même sens que « Comme j'ai faim, je mange » ?", "Je mange parce que j'ai faim.", ["J'ai faim parce que je mange.", "Je mange, mais j'ai faim."]),
    q("Dans quelle phrase « comme » veut dire « vì » ?", "Comme tu es prêt, partons !", ["Il nage comme un poisson.", "Elle est grande comme moi."]),
  ] });
  them({ id: "gta2cd9np12", bai: N, ten: "Parce que, comme, pourquoi: điền", consigne: ["Complétez avec « parce que », « parce qu' », « comme » ou « pourquoi ».", "Điền « parce que », « parce qu' », « comme » hoặc « pourquoi »."], cau: () => [
    d("___ il pleut, nous restons à la maison.", "Comme"),
    d("Je suis en retard ___ le bus est tombé en panne.", "parce que"),
    d("___ est-ce que tu pleures ?", "Pourquoi"),
    d("Il ne mange pas de viande ___ il aime les animaux.", "parce qu'"),
    d("___ la rivière est polluée, on ne peut pas nager.", "Comme"),
    d("Pourquoi marches-tu ? ___ mon vélo est cassé.", "Parce que"),
    d("___ nous n'avions pas de sac, nous avons tout porté dans les bras.", "Comme"),
    d("Je ne sais pas ___ il est parti si tôt.", "pourquoi"),
  ] });
  them({ id: "gta2cd9np13", bai: N, ten: "Từ parce que sang comme", consigne: ["Commencez la phrase par « Comme ». Écrivez toute la phrase.", "Bắt đầu câu bằng « Comme ». Viết cả câu."], cau: () => [
    c("Je dors parce que je suis fatigué.", "Comme je suis fatigué, je dors"),
    c("Il marche parce qu'il fait beau.", "Comme il fait beau, il marche"),
    c("Nous rentrons parce que le parc ferme.", "Comme le parc ferme, nous rentrons"),
    c("Elle sourit parce qu'elle a réussi.", "Comme elle a réussi, elle sourit"),
    c("Tu tousses parce que l'air est pollué.", "Comme l'air est pollué, tu tousses"),
    c("Ils prennent le train parce qu'ils ont peur de l'avion.", "Comme ils ont peur de l'avion, ils prennent le train"),
  ] });
  them({ id: "gta2cd9np14", bai: N, ten: "Viết: vì sao tôi thay đổi thói quen", consigne: VIET, cau: () => [
    v("Vous avez changé une habitude (transport, nourriture, écran, sommeil...). Racontez : quelle habitude ? Pourquoi ? Utilisez « parce que » et « comme » au moins deux fois chacun. (60 mots minimum)", "Avant, j'allais au travail en scooter, même pour deux kilomètres. Comme mon médecin m'a demandé de bouger plus, j'ai commencé à marcher. Au début, je n'aimais pas ça parce que je devais me lever plus tôt. Maintenant, j'adore, parce que je découvre des petites rues et un chat orange me dit bonjour chaque matin. Comme je ne paie plus d'essence, je m'offre un bon café le vendredi. Et mon scooter ? Mon frère l'utilise !"),
  ] });

  N = M + "np-nho-vi";
  them({ id: "gta2cd9np21", bai: N, ten: "À cause de, grâce à: chọn", consigne: CHON, cau: () => [
    q("J'ai réussi ___ toi. Merci !", "grâce à", ["à cause de", "parce que"]),
    q("Le match est annulé ___ la pluie.", "à cause de", ["grâce à", "parce que"]),
    q("Je ne dors pas à cause ___ bruit.", "du", ["de le", "le"]),
    q("Le parc est propre grâce ___ bénévoles.", "aux", ["à les", "des"]),
    q("Il est absent ___ il est malade.", "parce qu'", ["à cause d'", "grâce à"], "Theo sau là cả câu."),
    q("Nous sommes en retard à cause ___ .", "de lui", ["d'il", "à lui"]),
    q("Quelle phrase annonce une bonne nouvelle ?", "Grâce au soleil, tout pousse.", ["À cause du soleil, tout est sec.", "À cause du gel, rien ne pousse."]),
    q("Grâce ___ ma sœur, j'ai trouvé un logement.", "à", ["de", "au"]),
  ] });
  them({ id: "gta2cd9np22", bai: N, ten: "À cause de, grâce à: điền", consigne: ["Complétez avec « à cause de » ou « grâce à ». Attention à l'article !", "Điền « à cause de » hoặc « grâce à ». Chú ý mạo từ!"], cau: () => [
    d("Le train est en retard ___ neige. (la)", "à cause de la"),
    d("Nous avons gagné ___ public. (le)", "grâce au"),
    d("J'ai mal à la tête ___ bruit. (le)", "à cause du"),
    d("Il a trouvé un travail ___ une amie.", "grâce à"),
    d("La plage est fermée ___ déchets. (les)", "à cause des"),
    d("Elle parle bien français ___ ses professeurs.", "grâce à"),
    d("L'arbre est tombé ___ orage. (l')", "à cause de l'"),
    d("La vieille horloge remarche ___ réparateurs du quartier. (les)", "grâce aux"),
  ] });
  them({ id: "gta2cd9np23", bai: N, ten: "Từ parce que sang à cause de, grâce à", consigne: ["Remplacez la raison : utilisez « à cause de » ou « grâce à » et le nom entre parenthèses.", "Thay lý do bằng « à cause de » hoặc « grâce à » và danh từ trong ngoặc."], cau: () => [
    d("La route est fermée parce qu'il y a de la neige. (la neige) → La route est fermée ___ .", "à cause de la neige"),
    d("Je suis guéri parce que tu m'as aidé. (ton aide) → Je suis guéri ___ .", "grâce à ton aide"),
    d("Il tousse parce qu'il y a de la fumée. (la fumée) → Il tousse ___ .", "à cause de la fumée"),
    d("Les fleurs poussent parce qu'il a plu. (la pluie) → Les fleurs poussent ___ .", "grâce à la pluie"),
    d("On ne sort pas parce qu'il y a du vent. (le vent) → On ne sort pas ___ .", "à cause du vent"),
    d("Le village est propre parce que les enfants ont ramassé les papiers. (les enfants) → Le village est propre ___ .", "grâce aux enfants"),
  ] });
  them({ id: "gta2cd9np24", bai: N, ten: "Viết: một ngày xui mà may", consigne: VIET, cau: () => [
    v("Racontez une journée avec des problèmes et une bonne surprise. Utilisez au moins deux fois « à cause de » et deux fois « grâce à ». (60 mots minimum)", "Samedi dernier, je devais aller au mariage de ma cousine. À cause d'une inondation, la route était fermée. Je portais une robe blanche et mes chaussures étaient déjà sales à cause de la boue ! Grâce à un agriculteur, j'ai pu traverser le champ sur son tracteur. Je suis arrivée à l'église avec dix minutes de retard, mais tout le monde a applaudi. Grâce à cette aventure, je suis sur toutes les photos ! L'agriculteur a dansé avec nous jusqu'à minuit."),
  ] });

  N = M + "np-he-qua";
  them({ id: "gta2cd9np31", bai: N, ten: "Donc, tellement... que: chọn", consigne: CHON, cau: () => [
    q("Le frigo est vide, ___ je vais au marché.", "donc", ["parce que", "comme"]),
    q("Il est ___ fatigué qu'il dort debout.", "tellement", ["très", "tellement de"]),
    q("Il y a ___ monde que je ne vois rien.", "tellement de", ["tellement", "tellement du"]),
    q("L'eau est précieuse. ___ il ne faut pas la gaspiller.", "C'est pourquoi", ["C'est pourquoi que", "Parce que"]),
    q("Quelle phrase est correcte ?", "J'ai tellement ri que j'ai pleuré.", ["J'ai ri tellement de que j'ai pleuré.", "J'ai très ri que j'ai pleuré."]),
    q("Elle est si gentille ___ tout le monde l'aime.", "que", ["donc", "comme"]),
    q("« J'avais froid, alors j'ai fermé la fenêtre. » Quelle est la conséquence ?", "J'ai fermé la fenêtre.", ["J'avais froid.", "La fenêtre était ouverte."]),
    q("Il pleut, ___ on ne sort pas.", "alors", ["comme", "grâce à"]),
  ] });
  them({ id: "gta2cd9np32", bai: N, ten: "Tellement, tellement de: điền", consigne: ["Complétez avec « tellement », « tellement de » ou « tellement d' ».", "Điền « tellement », « tellement de » hoặc « tellement d' »."], cau: () => [
    d("Ce sac est ___ lourd que je ne peux pas le porter.", "tellement"),
    d("Il y a ___ voitures que la rue est bloquée.", "tellement de"),
    d("Tu parles ___ vite que je ne comprends rien.", "tellement"),
    d("Elle a ___ amis qu'elle oublie leurs prénoms.", "tellement d'"),
    d("J'ai ___ mangé que je ne peux plus bouger.", "tellement"),
    d("Nous avons ___ travail que nous ne dormons plus.", "tellement de"),
    d("L'usine fait ___ fumée que le ciel est gris.", "tellement de"),
    d("Il était ___ content qu'il a dansé dans la rue.", "tellement"),
  ] });
  them({ id: "gta2cd9np33", bai: N, ten: "Nối hai câu bằng tellement... que", consigne: ["Reliez les deux phrases avec « tellement (de)... que ». Écrivez toute la phrase.", "Nối hai câu bằng « tellement (de)... que ». Viết cả câu."], cau: () => [
    c("Il est grand. Il touche le plafond.", "Il est tellement grand qu'il touche le plafond"),
    c("Le film est long. Je dors.", "Le film est tellement long que je dors"),
    c("Il y a du vent. Les arbres tombent.", "Il y a tellement de vent que les arbres tombent"),
    c("Elle court vite. Personne ne la suit.", "Elle court tellement vite que personne ne la suit"),
    c("J'ai marché. J'ai mal aux pieds.", "J'ai tellement marché que j'ai mal aux pieds"),
    c("Tu as des livres. Tu ne sais plus où les ranger.", "Tu as tellement de livres que tu ne sais plus où les ranger"),
  ] });
  them({ id: "gta2cd9np34", bai: N, ten: "Viết: một chuyện phóng đại", consigne: VIET, cau: () => [
    v("Décrivez un lieu ou une personne extraordinaire, avec de l'exagération et de l'humour. Utilisez au moins trois fois « tellement... que » et une fois « c'est pourquoi » ou « donc ». (60 mots minimum)", "Mon oncle Bình habite dans une maison tellement petite qu'il doit sortir pour enfiler son manteau. Il a tellement de plantes que les oiseaux entrent chez lui et croient être dans une forêt. Il parle tellement fort que ses voisins connaissent toutes ses recettes. C'est pourquoi, le dimanche, tout l'immeuble prépare le même plat ! Un jour, il a perdu sa voix, donc personne n'a su quoi cuisiner. Nous avons tous mangé des nouilles, en silence."),
  ] });

  N = M + "np-muc-dich";
  them({ id: "gta2cd9np41", bai: N, ten: "Pour + nguyên mẫu: chọn", consigne: CHON, cau: () => [
    q("J'économise ___ un vélo.", "pour acheter", ["pour j'achète", "parce que acheter"]),
    q("Je note l'adresse pour ___ .", "ne pas l'oublier", ["n'oublier pas", "ne l'oublier pas"]),
    q("J'ouvre la fenêtre ___ il fait chaud.", "parce qu'", ["pour", "pour qu'"], "Theo sau là câu nêu nguyên nhân."),
    q("J'ouvre la fenêtre ___ avoir de l'air.", "pour", ["parce qu'", "comme"]),
    q("Nous trions afin ___ recycler.", "de", ["pour", "à"]),
    q("J'appelle Lucas pour ___ .", "l'inviter", ["le invite", "inviter le"]),
    q("Quelle question demande un but ?", "Pour quoi faire ?", ["À quelle heure ?", "Depuis quand ?"]),
    q("Il court pour ___ en retard.", "ne pas être", ["n'être pas", "pas être"]),
  ] });
  them({ id: "gta2cd9np42", bai: N, ten: "Pour hay parce que: điền", consigne: ["Complétez avec « pour », « parce que » ou « parce qu' ».", "Điền « pour », « parce que » hoặc « parce qu' »."], cau: () => [
    d("Je prends le bus ___ aller au bureau.", "pour"),
    d("Je prends le bus ___ ma voiture est en panne.", "parce que"),
    d("Elle plante des fleurs ___ attirer les abeilles.", "pour"),
    d("Il porte un masque ___ il y a de la fumée.", "parce qu'"),
    d("Nous éteignons la lumière ___ ne pas gaspiller.", "pour"),
    d("Ils apprennent le français ___ ils vont vivre à Lyon.", "parce qu'"),
    d("J'ai mis une alarme ___ me réveiller à cinq heures.", "pour"),
    d("Je suis content ___ tu es là.", "parce que"),
  ] });
  them({ id: "gta2cd9np43", bai: N, ten: "Nối bằng pour", consigne: ["Reliez avec « pour » et un infinitif. Complétez la phrase.", "Nối bằng « pour » và động từ nguyên mẫu. Hoàn thành câu."], cau: () => [
    d("Je mets de l'argent de côté. Je veux voyager. → Je mets de l'argent de côté ___ .", "pour voyager"),
    d("Elle se lève tôt. Elle veut courir. → Elle se lève tôt ___ .", "pour courir"),
    d("Je ferme le robinet. Je ne veux pas gaspiller l'eau. → Je ferme le robinet ___ l'eau.", "pour ne pas gaspiller"),
    d("Il téléphone à Léa. Il veut l'inviter. → Il téléphone à Léa ___ .", "pour l'inviter"),
    d("Nous marchons doucement. Nous ne voulons réveiller personne. → Nous marchons doucement ___ .", "pour ne réveiller personne"),
    d("Ils vont au parc. Ils veulent se reposer. → Ils vont au parc ___ .", "pour se reposer"),
  ] });
  them({ id: "gta2cd9np44", bai: N, ten: "Viết: lời kêu gọi của khu phố", consigne: VIET, cau: () => [
    v("Votre quartier organise une journée propre. Écrivez une annonce : quand ? où ? Pour quoi faire ? Que faut-il apporter ? Utilisez au moins quatre fois « pour » + infinitif, dont une fois « pour ne pas ». (60 mots minimum)", "Chers voisins, dimanche 12 avril, rendez-vous à neuf heures devant l'école pour nettoyer le bord du canal ! Apportez des gants pour ne pas vous blesser et un chapeau pour vous protéger du soleil. Nous avons déjà des sacs. À midi, monsieur Tài préparera des sandwichs pour remercier les bénévoles. Les enfants pourront dessiner une grande affiche. Pour participer, écrivez votre prénom sur la feuille de l'entrée. L'année dernière, nous avons trouvé un piano : qui sait ce qui nous attend ?"),
  ] });

  N = M + "np-si";
  them({ id: "gta2cd9np51", bai: N, ten: "Si + hiện tại: chọn", consigne: CHON, cau: () => [
    q("Si tu ___ , on ira au cinéma.", "viens", ["viendras", "venir"]),
    q("S'il fait beau, nous ___ un arbre.", "planterons", ["avons planté", "plantions"]),
    q("___ elle réussit, on fera une fête.", "Si", ["S'", "Qu'"]),
    q("___ ils arrivent tôt, on mangera ensemble.", "S'", ["Si", "Quand"], "si + ils = s'ils."),
    q("Si tu as froid, ___ un pull !", "mets", ["mettais", "mis"]),
    q("Quand tu ___ grand, tu comprendras.", "seras", ["es", "étais"], "quand + futur."),
    q("Quelle phrase est correcte ?", "Je t'aiderai si j'ai le temps.", ["Je t'aiderai si j'aurai le temps.", "Je t'aide si j'aurai le temps."]),
    q("« Tu ne tries pas tes déchets ? » « ___ , toujours ! »", "Si", ["Oui", "Non"], "Trả lời ngược một câu phủ định: si."),
  ] });
  them({ id: "gta2cd9np52", bai: N, ten: "Si + hiện tại, futur: chia động từ", consigne: ["Mettez le verbe au présent ou au futur simple.", "Chia động từ ở hiện tại hoặc tương lai đơn."], cau: () => [
    d("Si nous ___ (trier) mieux, il y aura moins de déchets.", "trions"),
    d("Si tu travailles bien, tu ___ (réussir).", "réussiras"),
    d("S'il ___ (pleuvoir) demain, on restera ici.", "pleut"),
    d("Si vous venez, je ___ (faire) un gâteau.", "ferai"),
    d("Je serai content si vous ___ (pouvoir) venir.", "pouvez"),
    d("Si j'ai assez d'argent, j'___ (acheter) un vélo.", "achèterai"),
    d("S'ils ___ (prendre) le train, ils arriveront à midi.", "prennent"),
    d("Si elle a le temps, elle ___ (venir) nous aider.", "viendra"),
  ] });
  them({ id: "gta2cd9np53", bai: N, ten: "Nối hai ý bằng si", consigne: ["Faites une phrase avec « si » : présent, puis futur simple. Gardez l'ordre.", "Viết một câu với « si »: hiện tại, rồi tương lai đơn. Giữ thứ tự."], cau: () => [
    c("tu / venir / je / être content (nam)", "Si tu viens, je serai content"),
    c("il / faire beau / nous / sortir", "S'il fait beau, nous sortirons"),
    c("elle / réussir / elle / devenir médecin", "Si elle réussit, elle deviendra médecin"),
    c("vous / partir maintenant / vous / avoir le train", "Si vous partez maintenant, vous aurez le train"),
    c("je / avoir le temps / je / planter des fleurs", "Si j'ai le temps, je planterai des fleurs"),
    c("ils / gagner / ils / aller à Paris", "S'ils gagnent, ils iront à Paris"),
  ] });
  them({ id: "gta2cd9np54", bai: N, ten: "Viết: kế hoạch cuối tuần có dự phòng", consigne: VIET, cau: () => [
    v("Vous préparez une sortie dans la nature avec des amis. Écrivez votre programme et prévoyez les problèmes : la météo, les transports, la nourriture... Utilisez au moins quatre phrases avec « si ». (60 mots minimum)", "Salut tout le monde ! Voici le programme de dimanche. S'il fait beau, nous irons au lac à vélo. S'il pleut, nous prendrons le bus et nous visiterons la grotte. Si quelqu'un a un pneu crevé, Dũng le réparera : il a tout dans son sac, même un réveil. J'apporterai des sandwichs pour six. Si vous avez encore faim, il y a un petit marché près du lac. Et si vous êtes en retard, je mangerai votre part ! À dimanche !"),
  ] });

  /* ── Giao tiếp ── */
  const ht = (k, dt, ten, cau) => them({ id: `gta2cd9${k}${dt.toLowerCase()}`, bai: M + "giao-tiep", dt, ten, consigne: ["Lisez le dialogue, puis répondez aux questions.", "Đọc hội thoại rồi trả lời câu hỏi."], van: thoai(k), cau });
  ht("ht1", "TP", "Hội thoại CĐ9, bài 1: họp về thùng rác", () => [
    q("Quel est le problème ?", "Un gros objet est dans un bac", ["Les poubelles sont trop chères", "Personne ne sort les poubelles"]), q("Pourquoi personne ne peut-il sortir le matelas ?", "Il est bloqué", ["Il est trop sale", "Il est à la mairie"]), q("Que propose la mairie ?", "De venir chercher les gros objets", ["De payer de nouveaux bacs", "De donner des matelas"]), q("Que va faire Ngọc ?", "Une affiche", ["Une réunion", "Un appel à la police"]), q("Qui a sans doute jeté le matelas ?", "Monsieur Roche", ["La gardienne", "Ngọc"], "« J'en avais un » : bác ấy lỡ lời.") ]);
  ht("ht2", "TP", "Hội thoại CĐ9, bài 2: bỏ phố lên núi", () => [
    q("Pourquoi Laetitia quitte-t-elle son bureau ?", "Elle passe trop de temps à l'intérieur", ["Elle gagne trop peu", "Son chef est méchant"]), q("Quel est son projet ?", "Faire du fromage", ["Vendre des chats", "Ouvrir un hôtel"]), q("Comment a-t-elle trouvé la ferme ?", "Avec l'aide d'une association", ["Grâce à Đạt", "Dans un journal"]), q("Quand va-t-elle s'installer ?", "En février", ["En mars", "Demain"]), q("Pourquoi va-t-elle acheter un coq ?", "Pour se réveiller tôt", ["Pour avoir des œufs", "Pour garder les chèvres"]) ]);
  ht("ht3", "JR", "Hội thoại CĐ9, bài 1: cuộc thi lớp học xanh", () => [
    q("Que peut-on gagner ?", "Une journée à la mer", ["Un arbre", "Une balance"]), q("Pourquoi ne plantent-ils pas un arbre ?", "Une autre classe le fait", ["Il n'y a pas de cour", "C'est trop cher"]), q("Qu'est-ce qu'ils vont peser ?", "Le pain jeté", ["Les ballons", "Les salades"]), q("Que feront-ils avec les restes ?", "Un dessert", ["Une affiche", "Un compost"], "pain perdu là món tráng miệng làm từ bánh mì cũ."), q("Que pense faire Yanis ?", "Manger", ["Dessiner", "Peser"]) ]);
  ht("ht4", "JR", "Hội thoại CĐ9, bài 2: mùa hè có ích", () => [
    q("Que veut faire Mai Chi en juillet ?", "Aider des animaux", ["Apprendre à nager", "Rester avec sa grand-mère"]), q("Pourquoi vont-ils nettoyer la plage ?", "Pour protéger les œufs", ["Pour se baigner", "Pour gagner de l'argent"]), q("Combien de temps dure le camp ?", "Dix jours", ["Quatre jours", "Tout le mois"]), q("Comment est la chambre de Mai Chi ?", "En désordre", ["Très propre", "Pleine de tortues"]), q("À quelle condition le père dira-t-il oui ?", "Elle doit ranger tous les jours", ["Elle doit ranger une fois", "Elle doit se lever à quatre heures"]) ]);
  them({ id: "gta2cd9gt1", bai: M + "giao-tiep", ten: "Phản ứng đúng khi nói về môi trường, dự định", consigne: ["Que dites-vous dans chaque situation ?", "Bạn nói gì trong mỗi tình huống?"], cau: () => [
    q("Un ami vous a aidé à réussir. Vous le remerciez.", "J'ai réussi grâce à toi !", ["J'ai réussi à cause de toi !", "J'ai réussi sans toi !"]),
    q("Vous voulez connaître les projets d'une amie.", "Quels sont tes projets pour cet été ?", ["Qu'est-ce que tu as fait hier ?", "Pourquoi es-tu en retard ?"]),
    q("Votre ami a peur de son examen.", "Tu vas y arriver, j'en suis sûr !", ["Tu n'as aucune chance.", "Tu es arrivé hier ?"]),
    q("Quelqu'un laisse l'eau couler.", "Tu peux fermer le robinet, s'il te plaît ?", ["Tu peux ouvrir le robinet ?", "Tu veux un verre d'eau ?"]),
    q("Vous proposez une action à vos voisins.", "On pourrait organiser une collecte.", ["On a déjà tout jeté.", "Je n'aime pas mes voisins."]),
    q("Vous acceptez, avec une condition.", "D'accord, si tu viens avec moi.", ["D'accord, quand j'étais petit.", "Non, jamais de la vie."]),
    q("On vous demande pourquoi vous triez.", "Pour recycler le papier et le verre.", ["Tous les mardis soir.", "Dans le bac jaune."]),
    q("Vous parlez de votre plus grand rêve.", "Je rêve de vivre au bord de la mer.", ["J'ai mal dormi cette nuit.", "Je vis en ville depuis dix ans."]),
  ] });

  /* ── Ngữ âm ── */
  them({ id: "gta2cd9na1", bai: M + "ngu-am", ten: "Ngữ âm và chính tả: Chủ đề 9", consigne: CHON, cau: () => [
    q("Dans quel mot le « f » ne se prononce-t-il pas ?", "des œufs", ["un œuf", "neuf"]),
    q("Quel mot ne contient pas le son [j] ?", "ville", ["fille", "soleil"], "ville đọc [vil]."),
    q("Dans « télévision », « -sion » se prononce :", "[zjɔ̃]", ["[sjɔ̃]", "[stjɔ̃]"]),
    q("Dans « Je n'en veux plus », le « s » :", "ne se prononce pas", ["se prononce [s]", "se prononce [z]"]),
    q("Le mot « pollution » est :", "féminin", ["masculin", "toujours pluriel"]),
    q("Dans « Si tu viens, je serai content », la voix monte :", "après « viens »", ["après « content »", "sur « je »"]),
    d("___ pleut, je reste. (nếu trời)", "S'il", "si + il = s'il."),
    d("Demain, je ___ les papiers. (trier, futur simple)", "trierai", "je: đuôi -ai."),
  ] });

  /* ── Đọc hiểu ── */
  const DOC = ["Lisez le texte, puis répondez aux questions.", "Đọc bài rồi trả lời câu hỏi."];
  them({ id: "gta2cd9dh1", bai: M + "doc-hieu", ten: "Đọc: quán cà phê sửa đồ", consigne: DOC, van: van("d1"), cau: () => [
    q("Que fait-on au « Café bricole » ?", "On répare des objets", ["On vend des objets", "On fait du sport"]),
    q("Quel métier faisait Solange ?", "Professeure", ["Boulangère", "Vendeuse de grille-pain"]),
    q("Comment Solange a-t-elle eu l'idée ?", "Elle a réparé un objet jeté", ["Elle a lu un article", "Elle a acheté une horloge"]),
    q("Pourquoi faut-il rester avec le bénévole ?", "Pour apprendre", ["Pour payer", "Pour boire un café"]),
    q("Vrai ou faux ? Il faut payer chaque réparation.", "Faux", ["Vrai"], "« Les réparations sont gratuites. »"),
    q("Que s'est-il passé avec l'horloge ?", "On n'a pas pu la réparer", ["On l'a vendue", "Elle marche très bien"]),
    q("Pourquoi le monsieur était-il content ?", "Il a rencontré quelqu'un", ["Il a gagné aux échecs", "Il a reçu une nouvelle horloge"]),
  ] });
  them({ id: "gta2cd9dh2tp", bai: M + "doc-hieu", dt: "TP", ten: "Đọc: một năm không mua đồ mới", consigne: DOC, van: van("d2tp"), cau: () => [
    q("Pourquoi le couple a-t-il pris cette décision ?", "Il avait trop d'affaires", ["Il n'avait plus d'argent", "Il voulait changer d'appartement"]), q("Qu'est-ce qu'il pouvait acheter neuf ?", "Des médicaments", ["Des vêtements de sport", "Des jouets"]), q("Qu'a fait le couple en mars ?", "Il a lavé son linge à la main", ["Il a acheté une machine neuve", "Il a vendu sa baignoire"]), q("Qui a aidé à trouver une machine ?", "Une collègue", ["Un neveu", "Un voisin"]), q("Que pensait le neveu, au début ?", "L'avion marchait avec des piles", ["L'avion était trop petit", "L'avion était très cher"]), q("Vrai ou faux ? L'enfant n'a pas gardé l'avion.", "Faux", ["Vrai"], "« L'avion est toujours sur son lit. »"), q("Que fera le couple avec l'argent ?", "Un voyage", ["Un nouveau placard", "Une fête"]) ] });
  them({ id: "gta2cd9dh2jr", bai: M + "doc-hieu", dt: "JR", ten: "Đọc: đàn gà của trường", consigne: DOC, van: van("d2jr"), cau: () => [
    q("Qui sont les cinq nouvelles élèves ?", "Des poules", ["Des abeilles", "Des filles de troisième"]), q("Qui a construit leur maison ?", "Des élèves", ["Le gardien", "Les parents"]), q("Quel était le problème de la cantine ?", "On y jetait trop de nourriture", ["On y mangeait mal", "Il n'y avait pas d'œufs"]), q("Que font deux élèves chaque matin ?", "Ils nourrissent les poules", ["Ils votent", "Ils nettoient la cantine"]), q("Comment a-t-on choisi les noms ?", "Tout le monde a voté", ["La directrice a décidé", "On a demandé au gardien"]), q("Vrai ou faux ? Peu de familles veulent une poule pendant les vacances.", "Faux", ["Vrai"], "« Il y a tellement de volontaires… »"), q("Qu'est-ce que le collège voudrait avoir l'année prochaine ?", "Des abeilles", ["Une autre cantine", "Un chien"]) ] });

  /* ── Luyện dạng đề: Nói phần 2 ── */
  const NOI = ["Préparez vos idées avec des mots-clés, puis parlez pendant deux minutes environ. Écoutez votre enregistrement.", "Chuẩn bị ý bằng từ khoá rồi nói khoảng hai phút. Nghe lại bài của mình."];
  const noi = (id, dt, ten, ds) => them({ id, bai: M + "de-noi-2", dt, ten, consigne: NOI, ghiAm: true, cau: () => ds.map(([h, m]) => v(h, m)) });
  noi("gta2cd9noi2tp", "TP", "Nói phần 2: sống xanh và dự định (vous)", [
    ["Vos gestes pour la planète. Que faites-vous chez vous, dans la rue et au magasin pour protéger l'environnement ? Qu'est-ce qui est difficile ? Qu'est-ce que vous aimeriez changer ?", "Je vais vous parler de mes gestes pour la planète. Chez moi, je trie le papier, le verre et le plastique. Ce n'est pas facile, parce que ma cuisine est minuscule, alors les bacs sont sur le balcon. Je fais aussi attention à l'eau : je prends des douches courtes, avec une chanson de trois minutes. Quand la chanson finit, je sors ! Pour aller au travail, je prends le bus. Au marché, j'ai toujours mon panier et j'achète des fruits de saison. Le plus difficile, c'est la climatisation. En été, il fait tellement chaud que je l'allume toute la nuit. Je n'en suis pas fier. L'année prochaine, je mettrai des plantes devant ma fenêtre pour avoir plus d'ombre. Si ça marche, je réglerai l'appareil sur vingt-sept degrés. Ce sont de petites choses, mais si tout le monde commence, on verra la différence. Voilà, j'ai terminé."],
    ["Un voyage de rêve. Où aimeriez-vous aller ? Avec qui ? Pourquoi ? Comment allez-vous préparer ce voyage ?", "Je vais vous parler du voyage de mes rêves : traverser le Canada en train. J'aimerais partir avec ma meilleure amie, Thuỳ, parce que nous rions tout le temps ensemble. Pourquoi le train ? D'abord, parce que j'ai peur de l'avion. En plus, on voit les montagnes, les lacs et peut-être des ours ! Pour préparer ce voyage, je mets un peu d'argent de côté chaque mois et j'apprends le français, pour parler avec les gens de Montréal. Nous partirons dans deux ans, en septembre, parce que les arbres sont rouges à cette saison. Nous dormirons dans le train et chez des habitants. Si nous avons assez de temps, nous ferons aussi une randonnée. Ma mère trouve que c'est trop loin, mais elle m'a déjà offert un gros bonnet. Alors, je crois qu'elle est d'accord ! J'ai hâte de partir. Voilà, j'ai terminé."],
  ]);
  noi("gta2cd9noi2jr", "JR", "Nói phần 2: sống xanh và ước mơ (tu)", [
    ["Toi et la nature. Est-ce que tu aimes la nature ? Où vas-tu ? Qu'est-ce que tu fais pour la protéger, à la maison et au collège ?", "Je vais vous parler de la nature. J'habite dans une grande ville, donc je ne vois pas beaucoup d'arbres. Mais le dimanche, je vais au parc avec mon père pour regarder les oiseaux. Nous avons un petit carnet et nous notons leurs noms. Le mois dernier, j'ai vu un martin-pêcheur bleu et j'étais tellement content que j'ai crié. Il est parti, bien sûr ! À la maison, j'éteins les lumières et j'arrose les plantes du balcon avec l'eau du riz. Au collège, notre classe ramasse les bouteilles en plastique. Avec l'argent, nous achèterons des livres. Je ne suis pas parfait : j'oublie souvent ma gourde et je prends des douches trop longues. À partir de demain, je mettrai une alarme dans la salle de bains. Si je réussis, mon père m'offrira des jumelles. Voilà, j'ai terminé."],
    ["Ton rêve. Quel est ton plus grand rêve ? Pourquoi ? Qu'est-ce que tu fais aujourd'hui pour le réaliser ? Qui t'aide ?", "Je vais vous parler de mon plus grand rêve : participer aux Jeux olympiques en natation. Je nage depuis l'âge de cinq ans. Au début, j'avais peur de l'eau, et c'est grâce à ma tante que j'ai commencé. Elle me tenait la main dans le petit bassin. Maintenant, je m'entraîne quatre fois par semaine, à six heures du matin. C'est dur, surtout en hiver, parce que l'eau est froide et que mes amis dorment encore. Ma mère se lève avec moi pour préparer le petit déjeuner. L'année prochaine, je participerai au championnat de ma région. Si je gagne, j'entrerai dans une école de sport. Si je perds, je continuerai quand même, parce que j'adore ça. Mon entraîneuse dit toujours qu'il faut rêver grand et dormir tôt. Alors, je me couche à vingt et une heures ! Voilà, j'ai terminé."],
  ]);

  /* ── Luyện dạng đề: Đọc bài 4 ── */
  const BAO = ["Lisez l'article, puis répondez aux six questions. Durée conseillée : 9 minutes.", "Đọc bài báo rồi trả lời sáu câu hỏi. Thời gian nên dùng: 9 phút."];
  them({ id: "gta2cd9doc1", bai: M + "de-doc-4", ten: "Đọc bài 4: ngôi làng tắt đèn ban đêm", consigne: BAO, van: bao("Le village qui a rallumé les étoiles", [
    "Depuis le mois d'octobre, le village de Montfaucon, dans la montagne, éteint toutes les lumières de ses rues entre vingt-trois heures et cinq heures. Au début, la mairie voulait seulement faire des économies : la facture d'électricité était deux fois plus élevée qu'avant.",
    "Certains habitants n'étaient pas contents. « Le soir, j'avais peur de tomber dans la rue », raconte Hervé, infirmier de nuit. La mairie lui a offert une lampe de poche, et elle en a donné une à chaque famille. Aujourd'hui, Hervé ne veut plus revenir en arrière : « Je m'arrête souvent pour regarder le ciel. Je ne savais pas qu'il y avait autant d'étoiles ! »",
    "Les animaux aussi sont plus tranquilles. Grâce à la nuit noire, les chouettes et les papillons de nuit sont revenus près de l'église. Une classe de l'école les compte chaque vendredi, avec une bénévole.",
    "Surprise : les touristes arrivent ! L'unique hôtel du village est complet jusqu'au printemps, parce que les visiteurs viennent photographier les étoiles. En mai, Montfaucon organisera sa première « Fête de la nuit », avec un concert sans électricité. Une seule règle : pas de téléphone allumé."]), cau: () => [
    q("Que fait le village de Montfaucon ?", "Il éteint les rues la nuit", ["Il change ses lampes", "Il ferme son hôtel l'hiver"]),
    q("Pourquoi la mairie a-t-elle pris cette décision ?", "Pour dépenser moins", ["Pour attirer des touristes", "Pour aider les animaux"], "« La mairie voulait seulement faire des économies. »"),
    q("Vrai ou faux ? Au début, tout le monde était d'accord.", "Faux", ["Vrai"], "« Certains habitants n'étaient pas contents. »"),
    q("Que pense Hervé maintenant ?", "Il aime la nuit noire", ["Il a toujours peur", "Il veut changer de métier"]),
    q("Vrai ou faux ? On voit de nouveau certains animaux près de l'église.", "Vrai", ["Faux"], "« Les chouettes et les papillons de nuit sont revenus. »"),
    q("Qu'est-ce qui est interdit à la « Fête de la nuit » ?", "Les écrans allumés", ["La musique", "Les enfants"], "« Pas de téléphone allumé. »"),
  ] });
  them({ id: "gta2cd9doc2tp", bai: M + "de-doc-4", dt: "TP", ten: "Đọc bài 4: làm vườn đổi lấy phòng ở", consigne: BAO, van: bao("Un jardin contre une chambre", [
    "À Belleroche, il est difficile de trouver un logement quand on est étudiant. Et il est difficile de s'occuper d'un grand jardin quand on a quatre-vingts ans. En 2022, l'association « Racines » a eu une idée simple : réunir les deux.",
    "Le principe : une personne âgée offre une chambre, et l'étudiant travaille dans le jardin cinq heures par semaine. Il ne paie pas de loyer, seulement une petite part de l'eau et de l'électricité. Les légumes sont pour tout le monde.",
    "Aujourd'hui, vingt-six maisons participent. Chez Lucienne, ancienne pharmacienne, habite Farid, étudiant en musique. « Comme je ne connaissais rien aux plantes, j'ai arraché toutes les carottes le premier jour », avoue-t-il. Lucienne en rit encore. Elle lui apprend à jardiner, et lui, il joue du piano après le dîner. « Avant, je mangeais devant la télévision. Maintenant, je ne l'allume plus », dit-elle.",
    "Bien sûr, tout n'est pas parfait. Deux étudiants sont partis à cause du bruit... des coqs ! C'est pourquoi l'association organise maintenant un week-end d'essai avant chaque installation. À la rentrée, le projet commencera dans deux autres villes."]), cau: () => [
    q("Quel est le but de l'association ?", "Aider deux générations", ["Vendre des légumes", "Donner des cours de musique"]),
    q("Que doit faire l'étudiant ?", "Travailler au jardin", ["Préparer les repas", "Payer un loyer"]),
    q("Vrai ou faux ? L'étudiant ne paie absolument rien.", "Faux", ["Vrai"], "Phải góp một phần nhỏ tiền điện nước."),
    q("Qu'est-ce qui a changé pour Lucienne ?", "Elle ne regarde plus la télévision", ["Elle mange plus tard", "Elle a repris son travail"]),
    q("Pourquoi y a-t-il un week-end d'essai ?", "Certains étudiants n'étaient pas bien", ["Les chambres sont trop petites", "Les étudiants ne savent pas jardiner"]),
    q("Vrai ou faux ? Le projet va grandir.", "Vrai", ["Faux"], "« Le projet commencera dans deux autres villes. »"),
  ] });
  them({ id: "gta2cd9doc2jr", bai: M + "de-doc-4", dt: "JR", ten: "Đọc bài 4: cậu bé và những đồ chơi bị bỏ", consigne: BAO, van: bao("À treize ans, il soigne les jouets", [
    "Dans le garage de ses parents, à Saint-Loup, Côme a installé un drôle d'hôpital. Ses malades sont des robots sans bras, des poupées sans cheveux et des trains qui ne roulent plus. Le collégien les répare et il les offre à des enfants malades, des vrais cette fois.",
    "Tout a commencé il y a deux ans. Côme s'est cassé la jambe et il est resté trois semaines à l'hôpital. « Il n'y avait qu'une salle de jeux, et tous les jouets étaient cassés. Comme je m'ennuyais, j'ai réparé une petite voiture avec du fil et du ruban. Mon voisin de chambre a joué avec toute la journée ! »",
    "Depuis, il a réparé quatre cents jouets. Les gens les laissent dans une boîte, devant la boulangerie. Son grand-père lui a appris à coudre et sa voisine, électricienne, l'aide pour les robots. Il travaille seulement le mercredi et le samedi, parce que ses parents ont fait une règle : les devoirs d'abord.",
    "Côme ne demande jamais d'argent. « Si on me donne un euro, j'achète des piles », dit-il. Son prochain projet ? Il animera un atelier dans son collège pour apprendre aux autres à réparer. Quarante élèves sont déjà inscrits !"]), cau: () => [
    q("Que fait Côme ?", "Il répare des jouets", ["Il vend des jouets", "Il travaille dans un hôpital"]),
    q("À qui donne-t-il les jouets ?", "À des enfants malades", ["À ses voisins", "À son collège"]),
    q("Vrai ou faux ? Les gens apportent les jouets chez lui.", "Faux", ["Vrai"], "Họ để trong một cái hộp trước tiệm bánh."),
    q("Quelle est la règle de ses parents ?", "Il doit d'abord faire ses devoirs", ["Il doit travailler avec son grand-père", "Il ne doit pas sortir le samedi"]),
    q("Vrai ou faux ? Quelqu'un l'aide pour les robots.", "Vrai", ["Faux"], "« Sa voisine, électricienne, l'aide pour les robots. »"),
    q("Que va-t-il faire bientôt ?", "Apprendre aux autres à réparer", ["Ouvrir un magasin", "Demander de l'argent"]),
  ] });

  /* ── Kiểm tra cuối chủ đề: 24 câu máy chấm + 1 bài viết ── */
  them({ id: "gta2cd9kt", bai: M + "kiem-tra", ten: "Kiểm tra Chủ đề 9: Planète et projets", consigne: ["Répondez à toutes les questions, puis écrivez le texte.", "Trả lời tất cả các câu, rồi viết bài."],
    van: bao("La bibliothèque qui prête des casseroles", [
      "À Villeneuve, on peut emprunter des livres à la bibliothèque, mais aussi une tente, une guitare ou une machine à pâtes ! C'est la « bibliothèque des objets ». Elle a ouvert au printemps dans une ancienne poste.",
      "« Une perceuse sert treize minutes dans toute sa vie », sourit Armelle, la responsable. « Alors, pourquoi en acheter une ? » L'inscription coûte quinze euros par an. On garde l'objet une semaine et on le rend propre.",
      "Le succès est tellement grand qu'il faut parfois attendre un mois pour avoir l'appareil à raclette. Grâce aux dons des habitants, il y a déjà six cents objets. Mais il manque de la place, donc l'association cherche un local plus grand.",
      "Armelle se souvient d'un client particulier : « Un jeune homme a emprunté un costume pour demander une femme en mariage. Elle a dit oui, et ils ont rendu le costume ensemble ! »"]), cau: () => [
    q("Vocabulaire. Une bouteille ___ verre.", "en", ["à", "dans"]),
    q("Vocabulaire. Le contraire de « gaspiller », c'est :", "économiser", ["jeter", "polluer"]),
    q("Vocabulaire. Il ne pleut plus depuis des mois : c'est une :", "sécheresse", ["inondation", "tempête"]),
    q("Vocabulaire. Elle rêve ___ devenir pilote.", "de", ["à", "pour"]),
    d("Vocabulaire. Il faut ___ les déchets : le papier ici, le verre là. (phân loại)", "trier"),
    d("Vocabulaire. J'ai oublié d'___ les plantes, elles sont sèches ! (tưới)", "arroser"),
    d("Vocabulaire. Les ___ travaillent sans salaire. (tình nguyện viên)", "bénévoles"),
    d("Vocabulaire. Quels sont tes ___ pour l'année prochaine ? (dự định)", "projets|plans"),
    q("Grammaire. ___ il est tard, nous rentrons.", "Comme", ["Parce qu'", "Donc"]),
    q("Grammaire. J'ai réussi ___ mes amis.", "grâce à", ["à cause de", "parce que"]),
    q("Grammaire. Il y a ___ bruit que je ne dors pas.", "tellement de", ["tellement", "très de"]),
    q("Grammaire. Si tu ___ , je serai content.", "viens", ["viendras", "venais"]),
    d("Grammaire. Le parc est fermé à cause ___ vent. (de + le)", "du"),
    d("Grammaire. Je reste au lit ___ que je suis malade. (vì)", "parce"),
    d("Grammaire. Je fais des économies ___ acheter un vélo. (để)", "pour|afin d'"),
    d("Grammaire. S'il fait beau demain, nous ___ (aller) à la mer.", "irons"),
    d("Grammaire. Le café est tellement chaud ___ je ne peux pas le boire.", "que"),
    d("Grammaire. Si vous ___ (avoir) froid, fermez la fenêtre.", "avez"),
    q("Lecture. Que peut-on faire dans ce lieu ?", "Emprunter des objets", ["Acheter des guitares", "Envoyer des lettres"]),
    q("Lecture. Combien coûte l'inscription ?", "15 euros par an", ["15 euros par mois", "13 euros par semaine"]),
    q("Lecture. Combien de temps peut-on garder un objet ?", "Sept jours", ["Un mois", "Un an"]),
    q("Lecture. D'où viennent les objets ?", "Des habitants", ["De la poste", "D'un grand magasin"], "« Grâce aux dons des habitants. »"),
    q("Lecture. Quel est le problème de l'association ?", "Le local est trop petit", ["Il n'y a pas assez de clients", "Les objets sont sales"]),
    q("Lecture. Vrai ou faux ? Le jeune homme n'a pas rendu le costume.", "Faux", ["Vrai"], "« Ils ont rendu le costume ensemble. »"),
    v("Écriture. Vous écrivez à un ami français : vous lui parlez d'un projet pour l'année prochaine. Vous dites pourquoi vous voulez le faire, comment vous vous préparez et ce que vous ferez en cas de problème. (60 mots minimum)", "Salut Quentin, J'ai un grand projet pour l'année prochaine : je vais créer un jardin sur le toit de mon immeuble ! Comme il n'y a pas d'arbres dans ma rue, il fait trop chaud chez nous en été. Pour me préparer, je lis des livres et je garde toutes mes graines. Ma voisine m'aidera parce qu'elle a grandi à la campagne. Si le propriétaire dit non, je mettrai des tomates sur mon balcon. Et toi, quels sont tes projets ? Amitiés, Hiếu"),
  ] });
};
