import React, { createContext, useContext, useEffect, useRef, useState } from "react";
import { Volume2, VolumeX, Type, Columns2, FileText, Underline, Eraser, Minus, Plus } from "lucide-react";
import { tr } from "../../shared/i18n.jsx";
import { amThanhBat, datAmThanh } from "../../shared/amThanh.js";

/* Bộ công cụ phòng thi thử (22/12, Phần 3, theo chủ dự án): tuỳ chỉnh tờ đề (cỡ chữ, phông,
 * tông giấy, bố cục một cột / chia đôi), âm lượng băng Nghe, bút đánh dấu nhiều màu.
 *
 * Tuỳ chỉnh nhớ ở localStorage `mcf-thi-tuy-chinh` (máy này), không gửi lên máy chủ.
 * Màu bút, màu giấy viết thẳng (không qua token) vì tờ đề là « giấy in » có màu cố định,
 * cùng ngoại lệ với .de-giay trong base.css. */

const KHOA = "mcf-thi-tuy-chinh";
export const MAC_DINH = { co: 16, font: "roboto", vietTay: false, giay: "trang", boCuc: "chia", chia: 50, amLuong: 100 };
export const CO_MIN = 15, CO_MAX = 22, CO_GOC = 15.5;

const docCfg = () => {
  try { return { ...MAC_DINH, ...JSON.parse(localStorage.getItem(KHOA) || "{}") }; } catch { return { ...MAC_DINH }; }
};

export function useTuyChinhThi() {
  const [cfg, setCfgState] = useState(docCfg);
  const setCfg = (thay) => setCfgState((p) => {
    const moi = { ...p, ...(typeof thay === "function" ? thay(p) : thay) };
    try { localStorage.setItem(KHOA, JSON.stringify(moi)); } catch { /* bộ nhớ bị chặn: vẫn dùng trong phiên */ }
    return moi;
  });
  /* Phông ngoài bộ mặc định chỉ tải khi có người chọn (không làm nặng mọi trang). Phông có chân cũ của thiết kế cũ bị
     check:design cấm, nên dùng Merriweather. */
  useEffect(() => { if (cfg.font === "serif") taiPhong("Merriweather:ital,wght@0,400;0,700;1,400"); }, [cfg.font]);
  useEffect(() => { if (cfg.vietTay) taiPhong("Kalam:wght@400;700"); }, [cfg.vietTay]);
  return [cfg, setCfg];
}

const daTai = new Set();
function taiPhong(ho) {
  if (daTai.has(ho) || typeof document === "undefined") return;
  daTai.add(ho);
  const l = document.createElement("link");
  l.rel = "stylesheet";
  l.href = `https://fonts.googleapis.com/css2?family=${ho}&display=swap`;
  document.head.appendChild(l);
}

export const PHONG = {
  roboto: '"Roboto Condensed", "Arial Narrow", Arial, sans-serif',
  jakarta: '"Plus Jakarta Sans", -apple-system, "Segoe UI", sans-serif',
  serif: 'Merriweather, Georgia, serif',
};

/* Thuộc tính đặt lên .de-ban: base.css đọc data-giay, data-viet-tay và các biến. */
export const thuocTinhBan = (cfg) => ({
  "data-giay": cfg.giay,
  "data-viet-tay": cfg.vietTay ? "1" : undefined,
  style: { "--de-phong": PHONG[cfg.font] ?? PHONG.roboto, "--de-zoom": String(cfg.co / CO_GOC) },
});

export function useManRong(px = 1024) {
  const q = `(min-width: ${px}px)`;
  const [rong, setRong] = useState(() => typeof window !== "undefined" && window.matchMedia?.(q).matches);
  useEffect(() => {
    const m = window.matchMedia?.(q);
    if (!m) return undefined;
    const f = () => setRong(m.matches);
    m.addEventListener("change", f);
    return () => m.removeEventListener("change", f);
  }, [q]);
  return rong;
}

/* ── Bút đánh dấu: một công cụ đang chọn cho mọi văn bản tô được trong phần thi ── */
export const MAU_BUT = () => [
  { ma: "vang", ten: tr("Vàng", "Jaune", "Yellow"), mau: "#fde047", phim: "1" },
  { ma: "xanh", ten: tr("Xanh biển", "Bleu", "Blue"), mau: "#7dd3fc", phim: "2" },
  { ma: "hong", ten: tr("Hồng", "Rose", "Pink"), mau: "#f9a8d4", phim: "3" },
  { ma: "la", ten: tr("Xanh lá", "Vert", "Green"), mau: "#86efac", phim: "4" },
];
/* Ngữ cảnh phòng thi: bút đang chọn + âm lượng băng nghe, cho VanBanToSang và AudioGioiHan. */
export const PhongCtx = createContext(null);
export const usePhong = () => useContext(PhongCtx);

/* Văn bản tô được tự đăng ký vào đây, để phím tắt 1 2 3 4 U X áp vào đúng vùng đang bôi đen. */
export const VUNG_TO = new Set();

export function ThanhBut({ but, setBut, gon = false }) {
  const nut = (chon) => `grid h-8 w-8 shrink-0 cursor-pointer place-items-center rounded-full border-0 p-0 transition ${chon ? "ring-2 ring-ink ring-offset-1 ring-offset-surface" : "hover:scale-110"}`;
  return (
    <div role="toolbar" aria-label={tr("Bút đánh dấu", "Surligneurs", "Highlighters")} className={`flex items-center gap-1 ${gon ? "" : "rounded-full bg-surface2 px-1.5 py-1"}`}>
      {MAU_BUT().map((m) => (
        <button key={m.ma} type="button" onClick={() => setBut(but === m.ma ? null : m.ma)} aria-pressed={but === m.ma}
          title={`${m.ten} (${m.phim})`} aria-label={`${tr("Bút", "Surligneur", "Highlighter")} ${m.ten}`} className={nut(but === m.ma)}>
          <span aria-hidden className="h-5 w-5 rounded-full border border-solid border-black/15" style={{ background: m.mau }} />
        </button>
      ))}
      <button type="button" onClick={() => setBut(but === "gach" ? null : "gach")} aria-pressed={but === "gach"}
        title={tr("Gạch chân (U)", "Souligner (U)", "Underline (U)")} aria-label={tr("Gạch chân", "Souligner", "Underline")}
        className={`${nut(but === "gach")} bg-surface text-ink`}><Underline size={15} /></button>
      <button type="button" onClick={() => setBut(but === "xoa" ? null : "xoa")} aria-pressed={but === "xoa"}
        title={tr("Xoá dấu (X)", "Effacer (X)", "Erase (X)")} aria-label={tr("Xoá dấu", "Effacer", "Erase")}
        className={`${nut(but === "xoa")} bg-surface text-ink`}><Eraser size={15} /></button>
    </div>
  );
}

/* Popover đóng khi bấm ra ngoài hoặc Esc. */
function usePopover() {
  const [mo, setMo] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    if (!mo) return undefined;
    const ngoai = (e) => { if (ref.current && !ref.current.contains(e.target)) setMo(false); };
    const esc = (e) => { if (e.key === "Escape") setMo(false); };
    document.addEventListener("pointerdown", ngoai);
    document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("pointerdown", ngoai); document.removeEventListener("keydown", esc); };
  }, [mo]);
  return { mo, setMo, ref };
}
const NUT_TRON = "grid h-9 w-9 shrink-0 cursor-pointer place-items-center rounded-full border-0 bg-surface2 text-ink transition hover:bg-line";
const KHUNG_POP = "mcf-rise absolute right-0 top-11 z-40 w-[min(88vw,300px)] rounded-2xl border border-solid border-line bg-surface p-4 text-left text-ink shadow-xl";

export function PopoverAmLuong({ cfg, setCfg, coBang }) {
  const { mo, setMo, ref } = usePopover();
  const [bao, setBao] = useState(amThanhBat);
  const im = coBang ? cfg.amLuong === 0 : !bao;
  return (
    <div ref={ref} className="relative">
      <button type="button" onClick={() => setMo((x) => !x)} aria-expanded={mo} aria-label={tr("Âm lượng", "Volume", "Volume")} className={NUT_TRON}>
        {im ? <VolumeX size={17} /> : <Volume2 size={17} />}
      </button>
      {mo && (
        <div className={KHUNG_POP} role="dialog" aria-label={tr("Âm lượng", "Volume", "Volume")}>
          {coBang && (
            <label className="block">
              <span className="flex items-center justify-between text-sm font-bold">{tr("Băng nghe", "Enregistrement", "Recording")} <span className="tabular-nums text-soft">{cfg.amLuong}%</span></span>
              <input type="range" min={0} max={100} step={5} value={cfg.amLuong} onChange={(e) => setCfg({ amLuong: Number(e.target.value) })}
                className="mt-2 w-full accent-primary" aria-label={tr("Âm lượng băng nghe", "Volume de l'enregistrement", "Recording volume")} />
            </label>
          )}
          <label className={`flex cursor-pointer items-center justify-between gap-3 text-sm font-bold ${coBang ? "mt-4 border-0 border-t border-solid border-line pt-3" : ""}`}>
            {tr("Âm báo của phòng thi", "Signaux sonores", "Exam sound cues")}
            <input type="checkbox" checked={bao} onChange={(e) => { datAmThanh(e.target.checked); setBao(e.target.checked); }} className="h-4 w-4 accent-primary" />
          </label>
          <p className="m-0 mt-1 text-xs text-soft">{tr("Tiếng nhắc khi còn 5 phút, 1 phút, hết giờ.", "Rappels à 5 min, 1 min et à la fin.", "Cues at 5 min, 1 min and time up.")}</p>
        </div>
      )}
    </div>
  );
}

export function PopoverAa({ cfg, setCfg, coViet, but, setBut, coBut }) {
  const { mo, setMo, ref } = usePopover();
  const chip = (chon) => `cursor-pointer rounded-xl border border-solid px-2.5 py-1.5 text-left font-sans text-xs font-bold transition ${chon ? "border-primary bg-primary-soft text-primary" : "border-line bg-surface text-ink hover:border-primary/50"}`;
  const GIAY = [
    { ma: "trang", ten: tr("Trắng chuẩn phòng thi", "Blanc examen", "Exam white"), mau: "#ffffff" },
    { ma: "sepia", ten: tr("Kem Sepia dịu mắt", "Sépia doux", "Soft sepia"), mau: "#f3e9d2" },
    { ma: "toi", ten: tr("Tối chống lóa", "Sombre anti-reflet", "Dark anti-glare"), mau: "#1f1f22" },
  ];
  return (
    <div ref={ref} className="relative">
      <button type="button" onClick={() => setMo((x) => !x)} aria-expanded={mo} aria-label={tr("Tuỳ chỉnh tờ đề", "Personnaliser la copie", "Customize the paper")} className={`${NUT_TRON} font-sans text-sm font-extrabold`}>
        <Type size={17} />
      </button>
      {mo && (
        <div className={KHUNG_POP} role="dialog" aria-label={tr("Tuỳ chỉnh tờ đề", "Personnaliser la copie", "Customize the paper")}>
          <p className="m-0 text-sm font-bold">{tr("Cỡ chữ", "Taille du texte", "Text size")}</p>
          <div className="mt-2 flex items-center gap-2">
            <button type="button" onClick={() => setCfg((p) => ({ co: Math.max(CO_MIN, p.co - 1) }))} disabled={cfg.co <= CO_MIN} aria-label="A-"
              className={`${NUT_TRON} disabled:opacity-40`}><Minus size={15} /></button>
            <span className="flex-1 text-center text-sm font-extrabold tabular-nums">{cfg.co}px</span>
            <button type="button" onClick={() => setCfg((p) => ({ co: Math.min(CO_MAX, p.co + 1) }))} disabled={cfg.co >= CO_MAX} aria-label="A+"
              className={`${NUT_TRON} disabled:opacity-40`}><Plus size={15} /></button>
          </div>
          <p className="m-0 mt-4 text-sm font-bold">{tr("Phông chữ của đề", "Police du sujet", "Exam font")}</p>
          <div className="mt-2 grid gap-1.5">
            {[["roboto", "Roboto Condensed", tr("chuẩn đề thi Pháp", "comme le sujet officiel", "like the official paper")],
              ["jakarta", "Plus Jakarta Sans", tr("hiện đại", "moderne", "modern")],
              ["serif", "Merriweather", tr("có chân, dễ đọc bài dài", "à empattements, textes longs", "serif, for long texts")]].map(([ma, ten, phu]) => (
              <button key={ma} type="button" onClick={() => setCfg({ font: ma })} aria-pressed={cfg.font === ma} className={chip(cfg.font === ma)}>
                <span style={{ fontFamily: PHONG[ma] }} className="text-[13px]">{ten}</span> <span className="font-normal text-soft">· {phu}</span>
              </button>
            ))}
          </div>
          {coViet && (
            <label className="mt-3 flex cursor-pointer items-center justify-between gap-3 text-xs font-bold">
              <span>{tr("Ô viết bài: chữ viết tay", "Zone d'écriture : manuscrite", "Writing box: handwriting")} <span className="font-normal text-soft" style={{ fontFamily: "Kalam, cursive" }}>Bonjour à tous</span></span>
              <input type="checkbox" checked={cfg.vietTay} onChange={(e) => setCfg({ vietTay: e.target.checked })} className="h-4 w-4 accent-primary" />
            </label>
          )}
          <p className="m-0 mt-4 text-sm font-bold">{tr("Tông màu mặt giấy", "Teinte du papier", "Paper tone")}</p>
          <div className="mt-2 grid gap-1.5">
            {GIAY.map((g) => (
              <button key={g.ma} type="button" onClick={() => setCfg({ giay: g.ma })} aria-pressed={cfg.giay === g.ma} className={`${chip(cfg.giay === g.ma)} flex items-center gap-2`}>
                <span aria-hidden className="h-4 w-4 shrink-0 rounded-full border border-solid border-black/20" style={{ background: g.mau }} /> {g.ten}
              </button>
            ))}
          </div>
          {coBut && (
            <div className="mt-4 md:hidden">
              <p className="m-0 mb-2 text-sm font-bold">{tr("Bút đánh dấu", "Surligneurs", "Highlighters")}</p>
              <ThanhBut but={but} setBut={setBut} gon />
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export function NutBoCuc({ chia, onDoi }) {
  return (
    <button type="button" onClick={onDoi} aria-pressed={chia}
      title={chia ? tr("Đang chia đôi màn hình: bấm để về 1 cột giấy", "Écran partagé : revenir à une colonne", "Split view: back to one column") : tr("1 cột giấy: bấm để chia đôi màn hình", "Une colonne : partager l'écran", "One column: split the screen")}
      aria-label={chia ? tr("Về 1 cột giấy", "Une colonne", "One column") : tr("Chia đôi màn hình", "Écran partagé", "Split screen")}
      className={NUT_TRON}>
      {chia ? <FileText size={17} /> : <Columns2 size={17} />}
    </button>
  );
}

/* Vách ngăn kéo giãn giữa hai cột (30 % đến 70 %). Kéo bằng chuột / chạm, hoặc phím ← →. */
export function VachKeo({ giaTri, onDoi, khungRef }) {
  const keo = useRef(false);
  const tinh = (x) => {
    const r = khungRef.current?.getBoundingClientRect();
    if (!r) return giaTri;
    return Math.round(Math.min(70, Math.max(30, ((x - r.left) / r.width) * 100)));
  };
  return (
    <div role="separator" aria-orientation="vertical" aria-valuemin={30} aria-valuemax={70} aria-valuenow={giaTri} tabIndex={0}
      aria-label={tr("Kéo để đổi độ rộng hai cột", "Glisser pour redimensionner", "Drag to resize")}
      onPointerDown={(e) => { keo.current = true; e.currentTarget.setPointerCapture(e.pointerId); }}
      onPointerMove={(e) => { if (keo.current) onDoi(tinh(e.clientX), false); }}
      onPointerUp={(e) => { if (!keo.current) return; keo.current = false; onDoi(tinh(e.clientX), true); }}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") { e.preventDefault(); onDoi(Math.max(30, giaTri - 2), true); }
        if (e.key === "ArrowRight") { e.preventDefault(); onDoi(Math.min(70, giaTri + 2), true); }
      }}
      className="group relative z-10 mx-1 flex w-3 shrink-0 cursor-col-resize touch-none items-center justify-center outline-none">
      <span aria-hidden className="h-full w-px bg-black/15 transition-colors group-hover:bg-primary group-focus-visible:bg-primary" />
      <span aria-hidden className="absolute grid h-10 w-3 place-items-center rounded-full border border-solid border-black/20 bg-white shadow transition group-hover:border-primary group-focus-visible:border-primary">
        <span className="h-4 w-px bg-black/30" />
      </span>
    </div>
  );
}
