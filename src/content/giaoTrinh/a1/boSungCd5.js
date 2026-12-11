/* Bổ sung CĐ5 (11/12, chủ dự án): hội thoại mẫu + « Mẹo của Léon », cùng quy tắc với boSungCd1.js.
 * Bài « Khu phố quanh trường » chỉ có bản Junior nên hội thoại đặt ở trường trung học. */

const hoi = (tieuDe, luot) => ({ loai: "hoiThoai", tieuDe, luot: luot.map(([ai, fr, vi]) => ({ ai, fr, vi })) });
const meo = (...ds) => ({ loai: "luuY", tieuDe: "Mẹo của Léon", ds });

export const BO_SUNG_CD5 = {
  "a1-cd5-tv-noi-cong-cong": [
    hoi("Hội thoại mẫu: khu phố của bạn", [
      ["Pauline", "Tu habites où ?", "Bạn sống ở đâu?"],
      ["Nhi", "J'habite dans le centre-ville, près de la gare.", "Mình sống ở trung tâm thành phố, gần nhà ga."],
      ["Pauline", "C'est un quartier agréable ?", "Khu đó có dễ chịu không?"],
      ["Nhi", "Oui, il y a un grand parc, une bibliothèque et beaucoup de cafés.", "Có, có một công viên lớn, một thư viện và nhiều quán cà phê."],
      ["Pauline", "Il y a un cinéma ?", "Có rạp chiếu phim không?"],
      ["Nhi", "Non, mais il y a un théâtre à côté de la mairie.", "Không, nhưng có một nhà hát cạnh toà thị chính."],
    ]),
    meo(
      "Tả khu phố dùng « Il y a… »: « Il y a un parc », « Il n'y a pas de cinéma ».",
      "« La mairie » là toà thị chính (nơi làm giấy tờ), « l'office de tourisme » là văn phòng du lịch: hai nơi hay gặp trong bài Đọc.",
    ),
  ],
  "a1-cd5-tv-cua-hang": [
    hoi("Hội thoại mẫu: hỏi giờ mở cửa", [
      ["Mathis", "Pardon, madame, le supermarché est ouvert le dimanche ?", "Xin lỗi bà, siêu thị có mở cửa chủ nhật không ạ?"],
      ["La dame", "Oui, le dimanche matin, de neuf heures à midi.", "Có, sáng chủ nhật, từ chín giờ đến trưa."],
      ["Mathis", "Et la pharmacie ?", "Còn hiệu thuốc thì sao ạ?"],
      ["La dame", "Elle est fermée le dimanche. Mais il y a une pharmacie de garde près de la gare.", "Chủ nhật đóng cửa. Nhưng có một hiệu thuốc trực gần nhà ga."],
      ["Mathis", "Merci beaucoup, madame !", "Cảm ơn bà nhiều ạ!"],
    ]),
    meo(
      "Ở Pháp nhiều cửa hàng đóng cửa chủ nhật. « La pharmacie de garde » là hiệu thuốc trực vào ngày nghỉ và ban đêm.",
      "Đọc biển giờ mở cửa: « ouvert » (mở), « fermé » (đóng), « horaires » (giờ mở cửa).",
    ),
  ],
  "a1-cd5-tv-phuong-tien": [
    hoi("Hội thoại mẫu: bạn đi làm bằng gì?", [
      ["Romain", "Tu vas au travail comment ?", "Bạn đi làm bằng gì?"],
      ["Hương", "En métro. C'est rapide : quinze minutes.", "Bằng tàu điện ngầm. Nhanh lắm: mười lăm phút."],
      ["Romain", "Moi, je vais au bureau à vélo. C'est bon pour la santé !", "Mình đạp xe đi làm. Tốt cho sức khoẻ!"],
      ["Hương", "Et quand il pleut ?", "Thế lúc trời mưa thì sao?"],
      ["Romain", "Quand il pleut, je prends le bus.", "Lúc trời mưa thì mình đi xe buýt."],
    ]),
  ],
  "a1-cd5-tv-chi-duong": [
    hoi("Hội thoại mẫu: hỏi đường", [
      ["Phong", "Excusez-moi, madame. Pour aller à la poste, s'il vous plaît ?", "Xin lỗi chị. Cho tôi hỏi đường tới bưu điện ạ?"],
      ["La passante", "Alors, allez tout droit jusqu'au feu, puis tournez à gauche.", "Anh đi thẳng tới đèn giao thông, rồi rẽ trái."],
      ["Phong", "Tout droit, puis à gauche. C'est loin ?", "Đi thẳng, rồi rẽ trái. Có xa không ạ?"],
      ["La passante", "Non, c'est à cinq minutes à pied. La poste est en face de la banque.", "Không, đi bộ năm phút. Bưu điện đối diện ngân hàng."],
      ["Phong", "Merci beaucoup !", "Cảm ơn chị nhiều!"],
      ["La passante", "De rien. Bonne journée !", "Không có gì. Chúc anh một ngày tốt lành!"],
    ]),
    meo(
      "Hỏi đường lịch sự: « Excusez-moi, pour aller à…, s'il vous plaît ? » hoặc « Où est…, s'il vous plaît ? ».",
      "Nhắc lại lời chỉ đường (« Tout droit, puis à gauche ? ») để chắc mình hiểu đúng: người Pháp thấy rất bình thường.",
      "« À droite » (bên phải) và « tout droit » (đi thẳng) rất dễ nhầm khi nghe: chú ý chữ « tout ».",
    ),
  ],
  "a1-cd5-tv-ve-tau": [
    hoi("Hội thoại mẫu: mua vé tàu", [
      ["L'employé", "Bonjour, madame. Je vous écoute.", "Chào chị. Chị cần gì ạ?"],
      ["Anh", "Bonjour. Un billet pour Lyon, s'il vous plaît.", "Chào anh. Cho tôi một vé đi Lyon."],
      ["L'employé", "Un aller simple ou un aller-retour ?", "Vé một chiều hay khứ hồi ạ?"],
      ["Anh", "Un aller-retour. Départ samedi matin, retour dimanche soir.", "Khứ hồi. Đi sáng thứ bảy, về tối chủ nhật."],
      ["L'employé", "Le train de 8 h 15, ça va ? C'est quai numéro 3.", "Chuyến 8 giờ 15 được không ạ? Ở sân ga số 3."],
      ["Anh", "Parfait. C'est combien ?", "Được ạ. Bao nhiêu tiền?"],
      ["L'employé", "Soixante-quatre euros.", "Sáu mươi tư euro."],
    ]),
    meo(
      "« Un aller simple » là vé một chiều, « un aller-retour » là vé khứ hồi.",
      "Trong thông báo ở ga, nghe kỹ ba thông tin: giờ (« départ à… »), sân ga (« quai, voie ») và chậm giờ (« retard »).",
    ),
  ],
  "a1-cd5-tv-bien-bao": [
    hoi("Hội thoại mẫu: đọc biển báo", [
      ["Zoé", "On entre par ici ?", "Mình vào lối này à?"],
      ["Kiên", "Non, regarde, c'est écrit « SORTIE ». L'entrée est à droite.", "Không, nhìn kìa, ghi « LỐI RA ». Lối vào ở bên phải."],
      ["Zoé", "Ah oui ! Et la porte, je pousse ou je tire ?", "À đúng rồi! Thế cửa này đẩy hay kéo?"],
      ["Kiên", "« TIREZ ». Il faut tirer.", "Ghi « KÉO ». Phải kéo."],
      ["Zoé", "Et là, « INTERDIT DE FUMER ». Pas de problème, je ne fume pas !", "Còn kia, « CẤM HÚT THUỐC ». Không sao, mình không hút thuốc!"],
    ]),
    meo(
      "Biển báo thường dùng dạng mệnh lệnh lịch sự với « vous »: « Poussez », « Tirez », « Attendez ».",
      "« Interdit de… », « Défense de… » đều là CẤM: « Interdit de stationner » (cấm đỗ xe).",
    ),
  ],
  "a1-cd5-tv-quanh-truong": [
    hoi("Hội thoại mẫu: quanh trường", [
      ["Jade", "Tu manges où à midi ?", "Trưa bạn ăn ở đâu?"],
      ["Duy", "À la cantine du collège. Et après, on joue au foot dans la cour.", "Ở căng tin của trường. Xong thì bọn mình đá bóng ở sân trường."],
      ["Jade", "Il y a une bibliothèque, dans ton collège ?", "Trường bạn có thư viện không?"],
      ["Duy", "Oui, le CDI, au premier étage. Et le gymnase est à côté de la cour.", "Có, phòng CDI ở tầng một. Còn nhà thi đấu thì cạnh sân trường."],
      ["Jade", "Et après les cours, tu rentres en bus ?", "Thế tan học bạn về bằng xe buýt à?"],
      ["Duy", "Oui, l'arrêt de bus est juste devant le collège.", "Ừ, bến xe buýt ở ngay trước cổng trường."],
    ]),
    meo(
      "Ở trường Pháp, thư viện gọi là « le CDI » (centre de documentation et d'information).",
      "« Au premier étage » là tầng một tính từ tầng trệt, tức tầng hai theo cách đếm Việt Nam. Tầng trệt là « le rez-de-chaussée ».",
    ),
  ],
  "a1-cd5-np-gioi-tu": [
    meo(
      "Giới từ vị trí hay gặp: devant (trước), derrière (sau), à côté de (cạnh), en face de (đối diện), entre… et… (giữa… và…).",
      "« À côté de » + « le » thành « à côté du »: « à côté du parc ». Tương tự « en face du cinéma ».",
    ),
  ],
  "a1-cd5-np-au-du": [
    meo(
      "à + le = au, à + les = aux; de + le = du, de + les = des. « À la », « à l' », « de la », « de l' » giữ nguyên.",
      "Mẹo nhớ: chỉ « le » và « les » bị gộp, « la » và « l' » thì không bao giờ.",
    ),
  ],
  "a1-cd5-np-aller-venir": [
    meo(
      "« Aller à » là đi tới (« je vais à Paris »), « venir de » là đến từ (« je viens de Hanoï »).",
      "Tên nước giống cái dùng « en » và « de »: « en France », « de France »; giống đực dùng « au » và « du »: « au Canada », « du Canada ».",
    ),
  ],
  "a1-cd5-np-menh-lenh": [
    meo(
      "Mệnh lệnh không có chủ ngữ, chia như tu, nous, vous: « Prends », « Prenons », « Prenez ».",
      "Động từ -er bỏ « s » ở dạng tu: « tu tournes » thành « Tourne ! », « tu vas » thành « Va ! ».",
    ),
  ],
  "a1-cd5-np-il-y-a": [
    meo(
      "« Il y a » không đổi dù số ít hay số nhiều: « Il y a un café », « Il y a deux cafés ».",
      "Phủ định: « Il n'y a pas de… »; hỏi: « Est-ce qu'il y a… ? » hoặc « Il y a… ? ».",
    ),
  ],
};
