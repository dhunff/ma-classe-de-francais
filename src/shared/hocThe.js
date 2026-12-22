/* Phần THUẦN của màn học Flashcard (22/12): so chữ gõ, tách câu ví dụ, chọn phương án nhiễu, soạn câu cho từng
 * chế độ. Không chạm DOM hay mạng để `npm run check:hocthe` chạy được trên Node.
 *
 * Mặt trước của thẻ không phải lúc nào cũng là một từ: có khung câu « Il faudrait que… (+ subjonctif) », hai cách
 * viết « bah / ben », dạng « muni(e) de ». Chế độ gõ chữ chỉ nhận thẻ có MỘT cách viết gọn; thẻ còn lại vẫn học
 * được bằng lật thẻ và trắc nghiệm. */

const thuong = (s) => String(s ?? "").toLowerCase().normalize("NFC").replace(/[’‘ʼ]/g, "'").replace(/œ/g, "oe").replace(/æ/g, "ae");
export const chuanThe = (s) => thuong(s).replace(/[.,;:!?…«»"“”]/g, " ").replace(/\s*'\s*/g, "'").replace(/\s*-\s*/g, "-").replace(/\s+/g, " ").trim();
const boDau = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
export const boMao = (s) => s.replace(/^(les |le |la |l'|un |une |des )/, "");

/* Kết quả gõ: "dung" | "thieu_mao" (đúng từ, thiếu hoặc sai mạo từ) | "dau" (chỉ sai dấu) | "sai".
   Sai giống (« la » thay « le ») cũng là "thieu_mao": được nhận, nhưng màn hình luôn nói mạo từ đúng. */
export function soGo(go, dapAn) {
  const g = chuanThe(go), d = chuanThe(dapAn);
  if (!g) return "sai";
  if (g === d) return "dung";
  if (boMao(g) === boMao(d)) return "thieu_mao";
  if (boDau(boMao(g)) === boDau(boMao(d))) return "dau";
  return "sai";
}
export const nhanGo = (kq) => kq === "dung" || kq === "thieu_mao";

/* Thẻ gõ được: một cách viết, không khung câu, không quá dài. */
export const goDuoc = (t) => { const s = String(t?.matTruoc ?? ""); return !!s.trim() && !/[/()…+]|\.\.\./.test(s) && s.length <= 40; };

/* Khoét từ khỏi câu ví dụ. Trả { truoc, tu, sau } đúng NGUYÊN VĂN câu, hoặc null khi câu không chứa từ (động từ đã
   chia…). Có ranh giới từ hai đầu: « an » không được khớp trong « dans ». */
export function khoetViDu(t) {
  const cau = String(t?.viDu ?? "").normalize("NFC");
  if (!cau.trim()) return null;
  let goc = String(t.matTruoc ?? "").normalize("NFC").replace(/\([^)]*\)/g, " ").replace(/[!?.,;:…\s]+$/u, "").replace(/\s+/g, " ").trim();
  if (!goc || /[/…]|\.\.\./.test(goc)) return null;
  for (const x of [goc, goc.replace(/^(les |le |la |l['’]|un |une |des )/i, "")]) {
    if (x.length < 2) continue;
    const mau = x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/['’]/g, "['’]").replace(/ /g, "\\s+");
    const m = new RegExp(`(^|[^\\p{L}])(${mau})(?![\\p{L}])`, "iu").exec(cau);
    if (!m) continue;
    const i = m.index + m[1].length;
    const truoc = cau.slice(0, i), sau = cau.slice(i + m[2].length);
    /* Câu chỉ gồm đúng từ đó thì khoét xong không còn gì để đoán. */
    if ((truoc + sau).replace(/[^\p{L}]/gu, "").length < 6) return null;
    return { truoc, tu: m[2], sau };
  }
  return null;
}

/* Dạng thô của mặt trước, để phương án nhiễu cùng dạng với đáp án (đáp án không lộ vì nó là động từ duy nhất). */
export function dangThe(t) {
  const s = chuanThe(t?.matTruoc);
  if (/^(les |le |la |l'|un |une |des )/.test(s)) return "danh";
  if (!s.includes(" ") && /(er|ir|re|oir)$/.test(s)) return "dong";
  if (/^(se |s')/.test(s)) return "dong";
  return s.split(" ").length >= 4 ? "cau" : "khac";
}
export const tron = (a, rnd = Math.random) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

/* 4 phương án khác nhau theo `lay`, cùng dạng trước, thiếu mới lấy dạng khác. Không đủ 2 phương án thì null. */
export function phuongAn(t, tatCa, lay, rnd = Math.random) {
  const dung = lay(t);
  if (!dung) return null;
  const co = new Set([chuanThe(dung)]), ra = [];
  const them = (ds) => { for (const x of tron(ds, rnd)) { if (ra.length >= 3) return; const v = lay(x), k = chuanThe(v); if (v && !co.has(k)) { co.add(k); ra.push(v); } } };
  const d = dangThe(t);
  them(tatCa.filter((x) => dangThe(x) === d));
  them(tatCa.filter((x) => dangThe(x) !== d));
  if (!ra.length) return null;
  const pa = tron([dung, ...ra], rnd);
  return { pa, dung: pa.indexOf(dung) };
}

/* Soạn MỘT câu cho một thẻ theo chế độ; null = thẻ này không hợp chế độ đó. */
export function soanCau(kieu, t, tatCa, { chieu = "fr", rnd = Math.random } = {}) {
  if (kieu === "quiz") {
    const ph = phuongAn(t, tatCa, (x) => (chieu === "fr" ? x.matSau : x.matTruoc), rnd);
    return ph && { kieu, the: t, chieu, ...ph };
  }
  if (kieu === "dien") {
    const k = khoetViDu(t);
    if (!k) return null;
    /* Câu dùng từ mà không có mạo từ của thẻ (« Demandez au ___ », thẻ « le guichet ») thì MỌI phương án đều bỏ mạo
       từ: để nguyên là mời người học lấp thành « au le guichet ». */
    const boDi = boMao(chuanThe(k.tu)) === chuanThe(k.tu) && boMao(chuanThe(t.matTruoc)) !== chuanThe(t.matTruoc);
    const ph = phuongAn(t, tatCa.filter((x) => !/[/…]/.test(x.matTruoc ?? "")), (x) => (boDi ? x.matTruoc.replace(/^(les |le |la |l['’]|un |une |des )/i, "") : x.matTruoc), rnd);
    return ph && { kieu, the: t, khoet: k, ...ph };
  }
  if (kieu === "nghe" || kieu === "go" || kieu === "roi") return goDuoc(t) ? { kieu, the: t } : null;
  if (kieu === "cau") return { kieu, the: t };
  return null;
}
export const hopCheDo = (kieu, tatCa) => (kieu === "tong" ? tatCa : tatCa.filter((t) => (kieu === "dien" ? khoetViDu(t) : kieu === "quiz" ? t.matSau : soanCau(kieu, t, tatCa))));

/* Số thẻ tối thiểu để một chế độ có nghĩa. */
export const TOI_THIEU = { quiz: 2, nghe: 1, dien: 2, go: 1, roi: 4, cau: 1, tong: 2 };
export const CO_LUOT = 10;

/* Một lượt tối đa 10 câu. « Tổng hợp » xoay vòng các kiểu câu, thẻ không hợp kiểu này thì thử kiểu kế. */
export function soanLuot(kieu, ds, tatCa, tuyChon = {}) {
  const rnd = tuyChon.rnd ?? Math.random;
  const VONG = ["quiz", "nghe", "dien", "go"];
  const ra = [];
  for (const t of ds) {
    if (ra.length >= CO_LUOT) break;
    if (kieu !== "tong") { const c = soanCau(kieu, t, tatCa, tuyChon); if (c) ra.push(c); continue; }
    for (let i = 0; i < VONG.length; i++) {
      const k = VONG[(ra.length + i) % VONG.length];
      const c = soanCau(k, t, tatCa, { ...tuyChon, chieu: rnd() < 0.5 ? "fr" : "vi" });
      if (c) { ra.push(c); break; }
    }
  }
  return ra;
}

/* Câu tự đặt có dùng từ của thẻ không. Động từ được chia nên chỉ so phần gốc: true | "co_le" | false. */
export function coDungTu(cau, t) {
  const c = " " + chuanThe(cau).replace(/'/g, "' ") + " ";
  const goc = boMao(chuanThe(String(t.matTruoc).replace(/\([^)]*\)/g, " "))).replace(/^(se |s')/, "").replace(/'/g, "' ").trim();
  if (!goc) return false;
  if (c.includes(" " + goc + " ") || c.includes(" " + goc + "s ")) return true;
  const dai = goc.split(" ").sort((a, b) => b.length - a.length)[0];
  const than = dai.slice(0, Math.max(3, Math.ceil(dai.length * 0.55)));
  return boDau(c).includes(" " + boDau(than)) ? "co_le" : false;
}

/* Trạng thái nhớ suy từ SM-2, dùng chung với màn « Flashcard của tôi ». Thẻ vừa quên có reps = 0 nhưng lapses > 0:
   đó là thẻ ĐANG học, không phải thẻ mới. */
export const NGUONG_THUOC = 21;
export const trangThaiThe = (x) => (!x.reps && !x.lapses ? "moi" : (x.lapses ?? 0) >= 2 ? "quen" : (x.interval_days ?? 0) >= NGUONG_THUOC ? "thuoc" : "hoc");
export function demTrangThai(ds) {
  const d = { moi: 0, hoc: 0, quen: 0, thuoc: 0 };
  for (const x of ds ?? []) d[trangThaiThe(x)]++;
  return d;
}
