import React from "react";
import { motion, MotionConfig } from "framer-motion";
import { tr } from "./i18n.jsx";

/* Thanh chọn trình độ gối lên mép dưới khối đầu trang: dùng chung cho Học từ vựng và Học ngữ pháp
 * (23/12, theo chủ dự án: hai mục phải giống nhau). Vệt màu trượt theo trình độ đang chọn.
 *
 * `ds`: [{ ma, ten, mo, mau, Icon? }]. Có `Icon` thì màn hẹp hiện biểu tượng thay tên (ô « Tất cả »). */
const LO_XO = { type: "spring", stiffness: 380, damping: 26 };

export default function ThanhTrinhDo({ id, ds, chon, onChon, className = "" }) {
  return (
    <MotionConfig reducedMotion="user">
      <div role="tablist" aria-label={tr("Trình độ", "Niveau", "Level")} style={{ gridTemplateColumns: `repeat(${ds.length}, minmax(0, 1fr))` }}
        className={`relative -mt-12 mx-3 grid gap-1 rounded-3xl border border-solid border-line bg-surface p-1.5 shadow-sm sm:mx-8 sm:gap-1.5 ${className}`}>
        {ds.map(({ ma, ten, mo, mau, Icon }) => {
          const dang = chon === ma;
          return (
            <button key={ma ?? "tat-ca"} type="button" role="tab" aria-selected={dang} aria-label={ten} onClick={() => onChon(ma)}
              className={`relative flex min-w-0 cursor-pointer flex-col items-center justify-center rounded-2xl border-0 bg-transparent px-1 py-2.5 font-sans transition-colors sm:px-2 xl:flex-row xl:gap-2.5 ${dang ? "text-white" : "text-ink hover:bg-surface2"}`}>
              {dang && <motion.span layoutId={id} transition={LO_XO} className={`absolute inset-0 rounded-2xl bg-gradient-to-br ${mau} shadow-md`} />}
              {Icon && <Icon size={20} className="relative shrink-0 lg:hidden" />}
              <span className={`relative whitespace-nowrap text-lg font-extrabold leading-none ${Icon ? "hidden lg:inline" : ""}`}>{ten}</span>
              {mo && <span className={`relative hidden text-xs font-semibold xl:inline ${dang ? "text-white/85" : "text-soft"}`}>{mo}</span>}
            </button>
          );
        })}
      </div>
    </MotionConfig>
  );
}
