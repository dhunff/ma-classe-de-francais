/* Bổ sung CĐ8 (24/12): hội thoại mẫu + « Mẹo của Léon », cùng quy tắc với boSungCd1.js.
 * « Ở phòng khám và hiệu thuốc » chỉ có bản tout public, « Phòng y tế và giữ sức khoẻ » chỉ có bản Junior. */

const hoi = (tieuDe, luot) => ({ loai: "hoiThoai", tieuDe, luot: luot.map(([ai, fr, vi]) => ({ ai, fr, vi })) });
const meo = (...ds) => ({ loai: "luuY", tieuDe: "Mẹo của Léon", ds });

export const BO_SUNG_CD8 = {
  "a1-cd8-tv-quan-ao": [
    hoi("Hội thoại mẫu: mặc gì hôm nay?", [
      ["Papa", "Inès, tu n'es pas prête ?", "Inès, con chưa xong à?"],
      ["Inès", "Non, je ne sais pas quoi mettre !", "Chưa ạ, con không biết mặc gì!"],
      ["Papa", "Mets ton jean et un pull, il fait frais.", "Mặc quần bò với áo len đi, trời hơi lạnh đấy."],
      ["Inès", "Mon pull vert est dans la machine à laver.", "Áo len xanh của con đang trong máy giặt."],
      ["Papa", "Alors, prends ta veste. Vite, le bus arrive !", "Vậy lấy áo khoác đi. Nhanh lên, xe buýt đến rồi!"],
    ]),
    meo(
      "« Un tee-shirt » cũng viết là « un t-shirt », cả hai đều đúng. « Un jean » đọc như tiếng Anh, « djine ».",
      "Học theo tủ quần áo của mình: mỗi sáng gọi tên ba món đang mặc bằng tiếng Pháp, có mạo từ và màu.",
    ),
  ],
  "a1-cd8-tv-phu-kien": [
    hoi("Hội thoại mẫu: tìm cái kính", [
      ["Papi", "Où sont mes lunettes ? Je ne les trouve pas !", "Kính của ông đâu rồi? Ông tìm không thấy!"],
      ["Lan", "Sur la table, à côté de ta montre ?", "Trên bàn, cạnh đồng hồ của ông ạ?"],
      ["Papi", "Non, il y a seulement ma casquette.", "Không, chỉ có cái mũ thôi."],
      ["Lan", "Papi... elles sont sur ta tête !", "Ông ơi... kính ở trên đầu ông kìa!"],
      ["Papi", "Ah ! Merci, ma petite Lan.", "À! Cảm ơn cháu Lan bé nhỏ của ông."],
    ]),
    meo(
      "Đồ đi thành đôi hay dùng số nhiều: « les gants », « les chaussettes ». Muốn nói một đôi: « une paire de gants ».",
      "« Les baskets » là giày thể thao, « le basket » là môn bóng rổ: nghe mạo từ để phân biệt.",
    ),
  ],
  "a1-cd8-tv-ta-quan-ao": [
    hoi("Hội thoại mẫu: tìm người ở sân bay", [
      ["Sandrine", "Allô ? Je suis à l'aéroport. Vous êtes où ?", "A lô? Tôi đang ở sân bay. Anh ở đâu?"],
      ["Phúc", "Devant le café. Je porte une chemise à carreaux.", "Trước quán cà phê. Tôi mặc áo sơ mi kẻ ô."],
      ["Sandrine", "Bleue ou rouge ?", "Màu xanh hay đỏ?"],
      ["Phúc", "Rouge, avec un pantalon noir. Et vous ?", "Màu đỏ, với quần đen. Còn chị?"],
      ["Sandrine", "Moi, j'ai un long manteau en laine. Ah, je vous vois !", "Tôi mặc áo khoác len dài. A, tôi thấy anh rồi!"],
    ]),
    meo(
      "Tả người trong đề Nghe hay dùng quần áo: nghe món đồ trước, rồi đến màu, vì màu đứng sau danh từ.",
      "« Large » là rộng, không phải lớn như trong tiếng Anh. Áo quá to thì nói « trop grand » hoặc « trop large ».",
    ),
  ],
  "a1-cd8-tv-cua-hang": [
    hoi("Hội thoại mẫu: trong phòng thử đồ", [
      ["Le vendeur", "Alors, ce pantalon, il vous va ?", "Thế nào, chiếc quần này có vừa không ạ?"],
      ["Thảo", "Non, il est trop grand. Vous avez la taille 36 ?", "Không, rộng quá. Anh có cỡ 36 không?"],
      ["Le vendeur", "Oui, un instant. Voilà !", "Có, chị đợi chút. Đây ạ!"],
      ["Thảo", "Parfait, il me va très bien. Il est en solde ?", "Tuyệt, tôi mặc vừa đẹp. Cái này có giảm giá không?"],
      ["Le vendeur", "Oui, il est à 25 euros.", "Có, còn 25 euro ạ."],
    ]),
    meo(
      "Cỡ quần áo ở Pháp là số chẵn: 36, 38, 40, 42. Cỡ S, M, L cũng dùng rất nhiều.",
      "Ở Pháp có hai đợt giảm giá lớn mỗi năm, vào mùa đông và mùa hè. Từ « soldes » trên cửa kính là dấu hiệu.",
    ),
  ],
  "a1-cd8-tv-co-the": [
    hoi("Hội thoại mẫu: giờ thể dục", [
      ["Le professeur", "Levez les bras ! Touchez vos pieds !", "Giơ hai tay lên! Chạm vào bàn chân!"],
      ["Gia Huy", "Aïe, mon dos !", "Ái, lưng em!"],
      ["Le professeur", "Pliez un peu les genoux, c'est plus facile.", "Gập đầu gối một chút, dễ hơn đấy."],
      ["Gia Huy", "Comme ça ?", "Như thế này ạ?"],
      ["Le professeur", "Oui, très bien ! Et maintenant, tournez la tête à droite.", "Đúng rồi, tốt lắm! Bây giờ quay đầu sang phải."],
    ]),
    meo(
      "« L'œil » đọc [lœj], « les yeux » đọc [lezjø]: nhớ nối âm [z] ở số nhiều.",
      "Vừa chạm vào từng bộ phận vừa đọc tên, từ đầu xuống chân: nhớ nhanh hơn nhìn danh sách.",
    ),
  ],
  "a1-cd8-tv-om": [
    hoi("Hội thoại mẫu: bị cảm rồi", [
      ["Arthur", "Atchoum !", "Hắt xì!"],
      ["Diệp", "À tes souhaits ! Tu es malade ?", "Cơm muối nhé! Bạn ốm à?"],
      ["Arthur", "Oui, j'ai un rhume. Je tousse et je dors mal.", "Ừ, mình bị cảm. Mình ho và ngủ không ngon."],
      ["Diệp", "Tu as de la fièvre ?", "Bạn có sốt không?"],
      ["Arthur", "Non, ça va. Merci, Diệp !", "Không, mình ổn. Cảm ơn Diệp!"],
    ]),
    meo(
      "Khi ai đó hắt hơi, người Pháp nói « À tes souhaits ! » (với bạn bè) hoặc « À vos souhaits ! » (lịch sự).",
      "« Un rhume » là cảm lạnh, « la grippe » là cúm: dùng « avoir » với cả hai, « j'ai un rhume », « j'ai la grippe ».",
    ),
  ],
  "a1-cd8-tv-bac-si": [
    hoi("Hội thoại mẫu: gọi điện đặt lịch khám", [
      ["La secrétaire", "Cabinet du docteur Morel, bonjour.", "Phòng khám bác sĩ Morel xin nghe."],
      ["Quốc", "Bonjour, je voudrais un rendez-vous, s'il vous plaît.", "Xin chào, tôi muốn đặt một lịch hẹn."],
      ["La secrétaire", "C'est urgent ? J'ai une place aujourd'hui à 17 h 20.", "Có gấp không ạ? Hôm nay tôi còn một chỗ lúc 17 giờ 20."],
      ["Quốc", "Très bien. J'ai mal à l'oreille depuis deux jours.", "Tốt quá. Tôi bị đau tai hai hôm nay rồi."],
      ["La secrétaire", "C'est noté. Apportez votre carte Vitale.", "Tôi ghi lại rồi. Anh nhớ mang thẻ Vitale nhé."],
    ]),
    meo(
      "Ở Pháp, hiệu thuốc có chữ thập xanh lá trước cửa, rất dễ nhận ra. Nhiều loại thuốc phải có « ordonnance » mới mua được.",
      "« Le médecin » là nghề, « le docteur » dùng để gọi: « Bonjour docteur ! ».",
    ),
  ],
  "a1-cd8-tv-phong-y-te": [
    hoi("Hội thoại mẫu: bạn vắng mặt hôm nay", [
      ["La professeure", "Où est Yasmina ? Elle est absente ?", "Yasmina đâu? Bạn ấy vắng à?"],
      ["Tí", "Elle est à l'infirmerie, madame. Elle a mal au ventre.", "Bạn ấy ở phòng y tế ạ. Bạn ấy đau bụng."],
      ["La professeure", "D'accord. Tu peux prendre son sac, s'il te plaît ?", "Được rồi. Em cầm giúp cặp của bạn ấy nhé?"],
      ["Tí", "Oui, bien sûr.", "Vâng, tất nhiên ạ."],
      ["La professeure", "Merci, c'est gentil.", "Cảm ơn em, em tốt quá."],
    ]),
    meo(
      "Ở trường Pháp, nghỉ học phải có « un mot d'absence » của bố mẹ. Đề Junior hay có thư kiểu này.",
      "« Un bleu » vừa là vết bầm vừa là màu xanh dương: vết bầm có màu xanh nên rất dễ nhớ!",
    ),
  ],
  "a1-cd8-np-mettre": [
    meo("« Mettre la table » là bày bàn ăn, « mettre la musique » là bật nhạc: mettre không chỉ dùng cho quần áo."),
  ],
  "a1-cd8-np-avoir-mal": [
    meo("Tập với chính mình: chạm vào một bộ phận, nói ngay « J'ai mal au, à la, à l', aux... ». Mười lần là quen."),
  ],
  "a1-cd8-np-so-sanh": [
    meo("Đọc « plus » trong so sánh: trước phụ âm bỏ s (« plus grand »), trước nguyên âm nối [z] (« plus élégant »)."),
  ],
  "a1-cd8-np-loi-khuyen": [
    meo("Trong bài Viết 2, một lời khuyên với « tu dois » hoặc « il faut » làm tin nhắn tự nhiên hơn hẳn."),
  ],
  "a1-cd8-np-dai-tu": [
    meo("Ở cửa hàng, chỉ cần nhớ hai câu: đồ giống đực « Je le prends », đồ giống cái « Je la prends ». Nói được là mua được!"),
  ],
};
