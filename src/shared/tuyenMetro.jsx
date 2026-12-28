import React, { useLayoutEffect, useMemo, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Check, Crown, Lock, Play, Star } from "lucide-react";
import { Leon } from "./leon.jsx";
import { NhanXp } from "./MonQua.jsx";
import { XP_CHOI } from "./tiemQua.js";

/* Bản đồ métro của Lộ trình (23/12, chủ dự án: « làm sao trông cho đặc sắc hơn »).
 * Mỗi chủ đề là một TUYẾN (số + màu), mỗi màn là một TRẠM, thử thách cuối chương là trạm cuối. Paris có đúng 16 tuyến
 * métro, Lộ trình có 16 chủ đề. Bảng trạm tráng men xanh đen và toa tàu là hình tự vẽ, không dùng logo hãng nào.
 *
 * Màu cố định, không đảo sáng tối (như màu thẻ ở shared/mauBo.js): đây là đồ vật, không phải nền giao diện. Màu tuyến lấy
 * từ database (lo_trinh_chu_de.mau), nhiều màu không đủ 4,5:1 với chữ trắng nên chỗ có chữ luôn dùng `dam(mau)`. */
export const MEN = "#17306F";
export const dam = (mau) => `color-mix(in srgb, ${mau} 74%, black)`;
const VANG = "#F59E0B";

/* Số tuyến trong vòng tròn, như bảng chỉ dẫn métro. */
export function SoTuyen({ so, mau, nguoc = false, className = "h-8 w-8 text-sm" }) {
  return (
    <span aria-hidden className={`grid shrink-0 place-items-center rounded-full font-extrabold tabular-nums leading-none ${className}`}
      style={nguoc ? { background: "#FFFFFF", color: dam(mau) } : { background: dam(mau), color: "#FFFFFF" }}>{so}</span>
  );
}

/* Hình học. Màn rộng: tuyến uốn khúc trái sang phải rồi vòng lại; màn hẹp: một đường thẳng đứng, tên trạm bên phải. */
const HANG = 212, DAU = 126, LE = 20, BO = 30, R = 25, R_CUOI = 34;
const HANG_DOC = 98, DAU_DOC = 62, X_DOC = 46;

function tinhHinh(n, rong) {
  const cot = rong < 500 ? 1 : rong < 680 ? 3 : rong < 900 ? 4 : 5;
  if (cot === 1) {
    const diem = Array.from({ length: n }, (_, i) => ({ x: X_DOC, y: DAU_DOC + i * HANG_DOC, huong: 1 }));
    return { doc: true, diem, cao: DAU_DOC + (n - 1) * HANG_DOC + 70, doan: diem.slice(1).map((p) => `L ${p.x} ${p.y}`) };
  }
  const o = (rong - LE * 2) / cot;
  const diem = Array.from({ length: n }, (_, i) => {
    const h = Math.floor(i / cot), k = i % cot, xuoi = h % 2 === 0;
    return { x: LE + o * ((xuoi ? k : cot - 1 - k) + 0.5), y: DAU + h * HANG, huong: xuoi ? 1 : -1 };
  });
  const doan = diem.slice(1).map((p, j) => {
    const a = diem[j];
    if (a.y === p.y) return `L ${p.x} ${p.y}`;
    const m = a.huong > 0 ? rong - LE : LE, b = BO * a.huong;
    return `L ${m - b} ${a.y} Q ${m} ${a.y} ${m} ${a.y + BO} L ${m} ${p.y - BO} Q ${m} ${p.y} ${m - b} ${p.y} L ${p.x} ${p.y}`;
  });
  return { doc: false, o, diem, doan, cao: DAU + Math.floor((n - 1) / cot) * HANG + 124 };
}
const noi = (h, tu, den) => `M ${h.diem[tu].x} ${h.diem[tu].y} ${h.doan.slice(tu, den).join(" ")}`;

/* Toa tàu nhìn ngang, Léon ló đầu trên nóc. */
function ToaTau({ mau, nguoc }) {
  return (
    <span className="relative block h-[86px] w-[104px]">
      <Leon cam="chao" size={54} className="absolute left-[25px] top-0" />
      <svg viewBox="0 0 104 48" width="104" height="48" className="absolute bottom-0 left-0" style={nguoc ? { transform: "scaleX(-1)" } : undefined}>
        <circle cx="24" cy="42" r="5.5" fill="#1B2033" /><circle cx="80" cy="42" r="5.5" fill="#1B2033" />
        <path d="M12 6H72Q98 6 101 32Q102 41 94 41H10Q3 41 3 34V15Q3 6 12 6Z" fill="#FFFFFF" stroke={dam(mau)} strokeWidth="2.5" />
        <path d="M4.3 27H99.6Q101.500 39.700 94 39.700H10Q4.300 39.700 4.300 34Z" fill={dam(mau)} />
        <rect x="11" y="12" width="16" height="11" rx="3" fill="#BFE0FF" /><rect x="32" y="12" width="16" height="11" rx="3" fill="#BFE0FF" /><rect x="53" y="12" width="16" height="11" rx="3" fill="#BFE0FF" />
        <path d="M75 12H78Q89 12 92 23H78Q75 23 75 20Z" fill="#BFE0FF" /><circle cx="95" cy="32" r="2.6" fill="#FFE08A" />
      </svg>
    </span>
  );
}

function Tram({ m, p, mau, doc, rongNhan, laCuoi, i, onMo, nhanKhoa }) {
  const [rung, setRung] = useState(0);
  const khoa = m.trangThai === "khoa", dang = m.trangThai === "hienTai" || m.trangThai === "mo";
  const r = laCuoi ? R_CUOI : R;
  const Hinh = khoa ? Lock : laCuoi ? Crown : dang ? Play : Check;
  const kieu = khoa ? { background: "rgb(var(--mcf-surface-rgb))", borderColor: `color-mix(in srgb, ${mau} 34%, rgb(var(--mcf-surface-rgb)))` }
    : laCuoi ? { background: VANG, borderColor: "#FFFFFF", color: "#1B2033" }
      : dang ? { background: "#FFFFFF", borderColor: dam(mau), color: dam(mau) }
        : { background: dam(mau), borderColor: "#FFFFFF", color: "#FFFFFF" };
  return (
    <li className="mcf-nut-vao absolute" style={{ left: p.x - r, top: p.y - r, animationDelay: `${80 + i * 45}ms` }}>
      <button type="button" key={rung} aria-disabled={khoa} title={khoa ? nhanKhoa : undefined}
        onClick={() => { if (khoa) setRung((v) => v + 1); onMo(m, laCuoi); }}
        className={`group block border-0 bg-transparent p-0 font-sans outline-none ${khoa ? `cursor-not-allowed ${rung ? "mcf-rung" : ""}` : "cursor-pointer"}`}>
        <span className={`relative grid place-items-center border-[5px] border-solid transition-transform duration-200 motion-reduce:transition-none group-focus-visible:ring-4 group-focus-visible:ring-primary/50 ${laCuoi ? "rounded-[1.1rem]" : "rounded-full"} ${khoa ? "text-soft" : "shadow-[0_4px_10px_rgba(27,32,51,0.25)] group-hover:scale-110 group-active:scale-95"}`}
          style={{ width: r * 2, height: r * 2, ...kieu, "--vong": `color-mix(in srgb, ${mau} 55%, transparent)` }}>
          {m.trangThai === "hienTai" && <span aria-hidden className={`mcf-vong-sang pointer-events-none absolute -inset-1 ${laCuoi ? "rounded-[1.1rem]" : "rounded-full"}`} />}
          <Hinh size={laCuoi ? 28 : khoa ? 17 : 20} strokeWidth={khoa ? 2.4 : 3} fill={dang && !laCuoi ? "currentColor" : "none"} />
        </span>
        {/* Bảng tên trạm: men xanh đen khi đã tới, để trống màu khi còn khoá. */}
        <span className={`absolute flex flex-col ${doc ? "top-1/2 -translate-y-1/2 items-start text-left" : "left-1/2 -translate-x-1/2 items-center text-center"}`}
          style={doc ? { left: r * 2 + 14, width: rongNhan } : { top: r * 2 + 9, width: rongNhan }}>
          <span className={`max-w-full rounded-[5px] px-2.5 py-1 text-[13px] font-bold leading-tight ${khoa ? "bg-surface text-soft" : "text-white shadow-[inset_0_0_0_1.5px_rgba(255,255,255,0.55)]"}`}
            style={khoa ? undefined : { background: MEN }}>
            <span className="line-clamp-2 break-words">{m.tieuDe}</span>
          </span>
          {!(m.sao > 0) && (dang || laCuoi) && <NhanXp className="mt-1.5 shadow-sm">+{laCuoi ? XP_CHOI.tramCuoi : XP_CHOI.tram} XP</NhanXp>}
          {!khoa && (
            <span role="img" aria-label={`${m.sao}/3`} className="mt-1.5 flex gap-0.5">
              {[1, 2, 3].map((k) => <Star key={k} size={15} className={k <= m.sao ? "text-warn" : "text-soft/50"} fill={k <= m.sao ? "currentColor" : "none"} />)}
            </span>
          )}
        </span>
      </button>
    </li>
  );
}

export default function BanDoTuyen({ man, trum, mau, mauKhac = [], onMo, nhan }) {
  const o = useRef(null);
  const [rong, setRong] = useState(0);
  useLayoutEffect(() => {
    const do_ = () => setRong(Math.round(o.current?.clientWidth ?? 0));
    do_();
    const ro = new ResizeObserver(do_);
    ro.observe(o.current);
    return () => ro.disconnect();
  }, []);
  const it = useReducedMotion();
  const tram = [...man, trum];
  const h = useMemo(() => (rong ? tinhHinh(tram.length, rong) : null), [rong, tram.length]);
  const qua = tram.filter((m) => m.sao > 0).length;
  const dang = tram.findIndex((m) => m.trangThai === "hienTai");
  const toi = dang >= 0 ? dang : qua > 0 ? tram.length - 1 : 0;   // đoạn đã tô tới đây
  const p = h?.diem[toi];
  const len = R + 1;
  /* Tàu chạy từ trạm trước tới trạm đang học, đúng theo đường ray (kể cả khúc cua). */
  const ray = h && !h.doc && dang >= 0
    ? (toi === 0 ? `M ${LE} ${p.y} L ${p.x} ${p.y}` : noi(h, toi - 1, toi)) : null;

  return (
    <div ref={o} className="relative overflow-hidden rounded-[1.75rem] border border-solid border-line bg-surface shadow-sm" style={{ minHeight: 320 }}>
      {/* Mạng lưới các tuyến khác và sông Seine, chìm hẳn xuống nền. */}
      <svg aria-hidden viewBox="0 0 900 640" preserveAspectRatio="xMidYMid slice" className="pointer-events-none absolute inset-0 h-full w-full" fill="none" strokeLinejoin="round">
        <path d="M-40 470C140 500 190 300 380 300S640 470 780 420S900 250 960 250" stroke="#60A5FA" strokeOpacity=".13" strokeWidth="58" />
        {["M-20 90H200L330 220V660", "M920 110H690L520 280H300L120 460V660", "M-20 590H260L470 380H920", "M600 -20V170L760 330V660"].map((d, i) => (
          <path key={d} d={d} stroke={mauKhac[i] ?? mau} strokeOpacity=".09" strokeWidth="8" />
        ))}
      </svg>
      {h && (
        <div className="relative" style={{ height: h.cao }}>
          <svg aria-hidden width={rong} height={h.cao} className="absolute inset-0" fill="none" strokeLinecap="round" strokeLinejoin="round">
            <path d={noi(h, 0, tram.length - 1)} strokeWidth="14" stroke={`color-mix(in srgb, ${mau} 34%, rgb(var(--mcf-surface-rgb)))`} />
            {toi > 0 && <path d={noi(h, 0, toi)} strokeWidth="14" stroke={mau} pathLength="1" className="mcf-ve-duong" />}
          </svg>
          <ol className="m-0 list-none p-0">
            {tram.map((m, i) => (
              <Tram key={m.maMan} m={m} p={h.diem[i]} i={i} mau={mau} doc={h.doc} laCuoi={i === tram.length - 1} onMo={onMo}
                rongNhan={h.doc ? rong - X_DOC - (i === tram.length - 1 ? R_CUOI : R) - 14 - (i === dang ? 84 : 16) : h.o - 40} nhanKhoa={i === tram.length - 1 ? nhan.khoaCuoi : nhan.khoa} />
            ))}
          </ol>
          {ray && (
            <motion.span key={ray} aria-hidden className="pointer-events-none absolute left-0 top-0 block"
              initial={it ? false : { offsetDistance: "0%" }} animate={{ offsetDistance: "100%" }} transition={{ duration: 1.3, delay: 0.5, ease: [0.3, 0, 0.2, 1] }}
              style={{ offsetPath: `path("${ray}")`, offsetRotate: "0deg", offsetAnchor: `50% calc(100% + ${tram.length - 1 === toi ? R_CUOI + 1 : len}px)` }}>
              <ToaTau mau={mau} nguoc={p.huong < 0} />
            </motion.span>
          )}
          {h.doc && dang >= 0 && <span aria-hidden className="pointer-events-none absolute right-3" style={{ top: p.y - 34 }}><Leon cam="chao" size={66} className="mcf-leon-bay" /></span>}
        </div>
      )}
    </div>
  );
}
