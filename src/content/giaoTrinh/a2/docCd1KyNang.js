/* Chủ đề 1 Giáo trình A2, nửa sau: giao tiếp, ngữ âm, đọc hiểu, luyện dạng đề, tổng kết (27/12/2026).
 * HOI_THOAI và BAI_DOC xuất riêng vì scripts/nhap/gtA2/cd1.mjs lấy làm văn bản của bài tập. */
import { doan, bang, luuY, hoiThoai } from "./khoi.js";

export const HOI_THOAI = {
  ht1: hoiThoai("Hội thoại 1: le nouveau collègue", [
    "Sophie | Bonjour ! Vous êtes nouveau ici ? | Chào anh! Anh mới vào đây à?",
    "Tuấn | Oui, je viens de commencer. Je m'appelle Tuấn, je travaille au service informatique. | Vâng, tôi vừa bắt đầu. Tôi tên Tuấn, làm ở phòng tin học.",
    "Sophie | Enchantée, moi c'est Sophie, de la comptabilité. On peut se tutoyer ? | Rất hân hạnh, tôi là Sophie, phòng kế toán. Mình xưng hô thân mật nhé?",
    "Tuấn | Avec plaisir. Tu travailles ici depuis longtemps ? | Rất sẵn lòng. Bạn làm ở đây lâu chưa?",
    "Sophie | Depuis huit ans. Je connais tout le monde ! | Tám năm rồi. Mình quen tất cả mọi người!",
    "Tuấn | Alors, l'équipe est comment ? | Thế nhóm mình thế nào?",
    "Sophie | Très sympa. Il y a Marc, il est un peu réservé, mais il est toujours prêt à aider. | Rất dễ mến. Có Marc, anh ấy hơi kín đáo nhưng lúc nào cũng sẵn sàng giúp.",
    "Tuấn | Et la directrice ? | Còn giám đốc?",
    "Sophie | Mme Legrand est exigeante, mais elle est juste. Elle déteste les retards ! | Bà Legrand đòi hỏi cao nhưng công bằng. Bà ấy ghét đi muộn!",
    "Tuấn | Ça va, je suis ponctuel. Et à midi, vous mangez où ? | Không sao, mình đúng giờ lắm. Buổi trưa mọi người ăn ở đâu?",
    "Sophie | On mange ensemble dans la petite cuisine. Le jeudi, chacun apporte un plat. | Bọn mình ăn cùng nhau trong gian bếp nhỏ. Thứ năm mỗi người mang một món.",
    "Tuấn | Super ! Je peux préparer des nems jeudi. | Tuyệt! Thứ năm mình làm nem được.",
    "Sophie | Alors là, tu vas te faire des amis très vite ! | Thế thì bạn sẽ kết bạn nhanh lắm!",
    "Tuấn | Merci, Sophie. Je me sens déjà moins stressé. | Cảm ơn Sophie. Mình thấy bớt căng thẳng rồi.",
  ], "TP"),
  ht2: hoiThoai("Hội thoại 2: une soirée chez Karim", [
    "Lan | Bonsoir, je cherche Karim. Vous le connaissez ? | Chào anh, tôi đang tìm Karim. Anh có quen anh ấy không?",
    "Olivier | Bien sûr, c'est mon cousin ! Il est en train de préparer les boissons. | Dĩ nhiên, anh họ tôi đấy! Anh ấy đang chuẩn bị đồ uống.",
    "Lan | Ah, enchantée. Moi, je suis sa voisine du troisième. | À, rất hân hạnh. Tôi là hàng xóm tầng ba của anh ấy.",
    "Olivier | C'est vous qui jouez du piano le soir ? | Có phải chị là người chơi piano buổi tối không?",
    "Lan | Oui... j'espère que ça ne dérange pas les gens ! | Vâng... mong là không làm phiền ai!",
    "Olivier | Au contraire, Karim adore. Vous jouez depuis longtemps ? | Ngược lại, Karim rất thích. Chị chơi lâu chưa?",
    "Lan | Depuis l'enfance. Et vous, qu'est-ce que vous faites dans la vie ? | Từ hồi nhỏ. Còn anh, anh làm nghề gì?",
    "Olivier | Je suis infirmier, mais je chante aussi dans un petit groupe. | Tôi là y tá, nhưng cũng hát trong một nhóm nhỏ.",
    "Lan | C'est vrai ? On a un point commun, alors ! | Thật à? Vậy là mình có điểm chung rồi!",
    "Olivier | Justement, on cherche une pianiste. Ça vous intéresse ? | Đúng lúc bọn tôi đang tìm người chơi piano. Chị có quan tâm không?",
    "Lan | Pourquoi pas ! Vous répétez quand ? | Sao lại không! Các anh tập khi nào?",
    "Olivier | Le mercredi soir, dans une salle près de la gare. | Tối thứ tư, ở một phòng gần ga.",
    "Lan | Le mercredi, je suis libre. On échange nos numéros ? | Thứ tư tôi rảnh. Mình trao đổi số điện thoại nhé?",
    "Olivier | Parfait. Et on peut se dire « tu », non ? | Tuyệt. Mà mình gọi nhau thân mật được chứ?",
  ], "TP"),
  ht3: hoiThoai("Hội thoại 3: une nouvelle dans la classe", [
    "Emma | Salut ! Tu es nouvelle, non ? | Chào! Bạn mới đúng không?",
    "Thảo | Oui, je viens d'arriver. Je m'appelle Thảo. | Ừ, tớ vừa mới đến. Tớ tên Thảo.",
    "Emma | Moi, c'est Emma. Tu viens de quel collège ? | Tớ là Emma. Bạn từ trường nào đến?",
    "Thảo | D'un collège à Đà Nẵng, au Vietnam. | Một trường ở Đà Nẵng, Việt Nam.",
    "Emma | Waouh, c'est loin ! Tu n'es pas trop stressée ? | Chà, xa thế! Bạn không căng thẳng quá chứ?",
    "Thảo | Si, un peu. Je ne connais personne ici. | Có, hơi hơi. Ở đây tớ chẳng quen ai.",
    "Emma | Maintenant, tu me connais ! Viens, je te présente à ma bande. | Giờ bạn quen tớ rồi! Đi, tớ giới thiệu bạn với nhóm tớ.",
    "Thảo | Ils sont comment ? | Các bạn ấy thế nào?",
    "Emma | Noé est très drôle, mais un peu bavard. Et Lina est timide, comme toi peut-être ? | Noé rất vui tính nhưng hơi nói nhiều. Còn Lina nhút nhát, có khi giống bạn?",
    "Thảo | Je ne suis pas timide, je suis réservée au début. Après, je parle beaucoup ! | Tớ không nhút nhát, tớ chỉ kín đáo lúc đầu. Sau đó tớ nói nhiều lắm!",
    "Emma | Ha ha, parfait ! Qu'est-ce que tu aimes faire ? | Ha ha, tuyệt! Bạn thích làm gì?",
    "Thảo | Je dessine et je joue au badminton. | Tớ vẽ và chơi cầu lông.",
    "Emma | Lina aussi ! Elle s'entraîne le mardi après les cours. | Lina cũng thế! Bạn ấy tập vào thứ ba sau giờ học.",
    "Thảo | Génial ! Je peux venir avec elle mardi ? | Tuyệt! Thứ ba tớ đi cùng bạn ấy được không?",
    "Emma | Demande-lui, elle est là. Et ce midi, tu manges avec nous à la cantine ! | Hỏi bạn ấy đi, bạn ấy kia kìa. Còn trưa nay bạn ăn cùng bọn tớ ở căng tin nhé!",
  ], "JR"),
  ht4: hoiThoai("Hội thoại 4: une dispute entre amis", [
    "Sami | Pourquoi tu ne me parles plus, Bảo ? | Sao cậu không nói chuyện với tớ nữa, Bảo?",
    "Bảo | Tu sais très bien pourquoi. | Cậu biết rõ vì sao mà.",
    "Sami | Non, je ne sais pas. Qu'est-ce qui se passe ? | Không, tớ không biết. Có chuyện gì thế?",
    "Bảo | Tu racontes mes secrets à toute la classe ! | Cậu kể bí mật của tớ cho cả lớp!",
    "Sami | Moi ? Mais quel secret ? | Tớ á? Bí mật nào?",
    "Bảo | Mon poème pour Alice. Tout le monde se moque de moi. | Bài thơ tớ viết cho Alice. Ai cũng chế giễu tớ.",
    "Sami | Ce n'est pas moi, je te promets ! Ton cahier était ouvert sur la table. | Không phải tớ, tớ thề! Quyển vở của cậu mở sẵn trên bàn mà.",
    "Bảo | C'est vrai ? | Thật à?",
    "Sami | Oui ! Et moi, je te défends depuis ce matin. Demande à Alice. | Thật! Tớ còn bênh cậu từ sáng đến giờ. Hỏi Alice đi.",
    "Bảo | Oh... Je suis désolé. J'ai honte maintenant. | Ôi... Tớ xin lỗi. Giờ tớ thấy xấu hổ quá.",
    "Sami | Ce n'est pas grave. Tu peux me faire confiance, tu sais. | Không sao. Cậu tin tớ được mà.",
    "Bảo | Je sais. Je suis têtu, parfois. | Tớ biết. Đôi khi tớ bướng quá.",
    "Sami | Parfois ? Tous les jours ! | Đôi khi? Ngày nào cũng thế!",
    "Bảo | On se réconcilie, alors ? | Vậy mình làm lành nhé?",
    "Sami | Bien sûr. Et tu sais quoi ? Alice trouve ton poème très beau ! | Tất nhiên. Mà cậu biết gì không? Alice thấy bài thơ của cậu rất hay!",
  ], "JR"),
};

export const BAI_DOC = {
  d1: { tieuDe: "Bài đọc 1: Les voisins du 12, rue des Lilas", dt: null, van: [
    "Au 12, rue des Lilas, il y a six appartements et beaucoup de caractères différents. Au rez-de-chaussée habite Mme Costa. Elle a quatre-vingts ans, elle vit seule avec son chat et elle connaît toute l'histoire du quartier. Elle est très curieuse : elle sait toujours qui entre et qui sort !",
    "Au premier étage, il y a les frères Dubois. Ils se ressemblent beaucoup, mais ils ne s'entendent pas toujours bien. Hugo est calme et ordonné, Jules est bavard et il perd ses clés toutes les semaines. Ils se disputent le matin et ils se réconcilient le soir.",
    "Au deuxième étage, la famille Pham vient d'arriver. Les deux enfants sont déjà amis avec tout le monde. Leur père, Dũng, est cuisinier. Le dimanche, il prépare une grande soupe et il invite les voisins. Mme Costa apporte le dessert et Jules raconte des histoires drôles.",
    "« Avant, on se disait juste bonjour, explique Mme Costa. Maintenant, je peux compter sur eux. Et eux, ils peuvent compter sur moi ! »",
  ] },
  d2tp: { tieuDe: "Bài đọc 2: Portrait de la semaine, Claire Morel", dt: "TP", van: [
    "Tous les mois, notre journal d'entreprise présente un collègue. Aujourd'hui, nous rencontrons Claire Morel, responsable de l'accueil depuis quinze ans.",
    "Claire est une petite femme souriante aux cheveux courts. Elle arrive toujours la première, à sept heures et demie, et elle prépare le café pour tout l'étage. « J'aime ce moment calme avant le bruit », dit-elle. Elle connaît le prénom de chaque client et elle n'oublie jamais un anniversaire.",
    "Ses collègues la trouvent efficace et très compréhensive. « Quand je suis stressé, je vais discuter avec elle cinq minutes et ça va mieux », raconte Yanis, du service technique. Son défaut ? « Je suis têtue, répond Claire en riant. Et je n'aime pas demander de l'aide. »",
    "Après le travail, Claire ne se repose pas : elle s'occupe d'une association qui aide les personnes âgées de son quartier. Elle prend sa retraite dans deux ans, mais elle a déjà un projet : ouvrir un petit café, bien sûr !",
  ] },
  d2jr: { tieuDe: "Bài đọc 2: Mon carnet de colo", dt: "JR", van: [
    "Lundi. Je viens d'arriver à la colo, dans les Alpes. Je partage ma tente avec trois garçons : Malo, Yacine et Tim. Malo ronfle, Yacine parle pendant la nuit et Tim a peur des araignées. Moi, je ne dors pas beaucoup...",
    "Mercredi. Notre animatrice s'appelle Chloé. Elle est géniale : elle est sportive, drôle et elle ne se met jamais en colère. Aujourd'hui, elle organise un grand jeu dans la forêt. Notre équipe perd parce que Tim et Yacine se disputent pour la carte. Le soir, ils ne se parlent plus.",
    "Jeudi. Il pleut. On reste sous la tente et on s'ennuie. Alors Malo sort un jeu de cartes et tout le monde rit. Tim prête son pull à Yacine, qui a froid. Voilà, ils sont réconciliés !",
    "Samedi. C'est le dernier jour. Je suis content de revoir mes parents, mais je suis triste aussi. On échange nos numéros et on se promet de se revoir l'été prochain. Finalement, les ronflements de Malo vont me manquer !",
  ] },
};
const doc = (k) => { const d = BAI_DOC[k]; return doan(`<h3>${d.tieuDe}</h3>${d.van.map((p) => `<p><em>${p}</em></p>`).join("")}`, d.dt); };

export const KHOI_CD1_KY_NANG = {
  "a2-cd1-giao-tiep": [
    HOI_THOAI.ht1, HOI_THOAI.ht2, HOI_THOAI.ht3, HOI_THOAI.ht4,
    doan("<h3>Mẫu câu chức năng</h3>"),
    bang(["Chức năng", "Mẫu câu", "Ghi chú"], [
      ["Bắt chuyện", "On ne se connaît pas, je crois ?", ""],
      ["Tự giới thiệu", "Moi, c'est Tuấn, du service informatique.", ""],
      ["Giới thiệu người khác", "Je te présente Lina, une amie du club.", "Je vous présente... khi trang trọng"],
      ["Đáp lời giới thiệu", "Enchanté ! / Ravi de vous rencontrer !", "nữ viết enchantée, ravie"],
      ["Đề nghị xưng tu", "On peut se tutoyer ?", ""],
      ["Hỏi về tính cách", "Il est comment, ton voisin ?", ""],
      ["Tả tính cách", "Il est réservé au début, mais il est très gentil.", ""],
      ["Tả ngoại hình", "Elle est grande, elle a les cheveux courts.", "tóc, mắt: avoir + les"],
      ["Nói mối quan hệ", "On se connaît depuis dix ans.", "depuis + hiện tại"],
      ["Nói điểm chung", "Nous avons beaucoup de points communs.", ""],
      ["Hỏi có chuyện gì", "Qu'est-ce qui se passe ? / Ça ne va pas ?", ""],
      ["Nói cảm xúc", "Je suis inquiète parce que je n'ai pas de nouvelles.", ""],
      ["Trấn an", "Ne t'inquiète pas, ça va aller.", ""],
      ["Xin lỗi", "Je suis désolé, c'est ma faute.", ""],
      ["Đáp lời xin lỗi", "Ce n'est pas grave.", ""],
      ["Hẹn gặp lại", "On se revoit bientôt ? / On garde le contact !", ""],
    ]),
    doan("<h3>Đóng vai với AI</h3><p>Bạn giữ một vai, AI giữ vai còn lại và nói tiếng Pháp với bạn. Đọc kỹ vai của mình, bấm « Bắt đầu », rồi ghi âm từng lượt (không tiện nói thì gõ). Xong phiên, AI nhận xét theo tiêu chí phần Nói DELF A2.</p>"),
    { loai: "dongVaiAI", id: "gtdv-a2cd1-1", ten: "1. Ngày đầu ở chỗ làm mới", vai: "Hôm nay bạn bắt đầu công việc mới. Chào một đồng nghiệp, tự giới thiệu, hỏi về nhóm, về sếp và về giờ nghỉ trưa.", ai: "Một đồng nghiệp lâu năm, thân thiện nhưng hơi vội.", doiTuong: "TP", dt: "TP" },
    { loai: "dongVaiAI", id: "gtdv-a2cd1-2", ten: "2. Làm quen ở một bữa tiệc", vai: "Bạn không quen ai ở bữa tiệc. Bắt chuyện, hỏi về công việc và sở thích, tìm một điểm chung, rồi hẹn gặp lại.", ai: "Một vị khách hơi kín đáo, chỉ nói nhiều khi được hỏi đúng sở thích.", doiTuong: "TP", dt: "TP" },
    { loai: "dongVaiAI", id: "gtdv-a2cd1-3", ten: "1. Bạn mới trong lớp", vai: "Một bạn mới vừa vào lớp. Chào bạn ấy, giới thiệu nhóm bạn của mình, hỏi sở thích và rủ bạn ấy ăn trưa.", ai: "Bạn học sinh mới, hơi căng thẳng và chưa quen ai.", doiTuong: "JR", dt: "JR" },
    { loai: "dongVaiAI", id: "gtdv-a2cd1-4", ten: "2. Làm lành với bạn thân", vai: "Bạn thân đang giận bạn. Hỏi có chuyện gì, giải thích, xin lỗi, rồi đề nghị làm một việc cùng nhau.", ai: "Bạn thân của bạn, đang giận và hơi bướng.", doiTuong: "JR", dt: "JR" },
  ],

  "a2-cd1-ngu-am": [
    doan("<h3>1. Âm [e] và [ɛ]</h3><p>Hai âm « ê » và « e » của tiếng Việt giúp bạn rất nhiều: <strong>[e]</strong> gần « ê » (môi kéo sang hai bên), <strong>[ɛ]</strong> gần « e » (miệng mở hơn).</p>"),
    bang(["Âm", "Cách viết", "Ví dụ"], [
      ["[e] như « ê »", "é ; -er, -ez cuối từ ; les, des, mes", "réservé, se marier, vous parlez, les amis"],
      ["[ɛ] như « e »", "è, ê, ei ; e trước hai phụ âm ; -et cuối từ", "fière, être, seize, elle, un secret"],
      ["[ɛ] như « e »", "ai trong từ", "la semaine, mauvais, je connais"],
    ]),
    doan("<h3>2. Đuôi giống đực và giống cái</h3><p>Ở giống cái, phụ âm cuối được <strong>đọc lên</strong>. Nghe được phụ âm là biết đang nói về một phụ nữ.</p>"),
    bang(["Giống đực", "Giống cái", "Nghe khác ở đâu"], [
      ["grand", "grande", "thêm âm [d]"], ["content", "contente", "thêm âm [t]"], ["curieux", "curieuse", "thêm âm [z]"], ["sportif", "sportive", "[f] thành [v]"], ["bon", "bonne", "nguyên âm mũi thành [ɔn]"], ["fier", "fière", "không khác: đều đọc [fjɛʁ]"],
    ]),
    doan("<h3>3. Từ luyện và câu luyện</h3><ul><li><em>inquiet, inquiète ; discret, discrète ; jaloux, jalouse ; blanc, blanche</em></li><li><em>Elle est contente, il est content.</em></li><li><em>Mes amis sont réservés, mes sœurs sont bavardes.</em></li><li><em>Ma première voisine est fière de son père.</em></li></ul>"),
    doan("<h3>4. Chính tả: é hay er, ez?</h3><ul><li>Thử thay bằng động từ nhóm khác như <em>vendre</em>: nghe hợp <em>vendre</em> thì viết <strong>-er</strong>, hợp <em>vendu</em> thì viết <strong>-é</strong>, hợp <em>vendez</em> thì viết <strong>-ez</strong>.</li><li><em>Je veux me marier</em> (je veux vendre). <em>Il est marié</em> (il est vendu). <em>Vous vous mariez</em> (vous vendez).</li></ul>"),
    doan("<h3>5. Câu đọc nhanh</h3><p><em>La fière Hélène et le discret Émile se sont mariés en février.</em></p>"),
    luuY("Mẹo của Léon", "Ghi âm « il est curieux, elle est curieuse » rồi nghe lại. Không nghe thấy [z] ở câu sau nghĩa là bạn chưa đọc phụ âm cuối."),
  ],

  "a2-cd1-doc-hieu": [
    doan("<p>Đọc lướt một lần để biết <strong>ai</strong> và <strong>ở đâu</strong>, đọc câu hỏi, rồi quay lại tìm chi tiết. Từ lạ thì đoán theo câu, chưa cần tra ngay.</p>"),
    doc("d1"), doc("d2tp"), doc("d2jr"),
    luuY("Chiến lược rút ra", "Tính cách thường không nói thẳng: « elle n'oublie jamais un anniversaire » nghĩa là chu đáo. Tìm <strong>việc người đó làm</strong>.", "Để ý <em>mais, maintenant, finalement</em>: thông tin quan trọng hay đứng ngay sau."),
  ],

  "a2-cd1-de-noi-1": [
    luuY("Format", "Phần 1 của bài Nói A2: <strong>entretien dirigé</strong>, khoảng <strong>1 phút 30</strong>, <strong>không có thời gian chuẩn bị</strong>. Bạn tự giới thiệu, rồi giám khảo hỏi thêm về bản thân, gia đình, nghề hoặc việc học, sở thích."),
    doan("<h3>a) Khác A1 ở đâu?</h3><p>Ở A1 bạn trả lời từng câu hỏi ngắn. Ở A2 bạn phải <strong>tự nói vài câu liền nhau</strong> để giới thiệu mình, rồi mới tới phần hỏi thêm.</p>"),
    doan("<h3>b) Tiêu chí chấm</h3>"),
    bang(["Tiêu chí", "Điểm tối đa", "Giám khảo kiểm tra"], [
      ["Entretien dirigé (phần 1)", "4", "Tự giới thiệu được, trả lời đúng ý câu hỏi về mình"],
      ["Lexique (toàn bài Nói)", "5", "Đủ từ cho các chủ đề quen thuộc"],
      ["Morphosyntaxe (toàn bài Nói)", "4", "Dùng đúng cấu trúc đơn giản, người nghe hiểu ý"],
      ["Phonologie (toàn bài Nói)", "4", "Phát âm đủ rõ để hiểu"],
    ]),
    doan("<h3>c) Làm bài từng bước</h3><ol><li><strong>Chào</strong> trước: <em>Bonjour madame, bonjour monsieur.</em></li><li><strong>Giới thiệu bốn ý</strong>, mỗi ý một, hai câu: tên và nơi ở; gia đình; việc làm hoặc việc học; sở thích.</li><li><strong>Nối câu</strong> bằng <em>et, mais, parce que, alors</em>.</li><li><strong>Khi được hỏi thêm</strong>: trả lời, thêm lý do hoặc ví dụ. Không nói cụt một từ.</li><li><strong>Không hiểu</strong>: <em>Pardon, vous pouvez répéter, s'il vous plaît ?</em></li></ol>"),
    doan("<h3>d) Bài mẫu</h3><p><em>Bonjour madame. Je m'appelle Nguyễn Thu Hà, j'ai trente et un ans et j'habite à Hải Phòng avec mon mari et notre fils. Il a quatre ans et il est très bavard ! Je suis comptable dans une petite entreprise. J'aime mon travail parce que mes collègues sont sympathiques, mais je finis souvent tard. Le week-end, je me repose : je cuisine et je vois mes amis. J'apprends le français parce que ma sœur vit à Lyon.</em></p>", "TP"),
    doan("<h3>d) Bài mẫu</h3><p><em>Bonjour monsieur. Je m'appelle Trần Gia Huy, j'ai quatorze ans et j'habite à Huế avec mes parents et ma grande sœur. On s'entend bien, mais on se dispute parfois pour l'ordinateur ! Je suis en quatrième. Ma matière préférée, c'est l'histoire parce que notre professeur raconte très bien. Après les cours, je joue au foot avec ma bande de copains. J'apprends le français parce que je veux faire un voyage en Belgique.</em></p>", "JR"),
    doan("<h3>e) Câu hỏi hay gặp</h3><ol><li>Parlez-moi de votre famille.</li><li>Vous vous entendez bien avec vos collègues ?</li><li>Comment est votre meilleur ami ?</li><li>Qu'est-ce que vous faites quand vous êtes de mauvaise humeur ?</li><li>Quelles sont vos qualités ? Et vos défauts ?</li><li>Où est-ce que vous rencontrez de nouvelles personnes ?</li></ol>", "TP"),
    doan("<h3>e) Câu hỏi hay gặp</h3><ol><li>Parle-moi de ta famille.</li><li>Tu t'entends bien avec tes camarades de classe ?</li><li>Comment est ton meilleur ami ?</li><li>Qu'est-ce que tu fais quand tu t'ennuies ?</li><li>Quelles sont tes qualités ? Et tes défauts ?</li><li>Qui est ton idole ? Pourquoi ?</li></ol>", "JR"),
    luuY("Mẹo của Léon", "Đừng học thuộc cả đoạn. Học bốn <strong>từ khoá</strong> (ville, famille, travail, loisirs) và mỗi lần luyện thì nói khác đi một chút. Giám khảo nhận ra ngay một bài thuộc lòng."),
  ],

  "a2-cd1-de-nghe-4": [
    luuY("Format", "Bài 4 của phần Nghe A2: bạn nghe <strong>4 hội thoại ngắn</strong> và ghép mỗi hội thoại với một tình huống trong <strong>6 tình huống</strong> cho sẵn. Có <strong>hai tình huống thừa</strong>. Nghe hai lần."),
    doan("<h3>Làm bài từng bước</h3><ol><li><strong>Trước khi nghe:</strong> đọc 6 tình huống. Mỗi dòng là một <strong>hành động giao tiếp</strong>: <em>remercier, s'excuser, inviter, refuser, féliciter, se plaindre</em>.</li><li><strong>Đoán câu sẽ nghe:</strong> với <em>s'excuser</em> chờ <em>Je suis désolé</em>; với <em>féliciter</em> chờ <em>Bravo !</em></li><li><strong>Nghe lần 1:</strong> ai nói với ai, để làm gì? Ghi ngay số nào chắc.</li><li><strong>Nghe lần 2:</strong> chỉ tập trung vào chỗ còn trống.</li><li><strong>Kiểm tra:</strong> mỗi hội thoại một tình huống, còn đúng hai tình huống không dùng.</li></ol>"),
    doan("<h3>Từ khoá theo hành động</h3>"),
    bang(["Tình huống trong đề", "Nghĩa", "Câu hay nghe thấy"], [
      ["Présenter quelqu'un", "giới thiệu ai", "Je te présente ma cousine."], ["Inviter quelqu'un", "mời", "Ça te dit de venir samedi ?"], ["Refuser une invitation", "từ chối lời mời", "C'est gentil, mais je ne suis pas libre."],
      ["S'excuser", "xin lỗi", "Je suis vraiment désolée."], ["Féliciter quelqu'un", "chúc mừng", "Bravo, je suis fier de toi !"], ["Se plaindre", "phàn nàn", "Ce n'est pas normal, il y a trop de bruit !"],
      ["Rassurer quelqu'un", "trấn an", "Ne t'inquiète pas, ça va aller."], ["Donner un conseil", "khuyên", "Tu peux peut-être lui parler ?"],
    ]),
    doan("<h3>Bẫy thường gặp</h3><ul><li><strong>Từ giống đề nhưng việc khác:</strong> nghe <em>samedi, soirée</em> chưa chắc là « mời », có khi là « từ chối ». Chờ câu trả lời.</li><li><strong>Hai tình huống gần nhau:</strong> <em>rassurer</em> và <em>donner un conseil</em>. Lời khuyên bảo người ta <strong>làm gì đó</strong>.</li><li><strong>Bỏ trống:</strong> sai không bị trừ điểm, luôn chọn một đáp án.</li></ul>"),
    luuY("Mẹo của Léon", "Giọng điệu cũng là manh mối: vui thì hay là mời, chúc mừng; bực thì là phàn nàn; nhỏ và chậm thì là xin lỗi."),
  ],

  "a2-cd1-kiem-tra": [
    doan("<p>Bài kiểm tra gồm bốn phần: từ vựng, ngữ pháp, đọc và viết. Đạt từ một nửa số điểm là hoàn thành chủ đề. Trước khi làm, bạn <strong>đọc lại những bài còn chưa chắc</strong>.</p>"),
  ],

  "a2-cd1-tu-danh-gia": [
    { loai: "tuDanhGia", muc: [
      ["Je peux décrire le caractère d'une personne et donner un exemple.", "Tôi tả được tính cách một người và nêu ví dụ."],
      ["Je peux dire ce que je ressens et expliquer pourquoi.", "Tôi nói được cảm xúc của mình và giải thích lý do."],
      ["Je peux parler de mes relations avec mes proches.", "Tôi nói được về quan hệ với người thân."],
      ["Je peux poser des questions de trois manières différentes.", "Tôi đặt được câu hỏi theo ba cách."],
      ["Je peux dire ce que je viens de faire et ce que je suis en train de faire.", "Tôi nói được việc vừa làm và việc đang làm."],
      ["Je peux utiliser les verbes pronominaux au présent.", "Tôi dùng được động từ phản thân ở hiện tại."],
      ["Je peux faire connaissance avec quelqu'un et garder la conversation.", "Tôi làm quen được với một người và giữ được câu chuyện."],
      ["Je peux me présenter pendant une minute sans lire.", "Tôi tự giới thiệu được trong một phút mà không nhìn giấy."],
    ].map(([fr, vi], i) => ({ ma: `m${i + 1}`, fr, vi })) },
  ],

  "a2-cd1-tong-ket": [
    { loai: "tomTat", muc: [
      { ten: "Tính cách", y: [["Il est têtu, mais il a bon caractère.", "bướng nhưng tốt tính"], ["Elle est sûre d'elle.", "sûr de moi, de toi, de lui, d'elle"]] },
      { ten: "Cảm xúc", y: [["Je suis fier de toi.", "être + tính từ + de"], ["J'ai peur, j'ai honte.", "avoir + danh từ"]] },
      { ten: "Quan hệ", y: [["Je m'entends bien avec elle.", "hợp nhau với"], ["Je connais Paul. Je sais qu'il est belge.", "connaître người, savoir điều"]] },
      { ten: "Vừa làm, đang làm, sắp làm", y: [["Je viens de rentrer.", "venir de"], ["Je suis en train de lire.", "être en train de"], ["Je vais sortir.", "aller"]] },
      { ten: "Động từ phản thân", y: [["Nous nous voyons demain.", "đại từ đổi theo chủ ngữ"], ["Je ne me couche pas tard.", "ne đứng trước đại từ"]] },
      { ten: "Câu hỏi", y: [["Qu'est-ce qui se passe ?", "vật làm chủ ngữ"], ["Qu'est-ce que tu fais ?", "vật làm bổ ngữ"], ["Où habite-t-il ?", "đảo ngữ, chèn -t-"]] },
      { ten: "Tính từ", y: [["un bel homme, un vieil ami", "trước nguyên âm và h câm"], ["de bons amis", "des thành de khi tính từ đứng trước"]] },
      { ten: "Nói phần 1", y: [["Je m'appelle..., j'habite..., je travaille..., j'aime...", "bốn ý, khoảng một phút rưỡi"]] },
    ] },
  ],
};
