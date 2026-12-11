/* Bổ sung CĐ4 (11/12, chủ dự án): hội thoại mẫu + « Mẹo của Léon », cùng quy tắc với boSungCd1.js.
 * Giá tiền trong hội thoại là ví dụ minh hoạ. */

const hoi = (tieuDe, luot) => ({ loai: "hoiThoai", tieuDe, luot: luot.map(([ai, fr, vi]) => ({ ai, fr, vi })) });
const meo = (...ds) => ({ loai: "luuY", tieuDe: "Mẹo của Léon", ds });

export const BO_SUNG_CD4 = {
  "a1-cd4-tv-rau-qua": [
    hoi("Hội thoại mẫu: ở hàng rau quả", [
      ["Le marchand", "Bonjour, madame ! Qu'est-ce que vous voulez ?", "Chào chị! Chị cần gì ạ?"],
      ["Hà", "Bonjour. Je voudrais un kilo de tomates, s'il vous plaît.", "Chào anh. Cho tôi một ký cà chua."],
      ["Le marchand", "Voilà. Et avec ça ?", "Đây ạ. Chị lấy thêm gì nữa không?"],
      ["Hà", "Des pommes. Elles sont bonnes ?", "Táo. Táo có ngon không anh?"],
      ["Le marchand", "Très bonnes, elles viennent de Normandie !", "Ngon lắm, táo vùng Normandie đấy!"],
      ["Hà", "Alors, six pommes. C'est tout, merci.", "Vậy cho tôi sáu quả. Thế thôi, cảm ơn anh."],
    ]),
    meo(
      "Câu « Et avec ça ? » của người bán nghĩa là « Chị lấy thêm gì nữa không? ». Trả lời « C'est tout » khi đã đủ.",
      "Khi mua, dùng « Je voudrais… » lịch sự hơn « Je veux… ».",
    ),
  ],
  "a1-cd4-tv-thit-ca": [
    hoi("Hội thoại mẫu: ở hàng thịt", [
      ["Le boucher", "Bonjour, monsieur. Je vous écoute.", "Chào anh. Anh cần gì ạ?"],
      ["Quang", "Bonjour. Je voudrais un poulet, s'il vous plaît.", "Chào anh. Cho tôi một con gà."],
      ["Le boucher", "Un petit ou un gros ?", "Con nhỏ hay con to ạ?"],
      ["Quang", "Un petit, nous sommes deux. Et quatre tranches de jambon.", "Con nhỏ, nhà tôi hai người. Và bốn lát giăm bông."],
      ["Le boucher", "Très bien. Vous mangez du poisson aussi ? Le saumon est très frais aujourd'hui.", "Vâng. Anh có ăn cá không? Hôm nay cá hồi rất tươi."],
      ["Quang", "Non merci, pas aujourd'hui.", "Không, cảm ơn, hôm nay thì thôi."],
    ]),
    meo(
      "Nói không ăn một loại thịt: « Je ne mange pas DE porc » (sau phủ định, du / de la thành de).",
      "Nói mình ăn chay: « Je suis végétarien / végétarienne ».",
    ),
  ],
  "a1-cd4-tv-do-uong": [
    hoi("Hội thoại mẫu: gọi đồ uống", [
      ["Le serveur", "Bonjour ! Qu'est-ce que je vous sers ?", "Xin chào! Anh chị dùng gì ạ?"],
      ["Chloé", "Un café crème, s'il vous plaît.", "Cho tôi một cà phê sữa."],
      ["Long", "Pour moi, un jus d'orange.", "Cho tôi một nước cam."],
      ["Le serveur", "Et une carafe d'eau ?", "Anh chị có lấy một bình nước lọc không?"],
      ["Chloé", "Oui, merci. Il fait chaud aujourd'hui !", "Có, cảm ơn anh. Hôm nay nóng quá!"],
    ]),
    meo(
      "Ở nhà hàng Pháp, nước lọc trong bình (« une carafe d'eau ») là miễn phí; nước đóng chai (« une bouteille d'eau ») thì phải trả tiền.",
      "Gọi đồ uống chỉ cần « Un café, s'il vous plaît » hoặc « Pour moi, un thé ».",
    ),
  ],
  "a1-cd4-tv-nha-hang": [
    hoi("Hội thoại mẫu: ăn ở nhà hàng", [
      ["Le serveur", "Bonsoir ! Vous avez réservé ?", "Chào anh chị! Anh chị đã đặt bàn chưa?"],
      ["Mme Phan", "Oui, une table pour deux au nom de Phan.", "Rồi, một bàn hai người, tên Phan."],
      ["Le serveur", "Voici la carte. Vous avez choisi ?", "Đây là thực đơn. Anh chị chọn món chưa ạ?"],
      ["Mme Phan", "Oui. En entrée, une salade, et en plat, le poisson du jour.", "Rồi. Món khai vị là salad, món chính là cá của ngày."],
      ["M. Phan", "Pour moi, le menu à vingt euros, avec le steak-frites.", "Cho tôi suất 20 euro, với bít tết khoai tây chiên."],
      ["Le serveur", "Et comme dessert ?", "Còn tráng miệng?"],
      ["M. Phan", "Une crème brûlée. Et l'addition, s'il vous plaît, à la fin.", "Một bánh crème brûlée. Cuối bữa cho tôi xin hoá đơn nhé."],
    ]),
    meo(
      "« La carte » là thực đơn (danh sách món); « le menu » là suất ăn định sẵn nhiều món, một giá. Hai từ này hay bị nhầm.",
      "Bữa ăn Pháp theo thứ tự: l'entrée (khai vị), le plat (món chính), le dessert (tráng miệng). Xin thanh toán: « L'addition, s'il vous plaît ».",
    ),
  ],
  "a1-cd4-tv-cua-hang": [
    hoi("Hội thoại mẫu: ở tiệm bánh mì", [
      ["La boulangère", "Bonjour, monsieur ! Vous désirez ?", "Chào anh! Anh muốn mua gì ạ?"],
      ["Vinh", "Bonjour ! Une baguette et deux croissants, s'il vous plaît.", "Chào chị! Cho tôi một bánh mì que và hai bánh sừng bò."],
      ["La boulangère", "Une baguette bien cuite ?", "Bánh mì nướng kỹ không ạ?"],
      ["Vinh", "Non, normale. Ça fait combien ?", "Không, bình thường thôi. Hết bao nhiêu ạ?"],
      ["La boulangère", "Trois euros dix, s'il vous plaît.", "Ba euro mười xu ạ."],
      ["Vinh", "Voilà. Bonne journée !", "Đây chị. Chúc chị một ngày tốt lành!"],
    ]),
    meo(
      "Tên cửa hàng và người bán đi cặp: la boulangerie, le boulanger; la boucherie, le boucher. Nhớ một từ là đoán được từ kia.",
      "Đi tới cửa hàng: « aller à la boulangerie »; đi tới chỗ người bán: « aller chez le boulanger ».",
    ),
  ],
  "a1-cd4-tv-don-vi": [
    hoi("Hội thoại mẫu: mua theo đơn vị", [
      ["L'épicier", "Bonjour ! Vous cherchez quelque chose ?", "Xin chào! Chị tìm gì ạ?"],
      ["Trang", "Oui, je voudrais un litre de lait et une douzaine d'œufs.", "Vâng, cho tôi một lít sữa và một tá trứng."],
      ["L'épicier", "Voilà. Autre chose ?", "Đây ạ. Còn gì nữa không?"],
      ["Trang", "Un paquet de riz et deux bouteilles d'eau.", "Một gói gạo và hai chai nước."],
      ["L'épicier", "Et du fromage ? On a un bon camembert.", "Chị lấy pho mát không? Bên tôi có camembert ngon."],
      ["Trang", "Oui, cent grammes, s'il vous plaît.", "Vâng, một trăm gam."],
    ]),
  ],
  "a1-cd4-tv-tien": [
    hoi("Hội thoại mẫu: trả tiền", [
      ["La caissière", "Ça fait vingt-trois euros cinquante.", "Hết hai mươi ba euro năm mươi xu."],
      ["Ben", "Je peux payer par carte ?", "Tôi trả bằng thẻ được không?"],
      ["La caissière", "Oui, bien sûr. Ou en espèces, comme vous voulez.", "Được ạ. Hoặc tiền mặt, tuỳ anh."],
      ["Ben", "Par carte, alors. Voilà.", "Vậy trả thẻ. Đây ạ."],
      ["La caissière", "Merci. Vous voulez un sac ?", "Cảm ơn anh. Anh có cần túi không?"],
      ["Ben", "Non merci, j'ai mon sac.", "Không, cảm ơn, tôi có túi rồi."],
    ]),
  ],
  "a1-cd4-tv-so-thich": [
    hoi("Hội thoại mẫu: bạn thích ăn gì?", [
      ["Inès", "Tu aimes la cuisine française ?", "Bạn có thích đồ ăn Pháp không?"],
      ["Tuan", "J'adore ! Surtout le fromage et les crêpes.", "Mình rất thích! Nhất là pho mát và bánh crêpe."],
      ["Inès", "Et tu aimes les escargots ?", "Thế bạn có thích ốc sên không?"],
      ["Tuan", "Non, je déteste ça ! Je préfère le poulet.", "Không, mình ghét món đó! Mình thích gà hơn."],
      ["Inès", "Moi aussi ! J'ai faim, on va manger ?", "Mình cũng vậy! Mình đói rồi, mình đi ăn nhé?"],
    ]),
    meo(
      "Diễn đạt mức độ thích tăng dần: je déteste, je n'aime pas, j'aime bien, j'aime, j'adore.",
      "« Préférer A à B »: « Je préfère le thé au café » (à + le = au).",
      "Đói, khát dùng « avoir »: « J'ai faim », « J'ai soif », không nói « je suis faim ».",
    ),
  ],
  "a1-cd4-np-bo-phan": [
    meo(
      "Mạo từ bộ phận (du, de la, de l') dùng cho thứ không đếm được, lấy MỘT PHẦN: « je bois du café », « je mange de la soupe ».",
      "Mẹo phân biệt: nói chung về sở thích thì dùng le, la (« j'aime le café »); nói lượng mình ăn uống thì dùng du, de la (« je bois du café »).",
    ),
  ],
  "a1-cd4-np-pas-de": [
    meo(
      "Sau phủ định, un, une, des, du, de la đều thành « de » (hoặc « d' »): « Il n'y a pas de lait », « Je n'ai pas d'œufs ».",
      "Ngoại lệ: với « être » thì giữ nguyên: « Ce n'est pas un chat ».",
    ),
  ],
  "a1-cd4-np-so-luong": [
    meo(
      "Sau từ chỉ lượng luôn là « de » (không có mạo từ): « beaucoup de sucre », « un kilo de pommes », « un peu de sel ».",
      "Trước nguyên âm: « beaucoup d'eau », « une bouteille d'huile ».",
    ),
  ],
  "a1-cd4-np-vouloir": [
    meo(
      "« Je voudrais » (lịch sự) nghe nhẹ nhàng hơn « je veux » (có thể thành đòi hỏi). Ở cửa hàng, nhà hàng, luôn dùng « je voudrais ».",
      "Chủ ngữ số nhiều của « vouloir » đổi gốc: « nous voulons », « vous voulez », nhưng « ils veulent ».",
    ),
  ],
  "a1-cd4-np-combien": [
    meo(
      "Hỏi giá: « C'est combien ? », « Ça coûte combien ? », « Ça fait combien ? » (khi tính tổng).",
      "Hỏi số lượng: « Combien de… ? » có « de »: « Combien de pommes ? ».",
      "Giá đọc euro trước, xu sau: 4,50 € là « quatre euros cinquante ».",
    ),
  ],
};
