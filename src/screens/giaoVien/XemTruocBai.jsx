import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Loader2, X } from "lucide-react";
import { tr } from "../../shared/i18n.jsx";
import { stripHtml } from "../../shared/questions.js";
import { taiCauHoiBai } from "../../shared/exerciseStore.js";
import { loadExam } from "../../shared/examStore.js";
import { Khoi } from "../../shared/KhoiNoiDung.jsx";
import XemDeThu from "../teacher/XemDeThu.jsx";

/* Xem trước một bài trong kho trước khi giao (27/12). Chỉ đọc, không tạo lượt làm, không có đáp án. */
export default function XemTruocBai({ bai, onDong }) {
  const [d, setD] = useState(null);      // null = đang tải, false = hỏng
  useEffect(() => {
    let con = true;
    const lay = bai.loai === "de" ? loadExam(bai.id) : bai.loai === "bai" ? taiCauHoiBai(bai.id) : Promise.resolve(bai.goc);
    lay.then((x) => { if (con) setD(x || false); }, () => { if (con) setD(false); });
    return () => { con = false; };
  }, [bai]);
  if (bai.loai === "de" && d) {
    const kho = d.sections.map((s) => s.exercise).filter(Boolean);
    return <div data-tren-ngan><XemDeThu exam={d} kho={kho} dong={onDong} /></div>;
  }
  return createPortal(
    <div data-tren-ngan role="dialog" aria-modal="true" aria-label={bai.ten} className="fixed inset-0 z-[85] flex flex-col bg-bg font-sans text-ink">
      <div className="flex items-center gap-3 border-0 border-b border-solid border-line bg-surface px-4 py-3 sm:px-6">
        <div className="min-w-0 flex-1"><h2 className="m-0 truncate text-lg font-extrabold">{bai.ten}</h2><p className="m-0 text-sm text-soft">{tr("Xem trước, không lưu gì", "Aperçu, rien n'est enregistré", "Preview, nothing is saved")}</p></div>
        <button type="button" autoFocus onClick={onDong} className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border-0 bg-surface2 px-4 py-2 font-sans text-sm font-bold text-ink hover:text-primary"><X size={16} /> {tr("Đóng", "Fermer", "Close")}</button>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto px-4 py-6 sm:px-6">
        <div className="mx-auto max-w-3xl">
          {d === null ? <p className="m-0 flex items-center gap-2 text-sm text-soft"><Loader2 size={15} className="mcf-spin" />{tr("Đang tải…", "Chargement…", "Loading…")}</p>
            : d === false ? <p role="alert" className="m-0 text-sm font-semibold text-danger">{tr("Không tải được bài này. Đóng rồi mở lại.", "Exercice indisponible. Fermez puis réessayez.", "Couldn't load it. Close and try again.")}</p>
              : bai.loai === "bai" ? <BaiLuyen b={bai.goc} cau={d} /> : <NguPhap b={d} />}
        </div>
      </div>
    </div>, document.body);
}

const laHtml = (s) => /<[a-z][\s\S]*>/i.test(s);
const KHOI = "mt-5 rounded-3xl border border-solid border-line bg-surface p-5";
function Cau({ q, i }) {
  const pa = q.options?.filter?.((o) => typeof o === "string") ?? [];
  return (
    <li className="border-0 border-t border-solid border-line py-4 first:border-t-0">
      <p className="m-0 font-semibold leading-relaxed">{i + 1}. {stripHtml(q.prompt ?? "")}</p>
      {q.doc && <div className="mcf-van-ban mt-2 rounded-2xl bg-surface2 p-4 text-sm leading-relaxed" dangerouslySetInnerHTML={{ __html: q.doc }} />}
      {q.anh && <img src={q.anh} alt="" className="mt-2 max-h-48 rounded-xl" />}
      {q.audio && <audio controls preload="none" src={q.audio} className="mt-2 h-10 w-full max-w-md" />}
      {pa.length > 0 && <ol className="m-0 mt-2 grid list-none gap-1.5 p-0">{pa.map((o, j) => <li key={j} className="flex gap-2.5 text-[15px] leading-relaxed"><b className="text-soft">{String.fromCharCode(65 + j)}</b><span>{stripHtml(o)}</span></li>)}</ol>}
      {q.elements?.length > 0 && <p className="m-0 mt-2 flex flex-wrap gap-2">{q.elements.map((e, j) => <span key={j} className="rounded-xl bg-surface2 px-3 py-1.5 text-sm font-semibold">{e.texte ?? String(e)}</span>)}</p>}
      {q.criteres?.length > 0 && <ul className="m-0 mt-2 pl-5 text-[15px] leading-relaxed">{q.criteres.map((c, j) => <li key={j}>{stripHtml(c.texte ?? c.titre ?? String(c))}</li>)}</ul>}
    </li>
  );
}
function BaiLuyen({ b, cau }) {
  return (
    <div lang="fr">
      {b.consigne && <p className="m-0 whitespace-pre-wrap text-base font-semibold leading-relaxed">{stripHtml(b.consigne)}</p>}
      {(b.audioLuyen || b.audioUrl) && <audio controls preload="none" src={b.audioLuyen || b.audioUrl} className="mt-4 h-11 w-full" />}
      {b.imageUrl && <img src={b.imageUrl} alt="" className="mt-4 max-h-80 max-w-full rounded-2xl" />}
      {b.readingText && (laHtml(b.readingText) ? <div className={`mcf-van-ban ${KHOI} leading-relaxed`} dangerouslySetInnerHTML={{ __html: b.readingText }} /> : <p className={`m-0 whitespace-pre-wrap ${KHOI} leading-relaxed`}>{b.readingText}</p>)}
      <ol className={`m-0 list-none ${KHOI}`}>{cau.map((q, i) => <Cau key={q.id} q={q} i={i} />)}</ol>
    </div>
  );
}
function NguPhap({ b }) {
  return (
    <>
      {b.tomTat && <p className="m-0 text-base leading-relaxed">{stripHtml(String(b.tomTat))}</p>}
      {(b.phan ?? []).map((k, i) => <div key={i} className={KHOI}><Khoi k={k} /></div>)}
      {b.baiTap?.length > 0 && <ol className={`m-0 list-none ${KHOI}`}>{b.baiTap.map((q, i) => <Cau key={i} i={i} q={{ prompt: q.de, options: q.pa }} />)}</ol>}
    </>
  );
}
