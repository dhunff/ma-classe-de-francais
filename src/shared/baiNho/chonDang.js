import { chuGhep } from "./phanTichBang.js";

/* Lập một lượt bài nhỏ (10/12, chủ dự án: « chỉ trắc nghiệm thì đơn điệu, khó nhớ »). Hàm THUẦN.
 *
 * Một lượt = 4 đến 5 hoạt động khác dạng, đi từ nhận diện tới tự nhớ ra:
 *   bậc 1 (nhận diện): « noi » nối cặp | « lat » lật thẻ nhanh (lượt chẵn nối, lượt lẻ lật);
 *   bậc 2: « nghe » nghe và chọn, « xep » xếp vào nhóm (bảng có cách phân loại), « dien » điền vào câu
 *          (bảng có câu ví dụ chứa từ); lấy tối đa 2, lượt sau xoay sang cặp khác;
 *   bậc 3 (tự nhớ): « ghep » ghép chữ + « go » gõ lại từ (đảo thứ tự giữa các lượt).
 * Thiếu thì thêm dạng bậc 1 còn lại cho đủ 4. « noiTheo » (nói theo) do BaiNho gắn cuối lượt khi có
 * micro và đã đăng nhập, không nằm trong danh sách này. Dạng nào thiếu dữ liệu thì không xuất hiện.
 *
 * Từ sai ở một dạng được hỏi lại ở cuối lượt bằng dạng KHÁC (`lapHoiLai`); « doc » (đọc tiếng Pháp,
 * chọn nghĩa) dùng để hỏi lại, làm đường lùi khi từ đã sai ở mọi dạng khác, và thế chỗ « nghe » khi máy
 * không có giọng Pháp (`coNghe` false, 02/01/2027). */

export const khoa = (t) => `${t.phap}\u0001${t.nghia}`;
const tronVoi = (a, r) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

export const ghepDuoc = (t) => !!chuGhep(t);
const duoc = {
  noi: () => true, lat: () => true, nghe: () => true, doc: () => true, go: () => true,
  ghep: ghepDuoc, dien: (t) => dienDuoc(t), xep: (t) => !!t.loai,
};
export const dangDuocCho = (dang, t) => (duoc[dang] ? duoc[dang](t) : false);

/* Số mục tối đa mỗi dạng (nối và xếp cần nhìn cả bảng một lúc nên giới hạn 6 thẻ mỗi bên). */
const TOI_DA = { noi: 6, lat: 8, xep: 6, nghe: 4, doc: 4, dien: 3, ghep: 3, go: 3 };

/* Thẻ cho « Xếp vào nhóm » khi bảng có hai cột tiếng Pháp: mỗi từ thành một thẻ, là ô của một trong
   hai cột (ngẫu nhiên), ô đích là tên cột. Giữ phap/nghia gốc để khoa() trỏ đúng từ. */
function theHaiCot(ds, xep, r) {
  return ds.map((t) => (r() < 0.5 ? { ...t, loai: xep.o[0], the: t.phap } : { ...t, loai: xep.o[1], the: t.nghia }));
}

export function lapLuot(nhom, { xep = null, lan = 0, rand = Math.random, coNghe = true } = {}) {
  const r = rand;
  const coXepHaiCot = xep?.kieu === "haiCot" && nhom.length >= 3;
  const dsXep = coXepHaiCot ? nhom : nhom.filter((t) => t.loai);
  const coXep = dsXep.length >= 3 && (coXepHaiCot || new Set(dsXep.map((t) => t.loai)).size >= 2);
  const coDien = nhom.some(dienDuoc);
  const coGhep = nhom.some(ghepDuoc);

  const bac1 = lan % 2 === 0 ? ["noi", "lat"] : ["lat", "noi"];
  const bac2Co = [coNghe ? "nghe" : "doc", coXep && "xep", coDien && "dien"].filter(Boolean);
  // Lượt sau xoay sang cặp khác (ba dạng thì có ba cặp), rồi xáo thứ tự trong cặp.
  let bac2 = bac2Co;
  if (bac2Co.length === 3) bac2 = [[0, 1], [1, 2], [0, 2]][lan % 3].map((i) => bac2Co[i]);
  bac2 = tronVoi(bac2, r).slice(0, 2);
  const bac3 = (coGhep ? ["ghep", "go"] : ["go"]);
  if (lan % 2 === 1) bac3.reverse();

  const dang = [bac1[0], ...bac2, ...bac3];
  if (dang.length < 4) dang.unshift(bac1[1]);

  /* Chia từ cho từng hoạt động: luôn lấy từ được hỏi ít nhất (hoà thì ngẫu nhiên), để mỗi từ đều
     qua được một dạng bậc 2 hoặc bậc 3. */
  const dem = new Map(nhom.map((t) => [khoa(t), 0]));
  const chon = (ds, n) => {
    const xep2 = tronVoi(ds, r).sort((a, b) => dem.get(khoa(a)) - dem.get(khoa(b)));
    const lay = xep2.slice(0, n);
    lay.forEach((t) => dem.set(khoa(t), dem.get(khoa(t)) + 1));
    return lay;
  };
  return dang.map((d) => {
    if (d === "xep") {
      const ds = chon(dsXep, TOI_DA.xep);
      return { dang: d, tu: coXepHaiCot ? theHaiCot(ds, xep, r) : ds, o: xep.o };
    }
    return { dang: d, tu: chon(nhom.filter((t) => dangDuocCho(d, t)), TOI_DA[d]) };
  });
}

/* Hỏi lại cuối lượt. `sai` = Map khoa → { t, dang: Set }. Mỗi từ một dạng chưa sai ở đó, gom theo dạng. */
const DANG_HOI_LAI = ["ghep", "go", "nghe", "dien", "doc"];
export function lapHoiLai(sai, { rand = Math.random, coNghe = true } = {}) {
  const theoDang = new Map();
  for (const { t, dang } of sai.values()) {
    const ung = DANG_HOI_LAI.filter((d) => !dang.has(d) && (d !== "nghe" || coNghe) && dangDuocCho(d, t));
    // Ưu tiên dạng tự nhớ (ghép, gõ) rồi mới tới dạng chọn; trong cùng bậc thì ngẫu nhiên.
    const tuNho = tronVoi(ung.filter((d) => d === "ghep" || d === "go"), rand);
    const d = tuNho[0] || tronVoi(ung, rand)[0] || "doc";
    if (!theoDang.has(d)) theoDang.set(d, []);
    theoDang.get(d).push(t);
  }
  return [...theoDang].map(([dang, tu]) => ({ dang, tu, hoiLai: true }));
}

/* Phương án nhiễu: từ khác trong nhóm trước, thiếu thì lấy cả bảng; không trùng chữ hiển thị. */
export function nhieu(t, nhom, tatCa, hien, n = 3, rand = Math.random) {
  const da = new Set([hien(t)]);
  const ra = [];
  for (const ds of [tronVoi(nhom, rand), tronVoi(tatCa, rand)]) {
    for (const x of ds) {
      if (ra.length >= n) break;
      const h = hien(x);
      if (!h || da.has(h)) continue;
      da.add(h); ra.push(x);
    }
  }
  return ra;
}
export const tron = (a) => tronVoi(a, Math.random);

/* Câu điền chỉ dùng khi phần còn lại của câu có ít nhất 3 từ (11/12, chủ dự án): « ___, madame ! » thì từ chào nào cũng đúng.
   Đã qua lọc vẫn hiện nghĩa tiếng Việt làm gợi ý trong DienCau, để mọi câu chỉ có một đáp án. */
export const dienDuoc = (t) => !!t.viDu && `${t.viDu.truoc} ${t.viDu.sau}`.split(/[\s'’]+/).filter((w) => /\p{L}/u.test(w)).length >= 3;
