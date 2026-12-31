/* Bài tập Chủ đề 4 Giáo trình A2: Cuisine et achats. Hội thoại và bài đọc lấy thẳng từ
 * src/content/giaoTrinh/a2/docCd4KyNang.js, đừng chép lại ở đây. */
import { HOI_THOAI, BAI_DOC } from "../../../src/content/giaoTrinh/a2/docCd4KyNang.js";

const CHON = ["Choisissez la bonne réponse.", "Chọn câu trả lời đúng."];
const HON = ["Répondez aux questions et complétez les phrases.", "Trả lời câu hỏi và điền vào chỗ trống."];
const DIEN = ["Complétez les phrases.", "Hoàn thành các câu."];
const VIET = ["Écrivez un petit texte. Relisez-vous avant d'envoyer.", "Viết một đoạn ngắn. Đọc lại trước khi gửi."];
const van = (k) => BAI_DOC[k].van.map((p) => `<p>${p}</p>`).join("");
const thoai = (k) => HOI_THOAI[k].luot.map((l) => `<p><strong>${l.ai} :</strong> ${l.fr}</p>`).join("");

export default ({ them, q, d, v, g }) => {
  const M = "a2-cd4-";
  /* ── Từ vựng ── */
  them({ id: "gta2cd4tv1", bai: M + "tv-cong-thuc", ten: "Từ vựng: công thức nấu ăn", consigne: HON, cau: () => [
    g("Associez chaque verbe à un ingrédient.", ["éplucher", "verser", "casser", "faire cuire vingt minutes"], ["le lait dans un bol", "des œufs", "des pommes de terre", "du riz dans de l'eau", "le sel et le poivre sur la table"], [2, 0, 1, 3]),
    q("Avant de servir la soupe, il faut la ___ pour savoir s'il manque du sel.", "goûter", ["couper", "éplucher"]),
    q("Pour faire un gâteau, on a besoin de :", "farine", ["ail", "poivre"]),
    q("Le poulet ___ dans le four depuis une heure.", "cuit", ["cuisine", "fait cuire"], "Món ăn thì cuire, người thì cuisiner hoặc faire cuire."),
    q("« Ajoutez le lait petit à petit » veut dire :", "un peu, puis encore un peu", ["tout en une fois", "seulement une goutte"]),
    d("Tu peux me donner la ___ de ton gâteau ? Il est délicieux ! (công thức)", "recette"),
    d("Il manque un ___ : je n'ai pas de beurre. (nguyên liệu)", "ingrédient"),
    d("___ la viande en petits morceaux. (vous, cắt)", "Coupez"),
    d("___ les œufs et le sucre dans un grand bol. (vous, trộn)", "Mélangez"),
    d("Mets un peu d'___ dans la poêle. (dầu ăn)", "huile"),
  ] });
  them({ id: "gta2cd4tv2", bai: M + "tv-dung-cu", ten: "Từ vựng: dụng cụ bếp", consigne: HON, cau: () => [
    g("Associez chaque objet à son utilité.", ["un couteau", "une balance", "un congélateur", "un moule"], ["peser la farine", "garder de la glace", "manger de la soupe", "couper du pain", "donner sa forme au gâteau"], [3, 0, 1, 4]),
    q("Pour faire cuire des pâtes, je prends :", "une casserole", ["un saladier", "un bol"]),
    q("Pour manger de la soupe, il faut :", "une cuillère", ["une fourchette", "un couteau"]),
    q("« Un verre à vin », c'est :", "un verre pour boire du vin", ["un verre plein de vin", "un verre en vin"], "À chỉ công dụng, de chỉ thứ đựng bên trong."),
    q("Le lait est frais, il était dans :", "le frigo", ["le four", "le placard"]),
    d("Je fais cuire deux œufs dans une ___ . (cái chảo)", "poêle"),
    d("Mets le ___ sur la casserole, ça va cuire plus vite. (cái vung)", "couvercle"),
    d("Je réchauffe mon repas au ___ : deux minutes et c'est prêt ! (lò vi sóng)", "micro-ondes|micro-onde"),
    d("La ___ se met à gauche de l'assiette. (cái nĩa)", "fourchette"),
    d("Coupe les légumes sur la ___ à découper. (cái thớt)", "planche"),
  ] });
  them({ id: "gta2cd4tv3", bai: M + "tv-nha-hang", ten: "Từ vựng: ở nhà hàng", consigne: HON, cau: () => [
    g("Associez chaque plat à sa place dans le repas.", ["la soupe de légumes", "le poulet au citron et son riz", "la tarte aux fraises", "l'eau et le jus d'orange"], ["une boisson", "un dessert", "une addition", "une entrée", "un plat principal"], [3, 4, 1, 0]),
    q("Pour choisir vos plats, vous demandez :", "la carte", ["l'addition", "le pourboire"]),
    q("À la fin du repas, vous demandez :", "l'addition", ["l'entrée", "la facture d'électricité"]),
    q("Il ne mange pas de viande. Il est :", "végétarien", ["allergique", "serveur"]),
    q("« Menu à 18 euros : entrée, plat, dessert. » La boisson :", "n'est pas dans le prix", ["est gratuite", "est obligatoire"]),
    d("Je voudrais ___ une table pour ce soir. (đặt trước)", "réserver"),
    d("La ___ apporte les plats avec le sourire. (người phục vụ nữ)", "serveuse"),
    d("Je suis ___ aux œufs : je ne peux pas en manger. (dị ứng)", "allergique"),
    d("Vous avez choisi ? Vous voulez ___ ? (gọi món)", "commander"),
    d("Une ___ d'eau, s'il vous plaît. (bình nước lọc)", "carafe"),
  ] });
  them({ id: "gta2cd4tv4", bai: M + "tv-mua-hang", ten: "Từ vựng: đi mua hàng", consigne: HON, cau: () => [
    g("Associez chaque situation à une phrase.", ["Vous cherchez un vêtement plus grand.", "Vous voulez mettre une robe avant de l'acheter.", "Vous achetez des chaussures.", "Vous voulez payer."], ["« Où sont les cabines ? »", "« Vous l'avez dans la taille au-dessus ? »", "« Où est la caisse ? »", "« Je peux goûter ? »", "« Je fais du trente-huit, c'est ma pointure. »"], [1, 0, 4, 2]),
    q("Samedi, j'achète le pain, les légumes et le lait. Je fais :", "les courses", ["du shopping", "la queue"]),
    q("Ce pull coûte 40 euros, mais aujourd'hui il est à 25 euros. Il est :", "en promotion", ["en panne", "en espèces"]),
    q("Je voudrais ___ ce pantalon. Où sont les cabines ?", "essayer", ["goûter", "commander"], "Quần áo: essayer. Đồ ăn: goûter."),
    q("J'ai beaucoup de choses à acheter. Je prends :", "un chariot", ["un petit panier", "une cabine"]),
    d("Les yaourts sont au ___ frais, à côté du fromage. (quầy hàng)", "rayon"),
    d("Quelle est votre ___ ? Je fais du M. (cỡ quần áo)", "taille"),
    d("Il y a trop de monde à la ___ , j'attends depuis dix minutes. (quầy tính tiền)", "caisse"),
    d("En janvier, pendant les ___ , tout est moins cher. (đợt đại hạ giá)", "soldes"),
    d("Ce ___ connaît bien les ordinateurs, demande-lui un conseil. (người bán hàng nam)", "vendeur"),
  ] });
  them({ id: "gta2cd4tv5", bai: M + "tv-doi-tra", ten: "Từ vựng: trả tiền, đổi trả", consigne: HON, cau: () => [
    g("Associez chaque problème à une demande.", ["Ces chaussures sont trop petites.", "Je n'ai pas de billets sur moi.", "Je ne veux plus de cet appareil, il est cassé.", "Je n'ai pas de voiture pour prendre ce canapé."], ["« Vous acceptez la carte ? »", "« Vous faites la livraison ? »", "« Je voudrais les échanger contre du quarante. »", "« Je voudrais un pourboire. »", "« Vous pouvez me rembourser ? »"], [2, 0, 4, 1]),
    q("Je paie avec des billets et des pièces. Je paie :", "en espèces", ["par carte", "en ligne"]),
    q("Le café coûte 2 euros, je donne 5 euros. Le serveur me rend :", "la monnaie", ["l'argent de poche", "la pièce"]),
    q("Pour rendre un article, il faut souvent montrer :", "le ticket de caisse", ["la livraison", "la cabine"]),
    q("Je voudrais ___ ce pull bleu contre un pull vert.", "échanger", ["changer d'", "dépenser"]),
    d("Combien ___ cette lampe ? (có giá là, hiện tại)", "coûte"),
    d("Il y a un ___ : regardez, le bouton ne marche pas. (lỗi)", "défaut|problème"),
    d("Ce mois-ci, j'ai ___ trop d'argent en vêtements. (tiêu)", "dépensé"),
    d("La ___ est gratuite : le colis arrive demain chez vous. (giao hàng)", "livraison"),
    d("Le magasin ne rend pas l'argent, il donne un ___ d'achat. (phiếu)", "bon"),
  ] });
  them({ id: "gta2cd4tv6", bai: M + "tv-moi-khach", dt: "TP", ten: "Từ vựng: mời khách ăn tối", consigne: HON, cau: () => [
    g("Associez chaque moment à une action.", ["avant l'arrivée des invités", "avant de manger, avec une boisson", "quand le repas est prêt", "après le repas"], ["dire « À table ! »", "mettre la table", "débarrasser la table", "réserver un billet", "prendre l'apéritif"], [1, 4, 0, 2]),
    q("« Servez-vous ! » veut dire :", "Prenez ce que vous voulez.", ["Apportez les plats.", "Partez, s'il vous plaît."]),
    q("« Vous reprenez du gâteau ? » Vous en voulez encore. Vous dites :", "Oui, avec plaisir !", ["Merci, ça va.", "Non, il est très bon."], "Chỉ nói « merci » dễ bị hiểu là từ chối."),
    q("Ce pain est « fait maison ». Il est fait :", "chez nous", ["au supermarché", "dans une usine"]),
    q("On n'a pas tout mangé. Demain, on finit :", "les restes", ["les invités", "les nappes"]),
    d("Les ___ arrivent à vingt heures. (khách mời)", "invités"),
    d("J'ai mis une belle ___ blanche sur la table. (khăn trải bàn)", "nappe"),
    d("Le médecin lui a donné un ___ sans sucre. (chế độ ăn)", "régime"),
    d("Votre tarte est ___ ! (rất ngon)", "délicieuse|excellente"),
    d("Nous ___ des amis à dîner samedi. (tiếp đãi, hiện tại)", "recevons|invitons"),
  ] });
  them({ id: "gta2cd4tv7", bai: M + "tv-cang-tin", dt: "JR", ten: "Từ vựng: căng tin, tiền tiêu vặt", consigne: HON, cau: () => [
    g("Associez chaque phrase à un mot.", ["On y mange à midi, au collège.", "On y met son assiette, son verre et son pain.", "On y met de l'eau pour la journée.", "On le mange dehors, sur l'herbe."], ["une gourde", "un pique-nique", "la cantine", "un biscuit", "un plateau"], [2, 4, 0, 1]),
    q("Je n'ai pas mangé ce matin. J'ai :", "faim", ["soif", "chaud"]),
    q("Le goûter, c'est :", "vers seize heures", ["à midi", "le soir avant de dormir"]),
    q("Je mets cinq euros dans une boîte chaque semaine. Je :", "fais des économies", ["fais les courses", "dépense tout"]),
    q("« Beurk, c'est dégoûtant ! » : cette personne trouve le plat :", "très mauvais", ["très bon", "trop cher"]),
    d("Mes parents me donnent dix euros d'argent de ___ par semaine. (tiền tiêu vặt)", "poche"),
    d("Il ne reste qu'un biscuit. On le ___ ? (chia nhau, hiện tại)", "partage"),
    d("J'___ soif, tu as de l'eau ?", "ai", "Avoir soif, không dùng être."),
    d("Prends un ___ et fais la queue. (cái khay)", "plateau"),
    d("Ces baskets sont trop ___ : cent vingt euros ! (đắt)", "chères"),
  ] });

  /* ── Ngữ pháp ── */
  let N = M + "np-mao-tu";
  them({ id: "gta2cd4np11", bai: N, ten: "Mạo từ: chọn dạng đúng", consigne: CHON, cau: () => [
    q("Le matin, je mange ___ pain.", "du", ["le", "de"]),
    q("J'adore ___ fromage français.", "le", ["du", "de"], "Sở thích: le, la, les."),
    q("Il n'y a pas ___ lait dans le frigo.", "de", ["du", "le"]),
    q("Je n'aime pas ___ poisson.", "le", ["de", "du"], "Le không đổi khi phủ định."),
    q("Mon père est ___ .", "cuisinier", ["un cuisinier", "le cuisinier"], "Nghề sau être: bỏ mạo từ."),
    q("Un café sans ___ , s'il vous plaît.", "sucre", ["du sucre", "de sucre"]),
    q("Ce n'est pas ___ sucre, c'est du sel !", "du", ["de", "le"], "Với être, phủ định không đổi mạo từ."),
    q("Tu veux une tarte ___ pommes ?", "aux", ["des", "à"]),
  ] });
  them({ id: "gta2cd4np12", bai: N, ten: "Mạo từ: điền từ", consigne: ["Complétez avec l'article qui convient (du, de la, de l', des, le, la, les, un, une, de, d').", "Điền mạo từ thích hợp (du, de la, de l', des, le, la, les, un, une, de, d')."], cau: () => [
    d("Il faut boire ___ eau quand il fait chaud.", "de l'"),
    d("Tu manges ___ viande tous les jours ? Non, deux fois par semaine.", "de la"),
    d("Je ne bois jamais ___ alcool.", "d'"),
    d("Mes enfants détestent ___ épinards.", "les"),
    d("Pour ce gâteau, on met ___ beurre et trois œufs.", "du"),
    d("Passe-moi ___ sel qui est devant toi, s'il te plaît.", "le"),
    d("C'est ___ bon cuisinier, tout le monde l'aime.", "un", "Nghề có tính từ thì có mạo từ."),
    d("Elle n'a pas ___ balance, alors elle utilise un verre.", "de"),
  ] });
  them({ id: "gta2cd4np13", bai: N, ten: "Mạo từ: viết lại câu ở dạng phủ định", consigne: ["Mettez les phrases à la forme négative avec « ne... pas ».", "Đổi các câu sang phủ định với « ne... pas »."], cau: () => [
    d("Je mange de la viande. → ___", "Je ne mange pas de viande.|Je ne mange pas de viande", "", true),
    d("Il y a des œufs. → ___", "Il n'y a pas d'œufs.|Il n'y a pas d'œufs|Il n'y a pas d'oeufs.|Il n'y a pas d'oeufs", "", true),
    d("Nous aimons le café. → ___", "Nous n'aimons pas le café.|Nous n'aimons pas le café", "Le giữ nguyên.", true),
    d("Elle achète un melon. → ___", "Elle n'achète pas de melon.|Elle n'achète pas de melon", "", true),
    d("C'est du beurre. → ___", "Ce n'est pas du beurre.|Ce n'est pas du beurre", "Với c'est, mạo từ giữ nguyên.", true),
    d("Ils boivent de l'eau. → ___", "Ils ne boivent pas d'eau.|Ils ne boivent pas d'eau", "", true),
  ] });
  them({ id: "gta2cd4np14", bai: N, ten: "Viết: tôi ăn gì trong ngày", consigne: VIET, cau: () => [
    v("Racontez ce que vous mangez et buvez dans une journée. Dites ce que vous aimez, ce que vous n'aimez pas et ce que vous ne mangez jamais. (60 mots minimum)", "Le matin, je bois du thé sans sucre et je mange du pain avec de la confiture. À midi, je déjeune avec mes collègues : du riz, des légumes et un peu de poisson. J'adore le poisson, mais je n'aime pas les crevettes. Je ne mange jamais de fromage parce que ça me rend malade. Le soir, je prends une soupe et un fruit. Le dimanche, je fais toujours une tarte aux pommes pour toute la famille !"),
  ] });

  N = M + "np-so-luong";
  them({ id: "gta2cd4np21", bai: N, ten: "Số lượng: chọn dạng đúng", consigne: CHON, cau: () => [
    q("Il y a beaucoup ___ monde au marché.", "de", ["du", "le"]),
    q("Je voudrais un kilo ___ tomates.", "de", ["des", "les"]),
    q("La plupart ___ clients paient par carte.", "des", ["de", "les"], "La plupart là ngoại lệ: des."),
    q("Tu as acheté ___ fruits ?", "quelques", ["quelques de", "un peu de"], "Đếm được: quelques, không có de."),
    q("La soupe est trop salée : tu as mis ___ sel !", "trop de", ["assez de", "peu de"]),
    q("Il y a trois chaises pour cinq personnes. Il n'y a pas ___ chaises.", "assez de", ["assez des", "beaucoup des"]),
    q("Elle a essayé ___ robes avant de choisir.", "plusieurs", ["plusieurs de", "un peu de"]),
    q("La plupart des magasins ___ le dimanche.", "sont fermés", ["est fermé", "est fermée"], "Động từ số nhiều."),
  ] });
  them({ id: "gta2cd4np22", bai: N, ten: "Số lượng: điền từ", consigne: DIEN, cau: () => [
    d("J'ai acheté une ___ de lait, un litre. (chai)", "bouteille"),
    d("Donnez-moi six ___ de jambon, bien fines. (lát)", "tranches"),
    d("Combien ___ œufs est-ce qu'il faut ?", "d'"),
    d("Il me faut un ___ de pâtes de cinq cents grammes. (gói)", "paquet"),
    d("Tu veux un petit ___ de fromage ? (miếng)", "morceau|bout"),
    d("Une ___ d'œufs, c'est douze œufs.", "douzaine"),
    d("Il y a trop ___ bruit dans ce restaurant.", "de"),
    d("Je ne suis pas riche : j'ai ___ d'argent. (ít, không nhiều)", "peu"),
  ] });
  them({ id: "gta2cd4np23", bai: N, ten: "Số lượng: hoàn thành danh sách đi chợ", consigne: ["Récrivez les mots entre parenthèses avec la quantité.", "Viết lại các từ trong ngoặc kèm số lượng."], cau: () => [
    d("(du riz, deux kilos) → J'achète ___ .", "deux kilos de riz|2 kilos de riz"),
    d("(de l'huile, une bouteille) → Il faut ___ .", "une bouteille d'huile"),
    d("(des carottes, beaucoup) → Il y a ___ .", "beaucoup de carottes"),
    d("(de la crème, un peu) → Ajoute ___ .", "un peu de crème"),
    d("(du chocolat, trop) → Tu manges ___ .", "trop de chocolat"),
    d("(des oignons, cinq cents grammes) → Je voudrais ___ .", "cinq cents grammes d'oignons|500 grammes d'oignons"),
    d("(des assiettes, pas assez) → Il n'y a ___ .", "pas assez d'assiettes"),
    d("(de la confiture, un pot) → Je t'offre ___ .", "un pot de confiture"),
  ] });
  them({ id: "gta2cd4np24", bai: N, ten: "Viết: món tôi nấu ngon nhất", consigne: VIET, cau: () => [
    v("Écrivez la recette d'un plat que vous connaissez bien. Donnez les ingrédients avec les quantités, puis les étapes (d'abord, ensuite, enfin). (60 mots minimum)", "Voici la recette de mon riz sauté pour quatre personnes. Il faut quatre bols de riz cuit, trois œufs, deux tranches de jambon, une carotte, un peu d'ail et deux cuillères d'huile. D'abord, coupez le jambon et la carotte en petits morceaux. Ensuite, faites chauffer l'huile avec l'ail et ajoutez les œufs. Puis versez le riz et mélangez bien pendant cinq minutes. Enfin, goûtez et ajoutez un peu de sel. Bon appétit !"),
  ] });

  N = M + "np-en";
  them({ id: "gta2cd4np31", bai: N, ten: "Đại từ en: chọn câu đúng", consigne: CHON, cau: () => [
    q("Tu as des enfants ? Oui, ___ .", "j'en ai deux", ["j'ai deux", "je les ai deux"]),
    q("Vous voulez du café ? Non merci, je ___ .", "n'en bois pas", ["ne bois pas en", "n'en bois pas de"]),
    q("Tu as un vélo ? Oui, ___ .", "j'en ai un", ["j'en ai", "j'ai un"], "Phải giữ lại un, une."),
    q("Il y a encore du pain ? Oui, ___ .", "il y en a", ["il en y a", "il y a en"]),
    q("Vous avez acheté des pommes ? Oui, ___ un kilo.", "j'en ai acheté", ["j'ai en acheté", "je les ai acheté"]),
    q("Ces cerises sont délicieuses. ___ !", "Prends-en", ["En prends", "Prends-les-en"]),
    q("On n'a plus d'huile. Je vais ___ .", "en acheter", ["acheter en", "l'en acheter"]),
    q("Tu as besoin de la voiture ? Oui, ___ ce soir.", "j'en ai besoin", ["je l'ai besoin", "j'y ai besoin"], "Avoir besoin de: en."),
  ] });
  them({ id: "gta2cd4np32", bai: N, ten: "Đại từ en: trả lời câu hỏi", consigne: ["Répondez avec le pronom en.", "Trả lời, dùng đại từ en."], cau: () => [
    d("Tu manges de la viande ? Oui, j'___ le dimanche. (manger, hiện tại)", "en mange"),
    d("Vous avez une carte ? Oui, nous ___ . (avoir, hiện tại)", "en avons une"),
    d("Elle boit du lait ? Non, elle ___ . (boire, hiện tại, ne... pas)", "n'en boit pas"),
    d("Combien d'œufs as-tu cassés ? J'___ trois. (casser, passé composé)", "en ai cassé"),
    d("Il y a des tomates ? Oui, il ___ dans le panier.", "y en a"),
    d("Tu veux prendre un dessert ? Oui, je veux ___ .", "en prendre un"),
    d("Vous parlez de vos vacances ? Oui, nous ___ souvent. (parler, hiện tại)", "en parlons"),
    d("Je peux goûter du fromage ? Bien sûr, ___ ! (goûter, vous, mệnh lệnh)", "goûtez-en"),
  ] });
  them({ id: "gta2cd4np33", bai: N, ten: "Đại từ en: viết lại câu", consigne: ["Remplacez les mots entre crochets par « en ». Récrivez toute la phrase.", "Thay phần trong ngoặc vuông bằng « en ». Viết lại cả câu."], cau: () => [
    d("Je prends [du poisson]. → ___", "J'en prends.|J'en prends", "", true),
    d("Nous avons mangé beaucoup [de frites]. → ___", "Nous en avons mangé beaucoup.|Nous en avons mangé beaucoup|Nous en avons beaucoup mangé.|Nous en avons beaucoup mangé", "", true),
    d("Elle n'achète jamais [de gâteaux]. → ___", "Elle n'en achète jamais.|Elle n'en achète jamais", "", true),
    d("Il y a trois [boulangeries]. → ___", "Il y en a trois.|Il y en a trois", "", true),
    d("Je voudrais deux kilos [de pêches]. → ___", "J'en voudrais deux kilos.|J'en voudrais deux kilos", "", true),
    d("Ils vont faire [de la soupe]. → ___", "Ils vont en faire.|Ils vont en faire", "", true),
  ] });
  them({ id: "gta2cd4np34", bai: N, ten: "Viết: trong tủ lạnh nhà tôi", consigne: VIET, cau: () => [
    v("Vous faites la liste des courses avec votre famille. Écrivez un message : dites ce qu'il y a encore à la maison, ce qu'il n'y a plus et combien il faut en acheter. Utilisez « en » au moins cinq fois. (60 mots minimum)", "Coucou ! J'ai regardé dans le frigo pour les courses. Des œufs, il y en a encore six, alors n'en achète pas. Du lait, il n'y en a plus : prends-en deux bouteilles. Pour les fruits, j'ai trouvé une pomme, mais elle est vieille. Il en faut un kilo. On a du riz, j'en ai acheté lundi. Et du chocolat ? Il n'en reste pas beaucoup parce que j'en ai mangé hier soir... Merci et à tout à l'heure !"),
  ] });

  N = M + "np-en-le";
  them({ id: "gta2cd4np41", bai: N, ten: "En hay le, la, les: chọn", consigne: CHON, cau: () => [
    q("Tu prends cette veste ? Oui, je ___ prends.", "la", ["en", "le"]),
    q("Tu veux de la salade ? Oui, j'___ veux bien.", "en", ["la", "y"]),
    q("Où sont mes clés ? Je ___ ai vues dans la cuisine.", "les", ["en", "leur"]),
    q("Combien de sacs voulez-vous ? J'___ veux trois.", "en", ["les", "y"]),
    q("Tu connais ce restaurant ? Oui, je ___ connais bien.", "le", ["en", "lui"]),
    q("Le gâteau ? Léo ___ tout entier !", "l'a mangé", ["en a mangé", "le mange en"]),
    q("Des bonbons ? Elle ___ dix !", "en a mangé", ["les a mangés", "l'a mangé"]),
    q("Les tomates ? Je les ai ___ ce matin.", "achetées", ["acheté", "achetés"], "Hợp với les (les tomates) đứng trước."),
  ] });
  them({ id: "gta2cd4np42", bai: N, ten: "En hay le, la, les: điền", consigne: ["Complétez avec « en », « le », « la », « l' » ou « les ».", "Điền « en », « le », « la », « l' » hoặc « les »."], cau: () => [
    d("Du sucre ? Non, je n'___ prends jamais.", "en"),
    d("Ma recette ? Je ___ garde secrète !", "la"),
    d("Ces chaussures sont belles, je ___ achète.", "les"),
    d("Des chaussures ? J'___ ai vingt paires.", "en"),
    d("Ton pull bleu, je ___ trouve très joli.", "le"),
    d("La carte ? Je vais ___ demander au serveur.", "la"),
    d("L'addition ? Je ___ ai déjà payée.", "l'"),
    d("Du beurre ? Il faut ___ mettre cent grammes.", "en"),
  ] });
  them({ id: "gta2cd4np43", bai: N, ten: "En hay le, la, les: trả lời ngắn", consigne: ["Complétez la réponse avec un pronom et le verbe au même temps.", "Hoàn thành câu trả lời với đại từ và động từ ở cùng thì."], cau: () => [
    d("Tu manges ton dessert ? Oui, je ___ maintenant.", "le mange"),
    d("Vous vendez des fraises ? Oui, nous ___ .", "en vendons"),
    d("Elle aime sa nouvelle cuisine ? Oui, elle ___ beaucoup.", "l'aime"),
    d("Ils achètent leurs légumes ici ? Oui, ils ___ ici.", "les achètent"),
    d("Tu as bu du thé ? Oui, j'___ .", "en ai bu"),
    d("Tu as fermé la porte ? Oui, je ___ .", "l'ai fermée"),
    d("Il cherche un cadeau ? Oui, il ___ pour sa mère.", "en cherche un"),
    d("Vous avez lavé les verres ? Oui, nous ___ .", "les avons lavés"),
  ] });
  them({ id: "gta2cd4np44", bai: N, ten: "Viết: một lần mua hàng", consigne: VIET, cau: () => [
    v("Racontez un achat que vous avez fait : ce que vous cherchiez, combien il y en avait, pourquoi vous l'avez choisi, si vous l'avez échangé. Utilisez « en » et « le, la, les ». (60 mots minimum)", "Le mois dernier, je cherchais un sac pour mon travail. Dans le magasin, il y en avait beaucoup et j'en ai essayé cinq. J'ai trouvé un sac noir très pratique, alors je l'ai acheté. À la maison, j'ai vu un défaut : la poche était cassée. Je l'ai rapporté le lendemain avec le ticket. La vendeuse l'a échangé tout de suite. Le nouveau est parfait et je le porte tous les jours."),
  ] });

  N = M + "np-phu-dinh";
  them({ id: "gta2cd4np51", bai: N, ten: "Phủ định: chọn dạng đúng", consigne: CHON, cau: () => [
    q("Tu as déjà mangé ? Non, ___ .", "pas encore", ["plus", "pas déjà"], "« Chưa »: pas encore."),
    q("Tu habites encore à Lyon ? Non, je n'y habite ___ .", "plus", ["pas encore", "rien"]),
    q("Il y a quelqu'un ? Non, il n'y a ___ .", "personne", ["rien", "quelqu'un pas"]),
    q("Qu'est-ce que tu as acheté ? Je n'ai ___ acheté.", "rien", ["personne", "pas rien"]),
    q("___ n'aime faire la vaisselle.", "Personne", ["Rien", "Pas personne"]),
    q("Je n'ai ___ au marché.", "vu personne", ["personne vu", "pas vu personne"], "Personne đứng sau phân từ."),
    q("Elle n'a ___ goûté de fromage : c'est la première fois !", "jamais", ["plus", "rien"]),
    q("Il n'y a plus ___ dans la carafe.", "d'eau", ["de l'eau", "l'eau"]),
  ] });
  them({ id: "gta2cd4np52", bai: N, ten: "Phủ định: trả lời ngược lại", consigne: ["Répondez par le contraire : plus, jamais, pas encore, rien ou personne.", "Trả lời ngược lại, dùng plus, jamais, pas encore, rien hoặc personne."], cau: () => [
    d("Tu cuisines souvent ? Non, je ne cuisine ___ .", "jamais"),
    d("Il y a encore du riz ? Non, il n'y en a ___ .", "plus"),
    d("Vous voulez quelque chose ? Non merci, je ne veux ___ .", "rien"),
    d("Tu as parlé à quelqu'un ? Non, je n'ai parlé à ___ .", "personne"),
    d("Le magasin est déjà ouvert ? Non, il n'est ___ ouvert.", "pas encore"),
    d("Quelqu'un a appelé ? Non, ___ n'a appelé.", "personne"),
    d("Tu travailles toujours au restaurant ? Non, je n'y travaille ___ depuis juin.", "plus"),
    d("Tout est cher ici ? Au contraire, ___ n'est cher !", "rien"),
  ] });
  them({ id: "gta2cd4np53", bai: N, ten: "Phủ định: viết câu trả lời đầy đủ", consigne: ["Répondez par une phrase complète avec le mot entre parenthèses.", "Trả lời bằng câu đầy đủ, dùng từ trong ngoặc."], cau: () => [
    d("Tu manges quelque chose ? (rien) → Non, ___", "je ne mange rien.|je ne mange rien", "", true),
    d("Vous connaissez quelqu'un ici ? (personne, je) → Non, ___", "je ne connais personne ici.|je ne connais personne ici|je ne connais personne.|je ne connais personne", "", true),
    d("Elle a déjà payé ? (pas encore) → Non, ___", "elle n'a pas encore payé.|elle n'a pas encore payé", "", true),
    d("Ils boivent parfois du vin ? (jamais) → Non, ___", "ils ne boivent jamais de vin.|ils ne boivent jamais de vin|ils n'en boivent jamais.|ils n'en boivent jamais", "", true),
    d("Tu as encore faim ? (plus) → Non, ___", "je n'ai plus faim.|je n'ai plus faim", "", true),
    d("Il a acheté quelque chose ? (rien) → Non, ___", "il n'a rien acheté.|il n'a rien acheté", "", true),
  ] });
  them({ id: "gta2cd4np54", bai: N, ten: "Viết: một bữa ăn thất bại", consigne: VIET, cau: () => [
    v("Racontez un repas ou une sortie qui s'est mal passé. Utilisez ne... plus, jamais, pas encore, rien et personne. (60 mots minimum)", "Samedi, j'ai invité six amis à dîner, mais rien n'a marché ! À vingt heures, le poulet n'était pas encore cuit. À vingt heures trente, il n'y avait plus d'électricité dans l'immeuble. Nous n'avons rien mangé de chaud. J'ai cherché des bougies, mais je n'en achète jamais. Finalement, on a mangé du pain et du fromage dans le noir. Personne n'était en colère et on a beaucoup ri. C'était une très bonne soirée !"),
  ] });

  /* ── Giao tiếp ── */
  const ht = (k, dt, ten, cau) => them({ id: `gta2cd4${k}${dt.toLowerCase()}`, bai: M + "giao-tiep", dt, ten, consigne: ["Lisez le dialogue, puis répondez aux questions.", "Đọc hội thoại rồi trả lời câu hỏi."], van: thoai(k), cau });
  ht("ht1", "TP", "Hội thoại CĐ4, bài 1: nhầm món ở nhà hàng", () => [
    q("Quel est le problème au début ?", "Ce n'est pas le bon plat", ["Le steak est trop cuit", "Le poisson est froid"]), q("Pourquoi Vân ne veut-elle pas de steak ?", "Elle ne mange plus de viande", ["Elle est allergique à la viande", "Il est trop cher"]), q("Pourquoi Vân ne mange-t-elle pas de poisson finalement ?", "Il n'en reste pas", ["Elle a changé d'avis", "Il y a des noix dedans"]), q("Combien de temps Vân va-t-elle attendre son nouveau plat ?", "Quinze minutes", ["Quatre minutes", "Une demi-heure"], "Un quart d'heure = 15 phút."), q("Que fait la serveuse pour s'excuser ?", "Elle offre la boisson", ["Elle offre le dessert", "Elle baisse le prix du plat"]) ]);
  ht("ht2", "TP", "Hội thoại CĐ4, bài 2: trả lại máy pha cà phê", () => [
    q("Quel est le problème de la cafetière ?", "Le café ne sort pas", ["Elle ne chauffe pas", "Elle est trop petite"]), q("Quand Diệp l'a-t-elle achetée ?", "Mardi", ["Hier", "Samedi"]), q("Comment le vendeur retrouve-t-il l'achat ?", "Avec le paiement par carte", ["Avec le ticket de caisse", "Avec le nom de Diệp"]), q("Combien Diệp paie-t-elle pour la nouvelle cafetière ?", "Rien de plus", ["Dix euros de plus", "Cinquante-neuf euros"], "« Je vous la laisse au même prix. »"), q("Que font-ils à la fin ?", "Ils essaient la nouvelle machine", ["Ils vont au café", "Ils appellent un réparateur"]) ]);
  ht("ht3", "JR", "Hội thoại CĐ4, bài 1: làm bánh cho mẹ", () => [
    q("Pourquoi Khánh est-il pressé ?", "Sa mère arrive bientôt", ["La boulangerie va fermer", "Il a faim"]), q("Qui donne des œufs ?", "La voisine", ["Anaïs", "La boulangère"]), q("Pourquoi utilisent-ils un verre ?", "La balance est cassée", ["Ils ont soif", "Ils n'ont pas de bol"]), q("Quelle est l'erreur de Khánh ?", "Il a mis du sel", ["Il a oublié le chocolat", "Il a mis trop d'œufs"]), q("Quelle est la solution à la fin ?", "Acheter un gâteau", ["Refaire le gâteau", "Demander du sucre à la voisine"]) ]);
  ht("ht4", "JR", "Hội thoại CĐ4, bài 2: đôi giày quá đắt", () => [
    q("Combien coûtent les premières baskets ?", "90 euros", ["60 euros", "55 euros"]), q("Pourquoi Tâm n'a-t-il pas assez d'argent ?", "Il a acheté un cadeau", ["Il a acheté des glaces", "Il a perdu son argent"]), q("Pourquoi les autres baskets sont-elles moins chères ?", "Elles sont en promotion", ["Elles sont d'occasion", "Elles ont un défaut"]), q("De quelle couleur sont les baskets de Tâm ?", "Vertes", ["Bleues", "Noires"], "Màu xanh dương đã hết."), q("Que veut Lucas à la fin ?", "Une glace", ["Des baskets", "Un sac"]) ]);
  them({ id: "gta2cd4gt1", bai: M + "giao-tiep", ten: "Mẫu câu: nhà hàng và cửa hàng", consigne: ["Choisissez la phrase qui convient à la situation.", "Chọn câu hợp với tình huống."], cau: () => [
    q("Vous téléphonez au restaurant :", "Je voudrais réserver une table pour ce soir.", ["Je voudrais acheter une table pour ce soir.", "Je voudrais mettre la table ce soir."]), q("Vous ne pouvez pas manger d'œufs :", "Je suis allergique aux œufs.", ["Je n'ai plus d'œufs.", "Les œufs sont en promotion."]), q("Le serveur apporte un mauvais plat :", "Excusez-moi, je n'ai pas commandé ça.", ["Excusez-moi, je n'ai pas encore faim.", "Bravo, c'est très mauvais."]), q("Vous voulez cinq cents grammes de cerises :", "J'en voudrais cinq cents grammes.", ["Je voudrais cinq cents.", "Je les voudrais cinq cents grammes."]),
    q("La robe est trop petite :", "Vous l'avez dans une autre taille ?", ["Vous l'avez dans une autre recette ?", "Vous en avez une plus petite ?"]), q("Vous ne voulez pas acheter tout de suite :", "Je vais réfléchir, merci.", ["Je le prends, merci.", "Je vous rembourse, merci."]), q("Le magasin ne peut pas échanger votre pull. Vous dites :", "Vous pouvez me rembourser, alors ?", ["Je peux l'essayer, alors ?", "Vous l'avez payé, alors ?"]), q("Vous avez aimé le plat de votre amie :", "C'est délicieux, tu me donnes la recette ?", ["C'est dommage, tu me donnes l'addition ?", "C'est cher, tu en reprends ?"]) ] });

  /* ── Ngữ âm ── */
  them({ id: "gta2cd4na1", bai: M + "ngu-am", ten: "Ngữ âm: œuf, en, poisson", consigne: HON, cau: () => [
    q("Dans quel groupe entend-on le « f » ?", "un œuf", ["deux œufs", "des œufs"]), q("Dans « des œufs », la liaison se prononce :", "[z]", ["[s]", "[f]"]), q("Dans « j'en ai », on entend :", "[n] entre « en » et « ai »", ["[z] entre « en » et « ai »", "aucune liaison"]), q("Quel mot a le son [z] ?", "poison", ["poisson", "dessert"], "Một chữ s giữa hai nguyên âm: [z]."), q("Quel mot a la même voyelle que « cent » ?", "viande", ["melon", "poisson"]),
    d("Nous ___ des pâtes ce soir. (manger, hiện tại)", "mangeons", "Giữ e trước o để g vẫn đọc [ʒ].", true), d("Nous ___ la recette maintenant. (commencer, hiện tại)", "commençons", "Thêm móc: ç trước o.", true), d("J'___ du pain tous les jours. (acheter, hiện tại)", "achète", "Vần cuối câm: thêm dấu huyền.", true) ] });

  /* ── Đọc hiểu ── */
  const DOC = ["Lisez le texte, puis répondez aux questions.", "Đọc văn bản rồi trả lời câu hỏi."];
  them({ id: "gta2cd4dh1", bai: M + "doc-hieu", ten: "Đọc: sạp hàng của ông Karim", consigne: DOC, van: van("d1"), cau: () => [
    q("M. Karim vend ses légumes :", "trois fois par semaine", ["tous les jours", "le week-end seulement"]), q("Pourquoi a-t-il été en retard une fois ?", "À cause de la neige", ["Il a trop dormi", "Sa voiture était en panne"]), q("Que demande la dame chaque semaine ?", "Une nouvelle recette", ["Une soupe toute prête", "Des tomates gratuites"]), q("Vrai ou faux ? Le client doit acheter les cartes de recettes.", "Faux", ["Vrai"], "« Il les offre avec les légumes. »"),
    q("Que fait M. Karim avec les fruits trop mûrs ?", "De la confiture", ["Il les jette", "Il les vend moins cher"]), q("Que fait l'association ?", "Elle prépare des repas gratuits", ["Elle vend des légumes", "Elle nettoie la place"]), q("Pour M. Karim, le marché est mieux que le supermarché parce qu'on y :", "parle avec les gens", ["paie moins cher", "trouve plus de choix"]) ] });
  them({ id: "gta2cd4dh2tp", bai: M + "doc-hieu", dt: "TP", ten: "Đọc: một tháng không siêu thị", consigne: DOC, van: van("d2tp"), cau: () => [
    q("Pourquoi l'auteure a-t-elle fait cette expérience ?", "Elle dépensait et jetait trop", ["Le supermarché a fermé", "Elle voulait maigrir"]), q("Avant, elle allait au supermarché :", "deux fois par semaine", ["une fois par mois", "tous les soirs"]), q("Pourquoi la première semaine était-elle difficile ?", "Elle avait peu de temps avant la fermeture du magasin", ["Elle ne savait pas faire de liste", "Les commerçants n'étaient pas gentils"], "Tan làm 18 giờ 30, tiệm đóng 19 giờ."), q("Vrai ou faux ? Maintenant, elle cuisine chaque jour un nouveau plat.", "Faux", ["Vrai"], "« Je cuisine pour trois jours. »"), q("Qu'a-t-elle appris à faire ?", "Du pain", ["Du fromage", "De la confiture"]), q("À la fin du mois, elle a :", "économisé de l'argent", ["dépensé 80 euros en tout", "perdu 80 euros"], "Tiêu ít hơn 80 euro."), q("Aujourd'hui, elle va au supermarché :", "pour les produits de la maison", ["pour les légumes", "pour rien du tout"], "La lessive et le papier.") ] });
  them({ id: "gta2cd4dh2jr", bai: M + "doc-hieu", dt: "JR", ten: "Đọc: đầu bếp ở căng tin", consigne: DOC, van: van("d2jr"), cau: () => [
    q("Au début, les élèves trouvaient la cantine :", "mauvaise", ["trop chère", "trop petite"]), q("Quelle est l'idée de Mme Costa ?", "Cuisiner avec les élèves", ["Fermer la cantine", "Changer de cuisinière"]), q("Quand les élèves cuisinent-ils ?", "Le mercredi", ["Le jeudi", "Tous les jours"]), q("Pourquoi Bảo mange-t-il des courgettes maintenant ?", "Il les a préparées lui-même", ["Mme Costa l'oblige", "Il n'y a rien d'autre"]), q("Combien de fois mange-t-on de vraies frites ?", "Une fois par mois", ["Une fois par semaine", "Jamais"]), q("Vrai ou faux ? On jette plus de nourriture qu'avant.", "Faux", ["Vrai"], "Từ 30 kg còn 8 kg mỗi ngày."), q("Avec l'argent du livre, les élèves veulent acheter :", "un four", ["des carottes", "une nouvelle cantine"]) ] });

  /* ── Luyện dạng đề: Nói phần 3 ── */
  them({ id: "gta2cd4noi1", bai: M + "de-noi-3", ten: "Nói phần 3: phản ứng khi mua bán", consigne: ["Choisissez la meilleure réaction.", "Chọn phản ứng phù hợp nhất."], cau: () => [
    q("« Je n'en ai plus en bleu. » Vous répondez :", "Et en vert, vous en avez ?", ["Je déteste ce magasin.", "Oui, le bleu est beau."]),
    q("« Vous avez le ticket ? » Vous ne l'avez pas. Vous dites :", "Non, mais j'ai payé par carte. Vous pouvez vérifier ?", ["Non.", "Le ticket est très joli."], "Đừng trả lời cụt « Non »: đưa ra cách khác."),
    q("« Le poisson, il n'y en a plus. » Vous dites :", "C'est dommage. Qu'est-ce que vous me conseillez ?", ["Alors, du poisson, s'il vous plaît.", "Je n'ai pas encore mangé."]),
    q("Vous voulez être poli(e) avec le vendeur :", "Je voudrais voir cette montre, s'il vous plaît.", ["Je veux cette montre, vite.", "Donne-moi cette montre."]),
    q("« C'est vingt-cinq euros. » Vous avez vingt euros :", "C'est un peu cher pour moi. Vous avez autre chose ?", ["D'accord, voilà vingt-cinq euros.", "Vingt-cinq, c'est mon âge."]),
    q("Vous prenez la chemise. Quelle phrase termine bien la conversation ?", "Parfait, je la prends. Je peux payer par carte ?", ["Parfait, j'en prends la.", "Parfait, je vais réfléchir."]),
  ] });
  const NOI = ["Lisez la situation. Écoutez dans votre tête la phrase de l'examinateur, puis enregistrez votre réponse : deux ou trois phrases par tour.", "Đọc tình huống. Tưởng tượng giám khảo nói câu đã cho rồi ghi âm câu trả lời: mỗi lượt hai hoặc ba câu."];
  const noi = (id, dt, ten, the, ds) => them({ id, bai: M + "de-noi-3", dt, ten, consigne: NOI, ghiAm: true, van: `<p>${the}</p>`, cau: () => ds.map(([h, m]) => v(h, m)) });
  noi("gta2cd4noi2tp", "TP", "Nói phần 3: đổi một món quần áo", "<strong>Situation.</strong> Vous avez acheté un pantalon samedi. Il est trop court. Vous retournez au magasin pour l'échanger, mais il n'y a plus votre taille. Vous trouvez une solution. L'examinateur joue le rôle du vendeur.", [
    ["1. « Bonjour, je peux vous aider ? » Saluez et expliquez votre problème : quoi, quand, pourquoi.", "Bonjour monsieur. J'ai acheté ce pantalon samedi, dans votre magasin. Je l'ai essayé chez moi et il est trop court. Voici le ticket de caisse."],
    ["2. « D'accord. Qu'est-ce que vous voulez faire ? » Demandez un échange et posez une question.", "Je voudrais l'échanger contre la taille au-dessus, s'il vous plaît. Est-ce que vous en avez encore en noir ?"],
    ["3. « Désolé, je n'en ai plus. J'ai seulement du gris. » Dites votre avis et proposez une autre solution.", "C'est dommage, je n'aime pas beaucoup le gris. Est-ce que vous pouvez en commander un ? Ou alors, je préfère un remboursement."],
    ["4. « Je peux en commander un, il arrive jeudi. » Acceptez, vérifiez le jour et remerciez.", "Très bien, je peux attendre. Donc, je reviens jeudi avec le ticket, c'est ça ? Vous fermez à quelle heure ? Merci beaucoup, monsieur, à jeudi !"],
  ]);
  noi("gta2cd4noi2jr", "JR", "Nói phần 3: mua quà cho bạn", "<strong>Situation.</strong> Tu cherches un cadeau d'anniversaire pour ta meilleure amie. Tu as vingt euros. Tu parles avec la vendeuse et tu choisis. L'examinateur joue le rôle de la vendeuse.", [
    ["1. « Bonjour, tu cherches quelque chose ? » Salue et explique pour qui est le cadeau.", "Bonjour madame ! Oui, je cherche un cadeau pour ma meilleure amie. C'est son anniversaire samedi et elle va avoir treize ans."],
    ["2. « Qu'est-ce qu'elle aime ? » Parle de ses goûts et de ton budget.", "Elle adore dessiner et elle aime aussi les chats. Elle n'aime pas trop les bijoux. J'ai vingt euros, pas plus."],
    ["3. « J'ai cette boîte de crayons, à vingt-six euros. » Réagis au prix et pose une question.", "Oh, elle est magnifique, mais c'est trop cher pour moi. Est-ce que vous en avez une plus petite ? Ou un carnet avec un chat ?"],
    ["4. « J'ai ce carnet à douze euros et ces crayons à sept euros. » Choisis, dis pourquoi et termine la conversation.", "Super, je prends les deux ! Ça fait dix-neuf euros, c'est parfait. Elle peut dessiner tout de suite. Vous pouvez faire un paquet cadeau, s'il vous plaît ? Merci, au revoir !"],
  ]);
  noi("gta2cd4noi3tp", "TP", "Nói phần 3: tổ chức bữa tối cùng nhau", "<strong>Situation.</strong> Vous organisez avec un collègue un dîner pour dix personnes. Vous décidez du menu, des courses et du prix. Vous n'avez pas les mêmes idées. L'examinateur joue le rôle du collègue.", [
    ["1. « Alors, qu'est-ce qu'on prépare pour vendredi ? » Proposez un menu avec une entrée et un plat.", "On peut commencer par une salade de tomates, c'est simple. Et comme plat, je propose un curry de poulet. J'en fais souvent, tout le monde aime ça."],
    ["2. « Du poulet ? Mais Inès ne mange pas de viande ! » Réagissez et trouvez une solution.", "Ah, c'est vrai, j'ai oublié ! Et si on fait un curry de légumes ? On peut mettre le poulet dans un autre plat, comme ça, chacun choisit."],
    ["3. « Bonne idée. Qui fait les courses ? » Partagez le travail et parlez des quantités.", "Moi, je vais au marché jeudi soir. J'achète deux kilos de légumes et un kilo de riz. Toi, tu peux apporter les boissons et du pain ? Il en faut beaucoup, nous sommes dix."],
    ["4. « Et ça va coûter combien ? » Donnez un prix, organisez le paiement et terminez.", "Je pense que ça va coûter environ soixante euros, donc six euros par personne. Je garde les tickets et on partage vendredi. D'accord ? Super, on se retrouve chez moi à dix-huit heures !"],
  ]);
  noi("gta2cd4noi3jr", "JR", "Nói phần 3: xin tăng tiền tiêu vặt", "<strong>Situation.</strong> Tu voudrais plus d'argent de poche. Tu en parles à ta mère. Elle n'est pas d'accord. Vous discutez et vous trouvez une solution. L'examinateur joue le rôle de la mère.", [
    ["1. « Oui, qu'est-ce qu'il y a ? » Explique ce que tu veux.", "Maman, je voudrais te parler de mon argent de poche. J'ai cinq euros par semaine et ce n'est pas assez. Est-ce que je peux en avoir huit ?"],
    ["2. « Huit euros ? Mais qu'est-ce que tu en fais ? » Dis comment tu dépenses ton argent.", "J'achète un goûter le mercredi et je paie le bus pour aller au foot. Après, il ne me reste plus rien. Mes amis vont au cinéma et moi, je n'y vais jamais."],
    ["3. « Tu ne fais rien à la maison ! » Réponds et propose ton aide.", "C'est vrai, je n'aide pas beaucoup. Et si je mets la table tous les soirs ? Je peux aussi faire les courses le samedi avec toi et porter les sacs."],
    ["4. « Hum... Sept euros, et tu fais aussi la vaisselle. » Négocie un peu, puis termine la conversation.", "La vaisselle, seulement le week-end, d'accord ? Sept euros, c'est très bien. Je vais faire des économies pour le cinéma. Merci, maman ! On commence lundi ?"],
  ]);

  /* ── Luyện dạng đề: Đọc bài 3, văn bản hướng dẫn, 6 câu ── */
  const HD = ["Lisez le document, puis répondez aux six questions. Durée conseillée : 7 minutes.", "Đọc văn bản rồi trả lời sáu câu hỏi. Thời gian nên dùng: 7 phút."];
  them({ id: "gta2cd4doc0", bai: M + "de-doc-3", ten: "Đọc bài 3: tìm đúng bước", consigne: CHON, cau: () => [
    q("« Laissez reposer la pâte une heure. » Pendant une heure, il faut :", "ne pas toucher la pâte", ["mélanger la pâte", "faire cuire la pâte"]),
    q("« Ajoutez le persil juste avant de servir. » On met le persil :", "à la fin", ["au début", "pendant la cuisson"]),
    q("« Vous pouvez remplacer le beurre par de l'huile. » L'huile est :", "une autre possibilité", ["obligatoire", "interdite"]),
    q("« Échange possible sous quinze jours, sauf pour les articles en solde. » Qu'est-ce qu'on ne peut pas échanger ?", "Un pull acheté en solde", ["Un pull acheté hier", "Un pull trop petit"]),
    q("« À conserver au frais après ouverture. » Le pot est ouvert, je le mets :", "au frigo", ["dans le placard", "à côté du four"]),
    q("« N'utilisez jamais l'appareil près de l'eau. » Il est interdit de l'utiliser :", "dans la salle de bains, à côté de la douche", ["dans le salon", "avec des amis"]),
  ] });
  them({ id: "gta2cd4doc1", bai: M + "de-doc-3", ten: "Đọc bài 3: công thức bánh crêpe", consigne: HD, van: "<p><strong>Les crêpes de Léa (pour 15 crêpes)</strong></p><p><strong>Ingrédients :</strong> 250 g de farine, 4 œufs, un demi-litre de lait, une pincée de sel, 50 g de beurre.</p><p><strong>1.</strong> Mettez la farine et le sel dans un saladier. Ajoutez les œufs un par un et mélangez.</p><p><strong>2.</strong> Versez le lait petit à petit. Faites fondre le beurre au micro-ondes et ajoutez-le en dernier.</p><p><strong>3.</strong> Laissez reposer la pâte une heure au frigo. Vous êtes pressé ? Trente minutes, c'est assez, mais les crêpes sont moins légères.</p><p><strong>4.</strong> Faites chauffer une poêle avec un peu d'huile. Versez une petite louche de pâte. Faites cuire une minute de chaque côté.</p><p><strong>Conseils :</strong> la première crêpe est souvent ratée, ce n'est pas grave ! Pour des crêpes salées, remplacez le lait par de l'eau. La pâte se garde deux jours au frais, mais pas les crêpes : mangez-les tout de suite.</p>", cau: () => [
    q("Qu'est-ce qu'on mélange en premier ?", "La farine et le sel", ["Le lait et le beurre", "Les œufs et le lait"]),
    q("Quand met-on le beurre ?", "Après le lait", ["Avant les œufs", "Dans la poêle"]),
    q("Pour des crêpes bien légères, la pâte doit rester au frigo :", "une heure", ["trente minutes", "deux jours"]),
    q("Combien de temps une crêpe cuit-elle en tout ?", "Deux minutes", ["Une minute", "Quatre minutes"], "Một phút cho mỗi mặt."),
    q("Pour des crêpes salées, il ne faut pas de :", "lait", ["sel", "farine"], "Thay sữa bằng nước."),
    q("Que peut-on garder deux jours ?", "La pâte", ["Les crêpes", "Le beurre fondu"]),
  ] });
  them({ id: "gta2cd4doc2tp", bai: M + "de-doc-3", dt: "TP", ten: "Đọc bài 3: quy định đổi trả của cửa hàng", consigne: HD, van: "<p><strong>Magasin Mode &amp; Maison : échanges et remboursements</strong></p><p>Vous avez changé d'avis ? Vous avez trente jours pour rapporter votre article.</p><ul><li>L'article ne doit pas être porté ni lavé. Gardez les étiquettes !</li><li>Apportez votre ticket de caisse. Si vous l'avez perdu, nous pouvons seulement vous donner un bon d'achat.</li><li>Le remboursement se fait sur la carte utilisée pour l'achat, en cinq jours. Vous avez payé en espèces ? Nous vous rendons l'argent tout de suite.</li><li>Pour des raisons d'hygiène, les sous-vêtements et les oreillers ne sont ni repris ni échangés.</li><li>Pendant les soldes, les échanges sont possibles pendant sept jours seulement.</li></ul><p><strong>Achats sur Internet :</strong> renvoyez le colis par la poste (4,90 €) ou venez au magasin : c'est gratuit. Le service client est ouvert du lundi au samedi, de 10 h à 19 h, au premier étage.</p>", cau: () => [
    q("Vous avez acheté une lampe le 1er mars, hors soldes. Quand pouvez-vous la rapporter ?", "Le 20 mars", ["Le 15 avril", "Le 1er mai"]),
    q("Vous n'avez plus le ticket. Que donne le magasin ?", "Un bon d'achat", ["De l'argent", "Rien du tout"]),
    q("Vous avez payé en espèces. Vous êtes remboursé :", "immédiatement", ["en cinq jours", "sur votre carte"]),
    q("Quel article ne peut-on jamais échanger ?", "Un oreiller", ["Une robe", "Une lampe"]),
    q("Pendant les soldes, on peut échanger un article pendant :", "une semaine", ["un mois", "cinq jours"]),
    q("Comment rendre un achat Internet sans payer ?", "Aller au magasin", ["Envoyer un colis", "Téléphoner au service client"]),
  ] });
  them({ id: "gta2cd4doc2jr", bai: M + "de-doc-3", dt: "JR", ten: "Đọc bài 3: nội quy căng tin", consigne: HD, van: "<p><strong>Bienvenue à la cantine du collège Prévert !</strong></p><p>Pour bien manger tous ensemble, voici quelques règles.</p><ul><li>Passez votre carte à l'entrée. Vous l'avez oubliée ? Allez au bureau de Mme Roy avant midi, elle vous donne un ticket pour la journée.</li><li>Les élèves de sixième mangent à 11 h 45, les autres à 12 h 30.</li><li>Prenez un plateau, une entrée, un plat, un fruit ou un dessert. Le pain et l'eau sont à volonté.</li><li>Goûtez de tout ! Si vous n'aimez pas, demandez une petite part.</li><li>Il est interdit d'apporter sa nourriture, sauf en cas d'allergie, avec une lettre des parents.</li><li>Les téléphones restent dans les sacs.</li><li>Avant de partir, videz votre plateau : le pain dans le bac jaune, les autres restes dans le bac vert.</li></ul><p>Chaque vendredi, votez pour votre plat préféré : le gagnant revient au menu le mois suivant !</p>", cau: () => [
    q("Tu as oublié ta carte. Que fais-tu ?", "Je vais voir Mme Roy le matin", ["J'appelle mes parents à midi", "Je mange sans carte"]),
    q("Tu es en sixième. À quelle heure manges-tu ?", "À 11 h 45", ["À 12 h", "À 12 h 30"]),
    q("Qu'est-ce qu'on peut prendre plusieurs fois ?", "Du pain", ["Un dessert", "Un plat"], "« À volonté »: lấy bao nhiêu tuỳ thích."),
    q("Qui peut apporter son repas ?", "Un élève allergique avec une lettre", ["Un élève qui n'aime pas le menu", "Tous les élèves le vendredi"]),
    q("Où met-on le pain qui reste ?", "Dans le bac jaune", ["Dans le bac vert", "Dans son sac"]),
    q("Que se passe-t-il avec le plat qui gagne ?", "On le mange encore le mois d'après", ["Il est gratuit", "On le sert tous les vendredis"]),
  ] });

  /* ── Kiểm tra cuối chủ đề: 24 câu máy chấm + 1 bài viết ── */
  const MAIL = "<p>Salut Bình,</p><p>Merci pour ton message ! Tu me demandes des nouvelles de mon nouveau travail : eh bien, je suis serveuse dans un petit restaurant près du port. C'est la première fois que je fais ce travail et, au début, j'ai cassé six verres ! Maintenant, je n'en casse plus.</p><p>Le chef s'appelle Hugo. Il achète tout au marché, le matin, et il change la carte chaque semaine. Personne ne connaît le menu avant midi, même moi ! Sa spécialité, c'est la soupe de poisson. J'en mange presque tous les jours et je l'adore.</p><p>Le seul problème, c'est les horaires : je finis à minuit et je n'ai pas encore trouvé d'appartement dans le quartier. Je rentre à vélo, une demi-heure sous la pluie...</p><p>Viens dîner un soir ! Réserve une table avant jeudi, parce qu'après, il n'y en a plus pour le week-end. Et si tu veux, Hugo peut te donner sa recette. Il ne la donne à personne, mais il m'a dit oui pour toi !</p><p>Je t'embrasse,<br />Sophie</p>";
  them({ id: "gta2cd4kt", bai: M + "kiem-tra", ten: "Kiểm tra cuối Chủ đề 4: Cuisine et achats", consigne: ["Répondez à toutes les questions. Pour la partie lecture, lisez le message de Sophie.", "Trả lời mọi câu hỏi. Ở phần đọc, đọc tin nhắn của Sophie."], van: MAIL, cau: () => [
    q("Vocabulaire. À la fin du repas, on demande :", "l'addition", ["la carte", "l'entrée"]), q("Vocabulaire. Pour couper la viande, il faut :", "un couteau", ["une cuillère", "un couvercle"]), q("Vocabulaire. Avant d'acheter une veste, je peux ___ .", "l'essayer", ["l'échanger", "l'éplucher"]), q("Vocabulaire. Je paie avec des billets : je paie en :", "espèces", ["carte", "promotion"]),
    d("Vocabulaire. Tu peux me donner la ___ de ce gâteau ? (công thức)", "recette"), d("Vocabulaire. Faites cuire les pâtes dans une grande ___ . (cái nồi)", "casserole|marmite"), d("Vocabulaire. Ce pull est trop petit, je voudrais l'___ . (đổi)", "échanger"), d("Vocabulaire. Le samedi, je fais les ___ au marché. (mua đồ ăn)", "courses"),
    q("Grammaire. Je n'aime pas ___ café.", "le", ["de", "du"]), q("Grammaire. Il y a trop ___ sel.", "de", ["du", "le"]), q("Grammaire. Des oranges ? ___ trois.", "J'en ai acheté", ["J'ai en acheté", "Je les ai acheté"]), q("Grammaire. Cette chemise ? Je ___ prends.", "la", ["en", "y"]),
    d("Grammaire. Il n'y a pas ___ beurre dans cette recette.", "de"), d("Grammaire. Tu as un stylo ? Oui, j'en ai ___ .", "un"), d("Grammaire. Je n'ai vu ___ dans le magasin. (không ai)", "personne"), d("Grammaire. Tu as déjà dîné ? Non, ___ . (chưa)", "pas encore"), d("Grammaire. Il est ___ dans un grand restaurant. (đầu bếp, giống đực)", "cuisinier|chef"), d("Grammaire. Du lait ? Il n'y ___ a plus.", "en"),
    q("Lecture. Avant, Sophie :", "n'était pas serveuse", ["travaillait au marché", "était cuisinière"]), q("Lecture. Que fait Hugo le matin ?", "Il fait les courses", ["Il écrit des recettes", "Il casse des verres"]), q("Lecture. Quand Sophie découvre-t-elle le menu ?", "À midi", ["Le soir", "Une semaine avant"], "« Personne ne connaît le menu avant midi, même moi. »"), q("Lecture. Quel est le problème de Sophie ?", "Elle habite loin du restaurant", ["Elle n'aime pas la soupe", "Son vélo est cassé"]), q("Lecture. Pour dîner le week-end, Bình doit :", "réserver avant jeudi", ["arriver avant minuit", "téléphoner samedi"]), q("Lecture. Hugo donne sa recette :", "seulement à Bình", ["à tous ses clients", "à tous les serveurs"]),
    v("Écriture. Vous organisez un dîner chez vous. Vous écrivez à un ami : vous l'invitez, vous donnez le menu, vous lui demandez d'apporter quelque chose et vous dites ce qu'il manque. (60 mots minimum)", "Salut Antoine ! Samedi soir, je fais un dîner chez moi avec quelques amis. Est-ce que tu veux venir ? Je vais préparer une salade, un poulet au citron et une tarte aux pommes. Tu n'es pas allergique, j'espère ! Est-ce que tu peux apporter des boissons ? Du jus, il n'y en a plus à la maison. Et je n'ai pas assez de verres : prends-en quatre, s'il te plaît. Viens vers dix-neuf heures. À samedi ! Lan"),
  ] });
};
