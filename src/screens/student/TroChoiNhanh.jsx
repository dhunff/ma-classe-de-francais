import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { ArrowLeft, Check, Droplet, Drama, Ear, Hand, Heart, Loader2, Mail, Mailbox, PenTool, Play, RadioTower, RotateCcw, Scale, Swords, Target, TrainFront, Trophy, Volume2, X, Zap } from "lucide-react";
import { PhatAm } from "./NgheNoi.jsx";
import { soCau } from "../../../supabase/functions/_shared/soCau.js";
import ThamTu from "./thamTu/ThamTu.jsx";
import { khoThamTu } from "../../shared/thamTuStore.js";
import { khoMotNam } from "../../shared/motNamStore.js";
import { khoDoVui } from "../../shared/doVuiStore.js";
import { khoPhienToa } from "../../shared/phienToaStore.js";
import DoVui from "./doVui/DoVui.jsx";
import PhienToa from "./phienToa/PhienToa.jsx";
import MotNam from "./paris/MotNam.jsx";
import { tr } from "../../shared/i18n.jsx";
import { phat } from "../../shared/amThanh.js";
import { Leon, LeonNoi } from "../../shared/leon.jsx";
import DaiDauTrang from "../../shared/DaiDauTrang.jsx";
import { ChanThe, HinhChim, OMau, THE_BAM } from "../../shared/TheNoiDung.jsx";
import { TRO_CHOI, MO_NGAN, MO_THE_TROI } from "./danhMucTroChoi.js";
import { motion, MotionConfig } from "framer-motion";
import { MUC_CHOI, khopCap, docDanhTuGioi, docMuaChu, phuongAnNghia, docCauNghe, ghiTroChoi, docKyLuc, docXepCau, docSanLoi, docDungSai, tron } from "../../shared/troChoiNhanh.js";

import { ngauNhien, datHat, boHat, hatMoi } from "../../shared/ngauNhien.js";
import { dsDauTroChoi, taoDauTroChoi, nopDauTroChoi, loiDau } from "../../shared/troChoiDau.js";
import { useGiuPhongThi } from "../exam/LuotThi.jsx";
import { nhanChuoi, laHoaToc, diemGioiTinh, diemPhan, diemMuaChu, diemXepCau, diemGhepBang, diemKhoanh, DIEM_THAY, diemMatThu, thuongPin, diemSanKhau, chiaToa, phuongAnSua, laThu, CACH_LAP, quyTacDuoi, chiaCuon, toaSai, tauDung, soLan, viTriNgang, chonLan } from "../../shared/troChoiLuat.js";
import { KhungCtx, useKhung, useKetQua, useSan, useDongHo, useHen, useDaTroi, useAmTam, giamChuyenDong, ChiSo, DongHo, Diem, Mang, BaoKetQua, LoiGiai, ThanhChoi, TamChe, HoiThoat, HopLuat, ManKetQua } from "./khungTroChoi.jsx";
import { DauTau, BanhToa, CuonBang, SongAm, HoaVuon, TiaVo } from "./hinhTroChoi.jsx";
import { ChonCheDo, ChonKieu, ChonMuc, TheLoiThach, KetQuaDau, DauTruong } from "./DauTroChoi.jsx";
/* Ba trò chơi nhanh (27/10, migration 168). /etudiant/tro-choi là sảnh, /etudiant/tro-choi/:ma
 * là một trò. Câu hỏi dựng từ kho có sẵn (xem shared/troChoiNhanh.js); điểm, kỷ lục và XP
 * ghi qua RPC ghi_tro_choi, mỗi lượt cũng tính một ngày học cho chuỗi. */

/* `dauMau`: danh sách trận giả, CHỈ /preview.html truyền vào. */
export default function TroChoiNhanh({ dauMau, banMau }) {
  const { ma } = useParams();
  const ds = TRO_CHOI();
  const tc = ds.find((x) => x.ma === ma);
  if (tc) return <ManChoi tc={tc} banMau={banMau} />;
  return <Sanh ds={ds} dauMau={dauMau} />;
}

/* ─────────── Sảnh ─────────── */
/* 15/11 (chủ dự án: « làm lại phần các trò chơi, các trò đều có PvP hết »): khối đầu, Đấu trường
   (lời thách đến lượt mình, đang chờ, kết quả gần đây), rồi các nhóm trò; mọi thẻ mang nhãn PvP. */
function Sanh({ ds, dauMau }) {
  const [kl, setKl] = useState({});
  const [dau, setDau] = useState(dauMau);
  useEffect(() => { docKyLuc().then(setKl, () => {}); if (!dauMau) dsDauTroChoi().then(setDau); }, [dauMau]);
  return (
    <div className="mx-auto max-w-5xl px-4 pb-16 pt-4">
      <DaiDauTrang kieu="tro_choi" cam="yeah" khongDe tieuDe={tr("Trò chơi", "Jeux", "Games")}
        moTa={tr("Mỗi ván 1–2 phút, có XP và tính vào chuỗi ngày học. Trò nào cũng thách được bạn bè: bạn chơi trước, bạn bè chơi đúng ván đó.", "1 à 2 minutes par partie, XP et série inclus. Chaque jeu se joue aussi en duel.", "1–2 minutes per round, earns XP and counts for your streak. Every game can be a duel.")} />

      <section>
        <h2 className="m-0 flex items-center gap-2 text-lg font-extrabold text-ink"><span className="grid h-8 w-8 place-items-center rounded-xl bg-primary-soft text-primary"><Swords size={17} /></span>{tr("Đấu trường", "L'arène", "The arena")}</h2>
        <DauTruong ds={dau} troChoi={ds} />
      </section>

      <SanhTro ds={ds} kl={kl} />
    </div>
  );
}

/* 16/11 (chủ dự án: « nhìn như kia giống liệt kê game quá »): thôi xếp 12 thẻ màu cùng cỡ theo năm
   nhóm. Ba trò có cốt truyện (có ảnh Léon) lên khối lớn kiểu áp phích, một to hai nhỏ; các trò
   1–2 phút thành thẻ nền trắng gọn (ô biểu tượng màu, một dòng mô tả), lọc theo kỹ năng bằng dải
   nút có vệt trượt. Đổi bộ lọc thì lưới dựng lại (key) với mcf-cau-vao, KHÔNG dùng hiệu ứng thoát. */
const NHOM_TRO = () => [
  ["tat", tr("Tất cả", "Tout", "All")],
  ["tu", tr("Từ vựng", "Vocabulaire", "Vocabulary")],
  ["ng", tr("Nghe và nói", "Écoute et oral", "Listening and speaking")],
  ["np", tr("Ngữ pháp", "Grammaire", "Grammar")],
];

function KyLuc({ ma, kl, sang }) {
  /* Chưa chơi mức nào thì không hiện: ba dấu gạch trên mọi thẻ chỉ làm rối. */
  if (!["de", "vua", "kho"].some((m) => kl[`${ma}:${m}`] != null)) return null;
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold ${sang ? "bg-white/20" : "bg-surface2 text-soft"}`} title={tr("Kỷ lục Dễ · Vừa · Khó", "Records Facile · Moyen · Difficile", "Best Easy · Medium · Hard")}>
      <Trophy size={13} />{["de", "vua", "kho"].map((m, j) => <span key={m} className="tabular-nums">{j > 0 && <span className="opacity-50"> · </span>}<span className="opacity-70">{["D", "V", "K"][j]}</span> {kl[`${ma}:${m}`] ?? "—"}</span>)}
    </span>
  );
}
const NhanPvp = ({ sang }) => (
  <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-extrabold ${sang ? "bg-black/25" : "bg-primary-soft text-primary"}`} title={tr("Thách đấu được bạn bè", "Jouable en duel", "Playable as a duel")}><Swords size={12} /> PvP</span>
);

/* Áp phích trò có cốt truyện. `lon`: ô to bên trái. */
function ApPhich({ x, kl, lon, i }) {
  const { ma, Icon, nen, ten, mo, leon, pvp } = x;
  return (
    <Link to={`/etudiant/tro-choi/${ma}`} style={{ animationDelay: `${i * 70}ms` }}
      className={`mcf-cau-vao group relative flex flex-col overflow-hidden rounded-3xl bg-gradient-to-br ${nen} p-6 text-white no-underline shadow-[0_16px_36px_rgba(0,0,0,0.14)] transition-[transform,box-shadow] duration-300 ease-out hover:-translate-y-1 hover:shadow-[0_24px_48px_rgba(0,0,0,0.2)] active:scale-[0.99] motion-reduce:transition-none motion-reduce:hover:translate-y-0 ${lon ? "min-h-[300px] md:col-span-2 md:row-span-2 md:p-8" : "min-h-[214px]"}`}>
      {leon && <img src={leon.src} alt="" aria-hidden loading="lazy" draggable={false} style={leon.kieu} className={`mcf-leon-nen pointer-events-none absolute w-auto select-none object-contain object-right-bottom transition-transform duration-500 ease-out group-hover:scale-105 ${leon.lop}`} />}
      <span className="relative flex items-center gap-2">
        <span className={`grid place-items-center rounded-2xl bg-white/25 ${lon ? "h-14 w-14" : "h-11 w-11"}`}><Icon size={lon ? 28 : 22} /></span>
        {pvp !== false && <NhanPvp sang />}
      </span>
      <span className={`relative mt-auto block pt-6 font-extrabold leading-tight tracking-tight ${leon?.chu ?? ""} ${lon ? "text-3xl md:text-4xl" : "text-xl"}`}>{ten}</span>
      <span className={`relative mt-1.5 block leading-snug text-white/90 ${leon?.chu ?? ""} ${lon ? "text-[15px]" : "text-sm"}`}>{lon ? (MO_NGAN[ma] ? tr(...MO_NGAN[ma]) : mo) : tr(...MO_THE_TROI[ma])}</span>
      <span className="relative mt-4 flex flex-wrap items-center gap-2 text-sm font-bold">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-1.5 text-[#111] transition-transform duration-300 group-hover:translate-x-0.5"><Play size={14} className="fill-current" /> {tr("Chơi", "Jouer", "Play")}</span>
        {lon && <KyLuc ma={ma} kl={kl} sang />}
      </span>
    </Link>
  );
}

/* Thẻ gọn của trò 1–2 phút: khuôn thẻ chung (shared/TheNoiDung.jsx), màu ở ô biểu tượng và vạch chân. */
function TheTro({ x, kl, tenNhom, i }) {
  const { ma, Icon, nen, ten, pvp } = x;
  return (
    <Link to={`/etudiant/tro-choi/${ma}`} style={{ animationDelay: `${i * 45}ms` }}
      className={`mcf-cau-vao ${THE_BAM} flex flex-col p-5 no-underline`}>
      <HinhChim Icon={Icon} />
      <span className="flex items-start justify-between gap-2">
        <OMau mau={nen} Icon={Icon} />
        {pvp !== false && <NhanPvp />}
      </span>
      <span className="mt-4 block text-[11px] font-extrabold uppercase tracking-wide text-soft">{tenNhom}</span>
      <span className="mt-0.5 block text-base font-extrabold leading-snug text-ink">{ten}</span>
      <span className="mt-1.5 block text-sm leading-snug text-soft">{tr(...MO_THE_TROI[ma])}</span>
      <span className="mt-2.5 block empty:hidden"><KyLuc ma={ma} kl={kl} /></span>
      <ChanThe mau={nen}>{tr("Chơi", "Jouer", "Play")}</ChanThe>
    </Link>
  );
}

function SanhTro({ ds, kl }) {
  const [loc, setLoc] = useState("tat");
  const nhom = NHOM_TRO();
  const tenNhom = Object.fromEntries(nhom);
  const truyen = ds.filter((x) => x.leon);
  const nhanh = ds.filter((x) => !x.leon);
  const hien = nhanh.filter((x) => loc === "tat" || x.nhom === loc);
  return (
    <MotionConfig reducedMotion="user">
      <section className="mt-9">
        <h2 className="m-0 text-lg font-extrabold text-ink">{tr("Phiêu lưu cùng Léon", "Les aventures de Léon", "Adventures with Léon")}</h2>
        <p className="m-0 mt-0.5 text-sm text-soft">{tr("Trò dài có cốt truyện: đọc hiểu và văn hoá Pháp, chơi nhiều buổi.", "Des jeux à histoire : lecture et culture française, sur plusieurs séances.", "Story games: reading and French culture, played over several sessions.")}</p>
        <div className="mt-4 grid gap-4 md:grid-cols-3 md:grid-rows-2">
          {truyen.map((x, i) => <ApPhich key={x.ma} x={x} kl={kl} lon={i === 0} i={i} />)}
        </div>
      </section>

      <section className="mt-10">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="m-0 text-lg font-extrabold text-ink">{tr("Chơi nhanh", "Parties rapides", "Quick rounds")}</h2>
            <p className="m-0 mt-0.5 text-sm text-soft">{tr("Mỗi ván 1–2 phút. Chọn kỹ năng bạn muốn luyện.", "1 à 2 minutes par partie. Choisissez la compétence à travailler.", "1–2 minutes a round. Pick the skill you want to train.")}</p>
          </div>
          <div role="tablist" aria-label={tr("Kỹ năng", "Compétence", "Skill")} className="no-scrollbar flex max-w-full gap-1 overflow-x-auto rounded-2xl bg-surface p-1 shadow-sm">
            {nhom.map(([k, ten]) => {
              const chon = loc === k;
              return (
                <button key={k} type="button" role="tab" aria-selected={chon} onClick={() => { if (!chon) phat("bam"); setLoc(k); }}
                  className={`relative shrink-0 cursor-pointer rounded-xl border-0 bg-transparent px-3.5 py-2 font-sans text-sm font-bold transition-colors ${chon ? "text-on-primary" : "text-soft hover:text-ink"}`}>
                  {chon && <motion.span layoutId="sanh-tro-loc" aria-hidden transition={{ type: "spring", stiffness: 420, damping: 34 }} className="absolute inset-0 rounded-xl bg-primary shadow-sm" />}
                  <span className="relative">{ten}</span>
                </button>
              );
            })}
          </div>
        </div>
        <div key={loc} className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {hien.map((x, i) => <TheTro key={x.ma} x={x} kl={kl} tenNhom={tenNhom[x.nhom]} i={i} />)}
        </div>
      </section>
    </MotionConfig>
  );
}

/* ─────────── Khung một trò: chọn trình độ → chơi → kết quả ─────────── */
/* Trò đua giờ thì đếm 3 · 2 · 1 sau khi dữ liệu đã về; trò khác vào thẳng. */
const CO_DEM = (ma, kieu) => ["gioi_tinh", "mua_chu", "xep_cau"].includes(ma) || (ma === "dung_sai" && kieu === "nhanh");
/* PvP (15/11, migration 214): « Thách bạn bè » → chơi với hạt giống mới, nộp thì tạo trận và báo bạn.
   ?dau=<id> → nhận lời: khoá mức + cách chơi theo trận, chơi đúng hạt giống, nộp một lần, so điểm. */
function ManChoi({ tc, banMau }) {
  const nav = useNavigate();
  const [tham] = useSearchParams();
  const maDau = tham.get("dau");
  const [muc, setMuc] = useState("vua");          // de | vua | kho (MUC_CHOI)
  const [kieu, setKieu] = useState(tc.kieu?.[0]?.ma ?? null);
  const [buoc, setBuoc] = useState("chon");       // chon | choi | xong
  const [kq, setKq] = useState(null);             // { diem, dung, tong }
  const [ghi, setGhi] = useState(null);           // kết quả RPC
  const [van, setVan] = useState(0);
  const [cheDo, setCheDo] = useState("mot");      // mot | dau
  const [ban, setBan] = useState(null);           // bạn được thách
  const [nhan, setNhan] = useState(maDau ? undefined : null);   // trận đang nhận lời (undefined = đang tải)
  const [dauKq, setDauKq] = useState(null);       // { dang: gui|nop, kq }
  const [baoLoi, setBaoLoi] = useState("");
  const hat = useRef(null);
  /* Khung chung của ván (23/12, khungTroChoi.jsx). dem: null | "cho" (đợi dữ liệu) | "dem" (3 · 2 · 1). */
  const [dem, setDem] = useState(null);
  const [dung, setDung] = useState(false);        // người chơi bấm tạm dừng
  const [hop, setHop] = useState(null);           // null | { ma: "luat" } | { ma: "thoat", kieu }
  const [coLam, setCoLam] = useState(false);      // đã trả lời ít nhất một câu
  const [bao, setBao] = useState(null);
  const [sai, setSai] = useState([]);
  const layKq = useRef(null);
  const dsSai = useRef([]);
  const oKhung = useRef(null);

  useEffect(() => {
    if (!maDau) { setNhan(null); return; }
    dsDauTroChoi().then((ds) => {
      const d = (ds || []).find((x) => x.id === maDau && !x.toi_moi && !x.xong && x.tro_choi === tc.ma);
      setNhan(d ?? false);
      if (d) { setMuc(d.muc); if (d.kieu) setKieu(d.kieu); }
    });
  }, [maDau, tc.ma]);
  useEffect(() => () => boHat(), []);

  const laDau = !!nhan || cheDo === "dau";
  const batDau = () => {
    if (cheDo === "dau" && !nhan && !ban) { phat("sai"); setBaoLoi(tr("Chọn một người bạn để thách.", "Choisissez un ami à défier.", "Pick a friend to challenge.")); return; }
    setBaoLoi(""); setDauKq(null);
    if (nhan) { hat.current = nhan.hat; datHat(nhan.hat); }
    else if (cheDo === "dau") { hat.current = hatMoi(); datHat(hat.current); }
    else { hat.current = null; boHat(); }
    layKq.current = null; dsSai.current = []; setCoLam(false); setBao(null);
    setHop(null); setDung(false); setDem(CO_DEM(tc.ma, kieu) ? "cho" : null);
    phat("batDau"); setVan((v) => v + 1); setBuoc("choi");
  };

  const xong = useCallback(async (r) => {
    boHat();
    setHop(null); setDung(false); setDem(null); setSai([...dsSai.current]);
    setKq(r); setBuoc("xong"); setGhi(null);
    phat(r.dung >= r.tong * 0.6 ? "thang" : "hetGio");
    const mucGhi = tc.ma === "phieu_luu" ? "vua" : muc;
    const tong = Math.max(1, r.tong);
    if (nhan) {
      setDauKq({ dang: "nop", kq: null });
      const k = await nopDauTroChoi(nhan.id, { diem: r.diem, dung: r.dung, tong });
      setDauKq({ dang: "nop", kq: k.loi ? { loi: k.loi, chu: tr(...(loiDau(k.loi) ?? [k.loi, k.loi, k.loi])) } : k });
    } else if (cheDo === "dau" && ban && hat.current) {
      setDauKq({ dang: "gui", kq: null });
      /* r.kieu: id vụ án mà Thám tử / Phiên toà vừa chơi. */
      const k = await taoDauTroChoi({ doi: ban.id, troChoi: tc.ma, muc: mucGhi, kieu, vu: r.kieu ?? null, hat: hat.current, diem: r.diem, dung: r.dung, tong });
      setDauKq({ dang: "gui", kq: k.loi ? { loi: k.loi, chu: tr(...(loiDau(k.loi) ?? [k.loi, k.loi, k.loi])) } : k });
    }
    setGhi(await ghiTroChoi(tc.ma, r.diem, r.dung, tong, mucGhi));
  }, [tc.ma, muc, nhan, cheDo, ban, kieu]);

  /* Ván Thách đấu: hộp thoại KHÔNG dừng đồng hồ, không có tạm dừng, để hai bên cùng một luật. */
  const cheVan = !laDau && (dung || !!hop);
  const tam = dem != null || cheVan, khoa = tam || !!hop;
  const [daVe, setDaVe] = useState(0);            // tăng khi dữ liệu của ván đã về
  const san = useCallback(() => { setDaVe((x) => x + 1); setDem((x) => (x === "cho" ? "dem" : x)); }, []);
  const ghiKq = useCallback((ham) => { layKq.current = ham; const r = ham(); setCoLam(!!r && (r.daLam ?? r.tong > 0)); }, []);
  const doc = useCallback((ok, dapAn) => setBao((x) => ({ n: (x?.n ?? 0) + 1, chu: ok ? tr("Đúng", "Juste", "Correct") : dapAn ? tr(`Sai, đáp án là ${dapAn}`, `Faux, la réponse est ${dapAn}`, `Wrong, the answer is ${dapAn}`) : tr("Sai", "Faux", "Wrong") })), []);
  const ghiSai = useCallback((x) => { if (x?.fr && !dsSai.current.some((y) => y.fr === x.fr)) dsSai.current.push(x); }, []);
  const khung = React.useMemo(() => ({ tam, khoa, laDau, san, ghi: ghiKq, bao: doc, ghiSai }), [tam, khoa, laDau, san, ghiKq, doc, ghiSai]);
  const thoatVan = () => { boHat(); setHop(null); setDung(false); setDem(null); setBuoc("chon"); };
  const moThoat = () => {
    const r = layKq.current?.();
    if (!r || !(r.daLam ?? r.tong > 0)) { thoatVan(); return; }
    setHop({ ma: "thoat", kieu: nhan ? "thach" : r.giu && !laDau ? "giu" : "bo" });
  };
  const nopSom = () => { const { diem, dung: d, tong, kieu: k } = layKq.current(); xong({ diem, dung: d, tong: Math.max(1, tong), kieu: k }); };
  useGiuPhongThi(buoc === "choi" && coLam, moThoat);
  const phimThoat = useRef(null);
  /* Nghe ở pha bắt (capture): hộp hướng dẫn của Thám tử, Một năm tự nghe Escape rồi đóng, tới lượt sau thì không còn dấu vết của nó nữa. */
  phimThoat.current = (e) => { if (e.key !== "Escape" || e.defaultPrevented || document.querySelector("[data-huong-dan]")) return; if (hop) setHop(null); else moThoat(); };
  useEffect(() => {
    if (buoc !== "choi") return undefined;
    const k = (e) => phimThoat.current(e);
    window.addEventListener("keydown", k, true); return () => window.removeEventListener("keydown", k, true);
  }, [buoc]);
  /* Vào ván hay ra kết quả thì cuộn về đầu khung: trang không cuộn, chỉ <main> cuộn. Cuộn lại lúc dữ liệu
     về, vì trong lúc tải trang còn ngắn nên lần đầu chưa cuộn tới nơi được. */
  useEffect(() => {
    if (buoc === "chon") return;
    const o = oKhung.current, m = o?.closest("main");
    if (m) m.scrollTop += o.getBoundingClientRect().top - m.getBoundingClientRect().top; else o?.scrollIntoView({ block: "start" });
  }, [buoc, van, daVe]);

  const Game = tc.ma === "dung_sai" && kieu === "phien" ? PhienToa : { gioi_tinh: GioiTinh, nghe_chon: NgheChon, mua_chu: MuaChu, xep_cau: XepCau, san_loi: SanLoi, dung_sai: DungSai,
    chep_nhanh: ChepNhanh, noi_mo_khoa: NoiMoKhoa, tham_tu: ThamTu, do_vui: DoVui, phieu_luu: MotNam }[tc.ma];
  return (
    <div ref={oKhung} className={`mx-auto px-4 ${buoc === "choi" ? "max-w-5xl pb-6 pt-1" : "max-w-3xl pb-16 pt-4"}`}>
      {buoc !== "choi" && (
        <button type="button" onClick={() => nav("/etudiant/tro-choi")}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border-0 bg-surface px-4 py-2 font-sans text-sm font-bold text-ink shadow-sm">
          <ArrowLeft size={16} /> {tr("Trò chơi", "Jeux", "Games")}
        </button>
      )}
      {buoc === "chon" && (
        <div className={`mt-3 flex items-center gap-3 rounded-3xl bg-gradient-to-br ${tc.nen} p-4 text-white`}>
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-white/25"><tc.Icon size={24} /></span>
          <div className="min-w-0">
            <h1 className="m-0 text-xl font-extrabold">{tc.ten}</h1>
            <p className="m-0 text-sm text-white/90">{tc.mo}</p>
          </div>
        </div>
      )}
      {buoc === "chon" && (
        <div className="relative mt-3 overflow-clip rounded-3xl bg-surface px-6 pt-4 text-center shadow-[0_8px_30px_rgb(0,0,0,0.06)]">
          {/* 15/11: overflow-clip chứ không overflow-hidden: quầng màu tràn 64px, và overflow-hidden vẫn để trình duyệt cuộn ngang thẻ khi bấm nút bên trong (nội dung lệch sang trái). */}
          {/* 31/10: nền mang màu của chính trò đó, bong bóng Léon có đuôi, thẻ mức tô màu đầy đủ. */}
          <div aria-hidden className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${tc.nen} opacity-[0.14]`} />
          <div aria-hidden className={`pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-gradient-to-br ${tc.nen} opacity-30 blur-2xl`} />
          <div className="relative">
          <LeonNoi cam="nhay-mat" size={52} className="mb-3 text-left">{tr("Sẵn sàng chưa? Vào chơi cùng ta nào!", "Prêt ? On joue ensemble !", "Ready? Let's play!")}</LeonNoi>
          {nhan === undefined && <p className="m-0 mb-6 flex items-center justify-center gap-2 text-sm text-soft"><Loader2 size={14} className="mcf-spin" /> {tr("Đang mở lời thách…", "Ouverture du défi…", "Opening the challenge…")}</p>}
          {nhan === false && <p className="m-0 mb-6 rounded-2xl bg-warn-soft px-4 py-3 text-sm font-bold text-warn">{tr("Lời thách này không còn (đã chơi hoặc không dành cho bạn). Bạn vẫn chơi được như thường.", "Ce défi n'est plus disponible. Vous pouvez jouer normalement.", "This challenge is no longer available. You can still play normally.")}</p>}
          {nhan && <TheLoiThach d={nhan} nen={tc.nen} tenKieu={tc.kieu?.find((k) => k.ma === nhan.kieu)?.ten} />}
          {!nhan && nhan !== undefined && <ChonCheDo cheDo={cheDo} setCheDo={(m) => { setCheDo(m); setBaoLoi(""); }} ban={ban} setBan={(b) => { setBan(b); setBaoLoi(""); }} nen={tc.nen} banMau={banMau} />}
          {!nhan && tc.kieu && <>
            <p className="m-0 text-sm font-extrabold text-ink">{tr("Cách chơi", "Mode", "Mode")}</p>
            <ChonKieu ds={tc.kieu} kieu={kieu} setKieu={setKieu} nen={tc.nen} />
          </>}
          {tc.ma !== "phieu_luu" && !nhan && <>
          <p className="m-0 text-sm font-extrabold text-ink">{tr("Mức độ", "Difficulté", "Difficulty")}</p>
          <ChonMuc muc={muc} setMuc={setMuc} nen={tc.nen} />
          </>}
          {tc.ma === "phieu_luu" && laDau && <p className="m-0 mx-auto max-w-md text-xs text-soft">{tr("Ván đấu Một năm ở Paris là MỘT tháng chơi từ đầu, không đụng tới năm bạn đang chơi dở.", "Le duel dure UN mois, sans toucher à votre année en cours.", "The duel is ONE month from scratch; your saved year is untouched.")}</p>}
          {baoLoi && <p className="m-0 mt-4 text-sm font-bold text-danger">{baoLoi}</p>}
          {/* Dính đáy khung cuộn: màn thấp hay điện thoại vẫn thấy nút mà không phải cuộn. */}
          <div className="pointer-events-none sticky bottom-0 z-10 mt-4 py-3">
          <button type="button" disabled={nhan === undefined} onClick={batDau}
            className={`pointer-events-auto inline-flex cursor-pointer items-center gap-2 rounded-full border-0 bg-gradient-to-br ${tc.nen} px-9 py-3.5 font-sans text-base font-extrabold text-white shadow-[0_12px_26px_rgba(0,0,0,0.22)] transition-transform hover:-translate-y-0.5 active:scale-[0.97]`}>
            {laDau ? <Swords size={18} /> : <Play size={18} />} {nhan ? tr("Nhận lời thách", "Relever le défi", "Accept the challenge") : laDau ? tr("Chơi và gửi lời thách", "Jouer et défier", "Play and challenge") : tr("Bắt đầu", "Commencer", "Start")}
          </button>
          </div>
          </div>
        </div>
      )}

      {buoc === "choi" && (
        <KhungCtx.Provider value={khung}>
          <ThanhChoi tc={tc} laDau={laDau} dangTam={dung} onThoat={moThoat} onDung={() => setDung((x) => !x)} onLuat={() => setHop({ ma: "luat" })} />
          <BaoKetQua bao={bao} />
          <div className="relative">
            <div className={`[&>*]:!mt-3 ${tam ? "mcf-tam" : ""}`} inert={dem === "dem" || cheVan ? "" : null}>
              <ThuLai.Provider value={batDau}><Game key={van} cap={MUC_CHOI[muc].cap} he={MUC_CHOI[muc]} muc={muc} kieu={kieu} onXong={xong} dau={nhan ? { vu: nhan.vu } : laDau ? {} : null} kho={tc.ma === "tham_tu" ? khoThamTu : tc.ma === "phieu_luu" ? khoMotNam : tc.ma === "do_vui" ? khoDoVui : tc.ma === "dung_sai" ? khoPhienToa : null} /></ThuLai.Provider>
            </div>
            {(dem === "dem" || cheVan) && <TamChe tc={tc} dem={dem === "dem" && !hop && !dung} dung={dung && !hop} onDem={() => setDem(null)} onTiep={() => setDung(false)} />}
          </div>
          {hop?.ma === "luat" && <HopLuat tc={tc} dongHoChay={laDau} onDong={() => setHop(null)} />}
          {hop?.ma === "thoat" && <HoiThoat kieu={hop.kieu} dongHoChay={laDau} onChoiTiep={() => setHop(null)} onThoat={hop.kieu === "thach" ? nopSom : thoatVan} />}
        </KhungCtx.Provider>
      )}

      {buoc === "xong" && kq && (
        <ManKetQua key={van} tc={tc} kq={kq} sai={sai} ghi={ghi} tenMuc={{ de: tr("Dễ", "Facile", "Easy"), vua: tr("Vừa", "Moyen", "Medium"), kho: tr("Khó", "Difficile", "Hard") }[tc.ma === "phieu_luu" ? "vua" : muc]}
          khoiDau={dauKq && <KetQuaDau dang={dauKq.dang} kq={dauKq.kq} ban={ban} diemToi={kq.diem} dungToi={kq.dung} d={nhan} />}
          nut={<>
            {nhan ? (
              <button type="button" onClick={() => { const b = { id: nhan.doi_phuong?.id, name: nhan.doi_phuong?.name, avatar: nhan.doi_phuong?.avatar }; nav(`/etudiant/tro-choi/${tc.ma}`, { replace: true }); setNhan(null); setCheDo("dau"); setBan(b.id ? b : null); setDauKq(null); setBuoc("chon"); }}
                className="inline-flex cursor-pointer items-center gap-2 rounded-full border-0 bg-primary px-7 py-3 font-sans text-base font-extrabold text-on-primary active:scale-[0.97]">
                <Swords size={16} /> {tr("Thách lại", "Revanche", "Rematch")}
              </button>
            ) : (
            <button type="button" onClick={batDau}
              className="inline-flex cursor-pointer items-center gap-2 rounded-full border-0 bg-primary px-7 py-3 font-sans text-base font-extrabold text-on-primary active:scale-[0.97]">
              <RotateCcw size={16} /> {cheDo === "dau" ? tr("Thách thêm ván nữa", "Nouveau défi", "Another challenge") : tr("Chơi lại", "Rejouer", "Play again")}
            </button>)}
            <Link to="/etudiant/tro-choi" className="inline-flex items-center rounded-full border border-solid border-line bg-surface px-6 py-2.5 text-sm font-bold text-ink no-underline">
              {tr("Trò khác", "Autre jeu", "Other game")}
            </Link>
          </>} />
      )}
    </div>
  );
}

/* Nạp kho câu của một ván (23/12). Ba trạng thái tách bạch: null = đang tải, HONG = không tải được, còn lại = dữ liệu (có thể ít).
   Hàm nạp trả null hoặc ném lỗi đều là HONG: trước đây null bị coi là « đang tải » nên ván quay chờ mãi. */
const HONG = Object.freeze({ hong: true });   // KHÔNG dùng chuỗi hay mảng: đồng hồ các trò chạy theo `ds?.length`
function useKho(nap, cap) {
  const [kho, setKho] = useState(null);
  const napRef = useRef(nap);
  useEffect(() => {
    let con = true;
    napRef.current(cap).then((d) => { if (con) setKho(d ?? HONG); }, () => { if (con) setKho(HONG); });
    return () => { con = false; };
  }, [cap]);
  return kho;
}
/* « Thử lại » mở lại cả ván (batDau): hạt giống đặt lại từ đầu nên ván đấu vẫn đúng đề của hai bên. */
const ThuLai = React.createContext(null);
function Dang({ chu, loi }) {
  const thuLai = React.useContext(ThuLai);
  if (loi) return (
    <div role="alert" className="mt-6 flex flex-col items-center rounded-3xl bg-surface p-8 text-center">
      <Leon cam="buon-ngu" size={96} />
      <p className="m-0 mt-3 text-lg font-extrabold text-ink">{tr("Không tải được câu hỏi", "Impossible de charger les questions", "Couldn't load the questions")}</p>
      <p className="m-0 mt-1 text-sm text-soft">{tr("Kiểm tra kết nối mạng rồi thử lại. Ván này chưa bắt đầu nên không mất gì.", "Vérifiez votre connexion puis réessayez. La partie n'a pas commencé.", "Check your connection and try again. The round hasn't started, so nothing is lost.")}</p>
      <button type="button" onClick={thuLai} className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-2xl border-0 bg-primary px-5 py-3 font-sans text-sm font-extrabold text-on-primary"><RotateCcw size={16} /> {tr("Thử lại", "Réessayer", "Try again")}</button>
    </div>
  );
  return <div role="status" className="mt-6 grid place-items-center rounded-3xl bg-surface p-10 text-soft"><Loader2 size={22} className="mcf-spin" /><p className="m-0 mt-2 text-sm">{chu}</p></div>;
}
const TrongKho = () => (
  <div className="mt-6 rounded-3xl bg-surface p-8 text-center text-sm text-soft">{tr("Chưa đủ câu cho mức này. Quay lại rồi chọn mức khác.", "Pas assez de questions pour ce niveau. Revenez et choisissez-en un autre.", "Not enough questions at this level. Go back and pick another one.")}</div>
);

/* ─────────── 1. Le hay La ─────────── */
const loiGiong = (w) => {
  const q = quyTacDuoi(w.tu, w.mao);
  if (!q) return null;
  return q.ngoaiLe ? tr(`Đuôi -${q.duoi} thường là ${q.giong}, riêng « ${q.ngoaiLe} » là ngoại lệ.`, `Les noms en -${q.duoi} prennent souvent ${q.giong}, mais « ${q.ngoaiLe} » fait exception.`, `Nouns in -${q.duoi} usually take ${q.giong}, but “${q.ngoaiLe}” is an exception.`)
    : tr(`Đuôi -${q.duoi}: thường là ${q.giong}.`, `Les noms en -${q.duoi} : souvent ${q.giong}.`, `Nouns in -${q.duoi}: usually ${q.giong}.`);
};
function GioiTinh({ cap, he, onXong }) {
  const GIAY = Math.round(60 * (he?.gio ?? 1));
  const ds = useKho(docDanhTuGioi, cap);
  const [i, setI] = useState(0);
  const [chuoi, setChuoi] = useState(0);
  const [diem, setDiem] = useState(0);
  const [dung, setDung] = useState(0);
  const [tong, setTong] = useState(0);
  const [loe, setLoe] = useState(null);          // { ok, mao } hiệu ứng sau khi chọn
  const [dau, setDau] = useState(null);          // con dấu bưu điện mỗi 5 lá liền: { n, id }
  const ref = useRef({ diem: 0, dung: 0, tong: 0 });
  const chen = useRef({});                        // lá sai quay lại: { vị trí: từ } (ván Thách đấu: luôn rỗng)
  const { tam, khoa, laDau, bao, ghiSai } = useKhung();
  const hen = useHen();
  const xemGiai = !!loe && !loe.ok;
  useSan(ds?.length >= 10);
  const [con, het] = useDongHo(GIAY, ds?.length >= 10 && !tam && !(xemGiai && !laDau), () => onXong({ ...ref.current }));
  useKetQua(() => ({ ...ref.current }));
  const sang = useCallback(() => { setLoe(null); setI((x) => x + 1); }, []);

  const chon = useCallback((mao) => {
    if (!ds?.length || het.current || loe || khoa) return;
    const w = laThu(ds, i, chen.current);
    const ok = w.mao === mao;
    const c = ok ? chuoi + 1 : 0;
    const them = ok ? diemGioiTinh(c, i) : 0;
    ref.current = { diem: ref.current.diem + them, dung: ref.current.dung + (ok ? 1 : 0), tong: ref.current.tong + 1 };
    setChuoi(c); setDiem(ref.current.diem); setDung(ref.current.dung); setTong(ref.current.tong);
    phat(ok ? (c > 0 && c % 5 === 0 ? "combo" : "dung") : "sai");
    bao(ok, `${w.mao} ${w.tu}`);
    if (!ok) {
      ghiSai({ fr: `${w.mao} ${w.tu}`, nghia: w.vi, giai: loiGiong(w) ?? (w.mao === "le" ? tr("Danh từ giống đực", "Nom masculin", "Masculine noun") : tr("Danh từ giống cái", "Nom féminin", "Feminine noun")) });
      if (!laDau && !Object.values(chen.current).includes(w)) chen.current[i + CACH_LAP] = w;
    }
    if (ok && c % 5 === 0) { const id = i; setDau({ n: nhanChuoi(c), id }); hen(() => setDau((d) => (d?.id === id ? null : d)), 1100); }
    setLoe({ ok, mao: w.mao });
    if (ok) hen(sang, 280);
  }, [ds, i, chuoi, loe, khoa, laDau, het, hen, sang, bao, ghiSai]);

  useEffect(() => {
    const k = (e) => { if (e.repeat) return; if (e.key === "ArrowLeft" || e.key === "1") chon("le"); if (e.key === "ArrowRight" || e.key === "2") chon("la"); };
    window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k);
  }, [chon]);

  if (!ds || ds === HONG) return <Dang loi={ds === HONG} chu={tr("Đang chuẩn bị từ…", "Préparation…", "Preparing…")} />;
  if (ds.length < 10) return <TrongKho />;
  return <TheVuot sang={sang} i={i} w={laThu(ds, i, chen.current)} quayLai={!!chen.current[i]} loe={loe} dau={dau} chon={chon} con={con} GIAY={GIAY} diem={diem} nhan={nhanChuoi(chuoi)} dung={dung} tong={tong} chuoi={chuoi} hoaToc={laHoaToc(i)} />;
}

/* « Bưu điện Léon » (28/10): Léon là trưởng bưu cục, mỗi danh từ là một lá thư phải bỏ vào
   đúng bao LE (trái) hoặc LA (phải). Cứ lá thứ 7 là THƯ HOẢ TỐC viền vàng, đúng thì ×2 điểm.
   23/12: trả lời xong thư bay vào ĐÚNG bao, kể cả khi chọn sai, để mắt nhớ hướng. */
function Bao({ mao, oRef, keo, nhan, onBam }) {
  const le = mao === "le";
  return (
    <button ref={oRef} type="button" onClick={onBam} style={{ transform: `scale(${1 + keo * 0.08})` }}
      className={`relative min-h-[76px] cursor-pointer rounded-3xl border-2 border-dashed bg-transparent font-sans transition-transform duration-150 sm:h-full ${le ? "border-sky-500 text-sky-700 dark:text-sky-300" : "border-pink-500 text-pink-700 dark:text-pink-300"}`}>
      <span aria-hidden className={`absolute inset-0 rounded-[1.35rem] ${le ? "bg-sky-500" : "bg-pink-500"}`} style={{ opacity: 0.1 + keo * 0.35 }} />
      <span key={nhan ? "co" : "khong"} className={`relative flex items-center justify-center gap-2 sm:block ${nhan ? "mcf-nay" : ""}`}>
        <Mailbox aria-hidden size={26} className="sm:mx-auto sm:block" /><span lang="fr" className="text-2xl font-extrabold sm:block">{mao}</span><span className="text-xs font-bold sm:block">{le ? tr("đực", "masc.", "masc.") : tr("cái", "fém.", "fem.")}</span>
      </span>
    </button>
  );
}
function TheVuot({ sang, i, w, quayLai, loe, dau, chon, con, GIAY, diem, nhan, dung, tong, chuoi, hoaToc }) {
  const [dx, setDx] = useState(0);
  const { laDau } = useKhung();
  const [bay, setBay] = useState(null);           // đích bay: từ giữa bàn tới giữa bao đúng
  const keo = useRef(null), oBan = useRef(null), oLe = useRef(null), oLa = useRef(null);
  useEffect(() => { setDx(0); setBay(null); keo.current = null; }, [i]);
  useLayoutEffect(() => {
    if (!loe || giamChuyenDong()) return;
    const a = oBan.current.getBoundingClientRect(), b = (loe.mao === "le" ? oLe : oLa).current.getBoundingClientRect();
    setBay({ x: b.left + b.width / 2 - a.left - a.width / 2, y: b.top + b.height / 2 - a.top - a.height / 2 });
  }, [loe]);
  const xuong = (e) => { if (loe) return; keo.current = e.clientX; e.currentTarget.setPointerCapture(e.pointerId); };
  const di = (e) => { if (keo.current != null) setDx(e.clientX - keo.current); };
  const len = () => { if (keo.current == null) return; keo.current = null; if (Math.abs(dx) > 80) chon(dx < 0 ? "le" : "la"); else setDx(0); };
  const bo = () => { keo.current = null; setDx(0); };
  const muc = loe ? 0 : Math.min(1, Math.abs(dx) / 80);
  const saiRoi = !!loe && !loe.ok, giai = saiRoi ? loiGiong(w) : null;
  const theThu = loe && bay ? { transform: `translate(${bay.x}px, ${bay.y}px) rotate(${loe.mao === "le" ? -10 : 10}deg) scale(.2)`, opacity: loe.ok ? 0 : 1, transition: loe.ok ? "transform .28s cubic-bezier(.4,0,.7,.4), opacity .1s .18s" : "transform .4s cubic-bezier(.4,0,.3,1) .25s" }
    : { transform: `translateX(${dx}px) rotate(${dx / 18}deg)`, transition: keo.current != null ? "none" : "transform .2s ease-out" };
  return (
    <div className="mt-6 overflow-hidden rounded-[2rem] bg-gradient-to-r from-sky-500/15 via-transparent to-pink-500/15 p-4 sm:p-5">
      <ChiSo trai={<DongHo con={con} tong={GIAY} />}
        giua={<span className="inline-flex items-center gap-2 text-soft">{dung}/{tong}{nhan > 1 && <span key={nhan} className="mcf-nay rounded-full bg-warn-soft px-2 py-0.5 text-xs font-extrabold text-warn">COMBO ×{nhan}</span>}</span>}
        phai={<Diem so={diem} />} />
      <div className="mt-2 flex min-h-[56px] items-center gap-3">
        <Leon key={loe ? (loe.ok ? "d" : "s") + tong : "n"} cam={loe ? (loe.ok ? "yeah" : "co-len") : hoaToc ? "quyet-tam" : quayLai ? "suy-nghi" : "chao"} size={48} className="mcf-nay shrink-0" />
        <p className="m-0 rounded-2xl rounded-tl-md bg-surface px-3 py-2 text-sm font-bold text-ink shadow-sm">
          {saiRoi ? <><X aria-hidden size={16} className="mr-1 inline align-[-3px] text-danger" />{tr("Lá này vào bao", "Celle-ci va dans le sac", "This one goes in")} <strong lang="fr">{loe.mao.toUpperCase()}</strong></>
            : loe ? <><Check aria-hidden size={15} className="mr-1 inline align-[-2px] text-ok" />{tr("Đúng bao rồi!", "Bon sac !", "Right bag!")}</>
              : hoaToc ? tr("Thư hoả tốc! Bỏ đúng bao được gấp đôi điểm.", "Lettre express ! Points doublés.", "Express letter! Double points.")
                : quayLai ? tr("Lá lúc nãy quay lại đây, nhớ bao chưa?", "La revoilà ! Quel sac déjà ?", "This one's back. Remember its bag?")
                  : chuoi >= 10 ? tr(`${chuoi} lá liền không sót, bưu cục chạy như máy!`, `${chuoi} lettres sans faute, quel tri !`, `${chuoi} in a row, what sorting!`)
                    : tr("Giống đực vào bao LE, giống cái vào bao LA.", "Masculin dans LE, féminin dans LA.", "Masculine in LE, feminine in LA.")}
        </p>
      </div>
      {/* Điện thoại: thẻ rộng hết khung ở trên, hai bao là hai nút lớn ở dưới. Từ sm: bao ở hai bên. */}
      <div className="relative mt-3 grid grid-cols-2 items-center gap-3 sm:h-[300px] sm:grid-cols-[104px_1fr_104px] sm:gap-4">
        <Bao mao="le" oRef={oLe} keo={dx < 0 ? muc : 0} nhan={loe?.mao === "le"} onBam={() => chon("le")} />
        <div ref={oBan} className="relative z-10 order-first col-span-2 h-[250px] touch-none select-none sm:order-none sm:col-span-1 sm:h-[272px]">
          {/* Lá phía sau để trống: không lộ từ tiếp theo. Trả lời sai thì lời giải hiện ở đây, chỗ lá thư vừa bay đi. */}
          <div className={`absolute inset-0 rounded-3xl bg-surface ${saiRoi ? "shadow-sm" : "top-3 mx-4 opacity-60 shadow"}`} aria-hidden={!saiRoi}>
            {saiRoi && (
              <LoiGiai ms={giai && !laDau ? 2200 : 900} onTiep={sang} className="h-full !flex-col !flex-nowrap px-4 text-center [&>div]:!flex-none">
                <p lang="fr" className="m-0 text-3xl font-extrabold text-ink sm:text-4xl"><span className={loe.mao === "le" ? "text-sky-700 dark:text-sky-300" : "text-pink-700 dark:text-pink-300"}>{loe.mao}</span> {w.tu}</p>
                <p className="m-0 mt-1 text-sm text-soft">{w.vi}</p>
                {giai && <p className="m-0 mt-2 text-sm font-bold text-ink">{giai}</p>}
              </LoiGiai>
            )}
          </div>
          <div key={i} className={`absolute inset-0 ${tong ? "mcf-nhac-thu" : ""} ${loe ? "pointer-events-none" : ""}`}>
          <div onPointerDown={xuong} onPointerMove={di} onPointerUp={len} onPointerCancel={bo}
            className={`absolute inset-0 flex cursor-grab flex-col items-center justify-center overflow-hidden rounded-3xl bg-surface shadow-[0_18px_40px_rgba(0,0,0,0.15)] active:cursor-grabbing ${saiRoi ? (bay ? "ring-4 ring-danger" : "invisible") : hoaToc ? "ring-4 ring-amber-400" : ""}`}
            style={theThu}>
            {/* Viền phong bì kiểu thư máy bay + con tem góc phải */}
            <span aria-hidden className="absolute inset-x-0 top-0 h-2 bg-[repeating-linear-gradient(135deg,#ef4444_0_12px,transparent_12px_24px,#3b82f6_24px_36px,transparent_36px_48px)]" />
            <span aria-hidden className="absolute inset-x-0 bottom-0 h-2 bg-[repeating-linear-gradient(135deg,#ef4444_0_12px,transparent_12px_24px,#3b82f6_24px_36px,transparent_36px_48px)]" />
            <span aria-hidden className={`absolute bottom-5 right-5 grid h-12 w-10 place-items-center rounded-sm border-2 border-dashed text-lg ${hoaToc ? "border-amber-400 bg-amber-100" : "border-line bg-surface2"}`}>{hoaToc ? <Zap size={18} className="fill-amber-400 text-amber-500" /> : <Mail size={17} className="text-soft" />}</span>
            {hoaToc && <span className="absolute bottom-5 left-5 -rotate-6 rounded-md border-2 border-solid border-amber-500 px-2 text-xs font-extrabold uppercase text-amber-600">Express ×2</span>}
            <span aria-hidden className={`absolute left-4 top-4 rounded-lg border-4 border-solid border-sky-500 px-2 text-xl font-extrabold text-sky-500 transition-opacity ${dx < -30 ? "opacity-100" : "opacity-0"}`} lang="fr">LE</span>
            <span aria-hidden className={`absolute right-4 top-4 rounded-lg border-4 border-solid border-pink-500 px-2 text-xl font-extrabold text-pink-500 transition-opacity ${dx > 30 ? "opacity-100" : "opacity-0"}`} lang="fr">LA</span>
            <p lang="fr" className="m-0 max-w-full break-words px-4 text-center text-4xl font-extrabold text-ink sm:text-5xl">
              {loe && <span className={loe.mao === "le" ? "text-sky-500" : "text-pink-500"}>{loe.mao} </span>}{w.tu}
            </p>
            <p className="m-0 mt-2 text-sm text-soft">{w.vi}</p>
          </div>
          </div>
          {dau && <span key={`dau${dau.id}`} aria-hidden className="pointer-events-none absolute right-3 top-4 z-10"><span className="mcf-dong grid h-[72px] w-[72px] -rotate-12 place-items-center rounded-full border-4 border-double border-red-600 text-center font-black leading-none text-red-600 dark:border-red-400 dark:text-red-400"><span><span className="block text-2xl">×{dau.n}</span><span className="mt-1 block text-[9px]">LA POSTE</span></span></span></span>}
        </div>
        <Bao mao="la" oRef={oLa} keo={dx > 0 ? muc : 0} nhan={loe?.mao === "la"} onBam={() => chon("la")} />
      </div>
      <p className="m-0 mt-3 text-center text-xs text-soft">{tr("Vuốt thẻ sang trái (le) hoặc phải (la). Phím ← →.", "Glissez la carte à gauche (le) ou à droite (la). Touches ← →.", "Swipe left (le) or right (la). Keys ← →.")}</p>
    </div>
  );
}

/* ─────────── 2. Radio Léon: « Cuộn băng bị đứt » ───────────
   Cách chơi riêng (28/10): KHÔNG chọn một câu. Léon là DJ, cuộn băng chương trình đêm nay bị
   đứt thành từng đoạn; mỗi vòng nghe liền một chuỗi câu (chữ KHÔNG hiện), rồi chạm các thẻ
   theo đúng THỨ TỰ đã nghe rồi bấm « Ghép băng » (chạm lại để bỏ thẻ ra). Mức Khó có thêm một đoạn « lạc sóng » không hề
   phát, phải bỏ ra ngoài. Mỗi vòng được phát lại một lần (−30). */
const SO_DOAN = { de: 3, vua: 4, kho: 4 };
const DOAN_LAC = { de: 0, vua: 0, kho: 1 };
function NgheChon({ cap, muc = "vua", onXong }) {
  const VONG = 4, n = SO_DOAN[muc] ?? 4, lac = DOAN_LAC[muc] ?? 0;
  const kho = useKho((c) => docCauNghe(c).then((d) => d && d.filter((x) => x.cau.length <= 75)), cap);
  const cuonDs = React.useMemo(() => (kho && kho !== HONG ? chiaCuon(kho, n + lac) : []), [kho, n, lac]);
  const [v, setV] = useState(0);
  const [buoc, setBuoc] = useState("mo");          // mo | phat | hong | xep | xong
  const [thay, setThay] = useState({});             // vòng → cuộn dự phòng, khi file nghe của cuộn gốc hỏng
  const [vuaThay, setVuaThay] = useState(false);
  const [dangPhat, setDangPhat] = useState(-1);
  const [keu, setKeu] = useState(false);           // loa đang có tiếng: băng quay, sóng chạy
  const [ngheThe, setNgheThe] = useState(null);     // thẻ đang nghe lại sau khi chấm: { id, loi? }
  const [thuTu, setThuTu] = useState([]);          // id thẻ đã chạm, theo thứ tự
  const [daPhatLai, setDaPhatLai] = useState(false);
  const tong = useRef({ diem: 0, dung: 0 });
  const am = useRef(null);
  const huy = useRef(0);
  const { laDau, bao, ghiSai } = useKhung();
  const hen = useHen();
  useAmTam(am);
  useSan(!!kho && kho !== HONG);
  useKetQua(() => ({ ...tong.current, tong: VONG, daLam: v > 0 || buoc === "xong" }));

  useEffect(() => () => { huy.current++; am.current?.pause(); }, []);
  const soCuon = thay[v] ?? v;
  const vong = cuonDs[soCuon] ?? [];
  const doan = vong.slice(0, n);                   // các đoạn THẬT, đúng thứ tự phát
  const the = React.useMemo(() => tron(vong), [cuonDs, soCuon]); // eslint-disable-line react-hooks/exhaustive-deps

  const moLoa = (url) => {
    am.current?.pause();
    const a = new Audio(url); am.current = a;
    const la = (co) => () => { if (am.current === a) setKeu(co); };
    a.onplaying = la(true); a.onpause = la(false); a.onwaiting = la(false);
    return a;
  };
  /* File không phát được: thử lại một lần, vẫn hỏng thì thay cuộn khác. Ván Thách đấu không đổi cuộn (hai bên phải cùng đề), hết cuộn dự phòng cũng vậy: báo lỗi, cho tải lại. */
  const bangHong = () => {
    setDangPhat(-1); setKeu(false);
    const duPhong = Math.max(VONG - 1, ...Object.values(thay)) + 1;
    if (laDau || !cuonDs[duPhong]) { setBuoc("hong"); return; }
    setThay({ ...thay, [v]: duPhong }); setVuaThay(true); setDaPhatLai(false); setBuoc("mo");
  };
  const phatChuoi = () => {
    const lan = ++huy.current;
    setBuoc("phat"); setThuTu([]); setVuaThay(false); setDangPhat(0);
    const mot = (k, thu) => {
      if (lan !== huy.current) return;
      if (k >= doan.length) { setDangPhat(-1); setBuoc("xep"); return; }
      setDangPhat(k);
      const a = moLoa(doan[k].audio_url);
      /* Mỗi đoạn chỉ kết thúc MỘT lần: onerror và play() hỏng có thể cùng bắn. Tạm dừng làm play() bị huỷ (AbortError) thì không tính là hỏng. */
      let da = false;
      const mot1 = (fn) => () => { if (da || lan !== huy.current) return; da = true; fn(); };
      const hong = mot1(() => (thu ? bangHong() : hen(() => mot(k, 1), 500)));
      a.onended = mot1(() => { setKeu(false); hen(() => mot(k + 1, 0), 700); }); a.onerror = hong;
      a.play().catch((e) => {
        if (e?.name === "AbortError") return;
        if (e?.name === "NotAllowedError") mot1(() => { setDangPhat(-1); setBuoc("hong"); })();   // trình duyệt chặn tự phát: file không hỏng, đừng thay cuộn
        else hong();
      });
    };
    hen(() => mot(0, 0), 400);
  };

  if (!kho || kho === HONG) return <Dang loi={kho === HONG} chu={tr("Đang tải cuộn băng…", "Chargement de la bande…", "Loading the tape…")} />;
  if (cuonDs.length < VONG) return <TrongKho />;

  const du = thuTu.length === n;
  const cham = (id) => {
    if (buoc !== "xep") return;
    if (thuTu.includes(id)) { phat("bam"); setThuTu(thuTu.filter((x) => x !== id)); return; }
    if (!du) { phat("bam"); setThuTu([...thuTu, id]); }
  };
  const ghep = () => {
    if (buoc !== "xep" || !du) return;
    const khop = thuTu.filter((x, k) => x === doan[k].id).length;
    const tron_ = khop === n;
    thuTu.forEach((x, k) => { const c = doan[k]; if (x !== c.id) ghiSai({ fr: c.cau, nghia: c.nghia, url: c.audio_url }); });
    bao(tron_);
    tong.current.diem += diemGhepBang(khop, n, daPhatLai); if (tron_) tong.current.dung++;
    phat(tron_ ? "dung" : "sai"); setBuoc("xong");
  };
  const ngheLai = (c) => {
    const loi = () => setNgheThe({ id: c.id, loi: true });
    setNgheThe({ id: c.id });
    const a = moLoa(c.audio_url); a.onerror = loi; a.onended = () => { setKeu(false); setNgheThe(null); };
    a.play().catch((e) => { if (e?.name !== "AbortError") loi(); });
  };
  const tiep = () => {
    am.current?.pause();
    if (v + 1 >= VONG) { onXong({ diem: tong.current.diem, dung: tong.current.dung, tong: VONG }); return; }
    setV(v + 1); setDaPhatLai(false); setThuTu([]); setNgheThe(null); setVuaThay(false); setBuoc("mo");
  };
  const LOI_DJ = [
    tr("Bonsoir Paris! Đây là Radio Léon. Ối, cuộn băng đêm nay đứt mất rồi! Bạn nghe kỹ thứ tự các đoạn rồi ghép lại giúp ta nhé.", "Bonsoir Paris ! Ici Radio Léon. Oh non, la bande est coupée ! Écoute l'ordre des extraits et recolle-les.", "Bonsoir Paris! This is Radio Léon. Oh no, tonight's tape snapped! Listen to the order and splice it back."),
    tr("Đoạn băng thứ hai đây. Thính giả đang chờ, ghép nhanh mà chuẩn nhé!", "Deuxième bobine. Les auditeurs attendent !", "Second reel. The listeners are waiting!"),
    tr("Gần xong rồi! Đoạn này dài hơn một chút, tập trung nào.", "On y est presque ! Celle-ci est plus longue.", "Almost there! This one's a bit longer."),
    tr("Cuộn cuối cùng trước giờ lên sóng. Cố lên!", "Dernière bobine avant l'antenne. Courage !", "Last reel before we go on air. Go!"),
  ];
  const khopK = (k) => thuTu[k] === doan[k]?.id;
  const xong = buoc === "xong";
  /* Chấm xong thì các thẻ trượt về đúng thứ tự đã phát, thẻ lạc sóng xuống cuối. */
  const theBay = xong ? [...doan, ...the.filter((c) => !doan.includes(c))] : the;
  const NUT_VANG = "inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-full border-0 bg-[#ffb347] px-7 py-2.5 font-sans text-base font-extrabold text-[#2b1d14] active:scale-[0.97]";
  const NUT_VIEN = "inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full border-2 border-solid border-[#6b4a2f] bg-transparent px-4 font-sans text-sm font-bold text-[#d9b98a]";
  return (
    <div className="mt-6 rounded-[2rem] bg-[#2b1d14] p-4 text-[#f6e7c8] shadow-[inset_0_2px_0_rgba(255,255,255,0.08),0_20px_40px_rgba(0,0,0,0.25)] sm:p-5">
      <ChiSo className="text-[#d9b98a]" trai={
        <span className="inline-flex items-center gap-2 text-xs">
          <span className={`h-2.5 w-2.5 rounded-full ${buoc === "phat" ? "animate-pulse bg-red-500" : "bg-[#5a3d27]"}`} />
          {buoc === "phat" ? "On air" : "Radio Léon"} · {tr("Cuộn", "Bobine", "Reel")} {v + 1}/{VONG}
        </span>} phai={<Diem so={tong.current.diem} className="text-[#ffd27a]" bay="text-[#7bd88f]" />} />

      {buoc === "mo" ? (
        <div className="mcf-cau-vao mt-5 grid gap-4">
          <div className="flex items-start gap-3">
            <Leon cam={vuaThay ? "xin-loi" : v === 0 ? "chao" : "nhay-mat"} size={64} className="shrink-0" />
            <p role={vuaThay ? "status" : undefined} className="m-0 rounded-3xl rounded-tl-md bg-[#3a281b] px-4 py-3 text-sm leading-relaxed">{vuaThay ? tr("Cuộn vừa rồi hỏng tiếng, không phát được. Ta đã thay cuộn khác, bạn không mất điểm nào.", "Cette bobine était illisible. J'en ai mis une autre, tu ne perds aucun point.", "That reel wouldn't play. I've put in another one, and you lose no points.") : LOI_DJ[v]}</p>
          </div>
          <p className="m-0 text-center text-xs text-[#d9b98a]">{tr(`Sẽ phát liền ${n} đoạn, chữ không hiện.`, `${n} extraits à la suite, sans texte.`, `${n} clips in a row, no text shown.`)}{lac ? " " + tr("Có 1 thẻ lạc sóng không hề phát: đừng chọn nó.", "Une carte n'a jamais été diffusée : ignore-la.", "One card was never played: leave it out.") : ""}</p>
          <button type="button" onClick={phatChuoi} className={`mx-auto ${NUT_VANG}`}>
            <Play size={16} fill="currentColor" /> {tr("Phát băng", "Lancer la bande", "Play tape")}
          </button>
        </div>
      ) : (
        <>
          {/* Hai cuộn băng + các rãnh đoạn: rãnh sáng lên và có sóng chạy khi đoạn đó đang phát, chấm xong thì hiện đúng / sai */}
          <div className="mt-3 flex items-center gap-3 rounded-2xl bg-[#1a120c] p-3">
            <CuonBang quay={keu} />
            <div className="flex flex-1 gap-1.5">
              {doan.map((_, k) => (
                <span key={k} className={`grid h-10 flex-1 place-items-center rounded-md border-2 border-solid text-xs font-bold transition-colors ${dangPhat === k ? "border-[#ffd27a] bg-[#ffb347] text-[#2b1d14]" : xong ? (khopK(k) ? "border-[#7bd88f] bg-[#1f3a26] text-white" : "border-[#ff6b6b] bg-[#45201f] text-white") : thuTu[k] ? "border-[#ffb347] bg-[#3a281b]" : "border-[#5a3d27] bg-transparent text-[#b08d66]"}`}>
                  {dangPhat === k && keu ? <SongAm /> : <span className="inline-flex items-center gap-0.5">{xong && (khopK(k) ? <Check aria-hidden size={13} /> : <X aria-hidden size={13} />)}{k + 1}</span>}
                </span>
              ))}
            </div>
            <CuonBang quay={keu} />
          </div>

          {buoc === "phat" ? (
            <p className="m-0 mt-5 text-center text-sm font-bold text-[#ffd27a]">{tr("Đang phát đoạn", "Extrait", "Playing clip")} {Math.max(0, dangPhat) + 1}/{n}…</p>
          ) : buoc === "hong" ? (
            <div role="alert" className="mt-5 flex flex-col items-center gap-3 text-center">
              <Leon cam="xin-loi" size={72} />
              <p className="m-0 max-w-md text-sm leading-relaxed">{tr("Cuộn băng này chưa phát được. Kiểm tra mạng rồi tải lại nhé, bạn không mất điểm nào.", "Impossible de lire cette bobine. Vérifiez la connexion puis rechargez, sans perdre de points.", "This reel won't play. Check your connection and reload it, you lose no points.")}</p>
              <button type="button" onClick={phatChuoi} className={NUT_VANG}><RotateCcw size={16} /> {tr("Tải lại cuộn băng", "Recharger la bobine", "Reload the reel")}</button>
            </div>
          ) : (
            <>
              <p className="m-0 mt-3 min-h-[1.25rem] text-center text-sm text-[#d9b98a]">{xong ? (khopK(0) && doan.every((_, k) => khopK(k)) ? tr("Băng đã liền, đúng thứ tự!", "La bande est recollée, dans l'ordre !", "The tape is whole, in the right order!") : tr("Đây mới là thứ tự đúng.", "Voici le bon ordre.", "Here's the right order."))
                : du ? tr("Đủ đoạn rồi. Chạm lại một thẻ nếu muốn bỏ ra.", "Tout y est. Touchez une carte pour la retirer.", "All set. Tap a card to take it out.")
                  : tr(`Chạm thẻ theo thứ tự đã nghe (${thuTu.length}/${n})`, `Touchez dans l'ordre entendu (${thuTu.length}/${n})`, `Tap in the order heard (${thuTu.length}/${n})`)}</p>
              <MotionConfig reducedMotion="user">
              <ul className="m-0 mt-2 grid list-none gap-2 p-0">
                {theBay.map((c) => {
                  const so = thuTu.indexOf(c.id);
                  const cho = doan.indexOf(c);      // -1: thẻ lạc sóng
                  const dungCho = cho >= 0 && so === cho;
                  const lop = "flex w-full items-center gap-3 rounded-xl border-2 border-solid px-3 py-2 text-left font-sans text-sm text-[#f6e7c8]";
                  const oSo = (chu, l) => <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs font-bold ${l}`}>{chu}</span>;
                  return (
                    <motion.li key={c.id} layout transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}>
                      {xong ? (
                        <div className={`${lop} ${cho < 0 ? "border-[#6b4a2f] bg-transparent" : dungCho ? "border-[#7bd88f] bg-[#1f3a26]" : "border-[#ff6b6b] bg-[#45201f]"}`}>
                          {oSo(cho < 0 ? <RadioTower aria-hidden size={14} /> : cho + 1, "bg-[#1a120c] text-[#ffd27a]")}
                          <span className="min-w-0 flex-1"><span lang="fr" className="block">{c.cau}</span>
                            <span className="mt-0.5 block text-xs text-[#e3c79b]">{cho < 0 ? tr("Lạc sóng, không phát", "Jamais diffusé", "Never played") : c.nghia}{so >= 0 && !dungCho && <> ({tr(`bạn xếp thứ ${so + 1}`, `vous : ${so + 1}`, `you put it at ${so + 1}`)})</>}{ngheThe?.id === c.id && ngheThe.loi && <span role="alert" className="block font-bold text-[#ffb3b3]">{tr("Không phát được đoạn này.", "Lecture impossible.", "Couldn't play this clip.")}</span>}</span></span>
                          <button type="button" onClick={() => ngheLai(c)} aria-label={tr(`Nghe: ${c.cau}`, `Écouter : ${c.cau}`, `Listen: ${c.cau}`)} className="grid h-11 w-11 shrink-0 cursor-pointer place-items-center rounded-full border-0 bg-[#1a120c] p-0 text-[#ffd27a]">{ngheThe?.id === c.id && keu ? <SongAm /> : <Volume2 size={18} />}</button>
                        </div>
                      ) : (
                        <button type="button" lang="fr" aria-pressed={so >= 0} onClick={() => cham(c.id)}
                          className={`${lop} min-h-[48px] cursor-pointer ${so >= 0 ? "border-[#ffb347] bg-[#3a281b]" : `border-[#6b4a2f] bg-[#241811] ${du ? "opacity-60" : "hover:border-[#ffb347]"}`}`}>
                          {oSo(so >= 0 ? so + 1 : "·", so >= 0 ? "bg-[#ffb347] text-[#2b1d14]" : "bg-[#3a281b] text-[#b08d66]")}
                          <span className="min-w-0 flex-1">{c.cau}</span>
                        </button>
                      )}
                    </motion.li>
                  );
                })}
              </ul>
              </MotionConfig>
              <div className="mt-3 flex min-h-[44px] flex-wrap items-center justify-center gap-3">
                {buoc === "xep" && !daPhatLai && (
                  <button type="button" onClick={() => { setDaPhatLai(true); phatChuoi(); }} className={NUT_VIEN}><RotateCcw size={14} /> {tr("Phát lại (−30)", "Rejouer (−30)", "Replay (−30)")}</button>
                )}
                {buoc === "xep" && du && <button type="button" onClick={ghep} className={`mcf-nay ${NUT_VANG}`}><Check aria-hidden size={18} /> {tr("Ghép băng", "Recoller", "Splice it")}</button>}
                {xong && <button type="button" onClick={tiep} className={NUT_VANG}>{v + 1 >= VONG ? tr("Kết thúc", "Terminer", "Finish") : tr("Cuộn tiếp", "Bobine suivante", "Next reel")}</button>}
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}

/* ─────────── 3. Mưa chữ ─────────── */
/* Ba cách chơi (28/10, theo chủ dự án), chung một vòng rơi:
   · nghia: từ Pháp rơi, chọn NGHĨA của giọt thấp nhất (cách cũ);
   · bat:   nghĩa tiếng Việt hiện ở dưới, CHẠM đúng giọt tiếng Pháp đang rơi; giọt khác
            chạm đất thì thôi, chỉ để rơi mất giọt cần bắt mới mất mạng;
   · go:    NGHĨA rơi, GÕ từ tiếng Pháp; mạo từ không bắt buộc, dấu vẫn tính. */
const boMao = (x) => String(x ?? "").toLowerCase().replace(/\(.*?\)/g, " ").replace(/\s+/g, " ").trim()
  .replace(/^(le|la|les|un|une|des|se|s')\s+/, "").replace(/^l['’]\s*/, "").replace(/^s['’]\s*/, "");
/* 23/12: vị trí từng giọt ghi thẳng vào phần tử (transform), React chỉ dựng lại khi thêm hoặc bớt giọt.
   `y` vẫn là thang cũ −6 → 92 (điểm tính theo nó), đổi ra px lúc vẽ. */
const DINH = 110, DAT = 34, CHO_BAM = 250;        // mép dưới của giọt lúc sinh ra (chừa hàng tim), bề dày luống đất, mili giây bỏ qua cú bấm khi vừa đổi mục tiêu
const MAU_GIOT = { nghia: "#67e8f9", bat: "#e879f9", go: "#6ee7b7" };
function MuaChu({ cap, he, kieu = "nghia", onXong }) {
  const du = useKho(docMuaChu, cap);             // { kho, tatCa }
  const [roi, setRoi] = useState([]);              // các giọt đang rơi (chỉ đổi khi thêm / bớt)
  const [mang, setMang] = useState(3);
  const [diem, setDiem] = useState(0);
  const [pa, setPa] = useState([]);
  const [dich, setDich] = useState(null);          // id giọt mục tiêu (nghia: giọt sáng; bat: giọt cần bắt)
  const [go, setGo] = useState("");
  const [nhay, setNhay] = useState(null);
  const [vo, setVo] = useState([]);                // giọt vừa vỡ: { id, loai: dung|sai|dat, x, y, chu? }
  const [vuon, setVuon] = useState([]);            // { id, x (%), heo }
  const o = useRef(null), oSan = useRef(null), oGiot = useRef(new Map());
  const s = useRef({ roi: [], mang: 3, diem: 0, dung: 0, tong: 0, k: 0, sinh: 0, het: false, dich: null, moc: 0, lan: -1 });
  const toc = he?.toc ?? 1;
  const { tam, khoa, bao, ghiSai } = useKhung();
  const hen = useHen();
  useSan(du?.kho?.length >= 10);
  useKetQua(() => ({ diem: s.current.diem, dung: s.current.dung, tong: s.current.tong }));

  useEffect(() => { if (kieu === "go" && !khoa) o.current?.focus({ preventScroll: true }); }, [du, kieu, khoa]);
  const phim = useRef(null);
  useEffect(() => {
    if (kieu !== "nghia") return undefined;
    const k = (e) => phim.current?.(e);
    window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k);
  }, [kieu]);

  const khung = () => ({ W: oSan.current?.clientWidth || 600, H: oSan.current?.clientHeight || 400 });
  const cho = (w, { W, H }) => ({ x: viTriNgang(w.lan, w.L, w.rong, W), y: DINH + ((w.y + 6) / 98) * (H - DAT - DINH) - w.cao });
  const dat = (w, k) => { const c = cho(w, k); return `translate3d(${c.x.toFixed(1)}px, ${c.y.toFixed(1)}px, 0)`; };
  const ve = () => {
    const k = khung();
    s.current.roi.forEach((w) => {
      const el = oGiot.current.get(w.id); if (!el) return;
      if (w.doi !== k.W) { w.doi = k.W; w.rong = el.offsetWidth; w.cao = el.offsetHeight; }
      el.style.transform = dat(w, k);
    });
  };
  const giua = (w) => { const k = khung(), c = cho(w, k); return { x: c.x + w.rong / 2, y: c.y + w.cao / 2, W: k.W, H: k.H }; };
  const noVo = (w, loai, chu, heo) => {
    const g = giua(w), e = { id: `${w.id}-${loai}`, loai, x: g.x, y: loai === "dat" ? g.H - DAT : g.y, chu, W: g.W };
    setVo((x) => [...x, e]); hen(() => setVo((x) => x.filter((z) => z !== e)), loai === "dung" ? 550 : 800);
    if (loai === "dung") setVuon((x) => [...x.slice(-23), { id: w.id, x: Math.max((70 / g.W) * 100, Math.min(97, (g.x / g.W) * 100)), heo: false }]);
    if (heo) setVuon((x) => {
      const p = (g.x / g.W) * 100, gan = x.filter((h) => !h.heo).sort((a, b) => Math.abs(a.x - p) - Math.abs(b.x - p))[0];
      return gan ? x.map((h) => (h === gan ? { ...h, heo: true } : h)) : x;
    });
  };
  const bot = (id) => { const st = s.current; st.roi = st.roi.filter((x) => x.id !== id); oGiot.current.delete(id); setRoi([...st.roi]); };

  const ketThuc = () => { const st = s.current; st.het = true; onXong({ diem: st.diem, dung: st.dung, tong: Math.max(1, st.tong) }); };
  const matMang = (tu) => { const st = s.current; if (tu) { ghiSai({ fr: tu.fr, nghia: tu.vi }); bao(false, `${tu.fr} : ${tu.vi}`); } st.mang--; setMang(st.mang); phat("sai"); if (st.mang <= 0) ketThuc(); };
  /* Mục tiêu bị KHOÁ tới khi trả lời xong hoặc chạm đất: bốn đáp án không đổi giữa chừng. */
  const capNhat = () => {
    const st = s.current;
    if (kieu === "go" || st.roi.some((w) => w.id === st.dich)) return;
    let d = null;
    if (kieu === "nghia") {
      d = st.roi.reduce((a, b) => (!a || b.y > a.y ? b : a), null);
      setPa(d ? phuongAnNghia(d.tu, du.tatCa) : []);
    } else {
      const ung = st.roi.filter((w) => w.y > 4);
      if (ung.length) d = ung[Math.floor(ngauNhien() * ung.length)];
    }
    if ((d?.id ?? null) === st.dich) return;
    st.dich = d?.id ?? null; st.moc = performance.now(); setDich(st.dich);
  };

  useEffect(() => {
    if (!du?.kho?.length || tam) return undefined;
    let raf, truoc = performance.now();
    const vong = (now) => {
      const st = s.current; if (st.het) return;
      const dt = Math.min(50, now - truoc); truoc = now;
      st.sinh -= dt;
      const toiDa = kieu === "bat" ? 5 : 4;
      if (st.sinh <= 0 && st.roi.length < toiDa) {
        // Kiểu bat: không cho hai giọt cùng nghĩa rơi một lúc, kẻo bắt « đúng » mà bị chấm sai.
        let tu = du.kho[st.k % du.kho.length], k = st.k + 1;
        for (let n = 0; n < 5 && st.roi.some((w) => w.tu.vi === tu.vi); n++) tu = du.kho[k++ % du.kho.length];
        const kh = khung(), L = soLan(kh.W), dai = (kieu === "go" ? tu.vi : tu.fr).length * 9.8 + 38, toiDaRong = Math.min(kh.W - 16, 260);
        const w = { id: k, tu, L, y: -6, rong: Math.min(dai, toiDaRong), cao: dai > toiDaRong ? 62 : 42 };
        w.lan = chonLan({ L, W: kh.W, rong: w.rong, day: DINH, truoc: st.lan, giot: st.roi.map((x) => { const c = cho(x, kh); return { trai: c.x, phai: c.x + x.rong, tren: c.y }; }) });
        if (w.lan != null) {                        // chưa có chỗ thì đợi khung hình sau
          st.k = k; st.lan = w.lan; w.dau = dat(w, kh);
          st.roi.push(w); setRoi([...st.roi]);
          st.sinh = Math.max(800, (kieu === "bat" ? 1900 : 2600) - st.dung * 60) / toc;
        }
      }
      const tocDo = (kieu === "go" ? 0.032 : 0.045) * toc + st.dung * 0.0015;
      const roiDat = [];
      st.roi.forEach((w) => { w.y += tocDo * dt / 10; if (w.y >= 92) roiDat.push(w); });
      ve();
      for (const w of roiDat) {
        const mat = kieu !== "bat" || w.id === st.dich;
        noVo(w, "dat", null, mat); bot(w.id);
        if (mat) { st.tong++; matMang(w.tu); if (st.het) return; }
      }
      capNhat();
      raf = requestAnimationFrame(vong);
    };
    raf = requestAnimationFrame(vong);
    return () => { cancelAnimationFrame(raf); };
  }, [du, tam]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!du || du === HONG) return <Dang loi={du === HONG} chu={tr("Đang chuẩn bị từ…", "Préparation…", "Preparing…")} />;
  if (du.kho.length < 10) return <TrongKho />;

  const nhayLen = (id, ok) => { setNhay({ id, ok }); hen(() => setNhay((x) => (x?.id === id ? null : x)), 300); };
  const vuaDoi = () => performance.now() - s.current.moc < CHO_BAM;
  const trung = (w) => {
    const st = s.current;
    st.dung++; st.tong++; st.diem += diemMuaChu(w.y, kieu); bao(true);
    noVo(w, "dung"); bot(w.id);
    setDiem(st.diem); nhayLen(w.id, true); phat("ghep");
    capNhat();
  };
  const tra = (vi) => {
    const st = s.current; const d = st.roi.find((w) => w.id === st.dich); if (!d || st.het || khoa || vuaDoi()) return;
    if (vi === d.tu.vi) { trung(d); return; }
    /* Sai: giọt vỡ ngay kèm nghĩa đúng, nên một từ chỉ ăn một mạng. */
    st.tong++; nhayLen(d.id, false); noVo(d, "sai", `${d.tu.fr} : ${d.tu.vi}`); bot(d.id);
    if (!st.roi.length) st.sinh = Math.min(st.sinh, 900);   // trời đang trống thì không bắt chờ hết nhịp
    capNhat(); matMang(d.tu);
  };
  phim.current = (e) => { const k = Number(e.key); if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || !(k >= 1 && k <= pa.length)) return; e.preventDefault(); tra(pa[k - 1]); };
  const bat = (w) => {
    const st = s.current; if (st.het || khoa) return;
    const can = st.roi.find((x) => x.id === st.dich);
    if (can && w.tu.vi === can.tu.vi) { trung(w); return; }
    if (!can || vuaDoi()) return;
    st.tong++; nhayLen(w.id, false); matMang(can.tu);
  };
  const goChu = (v) => {
    setGo(v);
    const st = s.current; if (st.het || khoa) return;
    const g = boMao(v); if (!g) return;
    const w = st.roi.filter((x) => boMao(x.tu.fr) === g).sort((a, b) => b.y - a.y)[0];
    if (w) { trung(w); setGo(""); }
  };

  const can = kieu === "bat" ? roi.find((w) => w.id === dich) : null;
  const MAU = { nghia: "#0b1530", bat: "#2a0f2f", go: "#06251f" }[kieu];
  return (
    <div className="mt-6 overflow-hidden rounded-[2rem] shadow-[0_12px_28px_rgba(11,21,48,0.3)]" style={{ background: MAU }}>
      <div ref={oSan} className={`relative h-[clamp(240px,calc(100dvh-340px),520px)] overflow-hidden ${kieu === "bat" ? "bg-[radial-gradient(circle_at_50%_0,#86198f_0,transparent_55%)]" : kieu === "go" ? "bg-[radial-gradient(circle_at_30%_0,#047857_0,transparent_50%)]" : "bg-[radial-gradient(circle_at_20%_10%,#1e3a8a_0,transparent_45%),radial-gradient(circle_at_80%_0,#155e75_0,transparent_40%)]"}`}>
        <ChiSo className="pointer-events-none absolute inset-x-0 top-0 z-10 px-4 pt-2 text-white" trai={<Mang con={mang} Hinh={Heart} mau="text-rose-400" nhan={tr(`Còn ${mang} mạng`, `${mang} vies`, `${mang} lives`)} />} phai={<Diem so={diem} className="text-white" bay="text-emerald-300" />} />
        {/* « Vườn chữ của Léon » (28/10): mỗi từ đúng nở một bông ngay chỗ giọt vỡ, để rơi thì một bông héo; Léon đổi nét mặt theo đúng / sai / sắp hết mạng. */}
        <div aria-hidden className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#3f2a14] to-[#5b3d1e]" style={{ height: DAT }} />
        {vuon.map((h, k) => <span key={h.id} aria-hidden className="absolute -ml-3" style={{ left: `${h.x}%`, bottom: DAT - 10 }}><HoaVuon k={k} heo={h.heo} /></span>)}
        {roi.map((w) => {
          const sang = w.id === dich, nham = nhay?.id === w.id && !nhay.ok;
          const chu = kieu === "go" ? w.tu.vi : w.tu.fr;
          const chung = { ref: (el) => { if (el) oGiot.current.set(w.id, el); }, style: { transform: w.dau, maxWidth: "min(260px, calc(100% - 16px))" },
            className: `absolute left-0 top-0 z-[1] w-max rounded-2xl border border-solid px-4 py-2 text-center font-sans text-base font-extrabold leading-tight shadow-[0_8px_20px_rgba(0,0,0,0.25)] will-change-transform before:absolute before:-top-2 before:left-1/2 before:h-3 before:w-3 before:-translate-x-1/2 before:rotate-45 before:rounded-tl-full before:bg-inherit before:content-[''] ${nham ? "!border-rose-300 !bg-rose-600 text-white" : sang && kieu === "nghia" ? "border-cyan-100 bg-cyan-300 text-[#0b1530] shadow-[0_0_28px_rgba(103,232,249,0.8)]" : kieu === "go" ? "border-emerald-100/60 bg-emerald-300 text-[#06251f]" : kieu === "bat" ? "min-h-[44px] cursor-pointer border-white/30 bg-[#4a1d55] text-white hover:bg-fuchsia-300 hover:text-[#2a0f2f]" : "border-white/30 bg-[#1e3a8a] text-white"}` };
          return kieu === "bat" ? <button key={w.id} {...chung} type="button" lang="fr" onClick={() => bat(w)}>{chu}</button> : <span key={w.id} {...chung} lang={kieu === "go" ? undefined : "fr"}>{chu}</span>;
        })}
        {vo.map((e) => (
          <div key={e.id} aria-hidden className="pointer-events-none absolute left-0 top-0 z-10" style={{ transform: `translate(${e.x}px, ${e.y}px)` }}>
            <TiaVo dat={e.loai === "dat"} mau={e.loai === "sai" ? "#fb7185" : MAU_GIOT[kieu]} />
            {e.loai === "sai" && <span className="absolute left-0 top-0 grid" style={{ transform: `translate(calc(-50% + ${Math.max(0, 134 - e.x) - Math.max(0, 134 - (e.W - e.x))}px), -50%)` }}><span className="mcf-nay w-max max-w-[260px] rounded-2xl border border-solid border-rose-200 bg-rose-700 px-4 py-2 text-center text-base font-extrabold leading-tight text-white"><X aria-hidden size={16} className="mr-1 inline align-[-3px]" />{e.chu}</span></span>}
          </div>
        ))}
        <Leon key={nhay ? nhay.id + (nhay.ok ? "d" : "s") : "n" + mang} cam={nhay ? (nhay.ok ? "yeah" : "co-len") : mang <= 1 ? "quyet-tam" : "nhay-mat"} size={56} className="mcf-nay absolute bottom-1 left-1" />
        {s.current.dung === 0 && <p className="absolute inset-x-0 bottom-[48px] m-0 px-20 text-center text-xs font-bold text-white/70">{tr("Léon đang trồng vườn chữ: mỗi từ đúng nở một bông hoa!", "Léon plante son jardin de mots : chaque bonne réponse fait une fleur !", "Léon is growing a word garden: every right answer blooms a flower!")}</p>}
      </div>
      {kieu === "nghia" && (
        <div className="grid min-h-[132px] grid-cols-2 gap-2 bg-black/20 p-3">
          {pa.map((vi, k) => (
            <button key={`${dich}-${vi}`} type="button" onClick={() => tra(vi)}
              className="flex min-h-[50px] cursor-pointer items-center gap-2 rounded-xl border border-solid border-cyan-300/30 bg-white/5 px-3 py-2 font-sans text-sm font-bold leading-tight text-white transition-colors duration-150 hover:bg-cyan-300/20 active:scale-[0.97]">
              <kbd aria-hidden className="hidden h-6 w-6 shrink-0 place-items-center rounded-md bg-white/15 font-sans text-xs sm:grid">{k + 1}</kbd><span className="min-w-0 flex-1">{vi}</span>
            </button>
          ))}
        </div>
      )}
      {kieu === "bat" && (
        <div className="bg-black/25 p-4 text-center">
          <p className="m-0 text-xs font-bold text-fuchsia-200">{tr("Bắt giọt mang nghĩa", "Attrapez le mot qui veut dire", "Catch the word meaning")}</p>
          <p className="m-0 mt-1 min-h-[32px] text-2xl font-extrabold text-white">{can ? can.tu.vi : "…"}</p>
        </div>
      )}
      {kieu === "go" && (
        <div className="bg-black/25 p-3">
          <input ref={o} lang="fr" value={go} onChange={(e) => goChu(e.target.value)} autoComplete="off" autoCapitalize="off" spellCheck={false}
            aria-label={tr("Gõ từ tiếng Pháp", "Tapez le mot français", "Type the French word")}
            placeholder={tr("Gõ từ tiếng Pháp (mạo từ không bắt buộc)…", "Tapez le mot français (article facultatif)…", "Type the French word (article optional)…")}
            className="w-full rounded-xl border-2 border-solid border-emerald-300/40 bg-black/30 px-4 py-3 text-base text-white caret-emerald-300 outline-none placeholder:text-emerald-100/60 focus:border-emerald-300" />
        </div>
      )}
      <p className="m-0 bg-black/25 px-3 pb-3 text-center text-xs text-white/70">
        {kieu === "nghia" ? tr("Chọn nghĩa của giọt đang sáng trước khi nó chạm đất.", "Choisissez le sens de la goutte lumineuse avant qu'elle tombe.", "Pick the glowing drop's meaning before it lands.")
          : kieu === "bat" ? tr("Chạm đúng giọt tiếng Pháp. Chạm nhầm hoặc để nó rơi mất là mất mạng.", "Touchez le bon mot. Erreur ou mot perdu : une vie en moins.", "Tap the right French drop. Wrong tap or missed drop costs a life.")
          : tr("Gõ đúng là giọt vỡ ngay, không cần Enter.", "Bien tapé, la goutte éclate, sans Entrée.", "Type it right and the drop pops, no Enter needed.")}
      </p>
    </div>
  );
}

/* ─────────── 4. « Chuyến tàu của Léon » (xếp câu) ───────────
   Léon là trưởng tàu tuyến Paris → Nice. Mỗi câu xếp đúng là đoàn tàu chạy tới GA kế tiếp trên
   bản đồ tuyến. Mức Vừa / Khó có thêm một TOA LẠ (từ của câu khác) đậu lẫn trên sân ga.
   23/12: móc nhầm thì tháo ra được, chỉ chấm khi người chơi bấm « Khởi hành ». Đua giờ như cũ. */
const GA = ["Paris", "Dijon", "Lyon", "Valence", "Avignon", "Marseille", "Toulon", "Cannes", "Nice"];
const CUOI = GA.length - 1;
function BanDoGa({ toi }) {
  const cham = (k) => `h-5 w-5 rounded-full border-4 border-solid ${k <= toi ? "border-orange-500 bg-white" : "border-orange-200 bg-orange-50 dark:border-orange-900 dark:bg-orange-950"}`;
  const ten = (k) => `text-xs font-bold ${k <= toi ? "text-ink" : "text-soft"}`;
  const RAY = "absolute top-[9px] h-1 rounded";
  return (
    <div role="img" aria-label={toi < CUOI ? tr(`Đang ở ga ${GA[toi]}, ga kế ${GA[toi + 1]}`, `En gare de ${GA[toi]}, prochaine : ${GA[toi + 1]}`, `At ${GA[toi]}, next stop ${GA[toi + 1]}`) : tr("Đã tới Nice", "Arrivé à Nice", "Arrived in Nice")} className="relative mt-2 overflow-hidden py-1">
      {/* Máy tính: cả tuyến. Tám đoạn ray đều nhau, chấm tròn trượt tới ga kế. */}
      <div className="relative hidden grid-cols-9 sm:grid">
        <span className={`${RAY} inset-x-[5.555%] bg-orange-200 dark:bg-orange-900`} />
        <span className={`${RAY} inset-x-[5.555%] origin-left bg-orange-500 transition-transform duration-700`} style={{ transform: `scaleX(${toi / CUOI})` }} />
        {GA.map((g, k) => <span key={g} className="relative flex flex-col items-center gap-1"><span className={cham(k)} /><span className={ten(k)}>{g}</span></span>)}
        <span className="absolute inset-x-[5.555%] top-0 transition-transform duration-700" style={{ transform: `translateX(${(toi / CUOI) * 100}%)` }}><span className="-ml-2.5 block h-5 w-5 rounded-full bg-orange-600 ring-4 ring-orange-300" /></span>
      </div>
      {/* Điện thoại: ga vừa qua, ga hiện tại, ga kế. */}
      <div key={toi} className={`relative grid grid-cols-3 sm:hidden ${toi ? "mcf-ga-truot" : ""}`}>
        {toi > 0 && <span className={`${RAY} left-0 right-1/2 bg-orange-500`} />}
        {toi < CUOI && <span className={`${RAY} left-1/2 right-0 bg-orange-200 dark:bg-orange-900`} />}
        {[toi - 1, toi, toi + 1].map((k, j) => <span key={j} className="relative flex flex-col items-center gap-1">{GA[k] && <><span className={j === 1 ? "h-5 w-5 rounded-full bg-orange-600 ring-4 ring-orange-300" : cham(k)} /><span className={ten(k)}>{GA[k]}</span></>}</span>)}
      </div>
    </div>
  );
}
function XepCau({ cap, he, muc = "vua", onXong }) {
  const GIAY = Math.round(90 * (he?.gio ?? 1));
  const ds = useKho(docXepCau, cap);
  const [i, setI] = useState(0);
  const [chon, setChon] = useState([]);          // chỉ số mảnh đã móc, theo thứ tự
  const [loe, setLoe] = useState(null);          // "dung" | "sai"
  const kq = useRef({ diem: 0, dung: 0, tong: 0 });
  const [, ve] = useState(0);
  const { tam, khoa, laDau, bao, ghiSai } = useKhung();
  const hen = useHen();
  useSan(ds?.length >= 5);
  const [con, het] = useDongHo(GIAY, ds?.length >= 5 && !tam && !(loe === "sai" && !laDau), () => onXong({ ...kq.current, tong: Math.max(1, kq.current.tong) }));
  useKetQua(() => ({ ...kq.current }));
  const sang = useCallback(() => { setLoe(null); setChon([]); setI((x) => x + 1); }, []);
  const cau = ds?.[i % (ds?.length || 1)];
  const manh = React.useMemo(() => (cau ? chiaToa(ds, i, muc) : []), [cau]); // eslint-disable-line react-hooks/exhaustive-deps
  const du = !!cau && !loe && chon.length === cau.tu.length;
  const oDi = useRef(null);
  useEffect(() => { if (du && !khoa) oDi.current?.focus({ preventScroll: true }); }, [du, khoa]);
  useEffect(() => {
    if (loe || khoa) return undefined;
    const k = (e) => { if (e.key === "Backspace") { e.preventDefault(); setChon((x) => x.slice(0, -1)); } };
    window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k);
  }, [loe, khoa]);

  if (!ds || ds === HONG) return <Dang loi={ds === HONG} chu={tr("Đang chuẩn bị câu…", "Préparation…", "Preparing…")} />;
  if (ds.length < 5) return <TrongKho />;

  const moc = (j) => { if (loe || khoa || het.current || chon.includes(j) || du) return; phat("bam"); setChon([...chon, j]); };
  const thao = (j) => { if (loe || khoa || het.current) return; phat("bam"); setChon(chon.filter((x) => x !== j)); };
  const toa = chon.map((j) => manh[j].w);
  const khoiHanh = () => {
    if (!du || khoa || het.current) return;
    const ok = tauDung(toa, cau.tu);
    kq.current.tong++;
    if (ok) { kq.current.dung++; kq.current.diem += diemXepCau(cau.tu.length, muc); }
    else ghiSai({ fr: cau.tu.join(" "), nghia: cau.goiY, giai: cau.giai });
    bao(ok, cau.tu.join(" "));
    ve((x) => x + 1); setLoe(ok ? "dung" : "sai"); phat(ok ? "dung" : "sai");
    if (ok) hen(sang, 700);
  };
  const daToi = Math.min(kq.current.dung, CUOI);
  const loiLeon = loe === "dung" ? tr(`Tàu đã tới ga ${GA[daToi]}! Lên toa tiếp nào.`, `Arrivée en gare de ${GA[daToi]} !`, `Arrived at ${GA[daToi]}!`)
    : loe === "sai" ? tr("Trật bánh rồi! Toa đỏ là toa đứng sai chỗ.", "Déraillement ! Les wagons rouges sont mal placés.", "Derailed! The red wagons are in the wrong place.")
      : du ? tr("Đủ toa rồi. Kiểm lại lần cuối rồi khởi hành nhé!", "Le train est complet. Une dernière vérification, puis en route !", "The train is full. One last check, then off we go!")
        : kq.current.dung >= CUOI ? tr("Đã tới Nice! Chạy thêm vòng nữa lấy điểm nào.", "Nice atteinte ! Encore un tour ?", "Nice reached! One more lap?")
          : muc === "de" ? tr("Ta là trưởng tàu Léon. Móc toa theo đúng thứ tự để câu chạy được nhé!", "Je suis Léon, chef de train. Accroche les wagons dans l'ordre !", "I'm Léon, the conductor. Hook the wagons in order!")
            : tr("Cẩn thận: trên sân ga có một toa lạ không thuộc câu này!", "Attention : un wagon intrus est sur le quai !", "Careful: a stray wagon is on the platform!");
  const HANG = "flex flex-wrap items-start gap-x-1 [grid-area:1/1]";
  const TOA = "relative mt-1.5 h-[52px] min-w-[60px] text-center rounded-md border-0 px-3.5 font-sans text-lg font-bold leading-[52px]";
  return (
    <div className="mt-6 overflow-hidden rounded-[2rem] bg-gradient-to-b from-orange-100 to-amber-50 p-4 dark:from-orange-950/40 dark:to-amber-950/20 sm:p-6 [@media(max-height:900px)]:py-3">
      <ChiSo trai={<DongHo con={con} tong={GIAY} vong="stroke-orange-500" />}
        giua={<span className="inline-flex items-center gap-1.5 text-soft"><TrainFront aria-hidden size={16} />{kq.current.dung}/{kq.current.tong}</span>}
        phai={<Diem so={kq.current.diem} />} />
      <BanDoGa toi={daToi} />
      <div className="mt-2 flex items-center gap-3">
        <Leon key={`${loe}${kq.current.tong}`} cam={loe === "dung" ? "yeah" : loe === "sai" ? "co-len" : "lam-viec"} size={48} className="mcf-nay shrink-0" />
        <p className="m-0 rounded-3xl rounded-tl-md bg-surface px-4 py-2 text-sm font-semibold text-ink shadow-sm">{loiLeon}</p>
      </div>
      <p className="m-0 mt-3 text-center text-base font-bold text-ink"><Target aria-hidden size={17} className="mr-1.5 inline align-[-3px] text-orange-600 dark:text-orange-400" />{cau.goiY}</p>
      {/* Đoàn tàu: hàng cao đúng 72 px để đường ray vẽ bằng nền nằm dưới từng hàng. Bản vô hình của cả câu giữ sẵn chiều cao, nên móc thêm toa không đẩy sân ga xuống. */}
      <div className="mt-3 overflow-hidden bg-[linear-gradient(180deg,transparent_67px,#78350f_67px_70px,transparent_70px)] bg-[length:100%_72px]">
        <div key={i} className={`grid ${loe === "dung" ? "mcf-tau-roi" : loe === "sai" ? "mcf-rung" : ""}`}>
          <div aria-hidden className={`${HANG} invisible`}><span className="h-[72px] w-[92px]" />{cau.tu.map((w, k) => <span key={k} className="h-[72px]"><span className={`${TOA} block`}>{w}</span></span>)}</div>
          <div className={HANG}>
            <span className="h-[72px] pt-0.5"><DauTau chay={loe === "dung"} /></span>
            {chon.map((j, k) => {
              const sai = loe === "sai" && toaSai(toa, cau.tu, k);
              return (
                <span key={j} className="mcf-toa-vao h-[72px]">
                  {/* Màu toa viết thẳng: chữ trắng trên cam và đỏ đậm đạt 5:1 cả nền sáng lẫn tối. */}
                  <button type="button" lang="fr" onClick={() => thao(j)} disabled={!!loe} aria-label={sai ? tr(`${manh[j].w}, sai chỗ`, `${manh[j].w}, mal placé`, `${manh[j].w}, wrong place`) : tr(`Tháo toa ${manh[j].w}`, `Décrocher ${manh[j].w}`, `Unhook ${manh[j].w}`)}
                    className={`${TOA} cursor-pointer text-white shadow transition-transform active:translate-y-0.5 disabled:cursor-default ${sai ? "bg-[#b91c1c] underline decoration-wavy decoration-2 underline-offset-4" : "bg-[#c2410c]"}`}>
                    {manh[j].w}<BanhToa chay={loe === "dung"} />
                  </button>
                </span>
              );
            })}
            {chon.length === 0 && !loe && <span className="flex h-[60px] items-center pl-2 text-sm text-soft">{tr("Móc toa vào đầu máy", "Accrochez les wagons", "Hook the wagons on")}</span>}
          </div>
        </div>
      </div>
      {loe === "sai" ? (
        <LoiGiai key={i} ms={1900} onTiep={sang} className="mt-3 rounded-2xl bg-surface px-4 py-3">
          <p lang="fr" className="m-0 text-base font-bold text-ok"><Check aria-hidden size={17} className="mr-1 inline align-[-3px]" />{cau.tu.join(" ")}</p>
          {cau.giai && <p className="m-0 mt-0.5 text-sm text-ink">{cau.giai}</p>}
        </LoiGiai>
      ) : (
        <>
          <div className="mt-3 flex min-h-[48px] items-center justify-between gap-3">
            <p className="m-0 text-xs font-bold text-soft">{chon.length ? tr("Chạm một toa đã móc để tháo ra.", "Touchez un wagon accroché pour le décrocher.", "Tap a hooked wagon to take it off.") : tr("Sân ga", "Quai", "Platform")}</p>
            {du && <button ref={oDi} type="button" onClick={khoiHanh} className="mcf-nay inline-flex min-h-[48px] shrink-0 cursor-pointer items-center gap-2 rounded-xl border-0 bg-emerald-700 px-5 font-sans text-base font-extrabold text-white active:scale-[0.97]"><TrainFront aria-hidden size={18} /> {tr("Khởi hành", "Départ !", "All aboard!")}</button>}
          </div>
          <div className="mt-1.5 flex flex-wrap gap-2.5 pb-1">
            {manh.map((m, j) => (
              <button key={j} type="button" onClick={() => moc(j)} disabled={chon.includes(j)} lang="fr"
                className="min-h-[44px] cursor-pointer rounded-md border-2 border-solid border-orange-500 bg-surface px-3.5 font-sans text-lg font-bold text-ink shadow-[0_4px_0_#c2410c] transition-[opacity,transform] duration-150 active:translate-y-1 active:shadow-none disabled:cursor-default disabled:opacity-20">
                {m.w}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

/* ─────────── 5. « Toà soạn Léon » (săn lỗi sai) ───────────
   Léon là tổng biên tập, báo sắp lên khuôn in. Mỗi bản thảo có đúng một chữ sai; HAI bước:
   khoanh chữ sai (khoanh nhầm mất một lọ mực), rồi chọn chữ đúng để thay trong ba chữ viết
   tay. Sửa đúng thì bản thảo được đóng dấu « BON À TIRER ». */
function SanLoi({ cap, onXong }) {
  const ds = useKho(docSanLoi, cap);
  const [i, setI] = useState(0);
  const [mang, setMang] = useState(3);
  const [chon, setChon] = useState(null);         // chỉ số từ vừa khoanh
  const [sua, setSua] = useState(null);           // chữ đã chọn để thay
  const kq = useRef({ diem: 0, dung: 0, tong: 0, mang: 3, het: false });
  const { khoa, bao, ghiSai } = useKhung();
  const hen = useHen();
  useSan(!!ds && ds !== HONG);
  const daTroi = useDaTroi(ds?.length ? i : -1);
  useKetQua(() => ({ diem: kq.current.diem, dung: kq.current.dung, tong: kq.current.tong, daLam: kq.current.tong > 0 || chon != null }));
  const cau = ds?.length ? ds[i % ds.length] : null;
  const pa = React.useMemo(() => (cau ? phuongAnSua(ds, cau) : []), [cau]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!ds || ds === HONG) return <Dang loi={ds === HONG} chu={tr("Đang chuẩn bị câu…", "Préparation…", "Preparing…")} />;
  if (ds.length < 5) return <TrongKho />;
  const sangCau = () => {
    const st = kq.current;
    hen(() => {
      if (st.mang <= 0) { st.het = true; onXong({ diem: st.diem, dung: st.dung, tong: st.tong }); return; }
      setChon(null); setSua(null); setI((x) => x + 1);
    }, 1900);
  };
  const khoanh = (k) => {
    const st = kq.current; if (chon != null || st.het || khoa) return;
    setChon(k);
    if (k === cau.vt) { st.diem += diemKhoanh(daTroi()); phat("dung"); bao(true); }
    else { ghiSai({ fr: cau.dung, giai: cau.giai }); bao(false, cau.dung); st.tong++; st.mang--; setMang(st.mang); phat("sai"); sangCau(); }
  };
  const thay = (w) => {
    const st = kq.current; if (sua || khoa) return;
    setSua(w); st.tong++; bao(w === cau.sua, cau.dung);
    if (w === cau.sua) { st.dung++; st.diem += DIEM_THAY; phat("dung"); } else { phat("sai"); ghiSai({ fr: cau.dung, giai: cau.giai }); }
    sangCau();
  };
  const xong = sua != null || (chon != null && chon !== cau.vt);
  const dat = sua === cau.sua;
  const loiLeon = !xong ? (chon === cau.vt ? tr("Chuẩn, chữ này sai! Giờ chọn chữ thay vào.", "Bien vu ! Choisis maintenant la correction.", "Good catch! Now pick the fix.") : tr("Ta là tổng biên tập Léon. Bản thảo này có đúng MỘT chữ sai, khoanh nó trước giờ in!", "Je suis Léon, rédacteur en chef. Une seule faute : trouve-la avant l'impression !", "I'm Léon, the editor. One mistake per page: find it before printing!"))
    : dat ? tr("Bon à tirer! Gửi xuống xưởng in.", "Bon à tirer ! À l'imprimerie.", "Good to print! Off to the press.")
      : tr("Suýt thì in lỗi lên báo! Xem bản đúng nhé.", "On a failli imprimer une faute !", "We nearly printed a mistake!");
  return (
    <div className="mt-6 grid gap-4">
      <div className="flex items-start gap-3">
        <Leon key={`${chon}${sua}${i}`} cam={!xong ? (chon === cau.vt ? "yeah" : "lam-viec") : dat ? "tuyet-voi" : "co-len"} size={60} className="mcf-nay shrink-0" />
        <p className="m-0 rounded-3xl rounded-tl-md bg-surface px-4 py-3 text-sm font-semibold text-ink shadow-sm">{loiLeon}</p>
      </div>
      {/* Bản thảo: giấy kẻ dòng (màu giấy viết thẳng), người chơi cầm bút đỏ */}
      <div className="relative rotate-[-0.4deg] rounded-md bg-[#fffdf5] text-[#1f2937] shadow-[0_18px_36px_rgba(0,0,0,0.18)]">
        <ChiSo className="border-0 border-b-2 border-solid border-rose-300 px-5 py-1" trai={<Mang con={mang} Hinh={Droplet} mau="text-red-600" nhan={tr(`Còn ${mang} lọ mực`, `${mang} encriers`, `${mang} inkwells`)} />}
          giua={<span className="text-[#6b7280]">{tr("Trang", "Page", "Page")} {i + 1} · {kq.current.dung}/{kq.current.tong}</span>}
          phai={<Diem so={kq.current.diem} className="text-red-600" bay="text-green-700" />} />
        <div className="relative min-h-[200px] px-6 pb-8 pl-14 pt-4 [background:repeating-linear-gradient(#fffdf5_0_47px,#bfdbfe_47px_48px)]">
          <span aria-hidden className="absolute bottom-0 left-10 top-0 w-0.5 bg-rose-300" />
          <p className="m-0 text-xs font-bold uppercase tracking-wider text-[#6b7280]"><PenTool aria-hidden size={13} className="mr-1 inline align-[-2px]" />{chon === cau.vt && !sua ? tr("Chọn chữ ĐÚNG để thay", "Choisissez la correction", "Pick the correction") : tr("Khoanh chữ SAI", "Entourez le mot FAUX", "Circle the WRONG word")}</p>
          <div className="mt-3 flex flex-wrap gap-x-2.5 gap-y-2">
            {cau.tu.map((w, k) => {
              const laLoi = chon != null && k === cau.vt, nham = chon === k && k !== cau.vt;
              return (
                <button key={k} type="button" onClick={() => khoanh(k)} lang="fr"
                  className={`relative cursor-pointer rounded-[50%] border-2 border-solid bg-transparent px-2 py-1 font-sans text-3xl transition-colors duration-150 ${laLoi ? "border-red-600 text-[#1f2937]" : nham ? "mcf-rung border-[#9ca3af] text-[#9ca3af] line-through" : "border-transparent text-[#1f2937] hover:border-red-300"}`}>
                  {laLoi && sua ? <><s className="text-red-600">{w}</s> <span className={sua === cau.sua ? "text-red-600" : "text-[#9ca3af] line-through"}>{sua}</span></> : w}
                </button>
              );
            })}
          </div>
          {chon === cau.vt && !sua && (
            <div className="mcf-cau-vao mt-5 flex flex-wrap gap-3">
              {pa.map((w) => (
                <button key={w} type="button" onClick={() => thay(w)} lang="fr"
                  className="cursor-pointer rounded-xl border-2 border-dashed border-red-400 bg-white px-5 py-2.5 font-sans text-2xl font-bold text-red-600 hover:bg-red-50">{w}</button>
              ))}
            </div>
          )}
          {xong && <p className="m-0 mt-4 text-base text-[#374151]"><span lang="fr" className="font-bold text-green-700"><Check aria-hidden size={17} className="mr-1 inline align-[-3px]" />{cau.dung}</span>{cau.giai ? <span className="block text-sm text-[#6b7280]">{cau.giai}</span> : null}</p>}
          {xong && dat && <span className="mcf-dong absolute bottom-3 right-5 rotate-[-8deg] rounded-md border-4 border-double border-green-700 px-3 py-1 text-lg font-black tracking-widest text-green-700">BON À TIRER</span>}
        </div>
      </div>
    </div>
  );
}

/* ─────────── 6. Đúng hay sai, 60 giây ─────────── */
function DungSai({ cap, he, onXong }) {
  const GIAY = Math.round(60 * (he?.gio ?? 1));
  const ds = useKho(docDungSai, cap);
  const [i, setI] = useState(0);
  const [chuoi, setChuoi] = useState(0);
  const [loe, setLoe] = useState(null);
  const kq = useRef({ diem: 0, dung: 0, tong: 0 });
  const { tam, khoa, laDau, bao, ghiSai } = useKhung();
  const hen = useHen();
  useSan(ds?.length >= 10);
  const [con, het] = useDongHo(GIAY, ds?.length >= 10 && !tam && !(loe && !loe.ok && !laDau), () => onXong({ ...kq.current, tong: Math.max(1, kq.current.tong) }));
  useKetQua(() => ({ ...kq.current }));
  const sang = useCallback(() => { setLoe(null); setI((x) => x + 1); }, []);
  const tra = useCallback((v) => {
    if (!ds?.length || loe || khoa || het.current) return;
    const cau = ds[i % ds.length];
    const ok = v === cau.dung;
    const c = ok ? chuoi + 1 : 0;
    kq.current.tong++;
    if (ok) { kq.current.dung++; kq.current.diem += diemPhan(c); }
    else ghiSai(cau.kieu === "sua" ? { fr: cau.chuan ?? cau.cau, giai: cau.giai } : { fr: cau.cau, nghe: false, nghia: cau.dung ? tr("Nhận định này đúng", "Cette affirmation est vraie", "This statement is true") : tr("Nhận định này sai", "Cette affirmation est fausse", "This statement is false"), giai: cau.giai });
    bao(ok, cau.dung ? "VRAI" : "FAUX");
    setChuoi(c); setLoe({ ok, cau }); phat(ok ? (c > 0 && c % 5 === 0 ? "combo" : "dung") : "sai");
    if (ok) hen(sang, 350);
  }, [ds, i, chuoi, loe, het, khoa, hen, sang, bao, ghiSai]);
  useEffect(() => {
    const k = (e) => { if (e.key === "ArrowLeft") tra(true); if (e.key === "ArrowRight") tra(false); };
    window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k);
  }, [tra]);
  if (!ds || ds === HONG) return <Dang loi={ds === HONG} chu={tr("Đang chuẩn bị câu…", "Préparation…", "Preparing…")} />;
  if (ds.length < 10) return <TrongKho />;
  const cau = ds[i % ds.length];
  const nhan = nhanChuoi(chuoi);
  return (
    /* Bàn thẩm phán: tờ hồ sơ trên mặt gỗ, hai con dấu. Phán xong thì dấu THẬT
       (theo đáp án) đập lên hồ sơ; phán sai thì tờ giấy rung. */
    <div className="mt-6 rounded-[2rem] bg-[#5b3a29] bg-[linear-gradient(90deg,rgba(0,0,0,0.08)_1px,transparent_1px)] bg-[length:46px_100%] p-5">
      <ChiSo className="text-[#fde7c7]" trai={<DongHo con={con} tong={GIAY} vong="stroke-amber-300" nen="stroke-black/25" chu="text-[#fde7c7]" gap="stroke-red-300" chuGap="text-red-200" />}
        giua={<span className="inline-flex items-center gap-1.5"><Scale aria-hidden size={14} />{kq.current.dung}/{kq.current.tong}{nhan > 1 && <span key={nhan} className="mcf-nay rounded-full bg-amber-400 px-2 py-0.5 text-xs text-[#3b2417]">×{nhan}</span>}</span>}
        phai={<Diem so={kq.current.diem} className="text-[#fde7c7]" bay="text-emerald-300" />} />
      <div className="mx-auto mt-2 flex max-w-2xl items-start gap-3">
        <Leon key={`${i}${!!loe}`} cam={!loe ? "lam-viec" : loe.ok ? (nhan > 1 ? "tuyet-voi" : "yeah") : "co-len"} size={56} className="mcf-nay shrink-0" />
        <p className="m-0 rounded-3xl rounded-tl-md bg-[#fbf6ea] px-4 py-3 text-sm font-semibold text-[#3b2417]">
          {!loe ? (i === 0 ? tr("Phiên toà ngữ pháp bắt đầu! Ta là thẩm phán Léon. Câu này viết đúng hay sai? Phán nhanh lên!", "L'audience est ouverte ! Je suis le juge Léon. Correct ou pas ? Vite !", "Court is in session! I'm Judge Léon. Right or wrong? Quick!") : tr(`Hồ sơ tiếp theo, mời bị cáo số ${i + 1}!`, `Dossier suivant, accusé n° ${i + 1} !`, `Next case, defendant no. ${i + 1}!`))
            : loe.ok ? (nhan > 1 ? tr(`Phán chuẩn! Chuỗi ${chuoi}, điểm nhân ${nhan}.`, `Verdict juste ! Série de ${chuoi}.`, `Spot on! Streak ${chuoi}.`) : tr("Phán chuẩn!", "Verdict juste !", "Correct verdict!"))
              : tr("Phán nhầm rồi! Đọc lời giải bên dưới.", "Erreur judiciaire ! Lis l'explication.", "Miscarriage of justice! Read the note.")}
        </p>
      </div>
      <div className={`relative mx-auto mt-3 max-w-2xl rounded-sm bg-[#fbf6ea] px-6 pb-14 pt-4 text-[#1f2937] shadow-[0_14px_30px_rgba(0,0,0,0.35)] ${loe && !loe.ok ? "mcf-rung" : ""}`}>
        <p className="m-0 border-0 border-b border-dashed border-[#c8b89a] pb-2 text-[11px] uppercase tracking-[0.2em] text-[#8a6d4b]">
          {tr("Hồ sơ", "Dossier", "Case")} #{String(i + 1).padStart(3, "0")} · {cau.kieu === "sua" ? tr("câu này viết đúng chưa?", "phrase correcte ?", "correct sentence?") : tr("đúng hay sai?", "vrai ou faux ?", "true or false?")}
        </p>
        <p lang={cau.kieu === "sua" ? "fr" : undefined} className="m-0 mt-3 text-2xl leading-snug sm:text-3xl">{cau.cau}</p>
        {loe && !loe.ok && loe.cau.giai && <p className="m-0 mt-3 text-sm text-[#6b5a45]">{loe.cau.giai}</p>}
        {loe && !loe.ok && <LoiGiai key={i} ms={1600} onTiep={sang} nut="bg-[#5b3a29] text-[#fde7c7]" className="mt-3 pr-28"><p className="m-0 flex items-center gap-1.5 text-sm font-extrabold text-red-700"><X aria-hidden size={16} />{tr("Phán nhầm", "Verdict faux", "Wrong verdict")}</p></LoiGiai>}
        {loe && <span className={`mcf-dong absolute bottom-3 right-4 rounded-md border-4 border-double px-3 py-1 text-2xl font-black tracking-widest ${loe.cau.dung ? "border-green-700 text-green-700" : "border-red-700 text-red-700"}`}>{loe.cau.dung ? "VRAI" : "FAUX"}</span>}
      </div>
      <div className="mt-3 flex justify-center gap-8">
        {[[true, "VRAI", "bg-green-700", tr("đúng", "vrai", "true")], [false, "FAUX", "bg-red-700", tr("sai", "faux", "false")]].map(([v, nhanDau, nen, mo]) => (
          <button key={nhanDau} type="button" onClick={() => tra(v)} className="group flex cursor-pointer flex-col items-center border-0 bg-transparent p-0 font-sans">
            <span aria-hidden className="h-10 w-8 rounded-t-xl bg-[#2b1a10] transition-transform group-active:translate-y-2" />
            <span className={`grid h-14 w-32 place-items-center rounded-lg ${nen} text-xl font-black tracking-widest text-white shadow-[0_6px_0_rgba(0,0,0,0.35)] transition-transform group-active:translate-y-2 group-active:shadow-none`}>{nhanDau}</span>
            <span className="mt-2 text-xs font-bold text-[#fde7c7]">{mo}</span>
          </button>
        ))}
      </div>
      <p className="m-0 mt-3 text-center text-xs text-[#e7cfae]">{tr("Phím tắt: ← đúng · → sai", "Raccourcis : ← vrai · → faux", "Shortcuts: ← true · → false")}</p>
    </div>
  );
}

/* Câu hỏi trắc nghiệm dùng chung cho Thám tử, Đố vui, Phiêu lưu: pa[0] là đáp án đúng,
   xáo một lần cho mỗi câu. */
/* ─────────── 7. « Mật thư của P.G. » (chép chính tả) ───────────
   Cách chơi riêng (28/10): Léon chặn được 5 bức điện của kẻ bí ẩn P.G. (cùng mạch truyện với
   Thám tử). Máy thu chỉ còn một lượng PIN cho CẢ nhiệm vụ: mỗi lần nghe tốn 1 vạch, nên phải
   tính xem nghe lại ở bức nào. Bảng giải mã hiện SẴN số ô theo số từ (mức Dễ hiện cả chữ đầu),
   chữ gõ tới đâu điền vào ô tới đó. Pin còn lại cuối nhiệm vụ được cộng điểm. */
const PIN = { de: 10, vua: 8, kho: 6 };
function ChepNhanh({ cap, muc = "vua", onXong }) {
  const SO = 5;
  const kho = useKho((c) => docCauNghe(c, ["chinh_ta"]).then((d) => d && d.filter((x) => x.cau.length <= 90)), cap);
  const [i, setI] = useState(0);
  const [go, setGo] = useState("");
  const [kq, setKq] = useState(null);
  const [pin, setPin] = useState(PIN[muc] ?? 8);
  const [daNghe, setDaNghe] = useState(false);
  const tong = useRef({ diem: 0, dung: 0 });
  const am = useRef(null);
  const o = useRef(null);
  const { bao, ghiSai } = useKhung();
  const hen = useHen();
  useAmTam(am);
  useSan(!!kho && kho !== HONG);
  /* Nộp sớm thì không cộng pin còn dư: thưởng pin chỉ dành cho nhiệm vụ làm hết. */
  useKetQua(() => ({ ...tong.current, tong: SO, daLam: i > 0 || !!kq }));
  useEffect(() => () => am.current?.pause(), []);
  const cau = kho?.[i];
  useEffect(() => { setGo(""); setKq(null); setDaNghe(false); }, [i]);
  if (!kho || kho === HONG) return <Dang loi={kho === HONG} chu={tr("Đang dò tần số…", "Recherche de la fréquence…", "Scanning frequencies…")} />;
  if (kho.length < SO) return <TrongKho />;

  const nghe = () => {
    if (pin <= 0 || kq) return;
    setPin(pin - 1); setDaNghe(true); phat("bam");
    am.current?.pause(); am.current = new Audio(cau.audio_url); am.current.play().catch(() => {});
    hen(() => o.current?.focus(), 50);
  };
  const tuGoc = cau.cau.split(/\s+/).filter(Boolean);
  const tuGo = go.trim() ? go.trim().split(/\s+/) : [];
  const nop = () => {
    if (kq || !go.trim()) return;
    const r = soCau(cau.cau, go, { dau: true });
    const them = diemMatThu(r.diem);
    bao(r.diem >= 0.8, cau.cau); if (r.diem < 0.8) ghiSai({ fr: cau.cau, nghia: cau.nghia, url: cau.audio_url });
    tong.current.diem += them; if (r.diem >= 0.8) tong.current.dung++;
    setKq({ ...r, them }); phat(r.diem >= 0.8 ? "dung" : "sai");
  };
  const tiep = () => {
    if (i + 1 >= SO) { onXong({ diem: tong.current.diem + thuongPin(pin), dung: tong.current.dung, tong: SO }); }
    else setI(i + 1);
  };
  const LOI = [
    tr("Ta bắt được tín hiệu lạ ký tên « P.G. ». Máy thu yếu pin lắm, nghe tiết kiệm thôi nhé!", "J'ai capté un signal signé « P.G. ». La batterie est faible, économise-la !", "I've caught a signal signed “P.G.”. The battery is low, use it wisely!"),
    tr("Bức thứ hai. Có vẻ hắn đang hẹn ai đó…", "Deuxième message. Il donne rendez-vous à quelqu'un…", "Second message. He seems to be meeting someone…"),
    tr("Giải được nửa mạng lưới rồi. Tiếp tục!", "La moitié du réseau est décodée. Continue !", "Half the network decoded. Keep going!"),
    tr("Tín hiệu nhiễu hơn. Bình tĩnh nghe từng từ.", "Le signal se brouille. Mot par mot.", "The signal's getting noisy. Word by word."),
    tr("Bức cuối! Giải xong là ta có đủ bằng chứng.", "Dernier message ! Ensuite on aura les preuves.", "Last message! Then we'll have the evidence."),
  ];
  return (
    /* Màn hình máy thu điện tín: nền xanh đen, chữ phốt-pho xanh. Màu viết thẳng, cố ý một thế giới. */
    <div className="mt-6 rounded-[2rem] bg-[#07140d] p-5 text-[#7ef0a8] shadow-[inset_0_0_40px_rgba(0,255,120,0.08),0_20px_40px_rgba(0,0,0,0.3)]">
      <ChiSo className="text-[#4fbf7c]" trai={<span className="text-xs">{tr("Bức điện", "Message", "Message")} {i + 1}/{SO} · {cau.cap}</span>} phai={<Diem so={tong.current.diem} className="text-[#7ef0a8]" bay="text-[#c9f7d9]" />} />
      <div className="mt-3 flex items-start gap-3">
        <Leon cam="lam-viec" size={52} className="shrink-0" />
        <p className="m-0 rounded-2xl rounded-tl-md border border-solid border-[#1f5236] bg-[#0b2015] px-3 py-2 font-sans text-sm text-[#c9f7d9]">{LOI[i]}</p>
      </div>

      {/* Pin máy thu */}
      <div className="mt-4 flex items-center gap-3">
        <span className="text-[11px] uppercase tracking-widest text-[#4fbf7c]">{tr("Pin", "Batterie", "Battery")}</span>
        <span className="flex flex-1 gap-1" aria-label={`${pin}/${PIN[muc] ?? 8}`}>
          {Array.from({ length: PIN[muc] ?? 8 }, (_, k) => <span key={k} className={`h-3 flex-1 rounded-sm ${k < pin ? (pin <= 2 ? "bg-[#ff6b6b]" : "bg-[#7ef0a8]") : "bg-[#163322]"}`} />)}
        </span>
        <button type="button" onClick={nghe} disabled={pin <= 0 || !!kq}
          className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-solid border-[#2f7a50] bg-[#0f2a1b] px-4 py-2 text-xs font-bold uppercase tracking-widest text-[#7ef0a8] disabled:cursor-not-allowed disabled:opacity-40">
          <Volume2 size={14} /> {daNghe ? tr("Nghe lại", "Réécouter", "Replay") : tr("Bắt sóng", "Capter", "Tune in")}
        </button>
      </div>

      {/* Bảng giải mã: một ô cho mỗi từ */}
      <div className="mt-5 flex flex-wrap gap-2" onClick={() => o.current?.focus()} lang="fr">
        {tuGoc.map((w, k) => {
          const t = kq?.tu[k];
          const go_ = tuGo[k];
          return (
            <span key={k} style={{ minWidth: `${Math.max(3, w.length) * 0.75}em` }}
              className={`rounded border border-solid px-2 py-1.5 text-center text-base ${kq ? (t?.khop === "dung" ? "border-[#7ef0a8] bg-[#123a24] text-[#c9f7d9]" : t?.khop === "sai_dau" ? "border-[#f5c451] bg-[#3a3012] text-[#f5c451]" : "border-[#ff6b6b] bg-[#3a1414] text-[#ffb4b4]") : go_ ? "border-[#2f7a50] bg-[#0f2a1b]" : "border-dashed border-[#1f5236] text-[#2f7a50]"}`}>
              {kq ? (t?.goc ?? w) : go_ ?? (muc === "de" ? w[0] + "·".repeat(Math.max(0, w.length - 1)) : "·".repeat(w.length))}
            </span>
          );
        })}
      </div>
      <input ref={o} lang="fr" value={go} onChange={(e) => setGo(e.target.value)} disabled={!!kq || !daNghe} spellCheck={false} autoComplete="off"
        onKeyDown={(e) => { if (e.key === "Enter") (kq ? tiep() : nop()); }}
        placeholder={daNghe ? tr("gõ nội dung bức điện…", "tapez le message…", "type the message…") : tr("bấm « Bắt sóng » trước", "« Capter » d'abord", "press “Tune in” first")}
        className="mt-4 w-full rounded-lg border border-solid border-[#1f5236] bg-[#04100a] px-3 py-2.5 text-base text-[#c9f7d9] caret-[#7ef0a8] outline-none placeholder:text-[#2f7a50] focus:border-[#4fbf7c] disabled:opacity-60" />
      {kq && <p className="m-0 mt-3 font-sans text-sm text-[#9fe3b8]">{cau.nghia} · <strong className="text-[#c9f7d9]">+{kq.them}</strong></p>}
      <div className="mt-4 flex justify-end">
        <button type="button" onClick={kq ? tiep : nop} disabled={!kq && !go.trim()}
          className="cursor-pointer rounded-lg border-0 bg-[#7ef0a8] px-6 py-2.5 text-sm font-bold uppercase tracking-widest text-[#07140d] disabled:opacity-40">
          {kq ? (i + 1 >= SO ? tr(`Kết thúc (+${thuongPin(pin)} pin)`, `Terminer (+${thuongPin(pin)})`, `Finish (+${thuongPin(pin)})`) : tr("Bức tiếp ↵", "Suivant ↵", "Next ↵")) : tr("Giải mã ↵", "Décoder ↵", "Decode ↵")}
        </button>
      </div>
    </div>
  );
}

/* ─────────── 8. « Sân khấu Léon: Diễn viên quên thoại » (phát âm) ───────────
   Cách chơi riêng (28/10): khác đọc to nhìn chữ. Mỗi cảnh, câu thoại hiện trên kịch bản trong
   vài giây (Dễ 9 s, Vừa 6 s, Khó 4 s) rồi màn nhung KÉO KÍN; người chơi phải đọc thuộc lòng.
   Mức Khó không có nút nghe mẫu. « Nhắc tuồng » mở lại kịch bản 2 giây, mỗi lần −15. Chấm
   bằng PhatAm (Edge Function cham-phat-am, dùng lượt phát âm trong ngày); chỉ lần đọc đầu được
   tính. Tràng pháo tay theo % từ máy nghe ra. */
const GIAY_THOAI = { de: 9, vua: 6, kho: 4 };
function NoiMoKhoa({ cap, muc = "vua", onXong }) {
  const SO = 3;
  const kho = useKho((c) => docCauNghe(c, ["phat_am"]).then((d) => d && d.filter((x) => x.cau.length <= 70)), cap);
  const [i, setI] = useState(0);
  const [kq, setKq] = useState([]);               // điểm từng cảnh
  const [lo, setLo] = useState(true);             // kịch bản đang mở
  const [con, setCon] = useState(GIAY_THOAI[muc] ?? 6);
  const nhac = useRef(0);
  const { tam, bao, ghiSai } = useKhung();
  useSan(!!kho && kho !== HONG);
  useKetQua(() => ({ diem: diemSanKhau(kq, muc, nhac.current), dung: kq.filter((d) => d >= 0.7).length, tong: SO, daLam: kq.length > 0 }));
  useEffect(() => {
    if (!kho?.length || !lo || tam || kq.length > i) return undefined;
    const t = setInterval(() => setCon((c) => { if (c <= 1) { setLo(false); return 0; } return c - 1; }), 1000);
    return () => clearInterval(t);
  }, [kho, lo, i, kq.length, tam]);
  if (!kho || kho === HONG) return <Dang loi={kho === HONG} chu={tr("Đang dựng sân khấu…", "Montage de la scène…", "Setting the stage…")} />;
  if (kho.length < SO) return <TrongKho />;
  const cau = kho[i];
  const daDoc = kq.length > i;
  const xongCanh = (d) => {
    if (daDoc) return;
    bao(d >= 0.7); if (d < 0.7) ghiSai({ fr: cau.cau, nghia: cau.nghia, url: cau.audio_url });
    const ds = [...kq, d]; setKq(ds); setLo(true); setCon(99);
  };
  const tiep = () => {
    if (kq.length >= SO) {
      onXong({ diem: diemSanKhau(kq, muc, nhac.current), dung: kq.filter((d) => d >= 0.7).length, tong: SO });
    } else { setI(i + 1); setLo(true); setCon(GIAY_THOAI[muc] ?? 6); }
  };
  const nhacTuong = () => { if (lo || daDoc) return; nhac.current++; phat("bam"); setLo(true); setCon(2); };
  /* Tràng vỗ tay của từng cảnh: 4, 3, 1 bàn tay; dưới 40 % là dấu ×. */
  const vo = (d) => (d < 0.4 ? <X aria-hidden size={15} className="text-red-300" /> : Array.from({ length: d >= 0.9 ? 4 : d >= 0.7 ? 3 : 1 }, (_, k) => <Hand key={k} aria-hidden size={14} />));
  const CANH = [
    tr("Cảnh 1: quán cà phê. Bạn là nhân vật chính, nhớ thoại nhé!", "Scène 1 : le café. Retiens bien ta réplique !", "Scene 1: the café. Remember your line!"),
    tr("Cảnh 2: ga tàu đông người. Nói rõ cho khán giả hàng cuối nghe.", "Scène 2 : la gare. Articule pour le dernier rang !", "Scene 2: the station. Speak up for the back row!"),
    tr("Cảnh cuối: màn hạ. Câu này mà hay là cả rạp đứng dậy!", "Scène finale : réussis-la et la salle se lève !", "Final scene: nail it and the house stands up!"),
  ];
  return (
    /* Sân khấu: màn nhung đỏ hai bên, đèn rọi giữa. Màu viết thẳng, một thế giới riêng. */
    <div className="mt-6 overflow-hidden rounded-[2rem] bg-[#1a0606] shadow-[0_20px_40px_rgba(0,0,0,0.3)]">
      <div className="flex min-h-[44px] items-center justify-between bg-[#3b0a0a] px-5 py-2 text-xs font-extrabold text-[#fcd9a8]">
        <span><Drama aria-hidden size={16} className="mr-1.5 inline align-[-3px]" />Théâtre Léon · {tr("Cảnh", "Scène", "Scene")} {i + 1}/{SO}</span>
        <span className="flex gap-3">{kq.map((d, k) => <span key={k} role="img" aria-label={`${Math.round(d * 100)}%`} title={`${Math.round(d * 100)}%`} className="mcf-nay inline-flex">{vo(d)}</span>)}</span>
      </div>
      <div className="relative px-5 pb-5 pt-4">
        <div className="flex items-start gap-3">
          <Leon cam={daDoc ? (kq[i] >= 0.7 ? "yeah" : "co-len") : "lam-viec"} size={56} className="shrink-0" />
          <p className="m-0 rounded-2xl rounded-tl-md bg-[#2a0b0b] px-3 py-2 text-sm text-[#fde7c7]">
            {daDoc ? (kq[i] >= 0.7 ? tr("Bravo! Khán giả vỗ tay rần rần.", "Bravo ! La salle applaudit.", "Bravo! The audience loves it.") : tr("Hơi lúng túng chút, nhưng diễn tiếp nào!", "Un petit trou, mais on continue !", "A little stumble, but the show goes on!")) : CANH[i]}
          </p>
        </div>
        {/* Kịch bản + màn nhung */}
        <div className="relative mt-4 min-h-[120px] overflow-hidden rounded-2xl bg-[radial-gradient(ellipse_at_top,#fff7e0_0%,#f3dca8_60%,#d9b56f_100%)] px-5 py-5 text-center">
          <p className="m-0 text-[11px] font-bold uppercase tracking-[0.25em] text-[#7c4a12]">{tr("Kịch bản", "Le script", "Script")}{lo && !daDoc && con < 99 ? ` · ${con}s` : ""}</p>
          <p lang="fr" className="m-0 mt-2 text-2xl text-[#3b1d06]">{cau.cau}</p>
          {(muc === "de" || daDoc) && cau.nghia && <p className="m-0 mt-1 text-sm text-[#7c4a12]">{cau.nghia}</p>}
          <span aria-hidden className={`absolute inset-y-0 left-0 w-1/2 bg-[repeating-linear-gradient(90deg,#7f1d1d_0_14px,#991b1b_14px_28px)] shadow-[inset_-10px_0_20px_rgba(0,0,0,0.4)] transition-transform duration-700 ${lo ? "-translate-x-full" : "translate-x-0"}`} />
          <span aria-hidden className={`absolute inset-y-0 right-0 w-1/2 bg-[repeating-linear-gradient(90deg,#991b1b_0_14px,#7f1d1d_14px_28px)] shadow-[inset_10px_0_20px_rgba(0,0,0,0.4)] transition-transform duration-700 ${lo ? "translate-x-full" : "translate-x-0"}`} />
          {!lo && <span className="absolute inset-0 grid place-items-center text-sm font-extrabold uppercase tracking-widest text-[#fcd9a8]">{tr("Đến lượt bạn: đọc thuộc lòng!", "À toi : de mémoire !", "Your turn: from memory!")}</span>}
        </div>
        {!lo && !daDoc && (
          <button type="button" onClick={nhacTuong} className="mt-3 cursor-pointer rounded-full border border-solid border-[#7f1d1d] bg-transparent px-4 py-1.5 font-sans text-xs font-bold text-[#fcd9a8]"><Ear aria-hidden size={14} className="mr-1 inline align-[-2px]" />{tr("Nhắc tuồng (−15)", "Souffleur (−15)", "Prompter (−15)")}</button>
        )}
        {(!lo || daDoc) && (
          <div className="mt-4 rounded-2xl bg-surface p-3"><PhatAm key={cau.id} cau={cau} anNghe={muc === "kho"} onXong={xongCanh} /></div>
        )}
        {daDoc && (
          <div className="mt-4 text-right">
            <button type="button" onClick={tiep} className="cursor-pointer rounded-full border-0 bg-[#fcd9a8] px-6 py-2.5 font-sans text-sm font-extrabold text-[#3b0a0a]">{kq.length >= SO ? tr("Hạ màn", "Rideau", "Curtain call") : tr("Cảnh tiếp", "Scène suivante", "Next scene")} →</button>
          </div>
        )}
      </div>
    </div>
  );
}
