/* Kiểm tra giữa chặng 2, Giáo trình A2 (28/12/2026): bốn kỹ năng, hai bản TP và JR, gom Chủ đề 4 đến 6.
 * Khuôn đề (thời gian, lời dặn, số câu) nằm ở deKiemTra trong kt1.mjs; ở đây chỉ có nội dung.
 * Chỉ dùng kiến thức đã học tới Chủ đề 6 (chưa có celui, si + futur, tellement que). */
import { deKiemTra, thu } from "./kt1.mjs";
import { KT2_NGHE, LOI_NGHE } from "./kt2Nghe.mjs";

const RAO = {
  TP: { docs: [
    "Cours de cuisine : apprenez à préparer un menu de fête en trois heures. Samedi, de 9 h à 12 h. 35 €.",
    "Je vends une tente pour quatre personnes et deux sacs à dos. Utilisés une seule fois. 90 € le tout.",
    "Restaurant Le Jardin : tous nos plats sont sans viande et sans poisson. Fermé le dimanche.",
    "Pharmacie de la Gare : ouverte toute la nuit, même les jours de fête.",
    "Je vais de Lille à Paris en voiture, tous les vendredis, à 18 h. Deux places libres. 10 €.",
    "Club de marche pour les plus de 60 ans : sorties faciles en forêt, le mardi matin.",
  ], nguoi: [
    "Viviane a de la fièvre et il est deux heures du matin.", "Marc est végétarien et il veut dîner dehors samedi.", "Lan part camper avec son mari et ses deux enfants.", "Ahmed veut voir ses amis à Paris ce week-end, mais les trains sont complets.",
    "Colette vient de prendre sa retraite et elle veut bouger un peu.", "Duy reçoit dix personnes à Noël, mais il ne sait pas cuisiner.", "Sofia cherche un restaurant ouvert le dimanche.", "Éric a vingt ans et il cherche une équipe de football.",
  ], dap: [5, 2, 1, 0, 3, 4] },
  JR: { docs: [
    "Atelier crêpes pour les 11 à 14 ans, mercredi, à 14 h. À la fin, vous mangerez tout ! 5 €.",
    "Je vends des baskets de course, pointure 39, jamais portées. 25 €.",
    "Samedi matin, venez essayer notre mur d'escalade ! C'est gratuit et nous prêtons les chaussures.",
    "Trouvées dans le car de la sortie scolaire : une gourde verte et une casquette. Demandez à l'accueil.",
    "Week-end à la ferme, pour les 10 à 14 ans : dormez sous la tente et donnez à manger aux animaux.",
    "Le club de natation cherche des nageurs de 12 ou 13 ans pour un tournoi. Entraînement le soir.",
  ], nguoi: [
    "Nina a perdu ses affaires pendant la visite du château.", "Rayan a douze ans, il nage très bien et il adore gagner.", "Chi aime les desserts et elle est libre le mercredi.", "Paul voudrait essayer un nouveau sport, mais il n'a pas d'argent.",
    "Mia adore les vaches et elle n'a jamais fait de camping.", "Bách court beaucoup et ses chaussures sont trop petites.", "Enzo cherche un cours de natation le matin.", "Jade veut acheter une tente.",
  ], dap: [2, 5, 3, 0, 4, 1] },
};
const THU = {
  TP: thu("Objet : Nos vacances en Corse", "Elsa", "Nam", "Cher Nam,",
    "Nous sommes en Corse depuis une semaine ! Le voyage a mal commencé : notre train avait deux heures de retard et nous avons raté le bateau. Nous avons dormi dans un petit hôtel près du port et nous sommes partis le lendemain.",
    "Ici, nous louons une maison à cinq minutes de la plage. Il fait très chaud, alors nous marchons le matin et nous nous reposons l'après-midi. Le soir, je vais au marché. J'y achète des tomates, du fromage et des fruits. J'en mange trop !",
    "Mercredi, Hugo a glissé sur le sentier et il s'est tordu la cheville. Le médecin lui a donné une pommade et il lui a conseillé de rester assis pendant trois jours. Alors, c'est moi qui fais la cuisine. À la maison, c'est toujours lui !",
    "Nous rentrerons à Lyon dimanche soir. Quand tu viendras chez nous, je te préparerai une soupe corse : une voisine m'a donné sa recette. Est-ce que tu as encore ma grande valise ? Je la cherche partout et j'en aurai besoin en août.", "Bises,<br />Elsa"),
  JR: thu("Objet : Quelle semaine !", "Nolan", "Vy", "Salut Vy,",
    "Je suis au lit ! Lundi, nous sommes allés au château avec la classe. Il pleuvait. J'ai voulu prendre une photo, j'ai glissé dans l'escalier et je me suis cassé le bras gauche. Les pompiers sont venus me chercher et toute la classe m'a applaudi. J'étais tout rouge !",
    "À l'hôpital, l'infirmière était très drôle. Elle m'a dit : « Pas de sport pendant six semaines ! » C'est dommage, parce que mon équipe a un match important samedi. J'irai au gymnase, mais seulement pour regarder.",
    "À la maison, tout le monde s'occupe de moi. Ma sœur me coupe ma viande et mon père me fait des gâteaux. J'en ai mangé cinq hier ! Mais j'écris de la main gauche, alors je ne peux pas faire mes devoirs. C'est ma sœur qui écrit ce message pour moi.",
    "En avril, nous irons à Marseille, chez mon oncle. Il a un bateau, et il y a une place pour toi ! Est-ce que tes parents seront d'accord ? Demande-leur vite !", "À bientôt,<br />Nolan"),
};
const QUY_DINH = {
  TP: "<p><strong>Sirop Calmatou : comment l'utiliser</strong></p><p><strong>Pour qui ?</strong> Ce sirop est pour les adultes et pour les enfants de plus de six ans. Vous prenez d'autres médicaments ? Parlez-en à votre médecin.</p><p><strong>Combien ?</strong> Adultes : deux cuillères à café, trois fois par jour. Enfants : une cuillère à café, matin et soir.</p><p><strong>Quand ?</strong> Prenez-le après les repas, jamais à jeun. Ne buvez pas d'alcool pendant le traitement.</p><p><strong>Les effets secondaires.</strong> Ce sirop peut vous donner envie de dormir : ne conduisez pas après. Vous avez des boutons ? Arrêtez le sirop et appelez votre médecin.</p><p><strong>Combien de temps ?</strong> Ne le prenez pas plus de cinq jours. Vous toussez encore ? Allez voir un médecin.</p><p><strong>Où le garder ?</strong> Au réfrigérateur, pendant quinze jours. Ensuite, ne le jetez pas : rapportez-le à la pharmacie.</p>",
  JR: "<p><strong>Semaine à la montagne : les informations importantes</strong></p><p><strong>Le départ.</strong> Rendez-vous lundi, à 7 h 15, devant le collège. Le car partira à 7 h 30 et il n'attendra personne !</p><p><strong>Les repas.</strong> Pour lundi midi, apportez un pique-nique et une gourde. Les autres jours, nous mangerons à l'hôtel.</p><p><strong>La valise.</strong> Prenez des bottes, des vêtements chauds et un maillot de bain : il y a une piscine ! N'apportez pas de skis, nous les louerons là-bas.</p><p><strong>La santé.</strong> Vous avez une allergie ? Vos parents doivent nous prévenir. Donnez vos médicaments à l'infirmière, ne les gardez pas dans votre chambre.</p><p><strong>Le téléphone.</strong> Vous pourrez l'utiliser de 18 h à 19 h, pour appeler vos parents.</p><p><strong>L'argent de poche.</strong> Vingt euros maximum. Jeudi, vous pourrez acheter des souvenirs au village.</p>",
};
const BAO = "<p><strong>Le camion qui fait du bien</strong></p><p>Dans les montagnes d'Ardèche, beaucoup de villages n'ont plus de médecin. Alors, depuis deux ans, c'est le médecin qui vient ! Du lundi au jeudi, Claire Vidal voyage dans un grand camion blanc. À l'intérieur, il y a une salle d'attente, un lit et même une petite cuisine.</p><p>Pourquoi une cuisine ? « Je conseille à mes patients de manger mieux, mais ils me répondent : c'est trop cher, c'est trop long ! » explique-t-elle. Alors, son ami Rémi, un ancien cuisinier, les attend avec une soupe. Il leur montre des recettes faciles, avec les légumes du village. Tout le monde goûte, et c'est gratuit.</p><p>Au début, certains habitants venaient seulement pour manger ! « Moi, je n'allais jamais chez le médecin, raconte Georges, quatre-vingts ans. Je suis venu pour la soupe, et Claire a pris ma tension. Elle n'était pas bonne du tout ! Aujourd'hui, je marche une heure par jour. »</p><p>L'année prochaine, un deuxième camion partira sur les routes, avec un dentiste. Claire est contente, mais elle cherche encore un chauffeur : « Moi, je conduis très mal dans la neige ! »</p>";

const CAU_DOC = {
  TP: (q) => [
    q("Document 2. Pourquoi Elsa et Hugo ont-ils dormi à l'hôtel ?", "Ils ont raté leur bateau", ["Ils ont perdu leurs billets", "Leur maison n'était pas libre"], "« Notre train avait deux heures de retard et nous avons raté le bateau. »"),
    q("Document 2. Où est la maison ?", "Près de la plage", ["Près du port", "Dans la forêt"], "« À cinq minutes de la plage. » Gần cảng là khách sạn đêm đầu."),
    q("Document 2. Le matin, Elsa et Hugo :", "marchent", ["se reposent", "vont au marché"], "« Nous marchons le matin et nous nous reposons l'après-midi. » Chợ thì đi buổi tối."),
    q("Document 2. Qu'est-ce que le médecin a dit à Hugo ?", "De ne pas marcher", ["De prendre un sirop", "De rentrer à Lyon"], "« Il lui a conseillé de rester assis pendant trois jours. »"),
    q("Document 2. D'habitude, qui fait la cuisine ?", "Hugo", ["Elsa", "Une voisine"], "« À la maison, c'est toujours lui ! » Elsa chỉ nấu vì Hugo đang đau chân."),
    q("Document 2. Qu'est-ce qu'Elsa cherche ?", "Une valise", ["Une recette", "Une pommade"], "« Est-ce que tu as encore ma grande valise ? Je la cherche partout. »"),
    q("Document 3. Qui ne peut pas prendre ce sirop ?", "Un enfant de quatre ans", ["Un enfant de dix ans", "Un adulte de trente ans"], "« Pour les enfants de plus de six ans. »"),
    q("Document 3. Votre fils a huit ans. Combien de cuillères prend-il par jour ?", "Deux", ["Une", "Six"], "Một thìa buổi sáng, một thìa buổi tối. Sáu thìa là của người lớn."),
    q("Document 3. Quand prenez-vous ce sirop ?", "Après le repas", ["Avant le repas", "La nuit"], "« Prenez-le après les repas, jamais à jeun. »"),
    q("Document 3. Après le sirop, il ne faut pas :", "conduire", ["manger", "dormir"], "« Ce sirop peut vous donner envie de dormir : ne conduisez pas après. »"),
    q("Document 3. Après cinq jours, vous toussez toujours. Que faites-vous ?", "Je vais chez le médecin", ["Je prends plus de sirop", "Je retourne à la pharmacie"], "« Vous toussez encore ? Allez voir un médecin. »"),
    q("Document 3. Où gardez-vous le sirop ?", "Dans le frigo", ["Dans la salle de bains", "Dans votre sac"], "« Au réfrigérateur, pendant quinze jours. »"),
  ],
  JR: (q) => [
    q("Document 2. Où Nolan s'est-il blessé ?", "Au château", ["Au gymnase", "À la maison"], "« Nous sommes allés au château. J'ai glissé dans l'escalier. »"),
    q("Document 2. Qu'est-ce que Nolan voulait faire quand il est tombé ?", "Une photo", ["Un dessin", "Un cadeau"], "« J'ai voulu prendre une photo, j'ai glissé. »"),
    q("Document 2. Samedi, Nolan :", "regardera un match", ["jouera un match", "restera au lit"], "« J'irai au gymnase, mais seulement pour regarder. »"),
    q("Document 2. Que fait la sœur de Nolan ?", "Elle l'aide à manger", ["Elle fait ses devoirs", "Elle prépare des gâteaux"], "« Ma sœur me coupe ma viande. » Bánh là bố làm."),
    q("Document 2. Pourquoi Nolan ne fait-il pas ses devoirs ?", "Il ne peut pas écrire", ["Il n'en a pas", "Il est trop fatigué"], "Nolan gãy tay trái mà lại viết bằng tay trái."),
    q("Document 2. Qu'est-ce que Nolan propose à Vy ?", "Un voyage", ["Un match", "Une visite à l'hôpital"], "« Nous irons à Marseille, et il y a une place pour toi ! »"),
    q("Document 3. À quelle heure devez-vous être devant le collège ?", "À 7 h 15", ["À 7 h 30", "À 8 h"], "« Rendez-vous lundi, à 7 h 15. » 7 giờ 30 là giờ xe chạy."),
    q("Document 3. Qu'est-ce que vous mangez lundi midi ?", "Votre pique-nique", ["Un repas à l'hôtel", "Un repas à la cantine"], "« Pour lundi midi, apportez un pique-nique. »"),
    q("Document 3. Vous ne devez pas apporter :", "vos skis", ["vos bottes", "votre maillot de bain"], "« N'apportez pas de skis, nous les louerons là-bas. »"),
    q("Document 3. Vous prenez un médicament. Que faites-vous ?", "Je le donne à l'infirmière", ["Je le garde dans ma chambre", "Je le laisse à la maison"], "« Donnez vos médicaments à l'infirmière. »"),
    q("Document 3. Quand pouvez-vous téléphoner à vos parents ?", "À 18 h 30", ["À 19 h 30", "À midi"], "« De 18 h à 19 h. »"),
    q("Document 3. Que pouvez-vous faire jeudi ?", "Acheter un souvenir", ["Rentrer à la maison", "Louer des skis"], "« Jeudi, vous pourrez acheter des souvenirs. »"),
  ],
};
const CAU_BAO = (q) => [
  q("Document 4. Cet article parle :", "d'un médecin qui voyage", ["d'un restaurant de montagne", "d'un nouvel hôpital"], "Cả bài kể về bác sĩ Claire đi khám bằng xe tải."),
  q("Document 4. Claire travaille dans le camion :", "quatre jours par semaine", ["tous les jours de la semaine", "deux jours par semaine"], "« Du lundi au jeudi. » Hai năm là thời gian Claire đã làm việc này."),
  q("Document 4. Pourquoi les patients mangent-ils mal ?", "Bien manger coûte cher", ["Ils n'ont pas de cuisine", "Ils n'aiment pas les légumes"], "« Ils me répondent : c'est trop cher, c'est trop long ! »"),
  q("Document 4. Que fait Rémi ?", "Il montre des recettes", ["Il conduit le camion", "Il vend des légumes"], "« Il leur montre des recettes faciles. »"),
  q("Document 4. La première fois, Georges est venu :", "pour la soupe", ["pour sa tension", "pour un médicament"], "« Je suis venu pour la soupe, et Claire a pris ma tension. »"),
  q("Document 4. Vrai ou faux ? Aujourd'hui, Georges marche tous les jours.", "Vrai", ["Faux"], "« Je marche une heure par jour. »"),
  q("Document 4. Vrai ou faux ? Claire aime conduire quand il neige.", "Faux", ["Vrai"], "« Je conduis très mal dans la neige ! »"),
];

const VIET = {
  TP: [
    ["Exercice 1. Vous rentrez de voyage. Vous écrivez à un ami français. Vous racontez un problème pendant le voyage et vous dites ce que vous avez aimé. (60 mots minimum)",
      "Salut Antoine ! Je suis rentrée de Hội An hier. Le voyage a mal commencé : mon train avait trois heures de retard et j'ai perdu mon sac à dos à la gare. Heureusement, un employé l'a retrouvé ! Ensuite, tout s'est bien passé. Il faisait beau, j'ai loué un vélo et j'ai vu de belles rizières. J'ai surtout aimé la cuisine, j'en ai trop mangé ! Et toi, où est-ce que tu iras cet été ? Bises, Thảo"],
    ["Exercice 2. Vous recevez ce message : « Bonjour ! Samedi, nous faisons une randonnée et un pique-nique au lac. Vous venez avec nous ? Départ à 8 h. Sylvie, du bureau ». Vous répondez à Sylvie. Vous la remerciez, vous refusez, vous expliquez pourquoi et vous proposez autre chose. (60 mots minimum)",
      "Bonjour Sylvie, Merci beaucoup pour votre invitation, c'est très gentil ! Malheureusement, je ne peux pas venir samedi. Je suis tombé dans l'escalier mardi et je me suis tordu la cheville. Le médecin m'a conseillé de me reposer pendant deux semaines. C'est dommage, parce que j'adore les pique-niques ! Est-ce que vous êtes libre le vendredi suivant ? Venez dîner chez moi, je vous préparerai un bon plat vietnamien. Bonne randonnée ! Phúc"],
  ],
  JR: [
    ["Exercice 1. Tu as joué un match ou participé à un tournoi. Tu écris à ton amie française. Tu racontes la journée et tu dis ce que tu as ressenti. (60 mots minimum)",
      "Salut Zoé ! Dimanche, j'ai joué mon premier match de badminton. Le matin, j'avais mal au ventre parce que j'avais peur ! Mon adversaire était plus grand que moi et, au début, il gagnait. Mais mon entraîneur m'a dit : « Respire et amuse-toi ! » Alors, j'ai mieux joué et j'ai gagné. J'étais très fier ! Après, toute l'équipe a mangé une glace. Le prochain match sera en mai. Et toi, tu fais du sport ? À bientôt, Minh"],
    ["Exercice 2. Tu reçois ce message : « Coucou ! Mercredi, je prépare un goûter pour l'anniversaire de Léo. Tu peux m'aider ? Qu'est-ce qu'on fait à manger ? Camille ». Tu réponds à Camille. Tu acceptes, tu proposes quelque chose à manger, tu dis ce qu'il faut acheter et tu poses une question. (60 mots minimum)",
      "Salut Camille ! C'est une super idée ! Bien sûr, je t'aiderai mercredi. On peut faire un gâteau au chocolat, parce que Léo adore ça. C'est facile, ma mère m'a donné sa recette. Il faut acheter deux tablettes de chocolat, du beurre et six œufs. J'ai déjà de la farine et du sucre, je les apporterai. À quelle heure est-ce que je dois venir ? Et n'en parle pas à Léo, c'est une surprise ! Bises, Ngọc"],
  ],
};
const NOI = {
  TP: [
    ["Partie 1. Présentez-vous : votre nom, votre âge, votre ville, votre travail ou vos études, vos loisirs.", "Bonjour. Je m'appelle Phạm Thu Hà, j'ai trente et un ans et j'habite à Cần Thơ. Je travaille dans une pharmacie. J'aime mon métier parce que je parle avec beaucoup de gens. Pendant mon temps libre, je nage et je lis."],
    ["Partie 1. Qu'est-ce que vous mangez d'habitude ? Qui fait la cuisine chez vous ?", "Le matin, je mange une soupe. À midi, je déjeune avec mes collègues. Le soir, c'est mon mari qui fait la cuisine, parce qu'il cuisine mieux que moi. Nous mangeons beaucoup de légumes et peu de viande."],
    ["Partie 1. Qu'est-ce que vous faites pour être en forme ?", "Je fais du badminton deux fois par semaine et je vais au travail à vélo. J'évite les boissons sucrées et je me couche avant onze heures."],
    ["Partie 2. Parlez d'un voyage que vous ferez bientôt. Où irez-vous ? Avec qui ? Qu'est-ce que vous y ferez ?", "Je vais vous parler de mon prochain voyage. En avril, j'irai à Đà Lạt avec deux amies. Nous partirons en car, le soir, et nous arriverons le matin. Nous resterons quatre jours dans une petite auberge près du lac. Le premier jour, nous louerons des vélos et nous visiterons le marché. Ensuite, nous marcherons dans la forêt, parce que les paysages y sont magnifiques. Là-bas, il fait plus frais que chez nous, alors je prendrai un pull. J'achèterai aussi des fraises pour ma mère : elle les adore ! Dès que je rentrerai, je les lui apporterai. Voilà, j'ai terminé."],
    ["Partie 2. Parlez d'un plat que vous aimez. Qu'est-ce qu'il y a dedans ? Comment est-ce qu'on le prépare ? Quand le mangez-vous ?", "Je vais vous parler du bún chả. C'est un plat de Hanoï et j'en mange une fois par semaine. Il faut de la viande de porc, des nouilles de riz, de la salade et une sauce. D'abord, on coupe la viande et on la mélange avec de l'ail et un peu de sucre. Ensuite, on la fait cuire sur le feu. Pour la sauce, on ajoute de l'eau et du vinaigre. Quand j'étais petite, ma grand-mère en préparait tous les dimanches, mais elle ne me donnait jamais sa recette ! Maintenant, j'en fais pour mes amis. C'est bon, mais c'était meilleur chez elle."],
    ["Partie 2. Parlez d'un sport que vous faites ou que vous voulez faire. Où ? Quand ? Avec qui ? Pourquoi ?", "Je vais vous parler de la natation. J'en fais depuis trois ans. Avant, je ne bougeais jamais et j'avais toujours mal au dos, parce que je reste assise toute la journée. Mon médecin m'a conseillé de nager. Au début, c'était difficile : après dix minutes, j'étais fatiguée ! Maintenant, je nage facilement pendant une heure. Je vais à la piscine le mardi et le samedi, avec ma collègue Mai. Après, nous buvons un jus de fruits et nous discutons. Je dors mieux et je n'ai plus mal au dos. L'année prochaine, j'essaierai aussi l'escalade."],
    ["Partie 3. Vous êtes dans un magasin et vous voulez échanger une veste. L'examinateur joue le vendeur et dit : « Bonjour ! Je peux vous aider ? » Expliquez le problème.", "Bonjour ! Oui, j'ai acheté cette veste samedi, mais elle est trop petite. Je voudrais l'échanger, s'il vous plaît."],
    ["Partie 3. « Vous avez votre ticket de caisse ? » Vous ne l'avez plus. Proposez une solution.", "Ah non, je l'ai perdu, je suis désolée. Mais j'ai payé par carte. Est-ce que vous pouvez chercher mon nom ?"],
    ["Partie 3. « Je l'ai trouvé ! Mais nous n'avons plus cette veste dans votre taille. » Réagissez et demandez un autre modèle.", "Oh, c'est dommage, elle me plaît beaucoup ! Est-ce que vous avez une autre veste, en bleu ou en noir ?"],
    ["Partie 3. « J'ai cette veste noire, mais elle coûte vingt euros de plus. » Donnez votre avis et posez une question.", "Elle est belle, mais c'est un peu cher pour moi. Est-ce que je peux l'essayer ? Et est-ce qu'elle sera bientôt en promotion ?"],
    ["Partie 3. « Elle vous va très bien ! Alors, vous la prenez ? » Donnez votre décision et terminez la conversation.", "D'accord, je la prends. Voilà vingt euros. Merci beaucoup pour votre aide et bonne journée !"],
  ],
  JR: [
    ["Partie 1. Présente-toi : ton nom, ton âge, ta ville, ta classe, tes loisirs.", "Bonjour. Je m'appelle Đỗ Gia Huy, j'ai douze ans et j'habite à Huế. Je suis en sixième. J'aime les sciences et la cuisine. Pendant mon temps libre, je joue au foot avec mes voisins."],
    ["Partie 1. Qu'est-ce que tu manges à midi ? Est-ce que tu aimes la cantine ?", "À midi, je mange à la cantine. Il y a du riz, de la viande et des légumes. C'est bon, mais il n'y a jamais assez de dessert !"],
    ["Partie 1. Quel sport est-ce que tu fais ?", "Je fais du foot deux fois par semaine et de la natation en été. Je ne suis pas très rapide, mais je m'amuse beaucoup."],
    ["Partie 2. Parle de tes prochaines vacances. Où iras-tu ? Avec qui ? Qu'est-ce que tu y feras ?", "Je vais vous parler de mes prochaines vacances. En juillet, j'irai à Nha Trang avec mes parents et ma petite sœur. Nous prendrons le train de nuit, c'est la première fois ! Nous resterons une semaine dans un hôtel près de la plage. Le matin, je me baignerai avec mon père. L'après-midi, nous visiterons une île en bateau, mais j'ai un peu peur d'avoir mal au cœur. Ma sœur fera des châteaux de sable et je l'aiderai. Le soir, nous mangerons du poisson. J'enverrai une carte postale à mes grands-parents et je leur achèterai un souvenir. Voilà, j'ai terminé."],
    ["Partie 2. Parle de ton plat préféré. Qu'est-ce qu'il y a dedans ? Qui le prépare ? Quand le manges-tu ?", "Je vais vous parler de mon plat préféré : les nems de ma mère. Dedans, il y a de la viande, des carottes, des champignons et un œuf. Ma mère en prépare pour les fêtes et pour mon anniversaire. D'abord, elle coupe les légumes et elle mélange tout dans un saladier. Ensuite, toute la famille l'aide. Mes nems sont toujours trop gros et tout le monde rit ! Après, mon père les fait cuire dans une poêle. Il faut les manger très chauds, avec de la salade. À mon dernier anniversaire, j'en ai mangé douze et j'ai eu mal au ventre !"],
    ["Partie 2. Parle d'un jour où tu étais malade ou blessé. Qu'est-ce qui s'est passé ? Qui t'a aidé ?", "Je vais vous parler d'un petit accident. C'était l'année dernière, pendant le cours de sport. Nous jouions au basket et je courais très vite. J'ai glissé et je suis tombé sur le genou. Je saignais et j'avais très mal ! Mon ami Tú m'a accompagné à l'infirmerie. L'infirmière a lavé la blessure et elle m'a mis un gros pansement. Ensuite, elle a appelé ma mère. Je n'ai pas fait de sport pendant une semaine, mais Tú est resté avec moi à toutes les récréations. Il m'a prêté ses BD. Maintenant, je fais attention et je mets de bonnes baskets !"],
    ["Partie 3. Tu prépares une sortie à vélo pour samedi. L'examinateur joue ton ami et dit : « Alors, on va où ? » Propose un endroit et explique pourquoi.", "On peut aller au lac ! C'est à une demi-heure à vélo, et on pourra se baigner."],
    ["Partie 3. « Oh non, il va pleuvoir ! » Rassure ton ami.", "Mais non, j'ai regardé la météo : samedi, il fera beau et il y aura vingt-huit degrés."],
    ["Partie 3. « Bon, d'accord. Et qu'est-ce qu'on mange ? » Propose un pique-nique et dis qui apporte quoi.", "On fait un pique-nique ! Moi, j'apporte du pain, du fromage et des fruits. Toi, apporte des boissons et un paquet de biscuits, s'il te plaît."],
    ["Partie 3. « J'ai un problème : mon vélo est cassé... » Réagis et trouve une solution.", "Ce n'est pas grave ! Ma sœur en a un et elle ne l'utilise jamais. Je vais lui parler ce soir."],
    ["Partie 3. « Super ! On se retrouve où, et à quelle heure ? » Réponds et termine la conversation.", "On se retrouve devant le collège, à neuf heures. N'oublie pas ta gourde et ton maillot de bain ! À samedi !"],
  ],
};

export default deKiemTra({
  n: 2, NGHE: KT2_NGHE, LOI: LOI_NGHE, RAO, THU, QUY_DINH, BAO, CAU_DOC, CAU_BAO, VIET, NOI,
  DAN: { TP: ["Vous lisez le message d'une amie.", "Vous lisez cette notice de médicament."], JR: ["Tu lis le message d'un ami.", "Vous lisez ces informations avant un voyage scolaire."] },
});
