/* Phần 0 Giáo trình A2: bài củng cố và bài xếp lớp 40 câu (12 nền A1, 14 Chặng 1, 14 Chặng 2 và 3).
 * Thứ tự câu của bài xếp lớp là thứ tự chặng: đừng xáo. */
export default ({ them, q, d }) => {
  them({ id: "gta2p01", bai: "a2-p0-cau-truc", ten: "Bạn nhớ cấu trúc đề DELF A2 chưa?", consigne: ["Choisissez la bonne réponse.", "Chọn câu trả lời đúng."], cau: () => [
    q("Phần Nghe của DELF A2 dài bao lâu?", "25 phút", ["20 phút", "45 phút"]),
    q("Mỗi bài Viết cần ít nhất bao nhiêu từ?", "60 từ", ["40 từ", "160 từ"]),
    q("Phần Nói nào KHÔNG có thời gian chuẩn bị?", "Entretien dirigé (phần 1)", ["Monologue suivi (phần 2)", "Exercice en interaction (phần 3)"], "Mười phút chuẩn bị chỉ dành cho phần 2 và phần 3."),
    q("Ở bài Nghe số 4 có 4 hội thoại và 6 tình huống. Còn thừa mấy tình huống?", "Hai", ["Không", "Một"]),
    q("Gặp câu Vrai / Faux ở phần Đọc, bạn phải làm gì?", "Chỉ chọn Vrai hoặc Faux", ["Chọn rồi chép câu chứng minh", "Viết lại câu cho đúng"]),
  ] });
  them({ id: "gta2p02", bai: "a2-p0-cham-diem", ten: "Đậu hay trượt?", consigne: ["Choisissez la bonne réponse.", "Chọn câu trả lời đúng."], cau: () => [
    q("Hà: Nghe 12, Đọc 14, Viết 13, Nói 12. Kết quả?", "Đậu", ["Trượt vì tổng dưới 50", "Trượt vì có phần dưới 5"], "Tổng 51 và không phần nào dưới 5."),
    q("Sơn: Nghe 22, Đọc 23, Viết 4, Nói 20. Kết quả?", "Trượt vì có phần dưới 5", ["Đậu", "Trượt vì tổng dưới 50"], "Tổng 69 nhưng Viết chỉ có 4/25."),
    q("Bài Viết của Mai có 27 từ. Bài đó được mấy điểm?", "0 điểm", ["Một nửa số điểm", "Bị trừ 2 điểm"], "Từ 29 từ trở xuống là 0 điểm cho cả bài."),
    q("Mỗi bài Viết chấm trên bao nhiêu điểm?", "12,5", ["10", "25"]),
    q("Bạn viết cho người lạ mà dùng « tu » và quên lời chào. Mất điểm ở tiêu chí nào?", "Adéquation sociolinguistique", ["Lexique", "Cohérence et cohésion"]),
  ] });

  them({ id: "gta2p0xl", bai: "a2-p0-xep-lop", ten: "Bài kiểm tra xếp lớp A2", consigne: ["Répondez aux questions. Si vous ne savez pas, passez à la question suivante.", "Trả lời các câu hỏi. Không biết thì chuyển sang câu sau."], cau: () => [
    /* 12 câu nền A1 */
    q("Mes parents ___ à Lille.", "habitent", ["habitez", "habitons"]),
    q("Elle ___ trente ans.", "a", ["est", "fait"], "Nói tuổi dùng avoir."),
    q("Je ne bois pas ___ café.", "de", ["du", "le"], "Sau phủ định, du thành de."),
    q("___ est-ce que tu habites ? À Nice.", "Où", ["Quand", "Qui"]),
    q("C'est ma sœur et ___ amie Julie.", "son", ["sa", "ses"], "Trước nguyên âm, dùng son dù danh từ là giống cái."),
    q("Nous allons ___ cinéma ce soir.", "au", ["à la", "à le"]),
    d("Il est 8 h 30. On dit : « Il est huit heures et ___ . »", "demie"),
    d("Demain, je ___ visiter Paris. (tương lai gần, aller)", "vais"),
    d("Hier, nous ___ mangé au restaurant. (passé composé, avoir)", "avons"),
    q("Vous voulez une table. Vous dites :", "Je voudrais une table pour deux, s'il vous plaît.", ["Donne-moi une table !", "Il y a une table pour vous."]),
    q("« Fermé le lundi. » Le magasin est ouvert :", "le mardi", ["le lundi matin", "tous les jours"]),
    q("« Tournez à droite après la poste. » Où est la poste ?", "On la voit avant de tourner", ["À gauche, au bout de la rue", "Après la rue à droite"]),
    /* 14 câu Chặng 1 A2 */
    q("Je ___ Marc depuis cinq ans.", "connais", ["sais", "peux"], "Quen một người: connaître."),
    d("Ils ___ le train à huit heures. (prendre, hiện tại)", "prennent"),
    d("Chut ! Je suis en ___ de travailler. (đang làm)", "train"),
    q("Je ___ de rentrer à l'instant.", "viens", ["vais", "suis"], "Vừa mới làm: venir de."),
    q("___ se passe ici ?", "Qu'est-ce qui", ["Qu'est-ce que", "Qui est-ce que"], "Sau chỗ trống là động từ: qu'est-ce qui."),
    q("C'est un très ___ hôtel.", "bel", ["beau", "belle"], "Trước h câm, beau thành bel."),
    d("Hier, elle est ___ à la gare à midi. (arriver)", "arrivée", "Với être, phân từ hợp giống: arrivée."),
    q("Quand j'étais petit, je ___ au foot tous les jours.", "jouais", ["ai joué", "joue"], "Thói quen trong quá khứ: imparfait."),
    q("Je dormais quand le téléphone ___ .", "a sonné", ["sonnait", "sonne"], "Việc cắt ngang: passé composé."),
    d("Nous nous sommes ___ à sept heures. (se lever, một nhóm con trai)", "levés"),
    q("Il habite ici ___ trois ans. Il aime ce quartier.", "depuis", ["pendant", "il y a"], "Việc còn tiếp diễn: depuis."),
    q("Ma chambre est ___ grande que la cuisine.", "plus", ["très", "trop"]),
    q("Le chat dort ___ la table et le mur.", "entre", ["sur", "sous"]),
    q("J'ai déménagé ___ deux ans.", "il y a", ["depuis", "dans"], "Mốc đã qua: il y a."),
    /* 14 câu Chặng 2 và 3 */
    q("Tu veux des pommes ? Oui, j' ___ prends un kilo.", "en", ["les", "y"], "En thay cho « de + danh từ » và giữ số lượng ở sau."),
    q("Tu connais cette recette ? Oui, je ___ connais.", "la", ["lui", "en"]),
    q("J'écris à ma grand-mère. Je ___ écris souvent.", "lui", ["la", "elle"], "Écrire à quelqu'un: lui."),
    q("La Corse ? J' ___ vais chaque été.", "y", ["en", "la"], "Y thay cho nơi chốn."),
    d("L'année prochaine, je ___ en Italie. (voyager, futur simple)", "voyagerai"),
    q("S'il fait beau demain, nous ___ à la plage.", "irons", ["allions", "sommes allés"], "Si + hiện tại, vế sau dùng tương lai."),
    q("Tu as mal à la tête ? Tu ___ te reposer.", "devrais", ["devais", "as dû"], "Lời khuyên: conditionnel của devoir."),
    q("C'est le film ___ j'ai vu hier.", "que", ["qui", "où"], "Sau chỗ trống là chủ ngữ j': que."),
    q("La ville ___ je suis né est petite.", "où", ["que", "qui"]),
    q("Cet exercice est difficile, mais ___ est facile.", "celui-là", ["celle-là", "ce"]),
    q("Il parle français ___ que son frère.", "mieux", ["meilleur", "bon"], "So sánh hơn của bien là mieux."),
    q("Je n'ai vu ___ dans la rue : elle était vide.", "personne", ["rien", "jamais"]),
    q("Attention ! Il est ___ de fumer dans l'hôpital.", "interdit", ["obligatoire", "gratuit"]),
    q("Il pleuvait beaucoup, ___ nous sommes restés à la maison.", "donc", ["mais", "parce que"], "Donc nêu kết quả."),
  ] });
};
