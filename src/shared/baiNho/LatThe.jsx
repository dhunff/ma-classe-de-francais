import React, { useEffect, useState } from "react";
import { Eye, Check, RotateCcw } from "lucide-react";
import { tr } from "../i18n.jsx";
import { phat } from "../amThanh.js";
import { docCau, NutNghe } from "../docCau.jsx";
import { KhungDang } from "./chung.jsx";
import { khoa } from "./chonDang.js";

/* Dạng 7, lật thẻ nhanh: thẻ hiện tiếng Pháp (tự đọc), lật xem nghĩa rồi tự đánh giá « Nhớ » /
   « Chưa nhớ ». Từ « chưa nhớ » quay lại cuối hàng (tối đa hai lần) và được hỏi lại bằng dạng khác.
   Phím: Enter hoặc Space lật thẻ; sau khi lật, 1 = chưa nhớ, 2 = nhớ. */
export default function LatThe({ tu, nhanCot, onXong, hoiLai }) {
  const [hang, setHang] = useState(() => tu.map((t) => ({ t, lan: 0 })));
  const [lat, setLat] = useState(false);
  const [sai, setSai] = useState([]);
  const [daXong, setDaXong] = useState(0);
  const m = hang[0];
  useEffect(() => { if (m) docCau(m.t.am); }, [m]);

  const danhGia = (nho) => {
    phat(nho ? "dung" : "bam");
    if (!nho && !sai.some((x) => khoa(x) === khoa(m.t))) setSai((s) => [...s, m.t]);
    const sau = hang.slice(1);
    if (!nho && m.lan < 2) sau.push({ t: m.t, lan: m.lan + 1 });
    else setDaXong((d) => d + 1);
    setLat(false);
    if (!sau.length) { onXong(nho ? sai : (sai.some((x) => khoa(x) === khoa(m.t)) ? sai : [...sai, m.t])); return; }
    setHang(sau);
  };
  const onPhim = (e) => {
    if (!lat && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); setLat(true); }
    else if (lat && e.key === "1") { e.preventDefault(); danhGia(false); }
    else if (lat && e.key === "2") { e.preventDefault(); danhGia(true); }
  };
  if (!m) return null;
  return (
    <KhungDang ten={tr("Lật thẻ nhanh", "Cartes éclair", "Flashcards")} hoiLai={hoiLai} onPhim={onPhim}
      huongDan={tr("Nhớ nghĩa trong đầu, lật thẻ để kiểm tra rồi tự đánh giá thật lòng.", "Pensez au sens, retournez la carte, puis soyez honnête.", "Think of the meaning, flip, then rate yourself honestly.")}>
      <div className="mb-2 h-1.5 overflow-hidden rounded-full bg-line" aria-hidden="true">
        <div className="h-full rounded-full bg-ok transition-all duration-300" style={{ width: `${(daXong / (daXong + hang.length)) * 100}%` }} />
      </div>
      <div className="grid min-h-[140px] place-items-center gap-2 rounded-2xl border-2 border-solid border-line bg-surface p-4 text-center">
        <div className="flex items-center gap-1">
          <span lang="fr" className="text-2xl font-extrabold text-ink">{m.t.phap}</span><NutNghe cau={m.t.am} />
        </div>
        {lat ? (
          <p className="m-0 text-base font-bold text-primary" lang={nhanCot.doiPhap ? "fr" : undefined}>
            {!nhanCot.laNghia && nhanCot.doi && <span className="mr-1 text-sm font-semibold text-soft">{nhanCot.doi}:</span>}{m.t.nghia}
          </p>
        ) : (
          <button type="button" autoFocus onClick={() => setLat(true)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-dashed border-line bg-surface2 px-4 py-2 font-sans text-sm font-bold text-soft hover:border-primary hover:text-primary">
            <Eye size={15} /> {tr("Lật xem nghĩa", "Voir le sens", "Flip")}
          </button>
        )}
      </div>
      {lat && (
        <div className="mt-3 grid grid-cols-2 gap-2">
          <button type="button" onClick={() => danhGia(false)} aria-keyshortcuts="1"
            className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-solid border-danger/40 bg-danger-soft px-3 py-2.5 font-sans text-sm font-extrabold text-danger hover:border-danger">
            <RotateCcw size={15} /> {tr("Chưa nhớ", "Pas encore", "Not yet")}
          </button>
          <button type="button" autoFocus onClick={() => danhGia(true)} aria-keyshortcuts="2"
            className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-solid border-ok/40 bg-ok-soft px-3 py-2.5 font-sans text-sm font-extrabold text-ok hover:border-ok">
            <Check size={15} strokeWidth={3} /> {tr("Nhớ rồi", "Je sais", "Got it")}
          </button>
        </div>
      )}
    </KhungDang>
  );
}
