import React, { useMemo, useState } from "react";
import { tr } from "../i18n.jsx";
import { phat } from "../amThanh.js";
import { docCau } from "../docCau.jsx";
import { KhungDang, NutTiep, BaoKetQua, ChamTienDo, PhuongAn } from "./chung.jsx";
import { nhieu, tron, dienDuoc } from "./chonDang.js";
import { bienThe } from "./phanTichBang.js";

/* Dạng 6, điền vào câu: chỉ có khi bảng có câu ví dụ chứa đúng từ (t.viDu, xem phanTichBang).
   Câu khuyết từ đó, chọn từ đúng trong 4 phương án; trả lời xong thì đọc cả câu. Phím 1 đến 4, Enter. */
export default function DienCau({ tu, nhom, tatCa, onXong, hoiLai }) {
  const muc = useMemo(() => tu.filter(dienDuoc).map((t) => {
    // Chữ đầu của mọi phương án theo đúng kiểu hoa/thường của chỗ trống, để không lộ đáp án.
    const k0 = t.viDu.khop[0];
    const kieu = (s) => (k0 === k0.toUpperCase() ? s.charAt(0).toUpperCase() : s.charAt(0).toLowerCase()) + s.slice(1);
    const hien = (x) => (x === t ? t.viDu.khop : kieu(bienThe(x.phap)[0] || x.phap));
    return { t, hien, pa: tron([t, ...nhieu(t, nhom, tatCa, hien)]) };
  }), [tu, nhom, tatCa]);
  const [k, setK] = useState(0);
  const [chon, setChon] = useState(null);
  const [sai, setSai] = useState([]);
  const m = muc[k];

  const traLoi = (x) => {
    if (chon) return;
    setChon(x);
    const dung = x === m.t;
    phat(dung ? "dung" : "sai");
    if (!dung) setSai((s) => [...s, m.t]);
    setTimeout(() => docCau(m.t.viDu.cau), 350);
  };
  const tiep = () => {
    if (k + 1 >= muc.length) { onXong(sai); return; }
    setChon(null); setK(k + 1);
  };
  const onPhim = (e) => {
    if (!chon && /^[1-4]$/.test(e.key) && m.pa[+e.key - 1]) { e.preventDefault(); traLoi(m.pa[+e.key - 1]); }
    else if (chon && e.key === "Enter") { e.preventDefault(); tiep(); }
  };
  const v = m.t.viDu;
  return (
    <KhungDang ten={tr("Điền vào câu", "Complétez la phrase", "Fill the gap")} hoiLai={hoiLai} onPhim={onPhim}
      huongDan={tr("Chọn từ còn thiếu trong câu.", "Choisissez le mot qui manque.", "Choose the missing word.")}>
      <ChamTienDo tong={muc.length} dang={k} />
      <p lang="fr" className="m-0 mb-3 rounded-xl bg-surface px-3 py-3 text-lg font-bold leading-relaxed text-ink">
        {v.truoc}
        <span className={"mx-0.5 inline-block min-w-[4.5rem] rounded-md border-0 border-b-2 border-solid px-1 text-center " + (!chon ? "border-primary text-transparent" : chon === m.t ? "border-ok bg-ok-soft text-ok" : "border-danger bg-danger-soft text-danger")}>
          {chon ? v.khop : "…"}
        </span>
        {v.sau}
      </p>
      {m.t.nghia && <p className="m-0 -mt-1 mb-3 text-sm text-soft">{tr("Gợi ý nghĩa", "Sens", "Meaning")}: <span className="font-semibold text-ink">{m.t.nghia}</span></p>}
      <PhuongAn pa={m.pa} dung={m.t} chon={chon} hien={m.hien} lang="fr" onChon={traLoi} />
      {chon && chon !== m.t && <BaoKetQua dung={false}><span lang="fr">{v.khop}</span>: {m.t.nghia}</BaoKetQua>}
      {chon && <NutTiep onClick={tiep} />}
    </KhungDang>
  );
}
