import { tr } from "../../shared/i18n.jsx";

/* Nội dung các khung viết (25/12). Danh sách khung của từng trình độ và luật chọn theo lời đề: shared/khungViet.js.
 * Mỗi khung là các phần của một bài đúng thể loại: tên phần, việc phải làm, mẫu câu bấm vào là chèn. Mẫu câu là tiếng
 * Pháp vừa trình độ, không dịch. `noi` nối các ô khi ghép; `dong` = khung theo từng dòng, số dòng đọc trong đề. */
const p = (ten, goiY, cau = []) => ({ ten, goiY, cau });

export function KHUNG(cap) {
  const A1 = cap === "A1", B1 = cap === "B1", TCF = cap === "TCF";
  const than = p(tr("Trả lời các ý của đề", "Réponse à la consigne", "Answering the task"), tr("Lần lượt từng ý đề hỏi, mỗi ý một hai câu.", "Reprenez chaque point de la consigne, une ou deux phrases par point.", "Take each point of the task, one or two sentences each."),
    A1 ? ["Il y a", "J'ai", "C'est", "et", "mais", "parce que"] : ["D'abord,", "Ensuite,", "Je te propose de", "parce que", "mais", "Enfin,"]);
  const kyTen = p(tr("Lời kết và ký tên", "Formule finale et signature", "Closing and signature"), tr("Một câu chào rồi tên của bạn.", "Une formule amicale, puis votre prénom.", "A friendly closing, then your name."), ["À bientôt !", "Bises,", "Bonne journée !", "Amitiés,"]);
  return {
    /* ── A1 ── */
    cau: { ten: tr("Viết từng câu", "Phrases à écrire", "Separate sentences"), dong: "cau", noi: " " },
    cau_hoi: { ten: tr("Viết câu hỏi", "Questions à poser", "Questions to ask"), dong: "cau_hoi", noi: "\n", cau: ["Qui", "Où", "Quand", "Comment", "Combien de", "À quelle heure", "Pourquoi", "Est-ce que"] },
    hoi_thoai: { ten: tr("Hội thoại", "Dialogue", "Dialogue"), dong: "hoi_thoai", noi: "\n", cau: ["Bonjour,", "Je voudrais", "Bien sûr.", "C'est combien ?", "Voilà.", "Merci, au revoir !"] },
    phieu: { ten: tr("Điền phiếu", "Fiche à compléter", "Form to fill in"), dong: "phieu", noi: "\n" },
    mo_ta: { ten: tr("Giới thiệu, miêu tả", "Présentation, description", "Introduction, description"), noi: " ", o: [
      p(tr("Giới thiệu", "Présentation", "Introduction"), tr("Bạn viết về ai, về nơi nào hay việc gì?", "De qui, de quel lieu ou de quoi parlez-vous ?", "Who, what place or what are you writing about?"), ["Je m'appelle", "J'ai", "Il s'appelle", "Elle a", "J'habite à", "C'est"]),
      p(tr("Chi tiết", "Détails", "Details"), tr("Trả lời từng thông tin đề hỏi.", "Donnez chaque information demandée.", "Give each piece of information asked for."), ["Il y a", "Il est", "Elle est", "D'abord,", "Après,", "À huit heures,"]),
      p(tr("Sở thích hoặc cảm nhận", "Goûts ou impression", "Likes or impressions"), tr("Thêm một câu nói bạn thích gì, vì sao.", "Ajoutez une phrase : ce que vous aimez et pourquoi.", "Add a sentence: what you like and why."), ["J'aime", "Je n'aime pas", "parce que", "C'est très"]),
    ] },
    buu_thiep: { ten: tr("Bưu thiếp", "Carte postale", "Postcard"), o: [
      p(tr("Lời chào", "Salutation", "Greeting"), tr("Chào người nhận bằng tên.", "Saluez le destinataire par son prénom.", "Greet the reader by name."), ["Salut", "Cher", "Chère", "Coucou"]),
      p(tr("Bạn đang ở đâu, thời tiết", "Le lieu et le temps", "Place and weather"), tr("Nơi bạn đang nghỉ và thời tiết ở đó.", "Dites où vous êtes et quel temps il fait.", "Say where you are and what the weather is like."), ["Je suis à", "Je suis en vacances", "Il fait beau", "Il y a du soleil", "Il pleut"]),
      p(tr("Các hoạt động", "Les activités", "Activities"), tr("Bạn làm gì ở đó, bạn thấy thế nào.", "Racontez vos activités et votre impression.", "Say what you do there and how you like it."), ["Le matin,", "L'après-midi,", "Je visite", "On mange", "C'est super !"]),
      kyTen,
    ] },
    quang_cao: { ten: tr("Rao vặt", "Petite annonce", "Small ad"), noi: "\n", o: [
      p(tr("Tiêu đề", "Titre", "Title"), tr("Vài từ nói bạn tìm hoặc cho gì.", "Quelques mots : ce que vous cherchez ou proposez.", "A few words: what you want or offer."), ["Cherche", "À adopter :", "À vendre :"]),
      p(tr("Miêu tả", "Description", "Description"), tr("Tên, tuổi, hình dáng, tính cách.", "Nom, âge, physique, caractère.", "Name, age, looks, character."), ["Il s'appelle", "Il a", "Il est", "Il aime"]),
      p(tr("Liên hệ", "Contact", "Contact"), tr("Gọi hoặc viết cho ai.", "Qui appeler ou à qui écrire.", "Who to call or write to."), ["Appelez", "Écrivez à", "Merci !"]),
    ] },
    cong_thuc: { ten: tr("Công thức món ăn", "Recette", "Recipe"), noi: "\n", o: [
      p(tr("Tên món", "Nom du plat", "Name of the dish"), tr("Tên món và cho mấy người.", "Le nom du plat et le nombre de personnes.", "The dish and how many people it serves."), ["Pour", "personnes"]),
      p(tr("Nguyên liệu", "Ingrédients", "Ingredients"), tr("Mỗi nguyên liệu kèm số lượng.", "Chaque ingrédient avec sa quantité.", "Each ingredient with its quantity."), ["200 grammes de", "un kilo de", "un peu de", "deux"]),
      p(tr("Các bước", "Préparation", "Steps"), tr("Kể các bước theo thứ tự.", "Donnez les étapes dans l'ordre.", "Give the steps in order."), ["D'abord,", "Ensuite,", "Enfin,", "Coupez", "Mélangez"]),
    ] },
    danh_sach: { ten: tr("Danh sách đi chợ", "Liste de courses", "Shopping list"), noi: "\n", o: [
      p(tr("Đồ cần mua", "Produits", "Items"), tr("Mỗi dòng một món, kèm số lượng.", "Un produit par ligne, avec la quantité.", "One item per line, with its quantity."), ["un kilo de", "une bouteille de", "un paquet de", "une boîte de"]),
      p(tr("Mua ở đâu", "Magasins", "Shops"), tr("Món nào mua ở cửa hàng nào.", "Dites où acheter chaque produit.", "Say where to buy each item."), ["à la boulangerie", "au marché", "au supermarché", "à la boucherie"]),
    ] },
    /* ── A1, A2 ── */
    thu: { ten: tr("Tin nhắn, thư cho bạn bè", "Message, lettre amicale", "Message, friendly letter"), o: [
      p(tr("Lời chào mở đầu", "Salutation et ouverture", "Greeting and opening"), tr("Chào người nhận, nói vì sao bạn viết.", "Saluez le destinataire et dites pourquoi vous écrivez.", "Greet the reader and say why you're writing."), A1 ? ["Salut", "Bonjour", "Cher", "Chère", "Comment ça va ?"] : ["Cher", "Chère", "Merci pour ton message.", "Félicitations !", "Je t'écris pour"]),
      than,
      p(tr("Câu hỏi hoặc hẹn gặp", "Question ou rendez-vous", "Question or meeting"), tr("Hỏi lại người nhận hoặc hẹn ngày giờ, nếu hợp với đề.", "Posez une question ou proposez un rendez-vous, si le sujet s'y prête.", "Ask a question or suggest a time, if it fits the task."), ["Tu es libre", "On se retrouve", "Tu peux venir ?", "À quelle heure", "Et toi ?"]),
      kyTen,
    ] },
    /* ── A2 ── */
    ke: { ten: tr("Kể một sự việc", "Récit d'un événement", "Telling about an event"), o: [
      p(tr("Hoàn cảnh", "La situation", "The situation"), tr("Khi nào, ở đâu, với ai. Tả bằng imparfait.", "Quand, où, avec qui. Décrivez à l'imparfait.", "When, where, with whom. Describe in the imparfait."), ["Le week-end dernier,", "Quand j'étais petit(e),", "J'étais avec", "Il faisait", "Il y avait"]),
      p(tr("Diễn biến", "Les événements", "What happened"), tr("Kể theo thứ tự, dùng passé composé.", "Racontez dans l'ordre, au passé composé.", "Tell it in order, in the passé composé."), ["D'abord,", "Ensuite,", "Tout à coup,", "Nous sommes allés", "J'ai vu", "Enfin,"]),
      p(tr("Cảm nhận", "Vos impressions", "Your impressions"), tr("Bạn thấy thế nào và vì sao.", "Dites ce que vous avez ressenti et pourquoi.", "Say how you felt and why."), ["C'était", "J'ai adoré", "J'ai trouvé ça", "parce que", "J'étais content(e)"]),
    ] },
    yeu_cau: { ten: tr("Thư xin lỗi, từ chối, nhờ việc", "Excuses, refus, demande", "Apology, refusal, request"), o: [
      p(tr("Lời chào, cảm ơn", "Salutation, remerciement", "Greeting, thanks"), tr("Chọn tu hoặc vous theo người nhận.", "Choisissez tu ou vous selon le destinataire.", "Choose tu or vous depending on the reader."), ["Bonjour Monsieur,", "Bonjour Madame,", "Chère", "Merci pour ton invitation."]),
      p(tr("Vấn đề hoặc lý do", "Le problème ou la raison", "Problem or reason"), tr("Nói rõ chuyện gì xảy ra, vì sao.", "Expliquez ce qui se passe et pourquoi.", "Explain what is happening and why."), ["Je suis désolé(e),", "Malheureusement,", "Je ne peux pas", "parce que", "depuis"]),
      p(tr("Đề nghị", "Demande ou proposition", "Request or proposal"), tr("Nhờ một việc cụ thể hoặc hẹn dịp khác.", "Faites une demande précise ou proposez une autre date.", "Make a clear request or suggest another date."), ["Est-ce que vous pourriez", "Pourriez-vous", "Je te propose", "On pourrait", "Est-ce possible"]),
      p(tr("Lời kết và ký tên", "Formule finale et signature", "Closing and signature"), tr("Cảm ơn trước, chào và ký tên.", "Remerciez, saluez et signez.", "Thank, close and sign."), ["Merci d'avance.", "Cordialement,", "Encore désolé(e) !", "À bientôt,"]),
    ] },
    cam_nhan: { ten: tr("Nêu cảm nhận, đánh giá", "Donner son avis", "Giving a review"), o: [
      p(tr("Bạn đánh giá gì", "Le sujet", "What you are reviewing"), tr("Tên, ở đâu, khi nào.", "Le nom, le lieu, le moment.", "Name, place, time."), ["J'ai vu", "J'ai lu", "La semaine dernière,", "C'est l'histoire de"]),
      p(tr("Điều bạn thích", "Points positifs", "What you liked"), tr("Ít nhất một lý do.", "Au moins une raison.", "At least one reason."), ["J'ai adoré", "J'ai bien aimé", "C'était", "parce que"]),
      p(tr("Điều chưa thích", "Points négatifs", "What you liked less"), tr("Nếu có, nói ngắn gọn.", "S'il y en a, en quelques mots.", "If any, briefly."), ["Par contre,", "Je n'ai pas aimé", "C'était un peu trop"]),
      p(tr("Lời khuyên", "Conseil", "Advice"), tr("Bạn có khuyên người khác không?", "Le conseillez-vous ?", "Would you recommend it?"), ["Je te conseille", "Je vous conseille", "Il faut absolument"]),
    ] },
    /* ── B1 ── */
    y_kien: { ten: tr("Nêu ý kiến (diễn đàn, bài báo)", "Prise de position (forum, article)", "Opinion (forum, article)"), o: [
      p("Introduction", tr("Nhắc lại chủ đề và nói rõ ý kiến của bạn.", "Rappelez le sujet et donnez clairement votre opinion.", "State the topic and give your opinion clearly."), ["Bonjour à tous,", "J'ai lu avec intérêt", "À mon avis,", "Je pense que", "Je suis pour"]),
      p(tr("Ý thứ nhất và ví dụ", "Première idée et exemple", "First idea and example"), tr("Một lý do, kèm việc bạn đã trải qua.", "Une raison et un exemple vécu.", "A reason and an example from your life."), ["D'abord,", "En effet,", "Par exemple,", "Quand j'étais"]),
      p(tr("Ý thứ hai và ví dụ", "Deuxième idée et exemple", "Second idea and example"), tr("Bổ sung hoặc nêu mặt trái, kèm ví dụ.", "Ajoutez une idée ou une nuance, avec un exemple.", "Add or qualify, with an example."), ["De plus,", "Cependant,", "D'un autre côté,", "C'est pourquoi"]),
      p(tr("Đề xuất và kết luận", "Proposition et conclusion", "Suggestion and conclusion"), tr("Đưa một giải pháp, rồi chốt ý.", "Proposez une solution, puis concluez.", "Suggest a solution, then conclude."), ["On pourrait", "Il faudrait", "En conclusion,", "Et vous, qu'en pensez-vous ?"]),
    ] },
    thu_ban: { ten: tr("Thư cho bạn", "Courriel à un ami", "Email to a friend"), o: [
      p(tr("Mở đầu", "Ouverture", "Opening"), tr("Chào, nhắc lại chuyện khiến bạn viết.", "Saluez et rappelez pourquoi vous écrivez.", "Greet and recall why you're writing."), ["Cher", "Chère", "J'espère que tu vas bien.", "Tu me demandes", "Il faut que je te raconte"]),
      p(tr("Kể hoặc giải thích", "Récit ou explication", "Story or explanation"), tr("Kể sự việc hoặc trình bày ý thứ nhất, có chi tiết.", "Racontez les faits ou donnez une première idée, avec des détails.", "Tell the facts or give a first idea, with details."), ["D'abord,", "Nous avons", "Il y avait", "Figure-toi que", "Par exemple,"]),
      p(tr("Cảm nhận, ý kiến", "Impression, opinion", "Feelings, opinion"), tr("Nói bạn nghĩ gì và vì sao.", "Dites ce que vous en pensez et pourquoi.", "Say what you think and why."), ["Ce que j'ai préféré, c'est", "À ta place, je", "Je trouve que", "parce que"]),
      p(tr("Lời kết và ký tên", "Formule finale et signature", "Closing and signature"), tr("Hỏi lại bạn, chào và ký tên.", "Posez une question, saluez et signez.", "Ask a question, close and sign."), ["Et toi,", "Donne-moi de tes nouvelles.", "Je t'embrasse,", "À très vite,"]),
    ] },
    trai_nghiem: { ten: tr("Kể sự việc, trải nghiệm", "Récit, témoignage", "Account of an experience"), o: [
      p(tr("Tình huống", "La situation", "The situation"), tr("Ở đâu, khi nào, mọi chuyện lúc đó ra sao.", "Où, quand, dans quel contexte.", "Where, when, in what context."), ["Il y a", "À cette époque,", "Je venais de", "Depuis", "Comme"]),
      p(tr("Diễn biến", "Les faits", "The facts"), tr("Kể theo thứ tự, có chi tiết cụ thể.", "Racontez dans l'ordre, avec des détails précis.", "Tell it in order, with precise details."), ["Un jour,", "J'ai décidé de", "Au dernier moment,", "Ensuite,", "Finalement,"]),
      p(tr("Hệ quả và cảm nhận", "Conséquences et réaction", "Consequences and reaction"), tr("Điều đó thay đổi gì, bạn nghĩ gì.", "Ce que cela a changé, ce que vous en pensez.", "What it changed and what you think."), ["À cause de cela,", "Grâce à", "Je me suis rendu compte que", "Aujourd'hui,"]),
    ] },
    /* ── B1, B2 ── */
    trang_trong: { ten: tr("Thư trang trọng", "Lettre formelle", "Formal letter"), o: [
      p(tr("Tiêu đề và lời chào", "Objet et formule d'appel", "Subject and salutation"), tr("Ghi chủ đề thư, rồi chào đúng chức danh.", "Indiquez l'objet, puis la formule d'appel.", "State the subject, then the salutation."), ["Objet :", "Madame, Monsieur,", "Monsieur le Maire,", "Madame la Directrice,"]),
      p(tr("Lý do viết thư", "Raison de la lettre", "Reason for writing"), tr("Bạn là ai và vì sao bạn viết.", "Dites qui vous êtes et pourquoi vous écrivez.", "Say who you are and why you're writing."), B1 ? ["Je vous écris pour", "En tant que", "J'ai appris que", "Suite à"] : ["Je me permets de vous écrire", "Je souhaite attirer votre attention sur", "En tant que", "Suite à l'article paru"]),
      p(tr("Lập luận và ví dụ", "Arguments et exemples", "Arguments and examples"), tr("Mỗi lý lẽ kèm một sự việc hoặc ví dụ cụ thể.", "Chaque argument avec un fait ou un exemple précis.", "Each argument with a fact or concrete example."), B1 ? ["Tout d'abord,", "Par exemple,", "De plus,", "Cependant,"] : ["Tout d'abord,", "En effet,", "Certes,", "cependant", "Il est indéniable que"]),
      p(tr("Đề xuất", "Demande ou proposition", "Request or proposal"), tr("Bạn muốn người nhận làm gì.", "Dites ce que vous attendez du destinataire.", "Say what you expect from the reader."), ["Je vous propose de", "Il serait souhaitable que", "Je vous serais reconnaissant(e) de"]),
      p(tr("Lời chào kết và ký tên", "Formule de politesse et signature", "Formal closing and signature"), tr("Một câu chào trang trọng, rồi họ tên.", "Une formule complète, puis votre nom.", "A formal closing, then your name."), ["Dans l'attente de votre réponse,", "Veuillez agréer, Madame, Monsieur, mes sincères salutations."]),
    ] },
    doan_van: { ten: tr("Đoạn văn lập luận", "Paragraphe argumenté", "Argumentative paragraph"), noi: " ", o: [
      p(tr("Ý chính", "Idée principale", "Main idea"), tr("Một câu nêu lập trường.", "Une phrase qui annonce votre position.", "One sentence stating your position."), ["À mon avis,", "Il me semble que", "L'argument principal est que"]),
      p(tr("Giải thích", "Explication", "Explanation"), tr("Vì sao ý đó đúng.", "Dites pourquoi cette idée est juste.", "Say why the idea holds."), ["En effet,", "Cela s'explique par", "car", "ce qui permet de"]),
      p(tr("Ví dụ và câu chốt", "Exemple et bilan", "Example and wrap-up"), tr("Một ví dụ hoặc số liệu, rồi kết lại.", "Un exemple ou un chiffre, puis une phrase de bilan.", "An example or figure, then a closing line."), ["Par exemple,", "Selon le document,", "C'est pourquoi", "Ainsi,"]),
    ] },
    phan_bien: { ten: tr("Đoạn văn phản biện", "Concession et réfutation", "Concession and rebuttal"), noi: " ", o: [
      p(tr("Ý kiến trái chiều", "L'argument adverse", "The opposing argument"), tr("Trình bày công bằng ý của phía bên kia.", "Présentez honnêtement l'idée opposée.", "Present the opposing view fairly."), ["Certains affirment que", "On entend souvent dire que", "Selon les opposants,"]),
      p(tr("Phần bạn đồng ý", "Ce que vous concédez", "What you concede"), tr("Thừa nhận điều hợp lý trong ý đó.", "Reconnaissez ce qui est juste.", "Admit what is reasonable in it."), ["Certes,", "Il est vrai que", "On peut comprendre que"]),
      p(tr("Phản bác và ví dụ", "Réfutation et exemple", "Rebuttal and example"), tr("Đáp lại, kèm một dẫn chứng.", "Répondez, avec une preuve.", "Answer it, with evidence."), ["Cependant,", "Or,", "Il n'en reste pas moins que", "La preuve en est que"]),
    ] },
    dan_y: { ten: tr("Dàn ý", "Plan du texte", "Outline"), noi: "\n", o: [
      p("Introduction", tr("Chủ đề và lập trường của bạn.", "Le sujet et votre position.", "The topic and your position."), ["Sujet :", "Ma position :"]),
      p(tr("Ý 1 và ví dụ", "Idée 1 et exemple", "Idea 1 and example"), tr("Ghi ngắn gọn.", "En quelques mots.", "In a few words."), ["Exemple :"]),
      p(tr("Ý 2 và ví dụ", "Idée 2 et exemple", "Idea 2 and example"), tr("Ghi ngắn gọn.", "En quelques mots.", "In a few words."), ["Exemple :"]),
      p(tr("Ý 3 và ví dụ", "Idée 3 et exemple", "Idea 3 and example"), tr("Nếu đề yêu cầu.", "Si le sujet le demande.", "If the task requires it."), ["Exemple :"]),
      p("Conclusion", tr("Câu chốt, đề xuất.", "Le bilan, une proposition.", "The wrap-up, a proposal."), ["Bilan :", "Proposition :"]),
    ] },
    /* ── B2, C1, C2 ── */
    luan: { ten: cap === "B2" ? tr("Bài viết lập luận", "Texte argumenté", "Argumentative text") : tr("Bài luận", "Essai argumenté", "Argumentative essay"), o: [
      p("Introduction", tr("Dẫn vào chủ đề, nêu vấn đề và lập trường.", "Amenez le sujet, posez la question, annoncez votre position.", "Lead in, raise the issue, state your position."), ["De nos jours,", "On peut se demander si", "Selon moi,", "Il convient de s'interroger sur"]),
      p(tr("Luận điểm 1 và dẫn chứng", "Premier argument et exemple", "First argument and evidence"), tr("Một ý, giải thích, ví dụ cụ thể.", "Une idée, une explication, un exemple précis.", "One idea, explained, with a concrete example."), ["Tout d'abord,", "En effet,", "À titre d'exemple,", "ce qui démontre que"]),
      p(tr("Luận điểm 2 và dẫn chứng", "Deuxième argument et exemple", "Second argument and evidence"), tr("Bổ sung hoặc đào sâu, kèm ví dụ.", "Complétez ou approfondissez, avec un exemple.", "Add to it or go deeper, with an example."), ["Par ailleurs,", "En outre,", "Prenons l'exemple de", "De surcroît,"]),
      p(tr("Ý trái chiều và phản biện", "Objection et réponse", "Objection and reply"), tr("Nhượng bộ một phần, rồi đáp lại.", "Concédez un point, puis répondez.", "Concede a point, then reply."), ["Certes,", "Bien que", "Cependant,", "Il n'en demeure pas moins que"]),
      p("Conclusion", tr("Chốt lập trường, mở rộng vấn đề.", "Résumez votre position et ouvrez le débat.", "Sum up and widen the debate."), ["En définitive,", "Pour conclure,", "Reste à savoir si"]),
    ] },
    phe_binh: { ten: tr("Bài phê bình", "Critique", "Review"), noi: "\n", o: [
      p(tr("Tiêu đề và giới thiệu", "Titre et présentation", "Title and presentation"), tr("Tác phẩm, tác giả, thể loại, nội dung chính.", "L'œuvre, l'auteur, le genre, le sujet.", "The work, author, genre and subject."), ["Réalisé par", "Ce film raconte", "Ce roman met en scène"]),
      p(tr("Nhận xét và ví dụ", "Jugement et exemples", "Judgement and examples"), tr("Hai, ba điểm, mỗi điểm một ví dụ.", "Deux ou trois points, chacun avec un exemple.", "Two or three points, each with an example."), ["Le point fort de", "On regrette que", "Le jeu des acteurs", "Par exemple,"]),
      p(tr("Lời khuyên", "Recommandation", "Recommendation"), tr("Nên xem, nên đọc không, cho ai.", "À voir ou à lire ? Pour quel public ?", "Worth it? For whom?"), ["À ne pas manquer", "Je recommande", "à ceux qui"]),
    ] },
    bao_cao: { ten: tr("Báo cáo", "Rapport", "Report"), noi: "\n", o: [
      p(tr("Đối tượng và mở đầu", "Objet et introduction", "Subject and introduction"), tr("Báo cáo về việc gì, gửi ai, vì sao.", "Le sujet, le destinataire, le but.", "Subject, reader, purpose."), ["Objet :", "Le présent rapport a pour but de", "À la demande de"]),
      p(tr("Hiện trạng", "Constat", "Findings"), tr("Các vấn đề, trình bày khách quan.", "Les problèmes, de façon objective.", "The problems, stated objectively."), ["On constate que", "Premièrement,", "Deuxièmement,", "Selon l'enquête,"]),
      p(tr("Đề xuất", "Propositions", "Proposals"), tr("Mỗi vấn đề một giải pháp.", "Une solution pour chaque problème.", "One solution per problem."), ["Il est recommandé de", "Il conviendrait de", "Nous proposons"]),
      p("Conclusion", tr("Kết quả mong đợi.", "Les résultats attendus.", "Expected results."), ["En conclusion,", "Ces mesures permettraient de"]),
    ] },
    tong_hop: { ten: tr("Bài tổng hợp", "Synthèse de documents", "Synthesis of documents"), o: [
      p("Introduction", tr("Chủ đề chung, câu hỏi, các tài liệu.", "Le thème commun, la question, les documents.", "The shared theme, the question, the documents."), ["Les deux documents traitent de", "Ils abordent la question de"]),
      p(tr("Trục 1", "Premier axe", "First axis"), tr("Đối chiếu các tài liệu, diễn đạt lại, không nêu ý riêng.", "Confrontez les documents en reformulant, sans avis personnel.", "Compare the documents in your own words, without your opinion."), ["Les auteurs s'accordent sur", "Le premier document souligne que", "tandis que"]),
      p(tr("Trục 2", "Deuxième axe", "Second axis"), tr("Khía cạnh thứ hai, vẫn đối chiếu.", "Un second aspect, toujours en confrontant.", "A second aspect, still comparing."), ["En revanche,", "À l'inverse,", "Quant au second texte,"]),
      p("Conclusion", tr("Tóm điểm chung, điểm khác. Không thêm thông tin mới.", "Bilan des convergences et divergences, sans information nouvelle.", "Sum up agreements and differences, nothing new."), ["En somme,", "Les documents se rejoignent sur"]),
    ] },
    /* ── TCF ── */
    ...(TCF && {
      tcf1: { ten: tr("Tâche 1: tin nhắn", "Tâche 1 : message", "Tâche 1: message"), o: [
        p(tr("Lời chào và lý do viết", "Salutation et raison", "Greeting and reason"), tr("Chào đúng người nhận, nói bạn viết về việc gì.", "Saluez le destinataire et dites pourquoi vous écrivez.", "Greet the reader and say why you're writing."), ["Bonjour,", "Salut", "Chers voisins,", "Je vous écris pour", "Je t'écris pour"]),
        p(tr("Thông tin đề hỏi", "Informations demandées", "Information asked for"), tr("Đủ từng ý: ngày, giờ, nơi, miêu tả.", "Tous les points : date, heure, lieu, description.", "Every point: date, time, place, description."), ["C'est", "Il y a", "Ça commence à", "Nous allons"]),
        p(tr("Đề nghị và lời kết", "Proposition et formule finale", "Suggestion and closing"), tr("Rủ, mời hoặc hỏi, rồi ký tên.", "Invitez ou posez une question, puis signez.", "Invite or ask, then sign."), ["Est-ce que tu veux", "Pouvez-vous", "À bientôt,"]),
      ] },
      tcf2: { ten: tr("Tâche 2: bài kể", "Tâche 2 : récit", "Tâche 2: account"), o: [
        p(tr("Mở đầu", "Introduction", "Opening"), tr("Chuyện gì, khi nào, ở đâu.", "Quoi, quand, où.", "What, when, where."), ["La semaine dernière,", "Je viens de", "J'ai eu la chance de"]),
        p(tr("Kể và miêu tả", "Récit et description", "Account and description"), tr("Diễn biến theo thứ tự, có chi tiết.", "Les faits dans l'ordre, avec des détails.", "Events in order, with details."), ["D'abord,", "Ensuite,", "Il y avait", "Ce qui m'a frappé, c'est"]),
        p(tr("Nhận xét", "Commentaire et opinion", "Comment and opinion"), tr("Bạn nghĩ gì, vì sao, có khuyên không.", "Votre avis, vos raisons, un conseil.", "Your view, reasons, advice."), ["J'ai trouvé cela", "parce que", "Je vous conseille de"]),
      ] },
      tcf3: { ten: tr("Tâche 3: so sánh hai quan điểm", "Tâche 3 : deux points de vue", "Tâche 3: two points of view"), o: [
        p(tr("Phần 1: hai quan điểm", "Partie 1 : les deux points de vue", "Part 1: the two views"), tr("Tóm tắt hai tài liệu bằng lời của bạn, chưa nêu ý riêng.", "Présentez les deux documents avec vos mots, sans votre avis.", "Present both documents in your own words, without your view."), ["Le premier document affirme que", "Selon l'auteur,", "En revanche,", "le second document"]),
        p(tr("Phần 2: lập trường của bạn", "Partie 2 : votre position", "Part 2: your position"), tr("Nêu rõ bạn nghiêng về đâu.", "Prenez clairement position.", "Take a clear position."), ["Pour ma part,", "Je suis plutôt favorable à", "À mon sens,"]),
        p(tr("Lý lẽ và ví dụ", "Arguments et exemple", "Arguments and example"), tr("Một, hai lý lẽ, một ví dụ, câu chốt.", "Un ou deux arguments, un exemple, une phrase de bilan.", "One or two arguments, an example, a closing line."), ["En effet,", "Par exemple,", "De plus,", "C'est pourquoi"]),
      ] },
    }),
  };
}
