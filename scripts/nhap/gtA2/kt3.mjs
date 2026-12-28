/* Kiểm tra giữa chặng 3, Giáo trình A2 (28/12/2026): bốn kỹ năng, hai bản TP và JR, gom Chủ đề 7 đến 9.
 * Khuôn đề (thời gian, lời dặn, số câu) nằm ở deKiemTra trong kt1.mjs; ở đây chỉ có nội dung. */
import { deKiemTra, thu } from "./kt1.mjs";
import { KT3_NGHE, LOI_NGHE } from "./kt3Nghe.mjs";

const RAO = {
  TP: { docs: [
    "Librairie d'occasion : nous achetons vos vieux romans et vos BD. Apportez-les le samedi, de 10 h à 18 h.",
    "Cherchons bénévoles pour planter des arbres au parc, dimanche matin. Le café est offert !",
    "Covoiturage : je vais de Nantes à Angers du lundi au vendredi. Départ à 7 h. 4 €.",
    "Cinéma Rex : tous les lundis, des films étrangers en version originale, avec des sous-titres français.",
    "L'Hôtel du Port cherche une personne pour l'accueil, le week-end seulement. Anglais obligatoire.",
    "Votre téléphone est en panne ? Venez à notre atelier, nous vous montrerons comment le réparer. Gratuit.",
  ], nguoi: [
    "Karine cherche un emploi à temps plein dans un hôtel.", "Yvan aimerait voir un film japonais, mais il ne parle que français.", "Linh a cours du lundi au vendredi. Elle parle bien anglais et elle cherche un petit travail.", "L'écran de Moussa ne s'allume plus et il préfère réparer que jeter.",
    "Thomas veut acheter un téléphone neuf.", "Hélène travaille à Angers et elle a vendu sa voiture.", "Daniel a trop de livres chez lui et il ne veut pas les jeter.", "Rose adore la nature et elle voudrait être utile pendant son temps libre.",
  ], dap: [6, 7, 5, 1, 2, 3] },
  JR: { docs: [
    "Bourse aux livres : apporte un livre que tu as déjà lu et repars avec un autre !",
    "Le club de théâtre cherche deux acteurs pour son spectacle de juin. Débutants acceptés !",
    "Perdu : un casque bleu, dans la salle de musique. Tu l'as trouvé ? Je t'offre des chocolats !",
    "Aide aux devoirs : des lycéens t'expliquent les maths et les sciences, le mardi et le jeudi. Gratuit.",
    "Concours : fabrique un objet avec des déchets et gagne deux places pour le parc d'attractions !",
    "Soirée jeux de société, vendredi, à 18 h. Viens seul ou avec des copains. Téléphones interdits !",
  ], nguoi: [
    "Tom n'a jamais joué devant un public, mais il en rêve.", "Kim n'a pas compris le dernier cours de maths et il a un contrôle bientôt.", "Nour garde toujours les vieux cartons et les bouteilles pour créer des choses.", "Léna veut acheter un casque pour écouter de la musique.",
    "Hugo a fini son roman et il n'a pas d'argent pour en acheter un nouveau.", "Ali cherche un nouveau jeu pour son téléphone.", "Sami a vu un casque sous une chaise, après son cours de guitare.", "Élise s'ennuie le vendredi soir et elle voudrait rencontrer d'autres jeunes.",
  ], dap: [4, 0, 6, 1, 2, 7] },
};
const THU = {
  TP: thu("Objet : Mon nouveau travail", "Julie", "Quân", "Cher Quân,",
    "Ça y est, j'ai changé de métier ! Je ne suis plus avocate : depuis un mois, je travaille dans une librairie. Je gagne moins d'argent, mais je dors beaucoup mieux. Avant, j'étais tellement débordée que je mangeais devant mon ordinateur !",
    "Ma patronne, madame Roche, est très gentille. C'est elle qui choisit les romans, et c'est moi qui m'occupe des BD. J'en ai déjà acheté dix pour moi ! Le seul problème, c'est l'horaire : je travaille le samedi.",
    "Le mois prochain, nous organiserons une soirée avec un écrivain vietnamien. J'ai lu son dernier livre et je trouve qu'il est magnifique. Comme il ne parle pas français, nous cherchons quelqu'un pour traduire. J'ai tout de suite pensé à toi ! Serais-tu disponible le vendredi 14, à 19 h ?",
    "Nous ne pouvons pas te payer, mais madame Roche t'offrira les trois livres que tu préfères. Et si tu rates le dernier train, tu dormiras chez nous : notre canapé est très confortable. Réponds-moi avant dimanche, s'il te plaît.", "Bises,<br />Julie"),
  JR: thu("Objet : Notre potager !", "Malo", "Trang", "Salut Trang,",
    "Grande nouvelle : notre classe a un potager ! Derrière la cantine, il y avait un endroit très sale, plein de vieux cartons et de bouteilles. Nous avons tout ramassé et trié, puis nous avons planté des salades et des fraises.",
    "Je suis éco-délégué, donc c'est moi qui fais l'emploi du temps pour arroser. Au début, personne ne voulait venir le lundi, parce qu'il faut arriver à 7 h 30. Alors, j'ai eu une idée : ceux qui arrosent le lundi mangeront les premières fraises. Maintenant, tout le monde veut venir !",
    "Mardi, nous avons eu une surprise. Un lapin est entré et il a mangé toutes les salades ! Notre prof de sciences était triste, mais moi, j'ai beaucoup ri : le lapin était tellement gros qu'il ne pouvait plus sortir. C'était celui de la voisine !",
    "En juin, nous vendrons nos fraises à la fête du collège. Avec l'argent, nous achèterons des livres sur la nature. Et toi, est-ce qu'il y a des plantes dans ton école ? Envoie-moi des photos, je les montrerai à ma classe.", "À plus,<br />Malo"),
};
const QUY_DINH = {
  TP: "<p><strong>Le télétravail dans notre entreprise : les règles</strong></p><p><strong>Pour qui ?</strong> Pour tous les employés qui ont un contrat de plus de six mois. Les personnes en stage doivent venir au bureau.</p><p><strong>Combien de jours ?</strong> Deux jours par semaine, mais jamais le mardi : c'est le jour de la réunion.</p><p><strong>Comment demander ?</strong> Envoyez un courriel à votre responsable une semaine avant. Ne téléphonez pas.</p><p><strong>Les horaires.</strong> Vous devez être disponible de 9 h 30 à 16 h. Prenez une vraie pause à midi. Le soir, éteignez votre ordinateur : personne ne doit travailler après 19 h.</p><p><strong>L'ordinateur.</strong> Nous vous prêtons un ordinateur portable. N'y enregistrez pas vos photos ou vos films. Il tombe en panne ? N'essayez pas de le réparer, rapportez-le au bureau.</p><p><strong>La planète.</strong> Grâce au télétravail, nous consommons moins d'électricité. Le lundi soir, débranchez tout dans votre bureau, s'il vous plaît !</p>",
  JR: "<p><strong>Concours vidéo « Ma planète en une minute » : le règlement</strong></p><p><strong>Qui peut participer ?</strong> Tous les élèves de 11 à 15 ans, seuls ou en équipe de trois maximum.</p><p><strong>Le sujet.</strong> Montrez un geste simple pour protéger la nature près de chez vous.</p><p><strong>La vidéo.</strong> Elle doit durer une minute. Vous pouvez utiliser un téléphone. Ne prenez pas de chansons connues : créez votre musique !</p><p><strong>La vie privée.</strong> Vous filmez quelqu'un ? Demandez-lui la permission. Ne donnez jamais votre adresse dans la vidéo.</p><p><strong>Comment participer ?</strong> Envoyez votre vidéo par courriel avant le 30 avril. Ne la publiez pas sur les réseaux sociaux avant les résultats !</p><p><strong>Les prix.</strong> Le public choisira les trois meilleures vidéos. Les gagnants passeront une journée avec une réalisatrice. Et tous les participants recevront une gourde.</p>",
};
const BAO = "<p><strong>Au cinéma, sur un vélo !</strong></p><p>Dans le village de Saint-Aubry, le cinéma était fermé depuis dix ans, parce que l'électricité coûtait trop cher. Aujourd'hui, il est complet tous les vendredis ! Dans la salle, il y a cent places et douze vélos. C'est le public qui fait l'électricité, avec ses jambes.</p><p>Cette idée est celle de Malika Sorel, une ancienne professeure de sport. « Les jeunes passaient leurs soirées devant leur téléphone et les personnes âgées restaient seules, explique-t-elle. Je voulais un endroit pour être ensemble. »</p><p>Comment ça marche ? Ceux qui font du vélo ne paient pas leur billet. S'ils vont trop lentement, l'image disparaît et toute la salle crie : « Plus vite ! » Après vingt minutes, on change d'équipe. « Un soir, raconte Lucien, soixante-dix ans, j'étais tellement fatigué que j'ai dormi pendant la fin du film ! »</p><p>Il faut aussi bien choisir le film. « Les comédies sont dangereuses : quand on rit, on oublie le vélo ! » dit Malika. Elle préfère les films policiers : grâce à eux, tout le monde va plus vite. L'année prochaine, elle ouvrira un petit café dans le cinéma. Et pour chauffer l'eau, elle utilisera le soleil !</p>";

const CAU_DOC = {
  TP: (q) => [
    q("Document 2. Avant, Julie était :", "avocate", ["écrivaine", "libraire"], "« Je ne suis plus avocate : je travaille dans une librairie. »"),
    q("Document 2. Pourquoi Julie est-elle contente de son nouveau travail ?", "Elle est moins fatiguée", ["Elle gagne plus d'argent", "Elle est libre le samedi"], "« Je dors beaucoup mieux. » Lương thấp hơn, và Julie phải làm thứ Bảy."),
    q("Document 2. Dans la librairie, Julie s'occupe :", "des BD", ["des romans", "des ordinateurs"], "« C'est moi qui m'occupe des BD. » Tiểu thuyết là việc của bà chủ."),
    q("Document 2. Pourquoi la librairie a-t-elle besoin de Quân ?", "L'écrivain ne parle pas français", ["Julie sera absente", "Madame Roche est débordée"], "« Comme il ne parle pas français, nous cherchons quelqu'un pour traduire. »"),
    q("Document 2. Pour son aide, Quân recevra :", "des livres", ["de l'argent", "un billet de train"], "« Nous ne pouvons pas te payer, mais madame Roche t'offrira les trois livres que tu préfères. »"),
    q("Document 2. Si Quân rate son train, où dormira-t-il ?", "Chez Julie", ["À l'hôtel", "À la librairie"], "« Si tu rates le dernier train, tu dormiras chez nous. »"),
    q("Document 3. Qui doit toujours venir au bureau ?", "Une personne en stage", ["Une personne qui a un contrat d'un an", "Une personne qui habite loin"], "« Les personnes en stage doivent venir au bureau. »"),
    q("Document 3. Quel jour ne peut-on pas travailler à la maison ?", "Le mardi", ["Le lundi", "Le vendredi"], "« Jamais le mardi : c'est le jour de la réunion. »"),
    q("Document 3. Pour demander un jour de télétravail, il faut :", "écrire à son responsable", ["téléphoner à son responsable", "en parler à la réunion"], "« Envoyez un courriel à votre responsable. Ne téléphonez pas. »"),
    q("Document 3. Vous êtes en télétravail. À quelle heure devez-vous répondre à vos collègues ?", "À 10 h", ["À 8 h 30", "À 19 h 30"], "« Vous devez être disponible de 9 h 30 à 16 h. »"),
    q("Document 3. Sur l'ordinateur de l'entreprise, il ne faut pas :", "garder ses photos", ["lire ses courriels", "écrire ses dossiers"], "« N'y enregistrez pas vos photos ou vos films. »"),
    q("Document 3. L'ordinateur est en panne. Que faites-vous ?", "Je le rapporte au bureau", ["Je le répare chez moi", "J'en achète un autre"], "« N'essayez pas de le réparer, rapportez-le au bureau. »"),
  ],
  JR: (q) => [
    q("Document 2. Avant le potager, derrière la cantine, il y avait :", "des déchets", ["des fleurs", "des vélos"], "« Un endroit très sale, plein de vieux cartons et de bouteilles. »"),
    q("Document 2. Que fait Malo pour le potager ?", "Il organise les équipes", ["Il achète les plantes", "Il arrose tous les jours"], "« C'est moi qui fais l'emploi du temps pour arroser. »"),
    q("Document 2. Pourquoi les élèves veulent-ils venir le lundi ?", "Pour manger des fraises", ["Pour avoir une bonne note", "Pour arriver en retard en cours"], "« Ceux qui arrosent le lundi mangeront les premières fraises. »"),
    q("Document 2. Qui a mangé les salades ?", "Un animal", ["La voisine", "Des élèves"], "« Un lapin est entré et il a mangé toutes les salades ! » Con thỏ là của bà hàng xóm."),
    q("Document 2. Pourquoi Malo a-t-il ri ?", "Le lapin ne pouvait plus sortir", ["Le professeur est tombé", "Les salades étaient mauvaises"], "« Le lapin était tellement gros qu'il ne pouvait plus sortir. »"),
    q("Document 2. Avec l'argent des fraises, la classe achètera :", "des livres", ["des salades", "un cadeau pour la voisine"], "« Avec l'argent, nous achèterons des livres sur la nature. »"),
    q("Document 3. Qui peut participer au concours ?", "Deux amis de douze ans", ["Une équipe de cinq élèves", "Un garçon de dix-sept ans"], "« Les élèves de 11 à 15 ans, seuls ou en équipe de trois maximum. »"),
    q("Document 3. Qu'est-ce que la vidéo doit montrer ?", "Comment protéger la nature", ["Une journée au collège", "Un animal sauvage"], "« Montrez un geste simple pour protéger la nature. »"),
    q("Document 3. Pour la musique, il faut :", "en créer une", ["choisir une chanson connue", "demander à la réalisatrice"], "« Ne prenez pas de chansons connues : créez votre musique ! »"),
    q("Document 3. Votre voisin est dans la vidéo. Qu'est-ce que vous devez faire ?", "Lui demander s'il est d'accord", ["Donner son adresse", "Lui envoyer une gourde"], "« Vous filmez quelqu'un ? Demandez-lui la permission. »"),
    q("Document 3. Avant les résultats, il ne faut pas :", "mettre la vidéo en ligne", ["parler du concours", "utiliser son téléphone"], "« Ne la publiez pas sur les réseaux sociaux avant les résultats ! »"),
    q("Document 3. Qu'est-ce que tous les participants recevront ?", "Une gourde", ["Une journée avec une réalisatrice", "Un téléphone"], "« Tous les participants recevront une gourde. » Một ngày với đạo diễn chỉ dành cho người thắng."),
  ],
};
const CAU_BAO = (q) => [
  q("Document 4. Cet article parle :", "d'un cinéma différent des autres", ["d'un club de vélo", "d'un film sur le sport"], "Rạp phim này chạy bằng điện do chính khán giả đạp xe tạo ra."),
  q("Document 4. Pourquoi le cinéma était-il fermé ?", "L'électricité était trop chère", ["Il n'y avait pas de public", "La salle était trop petite"], "« Parce que l'électricité coûtait trop cher. »"),
  q("Document 4. Qu'est-ce que Malika voulait ?", "Réunir les habitants", ["Vendre des vélos", "Devenir réalisatrice"], "« Je voulais un endroit pour être ensemble. »"),
  q("Document 4. Ceux qui font du vélo :", "entrent gratuitement", ["choisissent le film", "font du vélo pendant tout le film"], "« Ils ne paient pas leur billet. » Cứ hai mươi phút lại đổi nhóm."),
  q("Document 4. Quand les vélos vont trop lentement :", "on ne voit plus le film", ["on change d'équipe", "on paie son billet"], "« L'image disparaît. »"),
  q("Document 4. Vrai ou faux ? Lucien a vu la fin du film.", "Faux", ["Vrai"], "« J'ai dormi pendant la fin du film ! »"),
  q("Document 4. Vrai ou faux ? Pour Malika, les films policiers sont mieux que les comédies.", "Vrai", ["Faux"], "« Elle préfère les films policiers : grâce à eux, tout le monde va plus vite. »"),
];

const VIET = {
  TP: [
    ["Exercice 1. Vous avez participé à une action pour l'environnement avec une association. Vous écrivez à une amie française. Vous racontez cette journée et vous donnez votre avis. (60 mots minimum)",
      "Salut Emma ! Dimanche, j'ai participé à une collecte de déchets au bord de la rivière avec une association. Nous étions trente bénévoles. En deux heures, nous avons ramassé deux cents bouteilles et même un vieux vélo ! Après, nous avons tout trié. J'étais très fatigué, mais content. À mon avis, c'est utile, parce que les gens jettent moins quand c'est propre. Le mois prochain, nous planterons des arbres. Et toi, est-ce que tu fais quelque chose pour la planète ? Bises, Hải"],
    ["Exercice 2. Vous recevez ce message : « Bonjour, j'ai bien reçu votre candidature. Pourriez-vous venir à notre bureau lundi, à 9 h, pour un entretien ? Cordialement, Nadia Ferrand ». Vous répondez à madame Ferrand. Vous la remerciez, vous expliquez pourquoi vous n'êtes pas libre, vous proposez un autre moment et vous posez une question sur le poste. (60 mots minimum)",
      "Madame, Je vous remercie de votre réponse. Je suis très contente de pouvoir vous rencontrer. Malheureusement, je ne suis pas disponible lundi matin, parce que j'ai un examen à l'université. Seriez-vous libre mardi ou mercredi, l'après-midi ? Je peux aussi venir lundi, après quinze heures. J'aimerais également vous poser une question : est-ce que c'est un poste à temps plein ou à temps partiel ? Je m'excuse pour ce changement et je vous remercie de votre patience. Cordialement, Đặng Thu Trà"],
  ],
  JR: [
    ["Exercice 1. Tu es allé voir un film, un concert ou un spectacle avec des amis. Tu écris à ton ami français. Tu racontes la sortie et tu donnes ton avis. (60 mots minimum)",
      "Salut Jules ! Samedi, je suis allée au cinéma avec deux copines. Nous avons vu un dessin animé japonais, en version originale. C'est l'histoire d'une fille qui parle aux oiseaux. J'ai trouvé que la musique était magnifique, mais la fin était tellement triste que Mai a pleuré ! Après, nous avons mangé une glace et nous avons parlé du film pendant une heure. À mon avis, il faut le voir au cinéma, pas sur une tablette. Et toi, quel est le dernier film que tu as vu ? Bises, Hân"],
    ["Exercice 2. Tu reçois ce message : « Salut ! Samedi, au collège, on organise une collecte de livres et de jouets pour les enfants de l'hôpital. Tu peux venir nous aider ? Inès ». Tu réponds à Inès. Tu la remercies, tu acceptes, tu dis ce que tu apporteras et tu poses une question. (60 mots minimum)",
      "Salut Inès ! Merci pour ton message, c'est une très bonne idée ! Je viendrai samedi avec plaisir. J'apporterai un sac de BD que je ne lis plus et deux jeux de société. Ma petite sœur veut aussi donner ses poupées, parce qu'elle est trop grande maintenant. Si tu veux, je peux dessiner une affiche pour la porte du collège. À quelle heure est-ce que ça commence ? Et est-ce que mon ami Phong peut venir avec moi ? À samedi, Khôi"],
  ],
};
const NOI = {
  TP: [
    ["Partie 1. Présentez-vous : votre nom, votre âge, votre ville, votre travail ou vos études, vos loisirs.", "Bonjour. Je m'appelle Trịnh Minh Đức, j'ai vingt-sept ans et j'habite à Vinh. Je suis informaticien dans une petite entreprise. J'aime mon travail, mais je suis souvent débordé. Pendant mon temps libre, je joue de la guitare et je regarde des séries."],
    ["Partie 1. Qu'est-ce que vous aimez lire, regarder ou écouter ?", "J'adore les films policiers. J'en regarde un tous les vendredis soir avec ma femme. Je lis peu de romans, mais j'écoute des podcasts dans le bus."],
    ["Partie 1. Qu'est-ce que vous faites chez vous pour économiser l'eau ou l'électricité ?", "J'éteins toujours la lumière quand je sors et je débranche mon chargeur. En été, j'utilise un ventilateur, parce que la climatisation consomme beaucoup."],
    ["Partie 2. Parlez de votre travail ou de vos études. Qu'est-ce que vous faites ? Qu'est-ce que vous aimez ? Qu'est-ce que vous voudriez changer ?", "Je vais vous parler de mon travail. Je suis comptable dans une usine de vêtements depuis trois ans. Je commence à huit heures et je finis à dix-sept heures. Je m'occupe des factures et des salaires. J'aime bien mon métier, parce que mes collègues sont sympathiques et que nous déjeunons toujours ensemble. Mais, à la fin du mois, il y a tellement de travail que je rentre à vingt heures. Je voudrais faire du télétravail un jour par semaine, parce que j'habite loin. Si ma patronne est d'accord, je commencerai en mars. Plus tard, j'aimerais aussi apprendre le français des affaires pour changer de poste. Voilà, j'ai terminé."],
    ["Partie 2. Parlez d'un film, d'un livre ou d'une série que vous avez aimé. De quoi ça parle ? Pourquoi est-ce que vous l'avez aimé ?", "Je vais vous parler d'une série que j'ai regardée cet été. C'est l'histoire d'un vieux cuisinier qui perd la mémoire. Sa fille revient à la maison pour l'aider et elle retrouve toutes ses recettes. Le personnage que je préfère, c'est le père, parce qu'il est drôle et têtu, comme le mien ! Je trouve que les acteurs sont excellents. La musique est belle aussi. Au début, c'est un peu lent, mais il ne faut pas s'arrêter. J'ai tellement pleuré pendant le dernier épisode que mon mari a ri ! À mon avis, c'est une série pour toute la famille. Après, j'ai téléphoné à mes parents."],
    ["Partie 2. Parlez d'un projet que vous avez pour l'année prochaine. Qu'est-ce que vous voulez faire ? Pourquoi ? Comment est-ce que vous vous préparez ?", "Je vais vous parler de mon projet. L'année prochaine, j'ai l'intention d'ouvrir une petite friperie avec ma sœur. C'est un magasin de vêtements d'occasion. Nous avons eu cette idée parce que les gens jettent trop de vêtements, et c'est mauvais pour la planète. Pour nous préparer, nous mettons de l'argent de côté tous les mois. Ma sœur suit un cours de comptabilité, et moi, je cherche un local près de l'université, parce que les étudiants aiment les petits prix. Si tout va bien, nous ouvrirons en septembre. Si ça ne marche pas, nous vendrons en ligne. J'ai un peu peur, mais je suis très contente !"],
    ["Partie 3. Vous voulez proposer à votre collègue français de venir au travail avec vous en voiture. L'examinateur joue le collègue et dit : « Tu voulais me demander quelque chose ? » Présentez votre idée.", "Oui ! Nous habitons dans le même quartier. Est-ce que tu voudrais venir au bureau avec moi, en voiture ?"],
    ["Partie 3. « C'est gentil, mais pourquoi ? J'ai ma voiture. » Donnez deux raisons.", "Parce que l'essence coûte cher : à deux, nous paierons moins. Et c'est aussi mieux pour la planète."],
    ["Partie 3. « Oui, mais moi, je commence à huit heures et demie... » Proposez une solution.", "Moi, je commence à neuf heures, mais je peux arriver plus tôt. Comme ça, je partirai plus tôt le soir !"],
    ["Partie 3. « Et si tu es malade ou en congé ? » Rassurez votre collègue.", "Ne t'inquiète pas ! Je t'enverrai un message la veille, et tu prendras ta voiture ce jour-là."],
    ["Partie 3. « D'accord, on essaie ! On se retrouve où ? » Répondez et terminez la conversation.", "Super ! On se retrouve lundi, à huit heures, devant la boulangerie. Je suis sûr que ce sera plus agréable à deux. À lundi !"],
  ],
  JR: [
    ["Partie 1. Présente-toi : ton nom, ton âge, ta ville, ta classe, tes loisirs.", "Bonjour. Je m'appelle Bùi Tường Vy, j'ai treize ans et j'habite à Biên Hòa. Je suis en cinquième. Je suis bonne en histoire, mais je suis nulle en dessin ! Pendant mon temps libre, je lis des mangas."],
    ["Partie 1. Quelle est ta matière préférée ? Pourquoi ?", "Ma matière préférée, c'est les sciences, parce qu'on fait des expériences. Notre professeur est sévère, mais il explique très bien."],
    ["Partie 1. Est-ce que tu utilises beaucoup ton téléphone ? Pour quoi faire ?", "Je l'utilise une heure par jour, le soir. Je regarde des vidéos et j'écris à mes amis. Mes parents le gardent pendant la nuit !"],
    ["Partie 2. Parle de ton collège. Comment est-il ? Qu'est-ce que tu aimes ? Qu'est-ce que tu voudrais changer ?", "Je vais vous parler de mon collège. Il est grand et assez moderne, et il y a trente-cinq élèves dans ma classe. J'aime surtout la cour, parce qu'il y a de vieux arbres et que nous jouons dessous. Ma matière préférée est l'anglais. Notre prof nous fait chanter ! Ce que je n'aime pas, c'est la cantine : elle est tellement bruyante qu'on ne peut pas parler. Je voudrais aussi changer l'horaire, parce que nous commençons à sept heures. Si un jour je suis déléguée, je proposerai de commencer à huit heures. Tout le monde votera pour moi ! Voilà, j'ai terminé."],
    ["Partie 2. Parle d'un film, d'un livre ou d'un jeu que tu aimes. De quoi ça parle ? Pourquoi est-ce que tu l'aimes ?", "Je vais vous parler d'un manga que j'adore. C'est l'histoire d'un garçon qui veut devenir cuisinier. Il est pauvre et il n'a qu'une vieille poêle, mais il ne s'arrête jamais. Le personnage que je préfère, c'est son chat, parce qu'il goûte tous les plats et qu'il fait des têtes très drôles ! J'ai déjà lu douze livres et je les ai empruntés à ma cousine. Je trouve que les dessins sont magnifiques. À cause de ce manga, j'ai essayé de faire un gâteau. C'était un désastre, mais ma famille a beaucoup ri. À mon avis, c'est un livre pour tous les âges."],
    ["Partie 2. Parle de ton rêve pour plus tard. Quel métier voudrais-tu faire ? Pourquoi ? Qu'est-ce que tu fais pour réussir ?", "Je vais vous parler de mon rêve. Plus tard, je voudrais devenir journaliste, parce que j'aime poser des questions et raconter des histoires. Ma tante fait ce métier et elle voyage beaucoup. L'année dernière, je l'ai accompagnée pendant une journée. Elle a parlé avec un pêcheur qui ramasse le plastique dans la mer. C'était passionnant ! Pour me préparer, j'écris des articles pour le journal du collège. J'ai le trac quand je parle devant la classe, alors je m'entraîne avec mon frère. J'apprends aussi le français et l'anglais. Si je travaille bien, j'irai à l'université à Hanoï. Mes parents sont d'accord, ils sont même très fiers !"],
    ["Partie 3. Tu veux créer un club au collège. L'examinateur joue le directeur et dit : « Bonjour ! Je t'écoute. » Présente ton idée.", "Bonjour, monsieur. Je voudrais créer un club pour réparer des vélos avec mes camarades. Est-ce que c'est possible ?"],
    ["Partie 3. « Des vélos ? Pourquoi ? » Donne deux raisons.", "Parce que beaucoup d'élèves ont un vieux vélo cassé. Si on les répare, ils viendront à vélo, et il y aura moins de voitures devant le collège."],
    ["Partie 3. « Je comprends. Mais où est-ce que vous allez travailler ? » Propose un endroit et un moment.", "On pourrait travailler dans la cour, le mercredi après les cours. S'il pleut, on ira dans le gymnase."],
    ["Partie 3. « Et qui va vous aider ? Vous êtes très jeunes... » Rassure le directeur.", "Mon grand-père répare des vélos depuis trente ans. Il est à la retraite et il est d'accord pour nous montrer. Nous ferons très attention."],
    ["Partie 3. « Très bien, je suis d'accord ! Quand commencez-vous ? » Réponds et termine la conversation.", "Nous commencerons mercredi prochain. Merci beaucoup, monsieur ! Si vous avez un vélo cassé, apportez-le ! Au revoir."],
  ],
};

export default deKiemTra({
  n: 3, NGHE: KT3_NGHE, LOI: LOI_NGHE, RAO, THU, QUY_DINH, BAO, CAU_DOC, CAU_BAO, VIET, NOI,
  DAN: { TP: ["Vous lisez le message d'une amie.", "Vous lisez ces règles sur le site de votre entreprise."], JR: ["Tu lis le message d'un ami.", "Vous lisez le règlement d'un concours."] },
});
