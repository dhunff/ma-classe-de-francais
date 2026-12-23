/* Luật của ô tìm kiếm ở thanh trên (23/12), hàm THUẦN, chạy được bằng node (check:nav).
 *
 * Bản cũ để máy chủ tìm trong cả ĐỀ BÀI rồi xếp theo bảng chữ cái: gõ « re » ra « À la boulangerie » vì đề có
 * chữ « répondez ». Nguyên tắc nay: kết quả nào hiện ra thì chỗ khớp phải NHÌN THẤY được trên dòng đó.
 *
 * Một mục: { ten, tenPhu?, tuKhoa?: [chữ], cap?, noiDung?: [{ fr, vi }], tru?: điểm trừ }
 *   ten      khớp đầu từ là mạnh nhất; giữa từ chỉ nhận khi gõ từ 3 ký tự
 *   tenPhu   dòng chữ nhỏ đang hiện (kỹ năng); tuKhoa là tên gọi khác. Cả hai cần từ 3 ký tự
 *   cap      trình độ, phải gõ đúng hẳn (« b1 »)
 *   noiDung  từ vựng bên trong chủ đề, so cả cụm; trúng thì trả kèm `trung` để in ra */
const DAU = /[\u0300-\u036f]/g;
const motChu = (c) => c.normalize("NFD").replace(DAU, "").toLowerCase().replace("đ", "d").replace("œ", "oe").replace("æ", "ae").replace(/[’‘ʼ]/, "'");
export const chuanTim = (s) => [...String(s ?? "").normalize("NFC")].map(motChu).join("");
const tach = (s) => chuanTim(s).split(/[^a-z0-9]+/).filter(Boolean);

/* Lệch đúng một ký tự (thừa, thiếu, sai, đảo hai chữ liền nhau). */
export function lechMot(a, b) {
  if (a === b) return true;
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  if (a.length !== b.length) return a.length > b.length ? a.slice(i + 1) === b.slice(i) : a.slice(i) === b.slice(i + 1);
  return a.slice(i + 1) === b.slice(i + 1) || (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2));
}

const dauTu = (ds, k) => ds.some((w) => w.startsWith(k));

/* Bản đã chuẩn hoá của một mục, nhớ lại để mỗi phím gõ không phải làm lại gần nghìn mục. */
const NHO = new WeakMap();
function soan(x) {
  let s = NHO.get(x);
  if (!s) {
    s = { ten: tach(x.ten), phu: tach([x.tenPhu, ...(x.tuKhoa ?? [])].filter(Boolean).join(" ")), cap: chuanTim(x.cap),
      nd: (x.noiDung ?? []).map((w) => ({ w, chu: [` ${tach(w.fr).join(" ")} `, ` ${tach(w.vi).join(" ")} `] })) };
    s.cum = ` ${s.ten.join(" ")}`;
    s.cumPhu = ` ${tach(x.tenPhu).join(" ")}`;
    NHO.set(x, s);
  }
  return s;
}

function cham(x, khoa, gan) {
  const s = soan(x);
  const cum = khoa.join(" ");
  let diem = 0;
  for (const k of khoa) {
    if (s.cap && s.cap === k) diem += 60;
    else if (s.ten.includes(k)) diem += 100;
    else if (dauTu(s.ten, k)) diem += 80;
    else if (k.length >= 3 && s.ten.some((w) => w.includes(k))) diem += 40;
    else if (k.length >= 3 && dauTu(s.phu, k)) diem += 30;
    else if (gan && k.length >= 5 && s.ten.some((w) => lechMot(w, k))) diem += 20;
    else { diem = -1; break; }
  }
  if (diem >= 0) {
    diem /= khoa.length;
    if (s.cum.startsWith(` ${cum}`)) diem += 60;
    else if (khoa.length > 1 && s.cum.includes(` ${cum}`)) diem += 30;
    else if (khoa.length > 1 && s.cumPhu.includes(` ${cum}`)) diem += 40;   // cả cụm nằm trọn ở dòng chữ nhỏ
    return { diem: diem - (x.tru ?? 0) };
  }
  if (cum.length >= 3) {
    const t = s.nd.find((n) => n.chu.some((c) => c.includes(` ${cum} `))) ?? s.nd.find((n) => n.chu.some((c) => c.includes(` ${cum}`)));
    if (t) return { diem: 35, trung: t.w };
  }
  return null;
}

/* → [{ x, diem, trung? }] xếp từ khớp nhất. Không có gì khớp thì thử lại, chấp nhận gõ lệch một ký tự. */
export function timTrong(ds, tuGo) {
  const khoa = tach(tuGo);
  if (khoa.join("").length < 2) return [];
  const chay = (gan) => ds.map((x) => { const d = cham(x, khoa, gan); return d && { x, ...d }; }).filter(Boolean);
  let ra = chay(false);
  if (!ra.length) ra = chay(true);
  return ra.sort((a, b) => b.diem - a.diem || String(a.x.cap ?? "").localeCompare(String(b.x.cap ?? "")) || a.x.ten.localeCompare(b.x.ten, "fr", { numeric: true }));
}

/* Cắt chữ thành mảnh { chu, dam } để tô chỗ khớp; giữ nguyên dấu của chữ gốc. */
export function manhKhop(chu, tuGo) {
  const goc = [...String(chu ?? "").normalize("NFC")];
  const vi = [];
  let phang = "";
  goc.forEach((c, i) => { for (const y of motChu(c)) { phang += y; vi.push(i); } });
  const dam = new Set();
  for (const k of tach(tuGo)) {
    let tu = -1, dau = -1;
    while ((tu = phang.indexOf(k, tu + 1)) >= 0) if (tu === 0 || !/[a-z0-9]/.test(phang[tu - 1])) { dau = tu; break; }
    if (dau < 0 && k.length >= 3) dau = phang.indexOf(k);
    if (dau >= 0) for (let i = dau; i < dau + k.length; i++) dam.add(vi[i]);
  }
  const ra = [];
  goc.forEach((c, i) => { const d = dam.has(i); if (ra.length && ra.at(-1).dam === d) ra.at(-1).chu += c; else ra.push({ chu: c, dam: d }); });
  return ra;
}
