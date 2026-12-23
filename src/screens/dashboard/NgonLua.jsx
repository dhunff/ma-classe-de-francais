import React, { useRef, useState } from "react";
import { useAnimationFrame, useInView } from "framer-motion";
import { hinhLua, sacLua, NHOE_LUA, LUA_KHUNG, LUA_SO_Y, coSoLua } from "../../shared/anhChuoi.js";

/* Ngọn lửa uốn lượn, dùng ở màn mừng mốc và ô chuỗi ngày học; hình lấy từ `hinhLua` nên giống hệt ảnh story.
 * Chuyển động tính theo thời gian (sóng chạy từ gốc lên ngọn), ghi thẳng vào phần tử, React không dựng lại.
 * Lúc hiện ra thì NHÓM LỬA: tia lửa bắn, một đốm nhỏ bén lên, chao xuống rồi bùng thành ngọn (`NHOM`).
 * `so`: số ngày trong bụng lửa, hiện khi lửa đã bùng. `dong` = false: đứng yên, đủ lửa, không nhóm.
 * Ngoài màn hình thì dừng. `id` phải khác nhau giữa các ngọn lửa cùng trang vì chuyển sắc SVG gọi theo id. */
const NHOM = [[0, 0], [0.4, 0], [0.75, 0.3], [1.05, 0.19], [1.6, 1.1], [1.95, 0.96], [2.3, 1]];   // [giây, độ lớn]
export const LUA_BUNG = 1.45;   // giây lửa gần đủ lớn: số, Léon, chữ vào từ đây
const doLon = (s) => {
  const k = NHOM.findIndex(([g]) => g > s);
  if (k < 0) return 1;
  const [a, x] = NHOM[k - 1], [b, y] = NHOM[k], p = (s - a) / (b - a);
  return x + (y - x) * (1 - Math.cos(p * Math.PI)) / 2;
};
const TIA = Array.from({ length: 9 }, (_, k) => ({ goc: Math.PI * (0.12 + 0.76 * (k / 8)), xa: 42 + (k * 29) % 38, tre: 0.08 + (k % 3) * 0.13 }));
const TAN = [[46, 0], [150, 0.35], [98, 0.62], [28, 0.5], [174, 0.8], [126, 0.18]].map(([x, tre], k) => ({ x, tre, nhanh: 0.36 + (k % 3) * 0.07, r: 2.4 + (k % 3) * 0.8 }));

export default function NgonLua({ mau, id, so, dong = true, className = "h-full w-full" }) {
  const goc = useRef(null), quang = useRef(null), vien = useRef(null), cat = useRef(null);
  const lop = useRef([]), tia = useRef([]), tan = useRef([]), giay = useRef(0);
  const [bung, setBung] = useState(!dong);
  const thay = useInView(goc);
  const [dau] = useState(() => hinhLua(dong ? 0.001 : 1, 0));

  useAnimationFrame((_, delta) => {
    if (!dong || !thay || !lop.current[0]) return;
    const s = (giay.current += Math.min(delta, 60) / 1000);
    const g = doLon(s), d = hinhLua(Math.max(g, 0.001), s * 2.5);
    d.forEach((p, k) => lop.current[k].setAttribute("d", p));
    [quang, vien, cat].forEach((r) => r.current.setAttribute("d", d[0]));
    if (!bung && s >= LUA_BUNG) setBung(true);
    TIA.forEach((h, k) => {
      const p = (s - h.tre) / 0.55, el = tia.current[k], con = p > 0 && p < 1;
      el.setAttribute("opacity", con ? 1 - p : 0);
      if (con) { const x = h.xa * Math.sqrt(p); el.setAttribute("cx", 100 + Math.cos(h.goc) * x); el.setAttribute("cy", 230 - Math.sin(h.goc) * x + 34 * p * p); }
    });
    TAN.forEach((h, k) => {
      const el = tan.current[k], v = (s - 1.7) * h.nhanh - h.tre, p = v - Math.floor(v);
      el.setAttribute("opacity", v > 0 ? Math.sin(p * Math.PI) * 0.95 : 0);
      el.setAttribute("cx", h.x + Math.sin(p * 7 + k) * 7); el.setAttribute("cy", 96 - p * 112); el.setAttribute("r", h.r * (1 - p * 0.6));
    });
  });

  const vung = { filterUnits: "userSpaceOnUse", x: -70, y: -70, width: 340, height: 370 };
  return (
    <svg ref={goc} viewBox={LUA_KHUNG.join(" ")} className={`overflow-visible ${className}`} aria-hidden="true">
      <defs>
        {sacLua(mau).map(([y1, y2, chang], k) => (
          <linearGradient key={k} id={`${id}-s${k}`} gradientUnits="userSpaceOnUse" x1="0" y1={y1} x2="0" y2={y2}>
            {chang.map(([o, m, a]) => <stop key={o} offset={o} stopColor={m} stopOpacity={a} />)}
          </linearGradient>
        ))}
        <filter id={`${id}-q`} {...vung}><feGaussianBlur stdDeviation="14" /></filter>
        {[1, 2].map((k) => <filter key={k} id={`${id}-n${k}`} {...vung}><feGaussianBlur stdDeviation={NHOE_LUA[k]} /></filter>)}
        <clipPath id={`${id}-c`}><path ref={cat} d={dau[0]} /></clipPath>
      </defs>
      <path ref={quang} d={dau[0]} fill={mau[1]} opacity="0.75" filter={`url(#${id}-q)`} />
      <path ref={(e) => { lop.current[0] = e; }} d={dau[0]} fill={`url(#${id}-s0)`} />
      <g clipPath={`url(#${id}-c)`}><path ref={vien} d={dau[0]} fill="none" stroke={mau[3]} strokeWidth="7" opacity="0.55" filter={`url(#${id}-n1)`} /></g>
      {[1, 2].map((k) => <path key={k} ref={(e) => { lop.current[k] = e; }} d={dau[k]} fill={`url(#${id}-s${k})`} filter={`url(#${id}-n${k})`} />)}
      {dong && TIA.map((_, k) => <circle key={k} ref={(e) => { tia.current[k] = e; }} r={k % 2 ? 2.4 : 3.4} fill={mau[k % 2 ? 2 : 3]} opacity="0" />)}
      {dong && TAN.map((_, k) => <circle key={k} ref={(e) => { tan.current[k] = e; }} r="0" fill={mau[k % 2 ? 0 : 3]} opacity="0" />)}
      {so != null && (
        <text x="100" y={LUA_SO_Y} textAnchor="middle" dominantBaseline="central" fill="#ffffff" stroke={mau[4]} strokeWidth="11" strokeLinejoin="round"
          className="font-sans font-extrabold tabular-nums" style={{ fontSize: coSoLua(so), paintOrder: "stroke fill", opacity: bung ? 1 : 0, transform: bung ? "none" : "scale(0.5)", transformOrigin: `100px ${LUA_SO_Y}px`, transition: dong ? "opacity .3s ease-out, transform .45s cubic-bezier(.34,1.56,.64,1)" : "none" }}>{so}</text>
      )}
    </svg>
  );
}
