import React, { useState } from "react";
import { School, Coffee, UtensilsCrossed, Croissant, Sunrise, Sun, Moon, DoorOpen, Check, X, Eye, Volume2 } from "lucide-react";
import { tr } from "../../shared/i18n.jsx";
import { docCau } from "../../shared/docCau.jsx";

/* Thẻ tình huống (19/12, chủ dự án: mục « Quan sát tranh » của Se présenter Phần 1 không có hình).
 * Không dùng ảnh tv-cd1-saluer.webp vì ảnh đó ghi sẵn câu chào trên từng cảnh, tức là lộ đáp án.
 * Mỗi cảnh là một thẻ vẽ bằng icon: nơi chốn + giờ trong ngày + người gặp; học sinh chọn câu chào
 * rồi mới thấy đáp án và lời giải thích. Không chấm, không đếm số đúng (luật không tự thêm số đếm).
 *
 * Khối: { loai: "tinhHuong", tieuDe, cauHoi, luaChon: [..], canh: [{ noi, gio, buoi, moTa, dapAn, giaiThich }] }
 *   noi: truong | cangTin | nhaHang | tiemBanh (icon nơi chốn); buoi: sang | chieu | toi (icon + màu nền). */

const NOI = { truong: School, cangTin: Coffee, nhaHang: UtensilsCrossed, tiemBanh: Croissant, roiDi: DoorOpen };
const BUOI = {
  sang: { Icon: Sunrise, nen: "bg-warn-soft", chu: "text-warn" },
  chieu: { Icon: Sun, nen: "bg-primary-soft", chu: "text-primary" },
  toi: { Icon: Moon, nen: "bg-surface2", chu: "text-ink" },
};

function Canh({ c, luaChon, i }) {
  const [chon, setChon] = useState(null);
  const [mo, setMo] = useState(false);
  const Noi = NOI[c.noi] || School;
  const b = BUOI[c.buoi] || BUOI.sang;
  const xong = mo || chon != null;
  const dung = chon === c.dapAn;
  return (
    <li className="mcf-rise flex flex-col overflow-hidden rounded-2xl border border-solid border-line bg-surface" style={{ "--mcf-delay": `${i * 60}ms` }}>
      <div className={"relative flex h-28 items-center justify-center gap-3 " + b.nen}>
        <span className={"absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-surface px-2 py-0.5 text-xs font-bold " + b.chu}>
          <b.Icon size={13} /> {c.gio}
        </span>
        <span className="grid h-16 w-16 place-items-center rounded-2xl bg-surface text-primary shadow-sm">
          <Noi size={34} strokeWidth={1.75} />
        </span>
      </div>
      <div className="flex flex-1 flex-col gap-3 p-3.5">
        <p className="m-0 text-sm leading-relaxed text-ink">{c.moTa}</p>
        <div className="flex flex-wrap gap-1.5" role="group" aria-label={tr("Chọn câu chào", "Choisir la salutation", "Pick the greeting")}>
          {luaChon.map((l) => {
            const laDung = xong && l === c.dapAn;
            const laSai = chon === l && l !== c.dapAn;
            return (
              <button key={l} type="button" lang="fr" aria-pressed={chon === l}
                onClick={() => { if (!xong) { setChon(l); docCau(l); } }}
                className={(xong ? "cursor-default " : "cursor-pointer ") + "inline-flex items-center gap-1 rounded-full border border-solid px-3 py-1 font-sans text-[13px] font-bold transition-colors duration-200 "
                  + (laDung ? "border-ok bg-ok-soft text-ink" : laSai ? "border-danger bg-danger-soft text-ink" : "border-line bg-bg text-ink hover:border-primary")}>
                {laDung && <Check size={13} className="text-ok" />}{laSai && <X size={13} className="text-danger" />}{l}
              </button>
            );
          })}
        </div>
        {!xong ? (
          <button type="button" onClick={() => setMo(true)}
            className="inline-flex cursor-pointer items-center gap-1.5 self-start rounded-lg border-0 bg-transparent p-0 font-sans text-xs font-bold text-soft hover:text-primary">
            <Eye size={13} /> {tr("Xem đáp án", "Voir la réponse", "Show answer")}
          </button>
        ) : (
          <div className={"rounded-xl px-3 py-2 text-[13px] leading-relaxed text-ink " + (chon == null || dung ? "bg-ok-soft" : "bg-warn-soft")}>
            <p className="m-0 mb-1 flex flex-wrap items-center gap-2 font-bold">
              {chon == null ? tr("Đáp án", "Réponse", "Answer") : dung ? tr("Chính xác!", "Bravo !", "Correct!") : tr("Chưa đúng, đáp án là", "Pas tout à fait, la réponse est", "Not quite, the answer is")}
              <button type="button" onClick={() => docCau(c.dapAn)} title={tr("Nghe", "Écouter", "Listen")} lang="fr"
                className="inline-flex cursor-pointer items-center gap-1 rounded-full border-0 bg-surface px-2 py-0.5 font-sans text-[13px] font-extrabold text-primary hover:bg-primary-soft">
                <Volume2 size={12} /> {c.dapAn}
              </button>
            </p>
            <p className="m-0">{c.giaiThich}</p>
          </div>
        )}
      </div>
    </li>
  );
}

export function TheTinhHuong({ k }) {
  const luaChon = k.luaChon || [];
  return (
    <section className="my-4">
      {k.tieuDe && <h3 className="m-0 mb-1 text-lg font-extrabold text-ink">{k.tieuDe}</h3>}
      {k.cauHoi && <p className="m-0 mb-3 text-sm text-soft">{k.cauHoi}</p>}
      <ul className="m-0 grid list-none gap-3 p-0 sm:grid-cols-2">
        {(k.canh || []).map((c, i) => <Canh key={i} c={c} i={i} luaChon={luaChon} />)}
      </ul>
    </section>
  );
}
