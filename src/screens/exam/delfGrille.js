/* Grille d'évaluation — Production écrite, DELF B1 và B2.
 *
 * Đây là thang chấm chính thức của France Éducation international: mỗi tiêu chí
 * một số điểm, cộng lại đúng 25.
 *
 * ⚠️ ĐỐI CHIẾU VỚI BẢN IN CỦA BẠN trước khi tin tuyệt đối. Grille có chỉnh sửa
 * theo từng đợt cải cách, và một tiêu chí lệch 1 điểm là mọi bài chấm lệch
 * theo. Cấu trúc dưới đây theo bản đang lưu hành; tổng đã kiểm bằng
 * `check:grille`.
 *
 * File này không import gì, nên scripts/check-grille.mjs chạy thẳng bằng node.
 * Từng nằm ở supabase/functions/_shared/ khi còn hàm AI chấm; chuyển về đây khi
 * bỏ hàm đó — một bản duy nhất thì không có gì để trôi khỏi nhau.
 */

/* 20/12: A1 nay theo grille CHÍNH THỨC (xem ngay trên mục A1); đoạn dưới còn đúng cho A2.
 *
 * ⚠️ A1 và A2 là bản PHỎNG THEO, quy về thang 25 — nói rõ để không ai tưởng
 * đây là bản sao y grille chính thức.
 *
 * Đề thi thật ở hai trình độ này chia Production écrite thành HAI bài tập với
 * thang riêng (A1: điền phiếu 10đ + viết câu 15đ; A2: hai bài ~12–13đ). Hệ
 * thống của ta coi mỗi phần thi là một khối 25 điểm, nên giữ nguyên cấu trúc
 * đó sẽ không khớp.
 *
 * Với việc TỰ CHẤM thì phỏng theo là đủ và đúng mục đích: giá trị nằm ở chỗ
 * người học đọc lại bài mình theo từng tiêu chí, không nằm ở con số cuối. B1 và
 * B2 thì bám sát grille chính thức vì đó là hai trình độ hệ thống nhắm tới.
 */
export const GRILLE = {
  /* A1 (20/12): theo grille CHÍNH THỨC « Nouvelles grilles » (delfdalf.ch, Grille_PE_A1.pdf):
     bài 1 điền phiếu 10 điểm (chấm từng ô, ở đây gộp thành một tiêu chí) + bài 2 năm tiêu chí
     × 3 điểm, mỗi tiêu chí chỉ có bốn mức 0 / 0,5 / 2 / 3 (mốc ở peBareme.js). Dưới 20 từ
     (≤ 50 % của 40) thì bài 2 được 0 ở mọi tiêu chí. Bài Luyện tập không có phiếu: cham-pe bỏ
     tiêu chí « fiche ». Phải khớp _thang_pe (migration 296). */
  A1: {
    minWords: 40,
    consigne: "Exercice 1 : remplir une fiche. Exercice 2 : rédiger un message simple (au moins 40 mots).",
    adapted: false,
    criteres: [
      { id: "fiche",     max: 10, label: "Exercice 1 : remplir une fiche",
        label_vi: "Điền phiếu thông tin",
        aide: "Chaque information demandée est donnée dans la bonne case (nom, âge, nationalité, adresse, profession…).",
        aide_vi: "Bài 1: điền đúng từng ô của phiếu (họ tên, tuổi, quốc tịch, địa chỉ, nghề…)." },
      { id: "consigne",  max: 3, label: "Réalisation de la tâche",
        label_vi: "Bám sát đề bài",
        aide: "Peut écrire un message personnel sous forme d'une suite d'expressions et de phrases simples en adéquation avec la tâche.",
        aide_vi: "Bài 2: đúng loại tin nhắn, trả lời đủ các ý đề hỏi bằng câu đơn giản, viết đủ số từ." },
      { id: "coherence", max: 3, label: "Cohérence et cohésion",
        label_vi: "Mạch lạc và liên kết",
        aide: "Relie des groupes de mots avec des connecteurs simples tels que « et », « mais », « alors », « parce que ».",
        aide_vi: "Bài 2: nối câu bằng et, mais, alors, parce que; ý theo thứ tự hợp lý." },
      { id: "sociolang", max: 3, label: "Adéquation sociolinguistique",
        label_vi: "Chọn đúng giọng văn",
        aide: "Utilise les formules de salutation et de prise de congé ; choisit tu ou vous selon le destinataire.",
        aide_vi: "Bài 2: có lời chào, lời kết, ký tên; dùng tu hay vous đúng người nhận." },
      { id: "lexique",   max: 3, label: "Lexique",
        label_vi: "Vốn từ và mặt chữ",
        aide: "Possède un répertoire élémentaire de mots et d'expressions relatifs à des situations concrètes.",
        aide_vi: "Bài 2: dùng được vốn từ cơ bản của chủ đề, viết đúng chính tả từ quen." },
      { id: "morpho",    max: 3, label: "Morphosyntaxe",
        label_vi: "Hợp giống–số và chia động từ",
        aide: "Utilise de façon limitée des structures très simples ; les erreurs ne gênent pas la compréhension.",
        aide_vi: "Bài 2: chia động từ hiện tại, hợp giống số, câu đơn giản; còn sai nhưng vẫn hiểu được." },
    ],
  },
  A2: {
    minWords: 60,
    consigne: "Décrire un événement ou une expérience, et écrire un message simple (invitation, remerciement, excuse).",
    adapted: true,
    criteres: [
      { id: "consigne",     max: 2, label: "Respect de la consigne",
        label_vi: "Bám sát đề bài",
        aide: "Respecte la situation, le type de message et la longueur demandée.",
        aide_vi: "Đúng tình huống, đúng loại tin nhắn, và đủ độ dài đề yêu cầu." },
      { id: "raconter",     max: 4, label: "Capacité à raconter et à décrire",
        label_vi: "Kể lại và mô tả",
        aide: "Décrit des activités passées ou des expériences personnelles.",
        aide_vi: "Kể lại được việc đã làm hoặc một trải nghiệm của mình." },
      { id: "impressions",  max: 3, label: "Capacité à donner ses impressions",
        label_vi: "Nói cảm nhận của mình",
        aide: "Communique sommairement ce qu'il ou elle a ressenti.",
        aide_vi: "Nói được sơ lược mình thấy thế nào — thích hay không thích, vì sao." },
      { id: "coherence",    max: 2, label: "Cohérence et cohésion",
        label_vi: "Mạch lạc và liên kết",
        aide: "Relie des énoncés avec des connecteurs simples : et, mais, parce que.",
        aide_vi: "Nối các câu bằng connecteur đơn giản: et, mais, parce que." },
      { id: "etendue_lex",  max: 2, label: "Étendue du vocabulaire",
        label_vi: "Vốn từ rộng",
        aide: "Vocabulaire suffisant pour les situations de la vie quotidienne.",
        aide_vi: "Vốn từ đủ dùng cho các tình huống đời thường." },
      { id: "maitrise_lex", max: 2, label: "Maîtrise du vocabulaire",
        label_vi: "Dùng từ chính xác",
        aide: "Contrôle restreint mais suffisant pour être compris.",
        aide_vi: "Còn nhầm từ, nhưng người đọc vẫn hiểu đúng ý." },
      { id: "orthographe",  max: 2, label: "Orthographe lexicale",
        label_vi: "Chính tả và dấu câu",
        aide: "Copie correctement de courtes expressions et des mots courants.",
        aide_vi: "Viết đúng chính tả các từ quen thuộc và cụm ngắn." },
      { id: "phrases",      max: 2, label: "Degré d'élaboration des phrases",
        label_vi: "Cấu trúc câu",
        aide: "Produit des phrases simples, parfois reliées.",
        aide_vi: "Viết câu đơn, thỉnh thoảng nối được hai câu với nhau." },
      { id: "temps",        max: 3, label: "Choix des temps et des modes",
        label_vi: "Thì và thức",
        aide: "Emploie le présent et le passé composé de façon globalement correcte.",
        aide_vi: "Dùng présent và passé composé nhìn chung đúng." },
      { id: "morpho",       max: 3, label: "Morphosyntaxe",
        label_vi: "Hợp giống–số và chia động từ",
        aide: "Accords simples, déterminants, formes verbales apprises.",
        aide_vi: "Hợp giống–số cơ bản, mạo từ, và các dạng động từ đã học." },
    ],
  },
  B1: {
    minWords: 160,
    consigne: "Essai, courrier ou article d'environ 160 mots exprimant un point de vue.",
    criteres: [
      { id: "consigne",     max: 2, label: "Respect de la consigne",
        label_vi: "Bám sát đề bài",
        aide: "Respecte la situation, le type d'écrit et la longueur demandée.",
        aide_vi: "Đúng loại văn bản đề yêu cầu, đúng tình huống và người nhận, đủ 160 từ." },
      { id: "faits",        max: 4, label: "Capacité à présenter des faits",
        label_vi: "Trình bày sự việc",
        aide: "Décrit des faits, des événements ou des expériences de façon compréhensible.",
        aide_vi: "Kể được sự việc rõ ràng, để người chưa biết gì cũng theo được." },
      { id: "pensee",       max: 4, label: "Capacité à exprimer sa pensée",
        label_vi: "Nói ra suy nghĩ của mình",
        aide: "Présente ses idées, ses sentiments et/ou ses réactions et donne son opinion.",
        aide_vi: "Nói ra được mình nghĩ gì và vì sao, kèm ví dụ từ đời sống của mình." },
      { id: "coherence",    max: 3, label: "Cohérence et cohésion",
        label_vi: "Mạch lạc và liên kết",
        aide: "Enchaîne une série d'éléments courts, simples et distincts en un discours qui s'enchaîne.",
        aide_vi: "Bài có bố cục và các câu nối vào nhau; B1 cần khoảng 5–6 connecteur khác nhau." },
      { id: "etendue_lex",  max: 2, label: "Étendue du vocabulaire",
        label_vi: "Vốn từ rộng",
        aide: "Utilise un répertoire élémentaire mais suffisant pour le sujet.",
        aide_vi: "Vốn từ đủ rộng cho chủ đề, và biết đổi cách nói để không lặp." },
      { id: "maitrise_lex", max: 2, label: "Maîtrise du vocabulaire",
        label_vi: "Dùng từ chính xác",
        aide: "Le vocabulaire est globalement correct malgré des confusions.",
        aide_vi: "Dùng từ đúng nghĩa; còn nhầm nhưng không gây hiểu sai." },
      { id: "orthographe",  max: 1, label: "Maîtrise de l'orthographe lexicale",
        label_vi: "Chính tả và dấu câu",
        aide: "Orthographe, ponctuation et mise en page assez justes pour être suivies.",
        aide_vi: "Chính tả, dấu câu và cách trình bày đủ chuẩn để người đọc theo được." },
      { id: "phrases",      max: 2, label: "Degré d'élaboration des phrases",
        label_vi: "Cấu trúc câu",
        aide: "Produit des phrases simples et complexes.",
        aide_vi: "Viết được cả câu đơn lẫn câu phức, không chỉ toàn câu ngắn nối bằng et." },
      { id: "temps",        max: 2, label: "Choix des temps et des modes",
        label_vi: "Thì và thức",
        aide: "Fait preuve d'un bon contrôle malgré de nettes influences de la langue maternelle.",
        aide_vi: "Chọn đúng thì và thức; kiểm soát tốt dù còn ảnh hưởng của tiếng mẹ đẻ." },
      { id: "morpho",       max: 3, label: "Morphosyntaxe — orthographe grammaticale",
        label_vi: "Hợp giống–số và chia động từ",
        aide: "Accord en genre et nombre, pronoms, marques verbales.",
        aide_vi: "Hợp giống–số, đại từ, đuôi động từ. Ở B1 đây là tiêu chí nặng thứ hai." },
    ],
  },
  B2: {
    minWords: 250,
    consigne: "Texte argumenté d'environ 250 mots (contribution, lettre formelle, article).",
    criteres: [
      { id: "consigne",     max: 2, label: "Respect de la consigne",
        label_vi: "Bám sát đề bài",
        aide: "Respecte la situation, le type d'écrit et la longueur indiquée.",
        aide_vi: "Đúng loại văn bản, đúng người nhận, và đủ độ dài 250 từ." },
      { id: "sociolang",    max: 2, label: "Correction sociolinguistique",
        label_vi: "Chọn đúng giọng văn",
        aide: "Adapte le registre à la situation et au destinataire.",
        aide_vi: "Giọng văn hợp với người nhận và giữ đều cả bài — vous hay tu, trang trọng hay thân mật." },
      { id: "faits",        max: 3, label: "Capacité à présenter des faits",
        label_vi: "Trình bày sự việc",
        aide: "Évoque avec clarté et précision faits, événements ou situations.",
        aide_vi: "Nêu sự việc rõ và chính xác, có con số hoặc mốc thời gian, và phục vụ lập luận." },
      { id: "argumenter",   max: 4, label: "Capacité à argumenter",
        label_vi: "Lập luận",
        aide: "Développe une argumentation, souligne les points importants, illustre par des exemples.",
        aide_vi: "Luận điểm phát triển đầy đủ, có ví dụ minh hoạ, và trả lời được ý kiến ngược lại." },
      { id: "coherence",    max: 3, label: "Cohérence et cohésion",
        label_vi: "Mạch lạc và liên kết",
        aide: "Utilise avec efficacité une gamme étendue de connecteurs.",
        aide_vi: "Bố cục rõ và connecteur đa dạng; B2 cần 8–10 loại, gồm cả toutefois, en revanche." },
      { id: "etendue_lex",  max: 2, label: "Étendue du vocabulaire",
        label_vi: "Vốn từ rộng",
        aide: "Vocabulaire étendu, variations pour éviter les répétitions.",
        aide_vi: "Vốn từ rộng, có từ riêng của chủ đề, và biết biến đổi để tránh lặp." },
      { id: "maitrise_lex", max: 2, label: "Maîtrise du vocabulaire",
        label_vi: "Dùng từ chính xác",
        aide: "Peu d'erreurs, aucune ne gêne la compréhension.",
        aide_vi: "Rất ít lỗi dùng từ, và không lỗi nào gây hiểu sai." },
      { id: "orthographe",  max: 1, label: "Maîtrise de l'orthographe",
        label_vi: "Chính tả và dấu câu",
        aide: "Orthographe et ponctuation relativement exactes.",
        aide_vi: "Chính tả và dấu câu tương đối chuẩn." },
      { id: "phrases",      max: 2, label: "Degré d'élaboration des phrases",
        label_vi: "Cấu trúc câu",
        aide: "Variété de structures, y compris complexes.",
        aide_vi: "Nhiều kiểu cấu trúc khác nhau, kể cả câu phức." },
      { id: "temps",        max: 2, label: "Choix des temps et des modes",
        label_vi: "Thì và thức",
        aide: "Bon contrôle, erreurs non systématiques.",
        aide_vi: "Kiểm soát tốt thì và thức; ở B2 subjonctif là thứ được mong đợi, không phải điểm cộng." },
      { id: "morpho",       max: 2, label: "Morphosyntaxe",
        label_vi: "Hợp giống–số và chia động từ",
        aide: "Bon contrôle grammatical, erreurs occasionnelles sans malentendu.",
        aide_vi: "Kiểm soát ngữ pháp tốt; lỗi thưa và không gây hiểu nhầm." },
    ],
  },
  /* ⚠️ C1 (02/10) — PHỎNG THEO, quy về thang 25. C1 thuộc DALF, không phải
     DELF: bài viết thật gồm TỔNG HỢP tài liệu + ESSAI lập luận, thang riêng.
     Hệ thống coi mỗi phần là một khối 25 điểm, nên đây là bản rút gọn cho
     việc TỰ CHẤM một bài essai — đúng tinh thần A1/A2 ở trên, không phải bản
     sao grille chính thức. Trước khi có bản này, đề C1 rơi về thang B1. */
  C1: {
    minWords: 250,
    adapted: true,
    consigne: "Essai argumenté d'environ 250 mots sur une question de société.",
    criteres: [
      { id: "consigne",     max: 2, label: "Respect de la consigne",
        label_vi: "Bám sát đề bài",
        aide: "Traite la question posée, respecte le type d'écrit et la longueur.",
        aide_vi: "Trả lời ĐÚNG câu hỏi đề đặt ra (không lạc sang chủ đề gần), đúng thể loại, đủ độ dài." },
      { id: "sociolang",    max: 2, label: "Correction sociolinguistique",
        label_vi: "Chọn đúng giọng văn",
        aide: "Registre soutenu, adapté au lecteur, maintenu sur tout le texte.",
        aide_vi: "Giọng văn trang trọng, hợp người đọc, giữ đều từ đầu đến cuối." },
      { id: "argumenter",   max: 5, label: "Capacité à argumenter",
        label_vi: "Lập luận",
        aide: "Prend position, développe des arguments nuancés, réfute les objections, illustre.",
        aide_vi: "Có lập trường rõ; luận điểm có sắc thái, phản bác được ý kiến ngược lại, có ví dụ cụ thể." },
      { id: "coherence",    max: 4, label: "Cohérence et structure",
        label_vi: "Mạch lạc và liên kết",
        aide: "Introduction avec problématique, plan visible, conclusion qui répond à la question.",
        aide_vi: "Mở bài nêu vấn đề, thân bài có dàn ý rõ, kết bài trả lời đúng câu hỏi." },
      { id: "etendue_lex",  max: 3, label: "Étendue et précision du vocabulaire",
        label_vi: "Vốn từ rộng",
        aide: "Lexique riche et précis, y compris abstrait ; reformulations.",
        aide_vi: "Từ vựng phong phú, chính xác, kể cả từ trừu tượng; biết diễn đạt lại để tránh lặp." },
      { id: "orthographe",  max: 2, label: "Orthographe et ponctuation",
        label_vi: "Chính tả và dấu câu",
        aide: "Orthographe et ponctuation exactes, quelques lapsus tolérés.",
        aide_vi: "Chính tả và dấu câu chuẩn; chỉ vài lỗi sơ suất." },
      { id: "phrases",      max: 3, label: "Complexité des phrases",
        label_vi: "Cấu trúc câu",
        aide: "Structures complexes variées, maîtrisées.",
        aide_vi: "Nhiều cấu trúc phức (mệnh đề quan hệ ghép, nominalisation, participe) và dùng đúng." },
      { id: "morpho",       max: 4, label: "Correction grammaticale",
        label_vi: "Hợp giống–số và chia động từ",
        aide: "Haut niveau de correction ; erreurs rares et difficiles à repérer.",
        aide_vi: "Ngữ pháp chuẩn ở mức cao; lỗi hiếm và khó nhận ra — subjonctif, concordance, accords." },
    ],
  },
};

export const tongDiem = (level) =>
  (GRILLE[level]?.criteres ?? []).reduce((n, c) => n + c.max, 0);
