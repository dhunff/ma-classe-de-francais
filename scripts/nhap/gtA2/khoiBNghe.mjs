/* Khối B của Giáo trình A2, kỹ năng Nghe (30/12/2026, docs/dan-y-khoi-B-A2.md): lời thoại, câu hỏi và kịch bản âm thanh.
 * N1 ba thông báo (TP, JR), N4 bốn hội thoại sáu tình huống (dùng chung), hai đề đo đủ bốn bài.
 * Cùng khuôn kt1Nghe.mjs (bảng giọng, luật viết số bằng chữ ghi ở đó). Lời dẫn « sage » giữ ĐÚNG câu chữ của các bài
 * kiểm tra chặng để dùng lại mảnh giọng cũ, không tạo lại. */
import { KHO_NGHE, kichBan, loiNghe } from "./kt1Nghe.mjs";

const TEN = { TP: "Tout public", JR: "Junior" };
const DAN1 = "Exercice un. Vous écoutez trois annonces dans des lieux publics.";
const DAN2 = "Exercice deux. Vous écoutez ce message sur votre répondeur téléphonique.";
const DAN3 = "Exercice trois. Vous écoutez cette émission à la radio.";
const DAN4 = "Exercice quatre. Vous écoutez quatre dialogues. Associez chaque dialogue à une situation. Attention, il y a six situations, mais seulement quatre dialogues.";

/* N1: ba thông báo, mỗi thông báo có một điều thay đổi. */
const BAI1 = {
  TP: { dan: DAN1, phan: [
    [["coral", "Chers visiteurs, le parking de l'hôpital est complet. Garez-vous rue des Lilas, derrière la pharmacie. La première heure est gratuite. Ensuite, c'est deux euros de l'heure. Un petit bus vous attend toutes les dix minutes. Merci de votre patience."]],
    [["ash", "Bienvenue au parc animalier ! Aujourd'hui, les singes ne sortent pas, à cause du froid. Mais vous pouvez toujours voir les girafes et les lions. À quinze heures, venez donner à manger aux manchots, près du lac. Attention, notre restaurant ferme plus tôt, à quatorze heures."]],
    [["nova", "Votre attention, s'il vous plaît. Le vol de dix-huit heures pour Athènes est annulé, à cause de la grève. Les voyageurs partiront demain matin, à sept heures. Pour avoir une chambre d'hôtel, présentez-vous au comptoir numéro douze. La chambre et le repas sont offerts."]],
  ], cau: [
    ["Annonce 1. Où faut-il se garer ?", "Rue des Lilas", ["À l'hôpital", "Devant la pharmacie"], "Bãi xe bệnh viện đã hết chỗ: « Garez-vous rue des Lilas, derrière la pharmacie. »"],
    ["Annonce 1. La première heure de parking :", "est gratuite", ["coûte deux euros", "coûte dix euros"], "« La première heure est gratuite. » Hai euro là giá các giờ sau."],
    ["Annonce 2. Quels animaux ne peut-on pas voir aujourd'hui ?", "Les singes", ["Les girafes", "Les lions"], "« Les singes ne sortent pas. » Hươu cao cổ và sư tử thì vẫn xem được: « toujours »."],
    ["Annonce 2. Que se passe-t-il à 15 h ?", "On nourrit des animaux", ["Le restaurant ferme", "Les singes sortent"], "« À quinze heures, venez donner à manger aux manchots. » Nhà hàng đóng lúc 14 giờ."],
    ["Annonce 3. Pourquoi le vol est-il annulé ?", "Il y a une grève", ["Il fait mauvais", "L'avion est en panne"], "« Annulé, à cause de la grève. »"],
    ["Annonce 3. Qu'est-ce que les voyageurs ne paient pas ?", "L'hôtel", ["Le taxi", "Le petit bus"], "« La chambre et le repas sont offerts. » Offert nghĩa là được tặng."],
  ] },
  JR: { dan: DAN1, phan: [
    [["coral", "Bonjour à tous. Le distributeur de boissons ne marche plus. Vous pouvez acheter de l'eau au foyer, pendant la récréation. Attention, aujourd'hui, le foyer ferme à seize heures, et pas à dix-sept heures, parce que Madame Renaud a une réunion. Bonne journée !"]],
    [["ash", "Chers visiteurs, le grand toboggan est fermé pour la journée. Le bateau pirate est ouvert, mais il faut mesurer un mètre quarante. Vous êtes plus petit ? Essayez le train fantôme ! Et ce soir, à vingt et une heures, venez voir le feu d'artifice."]],
    [["nova", "Bonsoir à tous et bienvenue à la patinoire ! Ce soir, les collégiens paient trois euros au lieu de cinq. Nous n'avons plus de patins en trente-huit. Prenez du trente-neuf et mettez de grosses chaussettes ! Le casque est obligatoire. Vous en trouverez à droite de l'entrée."]],
  ], cau: [
    ["Annonce 1. Où peut-on acheter de l'eau ?", "Au foyer", ["Au distributeur", "À la cantine"], "Máy bán nước đã hỏng: « Vous pouvez acheter de l'eau au foyer. »"],
    ["Annonce 1. Aujourd'hui, le foyer ferme à :", "16 h", ["17 h", "10 h"], "« À seize heures, et pas à dix-sept heures. »"],
    ["Annonce 2. Qu'est-ce qui est fermé ?", "Le toboggan", ["Le bateau pirate", "Le train fantôme"], "« Le grand toboggan est fermé pour la journée. »"],
    ["Annonce 2. Pour le bateau pirate, il faut :", "être assez grand", ["attendre le soir", "réserver"], "« Il faut mesurer un mètre quarante. »"],
    ["Annonce 3. Ce soir, combien paient les collégiens ?", "3 euros", ["5 euros", "8 euros"], "« Trois euros au lieu de cinq. » Sau « au lieu de » là giá cũ."],
    ["Annonce 3. Qu'est-ce qu'il n'y a plus ?", "Des patins en 38", ["Des patins en 39", "Des casques"], "« Nous n'avons plus de patins en trente-huit. »"],
  ] },
};

/* N4: hai tình huống thừa đều có một từ giống trong hội thoại (film, travail). */
const BAI4 = {
  dan: DAN4,
  thoai: [
    [["shimmer", "J'ai un examen demain et je n'arrive pas à dormir."], ["onyx", "Tu devrais éteindre ton téléphone et lire un peu."]],
    [["ash", "Enfin, te voilà ! Le film a commencé il y a dix minutes."], ["coral", "Je suis vraiment désolée. J'ai raté le bus."]],
    [["nova", "Assieds-toi, j'ai quelque chose à te dire. J'ai trouvé du travail à Lyon !"], ["ash", "C'est vrai ? Et tu pars quand ?"]],
    [["onyx", "Bonjour, madame. C'est combien, le cours de guitare pour un enfant ?"], ["coral", "Quinze euros de l'heure, monsieur. L'inscription est gratuite."]],
  ],
  tinhHuong: ["Proposer d'aller au cinéma", "Donner un conseil", "S'excuser d'un retard", "Demander un prix", "Annoncer une nouvelle", "Se plaindre de son travail"],
  dap: [1, 2, 4, 3],
};

const DO = {
  TP: [
    { dan: DAN1, phan: [
      [["coral", "Mesdames, messieurs, la salle des peintures est fermée aujourd'hui, à cause de travaux. Le reste du musée est ouvert. Pour avoir un audioguide, passez à l'accueil. C'est compris dans le prix du billet. N'oubliez pas : la boutique ferme une demi-heure avant le musée."]],
      [["ash", "Chers voyageurs, bienvenue à bord du bateau pour la Corse. La mer est agitée cette nuit : restez dans votre cabine, s'il vous plaît. Demain, le petit déjeuner sera servi à partir de six heures. Nous arriverons à sept heures et demie, avec trente minutes de retard."]],
      [["nova", "Chers habitants, demain, il n'y aura pas d'eau dans le centre-ville, entre huit heures et midi. Remplissez quelques bouteilles ce soir. La fontaine de la place ne marchera pas non plus. L'après-midi, si vous n'avez toujours pas d'eau, téléphonez à la mairie."]],
    ], cau: [
      ["Annonce 1. Aujourd'hui, on ne peut pas voir :", "les peintures", ["la boutique", "tout le musée"], "« La salle des peintures est fermée aujourd'hui. Le reste du musée est ouvert. »"],
      ["Annonce 1. Pour avoir un audioguide, il faut :", "aller à l'accueil", ["payer plus cher", "passer à la boutique"], "« Passez à l'accueil. C'est compris dans le prix du billet. »"],
      ["Annonce 2. Cette nuit, les voyageurs doivent :", "rester dans leur cabine", ["monter sur le pont", "prendre leur petit déjeuner"], "« Restez dans votre cabine. » Bữa sáng là chuyện ngày mai."],
      ["Annonce 2. À quelle heure le bateau arrivera-t-il ?", "À 7 h 30", ["À 7 h", "À 6 h"], "« Nous arriverons à sept heures et demie. » Sáu giờ là giờ ăn sáng."],
      ["Annonce 3. Quand n'y aura-t-il pas d'eau ?", "Demain matin", ["Ce soir", "Demain après-midi"], "« Demain, entre huit heures et midi. »"],
      ["Annonce 3. Qu'est-ce qu'il faut faire ce soir ?", "Garder de l'eau", ["Téléphoner à la mairie", "Aller à la fontaine"], "« Remplissez quelques bouteilles ce soir. »"],
    ] },
    { dan: DAN2, phan: [[
      ["nova", "Bonjour, c'est Hélène, de l'accueil. J'appelle pour l'anniversaire du directeur, jeudi. Nous voulions faire la fête dans la cafétéria, mais elle est trop petite. Alors, nous irons dans le jardin. Rendez-vous à midi et quart !"],
      ["nova", "J'ai déjà commandé le gâteau, et Thomas s'occupe des boissons. Est-ce que vous pourriez acheter une carte ? Tout le monde la signera mercredi. Surtout, ne dites rien au directeur, c'est une surprise ! Pour le cadeau, chacun donne cinq euros. Passez à l'accueil pour me les donner. Merci !"],
    ]], cau: [
      ["Qui est Hélène ?", "Une collègue", ["La directrice", "Une voisine"], "« C'est Hélène, de l'accueil. » Cô ấy làm cùng công ty và chuẩn bị tiệc cho giám đốc."],
      ["Où sera la fête ?", "Dans le jardin", ["À la cafétéria", "Au restaurant"], "« Nous voulions… mais elle est trop petite. Alors, nous irons dans le jardin. »"],
      ["Quand sera la fête ?", "Jeudi", ["Mercredi", "Vendredi"], "« L'anniversaire du directeur, jeudi. » Thứ tư là ngày ký thiệp."],
      ["Qu'est-ce que vous devez acheter ?", "Une carte", ["Un gâteau", "Des boissons"], "« Est-ce que vous pourriez acheter une carte ? » Bánh và đồ uống đã có người lo."],
      ["Pourquoi ne faut-il pas parler au directeur ?", "C'est une surprise", ["Il est malade", "Il n'aime pas les fêtes"], "« Ne dites rien au directeur, c'est une surprise ! »"],
      ["Pourquoi devez-vous passer à l'accueil ?", "Pour donner de l'argent", ["Pour choisir le cadeau", "Pour prendre le gâteau"], "« Chacun donne cinq euros. Passez à l'accueil pour me les donner. »"],
    ] },
    { dan: DAN3, phan: [[
      ["coral", "Bonjour à tous ! Aujourd'hui, nous recevons Alain. Alain, vous avez une école de cirque pour les adultes. Qui sont vos élèves ?"],
      ["onyx", "Des dentistes, des secrétaires, des grands-parents ! La plus âgée a soixante-dix-huit ans."],
      ["coral", "Et vous, vous avez toujours travaillé dans le cirque ?"],
      ["onyx", "Pas du tout ! J'étais policier. Un soir, j'ai emmené mes enfants voir un spectacle. Ils se sont endormis, et moi, j'ai pleuré de joie !"],
      ["coral", "Comment avez-vous appris ?"],
      ["onyx", "J'ai pris des cours pendant deux ans, le week-end. Je tombais tout le temps, et ma femme avait peur !"],
      ["coral", "Qu'est-ce qu'on apprend chez vous ?"],
      ["onyx", "On commence par jongler avec des foulards, parce que c'est facile. Mais surtout, on apprend à rire !"],
      ["coral", "Quels sont vos projets ?"],
      ["onyx", "En juin, mes élèves feront leur premier spectacle. L'argent des billets sera pour l'hôpital des enfants."],
    ]], cau: [
      ["Dans l'école d'Alain, les élèves sont :", "des adultes", ["des enfants", "des policiers"], "« Une école de cirque pour les adultes. »"],
      ["Avant, Alain était :", "policier", ["dentiste", "clown"], "« J'étais policier. » Nha sĩ là một học viên."],
      ["Pendant le spectacle, ses enfants :", "ont dormi", ["ont pleuré", "ont eu peur"], "« Ils se sont endormis, et moi, j'ai pleuré de joie ! » Người khóc là Alain."],
      ["Quand Alain prenait-il des cours ?", "Le week-end", ["Le soir", "Pendant les vacances"], "« Des cours pendant deux ans, le week-end. »"],
      ["Avec quoi les élèves commencent-ils ?", "Avec des foulards", ["Avec des balles", "Avec un vélo"], "« On commence par jongler avec des foulards. »"],
      ["L'argent du spectacle va aider :", "des enfants malades", ["l'école d'Alain", "de jeunes artistes"], "« L'argent des billets sera pour l'hôpital des enfants. »"],
    ] },
  ],
  JR: [
    { dan: DAN1, phan: [
      [["coral", "Bonjour à tous ! Aujourd'hui, c'est la photo de classe. Comme il pleut, nous ne la ferons pas dans la cour, mais dans le gymnase. Les élèves de cinquième passeront à neuf heures, et ceux de quatrième à dix heures. Soyez à l'heure et souriez !"]],
      [["ash", "Bienvenue dans la forêt des écureuils ! Avant de monter dans les arbres, attachez vos cheveux et laissez votre téléphone dans un casier. Le parcours rouge est trop difficile pour les débutants : commencez par le vert. Vous avez un problème ? Appelez, un moniteur viendra vous aider."]],
      [["nova", "Chers jeunes lecteurs, notre auteur arrivera à quinze heures, et pas à quatorze heures, parce que son train a du retard. En attendant, participez à notre jeu ! Les trois gagnants recevront une bande dessinée. Vous n'avez pas encore son livre ? Il est en vente à la caisse."]],
    ], cau: [
      ["Annonce 1. Où la photo aura-t-elle lieu ?", "Dans le gymnase", ["Dans la cour", "Dans la classe"], "« Pas dans la cour, mais dans le gymnase », vì trời mưa."],
      ["Annonce 1. Qui passera à dix heures ?", "Les élèves de quatrième", ["Les élèves de cinquième", "Les professeurs"], "« Les élèves de cinquième à neuf heures, et ceux de quatrième à dix heures. »"],
      ["Annonce 2. Où faut-il laisser son téléphone ?", "Dans un casier", ["Dans son sac", "Avec un moniteur"], "« Laissez votre téléphone dans un casier. »"],
      ["Annonce 2. Quel parcours est bien pour un débutant ?", "Le vert", ["Le rouge", "Le bleu"], "« Le parcours rouge est trop difficile : commencez par le vert. »"],
      ["Annonce 3. Pourquoi l'auteur arrivera-t-il plus tard ?", "Son train est en retard", ["Il est malade", "Il finit son livre"], "« Parce que son train a du retard. »"],
      ["Annonce 3. Qu'est-ce qu'on peut gagner ?", "Une BD", ["Une photo", "Un billet de train"], "« Les trois gagnants recevront une bande dessinée. »"],
    ] },
    { dan: DAN2, phan: [[
      ["shimmer", "Salut, c'est Inès ! J'ai une grande nouvelle : ma chatte a eu quatre petits cette nuit ! Il y en a trois noirs et un tout blanc. Ils sont trop mignons ! Mais ma mère ne veut pas les garder, parce que notre appartement est trop petit."],
      ["shimmer", "Tu voulais un animal, non ? Demande à tes parents ! Tu pourras le prendre dans deux mois. Viens les voir dimanche. Samedi, je suis chez mon père. Mais viens sans ton petit frère, il crie trop fort et ils auront peur ! Et prends ton appareil photo, le mien est cassé. Bisous !"],
    ]], cau: [
      ["Quelle nouvelle Inès annonce-t-elle ?", "Sa chatte a eu des petits", ["Elle a trouvé un chat", "Elle va déménager"], "« Ma chatte a eu quatre petits cette nuit ! »"],
      ["Combien y a-t-il de petits chats blancs ?", "Un", ["Trois", "Quatre"], "« Trois noirs et un tout blanc. » Bốn là tổng số."],
      ["Pourquoi la mère d'Inès ne veut-elle pas les garder ?", "Il n'y a pas assez de place", ["Elle n'aime pas les chats", "Ils font trop de bruit"], "« Notre appartement est trop petit. »"],
      ["Quand pouvez-vous voir les petits chats ?", "Dimanche", ["Samedi", "Dans deux mois"], "« Viens les voir dimanche. » Hai tháng nữa mới được đem về."],
      ["Vous devez venir :", "sans votre frère", ["avec votre frère", "avec vos parents"], "« Viens sans ton petit frère, il crie trop fort. »"],
      ["Qu'est-ce que vous devez apporter ?", "Un appareil photo", ["Un jouet", "Un sac"], "« Prends ton appareil photo, le mien est cassé. »"],
    ] },
    { dan: DAN3, phan: [[
      ["onyx", "Bienvenue sur Radio Collège ! Jeanne, tu as treize ans et tu donnes un cours de langue des signes. Comment as-tu appris ?"],
      ["shimmer", "Avec mon grand-père. Il est sourd. Quand j'étais petite, nous parlions toujours avec les mains."],
      ["onyx", "Pourquoi as-tu créé ce cours au collège ?"],
      ["shimmer", "En septembre, un nouveau, Sami, est arrivé. Il n'entend pas. À la cantine, il mangeait toujours seul, et ça me rendait triste."],
      ["onyx", "Et ton cours marche bien ?"],
      ["shimmer", "Oui ! C'est le mardi, à midi. Le premier jour, nous étions quatre. Maintenant, nous sommes vingt-cinq, avec deux professeurs !"],
      ["onyx", "C'est difficile ?"],
      ["shimmer", "Pas trop. On commence par son prénom, c'est facile. Le plus dur, c'est de rester silencieux !"],
      ["onyx", "Quels sont vos projets ?"],
      ["shimmer", "En mai, à la fête du collège, nous présenterons une chanson avec les mains. Et Sami nous apprend des blagues !"],
    ]], cau: [
      ["Avec qui Jeanne a-t-elle appris la langue des signes ?", "Avec son grand-père", ["Avec un professeur", "Avec Sami"], "« Avec mon grand-père. Il est sourd. »"],
      ["Pourquoi Jeanne était-elle triste ?", "Sami était seul", ["Elle n'avait pas d'amis", "Son grand-père était malade"], "« Il mangeait toujours seul, et ça me rendait triste. »"],
      ["Quand est le cours de Jeanne ?", "Le mardi", ["Le mercredi", "Le vendredi"], "« C'est le mardi, à midi. »"],
      ["Aujourd'hui, dans son cours, il y a :", "aussi des professeurs", ["seulement quatre élèves", "seulement des élèves sourds"], "« Vingt-cinq, avec deux professeurs ! » Bốn người là buổi đầu tiên."],
      ["Pour les élèves, le plus difficile est de :", "ne pas parler", ["dire leur prénom", "venir à midi"], "« Le plus dur, c'est de rester silencieux ! »"],
      ["En mai, le groupe de Jeanne va :", "présenter une chanson", ["jouer une pièce de théâtre", "écrire des blagues"], "« Nous présenterons une chanson avec les mains. »"],
    ] },
  ],
  bai4: {
    dan: DAN4,
    thoai: [
      [["onyx", "Bonsoir, je voudrais une table pour ce soir, pour cinq personnes."], ["coral", "Bien sûr. À vingt heures, ça vous va ?"]],
      [["shimmer", "J'ai peur. C'est la première fois que je prends l'avion."], ["ash", "Ne t'inquiète pas, je suis à côté de toi. Tout ira bien."]],
      [["ash", "Tu préfères la lampe noire ou la blanche ?"], ["nova", "La noire est plus jolie, mais la blanche est moins chère."]],
      [["onyx", "C'est vous qui faites cette musique ? Il est deux heures du matin !"], ["nova", "Oh, pardon ! J'éteins tout de suite."]],
    ],
    tinhHuong: ["Rassurer quelqu'un", "Inviter un ami à dîner", "Se plaindre du bruit", "Acheter un billet d'avion", "Réserver une table", "Comparer deux objets"],
    dap: [4, 0, 5, 2],
  },
};

const d = (chu) => ["sage", chu], SO = ["un", "deux", "trois", "quatre"];
/* Một bài nghe lẻ: đọc câu hỏi, nghe hai lần, như trong đề. */
const motBai = (dan, doc, giay, nghe) => [d(dan), 1, d(doc), giay, "chuong", ...nghe, d("Répondez aux questions."), 15, "chuong", ...nghe, d("Complétez vos réponses."), 15];
const thongBao = (x) => motBai(x.dan, "Lisez les questions.", 30, x.phan.flatMap((p, i) => [d(`Annonce ${SO[i]}.`), 1, ...p, 5]));
export const AM_THANH = {
  gta2kbnghe1tp: thongBao(BAI1.TP), gta2kbnghe1jr: thongBao(BAI1.JR),
  gta2kbnghe4: motBai(DAN4, "Lisez les situations.", 20, BAI4.thoai.flatMap((t, i) => [d(`Dialogue ${SO[i]}.`), 1, ...t, 6])),
  gta2kbnghedotp: kichBan("TP", DO), gta2kbnghedojr: kichBan("JR", DO),
};
const LOI = { ...loiNghe("gta2kbnghedo", DO), gta2kbnghe1tp: BAI1.TP.phan.flat(), gta2kbnghe1jr: BAI1.JR.phan.flat(), gta2kbnghe4: BAI4.thoai.flat() };

const ghep = (g, de, b) => g(de, b.thoai.map((_, i) => `Dialogue ${i + 1}`), b.tinhHuong, b.dap);
export default function khoiBNghe({ them, q, g }) {
  const nghe = (x) => them({ ...x, audio: `${KHO_NGHE}kb-${x.id}.mp3`, loiNghe: LOI[x.id] });
  for (const [i, dt] of ["TP", "JR"].entries()) {
    const k = dt.toLowerCase();
    nghe({ bai: "a2-kb-nghe-1", dt, id: `gta2kbnghe1${k}`, ten: dt === "TP" ? "Ba thông báo: bãi xe, vườn thú, sân bay" : "Ba thông báo: trường học, công viên, sân băng", kyNang: "A2-CO-1", thuTu: 7 + i,
      consigne: ["Écoutez l'enregistrement une seule fois, sans pause : les trois annonces sont lues deux fois. Choisissez la bonne réponse.", "Bấm nghe một lần rồi để chạy đến hết: ba thông báo được đọc hai lần. Chọn câu trả lời đúng."],
      cau: () => BAI1[dt].cau.map((c) => q(...c)) });
    nghe({ bai: "a2-kb-nghe-do", dt, id: `gta2kbnghedo${k}`, ten: `Bài kiểm tra Nghe A2 (${TEN[dt]})`, timeLimit: 25,
      consigne: ["Écoutez l'enregistrement une seule fois, sans pause : chaque document est lu deux fois. Répondez aux questions.", "Bấm nghe một lần rồi để chạy đến hết, không dừng: mỗi tài liệu được đọc hai lần. Trả lời các câu hỏi."],
      cau: () => [...DO[dt].flatMap((x, n) => x.cau.map(([de, ...c]) => q(`Exercice ${n + 1}. ${de}`, ...c))), ghep(g, "Exercice 4. Quelle situation correspond à chaque dialogue ?", DO.bai4)] });
  }
  nghe({ bai: "a2-kb-nghe-4", id: "gta2kbnghe4", ten: "Ghép bốn hội thoại với tình huống", kyNang: "A2-CO-4", thuTu: 6,
    consigne: ["Écoutez les quatre dialogues deux fois et associez chaque dialogue à une situation. Il y a deux situations en trop.", "Nghe bốn hội thoại hai lần và ghép mỗi hội thoại với một tình huống. Có hai tình huống thừa."],
    cau: () => [ghep(g, "Quelle situation correspond à chaque dialogue ?", BAI4)] });
}
