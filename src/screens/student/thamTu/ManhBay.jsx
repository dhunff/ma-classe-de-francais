import React, { useEffect, useLayoutEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { giamChuyenDong } from "../khungTroChoi.jsx";

/* Mảnh giấy ghi manh mối vừa tìm được, bay từ câu hỏi về sổ. Chỉ để nhìn: manh mối đã vào sổ
 * từ trước, trình duyệt có đứng hình thì ván vẫn đi tiếp. */
const DAI = 700;
export default function ManhBay({ chu, onXong }) {
  const giay = useRef(null), xong = useRef(onXong);
  xong.current = onXong;
  useLayoutEffect(() => {
    const el = giay.current, tu = document.querySelector("[data-tt-hoi]"), den = document.querySelector("[data-tt-so]");
    if (!el || !tu || !den || giamChuyenDong() || !el.animate) return;
    const a = tu.getBoundingClientRect(), b = den.getBoundingClientRect(), g = el.getBoundingClientRect();
    const x = a.left + (a.width - g.width) / 2, y = a.top;
    /* Sổ nằm dưới mép màn hình thì bay tới mép là đủ. */
    const dx = b.left + 24 - x, dy = Math.min(b.top, window.innerHeight - 20) - y;
    el.style.left = `${x}px`; el.style.top = `${y}px`;
    el.animate([
      { transform: "translate(0,0) rotate(-3deg) scale(.8)", opacity: 0 },
      { transform: "translate(0,-26px) rotate(2deg) scale(1)", opacity: 1, offset: 0.35 },
      { transform: `translate(${dx}px,${dy}px) rotate(-14deg) scale(.3)`, opacity: 0.2 },
    ], { duration: DAI, easing: "cubic-bezier(.45,0,.3,1)", fill: "both" });
  }, []);
  useEffect(() => { const h = setTimeout(() => xong.current(), DAI + 60); return () => clearTimeout(h); }, []);
  return createPortal(<span ref={giay} aria-hidden className="pointer-events-none fixed z-[70] block w-52 bg-[#fef9c3] px-3 py-2 text-xs font-bold leading-snug text-[#1f2937] opacity-0 shadow-lg">{chu}</span>, document.body);
}
