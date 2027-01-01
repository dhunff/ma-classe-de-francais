/* Bài chỉ có lời đề thì làm trong MỘT cột (01/01/2027, chủ dự án: « có cần phải split screen không »): không văn bản,
   ảnh hay audio thì không có gì để đặt cạnh câu hỏi. Ngoại lệ: NHIỀU câu cùng hỏi về một lời đề dài (tả căn phòng,
   sơ đồ phố…) thì học sinh phải nhìn lại đề liên tục, nên vẫn chia đôi. */
export const DE_DAI = 300;
export const chuTron = (s) => String(s ?? "").replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
export const chiCoDe = (ex) => !ex.readingText && !ex.imageUrl && !ex.audioUrl && !ex.audioLuyen && !/<(img|table)/i.test(ex.consigne ?? "")
  && !((ex.questions?.length ?? 0) > 1 && chuTron(ex.consigne).length > DE_DAI);
/** Bài một cột có đúng một câu tự luận và câu đó chép lại lời đề: in một lần là đủ. */
export const cauTrungDe = (ex) => chiCoDe(ex) && ex.questions?.length === 1 && ex.questions[0].type === "open" && !!chuTron(ex.consigne) && chuTron(ex.consigne) === chuTron(ex.questions[0].prompt);
