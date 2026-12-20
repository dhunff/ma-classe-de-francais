/* Lọc nội dung giáo trình theo bản (TP = tout public, JR = Junior), file prompt Phần 7 (20/12).
 * Khối có `doiTuong` đã lọc ở TrangBai; đây là lớp sâu hơn, BÊN TRONG một khối dùng chung:
 *  · dòng bảng / mục danh sách mang « [TP] » hay « [JR] » của bản kia thì bỏ, của bản mình thì gỡ nhãn;
 *  · đoạn HTML: phần tử mở đầu bằng nhãn (có thể bọc <strong>) mở một NHÁNH, các phần tử sau thuộc nhánh
 *    đó cho tới nhãn khác hoặc tiêu đề <h…>; nhánh của bản kia bị bỏ;
 *  · cụm « A / [JR] B » (có hoặc không « [TP] » trước A) trong cùng một phần tử: giữ vế của bản mình.
 * Hàm thuần, không đụng dữ liệu gốc. `daLoc` cho biết có gì bị bỏ, để giao diện hiện nút xem cả hai bản. */

const KHAC = { TP: "JR", JR: "TP" };
const nhan = (dt) => new RegExp(`\\s*(?:<strong>)?\\[${dt}\\](?:</strong>)?\\s*`, "g");
const coNhan = (s, dt) => typeof s === "string" && s.includes(`[${dt}]`);

function tachCum(s, dt) {
  // « [TP] a / [JR] b » hoặc « a / [JR] b »: tách theo « / [JR] ».
  return s.replace(/(\[TP\]\s*)?([^<>/]*?)\s*\/\s*\[JR\]\s*([^<>/]*?)(?=\s*(?:\(|<|$))/g,
    (m, _tp, a, b) => (dt === "TP" ? a : b));
}

export function locChu(s, dt) {
  if (typeof s !== "string" || (!s.includes("[TP]") && !s.includes("[JR]"))) return s;
  return tachCum(s, dt).replace(nhan(dt), " ").replace(/^\s+|\s+$/g, "").replace(/\s{2,}/g, " ");
}

export function locHtml(html, dt) {
  if (typeof html !== "string" || (!html.includes("[TP]") && !html.includes("[JR]"))) return { html, daLoc: false };
  const phan = html.match(/<(h\d|p|ul|ol|table|div|blockquote)\b[^>]*>[\s\S]*?<\/\1>|[^<]+|<[^>]+>/g) || [html];
  let nhanh = null, daLoc = false;
  const ra = [];
  for (const x of phan) {
    if (/^<h\d/.test(x)) nhanh = null;
    const dau = x.replace(/^<[^>]+>\s*(?:<strong>)?/, "");
    const mo = /^\[(TP|JR)\]/.exec(dau);
    if (mo) nhanh = mo[1];
    if (nhanh && nhanh !== dt) { daLoc = true; continue; }
    const moi = locChu(x, dt);
    if (moi !== x && coNhan(x, KHAC[dt])) daLoc = true;
    ra.push(moi);
  }
  return { html: ra.join(""), daLoc };
}

const locDs = (ds, dt, co) => ds.filter((d) => {
  const chu = Array.isArray(d) ? d.join(" ") : typeof d === "string" ? d : "";
  if (coNhan(chu, KHAC[dt]) && !coNhan(chu, dt)) { co.daLoc = true; return false; }
  return true;
}).map((d) => (Array.isArray(d) ? d.map((c) => locChu(c, dt)) : locChu(d, dt)));

/* Trả { khoi, daLoc } với khối đã lọc theo bản dt. */
export function locKhoiTheoBan(khoi, dt) {
  if (!dt || !Array.isArray(khoi)) return { khoi, daLoc: false };
  const co = { daLoc: false };
  const ra = khoi.map((k) => {
    if (!k || typeof k !== "object") return k;
    const m = { ...k };
    if (typeof m.html === "string") { const r = locHtml(m.html, dt); m.html = r.html; if (r.daLoc) co.daLoc = true; }
    if (Array.isArray(m.hang)) m.hang = locDs(m.hang, dt, co);
    if (Array.isArray(m.ds)) m.ds = locDs(m.ds, dt, co);
    if (typeof m.tieuDe === "string") m.tieuDe = locChu(m.tieuDe, dt);
    return m;
  });
  return { khoi: ra, daLoc: co.daLoc };
}
