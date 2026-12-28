/* Chủ đề 3 Giáo trình B1: giao tiếp, ngữ âm, đọc hiểu, dạng đề (Đọc bài 1 bảng OUI/NON, Viết thư), kiểm tra, tổng
 * kết. Hội thoại và bài đọc dùng chung với bài tập (scripts/nhap/gtB1/cd3.mjs) nên chỉ sửa ở đây. */
import { doan, bang, luuY, hoiThoai } from "../a2/khoi.js";

export const HOI_THOAI = {
  ht1: hoiThoai("Hội thoại 1: chiếc vali đi nhầm nước", [
    "Mme Delmas | Bonjour, je viens de Hanoï et ma valise n'est pas arrivée. | Chào anh, tôi bay từ Hà Nội tới mà vali của tôi không thấy đâu.",
    "L'employé | Vous avez votre étiquette de bagage ? Merci... Ah. Votre valise va très bien, madame. Elle est à Lisbonne. | Chị có thẻ hành lý không ạ? Cảm ơn chị... À. Vali của chị vẫn ổn. Nó đang ở Lisbonne.",
    "Mme Delmas | À Lisbonne ? Elle voyage mieux que moi ! Et quand est-ce que je la récupérerai ? | Ở Lisbonne ư? Nó đi du lịch sướng hơn cả tôi! Thế bao giờ tôi lấy lại được?",
    "L'employé | Dès qu'elle aura atterri, on vous la livrera à l'hôtel. Demain soir, normalement. | Ngay khi nó hạ cánh, chúng tôi sẽ giao tới khách sạn cho chị. Bình thường là tối mai.",
    "Mme Delmas | Demain soir ? Mais j'ai une conférence demain matin, et je suis en sandales ! | Tối mai? Nhưng sáng mai tôi có hội thảo, mà tôi đang đi xăng đan!",
    "L'employé | Je comprends. Vous pouvez acheter le nécessaire, dans la limite de cent euros. Gardez bien les factures. | Tôi hiểu. Chị có thể mua đồ cần thiết, tối đa một trăm euro. Chị nhớ giữ hoá đơn.",
    "Mme Delmas | Et je serai remboursée quand ? | Rồi bao giờ tôi được hoàn tiền?",
    "L'employé | Trois semaines après votre demande. Le formulaire est en ligne. | Ba tuần sau khi chị gửi yêu cầu. Mẫu đơn có trên mạng.",
    "Mme Delmas | Bon. Alors, une dernière question : où se trouve le magasin de chaussures le plus proche ? | Thôi được. Vậy câu cuối: cửa hàng giày gần nhất ở đâu ạ?",
    "L'employé | Au premier étage. Et si je peux me permettre, prenez des chaussures confortables : la navette est en panne. | Ở tầng hai. Và xin phép góp ý, chị chọn giày êm vào: xe trung chuyển đang hỏng.",
  ], "TP"),
  ht2: hoiThoai("Hội thoại 2: kỳ nghỉ không máy bay", [
    "Yann | Pour les vacances, j'ai une proposition : cette année, on ne prend pas l'avion. | Kỳ nghỉ này anh có đề nghị: năm nay mình không đi máy bay.",
    "Diệu | Pas d'avion ? Et la Grèce ? On en parle depuis deux ans ! | Không máy bay? Thế còn Hy Lạp? Mình bàn cả hai năm nay rồi!",
    "Yann | On ira en Grèce, mais en train, puis en bateau. Regarde, j'ai fait un itinéraire. | Mình vẫn đi Hy Lạp, nhưng bằng tàu hoả rồi tàu thuỷ. Xem này, anh lên lộ trình rồi.",
    "Diệu | Trois jours de voyage... On n'a que deux semaines ! | Ba ngày đi đường... Mình chỉ có hai tuần!",
    "Yann | Justement, le trajet fera partie des vacances. On dînera à Bologne, on dormira sur le pont, sous les étoiles. | Chính thế, đường đi cũng là kỳ nghỉ. Mình ăn tối ở Bologne, ngủ trên boong dưới trời sao.",
    "Diệu | La dernière fois que tu m'as promis des étoiles, il a plu pendant six jours. | Lần trước anh hứa có sao, trời mưa suốt sáu ngày.",
    "Yann | C'est vrai... Alors, on réservera une cabine. Et ça coûtera moins cher que l'avion en août. | Đúng là thế... Vậy mình đặt cabin. Mà vẫn rẻ hơn máy bay tháng tám.",
    "Diệu | D'accord pour l'aller. Mais au retour, je serai fatiguée. | Lượt đi thì được. Nhưng lượt về em sẽ mệt.",
    "Yann | On coupe la poire en deux : bateau à l'aller, avion au retour ? | Mình chia đôi nhé: đi tàu, về máy bay?",
    "Diệu | Non. Bateau dans les deux sens, mais c'est moi qui choisis la cabine. | Không. Cả hai lượt đều đi tàu, nhưng em chọn cabin.",
  ], "TP"),
  ht3: hoiThoai("Hội thoại 1: chuẩn bị đón bạn trao đổi", [
    "Le père | Ton correspondant arrive dans trois jours, et sa chambre ressemble à un grenier. | Ba ngày nữa bạn trao đổi của con tới, mà phòng cho bạn trông như gác xép.",
    "An | Je la rangerai dès que j'aurai fini mon exposé. Papa, il mange quoi, un Écossais ? | Con sẽ dọn ngay khi làm xong bài thuyết trình. Bố ơi, người Scotland ăn gì ạ?",
    "Le père | La même chose que toi, je suppose. Tu ne le lui as pas demandé ? | Chắc giống con thôi. Con chưa hỏi bạn à?",
    "An | Si, il m'a répondu « tout sauf le poisson ». Et maman a prévu du poisson quatre soirs sur dix ! | Có ạ, bạn trả lời « gì cũng được trừ cá ». Mà mẹ định nấu cá bốn trên mười tối!",
    "Le père | On changera le menu. Et le week-end, qu'est-ce que vous ferez ? | Mình sẽ đổi thực đơn. Thế cuối tuần hai đứa làm gì?",
    "An | Samedi, on ira au marché aux puces. Dimanche, je ne sais pas. J'ai peur du silence, entre nous... | Thứ bảy tụi con đi chợ đồ cũ. Chủ nhật thì con chưa biết. Con sợ hai đứa ngồi im lặng...",
    "Le père | À son âge, je suis allé chez un Italien. Le premier soir, on s'est regardés en silence pendant une heure. | Hồi bằng tuổi bạn, bố sang nhà một bạn người Ý. Tối đầu, hai đứa nhìn nhau im lặng cả tiếng.",
    "An | Et après ? | Rồi sao ạ?",
    "Le père | Après, on a joué au ping-pong. Il est venu à mon mariage. | Rồi bố với bạn chơi bóng bàn. Bạn ấy đã tới dự đám cưới của bố.",
    "An | Attends... c'est Paolo ? Alors, il faut absolument réparer la table du garage ! | Khoan... chú Paolo ấy ạ? Vậy phải sửa ngay cái bàn trong ga ra thôi!",
  ], "JR"),
  ht4: hoiThoai("Hội thoại 2: lạc đoàn", [
    "Bảo | Allô, madame Fournier ? C'est Bảo. Je crois que je suis perdu. | A lô, cô Fournier ạ? Em Bảo đây. Hình như em bị lạc.",
    "Mme Fournier | Bảo ! Nous t'avons compté dans le bus... Où es-tu ? | Bảo! Lúc trên xe đã đếm đủ em rồi mà... Em đang ở đâu?",
    "Bảo | Devant une fontaine. Je prenais une photo, et quand je me suis retourné, il n'y avait plus personne. | Trước một đài phun nước. Em đang chụp ảnh, quay lại thì chẳng còn ai.",
    "Mme Fournier | Il y a dix fontaines dans cette ville ! Tu vois un nom de rue ? | Thành phố này có mười đài phun nước! Em có thấy tên phố không?",
    "Bảo | Rue des Tanneurs. En face, il y a une librairie avec un chat dans la vitrine. | Phố Tanneurs ạ. Đối diện có hiệu sách, có con mèo trong tủ kính.",
    "Mme Fournier | Parfait, je connais. Reste là, ne bouge pas. J'arrive dans un quart d'heure. | Tốt rồi, cô biết chỗ đó. Em đứng yên đấy. Mười lăm phút nữa cô tới.",
    "Bảo | Je suis désolé, madame. Tout le monde m'attend à cause de moi ? | Em xin lỗi cô. Mọi người phải đợi vì em ạ?",
    "Mme Fournier | Non, les autres visitent déjà le musée avec M. Haddad. Tu as bien fait de m'appeler tout de suite. | Không, các bạn đang thăm bảo tàng với thầy Haddad rồi. Em gọi ngay cho cô là đúng.",
    "Bảo | Je peux attendre dans la librairie ? Il commence à pleuvoir. | Em đợi trong hiệu sách được không ạ? Trời bắt đầu mưa.",
    "Mme Fournier | Oui, mais seulement là. Et Bảo... la prochaine fois, la photo, tu la prendras avec nous ! | Được, nhưng chỉ ở đó thôi. Này Bảo... lần sau chụp ảnh thì chụp cùng cả đoàn nhé!",
  ], "JR"),
};

export const BAI_DOC = {
  d1: { tieuDe: "Bài đọc 1: Le village qui ne voulait plus être beau", dt: null, van: [
    "Il y a encore dix ans, personne ne connaissait Sauvelade-le-Haut, ses cent quarante habitants et sa rue bordée de roses. Puis une photo a fait le tour d'Internet. L'été suivant, trois mille personnes par jour montaient la petite route.",
    "Au début, tout le monde était content. Le café a doublé ses ventes, une boulangerie a ouvert. « On se sentait fiers », raconte Odette, soixante-dix-huit ans. Mais les visiteurs restaient quarante minutes, le temps d'une photo. Ils entraient dans les jardins, s'asseyaient sur les fenêtres et repartaient sans rien acheter. « Un matin, j'ai trouvé une famille dans ma cuisine. Ils croyaient que c'était un musée ! »",
    "En 2022, la mairie a pris une décision étonnante. Elle n'a pas fermé le village, elle n'a pas fait payer l'entrée. Elle a simplement installé le parking à trois kilomètres. Pour voir les roses, il faut maintenant marcher une heure, à travers les vignes. Les personnes âgées ou malades peuvent prendre une petite navette, le matin.",
    "Le résultat a surpris tout le monde. Les visiteurs sont cinq fois moins nombreux, mais ils passent la journée sur place, ils déjeunent, ils dorment même au gîte. « Quand on a marché une heure, on n'est plus pressé », résume le maire, Bastien Roche.",
    "Seul le patron du café n'est pas convaincu : il vend moins de bouteilles d'eau qu'avant. Odette, elle, a retrouvé ses habitudes. Elle laisse de nouveau sa porte ouverte. « L'autre jour, un jeune couple a frappé. Frappé, vous vous rendez compte ! Je leur ai offert le café. »",
  ] },
  d2tp: { tieuDe: "Bài đọc 2: Peut-on encore voyager sans téléphone ?", dt: "TP", van: [
    "L'agence Boussole propose une idée surprenante : à l'aéroport, vous remettez votre téléphone au guide, dans une enveloppe fermée. Vous le récupérerez huit jours plus tard. Entre les deux, une carte en papier, un carnet et un appareil photo de vingt-quatre poses.",
    "Qui achète un tel voyage ? Pas seulement des nostalgiques, explique la fondatrice, Maud Kessler. « La moitié de nos clients ont moins de trente-cinq ans. Ils me disent tous la même chose : je suis allé au bout du monde, et j'ai passé mes soirées à répondre à des messages. »",
    "Karim, trente et un ans, est parti avec eux au Maroc. Les deux premiers jours, il cherchait son téléphone dans sa poche toutes les cinq minutes. « Le troisième jour, je me suis perdu dans Fès. J'ai demandé mon chemin à un tailleur, et j'ai fini chez lui, à boire du thé avec ses fils. Avec une application, on retrouve son hôtel en dix minutes. Mais on n'a rien à raconter. »",
    "Le journaliste de voyage Paul Anselme se montre plus prudent. Pour lui, le téléphone n'est pas l'ennemi : il rassure la famille, il traduit, il aide en cas d'accident. « Payer quelqu'un pour garder son téléphone, c'est un luxe un peu ridicule. Il suffit de l'éteindre. »",
    "Il suffit, vraiment ? À la fin du séjour, l'agence rend les enveloppes. D'après Maud Kessler, un client sur trois attend d'être rentré chez lui pour ouvrir la sienne. Les autres l'ouvrent dans le taxi. Karim fait partie du second groupe. « Mais j'ai d'abord appelé ma mère », précise-t-il.",
  ] },
  d2jr: { tieuDe: "Bài đọc 2: Trois mois dans la famille d'un autre", dt: "JR", van: [
    "Partir trois mois à l'étranger, vivre dans une famille, suivre les cours d'un lycée inconnu : chaque année, des élèves de quinze ou seize ans tentent l'aventure. Nous avons retrouvé deux d'entre eux un an après leur retour.",
    "Clémence avait choisi la Finlande, « pour la neige ». Elle a surtout découvert le silence. « Chez moi, à table, tout le monde se coupe la parole. Là-bas, on pouvait manger dix minutes sans parler. Je croyais qu'ils ne m'aimaient pas ! » Un soir, sa mère d'accueil lui a expliqué : se taire ensemble, c'est se sentir bien ensemble. « Maintenant, je trouve ma famille très bruyante », dit-elle en riant.",
    "Pour Ismaël, parti en Irlande, le début a été plus dur. Il comprenait un mot sur deux, et il passait les récréations dans les toilettes avec son livre. Au bout de trois semaines, il a voulu rentrer. Son professeur lui a proposé un marché : s'inscrire à une activité, n'importe laquelle, et attendre quinze jours. Il a choisi la cuisine. « On apprend vite les verbes quand quelque chose brûle ! »",
    "Tous deux ont dû rattraper les cours de mathématiques en rentrant, et Ismaël a passé une partie de l'été à réviser. Regrettent-ils ? Pas une seconde. Clémence apprend toujours le finnois, le soir, avec des chansons. Ismaël, lui, prépare le dîner du dimanche, et toute sa famille en redemande.",
    "La conseillère Hélène Brunet, qui prépare ces départs, donne pourtant un conseil inattendu : « Ne partez pas pour fuir un problème. Il prendra l'avion avec vous. Partez parce que vous êtes curieux. »",
  ] },
};
const doc = (k) => { const d = BAI_DOC[k]; return doan(`<h3>${d.tieuDe}</h3>${d.van.map((p) => `<p><em>${p}</em></p>`).join("")}`, d.dt); };

export const KHOI_CD3_KY_NANG = {
  "b1-cd3-giao-tiep": [
    HOI_THOAI.ht1, HOI_THOAI.ht2, HOI_THOAI.ht3, HOI_THOAI.ht4,
    doan("<h3>Mẫu câu chức năng</h3>"),
    bang(["Chức năng", "Mẫu câu", "Ghi chú"], [
      ["Báo sự cố", "Ma valise n'est pas arrivée.", "nói sự việc trước, cảm xúc sau"],
      ["Nói lý do không hài lòng", "La chambre ne correspond pas à ma réservation.", ""],
      ["Nói hậu quả", "À cause du retard, j'ai raté ma correspondance.", "à cause de + danh từ"],
      ["Hỏi giải pháp", "Que me proposez-vous ?", ""],
      ["Yêu cầu lịch sự", "Je souhaiterais être remboursé.", "conditionnel"],
      ["Hỏi thời hạn", "Dans combien de temps aurai-je une réponse ?", "đảo ngữ, trang trọng"],
      ["Nêu kế hoạch", "On dormira à Bologne, puis on prendra le bateau.", "futur simple"],
      ["Đặt điều kiện thời gian", "Dès que tu auras réservé, dis-le-moi.", "futur antérieur"],
      ["Đề nghị chia đôi", "On coupe la poire en deux ?", "thân mật"],
      ["Trấn an", "Ne t'inquiète pas, tout ira bien.", ""],
      ["Hỏi đường khi lạc", "Je suis perdu, je cherche la rue des Tanneurs.", ""],
      ["Tả nơi mình đứng", "Je suis devant une fontaine, en face d'une librairie.", ""],
      ["Hỏi về phong tục", "Est-ce qu'il faut se déchausser ?", ""],
      ["Xin lỗi vì vô ý", "Excusez-moi, je ne savais pas que ça ne se faisait pas.", "ça ne se fait pas: không nên làm"],
      ["Kể ngạc nhiên", "Ce qui m'a le plus surpris, c'est le silence.", ""],
      ["Khuyên nơi đáng đi", "Ça vaut vraiment le détour.", "đáng để ghé qua"],
    ]),
    doan("<h3>Đóng vai với AI</h3><p>Bạn giữ một vai, AI giữ vai còn lại và nói tiếng Pháp với bạn. Đọc kỹ vai của mình, bấm « Bắt đầu », rồi ghi âm từng lượt (không tiện nói thì gõ). Người đối diện sẽ có một <strong>điều bất ngờ</strong>: nghe kỹ rồi mới đổi yêu cầu. Xong phiên, AI nhận xét theo tiêu chí phần Nói DELF B1.</p>"),
    { loai: "dongVaiAI", id: "gtdv-b1cd3-1", ten: "1. Khiếu nại ở quầy lễ tân", vai: "Bạn đã đặt một phòng yên tĩnh nhìn ra biển, nhưng nhận phòng nhìn ra công trường. Xuống quầy, nói rõ sự việc và hậu quả, rồi thương lượng một giải pháp.", ai: "Lễ tân khách sạn, lịch sự nhưng nói rằng khách sạn đã hết phòng.", doiTuong: "TP", dt: "TP" },
    { loai: "dongVaiAI", id: "gtdv-b1cd3-2", ten: "2. Chọn kiểu đi nghỉ với một người bạn", vai: "Bạn muốn đi chậm, bằng tàu hoả và ngủ nhà dân. Bạn của bạn thích khách sạn có hồ bơi và máy bay. Trình bày ý của mình, nghe ý kia và cùng lên một kế hoạch.", ai: "Bạn thân của bạn, vui tính, mê tiện nghi và sợ mất thời gian.", doiTuong: "TP", dt: "TP" },
    { loai: "dongVaiAI", id: "gtdv-b1cd3-3", ten: "1. Tối đầu tiên ở gia đình đón", vai: "Bạn vừa tới nhà gia đình đón trong chuyến trao đổi. Tự giới thiệu, hỏi về thói quen trong nhà, và khéo léo nói rằng có một món bạn không ăn được.", ai: "Người lớn trong gia đình đón bạn, nồng hậu và đã nấu một món đặc biệt.", doiTuong: "JR", dt: "JR" },
    { loai: "dongVaiAI", id: "gtdv-b1cd3-4", ten: "2. Thuyết phục bạn cùng đi trao đổi", vai: "Lớp bạn có chuyến trao đổi hai tuần. Người bạn thân nhất của bạn không dám đăng ký. Hỏi xem bạn ấy sợ điều gì, trả lời từng nỗi lo và rủ bạn ấy cùng đi.", ai: "Bạn thân của bạn, ngại nói tiếng nước ngoài và sợ nhớ nhà.", doiTuong: "JR", dt: "JR" },
  ],

  "b1-cd3-ngu-am": [
    doan("<h3>1. Chữ e trong futur simple: thường nuốt</h3><p>Ở động từ -er, chữ <em>e</em> trước <em>r</em> gần như không đọc: <em>je dîn(e)rai</em>, <em>nous rest(e)rons</em>, <em>tu appell(e)ras</em>. Đọc rõ cả chữ e nghe sẽ nặng như đọc chính tả.</p><p>Nhưng khi trước nó có hai phụ âm khác nhau thì giữ e cho dễ đọc: <em>je parl<strong>e</strong>rai, il montr<strong>e</strong>ra</em>.</p>"),
    bang(["Nghe", "Nghĩa", "Cách phân biệt"], [
      ["il dînait / il dînera", "đã / sẽ ăn tối", "câu sau có [ʁa]"],
      ["nous dînons / nous dînerons", "hiện tại / tương lai", "câu sau có r: [dinʁɔ̃]"],
      ["elle a fini / elle aura fini", "đã xong / sẽ xong", "[a] khác [oʁa]"],
      ["ils sont partis / ils seront partis", "đã đi / sẽ đi rồi", "[sɔ̃] khác [səʁɔ̃]"],
    ]),
    doan("<h3>2. aurai và serai</h3><p><em>j'aurai</em> [ʒɔʁe], <em>tu auras</em> [tyoʁa], <em>je serai</em> đọc nhanh thành <em>j'serai</em> [ʃsʁe]. Nghe thấy một chữ r nhỏ trước phân từ là biết đang ở tương lai.</p>"),
    doan("<h3>3. Nối âm với tính từ đứng trước</h3><p>Tính từ đứng trước danh từ thì <strong>bắt buộc nối</strong>:</p><ul><li><em>un peti<strong>t‿</strong>hôtel</em> [t], <em>un gran<strong>d‿</strong>homme</em> đọc thành [t]</li><li><em>de vieille<strong>s‿</strong>îles, mes ancien<strong>s‿</strong>amis</em> [z]</li><li><em>un bo<strong>n‿</strong>accueil</em> [n], nguyên âm mũi mở ra: đọc như <em>bonne</em></li></ul><p>Tính từ đứng sau thì ở số ít không nối: <em>un hôtel / ancien</em>.</p>"),
    doan("<h3>4. bel, nouvel, vieil</h3><p>Đọc y hệt dạng giống cái: <em>un bel été</em> như <em>belle</em>, <em>un vieil hôtel</em> như <em>vieille</em> [vjɛj]. Nghe thì giống, viết thì khác.</p>"),
    doan("<h3>5. Ngắt câu có mốc thời gian</h3><p>Mệnh đề thời gian đứng đầu thì lên giọng ở cuối vế, rồi nghỉ: <em>Dès que tu auras fini ↗ / on partira ↘.</em> Giọng lên báo cho người nghe: còn vế sau.</p>"),
    doan("<h3>6. Chính tả: nghe giống, viết khác</h3>"),
    bang(["Viết", "Khi nào", "Ví dụ"], [
      ["quand", "khi", "Quand tu viendras."],
      ["quant à", "về phần", "Quant à moi, je reste."],
      ["qu'en", "que + en", "Qu'en penses-tu ?"],
      ["bel, belle", "trước danh từ giống đực có nguyên âm; giống cái", "un bel endroit, une belle plage"],
      ["prêt, près", "sẵn sàng; gần", "Je suis prêt à partir. C'est près du port."],
      ["-ai, -ez", "je ở futur; vous", "je partirai, vous partirez"],
    ]),
    luuY("Mẹo của Léon", "Đọc to ba câu, mỗi câu nhanh hơn câu trước: <em>On dînera là-bas. On dînera là-bas ce soir. On dînera là-bas quand tu seras prêt.</em> Chữ e nuốt được rồi thì tự nhiên hẳn."),
  ],

  "b1-cd3-doc-hieu": [
    doan("<p>Đọc một lượt không tra từ, làm bài tập, rồi mới đọc lại và ghi từ mới. Cả hai bài đều kể một <strong>thay đổi</strong>: trước thế nào, ai quyết định gì, sau đó ra sao.</p>"),
    doc("d1"), doc("d2tp"), doc("d2jr"),
    luuY("Cách đọc", "Gạch chân các mốc thời gian (<em>il y a dix ans, en 2022, au bout de trois semaines</em>): chúng chia bài thành từng đoạn trước và sau.", "Tìm người <strong>không đồng ý</strong>. Bài báo B1 gần như luôn có một người như vậy, và đề rất hay hỏi vì sao.", "Câu trong « » ở cuối bài thường là câu đùa. Hiểu câu đùa là hiểu cả bài."),
  ],

  "b1-cd3-de-doc-1": [
    luuY("Format", "Bài 1 của phần Đọc B1: <strong>một người cần chọn</strong>, có 4 yêu cầu; <strong>4 tài liệu ngắn</strong>, mỗi tài liệu khoảng 100 từ. Bạn đánh dấu <strong>OUI</strong> hoặc <strong>NON</strong> cho từng yêu cầu ở từng tài liệu: 16 ô, mỗi ô 0,5 điểm, tổng <strong>8 điểm</strong>."),
    doan("<h3>a) Làm bài từng bước</h3><ol><li><strong>Đọc bốn yêu cầu trước</strong>, đổi mỗi yêu cầu thành một câu hỏi rất ngắn: <em>dưới 60 euro? có xe buýt? nhận chó? có bữa tối?</em></li><li><strong>Đọc từng tài liệu một lần</strong>, dò cả bốn câu hỏi cùng lúc, tô vào chỗ trả lời.</li><li>Đánh dấu ngay bốn ô của tài liệu ấy rồi mới sang tài liệu sau.</li><li><strong>Đủ 16 ô.</strong> Không được bỏ trống: để trống là mất điểm, chọn đại vẫn có cơ hội.</li></ol><p>Thời gian: khoảng 12 phút. Phần Đọc có 45 phút cho ba bài.</p>"),
    doan("<h3>b) Ví dụ có lời giải</h3><p><em>Vous cherchez un hébergement pour deux nuits. Vous voulez : 1. payer <strong>60 euros maximum</strong> par nuit ; 2. pouvoir venir <strong>sans voiture</strong> ; 3. emmener votre <strong>chien</strong> ; 4. <strong>dîner sur place</strong>.</em></p><p><strong>Le Moulin de Lise.</strong> <em>Au bord de la rivière, Lise vous accueille dans l'une de ses trois chambres, à partir de 52 euros. Le soir, vous partagerez sa table : soupe du jardin et tarte maison. La gare est à dix kilomètres, mais Lise ira vous chercher si vous la prévenez la veille. Pour la tranquillité de ses poules, nos amis à quatre pattes restent à la maison.</em></p>"),
    bang(["Yêu cầu", "Trả lời", "Chỗ chứng minh"], [
      ["1. 60 euro trở xuống", "OUI", "« à partir de 52 euros »"],
      ["2. không cần xe riêng", "OUI", "ga xa, nhưng « Lise ira vous chercher »"],
      ["3. mang chó", "NON", "« nos amis à quatre pattes restent à la maison »"],
      ["4. ăn tối tại chỗ", "OUI", "« vous partagerez sa table »"],
    ]),
    doan("<p>Không chỗ nào viết chữ <em>chien</em> hay <em>dîner</em>. Đề B1 luôn <strong>nói lại bằng từ khác</strong>.</p><h3>c) Bẫy thường gặp</h3><ul><li><strong>Có từ khoá mà câu trả lời là NON:</strong> <em>Le restaurant est fermé le lundi</em> khi bạn tới đúng thứ hai.</li><li><strong>Điều kiện nhỏ:</strong> <em>gratuit pour les moins de douze ans, sauf en août, sur réservation, hors saison</em>.</li><li><strong>Con số phải tính:</strong> <em>45 euros par personne</em> cho hai người là 90 euro.</li><li><strong>Không nhắc tới:</strong> tài liệu không nói gì về yêu cầu ấy thì đánh <strong>NON</strong>.</li></ul>"),
    bang(["Yêu cầu trong đề", "Tài liệu hay viết"], [
      ["gratuit", "offert, sans supplément, compris dans le prix"],
      ["près du centre", "à deux pas de, à cinq minutes à pied"],
      ["avec des enfants", "en famille, dès six ans, tout public"],
      ["ouvert toute l'année", "été comme hiver, sans interruption"],
      ["annuler", "changer d'avis, jusqu'à la veille, sans frais"],
      ["accessible en transports", "navette, arrêt de bus, au départ de la gare"],
    ]),
    luuY("Lỗi làm mất điểm", "Chọn tài liệu mình thích nhất rồi đánh OUI hết. Đề không hỏi chỗ nào hay nhất, đề hỏi từng ô.", "Đọc một yêu cầu qua cả bốn tài liệu rồi quay lại: phải đọc mỗi tài liệu bốn lần, hết giờ.", "Dùng hiểu biết riêng. Chỉ tin điều được viết ra."),
    luuY("Mẹo của Léon", "Làm xong, nhìn lại bảng: nếu cả một hàng toàn OUI hoặc toàn NON thì kiểm lại hàng ấy. Có thể đúng, nhưng thường là đọc sót một điều kiện nhỏ."),
  ],

  "b1-cd3-de-viet": [
    doan("<h3>Dạng đề</h3><p>Bài Viết B1 hay cho bạn một tình huống phải viết <strong>thư hoặc email</strong>: khiếu nại, xin thông tin, cảm ơn, hay kể một chuyến đi. Đề thi thật đòi ít nhất 160 từ. Ở chủ đề này bạn viết <strong>120 từ</strong>, hơn Chủ đề 1 một đoạn: kể sự việc, nói cảm nhận, rồi <strong>nêu yêu cầu hoặc lời khuyên</strong>.</p>"),
    doan("<h3>Thư khiếu nại: năm phần</h3>", "TP"),
    bang(["Phần", "Việc cần làm", "Câu dùng được ngay"], [
      ["1. Objet", "nói chuyện gì trong năm từ", "Objet : séjour du 3 au 5 mai"],
      ["2. Mở", "tôi là ai, viết vì sao", "Madame, Monsieur, Je vous écris au sujet de..."],
      ["3. Sự việc", "đã hứa gì, thực tế ra sao", "Votre site annonçait..., mais en arrivant, nous avons découvert..."],
      ["4. Hậu quả, cảm nhận", "tôi đã chịu gì", "Nous avons donc dû..., nous avons été très déçus."],
      ["5. Yêu cầu và kết", "tôi muốn gì, trong bao lâu", "Je vous demande donc de... Je vous prie d'agréer, Madame, Monsieur, mes salutations distinguées."],
    ], "TP"),
    doan("<h3>Đề mẫu và bài mẫu</h3><p><strong>Đề:</strong> <em>Vous avez loué un gîte pour un week-end. Rien ne s'est passé comme prévu. Vous écrivez au propriétaire : vous racontez les problèmes, vous dites ce que vous avez ressenti et vous demandez un dédommagement.</em></p><p><em>Objet : week-end du 12 octobre au gîte des Tilleuls</em></p><p><em>Monsieur,</em></p><p><em>J'ai loué votre gîte pour deux nuits, du 12 au 14 octobre, avec mes parents et mes deux enfants. Je vous écris parce que ce séjour a été très différent de votre annonce.</em></p><p><em>Votre site parlait d'une maison chauffée et d'une cuisine équipée. Quand nous sommes arrivés, il faisait douze degrés dans le salon et le four ne marchait pas. Nous vous avons appelé trois fois, sans réponse. Après avoir attendu deux heures, nous avons acheté des couvertures et nous avons dîné de pain et de fromage.</em></p><p><em>Je suis vraiment déçue, surtout pour mon père, qui fêtait ses soixante-dix ans. Nous avions préparé cette surprise pendant des mois.</em></p><p><em>C'est pourquoi je vous demande de me rembourser une nuit, soit quatre-vingt-dix euros. Vous trouverez en pièce jointe des photos et la facture des couvertures.</em></p><p><em>Dans l'attente de votre réponse, je vous prie d'agréer, Monsieur, mes salutations distinguées.</em></p><p><em>Hà Lê</em></p>", "TP"),
    bang(["Trong bài mẫu", "Vì sao ăn điểm"], [
      ["Votre site parlait de... Quand nous sommes arrivés...", "đặt lời hứa cạnh thực tế, đúng imparfait và passé composé"],
      ["Après avoir attendu deux heures", "cấu trúc thời gian của chủ đề này"],
      ["surtout pour mon père", "cảm nhận có lý do cụ thể"],
      ["C'est pourquoi je vous demande de", "yêu cầu rõ, có con số"],
      ["Không có câu nào giận dữ", "đúng giọng thư trang trọng"],
    ], "TP"),
    doan("<h3>Email kể chuyến đi: năm phần</h3>", "JR"),
    bang(["Phần", "Việc cần làm", "Câu dùng được ngay"], [
      ["1. Mở", "chào, nói mình đang ở đâu, từ đâu về", "Salut Léa, Je suis rentré hier de..."],
      ["2. Khung cảnh", "nơi ở, người đón, không khí", "J'habitais chez..., la maison donnait sur..."],
      ["3. Một chuyện", "một việc bất ngờ, kể kỹ", "Le deuxième jour, au moment où..."],
      ["4. Cảm nhận", "ngạc nhiên, học được gì", "Ce qui m'a le plus surpris, c'est..."],
      ["5. Lời khuyên và kết", "rủ bạn, hẹn gặp", "Si tu y vas un jour, n'oublie pas de... Bises,"],
    ], "JR"),
    doan("<h3>Đề mẫu và bài mẫu</h3><p><strong>Đề:</strong> <em>Tu rentres d'un échange scolaire. Tu écris à un ami ou à une amie : tu racontes ton séjour, tu dis ce qui t'a surpris et tu lui donnes des conseils pour partir à son tour.</em></p><p><em>Salut Emma,</em></p><p><em>Je suis rentré hier de Belgique et je dors encore debout ! J'ai passé dix jours chez Wout, mon correspondant. Sa maison donnait sur un canal, et chaque matin, des canards nous réveillaient.</em></p><p><em>Le troisième jour, nous sommes partis au lycée à vélo. Au moment où je tournais, j'ai vu trop tard une camionnette de fleurs. Je suis tombé dans les tulipes ! Le fleuriste, au lieu de crier, m'a offert un bouquet pour ma famille d'accueil.</em></p><p><em>Ce qui m'a le plus surpris, c'est l'heure du dîner : dix-huit heures ! À vingt-deux heures, j'avais une faim de loup. Au début, je n'osais pas le dire. Quand j'en ai enfin parlé, tout le monde a ri, et la mère de Wout m'a montré le placard à biscuits.</em></p><p><em>Si tu pars l'année prochaine, n'oublie pas de poser des questions dès le premier soir. Et emporte un petit jeu de cartes : ça aide beaucoup !</em></p><p><em>Bises,<br>Phúc</em></p>", "JR"),
    bang(["Trong bài mẫu", "Vì sao ăn điểm"], [
      ["Au moment où je tournais, j'ai vu...", "imparfait và passé composé quanh một mốc"],
      ["Je suis tombé dans les tulipes !", "một chuyện cụ thể thay cho danh sách nơi đã thăm"],
      ["Ce qui m'a le plus surpris, c'est...", "trả lời đúng ý thứ hai của đề"],
      ["n'oublie pas de, emporte", "có lời khuyên, đúng ý thứ ba"],
    ], "JR"),
    luuY("Lỗi làm mất điểm", "Bỏ sót một ý của đề. Gạch chân từng động từ trong đề (<em>racontez, dites, demandez</em>), mỗi động từ một đoạn.", "Lẫn giọng: <em>Salut</em> trong thư cho khách sạn, <em>mes salutations distinguées</em> cho bạn thân.", "Viết đủ từ nhưng không có đoạn. Mỗi phần xuống dòng một lần."),
    luuY("Mẹo của Léon", "Viết câu yêu cầu, hoặc lời khuyên, <strong>trước tiên</strong> trên giấy nháp. Biết mình đi tới đâu thì kể sự việc không lan man."),
  ],

  "b1-cd3-kiem-tra": [
    doan("<p>24 câu máy chấm (từ vựng, ngữ pháp, đọc) và một bài viết ngắn. Đạt từ 50% là qua chủ đề. Làm một mạch, không giở lại bài học: có vậy kết quả mới cho bạn biết cần ôn gì.</p>"),
  ],

  "b1-cd3-tu-danh-gia": [
    doan("<p>Bạn làm được tới đâu? Chọn mức thật với mình, không ai chấm phần này.</p>"),
    { loai: "tuDanhGia", muc: [
      ["Je peux décrire un hébergement et comparer deux offres.", "Tôi tả được một chỗ ở và so sánh hai lựa chọn."],
      ["Je peux expliquer un problème de voyage et demander une solution.", "Tôi trình bày được một sự cố khi đi xa và yêu cầu giải pháp."],
      ["Je peux raconter un malentendu ou une surprise dans un autre pays.", "Tôi kể được một lần hiểu lầm hay ngạc nhiên ở nước khác."],
      ["Je peux parler de mes projets au futur proche et au futur simple.", "Tôi nói được về dự định bằng futur proche và futur simple."],
      ["Je peux dire qu'une action sera terminée avant une autre.", "Tôi nói được một việc sẽ xong trước một việc khác."],
      ["Je peux placer un adjectif au bon endroit et comprendre son sens.", "Tôi đặt đúng chỗ tính từ và hiểu nghĩa của nó."],
      ["Je peux comparer deux choix en huit phrases, puis conclure.", "Tôi so sánh được hai lựa chọn trong tám câu rồi chốt."],
      ["Je peux vérifier quatre critères dans quatre documents courts.", "Tôi dò được bốn yêu cầu trong bốn tài liệu ngắn."],
      ["Je peux écrire une lettre ou un mail de 120 mots en trois parties claires.", "Tôi viết được một lá thư hay email 120 từ, các phần rõ ràng."],
    ].map(([fr, vi], i) => ({ ma: `m${i + 1}`, fr, vi })) },
  ],

  "b1-cd3-tong-ket": [
    { loai: "tomTat", muc: [
      { ten: "Lưu trú", y: [["La chambre donne sur le lac.", "nhìn ra"], ["On peut annuler sans frais.", "huỷ không mất phí"]] },
      { ten: "Du lịch có trách nhiệm", y: [["Le tourisme fait vivre la région.", "nuôi sống một vùng"], ["voyager hors saison", "ngoài mùa cao điểm"]] },
      { ten: "Khác biệt, sự cố", y: [["J'ai fait une gaffe.", "lỡ làm chuyện thất thố"], ["Je demande un remboursement.", "đòi hoàn tiền"]] },
      { ten: "Futur", y: [["Le train va partir. Un jour, je partirai.", "sắp xảy ra; dự định"], ["Quand j'arriverai... Si j'arrive...", "quand + tương lai, si + hiện tại"]] },
      { ten: "Futur antérieur", y: [["Dès que tu auras fini, on sortira.", "xong trước, trong tương lai"], ["Quand elle sera arrivée...", "être thì phân từ hợp"]] },
      { ten: "Thời gian", y: [["avant de partir, après avoir mangé", "cùng một chủ ngữ"], ["pendant la nuit, pendant que je dors", "danh từ; mệnh đề có que"]] },
      { ten: "Tính từ", y: [["un bel endroit, de jolies plages", "trước nguyên âm; de + số nhiều"], ["ma propre chambre, une chambre propre", "của riêng; sạch"]] },
      { ten: "Lập luận", y: [["D'un côté... D'un autre côté... Finalement...", "cân hai phía rồi chốt"]] },
      { ten: "Đọc bài 1", y: [["4 tài liệu × 4 yêu cầu = 16 ô", "không nhắc tới thì NON"]] },
      { ten: "Viết", y: [["les faits, le ressenti, la demande ou le conseil", "mỗi động từ của đề một đoạn"]] },
    ] },
  ],
};
