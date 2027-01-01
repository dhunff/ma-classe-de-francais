/* Khối B của Giáo trình A2, kỹ năng Viết (28/12/2026, docs/dan-y-khoi-B-A2.md): V2 thêm cảm nhận, V3 (TP, JR) tìm ý còn
 * thiếu, V4 sửa một bài hoàn chỉnh, và hai đề đo 45 phút. Bài ngắn gắn kyNang của cây A2-PE, đề đo thì không.
 * Tình huống không trùng ba bài kiểm tra chặng và các bài viết của Khối A. */
const TEN = { TP: "Tout public", JR: "Junior" };

const CAM_NHAN = "<p>Samedi, je suis allé avec ma cousine dans une forêt près de Dijon. Nous avons dormi dans une cabane, à dix mètres du sol ! Pour monter, il fallait prendre une longue échelle. <strong>(1)</strong></p><p>Le soir, nous avons mangé des sandwichs. Vers minuit, un animal a marché sur le toit. <strong>(2)</strong></p><p>Le matin, la propriétaire nous a apporté un panier avec du pain chaud et de la confiture. <strong>(3)</strong> Nous sommes partis à onze heures. <strong>(4)</strong></p><p>Vinh</p>";

const SUA = "<p>Salut Inès !</p><p>Samedi, je <strong>(1) suis visité</strong> une ferme avec mes parents. Nous <strong>(2) avons partis</strong> à sept heures. Les animaux étaient très <strong>(3) gentil</strong>. Ma sœur est <strong>(4) tombé</strong> dans l'herbe, mais elle a ri. J'ai pris beaucoup <strong>(5) des</strong> photos. Ma mère avait froid, <strong>(6) mais</strong> elle a acheté un pull. Quand nous sommes rentrés, il <strong>(7) a fait</strong> nuit. <strong>(8) Vous viendrez</strong> avec nous la prochaine fois ?</p><p>Bises,<br />Thu</p>";

const Y = {
  TP: {
    van: "<p><strong>Sujet 1.</strong> <em>Vous recevez ce message : « Bonjour ! Dimanche, nous plantons des arbres dans le jardin du quartier. Vous venez nous aider ? Hélène ». Vous répondez à Hélène. Vous la remerciez, vous acceptez, vous dites ce que vous savez faire et vous posez une question.</em></p>"
      + "<p><strong>Réponse de Khánh</strong></p><p>Bonjour Hélène,<br />Merci beaucoup pour votre message ! J'adore les arbres et votre idée est excellente. J'ai grandi à la campagne, alors je sais planter et arroser. J'ai aussi une petite voiture pour transporter la terre. À quelle heure est-ce que ça commence ?<br />Bonne journée,<br />Khánh</p>"
      + "<p><strong>Sujet 2.</strong> <em>Vous avez dormi chez votre ami Rémi et vous avez emporté ses clés par erreur. Vous lui écrivez. Vous vous excusez, vous expliquez ce qui s'est passé et vous proposez une solution.</em></p>"
      + "<p><strong>Message de Diệp</strong></p><p>Cher Rémi,<br />Je suis vraiment désolée ! Ce matin, j'ai trouvé tes clés dans mon sac. Il faisait encore nuit quand je suis partie et j'ai cru que c'étaient les miennes. J'ai passé une très bonne soirée et ta soupe était délicieuse. J'espère que vous n'êtes pas fâché.<br />Bises,<br />Diệp</p>",
    cau: [
      ["Sujet 1. Combien de choses faut-il faire dans la réponse ?", "Quatre", ["Deux", "Trois"], "Bốn động từ, bốn việc: remerciez, acceptez, dites, posez."],
      ["Sujet 1. Qu'est-ce qui n'est pas demandé ?", "Proposer un autre jour", ["Dire merci à Hélène", "Dire ce qu'on sait faire"], "Đề bảo nhận lời nên không cần đề nghị ngày khác."],
      ["Réponse de Khánh. Qu'est-ce qui manque ?", "Une phrase claire pour accepter", ["Une phrase pour remercier", "Une question pour Hélène"], "Khen ý tưởng hay chưa phải là nhận lời. Hélène vẫn chưa biết Khánh có tới không."],
      ["Réponse de Khánh. Quelle phrase faut-il ajouter ?", "Je viendrai dimanche avec plaisir.", ["Les arbres sont très beaux au printemps.", "Malheureusement, je ne suis pas libre."], "Câu này nhận lời rõ ràng. Câu cuối lại từ chối, trái với đề."],
      ["Message de Diệp. Qu'est-ce qui manque ?", "La solution", ["Les excuses", "L'explication"], "Có xin lỗi (je suis vraiment désolée) và giải thích (il faisait encore nuit), chưa có cách trả chìa khoá."],
      ["Message de Diệp. Quelle phrase faut-il ajouter ?", "Je peux te les rapporter ce soir.", ["Je perds souvent mes affaires au travail.", "Tes clés sont plus lourdes que mes clés."], "Câu này đề nghị một cách giải quyết."],
      ["Message de Diệp. Quelle phrase faut-il corriger ?", "J'espère que vous n'êtes pas fâché.", ["Je suis vraiment désolée !", "Ta soupe était délicieuse."], "Diệp dùng tu với Rémi (tes clés, ta soupe), nên không đổi sang vous."],
    ],
    dien: ["Corrigez la phrase de Diệp : J'espère que ___ pas fâché.", "tu n'es", "Giữ tu tới hết thư: tu n'es pas fâché."],
  },
  JR: {
    van: "<p><strong>Sujet 1.</strong> <em>Tu reçois ce message : « Salut ! Samedi, mon grand-père va nous apprendre à fabriquer un cerf-volant. Il y a encore une place. Tu viens ? Manon ». Tu réponds à Manon. Tu la remercies, tu refuses, tu expliques pourquoi et tu proposes un autre jour.</em></p>"
      + "<p><strong>Réponse de Long</strong></p><p>Salut Manon !<br />Merci beaucoup pour ton message, c'est super gentil ! J'adore les cerfs-volants et j'en ai déjà un rouge. Malheureusement, je ne peux pas venir samedi. Est-ce que ton grand-père sera libre mercredi prochain ? Dis-lui bonjour de ma part !<br />À bientôt,<br />Long</p>"
      + "<p><strong>Sujet 2.</strong> <em>Ta correspondante française, Élise, arrive chez toi jeudi. Tu lui écris un message. Tu dis qui l'attendra à l'aéroport, tu décris ta maison et tu proposes deux activités.</em></p>"
      + "<p><strong>Message de Quân</strong></p><p>Salut Élise !<br />Je suis super content, tu arrives bientôt ! Notre maison est petite, mais elle a un joli jardin. Tu dormiras dans ma chambre et moi, je dormirai avec mon frère. Samedi, nous irons à la piscine avec mes cousins. Vous aimez nager ?<br />À jeudi !<br />Quân</p>",
    cau: [
      ["Sujet 1. Combien de choses faut-il faire dans la réponse ?", "Quatre", ["Deux", "Trois"], "Bốn động từ, bốn việc: remercies, refuses, expliques, proposes."],
      ["Sujet 1. Qu'est-ce qui n'est pas demandé ?", "Dire ce qu'on apportera", ["Dire merci à Manon", "Proposer un autre jour"], "Đề bảo từ chối nên không cần nói sẽ mang gì."],
      ["Réponse de Long. Qu'est-ce qui manque ?", "La raison", ["Le remerciement", "L'autre jour"], "Long nói không tới được nhưng không nói vì sao, trong khi đề có « tu expliques pourquoi »."],
      ["Réponse de Long. Quelle phrase faut-il ajouter ?", "Je dois garder ma petite sœur.", ["Mon cerf-volant vole très haut.", "J'arriverai chez toi à dix heures."], "Câu này nêu lý do. Câu cuối lại nhận lời, trái với đề."],
      ["Message de Quân. Qu'est-ce que Quân n'a pas dit ?", "Qui attendra Élise", ["Comment est la maison", "Où Élise dormira"], "Đề đòi nói ai sẽ đón Élise ở sân bay."],
      ["Message de Quân. Est-ce qu'il y a assez d'activités ?", "Non, il en manque une.", ["Oui, il y en a deux.", "Non, il en manque deux."], "Đề đòi hai hoạt động, Quân mới có một: đi bể bơi."],
      ["Message de Quân. Quelle phrase faut-il corriger ?", "Vous aimez nager ?", ["Tu dormiras dans ma chambre.", "Tu arrives bientôt !"], "Quân dùng tu với Élise, nên không đổi sang vous."],
    ],
    dien: ["Corrigez la question de Quân : ___ nager ?", "Tu aimes|Est-ce que tu aimes|Aimes-tu", "Élise là bạn: tu aimes."],
  },
};

const DO = {
  TP: [
    ["Exercice 1. Vous avez appris à faire quelque chose de nouveau (un plat, une danse, une langue...). Vous écrivez à une amie française. Vous racontez comment vous avez appris et vous dites ce que vous avez ressenti. (60 mots minimum)",
      "Salut Sarah ! Tu ne vas pas me croire : à quarante ans, j'ai enfin appris à nager ! Au début, j'avais très peur et je restais près du bord. Mon professeur était calme et il m'a donné beaucoup de conseils. J'ai travaillé pendant deux mois. Hier, j'ai traversé toute la piscine sans m'arrêter. Mes enfants ont applaudi ! J'étais fatigué, mais très fier, parce que c'était mon rêve depuis longtemps. Et toi, tu as appris quelque chose cette année ? Bises, Toàn"],
    ["Exercice 2. Vous recevez ce message : « Bonjour ! Mon fils Hugo arrive dans votre ville lundi pour ses études. Il ne connaît personne là-bas. Pourriez-vous l'aider un peu les premiers jours ? Martine ». Vous répondez à Martine. Vous acceptez, vous proposez deux choses pour aider Hugo, vous donnez un conseil et vous posez une question. (60 mots minimum)",
      "Bonjour Martine, Bien sûr, j'aiderai Hugo avec plaisir ! Lundi, je peux aller le chercher à la gare en voiture. Mardi, nous visiterons le quartier de l'université et je lui montrerai un bon marché. J'ai un petit conseil : il doit apporter un vêtement pour la pluie, parce qu'il pleut souvent en ce moment. J'ai aussi une question : à quelle heure est-ce que son train arrive ? Donnez-lui mon numéro de téléphone. À bientôt, Loan"],
  ],
  JR: [
    ["Exercice 1. Tu as passé une journée au travail d'un adulte de ta famille. Tu écris à ton amie française. Tu racontes cette journée et tu dis ce que tu as ressenti. (60 mots minimum)",
      "Salut Emma ! Vendredi, il n'y avait pas cours, alors je suis allé au travail de ma tante. Elle est boulangère ! Nous nous sommes levés à quatre heures et il faisait encore nuit. D'abord, j'ai regardé les machines. Ensuite, ma tante m'a montré comment faire des croissants. Les miens étaient un peu bizarres, mais on les a mangés quand même. J'étais très fatigué, mais j'ai adoré cette journée parce que tout sentait bon. Et tes parents, qu'est-ce qu'ils font ? Bises, Khang"],
    ["Exercice 2. Tu reçois ce message : « Salut ! Lundi, je dois parler de ton pays devant ma classe. Tu peux m'aider ? Qu'est-ce que je peux montrer ? Gabin ». Tu réponds à Gabin. Tu acceptes, tu proposes deux idées, tu expliques pourquoi elles sont intéressantes et tu poses une question. (60 mots minimum)",
      "Salut Gabin ! Oui, je vais t'aider avec plaisir ! D'abord, tu peux montrer des photos du Têt. C'est notre plus grande fête et les rues sont pleines de fleurs. Ensuite, tu peux parler du marché sur l'eau : les gens vendent des fruits dans leurs bateaux ! C'est intéressant parce que ça n'existe pas dans ta ville. Je t'enverrai mes photos ce soir. Combien de temps est-ce que tu dois parler ? Bon courage pour lundi ! Yến"],
  ],
};

export default function khoiBViet({ them, q, d, v }) {
  them({ bai: "a2-kb-viet-2", id: "gta2kbviet2", ten: "Une nuit dans les arbres : ajoutez des impressions", kyNang: "A2-PE-2", thuTu: 5, van: CAM_NHAN,
    consigne: ["Vinh raconte son week-end, mais il ne donne pas ses impressions. Aidez-le à compléter son texte.", "Vinh kể về cuối tuần nhưng chưa nêu cảm nhận. Hãy giúp Vinh viết thêm."],
    cau: () => [
      q("Qu'est-ce qui manque dans le texte de Vinh ?", "Ce qu'il a pensé et pourquoi", ["Le lieu et le jour de la sortie", "Les activités du week-end"], "Có ngày, nơi và các việc đã làm, nhưng không có câu nào cho biết Vinh thấy thế nào."),
      q("En (1), quelle phrase donne une impression et une raison ?", "J'avais peur parce qu'elle bougeait.", ["Cette échelle mesurait dix mètres.", "Ensuite, j'ai monté nos deux sacs."], "« J'avais peur » là cảm nhận, « parce qu'elle bougeait » là lý do. Hai câu kia chỉ kể thêm sự việc."),
      q("En (2), quelle phrase va bien avec l'histoire ?", "J'étais inquiet, mais c'était un écureuil !", ["J'étais inquiet, parce que je n'avais plus faim.", "L'animal est resté là une demi-heure."], "Lo vì tiếng động trên mái, rồi hoá ra là con sóc. « Je n'avais plus faim » không giải thích được vì sao lo."),
      q("En (3), quelle phrase va bien avec l'histoire ?", "J'ai trouvé cette dame très gentille.", ["J'étais déçu de ne rien manger.", "Le panier était sur la table."], "Bà chủ mang đồ ăn sáng tới nên Vinh thấy bà tốt bụng. Câu cuối chỉ tả, không nêu cảm nhận."),
      q("En (4), quelle phrase finit bien le texte ?", "C'était une nuit magnifique.", ["C'est une nuit magnifique.", "Ce sera une nuit magnifique."], "Chuyến đi đã qua: nhận xét bằng imparfait, « c'était »."),
      d("J'ai bien dormi ___ le lit était confortable. (vì)", "parce que|car|puisque", "Sau « parce que » là một câu đầy đủ nêu lý do."),
      d("J'ai ___ la cabane très jolie. (thấy, nhận xét)", "trouvé", "« J'ai trouvé » + danh từ + tính từ: nêu nhận xét về một thứ."),
      v("Réécrivez le texte de Vinh. Gardez l'histoire et ajoutez au moins trois impressions, avec une raison pour chacune. (60 mots minimum)", "Samedi, je suis allé avec ma cousine dans une forêt près de Dijon. Nous avons dormi dans une cabane, à dix mètres du sol ! J'avais peur de monter parce que l'échelle bougeait. Vers minuit, un animal a marché sur le toit. J'étais inquiet, mais c'était seulement un écureuil. Le matin, la propriétaire nous a apporté du pain chaud. Je l'ai trouvée très gentille parce qu'elle s'est levée tôt pour nous. C'était une nuit magnifique !"),
    ] });
  for (const [i, dt] of ["TP", "JR"].entries()) {
    const k = dt.toLowerCase(), y = Y[dt];
    them({ bai: "a2-kb-viet-3", dt, id: `gta2kbviet3${k}`, ten: `Qu'est-ce qui manque dans le message ? (${TEN[dt]})`, kyNang: "A2-PE-3", thuTu: 6 + i, van: y.van,
      consigne: ["Lisez les sujets et les messages. Trouvez ce qui manque, puis corrigez.", "Đọc đề và bài viết. Tìm ý còn thiếu rồi sửa."],
      cau: () => [...y.cau.map((c) => q(...c)), d(...y.dien, true)] });
    them({ bai: "a2-kb-viet-do", dt, id: `gta2kbvietdo${k}`, ten: `Bài kiểm tra Viết A2 (${TEN[dt]})`, timeLimit: 45,
      consigne: ["Vous avez quarante-cinq minutes pour écrire les deux textes. Chaque texte fait soixante mots minimum.", "Bạn có bốn mươi lăm phút để viết cả hai bài. Mỗi bài ít nhất sáu mươi từ."],
      cau: () => DO[dt].map(([de, m]) => v(de, m)) });
  }
  them({ bai: "a2-kb-viet-4", id: "gta2kbviet4", ten: "Relisez le message de Thu", kyNang: "A2-PE-5", thuTu: 7, van: SUA,
    consigne: ["Thu est une fille. Elle écrit à son amie Inès. Il y a huit erreurs dans son message : corrigez-les.", "Thu là con gái, viết cho bạn là Inès. Bài có tám lỗi: hãy sửa từng lỗi."],
    cau: () => [
      d("(1) Samedi, ___ visité une ferme.", "j'ai", "« visiter » đi với avoir: j'ai visité.", true),
      d("(2) Nous ___ partis à sept heures.", "sommes", "« partir » đi với être: nous sommes partis.", true),
      d("(3) Les animaux étaient très ___.", "gentils", "« Les animaux » là giống đực số nhiều: thêm s.", true),
      d("(4) Ma sœur est ___ dans l'herbe.", "tombée", "Sau être, phân từ hợp với chủ ngữ « ma sœur »: thêm e.", true),
      d("(5) J'ai pris beaucoup ___ photos.", "de", "Sau « beaucoup » luôn là « de », không có « les ».", true),
      d("(6) Ma mère avait froid, ___ elle a acheté un pull.", "alors|donc", "Mua áo là kết quả của việc bị lạnh. « mais » nối hai ý trái nhau.", true),
      d("(7) Quand nous sommes rentrés, il ___ nuit.", "faisait", "Tả cảnh lúc về tới nhà: imparfait.", true),
      d("(8) ___ avec nous la prochaine fois ? (venir, futur)", "Tu viendras|Viendras-tu|Est-ce que tu viendras", "Inès là bạn của Thu: dùng tu.", true),
      q("Le sujet demande 60 mots. Le message de Thu en a un peu plus. Que fait-elle pendant les cinq dernières minutes ?", "Elle relit son message.", ["Elle recopie le sujet.", "Elle écrit une autre histoire."], "Đủ từ rồi thì dành thời gian đọc soát: đủ việc, động từ, giống và số, người đọc."),
    ] });
}
