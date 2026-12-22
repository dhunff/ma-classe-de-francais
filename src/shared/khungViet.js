/* Luật thuần của « Viết theo khung » (22/12, Phần 3), tách khỏi VietTheoKhung.jsx để check:exam đọc được.
 *
 * Chọn khung mặc định theo DẠNG ĐỀ, không chỉ theo trình độ: đề DELF B2 « lettre au courrier des lecteurs /
 * au maire » là thư trang trọng, trước đây mặc định thành « Bài luận quan điểm » và thiếu hẳn thể thức thư. */

const chu = (html) => String(html ?? "").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ");

export function kieuMacDinh(level, deBai = "") {
  const cap = String(level ?? "").toUpperCase();
  if (cap.startsWith("A1") || cap.startsWith("A2")) return "thu";
  const d = chu(deBai).toLowerCase();
  const laThu = /courrier des lecteurs|lettre|courriel formel|e-mail formel|écrivez (au|à la|aux) (maire|directeur|directrice|responsable|rédaction|journal)|madame, monsieur|au maire|à la mairie|réclamation/.test(d);
  const laLuan = /essai|article|texte argumenté|contribution|synthèse/.test(d);
  if (laThu && !(laLuan && !/lettre|courrier/.test(d))) return cap.startsWith("C") ? "luan" : "trang_trong";
  return "luan";
}

/* Số từ tối thiểu: đọc trong đề (« 160 mots minimum », « 120 à 150 mots », « environ 250 mots »), không
   có thì theo khung DELF của trình độ. null = không biết (TCF nhiều tâche, đề lạ). */
const THEO_CAP = { A1: 40, A2: 60, B1: 160, B2: 250, C1: 220, C2: 350 };
export function soTuToiThieu(level, deBai = "") {
  const m = chu(deBai).match(/(\d+)\s*(?:[-à]\s*\d+\s*)?mots/i);
  if (m) return Number(m[1]);
  return THEO_CAP[String(level ?? "").toUpperCase().slice(0, 2)] ?? null;
}

/* Đếm từ theo khoảng trắng (cách DELF đếm), cộng dồn mọi ô của khung. */
export const demTuChu = (s) => chu(s).trim().split(/\s+/).filter(Boolean).length;
export const demTuKhung = (o) => (o ?? []).reduce((n, x) => n + demTuChu(x), 0);
