import React, { useMemo, useState } from "react";
import { Check } from "lucide-react";
import { tr } from "../i18n.jsx";
import { phat } from "../amThanh.js";
import { docCau } from "../docCau.jsx";
import { KhungDang, NutTiep } from "./chung.jsx";
import { khoa, tron } from "./chonDang.js";

/* Dạng 1, nối cặp: hai cột thẻ (tiếng Pháp | nghĩa), bấm một thẻ bên này rồi một thẻ bên kia.
   Đúng thì cặp mờ đi kèm dấu tích, sai thì rung nhẹ và tính sai cho từ tiếng Pháp của cặp đó.
   Bấm thẻ tiếng Pháp là nghe. Bàn phím: Tab tới thẻ, Enter hoặc Space để chọn. */
export default function NoiCap({ tu, nhanCot, onXong, hoiLai }) {
  const trai = useMemo(() => tron(tu), [tu]);
  const phai = useMemo(() => tron(tu), [tu]);
  const [chonT, setChonT] = useState(null);
  const [chonP, setChonP] = useState(null);
  const [xong, setXong] = useState(() => new Set());
  const [rung, setRung] = useState(null);       // [khoaTrai, khoaPhai]
  const [sai, setSai] = useState([]);

  const thu = (t, p) => {
    if (khoa(t) === khoa(p)) {
      phat("dung");
      setXong((s) => new Set(s).add(khoa(t)));
    } else {
      phat("sai");
      setRung([khoa(t), khoa(p)]);
      setTimeout(() => setRung(null), 450);
      setSai((s) => (s.some((x) => khoa(x) === khoa(t)) ? s : [...s, t]));
    }
    setChonT(null); setChonP(null);
  };
  const bamTrai = (t) => {
    if (xong.has(khoa(t))) return;
    docCau(t.am);
    if (chonP) thu(t, chonP); else setChonT((c) => (c === t ? null : t));
  };
  const bamPhai = (p) => {
    if (xong.has(khoa(p))) return;
    if (chonT) thu(chonT, p); else setChonP((c) => (c === p ? null : p));
  };
  // Dấu tích nằm ở góc, không chiếm chỗ chữ: chen vào dòng thì chữ xuống dòng và thẻ giãn ra ở khổ 375 px.
  const DauXong = () => <span aria-hidden="true" className="absolute -right-1.5 -top-1.5 grid h-5 w-5 place-items-center rounded-full border border-solid border-ok bg-surface text-ok"><Check size={12} strokeWidth={3} /></span>;
  const het = xong.size === tu.length;
  const the = (dangChon, daXong, dangRung) => "relative flex min-h-[44px] w-full cursor-pointer items-center gap-1.5 rounded-xl border-2 border-solid px-2.5 py-2 text-left font-sans text-sm font-bold transition-colors disabled:cursor-default "
    + (daXong ? "border-ok/40 bg-ok-soft text-ok opacity-60" : dangChon ? "border-primary bg-primary-soft text-primary" : "border-line bg-surface text-ink hover:border-primary")
    + (dangRung ? " mcf-rung border-danger" : "");

  return (
    <KhungDang ten={tr("Nối cặp", "Associez", "Match the pairs")} hoiLai={hoiLai}
      huongDan={tr("Bấm một thẻ bên trái rồi thẻ hợp với nó bên phải.", "Touchez une carte à gauche puis sa paire à droite.", "Tap a card on the left, then its match on the right.")}>
      <div className="grid grid-cols-2 gap-2">
        <div className="grid content-start gap-2">
          {nhanCot.phap && !nhanCot.laNghia && <p className="m-0 text-xs font-extrabold text-soft">{nhanCot.phap}</p>}
          {trai.map((t) => {
            const k = khoa(t);
            return (
              <button key={k} type="button" lang="fr" onClick={() => bamTrai(t)} disabled={xong.has(k)} aria-pressed={chonT === t}
                className={the(chonT === t, xong.has(k), rung?.[0] === k)}>
                {xong.has(k) && <DauXong />}<span className="min-w-0 break-words">{t.phap}</span>
              </button>
            );
          })}
        </div>
        <div className="grid content-start gap-2">
          {nhanCot.doi && !nhanCot.laNghia && <p className="m-0 text-xs font-extrabold text-soft">{nhanCot.doi}</p>}
          {phai.map((p) => {
            const k = khoa(p);
            return (
              <button key={k} type="button" onClick={() => bamPhai(p)} disabled={xong.has(k)} aria-pressed={chonP === p}
                lang={nhanCot.doiPhap ? "fr" : undefined} className={the(chonP === p, xong.has(k), rung?.[1] === k)}>
                {xong.has(k) && <DauXong />}<span className="min-w-0 break-words">{p.nghia}</span>
              </button>
            );
          })}
        </div>
      </div>
      {het && <NutTiep onClick={() => onXong(sai)} />}
    </KhungDang>
  );
}
