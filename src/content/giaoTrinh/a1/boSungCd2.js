/* Bổ sung CĐ2 (11/12, chủ dự án): hội thoại mẫu + « Mẹo của Léon » cho các bài học, cùng quy tắc với boSungCd1.js.
 * Bài ngữ pháp đã có văn bản dẫn nhập thì chỉ thêm mẹo. */

const hoi = (tieuDe, luot) => ({ loai: "hoiThoai", tieuDe, luot: luot.map(([ai, fr, vi]) => ({ ai, fr, vi })) });
const meo = (...ds) => ({ loai: "luuY", tieuDe: "Mẹo của Léon", ds });

export const BO_SUNG_CD2 = {
  "a1-cd2-tv-gia-dinh": [
    hoi("Hội thoại mẫu: xem ảnh gia đình", [
      ["Emma", "C'est qui, sur la photo ?", "Ai trong ảnh thế?"],
      ["Linh", "C'est ma famille. Voici mon père et ma mère.", "Gia đình mình đấy. Đây là bố và mẹ mình."],
      ["Emma", "Et la petite fille, c'est ta sœur ?", "Còn cô bé này là em gái bạn à?"],
      ["Linh", "Oui, c'est ma sœur, Hoa. Elle a huit ans.", "Ừ, em gái mình, Hoa. Em ấy tám tuổi."],
      ["Emma", "Tu as des frères ?", "Bạn có anh em trai không?"],
      ["Linh", "Non, je n'ai pas de frère. Mais j'ai deux cousins.", "Không, mình không có anh em trai. Nhưng mình có hai anh em họ."],
    ]),
    meo(
      "« Les parents » là bố mẹ; họ hàng nói chung là « la famille » hoặc « les proches ».",
      "Câu phủ định với « avoir »: « J'ai un frère » thành « Je n'ai PAS DE frère » (un, une, des đổi thành de).",
      "Phần thi Nói A1 rất hay hỏi: « Vous avez des frères et sœurs ? ». Chuẩn bị sẵn câu trả lời về gia đình mình.",
    ),
  ],
  "a1-cd2-tv-hon-nhan": [
    hoi("Hội thoại mẫu: hỏi về tình trạng gia đình", [
      ["Julie", "Tu es marié, Duc ?", "Anh lập gia đình chưa, Đức?"],
      ["Duc", "Oui, je suis marié depuis cinq ans. Ma femme s'appelle Lan.", "Rồi, anh lấy vợ được năm năm. Vợ anh tên là Lan."],
      ["Julie", "Vous avez des enfants ?", "Anh chị có con chưa?"],
      ["Duc", "Oui, un fils de trois ans. Et toi ?", "Có, một con trai ba tuổi. Còn em?"],
      ["Julie", "Moi, je suis célibataire. Mais ma sœur est en couple avec un Vietnamien !", "Em thì độc thân. Nhưng chị gái em đang yêu một anh người Việt!"],
    ]),
    meo(
      "Nữ thì thêm -e: « il est marié », « elle est mariée ». Phát âm hai từ này giống nhau.",
      "« Être marié AVEC quelqu'un »: dùng « avec », không dùng « à ».",
      "Trên phiếu điền thông tin, ô « Situation de famille » thường có: célibataire, marié(e), divorcé(e), veuf (veuve).",
    ),
  ],
  "a1-cd2-tv-ngoai-hinh": [
    hoi("Hội thoại mẫu: tả một người", [
      ["Tom", "Ton frère, il est comment ?", "Anh trai bạn trông thế nào?"],
      ["Minh", "Il est grand et mince. Il a les cheveux courts et noirs.", "Anh ấy cao và gầy. Tóc ngắn và đen."],
      ["Tom", "Il porte des lunettes ?", "Anh ấy có đeo kính không?"],
      ["Minh", "Oui, et il a une petite barbe.", "Có, và anh ấy để một chút râu."],
      ["Tom", "Ah, je vois ! Il est à côté de la porte, non ?", "À, mình thấy rồi! Anh ấy đứng cạnh cửa, đúng không?"],
      ["Minh", "Oui, c'est lui !", "Đúng, chính anh ấy!"],
    ]),
  ],
  "a1-cd2-tv-tinh-cach": [
    hoi("Hội thoại mẫu: bạn cùng phòng mới", [
      ["Sarah", "Alors, ta nouvelle colocataire, elle est sympa ?", "Thế bạn cùng phòng mới của bạn có dễ mến không?"],
      ["Mai", "Oui, très sympa ! Elle est drôle et très sociable.", "Có, rất dễ mến! Bạn ấy vui tính và rất hòa đồng."],
      ["Sarah", "Et elle est ordonnée ?", "Thế bạn ấy có ngăn nắp không?"],
      ["Mai", "Euh… non, elle est un peu désordonnée. Mais elle est généreuse.", "Ờ… không, bạn ấy hơi bừa bộn. Nhưng bạn ấy hào phóng."],
      ["Sarah", "Et toi, tu es comment ?", "Còn bạn thì sao?"],
      ["Mai", "Moi, je suis calme et un peu timide.", "Mình thì điềm tĩnh và hơi nhút nhát."],
    ]),
    meo(
      "Nói nhẹ đi một tính xấu bằng « un peu »: « Il est un peu paresseux » lịch sự hơn « Il est paresseux ».",
      "Tính từ tận cùng bằng -e không đổi ở giống cái: « calme », « timide », « drôle », « sympathique ».",
      "-eux thành -euse ở giống cái: « sérieux, sérieuse », « paresseux, paresseuse ».",
    ),
  ],
  "a1-cd2-tv-vat-nuoi": [
    hoi("Hội thoại mẫu: con vật nuôi", [
      ["Léo", "Tu as un animal ?", "Bạn có nuôi con gì không?"],
      ["An", "Oui, j'ai un chat. Il s'appelle Mochi.", "Có, mình nuôi một con mèo. Nó tên là Mochi."],
      ["Léo", "Il est de quelle couleur ?", "Nó màu gì?"],
      ["An", "Il est blanc et gris. Il est très paresseux, il dort toute la journée !", "Nó màu trắng xám. Nó lười lắm, ngủ suốt ngày!"],
      ["Léo", "Moi, j'ai deux chiens et un poisson rouge.", "Mình thì nuôi hai con chó và một con cá vàng."],
      ["An", "Deux chiens ! C'est beaucoup de travail !", "Hai con chó! Nhiều việc lắm đấy!"],
    ]),
    meo(
      "Nhiều từ tận cùng -al, -eau đổi số nhiều đặc biệt: « un cheval, des chevaux », « un oiseau, des oiseaux ».",
      "Con vật cái thường thêm -ne hoặc -te: « un chien, une chienne », « un chat, une chatte ».",
    ),
  ],
  "a1-cd2-tv-ban-be": [
    hoi("Hội thoại mẫu: giới thiệu một người bạn", [
      ["Nina", "Qui est-ce, à côté de toi ?", "Ai đứng cạnh bạn thế?"],
      ["Bao", "C'est Paul, mon meilleur ami. On est voisins.", "Đó là Paul, bạn thân nhất của mình. Bọn mình là hàng xóm."],
      ["Nina", "Vous vous connaissez depuis longtemps ?", "Các bạn quen nhau lâu chưa?"],
      ["Bao", "Depuis l'école primaire ! On fait du foot ensemble le samedi.", "Từ hồi tiểu học! Thứ bảy bọn mình đá bóng cùng nhau."],
      ["Nina", "C'est génial d'avoir un ami comme ça.", "Có một người bạn như vậy thật tuyệt."],
    ]),
    meo(
      "« Un copain, une copine » vừa là « bạn », vừa có thể là « bạn trai, bạn gái ». « Mon copain » thường hiểu là bạn trai.",
      "« Mon amie » (bạn nữ) vẫn dùng « mon », không dùng « ma », vì « amie » bắt đầu bằng nguyên âm.",
    ),
  ],
  "a1-cd2-np-so-huu": [
    meo(
      "Tính từ sở hữu hợp với VẬT ĐƯỢC SỞ HỮU, không hợp với người sở hữu: « son père » (bố của anh ấy HOẶC của cô ấy), « sa mère » (mẹ của anh ấy HOẶC của cô ấy).",
      "Trước nguyên âm, dùng « mon, ton, son » cả với danh từ giống cái: « mon école », « son amie ».",
    ),
  ],
  "a1-cd2-np-mao-tu": [
    meo(
      "« Un, une, des » để giới thiệu cái mới; « le, la, les » cho cái đã biết hoặc nói chung: « J'ai un chat. Le chat est noir. » « J'aime les chats. »",
      "Sau « aimer, adorer, détester » luôn dùng « le, la, les »: « J'aime le chocolat », không nói « j'aime du chocolat ».",
    ),
  ],
  "a1-cd2-np-tinh-tu": [
    meo(
      "Học tính từ thì học luôn cả hai dạng: « beau, belle », « gentil, gentille », « blanc, blanche ».",
      "Số nhiều thường thêm -s và -s này câm: « grand » và « grands » đọc giống nhau.",
    ),
  ],
  "a1-cd2-np-vi-tri": [
    meo(
      "Phần lớn tính từ đứng SAU danh từ (màu sắc, quốc tịch, hình dáng): « un chat noir », « une voiture française ».",
      "Nhóm tính từ ngắn hay dùng đứng TRƯỚC: beau, joli, bon, mauvais, grand, petit, jeune, vieux, nouveau. Nhớ nhanh: đẹp, tốt xấu, to nhỏ, già trẻ.",
    ),
  ],
  "a1-cd2-np-cest": [
    meo(
      "Sau « c'est » là tên riêng hoặc mạo từ + danh từ: « C'est Marc », « C'est un homme calme ».",
      "Sau « il est, elle est » là tính từ hoặc nghề nghiệp không mạo từ: « Il est calme », « Elle est professeure ».",
    ),
  ],
};
