/* Phần Nghe của Kiểm tra giữa chặng 2, Giáo trình A2 (28/12/2026): lời thoại VÀ câu hỏi, cùng khuôn kt1Nghe.mjs
 * (bảng giọng và luật viết số bằng chữ ghi ở đó). Gom Chủ đề 4 đến 6. */
import { KHO_NGHE, kichBan, loiNghe } from "./kt1Nghe.mjs";
export { KHO_NGHE };

export const KT2_NGHE = {
  TP: [
    { dan: "Exercice un. Vous écoutez trois annonces dans des lieux publics.",
      phan: [
        [["coral", "Chers clients, bonjour ! Aujourd'hui, au rayon des fruits, nous vous offrons un melon pour deux melons achetés. Goûtez-les, ils sont délicieux ! Attention, la caisse numéro quatre ne prend plus les cartes. Préparez vos pièces et vos billets. Bonnes courses !"]],
        [["ash", "Mesdames, messieurs, votre attention, s'il vous plaît. Le train pour Lyon n'est pas encore arrivé. Il aura quarante minutes de retard. Il ne partira pas du quai numéro trois, mais du quai numéro six. Merci de votre patience."]],
        [["nova", "Bonjour à tous ! Ce soir, il n'y a pas de cours de musculation. Notre entraîneuse s'est tordu la cheville. À la place, essayez l'escalade, à dix-huit heures, dans la grande salle. C'est gratuit pour nos clients. N'oubliez pas vos baskets !"]],
      ],
      cau: [
        ["Annonce 1. Quel produit est en promotion ?", "Le melon", ["Le pain", "Le fromage"], "« Nous vous offrons un melon pour deux melons achetés. »"],
        ["Annonce 1. À la caisse 4, il faut payer :", "en espèces", ["par carte", "par téléphone"], "Quầy 4 không nhận thẻ: « Préparez vos pièces et vos billets. »"],
        ["Annonce 2. Quel est le problème ?", "Le train est en retard", ["Le train est annulé", "Le train est complet"], "« Il aura quarante minutes de retard. »"],
        ["Annonce 2. De quel quai part le train ?", "Du quai 6", ["Du quai 3", "Du quai 4"], "« Pas du quai numéro trois, mais du quai numéro six. » Đáp án nằm sau chữ mais."],
        ["Annonce 3. Pourquoi le cours n'a-t-il pas lieu ?", "L'entraîneuse s'est blessée", ["La salle est fermée", "Il n'y a pas assez de clients"], "« Notre entraîneuse s'est tordu la cheville. »"],
        ["Annonce 3. Ce soir, on peut faire :", "de l'escalade", ["de la musculation", "de la natation"], "« À la place, essayez l'escalade. »"],
      ] },
    { dan: "Exercice deux. Vous écoutez ce message sur votre répondeur téléphonique.",
      phan: [[
        ["nova", "Bonjour, c'est Valérie, la secrétaire du docteur Masson. Vous avez rendez-vous demain, à neuf heures, mais le docteur est malade. Il a la grippe ! Vous pourrez voir sa collègue, la docteure Klein, jeudi à onze heures."],
        ["nova", "Elle vous fera une prise de sang. Alors, ne mangez rien le matin. Vous pouvez boire de l'eau, bien sûr. Attention, nous n'avons plus la même adresse ! Le cabinet est maintenant rue des Fleurs, à côté de la pharmacie. Vous n'êtes pas libre jeudi ? Rappelez-moi avant dix-sept heures. Bonne journée !"],
      ]],
      cau: [
        ["Qui téléphone ?", "Une secrétaire", ["Une pharmacienne", "Une docteure"], "« C'est Valérie, la secrétaire du docteur Masson. »"],
        ["Pourquoi le rendez-vous change-t-il ?", "Le docteur est malade", ["Le docteur est en vacances", "Le cabinet est en travaux"], "« Il a la grippe ! »"],
        ["Quand est le nouveau rendez-vous ?", "Jeudi à 11 h", ["Demain à 9 h", "Jeudi à 17 h"], "9 giờ mai là hẹn cũ, 17 giờ là hạn gọi lại."],
        ["Avant le rendez-vous, il ne faut pas :", "manger", ["boire", "dormir"], "« Ne mangez rien le matin. » Nước thì được uống."],
        ["Où est le cabinet maintenant ?", "Près d'une pharmacie", ["Près d'un marché aux fleurs", "Près de l'hôpital"], "« Rue des Fleurs, à côté de la pharmacie. » Fleurs chỉ là tên phố."],
        ["Pourquoi devez-vous rappeler Valérie ?", "Pour changer de jour", ["Pour donner votre adresse", "Pour avoir une ordonnance"], "« Vous n'êtes pas libre jeudi ? Rappelez-moi. »"],
      ] },
    { dan: "Exercice trois. Vous écoutez cette émission à la radio.",
      phan: [[
        ["onyx", "Bonjour à tous ! Notre invitée s'appelle Sonia. Sonia, vous voyagez à vélo et vous cuisinez chez les gens. Pourquoi ?"],
        ["nova", "Avant, j'étais cuisinière dans un grand hôtel. Je ne voyais jamais les clients, et c'était triste ! Un matin, j'ai pris mon vélo et je suis partie."],
        ["onyx", "Et comment ça se passe ?"],
        ["nova", "C'est simple. Les gens me donnent un lit pour la nuit, et moi, je leur prépare le dîner. Je n'achète presque rien : j'utilise les restes du frigo."],
        ["onyx", "Vous avez eu des problèmes ?"],
        ["nova", "Oui, en Bretagne. Je suis tombée et je me suis cassé le poignet. Je ne pouvais plus couper les légumes ! Alors, les enfants de la maison ont cuisiné pour moi."],
        ["onyx", "Quel est votre meilleur souvenir ?"],
        ["nova", "Une soupe à l'oignon, chez un vieux monsieur. Il en a repris trois fois !"],
        ["onyx", "Et après, qu'est-ce que vous ferez ?"],
        ["nova", "En septembre, j'irai en Italie. Et quand je rentrerai, j'écrirai un livre de recettes."],
      ]],
      cau: [
        ["Avant, Sonia travaillait dans :", "un hôtel", ["un magasin de vélos", "une école"], "« J'étais cuisinière dans un grand hôtel. »"],
        ["Pourquoi Sonia était-elle triste ?", "Elle ne rencontrait pas les clients", ["Elle gagnait peu d'argent", "Elle n'aimait plus cuisiner"], "« Je ne voyais jamais les clients. »"],
        ["Pour dormir chez les gens, Sonia :", "fait la cuisine", ["paie la chambre", "répare les vélos"], "« Les gens me donnent un lit, et moi, je leur prépare le dîner. »"],
        ["Qu'est-ce qui est arrivé en Bretagne ?", "Elle a eu un accident", ["Elle a perdu son vélo", "Elle a eu la grippe"], "« Je suis tombée et je me suis cassé le poignet. »"],
        ["Le vieux monsieur :", "a adoré la soupe", ["a préparé la soupe", "n'a pas fini la soupe"], "« Il en a repris trois fois ! »"],
        ["Après son voyage, Sonia veut :", "écrire un livre", ["ouvrir un restaurant", "habiter en Italie"], "« Quand je rentrerai, j'écrirai un livre de recettes. » Ý là chặng tới của chuyến đi."],
      ] },
  ],
  JR: [
    { dan: "Exercice un. Vous écoutez trois annonces dans des lieux publics.",
      phan: [
        [["coral", "Bonjour à tous ! Aujourd'hui, à la cantine, il n'y a plus de frites. À la place, vous aurez du riz ou des légumes. Les élèves de cinquième mangeront à midi et demi, et les autres à midi. N'oubliez pas de rendre vos plateaux. Bon appétit !"]],
        [["ash", "Votre attention, s'il vous plaît ! Bienvenue au château. La visite guidée commence dans dix minutes, devant la grande tour. Restez ensemble et ne touchez pas les meubles. Il est interdit de manger dans les salles. Pour votre pique-nique, allez dans le jardin."]],
        [["nova", "Bienvenue au tournoi de badminton ! Le premier match commence à dix heures, sur le terrain numéro deux. Vous n'avez pas de raquette ? Nous en prêtons à l'accueil. Et l'infirmière est à côté des vestiaires. Bon match à tous !"]],
      ],
      cau: [
        ["Annonce 1. Aujourd'hui, on ne peut pas manger :", "de frites", ["de riz", "de légumes"], "« Il n'y a plus de frites. »"],
        ["Annonce 1. À quelle heure mangent les élèves de cinquième ?", "À 12 h 30", ["À 12 h", "À 13 h 30"], "« Les élèves de cinquième mangeront à midi et demi. »"],
        ["Annonce 2. Où commence la visite ?", "Devant la tour", ["Dans le jardin", "Dans une salle"], "« Devant la grande tour. » Vườn là chỗ ăn."],
        ["Annonce 2. Dans le jardin, on peut :", "manger", ["toucher les meubles", "acheter un guide"], "« Pour votre pique-nique, allez dans le jardin. »"],
        ["Annonce 3. À l'accueil, on peut emprunter :", "une raquette", ["des baskets", "un ballon"], "« Nous en prêtons à l'accueil » : en thay cho raquettes."],
        ["Annonce 3. Où est l'infirmière ?", "Près des vestiaires", ["Près de l'accueil", "Sur le terrain 2"], "« L'infirmière est à côté des vestiaires. »"],
      ] },
    { dan: "Exercice deux. Vous écoutez ce message sur votre répondeur téléphonique.",
      phan: [[
        ["shimmer", "Salut, c'est Manon ! Je suis à l'infirmerie. Ce n'est pas grave : pendant le match, j'ai reçu le ballon sur la tête. Je ne saigne pas, mais j'ai une belle bosse ! Et en plus, on a perdu trois à zéro."],
        ["shimmer", "Demain, je n'irai pas à l'entraînement. Tu peux le dire à l'entraîneuse ? Moi, je n'ai pas son numéro. Et samedi soir, viens chez moi ! Mon père fera des crêpes. Apporte de la confiture, s'il te plaît, on n'en a plus. Je t'attends à dix-neuf heures. Bisous !"],
      ]],
      cau: [
        ["Où est Manon ?", "À l'infirmerie", ["À la maison", "Sur le terrain"], "« Je suis à l'infirmerie. »"],
        ["Qu'est-ce qui est arrivé à Manon ?", "Elle a reçu un ballon", ["Elle est tombée dans l'escalier", "Elle s'est disputée"], "« J'ai reçu le ballon sur la tête. »"],
        ["Demain, Manon :", "ne fera pas de sport", ["ira chez le médecin", "jouera un autre match"], "« Demain, je n'irai pas à l'entraînement. »"],
        ["À qui devez-vous parler ?", "À l'entraîneuse", ["À l'infirmière", "Au père de Manon"], "« Tu peux le dire à l'entraîneuse ? »"],
        ["Samedi soir, Manon vous propose :", "un repas", ["un match", "un film"], "« Mon père fera des crêpes. »"],
        ["Qu'est-ce que vous devez apporter ?", "De la confiture", ["Des crêpes", "Des boissons"], "« Apporte de la confiture, on n'en a plus. »"],
      ] },
    { dan: "Exercice trois. Vous écoutez cette émission à la radio.",
      phan: [[
        ["onyx", "Bienvenue sur Radio Collège ! Notre invitée, Zoé, a treize ans. Zoé, tu as passé six mois sur un bateau avec ta famille. Où êtes-vous allés ?"],
        ["shimmer", "D'abord au Portugal, puis au Maroc et au Sénégal. J'ai préféré le Sénégal, parce que les gens y sont très gentils."],
        ["onyx", "Et l'école ?"],
        ["shimmer", "Mes parents étaient mes professeurs ! J'avais cours le matin. L'après-midi, je pêchais avec mon petit frère."],
        ["onyx", "Alors, vous mangiez beaucoup de poisson ?"],
        ["shimmer", "Tous les jours ! Maintenant, je n'en mange plus jamais."],
        ["onyx", "Tu as été malade ?"],
        ["shimmer", "Oui, les trois premiers jours. J'avais mal au cœur et je restais au lit. Après, c'était fini !"],
        ["onyx", "Et tes amies ?"],
        ["shimmer", "Elles me manquaient beaucoup. Je leur envoyais une carte postale de chaque pays."],
        ["onyx", "Vous repartirez un jour ?"],
        ["shimmer", "Oui, dans deux ans, mais à vélo ! Mon frère est très content : il déteste la mer."],
      ]],
      cau: [
        ["Combien de temps a duré le voyage ?", "Six mois", ["Trois mois", "Deux ans"], "« Tu as passé six mois sur un bateau. » Hai năm nữa là chuyến sau."],
        ["Pourquoi Zoé a-t-elle préféré le Sénégal ?", "Les gens sont gentils", ["Il y fait très beau", "On y mange bien"], "« Parce que les gens y sont très gentils. »"],
        ["Sur le bateau, le matin, Zoé :", "travaillait avec ses parents", ["pêchait avec son frère", "se levait très tard"], "« J'avais cours le matin. » Câu cá là việc buổi chiều."],
        ["Aujourd'hui, Zoé ne veut plus :", "manger de poisson", ["partir en voyage", "aller à l'école"], "« Je n'en mange plus jamais. »"],
        ["Qu'est-ce que Zoé envoyait à ses amies ?", "Des cartes postales", ["Des vidéos", "Des cadeaux"], "« Je leur envoyais une carte postale de chaque pays. »"],
        ["Comment la famille voyagera-t-elle la prochaine fois ?", "À vélo", ["En bateau", "En train"], "« Oui, dans deux ans, mais à vélo ! »"],
      ] },
  ],
  bai4: {
    dan: "Exercice quatre. Vous écoutez quatre dialogues. Associez chaque dialogue à une situation. Attention, il y a six situations, mais seulement quatre dialogues.",
    thoai: [
      [["nova", "Bonjour, cette robe est trop petite pour moi. Vous l'avez en quarante ?"], ["ash", "Oui, la voilà. Vous avez votre ticket de caisse ?"]],
      [["shimmer", "Tu tousses encore ? Tu devrais aller voir un médecin."], ["onyx", "Tu as raison. Je l'appellerai demain matin."]],
      [["ash", "Il vous reste une chambre double pour samedi ?"], ["coral", "Oui, monsieur, avec vue sur la mer. À quel nom ?"]],
      [["onyx", "Tu as marqué deux buts ! C'était un match magnifique !"], ["shimmer", "Merci ! Je suis tellement contente !"]],
    ],
    tinhHuong: ["Réserver un hôtel", "Commander un repas", "Donner un conseil", "Féliciter quelqu'un", "S'excuser d'un retard", "Échanger un vêtement"],
    dap: [5, 2, 0, 3],
  },
};

export const AM_THANH = { gta2kt2nghetp: kichBan("TP", KT2_NGHE), gta2kt2nghejr: kichBan("JR", KT2_NGHE) };
export const LOI_NGHE = loiNghe("gta2kt2nghe", KT2_NGHE);
