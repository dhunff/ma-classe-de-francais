/* Grille d'évaluation — Production écrite, DELF A1 đến B2 và DALF C1.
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

/* Mọi trình độ nay theo grille CHÍNH THỨC: A1 từ 20/12/2026, A2, B1, B2 từ 27/12/2026 (xem ghi chú ngay trên từng
 * mục). Đề thật A1, A2 chia phần Viết thành hai bài; hệ thống coi mỗi phần thi là một khối 25 điểm, nên A2
 * gộp hai bài vào cùng tiêu chí. */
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
  /* A2 (27/12): theo grille CHÍNH THỨC của France Éducation International (« grille pe a2 »): hai bài × 12,5
     điểm, mỗi bài năm tiêu chí × 2,5, mỗi tiêu chí bốn mức 0 / 0,5 / 1,5 / 2,5; bài từ 29 từ trở xuống được 0.
     Ở đây gộp hai bài: mỗi tiêu chí tối đa 5. Luyện tập chỉ có một bài thì vẫn chấm trên thang này. Phải khớp
     _thang_pe (migration 337). */
  A2: {
    minWords: 60,
    consigne: "Exercice 1 : décrire un événement ou une expérience personnelle (60 mots minimum). Exercice 2 : écrire pour inviter, remercier, s'excuser, demander, informer ou féliciter (60 mots minimum).",
    adapted: false,
    criteres: [
      { id: "consigne",  max: 5, label: "Réalisation de la tâche",
        label_vi: "Bám sát đề bài",
        aide: "Raconte, décrit et donne ses impressions, ou écrit la lettre demandée, en répondant à tous les points du sujet.",
        aide_vi: "Trả lời đủ các ý của đề: kể, tả, nói cảm nhận, hoặc viết đúng loại thư được yêu cầu; đủ 60 từ mỗi bài." },
      { id: "coherence", max: 5, label: "Cohérence et cohésion",
        label_vi: "Mạch lạc và liên kết",
        aide: "Relie les énoncés avec les articulations les plus fréquentes : et, mais, parce que, d'abord, ensuite.",
        aide_vi: "Ý theo thứ tự dễ theo dõi, nối câu bằng et, mais, parce que, d'abord, ensuite." },
      { id: "sociolang", max: 5, label: "Adéquation sociolinguistique",
        label_vi: "Chọn đúng giọng văn",
        aide: "Utilise les registres de langue et les formules adaptés au destinataire et au contexte.",
        aide_vi: "Lời chào, lời kết và cách xưng tu hay vous hợp với người nhận; bài kể giữ một giọng phù hợp." },
      { id: "lexique",   max: 5, label: "Lexique",
        label_vi: "Vốn từ và mặt chữ",
        aide: "Possède un vocabulaire suffisant pour les situations courantes ; orthographie correctement les mots familiers.",
        aide_vi: "Đủ từ cho các tình huống đời thường, dùng đúng nghĩa và viết đúng chính tả từ quen." },
      { id: "morpho",    max: 5, label: "Morphosyntaxe",
        label_vi: "Hợp giống–số và chia động từ",
        aide: "Utilise des structures et des formes simples ; des erreurs restent possibles, mais le sens général est clair.",
        aide_vi: "Câu đơn giản đúng, dùng được présent và passé composé, hợp giống số cơ bản; còn sai nhưng ý vẫn rõ." },
    ],
  },
  /* B1, B2 (27/12): theo grille CHÍNH THỨC của France Éducation International (« grille pe b1 », « grille pe b2 »,
     dùng từ 09/2022): năm tiêu chí × 5, mỗi tiêu chí bốn mức 0 / 1 / 3 / 5. Bài dưới một nửa số từ (B1 từ 79, B2 từ
     124 từ trở xuống) được 0 ở mọi tiêu chí: máy chủ áp luật này, xem loiNhacPE.js. Khớp _thang_pe (migration 345). */
  B1: {
    minWords: 160,
    consigne: "Essai, courrier ou article d'environ 160 mots exprimant un point de vue.",
    adapted: false,
    criteres: [
      { id: "consigne", max: 5, label: "Réalisation de la tâche",
        label_vi: "Bám sát đề bài",
        aide: "Présente des faits, des événements ou des expériences avec des détails simples, donne son opinion ou des conseils et les justifie.",
        aide_vi: "Kể sự việc hay trải nghiệm có chi tiết, nói ra ý kiến hoặc lời khuyên kèm lý do; đúng loại bài đề yêu cầu, đủ 160 từ." },
      { id: "coherence", max: 5, label: "Cohérence et cohésion",
        label_vi: "Mạch lạc và liên kết",
        aide: "Relie des idées simples en un texte qui se suit ; la ponctuation et la mise en page aident la lecture.",
        aide_vi: "Các ý nối nhau thành một bài liền mạch, có chia đoạn và dấu câu giúp người đọc theo kịp. Không có số từ nối bắt buộc." },
      { id: "sociolang", max: 5, label: "Adéquation sociolinguistique",
        label_vi: "Chọn đúng giọng văn",
        aide: "Choisit tu ou vous et un registre adaptés au destinataire ; ouvre et ferme le texte avec les formules qui conviennent.",
        aide_vi: "Chọn tu hay vous và giọng văn đúng với người nhận; lời mở đầu và lời kết hợp với thư, email hoặc bài diễn đàn." },
      { id: "lexique", max: 5, label: "Lexique",
        label_vi: "Vốn từ và mặt chữ",
        aide: "Dispose d'un vocabulaire suffisant pour les sujets courants, l'emploie avec justesse et l'orthographie correctement.",
        aide_vi: "Đủ từ cho các chủ đề quen thuộc, dùng đúng nghĩa, viết đúng chính tả. Thử một từ khó hơn trình độ mà sai thì không bị trừ." },
      { id: "morpho", max: 5, label: "Morphosyntaxe",
        label_vi: "Hợp giống–số và chia động từ",
        aide: "Maîtrise les phrases simples et les phrases complexes courantes ; varie les temps et les modes utiles à la tâche.",
        aide_vi: "Câu đơn và câu phức thường gặp (qui, que, parce que…) đúng; dùng được nhiều thì, có conditionnel khi khuyên; hợp giống số đúng." },
    ],
  },
  B2: {
    minWords: 250,
    consigne: "Texte argumenté d'environ 250 mots (contribution, lettre formelle, article).",
    adapted: false,
    criteres: [
      { id: "consigne", max: 5, label: "Réalisation de la tâche",
        label_vi: "Bám sát đề bài",
        aide: "Expose des faits précis et défend une position avec des arguments clairs, nuancés et illustrés d'exemples.",
        aide_vi: "Nêu sự việc cụ thể làm nền rồi bảo vệ lập trường bằng luận điểm rõ, có ví dụ, biết nhượng bộ hoặc xét ý kiến ngược lại; đủ 250 từ." },
      { id: "coherence", max: 5, label: "Cohérence et cohésion",
        label_vi: "Mạch lạc và liên kết",
        aide: "Organise l'argumentation avec des paragraphes et des connecteurs logiques variés, employés à bon escient.",
        aide_vi: "Bài có bố cục và chia đoạn phục vụ lập luận; từ nối logic đa dạng (cependant, bien que, toutefois) và dùng đúng chỗ." },
      { id: "sociolang", max: 5, label: "Adéquation sociolinguistique",
        label_vi: "Chọn đúng giọng văn",
        aide: "Respecte le cadre formel du début à la fin ; formules et ton adaptés au destinataire, même pour exprimer un désaccord.",
        aide_vi: "Giữ giọng trang trọng từ đầu đến cuối, lời mở và lời kết đúng kiểu; phản đối hay khiếu nại vẫn lịch sự." },
      { id: "lexique", max: 5, label: "Lexique",
        label_vi: "Vốn từ và mặt chữ",
        aide: "Emploie un vocabulaire assez étendu et précis, au-delà de la vie quotidienne ; peu d'erreurs d'orthographe.",
        aide_vi: "Vốn từ rộng và chính xác, vượt khỏi chuyện thường ngày; ít lỗi chính tả, nhầm lẫn lẻ tẻ không gây hiểu sai." },
      { id: "morpho", max: 5, label: "Morphosyntaxe",
        label_vi: "Hợp giống–số và chia động từ",
        aide: "Varie les structures simples et complexes ; maîtrise les temps, les modes et la concordance attendus.",
        aide_vi: "Cấu trúc câu đa dạng (bị động, quan hệ, câu phụ, nhấn mạnh); dùng đúng conditionnel, subjonctif và hoà hợp thì; hợp giống số chắc." },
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

/* Thang B1, B2 TRƯỚC 27/12. CHỈ để đọc phiếu đã chấm và nhận ra đề còn lưu bản chép của thang này (grilleRubric.js):
   không chấm bài mới bằng nó. Tiêu chí trùng mã (consigne, coherence, morpho) có điểm tối đa KHÁC thang mới. */
export const GRILLE_CU = {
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
};
