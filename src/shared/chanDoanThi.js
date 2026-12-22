/* Chẩn đoán sau thi thử (22/12, Phần 4 « Diagnostic Result Report », theo chủ dự án).
 *
 * Hàm THUẦN, không gọi mạng: nhận dữ liệu của rpc xem_lai_bai_thi (mỗi bài một phần tử, có câu hỏi,
 * đáp án, câu trả lời) và trả:
 *   · trạng thái từng câu (đúng, sai, bỏ trống, đúng một phần) cho lưới bản đồ câu;
 *   · tỉ lệ đúng theo DẠNG câu hỏi / tiểu kỹ năng;
 *   · kế hoạch ôn 7 ngày nối từ dạng yếu (< 65 %), nhãn ngữ pháp của câu sai và tiêu chí bị trừ điểm.
 *
 * ══ DẠNG CÂU HỎI LÀ SUY ĐOÁN ══ Đề thi KHÔNG mang nhãn dạng bài. Dạng được suy từ mã phần (CO, CE, MS),
 * loại câu (ghép cặp, bảng OUI/NON) và từ khoá trong tên bài, đề bài, tài liệu riêng của câu (TCF). Màn
 * hình nói rõ điều đó; đừng trình bày nó như một nhãn chính thức của đề. */
import { KY_NANG } from "../content/luyenTap/kyNang.js";
import { KY_NANG_TCF } from "../content/luyenTap/kyNangTCF.js";

export const NGUONG_YEU = 0.65;

const rong = (v) => v == null || v === "" || (typeof v === "object" && !Array.isArray(v) && !Object.keys(v).length) || (Array.isArray(v) && !v.length);
const boThe = (h) => String(h ?? "").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
const thuong = (s) => boThe(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

/* Trạng thái một câu: dung | sai | trong (bỏ trống) | mot_phan | null (chưa chấm được). Cùng luật với
   màn Xem lại bài thi. */
export function trangThaiCau(q) {
  if (q.type === "court") {
    if (rong(q.raw)) return "trong";
    if (q.score == null || q.max_score == null) return null;
    return Number(q.score) >= Number(q.max_score) ? "dung" : Number(q.score) > 0 ? "mot_phan" : "sai";
  }
  if (q.type === "vf" ? q.raw?.choice == null : rong(q.raw)) return "trong";
  return q.correct === true ? "dung" : q.correct === false ? "sai" : null;
}
/* Phần đúng của một câu, 0..1 (câu chấm lẻ tính theo điểm). null = không tính vào tỉ lệ. */
const phanDung = (q, tt) => (tt == null ? null : tt === "dung" ? 1 : tt === "mot_phan" ? Math.max(0, Math.min(1, Number(q.score) / Number(q.max_score))) : 0);

/* ── Danh mục dạng ── `tu`: từ khoá (không dấu, chữ thường) trong tên bài + đề + tài liệu của câu.
   `kn`: từ khoá dò trong tên kỹ năng nhỏ (fr, không dấu) của đúng trình độ để chọn bài « Luyện ngay ». */
export const DANG = () => ({
  co_thong_bao: { ky: "CO", vi: "Nghe thông báo & số liệu", fr: "Annonces et informations chiffrées", en: "Announcements and figures",
    kn: ["annonce", "nombres", "public"] },
  co_hoi_thoai: { ky: "CO", vi: "Nghe hội thoại, tin nhắn", fr: "Dialogues et messages", en: "Dialogues and messages",
    kn: ["message", "dialogue", "detail"] },
  co_ghep: { ky: "CO", vi: "Nghe ghép tình huống", fr: "Associer des situations", en: "Matching situations",
    kn: ["situation", "identifier"] },
  co_radio: { ky: "CO", vi: "Nghe radio, phỏng vấn", fr: "Radio et interviews", en: "Radio and interviews",
    kn: ["radio", "interview", "attitude"] },
  co_tranh: { ky: "CO", vi: "Nghe tả tranh, chọn lời đáp", fr: "Images et réponses entendues", en: "Pictures and heard replies",
    kn: ["dialogue", "quotidien"] },
  co_chung: { ky: "CO", vi: "Nghe hiểu ý chính, chi tiết", fr: "Idée générale et détails à l'oral", en: "Listening gist and details",
    kn: ["idee", "detail", "general"] },
  ce_thu: { ky: "CE", vi: "Đọc thư tín, email", fr: "Lettres et courriels", en: "Letters and emails",
    kn: ["message", "lettre", "courriel"] },
  ce_bien_bao: { ky: "CE", vi: "Đọc biển báo, quảng cáo, lịch trình", fr: "Affiches, annonces et horaires", en: "Signs, ads and timetables",
    kn: ["agenda", "publicite", "annonce", "horaire", "emploi du temps"] },
  ce_nhiem_vu: { ky: "CE", vi: "Đọc tìm thông tin cho nhiệm vụ", fr: "Trouver l'information pour une tâche", en: "Finding information for a task",
    kn: ["tache", "information", "trouver"] },
  ce_bao: { ky: "CE", vi: "Đọc bài báo, lập luận", fr: "Articles et argumentation", en: "Articles and arguments",
    kn: ["article", "argument", "idee principale"] },
  ce_chi_tiet: { ky: "CE", vi: "Đọc hiểu chi tiết", fr: "Compréhension détaillée de l'écrit", en: "Detailed reading",
    kn: ["vrai", "deduire", "detail"] },
  ms_cau_truc: { ky: "MS", vi: "Cấu trúc ngôn ngữ", fr: "Structures de la langue", en: "Language structures", kn: [] },
});

const co = (s, ds) => ds.some((k) => s.includes(k));

/* Dạng của một câu trong một bài. Kiểm từ riêng tới chung: loại câu trước, rồi tài liệu riêng của câu
   (đề TCF mỗi câu một tài liệu), rồi tên + đề của bài. */
export function dangCau(b, q) {
  const p = q.payload ?? {};
  if (b.code === "MS") return "ms_cau_truc";
  const chuBai = thuong(`${b.title ?? ""} ${b.consigne ?? ""}`);
  const chuCau = thuong(`${p.doc ?? ""} ${q.prompt ?? ""}`).slice(0, 400);
  if (b.code === "CO") {
    if (q.type === "apparier" || co(chuBai, ["associez", "situation", "correspond"])) return "co_ghep";
    if (p.anh || (p.audio && !(p.options ?? []).some((o) => String(o ?? "").trim()))) return "co_tranh";
    if (co(chuBai, ["annonce", "gare", "aeroport", "horaire", "haut-parleur", "information", "chiffre", "nombre", "prix"])) return "co_thong_bao";
    if (co(chuBai, ["radio", "interview", "emission", "chronique", "reportage", "podcast", "journal"])) return "co_radio";
    if (co(chuBai, ["dialogue", "conversation", "message", "repondeur", "telephone", "echange"])) return "co_hoi_thoai";
    if (co(chuCau, ["annonce", "voyageurs", "quai"])) return "co_thong_bao";
    return "co_chung";
  }
  if (b.code === "CE") {
    if (q.type === "tableau" || q.type === "apparier") return "ce_nhiem_vu";
    const chu = `${chuBai} ${chuCau}`;
    if (co(chu, ["courriel", "e-mail", "email", "mail", "lettre", "objet :", "cher ", "chere ", "invitation"])) return "ce_thu";
    if (co(chu, ["affiche", "panneau", "horaire", "programme", "publicite", "menu", "prospectus", "petites annonces", "depliant", "emploi du temps", "agenda"])) return "ce_bien_bao";
    if (co(chu, ["article", "journal", "forum", "opinion", "debat", "argument", "chronique", "editorial", "tribune"])) return "ce_bao";
    return "ce_chi_tiet";
  }
  return null;
}

/* Đọc một lượt thi: danh sách bài → ô câu (theo bài) + nhóm theo dạng. */
export function chanDoan(bai) {
  const o = [];
  const theoDang = {};
  (bai ?? []).forEach((b, bi) => {
    (b.questions ?? []).forEach((q, qi) => {
      const tt = trangThaiCau(q);
      const dang = dangCau(b, q);
      o.push({ baiIdx: bi, cauIdx: qi, so: qi + 1, code: b.code, tt, dang, id: q.id });
      const p = phanDung(q, tt);
      if (!dang || p == null) return;
      const g = (theoDang[dang] ??= { dang, dung: 0, tong: 0, daLam: 0, sai: [] });
      g.dung += p; g.tong += 1;
      /* 22/12: số câu ĐÃ TRẢ LỜI. Dạng bỏ trống hết (daLam = 0) là « Chưa làm », không phải « 0 %, cần ôn ». */
      if (tt !== "trong") g.daLam += 1;
      if (tt !== "dung") g.sai.push({ baiIdx: bi, cauIdx: qi });
    });
  });
  /* Dạng chưa làm câu nào xếp cuối (không lẫn vào nhóm yếu nhất). */
  const dang = Object.values(theoDang).map((g) => ({ ...g, tiLe: g.tong ? g.dung / g.tong : null }))
    .sort((a, b) => (!a.daLam) - (!b.daLam) || (a.tiLe ?? 1) - (b.tiLe ?? 1));
  return { o, dang };
}

/* Kỹ năng nhỏ hợp với một dạng ở một trình độ: dò từ khoá trong tên kỹ năng (fr). Không thấy thì
   lấy kỹ năng đầu tiên của nhóm. Không có trình độ đó trong cây thì null. */
export function kyNhoChoDang(dang, level) {
  const d = DANG()[dang];
  if (!d || d.ky === "MS") return null;
  const cap = String(level ?? "").toUpperCase();
  const cay = cap.startsWith("TCF") ? KY_NANG_TCF.TCF : KY_NANG[cap.slice(0, 2)];
  const ds = cay?.[d.ky];
  if (!ds?.length) return null;
  const tim = ds.find((k) => co(thuong(k.fr), d.kn));
  return (tim ?? ds[0]).ma;
}
export function kyNhoTheoKy(ky, level, tuKhoa = []) {
  const cap = String(level ?? "").toUpperCase();
  const cay = cap.startsWith("TCF") ? KY_NANG_TCF.TCF : KY_NANG[cap.slice(0, 2)];
  const ds = cay?.[ky];
  if (!ds?.length) return null;
  return (ds.find((k) => co(thuong(k.fr), tuKhoa)) ?? ds[0]).ma;
}
export const duongKyNho = (ma, level) => `/etudiant/entrainement?exam=${String(level ?? "").toUpperCase().startsWith("TCF") ? "tcf" : "delf"}&ky=${encodeURIComponent(ma)}`;

/* Tiêu chí Viết/Nói bị trừ điểm → việc ôn. `tieuChi`: [{ id, ten, diem, max, ky: "PE"|"PO" }].
   Ngữ pháp → bài ngữ pháp theo trình độ; từ vựng → Học từ vựng; còn lại → kỹ năng nhỏ hợp nhất. */
const TU_TIEU_CHI = [
  { tu: ["gramm", "morpho", "syntax"], loai: "ngu_phap" },
  { tu: ["lexi", "vocab"], loai: "tu_vung" },
  { tu: ["coher", "coh", "articul", "lien"], kn: ["relier", "argument", "coherent"] },
  { tu: ["consigne", "tache", "adequation", "respect"], kn: ["consigne", "conforme", "tache"] },
  { tu: ["phon", "pronon", "aisance"], kn: ["clairement", "parler"] },
  { tu: ["interact", "entretien", "dialogue"], kn: ["interaction", "situation", "questions"] },
];

/* Kế hoạch 7 ngày. `dang`: kết quả chanDoan().dang; `nhanSai`: point_gram của câu sai; `tieuChi`:
   tiêu chí Viết/Nói; `baiNguPhap(nhan)` trả { ma, ten, cap } hoặc null (do nơi gọi tra nội dung ngữ
   pháp, để module này khỏi phải nạp 76 bài). Trả tối đa 7 mục, mỗi mục { ngay, loai, tieuDe, lyDo, den }. */
export function keHoach7Ngay({ dang = [], nhanSai = [], tieuChi = [], level, baiNguPhap = () => null }) {
  const D = DANG();
  const viec = [];
  for (const g of dang) {
    if (g.tiLe == null || g.tiLe >= NGUONG_YEU || g.tong < 2 || !g.daLam) continue;
    const ma = kyNhoChoDang(g.dang, level);
    viec.push({ loai: "dang", diem: g.tiLe, dang: g.dang, ten: D[g.dang], den: ma ? duongKyNho(ma, level) : null, maKy: ma });
  }
  const demNhan = {};
  for (const n of nhanSai) demNhan[n] = (demNhan[n] ?? 0) + 1;
  for (const [n] of Object.entries(demNhan).sort((a, b) => b[1] - a[1])) {
    const bai = baiNguPhap(n);
    if (bai && !viec.some((v) => v.den === `/etudiant/ngu-phap/${bai.ma}`)) viec.push({ loai: "ngu_phap", diem: 0.5, bai, den: `/etudiant/ngu-phap/${bai.ma}` });
  }
  for (const t of [...tieuChi].sort((a, b) => a.diem / a.max - b.diem / b.max)) {
    if (!t.max || t.diem / t.max >= 0.6) continue;
    const k = thuong(`${t.id} ${t.ten}`);
    const m = TU_TIEU_CHI.find((x) => co(k, x.tu));
    if (m?.loai === "tu_vung") { viec.push({ loai: "tieu_chi", diem: t.diem / t.max, tc: t, den: "/etudiant/tu-vung" }); continue; }
    if (m?.loai === "ngu_phap") {
      const bai = baiNguPhap("morphosyntaxe");
      viec.push({ loai: "tieu_chi", diem: t.diem / t.max, tc: t, den: bai ? `/etudiant/ngu-phap/${bai.ma}` : "/etudiant/ngu-phap" });
      continue;
    }
    const ma = kyNhoTheoKy(t.ky, level, m?.kn ?? []);
    viec.push({ loai: "tieu_chi", diem: t.diem / t.max, tc: t, den: ma ? duongKyNho(ma, level) : null, maKy: ma });
  }
  /* Trùng đích thì giữ mục yếu hơn. */
  const daCo = new Set();
  const gon = viec.sort((a, b) => a.diem - b.diem).filter((v) => { const k = v.den ?? `${v.loai}:${v.dang ?? v.tc?.id}`; if (daCo.has(k)) return false; daCo.add(k); return true; });
  const chinh = gon.slice(0, 5);
  if (!chinh.length) return [];
  /* Ngày 6: ôn lại câu sai trong Studio Chữa Đề; ngày 7: thi lại một đề cùng trình độ. Chỉ thêm khi
     còn chỗ, và chỉ khi có ít nhất một việc thật ở trên (kế hoạch rỗng thì không dựng hình thức). */
  const ra = [...chinh];
  if (ra.length < 7) ra.push({ loai: "on_cau_sai", diem: 1, den: null });
  if (ra.length < 7) ra.push({ loai: "thi_lai", diem: 1, den: String(level ?? "").toUpperCase().startsWith("TCF") ? (String(level).toUpperCase() === "TCF_TP" ? "/etudiant/tcf-phap" : "/etudiant/tcf-canada") : "/etudiant/examen" });
  return ra.map((v, i) => ({ ...v, ngay: i + 1 }));
}

/* Thời gian thực làm (giây) của một lượt thi: cộng (finished_at − started_at) từng phần, mỗi phần
   kẹp 4 giờ để một phần bỏ dở qua đêm không thành « 13 giờ làm bài ». */
export function giayLamBai(rows) {
  let t = 0;
  for (const r of rows ?? []) {
    const a = Date.parse(r.started_at), b = Date.parse(r.finished_at);
    if (Number.isFinite(a) && Number.isFinite(b) && b > a) t += Math.min(b - a, 4 * 3600 * 1000);
  }
  return t ? Math.round(t / 1000) : null;
}
