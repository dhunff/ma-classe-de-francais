/* Bài tập Chủ đề 2 Giáo trình A2: Souvenirs. Hội thoại và bài đọc lấy thẳng từ
 * src/content/giaoTrinh/a2/docCd2KyNang.js, đừng chép lại ở đây. */
import { HOI_THOAI, BAI_DOC } from "../../../src/content/giaoTrinh/a2/docCd2KyNang.js";

const CHON = ["Choisissez la bonne réponse.", "Chọn câu trả lời đúng."];
const HON = ["Répondez aux questions et complétez les phrases.", "Trả lời câu hỏi và điền vào chỗ trống."];
const DOI = ["Transformez les phrases comme indiqué.", "Biến đổi câu theo yêu cầu."];
const PC = ["Conjuguez le verbe entre parenthèses au passé composé.", "Chia động từ trong ngoặc ở passé composé."];
const IMP = ["Conjuguez le verbe entre parenthèses à l'imparfait.", "Chia động từ trong ngoặc ở imparfait."];
const VIET = ["Écrivez un petit texte. Relisez-vous avant d'envoyer.", "Viết một đoạn ngắn. Đọc lại trước khi gửi."];
const van = (k) => BAI_DOC[k].van.map((p) => `<p>${p}</p>`).join("");
const thoai = (k) => HOI_THOAI[k].luot.map((l) => `<p><strong>${l.ai} :</strong> ${l.fr}</p>`).join("");

export default ({ them, q, d, v, g }) => {
  const M = "a2-cd2-";
  /* ── Từ vựng ── */
  them({ id: "gta2cd2tv1", bai: M + "tv-tuoi-tho", ten: "Từ vựng: tuổi thơ", consigne: HON, cau: () => [
    g("Associez chaque phrase à un mot.", ["Elle parle et ferme les yeux quand on la couche.", "« Il était une fois une princesse... »", "Un, deux, trois... j'arrive ! Où êtes-vous ?", "Il a mis du sel dans le café de papa."], ["un conte", "une bêtise", "une poupée", "un vélo", "le cache-cache"], [2, 0, 4, 1]),
    q("Je me souviens ___ notre maison.", "de", ["à", "sur"], "Se souvenir de."),
    q("Cet enfant est calme et obéissant. Il est :", "sage", ["têtu", "maladroit"]),
    q("Maman était en colère, elle nous a :", "grondés", ["fêtés", "réunis"]),
    q("« Autrefois » veut dire :", "il y a longtemps", ["la semaine prochaine", "de temps en temps"]),
    d("J'ai passé mon ___ à la campagne. (tuổi thơ)", "enfance"),
    d("Mon ___ préféré était un train en bois. (đồ chơi)", "jouet"),
    d("C'est mon plus beau ___ de vacances. (kỷ niệm)", "souvenir"),
    d("Quand j'étais ___ , j'avais peur du noir. (nhỏ, người nói là nam)", "petit|jeune"),
    d("J'ai appris à faire du ___ à six ans. (xe đạp)", "vélo"),
  ] });
  them({ id: "gta2cd2tv2", bai: M + "tv-truong-cu", ten: "Từ vựng: trường cũ", consigne: HON, cau: () => [
    g("Associez chaque mot à sa définition.", ["un cartable", "la cour", "la rentrée", "un uniforme"], ["le premier jour de l'année scolaire", "les mêmes vêtements pour tous les élèves", "un sac pour les livres et les cahiers", "un résultat sur vingt", "l'endroit où on joue entre les cours"], [2, 4, 0, 1]),
    q("Elle a eu 15 sur 20, elle a ___ son examen !", "réussi", ["passé", "raté"], "Passer un examen chỉ là « đi thi »."),
    q("Mon ___ école est maintenant un musée.", "ancienne", ["vieil", "dernier"], "Ancien đứng trước danh từ: « cũ, trước đây »."),
    q("Il parlait pendant le cours, il a eu une :", "punition", ["rentrée", "bougie"]),
    q("À l'école primaire, le professeur s'appelle :", "le maître ou la maîtresse", ["le camarade", "l'ancien élève"]),
    d("J'ai eu une très bonne ___ en français : 18 sur 20 ! (điểm)", "note"),
    d("On apprenait des poèmes par ___ . (thuộc lòng)", "cœur"),
    d("Le professeur écrit la date au ___ . (bảng)", "tableau"),
    d("Il n'a pas travaillé, alors il a ___ son examen. (thi trượt)", "raté"),
    d("À six ans, je suis entré à l'école ___ . (tiểu học)", "primaire"),
  ] });
  them({ id: "gta2cd2tv3", bai: M + "tv-le-gia-dinh", ten: "Từ vựng: lễ gia đình", consigne: HON, cau: () => [
    g("Associez chaque phrase à une situation.", ["« Félicitations aux mariés ! »", "« Souffle tes bougies ! »", "« C'est une petite fille, elle pèse trois kilos. »", "« Levons nos verres à la santé de Paul ! »"], ["porter un toast", "un anniversaire", "un mariage", "un examen", "une naissance"], [2, 1, 4, 0]),
    q("La cérémonie ___ à dix heures, à la mairie.", "a eu lieu", ["a fait lieu", "est eu lieu"], "Avoir lieu: diễn ra."),
    q("Le jour du mariage, la femme qui se marie est :", "la mariée", ["l'invitée", "la marraine"]),
    q("Mon oncle a parlé devant tout le monde : il a fait un :", "discours", ["cadeau", "gâteau"]),
    q("Le Têt ___ toute la famille.", "réunit", ["souffle", "offre"]),
    d("Papa a ___ ses cinquante ans au restaurant. (ăn mừng, fêter)", "fêté"),
    d("Je lui ai offert un ___ : un livre de cuisine. (món quà)", "cadeau"),
    d("Les ___ sont arrivés à midi. (khách mời)", "invités"),
    d("Offrir du thé aux parents est une ___ de notre région. (phong tục)", "coutume|tradition"),
    d("Le ___ était au chocolat, avec dix bougies. (bánh ngọt)", "gâteau"),
  ] });
  them({ id: "gta2cd2tv4", bai: M + "tv-su-kien", ten: "Từ vựng: sự kiện đáng nhớ", consigne: HON, cau: () => [
    g("Associez chaque phrase à un événement.", ["Nous avons mis tous nos meubles dans un camion.", "La voiture ne marche plus.", "On ne savait plus où était l'hôtel.", "Elle est arrivée la première."], ["gagner une course", "se perdre", "obtenir un diplôme", "déménager", "tomber en panne"], [3, 4, 1, 0]),
    q("Tu es tout mouillé ! Qu'est-ce qui t'est ___ ?", "arrivé", ["passé", "venu"], "Arriver à quelqu'un: xảy ra với ai."),
    q("Le voyage s'est bien :", "passé", ["arrivé", "gagné"]),
    q("Il a plu toute la semaine. ___ , notre hôtel avait une piscine couverte.", "Heureusement", ["Malheureusement", "Autrefois"]),
    q("Un jour qu'on ne peut pas oublier est un jour :", "inoubliable", ["ennuyeux", "impossible"]),
    d("J'ai ___ mon sac dans le train. (làm mất, perdre)", "perdu"),
    d("Il a eu un petit ___ de vélo, mais il va bien. (tai nạn)", "accident"),
    d("C'était la première ___ que je voyais la mer. (lần)", "fois"),
    d("Mes amis m'ont préparé une ___ : ils étaient tous là ! (điều bất ngờ)", "surprise"),
    d("Elle a obtenu son ___ de médecin en 2022. (bằng cấp)", "diplôme"),
  ] });
  them({ id: "gta2cd2tv5", bai: M + "tv-cam-nhan", ten: "Từ vựng: cảm nhận", consigne: HON, cau: () => [
    g("Associez chaque situation à une impression.", ["J'ai pleuré pendant la cérémonie.", "Le film durait trois heures et j'ai dormi.", "Mes mains tremblaient avant de monter sur scène.", "Ouf ! L'examen est fini !"], ["J'avais le trac.", "J'étais ému.", "J'étais jaloux.", "J'étais soulagé.", "C'était ennuyeux."], [1, 4, 0, 3]),
    q("La fête m'a beaucoup :", "plu", ["aimé", "adoré"], "Plaire à quelqu'un: làm ai thích."),
    q("Le repas était froid et cher. C'était :", "décevant", ["émouvant", "magnifique"]),
    q("Je ne t'attendais pas ! Je suis :", "surpris", ["surprenant", "décevant"], "Người thấy ngạc nhiên: surpris. Vật gây ngạc nhiên: surprenant."),
    q("Ce film est très :", "émouvant", ["ému", "déçu"]),
    d("Il y avait une très bonne ___ : tout le monde dansait. (không khí)", "ambiance"),
    d("Du haut de la tour, la vue était ___ ! (tuyệt đẹp)", "magnifique|superbe|splendide"),
    d("Quelle est ta première ___ de Paris ? (ấn tượng)", "impression"),
    d("C'était une belle aventure, je ne ___ rien. (hối tiếc, regretter ở hiện tại)", "regrette"),
    d("Avant le concert, Lina avait le ___ . (run, hồi hộp)", "trac"),
  ] });
  them({ id: "gta2cd2tv6", bai: M + "tv-moc-thoi-gian", ten: "Từ vựng: mốc thời gian", consigne: HON, cau: () => [
    g("Associez les mots qui ont un sens proche.", ["soudain", "ensuite", "à la fin", "autrefois"], ["puis", "avant-hier", "tout à coup", "à cette époque", "finalement"], [2, 0, 4, 3]),
    q("Nous sommes arrivés le 3 mai. ___ , le 4 mai, nous avons visité la ville.", "Le lendemain", ["La veille", "Demain"], "Kể chuyện đã qua: « hôm sau » là le lendemain."),
    q("L'examen était le lundi. ___ , le dimanche, je n'ai pas dormi.", "La veille", ["Le lendemain", "Hier"]),
    q("Aujourd'hui, c'est jeudi. Avant-hier, c'était :", "mardi", ["mercredi", "samedi"]),
    q("Je lisais tranquillement. ___ , quelqu'un a crié.", "Soudain", ["D'habitude", "D'abord"]),
    d("L'année ___ , nous avons déménagé. (năm ngoái)", "dernière|passée"),
    d("D'___ , on a visité le château ; ensuite, on a déjeuné. (đầu tiên)", "abord"),
    d("___ le repas, il a fait un discours. (trong lúc)", "Pendant|Durant"),
    d("À cette ___ , il n'y avait pas de téléphone portable. (thời)", "époque"),
    d("Ce ___-là, il faisait très froid. (ngày hôm đó)", "jour"),
  ] });

  /* ── Ngữ pháp ── */
  let N = M + "np-pc";
  them({ id: "gta2cd2np11", bai: N, ten: "Passé composé: avoir hay être?", consigne: CHON, cau: () => [
    q("Nous ___ arrivés à midi.", "sommes", ["avons", "étons"]),
    q("Elle ___ pris le bus.", "a", ["est", "s'est"]),
    q("Mes sœurs sont ___ à Vinh.", "nées", ["nés", "né"]),
    q("Ils ont ___ un film.", "vu", ["vus", "voir"], "Đi với avoir thì không hợp với chủ ngữ."),
    q("Je ___ ce livre.", "n'ai pas lu", ["n'ai lu pas", "ne suis pas lu"]),
    q("Paul ___ les valises du grenier.", "a descendu", ["est descendu", "a descendé"], "Có bổ ngữ trực tiếp (les valises) nên dùng avoir."),
    q("Hier soir, elle ___ avec ses amis.", "est sortie", ["a sorti", "est sorti"]),
    q("Tu as ___ dormi ?", "bien", ["bon", "bonne"]),
  ] });
  them({ id: "gta2cd2np12", bai: N, ten: "Passé composé: phân từ quá khứ", consigne: ["Écrivez le participe passé du verbe entre parenthèses.", "Viết phân từ quá khứ của động từ trong ngoặc."], cau: () => [
    d("J'ai ___ ta lettre. (recevoir)", "reçu"), d("Il a ___ ses clés sur la table. (mettre)", "mis"), d("Nous avons ___ du thé. (boire)", "bu"), d("Tu as ___ un cadeau à Léa ? (offrir)", "offert"), d("Ils ont ___ deux heures. (attendre)", "attendu"),
    d("J'ai ___ peur. (avoir)", "eu"), d("On a ___ partir très tôt. (devoir)", "dû"), d("Elle a ___ un message. (écrire)", "écrit"), d("Vous avez ___ la vérité ? (dire)", "dit"), d("Le voyage a ___ très long. (être)", "été"),
  ] });
  them({ id: "gta2cd2np13", bai: N, ten: "Passé composé: chia động từ", consigne: PC, cau: () => [
    d("Ma mère ___ en 1970. (naître)", "est née"), d("Nous ___ la maison en bleu. (peindre)", "avons peint", "Peindre: peint."), d("Mes amis ___ à minuit. (partir)", "sont partis"), d("Tu ___ ton examen ? (réussir)", "as réussi"),
    d("Les deux filles ___ dans la neige. (tomber)", "sont tombées"), d("Vous ___ la porte ? (ouvrir)", "avez ouvert"), d("Il ___ professeur. (devenir)", "est devenu"), d("J'___ mes vacances à Huế. (passer)", "ai passé", "Có bổ ngữ trực tiếp nên dùng avoir."),
  ] });
  them({ id: "gta2cd2np14", bai: N, ten: "Viết: cuối tuần vừa rồi", consigne: VIET, cau: () => [
    v("Racontez votre week-end au passé composé. Utilisez au moins huit verbes, dont trois avec être. (60 mots minimum)", "Samedi matin, je suis allée au marché avec ma mère et nous avons acheté des fruits. L'après-midi, j'ai retrouvé deux amies au café. Nous avons beaucoup parlé, puis nous sommes entrées dans une petite librairie. J'ai choisi un roman policier. Dimanche, je ne suis pas sortie : j'ai dormi tard, j'ai lu mon livre et j'ai préparé une grande soupe. Le soir, mon frère est venu dîner."),
  ] });

  N = M + "np-hop-phan-tu";
  them({ id: "gta2cd2np21", bai: N, ten: "Động từ phản thân ở quá khứ: chọn dạng đúng", consigne: CHON, cau: () => [
    q("Je me ___ levé à six heures.", "suis", ["ai", "sommes"]),
    q("Elles se sont ___ à la fête.", "amusées", ["amusés", "amusé"]),
    q("Elle s'est ___ les mains.", "lavé", ["lavée", "lavées"], "Bổ ngữ trực tiếp les mains đứng sau: không hợp."),
    q("Quelle phrase est correcte ?", "Nous ne nous sommes pas perdus.", ["Nous nous ne sommes pas perdus.", "Nous ne nous avons pas perdus."]),
    q("Ils se sont ___ toute la nuit.", "parlé", ["parlés", "parler"], "Parler à quelqu'un: không hợp."),
    q("Les fleurs ? Je les ai ___ au marché.", "achetées", ["acheté", "achetés"]),
    q("La lettre que tu as ___ est très belle.", "écrite", ["écrit", "écrits"], "Que thay cho la lettre, đứng trước động từ."),
    q("Nous avons ___ les photos hier.", "regardé", ["regardées", "regardés"], "Les photos đứng sau: không hợp."),
  ] });
  them({ id: "gta2cd2np22", bai: N, ten: "Động từ phản thân: chia ở passé composé", consigne: ["Conjuguez le verbe entre parenthèses au passé composé. Écrivez aussi le pronom.", "Chia động từ trong ngoặc ở passé composé. Viết cả đại từ."], cau: () => [
    d("Mes parents ___ en 1995. (se marier)", "se sont mariés"), d("Julie ___ à cinq heures. (se réveiller)", "s'est réveillée"), d("Les deux sœurs ___ pour un jouet. (se disputer)", "se sont disputées"), d("Mon frère ___ dans la forêt. (se perdre)", "s'est perdu"),
    d("Paul et moi, nous ___ à l'université. (se rencontrer)", "nous sommes rencontrés"), d("Elle ___ les dents. (se brosser)", "s'est brossé", "Les dents đứng sau: không hợp."), d("La lumière ___ tout à coup. (s'éteindre, participe : éteint)", "s'est éteinte"), d("Ils ___ pendant dix ans. (s'écrire)", "se sont écrit", "Écrire à quelqu'un: không hợp."),
  ] });
  them({ id: "gta2cd2np23", bai: N, ten: "Hợp phân từ: có hay không?", consigne: ["Écrivez le participe passé et faites l'accord si nécessaire.", "Viết phân từ quá khứ, hợp giống và số nếu cần."], cau: () => [
    d("Mes clés ? Je les ai ___ dans le bus. (perdre)", "perdues"), d("Nous avons ___ trois lettres. (recevoir)", "reçu"), d("La robe ? Elle l'a ___ à sa sœur. (offrir)", "offerte"), d("Les amis que j'ai ___ sont venus. (inviter)", "invités"),
    d("Mes tantes sont ___ hier soir. (repartir)", "reparties"), d("Elles ont ___ jusqu'à minuit. (danser)", "dansé"), d("La maison que nous avons ___ était trop petite. (visiter)", "visitée"), d("Tes messages ? Je ne les ai pas ___ . (lire)", "lus"),
  ] });
  them({ id: "gta2cd2np24", bai: N, ten: "Viết: buổi sáng của một ngày quan trọng", consigne: VIET, cau: () => [
    v("Racontez la matinée d'un jour important (examen, mariage, voyage). Utilisez au moins cinq verbes pronominaux au passé composé. (60 mots minimum)", "Le jour de mon examen, je me suis réveillé à cinq heures. Je me suis levé tout de suite, je me suis lavé et je me suis habillé en silence. Ma mère s'est levée aussi : elle s'est occupée du petit déjeuner. À sept heures, nous nous sommes dit au revoir devant la porte. Je me suis dépêché, mais je ne me suis pas trompé de bus. Finalement, tout s'est bien passé !"),
  ] });

  N = M + "np-imparfait";
  them({ id: "gta2cd2np31", bai: N, ten: "Imparfait: chọn dạng đúng", consigne: CHON, cau: () => [
    q("Avant, nous ___ à la campagne.", "habitions", ["habitons", "habitaient"]),
    q("Quand j'___ petit, j'avais un chien.", "étais", ["ai été", "était"]),
    q("Il ___ un grand arbre dans la cour.", "y avait", ["avait", "y était"]),
    q("Mes cousins ___ du piano tous les soirs.", "jouaient", ["jouait", "jouions"]),
    q("Nous ___ des cerises dans le jardin.", "mangions", ["mangeions", "mangeaient"]),
    q("Tu ___ toujours en retard.", "arrivais", ["arrivait", "arriver"]),
    q("À cette époque, il ___ marcher une heure pour aller à l'école.", "fallait", ["faut", "falait"]),
    q("Tous les étés, ma tante ___ des gâteaux.", "faisait", ["faisais", "fesait"]),
  ] });
  them({ id: "gta2cd2np32", bai: N, ten: "Imparfait: chia động từ", consigne: IMP, cau: () => [
    d("Je ___ l'uniforme tous les jours. (porter)", "portais"), d("Vous ___ combien dans la classe ? (être)", "étiez"), d("Ils n'___ pas de voiture. (avoir)", "avaient"), d("On ___ le train à sept heures. (prendre)", "prenait"), d("Nous ___ à dix-sept heures. (finir)", "finissions"),
    d("Je ___ à huit heures. (commencer)", "commençais", "Thêm dấu ç trước a."), d("Elle ___ des contes à ses enfants. (lire)", "lisait"), d("Tu ___ beaucoup de lait. (boire)", "buvais", "Nous buvons, gốc buv-."), d("Mes grands-parents ne ___ jamais. (se disputer)", "se disputaient"), d("Le dimanche, il ___ souvent. (pleuvoir)", "pleuvait"),
  ] });
  them({ id: "gta2cd2np33", bai: N, ten: "Imparfait: ngày nay và ngày xưa", consigne: ["Mettez le verbe de la première phrase à l'imparfait.", "Đổi động từ của câu đầu sang imparfait."], cau: () => [
    d("Aujourd'hui, je vais au travail en voiture. → Avant, j'___ au travail à pied.", "allais"), d("Aujourd'hui, nous regardons des films en ligne. → Avant, nous ___ des films au cinéma.", "regardions"), d("Aujourd'hui, les gens envoient des messages. → Avant, les gens ___ des lettres.", "envoyaient"), d("Aujourd'hui, tu dors six heures. → Avant, tu ___ neuf heures.", "dormais"),
    d("Aujourd'hui, il y a un supermarché. → Avant, il y ___ un petit marché.", "avait"), d("Aujourd'hui, vous vivez seul. → Avant, vous ___ avec vos parents.", "viviez"), d("Aujourd'hui, on peut payer par téléphone. → Avant, on ___ seulement payer en argent liquide.", "pouvait"), d("Aujourd'hui, elle connaît tout le quartier. → Avant, elle ne ___ personne.", "connaissait"),
  ] });
  them({ id: "gta2cd2np34", bai: N, ten: "Viết: nơi tôi lớn lên", consigne: VIET, cau: () => [
    v("Décrivez l'endroit où vous habitiez quand vous étiez enfant et vos habitudes. Utilisez l'imparfait. (60 mots minimum)", "Quand j'étais enfant, j'habitais dans une petite rue calme de Nam Định. Notre maison était étroite, mais il y avait un manguier derrière la cuisine. Tous les matins, une dame vendait du riz gluant devant chez nous et ça sentait très bon. Après l'école, je jouais au foot avec les voisins. Le soir, il faisait chaud, alors tout le monde sortait des chaises et discutait dans la rue."),
  ] });

  N = M + "np-phoi-hop";
  them({ id: "gta2cd2np41", bai: N, ten: "Passé composé hay imparfait: chọn", consigne: CHON, cau: () => [
    q("Je dormais quand le téléphone ___ .", "a sonné", ["sonnait", "sonne"]),
    q("Quand nous sommes sortis, il ___ froid, alors j'ai mis mon manteau.", "faisait", ["a fait", "fait"]),
    q("J'___ dix ans quand on a déménagé.", "avais", ["ai eu", "étais"]),
    q("Soudain, la porte ___ .", "s'est ouverte", ["s'ouvrait", "s'ouvre"]),
    q("D'habitude, elle prenait le bus, mais ce jour-là, elle ___ .", "a marché", ["marchait", "marche"]),
    q("Hier, j'ai fini à six heures, puis je ___ .", "suis rentré", ["rentrais", "rentrer"]),
    q("Pendant que je ___ , il mettait la table.", "cuisinais", ["ai cuisiné", "cuisine"], "Hai việc song song: imparfait cả hai."),
    q("Quand j'étais petit, nous ___ à la mer tous les étés.", "allions", ["sommes allés", "allons"], "Thói quen: imparfait."),
  ] });
  them({ id: "gta2cd2np42", bai: N, ten: "Kể một câu chuyện: chia đúng thì", consigne: ["Lisez l'histoire phrase par phrase. Conjuguez le verbe au passé composé ou à l'imparfait.", "Đọc câu chuyện từng câu. Chia động từ ở passé composé hoặc imparfait."], cau: () => [
    d("1. C'___ un soir de décembre. (être)", "était"), d("2. Il ___ et les rues étaient blanches. (neiger)", "neigeait", "Thêm e trước a: neigeait."), d("3. Je ___ tranquillement chez moi quand j'ai vu une lumière. (rentrer)", "rentrais"), d("4. Un petit chien ___ devant ma porte, il avait l'air triste. (attendre)", "attendait"),
    d("5. Tout à coup, il ___ dans mes bras ! (sauter)", "a sauté"), d("6. J'___ la porte et nous sommes entrés. (ouvrir)", "ai ouvert"), d("7. Il a mangé un morceau de poulet, puis il ___ sur le tapis. (s'endormir, participe : endormi)", "s'est endormi"), d("8. Le lendemain, une voisine ___ à ma porte : c'était son chien ! (frapper)", "a frappé"),
  ] });
  them({ id: "gta2cd2np43", bai: N, ten: "Nền hay việc cắt ngang?", consigne: CHON, cau: () => [
    q("Dans « Il pleuvait quand je suis sorti », le verbe « pleuvait » exprime :", "le décor de l'action", ["une action soudaine", "une action future"]),
    q("Quelle phrase est correcte ?", "J'ai habité dix ans à Huế, puis je suis parti.", ["J'habitais dix ans à Huế, puis je partais.", "J'ai habité dix ans à Huế, puis je partais."]),
    q("« Quand il est entré, nous avons crié : Surprise ! » Que se passe-t-il d'abord ?", "Il entre.", ["Nous crions.", "Les deux en même temps."]),
    q("« Quand il est entré, nous mangions. » Que se passe-t-il d'abord ?", "Nous commençons à manger.", ["Il entre.", "Nous finissons de manger."]),
    q("Quel mot annonce souvent un passé composé ?", "tout à coup", ["d'habitude", "tous les jours"]),
    q("Quelle phrase décrit une habitude ?", "Le jeudi, on mangeait des crêpes.", ["Jeudi, on a mangé des crêpes.", "On a mangé des crêpes ce jour-là."]),
  ] });
  them({ id: "gta2cd2np44", bai: N, ten: "Viết: một chuyện bất ngờ", consigne: VIET, cau: () => [
    v("Racontez une histoire surprenante. Commencez par le décor (imparfait), puis racontez ce qui s'est passé (passé composé). Utilisez « soudain » ou « tout à coup ». (60 mots minimum)", "C'était un dimanche matin, il faisait beau et je me promenais dans le parc avec ma sœur. Elle portait un grand chapeau de paille. Soudain, un singe est descendu d'un arbre et il a pris le chapeau ! Ma sœur a crié et les gens ont ri. Le singe regardait le chapeau, il avait l'air très content. Heureusement, un gardien lui a donné une banane et il a rendu le chapeau."),
  ] });

  N = M + "np-il-y-a-depuis";
  them({ id: "gta2cd2np51", bai: N, ten: "Il y a hay depuis: chọn", consigne: CHON, cau: () => [
    q("Je suis arrivé en France ___ deux ans, en été.", "il y a", ["depuis", "depuis que"]),
    q("J'habite ici ___ 2023 et j'y suis bien.", "depuis", ["il y a", "depuis que"]),
    q("___ il travaille, il se lève tôt.", "Depuis qu'", ["Depuis", "Il y a qu'"]),
    q("Elle ___ le français depuis un an et elle continue.", "apprend", ["a appris", "apprenait"], "Việc còn tiếp: hiện tại."),
    q("Je n'___ Léa depuis un mois.", "ai pas vu", ["ai vu jamais", "ai pas voir"], "Phủ định với depuis: passé composé."),
    q("Ça fait une heure ___ je t'attends !", "que", ["depuis", "quand"]),
    q("« ___ tu habites ici ? » « Depuis cinq ans. »", "Depuis combien de temps", ["Il y a combien de temps", "Pendant quand"]),
    q("Dans quelle phrase « il y a » veut-il dire « cách đây » ?", "Il est parti il y a une heure.", ["Il y a une école ici.", "Il y a trois chaises."]),
  ] });
  them({ id: "gta2cd2np52", bai: N, ten: "Il y a, depuis, que: điền", consigne: ["Complétez avec « il y a », « depuis » ou « que ».", "Điền « il y a », « depuis » hoặc « que »."], cau: () => [
    d("Mes parents se sont mariés ___ trente ans.", "il y a"), d("Elle joue du piano ___ l'enfance.", "depuis"), d("Depuis ___ je fais du sport, je dors mieux.", "que"), d("J'ai vu ce film ___ deux jours.", "il y a"),
    d("Nous sommes amis ___ ce jour-là.", "depuis"), d("Ça fait dix ans ___ nous nous connaissons.", "que"), d("Il pleut ___ ce matin, ça ne s'arrête pas.", "depuis"), d("Le train est parti ___ cinq minutes.", "il y a"),
  ] });
  them({ id: "gta2cd2np53", bai: N, ten: "Il y a, depuis: viết lại câu", consigne: DOI, cau: () => [
    d("Ça fait trois ans que je travaille ici. (depuis) → Je travaille ici ___ .", "depuis trois ans"), d("Nous sommes en 2026. Il est né en 2016. (il y a) → Il est né ___ .", "il y a dix ans|il y a 10 ans"), d("Il est midi. Elle dort et elle s'est couchée à dix heures. (depuis) → Elle dort ___ .", "depuis deux heures|depuis 2 heures|depuis dix heures"), d("J'apprends le français depuis un an. (ça fait) → ___ que j'apprends le français.", "Ça fait un an|Cela fait un an"),
    d("Nous sommes vendredi. Je l'ai rencontré mardi. (il y a) → Je l'ai rencontré ___ .", "il y a trois jours|il y a 3 jours"), d("Il a déménagé et maintenant, il est heureux. (depuis que) → ___ il a déménagé, il est heureux.", "Depuis qu'", "", true),
  ] });
  them({ id: "gta2cd2np54", bai: N, ten: "Viết: tôi và một người bạn cũ", consigne: VIET, cau: () => [
    v("Présentez un(e) ami(e) que vous connaissez depuis longtemps : quand vous vous êtes rencontrés, ce que vous faites ensemble, la dernière fois que vous vous êtes vus. Utilisez il y a, depuis et depuis que. (60 mots minimum)", "Je connais Tâm depuis douze ans. Nous nous sommes rencontrées à l'école primaire : elle était assise à côté de moi et elle parlait tout le temps ! Il y a trois ans, elle est partie étudier à Montréal. Depuis qu'elle habite là-bas, nous nous appelons tous les dimanches. Nous nous sommes vues il y a six mois, pendant les vacances du Têt. Je ne l'ai pas revue depuis, et elle me manque beaucoup."),
  ] });

  /* ── Giao tiếp ── */
  const ht = (k, dt, ten, cau) => them({ id: `gta2cd2${k}${dt.toLowerCase()}`, bai: M + "giao-tiep", dt, ten, consigne: ["Lisez le dialogue, puis répondez aux questions.", "Đọc hội thoại rồi trả lời câu hỏi."], van: thoai(k), cau });
  ht("ht1", "TP", "Hội thoại CĐ2, bài 1: gặp lại sau hai mươi năm", () => [
    q("Où Hélène et Minh se sont-ils connus ?", "À l'école", ["Au marché", "Au travail"]), q("Pourquoi Minh a-t-il appris un poème par cœur ?", "C'était une punition", ["Il aimait la poésie", "C'était pour un spectacle"], "Cô giáo bắt gặp Minh chép vở bạn."), q("Quand Hélène est-elle revenue ?", "Il y a six mois", ["Il y a vingt ans", "Il y a deux ans"]), q("Quel est le métier d'Hélène ?", "Enseignante", ["Vendeuse", "Étudiante"]), q("En septembre, la fille de Minh :", "va entrer dans l'école d'Hélène", ["va partir à Lille", "va changer de classe"]) ]);
  ht("ht2", "TP", "Hội thoại CĐ2, bài 2: kể lại đám cưới", () => [
    q("Qui s'est marié ?", "La cousine de Mai", ["Une collègue de Julien", "La sœur de Mai"]), q("Qu'est-ce que la mariée portait ?", "Une robe de famille", ["Une robe neuve", "Un costume blanc"], "« La robe de sa grand-mère »."), q("Quel problème y a-t-il eu ?", "Une panne d'électricité", ["Un repas froid", "Un invité malade"]), q("Qu'est-ce que l'oncle a fait ?", "De la musique", ["Un discours", "La cuisine"]), q("Pourquoi Mai est-elle fatiguée ?", "Elle a peu dormi", ["Elle a trop travaillé", "Elle a conduit toute la nuit"]) ]);
  ht("ht3", "JR", "Hội thoại CĐ2, bài 1: những tấm ảnh của bà", () => [
    q("Quel âge a Zoé ?", "Douze ans", ["Dix ans", "Quatorze ans"], "« J'avais douze ans. Comme toi ! »"), q("Comment mamie allait-elle à l'école ?", "À pied", ["À vélo", "En bus"]), q("Le jour de la bêtise, les deux enfants :", "ne sont pas allés en classe", ["ont perdu leur uniforme", "ont cassé une fenêtre"]), q("Qui est tombé dans la rivière ?", "Marcel", ["Mamie", "Zoé"]), q("Qui est Marcel aujourd'hui ?", "Le grand-père de Zoé", ["Le voisin de Zoé", "Le professeur de Zoé"]) ]);
  ht("ht4", "JR", "Hội thoại CĐ2, bài 2: buổi diễn ở trường", () => [
    q("Pourquoi Vy n'est-elle pas venue ?", "Elle était malade", ["Elle avait le trac", "Elle avait un examen"]), q("Comment Sarah a-t-elle chanté ?", "Très bien", ["Trop doucement", "Avec des erreurs"]), q("Quel rôle Tom jouait-il ?", "Le roi", ["La reine", "Le professeur"]), q("Pourquoi Tom ne voyait-il plus rien ?", "Sa couronne est tombée sur ses yeux", ["La lumière s'est éteinte", "Il a perdu ses lunettes"]), q("Samedi, Tom et Vy vont :", "regarder la vidéo du spectacle", ["jouer une pièce", "aller au cinéma"]) ]);
  them({ id: "gta2cd2gt1", bai: M + "giao-tiep", ten: "Mẫu câu: hỏi và kể chuyện đã qua", consigne: ["Choisissez la phrase qui convient à la situation.", "Chọn câu hợp với tình huống."], cau: () => [
    q("Votre ami rentre de vacances. Vous demandez :", "C'était comment ?", ["C'est combien ?", "Tu vas où ?"]), q("Votre amie a le bras cassé. Vous demandez :", "Qu'est-ce qui t'est arrivé ?", ["Qu'est-ce que tu es arrivée ?", "Qu'est-ce que tu deviens ?"]), q("Votre ami s'arrête au milieu de son histoire. Vous voulez la suite :", "Et alors ?", ["Voilà, c'est fini.", "Avec plaisir."]), q("« J'ai perdu mon passeport le premier jour ! » Vous répondez :", "Oh, mon pauvre !", ["Félicitations !", "Bon anniversaire !"]),
    q("Vous commencez à raconter un souvenir :", "Je me souviens d'un jour où il neigeait.", ["Je souviens un jour il neige.", "Je me souviens à un jour neigé."]), q("Vous avez beaucoup aimé le spectacle :", "Ça m'a beaucoup plu.", ["Ça m'a beaucoup plaît.", "Je l'ai beaucoup plu."]), q("Vous revoyez une camarade après dix ans :", "Qu'est-ce que tu es devenue ?", ["Qu'est-ce que tu as devenu ?", "Tu viens d'où ?"]), q("Vous terminez votre histoire :", "Finalement, c'était une belle journée.", ["D'abord, c'était une belle journée.", "Il était une fois une belle journée."]) ] });

  /* ── Ngữ âm ── */
  them({ id: "gta2cd2na1", bai: M + "ngu-am", ten: "Ngữ âm: -é hay -ait, je hay j'ai", consigne: HON, cau: () => [
    q("Quels mots se prononcent de la même façon ?", "parlais, parlait, parlaient", ["parlé, parlait, parle", "parle, parlé, parlons"]), q("Quel verbe se termine par le son [e] (comme « ê » tiếng Việt) ?", "j'ai dansé", ["je dansais", "ils dansaient"]), q("Dans « ils ont », la liaison se prononce :", "[z]", ["[s]", "[t]"]), q("Quelle phrase est au passé ?", "J'ai fini mon livre.", ["Je finis mon livre.", "Je vais finir mon livre."], "Chỉ « je » hay « j'ai » cho biết thì."), q("On entend un [s] dans :", "ils sont", ["ils ont", "elles étaient"]),
    q("Hier, il a ___ avec nous.", "dansé", ["dansait", "danser"], "Có trợ động từ a: viết -é."), q("Avant, elle ___ tous les soirs.", "chantait", ["chanté", "chantaient"], "Không có trợ động từ: imparfait."), q("Mes cousins ___ aux billes.", "jouaient", ["jouait", "joué"]) ] });

  /* ── Đọc hiểu ── */
  const DOC = ["Lisez le texte, puis répondez aux questions.", "Đọc văn bản rồi trả lời câu hỏi."];
  them({ id: "gta2cd2dh1", bai: M + "doc-hieu", ten: "Đọc: chiếc hộp bánh quy", consigne: DOC, van: van("d1"), cau: () => [
    q("Où Lucie a-t-elle trouvé la boîte ?", "Dans le grenier", ["Dans le jardin", "Dans un bus"]), q("Qu'est-ce qu'il y avait dans la boîte ?", "Des objets d'enfant et une lettre", ["Des biscuits et des photos", "De l'argent et une montre neuve"]), q("Quand il avait dix ans, le grand-père voulait :", "partir en Amérique", ["devenir marin", "vendre son trésor"]), q("Pourquoi les garçons ne sont-ils pas allés loin ?", "Ils se sont trompés de bus", ["Leurs parents les ont arrêtés", "Le bateau est tombé en panne"], "« Ils ont pris le mauvais bus. »"),
    q("Vrai ou faux ? Les parents ont lu la lettre le soir même.", "Faux", ["Vrai"], "« Personne n'a lu la lettre pendant soixante-cinq ans. »"), q("Quel âge a le grand-père environ ?", "Soixante-quinze ans", ["Soixante-cinq ans", "Cinquante ans"], "Mười tuổi lúc giấu hộp, cộng sáu mươi lăm năm."), q("Quel cadeau Lucie a-t-elle fait à son grand-père ?", "La montre réparée", ["Trois billes", "Un voyage"]) ] });
  them({ id: "gta2cd2dh2tp", bai: M + "doc-hieu", dt: "TP", ten: "Đọc: ngày đầu ở Nantes", consigne: DOC, van: van("d2tp"), cau: () => [
    q("Quand Hải est-il arrivé à Nantes ?", "Un dimanche d'automne", ["Un lundi d'hiver", "Un dimanche d'été"], "« Un dimanche de novembre »."), q("Pourquoi Hải ne demandait-il pas son chemin ?", "Il parlait mal français", ["Il n'y avait personne", "Il connaissait la ville"]), q("Mme Guérin s'est arrêtée quand elle :", "promenait son chien", ["rentrait du travail", "faisait ses courses"]), q("Où était l'appartement de Hải ?", "Loin de cet endroit", ["Dans la même rue", "Chez Mme Guérin"], "« De l'autre côté de la ville »."), q("Comment Hải est-il allé à son appartement ?", "En voiture, avec M. Guérin", ["À pied, avec Mme Guérin", "En bus, tout seul"], "« Son mari m'a conduit à mon appartement. »"), q("Vrai ou faux ? Hải ne voit plus les Guérin.", "Faux", ["Vrai"], "« Je dîne chez eux un dimanche par mois. »"), q("Aujourd'hui, Hải s'arrête quand il voit une personne avec une valise :", "pour l'aider", ["pour lui vendre un plan", "pour lui parler de cuisine"]) ] });
  them({ id: "gta2cd2dh2jr", bai: M + "doc-hieu", dt: "JR", ten: "Đọc: cuộc thi đầu tiên", consigne: DOC, van: van("d2jr"), cau: () => [
    q("Pourquoi Linh ne voulait-elle pas faire de compétition ?", "Elle avait peur de perdre", ["Elle n'aimait pas nager", "Elle n'avait pas le temps"]), q("Qui a inscrit Linh ?", "Son entraîneuse", ["Ses parents", "Une amie"]), q("Dans le bus, Linh :", "restait silencieuse", ["chantait avec les autres", "dormait"], "« Moi, je regardais par la fenêtre. »"), q("Que faisaient ses parents ?", "Ils l'encourageaient avec une pancarte", ["Ils nageaient aussi", "Ils l'attendaient dehors"]), q("Quel est le résultat de Linh ?", "Cinquième", ["Deuxième", "Huitième"]), q("Vrai ou faux ? Linh a nagé plus vite que d'habitude.", "Vrai", ["Faux"], "« J'ai battu mon record de deux secondes. »"), q("À la fin, Linh :", "veut faire une autre course", ["veut arrêter la natation", "veut changer d'entraîneuse"]) ] });

  /* ── Luyện dạng đề ── */
  const V1 = ["Lisez le sujet, faites un plan, puis écrivez votre texte. Durée conseillée : 20 minutes.", "Đọc đề, lập dàn ý rồi viết bài. Thời gian nên dùng: 20 phút."];
  them({ id: "gta2cd2vi1", bai: M + "de-viet-1", ten: "Viết bài 1: tìm ý và sắp xếp", consigne: CHON, cau: () => [
    q("Sujet : « Vous avez visité une ville. Vous écrivez à un ami. Vous racontez votre visite et vous donnez vos impressions. » Combien de choses le sujet demande-t-il ?", "Deux : raconter et donner ses impressions", ["Une : donner des conseils", "Deux : inviter et remercier"]),
    q("Pour ce sujet, quelle phrase donne une impression ?", "J'ai adoré le vieux quartier parce qu'il était calme.", ["Nous avons pris le train de neuf heures.", "Le musée est rue Victor-Hugo."]),
    q("Quelle phrase décrit le décor ?", "Il faisait beau et les rues étaient pleines de monde.", ["Nous avons visité un château.", "Ensuite, j'ai acheté un souvenir."]),
    q("Vous écrivez à un ami. Quelle formule choisissez-vous pour finir ?", "Bises, à bientôt !", ["Cordialement, M. Trần", "Veuillez agréer mes salutations."]),
    q("Quel ordre est logique ?", "D'abord, ensuite, à la fin", ["À la fin, d'abord, ensuite", "Ensuite, à la fin, d'abord"]),
    q("Votre texte fait 42 mots. Que faites-vous ?", "J'ajoute un détail et une impression", ["Je le laisse comme ça", "Je recopie le sujet"], "Bài phải có ít nhất 60 từ."),
  ] });
  them({ id: "gta2cd2vi2tp", bai: M + "de-viet-1", dt: "TP", ten: "Viết bài 1: một bữa tiệc gia đình", consigne: V1, cau: () => [
    v("Vous avez participé à une grande fête de famille. Vous écrivez un message à une amie française. Vous racontez la fête (où, avec qui, ce qui s'est passé) et vous donnez vos impressions. (60 mots minimum)", "Salut Claire ! Je t'écris pour te raconter mon dimanche. Mon grand-père a fêté ses quatre-vingt-cinq ans dans notre maison de campagne. Il faisait beau et nous étions trente ! D'abord, nous avons déjeuné dans le jardin. Ensuite, mes cousins ont chanté une vieille chanson et mon grand-père a pleuré. À la fin, il nous a raconté son enfance. J'étais très émue parce que je ne connaissais pas toutes ces histoires. Et toi, tu vas bien ? Bises, Ngọc"),
  ] });
  them({ id: "gta2cd2vi2jr", bai: M + "de-viet-1", dt: "JR", ten: "Viết bài 1: một ngày hội ở trường", consigne: V1, cau: () => [
    v("Ton collège a organisé une journée spéciale (sport, musique ou cuisine). Tu écris un message à ton ami français. Tu racontes ce que tu as fait et tu donnes tes impressions. (60 mots minimum)", "Salut Léo ! Hier, c'était la journée du sport dans mon collège. Il faisait très chaud et tout le monde portait un tee-shirt de couleur. D'abord, j'ai couru le relais avec ma classe. Ensuite, nous avons joué au ballon contre les professeurs et nous avons gagné ! Le prof de maths est tombé, mais il a beaucoup ri. À la fin, on a mangé des glaces. C'était génial parce qu'on était tous ensemble. Et toi, tu fais du sport ? À bientôt, Minh"),
  ] });
  them({ id: "gta2cd2vi3", bai: M + "de-viet-1", ten: "Viết bài 1: một chuyến đi có sự cố", consigne: V1, cau: () => [
    v("Pendant un voyage, vous avez eu un problème. Vous racontez cette expérience sur un site de voyageurs. Vous expliquez le problème, comment vous avez trouvé une solution et ce que vous avez ressenti. (60 mots minimum)", "Bonjour à tous ! L'été dernier, je suis allée à Lyon avec une amie. Nous étions fatiguées et nous cherchions notre hôtel. Soudain, mon téléphone est tombé dans une fontaine ! Nous n'avions plus l'adresse et j'étais très inquiète. Heureusement, une serveuse nous a aidées : elle a trouvé l'hôtel sur Internet et elle nous a même offert un café. Finalement, c'est mon meilleur souvenir parce que les gens étaient vraiment gentils."),
  ] });
  const NOI = ["Préparez vos idées avec des mots-clés, puis parlez pendant deux minutes environ. Écoutez votre enregistrement.", "Chuẩn bị ý bằng từ khoá rồi nói khoảng hai phút. Nghe lại bài của mình."];
  const noi = (id, dt, ten, ds) => them({ id, bai: M + "de-noi-2", dt, ten, consigne: NOI, ghiAm: true, cau: () => ds.map(([h, m]) => v(h, m)) });
  noi("gta2cd2noi2tp", "TP", "Nói phần 2: kể một kỷ niệm (vous)", [
    ["Une fête de famille. Racontez une fête de famille importante pour vous. C'était quand ? Où ? Qui était là ? Qu'est-ce qui s'est passé ?", "Je vais vous parler du mariage de mon frère. C'était il y a deux ans, en décembre, dans notre village. Il faisait frais, mais il y avait du soleil. Toute la famille était là, environ cent cinquante personnes. Le matin, nous sommes allés chercher la mariée avec des fruits et du thé : c'est une coutume chez nous. Ensuite, nous avons mangé sous une grande tente. Pendant le repas, mon frère a chanté pour sa femme. Il chante très mal, mais tout le monde a applaudi ! J'étais heureux et un peu triste, parce que mon frère n'habite plus avec nous. C'est un souvenir que je ne vais jamais oublier. Voilà, j'ai terminé."],
    ["Une personne importante. Parlez d'une personne importante de votre passé. Qui était-ce ? Comment était-elle ? Qu'est-ce que vous faisiez ensemble ?", "Je vais vous parler de ma première professeure de français, madame Lan. J'avais seize ans et je n'aimais pas étudier. Madame Lan était petite, dynamique et toujours souriante. Elle arrivait en classe avec une guitare et nous chantions des chansons. Un jour, j'ai raté un examen et j'ai pleuré. Elle est restée avec moi après le cours et elle m'a tout expliqué. Grâce à elle, j'ai réussi l'examen suivant. Je ne l'ai pas vue depuis cinq ans, mais je lui écris chaque année en novembre. Elle est importante pour moi parce qu'elle m'a donné confiance."],
  ]);
  noi("gta2cd2noi2jr", "JR", "Nói phần 2: kể một kỷ niệm (tu)", [
    ["Un anniversaire. Raconte un anniversaire que tu as aimé. Tu avais quel âge ? Qui était là ? Qu'est-ce que vous avez fait ?", "Je vais vous parler de mon anniversaire de dix ans. C'était un samedi et il pleuvait beaucoup. Je voulais faire un pique-nique au parc avec mes copains, alors j'étais très déçu. Mais ma mère a eu une idée : nous avons fait le pique-nique dans le salon ! Nous avons mis une grande nappe par terre et mon père a imité les oiseaux. Ensuite, nous avons joué à cache-cache dans toute la maison. Mon ami Bin s'est caché dans une armoire et il s'est endormi ! On l'a cherché pendant une heure. C'était mon meilleur anniversaire parce qu'on a beaucoup ri."],
    ["Ton ancienne école. Parle de ton école primaire. Comment était-elle ? Qu'est-ce que tu faisais pendant la récréation ? Tu as un souvenir particulier ?", "Je vais vous parler de mon école primaire. Elle était petite et jaune, avec un grand arbre dans la cour. Nous étions trente-cinq dans la classe. Ma maîtresse s'appelait madame Hoa, elle était gentille mais sévère. Pendant la récréation, je jouais à la corde avec mes amies ou nous achetions des bonbons. Un jour, un oiseau est entré dans la classe pendant un contrôle de maths. Tout le monde a crié et la maîtresse est montée sur une chaise ! Finalement, on n'a pas fini le contrôle. J'aimais beaucoup cette école parce que tous mes amis étaient là."],
  ]);
  const TB = ["Lisez le message, puis choisissez la bonne réponse. Durée conseillée : 7 minutes.", "Đọc tin nhắn rồi chọn câu trả lời đúng. Thời gian nên dùng: 7 phút."];
  them({ id: "gta2cd2doc1", bai: M + "de-doc-2", ten: "Đọc bài 2: email của Antoine", consigne: TB, van: "<p><strong>De :</strong> Antoine<br /><strong>À :</strong> Phúc<br /><strong>Objet :</strong> Enfin des nouvelles !</p><p>Salut Phúc,</p><p>Je suis désolé de répondre si tard. Je n'avais pas Internet : nous avons déménagé il y a trois semaines ! Avant, nous habitions en centre-ville, tu te souviens ? Notre appartement était petit et il y avait du bruit toute la nuit. Maintenant, nous avons une maison avec un jardin, à vingt minutes de Rennes.</p><p>Le jour du déménagement, il pleuvait et le camion est tombé en panne. Nous avons attendu deux heures sur la route. Heureusement, mes cousins sont venus avec leurs voitures. Le soir, nous étions épuisés, mais nous avons mangé une pizza par terre, au milieu des cartons. C'était très drôle !</p><p>En rangeant mes affaires, j'ai retrouvé les photos de notre voyage à Đà Lạt. Tu dormais sur toutes les photos !</p><p>Est-ce que tu peux venir pour les vacances d'avril ? Il y a une chambre pour toi. Apporte ton maillot de bain, la mer est à une heure.</p><p>À très vite,<br />Antoine</p>", cau: () => [
    q("Pourquoi Antoine répond-il tard ?", "Il n'avait pas de connexion", ["Il était malade", "Il était en voyage"]), q("Quel était le problème de l'ancien logement ?", "Il était bruyant", ["Il était trop loin de la ville", "Il était trop grand"]), q("Où habite Antoine maintenant ?", "Dans une maison près de Rennes", ["Dans un appartement en centre-ville", "Dans une maison au bord de la mer"], "Biển cách một giờ, không phải ngay cạnh nhà."),
    q("Qui a aidé la famille le jour du déménagement ?", "Des cousins", ["Des voisins", "Phúc"]), q("Qu'est-ce qu'Antoine a retrouvé ?", "Des photos de voyage", ["Un maillot de bain", "Une vieille lettre"]), q("Antoine écrit surtout pour :", "donner des nouvelles et inviter Phúc", ["demander de l'aide pour déménager", "vendre son appartement"]) ] });
  them({ id: "gta2cd2doc2tp", bai: M + "de-doc-2", dt: "TP", ten: "Đọc bài 2: thư của một đồng nghiệp cũ", consigne: TB, van: "<p><strong>De :</strong> Sylvie Garnier<br /><strong>À :</strong> Hương<br /><strong>Objet :</strong> Merci !</p><p>Chère Hương,</p><p>Je t'écris pour te remercier, toi et toute l'équipe. Vendredi, je pensais boire un simple café avec vous. Quand j'ai ouvert la porte de la salle et que j'ai vu tout le monde, je n'ai pas pu parler ! C'était une vraie surprise.</p><p>J'ai travaillé vingt-huit ans dans ce magasin. Au début, nous étions quatre et nous écrivions toutes les commandes à la main. Je me souviens de ton premier jour : tu avais le trac et tu as cassé un vase ! Aujourd'hui, c'est toi la responsable et je suis très fière de toi.</p><p>Le vélo que vous m'avez offert est magnifique. Je l'ai déjà essayé dimanche, au bord du canal. Depuis que je suis à la retraite, je me lève à neuf heures, quel bonheur !</p><p>Je prépare un déjeuner chez moi le samedi 16. Peux-tu demander aux collègues qui veut venir ? Je voudrais le savoir avant mercredi.</p><p>Je t'embrasse,<br />Sylvie</p>", cau: () => [
    q("Que s'est-il passé vendredi ?", "Une fête surprise pour Sylvie", ["Le premier jour de Hương", "Une réunion avec des clients"]), q("Pourquoi Sylvie a-t-elle quitté le magasin ?", "Elle a pris sa retraite", ["Elle a changé d'entreprise", "Elle était malade"]), q("Quand Sylvie a commencé, l'équipe était :", "petite", ["très grande", "déjà dirigée par Hương"], "« Nous étions quatre. »"),
    q("Le premier jour, Hương :", "a cassé un objet", ["est arrivée en retard", "a vendu un vélo"]), q("Quel cadeau Sylvie a-t-elle reçu ?", "Un vélo", ["Un vase", "Un voyage"]), q("Qu'est-ce que Sylvie demande à Hương ?", "De demander qui vient", ["De préparer le déjeuner", "De venir mercredi"]) ] });
  them({ id: "gta2cd2doc2jr", bai: M + "de-doc-2", dt: "JR", ten: "Đọc bài 2: thư của bạn cùng trại", consigne: TB, van: "<p><strong>De :</strong> Manon<br /><strong>À :</strong> Chi<br /><strong>Objet :</strong> La rentrée</p><p>Coucou Chi !</p><p>Merci pour ta carte, je l'ai mise au-dessus de mon bureau. Moi, j'ai fait ma rentrée lundi dans un nouveau collège. La veille, je n'ai presque pas dormi !</p><p>Le matin, je me suis trompée de salle et je suis entrée dans un cours de quatrième. Tout le monde m'a regardée. J'avais tellement honte ! Mais une fille s'est levée et elle m'a accompagnée jusqu'à ma classe. Elle s'appelle Jade et, depuis, on mange ensemble tous les midis.</p><p>Les professeurs sont sympas, sauf un : il donne des devoirs tous les jours. L'année dernière, dans mon ancien collège, on n'avait jamais de devoirs le vendredi !</p><p>Est-ce que tu te souviens de notre chanson de la colo ? Je voudrais la chanter au spectacle de décembre, mais j'ai oublié la fin. Tu peux me l'écrire, s'il te plaît ?</p><p>Gros bisous,<br />Manon</p>", cau: () => [
    q("Comment Manon a-t-elle dormi avant la rentrée ?", "Très mal", ["Très bien", "Chez une amie"]), q("Pourquoi Manon avait-elle honte ?", "Elle est entrée dans la mauvaise salle", ["Elle a oublié ses devoirs", "Elle a mal chanté"]), q("Qui est Jade ?", "Une nouvelle amie", ["Une professeure", "Une amie de la colo"]),
    q("Dans l'ancien collège de Manon, le vendredi, il n'y avait pas :", "de devoirs", ["de cours", "de cantine"]), q("Où Manon a-t-elle rencontré Chi ?", "En colonie de vacances", ["Dans son nouveau collège", "Pendant un spectacle"], "« Notre chanson de la colo »."), q("Qu'est-ce que Manon demande à Chi ?", "La fin d'une chanson", ["Une carte postale", "De venir au spectacle"]) ] });

  /* ── Kiểm tra cuối chủ đề: 24 câu máy chấm + 1 bài viết ── */
  const MAIL = "<p>Salut Lucas,</p><p>Tu m'as demandé mon meilleur souvenir de vacances. Le voici ! J'avais onze ans et je passais l'été chez ma tante, en Bretagne. Tous les matins, mon cousin Yann et moi, nous allions à la plage avec un vieux seau rouge.</p><p>Un jour, nous avons trouvé une bouteille dans le sable. À l'intérieur, il y avait un message d'une petite fille espagnole : elle s'appelait Alba et elle cherchait un ami. Yann ne voulait pas répondre, il pensait que c'était une blague. Moi, j'ai écrit une lettre le soir même.</p><p>Trois semaines plus tard, j'ai reçu une réponse avec une photo. Nous nous sommes écrit pendant six ans ! Et l'année dernière, je suis enfin allée la voir à Bilbao. Nous nous sommes reconnues tout de suite à la gare. C'était très émouvant.</p><p>Et toi, quel est ton plus beau souvenir ? Raconte-moi !</p><p>Bises,<br />Vân</p>";
  them({ id: "gta2cd2kt", bai: M + "kiem-tra", ten: "Kiểm tra cuối Chủ đề 2: Souvenirs", consigne: ["Répondez à toutes les questions. Pour la partie lecture, lisez le message de Vân.", "Trả lời mọi câu hỏi. Ở phần đọc, đọc tin nhắn của Vân."], van: MAIL, cau: () => [
    q("Vocabulaire. Je me souviens ___ mon premier vélo.", "de", ["à", "du"]), q("Vocabulaire. Elle a travaillé dur et elle a ___ son examen : 17 sur 20 !", "réussi", ["raté", "passé"]), q("Vocabulaire. Le mariage ___ en juin, dans un petit village.", "a eu lieu", ["a passé", "est arrivé à"]), q("Vocabulaire. Nous sommes partis le 10. ___ , le 11, il a neigé.", "Le lendemain", ["La veille", "Hier"]),
    d("Vocabulaire. J'ai passé mon ___ à la campagne, jusqu'à douze ans. (tuổi thơ)", "enfance"), d("Vocabulaire. Il y avait une bonne ___ , tout le monde chantait. (không khí)", "ambiance"), d("Vocabulaire. La voiture est tombée en ___ sur la route. (hỏng)", "panne"), d("Vocabulaire. Il a soufflé ses vingt ___ . (nến)", "bougies"),
    q("Grammaire. Ma sœur ___ hier soir.", "est partie", ["a parti", "est parti"]), q("Grammaire. Les photos ? Je les ai ___ en mai.", "prises", ["pris", "prise"]), q("Grammaire. Je lisais quand tu ___ .", "as appelé", ["appelais", "appelles"]), q("Grammaire. Il est arrivé ___ trois jours, lundi matin.", "il y a", ["depuis", "dans"]),
    d("Grammaire. Nous ___ du thé. (boire, passé composé)", "avons bu"), d("Grammaire. Elles ___ à la fête. (s'amuser, passé composé)", "se sont amusées"), d("Grammaire. Avant, on ___ à l'école à pied. (aller, imparfait)", "allait"), d("Grammaire. Quand j'___ petit, j'avais un chat. (être, imparfait)", "étais"), d("Grammaire. J'apprends le français ___ un an et je continue. (được một năm rồi)", "depuis"), d("Grammaire. Soudain, la lumière ___ . (revenir, passé composé)", "est revenue"),
    q("Lecture. Où Vân passait-elle ses vacances ?", "Chez sa tante", ["Chez une amie espagnole", "À l'hôtel"]), q("Lecture. Qu'est-ce que les enfants ont trouvé ?", "Un message dans une bouteille", ["Un vieux seau", "Une photo"]), q("Lecture. Pourquoi Yann ne voulait-il pas répondre ?", "Il pensait à une blague", ["Il n'aimait pas écrire", "Il ne parlait pas espagnol"]), q("Lecture. Vân et Alba se sont écrit pendant :", "six ans", ["trois semaines", "onze ans"]), q("Lecture. L'année dernière, Vân :", "a rencontré Alba", ["a retrouvé la bouteille", "a déménagé à Bilbao"]), q("Lecture. Vân demande à Lucas de :", "raconter un souvenir", ["venir en Bretagne", "écrire à Alba"]),
    v("Écriture. Vous répondez à Vân : vous racontez votre plus beau souvenir de vacances (où, avec qui, ce qui s'est passé) et vous dites pourquoi vous ne l'avez pas oublié. (60 mots minimum)", "Salut Vân ! Ton histoire est incroyable ! Moi, mon plus beau souvenir, c'est une nuit en montagne. J'avais quatorze ans et je campais avec mon père. Il faisait froid et nous n'arrivions pas à dormir. Vers deux heures, nous sommes sortis de la tente et nous avons vu des centaines d'étoiles. Mon père m'a montré la Grande Ourse, puis nous avons bu un chocolat chaud. Je n'ai pas oublié cette nuit parce que nous avons parlé jusqu'au matin. Bises, Lucas"),
  ] });
};
