/* Bài Nói nhiều phần (Kiểm tra giữa chặng, Bài đo Nói): tách phần theo tiền tố có sẵn trong đề (01/01/2027, chủ dự án).
 * KHÔNG có cột nào trong database: « Phần 2. … » (A1) và « Partie 2. … » (A2) ở đầu câu là nguồn duy nhất, nên soạn
 * bài mới thì giữ tiền tố đó. Hàm thuần, không DOM, để check:giaotrinh chạy thật trên đề thật. */

const TIEN = /^\s*(?:Phần|Partie)\s+(\d)\s*\.\s*/;

/** Bỏ « Phần 2. » ở đầu câu. */
export const boTien = (prompt) => String(prompt ?? "").replace(TIEN, "");

/** [{ so, cau: [...] }] giữ thứ tự gốc, hoặc null khi bài có dưới hai phần (giao diện cũ). */
export function tachPhanNoi(cau, deCua = (c) => c.prompt) {
  const ra = [];
  let dang = null;
  for (const c of cau || []) {
    const m = TIEN.exec(String(deCua(c) ?? ""));
    if (m) {
      const so = Number(m[1]);
      dang = ra.find((p) => p.so === so);
      if (!dang) { dang = { so, cau: [] }; ra.push(dang); }
    }
    if (!dang) return null;   // câu đứng trước mọi phần: không đoán
    dang.cau.push(c);
  }
  return ra.length >= 2 ? ra : null;
}

/** Hướng dẫn riêng từng phần: { phan: { 1: "…" }, chung: "…" }. `chung` là lời dặn cho cả bài (« Chuẩn bị phần 2 và 3… »). */
export function tachHuongDan(html) {
  const chu = String(html ?? "").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
  const moc = [...chu.matchAll(/(?:Phần|Partie)\s+(\d)\s*(?:\([^)]*\))?\s*:\s*/g)];
  const phan = {};
  let chung = "";
  moc.forEach((m, i) => {
    let doan = chu.slice(m.index + m[0].length, moc[i + 1]?.index ?? chu.length).trim();
    const dan = /(?:^|\.\s+)(Chuẩn bị phần[^.]*\.)\s*$/.exec(doan);
    if (dan) { chung = dan[1]; doan = doan.slice(0, doan.length - dan[1].length).trim(); }
    doan = doan.replace(/bảng giá ở trên/g, "bảng giá bên dưới");
    if (doan) phan[m[1]] = doan[0].toUpperCase() + doan.slice(1);
  });
  return { phan, chung };
}

/** Chữ trên thẻ của câu « … avec la carte : « Vêtements ? » », hoặc null. */
export const tuKhoaThe = (prompt) => /avec la carte\s*:\s*«\s*(.+?)\s*»/.exec(String(prompt ?? ""))?.[1] ?? null;

/** Lời giám khảo trong câu nhập vai: { truoc, loi, sau }, hoặc null khi câu không có lời giám khảo.
 *  A1 : « L'examinateur : Bonjour ! » ; A2 : « [tình huống] L'examinateur dit : « … » [việc phải làm] ». */
export function loiGiamKhao(prompt) {
  const s = boTien(prompt).trim();
  const a1 = /^L['’]examinateur\s*:\s*(.+)$/s.exec(s);
  if (a1) return { truoc: "", loi: a1[1].trim(), sau: "" };
  const m = /^(.*?)«\s*(.+?)\s*»\s*(.*)$/s.exec(s);
  if (!m || (m[1].trim() && !/(?:dit|demande|répond)\s*:\s*$/.test(m[1]))) return null;
  return { truoc: m[1].trim(), loi: m[2], sau: m[3].trim() };
}

/** Tình huống chung của phần nhập vai A2 (nằm ở câu đầu phần), bỏ câu dẫn « L'examinateur … dit : ». */
export function tinhHuongChung(cau, deCua = (c) => c.prompt) {
  const t = loiGiamKhao(deCua(cau?.[0] ?? {}))?.truoc ?? "";
  return t.trim();
}

/** Tài liệu phần 3 của A1: thẻ thí sinh + bảng giá. null khi văn bản không đúng khuôn (màn hình dựng nguyên văn). */
export function tachTaiLieuNoi(html) {
  const m = /^\s*<p><strong>\s*(?:(?:Partie|Phần)\s+\d\s*\.\s*)?(.+?)\.?\s*<\/strong>\s*(.*?)<\/p>\s*<p><strong>(.+?)<\/strong><\/p>\s*<ul>(.*?)<\/ul>\s*$/s.exec(String(html ?? ""));
  if (!m) return null;
  const dong = [...m[4].matchAll(/<li>(.*?)<\/li>/gs)].map((x) => {
    const i = x[1].lastIndexOf(" : ");
    return i < 0 ? [x[1].trim(), ""] : [x[1].slice(0, i).trim(), x[1].slice(i + 3).trim()];
  });
  return dong.length ? { tenThe: m[1], tinhHuong: m[2].trim(), tenBang: m[3], dong } : null;
}
