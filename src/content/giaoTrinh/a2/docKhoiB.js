/* Khối B « Luyện sâu từng kỹ năng » của Giáo trình A2, phần Đọc (28/12/2026, docs/dan-y-khoi-B-A2.md).
 * Khuôn một bài: dạng bài trong đề → làm từng bước → bài làm mẫu → bẫy hay gặp → tự kiểm → ôn lại ở đâu.
 * Không dạy từ vựng, ngữ pháp mới. Bài làm mẫu và ví dụ trong bảng bẫy phải có cho CẢ HAI bản (TP, JR).
 * Bảng « Ôn lại » trỏ TÊN BÀI HỌC, check:giaotrinh canh. Bài tập: scripts/nhap/gtA2/khoiBDoc.mjs. */
import { doan, bang, luuY } from "./khoi.js";

/* Bảng chỉ để tra, không sinh bài nhớ từ. */
export const traCuu = (cot, hang, dt) => ({ ...bang(cot, hang, dt), traCuu: true });
export const mau = (html, dt) => doan(`<h3>Bài làm mẫu</h3>${html}`, dt);
const bay = (...hang) => traCuu(["Trả lời sai", "Vì sao sai", "Sửa"], hang);
export const onLai = (...hang) => traCuu(["Còn sai ở", "Ôn lại"], hang);
export const tuKiem = (...ds) => ({ loai: "tuDanhGia", muc: ds.map((fr, i) => ({ ma: `m${i + 1}`, fr, vi: "" })) });

export const KHOI_KB_DOC = {
  "a2-kb-doc-1": [
    luuY("Dạng bài trong đề", "<strong>Bài 1</strong> của phần Đọc: sáu tài liệu ngắn (tin rao, áp phích, hoạt động) và tám người. Mỗi tài liệu hợp với một người, <strong>hai người bị thừa</strong>. Tổng <strong>6 điểm</strong>, nên làm trong khoảng 6 phút."),
    doan("<h3>Làm bài từng bước</h3><ol><li><strong>Đọc tám người trước.</strong> Với mỗi người, gạch chân việc họ cần và <strong>điều kiện</strong>: tuổi, ngày giờ, tiền, trình độ.</li><li><strong>Đọc từng tài liệu,</strong> tìm người có cùng nhu cầu. Tin rao hiếm khi dùng lại đúng từ của người đó.</li><li><strong>Kiểm từng điều kiện.</strong> Sai một điều kiện là loại, dù chủ đề rất khớp.</li><li><strong>Làm cặp chắc chắn trước,</strong> gạch tên đã dùng, rồi mới quay lại cặp khó.</li><li><strong>Nhìn lại hai người thừa:</strong> với mỗi người, nói được vì sao không tài liệu nào hợp.</li></ol>"),
    mau("<p><strong>Tin A.</strong> <em>Cours de natation pour adultes, le samedi matin. Il faut déjà savoir nager.</em></p><p><strong>Tin B.</strong> <em>Particulier vend petite voiture, parfaite pour la ville. 2 500 €, à discuter.</em></p>", "TP"),
    traCuu(["Người", "Hợp với", "Vì sao"], [
      ["Irène travaille du lundi au vendredi. Elle nage bien et elle veut progresser.", "Tin A", "Rảnh thứ Bảy và đã biết bơi: đủ cả hai điều kiện"],
      ["Paulo a peur de l'eau et il cherche un cours de natation.", "Không tin nào", "Đúng chủ đề nhưng tin A đòi đã biết bơi"],
      ["Sonia n'a pas beaucoup d'argent et elle en a assez du bus.", "Tin B", "Không có chữ voiture, nhưng chán xe buýt là cần xe; giá còn thương lượng được"],
      ["Marc doit transporter des meubles ce week-end.", "Không tin nào", "Xe nhỏ để đi trong phố, không chở được đồ đạc"],
    ], "TP"),
    mau("<p><strong>Tin A.</strong> <em>Stage de skate pour débutants, pendant les vacances. De 10 à 13 ans. Casque obligatoire.</em></p><p><strong>Tin B.</strong> <em>Le journal du collège cherche des élèves qui aiment écrire. Réunion le jeudi midi.</em></p>", "JR"),
    traCuu(["Người", "Hợp với", "Vì sao"], [
      ["Lola a onze ans. Elle n'a jamais fait de skate, mais elle a un casque.", "Tin A", "Đủ cả ba điều kiện: tuổi, mới tập, có mũ bảo hiểm"],
      ["Mathis a quinze ans et il adore le skate.", "Không tin nào", "Đúng sở thích nhưng quá tuổi"],
      ["Karima invente des histoires et elle mange à la cantine tous les jours.", "Tin B", "Không có chữ écrire, nhưng bịa chuyện là thích viết; buổi trưa đang ở trường"],
      ["Enzo cherche un journal à lire en français.", "Không tin nào", "Câu lạc bộ cần người viết, không phải người đọc"],
    ], "JR"),
    doan("<h3>Bẫy hay gặp</h3>"),
    bay(
      ["[TP] Ghép Paulo với lớp bơi", "Chỉ nhìn chủ đề natation", "Đọc tiếp câu sau: Il faut déjà savoir nager"],
      ["[JR] Ghép Mathis với lớp ván trượt", "Chỉ nhìn sở thích skate", "So tuổi: 10 à 13 ans, Mathis đã 15"],
      ["[TP] Ghép Marc với tin bán xe", "Thấy chuyện chở đồ là nghĩ tới xe", "Xét xem chiếc xe trong tin có làm được việc đó không"],
      ["[JR] Ghép Enzo với tờ báo của trường", "Thấy cùng một chữ journal", "Hỏi: người này muốn làm gì với tờ báo?"],
      ["Bỏ trống vì không thấy từ giống nhau", "Tài liệu nói cùng ý bằng từ khác", "Tìm nghĩa: gratuit và ne pas dépenser, débutant và jamais fait"],
      ["Dùng một người cho hai tài liệu", "Chưa gạch tên đã dùng", "Mỗi người chỉ dùng một lần, và luôn thừa đúng hai người"],
    ),
    tuKiem("... gạch được điều kiện của từng người trước khi đọc tài liệu", "... loại một cặp đúng chủ đề nhưng sai điều kiện", "... ghép được khi hai bên dùng từ khác nhau", "... nói được vì sao hai người còn lại bị thừa"),
    onLai(
      ["Cách ghép, cách loại trừ", "Chủ đề 3: Đọc bài 1: ghép người với quảng cáo, thông tin"],
      ["Tin về nhà ở, dịch vụ", "Chủ đề 3: Dịch vụ trong khu"],
      ["Điều kiện: chỉ, không còn, chưa", "Chủ đề 8: Câu chỉ sự giới hạn (La restriction ne... que) • Chủ đề 4: Các dạng phủ định (La négation)"],
    ),
  ],

  "a2-kb-doc-2": [
    luuY("Dạng bài trong đề", "<strong>Bài 2</strong> của phần Đọc: một bức thư hoặc email, sáu câu chọn A, B, C, <strong>6 điểm</strong>. Nên làm trong khoảng 7 phút."),
    doan("<h3>Làm bài từng bước</h3><ol><li><strong>Đọc dòng Objet, lời chào, chữ ký:</strong> ai viết cho ai, thân hay lịch sự.</li><li><strong>Tìm lý do viết thư.</strong> Lý do có thể nằm ở đoạn giữa hoặc cuối: <em>est-ce que tu pourrais… ?</em>, <em>j'ai pensé à toi</em>.</li><li><strong>Ghi ai làm việc gì,</strong> mỗi người một dòng. Đề rất hay hỏi việc của người này và đưa việc của người khác làm phương án sai.</li><li><strong>Đặt mỗi việc vào thời gian của nó:</strong> đã làm, đang làm, sẽ làm.</li><li><strong>Tìm cách nói khác.</strong> Đáp án đúng thường không chép lại từ trong thư.</li></ol>"),
    mau("<p><em>Bonjour Hoa, je pars trois semaines au Canada pour mon travail. Mon frère viendra nourrir le chat, mais il est allergique aux fleurs ! Est-ce que tu pourrais arroser mes plantes le dimanche ? La gardienne te donnera la clé. Je voulais t'appeler, mais mon téléphone est tombé dans l'eau hier. Bises, Laure</em></p>", "TP"),
    traCuu(["Câu hỏi", "Đáp án", "Vì sao"], [
      ["Pourquoi Laure écrit-elle ?", "Pour demander un service", "Lý do ở câu Est-ce que tu pourrais… ?, không phải ở chuyến đi"],
      ["Que doit faire Hoa ?", "S'occuper des plantes", "Con mèo là việc của em trai Laure"],
      ["Où Hoa trouvera-t-elle la clé ?", "Chez la gardienne", "La gardienne te donnera la clé"],
      ["Pourquoi Laure n'a-t-elle pas téléphoné ?", "Son téléphone ne marche plus", "Thư chỉ nói máy rơi xuống nước, đáp án nói kết quả"],
    ], "TP"),
    mau("<p><em>Salut Khoa, samedi, on fait un match de foot au parc avec ma classe. Théo devait être le gardien, mais il est malade. J'ai tout de suite pensé à toi ! Ma mère peut venir te chercher à 14 h et mon cousin te prêtera des gants. Après, on mangera des glaces : c'est l'équipe qui perd qui paie ! Réponds-moi vite. Lucas</em></p>", "JR"),
    traCuu(["Câu hỏi", "Đáp án", "Vì sao"], [
      ["Pourquoi Lucas écrit-il ?", "Pour trouver un joueur", "Lý do ở câu J'ai tout de suite pensé à toi, sau khi báo Théo ốm"],
      ["Comment Khoa ira-t-il au parc ?", "En voiture, avec la mère de Lucas", "Ma mère peut venir te chercher"],
      ["Qui a des gants pour Khoa ?", "Le cousin de Lucas", "Thư có ba người giúp; chỉ người em họ cho mượn găng tay"],
      ["Qui achètera les glaces ?", "Les perdants", "l'équipe qui perd được nói gọn thành les perdants"],
    ], "JR"),
    doan("<h3>Bẫy hay gặp</h3>"),
    bay(
      ["[TP] Chọn « Pour raconter son voyage »", "Lấy câu đầu làm lý do viết thư", "Hỏi: người viết muốn người nhận làm gì?"],
      ["[JR] Chọn « Pour donner des nouvelles de Théo »", "Lấy một chi tiết làm lý do viết thư", "Hỏi: người viết muốn người nhận làm gì?"],
      ["[TP] Chọn « Nourrir le chat »", "Có trong thư nhưng là việc của người khác", "Đọc chủ ngữ: Mon frère viendra nourrir le chat"],
      ["[JR] Chọn « La mère de Lucas » cho đôi găng", "Có trong thư nhưng là việc của người khác", "Đọc chủ ngữ: mon cousin te prêtera des gants"],
      ["Lẫn việc định làm với việc đã làm", "Bỏ qua thì của động từ", "je voulais t'appeler là định gọi; je t'ai appelé mới là đã gọi"],
      ["Chọn phương án có nhiều chữ giống thư nhất", "Người ra đề cố ý chép chữ vào phương án sai", "Đọc cả phương án, đúng từng phần mới chọn"],
    ),
    tuKiem("... nói được lý do viết thư trong một câu", "... kể được mỗi người trong thư làm việc gì", "... phân biệt việc đã làm, định làm và sẽ làm", "... nhận ra đáp án nói lại bằng từ khác"),
    onLai(
      ["Lý do viết thư, thư của người quen", "Chủ đề 2: Đọc bài 2: thư và email"],
      ["Thư của trung tâm, công ty, nhà trường", "Chủ đề 7: Đọc bài 2: email công việc, nhà trường"],
      ["Việc đã làm, cảnh, thói quen cũ", "Chủ đề 2: Phối hợp hai thì quá khứ (Passé composé et imparfait)"],
      ["Ai làm cho ai: lui, leur, me, te", "Chủ đề 6: Đại từ bổ ngữ gián tiếp (Les pronoms COI)"],
    ),
  ],

  "a2-kb-doc-3": [
    luuY("Dạng bài trong đề", "<strong>Bài 3</strong> của phần Đọc: một tờ hướng dẫn hoặc bản nội quy, sáu câu chọn A, B, C, <strong>6 điểm</strong>. Nên làm trong khoảng 7 phút. Câu hỏi hay đặt bạn vào một tình huống: <em>Vous avez perdu votre clé. Que faites-vous ?</em>"),
    doan("<h3>Làm bài từng bước</h3><ol><li><strong>Đọc các tiêu đề nhỏ</strong> (in đậm) để biết thông tin nào nằm ở đâu. Chưa cần đọc hết.</li><li><strong>Đọc câu hỏi, chọn đúng mục</strong> rồi mới đọc kỹ mục đó.</li><li><strong>Xếp mỗi quy định vào một trong ba ô:</strong> được phép, bắt buộc, bị cấm.</li><li><strong>Khoanh từ làm đổi nghĩa:</strong> <em>sauf, seulement, jamais, avant, à partir de, plus de</em>.</li><li><strong>Với câu tình huống,</strong> lấy số của người trong đề (tuổi, giờ, ngày) so với số trong quy định.</li></ol>"),
    traCuu(["Được phép", "Bắt buộc", "Bị cấm"], [
      ["vous pouvez…", "vous devez…", "vous ne pouvez pas…"],
      ["… est autorisé, accepté", "il faut…, … est obligatoire", "il ne faut pas…, … est interdit"],
      ["c'est possible, si vous voulez", "Rendez la clé. (mệnh lệnh)", "Ne courez pas. (mệnh lệnh phủ định)"],
    ]),
    mau("<p><strong>Laverie de l'immeuble.</strong> <em>Elle est ouverte de 7 h à 21 h, sauf le dimanche. Une machine coûte 3 €. Payez par carte : la laverie n'accepte pas les pièces. Ne laissez pas votre linge plus d'une heure après la fin. Une machine est en panne ? N'appelez pas le gardien, téléphonez au numéro sur la porte.</em></p>", "TP"),
    traCuu(["Câu hỏi", "Đáp án", "Vì sao"], [
      ["Quand pouvez-vous laver votre linge ?", "Le samedi, à 20 h", "Mở mọi ngày trừ Chủ nhật, tới 21 giờ"],
      ["Vous n'avez que des pièces. Que se passe-t-il ?", "Vous ne pouvez pas payer", "n'accepte pas les pièces: chỉ nhận thẻ"],
      ["Votre machine a fini à 10 h. Quand reprenez-vous votre linge ?", "Avant 11 h", "Không quá một giờ sau khi giặt xong"],
      ["La machine ne marche pas. Que faites-vous ?", "J'appelle le numéro sur la porte", "Đọc cả câu: phần đầu cấm, phần sau mới là việc phải làm"],
    ], "TP"),
    mau("<p><strong>La salle de musique du collège.</strong> <em>Vous pouvez y venir de 12 h à 14 h, sauf le mercredi. Inscrivez-vous la veille, sur la feuille devant la porte. La batterie est réservée aux élèves de plus de treize ans. Il est interdit de manger, mais une bouteille d'eau est autorisée. Avant de sortir, rangez les instruments et rendez la clé au surveillant.</em></p>", "JR"),
    traCuu(["Câu hỏi", "Đáp án", "Vì sao"], [
      ["Quand pouvez-vous aller dans la salle ?", "Le jeudi, à 13 h", "Mỗi trưa trừ thứ Tư"],
      ["Vous voulez venir vendredi. Quand vous inscrivez-vous ?", "Jeudi", "la veille là ngày hôm trước"],
      ["Vous avez douze ans. Qu'est-ce que vous ne pouvez pas faire ?", "Jouer de la batterie", "Trống chỉ dành cho học sinh trên mười ba tuổi"],
      ["Qu'est-ce que vous pouvez apporter ?", "De l'eau", "Sau mais là điều được phép, dù đầu câu là điều cấm"],
    ], "JR"),
    doan("<h3>Bẫy hay gặp</h3>"),
    bay(
      ["[TP] Trả lời « J'appelle le gardien »", "Đọc thấy gardien là chọn, bỏ qua N'appelez pas", "Với mệnh lệnh, nhìn trước động từ có Ne không"],
      ["[JR] Trả lời « Je mange un sandwich »", "Đọc thấy manger là chọn, bỏ qua interdit", "Khoanh interdit, ne… pas trước khi đọc phần còn lại"],
      ["[TP] Trả lời « Le dimanche, à 10 h »", "10 giờ nằm trong giờ mở cửa, nhưng quên sauf", "Đọc tới hết câu có giờ mở cửa"],
      ["[JR] Trả lời « Le mercredi, à 13 h »", "13 giờ nằm trong giờ mở cửa, nhưng quên sauf", "Đọc tới hết câu có giờ mở cửa"],
      ["Coi người đúng mười hai tuổi là « plus de douze ans »", "plus de 12 ans là trên 12 tuổi", "So số cẩn thận: plus de, moins de, à partir de"],
      ["Trả lời theo thói quen ở nơi bạn sống", "Quy định trong tờ giấy có thể khác", "Chỉ ra được dòng nào nói điều đó thì mới chọn"],
    ),
    tuKiem("... tìm đúng mục nhờ tiêu đề in đậm", "... phân biệt được phép, bắt buộc, bị cấm", "... không bỏ sót sauf, seulement, jamais, plus de", "... áp quy định vào tuổi, giờ, ngày của người trong đề"),
    onLai(
      ["Cách làm bài nội quy", "Chủ đề 6: Đọc bài 3: chỉ dẫn, nội quy"],
      ["Các bước của công thức, hướng dẫn", "Chủ đề 4: Đọc bài 3: công thức, hướng dẫn"],
      ["Câu mệnh lệnh có đại từ", "Chủ đề 6: Mệnh lệnh thức với đại từ (L'impératif et les pronoms)"],
      ["Bắt buộc và lời khuyên", "Chủ đề 6: Lời khuyên và sự bắt buộc (Le conseil et l'obligation)"],
      ["Câu cấm viết bằng nguyên mẫu", "Chủ đề 8: Phủ định động từ nguyên mẫu (La négation de l'infinitif)"],
    ),
  ],

  "a2-kb-doc-4": [
    luuY("Dạng bài trong đề", "<strong>Bài 4</strong> của phần Đọc: một bài báo ngắn, câu chọn A, B, C kèm vài câu <strong>Vrai / Faux</strong>, <strong>7 điểm</strong>, bài nhiều điểm nhất. Nên dành khoảng 9 phút. Câu Vrai / Faux chỉ cần chọn, <strong>không phải chép câu chứng minh</strong>."),
    doan("<h3>Làm bài từng bước</h3><ol><li><strong>Đọc tiêu đề và đoạn đầu,</strong> nói chủ đề bằng một câu của bạn. Câu hỏi đầu tiên thường hỏi đúng điều này.</li><li><strong>Ghi ở lề mỗi đoạn nói gì,</strong> hai hoặc ba từ là đủ: <em>ý tưởng, cách làm, lời kể, dự định</em>.</li><li><strong>Làm câu hỏi theo thứ tự.</strong> Câu hỏi thường đi cùng chiều với bài báo.</li><li><strong>Với câu Vrai / Faux,</strong> cắt câu thành từng mẩu rồi kiểm từng mẩu: ai, việc gì, bao nhiêu, khi nào.</li><li><strong>Kiểm lại lời trong « ».</strong> Đó là ý kiến của một người, không phải của mọi người.</li></ol>"),
    mau("<p><em>À Lormont, le bus 7 s'est arrêté pendant deux mois à cause de travaux. Alors, Nadine Petit, une habitante, a proposé à ses voisins de partager leurs voitures. Quinze personnes ont dit oui. « Au début, je ne connaissais personne. Maintenant, nous dînons ensemble ! » raconte-t-elle. Le bus est revenu en mars, mais la moitié du groupe continue.</em></p>", "TP"),
    traCuu(["Vrai ou faux ?", "Kiểm từng mẩu", "Đáp án"], [
      ["Le bus 7 ne roule plus.", "Đã dừng hai tháng, nhưng est revenu en mars", "Faux"],
      ["Nadine connaissait déjà ses voisins.", "Au début, je ne connaissais personne", "Faux"],
      ["Certains voisins partagent encore leur voiture.", "la moitié du groupe continue: một nửa là certains", "Vrai"],
      ["Tout le groupe continue.", "Đúng việc, sai số lượng: chỉ một nửa", "Faux"],
    ], "TP"),
    mau("<p><em>Au collège de Port-Louis, une classe de cinquième a passé une semaine sans téléphone. L'idée venait des élèves ! Le premier jour, Bastien a cherché le sien dix fois dans sa poche. « Le soir, je m'ennuyais, alors j'ai appris un jeu de cartes avec ma grand-mère », raconte-t-il. À la fin, presque tous les élèves ont réussi. La classe recommencera en mai, avec les parents.</em></p>", "JR"),
    traCuu(["Vrai ou faux ?", "Kiểm từng mẩu", "Đáp án"], [
      ["Les professeurs ont eu cette idée.", "L'idée venait des élèves", "Faux"],
      ["Bastien a joué avec quelqu'un de sa famille.", "avec ma grand-mère: bà là người trong nhà", "Vrai"],
      ["Tous les élèves ont réussi.", "Đúng việc, sai số lượng: presque tous", "Faux"],
      ["Les parents ont déjà essayé.", "La classe recommencera en mai, avec les parents: việc sắp tới", "Faux"],
    ], "JR"),
    doan("<h3>Bẫy hay gặp</h3>"),
    bay(
      ["[TP] Chọn « Un article sur les travaux »", "Lấy một chi tiết của câu đầu làm chủ đề", "Chủ đề là điều được nhắc ở mọi đoạn: láng giềng đi chung xe"],
      ["[JR] Chọn « Un article sur les jeux de cartes »", "Lấy một chi tiết làm chủ đề", "Chủ đề là điều được nhắc ở mọi đoạn: một tuần không điện thoại"],
      ["Chọn Vrai vì có nhiều chữ giống bài", "Câu Faux hay chép gần nguyên câu rồi đổi một từ", "Tìm từ bị đổi: tous, toujours, seulement, déjà"],
      ["Lẫn dự định với việc đã làm", "Bỏ qua futur simple", "recommencera, ouvrira: chưa xảy ra"],
      ["Trả lời theo điều bạn biết ngoài đời", "Đề chỉ hỏi bài báo", "Đặt ngón tay vào dòng chứng minh rồi mới chọn"],
      ["Bỏ trống câu Vrai / Faux khi không chắc", "Sai không bị trừ điểm", "Luôn chọn một phương án"],
    ),
    tuKiem("... nói được chủ đề bài báo trong một câu", "... kiểm từng mẩu của câu Vrai / Faux", "... để ý tous, presque, la moitié, seulement", "... phân biệt việc đã qua, đang diễn ra và sắp tới"),
    onLai(
      ["Cách làm bài báo", "Chủ đề 9: Đọc bài 4: bài báo ngắn"],
      ["Trước đây và bây giờ", "Chủ đề 2: Thì quá khứ chưa hoàn thành (L'imparfait)"],
      ["Việc sắp tới", "Chủ đề 5: Thì tương lai đơn: động từ bất quy tắc (Le futur simple des verbes irréguliers)"],
      ["Nguyên nhân, kết quả", "Chủ đề 9: Giới từ chỉ nguyên nhân (À cause de, grâce à) • Chủ đề 9: Hệ quả (La conséquence)"],
      ["Ý kiến của người trong bài", "Chủ đề 8: Nêu ý kiến (L'expression de l'opinion)"],
    ),
  ],

  "a2-kb-doc-do": [
    doan("<p>Bài kiểm tra này là một phần Đọc trọn vẹn như trong đề DELF A2: <strong>bốn tài liệu, 30 phút, 25 điểm</strong>. Nên làm sau bốn bài học Đọc, làm một mạch, không tra từ điển.</p>"),
    luuY("Chia thời gian", "Tài liệu 1: 6 phút • Tài liệu 2: 7 phút • Tài liệu 3: 7 phút • Tài liệu 4: 9 phút • 1 phút cuối để xem có câu nào bỏ trống không."),
    traCuu(["Tài liệu", "Điểm", "Sai nhiều thì học lại"], [
      ["Document 1: tin rao và tám người", "6", "Khối B: Đọc bài 1: ghép người với thông tin"],
      ["Document 2: email", "6", "Khối B: Đọc bài 2: thư và email"],
      ["Document 3: nội quy", "6", "Khối B: Đọc bài 3: hướng dẫn, nội quy"],
      ["Document 4: bài báo", "7", "Khối B: Đọc bài 4: bài báo, Vrai / Faux"],
    ]),
    traCuu(["Kết quả", "Nên làm gì"], [
      ["Dưới 5/25", "Dưới mức tối thiểu của một kỹ năng DELF: học lại cả bốn bài Đọc rồi đo lại"],
      ["Từ 5 đến dưới 12,5", "Học lại bài ứng với tài liệu sai nhiều nhất"],
      ["Từ 12,5 đến 20", "Xem lại từng câu sai: do không hiểu từ hay do bẫy?"],
      ["Trên 20", "Phần Đọc đã vững, chuyển sang kỹ năng khác"],
    ]),
  ],
};
