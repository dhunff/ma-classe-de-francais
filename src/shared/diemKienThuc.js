/* Danh sách ĐIỂM KIẾN THỨC cho nhãn từng câu (Phần E2, chủ dự án chọn 08/12/2026).
 *
 * Mỗi câu mang: kỹ năng (CO, CE, PE, PO, MS: suy từ bài), trình độ (mặc định = trình độ bài),
 * và 1 đến 2 điểm kiến thức trong danh sách dưới đây.
 *
 * · Ngữ pháp: mỗi điểm là MỘT CHỦ ĐỀ xuyên trình độ, trỏ tới các bài « Học ngữ pháp » có sẵn
 *   (content/nguPhap). Câu sai thì chọn bài theo trình độ câu (`baiChoDiem`). Vài mục ngoài ngữ pháp
 *   cũng trỏ bài nhập môn (số đếm, phát âm).
 * · Từ vựng, hiểu (Nghe và Đọc dùng chung, kỹ năng nằm ở nhãn kỹ năng), Viết, Nói: mục tự soạn.
 *   `cu` = giá trị cũ của `questions.point_gram` / `questions.competence` gộp vào mục này, để
 *   chép nhãn cũ sang mà không đọc lại câu.
 *
 * Mã là khoá lưu trong database: ĐỪNG đổi mã đã dùng, chỉ thêm mã mới hoặc sửa tên hiển thị. */

export const NHOM_DIEM = ["ngu_phap", "tu_vung", "hieu", "viet", "noi"];

export const DIEM_KIEN_THUC = [
  // ── Ngữ pháp ──
  { ma: "ng-etre-avoir", nhom: "ngu_phap", vi: "Être và avoir", fr: "Être et avoir", en: "Être and avoir", bai: ["a1-etre-avoir"] },
  { ma: "ng-hien-tai", nhom: "ngu_phap", vi: "Thì hiện tại", fr: "Le présent", en: "Present tense", bai: ["a1-present", "a2-present", "b1-present"], cu: ["temps_present"] },
  { ma: "ng-qua-khu", nhom: "ngu_phap", vi: "Các thì quá khứ", fr: "Les temps du passé", en: "Past tenses", bai: ["a1-passe-compose", "a2-temps-passe", "b1-temps-passe", "b2-temps-passe", "c1-temps-litteraires"], cu: ["temps_passe"] },
  { ma: "ng-tuong-lai", nhom: "ngu_phap", vi: "Các thì tương lai", fr: "Les temps du futur", en: "Future tenses", bai: ["a1-futur-proche", "a2-futur", "b1-temps-futur"], cu: ["temps_futur"] },
  { ma: "ng-phoi-hop-thi", nhom: "ngu_phap", vi: "Phối hợp thì", fr: "La concordance des temps", en: "Sequence of tenses", bai: ["c1-concordance"] },
  { ma: "ng-menh-lenh", nhom: "ngu_phap", vi: "Thức mệnh lệnh", fr: "L'impératif", en: "Imperative", bai: ["a2-imperatif"] },
  { ma: "ng-conditionnel", nhom: "ngu_phap", vi: "Conditionnel", fr: "Le conditionnel", en: "Conditional", bai: ["b1-conditionnel", "b2-conditionnel"] },
  { ma: "ng-subjonctif", nhom: "ngu_phap", vi: "Subjonctif", fr: "Le subjonctif", en: "Subjunctive", bai: ["b1-subjonctif-present", "b2-subjonctif"], cu: ["modes_verbaux"] },
  { ma: "ng-bi-dong", nhom: "ngu_phap", vi: "Thể bị động", fr: "La voix passive", en: "Passive voice", bai: ["b1-passif", "b2-passif"] },
  { ma: "ng-phan-tu", nhom: "ngu_phap", vi: "Gérondif, phân từ, nguyên mẫu", fr: "Gérondif, participe, infinitif", en: "Gerund, participle, infinitive", bai: ["b1-gerondif", "b2-gerondif-participe", "b2-infinitif", "c1-participe-absolu"] },
  { ma: "ng-cau-hoi", nhom: "ngu_phap", vi: "Câu hỏi", fr: "L'interrogation", en: "Questions", bai: ["a1-interrogation", "a2-interrogation", "b1-interrogation"] },
  { ma: "ng-phu-dinh", nhom: "ngu_phap", vi: "Câu phủ định", fr: "La négation", en: "Negation", bai: ["a1-negation", "a2-negation", "b1-negation"] },
  { ma: "ng-il-cest", nhom: "ngu_phap", vi: "Il est, c'est, il y a", fr: "Il est, c'est, il y a", en: "Il est, c'est, il y a", bai: ["a1-il-cest"] },
  { ma: "ng-mao-tu", nhom: "ngu_phap", vi: "Danh từ và mạo từ", fr: "Noms et articles", en: "Nouns and articles", bai: ["a1-nom-article", "a1-partitif", "a2-article"] },
  { ma: "ng-tinh-tu", nhom: "ngu_phap", vi: "Tính từ", fr: "L'adjectif", en: "Adjectives", bai: ["a1-adjectif", "a2-adjectif", "b1-adjectif"] },
  { ma: "ng-chi-dinh-so-huu", nhom: "ngu_phap", vi: "Chỉ định và sở hữu", fr: "Démonstratifs et possessifs", en: "Demonstratives and possessives", bai: ["a1-demonstratif-possessif", "a2-demonstratif-possessif"] },
  { ma: "ng-so-sanh", nhom: "ngu_phap", vi: "So sánh", fr: "La comparaison", en: "Comparison", bai: ["a2-comparaison"] },
  { ma: "ng-trang-tu", nhom: "ngu_phap", vi: "Trạng từ", fr: "Les adverbes", en: "Adverbs", bai: ["a2-adverbes"] },
  { ma: "ng-dai-tu-bo-ngu", nhom: "ngu_phap", vi: "Đại từ bổ ngữ (le, lui, y, en…)", fr: "Pronoms compléments", en: "Object pronouns", bai: ["a1-toniques-cod-coi", "a2-pronoms-complements", "b1-pronoms", "b2-doubles-pronoms"] },
  { ma: "ng-dai-tu-quan-he", nhom: "ngu_phap", vi: "Đại từ quan hệ", fr: "Pronoms relatifs", en: "Relative pronouns", bai: ["a1-qui-que", "a2-relatifs", "b1-pronoms-relatifs", "b2-relatifs", "c1-pronoms-relatifs"] },
  { ma: "ng-bat-dinh", nhom: "ngu_phap", vi: "Từ bất định", fr: "Les indéfinis", en: "Indefinites", bai: ["b1-indefinis", "c1-indefinis-nuances"] },
  { ma: "ng-noi-chon", nhom: "ngu_phap", vi: "Giới từ nơi chốn", fr: "Prépositions de lieu", en: "Prepositions of place", bai: ["a1-lieu"] },
  { ma: "ng-thoi-gian", nhom: "ngu_phap", vi: "Diễn đạt thời gian", fr: "Exprimer le temps", en: "Expressing time", bai: ["a1-temps", "a2-temps", "b1-expressions-temps", "b2-conjonctions-temps"] },
  { ma: "ng-gian-tiep", nhom: "ngu_phap", vi: "Câu gián tiếp", fr: "Le discours indirect", en: "Reported speech", bai: ["b1-discours-indirect-present", "b2-discours-indirect"] },
  { ma: "ng-nguyen-nhan", nhom: "ngu_phap", vi: "Nguyên nhân, hệ quả, mục đích", fr: "Cause, conséquence, but", en: "Cause, consequence, purpose", bai: ["a2-cause-consequence", "b1-relations-logiques", "b2-cause-consequence-but"], cu: ["cause_consequence"] },
  { ma: "ng-gia-thiet", nhom: "ngu_phap", vi: "Giả thiết và điều kiện", fr: "Hypothèse et condition", en: "Hypothesis and condition", bai: ["b2-hypothese-condition", "c1-hypothese"], cu: ["but_hypothese"] },
  { ma: "ng-doi-lap", nhom: "ngu_phap", vi: "Đối lập và nhượng bộ", fr: "Opposition et concession", en: "Opposition and concession", bai: ["b2-opposition-concession", "c1-concession"] },
  { ma: "ng-tu-noi", nhom: "ngu_phap", vi: "Từ nối lập luận", fr: "Connecteurs logiques", en: "Logical connectors", bai: ["b1-relations-logiques", "c1-argumentation"], cu: ["articulation_logique"] },
  { ma: "ng-van-phong", nhom: "ngu_phap", vi: "Văn phong trang trọng (danh từ hoá, đảo ngữ, nhấn mạnh)", fr: "Style soutenu", en: "Formal style", bai: ["c1-nominalisation", "c1-inversion", "c1-mise-en-relief", "c1-modalisation", "c1-registres"] },
  { ma: "ng-chinh-ta", nhom: "ngu_phap", vi: "Chính tả và từ đồng âm", fr: "Orthographe et homophones", en: "Spelling and homophones", bai: ["a1-homophones", "nm-chinh-ta"], cu: ["morphosyntaxe"] },

  // ── Từ vựng ──
  { ma: "tv-nghia", nhom: "tu_vung", vi: "Nghĩa của từ theo chủ đề", fr: "Lexique thématique", en: "Topic vocabulary", cu: ["lexique_thematique"] },
  { ma: "tv-ket-hop", nhom: "tu_vung", vi: "Cụm từ cố định, kết hợp từ", fr: "Expressions et collocations", en: "Set phrases and collocations" },
  { ma: "tv-cau-tao", nhom: "tu_vung", vi: "Cấu tạo từ (họ từ, tiền tố, hậu tố)", fr: "Formation des mots", en: "Word formation", cu: ["formation_mots"] },

  // ── Hiểu (Nghe và Đọc; kỹ năng nằm ở nhãn kỹ năng của câu) ──
  { ma: "hieu-y-chinh", nhom: "hieu", vi: "Ý chính, chủ đề", fr: "Idée principale", en: "Main idea" },
  { ma: "hieu-chi-tiet", nhom: "hieu", vi: "Thông tin chi tiết (ai, ở đâu, cái gì)", fr: "Informations précises", en: "Specific details", cu: ["detail"] },
  { ma: "hieu-so-lieu", nhom: "hieu", vi: "Số, giờ, ngày, giá", fr: "Chiffres, heures, dates, prix", en: "Numbers, times, dates, prices", bai: ["nm-so-dem"], cu: ["chiffre_date"] },
  { ma: "hieu-ham-y", nhom: "hieu", vi: "Hàm ý, suy luận", fr: "Implicite et inférence", en: "Inference", cu: ["inference"] },
  { ma: "hieu-quan-diem", nhom: "hieu", vi: "Quan điểm, thái độ, giọng điệu", fr: "Opinion, attitude, ton", en: "Opinion, attitude, tone", cu: ["opinion_ton"] },
  { ma: "hieu-muc-dich", nhom: "hieu", vi: "Loại tài liệu, mục đích, người nhận", fr: "Type de document, intention", en: "Document type and purpose" },
  { ma: "hieu-dien-dat-lai", nhom: "hieu", vi: "Nhận ra ý được diễn đạt bằng từ khác", fr: "Reformulation", en: "Recognising paraphrase" },
  { ma: "hieu-lap-luan", nhom: "hieu", vi: "Cấu trúc lập luận, liên kết các đoạn", fr: "Structure argumentative", en: "Argument structure", cu: ["structure_logique"] },

  // ── Viết ──
  { ma: "viet-yeu-cau", nhom: "viet", vi: "Đáp ứng yêu cầu đề (đủ ý, đúng số từ)", fr: "Respect de la consigne", en: "Meeting the task" },
  { ma: "viet-bo-cuc", nhom: "viet", vi: "Bố cục và liên kết bài viết", fr: "Cohérence et cohésion", en: "Organisation and cohesion" },
  { ma: "viet-the-loai", nhom: "viet", vi: "Thể loại và giọng văn (thư, diễn đàn, lập luận)", fr: "Genre et registre", en: "Genre and register" },

  // ── Nói ──
  { ma: "noi-tuong-tac", nhom: "noi", vi: "Hỏi đáp và tương tác", fr: "Interaction", en: "Interaction" },
  { ma: "noi-doc-thoai", nhom: "noi", vi: "Độc thoại, trình bày quan điểm", fr: "Monologue suivi", en: "Sustained monologue" },
  { ma: "noi-phat-am", nhom: "noi", vi: "Phát âm và ngữ điệu", fr: "Prononciation", en: "Pronunciation", bai: ["nm-am", "nm-chu-ghep", "nm-quy-tac-doc", "nm-nhip-ngu-dieu"] },
];

export const MA_DIEM = new Set(DIEM_KIEN_THUC.map((d) => d.ma));

/* Tối đa bao nhiêu điểm kiến thức cho một câu. */
export const SO_DIEM_TOI_DA = 2;

const THU_TU_CAP = ["A0", "A1", "A2", "B1", "B2", "C1", "C2"];

/* Bài « Học ngữ pháp » nên học cho một điểm ở một trình độ: bài cùng trình độ, không có thì
 * bài gần nhất THẤP hơn, không có nữa thì bài thấp nhất của chủ đề. Điểm không phải ngữ pháp: null. */
export function baiChoDiem(ma, cap) {
  const d = DIEM_KIEN_THUC.find((x) => x.ma === ma);
  if (!d?.bai?.length) return null;
  const capBai = (b) => (b.startsWith("nm-") ? "A0" : b.slice(0, 2).toUpperCase());
  const k = THU_TU_CAP.indexOf(String(cap ?? "").toUpperCase());
  const xep = [...d.bai].sort((a, b) => THU_TU_CAP.indexOf(capBai(a)) - THU_TU_CAP.indexOf(capBai(b)));
  if (k < 0) return xep[0];
  const duoi = xep.filter((b) => THU_TU_CAP.indexOf(capBai(b)) <= k);
  return duoi.length ? duoi[duoi.length - 1] : xep[0];
}

/* Mã cũ (point_gram / competence) → mã mới, hoặc null. */
export function maTuNhanCu(cu) {
  if (!cu) return null;
  return DIEM_KIEN_THUC.find((d) => d.cu?.includes(cu))?.ma ?? null;
}
