/* Bài tập Chủ đề 3 Giáo trình A2: Chez moi et en ville. Hội thoại và bài đọc lấy thẳng từ
 * src/content/giaoTrinh/a2/docCd3KyNang.js, đừng chép lại ở đây. */
import { HOI_THOAI, BAI_DOC } from "../../../src/content/giaoTrinh/a2/docCd3KyNang.js";

const CHON = ["Choisissez la bonne réponse.", "Chọn câu trả lời đúng."];
const HON = ["Répondez aux questions et complétez les phrases.", "Trả lời câu hỏi và điền vào chỗ trống."];
const VIET = ["Écrivez un petit texte. Relisez-vous avant d'envoyer.", "Viết một đoạn ngắn. Đọc lại trước khi gửi."];
const van = (k) => BAI_DOC[k].van.map((p) => `<p>${p}</p>`).join("");
const thoai = (k) => HOI_THOAI[k].luot.map((l) => `<p><strong>${l.ai} :</strong> ${l.fr}</p>`).join("");

export default ({ them, q, d, v, g }) => {
  const M = "a2-cd3-";
  /* ── Từ vựng ── */
  them({ id: "gta2cd3tv1", bai: M + "tv-do-dac", ten: "Từ vựng: đồ đạc trong nhà", consigne: HON, cau: () => [
    g("Associez chaque objet à son utilité.", ["un four", "un aspirateur", "une étagère", "un rideau"], ["nettoyer le sol", "poser des livres", "laver les vêtements", "cuire un gâteau", "cacher la lumière"], [3, 0, 1, 4]),
    q("Je n'ai ni lit ni table. Je cherche un studio :", "meublé", ["cassé", "bruyant"]),
    q("Cette table n'est pas neuve, je l'ai achetée :", "d'occasion", ["d'habitude", "en panne"]),
    q("Il fait froid dans l'appartement. Il faut allumer :", "le chauffage", ["le tiroir", "le tapis"]),
    q("Ce fauteuil est très ___ , j'y dors souvent.", "confortable", ["animé", "libre"]),
    d("Le chat dort sur le ___ du salon. (ghế sofa)", "canapé|sofa"),
    d("Les couverts sont dans le premier ___ . (ngăn kéo)", "tiroir"),
    d("Mets tes vêtements sales dans le ___ . (máy giặt)", "lave-linge"),
    d("Range les assiettes dans le ___ de la cuisine. (tủ)", "placard"),
    d("J'ai mis un ___ rouge devant mon lit. (tấm thảm)", "tapis"),
  ] });
  them({ id: "gta2cd3tv2", bai: M + "tv-khu-pho", ten: "Từ vựng: khu phố và thành phố", consigne: HON, cau: () => [
    g("Associez chaque mot à son contraire.", ["bruyant", "propre", "animé", "le centre-ville"], ["la banlieue", "calme", "désert", "gratuit", "sale"], [1, 4, 2, 0]),
    q("Les vélos roulent sur :", "la piste cyclable", ["le trottoir", "l'immeuble"]),
    q("Les personnes qui vivent dans une ville sont ses :", "habitants", ["carrefours", "quartiers"]),
    q("« Il manque des espaces verts » veut dire :", "Il n'y a pas assez de parcs.", ["Il y a beaucoup d'arbres.", "Les murs ne sont pas verts."]),
    q("« Ma propre chambre » veut dire :", "une chambre pour moi seul", ["une chambre très sale", "une chambre bien nettoyée"], "Propre đứng trước danh từ: « của riêng »."),
    d("Notre ___ a six étages et vingt appartements. (toà nhà)", "immeuble"),
    d("J'habite dans un ___ calme, loin de la gare. (khu phố)", "quartier"),
    d("Tournez à droite au ___ . (ngã tư)", "carrefour"),
    d("Les piétons marchent sur le ___ . (vỉa hè)", "trottoir"),
    d("C'est impossible de se ___ ici, il n'y a pas de place. (đỗ xe)", "garer"),
  ] });
  them({ id: "gta2cd3tv3", bai: M + "tv-dich-vu", ten: "Từ vựng: dịch vụ trong khu", consigne: HON, cau: () => [
    g("Associez chaque besoin à un lieu.", ["envoyer un colis", "laver ses draps", "emprunter un livre", "déclarer un vol"], ["le commissariat", "la laverie", "la librairie", "la poste", "la bibliothèque"], [3, 1, 4, 0]),
    q("Où est-ce qu'on achète des livres ?", "À la librairie", ["À la bibliothèque", "À la laverie"], "Bibliothèque là nơi mượn sách."),
    q("Je vais ___ coiffeur à dix heures.", "chez le", ["au", "à la"], "Tới chỗ của một người: chez."),
    q("Il y avait vingt personnes devant moi, j'ai :", "fait la queue", ["pris rendez-vous", "rempli un formulaire"]),
    q("L'entrée du musée est gratuite :", "on ne paie pas", ["on paie moins", "on paie à la sortie"]),
    d("Il y a un ___ au coin de la rue si tu veux de l'argent. (máy rút tiền)", "distributeur"),
    d("Il faut remplir ce ___ avec votre nom et votre adresse. (mẫu đơn)", "formulaire"),
    d("Je voudrais prendre ___ avec le docteur Morin. (lịch hẹn)", "rendez-vous"),
    d("Les ___ d'ouverture sont affichés sur la porte. (giờ)", "horaires|heures"),
    d("Pour ce papier, allez à la ___ . (toà thị chính)", "mairie"),
  ] });
  them({ id: "gta2cd3tv4", bai: M + "tv-thue-nha", dt: "TP", ten: "Từ vựng: tìm thuê nhà", consigne: HON, cau: () => [
    g("Associez chaque mot à sa définition.", ["le loyer", "la caution", "le bail", "une colocation"], ["le contrat de location", "l'argent payé chaque mois", "un logement partagé", "une petite annonce", "l'argent donné au début et rendu à la fin"], [1, 4, 0, 2]),
    q("L'appartement est à Mme Petit. Elle est :", "propriétaire", ["locataire", "colocataire"]),
    q("Un deux-pièces a :", "une chambre et un séjour", ["deux chambres et un séjour", "deux salles de bains"]),
    q("« 600 euros charges comprises » : je paie en tout :", "600 euros", ["plus de 600 euros", "moins de 600 euros"]),
    q("Avant de louer un appartement, il faut le :", "visiter", ["décorer", "réparer"]),
    d("Le studio est ___ à partir du 1er juin. (còn trống)", "libre|disponible"),
    d("J'ai lu votre ___ sur Internet. (tin rao)", "annonce"),
    d("Nous avons signé le ___ pour un an. (hợp đồng thuê)", "bail|contrat"),
    d("L'ancien ___ part à la fin du mois. (người thuê nhà)", "locataire"),
    d("Une ___ immobilière nous aide à trouver un appartement. (công ty)", "agence"),
  ] });
  them({ id: "gta2cd3tv5", bai: M + "tv-chu-nha", dt: "TP", ten: "Từ vựng: sự cố và chủ nhà", consigne: HON, cau: () => [
    g("Associez chaque problème à une solution.", ["Il y a de l'eau sous l'évier.", "La prise ne marche plus.", "Je n'arrive pas à payer ce mois-ci.", "Le locataire arrive aujourd'hui."], ["faire l'état des lieux", "appeler un plombier", "arroser les plantes", "appeler un électricien", "écrire au propriétaire"], [1, 3, 4, 0]),
    q("L'ascenseur ne marche pas, il est :", "en panne", ["en retard", "en ville"]),
    q("Un problème « urgent » :", "ne peut pas attendre", ["n'est pas grave", "est déjà fini"]),
    q("« Prévenez-moi avant de venir » veut dire :", "Dites-moi quand vous venez.", ["Ne venez pas.", "Venez avec moi."]),
    q("J'ai payé le plombier et le propriétaire m'a rendu l'argent. Il m'a :", "remboursé", ["réparé", "loué"]),
    d("Il y a une ___ d'eau dans la salle de bains. (rò rỉ)", "fuite"),
    d("La fenêtre est ___ , il y a du verre par terre. (bị vỡ)", "cassée|brisée"),
    d("Quand pouvez-vous ___ le chauffage ? (sửa)", "réparer"),
    d("Gardez bien la ___ du plombier. (hoá đơn)", "facture"),
    d("Le ___ a réparé la douche en dix minutes. (thợ ống nước)", "plombier"),
  ] });
  them({ id: "gta2cd3tv6", bai: M + "tv-hang-xom", dt: "TP", ten: "Từ vựng: hàng xóm", consigne: HON, cau: () => [
    g("Associez chaque phrase à une situation.", ["« Excusez-moi, il est minuit et je dors ! »", "« Vous pouvez arroser mes plantes ? »", "« Il y a un colis pour vous. »", "« Vous habitez en face de ma porte ! »"], ["parler à un voisin de palier", "se plaindre du bruit", "payer le loyer", "demander un service", "parler avec la gardienne"], [1, 3, 4, 0]),
    q("J'habite au 2e étage. Mon voisin du 3e est mon voisin :", "du dessus", ["du dessous", "du palier"]),
    q("Vous frappez chez un voisin. Vous dites :", "Excusez-moi de vous déranger.", ["Je me plains de vous.", "Je vous rends service."]),
    q("Il aide toujours les autres. Il aime :", "rendre service", ["faire du bruit", "se plaindre"]),
    q("Les voisins se plaignent ___ musique.", "de la", ["à la", "la"], "Se plaindre de."),
    d("Mes voisins font du ___ toute la nuit, je ne dors pas. (tiếng ồn)", "bruit"),
    d("Il y a une lettre dans ta ___ aux lettres. (hộp)", "boîte"),
    d("L'ascenseur est en panne, je prends l'___ . (cầu thang)", "escalier"),
    d("Peux-tu ___ mon chat pendant les vacances ? (trông hộ)", "garder"),
    d("Je m'___ bien avec tous mes voisins. (hoà thuận)", "entends"),
  ] });
  them({ id: "gta2cd3tv7", bai: M + "tv-phong-rieng", dt: "JR", ten: "Từ vựng: phòng của tôi", consigne: HON, cau: () => [
    g("Associez chaque objet à son utilité.", ["une corbeille", "une lampe de chevet", "des lits superposés", "un bureau"], ["faire ses devoirs", "lire au lit le soir", "jeter des papiers", "regarder par la fenêtre", "dormir à deux dans une petite chambre"], [2, 1, 4, 0]),
    q("Il y a des vêtements partout. Ma chambre est :", "en désordre", ["tranquille", "superposée"]),
    q("Je dors avec mon frère : nous ___ la même chambre.", "partageons", ["rangeons", "frappons"]),
    q("Avant d'entrer dans la chambre de ta sœur, il faut :", "frapper à la porte", ["faire son lit", "éteindre la lampe"]),
    q("« Range ta chambre ! » veut dire :", "Mets tes affaires à leur place !", ["Change de chambre !", "Peins ta chambre !"]),
    d("J'ai mis une ___ de mon chanteur préféré au mur. (áp phích)", "affiche"),
    d("Je voudrais avoir ma ___ chambre. (riêng)", "propre"),
    d("On peut ___ les murs avec des photos. (trang trí)", "décorer"),
    d("Tous les matins, je fais mon ___ . (giường)", "lit"),
    d("Ici, je suis ___ pour lire. (yên tĩnh)", "tranquille"),
  ] });
  them({ id: "gta2cd3tv8", bai: M + "tv-chuyen-nha", dt: "JR", ten: "Từ vựng: chuyển nhà cùng gia đình", consigne: HON, cau: () => [
    g("Associez chaque phrase à un mot.", ["Attention, il y a des verres dedans !", "Aide-moi, je ne peux pas le porter !", "Je n'en veux plus, à la poubelle !", "C'est au 15, rue de la Paix."], ["jeter", "une adresse", "fragile", "un rideau", "lourd"], [2, 4, 0, 1]),
    q("On quitte cet appartement pour une maison. On :", "déménage", ["décore", "partage"]),
    q("Je vais changer ___ en janvier.", "d'école", ["l'école", "de l'école"], "Changer de, không mạo từ."),
    q("Je suis triste de ___ mes amis.", "quitter", ["partir", "m'installer"], "Quitter cần bổ ngữ, partir thì không."),
    q("Au début, c'était difficile. Maintenant, je me suis ___ à ma nouvelle ville.", "habitué", ["installé", "changé"]),
    d("J'ai rempli six ___ de livres. (thùng giấy)", "cartons"),
    d("Le ___ arrive à sept heures pour prendre les meubles. (xe tải)", "camion"),
    d("J'ai ___ mes vieux jouets à ma cousine, elle est contente. (cho, donner)", "donné", "Bổ ngữ đứng sau động từ: không hợp."),
    d("Nous ne pouvons pas tout ___ dans la nouvelle maison. (mang theo)", "emporter"),
    d("Je t'envoie ma nouvelle ___ : viens me voir ! (địa chỉ)", "adresse"),
  ] });
  them({ id: "gta2cd3tv9", bai: M + "tv-quanh-truong", dt: "JR", ten: "Từ vựng: quanh trường học", consigne: HON, cau: () => [
    g("Associez chaque activité à un lieu.", ["acheter des cahiers", "faire de la planche à roulettes", "emprunter un film", "attendre le bus"], ["l'arrêt", "la papeterie", "le passage piéton", "la médiathèque", "le skatepark"], [1, 4, 3, 0]),
    q("Un chemin plus court, c'est :", "un raccourci", ["un carrefour", "un détour"]),
    q("J'habite à deux pas du collège. J'habite :", "tout près", ["très loin", "dans le collège"]),
    q("Les voitures s'arrêtent :", "au feu rouge", ["au gymnase", "à la papeterie"]),
    q("En France, un élève de douze ans va :", "au collège", ["au lycée", "à l'université"]),
    d("On a sport au ___ parce qu'il pleut. (nhà thể thao)", "gymnase"),
    d("Traverse au passage ___ ! (dành cho người đi bộ)", "piéton"),
    d("Ce carrefour est ___ : il y a beaucoup d'accidents. (nguy hiểm)", "dangereux"),
    d("On se ___ devant la grille à midi ? (gặp nhau)", "retrouve"),
    d("À la ___ , j'achète un pain au chocolat. (tiệm bánh mì)", "boulangerie"),
  ] });

  /* ── Ngữ pháp ── */
  let N = M + "np-so-sanh";
  them({ id: "gta2cd3np11", bai: N, ten: "So sánh: chọn dạng đúng", consigne: CHON, cau: () => [
    q("Ma rue est plus calme ___ ta rue.", "que", ["comme", "de"]),
    q("Il y a ___ bruit ici qu'en ville.", "moins de", ["moins", "moins que"]),
    q("Cette boulangerie est ___ que l'autre.", "meilleure", ["mieux", "plus bonne"]),
    q("On dort ___ à la campagne.", "mieux", ["meilleur", "plus bien"]),
    q("J'ai ___ livres que toi.", "autant de", ["aussi", "aussi de"]),
    q("Paul est ___ grand que son père.", "aussi", ["autant", "autant de"]),
    q("Elle travaille ___ moi.", "autant que", ["aussi que", "autant de"]),
    q("Il est plus jeune que :", "moi", ["je", "me"], "Sau que dùng đại từ nhấn mạnh."),
  ] });
  them({ id: "gta2cd3np12", bai: N, ten: "So sánh: điền từ", consigne: ["Complétez avec le mot de comparaison qui convient.", "Điền từ so sánh thích hợp."], cau: () => [
    d("Paris est ___ grand que Lyon : il y a deux millions d'habitants. (hơn)", "plus"),
    d("Le bus est ___ rapide que le métro : il s'arrête partout. (kém)", "moins"),
    d("Mon frère et moi, nous mesurons 1,70 m. Je suis ___ grand que lui.", "aussi"),
    d("J'ai trois tables, tu as trois tables : j'ai ___ de tables que toi.", "autant"),
    d("Ta soupe est bonne, mais la soupe de mamie est ___ . (ngon hơn)", "meilleure"),
    d("Je chante bien, mais ma sœur chante ___ que moi. (hay hơn)", "mieux"),
    d("Les gâteaux d'ici sont ___ que les gâteaux du supermarché. (ngon hơn)", "meilleurs"),
    d("Il y a plus ___ voitures le lundi que le dimanche.", "de"),
  ] });
  them({ id: "gta2cd3np13", bai: N, ten: "So sánh: viết lại câu", consigne: ["Lisez l'information, puis complétez la comparaison.", "Đọc thông tin rồi hoàn thành câu so sánh."], cau: () => [
    d("Le studio : 500 €. Le deux-pièces : 700 €. (cher) → Le studio est ___ que le deux-pièces.", "moins cher"),
    d("Ma chambre : 12 m². Ta chambre : 9 m². (grand) → Ma chambre est ___ que ta chambre.", "plus grande"),
    d("La rue A : très bruyante. La rue B : très bruyante. (bruyant) → La rue A est ___ que la rue B.", "aussi bruyante"),
    d("Le parc : 40 arbres. Le jardin : 15 arbres. (arbres) → Il y a ___ dans le parc que dans le jardin.", "plus d'arbres"),
    d("Léa lit deux livres par mois. Tom lit deux livres par mois. (livres) → Léa lit ___ que Tom.", "autant de livres"),
    d("Le café Rex : bon. Le café Lune : très bon. (bon) → Le café Lune est ___ que le café Rex.", "meilleur"),
    d("Samedi : 10 clients. Dimanche : 4 clients. (clients) → Il y a ___ le dimanche que le samedi.", "moins de clients"),
    d("Jean cuisine bien. Anna cuisine très bien. (bien) → Anna cuisine ___ que Jean.", "mieux"),
  ] });
  them({ id: "gta2cd3np14", bai: N, ten: "Viết: so sánh hai nơi ở", consigne: VIET, cau: () => [
    v("Comparez deux endroits que vous connaissez (deux villes, deux quartiers ou deux logements). Utilisez plus, moins, aussi, autant de, meilleur et mieux. (60 mots minimum)", "Avant, j'habitais à Hanoï et maintenant je vis à Hội An. Hội An est beaucoup plus petite que Hanoï, mais elle est aussi intéressante. Il y a moins de voitures et l'air est meilleur. Je dors mieux parce que ma rue est très calme le soir. À Hanoï, il y avait plus de cinémas et de concerts. Ici, je dépense autant d'argent qu'avant parce que les restaurants sont chers. Finalement, je préfère Hội An."),
  ] });

  N = M + "np-so-sanh-nhat";
  them({ id: "gta2cd3np21", bai: N, ten: "So sánh nhất: chọn dạng đúng", consigne: CHON, cau: () => [
    q("C'est le quartier ___ de la ville.", "le plus calme", ["plus calme", "la plus calme"]),
    q("C'est la plus grande place ___ pays.", "du", ["dans le", "que le"]),
    q("Voilà ___ pizzeria du quartier.", "la meilleure", ["la mieux", "la plus bonne"]),
    q("C'est Linh qui range ___ .", "le mieux", ["la mieux", "la meilleure"], "Với động từ luôn là le."),
    q("Ce sont les rues ___ de la ville.", "les moins chères", ["moins chères", "le moins chères"]),
    q("C'est un des plus beaux ___ de Hué.", "quartiers", ["quartier", "le quartier"], "Un des + số nhiều."),
    q("C'est ici qu'il y a ___ bruit.", "le moins de", ["le moins", "les moins de"]),
    q("Dans la famille, c'est papa qui parle ___ .", "le plus", ["la plus", "plus que"]),
  ] });
  them({ id: "gta2cd3np22", bai: N, ten: "So sánh nhất: điền từ", consigne: ["Complétez les phrases.", "Hoàn thành các câu."], cau: () => [
    d("Le TGV est le train ___ plus rapide de France.", "le"),
    d("C'est la rue ___ moins bruyante du quartier.", "la"),
    d("Ce sont les ___ croissants de la ville ! (ngon nhất)", "meilleurs"),
    d("C'est chez ma grand-mère que je dors le ___ . (ngon nhất)", "mieux"),
    d("C'est le plus vieux café ___ la ville.", "de"),
    d("Voici la ___ photo de mon album : elle est magnifique. (đẹp nhất)", "plus belle|meilleure"),
    d("Le studio à 400 € est le ___ cher des trois : les autres sont à 500 et 600 €.", "moins"),
    d("Quel élève pose le plus ___ questions ?", "de"),
  ] });
  them({ id: "gta2cd3np23", bai: N, ten: "So sánh nhất: viết lại câu", consigne: ["Complétez avec un superlatif. Utilisez le mot entre parenthèses.", "Hoàn thành bằng so sánh nhất. Dùng từ trong ngoặc."], cau: () => [
    d("Aucune ville du pays n'est plus grande. (grand) → C'est ___ ville du pays.", "la plus grande"),
    d("Les autres quartiers sont moins animés. (animé) → C'est le quartier ___ .", "le plus animé"),
    d("Les autres restaurants sont moins bons. (bon) → C'est ___ restaurant de la rue.", "le meilleur"),
    d("Les autres chambres sont plus chères. (cher) → C'est la chambre ___ .", "la moins chère"),
    d("Ses amis dansent moins bien. (bien) → C'est Lucie qui danse ___ .", "le mieux"),
    d("Les autres maisons sont moins vieilles. (vieux) → C'est ___ maison du village.", "la plus vieille"),
    d("Ses collègues travaillent moins. (travailler) → C'est Marc qui travaille ___ .", "le plus"),
    d("Les autres voisins sont moins gentils. (gentil) → Ce sont les voisins ___ .", "les plus gentils"),
  ] });
  them({ id: "gta2cd3np24", bai: N, ten: "Viết: những điều nhất ở nơi tôi sống", consigne: VIET, cau: () => [
    v("Présentez votre ville ou votre quartier à un visiteur : le plus beau lieu, le meilleur restaurant, la rue la plus animée, l'endroit le moins cher. Utilisez au moins cinq superlatifs. (60 mots minimum)", "Bienvenue à Đà Nẵng ! Le plus bel endroit, c'est la plage, surtout à six heures du matin. La rue la plus animée se trouve près du marché, et on y mange les meilleures nouilles de la ville. Le pont du Dragon est le monument le plus célèbre. Pour dormir, le quartier le moins cher est derrière la gare. À mon avis, c'est au printemps qu'on visite le mieux la ville, parce qu'il y a moins de touristes."),
  ] });

  N = M + "np-dai-tu-y";
  them({ id: "gta2cd3np31", bai: N, ten: "Đại từ y: chọn câu đúng", consigne: CHON, cau: () => [
    q("Tu vas à la poste ? Oui, ___ .", "j'y vais", ["je vais y", "je la vais"]),
    q("Tu habites à Lyon ? Non, je ___ .", "n'y habite plus", ["y n'habite plus", "n'habite plus y"]),
    q("Tu es déjà allé en Italie ? Oui, ___ .", "j'y suis allé", ["je suis y allé", "je suis allé y"]),
    q("Ce musée est super, je veux ___ .", "y retourner", ["retourner y", "le retourner"]),
    q("Dépêche-toi ! ___ !", "Vas-y", ["Va-y", "Y va"]),
    q("Ton examen ? ___ tout le temps.", "J'y pense", ["Je le pense", "Je pense y"], "Penser à quelque chose: y."),
    q("Ta mère ? Je pense souvent ___ .", "à elle", ["y", "elle"], "Với người thì không dùng y."),
    q("Dans « On y trouve de tout », « y » peut remplacer :", "au marché", ["du marché", "les marchands"]),
  ] });
  them({ id: "gta2cd3np32", bai: N, ten: "Đại từ y: trả lời câu hỏi", consigne: ["Répondez avec le pronom y.", "Trả lời, dùng đại từ y."], cau: () => [
    d("Vous allez à la piscine ? Oui, nous ___ le samedi. (aller, hiện tại)", "y allons"),
    d("Elle habite chez ses parents ? Oui, elle ___ encore. (habiter, hiện tại)", "y habite"),
    d("Tu es allé au marché ? Oui, j'___ ce matin. (người nói là nam, passé composé)", "y suis allé"),
    d("Ils sont restés à l'hôtel ? Oui, ils ___ trois nuits. (passé composé)", "y sont restés"),
    d("Tu veux aller à la plage ? Oui, je veux ___ demain.", "y aller"),
    d("Vous participez à la fête ? Non, nous n'___ pas. (hiện tại)", "y participons"),
    d("On peut dormir dans le grenier ? Oui, on peut ___ .", "y dormir"),
    d("Tu réfléchis à ma proposition ? Oui, j'___ . (hiện tại)", "y réfléchis"),
  ] });
  them({ id: "gta2cd3np33", bai: N, ten: "Đại từ y: viết lại câu", consigne: ["Remplacez les mots entre crochets par « y ». Récrivez toute la phrase.", "Thay phần trong ngoặc vuông bằng « y ». Viết lại cả câu."], cau: () => [
    d("Je vais [à la bibliothèque] le mardi. → ___", "J'y vais le mardi.|J'y vais le mardi", "", true),
    d("Nous sommes arrivés [à la gare] à midi. → ___", "Nous y sommes arrivés à midi.|Nous y sommes arrivés à midi", "", true),
    d("Elle ne travaille plus [dans ce magasin]. → ___", "Elle n'y travaille plus.|Elle n'y travaille plus", "", true),
    d("Ils vont dîner [au restaurant]. → ___", "Ils vont y dîner.|Ils vont y dîner", "", true),
    d("Allons [au parc] ! → ___", "Allons-y !|Allons-y|Allons-y!", "", true),
    d("Je n'ai pas pensé [à la facture]. → ___", "Je n'y ai pas pensé.|Je n'y ai pas pensé", "", true),
  ] });
  them({ id: "gta2cd3np34", bai: N, ten: "Viết: nơi tôi hay lui tới", consigne: VIET, cau: () => [
    v("Parlez d'un endroit où vous allez souvent : quand vous y allez, avec qui, ce que vous y faites, la dernière fois que vous y êtes allé(e). Utilisez « y » au moins quatre fois. (60 mots minimum)", "Près de chez moi, il y a un petit lac. J'y vais presque tous les soirs avec mon chien. On y rencontre des gens du quartier : certains y font du sport, d'autres y pêchent. Hier, j'y suis resté une heure parce que le ciel était magnifique. J'y ai même vu un héron ! Ma sœur préfère le centre commercial, mais moi, je n'y vais jamais : il y a trop de monde et trop de bruit."),
  ] });

  N = M + "np-qui-ou";
  them({ id: "gta2cd3np41", bai: N, ten: "Qui hay où: chọn", consigne: CHON, cau: () => [
    q("C'est la maison ___ je suis né.", "où", ["qui", "quand"]),
    q("J'ai un voisin ___ joue du piano.", "qui", ["où", "qu'il"]),
    q("Je cherche un appartement ___ a deux chambres.", "qui", ["où", "qu'"], "Qui không bao giờ rút gọn."),
    q("Le jour ___ nous avons déménagé, il pleuvait.", "où", ["quand", "qui"]),
    q("Voilà le parc ___ les enfants jouent.", "où", ["qui", "y"]),
    q("Les gens qui ___ ici sont sympathiques.", "habitent", ["habite", "habiter"], "Động từ chia theo les gens."),
    q("C'est moi qui ___ téléphoné hier.", "ai", ["a", "est"], "Chia theo moi: j'ai."),
    q("C'est une ville où ___ beaucoup de vélos.", "il y a", ["qui a", "y a-t-il"]),
  ] });
  them({ id: "gta2cd3np42", bai: N, ten: "Qui hay où: điền", consigne: ["Complétez avec « qui » ou « où ».", "Điền « qui » hoặc « où »."], cau: () => [
    d("Prenez le bus ___ va au centre-ville.", "qui"), d("C'est un café ___ on mange bien.", "où"), d("La dame ___ parle à Paul est ma tante.", "qui"), d("Je connais une rue ___ il n'y a pas de voitures.", "où"),
    d("L'année ___ je suis arrivé, le métro n'existait pas.", "où"), d("Voici les clés ___ étaient sous le tapis.", "qui"), d("Le magasin ___ vend des vélos est fermé.", "qui"), d("Montre-moi l'endroit ___ tu as perdu ton sac.", "où"),
  ] });
  them({ id: "gta2cd3np43", bai: N, ten: "Nối hai câu bằng qui, où", consigne: ["Faites une seule phrase avec « qui » ou « où ».", "Nối thành một câu với « qui » hoặc « où »."], cau: () => [
    d("J'ai une chambre. Elle donne sur la cour. → J'ai une chambre ___ .", "qui donne sur la cour", "Bỏ elle, thay bằng qui."),
    d("C'est un quartier. J'habite dans ce quartier. → C'est le quartier ___ .", "où j'habite", "Bỏ dans ce quartier, thay bằng où."),
    d("Je connais un homme. Il répare les ordinateurs. → Je connais un homme ___ .", "qui répare les ordinateurs"),
    d("Voilà l'école. Ma sœur travaille dans cette école. → Voilà l'école ___ .", "où ma sœur travaille|où travaille ma sœur"),
    d("Nous avons des voisins. Ils font du bruit. → Nous avons des voisins ___ .", "qui font du bruit"),
    d("C'est un restaurant. On y mange bien. → C'est un restaurant ___ .", "où on mange bien|où l'on mange bien", "Đã có où thì bỏ y."),
  ] });
  them({ id: "gta2cd3np44", bai: N, ten: "Viết: ngôi nhà mơ ước", consigne: VIET, cau: () => [
    v("Décrivez la maison de vos rêves et son quartier. Utilisez « qui » et « où » au moins cinq fois. (60 mots minimum)", "La maison de mes rêves est une petite maison blanche qui se trouve près de la mer. Il y a une grande cuisine où toute la famille peut manger ensemble. Ma chambre a une fenêtre qui donne sur un jardin. C'est un endroit où on entend seulement les oiseaux. J'ai aussi un bureau où je lis et j'écris. Dans le village, il y a une boulangerie qui ouvre à six heures et des voisins qui disent toujours bonjour."),
  ] });

  /* ── Giao tiếp ── */
  const ht = (k, dt, ten, cau) => them({ id: `gta2cd3${k}${dt.toLowerCase()}`, bai: M + "giao-tiep", dt, ten, consigne: ["Lisez le dialogue, puis répondez aux questions.", "Đọc hội thoại rồi trả lời câu hỏi."], van: thoai(k), cau });
  ht("ht1", "TP", "Hội thoại CĐ3, bài 1: đi xem nhà", () => [
    q("Quelle est la pièce la plus agréable ?", "Le séjour", ["La chambre", "La cuisine"]), q("Pourquoi la chambre est-elle calme ?", "Elle donne sur la cour", ["Elle est au dernier étage", "La rue est fermée"]), q("Quel meuble Mme Renaud va-t-elle emporter ?", "L'étagère", ["Le canapé", "Le four"]), q("Combien Tuấn va-t-il payer par mois en tout ?", "740 euros", ["700 euros", "660 euros"], "700 cộng 40 euro phí dịch vụ."), q("Pourquoi Tuấn se décide-t-il si vite ?", "Une autre personne veut voir l'appartement", ["Le prix va augmenter", "Il doit partir demain"]) ]);
  ht("ht2", "TP", "Hội thoại CĐ3, bài 2: nước chảy từ tầng trên", () => [
    q("Où habite Oanh ?", "Sous l'appartement d'Olivier", ["En face d'Olivier", "Au-dessus d'Olivier"]), q("D'où vient l'eau ?", "Du lave-linge", ["De la douche", "Du plafond d'Oanh"]), q("Quelle est la première chose qu'ils font ?", "Ils ferment le robinet", ["Ils appellent un plombier", "Ils boivent un thé"]), q("Qui va payer les réparations ?", "Olivier", ["Oanh", "Le propriétaire"]), q("Qu'est-ce qu'Oanh propose à la fin ?", "De laver le linge chez elle", ["D'aller ensemble à la laverie", "De réparer la machine"]) ]);
  ht("ht3", "JR", "Hội thoại CĐ3, bài 1: xin đổi phòng", () => [
    q("Quel est le problème de la chambre de Quỳnh ?", "Elle est bruyante", ["Elle est trop petite", "Elle est froide"]), q("Pourquoi Quỳnh a-t-elle besoin de calme ?", "Elle prépare des examens", ["Elle joue de la guitare", "Elle est malade"]), q("Selon Hugo, sa chambre est la plus :", "lumineuse", ["grande", "tranquille"], "« La meilleure lumière »."), q("Que veut donner Quỳnh à son frère ?", "Un bureau", ["Un lit", "Une lampe"]), q("Que doit faire Quỳnh d'abord ?", "Parler à Hugo et ranger sa chambre", ["Porter les meubles seule", "Peindre la chambre"]) ]);
  ht("ht4", "JR", "Hội thoại CĐ3, bài 2: bạn mới trong khu", () => [
    q("Quand Đạt est-il arrivé dans le quartier ?", "Samedi", ["Lundi", "Mercredi"]), q("Pourquoi Maëlle ne prend-elle pas le bus ?", "Il est trop lent", ["Il est trop cher", "Il ne passe pas ici"], "Xe buýt chậm hơn vì đi vòng cả khu."), q("Que faut-il pour jouer à la médiathèque ?", "Une carte", ["Un ticket payant", "Un ordinateur"]), q("Où est la crêperie ?", "En face de la poste", ["Dans le parc", "À côté du collège"]), q("Pourquoi Maëlle va-t-elle à la crêperie tous les jours ?", "Sa mère y travaille", ["C'est gratuit", "Elle habite au-dessus"]) ]);
  them({ id: "gta2cd3gt1", bai: M + "giao-tiep", ten: "Mẫu câu: nhà ở và hàng xóm", consigne: ["Choisissez la phrase qui convient à la situation.", "Chọn câu hợp với tình huống."], cau: () => [
    q("Vous téléphonez pour une annonce :", "Bonjour, l'appartement est toujours libre ?", ["Bonjour, l'appartement est encore cassé ?", "Bonjour, vous êtes toujours libre ?"]), q("Vous voulez savoir le prix total :", "Le loyer est de combien, charges comprises ?", ["Combien de pièces y a-t-il ?", "La caution est obligatoire ?"]), q("Vous frappez chez votre voisin :", "Excusez-moi de vous déranger.", ["Ne me dérangez pas.", "Vous me dérangez beaucoup."]), q("Votre douche ne marche plus. Vous dites au propriétaire :", "Pouvez-vous envoyer quelqu'un ?", ["Pouvez-vous prendre une douche ?", "Je vous rends la douche."]),
    q("Vous voulez utiliser la lampe d'un ami :", "Tu peux me prêter ta lampe ?", ["Tu peux me rendre ta lampe ?", "Je peux te prêter ta lampe ?"], "Prêter: cho mượn. Rendre: trả lại."), q("Vous acceptez, mais avec une règle :", "D'accord, mais à une condition.", ["Non, jamais de la vie.", "C'est gratuit pour toi."]), q("Vous proposez une autre idée :", "Et si on y va demain ?", ["Et alors, demain ?", "Hier, on y est allés."]), q("Vous choisissez l'appartement :", "Il me plaît, je le prends.", ["Il me plaît, je la prends.", "Je me plais, je lui prends."]) ] });

  /* ── Ngữ âm ── */
  them({ id: "gta2cd3na1", bai: M + "ngu-am", ten: "Ngữ âm: plus, mieux, ou hay où", consigne: HON, cau: () => [
    q("Dans quelle phrase prononce-t-on le « s » final de « plus » ?", "Il travaille plus.", ["Elle est plus grande.", "Je n'ai plus faim."]), q("Dans « plus agréable », la liaison se prononce :", "[z]", ["[s]", "[t]"]), q("Quels mots se prononcent de la même façon ?", "où, ou", ["mieux, meilleur", "y, a"]), q("Dans « on y va », on entend :", "[n] entre « on » et « y »", ["[z] entre « on » et « y »", "[t] entre « y » et « va »"]), q("« Meilleur » et « meilleure » se prononcent :", "de la même façon", ["avec un [e] final différent", "avec un [z] à la fin"]),
    d("Tu préfères le thé ___ le café ? (ou / où)", "ou", "Thay được bằng ou bien: viết không dấu.", true), d("La ville ___ j'habite est petite. (ou / où)", "où", "Nơi chốn: viết có dấu.", true), d("Il ___ un grand balcon. (a / à)", "a", "Thay được bằng avait: viết không dấu.", true) ] });

  /* ── Đọc hiểu ── */
  const DOC = ["Lisez le texte, puis répondez aux questions.", "Đọc văn bản rồi trả lời câu hỏi."];
  them({ id: "gta2cd3dh1", bai: M + "doc-hieu", ten: "Đọc: phố Lilas đổi thay", consigne: DOC, van: van("d1"), cau: () => [
    q("Il y a dix ans, la rue des Lilas était :", "sale et pleine de voitures", ["calme et verte", "neuve et très chère"]), q("Qui a eu l'idée de fermer la rue aux voitures ?", "Les habitants", ["Les commerçants", "La mairie"]), q("Pourquoi les commerçants n'étaient-ils pas d'accord ?", "Ils pensaient avoir moins de clients", ["Ils voulaient plus d'arbres", "Ils habitaient trop loin"]), q("Vrai ou faux ? Aujourd'hui, les magasins ont moins de clients.", "Faux", ["Vrai"], "« Il y a plus de clients qu'avant. »"),
    q("Qu'est-ce qui a ouvert dans la rue ?", "Une librairie et des cafés", ["Une école et un parc", "Deux librairies"]), q("Quel problème y a-t-il aujourd'hui ?", "Les logements coûtent plus cher", ["Il y a plus de bruit", "L'air est moins bon"]), q("Mme Benali :", "dort mieux qu'avant", ["veut déménager", "ne connaît pas ses voisins"]) ] });
  them({ id: "gta2cd3dh2tp", bai: M + "doc-hieu", dt: "TP", ten: "Đọc: cuộc sống ở ghép", consigne: DOC, van: van("d2tp"), cau: () => [
    q("Pourquoi l'auteur est-il venu à Toulouse ?", "Pour travailler", ["Pour étudier", "Pour rejoindre sa famille"]), q("Dans son studio, il se sentait :", "seul", ["en sécurité", "à l'étroit avec ses amis"], "« Je n'y parlais à personne. »"), q("L'annonce cherchait une personne :", "calme et qui aime la cuisine", ["sportive et qui se lève tôt", "italienne et étudiante"]), q("Vrai ou faux ? Il paie plus cher qu'avant.", "Faux", ["Vrai"], "« Je paie moins qu'avant. »"), q("Sa chambre est :", "petite mais tranquille", ["grande mais bruyante", "la plus belle de l'appartement"]), q("Quel est le plus gros problème ?", "La salle de bains le matin", ["Le ménage", "Le bruit la nuit"]), q("Pourquoi reste-t-il en colocation ?", "Il aime vivre avec les autres", ["Il ne trouve pas d'appartement", "Ses collègues le lui demandent"]) ] });
  them({ id: "gta2cd3dh2jr", bai: M + "doc-hieu", dt: "JR", ten: "Đọc: căn gác mái", consigne: DOC, van: van("d2jr"), cau: () => [
    q("Avant, Nam partageait sa chambre avec :", "Lily", ["ses trois sœurs", "son frère"]), q("Quel était le défaut de Lily ?", "Elle parlait en dormant", ["Elle se levait trop tôt", "Elle jetait ses affaires"]), q("Au début, le grenier était :", "sale et sombre", ["vide et propre", "froid et tout blanc"]), q("Quelle était la condition de sa mère ?", "Nam doit tout nettoyer seul", ["Nam doit partager le grenier", "Nam doit acheter les meubles"]), q("Combien de temps Nam a-t-il travaillé ?", "Deux semaines", ["Dix jours", "Tout l'été"]), q("Vrai ou faux ? De son lit, Nam voit le ciel.", "Vrai", ["Faux"], "« Je vois les étoiles par la petite fenêtre. »"), q("Quel est le problème à la fin ?", "Ses sœurs viennent tout le temps", ["Il fait trop froid", "La fenêtre est cassée"]) ] });

  /* ── Luyện dạng đề: Đọc bài 1, sáu tài liệu ghép với sáu trong tám người ── */
  const GHEP = ["Lisez les six documents. Associez chaque document à la personne qui convient. Attention : il y a huit personnes, mais seulement six documents. Durée conseillée : 7 minutes.", "Đọc sáu tài liệu. Ghép mỗi tài liệu với người phù hợp. Chú ý: có tám người nhưng chỉ có sáu tài liệu. Thời gian nên dùng: 7 phút."];
  const TL = [1, 2, 3, 4, 5, 6].map((i) => `Document ${i}`);
  const tl = (...ds) => ds.map(([ten, chu], i) => `<p><strong>Document ${i + 1} : ${ten}</strong><br />${chu}</p>`).join("");
  them({ id: "gta2cd3doc0", bai: M + "de-doc-1", ten: "Đọc bài 1: tìm chi tiết loại trừ", consigne: CHON, cau: () => [
    q("« Studio, 5e étage sans ascenseur. » Ce logement ne convient pas à :", "une dame qui marche difficilement", ["un étudiant sportif", "une personne qui vit seule"]),
    q("« Animaux non acceptés. » Qui ne peut pas louer ?", "Karim et son chat", ["Lise et son fils", "Paul et son piano"]),
    q("« Ouvert du lundi au vendredi. » C'est un problème pour quelqu'un qui est libre :", "seulement le week-end", ["le mardi matin", "tous les jours"]),
    q("« Gratuit pour les moins de 18 ans. » Qui ne paie pas ?", "Zoé, 16 ans", ["Marc, 18 ans", "Anne, 25 ans"], "Moins de 18 ans: dưới 18, không tính 18."),
    q("« Tout équipé » convient à une personne qui :", "n'a pas de meubles", ["a trop de meubles", "vend ses meubles"]),
    q("« Nocturne le jeudi jusqu'à 22 h » aide les gens qui :", "finissent tard le travail", ["se lèvent tôt", "habitent loin"]),
  ] });
  them({ id: "gta2cd3doc1", bai: M + "de-doc-1", ten: "Đọc bài 1: tìm chỗ ở", consigne: GHEP, van: tl(
    ["Au cœur de la ville", "Studio meublé et tout équipé, 4e étage avec ascenseur. 520 € charges comprises. Libre tout de suite. Une personne seulement."],
    ["Maison à la campagne", "Quatre chambres, grand jardin fermé, à 200 mètres de l'école du village. Animaux bienvenus. Pas de transports en commun."],
    ["Colocation", "Trois musiciens cherchent un quatrième colocataire. On joue tous les soirs ! Chambre de 11 m², 350 €."],
    ["Résidence Les Tilleuls", "Appartements au rez-de-chaussée pour personnes de plus de 65 ans. Infirmière sur place, repas possibles."],
    ["Chambre chez l'habitant", "Dame seule propose une chambre gratuite contre un peu d'aide : courses et ménage, cinq heures par semaine."],
    ["Appartement de vacances", "Deux chambres face à la mer. Location à la semaine, de juin à septembre. Quatre personnes maximum."]),
  cau: () => [
    g("Associez chaque document à une personne.", TL, ["Lina veut étudier dans le calme et se couche à vingt et une heures.", "Rémi commence un nouveau travail demain. Il est seul et n'a pas de meubles.", "Les Garnier ont trois enfants, un chien et une voiture.", "Yves, 72 ans, ne peut plus monter les escaliers et ne veut plus cuisiner.", "Sofia et son mari cherchent une location pour dix jours en février.", "Malik joue de la batterie et cherche une chambre pas chère.", "Chloé n'a pas d'argent pour un loyer, mais elle aime rendre service.", "Un couple et ses deux filles veulent se baigner en juillet."], [1, 2, 5, 3, 6, 7]) ] });
  them({ id: "gta2cd3doc2tp", bai: M + "de-doc-1", dt: "TP", ten: "Đọc bài 1: dịch vụ trong khu phố", consigne: GHEP, van: tl(
    ["Clic-Réparation", "Votre ordinateur ou votre téléphone est en panne ? Nous le réparons en une heure. Fermé le lundi."],
    ["Laverie du Pont", "Six machines, savon compris. Ouvert tous les jours de 6 h à 23 h. Paiement par carte."],
    ["Les Voisins Solidaires", "Nous cherchons des personnes libres le samedi matin pour faire les courses des habitants âgés."],
    ["Dépôt Malin", "Ne jetez plus vos meubles ! Nous venons les chercher chez vous et nous les vendons pour vous."],
    ["Atelier Bricolage", "Apprenez à peindre un mur ou à changer une prise. Cours pour débutants, le mercredi à 19 h."],
    ["Taxi-Chats", "Vous partez en vacances ? Nous venons chez vous deux fois par jour pour nourrir vos animaux."]),
  cau: () => [
    g("Associez chaque document à une personne.", TL, ["Mme Leroy déménage dans un studio : son armoire et son lit sont trop grands.", "Bastien veut refaire sa chambre lui-même, mais il ne sait pas comment.", "Aïcha ne travaille pas le week-end et voudrait aider les gens de son quartier.", "Omar voudrait acheter un petit chien.", "L'écran d'Émilie est cassé et elle a une réunion en ligne cet après-midi.", "Thu part dix jours au Portugal, mais son chat reste à la maison.", "Denis cherche un plombier pour sa douche.", "Le lave-linge de Kevin ne marche plus et il finit le travail à 21 h."], [4, 7, 2, 0, 1, 5]) ] });
  them({ id: "gta2cd3doc2jr", bai: M + "de-doc-1", dt: "JR", ten: "Đọc bài 1: hoạt động quanh trường", consigne: GHEP, van: tl(
    ["Médiathèque Prévert", "Aide aux devoirs avec des étudiants, tous les soirs de 17 h à 18 h 30. Gratuit avec la carte."],
    ["Skatepark des Quais", "Cours pour débutants le samedi. Casque et planche prêtés. À partir de 10 ans."],
    ["Le Vélo Rouge", "On répare ton vélo avec toi ! Apporte-le le mercredi après-midi, nous avons les outils."],
    ["Théâtre de poche", "Tu es timide ? Viens jouer avec nous ! Groupe de dix élèves, le vendredi à 18 h."],
    ["Bourse aux livres", "Vends tes vieux livres et tes BD dimanche, dans la cour du collège. Table gratuite."],
    ["Refuge des Quatre Pattes", "Nos chiens ont besoin de promenades ! Pour les 12 ans et plus, avec un parent."]),
  cau: () => [
    g("Associez chaque document à une personne.", TL, ["Lucas n'ose pas parler devant les autres et voudrait changer.", "Emma veut acheter un ordinateur neuf.", "Hà a trop de bandes dessinées dans sa chambre et cherche un peu d'argent.", "Noé ne comprend pas ses exercices de maths.", "Inès, 13 ans, adore les animaux, et son père aussi.", "Tim, 8 ans, veut faire du skate avec son grand frère.", "La roue de Jules est cassée et il veut apprendre à la réparer.", "Sarah, 12 ans, veut essayer un nouveau sport, mais elle n'a pas de matériel."], [3, 7, 6, 0, 2, 4]) ] });

  /* ── Luyện dạng đề: Nói phần 3 ── */
  them({ id: "gta2cd3noi1", bai: M + "de-noi-3", ten: "Nói phần 3: phản ứng và thương lượng", consigne: ["Choisissez la meilleure réaction.", "Chọn phản ứng phù hợp nhất."], cau: () => [
    q("« Désolé, la chambre n'est pas libre avant le 15. » Vous répondez :", "Et si je viens le 15 au matin ?", ["D'accord, au revoir.", "La chambre est jolie."], "Bị từ chối thì đưa ra đề nghị khác."),
    q("Vous n'avez pas compris. Vous dites à l'examinateur :", "Pardon, vous pouvez répéter ?", ["Je ne sais rien.", "Répète !"]),
    q("« Non, pas de fête le soir ! » Vous proposez :", "Et l'après-midi, c'est possible ?", ["Vous n'êtes pas gentil.", "Oui, le soir à vingt heures."]),
    q("Vous voulez vérifier un rendez-vous :", "Donc, c'est jeudi à dix heures, c'est ça ?", ["Quel jour sommes-nous ?", "Je n'aime pas le jeudi."]),
    q("Comment commencez-vous avec un propriétaire ?", "Bonjour monsieur, je viens pour l'annonce.", ["Salut, tu loues combien ?", "Donnez-moi l'appartement."]),
    q("« Le loyer est de 600 euros. » Quelle réaction fait avancer la conversation ?", "C'est un peu cher pour moi. Les charges sont comprises ?", ["Ah.", "J'ai une sœur à Lyon."]),
  ] });
  const NOI = ["Lisez la situation. Écoutez dans votre tête la phrase de l'examinateur, puis enregistrez votre réponse : deux ou trois phrases par tour.", "Đọc tình huống. Tưởng tượng giám khảo nói câu đã cho rồi ghi âm câu trả lời: mỗi lượt hai hoặc ba câu."];
  const noi = (id, dt, ten, the, ds) => them({ id, bai: M + "de-noi-3", dt, ten, consigne: NOI, ghiAm: true, van: `<p>${the}</p>`, cau: () => ds.map(([h, m]) => v(h, m)) });
  noi("gta2cd3noi2tp", "TP", "Nói phần 3: thuê phòng", "<strong>Situation.</strong> Vous cherchez une chambre près de votre travail. Vous rencontrez le propriétaire. Vous posez des questions sur le prix, les meubles et les règles, puis vous fixez une date. L'examinateur joue le rôle du propriétaire.", [
    ["1. « Bonjour, vous venez pour la chambre ? » Saluez, présentez-vous et dites pourquoi vous cherchez une chambre.", "Bonjour monsieur ! Oui, je viens pour la chambre. Je m'appelle Hạnh et je travaille à l'hôpital, à deux pas d'ici. Mon appartement est trop loin et je me lève à cinq heures."],
    ["2. « Elle fait douze mètres carrés et elle donne sur la cour. » Réagissez et posez deux questions (loyer, meubles).", "Très bien, elle doit être calme ! Le loyer est de combien, charges comprises ? Et est-ce qu'elle est meublée ? Je n'ai pas de lit."],
    ["3. « C'est 480 euros. Et les visites sont interdites après vingt et une heures. » Dites ce qui vous pose un problème et proposez une solution.", "Ah, vingt et une heures, c'est un peu tôt. Ma sœur vient me voir une fois par mois. Et si je vous préviens une semaine avant ? Elle est très discrète."],
    ["4. « Bon, d'accord. Vous la prenez ? » Donnez votre réponse, fixez une date et remerciez.", "Oui, elle me plaît beaucoup, je la prends. Est-ce que je peux m'installer samedi matin, vers dix heures ? Merci beaucoup, monsieur, et à samedi !"],
  ]);
  noi("gta2cd3noi2jr", "JR", "Nói phần 3: mượn đồ của bạn", "<strong>Situation.</strong> Samedi, tu fais du camping avec ta famille, mais tu n'as pas de sac de couchage. Tu demandes à un ami de te prêter son sac. Il hésite. Vous trouvez une solution. L'examinateur joue le rôle de l'ami.", [
    ["1. « Salut ! Ça va ? » Salue ton ami et explique ta situation.", "Salut ! Ça va bien, merci. Écoute, j'ai un petit problème. Samedi, je fais du camping avec mes parents et je n'ai pas de sac de couchage."],
    ["2. « Ah, c'est dommage... » Demande-lui de te prêter son sac. Dis pour combien de temps.", "Est-ce que tu peux me prêter ton sac, s'il te plaît ? C'est seulement pour deux nuits. Je te le rends lundi, à l'école."],
    ["3. « Il est tout neuf et la dernière fois, tu as perdu mon livre ! » Excuse-toi et rassure ton ami.", "C'est vrai, je suis désolé pour ton livre. Mais cette fois, je vais faire très attention. Je ne vais pas manger dans la tente et ma mère va le laver après."],
    ["4. « Je ne sais pas... » Propose quelque chose en échange et termine la conversation.", "Et si je te prête mon jeu vidéo pendant le week-end ? Comme ça, tu ne t'ennuies pas ! Super, merci beaucoup ! Je passe chez toi vendredi à dix-huit heures. À vendredi !"],
  ]);
  noi("gta2cd3noi3tp", "TP", "Nói phần 3: gặp hàng xóm", "<strong>Situation.</strong> Vous organisez une fête chez vous samedi soir. Vous parlez à votre voisine du dessous. Elle a un bébé et elle est inquiète. Vous trouvez une solution ensemble. L'examinateur joue le rôle de la voisine.", [
    ["1. « Bonsoir... Oui ? » Excusez-vous de déranger, présentez-vous et dites pourquoi vous venez.", "Bonsoir madame, excusez-moi de vous déranger. Je suis votre voisin du dessus. Samedi, c'est mon anniversaire et j'organise une petite fête, alors je voulais vous prévenir."],
    ["2. « Une fête ? Mais mon bébé dort à vingt heures ! » Montrez que vous comprenez et donnez des détails.", "Je comprends, ce n'est pas facile avec un bébé. Nous allons être dix personnes seulement. On va surtout manger et discuter, on ne va pas danser."],
    ["3. « Et la musique ? La dernière fois, c'était terrible ! » Excusez-vous et proposez une solution.", "Je suis vraiment désolé pour la dernière fois. Et si on arrête la musique à vingt et une heures ? On peut aussi fermer les fenêtres et aller dans la pièce qui est loin de votre chambre."],
    ["4. « Bon... Si c'est comme ça, d'accord. » Remerciez, donnez votre numéro et faites une proposition gentille.", "Merci beaucoup, c'est très gentil ! Voici mon numéro : s'il y a trop de bruit, appelez-moi. Et vous pouvez monter manger une part de gâteau à dix-huit heures !"],
  ]);
  noi("gta2cd3noi3jr", "JR", "Nói phần 3: đổi phòng", "<strong>Situation.</strong> Vous venez de déménager. Ta sœur a la plus grande chambre et toi, la plus petite. Tu voudrais changer. Vous discutez et vous trouvez une solution. L'examinateur joue le rôle de la sœur.", [
    ["1. « Tu voulais me parler ? » Explique à ta sœur ce que tu veux.", "Oui, c'est pour les chambres. Je voudrais changer de chambre avec toi. Ma chambre est trop petite, je n'ai pas de place pour mon bureau."],
    ["2. « Mais moi, j'adore ma chambre ! » Compare les deux chambres et donne un avantage de ta chambre.", "Je sais, elle est plus grande et plus claire. Mais ma chambre est plus calme et elle est à côté de la salle de bains. Le matin, tu y vas la première !"],
    ["3. « Et tous mes meubles ? C'est trop de travail. » Rassure-la et propose ton aide.", "Ne t'inquiète pas, je porte tout avec papa samedi matin. Toi, tu ne fais rien ! Et je peux aussi peindre les murs de la couleur que tu veux."],
    ["4. « Je ne suis pas sûre... » Propose un essai et termine la conversation.", "Et si on essaie pendant un mois ? Si tu n'es pas contente, on change encore. D'accord ? Génial, tu es la meilleure sœur du monde ! On commence samedi."],
  ]);

  /* ── Kiểm tra cuối chủ đề: 24 câu máy chấm + 1 bài viết ── */
  const MAIL = "<p>Salut Inès,</p><p>Ça y est, j'ai déménagé ! J'habite maintenant à Montreuil, dans un immeuble qui a cent ans. Mon appartement est plus petit que l'ancien, mais il est beaucoup plus clair. Le séjour donne sur un jardin où les voisins cultivent des légumes. J'y descends tous les dimanches pour les aider.</p><p>Le quartier est très animé. Il y a un marché, une bibliothèque et la meilleure boulangerie de la ville, juste en bas de chez moi ! Le seul problème, c'est l'ascenseur : il est en panne depuis lundi et j'habite au sixième étage...</p><p>Mon voisin du dessous, M. Fabre, est adorable. Le jour où je suis arrivé, il m'a aidé à porter mes cartons. Il a pourtant soixante-dix ans !</p><p>Je cherche encore quelques meubles d'occasion, surtout une table. Est-ce que tu as toujours la table bleue qui était dans ta cuisine ? Je peux venir la chercher en voiture.</p><p>Bises,<br />Khôi</p>";
  them({ id: "gta2cd3kt", bai: M + "kiem-tra", ten: "Kiểm tra cuối Chủ đề 3: Chez moi et en ville", consigne: ["Répondez à toutes les questions. Pour la partie lecture, lisez le message de Khôi.", "Trả lời mọi câu hỏi. Ở phần đọc, đọc tin nhắn của Khôi."], van: MAIL, cau: () => [
    q("Vocabulaire. Il y a déjà un lit et une table : le studio est :", "meublé", ["animé", "rangé"]), q("Vocabulaire. Pour emprunter des livres, je vais à la :", "bibliothèque", ["librairie", "mairie"]), q("Vocabulaire. Les vélos roulent sur la piste :", "cyclable", ["piétonne", "propre"]), q("Vocabulaire. L'ascenseur ne marche plus, il est :", "en panne", ["en désordre", "d'occasion"]),
    d("Vocabulaire. Il y a trop de voitures, la rue est très ___ . (ồn ào)", "bruyante"), d("Vocabulaire. J'ai fait la ___ pendant une heure à la poste. (xếp hàng)", "queue"), d("Vocabulaire. Mes livres sont sur une ___ . (cái kệ)", "étagère"), d("Vocabulaire. J'habite dans un ___ calme. (khu phố)", "quartier"),
    q("Grammaire. Il y a ___ arbres qu'avant.", "plus d'", ["plus", "plus que"]), q("Grammaire. C'est la ___ pizza de la ville.", "meilleure", ["mieux", "plus bonne"]), q("Grammaire. Le marché ? ___ hier.", "J'y suis allé", ["Je suis y allé", "J'y ai allé"]), q("Grammaire. J'ai une amie ___ habite à Nice.", "qui", ["où", "qu'"]),
    d("Grammaire. Je dors ___ ici qu'en ville : c'est calme. (ngon hơn)", "mieux"), d("Grammaire. C'est le plus vieux pont ___ la ville.", "de"), d("Grammaire. Le parc ? Nous ___ le dimanche. (y + aller, hiện tại)", "y allons"), d("Grammaire. Voici la rue ___ j'ai grandi.", "où"), d("Grammaire. Elle a deux chats et moi aussi : j'ai ___ de chats qu'elle.", "autant"), d("Grammaire. C'est la chambre ___ plus claire de la maison.", "la"),
    q("Lecture. Le nouvel appartement de Khôi est :", "plus clair que l'ancien", ["plus grand que l'ancien", "moins vieux que l'ancien"]), q("Lecture. Que fait Khôi le dimanche ?", "Il aide au jardin", ["Il va au marché", "Il déménage des cartons"]), q("Lecture. Où est la boulangerie ?", "Au pied de son immeuble", ["Près de la bibliothèque", "Au sixième étage"]), q("Lecture. Quel est le problème de Khôi ?", "Il doit monter à pied", ["Son voisin fait du bruit", "Le quartier est trop calme"], "Thang máy hỏng, Khôi ở tầng sáu."), q("Lecture. M. Fabre :", "a aidé Khôi à s'installer", ["est le propriétaire", "habite au-dessus"]), q("Lecture. Khôi demande à Inès :", "une table", ["une voiture", "des cartons"]),
    v("Écriture. Vous avez changé de logement. Vous écrivez à un ami : vous décrivez votre nouveau logement et le quartier, vous comparez avec avant et vous l'invitez. (60 mots minimum)", "Salut Marc ! J'ai enfin déménagé ! Mon nouvel appartement est plus grand que l'ancien et il y a un balcon où je prends mon café le matin. Le quartier est moins animé, mais je dors beaucoup mieux. Il y a un parc à deux minutes et j'y cours tous les soirs. Mes voisins sont très gentils. Est-ce que tu veux venir dîner samedi prochain ? Tu peux dormir ici, le canapé est confortable. Bises, Mai"),
  ] });
};
