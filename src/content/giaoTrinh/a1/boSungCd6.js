/* Bổ sung CĐ6 (24/12): hội thoại mẫu + « Mẹo của Léon », cùng quy tắc với boSungCd1.js.
 * « Thuê nhà » chỉ có bản tout public, « Phòng ngủ của tôi » chỉ có bản Junior. */

const hoi = (tieuDe, luot) => ({ loai: "hoiThoai", tieuDe, luot: luot.map(([ai, fr, vi]) => ({ ai, fr, vi })) });
const meo = (...ds) => ({ loai: "luuY", tieuDe: "Mẹo của Léon", ds });

export const BO_SUNG_CD6 = {
  "a1-cd6-tv-nha-o": [
    hoi("Hội thoại mẫu: nhà riêng hay căn hộ?", [
      ["Clément", "Tu habites dans une maison ?", "Bạn ở nhà riêng à?"],
      ["Trang", "Non, j'habite dans un appartement, au sixième étage.", "Không, mình ở căn hộ, tầng sáu."],
      ["Clément", "Il y a un ascenseur dans l'immeuble ?", "Toà nhà có thang máy không?"],
      ["Trang", "Oui, heureusement ! Et toi, tu habites où ?", "Có, may quá! Còn bạn ở đâu?"],
      ["Clément", "Dans une petite maison avec un jardin.", "Trong một ngôi nhà nhỏ có vườn."],
    ]),
    meo(
      "Nói mình ở loại nhà nào: « J'habite dans une maison », « J'habite dans un appartement ». Luôn có « dans ».",
      "« Le premier étage » ở Pháp là tầng ngay TRÊN tầng trệt: đọc rao vặt nhớ cộng thêm một tầng so với cách gọi ở miền Bắc.",
    ),
  ],
  "a1-cd6-tv-phong": [
    hoi("Hội thoại mẫu: dẫn bạn đi xem nhà", [
      ["Élodie", "Entre ! Ici, c'est le salon, et la cuisine est à droite.", "Vào đi! Đây là phòng khách, còn bếp ở bên phải."],
      ["Phúc", "C'est joli ! Où sont les toilettes, s'il te plaît ?", "Đẹp quá! Nhà vệ sinh ở đâu vậy bạn?"],
      ["Élodie", "Au fond du couloir, à côté de la salle de bains.", "Ở cuối hành lang, cạnh phòng tắm."],
      ["Phúc", "Et cette pièce, c'est ta chambre ?", "Còn phòng này là phòng ngủ của bạn à?"],
      ["Élodie", "Non, c'est le bureau de ma mère.", "Không, đó là phòng làm việc của mẹ mình."],
    ]),
    meo(
      "Hỏi nhà vệ sinh luôn dùng số nhiều: « Où sont les toilettes ? ».",
      "Ở nhiều nhà Pháp, « les toilettes » và « la salle de bains » là hai phòng riêng. Hỏi « la salle de bains » thì có thể được chỉ tới phòng chỉ có vòi sen!",
    ),
  ],
  "a1-cd6-tv-do-dac": [
    hoi("Hội thoại mẫu: mua đồ cho phòng khách", [
      ["Yanis", "Il manque quoi dans le salon ?", "Phòng khách còn thiếu gì nhỉ?"],
      ["Thảo", "Une table basse et une lampe.", "Một cái bàn thấp và một cái đèn."],
      ["Yanis", "On a déjà un canapé et deux fauteuils.", "Mình có sofa và hai ghế bành rồi."],
      ["Thảo", "Oui, et je voudrais aussi un tapis sous la table.", "Ừ, em còn muốn một tấm thảm dưới bàn nữa."],
      ["Yanis", "D'accord, on va au magasin samedi.", "Được, thứ bảy mình đi cửa hàng nhé."],
    ]),
    meo(
      "Học đồ đạc theo từng phòng, và dán giấy nhớ tên tiếng Pháp (có mạo từ) lên đồ vật thật trong nhà.",
      "« Le bureau » có hai nghĩa: bàn làm việc và phòng làm việc. « La bibliothèque » cũng vậy: tủ sách và thư viện.",
    ),
  ],
  "a1-cd6-tv-bep": [
    hoi("Hội thoại mẫu: dọn bàn ăn", [
      ["Papa", "On mange ! Tu mets la table, Camille ?", "Ăn cơm thôi! Con dọn bàn nhé, Camille?"],
      ["Camille", "Oui ! Où sont les verres ?", "Vâng! Cốc ở đâu ạ?"],
      ["Papa", "Dans le placard, au-dessus de l'évier.", "Trong tủ, phía trên bồn rửa."],
      ["Camille", "Et les fourchettes ?", "Còn nĩa ạ?"],
      ["Papa", "Dans le tiroir, avec les couteaux et les cuillères.", "Trong ngăn kéo, cùng với dao và thìa."],
    ]),
    meo(
      "« Mettre la table » là dọn bàn ăn (bày đĩa, cốc, dao, nĩa), không phải « đặt cái bàn ».",
      "« L'évier » ở bếp, « le lavabo » ở phòng tắm: tiếng Việt đều là bồn rửa, tiếng Pháp là hai từ.",
    ),
  ],
  "a1-cd6-tv-mau-sac": [
    hoi("Hội thoại mẫu: chọn màu sơn", [
      ["Inès", "De quelle couleur est ta chambre ?", "Phòng của bạn màu gì?"],
      ["Quân", "Elle est grise. C'est un peu triste.", "Màu xám. Hơi buồn."],
      ["Inès", "Tu aimes quelle couleur ?", "Bạn thích màu gì?"],
      ["Quân", "Le bleu clair et le vert.", "Xanh dương nhạt và xanh lá."],
      ["Inès", "Alors, un mur bleu clair et des rideaux verts !", "Vậy thì một bức tường xanh nhạt và rèm xanh lá!"],
    ]),
    meo(
      "Tên màu là giống đực khi nói mình thích màu nào: « J'aime le bleu », « le rouge », « le noir ».",
      "Tiếng Việt gọi « xanh » cho cả hai, tiếng Pháp phân biệt: « bleu » (xanh dương) và « vert » (xanh lá).",
    ),
  ],
  "a1-cd6-tv-mieu-ta": [
    hoi("Hội thoại mẫu: nhà mới thế nào?", [
      ["Mathilde", "Alors, ton nouvel appartement, il est comment ?", "Sao, căn hộ mới của bạn thế nào?"],
      ["Đức", "Il est petit, mais très clair.", "Nhỏ nhưng rất sáng."],
      ["Mathilde", "Et le quartier est calme ?", "Khu đó có yên tĩnh không?"],
      ["Đức", "Non, il est un peu bruyant. Mais la cuisine est neuve !", "Không, hơi ồn. Nhưng bếp mới tinh!"],
      ["Mathilde", "Super ! Je viens voir ça quand ?", "Tuyệt! Khi nào mình qua xem được?"],
    ]),
    meo(
      "Hỏi « nhà thế nào? »: « Il est comment ? » (l'appartement), « Elle est comment ? » (la maison).",
      "Khen trước rồi chê nhẹ bằng « mais »: « Il est petit, mais très clair ». Câu có « mais » cũng giúp bài viết mạch lạc hơn.",
    ),
  ],
  "a1-cd6-tv-thue-nha": [
    hoi("Hội thoại mẫu: ở công ty môi giới", [
      ["L'agent", "Bonjour, madame. Vous cherchez un appartement ?", "Chào chị. Chị tìm căn hộ ạ?"],
      ["Vân", "Oui, un studio meublé, près de l'université.", "Vâng, một căn studio có đồ đạc, gần trường đại học."],
      ["L'agent", "Quel est votre budget ?", "Ngân sách của chị là bao nhiêu ạ?"],
      ["Vân", "500 euros par mois, charges comprises.", "500 euro một tháng, gồm cả phí dịch vụ."],
      ["L'agent", "J'ai un studio à 480 euros, libre le 1er octobre.", "Tôi có một căn studio 480 euro, trống từ ngày 1 tháng 10."],
      ["Vân", "Parfait ! Je peux visiter demain ?", "Tuyệt quá! Ngày mai tôi đến xem được không ạ?"],
    ]),
    meo(
      "« Louer » dùng cho cả người thuê lẫn người cho thuê: « Je loue un studio ». « À louer » trên biển nghĩa là cho thuê.",
      "Luôn hỏi « Les charges sont comprises ? »: có khi phải trả thêm vài chục euro mỗi tháng.",
    ),
  ],
  "a1-cd6-tv-phong-ngu": [
    hoi("Hội thoại mẫu: dọn phòng đi con!", [
      ["Maman", "Hugo, ta chambre est en désordre !", "Hugo, phòng con bừa bộn quá!"],
      ["Hugo", "Mais non, maman, tout est à sa place.", "Đâu có mẹ, mọi thứ đúng chỗ mà."],
      ["Maman", "Ah oui ? Et ce pull sous le lit ?", "Thế à? Còn cái áo len dưới gầm giường kia?"],
      ["Hugo", "Euh... D'accord, je range ma chambre.", "Ờ... Được rồi, con dọn phòng."],
      ["Maman", "Et tu fais ton lit, s'il te plaît !", "Và dọn cả giường nữa nhé!"],
    ]),
    meo(
      "« Ranger sa chambre » là dọn cho gọn, « faire son lit » là dọn giường: hai việc nhà hay gặp trong đề Junior.",
      "Tả phòng mình trong tin nhắn: một đồ đạc + vị trí + một màu. Ví dụ: « Mon bureau blanc est devant la fenêtre ».",
    ),
  ],
  "a1-cd6-tv-lop-hoc": [
    hoi("Hội thoại mẫu: mượn đồ", [
      ["Maëlle", "Tu as une gomme, s'il te plaît ?", "Bạn có cục tẩy không?"],
      ["Bảo", "Oui, elle est dans ma trousse. Tiens !", "Có, trong hộp bút của mình. Đây!"],
      ["Maëlle", "Merci ! Et un stylo rouge ?", "Cảm ơn! Còn bút đỏ?"],
      ["Bảo", "Non, désolé, je n'ai pas de stylo rouge.", "Không, xin lỗi, mình không có bút đỏ."],
      ["Maëlle", "Pas grave, j'écris avec un feutre.", "Không sao, mình viết bằng bút dạ."],
    ]),
    meo(
      "Mượn đồ: « Tu as un stylo, s'il te plaît ? ». Đưa cho bạn thì nói « Tiens ! », với người lớn « Tenez ! ».",
      "« Le tableau » là cái bảng trong lớp, nhưng ở nhà lại là bức tranh treo tường.",
    ),
  ],
  "a1-cd6-np-gioi-tu": [
    meo("Tập với một đồ vật thật: đặt cây bút lên bàn, dưới ghế, trong túi, mỗi lần nói một câu « Le stylo est sur la table »."),
  ],
  "a1-cd6-np-mau-sac": [
    meo("Nhìn danh từ trước, màu sau: « la porte » là giống cái, nên « blanche ». Sai hợp giống màu là lỗi hay gặp trong bài Viết."),
  ],
  "a1-cd6-np-chi-dinh": [
    meo("Không chắc dùng « cet » hay « cette »? Thử với « un » và « une »: « un immeuble » thì « cet immeuble », « une armoire » thì « cette armoire »."),
  ],
};
