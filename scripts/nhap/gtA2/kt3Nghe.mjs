/* Phần Nghe của Kiểm tra giữa chặng 3, Giáo trình A2 (28/12/2026): lời thoại VÀ câu hỏi, cùng khuôn kt1Nghe.mjs
 * (bảng giọng và luật viết số bằng chữ ghi ở đó). Gom Chủ đề 7 đến 9. */
import { KHO_NGHE, kichBan, loiNghe } from "./kt1Nghe.mjs";
export { KHO_NGHE };

export const KT3_NGHE = {
  TP: [
    { dan: "Exercice un. Vous écoutez trois annonces dans des lieux publics.",
      phan: [
        [["coral", "Chers lecteurs, la bibliothèque ferme dans un quart d'heure. Choisissez vos livres et venez à l'accueil. Attention, un de nos ordinateurs est en panne : ce soir, vous ne pouvez pas emprunter de films, seulement des livres. Demain, nous ouvrirons à dix heures. Bonne soirée !"]],
        [["ash", "Mesdames, messieurs, bonsoir ! La comédie de vingt heures est complète. Il reste des places pour le film policier, à vingt heures trente, dans la salle numéro deux. Il est en version originale, avec des sous-titres. Vous avez moins de vingt-six ans ? Demandez le tarif réduit !"]],
        [["nova", "Chers clients, à partir de lundi, nous ne donnerons plus de sacs en plastique. Pensez à apporter vos sacs réutilisables ! Vous n'en avez pas ? Nous en vendons à la caisse, pour un euro. Et grâce à vous, notre magasin a planté deux cents arbres cette année. Merci !"]],
      ],
      cau: [
        ["Annonce 1. Dans quinze minutes, la bibliothèque :", "va fermer", ["va ouvrir", "va prêter des ordinateurs"], "« La bibliothèque ferme dans un quart d'heure. »"],
        ["Annonce 1. Ce soir, on peut emprunter :", "un roman", ["un film", "un ordinateur"], "« Pas de films, seulement des livres. » Roman là một loại livre."],
        ["Annonce 2. Pour quel film reste-t-il des places ?", "Le film policier", ["La comédie", "Le dessin animé"], "« La comédie est complète. Il reste des places pour le film policier. »"],
        ["Annonce 2. Qui peut payer moins cher ?", "Les jeunes", ["Les familles", "Les personnes âgées"], "« Vous avez moins de vingt-six ans ? Demandez le tarif réduit ! »"],
        ["Annonce 3. Qu'est-ce qui change lundi ?", "Il n'y aura plus de sacs en plastique", ["Le magasin sera fermé", "Les sacs seront gratuits"], "« À partir de lundi, nous ne donnerons plus de sacs en plastique. » Túi dùng lại thì bán 1 euro."],
        ["Annonce 3. Qu'est-ce que le magasin a fait cette année ?", "Il a planté des arbres", ["Il a ramassé des déchets", "Il a vendu des plantes"], "« Notre magasin a planté deux cents arbres. »"],
      ] },
    { dan: "Exercice deux. Vous écoutez ce message sur votre répondeur téléphonique.",
      phan: [[
        ["onyx", "Bonjour, ici Karim, du restaurant La Grande Table. Vous voulez être bénévole chez nous et votre lettre m'a beaucoup plu ! J'aimerais vous rencontrer. Seriez-vous disponible mercredi, à seize heures ? Le matin, nous sommes débordés, parce que nous préparons les repas."],
        ["onyx", "N'apportez pas votre CV, je l'ai déjà. Apportez seulement une photo, pour votre carte. Notre entrée est derrière le théâtre. C'est la porte verte. Si vous avez un empêchement, envoyez-moi un courriel, parce que je n'entends jamais mon téléphone dans la cuisine ! À bientôt !"],
      ]],
      cau: [
        ["Pourquoi Karim téléphone-t-il ?", "Pour proposer un rendez-vous", ["Pour annuler un repas", "Pour refuser votre lettre"], "« J'aimerais vous rencontrer. Seriez-vous disponible mercredi ? »"],
        ["Au restaurant, vous voulez :", "aider sans être payé", ["dîner avec des amis", "faire un stage"], "« Vous voulez être bénévole chez nous. » Bénévole là làm không lương."],
        ["Quand Karim est-il libre ?", "L'après-midi", ["Le matin", "Le soir"], "« Mercredi, à seize heures. Le matin, nous sommes débordés. »"],
        ["Qu'est-ce que vous devez apporter ?", "Une photo", ["Un CV", "Une lettre"], "« N'apportez pas votre CV. Apportez seulement une photo. »"],
        ["Où est l'entrée du restaurant ?", "Derrière le théâtre", ["Dans le théâtre", "En face du théâtre"], "« Notre entrée est derrière le théâtre. »"],
        ["Vous ne pouvez pas venir. Que faites-vous ?", "J'écris à Karim", ["J'appelle Karim", "Je passe au restaurant"], "« Envoyez-moi un courriel, parce que je n'entends jamais mon téléphone. »"],
      ] },
    { dan: "Exercice trois. Vous écoutez cette émission à la radio.",
      phan: [[
        ["onyx", "Bonjour à tous ! Notre invitée, Brigitte, répare des téléphones dans un vieux bus. Brigitte, pourquoi un bus ?"],
        ["nova", "Parce que, dans les villages, il n'y a pas de magasin. Alors, c'est moi qui vais chez les gens !"],
        ["onyx", "Quel était votre métier, avant ?"],
        ["nova", "J'étais comptable. Je gagnais bien ma vie, mais je m'ennuyais tellement que je comptais les oiseaux par la fenêtre !"],
        ["onyx", "Qui vous a appris à réparer ?"],
        ["nova", "Ma fille ! Elle a quinze ans et elle est très douée. Au début, j'ai cassé trois téléphones. C'étaient les miens, heureusement !"],
        ["onyx", "Et c'est cher ?"],
        ["nova", "Non, je ne demande que dix euros. Et ceux qui n'ont pas d'argent me donnent des légumes ou un gâteau."],
        ["onyx", "Quels sont vos projets ?"],
        ["nova", "L'été prochain, je montrerai à des jeunes comment réparer leur console. Si nous sommes trop nombreux pour le bus, nous travaillerons dehors !"],
      ]],
      cau: [
        ["Pourquoi Brigitte travaille-t-elle dans un bus ?", "Pour aller chez les gens", ["Pour payer moins cher", "Pour visiter la région"], "« C'est moi qui vais chez les gens ! »"],
        ["Dans son ancien métier, Brigitte :", "s'ennuyait", ["gagnait peu d'argent", "était débordée"], "« Je gagnais bien ma vie, mais je m'ennuyais. »"],
        ["Qui a aidé Brigitte à apprendre ?", "Sa fille", ["Un ancien collègue", "Un professeur"], "« Qui vous a appris à réparer ? Ma fille ! »"],
        ["Au début, Brigitte a cassé :", "ses téléphones", ["ceux de sa fille", "ceux de ses clients"], "« C'étaient les miens » : les miens là điện thoại của chính cô ấy."],
        ["Quand on n'a pas d'argent, on peut :", "donner quelque chose à manger", ["payer le mois suivant", "aider Brigitte"], "« Ceux qui n'ont pas d'argent me donnent des légumes ou un gâteau. »"],
        ["L'été prochain, Brigitte veut :", "apprendre à des jeunes à réparer", ["acheter un deuxième bus", "vendre des consoles"], "« Je montrerai à des jeunes comment réparer leur console. »"],
      ] },
  ],
  JR: [
    { dan: "Exercice un. Vous écoutez trois annonces dans des lieux publics.",
      phan: [
        [["coral", "Votre attention, s'il vous plaît. Madame Morel, la professeure d'histoire, est absente aujourd'hui. Les élèves de quatrième iront en salle de permanence, avec le surveillant. Le contrôle est reporté à vendredi. Vous avez donc trois jours pour réviser !"]],
        [["ash", "Bienvenue au festival du manga ! À quinze heures, un dessinateur japonais vous montrera comment dessiner un héros. Prenez un crayon, nous vous donnerons le papier. Vous cherchez des BD d'occasion ? Montez au premier étage. Et n'oubliez pas : il est interdit de filmer. Amusez-vous bien !"]],
        [["nova", "Bonjour à tous et merci d'être là ! Ce matin, nous allons ramasser les déchets de la plage. Mettez le plastique dans les sacs jaunes et le verre dans les sacs verts. Gardez toujours vos gants ! À midi, l'équipe qui a le sac le plus lourd gagnera un goûter."]],
      ],
      cau: [
        ["Annonce 1. Aujourd'hui, qui n'est pas au collège ?", "Une professeure", ["Un surveillant", "Les élèves de quatrième"], "« Madame Morel, la professeure d'histoire, est absente. »"],
        ["Annonce 1. Vendredi, les élèves :", "auront un contrôle", ["iront en permanence", "n'auront pas cours"], "« Le contrôle est reporté à vendredi. » Phòng tự học là hôm nay."],
        ["Annonce 2. À quinze heures, on peut :", "apprendre à dessiner", ["regarder un film", "rencontrer un acteur"], "« Un dessinateur vous montrera comment dessiner un héros. »"],
        ["Annonce 2. Qu'est-ce qu'on trouve au premier étage ?", "Des BD", ["Des crayons", "Du papier"], "« Vous cherchez des BD d'occasion ? Montez au premier étage. »"],
        ["Annonce 3. Où faut-il mettre une bouteille en plastique ?", "Dans un sac jaune", ["Dans un sac vert", "Dans la poubelle de la plage"], "« Mettez le plastique dans les sacs jaunes. »"],
        ["Annonce 3. Quelle équipe va gagner ?", "Celle qui ramasse le plus", ["Celle qui finit la première", "Celle qui est la plus nombreuse"], "« L'équipe qui a le sac le plus lourd. »"],
      ] },
    { dan: "Exercice deux. Vous écoutez ce message sur votre répondeur téléphonique.",
      phan: [[
        ["shimmer", "Salut, c'est Lucie ! J'ai un problème pour notre exposé sur les abeilles. Ma tablette est tombée en panne et je n'ai plus nos photos ! Est-ce que tu peux m'envoyer les tiennes ce soir ?"],
        ["shimmer", "J'ai déjà écrit la partie sur les fleurs. Toi, tu fais l'affiche, d'accord ? N'écris pas trop petit, la prof déteste ça ! Demain, on répétera chez moi, après les cours. Viens à pied, parce que le bus ne passe plus, à cause des travaux. Si on a une bonne note, je t'offrirai une glace ! Bisous !"],
      ]],
      cau: [
        ["Quel est le problème de Lucie ?", "Elle n'a plus les photos", ["Elle n'aime pas le sujet", "Elle est malade"], "« Ma tablette est tombée en panne et je n'ai plus nos photos ! »"],
        ["Ce soir, vous devez :", "envoyer vos photos", ["réparer la tablette", "écrire un texte sur les fleurs"], "« Est-ce que tu peux m'envoyer les tiennes ce soir ? » Les tiennes là ảnh của bạn."],
        ["Qu'est-ce que vous devez préparer ?", "L'affiche", ["La partie sur les fleurs", "Le goûter"], "« Toi, tu fais l'affiche. » Phần về hoa thì Lucie đã viết."],
        ["Qu'est-ce que la professeure n'aime pas ?", "Les textes écrits trop petit", ["Les exposés trop longs", "Les photos en couleurs"], "« N'écris pas trop petit, la prof déteste ça ! »"],
        ["Comment irez-vous chez Lucie ?", "À pied", ["En bus", "À vélo"], "« Viens à pied, parce que le bus ne passe plus. »"],
        ["Lucie vous offrira une glace si :", "vous avez une bonne note", ["vous finissez ce soir", "vous arrivez à l'heure"], "« Si on a une bonne note, je t'offrirai une glace ! »"],
      ] },
    { dan: "Exercice trois. Vous écoutez cette émission à la radio.",
      phan: [[
        ["onyx", "Bienvenue sur Radio Collège ! Adèle, tu as quatorze ans et tu as créé un jeu de société sur les animaux. Comment as-tu eu cette idée ?"],
        ["shimmer", "C'est grâce à une tempête ! Il n'y avait plus d'électricité, donc plus de console. Mon frère s'ennuyait tellement qu'il pleurait. Alors, j'ai dessiné un jeu."],
        ["onyx", "Quel est le but ?"],
        ["shimmer", "Il faut protéger des animaux qui vont disparaître. On joue ensemble : tout le monde gagne, ou tout le monde perd."],
        ["onyx", "Avec quoi l'as-tu fabriqué ?"],
        ["shimmer", "Avec de vieux cartons. Je n'ai acheté que de la colle !"],
        ["onyx", "Et au collège, tu en as parlé ?"],
        ["shimmer", "Oui ! Ma professeure de sciences l'utilise en classe. Maintenant, même ceux qui bavardent écoutent !"],
        ["onyx", "Tu vas le vendre ?"],
        ["shimmer", "Non, je préfère le partager. On peut le télécharger, c'est gratuit."],
        ["onyx", "Et plus tard, tu créeras d'autres jeux ?"],
        ["shimmer", "Peut-être, mais mon rêve, c'est de devenir vétérinaire."],
      ]],
      cau: [
        ["Pourquoi le frère d'Adèle s'ennuyait-il ?", "Il ne pouvait pas jouer à la console", ["Il était malade", "Il n'avait pas d'amis"], "« Il n'y avait plus d'électricité, donc plus de console. »"],
        ["Dans ce jeu, les joueurs :", "jouent tous ensemble", ["jouent les uns contre les autres", "dessinent des animaux"], "« On joue ensemble : tout le monde gagne, ou tout le monde perd. »"],
        ["Qu'est-ce qu'Adèle a acheté ?", "De la colle", ["Du carton", "Des crayons"], "« Je n'ai acheté que de la colle ! » Ne... que nghĩa là chỉ."],
        ["La professeure de sciences :", "fait jouer ses élèves", ["a aidé Adèle à dessiner", "trouve le jeu trop difficile"], "« Ma professeure de sciences l'utilise en classe. »"],
        ["Comment peut-on avoir le jeu ?", "On le télécharge", ["On l'achète en magasin", "On l'emprunte au collège"], "« On peut le télécharger, c'est gratuit. »"],
        ["Plus tard, Adèle voudrait :", "soigner des animaux", ["vendre des jeux", "enseigner les sciences"], "« Mon rêve, c'est de devenir vétérinaire. »"],
      ] },
  ],
  bai4: {
    dan: "Exercice quatre. Vous écoutez quatre dialogues. Associez chaque dialogue à une situation. Attention, il y a six situations, mais seulement quatre dialogues.",
    thoai: [
      [["nova", "Bonjour, j'ai un empêchement lundi. Pourrions-nous nous voir un autre jour ?"], ["ash", "Bien sûr. Seriez-vous disponible mardi, à la même heure ?"]],
      [["shimmer", "Tu viens voir une exposition avec nous dimanche ?"], ["onyx", "C'est gentil, mais je dois réviser. Une autre fois !"]],
      [["ash", "À mon avis, la fin de ce film est ridicule."], ["coral", "Ah bon ? Moi, je trouve que c'est la meilleure scène !"]],
      [["onyx", "Mon ordinateur ne s'allume plus. Tu pourrais le regarder ?"], ["shimmer", "Montre-moi. Tu as branché le chargeur ?"]],
    ],
    tinhHuong: ["Donner son avis", "Acheter un billet", "Demander de l'aide", "Reporter un rendez-vous", "Remercier un collègue", "Refuser une invitation"],
    dap: [3, 5, 0, 2],
  },
};

export const AM_THANH = { gta2kt3nghetp: kichBan("TP", KT3_NGHE), gta2kt3nghejr: kichBan("JR", KT3_NGHE) };
export const LOI_NGHE = loiNghe("gta2kt3nghe", KT3_NGHE);
