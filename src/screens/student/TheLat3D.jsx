import React from "react";
import { RotateCw, Volume2 } from "lucide-react";
import { tr } from "../../shared/i18n.jsx";

/* Thẻ lật 3D + hiệu ứng chồng thẻ. Làm lại phần NHÌN 22/12 (tờ giấy trắng trên nền màu của bộ, theo mẫu chủ dự
 * án gửi); cách lật giữ nguyên.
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
 * CHỒNG THẺ: tờ giấy phía sau chỉ vẽ theo số thẻ CÒN LẠI thật (tối đa hai), vẽ cứng là nói dối bằng hình ảnh.
 *
 * Nút nghe là anh em của nút lật chứ không nằm trong: nút lồng trong nút là HTML sai. Mặt đang ngửa là tiếng Việt
 * mà tiếng Pháp còn là thứ phải đoán thì nơi gọi không truyền `onNghe`. */

const coChu = (s) => { const n = String(s ?? "").length; return n > 70 ? "text-2xl" : n > 34 ? "text-3xl" : n > 18 ? "text-4xl max-sm:text-3xl" : "text-5xl max-sm:text-4xl"; };

function Mat({ mat, sau, viDu, dam }) {
  return (
    <span className={"absolute inset-0 flex flex-col overflow-hidden rounded-3xl bg-surface shadow-[0_18px_40px_rgba(27,32,51,0.18)] [backface-visibility:hidden] " + (sau ? "[transform:rotateY(180deg)]" : "")}>
      <span aria-hidden className="absolute inset-y-0 left-5 w-0.5 opacity-40 max-sm:hidden" style={{ background: dam }} />
      <span className="flex min-h-0 flex-1 flex-col justify-center gap-4 overflow-y-auto py-14 pl-10 pr-7 max-sm:px-6">
        <span className="block text-xs font-extrabold uppercase tracking-[0.14em] text-soft">{mat.nhan}</span>
        <span lang={mat.lang} className={"block break-words font-extrabold leading-tight tracking-tight text-ink [text-wrap:balance] " + coChu(mat.chu)}>{mat.chu}</span>
        {mat.phu && <span lang={mat.langPhu} className="block text-base font-bold text-soft">{mat.phu}</span>}
        {viDu && (
          <span className="block border-0 border-l-4 border-solid pl-3.5" style={{ borderColor: dam }}>
            <span className="block text-[11px] font-extrabold uppercase tracking-[0.12em] text-soft">{tr("Ví dụ", "Exemple", "Example")}</span>
            <span lang="fr" className="mt-1 block text-base italic leading-relaxed text-ink">{viDu}</span>
          </span>
        )}
      </span>
      <span className="absolute bottom-4 right-5 inline-flex items-center gap-1.5 text-xs font-bold text-soft">
        <RotateCw size={13} className="transition-transform duration-500 group-hover:rotate-180" /> {sau ? tr("Chạm để lật lại", "Touchez pour revenir", "Tap to flip back") : tr("Chạm để lật", "Touchez pour retourner", "Tap to flip")}
      </span>
    </span>
  );
}

/* `truoc`, `sau`: { nhan, chu, lang, phu?, langPhu? }. */
export default function TheLat3D({ truoc, sau, viDu, daLat, onLat, conLai = 0, onNghe, dam }) {
  return (
    <div className="relative h-full max-h-[38rem] min-h-[21rem] w-full [perspective:1200px]">
      {conLai > 1 && <span aria-hidden className="pointer-events-none absolute inset-0 translate-x-2.5 translate-y-1 rotate-[0.8deg] rounded-3xl bg-surface/45" />}
      {conLai > 0 && <span aria-hidden className="pointer-events-none absolute inset-0 translate-x-1 translate-y-0.5 rotate-[0.4deg] rounded-3xl bg-surface/70 shadow-sm" />}
      {onNghe && (
        <button type="button" onClick={onNghe} title={tr("Nghe", "Écouter", "Listen")} aria-label={tr("Nghe từ này", "Écouter ce mot", "Listen to this word")}
          className="absolute right-4 top-4 z-10 grid h-11 w-11 cursor-pointer place-items-center rounded-full border-0 bg-surface2 text-ink transition-transform hover:scale-110 active:scale-95">
          <Volume2 size={19} />
        </button>
      )}
      <button type="button" onClick={onLat} aria-pressed={daLat}
        className="group relative block h-full min-h-[21rem] w-full cursor-pointer rounded-3xl border-0 bg-transparent p-0 text-left font-sans outline-none focus-visible:ring-4 focus-visible:ring-primary/40">
        <span className={`absolute inset-0 block transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)] [transform-style:preserve-3d] motion-reduce:transition-none ${daLat ? "[transform:rotateY(180deg)]" : ""}`}>
          <Mat mat={truoc} dam={dam} />
          <Mat mat={sau} sau viDu={viDu} dam={dam} />
        </span>
      </button>
    </div>
  );
}
