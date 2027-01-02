/* « Luyện thêm », « Luyện nghe » và ảnh thật của Giáo trình A2 (02/01/2027): cùng khung với a1/luyenThem, KHÔNG bắt buộc,
 * để riêng với BAI_TAP_A2. File cdN.js, nghe.js sinh bởi scripts/nhap/gt_a1_luyen_them.mjs --cap=A2. Màn hình đọc qua ../../luyenThem.js. */
import cd1 from "./cd1.js";
import cd2 from "./cd2.js";
import cd3 from "./cd3.js";
import cd4 from "./cd4.js";
import cd5 from "./cd5.js";
import cd6 from "./cd6.js";
import cd7 from "./cd7.js";
import cd8 from "./cd8.js";
import cd9 from "./cd9.js";
import nghe from "./nghe.js";

const CAC_CHU_DE = [cd1, cd2, cd3, cd4, cd5, cd6, cd7, cd8, cd9];
export const LUYEN_THEM_A2 = Object.assign({}, ...CAC_CHU_DE.map((x) => x.bai));
for (const [ma, ds] of Object.entries(nghe.bai)) LUYEN_THEM_A2[ma] = { TP: [...(LUYEN_THEM_A2[ma]?.TP || []), ...ds.TP], JR: [...(LUYEN_THEM_A2[ma]?.JR || []), ...ds.JR] };
export const ANH_LUYEN_THEM_A2 = Object.assign({}, ...CAC_CHU_DE.map((x) => x.anh));
