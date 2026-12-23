#!/usr/bin/env node
/* Kiểm cây Luyện tập theo trình độ: dữ liệu cây và luật tiến trình.
 * Lỗi đáng sợ nhất là NGÕ CỤT: một bước không làm được chặn mọi bước sau. */
import { KY_NANG } from "../src/content/luyenTap/kyNang.js";
import { KY_NANG_TCF, GHI_CHU_TCF } from "../src/content/luyenTap/kyNangTCF.js";
import { CAP_TCF, CAP_DO, KY_LON, tinhKyNho, duongKyLon, dsBaiKyNho, tongCap, capMacDinh, baiCuaKyNang, timKyNho, khoaThuTu, gopDiemNoi, baiTiepTheo, NGUONG_DAT } from "../src/shared/tienTrinhLuyenTap.js";
import { chonDeXuat } from "../src/shared/deXuat.js";
import { tinhMuc, mucTcf, capMoSan } from "../src/shared/tienDoHoc.js";
import { TAT_CA } from "../src/content/nguPhap/index.js";
import { readFileSync } from "node:fs";
import { hangTuTiLe, hangBai, hangKyNho, hangSau, tinhKyLon, tinhCap, THANG_HANG } from "../src/shared/hangLuyenTap.js";

let dau = 0, rot = 0;
const ca = (ten, dung) => { if (dung) dau++; else { rot++; console.log("  RỚT:", ten); } };

const moi = Object.values(KY_NANG).flatMap((c) => Object.values(c).flat());
ca("đủ 6 trình độ", CAP_DO.join() === "A1,A2,B1,B2,C1,C2");
ca("đủ 112 kỹ năng nhỏ", moi.length === 112);
ca("mã không trùng", new Set(moi.map((k) => k.ma)).size === moi.length);
ca("mỗi trình độ đủ 4 kỹ năng lớn", CAP_DO.every((c) => KY_LON.every((k) => KY_NANG[c][k]?.length > 0)));
ca("tên đủ ba thứ tiếng", moi.every((k) => k.vi && k.fr && k.en));
ca("không có dấu gạch dài", moi.every((k) => ![k.vi, k.fr, k.en].join().includes("—")));
ca("mã khớp vị trí trong cây", moi.every((k) => timKyNho(k.ma)?.kn === k));
ca("số bài kế hoạch hợp lệ", moi.every((k) => k.duKien > 0 && k.bai.length <= k.duKien));
ca("mỗi kỹ năng có bài miễn phí trong kế hoạch", moi.every((k) => k.mienPhi > 0 && k.mienPhi <= k.duKien));
/* Cây TCF (16/11): một « trình độ » TCF, đủ bốn kỹ năng, tra được bằng cùng hàm với DELF. */
const tcf = Object.values(KY_NANG_TCF.TCF).flat();
ca("TCF đủ 4 kỹ năng lớn", KY_LON.every((k) => KY_NANG_TCF.TCF[k]?.length > 0));
ca("TCF mã khớp vị trí", tcf.every((k) => timKyNho(k.ma)?.kn === k && k.ma.startsWith("TCF-")));
ca("TCF tên đủ ba thứ tiếng, không gạch dài", tcf.every((k) => k.vi && k.fr && k.en && ![k.vi, k.fr, k.en].join().includes("—")));
ca("TCF mỗi kỹ năng nhỏ có mẹo", tcf.every((k) => GHI_CHU_TCF[k.ma]));
ca("TCF không lẫn vào dải trình độ DELF", !CAP_DO.includes(CAP_TCF));
ca("TCF chọn được làm trình độ", capMacDinh(CAP_TCF, "B1", [], {}) === CAP_TCF);
ca("TCF chưa có bài thì không có ngõ cụt", tongCap(CAP_TCF, [], {}, () => false).tiepTheo === null);
const baiTcf = [{ id: "t1", kyNang: "TCF-PE-1", questions: [] }];
ca("bài gắn meta.kyNang TCF hiện trên đường", duongKyLon(CAP_TCF, "PE", baiTcf, {}, () => false)[0].buoc === "hienTai");
const ids = moi.flatMap((k) => k.bai).concat(tcf.flatMap((k) => k.bai));
ca("một bài không nằm ở hai kỹ năng", new Set(ids).size === ids.length);

/* Dựng một cây giả từ kỹ năng A1 Nghe: mỗi kỹ năng một bài. */
const ds = KY_NANG.A1.CO;
const ex = ds.map((k, i) => ({ id: "x" + i, level: "A1", kyNang: k.ma, questions: [] }));
const xong = (id, best = 9, max = 10) => ({ [id]: { best, max, tries: 1, at: 1 } });
const buoc = (hist, bk, bai = ex) => duongKyLon("A1", "CO", bai, hist, bk).map((o) => o.buoc).join();

ca("chưa làm gì: bước 1 hiện tại, còn lại khoá", buoc({}).startsWith("hienTai,khoa,khoa"));
ca("chỉ có một bước hiện tại", buoc({}).split(",").filter((b) => b === "hienTai").length === 1);
ca("đạt bước 1 thì mở bước 2", buoc(xong("x0")).startsWith("xong,hienTai,khoa"));
ca("dưới 70% thì chưa sang bước sau", buoc(xong("x0", 6, 10)).startsWith("hienTai,khoa"));
ca("đúng 70% là đạt", tinhKyNho({ ...ds[0], bai: [] }, ex, xong("x0", 7, 10)).muc === "dat");

/* Ngõ cụt 1: kỹ năng chưa có bài không được chặn. */
const thieu = ex.filter((e) => e.id !== "x0");
ca("kỹ năng chưa có bài không chặn bước sau", buoc({}, undefined, thieu).startsWith("sapCo,hienTai"));
/* Ngõ cụt 2: bài trả phí bị khoá không được chặn. */
ca("bài khoá phí không chặn bước sau", buoc({}, (e) => e.id === "x0").startsWith("vip,hienTai"));
ca("bước VIP vẫn đếm được số bài khoá", tinhKyNho({ ...ds[0], bai: [] }, ex, {}, () => true).phi.length === 1);
ca("VIP không có bài khoá", tinhKyNho({ ...ds[0], bai: [] }, ex, {}).phi.length === 0);
/* Ngõ cụt 3: bài tự luận không có điểm vẫn tính là xong. */
ca("bài không có điểm vẫn qua được", buoc({ x0: { best: 0, max: 0, tries: 1 } }).startsWith("xong,hienTai"));
ca("bản ghi cũ best = -1 không tính điểm", tinhKyNho({ ...ds[0], bai: [] }, ex, { x0: { best: -1, max: 10, tries: 1 } }).tb === null);
ca("chưa có lượt nào thì chưa tính xong", tinhKyNho({ ...ds[0], bai: [] }, ex, { x0: { best: 9, max: 10, tries: 0 } }).muc === "chua");
ca("luôn có đường đi khi còn bài chưa đạt", tongCap("A1", ex, {}).tiepTheo?.kn.ma === "A1-CO-1");
ca("xong hết thì không còn bước tiếp theo", tongCap("A1", ex, Object.assign({}, ...ex.map((e) => xong(e.id)))).tiepTheo === null);

/* Đặc quyền VIP: không phải mở kỹ năng nhỏ lần lượt. */
const buocVip = (hist) => duongKyLon("A1", "CO", ex, hist, undefined, true).map((o) => o.buoc);
ca("VIP: không còn bước khoá", !buocVip({}).includes("khoa"));
ca("VIP: các bước sau mở sẵn, bước gợi ý vẫn là một", buocVip({}).join().startsWith("hienTai,tuDo,tuDo") && buocVip({}).filter((b) => b === "hienTai").length === 1);
ca("VIP: đạt bước sau khi chưa làm bước trước", buocVip(xong("x2")).join().startsWith("hienTai,tuDo,xong"));
ca("VIP: truyền qua tongCap", tongCap("A1", ex, {}, undefined, true).cacKy.find((k) => k.ky === "CO").duong[1].buoc === "tuDo");
ca("VIP: bước gợi ý vẫn bắt đầu từ đầu đường", tongCap("A1", ex, {}, undefined, true).tiepTheo?.kn.ma === "A1-CO-1");
ca("VIP: học sinh thường vẫn bị khoá", buoc({}).includes("khoa") && !buoc({}).includes("tuDo"));
const lamNhay = xong(ex[ex.length - 1].id);
ca("VIP: nhảy cóc không tính là đủ chứng nhận", !tinhKyLon(duongKyLon("A1", "CO", ex, lamNhay, undefined, true), lamNhay).du);

/* Thứ tự khi mở bài từ ngoài cây: Thư viện, ô tìm kiếm. */
const kt = (e, hist = {}, bk, vip, bai = ex) => khoaThuTu(e, bai, hist, bk, vip);
ca("ngoài cây: bài của bước hiện tại mở được", kt(ex[0]) === null);
ca("ngoài cây: bước chưa tới lượt bị chặn, chỉ về bước phải làm", kt(ex[1])?.loai === "buoc" && kt(ex[1])?.kn.ma === ds[0].ma);
ca("ngoài cây: chưa đạt 70% thì bước sau vẫn chặn", kt(ex[1], xong("x0", 6, 10))?.loai === "buoc");
ca("ngoài cây: đạt bước trước thì mở", kt(ex[1], xong("x0")) === null);
ca("ngoài cây: VIP không vướng thứ tự bước", kt(ex[1], {}, undefined, true) === null);
ca("ngoài cây: bài đã làm điểm thấp ở bước khoá vẫn mở lại được", kt(ex[3], xong("x3", 5, 10)) === null);
ca("ngoài cây: bài khoá phí để tường phí lo", kt(ex[1], {}, () => true) === null);
ca("ngoài cây: bài không thuộc cây không bị chặn", kt({ id: "z", level: "A1", skill: "Grammaire" }) === null);
const baNoi = [{ id: "n1", kyNang: ds[0].ma }, { id: "n2", kyNang: ds[0].ma }];
ca("ngoài cây: bài sau trong kỹ năng bị chặn", kt(baNoi[1], {}, undefined, false, baNoi)?.loai === "bai");
ca("ngoài cây: VIP vẫn theo thứ tự bài trong kỹ năng", kt(baNoi[1], {}, undefined, true, baNoi)?.loai === "bai");
ca("ngoài cây: xong bài trước thì mở bài sau", kt(baNoi[1], xong("n1"), undefined, false, baNoi) === null);
/* Không ngõ cụt: mọi bài bị chặn đều chỉ tới một bước đang làm được. */
ca("ngoài cây: không có ngõ cụt", ex.every((e) => { const k = kt(e); return !k || duongKyLon("A1", "CO", ex, {}).find((o) => o.kn.ma === k.kn.ma).buoc === "hienTai"; }));

/* Điểm bài nói. */
const gop = (s, m, d) => { const k = gopDiemNoi(s, m, d); return `${k.score}/${k.max}`; };
ca("điểm nói: cộng các câu, thang 10", gop(0, 0, [8, 6]) === "14/20");
ca("điểm nói: gộp với câu chấm máy cùng thang", gop(3, 5, [10]) === "40/60");
ca("điểm nói: câu chưa chấm không thành 0", gop(0, 0, [9, undefined, null, "cho"]) === "9/10");
ca("điểm nói: không chấm được câu nào thì không có điểm, không ngõ cụt", gopDiemNoi(0, 0, [null]).max === 0);
ca("điểm nói: giá trị ngoài thang bị bỏ", gop(0, 0, [11, -1, 7]) === "7/10");

/* Gợi ý ở trang chủ không được chứa bài chưa tới lượt. */
const coCau = ex.map((e) => ({ ...e, questions: [{}], skill: "Écoute" }));
const boQuaKhoa = (e) => !!khoaThuTu(e, coCau, {});
const goiY = chonDeXuat({ practice: coCau, hist: {}, skills: [], level: "A1", goal: "DELF A1", boQua: boQuaKhoa }).map((x) => x.ex.id);
ca("gợi ý: chỉ còn bài mở được", goiY.join() === "x0");
ca("gợi ý: không truyền boQua thì như cũ", chonDeXuat({ practice: coCau, hist: {}, skills: [], level: "A1", goal: "DELF A1" }).length === 4);

/* Thứ tự bài trong kỹ năng nhỏ. */
const hai = [{ id: "a" }, { id: "b" }, { id: "c" }];
const o2 = { bai: hai };
const tt = (hist, bk) => dsBaiKyNho(o2, hist, bk).map((b) => b.tt).join();
ca("chỉ bài đầu mở", tt({}) === "tiepTheo,khoa,khoa");
ca("xong bài đầu mở bài hai", tt(xong("a")) === "xong,tiepTheo,khoa");
ca("bài khoá phí không chặn bài sau", tt({}, (e) => e.id === "a") === "phi,tiepTheo,khoa");

ca("bài gắn qua meta không bị đếm hai lần", baiCuaKyNang({ ma: "M", bai: ["a"] }, [{ id: "a", kyNang: "M" }]).length === 1);
ca("trình độ: chọn tay thắng hồ sơ", capMacDinh("B1", "A2", [], {}) === "B1");
ca("trình độ: rơi về hồ sơ", capMacDinh(null, "A2", [], {}) === "A2");
ca("trình độ: giá trị lạ về A1", capMacDinh("xyz", "Débutant", [], {}) === "A1");
ca("trình độ: theo bài vừa làm", capMacDinh(null, null, [{ id: "a", level: "B2" }], xong("a")) === "B2");

/* Hạng S, A, B, C, D, F và chứng nhận. */
ca("hạng: đủ sáu bậc, giảm dần", THANG_HANG.map((h) => h.hang).join("") === "SABCDF" && THANG_HANG.every((h, i, a) => !i || h.tu < a[i - 1].tu));
ca("hạng: B đúng bằng ngưỡng Đạt của tiến trình", THANG_HANG.find((h) => h.hang === "B").tu === NGUONG_DAT);
ca("hạng: đúng mốc", [[1, "S"], [0.95, "S"], [0.94, "A"], [0.85, "A"], [0.84, "B"], [7 / 10, "B"], [0.69, "C"], [0.6, "C"], [0.59, "D"], [0.5, "D"], [0.49, "F"], [0, "F"]].every(([x, h]) => hangTuTiLe(x) === h));
ca("hạng: không có điểm thì không có hạng", hangTuTiLe(null) === null && hangBai({ best: 0, max: 0, tries: 1 }) === null && hangBai({ best: -1, max: 10, tries: 1 }) === null);
ca("hạng bài: lấy điểm cao nhất", hangBai({ best: 9, max: 10, tries: 3 }) === "A");
ca("hạng sau: còn bao nhiêu", hangSau(0.9)?.hang === "S" && hangSau(0.9)?.con === 5 && hangSau(0.95) === null && hangSau(0.3)?.hang === "D");
const haiBai = [{ id: "h1", kyNang: ds[0].ma }, { id: "h2", kyNang: ds[0].ma }];
const oHai = (hist) => tinhKyNho(ds[0], haiBai, hist);
ca("hạng kỹ năng: làm một phần thì chưa có hạng", hangKyNho(oHai(xong("h1"))) === null);
ca("hạng kỹ năng: làm đủ thì có hạng", hangKyNho(oHai({ ...xong("h1"), ...xong("h2", 7) })) === "B");
ca("hạng kỹ năng: tự luận không có hạng", hangKyNho(oHai({ ...xong("h1", 0, 0), ...xong("h2", 0, 0) })) === null);
const heDu = Object.assign({}, ...ex.map((e) => xong(e.id)));
const kl = (bai, hist, bk) => tinhKyLon(duongKyLon("A1", "CO", bai, hist, bk), hist);
ca("chứng nhận: đạt mọi kỹ năng nhỏ thì nhận, kèm hạng", kl(ex, heDu).du && kl(ex, heDu).hang === "A");
ca("chứng nhận: thiếu một kỹ năng thì chưa", !kl(ex, Object.assign({}, ...ex.slice(1).map((e) => xong(e.id)))).du);
ca("chứng nhận: dưới Đạt thì chưa", !kl(ex, Object.assign({}, ...ex.map((e) => xong(e.id, 5)))).du);
ca("chứng nhận: kỹ năng đang soạn thì chưa, dù đường đi không chặn", kl(ex.slice(0, -1), heDu).sapCo === 1 && !kl(ex.slice(0, -1), heDu).du);
ca("chứng nhận: kỹ năng chỉ có bài VIP không chặn", kl(ex, heDu, (e) => e.id === ex[ex.length - 1].id).du);
ca("chứng nhận: chưa làm gì thì chưa", !kl(ex, {}).du);
ca("chứng nhận: thời điểm là lần làm mới nhất", kl(ex, { ...heDu, ...{ [ex[0].id]: { best: 9, max: 10, tries: 1, at: 7 } } }).luc === 7);
ca("chứng nhận trình độ: đủ bốn kỹ năng lớn mới nhận", !tinhCap("A1", ex, heDu, () => false).du && tinhCap("A1", ex, heDu, () => false).kyLon.find((k) => k.ky === "CO").du);
const caCap = Object.values(KY_NANG.A1).flat().map((k) => ({ id: "c" + k.ma, level: "A1", kyNang: k.ma, questions: [] }));
const viet = (e) => timKyNho(e.kyNang).ky === "PE" || timKyNho(e.kyNang).ky === "PO";
const capDu = tinhCap("A1", caCap, Object.assign({}, ...caCap.map((e) => (viet(e) ? xong(e.id, 0, 0) : xong(e.id)))), () => false);
ca("chứng nhận trình độ: Viết, Nói không điểm vẫn hoàn thành, hạng từ Nghe, Đọc", capDu.du && capDu.hang === "A" && capDu.kyLon.find((k) => k.ky === "PE").hang === null);

/* Bài tiếp theo ở màn kết quả (03/11): bước 1 có hai bài a, b; các bước sau mỗi bước một bài. */
const tiepCay = [{ id: "a", level: "A1", kyNang: ds[0].ma, thuTu: 1, questions: [] }, { id: "b", level: "A1", kyNang: ds[0].ma, thuTu: 2, questions: [] }, ...ex.slice(1)];
const tiep = (id, hist, bk, vip) => baiTiepTheo(tiepCay.find((e) => e.id === id), tiepCay, hist, bk, vip)?.id ?? null;
ca("bài tiếp theo: bài kế trong cùng kỹ năng", tiep("a", xong("a")) === "b");
ca("bài tiếp theo: điểm chưa kịp lưu vẫn ra bài kế", tiep("a", {}) === "b");
ca("bài tiếp theo: xong kỹ năng thì sang bước sau", tiep("b", { ...xong("a"), ...xong("b") }) === "x1");
ca("bài tiếp theo: chưa đạt thì không nhảy sang bước đang khoá", tiep("b", { ...xong("a", 5), ...xong("b", 5) }) === null);
ca("bài tiếp theo: VIP thì sang bước sau dù chưa đạt", tiep("b", { ...xong("a", 5), ...xong("b", 5) }, undefined, true) === "x1");
ca("bài tiếp theo: bỏ qua bài khoá phí", tiep("a", xong("a"), (e) => e.id === "b") === "x1");
ca("bài tiếp theo: bài ngoài cây thì không có", baiTiepTheo({ id: "z", questions: [] }, tiepCay, {}) === null);
ca("bài tiếp theo: gợi ý không bao giờ vướng thứ tự", ["a", "b"].every((id) => { const h = xong(id); const t = baiTiepTheo(tiepCay.find((e) => e.id === id), tiepCay, h); return !t || khoaThuTu(t, tiepCay, h) === null; }));

/* Điểm F chặn (03/11): bài dưới 50% không mở bài sau, không cho đạt kỹ năng, không gợi ý đi tiếp. */
ca("F: bài sau khoá, nhớ bài F nào chặn", dsBaiKyNho(o2, xong("a", 4)).map((b) => b.tt).join() === "xong,khoa,khoa" && dsBaiKyNho(o2, xong("a", 4))[1].doF?.id === "a");
ca("F: đúng 50% là D, không chặn", tt(xong("a", 5)) === "xong,tiepTheo,khoa");
ca("F: làm lại lên D thì mở (lấy điểm cao nhất)", tt({ a: { best: 6, max: 10, tries: 2, at: 1 } }) === "xong,tiepTheo,khoa");
ca("F: bài tự luận không điểm không bao giờ là F", tt(xong("a", 0, 0)) === "xong,tiepTheo,khoa");
ca("F: bài khoá phí không tính, bài F vẫn chặn sau nó", tt(xong("a", 2), (e) => e.id === "b") === "xong,phi,khoa");
ca("F: kỹ năng chưa đạt dù trung bình từ 70%", (() => { const bon = ["f1", "f2", "f3", "f4"].map((id) => ({ id, kyNang: ds[0].ma })); const h = { ...xong("f1", 4), ...xong("f2", 10), ...xong("f3", 10), ...xong("f4", 10) }; const o = tinhKyNho(ds[0], bon, h); return o.tb >= NGUONG_DAT && o.muc === "dang" && o.baiF.length === 1 && hangKyNho(o) === null; })());
ca("F: không gợi ý bài tiếp theo, kể cả VIP", tiep("a", xong("a", 3)) === null && tiep("b", { ...xong("a"), ...xong("b", 3) }, undefined, true) === null);
ca("F: mở thẳng từ Thư viện cũng bị chặn, kèm bài F", kt(tiepCay[1], xong("a", 3), undefined, true, tiepCay)?.doF?.id === "a");

/* « Đã học tới đâu » ở trang Tiến độ học tập (23/12): số phải khớp từng mục, hỏng khác với 0. */
{
  const np = TAT_CA.filter((b) => b.cap === "A2");
  const bt = ["A2-CO-1", "A2-CO-1", "TCF-CO-1"].map((kyNang, i) => ({ id: "td" + i, level: "A2", kyNang, thuTu: i }));
  const d = {
    baiHoc: [np[0].ma, "a1-khong-co-that"], bai: bt, hist: { td0: { best: 9, max: 10, tries: 1 } }, khoa: [],
    man: [{ id: "x", cap: "A2", bat: true }, { id: "y", cap: "A2", bat: true }, { id: "z", cap: "A2", bat: false }],
    sao: [{ ma_man: "man:x", sao: 2 }, { ma_man: "man:y", sao: 0 }, { ma_man: "trum:a", sao: 3 }],
  };
  const m = (x, cap = "A2") => Object.fromEntries(tinhMuc(x, cap).map((o) => [o.ma, o]));
  const a = m(d);
  ca("Đã học tới đâu: ngữ pháp đếm đúng bài và gợi ý bài kế", a.ngu_phap.xong === 1 && a.ngu_phap.tong === np.length && a.ngu_phap.tiep.den.endsWith("/" + np[1].ma));
  ca("Đã học tới đâu: lộ trình bỏ màn tắt, màn 0 sao, thử thách", a.lo_trinh.xong === 1 && a.lo_trinh.tong === 2);
  const tc = tongCap("A2", bt, d.hist, () => false);
  ca("Đã học tới đâu: luyện thi khớp cây Luyện thi", a.luyen_thi.xong === tc.baiXong && a.luyen_thi.tong === tc.soBai && a.luyen_thi.tong === 2);
  ca("Đã học tới đâu: bài khoá phí không thành việc kế tiếp", m({ ...d, khoa: ["td0", "td1"] }).luyen_thi.tiep === null);
  ca("Đã học tới đâu: chưa có bài thì không hiện, không báo đã xong", !m(d, "C1").luyen_thi);
  const h = m({ ...d, baiHoc: null, sao: null, hist: null });
  ca("Đã học tới đâu: đọc hỏng là null, không phải 0", [h.ngu_phap, h.tu_vung, h.lo_trinh, h.luyen_thi].every((x) => x.xong === null));
  ca("Đã học tới đâu: TCF chỉ hiện khi đã bắt đầu", mucTcf(d) === null && mucTcf({ ...d, hist: { td2: { best: 1, max: 2, tries: 1 } } })?.xong === 1);
  ca("Đã học tới đâu: trình độ mở sẵn", capMoSan("B1", "A2") === "B1" && capMoSan("Débutant", "A2") === "A2" && capMoSan(null, null) === "A1");
  const ma = readFileSync("src/screens/student/TienBoVip.jsx", "utf8");
  ca("Đã học tới đâu: hiện cho cả tài khoản không VIP", (ma.match(/<TienDoHoc /g) ?? []).length === 2);
  ca("Đã học tới đâu: chỉ đọc kết quả của chính mình", (readFileSync("src/shared/docTienDoHoc.js", "utf8").match(/\.eq\("user_id", uid\)/g) ?? []).length === 2);
}

console.log(`check:luyentap: ${dau} đạt, ${rot} rớt`);
process.exit(rot ? 1 : 0);
