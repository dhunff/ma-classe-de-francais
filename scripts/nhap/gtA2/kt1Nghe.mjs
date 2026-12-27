/* Phần Nghe của Kiểm tra giữa chặng 1, Giáo trình A2 (27/12/2026): lời thoại VÀ câu hỏi. kt1.mjs lấy câu hỏi,
 * scripts/nhap/a2_nghe.mjs lấy lời để tạo file âm thanh. Đúng đề A2 mới: bài 1 thông báo, bài 2 tin nhắn thoại,
 * bài 3 radio (mỗi bài 6 câu A, B, C), bài 4 ghép 4 hội thoại với 6 tình huống (dùng chung TP và JR).
 * Giọng: sage lời dẫn (Estelle), nova coral shimmer nữ, ash onyx nam; bảng giọng ở pocket_tao.py.
 * Câu: [đề, đáp án đúng, [sai, sai], lời giải]. Số trong lời đọc viết bằng CHỮ. */
export const KHO_NGHE = "https://cdszvnuaibnnkrvynyck.supabase.co/storage/v1/object/public/nghe/";

export const KT1_NGHE = {
  TP: [
    { dan: "Exercice un. Vous écoutez trois annonces dans des lieux publics.",
      phan: [
        [["coral", "Mesdames, messieurs, votre attention, s'il vous plaît. Le guichet numéro deux est fermé cet après-midi. Pour les cartes de bibliothèque, allez au guichet numéro cinq, au premier étage. N'oubliez pas votre justificatif de domicile. Merci de votre patience."]],
        [["ash", "Chers clients, c'est la semaine des petits prix ! Tous les canapés sont à moitié prix, et les étagères blanches coûtent seulement vingt euros. Attention, l'ascenseur est en panne : prenez l'escalier, près de la sortie. Bonne visite !"]],
        [["nova", "Mesdames et messieurs, il y a des travaux dans le centre-ville. Aujourd'hui, notre bus ne s'arrête pas au carrefour de la Poste. Pour aller au marché, descendez à l'arrêt Mairie et marchez cinq minutes. Demain matin, tout est normal."]],
      ],
      cau: [
        ["Annonce 1. Pour une carte de bibliothèque, où faut-il aller ?", "Au guichet 5", ["Au guichet 2", "À la poste"], "Quầy 2 đóng cửa chiều nay: « allez au guichet numéro cinq »."],
        ["Annonce 1. Qu'est-ce qu'il faut apporter ?", "Un justificatif de domicile", ["Une photo", "Un passeport"], "« N'oubliez pas votre justificatif de domicile. »"],
        ["Annonce 2. Qu'est-ce qui coûte deux fois moins cher ?", "Les canapés", ["Les étagères", "Les tapis"], "« Tous les canapés sont à moitié prix. » Kệ thì giá 20 euro."],
        ["Annonce 2. Pourquoi faut-il prendre l'escalier ?", "L'ascenseur ne marche pas", ["Le magasin va fermer", "Il y a trop de monde"], "« L'ascenseur est en panne. »"],
        ["Annonce 3. Quel est le problème ?", "Le bus ne passe pas à un arrêt", ["Le bus est en retard", "Le marché est fermé"], "« Notre bus ne s'arrête pas au carrefour de la Poste. »"],
        ["Annonce 3. Combien de temps faut-il marcher pour aller au marché ?", "Cinq minutes", ["Quinze minutes", "Une demi-heure"], "« Descendez à l'arrêt Mairie et marchez cinq minutes. »"],
      ] },
    { dan: "Exercice deux. Vous écoutez ce message sur votre répondeur téléphonique.",
      phan: [[
        ["onyx", "Bonjour, c'est Paul Girard, votre propriétaire. J'ai bien reçu votre message pour la fuite d'eau dans la cuisine. J'ai appelé le plombier ce matin. Il voulait venir mardi, mais je ne suis pas libre ce jour-là. Alors, il passe mercredi, à quatorze heures."],
        ["onyx", "Avant son arrivée, videz le placard sous l'évier, s'il vous plaît. Pour la facture, ne vous inquiétez pas, je paie tout. Ah, une dernière chose : vos voisins du dessus viennent d'avoir un bébé, et ils s'excusent pour le bruit. Rappelez-moi ce soir, après dix-neuf heures. Au revoir !"],
      ]],
      cau: [
        ["Qui laisse ce message ?", "Le propriétaire", ["Le plombier", "Un voisin"], "« C'est Paul Girard, votre propriétaire. »"],
        ["Pourquoi le plombier vient-il ?", "Il y a une fuite d'eau", ["La douche est froide", "Le chauffage est cassé"], "« La fuite d'eau dans la cuisine. »"],
        ["Quand le plombier passe-t-il ?", "Mercredi à 14 h", ["Mardi à 14 h", "Mercredi à 19 h"], "Thứ ba chủ nhà bận nên đổi sang thứ tư. 19 giờ là giờ gọi lại."],
        ["Qu'est-ce que vous devez faire avant ?", "Vider un placard", ["Acheter un évier", "Appeler le plombier"], "« Videz le placard sous l'évier. »"],
        ["Qui paie la réparation ?", "Monsieur Girard", ["Vous", "Les voisins"], "« Je paie tout. »"],
        ["Pourquoi les voisins s'excusent-ils ?", "Leur bébé fait du bruit", ["Ils ont fait une fête", "Ils ont cassé la porte"], "« Vos voisins viennent d'avoir un bébé. »"],
      ] },
    { dan: "Exercice trois. Vous écoutez cette émission à la radio.",
      phan: [[
        ["coral", "Bonjour à tous ! Notre invité s'appelle Marc. Marc, vous avez quitté Paris il y a trois ans. Pourquoi ?"],
        ["ash", "J'habitais dans un studio bruyant et je travaillais dans une banque. J'étais toujours fatigué. Un jour, je suis allé voir ma sœur dans son village, et j'ai adoré cet endroit !"],
        ["coral", "Et qu'est-ce que vous faites maintenant ?"],
        ["ash", "J'ai ouvert un café avec des livres, sur la place. Les gens y viennent un peu pour lire, mais surtout pour discuter. Je connais tous mes clients !"],
        ["coral", "C'était facile, au début ?"],
        ["ash", "Pas du tout ! Le premier hiver, le chauffage ne marchait pas et il faisait très froid. Heureusement, mes voisins m'ont aidé. Ils ont apporté des livres et des chaises."],
        ["coral", "Est-ce que Paris vous manque ?"],
        ["ash", "Le cinéma me manque un peu. Ici, le plus proche est à quarante kilomètres. Mais je suis plus heureux qu'avant, et je reste !"],
      ]],
      cau: [
        ["Quand il habitait à Paris, Marc travaillait :", "dans une banque", ["dans un café", "dans une librairie"], "« Je travaillais dans une banque. » Quán cà phê là việc bây giờ."],
        ["Pourquoi Marc est-il allé au village la première fois ?", "Pour voir sa sœur", ["Pour acheter une maison", "Pour chercher du travail"], "« Je suis allé voir ma sœur dans son village. »"],
        ["Les clients viennent au café surtout pour :", "parler", ["lire", "dîner"], "« Un peu pour lire, mais surtout pour discuter. » Đáp án nằm sau chữ mais."],
        ["Quel problème Marc a-t-il eu le premier hiver ?", "Il avait froid", ["Il était malade", "Il n'avait plus de livres"], "« Le chauffage ne marchait pas. »"],
        ["Qui a aidé Marc ?", "Des voisins", ["Des collègues", "Des journalistes"], "« Mes voisins m'ont aidé. »"],
        ["Aujourd'hui, Marc veut :", "rester au village", ["retourner à Paris", "ouvrir un cinéma"], "« Je suis plus heureux qu'avant, et je reste ! »"],
      ] },
  ],
  JR: [
    { dan: "Exercice un. Vous écoutez trois annonces dans des lieux publics.",
      phan: [
        [["coral", "Bonjour à tous. Aujourd'hui, le professeur de musique est absent. À dix heures, les élèves de la classe de Madame Petit vont à la bibliothèque, au deuxième étage. Le cours de sport a lieu à onze heures, comme d'habitude. Bonne journée !"]],
        [["ash", "Bonjour et bienvenue à la piscine ! Attention, les placards ne ferment plus. Laissez vos sacs à l'accueil, c'est gratuit. Le grand bassin ferme à dix-sept heures, mais vous pouvez nager dans le petit bassin jusqu'à dix-huit heures trente."]],
        [["nova", "Bienvenue à la fête du quartier ! Le concert des collégiens commence dans dix minutes, sur la grande place. Nous avons aussi trouvé un sac à dos bleu près du carrefour. C'est votre sac ? Venez à la mairie. Bonne fête à tous !"]],
      ],
      cau: [
        ["Annonce 1. Qui n'est pas au collège aujourd'hui ?", "Le professeur de musique", ["Le professeur de sport", "Madame Petit"], "« Le professeur de musique est absent. »"],
        ["Annonce 1. À dix heures, où vont les élèves ?", "À la bibliothèque", ["Dans la salle de musique", "Dans la cour"], "« À dix heures, les élèves vont à la bibliothèque. »"],
        ["Annonce 2. Où faut-il laisser son sac ?", "À l'accueil", ["Dans un placard", "Près du bassin"], "Tủ không khoá được nữa: « Laissez vos sacs à l'accueil. »"],
        ["Annonce 2. À dix-huit heures, on peut nager :", "dans le petit bassin", ["dans le grand bassin", "dans les deux bassins"], "Bể lớn đóng lúc 17 giờ, bể nhỏ mở tới 18 giờ 30."],
        ["Annonce 3. Qu'est-ce qui va commencer ?", "Un concert", ["Un match", "Un film"], "« Le concert des collégiens commence dans dix minutes. »"],
        ["Annonce 3. On a trouvé :", "un sac", ["un téléphone", "un vélo"], "« Nous avons trouvé un sac à dos bleu. »"],
      ] },
    { dan: "Exercice deux. Vous écoutez ce message sur votre répondeur téléphonique.",
      phan: [[
        ["shimmer", "Salut, c'est Inès ! On a enfin déménagé samedi. Mon nouvel appartement est plus petit que l'ancien, mais j'ai ma propre chambre. Je ne dors plus avec ma sœur ! Dimanche, mon père et moi, nous avons peint les murs en vert. Il est tombé dans la peinture et j'ai ri toute la journée !"],
        ["shimmer", "Mais j'ai un problème : je n'ai pas encore Internet, et nous avons un exposé jeudi. Est-ce que je peux travailler chez toi mercredi après-midi ? J'apporte les gâteaux de ma grand-mère. Appelle-moi ce soir, mais avant vingt et une heures. Bisous !"],
      ]],
      cau: [
        ["Quand Inès a-t-elle déménagé ?", "Samedi", ["Dimanche", "Mercredi"], "« On a enfin déménagé samedi. » Chủ nhật là ngày sơn tường."],
        ["Pourquoi Inès est-elle contente ?", "Elle a une chambre pour elle", ["Son appartement est plus grand", "Sa sœur est partie"], "« J'ai ma propre chambre. » Căn hộ thì nhỏ hơn căn cũ."],
        ["Qu'est-ce qu'Inès a fait dimanche ?", "De la peinture", ["Des gâteaux", "Un exposé"], "« Nous avons peint les murs en vert. »"],
        ["Quel est le problème d'Inès ?", "Elle n'a pas Internet", ["Elle a perdu son exposé", "Elle dort mal"], "« Je n'ai pas encore Internet. »"],
        ["Inès voudrait :", "venir chez vous", ["vous inviter chez elle", "aller chez sa grand-mère"], "« Est-ce que je peux travailler chez toi mercredi après-midi ? »"],
        ["Quand devez-vous appeler Inès ?", "Avant 21 h", ["Après 21 h", "Mercredi après-midi"], "« Appelle-moi ce soir, mais avant vingt et une heures. »"],
      ] },
    { dan: "Exercice trois. Vous écoutez cette émission à la radio.",
      phan: [[
        ["coral", "Bienvenue sur Radio Collège ! Aujourd'hui, nous parlons avec Lola, quatorze ans. Lola, tu viens de jouer dans un film. Comment c'est arrivé ?"],
        ["shimmer", "Par hasard ! Ma cousine voulait essayer, mais elle avait peur d'y aller seule. Alors, je suis venue avec elle. Et ils m'ont choisie, moi !"],
        ["coral", "Ta cousine était en colère ?"],
        ["shimmer", "Elle était un peu triste le premier jour. Mais on s'entend très bien, et maintenant, elle est très fière de moi."],
        ["coral", "Quel est ton meilleur souvenir ?"],
        ["shimmer", "Le dernier jour. Nous étions à la plage, il faisait très froid et je devais nager ! À la fin, toute l'équipe a applaudi."],
        ["coral", "Et le plus difficile, c'était quoi ?"],
        ["shimmer", "Me lever à cinq heures tous les matins ! Je m'endormais partout, même pendant le déjeuner."],
        ["coral", "Alors, tu veux devenir actrice ?"],
        ["shimmer", "Non, je veux être vétérinaire, parce que j'adore les animaux. Le film, c'était pour les vacances !"],
      ]],
      cau: [
        ["La première fois, Lola est venue pour :", "accompagner sa cousine", ["devenir actrice", "voir une chanteuse"], "« Elle avait peur d'y aller seule. Alors, je suis venue avec elle. »"],
        ["Aujourd'hui, Lola et sa cousine :", "s'entendent bien", ["ne se parlent plus", "se disputent souvent"], "« On s'entend très bien. »"],
        ["Où était Lola le dernier jour du film ?", "À la plage", ["À la piscine", "À la montagne"], "« Nous étions à la plage. »"],
        ["Ce jour-là, quel temps faisait-il ?", "Il faisait froid", ["Il faisait chaud", "Il neigeait"], "« Il faisait très froid et je devais nager ! »"],
        ["Qu'est-ce qui était difficile pour Lola ?", "Se lever tôt", ["Apprendre son texte", "Manger avec l'équipe"], "« Me lever à cinq heures tous les matins ! »"],
        ["Plus tard, Lola veut s'occuper :", "des animaux", ["des enfants", "du cinéma"], "« Je veux être vétérinaire. »"],
      ] },
  ],
  bai4: {
    dan: "Exercice quatre. Vous écoutez quatre dialogues. Associez chaque dialogue à une situation. Attention, il y a six situations, mais seulement quatre dialogues.",
    thoai: [
      [["nova", "Tu te souviens de notre maison à la campagne ?"], ["ash", "Oh oui ! On jouait dans le jardin toute la journée."]],
      [["onyx", "Excusez-moi, madame, je cherche la poste."], ["coral", "Prenez la deuxième rue à gauche. C'est à côté de la banque."]],
      [["shimmer", "Tu peux me prêter ton vélo pour demain ?"], ["ash", "D'accord, mais fais attention, il est tout neuf !"]],
      [["onyx", "La douche est froide depuis trois jours, madame."], ["nova", "Je suis vraiment désolée. J'appelle quelqu'un tout de suite."]],
    ],
    tinhHuong: ["Emprunter quelque chose", "Refuser une invitation", "Parler d'un souvenir", "Signaler un problème", "Féliciter quelqu'un", "Demander son chemin"],
    dap: [2, 5, 0, 3],
  },
};

/* Kịch bản âm thanh: [giọng, lời] | số giây lặng. Mỗi bài nghe hai lần, có giờ đọc câu hỏi như phòng thi. */
const d = (chu) => ["sage", chu];
const SO = ["un", "deux", "trois", "quatre"];
export const kichBan = (dt, de = KT1_NGHE) => {
  const bai = de[dt], b4 = de.bai4;
  const nghe = (x) => (x.phan.length === 1 ? x.phan[0] : x.phan.flatMap((p, i) => [d(`Annonce ${SO[i]}.`), 1, ...p, 5]));
  const noi = b4.thoai.flatMap((t, i) => [d(`Dialogue ${SO[i]}.`), 1, ...t, 6]);
  return [
    d("Compréhension de l'oral. Vous allez écouter plusieurs documents. Il y a deux écoutes. Avant chaque écoute, vous entendez une sonnerie."), 2,
    ...bai.flatMap((x) => [d(x.dan), 1, d("Lisez les questions."), 30, "chuong", ...nghe(x), d("Répondez aux questions."), 15, "chuong", ...nghe(x), d("Complétez vos réponses."), 20]),
    d(b4.dan), 1, d("Lisez les situations."), 20, "chuong", ...noi, "chuong", ...noi, d("Complétez vos réponses."), 20,
    d("L'épreuve de compréhension de l'oral est terminée."),
  ];
};
export const AM_THANH = { gta2kt1nghetp: kichBan("TP"), gta2kt1nghejr: kichBan("JR") };
/* Lời nghe chép lại (bảng loi_nghe, chỉ xem sau khi nộp): bỏ lời giám thị và lượt nghe thứ hai. */
export const loiNghe = (tien, de) => Object.fromEntries(["TP", "JR"].map((dt) => [`${tien}${dt.toLowerCase()}`, [...de[dt].flatMap((x) => x.phan.flat()), ...de.bai4.thoai.flat()]]));
export const LOI_NGHE = loiNghe("gta2kt1nghe", KT1_NGHE);
