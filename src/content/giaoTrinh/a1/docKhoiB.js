/* Khối B « Luyện sâu từng kỹ năng » (25/12/2026), soạn tay theo docs/dan-y-khoi-B-A1.md. Phần Đọc làm trước.
 * Khuôn một bài: dạng bài trong đề → làm từng bước → bài làm mẫu → bẫy hay gặp → bài tập (baiTap ở index.js) → tự kiểm.
 * Không dạy từ vựng, ngữ pháp mới và không nhắc lại 10 mẹo ở Phần 0. */
const doan = (html) => ({ loai: "doan", html });
/* `traCuu`: bảng đáp án, bảng bẫy chỉ để đọc, không sinh bài nhớ. Bảng từ (cột « Từ ») thì có. */
const bang = (cot, hang) => ({ loai: "bang", ...(cot[0] === "Từ" ? {} : { traCuu: true }), cot, hang });
const tuKiem = (ds) => ({ loai: "tuDanhGia", muc: ds.map((fr, i) => ({ ma: `m${i + 1}`, fr, vi: "" })) });

export const KHOI_KB = {
  "a1-kb-doc-1": [
    { loai: "luuY", tieuDe: "Dạng bài trong đề", ds: ["Đây là <strong>bài 1</strong> của phần Đọc: một email hoặc tin nhắn của người quen, 5 câu hỏi, <strong>6 điểm</strong>. Có một câu chọn hình tính 2 điểm. Nên làm trong khoảng 7 phút."] },
    doan("<h3>Làm bài từng bước</h3><ol><li><strong>Tìm người viết và người nhận:</strong> người viết ký tên ở cuối. Người nhận là bạn: <em>tu</em> và <em>toi</em> trong tin nhắn chính là <em>vous</em> trong câu hỏi.</li><li><strong>Tìm mục đích ở câu có động từ chính:</strong> <em>je t'invite</em> là mời, <em>tu peux m'aider ?</em> là nhờ, <em>merci pour</em> là cảm ơn.</li><li><strong>Chia việc cho từng người:</strong> ghi nhanh ai làm gì. Câu hỏi <em>Qui… ?</em> và câu chọn hình đều dựa vào đây.</li><li><strong>Phân biệt hai mốc giờ, hai mốc ngày:</strong> giờ đến khác giờ bắt đầu, ngày trả lời khác ngày gặp nhau.</li></ol>"),
    doan("<h3>Bài làm mẫu</h3><p><em>Salut Minh ! Dimanche, on fait un pique-nique au parc avec Rose. On mange à 13 h, mais arrive à 12 h 30. Rose apporte les fruits et moi, le fromage. Toi, tu peux acheter du pain ? Écris-moi avant samedi. À dimanche ! Paul</em></p>"),
    bang(["Câu hỏi", "Đáp án", "Vì sao"], [
      ["Paul écrit pour…", "inviter à un pique-nique", "Câu đầu nói việc sẽ làm cùng nhau: on fait un pique-nique"],
      ["Le pique-nique est quel jour ?", "Dimanche", "Samedi là hạn trả lời, không phải ngày đi chơi"],
      ["On mange à quelle heure ?", "13 h", "12 h 30 là giờ hẹn đến, đề hỏi giờ ăn"],
      ["Qu'est-ce que vous apportez ? (chọn hình)", "Hình bánh mì", "Trái cây là của Rose, pho mát là của Paul; toi là bạn"],
    ]),
    doan("<h3>Bẫy hay gặp</h3>"),
    bang(["Trả lời sai", "Vì sao sai", "Sửa"], [
      ["Chọn hình trái cây vì thấy chữ fruits", "Có trong tin nhắn nhưng của người khác", "Đọc chủ ngữ đứng trước động từ: Rose apporte, moi, toi"],
      ["Ghi ngày trả lời thay cho ngày hẹn", "avant samedi là hạn trả lời", "avant + ngày thường là hạn, không phải ngày hẹn"],
      ["Chọn « pour demander de l'argent » vì thấy acheter", "Chỉ dựa vào một từ", "Chọn mục đích của cả tin nhắn, không phải của một câu"],
    ]),
    tuKiem(["... nói ngay ai viết, viết cho ai và để làm gì", "... phân biệt việc của tôi với việc của người khác", "... không lẫn giờ đến với giờ bắt đầu", "... không lẫn hạn trả lời với ngày hẹn"]),
    doan("<h3>Còn sai thì ôn lại</h3><ul><li>Sai câu mời, trả lời lời mời: <strong>Chủ đề 7</strong>.</li><li>Sai câu về người thân, ngoại hình: <strong>Chủ đề 2</strong>.</li><li>Sai câu về ngày, giờ: <strong>Chủ đề 3</strong>.</li></ul>"),
  ],
  "a1-kb-doc-2": [
    { loai: "luuY", tieuDe: "Dạng bài trong đề", ds: ["Đây là <strong>bài 2</strong> của phần Đọc: một tin nhắn chỉ đường, thường kèm bản đồ, <strong>6 điểm</strong>. Trên giấy thi có câu yêu cầu vẽ đường đi; trên FRACILE, bạn chọn bản đồ có đường đi đúng."] },
    doan("<h3>Làm bài từng bước</h3><ol><li><strong>Đặt bút ở điểm xuất phát</strong> và quay người theo hướng mũi tên. Trái, phải là của người đang đi, không phải của người cầm tờ giấy.</li><li><strong>Mỗi động từ là một đoạn đường:</strong> <em>va, prends, tourne, traverse</em>. Vẽ xong đoạn này mới đọc động từ tiếp theo.</li><li><strong>Đếm đường ngang:</strong> <em>la deuxième rue</em> nghĩa là đi qua con đường thứ nhất rồi mới rẽ.</li><li><strong>Kiểm lại ở điểm đến:</strong> toà nhà <em>en face</em>, <em>à côté</em> có đúng như tin nhắn không? Sai một chỗ thì đi lại từ đầu.</li></ol>"),
    doan("<h3>Bài làm mẫu</h3><p><em>Tu es devant la gare. Va tout droit et prends la première rue à droite. Le café est à gauche, en face de la banque.</em></p>"),
    bang(["Bước", "Làm gì trên bản đồ"], [
      ["Va tout droit", "Vẽ thẳng theo hướng mũi tên, chưa rẽ"],
      ["la première rue à droite", "Tới con đường ngang đầu tiên thì rẽ sang tay phải của người đi"],
      ["Le café est à gauche", "Sau khi rẽ, xoay tờ giấy theo hướng đi mới rồi mới xét bên trái"],
      ["en face de la banque", "Kiểm lại: ngân hàng phải ở bên kia đường"],
    ]),
    doan("<h3>Bẫy hay gặp</h3>"),
    bang(["Trả lời sai", "Vì sao sai", "Sửa"], [
      ["Rẽ ngược bên khi đi xuống phía dưới bản đồ", "Lấy trái, phải của tờ giấy", "Xoay tờ giấy để hướng đi luôn ở phía trước mặt"],
      ["Nhầm tout droit với à droite", "Hai cụm gần giống nhau", "tout droit là đi thẳng; à droite là rẽ phải"],
      ["Rẽ ngay ở con đường đầu tiên", "Không đếm la deuxième rue", "Đánh số 1, 2 lên từng đường ngang"],
      ["Trả lời « à côté de la banque »", "en face de là ở phía đối diện", "en face de: đối diện; à côté de: bên cạnh; devant: phía trước"],
    ]),
    tuKiem(["... phân biệt tout droit và à droite", "... rẽ đúng bên khi đi theo mọi hướng của bản đồ", "... đếm đúng première, deuxième, troisième rue", "... dùng en face de, à côté de, devant để kiểm điểm đến"]),
    doan("<h3>Còn sai thì ôn lại</h3><ul><li>Sai câu chỉ đường, vị trí: <strong>Chủ đề 5</strong>.</li><li>Sai câu về tầng, vị trí trong nhà: <strong>Chủ đề 6</strong>.</li></ul>"),
  ],
  "a1-kb-doc-3": [
    { loai: "luuY", tieuDe: "Dạng bài trong đề", ds: ["Đây là <strong>bài 3</strong> của phần Đọc: áp phích, chương trình, bảng giờ hoặc quảng cáo, <strong>6 điểm</strong>. Tài liệu có nhiều ngày, giờ và giá; mỗi câu hỏi chỉ cần một dòng. Đừng đọc hết từ đầu đến cuối."] },
    doan("<h3>Làm bài từng bước</h3><ol><li><strong>Nhìn cách sắp xếp:</strong> thông tin chia theo ngày, theo hoạt động hay theo giá?</li><li><strong>Lấy từ khoá trong câu hỏi</strong> rồi tìm đúng dòng có từ đó. Che các dòng khác lại.</li><li><strong>Đọc hết dòng đó,</strong> kể cả phần trong ngoặc: giá, giờ và điều kiện hay nằm ở đây.</li><li><strong>Tìm từ làm đổi thông tin:</strong> <em>sauf</em>, <em>fermé</em>, <em>gratuit pour</em>, <em>à partir de</em>, <em>avant le</em>.</li></ol>"),
    doan("<h3>Bài làm mẫu</h3><p><em>PISCINE DU LAC. Ouverte tous les jours, sauf le mardi, de 10 h à 19 h. Entrée : 4 €, gratuite pour les moins de 6 ans. Cours de natation : le samedi à 11 h (8 €).</em></p>"),
    bang(["Câu hỏi", "Đáp án", "Vì sao"], [
      ["La piscine est fermée quel jour ?", "Le mardi", "sauf le mardi: mở mọi ngày, trừ thứ ba"],
      ["Combien coûte le cours ?", "8 €", "4 € là giá vé vào cửa, không phải giá buổi học"],
      ["Vous avez un enfant de 5 ans. Il paie combien ?", "Rien, c'est gratuit", "5 tuổi nằm trong les moins de 6 ans"],
      ["Le cours est à quelle heure ?", "11 h", "10 h là giờ mở cửa"],
    ]),
    doan("<h3>Từ làm đổi thông tin</h3>"),
    bang(["Từ", "Nghĩa", "Ví dụ"], [
      ["sauf", "trừ", "tous les jours, sauf le lundi"],
      ["du… au…", "từ ngày… đến ngày…", "du 3 au 15 octobre"],
      ["à partir de", "từ (giá, giờ, tuổi) trở lên", "à partir de 12 €"],
      ["moins de", "dưới", "gratuit pour les moins de 10 ans"],
      ["avant le", "trước ngày", "inscription avant le 7 mai"],
      ["au lieu de", "thay vì (giá cũ)", "30 € au lieu de 50 €"],
    ]),
    doan("<h3>Bẫy hay gặp</h3>"),
    bang(["Trả lời sai", "Vì sao sai", "Sửa"], [
      ["Ghi 50 € cho « 30 € au lieu de 50 € »", "Giá đứng sau au lieu de là giá cũ", "Giá phải trả đứng trước au lieu de"],
      ["Ghi ngày đăng ký thay cho ngày diễn ra", "Cả hai đều là ngày", "Tìm inscription, réservation: đó là hạn, không phải ngày diễn ra"],
      ["Chọn hoạt động miễn phí chỉ vì đúng ngày", "Đề hỏi hai điều kiện cùng lúc", "Gạch từng điều kiện: đúng ngày và đúng giá"],
    ]),
    tuKiem(["... tìm đúng dòng mà không đọc cả tài liệu", "... hiểu sauf, à partir de, moins de, au lieu de", "... phân biệt ngày diễn ra với hạn đăng ký", "... ghép đúng giá với hoạt động"]),
    doan("<h3>Còn sai thì ôn lại</h3><ul><li>Sai câu về giờ, ngày, lịch: <strong>Chủ đề 3</strong>.</li><li>Sai câu về giá, mua bán: <strong>Chủ đề 4</strong>.</li><li>Sai câu về hoạt động, đăng ký: <strong>Chủ đề 7</strong>.</li></ul>"),
  ],
  "a1-kb-doc-4": [
    { loai: "luuY", tieuDe: "Dạng bài trong đề", ds: ["Đây là <strong>bài 4</strong> của phần Đọc: mẩu tin hoặc bài báo ngắn, <strong>7 điểm</strong>, bài nhiều điểm nhất phần Đọc. Có nhiều câu trả lời ngắn: bạn tự viết, không có phương án để chọn."] },
    doan("<h3>Viết câu trả lời ngắn</h3><ol><li><strong>Nhìn từ hỏi để biết phải viết loại gì:</strong> <em>combien</em> là một con số, <em>où</em> là một nơi, <em>quand</em> là một ngày hoặc giờ, <em>qui</em> là một người.</li><li><strong>Chép từ văn bản,</strong> đừng tự dịch hay đổi từ.</li><li><strong>Dừng khi đã đủ:</strong> chỉ lấy phần trả lời đúng câu hỏi, bỏ phần còn lại của câu.</li><li><strong>Thêm đơn vị cho con số:</strong> <em>7 €</em>, <em>11 h</em>, <em>4 ans</em>.</li></ol>"),
    doan("<h3>Bài làm mẫu</h3><p><em>Samedi 6 juin, la boulangerie Martin va ouvrir rue du Lac. Le boulanger, Hugo Martin, 28 ans, a travaillé trois ans à Lyon. Le premier jour, les croissants vont coûter 50 centimes.</em></p>"),
    bang(["Câu hỏi", "Đủ", "Chưa đạt"], [
      ["La boulangerie va ouvrir quand ?", "Samedi 6 juin", "Le premier jour (không cho biết ngày nào)"],
      ["Où est la boulangerie ?", "Rue du Lac", "À Lyon (nơi Hugo từng làm việc)"],
      ["Hugo a quel âge ?", "28 ans", "28 ans, a travaillé trois ans (chép thừa, có hai con số)"],
      ["Combien coûte un croissant le premier jour ?", "50 centimes", "50 (thiếu đơn vị: 50 euro hay 50 xu?)"],
    ]),
    doan("<h3>Bẫy hay gặp</h3>"),
    bang(["Trả lời sai", "Vì sao sai", "Sửa"], [
      ["Chép cả câu dài", "Có cả thông tin sai thì không được điểm", "Đọc lại đáp án: mỗi từ có trả lời câu hỏi không?"],
      ["Ghi con số đầu tiên nhìn thấy", "Bài báo có nhiều số: tuổi, số người, giá", "Đọc từ đứng ngay sau con số"],
      ["Lẫn việc năm ngoái với việc năm nay", "Bài báo hay so sánh hai năm", "Gạch l'année dernière và cette année"],
      ["Bỏ trống vì sợ sai chính tả", "Chính tả không bị trừ nếu vẫn đọc hiểu được", "Luôn viết, chép đúng từng chữ từ văn bản"],
    ]),
    tuKiem(["... biết phải viết loại thông tin nào khi nhìn từ hỏi", "... chép đủ mà không chép thừa", "... chọn đúng con số trong nhiều con số", "... phân biệt việc đã qua với việc sắp tới"]),
    doan("<h3>Còn sai thì ôn lại</h3><ul><li>Sai câu về việc đã qua, việc sắp tới: <strong>Chủ đề 9</strong>.</li><li>Sai câu về thông tin cá nhân, chép tên, địa chỉ: <strong>Chủ đề 1</strong>.</li></ul>"),
  ],
  "a1-kb-doc-do": [
    doan("<p>Bài kiểm tra này là một phần Đọc trọn vẹn như trong đề DELF A1: <strong>bốn tài liệu, 30 phút, 25 điểm</strong>. Nên làm sau bốn bài học Đọc, một mạch, không tra từ điển.</p><p>Chia thời gian: khoảng 7 phút cho mỗi tài liệu, 2 phút cuối để kiểm tra xem có câu nào bỏ trống không.</p>"),
    bang(["Tài liệu", "Điểm", "Sai nhiều thì học lại"], [
      ["Document 1: email", "6", "Đọc bài 1: email, tin nhắn"],
      ["Document 2: chỉ đường và bản đồ", "6", "Đọc bài 2: chỉ đường, bản đồ"],
      ["Document 3: chương trình", "6", "Đọc bài 3: áp phích, chương trình, quảng cáo"],
      ["Document 4: bài báo", "7", "Đọc bài 4: mẩu tin và câu trả lời ngắn"],
    ]),
    bang(["Kết quả", "Nên làm gì"], [
      ["Dưới 5/25", "Dưới mức tối thiểu của một kỹ năng DELF: học lại cả bốn bài Đọc rồi đo lại"],
      ["Từ 5 đến dưới 12,5", "Học lại bài ứng với tài liệu sai nhiều nhất"],
      ["Từ 12,5 đến 20", "Xem lại từng câu sai: do không hiểu từ hay do bẫy?"],
      ["Trên 20", "Phần Đọc đã vững, chuyển sang kỹ năng khác"],
    ]),
  ],
};
