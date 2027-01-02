import { CHU_CAI } from "../../content/nguPhap/nhapMon.js";

/* Bảng chữ cái của giáo trình (A đến M | N đến Z, bốn cột « Chữ | Đọc gần đúng ») hiện thêm phiên âm quốc tế
 * (02/01/2027, chủ dự án: sách in có mà web chưa có). Phiên âm lấy từ « Học ngữ pháp », KHÔNG chép vào bảng nguồn:
 * máy dựng sách nhận ra bảng này nhờ đúng bốn cột đó. */
export const laBangChuCai = (k) => k?.hang?.length === 13 && k.cot?.length === 4 && k.hang[0][0] === "A" && k.hang[0][2] === "N" && k.hang[12][2] === "Z";
export const PHIEN_AM_CHU = Object.fromEntries(CHU_CAI.map(([chu, , ipa]) => [chu, ipa]));
