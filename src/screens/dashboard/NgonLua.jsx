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
const TAN = [[46, 0], [160, 0.35], [70, 0.62], [140, 0.8]].map(([x, tre], k) => ({ x, tre, nhanh: 0.36 + (k % 3) * 0.07, r: 2.4 + (k % 3) * 0.8 }));

export default function NgonLua({ mau, id, so, dong = true, className = "h-full w-full" }) {
  const goc = useRef(null), giot = useRef(null);
  const net = useRef([]), tia = useRef([]), tan = useRef([]), giay = useRef(0), truoc = useRef(0);
  const [bung, setBung] = useState(!dong);
  const thay = useInView(goc);
  const [dau] = useState(() => hinhLua(dong ? 0.001 : 1, null));

  useAnimationFrame((luc) => {
    /* Theo giờ thật (delta của framer-motion bị kẹp ở 40 ms, máy vẽ chậm thì lửa mãi không bùng); dừng lâu thì không nhảy cóc. */
    const qua = Math.min(luc - truoc.current, 250); truoc.current = luc;
    if (!dong || !thay || !net.current[0]) return;
    const s = (giay.current += qua / 1000);
    const g = doLon(s), d = hinhLua(Math.max(g, 0.001), s * 2.5);
    net.current.forEach((e) => e?.setAttribute("d", d[e.dataset.k]));
    giot.current.setAttribute("opacity", Math.max(0, Math.min(1, (g - 0.55) / 0.4)));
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

  /* Mọi đường vẽ lấy dáng số `k` của `hinhLua`; `n` là chỗ trong danh sách được cập nhật mỗi khung hình. */
  const ve = (n, k, them) => <path ref={(e) => { net.current[n] = e; }} data-k={k} d={dau[k]} {...them} />;
  const to = (n, k) => ve(n, k, { fill: `url(#${id}-s${k})`, filter: NHOE_LUA[k] ? `url(#${id}-n${k})` : undefined });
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
        {[1, 2, 3, 4].map((k) => <filter key={k} id={`${id}-n${k}`} {...vung}><feGaussianBlur stdDeviation={NHOE_LUA[k]} /></filter>)}
        <clipPath id={`${id}-c0`}>{ve(0, 0)}</clipPath>
      </defs>
      {ve(1, 0, { fill: mau[1], opacity: 0.7, filter: `url(#${id}-q)` })}
      {to(2, 0)}
      <g clipPath={`url(#${id}-c0)`}>
        {to(3, 3)}
        {ve(4, 0, { fill: "none", stroke: mau[0], strokeWidth: 6, opacity: 0.5, filter: `url(#${id}-n3)` })}
        {ve(6, 1, { fill: "none", stroke: mau[0], strokeWidth: 8, opacity: 0.5, filter: `url(#${id}-n3)` })}
      </g>
      {to(5, 1)}
      {to(7, 2)}
      <g ref={giot} opacity={dong ? 0 : 1}>{to(8, 4)}</g>
      {dong && TIA.map((_, k) => <circle key={k} ref={(e) => { tia.current[k] = e; }} r={k % 2 ? 2.4 : 3.4} fill={mau[k % 2 ? 2 : 3]} opacity="0" />)}
      {dong && TAN.map((_, k) => <circle key={k} ref={(e) => { tan.current[k] = e; }} r="0" fill={mau[k % 2 ? 0 : 3]} opacity="0" />)}
      {so != null && (
        <text x="100" y={LUA_SO_Y} textAnchor="middle" dominantBaseline="central" fill="#ffffff" stroke={mau[4]} strokeWidth="11" strokeLinejoin="round"
          className="font-sans font-extrabold tabular-nums" style={{ fontSize: coSoLua(so), paintOrder: "stroke fill", opacity: bung ? 1 : 0, transform: bung ? "none" : "scale(0.5)", transformOrigin: `100px ${LUA_SO_Y}px`, transition: dong ? "opacity .3s ease-out, transform .45s cubic-bezier(.34,1.56,.64,1)" : "none" }}>{so}</text>
      )}
    </svg>
  );
}

/* Ngọn lửa bé đứng yên cho dòng « đã học hôm nay » của ô Đang theo dõi: cùng dáng với ngọn lớn, ba lớp màu phẳng, không bộ lọc nên rất nhẹ. */
const DANG_NHO = hinhLua(1, null);
export function LuaNho({ mau, className = "" }) {
  return (
    <svg viewBox="8 0 184 240" className={className} aria-hidden="true">
      {[mau[1], mau[3], mau[2]].map((m, k) => <path key={k} d={DANG_NHO[k]} fill={m} />)}
    </svg>
  );
}
