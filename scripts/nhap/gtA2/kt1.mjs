/* Kiểm tra giữa chặng 1, Giáo trình A2 (27/12/2026): bốn kỹ năng, hai bản TP và JR, gom Chủ đề 1 đến 3.
 * Nghe soạn ở kt1Nghe.mjs (22 câu chấm). Đọc 25 câu chấm: ghép 6 tài liệu với 8 người, thư, quy định, bài báo.
 * Viết hai bài 60 từ. Nói ba phần (phần 2 bốc hai đề, chọn một). Chỉ dùng kiến thức đã học tới Chủ đề 3. */
import { KT1_NGHE, KHO_NGHE, LOI_NGHE } from "./kt1Nghe.mjs";

const TEN = { TP: "Tout public", JR: "Junior" };
export const thu = (de, tu, den, ...p) => `<p><strong>${de}</strong></p><p><strong>De :</strong> ${tu}<br /><strong>À :</strong> ${den}</p>${p.map((x) => `<p>${x}</p>`).join("")}`;
const phan = (n, chu) => `<p><strong>Document ${n}.</strong> <em>${chu}</em></p>`;

const RAO = {
  TP: { docs: [
    "Studio meublé à louer près de l'université. 4e étage sans ascenseur. 420 € par mois. Libre le 1er septembre.",
    "Je vends un grand canapé d'occasion, très confortable. 80 €. Venez le chercher avant dimanche.",
    "Laverie du Centre : ouverte tous les jours, de 7 h à 22 h. Machines neuves.",
    "Chambre en colocation chez deux retraités, au rez-de-chaussée, avec jardin. Vos animaux sont les bienvenus !",
    "Bibliothèque municipale : venez discuter en français tous les mercredis soir. Gratuit, sans rendez-vous.",
    "Électricien : réparations urgentes chez vous, jour et nuit, même le week-end.",
  ], nguoi: [
    "Rosa n'a plus de lumière dans sa cuisine ce dimanche.", "Adrien va commencer ses études. Il cherche un logement avec des meubles.", "Nga a un petit chien et elle cherche une chambre.", "Julie vient d'emménager et elle n'a rien pour s'asseoir dans son salon.",
    "Omar n'a pas de lave-linge et il finit son travail à vingt heures.", "Hà est libre le soir et elle veut parler français avec des gens.", "Bruno veut acheter un appartement avec ascenseur.", "Claire cherche un cours de français le samedi matin.",
  ], dap: [1, 3, 4, 2, 5, 0] },
  JR: { docs: [
    "Club photo du collège : tous les lundis, à 17 h. Nous prêtons les appareils !",
    "Je vends un vélo rouge pour un enfant de 12 à 14 ans. 40 €. Il est comme neuf.",
    "Perdue près du stade : petite chatte grise, très timide. Appelez vite Mme Roy !",
    "Colonie de vacances à la montagne, du 8 au 20 juillet : randonnée et jeux, pour les 12 à 15 ans.",
    "Samedi, sur la place de la Mairie, concert des élèves de l'école de musique. Gratuit.",
    "Aide aux devoirs à la bibliothèque : maths et français, le mardi et le jeudi, de 16 h 30 à 18 h.",
  ], nguoi: [
    "Emma a trouvé un animal devant son immeuble.", "Quân ne comprend pas ses exercices de maths.", "Léna veut faire des photos, mais elle n'a pas d'appareil.", "Tom a treize ans et il habite trop loin du collège pour y aller à pied.",
    "Vy veut partir en groupe cet été et elle adore marcher.", "Hugo voudrait écouter de la musique, mais il n'a plus d'argent.", "Sarah cherche un vélo pour son père.", "Malo veut apprendre la guitare.",
  ], dap: [2, 3, 0, 4, 5, 1] },
};
const THU = {
  TP: thu("Objet : Notre nouvelle vie", "Karim", "Thu", "Chère Thu,",
    "Je t'écris de Bordeaux ! Nous avons quitté Lille il y a deux mois parce que ma femme a trouvé un travail ici. Moi, je cherche encore. Nous louons un trois-pièces dans un quartier où il y a beaucoup de familles. Il est moins grand que notre ancien logement, mais il est plus clair et le loyer est moins cher.",
    "Le premier jour, l'ascenseur était en panne et nous avions trente cartons ! Une voisine, Mme Ferrand, est descendue avec ses deux fils. Ils ont tout monté en une heure. Depuis, elle nous apporte un gâteau tous les dimanches. Elle est bavarde, mais tellement généreuse !",
    "Au début, les enfants étaient tristes parce que leur ancienne école leur manquait. Maintenant, ils ont des copains et ils y vont avec plaisir.",
    "Hier, j'ai retrouvé une photo de notre premier bureau. Nous étions si jeunes ! Est-ce que tu as toujours l'adresse de notre ancien directeur ? Je voudrais lui envoyer cette photo.", "Bises,<br />Karim"),
  JR: thu("Objet : Du nouveau chez moi", "Jules", "Bảo", "Salut Bảo,",
    "Ma grande sœur est partie étudier à Lyon il y a une semaine, alors j'ai pris sa chambre ! Elle est plus calme que l'ancienne et elle donne sur le jardin. J'y ai mis mon bureau, et tes cartes postales sont au mur.",
    "Samedi, j'ai fêté mes treize ans. Je voulais faire un match au parc avec toute la bande, mais il pleuvait. Nous sommes restés à la maison et mon grand-père nous a raconté ses bêtises. Quand il avait notre âge, il est allé au collège avec une poule dans son sac ! On a ri toute la soirée. C'était mieux qu'un match.",
    "Ma sœur me manque un peu. Avant, on se disputait tous les matins pour la salle de bains. Maintenant, je trouve la maison trop calme !",
    "En juillet, nous allons venir à Huế, c'est sûr ! Est-ce que tu connais un magasin où on peut louer des vélos ? Réponds-moi vite !", "À bientôt,<br />Jules"),
};
const QUY_DINH = {
  TP: "<p><strong>Résidence Les Tilleuls : informations pour les habitants</strong></p><p><strong>Le bruit.</strong> Après 22 h, baissez la musique. Vous faites une fête ? Prévenez vos voisins trois jours avant.</p><p><strong>Les vélos.</strong> Il est interdit de laisser les vélos dans l'entrée. Il y a une salle au sous-sol : demandez la clé à la gardienne, Mme Perrin.</p><p><strong>Les poubelles.</strong> Sortez-les le lundi et le jeudi, après 19 h. Vous voulez jeter un vieux meuble ? Prenez rendez-vous avec la mairie, c'est gratuit.</p><p><strong>Les réparations.</strong> Pour une fuite d'eau, appelez tout de suite le numéro affiché près de l'ascenseur. Pour les autres problèmes, écrivez à l'agence. La gardienne ne fait pas de réparations.</p><p><strong>La gardienne.</strong> Mme Perrin est là du mardi au samedi, de 8 h à 12 h.</p>",
  JR: "<p><strong>Bibliothèque du quartier : l'espace des 11 à 15 ans</strong></p><p><strong>La carte.</strong> Elle est gratuite. Pour la faire, venez avec un parent, une photo et un justificatif de domicile.</p><p><strong>Les livres et les films.</strong> Vous pouvez prendre cinq livres et deux films pour trois semaines. Vous êtes en retard ? Vous ne pouvez plus rien prendre pendant une semaine.</p><p><strong>La salle de jeux.</strong> Elle est ouverte le mercredi et le samedi après-midi. On joue une heure maximum, parce que d'autres jeunes attendent.</p><p><strong>La salle de travail.</strong> On peut y parler doucement et utiliser les ordinateurs. Le téléphone y est interdit.</p><p><strong>Manger.</strong> C'est possible dans le jardin, mais pas dans les salles.</p><p><strong>Un livre perdu ?</strong> Allez à l'accueil. Vous devez acheter le même livre.</p>",
};
const BAO = "<p><strong>La rue où tout le monde se connaît</strong></p><p>À Nantes, la rue des Rosiers était une rue comme les autres. Les habitants se disaient bonjour, c'est tout. Il y a cinq ans, Odile Mercier, une retraitée de soixante-dix ans, a mis une longue table devant son immeuble et elle a invité ses voisins à dîner. « Nous étions huit, et il pleuvait ! », se souvient-elle.</p><p>Aujourd'hui, plus de cent personnes participent à ce repas, le premier vendredi du mois, de mai à septembre. Chacun apporte un plat. On y parle, on y rit et on s'aide : Malik répare les vélos, Jeanne garde les enfants, et des collégiens montrent aux plus âgés comment utiliser un téléphone.</p><p>Au début, certains habitants n'aimaient pas cette idée. « J'avais peur du bruit, explique M. Lambert. Un soir, je suis descendu pour me plaindre, et je suis resté jusqu'à minuit ! »</p><p>Depuis l'année dernière, la mairie ferme la rue aux voitures pendant les repas, et trois autres quartiers veulent essayer. Le conseil d'Odile ? « Commencez petit : une table, un gâteau et un sourire ! »</p>";

const CAU_DOC = {
  TP: (q) => [
    q("Document 2. Pourquoi la famille de Karim a-t-elle déménagé ?", "Sa femme a trouvé un travail", ["Le loyer était trop cher", "Les enfants ont changé d'école"], "« Parce que ma femme a trouvé un travail ici. »"),
    q("Document 2. Comment est le nouvel appartement ?", "Plus petit et plus clair", ["Plus grand et plus clair", "Plus petit et plus cher"], "« Il est moins grand, mais il est plus clair et le loyer est moins cher. »"),
    q("Document 2. Quel était le problème le premier jour ?", "L'ascenseur ne marchait pas", ["Des cartons étaient perdus", "Les voisins faisaient du bruit"], "« L'ascenseur était en panne. »"),
    q("Document 2. Qui a aidé la famille ?", "Une voisine et ses fils", ["D'anciens collègues", "Le propriétaire"], "« Mme Ferrand est descendue avec ses deux fils. »"),
    q("Document 2. Maintenant, les enfants :", "aiment leur nouvelle école", ["veulent rentrer à Lille", "n'ont pas de copains"], "« Ils ont des copains et ils y vont avec plaisir. »"),
    q("Document 2. Qu'est-ce que Karim demande à Thu ?", "Une adresse", ["Une photo", "De venir à Bordeaux"], "Ảnh thì Karim đã tìm thấy, chỉ thiếu địa chỉ."),
    q("Document 3. Vous faites une fête chez vous. Vous devez :", "le dire à vos voisins", ["demander une clé à Mme Perrin", "écrire à l'agence"], "« Prévenez vos voisins trois jours avant. »"),
    q("Document 3. Où pouvez-vous mettre votre vélo ?", "Au sous-sol", ["Dans l'entrée", "Près de l'ascenseur"], "Lối vào thì bị cấm: « Il y a une salle au sous-sol. »"),
    q("Document 3. Quand pouvez-vous sortir vos poubelles ?", "Le jeudi à 20 h", ["Le lundi à 8 h", "Le samedi à 20 h"], "« Le lundi et le jeudi, après 19 h. »"),
    q("Document 3. Vous voulez jeter un vieux canapé. Qui appelez-vous ?", "La mairie", ["L'agence", "La gardienne"], "« Prenez rendez-vous avec la mairie. »"),
    q("Document 3. Votre four est en panne. Que faites-vous ?", "J'écris à l'agence", ["J'appelle le numéro près de l'ascenseur", "Je vais voir Mme Perrin"], "Số điện thoại chỉ dành cho rò nước: « Pour les autres problèmes, écrivez à l'agence. »"),
    q("Document 3. Quand pouvez-vous rencontrer Mme Perrin ?", "Le mercredi à 10 h", ["Le lundi à 10 h", "Le samedi à 15 h"], "« Du mardi au samedi, de 8 h à 12 h. »"),
  ],
  JR: (q) => [
    q("Document 2. Pourquoi Jules a-t-il une nouvelle chambre ?", "Sa sœur est partie", ["Il a déménagé", "Son ancienne chambre était trop petite"], "« Ma grande sœur est partie étudier à Lyon, alors j'ai pris sa chambre ! »"),
    q("Document 2. Comment est sa nouvelle chambre ?", "Calme, côté jardin", ["Bruyante, côté rue", "Petite, sans bureau"], "« Plus calme que l'ancienne et elle donne sur le jardin. »"),
    q("Document 2. Pourquoi les copains n'ont-ils pas fait de match ?", "Il pleuvait", ["Jules était malade", "Le parc était fermé"], "« Je voulais faire un match au parc, mais il pleuvait. »"),
    q("Document 2. Qui a apporté une poule au collège ?", "Le grand-père de Jules", ["Jules", "Un copain de Jules"], "Ông kể chuyện hồi nhỏ: « Quand il avait notre âge... »"),
    q("Document 2. Avant, Jules et sa sœur :", "se disputaient le matin", ["ne se parlaient jamais", "avaient la même chambre"], "« On se disputait tous les matins pour la salle de bains. »"),
    q("Document 2. Qu'est-ce que Jules demande à Bảo ?", "Où louer des vélos", ["Où dormir à Huế", "Quand il peut venir"], "« Un magasin où on peut louer des vélos »."),
    q("Document 3. Pour faire ta carte, tu dois venir avec :", "ta mère ou ton père", ["un professeur", "de l'argent"], "« Venez avec un parent. » Thẻ miễn phí."),
    q("Document 3. Combien de temps peux-tu garder un film ?", "Trois semaines", ["Une semaine", "Deux semaines"], "« Cinq livres et deux films pour trois semaines. »"),
    q("Document 3. Tu rends tes livres en retard. Que se passe-t-il ?", "Tu attends une semaine", ["Tu paies les livres", "Tu perds ta carte"], "« Vous ne pouvez plus rien prendre pendant une semaine. »"),
    q("Document 3. Quand peux-tu aller dans la salle de jeux ?", "Le samedi à 15 h", ["Le mercredi à 10 h", "Le dimanche à 15 h"], "« Le mercredi et le samedi après-midi. »"),
    q("Document 3. Dans la salle de travail, tu peux :", "utiliser un ordinateur", ["téléphoner", "manger un gâteau"], "Điện thoại bị cấm, ăn thì phải ra vườn."),
    q("Document 3. Tu as perdu un livre. Tu dois :", "acheter le même livre", ["refaire ta carte", "attendre trois semaines"], "« Vous devez acheter le même livre. »"),
  ],
};
const CAU_BAO = (q) => [
  q("Document 4. Cet article parle :", "d'un repas entre voisins", ["d'un nouveau restaurant", "d'une école de cuisine"], "Cả bài kể về bữa ăn chung của phố Rosiers."),
  q("Document 4. Au premier repas, il y avait :", "peu de monde", ["plus de cent personnes", "beaucoup de collégiens"], "« Nous étions huit. » Hơn một trăm người là bây giờ."),
  q("Document 4. Quand les voisins mangent-ils ensemble ?", "Une fois par mois", ["Tous les vendredis", "Une fois par an"], "« Le premier vendredi du mois. »"),
  q("Document 4. Que font les collégiens ?", "Ils aident les personnes âgées", ["Ils réparent les vélos", "Ils gardent les enfants"], "« Des collégiens montrent aux plus âgés comment utiliser un téléphone. »"),
  q("Document 4. Pourquoi M. Lambert est-il descendu ?", "Il n'était pas content", ["Il avait faim", "Il voulait aider Odile"], "« Je suis descendu pour me plaindre. »"),
  q("Document 4. Vrai ou faux ? Pendant les repas, les voitures ne passent pas dans la rue.", "Vrai", ["Faux"], "« La mairie ferme la rue aux voitures pendant les repas. »"),
  q("Document 4. Vrai ou faux ? Odile conseille de commencer par une grande fête.", "Faux", ["Vrai"], "« Commencez petit. »"),
];

const VIET = {
  TP: [
    ["Exercice 1. Vous avez changé de logement. Vous écrivez à une amie française. Vous racontez le jour du déménagement et vous dites ce que vous pensez de votre nouveau quartier. (60 mots minimum)",
      "Salut Émilie ! Ça y est, j'ai déménagé samedi ! Il faisait très chaud et l'ascenseur ne marchait pas. Heureusement, trois amis sont venus m'aider. Nous avons monté tous les cartons à pied, puis nous avons mangé une pizza par terre. J'étais fatiguée mais très contente. Mon nouveau quartier est plus calme que l'ancien et il y a un grand parc où je peux courir. Et toi, quand est-ce que tu viens ? Bises, Mai"],
    ["Exercice 2. Vous recevez ce message : « Bonjour ! Samedi soir, j'organise un repas pour les voisins de l'immeuble. Vous venez ? Vous pouvez apporter quelque chose ? Nadia, 3e étage ». Vous répondez à Nadia. Vous la remerciez, vous acceptez, vous dites ce que vous apportez et vous posez deux questions. (60 mots minimum)",
      "Bonjour Nadia, Merci beaucoup pour votre message, c'est très gentil ! Je viens d'arriver dans l'immeuble et je ne connais pas encore les voisins, alors je viens avec plaisir samedi. Je suis vietnamien et j'adore cuisiner. Je vais apporter des nems et une salade de fruits. À quelle heure est-ce que le repas commence ? Est-ce que je peux venir avec ma sœur ? Elle habite chez moi en ce moment. À samedi ! Quang, 1er étage"],
  ],
  JR: [
    ["Exercice 1. Tu as commencé une nouvelle activité (un sport, un club, un cours). Tu écris à ton ami français. Tu racontes ton premier jour et tu dis ce que tu as ressenti. (60 mots minimum)",
      "Salut Théo ! Mercredi, je suis allé au club de théâtre pour la première fois. Je ne connaissais personne et j'avais très peur ! Au début, nous nous sommes présentés, puis nous avons joué une petite scène. Moi, j'étais un chat ! Tout le monde a ri et je n'avais plus peur. Le professeur est drôle et les autres élèves sont sympas. C'était génial, je veux y retourner la semaine prochaine. Et toi, tu fais quoi le mercredi ? À bientôt, Khôi"],
    ["Exercice 2. Tu reçois ce message : « Salut ! Samedi, je fête mes quatorze ans chez moi. On va dormir dans le salon ! Tu viens ? Lucas ». Tu réponds à Lucas. Tu le remercies, tu dis que tu ne peux pas venir, tu expliques pourquoi et tu proposes une autre activité. (60 mots minimum)",
      "Salut Lucas ! Merci beaucoup pour ton invitation et bon anniversaire ! Je suis vraiment désolée, mais je ne peux pas venir samedi. C'est aussi l'anniversaire de ma grand-mère et toute la famille va manger chez elle, à la campagne. Je suis triste parce que j'adore tes fêtes ! Est-ce que tu es libre mercredi après-midi ? On peut aller à la piscine ensemble, et je vais t'apporter ton cadeau. Amuse-toi bien samedi ! Bises, Linh"],
  ],
};
const NOI = {
  TP: [
    ["Partie 1. Présentez-vous : votre nom, votre ville, votre famille, votre travail ou vos études, vos goûts.", "Bonjour. Je m'appelle Trần Minh Quang, j'ai vingt-huit ans et j'habite à Đà Nẵng avec ma femme. Je travaille dans une agence de voyages. Je suis plutôt calme, mais j'adore rencontrer des gens. Le week-end, je fais du vélo et je cuisine."],
    ["Partie 1. Comment est votre meilleur ami ou votre meilleure amie ?", "Il s'appelle Nam. Il est grand, drôle et un peu têtu. Je le connais depuis l'école et nous nous entendons très bien. On se voit tous les vendredis."],
    ["Partie 1. Comment est votre logement ?", "J'habite dans un petit appartement au troisième étage. Il y a deux pièces. C'est moins grand que chez mes parents, mais c'est plus calme."],
    ["Partie 2. Parlez d'un voyage ou d'un week-end que vous n'avez pas oublié. Où étiez-vous ? Avec qui ? Qu'est-ce qui s'est passé ?", "Je vais vous parler d'un week-end à Sa Pa. C'était il y a deux ans, en décembre. J'étais avec trois collègues. Il faisait très froid et il y avait du brouillard, on ne voyait rien ! Le samedi, nous avons marché pendant quatre heures et nous nous sommes perdus. Heureusement, une vieille dame nous a invités chez elle et elle nous a donné du thé. Nous sommes restés une heure près du feu. Le dimanche, enfin, il y avait du soleil et le paysage était magnifique. J'ai adoré ce week-end parce que nous avons beaucoup ri. Voilà, j'ai terminé."],
    ["Partie 2. Parlez de votre quartier. Comment est-il ? Qu'est-ce que vous y faites ? Est-ce qu'il était différent avant ?", "Je vais vous parler de mon quartier. Il est près du centre-ville et il est très animé. Il y a un marché, une école et beaucoup de petits cafés. J'y prends mon petit déjeuner tous les matins. Avant, il y avait moins de voitures et les enfants jouaient dans la rue. Aujourd'hui, c'est plus bruyant, mais les services sont meilleurs : nous avons une bibliothèque et un parc. Le week-end, je vais au parc avec ma fille. Le plus agréable, ce sont les voisins. Ils sont bavards et généreux. Je ne veux pas déménager !"],
    ["Partie 2. Parlez d'une personne importante dans votre vie. Qui est-ce ? Comment l'avez-vous rencontrée ? Qu'est-ce que vous faites ensemble ?", "Je vais vous parler de ma femme, Hương. Nous nous sommes rencontrés il y a cinq ans, à la bibliothèque. Je cherchais un livre et elle avait le dernier dans son sac ! Nous avons discuté et nous avons pris un café. Elle est plus sérieuse que moi, mais elle est aussi très drôle. Nous nous sommes mariés l'année dernière. Le soir, nous cuisinons ensemble, et le dimanche, nous allons voir nos parents. Elle est importante pour moi parce qu'elle m'écoute et qu'elle me donne du courage."],
    ["Partie 3. Vous cherchez une chambre et vous visitez un appartement en colocation. L'examinateur dit : « Bonjour ! Vous venez pour la chambre ? » Répondez et présentez-vous.", "Bonjour ! Oui, je vous ai appelé hier. Je m'appelle Quang, je travaille près d'ici et je cherche une chambre calme."],
    ["Partie 3. « Voilà la chambre. Vous avez des questions ? » Posez deux questions sur le loyer et sur les meubles.", "Oui. Le loyer est de combien, charges comprises ? Et est-ce que le bureau et le lit restent dans la chambre ?"],
    ["Partie 3. « Nous n'acceptons pas les fêtes. C'est un problème pour vous ? » Réagissez et demandez une chose importante pour vous.", "Non, pas du tout, je préfère le calme. Mais est-ce qu'un ami peut venir dîner de temps en temps ?"],
    ["Partie 3. « La chambre est libre le premier du mois. » Vous voulez arriver plus tôt. Expliquez et proposez une solution.", "Ah, c'est un peu tard pour moi, je dois quitter mon studio le vingt-cinq. Est-ce que je peux apporter mes affaires avant ?"],
    ["Partie 3. « D'accord. Alors, vous la prenez ? » Donnez votre décision et terminez la conversation.", "Oui, elle me plaît beaucoup, je la prends. Je vous appelle demain pour le bail. Merci et bonne soirée !"],
  ],
  JR: [
    ["Partie 1. Présente-toi : ton nom, ta ville, ta famille, ton collège, tes goûts.", "Bonjour. Je m'appelle Lê Khánh Linh, j'ai treize ans et j'habite à Hải Phòng avec mes parents et mon frère. Je suis en cinquième. J'aime l'histoire et le dessin, mais je n'aime pas trop le sport."],
    ["Partie 1. Comment est ton meilleur ami ou ta meilleure amie ?", "Elle s'appelle An. Elle est petite, bavarde et très drôle. Je la connais depuis l'école primaire et on se dit tout."],
    ["Partie 1. Comment est ta chambre ?", "Ma chambre est petite mais confortable. Il y a un lit, un bureau et une étagère avec mes livres. Elle donne sur la rue, alors elle est un peu bruyante."],
    ["Partie 2. Parle d'une journée avec ta famille que tu n'as pas oubliée. Où étiez-vous ? Qu'est-ce qui s'est passé ?", "Je vais vous parler d'une journée à la mer. C'était l'été dernier, j'avais douze ans. Il faisait beau et la plage était pleine de monde. Le matin, j'ai nagé avec mon frère. À midi, nous avons mangé des crabes. Ensuite, mon père s'est endormi au soleil et mon frère lui a dessiné des lunettes sur le visage ! Quand il s'est réveillé, il ne comprenait pas pourquoi tout le monde riait. Ma mère a pris vingt photos. Le soir, nous étions fatigués mais heureux. C'est mon meilleur souvenir parce qu'on était tous ensemble."],
    ["Partie 2. Parle de ton quartier. Comment est-il ? Où vas-tu avec tes amis ? Qu'est-ce que tu voudrais changer ?", "Je vais vous parler de mon quartier. Il est en banlieue, assez loin du centre-ville. Il est plus calme et plus vert que le centre. Il y a un parc où je joue au badminton avec mes copains, et une petite librairie. J'y vais tous les samedis parce que la vendeuse est très gentille. Le problème, c'est qu'il n'y a pas de piscine. La plus proche est à une demi-heure en bus. Je voudrais aussi une piste cyclable, parce que la route est dangereuse. Mais j'aime bien mon quartier, tous mes amis y habitent."],
    ["Partie 2. Parle d'un ami ou d'une amie. Comment vous êtes-vous rencontrés ? Qu'est-ce que vous faites ensemble ?", "Je vais vous parler de mon ami Bin. Nous nous sommes rencontrés il y a trois ans, pendant une colonie de vacances. Le premier soir, il pleurait parce que ses parents lui manquaient. Je lui ai donné un gâteau et nous avons parlé toute la nuit. Il est timide avec les autres, mais avec moi, il est très drôle. Il est meilleur que moi en maths, alors il m'aide pour les devoirs. Nous ne sommes pas dans le même collège, mais on s'appelle tous les jours. Le dimanche, on fait du vélo ensemble."],
    ["Partie 3. Tu veux inviter des amis à dormir chez toi. L'examinateur joue ta mère et dit : « Tu voulais me parler ? » Explique ta demande.", "Oui, maman. Samedi, est-ce que je peux inviter trois amis à dormir à la maison ?"],
    ["Partie 3. « Trois amis ? Ta chambre est trop petite ! » Propose une solution.", "C'est vrai, mais on peut dormir dans le salon. Il est plus grand et on a des tapis."],
    ["Partie 3. « Et le bruit ? Les voisins vont se plaindre... » Rassure ta mère.", "Ne t'inquiète pas ! On va regarder un film et on éteint tout à onze heures, promis."],
    ["Partie 3. « Et qui va ranger dimanche ? » Réponds et pose une question sur le repas.", "On range tout ensemble avant midi. Et pour le dîner, est-ce qu'on peut faire des pizzas ?"],
    ["Partie 3. « Bon... Je suis d'accord, mais pour deux amis seulement. » Réagis et termine la conversation.", "D'accord, deux amis, c'est très bien aussi. Merci beaucoup, maman ! Je les appelle tout de suite."],
  ],
};

/* Khuôn chung của các bài Kiểm tra giữa chặng (kt2.mjs dùng lại): n là số chặng, NGHE là đề Nghe,
 * DAN là câu dẫn của tài liệu 2 và 3 cho từng bản. Chặng 1 (31/12, chủ dự án duyệt « C theo đề nghị ») còn truyền
 * DAN_CHUNG (câu dẫn tài liệu 1 và 4) và BOC (phần Nói 2 bốc hai chọn một); chặng 2, 3 chưa quyết nên giữ mặc định. */
const DAN_VOUS = ["Vous lisez six petites annonces.", "Vous lisez cet article dans un journal."];
const BOC_MOT = { so: 1, fr: "parlez seul", vi: "bốc một đề, nói một mình" };
export const deKiemTra = ({ n, NGHE, LOI, DAN, RAO, THU, QUY_DINH, BAO, CAU_DOC, CAU_BAO, VIET, NOI, DAN_CHUNG = {}, BOC = BOC_MOT }) => ({ them, q, v, g }) => {
  for (const dt of ["TP", "JR"]) {
    const k = dt.toLowerCase(), chung = { bai: `a2-c${n}-kiem-tra`, dt }, ma = `gta2kt${n}`, id = `${ma}nghe${k}`, b4 = NGHE.bai4, danChung = DAN_CHUNG[dt] || DAN_VOUS;
    them({ ...chung, id, ten: `Kiểm tra giữa chặng ${n}, Nghe (${TEN[dt]})`, timeLimit: 25, audio: `${KHO_NGHE}kb-${id}.mp3`, loiNghe: LOI[id],
      consigne: ["Écoutez l'enregistrement une seule fois, sans pause : chaque document est lu deux fois. Répondez aux questions.", "Bấm nghe một lần rồi để chạy đến hết, không dừng: mỗi tài liệu được đọc hai lần. Trả lời các câu hỏi."],
      cau: () => [...NGHE[dt].flatMap((x, i) => x.cau.map(([de, dung, sai, chu]) => q(`Exercice ${i + 1}. ${de}`, dung, sai, chu))),
        g("Exercice 4. Quelle situation correspond à chaque dialogue ?", b4.thoai.map((_, i) => `Dialogue ${i + 1}`), b4.tinhHuong, b4.dap)] });
    them({ ...chung, id: `${ma}doc${k}`, ten: `Kiểm tra giữa chặng ${n}, Đọc (${TEN[dt]})`, timeLimit: 30,
      consigne: ["Vous avez trente minutes pour lire quatre documents et répondre aux questions.", "Bạn có ba mươi phút để đọc bốn tài liệu và trả lời câu hỏi. Các tin rao của tài liệu 1 nằm ngay trong câu ghép."],
      van: phan(1, danChung[0]) + "<p>Les annonces sont dans la question 1.</p>" + phan(2, DAN[dt][0]) + THU[dt] + phan(3, DAN[dt][1]) + QUY_DINH[dt] + phan(4, danChung[1]) + BAO,
      cau: () => [g("Document 1. Quelle personne correspond à chaque annonce ? Attention : il y a huit personnes, mais seulement six annonces.", RAO[dt].docs, RAO[dt].nguoi, RAO[dt].dap), ...CAU_DOC[dt](q), ...CAU_BAO(q)] });
    them({ ...chung, id: `${ma}viet${k}`, ten: `Kiểm tra giữa chặng ${n}, Viết (${TEN[dt]})`, timeLimit: 45,
      consigne: ["Vous avez quarante-cinq minutes pour écrire les deux textes. Chaque texte fait soixante mots minimum.", "Bạn có bốn mươi lăm phút để viết cả hai bài. Mỗi bài ít nhất sáu mươi từ."],
      cau: () => VIET[dt].map(([de, mau]) => v(de, mau)) });
    them({ ...chung, id: `${ma}noi${k}`, ten: `Kiểm tra giữa chặng ${n}, Nói (${TEN[dt]})`, ghiAm: true, bocThe: { tien: "Partie 2.", so: BOC.so, ...(BOC.chon ? { chon: BOC.chon } : {}) },
      consigne: [`Partie 1 : répondez aux questions sur vous. Partie 2 : ${BOC.fr} pendant deux minutes environ. Partie 3 : jouez la scène avec l'examinateur.`, `Phần 1: trả lời câu hỏi về bản thân. Phần 2: ${BOC.vi} khoảng hai phút. Phần 3: đóng vai cùng giám khảo.`],
      cau: () => NOI[dt].map(([de, mau]) => v(de, mau)) });
  }
};

export default deKiemTra({
  n: 1, NGHE: KT1_NGHE, LOI: LOI_NGHE, RAO, THU, QUY_DINH, BAO, CAU_DOC, CAU_BAO, VIET, NOI,
  DAN: { TP: ["Vous lisez le message d'un ancien collègue.", "Vous lisez ces informations dans l'entrée de votre immeuble."], JR: ["Tu lis le message d'un ami.", "Tu lis ces informations à la bibliothèque."] },
  DAN_CHUNG: { JR: ["Tu lis six petites annonces.", "Tu lis cet article dans un journal."] },
  BOC: { so: 2, chon: 1, fr: "tirez deux sujets, choisissez-en un et parlez seul", vi: "bốc hai đề, chọn một, nói một mình" },
});
