import React, { useEffect, useMemo, useRef, useState } from "react";
import { Gavel, Scale, BookOpen, Check, ChevronLeft, ChevronRight, Undo2, MessageCircleQuestion, FileText, Flag, Ban, CheckCheck, Feather, Lock, Play, CloudOff, RotateCcw, Award, CircleHelp } from "lucide-react";
import { tr } from "../../../shared/i18n.jsx";
import { phat } from "../../../shared/amThanh.js";
import { Leon } from "../../../shared/leon.jsx";
import { LUAT, CHUONG, VU_TOA, BOI_THAM } from "../../../content/troChoi/phienToa.js";
import { LUAT_DICH, THICH_DICH, VAI_DICH, VU_DICH } from "../../../content/troChoi/phienToaDich.js";
import { PhaoGiay } from "../doVui/Minette.jsx";
import { useKhung, useKetQua } from "../khungTroChoi.jsx";
import BoLuat from "./BoLuat.jsx";
import HuongDanToa from "./HuongDanToa.jsx";
import { NhanChung, Corbeau, BoiThamMat, ThanhUyTin } from "./NhanVat.jsx";
import { HO_TRONG, KHANG_CAO, capBac, capKe, soThang, vuMo, luatDaMo, gopHoSo, ghiTk, taoKhangCao, vanHopLe, vuCuaVan } from "./hoSo.js";
import { UY_TIN_DAU, SO_BOI_THAM, PHIEU_THANG, DIEM_NHAT, DIEM_UY_TIN, THUONG_THANG, SO_HOI, DIEM_MAU, gioConLai, taoBoiTham, apSuKien, demPhieu, laThuan, laLoiHop, dapCorbeau, giayCorbeau, dongHien, trinhDung, chuongCo, tachDong, viTriLoi, dongDaSua, chamDung, chonTuDe, chonLuat, chonSua, khopSua, giayDoc, thangToa, diemCuoi } from "./luat.js";

import { ngauNhien } from "../../../shared/ngauNhien.js";
import { useMoHet } from "../../../shared/moHet.js";
/* Phiên toà (31/10): tranh tụng theo nhịp. Nhân chứng khai từng dòng, người chơi hô OBJECTION rồi đi ba nhát:
   chỉ từ sai, viện điều luật, sửa lại. Hỏi thêm làm lộ dòng khai ẩn, trình tang vật phá mâu thuẫn; cả hai không bắt buộc nhưng thêm phiếu.
   Sau mỗi nhân chứng Maître Corbeau phản đối ngược, cuối phiên là bài biện hộ rồi bảy bồi thẩm bỏ phiếu.
   Bản 60 giây cũ vẫn ở DungSai, chọn ở chế độ « Phiên nhanh ». */
/* Hồ sơ ghi ở máy trước, rồi đẩy lên máy chủ nếu được (migration 177), nên chưa chạy migration thì trò vẫn chơi được. */
const KHOA_HO = "mcf-phien-toa-ho-so-v1", KHOA_VAN = "mcf-phien-toa-van-v1", KHOA_HD = "mcf-phien-toa-da-xem-hd";
const daXemHd = () => { try { return localStorage.getItem(KHOA_HD) === "1"; } catch { return true; } };
/* Phần dùng chung có bản fr, en ở phienToaDich.js; lời giải từng câu giữ tiếng Việt như các trò khác. */
const dichVu = (v, truong) => (VU_DICH[v.id]?.[truong] ? tr(v[truong], ...VU_DICH[v.id][truong]) : v[truong]);
const dichVai = (vai) => (VAI_DICH[vai] ? tr(vai, ...VAI_DICH[vai]) : vai);
const NHAN_BH = () => [tr("Mở đầu", "Ouverture", "Opening"), tr("Lập luận chính", "Argument principal", "Main argument"), tr("Lời kết", "Conclusion", "Conclusion")];
const docHo = () => { try { return { ...HO_TRONG, cho: [], ...JSON.parse(localStorage.getItem(KHOA_HO)) }; } catch { return { ...HO_TRONG, cho: [] }; } };
const ghiHo = (h) => { try { localStorage.setItem(KHOA_HO, JSON.stringify(h)); } catch { /* bỏ qua */ } };
const docVan = () => { try { const v = JSON.parse(localStorage.getItem(KHOA_VAN)); return vanHopLe(v) ? v : null; } catch { return null; } };
const ghiVan = (v) => { try { if (v) localStorage.setItem(KHOA_VAN, JSON.stringify(v)); else localStorage.removeItem(KHOA_VAN); } catch { /* bỏ qua */ } };
const nen = "relative mt-6 overflow-hidden rounded-[2rem] bg-[#1d0f17] bg-[radial-gradient(ellipse_at_top,#6b1730_0,transparent_62%)] p-4 text-white sm:p-5";
const nutChinh = "cursor-pointer rounded-full border-0 bg-amber-400 px-6 py-2.5 font-sans text-sm font-extrabold text-[#2a1020]";

const LoiLeon = ({ cam = "lam-viec", children }) => (
  <div className="mcf-cau-vao mt-3 flex items-start gap-3">
    <Leon cam={cam} size={54} className="shrink-0" />
    <p className="m-0 rounded-3xl rounded-tl-md bg-white/10 px-4 py-3 text-sm leading-relaxed">{children}</p>
  </div>
);

/* Bảy bồi thẩm: ai đang tin bạn thì quay mặt về bạn, viền vàng. */
const BoiTham = ({ bt }) => {
  const phieu = demPhieu(bt);
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
      <div className="flex items-center gap-1.5" role="img" aria-label={tr(`${phieu}/${SO_BOI_THAM} bồi thẩm nghiêng về bạn`, `${phieu}/${SO_BOI_THAM} jurés pour vous`, `${phieu}/${SO_BOI_THAM} jurors for you`)}>
        {BOI_THAM.map((b) => { const t = laThuan(bt[b.ma]); return <span key={b.ma} title={b.ten} className={`mcf-pt-ghe rounded-full p-[3px] ${t ? "bg-amber-400" : "bg-white/15"}`}><span className={t ? "" : "block opacity-60"}><BoiThamMat bt={b} thuan={t} size={30} /></span></span>; })}
      </div>
      <span className="flex items-center gap-3 text-[11px] font-semibold text-white/80" aria-hidden>
        <span className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full bg-amber-400" />{tr("Tin bạn", "Vous croit", "Believes you")}</span>
        <span className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full bg-white/30" />{tr("Chưa tin", "Pas convaincu", "Not convinced")}</span>
      </span>
    </div>
  );
};

/* `dau` (15/11, PvP): { vu } = vụ của người thách, đối thủ vào thẳng vụ đó; {} = người thách tự chọn
   (không có vụ kháng cáo: vụ đó dựng từ lỗi riêng nên đối thủ không chơi lại được). Không đọc/ghi phiên dở. */
export default function PhienToa({ muc = "vua", he, onXong, kho, dau = null }) {
  const moHet = useMoHet();
  const dsVu = useMemo(() => VU_TOA.filter((v) => v.muc === muc), [muc]);
  const [vu, setVu] = useState(dsVu[0]);
  const [buoc, setBuoc] = useState("chonVu");       // chonVu | mo | khai | phan | tang | boLuat | luat | sua | sauLoi | corbeau | chuyen | bienHo | bauPhieu | ket
  const [nc, setNc] = useState(0);              // nhân chứng đang khai
  const [d, setD] = useState(0);                // dòng đang khai
  const [daPha, setDaPha] = useState({});       // "nc:id": lời khai đã bị phá, hoặc mâu thuẫn đã bị phá
  const [daHoi, setDaHoi] = useState({});       // { nc: { chỉ số dòng: true } }
  const [luotHoi, setLuotHoi] = useState(SO_HOI);
  const [tang, setTang] = useState(() => vu.tangVat);
  const [hoiLuc, setHoiLuc] = useState(null);   // câu luật sư vừa hỏi
  const [bt, setBt] = useState(() => taoBoiTham(dsVu[0]));     // điểm tin của bảy bồi thẩm
  const [cI, setCI] = useState(0);              // lượt phản đối của Corbeau
  const [cKq, setCKq] = useState(null);         // true | false sau khi đáp
  const [bI, setBI] = useState(0);              // lượt của bài biện hộ
  const [bChon, setBChon] = useState(null);     // câu vừa chọn cho bài biện hộ
  const [baiNoi, setBaiNoi] = useState([]);
  const batDauC = useRef(0);
  const [ho, setHo] = useState(HO_TRONG);       // { vu, tk }: hồ sơ luật sư
  const [vanDo, setVanDo] = useState(null);     // phiên dở tìm thấy lúc mở trò
  const [may, setMay] = useState(kho ? "cho" : "ok");
  const [boLuatVe, setBoLuatVe] = useState("khai");   // màn quay về khi đóng Bộ luật
  const [xemHd, setXemHd] = useState(() => !daXemHd());
  const gioDong = useRef({ k: "", con: 0 });    // mức Khó: giờ còn lại của dòng đang khai
  const tk = useRef({});                        // { luat: [dung, sai] } của phiên này
  const uid = useRef(null), choGui = useRef(undefined), henGui = useRef(null);
  const [uy, setUy] = useState(UY_TIN_DAU);
  const [bao, setBao] = useState(null);         // lời toà sau mỗi lượt: { cam, chu }
  const [no, setNo] = useState(0);              // tăng mỗi lần hô OBJECTION để chữ đập lại từ đầu
  const [dsLuat, setDsLuat] = useState([]);
  const [dsSua, setDsSua] = useState([]);
  const [go, setGo] = useState("");
  const [ketQua, setKetQua] = useState(null);   // { luat, sua } của lỗi vừa phá
  const kq = useRef({ diem: 0, dung: 0, tong: 0 });
  const { tam, bao: doc, ghiSai } = useKhung();
  /* Tạm dừng thì dời mốc giờ của Corbeau đi đúng bằng lúc nghỉ. */
  useEffect(() => { if (!tam) return undefined; const luc = Date.now(); return () => { batDauC.current += Date.now() - luc; }; }, [tam]);

  const N = vu.nhanChung[nc], ds = useMemo(() => dongHien(N, daHoi[nc]), [N, daHoi, nc]);
  const dong = ds[d], khoa = `${nc}:${dong.id}`, daSua = !!dong.loi && !!daPha[khoa], daMau = !!dong.mau && !!daPha[khoa];
  const conLoi = ds.some((x) => x.loi && !daPha[`${nc}:${x.id}`]);
  const tuDe = useMemo(() => chonTuDe(dong), [dong]);
  const phieu = demPhieu(bt);
  const nhanThang = vu.nhanThang ?? "Non coupable", nhanThua = vu.nhanThua ?? "Coupable";
  const su = (...ds) => setBt((b) => ds.reduce(apSuKien, b));
  const cauC = N.doiDap?.[cI], dsBH = useMemo(() => vu.bienHo.map((b) => [...b.pa].sort(() => ngauNhien() - 0.5)), [vu]);
  const gioC = giayCorbeau(he?.gio ?? 1);

  const sangLuotMoi = () => { if (nc + 1 < vu.nhanChung.length) setBuoc("chuyen"); else if (vu.bienHo.length) { setBI(0); setBChon(null); setBuoc("bienHo"); } else { phat("nop"); setBuoc("bauPhieu"); } };
  const ghiLuat = (ma, ok) => { tk.current = ghiTk(tk.current, ma, ok); };
  const moVu = (v) => { phat("lat"); setVu(v); setTang(v.tangVat); setBt(taoBoiTham(v)); setBuoc("mo"); };
  useEffect(() => {
    const v = dau?.vu && VU_TOA.find((x) => x.id === dau.vu);
    if (v) moVu(v);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const choiTiep = (x) => {
    const v = vuCuaVan(x);
    setVu(v); setNc(x.nc); setD(x.d); setDaPha(x.daPha); setDaHoi(x.daHoi); setLuotHoi(x.luotHoi); setTang(x.tang); setUy(x.uy); setBt(x.bt);
    setCI(x.cI); setCKq(x.cKq); setBI(x.bI); setBaiNoi(x.baiNoi); setBChon(x.bChon ? v.bienHo[x.bI].pa.find((c) => c.van === x.bChon) ?? null : null);
    setDsLuat(x.dsLuat); setDsSua(x.dsSua); setKetQua(x.ketQua); kq.current = x.kq; tk.current = x.tk; batDauC.current = Date.now();
    phat("tiep"); setBuoc(x.buoc);
  };

  /* Mở trò: lấy phiên mới nhất giữa máy và máy chủ, đẩy các phiên còn nợ lên. Dữ liệu của tài khoản khác trên trình duyệt thì bỏ qua. */
  useEffect(() => {
    const m = docHo();
    if (!kho) { setHo(m); setVanDo(dau ? null : docVan()); return undefined; }
    let song = true;
    kho.doc().then((r) => {
      if (!song) return;
      if (!r || r.loi) { setMay("loi"); setHo(m); setVanDo(dau ? null : docVan()); return; }
      uid.current = r.uid; setMay("ok");
      const cho = m.chu && m.chu !== r.uid ? [] : m.cho, hoMoi = gopHoSo({ vu: r.vu, tk: r.tk }, cho);
      setHo(hoMoi); ghiHo({ ...hoMoi, cho, chu: r.uid });
      const v = docVan(), vMay = v?.nguoi && v.nguoi !== r.uid ? null : v, sv = vanHopLe(r.van) ? r.van : null;
      setVanDo(dau ? null : !sv ? vMay : !vMay || (sv.luc ?? 0) >= (vMay.luc ?? 0) ? sv : vMay);
      if (cho.length) kho.luuKet(cho).then((k) => {
        if (k?.loi) { setMay("loi"); return; }
        const sau = { vu: k.vu, tk: k.tk }; setHo(sau); ghiHo({ ...sau, cho: [], chu: r.uid });
      });
    });
    return () => { song = false; };
  }, [kho]);

  /* Ghi máy ngay, ghi máy chủ sau một nhịp. Đang chọn từ hay xem tang vật thì lưu thành lúc nghe khai,
     còn đã qua nhát đầu thì giữ nguyên bước để không được chấm lại. */
  const guiVan = (v) => { choGui.current = undefined; kho?.luu(v).then((r) => setMay(r?.loi ? "loi" : "ok")); };
  useEffect(() => {
    if (buoc === "chonVu" || buoc === "mo" || dau) return;
    const b = buoc === "phan" || buoc === "tang" || buoc === "boLuat" ? "khai" : buoc;
    const v = { ban: 1, muc, luc: Date.now(), nguoi: uid.current, vuId: vu.id, vuKc: vu.id === KHANG_CAO ? vu : undefined, buoc: b, nc, d, daPha, daHoi, luotHoi, tang, uy, bt, cI, cKq, bI, bChon: bChon?.van ?? null, baiNoi, dsLuat, dsSua, ketQua, kq: kq.current, tk: tk.current };
    ghiVan(v);
    if (kho) { choGui.current = v; clearTimeout(henGui.current); henGui.current = setTimeout(() => guiVan(v), 1500); }
  }, [buoc, nc, d, daPha, daHoi, uy, bt, cI, cKq, bI, bChon]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => { clearTimeout(henGui.current); if (choGui.current !== undefined) kho?.luu(choGui.current); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const xongPhien = (thang_, diem_) => {
    clearTimeout(henGui.current); choGui.current = undefined; ghiVan(null); kho?.luu(null);
    const e = { ma: `${Date.now().toString(36)}${ngauNhien().toString(36).slice(2, 8)}`, vu: vu.id, thang: thang_, phieu, diem: diem_, tk: tk.current };
    const m = docHo(), cho = [...m.cho, e].slice(-30), sau = gopHoSo(ho, [e]);
    ghiHo({ ...sau, cho, chu: uid.current ?? m.chu });
    kho?.luuKet([e]).then((k) => { if (k?.loi) return; const c = docHo(); ghiHo({ vu: k.vu, tk: k.tk, cho: c.cho.filter((x) => x.ma !== e.ma), chu: c.chu }); });
  };
  const matUy = (chu) => {
    const m = uy - 1;
    setUy(m); phat("sai"); su("nham");
    if (m <= 0) { setBuoc("ket"); return true; }
    setBao({ cam: "co-len", chu });
    return false;
  };
  const tiep = () => {
    setBao(null); setHoiLuc(null);
    if (d + 1 < ds.length) { setD(d + 1); return; }
    ketThamVan();
  };
  const ketThamVan = () => {
    if (conLoi) {
      setD(0);
      if (muc === "de") setBao({ cam: "suy-nghi", chu: tr("Còn sơ hở chưa bị phát hiện. Nhân chứng khai lại từ đầu.", "Il reste une faille. Le témoin reprend.", "A flaw remains. The witness starts over.") });
      else matUy(tr("Bạn để lọt sơ hở, toà mất kiên nhẫn. Nhân chứng khai lại, bạn mất 1 uy tín.", "Une faille vous a échappé : -1 crédibilité.", "You missed a flaw: -1 credibility."));
      return;
    }
    setHoiLuc(null); setBao(null); setCI(0); setCKq(null);
    if (N.doiDap?.length) { batDauC.current = Date.now(); phat("canhBao"); setNo(no + 1); setBuoc("corbeau"); } else sangLuotMoi();
  };
  const traCorbeau = (chapNhan) => {
    if (cKq != null) return;
    const ok = chapNhan != null && dapCorbeau(cauC, chapNhan);
    doc(ok); if (!ok) ghiSai({ fr: cauC.cau, nghe: cauC.dung, nghia: cauC.dung ? tr("Câu này đúng", "Cette phrase est correcte", "This sentence is correct") : tr("Câu này sai", "Cette phrase est fautive", "This sentence is wrong"), giai: cauC.gt });
    kq.current.tong++;
    ghiLuat(cauC.luat, ok);
    if (ok) { kq.current.dung++; kq.current.diem += DIEM_NHAT; phat("dung"); su("doi"); if (Date.now() - batDauC.current < gioC * 500) su("nhanh"); } else { phat("sai"); su("doi_sai"); }
    setCKq(ok);
  };
  const traCMoi = useRef(traCorbeau);
  traCMoi.current = traCorbeau;
  const tiepCorbeau = () => {
    if (cI + 1 < N.doiDap.length) { setCI(cI + 1); setCKq(null); batDauC.current = Date.now(); setNo(no + 1); phat("canhBao"); return; }
    sangLuotMoi();
  };
  const chonBH = (c) => {
    if (bChon) return;
    kq.current.tong++; doc(!c.sai); if (c.sai) ghiSai({ fr: c.van, nghe: false, nghia: tr("Câu này sai", "Cette phrase est fautive", "This sentence is wrong"), giai: c.sai });
    if (c.sai) { phat("sai"); su("sai_cau"); } else { kq.current.dung++; kq.current.diem += DIEM_NHAT; phat("dung"); su(c.tag); }
    setBChon(c); setBaiNoi([...baiNoi, c]);
  };
  const tiepBH = () => {
    if (bI + 1 < vu.bienHo.length) { setBI(bI + 1); setBChon(null); return; }
    phat("nop"); setBuoc("bauPhieu");
  };
  const hoiThem = () => {
    setLuotHoi(luotHoi - 1); setBao(null);
    const i = Number(dong.id);
    if (!dong.them || dong.laThem || daHoi[nc]?.[i]) {
      setHoiLuc(null);
      setBao({ cam: "suy-nghi", chu: tr("Nhân chứng không có gì để nói thêm ở dòng này.", "Le témoin n'a rien à ajouter ici.", "The witness has nothing to add here.") });
      return;
    }
    phat("lat");
    setDaHoi({ ...daHoi, [nc]: { ...daHoi[nc], [i]: true } }); setHoiLuc(dong.them.hoi); setD(d + 1);
    if (dong.them.tang && !tang.includes(dong.them.tang)) {
      setTang([...tang, dong.them.tang]);
      setBao({ cam: "tuyet-voi", chu: tr(`Tang vật mới: ${vu.tang[dong.them.tang].ten}. Mở mục Tang vật để đọc.`, `Nouvelle pièce : ${vu.tang[dong.them.tang].ten}.`, `New exhibit: ${vu.tang[dong.them.tang].ten}.`) });
    }
  };
  const trinh = (id) => {
    kq.current.tong++;
    setBuoc("khai");
    if (!trinhDung(dong, id)) { matUy(tr("Tang vật này không liên quan tới dòng khai đó. Toà bác, mất 1 uy tín.", "Cette pièce ne prouve rien ici : -1 crédibilité.", "That exhibit proves nothing here: -1 credibility.")); return; }
    kq.current.dung++; kq.current.diem += DIEM_MAU; phat("combo"); su("tang");
    setDaPha({ ...daPha, [khoa]: true }); setNo(no + 1);
    setBao({ cam: "tuyet-voi", chu: dong.mau.gt });
  };
  const tiepMoi = useRef(tiep);
  tiepMoi.current = tiep;

  // Đồng hồ của Corbeau: không đáp kịp thì tính như đáp sai.
  useEffect(() => {
    if (buoc !== "corbeau" || cKq != null || tam) return undefined;
    const h = setTimeout(() => traCMoi.current(null), Math.max(0, batDauC.current + gioC * 1000 - Date.now()));
    return () => clearTimeout(h);
  }, [buoc, cI, cKq, gioC, tam]);

  // Mức Khó: lời khai tự chạy, lỡ là qua.
  const giay = giayDoc(daSua ? dongDaSua(dong) : dong.van, he?.gio ?? 1) + (hoiLuc ? 3 : 0);
  useEffect(() => {
    if (buoc !== "khai" || muc !== "kho" || tam) return undefined;
    const k = `${nc}:${d}`;
    if (gioDong.current.k !== k) gioDong.current = { k, con: giay * 1000 };
    const luc = Date.now();
    const t = setTimeout(() => tiepMoi.current(), gioDong.current.con);
    return () => { clearTimeout(t); gioDong.current.con = gioConLai(gioDong.current.con, Date.now() - luc); };
  }, [buoc, muc, nc, d, tam]); // eslint-disable-line react-hooks/exhaustive-deps
  useKetQua(() => {
    const cuoi = buoc === "ket", thang = uy > 0 && thangToa(phieu);
    return { ...kq.current, diem: cuoi ? diemCuoi(kq.current.diem, uy, thang) : kq.current.diem, kieu: vu.id, giu: true, daLam: cuoi || kq.current.tong > 0 };
  });
  /* Ba nhát của một lần phản đối: sai nhát nào thì câu đã sửa vào « Cần ôn lại ». */
  const nhat = (ok) => { doc(ok); if (!ok && dong.loi) ghiSai({ fr: dongDaSua(dong), giai: dong.loi.gt }); };

  const hoPhanDoi = () => { setBao(null); setNo(no + 1); setGo(""); phat("canhBao"); setBuoc("phan"); };
  const chamTu = (k) => {
    kq.current.tong++; nhat(chamDung(dong, k));
    if (!chamDung(dong, k)) {
      setBuoc("khai");
      matUy(dong.loi ? tr("Dòng này có lỗi, nhưng không phải từ đó. Phản đối bị bác, mất 1 uy tín.", "Pas ce mot-là. Objection rejetée : -1 crédibilité.", "Not that word. Overruled: -1 credibility.") : tr("Dòng này không có lỗi. Phản đối bị bác, mất 1 uy tín.", "Cette phrase est correcte. Objection rejetée : -1 crédibilité.", "That line is correct. Overruled: -1 credibility."));
      return;
    }
    kq.current.dung++; kq.current.diem += DIEM_NHAT; phat("dung"); su("tu");
    setDsLuat(chonLuat(dong.loi.luat, muc)); setKetQua({}); setBuoc("luat");
  };
  const vien = (ma) => {
    const ok = ma === dong.loi.luat; nhat(ok);
    kq.current.tong++;
    if (ok) { kq.current.dung++; kq.current.diem += DIEM_NHAT; }
    phat(ok ? "dung" : "sai"); su(ok ? "luat" : "sai_luat"); ghiLuat(dong.loi.luat, ok);
    setKetQua({ luat: ok }); setDsSua(chonSua(dong.loi)); setBuoc("sua");
  };
  const sua = (dap) => {
    const ok = khopSua(dap, dong.loi.dung); nhat(ok);
    kq.current.tong++;
    if (ok) { kq.current.dung++; kq.current.diem += DIEM_NHAT; }
    phat(ok && ketQua.luat ? "combo" : ok ? "dung" : "sai");
    su(ok ? "sua" : "sai_sua"); ghiLuat(dong.loi.luat, ok);
    if (ok && ketQua.luat && laLoiHop(dong.loi.luat)) su("hop");
    setKetQua({ ...ketQua, sua: ok }); setDaPha({ ...daPha, [khoa]: true }); setBuoc("sauLoi");
  };
  const sauLoi = () => {
    setBuoc("khai");
    if (!conLoi) setBao({ cam: "lam-viec", chu: tr("Hết lỗi đang thấy. Bạn có thể hỏi thêm, trình tang vật, hoặc kết thúc thẩm vấn.", "Plus de faute visible. Questionnez encore ou terminez.", "No visible errors left. Ask more or finish.") });
  };
  const moiNhanChung = () => { setNc(nc + 1); setD(0); setBao(null); setHoiLuc(null); setLuotHoi(SO_HOI); setCI(0); setCKq(null); setBuoc("khai"); };

  const dauToa = (
    <div className="mb-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2.5 text-xs font-bold">
      <span lang="fr" className="flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-amber-300"><Scale size={14} />{vu.ten}</span>
      <span className="flex grow items-center justify-between gap-3 sm:grow-0">
        <ThanhUyTin uy={uy} tong={UY_TIN_DAU} nhan={tr("Uy tín", "Crédibilité", "Credibility")} moTa={tr(`Uy tín ${uy}/${UY_TIN_DAU}`, `Crédibilité ${uy}/${UY_TIN_DAU}`, `Credibility ${uy}/${UY_TIN_DAU}`)} />
        <span className="tabular-nums">{kq.current.diem} {tr("điểm", "pts", "pts")}</span>
      </span>
      <div className="w-full"><BoiTham bt={bt} /></div>
    </div>
  );
  const nguoiKhai = (loi) => (
    <div className="flex items-center gap-3">
      <NhanChung key={`${nc}-${loi}`} ten={N.ten} loi={loi} />
      <div className="min-w-0"><p lang="fr" className="m-0 text-sm font-extrabold">{N.ten}</p><p className="m-0 text-xs text-white/70">{dichVai(N.vai)} · {tr("dòng", "ligne", "line")} {d + 1}/{ds.length}</p></div>
    </div>
  );
  const toGiay = (noiDung, them = "") => <div className={`mt-3 rounded-sm bg-[#fbf6ea] px-5 py-4 text-[#1f2937] shadow-[0_12px_26px_rgba(0,0,0,0.4)] ${them}`}>{noiDung}</div>;

  if (xemHd) return <div className={nen}><HuongDanToa onDong={() => { setXemHd(false); try { localStorage.setItem(KHOA_HD, "1"); } catch { /* bỏ qua */ } }} /></div>;
  if (buoc === "boLuat") return <div className={nen}><BoLuat muc={muc} daMo={luatDaMo(ho)} tk={ho.tk} onDong={() => setBuoc(boLuatVe)} /></div>;

  if (buoc === "tang") return (
    <div className={nen}>
      {dauToa}
      <p className="m-0 text-sm font-extrabold text-amber-300">{tr("Trình tang vật nào cho dòng khai này?", "Quelle pièce présenter ?", "Which exhibit do you present?")}</p>
      {toGiay(<p lang="fr" className="m-0 text-base font-semibold">{daSua ? dongDaSua(dong) : dong.van}</p>)}
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        {tang.map((id) => (
          <button key={id} type="button" onClick={() => trinh(id)} className="mcf-cau-vao flex cursor-pointer gap-3 rounded-xl border-2 border-solid border-[#a08868] bg-[#fbf6ea] p-3 text-left font-sans text-[#2a1020] hover:-translate-y-0.5">
            <FileText size={20} className="mt-0.5 shrink-0 text-[#7f1d1d]" />
            <span><span lang="fr" className="block text-sm font-extrabold">{vu.tang[id].ten}</span><span lang="fr" className="block text-sm">{vu.tang[id].van}</span>{muc === "de" && <span className="block text-xs text-[#6b5a45]">{vu.tang[id].dich}</span>}</span>
          </button>
        ))}
      </div>
      <p className="m-0 mt-3 text-center text-xs text-white/75">{tr("Trình sai mất 1 uy tín. Chỉ xem thì bấm Thu lại.", "Une pièce hors sujet coûte 1 crédibilité.", "A wrong exhibit costs 1 credibility.")}</p>
      <div className="mt-3 text-center"><button type="button" onClick={() => setBuoc("khai")} className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border-0 bg-white/10 px-4 py-2 font-sans text-xs font-bold text-white"><Undo2 size={14} />{tr("Thu lại", "Reprendre", "Take back")}</button></div>
    </div>
  );

  if (buoc === "chonVu") {
    const cap = capBac(ho), ke = capKe(ho), kc = dau ? null : taoKhangCao(ho.tk, muc);
    return (
      <div className={nen}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="m-0 text-xs font-bold uppercase tracking-[0.3em] text-amber-300">{tr("Hồ sơ luật sư", "Votre dossier", "Your record")}</p>
            <p lang="fr" className="m-0 mt-1 flex items-center gap-2 text-xl font-black"><Award size={20} className="text-amber-300" />{cap.ten}</p>
            <p className="m-0 text-xs text-white/75">{tr(`Thắng ${soThang(ho)}/${VU_TOA.length} vụ`, `${soThang(ho)}/${VU_TOA.length} affaires gagnées`, `${soThang(ho)}/${VU_TOA.length} cases won`)}{ke ? <> · {tr(`còn ${ke.tu - soThang(ho)} vụ nữa lên`, `encore ${ke.tu - soThang(ho)} pour`, `${ke.tu - soThang(ho)} more to`)} <span lang="fr">{ke.ten}</span></> : ""}</p>
          </div>
          <span className="flex gap-2">
            <button type="button" onClick={() => setXemHd(true)} className="flex cursor-pointer items-center gap-2 rounded-full border-0 bg-white/15 px-4 py-2 font-sans text-xs font-extrabold text-white hover:bg-white/25"><CircleHelp size={15} />{tr("Cách chơi", "Règles", "How to play")}</button>
            <button type="button" onClick={() => { setBoLuatVe("chonVu"); setBuoc("boLuat"); }} className="flex cursor-pointer items-center gap-2 rounded-full border-0 bg-white/15 px-4 py-2 font-sans text-xs font-extrabold text-white hover:bg-white/25"><BookOpen size={15} />{tr("Bộ luật", "Le Code", "The Code")}</button>
          </span>
        </div>
        {may === "loi" && <p className="m-0 mt-3 flex items-center gap-2 rounded-xl bg-white/10 px-3 py-2 text-xs text-white/80"><CloudOff size={14} className="shrink-0" />{tr("Chưa nối được máy chủ, hồ sơ tạm lưu trên trình duyệt này.", "Serveur injoignable : progression gardée sur ce navigateur.", "Server unreachable: progress is kept in this browser.")}</p>}
        {vanDo && (vanDo.muc === muc
          ? <button type="button" onClick={() => choiTiep(vanDo)} className="mt-3 flex w-full cursor-pointer items-center gap-3 rounded-xl border-0 bg-amber-400 p-3 text-left font-sans text-[#2a1020]"><Play size={20} className="shrink-0" /><span className="min-w-0 flex-1"><span className="block text-sm font-extrabold">{tr("Tiếp tục phiên dở", "Reprendre l'audience", "Resume the hearing")}</span><span lang="fr" className="block text-xs">{vuCuaVan(vanDo).ten}</span></span></button>
          : <p className="m-0 mt-3 rounded-xl bg-white/10 px-3 py-2 text-xs text-white/80">{tr("Bạn còn một phiên dở ở mức khác. Chọn lại mức đó để chơi tiếp, còn mở vụ ở đây sẽ xoá phiên đó.", "Une audience est en cours à un autre niveau. Ouvrir une affaire ici l'effacera.", "A hearing is in progress at another level. Opening a case here erases it.")}</p>)}
        <p className="m-0 mt-4 text-xs font-bold uppercase tracking-[0.2em] text-amber-300">{tr("Hồ sơ trên bàn", "Affaires au rôle", "Cases on the docket")}</p>
        <div className="mt-2 grid gap-3">
          {dsVu.map((v, k) => {
            const mo = moHet || vuMo(v, ho), kq_ = ho.vu[v.id];
            return (
              <button key={v.id} type="button" disabled={!mo} onClick={() => moVu(v)} className={`mcf-cau-vao flex items-center gap-3 rounded-xl border-2 border-solid border-[#a08868] bg-[#fbf6ea] p-3 text-left font-sans text-[#2a1020] ${mo ? "cursor-pointer hover:-translate-y-0.5" : "cursor-not-allowed opacity-55"}`} style={{ animationDelay: `${k * 0.08}s` }}>
                {mo ? <FileText size={22} className="shrink-0 text-[#7f1d1d]" /> : <Lock size={22} className="shrink-0 text-[#6b5a45]" />}
                <span className="min-w-0 flex-1"><span lang="fr" className="block text-base font-extrabold">{v.ten}</span><span className="block text-xs">{mo ? <>{dichVu(v, "chuDe")} · {tr(`${v.nhanChung.length} nhân chứng`, `${v.nhanChung.length} témoins`, `${v.nhanChung.length} witnesses`)}</> : tr("Thắng vụ trước để mở", "Gagnez l'affaire précédente", "Win the previous case")}</span></span>
                {kq_?.thang ? <span className="mcf-dong shrink-0 rounded-md border-2 border-double border-[#b91c1c] px-1.5 py-0.5 text-[10px] font-black uppercase text-[#b91c1c]">{tr("Thắng", "Gagnée", "Won")} {kq_.phieu}/{SO_BOI_THAM}</span> : mo && <ChevronRight size={18} className="shrink-0" />}
              </button>
            );
          })}
          {kc && <button type="button" onClick={() => moVu(kc)} className="mcf-cau-vao flex cursor-pointer items-center gap-3 rounded-xl border-2 border-dashed border-amber-300 bg-amber-400/15 p-3 text-left font-sans text-white hover:-translate-y-0.5">
            <RotateCcw size={22} className="shrink-0 text-amber-300" />
            <span className="min-w-0 flex-1"><span lang="fr" className="block text-base font-extrabold">{kc.ten}</span><span className="block text-xs text-white/80">{tr("Ôn đúng điều bạn hay sai:", "Vos points faibles :", "Your weak points:")} <span lang="fr">{kc.chuDe}</span></span></span>
            <ChevronRight size={18} className="shrink-0" />
          </button>}
        </div>
      </div>
    );
  }

  if (buoc === "mo") return (
    <div className={nen}>
      <p className="m-0 text-center text-xs font-bold uppercase tracking-[0.3em] text-amber-300">La cour</p>
      <h2 lang="fr" className="m-0 mt-2 text-center text-2xl font-extrabold">{vu.ten}</h2>
      <LoiLeon>{dichVu(vu, "mo")}</LoiLeon>
      <ol className="m-0 mt-4 grid list-none gap-2 p-0 text-xs leading-snug text-white/85 sm:grid-cols-3">
        {[tr("Chỉ đúng từ sai trong lời khai.", "Montrez le mot fautif.", "Point at the wrong word."), tr("Viện đúng điều luật bị vi phạm.", "Citez le bon article.", "Cite the right article."), tr("Sửa lại cho đúng.", "Corrigez la phrase.", "Correct the sentence.")].map((x, k) => (
          <li key={k} className="flex gap-2 rounded-xl bg-white/10 p-2.5"><span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-amber-400 text-[11px] font-black text-[#2a1020]">{k + 1}</span>{x}</li>
        ))}
      </ol>
      <div className="mt-3 flex items-center gap-3 rounded-xl bg-black/25 p-2.5"><Corbeau size={52} /><p className="m-0 text-xs leading-snug text-white/85">{tr("Maître Corbeau, luật sư bên kia, sẽ phản đối ngược lại bạn. Có lúc ông ấy đúng, có lúc chỉ là dọa.", "Maître Corbeau vous répliquera. Parfois il a raison, parfois il bluffe.", "Maître Corbeau will object back. Sometimes he's right, sometimes he bluffs.")}</p></div>
      <div className="mt-3 flex flex-wrap justify-center gap-1">{BOI_THAM.map((b) => <span key={b.ma} title={`${b.ten}: ${tr(b.thich, ...THICH_DICH[b.ma])}`}><BoiThamMat bt={b} size={36} /></span>)}</div>
      <p className="m-0 mt-2 text-center text-xs text-white/75">{tr(`Bảy bồi thẩm mỗi người coi trọng một điều, cần ${PHIEU_THANG}/${SO_BOI_THAM} phiếu để thắng. Phản đối nhầm mất 1 uy tín, hết ${UY_TIN_DAU} uy tín là thua phiên.`, `Sept jurés, chacun ses priorités. Il faut ${PHIEU_THANG}/${SO_BOI_THAM} voix.`, `Seven jurors, each with their priorities. You need ${PHIEU_THANG}/${SO_BOI_THAM} votes.`)}</p>
      <div className="mt-4 text-center"><button type="button" onClick={() => { phat("batDau"); setBuoc("khai"); }} className={nutChinh}><Gavel size={16} className="mr-2 inline" />{tr("Khai mạc phiên toà", "Ouvrir l'audience", "Open the hearing")}</button></div>
    </div>
  );

  if (buoc === "khai") return (
    <div className={nen}>
      {dauToa}
      {nguoiKhai(daMau)}
      {hoiLuc && <p lang="fr" className="mcf-cau-vao m-0 mt-3 ml-auto w-fit rounded-2xl rounded-br-sm bg-amber-400/90 px-3 py-1.5 text-sm font-bold text-[#2a1020]">{hoiLuc}</p>}
      {/* Hai nút lật dòng nằm hai bên lời khai, ngón cái với tới ngay trên điện thoại. */}
      <div className="mt-3 flex items-center gap-2">
        {muc !== "kho" && <button type="button" disabled={d === 0} onClick={() => { setBao(null); setD(d - 1); }} aria-label={tr("Dòng trước", "Ligne précédente", "Previous line")} className={`grid h-11 w-11 shrink-0 place-items-center rounded-full border-0 bg-white/15 text-white ${d === 0 ? "cursor-not-allowed opacity-40" : "cursor-pointer"}`}><ChevronLeft size={20} /></button>}
      {toGiay(<>
        <p key={dong.id} lang="fr" className={`mcf-cau-vao m-0 text-lg font-semibold leading-snug ${daSua ? "text-emerald-800" : daMau ? "text-red-800 line-through" : ""}`}>{daSua ? dongDaSua(dong) : dong.van}</p>
        {muc === "de" && <p className="m-0 mt-2 text-sm text-[#6b5a45]">{dong.dich}</p>}
        {daMau && <span key={no} className="mcf-dong mt-2 inline-block rounded-md border-4 border-double border-red-700 px-2 py-0.5 text-xs font-black uppercase tracking-widest text-red-700">{tr("Mâu thuẫn", "Contradiction", "Contradiction")}</span>}
      </>, "!mt-0 min-w-0 flex-1")}
        {muc !== "kho" && <button type="button" onClick={tiep} aria-label={tr("Dòng sau", "Ligne suivante", "Next line")} className="grid h-11 w-11 shrink-0 cursor-pointer place-items-center rounded-full border-0 bg-white/15 text-white"><ChevronRight size={20} /></button>}
      </div>
      {muc === "kho" && <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/15" aria-hidden><div key={`${nc}-${d}`} className="mcf-pt-gio h-full bg-amber-400" style={{ animationDuration: `${giay}s`, animationDelay: gioDong.current.k === `${nc}:${d}` ? `${(gioDong.current.con - giay * 1000) / 1000}s` : undefined }} /></div>}
      {bao && <LoiLeon cam={bao.cam}>{bao.chu}</LoiLeon>}
      <div className="mt-4 text-center">
        <button type="button" disabled={daSua} onClick={hoPhanDoi} className={`w-full rounded-xl sm:w-auto border-0 bg-red-600 px-7 py-3 font-sans text-lg font-black tracking-widest text-white shadow-[0_6px_0_#7f1d1d] active:translate-y-1 active:shadow-none ${daSua ? "cursor-not-allowed opacity-40" : "cursor-pointer"}`}>OBJECTION!</button>
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
        <button type="button" disabled={luotHoi < 1} onClick={hoiThem} className={`flex items-center gap-1.5 rounded-full border-0 min-h-11 px-4 py-2 font-sans text-[13px] font-extrabold ${luotHoi < 1 ? "cursor-not-allowed bg-white/5 text-white/30" : "cursor-pointer bg-sky-500/30 text-white hover:bg-sky-500/50"}`}><MessageCircleQuestion size={14} />{tr("Hỏi thêm", "Presser", "Press")} ({luotHoi})</button>
        <button type="button" disabled={daMau} onClick={() => { setBao(null); setBuoc("tang"); }} className={`flex items-center gap-1.5 rounded-full border-0 min-h-11 px-4 py-2 font-sans text-[13px] font-extrabold ${daMau ? "cursor-not-allowed bg-white/5 text-white/30" : "cursor-pointer bg-white/15 text-white hover:bg-white/25"}`}><FileText size={14} />{tr("Tang vật", "Pièces", "Exhibits")} ({tang.length})</button>
        {muc !== "kho" && <button type="button" onClick={() => { setBoLuatVe("khai"); setBuoc("boLuat"); }} className="flex cursor-pointer items-center gap-1.5 rounded-full border-0 bg-white/15 min-h-11 px-4 py-2 font-sans text-[13px] font-extrabold text-white hover:bg-white/25"><BookOpen size={14} />{tr("Bộ luật", "Le Code", "The Code")}</button>}
        {!conLoi && <button type="button" onClick={ketThamVan} className="flex cursor-pointer items-center gap-1.5 rounded-full border-0 bg-amber-400 min-h-11 px-4 py-2 font-sans text-[13px] font-extrabold text-[#2a1020]"><Flag size={14} />{tr("Kết thúc thẩm vấn", "Fin de l'interrogatoire", "End questioning")}</button>}
      </div>
    </div>
  );

  if (buoc === "phan") return (
    <div className={nen}>
      <span key={no} aria-hidden className="mcf-pt-obj pointer-events-none absolute inset-x-0 top-1/3 z-10 text-center text-5xl font-black tracking-wider text-red-500 sm:text-7xl">OBJECTION!</span>
      {dauToa}
      {nguoiKhai(false)}
      <p className="m-0 mt-3 text-sm font-extrabold text-amber-300">1 · {tr("Từ nào sai?", "Quel mot est fautif ?", "Which word is wrong?")}</p>
      {toGiay(<div lang="fr" className="flex flex-wrap gap-x-1.5 gap-y-2 text-lg font-semibold">
        {muc === "de"
          ? tachDong(dong.van).map((t, k) => <span key={k}>{t.chu}</span>)
          : tachDong(dong.van).map((t, k) => <button key={k} type="button" onClick={() => chamTu(k)} className="cursor-pointer rounded-md border-0 bg-transparent px-1 font-sans text-lg font-semibold text-[#1f2937] underline decoration-dotted decoration-[#a08868] underline-offset-4 hover:bg-amber-200">{t.chu}</button>)}
      </div>)}
      {muc === "de" && <div className="mt-3 flex flex-wrap justify-center gap-2">{tuDe.map((t) => <button key={t.k} type="button" lang="fr" onClick={() => chamTu(t.k)} className="cursor-pointer rounded-xl border-0 bg-white/15 px-5 py-2.5 font-sans text-base font-bold text-white hover:bg-white/25">{t.goc}</button>)}</div>}
      <div className="mt-4 text-center"><button type="button" onClick={() => setBuoc("khai")} className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border-0 bg-white/10 px-4 py-2 font-sans text-xs font-bold text-white"><Undo2 size={14} />{tr("Rút phản đối", "Retirer l'objection", "Withdraw")}</button></div>
    </div>
  );

  if (buoc === "luat") return (
    <div className={nen}>
      {dauToa}
      <p className="m-0 text-sm font-extrabold text-amber-300">2 · {tr(`Từ « ${dong.loi.tu} » phạm điều luật nào?`, `Quel article cite-t-on contre « ${dong.loi.tu} » ?`, `Which article does "${dong.loi.tu}" break?`)}</p>
      {muc === "kho"
        ? <div className="mt-3 max-h-[60vh] overflow-y-auto rounded-xl bg-[#fbf6ea] p-3 text-[#2a1020]">
            {chuongCo(dsLuat).map((c) => (
              <section key={c} className="mb-3 last:mb-0">
                <h3 lang="fr" className="m-0 text-xs font-black uppercase tracking-wider text-[#7f1d1d]">{CHUONG[c]}</h3>
                <div className="mt-1 grid gap-1 sm:grid-cols-2">{dsLuat.filter((ma) => LUAT[ma].chuong === c).map((ma) => <button key={ma} type="button" lang="fr" onClick={() => vien(ma)} className="cursor-pointer rounded-lg border-0 bg-transparent px-2 py-1.5 text-left font-sans text-sm font-bold text-[#2a1020] hover:bg-amber-200">{LUAT[ma].so}. {LUAT[ma].ten}</button>)}</div>
              </section>
            ))}
          </div>
        : <div className="mt-3 grid gap-3">
            {dsLuat.map((ma) => (
              <button key={ma} type="button" onClick={() => vien(ma)} className="mcf-cau-vao flex cursor-pointer gap-3 rounded-xl border-2 border-solid border-[#a08868] bg-[#fbf6ea] p-3 text-left font-sans text-[#2a1020] hover:-translate-y-0.5">
                <BookOpen size={20} className="mt-0.5 shrink-0 text-[#7f1d1d]" />
                <span><span lang="fr" className="block text-sm font-extrabold">Article {LUAT[ma].so} · {LUAT[ma].ten}</span><span className="block text-xs leading-snug">{tr(LUAT[ma].mo, ...LUAT_DICH[ma])}</span></span>
              </button>
            ))}
          </div>}
    </div>
  );

  if (buoc === "sua") return (
    <div className={nen}>
      {dauToa}
      <p className="m-0 flex items-center gap-2 text-sm font-extrabold text-amber-300">3 · {tr("Sửa lại cho đúng", "Corrigez", "Correct it")}</p>
      {toGiay(<p lang="fr" className="m-0 text-lg font-semibold">{tachDong(dong.van).map((t, k) => <React.Fragment key={k}>{k === viTriLoi(dong) ? <span className="rounded bg-red-200 px-1 text-red-800 line-through">{t.chu}</span> : t.chu}{" "}</React.Fragment>)}</p>)}
      {!ketQua.luat && <LoiLeon cam="co-len">{tr(`Điều luật đúng là Article ${LUAT[dong.loi.luat].so}: ${LUAT[dong.loi.luat].mo}`, `Le bon article est le ${LUAT[dong.loi.luat].so} : ${LUAT_DICH[dong.loi.luat][0]}`, `The right article is ${LUAT[dong.loi.luat].so}: ${LUAT_DICH[dong.loi.luat][1]}`)}</LoiLeon>}
      {muc === "kho"
        ? <form className="mt-4 flex gap-2" onSubmit={(e) => { e.preventDefault(); if (go.trim()) sua(go); }}>
            <input autoFocus lang="fr" value={go} onChange={(e) => setGo(e.target.value)} autoComplete="off" spellCheck={false} aria-label={tr("Từ đúng", "Le mot correct", "The correct word")} className="min-w-0 flex-1 rounded-xl border-2 border-solid border-amber-300 bg-[#fbf6ea] px-4 py-2.5 font-sans text-base font-bold text-[#1f2937] outline-none" />
            <button type="submit" className={nutChinh}>{tr("Nộp", "Valider", "Submit")}</button>
          </form>
        : <div className="mt-4 flex flex-wrap justify-center gap-2">{dsSua.map((x) => <button key={x} type="button" lang="fr" onClick={() => sua(x)} className="cursor-pointer rounded-xl border-0 bg-white/15 px-6 py-2.5 font-sans text-base font-bold text-white hover:bg-white/25">{x}</button>)}</div>}
    </div>
  );

  if (buoc === "sauLoi") return (
    <div className={nen}>
      {ketQua.luat && ketQua.sua && <PhaoGiay />}
      {dauToa}
      {nguoiKhai(true)}
      {toGiay(<>
        <p lang="fr" className="m-0 text-lg font-semibold text-emerald-800">{dongDaSua(dong)}</p>
        <span className="mcf-dong mt-2 inline-block rounded-md border-4 border-double border-red-700 px-2 py-0.5 text-xs font-black uppercase tracking-widest text-red-700">{tr("Lời khai bị bác", "Témoignage rejeté", "Testimony rejected")}</span>
      </>)}
      <LoiLeon cam={ketQua.luat && ketQua.sua ? "tuyet-voi" : "co-len"}>
        {ketQua.luat && ketQua.sua ? tr("Đủ cả ba nhát! ", "Trois coups parfaits ! ", "All three strikes! ") : ""}
        {!ketQua.sua && <>{tr("Dạng đúng là ", "La bonne forme est ", "The right form is ")}<strong lang="fr">{dong.loi.dung}</strong>. </>}
        {dong.loi.gt}
      </LoiLeon>
      <div className="mt-4 text-right"><button type="button" onClick={sauLoi} className={nutChinh}>{tr("Tiếp tục", "Continuer", "Continue")} →</button></div>
    </div>
  );

  if (buoc === "corbeau") return (
    <div className={nen}>
      {cKq == null && <span key={no} aria-hidden className="mcf-pt-obj pointer-events-none absolute inset-x-0 top-1/3 z-10 text-center text-5xl font-black tracking-wider text-violet-400 sm:text-7xl">OBJECTION!</span>}
      {dauToa}
      <div className="flex items-start gap-3">
        <Corbeau cam={cKq == null ? "kieu" : cKq ? "tuc" : "cuoi"} />
        <div className="min-w-0"><p lang="fr" className="m-0 text-sm font-extrabold">Maître Corbeau</p><p lang="fr" className="mcf-cau-vao m-0 mt-1 rounded-3xl rounded-tl-md bg-violet-500/25 px-4 py-2.5 text-sm font-semibold">{cauC.loi}</p>{muc === "de" && <p className="m-0 mt-1 text-xs text-white/70">{cauC.dich}</p>}</div>
      </div>
      {toGiay(<p lang="fr" className="m-0 text-lg font-semibold">{cauC.cau}</p>, cKq === false ? "mcf-rung" : "")}
      {cKq == null
        ? <>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/15" aria-hidden><div key={cI} className="mcf-pt-gio h-full bg-violet-400" style={{ animationDuration: `${gioC}s` }} /></div>
            <p className="m-0 mt-3 text-center text-sm font-extrabold text-amber-300">{tr("Câu này có sai như ông ấy nói không?", "A-t-il raison ?", "Is he right?")}</p>
            <div className="mt-3 flex flex-wrap justify-center gap-3">
              <button type="button" onClick={() => traCorbeau(false)} className="flex cursor-pointer items-center gap-2 rounded-xl border-0 bg-red-600 px-5 py-3 font-sans text-sm font-black text-white shadow-[0_5px_0_#7f1d1d] active:translate-y-1 active:shadow-none"><Ban size={17} />{tr("Câu đúng, bác phản đối", "Rejetée", "Overrule")}</button>
              <button type="button" onClick={() => traCorbeau(true)} className="flex cursor-pointer items-center gap-2 rounded-xl border-0 bg-emerald-700 px-5 py-3 font-sans text-sm font-black text-white shadow-[0_5px_0_#064e3b] active:translate-y-1 active:shadow-none"><CheckCheck size={17} />{tr("Câu sai, nhận lỗi", "Retenue", "Sustain")}</button>
            </div>
          </>
        : <>
            <LoiLeon cam={cKq ? "tuyet-voi" : "co-len"}>{cKq ? tr("Đáp trả chuẩn xác! ", "Bien répondu ! ", "Well answered! ") : tr("Bồi thẩm đoàn không hài lòng. ", "Le jury fronce les sourcils. ", "The jury frowns. ")}{cauC.gt} <span lang="fr" className="font-bold text-amber-300">Article {LUAT[cauC.luat].so}.</span></LoiLeon>
            <div className="mt-4 text-right"><button type="button" onClick={tiepCorbeau} className={nutChinh}>{tr("Tiếp tục", "Continuer", "Continue")} →</button></div>
          </>}
    </div>
  );

  if (buoc === "bienHo") {
    const b = vu.bienHo[bI];
    return (
      <div className={nen}>
        {dauToa}
        <p className="m-0 flex items-center gap-2 text-sm font-extrabold text-amber-300"><Feather size={16} />{tr("Bài biện hộ", "La plaidoirie", "Closing speech")} {bI + 1}/{vu.bienHo.length} · {NHAN_BH()[bI]}</p>
        {baiNoi.length > (bChon ? 1 : 0) && toGiay(<p lang="fr" className="m-0 text-sm italic text-[#6b5a45]">{baiNoi.slice(0, bChon ? -1 : undefined).filter((x) => !x.sai).map((x) => x.van).join(" ")}</p>)}
        <div className="mt-3 grid gap-2">
          {dsBH[bI].map((c) => {
            const da = bChon === c;
            return (
              <button key={c.van} type="button" disabled={!!bChon} onClick={() => chonBH(c)} className={`rounded-xl border-2 border-solid p-3 text-left font-sans text-[#2a1020] ${da ? (c.sai ? "mcf-rung border-red-600 bg-red-100" : "border-emerald-600 bg-emerald-100") : "border-[#a08868] bg-[#fbf6ea]"} ${bChon ? (da ? "" : "opacity-40") : "cursor-pointer hover:-translate-y-0.5"}`}>
                <span lang="fr" className="block text-base font-semibold">{c.van}</span>
                {muc === "de" && <span className="block text-xs text-[#6b5a45]">{c.dich}</span>}
              </button>
            );
          })}
        </div>
        {bChon && <>
          <LoiLeon cam={bChon.sai ? "co-len" : "tuyet-voi"}>{bChon.sai ? <>{tr("Sai ngữ pháp ngay trong bài biện hộ! ", "Une faute en pleine plaidoirie ! ", "A mistake in your closing! ")}{bChon.sai}</> : bChon.tag === "ly" ? tr("Lý lẽ chắc chắn, các bồi thẩm ưa chứng cứ gật đầu.", "Argument solide.", "Solid argument.") : bChon.tag === "dep" ? tr("Câu văn hay, Mlle Verlaine rưng rưng.", "Belle formule.", "Beautiful phrase.") : tr("Lời lẽ chân thành chạm đến Mme Voisine.", "Des mots sincères.", "Sincere words.")}</LoiLeon>
          <div className="mt-4 text-right"><button type="button" onClick={tiepBH} className={nutChinh}>{bI + 1 < vu.bienHo.length ? tr("Câu tiếp", "Suite", "Next") : tr("Mời bồi thẩm bỏ phiếu", "Le jury délibère", "Jury votes")} →</button></div>
        </>}
      </div>
    );
  }

  if (buoc === "bauPhieu") return (
    <div className={nen}>
      <p className="m-0 text-center text-xs font-bold uppercase tracking-[0.3em] text-amber-300">{tr("Bồi thẩm đoàn bỏ phiếu", "Le jury vote", "The jury votes")}</p>
      <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {BOI_THAM.map((b, k) => {
          const thuan = laThuan(bt[b.ma]);
          return (
            <div key={b.ma} style={{ animationDelay: `${k * 0.45}s` }} className={`mcf-pt-phieu rounded-xl p-2.5 text-center ${thuan ? "bg-amber-400 text-[#2a1020]" : "bg-white/10 text-white"}`}>
              <span className="flex justify-center"><BoiThamMat bt={b} thuan={thuan} /></span>
              <p lang="fr" className="m-0 mt-1 text-xs font-extrabold">{b.ten}</p>
              <p className="m-0 text-[11px] leading-tight opacity-85">{tr(b.thich, ...THICH_DICH[b.ma])}</p>
              <p lang="fr" className="m-0 mt-1 text-xs font-black uppercase tracking-wide">{thuan ? nhanThang : nhanThua}</p>
            </div>
          );
        })}
      </div>
      <div className="mt-4 text-right"><button type="button" onClick={() => { phat(thangToa(phieu) ? "thang" : "thua"); setBuoc("ket"); }} className={`mcf-pt-phieu ${nutChinh}`} style={{ animationDelay: "3.2s" }}><Gavel size={15} className="mr-1.5 inline" />{tr("Nghe phán quyết", "Le verdict", "Hear the verdict")}</button></div>
    </div>
  );

  if (buoc === "chuyen") {
    const sau = vu.nhanChung[nc + 1];
    return (
      <div className={nen}>
        {dauToa}
        <LoiLeon cam="lam-viec">{tr(sau.gioiThieu, `Témoin suivant : ${sau.ten}.`, `Next witness: ${sau.ten}.`)}</LoiLeon>
        <div className="mt-3 flex justify-center"><NhanChung ten={sau.ten} size={84} /></div>
        <div className="mt-4 text-right"><button type="button" onClick={moiNhanChung} className={nutChinh}>{tr("Mời nhân chứng", "Appeler le témoin", "Call the witness")} →</button></div>
      </div>
    );
  }

  const thang = uy > 0 && thangToa(phieu), tongDiem = diemCuoi(kq.current.diem, uy, thang);
  const capSau = thang ? capBac(gopHoSo(ho, [{ vu: vu.id, thang, phieu, diem: tongDiem }])) : null, lenCap = capSau && capSau.ten !== capBac(ho).ten;
  return (
    <div className={nen}>
      {thang && <PhaoGiay nhieu />}
      <p className="m-0 text-center text-xs font-bold uppercase tracking-[0.3em] text-amber-300">{tr("Phán quyết", "Le verdict", "Verdict")}</p>
      <Gavel size={46} className="mcf-pt-bua mx-auto mt-3 block text-amber-300" aria-hidden />
      <p className="mcf-sao-no m-0 mt-2 text-center text-3xl font-black uppercase tracking-widest" style={{ animationDelay: "1.4s" }}>{thang ? nhanThang : nhanThua}</p>
      <div className="mt-3 flex justify-center"><BoiTham bt={bt} /></div>
      <p className="m-0 mt-2 text-center text-xs text-white/75 tabular-nums">{tr(`${phieu}/${SO_BOI_THAM} phiếu cho ${vu.bi_cao}`, `${phieu}/${SO_BOI_THAM} voix pour ${dichVu(vu, "bi_cao")}`, `${phieu}/${SO_BOI_THAM} votes for ${dichVu(vu, "bi_cao")}`)}</p>
      <LoiLeon cam={thang ? "tuyet-voi" : "co-len"}>{thang ? dichVu(vu, "thang") : dichVu(vu, "thua")}</LoiLeon>
      {lenCap && <p className="mcf-sao-no m-0 mt-3 flex items-center justify-center gap-2 text-sm font-black text-amber-300" style={{ animationDelay: "1.8s" }}><Award size={18} />{tr("Thăng cấp:", "Promotion :", "Promoted:")} <span lang="fr">{capSau.ten}</span></p>}
      <dl className="mx-auto mt-4 grid max-w-xs grid-cols-[1fr_auto] gap-x-4 gap-y-1 text-sm">
        <dt className="text-white/70">{tr(`Nhát đúng ${kq.current.dung}/${kq.current.tong}`, `${kq.current.dung}/${kq.current.tong} coups justes`, `${kq.current.dung}/${kq.current.tong} right`)}</dt><dd className="m-0 text-right font-bold tabular-nums">{kq.current.diem}</dd>
        <dt className="text-white/70">{tr(`${uy} uy tín còn lại`, `${uy} crédibilité`, `${uy} credibility left`)}</dt><dd className="m-0 text-right font-bold tabular-nums">+{uy * DIEM_UY_TIN}</dd>
        {thang && <><dt className="text-white/70">{tr("Thưởng thắng kiện", "Affaire gagnée", "Case won")}</dt><dd className="m-0 text-right font-bold tabular-nums">+{THUONG_THANG}</dd></>}
        <dt className="font-extrabold text-amber-300">{tr("Tổng", "Total", "Total")}</dt><dd className="m-0 text-right font-extrabold tabular-nums text-amber-300">{tongDiem}</dd>
      </dl>
      <div className="mt-5 text-right"><button type="button" onClick={() => { xongPhien(thang, tongDiem); onXong({ diem: tongDiem, dung: kq.current.dung, tong: Math.max(1, kq.current.tong), kieu: vu.id }); }} className={nutChinh}><Check size={15} className="mr-1.5 inline" />{tr("Lưu điểm", "Enregistrer", "Save score")}</button></div>
    </div>
  );
}
