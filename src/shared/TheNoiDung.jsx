import React from "react";
import { ChevronRight } from "lucide-react";

/* Kiểu thẻ chung khu học sinh (22/12, chủ dự án: « thiết kế lại luôn thẻ nội dung từng trang »), lấy từ thẻ
   đề ở Thi thử: nền trắng viền mảnh, ô màu ở góc trên trái, hình chìm ở góc dưới phải, vạch màu dài ra khi
   rê chuột kèm lời mời hành động. `isolate` để hình chìm (-z-10) nằm trên nền thẻ mà dưới chữ. */
export const THE_NEN = "relative isolate rounded-2xl border border-solid border-line bg-surface shadow-sm";
export const THE_BAM = `group ${THE_NEN} transition-all duration-200 ease-out hover:-translate-y-0.5 hover:border-primary/50 hover:shadow-lg active:translate-y-0 motion-reduce:transition-none motion-reduce:hover:translate-y-0`;

/* Hình chìm. `tren`: nằm góc trên phải, cho thẻ có ô nhập ở dưới. Tự cắt theo bo góc của thẻ, nên thẻ
   KHÔNG cần overflow-hidden (menu thả trong thẻ không bị cắt). */
export function HinhChim({ Icon, size = 104, tren = false }) {
  return (
    <span aria-hidden className={`pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit] ${tren ? "" : "-z-10"}`}>
      <Icon size={size} strokeWidth={1.5} className={`absolute -right-5 -rotate-12 text-primary opacity-[0.08] ${tren ? "-top-6" : "-bottom-6"}`} />
    </span>
  );
}

/* Ô màu nhận dạng: chữ nhỏ trên, số hoặc biểu tượng dưới. `mau` là lớp gradient. */
export function OMau({ mau, nhan, Icon, children, className = "h-14 w-14" }) {
  return (
    <span className={`grid shrink-0 place-items-center rounded-2xl bg-gradient-to-br ${mau} text-white shadow-md ${className}`}>
      {Icon ? <Icon size={24} /> : (
        <span className="text-center leading-none">
          {nhan && <span className="block text-[10px] font-extrabold uppercase tracking-[0.1em]">{nhan}</span>}
          <span className="mt-0.5 block text-2xl font-extrabold tabular-nums">{children}</span>
        </span>
      )}
    </span>
  );
}

/* Chân thẻ: vạch màu + lời mời. Đặt trong thẻ có `group`. */
export function ChanThe({ mau, children }) {
  return (
    <span className="mt-auto block pt-4">
      <span aria-hidden className={`block h-1 w-8 rounded-full bg-gradient-to-r transition-all duration-200 group-hover:w-14 motion-reduce:transition-none ${mau}`} />
      <span className="mt-2.5 inline-flex items-center gap-1 text-sm font-extrabold text-primary">{children} <ChevronRight size={15} className="transition-transform group-hover:translate-x-1" /></span>
    </span>
  );
}
