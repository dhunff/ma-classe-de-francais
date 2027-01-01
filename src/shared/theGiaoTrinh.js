import { THE_CD1 } from "../content/giaoTrinh/a1/the/theCd1.js";

/* Thẻ ghi nhớ của Giáo trình (01/01/2027, làm thử ở Chủ đề 1 A1). Phần THUẦN; đọc, ghi ở soTu.js.
 *
 * Chữ trên thẻ lấy từ content; lịch ôn nằm ở `so_tu` (exercise_id = maBoThe). Dòng so_tu chỉ được tạo khi học sinh
 * CHẤM thẻ đó lần đầu: mở bộ ra xem không đổ cả trăm từ vào « Ôn hôm nay » và « Thẻ của tôi ». */
const BO_THE = { "a1-cd1": THE_CD1 };
export const maBoThe = (maCd) => `gt-the:${maCd}`;
/* Thẻ chưa học đưa ra mỗi lần mở; thẻ đến hạn thì luôn ra đủ. */
export const THE_MOI_MOI_LAN = 15;

/* Chỉ thẻ của các bài từ vựng đã học xong (`maBai`: mã bài), theo thứ tự bài. Một từ ở hai bài chỉ ra một thẻ. */
export function theCuaChuDe(maCd, maBai) {
  const co = new Set();
  return maBai.flatMap((ma) => BO_THE[maCd]?.[ma] ?? []).filter(([tu]) => !co.has(tu) && co.add(tu))
    .map(([tu, nghia, viDu = ""]) => ({ tu, nghia, viDu }));
}
export const coBoThe = (maCd) => !!BO_THE[maCd];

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
