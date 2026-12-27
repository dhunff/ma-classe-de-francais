/* Phần 0 Giáo trình A2: Découvrir le DELF A2 (27/12/2026). Thang điểm theo grille hiện hành của France
 * Éducation International, cùng số với screens/exam/delfGrille.js và _shared/grillePO.js. */
import { doan, bang, luuY } from "./khoi.js";

export const KHOI_P0 = {
  "a2-p0-khac-a1": [
    doan("<h3>A2 nghĩa là làm được gì?</h3><p>Ở A1, bạn nói về mình bằng những câu ngắn. Ở A2, bạn <strong>xoay xở được trong đời sống hằng ngày</strong>: kể một việc đã qua, tả người và nơi chốn, hẹn gặp, xin thông tin, nêu cảm nhận và nói lý do.</p>"),
    bang(["Việc cần làm", "Ở A1", "Ở A2"], [
      ["Kể chuyện", "Je vais au cinéma.", "Hier, je suis allé au cinéma. Il y avait beaucoup de monde."],
      ["Nêu cảm nhận", "J'aime ce film.", "J'ai adoré ce film parce que l'histoire était drôle."],
      ["Nói về mình", "trả lời từng câu hỏi ngắn", "tự nói vài câu liền nhau, rồi trả lời thêm"],
      ["Độc thoại", "không có", "nói một mình khoảng 2 phút về một chủ đề"],
      ["Viết", "1 phiếu và 1 tin nhắn 40 từ", "2 bài, mỗi bài ít nhất 60 từ"],
      ["Đọc, nghe", "tin nhắn, thông báo rất ngắn", "thư, bài báo ngắn, hội thoại nhiều lượt"],
    ]),
    doan("<h3>Hai bước nhảy lớn nhất</h3><ol><li><strong>Kể ở quá khứ.</strong> Bạn cần <em>passé composé</em> cho việc xảy ra (<em>je suis parti</em>) và <em>imparfait</em> cho khung cảnh (<em>il faisait beau</em>). Chặng 1 dạy kỹ hai thì này.</li><li><strong>Nói một mình.</strong> Phần 2 của bài Nói là độc thoại. Không ai hỏi giúp bạn, nên phải biết sắp ý: giới thiệu, hai hoặc ba ý, kết.</li></ol>"),
    luuY("Bạn đã sẵn sàng chưa?", "Bạn cần chia được hiện tại của các động từ quen, dùng được phủ định, đặt câu hỏi đơn giản và nhận ra passé composé.", "Bài kiểm tra xếp lớp ở cuối phần này cho biết bạn nên bắt đầu từ chặng nào."),
  ],
  "a2-p0-cau-truc": [
    doan("<h3>Bốn phần thi, mỗi phần 25 điểm</h3><p>Ba phần Nghe, Đọc, Viết thi tập thể liền nhau. Phần Nói thi riêng với giám khảo, có thể vào ngày khác.</p>"),
    bang(["Phần thi", "Thời gian", "Nội dung"], [
      ["Nghe (compréhension de l'oral)", "25 phút", "4 bài: thông báo, tin nhắn và chương trình ngắn, rồi ghép hội thoại với tình huống"],
      ["Đọc (compréhension des écrits)", "30 phút", "4 bài: ghép tài liệu với người, thư từ, hướng dẫn, bài báo ngắn"],
      ["Viết (production écrite)", "45 phút", "2 bài, mỗi bài ít nhất 60 từ"],
      ["Nói (production orale)", "6 đến 8 phút, thêm 10 phút chuẩn bị", "3 phần: tự giới thiệu, độc thoại, tương tác với giám khảo"],
    ]),
    doan("<h3>Phần Nghe</h3><p>Bài 1, 2, 3 là câu hỏi chọn A, B, C, mỗi bài 6 điểm. Bài 4 cho 4 hội thoại và 6 tình huống: ghép mỗi hội thoại với một tình huống, còn thừa hai. Mọi bài được nghe <strong>hai lần</strong>.</p>"),
    doan("<h3>Phần Đọc</h3><p>Bài 1 cho 6 tài liệu ngắn và 8 người: ghép mỗi tài liệu với một người, còn thừa hai người. Bài 2 và 3 là câu hỏi chọn A, B, C. Bài 4 là một bài báo ngắn, có thêm câu <em>Vrai / Faux</em>. Bạn <strong>không phải chép câu chứng minh</strong>.</p>"),
    doan("<h3>Phần Viết</h3><ul><li><strong>Bài 1:</strong> tả hoặc kể một việc, một trải nghiệm của bản thân, có nêu cảm nhận.</li><li><strong>Bài 2:</strong> viết cho một người để mời, cảm ơn, xin lỗi, xin thông tin, chúc mừng...</li></ul>"),
    doan("<h3>Phần Nói</h3><ol><li><strong>Entretien dirigé</strong> (khoảng 1 phút 30): tự giới thiệu và trả lời câu hỏi. Không chuẩn bị.</li><li><strong>Monologue suivi</strong> (khoảng 2 phút): bốc hai đề, chọn một, nói một mình. Có chuẩn bị.</li><li><strong>Exercice en interaction</strong> (3 đến 4 phút): bốc hai đề, chọn một, đóng vai với giám khảo. Có chuẩn bị.</li></ol>"),
    luuY("Bản Tout public và bản Junior", "Cấu trúc và cách chấm như nhau. Khác ở chủ đề: Tout public nói về công việc, nhà cửa, hành chính; Junior nói về trường lớp, bạn bè, giải trí.", "Bạn đã chọn bản khi vào giáo trình, nên bài học và đề luyện sẽ theo đúng bản đó."),
  ],
  "a2-p0-cham-diem": [
    doan("<h3>Điều kiện đậu</h3><ul><li>Tổng điểm <strong>từ 50/100 trở lên</strong>.</li><li><strong>Không phần nào dưới 5/25.</strong></li></ul>"),
    bang(["Thí sinh", "Nghe / Đọc / Viết / Nói", "Tổng", "Kết quả"], [
      ["Linh", "14 / 15 / 11 / 12", "52", "Đậu"],
      ["Phúc", "20 / 21 / 4,5 / 17", "62,5", "Trượt: Viết dưới 5"],
      ["Yến", "11 / 13 / 12 / 13", "49", "Trượt: thiếu 1 điểm tổng"],
    ]),
    doan("<h3>Cách chấm bài Viết</h3><p>Mỗi bài <strong>12,5 điểm</strong>, hai bài cộng lại là 25. Mỗi bài chấm theo <strong>năm tiêu chí</strong>, mỗi tiêu chí chỉ có bốn mức: <strong>0 ; 0,5 ; 1,5 ; 2,5</strong>.</p>"),
    bang(["Tiêu chí", "Người chấm xem gì", "Hay mất điểm vì"], [
      ["Réalisation de la tâche", "Trả lời đủ các ý đề yêu cầu", "Quên một ý, ví dụ đề bảo nêu cảm nhận mà chỉ kể"],
      ["Cohérence et cohésion", "Ý nối nhau bằng et, mais, parce que, d'abord, ensuite", "Câu rời rạc, nhảy ý"],
      ["Adéquation sociolinguistique", "Lời chào, lời kết, tu hay vous hợp người nhận", "Viết cho bạn mà dùng vous, quên ký tên"],
      ["Lexique", "Từ đủ cho chủ đề, viết đúng từ quen", "Lặp mãi một từ, dùng từ tiếng Anh"],
      ["Morphosyntaxe", "Câu đơn giản đúng, dùng được quá khứ", "Quên trợ động từ, quên hợp giống số"],
    ]),
    luuY("Độ dài", "Đề đòi ít nhất 60 từ. Bài chỉ có <strong>29 từ trở xuống thì 0 điểm</strong> cho cả bài đó.", "Nhắm 70 đến 80 từ là vừa: đủ ý mà còn thời gian đọc lại."),
    doan("<h3>Cách chấm bài Nói</h3>"),
    bang(["Tiêu chí", "Điểm tối đa"], [
      ["Phần 1: entretien dirigé", "4"], ["Phần 2: monologue suivi", "4"], ["Phần 3: exercice en interaction", "4"],
      ["Lexique (cả bài)", "5"], ["Morphosyntaxe (cả bài)", "4"], ["Phonologie (cả bài)", "4"],
    ]),
    luuY("Mẹo của Léon", "Hai bài Viết ngang điểm nhau. Dành quá nửa thời gian cho bài 1 là tự bỏ điểm bài 2."),
  ],
  "a2-p0-nghe-doc": [
    doan("<h3>Nghe: ba việc cho mỗi bài</h3><ol><li><strong>Trước khi nghe:</strong> đọc câu hỏi, gạch chân từ hỏi (<em>où, quand, pourquoi, combien</em>). Đoán loại thông tin cần nghe.</li><li><strong>Lần 1:</strong> nghe để hiểu tình huống, chọn những câu đã chắc.</li><li><strong>Lần 2:</strong> chỉ tập trung vào câu còn thiếu và kiểm tra lại.</li></ol>"),
    luuY("Bẫy khi nghe", "Đáp án sai thường chứa <strong>đúng từ bạn vừa nghe</strong>. Đáp án đúng hay nói lại bằng từ khác.", "Chờ hết câu: « On se retrouve à 18 h... ah non, plutôt à 19 h ! ». Thông tin sau mới là thông tin đúng."),
    doan("<h3>Đọc: chia 30 phút</h3>"),
    bang(["Bài", "Thời gian nên dùng", "Cách làm"], [
      ["1. Ghép tài liệu với người", "6 phút", "Đọc nhu cầu của từng người trước, gạch một từ khoá, rồi tìm trong tài liệu"],
      ["2. Thư từ", "7 phút", "Tìm: ai viết, cho ai, để làm gì"],
      ["3. Hướng dẫn, quy định", "7 phút", "Chú ý il faut, il est interdit de, vous pouvez"],
      ["4. Bài báo ngắn", "8 phút", "Đọc tiêu đề, đọc câu hỏi, rồi mới đọc bài"],
    ]),
    doan("<p>Hai phút còn lại để kiểm tra không bỏ trống câu nào: <strong>sai không bị trừ điểm</strong>.</p>"),
    luuY("Mẹo của Léon", "Câu hỏi thường theo thứ tự của bài. Tìm được câu 3 ở đoạn hai thì câu 4 hiếm khi nằm ở đoạn một."),
  ],
  "a2-p0-viet-noi": [
    doan("<h3>Viết: 45 phút cho hai bài</h3><ol><li><strong>3 phút:</strong> đọc đề, đánh số các ý phải trả lời.</li><li><strong>15 phút:</strong> viết bài, mỗi ý một, hai câu.</li><li><strong>4 phút:</strong> đọc lại theo thứ tự: đủ ý, đủ từ, động từ, giống và số.</li></ol><p>Làm vậy cho từng bài.</p>"),
    bang(["Kiểu bài", "Mở", "Thân", "Kết"], [
      ["Kể trải nghiệm", "Le week-end dernier, je suis allé à...", "D'abord... Ensuite... Il y avait...", "C'était génial parce que..."],
      ["Thư cho bạn", "Salut Paul ! Merci pour ton message.", "Je suis désolé, mais... Par contre, je peux...", "À bientôt ! Bises, Lan"],
      ["Thư lịch sự", "Bonjour Madame,", "Je vous écris parce que... Pouvez-vous... ?", "Cordialement, Nguyễn Lan"],
    ]),
    doan("<h3>Nói: dùng 10 phút chuẩn bị</h3><ul><li>Bốc đề phần 2 và phần 3, mỗi phần chọn một trong hai.</li><li>Khoảng 5 phút cho độc thoại, 5 phút cho đóng vai.</li><li>Chỉ ghi <strong>từ khoá</strong>, không viết cả câu: viết cả câu thì không kịp và khi nói sẽ thành đọc.</li></ul>"),
    bang(["Phần", "Cần làm", "Câu giúp bạn"], [
      ["Độc thoại", "Mở, hai hoặc ba ý, kết", "Je vais vous parler de... / D'abord... / Pour finir..."],
      ["Đóng vai", "Hỏi, đề nghị, trả lời đề nghị, chốt lại", "Qu'est-ce que tu en penses ? / On pourrait... / Alors, on dit samedi ?"],
      ["Khi bí từ", "Diễn đạt vòng", "C'est une chose pour... / Je ne connais pas le mot, mais..."],
    ]),
    luuY("Mẹo của Léon", "Ở phần đóng vai, đừng đồng ý ngay câu đầu. Hỏi thêm một điều, đề nghị một điều khác, rồi mới chốt: thế mới có tương tác để chấm."),
  ],
  "a2-p0-ngay-thi": [
    doan("<h3>Mang theo</h3><ul><li>Giấy tờ tuỳ thân có ảnh, đúng loại đã dùng khi đăng ký.</li><li>Giấy báo thi (<em>convocation</em>).</li><li>Hai bút bi xanh hoặc đen. Không viết bài bằng bút chì.</li><li>Điện thoại và đồng hồ thông minh phải tắt và cất đi.</li></ul>"),
    doan("<h3>Buổi thi tập thể</h3><ol><li>Đến sớm 30 phút, tìm phòng.</li><li>Thi Nghe trước, theo băng chung. Sau đó là Đọc và Viết.</li><li>Đọc và Viết hay phát cùng lúc: tự canh 30 phút và 45 phút.</li></ol>"),
    doan("<h3>Buổi thi Nói</h3><ol><li>Bốc đề và chuẩn bị 10 phút cho phần 2 và phần 3.</li><li>Vào phòng, chào giám khảo: <em>Bonjour madame, bonjour monsieur.</em></li><li>Phần 1 bắt đầu ngay, không nhìn giấy.</li><li>Phần 2, phần 3: được nhìn từ khoá đã ghi.</li><li>Kết thúc: <em>Merci, au revoir. Bonne journée !</em></li></ol>"),
    bang(["Tiếng Pháp", "Nghĩa", "Dùng khi"], [
      ["Pardon, vous pouvez répéter, s'il vous plaît ?", "Xin nhắc lại giúp tôi.", "Không nghe kịp"],
      ["Qu'est-ce que vous voulez dire ?", "Ý ông/bà là gì?", "Không hiểu ý câu hỏi"],
      ["Je cherche mes mots, un instant.", "Tôi đang tìm từ, chờ chút.", "Cần nghĩ"],
      ["Je veux dire que...", "Ý tôi là...", "Nói lại cho rõ"],
      ["Pardon, je me suis trompé.", "Xin lỗi, tôi nói nhầm.", "Tự sửa (nữ viết trompée)"],
      ["J'ai choisi le sujet numéro deux.", "Tôi chọn đề số hai.", "Bắt đầu phần 2 hoặc 3"],
      ["J'ai terminé.", "Tôi nói xong rồi.", "Hết độc thoại"],
    ]),
    luuY("Tối hôm trước", "Không học thêm từ mới. Đọc lại phiếu tổng kết, chuẩn bị giấy tờ, ngủ đủ."),
  ],
  "a2-p0-xep-lop": [],
};
