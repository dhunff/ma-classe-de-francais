import { laTiengViet } from "./baiNho/phanTichBang.js";

/* Tô chữ cần nhớ trong bảng ngữ pháp của Giáo trình (01/01/2027, chủ dự án: « học cách trình bày ngữ pháp từ sách
 * En contexte »). Ba màu theo vai: "chu" = chủ ngữ, "nho" = dạng hoặc đuôi phải nhớ, null = chữ thường. Cùng một chữ
 * được tô ở cột mẫu, ở câu ví dụ trong bảng và ở phần « Ví dụ » bên dưới. Hàm THUẦN: suy từ chính dữ liệu bảng, không
 * cần đánh dấu tay; không chắc thì KHÔNG tô (trả null), đừng đoán. Mỗi ô là mảng mảnh [chữ, vai]. */

const CHU_NGU = /^(?:je(?: \/ j['’]| \(j['’]\))|ils?(?:(?: \/ |, )elles?)(?:(?: \/ |, )on)?|je|tu|il|elle|on|nous|vous|ils|elles)(?=[\s(.]|$)|^j['’]/i;
const PHAN_THAN = /^\s+(?:(?:me|te|se|nous|vous)\s+|[mts]['’])(?=\S)/i;
const CHU_CAI = /\p{L}/u;
// Chữ ngắn có nhiều vai (le vừa là mạo từ vừa là đại từ): chỉ tô khi chắc, không mang xuống phần « Ví dụ ».
const DA_VAI = new Set(["le", "la", "les", "l'", "de", "d'", "un", "une", "il", "elle", "je", "nous", "vous", "me", "te", "et", "moi", "toi", "lui",
  "tu", "ils", "elles", "on", "se", "c'est", "est"]);
// Chữ riêng của tiếng Việt: « học thuộc » không lọt lưới laTiengViet vì ngắn.
const CHU_VIET = /[ạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịĩọỏốồổỗộớờởỡợụủũứừửữựỳỵỷỹđơưă]/i;
const TEN_THI = /^(?:futur|passé|imparfait|présent|conditionnel|infinitif|COD|COI)/i;

/* « je m'appelle » → ["je m'", "appelle"]. « nous nous levons » giữ cả hai chữ nous ở vế chủ ngữ. */
export function tachChuNgu(o) {
  const t = String(o ?? "").trim();
  const m = CHU_NGU.exec(t);
  if (!m) return null;
  let i = m[0].length;
  const pt = PHAN_THAN.exec(t.slice(i));
  if (pt && t.slice(i + pt[0].length).trim()) i += pt[0].length;
  else i += /^\s*/.exec(t.slice(i))[0].length;
  return [t.slice(0, i), t.slice(i)];
}

const dauChung = (ds) => {
  let n = 0;
  while (ds.every((s) => n < s.length && s[n].toLowerCase() === ds[0][n].toLowerCase())) n++;
  return n;
};

/* Một cột dạng chia: [dạng của từng ngôi] → mảnh. Gốc chung từ 3 chữ thì chỉ tô ĐUÔI (parl|ons), không thì tô cả
   dạng (suis, es, est). Dạng hai từ trở lên: phủ định tô ne … pas; thì kép tô trợ động từ khi phần sau giống nhau. */
export function toCotChia(ds) {
  const sach = ds.map((s) => s.trim());
  if (sach.some((s) => !s || /[,;]/.test(s) || !CHU_CAI.test(s) || laTiengViet(s))) return null;
  if (sach.every((s) => /^(ne\s|n['’])/i.test(s) && /\spas\b/i.test(s))) {
    return sach.map((s) => { const m = /^(ne\s|n['’])([\s\S]*?\s)(pas)([\s\S]*)$/i.exec(s); return [[m[1], "nho"], [m[2], null], [m[3], "nho"], ...(m[4] ? [[m[4], null]] : [])]; });
  }
  // Đại từ phản thân đứng đầu (« me suis levé(e) »): để chữ thường, xét phần sau.
  const pt = sach.map((s) => /^(?:me|te|se|nous|vous)\s+(?=\S)|^[mts]['’](?=\S)/i.exec(s)?.[0]);
  if (pt.every(Boolean)) return toCotChia(sach.map((s, i) => s.slice(pt[i].length)))?.map((x, i) => [[pt[i], null], ...x]) ?? null;
  if (sach.some((s) => /\s/.test(s))) {
    const hai = sach.map((s) => /^(\S+)(\s+\S[\s\S]*)$/.exec(s));
    if (!hai.every(Boolean) || dauChung(hai.map((m) => m[2].trim())) < 3) return null;
    return hai.map((m) => [[m[1], "nho"], [m[2], null]]);
  }
  const n = dauChung(sach);
  if (n < 3) return sach.map((s) => [[s, "nho"]]);
  return sach.map((s) => [[s.slice(0, n), null], ...(s.length > n ? [[s.slice(n), "nho"]] : [])]);
}

/* Các mẩu tiếng Pháp trong một ô mẫu: « avoir + số + ans » → avoir, ans; « près de / loin de » → hai mẩu. */
export function mauTrongO(o) {
  return String(o ?? "").replace(/\(e\)(?=s|\b|$)/g, "\u0001").split(/\s*(?:[+/•,;:=()[\]«»…?!]|\.{2,}|\s→\s)\s*/).map((s) => s.trim().replace(/\.$/, "").replace(/\u0001/g, "(e)"))
    .filter((s) => s && s.length <= 28 && CHU_CAI.test(s) && !laTiengViet(s) && !CHU_VIET.test(s) && !TEN_THI.test(s) && !/^[A-ZÀ-Ý]{2,}$/.test(s) && !/^-/.test(s));
}

/* Một mẩu có thể đổi dạng trong câu: « près de » → près du, près d' ; « parce que » → parce qu' ; « avoir besoin de »
   thì động từ đã chia nên chỉ tìm phần sau. */
export function bienMau(ca) {
  const c = ca.replace(/’/g, "'"), ds = [c];
  const sau = /^(?:avoir|être|ne pas être)\s+(.{4,})$/i.exec(c)?.[1];
  if (sau) ds.push(sau);
  for (const x of [...ds]) {
    if (/\sde$/i.test(x)) ds.push(...["du", "des", "d'"].map((y) => x.slice(0, -2) + y));
    if (/(^|\s)que$/i.test(x)) ds.push(x.slice(0, -1) + "'");
    if (/^ne$/i.test(x)) ds.push("n'");
  }
  return ds;
}

/* Cắt `cau` tại mọi chỗ có một trong `mau` ([chữ, vai tô]), khớp trọn từ, mẩu dài xét trước. null nếu không có. */
export function toTrongCau(cau, mau) {
  const c = String(cau ?? ""), thap = c.toLowerCase().replace(/’/g, "'");
  const o = new Array(c.length).fill(null);
  let co = false;
  for (const x of [...mau].sort((a, b) => b.ca.length - a.ca.length)) {
    const k = x.ca.toLowerCase().replace(/’/g, "'");
    for (let i = thap.indexOf(k); i >= 0; i = thap.indexOf(k, i + 1)) {
      const truoc = c[i - 1], sau = c[i + k.length];
      if (truoc && CHU_CAI.test(truoc) && CHU_CAI.test(k[0])) continue;
      if (sau && !/['’]$/.test(k) && CHU_CAI.test(sau)) continue;
      for (let z = i + (x.tu || 0); z < i + k.length; z++) { o[z] = "nho"; co = true; }
    }
  }
  if (!co) return null;
  const ra = [];
  for (let i = 0; i < c.length; i++) { if (ra.length && ra[ra.length - 1][1] === o[i]) ra[ra.length - 1][0] += c[i]; else ra.push([c[i], o[i]]); }
  return ra;
}

const LA_VI_DU = /ví dụ|trả lời|^câu$/i;
const mauCua = (ds) => ds.flatMap(bienMau).map((ca) => ({ ca }));
const mucCua = (o) => o.split(/(\s*[,;]\s+|\s+\/\s+)/);   // giữ dấu ngăn ở vị trí lẻ

/* Từ hạn định, giới từ đứng đầu: mon père, cette école, pas de sœur, au Japon, de chez moi. */
const DAU_CUM = /^(?:pas d(?:e\s|['’])|de la\s|de l['’]|à la\s|à l['’]|de chez\s|(?:mon|ma|mes|ton|ta|tes|son|sa|ses|notre|nos|votre|vos|leurs?|un|une|des|les?|la|du|de|au|aux|à|en|chez|cet|cette|ces?|quels?|quelles?)\s|[ld]['’])/i;
function toDauCum(o) {
  const ds = mucCua(o);
  let co = 0;
  const ra = ds.flatMap((x, i) => { const m = i % 2 ? null : DAU_CUM.exec(x); if (!m) return [[x, null]]; co++; return [[m[0], "nho"], [x.slice(m[0].length), null]]; });
  return co ? ra : null;
}

/* Giống đực → giống cái: tô phần khác ở ô giống cái (français|e, infirmi|ère, vendeu|se, belle). */
function toGiongCai(duc, cai) {
  if (/^-/.test(cai) || CHU_VIET.test(cai)) return null;
  const a = mucCua(duc), b = mucCua(cai);
  if (a.length !== b.length) return null;
  const ra = [];
  let co = false;
  for (let i = 0; i < b.length; i++) {
    const x = a[i].replace(/\s*\([^)]*\)|\*/g, "").split(" "), y = b[i].split(/( )/);
    if (i % 2 || x.length !== (y.length + 1) / 2) { if (i % 2) { ra.push([b[i], null]); continue; } return null; }
    y.forEach((w, z) => {
      const g = x[z / 2], w0 = w.replace(/\*$/, "");
      if (z % 2 || g === w0) { ra.push([w, null]); return; }
      const n = dauChung([g, w0]), sao = w.slice(w0.length);
      // Ô nhiều từ: danh từ khác hẳn nhau (métier, matière) không phải là biến đổi giống.
      if (n < 3 && y.length > 1 && !DA_VAI.has(w0)) { ra.push([w, null]); return; }
      co = true;
      if (n >= 3 && n < w0.length) ra.push([w0.slice(0, n), null], [w0.slice(n), "nho"]); else ra.push([w0, "nho"]);
      if (sao) ra.push([sao, null]);
    });
  }
  return co ? ra : null;
}

/* « curieux, curieuse ; fier, fière », « visiter → visité »: tô phần khác của dạng thứ hai trong mỗi cặp. */
function toCap(o, phay) {
  const doan = o.split(/(\s*;\s*)/), ra = [];
  let co = false;
  for (let i = 0; i < doan.length; i++) {
    if (i % 2) { ra.push([doan[i], null]); continue; }
    const m = /^(\S+?)(\s*→\s*|,\s+)(\S+)$/.exec(doan[i]);
    if (!m || (!phay && !m[2].includes("→")) || CHU_VIET.test(doan[i])) return null;
    ra.push([m[1] + m[2], null]);
    const t = toGiongCai(m[1], m[3]);
    if (t) { co = true; ra.push(...t); } else ra.push([m[3], null]);
  }
  return co ? ra : null;
}

/* Chữ có mặt ở MỌI ô của cột: « plus grand que, plus de bruit que » → plus, que. */
function chuChung(ds) {
  const tu = ds.map((s) => s.toLowerCase().replace(/’/g, "'").split(/[\s?!.,;:]+/).filter(Boolean));
  if (tu.some((t) => t.length < 3)) return [];
  return [...new Set(tu[0])].filter((w) => !DA_VAI.has(w) && tu.every((t) => t.includes(w)));
}

/* Bảng không có cột chủ ngữ và không có cột ví dụ: thử lần lượt các khuôn, mỗi ô chỉ một lần. */
function toBangKhac(cot, ds, soCot, dat, daCo) {
  const ten = (j) => String(cot[j] ?? "").trim();
  const laPhap = (j) => ds.every((h) => h[j] && CHU_CAI.test(h[j]) && !laTiengViet(h[j].replace(/\([^)]*\)/g, "")));
  const cacCot = Array.from({ length: soCot }, (_, j) => j);
  // Mệnh lệnh: cột là tu, nous, vous; so ba dạng trên cùng một hàng.
  const jm = cacCot.filter((j) => /^\(?(tu|nous|vous)\)?$/i.test(ten(j)));
  if (jm.length === 3) ds.forEach((h, i) => toCotChia(jm.map((j) => h[j].replace(/\s*!$/, "")))?.forEach((x, z) => dat(i, jm[z], [...x, ...(/\s*!$/.test(h[jm[z]]) ? [[" !", null]] : [])])));
  // « à + le = au: au parc » và « à la: à la gare »: chữ trước dấu hai chấm được nhắc lại ở phần sau.
  cacCot.forEach((j) => ds.forEach((h, i) => {
    const m = /^(?:[^:]*=\s*)?([^:=]{1,8}):\s(.+)$/.exec(h[j] || "");
    if (m && !laTiengViet(h[j]) && toTrongCau(m[2], [{ ca: m[1].trim() }])) dat(i, j, toTrongCau(h[j], [{ ca: m[1].trim() }]));
  }));
  // Cột mang tên một chữ: « Dùng en », « Với ne... que », « Dùng C'EST ».
  cacCot.forEach((j) => {
    const t = /^(?:Dùng|Với)\s+(.+)$/.exec(ten(j).replace("IL / ELLE EST (ils / elles sont)", "IL EST / ELLE EST / ils sont / elles sont"))?.[1];
    const mau = t && !/^(khi|với)/i.test(t) ? mauCua(mauTrongO(t)) : [];
    if (mau.length) ds.forEach((h, i) => dat(i, j, toTrongCau(h[j], mau)));
  });
  const jd = cacCot.find((j) => /^giống đực$/i.test(ten(j))), jc = cacCot.find((j) => /^giống cái$/i.test(ten(j)));
  // Bảng đuôi: « -eux | -euse | curieux, curieuse ».
  const coDuoi = ds.some((h) => h.some((x) => /^-\p{L}/u.test(x)));
  cacCot.forEach((j) => ds.forEach((h, i) => {
    if (LA_VI_DU.test(ten(j))) dat(i, j, toCap(h[j] || "", coDuoi));
    else if (coDuoi && j > 0 && /^[-+]\s?\p{L}+(?:,\s-\p{L}+)*$/u.test(h[j] || "")) dat(i, j, [[h[j], "nho"]]);
  }));
  if (daCo()) return;
  const jp = cacCot.filter(laPhap);
  const cum = jp.filter((j) => ds.filter((h) => DAU_CUM.test(h[j])).length >= ds.length * 0.8);
  // « un beau garçon | un bel homme | une belle femme »: thứ đổi dạng là chữ ở giữa, không phải mạo từ.
  const giua = (x) => { const d = DAU_CUM.exec(x)?.[0]; const c = d && x.slice(d.length).split(" "); return c?.length === 2 ? [[d, null], [c[0], "nho"], [" " + c[1], null]] : null; };
  if (cum.length === soCot && ds.every((h) => h.every((x) => giua(x)))) { cum.forEach((j) => ds.forEach((h, i) => dat(i, j, giua(h[j])))); return; }
  if (cum.length >= 2 && !/đứng/i.test(cot.join(" "))) { cum.forEach((j) => ds.forEach((h, i) => dat(i, j, toDauCum(h[j])))); return; }
  if (jd != null && jc != null) { ds.forEach((h, i) => dat(i, jc, toGiongCai(h[jd], h[jc]))); return; }
  cacCot.filter((j) => /phủ định/i.test(ten(j))).forEach((j) => ds.forEach((h, i) => { if (!laTiengViet(h[j])) dat(i, j, toTrongCau(h[j], ["ne", "n'", "pas de", "pas d'", "pas"].map((ca) => ({ ca })))); }));
  const jn = cacCot.filter((j) => /^(hơn|bằng|kém|một câu)$/i.test(ten(j)));
  jn.forEach((j) => ds.forEach((h, i) => dat(i, j, toTrongCau(h[j], (/câu/i.test(ten(j)) ? ["qui", "que", "où"] : ["plus", "aussi", "autant", "moins", "que"]).map((ca) => ({ ca }))))));
  if (jn.length || /đứng/i.test(cot.join(" "))) return;
  if (ds.length >= 3) jp.forEach((j) => { const c = chuChung(ds.map((h) => h[j])); if (c.length) ds.forEach((h, i) => dat(i, j, toTrongCau(h[j], c.map((ca) => ({ ca }))))); });
}

/* Cả bảng: trả { o: { "i:j": mảnh }, khoa: [mẩu để tô ở phần Ví dụ], chia: có phải bảng chia động từ } */
export function toBang({ cot = [], hang = [] }) {
  const o = {}, khoa = [];
  const ds = hang.map((h) => h.map((x) => String(x ?? "").trim()));
  const soCot = Math.max(0, ...ds.map((h) => h.length));
  const daSo = (j) => ds.filter((h) => CHU_NGU.test(h[j] || "")).length;
  const laCotChu = [], laCotTron = [];
  // « il / elle / on » + « va » → il va, elle va, on va: ở phần Ví dụ chỉ tô động từ, không tô chủ ngữ.
  const themKhoa = (cn, dang) => cn.split(/\s+\/\s+/).map((x) => x.trim()).filter(Boolean).forEach((x) => { const dau = /['’]$/.test(x) ? x : x + " "; khoa.push({ ca: dau + dang, tu: dau.length }); });
  if (ds.length >= 4) for (let j = 0; j < soCot; j++) {
    if (daSo(j) < ds.length || LA_VI_DU.test(String(cot[j] ?? ""))) continue;
    const t = ds.map((h) => tachChuNgu(h[j]));
    if (t.every((x) => !x[1])) laCotChu.push(j); else if (t.every((x) => x[1])) laCotTron.push(j);
  }
  for (const j of laCotTron) {
    const t = ds.map((h) => tachChuNgu(h[j])), m = toCotChia(t.map((x) => x[1]));
    if (!m) continue;
    m.forEach((x, i) => { o[`${i}:${j}`] = [[t[i][0], "chu"], ...x]; });
    t.forEach((x) => themKhoa(x[0], x[1]));
  }
  if (laCotChu.length) {
    const jc = laCotChu[0];
    let co = false;
    for (let j = 0; j < soCot; j++) {
      if (j === jc || laCotTron.includes(j)) continue;
      const m = toCotChia(ds.map((h) => h[j] || ""));
      // Cột mà ô nào cũng giống nhau (phân từ, nguyên mẫu đi kèm) thì không có gì để phân biệt.
      if (!m || new Set(ds.map((h) => h[j])).size === 1) continue;
      co = true;
      m.forEach((x, i) => { o[`${i}:${j}`] = x; if (!/\s/.test(ds[i][j])) themKhoa(ds[i][jc], ds[i][j]); });
    }
    if (co) ds.forEach((h, i) => { o[`${i}:${jc}`] = [[h[jc], "chu"]]; });
  }
  const chia = Object.keys(o).length > 0;
  if (!chia) {
    const dat = (i, j, m) => { if (m && !o[`${i}:${j}`]) o[`${i}:${j}`] = m; };
    const jv = cot.map((c, j) => (LA_VI_DU.test(String(c ?? "")) ? j : -1)).filter((j) => j > 0);
    if (jv.length) ds.forEach((h, i) => {
      const mau = h.flatMap((x, j) => (jv.includes(j) ? [] : mauTrongO(x).flatMap((goc) => bienMau(goc).map((ca) => ({ ca, goc, j })))));
      const trung = new Map();
      for (const j of jv) {
        // Chữ nhiều vai xuất hiện từ hai lần: chỉ nhận khi lần nào cũng đứng đầu cụm (« le lundi, le samedi »).
        const dung = mau.filter((x) => {
          if (!toTrongCau(h[j], [x])) return false;
          if (!DA_VAI.has(x.ca.toLowerCase())) return true;
          const cho = toTrongCau(h[j], [x]), lan = cho.filter((m) => m[1]).length;
          return lan === 1 || mucCua(h[j]).filter((y, z) => z % 2 === 0 && y.toLowerCase().startsWith(x.ca.toLowerCase())).length === lan;
        });
        if (!dung.length) continue;
        dat(i, j, toTrongCau(h[j], dung));
        dung.forEach((x) => trung.set(x.goc + x.j, x));
      }
      for (const j of new Set([...trung.values()].map((x) => x.j))) dat(i, j, toTrongCau(h[j], mauTrongO(h[j]).map((ca) => ({ ca }))));
      for (const x of trung.values()) for (const ca of bienMau(x.goc)) if (!DA_VAI.has(ca.toLowerCase())) khoa.push({ ca });
    });
    toBangKhac(cot, ds, soCot, dat, () => Object.keys(o).length > 0);
  }
  return { o, khoa, chia };
}
