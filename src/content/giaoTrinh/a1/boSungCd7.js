/* Bổ sung CĐ7 (24/12): hội thoại mẫu + « Mẹo của Léon », cùng quy tắc với boSungCd1.js.
 * « Đăng ký câu lạc bộ, đặt chỗ » chỉ có bản tout public, « Câu lạc bộ ở trường và trại hè » chỉ có bản Junior. */

const hoi = (tieuDe, luot) => ({ loai: "hoiThoai", tieuDe, luot: luot.map(([ai, fr, vi]) => ({ ai, fr, vi })) });
const meo = (...ds) => ({ loai: "luuY", tieuDe: "Mẹo của Léon", ds });

export const BO_SUNG_CD7 = {
  "a1-cd7-tv-the-thao": [
    hoi("Hội thoại mẫu: bạn chơi môn gì?", [
      ["Adrien", "Tu fais du sport, Hà ?", "Bạn có chơi thể thao không, Hà?"],
      ["Hà", "Oui, je joue au badminton le mardi soir. Et toi ?", "Có, mình chơi cầu lông tối thứ ba. Còn bạn?"],
      ["Adrien", "Moi, je fais de la natation et du vélo.", "Mình thì bơi và đạp xe."],
      ["Hà", "Tu regardes le foot à la télé ?", "Bạn có xem bóng đá trên ti vi không?"],
      ["Adrien", "Oui ! Ce soir, il y a un match à 21 h.", "Có! Tối nay có trận lúc 21 giờ."],
    ]),
    meo(
      "Nhiều môn có tên gần giống tiếng Anh, nhưng vẫn cần mạo từ: « le tennis », « le basket », « le volley ».",
      "Trả lời câu hỏi về thể thao trong phần Nói thì thêm tần suất: « Je joue au badminton deux fois par semaine ».",
    ),
  ],
  "a1-cd7-tv-nghe-thuat": [
    hoi("Hội thoại mẫu: nhạc cụ nào?", [
      ["Solène", "C'est à toi, cette guitare ?", "Cây ghi-ta này của bạn à?"],
      ["Tùng", "Oui, je joue de la guitare depuis trois ans.", "Ừ, mình chơi ghi-ta được ba năm rồi."],
      ["Solène", "Génial ! Moi, je chante dans une chorale.", "Tuyệt! Mình thì hát trong một dàn hợp xướng."],
      ["Tùng", "Tu connais cette chanson ?", "Bạn biết bài này không?"],
      ["Solène", "Oui ! Joue, et moi, je chante !", "Biết! Bạn đàn đi, mình hát!"],
    ]),
    meo(
      "« Le dessin » là vẽ bằng bút chì, « la peinture » là vẽ bằng màu. « Le peintre » là hoạ sĩ.",
      "« La batterie » là bộ trống, nhưng cũng là pin điện thoại: « Je n'ai plus de batterie ! ».",
    ),
  ],
  "a1-cd7-tv-giai-tri": [
    hoi("Hội thoại mẫu: chủ nhật làm gì?", [
      ["Valentin", "Qu'est-ce que tu fais le dimanche ?", "Chủ nhật bạn làm gì?"],
      ["Mai", "Le matin, je me repose et je lis. Et toi ?", "Buổi sáng mình nghỉ và đọc sách. Còn bạn?"],
      ["Valentin", "Moi, je cuisine pour toute la famille.", "Mình nấu ăn cho cả nhà."],
      ["Mai", "Et l'après-midi ?", "Còn buổi chiều?"],
      ["Valentin", "On se promène ou on va au cinéma.", "Cả nhà đi dạo hoặc đi xem phim."],
    ]),
    meo(
      "« Regarder » dùng cho màn hình và cảnh vật (regarder la télé), « visiter » dùng cho nơi chốn (visiter un musée). Đến thăm một người thì nói « aller voir » : « Je vais voir ma grand-mère ».",
      "Học cả cụm, không học từng từ: « faire un pique-nique », « aller à un concert », « sortir avec des amis ».",
    ),
  ],
  "a1-cd7-tv-so-thich": [
    hoi("Hội thoại mẫu: xem gì tối nay?", [
      ["Océane", "On regarde un film ? Tu aimes les films d'horreur ?", "Mình xem phim nhé? Bạn thích phim kinh dị không?"],
      ["Kiên", "Ah non, je déteste ça !", "Không đâu, mình ghét lắm!"],
      ["Océane", "Et les films drôles ?", "Còn phim hài?"],
      ["Kiên", "Oui, j'adore ! C'est amusant.", "Có, mình mê luôn! Vui mà."],
      ["Océane", "Parfait, moi aussi !", "Tuyệt, mình cũng vậy!"],
    ]),
    meo(
      "« J'aime bien » NHẸ hơn « j'aime »: nói với một người « je t'aime bien » là quý mến như bạn, « je t'aime » là yêu.",
      "Muốn bài viết hay hơn, luôn thêm lý do: « J'adore la natation parce que c'est amusant ».",
    ),
  ],
  "a1-cd7-tv-thoi-tiet": [
    hoi("Hội thoại mẫu: gọi điện từ hai thành phố", [
      ["Mamie", "Allô, mon chéri ! Quel temps fait-il à Hanoï ?", "A lô, cháu yêu! Trời Hà Nội thế nào?"],
      ["Nicolas", "Il fait très chaud, 36 degrés ! Et à Lille ?", "Nóng lắm bà ơi, 36 độ! Còn ở Lille ạ?"],
      ["Mamie", "Oh, ici, il pleut et il y a du vent.", "Ôi, ở đây mưa và có gió."],
      ["Nicolas", "Tu ne sors pas, alors ?", "Vậy bà không ra ngoài ạ?"],
      ["Mamie", "Si ! Avec mon grand parapluie !", "Có chứ! Với cái ô to của bà!"],
    ]),
    meo(
      "Người Pháp hay mở đầu câu chuyện bằng thời tiết: « Il fait beau aujourd'hui, non ? ».",
      "« Le temps » vừa là thời tiết vừa là thời gian: « Quel temps fait-il ? » hỏi thời tiết, « Tu as le temps ? » hỏi có thời gian không.",
    ),
  ],
  "a1-cd7-tv-mua": [
    hoi("Hội thoại mẫu: mùa nào thích nhất?", [
      ["Margaux", "Quelle est ta saison préférée ?", "Bạn thích mùa nào nhất?"],
      ["Hiếu", "L'automne. À Hanoï, il fait frais et c'est très joli.", "Mùa thu. Ở Hà Nội trời mát và rất đẹp."],
      ["Margaux", "Moi, je préfère l'hiver : j'adore la neige !", "Mình thích mùa đông hơn: mình mê tuyết!"],
      ["Hiếu", "Chez moi, il ne neige jamais.", "Chỗ mình không bao giờ có tuyết."],
      ["Margaux", "Alors, viens dans les Alpes en février !", "Vậy thì tháng hai đến dãy Alpes đi!"],
    ]),
    meo(
      "Nhớ « au printemps »: mùa xuân là mùa duy nhất bắt đầu bằng phụ âm, nên là mùa duy nhất dùng « au ».",
      "Phát âm: « août » đọc là « ut » (âm [u]), chữ a không đọc.",
    ),
  ],
  "a1-cd7-tv-dang-ky": [
    hoi("Hội thoại mẫu: đặt vé qua điện thoại", [
      ["L'employé", "Théâtre du Parc, bonjour !", "Nhà hát Parc xin nghe!"],
      ["Loan", "Bonjour. Je voudrais réserver deux places pour samedi soir.", "Xin chào. Tôi muốn đặt hai chỗ cho tối thứ bảy."],
      ["L'employé", "Désolé, samedi, c'est complet. Dimanche à 17 h, ça va ?", "Rất tiếc, thứ bảy hết chỗ rồi. Chủ nhật lúc 17 giờ được không ạ?"],
      ["Loan", "Oui, très bien. Il y a un tarif réduit pour les étudiants ?", "Vâng, được ạ. Có giá ưu đãi cho sinh viên không?"],
      ["L'employé", "Oui, 9 euros la place.", "Có, 9 euro một chỗ."],
    ]),
    meo(
      "« S'inscrire à » + lớp học, câu lạc bộ; « réserver » + chỗ, vé, bàn ăn.",
      "« L'entrée libre » hoặc « l'entrée gratuite » trên áp phích nghĩa là vào cửa không mất tiền.",
    ),
  ],
  "a1-cd7-tv-cau-lac-bo": [
    hoi("Hội thoại mẫu: trại hè thế nào?", [
      ["Papa", "Alors, la colo, c'est comment ?", "Sao rồi, trại hè thế nào con?"],
      ["Lucie", "C'est super ! On dort sous une tente.", "Tuyệt lắm ạ! Bọn con ngủ trong lều."],
      ["Papa", "Et qu'est-ce que vous faites ?", "Thế các con làm gì?"],
      ["Lucie", "Demain, il y a un tournoi de volley !", "Mai có giải bóng chuyền ạ!"],
      ["Papa", "Bravo ! Amuse-toi bien !", "Giỏi quá! Chơi vui nhé!"],
    ]),
    meo(
      "« La colo » là cách nói tắt của « la colonie de vacances ». Đề Junior hay có thư, bưu thiếp gửi từ trại hè.",
      "« Gagner » là thắng: « On gagne 3 à 1 ». Đọc tỉ số thì nói « à » ở giữa.",
    ),
  ],
  "a1-cd7-np-jouer-faire": [
    meo("Thử hỏi « Môn này có trận đấu không? ». Có thì dùng được cả « jouer à » lẫn « faire de ». Không thì chỉ dùng « faire de »."),
  ],
  "a1-cd7-np-aimer": [
    meo("« J'aime le chocolat » (thích nói chung) nhưng « Je mange du chocolat » (ăn một ít): cùng một danh từ, mạo từ đổi theo động từ."),
  ],
  "a1-cd7-np-thoi-tiet": [
    meo("Mỗi sáng nhìn ra cửa sổ, nói một câu với « il fait », một câu với « il y a ». Một tuần là quen."),
  ],
  "a1-cd7-np-cau-hoi": [
    meo("Tập với đồ vật quanh mình: nhìn cái điện thoại, đặt ngay một câu « Quel est votre... ? », nhìn cửa sổ, đặt câu « Quel temps... ? »."),
  ],
};
