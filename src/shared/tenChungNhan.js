/* Tên in trên chứng nhận (25/12, chủ dự án: « không điền tên với từ ngữ không phù hợp »). Hàm THUẦN.
 * Máy chủ kiểm lại y hệt (ten_chung_nhan_hop_le, migration 323): sửa CAM ở đây thì viết migration mới cùng danh sách
 * (check:tenchungnhan so hai bên). So theo TỪ TRỌN VẸN và giữ dấu, vì nhiều tên thật chỉ khác từ tục ở dấu
 * (Ngự, Đĩnh, Vũ, Lộc…) hoặc chứa nó bên trong. Không đưa vào đây từ nào là họ tên có thật. */
export const CAM = [
  "lồn", "cặc", "cặk", "buồi", "địt", "đjt", "đĩ", "đéo", "đếch", "đụ", "đệt", "cứt", "ỉa", "đái", "dái", "vú", "nứng", "chịch", "dâm", "điếm", "hiếp", "chó", "mày",
  "thằng ngu", "con ngu", "đồ ngu", "ngu ngốc", "ngu học", "ngu như", "ngu vl", "thằng điên", "con điên", "đồ điên", "con lợn", "đồ lợn", "khốn nạn", "mất dạy", "súc vật", "biến thái", "bố mày", "ma túy", "ma tuý",
  "dit me", "du ma may", "con cac", "cai lon", "mat lon", "dau buoi", "oc cho", "thang ngu", "ngu hoc", "ngu nhu", "me may", "bo may", "dcm", "đcm", "đkm", "dkm", "đmm", "dmm", "vcl", "vkl", "vãi", "clgt", "cc", "đm", "vl",
  "merde", "putain", "connard", "connasse", "salope", "salaud", "enculé", "encule", "enculer", "pute", "bite", "couille", "couilles", "nique", "niquer", "foutre", "cul",
  "fuck", "fucker", "fucking", "fuk", "motherfucker", "shit", "bullshit", "bitch", "asshole", "pussy", "cunt", "nigger", "nigga", "whore", "slut", "bastard", "porn", "sex", "sexy", "penis", "vagina", "rape", "nazi", "hitler",
  "ẩn danh", "không tên", "test", "admin", "fracile", "anonymous", "abc", "asdf", "qwerty",
];

/** Bỏ khoảng trắng thừa, dấu dựng sẵn (NFC) để so và in đều một kiểu. */
export const gonTen = (s) => String(s ?? "").normalize("NFC").replace(/\s+/g, " ").trim();

/** null = dùng được; "ngan" | "kyTu" | "lap" | "cam" = lý do. */
export function loiTen(s) {
  const t = gonTen(s);
  if (t.length < 2 || t.length > 60) return "ngan";
  if (!/^[\p{L} .'’-]+$/u.test(t)) return "kyTu";
  if (/(.)\1\1/iu.test(t)) return "lap";
  const tu = t.toLowerCase().split(/[^\p{L}]+/u).filter(Boolean);
  if (tu.join("").length < 2) return "ngan";
  const cau = ` ${tu.join(" ")} `;
  // Viết rời từng chữ (« f u c k », « đ.ị.t ») thì ghép lại rồi so.
  const roi = tu.length > 2 && tu.every((x) => x.length === 1) ? ` ${tu.join("")} ` : "";
  return CAM.some((c) => cau.includes(` ${c} `) || roi === ` ${c} `) ? "cam" : null;
}
