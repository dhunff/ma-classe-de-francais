/* Bổ sung CĐ9 (24/12): hội thoại mẫu + « Mẹo của Léon », cùng quy tắc với boSungCd1.js.
 * « Công việc sắp tới » chỉ có bản tout public, « Trường học, chuyến đi của lớp » chỉ có bản Junior. */

const hoi = (tieuDe, luot) => ({ loai: "hoiThoai", tieuDe, luot: luot.map(([ai, fr, vi]) => ({ ai, fr, vi })) });
const meo = (...ds) => ({ loai: "luuY", tieuDe: "Mẹo của Léon", ds });

export const BO_SUNG_CD9 = {
  "a1-cd9-tv-thoi-gian": [
    hoi("Hội thoại mẫu: hôm nay là ngày mấy?", [
      ["Mamie", "On est quel jour aujourd'hui ?", "Hôm nay là thứ mấy nhỉ?"],
      ["Lucas", "Mardi, mamie.", "Thứ ba bà ạ."],
      ["Mamie", "Alors, mon rendez-vous chez le dentiste, c'est demain !", "Vậy lịch hẹn nha sĩ của bà là ngày mai!"],
      ["Lucas", "Non, regarde le calendrier : c'est la semaine prochaine.", "Không, bà xem lịch này: tuần sau cơ."],
      ["Mamie", "Ouf ! Tant mieux.", "Phù! May quá."],
    ]),
    meo(
      "Mỗi tối, nói ba câu ngắn: « Hier... », « Aujourd'hui... », « Demain... ». Chỉ một phút là nhớ các mốc thời gian.",
      "Ngày tháng tiếng Pháp viết ngày trước, tháng sau: 05/06 là ngày 5 tháng 6, giống tiếng Việt.",
    ),
  ],
  "a1-cd9-tv-le-hoi": [
    hoi("Hội thoại mẫu: lời mời", [
      ["Emma", "Tu es libre le 31 décembre ?", "Ngày 31 tháng 12 bạn rảnh không?"],
      ["Quân", "Oui, pourquoi ?", "Rảnh, sao thế?"],
      ["Emma", "On fête le Nouvel An chez moi. Il y a un feu d'artifice dans le parc !", "Bọn mình đón Năm mới ở nhà mình. Trong công viên có pháo hoa đấy!"],
      ["Quân", "Génial ! J'apporte un gâteau ?", "Tuyệt! Mình mang bánh ngọt nhé?"],
      ["Emma", "Bonne idée ! À 20 h, ça va ?", "Ý hay đấy! 20 giờ được không?"],
    ]),
    meo(
      "« Le gâteau » là bánh, « le cadeau » là quà: nghe âm đầu, [g] hay [k]. Đề Nghe rất thích cặp này.",
      "Khi được mời đến nhà người Pháp, người ta thường mang theo chút quà: hoa, bánh ngọt hoặc sô cô la.",
    ),
  ],
  "a1-cd9-tv-ky-nghi": [
    hoi("Hội thoại mẫu: biển hay núi?", [
      ["Sabine", "Cet été, on va à la mer ou à la montagne ?", "Hè này mình đi biển hay lên núi?"],
      ["Marc", "À la montagne ! Il fait trop chaud à la mer.", "Lên núi! Ở biển nóng quá."],
      ["Sabine", "Mais les enfants veulent nager.", "Nhưng bọn trẻ muốn bơi."],
      ["Marc", "Il y a un lac près du camping.", "Gần khu cắm trại có hồ mà."],
      ["Sabine", "D'accord. Je réserve pour une semaine.", "Đồng ý. Để em đặt chỗ một tuần."],
    ]),
    meo(
      "« Les vacances » luôn có s: « Bonnes vacances ! », « des vacances à la mer ».",
      "Trong đề Đọc về du lịch, tìm ngay ba con số: ngày đi, ngày về, giá tiền. Câu hỏi hầu như luôn hỏi tới.",
    ),
  ],
  "a1-cd9-tv-hanh-ly": [
    hoi("Hội thoại mẫu: trước giờ ra sân bay", [
      ["Trung", "Tu as les billets d'avion ?", "Em có vé máy bay chưa?"],
      ["Aurélie", "Oui, dans mon sac à dos.", "Có rồi, trong ba lô của em."],
      ["Trung", "Et les passeports ?", "Còn hộ chiếu?"],
      ["Aurélie", "Les passeports ? C'est toi qui les as !", "Hộ chiếu á? Anh giữ mà!"],
      ["Trung", "Ah oui, ils sont dans ma poche.", "À ừ, trong túi áo anh đây."],
    ]),
    meo(
      "« La carte » có nhiều nghĩa: bản đồ, tấm thẻ, thực đơn. Nhìn câu xung quanh để chọn nghĩa.",
      "Lần tới xếp va li, đọc to tên từng món khi bỏ vào: « la serviette, le chargeur... ».",
    ),
  ],
  "a1-cd9-tv-hoat-dong": [
    hoi("Hội thoại mẫu: ở quầy du lịch", [
      ["Mme Nhung", "Bonjour, qu'est-ce qu'on peut visiter ici ?", "Xin chào, ở đây có thể tham quan gì ạ?"],
      ["L'employé", "Le château, et il y a une excursion en bateau à 14 h.", "Lâu đài, và lúc 14 giờ có chuyến đi chơi bằng thuyền."],
      ["Mme Nhung", "Et pour goûter les spécialités ?", "Còn muốn nếm đặc sản thì sao?"],
      ["L'employé", "Allez au marché, c'est le matin.", "Chị ra chợ nhé, chợ họp buổi sáng."],
      ["Mme Nhung", "Merci ! Je prends aussi trois cartes postales.", "Cảm ơn! Tôi lấy thêm ba tấm bưu thiếp."],
    ]),
    meo(
      "Thăm nơi chốn: « visiter ». Thăm người: « rendre visite à ». Nói « je visite ma grand-mère » nghe rất lạ!",
      "Muốn hỏi thông tin ở thành phố lạ, tìm « l'office de tourisme », biển chữ « i ».",
    ),
  ],
  "a1-cd9-tv-du-dinh": [
    hoi("Hội thoại mẫu: chúc bạn thi tốt", [
      ["Yanis", "Tu es stressée ?", "Bạn lo à?"],
      ["Hoà", "Oui, je passe mon examen de français demain.", "Ừ, mai mình thi tiếng Pháp."],
      ["Yanis", "Tu travailles beaucoup, tu vas réussir !", "Bạn học chăm thế, bạn sẽ đỗ thôi!"],
      ["Hoà", "Merci ! Après, je voudrais étudier à l'étranger.", "Cảm ơn! Sau đó mình muốn đi du học."],
      ["Yanis", "Quel beau projet ! Bonne chance !", "Dự định hay quá! Chúc may mắn!"],
    ]),
    meo(
      "« Passer un examen » là đi thi, KHÔNG phải là đỗ. « Réussir un examen » mới là đỗ. Bẫy kinh điển!",
      "Chuẩn bị sẵn hai dự định của mình bằng tiếng Pháp: dùng được cả khi Nói lẫn khi Viết.",
    ),
  ],
  "a1-cd9-tv-cong-viec": [
    hoi("Hội thoại mẫu: dời cuộc hẹn", [
      ["Mme Garnier", "Allô, monsieur Lâm ? Je dois annuler notre rendez-vous de demain.", "A lô, anh Lâm à? Tôi phải huỷ cuộc hẹn ngày mai."],
      ["Lâm", "Pas de problème. On peut le reporter à vendredi ?", "Không sao. Mình dời sang thứ sáu được không?"],
      ["Mme Garnier", "Vendredi, je suis en déplacement. Lundi, vous êtes libre ?", "Thứ sáu tôi đi công tác. Thứ hai anh rảnh không?"],
      ["Lâm", "Oui, lundi à 14 h, après la réunion.", "Rảnh, thứ hai lúc 14 giờ, sau cuộc họp."],
      ["Mme Garnier", "Parfait, je le note dans mon agenda.", "Tốt quá, tôi ghi vào sổ lịch."],
    ]),
    meo(
      "« Un agenda » trong tiếng Pháp là cuốn sổ lịch, không phải chương trình họp như « agenda » tiếng Anh.",
      "« Libre » là rảnh, « gratuit » là miễn phí. Tiếng Anh gộp chung thành « free », tiếng Pháp thì không.",
    ),
  ],
  "a1-cd9-tv-truong-hoc": [
    hoi("Hội thoại mẫu: chuyến đi của lớp", [
      ["Zoé", "Tu viens au voyage scolaire ?", "Bạn có đi chuyến của trường không?"],
      ["Khôi", "Oui ! Ma mère va signer l'autorisation ce soir.", "Có! Tối nay mẹ mình sẽ ký giấy cho phép."],
      ["Zoé", "Super ! On se met à côté dans le car ?", "Hay quá! Lên xe mình ngồi cạnh nhau nhé?"],
      ["Khôi", "D'accord. Mais avant, il y a le contrôle de maths...", "Ừ. Nhưng trước đó còn bài kiểm tra toán..."],
      ["Zoé", "Oh non, c'est demain !", "Ôi không, ngày mai rồi!"],
    ]),
    meo(
      "« Le car » là xe khách đi xa, « le bus » là xe buýt trong thành phố. « Car » tiếng Anh lại là « la voiture ».",
      "Điểm số ở Pháp thường tính trên 20: 15 trên 20 đã là điểm rất tốt.",
    ),
  ],
  "a1-cd9-np-futur-proche": [
    meo("Quên cách chia một động từ khó? Dùng futur proche: chỉ cần chia « aller », động từ kia giữ nguyên mẫu."),
  ],
  "a1-cd9-np-thoi-gian": [
    meo("Vẽ một đường thẳng, chấm « maintenant » ở giữa: « il y a » nằm bên trái, « dans » nằm bên phải."),
  ],
  "a1-cd9-np-passe-avoir": [
    meo("Học phân từ theo cụm có nghĩa: « j'ai pris le bus », « j'ai vu un film », « j'ai fait du sport ». Dễ nhớ hơn học từng chữ."),
  ],
  "a1-cd9-np-passe-etre": [
    meo("Tưởng tượng một ngôi nhà: đến, vào, lên, ở lại, ngã, xuống, ra, đi. Các động từ quanh ngôi nhà ấy dùng « être »."),
  ],
  "a1-cd9-np-mong-muon": [
    meo("Trong phần Nói, câu « Plus tard, je voudrais... parce que... » trả lời được rất nhiều câu hỏi về bản thân."),
  ],
};
