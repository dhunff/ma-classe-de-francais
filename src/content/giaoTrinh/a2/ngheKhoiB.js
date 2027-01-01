/* Khối B của Giáo trình A2, kỹ năng Nghe (30/12/2026, docs/dan-y-khoi-B-A2.md). Cùng khuôn với docKhoiB.js.
 * Lời thoại và câu hỏi của bài tập: scripts/nhap/gtA2/khoiBNghe.mjs. */
import { doan, luuY } from "./khoi.js";
import { traCuu, mau, onLai, tuKiem } from "./docKhoiB.js";

const bay = (...hang) => traCuu(["Bẫy", "Vì sao sai", "Cách xử lý"], hang);

export const KHOI_KB_NGHE = {
  "a2-kb-nghe-1": [
    luuY("Dạng bài trong đề", "<strong>Bài 1</strong> của phần Nghe: vài thông báo ngắn ở nơi công cộng, 6 câu chọn A, B, C, 6 điểm. Nghe <strong>hai lần</strong>. Mỗi thông báo thường có một điều thay đổi, và đề hay hỏi đúng điều đó."),
    doan("<h3>Làm bài từng bước</h3><ol><li><strong>Đọc câu hỏi trước,</strong> gạch từ hỏi: <em>où, quand, combien, pourquoi</em>.</li><li><strong>Gạch « ne... pas », « ne... plus »</strong> ngay trong câu hỏi. Hỏi « Qu'est-ce qui est fermé ? » thì thứ còn mở là bẫy.</li><li><strong>Nghe lần 1:</strong> bắt điều thay đổi: cái gì hết, cái gì đổi giờ, đổi chỗ.</li><li><strong>Nghe lần 2:</strong> kiểm tra con số và tên nơi chốn.</li><li><strong>Không bỏ trống câu nào:</strong> sai không bị trừ điểm.</li></ol>"),
    traCuu(["Bạn nghe", "Nghĩa là"], [
      ["Il n'y a plus de places.", "Trước có, bây giờ đã hết"],
      ["Il reste des places.", "Vẫn còn"],
      ["Le café est toujours ouvert.", "Vẫn mở"],
      ["à dix heures, et pas à neuf heures", "Giờ đúng là giờ đứng trước « et pas »"],
      ["trois euros au lieu de cinq", "Giá phải trả là 3 €"],
      ["Le magasin ferme plus tôt.", "Giờ hôm nay khác mọi ngày"],
    ]),
    mau("<p><em>Chers clients, la laverie ferme plus tôt ce soir, à vingt heures au lieu de vingt-deux heures. La machine numéro trois ne marche plus. Les autres sont toujours disponibles. Vous n'avez pas de pièces ? Demandez au café d'à côté.</em></p>", "TP"),
    traCuu(["Câu hỏi", "Trả lời, dựa vào đâu"], [
      ["À quelle heure ferme la laverie ce soir ?", "20 h. « Au lieu de » đứng trước giờ cũ."],
      ["Quelle machine ne faut-il pas utiliser ?", "La machine 3. « Ne marche plus » nghĩa là đã hỏng."],
      ["Où peut-on avoir des pièces ?", "Au café. Câu cuối của thông báo."],
    ], "TP"),
    mau("<p><em>Bonjour à tous ! Le match de handball commence à quinze heures, et pas à quatorze heures. Il ne reste plus de places devant, mais il y en a encore derrière. Vous avez faim ? Les crêpes sont à deux euros, près de l'entrée.</em></p>", "JR"),
    traCuu(["Câu hỏi", "Trả lời, dựa vào đâu"], [
      ["À quelle heure commence le match ?", "15 h. Giờ sau « et pas » là giờ sai."],
      ["Où peut-on encore s'asseoir ?", "Derrière. « Il ne reste plus » nói về hàng ghế trước."],
      ["Qu'est-ce qu'on peut acheter près de l'entrée ?", "Des crêpes. Hai euro là giá, không phải câu trả lời."],
    ], "JR"),
    doan("<h3>Bẫy hay gặp</h3>"),
    bay(
      ["[TP] Nghe « vingt-deux heures » là chọn 22 h", "Đó là giờ đóng cửa mọi ngày", "Tìm giờ của hôm nay"],
      ["[JR] Nghe « quatorze heures » là chọn 14 h", "Đó là giờ bị loại", "Bỏ giờ đứng sau « et pas »"],
      ["Chọn phương án vì nghe thấy từ của nó", "Cả ba phương án có thể đều được nhắc", "Hỏi: từ đó có trả lời đúng câu hỏi không?"],
      ["Lẫn « ne... plus » với « plus »", "Một bên là đã hết, một bên là hơn", "Nghe có « ne » hoặc « n' » phía trước không"],
      ["Dừng lại ở một từ lạ", "Lỡ luôn câu sau", "Bỏ qua, lần nghe thứ hai sẽ rõ hơn"],
    ),
    tuKiem("... gạch từ hỏi trước khi nghe", "... phân biệt thứ đã hết và thứ vẫn còn", "... bỏ được giờ cũ, giá cũ", "... trả lời hết 6 câu"),
    onLai(
      ["Khuôn của một thông báo", "Chủ đề 5: Nghe bài 1: thông báo công cộng"],
      ["Ne... plus, ne... jamais", "Chủ đề 4: Các dạng phủ định (La négation)"],
      ["Cách nghe chung", "Phần 0: Chiến lược Nghe và Đọc"],
    ),
  ],

  "a2-kb-nghe-2": [
    luuY("Dạng bài trong đề", "<strong>Bài 2</strong>: một tin nhắn thoại hoặc một bản tin ngắn, 6 câu chọn A, B, C, 6 điểm. Nghe <strong>hai lần</strong>. Câu hỏi đi theo thứ tự của tin."),
    doan("<h3>Làm bài từng bước</h3><ol><li><strong>Ai gọi?</strong> Nghe ngay câu đầu: <em>c'est…, ici…</em></li><li><strong>Gọi để làm gì?</strong> Nhờ, mời, đổi hẹn hay báo tin.</li><li><strong>Ai làm việc gì?</strong> Chia hai cột: việc của người gọi (<em>je, nous</em>) và việc của bạn (<em>tu, vous</em>).</li><li><strong>Khi nào, ở đâu?</strong> Có hai ngày thì hỏi: ngày nào đã bị bỏ?</li><li><strong>Nghe câu cuối:</strong> thường là việc bạn phải làm hoặc cách gọi lại.</li></ol>"),
    traCuu(["Bạn nghe", "Ai làm?"], [
      ["J'ai déjà réservé la salle.", "Người gọi, đã làm xong"],
      ["Je m'occupe des boissons.", "Người gọi sẽ làm"],
      ["Est-ce que vous pourriez apporter… ?", "Bạn"],
      ["N'oublie pas de…", "Bạn"],
      ["Inutile de…, ne… pas la peine de…", "Không ai phải làm"],
    ]),
    mau("<p><em>Bonjour, c'est Odile, votre voisine. Je pars chez ma fille samedi. Est-ce que vous pourriez arroser mes plantes ? Mon fils garde le chien. Je voulais vous donner la clé vendredi, mais je travaille tard. Je passerai plutôt jeudi soir. Merci !</em></p>", "TP"),
    traCuu(["Câu hỏi", "Trả lời, dựa vào đâu"], [
      ["Qu'est-ce que vous devez faire ?", "Arroser les plantes. Con chó là việc của con trai."],
      ["Quand Odile vous donnera-t-elle la clé ?", "Jeudi soir. « Je voulais… mais » cho biết thứ sáu bị bỏ."],
      ["Où va Odile samedi ?", "Chez sa fille."],
    ], "TP"),
    mau("<p><em>Salut, c'est Rayan ! Le cours de judo de mercredi est annulé, on ira jeudi. J'ai retrouvé ton sac, il était dans le bus ! Je te l'apporte demain au collège. Par contre, je n'ai pas vu ta gourde. Demande à Lou, elle était assise à côté de toi.</em></p>", "JR"),
    traCuu(["Câu hỏi", "Trả lời, dựa vào đâu"], [
      ["Quel jour est le cours de judo ?", "Jeudi. Mercredi đứng cùng « annulé »."],
      ["Qu'est-ce que Rayan a trouvé ?", "Un sac. Bình nước thì cậu ấy chưa thấy."],
      ["Qu'est-ce que tu dois faire ?", "Parler à Lou. Nghe « Demande à Lou »."],
    ], "JR"),
    luuY("Khi đề là một bản tin ngắn", "Không có người gọi, nên đổi câu hỏi: <strong>chuyện gì, ở đâu, khi nào, vì sao</strong>. Bản tin thời tiết thì ghi mỗi vùng hoặc mỗi ngày một dòng."),
    doan("<h3>Bẫy hay gặp</h3>"),
    bay(
      ["[TP] Chọn « garder le chien »", "Con trai bà Odile làm việc đó", "Nghe chủ ngữ: mon fils hay vous?"],
      ["[JR] Chọn « une gourde »", "Rayan nói « je n'ai pas vu »", "Nghe cả « ne… pas » đi kèm"],
      ["Chọn ngày nghe thấy đầu tiên", "Thường là lịch cũ", "Chờ chữ mais, plutôt, finalement"],
      ["Lẫn người gọi và người nhận", "Người nhận tin chính là bạn", "« Vous » trong câu hỏi là bạn"],
    ),
    tuKiem("... biết ai gọi ngay từ câu đầu", "... chia việc của người gọi và việc của mình", "... nhận ra lịch cũ và lịch mới", "... ghi được giờ, ngày bằng ký hiệu ngắn"),
    onLai(
      ["Khuôn của một tin nhắn", "Chủ đề 6: Nghe bài 2: tin nhắn thoại"],
      ["Hẹn, đổi hẹn", "Chủ đề 7: Hẹn gặp"],
      ["Lời nhờ lịch sự", "Chủ đề 7: Thức điều kiện để nói lịch sự (Le conditionnel de politesse)"],
    ),
  ],

  "a2-kb-nghe-3": [
    luuY("Dạng bài trong đề", "<strong>Bài 3</strong>: một đoạn radio, thường là phỏng vấn, 6 câu chọn A, B, C, 6 điểm. Nghe <strong>hai lần</strong>. Người dẫn hỏi, khách trả lời: câu hỏi của người dẫn cho biết sắp nói về chuyện gì."),
    doan("<h3>Làm bài từng bước</h3><ol><li><strong>Đọc 6 câu hỏi</strong> và ghi bên cạnh: trước đây, bây giờ hay sắp tới.</li><li><strong>Bám theo người dẫn:</strong> mỗi câu hỏi mới là một ý mới, thường ứng với một câu của đề.</li><li><strong>Nghe câu trả lời đến hết:</strong> phần quan trọng hay nằm sau <em>mais, surtout, en fait</em>.</li><li><strong>Nghe động từ</strong> để biết thời điểm.</li><li><strong>Lần 2:</strong> chỉ kiểm tra câu còn phân vân.</li></ol>"),
    traCuu(["Thời điểm", "Bạn nghe"], [
      ["Trước đây", "avant, à cette époque, j'étais, je travaillais"],
      ["Một việc đã xảy ra", "un jour, il y a deux ans, j'ai quitté"],
      ["Bây giờ", "maintenant, aujourd'hui, je suis"],
      ["Sắp tới", "bientôt, l'année prochaine, je vais, j'ouvrirai"],
    ]),
    mau("<p>• <em>Vous fabriquez des bougies. C'était déjà votre métier, avant ?</em><br>• <em>Non, j'étais coiffeuse. J'aimais mon travail, mais j'avais mal au dos. Un jour, j'ai fait une bougie pour ma mère, et toutes ses amies en ont voulu une !</em><br>• <em>Et maintenant ?</em><br>• <em>J'en vends sur les marchés. L'année prochaine, j'ouvrirai un atelier avec ma sœur.</em></p>", "TP"),
    traCuu(["Câu hỏi", "Trả lời, dựa vào đâu"], [
      ["Pourquoi a-t-elle changé de métier ?", "Elle avait mal au dos. Lý do nằm sau « mais »."],
      ["Où vend-elle ses bougies aujourd'hui ?", "Sur les marchés. Xưởng là chuyện năm sau."],
      ["Quel est son projet ?", "Ouvrir un atelier. Thì tương lai: « j'ouvrirai »."],
    ], "TP"),
    mau("<p>• <em>Tu joues du violoncelle dans un orchestre. Tu as commencé quand ?</em><br>• <em>À six ans. Au début, je voulais faire de la batterie, mais mes parents avaient peur du bruit !</em><br>• <em>Tu t'entraînes beaucoup ?</em><br>• <em>Une heure par jour. Le plus difficile, c'est de porter l'instrument dans le bus ! Cet été, nous jouerons en Espagne.</em></p>", "JR"),
    traCuu(["Câu hỏi", "Trả lời, dựa vào đâu"], [
      ["Quel instrument voulait-il d'abord ?", "La batterie. « Je voulais… mais »: ý muốn không thành."],
      ["Qu'est-ce qui est le plus difficile ?", "Porter l'instrument. Không phải giờ tập."],
      ["Où jouera l'orchestre cet été ?", "En Espagne."],
    ], "JR"),
    doan("<h3>Bẫy hay gặp</h3>"),
    bay(
      ["[TP] Hỏi hiện tại mà chọn « dans un atelier »", "Đó là dự định năm sau", "Nghe đuôi động từ và mốc thời gian"],
      ["[JR] Chọn « le violoncelle » cho ý muốn ban đầu", "Đó là nhạc cụ hiện nay", "Chú ý « au début », « d'abord »"],
      ["Lấy lời người dẫn làm đáp án", "Khách có thể trả lời Non, pas du tout", "Chờ câu trả lời của khách"],
      ["Chọn điều nghe thấy trước « mais »", "Ý chính hay nằm phía sau", "Nghe trọn câu rồi mới chọn"],
    ),
    tuKiem("... bám theo câu hỏi của người dẫn", "... phân biệt trước đây, bây giờ, sắp tới", "... nghe tiếp phần sau « mais »", "... tìm được lý do của một quyết định"),
    onLai(
      ["Khuôn của một đoạn radio", "Chủ đề 8: Nghe bài 3: radio, phỏng vấn ngắn"],
      ["Trước đây hay một việc đã xảy ra", "Chủ đề 2: Phối hợp hai thì quá khứ (Passé composé et imparfait)"],
      ["Lý do", "Chủ đề 9: Mệnh đề chỉ nguyên nhân (La cause : parce que, comme)"],
    ),
  ],

  "a2-kb-nghe-4": [
    luuY("Dạng bài trong đề", "<strong>Bài 4</strong>: bốn hội thoại rất ngắn, sáu tình huống, <strong>hai tình huống thừa</strong>. Nghe <strong>hai lần</strong>. Tình huống là một hành động (<em>inviter, refuser, se plaindre</em>), không phải một nơi chốn."),
    doan("<h3>Làm bài từng bước</h3><ol><li><strong>Đọc sáu tình huống,</strong> nghĩ trước một câu hay nghe cho mỗi hành động.</li><li><strong>Nghe cả hai người:</strong> câu đầu nêu chuyện, câu trả lời thường cho biết hành động.</li><li><strong>Hỏi: họ nói để làm gì?</strong> Đừng hỏi: họ nói về cái gì?</li><li><strong>Lần 1</strong> ghi những cặp chắc chắn, <strong>lần 2</strong> chỉ nghe chỗ còn lại.</li><li><strong>Loại hai tình huống thừa:</strong> thường mỗi cái có một từ giống trong hội thoại, nhưng không ai làm việc đó.</li></ol>"),
    traCuu(["Hành động", "Câu hay nghe thấy"], [
      ["Proposer", "Ça te dit de… ? Et si on… ?"],
      ["Refuser", "C'est gentil, mais…"],
      ["S'excuser", "Je suis désolé. Excuse-moi."],
      ["Se plaindre", "Ce n'est pas normal ! Ça fait une heure !"],
      ["Conseiller", "Tu devrais… À ta place…"],
      ["Rassurer", "Ne t'inquiète pas. Ce n'est pas grave."],
      ["Se renseigner", "C'est combien ? À quelle heure… ?"],
      ["Remercier", "Merci pour… C'est très gentil !"],
    ]),
    mau("<p>• <em>Ce canapé est arrivé avec un pied cassé !</em><br>• <em>Je comprends, madame. Nous allons le changer.</em></p><p>Tình huống: <strong>Acheter un meuble</strong> hay <strong>Se plaindre d'un achat</strong>? Có từ « canapé », nhưng bà ấy đã mua rồi và nó bị hỏng. Vậy là <strong>Se plaindre d'un achat</strong>.</p>", "TP"),
    mau("<p>• <em>Tu viens à la piscine avec nous ?</em><br>• <em>J'aimerais bien, mais j'ai encore mal à la gorge.</em></p><p>Tình huống: <strong>Refuser une sortie</strong> hay <strong>Aller chez le médecin</strong>? Có chuyện đau họng, nhưng không ai đi khám. Bạn thứ hai đang từ chối: <strong>Refuser une sortie</strong>.</p>", "JR"),
    doan("<h3>Những cặp dễ lẫn</h3>"),
    traCuu(["Hai hành động", "Khác nhau ở đâu"], [
      ["Proposer và refuser", "Câu trả lời là oui hay mais…"],
      ["Rassurer và conseiller", "Conseiller bảo người ta làm một việc"],
      ["Se plaindre và s'excuser", "Ai đang bực, ai đang nhận lỗi? Xem đề có tả riêng một người không"],
      ["Se renseigner và acheter", "Hỏi giá chưa phải là mua"],
    ]),
    doan("<h3>Bẫy hay gặp</h3>"),
    bay(
      ["[TP] Nghe « canapé » là chọn « Acheter un meuble »", "Từ giống nhưng việc khác", "Hỏi: họ nói để làm gì?"],
      ["[JR] Nghe « piscine » là chọn « Faire du sport »", "Lời mời bị từ chối", "Chờ câu của người thứ hai"],
      ["Dùng một tình huống hai lần", "Mỗi tình huống chỉ dùng một lần", "Gạch tình huống đã dùng"],
      ["Bỏ trống vì chưa chắc", "Sai không bị trừ điểm", "Chọn trong số còn lại"],
    ),
    tuKiem("... gọi tên hành động của mỗi hội thoại", "... nghe cả câu trả lời rồi mới chọn", "... loại được hai tình huống thừa", "... không bị một từ giống đánh lừa"),
    onLai(
      ["Từ khoá theo hành động", "Chủ đề 1: Nghe bài 4: ghép hội thoại với tình huống"],
      ["Mời, từ chối, đổi hẹn", "Chủ đề 7: Hẹn gặp"],
      ["Mẫu câu ở cửa hàng, nhà hàng", "Chủ đề 4: Giao tiếp: hội thoại, mẫu câu, đóng vai"],
    ),
  ],

  "a2-kb-nghe-do": [
    doan("<p>Bài kiểm tra này là một bài Nghe trọn vẹn như trong đề DELF A2: <strong>bốn bài, 25 điểm</strong>. Nên làm sau bốn bài học Nghe, ở nơi yên tĩnh, có tai nghe.</p>"),
    luuY("Bấm nghe một lần rồi để chạy đến hết", "Trong file đã có tiếng chuông, giờ đọc câu hỏi, hai lần nghe và giờ trả lời. Đừng dừng, đừng tua lại: phòng thi không cho làm vậy."),
    doan("<h3>Trước khi bấm</h3><ol><li><strong>Thử âm lượng</strong> bằng một bài nghe khác.</li><li><strong>Lấy giấy nháp</strong> để ghi giờ, ngày, giá.</li><li><strong>Khoảng lặng đầu mỗi bài:</strong> đọc câu hỏi, gạch từ hỏi.</li><li><strong>Khoảng lặng giữa hai lần nghe:</strong> chọn câu chắc, đánh dấu câu còn phân vân.</li></ol>"),
    traCuu(["Bài", "Điểm trong đề thi"], [
      ["1. Thông báo công cộng", "6 câu, 6 điểm"],
      ["2. Tin nhắn thoại", "6 câu, 6 điểm"],
      ["3. Phỏng vấn trên radio", "6 câu, 6 điểm"],
      ["4. Ghép hội thoại với tình huống", "4 hội thoại, 7 điểm"],
    ]),
    doan("<p>Trên web, mỗi câu và mỗi hội thoại được tính bằng nhau, nên hãy đọc kết quả theo <strong>phần trăm</strong>.</p>"),
    doan("<h3>Sai ở đâu, ôn ở đó</h3><p>Nộp bài xong, xem lại lời giải của từng câu sai rồi tra bảng.</p>"),
    traCuu(["Sai từ 3 câu ở", "Học lại"], [
      ["Bài 1", "Khối B: Nghe bài 1: thông báo nơi công cộng"],
      ["Bài 2", "Khối B: Nghe bài 2: tin nhắn thoại, bản tin ngắn"],
      ["Bài 3", "Khối B: Nghe bài 3: phỏng vấn trên radio"],
      ["Bài 4 (từ 2 hội thoại)", "Khối B: Nghe bài 4: ghép hội thoại với tình huống"],
    ]),
    traCuu(["Kết quả", "Nên làm gì"], [
      ["Dưới 20 %", "Dưới mức tối thiểu của một kỹ năng DELF: học lại cả bốn bài Nghe rồi đo lại"],
      ["Từ 20 đến dưới 50 %", "Học lại bài sai nhiều nhất, rồi nghe lại đề này sau một tuần"],
      ["Từ 50 đến 80 %", "Nghe lại từng câu sai, tìm đúng chỗ có đáp án"],
      ["Trên 80 %", "Phần Nghe đã vững, chuyển sang luyện đề"],
    ]),
  ],
};
