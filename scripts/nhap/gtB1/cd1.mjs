/* Bài tập Chủ đề 1 Giáo trình B1: Parcours de vie. Lời giải bằng tiếng Pháp. Hội thoại và bài đọc lấy thẳng từ
 * src/content/giaoTrinh/b1/docCd1KyNang.js, đừng chép lại ở đây. */
import { HOI_THOAI, BAI_DOC } from "../../../src/content/giaoTrinh/b1/docCd1KyNang.js";

const CHON = ["Choisissez la bonne réponse.", "Chọn câu trả lời đúng."];
const HON = ["Répondez aux questions et complétez les phrases.", "Trả lời câu hỏi và điền vào chỗ trống."];
const DOI = ["Transformez les phrases comme indiqué.", "Biến đổi câu theo yêu cầu."];
const VIET = ["Écrivez un petit texte. Relisez-vous avant d'envoyer.", "Viết một đoạn ngắn. Đọc lại trước khi gửi."];
const van = (k) => BAI_DOC[k].van.map((p) => `<p>${p}</p>`).join("");
const thoai = (k) => HOI_THOAI[k].luot.map((l) => `<p><strong>${l.ai} :</strong> ${l.fr}</p>`).join("");

export default ({ them, q, d, v, g }) => {
  const M = "b1-cd1-";
  /* ── Từ vựng ── */
  them({ id: "gtb1cd1tv1", bai: M + "tv-tinh-cach", ten: "Từ vựng: tính cách và cách ứng xử", consigne: HON, cau: () => [
    g("Associez chaque personne à une expression.", ["Elle fait toujours ce qu'elle a dit.", "Il ne trouve jamais les mots pour refuser.", "Elle se débrouille partout sans aide.", "Il s'intéresse à toutes les cultures."], ["Elle est débrouillarde.", "Il a du mal à dire non.", "Il est égoïste.", "Elle tient ses promesses.", "Il a l'esprit ouvert."], [3, 1, 0, 4]),
    q("Il pense seulement à lui. Il est :", "égoïste", ["prudent", "exigeant"]),
    q("Elle recommence jusqu'à ce que ça marche. Elle est :", "persévérante", ["égoïste", "prudente"]),
    q("Mon frère est doué ___ le dessin.", "pour", ["à", "de"], "On dit « doué pour » + nom."),
    q("« J'ai pris sur moi » veut dire :", "je suis resté calme malgré ma colère", ["j'ai emporté mes affaires", "j'ai accepté un nouveau travail"]),
    d("Avant de parler en public, il doit prendre ___ en lui. (sự tự tin)", "confiance"),
    d("J'ai du ___ à me lever tôt. (thấy khó)", "mal", "« Avoir du mal à » signifie « trouver difficile »."),
    d("Pour travailler avec des enfants, il faut faire ___ de patience. (tỏ ra)", "preuve"),
    d("Dans un groupe que je ne connais pas, je ne suis pas à l'___ . (thoải mái)", "aise"),
    d("Tu as progressé parce que tu as fait des ___ . (nỗ lực)", "efforts"),
  ] });
  them({ id: "gtb1cd1tv2", bai: M + "tv-buoc-ngoat", ten: "Từ vựng: những bước ngoặt trong đời", consigne: HON, cau: () => [
    g("Associez les expressions de même sens.", ["repartir de zéro", "du jour au lendemain", "se lancer dans", "renoncer à"], ["très soudainement", "abandonner", "tout recommencer", "commencer avec énergie", "hésiter longtemps"], [2, 0, 3, 1]),
    q("Avant de signer, il faut ___ une décision.", "prendre", ["faire", "mettre"], "On dit « prendre une décision », mais « faire un choix »."),
    q("Elle a renoncé ___ son voyage.", "à", ["de", "pour"]),
    q("On lui a proposé un rôle et il a dit oui tout de suite. Il a :", "saisi sa chance", ["perdu sa chance", "tenté le diable"]),
    q("Cet événement a changé ma vie. Il a été :", "un tournant", ["une habitude", "un détail"]),
    d("L'an dernier, j'ai eu l'___ de visiter le Laos. (có dịp)", "occasion"),
    d("Ils se sont ___ à Toulouse en 2020. (chuyển đến sống)", "installés"),
    d("En quittant son emploi, elle a pris un ___ . (rủi ro)", "risque"),
    d("Mon premier emploi a été une ___ importante. (một chặng)", "étape"),
    d("Dès ___ je l'ai vu, je l'ai reconnu. (ngay khi)", "que"),
  ] });
  them({ id: "gtb1cd1tv3", bai: M + "tv-thanh-cong", ten: "Từ vựng: thành công và thất bại", consigne: HON, cau: () => [
    g("Associez chaque situation à une expression.", ["Il a encore perdu, mais il continue l'entraînement.", "Elle voulait courir dix kilomètres, elle l'a fait.", "Il a arrêté après la première difficulté.", "Elle ne refera pas la même erreur."], ["atteindre son objectif", "baisser les bras", "tirer une leçon", "tenir bon", "passer un examen"], [3, 0, 1, 2]),
    q("J'ai réussi ___ ouvrir la porte.", "à", ["de", "pour"], "« Réussir à » + infinitif."),
    q("Elle a passé son examen lundi. Cela veut dire :", "elle a fait l'examen", ["elle a eu son diplôme", "elle a échoué"], "« Passer un examen », c'est seulement y participer."),
    q("Nous sommes arrivés en retard ___ des embouteillages.", "à cause", ["grâce", "malgré"], "Le résultat est négatif : à cause de."),
    q("___ sa peur, il a sauté.", "Malgré", ["Grâce à", "À cause de"], "« Malgré » exprime une opposition."),
    d("J'ai trouvé cet appartement ___ à une amie. (nhờ)", "grâce"),
    d("Ce fut un ___ : personne n'est venu. (thất bại)", "échec"),
    d("Tu parles mieux qu'en septembre, tu as fait des ___ . (tiến bộ)", "progrès"),
    d("Ils ont ___ beaucoup de difficultés avant d'ouvrir leur restaurant. (vượt qua, surmonter)", "surmonté"),
    d("À soixante ans, elle a enfin réalisé son ___ . (ước mơ)", "rêve"),
  ] });
  them({ id: "gtb1cd1tv4", bai: M + "tv-cam-xuc", ten: "Từ vựng: từ chỉ cảm xúc", consigne: HON, cau: () => [
    g("Associez chaque situation à un sentiment.", ["On a retrouvé mon chat après trois jours.", "Dans cinq minutes, je monte sur scène.", "Je regarde les photos de mon enfance.", "Mon meilleur ami a oublié mon anniversaire."], ["la nostalgie", "le trac", "la déception", "le soulagement", "la jalousie"], [3, 1, 0, 2]),
    q("Elle a ___ une grande tristesse.", "ressenti", ["senti bien", "réussi"], "On ressent un sentiment."),
    q("Je regrette ___ menti.", "d'avoir", ["avoir", "de"], "« Regretter de » + infinitif passé."),
    q("Quelle phrase est correcte ?", "Je suis vraiment épuisé.", ["Je suis très épuisé.", "Je suis un peu épuisé."], "« Épuisé » exprime déjà un degré très fort."),
    q("« J'en ai assez » veut dire :", "je ne supporte plus", ["je suis satisfait", "j'ai bien mangé"]),
    d("À l'aéroport, j'avais le cœur ___ . (thắt lại)", "serré"),
    d("Sa question indiscrète m'a mis mal à l'___ . (không thoải mái)", "aise"),
    d("Elle a été ___ par la mort de son chien. (xúc động mạnh, bouleverser)", "bouleversée"),
    d("Je me ___ de vous revoir bientôt. (vui mừng, se réjouir)", "réjouis"),
    d("Il criait, mais elle a gardé son ___ . (bình tĩnh)", "calme"),
  ] });
  them({ id: "gtb1cd1tv5", bai: M + "tv-doi-nghe", dt: "TP", ten: "Từ vựng: thay đổi nghề nghiệp", consigne: HON, cau: () => [
    g("Associez chaque personne à une expression.", ["Elle a écrit une lettre pour quitter son emploi.", "L'usine a fermé, il a perdu son poste.", "Il travaille seul, sans patron.", "Elle prend des cours pour apprendre un métier."], ["être licencié", "suivre une formation", "démissionner", "gagner au loto", "être à son compte"], [2, 0, 4, 1]),
    q("Ancien pilote, il s'est reconverti ___ l'agriculture.", "dans", ["à", "sur"]),
    q("Avant, elle gagnait 3 000 euros ; maintenant, 2 200. Elle a accepté :", "une baisse de salaire", ["une formation", "une retraite"]),
    q("« Je suis une formation » vient du verbe :", "suivre", ["être", "finir"]),
    q("Dans ce métier, elle s'épanouit. Cela veut dire :", "elle est heureuse et elle progresse", ["elle s'ennuie", "elle est très fatiguée"]),
    d("Le menuisier et le plombier font un métier ___ . (nghề chân tay)", "manuel"),
    d("Je voulais donner un ___ à mon travail. (ý nghĩa)", "sens"),
    d("Ils ont créé leur ___ avec 5 000 euros. (công ty)", "entreprise"),
    d("Elle a ___ son diplôme l'été dernier. (lấy được, obtenir)", "obtenu"),
    d("Avec deux emplois, il gagne bien sa ___ . (kiếm sống)", "vie"),
  ] });
  them({ id: "gtb1cd1tv6", bai: M + "tv-xa-que", dt: "TP", ten: "Từ vựng: sống xa quê", consigne: HON, cau: () => [
    g("Associez chaque phrase à une expression.", ["Je pense à ma famille et je pleure le soir.", "Je remplis des dossiers pour la préfecture.", "Ici, je suis aussi bien que dans ma maison.", "Je ne comprends pas ce qu'on me dit."], ["la barrière de la langue", "se sentir chez soi", "le mal du pays", "les démarches administratives", "les racines"], [2, 3, 1, 0]),
    q("Je me suis habituée ___ froid.", "au", ["du", "le"], "« S'habituer à » + le = au."),
    q("Ma famille ___ .", "me manque", ["je manque", "manque moi"], "Le sujet est la personne absente."),
    q("Elle vit ___ depuis dix ans.", "à l'étranger", ["dans l'étranger", "en étranger"]),
    q("Il s'est bien adapté ___ sa nouvelle vie.", "à", ["de", "avec"]),
    d("N'oublie pas de nous donner des ___ ! (tin tức)", "nouvelles"),
    d("Je reste en ___ avec mes anciens voisins. (giữ liên lạc)", "contact"),
    d("Le dimanche, sans amis, je me sentais ___ . (cô đơn, một phụ nữ nói)", "seule"),
    d("Mon premier repas à la cantine a été un vrai ___ culturel. (cú sốc)", "choc"),
    d("Son titre de ___ est valable un an. (cư trú)", "séjour"),
  ] });
  them({ id: "gtb1cd1tv7", bai: M + "tv-chuyen-truong", dt: "JR", ten: "Từ vựng: chuyển trường", consigne: HON, cau: () => [
    g("Associez chaque phrase à une expression.", ["Je copie les leçons de la semaine dernière.", "Avant la rentrée, je cherche la cantine et le gymnase.", "Pendant la récréation, il reste seul au fond de la cour.", "Maintenant, je suis bien dans ma classe."], ["repérer les lieux", "être à l'écart", "trouver sa place", "rattraper les cours", "sécher les cours"], [3, 0, 1, 2]),
    q("Elle va changer ___ école.", "d'", ["l'", "de l'"], "« Changer de » + nom sans article."),
    q("Il est arrivé en mars. Il est arrivé :", "en cours d'année", ["à la rentrée", "à la fin de l'année"]),
    q("Les élèves de la classe l'ont choisi pour les représenter. Il est :", "délégué", ["surveillant", "correspondant"]),
    q("Notre famille quitte cet appartement pour un autre. Nous :", "déménageons", ["voyageons", "redoublons"]),
    d("J'ai fait ___ avec ma voisine de table. (làm quen)", "connaissance"),
    d("J'étais malade deux semaines, j'ai pris du ___ . (bị chậm)", "retard"),
    d("Elle s'est vite ___ dans sa nouvelle classe. (hoà nhập, s'intégrer)", "intégrée"),
    d("Tout le monde rit et s'aide : l'___ est très bonne. (không khí)", "ambiance"),
    d("Le dernier jour, j'ai dit au ___ à mes professeurs. (tạm biệt)", "revoir"),
  ] });
  them({ id: "gtb1cd1tv8", bai: M + "tv-tinh-ban", dt: "JR", ten: "Từ vựng: tình bạn", consigne: HON, cau: () => [
    g("Associez chaque situation à une expression.", ["J'ai cru qu'il se moquait de moi, mais je me trompais.", "Après la dispute, c'est elle qui m'a appelé.", "On aime et on pense les mêmes choses.", "Il a raconté mon secret à tout le collège."], ["trahir la confiance", "faire le premier pas", "un malentendu", "être sur la même longueur d'onde", "faire connaissance"], [2, 1, 3, 0]),
    q("J'ai pardonné ___ ma sœur.", "à", ["de", "avec"]),
    q("Je me confie ___ mon cousin.", "à", ["en", "avec"]),
    q("Depuis qu'il a changé de ville, on se parle moins. On :", "s'est éloignés", ["s'est rapprochés", "s'est confiés"]),
    q("Quand j'étais triste, mes amis m'ont :", "soutenu", ["trahi", "éloigné"]),
    d("Tu peux tout lui dire, il sait garder un ___ . (bí mật)", "secret"),
    d("Je me suis ___ avec Hugo pour une histoire de jeu vidéo. (giận nhau, se fâcher, một bạn nam nói)", "fâché"),
    d("Le samedi, je retrouve ma ___ de copains au parc. (nhóm bạn)", "bande"),
    d("Il est ___ de mon nouveau copain. (ghen)", "jaloux"),
    d("Je m'___ bien avec toute l'équipe. (hoà thuận, s'entendre)", "entends"),
  ] });

  /* ── Ngữ pháp 1: hiện tại ── */
  let N = M + "np-hien-tai";
  them({ id: "gtb1cd1np11", bai: N, ten: "Hiện tại: depuis, il y a, pendant", consigne: CHON, cau: () => [
    q("J'apprends le français ___ deux ans.", "depuis", ["il y a", "pendant"], "L'action continue : présent + depuis."),
    q("Elle a commencé la danse ___ six mois.", "il y a", ["depuis", "pendant"], "« Il y a » indique un moment passé."),
    q("Hier, nous avons marché ___ trois heures.", "pendant", ["depuis", "il y a"], "« Pendant » indique une durée terminée."),
    q("Ça fait une heure ___ je t'attends !", "que", ["depuis", "quand"], "« Ça fait... que »."),
    q("Je ___ ici depuis 2018.", "travaille", ["ai travaillé", "travaillais"], "La personne travaille encore ici."),
    q("Chut ! Le bébé est en ___ de dormir.", "train", ["cours", "fait"]),
    q("Il vient ___ partir, tu l'as manqué de peu.", "de", ["à", "pour"], "« Venir de » + infinitif : passé récent."),
    q("Dans « Demain, je commence un nouveau travail », le présent exprime :", "un futur proche et certain", ["une habitude", "une vérité générale"]),
    q("Dans « En 1998, mes parents se rencontrent à Huế », le présent :", "rend le récit plus vivant", ["parle d'une habitude", "parle du futur"], "C'est le présent de narration."),
  ] });
  them({ id: "gtb1cd1np12", bai: N, ten: "Hiện tại: chia động từ khó", consigne: ["Conjuguez le verbe entre parenthèses au présent.", "Chia động từ trong ngoặc ở hiện tại."], cau: () => [
    d("Depuis la rentrée, ils ___ une formation. (suivre)", "suivent"), d("Elle ___ des études depuis septembre. (reprendre)", "reprend"), d("Nous ___ une nouvelle vie. (commencer)", "commençons"), d("Je ___ que tu as raison. (croire)", "crois"),
    d("Vous ___ souvent de la nostalgie ? (ressentir)", "ressentez"), d("Ils ___ leurs promesses. (tenir)", "tiennent"), d("Il ___ de se tromper. (craindre)", "craint"), d("Nous ___ dans deux mois. (déménager)", "déménageons"),
    d("Elle ne ___ jamais son calme. (perdre)", "perd"), d("Mes parents ___ à Nice depuis dix ans. (vivre)", "vivent"),
  ] });
  them({ id: "gtb1cd1np13", bai: N, ten: "Hiện tại: đổi cách nói thời gian", consigne: DOI, cau: () => [
    d("Je cherche un emploi depuis un mois. → Ça ___ un mois que je cherche un emploi.", "fait"),
    d("Il est arrivé il y a cinq minutes. → Il ___ d'arriver.", "vient"),
    d("Ça fait dix ans qu'elle habite ici. → Elle habite ici ___ dix ans.", "depuis"),
    d("Nous dînons en ce moment. → Nous sommes ___ de dîner.", "en train"),
    d("Elle a commencé à travailler en 2020 et elle travaille encore. → Elle travaille ___ 2020.", "depuis"),
    d("Ils se connaissent depuis le lycée. → Ça fait longtemps ___ ils se connaissent.", "qu'"),
  ] });
  them({ id: "gtb1cd1np14", bai: N, ten: "Viết: cuộc sống của tôi lúc này", consigne: VIET, cau: () => [
    v("Présentez votre vie actuelle : où vous vivez et depuis quand, ce que vous êtes en train d'apprendre, ce qui va changer bientôt. Utilisez « depuis », « ça fait... que » et « en train de ». (60 mots minimum)", "J'habite à Nha Trang depuis ma naissance, dans une maison près de la mer. Ça fait trois ans que je travaille dans une agence de voyages. J'aime mon métier parce que je rencontre des gens du monde entier. En ce moment, je suis en train d'apprendre le français, car beaucoup de nos clients sont francophones. Le mois prochain, je pars en stage à Đà Nẵng. Je viens de réserver ma chambre et je suis très impatiente."),
  ] });

  /* ── Ngữ pháp 2: passé composé, imparfait ── */
  N = M + "np-pc-imparfait";
  them({ id: "gtb1cd1np21", bai: N, ten: "Passé composé hay imparfait: chọn trong ngữ cảnh", consigne: CHON, cau: () => [
    q("Je lisais tranquillement quand soudain quelqu'un ___ à la porte.", "a frappé", ["frappait", "frappe"], "Une action soudaine interrompt la lecture."),
    q("Ce matin-là, il ___ froid et les rues étaient vides.", "faisait", ["a fait", "fait"], "On décrit le décor : imparfait."),
    q("J'___ dix ans à Đà Lạt, puis je suis parti.", "ai vécu", ["vivais", "vis"], "La durée est limitée et terminée : passé composé."),
    q("Avant, elle ___ ses vacances chez sa tante chaque été.", "passait", ["a passé", "passe"], "« Chaque été » indique une habitude."),
    q("Pendant que je ___ la cuisine, il a rangé le salon.", "faisais", ["ai fait", "fais"], "« Pendant que » introduit l'action en cours."),
    q("Quand il a vu le chien, il ___ peur et il a couru.", "a eu", ["avait", "a"], "C'est une réaction soudaine."),
    q("Je ne ___ pas que tu étais malade ! Personne ne me l'avait dit.", "savais", ["ai su", "sais"], "C'est un état : imparfait."),
    q("D'abord, elle a ouvert la fenêtre, puis elle ___ .", "a crié", ["criait", "crie"], "Les actions se suivent : passé composé."),
  ] });
  them({ id: "gtb1cd1np22", bai: N, ten: "Kể chuyện: một đêm ở sân ga", consigne: ["Conjuguez le verbe entre parenthèses au passé composé ou à l'imparfait. Les phrases racontent une seule histoire.", "Chia động từ trong ngoặc ở passé composé hoặc imparfait. Các câu kể cùng một câu chuyện."], cau: () => [
    d("C'était en hiver. Il ___ très tard. (être)", "était"),
    d("J'___ mon train depuis une heure. (attendre)", "attendais"),
    d("Le quai était vide et je ___ à m'inquiéter. (commencer, tình trạng đang diễn ra)", "commençais"),
    d("Tout à coup, une vieille dame ___ à côté de moi. (s'asseoir)", "s'est assise"),
    d("Elle ___ un grand manteau rouge. (porter)", "portait"),
    d("Elle m'___ un morceau de gâteau. (offrir)", "a offert"),
    d("Nous ___ pendant deux heures. (discuter)", "avons discuté"),
    d("Quand le train ___ , elle m'a serré la main. (arriver)", "est arrivé"),
    d("Je ne l'___ jamais revue. (avoir, passé composé của revoir)", "ai"),
  ] });
  them({ id: "gtb1cd1np23", bai: N, ten: "Đưa đoạn văn từ hiện tại về quá khứ", consigne: ["Mettez le verbe au passé composé ou à l'imparfait.", "Đổi động từ sang passé composé hoặc imparfait."], cau: () => [
    d("Il pleut et je suis fatigué. → Il ___ et j'étais fatigué.", "pleuvait"),
    d("Soudain, la lumière s'éteint. → Soudain, la lumière ___ .", "s'est éteinte"),
    d("D'habitude, nous mangeons à midi. → D'habitude, nous ___ à midi.", "mangions"),
    d("Elle descend du bus et elle tombe. → Elle est descendue du bus et elle ___ .", "est tombée"),
    d("Je veux partir, mais la porte est fermée. → Je ___ partir, mais la porte était fermée.", "voulais"),
    d("Ils restent trois jours chez nous. → Ils ___ trois jours chez nous.", "sont restés"),
    d("Quand je l'appelle, il dort. → Quand je l'ai appelé, il ___ .", "dormait"),
  ] });
  them({ id: "gtb1cd1np24", bai: N, ten: "Viết: một cuộc gặp không ngờ", consigne: VIET, cau: () => [
    v("Racontez une rencontre qui vous a marqué(e). Décrivez d'abord le lieu et le moment, puis racontez ce qui s'est passé. (80 mots minimum)", "L'été dernier, je voyageais seule dans le nord du pays. Un soir, il pleuvait très fort et je cherchais mon hôtel. Je ne connaissais personne et mon téléphone ne marchait plus. Une femme qui fermait son magasin m'a vue et elle m'a fait entrer. Elle m'a donné une serviette et un thé chaud. Nous avons parlé de nos familles pendant une heure, puis son fils m'a accompagnée à l'hôtel. Elle ne me connaissait pas, et pourtant elle m'a aidée comme une amie. Depuis, je lui écris à chaque nouvel an."),
  ] });

  /* ── Ngữ pháp 3: plus-que-parfait ── */
  N = M + "np-plus-que-parfait";
  them({ id: "gtb1cd1np31", bai: N, ten: "Plus-que-parfait: việc nào xảy ra trước?", consigne: CHON, cau: () => [
    q("Quand nous sommes arrivés au cinéma, le film ___ .", "avait déjà commencé", ["a déjà commencé", "commence déjà"], "Le film a commencé avant notre arrivée."),
    q("« Elle a retrouvé la bague que Paul lui avait offerte. » Que s'est-il passé en premier ?", "Paul a offert la bague.", ["Elle a retrouvé la bague.", "Les deux en même temps."]),
    q("Il était déçu parce qu'il ___ son train.", "avait raté", ["rate", "était raté"], "« Rater » se conjugue avec avoir."),
    q("Elles ___ parties avant la fin.", "étaient", ["avaient", "sont eu"], "« Partir » se conjugue avec être."),
    q("Je n'avais ___ la mer avant ce voyage.", "jamais vu", ["vu jamais", "jamais voir"], "« Jamais » se place avant le participe."),
    q("Le matin, j'ai préparé mon sac, puis je ___ .", "suis sorti", ["étais sorti", "avais sorti"], "Les actions sont racontées dans l'ordre : passé composé."),
    q("Nous ___ levés à cinq heures, alors à midi, nous dormions debout.", "nous étions", ["nous avions", "étions"], "Un verbe pronominal prend toujours être."),
    q("Quelle phrase dit que le voleur n'était plus là ?", "Quand la police est arrivée, le voleur était parti.", ["Quand la police est arrivée, le voleur est parti.", "Quand la police est arrivée, le voleur partait."], "Le départ est antérieur à l'arrivée."),
  ] });
  them({ id: "gtb1cd1np32", bai: N, ten: "Plus-que-parfait: chia động từ", consigne: ["Conjuguez le verbe entre parenthèses au plus-que-parfait.", "Chia động từ trong ngoặc ở plus-que-parfait."], cau: () => [
    d("J'___ mes clés, alors j'ai attendu dehors. (oublier)", "avais oublié"), d("Elle ___ avant midi. (partir)", "était partie"), d("Nous ___ de l'aider. (promettre)", "avions promis"), d("Ils ___ au lycée. (se rencontrer)", "s'étaient rencontrés"),
    d("Tu ___ la nouvelle avant moi. (apprendre)", "avais appris"), d("Vous ___ une table pour six. (réserver)", "aviez réservé"), d("Ma tante ___ en France très jeune. (venir)", "était venue"), d("Je m'___ très tôt ce jour-là. (se coucher, un homme parle)", "étais couché"),
    d("On nous ___ la vérité. (dire)", "avait dit"), d("Les enfants ___ tout le gâteau. (manger)", "avaient mangé"),
  ] });
  them({ id: "gtb1cd1np33", bai: N, ten: "Plus-que-parfait: nối hai việc", consigne: ["Reliez les deux faits. Le premier fait s'est passé avant l'autre.", "Nối hai sự việc. Việc thứ nhất xảy ra trước việc kia."], cau: () => [
    d("Il a mal dormi. Le matin, il était fatigué. → Le matin, il était fatigué parce qu'il ___ mal dormi.", "avait"),
    d("Le magasin a fermé. Je suis arrivé. → Quand je suis arrivé, le magasin ___ .", "avait fermé"),
    d("Elle a perdu son billet. Elle n'a pas pu entrer. → Elle n'a pas pu entrer parce qu'elle ___ son billet.", "avait perdu"),
    d("Tom est sorti. J'ai appelé. → Quand j'ai appelé, Tom ___ déjà sorti.", "était"),
    d("Mon oncle m'a donné une montre. Je l'ai perdue. → J'ai perdu la montre que mon oncle m'___ .", "avait donnée"),
    d("Ils se sont disputés. Ils ne se parlaient plus. → Ils ne se parlaient plus parce qu'ils ___ disputés.", "s'étaient"),
  ] });
  them({ id: "gtb1cd1np34", bai: N, ten: "Viết: một ngày mọi thứ đều hỏng", consigne: VIET, cau: () => [
    v("Racontez une journée où tout est allé de travers. Expliquez ce qui s'était passé avant. Utilisez au moins trois verbes au plus-que-parfait. (80 mots minimum)", "Le jour de mon entretien, rien ne s'est passé comme prévu. J'avais préparé mes vêtements la veille, mais mon petit frère avait renversé du café dessus. J'ai mis une vieille chemise et j'ai couru vers l'arrêt : le bus était déjà passé. Quand je suis enfin arrivé, la secrétaire m'a regardé avec surprise. J'avais noté la mauvaise date ! L'entretien était prévu pour le lendemain. Sur le moment, j'avais honte, mais nous avons ri ensemble. Le lendemain, j'étais très détendu et j'ai obtenu le poste."),
  ] });

  /* ── Ngữ pháp 4: câu hỏi ── */
  N = M + "np-cau-hoi";
  them({ id: "gtb1cd1np41", bai: N, ten: "Câu hỏi đảo ngữ và si, oui, non", consigne: CHON, cau: () => [
    q("Quelle question est correcte ?", "Pourquoi Marie est-elle partie ?", ["Pourquoi est Marie partie ?", "Pourquoi Marie elle est partie-t-elle ?"], "Le nom reste devant, le pronom vient après le verbe."),
    q("Vos parents ___ d'accord ?", "étaient-ils", ["étaient-elles", "ils étaient-ils"]),
    q("___ des places libres ?", "Y a-t-il", ["Y a-il", "Il y a-t"], "On ajoute « t » entre deux voyelles."),
    q("Tu n'as pas faim ? ___ , j'ai très faim !", "Si", ["Oui", "Non"], "On contredit une question négative avec « si »."),
    q("Vous n'êtes jamais allé en Belgique ? ___ , jamais.", "Non", ["Si", "Oui"], "La personne confirme la négation."),
    q("___ avez-vous parlé de ce projet ?", "À qui", ["Qui", "Qui à"], "La préposition se place devant le mot interrogatif."),
    q("Quelle question est correcte ?", "Ne voulez-vous pas vous asseoir ?", ["Ne voulez pas vous vous asseoir ?", "Voulez-vous ne pas asseoir ?"], "« Ne » et « pas » entourent le verbe et le pronom."),
    q("Vous écrivez à une directrice. Quelle question choisissez-vous ?", "Quand le stage commence-t-il ?", ["C'est quand, le stage ?", "Il commence quand, ton stage ?"], "L'inversion convient à un message formel."),
  ] });
  them({ id: "gtb1cd1np42", bai: N, ten: "Đảo ngữ: điền phần còn thiếu", consigne: ["Complétez la question avec le verbe entre parenthèses et le pronom qui convient (exemple : a-t-il).", "Hoàn thành câu hỏi bằng động từ trong ngoặc và đại từ thích hợp (ví dụ: a-t-il)."], cau: () => [
    d("Votre sœur ___ du piano ? (jouer, présent)", "joue-t-elle"), d("Pourquoi Paul ___ refusé ? (avoir, présent)", "a-t-il"), d("Où vos amis ___ cet été ? (aller, présent)", "vont-ils"), d("Le train ___ à l'heure ? (être, présent)", "est-il"),
    d("Depuis quand ___ ici, madame ? (habiter, présent, vous)", "habitez-vous"), d("Vos filles ___ parties seules ? (être, présent)", "sont-elles"), d("Combien ce voyage ___ coûté ? (avoir, présent)", "a-t-il"), d("Que ___ de cette idée ? (penser, présent, tu)", "penses-tu"),
  ] });
  them({ id: "gtb1cd1np43", bai: N, ten: "Từ câu nói thường sang câu hỏi trang trọng", consigne: ["Posez la même question avec l'inversion. Écrivez la question entière.", "Đặt lại câu hỏi bằng đảo ngữ. Viết cả câu."], cau: () => [
    d("Vous travaillez où ?", "Où travaillez-vous ?", "", true),
    d("Est-ce que vous avez des enfants ?", "Avez-vous des enfants ?", "", true),
    d("Pourquoi est-ce que votre fils a changé d'école ?", "Pourquoi votre fils a-t-il changé d'école ?", "", true),
    d("Est-ce que Léa est contente de son choix ?", "Léa est-elle contente de son choix ?", "", true),
    d("Avec qui est-ce que vous êtes parti ?", "Avec qui êtes-vous parti ?", "", true),
    d("Est-ce que vous n'avez pas peur ?", "N'avez-vous pas peur ?", "", true),
  ] });
  them({ id: "gtb1cd1np44", bai: N, ten: "Viết: phỏng vấn một người bạn khâm phục", consigne: VIET, cau: () => [
    v("Vous allez interviewer une personne que vous admirez. Présentez-la en deux phrases, puis écrivez cinq questions avec inversion, dont une question négative. (60 mots minimum)", "Je vais interviewer Mme Hạnh, qui a ouvert une école dans son village à soixante ans. Tout le monde la connaît dans notre région. Madame, pourquoi avez-vous créé cette école ? Votre famille était-elle d'accord avec ce projet ? Comment les habitants ont-ils réagi au début ? N'avez-vous jamais eu envie d'abandonner ? Enfin, quels conseils donneriez-vous à un jeune qui rêve de faire comme vous ?"),
  ] });

  /* ── Nói và viết có lập luận ── */
  N = M + "lap-luan";
  them({ id: "gtb1cd1ll1", bai: N, ten: "Lập luận: chọn từ nối", consigne: CHON, cau: () => [
    q("Je voudrais changer de travail ___ je m'ennuie.", "parce que", ["par exemple", "à mon avis"]),
    q("___ il pleuvait, nous sommes restés à la maison.", "Comme", ["Car", "En effet"], "« Comme » présente la cause en début de phrase ; « car » ne commence pas une phrase."),
    q("Les voyages rendent plus tolérant. ___ , on découvre d'autres façons de vivre.", "En effet", ["En fait", "Par contre"], "« En effet » explique l'idée précédente."),
    q("On croit qu'il est timide. ___ , il est très bavard !", "En fait", ["En effet", "Par exemple"], "« En fait » corrige une idée."),
    q("Mon oncle a changé trois fois de métier. ___ , il a été cuisinier puis chauffeur.", "Ainsi", ["Car", "Comme"], "« Ainsi » introduit une illustration."),
    q("Laquelle de ces phrases est un exemple ?", "Quand j'ai raté mon examen, j'ai changé de méthode.", ["L'échec est utile.", "On apprend de ses erreurs."], "Un exemple est un fait précis."),
    q("Quelle phrase est correcte ?", "À mon avis, c'est une bonne idée.", ["À mon avis, je pense que c'est bon.", "Je suis d'accord que c'est bon."], "On donne son opinion une seule fois."),
  ] });
  them({ id: "gtb1cd1ll2", bai: N, ten: "Lập luận: ý kiến, lý do hay ví dụ?", consigne: ["Associez chaque phrase à son rôle dans le raisonnement.", "Ghép mỗi câu với vai trò của nó trong lập luận."], cau: () => [
    g("Faut-il quitter sa ville natale ?", ["Pour moi, c'est une expérience importante.", "En effet, on devient plus indépendant.", "Ainsi, ma cousine a appris à gérer son argent.", "Bien sûr, on se sent parfois seul."], ["un exemple", "une opinion", "une nuance", "une raison"], [1, 3, 0, 2]),
    g("L'amitié peut-elle durer malgré la distance ?", ["Je trouve que oui.", "On peut se parler tous les jours grâce à Internet, car c'est gratuit.", "Par exemple, mon ami vit au Japon et nous jouons ensemble le samedi.", "Mais il faut faire des efforts des deux côtés."], ["une nuance", "une raison", "une opinion", "un exemple"], [2, 1, 3, 0]),
  ] });
  them({ id: "gtb1cd1ll3", bai: N, ten: "Viết ba câu: ý kiến, lý do, ví dụ", consigne: ["Répondez à chaque question en trois phrases : une opinion, une raison, un exemple.", "Trả lời mỗi câu hỏi bằng ba câu: một ý kiến, một lý do, một ví dụ."], cau: () => [
    v("Faut-il prendre des risques dans la vie ? (30 mots minimum)", "À mon avis, il faut prendre des risques, mais pas tous les jours. En effet, on apprend beaucoup quand on sort de ses habitudes. Par exemple, j'ai accepté un travail dans une autre ville sans connaître personne, et j'y ai rencontré mes meilleurs amis."),
    v("L'échec est-il utile ? (30 mots minimum)", "Je trouve que l'échec est utile, parce qu'il nous oblige à changer de méthode. On comprend mieux ses erreurs que ses réussites. Ainsi, après avoir raté mon examen de conduite, j'ai pris un autre moniteur et j'ai réussi le mois suivant."),
  ] });

  /* ── Giao tiếp ── */
  const ht = (k, dt, ten, cau) => them({ id: `gtb1cd1${k}${dt.toLowerCase()}`, bai: M + "giao-tiep", dt, ten, consigne: ["Lisez le dialogue, puis répondez aux questions.", "Đọc hội thoại rồi trả lời câu hỏi."], van: thoai(k), cau });
  ht("ht1", "TP", "Hội thoại 1: từ luật sư thành thợ mộc", () => [
    q("Quel est le métier actuel de Minh ?", "Menuisier", ["Avocat", "Professeur de droit"]),
    q("Pourquoi n'était-il pas heureux avant ?", "Il travaillait trop.", ["Il gagnait mal sa vie.", "Il n'aimait pas ses collègues."], "Il travaillait soixante heures par semaine et ne voyait plus ses enfants."),
    q("Qu'est-ce qui a provoqué sa décision ?", "Une remarque de son fils", ["Un conseil de Valérie", "Un problème de santé"], "Son fils lui a dit : « Papa, tu as souri tout le temps. »"),
    q("Comment sa femme a-t-elle réagi ?", "Elle était inquiète pour l'argent.", ["Elle a été enthousiaste.", "Elle a refusé d'en parler."], "Elle avait peur de la baisse de salaire."),
    q("Pendant sa formation, Minh :", "faisait beaucoup d'erreurs au début", ["était le meilleur élève", "était le plus jeune"], "« Au début, je ratais tout. »"),
    q("À la fin, Minh propose à Valérie :", "de visiter son atelier", ["d'acheter une table", "de changer de métier"]),
  ]);
  ht("ht2", "TP", "Hội thoại 2: năm năm xa nhà", () => [
    q("Pourquoi Thu est-elle partie en Belgique ?", "Pour faire des études", ["Pour rejoindre sa famille", "Pour ouvrir un restaurant"]),
    q("Quand a-t-elle reçu une proposition de travail ?", "Avant la fin de son master", ["Un an après son diplôme", "Avant de quitter son pays"]),
    q("Qu'est-ce qui était le plus difficile ?", "La solitude du dimanche", ["La langue", "Le climat"], "« Le plus dur, ce n'était pas la langue, c'étaient les dimanches. »"),
    q("Quand elle a invité ses voisins, Thu :", "les connaissait très peu", ["les voyait tous les jours", "leur devait un service"], "« Je connaissais à peine leurs prénoms ! »"),
    q("Aujourd'hui, Thu :", "se sent bien dans les deux pays", ["veut rentrer bientôt", "a oublié son pays"]),
    q("Quel conseil donne-t-elle ?", "Aller vers les autres sans attendre", ["Apprendre la langue avant de partir", "Rentrer chaque année pour le Têt"], "« Faites le premier pas. »"),
  ]);
  ht("ht3", "JR", "Hội thoại 1: chuyển trường giữa năm", () => [
    q("Pourquoi Đức a-t-il déménagé ?", "Ses parents ont changé de travail.", ["Il avait des problèmes au collège.", "Il voulait faire du basket."]),
    q("Qu'avaient préparé ses anciens copains ?", "Une fête surprise", ["Un album de photos", "Un match d'adieu"]),
    q("En sixième, Zoé :", "se cachait pendant la récréation", ["était capitaine d'une équipe", "parlait avec tout le monde"]),
    q("Comment Zoé s'est-elle fait des amis ?", "Elle a aidé une fille en dessin.", ["Elle a rejoint une équipe.", "Elle a organisé une fête."]),
    q("L'équipe de basket du collège :", "a besoin d'un bon joueur", ["gagne tous ses matchs", "n'a pas d'entraîneur"], "Elle a perdu ses quatre derniers matchs."),
    q("Quel problème Zoé règle-t-elle à la fin ?", "Đức n'a pas de chaussures de sport.", ["Đức n'a pas l'horaire.", "Đức n'a pas déjeuné."]),
  ]);
  ht("ht4", "JR", "Hội thoại 2: tình bạn sứt mẻ", () => [
    q("Pourquoi An est-elle fâchée ?", "Elle n'a pas été invitée à une fête.", ["Jeanne a oublié son anniversaire.", "Jeanne a raconté un secret."]),
    q("Comment An a-t-elle appris la nouvelle ?", "En voyant des photos", ["Par un message de Jeanne", "Par la cousine de Jeanne"]),
    q("Qui avait organisé la fête ?", "La cousine de Jeanne", ["Maxime", "Jeanne"]),
    q("Pendant la soirée, Jeanne :", "a cherché An", ["a critiqué An", "a appelé An"], "« Elle t'a cherchée toute la soirée. »"),
    q("D'après Maxime, An a eu tort :", "de réagir trop vite", ["de venir sans invitation", "de parler à la cousine"]),
    q("Que va faire An ?", "Aller voir Jeanne le soir même", ["Lui écrire une lettre", "Attendre un message"]),
  ]);
  them({ id: "gtb1cd1gt1", bai: M + "giao-tiep", ten: "Mẫu câu: phản ứng khi nghe một câu chuyện", consigne: ["Choisissez la phrase qui convient à la situation.", "Chọn câu hợp với tình huống."], cau: () => [
    q("Un ami vous annonce une nouvelle incroyable.", "Ça alors ! Tu plaisantes ?", ["Ce n'est pas grave.", "Avec plaisir."]),
    q("Une collègue raconte une période difficile.", "Ça n'a pas dû être facile.", ["Quelle chance !", "Tant pis pour toi."]),
    q("Vous voulez connaître la raison d'un choix.", "Qu'est-ce qui vous a décidé ?", ["Vous avez choisi quoi à manger ?", "Vous êtes décidé, non ?"]),
    q("Vous racontez un fait avec distance, des années après.", "Avec le recul, je ne regrette rien.", ["Sur le moment, je pleurais.", "Tout à coup, j'ai compris."]),
    q("Vous avez presque abandonné.", "J'ai failli tout arrêter.", ["J'ai fini par tout arrêter.", "J'ai fait semblant d'arrêter."], "« Faillir » + infinitif : l'action n'a pas eu lieu."),
    q("On vous dit : « Vous n'avez pas peur ? » Vous avez peur.", "Si, un peu.", ["Oui, un peu.", "Non, un peu."]),
    q("Vous commencez une histoire étonnante, à un ami.", "Figure-toi que j'ai revu Paul !", ["Figurez-vous que j'ai revu Paul !", "Je me figure, Paul est revu !"], "Avec un ami, on dit « figure-toi »."),
    q("Votre ami s'est fâché avec son frère. Vous lui conseillez d'agir.", "Fais le premier pas, appelle-le.", ["Ne baisse pas la musique.", "Il a fait le premier pas."]),
  ] });

  /* ── Ngữ âm ── */
  them({ id: "gtb1cd1na1", bai: M + "ngu-am", ten: "Ngữ âm và chính tả: nhóm nhịp, đuôi é, er, ais", consigne: HON, cau: () => [
    q("Où fait-on les pauses ?", "Quand je suis arrivée / à la gare, / le train était parti.", ["Quand je / suis arrivée à / la gare, le / train était parti.", "Quand je suis / arrivée à la / gare, le train / était parti."], "On s'arrête entre les groupes de sens."),
    q("Dans « ils avaient », la liaison se prononce :", "[z]", ["[s]", "[t]"]),
    q("Avec quel son dit-on « ils savaient » (ils connaissaient) ?", "[s]", ["[z]", "aucun son"]),
    q("Dans « Pourquoi êtes-vous partie ? », à la fin, la voix :", "descend", ["monte", "s'arrête au milieu"], "Avec un mot interrogatif, la voix descend."),
    q("Dans « Paul a-t-il refusé ? », le « t » :", "se prononce toujours", ["ne se prononce jamais", "se prononce [d]"]),
    q("J'ai peur de ___ .", "tomber", ["tombé", "tombais"], "On peut dire « j'ai peur de vendre » : infinitif, donc -er."),
    q("Elle a ___ toute la nuit.", "travaillé", ["travailler", "travaillait"], "On peut dire « elle a vendu » : participe, donc -é."),
    q("À cette époque, il ___ beaucoup.", "voyageait", ["voyager", "voyagé"], "On peut dire « il vendait » : imparfait."),
  ] });

  /* ── Đọc hiểu ── */
  const DOC = ["Lisez le texte, puis répondez aux questions.", "Đọc văn bản rồi trả lời câu hỏi."];
  them({ id: "gtb1cd1dh1", bai: M + "doc-hieu", ten: "Đọc: bắt đầu lại ở tuổi bảy mươi", consigne: DOC, van: van("d1"), cau: () => [
    q("Pourquoi Colette a-t-elle quitté l'école ?", "Sa famille avait besoin d'elle à la ferme.", ["Elle avait de mauvaises notes.", "Elle voulait gagner son argent."], "Elle ne l'avait pas choisi."),
    q("Son frère :", "a pu faire des études", ["a travaillé à la ferme avec elle", "l'a aidée en mathématiques"], "« Mon frère, lui, a continué ses études. »"),
    q("Au début, Colette a refusé la proposition de sa voisine parce qu'elle :", "doutait de ses capacités", ["manquait d'argent", "préférait se reposer"], "Elle croyait qu'elle avait tout oublié."),
    q("Après son premier échec, elle :", "a repris le travail deux jours plus tard", ["a abandonné pendant trois ans", "a changé de matière"], "« J'ai pleuré deux jours, puis j'ai rouvert mes cahiers. »"),
    q("Vrai ou faux ? Colette étudie pour trouver un emploi.", "Faux", ["Vrai"], "« Colette ne cherche évidemment pas d'emploi. »"),
    q("Vrai ou faux ? Tous ses amis comprennent son choix.", "Faux", ["Vrai"], "Certains trouvent qu'elle perd son temps."),
    q("Que pense Colette du temps ?", "Le vrai temps perdu, c'est l'ennui.", ["Il passe trop vite après soixante-dix ans.", "Il faut le garder pour ses amis."]),
  ] });
  them({ id: "gtb1cd1dh2tp", bai: M + "doc-hieu", dt: "TP", ten: "Đọc: đổi nghề để hạnh phúc?", consigne: DOC, van: van("d2tp"), cau: () => [
    q("Selon l'auteur, les histoires de reconversion dans les médias sont :", "trop belles", ["trop rares", "trop tristes"], "« Ces histoires finissent toujours bien. Mais la réalité est-elle aussi rose ? »"),
    q("Karim Benali :", "ne regrette pas, mais il avait d'autres attentes", ["regrette son ancien salaire", "conseille à tous de l'imiter"], "« Non, mais je l'avais imaginé autrement. »"),
    q("D'après Hélène Faure, certaines personnes quittent leur métier alors que le problème vient :", "de leur supérieur", ["de leur salaire", "de leurs horaires"], "Elles confondent un métier et un chef."),
    q("Que conseille-t-elle avant de décider ?", "Observer un professionnel quelques jours", ["Demander l'avis de sa famille", "Économiser pendant un an"]),
    q("Après une semaine à l'hôpital, Sandrine s'est sentie surtout :", "soulagée", ["bouleversée", "furieuse"], "Elle avait failli dépenser toutes ses économies."),
    q("Vrai ou faux ? Sandrine a complètement changé de métier.", "Faux", ["Vrai"], "Elle est restée comptable, mais dans une association."),
    q("Quelle est la conclusion de l'article ?", "Le changement doit être préparé, et il peut être petit.", ["Il faut partir loin pour être heureux.", "Il vaut mieux garder le même poste."]),
  ] });
  them({ id: "gtb1cd1dh2jr", bai: M + "doc-hieu", dt: "JR", ten: "Đọc: chuyển trường, rồi sao nữa?", consigne: DOC, van: van("d2jr"), cau: () => [
    q("Pourquoi Léna change-t-elle souvent d'école ?", "À cause du travail de son père", ["À cause de ses notes", "Parce qu'elle s'ennuie"]),
    q("La deuxième fois, Léna a posé des questions :", "pour créer des contacts", ["parce qu'elle était perdue", "pour aider ses professeurs"], "Elle en posait même quand elle connaissait la réponse."),
    q("Pour Oscar, le déménagement a été :", "une bonne nouvelle", ["une catastrophe", "une surprise désagréable"]),
    q("Comment la mère d'Oscar a-t-elle compris qu'il avait un problème ?", "Il a souri en apprenant le départ.", ["Un professeur l'a appelée.", "Il lui a tout raconté."]),
    q("Vrai ou faux ? Le « parrain » doit devenir le meilleur ami du nouvel élève.", "Faux", ["Vrai"], "« Le parrain ne doit pas devenir son meilleur ami. »"),
    q("Selon Mme Aubry, le système des parrains est :", "simple, mais efficace", ["utile, mais trop long", "difficile à organiser"], "« Ce petit geste change beaucoup de choses. »"),
    q("Pourquoi Léna préfère-t-elle les appels ?", "On est plus attentif à l'autre.", ["Ils coûtent moins cher.", "Ils sont plus courts."]),
  ] });

  /* ── Luyện dạng đề: Nói phần 1 ── */
  const NOI = ["Répondez à voix haute avec trois ou quatre phrases, puis écoutez votre enregistrement.", "Trả lời thành tiếng, mỗi câu ba hoặc bốn câu, rồi nghe lại mình nói."];
  const noi = (id, dt, ten, ds) => them({ id, bai: M + "de-noi-1", dt, ten, consigne: NOI, ghiAm: true, cau: () => ds.map(([h, m]) => v(h, m)) });
  noi("gtb1cd1noi1tp", "TP", "Nói phần 1: hiện tại, quá khứ, dự định (vous)", [
    ["Pouvez-vous vous présenter ? Parlez pendant une à deux minutes : votre vie actuelle, votre passé, vos projets.", "Je m'appelle Bùi Đức Long, j'ai trente-cinq ans et je vis à Hà Nội avec ma femme et notre fils. Je suis technicien dans un hôpital depuis huit ans. J'aime mon métier parce que je me sens utile. Avant, je travaillais dans un magasin de téléphones, mais je m'ennuyais. Un ami m'avait parlé d'une formation du soir, et j'ai décidé de tenter ma chance. C'était fatigant, mais je ne regrette rien. Plus tard, j'aimerais travailler dans un hôpital au Québec. C'est pour cette raison que j'apprends le français."],
    ["Racontez un événement qui a changé votre vie.", "C'est la naissance de mon fils. Avant, je rentrais tard tous les soirs. Quand il est né, j'ai demandé à changer d'horaires. Je gagne un peu moins, mais je le vois grandir, et pour moi, c'est l'essentiel."],
    ["Pourquoi avez-vous choisi votre métier ?", "Au départ, c'était un hasard : une voisine cherchait quelqu'un pour l'aider. Puis j'ai compris que j'étais doué pour ça. Ce qui me plaît, c'est que chaque jour est différent."],
    ["N'avez-vous jamais eu envie de changer de ville ?", "Si, souvent ! Quand j'avais vingt ans, je rêvais d'habiter au bord de la mer. Mais mes parents vieillissent et je préfère rester près d'eux. On verra dans quelques années."],
    ["De quoi êtes-vous le plus fier ou la plus fière ?", "Je suis fier d'avoir appris à nager à trente ans. J'avais très peur de l'eau parce que j'étais tombé dans une rivière quand j'étais petit. Aujourd'hui, j'accompagne mon fils à la piscine."],
    ["Où vous voyez-vous dans cinq ans ?", "J'espère que je parlerai bien français et que je travaillerai à l'étranger. Si ce n'est pas possible, je voudrais ouvrir un petit atelier de réparation, parce que j'aime travailler de mes mains."],
  ]);
  noi("gtb1cd1noi1jr", "JR", "Nói phần 1: hiện tại, quá khứ, dự định (tu)", [
    ["Peux-tu te présenter ? Parle pendant une à deux minutes : ta vie actuelle, ton passé, tes projets.", "Je m'appelle Vũ Khánh Linh, j'ai quinze ans et j'habite à Đà Nẵng avec mes parents et mon petit frère. Je suis en seconde. J'adore la biologie parce que notre professeure fait des expériences avec nous. Quand j'étais petite, j'habitais à la campagne, chez mes grands-parents. On a déménagé quand j'avais huit ans. Au début, la ville me faisait peur : je n'avais jamais vu autant de voitures ! Maintenant, je m'y sens bien. Plus tard, j'aimerais devenir vétérinaire et étudier en France."],
    ["Raconte un moment important de ta vie.", "C'est mon premier concours de dessin. J'avais travaillé pendant un mois et j'avais le trac. Je n'ai pas gagné, mais une artiste m'a félicitée. Ce jour-là, j'ai pris confiance en moi."],
    ["Comment as-tu rencontré ton meilleur ami ou ta meilleure amie ?", "On s'est rencontrés en sixième, le jour de la rentrée. Il avait perdu son sac et je l'ai aidé à le chercher. On l'a retrouvé à la cantine ! Depuis, on est inséparables."],
    ["Qu'est-ce qui te plaît dans ton école ? Et qu'est-ce que tu voudrais changer ?", "J'aime les clubs, surtout le club de théâtre, parce qu'on y rencontre des élèves de toutes les classes. Par contre, je voudrais commencer plus tard le matin, car on est tous fatigués à sept heures."],
    ["Tu n'as jamais eu envie de changer d'école ?", "Si, une fois. En cinquième, je m'étais fâchée avec toutes mes copines et je me sentais seule. J'en ai parlé avec ma mère et j'ai fait le premier pas. Finalement, je suis restée, et je suis contente."],
    ["Quel métier aimerais-tu faire plus tard ? Pourquoi ?", "Je voudrais être ingénieure parce que j'aime comprendre comment les machines fonctionnent. L'été dernier, j'ai réparé le ventilateur de ma grand-mère avec mon oncle. Elle était très fière de moi."],
  ]);

  /* ── Luyện dạng đề: Viết ── */
  them({ id: "gtb1cd1viet0", bai: M + "de-viet", ten: "Viết: xếp ý vào đúng đoạn", consigne: ["Associez chaque phrase à sa place dans le récit.", "Ghép mỗi câu với chỗ của nó trong bài kể."], cau: () => [
    g("Où placez-vous ces phrases ?", ["À l'époque, je vivais dans une petite ville tranquille.", "Un soir, j'ai reçu un message inattendu.", "J'avais le cœur serré, mais j'étais fière de moi.", "Avec le recul, je sais que j'ai bien fait."], ["les sentiments", "la situation de départ", "la réflexion finale", "l'événement"], [1, 3, 0, 2]),
    q("Le sujet demande : « Racontez cette expérience et dites ce que vous avez ressenti. » Combien de choses faut-il faire ?", "Deux", ["Une", "Trois"], "Il faut raconter, puis exprimer des sentiments."),
    q("Quelle phrase explique un sentiment ?", "J'étais soulagée, car j'avais eu peur de la perdre.", ["J'étais soulagée et contente.", "J'ai pris le train de huit heures."]),
    q("Vous écrivez sur un forum. Comment commencez-vous ?", "Bonjour à tous,", ["Madame, Monsieur,", "Cher Paul,"]),
  ] });
  them({ id: "gtb1cd1viet1tp", bai: M + "de-viet", dt: "TP", ten: "Viết: quyết định làm thay đổi đời tôi", consigne: VIET, cau: () => [
    v("Sur un forum, vous lisez : « Quelle décision a changé votre vie ? » Vous répondez. Vous racontez cette décision, les circonstances et les conséquences. Vous dites ce que vous avez ressenti et pourquoi. (100 mots minimum)", "Bonjour à tous, Il y a six ans, je travaillais dans une grande banque. Je gagnais bien ma vie, mais je rentrais chaque soir épuisé. Un matin, ma fille m'a demandé : « Papa, tu dors ici aujourd'hui ? » J'ai été bouleversé par cette question. J'avais déjà pensé à démissionner, mais je n'avais jamais osé. D'abord, j'en ai parlé à ma femme. Ensuite, nous avons fait nos comptes. Finalement, j'ai quitté mon poste et j'ai ouvert un petit café dans notre rue. Le premier jour, j'avais très peur, car nous avions dépensé toutes nos économies. Mais quand le premier client est entré, j'ai ressenti une joie immense. Avec le recul, je ne regrette rien : je gagne moins, mais je dîne avec ma famille. Long"),
  ] });
  them({ id: "gtb1cd1viet1jr", bai: M + "de-viet", dt: "JR", ten: "Viết: một ngày tôi sẽ không quên", consigne: VIET, cau: () => [
    v("Le journal de ton collège demande : « Quel jour n'oublieras-tu jamais ? » Tu écris un petit article. Tu racontes cette journée et ce qui s'était passé avant. Tu dis ce que tu as ressenti et pourquoi. (100 mots minimum)", "Je n'oublierai jamais mon premier jour dans ce collège. Nous avions déménagé une semaine plus tôt et je n'avais pas eu le temps de dire au revoir à tous mes amis. Ce matin-là, il pleuvait et je ne trouvais pas ma salle. Je suis entrée en retard et tout le monde m'a regardée. J'avais honte et je voulais disparaître. Pendant la récréation, je suis restée seule près de la porte. Soudain, une fille m'a tendu la moitié de son croissant. Elle s'appelait Emma et elle aussi avait changé d'école l'année d'avant. Nous avons parlé jusqu'à la sonnerie. J'étais tellement soulagée ! Ce jour-là, j'ai compris qu'un petit geste peut tout changer. Maintenant, quand un nouvel élève arrive, je fais toujours le premier pas."),
  ] });

  /* ── Kiểm tra cuối chủ đề: 24 câu máy chấm + 1 bài viết ── */
  const BLOG = "<p><strong>Mon année en Islande</strong></p><p>Quand j'ai annoncé à mes parents que je partais travailler dans une ferme islandaise, ils ont ri. Je venais de finir mes études de commerce et je n'avais jamais touché un mouton de ma vie. Pourtant, ma décision était prise : j'avais besoin d'autre chose.</p><p>Les premières semaines ont été terribles. Il faisait nuit à quinze heures, je ne comprenais rien et j'avais mal partout. Un soir, j'ai même fait ma valise. Le vieux fermier, Einar, m'a vu dans la cuisine. Il n'a rien dit. Il a préparé deux chocolats chauds et il a sorti une photo : c'était lui, à vingt ans, devant un restaurant de Lyon. Il y avait travaillé un an, et lui aussi avait voulu partir au bout d'un mois !</p><p>J'ai défait ma valise. Peu à peu, j'ai appris à conduire un tracteur, à lire le ciel, et surtout à vivre sans regarder mon téléphone toutes les cinq minutes. Einar, lui, a retrouvé son français, qu'il croyait avoir perdu.</p><p>Aujourd'hui, je suis rentré et je travaille dans une entreprise qui vend du matériel agricole. Mes amis trouvent que cette année n'a servi à rien pour ma carrière. Je pense exactement le contraire : pendant mon entretien, le directeur m'a surtout interrogé sur mes moutons.</p><p>Adrien</p>";
  them({ id: "gtb1cd1kt", bai: M + "kiem-tra", ten: "Kiểm tra cuối Chủ đề 1: Parcours de vie", consigne: ["Répondez à toutes les questions. Pour la partie lecture, lisez le blog d'Adrien.", "Trả lời mọi câu hỏi. Ở phần đọc, đọc bài blog của Adrien."], van: BLOG, cau: () => [
    q("Vocabulaire. Elle finit toujours ce qu'elle commence, même quand c'est dur. Elle est :", "persévérante", ["égoïste", "jalouse"]),
    q("Vocabulaire. J'ai ___ une décision difficile.", "pris", ["fait", "mis"], "On dit « prendre une décision »."),
    q("Vocabulaire. Il a presque tout abandonné, mais il a :", "tenu bon", ["baissé les bras", "échoué"]),
    q("Vocabulaire. Je suis arrivé à l'heure ___ mon voisin, qui m'a emmené en voiture.", "grâce à", ["à cause de", "malgré"], "Le résultat est positif."),
    d("Vocabulaire. J'ai du ___ à parler devant vingt personnes. (thấy khó)", "mal"),
    d("Vocabulaire. Ce voyage a été un ___ dans ma vie. (bước ngoặt)", "tournant"),
    d("Vocabulaire. Quand on a retrouvé l'enfant, tout le monde était ___ . (nhẹ nhõm)", "soulagé"),
    d("Vocabulaire. Il a tiré une ___ de son erreur. (bài học)", "leçon"),
    q("Grammaire. Elle travaille ici ___ dix ans et elle adore toujours son métier.", "depuis", ["il y a", "pendant"]),
    q("Grammaire. Je dormais quand le téléphone ___ .", "a sonné", ["sonnait", "sonne"]),
    q("Grammaire. À cette époque, nous ___ près de la gare.", "habitions", ["avons habité", "habitons"]),
    q("Grammaire. Quand je suis arrivé, elle ___ déjà partie.", "était", ["avait", "est"]),
    q("Grammaire. Pourquoi votre frère ___ parti ?", "est-il", ["il est", "est"]),
    q("Grammaire. Vous n'aimez pas ce quartier ? ___ , je l'adore.", "Si", ["Oui", "Non"]),
    d("Grammaire. Soudain, elle ___ la porte. (ouvrir, passé)", "a ouvert"),
    d("Grammaire. J'ai perdu le livre que tu m'___ prêté. (avoir, plus-que-parfait)", "avais"),
    d("Grammaire. Ça ___ deux ans que je vis seul. (faire)", "fait"),
    d("Grammaire. Vos parents ___ d'accord ? (être, imparfait, inversion)", "étaient-ils"),
    q("Lecture. Avant de partir, Adrien :", "ne connaissait rien à l'élevage", ["avait grandi à la campagne", "avait déjà un emploi"], "Il n'avait jamais touché un mouton."),
    q("Lecture. Pourquoi Einar montre-t-il une photo ?", "Pour dire qu'il a vécu la même chose", ["Pour parler de son restaurant", "Pour lui demander de rester"], "Lui aussi avait voulu partir au bout d'un mois."),
    q("Lecture. Grâce à Adrien, Einar :", "a parlé français de nouveau", ["a voyagé à Lyon", "a appris à cuisiner"]),
    q("Lecture. Qu'est-ce qu'Adrien a surtout appris ?", "À se détacher de son téléphone", ["À parler islandais", "À vendre des tracteurs"], "« Et surtout à vivre sans regarder mon téléphone toutes les cinq minutes. »"),
    q("Lecture. Vrai ou faux ? Les amis d'Adrien pensent que cette année a aidé sa carrière.", "Faux", ["Vrai"], "Ils trouvent qu'elle n'a servi à rien."),
    q("Lecture. À la fin, Adrien veut montrer que :", "son expérience a intéressé son employeur", ["le directeur aime les animaux", "les études ne servent à rien"]),
    v("Écriture. Vous répondez au blog d'Adrien. Vous racontez un moment où vous avez failli abandonner quelque chose, vous dites ce que vous avez ressenti et ce qui vous a aidé à continuer. (80 mots minimum)", "Bonjour Adrien, Ton histoire m'a touchée, parce que j'ai vécu quelque chose de semblable. Il y a deux ans, j'apprenais la guitare et je voulais tout arrêter. J'avais travaillé pendant des mois, mais mes doigts me faisaient mal et je ne faisais aucun progrès. J'étais très déçue. Un soir, mon grand-père m'a demandé de jouer pour lui. J'ai fait beaucoup d'erreurs, mais il a chanté avec moi jusqu'à la fin. J'ai ressenti une grande joie et j'ai continué. Maintenant, nous jouons ensemble tous les dimanches. Hạnh"),
  ] });
};
