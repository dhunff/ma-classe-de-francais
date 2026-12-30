/* Bốc thẻ ở bài Nói (Kiểm tra giữa chặng, phần 2): meta.bocThe = { tien, so, chon }. Trong các câu có đề bắt đầu
 * bằng `tien`, mỗi lượt rút ngẫu nhiên `so` câu, như thí sinh rút thẻ. Có `chon: 1` (31/12/2026, A2 Chặng 1) thì
 * thí sinh chọn MỘT trong các đề vừa rút, đề kia ẩn đi. Không có `chon` thì phải nói hết các đề đã rút. */

const laThe = (bt) => (q) => (q.prompt || "").startsWith(bt.tien);

/** Id các đề rút được lượt này, hoặc null khi bài không bốc thẻ (hoặc không đủ đề để bốc). */
export function rutThe(ex, ngau = Math.random) {
  const bt = ex?.bocThe;
  if (!bt?.tien || !bt?.so || !Array.isArray(ex.questions)) return null;
  const the = ex.questions.filter(laThe(bt));
  if (the.length <= bt.so) return null;
  const con = [...the], ra = [];
  while (ra.length < bt.so) ra.push(con.splice(Math.floor(ngau() * con.length), 1)[0].id);
  return ra;
}

/** Bài của lượt này. `chon` là id đề đã chọn: chưa chọn thì các đề đã rút gộp thành MỘT câu mang `chonDe`
 *  (danh sách đề để chọn), nên không đề nào bị đếm là thiếu hai lần. */
export function apBoc(ex, rut, chon = null) {
  if (!rut) return ex;
  const the = ex.questions.filter((q) => rut.includes(q.id));
  let giu = the;
  if (ex.bocThe.chon === 1 && the.length > 1) {
    const da = the.find((q) => q.id === chon);
    giu = [da ?? { ...the[0], chonDe: the }];
  }
  const boc = laThe(ex.bocThe);
  let daChen = false;
  return { ...ex, questions: ex.questions.flatMap((q) => {
    if (!boc(q)) return [q];
    if (daChen) return [];
    daChen = true;
    return giu;
  }) };
}
