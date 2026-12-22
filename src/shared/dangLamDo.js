import { stripHtml } from "./questions.js";

/* Đã bắt đầu làm chưa (22/12, hỏi lại khi thoát giữa chừng): có BẤT KỲ câu nào có chữ hoặc lựa chọn, kể cả câu
   mới làm dở. Khác isQuestionAnswered, vốn đòi câu phải xong. Nằm ngoài questions.js vì tệp đó có bản sao ở
   máy chủ phải khớp từng chữ (check:parity), còn hàm này chỉ giao diện dùng. */
const coNoiDung = (v) => (v == null ? false : typeof v === "string" ? stripHtml(v).trim() !== ""
  : typeof v === "object" ? Object.values(v).some(coNoiDung) : true);
export const daBatDauLam = (answers) => coNoiDung(answers);
