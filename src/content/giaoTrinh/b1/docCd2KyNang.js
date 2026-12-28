/* Chủ đề 2 Giáo trình B1: giao tiếp, ngữ âm, đọc hiểu, dạng đề, kiểm tra, tổng kết. Hội thoại và bài đọc dùng
 * chung với bài tập (scripts/nhap/gtB1/cd2.mjs) nên chỉ sửa ở đây. */
import { doan, bang, luuY, hoiThoai } from "../a2/khoi.js";

export const HOI_THOAI = {
  ht1: hoiThoai("Hội thoại 1: bữa tiệc tầng trên", [
    "Mme Arnaud | Bonsoir. Excusez-moi de vous déranger, je suis votre voisine du troisième. | Chào anh. Xin lỗi đã làm phiền, tôi là hàng xóm tầng ba.",
    "Dũng | Bonsoir, madame ! Vous voulez entrer ? On fête mon nouveau travail. | Chào chị! Chị vào chơi không? Bọn tôi đang mừng tôi có việc mới.",
    "Mme Arnaud | C'est gentil, mais il est minuit passé, et je me lève à cinq heures. | Anh tử tế quá, nhưng quá nửa đêm rồi, mà năm giờ tôi phải dậy.",
    "Dũng | Je suis désolé. J'avais pourtant mis un mot dans l'ascenseur. | Tôi xin lỗi. Nhưng tôi có dán giấy báo trong thang máy rồi mà.",
    "Mme Arnaud | L'ascenseur est en panne depuis mardi ! Personne ne l'a lu. | Thang máy hỏng từ thứ ba rồi! Chẳng ai đọc cả.",
    "Dũng | Ah... Je n'y avais pas pensé. On va baisser la musique tout de suite. | À... Tôi không nghĩ tới. Bọn tôi vặn nhỏ nhạc ngay.",
    "Mme Arnaud | Ce n'est pas vraiment la musique. C'est quand vous dansez : mon plafond tremble. | Không hẳn là vì nhạc. Là lúc mọi người nhảy: trần nhà tôi rung lên.",
    "Dũng | D'accord. On pourrait s'installer dans la cuisine, elle n'est pas au-dessus de votre chambre. | Vâng. Bọn tôi có thể chuyển sang bếp, chỗ đó không nằm trên phòng ngủ của chị.",
    "Mme Arnaud | Ce serait parfait. Et la prochaine fois, prévenez-moi directement. | Thế thì tuyệt quá. Lần sau anh báo thẳng tôi nhé.",
    "Dũng | Promis. Vous aimez les gâteaux ? Je vous en apporte un morceau demain. | Tôi hứa. Chị thích bánh ngọt không? Mai tôi mang sang cho chị một miếng.",
    "Mme Arnaud | Au chocolat ? Alors, je ne vous en veux plus du tout ! | Bánh sô cô la à? Vậy thì tôi hết giận anh rồi!",
  ], "TP"),
  ht2: hoiThoai("Hội thoại 2: chuyện ở ghép", [
    "Émilie | Hoàng, tu as cinq minutes ? J'aimerais te parler des courses. | Hoàng ơi, cậu rảnh năm phút không? Mình muốn nói về chuyện đi chợ.",
    "Hoàng | Encore ? On en a déjà parlé le mois dernier. | Nữa à? Tháng trước nói rồi mà.",
    "Émilie | Oui, et on s'était mis d'accord : chacun les fait une semaine sur deux. Moi, je les ai faites trois fois de suite. | Ừ, và mình đã thống nhất: mỗi người một tuần. Vậy mà mình đi ba lần liền rồi.",
    "Hoàng | C'est vrai, je le reconnais. Mais je rentre à vingt et une heures, les magasins sont fermés. | Đúng, mình nhận. Nhưng chín giờ tối mình mới về, cửa hàng đóng hết rồi.",
    "Émilie | Je comprends. Alors, pourquoi tu ne m'as rien dit ? | Mình hiểu. Thế sao cậu không nói gì với mình?",
    "Hoàng | Parce que j'avais honte. Et puis, je payais ma part, donc je pensais que ça allait. | Vì mình ngại. Với lại mình vẫn trả phần mình, nên tưởng là ổn.",
    "Émilie | L'argent, ce n'est pas le problème. C'est le temps et les sacs à porter jusqu'au cinquième ! | Tiền không phải vấn đề. Vấn đề là thời gian và mấy cái túi phải xách lên tầng năm!",
    "Hoàng | Et si je commandais en ligne ? On se fait livrer le samedi matin et je range tout. | Hay mình đặt trên mạng? Cho giao sáng thứ bảy, rồi mình cất hết.",
    "Émilie | Ça me va, mais les fruits, je préfère les choisir au marché. | Mình thấy được, nhưng trái cây thì mình thích ra chợ tự chọn hơn.",
    "Hoàng | Parfait, on fait comme ça. Et pour me faire pardonner, je cuisine ce soir. | Tuyệt, cứ thế nhé. Và để chuộc lỗi, tối nay mình nấu.",
    "Émilie | Toi ? La dernière fois, on a mangé des pâtes froides... | Cậu á? Lần trước mình phải ăn mì nguội...",
    "Hoàng | Justement, j'ai progressé ! | Thì bây giờ mình tiến bộ rồi!",
  ], "TP"),
  ht3: hoiThoai("Hội thoại 1: xin đi chơi xa cùng bạn", [
    "Vy | Papa, je peux te parler ? Promets-moi de ne pas dire non tout de suite. | Bố ơi, con nói chuyện với bố được không? Bố hứa là đừng từ chối ngay nhé.",
    "Le père | Quand tu commences comme ça, j'ai peur. Vas-y, je t'écoute. | Con mở đầu kiểu đó là bố sợ rồi. Nói đi, bố nghe.",
    "Vy | La famille de Manon m'invite trois jours à la mer, début juillet. | Nhà Manon rủ con đi biển ba ngày, đầu tháng bảy.",
    "Le père | Trois jours ? Avec des gens que je n'ai jamais rencontrés ? | Ba ngày? Với những người bố chưa gặp bao giờ?",
    "Vy | Tu connais sa mère, tu lui as parlé à la réunion de l'école ! | Bố biết mẹ bạn ấy mà, bố nói chuyện với cô ở buổi họp phụ huynh rồi!",
    "Le père | Ah oui, la dame qui habite près de la piscine. Et vos révisions ? | À ừ, cô nhà gần hồ bơi. Thế còn chuyện ôn thi?",
    "Vy | L'examen est le 28 juin. Tout sera fini avant le départ. | Ngày 28 tháng 6 thi. Con sẽ xong hết trước khi đi.",
    "Le père | Hmm. Et ton petit frère ? Tu devais le garder le samedi. | Ừm. Thế em con? Thứ bảy con phải trông em mà.",
    "Vy | J'y ai pensé. Mamie est d'accord pour s'en occuper, je l'ai appelée hier. | Con tính rồi. Bà đồng ý trông em, hôm qua con gọi cho bà.",
    "Le père | Tu as déjà tout organisé, je vois ! Bon, donne-moi le numéro de sa mère. | Bố thấy con sắp xếp hết rồi! Thôi được, đưa bố số của mẹ bạn ấy.",
    "Vy | Alors, c'est oui ? | Vậy là được hả bố?",
    "Le père | C'est « peut-être ». Je l'appelle ce soir, et on en reparle avec maman. | Là « để xem ». Tối nay bố gọi, rồi nhà mình bàn lại với mẹ.",
  ], "JR"),
  ht4: hoiThoai("Hội thoại 2: chung một phòng", [
    "Kiên | Mathis ! Tu as encore pris mon chargeur ! | Mathis! Em lại lấy cục sạc của anh!",
    "Mathis | Je ne l'ai pas pris, je l'ai emprunté. Le mien est cassé. | Em không lấy, em mượn. Cái của em hỏng rồi.",
    "Kiên | Emprunter, c'est demander avant. Mon téléphone s'est éteint pendant mon match. | Mượn là phải hỏi trước. Điện thoại anh tắt ngay giữa trận đấu.",
    "Mathis | Oh, excuse-moi. Tu m'en veux ? | Ôi, em xin lỗi. Anh giận em à?",
    "Kiên | Un peu. Et regarde ton côté de la chambre, on ne voit plus le sol ! | Hơi hơi. Mà nhìn phía phòng của em kìa, không thấy sàn đâu nữa!",
    "Mathis | Tu exagères. Et toi, tu parles avec tes amis jusqu'à minuit, je ne peux pas dormir. | Anh nói quá. Còn anh thì nói chuyện với bạn tới nửa đêm, em không ngủ được.",
    "Kiên | Pourquoi tu ne me l'as jamais dit ? | Sao em chưa bao giờ nói với anh?",
    "Mathis | Je te l'ai dit deux fois ! Tu avais ton casque, tu ne m'as pas entendu. | Em nói hai lần rồi! Anh đeo tai nghe nên không nghe thấy.",
    "Kiên | Ah. Bon, on fait un marché ? À vingt-deux heures, je parle dans le salon. | À. Thôi, mình thoả thuận nhé? Từ mười giờ tối, anh ra phòng khách nói chuyện.",
    "Mathis | Et moi, je range le dimanche et je te demande avant de prendre tes affaires. | Còn em thì chủ nhật dọn phòng, và hỏi anh trước khi lấy đồ.",
    "Kiên | Écris-le et colle-le sur la porte, sinon tu vas oublier. | Viết ra rồi dán lên cửa, không thì em quên mất.",
    "Mathis | D'accord... Tu me prêtes un stylo ? | Được... Anh cho em mượn cây bút được không?",
  ], "JR"),
};

export const BAI_DOC = {
  d1: { tieuDe: "Bài đọc 1: Une chambre contre un peu de présence", dt: null, van: [
    "À Rennes, Baptiste, vingt et un ans, habite au centre-ville dans un grand appartement avec un piano. Son loyer ? Zéro euro. Sa colocataire ? Jacqueline, quatre-vingt-quatre ans. Ils se sont rencontrés grâce à une association qui met en contact des étudiants et des personnes âgées.",
    "Le principe est simple. Jacqueline prête une chambre. En échange, Baptiste dîne avec elle trois soirs par semaine et il est présent la nuit. « Je ne suis ni son infirmier ni son homme de ménage, précise-t-il. Une aide à domicile s'en occupe. Moi, je lui tiens compagnie. »",
    "C'est la fille de Jacqueline qui avait eu l'idée. Sa mère était tombée deux fois et refusait d'aller en maison de retraite. « Au début, j'étais contre, avoue la vieille dame. Je pensais qu'il allait faire la fête et vider mon réfrigérateur. En réalité, c'est moi qui l'empêche de dormir : j'écoute la radio très fort ! »",
    "Tout n'est pas parfait. Baptiste ne peut pas inviter ses amis après vingt-deux heures, et il doit prévenir quand il s'absente le week-end. L'an dernier, une autre étudiante est partie au bout de trois semaines, parce qu'elle se sentait surveillée. C'est pourquoi l'association organise maintenant deux rencontres avant de signer, et un essai d'un mois.",
    "Baptiste, lui, ne se voit pas ailleurs. « Mes camarades me plaignent parce que je rentre tôt. Ils ne savent pas que Jacqueline me bat aux échecs tous les mardis. » Et quand on demande à Jacqueline ce qui a changé, elle répond sans hésiter : « Je me remets à cuisiner. Pour une seule personne, on n'en a pas envie. »",
  ] },
  d2tp: { tieuDe: "Bài đọc 2: Connaît-on encore ses voisins ?", dt: "TP", van: [
    "On les croise dans l'ascenseur, on leur dit bonjour, on connaît le nom de leur chien. Mais le leur ? Souvent, on l'ignore. Dans les grandes villes, beaucoup d'habitants vivent à quelques mètres les uns des autres sans se parler. Est-ce vraiment un problème ?",
    "Pour Farid Mansour, gardien d'immeuble depuis vingt-cinq ans, la réponse est oui. « Avant, on me demandait des nouvelles de la dame du sixième. Aujourd'hui, on me demande où est le colis. Le mois dernier, un monsieur est resté trois jours chez lui avec une jambe cassée. Son voisin de palier l'avait entendu appeler, mais il croyait que c'était la télévision. »",
    "La sociologue Irène Costa est moins sévère. Selon elle, garder ses distances n'est pas de l'indifférence. « Quand les murs sont fins, ne pas poser de questions, c'est aussi une forme de respect. Les gens veulent de l'aide en cas de problème, pas des visites tous les soirs. »",
    "Alors, comment trouver l'équilibre ? Dans son immeuble de Nantes, Lucie Perrin a essayé la fête annuelle. « Tout le monde est venu, tout le monde a promis de recommencer, et le lendemain, plus rien. » Elle a donc changé de méthode. Elle a installé une simple étagère dans l'entrée : on y dépose un livre, un outil, des tomates du jardin, et on prend ce dont on a besoin. « Les gens s'arrêtent, ils regardent, ils discutent deux minutes. Ça suffit. »",
    "Deux minutes : c'est peu, mais c'est régulier. Et c'est peut-être la vraie leçon de cette étagère. Pour bien vivre ensemble, il n'est pas nécessaire de devenir amis. Il faut seulement cesser d'être des inconnus.",
  ] },
  d2jr: { tieuDe: "Bài đọc 2: Partager sa chambre, une chance ou une punition ?", dt: "JR", van: [
    "« Sors de ma chambre ! » Certains adolescents ne peuvent pas dire cette phrase, pour une raison simple : leur chambre, ils la partagent avec un frère ou une sœur. Nous leur avons demandé comment ils vivent cette situation.",
    "Chloé, quinze ans, dort dans la même pièce que sa sœur de neuf ans. Le plus difficile, pour elle, c'est l'heure du coucher. « Elle éteint à vingt et une heures. Après, je lis avec une petite lampe, sous ma couverture. Et quand j'ai besoin de pleurer, je vais dans la salle de bains. » Elle a pourtant refusé le canapé du salon que ses parents lui proposaient. « Finalement, le soir, on se raconte notre journée dans le noir. Ça me manquerait. »",
    "Malik, seize ans, a choisi une autre solution. Avec son frère jumeau, il a installé une grande bibliothèque au milieu de la pièce. « Chacun a son côté et on frappe sur les livres avant d'entrer. Ça a l'air ridicule, mais on se dispute beaucoup moins. »",
    "Selon la psychologue Anne Vidal, partager sa chambre apprend à négocier, une compétence utile toute la vie. Mais elle met les parents en garde. « Un adolescent a besoin d'un endroit à lui, même petit : un bureau, un tiroir qui ferme à clé. S'il n'a rien, il va s'isoler autrement, avec son téléphone par exemple. »",
    "Et ceux qui ont leur propre chambre ? Ils ne sont pas toujours plus heureux. Tom, fils unique, dort seul depuis sa naissance. « Mes copains m'envient. Moi, je les envie quand il y a de l'orage. »",
  ] },
};
const doc = (k) => { const d = BAI_DOC[k]; return doan(`<h3>${d.tieuDe}</h3>${d.van.map((p) => `<p><em>${p}</em></p>`).join("")}`, d.dt); };

export const KHOI_CD2_KY_NANG = {
  "b1-cd2-giao-tiep": [
    HOI_THOAI.ht1, HOI_THOAI.ht2, HOI_THOAI.ht3, HOI_THOAI.ht4,
    doan("<h3>Mẫu câu chức năng</h3>"),
    bang(["Chức năng", "Mẫu câu", "Ghi chú"], [
      ["Mở lời lịch sự", "Excusez-moi de vous déranger.", "với bạn: Excuse-moi de te déranger."],
      ["Nêu vấn đề", "Je viens vous voir au sujet du bruit.", "au sujet de + danh từ"],
      ["Nói hậu quả", "Je n'arrive plus à dormir.", "ne plus arriver à"],
      ["Nhờ", "Est-ce que vous pourriez baisser la musique ?", "conditionnel"],
      ["Đề nghị", "Et si on faisait un planning ?", "si + imparfait"],
      ["Khuyên", "À ta place, je lui en parlerais.", ""],
      ["Từ chối nhẹ nhàng", "C'est gentil, mais je ne peux pas.", ""],
      ["Nhận phần đúng", "Tu as raison sur ce point.", ""],
      ["Phản đối", "Je ne suis pas tout à fait d'accord.", ""],
      ["Nhắc lại thoả thuận", "On s'était mis d'accord.", "plus-que-parfait"],
      ["Xin lỗi", "Je suis désolé, je n'y avais pas pensé.", ""],
      ["Hỏi có giận không", "Tu m'en veux ?", "en vouloir à"],
      ["Chấp nhận", "Ça me va. / Ce serait parfait.", ""],
      ["Đặt điều kiện", "D'accord, mais tu me préviens avant.", ""],
      ["Hứa", "Promis, je m'en occupe demain.", ""],
      ["Kết thúc êm đẹp", "On fait comme ça. Merci de ta compréhension.", ""],
    ]),
    doan("<h3>Đóng vai với AI</h3><p>Bạn giữ một vai, AI giữ vai còn lại và nói tiếng Pháp với bạn. Đọc kỹ vai của mình, bấm « Bắt đầu », rồi ghi âm từng lượt (không tiện nói thì gõ). Người đối diện sẽ <strong>không đồng ý ngay</strong>: bạn phải đưa lý do và đổi đề nghị, đúng như phần Nói số 2. Xong phiên, AI nhận xét theo tiêu chí phần Nói DELF B1.</p>"),
    { loai: "dongVaiAI", id: "gtdv-b1cd2-1", ten: "1. Sang nói chuyện với hàng xóm về tiếng ồn", vai: "Tối nào hàng xóm tầng trên cũng tập trống. Sang gặp người ấy, nói rõ vấn đề và hậu quả mà vẫn lịch sự, rồi cùng tìm một giải pháp cho cả hai.", ai: "Hàng xóm của bạn, dễ mến nhưng rất cần tập trống vì sắp có buổi thi.", doiTuong: "TP", dt: "TP" },
    { loai: "dongVaiAI", id: "gtdv-b1cd2-2", ten: "2. Chia lại việc nhà với bạn ở ghép", vai: "Bạn ở ghép không làm phần việc của mình từ ba tuần nay. Mở lời, nhắc lại điều đã thống nhất, nghe lý do của người ấy và đề nghị một cách chia mới.", ai: "Bạn ở ghép của bạn, đang rất bận và nghĩ rằng mình đã góp theo cách khác.", doiTuong: "TP", dt: "TP" },
    { loai: "dongVaiAI", id: "gtdv-b1cd2-3", ten: "1. Thuyết phục bố mẹ cho đi chơi", vai: "Bạn muốn dự buổi hoà nhạc tối thứ sáu cùng bạn bè. Xin phép, trả lời những lo lắng, đưa ra lời hứa cụ thể và thương lượng giờ về.", ai: "Bố hoặc mẹ của bạn, thương con nhưng lo chuyện đi lại và bài vở.", doiTuong: "JR", dt: "JR" },
    { loai: "dongVaiAI", id: "gtdv-b1cd2-4", ten: "2. Đặt quy tắc chung phòng với anh chị em", vai: "Anh, chị hoặc em của bạn dùng đồ của bạn mà không hỏi và để phòng bừa bộn. Nói điều làm bạn khó chịu, nhận phần lỗi của mình và cùng đặt ba quy tắc.", ai: "Anh, chị hoặc em của bạn, cũng có điều muốn trách bạn.", doiTuong: "JR", dt: "JR" },
  ],

  "b1-cd2-ngu-am": [
    doan("<h3>1. Đại từ: từ nhỏ, đọc lướt nhưng đổi cả nghĩa</h3><p>Đại từ luôn <strong>dính vào động từ</strong>, không ngắt giữa hai từ:</p><ul><li><em>Je la connais / depuis dix ans.</em></li><li><em>Je ne lui ai pas parlé / hier soir.</em></li></ul><p>Nghe kỹ nguyên âm: <em>le</em> [lə] môi tròn, <em>la</em> [la] miệng mở, <em>les</em> [le] miệng kéo sang hai bên. <em>Je l'aide</em> khác <em>je les aide</em>: câu sau có âm [z] nối.</p>"),
    doan("<h3>2. lui và leur</h3><p><em>lui</em> [lɥi]: chúm môi như đọc <em>u</em> rồi lướt nhanh sang <em>i</em>. Người Việt hay đọc thành « luy » quá nặng hoặc « li ». <em>leur</em> [lœʁ] có âm r nhẹ ở cuối.</p>"),
    bang(["Nghe", "Nghĩa", "Cách phân biệt"], [
      ["je le vois / je les vois", "một / nhiều", "[lə] khác [le]"],
      ["je l'aime / je les aime", "một / nhiều", "câu sau có [z]"],
      ["il m'a parlé / il m'en a parlé", "nói với tôi / nói với tôi về chuyện đó", "câu sau có [ɑ̃] và nối [n]"],
      ["j'y vais / je vais", "tới đó / tôi đi", "nghe [ʒi] ở đầu"],
    ]),
    doan("<h3>3. Nối âm trong câu mệnh lệnh</h3><p>Chữ s, z cuối động từ đọc thành [z] trước <em>y, en</em>:</p><ul><li><em>Vas<strong>‿</strong>y ! Allez<strong>‿</strong>y !</em></li><li><em>Prends<strong>‿</strong>en ! Achetez<strong>‿</strong>en !</em></li></ul><p>Trọng âm rơi vào đại từ cuối: <em>Dis-le-<strong>moi</strong> ! Prenez-<strong>la</strong> !</em></p>"),
    doan("<h3>4. Conditionnel: đuôi -rais, -rions, -riez</h3><ul><li><em>je pourrai</em> và <em>je pourrais</em>: nhiều người Pháp đọc giống nhau. Nghe câu xung quanh để hiểu.</li><li><em>nous pourrons</em> [puʁɔ̃] khác <em>nous pourr<strong>i</strong>ons</em> [puʁjɔ̃]: nghe âm [j].</li><li><em>vous devriez</em> đọc ba âm tiết: de-vri-ez.</li></ul>"),
    doan("<h3>5. Ngữ điệu lịch sự</h3><p>Cùng một câu <em>Vous pourriez baisser la musique ?</em>: giọng lên nhẹ ở cuối là nhờ, giọng xuống mạnh là ra lệnh. Khi xin lỗi hay phản đối, nói <strong>chậm hơn</strong> và hạ giọng ở từ đầu.</p>"),
    doan("<h3>6. Chính tả: nghe giống, viết khác</h3>"),
    bang(["Viết", "Khi nào", "Ví dụ"], [
      ["leur (không s)", "trước động từ, nghĩa « cho họ »", "Je leur parle."],
      ["leur, leurs", "trước danh từ, nghĩa « của họ »", "leur chat, leurs enfants"],
      ["l'ai, les, l'est", "đại từ + avoir; mạo từ, đại từ; đại từ + être", "Je l'ai vu. Je les vois. Il l'est."],
      ["m'a, ma", "me + avoir; « của tôi »", "Il m'a vu. Ma sœur."],
      ["-rai, -rais", "tương lai; conditionnel", "Demain, je viendrai. J'aimerais venir."],
    ]),
    luuY("Mẹo của Léon", "Ghi âm ba câu: <em>Je lui ai dit. Je leur ai dit. Je le lui ai dit.</em> Nghe lại mà phân biệt được cả ba thì người khác cũng phân biệt được."),
  ],

  "b1-cd2-doc-hieu": [
    doan("<p>Đọc một lượt không tra từ, làm bài tập, rồi mới đọc lại và ghi từ mới. Hai bài báo này có <strong>nhiều người nói, mỗi người một ý</strong>: đó là kiểu văn bản của đề B1.</p>"),
    doc("d1"), doc("d2tp"), doc("d2jr"),
    luuY("Cách đọc", "Mỗi lần có tên người mới, ghi bên lề: người này ủng hộ, phản đối, hay ở giữa.", "Gặp đại từ (<em>le, leur, y, en</em>), hỏi ngay: nó thay cho gì? Câu hỏi đọc hiểu rất hay cài bẫy ở đó.", "Ý của tác giả thường nằm ở đoạn cuối, không nằm trong dấu « »."),
  ],

  "b1-cd2-de-noi-2": [
    doan("<h3>Dạng đề</h3><p><strong>Exercice en interaction</strong>, 3 đến 4 phút, <strong>không có giờ chuẩn bị riêng</strong>. Bạn bốc hai tình huống, chọn một. Giám khảo đóng một vai (hàng xóm, bạn, nhân viên...). Bạn phải giải quyết một việc: thuyết phục, thương lượng, khiếu nại, xin phép.</p>"),
    bang(["Người chấm chờ gì", "Nghĩa là"], [
      ["Faire face à une situation un peu inhabituelle", "xoay xở được khi chuyện không như dự tính"],
      ["Adapter les actes de parole à la situation", "nói đúng kiểu: tu với bạn, vous với người lạ, biết nhờ, từ chối, xin lỗi"],
      ["Répondre aux sollicitations de l'interlocuteur", "nghe người kia nói gì rồi mới đáp, không đọc thuộc"],
    ]),
    doan("<h3>Từng bước</h3><ol><li><strong>Chọn đề (vài giây):</strong> chọn tình huống bạn hình dung được ngay, đừng chọn đề có từ lạ.</li><li><strong>Tìm ba thứ:</strong> tôi là ai, nói với ai, tôi muốn được gì.</li><li><strong>Mở:</strong> chào, nói lý do tới gặp.</li><li><strong>Nêu vấn đề và hậu quả</strong>, mỗi thứ một câu.</li><li><strong>Đề nghị thứ nhất.</strong> Giám khảo sẽ từ chối: đó là kịch bản, không phải bạn sai.</li><li><strong>Nhận phần đúng, rồi đề nghị khác.</strong></li><li><strong>Kết:</strong> nhắc lại điều hai bên thống nhất, cảm ơn.</li></ol>"),
    doan("<h3>Đề mẫu</h3><p><em>Vous venez d'emménager. Votre voisin gare toujours son scooter devant votre porte. Vous allez le voir. Vous lui expliquez le problème et vous cherchez ensemble une solution. L'examinateur joue le rôle du voisin.</em></p><h3>Một đoạn đối thoại mẫu</h3><p><strong>Vous :</strong> <em>Bonjour, excusez-moi de vous déranger. Je suis votre nouvelle voisine, j'habite au rez-de-chaussée.</em></p><p><strong>Le voisin :</strong> <em>Ah, enchanté ! Tout se passe bien ?</em></p><p><strong>Vous :</strong> <em>Oui, merci. Je viens vous voir au sujet de votre scooter. Il est devant ma porte, et ce matin, je n'ai pas pu sortir ma poussette.</em></p><p><strong>Le voisin :</strong> <em>Mais je le mets là depuis dix ans !</em></p><p><strong>Vous :</strong> <em>Je comprends, vous en avez l'habitude. L'appartement était peut-être vide avant. Est-ce que vous pourriez le garer dans la cour ?</em></p><p><strong>Le voisin :</strong> <em>Dans la cour, on me l'a déjà volé une fois.</em></p><p><strong>Vous :</strong> <em>Ah, je ne le savais pas. Dans ce cas, on pourrait demander au gardien une place dans le garage à vélos. Il ferme à clé. Je peux lui en parler avec vous, si vous voulez.</em></p><p><strong>Le voisin :</strong> <em>Pourquoi pas ? Mais il ne sera pas là avant lundi.</em></p><p><strong>Vous :</strong> <em>Pas de problème. Jusqu'à lundi, laissez-moi juste un mètre pour passer. On fait comme ça ? Merci beaucoup de votre compréhension.</em></p>", "TP"),
    doan("<h3>Đề mẫu</h3><p><em>Tu voudrais adopter un chat, mais tes parents ne veulent pas d'animal à la maison. Tu essaies de convaincre ta mère. Tu réponds à ses inquiétudes et tu proposes des solutions. L'examinateur joue le rôle de ta mère.</em></p><h3>Một đoạn đối thoại mẫu</h3><p><strong>Toi :</strong> <em>Maman, tu as un moment ? J'aimerais te parler de quelque chose d'important.</em></p><p><strong>La mère :</strong> <em>Oh là là, qu'est-ce qui se passe ?</em></p><p><strong>Toi :</strong> <em>Rien de grave ! La chatte de Lina a eu des petits. J'aimerais en adopter un.</em></p><p><strong>La mère :</strong> <em>Un chat ? On en a déjà parlé, c'est non. Qui va s'en occuper ?</em></p><p><strong>Toi :</strong> <em>Moi. Je lui donnerais à manger avant l'école et je nettoierais sa caisse tous les soirs.</em></p><p><strong>La mère :</strong> <em>Tu disais la même chose pour les plantes, et elles sont mortes.</em></p><p><strong>Toi :</strong> <em>C'est vrai, tu as raison sur ce point. Mais une plante, ça ne miaule pas quand on l'oublie ! Et si on faisait un essai ? On pourrait garder le chat de Lina pendant les vacances. Si je m'en occupe bien, on en reparle.</em></p><p><strong>La mère :</strong> <em>Deux semaines, sans aide ?</em></p><p><strong>Toi :</strong> <em>Sans aide, je te le promets. Merci, maman !</em></p>", "JR"),
    bang(["Trong bài mẫu", "Vì sao ăn điểm"], [
      ["Excusez-moi de vous déranger / Tu as un moment ?", "mở đúng kiểu với đúng người"],
      ["Je comprends... / C'est vrai...", "đã nghe người kia rồi mới đáp"],
      ["Dans ce cas, on pourrait... / Et si on faisait...", "đổi đề nghị khi bị từ chối"],
      ["le, lui, en, y", "đại từ dùng tự nhiên, không lặp danh từ"],
      ["On fait comme ça ? / je te le promets", "có câu kết rõ ràng"],
    ]),
    luuY("Lỗi làm mất điểm", "Đồng ý ngay ở câu đầu: hết chuyện sau ba mươi giây.", "Nói một mình cả phút. Đây là đối thoại: hai ba câu rồi dừng cho người kia nói.", "Lẫn <em>tu</em> và <em>vous</em>. Chọn một kiểu ngay từ câu chào và giữ tới cuối.", "Không hiểu mà im lặng. Hãy nói <em>Pardon, vous voulez dire que... ?</em>"),
  ],

  "b1-cd2-de-nghe-1": [
    luuY("Format", "Bài 1 của phần Nghe B1: một <strong>hội thoại đời thường</strong> dài khoảng 250 đến 300 từ và <strong>6 câu hỏi chọn A, B, C</strong>, tổng <strong>7 điểm</strong>. Được nghe <strong>hai lần</strong>."),
    doan("<h3>a) Khuôn của một hội thoại B1</h3>"),
    bang(["Phần", "Câu hay nghe", "Đề hay hỏi"], [
      ["Mở đầu", "Tiens, tu tombes bien ! J'ai un problème.", "De quoi parlent-ils ?"],
      ["Vấn đề", "Mon propriétaire vend l'appartement.", "Quel est le problème de... ?"],
      ["Phản ứng", "Tu plaisantes ! À ta place, je...", "Comment réagit... ?"],
      ["Giải pháp bị bác", "J'y ai pensé, mais c'est trop loin.", "Pourquoi refuse-t-il... ?"],
      ["Giải pháp được chọn", "Finalement, je vais lui écrire.", "Que décide... ?"],
    ]),
    doan("<h3>b) Làm bài từng bước</h3><ol><li><strong>Đọc sáu câu hỏi trước.</strong> Câu hỏi đi theo thứ tự hội thoại, nên chúng kể sẵn cho bạn dàn ý.</li><li><strong>Lần 1:</strong> hai người là ai, có vấn đề gì, kết ra sao. Trả lời những câu chắc chắn.</li><li><strong>Lần 2:</strong> chỉ tập trung vào các câu còn trống.</li><li>Đáp án đúng thường <strong>nói lại bằng từ khác</strong>. Phương án chép nguyên một từ nghe được hay là bẫy.</li></ol>"),
    doan("<h3>c) Ví dụ có lời giải</h3><p><em>« Alors, tu as pris l'appartement de la rue Pasteur ? » « Non. Il me plaisait beaucoup, et le loyer était correct. Mais il est au-dessus d'un bar. J'y suis retournée un samedi soir : on ne s'entendait plus parler ! » « Et celui de ton oncle ? » « Je lui en ai parlé, mais il l'avait déjà promis à mon cousin. »</em></p><ul><li><strong>Pourquoi a-t-elle refusé le premier appartement ?</strong> Vì ồn. Hội thoại không nói chữ <em>bruit</em>: phải hiểu từ <em>on ne s'entendait plus parler</em>.</li><li><strong>L'appartement de son oncle :</strong> đã có người. <em>il l'avait déjà promis à mon cousin</em> : đại từ <em>l'</em> thay cho căn hộ.</li></ul>"),
    doan("<h3>d) Bẫy thường gặp</h3><ul><li><strong>Ý bị bác bỏ:</strong> nghe thấy <em>déménager</em> không có nghĩa là người ấy sẽ chuyển nhà.</li><li><strong>Ai nói?</strong> Đề hỏi ý của Paul mà phương án lại là ý của Léa.</li><li><strong>Plus-que-parfait:</strong> <em>on s'était mis d'accord</em> là chuyện trước đó, không phải kết quả hôm nay.</li><li><strong>mais, finalement, en fait:</strong> thông tin quyết định đứng ngay sau.</li></ul>"),
    luuY("Cách luyện", "Bài tập bên dưới cho bạn <strong>đọc lời hội thoại</strong> để quen khuôn và quen bẫy. Muốn luyện tai, che phần chữ và nhờ hai người đọc to với tốc độ bình thường."),
    luuY("Mẹo của Léon", "Nghe giọng trước khi nghe chữ: bực, đùa hay ngại? Nhiều câu hỏi B1 chỉ hỏi đúng một điều: người ấy cảm thấy thế nào."),
  ],

  "b1-cd2-kiem-tra": [
    doan("<p>24 câu máy chấm (từ vựng, ngữ pháp, đọc) và một bài viết ngắn. Đạt từ 50% là mở chủ đề sau. Làm một mạch, không giở lại bài học: có vậy kết quả mới cho bạn biết cần ôn gì.</p>"),
  ],

  "b1-cd2-tu-danh-gia": [
    doan("<p>Bạn làm được tới đâu? Chọn mức thật với mình, không ai chấm phần này.</p>"),
    { loai: "tuDanhGia", muc: [
      ["Je peux parler de ma famille et de mes relations avec chacun.", "Tôi nói được về gia đình và quan hệ của mình với từng người."],
      ["Je peux expliquer un problème à un voisin en restant poli.", "Tôi trình bày được một vấn đề với hàng xóm mà vẫn lịch sự."],
      ["Je peux utiliser le, la, les, lui, leur sans répéter le nom.", "Tôi dùng được le, la, les, lui, leur để không lặp danh từ."],
      ["Je peux remplacer une chose, un lieu ou une idée par en, y ou le.", "Tôi thay được một vật, một nơi hay một ý bằng en, y, le."],
      ["Je peux donner un ordre ou un conseil avec des pronoms.", "Tôi ra lời yêu cầu hay lời khuyên có đại từ."],
      ["Je peux demander, proposer et conseiller au conditionnel.", "Tôi nhờ, đề nghị và khuyên được bằng conditionnel."],
      ["Je peux reconnaître un argument de l'autre et proposer un compromis.", "Tôi nhận được phần đúng của người khác và đề nghị cách dung hoà."],
      ["Je peux négocier pendant trois minutes dans une situation imprévue.", "Tôi thương lượng được ba phút trong một tình huống bất ngờ."],
    ].map(([fr, vi], i) => ({ ma: `m${i + 1}`, fr, vi })) },
  ],

  "b1-cd2-tong-ket": [
    { loai: "tomTat", muc: [
      { ten: "Gia đình", y: [["Je suis proche de ma sœur.", "thân với ai"], ["Tu peux compter sur moi.", "trông cậy vào"]] },
      { ten: "Hàng xóm", y: [["prêter à, emprunter à", "cho mượn, đi mượn"], ["Je ne supporte plus ce bruit.", "không chịu nổi"]] },
      { ten: "Bất đồng, hoà giải", y: [["Tu m'en veux ?", "giận ai"], ["On a trouvé un compromis.", "cách dung hoà"]] },
      { ten: "COD, COI", y: [["Je l'aide, je lui parle.", "aider đi thẳng, parler à"], ["Les clés, je les ai données.", "COD đứng trước thì hợp"]] },
      { ten: "en, y", y: [["J'en ai trois. J'y pense.", "de..., à... (không phải người)"], ["Je ne le savais pas.", "le thay cho cả một ý"]] },
      { ten: "Mệnh lệnh", y: [["Dis-le-moi ! Ne me le dis pas !", "sau, rồi trước động từ"], ["Vas-y ! Prends-en !", "có s trước y, en"]] },
      { ten: "Conditionnel", y: [["Pourriez-vous m'aider ?", "nhờ lịch sự"], ["Et si on faisait une pause ?", "sau si là imparfait"]] },
      { ten: "Lập luận", y: [["C'est vrai que..., mais on pourrait...", "nhận phần đúng, rồi đề nghị"]] },
      { ten: "Nói phần 2", y: [["problème, proposition, refus, compromis", "3 đến 4 phút, luôn nghe rồi mới đáp"]] },
    ] },
  ],
};
