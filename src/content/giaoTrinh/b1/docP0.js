/* Phần 0 Giáo trình B1: Découvrir le DELF B1 (28/12/2026). Khung đề và thang điểm theo mẫu đề và grille hiện
 * hành của France Éducation International, cùng số với screens/exam/delfGrille.js và _shared/grillePO.js. */
import { doan, bang, luuY } from "../a2/khoi.js";

export const KHOI_P0 = {
  "b1-p0-khac-a2": [
    doan("<h3>B1 nghĩa là làm được gì?</h3><p>Ở A2, bạn xoay xở trong những tình huống quen thuộc. Ở B1, bạn <strong>tự đứng vững bằng tiếng Pháp</strong>: kể trọn một câu chuyện, giải quyết một chuyện rắc rối, nói mình nghĩ gì và <strong>vì sao</strong>.</p>"),
    bang(["Việc cần làm", "Ở A2", "Ở B1"], [
      ["Kể chuyện", "Hier, je suis allé au cinéma. C'était bien.", "J'avais réservé deux places, mais quand nous sommes arrivés, la séance avait déjà commencé."],
      ["Nêu ý kiến", "J'aime ce quartier parce qu'il est calme.", "À mon avis, ce quartier convient aux familles, car on y trouve tout. Par exemple, l'école est à deux minutes."],
      ["Viết", "2 bài, mỗi bài ít nhất 60 từ", "1 bài, ít nhất 160 từ"],
      ["Nói", "tự giới thiệu, độc thoại, đóng vai", "trò chuyện, xử lý tình huống, nêu quan điểm từ một tài liệu"],
      ["Đọc", "thư, thông báo, bài báo ngắn", "4 tài liệu để chọn lựa và 2 bài báo có ý kiến"],
      ["Nghe", "thông báo, hội thoại ngắn", "hội thoại dài và chương trình radio"],
    ]),
    doan("<h3>Hai bước nhảy lớn nhất</h3><ol><li><strong>Từ câu sang đoạn.</strong> Người chấm chờ các câu nối với nhau, không phải mười câu rời. Bài « Nói và viết có lập luận » ở mỗi chủ đề luyện đúng việc này, từ 3 câu ở Chủ đề 1 tới bài 160 từ ở Chủ đề 9.</li><li><strong>Từ « tôi thích » sang « tôi cho rằng ».</strong> Phần Nói số 3 và nhiều đề Viết đòi một ý kiến có lý do và ví dụ.</li></ol>"),
    luuY("Cách học ở giáo trình này", "Lời dẫn và lời giải của bài tập viết bằng tiếng Pháp để bạn quen dần. Lời dẫn nào khó thì bấm « Dịch lời dẫn ».", "Ngữ pháp vẫn giảng bằng tiếng Việt.", "Từ vựng học theo cụm: đừng học một mình <em>décision</em>, hãy học <em>prendre une décision</em>."),
    luuY("Bạn đã sẵn sàng chưa?", "Bạn cần chia được passé composé, imparfait và futur simple của các động từ quen, biết dùng đại từ le, la, les, lui, leur.", "Bài kiểm tra xếp lớp ở cuối phần này cho biết bạn nên bắt đầu từ chặng nào."),
  ],

  "b1-p0-cau-truc": [
    doan("<h3>Bốn phần thi, mỗi phần 25 điểm</h3><p>Ba phần Nghe, Đọc, Viết thi tập thể liền nhau. Phần Nói thi riêng với giám khảo, có thể vào ngày khác.</p>"),
    bang(["Phần thi", "Thời gian", "Nội dung"], [
      ["Nghe (compréhension de l'oral)", "khoảng 25 phút", "3 bài: một hội thoại, hai đoạn radio"],
      ["Đọc (compréhension des écrits)", "45 phút", "3 bài: chọn tài liệu hợp với nhu cầu, rồi hai bài báo"],
      ["Viết (production écrite)", "45 phút", "1 bài, ít nhất 160 từ"],
      ["Nói (production orale)", "10 đến 15 phút, thêm 10 phút chuẩn bị", "3 phần: trò chuyện, xử lý tình huống, nêu quan điểm"],
    ]),
    doan("<h3>Phần Nghe</h3><p>Mọi câu đều chọn A, B hoặc C, và mỗi đoạn được nghe <strong>hai lần</strong>.</p>"),
    bang(["Bài", "Bạn nghe gì", "Số câu", "Điểm"], [
      ["Bài 1", "hội thoại giữa hai người quen", "6", "7"],
      ["Bài 2", "đoạn radio: phỏng vấn, phóng sự", "7", "9"],
      ["Bài 3", "đoạn radio về một chủ đề xã hội", "7", "9"],
    ]),
    doan("<h3>Phần Đọc</h3>"),
    bang(["Bài", "Việc cần làm", "Điểm"], [
      ["Bài 1", "4 tài liệu, 4 tiêu chí: với mỗi ô chọn OUI hoặc NON (16 ô), rồi rút ra tài liệu phù hợp", "8"],
      ["Bài 2", "một bài báo: 4 câu chọn A, B, C và 3 câu Vrai / Faux", "8"],
      ["Bài 3", "một bài báo: 4 câu chọn A, B, C và 3 câu Vrai / Faux", "9"],
    ]),
    doan("<p>Ở câu Vrai / Faux, bạn <strong>không phải chép câu chứng minh</strong>.</p><h3>Phần Viết</h3><p>Một bài duy nhất, ít nhất 160 từ: email hoặc thư cho bạn bè, bài đăng diễn đàn, bài viết ngắn cho báo hay blog. Đề luôn đòi hai việc: <strong>kể</strong> sự việc hoặc trải nghiệm và <strong>nói bạn nghĩ gì, cảm thấy gì</strong>.</p>"),
    doan("<h3>Phần Nói</h3><ol><li><strong>Entretien dirigé</strong> (2 đến 3 phút): nói về bản thân, quá khứ, hiện tại, dự định. Không chuẩn bị.</li><li><strong>Exercice en interaction</strong> (3 đến 4 phút): bốc hai đề, chọn một, đóng vai với giám khảo để giải quyết một tình huống. Không chuẩn bị.</li><li><strong>Expression d'un point de vue</strong> (5 đến 7 phút): bốc hai tài liệu ngắn, chọn một, nêu chủ đề, trình bày ý kiến rồi trả lời giám khảo. Đây là phần duy nhất có <strong>10 phút chuẩn bị</strong>, làm trước khi vào phòng thi.</li></ol>"),
    luuY("Về đề thi thử trên web", "Đề thi thử DELF B1 từ Đề 3 tới Đề 6 trên FRACILE có bài nghe và bài đọc <strong>dài và khó hơn đề thật</strong>. Làm chưa được như ý ở đó thì đừng vội lo."),
  ],

  "b1-p0-cham-diem": [
    doan("<h3>Điều kiện đậu</h3><p>Tổng điểm từ <strong>50/100</strong> trở lên <strong>và</strong> không phần nào dưới <strong>5/25</strong>. Thiếu một trong hai điều kiện là chưa đậu.</p>"),
    bang(["Nghe", "Đọc", "Viết", "Nói", "Tổng", "Kết quả"], [
      ["11", "14", "12", "13", "50", "Đậu"],
      ["20", "21", "4", "18", "63", "Chưa đậu: phần Viết dưới 5"],
      ["12", "12", "11", "13", "48", "Chưa đậu: tổng dưới 50"],
    ]),
    doan("<h3>Bài Viết được chấm thế nào?</h3><p>Năm tiêu chí, mỗi tiêu chí 5 điểm. Người chấm chỉ có bốn mức: <strong>0, 1, 3, 5</strong>.</p>"),
    bang(["Tiêu chí", "Người chấm tìm gì"], [
      ["Réalisation de la tâche", "làm đủ mọi việc đề đòi: kể, nêu cảm nhận hoặc ý kiến, giải thích lý do"],
      ["Cohérence et cohésion", "chia đoạn, các ý nối nhau, dấu câu giúp dễ đọc"],
      ["Adéquation sociolinguistique", "tu hay vous, lời mở đầu và lời kết hợp với người nhận"],
      ["Lexique", "đủ từ cho chủ đề, dùng đúng nghĩa, viết đúng chính tả"],
      ["Morphosyntaxe", "chia động từ, hợp giống số, có cả câu đơn và câu phức"],
    ]),
    luuY("Đếm từ", "Bài từ 79 từ trở xuống bị <strong>0 điểm</strong> cả phần Viết.", "Hãy viết từ 160 tới khoảng 190 từ. Dài hơn không được thêm điểm mà thêm lỗi.", "Cách đếm: từ là cụm chữ nằm giữa hai khoảng trắng. « C'est-à-dire » tính là 1 từ, « un bon sujet » là 3 từ."),
    doan("<h3>Phần Nói được chấm thế nào?</h3>"),
    bang(["Tiêu chí", "Điểm tối đa"], [
      ["Phần 1: entretien dirigé", "4"],
      ["Phần 2: exercice en interaction", "4"],
      ["Phần 3: expression d'un point de vue", "4"],
      ["Từ vựng, cho cả ba phần", "5"],
      ["Ngữ pháp, cho cả ba phần", "4"],
      ["Phát âm, cho cả ba phần", "4"],
    ]),
    luuY("Mẹo của Léon", "Hai tiêu chí cho điểm nhờ <strong>làm đủ việc</strong>, không nhờ tiếng Pháp hay: Réalisation de la tâche và Adéquation. Đọc đề hai lần, gạch chân từng động từ (racontez, expliquez, donnez votre avis)."),
  ],

  "b1-p0-nghe-doc": [
    doan("<h3>Chiến lược Nghe</h3><ol><li><strong>Trước khi nghe:</strong> đọc câu hỏi, gạch chân từ hỏi (qui, pourquoi, comment). Câu hỏi đi <strong>theo thứ tự</strong> của đoạn nghe.</li><li><strong>Lần một:</strong> hiểu ai nói, nói về chuyện gì, và trả lời những câu chắc chắn. Câu nào lỡ thì bỏ qua ngay, đừng để mất cả câu sau.</li><li><strong>Lần hai:</strong> chỉ nhắm vào những câu còn trống hoặc còn ngờ.</li><li><strong>Không để trống câu nào:</strong> trả lời sai không bị trừ điểm.</li></ol>"),
    luuY("Bẫy hay gặp ở phần Nghe", "Phương án lặp đúng một từ bạn vừa nghe thường là bẫy. Phương án đúng hay <strong>nói cách khác</strong>: nghe « j'ai démissionné », đáp án là « il a quitté son emploi ».", "Chú ý các từ đổi hướng: <em>mais, en fait, finalement, au départ</em>. Thông tin đúng thường nằm <strong>sau</strong> chúng.", "Số liệu có hai, ba con số gần nhau: nghe xem con số nào đi với việc nào."),
    doan("<h3>Chiến lược Đọc</h3>"),
    bang(["Bài", "Thời gian nên dành", "Cách làm"], [
      ["Bài 1: bảng OUI / NON", "khoảng 12 phút", "Lấy từng tiêu chí, soi cả bốn tài liệu. Một chi tiết trái là NON."],
      ["Bài 2: bài báo", "khoảng 15 phút", "Đọc tựa và câu đầu mỗi đoạn, đọc câu hỏi, rồi mới đọc kỹ."],
      ["Bài 3: bài báo", "khoảng 15 phút", "Như bài 2. Phân biệt ý của tác giả với ý của người được trích lời."],
      ["Soát lại", "khoảng 3 phút", "Kiểm không còn ô trống."],
    ]),
    luuY("Bẫy hay gặp ở phần Đọc", "Chữ <strong>tuyệt đối</strong> trong câu Vrai / Faux (<em>toujours, tous, jamais, seulement</em>): tìm xem bài có nói đúng mức đó không.", "Bài 1: « avant 18 h » không giống « jusqu'à 18 h 30 », « gratuit pour les moins de 12 ans » không giống « gratuit »."),
  ],

  "b1-p0-viet-noi": [
    doan("<h3>45 phút cho bài Viết</h3>"),
    bang(["Thời gian", "Việc cần làm"], [
      ["5 phút", "Đọc đề, gạch chân: viết cho ai, loại bài gì, phải làm những việc nào"],
      ["7 phút", "Lập dàn ý bằng gạch đầu dòng: 3 ý, mỗi ý 1 chi tiết hoặc ví dụ"],
      ["25 phút", "Viết thẳng vào bài, mỗi ý một đoạn"],
      ["8 phút", "Đếm từ, soát lỗi"],
    ]),
    luuY("Soát lỗi theo thứ tự này", "1. Mọi động từ: đúng chủ ngữ, đúng thì?", "2. Passé composé: avoir hay être? Hợp giống số chưa?", "3. Danh từ và tính từ: le hay la, có s chưa?", "4. Dấu: a hay à, ou hay où, é hay è?", "5. Tu và vous có bị lẫn trong cùng một bài không?"),
    doan("<h3>Phần Nói</h3><ul><li><strong>Phần 1:</strong> giám khảo mở lời bằng « Parlez-moi de vous ». Chuẩn bị sẵn ý cho ba mảng: hiện tại, quá khứ, dự định. Nói vài câu liền nhau rồi dừng, để giám khảo hỏi thêm. Đừng học thuộc lòng cả bài.</li><li><strong>Phần 2:</strong> tình huống luôn có một vướng mắc. Bạn phải giải thích, đề nghị, từ chối lịch sự, tìm giải pháp. Không hiểu thì hỏi lại: <em>Vous pouvez répéter, s'il vous plaît ?</em></li><li><strong>Phần 3:</strong> trong 10 phút chuẩn bị, tìm vấn đề của tài liệu, chọn ý kiến của mình, ghi 2 lý do và 2 ví dụ. Chỉ ghi từ khoá, đừng viết thành câu.</li></ul>"),
    bang(["Khung trả lời phần 3", "Câu mở"], [
      ["Giới thiệu tài liệu", "Ce document parle de..."],
      ["Nêu vấn đề", "La question est de savoir si..."],
      ["Ý kiến", "À mon avis..., Personnellement, je pense que..."],
      ["Lý do và ví dụ", "D'abord..., par exemple... Ensuite..."],
      ["Kết", "Pour conclure..."],
    ]),
    luuY("Khi bí từ", "Nói vòng: <em>c'est une personne qui..., c'est un objet pour...</em> Giám khảo đánh giá cao việc bạn tự xoay xở, còn im lặng thì không có gì để chấm."),
  ],

  "b1-p0-ngay-thi": [
    doan("<h3>Trước ngày thi</h3><ul><li>Đọc kỹ giấy báo thi: ngày, giờ, địa điểm của phần thi viết và phần thi nói (có thể khác ngày).</li><li>Chuẩn bị giấy tờ tuỳ thân có ảnh đúng với loại trung tâm yêu cầu, giấy báo thi, bút mực xanh hoặc đen.</li><li>Tối hôm trước không học bài mới. Đọc lại phiếu tổng kết và ngủ đủ.</li></ul>"),
    doan("<h3>Trong phòng thi</h3><ul><li>Điện thoại và đồng hồ thông minh phải tắt và để xa chỗ ngồi.</li><li>Không dùng từ điển.</li><li>Nghe, Đọc, Viết làm liền nhau. Hết giờ Nghe thì sang Đọc, không quay lại.</li><li>Đến phần Nói sớm hơn giờ hẹn: bạn bốc thăm và chuẩn bị phần 3 trước khi vào gặp giám khảo.</li></ul>"),
    doan("<h3>Với giám khảo</h3><ul><li>Chào khi vào: <em>Bonjour madame, bonjour monsieur.</em> Chào khi ra: <em>Merci, au revoir, bonne journée.</em></li><li>Dùng <strong>vous</strong> ở phần 1 và phần 3. Ở phần 2, dùng tu hay vous <strong>tuỳ vai</strong> trong đề.</li><li>Nhìn giám khảo, nói vừa đủ to. Nói sai thì tự sửa: <em>pardon, je veux dire...</em></li></ul>"),
    luuY("Nên hỏi trung tâm thi", "Quy định về giấy tờ, giờ có mặt và đồ được mang vào có thể khác nhau từng nơi. Đọc hướng dẫn của trung tâm bạn đăng ký."),
  ],

  "b1-p0-xep-lop": [],
};
