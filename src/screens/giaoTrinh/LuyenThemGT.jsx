import React from "react";
import { ArrowRight, Check, Globe2, Headphones, PenLine, Sprout } from "lucide-react";
import { tr } from "../../shared/i18n.jsx";
import { NutNghe } from "../../shared/docCau.jsx";
import { DauThe, MAU_O, THE_NEN } from "../../shared/TheNoiDung.jsx";
import { tenLuyenThem } from "../../content/giaoTrinh/a1/luyenThem/index.js";
import { NGHIA_ANH } from "../../content/giaoTrinh/a1/luyenThem/nghiaAnh.js";

/* Phần « Luyện thêm » của bài học Giáo trình A1 (01/01/2027, chủ dự án): thẻ bài thêm dưới bài tập chính, ảnh thật dưới
 * bảng từ, « Bạn có biết? ». Nguồn ảnh ở trang /nguon-anh. Không tính vào tiến độ, không hiện số bài, số câu. Dữ liệu: content/giaoTrinh/a1/luyenThem. */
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

/* Khối từ vựng có ảnh thật (01/01/2027, chủ dự án: gộp « Nhìn ảnh, đọc từ » và « Từ cần nhớ » làm một). */
export const tenKhoiAnh = () => ({
  tieuDe: tr("Từ vựng qua hình ảnh", "Vocabulaire en images", "Vocabulary in pictures"),
  moTa: tr("Nhìn ảnh, nghe rồi đọc to từng từ.", "Regardez, écoutez, puis lisez chaque mot à voix haute.", "Look, listen, then read each word aloud."),
});

/* Ảnh của những từ không có thẻ riêng trong bảng. */
export function LuoiAnhTu({ ds, tieuDe = false }) {
  return (
    <div>
      {tieuDe && <h3 className="m-0 mb-2.5 text-[15px] font-extrabold text-ink">{tr("Thêm từ qua ảnh", "Encore des mots en images", "More words in pictures")}</h3>}
      <ul className="m-0 grid list-none grid-cols-2 gap-2.5 p-0 sm:grid-cols-3 2xl:grid-cols-4">
        {ds.map((a) => (
          <li key={a.src} className="min-w-0 overflow-hidden rounded-2xl border border-solid border-line bg-surface">
            <img src={a.src} alt={a.tu} width={a.rong} height={a.cao} loading="lazy" className="block aspect-[3/2] h-auto w-full object-cover" />
            <div className="flex items-center justify-between gap-1 px-2 py-2.5 sm:px-3">
              <div className="min-w-0">
                <p lang="fr" className="m-0 text-sm font-extrabold leading-snug text-ink sm:text-[15px]">{a.tu}</p>
                {NGHIA_ANH[a.tu] && <p lang="vi" className="m-0 mt-0.5 text-[13px] leading-snug text-soft sm:text-sm">{NGHIA_ANH[a.tu]}</p>}
              </div>
              <NutNghe cau={a.tu} lon />
            </div>
          </li>
        ))}
      </ul>
    </div>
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
