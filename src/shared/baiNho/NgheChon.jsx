import React, { useEffect, useMemo, useState } from "react";
import { Volume2, Headphones, BookOpen } from "lucide-react";
import { tr } from "../i18n.jsx";
import { phat } from "../amThanh.js";
import { docCau, NutNghe } from "../docCau.jsx";
import { KhungDang, NutTiep, BaoKetQua, ChamTienDo, PhuongAn, KhungDe } from "./chung.jsx";
import { MAU_O } from "../TheNoiDung.jsx";
import { nhieu, tron } from "./chonDang.js";

/* Dạng 2, nghe và chọn (`kieu` "nghe"): chỉ phát âm, không hiện chữ; chọn trong 4 thẻ, xen kẽ thẻ
 * chữ tiếng Pháp và thẻ nghĩa. Có nút nghe lại.
 * Kiểu "doc" (chỉ dùng khi hỏi lại): hiện tiếng Pháp kèm loa, chọn nghĩa.
 * Phím 1 đến 4 chọn phương án, Enter sang mục sau. */
export default function NgheChon({ tu, nhom, tatCa, nhanCot, onXong, hoiLai, kieu = "nghe" }) {
  const muc = useMemo(() => tu.map((t, i) => {
    const hienChu = kieu === "nghe" && i % 2 === 0;           // thẻ là chữ tiếng Pháp
    const hien = hienChu ? (x) => x.phap : (x) => x.nghia;
    return { t, hienChu, hien, pa: tron([t, ...nhieu(t, nhom, tatCa, hien)]) };
  }), [tu, nhom, tatCa, kieu]);
  const [k, setK] = useState(0);
  const [chon, setChon] = useState(null);
  const [sai, setSai] = useState([]);
  const m = muc[k];
  useEffect(() => { if (m) docCau(m.t.am); }, [k]); // eslint-disable-line react-hooks/exhaustive-deps

  const traLoi = (x) => {
    if (chon) return;
    setChon(x);
    const dung = x === m.t;
    phat(dung ? "dung" : "sai");
    if (!dung) setSai((s) => [...s, m.t]);
  };
  const tiep = () => {
    if (k + 1 >= muc.length) { onXong(sai); return; }
    setChon(null); setK(k + 1);
  };
  const onPhim = (e) => {
    if (!chon && /^[1-4]$/.test(e.key) && m.pa[+e.key - 1]) { e.preventDefault(); traLoi(m.pa[+e.key - 1]); }
    else if (chon && e.key === "Enter") { e.preventDefault(); tiep(); }
  };
  const laNghe = kieu === "nghe";
  const hoiNghia = !m.hienChu && !nhanCot.laNghia && nhanCot.doi ? `${nhanCot.doi}?` : tr("Nghĩa là gì?", "Quel sens ?", "What does it mean?");
  return (
    <KhungDang Icon={laNghe ? Headphones : BookOpen} mau={MAU_O.troi} ten={laNghe ? tr("Nghe và chọn", "Écoutez et choisissez", "Listen and choose") : tr("Đọc và chọn nghĩa", "Lisez et choisissez", "Read and choose")}
      hoiLai={hoiLai} onPhim={onPhim}
      huongDan={laNghe ? (m.hienChu ? tr("Bạn nghe thấy từ nào?", "Quel mot entendez-vous ?", "Which word do you hear?") : hoiNghia) : hoiNghia}>
      <ChamTienDo tong={muc.length} dang={k} />
      <KhungDe>
        {laNghe ? (
          <>
            <button type="button" onClick={() => docCau(m.t.am, { bam: true })} aria-label={tr("Nghe lại", "Réécouter", "Listen again")}
              className="grid h-16 w-16 cursor-pointer place-items-center rounded-full border-0 bg-primary text-on-primary shadow-lg ring-8 ring-primary/15 transition-transform hover:scale-105">
              <Volume2 size={28} />
            </button>
            <span className="text-xs font-bold text-soft">{tr("Bấm để nghe lại", "Touchez pour réécouter", "Tap to replay")}</span>
            {chon && <span lang="fr" className="mcf-cau-vao text-xl font-extrabold text-ink">{m.t.phap}</span>}
          </>
        ) : (
          <span className="flex items-center gap-1"><span lang="fr" className="text-2xl font-extrabold text-ink">{m.t.phap}</span><NutNghe cau={m.t.am} lon /></span>
        )}
      </KhungDe>
      <PhuongAn pa={m.pa} dung={m.t} chon={chon} hien={m.hien} lang={m.hienChu || nhanCot.doiPhap ? "fr" : undefined} onChon={traLoi} />
      {chon && chon !== m.t && <BaoKetQua dung={false}><span lang="fr">{m.t.phap}</span>: {m.t.nghia}</BaoKetQua>}
      {chon && <NutTiep onClick={tiep} />}
    </KhungDang>
  );
}
