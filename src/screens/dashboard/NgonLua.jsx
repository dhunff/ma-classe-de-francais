import React from "react";
import { motion } from "framer-motion";
import { lopLua, LUA_KHUNG, LUA_SO_Y, coSoLua } from "../../shared/anhChuoi.js";

/* Ngọn lửa ba lớp mềm, dùng ở màn mừng mốc và ô chuỗi ngày học; hình lấy từ `lopLua` nên giống hệt ảnh story.
 * KHÔNG viền trắng (chủ dự án, 23/12). Mỗi lớp uốn qua lại giữa ba dáng theo nhịp lẻ nhau nên không trùng pha, cả
 * khối « thở » rất nhẹ. `so`: số ngày in trong bụng lửa (bỏ trống thì không in). `dong` = false: đứng yên.
 * `id` phải khác nhau giữa các ngọn lửa cùng trang vì chuyển sắc SVG gọi theo id. */
export default function NgonLua({ mau, id, so, dong = true, className = "h-full w-full" }) {
  const { chuyenSac, lop } = lopLua(mau, id);
  return (
    <svg viewBox={LUA_KHUNG.join(" ")} className={`overflow-visible ${className}`} aria-hidden="true">
      <defs>
        {chuyenSac.map(({ id: ma, loai: Loai, hinh, diem }) => (
          <Loai key={ma} id={ma} {...hinh}>
            {diem.map(([o, m, d]) => <stop key={o} offset={o} stopColor={m} stopOpacity={d} />)}
          </Loai>
        ))}
        <filter id={`${id}-sang`} x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur in="SourceGraphic" stdDeviation="11" result="quang" />
          <feGaussianBlur in="SourceGraphic" stdDeviation="0.6" result="mem" />
          <feMerge><feMergeNode in="quang" /><feMergeNode in="mem" /></feMerge>
        </filter>
        <filter id={`${id}-mem`} x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="1" /></filter>
      </defs>
      <motion.g style={{ transformOrigin: "100px 236px" }} animate={dong ? { scaleY: [1, 1.035, 1], scaleX: [1, 0.985, 1] } : undefined}
        transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut" }}>
        {lop.map((l, k) => {
          const [a, b, c] = l.dang;
          return (
            <g key={k} filter={`url(#${id}-${l.quang ? "sang" : "mem"})`}>
              {dong
                ? <motion.path fill={l.fill} initial={{ d: a }} animate={{ d: [a, b, a, c, a] }} transition={{ duration: l.dai, delay: l.tre, repeat: Infinity, ease: "easeInOut" }} />
                : <path fill={l.fill} d={a} />}
            </g>
          );
        })}
      </motion.g>
      {so != null && (
        <text x="100" y={LUA_SO_Y} textAnchor="middle" dominantBaseline="central" fill="#ffffff" stroke={mau[4]} strokeWidth="12" strokeLinejoin="round"
          className="font-sans font-extrabold tabular-nums" style={{ fontSize: coSoLua(so), paintOrder: "stroke fill" }}>{so}</text>
      )}
    </svg>
  );
}
