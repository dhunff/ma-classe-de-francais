import React from "react";
import { ChanDung } from "../chanDung.jsx";

/* Nhân vật của phiên toà, vẽ bằng SVG để đổi nét mặt và nhúc nhích được. */

/* Nhân chứng: khuôn mặt riêng của từng người (chanDung.jsx); bị bắt lỗi thì mắt tròn, đổ mồ hôi. */
export const NhanChung = ({ ten, loi, size = 64 }) => (
  <ChanDung ten={ten} cam={loi ? "lo" : "thuong"} size={size} className={loi ? "mcf-rung" : "mcf-pt-tho"} />
);

/* Maître Corbeau, luật sư đối phương: con quạ mặc áo choàng luật sư. cam: kieu | tuc | cuoi. */
export const Corbeau = ({ cam = "kieu", size = 72 }) => (
  <svg viewBox="0 0 72 72" width={size} height={size} role="img" aria-label="Maître Corbeau" className={`shrink-0 ${cam === "tuc" ? "mcf-rung" : "mcf-pt-tho"}`}>
    <path d="M12 72c0-20 8-32 24-32s24 12 24 32z" fill="#0f0a14" />
    <path d="M30 42h12l-6 13z" fill="#f8fafc" /><path d="M33 42h6l-1 6h-4z" fill="#f8fafc" stroke="#cbd5e1" strokeWidth=".6" />
    <path className="mcf-pt-canh" d="M14 66c-5-12-2-22 6-27l4 8c-4 5-6 12-5 19z" fill="#1e1b2e" />
    <circle cx="36" cy="26" r="18" fill="#1e1b2e" />
    <path d="M24 10l5 8 3-11 4 10 5-9 1 11z" fill="#1e1b2e" />
    <path d={cam === "cuoi" ? "M46 24l20 3-20 7z" : "M46 22l22 7-22 5z"} fill="#f59e0b" stroke="#92400e" strokeWidth=".8" strokeLinejoin="round" />
    <circle cx="35" cy="23" r="5.5" fill="#fff" />
    <circle cx={cam === "tuc" ? 35 : 37} cy="23" r={cam === "tuc" ? 3.2 : 2.4} fill="#0f0a14" />
    <path d={cam === "tuc" ? "M28 14l13 6" : "M28 17l13 1"} stroke="#f8fafc" strokeWidth="2" strokeLinecap="round" />
    {cam === "tuc" && <path d="M16 24c2 3 3 5 1 6s-3-1-1-6z" fill="#7dd3fc" />}
  </svg>
);

/* Một bồi thẩm. thuan: true nhìn thẳng về bạn và cười, false quay mặt đi, không truyền thì nét mặt bình thường. */
export const BoiThamMat = ({ bt, thuan, size = 44 }) => (
  <svg viewBox="0 0 48 48" width={size} height={size} aria-hidden className="block shrink-0">
    <circle cx="24" cy="24" r="23" fill={bt.mau} />
    <circle cx="24" cy="27" r="13" fill={bt.da} />
    <path d={bt.toc} fill={bt.mauToc} />
    <g className="mcf-pt-quay" style={{ transform: thuan === false ? "translateX(-6px)" : "none" }}>
      {bt.kinh && <g fill="none" stroke="#1d0f17" strokeWidth="1.5"><circle cx="19" cy="26" r="3.6" /><circle cx="29" cy="26" r="3.6" /><path d="M22.6 26h2.8" /></g>}
      <circle cx="19" cy="26" r="1.5" fill="#1d0f17" /><circle cx="29" cy="26" r="1.5" fill="#1d0f17" />
      <path d={thuan ? "M19 32q5 4 10 0" : thuan === false ? "M20 34q4-3 8 0" : "M20 33h8"} fill="none" stroke="#1d0f17" strokeWidth="1.8" strokeLinecap="round" />
    </g>
  </svg>
);

/* Thanh uy tín: mất một nấc thì nấc đó nứt làm đôi. */
export const ThanhUyTin = ({ uy, tong, nhan, moTa }) => (
  <span className="flex items-center gap-2" role="img" aria-label={moTa}>
    <span className="text-xs font-extrabold text-white/85">{nhan}</span>
    <span className="flex gap-1">
      {Array.from({ length: tong }, (_, k) => (k < uy
        ? <span key={k} className="h-3 w-7 rounded-[4px] bg-amber-400" />
        : <span key={k} className="relative h-3 w-7">
            <span className="mcf-pt-nut mcf-pt-nut-trai absolute inset-0 rounded-[4px] bg-[#8a5a63] [clip-path:polygon(0_0,56%_0,42%_38%,60%_62%,46%_100%,0_100%)]" />
            <span className="mcf-pt-nut mcf-pt-nut-phai absolute inset-0 rounded-[4px] bg-[#8a5a63] [clip-path:polygon(56%_0,100%_0,100%_100%,46%_100%,60%_62%,42%_38%)]" />
          </span>))}
    </span>
  </span>
);
