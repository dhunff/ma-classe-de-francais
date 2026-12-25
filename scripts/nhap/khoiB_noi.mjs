/* Khối B, kỹ năng Nói (25/12/2026): 12 thẻ câu hỏi (bốc 6) và 2 đề đo, mỗi thứ một bản TP, một bản JR.
   gt_a1.mjs nạp file này; dàn ý ở docs/dan-y-khoi-B-A1.md. Câu mẫu nằm ở answer_key, chỉ hiện sau khi nộp. */

/* Nói bài 2: thẻ theo Chủ đề 7 đến 9 (giải trí, quần áo, sức khoẻ, dự định). */
export const THE_BAI_2 = {
  TP: [["Randonnée ?", "Où est-ce que vous faites de la randonnée ?"], ["Télévision ?", "Qu'est-ce que vous regardez à la télévision ?"], ["Soleil ?", "Qu'est-ce que vous faites quand il y a du soleil ?"], ["Manteau ?", "De quelle couleur est votre manteau ?"],
    ["Magasin ?", "Dans quel magasin est-ce que vous achetez vos vêtements ?"], ["Pharmacie ?", "Est-ce qu'il y a une pharmacie près de chez vous ?"], ["Dormir ?", "Combien d'heures est-ce que vous dormez ?"], ["Hôtel ?", "Est-ce que vous préférez l'hôtel ou le camping ?"],
    ["Avion ?", "Est-ce que vous prenez souvent l'avion ?"], ["Hier soir ?", "Qu'est-ce que vous avez fait hier soir ?"], ["Été ?", "Où est-ce que vous allez partir cet été ?"], ["Projet ?", "Quels sont vos projets pour l'année prochaine ?"]],
  JR: [["Piscine ?", "Quand est-ce que vous allez à la piscine ?"], ["Jeux vidéo ?", "Est-ce que vous jouez à des jeux vidéo ?"], ["Neige ?", "Est-ce que vous aimez la neige ?"], ["Baskets ?", "De quelle couleur sont vos baskets ?"],
    ["Robe ou pantalon ?", "Est-ce que vous préférez les robes ou les pantalons ?"], ["Dentiste ?", "Quand est-ce que vous allez chez le dentiste ?"], ["Dormir ?", "À quelle heure est-ce que vous dormez ?"], ["Plage ?", "Avec qui est-ce que vous allez à la plage ?"],
    ["Camping ?", "Où est-ce que vous faites du camping ?"], ["Samedi dernier ?", "Qu'est-ce que vous avez fait samedi dernier ?"], ["Été ?", "Qu'est-ce que vous allez faire cet été ?"], ["Rêve ?", "Quel est votre rêve ?"]],
};

/* Bài đo: phần 1 (6 câu hỏi), phần 2 (12 thẻ, bốc 6), phần 3 (thẻ thí sinh, bảng giá, 6 lời giám khảo). */
export const DO_NOI = {
  TP: {
    hoi: [["Bonjour ! Comment allez-vous ?", "Bonjour ! Je vais bien, merci. Et vous ?"], ["Présentez-vous, s'il vous plaît.", "Je m'appelle Minh Tran. J'ai vingt-six ans. Je suis vietnamien et je suis infirmier."],
      ["Votre nom, comment ça s'écrit ?", "Ça s'écrit T, R, A, N."], ["Parlez-moi de votre famille.", "J'habite avec mes parents et ma sœur. Ma sœur a dix-huit ans, elle est étudiante."],
      ["Qu'est-ce que vous faites le matin ?", "Je me lève à six heures et je prends un café. Après, je vais au travail en bus."], ["Pourquoi est-ce que vous apprenez le français ?", "J'apprends le français parce que je voudrais travailler en France."]],
    the: [["Prénom ?", "Quel est votre prénom ?"], ["Animal ?", "Est-ce que vous avez un animal ?"], ["Petit-déjeuner ?", "Qu'est-ce que vous prenez au petit-déjeuner ?"], ["Appartement ?", "Combien de pièces est-ce qu'il y a dans votre appartement ?"],
      ["Voiture ?", "De quelle couleur est votre voiture ?"], ["Langues ?", "Quelles langues est-ce que vous parlez ?"], ["Photo ?", "Est-ce que vous aimez faire des photos ?"], ["Marché ?", "Quel jour est-ce que vous allez au marché ?"],
      ["Soir ?", "Qu'est-ce que vous faites le soir ?"], ["Enfants ?", "Est-ce que vous avez des enfants ?"], ["Fruits ?", "Quel est votre fruit préféré ?"], ["Quartier ?", "Comment est votre quartier ?"]],
    carte: "Vous êtes invité(e) à dîner chez des amis français. Vous êtes chez le fleuriste. Vous achetez des fleurs. Vous posez des questions sur les prix et vous payez.",
    gia: ["une rose : 3 €", "un bouquet de tulipes : 12 €", "une plante verte : 18 €", "une carte : 2 €"],
    loi: [["Bonjour ! Je peux vous aider ?", "Bonjour madame ! Je voudrais des fleurs pour une amie, s'il vous plaît."], ["Bien sûr. J'ai des roses et des tulipes. Qu'est-ce que vous préférez ?", "Je préfère les tulipes. Le bouquet coûte combien ?"],
      ["Le bouquet est à 12 euros. Vous prenez combien de bouquets ?", "Je prends un bouquet, s'il vous plaît."], ["Très bien. Vous voulez une carte avec les fleurs ?", "Oui, je voudrais une carte. Ça fait combien ?"],
      ["Ça fait 14 euros. Vous payez comment ?", "En espèces. Voilà 20 euros."], ["Merci. Voilà votre monnaie : 6 euros.", "Merci beaucoup, madame. Bonne journée, au revoir !"]],
  },
  JR: {
    hoi: [["Bonjour ! Comment ça va ?", "Bonjour ! Ça va bien, merci. Et vous ?"], ["Présente-toi, s'il te plaît.", "Je m'appelle An Le. J'ai treize ans. Je suis vietnamienne et je suis au collège."],
      ["Ton nom, comment ça s'écrit ?", "Ça s'écrit L, E."], ["Parle-moi de ta famille.", "J'habite avec mes parents et mon frère. Mon frère a huit ans, il est très drôle."],
      ["Qu'est-ce que tu fais après l'école ?", "Je fais mes devoirs et je joue au badminton avec mes amis."], ["Quelle est ta matière préférée ? Pourquoi ?", "Ma matière préférée est le dessin parce que c'est amusant."]],
    the: [["Prénom ?", "Quel est votre prénom ?"], ["Chat ?", "Est-ce que vous avez un chat ?"], ["Frère ?", "Est-ce que vous avez un frère ?"], ["Maison ?", "Comment est votre maison ?"],
      ["Bus ?", "Est-ce que vous prenez le bus ?"], ["Dessert ?", "Quel est votre dessert préféré ?"], ["Téléphone ?", "Quel est votre numéro de téléphone ?"], ["Lecture ?", "Qu'est-ce que vous aimez lire ?"],
      ["Dessin ?", "Est-ce que vous aimez dessiner ?"], ["Dimanche ?", "Qu'est-ce que vous faites le dimanche ?"], ["Ville ?", "Dans quelle ville est-ce que vous habitez ?"], ["Couleur ?", "Quelle est votre couleur préférée ?"]],
    carte: "Tu es en France pour une semaine. Tu es dans une papeterie. Tu achètes des cahiers et une trousse. Tu poses des questions sur les prix et tu paies.",
    gia: ["un cahier : 2 €", "une trousse : 8 €", "un stylo : 1,50 €", "un sac à dos : 25 €"],
    loi: [["Bonjour ! Tu cherches quelque chose ?", "Bonjour ! Je voudrais des cahiers et une trousse, s'il vous plaît."], ["D'accord. Tu veux combien de cahiers ?", "Je voudrais trois cahiers. C'est combien ?"],
      ["Un cahier coûte 2 euros. Et pour la trousse, tu préfères la bleue ou la rouge ?", "Je préfère la bleue. Elle coûte combien ?"], ["Elle est à 8 euros. C'est tout ?", "Oui, c'est tout. Ça fait combien, s'il vous plaît ?"],
      ["Ça fait 14 euros.", "Voilà 20 euros."], ["Et voilà ta monnaie : 6 euros. Bonne journée !", "Merci beaucoup, au revoir !"]],
  },
};
