/* Khối B « Luyện sâu từng kỹ năng », kỹ năng Nghe (25/12/2026). Cùng khuôn với docKhoiB.js, dàn ý ở docs/dan-y-khoi-B-A1.md. */
const doan = (html) => ({ loai: "doan", html });
const bang = (cot, hang) => ({ loai: "bang", ...(cot[0] === "Từ" ? {} : { traCuu: true }), cot, hang });
const tuKiem = (ds) => ({ loai: "tuDanhGia", muc: ds.map((fr, i) => ({ ma: `m${i + 1}`, fr, vi: "" })) });

export const KHOI_KB_NGHE = {
  "a1-kb-nghe-1": [
    { loai: "luuY", tieuDe: "Dạng bài trong đề", ds: ["Đây là phần nền của bài Nghe: giờ, ngày, giá và số điện thoại xuất hiện trong hầu hết các tài liệu. Câu hỏi về số thường bắt bạn <strong>tự viết</strong>, không có sẵn phương án để chọn."] },
    doan("<h3>Làm bài từng bước</h3><ol><li><strong>Đọc câu hỏi để biết loại số:</strong> <em>à quelle heure</em> là giờ, <em>combien coûte</em> là giá, <em>quel jour</em> là ngày.</li><li><strong>Ghi bằng chữ số ngay khi nghe:</strong> 14 h 15, không viết thành chữ và không dịch trong đầu.</li><li><strong>Nghe trọn cả số rồi mới viết:</strong> nghe <em>soixante</em> thì chờ thêm một nhịp, sau đó có thể còn <em>douze</em>.</li><li><strong>Lần nghe thứ hai chỉ để kiểm tra:</strong> so lại từng số đã ghi.</li></ol>"),
    doan("<h3>Những cặp số dễ lẫn</h3><p>Nghe từng cặp và chú ý <strong>phần cuối</strong> của số. Từ 11 đến 16, số nào cũng kết thúc bằng <em>-ze</em>; 30, 40, 50, 60 thì kết thúc bằng <em>-nte</em>.</p>"),
    bang(["Từ", "Nghĩa", "Ví dụ"], [
      ["six", "6", "J'ai six livres."], ["seize", "16", "Elle a seize ans."],
      ["treize", "13", "C'est le bus treize."], ["trente", "30", "Il y a trente élèves."],
      ["quinze", "15", "Le train part dans quinze minutes."], ["cinquante", "50", "Le sac coûte cinquante euros."],
      ["soixante-quatre", "64", "Mon grand-père a soixante-quatre ans."], ["soixante-quatorze", "74", "Ma grand-mère a soixante-quatorze ans."],
    ]),
    doan("<h3>Số điện thoại: năm cặp số</h3><p>Người Pháp đọc số điện thoại theo <strong>từng cặp</strong>. Kẻ sẵn năm ô trước khi nghe: __ __ __ __ __. Lỡ một cặp thì để trống ô đó và nghe tiếp, lần hai sẽ điền.</p>"),
    bang(["Bạn nghe", "Bạn viết", "Dễ viết nhầm"], [
      ["zéro un", "01", "Chỉ viết 1"],
      ["soixante-douze", "72", "60 rồi 12"],
      ["quatre-vingt-dix", "90", "4, 20, 10"],
      ["quatre-vingt-deux", "82", "92"],
    ]),
    doan("<h3>Bẫy hay gặp</h3>"),
    bang(["Trả lời sai", "Vì sao sai", "Sửa"], [
      ["Nghe « dix heures moins le quart », ghi 10 h 15", "moins là trừ đi", "9 h 45"],
      ["Nghe « deux heures », ghi 12 h", "deux và douze gần giống nhau", "2 h"],
      ["Nghe hai giá, ghi giá đầu tiên", "Giá sau « au lieu de » là giá cũ", "Ghi giá khách phải trả hôm nay"],
      ["Viết số thành chữ", "Mất thời gian, dễ sai chính tả", "Viết bằng chữ số"],
    ]),
    tuKiem(["... ghi số bằng chữ số ngay khi nghe", "... phân biệt 13 và 30, 15 và 50, 16 và 6", "... viết đúng các số từ 70 đến 99", "... ghi một số điện thoại thành năm cặp"]),
    doan("<h3>Còn sai thì ôn lại</h3><ul><li>Sai số, số điện thoại: <strong>Chủ đề 1</strong>.</li><li>Sai giờ, ngày: <strong>Chủ đề 3</strong>.</li><li>Sai giá tiền: <strong>Chủ đề 4</strong>.</li></ul>"),
  ],
  "a1-kb-nghe-2": [
    { loai: "luuY", tieuDe: "Dạng bài trong đề", ds: ["Đây là <strong>bài 1</strong> của phần Nghe: một thông báo ngắn ở nơi công cộng, 4 câu hỏi, <strong>4 điểm</strong>. Bạn có 30 giây đọc câu hỏi, nghe hai lần, rồi có thêm 30 giây hoàn thành."] },
    doan("<h3>Làm bài từng bước</h3><ol><li><strong>Đọc lời dẫn:</strong> biết mình đang ở đâu là đoán được chuyện sẽ nghe. <em>Vous êtes à la gare</em> thì sẽ có giờ, sân ga, tàu trễ.</li><li><strong>Gạch chân từ hỏi</strong> và ghi bên cạnh loại thông tin cần: giờ, số, nơi chốn, đồ vật.</li><li><strong>Lần nghe 1:</strong> bắt những câu chắc chắn, đừng dừng lại ở một từ lạ.</li><li><strong>Lần nghe 2:</strong> chỉ nghe chỗ còn trống. Câu hỏi thường theo đúng thứ tự của thông báo.</li></ol>"),
    doan("<h3>Nơi chốn nào, từ nào</h3>"),
    bang(["Bạn đang ở", "Hay hỏi về", "Từ sẽ nghe thấy"], [
      ["la gare", "giờ tàu, sân ga, trễ bao lâu", "le train, la voie, en retard, le départ"],
      ["l'aéroport", "chuyến bay, cửa ra máy bay", "le vol, la porte, les passagers"],
      ["le supermarché", "giá, quầy, giờ đóng cửa", "une promotion, le rayon, la caisse"],
      ["le musée", "giờ mở cửa, điều cấm", "la visite, le guide, interdit"],
      ["l'école", "ngày, phòng, vật cần mang", "le cours, la salle, apporter"],
    ]),
    doan("<h3>Bài làm mẫu</h3><p><em>Vous êtes à la bibliothèque. Vous entendez cette annonce.</em> Thử đọc câu hỏi trước, rồi mới đọc thông báo.</p><p>« Mesdames et messieurs, la bibliothèque ferme dans quinze minutes. Pour prendre des livres, allez à l'accueil, au premier étage. Demain, nous ouvrons à dix heures, et pas à neuf heures. Merci et bonne soirée. »</p>"),
    bang(["Câu hỏi", "Loại thông tin", "Trả lời"], [
      ["La bibliothèque ferme dans combien de temps ?", "một khoảng thời gian", "15 minutes"],
      ["Où est l'accueil ?", "một nơi", "Au premier étage"],
      ["Demain, la bibliothèque ouvre à quelle heure ?", "một giờ", "10 h, vì « et pas à neuf heures » loại giờ kia"],
    ]),
    doan("<h3>Bẫy hay gặp</h3>"),
    bang(["Bẫy", "Bạn nghe thấy", "Cách xử lý"], [
      ["Hai giờ trong cùng một câu", "à dix heures, et pas à neuf heures", "Bỏ con số đứng sau et pas"],
      ["Giờ hôm nay khác mọi ngày", "aujourd'hui, exceptionnellement", "Nghe kỹ con số ngay sau từ đó"],
      ["Chọn phương án chỉ vì nghe thấy một từ của nó", "Cả ba phương án có thể đều được nhắc tới", "Kiểm xem từ đó có trả lời đúng câu hỏi không"],
      ["Điều cấm bị hiểu thành điều được phép", "interdit, ne… pas", "Gạch chân khi nghe hai từ này"],
    ]),
    tuKiem(["... đoán chủ đề từ lời dẫn", "... ghi loại thông tin cần nghe cạnh mỗi câu hỏi", "... bỏ được giờ sai sau « et pas »", "... nhận ra điều bị cấm"]),
    doan("<h3>Còn sai thì ôn lại</h3><ul><li>Thông báo trong cửa hàng: <strong>Chủ đề 4</strong>.</li><li>Thông báo ở ga, trong thành phố: <strong>Chủ đề 5</strong>.</li><li>Thông báo khi đi chơi, đi nghỉ: <strong>Chủ đề 7 và Chủ đề 9</strong>.</li></ul>"),
  ],
  "a1-kb-nghe-3": [
    { loai: "luuY", tieuDe: "Dạng bài trong đề", ds: ["Đây là <strong>bài 2 và bài 3</strong> của phần Nghe: hai tin nhắn thoại, 5 điểm và 6 điểm. Bài 2 thường là tin của bạn bè, có một câu chọn hình 2 điểm. Bài 3 thường là tin của một cơ quan hay cửa hàng, có giờ, giá hoặc số điện thoại."] },
    doan("<h3>Làm bài từng bước</h3><ol><li><strong>Ai gọi?</strong> Câu trả lời nằm ngay đầu tin: <em>c'est Karim</em> (bạn bè), <em>ici le garage Dupuis</em> (cơ quan, cửa hàng).</li><li><strong>Để làm gì?</strong> Mời, nhờ, đổi hẹn hay báo tin.</li><li><strong>Khi nào, ở đâu?</strong> Ghi ngày và giờ bằng vài ký hiệu: <em>J 14h15</em> cho jeudi 14 h 15.</li><li><strong>Bạn phải làm gì?</strong> Thường ở cuối tin: gọi lại, mang theo một vật, xác nhận.</li></ol>"),
    doan("<h3>Khi cuộc hẹn thay đổi</h3><p>Tin đổi hẹn luôn có <strong>hai ngày hoặc hai giờ</strong>. Đáp án gần như luôn là cái mới. Nghe thấy các từ dưới đây thì chuẩn bị ghi lại.</p>"),
    bang(["Từ", "Nghĩa", "Ví dụ"], [
      ["annulé", "bị huỷ", "Le cours de lundi est annulé."],
      ["au lieu de", "thay vì", "Venez à onze heures au lieu de neuf heures."],
      ["je vous propose", "tôi đề nghị với ông / bà", "Je vous propose jeudi matin."],
      ["changer", "thay đổi", "Le rendez-vous change de jour."],
      ["confirmer", "xác nhận", "Appelez-nous pour confirmer."],
      ["rappeler", "gọi lại", "Rappelez-moi ce soir."],
    ]),
    doan("<h3>Bài làm mẫu</h3><p>« Bonjour, ici le cabinet du docteur Morel. Votre rendez-vous de lundi à quinze heures est annulé. Le docteur peut vous voir mercredi, à neuf heures trente. Appelez-nous pour confirmer. »</p>"),
    bang(["Câu hỏi", "Trả lời", "Dựa vào đâu"], [
      ["Qui appelle ?", "Le cabinet du docteur Morel", "ici le cabinet…, ngay câu đầu"],
      ["Le nouveau rendez-vous est quel jour ?", "Mercredi", "Lundi đứng cùng annulé nên bị loại"],
      ["À quelle heure ?", "9 h 30", "15 h là giờ của cuộc hẹn cũ"],
      ["Qu'est-ce qu'il faut faire ?", "Appeler pour confirmer", "Câu cuối của tin"],
    ]),
    doan("<h3>Câu chọn hình</h3><p>Trước khi nghe, gọi thầm tên ba món bằng tiếng Pháp. Trong tin thường có <strong>cả ba</strong>: một món người gọi đã có, một món người khác mang, và một món <strong>bạn</strong> phải mang. Chờ nghe <em>tu peux apporter…</em> rồi mới chọn.</p>"),
    doan("<h3>Bẫy hay gặp</h3>"),
    bang(["Trả lời sai", "Vì sao sai", "Sửa"], [
      ["Ghi ngày nghe thấy đầu tiên", "Đó là lịch cũ", "Ghi ngày sau « je vous propose »"],
      ["Chọn món người gọi đã có", "« J'ai déjà » nghĩa là không cần mang", "Nghe phần « tu peux apporter »"],
      ["Trả lời « Marie » cho câu hỏi về người phải gọi lại", "Lẫn người gọi với người nhận tin", "Người nhận tin là bạn"],
    ]),
    tuKiem(["... biết ai gọi ngay từ câu đầu", "... phân biệt lịch cũ và lịch mới", "... nhận ra việc mình phải làm", "... chọn đúng món mình phải mang"]),
    doan("<h3>Còn sai thì ôn lại</h3><ul><li>Tin nhắn hẹn gặp: <strong>Chủ đề 1 và Chủ đề 3</strong>.</li><li>Tin của bác sĩ, đổi lịch khám: <strong>Chủ đề 8</strong>.</li><li>Lời mời, việc cần mang: <strong>Chủ đề 7</strong>.</li></ul>"),
  ],
  "a1-kb-nghe-4": [
    { loai: "luuY", tieuDe: "Dạng bài trong đề", ds: ["Đây là <strong>bài 4</strong> của phần Nghe: 5 hội thoại rất ngắn, 6 hình, một hình thừa. Mỗi hình đúng được 2 điểm, cả bài <strong>10 điểm</strong>, nhiều nhất phần Nghe."] },
    doan("<h3>Làm bài từng bước</h3><ol><li><strong>Gọi tên cả sáu hình</strong> bằng tiếng Pháp trong 30 giây đầu: <em>la gare, le parc</em>.</li><li><strong>Nghĩ trước hai từ khoá cho mỗi hình:</strong> nhà ga thì có <em>billet, départ</em>.</li><li><strong>Lần nghe 1:</strong> chỉ ghi khi chắc chắn. Mỗi hội thoại chỉ có hai câu, đừng tiếc câu đã qua.</li><li><strong>Lần nghe 2:</strong> chỉ nghe các tình huống còn trống và hai hình dễ lẫn.</li></ol>"),
    doan("<h3>Bài làm mẫu</h3><p>Bốn hình: <em>la boulangerie, la poste, la piscine, l'hôpital</em>. Ba hội thoại, một hình thừa.</p>"),
    bang(["Bạn nghe", "Từ khoá", "Hình"], [
      ["« Je voudrais envoyer ce paquet au Vietnam. » « Oui, ça fait vingt-deux euros. »", "envoyer, paquet", "la poste"],
      ["« Elle est froide ! » « Mais non, viens nager avec nous ! »", "nager", "la piscine"],
      ["« Une baguette bien cuite, s'il vous plaît. » « Voilà, un euro vingt. »", "baguette", "la boulangerie"],
    ]),
    doan("<p>Hình còn lại, <em>l'hôpital</em>, là hình thừa. Giá tiền có ở hai hội thoại nên <strong>không giúp chọn hình</strong>.</p>"),
    doan("<h3>Những nơi dễ lẫn</h3>"),
    bang(["Hai nơi", "Từ của nơi thứ nhất", "Từ của nơi thứ hai"], [
      ["le restaurant và le marché", "la carte, l'addition, le plat", "un kilo, frais, les légumes"],
      ["la gare và l'aéroport", "la voie, le quai", "le vol, la porte, le passeport"],
      ["la pharmacie và le médecin", "le sirop, l'ordonnance", "Où avez-vous mal ?, le rendez-vous"],
      ["la bibliothèque và la librairie", "garder, rendre, gratuit", "acheter, le prix"],
    ]),
    doan("<h3>Bẫy hay gặp</h3>"),
    bang(["Bẫy", "Vì sao sai", "Cách xử lý"], [
      ["Chọn hình vì nghe thấy một đồ vật có trong hình", "Đồ vật đó có thể ở nhiều nơi", "Hỏi: hai người này đang làm gì?"],
      ["Dùng một hình hai lần", "Mỗi hình chỉ dùng một lần", "Gạch hình đã dùng"],
      ["Cố dùng hết sáu hình", "Luôn có một hình thừa", "Để hình không có từ khoá nào sang một bên"],
    ]),
    tuKiem(["... gọi tên được cả sáu hình trước khi nghe", "... nhận ra nơi chốn từ một từ khoá", "... để được một hình thừa", "... bỏ qua câu đã lỡ và nghe tiếp"]),
    doan("<h3>Còn sai thì ôn lại</h3><ul><li>Ở nhà hàng, ở chợ: <strong>Chủ đề 4</strong>.</li><li>Nơi chốn trong thành phố: <strong>Chủ đề 5</strong>.</li><li>Cửa hàng quần áo, hiệu thuốc, bác sĩ: <strong>Chủ đề 8</strong>, có hai bài ghép hình bằng chữ để tập trước khi nghe.</li></ul>"),
  ],
  "a1-kb-nghe-do": [
    doan("<p>Bài kiểm tra này là một phần Nghe trọn vẹn như trong đề DELF A1: <strong>bốn tài liệu, 20 phút, 25 điểm</strong>. Nên làm sau bốn bài học Nghe, ở nơi yên tĩnh, có tai nghe thì tốt.</p>"),
    doan("<h3>Làm như trong phòng thi</h3><ol><li><strong>Bấm nghe một lần rồi để chạy đến hết.</strong> File âm thanh chạy khoảng 13 phút, đã có sẵn hai lượt nghe và thời gian đọc câu hỏi; phần còn lại để bạn xem lại bài.</li><li><strong>Đừng tua lại:</strong> trong phòng thi không làm được việc đó.</li><li><strong>Trong lúc im lặng,</strong> đọc câu hỏi của tài liệu tiếp theo.</li><li><strong>Câu trả lời ngắn</strong> chỉ cần thông tin: một ngày, một giờ, một giá.</li></ol>"),
    bang(["Tài liệu", "Điểm", "Sai nhiều thì học lại"], [
      ["1. Thông báo nơi công cộng", "4", "Nghe bài 2: thông báo nơi công cộng"],
      ["2. Tin nhắn của bạn bè", "5", "Nghe bài 3: tin nhắn thoại"],
      ["3. Tin nhắn của cơ quan, cửa hàng", "6", "Nghe bài 3, và Nghe bài 1 nếu sai số"],
      ["4. Năm hội thoại, sáu hình", "10", "Nghe bài 4: ghép hội thoại với hình"],
    ]),
    doan("<p>Dưới 5/25 là dưới mức tối thiểu của một kỹ năng DELF: nên học lại cả bốn bài rồi đo lại.</p>"),
  ],
};
