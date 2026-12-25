/* Khối B, kỹ năng Đọc (25/12/2026): 2 mẩu tin luyện câu trả lời ngắn + 2 đề đo trọn phần Đọc (TP, JR).
 * Soạn thẳng ở đây (không có bản Word). gt_a1.mjs gọi và truyền các hàm dựng câu.
 * Câu: [đề, đáp án]; đáp án là mảng = điền, { c } = chọn chữ, { h } = chọn hình (đáp án đúng đứng đầu). */
const V = "/images/gt-a1/";
export const MAU_TIN = {
  TP: { ten: "Le marché de nuit", van: ["Vous lisez cet article dans le journal.", "LE MARCHÉ DE NUIT REVIENT ! Cet été, la ville de Port-Clair organise un marché de nuit sur le port, tous les jeudis, du 2 juillet au 27 août, de 19 h à 23 h. L'année dernière, 5 000 personnes sont venues. Cette année, 60 commerçants vont vendre des produits de la région : du miel, des savons et des bijoux. À 21 h, un groupe va jouer de la musique. L'entrée est gratuite, mais le parking coûte 3 €. Attention, les chiens sont interdits."] },
  JR: { ten: "Un chien à la bibliothèque", van: ["Vous lisez cet article dans un magazine pour les jeunes.", "UN CHIEN À LA BIBLIOTHÈQUE ! Depuis janvier, il y a un nouvel ami à la bibliothèque de Valbois : c'est Oscar, un chien de 4 ans. Tous les mercredis, de 14 h à 16 h, les enfants lisent des histoires à Oscar. Chaque enfant lit pendant quinze minutes. « Il écoute bien et il ne parle pas ! », dit Zoé, 9 ans. C'est une idée de Mme Petit, la bibliothécaire. L'activité est gratuite, mais il faut réserver par téléphone. En avril, un chat va arriver aussi !"] },
};
export const cauMauTin = ({ gio, tien }) => ({
  TP: [
    ["Le marché de nuit est quel jour de la semaine ?", ["Le jeudi", "jeudi", "tous les jeudis", "les jeudis"]],
    ["Où est le marché ?", ["Sur le port", "le port", "au port", "port", "sur le port de Port-Clair", "à Port-Clair", "Port-Clair"]],
    ["Le marché ferme à quelle heure ?", gio(23)],
    ["Combien de commerçants vont vendre leurs produits ?", ["60", "60 commerçants", "soixante", "soixante commerçants"]],
    ["La musique commence à quelle heure ?", gio(21)],
    ["Combien coûte le parking ?", [...tien(3), "trois euros"]],
  ],
  JR: [
    ["Oscar a quel âge ?", ["4 ans", "4", "quatre ans", "Il a 4 ans", "Oscar a 4 ans"]],
    ["Les enfants lisent à Oscar quel jour de la semaine ?", ["Le mercredi", "mercredi", "tous les mercredis", "les mercredis"]],
    ["L'activité finit à quelle heure ?", gio(16)],
    ["Chaque enfant lit pendant combien de temps ?", ["15 minutes", "quinze minutes", "pendant quinze minutes", "pendant 15 minutes", "15 min", "un quart d'heure"]],
    ["Comment est-ce qu'il faut réserver ?", ["Par téléphone", "téléphone", "au téléphone", "avec le téléphone", "il faut téléphoner", "téléphoner"]],
    ["Quel animal va arriver en avril ?", ["Un chat", "chat", "le chat"]],
  ],
});

const PLAN = (dt) => `<p><img src="${V}kb-plan-${dt.toLowerCase()}.svg" alt="Plan du quartier" /></p>`;
export const DE_DO = {
  TP: [
    ["Vous recevez ce courriel d'une amie française.", "Bonjour ! Dimanche, c'est l'anniversaire de mon mari, Marc. Il va avoir 40 ans ! Je prépare un repas surprise dans notre jardin et je t'invite. On va manger à 12 h 30, mais tu peux arriver à midi pour m'aider. J'ai déjà acheté les boissons et ma sœur Julie va faire un gâteau au chocolat. Est-ce que tu peux apporter des fleurs, s'il te plaît ? S'il pleut, on va manger dans le salon. Attention, ne téléphone pas à la maison : Marc ne sait rien ! Envoie-moi un message avant vendredi. À dimanche ! Claire"],
    ["Vous recevez ce message d'un ami. Regardez aussi le plan.", "Salut ! Voici le chemin pour venir chez moi samedi. Tu sors de la gare : c'est l'étoile sur le plan. Va tout droit. Tu passes devant la poste, puis devant la banque. Prends la deuxième rue à gauche : c'est la rue des Fleurs. J'habite au numéro 14, à droite, en face de la boulangerie. C'est au troisième étage. À pied, il faut dix minutes. À samedi ! Karim", PLAN("TP")],
    ["Vous lisez ce programme à l'office de tourisme.", "UN WEEK-END À BEAUVILLE. Samedi 9 mai : à 10 h, visite du château (8 €) ; à 15 h, promenade en bateau sur la rivière (12 €). Dimanche 10 mai : à 9 h, grand marché sur la place de l'Église ; à 14 h 30, concert de jazz au parc (gratuit). Le musée est ouvert samedi et dimanche, de 10 h à 18 h, sauf entre 12 h et 14 h. Pour le bateau, il faut réserver avant le 7 mai, à l'office de tourisme."],
    ["Vous lisez cet article dans le journal.", "UN RESTAURANT DANS UN BUS ! Thomas Girard, 45 ans, a conduit des bus pendant vingt ans. L'année dernière, il a acheté un vieux bus rouge et il a changé de travail : maintenant, il est cuisinier ! Sa femme, Lucie, a peint le bus en vert. Depuis le 2 mars, « Le Bus gourmand » est devant l'université. Thomas prépare des soupes, des salades et des tartes. Le plat du jour coûte 9 €, mais les étudiants paient 7 €. Le bus est ouvert du lundi au vendredi, de 11 h 30 à 14 h 30. Et cet été ? « En juillet, nous allons partir à la mer, avec le bus ! », dit Thomas."],
  ],
  JR: [
    ["Vous recevez ce courriel de votre correspondante française.", "Salut ! Samedi, je fais une soirée crêpes à la maison avec mes copains. Tu veux venir ? Ça commence à 17 h 30, mais tu peux venir à 17 h pour choisir la musique avec moi. Ma grand-mère va préparer les crêpes et mon frère Adam va faire des jus de fruits. Toi, apporte un jeu de société, s'il te plaît. Après, on va regarder un film dans le salon. Louis ne vient pas : il est en vacances chez son oncle. Réponds-moi avant jeudi ! Bises, Lina"],
    ["Vous recevez ce message d'un ami. Regardez aussi le plan.", "Salut ! Voici le chemin pour venir au club de judo mercredi. Tu sors du collège : c'est l'étoile sur le plan. Va tout droit. Tu passes devant la piscine. Prends la première rue à droite : c'est la rue du Moulin. Le club est à gauche, en face du parc, au numéro 6. La salle de judo est au premier étage. Le cours commence à 14 h 15. Apporte une bouteille d'eau. À mercredi ! Samuel", PLAN("JR")],
    ["Vous lisez cette affiche à la maison des jeunes.", "LES VACANCES À LA MAISON DES JEUNES. Lundi 19 octobre, à 14 h : atelier cuisine (3 €). Mardi 20 octobre, à 10 h : tournoi de ping-pong (gratuit). Mercredi 21 octobre, à 13 h 30 : sortie à la piscine (5 €). Jeudi 22 octobre, à 9 h : promenade à cheval (15 €), apportez un pique-nique. La maison des jeunes est ouverte tous les jours, de 9 h à 18 h, sauf le dimanche. Inscription avant le 16 octobre, à l'accueil, avec l'autorisation de vos parents."],
    ["Vous lisez cet article dans un magazine pour les jeunes.", "UN JARDIN AU COLLÈGE ! Les élèves de 6e B du collège Jean-Moulin ont fait un jardin derrière la cantine. C'est une idée de leur professeur de sciences, M. Roche. En mars, ils ont planté des tomates, des carottes et des salades. « Je viens dans le jardin le mardi et le jeudi pour donner de l'eau aux légumes », dit Nina, 11 ans. Son ami Hugo a apporté trois poules de la ferme de ses grands-parents ! En juin, les élèves vont préparer une grande salade pour tout le collège. Et l'année prochaine, ils vont vendre leurs légumes au marché."],
  ],
};
export const cauDeDo = ({ gio, tien, tang, I8 }) => {
  const duong = (dt) => ({ h: (dt === "tp" ? ["b", "a", "c"] : ["c", "a", "b"]).map((x, i) => [["le bon chemin", "un mauvais chemin", "un autre mauvais chemin"][i], `${V}kb-plan-${dt}-${x}.svg`]) });
  return {
    TP: [
      [["Claire écrit ce courriel pour quoi faire ?", { c: ["Pour inviter à un repas d'anniversaire.", "Pour proposer un voyage.", "Pour demander une recette."] }],
        ["On va manger à quelle heure ?", gio(12, 30)],
        ["Qu'est-ce que vous apportez ?", { h: [["les fleurs", I8(13471)], ["le gâteau", I8(12868)], ["les boissons", I8(13322)]] }],
        ["Qui va faire le gâteau ?", ["Julie", "sa sœur", "sa soeur", "sa sœur Julie", "sa soeur Julie", "la sœur de Claire", "la soeur de Claire", "C'est Julie"]],
        ["S'il pleut, où est-ce qu'on va manger ?", { c: ["Dans le salon.", "Dans le jardin.", "Au restaurant."] }]],
      [["Quel est le bon chemin pour aller chez Karim ?", duong("tp")],
        ["Karim habite dans quelle rue ?", ["Rue des Fleurs", "la rue des Fleurs", "dans la rue des Fleurs", "14 rue des Fleurs", "14, rue des Fleurs", "des Fleurs"]],
        ["Qu'est-ce qu'il y a en face de chez Karim ?", { c: ["Une boulangerie.", "Une banque.", "Une poste."] }],
        ["Karim habite à quel étage ?", tang("3e", "troisième")],
        ["Il faut combien de temps à pied ?", ["10 minutes", "dix minutes", "10 min", "10"]]],
      [["La visite du château est quel jour ?", ["Samedi 9 mai", "le samedi 9 mai", "samedi", "le samedi", "le 9 mai", "9 mai"]],
        ["Qu'est-ce que vous pouvez faire dimanche après-midi ?", { h: [["le concert", I8(12792)], ["le bateau", I8(15172)], ["le château", I8("2dHAlXzCRQRl")]] }],
        ["Combien coûte la promenade en bateau ?", [...tien(12), "douze euros"]],
        ["Le musée est fermé à quelle heure ?", { c: ["À 13 h.", "À 11 h.", "À 16 h."] }],
        ["Où est-ce qu'il faut réserver pour le bateau ?", { c: ["À l'office de tourisme.", "Au parc.", "Au château."] }]],
      [["Thomas a quel âge ?", ["45 ans", "45", "quarante-cinq ans", "Il a 45 ans"]],
        ["Qu'est-ce que Thomas a fait pendant vingt ans ?", { c: ["Il a conduit des bus.", "Il a travaillé à l'université.", "Il a fait la cuisine."] }],
        ["Maintenant, le bus est de quelle couleur ?", ["Vert", "en vert", "il est vert", "verte"]],
        ["Où est « Le Bus gourmand » ?", ["Devant l'université", "à l'université", "l'université", "université"]],
        ["Un étudiant paie combien pour le plat du jour ?", [...tien(7), "sept euros"]],
        ["Le bus ferme à quelle heure ?", gio(14, 30)],
        ["Qu'est-ce que Thomas et Lucie vont faire en juillet ?", { c: ["Partir à la mer.", "Vendre le bus.", "Ouvrir un hôtel."] }]],
    ],
    JR: [
      [["Lina écrit ce courriel pour quoi faire ?", { c: ["Pour inviter à une soirée.", "Pour raconter ses vacances.", "Pour demander une recette."] }],
        ["La soirée commence à quelle heure ?", gio(17, 30)],
        ["Qu'est-ce que vous apportez ?", { h: [["le jeu de société", I8("MpEURKT08xvL")], ["les crêpes", I8(19020)], ["le jus de fruits", I8(38029)]] }],
        ["Qui va préparer les crêpes ?", ["Sa grand-mère", "la grand-mère de Lina", "grand-mère", "C'est sa grand-mère", "sa grand mère"]],
        ["Pourquoi est-ce que Louis ne vient pas ?", { c: ["Il est en vacances.", "Il est malade.", "Il n'aime pas les crêpes."] }]],
      [["Quel est le bon chemin pour aller au club de judo ?", duong("jr")],
        ["Le club est dans quelle rue ?", ["Rue du Moulin", "la rue du Moulin", "dans la rue du Moulin", "6 rue du Moulin", "6, rue du Moulin", "du Moulin"]],
        ["Qu'est-ce qu'il y a en face du club ?", { c: ["Un parc.", "Une piscine.", "Un collège."] }],
        ["La salle de judo est à quel étage ?", tang("1er", "premier")],
        ["Le cours commence à quelle heure ?", gio(14, 15)]],
      [["L'atelier cuisine est quel jour ?", ["Lundi 19 octobre", "le lundi 19 octobre", "lundi", "le lundi", "le 19 octobre", "19 octobre"]],
        ["Quelle activité est gratuite ?", { h: [["le ping-pong", I8(16927)], ["la piscine", I8(16954)], ["le cheval", I8(120569)]] }],
        ["Combien coûte la promenade à cheval ?", [...tien(15), "quinze euros"]],
        ["Quel jour est-ce que la maison des jeunes est fermée ?", { c: ["Le dimanche.", "Le vendredi.", "Le lundi."] }],
        ["Qu'est-ce qu'il faut apporter pour l'inscription ?", { c: ["L'autorisation des parents.", "Un pique-nique.", "Une photo."] }]],
      [["Où est le jardin ?", ["Derrière la cantine", "derrière la cantine du collège", "au collège", "au collège Jean-Moulin"]],
        ["C'est l'idée de qui ?", { c: ["Du professeur de sciences.", "Des parents d'élèves.", "Des grands-parents de Hugo."] }],
        ["Nina a quel âge ?", ["11 ans", "11", "onze ans", "Elle a 11 ans"]],
        ["Nina vient dans le jardin quels jours ?", ["Le mardi et le jeudi", "mardi et jeudi", "le mardi et jeudi", "mardi, jeudi", "les mardis et les jeudis"]],
        ["Hugo a apporté combien de poules ?", ["Trois", "3", "trois poules", "3 poules"]],
        ["Les élèves vont préparer une grande salade en quel mois ?", ["En juin", "juin", "au mois de juin"]],
        ["Qu'est-ce que les élèves vont faire l'année prochaine ?", { c: ["Vendre leurs légumes.", "Acheter des poules.", "Visiter une ferme."] }]],
    ],
  };
};
