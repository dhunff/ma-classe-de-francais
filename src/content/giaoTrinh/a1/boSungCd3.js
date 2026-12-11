/* Bổ sung CĐ3 (11/12, chủ dự án): hội thoại mẫu + « Mẹo của Léon », cùng quy tắc với boSungCd1.js. */

const hoi = (tieuDe, luot) => ({ loai: "hoiThoai", tieuDe, luot: luot.map(([ai, fr, vi]) => ({ ai, fr, vi })) });
const meo = (...ds) => ({ loai: "luuY", tieuDe: "Mẹo của Léon", ds });

export const BO_SUNG_CD3 = {
  "a1-cd3-tv-gio": [
    hoi("Hội thoại mẫu: mấy giờ rồi?", [
      ["Hugo", "Excuse-moi, tu as l'heure ?", "Xin lỗi, bạn có biết mấy giờ không?"],
      ["Thu", "Oui, il est neuf heures moins le quart.", "Có, chín giờ kém mười lăm."],
      ["Hugo", "Oh là là ! Mon cours commence à neuf heures !", "Trời ơi! Lớp mình bắt đầu lúc chín giờ!"],
      ["Thu", "Ne t'inquiète pas, l'école est à cinq minutes.", "Đừng lo, trường cách đây năm phút thôi."],
      ["Hugo", "Et le cours finit à quelle heure ?", "Thế lớp kết thúc lúc mấy giờ?"],
      ["Thu", "À midi et demi.", "Lúc mười hai giờ rưỡi."],
    ]),
    meo(
      "Trong thông báo ở nhà ga, sân bay, giờ luôn đọc theo 24 giờ: « Le train part à dix-sept heures quinze » (17 h 15).",
      "Hỏi giờ: « Quelle heure est-il ? » (lịch sự) hoặc « Tu as l'heure ? » (thân mật). Trả lời luôn bắt đầu bằng « Il est… ».",
      "« Midi » là 12 giờ trưa, « minuit » là 12 giờ đêm: không nói « douze heures et demie » khi nói chuyện thường ngày mà nói « midi et demi ».",
    ),
  ],
  "a1-cd3-tv-ngay": [
    hoi("Hội thoại mẫu: hẹn ngày gặp", [
      ["Camille", "On se voit quand ? Lundi ?", "Khi nào mình gặp nhau? Thứ hai nhé?"],
      ["Nam", "Non, le lundi, je travaille tard. Mardi soir, ça va ?", "Không được, thứ hai mình làm muộn. Tối thứ ba được không?"],
      ["Camille", "Mardi, j'ai mon cours de danse. Mercredi après-midi ?", "Thứ ba mình học nhảy. Chiều thứ tư nhé?"],
      ["Nam", "Parfait ! Mercredi à quinze heures.", "Tuyệt! Thứ tư lúc ba giờ chiều."],
      ["Camille", "D'accord, à mercredi !", "Đồng ý, hẹn thứ tư nhé!"],
    ]),
  ],
  "a1-cd3-tv-hoat-dong": [
    hoi("Hội thoại mẫu: một ngày của bạn", [
      ["Lucie", "Tu te lèves à quelle heure le matin ?", "Buổi sáng bạn dậy lúc mấy giờ?"],
      ["Khanh", "À six heures et demie. Je prends mon petit-déjeuner et je vais au travail en bus.", "Lúc sáu giờ rưỡi. Mình ăn sáng rồi đi làm bằng xe buýt."],
      ["Lucie", "Et le soir ?", "Còn buổi tối?"],
      ["Khanh", "Je rentre vers dix-huit heures. Je fais la cuisine, je regarde un film et je me couche à vingt-trois heures.", "Mình về nhà khoảng sáu giờ tối. Mình nấu ăn, xem phim và đi ngủ lúc mười một giờ."],
      ["Lucie", "Une journée bien remplie !", "Một ngày bận rộn nhỉ!"],
    ]),
    meo(
      "Kể một ngày thì nối các việc bằng « d'abord », « puis », « ensuite », « enfin »: bài thi Nói và Viết sẽ mạch lạc hơn hẳn.",
      "Nhiều động từ sinh hoạt là động từ phản thân: « je me lève », « je me douche », « je me couche ». Đừng quên « me ».",
    ),
  ],
  "a1-cd3-tv-viec-nha": [
    hoi("Hội thoại mẫu: chia việc nhà", [
      ["Maman", "Les enfants, aujourd'hui, on fait le ménage ensemble !", "Các con, hôm nay cả nhà cùng dọn dẹp nhé!"],
      ["Léa", "D'accord. Moi, je fais la vaisselle.", "Vâng. Con rửa bát."],
      ["Tom", "Et moi, je range ma chambre ?", "Còn con, con dọn phòng mình nhé?"],
      ["Maman", "Oui, et tu sors la poubelle aussi, s'il te plaît.", "Ừ, và con đổ rác luôn nhé."],
      ["Tom", "Oh non ! Je déteste sortir la poubelle !", "Ôi không! Con ghét đổ rác lắm!"],
      ["Maman", "Après, on fait les courses et on mange une glace !", "Xong thì cả nhà đi chợ và ăn kem!"],
    ]),
    meo(
      "Phần lớn việc nhà đi với « faire »: faire le ménage, la vaisselle, la cuisine, les courses, le lit. Học cả cụm, đừng học riêng danh từ.",
      "Nói tần suất làm việc nhà: « Je fais la cuisine tous les jours, mais je fais le ménage le samedi. »",
    ),
  ],
  "a1-cd3-tv-thoi-gian-bieu": [
    hoi("Hội thoại mẫu: thời gian biểu trong tuần", [
      ["Antoine", "Tu es libre jeudi ?", "Thứ năm bạn rảnh không?"],
      ["Vy", "Jeudi matin, non. J'ai une réunion de neuf heures à midi.", "Sáng thứ năm thì không. Mình có cuộc họp từ chín giờ đến trưa."],
      ["Antoine", "Et l'après-midi ?", "Còn buổi chiều?"],
      ["Vy", "L'après-midi, je suis libre à partir de quatorze heures.", "Buổi chiều mình rảnh từ hai giờ."],
      ["Antoine", "Super, on prend un café à quinze heures ?", "Tuyệt, mình đi cà phê lúc ba giờ nhé?"],
      ["Vy", "Avec plaisir !", "Rất sẵn lòng!"],
    ]),
    meo(
      "« De… à… » cho khoảng thời gian: « de neuf heures à midi », « du lundi au vendredi ».",
      "« Le lundi » (có « le ») nghĩa là mọi thứ hai; « lundi » (không « le ») là thứ hai tới.",
    ),
  ],
  "a1-cd3-tv-tan-suat": [
    hoi("Hội thoại mẫu: bạn có hay chơi thể thao không?", [
      ["Claire", "Tu fais souvent du sport ?", "Bạn có hay chơi thể thao không?"],
      ["Huy", "Oui, je cours trois fois par semaine. Et toi ?", "Có, mình chạy bộ ba lần một tuần. Còn bạn?"],
      ["Claire", "Moi, je vais rarement à la salle de sport. Mais je fais toujours du vélo le dimanche.", "Mình hiếm khi đi phòng tập. Nhưng chủ nhật nào mình cũng đạp xe."],
      ["Huy", "Et tu regardes la télé le soir ?", "Thế buổi tối bạn có xem ti vi không?"],
      ["Claire", "Non, jamais ! Je lis un livre.", "Không, không bao giờ! Mình đọc sách."],
    ]),
    meo(
      "Trạng từ tần suất đứng NGAY SAU động từ: « Je mange souvent du riz », không nói « je souvent mange ».",
      "« Jamais » đi với « ne »: « Je ne regarde jamais la télé ». Khi nói nhanh, người Pháp hay bỏ « ne », nhưng bài viết thì phải có.",
    ),
  ],
  "a1-cd3-np-er-doi": [
    meo(
      "Động từ -ger thêm -e trước -ons: « nous mangeons ». Động từ -cer viết ç: « nous commençons ». Mục đích là giữ nguyên âm « j » và « s ».",
      "« Acheter », « préférer » đổi dấu ở je, tu, il, ils: « j'achète », « je préfère »; nhưng « nous achetons », « nous préférons » thì không.",
    ),
  ],
  "a1-cd3-np-phan-than": [
    meo(
      "Đại từ phản thân đổi theo chủ ngữ: je me, tu te, il se, nous nous, vous vous, ils se. Trước nguyên âm: « je m'habille ».",
      "Phủ định đặt « ne » trước đại từ phản thân: « Je ne me lève pas tôt ».",
    ),
  ],
  "a1-cd3-np-faire-aller": [
    meo(
      "« Faire du / de la / des » + môn thể thao, hoạt động: « faire du tennis », « faire de la natation ».",
      "« Aller au / à la / aux » + nơi chốn: « aller au cinéma », « aller à la piscine ». Nhớ « à + le = au ».",
    ),
  ],
  "a1-cd3-np-hoi-gio": [
    meo(
      "Hỏi giờ hiện tại: « Quelle heure est-il ? ». Hỏi giờ một việc: « À quelle heure… ? » và trả lời cũng có « à »: « À huit heures ».",
      "Trong phần thi Nghe, nghe kỹ « moins le quart » (kém 15) và « et quart » (hơn 15): hai cụm này hay bị nhầm.",
    ),
  ],
  "a1-cd3-np-gioi-tu": [
    meo(
      "Ngày trong tuần không dùng giới từ: « lundi », « le lundi ». Tháng và năm dùng « en »: « en mai », « en 2026 ». Giờ dùng « à »: « à 18 h ».",
      "Biển giờ mở cửa hay viết « du lundi au samedi, de 7 h à 22 h »: phần Đọc DELF A1 rất hay hỏi chỗ này.",
    ),
  ],
};
