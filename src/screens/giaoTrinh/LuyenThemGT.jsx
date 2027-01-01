import React from "react";
import { ArrowRight, Check, ChevronDown, Globe2, Headphones, Images, PenLine, Sprout } from "lucide-react";
import { tr } from "../../shared/i18n.jsx";
import { NutNghe } from "../../shared/docCau.jsx";
import { DauThe, MAU_O, THE_NEN } from "../../shared/TheNoiDung.jsx";
import { tenLuyenThem } from "../../content/giaoTrinh/a1/luyenThem/index.js";

/* Phần « Luyện thêm » của bài học Giáo trình A1 (01/01/2027, chủ dự án): thẻ bài thêm dưới bài tập chính, ảnh thật dưới
 * bảng từ, « Bạn có biết? », nguồn ảnh. Không tính vào tiến độ, không hiện số bài, số câu. Dữ liệu: content/giaoTrinh/a1/luyenThem. */
const THE = `${THE_NEN} min-w-0 !rounded-3xl p-4 sm:p-5`;

export function TheLuyenThem({ ds, hist, onMo }) {
  if (!ds.length) return null;
  return (
    <section className={THE}>
      <DauThe mau={MAU_O.luc} Icon={Sprout} tieuDe={tr("Luyện thêm", "Pour s'entraîner encore", "Extra practice")} className="mb-3.5"
        moTa={tr("Không bắt buộc. Bạn vẫn học tiếp được khi chưa làm phần này.", "Facultatif : vous pouvez continuer sans faire cette partie.", "Optional: you can move on without doing this part.")} />
      <ul className="m-0 grid list-none gap-2 p-0">
        {ds.map((ex) => {
          const Icon = ex.audioUrl ? Headphones : PenLine;
          const daLam = (hist[ex.id]?.tries ?? 0) > 0;
          return (
            <li key={ex.id}>
              <button type="button" onClick={() => onMo(ex)}
                className="group flex w-full cursor-pointer items-center gap-3 rounded-2xl border border-solid border-transparent bg-surface2 px-3.5 py-3 text-left font-sans transition-colors hover:border-primary">
                <span aria-hidden className={"grid h-8 w-8 shrink-0 place-items-center rounded-full " + (daLam ? "bg-ok-soft text-ok" : "bg-surface text-soft")}>{daLam ? <Check size={16} strokeWidth={3} /> : <Icon size={15} />}</span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-extrabold leading-snug text-ink">{tenLuyenThem(ex.title)}</span>
                  {daLam && <span className="mt-0.5 block text-xs font-semibold text-ok">{tr("Đã làm, làm lại được", "Fait, à refaire si vous voulez", "Done, redo it any time")}</span>}
                </span>
                <ArrowRight size={16} className="shrink-0 text-primary transition-transform group-hover:translate-x-0.5" />
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/* Ảnh thật ở đầu bài từ vựng, thay cho tranh vẽ: nhìn ảnh, đọc từ. */
export function AnhTuVung({ ds }) {
  const anh = ds.filter((a) => !a.chu);
  if (!anh.length) return null;
  return (
    <section className={THE}>
      <DauThe mau={MAU_O.luc} Icon={Images} tieuDe={tr("Nhìn ảnh, đọc từ", "Regardez et lisez", "Look and read")} className="mb-3.5"
        moTa={tr("Nhìn ảnh, đọc to từ bên dưới, rồi bấm loa để nghe lại.", "Regardez la photo, lisez le mot à voix haute, puis écoutez.", "Look at the photo, read the word aloud, then listen.")} />
      <ul className="m-0 grid list-none grid-cols-2 gap-3 p-0 sm:grid-cols-3 2xl:grid-cols-4">
        {anh.map((a) => (
          <li key={a.src} className="min-w-0 overflow-hidden rounded-2xl bg-surface2">
            <img src={a.src} alt={a.tu} width={a.rong} height={a.cao} loading="lazy" className="block h-auto w-full" />
            <p className="m-0 flex items-center justify-between gap-1 px-2 py-2.5 sm:px-3">
              <span lang="fr" className="min-w-0 text-sm font-extrabold leading-snug text-ink sm:text-[15px]">{a.tu}</span>
              <NutNghe cau={a.tu} lon />
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* « Bạn có biết? » : ảnh kèm một hai câu về các nước nói tiếng Pháp. `chu` là HTML do nhóm soạn bài viết. */
export function BanCoBiet({ ds }) {
  const anh = ds.filter((a) => a.chu);
  if (!anh.length) return null;
  return (
    <section className={THE}>
      <DauThe mau={MAU_O.troi} Icon={Globe2} tieuDe={tr("Bạn có biết?", "Le saviez-vous ?", "Did you know?")} className="mb-3.5" />
      <ul className="m-0 grid list-none gap-3 p-0 sm:grid-cols-2">
        {anh.map((a) => (
          <li key={a.src} className="min-w-0 overflow-hidden rounded-2xl bg-surface2">
            <img src={a.src} alt={a.tu} width={a.rong} height={a.cao} loading="lazy" className="block h-auto w-full" />
            <div className="px-4 py-3.5">
              <h3 className="m-0 text-[15px] font-extrabold leading-snug text-ink">{a.tieuDe}</h3>
              <p lang="fr" className="m-0 mt-0.5 text-xs font-semibold italic text-soft">{a.tu}</p>
              {a.chu.map((c, i) => <p key={i} className="m-0 mt-2 text-sm leading-relaxed text-ink" dangerouslySetInnerHTML={{ __html: c }} />)}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* Giấy phép tự do đòi ghi tác giả, giấy phép, link gốc và việc đã sửa ảnh. Gập lại ở cuối bài. */
export function NguonAnh({ ds }) {
  if (!ds.length) return null;
  return (
    <details className="group min-w-0 rounded-2xl border border-solid border-line bg-surface px-4 py-3">
      <summary className="flex cursor-pointer list-none items-center gap-2 text-sm font-bold text-soft [&::-webkit-details-marker]:hidden">
        <ChevronDown size={16} className="shrink-0 transition-transform group-open:rotate-180" /> {tr("Nguồn ảnh", "Crédits photo", "Photo credits")}
      </summary>
      <ul className="m-0 mt-2.5 grid list-none gap-1.5 p-0 text-xs leading-relaxed text-soft">
        {ds.map((a) => (
          <li key={a.src} className="min-w-0 [overflow-wrap:anywhere]">
            <span lang="fr" className="font-bold text-ink">{a.tu}</span> : {a.tacGia}, {a.giayPhep},{" "}
            <a href={a.link} target="_blank" rel="noopener noreferrer" className="font-bold text-primary">{tr("ảnh gốc", "image d'origine", "original image")}</a>
            {" "}({a.daCat ? tr("đã cắt và thu nhỏ", "recadrée et réduite", "cropped and resized") : tr("đã thu nhỏ", "réduite", "resized")})
          </li>
        ))}
      </ul>
    </details>
  );
}
