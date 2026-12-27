/* Bài tập Chủ đề 8 Giáo trình A2: Culture et médias. Hội thoại và bài đọc lấy thẳng từ
 * src/content/giaoTrinh/a2/docCd8KyNang.js, đừng chép lại ở đây. */
import { HOI_THOAI, BAI_DOC } from "../../../src/content/giaoTrinh/a2/docCd8KyNang.js";

const CHON = ["Choisissez la bonne réponse.", "Chọn câu trả lời đúng."];
const HON = ["Répondez aux questions et complétez les phrases.", "Trả lời câu hỏi và điền vào chỗ trống."];
const VIET = ["Écrivez un petit texte. Relisez-vous avant d'envoyer.", "Viết một đoạn ngắn. Đọc lại trước khi gửi."];
const van = (k) => BAI_DOC[k].van.map((p) => `<p>${p}</p>`).join("");
const luotThoai = (ds) => ds.map(([ai, fr]) => `<p><strong>${ai} :</strong> ${fr}</p>`).join("");
const thoai = (k) => luotThoai(HOI_THOAI[k].luot.map((l) => [l.ai, l.fr]));

export default ({ them, q, d, v, g }) => {
  const M = "a2-cd8-";
  /* ── Từ vựng ── */
  them({ id: "gta2cd8tv1", bai: M + "tv-phim", ten: "Từ vựng: phim ảnh", consigne: HON, cau: () => [
    g("Quel genre de film est-ce ?", ["Un inspecteur cherche un voleur.", "On apprend la vie des baleines.", "Le public rit du début à la fin.", "Une maison vide, la nuit, et quelqu'un crie."], ["un documentaire", "un film d'horreur", "un film policier", "une séance", "une comédie"], [2, 0, 4, 1]),
    q("La personne qui fait le film, c'est :", "le réalisateur", ["le spectateur", "le personnage"]),
    q("Harry Potter est :", "un personnage", ["une personne", "un épisode"], "Người trong truyện là personnage."),
    q("Le film est en anglais, avec le texte en français en bas. Il y a des :", "sous-titres", ["séances", "scènes"]),
    q("De quoi ___ ce film ?", "parle", ["raconte", "dit"]),
    d("La prochaine ___ commence à vingt heures. (suất chiếu)", "séance"),
    d("Cette ___ joue très bien, elle a gagné un prix. (nữ diễn viên)", "actrice"),
    d("Hier soir, j'ai regardé trois ___ de ma série. (tập phim)", "épisodes"),
    d("Les enfants regardent un dessin ___ . (phim hoạt hình)", "animé"),
    d("Il joue le ___ d'un médecin. (vai diễn)", "rôle"),
  ] });
  them({ id: "gta2cd8tv2", bai: M + "tv-sach", ten: "Từ vựng: sách", consigne: HON, cau: () => [
    g("Associez chaque définition à un mot.", ["Une histoire avec des dessins et des bulles.", "Une histoire courte.", "Un long livre qui raconte une histoire.", "Un petit texte qu'on apprend souvent par cœur à l'école."], ["un poème", "un roman", "une couverture", "une bande dessinée", "une nouvelle"], [3, 4, 1, 0]),
    q("Je veux acheter un livre. Je vais à la :", "librairie", ["bibliothèque", "lecture"]),
    q("À la bibliothèque, on peut ___ des livres.", "emprunter", ["acheter", "vendre"]),
    q("La personne qui écrit un livre, c'est :", "l'auteur", ["le lecteur", "le chapitre"]),
    q("Sur la couverture, on peut lire :", "le titre", ["le premier chapitre", "la fin de l'histoire"]),
    d("Mon ___ préféré raconte la vie d'un marin. (tiểu thuyết)", "roman"),
    d("Je lis un ___ avant de dormir. (chương)", "chapitre"),
    d("Cette ___ écrit des livres pour enfants. (nữ nhà văn)", "écrivaine|autrice"),
    d("J'ai choisi ce livre pour sa ___ : elle est magnifique ! (bìa sách)", "couverture"),
    d("Je dois ___ ces livres à la bibliothèque avant lundi. (trả lại)", "rendre|rapporter"),
  ] });
  them({ id: "gta2cd8tv3", bai: M + "tv-am-nhac", ten: "Từ vựng: âm nhạc", consigne: HON, cau: () => [
    g("Complétez chaque phrase avec le bon mot.", ["Quatre amis qui jouent ensemble, c'est...", "Trois jours de concerts, c'est...", "Le texte d'une chanson, ce sont...", "Une chanson que tout le monde connaît, c'est..."], ["les paroles", "un succès", "un groupe", "une voix", "un festival"], [2, 4, 0, 1]),
    q("Elle joue ___ violon.", "du", ["au", "le"], "Nhạc cụ: jouer de."),
    q("Il joue ___ guitare dans un groupe.", "de la", ["à la", "la"]),
    q("À la fin du concert, le public :", "applaudit", ["répète", "enregistre"]),
    q("J'écoute ___ radio tous les matins.", "la", ["à la", "de la"], "écouter không có giới từ."),
    d("Il chante bien, il a une belle ___ . (giọng)", "voix"),
    d("Le ___ aura lieu dans le stade. (buổi hoà nhạc)", "concert"),
    d("Quel est le nom de cette ___ ? Je l'entends partout. (bài hát)", "chanson"),
    d("Cette ___ chante en français et en vietnamien. (nữ ca sĩ)", "chanteuse"),
    d("Le piano est un ___ de musique. (nhạc cụ)", "instrument"),
  ] });
  them({ id: "gta2cd8tv4", bai: M + "tv-di-choi", ten: "Từ vựng: đi chơi", consigne: HON, cau: () => [
    g("Où vont ces personnes ?", ["Léo veut voir des clowns.", "Mina veut voir des tableaux.", "Les Roux veulent faire des manèges toute la journée.", "Paul veut voir une pièce de Molière."], ["au théâtre", "à la librairie", "au cirque", "au parc d'attractions", "au musée"], [2, 4, 3, 0]),
    q("Il n'y a plus de place. La séance est :", "complète", ["réduite", "ouverte"]),
    q("Les étudiants paient moins cher : ils ont un :", "tarif réduit", ["billet complet", "prix public"]),
    q("Dimanche, je ___ ma grand-mère.", "rends visite à", ["visite à", "assiste à"], "visiter dùng cho nơi chốn."),
    q("Nous avons assisté ___ un très beau spectacle.", "à", ["de", "dans"]),
    d("L'___ de photos est ouverte jusqu'au 30 mai. (triển lãm)", "exposition|expo"),
    d("Le spectacle aura ___ dans le jardin. (diễn ra)", "lieu"),
    d("L'___ est gratuite le premier dimanche du mois. (vé vào cửa)", "entrée"),
    d("Je te ___ d'aller au musée samedi. (đề nghị, hiện tại)", "propose"),
    d("La ___ de théâtre dure deux heures. (vở kịch)", "pièce"),
  ] });
  them({ id: "gta2cd8tv5", bai: M + "tv-mang-xa-hoi", ten: "Từ vựng: mạng xã hội", consigne: HON, cau: () => [
    g("Associez chaque action à un verbe.", ["Je mets une nouvelle photo en ligne.", "J'envoie la vidéo d'un ami à tout le monde.", "J'efface une vieille photo.", "Je regarde tout ce que ce chanteur publie."], ["suivre", "partager", "réparer", "publier", "supprimer"], [3, 1, 4, 0]),
    q("Je l'ai lu ___ Internet.", "sur", ["dans", "à"]),
    q("« Je suis cette actrice depuis un an. » Ici, « suis » vient du verbe :", "suivre", ["être", "savoir"]),
    q("Il ne faut donner à personne :", "son mot de passe", ["son avis", "son commentaire"]),
    q("Une information que tout le monde répète, mais qui n'est pas sûre, c'est :", "une rumeur", ["un profil", "un compte"]),
    d("Elle a changé sa photo de ___ . (trang cá nhân)", "profil"),
    d("Notre club a trois cents ___ . (người theo dõi)", "abonnés"),
    d("J'ai lu tous les ___ sous ta vidéo. (bình luận)", "commentaires"),
    d("Pour jouer en ligne, il faut créer un ___ . (tài khoản)", "compte"),
    d("Je ne publie rien sur ma vie ___ . (đời tư)", "privée"),
  ] });
  them({ id: "gta2cd8tv6", bai: M + "tv-cong-nghe", ten: "Từ vựng: đồ công nghệ", consigne: HON, cau: () => [
    g("Ça sert à quoi ?", ["un chargeur", "un clavier", "un casque", "un écran"], ["à écouter de la musique", "à voir les images", "à écrire", "à imprimer une page", "à recharger la batterie"], [4, 2, 0, 1]),
    q("Le contraire de « allumer », c'est :", "éteindre", ["télécharger", "enregistrer"]),
    q("Mon téléphone ne marche plus. Il est :", "en panne", ["en ligne", "en pause"]),
    q("Cet appareil sert ___ faire des photos.", "à", ["pour", "de"]),
    q("Avant de fermer votre document, il faut :", "l'enregistrer", ["l'éteindre", "le réparer"]),
    d("Je n'ai plus de ___ , mon téléphone va s'éteindre ! (pin)", "batterie"),
    d("J'ai ___ une application pour apprendre le français. (tải về, quá khứ)", "téléchargé"),
    d("Le technicien va ___ mon ordinateur. (sửa)", "réparer"),
    d("L'___ de ma tablette est cassé. (màn hình)", "écran"),
    d("Je n'arrive pas à me ___ au wifi. (kết nối)", "connecter"),
  ] });
  them({ id: "gta2cd8tv7", bai: M + "tv-bao-chi", dt: "TP", ten: "Từ vựng: báo chí", consigne: HON, cau: () => [
    g("Qui parle ?", ["« Bonsoir et bienvenue dans notre émission ! »", "« J'ai écrit cet article en deux jours. »", "« Achetez deux shampoings, le troisième est gratuit ! »", "« J'ai reçu mon magazine ce matin. »"], ["une abonnée", "une publicité", "un acteur", "un présentateur", "une journaliste"], [3, 4, 1, 0]),
    q("Mon émission préférée passe sur la ___ 5.", "chaîne", ["radio", "page"]),
    q("Pour connaître l'avis des gens, on fait :", "un sondage", ["un titre", "un podcast"]),
    q("___ la météo, il va pleuvoir demain.", "Selon", ["Pour que", "Avis"]),
    q("Je me suis abonné ___ un magazine de cuisine.", "à", ["de", "sur"]),
    d("J'ai lu un ___ sur les jardins de la ville. (bài báo)", "article"),
    d("Cette ___ passe à la télé le dimanche soir. (chương trình)", "émission"),
    d("Je regarde les ___ à vingt heures. (tin tức)", "informations|infos"),
    d("Mon grand-père achète le ___ tous les matins. (báo)", "journal"),
    d("Il y a trop de ___ pendant le film ! (quảng cáo)", "publicité|pub|publicités|pubs"),
  ] });
  them({ id: "gta2cd8tv8", bai: M + "tv-tro-choi", dt: "JR", ten: "Từ vựng: trò chơi", consigne: HON, cau: () => [
    g("Que dit chaque joueur ?", ["Il a perdu.", "Il est bloqué.", "Il veut continuer.", "Il veut jouer aussi."], ["« Je n'arrive pas à passer ce niveau ! »", "« Passe-moi la manette ! »", "« Il n'y a plus de pages. »", "« Bravo, tu es plus fort que moi. »", "« Encore une partie ! »"], [3, 0, 4, 1]),
    q("Le samedi, on joue ___ cartes.", "aux", ["des", "les"], "Trò chơi: jouer à."),
    q("Les échecs sont :", "un jeu de société", ["un jeu vidéo", "un manga"]),
    q("Il a deux cents cartes de foot. Il les :", "collectionne", ["perd", "télécharge"]),
    q("Je n'ai rien à faire, je :", "m'ennuie", ["m'amuse", "gagne"]),
    d("Encore une ___ et j'arrête ! (ván)", "partie"),
    d("J'ai ___ contre ma petite sœur, quelle honte ! (thua, quá khứ)", "perdu"),
    d("Ma ___ ne marche plus, je ne peux pas jouer. (máy chơi game / tay cầm)", "console|manette"),
    d("Le ___ de ce livre a treize ans et un chien magique. (nhân vật chính, anh hùng)", "héros"),
    d("Le ___ de théâtre se réunit le mardi. (câu lạc bộ)", "club"),
  ] });

  /* ── Ngữ pháp ── */
  let N = M + "np-y-kien";
  them({ id: "gta2cd8np11", bai: N, ten: "Nêu ý kiến: chọn", consigne: CHON, cau: () => [
    q("Je pense ___ ce film est trop long.", "que", ["de", "qui"]),
    q("___ , cette exposition est ratée.", "À mon avis", ["Mon avis", "À mon avis que"]),
    q("Je trouve ___ .", "cette chanson très belle", ["cette chanson que belle", "que cette chanson belle"]),
    q("Tu ___ raison, c'est trop cher.", "as", ["es", "fais"]),
    q("Nous ___ d'accord avec vous.", "sommes", ["avons", "faisons"]),
    q("Pour demander un avis, on dit :", "Qu'est-ce que tu en penses ?", ["Qu'est-ce que tu fais ?", "Tu penses à quoi ?"]),
    q("Quelle phrase donne un avis avec une raison ?", "J'aime ce livre parce qu'il est drôle.", ["J'ai lu ce livre en deux jours.", "Je trouve ce livre vraiment très bon."]),
    q("Quelle phrase est correcte ?", "Je crois qu'elle est partie.", ["Je crois elle est partie.", "Je crois que elle est partie."]),
  ] });
  them({ id: "gta2cd8np12", bai: N, ten: "Nêu ý kiến: điền", consigne: ["Complétez avec un seul mot.", "Điền một từ."], cau: () => [
    d("Je trouve ___ les acteurs jouent bien.", "que"),
    d("À mon ___ , il faut réserver.", "avis"),
    d("Je ne suis pas d'___ avec toi. (đồng ý)", "accord"),
    d("Tu as ___ , ce musée est génial. (đúng, có lý)", "raison"),
    d("Je pense ___ il viendra ce soir.", "qu'"),
    d("Et vous, qu'est-ce que vous en ___ ? (penser)", "pensez"),
    d("___ moi, la fin est trop triste. (theo tôi, đối với tôi)", "Pour|Selon|D'après"),
    d("J'adore cette série ___ les dialogues sont drôles. (vì, hai từ)", "parce que", "Hai từ: parce que."),
  ] });
  them({ id: "gta2cd8np13", bai: N, ten: "Biến câu thành ý kiến", consigne: ["Donnez votre avis avec les mots entre parenthèses. Écrivez toute la phrase.", "Nêu ý kiến bằng từ trong ngoặc. Viết cả câu."], cau: () => [
    d("Ce livre est ennuyeux. (je trouve que) → ___", "Je trouve que ce livre est ennuyeux.|Je trouve que ce livre est ennuyeux", "", true),
    d("Elle chante bien. (je pense que) → ___", "Je pense qu'elle chante bien.|Je pense qu'elle chante bien", "que rút gọn trước elle.", true),
    d("C'est trop cher. (à mon avis) → ___", "À mon avis, c'est trop cher.|À mon avis, c'est trop cher|À mon avis c'est trop cher.|À mon avis c'est trop cher", "", true),
    d("Il a tort. (nous croyons que) → ___", "Nous croyons qu'il a tort.|Nous croyons qu'il a tort", "", true),
    d("Les places sont chères. (il trouve que) → ___", "Il trouve que les places sont chères.|Il trouve que les places sont chères", "", true),
    d("On perd du temps. (je crois que) → ___", "Je crois qu'on perd du temps.|Je crois qu'on perd du temps|Je crois que l'on perd du temps.|Je crois que l'on perd du temps", "", true),
  ] });
  them({ id: "gta2cd8np14", bai: N, ten: "Viết: ý kiến về một bộ phim, cuốn sách", consigne: VIET, cau: () => [
    v("Vous avez vu un film ou lu un livre. Écrivez un message sur un forum : de quoi parle l'histoire ? Qu'est-ce que vous avez aimé, qu'est-ce que vous n'avez pas aimé, et pourquoi ? (60 mots minimum)", "Bonjour à tous ! Je viens de voir « Le Phare de Lucie ». C'est l'histoire d'une petite fille qui habite sur une île avec son grand-père. Un jour, un bateau arrive sans personne dedans. Je trouve que les images sont magnifiques, et l'actrice est très naturelle parce que c'est son premier film. À mon avis, la fin est un peu rapide. Je pense quand même qu'il faut le voir au cinéma. Et vous, qu'est-ce que vous en pensez ?"),
  ] });

  N = M + "np-celui";
  them({ id: "gta2cd8np21", bai: N, ten: "Celui, celle: chọn", consigne: CHON, cau: () => [
    q("Ma valise est petite, ___ de Paul est énorme.", "celle", ["celui", "la"]),
    q("Quels gâteaux veux-tu ? ___ .", "Ceux-ci", ["Ces-ci", "Ceux"]),
    q("J'aime ___ film.", "ce", ["celui", "cela"], "Có danh từ theo sau: ce."),
    q("Mes chaussures sont mouillées, je mets ___ de ma sœur.", "celles", ["ceux", "celle"]),
    q("Quel acteur ? ___ joue le roi.", "Celui qui", ["Celui que", "Celui"]),
    q("Cette BD est à moi. ___ tu lis est à Nam.", "Celle que", ["Celle qui", "Celle-là"]),
    q("___ arrivent en retard ne peuvent pas entrer.", "Ceux qui", ["Ceux que", "Ces qui"]),
    q("Dans « Celui de gauche est cassé », on peut parler :", "d'un écran", ["d'une tablette", "de deux claviers"]),
  ] });
  them({ id: "gta2cd8np22", bai: N, ten: "Celui, celle, ceux, celles: điền", consigne: ["Complétez avec « celui », « celle », « ceux » ou « celles ».", "Điền « celui », « celle », « ceux » hoặc « celles »."], cau: () => [
    d("Mon ordinateur est lent, ___ de mon frère est rapide.", "celui"),
    d("La séance de dix-huit heures est complète. Il reste ___ de vingt heures.", "celle"),
    d("Tes photos sont belles, mais ___ de Zoé sont floues.", "celles"),
    d("Ces livres-là sont chers. Regarde ___ -ci.", "ceux"),
    d("Quelle chanson préfères-tu ? ___ que tu chantais hier.", "Celle"),
    d("Les écouteurs noirs sont à moi. ___ qui sont blancs sont à toi.", "Ceux"),
    d("Je cherche un musée. ___ où il y a des dinosaures !", "Celui"),
    d("Les places du fond sont libres. ___ de devant sont prises.", "Celles"),
  ] });
  them({ id: "gta2cd8np23", bai: N, ten: "Tránh lặp từ", consigne: ["Ne répétez pas le nom entre crochets : utilisez « celui », « celle », « ceux » ou « celles ».", "Đừng lặp lại danh từ trong ngoặc vuông: dùng « celui », « celle », « ceux » hoặc « celles »."], cau: () => [
    d("Voici mon billet et [le billet] de Lucie. → Voici mon billet et ___ de Lucie.", "celui"),
    d("Je préfère la guitare de Tom à [la guitare] de Max. → Je préfère la guitare de Tom à ___ de Max.", "celle"),
    d("Les romans de Simenon et [les romans] de Vargas. → Les romans de Simenon et ___ de Vargas.", "ceux"),
    d("Quelle affiche ? [L'affiche] qui est au mur. → Quelle affiche ? ___ qui est au mur.", "Celle"),
    d("Mes idées et [les idées] que tu proposes. → Mes idées et ___ que tu proposes.", "celles"),
    d("Ce casque-ci est cher, [ce casque]-là est moins cher. → Ce casque-ci est cher, ___ -là est moins cher.", "celui"),
  ] });
  them({ id: "gta2cd8np24", bai: N, ten: "Viết: so sánh đồ của hai người", consigne: VIET, cau: () => [
    v("Vous comparez vos goûts et vos objets avec ceux d'une personne de votre famille : musique, livres, téléphone, vêtements... Utilisez au moins quatre fois « celui », « celle », « ceux » ou « celles ». (60 mots minimum)", "Mon oncle Thịnh et moi, nous sommes très différents. Mon téléphone est récent, celui de mon oncle a encore des touches ! Ma musique est rapide, celle qu'il écoute endort même le chat. Il lit des romans historiques, surtout ceux qui font mille pages. Moi, je préfère les BD, celles de mon enfance. Par contre, nous aimons les mêmes films : ceux où un cheval sauve tout le monde. Et ses chemises sont plus belles que celles de mon père !"),
  ] });

  N = M + "np-ne-que";
  them({ id: "gta2cd8np31", bai: N, ten: "Ne... que: chọn", consigne: CHON, cau: () => [
    q("« Il n'a que dix euros » veut dire :", "Il a seulement dix euros.", ["Il n'a pas dix euros.", "Il a plus de dix euros."]),
    q("« Le musée n'ouvre que l'après-midi. » Le matin, il est :", "fermé", ["ouvert", "gratuit"]),
    q("Je ne bois que ___ thé.", "du", ["de", "pas de"], "Không phải phủ định, giữ nguyên mạo từ."),
    q("Elle ___ lit que des BD.", "ne", ["n'", "pas"]),
    q("Quelle phrase est correcte ?", "Je n'ai vu que la fin.", ["Je n'ai que vu la fin.", "Je n'ai pas vu que la fin."]),
    q("Nous n'avons ___ une heure.", "qu'", ["que", "pas"]),
    q("Quelle phrase a le même sens que « Je parle seulement français » ?", "Je ne parle que français.", ["Je ne parle pas français.", "Je ne parle plus français."]),
    q("« Il ne reste qu'une place. » Vous pouvez acheter :", "un billet", ["deux billets", "zéro billet"]),
  ] });
  them({ id: "gta2cd8np32", bai: N, ten: "Ne... que hay ne... pas: điền", consigne: ["Lisez la situation et complétez avec « que », « qu' » ou « pas ».", "Đọc tình huống rồi điền « que », « qu' » hoặc « pas »."], cau: () => [
    d("J'ai un frère, c'est tout. Je n'ai ___ un frère.", "qu'"),
    d("La séance est annulée. Le film ne passe ___ ce soir.", "pas"),
    d("Elle déteste la viande. Elle ne mange ___ des légumes.", "que"),
    d("Je n'ai ___ de monnaie, tu peux payer ?", "pas"),
    d("Il travaille le samedi, et les autres jours, il est libre. Il ne travaille ___ le samedi.", "que"),
    d("L'entrée coûte trois euros, c'est peu. Elle ne coûte ___ trois euros.", "que"),
    d("Attendez, nous n'avons ___ fini !", "pas"),
    d("Mon téléphone est très simple. Il ne sert ___ à téléphoner.", "qu'"),
  ] });
  them({ id: "gta2cd8np33", bai: N, ten: "Thay seulement bằng ne... que", consigne: ["Remplacez « seulement » par « ne... que ». Écrivez toute la phrase.", "Thay « seulement » bằng « ne... que ». Viết cả câu."], cau: () => [
    d("J'ai seulement deux billets. → ___", "Je n'ai que deux billets.|Je n'ai que deux billets", "", true),
    d("Elle écoute seulement du jazz. → ___", "Elle n'écoute que du jazz.|Elle n'écoute que du jazz", "", true),
    d("Nous regardons seulement les titres. → ___", "Nous ne regardons que les titres.|Nous ne regardons que les titres", "", true),
    d("Il reste seulement une chaise. → ___", "Il ne reste qu'une chaise.|Il ne reste qu'une chaise", "", true),
    d("Tu as lu seulement la première page. → ___", "Tu n'as lu que la première page.|Tu n'as lu que la première page", "que đứng sau phân từ.", true),
    d("Le concert dure seulement une heure. → ___", "Le concert ne dure qu'une heure.|Le concert ne dure qu'une heure", "", true),
  ] });
  them({ id: "gta2cd8np34", bai: N, ten: "Viết: một ngày không có Internet", consigne: VIET, cau: () => [
    v("Vous avez passé une journée sans Internet. Racontez : qu'est-ce que vous aviez avec vous ? Qu'est-ce que vous avez fait ? Utilisez au moins trois fois « ne... que ». (60 mots minimum)", "Dimanche dernier, il y a eu une grosse tempête et Internet ne marchait plus. Au début, j'étais très énervée. Je n'avais qu'un vieux magazine de 2015 et un jeu de cartes. Dans la cuisine, il ne restait que des pâtes et deux tomates. Avec mon frère, nous avons cuisiné, puis nous avons joué toute l'après-midi. Il n'a gagné qu'une fois, le pauvre ! Le soir, Internet est revenu, mais personne ne l'a remarqué. Quelle belle journée !"),
  ] });

  N = M + "np-ne-pas";
  them({ id: "gta2cd8np41", bai: N, ten: "Ne pas + nguyên mẫu: chọn", consigne: CHON, cau: () => [
    q("Merci de ___ dans la salle.", "ne pas manger", ["ne manger pas", "pas ne manger"]),
    q("Il a décidé de ___ .", "ne plus fumer", ["ne fumer plus", "plus ne fumer"]),
    q("J'ai mis un réveil pour ___ rater.", "ne pas le", ["ne le pas", "le ne pas"]),
    q("Je te promets de ___ .", "ne rien dire", ["ne dire rien", "rien ne dire"]),
    q("Elle préfère ___ .", "ne voir personne", ["ne personne voir", "personne ne voir"], "personne đứng sau động từ."),
    q("« Ne pas toucher. » On lit cette phrase :", "sur un panneau, au musée", ["dans une lettre d'amour", "dans un menu"]),
    q("« Il décide de ne pas venir » veut dire :", "Il reste chez lui.", ["Il vient plus tard.", "Il ne sait pas encore."]),
    q("Quelle phrase est correcte ?", "Essaie de ne pas crier.", ["Essaie de ne crier pas.", "N'essaie de pas crier."]),
  ] });
  them({ id: "gta2cd8np42", bai: N, ten: "Ne pas, ne plus, ne rien: điền", consigne: ["Mettez l'infinitif à la forme négative avec les mots entre parenthèses.", "Đặt động từ nguyên mẫu ở thể phủ định bằng các từ trong ngoặc."], cau: () => [
    d("Merci de ___ l'écran. (filmer, ne pas)", "ne pas filmer"),
    d("J'ai promis de ___ en retard. (arriver, ne plus)", "ne plus arriver"),
    d("Il me conseille de ___ mon mot de passe. (donner, ne jamais)", "ne jamais donner"),
    d("Attention à ___ dans le bus ! (oublier, ne rien)", "ne rien oublier"),
    d("Nous préférons ___ ce soir. (sortir, ne pas)", "ne pas sortir"),
    d("Marche doucement pour ___ . (réveiller, ne personne)", "ne réveiller personne"),
    d("Elle a décidé de ___ la télévision. (regarder, ne plus)", "ne plus regarder"),
    d("Écris-le pour ___ l'oublier. (ne pas)", "ne pas"),
  ] });
  them({ id: "gta2cd8np43", bai: N, ten: "Từ mệnh lệnh sang « demander de ne pas »", consigne: ["Transformez l'ordre. Complétez la phrase.", "Đổi câu mệnh lệnh. Hoàn thành câu."], cau: () => [
    d("« Ne parlez pas ! » → Il nous demande de ___ .", "ne pas parler"),
    d("« Ne cours plus ! » → Le médecin me dit de ___ .", "ne plus courir"),
    d("« Ne touchez à rien ! » → Le gardien nous demande de ___ à rien.", "ne toucher"),
    d("« N'ouvre pas la porte ! » → Ma mère me dit de ___ la porte.", "ne pas ouvrir"),
    d("« Ne publie jamais ton adresse ! » → Le prof me conseille de ___ mon adresse.", "ne jamais publier"),
    d("« Ne la regarde pas ! » (la photo) → Il me demande de ___ .", "ne pas la regarder", "Đại từ đứng sát động từ."),
  ] });
  them({ id: "gta2cd8np44", bai: N, ten: "Viết: nội quy cho một nơi văn hoá", consigne: VIET, cau: () => [
    v("Vous travaillez dans un cinéma, un musée ou une bibliothèque. Écrivez un message amusant aux visiteurs pour leur demander de ne pas faire certaines choses. Utilisez au moins quatre infinitifs négatifs. (60 mots minimum)", "Chers visiteurs, bienvenue dans notre bibliothèque ! Pour passer un bon moment tous ensemble, nous vous demandons de ne pas parler trop fort : les livres dorment. Merci de ne jamais écrire dans les romans, même pour corriger l'auteur. Essayez de ne pas manger ici, parce que nos souris grossissent. Pour ne rien perdre, gardez vos affaires avec vous. Enfin, nous vous conseillons de ne pas raconter la fin des romans policiers à vos voisins. Bonne lecture à tous !"),
  ] });

  N = M + "np-nhan-manh";
  them({ id: "gta2cd8np51", bai: N, ten: "C'est... qui, c'est... que: chọn", consigne: CHON, cau: () => [
    q("C'est Marie ___ a gagné.", "qui", ["que", "quoi"]),
    q("C'est ce roman ___ je préfère.", "que", ["qui", "où"]),
    q("C'est moi qui ___ en retard.", "suis", ["est", "es"], "Chia theo je."),
    q("C'est ___ qui paie aujourd'hui.", "toi", ["tu", "te"]),
    q("C'est nous qui ___ les billets.", "avons", ["ont", "a"]),
    q("C'est à toi ___ je parle.", "que", ["qui", "de"]),
    q("C'est demain ___ le festival commence.", "que", ["qui", "quand"]),
    q("Quelle phrase est correcte ?", "C'est avec Paul que je pars.", ["C'est Paul que je pars avec.", "C'est avec Paul qui je pars."]),
  ] });
  them({ id: "gta2cd8np52", bai: N, ten: "Qui hay que trong câu nhấn mạnh: điền", consigne: ["Complétez avec « qui », « que » ou « qu' ».", "Điền « qui », « que » hoặc « qu' »."], cau: () => [
    d("C'est mon voisin ___ joue de la batterie.", "qui"),
    d("C'est cette actrice ___ j'ai rencontrée.", "que"),
    d("C'est à huit heures ___ il arrive.", "qu'"),
    d("Ce sont les enfants ___ choisissent.", "qui"),
    d("C'est dans ce cinéma ___ nous nous sommes connus.", "que"),
    d("C'est toi ___ as raison.", "qui"),
    d("C'est pour elle ___ j'ai acheté ce disque.", "que"),
    d("Ce n'est pas moi ___ ai cassé l'écran !", "qui"),
  ] });
  them({ id: "gta2cd8np53", bai: N, ten: "Nhấn mạnh phần trong ngoặc vuông", consigne: ["Mettez en valeur les mots entre crochets avec « c'est... qui » ou « c'est... que ». Écrivez toute la phrase.", "Nhấn mạnh phần trong ngoặc vuông bằng « c'est... qui » hoặc « c'est... que ». Viết cả câu."], cau: () => [
    d("[Lucie] a réservé. → ___", "C'est Lucie qui a réservé.|C'est Lucie qui a réservé", "", true),
    d("Je cherche [ce livre]. → ___", "C'est ce livre que je cherche.|C'est ce livre que je cherche", "", true),
    d("Nous partons [samedi]. → ___", "C'est samedi que nous partons.|C'est samedi que nous partons", "", true),
    d("[J']ai trouvé la réponse. → ___", "C'est moi qui ai trouvé la réponse.|C'est moi qui ai trouvé la réponse", "je thành moi ; động từ vẫn chia theo je.", true),
    d("Elle habite [ici]. → ___", "C'est ici qu'elle habite.|C'est ici qu'elle habite", "", true),
    d("Je parle [à Paul]. → ___", "C'est à Paul que je parle.|C'est à Paul que je parle", "", true),
  ] });
  them({ id: "gta2cd8np54", bai: N, ten: "Viết: ai làm gì trong một dự án chung", consigne: VIET, cau: () => [
    v("Avec des amis ou des collègues, vous avez préparé une fête, un spectacle ou une exposition. Racontez qui a fait quoi. Utilisez au moins quatre fois « c'est... qui » ou « c'est... que ». (60 mots minimum)", "Samedi, nous avons organisé un petit concert dans la cour de l'immeuble. C'est Vân qui a eu l'idée, mais c'est moi qui ai dessiné les affiches. C'est chez monsieur Tân que nous avons répété pendant un mois : il est un peu sourd, alors tout allait bien. Ce sont les enfants du premier étage qui ont vendu les boissons. À dix-huit heures, il a commencé à pleuvoir. C'est dans l'escalier que nous avons chanté, et le public était assis sur les marches !"),
  ] });

  /* ── Giao tiếp ── */
  const ht = (k, dt, ten, cau) => them({ id: `gta2cd8${k}${dt.toLowerCase()}`, bai: M + "giao-tiep", dt, ten, consigne: ["Lisez le dialogue, puis répondez aux questions.", "Đọc hội thoại rồi trả lời câu hỏi."], van: thoai(k), cau });
  ht("ht1", "TP", "Hội thoại CĐ8, bài 1: mua vé xem kịch", () => [
    q("Pourquoi Kiên ne peut-il pas prendre la séance de dix-neuf heures ?", "Il n'y a pas assez de places", ["Elle est trop chère", "Elle est annulée"]), q("Pourquoi sa femme paie-t-elle moins ?", "Elle est étudiante", ["Elle est malade", "Elle travaille au théâtre"]), q("Combien vont-ils payer pour deux ?", "29 euros", ["18 euros", "36 euros"], "18 + 11."), q("Que pense la caissière de la pièce ?", "Elle est trop longue", ["Elle est très drôle", "Elle est trop triste"]), q("À la fin, Kiên s'intéresse à :", "un autre spectacle", ["la pause", "une carte de réduction"]) ]);
  ht("ht2", "TP", "Hội thoại CĐ8, bài 2: tờ báo hay điện thoại", () => [
    q("Que lit Laurent dans le journal ?", "Seulement les titres", ["Tous les articles", "Les pages sport"]), q("Combien de temps passe-t-il sur les réseaux sociaux ?", "Deux heures par jour", ["Deux heures par semaine", "Toute la journée"]), q("Que propose Diễm pour samedi ?", "Une journée sans téléphone", ["Une journée à la maison", "Un repas avec des amis"]), q("Où iront-ils ?", "Voir une exposition", ["Au cinéma", "Chez des amis"]), q("Où Laurent note-t-il le rendez-vous ?", "Dans son téléphone", ["Dans son agenda en papier", "Sur le journal"]) ]);
  ht("ht3", "JR", "Hội thoại CĐ8, bài 1: phim của câu lạc bộ", () => [
    q("Pourquoi ne peuvent-ils pas voir le film avec les zombies ?", "Ils sont trop jeunes", ["Il est trop long", "Ils l'ont déjà vu"]), q("De quoi parle le dessin animé ?", "D'un ours et de gâteaux", ["D'un père qui pleure", "D'un club de cinéma"]), q("Que pense Nhi de ce film, au début ?", "C'est pour les petits", ["C'est trop triste", "C'est une très bonne idée"]), q("Comment choisissent-ils ?", "Ils votent", ["Le professeur décide", "Ils jouent aux cartes"]), q("Que fera Maxime ?", "Il apportera des gâteaux", ["Il achètera les billets", "Il invitera son père"]) ]);
  ht("ht4", "JR", "Hội thoại CĐ8, bài 2: một tiếng chơi mỗi ngày", () => [
    q("Depuis quand Khải joue-t-il vraiment ?", "Depuis plus d'une heure", ["Depuis dix minutes", "Depuis ce matin"], "Bữa tối lúc 19 giờ, giờ đã 21 giờ."), q("Quelle est la règle pour la semaine ?", "Une heure par jour", ["Deux heures par jour", "Pas de jeux"]), q("Quand peut-il jouer le week-end ?", "Après les devoirs", ["Avant le dîner", "Seulement le dimanche"]), q("Combien d'épisodes sa mère a-t-elle vus hier ?", "Quatre", ["Un", "Deux"]), q("Que feront-ils ce soir ?", "Jouer aux cartes", ["Regarder une série", "Faire les devoirs"]) ]);
  them({ id: "gta2cd8gt1", bai: M + "giao-tiep", ten: "Phản ứng đúng tình huống khi đi chơi", consigne: ["Que dites-vous dans chaque situation ?", "Bạn nói gì trong mỗi tình huống?"], cau: () => [
    q("Vous voulez inviter un ami au concert.", "Ça te dit d'aller au concert ?", ["Tu as aimé le concert ?", "C'est quoi, un concert ?"]),
    q("Vous voulez connaître l'histoire d'un film.", "De quoi parle le film ?", ["Combien coûte le film ?", "Qui parle dans la salle ?"]),
    q("Vous n'êtes pas d'accord, mais vous restez poli.", "Je ne suis pas de ton avis, parce que c'est cher.", ["N'importe quoi !", "Tu as tout à fait raison."]),
    q("Vous achetez des places au cinéma.", "Deux places pour la séance de vingt heures, s'il vous plaît.", ["Deux chaises, s'il vous plaît.", "Je voudrais deux épisodes."]),
    q("Un vendeur vous montre deux casques.", "Je préfère celui-ci.", ["Je préfère celle-ci.", "Je préfère celui."]),
    q("Votre voisin filme pendant le spectacle.", "Pourriez-vous ne pas filmer, s'il vous plaît ?", ["Pourriez-vous filmer pour moi ?", "Quel beau film !"]),
    q("On vous invite et vous êtes libre.", "Avec plaisir ! On se retrouve où ?", ["Désolé, je suis pris.", "Je te remercie, mais non."]),
    q("Vous demandez l'avis d'un ami.", "Et toi, qu'est-ce que tu en penses ?", ["Et toi, qu'est-ce que tu manges ?", "Et toi, à quoi ça sert ?"]),
  ] });

  /* ── Ngữ âm ── */
  them({ id: "gta2cd8na1", bai: M + "ngu-am", ten: "Ngữ âm và chính tả: Chủ đề 8", consigne: CHON, cau: () => [
    q("« Celle » et « celles » :", "se prononcent de la même façon", ["ont une voyelle différente", "ont une fin différente"]),
    q("Quel mot a la même voyelle que « ceux » ?", "deux", ["ces", "ce"]),
    q("Dans « exemple », la lettre « x » se prononce :", "[gz]", ["[ks]", "[z]"]),
    q("Dans « exposition », la lettre « x » se prononce :", "[ks]", ["[gz]", "[z]"]),
    q("Dans « deux acteurs », on entend entre les deux mots :", "[z]", ["[ks]", "[t]"]),
    q("Quelle phrase est bien écrite ?", "La chanson qu'elle chante est triste.", ["La chanson quelle chante est triste.", "La chanson quel chante est triste."]),
    d("J'ai vu ___ film deux fois. (ce hay se)", "ce", "Trước danh từ: ce."),
    d("___ belle voix ! (quelle hay qu'elle)", "Quelle", "Trước tính từ và danh từ: quelle."),
  ] });

  /* ── Đọc hiểu ── */
  const DOC = ["Lisez le texte, puis répondez aux questions.", "Đọc bài rồi trả lời câu hỏi."];
  them({ id: "gta2cd8dh1", bai: M + "doc-hieu", ten: "Đọc: rạp phim ghế gấp", consigne: DOC, van: van("d1"), cau: () => [
    q("Quel est le métier d'Odile ?", "Boulangère", ["Maire", "Actrice"]),
    q("Combien de personnes sont venues à la première séance ?", "Huit", ["Aucune", "Neuf cents"], "ne... que huit: chỉ có tám người."),
    q("Pourquoi Odile a-t-elle continué ?", "Un spectateur l'a remerciée", ["Le maire lui a donné de l'argent", "Le son marchait mieux"]),
    q("Qui ne paie pas l'entrée ?", "Ceux qui apportent un gâteau", ["Ceux qui apportent une chaise", "Les enfants"]),
    q("Vrai ou faux ? Il y a un film toutes les semaines.", "Faux", ["Vrai"], "Mỗi tháng một lần, thứ sáu đầu tiên."),
    q("Selon le maire, pourquoi les gens viennent-ils ?", "Pour être ensemble", ["Pour manger", "Pour voir de grands films"]),
    q("Qui choisira le prochain film ?", "Les enfants", ["Odile", "Le maire"]),
  ] });
  them({ id: "gta2cd8dh2tp", bai: M + "doc-hieu", dt: "TP", ten: "Đọc: ba mươi ngày không mạng xã hội", consigne: DOC, van: van("d2tp"), cau: () => [
    q("Quelles applications l'auteur a-t-il gardées ?", "La météo et le métro", ["La météo et la musique", "Aucune"]), q("Que pensait Fanny ?", "Il va arrêter très vite", ["Il va réussir facilement", "Il va acheter un autre téléphone"], "« Tu ne tiendras que trois jours. »"), q("Pourquoi certains amis étaient-ils inquiets ?", "Il ne les appelait pas d'habitude", ["Il était malade", "Il n'avait plus de téléphone"]), q("Qu'a reçu sa sœur ?", "Une carte écrite à la main", ["Un roman", "Un message en ligne"]), q("Vrai ou faux ? Il a rouvert tous ses comptes.", "Faux", ["Vrai"], "« J'ai rouvert un seul compte. »"), q("Que pense-t-il maintenant des réseaux sociaux ?", "Il faut bien les utiliser", ["Il faut les interdire", "Ils sont inutiles"]), q("Qui a payé le restaurant ?", "Fanny", ["L'auteur", "Le club de marche"]) ] });
  them({ id: "gta2cd8dh2jr", bai: M + "doc-hieu", dt: "JR", ten: "Đọc: đài phát thanh của trường", consigne: DOC, van: van("d2jr"), cau: () => [
    q("Où se trouve le studio ?", "Dans une très petite pièce", ["Dans la salle de musique", "Dans le bureau de la directrice"]), q("Que fait Tuấn ?", "Il donne les nouvelles du collège", ["Il s'occupe du son", "Il écrit les questions"]), q("Quel était son problème au début ?", "Il parlait trop vite", ["Il parlait trop bas", "Il oubliait sa feuille"]), q("Qu'est-ce que les élèves ont appris sur la directrice ?", "Elle jouait dans un groupe", ["Elle chantait à l'opéra", "Elle présentait les infos"]), q("Vrai ou faux ? L'émission a lieu tous les jours.", "Faux", ["Vrai"], "Chỉ thứ năm hằng tuần."), q("Pourquoi appelle-t-on Samir « la star » ?", "Tout le monde l'a entendu chanter", ["Il a gagné un concours", "Il présente l'émission"]), q("Samir connaissait :", "une partie de la chanson", ["toute la chanson", "seulement le titre"], "« Je ne savais que le refrain. »") ] });

  /* ── Luyện dạng đề ── */
  const NGHE = ["Lisez l'émission de radio, puis répondez aux six questions.", "Đọc lời đoạn phát thanh rồi trả lời sáu câu hỏi."];
  them({ id: "gta2cd8ng1", bai: M + "de-nghe-3", ten: "Nghe bài 3: hiệu sách trên thuyền", consigne: NGHE, van: luotThoai([
    ["Le journaliste", "Radio Canal, bonjour ! Aujourd'hui, nous sommes au bord de l'eau avec Nadia Belkacem. Nadia, vous n'avez pas une librairie comme les autres."],
    ["Nadia", "Non, la mienne est sur un bateau ! Avant, j'étais comptable. Un jour, j'ai vu ce vieux bateau à vendre et je l'ai acheté le lendemain."],
    ["Le journaliste", "Et vous voyagez avec vos livres ?"],
    ["Nadia", "Oui, d'avril à octobre. Je reste une semaine dans chaque ville. L'hiver, le bateau ne bouge pas et je répare le toit."],
    ["Le journaliste", "Qu'est-ce que vos clients achètent ?"],
    ["Nadia", "Beaucoup de romans policiers, et surtout des livres pour enfants. Les enfants adorent monter sur le bateau. Leurs parents, eux, ont peur de tomber !"],
    ["Le journaliste", "On peut vous rendre visite cette semaine ?"],
    ["Nadia", "Bien sûr, jusqu'à dimanche, de quatorze à dix-neuf heures. Et samedi, à seize heures, un auteur viendra lire ses poèmes. C'est gratuit."]]), cau: () => [
    q("Qu'est-ce que Nadia vend ?", "Des livres", ["Des bateaux", "Des billets de voyage"]),
    q("Quel métier faisait-elle avant ?", "Comptable", ["Journaliste", "Marin"]),
    q("Que fait-elle en hiver ?", "Elle fait des travaux", ["Elle change de ville", "Elle écrit des romans"]),
    q("Qu'est-ce qu'elle vend le plus ?", "Des livres pour enfants", ["Des romans policiers", "Des poèmes"], "Từ báo ý chính: surtout."),
    q("Quand peut-on visiter la librairie ?", "L'après-midi", ["Le matin", "La nuit"]),
    q("Que se passera-t-il samedi ?", "Un auteur lira ses textes", ["Le bateau partira", "Il y aura un concert"]),
  ] });
  them({ id: "gta2cd8ng2tp", bai: M + "de-nghe-3", dt: "TP", ten: "Nghe bài 3: dàn hợp xướng công ty", consigne: NGHE, van: luotThoai([
    ["La journaliste", "Bonjour et bienvenue dans « Midi culture ». Mon invité s'appelle Rémi Castel. Rémi, vous êtes chef de cuisine ?"],
    ["Rémi", "Non, je suis chauffeur de bus ! Le chef de cuisine, c'est mon frère. Moi, je dirige une chorale."],
    ["La journaliste", "Une chorale de chauffeurs, c'est original !"],
    ["Rémi", "Au début, nous n'étions que quatre et nous chantions dans le garage, entre deux bus. Maintenant, nous sommes trente-deux, et il y a aussi des voyageurs."],
    ["La journaliste", "Quand répétez-vous ?"],
    ["Rémi", "Le mardi soir. On ne peut pas le week-end, parce que beaucoup de collègues travaillent."],
    ["La journaliste", "À votre avis, pourquoi est-ce que ça marche si bien ?"],
    ["Rémi", "On ne choisit pas les meilleures voix, on accepte tout le monde. Je trouve que les gens ont besoin de rire ensemble après le travail."],
    ["La journaliste", "Votre prochain concert ?"],
    ["Rémi", "Le 12 décembre, à la gare centrale, à dix-huit heures. L'entrée est libre, mais vous pouvez apporter un jouet pour l'hôpital des enfants."]]), cau: () => [
    q("Quel est le métier de Rémi ?", "Chauffeur de bus", ["Chef de cuisine", "Professeur de musique"], "Đầu bếp là anh em của Rémi."),
    q("Où la chorale chantait-elle au début ?", "Dans un garage", ["À la gare", "Dans un bus"]),
    q("Qui chante aujourd'hui dans la chorale ?", "Des chauffeurs et des voyageurs", ["Seulement des chauffeurs", "Des enfants de l'hôpital"]),
    q("Quand sont les répétitions ?", "Le mardi", ["Le samedi", "Tous les soirs"]),
    q("Comment choisit-on les chanteurs ?", "Tout le monde peut venir", ["Il faut une très belle voix", "Il faut connaître Rémi"]),
    q("Que peut-on apporter au concert ?", "Un jouet", ["Un billet", "Un gâteau"]),
  ] });
  them({ id: "gta2cd8ng2jr", bai: M + "de-nghe-3", dt: "JR", ten: "Nghe bài 3: cô bé vẽ truyện tranh", consigne: NGHE, van: luotThoai([
    ["Le journaliste", "Salut les amis, c'est « Radio Junior » ! Avec moi, Inaya, treize ans. Inaya, tu as gagné le concours national de BD. Bravo !"],
    ["Inaya", "Merci ! Je ne le croyais pas. J'ai pensé que c'était une blague de mon frère."],
    ["Le journaliste", "De quoi parle ta BD ?"],
    ["Inaya", "C'est l'histoire d'une grand-mère qui devient championne de jeux vidéo. La mienne m'a donné l'idée : elle me bat tout le temps !"],
    ["Le journaliste", "Tu dessines depuis longtemps ?"],
    ["Inaya", "Depuis l'âge de six ans. Je dessinais dans mes cahiers de maths, et mes profs n'étaient pas contents. Maintenant, je dessine le soir, après les devoirs."],
    ["Le journaliste", "Sur une tablette ?"],
    ["Inaya", "Non, je n'utilise que du papier et un crayon. Je trouve que c'est plus agréable."],
    ["Le journaliste", "Et ton prix, c'est quoi ?"],
    ["Inaya", "Une journée avec un vrai dessinateur, à Angoulême, le 30 janvier. Et ma BD sera dans toutes les bibliothèques en mars !"]]), cau: () => [
    q("Pourquoi Inaya est-elle à la radio ?", "Elle a gagné un concours", ["Elle est championne de jeux vidéo", "Elle présente une émission"]),
    q("Qui est le personnage principal de sa BD ?", "Une grand-mère", ["Un petit frère", "Un dessinateur"]),
    q("Où dessinait-elle avant ?", "Dans ses cahiers d'école", ["Sur les murs", "Sur une tablette"]),
    q("Avec quoi dessine-t-elle ?", "Un crayon et du papier", ["Une tablette", "Un ordinateur"]),
    q("Que fera-t-elle le 30 janvier ?", "Elle rencontrera un dessinateur", ["Elle passera un examen", "Elle ira dans une bibliothèque"]),
    q("Quand pourra-t-on lire sa BD ?", "En mars", ["En janvier", "Ce soir"]),
  ] });
  const V2 = ["Lisez le message et le sujet, puis écrivez votre réponse. Durée conseillée : 20 minutes.", "Đọc tin nhắn và đề bài rồi viết thư trả lời. Thời gian nên dùng: 20 phút."];
  them({ id: "gta2cd8vi1", bai: M + "de-viet-2", ten: "Viết bài 2: chuẩn bị trả lời lời mời", consigne: CHON, cau: () => [
    q("Vous acceptez une invitation. Quelle phrase est claire ?", "J'accepte avec plaisir.", ["Je vais peut-être voir.", "Merci pour ton message."]),
    q("Quelle raison est la plus précise ?", "Je garde mes neveux ce soir-là.", ["Je ne peux vraiment pas du tout.", "Je suis occupé, désolé."]),
    q("Vous refusez. Que faut-il ajouter ?", "une autre proposition", ["la liste de vos activités", "le texte de l'invitation"]),
    q("On vous écrit : « Vous venez avec votre mari ? » Vous répondez avec :", "vous", ["tu", "on"]),
    q("Quelle question est utile avant une sortie ?", "On se retrouve où ?", ["Tu aimes les sorties ?", "Pourquoi m'invites-tu ?"]),
    q("Vous avez refusé. Quelle fin est logique ?", "Amuse-toi bien !", ["J'ai hâte d'y être !", "À samedi, devant la salle !"]),
  ] });
  them({ id: "gta2cd8vi2tp", bai: M + "de-viet-2", dt: "TP", ten: "Viết bài 2: nhận lời đi xem triển lãm", consigne: V2, cau: () => [
    v("Vous avez reçu ce message : « Bonjour ! Ma femme expose ses photos à la médiathèque. Nous fêtons ça vendredi 9, à 18 h 30. Il y aura un petit buffet. Vous venez avec votre famille ? Gilles ». Vous répondez à Gilles : vous le remerciez, vous acceptez, vous dites pourquoi vous êtes content(e) et vous posez deux questions. (60 mots minimum)", "Bonjour Gilles, Merci beaucoup pour cette invitation ! Nous viendrons avec grand plaisir vendredi. J'ai vu une photo de votre femme dans votre bureau, celle du pêcheur sous la pluie, et je la trouve magnifique. Mon mari adore la photo, lui aussi, mais il ne prend que notre chien ! J'ai deux questions. Est-ce que nous pouvons apporter quelque chose pour le buffet ? Et y a-t-il un parking près de la médiathèque ? Félicitez votre femme de notre part. À vendredi ! Cordialement, Hạnh"),
  ] });
  them({ id: "gta2cd8vi2jr", bai: M + "de-viet-2", dt: "JR", ten: "Viết bài 2: từ chối lời mời đi công viên", consigne: V2, cau: () => [
    v("Tu as reçu ce message : « Salut ! Dimanche, ma tante nous emmène au parc d'attractions. Elle a un billet gratuit pour toi ! Départ à 8 h devant chez moi. Tu viens ? Noah ». Tu réponds à Noah : tu le remercies, tu refuses, tu expliques pourquoi et tu proposes une autre sortie. (60 mots minimum)", "Salut Noah, C'est vraiment gentil de penser à moi, et dis merci à ta tante ! Malheureusement, je ne peux pas venir dimanche. C'est le spectacle de mon club de théâtre, et c'est moi qui joue le loup. Sans loup, il n'y a plus d'histoire ! Je suis très déçu, parce que j'adore les manèges. Tu pourrais donner mon billet à Lina. Ça te dit d'aller à la piscine mercredi après-midi ? L'entrée ne coûte que deux euros. Amusez-vous bien ! À bientôt, Phúc"),
  ] });

  /* ── Kiểm tra cuối chủ đề: 24 câu máy chấm + 1 bài viết ── */
  them({ id: "gta2cd8kt", bai: M + "kiem-tra", ten: "Kiểm tra Chủ đề 8: Culture et médias", consigne: ["Répondez à toutes les questions, puis écrivez le texte.", "Trả lời tất cả các câu, rồi viết bài."],
    van: "<p><strong>De :</strong> Baptiste<br /><strong>À :</strong> My</p><p>Salut My,</p><p>Tu m'as demandé mon avis sur la nouvelle salle de concert. J'y suis allé samedi avec ma cousine. Je trouve que le lieu est superbe : c'est une ancienne usine de chocolat, et ça sent encore bon ! Par contre, il n'y a que deux toilettes pour quatre cents personnes...</p><p>Le groupe a commencé avec une heure de retard, parce que le batteur n'avait pas ses baguettes. C'est un spectateur qui lui a prêté les siennes ! La musique était forte, mais j'ai adoré. Ma cousine, elle, a préféré la première partie : une chanteuse seule avec sa guitare.</p><p>Le 14 mars, il y aura un concert de jazz. Les places coûtent douze euros, mais celles du fond ne coûtent que sept euros. Ça te dit ? Réponds-moi avant jeudi, parce que c'est presque complet.</p><p>Un conseil : essaie de ne pas venir en voiture. Je n'ai jamais trouvé de place !</p><p>Bises,<br />Baptiste</p>", cau: () => [
    q("Vocabulaire. Je joue ___ piano.", "du", ["au", "le"]),
    q("Vocabulaire. Pour acheter un livre, je vais à la :", "librairie", ["bibliothèque", "séance"]),
    q("Vocabulaire. Le contraire de « publier », c'est :", "supprimer", ["partager", "suivre"]),
    q("Vocabulaire. Mon ordinateur est en panne. Il faut le :", "réparer", ["télécharger", "publier"]),
    d("Vocabulaire. L'___ de ce film joue très bien. (nam diễn viên)", "acteur"),
    d("Vocabulaire. Désolé, la séance est ___ . (hết chỗ)", "complète"),
    d("Vocabulaire. Ne donne jamais ton mot de ___ . (mật khẩu)", "passe"),
    d("Vocabulaire. Le ___ commence à vingt heures, avec trois groupes. (buổi hoà nhạc)", "concert"),
    q("Grammaire. Je trouve ___ ce film est long.", "que", ["qui", "de"]),
    q("Grammaire. Ma veste et ___ de Lucas sont là.", "celle", ["celui", "la"]),
    q("Grammaire. Merci de ___ .", "ne pas fumer", ["ne fumer pas", "pas ne fumer"]),
    q("Grammaire. C'est moi qui ___ raison.", "ai", ["a", "as"]),
    d("Grammaire. Je n'ai pas beaucoup d'argent : je n'ai ___ cinq euros. (chỉ)", "que"),
    d("Grammaire. C'est Hugo ___ a chanté.", "qui"),
    d("Grammaire. C'est ce livre ___ je cherche.", "que"),
    d("Grammaire. Tes gants sont noirs, ___ de Paul sont gris. (đại từ chỉ định)", "ceux"),
    d("Grammaire. À mon ___ , c'est trop cher. (ý kiến)", "avis"),
    d("Grammaire. Parle doucement pour ne ___ réveiller le bébé.", "pas"),
    q("Lecture. Qu'y avait-il avant dans la salle de concert ?", "Une usine", ["Un cinéma", "Une école"]),
    q("Lecture. Quel est le problème de cette salle ?", "Il n'y a pas assez de toilettes", ["Elle sent mauvais", "Elle est trop petite"]),
    q("Lecture. Pourquoi le concert a-t-il commencé en retard ?", "Un musicien n'avait pas ses baguettes", ["La chanteuse était malade", "Le public était en retard"]),
    q("Lecture. Combien coûtent les places du fond ?", "7 euros", ["12 euros", "14 euros"]),
    q("Lecture. Que doit faire My avant jeudi ?", "Répondre à Baptiste", ["Aller au concert", "Trouver une place de parking"]),
    q("Lecture. Vrai ou faux ? Baptiste conseille de venir en voiture.", "Faux", ["Vrai"], "« Essaie de ne pas venir en voiture. »"),
    v("Écriture. Vous répondez à Baptiste : vous le remerciez, vous acceptez ou refusez le concert du 14 mars, vous expliquez pourquoi et vous donnez votre avis sur le jazz. (60 mots minimum)", "Salut Baptiste, Merci pour ton message, il m'a fait rire ! J'accepte ton invitation avec plaisir. Je trouve que le jazz est une musique parfaite pour le soir, même si je n'y connais rien. Mon père, lui, pense que c'est du bruit ! Je préfère les places du fond, celles à sept euros. Ce n'est pas grave, je suis grande. Je viendrai en bus, promis. On se retrouve où ? J'apporterai du chocolat, comme dans l'ancienne usine. Bises, My"),
  ] });
};
