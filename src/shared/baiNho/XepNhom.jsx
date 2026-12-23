import React, { useMemo, useRef, useState } from "react";
import { Check, Shapes } from "lucide-react";
import { tr } from "../i18n.jsx";
import { phat } from "../amThanh.js";
import { docCau } from "../docCau.jsx";
import { KhungDang, NutTiep, O_BAM, O_NGHI } from "./chung.jsx";
import { MAU_O } from "../TheNoiDung.jsx";
import { khoa, tron } from "./chonDang.js";

/* Dạng 5, xếp vào nhóm: chỉ có khi bảng có cách phân loại (phanTichBang: mạo từ le/la/les, cột có
 * 2 đến 3 giá trị lặp lại, hoặc hai cột tiếng Pháp như quốc gia | quốc tịch). Mỗi thẻ mang `loai`
 * (ô đích) và `the` (chữ trên thẻ). Kéo thẻ thả vào ô (pointer events, không thư viện), hoặc bấm thẻ
 * rồi bấm ô. Đúng thì thẻ vào ô, sai thì rung và tính sai cho từ đó. */
export default function XepNhom({ tu, o, onXong, hoiLai }) {
  const the = useMemo(() => tron(tu), [tu]);
  const [chon, setChon] = useState(null);
  const [vao, setVao] = useState({});         // khoa → ô
  const [rung, setRung] = useState(null);
  const [sai, setSai] = useState([]);
  const [keo, setKeo] = useState(null);       // { k, dx, dy }
  const keoRef = useRef(null);

  const tha = (t, oDich) => {
    setChon(null);
    if (t.loai === oDich) {
      phat("dung");
      setVao((v) => ({ ...v, [khoa(t)]: oDich }));
    } else {
      phat("sai");
      setRung(khoa(t)); setTimeout(() => setRung(null), 450);
      setSai((s) => (s.some((x) => khoa(x) === khoa(t)) ? s : [...s, t]));
    }
  };
  const bamThe = (t) => { docCau(t.the === t.phap ? t.am : t.the); setChon((c) => (c === t ? null : t)); };

  /* Kéo thả: đè quá 6 px mới tính là kéo, không thì là một lần bấm: pointerup gọi bamThe. */
  const xuong = (e, t) => {
    if (e.button !== undefined && e.button !== 0) return;
    keoRef.current = { t, x: e.clientX, y: e.clientY, dang: false };
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };
  const di = (e) => {
    const d = keoRef.current; if (!d) return;
    const dx = e.clientX - d.x, dy = e.clientY - d.y;
    if (!d.dang && Math.hypot(dx, dy) < 6) return;
    d.dang = true;
    setKeo({ k: khoa(d.t), dx, dy });
  };
  const len = (e) => {
    const d = keoRef.current; keoRef.current = null;
    if (!d) return;
    setKeo(null);
    if (!d.dang) { bamThe(d.t); return; }
    const duoi = document.elementsFromPoint(e.clientX, e.clientY).find((el) => el.dataset?.oXep);
    if (duoi) tha(d.t, duoi.dataset.oXep);
  };

  const conLai = the.filter((t) => !vao[khoa(t)]);
  return (
    <KhungDang Icon={Shapes} mau={MAU_O.hong} ten={tr("Xếp vào nhóm", "Classez", "Sort into groups")} hoiLai={hoiLai}
      huongDan={tr("Kéo mỗi thẻ vào đúng ô, hoặc bấm thẻ rồi bấm ô.", "Glissez chaque carte dans la bonne case, ou touchez la carte puis la case.", "Drag each card into its box, or tap the card then the box.")}>
      <div lang="fr" className="flex min-h-[140px] flex-wrap content-center items-center justify-center gap-2.5 rounded-3xl bg-primary-soft p-4">
        {conLai.map((t) => {
          const k = khoa(t);
          const dangKeo = keo?.k === k;
          // Bàn phím (Enter, Space) và trình đọc màn hình bấm bằng sự kiện click có detail 0; bấm chuột,
          // chạm thì đã xử lý ở pointerup nên onClick bỏ qua.
          return (
            <button key={k} type="button" aria-pressed={chon === t}
              onPointerDown={(e) => xuong(e, t)} onPointerMove={di} onPointerUp={len} onPointerCancel={() => { keoRef.current = null; setKeo(null); }}
              onClick={(e) => { if (e.detail === 0) bamThe(t); }}
              style={dangKeo ? { transform: `translate(${keo.dx}px, ${keo.dy}px)`, pointerEvents: "none", zIndex: 10, position: "relative" } : undefined}
              className={O_BAM + " cursor-grab touch-none select-none px-3.5 py-2.5 text-base font-bold transition-[border-color,box-shadow] "
                + (dangKeo ? "border-primary bg-primary-soft text-primary shadow-lg " : chon === t ? "border-primary bg-primary-soft text-primary ring-4 ring-primary/20 " : O_NGHI + " ")
                + (rung === k ? "mcf-rung border-danger" : "")}>
              {t.the}
            </button>
          );
        })}
        {!conLai.length && <span className="flex items-center gap-1.5 px-1 py-1.5 text-sm font-bold text-ok"><Check size={15} strokeWidth={3} /> {tr("Xếp xong!", "Terminé !", "All sorted!")}</span>}
      </div>
      <div className={"mt-4 grid gap-2.5 " + (o.length === 3 ? "sm:grid-cols-3" : "grid-cols-2")}>
        {o.map((ten) => (
          <button key={ten} type="button" data-o-xep={ten} onClick={() => chon && tha(chon, ten)}
            className={"flex min-h-[120px] cursor-pointer flex-col items-stretch gap-1.5 rounded-2xl border-2 border-dashed p-3 text-left font-sans transition-colors "
              + (chon ? "border-primary bg-primary-soft/40" : "border-line bg-surface")}>
            <span className="pointer-events-none mb-1 rounded-full bg-surface2 px-3 py-1 text-center text-sm font-extrabold text-ink">{ten}</span>
            {the.filter((t) => vao[khoa(t)] === ten).map((t) => (
              <span key={khoa(t)} lang="fr" className="mcf-nay pointer-events-none flex items-center gap-1.5 rounded-xl bg-ok-soft px-2.5 py-1.5 text-sm font-bold text-ok">
                <Check size={12} strokeWidth={3} className="shrink-0" />{t.the}
              </span>
            ))}
          </button>
        ))}
      </div>
      {!conLai.length && <NutTiep onClick={() => onXong(sai)} />}
    </KhungDang>
  );
}
