import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { GraduationCap, BriefcaseBusiness, Users, Compass, BedDouble, Wallet, BatteryMedium, Heart, Languages, MapPin, Thermometer, ArrowRight, Sparkles, Save, CalendarDays, Contact, Snowflake, CircleHelp } from "lucide-react";
import { CHUONG } from "../../../content/troChoi/phieuLuu.js";
import { NHAN_VAT, NHANH } from "../../../content/troChoi/parisNhanh.js";
import { LICH_THANG } from "../../../content/troChoi/parisThang.js";
import { VIEC_THEO_ID, DIA_DIEM, ALBUM, THANH_NGU } from "../../../content/troChoi/parisKyUc.js";
import { ChoNoel, ThuNha } from "./ManPhu.jsx";
import { NutKyUc, KhoKyUc } from "./KyUc.jsx";
import ManKet, { KHOA_CHO } from "./ManKet.jsx";
import HoSoNam, { DongMay } from "./HoSoNam.jsx";
import HuongDanNam from "./HuongDanNam.jsx";
import { tr } from "../../../shared/i18n.jsx";
import { phat } from "../../../shared/amThanh.js";
import { Leon } from "../../../shared/leon.jsx";
import { tron } from "../../../shared/troChoiNhanh.js";
import CauTracNghiem from "../CauTracNghiem.jsx";
import { ChanDung } from "../chanDung.jsx";
import { useKhung, useKetQua, useSan } from "../khungTroChoi.jsx";
import { HIEU_UNG, batDau, chuanHoa, chonCanh, sauCau, sauNhanh, sauPhu, viecThang, hopGiong, THAN_MAX, cong, hetThang, hetNam, quaTuan, dungOm, tinhThang, sangThang, danhXung, noiSangDen, cauHay, anhDaCo, hocNgu, hoSoGop } from "./luat.js";

import { ngauNhien } from "../../../shared/ngauNhien.js";
/* « Một năm ở Paris » (31/10, giai đoạn 1). Lịch 12 tháng thay cho chín chương rời. Cảnh đối thoại lấy
   nguyên từ phieuLuu.js theo thứ tự truyện. Ván chơi giữ ở trình duyệt, điểm thật ghi qua ghi_tro_choi
   mỗi khi người chơi lưu. Từ giai đoạn 2 cảnh đi theo hoạt động đã chọn, xen cảnh rẽ nhánh ở parisNhanh.js. */
const KHOA = "mcf-mot-nam-v1";
const KHOA_CU = "mcf-phieu-luu-v1";
const KHOA_HD = "mcf-mot-nam-da-xem-hd";
const daXemHd = () => { try { return localStorage.getItem(KHOA_HD) === "1"; } catch { return true; } };
const docVan = () => { try { return chuanHoa(JSON.parse(localStorage.getItem(KHOA))); } catch { return null; } };
const ghiVan = (s) => { try { if (s) localStorage.setItem(KHOA, JSON.stringify(s)); else localStorage.removeItem(KHOA); } catch { /* chế độ riêng tư: bỏ qua */ } };
const thuongCu = () => { try { return Object.keys(JSON.parse(localStorage.getItem(KHOA_CU)) || {}).length * 50; } catch { return 0; } };

const CANH = CHUONG.flatMap((c) => c.canh.map((x, k) => ({ ...x, ch: c, dau: k === 0, cuoi: k === c.canh.length - 1 })));

const THANG = () => [
  ["Septembre", tr("Tháng 9", "Septembre", "September"), "from-amber-500 to-orange-600"],
  ["Octobre", tr("Tháng 10", "Octobre", "October"), "from-orange-500 to-red-600"],
  ["Novembre", tr("Tháng 11", "Novembre", "November"), "from-stone-500 to-amber-800"],
  ["Décembre", tr("Tháng 12", "Décembre", "December"), "from-sky-600 to-indigo-700"],
  ["Janvier", tr("Tháng 1", "Janvier", "January"), "from-slate-500 to-sky-800"],
  ["Février", tr("Tháng 2", "Février", "February"), "from-indigo-500 to-slate-700"],
  ["Mars", tr("Tháng 3", "Mars", "March"), "from-teal-500 to-emerald-700"],
  ["Avril", tr("Tháng 4", "Avril", "April"), "from-emerald-500 to-lime-700"],
  ["Mai", tr("Tháng 5", "Mai", "May"), "from-pink-500 to-rose-600"],
  ["Juin", tr("Tháng 6", "Juin", "June"), "from-yellow-500 to-orange-600"],
  ["Juillet", tr("Tháng 7", "Juillet", "July"), "from-sky-500 to-red-600"],
  ["Août", tr("Tháng 8", "Août", "August"), "from-orange-400 to-rose-600"],
];
const HOAT = () => [
  { ma: "hoc", Icon: GraduationCap, ten: tr("Đi học", "Aller en cours", "Go to class"), nen: "from-sky-500 to-blue-600" },
  { ma: "lam", Icon: BriefcaseBusiness, ten: tr("Làm thêm", "Petit boulot", "Part-time job"), nen: "from-amber-500 to-orange-600" },
  { ma: "ban", Icon: Users, ten: tr("Gặp bạn bè", "Voir des amis", "See friends"), nen: "from-pink-500 to-rose-600" },
  { ma: "kham", Icon: Compass, ten: tr("Khám phá Paris", "Explorer Paris", "Explore Paris"), nen: "from-emerald-500 to-teal-600" },
  { ma: "nghi", Icon: BedDouble, ten: tr("Nghỉ ngơi", "Se reposer", "Rest"), nen: "from-indigo-500 to-violet-600" },
];
const CHI_SO = () => ({
  tien: [Wallet, tr("Tiền", "Argent", "Money"), "€"],
  nl: [BatteryMedium, tr("Sức", "Énergie", "Energy"), ""],
  tt: [Heart, tr("Tinh thần", "Moral", "Mood"), ""],
  phap: [Languages, tr("Tiếng Pháp", "Français", "French"), ""],
});
const DANH = () => [tr("Mới sang", "Nouveau venu", "Newcomer"), tr("Quen đường", "Habitué", "Getting around"), tr("Tự tin", "À l'aise", "Confident"), tr("Như người Paris", "Vrai Parisien", "True Parisian")];

const LoiLeon = ({ cam, children }) => (
  <div className="mcf-cau-vao mt-4 flex items-start gap-3">
    <Leon cam={cam} size={56} className="shrink-0" />
    <p className="m-0 rounded-3xl rounded-tl-md bg-orange-50 px-4 py-3 text-sm leading-relaxed text-ink dark:bg-orange-950/40">{children}</p>
  </div>
);
const Nut = ({ onClick, children, phu }) => (
  <button type="button" onClick={onClick} className={`cursor-pointer rounded-full border-0 px-6 py-2.5 font-sans text-sm font-extrabold ${phu ? "bg-surface2 text-ink" : "bg-orange-500 text-white"}`}>{children}</button>
);
const Chip = ({ ma, v }) => {
  const [Icon, , duoi] = CHI_SO()[ma];
  return <span className={`inline-flex items-center gap-0.5 rounded-full bg-black/20 px-1.5 py-0.5 text-[11px] font-bold tabular-nums`}><Icon size={11} />{v > 0 ? "+" : "−"}{Math.abs(v)}{duoi}</span>;
};

const TimThan = ({ v }) => <span className="flex gap-0.5" role="img" aria-label={`${v}/${THAN_MAX}`}>{Array.from({ length: THAN_MAX }, (_, k) => <Heart key={k} size={12} className={k < v ? "fill-rose-500 text-rose-500" : "text-line"} />)}</span>;

/* Người quen: chỉ hiện người đã gặp. */
function NguoiQuen({ s }) {
  const ds = Object.keys(NHAN_VAT).filter((m) => s.than[m] != null);
  if (!ds.length) return null;
  return (
    <div className="mt-5">
      <p className="m-0 flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-widest text-soft"><Contact size={14} /> {tr("Người quen ở Paris", "Mes proches à Paris", "People you know")}</p>
      <div className="mt-2 grid grid-cols-2 gap-2 lg:grid-cols-3">
        {ds.map((m) => <div key={m} className="flex items-center gap-2 rounded-2xl bg-surface2 p-2">
          <Mat ten={NHAN_VAT[m].ten} nen={NHAN_VAT[m].nen} size={42} />
          <span className="min-w-0"><b lang="fr" className="block truncate text-sm text-ink">{NHAN_VAT[m].ten}</b><TimThan v={s.than[m]} /></span>
        </div>)}
      </div>
    </div>
  );
}

/* Mặt người đang nói: nhân vật quen có nền màu riêng, người qua đường nền xám. */
const Mat = ({ ten, nen, size = 48 }) => (
  <span className={`grid shrink-0 place-items-end justify-center overflow-hidden rounded-full ${nen ? `bg-gradient-to-br ${nen}` : "bg-[#cbd5e1]"}`} style={{ width: size, height: size }} aria-hidden>
    {ten === "Léon" ? <Leon cam="mim-cuoi" size={size - 4} /> : <ChanDung ten={ten} size={size - 4} />}
  </span>
);

/* Số vừa đổi bay lên cạnh chỉ số của nó. */
const SoBay = ({ v, k, duoi = "" }) => (v ? <span key={k} aria-hidden className={`mcf-pl-bay pointer-events-none absolute -top-4 right-0 z-10 rounded-full px-1.5 text-xs font-black tabular-nums ${v > 0 ? "bg-emerald-700 text-white" : "bg-red-700 text-white"}`}>{v > 0 ? "+" : "−"}{Math.abs(v)}{duoi}</span> : null);

const Thanh = ({ ma, v, doi, k }) => {
  const [Icon, ten] = CHI_SO()[ma], thap = v <= 20;
  return (
    <div className="relative min-w-0">
      <p className="m-0 flex items-center gap-1 text-[11px] font-bold text-white/90"><Icon size={13} /> {ten}<span className="ml-auto tabular-nums">{v}</span></p>
      <span className="mt-1 block h-2 overflow-hidden rounded-full bg-black/25"><span className={`block h-full w-full rounded-full transition-transform duration-500 motion-reduce:transition-none ${thap ? "bg-red-300" : "bg-white"}`} style={{ transform: `translateX(${Math.min(0, v - 100)}%)` }} /></span>
      <SoBay v={doi} k={k} />
    </div>
  );
};

/* Khung DauMan sống suốt năm, nên thanh trượt được từ giá trị cũ sang giá trị mới. */
function DauMan({ s, onHd }) {
  const T = THANG()[s.thang];
  const truoc = useRef(s), [doi, setDoi] = useState({ k: 0 });
  useEffect(() => {
    const t = truoc.current, d = {};
    truoc.current = s;
    for (const m of ["nl", "tt", "phap", "tien"]) if (s[m] !== t[m]) d[m] = s[m] - t[m];
    if (Object.keys(d).length) setDoi((x) => ({ ...d, k: x.k + 1 }));
  }, [s.nl, s.tt, s.phap, s.tien]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className={`relative overflow-hidden bg-gradient-to-br ${T[2]} p-4 text-white sm:p-5`}>
      {LICH_THANG[s.thang]?.tuyet && [6, 17, 29, 41, 53, 64, 76, 88, 95].map((x, k) => <span key={x} aria-hidden style={{ left: `${x}%`, animationDelay: `${k * 0.7}s` }} className="mcf-pl-tuyet absolute -top-3 text-white/80"><Snowflake size={k % 2 ? 11 : 15} /></span>)}
      <div className="flex items-center gap-3 sm:gap-4">
        <div key={`${s.thang}-${s.tuan}`} className="mcf-pl-to shrink-0 overflow-hidden rounded-xl bg-white text-center text-[#2b2118] shadow-lg">
          <p className="m-0 bg-red-600 px-3 py-0.5 text-[10px] font-black uppercase text-white">{T[1]}</p>
          <p className="m-0 px-3 py-0.5 text-2xl font-black tabular-nums">{s.tuan + 1}</p>
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <p key={s.thang} lang="fr" className="mcf-pl-thang m-0 mr-auto text-lg font-black leading-tight sm:text-xl">{T[0]}</p>
            <p className="relative m-0 flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full bg-black/25 px-2.5 py-1 text-sm font-black tabular-nums sm:px-3"><Wallet size={15} /> {s.tien} €<SoBay v={doi.tien} k={doi.k} duoi=" €" /></p>
            <button type="button" onClick={onHd} aria-label={tr("Cách chơi", "Comment jouer", "How to play")} title={tr("Cách chơi", "Comment jouer", "How to play")} className="grid h-8 w-8 shrink-0 cursor-pointer place-items-center rounded-full border-0 bg-black/25 text-white"><CircleHelp size={16} /></button>
          </div>
          <p className="m-0 mt-1 text-xs font-bold text-white/90">{tr(`Tuần ${s.tuan + 1}/4 · Tháng ${s.thang + 1}/12`, `Semaine ${s.tuan + 1}/4 · Mois ${s.thang + 1}/12`, `Week ${s.tuan + 1}/4 · Month ${s.thang + 1}/12`)} · {DANH()[danhXung(s.phap)]}</p>
        </div>
      </div>
      <div className="mt-3 grid grid-cols-3 gap-3">{["nl", "tt", "phap"].map((m) => <Thanh key={m} ma={m} v={s[m]} doi={doi[m]} k={doi.k} />)}</div>
    </div>
  );
}

/* `dau` (15/11, PvP): ván đấu chơi MỘT tháng từ đầu, không đọc cũng không ghi ván đã lưu, hết
   tháng thì nộp điểm. Hai người cùng hạt giống nên gặp cùng chuỗi sự kiện ngẫu nhiên. */
export default function MotNam({ onXong, kho: khoGoc, dau = false }) {
  const kho = dau ? undefined : khoGoc;
  const [s, setS] = useState(() => (kho || dau ? null : docVan()));
  const [san, setSan] = useState(false);        // đã đọc xong ván từ máy chủ
  const [may, setMay] = useState(null);         // ok | loi
  const [ho, setHo] = useState({});             // kết cục đã lưu trên máy chủ
  const [buoc, setBuoc] = useState("lich");     // lich | canh | yen | thang | het
  const [k, setK] = useState(null);             // chỉ số cảnh đang chơi
  const [chon, setChon] = useState(null);
  const [bo, setBo] = useState(null);
  const [nh, setNh] = useState(null);           // cảnh rẽ nhánh đang chơi
  const [lc, setLc] = useState(null);           // lựa chọn vừa bấm
  const [vp, setVp] = useState(null);           // mini game / thư nhà đang mở
  const [yn, setYn] = useState(null);           // thành ngữ Léon dạy ở tuần yên ả
  const [xem, setXem] = useState(null);         // { tab, cu }: bản đồ, sổ tay, album đang mở
  const [hd, setHd] = useState(() => !daXemHd());   // cách chơi: tự mở lần đầu
  const dongHd = useCallback(() => { setHd(false); try { localStorage.setItem(KHOA_HD, "1"); } catch { /* bỏ qua */ } }, []);
  const { bao, ghiSai } = useKhung();
  useSan(san);
  /* Ván đấu không tự lưu: đã chọn nhân vật là đã tốn lượt, nên thoát thì phải hỏi. */
  useKetQua(() => ({ diem: s?.diem ?? 0, dung: s?.dung ?? 0, tong: s?.tong ?? 0, giu: true, daLam: !!s && (!!dau || s.tong > 0 || chon != null) }));
  const nhanhXao = useMemo(() => (nh ? tron(nh.lua) : []), [nh]);
  const thuong = useMemo(thuongCu, []);
  const uid = useRef(null), daGui = useRef(null), choGui = useRef(undefined), henGui = useRef(null);
  const quaTuanMoi = (x0) => {
    const x = { ...x0, doDang: "sau" }, v = viecThang(x, LICH_THANG);
    if (v) {
      setS(x); setLc(null);
      if (v.loai === "su") { setNh(v); setBuoc("nhanh"); } else { setVp(v); setBuoc("phu"); }
      return;
    }
    if (hetThang(x)) { setS(x); setBuoc("thang"); } else { setS(quaTuan(x)); setBuoc("lich"); }
  };
  const moCanh = (x, ma) => {
    const c = ma === "nghi" ? null : chonCanh(x, ma, CANH, NHANH);
    setS(x); setChon(null); setBo(null); setLc(null);
    if (!c) { const y = hocNgu(x, THANH_NGU.length); setS(y); setYn(y.ngu.length > x.ngu.length ? y.ngu[y.ngu.length - 1] : null); setBuoc("yen"); return; }
    if (c.nhanh) { setNh(c.nhanh); setBuoc("nhanh"); return; }
    setK(c.truyen); setBuoc("canh");
  };
  /* Mở lại ván: quay về đúng chỗ đang dở thay vì cho chọn lại hoạt động của tuần. */
  const khoiPhuc = (x) => {
    setS(x);
    if (x?.doDang === "sau") quaTuanMoi(x); else if (x?.doDang?.hd) moCanh(x, x.doDang.hd);
    setSan(true);
  };
  useEffect(() => {
    if (dau) { khoiPhuc(null); return undefined; }
    if (!kho) { khoiPhuc(docVan()); return undefined; }
    let con = true;
    kho.doc().then((r) => {
      if (!con) return;
      if (!r || r.loi) { setMay("loi"); khoiPhuc(docVan()); return; }
      uid.current = r.uid; setMay("ok"); setHo(r.ket ?? {});
      const docMay = docVan(), may_ = docMay?.chu && docMay.chu !== r.uid ? null : docMay, sv = r.van ? chuanHoa(r.van) : null;   // ván của tài khoản khác trên cùng trình duyệt thì bỏ qua
      khoiPhuc(!sv ? may_ : !may_ || (sv.luc ?? 0) >= (may_.luc ?? 0) ? sv : may_);
      try {
        const cho = (JSON.parse(localStorage.getItem(KHOA_CHO)) || []).filter((x) => x.chu === r.uid);
        if (cho.length) kho.luuKet(cho).then((k) => { if (!k?.loi) { localStorage.removeItem(KHOA_CHO); setHo(k.ket); } });
      } catch { /* chế độ riêng tư: bỏ qua */ }
    });
    return () => { con = false; };
  }, [kho]);
  /* Ghi máy ngay, ghi máy chủ sau một nhịp để mỗi cú bấm không thành một lượt gọi mạng. */
  const guiMay = (v) => { choGui.current = undefined; kho?.luu(v).then((r) => setMay(r?.loi ? "loi" : "ok")); };
  const dongGoi = (x) => (x ? { ...x, luc: Date.now(), chu: uid.current ?? x.chu } : null);
  const luuNgay = (x) => { clearTimeout(henGui.current); daGui.current = JSON.stringify(x ? { ...x, luc: 0 } : null); if (dau) return; const v = dongGoi(x); ghiVan(v); guiMay(v); };
  useEffect(() => {
    if (!san || dau) return undefined;
    const khoa = JSON.stringify(s ? { ...s, luc: 0 } : null);
    if (khoa === daGui.current) return undefined;
    daGui.current = khoa;
    const v = dongGoi(s);
    ghiVan(v);
    if (kho) { choGui.current = v; clearTimeout(henGui.current); henGui.current = setTimeout(() => guiMay(v), 1500); }
    return undefined;
  }, [s, san]);
  useEffect(() => () => { clearTimeout(henGui.current); if (choGui.current !== undefined) kho?.luu(choGui.current); }, []);

  if (!san) return <div className="mt-6 grid place-items-center rounded-[2rem] bg-surface p-10 shadow-[0_8px_30px_rgb(0,0,0,0.06)]"><Leon cam="chao" size={72} className="mcf-dong" /><p className="m-0 mt-2 text-sm font-bold text-soft">{tr("Léon đang tìm lại năm của bạn…", "Léon retrouve votre année…", "Léon is finding your year…")}</p></div>;

  const hopHd = hd && <HuongDanNam hoat={HOAT()} Chip={Chip} onDong={dongHd} />;

  if (!s) return (
    <div className="mt-6 overflow-hidden rounded-[2rem] bg-surface shadow-[0_8px_30px_rgb(0,0,0,0.06)]">
      {hopHd}
      <div className="bg-gradient-to-br from-amber-500 to-orange-600 p-6 text-white">
        <p className="m-0 text-xs font-extrabold uppercase tracking-widest text-white/85">{tr("Bắt đầu năm du học", "Début de l'année", "Start your year")}</p>
        <p className="m-0 mt-1 text-2xl font-black" lang="fr">Une année à Paris</p>
        <button type="button" onClick={() => setHd(true)} className="mt-3 cursor-pointer rounded-full border-0 bg-white/20 px-4 py-1.5 font-sans text-xs font-bold text-white"><CircleHelp size={14} className="mr-1 inline align-[-3px]" />{tr("Cách chơi", "Comment jouer", "How to play")}</button>
      </div>
      <div className="p-5">
        <LoiLeon cam="chao">{tr("Chào bạn! Ta là Léon. Mười hai tháng tới, mỗi tuần bạn tự chọn đi học, làm thêm, gặp bạn hay khám phá Paris. Nhớ giữ tiền, sức khoẻ và tinh thần nhé. Cuối mỗi tháng phải trả tiền nhà đấy!", "Salut ! Moi, c'est Léon. Pendant douze mois, chaque semaine, tu choisis : cours, travail, amis ou découverte de Paris. Garde de l'argent, de l'énergie et du moral. Le loyer tombe chaque fin de mois !", "Hi! I'm Léon. For twelve months, each week you choose: class, work, friends or exploring Paris. Watch your money, energy and mood. Rent is due every month!")}</LoiLeon>
        {thuong > 0 && <p className="m-0 mt-3 flex items-center gap-2 rounded-2xl bg-orange-50 px-4 py-2 text-sm font-bold text-ink dark:bg-orange-950/40"><Sparkles size={16} className="shrink-0 text-orange-500" />{tr(`Thưởng từ các chương đã qua: +${thuong} € khởi đầu`, `Bonus des chapitres déjà faits : +${thuong} €`, `Bonus from past chapters: +${thuong} €`)}</p>}
        <p className="m-0 mt-5 text-sm font-bold text-soft">{tr("Bạn là ai?", "Qui êtes-vous ?", "Who are you?")}</p>
        <div className="mt-2 grid gap-3 sm:grid-cols-2">
          {[["nu", tr("Một bạn nữ", "Une étudiante", "A female student"), "from-pink-500 to-rose-600"], ["nam", tr("Một bạn nam", "Un étudiant", "A male student"), "from-sky-500 to-blue-600"]].map(([g, ten, nen]) => (
            <button key={g} type="button" onClick={() => { phat("batDau"); setS({ ...batDau(g, thuong), nam: `${Date.now().toString(36)}${ngauNhien().toString(36).slice(2, 6)}` }); setBuoc("lich"); }} className={`mcf-tt-la flex cursor-pointer items-center gap-3 rounded-2xl border-0 bg-gradient-to-br ${nen} p-4 text-left font-sans text-white`}>
              <span className="grid h-16 w-16 shrink-0 place-items-end justify-center overflow-hidden rounded-full bg-white/80"><ChanDung ten={`@${g}`} cam="vui" size={60} /></span><span className="text-base font-extrabold">{ten}</span>
            </button>
          ))}
        </div>
        {Object.keys(ho).length > 0 && <div className="mt-6"><HoSoNam h={hoSoGop(ho)} kho={kho} may={may} /></div>}
        {!Object.keys(ho).length && may === "loi" && <div className="mt-4"><DongMay may={may} /></div>}
      </div>
    </div>
  );

  const ky = { noi: noiSangDen(s, CANH, VIEC_THEO_ID, DIA_DIEM), anh: anhDaCo(s, ALBUM), cau: cauHay(s, CANH, VIEC_THEO_ID) };
  const daThay = () => ({ noi: ky.noi.map((d) => d.id), anh: ky.anh.length, cau: ky.cau.length + s.ngu.length });
  const khung = (con) => <div className="mt-6 overflow-hidden rounded-[2rem] bg-surface shadow-[0_8px_30px_rgb(0,0,0,0.06)]">{hopHd}<DauMan s={s} onHd={() => setHd(true)} /><div className="p-5">{con}</div></div>;
  const luuDiem = (x) => { const r = { diem: x.diem, dung: x.dung, tong: Math.max(1, x.tong) }, sau = { ...x, diem: 0, dung: 0, tong: 0 }; luuNgay(sau); setS(sau); onXong(r); };   // ghi ngay: onXong gỡ màn này trước khi effect kịp chạy

  if (buoc === "lich") {
    const tenHoat = (ma) => HOAT().find((h) => h.ma === ma).ten;
    if (xem) return khung(<KhoKyUc tab={xem.tab} cu={xem.cu} ky={ky} ngu={s.ngu} tenHoat={tenHoat} hoSo={<HoSoNam h={hoSoGop(ho, s, ky)} kho={kho} may={may} />} onTab={(tab) => { phat("bam"); setXem({ ...xem, tab }); }} onDong={() => { phat("bam"); setXem(null); }} />);
    if (s.om) return khung(<>
      <LoiLeon cam="buon">{tr("Bạn kiệt sức nên bị ốm cả tuần rồi. Nằm nghỉ đi, ta mang soupe sang cho.", "Tu es épuisé·e, te voilà malade pour la semaine. Repose-toi, je t'apporte une soupe.", "You're worn out and ill this week. Rest, I'll bring soup.")}</LoiLeon>
      <div className="mt-4 text-right"><Nut onClick={() => { phat("lat"); quaTuanMoi(dungOm(s)); }}><Thermometer size={15} className="mr-1 inline align-[-3px]" />{tr("Nghỉ hết tuần", "Se soigner", "Recover")}</Nut></div>
    </>);
    const chonHoat = (ma) => {
      phat("lat");
      moCanh({ ...cong(s, HIEU_UNG[ma]), hdThang: [...s.hdThang, ma], doDang: { hd: ma } }, ma);
    };
    return khung(<>
      {may === "loi" && <div className="mb-4"><DongMay may={may} /></div>}
      {s.tuan === 0 && LICH_THANG[s.thang]?.mo && <div className="mb-4"><LoiLeon cam="nhay-mat">{LICH_THANG[s.thang].mo}</LoiLeon></div>}
      <p className="m-0 flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-widest text-orange-600"><CalendarDays size={14} /> {tr("Tuần này bạn định làm gì?", "Que faire cette semaine ?", "What's the plan this week?")}</p>
      {s.buocLam && <p className="m-0 mt-2 rounded-2xl bg-orange-50 px-4 py-2 text-sm text-ink dark:bg-orange-950/40">{tr("Bạn đang nợ Léon tiền nhà, tuần này phải đi làm.", "Tu dois le loyer à Léon : cette semaine, au travail.", "You owe Léon the rent: work this week.")}</p>}
      <div className="mt-3 grid grid-cols-2 gap-2.5 lg:grid-cols-5 lg:gap-3">
        {HOAT().map((h, j) => {
          const khoa = s.buocLam && h.ma !== "lam";
          return (
            <button key={h.ma} type="button" disabled={khoa} onClick={() => chonHoat(h.ma)} style={{ animationDelay: `${j * 0.06}s` }} className={`mcf-pl-the mcf-tt-la cursor-pointer last:col-span-2 lg:last:col-span-1 rounded-2xl border-0 bg-gradient-to-br ${h.nen} p-3 text-left font-sans text-white disabled:cursor-not-allowed disabled:opacity-40`}>
              <span className="flex items-center gap-2 lg:block">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white/20 lg:h-10 lg:w-10"><h.Icon size={20} /></span>
                <span className="block text-sm font-extrabold leading-tight lg:mt-2">{h.ten}</span>
              </span>
              <span className="mt-1.5 flex flex-wrap gap-1">{Object.entries(HIEU_UNG[h.ma]).map(([m, v]) => <Chip key={m} ma={m} v={v} />)}</span>
            </button>
          );
        })}
      </div>
      <NutKyUc moi={[ky.noi.filter((d) => !s.thay.noi?.includes(d.id)).length, ky.cau.length + s.ngu.length - (s.thay.cau ?? 0), ky.anh.length - (s.thay.anh ?? 0)]} onMo={(tab) => { phat("lat"); setXem({ tab, cu: s.thay.noi ?? [] }); setS({ ...s, thay: daThay() }); }} />
      <NguoiQuen s={s} />
    </>);
  }

  if (buoc === "phu") {
    const xongPhu = (d) => { setVp(null); quaTuanMoi(sauPhu(s, vp.id, d)); };
    return khung(vp.loai === "mini" ? <ChoNoel d={vp} onXong={xongPhu} /> : <ThuNha d={vp} hdThang={s.hdThang} onXong={xongPhu} />);
  }

  if (buoc === "nhanh") {
    const nv = nh.ai ? NHAN_VAT[nh.ai] : null, ten = nv?.ten ?? nh.nguoi;
    const bam = (l) => { if (lc) return; setLc(l); phat(l.tot ? "dung" : "sai"); bao(!!l.tot); if (!l.tot) { const hay = nh.lua.find((x) => x.tot); if (hay) ghiSai({ fr: hopGiong(hay.c, s.gioi), nghia: nh.tinh, giai: hay.ghi }); } };
    return khung(<>
      <p className="m-0 flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-orange-600"><MapPin size={13} /><span lang="fr">{nh.noi}</span></p>
      <p className="m-0 mt-1 text-sm text-soft">{nh.tinh}</p>
      <div className="mcf-cau-vao mt-4 flex items-start gap-3">
        <Mat ten={ten} nen={nv?.nen} size={64} />
        <div>
          <p className="m-0 flex items-center gap-2 text-xs font-bold text-soft"><span lang="fr">{ten}</span>{nh.ai && <TimThan v={s.than[nh.ai] ?? 0} />}</p>
          <p lang="fr" className="m-0 mt-1 rounded-3xl rounded-tl-md bg-surface2 px-4 py-3 text-base text-ink">{nh.noi_}</p>
        </div>
      </div>
      {!lc && <div className="mt-4 flex flex-col items-end gap-2.5">
        {nhanhXao.map((l) => <button key={l.c} type="button" lang="fr" onClick={() => bam(l)} className="max-w-[90%] cursor-pointer rounded-3xl rounded-br-md border-2 border-solid border-orange-300 bg-surface px-4 py-2.5 text-left font-sans text-base text-ink">{hopGiong(l.c, s.gioi)}</button>)}
      </div>}
      {lc && <>
        <p lang="fr" className="mcf-cau-vao m-0 ml-auto mt-4 w-fit max-w-[90%] rounded-3xl rounded-br-md bg-orange-500 px-4 py-2.5 text-base text-white">{hopGiong(lc.c, s.gioi)}</p>
        <div className="mcf-cau-vao mt-3 flex items-start gap-3">
          <Mat ten={ten} nen={nv?.nen} />
          <p lang="fr" className="m-0 rounded-3xl rounded-tl-md bg-surface2 px-4 py-2.5 text-base text-ink">{hopGiong(lc.dap, s.gioi)}</p>
        </div>
        <LoiLeon cam={lc.tot ? "duoc-do" : "hum"}>{lc.ghi}</LoiLeon>
        <p className="mcf-dong m-0 mt-3 flex w-fit flex-wrap items-center gap-1.5 rounded-2xl bg-gradient-to-br from-stone-600 to-stone-800 px-3 py-1.5 text-white">
          {Object.entries(lc.kq).filter(([m, v]) => m !== "co" && m !== "than" && v).map(([m, v]) => <Chip key={m} ma={m} v={v} />)}
          {nh.ai && lc.kq.than ? <span className="inline-flex items-center gap-1 rounded-full bg-black/20 px-1.5 py-0.5 text-[11px] font-bold"><Heart size={11} className="fill-rose-400 text-rose-400" />{lc.kq.than > 0 ? "+" : "−"}{Math.abs(lc.kq.than)} {ten}</span> : null}
          {lc.kq.co ? <span className="text-[11px] font-bold">{tr("Chuyện này chưa kết thúc…", "Cette histoire n'est pas finie…", "This isn't over…")}</span> : null}
        </p>
        <div className="mt-4 text-right"><Nut onClick={() => { const x = sauNhanh(s, nh, lc); setNh(null); setLc(null); quaTuanMoi(x); }}>{tr("Tiếp tục", "Continuer", "Continue")} <ArrowRight size={15} className="inline align-[-3px]" /></Nut></div>
      </>}
    </>);
  }

  if (buoc === "yen") return khung(<>
    <LoiLeon cam="mim-cuoi">{tr("Một tuần yên ả ở Paris. Không có chuyện gì đặc biệt, và thế cũng tốt.", "Une semaine tranquille à Paris. Rien de spécial, et c'est très bien.", "A quiet week in Paris. Nothing special, and that's fine.")}</LoiLeon>
    {yn != null && <div className="mcf-pl-thu mt-3 rounded-2xl bg-[#fdf6e3] p-4 text-[#2b2118]">
      <p className="m-0 text-xs font-extrabold uppercase tracking-wider text-[#92400e]">{tr("Léon dạy một thành ngữ, đã chép vào sổ tay", "L'expression de Léon, notée au carnet", "Léon's idiom, added to your notebook")}</p>
      <p lang="fr" className="m-0 mt-1 font-serif text-lg font-bold">{THANH_NGU[yn].fr}</p>
      <p className="m-0 text-sm text-[#57473a]">{THANH_NGU[yn].vi}</p>
    </div>}
    <div className="mt-4 text-right"><Nut onClick={() => quaTuanMoi(s)}>{tr("Tuần sau", "Semaine suivante", "Next week")} <ArrowRight size={15} className="inline align-[-3px]" /></Nut></div>
  </>);

  if (buoc === "canh") {
    const c = CANH[k];
    const tra = (j) => { if (chon != null) return; setChon(j); phat(j === 0 ? "dung" : "sai"); bao(j === 0, c.pa[0]); if (j !== 0) ghiSai({ fr: c.pa[0], nghia: c.tinh, giai: c.gt }); };
    const nhac = () => { setBo(tron([1, 2, 3].filter((j) => j < c.pa.length)).slice(0, 2)); setS((x) => cong(x, { tt: -3 })); phat("bam"); };
    const tiep = () => { setChon(null); setBo(null); quaTuanMoi(sauCau(s, k, chon === 0)); };
    return khung(<>
      {c.dau && <LoiLeon cam="nhay-mat">{c.ch.mo}</LoiLeon>}
      <p className="m-0 mt-3 flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-orange-600"><MapPin size={13} /><span lang="fr">{c.noi}</span></p>
      <p className="m-0 mt-1 text-sm text-soft">{c.tinh}</p>
      <div className="mcf-cau-vao mt-4 flex items-start gap-3">
        <Mat ten={c.ai} size={64} />
        <div>
          <p className="m-0 text-xs font-bold text-soft" lang="fr">{c.ai}</p>
          <p lang="fr" className="m-0 mt-1 rounded-3xl rounded-tl-md bg-surface2 px-4 py-3 text-base text-ink">{c.noi_}</p>
        </div>
      </div>
      <CauTracNghiem key={k} pa={c.pa} onTra={tra} daChon={chon} laPhap kieu="thoai" bo={bo} />
      {chon == null && !bo && <button type="button" onClick={nhac} className="mt-3 inline-flex cursor-pointer items-center gap-2 rounded-full border border-solid border-orange-300 bg-surface px-3 py-1.5 font-sans text-xs font-bold text-ink"><Leon cam="nhay-mat" size={22} /> {tr("Léon nhắc nhỏ (−3 tinh thần)", "Léon souffle (−3 moral)", "Léon whispers (−3 mood)")}</button>}
      {chon != null && <>
        <div className="mcf-cau-vao mt-4 flex items-start gap-3">
          <Mat ten={c.ai} />
          <p lang="fr" className="m-0 rounded-3xl rounded-tl-md bg-surface2 px-4 py-2.5 text-base text-ink">{chon === 0 ? c.dap : "… Pardon ?"}</p>
        </div>
        <LoiLeon cam={chon === 0 ? "duoc-do" : "hum"}>{chon === 0 ? tr("Chuẩn luôn! ", "Parfait ! ", "Spot on! ") : <>{tr("Câu hợp hơn là: ", "Il valait mieux dire : ", "Better to say: ")}<strong lang="fr">{c.pa[0]}</strong>. </>}{c.gt}</LoiLeon>
        {chon === 0 && c.cuoi && <LoiLeon cam="yeu-qua">{c.ch.ket}</LoiLeon>}
        <div className="mt-4 text-right"><Nut onClick={tiep}>{tr("Tiếp tục", "Continuer", "Continue")} <ArrowRight size={15} className="inline align-[-3px]" /></Nut></div>
      </>}
    </>);
  }

  if (buoc === "thang") {
    const t = tinhThang(s), cuoi = hetNam(s), sau = THANG()[Math.min(11, s.thang + 1)][1];
    const tiepThang = () => { phat("tiep"); if (cuoi) setBuoc("het"); else { setS(sangThang(s)); setBuoc("lich"); } };
    return khung(<>
      <p className="m-0 text-xs font-extrabold uppercase tracking-widest text-orange-600">{tr("Tổng kết tháng", "Bilan du mois", "Month review")}</p>
      <div className="mt-3 grid gap-1.5 rounded-2xl bg-surface2 p-4 text-sm text-ink">
        <p className="m-0 flex justify-between"><span>{tr("Tiền đang có", "Argent", "Money")}</span><b className="tabular-nums">{s.tien} €</b></p>
        <p className="m-0 flex justify-between"><span>{tr("Học bổng", "Bourse", "Grant")}</span><b className="tabular-nums text-ok">+{t.thu} €</b></p>
        <p className="m-0 flex justify-between"><span>{tr("Tiền nhà", "Loyer", "Rent")}</span><b className="tabular-nums text-danger">−{t.chi} €</b></p>
        <p className="m-0 flex justify-between border-0 border-t border-solid border-line pt-1.5"><span>{tr("Còn lại", "Reste", "Left")}</span><b className="tabular-nums">{t.con} €</b></p>
        {!cuoi && <p className="m-0 flex justify-between"><span>{tr("Nhớ nhà", "Mal du pays", "Homesick")}</span><b className="tabular-nums text-danger">−{t.nho} {tr("tinh thần", "moral", "mood")}</b></p>}
      </div>
      <LoiLeon cam={t.vay ? "hum" : "duoc-do"}>{t.vay ? tr("Thiếu tiền nhà rồi! Lần này ta cho vay, nhưng tuần đầu tháng sau bạn phải đi làm nhé.", "Il manque de quoi payer le loyer ! Je te prête, mais au travail la première semaine.", "You're short on rent! I'll lend you this time, but you work first week next month.") : tr("Một tháng nữa trôi qua êm đẹp. Paris bắt đầu quen với bạn rồi.", "Encore un mois de passé. Paris s'habitue à toi.", "Another month gone. Paris is getting used to you.")}</LoiLeon>
      <div className="mt-4 flex flex-wrap justify-end gap-2">
        {dau && <Nut onClick={() => { phat("tiep"); onXong({ diem: s.diem, dung: s.dung, tong: Math.max(1, s.tong) }); }}>{tr("Nộp điểm ván đấu", "Envoyer le score du duel", "Submit duel score")} <ArrowRight size={15} className="inline align-[-3px]" /></Nut>}
        {!dau && s.tong > 0 && !cuoi && <Nut phu onClick={() => { const x = sangThang(s); setBuoc("lich"); luuDiem(x); }}><Save size={14} className="mr-1 inline align-[-2px]" />{tr("Lưu điểm và nghỉ", "Enregistrer et s'arrêter", "Save and stop")}</Nut>}
        {!dau && <Nut onClick={tiepThang}>{cuoi ? tr("Kết thúc năm", "Fin de l'année", "End the year") : sau} <ArrowRight size={15} className="inline align-[-3px]" /></Nut>}
      </div>
    </>);
  }

  /* het: màn kết năm với kết cục riêng (giai đoạn 5). */
  const veDau = () => { luuNgay(null); setS(null); setBuoc("lich"); };
  return <ManKet s={s} ky={ky} ho={ho} uid={uid.current} kho={kho} onHo={setHo} onLai={veDau} onLuu={() => { const r = { diem: s.diem, dung: s.dung, tong: Math.max(1, s.tong) }; veDau(); onXong(r); }} />;
}
