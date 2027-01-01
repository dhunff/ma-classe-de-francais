import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Check, ClipboardCheck, X } from "lucide-react";
import { tr } from "../../shared/i18n.jsx";
import { Leon } from "../../shared/leon.jsx";
import { OMau, MAU_O } from "../../shared/TheNoiDung.jsx";

/* Tự đánh giá « Je peux… » (01/01/2027, chủ dự án): bảng tự kiểm tra gọn, ba màu theo mức. `useTuDanhGia` giữ
 * lựa chọn và tự lưu; `BangTuDanhGia` là danh sách, dùng cả trong hộp của chủ đề lẫn trong bài của Khối B.
 * Chữ trên nền màu dùng `on-primary` (trắng ở bản sáng, sẫm ở bản tối), vì chữ trắng trên ba màu của bản tối khó đọc. */
export const MUC = () => [
  ["tot", tr("Tốt", "Bien", "Good"), "bg-ok", "bg-ok-soft text-ok"],
  ["tam", tr("Tạm được", "Moyen", "So-so"), "bg-warn", "bg-warn-soft text-warn"],
  ["chua", tr("Chưa", "Pas encore", "Not yet"), "bg-danger", "bg-danger-soft text-danger"],
];

/* Dòng đọc nối vào « Tôi có thể… / Je peux… » ở đầu bảng, nên bỏ phần mở đầu lặp lại. */
export const gonDau = (s) => String(s ?? "").replace(/^\s*(?:\.{3}|…)\s*/, "").replace(/^Je peux\s+/, "");
export const demMuc = (muc, chon = {}) => {
  const d = { tot: 0, tam: 0, chua: 0 };
  for (const x of muc) if (chon[x.ma] in d) d[chon[x.ma]]++;
  return { ...d, n: muc.length, xong: d.tot + d.tam + d.chua };
};

export function useTuDanhGia(giaTri, onLuu) {
  const [chon, setChon] = useState(giaTri || {});
  const [loi, setLoi] = useState(false);
  const moiNhat = useRef(chon), cho = useRef(Promise.resolve());
  /* Mỗi lần lưu gửi cả bảng: xếp hàng để lượt bấm trước không về sau và đè lượt bấm sau. */
  const dat = (ma, m) => {
    const moi = { ...moiNhat.current, [ma]: m };
    moiNhat.current = moi; setChon(moi);
    if (!onLuu) return;
    cho.current = cho.current.then(() => onLuu(moi)).then(() => setLoi(false), () => setLoi(true));
  };
  return { chon, dat, loi };
}

export function ThanhMuc({ muc, chon }) {
  const d = demMuc(muc, chon);
  return (
    <div>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs font-bold">
        <span className="text-ink">{tr(`${d.xong}/${d.n} mục`, `${d.xong}/${d.n} points`, `${d.xong}/${d.n} items`)}</span>
        <span className="ml-auto flex flex-wrap gap-1.5">
          {MUC().map(([m, ten, , nhat]) => <span key={m} className={`rounded-full px-2 py-0.5 ${d[m] ? nhat : "bg-surface2 text-soft"}`}>{ten} {d[m]}</span>)}
        </span>
      </div>
      <div aria-hidden className="mt-2 flex h-2 gap-0.5 overflow-hidden rounded-full bg-surface2">
        {MUC().map(([m, , nen]) => <span key={m} className={`h-full ${nen} transition-[width] duration-300`} style={{ width: `${(d[m] / (d.n || 1)) * 100}%` }} />)}
      </div>
    </div>
  );
}

export function BangTuDanhGia({ muc, chon, dat, loi }) {
  return (
    <>
      <ul className="m-0 grid list-none gap-2 p-0">
        {muc.map((x) => {
          const dang = MUC().find(([m]) => m === chon[x.ma]);
          /* A1 ghi nội dung tiếng Việt ở ô `fr`, không có bản dịch kèm. */
          const laPhap = !!x.vi || /^Je\b|^J'/.test(x.fr);
          return (
            <li key={x.ma} className="relative flex flex-col gap-2.5 overflow-hidden rounded-2xl border border-solid border-line bg-surface py-3 pl-4 pr-3 sm:flex-row sm:items-center sm:gap-4">
              <span aria-hidden className={`absolute inset-y-0 left-0 w-1 transition-colors duration-200 ${dang ? dang[2] : "bg-line"}`} />
              <span className="min-w-0 flex-1">
                <span lang={laPhap ? "fr" : undefined} className="block text-sm font-semibold leading-snug text-ink">{gonDau(x.fr)}</span>
                {x.vi && <span className="mt-0.5 block text-xs leading-snug text-soft">{x.vi}</span>}
              </span>
              <span role="group" aria-label={gonDau(x.fr)} className="grid shrink-0 grid-cols-3 rounded-full bg-surface2 p-1 sm:w-[252px]">
                {MUC().map(([m, ten, nen]) => {
                  const bat = chon[x.ma] === m;
                  return (
                    <button key={m} type="button" aria-pressed={bat} onClick={() => dat(x.ma, m)}
                      className={`inline-flex min-h-[36px] cursor-pointer items-center justify-center gap-1 whitespace-nowrap rounded-full border-0 px-2 font-sans text-xs font-bold transition-colors duration-150 ${bat ? `${nen} text-on-primary shadow-sm` : "bg-transparent text-soft hover:text-ink"}`}>
                      {bat && m === "tot" && <Check aria-hidden size={13} strokeWidth={3} />}{ten}
                    </button>
                  );
                })}
              </span>
            </li>
          );
        })}
      </ul>
      {loi && <p role="alert" className="m-0 mt-3 text-xs font-bold text-danger">{tr("Chưa lưu được, bạn chọn lại nhé.", "Non enregistré, réessayez.", "Not saved, please try again.")}</p>}
    </>
  );
}

/* Lời Léon: hiện khi đã chọn hết, hoặc ngay khi có mục chưa chắc. */
function LoiLeon({ d, xongChuDe, onPhieu, onThe }) {
  const yeu = d.tam + d.chua;
  if (!yeu && d.xong < d.n) return null;
  const nut = "cursor-pointer border-0 bg-transparent p-0 font-sans text-sm font-extrabold text-primary underline underline-offset-2";
  return (
    <div role="status" className={`mt-4 flex items-center gap-3 rounded-2xl p-3.5 ${yeu ? "bg-warn-soft" : "bg-ok-soft"}`}>
      <Leon cam={yeu ? "suy-nghi" : "yeah"} size={60} className="shrink-0" />
      <p className="m-0 min-w-0 text-sm leading-relaxed text-ink">
        {!yeu
          ? (xongChuDe
            ? tr("Tuyệt vời! Bạn đã nắm chắc chủ đề này, sẵn sàng sang chủ đề tiếp theo rồi!", "Génial ! Ce thème est acquis, vous êtes prêt·e pour le suivant !", "Awesome! You've got this topic, you're ready for the next one!")
            : tr("Tuyệt vời! Bạn thấy mình đã nắm chắc chủ đề này. Qua bài kiểm tra cuối chủ đề là sang được chủ đề tiếp theo!", "Génial ! Ce thème vous semble acquis. Réussissez l'évaluation finale pour passer au suivant !", "Awesome! You feel sure about this topic. Pass the final test to move on to the next one!"))
          : <>
            {tr(`Bạn còn ${yeu} mục chưa chắc lắm. Củng cố thêm trước khi đi tiếp nhé:`, `Encore ${yeu} point${yeu > 1 ? "s" : ""} à consolider. Avant de continuer :`, `${yeu} item${yeu > 1 ? "s are" : " is"} still shaky. Before moving on:`)}{" "}
            {onPhieu && <button type="button" onClick={onPhieu} className={nut}>{tr("mở Phiếu tổng kết", "ouvrir la fiche bilan", "open the summary sheet")}</button>}
            {onPhieu && onThe && <> {tr("hoặc", "ou", "or")} </>}
            {onThe && <button type="button" onClick={onThe} className={nut}>{tr("Ôn bằng thẻ", "réviser avec les cartes", "review with cards")}</button>}
          </>}
      </p>
    </div>
  );
}

export default function HopTuDanhGia({ cd, muc, giaTri, xongChuDe, onLuu, onDong, onPhieu = null, onThe = null }) {
  const t = useTuDanhGia(giaTri, onLuu);
  const hop = useRef(null), dong = useRef(onDong);
  dong.current = onDong;
  useEffect(() => {
    const truoc = document.activeElement;
    hop.current?.focus();
    const phim = (e) => {
      if (e.key === "Escape") { dong.current(); return; }
      if (e.key !== "Tab" || !hop.current) return;
      const ds = [...hop.current.querySelectorAll("button")], dau = ds[0], cuoi = ds[ds.length - 1], o = document.activeElement;
      if (e.shiftKey ? o === dau || o === hop.current : o === cuoi) { e.preventDefault(); (e.shiftKey ? cuoi : dau).focus(); }
    };
    window.addEventListener("keydown", phim);
    return () => { window.removeEventListener("keydown", phim); truoc?.focus?.(); };
  }, []);
  return createPortal(
    <div className="mcf-float fixed inset-0 z-[9999] flex items-center justify-center bg-black/55 p-3 sm:p-6" onClick={(e) => { if (e.target === e.currentTarget) onDong(); }}>
      <div ref={hop} role="dialog" aria-modal="true" aria-labelledby="tdg-ten" tabIndex={-1}
        className="mx-auto flex max-h-full w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-solid border-line bg-surface shadow-2xl outline-none">
        <header className="shrink-0 border-0 border-b border-solid border-line p-4 sm:p-5">
          <div className="flex items-start gap-3">
            <OMau mau={MAU_O.xanh} Icon={ClipboardCheck} className="h-11 w-11" />
            <div className="min-w-0 flex-1">
              <h2 id="tdg-ten" className="m-0 text-lg font-extrabold leading-tight text-ink">{tr("Tự đánh giá chủ đề", "Auto-évaluation du thème", "Topic self-assessment")}</h2>
              <p lang="fr" className="m-0 mt-0.5 text-sm font-semibold text-soft">{cd.ten}</p>
            </div>
            <button type="button" onClick={onDong} aria-label={tr("Đóng", "Fermer", "Close")} className="grid h-9 w-9 shrink-0 cursor-pointer place-items-center rounded-xl border-0 bg-surface2 text-ink"><X size={18} /></button>
          </div>
          <div className="mt-4"><ThanhMuc muc={muc} chon={t.chon} /></div>
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto bg-surface2/50 p-4 sm:p-5">
          <p className="m-0 mb-3 text-sm font-extrabold text-ink">{tr("Sau chủ đề này, tôi có thể…", "Après ce thème, je peux…", "After this topic, I can…")} <span lang="fr" className="font-semibold italic text-soft">{tr("Je peux…", "", "Je peux…")}</span></p>
          <BangTuDanhGia muc={muc} {...t} />
          <LoiLeon d={demMuc(muc, t.chon)} xongChuDe={xongChuDe} onPhieu={onPhieu} onThe={onThe} />
        </div>
        <footer className="flex shrink-0 justify-end border-0 border-t border-solid border-line p-3 sm:px-5">
          <button type="button" onClick={onDong} className="min-h-[44px] w-full cursor-pointer rounded-full border-0 bg-primary px-8 font-sans text-sm font-extrabold text-on-primary transition-opacity hover:opacity-90 sm:w-auto">{tr("Xong", "Terminé", "Done")}</button>
        </footer>
      </div>
    </div>, document.body
  );
}
