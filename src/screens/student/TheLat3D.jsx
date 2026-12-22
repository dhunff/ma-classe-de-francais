import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { RotateCw, Volume2 } from "lucide-react";
import { tr } from "../../shared/i18n.jsx";
import { MAU_BO, MUC_BO } from "../../shared/mauBo.js";
import { HinhIcons8 } from "./hinhTuVung.jsx";

/* Thẻ lật 3D + hiệu ứng chồng thẻ. Làm lại lần hai 23/12: tấm thẻ mang MÀU của bộ (mặt trước đậm, mặt sau nhạt),
 * chữ ở giữa, hình của bộ nằm ở góc như lá bài. Bản 22/12 dùng bg-surface nên ở bản tối là một tấm đen trống.
 * Màu thẻ là màu nhận dạng, KHÔNG đảo theo sáng tối (cùng ngoại lệ với mauBo.js): chữ luôn là MUC_BO.
 *
 * ══ LẬT 3D HOẠT ĐỘNG THẾ NÀO ══
 *
 * Bốn mảnh, thiếu một mảnh là hỏng theo một kiểu khác nhau (check:css canh cả bốn lớp):
 *
 * 1. `perspective` đặt ở thẻ CHA. Thiếu thì phép quay chiếu song song, chữ chỉ bẹp dần rồi nở ra.
 * 2. `transform-style: preserve-3d` ở lớp QUAY. Thiếu thì mặt sau không bao giờ ngửa ra.
 * 3. `backface-visibility: hidden` ở CẢ HAI mặt: thiếu thì giữa cú lật đọc được chữ ngược.
 * 4. Mặt sau quay sẵn `rotateY(180deg)`, nên khi cả khối quay 180° thì nó về đúng 0°.
 *
 * CHỒNG THẺ phía sau do LuyenBoThe vẽ (đứng yên khi tấm trên cùng bay đi), theo số thẻ CÒN LẠI thật.
 *
 * Nút nghe là anh em của nút lật chứ không nằm trong: nút lồng trong nút là HTML sai. Mặt đang ngửa là tiếng Việt
 * mà tiếng Pháp còn là thứ phải đoán thì nơi gọi không truyền `onNghe`. */

const coChu = (s) => { const n = String(s ?? "").length; return n > 70 ? "text-xl" : n > 34 ? "text-2xl" : n > 18 ? "text-4xl max-sm:text-[1.7rem]" : "text-5xl max-sm:text-4xl"; };

function Mat({ mat, sau, viDu, nen, hinh }) {
  return (
    <span className={"absolute inset-0 flex flex-col overflow-hidden rounded-[1.75rem] shadow-[0_14px_30px_rgba(27,32,51,0.20)] [backface-visibility:hidden] " + (sau ? "[transform:rotateY(180deg)]" : "")}
      style={{ background: sau ? `color-mix(in srgb, ${nen} 7%, #FFFFFF)` : nen, color: MUC_BO }}>
      {hinh && (
        <>
          <span aria-hidden className="absolute left-5 top-5 max-sm:left-4 max-sm:top-4"><HinhIcons8 id={hinh} size={34} /></span>
          <span aria-hidden className="absolute bottom-5 right-5 rotate-180 max-sm:hidden"><HinhIcons8 id={hinh} size={34} /></span>
        </>
      )}
      <span className="flex min-h-0 flex-1 flex-col items-center no-scrollbar overflow-y-auto px-14 pb-1 pt-8 text-center max-sm:px-5">
        <span className="my-auto flex w-full flex-col items-center gap-2.5">
          <span className="block text-sm font-bold opacity-80">{mat.nhan}</span>
          <span lang={mat.lang} className={"block max-w-full break-words font-extrabold leading-[1.15] tracking-tight [text-wrap:balance] " + coChu(mat.chu)}>{mat.chu}</span>
          {mat.phu && <span lang={mat.langPhu} className="block text-lg font-bold opacity-80">{mat.phu}</span>}
          {viDu && <span lang="fr" className="mt-1 block max-w-[34rem] rounded-2xl px-5 py-3 text-base leading-relaxed [text-wrap:pretty] max-sm:px-4 max-sm:py-2" style={{ background: `color-mix(in srgb, ${nen} 32%, #FFFFFF)` }}>{viDu}</span>}
        </span>
      </span>
      <span className="flex shrink-0 items-center justify-center gap-1.5 pb-4 pt-1 text-[13px] font-bold opacity-80">
        <RotateCw size={13} className="transition-transform duration-500 group-hover:rotate-180" /> {sau ? tr("Chạm để lật lại", "Touchez pour revenir", "Tap to flip back") : tr("Đoán rồi chạm để lật", "Devinez, puis retournez", "Guess, then tap to flip")}
      </span>
    </span>
  );
}

/* `truoc`, `sau`: { nhan, chu, lang, phu?, langPhu? }. Cỡ thẻ do khung cha quyết định. */
export default function TheLat3D({ truoc, sau, viDu, daLat, onLat, onNghe, nen = MAU_BO.xanh.nen, hinh }) {
  const giam = useReducedMotion();
  return (
    <div className="relative h-full min-h-[17rem] w-full [perspective:1200px]">
      {onNghe && (
        <button type="button" onClick={onNghe} title={tr("Nghe", "Écouter", "Listen")} aria-label={tr("Nghe từ này", "Écouter ce mot", "Listen to this word")}
          className="absolute right-4 top-4 z-10 grid h-12 w-12 cursor-pointer place-items-center rounded-full border-0 bg-white/75 transition-[transform,background-color] hover:scale-110 hover:bg-white active:scale-95 motion-reduce:transition-none" style={{ color: MUC_BO }}>
          <Volume2 size={21} />
        </button>
      )}
      <button type="button" onClick={onLat} aria-pressed={daLat}
        className="group absolute inset-0 block w-full cursor-pointer rounded-[1.75rem] border-0 bg-transparent p-0 font-sans outline-none focus-visible:ring-4 focus-visible:ring-primary/50">
        {/* Lò xo hơi vọt quá rồi đứng lại, giống lật một lá bài thật; người chọn giảm chuyển động thì đổi mặt ngay. */}
        <motion.span className="absolute inset-0 block [transform-style:preserve-3d]" initial={false} animate={{ rotateY: daLat ? 180 : 0 }}
          transition={giam ? { duration: 0 } : { type: "spring", stiffness: 190, damping: 19, mass: 0.9 }}>
          <Mat mat={truoc} nen={nen} hinh={hinh} />
          <Mat mat={sau} sau viDu={viDu} nen={nen} hinh={hinh} />
        </motion.span>
      </button>
    </div>
  );
}
