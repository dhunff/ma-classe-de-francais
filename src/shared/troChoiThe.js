/* Sinh lượt chơi Lộ trình — hàm THUẦN, không import gì (kiểm được bằng node).
 *
 * Mục: { id, matTruoc (tiếng Pháp), matSau (tiếng Việt), loai, chuDe }.
 * loai: n danh từ (có mạo từ) · v động từ · a tính từ · x cụm từ · d trạng từ.
 *
 * ══ PHƯƠNG ÁN NHIỄU KHÔNG ĐƯỢC NHÌN KHÁC ĐÁP ÁN ══ (yêu cầu chủ dự án 06/10)
 * Bản cũ lấy nhiễu ngẫu nhiên trong cùng bộ thẻ, nên hay ra « 12 giờ 30 trưa »
 * giữa ba câu dài có gạch giải thích: đoán được đáp án mà không cần biết nghĩa.
 * Nay nhiễu được chấm điểm, điểm THẤP được chọn:
 *   · BẮT BUỘC cùng loại từ (động từ chỉ đứng cạnh động từ…);
 *   · ưu tiên cùng chủ đề (+20 nếu khác chủ đề);
 *   · độ dài gần đáp án (chênh bao nhiêu ký tự thì cộng bấy nhiêu);
 *   · khi hỏi bằng tiếng Pháp: danh từ cùng số (les … với les …, +8 nếu lệch),
 *     động từ cùng dạng phản thân (se …, +6 nếu lệch);
 *   · không trùng nghĩa/chữ với đáp án.
 * Thiếu nhiễu cùng loại trong chủ đề thì lấy cùng loại ở chủ đề khác — vẫn
 * KHÔNG bao giờ lấy khác loại. */

export const SO_TIM = 3;

function xao(mang, rand) {
  const a = [...mang];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
const chuan = (s) => String(s || "").trim().toLowerCase();
const soNhieu = (fr) => /^(les|des)\s/i.test(String(fr).trim());
const phanThan = (fr) => /^(se |s')/i.test(String(fr).trim());

/* Chọn 3 phương án nhiễu cho `dung` ở mặt `mat` ("matSau" = hỏi nghĩa Việt,
   "matTruoc" = hỏi tiếng Pháp). */
export function chonNhieu(dung, kho, mat, rand = Math.random) {
  const giaTri = chuan(dung[mat]);
  const daCo = new Set([giaTri]);
  const ungVien = kho
    .filter((x) => x.id !== dung.id && x.loai === dung.loai && chuan(x[mat]) && chuan(x[mat]) !== giaTri
      && chuan(x.matTruoc) !== chuan(dung.matTruoc) && chuan(x.matSau) !== chuan(dung.matSau))
    .map((x) => {
      let diem = Math.abs(String(x[mat]).length - String(dung[mat]).length);
      if (x.chuDe !== dung.chuDe) diem += 20;
      if (mat === "matTruoc" && dung.loai === "n" && soNhieu(x.matTruoc) !== soNhieu(dung.matTruoc)) diem += 8;
      if (mat === "matTruoc" && dung.loai === "v" && phanThan(x.matTruoc) !== phanThan(dung.matTruoc)) diem += 6;
      return { x, diem: diem + rand() * 3 };   // chút ngẫu nhiên để lượt sau khác lượt trước
    })
    .sort((a, b) => a.diem - b.diem);
  const ra = [];
  for (const { x } of ungVien) {
    if (ra.length >= 3) break;
    const k = chuan(x[mat]);
    if (daCo.has(k)) continue;
    daCo.add(k);
    ra.push(x[mat]);
  }
  return ra;
}

/* ══ CHÍN DẠNG CÂU ══ (23/12, chủ dự án: « ngoài trắc nghiệm ra còn những trò khác »)
 *   dễ (nhận mặt)  nghia: chọn nghĩa · ve: soát vé (từ và nghĩa có khớp không) · nghe: nghe rồi chọn nghĩa
 *   giữa           phap: chọn tiếng Pháp · toa: xếp danh từ vào toa « le » hoặc « la » · ghep: nối 4 cặp · cum: xếp cụm từ
 *   khó (tự nhớ)   chu: xếp chữ cái · cum · go: gõ lại từ
 * Một ải đi từ dễ tới khó, mỗi phần ba một chặng. Dạng nào từ của ải không đủ điều kiện thì không xuất hiện. */
export const CHANG = [["nghia", "ve", "nghe"], ["phap", "toa", "ghep", "cum"], ["chu", "go", "cum"]];
const MOT_LAN = new Set(["toa", "ghep"]);

/* « la forêt » → ["la", "forêt"]; « l'eau » → ["l'", "eau"]; không có mạo từ thì ["", cả từ]. */
export function tachMao(fr) {
  const m = String(fr).trim().match(/^(les|le|la|une|un|des|se)\s+(.+)$/i) || String(fr).trim().match(/^([ls]['’])(.+)$/i);
  return m ? [m[1], m[2]] : ["", String(fr).trim()];
}
export const cacMieng = (fr) => String(fr).trim().split(/\s+/);
const loi = (x) => tachMao(x.matTruoc)[1];
const DUOC = {
  chu: (x) => /^[a-zà-öø-ÿœ]{4,11}$/i.test(loi(x)),
  go: (x) => /^[a-zà-öø-ÿœ][a-zà-öø-ÿœ' -]{2,13}$/i.test(loi(x)),
  cum: (x) => { const n = cacMieng(x.matTruoc).length; return n >= 3 && n <= 7 && !/[/()…]/.test(x.matTruoc); },
};
const giongTu = (x) => (x.loai && x.loai !== "n" ? null : /^le /i.test(x.matTruoc) ? "le" : /^la /i.test(x.matTruoc) ? "la" : null);
const xaoKhac = (mang, rand) => {
  const goc = mang.join("\u0001");
  for (let k = 0; k < 12; k++) { const a = xao(mang, rand); if (a.join("\u0001") !== goc) return a; }
  return [...mang].reverse();
};

/* `the`: mục của ải (hoặc của cả chương với thử thách). `kho`: mọi mục có thể làm nhiễu (cả lộ trình).
   `coNghe`: máy có giọng đọc tiếng Pháp; không có thì không ra câu nghe. `soCau`: tổng số ga dừng. */
export function sinhLuot(the, { soCau = 9, kho, coNghe = false, rand = Math.random } = {}) {
  const hopLe = the.filter((x) => chuan(x.matTruoc) && chuan(x.matSau));
  if (hopLe.length < 4) return [];
  const nguon = kho?.length ? kho : hopLe;
  const demTu = new Map(hopLe.map((x) => [x.id, 0]));
  const demDang = {};
  /* Từ được hỏi ít nhất đứng trước, hoà thì ngẫu nhiên: ải nào cũng đi hết các từ rồi mới lặp. */
  const theoLuot = (ds) => xao(ds, rand).sort((a, b) => demTu.get(a.id) - demTu.get(b.id));
  const dung = (ds) => ds.forEach((x) => demTu.set(x.id, demTu.get(x.id) + 1));

  const tao = (kieu) => {
    if (kieu === "ghep") {
      const cap = [], fr = new Set(), vi = new Set();
      for (const x of theoLuot(hopLe)) {
        if (cap.length === 4) break;
        if (fr.has(chuan(x.matTruoc)) || vi.has(chuan(x.matSau))) continue;   // hai nghĩa giống nhau thì nối kiểu nào cũng đúng
        fr.add(chuan(x.matTruoc)); vi.add(chuan(x.matSau)); cap.push(x);
      }
      if (cap.length < 4) return null;
      dung(cap);
      return { kieu, trai: cap, phai: xaoKhac(cap.map((x) => x.id), rand).map((id) => cap.find((x) => x.id === id)) };
    }
    if (kieu === "toa") {
      const lay = (g) => theoLuot(hopLe.filter((x) => giongTu(x) === g)).slice(0, 3);
      const le = lay("le"), la = lay("la");
      if (!le.length || !la.length || le.length + la.length < 4) return null;
      dung([...le, ...la]);
      return { kieu, tu: xao([...le, ...la], rand).map((x) => ({ ...x, giong: giongTu(x), loi: loi(x) })) };
    }
    for (const x of theoLuot(hopLe.filter((y) => !DUOC[kieu] || DUOC[kieu](y)))) {
      let c = null;
      if (kieu === "nghia" || kieu === "nghe" || kieu === "phap") {
        const mat = kieu === "phap" ? "matTruoc" : "matSau";
        const nhieu = chonNhieu(x, nguon, mat, rand);
        if (nhieu.length < 3) continue;   // không đủ nhiễu cùng loại: bỏ từ này, KHÔNG chèn nhiễu khác loại
        c = { dung: x[mat], luaChon: xao([x[mat], ...nhieu], rand) };
      } else if (kieu === "ve") {
        const nhieu = chonNhieu(x, nguon, "matSau", rand);
        const khop = !nhieu.length || rand() < 0.5;
        c = { khop, vi: khop ? x.matSau : nhieu[Math.floor(rand() * nhieu.length)] };
      } else if (kieu === "chu") {
        const [mao, tu] = tachMao(x.matTruoc);
        c = { mao, dung: tu, manh: xaoKhac([...tu], rand) };
      } else if (kieu === "cum") {
        c = { dung: cacMieng(x.matTruoc).join(" "), manh: xaoKhac(cacMieng(x.matTruoc), rand) };
      } else {
        const [mao, tu] = tachMao(x.matTruoc);
        c = { mao, dung: tu };
      }
      dung([x]);
      return { kieu, x, ...c };
    }
    return null;
  };

  const cau = [];
  for (let i = 0; i < soCau; i++) {
    const chang = CHANG[Math.min(2, Math.floor((i * 3) / soCau))];
    const truoc = cau[cau.length - 1]?.kieu;
    const duoc = chang.filter((k) => (k !== "nghe" || coNghe) && !(MOT_LAN.has(k) && demDang[k]));
    /* Dạng ít gặp trước; hết dạng của chặng thì lùi về trắc nghiệm; dạng của câu vừa rồi để sau cùng. */
    const thu = [...xao(duoc, rand).sort((a, b) => (demDang[a] || 0) - (demDang[b] || 0)), ...xao(["nghia", "phap"], rand)];
    for (const k of [...thu.filter((d) => d !== truoc), ...thu.filter((d) => d === truoc)]) {
      const c = tao(k);
      if (!c) continue;
      demDang[k] = (demDang[k] || 0) + 1;
      cau.push(c);
      break;
    }
  }
  return cau;
}

/* Sao: không sai câu nào = 3, sai tối đa 1 = 2, còn lại = 1. Hết tim = 0. */
export function tinhSao(soSai, conTim) {
  if (conTim <= 0) return 0;
  if (soSai === 0) return 3;
  if (soSai <= 1) return 2;
  return 1;
}
