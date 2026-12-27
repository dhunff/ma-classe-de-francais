/* Thẻ chia sẻ thành tích (27/12): NỘI DUNG của thẻ. JS thuần, check:thechiase chạy bằng node. Vẽ ở veTheChiaSe.js.
 *
 * Mọi con số lấy từ kết quả thật truyền vào, theo đúng luật ở ketQuaThi.js và examPaper.js: không tính lại kiểu khác.
 * KHÔNG đưa huy hiệu Liêm chính hay bất kỳ dữ liệu giám sát nào lên thẻ (chủ dự án). Chưa đạt thì khích lệ, không ghi trượt.
 *
 * `the` nhận một trong bốn dạng:
 *   { variant: "delf_full",    de, level, ngay?, sections: [{ code, score, points }] }     score null = chờ chấm
 *   { variant: "tcf_exam",     de, level: "TCF" | "TCF_TP", ngay?, sections }
 *   { variant: "single_skill", de?, level, code, score, points, trich?, chiSo?: [{ ten, diem, toiDa }], ngay? }
 *   { variant: "milestone",    kieu: "chuoi", so, tuan?: [7 ô T2 đến CN, true là có học], tong?, ngay? }
 *   { variant: "milestone",    kieu: "khung", ma, tong? }  hoặc  { variant: "milestone", kieu: "cap", tong }
 * `nguoi`: { ten, username, avatar, khung, danhHieu, tong }. `tr` truyền vào vì i18n.jsx không nạp được bằng node. */
import { MOI_BAN, linkMoiBan, tenNguoiMoi } from "./moiBan.js";
import { bacTu, laTcf, nhanKyThi, tomTatTcf } from "./ketQuaThi.js";
import { capTcfTP, nclcTCF } from "./tcfCanada.js";
import { capBacXp, tenCapBac, tenDanhHieu } from "./tiemQua.js";
import { verdict } from "../screens/exam/examPaper.js";

export const TI_LE = { story: [1080, 1920], post: [1080, 1350] };
export const CHU_DE = ["royal", "lumiere", "or"];

const TEN_PHAP = { CO: "Compréhension orale", CE: "Compréhension écrite", MS: "Structures de la langue", PE: "Production écrite", PO: "Production orale" };
const tenPhap = (code, level) => (laTcf(level) ? TEN_PHAP[code].replace("Production", "Expression") : TEN_PHAP[code]);
const tenKy = (code, tr) => ({
  CO: tr("Nghe hiểu", "Écoute", "Listening"), CE: tr("Đọc hiểu", "Lecture", "Reading"), MS: tr("Cấu trúc", "Structures", "Grammar"),
  PE: tr("Viết", "Écrit", "Writing"), PO: tr("Nói", "Oral", "Speaking"),
})[code];
const maKy = (code, level) => (laTcf(level) && code === "PE" ? "EE" : laTcf(level) && code === "PO" ? "EO" : code);

/* 76.5 → « 76,5 » (Việt, Pháp) hoặc « 76.5 » (Anh). */
const soDiem = (n, tr) => { const s = String(Math.round(Number(n) * 10) / 10); return tr(s.replace(".", ","), s.replace(".", ","), s); };
const nhom = (n, tr) => { const s = String(Math.round(Number(n) || 0)); return s.replace(/\B(?=(\d{3})+$)/g, tr(".", "\u202f", ",")); };

/* Lời AI: bỏ mã sticker, thẻ HTML, dấu ngoặc bọc ngoài; dài quá thì cắt ở ranh giới từ. */
export function gonTrich(s, toiDa = 150) {
  const x = String(s ?? "").replace(/\[leon:[^\]]*\]/g, " ").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim().replace(/^[«“"\s]+|[»”"\s]+$/g, "");
  if (x.length <= toiDa) return x;
  const cat = x.slice(0, toiDa), i = cat.lastIndexOf(" ");
  return `${cat.slice(0, i > toiDa * 0.6 ? i : toiDa).replace(/[\s,;:.]+$/, "")}…`;
}

/* ── Từ kết quả sang `the` ── Chưa có điểm nào trên 0, hoặc bài không lưu được, thì trả null: không có nút khoe.
 * Chỉ chép mã, điểm, thang của từng phần: mọi thứ khác của lượt thi (kể cả chế độ thi) dừng lại ở đây. */
export function theTuLuotThi({ title, level, at, sections }) {
  const phan = (sections ?? []).filter((x) => TEN_PHAP[x.code] && !x.khongCham && Number(x.points) > 0)
    .map((x) => ({ code: x.code, score: x.score == null ? null : Number(x.score), points: laTcf(level) ? (["PE", "PO"].includes(x.code) ? 20 : 699) : Number(x.points) }));
  if (!level || !phan.some((x) => x.score > 0) || (sections ?? []).some((x) => x.luuDuoc === false)) return null;
  const chung = { de: title || undefined, level, ngay: at || undefined };
  return phan.length === 1 ? { variant: "single_skill", ...chung, ...phan[0] } : { variant: laTcf(level) ? "tcf_exam" : "delf_full", ...chung, sections: phan };
}
/* Một phiếu chấm Viết / Nói. Lời AI chỉ lên thẻ khi bài từ nửa thang điểm: dưới đó lời nhận xét toàn chỗ cần sửa. */
export function theTuPhieu({ code, level, de, diem, thang, loi, chiSo, at }) {
  const d = diem == null ? null : Number(diem);
  if (!level || !TEN_PHAP[code] || !(d > 0) || !(Number(thang) > 0)) return null;
  return { variant: "single_skill", de: de || undefined, level, code, score: d, points: Number(thang), ngay: at || undefined, trich: d / thang >= 0.5 ? loi || undefined : undefined, chiSo };
}

const khich = (tr) => ({ tot: false, chu: tr("Đang bứt phá tới mục tiêu", "En route vers l'objectif", "Closing in on the goal") });
const cho = (tr) => ({ tot: false, cho: true, chu: tr("Đã nộp bài, đang chờ chấm", "Copie rendue, note en attente", "Submitted, awaiting marks") });

function oKy(x, level, tr, phu = null) {
  const co = x.score != null, thang = Number(x.points) || (laTcf(level) ? (["PE", "PO"].includes(x.code) ? 20 : 699) : 25);
  return {
    code: x.code, ten: `${tenKy(x.code, tr)} (${maKy(x.code, level)})`, thang,
    so: co ? soDiem(x.score, tr) : null, chu: co ? null : tr("Chờ chấm", "En attente", "Pending"),
    tiLe: co ? Math.max(0, Math.min(1, Number(x.score) / thang)) : 0, phu,
  };
}

function delf(the, tr) {
  const ky = nhanKyThi(the.level), phan = (the.sections ?? []).filter((x) => TEN_PHAP[x.code] && Number(x.points ?? 25) > 0);
  const v = verdict(phan);
  /* Bỏ phần Nói vẫn kết luận trên 75 điểm như trang kết quả; ít kỹ năng hơn thế thì không nói « đạt chuẩn » cả kỳ thi. */
  const pill = v.passed === true
    ? { tot: true, chu: v.toiDa >= 75 ? tr(`Đạt chuẩn ${ky}`, `Niveau ${ky} atteint`, `${ky} standard reached`) : tr("Đạt ngưỡng các phần đã thi", "Seuil atteint aux épreuves passées", "Pass mark reached") }
    : v.passed === false ? khich(tr) : cho(tr);
  return {
    nhan: `${tr("Kết quả thi thử", "Examen blanc", "Mock exam")} · ${ky}`, tieuDe: the.de,
    lon: v.maxScored > 0 ? soDiem(v.total, tr) : null, duoi: v.maxScored > 0 ? `/ ${v.maxScored}` : null, pill,
    dau: { giua: String(the.level).toUpperCase(), vong: "Examen blanc" },
    ky: phan.map((x) => oKy(x, the.level, tr)), vinhDanh: v.passed === true,
  };
}

function tcf(the, tr) {
  const ky = nhanKyThi(the.level), phan = (the.sections ?? []).filter((x) => TEN_PHAP[x.code]);
  const t = tomTatTcf(phan, the.level), phuCua = Object.fromEntries(t.ky.map((k) => [k.code, k.muc]));
  const chung = {
    nhan: `${tr("Kết quả thi thử", "Examen blanc", "Mock exam")} · ${ky}`, tieuDe: the.de,
    ky: phan.map((x) => oKy(x, the.level, tr, phuCua[x.code] ? (t.loai === "ca" ? `NCLC ${phuCua[x.code]}` : phuCua[x.code]) : null)),
  };
  if (t.loai === "tp") {
    const cap = t.cap || null;
    return {
      ...chung, lon: cap ?? (t.diemChung != null ? String(t.diemChung) : null), duoi: cap ? null : t.diemChung != null ? "/ 699" : null,
      phu: cap ? tr(`Điểm trung bình ${t.diemChung} / 699`, `Moyenne ${t.diemChung} / 699`, `Average ${t.diemChung} / 699`) : null,
      pill: t.diemChung == null ? cho(tr) : bacTu(cap, "B2") ? { tot: true, chu: tr(`Trình độ ${cap}`, `Niveau ${cap}`, `Level ${cap}`) } : khich(tr),
      dau: { giua: "TCF", vong: "Examen blanc" }, vinhDanh: bacTu(cap, "B2"),
    };
  }
  /* Mức chung = mức THẤP NHẤT trong các kỹ năng, như trang kết quả. Dưới NCLC 4 IRCC không quy đổi: hiện điểm cao nhất. */
  const n = t.nclcChung, du = ["CO", "CE", "PE", "PO"].every((c) => t.ky.some((k) => k.code === c && k.diem != null));
  const cao = t.ky.filter((k) => k.diem != null).sort((a, b) => b.diem / b.thang - a.diem / a.thang)[0];
  return {
    ...chung,
    lon: n ? `NCLC ${n}` : cao ? soDiem(cao.diem, tr) : null, duoi: n ? null : cao ? `/ ${cao.thang}` : null,
    phu: n ? (du ? tr("Đủ cả bốn kỹ năng", "Aux quatre épreuves", "Across all four skills") : tr("Trên các kỹ năng đã có điểm", "Sur les épreuves notées", "On the skills marked so far"))
      : cao ? tr(`Điểm cao nhất: ${tenKy(cao.code, tr)}`, `Meilleure note : ${tenKy(cao.code, tr)}`, `Best score: ${tenKy(cao.code, tr)}`) : null,
    pill: !cao ? cho(tr) : n >= 7 && du ? { tot: true, chu: tr(`Đạt mốc NCLC ${n} / CLB ${n}`, `Niveau NCLC ${n} atteint`, `CLB ${n} reached`) } : n >= 7 ? { tot: true, chu: `NCLC ${n} / CLB ${n}` } : khich(tr),
    dau: { giua: "TCF", vong: "Examen blanc" }, vinhDanh: n >= 7,
  };
}

function motKyNang(the, tr) {
  const { level, code } = the, co = the.score != null, thang = Number(the.points) || 25;
  const muc = !co || !laTcf(level) ? null : String(level).toUpperCase() === "TCF_TP" ? capTcfTP(code, the.score) : nclcTCF(code, the.score);
  const nclc = typeof muc === "number", chuMuc = muc ? (nclc ? `NCLC ${muc}` : muc) : null, diem = co ? soDiem(the.score, tr) : null;
  const dat = !co ? null : muc != null ? (nclc ? muc >= 7 : bacTu(muc, "B2")) : the.score / thang >= 0.5;
  const ten = `${tenPhap(code, level)} ${laTcf(level) ? nhanKyThi(level).replace(/ \(.*/, "") : String(level).toUpperCase()}`;
  return {
    nhan: `${tr("Luyện chuyên sâu", "Entraînement ciblé", "Focused practice")} · ${ten}`, tieuDe: the.de,
    lon: chuMuc ?? diem, duoi: chuMuc || !co ? null : `/ ${thang}`, phu: chuMuc ? `${diem} / ${thang}` : null,
    pill: !co ? cho(tr) : dat ? { tot: true, chu: muc != null ? tr(`Đạt mức ${chuMuc}`, `Niveau ${chuMuc} atteint`, `${chuMuc} reached`) : tr("Vượt ngưỡng đạt", "Au-dessus du seuil", "Above the pass mark") } : khich(tr),
    dau: { icon: code, vong: tenPhap(code, level) }, tiLe: co ? Math.max(0, Math.min(1, the.score / thang)) : 0,
    chiSo: (the.chiSo ?? []).filter((c) => c?.ten && Number(c.toiDa) > 0 && c.diem != null).slice(0, 4)
      .map((c) => ({ ten: c.ten, so: soDiem(c.diem, tr), thang: Number(c.toiDa), tiLe: Math.max(0, Math.min(1, c.diem / c.toiDa)) })),
    trich: gonTrich(the.trich) || null, vinhDanh: laTcf(level) && dat === true,
  };
}

function moc(the, nguoi, tr) {
  const tong = the.tong ?? nguoi.tong, dongXp = tong != null ? tr(`${nhom(tong, tr)} XP tích luỹ`, `${nhom(tong, tr)} XP cumulés`, `${nhom(tong, tr)} XP earned`) : null;
  if (the.kieu === "khung") return { kieu: "khung", ma: the.ma, nhan: tr("Khung ảnh mới", "Nouveau cadre", "New frame"), lon: tenDanhHieu(the.ma), xp: dongXp, vinhDanh: false };
  if (the.kieu === "cap") return { kieu: "cap", nhan: tr("Lên cấp XP trên FRACILE", "Nouveau rang XP sur FRACILE", "New XP rank on FRACILE"), lon: tenCapBac(capBacXp(tong)).replace(/^\S+ /, ""), xp: dongXp, vinhDanh: false };
  const so = Number(the.so) || 0;
  return {
    kieu: "chuoi", so, nhan: tr("Chuỗi ngày học", "Série de jours", "Study streak"),
    lon: tr(`${so} ngày liên tiếp học tiếng Pháp`, so > 1 ? `${so} jours de français d'affilée` : "1er jour de français", so > 1 ? `${so} days of French in a row` : "Day 1 of French"), xp: dongXp,
    tuan: Array.isArray(the.tuan) && the.tuan.length === 7 ? the.tuan.map((x, i) => ({ co: !!x, ten: [tr("T2", "L", "M"), tr("T3", "M", "T"), tr("T4", "M", "W"), tr("T5", "J", "T"), tr("T6", "V", "F"), tr("T7", "S", "S"), tr("CN", "D", "S")][i] })) : null,
    vinhDanh: false,
  };
}

const LEON = { tot: "yeah", chua: "hoc", moc: "phap" };

export function noiDungThe(the, nguoi, tr) {
  const n = nguoi ?? {}, username = tenNguoiMoi(n.username);
  const tam = the.variant === "milestone" ? moc(the, n, tr) : the.variant === "tcf_exam" ? tcf(the, tr) : the.variant === "single_skill" ? motKyNang(the, tr) : delf(the, tr);
  const ngay = new Date(the.ngay ?? Date.now());
  const hai = (x) => String(x).padStart(2, "0");
  const KY = "DELF\u00a0·\u00a0DALF\u00a0·\u00a0TCF"; // dính liền, không để « · » treo cuối dòng
  return {
    ...tam, variant: the.variant,
    ngay: Number.isNaN(+ngay) ? "" : `${hai(ngay.getDate())}/${hai(ngay.getMonth() + 1)}/${ngay.getFullYear()}`,
    ten: String(n.ten ?? "").trim() || (username ? `@${username}` : tr("Học viên FRACILE", "Élève FRACILE", "FRACILE learner")),
    danhHieu: tenDanhHieu(n.danhHieu) || null, maDanhHieu: n.danhHieu ?? null, khung: n.khung ?? null, avatar: n.avatar ?? null,
    cap: n.tong != null ? tr(`Cấp XP: ${tenCapBac(capBacXp(n.tong))}`, `Rang XP : ${tenCapBac(capBacXp(n.tong))}`, `XP rank: ${tenCapBac(capBacXp(n.tong))}`) : null,
    leon: the.variant === "milestone" ? LEON.moc : tam.pill?.tot ? LEON.tot : LEON.chua,
    goiY: tam.vinhDanh ? "or" : null,
    loiMoi: tr(`Luyện thi ${KY} cùng Giám khảo AI`, `${KY} avec un examinateur IA`, `${KY} with an AI examiner`),
    link: username ? linkMoiBan(username) : "https://www.fracile.vn",
    linkGon: username ? `fracile.vn/r/${username}` : "fracile.vn",
    /* Quà chỉ về sau bài đầu tiên làm nghiêm túc (336), nên thẻ không viết « quét là nhận ngay ». */
    qua: username ? tr(`Quét mã, xong bài đầu tiên nhận +${MOI_BAN.ngayVip} ngày VIP`, `Scannez : +${MOI_BAN.ngayVip} jours VIP dès le 1er exercice`, `Scan: +${MOI_BAN.ngayVip} VIP days after your first exercise`)
      : tr("Quét mã để học thử miễn phí", "Scannez pour essayer gratuitement", "Scan to try it for free"),
  };
}

/* Lời dán kèm bài đăng. */
export function loiMoiKem(nd, tr) {
  const co = nd.link.includes("/r/");
  return co
    ? tr(`Mình đang luyện tiếng Pháp trên FRACILE. Đăng ký qua link này, làm xong bài đầu tiên là bạn được +${MOI_BAN.ngayVip} ngày VIP nhé: ${nd.link}`,
      `Je m'entraîne en français sur FRACILE. Inscrivez-vous avec ce lien : dès votre premier exercice terminé, un cadeau de +${MOI_BAN.ngayVip} jours VIP vous attend : ${nd.link}`,
      `I'm practising French on FRACILE. Sign up with this link and get +${MOI_BAN.ngayVip} VIP days after your first exercise: ${nd.link}`)
    : tr(`Mình đang luyện tiếng Pháp trên FRACILE: ${nd.link}`, `Je m'entraîne en français sur FRACILE : ${nd.link}`, `I'm practising French on FRACILE: ${nd.link}`);
}

export const tenTepThe = (the, tiLe) => `fracile-${the.variant === "milestone" ? the.kieu : String(the.level ?? "").toLowerCase().replace("_", "-")}-${tiLe === "story" ? "9x16" : "4x5"}.png`;
