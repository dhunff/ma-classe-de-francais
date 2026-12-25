/* Luật thuần của « Viết theo khung » (22/12, Phần 3), tách khỏi VietTheoKhung.jsx để check:exam đọc được.
 *
 * 25/12 (chủ dự án: « bài tập ở trình độ nào thì xuất hiện khung tương ứng với trình độ đấy thôi… có bao nhiêu loại
 * đề viết thì bằng đấy khung »): mỗi trình độ có danh sách khung riêng (KHUNG_THEO_CAP) và khung được chọn theo LỜI ĐỀ.
 * Luật soạn từ 229 câu viết đang có trong kho. Câu của đề (prompt) xét trước vì phần hướng dẫn của đề hai bài kể cả
 * hai bài; prompt chung chung (« Écrivez votre texte. ») mới xét tới hướng dẫn. */

const chu = (html) => String(html ?? "").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&#39;|’/g, "'").replace(/\s+/g, " ").trim();

export const KHUNG_THEO_CAP = {
  A1: ["cau", "cau_hoi", "mo_ta", "thu", "buu_thiep", "hoi_thoai", "phieu", "quang_cao", "cong_thuc", "danh_sach"],
  A2: ["ke", "thu", "yeu_cau", "cam_nhan"],
  B1: ["y_kien", "trang_trong", "thu_ban", "trai_nghiem", "doan_van", "dan_y"],
  B2: ["luan", "trang_trong", "doan_van", "phan_bien", "dan_y", "phe_binh", "bao_cao"],
  C1: ["luan", "tong_hop"],
  C2: ["luan"],
  TCF: ["tcf1", "tcf2", "tcf3"],
};
export function capCua(level) {
  const c = String(level ?? "").toUpperCase();
  if (c.startsWith("TCF")) return "TCF";
  if (c.startsWith("A0")) return "A1";
  return KHUNG_THEO_CAP[c.slice(0, 2)] ? c.slice(0, 2) : "B2";
}

/* Viết lại câu, nối câu, viết một câu chuyển ý… không phải một bài viết: không có khung, chỉ có ô viết tự do. */
const KHONG_KHUNG = /réécri|transformez|reformulez|version (soutenue|cohérente|b2)|phrase de transition|écrivez (la conclusion|l'introduction|la fin)|viết lại|viết (một|hai) câu|une ou deux phrases/;
const GUI_CO_QUAN = /écri(?:vez|re|s)\b[^.:]{0,30}?(?:à la|au|aux|à l'|à monsieur|à madame|à m\.|à votre)\s?(?:mairie|maire|direct|président|journal|rédaction|responsable|service|agence|propriétaire|conseil)|courrier des lecteurs|réclamation|lettre formelle|courriel formel|madame, monsieur/;

const LUAT = {
  A1: [
    ["buu_thiep", /carte postale|bưu thiếp/],
    ["hoi_thoai", /dialogue|répliques|hội thoại/],
    ["phieu", /(complét|rempli)\S* (la|le|sa|votre|une?|ta) (fiche|formulaire)/],
    ["quang_cao", /annonce/],
    ["thu", /message|courriel|e-mail|lettre|réponds|répondez|écri(s|vez) à |tin nhắn/],
    ["cong_thuc", /recette/],
    ["danh_sach", /liste de courses/],
    ["cau_hoi", /\d+ (questions|câu hỏi)/],
    ["cau", /\d+ (phrases|câu|conseils)/],
    ["mo_ta", /présent|décri|racont|petit texte|écrivez ce que/],
  ],
  A2: [
    ["yeu_cau", /excus|ne pouvez pas|propriétaire/],
    ["thu", /remerciez|félicitez|invitez/],
    ["ke", /racont|souvenir|sur votre blog|le blog/],
    ["cam_nhan", /\bavis\b/],
    ["thu", /message|lettre|courriel|répondez|invit|remerci|félicit|écrivez à /],
  ],
  B1: [
    ["dan_y", /écrivez (votre|le|un|seulement le) plan/],
    ["trai_nghiem", /le premier paragraphe/],
    ["doan_van", /le paragraphe où|un paragraphe/],
    ["trang_trong", GUI_CO_QUAN],
    ["y_kien", /forum/],
    ["thu_ban", /\bamie?s?\b/],
    ["trang_trong", /lettre/],
    ["y_kien", /opinion|\bavis\b|débat|essai|magazine|dossier/],
    ["trai_nghiem", /racont|expérience|témoign/],
    ["y_kien", /article|texte/],
  ],
  B2: [
    ["phe_binh", /critique/],
    ["bao_cao", /plan du rapport|(un|votre|le) rapport\b/],
    ["dan_y", /\bplan\b|trois arguments/],
    ["phan_bien", /paragraphe.*(objection|concession|opposée|adverse)/],
    ["doan_van", /un paragraphe|votre paragraphe/],
    ["trang_trong", GUI_CO_QUAN],
    ["trang_trong", /lettre|un courrier\b|remboursement/],
    ["luan", /essai|article|contribution|texte|argument/],
  ],
  C1: [["tong_hop", /synthèse/], ["luan", /essai|article|texte|argument/]],
  C2: [["luan", /./]],
  TCF: [["tcf1", /tâche 1/], ["tcf2", /tâche 2/], ["tcf3", /tâche 3/], ["tcf3", /points de vue|document 2/], ["tcf2", /racont|blog|article/], ["tcf1", /message/]],
};

/** Khung hợp với đề, hoặc null khi đề không phải một bài viết (chỉ viết tự do). */
export function kieuMacDinh(level, deBai = "", cauHoi = "") {
  const cap = capCua(level);
  for (const s of [chu(cauHoi).toLowerCase(), chu(deBai).toLowerCase()]) {
    if (!s) continue;
    if (KHONG_KHUNG.test(s)) return null;
    // « Écrivez votre texte / article / plan. » : lời đề nằm ở phần hướng dẫn, trừ khi chính nó nói rõ dạng.
    const chung = /^(écrivez|rédigez) (votre|ici)[^.:]{0,12}(texte|réponse|message|article|paragraphe)?[^.:]{0,25}[.:]?$/.test(s) && !/présentation|plan|lettre|carte|essai|contribution/.test(s);
    if (chung && chu(deBai)) continue;
    const m = LUAT[cap].find(([, r]) => r.test(s));
    if (m && (m[0] !== "cau" || soCau(s) >= 3)) return m[0];
  }
  return cap === "B1" ? "y_kien" : ["B2", "C1", "C2"].includes(cap) ? "luan" : null;
}

function soCau(s) {
  const m = s.match(/(\d+)(?: à (\d+))? (?:répliques|questions|câu|phrases|conseils)/);
  return m ? Number(m[2] || m[1]) : 0;
}

/* Khung « N câu », « N câu hỏi », hội thoại N lượt, phiếu: số dòng và tên từng dòng đọc thẳng trong đề. Chỉ đặt tên
   dòng khi đề liệt kê ĐÚNG bằng số câu (« 6 phrases : le type de logement, l'étage… »), không thì để số thứ tự. */
export function dongTheoDe(kieu, deBai = "", cauHoi = "") {
  for (const s of [chu(cauHoi), chu(deBai)]) {
    const n = soCau(s.toLowerCase());
    if (kieu !== "phieu" && !n) continue;
    const sau = s.includes(":") ? s.split(":").pop().split(/\.(?:\s|$)/)[0].trim() : "";
    let muc = sau.replace(/\s\([^)]*\)/g, "").split(/\s*[,?;]\s*/).map((x) => x.trim().replace(/^et /, "")).filter(Boolean);
    if (kieu === "phieu") { if (muc.length >= 3) return { n: muc.length, nhan: muc }; continue; }
    const cuoi = muc[muc.length - 1] ?? "";
    if (muc.length < n && (cuoi.split(" ").length <= 4 || / et (ce|où|comment|pourquoi)\b/.test(cuoi))) muc = [...muc.slice(0, -1), ...cuoi.split(/ et (?=\S)/)];
    const it = Number(s.toLowerCase().match(/(\d+) à \d+ (?:phrases|câu)/)?.[1] ?? n);
    const khop = kieu === "cau" && muc.length >= it && muc.length <= n && muc.every((x) => x.length <= 48);
    return { n: khop ? muc.length : Math.min(n, 12), nhan: khop ? muc : [] };
  }
  return { n: kieu === "phieu" ? 0 : kieu === "hoi_thoai" ? 6 : 5, nhan: [] };
}

/* Số từ tối thiểu: đọc trong đề (« 160 mots minimum », « 120 à 150 mots », « environ 250 mots »), không
   có thì theo khung DELF của trình độ. null = không biết (TCF nhiều tâche, đề lạ, bài viết từng câu). */
const THEO_CAP = { A1: 40, A2: 60, B1: 160, B2: 250, C1: 250, C2: 350 };
const KHONG_CHUAN = ["cau", "cau_hoi", "hoi_thoai", "phieu", "quang_cao", "cong_thuc", "danh_sach", "mo_ta", "dan_y", "doan_van", "phan_bien", "phe_binh", "bao_cao"];
export function soTuToiThieu(level, deBai = "", kieu = null, cauHoi = "") {
  for (const s of [cauHoi, deBai]) {
    const m = chu(s).match(/(\d+)\s*(?:(?:-|à|et)\s*\d+\s*)?(?:mots(?! interrog| différents)|từ(?=[\s:,.)]|$))/i);
    if (m) return Number(m[1]);
  }
  if (KHONG_CHUAN.includes(kieu)) return null;
  if (kieu === "tong_hop") return 200;
  return THEO_CAP[String(level ?? "").toUpperCase().slice(0, 2)] ?? null;
}

/* Chữ đã viết không được mất khi khung mới có ít phần hơn: phần dư dồn vào ô cuối. */
export function khopO(o, n) {
  const a = (o ?? []).map((x) => String(x ?? ""));
  if (a.length > n && n > 0) a.splice(n - 1, a.length, a.slice(n - 1).filter((x) => x.trim()).join("\n"));
  while (a.length < n) a.push("");
  return a;
}

/* Đếm từ theo khoảng trắng (cách DELF đếm), cộng dồn mọi ô của khung. */
export const demTuChu = (s) => chu(s).split(/\s+/).filter(Boolean).length;
export const demTuKhung = (o) => (o ?? []).reduce((n, x) => n + demTuChu(x), 0);
