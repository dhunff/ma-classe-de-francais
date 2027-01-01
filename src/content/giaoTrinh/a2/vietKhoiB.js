/* Khối B của Giáo trình A2, kỹ năng Viết (28/12/2026, docs/dan-y-khoi-B-A2.md). Cùng khuôn với docKhoiB.js.
 * Bài mẫu trong phần đọc cũng phải đủ 60 từ như đề đòi. Bài tập: scripts/nhap/gtA2/khoiBViet.mjs. */
import { doan, luuY } from "./khoi.js";
import { traCuu, mau, onLai, tuKiem } from "./docKhoiB.js";

const bay = (...hang) => traCuu(["Viết sai", "Vì sao sai", "Sửa"], hang);

export const KHOI_KB_VIET = {
  "a2-kb-viet-1": [
    luuY("Dạng bài trong đề", "<strong>Bài 1</strong> của phần Viết: kể một việc bạn đã trải qua cho một người bạn hoặc trên một trang web, <strong>ít nhất 60 từ, 12,5 điểm</strong>. Nên viết trong khoảng 20 phút. Bài học này tập trung vào phần kể; phần nêu cảm nhận ở bài sau."),
    doan("<h3>Làm bài từng bước</h3><ol><li><strong>Gạch chân từng ý của đề,</strong> đánh số 1, 2, 3.</li><li><strong>Ghi nháp bốn ô:</strong> ai, ở đâu, khi nào, việc gì. Mỗi ô chỉ ghi vài từ khoá.</li><li><strong>Mở bài bằng cảnh:</strong> một hoặc hai câu imparfait cho thời tiết, nơi chốn, tâm trạng.</li><li><strong>Kể ba hoặc bốn việc theo thứ tự,</strong> bằng passé composé, có <em>d'abord, ensuite, enfin</em>.</li><li><strong>Kết bằng cảm nhận và một câu hỏi</strong> cho người nhận, rồi ký tên.</li></ol>"),
    traCuu(["Bạn muốn viết", "Dùng thì", "Ví dụ"], [
      ["Cảnh, thời tiết, tâm trạng", "imparfait", "Il pleuvait et nous étions fatigués."],
      ["Một việc xảy ra rồi xong", "passé composé", "Nous avons trouvé un petit café."],
      ["Việc bất ngờ cắt ngang cảnh", "passé composé, sau soudain", "Soudain, la lumière s'est éteinte."],
      ["Nhận xét cả buổi", "imparfait", "C'était une belle journée."],
    ]),
    mau("<p><em>Vous avez assisté à une fête de famille. Vous écrivez à une amie française. Vous racontez cette journée et vous donnez vos impressions. (60 mots minimum)</em></p><p>Salut Léna ! Samedi dernier, mon cousin s'est marié à Hội An. Il faisait très chaud et toute la famille était là. D'abord, nous avons pris des photos au bord de la rivière. Ensuite, nous avons mangé et dansé. Soudain, la lumière s'est éteinte ! Alors, les invités ont allumé leurs téléphones et ils ont chanté. J'étais très émue parce que c'était encore plus beau comme ça. Et toi, quoi de neuf ? Bises, Hương</p>", "TP"),
    traCuu(["Phần của bài", "Hương viết gì", "Được gì"], [
      ["Khi nào, ai, ở đâu", "Samedi dernier, mon cousin, à Hội An", "Một câu đã đủ ba ô nháp"],
      ["Cảnh", "Il faisait très chaud, toute la famille était là", "Hai động từ imparfait"],
      ["Các việc", "D'abord, Ensuite, Soudain, Alors", "Thứ tự rõ, passé composé"],
      ["Cảm nhận", "J'étais très émue parce que…", "Có cả lý do"],
    ], "TP"),
    mau("<p><em>Tu as fait une sortie avec ta classe. Tu écris à ton ami français. Tu racontes cette journée et tu donnes tes impressions. (60 mots minimum)</em></p><p>Salut Paul ! Mercredi, ma classe a visité une caserne de pompiers. Il pleuvait, mais nous étions très contents. D'abord, un pompier nous a montré les camions. Ensuite, j'ai mis un casque : il était énorme ! Tout à coup, une alarme a sonné et les pompiers sont partis en une minute. J'étais surpris parce qu'ils étaient vraiment rapides. Maintenant, je veux faire ce métier. Et toi, tu as fait une sortie cette année ? À bientôt, Bảo</p>", "JR"),
    traCuu(["Phần của bài", "Bảo viết gì", "Được gì"], [
      ["Khi nào, ai, ở đâu", "Mercredi, ma classe, une caserne de pompiers", "Một câu đã đủ ba ô nháp"],
      ["Cảnh", "Il pleuvait, nous étions très contents", "Hai động từ imparfait"],
      ["Các việc", "D'abord, Ensuite, Tout à coup", "Thứ tự rõ, passé composé"],
      ["Cảm nhận", "J'étais surpris parce qu'ils…", "Có cả lý do"],
    ], "JR"),
    doan("<h3>Bẫy hay gặp</h3>"),
    bay(
      ["[TP] Samedi, mon cousin se marie.", "Việc đã qua mà dùng hiện tại", "Samedi, mon cousin s'est marié."],
      ["[JR] Mercredi, ma classe visite une caserne.", "Việc đã qua mà dùng hiện tại", "Mercredi, ma classe a visité une caserne."],
      ["[TP] Il a fait chaud et la famille a été là.", "Tả cảnh mà dùng passé composé", "Il faisait chaud et la famille était là."],
      ["[JR] Une alarme sonnait et les pompiers partaient.", "Việc xảy ra một lần mà dùng imparfait", "Une alarme a sonné et les pompiers sont partis."],
      ["Kể mười việc, mỗi việc ba từ", "Bài thành một danh sách, không có câu chuyện", "Chọn ba hoặc bốn việc, mỗi việc thêm một chi tiết"],
      ["Chép lại cả câu của đề để đủ từ", "Phần chép không cho thấy bạn viết được gì", "Dùng ý của đề, viết bằng câu của mình"],
    ),
    tuKiem("... ghi nháp ai, ở đâu, khi nào, việc gì trước khi viết", "... tả cảnh bằng imparfait, kể việc bằng passé composé", "... sắp ba hoặc bốn việc theo thứ tự", "... viết đủ 60 từ mà không chép đề"),
    onLai(
      ["Cách làm bài kể", "Chủ đề 2: Viết bài 1: kể một sự kiện, nêu cảm nhận • Chủ đề 5: Viết bài 1: kể một chuyến đi"],
      ["Chia passé composé", "Chủ đề 2: Thì quá khứ kép với avoir và être (Le passé composé)"],
      ["Chọn passé composé hay imparfait", "Chủ đề 2: Phối hợp hai thì quá khứ (Passé composé et imparfait)"],
      ["Từ chỉ thời gian", "Chủ đề 2: Mốc thời gian trong quá khứ"],
    ),
  ],

  "a2-kb-viet-2": [
    luuY("Dạng bài trong đề", "Đề của <strong>bài 1</strong> gần như luôn có hai phần: <em>racontez</em> (kể) và <em>donnez vos impressions, dites ce que vous avez ressenti</em> (nêu cảm nhận). Chỉ kể mà không nêu cảm nhận là <strong>thiếu một nửa nhiệm vụ</strong>, mất điểm ở tiêu chí đầu tiên."),
    doan("<h3>Làm bài từng bước</h3><ol><li><strong>Tìm trong đề chữ báo phải nêu cảm nhận:</strong> <em>impressions, avis, ressenti, ce que vous avez aimé</em>.</li><li><strong>Chọn hai hoặc ba lúc đáng nói</strong> trong câu chuyện.</li><li><strong>Mỗi lúc viết đủ hai vế:</strong> cảm nhận + lý do.</li><li><strong>Thêm một điều chưa thích,</strong> nối bằng <em>mais</em> hoặc <em>par contre</em>: bài nghe thật hơn.</li><li><strong>Kết bằng nhận xét chung:</strong> <em>C'était…</em></li></ol>"),
    traCuu(["Muốn nói", "Mẫu câu", "Ví dụ"], [
      ["Nhận xét chung", "C'était + tính từ", "C'était magnifique."],
      ["Thích, không thích", "J'ai adoré, je n'ai pas aimé + danh từ", "Je n'ai pas aimé la fin."],
      ["Thấy thế nào", "J'ai trouvé + danh từ + tính từ", "J'ai trouvé les gens très gentils."],
      ["Tâm trạng", "J'étais + tính từ", "J'étais fier, j'étais fière."],
      ["Lý do", "parce que + câu", "… parce que tout le monde riait."],
    ]),
    mau("<p><strong>Bài mới chỉ kể:</strong> <em>J'ai suivi un cours de poterie. J'ai fait un bol. Le bol est tombé. La professeure m'a aidée. J'ai fait un autre bol.</em></p><p><strong>Bài đã thêm cảm nhận:</strong> <em>J'ai suivi un cours de poterie et j'ai adoré ça, parce que c'est très calme. J'ai fait un bol, mais il est tombé : j'étais vraiment déçue ! Heureusement, la professeure m'a aidée. Je l'ai trouvée très patiente. Mon deuxième bol n'est pas parfait, mais j'en suis fière parce que je l'ai fait seule.</em></p>", "TP"),
    mau("<p><strong>Bài mới chỉ kể:</strong> <em>J'ai chanté devant toute l'école. J'ai oublié les paroles. Mon ami a chanté avec moi. Les élèves ont applaudi.</em></p><p><strong>Bài đã thêm cảm nhận:</strong> <em>J'ai chanté devant toute l'école et j'avais très peur, parce qu'il y avait deux cents personnes. J'ai oublié les paroles : quelle horreur ! Mais mon ami a chanté avec moi et j'ai trouvé ça génial. À la fin, les élèves ont applaudi. J'étais fier parce que c'était ma première fois.</em></p>", "JR"),
    doan("<h3>Bẫy hay gặp</h3>"),
    bay(
      ["[TP] C'est très bien, le cours de samedi dernier.", "Nhận xét việc đã qua thì dùng imparfait", "C'était très bien, le cours de samedi dernier."],
      ["[JR] Hier, je suis très content de chanter.", "Tâm trạng lúc đó thì dùng imparfait", "Hier, j'étais très content de chanter."],
      ["[TP] J'étais déçu (người viết là nữ)", "Tính từ hợp với người viết", "J'étais déçue."],
      ["[JR] J'étais fière (người viết là nam)", "Tính từ hợp với người viết", "J'étais fier."],
      ["C'était bien. C'était bien. C'était très bien.", "Lặp một từ, mất điểm từ vựng", "Đổi từ: agréable, amusant, magnifique, décevant"],
      ["J'ai adoré parce que c'était super.", "Lý do không nói thêm được gì", "Nêu một chi tiết: … parce que nous avons beaucoup ri."],
    ),
    tuKiem("... nhận ra đề có đòi cảm nhận hay không", "... nêu ít nhất hai cảm nhận, mỗi cái có lý do", "... dùng c'était, j'étais cho việc đã qua", "... không lặp mãi bien và super"),
    onLai(
      ["Từ để nói cảm nhận", "Chủ đề 2: Cảm nhận và ấn tượng • Chủ đề 1: Cảm xúc và tâm trạng"],
      ["Câu nêu ý kiến", "Chủ đề 8: Nêu ý kiến (L'expression de l'opinion)"],
      ["Câu nêu lý do", "Chủ đề 9: Mệnh đề chỉ nguyên nhân (La cause : parce que, comme)"],
      ["Hợp tính từ", "Chủ đề 1: Giống, số và vị trí của tính từ (L'accord et la place des adjectifs)"],
    ),
  ],

  "a2-kb-viet-3": [
    luuY("Dạng bài trong đề", "<strong>Bài 2</strong> của phần Viết: bạn nhận một tin nhắn hoặc gặp một tình huống, rồi viết để cảm ơn, nhận lời, từ chối, xin lỗi, đề nghị, hỏi. <strong>Ít nhất 60 từ, 12,5 điểm</strong>, khoảng 20 phút."),
    doan("<h3>Làm bài từng bước</h3><ol><li><strong>Tách đề thành từng việc.</strong> Mỗi động từ sau <em>vous</em> hoặc <em>tu</em> là một việc phải làm. Thường có ba đến năm việc.</li><li><strong>Đọc kỹ tin nhắn nhận được:</strong> ngày, giờ, nơi, câu hỏi của người kia.</li><li><strong>Chọn tu hay vous</strong> theo người nhận, và giữ tới hết bài.</li><li><strong>Viết một hoặc hai câu cho mỗi việc.</strong></li><li><strong>Đánh dấu vào đề</strong> từng việc đã viết. Việc nào chưa có dấu là còn thiếu.</li></ol>"),
    traCuu(["Chữ trong đề", "Việc phải làm", "Câu dùng được"], [
      ["vous remerciez", "cảm ơn", "Merci beaucoup pour votre message !"],
      ["vous acceptez", "nhận lời rõ ràng", "Je viendrai avec plaisir."],
      ["vous refusez", "từ chối lịch sự", "Malheureusement, je ne peux pas venir."],
      ["vous expliquez pourquoi", "nêu lý do", "… parce que je travaille ce jour-là."],
      ["vous vous excusez", "xin lỗi", "Je suis vraiment désolé."],
      ["vous proposez", "đề nghị cách khác", "On pourrait se voir dimanche ?"],
      ["vous posez une question", "hỏi", "À quelle heure est-ce que ça commence ?"],
    ]),
    mau("<p><em>Vous recevez ce message : « Bonjour, je cherche quelqu'un pour arroser mes plantes en août. Vous pouvez m'aider ? Merci ! Colette, 2e étage ». Vous répondez à Colette. Vous acceptez, vous dites quand vous êtes libre, vous proposez un rendez-vous et vous posez une question. (60 mots minimum)</em></p><p>Bonjour Colette, Je peux arroser vos plantes avec plaisir ! En août, je reste à la maison parce que je prépare un examen. Je suis libre tous les matins, sauf le mercredi. Est-ce que nous pouvons nous voir samedi, vers dix heures ? Vous me montrerez vos plantes et vous me donnerez la clé. J'ai une question : est-ce qu'il faut les arroser tous les jours ? Bonnes vacances ! Đức, du troisième étage</p>", "TP"),
    traCuu(["Việc trong đề", "Câu trả lời việc đó"], [
      ["vous acceptez", "Je peux arroser vos plantes avec plaisir !"],
      ["vous dites quand vous êtes libre", "Je suis libre tous les matins, sauf le mercredi."],
      ["vous proposez un rendez-vous", "Est-ce que nous pouvons nous voir samedi… ?"],
      ["vous posez une question", "Est-ce qu'il faut les arroser tous les jours ?"],
    ], "TP"),
    mau("<p><em>Tu reçois ce message : « Salut ! Je pars une semaine avec mes parents. Tu peux garder mon hamster ? Il est très gentil ! Tom ». Tu réponds à Tom. Tu acceptes, tu dis où tu mettras le hamster, tu proposes un rendez-vous et tu poses une question. (60 mots minimum)</em></p><p>Salut Tom ! Oui, je veux bien garder ton hamster ! Ma mère est d'accord et ma petite sœur est très contente. Je mettrai sa cage dans ma chambre, près de la fenêtre. Notre chat n'y entre jamais, promis ! Tu peux venir chez moi vendredi, après les cours ? J'ai une question : qu'est-ce qu'il mange le matin ? Je t'enverrai une photo tous les jours. Bonnes vacances ! Nhi</p>", "JR"),
    traCuu(["Việc trong đề", "Câu trả lời việc đó"], [
      ["tu acceptes", "Oui, je veux bien garder ton hamster !"],
      ["tu dis où tu mettras le hamster", "Je mettrai sa cage dans ma chambre…"],
      ["tu proposes un rendez-vous", "Tu peux venir chez moi vendredi… ?"],
      ["tu poses une question", "Qu'est-ce qu'il mange le matin ?"],
    ], "JR"),
    doan("<h3>Bẫy hay gặp</h3>"),
    bay(
      ["[TP] Bonjour Colette, tu vas bien ?", "Colette viết vous mà trả lời tu", "Bonjour Colette, vous allez bien ?"],
      ["[JR] Salut Tom, vous partez quand ? (chỉ hỏi Tom)", "Bạn bè mà dùng vous", "Salut Tom, tu pars quand ?"],
      ["[TP] J'adore les plantes ! (rồi sang ý khác)", "Khen nhưng chưa nhận lời", "Nói rõ: Je peux les arroser avec plaisir."],
      ["[JR] Les hamsters sont mignons ! (rồi sang ý khác)", "Khen nhưng chưa nhận lời", "Nói rõ: Je veux bien le garder."],
      ["Từ chối mà không nêu lý do", "Đề có expliquez pourquoi", "Thêm một câu với parce que"],
      ["Quên ký tên", "Mất điểm ở tiêu chí lời chào, lời kết", "Viết tên ngay sau lời kết"],
    ),
    tuKiem("... tách được đề thành từng việc phải làm", "... viết ít nhất một câu rõ ràng cho mỗi việc", "... giữ tu hoặc vous từ đầu đến cuối", "... tìm được ý còn thiếu trong bài của mình"),
    onLai(
      ["Mời, cảm ơn, xin lỗi, trả lời", "Chủ đề 7: Viết bài 2: mời, cảm ơn, xin lỗi, trả lời"],
      ["Nhận hoặc từ chối lời mời", "Chủ đề 8: Viết bài 2: trả lời lời mời"],
      ["Câu đề nghị, câu xin lịch sự", "Chủ đề 7: Thức điều kiện để nói lịch sự (Le conditionnel de politesse)"],
      ["Đặt câu hỏi", "Chủ đề 1: Câu nghi vấn và từ để hỏi (L'interrogation et les mots interrogatifs)"],
    ),
  ],

  "a2-kb-viet-4": [
    luuY("Dạng bài trong đề", "Đề không có câu sửa lỗi, nhưng <strong>5 phút cuối</strong> của phần Viết nên để dành cho việc này. Một lỗi tự tìm được là một lỗi người chấm không còn thấy."),
    doan("<h3>Đọc soát bốn lượt</h3><p>Mỗi lượt chỉ tìm <strong>một loại lỗi</strong>. Tìm mọi thứ cùng lúc thì rất dễ bỏ sót.</p><ol><li><strong>Lượt 1, đủ việc:</strong> so với đề, từng việc đã có câu trả lời chưa? Đủ 60 từ chưa?</li><li><strong>Lượt 2, động từ:</strong> passé composé có đủ trợ động từ không? Đúng <em>avoir</em> hay <em>être</em>? Cảnh có ở imparfait không?</li><li><strong>Lượt 3, giống và số:</strong> tính từ và phân từ sau <em>être</em> có hợp không?</li><li><strong>Lượt 4, người đọc:</strong> một cách xưng hô, lời chào, lời kết, tên, và từ nối.</li></ol>"),
    doan("<h3>Đếm từ thế nào?</h3><p>Trong bài thi, một từ là những gì nằm giữa hai khoảng trắng: <em>c'est-à-dire</em> là một từ, <em>j'ai</em> là một từ, <em>il y a</em> là ba từ. Đếm một dòng rồi nhân với số dòng là đủ nhanh.</p>"),
    mau("<p><em>Bonjour Claire, Dimanche, je suis mangé chez ma collègue. Elle a préparé une tarte délicieux. Ses enfants est très gentils. Il a fait beau, mais nous avons mangé dehors. Et toi, vous allez bien ? Hằng</em></p>", "TP"),
    traCuu(["Lỗi", "Lượt nào thấy", "Sửa"], [
      ["je suis mangé", "Lượt 2: manger đi với avoir", "j'ai mangé"],
      ["Ses enfants est", "Lượt 2: chủ ngữ số nhiều, việc đã qua", "Ses enfants étaient"],
      ["Il a fait beau", "Lượt 2: tả cảnh", "Il faisait beau"],
      ["une tarte délicieux", "Lượt 3: giống cái", "une tarte délicieuse"],
      ["mais nous avons mangé dehors", "Lượt 4: đây là kết quả", "alors nous avons mangé dehors"],
      ["Et toi, vous allez bien ?", "Lượt 4: lẫn tu và vous", "Et toi, tu vas bien ?"],
    ], "TP"),
    mau("<p><em>Salut Hugo ! Hier, j'ai allé à la piscine avec ma sœur. Elle est resté dans l'eau deux heures. Les toboggans étaient grand. J'ai eu froid, mais j'ai bu un chocolat chaud. Vous venez avec moi samedi ? Phong</em></p>", "JR"),
    traCuu(["Lỗi", "Lượt nào thấy", "Sửa"], [
      ["j'ai allé", "Lượt 2: aller đi với être", "je suis allé"],
      ["Elle est resté", "Lượt 3: hợp với elle", "Elle est restée"],
      ["Les toboggans étaient grand", "Lượt 3: số nhiều", "Les toboggans étaient grands"],
      ["J'ai eu froid", "Lượt 2: tâm trạng, cảm giác lúc đó", "J'avais froid"],
      ["mais j'ai bu un chocolat chaud", "Lượt 4: đây là kết quả", "alors j'ai bu un chocolat chaud"],
      ["Vous venez avec moi ?", "Lượt 4: Hugo là một người bạn", "Tu viens avec moi ?"],
    ], "JR"),
    doan("<h3>Bẫy hay gặp</h3>"),
    bay(
      ["[TP] Nous avons partis à huit heures.", "partir đi với être", "Nous sommes partis à huit heures."],
      ["[JR] Mes copains sont joué au foot.", "jouer đi với avoir", "Mes copains ont joué au foot."],
      ["beaucoup des amis", "Sau beaucoup là de", "beaucoup d'amis"],
      ["Sửa một chữ đúng thành sai vì nghi ngờ", "Đổi mà không gọi được tên lỗi", "Chỉ sửa khi nói được vì sao"],
      ["Viết tới phút cuối, không đọc lại", "Lỗi dễ sửa nhất vẫn nằm trong bài", "Dừng viết khi còn 5 phút"],
    ),
    tuKiem("... đọc soát bốn lượt, mỗi lượt một loại lỗi", "... kiểm trợ động từ của từng passé composé", "... kiểm giống và số của tính từ, phân từ", "... đếm nhanh số từ của bài"),
    onLai(
      ["Avoir hay être", "Chủ đề 2: Thì quá khứ kép với avoir và être (Le passé composé)"],
      ["Hợp phân từ", "Chủ đề 2: Động từ phản thân ở quá khứ kép (Les verbes pronominaux au passé composé)"],
      ["Hợp tính từ", "Chủ đề 1: Giống, số và vị trí của tính từ (L'accord et la place des adjectifs)"],
      ["Chọn từ nối", "Chủ đề 9: Hệ quả (La conséquence) • Chủ đề 9: Mệnh đề chỉ nguyên nhân (La cause : parce que, comme)"],
      ["beaucoup de, un peu de", "Chủ đề 4: Cách nói số lượng (L'expression de la quantité)"],
    ),
  ],

  "a2-kb-viet-do": [
    doan("<p>Bài kiểm tra này là một phần Viết trọn vẹn như trong đề DELF A2: <strong>hai bài, 45 phút, 25 điểm</strong>. Nên làm sau bốn bài học Viết, làm một mạch, không tra từ điển.</p>"),
    luuY("Chia thời gian", "Bài 1: 20 phút • Bài 2: 20 phút • 5 phút cuối: đọc soát 4 lượt (đủ việc, động từ, giống và số, người đọc)."),
    doan("<h3>Tự chấm bài của bạn</h3><p>Phần Viết không có đáp án duy nhất. Nộp xong, hãy chấm <strong>từng bài một</strong> theo thang chính thức (France Éducation international, 2022): <strong>5 tiêu chí × 2,5 = 12,5 điểm mỗi bài</strong>. Mỗi tiêu chí chỉ có bốn mức <strong>0 ; 0,5 ; 1,5 ; 2,5</strong>, không cho điểm ở giữa.</p><p><strong>Đếm từ trước khi chấm:</strong> bài nào có <strong>29 từ trở xuống thì bài đó 0 điểm</strong>.</p>"),
    traCuu(["Tiêu chí, tối đa 2,5 điểm", "Tự hỏi"], [
      ["Réalisation de la tâche: làm đúng nhiệm vụ", "Mọi việc đề đòi đều có câu trả lời? Bài 1 có cảm nhận?"],
      ["Cohérence et cohésion: mạch lạc, liên kết", "Ý theo thứ tự? Có d'abord, ensuite, mais, parce que, alors?"],
      ["Adéquation sociolinguistique: phù hợp người nhận", "Lời chào, lời kết, tên? Chỉ dùng tu hoặc chỉ dùng vous?"],
      ["Lexique: từ vựng", "Đủ từ cho chủ đề, ít lặp? Từ quen viết đúng?"],
      ["Morphosyntaxe: ngữ pháp", "Passé composé đủ trợ động từ? Giống và số đã hợp?"],
    ]),
    traCuu(["Mức", "Khi nào chọn"], [
      ["0", "Chưa làm được, hoặc viết quá ít để xét"],
      ["0,5", "Mới làm được một phần nhỏ, còn nhiều chỗ khó hiểu"],
      ["1,5", "Làm được phần lớn, còn lỗi nhưng vẫn hiểu"],
      ["2,5", "Làm tốt ở mức A2; vẫn có thể còn vài lỗi nhỏ"],
    ]),
    traCuu(["Kết quả", "Sai nhiều thì học lại"], [
      ["Bài 1 kể lộn xộn, sai thì", "Khối B: Viết bài 1: kể một sự kiện"],
      ["Bài 1 chỉ kể, không có cảm nhận", "Khối B: Viết bài 1: nêu cảm nhận và lý do"],
      ["Bài 2 thiếu việc, lẫn tu và vous", "Khối B: Viết bài 2: trả lời thư, tin nhắn"],
      ["Nhiều lỗi động từ, giống, số", "Khối B: Tự sửa lỗi bài viết trước khi nộp"],
    ]),
    traCuu(["Tổng hai bài", "Nên làm gì"], [
      ["Dưới 5/25", "Dưới mức tối thiểu của một kỹ năng DELF: học lại cả bốn bài Viết rồi đo lại"],
      ["Từ 5 đến dưới 12,5", "Học lại bài ứng với tiêu chí thấp nhất, rồi viết lại chính hai đề này"],
      ["Từ 12,5 đến 20", "Sửa từng lỗi, chép lại bài đã sửa"],
      ["Trên 20", "Phần Viết đã vững, chuyển sang kỹ năng khác"],
    ]),
  ],
};
