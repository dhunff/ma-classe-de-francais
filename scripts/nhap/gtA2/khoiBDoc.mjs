/* Khối B của Giáo trình A2, kỹ năng Đọc (28/12/2026, docs/dan-y-khoi-B-A2.md): hai bài báo luyện Vrai / Faux
 * (Đ4, gắn thêm A2-CE-4 của cây « Ôn theo kỹ năng ») và hai đề đo trọn phần Đọc, 25 câu chấm như kỳ kiểm tra chặng.
 * Đề đo KHÔNG gắn kyNang. Mỗi bản có bài báo riêng; tình huống không trùng ba bài kiểm tra chặng. */
import { thu } from "./kt1.mjs";

const TEN = { TP: "Tout public", JR: "Junior" };
const phan = (n, chu) => `<p><strong>Document ${n}.</strong> <em>${chu}</em></p>`;
const VF = (dung) => [dung, [dung === "Vrai" ? "Faux" : "Vrai"]];

/* ── Đ4: hai bài báo, bốn câu A, B, C + ba câu Vrai / Faux ── */
const LUYEN = {
  TP: {
    ten: "On peut tout emprunter !",
    van: "<p><strong>On peut tout emprunter !</strong></p><p>À Montbrun, une ancienne boulangerie est devenue une bibliothèque très spéciale. Sur les étagères, il n'y a pas de romans, mais des outils, des tentes, des machines à coudre et même un appareil à raclette !</p><p>L'idée vient d'Inès Caron, une menuisière à la retraite. « Mes voisins sonnaient chez moi toutes les semaines pour prendre mes outils. Un jour, j'ai compté : dans notre immeuble, il y avait onze perceuses, ces machines qui font des trous dans les murs. Et on les utilisait dix minutes par an ! »</p><p>L'inscription coûte vingt euros par an. Ensuite, on peut garder chaque objet pendant une semaine, sans rien payer. Ceux qui sont en retard ne paient pas non plus, mais ils doivent apporter un gâteau aux bénévoles. « Cet hiver, nous avons très bien mangé », dit Inès en riant.</p><p>Aujourd'hui, trois cents personnes sont inscrites. Au début, c'étaient surtout des étudiants. Maintenant, les familles sont les plus nombreuses : elles empruntent des jeux et du matériel de camping. Le samedi matin, des bénévoles montrent aussi comment utiliser les machines.</p><p>Au printemps prochain, la bibliothèque prêtera des vélos. Mais avant, il faudra trouver un garage !</p>",
    cau: [
      ["Cet article parle :", "d'un lieu où on emprunte des objets", ["d'une boulangerie qui vend des livres", "d'un magasin qui répare des machines"], "Trên kệ không có tiểu thuyết mà có dụng cụ, lều, máy khâu. Tiệm bánh là chỗ đó ngày trước."],
      ["Comment Inès a-t-elle eu cette idée ?", "Ses voisins avaient souvent besoin d'outils", ["Elle voulait vendre ses vieilles perceuses", "Elle ne trouvait pas de travail"], "« Mes voisins sonnaient chez moi toutes les semaines pour prendre mes outils. »"],
      ["Que paie-t-on pour emprunter une tente ?", "Seulement l'inscription", ["Vingt euros par semaine", "Un gâteau"], "Trả hai mươi euro mỗi năm, rồi mượn « sans rien payer ». Bánh chỉ dành cho người trả muộn."],
      ["Que font les bénévoles le samedi matin ?", "Ils expliquent les machines", ["Ils préparent des gâteaux", "Ils rangent le garage"], "« Des bénévoles montrent aussi comment utiliser les machines. »"],
      ["Vrai ou faux ? Aujourd'hui, la plupart des inscrits sont des étudiants.", ...VF("Faux"), "« Au début, c'étaient surtout des étudiants. Maintenant, les familles sont les plus nombreuses. »"],
      ["Vrai ou faux ? On peut garder un objet pendant sept jours.", ...VF("Vrai"), "« On peut garder chaque objet pendant une semaine. » Một tuần là bảy ngày."],
      ["Vrai ou faux ? La bibliothèque prête déjà des vélos.", ...VF("Faux"), "« Au printemps prochain, la bibliothèque prêtera des vélos. » Đây là dự định, và còn phải tìm nhà để xe."],
    ],
  },
  JR: {
    ten: "Le collège qui a éteint sa sonnerie",
    van: "<p><strong>Le collège qui a éteint sa sonnerie</strong></p><p>Au collège de Lorville, on n'entend plus de sonnerie depuis septembre. Elle n'est pas en panne : ce sont les élèves qui ont voulu l'arrêter !</p><p>« Elle était tellement forte que j'avais mal à la tête, raconte Yanis, treize ans. Et quand elle sonnait, tout le monde courait et se poussait dans les couloirs. » En juin, avec deux amies, il a écrit à la directrice. Elle a répondu : « D'accord, mais seulement pendant un mois, pour essayer. »</p><p>Comment fait-on pour savoir l'heure ? Il y a maintenant une grande horloge dans chaque classe. À la fin du cours, un élève dit : « C'est l'heure ! » Cet élève change toutes les semaines. Et après la récréation, on entend une chanson dans la cour.</p><p>Le premier jour a été difficile. « Mon cours de maths a duré dix minutes de trop et personne ne m'a rien dit ! » se souvient monsieur Belkacem. Aujourd'hui, il est très content : il trouve que les élèves sont plus calmes, et il y a moins de retards qu'avant.</p><p>Le mois est passé, mais la sonnerie est toujours éteinte. Deux autres collèges veulent essayer. Au printemps, Yanis et ses amies iront leur expliquer comment faire.</p>",
    cau: [
      ["Cet article parle :", "d'un collège sans sonnerie", ["d'un club de musique au collège", "d'une panne d'électricité au collège"], "Từ tháng Chín, trường này không còn nghe tiếng chuông. Chuông không hỏng."],
      ["Pourquoi Yanis n'aimait-il pas la sonnerie ?", "Elle faisait trop de bruit", ["Elle sonnait toujours en retard", "Elle tombait souvent en panne"], "« Elle était tellement forte que j'avais mal à la tête. »"],
      ["Qu'est-ce que la directrice a répondu à Yanis ?", "Oui, pour un mois", ["Non, c'est impossible", "Oui, pour toute l'année"], "« D'accord, mais seulement pendant un mois, pour essayer. »"],
      ["À la fin du cours, qui donne l'heure ?", "Un élève", ["Le professeur", "La directrice"], "« À la fin du cours, un élève dit : C'est l'heure ! »"],
      ["Vrai ou faux ? Le premier jour, tout s'est bien passé.", ...VF("Faux"), "« Le premier jour a été difficile. » Giờ toán kéo dài thêm mười phút."],
      ["Vrai ou faux ? Aujourd'hui, les élèves arrivent moins souvent en retard.", ...VF("Vrai"), "« Il y a moins de retards qu'avant. »"],
      ["Vrai ou faux ? Après un mois, la sonnerie est revenue.", ...VF("Faux"), "« Le mois est passé, mais la sonnerie est toujours éteinte. »"],
    ],
  },
};

/* ── Hai đề đo ── */
const RAO = {
  TP: { docs: [
    "Salle de sport Tonic : ouverte de 6 h à 23 h, même le dimanche. Demi-tarif avec la carte d'étudiant.",
    "Vous partez en vacances ? Je garde vos animaux chez moi. Grand jardin. 12 € par jour.",
    "Cours de français pour débutants, du lundi au jeudi, à 19 h. Petits groupes.",
    "Je loue ma place de parking, à deux minutes de la gare. 45 € par mois.",
    "Coiffeuse : je viens chez vous avec tout mon matériel. Prix spécial pour les personnes âgées.",
    "Boulangerie cherche vendeur ou vendeuse, de 6 h à 13 h. Nous vous apprendrons le métier.",
  ], nguoi: [
    "Mei fait des études. Elle voudrait bouger plus, mais elle n'a pas beaucoup d'argent.", "Gaëlle cherche un emploi pour le soir, après ses cours.", "Samir part une semaine en Espagne et son hôtel n'accepte pas les chats.", "Paulette a quatre-vingt-cinq ans. Elle ne sort plus, mais elle veut rester élégante.",
    "Bernard voudrait adopter un jeune chien.", "Chloé n'a jamais travaillé et elle est libre le matin.", "Victor prend le train tous les jours et il ne sait jamais où laisser sa voiture.", "Andreï vient d'arriver en France. Il ne parle pas encore français et il travaille dans la journée.",
  ], dap: [0, 2, 7, 6, 3, 5] },
  JR: { docs: [
    "Cours de manga, le mercredi, de 14 h à 16 h. À partir de douze ans. Crayons et papier offerts.",
    "Je donne mon ancien vélo : il est trop petit pour moi. Parfait pour un enfant de huit ans.",
    "La chorale prépare un concert de Noël. Pas besoin de connaître la musique !",
    "J'ai treize ans et un bon niveau de tennis de table. Je cherche quelqu'un pour jouer le samedi.",
    "Avant les contrôles, la bibliothèque reste ouverte jusqu'à 20 h. Une salle est réservée au travail en silence.",
    "Notre fille de cinq ans sort de l'école à 16 h 30. Nous cherchons un lycéen pour la garder. 10 € par jour.",
  ], nguoi: [
    "Jade a dix ans et elle cherche un cours de dessin.", "Rayan fait du ping-pong depuis quatre ans et son partenaire a déménagé.", "Zoé aime chanter, mais elle n'a jamais pris de cours.", "Adam partage sa chambre avec son petit frère, alors il n'arrive pas à réviser.",
    "Théo voudrait faire un cadeau à sa petite sœur, mais il n'a plus d'argent. Elle a huit ans.", "Maxime veut apprendre à jouer du piano.", "Inès a treize ans. Elle adore les BD japonaises et elle voudrait en créer une.", "Clara a seize ans et elle veut gagner un peu d'argent après les cours.",
  ], dap: [6, 4, 2, 1, 3, 7] },
};

const DAN = {
  TP: ["Vous lisez le message d'un collègue.", "Vous lisez ces informations à l'entrée d'un camping.", "Vous lisez cet article dans un journal."],
  JR: ["Tu lis le message d'une amie.", "Vous lisez ces informations à l'entrée du collège.", "Vous lisez cet article dans un magazine pour les jeunes."],
};

const THU = {
  TP: thu("Objet : Une surprise pour Nadia", "Olivier", "Lâm", "Cher Lâm,",
    "Tu sais sûrement que Nadia prendra sa retraite à la fin du mois. Elle a travaillé trente ans avec nous, alors nous lui préparons une surprise, le samedi 27, à partir de 18 h. Nous voulions réserver un restaurant, mais c'était trop cher pour trente personnes. Finalement, ce sera dans le jardin de ma sœur.",
    "Tout le monde aide un peu. Béatrice fera un énorme gâteau et Franck choisira la musique. Moi, j'ai déjà acheté les boissons. Et toi, tu prends toujours de belles photos : est-ce que tu pourrais préparer un album avec nos meilleurs souvenirs ?",
    "Pour le cadeau, nous avons hésité entre un vélo et un voyage. Mais Nadia rêve de la Bretagne depuis des années ! Nous lui offrirons donc un week-end à Saint-Malo.",
    "Attention, elle ne sait rien : elle croit que je l'invite à dîner ce soir-là. N'en parle pas au bureau ! Et laisse ta voiture près de la gare, parce que Nadia la connaît trop bien.", "À bientôt,<br />Olivier"),
  JR: thu("Objet : Le théâtre, c'est génial !", "Margaux", "An", "Salut An,",
    "Tu te souviens ? Je ne voulais pas faire de théâtre cette année. Eh bien, j'en fais ! Notre prof cherchait une fille pour jouer une vieille dame, et mes copains ont donné mon nom sans me le dire. J'étais fâchée, mais maintenant, j'adore ça.",
    "Nous répétons tous les mardis, après les cours. La semaine dernière, j'ai oublié une phrase, alors j'en ai inventé une autre. Toute l'équipe a ri, et le prof a décidé de la garder ! Le seul problème, c'est mon costume. C'est une robe de ma grand-mère, elle est très longue et je marche dessus.",
    "Le spectacle aura lieu le 12 juin. Mon frère s'occupera des lumières et ma mère sera au premier rang. Mon père, lui, travaillera à l'étranger. Il est triste, alors nous filmerons la soirée pour lui.",
    "Et toi, est-ce que tu joues toujours de la guitare ? Il nous faut une chanson douce pour la fin. Tu pourrais l'enregistrer et me l'envoyer avant le 1er juin ? Nous écrirons ton nom sur l'affiche !", "Bisous,<br />Margaux"),
};

const QUY_DINH = {
  TP: "<p><strong>Camping des Pins : le règlement</strong></p><p><strong>L'arrivée et le départ.</strong> Vous pouvez vous installer à partir de 14 h. L'accueil est fermé entre 12 h et 13 h 30. Le dernier jour, partez avant 11 h.</p><p><strong>Les voitures.</strong> Elles doivent rester sur le parking, à l'entrée. Pour vos bagages, nous vous prêtons un petit chariot.</p><p><strong>Le bruit.</strong> Pas de musique après 22 h. Vos voisins sont trop bruyants ? Appelez le gardien, il travaille toute la nuit.</p><p><strong>Le feu.</strong> Ne faites pas de barbecue devant votre tente, c'est dangereux ! Il y a quatre barbecues au bord du lac. Ils sont gratuits.</p><p><strong>Les animaux.</strong> Les chiens sont acceptés dans le camping, sauf à la piscine et au restaurant. Ne les laissez jamais seuls.</p><p><strong>La piscine.</strong> Elle est ouverte de 10 h à 19 h. Les enfants de moins de dix ans doivent être avec un adulte.</p>",
  JR: "<p><strong>Les vélos du collège : comment en emprunter un ?</strong></p><p><strong>Pour qui ?</strong> Pour les élèves de plus de douze ans qui habitent à plus d'un kilomètre du collège.</p><p><strong>L'inscription.</strong> Remplissez la fiche avec vos parents. Rapportez-la au secrétariat, ne la donnez pas à votre professeur.</p><p><strong>La durée.</strong> Vous gardez le vélo pendant trois mois. Ensuite, un autre élève en profitera.</p><p><strong>La sécurité.</strong> Le casque est obligatoire. Le soir, allumez la lumière. N'écoutez jamais de musique sur la route.</p><p><strong>Au collège.</strong> Attachez votre vélo derrière le gymnase. Ne le laissez pas devant l'entrée : les bus s'y arrêtent.</p><p><strong>Un problème ?</strong> Votre vélo est cassé ? N'essayez pas de le réparer. Le club de bricolage s'en occupe, tous les jeudis, à midi.</p>",
};

const BAO = {
  TP: "<p><strong>Le facteur prend son temps</strong></p><p>À Sainte-Colombe, tout le monde connaît Pascal Lemoine. À cinquante-deux ans, ce facteur ne distribue pas seulement des lettres. Depuis l'automne, il boit aussi un café avec les habitants les plus âgés du village.</p><p>Tout a commencé un matin d'hiver. « Madame Gautier n'ouvrait pas sa porte, raconte Pascal. J'ai regardé par la fenêtre : elle était par terre, dans sa cuisine, et elle ne pouvait plus se lever. » Les pompiers sont arrivés en dix minutes. Aujourd'hui, la vieille dame va très bien.</p><p>Après cette histoire, Pascal a parlé à la mairie, et elle a accepté de payer ses visites. Le matin, il distribue le courrier. L'après-midi, il va chez six personnes et il reste un quart d'heure chez chacune. Il change une lampe, il explique une lettre difficile, ou bien il écoute.</p><p>« Avant, je parlais seulement à mon chat ! dit Henri, quatre-vingt-neuf ans. Pascal, lui, me répond. Mais il perd toujours aux cartes ! »</p><p>Pour Pascal, il y a un seul problème : on lui offre des gâteaux dans toutes les maisons. « J'ai pris cinq kilos ! » dit-il en riant. L'année prochaine, deux villages voisins proposeront aussi ce service.</p>",
  JR: "<p><strong>Ils ont dormi avec les dinosaures</strong></p><p>Samedi, à 20 h, les derniers visiteurs ont quitté le musée des Sciences de Belmont. Au même moment, vingt-quatre collégiens y sont entrés, avec un pyjama et un oreiller !</p><p>Pour avoir une place, il fallait envoyer une lettre et répondre à une question : « Pourquoi voulez-vous dormir au musée ? » Le musée a reçu deux cents réponses. « Moi, j'ai écrit la vérité : mon petit frère parle toute la nuit, alors je ne dors plus chez moi, raconte Lucas, douze ans. Ils ont beaucoup ri ! »</p><p>La soirée a commencé par un jeu : les jeunes devaient retrouver dix objets dans le noir, avec une petite lampe. Ensuite, une scientifique leur a montré des os de dinosaure. Ils ont même pu les prendre dans leurs mains. À minuit, tout le monde s'est couché sous le grand squelette.</p><p>Ont-ils bien dormi ? Pas vraiment ! « À trois heures, j'ai entendu un bruit bizarre et j'ai eu très peur, dit Salomé. C'était le gardien : il mangeait des chips ! »</p><p>Le lendemain, les parents sont venus prendre le petit déjeuner au musée. En mars, il y aura une deuxième nuit. Cette fois, on y parlera des étoiles.</p>",
};

const CAU = {
  TP: [
    [2, "Pourquoi Olivier écrit-il à Lâm ?", "Pour préparer une fête", ["Pour annoncer sa retraite", "Pour raconter un voyage"], "« Nous lui préparons une surprise. » Người nghỉ hưu là Nadia, không phải Olivier."],
    [2, "Où se passera la soirée ?", "Chez la sœur d'Olivier", ["Dans un restaurant du quartier", "Au bureau"], "« Finalement, ce sera dans le jardin de ma sœur. » Nhà hàng quá đắt nên đã bỏ."],
    [2, "Qu'est-ce que Lâm doit apporter ?", "Des photos", ["Un gâteau", "Des boissons"], "« Est-ce que tu pourrais préparer un album ? » Bánh là việc của Béatrice, đồ uống là của Olivier."],
    [2, "Quel cadeau Nadia recevra-t-elle ?", "Un voyage", ["Un vélo", "Un appareil photo"], "« Nous lui offrirons donc un week-end à Saint-Malo. » Xe đạp chỉ là một ý lúc còn phân vân."],
    [2, "Nadia pense que, le 27, elle va :", "dîner avec Olivier", ["fêter sa retraite", "partir en Bretagne"], "« Elle croit que je l'invite à dîner ce soir-là. »"],
    [2, "Pourquoi Lâm doit-il laisser sa voiture près de la gare ?", "Nadia peut la reconnaître", ["Il n'y a pas de parking", "La rue est en travaux"], "« Parce que Nadia la connaît trop bien. »"],
    [3, "Vous arrivez à midi. Que faites-vous ?", "J'attends deux heures", ["J'installe ma tente", "Je vais à l'accueil"], "« Vous pouvez vous installer à partir de 14 h. » Quầy lễ tân lại đóng từ 12 giờ đến 13 giờ 30."],
    [3, "Où laissez-vous votre voiture ?", "À l'entrée du camping", ["Sur l'herbe, à côté de ma tente", "Au bord du lac"], "« Elles doivent rester sur le parking, à l'entrée. »"],
    [3, "Il est 23 h et vos voisins chantent. Que faites-vous ?", "J'appelle le gardien", ["Je change ma tente de place", "J'attends le matin"], "« Vos voisins sont trop bruyants ? Appelez le gardien, il travaille toute la nuit. »"],
    [3, "Vous voulez faire un barbecue. Où allez-vous ?", "Près du lac", ["Devant ma tente", "Sur le parking"], "« Il y a quatre barbecues au bord du lac. » Trước lều thì bị cấm."],
    [3, "Où votre chien ne peut-il pas aller ?", "Au restaurant", ["Au bord du lac", "Dans votre tente"], "« Les chiens sont acceptés dans le camping, sauf à la piscine et au restaurant. »"],
    [3, "Qui peut aller seul à la piscine ?", "Une fille de douze ans", ["Une fille de neuf ans", "Un garçon de huit ans"], "« Les enfants de moins de dix ans doivent être avec un adulte. »"],
    [4, "Cet article parle :", "d'un facteur qui aide les personnes âgées", ["d'un facteur qui a eu un accident", "d'un village qui n'a plus de facteur"], "Cả bài kể về những buổi ghé thăm của Pascal. Người ngã là bà Gautier."],
    [4, "Pourquoi les pompiers sont-ils venus chez madame Gautier ?", "Elle ne pouvait plus se lever", ["Il y avait un feu dans sa cuisine", "Elle ne trouvait plus ses clés"], "« Elle était par terre, dans sa cuisine, et elle ne pouvait plus se lever. »"],
    [4, "Combien de temps Pascal reste-t-il chez chaque personne ?", "Quinze minutes", ["Dix minutes", "Tout un après-midi"], "« Il reste un quart d'heure chez chacune. » Mười phút là thời gian lính cứu hoả tới nơi."],
    [4, "Qui paie les visites de Pascal ?", "La mairie", ["Les habitants", "Les pompiers"], "« Pascal a parlé à la mairie, et elle a accepté de payer ses visites. »"],
    [4, "Pour Henri, Pascal :", "joue mal aux cartes", ["parle trop", "a peur des chats"], "« Il perd toujours aux cartes ! »"],
    [4, "Vrai ou faux ? Pascal a grossi à cause des gâteaux.", ...VF("Vrai"), "« On lui offre des gâteaux dans toutes les maisons. J'ai pris cinq kilos ! »"],
    [4, "Vrai ou faux ? Ce service existe déjà dans deux autres villages.", ...VF("Faux"), "« L'année prochaine, deux villages voisins proposeront aussi ce service. » Đó là việc sắp tới."],
  ],
  JR: [
    [2, "Pourquoi Margaux fait-elle du théâtre ?", "Ses amis l'ont inscrite", ["Sa mère le voulait", "Elle en rêvait depuis longtemps"], "« Mes copains ont donné mon nom sans me le dire. »"],
    [2, "Qu'est-ce que Margaux a fait quand elle a oublié sa phrase ?", "Elle a dit autre chose", ["Elle est partie", "Elle a demandé de l'aide"], "« J'ai oublié une phrase, alors j'en ai inventé une autre. »"],
    [2, "Quel est le problème du costume ?", "Il est trop long", ["Il est trop vieux", "Il est trop petit"], "« Elle est très longue et je marche dessus. »"],
    [2, "Qui ne sera pas là le 12 juin ?", "Le père de Margaux", ["Le frère de Margaux", "La mère de Margaux"], "« Mon père, lui, travaillera à l'étranger. » Anh trai lo ánh sáng, mẹ ngồi hàng đầu."],
    [2, "Qu'est-ce que Margaux demande à An ?", "De la musique", ["Un film de la soirée", "Un dessin pour l'affiche"], "« Il nous faut une chanson douce pour la fin. Tu pourrais l'enregistrer ? »"],
    [2, "Quand Margaux doit-elle recevoir la chanson ?", "Avant le 1er juin", ["Le 12 juin", "Mardi prochain"], "« Me l'envoyer avant le 1er juin. » Ngày 12 là ngày diễn, thứ Ba là buổi tập."],
    [3, "Qui peut emprunter un vélo ?", "Un élève de treize ans qui habite loin", ["Un élève de onze ans qui habite loin", "Un élève de quatorze ans qui habite en face"], "Phải đủ hai điều kiện: trên mười hai tuổi và ở cách trường hơn một kilômét."],
    [3, "Où rapportez-vous la fiche ?", "Au secrétariat", ["En classe", "Au club de bricolage"], "« Rapportez-la au secrétariat, ne la donnez pas à votre professeur. »"],
    [3, "Combien de temps pouvez-vous garder le vélo ?", "Trois mois", ["Un mois", "Toute l'année"], "« Vous gardez le vélo pendant trois mois. »"],
    [3, "Sur la route, il ne faut pas :", "écouter de la musique", ["porter un casque", "allumer la lumière"], "« N'écoutez jamais de musique sur la route. » Mũ bảo hiểm và đèn là điều bắt buộc."],
    [3, "Où laissez-vous votre vélo au collège ?", "Derrière le gymnase", ["Devant l'entrée", "À côté des bus"], "« Attachez votre vélo derrière le gymnase. » Lối vào là chỗ xe buýt dừng."],
    [3, "Votre vélo est cassé. Que faites-vous ?", "Je vais au club de bricolage", ["Je le répare chez moi", "J'en prends un autre"], "« N'essayez pas de le réparer. Le club de bricolage s'en occupe. »"],
    [4, "Cet article parle :", "d'une nuit dans un musée", ["d'un film sur les dinosaures", "d'un voyage en forêt"], "Hai mươi tư học sinh vào bảo tàng lúc 20 giờ và ngủ dưới bộ xương lớn."],
    [4, "Pour participer, il fallait :", "écrire au musée", ["gagner un jeu", "payer sa place"], "« Il fallait envoyer une lettre et répondre à une question. » Trò chơi diễn ra sau, trong buổi tối đó."],
    [4, "Pourquoi Lucas dort-il mal chez lui ?", "Son frère fait du bruit", ["Il a peur du noir", "Son lit est trop petit"], "« Mon petit frère parle toute la nuit, alors je ne dors plus chez moi. »"],
    [4, "Qu'est-ce que la scientifique a permis aux jeunes ?", "De toucher des os", ["De manger dans la salle", "De rentrer à minuit"], "« Ils ont même pu les prendre dans leurs mains. »"],
    [4, "À trois heures, qui faisait du bruit ?", "Le gardien", ["Salomé", "Un animal"], "« C'était le gardien : il mangeait des chips ! »"],
    [4, "Vrai ou faux ? Pendant le jeu, il y avait encore des visiteurs dans le musée.", ...VF("Faux"), "« À 20 h, les derniers visiteurs ont quitté le musée. » Trò chơi bắt đầu sau đó."],
    [4, "Vrai ou faux ? Le musée organisera une autre nuit.", ...VF("Vrai"), "« En mars, il y aura une deuxième nuit. »"],
  ],
};

export default function khoiBDoc({ them, q, g }) {
  for (const [i, dt] of ["TP", "JR"].entries()) {
    const k = dt.toLowerCase(), x = LUYEN[dt];
    them({ bai: "a2-kb-doc-4", dt, id: `gta2kbdoc4${k}`, ten: x.ten, kyNang: "A2-CE-4", thuTu: 6 + i, van: x.van,
      consigne: ["Lisez l'article, puis répondez aux questions.", "Đọc bài báo rồi trả lời câu hỏi."],
      cau: () => x.cau.map((c) => q(...c)) });
    them({ bai: "a2-kb-doc-do", dt, id: `gta2kbdocdo${k}`, ten: `Bài kiểm tra Đọc A2 (${TEN[dt]})`, timeLimit: 30,
      consigne: ["Vous avez trente minutes pour lire quatre documents et répondre aux questions.", "Bạn có ba mươi phút để đọc bốn tài liệu và trả lời câu hỏi. Các tin rao của tài liệu 1 nằm ngay trong câu ghép."],
      van: phan(1, "Vous lisez six petites annonces.") + "<p>Les annonces sont dans la question 1.</p>" + phan(2, DAN[dt][0]) + THU[dt] + phan(3, DAN[dt][1]) + QUY_DINH[dt] + phan(4, DAN[dt][2]) + BAO[dt],
      cau: () => [g("Document 1. Quelle personne correspond à chaque annonce ? Attention : il y a huit personnes, mais seulement six annonces.", RAO[dt].docs, RAO[dt].nguoi, RAO[dt].dap),
        ...CAU[dt].map(([n, de, ...con]) => q(`Document ${n}. ${de}`, ...con))] });
  }
}
