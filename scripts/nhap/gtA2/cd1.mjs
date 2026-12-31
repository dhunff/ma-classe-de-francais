/* Bài tập Chủ đề 1 Giáo trình A2: Portraits et rencontres. Hội thoại và bài đọc lấy thẳng từ
 * src/content/giaoTrinh/a2/docCd1KyNang.js, đừng chép lại ở đây. */
import { HOI_THOAI, BAI_DOC } from "../../../src/content/giaoTrinh/a2/docCd1KyNang.js";
import { KHO_NGHE } from "./kt1Nghe.mjs";

const CHON = ["Choisissez la bonne réponse.", "Chọn câu trả lời đúng."];
const DIEN = ["Complétez les phrases avec le mot qui convient.", "Điền từ thích hợp vào chỗ trống."];
const HON = ["Répondez aux questions et complétez les phrases.", "Trả lời câu hỏi và điền vào chỗ trống."];
const CHIA = ["Conjuguez le verbe entre parenthèses au présent.", "Chia động từ trong ngoặc ở hiện tại."];
const DOI = ["Transformez les phrases comme indiqué.", "Biến đổi câu theo yêu cầu."];
const VIET = ["Écrivez un petit texte. Relisez-vous avant d'envoyer.", "Viết một đoạn ngắn. Đọc lại trước khi gửi."];
const van = (k) => BAI_DOC[k].van.map((p) => `<p>${p}</p>`).join("");
const thoai = (k) => HOI_THOAI[k].luot.map((l) => `<p><strong>${l.ai} :</strong> ${l.fr}</p>`).join("");

export default ({ them, q, d, v, g }) => {
  const M = "a2-cd1-";
  /* ── Từ vựng ── */
  them({ id: "gta2cd1tv1", bai: M + "tv-tinh-cach", ten: "Từ vựng: tính cách", consigne: HON, cau: () => [
    g("Associez chaque personne à son caractère.", ["Elle dit toujours la vérité.", "Il casse souvent des choses.", "Elle ne change jamais d'avis.", "Il invente et fabrique des objets."], ["têtue", "créatif", "honnête", "maladroit", "jaloux"], [2, 3, 0, 1]),
    q("Il parle peu de sa vie. Il est :", "réservé", ["ouvert", "bavard"]),
    q("Elle pleure facilement au cinéma. Elle est :", "sensible", ["maladroite", "jalouse"], "Sensible là nhạy cảm, không phải « hợp lý »."),
    q("Il pose beaucoup de questions sur tout. Il est :", "curieux", ["fidèle", "têtu"]),
    q("La patience, c'est :", "une qualité", ["un défaut", "un caractère"]),
    d("Lucie n'a pas peur de parler en public : elle est ___ d'elle. (tự tin)", "sûre"),
    d("Tout le monde l'aime : il a bon ___ . (tốt tính)", "caractère"),
    d("Son plus grand ___ , c'est qu'il est toujours en retard. (khuyết điểm)", "défaut"),
    d("Notre professeure nous écoute, elle est très ___ . (biết thông cảm)", "compréhensive"),
    d("Avec lui, on rit toujours : il a le sens de l'___ . (khiếu hài hước)", "humour"),
  ] });
  them({ id: "gta2cd1tv2", bai: M + "tv-cam-xuc", ten: "Từ vựng: cảm xúc", consigne: HON, cau: () => [
    g("Associez chaque situation à un sentiment.", ["Mon fils a gagné la course !", "Le concert est annulé.", "Il est minuit et ma fille n'est pas rentrée.", "J'ai trois examens demain."], ["déçu", "stressé", "fier", "inquiet", "amoureux"], [2, 0, 3, 1]),
    q("Je crie et je suis tout rouge. Je suis :", "en colère", ["de bonne humeur", "amoureux"]),
    q("Elle ___ peur des araignées.", "a", ["est", "fait"], "Avoir peur de."),
    q("Je suis fier ___ toi.", "de", ["à", "avec"]),
    q("Il est en colère ___ son frère.", "contre", ["de", "à"]),
    d("Il n'y a rien à faire ici, je m'___ . (thấy chán)", "ennuie"),
    d("Je me ___ bien dans cette ville. (cảm thấy)", "sens"),
    d("Le matin, il ne parle pas, il est de ___ humeur. (tâm trạng khó chịu)", "mauvaise"),
    d("Ce film est très drôle, il fait ___ toute la salle. (cười)", "rire"),
    d("Elle a ___ de sa note : elle ne la montre à personne. (xấu hổ)", "honte"),
  ] });
  them({ id: "gta2cd1tv3", bai: M + "tv-quan-he", ten: "Từ vựng: các mối quan hệ", consigne: HON, cau: () => [
    g("Associez les contraires.", ["se disputer", "être célibataire", "un inconnu", "oublier quelqu'un"], ["garder le contact", "se réconcilier", "un proche", "vivre en couple", "avoir honte"], [1, 3, 2, 0]),
    q("Je m'entends bien ___ ma sœur.", "avec", ["à", "de"]),
    q("Tu as un problème ? Tu peux compter ___ moi.", "sur", ["avec", "à"]),
    q("On se dit bonjour, mais on n'est pas amis. C'est :", "une connaissance", ["un proche", "un petit ami"]),
    q("Je ___ que Paul est belge.", "sais", ["connais", "rencontre"], "Biết một điều: savoir que."),
    d("On aime tous les deux la cuisine et le foot : on a beaucoup de points ___ . (điểm chung)", "communs"),
    d("Je dis tout à Zoé, je lui fais ___ . (tin tưởng)", "confiance"),
    d("Il habite à côté de chez moi, c'est mon ___ . (hàng xóm)", "voisin"),
    d("Marie et Tom vivent ensemble depuis un an : c'est un beau ___ . (một cặp)", "couple"),
    d("Pour moi, l'___ est très importante : je vois mes copains chaque semaine. (tình bạn)", "amitié"),
  ] });
  them({ id: "gta2cd1tv4", bai: M + "tv-cuoc-doi", dt: "TP", ten: "Từ vựng: các giai đoạn cuộc đời", consigne: HON, cau: () => [
    g("Associez chaque âge à une période de la vie.", ["6 ans", "15 ans", "24 ans", "80 ans"], ["la jeunesse", "l'enfance", "la vieillesse", "l'adolescence"], [1, 3, 0, 2]),
    q("À 64 ans, elle arrête de travailler. Elle :", "prend sa retraite", ["se fiance", "grandit"]),
    q("Ils ne sont plus mariés. Ils ont :", "divorcé", ["grandi", "élevé"]),
    q("Ma cousine se marie ___ un Belge.", "avec", ["à", "de"]),
    q("Avant le mariage, ils :", "se fiancent", ["divorcent", "prennent leur retraite"]),
    d("Beaucoup d'enfants ___ en été. (sinh ra, naître ở hiện tại)", "naissent"),
    d("Les enfants ___ vite ! (lớn lên, grandir ở hiện tại)", "grandissent"),
    d("Elle ___ seule ses deux enfants. (nuôi dạy, élever ở hiện tại)", "élève"),
    d("À dix-huit ans, on devient ___ . (người lớn)", "adulte"),
    d("Mon voisin ne travaille plus, il est ___ . (đã nghỉ hưu)", "retraité|à la retraite|en retraite"),
  ] });
  them({ id: "gta2cd1tv5", bai: M + "tv-dong-nghiep", dt: "TP", ten: "Từ vựng: đồng nghiệp và công sở", consigne: HON, cau: () => [
    g("Associez chaque personne à sa définition.", ["Il apprend le métier dans l'entreprise.", "Elle dirige l'entreprise.", "Il achète un produit ou un service.", "Elle travaille avec moi."], ["un client", "une collègue", "un stagiaire", "une patronne"], [2, 3, 0, 1]),
    q("Il arrive toujours à l'heure. Il est :", "ponctuel", ["exigeant", "efficace"]),
    q("On prend un café à dix heures : c'est la :", "pause", ["réunion", "retraite"]),
    q("Elle finit son travail vite et bien. Elle est :", "efficace", ["maladroite", "réservée"]),
    q("Premier jour de travail. Vous parlez à la directrice. Vous dites :", "Bonjour madame, je suis ravi de vous rencontrer.", ["Salut, ça va ?", "Tu fais quoi ici ?"]),
    d("La ___ commence à neuf heures dans la grande salle. (cuộc họp)", "réunion"),
    d("Nous sommes six dans l'___ . (nhóm làm việc)", "équipe"),
    d("Julien est malade, je le ___ aujourd'hui. (thay thế, remplacer)", "remplace"),
    d("Ma patronne est ___ : elle veut un travail parfait. (đòi hỏi cao)", "exigeante"),
    d("Son ___ est au deuxième étage, à côté de l'ascenseur. (văn phòng)", "bureau"),
  ] });
  them({ id: "gta2cd1tv6", bai: M + "tv-lam-quen", dt: "TP", ten: "Từ vựng: làm quen", consigne: HON, cau: () => [
    g("Associez les phrases qui vont ensemble.", ["Je te présente Hoa.", "On se revoit quand ?", "Tu vis seul ?", "Tu as un téléphone ?"], ["Oui, je suis célibataire.", "Oui, on échange nos numéros.", "Enchanté, Hoa !", "Samedi prochain, si tu veux."], [2, 3, 0, 1]),
    q("Je ne l'ai jamais vu. C'est :", "un inconnu", ["un proche", "un copain"]),
    q("Je ___ mes amis au café tous les vendredis.", "retrouve", ["rencontre", "présente"], "Đã quen rồi thì dùng retrouver; rencontrer là gặp lần đầu hoặc tình cờ."),
    q("Je te présente ___ mes amis.", "à", ["avec", "chez"]),
    q("Une femme dit :", "Enchantée !", ["Enchanté !", "Enchantés !"]),
    d("On fait ___ autour d'un café. (làm quen)", "connaissance"),
    d("Il y a une ___ chez Karim samedi à 20 h. (tiệc tối)", "soirée|fête"),
    d("Nous ___ de nos voyages. (trò chuyện, discuter ở hiện tại)", "discutons"),
    d("Il me donne ___ devant le cinéma à 19 h. (hẹn gặp)", "rendez-vous"),
    d("Le mardi, je vais au ___ de lecture. (câu lạc bộ)", "club"),
  ] });
  them({ id: "gta2cd1tv7", bai: M + "tv-ban-than", dt: "JR", ten: "Từ vựng: bạn thân ở trường", consigne: HON, cau: () => [
    g("Associez les phrases qui vont ensemble.", ["Je n'ai pas de stylo.", "On est toujours ensemble.", "Ne le dis à personne !", "Il est midi, j'ai faim."], ["C'est un secret.", "On va à la cantine !", "Je te prête le mien.", "On est inséparables."], [2, 3, 0, 1]),
    q("Entre deux cours, on joue dans la cour. C'est :", "la récréation", ["la cantine", "la bande"]),
    q("Il rit de moi devant les autres. Il ___ de moi.", "se moque", ["se confie", "partage"]),
    q("Un vrai ami te ___ quand on t'attaque.", "défend", ["emprunte", "raconte"]),
    q("J'emprunte un livre. Le livre est :", "à une autre personne", ["à moi", "à personne"], "Emprunter là đi mượn, prêter là cho mượn."),
    d("Zoé est ma ___ amie. (bạn thân nhất)", "meilleure"),
    d("Il me ___ toujours sa journée. (kể, raconter)", "raconte"),
    d("On ___ le même goûter à la récré. (chia sẻ, partager)", "partage"),
    d("On est une ___ de cinq copains. (nhóm)", "bande"),
    d("Mes camarades de ___ sont sympas. (cùng lớp)", "classe"),
  ] });
  them({ id: "gta2cd1tv8", bai: M + "tv-trai-he", dt: "JR", ten: "Từ vựng: trại hè", consigne: HON, cau: () => [
    g("Associez chaque objet ou activité à sa définition.", ["une tente", "un sac de couchage", "une randonnée", "une veillée"], ["une longue marche dans la nature", "la soirée tous ensemble", "une petite maison en tissu", "on dort dedans quand il fait froid"], [2, 3, 0, 1]),
    q("Chloé organise les jeux à la colo. Elle est :", "animatrice", ["chanteuse", "joueuse"]),
    q("Je pense beaucoup à mes parents. Ils me :", "manquent", ["amusent", "inscrivent"], "« Tớ nhớ bố mẹ » là mes parents me manquent."),
    q("Je m'inscris ___ l'atelier de théâtre.", "à", ["de", "chez"]),
    q("Le soir, on chante autour du :", "feu de camp", ["sac de couchage", "dernier jour"]),
    d("On ___ beaucoup pendant les jeux ! (vui chơi, s'amuser)", "s'amuse"),
    d("En colo, on se fait des ___ très vite. (bạn)", "amis|copains"),
    d("Je pars en ___ de vacances en juillet. (trại hè)", "colonie"),
    d("Mon ___ gagne le grand jeu ! (đội)", "équipe"),
    d("Le ___ jour, tout le monde pleure. (cuối cùng)", "dernier"),
  ] });
  them({ id: "gta2cd1tv9", bai: M + "tv-than-tuong", dt: "JR", ten: "Từ vựng: thần tượng", consigne: HON, cau: () => [
    g("Associez chaque personne à son activité.", ["une joueuse", "un chanteur", "un fan", "une actrice"], ["Il chante sur scène.", "Il va à tous les concerts du groupe.", "Elle marque des buts.", "Elle joue dans des films."], [2, 0, 1, 3]),
    q("Tout le monde le connaît. Il est :", "célèbre", ["timide", "simple"]),
    q("Je suis ce joueur sur Internet. Ici, « suis » vient du verbe :", "suivre", ["être", "savoir"]),
    q("Tu ressembles ___ ton idole !", "à", ["de", "avec"]),
    q("Leur chanson est numéro un. Elle a du :", "succès", ["secret", "défaut"]),
    d("J'___ son courage. (ngưỡng mộ, admirer)", "admire"),
    d("Ce soir, je vais au ___ de mon groupe préféré. (buổi hoà nhạc)", "concert"),
    d("Elle chante très bien, elle a beaucoup de ___ . (tài năng)", "talent"),
    d("Cette chanteuse est mon ___ . (thần tượng)", "idole"),
    d("Je voudrais un ___ sur mon tee-shirt, s'il vous plaît ! (chữ ký tặng)", "autographe"),
  ] });

  /* ── Ngữ pháp ── */
  let N = M + "np-bat-quy-tac";
  them({ id: "gta2cd1np11", bai: N, ten: "Động từ -ir, -re, -oir: chọn dạng đúng", consigne: CHON, cau: () => [
    q("Ils ___ le bus tous les matins.", "prennent", ["prendent", "prenent"]),
    q("Nous ___ un cadeau pour Léa.", "choisissons", ["choisons", "choisissent"]),
    q("Elle ___ venir demain.", "peut", ["peux", "peuve"]),
    q("Tu ___ Paul ? C'est mon voisin.", "connais", ["sais", "connaît"]),
    q("Je ___ la fenêtre, il fait chaud.", "ouvre", ["ouvris", "ouvrit"], "Ouvrir chia như động từ -er."),
    q("Vous ___ souvent des messages ?", "recevez", ["reçoivez", "recevoir"]),
    q("Il ___ son bus depuis dix minutes.", "attend", ["attends", "attendt"]),
    q("Mes amis ___ que je suis là.", "savent", ["sachent", "saivent"]),
  ] });
  them({ id: "gta2cd1np12", bai: N, ten: "Động từ -ir, -re, -oir: chia ở hiện tại", consigne: CHIA, cau: () => [
    d("Les enfants ___ à neuf heures. (dormir)", "dorment"), d("Nous ___ à dix-sept heures. (finir)", "finissons"), d("Tu ___ le japonais ? (apprendre)", "apprends"),
    d("Ils ___ ensemble depuis deux ans. (vivre)", "vivent"), d("Vous ___ un café ? (vouloir)", "voulez"), d("Je ___ partir maintenant. (devoir)", "dois"),
    d("Elle ___ à ses amis toutes les semaines. (écrire)", "écrit"), d("On ___ ce soir ? (sortir)", "sort"), d("Mes parents ne ___ pas sa réaction. (comprendre)", "comprennent"), d("Nous nous ___ demain ! (voir)", "voyons"),
  ] });
  them({ id: "gta2cd1np13", bai: N, ten: "Động từ -ir, -re, -oir: đổi chủ ngữ", consigne: DOI, cau: () => [
    d("Il part tôt. → Nous ___ tôt.", "partons"), d("Je connais Lina. → Elles ___ Lina.", "connaissent"), d("Tu réussis. → Ils ___ .", "réussissent"), d("Nous vendons la voiture. → Il ___ la voiture.", "vend"), d("Je peux venir. → Vous ___ venir.", "pouvez"), d("Elle lit. → Elles ___ .", "lisent"), d("Vous recevez un prix. → Je ___ un prix.", "reçois"), d("Je sors. → Ils ___ .", "sortent"),
  ] });
  them({ id: "gta2cd1np14", bai: N, ten: "Viết: một ngày của người tôi ngưỡng mộ", consigne: VIET, cau: () => [
    v("Décrivez une personne que vous admirez et sa journée. Utilisez au moins cinq de ces verbes : partir, finir, lire, écrire, prendre, savoir, pouvoir, vivre. (60 mots minimum)", "J'admire ma tante Hạnh. Elle vit à la campagne et elle est institutrice. Le matin, elle part à six heures et elle prend son vélo. Elle connaît tous les enfants du village et elle sait écouter leurs problèmes. Le soir, elle lit et elle écrit des histoires pour ses élèves. Elle finit tard, mais elle est toujours de bonne humeur. Avec elle, on peut parler de tout !"),
  ] });

  N = M + "np-phan-than";
  them({ id: "gta2cd1np21", bai: N, ten: "Động từ phản thân: chọn đại từ", consigne: CHON, cau: () => [
    q("Nous ___ voyons ce soir.", "nous", ["se", "vous"]), q("Tu ___ souviens de lui ?", "te", ["se", "me"]), q("Je veux ___ reposer.", "me", ["se", "te"], "Chủ ngữ là je nên đại từ là me."), q("Ils ___ écrivent souvent.", "s'", ["se", "les"]),
    q("Je me brosse ___ dents.", "les", ["mes", "des"]), q("Elle ___ sa voiture le dimanche.", "lave", ["se lave", "s'est lave"], "Rửa một vật khác: không có se."), q("Il ___ jamais.", "ne se dépêche", ["se ne dépêche", "se dépêche ne"]), q("Vous ___ bien ?", "vous entendez", ["entendez-vous vous", "s'entendez"]),
  ] });
  them({ id: "gta2cd1np22", bai: N, ten: "Động từ phản thân: chia ở hiện tại", consigne: ["Conjuguez le verbe entre parenthèses au présent. Écrivez aussi le pronom.", "Chia động từ trong ngoặc ở hiện tại. Viết cả đại từ."], cau: () => [
    d("Je ___ à six heures. (se lever)", "me lève"), d("Elles ___ pour la salle de bains. (se disputer)", "se disputent"), d("Nous ___ au café à 18 h. (se retrouver)", "nous retrouvons"), d("Tu ___ pendant les vacances ? (s'ennuyer)", "t'ennuies"),
    d("Il ___ à la photo. (s'intéresser)", "s'intéresse"), d("Vous ___ de votre petit frère ? (s'occuper)", "vous occupez"), d("On ___ depuis dix ans. (se connaître)", "se connaît"), d("Mes voisins ___ en juin. (se marier)", "se marient"),
  ] });
  them({ id: "gta2cd1np23", bai: N, ten: "Động từ phản thân: phủ định và nguyên mẫu", consigne: DOI, cau: () => [
    d("Je me couche tard. (négation avec ne... pas) → Je ___ tard.", "ne me couche pas"), d("Ils se parlent. (négation avec ne... plus) → Ils ___ .", "ne se parlent plus"), d("Tu t'inquiètes. (négation avec ne... jamais) → Tu ___ .", "ne t'inquiètes jamais"),
    d("Nous nous levons tôt. (devoir) → Nous devons ___ tôt.", "nous lever"), d("Je me repose. (vouloir) → Je veux ___ .", "me reposer"), d("Vous vous revoyez. (aller) → Vous allez ___ .", "vous revoir"),
  ] });
  them({ id: "gta2cd1np24", bai: N, ten: "Viết: bạn thân và tôi", consigne: VIET, cau: () => [
    v("Présentez votre meilleur(e) ami(e) : comment vous vous entendez, quand vous vous voyez, pourquoi vous vous disputez. (60 mots minimum)", "Ma meilleure amie s'appelle Ngân. Nous nous connaissons depuis l'enfance et nous nous entendons très bien. Nous nous voyons le samedi : nous nous promenons au bord du lac et nous nous racontons notre semaine. Parfois, nous nous disputons parce qu'elle est toujours en retard et moi, je m'énerve vite ! Mais nous nous réconcilions toujours avant de nous coucher. Je peux compter sur elle."),
  ] });

  N = M + "np-venir-de";
  them({ id: "gta2cd1np31", bai: N, ten: "Vừa, đang hay sắp?", consigne: CHON, cau: () => [
    q("Le train est parti il y a une minute. Il ___ de partir.", "vient", ["va", "est"]), q("Chut ! Elle est en train ___ dormir.", "de", ["à", "pour"]), q("Prends ton parapluie, il ___ pleuvoir. Le ciel est tout noir !", "va", ["vient de", "est en train"]), q("Je suis sous la douche. Je :", "suis en train de me laver", ["viens de me laver", "vais me laver"]),
    q("Je viens ___ arriver.", "d'", ["de", "à"]), q("Nous venons de ___ .", "manger", ["mangé", "mangeons"]), q("« Tu as faim ? » « Non, plus du tout, je ___ . »", "viens de déjeuner", ["vais déjeuner", "suis en train déjeuner"]), q("Je viens de ___ lever.", "me", ["se", "te"]),
  ] });
  them({ id: "gta2cd1np32", bai: N, ten: "Être en train de, venir de: điền", consigne: DIEN, cau: () => [
    d("Ils ___ de se marier : la fête est finie depuis une heure. (venir)", "viennent"), d("Je suis en ___ de lire ton message.", "train"), d("Nous ___ de rencontrer nos voisins. (venir)", "venons"), d("Attends, il est en train ___ écrire.", "d'"), d("Tu ___ de rentrer ? Tu as encore ton manteau ! (venir)", "viens"), d("Elles ___ en train de se préparer. (être)", "sont"),
  ] });
  them({ id: "gta2cd1np33", bai: N, ten: "Être en train de, venir de: biến đổi", consigne: ["Transformez avec « venir de » ou « être en train de ».", "Biến đổi với « venir de » hoặc « être en train de »."], cau: () => [
    d("Je mange. (être en train de) → Je ___ .", "suis en train de manger"), d("Il est sorti il y a une minute. (venir de) → Il ___ .", "vient de sortir"), d("Nous discutons. (être en train de) → Nous ___ .", "sommes en train de discuter"), d("Ils ont appelé il y a deux minutes. (venir de) → Ils ___ .", "viennent d'appeler"), d("Elle s'habille. (être en train de) → Elle ___ .", "est en train de s'habiller"), d("J'ai fini il y a un instant. (venir de) → Je ___ .", "viens de finir"),
  ] });
  them({ id: "gta2cd1np34", bai: N, ten: "Viết: tin nhắn lúc này", consigne: VIET, cau: () => [
    v("Vous êtes à une fête. Écrivez un message à un ami absent : dites ce qui vient de se passer, ce que les gens sont en train de faire et ce que vous allez faire après. (60 mots minimum)", "Salut Théo ! Je suis chez Karim et il y a beaucoup de monde. Je viens d'arriver et je viens de rencontrer sa sœur, elle est très drôle. En ce moment, Karim est en train de préparer des crêpes et ses cousins sont en train de danser dans le salon. Après, nous allons jouer aux cartes, puis nous allons couper le gâteau. Tu vas venir ? On t'attend ! Bises, Lan"),
  ] });

  N = M + "np-cau-hoi";
  them({ id: "gta2cd1np41", bai: N, ten: "Câu hỏi: chọn từ hỏi", consigne: CHON, cau: () => [
    q("___ se passe ?", "Qu'est-ce qui", ["Qu'est-ce que", "Qui est-ce que"]), q("___ tu fais ce soir ?", "Qu'est-ce que", ["Qu'est-ce qui", "Quoi"]), q("___ vient dîner ? Paul et Zoé.", "Qui", ["Que", "Quoi"]), q("Avec ___ est-ce que tu pars ? Avec ma sœur.", "qui", ["quoi", "que"]),
    q("Tu parles de ___ ? De mon travail.", "quoi", ["que", "qui"]), q("« Tu n'aimes pas le café ? » « ___ , j'adore ! »", "Si", ["Oui", "Non"]), q("Où ___ ?", "habite-t-il", ["habite-il", "est-ce qu'habite-il"]), q("___ admirez-vous ? Ma grand-mère.", "Qui", ["Qu'est-ce que", "Quoi"]),
  ] });
  them({ id: "gta2cd1np42", bai: N, ten: "Câu hỏi: điền từ còn thiếu", consigne: ["Complétez les questions. Regardez bien la réponse.", "Điền vào câu hỏi. Nhìn kỹ câu trả lời."], cau: () => [
    d("« ___ est-ce que vous habitez ? » « À Marseille. »", "Où"), d("« Depuis ___ est-ce que vous vous connaissez ? » « Depuis 2019. »", "quand"), d("« ___ est-ce que tu ris ? » « Parce que ce film est drôle ! »", "Pourquoi"), d("« ___ de frères as-tu ? » « Deux. »", "Combien"),
    d("« ___ est ton ami ? » « Il est grand et timide. »", "Comment"), d("« Tu penses à ___ ? » « À ma mère. »", "qui"), d("« Tu penses à ___ ? » « À mes vacances. »", "quoi"), d("« Quel ___ a ta fille ? » « Elle a six ans. »", "âge"),
  ] });
  them({ id: "gta2cd1np43", bai: N, ten: "Câu hỏi: đổi sang est-ce que", consigne: ["Transformez les questions avec « est-ce que ».", "Đổi câu hỏi sang dạng có « est-ce que »."], cau: () => [
    d("Tu habites où ? (est-ce que)", "Où est-ce que tu habites ?", "", true), d("Vous partez quand ? (est-ce que)", "Quand est-ce que vous partez ?", "", true), d("Tu fais quoi ? (est-ce que)", "Qu'est-ce que tu fais ?", "", true), d("Comment voyagez-vous ? (est-ce que)", "Comment est-ce que vous voyagez ?", "", true), d("Aimez-vous la musique ? (est-ce que)", "Est-ce que vous aimez la musique ?", "", true), d("Pourquoi pleure-t-elle ? (est-ce que)", "Pourquoi est-ce qu'elle pleure ?", "", true),
  ] });
  them({ id: "gta2cd1np44", bai: N, ten: "Viết: phỏng vấn một người", consigne: VIET, cau: () => [
    v("Vous interviewez une personne que vous admirez. Écrivez huit questions variées : trois types de questions, avec qui, que, où, pourquoi, qu'est-ce qui.", "Bonjour ! Où êtes-vous né ? Qu'est-ce que vous faites le matin ? Avec qui est-ce que vous travaillez ? Qu'est-ce qui vous rend heureux ? Pourquoi avez-vous choisi ce métier ? Vous avez des défauts ? Qui admirez-vous ? Quand est-ce que vous vous reposez ?"),
  ] });

  N = M + "np-tinh-tu";
  them({ id: "gta2cd1np51", bai: N, ten: "Tính từ: chọn dạng và vị trí", consigne: CHON, cau: () => [
    q("C'est un ___ homme.", "bel", ["beau", "belle"]), q("Elle est très ___ .", "sportive", ["sportif", "sportife"]), q("J'ai un ___ ami à Bruxelles.", "vieil", ["vieux", "vieille"]), q("Nous avons ___ bons voisins.", "de", ["des", "les"]),
    q("Quelle phrase est correcte ?", "Elle a une voiture rouge.", ["Elle a une rouge voiture.", "Elle a rouge une voiture."]), q("Quelle phrase est correcte ?", "C'est une petite maison.", ["C'est une maison petit.", "C'est une petit maison."]), q("Ma sœur est ___ de moi.", "jalouse", ["jaloux", "jaleuse"]), q("Il porte une chemise ___ .", "blanche", ["blanc", "blance"]),
  ] });
  them({ id: "gta2cd1np52", bai: N, ten: "Tính từ: hợp giống và số", consigne: ["Écrivez l'adjectif entre parenthèses à la forme correcte.", "Viết tính từ trong ngoặc ở dạng đúng."], cau: () => [
    d("une amie ___ (généreux)", "généreuse"), d("des filles ___ (créatif)", "créatives"), d("la ___ rencontre (premier)", "première"), d("une ___ histoire (bon)", "bonne"), d("une ___ voisine (nouveau)", "nouvelle"),
    d("des amis ___ (original)", "originaux"), d("une réunion ___ (long)", "longue"), d("une mère ___ (inquiet)", "inquiète"), d("une collègue ___ (ponctuel)", "ponctuelle"), d("une voix ___ (doux)", "douce"),
  ] });
  them({ id: "gta2cd1np53", bai: N, ten: "Tính từ: đổi sang giống cái hoặc số nhiều", consigne: DOI, cau: () => [
    d("un voisin curieux → une voisine ___", "curieuse"), d("un vieux monsieur → une ___ dame", "vieille"), d("un beau garçon → un ___ enfant", "bel"), d("un grand chien noir → de grands chiens ___", "noirs"), d("un homme fier → une femme ___", "fière"), d("un nouveau collègue → un ___ ami", "nouvel"), d("un garçon travailleur → une fille ___", "travailleuse"), d("un ami discret → une amie ___", "discrète"),
  ] });
  them({ id: "gta2cd1np54", bai: N, ten: "Viết: chân dung một người thân", consigne: VIET, cau: () => [
    v("Faites le portrait d'un proche : physique, caractère, qualités et défauts. Utilisez au moins huit adjectifs. (60 mots minimum)", "Mon grand-père est un bel homme de soixante-dix-huit ans. Il est grand et mince, il a les cheveux blancs et de petites lunettes rondes. Il est calme, généreux et très curieux : il lit deux journaux par jour. Il raconte de bonnes histoires et il a le sens de l'humour. Son défaut ? Il est têtu ! Quand il a une idée, il ne change jamais d'avis. Mais je suis fière de lui."),
  ] });

  /* ── Giao tiếp ── */
  const ht = (k, dt, ten, cau) => them({ id: `gta2cd1${k}${dt.toLowerCase()}`, bai: M + "giao-tiep", dt, ten, consigne: ["Lisez le dialogue, puis répondez aux questions.", "Đọc hội thoại rồi trả lời câu hỏi."], van: thoai(k), cau });
  ht("ht1", "TP", "Hội thoại 1: đồng nghiệp mới", () => [
    q("Où travaille Tuấn ?", "Au service informatique", ["À la comptabilité", "À la cuisine"]), q("Depuis combien de temps Sophie travaille-t-elle ici ?", "Huit ans", ["Huit mois", "Une semaine"]), q("Comment est Marc ?", "Réservé mais gentil", ["Bavard et drôle", "Exigeant et jaloux"]), q("Qu'est-ce que la directrice n'aime pas ?", "Les gens qui arrivent en retard", ["Les gens qui mangent au bureau", "Les nouveaux collègues"]), q("Qu'est-ce que Tuấn propose pour jeudi ?", "D'apporter un plat", ["D'inviter l'équipe au restaurant", "De faire une réunion"]) ]);
  ht("ht2", "TP", "Hội thoại 2: buổi tối ở nhà Karim", () => [
    q("Qui est Olivier ?", "Le cousin de Karim", ["Le voisin de Lan", "Le professeur de piano"]), q("Où habite Lan ?", "Dans l'immeuble de Karim", ["Près de la gare", "Chez Olivier"], "Lan là « sa voisine du troisième »."), q("Quel est leur point commun ?", "La musique", ["Le métier", "Le quartier de leur enfance"]), q("Pourquoi Olivier propose-t-il à Lan de venir ?", "Son groupe cherche une pianiste", ["Il veut apprendre le piano", "Il cherche un appartement"]), q("À la fin, Olivier propose de :", "se tutoyer", ["rentrer ensemble", "appeler Karim"]) ]);
  ht("ht3", "JR", "Hội thoại 1: bạn mới trong lớp", () => [
    q("D'où vient Thảo ?", "D'un collège au Vietnam", ["D'un autre collège de la ville", "D'une école de dessin"]), q("Comment se sent Thảo ?", "Un peu stressée", ["En colère", "Déçue"]), q("Thảo dit qu'elle est réservée :", "au début seulement", ["avec tout le monde, toujours", "avec sa famille"]), q("Qu'est-ce que Lina et Thảo aiment toutes les deux ?", "Le badminton", ["Le théâtre", "La cuisine"]), q("Qu'est-ce qu'Emma propose pour midi ?", "De manger ensemble", ["De jouer au badminton", "De rentrer à la maison"]) ]);
  ht("ht4", "JR", "Hội thoại 2: cãi nhau rồi làm lành", () => [
    q("Pourquoi Bảo est-il en colère au début ?", "Il pense que Sami a raconté son secret", ["Sami a perdu son cahier", "Sami est amoureux d'Alice"]), q("Quel est le secret ?", "Un poème pour Alice", ["Une mauvaise note", "Un cadeau pour Sami"]), q("Comment les autres connaissent-ils le secret ?", "Le cahier était ouvert sur une table", ["Alice a parlé", "Sami a écrit un message"]), q("Qu'est-ce que Sami fait depuis le matin ?", "Il défend Bảo", ["Il se moque de Bảo", "Il cherche le cahier"]), q("Que pense Alice du poème ?", "Elle le trouve très beau", ["Elle le trouve ridicule", "Elle ne l'a pas lu"]) ]);
  them({ id: "gta2cd1gt1", bai: M + "giao-tiep", ten: "Mẫu câu: nói gì trong tình huống này?", consigne: ["Choisissez la phrase qui convient à la situation.", "Chọn câu hợp với tình huống."], cau: () => [
    q("Vous présentez une amie à votre directrice.", "Je vous présente Lina, une amie.", ["Je te présente Lina.", "Vous présentez-moi Lina."]), q("Un collègue vous vouvoie. Vous voulez dire « tu ».", "On peut se tutoyer ?", ["Vous êtes d'accord avec toi ?", "Tu dois me dire vous."]), q("Votre ami est triste.", "Ça ne va pas ? Qu'est-ce qui se passe ?", ["Ce n'est pas grave.", "Enchanté !"]), q("On vous dit : « Je suis désolé pour le retard. »", "Ce n'est pas grave.", ["Avec plaisir.", "Félicitations !"]),
    q("Votre sœur a peur avant son examen.", "Ne t'inquiète pas, ça va aller.", ["C'est ma faute.", "On garde le contact !"]), q("Vous partez et vous voulez revoir la personne.", "On se revoit bientôt ?", ["On ne se connaît pas, je crois ?", "Il est comment ?"]), q("Vous voulez connaître le caractère de son voisin.", "Il est comment, ton voisin ?", ["Il va comment, ton voisin ?", "Il fait quoi, ton voisin ?"]), q("Vous décrivez une amie.", "Elle a les cheveux courts.", ["Elle est les cheveux courts.", "Elle a des courts cheveux."]) ] });

  /* ── Ngữ âm ── */
  them({ id: "gta2cd1na1", bai: M + "ngu-am", ten: "Ngữ âm: đuôi giống cái và chính tả é, er, ez", consigne: HON, cau: () => [
    q("Dans quel mot prononce-t-on le « t » ?", "contente", ["content", "discret"]), q("« Curieux » devient « curieuse ». Quel son entend-on à la fin ?", "[z]", ["[s]", "[t]"]), q("Quels mots se prononcent de la même façon ?", "fier, fière", ["grand, grande", "bon, bonne"]), q("« Sportif » devient « sportive ». Le son [f] devient :", "[v]", ["[z]", "[p]"]), q("Quel mot contient le son [ɛ] (comme « e » tiếng Việt) ?", "mauvais", ["marié", "parlez"]),
    q("Ils veulent se ___ .", "marier", ["marié", "mariez"], "Thay được bằng vendre: viết -er."), q("Il est ___ depuis un an.", "marié", ["marier", "mariez"], "Thay được bằng vendu: viết -é."), q("Vous ___ beaucoup.", "parlez", ["parler", "parlé"]) ] });

  /* ── Đọc hiểu ── */
  const DOC = ["Lisez le texte, puis répondez aux questions.", "Đọc văn bản rồi trả lời câu hỏi."];
  them({ id: "gta2cd1dh1", bai: M + "doc-hieu", ten: "Đọc: hàng xóm ở phố Lilas", consigne: DOC, van: van("d1"), cau: () => [
    q("Le texte parle surtout :", "des habitants d'un immeuble", ["d'un restaurant de quartier", "d'une dispute entre voisins"]), q("Pourquoi Mme Costa est-elle « curieuse » ?", "Elle sait qui entre et qui sort", ["Elle lit beaucoup de livres", "Elle voyage souvent"]), q("Quel frère perd ses clés ?", "Jules", ["Hugo", "Les deux"]), q("Quand les frères se réconcilient-ils ?", "Le soir", ["Le matin", "Le dimanche"]),
    q("Quel est le métier de Dũng ?", "Cuisinier", ["Gardien", "Écrivain"]), q("Le dimanche, Mme Costa :", "apporte le dessert", ["prépare la soupe", "reste chez elle"]), q("Vrai ou faux ? Avant, les voisins étaient déjà très proches.", "Faux", ["Vrai"], "« Avant, on se disait juste bonjour. »") ] });
  them({ id: "gta2cd1dh2tp", bai: M + "doc-hieu", dt: "TP", ten: "Đọc: chân dung Claire Morel", consigne: DOC, van: van("d2tp"), cau: () => [
    q("Où peut-on lire ce texte ?", "Dans un journal d'entreprise", ["Dans un guide touristique", "Dans une petite annonce"]), q("Claire arrive au travail :", "avant ses collègues", ["après ses collègues", "à neuf heures et demie"]), q("Quand Yanis est stressé, il :", "parle avec Claire", ["rentre chez lui", "prépare le café"]), q("Quel est le défaut de Claire ?", "Elle est têtue", ["Elle est bavarde", "Elle oublie les prénoms"]), q("Après le travail, Claire :", "aide des personnes âgées", ["travaille dans un café", "se repose"]), q("Vrai ou faux ? Claire est déjà à la retraite.", "Faux", ["Vrai"], "« Elle prend sa retraite dans deux ans. »"), q("Quel est son projet ?", "Ouvrir un café", ["Écrire dans un journal", "Voyager avec une association"]) ] });
  them({ id: "gta2cd1dh2jr", bai: M + "doc-hieu", dt: "JR", ten: "Đọc: nhật ký trại hè", consigne: DOC, van: van("d2jr"), cau: () => [
    q("Où se passe la colo ?", "À la montagne", ["Au bord de la mer", "En ville"], "« Dans les Alpes »."), q("Pourquoi le narrateur dort-il mal ?", "Ses camarades font du bruit", ["Il a peur des araignées", "Il a froid"]), q("Comment est Chloé ?", "Drôle et patiente", ["Sportive et sévère", "Timide et calme"], "Chị ấy vui tính và không bao giờ nổi giận."), q("Pourquoi l'équipe perd-elle le jeu ?", "Deux garçons se disputent", ["Il pleut", "Ils n'ont pas de carte"]), q("Que fait Tim jeudi ?", "Il prête un vêtement à Yacine", ["Il sort un jeu de cartes", "Il change de tente"]), q("Vrai ou faux ? Le dernier jour, le narrateur est seulement triste.", "Faux", ["Vrai"], "« Je suis content de revoir mes parents, mais je suis triste aussi. »"), q("À la fin, les ronflements de Malo vont :", "lui manquer", ["le réveiller", "l'amuser"]) ] });

  /* ── Luyện dạng đề ── */
  const NOI = ["Répondez à voix haute avec deux ou trois phrases, puis écoutez votre enregistrement.", "Trả lời thành tiếng, mỗi câu hai hoặc ba câu, rồi nghe lại mình nói."];
  const noi = (id, dt, ten, ds) => them({ id, bai: M + "de-noi-1", dt, ten, consigne: NOI, ghiAm: true, cau: () => ds.map(([h, m]) => v(h, m)) });
  noi("gta2cd1noi1tp", "TP", "Nói phần 1: tự giới thiệu (vous)", [
    ["Présentez-vous pendant une minute : nom, ville, famille, travail, loisirs.", "Je m'appelle Lê Quang Minh, j'ai vingt-huit ans et j'habite à Đà Nẵng. Je suis célibataire et je vis avec mon frère. Je travaille dans un hôtel, à la réception. J'aime mon métier parce que je rencontre des gens de tous les pays. Le week-end, je fais du vélo et je retrouve mes amis au café."],
    ["Parlez-moi de votre famille.", "Nous sommes quatre. Mes parents sont à la retraite et ils vivent à la campagne. J'ai une sœur, elle est mariée et elle a deux enfants."],
    ["Vous vous entendez bien avec vos collègues ?", "Oui, très bien. On déjeune ensemble et on s'aide beaucoup. Mon chef est exigeant, mais il est juste."],
    ["Comment est votre meilleur ami ?", "Il s'appelle Sơn. Il est grand, drôle et un peu maladroit. On se connaît depuis le lycée et je peux compter sur lui."],
    ["Quelles sont vos qualités et vos défauts ?", "Je suis patient et ponctuel. Mais je suis aussi un peu têtu : je n'aime pas changer d'avis."],
    ["Que faites-vous quand vous êtes de mauvaise humeur ?", "J'écoute de la musique ou je marche au bord de la mer. Après une heure, ça va mieux."],
  ]);
  noi("gta2cd1noi1jr", "JR", "Nói phần 1: tự giới thiệu (tu)", [
    ["Présente-toi pendant une minute : nom, ville, famille, collège, loisirs.", "Je m'appelle Phạm Bảo Anh, j'ai treize ans et j'habite à Cần Thơ avec mes parents et mon petit frère. Je suis en cinquième. Ma matière préférée, c'est l'anglais parce que la prof est drôle. Après les cours, je fais du dessin et je joue avec mon chien."],
    ["Parle-moi de ta famille.", "Mon père est professeur et ma mère est infirmière. J'ai un petit frère de six ans. Il est mignon, mais il est très bavard !"],
    ["Tu t'entends bien avec tes camarades de classe ?", "Oui, on est une bonne bande. Parfois, on se dispute pour des jeux, mais on se réconcilie vite."],
    ["Comment est ton meilleur ami ou ta meilleure amie ?", "Elle s'appelle Vy. Elle est petite, elle a les cheveux longs et elle est très drôle. Elle garde tous mes secrets."],
    ["Qui est ton idole ? Pourquoi ?", "C'est une joueuse de volley. J'admire son courage parce qu'elle s'entraîne tous les jours."],
    ["Qu'est-ce que tu fais quand tu t'ennuies ?", "Je lis des bandes dessinées ou j'appelle une copine. S'il fait beau, je sors avec mon chien."],
  ]);
  /* Bài nghe thật (31/12): đề chỉ ghi « Dialogue 1 »…, lời thoại nằm ở lời giải và lời chép, chỉ mở sau khi nộp. */
  const NGHE = ["Écoutez l'enregistrement une seule fois, sans pause : chaque dialogue est lu deux fois. Associez chaque dialogue à une situation. Attention : il y a six situations, mais seulement quatre dialogues.", "Bấm nghe một lần rồi để chạy đến hết, không dừng: mỗi hội thoại được đọc hai lần. Ghép mỗi hội thoại với một tình huống. Chú ý: có sáu tình huống nhưng chỉ bốn hội thoại."];
  const nghe4 = (so, thoai, choix, dap) => {
    const id = `gta2cd1ng${so}`;
    them({ id, bai: M + "de-nghe-4", ten: `Ghép hội thoại với tình huống: bộ ${so}`, consigne: NGHE, audio: `${KHO_NGHE}kb-${id}.mp3`, loiNghe: thoai.flat(),
      cau: () => [{ ...g("Quelle situation correspond à chaque dialogue ?", thoai.map((_, i) => `Dialogue ${i + 1}`), choix, dap),
        explanation: ["Lời thoại", ...thoai.map((t, i) => `Dialogue ${i + 1} : ${t.map(([, chu]) => `« ${chu} »`).join(" ")}`)].join("\n") }] });
  };
  nghe4(1, [
    [["shimmer", "Maman, voici Louis, il est dans mon équipe de volley."], ["coral", "Bonjour Louis, entre !"]],
    [["ash", "Tu es libre samedi ? Je fête mon anniversaire."], ["nova", "Oh oui, avec plaisir !"]],
    [["onyx", "Hier, j'ai crié et ce n'était pas juste."], ["ash", "N'en parlons plus, on est toujours amis."]],
    [["coral", "Il est deux heures du matin et votre musique est encore très forte !"], ["onyx", "Ah, je baisse le son tout de suite."]]],
  ["S'excuser", "Se plaindre", "Féliciter quelqu'un", "Présenter quelqu'un", "Donner un conseil", "Inviter quelqu'un"], [3, 5, 0, 1]);
  nghe4(2, [
    [["shimmer", "J'ai réussi mon examen !"], ["onyx", "Bravo ! Je suis très fier de toi."]],
    [["ash", "On se fait un cinéma samedi soir ?"], ["nova", "C'est gentil, mais ma cousine vient dîner à la maison."]],
    [["shimmer", "Je ne connais personne dans mon nouveau lycée."], ["ash", "Tu peux t'inscrire à un club, c'est une bonne idée."]],
    [["coral", "Il ne répond pas au téléphone, j'ai peur."], ["onyx", "Ne t'inquiète pas, il est dans le train."]]],
  ["Rassurer quelqu'un", "Remercier quelqu'un", "Refuser une invitation", "Féliciter quelqu'un", "Donner un conseil", "Se présenter"], [3, 2, 4, 0]);

  /* ── Kiểm tra cuối chủ đề: 24 câu máy chấm + 1 bài viết ── */
  const MAIL = "<p>Salut Inès,</p><p>Je viens d'arriver à Grenoble et je suis en train de découvrir ma nouvelle vie ! J'habite avec deux colocataires. Sarah est étudiante, elle est très ouverte et elle rit tout le temps. Vincent est plus réservé : il lit beaucoup et il parle peu. Au début, j'étais un peu inquiète, mais il est très gentil. Hier, il m'a préparé un thé parce que j'étais malade.</p><p>On s'entend bien, mais on se dispute parfois pour la vaisselle. Tu me connais, je suis maladroite : je viens de casser la tasse préférée de Sarah ! Heureusement, elle n'est pas fâchée.</p><p>Tu veux venir le week-end du 14 ? Je te présente tout le monde et on va marcher en montagne. Réponds-moi vite !</p><p>Bises,<br />Mai</p>";
  them({ id: "gta2cd1kt", bai: M + "kiem-tra", ten: "Kiểm tra cuối Chủ đề 1: Portraits et rencontres", consigne: ["Répondez à toutes les questions. Pour la partie lecture, lisez le message de Mai.", "Trả lời mọi câu hỏi. Ở phần đọc, đọc tin nhắn của Mai."], van: MAIL, cau: () => [
    q("Vocabulaire. Il ne change jamais d'avis. Il est :", "têtu", ["fidèle", "ouvert"]), q("Vocabulaire. Elle est fière ___ son travail.", "de", ["à", "pour"]), q("Vocabulaire. Après la dispute, ils veulent :", "se réconcilier", ["s'ennuyer", "se moquer"]), q("Vocabulaire. Le concert est annulé, je suis :", "déçu", ["fier", "amoureux"]),
    d("Vocabulaire. Je m'___ bien avec mes voisins. (hợp nhau)", "entends"), d("Vocabulaire. Il ne dit pas la vérité, il n'est pas ___ . (trung thực)", "honnête"), d("Vocabulaire. La patience est une grande ___ . (đức tính)", "qualité"), d("Vocabulaire. Le chien est méchant, l'enfant a ___ . (sợ)", "peur"),
    q("Grammaire. ___ se passe ?", "Qu'est-ce qui", ["Qu'est-ce que", "Que"]), q("Grammaire. Nous ___ demain.", "nous voyons", ["se voyons", "voyons-nous nous"]), q("Grammaire. C'est un ___ ami.", "vieil", ["vieux", "vieille"]), q("Grammaire. J'ai ___ bons amis.", "de", ["des", "les"]),
    d("Grammaire. Ils ___ le français. (apprendre, présent)", "apprennent"), d("Grammaire. Elle ___ de partir, tu l'as manquée d'une minute ! (venir)", "vient"), d("Grammaire. Je suis en ___ de cuisiner. (đang làm)", "train"), d("Grammaire. Je dois ___ lever tôt. (se lever)", "me"), d("Grammaire. une voisine ___ (curieux)", "curieuse"), d("Grammaire. Nous ___ à midi. (finir, présent)", "finissons"),
    q("Lecture. Mai écrit à Inès pour :", "raconter sa nouvelle vie et l'inviter", ["demander de l'argent", "chercher une colocataire"]), q("Lecture. Comment est Vincent ?", "Réservé mais gentil", ["Ouvert et drôle", "Bavard et maladroit"]), q("Lecture. Pourquoi Vincent a-t-il préparé un thé ?", "Mai était malade", ["C'était l'anniversaire de Mai", "Sarah avait froid"]), q("Lecture. Les colocataires se disputent pour :", "la vaisselle", ["le bruit", "la salle de bains"]), q("Lecture. Qui a cassé la tasse ?", "Mai", ["Sarah", "Vincent"]), q("Lecture. Le week-end du 14, Mai propose :", "une marche en montagne", ["un repas au restaurant", "un concert"]),
    v("Écriture. Vous répondez à Mai : vous acceptez son invitation, vous parlez d'un nouvel ami ou d'un nouveau collègue et vous dites comment vous vous sentez en ce moment. (60 mots minimum)", "Salut Mai ! Merci pour ton message. Je suis contente pour toi, tes colocataires ont l'air sympas ! Oui, je viens le 14 avec plaisir. J'adore la montagne ! Moi aussi, je viens de rencontrer quelqu'un : Adam, un nouveau collègue. Il est drôle et très curieux, il pose mille questions ! On déjeune ensemble tous les jours. En ce moment, je suis un peu stressée par le travail, alors ce week-end va me faire du bien. À bientôt ! Bises, Inès"),
  ] });
};
