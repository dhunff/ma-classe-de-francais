/* Mốc cho điểm của từng tiêu chí Production écrite.
 *
 * ══ VÌ SAO TÁCH KHỎI delfGrille.js ══
 *
 * `delfGrille.js` giữ THANG ĐIỂM — mỗi tiêu chí bao nhiêu điểm, cộng lại đúng
 * 25. Đó là con số chính thức, và `check:grille` (59 ca) canh nó.
 *
 * File này giữ thứ khác hẳn: MÔ TẢ từng nấc. Nó không đổi tổng, không đổi max,
 * không thêm hay bớt tiêu chí nào. Trộn vào cùng file thì mỗi lần sửa chữ nghĩa
 * lại phải chạy qua bộ kiểm thang điểm, và một bộ kiểm hay báo động vì lý do
 * không liên quan là bộ kiểm người ta bắt đầu bỏ qua.
 *
 * ══ A1 / A2 CŨNG CÓ MỐC, VÀ VÌ SAO ĐỔI Ý ══
 *
 * Bản đầu cố ý bỏ trống A1/A2: thang hai trình độ ấy trong `delfGrille.js` tự
 * nhận là PHỎNG THEO, và viết mốc chi tiết cho một thang phỏng theo là cho nó
 * một vẻ chính xác mà nó không có.
 *
 * Lý do đó không còn đứng vững. Màn tự chấm nay hiện thẳng dòng « Thang A1 ở
 * đây là bản phỏng theo, quy về 25 điểm » (cờ `adapted` → `official: false`),
 * nên người học không thể nhầm nó với thang chính thức. Khi lời cảnh báo đã ở
 * đúng chỗ, giữ mốc trống chỉ còn là bỏ mặc người học A1 tự đoán "3/5 nghĩa là
 * gì" — mà đó chính là nhóm cần được dắt tay nhất.
 *
 * Chữ trong mốc A1/A2 cố ý viết ĐƠN GIẢN HƠN B1/B2: không nhắc tên thuật ngữ
 * (registre, connecteur, subjonctif) mà mô tả thẳng việc phải nhìn vào bài.
 *
 * Tiêu chí vẫn có thể không có mốc — thang do giáo viên tự soạn chẳng hạn — và
 * khi đó giao diện lùi về `aide`. Lối lùi ấy giữ nguyên.
 *
 * ══ ĐỌC THẾ NÀO ══
 *
 * Mảng xếp GIẢM DẦN theo điểm. Nấc đang áp dụng là mốc đầu tiên mà điểm còn
 * với tới — `bareme.find(([at]) => v >= at)`. Xếp sai thứ tự thì mọi bài chấm
 * đều rơi vào nấc thấp nhất mà không ai thấy gì bất thường.
 *
 * Mốc cao nhất PHẢI bằng `max` của tiêu chí, và mốc thấp nhất phải là 0.
 * `check:bareme` canh cả hai.
 */

export const BAREME = {
  /* A1 — 40 từ: điền phiếu và viết vài câu đơn giản về mình.
     Mốc bám vào việc CỤ THỂ người học phải nhìn thấy trong bài, không bám vào
     tên khái niệm. Người ở trình độ này chưa biết "connecteur" là gì. */
  A1: {
    fiche: [
      [10, "Điền đúng mọi ô của phiếu"],
      [7, "Đúng phần lớn, nhầm hoặc bỏ hai ba ô"],
      [4, "Chỉ đúng khoảng một nửa số ô"],
      [0, "Không điền được, hoặc điền sai hết"],
    ],
    consigne: [
      [3, "Tin nhắn đủ các ý đề hỏi, có thêm chi tiết (thích, không thích…)"],
      [2, "Câu ngắn, đơn giản, đúng việc đề yêu cầu"],
      [0.5, "Chỉ vài từ rời hoặc câu rất ngắn, chưa đáp ứng đề"],
      [0, "Không làm, lạc đề hẳn, hoặc từ 19 từ trở xuống"],
    ],
    coherence: [
      [3, "Nối câu bằng alors, parce que, hoặc theo thứ tự thời gian; hầu như không đứt ý"],
      [2, "Nối được bằng et, mais; bài nhìn chung mạch lạc"],
      [0.5, "Câu rời, không nối, đứt ý nhiều chỗ"],
      [0, "Không làm hoặc quá ngắn để chấm"],
    ],
    sociolang: [
      [3, "Chào, kết, ký tên đúng kiểu; tu hay vous hợp người nhận, có lời cảm ơn hoặc hẹn gặp"],
      [2, "Có lời chào và lời kết đơn giản phù hợp"],
      [0.5, "Thiếu chào hoặc kết, lẫn tu và vous"],
      [0, "Không làm hoặc quá ngắn để chấm"],
    ],
    lexique: [
      [3, "Đủ từ cho chủ đề, có vài từ đa dạng, chính tả từ quen đúng"],
      [2, "Đủ từ cơ bản để hiểu, còn sai chính tả"],
      [0.5, "Rất ít từ, người đọc phải đoán"],
      [0, "Không làm hoặc quá ngắn để chấm"],
    ],
    morpho: [
      [3, "Câu đơn giản đúng, ít lỗi chia động từ và hợp giống số"],
      [2, "Câu quen đúng, lỗi không cản việc hiểu"],
      [0.5, "Sai nhiều, người đọc phải tự ghép nghĩa"],
      [0, "Không làm hoặc quá ngắn để chấm"],
    ],
  },

  /* A2, 27/12: grille chính thức, hai bài gộp lại (mỗi bài 0 / 0,5 / 1,5 / 2,5 một tiêu chí). Bốn mốc dưới
     là khi hai bài ngang mức nhau; hai bài lệch mức thì điểm rơi vào giữa hai mốc. */
  A2: {
    consigne: [
      [5, "Đủ mọi ý của đề, có chi tiết và lý do"],
      [3, "Trả lời phần lớn các ý bằng câu đơn giản, đúng việc đề yêu cầu"],
      [1, "Chỉ chạm tới một ý, hoặc lệch loại bài"],
      [0, "Không làm, lạc đề hẳn, hoặc từ 29 từ trở xuống"],
    ],
    coherence: [
      [5, "Có trình tự rõ, nối câu đa dạng: d'abord, ensuite, parce que, alors"],
      [3, "Nối được bằng et, mais, parce que; đọc theo được"],
      [1, "Câu gần như rời nhau, ý nhảy"],
      [0, "Không làm hoặc quá ngắn để chấm"],
    ],
    sociolang: [
      [5, "Lời chào, lời kết và giọng văn hợp người nhận từ đầu đến cuối"],
      [3, "Có chào và kết đơn giản, xưng hô nhìn chung đúng"],
      [1, "Lẫn tu và vous, thiếu chào hoặc kết"],
      [0, "Không làm hoặc quá ngắn để chấm"],
    ],
    lexique: [
      [5, "Từ đa dạng, đúng chủ đề, ít lỗi chính tả"],
      [3, "Đủ từ cho chuyện thường ngày, còn lặp hoặc sai chính tả"],
      [1, "Rất ít từ, người đọc phải đoán"],
      [0, "Không làm hoặc quá ngắn để chấm"],
    ],
    morpho: [
      [5, "Présent và quá khứ dùng đúng, câu có mệnh đề nối, ít lỗi"],
      [3, "Câu quen đúng, còn sai thì hoặc hợp giống số nhưng ý vẫn rõ"],
      [1, "Sai thường xuyên, người đọc phải tự ghép nghĩa"],
      [0, "Không làm hoặc quá ngắn để chấm"],
    ],
  },

  /* B1, B2, 27/12: bốn mức của grille chính thức (non répondu / en dessous / au niveau / niveau +). */
  B1: {
    consigne: [
      [5, "Sự việc có chi tiết rõ ràng, ý kiến hoặc lời khuyên có lý do và ví dụ, đáp ứng trọn đề"],
      [3, "Kể được sự việc và nêu được ý kiến, đúng việc đề yêu cầu, chi tiết còn đơn giản"],
      [1, "Thiếu một phần lớn của đề, hoặc chỉ liệt kê vài ý ngắn như ở A2"],
      [0, "Không làm, lạc đề hẳn, hoặc từ 79 từ trở xuống"],
    ],
    coherence: [
      [5, "Ý sắp xếp rõ, chuyển ý tự nhiên, chia đoạn và dấu câu dẫn người đọc"],
      [3, "Các ý nối nhau theo mạch thẳng, đọc theo được từ đầu đến cuối"],
      [1, "Câu gần như rời nhau, chỉ nối bằng et, mais; ý nhảy"],
      [0, "Không làm, lạc đề hẳn, hoặc quá ngắn để chấm"],
    ],
    sociolang: [
      [5, "Giọng văn hợp người nhận và giữ đều cả bài, lời mở và lời kết tự nhiên"],
      [3, "Có lời mở và lời kết phù hợp, tu hoặc vous nhìn chung đúng"],
      [1, "Lẫn tu và vous, hoặc thiếu lời mở, lời kết"],
      [0, "Không làm, lạc đề hẳn, hoặc quá ngắn để chấm"],
    ],
    lexique: [
      [5, "Từ đa dạng và chính xác cho chủ đề, ít lặp, ít lỗi chính tả"],
      [3, "Đủ từ để nói về chủ đề quen, đôi khi nói vòng, còn vài lỗi"],
      [1, "Từ nghèo và lặp, nhiều chỗ người đọc phải đoán"],
      [0, "Không làm hoặc quá ngắn để chấm"],
    ],
    morpho: [
      [5, "Câu phức thường gặp dùng chắc, thì và thức đa dạng, ít lỗi hợp giống số"],
      [3, "Câu đơn và câu phức quen đúng, còn lỗi nhưng ý vẫn rõ"],
      [1, "Chủ yếu câu đơn, sai thì hoặc sai chia động từ thường xuyên"],
      [0, "Không làm hoặc quá ngắn để chấm"],
    ],
  },

  B2: {
    consigne: [
      [5, "Sự việc chính xác, luận điểm phát triển đủ, có ví dụ và có nhượng bộ hoặc phản biện, thuyết phục người nhận"],
      [3, "Có sự việc và luận điểm rõ, có ví dụ, bảo vệ được lập trường"],
      [1, "Kể hoặc nêu ý kiến như ở B1, gần như không lập luận"],
      [0, "Không làm, lạc đề hẳn, hoặc từ 124 từ trở xuống"],
    ],
    coherence: [
      [5, "Bố cục hiện rõ, từ nối logic đa dạng và đúng chỗ, bài đọc trôi chảy"],
      [3, "Có mở, thân, kết; từ nối đúng nhưng còn lặp vài loại quen"],
      [1, "Ý nối tiếp nhau nhưng không thành lập luận, chia đoạn tuỳ tiện"],
      [0, "Không làm, lạc đề hẳn, hoặc quá ngắn để chấm"],
    ],
    sociolang: [
      [5, "Giọng trang trọng giữ trọn bài, sắc thái lịch sự kể cả khi phản đối"],
      [3, "Đúng khung trang trọng, công thức mở và kết phù hợp, lệch vài chỗ nhỏ"],
      [1, "Lẫn giọng thân mật với trang trọng, công thức sai hoặc thiếu"],
      [0, "Không làm, lạc đề hẳn, hoặc quá ngắn để chấm"],
    ],
    lexique: [
      [5, "Vốn từ rộng, chính xác, có từ riêng của chủ đề, diễn đạt lại khéo"],
      [3, "Đủ từ để lập luận, đôi chỗ thiếu chính xác nhưng không gây hiểu sai"],
      [1, "Chỉ dùng từ đời thường, lặp nhiều hoặc sai nghĩa"],
      [0, "Không làm hoặc quá ngắn để chấm"],
    ],
    morpho: [
      [5, "Cấu trúc đa dạng, kiểm soát tốt thì, thức và hoà hợp thì, lỗi hiếm"],
      [3, "Câu phức dùng được, lỗi có nhưng không gây hiểu nhầm"],
      [1, "Cấu trúc đơn giản, sai thì và thức ngay ở câu phức quen"],
      [0, "Không làm hoặc quá ngắn để chấm"],
    ],
  },
  /* C1 (02/10) — mốc cho thang PHỎNG THEO ở delfGrille.js. Bài essai DALF C1. */
  C1: {
    consigne: [
      [2, "Trả lời đúng câu hỏi đề đặt ra, đúng thể loại essai, đủ độ dài"],
      [1, "Đúng chủ đề nhưng trượt sang câu hỏi gần, hoặc thiếu độ dài rõ rệt"],
      [0.5, "Chỉ chạm vào chủ đề, không trả lời câu hỏi"],
      [0, "Lạc đề hoặc quá ngắn để đánh giá"],
    ],
    sociolang: [
      [2, "Giọng trang trọng, khách quan, giữ đều cả bài"],
      [1, "Trang trọng về cơ bản, lẫn vài chỗ khẩu ngữ"],
      [0.5, "Giọng thân mật hoặc cảm tính ở nhiều đoạn"],
      [0, "Sai hẳn giọng văn"],
    ],
    argumenter: [
      [5, "Lập trường rõ; luận điểm có sắc thái, phản bác thuyết phục, ví dụ chính xác"],
      [4, "Lập luận chặt, có phản bác, ví dụ đôi chỗ chung chung"],
      [3, "Lập luận rõ nhưng một chiều, không xử lý ý kiến ngược"],
      [2, "Có luận điểm nhưng nông, ví dụ thiếu hoặc sáo"],
      [1, "Chủ yếu liệt kê ý"],
      [0, "Không có lập luận"],
    ],
    coherence: [
      [4, "Mở bài có vấn đề rõ, dàn ý hiện ra, chuyển đoạn mượt, kết bài trả lời câu hỏi"],
      [3, "Bố cục rõ, chuyển đoạn đôi chỗ gượng"],
      [2, "Có bố cục nhưng mở hoặc kết yếu"],
      [1, "Đoạn văn rời rạc, khó thấy dàn ý"],
      [0, "Không có bố cục"],
    ],
    etendue_lex: [
      [3, "Từ vựng phong phú, chính xác, cả từ trừu tượng; diễn đạt lại khéo"],
      [2, "Từ vựng rộng, đôi chỗ thiếu chính xác hoặc lặp"],
      [1, "Từ vựng đủ dùng nhưng đơn giản so với C1"],
      [0, "Từ vựng không đủ cho chủ đề"],
    ],
    orthographe: [
      [2, "Chính tả và dấu câu chuẩn, chỉ vài lỗi sơ suất"],
      [1, "Lỗi rải rác nhưng đọc vẫn trôi"],
      [0.5, "Lỗi khá dày"],
      [0, "Lỗi cản việc đọc"],
    ],
    phrases: [
      [3, "Nhiều cấu trúc phức, đa dạng và kiểm soát tốt"],
      [2, "Có câu phức, đôi chỗ nặng nề hoặc lặp kiểu"],
      [1, "Chủ yếu câu đơn hoặc ghép đơn giản"],
      [0, "Cấu trúc câu không kiểm soát được"],
    ],
    morpho: [
      [4, "Ngữ pháp chuẩn ở mức cao; lỗi hiếm và khó nhận ra"],
      [3, "Vài lỗi không hệ thống (subjonctif, concordance, accords)"],
      [2, "Lỗi đều đặn nhưng không gây hiểu nhầm"],
      [1, "Lỗi thường xuyên, đôi khi gây hiểu nhầm"],
      [0, "Không kiểm soát được"],
    ],
  },
};

/* Xếp tiêu chí vào ba khối của grille chính thức.
 *
 * Phủ khoá của CẢ BỐN trình độ, kể cả `fiche`/`informer` (A1) và
 * `raconter`/`impressions` (A2) và `faits`/`pensee`/`temps`… (B1, B2) của thang trước 27/12, còn trong bài đã chấm — thiếu một khoá thì tiêu chí đó rơi ra ngoài
 * mọi nhóm và biến mất khỏi màn hình, im lặng. `check:bareme` canh chỗ này. */
export const NHOM_CUA = {
  consigne: "pragmatique",
  fiche: "pragmatique",
  informer: "pragmatique",
  raconter: "pragmatique",
  impressions: "pragmatique",
  sociolang: "pragmatique",
  faits: "pragmatique",
  pensee: "pragmatique",
  argumenter: "pragmatique",
  coherence: "pragmatique",

  lexique: "lexicale",
  etendue_lex: "lexicale",
  maitrise_lex: "lexicale",
  orthographe: "lexicale",

  phrases: "grammaticale",
  temps: "grammaticale",
  morpho: "grammaticale",
};

export const TEN_NHOM = {
  pragmatique: "Năng lực nội dung",
  lexicale: "Từ vựng và chính tả",
  grammaticale: "Ngữ pháp",
};

export const THU_TU_NHOM = ["pragmatique", "lexicale", "grammaticale"];
