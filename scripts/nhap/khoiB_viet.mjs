/* Khối B, kỹ năng Viết (25/12/2026): nội dung bài tập và 2 đề đo. gt_a1.mjs nạp file này; dàn ý ở docs/dan-y-khoi-B-A1.md. */

/* Viết bài 2: hai đề, hai bài làm còn thiếu ý. */
export const TACH_Y = {
  van: "<p><strong>Sujet 1.</strong> <em>C'est l'anniversaire de votre amie Léa samedi. Vous écrivez un message à votre ami Marc : vous l'invitez à la fête, vous donnez l'heure et le lieu, et vous lui demandez d'apporter quelque chose. (40 mots minimum)</em></p>"
    + "<p><strong>Message de Nam</strong></p><p>Salut Marc ! Samedi, c'est l'anniversaire de Léa. On fait une petite fête chez moi et tu es invité ! Il y a de la musique et un grand gâteau au chocolat. Tu peux apporter des boissons, s'il te plaît ? À samedi ! Nam</p>"
    + "<p><strong>Sujet 2.</strong> <em>Vous êtes en vacances. Vous écrivez une carte postale à votre professeure de français, Madame Petit. Vous dites où vous êtes, avec qui, et ce que vous faites. (40 mots minimum)</em></p>"
    + "<p><strong>Carte de Hoa</strong></p><p>Salut ! Je suis à Đà Nẵng. Il fait beau et la mer est belle. Le matin, je vais à la plage et le soir, je mange du poisson au restaurant. J'aime beaucoup cette ville parce qu'elle est calme. Et vous, vous êtes en vacances ? Au revoir, Hoa</p>",
  cau: [
    ["Sujet 1. Vous écrivez à qui ?", ["à Marc", "à Léa", "à Nam"], "Đề ghi « un message à votre ami Marc ». Léa là người có sinh nhật."],
    ["Sujet 1. Quelle information n'est pas demandée ?", ["l'âge de Léa", "le lieu de la fête", "l'heure de la fête"], "Đề đòi giờ và nơi, không đòi tuổi của Léa."],
    ["Message de Nam. Quelle information manque ?", ["l'heure", "le lieu", "le jour"], "Có ngày (samedi) và nơi (chez moi), nhưng chưa có giờ."],
    ["Message de Nam. Quelle phrase faut-il ajouter ?", ["La fête commence à 19 h.", "J'aime beaucoup le chocolat.", "Léa est très sympa."], "Câu này thêm đúng ý đang thiếu: giờ của bữa tiệc."],
    ["Carte de Hoa. Quelle information manque ?", ["avec qui elle est", "où elle est", "ce qu'elle fait"], "Có nơi (Đà Nẵng) và hoạt động, nhưng không nói đi với ai."],
    ["Carte de Hoa. Quelle phrase faut-il ajouter ?", ["Je suis ici avec mes parents.", "Il y a beaucoup de restaurants.", "Il fait très chaud aujourd'hui."], "Câu này trả lời ý « avec qui » của đề."],
    ["Carte de Hoa. Quel est le bon début ?", ["Bonjour Madame,", "Coucou !", "Salut Petit !"], "Viết cho cô giáo và dùng vous thì chào « Bonjour Madame, »."],
    ["Vous avez écrit seulement 30 mots. Que faites-vous ?", ["J'ajoute un détail pour chaque idée du sujet.", "Je copie le sujet dans mon message.", "J'écris deux fois la même phrase."], "Thêm chi tiết cho từng ý. Chép đề hay lặp câu không giúp thêm điểm."],
  ],
};

/* Viết bài 3: kể việc đã làm và sắp làm. */
export const KE = {
  TP: { ten: "un week-end à Lyon", de: "Vous passez le week-end chez un ami à Lyon. Vous écrivez un message à votre collègue française, Julie. Vous racontez ce que vous avez fait hier et vous dites ce que vous allez faire demain. (40 mots minimum)",
    mau: "Bonjour Julie ! Je suis à Lyon chez mon ami Paul. Hier, nous avons visité la vieille ville et nous avons mangé dans un petit restaurant. C'est une très belle ville ! Demain matin, je vais aller au marché et l'après-midi, je vais prendre le train. À lundi ! Minh" },
  JR: { ten: "un week-end à Huế", de: "Tu passes le week-end chez ton cousin à Huế. Tu écris un message à ton ami français, Tom. Tu racontes ce que tu as fait hier et tu dis ce que tu vas faire demain. (40 mots minimum)",
    mau: "Salut Tom ! Je suis à Huế chez mon cousin. Hier, nous avons fait du vélo et nous avons mangé une glace près de la rivière. Il fait chaud, mais c'est super ! Demain, je vais visiter un musée avec ma tante. Et toi, qu'est-ce que tu vas faire ? Bises, Nam" },
};

/* Viết bài 4: một bài hoàn chỉnh có 8 lỗi. [đề, đáp án, lời giải] */
export const SUA_LOI = {
  van: "<p>Salut Paul !</p><p>Je suis en vacances à Nice avec <strong>(1) ma</strong> frère. Hier, nous <strong>(2) avons</strong> allés à la plage. Il y a beaucoup de <strong>(3) restaurant</strong> dans la rue. Aujourd'hui, je suis <strong>(4) fatigué</strong>, <strong>(5) mais</strong> je reste à l'hôtel. Ma chambre est <strong>(6) petit</strong>, mais elle est jolie. Demain, nous allons <strong>(7) visité</strong> un musée. Je <strong>(8) rentrer</strong> lundi.</p><p>À bientôt !</p><p>Mai</p>",
  cau: [
    ["(1) avec ___ frère", ["mon"], "« frère » là giống đực: mon frère."],
    ["(2) Hier, nous ___ allés à la plage.", ["sommes"], "« aller » ở passé composé đi với être: nous sommes allés."],
    ["(3) beaucoup de ___", ["restaurants"], "Sau « beaucoup de », danh từ đếm được ở số nhiều: thêm s."],
    ["(4) Mai écrit : je suis ___.", ["fatiguée"], "Mai là con gái nên tính từ thêm e: fatiguée."],
    ["(5) Je suis fatiguée, ___ je reste à l'hôtel.", ["alors", "donc"], "Ở lại khách sạn là kết quả của việc mệt: alors. « mais » nối hai ý trái nhau."],
    ["(6) Ma chambre est ___.", ["petite"], "« chambre » là giống cái: petite."],
    ["(7) Demain, nous allons ___ un musée.", ["visiter"], "Sau « allons » (tương lai gần) là động từ nguyên mẫu: visiter."],
    ["(8) Je ___ lundi.", ["rentre", "vais rentrer"], "Sau « je » phải chia động từ: je rentre."],
  ],
};

/* Bài đo Viết: phiếu 10 ô (10 điểm) và tin nhắn (15 điểm). */
export const DO_VIET = {
  TP: {
    phieu: ["Exercice 1. Vous voulez suivre un cours de cuisine à Toulouse. Vous complétez la fiche d'inscription.",
      ["Nom", "Prénom", "Nationalité", "Date de naissance", "Adresse", "Courriel", "Profession", "Langues parlées", "Jour préféré pour le cours", "Plat préféré"],
      "Nom : TRAN • Prénom : Minh • Nationalité : vietnamienne • Date de naissance : 14/05/1998 • Adresse : 6, rue des Fleurs, 31000 Toulouse • Courriel : minh.tran@mail.example • Profession : infirmier • Langues parlées : vietnamien, anglais, français • Jour préféré pour le cours : samedi • Plat préféré : la soupe de poisson"],
    tin: ["Exercice 2. Votre amie française, Claire, arrive dans votre ville samedi. Vous écrivez un message à Claire : vous dites où et à quelle heure vous l'attendez, vous décrivez vos vêtements et vous proposez deux activités pour dimanche. (40 mots minimum)",
      "Bonjour Claire ! Samedi, je t'attends à la gare à 15 h, devant le café. Je vais porter un pantalon noir et une chemise rouge. Dimanche, on peut visiter le musée le matin et faire une promenade au bord du lac l'après-midi. Tu es d'accord ? À samedi ! Minh"],
  },
  JR: {
    phieu: ["Exercice 1. Tu veux participer à un tournoi de sport à Nantes. Tu complètes la fiche d'inscription.",
      ["Nom", "Prénom", "Âge", "Nationalité", "Adresse", "Téléphone des parents", "Classe", "Langues parlées", "Sport préféré", "Date d'arrivée à Nantes"],
      "Nom : LE • Prénom : An • Âge : 13 ans • Nationalité : vietnamienne • Adresse : 25, rue Lê Lợi, Huế • Téléphone des parents : 06 00 00 00 00 • Classe : cinquième • Langues parlées : vietnamien, français • Sport préféré : le badminton • Date d'arrivée à Nantes : 03/07/2027"],
    tin: ["Exercice 2. Ton école organise une fête samedi. Tu écris un message à ton ami français, Lucas : tu l'invites, tu présentes deux activités de la fête et tu expliques comment venir à l'école. (40 mots minimum)",
      "Salut Lucas ! Samedi, il y a une fête dans mon école. Tu veux venir avec moi ? Elle commence à 14 h. On va danser et manger des gâteaux. Pour venir, prends le bus 12 et descends à l'arrêt « Marché ». L'école est en face. À samedi ! An"],
  },
};
