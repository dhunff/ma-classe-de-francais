/* Phân tích một bảng giáo trình thành danh sách từ cho bài nhỏ (10/12, tách khỏi BangTuongTac trong
 * shared/KhoiNoiDung.jsx). Hàm THUẦN, không React, không i18n: BangTuongTac và script rà soát
 * scripts/giao-trinh/ra-bai-nho.mjs gọi cùng một đường, nên kết quả rà soát đúng với thứ học sinh thấy.
 *
 * Mỗi từ: { phap, am, nghia, dong, loai?, the?, viDu? }
 *  · phap: ô cột tiếng Pháp chính; am: phần đọc được (cauPhap); nghia: ô cột nghĩa / cột đối.
 *  · loai + the: dùng cho dạng « Xếp vào nhóm » (loai = tên ô đích, the = chữ trên thẻ).
 *  · viDu = { cau, truoc, khop, sau }: câu ví dụ trong bảng chứa đúng từ đó (dạng « Điền vào câu »). */

/* Ô bảng nào là tiếng Pháp (09/12, bảng giáo trình bấm nghe được). Chữ riêng của tiếng Việt
 * (ă đ ơ ư, dấu thanh) thì không phải; ô trộn « Thân mật: Salut, Léo ! » thì lấy vế sau dấu « : ». */
const CHU_RIENG_VIET = /[ăđơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹáíóúýãõìòĩũ]/i;
/* 19/12 (chủ dự án): từ tiếng Việt chỉ mang dấu mà tiếng Pháp cũng có (« bài », « và ») hoặc không dấu (« cho »,
   « khi ») hoặc chỉ mang dấu chung với tiếng Pháp (« chào », « nhà », « công ») lọt qua bộ ký tự trên, và « Production écrite bài 1 » bị gắn loa giọng Pháp. Không có « là »: tiếng Pháp
   cũng dùng. */
const TU_VIET = /(^|[\s(«"'])(bài|câu|và|cho|khi|nghe|trong|nhanh|hay|rồi|không|tên|trên|bên|tin|ghi|chia|thi|mua|ngày|hàng|thêm|tây|xe|công|xin|bà|chào|ông|khoai|sân|nhà|vé|luôn|hôm|sinh|viên|cà|bé|mèo|chim|rùa|sau|chua|chiên|hành|ngân|tàu|anh|nay|qua|tay|ga)(?=$|[\s,.;:!?)»"'])/i;
export const laTiengViet = (s) => CHU_RIENG_VIET.test(String(s ?? "")) || TU_VIET.test(String(s ?? ""));
const VIET = { test: laTiengViet };
const CO_CHU = /[a-zàâçéèêëîïôûùüÿœæ]{2,}/i;
export function cauPhap(o) {
  if (typeof o !== "string") return null;
  const t = o.trim();
  if (!t || !CO_CHU.test(t)) return null;
  if (!VIET.test(t)) return t;
  const i = t.lastIndexOf(": ");
  const sau = i >= 0 ? t.slice(i + 2).trim() : "";
  if (sau && CO_CHU.test(sau) && !VIET.test(sau)) return sau;
  return tachGop(t)?.phap || null;
}
/* Ô gộp từ + nghĩa (10/12): « se réveiller: thức giấc », « vent (gió) ». Vế tiếng Pháp đứng TRƯỚC,
   nghĩa tiếng Việt đứng sau dấu « : » hoặc trong ngoặc cuối ô. Không phải dạng đó thì null. */
export function tachGop(o) {
  if (typeof o !== "string") return null;
  const t = o.trim();
  let m = /^(.+?):\s+(.+)$/.exec(t) || /^(.+?)\s*\(([^()]+)\)$/.exec(t);
  if (!m) return null;
  const phap = m[1].trim(), nghia = m[2].trim();
  if (!CO_CHU.test(phap) || VIET.test(phap) || !VIET.test(nghia)) return null;
  return { phap, nghia };
}

/* Ô DANH MỤC (23/12): « grand(e) = cao • petit(e) = thấp • … », một ô chứa nhiều từ, mỗi từ kèm nghĩa sau
   dấu « = ». Từ và nghĩa viết liền (« grand(e) cao ») thì không tách được, nên dữ liệu PHẢI có dấu này.
   Trả [{ phap, nghia, chuThich, am }], hoặc null nếu có mục nào thiếu dấu. `am` đọc cả hai giống. */
export function tachDanhMuc(o) {
  if (typeof o !== "string") return null;
  const muc = o.split(/\s+•\s+/).map((s) => /^(.+?)\s+=\s+(.+)$/.exec(s.trim()));
  if (muc.length < 3 || muc.some((m) => !m)) return null;
  return muc.map(([, phap, sau]) => {
    const ct = /^(.+?)\s*\(([^()]+)\)$/.exec(sau);
    return { phap, nghia: ct ? ct[1] : sau, chuThich: ct ? ct[2] : "", am: amHaiGiong(phap) };
  });
}
const haiGiong = (s) => s.replace(/(\S+)\(e\)/g, "$1 / $1e").replace(/\s*\(([^()]+)\)/g, " / $1");
const amHaiGiong = (s) => s.replace(/(\S+)\(e\)/g, "$1, $1e").replace(/\s*\(([^()]+)\)/g, ", $1");

/* ─── Chuẩn hoá để so chữ ─── */
export const boDau = (s) => String(s).normalize("NFD").replace(/[̀-ͯ]/g, "");
export const chuan = (s) => String(s ?? "").toLowerCase()
  .replace(/[’‘`´]/g, "'").replace(/œ/g, "oe").replace(/æ/g, "ae")
  .replace(/\s+/g, " ").replace(/\s*[!?.…]+\s*$/, "").replace(/\s+([,;:])/g, "$1").trim();
const MAO_TU = /^(le|la|les|un|une|des)\s+|^l'\s*/i;
export const boMaoTuChu = (s) => String(s).replace(MAO_TU, "");
/* Các cách viết trong một ô: « À plus tard / À plus » → hai biến thể, bỏ dấu câu cuối. */
export const bienThe = (phap) => String(phap).split(/\s+\/\s+/).map((s) => s.replace(/\s*[!?.…]+$/, "").trim()).filter(Boolean);

/* Chấm câu gõ: "dung" | "dau" (chỉ sai dấu) | "maoTu" (thiếu mạo từ) | "sai". */
export function chamGo(go, t) {
  const g = chuan(go);
  if (!g) return "sai";
  const ds = [...bienThe(t.phap), t.phap];
  for (const v of ds) if (chuan(v) === g) return "dung";
  for (const v of ds) if (boDau(chuan(v)) === boDau(g)) return "dau";
  for (const v of ds) {
    const b = chuan(boMaoTuChu(v));
    if (b !== chuan(v) && boDau(b) === boDau(g)) return "maoTu";
  }
  return "sai";
}

/* Chữ dùng cho « Ghép chữ »: biến thể ngắn nhất, tối đa 24 chữ cái. Không có thì từ đó không ghép. */
const demChu = (s) => s.replace(/\s+/g, "").length;
export function chuGhep(t) {
  const v = bienThe(t.phap).filter((x) => demChu(x) >= 2 && demChu(x) <= 24).sort((a, b) => demChu(a) - demChu(b))[0];
  return v || null;
}

/* Tìm biến thể của từ nằm trong câu ví dụ (không phân biệt hoa thường, phải đứng riêng một chữ). */
const LA_CHU = /[a-zàâçéèêëîïôûùüÿœæ0-9]/i;
function timTrongCau(cau, t) {
  const thap = cau.toLowerCase();
  const ds = bienThe(t.phap).map((v) => v.replace(/[,;:]$/, "")).filter((v) => v.length >= 2).sort((a, b) => b.length - a.length);
  for (const v of ds) {
    const i = thap.indexOf(v.toLowerCase());
    if (i < 0) continue;
    const truocKy = cau[i - 1], sauKy = cau[i + v.length];
    if ((truocKy && LA_CHU.test(truocKy)) || (sauKy && LA_CHU.test(sauKy))) continue;
    if (chuan(cau) === chuan(v)) continue;   // câu chỉ là chính từ đó thì không có gì để điền
    return { cau, truoc: cau.slice(0, i), khop: cau.slice(i, i + v.length), sau: cau.slice(i + v.length) };
  }
  return null;
}

/* ─── Bảng chia động từ ─── */
// Tên cột là một động từ nguyên mẫu, có thể kèm nghĩa trong ngoặc: « être (là) », « s'appeler (tên là) », « se lever ».
const DONG_TU = /^(se |s')?[a-zàâçéèêëîïôûùœ-]+(er|ir|re|oir)$/i;
// Chủ ngữ ở đầu ô; « il / elle / on » cũng là một chủ ngữ (lấy đại từ đầu khi dựng câu).
const CHU_NGU_DAY = /^(il \/ elle \/ on|ils \/ elles|il \/ elle|je|tu|il|elle|on|nous|vous|ils|elles)(?=[\s(.]|$)/i;
// « j' » dính liền chữ sau (« j'ai », « j'habite ») nên xét riêng.
const chuNgu = (o) => (/^j'/i.test(o) ? ["j'", "j'"] : CHU_NGU_DAY.exec(o));
const NGUYEN_AM = /^[aeiouyhàâéèêëîïôûù]/i;
function tuChiaDongTu(hang, cot, cotPhap) {
  if (hang.length < 3) return null;
  const tenDt = (c) => String(c ?? "").replace(/\s*\([^()]*\)\s*$/, "").trim();
  const cotDt = cot.map((c, j) => (DONG_TU.test(tenDt(c)) && cotPhap(j) ? j : -1)).filter((j) => j >= 0);
  if (!cotDt.length) return null;
  // Cột chủ ngữ: cột không phải động từ mà phần lớn ô bắt đầu bằng một đại từ (« je », « je ... -e »).
  const jCn = cot.map((_, j) => j).find((j) => !cotDt.includes(j)
    && hang.filter((h) => chuNgu(String(h[j] ?? "").trim())).length >= hang.length * 0.6);
  const dauTien = (cn) => cn.split(" / ")[0].replace(/^j'$/i, "je").toLowerCase();
  const tu = [];
  for (const j of cotDt) {
    const nhan = String(cot[j]).trim();
    hang.forEach((h, i) => {
      const o = String(h[j] ?? "").trim();
      if (!o) return;
      const m = chuNgu(o);
      let cn, phap;
      if (m) {
        // Ô đã có chủ ngữ: « il / elle / on est » → « il est » (không để « / » trong đáp án: bienThe tách theo « / »).
        cn = dauTien(m[1]);
        phap = m[1].includes("/") ? `${cn} ${o.slice(m[1].length).trim()}` : o;
      } else {
        const c = jCn != null ? chuNgu(String(h[jCn] ?? "").trim()) : null;
        if (!c) return;
        cn = dauTien(c[1]);
        phap = cn === "je" && NGUYEN_AM.test(o) ? `j'${o}` : `${cn} ${o}`;
      }
      tu.push({ phap, am: phap, nghia: `${nhan} · ${cn}`, dong: i, loai: nhan, the: phap });
    });
  }
  if (tu.length < 3) return null;
  const xep = cotDt.length >= 2 && cotDt.length <= 3 ? { kieu: "cot", o: cotDt.map((j) => String(cot[j]).trim()) } : null;
  if (!xep) tu.forEach((t) => { delete t.loai; delete t.the; });
  return { tu, xep };
}

/* ─── Bảng lịch, bảng số, bảng hai nửa ─── */
const THU = /^(lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche)\b/i;
// Khung giờ của lịch là một KHOẢNG (« 8 h 30 à 9 h 30 »); bảng đọc giờ (« 7 h 15 » ↔ « sept heures et quart ») thì không.
const KHUNG_GIO = /^\d{1,2}\s*h(\s*\d{2})?\s*(à|-|–)\s*\d/i;
function laBangLich(hang, cot) {
  if (hang.length < 3) return false;
  const dau = hang.map((h) => String(h[0] ?? "").trim()).filter(Boolean);
  const cotDauLich = /^(jour|heure|horaire|ngày|giờ|thứ)$/i.test(String(cot[0] ?? "").trim())
    && dau.filter((o) => THU.test(o) || KHUNG_GIO.test(o)).length >= dau.length * 0.6;
  const tenCotLaThu = cot.slice(1).filter((c) => THU.test(String(c ?? "").trim())).length >= 2;
  return cotDauLich || tenCotLaThu;
}

const DOAN_SO = /^(\d[\d ]*?)\s+([a-zàâçéèêëîïôûù][a-zàâçéèêëîïôûù' -]*)$/i;
function tuBangSo(hang, cot) {
  const o = hang.flatMap((h, i) => h.map((c, j) => ({ c: String(c ?? "").trim(), i, j }))).filter((x) => x.c);
  if (o.length < 3) return null;
  const tach = o.map((x) => ({ ...x, doan: x.c.split(/\s*•\s*|\s*\.{3}\s*|\s*…\s*/).filter(Boolean).map((d) => DOAN_SO.exec(d)) }));
  const hop = tach.filter((x) => x.doan.length && x.doan.every(Boolean));
  if (hop.length < o.length * 0.8 || !hop.some((x) => x.doan.length >= 2)) return null;
  const ten = (j) => String(cot[j] ?? "").trim();
  const cacCot = [...new Set(hop.map((x) => x.j))];
  const coXep = cacCot.length >= 2 && cacCot.length <= 3 && cacCot.every((j) => ten(j));
  const tu = hop.flatMap((x) => x.doan.map((m) => {
    const chu = m[2].trim();
    return { phap: chu, am: chu, nghia: m[1].trim(), dong: x.i, ...(coXep ? { loai: ten(x.j), the: chu } : {}) };
  }));
  return { tu, xep: coXep ? { kieu: "cot", o: cacCot.map(ten) } : null };
}

// Tên cột lặp lại theo khối (« Số | Chữ | Số | Chữ ») thì trả cỡ khối, không thì 0.
function khoiLap(cot) {
  const t = cot.map((c) => String(c ?? "").trim());
  for (let b = 2; b <= t.length / 2; b++) {
    if (t.length % b) continue;
    if (t.slice(0, b).every(Boolean) && t.every((c, x) => c === t[x % b])) return b;
  }
  return 0;
}

/* ─── Chia nhóm ─── */
/* Bảng từ NHOM_TU_MIN dòng chia thành nhóm khoảng NHOM_TU dòng. Nhưng một dòng có thể có nhiều từ (ô gộp,
   bảng chia động từ, bảng số, bảng hai nửa): chia theo dòng từng ra nhóm 15, 18, 38 từ. Nên số nhóm lấy
   thêm theo TỪ (tối đa TU_TOI_DA mỗi nhóm), và khi đó ranh giới đặt theo số từ cộng dồn, vẫn cắt ở ranh giới
   dòng (bảng hiện theo dòng). Trả [[đầu, cuối), …] theo dòng gốc, hoặc null nếu không chia. */
export const NHOM_TU = 6, NHOM_TU_MIN = 9, TU_TOI_DA = 8;
export function chiaDoan(soDong, tuGoc = []) {
  const theoDong = soDong >= NHOM_TU_MIN ? Math.ceil(soDong / NHOM_TU) : 1;
  const theoTu = Math.ceil(tuGoc.length / TU_TOI_DA);
  const deu = (so) => Array.from({ length: so }, (_, g) => [Math.round((g * soDong) / so), Math.round(((g + 1) * soDong) / so)]);
  if (theoTu <= theoDong) return theoDong > 1 ? deu(theoDong) : null;
  const congDon = [0];
  for (let i = 0; i < soDong; i++) congDon.push(congDon[i] + tuGoc.filter((t) => t.dong === i).length);
  const tong = congDon[soDong];
  const theoSo = (so) => {
    const bien = [0];
    for (let g = 1; g < so; g++) {
      const dich = (g * tong) / so;
      let r = bien[g - 1] + 1;                                 // mỗi nhóm ít nhất một dòng
      const tran = soDong - (so - g);                          // chừa mỗi nhóm sau ít nhất một dòng
      while (r < tran && Math.abs(congDon[r + 1] - dich) < Math.abs(congDon[r] - dich)) r++;
      bien.push(r);
    }
    bien.push(soDong);
    return bien.slice(0, -1).map((a, g) => [a, bien[g + 1]]);
  };
  // Thêm nhóm tới khi không nhóm nào quá TU_TOI_DA từ, hoặc mỗi nhóm đã chỉ còn một dòng.
  for (let so = Math.min(soDong, Math.max(theoDong, theoTu)); so <= soDong; so++) {
    const d = theoSo(so);
    if (so === soDong || d.every(([a, c]) => congDon[c] - congDon[a] <= TU_TOI_DA)) return so > 1 ? d : null;
  }
  return null;
}

/* Bảng → các thông số BangTuongTac cần + danh sách từ. `k` = { cot, hang }. */
export function phanTichBang(k) {
  const hang = k.hang || [];
  const cot = k.cot || [];
  // Ô lẻ có thể nhận nhầm (« Xin chào (ban ngày) » không có chữ riêng tiếng Việt), nên xét theo CỘT:
  // cột có từ 60 % ô là tiếng Pháp thì mọi ô Pháp trong đó nghe được; cột khác chỉ nhận vế sau « : ».
  const tho = hang.map((h) => h.map(cauPhap));
  const soO = (j) => hang.filter((h) => typeof h[j] === "string" && h[j].trim()).length;
  const cotPhap = (j) => { const n = soO(j); return n > 0 && tho.filter((h) => h[j]).length / n >= 0.6; };
  // Cột không phải tiếng Pháp: nhận vế SAU « : » (« Thân mật: Salut, Léo ! ») và vế TRƯỚC « : » không
  // có chữ số (« les parents: bố mẹ »). KHÔNG nhận dạng ngoặc đơn ở cột đó: vế trước thường là tiếng Việt
  // không mang dấu riêng (« Chào (gặp hoặc chia tay) », « em bé (luôn giống đực) »), và « Bài 1: … ».
  const nhanMotVe = (o, c) => {
    const t = String(o).trim();
    if (t.endsWith(c) && /:\s*$/.test(t.slice(0, t.length - c.length))) return true;
    return t.startsWith(c) && /^:\s/.test(t.slice(c.length)) && !/\d/.test(c);
  };
  const phap = tho.map((h, i) => h.map((c, j) => (!c ? null : cotPhap(j) ? c : (nhanMotVe(hang[i][j], c) ? c : null))));
  // Cột tiếng Pháp chính: cột có nhiều ô tiếng Pháp nhất; « Nghe lần lượt » đọc cột này.
  const soCot = Math.max(0, ...hang.map((h) => h.length));
  const demCot = Array.from({ length: soCot }, (_, j) => phap.filter((h) => h[j]).length);
  const cotChinh = demCot.indexOf(Math.max(0, ...demCot));
  const dsTatCa = cotChinh >= 0 ? phap.map((h, i) => (h[cotChinh] ? [i, cotChinh, h[cotChinh]] : null)).filter(Boolean) : [];
  const cotNghia = new Set(cot.map((c, j) => (typeof c === "string" && /nghĩa|tiếng việt/i.test(c) ? j : -1)).filter((j) => j >= 0));
  /* Từ cho bài nhỏ: ô tiếng Pháp (cột chính) ghép với cột nghĩa; bảng không có cột nghĩa thì ghép với cột
     khác đầu tiên có chữ ở phần lớn dòng (quốc gia → quốc tịch, chức năng ↔ mẫu câu…). Không có thì không có bài. */
  const coChu = (j) => hang.filter((h) => String(h[j] ?? "").trim()).length >= hang.length * 0.6;
  const jNghia = [...cotNghia].find((j) => j !== cotChinh)
    ?? Array.from({ length: soCot }, (_, j) => j).find((j) => j !== cotChinh && coChu(j));
  const nhanCot = { phap: String(cot[cotChinh] ?? "").trim(), doi: String(cot[jNghia] ?? "").trim(), laNghia: cotNghia.has(jNghia), doiPhap: jNghia != null && cotPhap(jNghia) };

  /* Bảng chia động từ (cột là động từ: « être (là) | avoir (có) », « faire | aller | prendre »): ghép cột
     đầu với cột bên cạnh ra « je suis ↔ j'ai », vô nghĩa. Mỗi dạng chia thành một từ, ghép với
     « động từ · chủ ngữ » (« être (là) · nous » ↔ « nous sommes »), xếp nhóm theo động từ. */
  const coBan = { hang, cot, phap, soCot, cotChinh, dsTatCa, cotNghia, jNghia };
  const khongNhan = { phap: "", doi: "", laNghia: true, doiPhap: false };
  const chia = tuChiaDongTu(hang, cot, cotPhap);
  if (chia) return { ...coBan, nhanCot: khongNhan, tuGoc: chia.tu, xep: chia.xep, chiaDongTu: true };

  /* Bảng lịch (cột đầu là thứ trong tuần hoặc khung giờ, hay tên cột là thứ): lịch tuần, thời khoá biểu,
     thực đơn căng tin là TÀI LIỆU ĐỌC HIỂU, không phải bảng từ. Ghép « Jour » ↔ « Matin » hay gõ lại
     « Travail 13 h 30 à 18 h » không dạy gì, nên không có bài nhỏ. */
  if (laBangLich(hang, cot)) return { ...coBan, nhanCot: khongNhan, tuGoc: [], xep: null, lich: true };

  /* Bảng có cột danh mục (« grand(e) = cao • petit(e) = thấp ») (23/12, chủ dự án): luyện TỪNG TỪ trong ô, không
     phải ghép câu mẫu với tên nhóm. Hai giống viết « grand / grande » để bienThe nhận cả hai khi gõ. Tính từ
     đi với « les cheveux », « les yeux » (trong ngoặc ở tên nhóm) ở số nhiều: nhãn đó hiện cạnh nghĩa. */
  const jDm = hang.length ? cot.findIndex((_, j) => hang.every((h) => tachDanhMuc(h[j]))) : -1;
  if (jDm >= 0) {
    const muc = hang.map((h) => tachDanhMuc(h[jDm]));
    const tuGoc = muc.flatMap((ds, i) => {
      const di = /\(([^()]+)\)/.exec(String(hang[i][jNghia] ?? ""))?.[1];
      const cau = cotChinh !== jDm ? phap[i][cotChinh] : null;
      return ds.map((m) => {
        const t = { phap: haiGiong(m.phap), am: m.am, nghia: m.nghia, dong: i, ...(di ? { nguCanh: di } : {}) };
        const viDu = cau && timTrongCau(cau, t);
        return viDu ? { ...t, viDu } : t;
      });
    });
    return { ...coBan, nhanCot: khongNhan, tuGoc, xep: null, danhMuc: { j: jDm, muc } };
  }

  /* Bảng số viết gộp (« 0 zéro • 1 un • 2 deux », « 23 vingt-trois ... 29 vingt-neuf »): mỗi số một từ,
     chữ ↔ số; cột (« 0 à 16 », « 17 à 39 »…) là ô đích của « Xếp vào nhóm ». */
  const so = tuBangSo(hang, cot);
  if (so) return { ...coBan, nhanCot: khongNhan, tuGoc: so.tu, xep: so.xep, bangSo: true };

  /* Bảng hai nửa giống nhau (« Số | Chữ | Số | Chữ »): xếp chồng nửa phải xuống dưới nửa trái rồi phân tích
     như bảng thường, nếu không nửa phải không bao giờ được hỏi. `dong` giữ dòng gốc để chia nhóm. */
  const b = khoiLap(cot);
  if (b && !k.__chong) {
    const chong = [];
    for (let x = 0; x < cot.length; x += b) hang.forEach((h) => chong.push(h.slice(x, x + b)));
    const con = phanTichBang({ cot: cot.slice(0, b), hang: chong, __chong: true });
    const tu = con.tuGoc.map((t) => ({ ...t, dong: t.dong % hang.length }));
    return { ...coBan, nhanCot: con.nhanCot, tuGoc: tu, xep: con.xep, haiNua: true };
  }

  /* Bảng ô gộp (mỗi ô « từ: nghĩa », cột là nhóm: buổi sáng / trong ngày, [ɑ̃] / [ɔ̃]…): mỗi ô là một từ,
     tên cột là ô đích của « Xếp vào nhóm ». Dùng khi ít nhất nửa số ô có chữ là ô gộp. */
  const oCoChu = hang.flatMap((h) => h.filter((o) => typeof o === "string" && o.trim()));
  const gop = hang.flatMap((h, i) => h.map((o, j) => { const g = tachGop(o); return g ? { ...g, am: g.phap, dong: i, cot: j } : null; }).filter(Boolean));
  if (gop.length >= 3 && gop.length >= oCoChu.length * 0.5) {
    const tenCot = (j) => String(cot[j] ?? "").trim();
    const nhom = [...new Set(gop.map((t) => tenCot(t.cot)))].filter(Boolean);
    const coXep = nhom.length >= 2 && nhom.length <= 3 && gop.every((t) => tenCot(t.cot));
    const tuGop = gop.map(({ cot: j, ...t }) => (coXep ? { ...t, loai: tenCot(j), the: t.phap } : t));
    return { hang, cot, phap, soCot, cotChinh, dsTatCa, cotNghia, jNghia, nhanCot: { phap: "", doi: "", laNghia: true, doiPhap: false }, tuGoc: tuGop, xep: coXep ? { kieu: "cot", o: nhom } : null, gop: true };
  }

  const tuGoc = jNghia == null ? [] : dsTatCa
    .map(([i, , am]) => ({ phap: String(hang[i][cotChinh]).trim(), am, nghia: String(hang[i][jNghia] ?? "").trim(), dong: i }))
    .filter((t) => t.phap && t.nghia);

  /* Câu ví dụ: ô ở cột khác (không phải cột chính, không phải cột nghĩa) có câu tiếng Pháp chứa đúng từ. */
  for (const t of tuGoc) {
    for (let j = 0; j < soCot && !t.viDu; j++) {
      if (j === cotChinh || j === jNghia) continue;
      const c = phap[t.dong][j];
      if (c) t.viDu = timTrongCau(c, t) || undefined;
    }
    if (!t.viDu) delete t.viDu;
  }

  /* Nhãn ngữ cảnh cho thẻ nghĩa ở « Nối cặp » (11/12, chủ dự án): vế TIẾNG VIỆT ngắn của cột phụ (« Mọi tình huống: Bonjour, madame ! » → « Mọi tình huống »).
     Nhận diện tiếng Việt bằng chữ có dấu riêng của tiếng Việt, để không lấy nhầm vế tiếng Pháp (« À plus: thân mật » → « thân mật »). */
  for (const t of tuGoc) {
    for (let j = 0; j < soCot && !t.nguCanh; j++) {
      if (j === cotChinh || j === jNghia) continue;
      const ve = String(hang[t.dong][j] ?? "").split(":").map((x) => x.trim()).find((x) => CHU_VIET.test(x) && x.length <= 28);
      if (ve) t.nguCanh = ve.charAt(0).toUpperCase() + ve.slice(1);
    }
  }

  /* « Xếp vào nhóm »: cần một cách phân loại có sẵn trong bảng, thử lần lượt:
     1. mạo từ le / la / les ở đầu từ (bảng danh từ, quốc gia);
     2. một cột khác có 2 đến 3 giá trị lặp lại (ví dụ cột « Giống »: nam / nữ);
     3. cột đối cũng là tiếng Pháp (quốc gia ↔ quốc tịch): thẻ là ô của một trong hai cột, ô đích là tên cột. */
  let xep = null;
  const coMaoTu = tuGoc.map((t) => (/^(le|la|les)\s+/i.exec(t.phap)?.[1] || "").toLowerCase());
  const demMt = {}; coMaoTu.forEach((m) => { if (m) demMt[m] = (demMt[m] || 0) + 1; });
  const nhomMt = Object.keys(demMt).filter((m) => demMt[m] >= 2);
  if (tuGoc.length && nhomMt.length >= 2 && coMaoTu.filter(Boolean).length >= tuGoc.length * 0.6) {
    const thuTu = ["le", "la", "les"].filter((m) => nhomMt.includes(m));
    xep = { kieu: "maoTu", o: thuTu };
    tuGoc.forEach((t, x) => { if (thuTu.includes(coMaoTu[x])) { t.loai = coMaoTu[x]; t.the = t.phap.replace(/^(le|la|les)\s+/i, ""); } });
  }
  if (!xep) {
    for (let j = 0; j < soCot && !xep; j++) {
      if (j === cotChinh || j === jNghia) continue;
      const gt = tuGoc.map((t) => String(hang[t.dong][j] ?? "").trim());
      if (gt.filter(Boolean).length < tuGoc.length * 0.8) continue;
      const dem = {}; gt.forEach((v) => { if (v) dem[v] = (dem[v] || 0) + 1; });
      const o = Object.keys(dem);
      if (o.length < 2 || o.length > 3 || o.some((v) => dem[v] < 2 || v.length > 30)) continue;
      xep = { kieu: "cot", o };
      tuGoc.forEach((t, x) => { if (gt[x]) { t.loai = gt[x]; t.the = t.phap; } });
    }
  }
  if (!xep && jNghia != null && cotPhap(jNghia) && nhanCot.phap && nhanCot.doi) {
    xep = { kieu: "haiCot", o: [nhanCot.phap, nhanCot.doi] };
  }

  return { hang, cot, phap, soCot, cotChinh, dsTatCa, cotNghia, jNghia, nhanCot, tuGoc, xep };
}

const CHU_VIET = /[ăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹĩũõ]/i;
