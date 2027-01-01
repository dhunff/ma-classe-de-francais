import { THE_CD1 } from "../content/giaoTrinh/a1/the/theCd1.js";
import { THE_RIENG } from "../content/giaoTrinh/a1/the/theRieng.js";
import { locKhoiTheoBan } from "./locBan.js";

/* Thẻ ghi nhớ của Giáo trình A1 (01/01/2027). Phần THUẦN; đọc, ghi ở soTu.js.
 *
 * Chữ trên thẻ lấy từ bài học; lịch ôn nằm ở `so_tu` (exercise_id = maBoThe). Dòng so_tu chỉ được tạo khi học sinh
 * CHẤM thẻ đó lần đầu: mở bộ ra xem không đổ cả trăm từ vào « Ôn hôm nay » và « Thẻ của tôi ». */
export const maBoThe = (maCd) => `gt-the:${maCd}`;
/* Thẻ chưa học đưa ra mỗi lần mở; thẻ đến hạn thì luôn ra đủ. */
export const THE_MOI_MOI_LAN = 15;

const GIONG = { m: "giống đực", f: "giống cái", "m pl": "giống đực, số nhiều", "f pl": "giống cái, số nhiều" };
/* « l'hôpital (m) » → chữ sạch + giống chuyển sang mặt nghĩa. Hàng gộp nhiều từ trả null: phải soạn ở theRieng.js. */
export function tachO(o) {
  const m = /^(.*?)\s*\((m|f|m pl|f pl)\)$/.exec(o.trim());
  const tu = (m ? m[1] : o).trim();
  return /[/(),;:=•+…[\]]|\.\.\./.test(tu) ? null : { tu, giong: m ? GIONG[m[2]] : null };
}

/* Các cặp cột (tiếng Pháp, nghĩa, ví dụ) của một bảng từ vựng; bảng khuôn khác trả []. */
export function capCot(cot) {
  return cot.flatMap((c, j) => (/^(Từ|Tiếng Pháp|Câu)$/.test(c) && cot[j + 1] === "Nghĩa" ? [[j, j + 1, cot[j + 2] === "Ví dụ" ? j + 2 : -1]] : []));
}
function theTuBang(khoi) {
  return khoi.filter((k) => k.loai === "bang").flatMap((k) => capCot(k.cot).flatMap(([a, b, v]) => k.hang.flatMap((h) => {
    const t = h[a] && h[b] ? tachO(h[a]) : null;
    return t ? [[t.tu, h[b] + (t.giong ? ` (${t.giong})` : ""), v < 0 ? "" : h[v] || ""]] : [];
  })));
}
function theCuaBai(bai, doiTuong) {
  if (!/^a1-cd\d-tv-/.test(bai.ma)) return [];
  if (THE_CD1[bai.ma] || bai.ma.startsWith("a1-cd1-")) return THE_CD1[bai.ma] ?? [];
  const r = THE_RIENG[bai.ma] ?? [], rieng = Array.isArray(r) ? r : [...(r.chung ?? []), ...(r[doiTuong] ?? [])];
  return [...theTuBang(locKhoiTheoBan(bai.khoi.filter((k) => !k.doiTuong || k.doiTuong === doiTuong), doiTuong).khoi), ...rieng];
}

/* Thẻ của các bài từ vựng đã học xong (`dsBai`: bài của khung giáo trình), theo thứ tự bài. Một từ ở hai bài chỉ ra một thẻ. */
export function theCuaChuDe(dsBai, doiTuong) {
  const co = new Set();
  return dsBai.flatMap((b) => theCuaBai(b, doiTuong)).filter(([tu]) => !co.has(tu) && co.add(tu))
    .map(([tu, nghia, viDu = ""]) => ({ tu, nghia, viDu }));
}

/* Ghép với dòng đã lưu thành thẻ khuôn LuyenBoThe. `id` null = chưa từng chấm. */
export function ghepLich(ds, dong, homNay) {
  const cu = new Map(dong.map((d) => [d.tu, d]));
  let moi = 0;
  return ds.flatMap(({ tu, nghia, viDu }) => {
    const d = cu.get(tu);
    if (!d && ++moi > THE_MOI_MOI_LAN) return [];
    return [{ card_id: `gt:${tu}`, id: d?.id ?? null, matTruoc: tu, matSau: nghia, nghia, viDu: viDu || "",
      due_at: d?.due_at ?? homNay, interval_days: d?.interval_days ?? 1, ease: d?.ease ?? 2.5, reps: d?.reps ?? 0, lapses: d?.lapses ?? 0 }];
  });
}
