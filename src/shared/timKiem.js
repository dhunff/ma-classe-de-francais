import { giaoTrinhChuaMo } from "../content/giaoTrinh/phatHanh.js";
import { useEffect, useMemo, useState } from "react";
import { supabase } from "../storageShim.js";
import { tr } from "./i18n.jsx";
import { navFor } from "../layout/navItems.js";

/* Dữ liệu cho ô tìm kiếm (làm lại 23/12). Luật khớp và xếp hạng ở timKiemLuat.js.
 *
 * Danh mục bài tập (tên, trình độ, kỹ năng, KHÔNG có đề hay câu hỏi) tải MỘT lần khi chạm vào ô, rồi lọc ngay
 * trên máy: kết quả hiện theo từng phím. Trang, ngữ pháp, từ vựng, trò chơi có sẵn trong mã nguồn.
 * Chỉ tìm HỌC SINH là hỏi máy chủ: RPC `global_search` (migration 097, SECURITY INVOKER nên RLS áp nguyên vẹn). */
const SONG = 5 * 60_000;
const TRANG = 1000;   // PostgREST cắt ở 1000 dòng mà không báo
let nho = null;       // { gv, luc, hua }

async function docBai(gv) {
  const ra = [];
  for (let tu = 0; ; tu += TRANG) {
    let q = supabase.from("exercises").select("id, title, level, skills, store, kyNang:meta->>kyNang, gt:meta->giaoTrinh");
    q = gv ? q.in("store", ["practice", "assignment"]) : q.eq("store", "practice");
    const { data, error } = await q.order("id").range(tu, tu + TRANG - 1);
    if (error) throw new Error(error.message);
    ra.push(...data);
    if (data.length < TRANG) return gv ? ra : ra.filter((e) => !giaoTrinhChuaMo(e.gt));
  }
}

/* Nguồn nào hỏng thì là null, các nguồn khác vẫn tìm được. */
function napKho(gv) {
  if (nho && nho.gv === gv && Date.now() - nho.luc < SONG) return nho.hua;
  const hoac = (p) => p.catch((e) => { console.error("[tìm kiếm]", e?.message); return null; });
  const hua = Promise.all([
    hoac(docBai(gv)),
    hoac(import("./tienTrinhLuyenTap.js")),
    hoac(import("../content/nguPhap/index.js")),
    gv ? null : hoac(import("../content/tuVung/index.js")),
    gv ? null : hoac(import("../screens/student/danhMucTroChoi.js")),
  ]).then(([bai, cay, np, tv, tro]) => {
    if (!bai && nho?.hua === hua) nho = null;   // hỏng thì lần chạm sau thử lại
    return { bai, cay, np, tv, tro };
  });
  nho = { gv, luc: Date.now(), hua };
  return hua;
}

const tenKyNang = (s) => ({
  "Écoute": tr("Nghe", "Écoute", "Listening"), "Lecture": tr("Đọc", "Lecture", "Reading"),
  "Production écrite": tr("Viết", "Production écrite", "Writing"), "Production orale": tr("Nói", "Production orale", "Speaking"),
  "Grammaire": tr("Ngữ pháp", "Grammaire", "Grammar"), "Vocabulaire": tr("Từ vựng", "Vocabulaire", "Vocabulary"),
  "Écriture": tr("Viết câu", "Écriture", "Sentence writing"), "Traduction": tr("Dịch", "Traduction", "Translation"),
}[s] ?? s);
const tenCap = (c) => (c === "TCF_TP" ? "TCF" : c || "");

/* Tên gọi khác của từng trang, để gõ « điểm » hay « mật khẩu » vẫn tới nơi. */
const GOI_KHAC = {
  "/etudiant/ngu-phap": ["học tập ngữ pháp grammaire"], "/etudiant/entrainement": ["luyện thi luyện tập bài tập giáo trình exercices"],
  "/etudiant/examen": ["đề thi examen blanc"], "/etudiant/tcf-canada": ["đề thi"], "/etudiant/tcf-phap": ["đề thi"],
  "/etudiant/tien-bo": ["tiến bộ báo cáo tuần lỗi hay mắc"], "/etudiant/devoirs": ["cần làm đã nộp devoirs"],
  "/etudiant/compte": ["hồ sơ mật khẩu cài đặt ảnh đại diện profil"], "/etudiant/faq": ["trợ giúp hướng dẫn aide"],
  "/admin/exercices": ["bài tập soạn bài giao bài"], "/admin/eleves": ["VIP cấp quyền"],
};
const TRANG_THEM = () => [
  { den: "/etudiant/tu-vung", ten: tr("Từ vựng theo chủ đề", "Vocabulaire par thème", "Vocabulary by topic") },
  { den: "/etudiant/lo-trinh", ten: tr("Lộ trình học tập", "Parcours", "Learning path") },
  { den: "/etudiant/nghe-noi", ten: tr("Nghe & Nói", "Écoute & Oral", "Listen & Speak"), tuKhoa: ["chép chính tả phát âm dictée prononciation"] },
  { den: "/etudiant/bo-the", ten: "Flashcard", tuKhoa: ["thẻ ghi nhớ cartes"] },
  { den: "/etudiant/bo-the?tab=dau", ten: tr("Thách đấu", "Duels", "Duels"), tuKhoa: ["bạn bè"] },
  { den: "/etudiant/on-hom-nay", ten: tr("Ôn hôm nay", "Révisions du jour", "Today's review") },
  { den: "/etudiant/resultats", ten: tr("Kết quả thi", "Résultats d'examen", "Exam results"), tuKhoa: ["điểm thi thử notes"] },
];

function dungMuc(kho, gv, t) {
  const ra = [];
  const coSan = new Set();
  for (const m of navFor(gv ? "admin" : "eleve")) { coSan.add(m.to); ra.push({ loai: "trang", id: m.to, den: m.to, ten: t(m.labelKey), tuKhoa: GOI_KHAC[m.to],
    tenPhu: m.nhom === "thi" ? tr("Thi thử", "Examen blanc", "Mock exam") : "" }); }
  if (!gv) for (const m of TRANG_THEM()) if (!coSan.has(m.den)) ra.push({ loai: "trang", id: m.den, ...m });
  if (!kho) return ra;

  for (const b of kho.np?.TAT_CA ?? []) ra.push({ loai: "bai_hoc", hinh: "np", id: b.ma, den: `/${gv ? "admin" : "etudiant"}/ngu-phap/${b.ma}`,
    ten: tr(b.ten, b.tenFr, b.tenFr), tenPhu: tr(b.tenFr, b.ten, b.ten), cap: b.cap, tuKhoa: [...(b.tuKhoa ?? []), tenKyNang("Grammaire"), "grammaire"] });
  for (const c of kho.tv?.CHU_DE_TU_VUNG ?? []) ra.push({ loai: "bai_hoc", hinh: "tv", id: c.ma, den: `/etudiant/tu-vung/${c.ma}`,
    ten: tr(c.ten, c.tenFr, c.tenFr), tenPhu: tr(c.tenFr, c.ten, c.ten), cap: c.cap, tuKhoa: [tenKyNang("Vocabulaire"), "vocabulaire"], noiDung: c.tu });
  for (const g of kho.tro?.TRO_CHOI() ?? []) ra.push({ loai: "tro", id: g.ma, den: `/etudiant/tro-choi/${g.ma}`, ten: g.ten,
    tenPhu: kho.tro.MO_THE_TROI[g.ma] ? tr(...kho.tro.MO_THE_TROI[g.ma]) : "", tuKhoa: [tr("trò chơi", "jeux", "games")] });

  for (const e of kho.bai ?? []) {
    if (!e.title) continue;
    const kn = (e.skills ?? [])[0];
    const nho2 = kho.cay && kho.cay.kyNhoCuaBai(e);
    const kyNho = nho2 && kho.cay.timKyNho(nho2)?.kn;
    ra.push({ loai: "bai", hinh: kn, id: e.id, ten: e.title, cap: tenCap(e.level), giao: e.store === "assignment", tru: e.gt ? 5 : 0,
      tenPhu: [kn && tenKyNang(kn), e.gt ? tr("Giáo trình", "Parcours", "Course") : kyNho && tr(kyNho.vi, kyNho.fr, kyNho.en)].filter(Boolean).join(" · "),
      tuKhoa: e.skills ?? [] });
  }
  return ra;
}

/* `mo`: người dùng đã chạm vào ô chưa (chưa chạm thì không tải gì). */
export function useMucTim({ mo, bat, gv, t }) {
  const [kho, setKho] = useState(null);
  useEffect(() => {
    if (!mo || !bat) return undefined;
    let con = true;
    napKho(gv).then((k) => { if (con) setKho(k); });
    return () => { con = false; };
  }, [mo, bat, gv]);
  const lang = tr("vi", "fr", "en");   // tên mục dịch lúc dựng nên phải dựng lại khi đổi ngôn ngữ
  const muc = useMemo(() => (bat ? dungMuc(kho, gv, t) : []), [kho, gv, t, bat, lang]);
  return { muc, dangTai: bat && mo && !kho, hong: !!kho && !kho.bai };
}

/* Học sinh, chỉ cho giáo viên. Chờ 250 ms sau phím cuối; BỎ kết quả của lượt cũ nếu đã gõ tiếp, vì mạng
   trả về không theo thứ tự gửi. Kết quả mang `tu` để màn hình không vẽ nhầm kết quả của từ trước. */
const RONG = { tu: "", ds: [], loi: false };
export function useTimHocSinh(query, bat) {
  const [kq, setKq] = useState(RONG);
  const tu = (query || "").trim();
  const chay = bat && tu.length >= 2;
  useEffect(() => {
    if (!chay) { setKq(RONG); return undefined; }
    let con = true;
    const hen = setTimeout(async () => {
      const { data, error } = await supabase.rpc("global_search", { search_term: tu });
      if (con) setKq({ tu, loi: !!error, ds: (data?.students ?? []).map((s) => ({ loai: "hs", id: s.id, ten: s.name, tenPhu: s.email })) });
    }, 250);
    return () => { con = false; clearTimeout(hen); };
  }, [tu, chay]);
  return { ds: chay ? kq.ds : [], loi: chay && kq.loi, dangTai: chay && kq.tu !== tu };
}
