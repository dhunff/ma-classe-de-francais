/* Bổ sung CĐ1 (11/12, chủ dự án: « soạn thêm hội thoại mẫu và mẹo cho từng bài »): hội thoại mẫu cho các
 * bài TỪ VỰNG (bài ngữ pháp đã có văn bản dẫn nhập) và « Mẹo của Léon » (khối luuY) cho bài chưa có ghi nhớ.
 * Nối vào CUỐI khối của bài ở index.js; màn rộng dựng ở cột phải « Góc ngữ cảnh ».
 * Quy tắc nội dung: không gạch dài, tiếng Pháp mức A1, bối cảnh dùng được cho cả tout public lẫn Junior
 * (bài trường lớp chỉ có bản Junior). */

const hoi = (tieuDe, luot, them = {}) => ({ loai: "hoiThoai", tieuDe, luot: luot.map(([ai, fr, vi]) => ({ ai, fr, vi })), ...them });
const meo = (...ds) => ({ loai: "luuY", tieuDe: "Mẹo của Léon", ds });

export const BO_SUNG_CD1 = {
  "a1-cd1-tv-chao-hoi": [
    hoi("Hội thoại mẫu: gặp nhau buổi sáng", [
      ["Madame Durand", "Bonjour, Minh ! Comment allez-vous ?", "Chào Minh! Anh có khỏe không?"],
      ["Minh", "Très bien, merci, madame. Et vous ?", "Rất khỏe, cảm ơn bà. Còn bà?"],
      ["Madame Durand", "Ça va bien, merci.", "Tôi khỏe, cảm ơn."],
      ["Léa", "Salut, Minh ! Ça va ?", "Chào Minh! Khỏe không?"],
      ["Minh", "Salut, Léa ! Pas mal, et toi ?", "Chào Léa! Không tệ, còn bạn?"],
      ["Léa", "Ça va ! Bon, j'y vais. À demain !", "Khỏe! Thôi, mình đi đây. Mai gặp nhé!"],
      ["Minh", "À demain ! Bonne journée !", "Mai gặp! Chúc một ngày tốt lành!"],
    ]),
    meo(
      "Ở Pháp, vào cửa hàng, thang máy hay phòng chờ thì nói « Bonjour » trước, rồi mới hỏi điều mình cần.",
      "Với người lạ, người lớn tuổi và giám khảo: « Bonjour, madame / monsieur » và « Comment allez-vous ? ». « Salut », « Ça va ? » chỉ dùng với bạn bè, người thân.",
      "« Bonne nuit » chỉ nói trước khi đi ngủ, không dùng để chào khi gặp nhau buổi tối: lúc đó nói « Bonsoir ».",
    ),
  ],
  "a1-cd1-tv-lich-su": [
    hoi("Hội thoại mẫu: hỏi đường lịch sự", [
      ["Lan", "Excusez-moi, monsieur. La bibliothèque, s'il vous plaît ?", "Xin lỗi ông. Làm ơn cho hỏi thư viện ở đâu ạ?"],
      ["Le monsieur", "C'est là, à droite.", "Ở kia, bên phải."],
      ["Lan", "Pardon ? Vous pouvez répéter, s'il vous plaît ?", "Xin lỗi? Ông có thể nhắc lại được không ạ?"],
      ["Le monsieur", "À droite, madame. Juste là.", "Bên phải, chị ạ. Ngay kia."],
      ["Lan", "Merci beaucoup, monsieur !", "Cảm ơn ông nhiều!"],
      ["Le monsieur", "Je vous en prie. Bonne journée !", "Không có gì. Chúc chị một ngày tốt lành!"],
    ]),
  ],
  "a1-cd1-tv-chu-cai": [
    hoi("Hội thoại mẫu: đánh vần tên ở quầy", [
      ["La secrétaire", "Bonjour. Votre nom, s'il vous plaît ?", "Chào anh. Xin cho biết họ của anh?"],
      ["Huy", "Nguyen.", "Nguyễn."],
      ["La secrétaire", "Vous pouvez épeler, s'il vous plaît ?", "Anh đánh vần được không ạ?"],
      ["Huy", "Oui : N, G, U, Y, E, N.", "Vâng: N, G, U, Y, E, N."],
      ["La secrétaire", "Merci. Et votre prénom ?", "Cảm ơn. Còn tên của anh?"],
      ["Huy", "Huy : H, U, Y.", "Huy: H, U, Y."],
      ["La secrétaire", "Parfait, merci !", "Được rồi, cảm ơn anh!"],
    ]),
    meo(
      "Người Việt hay nhầm E (đọc « ơ ») với I (đọc « i »), và G (« giê ») với J (« gi »). Tập đánh vần họ tên mình thật trơn trước ngày thi.",
      "Đánh vần chữ có dấu thì nói cả dấu: « E accent aigu » (é). Hai chữ giống nhau liền nhau thì nói « deux L », « deux N ».",
    ),
  ],
  "a1-cd1-tv-so": [
    hoi("Hội thoại mẫu: cho số điện thoại", [
      ["Chloé", "Tu as un portable ?", "Bạn có điện thoại di động không?"],
      ["Bao", "Oui. C'est le 06 12 45 33 21.", "Có. Số là 06 12 45 33 21."],
      ["Chloé", "Pardon, zéro six, douze, quarante-cinq… et après ?", "Xin lỗi, không sáu, mười hai, bốn mươi lăm… rồi sao nữa?"],
      ["Bao", "Trente-trois, vingt et un.", "Ba mươi ba, hai mươi mốt."],
      ["Chloé", "Merci ! Et tu as quel âge ?", "Cảm ơn! Thế bạn bao nhiêu tuổi?"],
      ["Bao", "J'ai dix-sept ans. Et toi ?", "Mình mười bảy tuổi. Còn bạn?"],
      ["Chloé", "Moi, j'ai seize ans.", "Mình mười sáu tuổi."],
    ]),
  ],
  "a1-cd1-tv-quoc-gia": [
    hoi("Hội thoại mẫu: làm quen ở lớp tiếng", [
      ["Marco", "Salut ! Je m'appelle Marco. Je suis italien.", "Chào! Mình tên Marco. Mình là người Ý."],
      ["Thu", "Salut, Marco ! Moi, c'est Thu. Je suis vietnamienne.", "Chào Marco! Mình là Thu. Mình là người Việt Nam."],
      ["Marco", "Tu parles quelles langues ?", "Bạn nói những thứ tiếng nào?"],
      ["Thu", "Je parle vietnamien, anglais et un peu français. Et toi ?", "Mình nói tiếng Việt, tiếng Anh và một chút tiếng Pháp. Còn bạn?"],
      ["Marco", "Je parle italien et espagnol. J'habite en France maintenant.", "Mình nói tiếng Ý và tiếng Tây Ban Nha. Bây giờ mình sống ở Pháp."],
      ["Thu", "Moi aussi ! J'habite à Lyon.", "Mình cũng vậy! Mình sống ở Lyon."],
    ]),
  ],
  "a1-cd1-tv-nghe-nghiep": [
    hoi("Hội thoại mẫu: bạn làm nghề gì?", [
      ["Paul", "Qu'est-ce que vous faites dans la vie ?", "Anh làm nghề gì?"],
      ["Nam", "Je suis informaticien. Je travaille dans une banque.", "Tôi làm tin học. Tôi làm việc ở một ngân hàng."],
      ["Paul", "Et votre femme ?", "Còn vợ anh?"],
      ["Nam", "Elle est infirmière. Elle travaille dans un hôpital. Et vous ?", "Cô ấy là y tá. Cô ấy làm ở một bệnh viện. Còn anh?"],
      ["Paul", "Moi, je suis professeur de français.", "Tôi là giáo viên tiếng Pháp."],
    ]),
    meo(
      "Nói nghề nghiệp sau « être » thì KHÔNG có mạo từ: « Je suis médecin », « Elle est avocate ». Không nói « je suis un médecin ».",
      "Nhưng sau « c'est » thì có mạo từ: « C'est un médecin ».",
      "Câu hỏi hay gặp trong phần thi Nói: « Qu'est-ce que vous faites dans la vie ? » hoặc « Quelle est votre profession ? ».",
    ),
  ],
  "a1-cd1-tv-truong-lop": [
    hoi("Hội thoại mẫu: ở trường", [
      ["Inès", "Tu es en quelle classe ?", "Bạn học lớp mấy?"],
      ["Khoa", "Je suis en quatrième. Et toi ?", "Mình học lớp 8. Còn bạn?"],
      ["Inès", "Moi aussi ! Tu aimes quelle matière ?", "Mình cũng vậy! Bạn thích môn nào?"],
      ["Khoa", "J'adore les maths et la musique. Je n'aime pas l'histoire.", "Mình rất thích toán và âm nhạc. Mình không thích môn sử."],
      ["Inès", "Moi, j'aime le sport et l'anglais.", "Mình thích thể dục và tiếng Anh."],
    ]),
    meo(
      "Hỏi lớp: « Tu es en quelle classe ? » và trả lời « Je suis en quatrième » (có « en » trước tên lớp).",
      "Nói môn mình thích thì giữ mạo từ: « J'aime les maths », « Je n'aime pas l'histoire ».",
    ),
  ],
  "a1-cd1-tv-phieu": [
    hoi("Hội thoại mẫu: điền phiếu đăng ký", [
      ["L'employé", "Bonjour. C'est pour une inscription ?", "Chào chị. Chị đăng ký à?"],
      ["Mai", "Oui, au cours de français.", "Vâng, khoá học tiếng Pháp ạ."],
      ["L'employé", "Votre nom et votre prénom ?", "Họ và tên của chị?"],
      ["Mai", "Mon nom, c'est TRAN. Mon prénom, c'est Mai.", "Họ là TRẦN. Tên là Mai."],
      ["L'employé", "Votre date de naissance ?", "Ngày sinh của chị?"],
      ["Mai", "Le 3 mars 2004.", "Ngày 3 tháng 3 năm 2004."],
      ["L'employé", "Et votre adresse e-mail ?", "Còn địa chỉ thư điện tử?"],
      ["Mai", "mai.tran@mail.vn.", "mai.tran@mail.vn."],
      ["L'employé", "Merci, c'est fini !", "Cảm ơn chị, xong rồi!"],
    ]),
    meo(
      "« Nom » là HỌ, « Prénom » là TÊN. Trên phiếu, họ thường viết IN HOA: TRAN Mai.",
      "Ngày sinh viết theo thứ tự ngày / tháng / năm: 03/03/2004.",
      "Đọc e-mail: « @ » là « arobase », « . » là « point ».",
    ),
  ],
  "a1-cd1-np-dai-tu": [
    meo(
      "« On » trong văn nói thường có nghĩa là « nous » (chúng ta), nhưng chia động từ như « il / elle »: « on est », « on parle ».",
      "Trong phần thi Nói, luôn dùng « vous » với giám khảo, kể cả khi giám khảo trẻ.",
    ),
  ],
  "a1-cd1-np-etre-avoir": [
    meo(
      "Nói tuổi dùng « avoir », không dùng « être »: « J'ai vingt ans ». Không nói « je suis vingt ans ».",
      "Đừng quên chữ « ans » ở cuối câu: « Il a dix-neuf ans ».",
    ),
  ],
  "a1-cd1-np-er": [
    meo(
      "Đuôi -e, -es, -ent của động từ -er đều câm: « je parle », « tu parles », « ils parlent » đọc giống hệt nhau. Chỉ « nous » (-ons) và « vous » (-ez) nghe khác.",
      "Trước nguyên âm hoặc h câm, « je » thành « j' »: « j'habite », « j'aime ».",
    ),
  ],
  "a1-cd1-np-giong": [
    meo(
      "Thêm -e ở giống cái làm phụ âm cuối được đọc lên: « français » (không đọc s) thành « française » (đọc như z).",
      "-ien thành -ienne: « vietnamien », « vietnamienne ». Nghe kỹ âm « n » ở cuối để biết người nói là nam hay nữ.",
    ),
  ],
  "a1-cd1-np-cau-hoi": [
    meo(
      "Khi nói chuyện, chỉ cần lên giọng ở cuối câu là thành câu hỏi: « Tu es étudiant ? ».",
      "« Est-ce que » dùng được trong mọi tình huống. Đảo chủ ngữ (« Êtes-vous japonais ? ») trang trọng hơn, khi viết nhớ dấu gạch nối.",
    ),
  ],
};
