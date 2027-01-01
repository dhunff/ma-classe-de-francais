/* Gợi ý cho bài NÓI (17/12, chủ dự án: thiết kế lại mọi bài Nói theo từng dạng).
 *
 * Hàm thuần, không gọi mạng, không gọi tr(): nhãn và lời dặn trả về ở dạng { vi, fr, en } để màn hình tự
 * chọn ngôn ngữ lúc dựng. Câu mở đầu, ví dụ là TIẾNG PHÁP (nội dung học, không dịch).
 *
 * Năm dạng, suy từ kỹ năng nhỏ (meta.kyNang) rồi tới chữ của đề (bài giáo trình chưa có kyNang):
 *   hoi      trò chuyện, giám khảo hỏi từng câu  → câu mở đầu riêng cho câu hỏi + gợi ý thêm chi tiết
 *   datCau   đặt câu hỏi từ thẻ (A1-PO-2)        → khuôn câu hỏi
 *   vai      nhập vai, đối thoại theo lượt        → câu đáp hợp lượt (mở đầu, hỏi tiếp, kết thúc)
 *   doc      độc thoại, kể chuyện, nêu ý kiến     → dàn ý nói + câu mở đầu
 *   tranhLuan phản biện từng lượt (B2-PO-4)       → câu nhượng bộ, phản bác, ví dụ
 *   phatAm   đọc theo, nhắc lại (có audio mẫu)    → gợi ý phát âm theo đúng câu (nối âm, âm mũi, chữ câm…)
 *   tranh    tả tranh (bài có ảnh, chưa có bài nào 17/12) → trình tự quan sát
 *
 * Mọi câu trong file không dùng « — » (luật nội dung học). */

const L = (vi, fr, en = fr) => ({ vi, fr, en });

const KY_NANG = {
  "A1-PO-1": "hoi", "A2-PO-1": "hoi", "B1-PO-1": "hoi", "TCF-PO-1": "hoi",
  "A1-PO-2": "datCau",
  "A1-PO-3": "vai", "A1-PO-4": "vai", "A2-PO-3": "vai", "B1-PO-2": "vai", "TCF-PO-2": "vai",
  "A2-PO-2": "doc", "B1-PO-4": "doc", "B2-PO-3": "doc",
  "B2-PO-4": "tranhLuan", "TCF-PO-3": "tranhLuan",
  "A1-PO-5": "phatAm",
};

const bo = (s) => String(s || "").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
const thuong = (s) => bo(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[’]/g, "'");

export function capBai(ex) {
  const k = ex?.kyNang ?? ex?.meta?.kyNang ?? "";
  const m = String(k).match(/^(A1|A2|B1|B2|C1|TCF)/);
  return m ? m[1] : String(ex?.level || "A1").toUpperCase().slice(0, 3);
}

export function dangNoi(ex, q) {
  if (q?.audioMau) return "phatAm";
  const k = ex?.kyNang ?? ex?.meta?.kyNang;
  if (k && KY_NANG[k]) return KY_NANG[k];
  if (ex?.imageUrl || q?.anh) return "tranh";
  const p = thuong(q?.prompt);
  /* Bài Nói nhiều phần A1 (01/01/2027): dạng theo PHẦN của câu, không theo bài. Trước đó bài có thẻ thí sinh ở phần 3
     thì cả câu phỏng vấn lẫn câu bốc thẻ đều nhận gợi ý nhập vai. */
  if (/^phan 1\./.test(p)) return "hoi";
  if (/^phan 2\..*avec la carte/.test(p)) return "datCau";
  if (/^l'examinateur\s*:/.test(p) || /carte du candidat/.test(thuong(ex?.readingText))) return "vai";
  if (/posez une question|^phan 2\./.test(p) || /^carte\s*:/.test(p)) return "datCau";
  if ((ex?.questions || []).filter((x) => x.type === "open").length <= 1) return "doc";
  return "hoi";
}

/* ── Trò chuyện: câu mở đầu theo NỘI DUNG câu hỏi. Thứ tự quan trọng: mẫu hẹp đứng trước mẫu rộng. ── */
const MAU_HOI = [
  [/habitent vos parents|habitent tes parents/, "Mes parents habitent à …", "Thêm bạn về thăm họ bao lâu một lần."],
  [/etudes avez-vous/, "J'ai fait des études de … à …", "Thêm vì sao bạn chọn ngành đó."],
  [/epel|ca s'ecrit|s'ecrit comment/, "Ça s'écrit : …", "Đánh vần từng chữ cái, chậm và rõ."],
  [/s'appelle ta mere|s'appelle votre mere/, "Ma mère s'appelle …", "Thêm nghề hoặc tuổi của mẹ."],
  [/s'appellent/, "Ils s'appellent … et …", "Thêm tuổi của từng người."],
  [/(college|lycee).*s'appelle/, "Mon collège s'appelle …, il est à …", "Thêm điều bạn thích ở trường."],
  [/meilleur.*s'appelle/, "Mon meilleur ami s'appelle … Il est …", "Thêm một việc hai bạn hay làm cùng nhau."],
  [/t'appelles|vous appelez|presentez-vous|presenter|presente-toi/, "Je m'appelle …, j'ai … ans et j'habite à …", "Thêm một chi tiết: bạn làm nghề gì hoặc học ở đâu."],
  [/quel age|ils ont quel age/, "J'ai … ans.", "Thêm ngày sinh nhật của bạn, hoặc tuổi của anh chị em."],
  [/nationalite/, "Je suis vietnamien / vietnamienne.", "Thêm thành phố bạn sinh ra."],
  [/d'ou|viens d'ou/, "Je viens de …, c'est au … du Vietnam.", "Thêm một điều đặc biệt ở quê bạn."],
  [/seul ou avec|habites avec qui|habite avec qui|avec qui/, "J'habite avec …", "Nói thêm nhà có mấy người."],
  [/ville est grande|votre ville|ta ville|decrire votre ville/, "Ma ville est assez … Il y a …", "Kể một nơi bạn thích trong thành phố."],
  [/quartier/, "Dans mon quartier, il y a …", "Thêm điều bạn thích hoặc không thích ở khu phố."],
  [/logement|maison ou un appartement/, "J'habite dans un … avec … pièces.", "Kể căn phòng bạn thích nhất."],
  [/habitez|habites|habite ou|ou habit/, "J'habite à …, dans le quartier de …", "Thêm: bạn sống ở đó bao lâu rồi."],
  [/freres et soeurs|des freres/, "J'ai … frère(s) et … sœur(s). / Je suis fils (fille) unique.", "Thêm tên hoặc tuổi của một người."],
  [/cousins/, "Oui, j'ai … cousins. Ils habitent à …", "Kể một người họ hàng bạn hay gặp."],
  [/marie/, "Oui, je suis marié(e). / Non, je suis célibataire.", "Thêm một chi tiết về gia đình bạn."],
  [/des enfants/, "J'ai … enfant(s). / Je n'ai pas d'enfants.", "Thêm tên hoặc tuổi của con."],
  [/meilleur|meilleure amie|ami\(e\)|qualite que tu apprecies/, "Mon meilleur ami s'appelle … Il est …", "Thêm một việc hai bạn hay làm cùng nhau."],
  [/ressembles/, "Je ressemble à … : nous avons …", "Nói giống ở ngoại hình hay tính cách."],
  [/voyez souvent|vois souvent/, "Je vois ma famille … fois par …", "Thêm việc cả nhà làm khi gặp nhau."],
  [/decrirais/, "Je dirais que je suis …, … et …", "Thêm ví dụ cho một tính từ."],
  [/comment est (ta|ton|votre|vos|tes|sa|son)|il est comment|elle est comment|decrivez une personne|decrire une personne/, "Il / Elle est … Il / Elle a les cheveux …", "Thêm một nét tính cách."],
  [/parents travaillent|fait ton pere|fait votre pere|votre mere|ta mere/, "Mon père est … et ma mère est …", "Thêm nơi họ làm việc."],
  [/famille/, "Dans ma famille, nous sommes … Il y a …", "Kể một việc cả nhà hay làm cùng nhau."],
  [/animal|animaux/, "Oui, j'ai un … qui s'appelle … / Non, je n'ai pas d'animal.", "Thêm tuổi hoặc màu lông của con vật."],
  [/en quelle classe/, "Je suis en …", "Thêm tên trường của bạn."],
  [/college|lycee|ecole s'appelle/, "Mon collège s'appelle …, il est à …", "Thêm điều bạn thích ở trường."],
  [/matiere/, "Ma matière préférée, c'est … parce que …", "Nói lý do bằng một câu."],
  [/apres l'ecole|apres le travail|le soir/, "Le soir, je … et ensuite je …", "Thêm giờ giấc cụ thể."],
  [/te leves|vous vous levez|reveil|quelle heure tu commences|a quelle heure/, "Je me lève à … heures.", "Thêm việc đầu tiên bạn làm buổi sáng."],
  [/manges le matin|petit dejeuner/, "Le matin, je mange … et je bois …", "Nói bạn ăn ở nhà hay ở ngoài."],
  [/aimez cuisiner|aimes cuisiner/, "Oui, j'aime cuisiner, surtout … / Non, je préfère …", "Thêm một món bạn nấu được."],
  [/plat prefere/, "Mon plat préféré, c'est … parce que …", "Thêm ai nấu món đó cho bạn."],
  [/vas au travail|allez-vous au travail|comment tu vas au/, "Je vais au travail en …, ça prend … minutes.", "Thêm lý do bạn chọn phương tiện đó."],
  [/numero de telephone/, "Mon numéro, c'est le 0… …", "Đọc số theo từng cặp, như người Pháp."],
  [/adresse e-mail|adresse email/, "Mon adresse, c'est … arobase … point com.", "Đánh vần phần tên nếu khó nghe."],
  [/depuis combien de temps|depuis quand/, "J'étudie le français depuis …", "Thêm cách bạn học: ở lớp hay tự học."],
  [/quelles langues|parlez anglais|parles quelles|langues parlez/, "Je parle … et un peu …", "Nói bạn học ngôn ngữ đó ở đâu."],
  [/pourquoi .*francais|pourquoi apprenez|delf/, "J'apprends le français parce que …", "Thêm một mục tiêu cụ thể: du học, làm việc, du lịch."],
  [/connaissez la france/, "Oui, je suis allé(e) à … / Non, mais je voudrais visiter …", "Thêm nơi bạn muốn đến nhất."],
  [/culture francaise/, "J'aime beaucoup … Ce qui me surprend, c'est …", "Cho một ví dụ cụ thể."],
  [/dans la vie|profession|travaillez|travailles ou|travailles|tu etudies ou|vos etudes|etudes avez-vous|parcours/, "Je suis … / Je travaille comme … chez …", "Thêm điều bạn thích trong công việc hoặc việc học."],
  [/journee de travail|journee normale/, "D'habitude, je commence à …, puis je …", "Kể theo thứ tự: sáng, trưa, tối."],
  [/qualites/, "Je suis …, par exemple quand …", "Kể một tình huống chứng minh."],
  [/autres pays/, "Oui, j'ai travaillé avec … C'était …", "Nói điều bạn học được từ họ."],
  [/plus important .*emploi/, "Pour moi, le plus important, c'est … parce que …", "Thêm một ví dụ."],
  [/metier revi|enfant/, "Quand j'étais enfant, je voulais être …", "Thêm lý do ngày đó."],
  [/voyage/, "Mon dernier voyage, c'était à … en …", "Thêm một việc đáng nhớ trong chuyến đi."],
  [/appris/, "Cette expérience m'a appris que …", "Thêm việc bạn làm khác đi từ đó."],
  [/^qu'est-ce que tu aimes \?|aimes ton travail/, "J'aime … parce que …", "Thêm một ví dụ cụ thể."],
  [/hier|dernier|derniere|as fait|avez fait|as mange/, "Hier, j'ai … Ensuite, je suis allé(e) …", "Dùng passé composé, thêm cảm nghĩ: c'était super / un peu ennuyeux."],
  [/vas faire|allez faire|prochaines vacances|annee prochaine|projets|dans dix ans|avenir|te vois/, "Je vais … / Plus tard, je voudrais …", "Thêm với ai, hoặc vì sao."],
  [/souvenir|raconte|experience|marque/, "Il y a … ans, je … C'était …", "Kể khi nào, ở đâu, rồi bạn cảm thấy thế nào."],
  [/ressenti/, "J'ai ressenti … parce que …", "Gọi tên cảm xúc rồi giải thích."],
  [/appris/, "Cette expérience m'a appris que …", "Thêm việc bạn làm khác đi từ đó."],
  [/empecher/, "Ce qui pourrait m'empêcher, c'est … mais …", "Thêm cách bạn sẽ vượt qua."],
  [/choisi ce domaine/, "J'ai choisi ce domaine parce que …", "Thêm người hoặc sự kiện đã ảnh hưởng tới bạn."],
  [/manque/, "Ce qui me manque le plus, c'est …", "Thêm một kỷ niệm đi kèm."],
  [/difficultes/, "Au début, c'était difficile de … parce que …", "Nói bạn đã xoay xở thế nào."],
  [/vivre en france|pays francophone/, "J'ai choisi … parce que … / J'imagine que …", "Thêm một điều bạn mong chờ."],
  [/voyage/, "Mon dernier voyage, c'était à … en …", "Thêm một việc đáng nhớ trong chuyến đi."],
  [/temps libre|loisir|week-end|aimes faire|aimez faire|amis.*ensemble|faites ensemble/, "Pendant mon temps libre, j'aime … parce que …", "Thêm bạn làm việc đó với ai, bao lâu một lần."],
  [/sport/, "Oui, je fais du … le … / Non, je préfère …", "Thêm bạn chơi ở đâu."],
  [/couleur/, "Ma couleur préférée, c'est le …", "Thêm một đồ vật có màu đó."],
  [/musique|chanteur/, "J'aime … , surtout …", "Thêm khi nào bạn hay nghe."],
  [/n'aimes pas|n'aimez pas/, "Je n'aime pas … parce que …", "Thêm một ví dụ."],
  [/saison/, "Ma saison préférée, c'est … parce que …", "Thêm việc bạn làm vào mùa đó."],
  [/preferes|preferez|ou la campagne/, "Je préfère … parce que …", "So sánh ngắn với lựa chọn còn lại."],
  [/aides a la maison|menage/, "Oui, je … / Je fais la vaisselle et …", "Thêm việc bạn không thích làm."],
  [/decrirais/, "Je dirais que je suis …, … et …", "Thêm ví dụ cho một tính từ."],
  [/grandi/, "J'ai grandi à … Ce qui me manque, c'est …", "Thêm một nơi bạn nhớ ở đó."],
  [/aimerais|si tu avais/, "J'aimerais … parce que …", "Thêm bước đầu tiên bạn sẽ làm."],
  [/amis ici/, "Oui, j'ai … amis ici. Nous …", "Kể cách bạn quen họ."],
  [/proche de toi/, "La personne la plus proche de moi, c'est … parce que …", "Thêm một việc hai người hay làm."],
  [/comment est-ce que tu apprends|comment apprenez/, "J'apprends avec … et je …", "Thêm thời gian học mỗi ngày."],
];

/* Câu không khớp mẫu nào: khuôn chung theo kiểu câu hỏi. */
function moDauChung(p) {
  if (/^(est-ce que|vous |tu |votre |ta |ton )/.test(p) && !/^(quel|ou|comment|pourquoi|qu)/.test(p)) return "Oui, … / Non, … parce que …";
  if (/pourquoi/.test(p)) return "Parce que … Par exemple, …";
  if (/^parlez|^parle/.test(p)) return "Alors, … Par exemple, …";
  return "Alors, je dirais que … Par exemple, …";
}

/* ── Đặt câu hỏi từ thẻ (A1-PO-2) ── */
const MAU_DAT_CAU = [
  [/est-ce que|transformez/, "Est-ce que … ?"],
  [/ou\b/, "Où est … ?"], [/quand/, "Quand est … ?"], [/combien/, "Combien coûte … ?"],
  [/quelle heure/, "À quelle heure part … ?"], [/qui/, "Qui est … ?"], [/comment/, "Comment est-ce que tu … ?"],
  [/age/, "Tu as quel âge ? / Quel âge avez-vous ?"], [/ville/, "Vous habitez dans quelle ville ?"],
  [/sport/, "Est-ce que vous faites du sport ?"], [/profession/, "Qu'est-ce que vous faites dans la vie ?"],
  [/langue/, "Vous parlez quelles langues ?"], [/famille/, "Vous avez des frères et sœurs ?"],
  [/nationalite/, "Vous êtes de quelle nationalité ?"], [/freres/, "Est-ce que vous avez des frères et sœurs ?"],
  [/animal/, "Est-ce que vous avez un animal ?"], [/reveil/, "À quelle heure vous vous levez ?"],
  [/menage/, "Est-ce que vous faites le ménage ?"], [/week-end/, "Qu'est-ce que vous faites le week-end ?"],
  [/musique/, "Quelle musique vous aimez ?"], [/restaurant/, "Vous allez souvent au restaurant ?"],
  [/vacances/, "Où est-ce que vous partez en vacances ?"], [/petit dejeuner/, "Qu'est-ce que vous mangez au petit déjeuner ?"],
  [/ami/, "Comment s'appelle votre meilleur ami ?"],
  [/telephone|voiture|ordinateur|velo|cle|sac/, "Est-ce que je peux utiliser votre … ? / Vous avez un … ?"],
];

/* Thẻ rút ở phần 2 A1: gợi ý là KHUNG câu hỏi hợp với từ trên thẻ, chừa chỗ cho học sinh tự điền. So đúng chữ trên
 * thẻ, không so cả câu đề (« examinateur » chứa « ami », « voyage » chứa « age »). */
const KHUNG_THE = [
  [/^(age|prenom|nationalite|profession)$/, "Quel / Quelle est votre … ?"],
  [/^(couleur|saison|dessert|musique|chanson)$/, "Quel / Quelle est votre … préféré(e) ?"],
  [/^langues$/, "Quelles … est-ce que vous parlez ?"],
  [/^cheveux$/, "De quelle couleur sont vos … ?"],
  [/^(quartier|ville)$/, "Comment est votre … ? / Qu'est-ce qu'il y a dans votre … ?"],
  [/^(demain|dimanche|samedi|soir|week-end|ete|hiver|vacances)$/, "Qu'est-ce que vous faites … ?"],
  [/^(hier soir|samedi dernier)$/, "Qu'est-ce que vous avez fait … ?"],
  [/^(projet|reve|anniversaire)$/, "Quel est votre … ? / C'est quand, votre … ?"],
  [/^(reveil|petit-dejeuner|dormir|travail|menage|bus|metro|avion)$/, "À quelle heure … ? / Est-ce que vous … souvent ?"],
  [/^(animal|chat|enfants|freres? .*|frere|freres|voiture|velo|jardin|telephone|television|guitare|internet|appartement|maison|chambres)$/, "Est-ce que vous avez … ?"],
  [/^(cinema|concert|restaurant|plage|piscine|camping|marche|cafe|hotel|boulangerie|magasin|randonnee|voyage)$/, "Est-ce que vous allez souvent … ? / Où est-ce que vous … ?"],
  [/^(medecin|dentiste|pharmacie)$/, "Où est … ? / Est-ce qu'il y a … dans votre quartier ?"],
  [/^(pluie|neige|soleil|sport|danse|dessin|lecture|cuisine|fruits|jeux video|bande dessinee|photo)$/, "Est-ce que vous aimez … ? / Qu'est-ce que vous … ?"],
  [/^(vetements|chaussures|baskets|manteau|robe ou pantalon)$/, "Vous préférez … ou … ? / Où est-ce que vous achetez … ?"],
];

/* ── Nhập vai: câu đáp theo vị trí lượt và theo việc lượt đó yêu cầu ── */
function goiYVai(p, i, n, cap, giamKhao) {
  const cao = cap === "B1" || cap === "B2" || cap === "TCF";
  const ds = [];
  if (giamKhao) {
    /* Câu giám khảo nói (« L'examinateur : … »): gợi ý là câu ĐÁP lại đúng câu đó. */
    if (/bonjour|qu'est-ce que (tu veux|je vous sers)|vous desirez|vous avez choisi|je peux t'aider/.test(p)) ds.push("Bonjour ! Je voudrais …, s'il vous plaît.");
    if (/il n'y a plus|je n'ai plus|desole/.test(p)) ds.push("Ah, dommage ! Alors, je prends … à la place.");
    if (/il y a de la viande/.test(p)) ds.push("Ah, je ne mange pas de viande. Vous avez un plat végétarien ?");
    if (/est a \d+ euros/.test(p)) ds.push("C'est un peu cher pour moi. Vous avez quelque chose de moins cher ? / D'accord, je le prends.");
    if (/c'est pour qui/.test(p)) ds.push("C'est pour mon ami(e) …, c'est son anniversaire.");
    if (/paquet cadeau/.test(p)) ds.push("Oui, avec plaisir, merci !");
    if (/comme (entree|plat|boisson)|et comme|a boire|un dessert|petit, moyen|sucre ou sale|combien de|menu/.test(p)) ds.push("Je prends …, s'il vous plaît. / Pour moi, ce sera …");
    if (/avec ceci|autre chose|ce sera tout/.test(p)) ds.push("Oui, je voudrais aussi … / Non, c'est tout, merci.");
    if (/ca fait|payez comment/.test(p)) ds.push("Voilà, je paie par carte. / Voici … euros.");
    if (/addition/.test(p)) ds.push("Merci. Je peux payer par carte ?");
    if (/bon film|au revoir|bonne journee/.test(p)) ds.push("Merci, vous aussi ! Au revoir.");
    if (!ds.length) ds.push("Oui, … / Non, merci, …");
    return [...new Set(ds)].slice(0, 3);
  }
  if (/saluez|dites bonjour|presentez-vous|commencez|faites votre demande|presentez (le|votre) projet/.test(p) || (i === 0 && !/proposez|ami/.test(p)))
    ds.push(cao ? "Bonjour, excusez-moi de vous déranger. Je voudrais vous parler de …" : "Bonjour, madame / monsieur. Je voudrais …, s'il vous plaît.");
  if (/ou est/.test(p)) ds.push("Excusez-moi, madame / monsieur, où est …, s'il vous plaît ?");
  if (/demandez l'heure/.test(p)) ds.push("Le train part à quelle heure, s'il vous plaît ?");
  if (/proposez une destination|presentez le projet/.test(p)) ds.push(cao ? "J'ai une idée : et si on … ? Je pense que ce serait génial parce que …" : "Et si on va à … ? C'est super parce que …");
  if (/le prix|combien|le total|tarif|loyer/.test(p)) ds.push("C'est combien, s'il vous plaît ?");
  if (/payez|payer/.test(p)) ds.push("Je peux payer par carte ? / Voici … euros.");
  if (/commandez|choisissez|prenez|achetez/.test(p)) ds.push("Je prends …, s'il vous plaît. / Pour moi, ce sera …");
  if (/il n'y a plus|n'est pas dans|plus de table|plus de taille|complet/.test(p)) ds.push("Ah, c'est dommage. Alors, est-ce que vous avez … à la place ?");
  if (/probleme|trou|ne marche|bruit/.test(p)) ds.push(cao ? "J'ai un problème : depuis …, … C'est vraiment gênant parce que …" : "Excusez-moi, il y a un problème : …");
  if (/excusez-vous|en retard/.test(p)) ds.push("Excusez-moi, je suis en retard parce que …");
  if (/ne pouvez pas|refuse|n'est pas possible|pas d'accord|n'a pas le temps|trop cher|peur|hesite|ne peut pas/.test(p))
    ds.push(cao ? "Je comprends votre point de vue, mais … Est-ce qu'on pourrait plutôt … ?" : "Je suis désolé(e), je ne peux pas … Est-ce que … c'est possible ?");
  if (/proposez|compromis|negociez|organisation|solution|mettez-vous d'accord|fixez/.test(p)) ds.push(cao ? "Je vous propose une solution : … Qu'est-ce que vous en pensez ?" : "On peut … ? C'est d'accord ?");
  else if (/vous propose|propose\b/.test(p)) ds.push("C'est une bonne idée, merci. / Je préfère …, parce que …");
  if (/questions? sur|posez|demandez (si|s'il|comment|une solution|un petit geste|une autre)|renseign/.test(p)) ds.push(cao ? "Est-ce que vous pourriez me dire … ? / Je voudrais savoir si …" : "Est-ce que vous avez … ? / C'est possible de … ?");
  if (/demandez (un|une|des|aussi)\b|cherchez/.test(p)) ds.push("Je voudrais …, s'il vous plaît. / Je cherche …");
  if (/taille/.test(p)) ds.push("Je fais du … / Je voudrais la taille …");
  if (/remerciez|terminez|concluez|partez|au revoir|prenez conge|acceptez/.test(p) || i === n - 1)
    ds.push(cao ? "Parfait, merci beaucoup pour votre aide. Alors, c'est entendu : … Bonne journée !" : "Merci beaucoup. Au revoir, bonne journée !");
  if (ds.length < 2) ds.push(cao ? "D'accord. Et est-ce que … ?" : "D'accord. Et … ?");
  return [...new Set(ds)].slice(0, 3);
}

/* ── Phát âm: soi câu mẫu tìm đúng hiện tượng đang luyện ── */
const NOI_AM = /\b(les|des|mes|tes|ses|nos|vos|leurs|ces|un|deux|trois|six|dix|nous|vous|ils|elles|on|en|tres|très|est|c'est|grand|petit|quand|dans|sans|chez|aux|mon|ton|son|bon)\s+([aeiouyhàâéèêîôû]\w*)/i;

export function goiYPhatAm(cau) {
  const s = bo(cau);
  const ds = [];
  const lien = s.match(NOI_AM);
  if (lien && !/^h(aricot|ibou|aut|ollande|onte|uit)/i.test(lien[2]))
    ds.push(L(`Nối âm: « ${lien[1]}‿${lien[2]} », phụ âm cuối đọc dính sang từ sau.`, `Liaison : « ${lien[1]}‿${lien[2]} ».`, `Liaison: "${lien[1]}‿${lien[2]}".`));
  const mui = [...new Set((s.match(/[\wàâéèêîôûç'’-]*(?:an|am|en|em|in|im|ain|ein|on|om|un)(?![aeiouyàâéèêîôûnm])[\wàâéèêîôûç-]*/gi) || []).filter((w) => (w.length > 2 || /^un$/i.test(w)) && !/^monsieur$/i.test(w) && (!/ent$/i.test(w) || /^(vent|dent|lent|cent|souvent|moment|comment|parent|parents|enfant)s?$/i.test(w))))].slice(0, 3);
  if (mui.length) ds.push(L(`Âm mũi trong ${mui.map((w) => `« ${w} »`).join(", ")}: không đọc rõ chữ n, m; hơi đi qua mũi.`, `Voyelles nasales : ${mui.join(", ")}.`, `Nasal vowels: ${mui.join(", ")}.`));
  const ou = (s.match(/\b[\wàâéèêîôû'’-]*ou[\wàâéèêîôû-]*/gi) || []).slice(0, 2);
  const u = (s.match(/\b[\wàâéèêîôû'’-]*(?<![oae])u(?![nm][^aeiouy]|[nm]$|i)[\wàâéèêîôû-]*/gi) || []).filter((w) => !/ou|qu|gu/i.test(w)).slice(0, 2);
  if (ou.length && u.length) ds.push(L(`Phân biệt [u] trong « ${ou[0]} » (môi tròn, lưỡi lùi) với [y] trong « ${u[0]} » (môi tròn, lưỡi đẩy ra trước như nói « i »).`, `[u] « ${ou[0]} » / [y] « ${u[0]} ».`, `[u] "${ou[0]}" / [y] "${u[0]}".`));
  else if (ou.length) ds.push(L(`Âm [u] trong « ${ou[0]} »: môi tròn và đưa ra trước, lưỡi lùi về sau (không đọc thành « u » tiếng Việt kiểu [y]).`, `Le son [u] : « ${ou[0]} ».`, `The [u] sound: "${ou[0]}".`));
  else if (u.length) ds.push(L(`Âm [y] trong « ${u[0]} »: môi tròn như « u » nhưng lưỡi để như « i ».`, `Le son [y] : « ${u[0]} ».`, `The [y] sound: "${u[0]}".`));
  if (ds.length < 2) {
    const cam = [...new Set(s.split(/[\s,.;:!?«»()]+/).filter((w) => /[a-zàâéèêîôûç](?:s|t|d|x|z|p)$/i.test(w)).filter((w) => w.length > 2 && !/['’]/.test(w) && !/^(est|et|sept|huit|dix|six|neuf|bus|fils|ours|sud|net|but)$/i.test(w)))].slice(0, 3);
    if (cam.length) ds.push(L(`Chữ cuối câm: ${cam.map((w) => `« ${w} »`).join(", ")}, không bật phụ âm cuối.`, `Lettres finales muettes : ${cam.join(", ")}.`, `Silent final letters: ${cam.join(", ")}.`));
  }
  if (/\?\s*$/.test(s)) ds.push(L("Câu hỏi: lên giọng ở cuối câu.", "Question : l'intonation monte à la fin.", "Question: rising intonation at the end."));
  ds.push(L("Nhịp: chia câu thành cụm ngắn, nhấn nhẹ âm tiết CUỐI mỗi cụm; các âm tiết khác đều nhau.", "Rythme : accent sur la dernière syllabe de chaque groupe.", "Rhythm: stress the last syllable of each group."));
  return ds.slice(0, 3);
}

/* ── Dàn ý cho độc thoại, ý kiến, tranh luận, tả tranh ── */
function goiYDoc(p, cap) {
  const kinh = /souvenir|experience|fete|voyage|raconte|marque/.test(p);
  const tuongLai = /prochaines vacances|projets|allez partir/.test(p);
  const yKien = /opinion|expose|degagez|point de vue|position|probleme pose/.test(p);
  if (yKien) return {
    dan: cap === "B2"
      ? ["Introduction : thème + problématique", "Annonce du plan", "Partie 1 : arguments + exemples", "Partie 2 : nuance ou autre angle", "Conclusion + ouverture"]
      : ["Présenter le document", "Donner son avis", "Deux arguments + un exemple chacun", "Conclure"],
    cau: cap === "B2"
      ? ["Ce document traite de …", "On peut se demander si …", "D'une part, … D'autre part, …", "Prenons l'exemple de …", "Pour conclure, …"]
      : ["Le document parle de …", "À mon avis, …", "Par exemple, …", "C'est pourquoi …"],
    vi: L("Nêu vấn đề trước rồi mới nói ý kiến; mỗi lý do kèm một ví dụ cụ thể.", "Posez le problème, puis votre avis.", "State the issue, then your opinion."),
  };
  if (kinh) return {
    dan: ["Quand et où ?", "Que s'est-il passé ?", "Quelle a été ta réaction ?"],
    cau: ["C'était en … , à …", "Ce jour-là, …", "Ensuite, … et finalement …", "J'étais très … parce que …"],
    vi: L("Kể theo thứ tự thời gian, dùng passé composé cho sự việc và imparfait cho bối cảnh.", "Racontez dans l'ordre.", "Tell it in order."),
  };
  if (tuongLai) return {
    dan: ["Où et avec qui ?", "Qu'est-ce que tu vas faire ?", "Pourquoi ce choix ?"],
    cau: ["Je vais partir à … avec …", "Là-bas, je vais …", "J'ai choisi … parce que …"],
    vi: L("Dùng futur proche: « je vais + động từ nguyên mẫu ».", "Utilisez le futur proche.", "Use the near future."),
  };
  return {
    dan: ["Présenter", "Décrire (deux ou trois détails)", "Dire ce que tu en penses"],
    cau: ["Je voudrais vous présenter …", "Il y a … / Il est …", "Ce que j'aime, c'est …", "Par contre, je n'aime pas …"],
    vi: L("Nói đủ các ý trong đề theo thứ tự; mỗi ý hai câu là vừa.", "Suivez les points du sujet.", "Follow the points in the task."),
  };
}

/* Trả về gợi ý cho MỘT câu. null khi không có gì đáng gợi ý. */
export function goiYNoi(ex, q, i = 0) {
  const dang = dangNoi(ex, q);
  const cap = capBai(ex);
  const goc = thuong(q?.prompt).replace(/^phan \d\.\s*/, "");
  const giamKhao = /^l'examinateur\s*:/.test(goc);
  const p = goc.replace(/^l'examinateur\s*:\s*/, "");
  const n = (ex?.questions || []).length;

  if (dang === "phatAm") return { dang, nhan: L("Gợi ý phát âm", "Aide à la prononciation", "Pronunciation tip"), dong: goiYPhatAm(q?.prompt) };

  if (dang === "hoi") {
    const m = MAU_HOI.find(([re]) => re.test(p));
    return {
      dang, nhan: L("Gợi ý", "Aide", "Hint"),
      cau: [m ? m[1] : moDauChung(p)],
      vi: L(m ? m[2] : "Trả lời thành câu trọn vẹn, rồi thêm một chi tiết về bản thân.", "Ajoutez un détail personnel.", "Add a personal detail."),
    };
  }
  if (dang === "datCau") {
    const the = /avec la carte\s*:\s*«\s*(.+?)\s*\??\s*»/.exec(p)?.[1];
    const m = the ? KHUNG_THE.find(([re]) => re.test(the)) : MAU_DAT_CAU.find(([re]) => re.test(p));
    return {
      dang, nhan: L("Gợi ý", "Aide", "Hint"),
      cau: [m ? m[1] : "Est-ce que … ? / Quel … ?"],
      vi: L("Câu hỏi lịch sự với giám khảo: dùng « vous », lên giọng ở cuối câu.", "Vouvoyez l'examinateur.", "Use « vous » with the examiner."),
    };
  }
  if (dang === "vai") return {
    dang, nhan: L("Gợi ý câu đáp", "Aide pour répondre", "Reply hint"),
    cau: goiYVai(p, i, n, cap, giamKhao),
    vi: L("Giữ đúng vai và mục tiêu trong thẻ tình huống bên trái; trả lời rồi hỏi lại một câu để cuộc nói chuyện đi tiếp.", "Restez dans votre rôle.", "Stay in your role."),
  };
  if (dang === "tranhLuan") return {
    dang, nhan: L("Gợi ý phản hồi", "Aide pour réagir", "Reply hint"),
    cau: /objection|reagit|examinateur/.test(p) || cap === "B2"
      ? ["Je comprends votre point de vue, mais …", "C'est vrai que …, cependant …", "Prenons l'exemple de …", "Je maintiens donc que …"]
      : ["À mon avis, …", "Par exemple, …", "C'est pourquoi …"],
    vi: L("Công nhận một phần ý của giám khảo, rồi đưa lý lẽ và ví dụ để giữ quan điểm.", "Concédez, puis argumentez.", "Concede, then argue."),
  };
  if (dang === "tranh") return {
    dang, nhan: L("Gợi ý", "Aide", "Hint"),
    dan: ["Nhìn tổng thể", "Chọn một chi tiết", "Mô tả hành động"],
    cau: ["Sur la photo, je vois …", "À gauche, il y a …", "La personne porte …", "Elle est en train de …"],
    vi: L("Nói từ cái chung tới cái riêng; dùng « il y a » và thì hiện tại.", "Du général au détail.", "From general to detail."),
  };
  const d = goiYDoc(p, cap);
  return { dang: "doc", nhan: L("Gợi ý dàn ý", "Plan de parole", "Speaking outline"), ...d };
}
