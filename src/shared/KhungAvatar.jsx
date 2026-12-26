import React, { useEffect, useState } from "react";
import { docDeo, SU_KIEN_DEO } from "./xp.js";

/* Khung quanh ảnh đại diện (đổi bằng XP, migration 328). Vẽ bằng viền ngoài nên ảnh không đổi cỡ và hàng không xô;
   mã lạ hoặc chưa đeo thì chỉ là ảnh thường. Kiểu ở base.css, `.mcf-khung-*`. */
const LOP = { FRAME_BERET: "beret", FRAME_LAUREAT: "laureat", FRAME_MAITRE: "maitre", FRAME_LEGENDE: "legende" };

export default function KhungAvatar({ khung, size, children }) {
  const lop = LOP[khung];
  return (
    <span className={`relative inline-flex shrink-0 rounded-full ${lop ? `mcf-khung mcf-khung-${lop}` : ""}`}
      style={lop ? { "--khung-day": `${Math.max(2, Math.round(size / 18))}px` } : undefined}>
      {children}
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
