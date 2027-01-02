import React, { useCallback, useContext, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Check, CircleHelp, Loader2, Pause, Play, Plus, Star, Trophy, Volume2, X, ArrowRight } from "lucide-react";
import { tr } from "../../shared/i18n.jsx";
import { Leon } from "../../shared/leon.jsx";
import { docCau, phatUrl } from "../../shared/docCau.jsx";
import { docSoTu, themTu } from "../../shared/soTu.js";
import { supabase } from "../../storageShim.js";
import { PhaoGiay } from "./doVui/Minette.jsx";

/* Khung chung của 11 trò chơi (23/12, đợt 1 của docs/prompt-sua-tro-choi.md).
 * `ManChoi` (TroChoiNhanh.jsx) cấp KhungCtx; trò chơi đọc qua useKhung(). Trò mở đứng riêng
 * (không có ManChoi) nhận bản mặc định: không tạm dừng, không khoá phím.
 *   tam   : đồng hồ và vật rơi đứng lại (đếm ngược, tạm dừng, hộp thoát). Ván Thách đấu: chỉ lúc đếm ngược.
 *   khoa  : phím chơi không ăn (mọi hộp đang mở, kể cả trong ván Thách đấu)
 *   san() : dữ liệu đã về, bắt đầu đếm ngược
 *   ghi(ham) : hàm trả kết quả tới lúc này { diem, dung, tong, kieu?, giu? }; giu = ván dở đã tự lưu
 *   bao(ok, dapAn) : đọc đúng / sai cho trình đọc màn hình
 *   ghiSai({ fr, nghia, giai, url?, nghe? }) : một dòng cho « Cần ôn lại » */
const KHONG = () => {};
export const KhungCtx = React.createContext({ tam: false, khoa: false, laDau: false, san: KHONG, ghi: KHONG, bao: KHONG, ghiSai: KHONG });
export const useKhung = () => useContext(KhungCtx);
export const giamChuyenDong = () => typeof window !== "undefined" && !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

/* Báo cho khung kết quả tới lúc này, sau mỗi lần vẽ. */
export function useKetQua(ham) {
  const { ghi } = useKhung();
  useEffect(() => { ghi(ham); });
}
export function useSan(ok) {
  const { san } = useKhung();
  useEffect(() => { if (ok) san(); }, [ok, san]);
}

/* Đồng hồ dừng được: `chay` tắt thì giữ nguyên số mili giây còn lại. */
export function useDongHo(giay, chay, onHet) {
  const [con, setCon] = useState(giay);
  const conMs = useRef(giay * 1000);
  const het = useRef(false);
  const cb = useRef(onHet); cb.current = onHet;
  useEffect(() => {
    if (!chay || het.current) return undefined;
    const moc = Date.now() + conMs.current;
    const t = setInterval(() => {
      const c = Math.max(0, Math.ceil((moc - Date.now()) / 1000));
      setCon(c);
      if (c === 0 && !het.current) { het.current = true; clearInterval(t); cb.current(); }
    }, 200);
    return () => { clearInterval(t); conMs.current = Math.max(0, moc - Date.now()); };
  }, [chay]);
  return [con, het];
}
/* setTimeout tự dọn khi rời ván và đứng lại khi ván tạm dừng. */
export function useHen() {
  const { tam } = useKhung();
  const ds = useRef(new Set());
  const dangTam = useRef(tam); dangTam.current = tam;
  const chay = (h) => { h.luc = Date.now(); h.id = setTimeout(() => { ds.current.delete(h); h.fn(); }, h.con); };
  useEffect(() => {
    if (tam) { ds.current.forEach((h) => { if (h.id == null) return; clearTimeout(h.id); h.id = null; h.con = Math.max(0, h.con - (Date.now() - h.luc)); }); }
    else ds.current.forEach((h) => { if (h.id == null) chay(h); });
  }, [tam]);
  useEffect(() => { const d = ds.current; return () => { d.forEach((h) => clearTimeout(h.id)); d.clear(); }; }, []);
  return useCallback((fn, ms) => { const h = { fn, con: ms, id: null }; ds.current.add(h); if (!dangTam.current) chay(h); }, []);
}
/* Mili giây đã trôi từ lúc `khoa` đổi, không tính lúc tạm dừng. */
export function useDaTroi(khoa) {
  const { tam } = useKhung();
  const s = useRef({ moc: Date.now(), cong: 0, dung: tam });
  useEffect(() => { s.current = { moc: Date.now(), cong: 0, dung: s.current.dung }; }, [khoa]);
  useEffect(() => {
    const x = s.current;
    if (tam && !x.dung) { x.cong += Date.now() - x.moc; x.dung = true; }
    if (!tam && x.dung) { x.moc = Date.now(); x.dung = false; }
  }, [tam]);
  return useCallback(() => s.current.cong + (s.current.dung ? 0 : Date.now() - s.current.moc), []);
}
/* Audio của trò đứng lại khi tạm dừng, chạy tiếp khi mở lại. */
export function useAmTam(am) {
  const { tam } = useKhung();
  const dang = useRef(false);
  useEffect(() => {
    const a = am.current; if (!a) return;
    if (tam) { dang.current = !a.paused && !a.ended; a.pause(); }
    else if (dang.current) { dang.current = false; a.play().catch(KHONG); }
  }, [tam, am]);
}

/* ─────────── Chỉ số: giờ hoặc mạng bên trái, tiến độ ở giữa, điểm bên phải ─────────── */
export function ChiSo({ trai, giua, phai, className = "" }) {
  return (
    <div className={`grid min-h-[44px] grid-cols-[1fr_auto_1fr] items-center gap-3 text-sm font-bold ${className}`}>
      <div className="justify-self-start">{trai}</div>
      <div className="text-center">{giua}</div>
      <div className="justify-self-end">{phai}</div>
    </div>
  );
}
/* `vong`, `nen`, `gap`: lớp màu nét vẽ, để hợp từng thế giới. */
export function DongHo({ con, tong, vong = "stroke-primary", nen = "stroke-line", chu = "text-ink", gap = "stroke-danger", chuGap = "text-danger" }) {
  const cuoi = con <= 10;
  return (
    <span role="timer" aria-label={tr(`Còn ${con} giây`, `${con} secondes restantes`, `${con} seconds left`)} className="relative grid h-11 w-11 place-items-center">
      <svg aria-hidden viewBox="0 0 36 36" className="absolute inset-0 -rotate-90">
        <circle cx="18" cy="18" r="15.5" fill="none" strokeWidth="3" className={nen} />
        <circle cx="18" cy="18" r="15.5" fill="none" strokeWidth="3" strokeLinecap="round" className={cuoi ? gap : vong} strokeDasharray="97.4" strokeDashoffset={97.4 * (1 - Math.min(1, con / tong))} />
      </svg>
      <span aria-hidden key={cuoi ? con : "n"} className={`${cuoi ? `mcf-nay ${chuGap}` : chu} text-sm font-extrabold tabular-nums`}>{con}</span>
    </span>
  );
}
/* Số chạy từ giá trị cũ lên giá trị mới. Có hẹn giờ chốt số cuối, vì tab nền không vẽ khung hình. */
function useSoChay(so, ms, dau = so) {
  const [v, setV] = useState(dau);
  const dang = useRef(dau);
  useEffect(() => {
    const tu = dang.current;
    const dat = (x) => { dang.current = x; setV(x); };
    if (tu === so) return undefined;
    if (ms <= 0 || giamChuyenDong()) { dat(so); return undefined; }
    let raf; const luc = performance.now();
    const ve = (n) => { const p = Math.min(1, (n - luc) / ms); dat(Math.round(tu + (so - tu) * (1 - (1 - p) ** 3))); if (p < 1) raf = requestAnimationFrame(ve); };
    raf = requestAnimationFrame(ve);
    const chot = setTimeout(() => { cancelAnimationFrame(raf); dat(so); }, ms + 40);
    return () => { cancelAnimationFrame(raf); clearTimeout(chot); };
  }, [so, ms]);
  return v;
}
export function Diem({ so, className = "text-ink", bay = "text-ok" }) {
  const v = useSoChay(so, 300);
  const cu = useRef(so);
  const [them, setThem] = useState(null);
  useEffect(() => {
    const d = so - cu.current; cu.current = so;
    if (d > 0) setThem((x) => ({ d, n: (x?.n ?? 0) + 1 }));
  }, [so]);
  return (
    <span className={`relative inline-flex items-center gap-1.5 text-xl font-extrabold tabular-nums ${className}`}>
      <Star aria-hidden size={16} fill="currentColor" className="opacity-70" />
      <span><span className="sr-only">{tr("Điểm", "Score", "Score")} </span>{v}</span>
      {them && <span key={them.n} aria-hidden className={`mcf-cong-bay pointer-events-none absolute -top-1 right-0 text-sm font-black ${bay}`}>+{them.d}</span>}
    </span>
  );
}
/* `Hinh` nhận { size, className, fill }. Mạng vừa mất rung rồi xám đi, không biến mất. */
export function Mang({ con, tong = 3, Hinh, mau = "text-danger", nhan }) {
  return (
    <span className="flex gap-1" role="img" aria-label={nhan}>
      {Array.from({ length: tong }, (_, k) => (
        <Hinh key={`${k}-${k < con}`} aria-hidden size={20} fill={k < con ? "currentColor" : "none"} className={k < con ? mau : `mcf-tim-mat ${mau}`} />
      ))}
    </span>
  );
}
export const BaoKetQua = ({ bao }) => <p aria-live="polite" className="sr-only"><span key={bao?.n}>{bao?.chu}</span></p>;

/* Lời giải của ba trò tính giờ. Tự qua sau `ms`; rê chuột hay chạm vào thì chờ bấm « Tiếp ».
   Ván Thách đấu giữ nhịp cũ: không nút, không giữ lại được. */
export function LoiGiai({ ms, onTiep, className = "", nut = "bg-primary text-on-primary", children }) {
  const { tam, khoa, laDau } = useKhung();
  const [giu, setGiu] = useState(false);
  const con = useRef(ms), da = useRef(false), oNut = useRef(null);
  const cb = useRef(onTiep); cb.current = onTiep;
  const tiep = useCallback(() => { if (da.current) return; da.current = true; cb.current(); }, []);
  useEffect(() => {
    if (tam || giu) return undefined;
    const luc = Date.now(), h = setTimeout(tiep, con.current);
    return () => { clearTimeout(h); con.current = Math.max(0, con.current - (Date.now() - luc)); };
  }, [tam, giu, tiep]);
  useEffect(() => { if (!tam) oNut.current?.focus({ preventScroll: true }); }, [tam]);
  useEffect(() => {
    if (laDau || khoa) return undefined;
    const k = (e) => { if ((e.key === "Enter" || e.key === " ") && !e.repeat) { e.preventDefault(); tiep(); } };
    window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k);
  }, [laDau, khoa, tiep]);
  const giuLai = laDau ? undefined : () => setGiu(true);
  return (
    <div onPointerDown={giuLai} onPointerMove={(e) => { if (!laDau && !giu && (e.movementX || e.movementY)) setGiu(true); }} className={`flex flex-wrap items-center justify-center gap-x-4 gap-y-2 ${className}`}>
      <div className="min-w-0 flex-1 basis-52">{children}</div>
      {!laDau && <button ref={oNut} type="button" onClick={tiep} className={`inline-flex min-h-[44px] shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border-0 px-5 font-sans text-sm font-extrabold active:scale-[0.97] ${nut}`}>{tr("Tiếp", "Suivant", "Next")} <ArrowRight aria-hidden size={16} /></button>}
    </div>
  );
}

/* ─────────── Thanh trong lúc chơi (cao 52 px) ─────────── */
const NUT_TRON = "grid h-10 w-10 shrink-0 cursor-pointer place-items-center rounded-full border border-solid border-line bg-surface p-0 text-ink transition-colors hover:border-primary hover:text-primary";
export function ThanhChoi({ tc, laDau, dangTam, onThoat, onDung, onLuat }) {
  const luat = tr("Luật chơi", "Règle du jeu", "How to play"), thoat = tr("Thoát ván", "Quitter la partie", "Leave the round");
  const dung = dangTam ? tr("Chơi tiếp", "Reprendre", "Resume") : tr("Tạm dừng", "Pause", "Pause");
  return (
    <div className="flex h-[52px] items-center gap-2">
      <button type="button" onClick={onThoat} aria-label={thoat} title={thoat} className={NUT_TRON}><X size={19} /></button>
      <span aria-hidden className={`grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-gradient-to-br ${tc.nen} text-white`}><tc.Icon size={17} /></span>
      <h1 className="m-0 min-w-0 flex-1 truncate text-base font-extrabold text-ink">{tc.ten}</h1>
      {!laDau && <button type="button" onClick={onDung} aria-label={dung} title={dung} className={NUT_TRON}>{dangTam ? <Play size={18} /> : <Pause size={18} />}</button>}
      <button type="button" onClick={onLuat} aria-label={luat} title={luat} className={NUT_TRON}><CircleHelp size={19} /></button>
    </div>
  );
}

/* 3 · 2 · 1, mỗi số 600 ms. Bấm hoặc nhấn phím là vào ván luôn. */
export function DemNguoc({ onXong }) {
  const [so, setSo] = useState(3);
  const cb = useRef(onXong); cb.current = onXong;
  useEffect(() => { const h = setTimeout(() => (so > 1 ? setSo(so - 1) : cb.current()), 600); return () => clearTimeout(h); }, [so]);
  useEffect(() => {
    const k = (e) => { if (["Escape", "Tab", "Shift", "Control", "Alt", "Meta"].includes(e.key)) return; e.preventDefault(); cb.current(); };
    window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k);
  }, []);
  return (
    <button type="button" onClick={() => cb.current()} aria-label={tr("Bỏ qua đếm ngược", "Passer le décompte", "Skip the countdown")} className="grid h-full w-full cursor-pointer place-items-center border-0 bg-transparent font-sans text-white">
      <span aria-hidden key={so} className="mcf-tc-dem text-[7rem] font-black leading-none">{so}</span>
    </button>
  );
}

/* Tấm che bàn chơi: đếm ngược và tạm dừng đều không cho đọc trước câu. */
export function TamChe({ tc, dem, dung, onDem, onTiep }) {
  const o = useRef(null);
  useEffect(() => { if (dung) o.current?.focus({ preventScroll: true }); }, [dung]);
  return (
    <div className={`absolute inset-x-0 bottom-0 top-0 z-20 rounded-[2rem] bg-gradient-to-br ${tc.nen}`}>
      <div className="grid h-[min(100%,28rem)] place-items-center overflow-hidden text-center text-white">
        {dem ? <DemNguoc onXong={onDem} /> : dung ? (
          <div className="p-6">
            <Leon cam="buon-ngu" size={96} className="mx-auto block" />
            <p className="m-0 mt-2 text-2xl font-extrabold">{tr("Đang tạm dừng", "En pause", "Paused")}</p>
            <button ref={o} type="button" onClick={onTiep} className="mt-4 inline-flex min-h-[48px] cursor-pointer items-center gap-2 rounded-full border-0 bg-surface px-7 font-sans text-base font-extrabold text-ink active:scale-[0.97]"><Play aria-hidden size={18} /> {tr("Chơi tiếp", "Reprendre", "Resume")}</button>
          </div>
        ) : null}
      </div>
    </div>
  );
}

/* Khuôn hộp thoại theo hộp hỏi thoát của ManDoc / TroChoiMan. Tab đi vòng trong hộp. */
function Hop({ cam, tieuDe, children, onDong, vai = "dialog" }) {
  const o = useRef(null);
  useEffect(() => { const cu = document.activeElement; return () => { if (cu?.isConnected) cu.focus?.({ preventScroll: true }); }; }, []);
  const giuTab = (e) => {
    if (e.key !== "Tab") return;
    const ds = [...o.current.querySelectorAll("button")], dau = ds[0], cuoi = ds[ds.length - 1];
    if (e.shiftKey && document.activeElement === dau) { e.preventDefault(); cuoi.focus(); }
    else if (!e.shiftKey && document.activeElement === cuoi) { e.preventDefault(); dau.focus(); }
  };
  return createPortal(
    <div className="mcf-float fixed inset-0 z-[9999] grid place-items-center bg-[rgba(15,23,42,.45)] p-4 backdrop-blur-sm" onClick={onDong}>
      <div ref={o} role={vai} aria-modal="true" aria-labelledby="hop-tro-tieu-de" data-hop-tro onKeyDown={giuTab} onClick={(e) => e.stopPropagation()}
        className="max-h-full w-full max-w-sm overflow-y-auto rounded-[1.75rem] border border-solid border-line bg-surface p-6 text-center text-ink shadow-lg">
        <Leon cam={cam} size={92} className="mx-auto block" />
        <h2 id="hop-tro-tieu-de" className="m-0 mt-2 text-xl font-extrabold">{tieuDe}</h2>
        {children}
      </div>
    </div>, document.body);
}
const NUT_CHINH = "min-h-[48px] w-full cursor-pointer rounded-xl border-0 bg-primary px-5 font-sans text-base font-extrabold text-on-primary active:scale-[0.98]";
const NUT_PHU = "min-h-[48px] w-full cursor-pointer rounded-xl border border-solid border-line bg-surface px-5 font-sans text-base font-bold text-ink hover:bg-surface2";
/* kieu: "bo" = mất điểm · "giu" = ván dở tự lưu · "thach" = đang nhận lời thách, nộp điểm hiện có. */
export function HoiThoat({ kieu, dongHoChay, onChoiTiep, onThoat }) {
  const thach = kieu === "thach", giu = kieu === "giu";
  return (
    <Hop vai="alertdialog" cam={giu ? "nhay-mat" : "buon"} onDong={onChoiTiep}
      tieuDe={thach ? tr("Dừng ván thách đấu?", "Arrêter le défi ?", "Stop the challenge?") : giu ? tr("Nghỉ ở đây?", "On s'arrête ici ?", "Take a break here?") : tr("Bỏ ván này?", "Abandonner la partie ?", "Give up this round?")}>
      <p className="m-0 mt-1.5 text-sm leading-relaxed text-soft">
        {thach ? tr("Mỗi lời thách chỉ chơi một lần. Dừng ở đây thì điểm hiện có được nộp luôn.", "Un défi ne se joue qu'une fois : si vous arrêtez, le score actuel est envoyé.", "A challenge is played once: if you stop, your current score is submitted.")
          : giu ? tr("Ván được giữ lại, lần sau mở trò là chơi tiếp được. Điểm chỉ ghi khi chơi hết ván.", "La partie est gardée : vous pourrez la reprendre. Le score s'enregistre à la fin.", "Your game is kept, so you can pick it up later. The score is saved at the end.")
            : tr("Điểm ván này sẽ không được lưu.", "Le score de cette partie ne sera pas enregistré.", "This round's score won't be saved.")}
        {dongHoChay && <> {tr("Đồng hồ vẫn đang chạy.", "Le chrono continue.", "The clock is still running.")}</>}
      </p>
      <div className="mt-5 flex flex-col gap-2">
        <button type="button" autoFocus onClick={onChoiTiep} className={NUT_CHINH}>{tr("Chơi tiếp", "Continuer", "Keep playing")}</button>
        <button type="button" onClick={onThoat} className={NUT_PHU}>{thach ? tr("Nộp điểm hiện có", "Envoyer le score actuel", "Submit current score") : tr("Thoát", "Quitter", "Leave")}</button>
      </div>
    </Hop>
  );
}
export function HopLuat({ tc, luat, dongHoChay, onDong }) {
  return (
    <Hop cam="nhay-mat" tieuDe={tc.ten} onDong={onDong}>
      {Array.isArray(luat)
        ? <ul className="m-0 mt-3 grid gap-2 pl-5 text-left text-base leading-relaxed">{luat.map((x) => <li key={x}>{x}</li>)}</ul>
        : <p className="m-0 mt-2 text-left text-base leading-relaxed">{luat ?? tc.mo}</p>}
      {dongHoChay && <p className="m-0 mt-2 text-sm text-soft">{tr("Đồng hồ vẫn đang chạy.", "Le chrono continue.", "The clock is still running.")}</p>}
      <button type="button" autoFocus onClick={onDong} className={`mt-5 ${NUT_CHINH}`}>{tr("Chơi tiếp", "Continuer", "Keep playing")}</button>
    </Hop>
  );
}

/* ─────────── Màn kết quả ─────────── */
/* Cảnh kết theo thế giới từng trò. Màu viết thẳng: là tranh, không đảo theo sáng / tối. */
const hoa = (x, c) => <g key={x} transform={`translate(${x} 92)`}><path d="M0 0v18" stroke="#166534" strokeWidth="3" />{[0, 72, 144, 216, 288].map((g) => <circle key={g} r="5" cy="-7" fill={c} transform={`rotate(${g})`} />)}<circle r="4" fill="#fef3c7" /></g>;
const CANH = {
  gioi_tinh: ["#bae6fd", <><rect y="100" width="400" height="20" fill="#0369a1" />{[90, 250].map((x, k) => <g key={x} transform={`translate(${x} 0)`}><g fill="#fff" stroke="#94a3b8"><path d="M6 44h34v24H6z" transform="rotate(-12 20 56)" /><path d="M22 38h34v24H22z" transform="rotate(9 40 50)" /></g><path d="M0 58h62l-6 46H6z" fill={k ? "#db2777" : "#0284c7"} /><text x="31" y="88" textAnchor="middle" fontSize="22" fontWeight="800" fill="#fff">{k ? "LA" : "LE"}</text></g>)}</>],
  nghe_chon: ["#3a281b", <><path d="M60 104h280" stroke="#ffb347" strokeWidth="4" />{[120, 280].map((x) => <g key={x} transform={`translate(${x} 62)`}><circle r="38" fill="#1a120c" stroke="#ffb347" strokeWidth="5" />{[0, 120, 240].map((g) => <circle key={g} cy="-20" r="9" fill="#ffb347" transform={`rotate(${g})`} />)}<circle r="6" fill="#ffb347" /></g>)}<path d="M158 62h84" stroke="#ffd27a" strokeWidth="6" /></>],
  mua_chu: ["#a7f3d0", <><path d="M0 104q100-14 200 0t200 0v16H0z" fill="#5b3d1e" />{["#f472b6", "#fbbf24", "#fb7185", "#a78bfa", "#fb923c", "#f472b6", "#fbbf24", "#60a5fa"].map((c, k) => hoa(34 + k * 47, c))}</>],
  xep_cau: ["#fed7aa", <><circle cx="330" cy="34" r="18" fill="#f97316" /><path d="M0 84h400v6H0z" fill="#0ea5e9" /><path d="M0 104h400" stroke="#78350f" strokeWidth="5" /><path d="M96 60h60V44h34v52H96z" fill="#e11d48" /><rect x="160" y="52" width="20" height="16" fill="#fff" />{[200, 252].map((x) => <rect key={x} x={x} y="58" width="46" height="36" rx="4" fill="#ea580c" />)}{[112, 140, 176, 212, 236, 264, 288].map((x) => <circle key={x} cx={x} cy="99" r="7" fill="#1f2937" />)}<g><rect x="318" y="56" width="58" height="20" rx="3" fill="#1e3a8a" /><text x="347" y="71" textAnchor="middle" fontSize="13" fontWeight="800" fill="#fff">NICE</text></g></>],
  san_loi: ["#fde68a", <>{[70, 160, 250].map((x, k) => <g key={x} transform={`translate(${x} ${24 + (k % 2) * 8}) rotate(${k * 5 - 5})`}><rect width="84" height="96" fill="#fffdf5" stroke="#d6d3d1" /><text x="42" y="18" textAnchor="middle" fontSize="11" fontWeight="800" fill="#1f2937">LE LÉON</text><path d="M8 26h68M8 58h30M8 66h30M8 74h30M46 34h30M46 42h30M46 50h30M46 58h30M46 66h30" stroke="#a8a29e" strokeWidth="2.5" /><rect x="8" y="32" width="30" height="20" fill="#fca5a5" /></g>)}</>],
  dung_sai: ["#8b5e45", <><path d="M0 100h400v20H0z" fill="#3b2417" /><g transform="translate(200 20)" stroke="#fcd34d" strokeWidth="5" fill="none"><path d="M0 0v72M-26 78h52M-62 14H62" /><path d="M-62 14l-18 36h36zM62 14L44 50h36z" fill="#fcd34d" strokeWidth="2" /></g></>],
  chep_nhanh: ["#07140d", <><path d="M0 60h60l10-30 16 64 14-50 12 34 10-18h50l12-40 16 74 14-44 12 14h174" fill="none" stroke="#7ef0a8" strokeWidth="3" /><path d="M0 100h400M0 20h400" stroke="#1f5236" /></>],
  noi_mo_khoa: ["#3b0a0a", <><path d="M120 0h160l50 120H70z" fill="#fde68a" opacity=".55" /><path d="M0 0h96q-14 60-40 120H0zM400 0h-96q14 60 40 120h56z" fill="#991b1b" /><path d="M0 104h400v16H0z" fill="#7c4a12" />{[140, 180, 220, 260].map((x, k) => hoa(x, k % 2 ? "#fb7185" : "#fff"))}</>],
  tham_tu: ["#1e293b", <><path d="M0 120V70h50V40h46v50h40V54h54v40h46V30h50v60h44V60h70v60z" fill="#0f172a" /><g transform="translate(200 52)"><circle r="30" fill="#e0f2fe" opacity=".9" stroke="#fbbf24" strokeWidth="7" /><path d="M22 22l30 32" stroke="#fbbf24" strokeWidth="10" strokeLinecap="round" /></g></>],
  do_vui: ["#2a1b66", <><path d="M200 8l10 44h-20zM186 52h28l6 26h-40zM176 78h48l20 42h-20q-24-34-48 0h-20z" fill="#fbbf24" />{[["#1d4ed8", 60], ["#fff", 80], ["#dc2626", 100], ["#1d4ed8", 290], ["#fff", 310], ["#dc2626", 330]].map(([c, x]) => <rect key={x} x={x} y="30" width="20" height="44" fill={c} />)}</>],
  phieu_luu: ["#fdba74", <><circle cx="200" cy="74" r="34" fill="#fde68a" /><path d="M0 120V84h36V66h44v24h30V58h40v32h100V62h38v24h42V54h36v66z" fill="#9a3412" /><path d="M0 108h400v12H0z" fill="#0284c7" /></>],
};
function NenKetQua({ ma }) {
  const [nen, hinh] = CANH[ma] ?? CANH.do_vui;
  return <svg aria-hidden viewBox="0 0 400 120" preserveAspectRatio="xMidYMax slice" className="block h-28 w-full sm:h-32" style={{ background: nen }}>{hinh}</svg>;
}
const SO_DONG = 6;
function CanOnLai({ sai, dungHet, saiHet, tuVung, tenTro }) {
  const [het, setHet] = useState(false);
  const [coTk, setCoTk] = useState(false);
  const [them, setThem] = useState(null);          // null | dang | xong | loi
  useEffect(() => { let con = true; if (tuVung) supabase.auth.getSession().then(({ data }) => { if (con) setCoTk(!!data?.session); }, KHONG); return () => { con = false; }; }, [tuVung]);
  if (!sai.length) return dungHet ? <p className="m-0 mt-6 rounded-2xl bg-ok-soft px-4 py-3 text-sm font-bold text-ok"><Check aria-hidden size={16} className="mr-1.5 inline align-[-3px]" />{tr("Đúng hết, không có gì phải ôn lại.", "Tout est juste, rien à revoir.", "All correct, nothing to review.")}</p> : null;
  const themThe = async () => {
    setThem("dang");
    const co = await docSoTu();
    if (!co) { setThem("loi"); return; }
    const daCo = new Set(co.filter((x) => x.loai === "tu").map((x) => x.tu.trim().toLowerCase()));
    for (const s of sai) if (!daCo.has(s.fr.trim().toLowerCase()) && !(await themTu({ tenBai: tenTro, tu: s.fr, nghia: s.nghia }))) { setThem("loi"); return; }
    setThem("xong");
  };
  return (
    <section aria-label={tr("Cần ôn lại", "À revoir", "To review")} className="mt-6 text-left">
      <h2 className="m-0 text-base font-extrabold text-ink">{tr("Cần ôn lại", "À revoir", "To review")}</h2>
      {saiHet && <p className="m-0 mt-1 text-sm text-soft">{tr("Lần này chưa câu nào đúng. Đọc lại mấy câu dưới đây rồi chơi thêm ván nữa nhé.", "Aucune bonne réponse cette fois. Relisez ces phrases, puis retentez.", "No right answers this time. Read these over, then try again.")}</p>}
      <ul className="m-0 mt-2 list-none p-0">
        {(het ? sai : sai.slice(0, SO_DONG)).map((s) => (
          <li key={s.fr} className="flex items-start gap-3 border-0 border-t border-solid border-line py-2.5">
            {s.nghe === false ? <span className="w-10 shrink-0" /> : (
              <button type="button" onClick={() => (s.url ? phatUrl(s.url) : docCau(s.fr, { bam: true }))} aria-label={tr(`Nghe: ${s.fr}`, `Écouter : ${s.fr}`, `Listen: ${s.fr}`)} className="grid h-10 w-10 shrink-0 cursor-pointer place-items-center rounded-full border-0 bg-primary-soft p-0 text-primary"><Volume2 size={17} /></button>
            )}
            <div className="min-w-0 flex-1">
              <p lang={s.nghe === false ? undefined : "fr"} className="m-0 text-base font-bold text-ink">{s.fr}</p>
              {s.nghia && <p className="m-0 text-sm text-soft">{s.nghia}</p>}
              {s.giai && <p className="m-0 mt-0.5 text-sm text-ink">{s.giai}</p>}
            </div>
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        {!het && sai.length > SO_DONG && <button type="button" onClick={() => setHet(true)} className="min-h-[44px] cursor-pointer border-0 bg-transparent p-0 font-sans text-sm font-bold text-primary underline">{tr("Xem thêm", "Voir plus", "Show more")}</button>}
        {tuVung && coTk && (them === "xong"
          ? <p role="status" className="m-0 text-sm font-bold text-ok"><Check aria-hidden size={15} className="mr-1 inline align-[-2px]" />{tr("Đã có trong thẻ của bạn", "Ajouté à vos cartes", "Added to your cards")}</p>
          : <button type="button" disabled={them === "dang"} onClick={themThe} className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-xl border border-solid border-line bg-surface px-4 font-sans text-sm font-bold text-ink hover:border-primary">{them === "dang" ? <Loader2 size={15} className="mcf-spin" /> : <Plus size={15} />} {tr("Thêm vào thẻ của tôi", "Ajouter à mes cartes", "Add to my cards")}</button>)}
        {them === "loi" && <p role="alert" className="m-0 text-sm font-bold text-danger">{tr("Chưa thêm được, thử lại nhé.", "Échec de l'ajout, réessayez.", "Couldn't add them, try again.")}</p>}
      </div>
    </section>
  );
}
/* Trình tự dưới 1,6 giây; bấm vào đâu cũng hiện hết ngay. Mọi thứ có sẵn trong trang từ đầu (chỉ mờ), nên nút không chờ hoạt ảnh. */
export function ManKetQua({ tc, kq, sai, ghi, tenMuc, khoiDau, nut }) {
  const [b, setB] = useState(giamChuyenDong() ? 3 : 0);
  useEffect(() => { if (b >= 3) return undefined; const h = setTimeout(() => setB(b + 1), [300, 700, 300][b]); return () => clearTimeout(h); }, [b]);
  const diem = useSoChay(b >= 1 ? kq.diem : 0, b >= 3 ? 0 : 650, 0);
  const tot = kq.dung >= kq.tong * 0.6;
  const hien = (tu) => `transition-opacity duration-200 ${b >= tu ? "opacity-100" : "opacity-0"}`;
  return (
    <div onClick={() => setB(3)} className="mt-6 overflow-clip rounded-3xl bg-surface text-center shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
      <NenKetQua ma={tc.ma} />
      <div className="p-6 pt-0">
        <Leon cam={tot ? "tuyet-voi" : "quyet-tam"} size={104} className="mcf-sao-no relative mx-auto -mt-12 block" />
        {kq.khongCham ? <p className="m-0 mt-3 text-xl font-extrabold text-ink">{tr("Diễn xong cả buổi!", "Spectacle terminé !", "What a show!")}<span className="mt-1 block text-sm font-normal text-soft">{tr("Buổi này không chấm điểm nên không ghi kỷ lục.", "Cette séance n'est pas notée et ne compte pas pour le record.", "This run wasn't scored, so no record was saved.")}</span></p> : <>
        <div className="relative mx-auto w-fit">
          <p className="m-0 mt-1 text-sm font-bold text-soft">{tr("Điểm", "Score", "Score")}</p>
          <p className="m-0 text-5xl font-extrabold tabular-nums text-ink"><span className="sr-only">{kq.diem}</span><span aria-hidden>{diem}</span></p>
          {b >= 2 && ghi?.ky_luc_moi && <PhaoGiay nhieu />}
        </div>
        <p className="m-0 mt-1 text-sm text-soft">{tr(`Đúng ${kq.dung}/${kq.tong}`, `${kq.dung}/${kq.tong} correctes`, `${kq.dung}/${kq.tong} correct`)}</p>
        <div className={`mt-3 flex min-h-[40px] flex-wrap items-center justify-center gap-3 text-sm font-bold ${hien(2)}`}>
          {!ghi ? <span className="inline-flex items-center gap-1.5 text-soft"><Loader2 size={14} className="mcf-spin" /> {tr("Đang lưu…", "Enregistrement…", "Saving…")}</span>
            : ghi.loi ? <span className="text-danger">{tr("Không lưu được điểm", "Score non enregistré", "Score not saved")} ({ghi.loi})</span>
              : <>
                {ghi.ky_luc_moi && b >= 2 && <span className="mcf-dong inline-flex -rotate-12 items-center gap-1.5 rounded-md border-4 border-double border-warn px-3 py-0.5 text-base font-black uppercase text-warn"><Trophy aria-hidden size={17} /> {tr("Kỷ lục mới", "Nouveau record", "New record")}</span>}
                {!ghi.ky_luc_moi && ghi.ky_luc_cu > 0 && <span className="rounded-full bg-surface2 px-3 py-1 text-soft">{tr("Kỷ lục của bạn", "Votre record", "Your best")} ({tenMuc}): {ghi.ky_luc_cu}</span>}
                <span className="rounded-full bg-primary-soft px-3 py-1 text-primary">+{ghi.xp} XP</span>
              </>}
        </div>
        </>}
        <div className={hien(3)}>
          {khoiDau}
          <div className="mt-6 flex flex-wrap justify-center gap-3">{nut}</div>
          <CanOnLai sai={sai} dungHet={kq.dung > 0 && kq.dung >= kq.tong} saiHet={kq.dung === 0} tuVung={tc.nhom === "tu"} tenTro={tc.ten} />
        </div>
      </div>
    </div>
  );
}
