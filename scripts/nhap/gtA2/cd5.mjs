/* Bài tập Chủ đề 5 Giáo trình A2: Voyages. Hội thoại và bài đọc lấy thẳng từ
 * src/content/giaoTrinh/a2/docCd5KyNang.js, đừng chép lại ở đây.
 * Bài luyện Nghe 1 cho đọc lời thông báo bằng chữ (chưa có file âm thanh), như bài Nghe 4 ở Chủ đề 1. */
import { HOI_THOAI, BAI_DOC } from "../../../src/content/giaoTrinh/a2/docCd5KyNang.js";

const CHON = ["Choisissez la bonne réponse.", "Chọn câu trả lời đúng."];
const HON = ["Répondez aux questions et complétez les phrases.", "Trả lời câu hỏi và điền vào chỗ trống."];
const VIET = ["Écrivez un petit texte. Relisez-vous avant d'envoyer.", "Viết một đoạn ngắn. Đọc lại trước khi gửi."];
const van = (k) => BAI_DOC[k].van.map((p) => `<p>${p}</p>`).join("");
const thoai = (k) => HOI_THOAI[k].luot.map((l) => `<p><strong>${l.ai} :</strong> ${l.fr}</p>`).join("");
const loa = (...ds) => ds.map((x, i) => `<p><strong>Annonce ${i + 1}.</strong> « ${x} »</p>`).join("");

export default ({ them, q, d, v, g }) => {
  const M = "a2-cd5-";
  /* ── Từ vựng ── */
  them({ id: "gta2cd5tv1", bai: M + "tv-phuong-tien", ten: "Từ vựng: phương tiện đi lại", consigne: HON, cau: () => [
    g("Où est-ce qu'on prend chaque moyen de transport ?", ["un avion", "un train", "un bateau", "un bus"], ["dans un port", "à l'aéroport", "à la bibliothèque", "à la gare", "à un arrêt dans la rue"], [1, 3, 0, 4]),
    q("Je ne change pas de train entre Paris et Nice. Mon train est :", "direct", ["en panne", "complet"]),
    q("Le contraire de « monter dans le bus » est :", "descendre du bus", ["entrer dans le bus", "attendre le bus"]),
    q("L'avion quitte le sol : il", "décolle", ["atterrit", "descend"]),
    q("Je vais au travail ___ vélo.", "à", ["en", "dans"], "Phương tiện mình tự đạp, tự cưỡi: à."),
    d("Le train pour Lyon part du ___ numéro quatre. (sân ga)", "quai"),
    d("Nous avons une ___ à Lyon : nous changeons de train. (chuyến nối tiếp)", "correspondance"),
    d("Le ___ entre Hanoï et Ninh Bình dure deux heures. (quãng đường, chuyến đi)", "trajet|voyage"),
    d("Entre les deux villes, je voyage en ___ parce que c'est moins cher que le train. (xe khách đường dài)", "car|autocar"),
    d("Pour une fois, le bus n'est pas en retard : il est à l'___ .", "heure"),
  ] });
  them({ id: "gta2cd5tv2", bai: M + "tv-dat-ve", ten: "Từ vựng: đặt vé", consigne: HON, cau: () => [
    g("Associez chaque phrase à sa suite logique.", ["Je pars lundi et je ne reviens pas.", "Je pars lundi et je rentre jeudi.", "Je ne peux plus partir.", "J'aime regarder le paysage."], ["Je prends un aller-retour.", "Je voudrais une place côté fenêtre.", "Je descends au prochain arrêt.", "J'achète un aller simple.", "J'annule mon billet."], [3, 0, 4, 1]),
    q("Il n'y a plus de place dans ce train. Il est :", "complet", ["disponible", "direct"]),
    q("Sur mon billet, je lis « voiture 8, place 21 ». La voiture, c'est :", "une partie du train", ["un taxi", "un parking"]),
    q("Les étudiants paient moins cher. Ils ont un :", "tarif réduit", ["aller simple", "départ"]),
    q("Une personne qui voyage dans un avion est :", "un passager", ["un guichet", "un agent"]),
    d("J'ai ___ deux places pour samedi. (đặt trước)", "réservé"),
    d("N'oublie pas ton ___ de train ! (vé)", "billet"),
    d("Il reste trois places ___ dans la voiture douze. (còn trống)", "disponibles|libres"),
    d("Je voudrais ___ mon billet : je pars mardi et pas lundi. (đổi)", "changer|échanger"),
    d("À l'___ , un taxi nous attendait devant la gare. (lúc đến nơi)", "arrivée"),
  ] });
  them({ id: "gta2cd5tv3", bai: M + "tv-thoi-tiet", ten: "Từ vựng: thời tiết", consigne: HON, cau: () => [
    g("Associez chaque temps à une phrase.", ["Il neige.", "Il pleut.", "Il y a du soleil.", "Il y a du brouillard."], ["Mets tes lunettes de soleil !", "On ne voit rien sur la route.", "Prends ton parapluie !", "La mer est chaude.", "Tout est blanc dehors."], [4, 2, 0, 1]),
    q("Il ___ beau aujourd'hui.", "fait", ["est", "a"]),
    q("Il ___ du vent sur la côte.", "y a", ["fait", "est"]),
    q("Il n'a pas de manteau en hiver : il ___ froid.", "a", ["fait", "est"], "Người thấy lạnh: avoir froid."),
    q("« Il fait doux » veut dire :", "Il ne fait ni chaud ni froid.", ["Il fait très chaud.", "Il va neiger."]),
    d("Tu as regardé la ___ pour demain ? (dự báo thời tiết)", "météo"),
    d("Il fait trente ___ à l'ombre ! (độ)", "degrés"),
    d("Un ___ a éclaté cette nuit et le bruit m'a réveillé. (cơn giông)", "orage"),
    d("Il y a de gros ___ gris dans le ciel. (mây)", "nuages"),
    d("Le printemps est ma ___ préférée. (mùa)", "saison"),
  ] });
  them({ id: "gta2cd5tv4", bai: M + "tv-thien-nhien", ten: "Từ vựng: cảnh thiên nhiên", consigne: HON, cau: () => [
    g("Associez chaque lieu à sa description.", ["une île", "une forêt", "un sommet", "une rizière"], ["un endroit avec beaucoup d'arbres", "le point le plus haut d'une montagne", "une rue très animée", "une terre avec de l'eau tout autour", "un champ où on cultive le riz"], [3, 0, 1, 4]),
    q("Une colline est ___ qu'une montagne.", "moins haute", ["plus haute", "aussi haute"]),
    q("Les enfants jouent ___ la plage.", "sur", ["dans", "en"]),
    q("Pour marcher en forêt, il faut rester sur :", "le sentier", ["le lac", "la vue"]),
    q("On met ses pieds dans le ___ blanc de la plage.", "sable", ["sommet", "nuage"]),
    d("Les ___ du nord sont magnifiques : des montagnes, des rizières... (phong cảnh)", "paysages"),
    d("On peut nager dans le ___ , l'eau est propre. (hồ)", "lac"),
    d("Une petite ___ traverse le village. (sông nhỏ)", "rivière"),
    d("De ma chambre, j'ai une belle ___ sur la mer. (tầm nhìn)", "vue"),
    d("Le village est au fond d'une ___ , entre deux montagnes. (thung lũng)", "vallée"),
  ] });
  them({ id: "gta2cd5tv5", bai: M + "tv-truc-trac", ten: "Từ vựng: trục trặc khi đi", consigne: HON, cau: () => [
    g("Associez chaque problème à une solution.", ["J'ai raté mon train.", "On m'a volé mon sac.", "J'ai perdu mes gants dans le métro.", "La voiture est tombée en panne."], ["Appelle un garage.", "Va au commissariat.", "Regarde la météo.", "Prends le suivant.", "Demande aux objets trouvés."], [3, 1, 4, 0]),
    q("Les employés du métro ne travaillent pas aujourd'hui. C'est :", "une grève", ["une panne", "une correspondance"]),
    q("Le vol de dix heures ne part pas aujourd'hui. Il est :", "annulé", ["direct", "à l'heure"]),
    q("Il y a trop de voitures sur la route. Il y a :", "des embouteillages", ["des bagages", "des trajets"]),
    q("« Je me suis perdu » veut dire :", "Je ne trouvais plus mon chemin.", ["Je ne trouvais plus mon sac.", "Je suis arrivé en retard."]),
    d("Le train a un ___ de vingt minutes. (sự chậm trễ)", "retard"),
    d("J'ai ___ mon passeport : je ne le trouve plus. (làm mất)", "perdu"),
    d("Mes ___ ne sont pas arrivés avec l'avion. (hành lý)", "bagages"),
    d("Un car ___ le train aujourd'hui. (thay thế, hiện tại)", "remplace"),
    d("___ , l'hôtel était complet et nous avons dormi dans la voiture. (đáng tiếc là)", "Malheureusement"),
  ] });
  them({ id: "gta2cd5tv6", bai: M + "tv-khach-san", dt: "TP", ten: "Từ vựng: ở khách sạn", consigne: HON, cau: () => [
    g("Que dites-vous dans chaque situation ?", ["Vous arrivez à l'hôtel.", "Vous avez trop chaud.", "Il n'y a rien pour s'essuyer.", "Vous partez."], ["Il manque des serviettes.", "Je voudrais régler la note.", "La climatisation ne marche pas.", "Le train est complet.", "J'ai une réservation au nom de Lê."], [4, 2, 0, 1]),
    q("Pour deux personnes, on réserve une chambre :", "double", ["simple", "comprise"]),
    q("« Petit déjeuner compris » veut dire :", "Il est dans le prix.", ["Il coûte plus cher.", "Il n'y en a pas."]),
    q("Il faut libérer la chambre avant onze heures. À onze heures, vous devez :", "être parti", ["être arrivé", "avoir réservé"]),
    q("La clé se trouve :", "à la réception", ["dans l'oreiller", "sur la note"]),
    d("C'est quatre-vingts euros la ___ , petit déjeuner compris. (đêm)", "nuit"),
    d("Je peux avoir un deuxième ___ pour ma tête ? (gối)", "oreiller"),
    d("Il y a un ___ de dix euros pour le parking. (khoản phụ thu)", "supplément"),
    d("Une ___ de jeunesse est moins chère qu'un hôtel. (nhà nghỉ)", "auberge"),
    d("Bon ___ dans notre hôtel ! (kỳ lưu trú)", "séjour"),
  ] });
  them({ id: "gta2cd5tv7", bai: M + "tv-tu-tuc", dt: "TP", ten: "Từ vựng: du lịch tự túc", consigne: HON, cau: () => [
    g("Associez chaque objet à son utilité.", ["une carte", "un permis de conduire", "une assurance", "un sac à dos"], ["louer une voiture", "payer le médecin à l'étranger", "trouver son chemin", "porter ses affaires", "réserver une table"], [2, 0, 1, 3]),
    q("Je n'ai pas de scooter, alors j'en ___ un pour la journée.", "loue", ["vends", "visite"]),
    q("La liste des villes et des routes de mon voyage, c'est :", "mon itinéraire", ["mon visa", "mon habitant"]),
    q("En novembre, il y a peu de touristes et c'est moins cher. C'est :", "hors saison", ["à l'heure", "à l'étranger"]),
    q("Je vais voir ma tante à Bordeaux. Je :", "rends visite à ma tante", ["visite ma tante", "découvre ma tante"], "Visiter dùng cho nơi chốn, với người dùng rendre visite à."),
    d("Pour entrer dans ce pays, il faut un ___ dans son passeport. (thị thực)", "visa"),
    d("La première ___ de notre voyage est Ninh Bình. (chặng dừng)", "étape"),
    d("Elle travaille à l'___ , en Allemagne. (nước ngoài)", "étranger"),
    d("Le ___ nous a montré la vieille ville en français. (hướng dẫn viên)", "guide"),
    d("Nous avons ___ un petit marché incroyable. (khám phá ra)", "découvert"),
  ] });
  them({ id: "gta2cd5tv8", bai: M + "tv-gia-dinh-di", dt: "JR", ten: "Từ vựng: chuyến đi cùng gia đình", consigne: HON, cau: () => [
    g("À quoi sert chaque objet ?", ["une tente", "un maillot de bain", "une crème solaire", "une carte postale"], ["pour dormir au camping", "pour laver la voiture", "pour écrire à ses grands-parents", "pour nager", "pour protéger sa peau du soleil"], [0, 3, 4, 2]),
    q("La veille du départ, c'est :", "le jour avant le départ", ["le jour du départ", "le jour après le départ"]),
    q("« J'ai mal au cœur en voiture » veut dire :", "J'ai envie de vomir.", ["Je suis amoureux.", "J'ai mal au dos."], "Avoir mal au cœur: buồn nôn, say xe."),
    q("Sur l'autoroute, on s'arrête :", "à l'aire de repos", ["au château de sable", "sur la banquette arrière"]),
    q("Il n'a rien à faire. Il :", "s'ennuie", ["se baigne", "s'amuse"]),
    d("Je fais ma ___ : je mets mes vêtements dedans. (vali)", "valise"),
    d("On s'est ___ dans la mer toute la journée. (tắm biển, nhiều người)", "baignés|baignées"),
    d("J'ai acheté un petit ___ de Paris pour Emma. (đồ lưu niệm)", "souvenir"),
    d("Papa n'arrive pas à monter la ___ . (lều)", "tente"),
    d("Le ___ est à côté d'une rivière. On y dort dehors. (khu cắm trại)", "camping"),
  ] });
  them({ id: "gta2cd5tv9", bai: M + "tv-da-ngoai", dt: "JR", ten: "Từ vựng: dã ngoại cùng trường", consigne: HON, cau: () => [
    g("Associez chaque objet à une situation.", ["une gourde", "des bottes", "une casquette", "une autorisation"], ["Il y a de la boue.", "Les parents doivent signer.", "Tu as soif.", "Tu as sommeil.", "Il y a trop de soleil."], [2, 0, 4, 1]),
    q("On mange dehors, assis dans l'herbe. C'est :", "un pique-nique", ["une visite guidée", "un rendez-vous"]),
    q("« Restez ensemble » veut dire :", "Ne quittez pas le groupe.", ["Restez assis.", "Rentrez chez vous."]),
    q("« Nous sommes de retour à dix-sept heures » veut dire :", "Nous revenons à 17 h.", ["Nous partons à 17 h.", "Nous mangeons à 17 h."]),
    q("Un adulte qui vient avec la classe est un :", "accompagnateur", ["élève", "château"]),
    d("La ___ scolaire est jeudi : nous allons au musée. (buổi dã ngoại)", "sortie"),
    d("Notre ___ a visité la ferme en premier. (nhóm)", "groupe"),
    d("La visite ___ dure une heure : une dame nous explique tout. (có hướng dẫn)", "guidée"),
    d("À la ___ , nous avons donné à manger aux lapins. (trang trại)", "ferme"),
    d("Le ___ est à sept heures devant le collège. (giờ tập trung)", "rendez-vous"),
  ] });

  /* ── Ngữ pháp ── */
  let N = M + "np-futur-simple";
  them({ id: "gta2cd5np11", bai: N, ten: "Futur simple: chọn dạng đúng", consigne: CHON, cau: () => [
    q("Demain, nous ___ le musée.", "visiterons", ["visiteront", "visitions"]),
    q("Demain, mes amis ___ à midi.", "arriveront", ["arriverons", "arrivaient"], "Ils: -ont."),
    q("Je ___ le train de huit heures.", "prendrai", ["prenderai", "prendai"], "Đuôi -re bỏ e: prendr-."),
    q("La semaine prochaine, tu ___ une carte à ta grand-mère.", "écriras", ["écrira", "écrivais"]),
    q("On ___ tôt pour voir le soleil.", "se lèvera", ["se levera", "se lèverons"]),
    q("Dans « Il voyageait seul », le verbe est :", "à l'imparfait", ["au futur simple", "au présent"], "Không có r trước đuôi."),
    q("Quelle phrase parle du futur ?", "Le car partira à six heures.", ["Le car est parti à six heures.", "Le car partait à six heures."]),
    q("Vous ___ ici, s'il vous plaît, et le guide viendra.", "attendrez", ["attendiez", "attenderez"]),
  ] });
  them({ id: "gta2cd5np12", bai: N, ten: "Futur simple: chia động từ", consigne: ["Mettez le verbe au futur simple.", "Chia động từ ở futur simple."], cau: () => [
    d("Le bateau ___ le port à neuf heures. (quitter)", "quittera"),
    d("Nous ___ dans une auberge. (dormir)", "dormirons"),
    d("Je t'___ sur le quai. (attendre)", "attendrai"),
    d("Les enfants ___ des photos. (prendre)", "prendront"),
    d("Vous ___ le menu ou la carte ? (choisir)", "choisirez"),
    d("Tu ___ tes souvenirs au marché. (acheter)", "achèteras", "Acheter giữ è: achèter-."),
    d("On vous ___ demain matin. (appeler)", "appellera", "Appeler giữ hai chữ l."),
    d("Elles ne ___ pas avant dimanche. (rentrer)", "rentreront"),
  ] });
  them({ id: "gta2cd5np13", bai: N, ten: "Futur simple: đổi thì", consigne: ["Mettez la phrase au futur simple. Écrivez toute la phrase.", "Chuyển câu sang futur simple. Viết lại cả câu."], cau: () => [
    d("Je vais partir lundi. → ___", "Je partirai lundi.|Je partirai lundi", "", true),
    d("Nous allons manger au port. → ___", "Nous mangerons au port.|Nous mangerons au port", "", true),
    d("Elle ne va pas dormir à l'hôtel. → ___", "Elle ne dormira pas à l'hôtel.|Elle ne dormira pas à l'hôtel", "", true),
    d("Ils vont vendre leur voiture. → ___", "Ils vendront leur voiture.|Ils vendront leur voiture", "", true),
    d("Tu vas te lever à cinq heures. → ___", "Tu te lèveras à cinq heures.|Tu te lèveras à cinq heures", "", true),
    d("Vous allez découvrir la région. → ___", "Vous découvrirez la région.|Vous découvrirez la région", "", true),
  ] });
  them({ id: "gta2cd5np14", bai: N, ten: "Viết: chương trình một chuyến đi", consigne: VIET, cau: () => [
    v("Vous organisez un week-end de deux jours pour des amis. Écrivez le programme au futur simple : départ, visites, repas, retour. Utilisez au moins huit verbes au futur. (60 mots minimum)", "Samedi, nous partirons à sept heures devant la gare. Le car roulera pendant deux heures et nous arriverons à Ninh Bình vers neuf heures. Le matin, nous visiterons un vieux temple. À midi, nous mangerons de la chèvre dans un petit restaurant. L'après-midi, vous louerez des vélos et je vous montrerai les rizières. Dimanche, on prendra un bateau et on photographiera les montagnes. Nous rentrerons le soir, fatigués mais contents !"),
  ] });

  N = M + "np-futur-bat-quy-tac";
  them({ id: "gta2cd5np21", bai: N, ten: "Futur bất quy tắc: chọn dạng đúng", consigne: CHON, cau: () => [
    q("Demain, il ___ beau.", "fera", ["faira", "sera"]),
    q("L'été prochain, j'___ en Italie.", "irai", ["allerai", "aurai"]),
    q("Tu ___ content de revoir la mer !", "seras", ["auras", "sera"]),
    q("Du sommet, vous ___ toute la vallée.", "verrez", ["voirez", "viendrez"]),
    q("Il y ___ beaucoup de monde à la gare.", "aura", ["sera", "ira"], "Il y a thành il y aura."),
    q("Mes cousins ___ nous chercher à l'aéroport.", "viendront", ["veniront", "voudrons"]),
    q("Nous ne ___ pas partir avant midi.", "pourrons", ["pouvrons", "pourront"]),
    q("Pour avoir une place, il ___ réserver.", "faudra", ["fallera", "faura"]),
  ] });
  them({ id: "gta2cd5np22", bai: N, ten: "Futur bất quy tắc: chia động từ", consigne: ["Mettez le verbe au futur simple.", "Chia động từ ở futur simple."], cau: () => [
    d("Je t'___ une photo du lac. (envoyer)", "enverrai"),
    d("Nous ___ une chambre avec vue. (avoir)", "aurons"),
    d("Elles ___ à la plage à pied. (aller)", "iront"),
    d("Tu ___ montrer ton passeport. (devoir)", "devras"),
    d("Je ___ la réponse demain. (savoir)", "saurai"),
    d("Demain, il ___ toute la journée, prends un parapluie. (pleuvoir)", "pleuvra"),
    d("Vous ___ une randonnée de trois heures. (faire)", "ferez"),
    d("Les enfants ___ rester plus longtemps. (vouloir)", "voudront"),
  ] });
  them({ id: "gta2cd5np23", bai: N, ten: "Futur bất quy tắc: hôm nay và ngày mai", consigne: ["Complétez : aujourd'hui, c'est au présent ; demain, c'est au futur simple.", "Hoàn thành: hôm nay ở hiện tại, ngày mai ở futur simple."], cau: () => [
    d("Aujourd'hui, je suis à Hué. Demain, je ___ à Đà Nẵng.", "serai"),
    d("Aujourd'hui, il y a du vent. Demain, il y ___ du soleil.", "aura"),
    d("Aujourd'hui, nous allons au marché. Demain, nous ___ au musée.", "irons"),
    d("Aujourd'hui, elle vient en train. Demain, elle ___ en voiture.", "viendra"),
    d("Aujourd'hui, vous pouvez nager. Demain, vous ___ marcher.", "pourrez"),
    d("Aujourd'hui, on voit la montagne. Demain, on ___ la mer.", "verra"),
    d("Aujourd'hui, ils font du vélo. Demain, ils ___ du bateau.", "feront"),
    d("Aujourd'hui, il faut payer dix euros. Demain, il ___ payer vingt euros.", "faudra"),
  ] });
  them({ id: "gta2cd5np24", bai: N, ten: "Viết: chuyến đi trong mơ", consigne: VIET, cau: () => [
    v("Dans dix ans, vous ferez le voyage de vos rêves. Où irez-vous ? Avec qui ? Que ferez-vous ? Utilisez au moins cinq verbes irréguliers au futur (être, avoir, aller, faire, voir, pouvoir...). (60 mots minimum)", "Dans dix ans, j'aurai assez d'argent et je ferai un grand voyage au Canada. J'irai d'abord à Montréal, où je verrai enfin de la neige ! Ma meilleure amie viendra avec moi. Nous ferons une promenade en forêt et nous pourrons observer des animaux sauvages. Il fera très froid, mais nous serons heureuses. Le soir, il y aura un bon feu dans notre petite maison en bois. J'enverrai des photos à toute ma famille."),
  ] });

  N = M + "np-gioi-tu-noi";
  them({ id: "gta2cd5np31", bai: N, ten: "Giới từ với nước và thành phố: chọn", consigne: CHON, cau: () => [
    q("Mon frère habite ___ Canada.", "au", ["en", "à"]),
    q("Nous partons ___ Espagne en août.", "en", ["au", "à l'"]),
    q("Elle travaille ___ États-Unis.", "aux", ["en", "au"]),
    q("Tu es déjà allé ___ Rome ?", "à", ["en", "au"]),
    q("Mes voisins viennent ___ Portugal.", "du", ["de", "de la"]),
    q("Cet avion arrive ___ Chine.", "de", ["de la", "du"], "Nước giống cái: de, không mạo từ."),
    q("J'adore ___ Vietnam.", "le", ["au", "en"], "Aimer + mạo từ, không có giới từ."),
    q("Quel pays est masculin ?", "Mexique", ["Suisse", "Thaïlande"], "Le Mexique là ngoại lệ tuy tận cùng bằng -e."),
  ] });
  them({ id: "gta2cd5np32", bai: N, ten: "Giới từ với nước và thành phố: điền", consigne: ["Complétez avec une préposition : à, en, au, aux, de, d', du ou des.", "Điền giới từ: à, en, au, aux, de, d', du hoặc des."], cau: () => [
    d("Je vais ___ Japon au printemps. (le Japon)", "au"),
    d("Ils habitent ___ Belgique depuis un an. (la Belgique)", "en"),
    d("Elle fait ses études ___ Pays-Bas. (les Pays-Bas)", "aux"),
    d("Nous serons ___ Hanoï lundi.", "à"),
    d("Mon ami rentre ___ Maroc demain, il y a passé un mois. (le Maroc)", "du"),
    d("Ce fromage vient ___ Suisse. (la Suisse)", "de"),
    d("Ils reviennent ___ États-Unis avec des cadeaux. (les États-Unis, từ đó về)", "des"),
    d("Je n'ai jamais voyagé ___ Italie. (l'Italie)", "en"),
  ] });
  them({ id: "gta2cd5np33", bai: N, ten: "Giới từ nơi chốn: đi và về", consigne: ["Complétez avec la préposition et le nom du pays ou de la ville.", "Điền giới từ kèm tên nước hoặc thành phố."], cau: () => [
    d("J'aime beaucoup la Grèce. Cet été, je retourne ___ .", "en Grèce"),
    d("Paul visite le Brésil. Il est ___ jusqu'à vendredi.", "au Brésil"),
    d("Lina habite à Berlin. Son train part de là-bas à midi : elle arrive ___ ce soir. (từ đó tới)", "de Berlin"),
    d("Le Cambodge est un beau pays. Nous sommes rentrés ___ hier. (từ đó về)", "du Cambodge"),
    d("Les Philippines ont sept mille îles. J'irai ___ un jour.", "aux Philippines"),
    d("Marseille est une grande ville. Mes parents se sont rencontrés ___ .", "à Marseille"),
  ] });
  them({ id: "gta2cd5np34", bai: N, ten: "Viết: những nơi tôi muốn đến", consigne: VIET, cau: () => [
    v("Parlez de quatre pays ou villes : un endroit où vous êtes déjà allé(e), un endroit où habite un ami ou un parent, et deux endroits où vous voulez aller. Dites pourquoi. (60 mots minimum)", "Je suis déjà allé en Thaïlande, à Bangkok, avec mes parents. J'ai adoré la cuisine et les marchés. Mon oncle habite au Canada, à Toronto. Il vient au Vietnam tous les deux ans et il rapporte toujours du sirop d'érable. Un jour, je veux aller en Italie, à Rome, parce que j'aime l'histoire. Je rêve aussi de partir aux États-Unis pour voir les grands parcs. Et vous, vous venez d'où ?"),
  ] });

  N = M + "np-quand-futur";
  them({ id: "gta2cd5np41", bai: N, ten: "Quand và futur: chọn", consigne: CHON, cau: () => [
    q("Quand tu ___ demain, tu m'appelleras.", "arriveras", ["arrives", "es arrivé"]),
    q("Quand il ___ , je prends toujours le bus.", "pleut", ["pleuvra", "a plu"], "Thói quen: hiện tại."),
    q("Dès que le train ___ , nous monterons.", "arrivera", ["arrive", "arrivait"]),
    q("Je te montrerai les photos quand tu ___ .", "viendras", ["viens", "venais"]),
    q("Quand je suis arrivé, elle ___ .", "dormait", ["dormira", "dort"]),
    q("« Dès que » veut dire :", "tout de suite quand", ["avant que", "pendant toute la journée"]),
    q("Quand tu seras prêt, ___ !", "appelle-moi", ["tu m'appelais", "tu m'as appelé"]),
    q("Quelle phrase parle d'une habitude ?", "Quand il fait beau, on mange dehors.", ["Quand il fera beau, on mangera dehors.", "Quand il a fait beau, on a mangé dehors."]),
  ] });
  them({ id: "gta2cd5np42", bai: N, ten: "Quand và futur: chia động từ", consigne: ["Mettez le verbe au futur simple.", "Chia động từ ở futur simple."], cau: () => [
    d("Quand nous ___ en vacances, nous dormirons beaucoup. (être)", "serons"),
    d("Quand j'___ dix-huit ans, je voyagerai seul. (avoir)", "aurai"),
    d("Vous paierez quand vous ___ . (partir)", "partirez"),
    d("Dès qu'il ___ beau, on ira à la plage. (faire)", "fera"),
    d("Quand tu verras la tour, tu ___ à droite. (tourner)", "tourneras"),
    d("Dès que je saurai l'heure du vol, je vous ___ un message. (envoyer)", "enverrai"),
    d("Quand les enfants ___ faim, nous nous arrêterons. (avoir)", "auront"),
    d("Quand vous reviendrez, nous ___ une fête. (faire)", "ferons"),
  ] });
  them({ id: "gta2cd5np43", bai: N, ten: "Nối hai việc bằng quand", consigne: ["Faites une seule phrase au futur simple. Commencez par « Quand ».", "Nối thành một câu ở futur simple. Bắt đầu bằng « Quand »."], cau: () => [
    d("D'abord, tu arrives. Ensuite, tu m'appelles. → Quand tu ___ , tu m'appelleras.", "arriveras"),
    d("D'abord, il finit son travail. Ensuite, il part. → Quand il finira son travail, il ___ .", "partira"),
    d("D'abord, nous sommes à l'hôtel. Ensuite, nous mangeons. → Quand nous ___ à l'hôtel, nous mangerons.", "serons"),
    d("D'abord, le guide vient. Ensuite, la visite commence. → Quand le guide ___ , la visite commencera.", "viendra"),
    d("D'abord, j'ai mon visa. Ensuite, j'achète mon billet. → Quand j'aurai mon visa, j'___ mon billet.", "achèterai"),
    d("D'abord, vous voyez le pont. Ensuite, vous descendez du bus. → Quand vous ___ le pont, vous descendrez du bus.", "verrez"),
  ] });
  them({ id: "gta2cd5np44", bai: N, ten: "Viết: lời dặn trước chuyến đi", consigne: VIET, cau: () => [
    v("Un ami étranger viendra dans votre ville le mois prochain. Écrivez un message avec vos conseils et votre programme. Utilisez « quand » ou « dès que » avec le futur au moins quatre fois. (60 mots minimum)", "Salut Mathieu ! Je suis content que ta visite approche. Quand tu arriveras à l'aéroport, tu prendras le bus jaune : il est moins cher que le taxi. Dès que tu seras à l'hôtel, tu m'appelleras. Quand tu auras faim, nous irons manger des nouilles dans ma rue. Quand il fera moins chaud, vers dix-sept heures, on se promènera autour du lac. Et quand tu repartiras, tu auras un petit cadeau de ma mère ! À bientôt, Sơn"),
  ] });

  N = M + "np-khoang-thoi-gian";
  them({ id: "gta2cd5np51", bai: N, ten: "Pendant, pour, en, dans: chọn", consigne: CHON, cau: () => [
    q("Je pars en Suisse ___ deux semaines. Je rentrerai le 20.", "pour", ["en", "depuis"]),
    q("Hier, nous avons marché ___ trois heures.", "pendant", ["pour", "dans"]),
    q("Dépêche-toi ! Le car part ___ cinq minutes.", "dans", ["en", "pendant"]),
    q("Le train est très rapide : il fait Paris-Lyon ___ deux heures.", "en", ["dans", "depuis"]),
    q("Je suis arrivé à Paris ___ trois jours et j'ai déjà vu deux musées.", "il y a", ["dans", "pour"]),
    q("___ dure le vol ? Douze heures.", "Combien de temps", ["Depuis quand", "Dans combien de temps"]),
    q("___ es-tu là ? Depuis mardi.", "Depuis quand", ["Pour combien de temps", "Quand"]),
    q("Tu pars ___ ? Pour un mois.", "pour combien de temps", ["depuis combien de temps", "en combien de temps"]),
  ] });
  them({ id: "gta2cd5np52", bai: N, ten: "Pendant, pour, en, dans: điền", consigne: ["Complétez avec « pendant », « pour », « en » ou « dans ».", "Điền « pendant », « pour », « en » hoặc « dans »."], cau: () => [
    d("L'avion atterrira ___ une demi-heure. (nửa tiếng nữa)", "dans"),
    d("J'ai fait ma valise ___ dix minutes. (chỉ mất mười phút)", "en"),
    d("Ils s'installent au Québec ___ un an. (dự định một năm)", "pour"),
    d("Il a plu ___ toute la nuit. (suốt cả đêm)", "pendant"),
    d("Attendez un peu, le guide arrive ___ un quart d'heure. (mười lăm phút nữa)", "dans"),
    d("Elle a lu ce gros livre ___ deux jours : elle l'a déjà fini ! (chỉ mất hai ngày)", "en"),
    d("Le bébé a pleuré ___ tout le trajet. (suốt quãng đường)", "pendant"),
    d("Je voudrais une chambre ___ trois nuits. (dự định ba đêm)", "pour"),
  ] });
  them({ id: "gta2cd5np53", bai: N, ten: "Đặt câu hỏi về thời gian", consigne: ["Complétez la question. Regardez la réponse.", "Hoàn thành câu hỏi. Nhìn vào câu trả lời."], cau: () => [
    d("Tu pars ___ combien de temps ? Pour dix jours.", "pour"),
    d("___ combien de temps fait-on le trajet ? En une heure.", "En"),
    d("___ quand habites-tu ici ? Depuis 2024.", "Depuis"),
    d("___ combien de temps part le bus ? Dans dix minutes.", "Dans"),
    d("___ combien de temps avez-vous attendu hier ? Pendant une heure.", "Pendant"),
    d("Combien de temps ___ le voyage ? Il dure six heures. (durer, hiện tại)", "dure"),
  ] });
  them({ id: "gta2cd5np54", bai: N, ten: "Viết: một chuyến đi và những con số", consigne: VIET, cau: () => [
    v("Racontez un voyage passé, puis parlez de votre prochain départ. Utilisez « il y a », « pendant », « en », « dans » et « pour ». (60 mots minimum)", "Il y a deux ans, je suis allée à Phú Quốc avec mes collègues. Nous y sommes restés pendant quatre jours. Nous avons fait le tour de l'île en une journée, à scooter ! Le soir, nous avons mangé du poisson sur la plage pendant des heures. Dans trois semaines, je repartirai, mais cette fois à la montagne. Je vais à Đà Lạt pour cinq jours. Le car y va en sept heures, alors je prendrai un bon livre."),
  ] });

  /* ── Giao tiếp ── */
  const ht = (k, dt, ten, cau) => them({ id: `gta2cd5${k}${dt.toLowerCase()}`, bai: M + "giao-tiep", dt, ten, consigne: ["Lisez le dialogue, puis répondez aux questions.", "Đọc hội thoại rồi trả lời câu hỏi."], van: thoai(k), cau });
  ht("ht1", "TP", "Hội thoại CĐ5, bài 1: đặt phòng qua điện thoại", () => [
    q("Combien de temps Thảo restera-t-elle à l'hôtel ?", "Trois nuits", ["Deux nuits", "Une semaine"]), q("Quelle chambre choisit-elle ?", "La chambre sur le jardin", ["La chambre avec vue sur la mer", "La chambre sur la rue"]), q("Combien coûtera le petit déjeuner de l'enfant ?", "Rien", ["Neuf euros", "Dix-huit euros"], "« Pour les petits, c'est gratuit. »"), q("Comment Thảo entrera-t-elle à vingt-trois heures ?", "Avec un code", ["La réceptionniste ouvrira la porte", "Avec une clé sous le tapis"]), q("Jusqu'à quand peut-elle annuler gratuitement ?", "Deux jours avant l'arrivée", ["Le jour de l'arrivée", "Une semaine avant l'arrivée"]) ]);
  ht("ht2", "TP", "Hội thoại CĐ5, bài 2: chuyến tàu bị huỷ", () => [
    q("Pourquoi Quang est-il pressé ?", "Son ami se marie", ["Il a un rendez-vous de travail", "Il a une correspondance"]), q("Pourquoi ne prend-il pas le train de dix-neuf heures ?", "Il arrivera trop tard à la fête", ["Il est complet", "Il est plus cher"]), q("Comment va-t-il à Rennes ?", "En car", ["En voiture", "En avion"]), q("Que doit-il montrer au chauffeur ?", "Son billet de train", ["Un nouveau billet", "Son passeport"]), q("Pour avoir un remboursement, il faut :", "remplir un formulaire en ligne", ["retourner au guichet dimanche", "téléphoner au chauffeur"]) ]);
  ht("ht3", "JR", "Hội thoại CĐ5, bài 1: hè này đi đâu", () => [
    q("Pourquoi Lucas ne veut-il pas aller à la mer ?", "Ils y sont allés l'an dernier", ["Il ne sait pas nager", "Il fait trop chaud"]), q("Pourquoi la Corse est-elle une bonne idée ?", "Il y a la mer et la montagne", ["C'est tout près de la maison", "Papa y travaille"]), q("Quand le bateau arrivera-t-il ?", "Le matin", ["Le soir", "À midi"]), q("De quoi Lucas a-t-il peur ?", "D'avoir mal au cœur", ["De s'ennuyer sur la plage", "De dormir sous la tente"]), q("Qu'est-ce que Maman choisira ?", "Le restaurant", ["La plage", "La randonnée"]) ]);
  ht("ht4", "JR", "Hội thoại CĐ5, bài 2: bị lạc trong buổi dã ngoại", () => [
    q("Pourquoi Bảo a-t-il perdu le groupe ?", "Il regardait les poissons", ["Il achetait un souvenir", "Il parlait au téléphone"]), q("Que voit-il autour de lui ?", "Un escalier et une boutique", ["Un car et un parking", "Une porte et un restaurant"]), q("Qui est avec Bảo ?", "Jade", ["Personne", "Un professeur"]), q("Où doit-il attendre ?", "Devant la boutique", ["Dans la boutique", "Dans le car"]), q("Quand le car partira-t-il ?", "Quand tout le monde sera là", ["Dans cinq minutes", "Quand la boutique fermera"]) ]);
  them({ id: "gta2cd5gt1", bai: M + "giao-tiep", ten: "Phản ứng đúng tình huống khi đi đường", consigne: ["Que dites-vous dans chaque situation ?", "Bạn nói gì trong mỗi tình huống?"], cau: () => [
    q("Vous voulez aller à Lyon et revenir.", "Un aller-retour pour Lyon, s'il vous plaît.", ["Un aller simple pour Lyon, s'il vous plaît.", "Je viens de Lyon."]),
    q("Vous ne savez pas si vous devez changer de train.", "C'est direct ?", ["C'est complet ?", "C'est compris ?"]),
    q("La chambre est trop chère.", "Vous n'avez pas autre chose ?", ["Je la prends !", "À quelle heure est le petit déjeuner ?"]),
    q("« Vous n'avez pas de bagages ? » Vous avez une valise.", "Si, une valise.", ["Oui, une valise.", "Non, une valise."], "Trả lời « có » cho câu hỏi phủ định: Si."),
    q("Votre amie part en voiture.", "Bonne route !", ["Bon retour chez nous !", "Bon appétit !"]),
    q("Vous avez manqué votre deuxième train.", "J'ai raté ma correspondance.", ["J'ai réservé ma correspondance.", "Mon train est à l'heure."]),
    q("Votre ami a peur : l'avion est en retard.", "Ne t'inquiète pas, on trouvera une solution.", ["Félicitations !", "C'est ta faute, au revoir."]),
    q("Vous proposez une idée de vacances.", "Et si on allait à la montagne ?", ["On est allés à la montagne.", "La montagne est fermée."]),
  ] });

  /* ── Ngữ âm ── */
  them({ id: "gta2cd5na1", bai: M + "ngu-am", ten: "Ngữ âm và chính tả: Chủ đề 5", consigne: CHON, cau: () => [
    q("Dans quel verbe entend-on un « r » juste avant la fin ?", "je voyagerai", ["je voyageais", "j'ai voyagé"]),
    q("« Nous partirons » et « ils partiront » :", "finissent par le même son", ["finissent par deux sons différents", "ont le même sujet"]),
    q("Dans « quand il arrive », le « d » se prononce :", "[t]", ["[d]", "il ne se prononce pas"]),
    q("Quand on parle vite, « tu passeras » se dit souvent :", "tu pass'ras", ["tu passas", "tu passerasse"]),
    q("Quelle forme est à l'imparfait ?", "nous partions", ["nous partirons", "nous partons"]),
    q("« Dans une heure » : on fait la liaison avec le son :", "[z]", ["[s]", "[n]"]),
    d("Ils ___ demain matin. (partir, futur simple, chú ý đuôi)", "partiront"),
    d("J'aime la montagne, mais je préfère nager dans la ___ . (biển)", "mer", "La mer là biển ; la mère là mẹ ; le maire là thị trưởng."),
  ] });

  /* ── Đọc hiểu ── */
  const DOC = ["Lisez le texte, puis répondez aux questions.", "Đọc bài rồi trả lời câu hỏi."];
  them({ id: "gta2cd5dh1", bai: M + "doc-hieu", ten: "Đọc: tàu đêm trở lại", consigne: DOC, van: van("d1"), cau: () => [
    q("Le texte dit que les trains de nuit :", "plaisent de nouveau", ["vont bientôt disparaître", "sont réservés aux jeunes"]),
    q("Quel avantage est dans le texte ?", "On ne paie pas d'hôtel", ["On mange bien à bord", "On voyage plus vite qu'en avion"]),
    q("Combien de temps Clément a-t-il dormi ?", "Six heures", ["Quatre heures", "Toute la journée"]),
    q("Qu'est-ce que Clément a aimé ?", "La vue sur la mer", ["Le silence de la cabine", "Le restaurant du train"]),
    q("Pour voyager en été, il faut :", "réserver longtemps avant", ["arriver très tôt à la gare", "acheter son billet dans le train"], "« Réserver trois mois avant »."),
    q("Vrai ou faux ? Il faut apporter son dîner.", "Vrai", ["Faux"], "« Apportez votre dîner. »"),
    q("L'année prochaine, il y aura :", "deux lignes de plus", ["des cabines pour deux", "un restaurant à bord"]),
  ] });
  them({ id: "gta2cd5dh2tp", bai: M + "doc-hieu", dt: "TP", ten: "Đọc: một mình ở Lào", consigne: DOC, van: van("d2tp"), cau: () => [
    q("Pourquoi ses amies avaient-elles peur ?", "Elle partait seule", ["Elle partait trop longtemps", "Elle ne parlait pas anglais"]), q("Quel problème a-t-elle eu le premier jour ?", "Son sac n'était pas là", ["L'auberge était complète", "Elle a perdu son passeport"]), q("Qui l'a aidée ?", "La propriétaire de l'auberge", ["Une amie", "Un policier"]), q("Où était son sac ?", "À Bangkok", ["À l'auberge", "Chez une famille"]), q("Vrai ou faux ? Elle parlait la langue de la famille.", "Faux", ["Vrai"], "« Nous ne parlions pas la même langue. »"), q("Selon elle, quand on voyage seul :", "on rencontre plus facilement les gens", ["on s'ennuie souvent", "on dépense moins"]), q("Quand partira-t-elle au Népal ?", "Dans deux mois", ["Dans deux semaines", "Dans un an"]) ] });
  them({ id: "gta2cd5dh2jr", bai: M + "doc-hieu", dt: "JR", ten: "Đọc: ba ngày không điện thoại", consigne: DOC, van: van("d2jr"), cau: () => [
    q("Pourquoi les élèves étaient-ils de mauvaise humeur ?", "Ils n'avaient pas leur téléphone", ["Il pleuvait beaucoup", "Le car était en retard"]), q("Qu'ont-ils fait le premier soir ?", "Ils ont joué aux cartes", ["Ils ont regardé un film", "Ils ont dessiné"]), q("Quel temps faisait-il au début de la marche ?", "Il y avait du brouillard", ["Il y avait du soleil", "Il neigeait"]), q("Qu'ont-ils vu au sommet ?", "Un aigle", ["Un lac", "Un château"]), q("Quel souvenir garde l'élève ?", "Un dessin", ["Une photo", "Une carte postale"]), q("Vrai ou faux ? L'élève a lu tous ses messages au retour.", "Faux", ["Vrai"], "« J'ai lu les trois premiers, puis j'ai dormi. »"), q("Pour le prochain voyage, l'élève veut :", "partir encore sans téléphone", ["prendre son téléphone", "retourner à la montagne"]) ] });

  /* ── Luyện dạng đề ── */
  const NGHE = ["Lisez les annonces, puis répondez aux questions.", "Đọc các thông báo rồi trả lời câu hỏi."];
  them({ id: "gta2cd5ng1", bai: M + "de-nghe-1", ten: "Nghe bài 1: thông báo ở nhà ga, sân bay", consigne: NGHE, van: loa(
    "Mesdames et messieurs, le train de quatorze heures dix pour Nantes partira avec un quart d'heure de retard, en raison d'un orage. Il ne partira pas du quai 3 mais du quai 7. Merci de votre patience.",
    "Votre attention, s'il vous plaît. Les passagers du vol 416 pour Montréal sont attendus porte 12. L'embarquement se terminera dans dix minutes. Préparez votre passeport et votre carte d'embarquement.",
    "Chers voyageurs, à cause de travaux, l'ascenseur du quai 5 est fermé jusqu'à vendredi. Si vous avez une grosse valise, un employé vous aidera. Adressez-vous au bureau d'accueil, à côté de la pharmacie."), cau: () => [
    q("Annonce 1. À quelle heure partira le train ?", "À 14 h 25", ["À 14 h 10", "À 14 h 40"], "14 giờ 10 cộng một khắc (15 phút)."),
    q("Annonce 1. De quel quai partira-t-il ?", "Du quai 7", ["Du quai 3", "Du quai 14"], "« Pas du quai 3 mais du quai 7. »"),
    q("Annonce 2. Qu'est-ce que les passagers doivent faire ?", "Aller vite à la porte 12", ["Attendre dix minutes de plus", "Changer leur billet"]),
    q("Annonce 2. Quel document faut-il montrer ?", "Un passeport", ["Un permis de conduire", "Une réservation d'hôtel"]),
    q("Annonce 3. Quel est le problème ?", "L'ascenseur ne marche pas", ["Le quai 5 est fermé", "La pharmacie est en travaux"], "Chỉ thang máy ở sân ga 5 đóng, không phải cả sân ga."),
    q("Annonce 3. Où peut-on demander de l'aide ?", "Au bureau d'accueil", ["À la pharmacie", "Sur le quai"], "Hiệu thuốc chỉ là mốc: « à côté de la pharmacie »."),
  ] });
  them({ id: "gta2cd5ng2tp", bai: M + "de-nghe-1", dt: "TP", ten: "Nghe bài 1: thông báo ở cửa hàng, bảo tàng, trên tàu", consigne: NGHE, van: loa(
    "Chers clients, notre magasin fermera ses portes dans trente minutes, à vingt heures. Ce soir, tous les sacs de voyage sont à moitié prix, sauf les sacs en cuir. Merci de vous diriger vers les caisses.",
    "Mesdames et messieurs, bienvenue au musée de la Marine. La visite guidée de onze heures est complète. Il reste des places pour la visite de quinze heures. Les billets s'achètent à la boutique.",
    "Bonjour et bienvenue à bord. Nous arriverons à Bordeaux à dix-sept heures quarante. La voiture-bar se trouve au milieu du train, voiture 6. Aujourd'hui, elle ne sert pas de repas chauds, seulement des sandwichs et des boissons."), cau: () => [
    q("Annonce 1. Quelle heure est-il maintenant ?", "19 h 30", ["20 h", "20 h 30"], "Cửa hàng đóng lúc 20 giờ, ba mươi phút nữa."),
    q("Annonce 1. Quel article ne coûte pas moins cher ?", "Le sac en cuir", ["Le sac en tissu", "Le grand sac de voyage"], "« Sauf les sacs en cuir »: trừ túi da."),
    q("Annonce 2. À quelle heure peut-on faire une visite guidée ?", "À 15 h", ["À 11 h", "À 5 h"], "Lượt 11 giờ đã kín chỗ."),
    q("Annonce 2. Où achète-t-on les billets ?", "À la boutique", ["À l'entrée", "Sur Internet"]),
    q("Annonce 3. Où est la voiture-bar ?", "Au milieu du train", ["À l'avant du train", "Dans la dernière voiture"]),
    q("Annonce 3. Que peut-on acheter au bar aujourd'hui ?", "Un sandwich", ["Une soupe chaude", "Un plat du jour"], "Hôm nay không có món nóng."),
  ] });
  them({ id: "gta2cd5ng2jr", bai: M + "de-nghe-1", dt: "JR", ten: "Nghe bài 1: thông báo ở trường, công viên, bể bơi", consigne: NGHE, van: loa(
    "Votre attention, s'il vous plaît. Les élèves de cinquième partent au zoo demain. Le car ne partira pas à huit heures mais à sept heures trente. Prenez un pique-nique et une casquette. Les téléphones restent à la maison.",
    "Chers visiteurs, le petit train du parc est en panne. Pour aller au château, suivez le sentier bleu : vous y serez en dix minutes. Le spectacle des oiseaux commencera à seize heures, près du lac.",
    "Chers nageurs, le grand bassin fermera dans un quart d'heure pour le cours de natation. Le petit bassin reste ouvert jusqu'à dix-huit heures. Le bonnet de bain est obligatoire. Vous pouvez en acheter un à l'accueil."), cau: () => [
    q("Annonce 1. À quelle heure partira le car ?", "À 7 h 30", ["À 8 h", "À 8 h 30"], "« Pas à huit heures mais à sept heures trente. »"),
    q("Annonce 1. Qu'est-ce que les élèves ne prennent pas ?", "Leur téléphone", ["Leur casquette", "Leur pique-nique"]),
    q("Annonce 2. Comment peut-on aller au château ?", "À pied", ["En petit train", "En bateau"], "Tàu nhỏ bị hỏng, đi theo đường mòn màu xanh."),
    q("Annonce 2. Où a lieu le spectacle ?", "Près du lac", ["Au château", "Devant le petit train"]),
    q("Annonce 3. Pourquoi le grand bassin fermera-t-il ?", "Il y a un cours", ["L'eau est trop froide", "La piscine ferme à 18 h"]),
    q("Annonce 3. Qu'est-ce qu'il faut porter ?", "Un bonnet de bain", ["Des lunettes", "Un tee-shirt"]),
  ] });
  const V1 = ["Lisez le sujet, faites un plan, puis écrivez votre texte. Durée conseillée : 20 minutes.", "Đọc đề, lập dàn ý rồi viết bài. Thời gian nên dùng: 20 phút."];
  them({ id: "gta2cd5vi1", bai: M + "de-viet-1", ten: "Viết bài 1: chuẩn bị kể một chuyến đi", consigne: CHON, cau: () => [
    q("Sujet : « Vous racontez votre voyage (lieu, transport, activités) et vous donnez vos impressions. » Quel texte répond à tout ?", "Je suis allé à Hội An en car. J'ai visité la vieille ville. J'ai adoré !", ["Je suis allé à Hội An. J'ai visité la vieille ville et j'ai mangé.", "J'aime beaucoup Hội An. C'est une ville magnifique et calme."], "Hai bài kia thiếu phương tiện, thiếu cảm nhận hoặc thiếu hoạt động."),
    q("Quelle phrase présente le décor ?", "Il faisait frais et notre hôtel était près de la forêt.", ["Nous avons pris un bateau.", "Nous y retournerons l'an prochain."]),
    q("Quelle phrase donne une impression avec une raison ?", "C'était fatigant parce que nous marchions tout le temps.", ["Nous avons marché pendant deux heures.", "Il y avait un lac et des collines."]),
    q("Quel mot annonce un problème ?", "Malheureusement", ["Heureusement", "Finalement"]),
    q("Quel mot évite de répéter « j'ai visité » ?", "nous avons découvert", ["j'ai encore visité", "nous avons visité aussi"]),
    q("Quelle phrase est correcte ?", "Je suis allée au Laos, à Luang Prabang.", ["Je suis allée en Laos, à Luang Prabang.", "Je suis allée au Laos, en Luang Prabang."]),
  ] });
  them({ id: "gta2cd5vi2tp", bai: M + "de-viet-1", dt: "TP", ten: "Viết bài 1: kể chuyến đi cuối tuần", consigne: V1, cau: () => [
    v("Vous avez passé un week-end dans une autre région. Vous écrivez un message à un ami français. Vous racontez votre voyage (lieu, transport, activités) et vous donnez vos impressions. (60 mots minimum)", "Salut Antoine ! Je viens de passer deux jours à Mai Châu avec ma sœur. Nous y sommes allées en car, en quatre heures. Il faisait doux et notre chambre avait une belle vue sur les rizières. Samedi, nous avons loué des vélos et nous avons découvert un village très calme. Le soir, des habitants nous ont invitées à danser ! Dimanche, il a plu, mais nous avons bien mangé. J'ai adoré ce week-end parce que tout le monde était gentil. Tu viendras avec nous la prochaine fois ? Amitiés, Hoài"),
  ] });
  them({ id: "gta2cd5vi2jr", bai: M + "de-viet-1", dt: "JR", ten: "Viết bài 1: kể chuyến đi cùng gia đình", consigne: V1, cau: () => [
    v("Tu as fait un voyage avec ta famille. Tu écris un message à ton amie française. Tu racontes le voyage (lieu, transport, activités) et tu donnes tes impressions. (60 mots minimum)", "Salut Zoé ! La semaine dernière, je suis parti à Nha Trang avec mes parents et ma petite sœur. Nous avons pris le train de nuit et j'ai dormi en haut ! Il faisait très chaud. D'abord, on s'est baignés toute la journée. Ensuite, nous avons pris un bateau pour voir des poissons de toutes les couleurs. Malheureusement, ma sœur a perdu ses lunettes dans l'eau. C'était quand même super parce qu'on a beaucoup ri. Et toi, tu pars bientôt ? Bises, Khôi"),
  ] });

  /* ── Kiểm tra cuối chủ đề: 24 câu máy chấm + 1 bài viết ── */
  them({ id: "gta2cd5kt", bai: M + "kiem-tra", ten: "Kiểm tra Chủ đề 5: Voyages", consigne: ["Répondez à toutes les questions, puis écrivez le texte.", "Trả lời tất cả các câu, rồi viết bài."],
    van: "<p><strong>De :</strong> Émilie<br /><strong>À :</strong> Vân</p><p>Salut Vân,</p><p>Ça y est, j'ai mes billets ! J'arriverai à Hanoï le 3 avril, à six heures du matin. Je resterai au Vietnam pendant trois semaines. J'ai une correspondance de deux heures à Doha, j'espère que l'avion sera à l'heure.</p><p>Je passerai d'abord quatre jours chez toi, si c'est toujours possible. Ensuite, je prendrai le train de nuit pour Hué. Ma collègue m'a dit que c'était long, mais les paysages sont magnifiques. Je ne louerai pas de scooter : j'ai trop peur !</p><p>J'ai une question : quel temps fait-il en avril ? L'année dernière, en Thaïlande, il pleuvait tous les jours et je n'avais même pas de parapluie. Cette fois, je veux être prête.</p><p>Quand je saurai le numéro de mon vol, je t'enverrai un message. Ne viens pas à l'aéroport, c'est trop tôt. Je prendrai un taxi.</p><p>Bises,<br />Émilie</p>", cau: () => [
    q("Vocabulaire. Je change de train à Lyon. J'ai une :", "correspondance", ["réservation", "réclamation"]),
    q("Vocabulaire. Je pars et je reviens. J'achète un :", "aller-retour", ["aller simple", "tarif réduit"]),
    q("Vocabulaire. L'avion touche le sol : il", "atterrit", ["décolle", "part"]),
    q("Vocabulaire. Je suis arrivé trop tard à la gare. J'ai ___ mon train.", "raté", ["pris", "réservé"]),
    d("Vocabulaire. Il y a de gros ___ noirs dans le ciel. (mây)", "nuages"),
    d("Vocabulaire. Phú Quốc est une grande ___ . (hòn đảo)", "île"),
    d("Vocabulaire. Le vol est ___ à cause de la neige : il ne partira pas. (bị huỷ)", "annulé"),
    d("Vocabulaire. Le train pour Lille part du ___ numéro deux. (sân ga)", "quai"),
    q("Grammaire. Ils ___ en bateau.", "arriveront", ["arriverons", "arrivera"]),
    q("Grammaire. Quand tu ___ à la gare, appelle-moi.", "seras", ["as été", "étais"]),
    q("Grammaire. Elle habite ___ Portugal.", "au", ["en", "à"]),
    q("Grammaire. Je pars à Rome ___ une semaine.", "pour", ["depuis", "il y a"]),
    d("Grammaire. Demain, il ___ beau dans tout le pays. (faire, futur simple)", "fera"),
    d("Grammaire. L'été prochain, nous ___ en Corse. (aller, futur simple)", "irons"),
    d("Grammaire. Je ___ le bus de sept heures. (prendre, futur simple)", "prendrai"),
    d("Grammaire. Mes parents viennent de rentrer ___ États-Unis. (les États-Unis, từ đó về)", "des"),
    d("Grammaire. Le car part ___ dix minutes, dépêchez-vous ! (mười phút nữa)", "dans"),
    d("Grammaire. J'ai visité tout le musée ___ une heure. (chỉ mất một giờ)", "en"),
    q("Lecture. Combien de temps Émilie restera-t-elle au Vietnam ?", "Trois semaines", ["Quatre jours", "Trois mois"]),
    q("Lecture. Où dormira-t-elle au début ?", "Chez Vân", ["À l'hôtel", "Dans le train"]),
    q("Lecture. Comment ira-t-elle à Hué ?", "En train", ["En scooter", "En avion"]),
    q("Lecture. Pourquoi ne louera-t-elle pas de scooter ?", "Elle a peur", ["C'est trop cher", "Elle n'a pas de permis"]),
    q("Lecture. Qu'est-ce qu'elle demande à Vân ?", "Une information sur la météo", ["De réserver un billet", "Le prix d'un taxi"]),
    q("Lecture. Vrai ou faux ? Vân doit aller chercher Émilie à l'aéroport.", "Faux", ["Vrai"], "« Ne viens pas à l'aéroport, c'est trop tôt. »"),
    v("Écriture. Racontez un voyage que vous avez fait (lieu, transport, temps, activités), donnez vos impressions, puis dites en deux phrases où vous irez la prochaine fois. (60 mots minimum)", "L'été dernier, je suis allé à Quy Nhơn avec trois amis. Nous avons pris le train pendant une nuit entière. Il faisait très beau et la plage était presque vide. Nous avons loué des vélos, nous avons mangé du poisson et nous nous sommes baignés tous les matins. Un jour, un orage a éclaté et nous avons couru jusqu'à l'hôtel. C'était un voyage formidable. L'année prochaine, j'irai au Laos. Je partirai pour dix jours avec ma sœur."),
  ] });
};
