import React, { useEffect, useState } from "react";
import { Crown, Leaf, Star, Zap } from "lucide-react";
import { docDeo, SU_KIEN_DEO } from "./xp.js";
import { tenDanhHieu } from "./tiemQua.js";

/* Khung quanh ảnh đại diện (đổi bằng XP, migration 328). Vẽ bằng viền ngoài nên ảnh không đổi cỡ và hàng không xô;
   mã lạ hoặc chưa đeo thì chỉ là ảnh thường. Kiểu ở base.css, `.mcf-khung-*`. */
const LOP = { FRAME_BERET: "beret", FRAME_LAUREAT: "laureat", FRAME_MAITRE: "maitre", FRAME_LEGENDE: "legende" };
/* Huy hiệu góc ảnh và viên danh hiệu: [hình, nền huy hiệu, màu viên]. */
const HUY = {
  FRAME_BERET: [Star, "bg-blue-700", "bg-blue-600/10 text-blue-700 dark:bg-blue-400/15 dark:text-blue-300"],
  FRAME_LAUREAT: [Leaf, "bg-emerald-700", "bg-emerald-600/10 text-emerald-800 dark:bg-emerald-400/15 dark:text-emerald-300"],
  FRAME_MAITRE: [Crown, "bg-amber-700", "bg-amber-500/15 text-amber-800 dark:bg-amber-400/15 dark:text-amber-300"],
  FRAME_LEGENDE: [Zap, "bg-indigo-600", "bg-indigo-600/10 text-indigo-700 dark:bg-indigo-400/15 dark:text-indigo-300"],
};

/* Danh hiệu tiếng Pháp dạng viên màu. Mã lạ hoặc chưa đeo thì không hiện gì. */
export function VienDanhHieu({ ma, className = "" }) {
  if (!HUY[ma]) return null;
  const [Hinh, , mau] = HUY[ma];
  return (
    <span lang="fr" className={`inline-flex max-w-full items-center gap-1 rounded-full px-2 py-0.5 text-xs font-bold ${mau} ${className}`}>
      <Hinh size={11} fill="currentColor" className="shrink-0" aria-hidden /><span className="truncate">{tenDanhHieu(ma)}</span>
    </span>
  );
}

export default function KhungAvatar({ khung, size, children }) {
  const lop = LOP[khung], [Hinh, nen] = HUY[khung] ?? [], co = Math.max(13, Math.round(size * 0.28));
  return (
    <span className={`relative inline-flex shrink-0 rounded-full ${lop ? `mcf-khung mcf-khung-${lop}` : ""}`}
      style={lop ? { "--khung-day": `${Math.max(3, Math.round(size / 15))}px` } : undefined}>
      {children}
      {Hinh && (
        <span aria-hidden className={`absolute -bottom-0.5 -right-0.5 grid place-items-center rounded-full border-solid border-surface text-white ${nen}`} style={{ width: co, height: co, borderWidth: size > 60 ? 3 : 1 }}>
          <Hinh size={Math.round(co * 0.55)} fill="currentColor" />
        </span>
      )}
    </span>
  );
}

/* Khung và danh hiệu người đang đăng nhập đang đeo: { khung, danhHieu, tong } | null. */
export function useDeo(bat = true) {
  const [deo, setDeo] = useState(null);
  useEffect(() => {
    if (!bat) return undefined;
    let con = true;
    const nap = () => docDeo().then((d) => { if (con && d) setDeo(d); });
    nap();
    window.addEventListener(SU_KIEN_DEO, nap);
    return () => { con = false; window.removeEventListener(SU_KIEN_DEO, nap); };
  }, [bat]);
  return deo;
}
