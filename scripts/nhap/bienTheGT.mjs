/* Biến thể đáp án cho bài điền của Giáo trình A1 (file prompt Phần 3, 20/12). Hàm thuần, dùng ở gt_a1.mjs.
 *
 * Bẫy 3: câu hỏi tiếng Pháp A1 có ba cách đều đúng: lên giọng (từ hỏi đầu hoặc cuối câu), « est-ce que »,
 * đảo ngữ. Từ MỖI đáp án mẫu có dạng [từ hỏi] + chủ ngữ + (đại từ phản thân) + động từ + phần còn lại, sinh
 * các cách còn lại. Chủ ngữ là danh từ (« le train part ») thì không đảo ngữ. Không đổi tu ↔ vous.
 * Bẫy 5: đáp án lược âm (« d' ») mà sau ô trống là một từ thì nhận cả khi gõ liền (« d'Espagne »). */

const DT = "elles|ils|elle|il|je|tu|on|nous|vous";
const PX = "me|m'|te|t'|se|s'|nous|vous";
const TU_HOI = "comment|où|d'où|quand|à quelle heure|de quelle heure à quelle heure|quel âge|quel jour|combien de temps|combien de fois par (?:semaine|mois|an)|combien d'\\S+|combien de \\S+|combien|quel(?:le)?s? \\S+";
const re = (x) => new RegExp(x, "i");

function tach(than) {
  // Chủ ngữ phải đứng riêng một từ (« ils », không phải « il » + « s… »); « j' » dính liền động từ.
  const r = than.match(re(`^(j'|(?:${DT}|le \\S+|la \\S+|l'\\S+|les \\S+)\\s+)(?:(${PX})(?:\\s+|(?<=')))?(\\S+)(.*)$`));
  if (!r) return null;
  return { s: r[1].trim(), px: r[2] ?? "", v: r[3], rest: r[4].trim() };
}

export function bienTheCauHoi(cau) {
  const g = String(cau).replace(/\s*\?\s*$/, "").trim();
  let m, qw = "", p = null;
  if ((m = g.match(re(`^(${TU_HOI})\\s+est-ce qu(?:e\\s+|')(.+)$`)))) { qw = m[1]; p = tach(m[2]); }
  else if ((m = g.match(re(`^est-ce qu(?:e\\s+|')(.+)$`)))) { p = tach(m[1]); }
  else if ((m = g.match(re(`^(${TU_HOI})\\s+(.+)$`))) && tach(m[2])) { qw = m[1]; p = tach(m[2]); }
  else if ((m = g.match(re(`^(.+?)\\s+(${TU_HOI})$`))) && tach(m[1])) { qw = m[2]; p = tach(m[1]); }
  // Câu Có/Không: chỉ khi không còn từ hỏi nào giữa câu (« vous parlez quelles langues » không phải Có/Không).
  else if (!/(^|\s)(quel(le)?s?|qui|que|quoi|où|comment|combien|quand|pourquoi)(\s|$)/i.test(g)) {
    const t = tach(g);
    if (t && /^(tu|vous|il|elle|ils|elles|on)$/i.test(t.s)) p = t;
  }
  // Không sinh khi câu có cấu trúc đặc biệt: « il y a », « c'est », chủ ngữ tách bằng dấu phẩy, hay từ hỏi
  // cuối câu đi sau giới từ (« vous êtes de quelle nationalité »): đáp án mẫu đã liệt kê đủ.
  if (!p || p.v.includes("-") || p.v.includes("'") || /^(y|ne)$/i.test(p.v) || p.s.includes(",") || /(^|\s)(de|à|en|par)$/i.test(p.rest)) return [];
  const { px, v, rest } = p;
  const s = p.s.toLowerCase();
  qw = qw.toLowerCase();
  const Q = (x) => x.charAt(0).toUpperCase() + x.slice(1) + " ?";
  const lien = (a, b) => (a.endsWith("'") ? a + b : `${a} ${b}`);
  let than = lien(s, px ? lien(px, v) : v);
  if (rest) than += " " + rest;
  const ecq = /^[aeiouéèêh]/i.test(s) ? "est-ce qu'" : "est-ce que ";
  const ra = qw ? [Q(`${qw} ${than}`), Q(`${than} ${qw}`), Q(`${qw} ${ecq}${than}`)] : [Q(than), Q(`${ecq}${than}`)];
  if (/^(tu|vous|il|elle|ils|elles|on|nous)$/i.test(s)) {
    const t = /[ae]$/i.test(v) && /^(il|elle|on)$/i.test(s) ? "-t-" : "-";
    const pxD = !px ? "" : px.endsWith("'") && /^[aeiouéèêh]/i.test(v) ? px : px.replace(/'$/, "e") + " ";
    const dao = `${pxD}${v}${t}${s}${rest ? " " + rest : ""}`;
    ra.push(Q(qw ? `${qw} ${dao}` : dao));
  }
  return ra;
}

/* Mọi biến thể thêm cho một câu điền. Trả về danh sách MỚI (đáp án mẫu đầu là đảo ngữ thì bản est-ce que
   lên đầu, vì lời giải hiện đáp án đầu và bài học chỉ dạy đảo ngữ để nhận biết). */
export function themBienThe(prompt, accepted, dauEcq = false) {
  const sau = String(prompt).match(/___\s*([^\s.,;:!?()]+)/)?.[1];
  const lienTu = sau ? accepted.filter((x) => /'$/.test(x.trim())).map((x) => x.trim() + sau) : [];
  let dau = [];
  let hoi = [];
  if (accepted.some((x) => /\?\s*$/.test(x))) {
    hoi = accepted.flatMap(bienTheCauHoi);
    if (/\S-(tu|vous|il|elle|ils|elles|on|nous)(\s|$|\?)/i.test(accepted[0] ?? "")) {
      const e = hoi.find((x) => /est-ce qu/i.test(x));
      if (e) dau = [e];
    }
  }
  // Thứ tự chỉ dùng khi muốn HIỆN bản est-ce que (CĐ1 NP5.4); máy nhập gọi với `dauEcq` để giữ đáp án mẫu đầu.
  return dauEcq ? [...dau, ...accepted, ...lienTu, ...hoi] : [...accepted, ...lienTu, ...hoi];
}

/* Bẫy 4: giờ 24 h sang giờ thường. Nhận cả có và không có buổi (du matin, de l'après-midi, du soir). */
export function themBuoi(prompt, accepted) {
  const h = Number(String(prompt).match(/(\d{1,2})\s*h/)?.[1]);
  if (!Number.isFinite(h) || h === 0 || h === 12) return accepted;
  const buoi = h < 12 ? "du matin" : h < 18 ? "de l'après-midi" : "du soir";
  return [...accepted, ...accepted.filter((x) => !/(matin|après-midi|soir)$/.test(x)).map((x) => `${x} ${buoi}`)];
}
