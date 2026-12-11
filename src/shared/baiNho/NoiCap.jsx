import React, { useMemo, useState } from "react";
import { Check, Shuffle, Volume2 } from "lucide-react";

import { tr } from "../i18n.jsx";
import { phat } from "../amThanh.js";
import { docCau } from "../docCau.jsx";
import { KhungDang, NutTiep, mauNhan } from "./chung.jsx";
import { khoa, tron } from "./chonDang.js";

/* Dạng 1, nối cặp: hai cột thẻ (tiếng Pháp | nghĩa), bấm một thẻ bên này rồi một thẻ bên kia.
   Đúng thì cặp mờ đi kèm dấu tích, sai thì rung nhẹ và tính sai cho từ tiếng Pháp của cặp đó.
   Bấm thẻ tiếng Pháp là nghe. Bàn phím: Tab tới thẻ, Enter hoặc Space để chọn. */
export default function NoiCap({ tu, nhanCot, onXong, hoiLai }) {
  const [lanXao, setLanXao] = useState(0);
  const trai = useMemo(() => tron(tu), [tu, lanXao]); // eslint-disable-line react-hooks/exhaustive-deps
  const phai = useMemo(() => tron(tu), [tu, lanXao]); // eslint-disable-line react-hooks/exhaustive-deps
  const [chonT, setChonT] = useState(null);
  const [chonP, setChonP] = useState(null);
  const [xong, setXong] = useState(() => new Set());
  const [vuaXong, setVuaXong] = useState(null);  // khoá cặp vừa nối đúng, để nháy sáng một lần
  const [rung, setRung] = useState(null);       // [khoaTrai, khoaPhai]
  const [nhac, setNhac] = useState(null);       // từ tiếng Pháp vừa nối sai, hiện lời nhắc
  const [sai, setSai] = useState([]);

  const thu = (t, p) => {
    if (khoa(t) === khoa(p)) {
      phat("dung");
      setXong((s) => new Set(s).add(khoa(t)));
      setVuaXong(khoa(t)); setNhac(null);
    } else {
      phat("sai");
      setRung([khoa(t), khoa(p)]);
      setTimeout(() => setRung(null), 450);
      setNhac(t);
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
  /* Xáo lại = làm lại từ đầu: thứ tự mới, bỏ hết cặp đã nối. Từ đã sai vẫn tính sai (để được hỏi lại). */
  const xaoLai = () => { setLanXao((n) => n + 1); setXong(new Set()); setChonT(null); setChonP(null); setNhac(null); setVuaXong(null); };
  const het = xong.size === tu.length;
  const DauXong = () => <span aria-hidden="true" className="absolute -right-1.5 -top-1.5 grid h-5 w-5 place-items-center rounded-full bg-ok text-white shadow-sm"><Check size={12} strokeWidth={3} /></span>;
  // Trái (tiếng Pháp): nền đậm hơn, chữ to đậm, có loa. Phải (nghĩa): viền mảnh, nền thẻ, kèm nhãn ngữ cảnh.
  const the = (ben, dangChon, daXong, dangRung, nhay) => "relative flex min-h-[60px] w-full cursor-pointer items-center gap-2.5 rounded-2xl border-2 border-solid px-3 py-2.5 text-left font-sans transition-[border-color,background-color,box-shadow] disabled:cursor-default "
    + (daXong ? "border-ok/50 bg-ok-soft text-ok" : dangChon ? "border-primary bg-primary-soft text-primary ring-4 ring-primary/20" : ben === "trai" ? "border-transparent bg-surface2 text-ink hover:border-primary/60" : "border-line bg-surface text-ink hover:border-primary/60")
    + (dangRung ? " mcf-rung !border-danger !bg-danger-soft" : "") + (nhay ? " mcf-nay" : "");

  return (
    <KhungDang ten={tr("Nối cặp", "Associez", "Match the pairs")} hoiLai={hoiLai}
      huongDan={tr("Bấm một thẻ bên trái rồi thẻ hợp với nó bên phải.", "Touchez une carte à gauche puis sa paire à droite.", "Tap a card on the left, then its match on the right.")}>
      {/* Số cặp: chủ dự án yêu cầu hiện (11/12). */}
      <div className="mb-3 flex items-center gap-3">
        <div className="h-2 flex-1 overflow-hidden rounded-full bg-surface2">
          <div className="h-full rounded-full bg-ok transition-[width] duration-500" style={{ width: `${(xong.size / tu.length) * 100}%` }} />
        </div>
        <span className="shrink-0 text-xs font-extrabold text-soft">{tr(`${xong.size}/${tu.length} cặp`, `${xong.size}/${tu.length} paires`, `${xong.size}/${tu.length} pairs`)}</span>
      </div>
      <div className="grid grid-cols-2 gap-x-3 gap-y-2.5 sm:gap-x-5">
        <div className="grid content-start gap-2.5">
          {nhanCot.phap && !nhanCot.laNghia && <p className="m-0 text-xs font-extrabold text-soft">{nhanCot.phap}</p>}
          {trai.map((t) => {
            const k = khoa(t);
            return (
              <button key={k} type="button" lang="fr" onClick={() => bamTrai(t)} disabled={xong.has(k)} aria-pressed={chonT === t}
                className={the("trai", chonT === t, xong.has(k), rung?.[0] === k, vuaXong === k)}>
                {xong.has(k) && <DauXong />}
                <span aria-hidden="true" className={"grid h-7 w-7 shrink-0 place-items-center rounded-full " + (xong.has(k) ? "bg-ok/15" : "bg-primary-soft text-primary")}><Volume2 size={14} /></span>
                <span className="min-w-0 break-words text-base font-extrabold">{t.phap}</span>
              </button>
            );
          })}
        </div>
        <div className="grid content-start gap-2.5">
          {nhanCot.doi && !nhanCot.laNghia && <p className="m-0 text-xs font-extrabold text-soft">{nhanCot.doi}</p>}
          {phai.map((p) => {
            const k = khoa(p);
            return (
              <button key={k} type="button" onClick={() => bamPhai(p)} disabled={xong.has(k)} aria-pressed={chonP === p}
                lang={nhanCot.doiPhap ? "fr" : undefined} className={the("phai", chonP === p, xong.has(k), rung?.[1] === k, vuaXong === k)}>
                {xong.has(k) && <DauXong />}
                <span className="grid min-w-0 gap-1">
                  <span className="break-words text-sm font-bold">{p.nghia}</span>
                  {p.nguCanh && <span className={"w-fit rounded-full px-2 py-0.5 text-[11px] font-bold " + (xong.has(k) ? "bg-ok/15" : mauNhan(p.nguCanh))}>{p.nguCanh}</span>}
                </span>
              </button>
            );
          })}
        </div>
      </div>
      {nhac && !het && (
        <p role="status" className="m-0 mt-3 rounded-xl bg-danger-soft px-3 py-2 text-sm text-ink">
          <b lang="fr">{nhac.phap}</b>: {nhac.nghia}{nhac.nguCanh ? ` (${nhac.nguCanh.toLowerCase()})` : ""}. {tr("Thử lại nhé!", "Réessayez !", "Try again!")}
        </p>
      )}
      <div className="mt-3 flex items-center justify-between gap-2">
        <button type="button" onClick={xaoLai} className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-solid border-line bg-surface px-3 py-1.5 font-sans text-xs font-bold text-soft hover:border-primary hover:text-primary">
          <Shuffle size={13} /> {tr("Xáo lại", "Mélanger", "Shuffle")}
        </button>
        {het && <NutTiep onClick={() => onXong(sai)} />}
      </div>
    </KhungDang>
  );
}
