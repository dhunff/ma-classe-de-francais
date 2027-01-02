/* Tiến trình Giáo trình DELF A1 (08/12/2026, docs/thiet-ke-giao-trinh-A1.md mục 5). Hàm thuần, không gọi mạng.
 *
 * Một đường duy nhất: Phần 0 → (chặng: chủ đề → chủ đề → chủ đề → kiểm tra giữa chặng) × 3 → Khối B, Khối C.
 * Học sinh thường đi TUẦN TỰ từng bài (quyết định chủ dự án 08/12). VIP được mở trước MỘT bài so với
 * bài đang tới lượt, nhưng không vượt cổng: bài xếp lớp và các bài kiểm tra.
 *
 * ══ KHÔNG ĐƯỢC CÓ NGÕ CỤT ══ (cùng nguyên tắc tienTrinhLuyenTap.js)
 * Bài chưa có nội dung ("sapCo"), bài mọi bài tập đều khoá phí, bài tự luận chưa có điểm đều KHÔNG
 * chặn bước sau. Khoá chỉ là giao diện: máy chủ không biết thứ tự bài.
 *
 * ══ BÀI XẾP LỚP BẮT BUỘC ══ Chưa làm thì mọi chủ đề khoá, kể cả VIP. Làm rồi thì `batDauTu` (mã chủ đề,
 * hoặc "khoi" là vào thẳng Khối B, C) cho biết các chủ đề trước đó được MỞ (không coi là xong). */
import { tiLe, biF } from "./tienTrinhLuyenTap.js";
import { sachMoBai } from "./sachGiaoTrinh.js";

export const NGUONG_KIEM_TRA = 0.5;
/* Học nhanh (file prompt Phần 7, 20/12): kiểm tra đầu vào của chủ đề đạt từ 80 % thì mọi bài của chủ đề đó mở
   (không chặn), chỉ còn bài kiểm tra cuối chủ đề nằm trên đường đi: qua nó là sang chủ đề sau.
   23/12: bài đầu vào đã bỏ khỏi giáo trình nên không ai mới được học nhanh; luật chỉ còn để giữ quyền cho
   người đã đạt từ trước (`cd.dauVao` = id bài cũ). */
export const NGUONG_HOC_NHANH = 0.8;
const daLam = (h) => !!h && (h.tries ?? 0) > 0;

/* Bài học theo đối tượng: bỏ bài dành riêng cho phiên bản kia; baiTap có thể là mảng id dùng chung
   hoặc { TP: [...], JR: [...] }. */
export const idBaiTap = (bai, doiTuong) => (Array.isArray(bai.baiTap) ? bai.baiTap : bai.baiTap?.[doiTuong] || []);
export const hopDoiTuong = (bai, doiTuong) => !bai.doiTuong || bai.doiTuong === doiTuong;

/* Bảng quy đổi điểm bài xếp lớp (Phần 0, mục 8.6, thang 40) → nơi bắt đầu. Nhận tỉ lệ 0..1. */
export function batDauTuDiem(tl, cap = "A1") {
  if (tl === null || tl === undefined || Number.isNaN(tl)) return `${cap.toLowerCase()}-cd1`;
  const d = Math.round(tl * 40);
  /* A2 (docs/khung-giao-trinh-A2.md, mục 3): vào đầu một chặng, không vào giữa chặng. */
  if (cap === "A2") return d <= 18 ? "a2-cd1" : d <= 27 ? "a2-cd4" : d <= 34 ? "a2-cd7" : "khoi";
  /* B1 (docs/khung-giao-trinh-B1.md): cùng mốc với A2. */
  if (cap === "B1") return d <= 18 ? "b1-cd1" : d <= 27 ? "b1-cd4" : d <= 34 ? "b1-cd7" : "khoi";
  if (d <= 20) return "a1-cd1";
  if (d <= 30) return "a1-cd3";
  if (d <= 36) return "a1-cd5";
  return "khoi";
}

/* 12 câu nền A1 đứng đầu bài xếp lớp A2 (id …q01 đến …q12). Đúng từ 6 câu trở xuống thì nên ôn lại A1.
   Bài xếp lớp B1 xếp giống hệt: 12 câu đầu là nền A2, thiếu thì gợi ý ôn A2. */
export const NEN_A1 = 12;
export const demNenA1 = (exId, traLoi) => traLoi.filter((a) => a.correct && String(a.question_id).startsWith(`${exId}q`)
  && Number(String(a.question_id).slice(exId.length + 1)) <= NEN_A1).length;
export const nenOnA1 = (cap, batDauTu, dung) => ["A2", "B1"].includes(cap) && batDauTu === `${cap.toLowerCase()}-cd1` && dung != null && dung <= 6;

/* Trạng thái riêng một bài học, CHƯA xét vị trí trên đường đi.
   { xong, sapCo, baiTap (đối tượng bài tập đang có), tl (tỉ lệ trung bình hoặc null) } */
export function tinhBai(bai, ctx) {
  const { theoId, hist, daDoc, doiTuong } = ctx;
  const kiemTraThi = ctx.kiemTraThi || {};
  const biKhoa = ctx.biKhoa || (() => false);
  if (bai.exam) {
    const kq = kiemTraThi[bai.ma];
    return { xong: !!kq?.dat, sapCo: false, baiTap: [], tl: kq?.tl ?? null, kq };
  }
  const baiTap = idBaiTap(bai, doiTuong).map((id) => theoId.get(id)).filter(Boolean);
  const coTheLam = baiTap.filter((e) => !biKhoa(e));
  /* Giáo trình mở khi bài tập còn là nháp (`gt.choXuatBan`, 27/12): bài học có khai bài tập mà kho chưa có bài nào
     thì là « Đang soạn », không được tính xong chỉ nhờ bấm đọc (kể cả bài kiểm tra). Xuất bản là tự mở. */
  if (!baiTap.length && ctx.choXuatBan && theoId.size && idBaiTap(bai, doiTuong).length) return { xong: false, sapCo: true, baiTap, tl: null, nhap: true };
  if (!baiTap.length) {
    const coDoc = (bai.khoi || []).length > 0;
    return { xong: coDoc && daDoc.has(bai.ma), sapCo: !coDoc, baiTap, tl: null };
  }
  if (!coTheLam.length) return { xong: false, sapCo: true, baiTap, tl: null, phi: true };
  const lamXong = coTheLam.every((e) => daLam(hist[e.id]));
  const diem = coTheLam.map((e) => tiLe(hist[e.id])).filter((x) => x !== null);
  const tl = diem.length ? diem.reduce((a, b) => a + b, 0) / diem.length : null;
  let xong = lamXong && !coTheLam.some((e) => biF(hist[e.id]));
  /* Bài kiểm tra, bài xếp lớp: ngưỡng riêng trên điểm trung bình; không có điểm máy chấm thì không chặn. */
  if (bai.loai === "kiemTra") xong = lamXong && (tl === null || tl + 1e-9 >= (bai.nguongDat ?? NGUONG_KIEM_TRA));
  /* Bài kiểm tra chia theo kỹ năng (mỗi bài tập một kỹ năng, `nguongKyNang`: 5/25 = 0,2 như DELF):
     mỗi kỹ năng có điểm phải qua ngưỡng riêng; ngưỡng TỔNG (`nguongDat`) chỉ xét khi đã có điểm đủ
     `soKyNang` kỹ năng. Chưa đủ phần (Nghe chờ audio, Viết không có điểm máy chấm) thì chỉ xét từng
     kỹ năng (chủ dự án quyết 08/12). */
  if (bai.loai === "kiemTra" && bai.nguongKyNang != null) {
    const duPhan = diem.length >= (bai.soKyNang ?? Infinity);
    xong = lamXong && diem.every((x) => x + 1e-9 >= bai.nguongKyNang) && (!duPhan || tl + 1e-9 >= (bai.nguongDat ?? NGUONG_KIEM_TRA));
  }
  if (bai.loai === "xepLop") xong = lamXong;
  /* Bài đọc kèm bài tập: phần đọc nằm ngay trên bài tập, làm xong bài tập là đủ, không đòi thêm cờ đã đọc. */
  return { xong, sapCo: false, baiTap, tl };
}

/* « Tự đánh giá », « Phiếu tổng kết » (01/01/2027, chủ dự án): CÔNG CỤ kèm theo chủ đề, không phải bài học. Không vào
   chuỗi mở khoá, không tính tiến độ, không bao giờ là bài đang tới lượt; mở cùng lúc với chủ đề (TramDich). */
export const laTienIchChuDe = (bai) => /-(tu-danh-gia|tong-ket)$/.test(bai.ma);

const laCong = (bai) => bai.loai === "kiemTra" || bai.loai === "xepLop";

/* Toàn bộ đường đi.
   ctx: { exercises, hist, daDoc: Set<ma>, doiTuong: "TP"|"JR", batDauTu, kiemTraThi, biKhoa, laVip, moHet }
   `moSach`: Set phần đã mở nhờ quét mã trong sách in (02/01/2027); bài đang tới lượt không đổi.
   `moHet` (quản trị, 28/12): mọi bài đã soạn đều mở, không xét thứ tự hay cổng kiểm tra.
   Mỗi bài trả thêm `tt`: "xong" | "hienTai" | "mo" | "khoa" | "sapCo". */
export function tienTrinhGiaoTrinh(gt, ctx) {
  const c = { ...ctx, theoId: new Map((ctx.exercises || []).map((e) => [e.id, e])), daDoc: ctx.daDoc || new Set(), hist: ctx.hist || {}, choXuatBan: !!gt.choXuatBan };
  const loc = (ds) => (ds || []).filter((b) => hopDoiTuong(b, c.doiTuong));
  const chuoi = [], tienIch = [];
  const them = (bai, noi) => { const o = { bai, noi, ...tinhBai(bai, c) }; chuoi.push(o); return o; };

  /* Phần 0 « Làm quen kỳ thi » (chủ dự án 11/12): KHÔNG bắt làm theo thứ tự, mọi bài luôn mở và
     không chặn đường chính. Chỉ bài xếp lớp vẫn nằm trong chuỗi (cổng bắt buộc). */
  const p0 = loc(gt.phan0.bai).map((b) => {
    if (b.loai === "xepLop") return them(b, { phan: "p0" });
    const o = { bai: b, noi: { phan: "p0" }, ...tinhBai(b, c) };
    o.tt = o.sapCo ? "sapCo" : o.xong ? "xong" : "mo";
    return o;
  });
  const xepLop = p0.find((o) => o.bai.loai === "xepLop");
  const daXepLop = !xepLop || xepLop.xong;
  const batDau = daXepLop ? c.batDauTu || null : null;
  const maChuDe = gt.chang.flatMap((ch) => ch.chuDe.map((cd) => cd.ma));
  /* Chủ đề trước điểm bắt đầu được bỏ qua (mở, không chặn). "khoi": bỏ qua cả đường chính. */
  const viTriBatDau = batDau === "khoi" ? maChuDe.length : Math.max(0, maChuDe.indexOf(batDau));

  const chang = gt.chang.map((ch) => {
    const chuDe = ch.chuDe.map((cd) => {
      const boQua = maChuDe.indexOf(cd.ma) < viTriBatDau;
      const ds = loc(cd.bai);
      const cu = (duoi) => {
        const b = ds.find((x) => laTienIchChuDe(x) && x.ma.endsWith(duoi));
        if (!b) return null;
        const o = { bai: b, noi: { phan: "tienIch", chuDe: cd.ma, chang: ch.ma }, baiTap: [], xong: false, sapCo: !b.khoi?.length, tl: null };
        tienIch.push(o);
        return o;
      };
      const tuDanhGia = cu("-tu-danh-gia"), tongKet = cu("-tong-ket");
      const bai = ds.filter((b) => !laTienIchChuDe(b)).map((b) => them(b, { phan: "chuDe", chuDe: cd.ma, chang: ch.ma, boQua }));
      /* Chủ đề chưa xuất bản bài tập nào: cả chủ đề « Đang soạn », không mở lẻ bài chỉ có phần đọc. */
      if (bai.some((o) => o.nhap) && !bai.some((o) => o.baiTap.length)) for (const o of bai) { o.sapCo = true; o.xong = false; }
      const kd = cd.dauVao?.length ? tinhBai({ ma: `${cd.ma}-dau-vao`, baiTap: cd.dauVao }, c) : null;
      const hocNhanh = !boQua && !!kd?.xong && kd.tl !== null && kd.tl + 1e-9 >= NGUONG_HOC_NHANH;
      if (hocNhanh) for (const o of bai) if (o.bai.loai !== "kiemTra") o.noi.hocNhanh = true;
      return { cd, boQua, hocNhanh, bai, tuDanhGia, tongKet };
    });
    const boQuaChang = chuDe.every((x) => x.boQua);
    const kiemTra = ch.kiemTra ? them(ch.kiemTra, { phan: "kiemTraChang", chang: ch.ma, boQua: boQuaChang }) : null;
    return { ch, chuDe, kiemTra, boQua: boQuaChang };
  });

  /* Đi một lượt theo thứ tự. */
  let hienTai = null;
  let vipConLuot = false;
  for (const o of chuoi) {
    if (o.sapCo) { o.tt = "sapCo"; continue; }
    if (o.xong) { o.tt = "xong"; continue; }
    if (o.noi.boQua || o.noi.hocNhanh || (c.moHet && hienTai)) { o.tt = "mo"; continue; }
    if (!hienTai) {
      o.tt = "hienTai"; hienTai = o;
      vipConLuot = !!c.laVip && !laCong(o.bai);
      continue;
    }
    if (sachMoBai(c.moSach, o.bai, o.noi)) { o.tt = "mo"; continue; }
    if (vipConLuot) { o.tt = "mo"; vipConLuot = false; continue; }
    o.tt = "khoa";
  }

  const tomChuDe = (x) => {
    const coNd = x.bai.filter((o) => o.tt !== "sapCo");
    const xongN = coNd.filter((o) => o.tt === "xong").length;
    const kt = [...x.bai].reverse().find((o) => o.bai.loai === "kiemTra" && o.tt !== "sapCo");
    let tt;
    if (!coNd.length) tt = "sapCo";
    else if (kt ? kt.tt === "xong" : xongN === coNd.length) tt = "xong";
    else if (coNd.some((o) => o.tt === "hienTai" || o.tt === "mo" || o.tt === "xong")) tt = "dang";
    else tt = "khoa";
    for (const o of [x.tuDanhGia, x.tongKet]) if (o) o.tt = o.sapCo || tt === "sapCo" ? "sapCo" : tt === "khoa" ? "khoa" : "mo";
    /* Thanh tiến độ (chủ dự án 08/12): CHỈ là tỉ lệ để vẽ thanh, giao diện không in ra chữ số. */
    return { ...x, tt, tienDo: coNd.length ? xongN / coNd.length : 0 };
  };
  const changTom = chang.map((x) => ({ ...x, chuDe: x.chuDe.map(tomChuDe) }));

  const duongXong = !chuoi.some((o) => o.tt === "hienTai" || o.tt === "khoa");
  const ktCuoi = changTom[changTom.length - 1]?.kiemTra;
  const moKhoi = !!c.moHet || batDau === "khoi" || (duongXong && !!ktCuoi && ktCuoi.tt === "xong");
  const khoi = (k) => k && { ...k, tt: moKhoi ? "mo" : "khoa", bai: loc(k.bai).map((b) => {
    /* Trong khối luyện tự do: bài nào cũng mở cùng lúc, không có « bài đang tới lượt ». */
    const o = { bai: b, noi: { phan: "khoi", khoi: k.ma }, ...tinhBai(b, c) };
    return { ...o, tt: !moKhoi ? "khoa" : o.sapCo ? "sapCo" : o.xong ? "xong" : "mo" };
  }) };
  const khoiB = khoi(gt.khoiB), khoiC = khoi(gt.khoiC);
  const baiKhoi = [...(khoiB?.bai || []), ...(khoiC?.bai || [])];

  return {
    daXepLop,
    batDau,
    phan0: { ...gt.phan0, bai: p0 },
    chang: changTom,
    khoiB,
    khoiC,
    hienTai,
    timBai: (ma) => chuoi.find((o) => o.bai.ma === ma) || p0.find((o) => o.bai.ma === ma) || baiKhoi.find((o) => o.bai.ma === ma) || tienIch.find((o) => o.bai.ma === ma) || null,
  };
}

/* Một bài có mở được không (để chặn cả khi mở thẳng bằng đường dẫn). */
export const moDuoc = (o) => !!o && (o.tt === "xong" || o.tt === "hienTai" || o.tt === "mo");

/* Thẻ nổi bật DUY NHẤT của trang chủ đề (31/12): bài đang tới lượt; bài đó ở chủ đề khác thì lấy bài đã mở đầu tiên. */
export const baiNoiBat = (bai) => bai.find((o) => o.tt === "hienTai") || bai.find((o) => o.tt === "mo") || null;

/* Chặng dừng ngay sau một chủ đề: { chuDe } hoặc { kiemTra } giữa chặng, bỏ qua phần đang soạn; null khi hết. */
export function sauChuDe(r, ma) {
  const ds = r.chang.flatMap((c) => [...c.chuDe.map((x) => ({ chuDe: x, tt: x.tt, ma: x.cd.ma })), ...(c.kiemTra ? [{ kiemTra: c.kiemTra, tt: c.kiemTra.tt }] : [])]);
  const i = ds.findIndex((x) => x.ma === ma);
  return i < 0 ? null : ds.slice(i + 1).find((x) => x.tt !== "sapCo") || null;
}

/* « Học tiếp » / « Bài tiếp theo » (23/12, chủ dự án): luôn sang bài NGAY SAU bài vừa học theo thứ tự giáo trình,
   hết chủ đề thì sang bài kiểm tra chặng hoặc chủ đề kế, kể cả khi học sinh đã nhảy cóc xa hơn (trước đây nhảy tới
   `hienTai`, tức bài đang dở ở chủ đề khác). Bài đang soạn thì bỏ qua. Bài ngay sau còn khoá: ở lại bài này nếu
   chưa xong, xong rồi thì về bài đang chờ. Hết Phần 0 thì vào `hienTai` (nơi bài xếp lớp đã chọn).
   Trả null khi không còn gì để học. */
export function baiKeSau(r, ma) {
  /* Khối B, C: bài sau trong khối, hết thì null (nơi gọi về trang khối). */
  for (const k of [r.khoiB, r.khoiC]) {
    const j = k?.bai.findIndex((o) => o.bai.ma === ma) ?? -1;
    if (j >= 0) return k.bai.slice(j + 1).find(moDuoc) || null;
  }
  const p0 = r.phan0.bai;
  const trongP0 = p0.some((o) => o.bai.ma === ma);
  const ds = trongP0 ? p0 : r.chang.flatMap((c) => [...c.chuDe.flatMap((x) => x.bai), ...(c.kiemTra ? [c.kiemTra] : [])]);
  const i = ds.findIndex((o) => o.bai.ma === ma);
  if (i < 0) return r.hienTai;
  const sau = ds.slice(i + 1).find((o) => o.tt !== "sapCo");
  if (moDuoc(sau)) return sau;
  if (sau && ds[i].tt !== "xong") return ds[i];
  return r.hienTai;
}

/* Khối B: gợi ý kỹ năng nên luyện trước (25/12/2026), từ điểm các bài kiểm tra giữa chặng.
   Kỹ năng đọc từ mã bài tập (gta<cấp>kt<chặng><kỹ năng><bản>). Đọc: máy chấm; Nói: điểm nhận xét AI, máy chủ đã
   cộng vào `hist`; Viết: `diemViet` { exId: tỉ lệ } đọc riêng từ phiếu chấm AI, vì `hist` không có.
   Mỗi kỹ năng lấy trung bình các chặng có điểm. Cần ít nhất hai kỹ năng có điểm mới so được; chênh dưới
   `CHENH_KY_NANG` thì coi như ngang nhau, không gọi tên kỹ năng nào yếu. Kỹ năng đã học hết bài trong khối
   thì nhường cho kỹ năng thấp điểm kế tiếp.
   Trả { tt: "goiY" | "deu" | "thieu" | "het", ky, bai, chuaCo: [kỹ năng chưa có điểm] }. */
export const KY_NANG_DELF = ["nghe", "doc", "viet", "noi"];
export const CHENH_KY_NANG = 0.05;
export const kyKiemTra = (id) => /^gt(?:a[12]|b1)kt\d(nghe|doc|viet|noi)/.exec(id)?.[1] || null;
export function goiYKyNang(r, hist, diemViet = {}) {
  const gom = Object.fromEntries(KY_NANG_DELF.map((k) => [k, []]));
  for (const c of r.chang) for (const e of c.kiemTra?.baiTap || []) {
    const ky = kyKiemTra(e.id);
    if (!ky) continue;
    const x = ky === "viet" ? diemViet[e.id] ?? null : tiLe(hist?.[e.id]);
    if (Number.isFinite(x)) gom[ky].push(x);
  }
  const co = KY_NANG_DELF.filter((k) => gom[k].length)
    .map((ky) => ({ ky, tl: gom[ky].reduce((a, b) => a + b, 0) / gom[ky].length })).sort((a, b) => a.tl - b.tl);
  const chuaCo = KY_NANG_DELF.filter((k) => !gom[k].length);
  if (co.length < 2) return { tt: "thieu", ky: null, bai: null, chuaCo };
  if (co[co.length - 1].tl - co[0].tl + 1e-9 < CHENH_KY_NANG) return { tt: "deu", ky: null, bai: null, chuaCo };
  for (const { ky } of co) {
    const bai = r.khoiB?.bai.find((o) => o.bai.ma.startsWith(`${r.khoiB.ma}-${ky}-`) && o.tt === "mo");
    if (bai) return { tt: "goiY", ky, bai, chuaCo };
  }
  return { tt: "het", ky: null, bai: null, chuaCo };
}

/* « Ôn theo kỹ năng » (cây kỹ năng nhỏ A1) chỉ hiện khi MỌI kỹ năng nhỏ có ít nhất `duKien` bài
   (quyết định chủ dự án 08/12). `soBai(kn)` do nơi gọi đếm (baiCuaKyNang). */
export const duBaiOnKyNang = (cayCap, soBai) => Object.values(cayCap).flat().every((kn) => soBai(kn) >= (kn.duKien || 0));

/* ── Trạng thái một chặng trên bản đồ (01/01/2027) ──
   Khoá = chưa chủ đề nào mở và bài kiểm tra chặng cũng chưa mở. */
export const xongChang = (ch) => ch.chuDe.every((x) => x.tt === "xong") && (!ch.kiemTra || ch.kiemTra.tt === "xong");
export const khoaChang = (ch) => ch.chuDe.every((x) => x.tt === "khoa" || x.tt === "sapCo") && !(ch.kiemTra && moDuoc(ch.kiemTra));
/* DUY NHẤT một chặng « Bạn đang ở đây »: nơi có bài đang tới lượt; không có thì chặng đầu tiên đang học dở. */
export const maChangNay = (r) => (r.chang.find((c) => c.ch.ma === r.hienTai?.noi?.chang)
  || r.chang.find((c) => c.chuDe.some((x) => x.tt === "dang")) || r.chang[0])?.ch.ma;
