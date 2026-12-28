/* Mục lục nhẹ của Giáo trình A1, A2, B1 (28/12/2026) cho màn giao bài: chỉ tên phần và tên chủ đề, không kéo theo
 * phần đọc (docCdN.js). Không import .jsx: bộ kiểm chạy thẳng bằng Node, nên hàm dịch `dich(vi, fr, en)` do màn
 * hình truyền vào (tr). Tên phải khớp a1/index.js và a2/index.js; check:giaotrinh canh. */
import { MO_GIAO_TRINH_A2, MO_GIAO_TRINH_B1 } from "./phatHanh.js";

/* MO_GIAO_TRINH_A1 nằm trong a1/index.js (nặng), nên A1 ghi thẳng; check:giaotrinh đối chiếu với cờ đó. */
export const capCoGiaoTrinh = () => ["A1", ...(MO_GIAO_TRINH_A2 ? ["A2"] : []), ...(MO_GIAO_TRINH_B1 ? ["B1"] : [])];

const CUOI = {
  kt: { ten: "Bilans d'étape", tenVi: "Kiểm tra giữa chặng" },
  kb: { ten: "Approfondissement", tenVi: "Luyện sâu từng kỹ năng" },
};
export const CHU_DE_GT = {
  A1: {
    p0: { ten: "Découvrir le DELF A1", tenVi: "Làm quen kỳ thi" },
    cd1: { ten: "Se présenter", tenVi: "Giới thiệu bản thân" },
    cd2: { ten: "Famille", tenVi: "Gia đình" },
    cd3: { ten: "Vie quotidienne", tenVi: "Cuộc sống hằng ngày" },
    cd4: { ten: "Nourriture", tenVi: "Ăn uống, mua sắm" },
    cd5: { ten: "Ville", tenVi: "Thành phố và địa điểm" },
    cd6: { ten: "Logement", tenVi: "Nhà ở" },
    cd7: { ten: "Loisirs", tenVi: "Giải trí" },
    cd8: { ten: "Vêtements, santé", tenVi: "Quần áo, sức khoẻ" },
    cd9: { ten: "Projets", tenVi: "Dự định" },
    ...CUOI,
  },
  A2: {
    p0: { ten: "Découvrir le DELF A2", tenVi: "Làm quen với kỳ thi" },
    cd1: { ten: "Portraits et rencontres", tenVi: "Con người và gặp gỡ" },
    cd2: { ten: "Souvenirs", tenVi: "Kỷ niệm" },
    cd3: { ten: "Chez moi et en ville", tenVi: "Nơi ở và thành phố" },
    cd4: { ten: "Cuisine et achats", tenVi: "Nấu ăn và mua sắm" },
    cd5: { ten: "Voyages", tenVi: "Du lịch" },
    cd6: { ten: "Santé et sport", tenVi: "Sức khoẻ và thể thao" },
    cd7: { ten: "Études et travail", tenVi: "Học tập và công việc" },
    cd8: { ten: "Culture et médias", tenVi: "Văn hoá và truyền thông" },
    cd9: { ten: "Planète et projets", tenVi: "Môi trường và dự định" },
    ...CUOI,
  },
  B1: {
    p0: { ten: "Découvrir le DELF B1", tenVi: "Làm quen với kỳ thi" },
    cd1: { ten: "Parcours de vie", tenVi: "Chặng đường đời" },
    cd2: { ten: "Vivre ensemble", tenVi: "Sống cùng nhau" },
    cd3: { ten: "Voyager autrement", tenVi: "Du lịch kiểu khác" },
    cd4: { ten: "Études et travail", tenVi: "Học tập và công việc" },
    cd5: { ten: "Santé et bien-être", tenVi: "Sức khoẻ và cân bằng" },
    cd6: { ten: "Médias et numérique", tenVi: "Truyền thông và công nghệ số" },
    cd7: { ten: "Consommer autrement", tenVi: "Tiêu dùng" },
    cd8: { ten: "Environnement et ville", tenVi: "Môi trường và thành phố" },
    cd9: { ten: "Culture et société", tenVi: "Văn hoá và xã hội" },
    ...CUOI,
  },
};

/* « a2-cd2-tv-tuoi-tho » → « cd2 », « a1-c1-kiem-tra » → « kt »; mã lạ → null. */
export function mucCuaMaBai(maBai) {
  const m = /^(?:a[12]|b1)-(?:(p0|cd[1-9]|kb)-|c[1-3]-(kiem-tra)$)/.exec(maBai ?? "");
  return m ? m[1] ?? "kt" : null;
}
/* Thứ tự học: Phần 0, Chủ đề 1 đến 9, Kiểm tra giữa chặng, Khối B. */
export const thuTuMuc = (muc) => { const i = Object.keys(CHU_DE_GT.A1).indexOf(muc); return i < 0 ? 99 : i; };

const nguyen = (vi) => vi;
export function tenMucGT(cap, muc, dich = nguyen) {
  const x = CHU_DE_GT[cap]?.[muc];
  if (!x) return "";
  if (muc === "kt") return dich(x.tenVi, x.ten, "Stage tests");
  if (muc === "kb") return dich(`Khối B: ${x.tenVi}`, x.ten, "Skill boosters");
  if (muc === "p0") return dich(`Phần 0: ${x.tenVi}`, `Partie 0 : ${x.ten}`, `Part 0: ${x.ten}`);
  const n = muc.slice(2);
  return dich(`Chủ đề ${n}: ${x.tenVi}`, `Thème ${n} : ${x.ten}`, `Topic ${n}: ${x.ten}`);
}
/* Mục cho ô chọn: [« A2:cd2 », nhãn]. Chưa chọn trình độ thì gộp các giáo trình, thêm tiền tố « A2 · ». */
export function dsMucLocGT(cap, dich = nguyen) {
  const co = capCoGiaoTrinh(), rieng = co.includes(cap);
  return (rieng ? [cap] : co).flatMap((c) => Object.keys(CHU_DE_GT[c]).map((m) => [`${c}:${m}`, `${rieng ? "" : `${c} · `}${tenMucGT(c, m, dich)}`]));
}
/* « Giáo trình A2 · Chủ đề 2: Kỷ niệm · [TP] ». Bài dùng chung cho hai bản thì không có nhãn đối tượng. */
export function nhanBaiGT(gt, dich = nguyen) {
  if (!gt) return "";
  return [dich(`Giáo trình ${gt.cap}`, `Parcours ${gt.cap}`, `${gt.cap} course`), tenMucGT(gt.cap, gt.muc ?? mucCuaMaBai(gt.maBai), dich), gt.doiTuong && `[${gt.doiTuong}]`].filter(Boolean).join(" · ");
}

/* ── Trạng thái lọc của kho giao bài: { thi, cap, ky, gt: chỉ bài giáo trình, muc: « A2:cd2 », dt: « TP » | « JR » } ── */
export const LOC_TRONG = { thi: "", cap: "", ky: "", gt: false, muc: "", dt: "" };
const TAT_GT = { gt: false, muc: "", dt: "" };
const hopGT = (l) => (!l.thi || l.thi === "DELF") && (!l.cap || capCoGiaoTrinh().includes(l.cap)) && l.ky !== "DE";
export const hienThanhGT = (l) => hopGT(l) && (l.gt || !!l.cap);
/* Bấm lại nút đang bật là tắt. Lọc nào không thể có bài giáo trình thì lọc giáo trình tự tắt; ngược lại, bật
 * « Theo Giáo trình » thì gỡ các lọc đang chặn nó. Chọn chủ đề hay đối tượng cũng là bật. */
export function doiLoc(l, k, v) {
  if (k === "muc" || k === "dt") return { ...l, gt: true, [k]: v };
  if (k === "gt") {
    if (l.gt) return { ...l, ...TAT_GT };
    return { ...l, gt: true, thi: l.thi === "DELF" ? "DELF" : "", cap: capCoGiaoTrinh().includes(l.cap) ? l.cap : "", ky: l.ky === "DE" ? "" : l.ky };
  }
  const m = { ...l, [k]: l[k] === v ? "" : v };
  if (!hopGT(m)) return { ...m, ...TAT_GT };
  return m.muc && m.cap && !m.muc.startsWith(`${m.cap}:`) ? { ...m, muc: "" } : m;
}
export const khopGT = (gt, l) => !l.gt || (!!gt && (!l.muc || l.muc === `${gt.cap}:${gt.muc}`) && (!l.dt || !gt.doiTuong || gt.doiTuong === l.dt));
