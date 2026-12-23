import React from "react";
import { motion } from "framer-motion";
import { lopLua, LUA_KHUNG, LUA_SO_Y, coSoLua } from "../../shared/anhChuoi.js";

/* Ngọn lửa sticker (23/12), dùng ở màn mừng mốc và ô chuỗi ngày học. Hình lấy từ `lopLua` nên giống hệt ảnh
 * story. Mỗi lớp uốn qua lại giữa ba dáng; viền trắng và thân CÙNG nhịp để viền luôn ôm khít.
 * `so`: số ngày in trong bụng lửa (bỏ trống thì không in). `dong` = false: đứng yên. `id` phải khác nhau
 * giữa các ngọn lửa cùng trang vì chuyển sắc SVG gọi theo id. */
export default function NgonLua({ mau, id, so, dong = true, className = "h-full w-full" }) {
  const { chuyenSac, lop } = lopLua(mau, id);
  return (
    <svg viewBox={LUA_KHUNG.join(" ")} className={`overflow-visible ${className}`} aria-hidden="true">
      <defs>
        {chuyenSac.map((s) => (
          <radialGradient key={s.id} id={s.id} cx={s.cx} cy={s.cy} r={s.r}>
            {s.diem.map(([o, m]) => <stop key={o} offset={o} stopColor={m} />)}
          </radialGradient>
        ))}
      </defs>
      {lop.map((l, k) => {
        const chung = { fill: l.fill, stroke: l.stroke, strokeWidth: l.day, strokeLinejoin: "round", strokeLinecap: "round" };
        const [a, b, c] = l.dang;
        return dong && b
          ? <motion.path key={k} {...chung} initial={{ d: a }} animate={{ d: [a, b, a, c, a] }} transition={{ duration: l.dai, repeat: Infinity, ease: "easeInOut" }} />
          : <path key={k} {...chung} d={a} />;
      })}
      {so != null && (
        <text x="100" y={LUA_SO_Y} textAnchor="middle" dominantBaseline="central" fill="#ffffff" stroke={mau[4]} strokeWidth="13" strokeLinejoin="round"
          className="font-sans font-extrabold tabular-nums" style={{ fontSize: coSoLua(so), paintOrder: "stroke fill" }}>{so}</text>
      )}
    </svg>
  );
}
