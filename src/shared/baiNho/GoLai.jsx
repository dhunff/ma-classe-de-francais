import React, { useEffect, useMemo, useRef, useState } from "react";
import { Lightbulb, Keyboard } from "lucide-react";
import { tr } from "../i18n.jsx";
import { phat } from "../amThanh.js";
import { docCau, NutNghe } from "../docCau.jsx";
import { KhungDang, NutTiep, NutChinh, NutPhu, BaoKetQua, ChamTienDo, KhungDe, mauNhan } from "./chung.jsx";
import { MAU_O } from "../TheNoiDung.jsx";
import { bienThe, chamGo } from "./phanTichBang.js";

/* Dạng 4, gõ lại từ: hiện nghĩa và phát âm, gõ từ tiếng Pháp.
 * Chấm mềm (chamGo): bỏ qua hoa/thường, khoảng trắng thừa, dấu câu cuối. Chỉ sai dấu thì báo
 * « gần đúng, chú ý dấu » và vẫn tính đúng; thiếu mạo từ cũng vậy (nhắc nhớ mạo từ).
 * « Gợi ý » mở dần từng chữ cái của cách viết đầu tiên; mở từ nửa số chữ trở lên thì tính là sai. */
export default function GoLai({ tu, nhanCot, onXong, hoiLai }) {
  const muc = useMemo(() => tu.map((t) => ({ t, v: bienThe(t.phap)[0] || t.phap })), [tu]);
  const [k, setK] = useState(0);
  const [go, setGo] = useState("");
  const [goiY, setGoiY] = useState(0);
  const [kq, setKq] = useState(null);         // null | dung | dau | maoTu | sai
  const [sai, setSai] = useState([]);
  const o = useRef(null);
  const m = muc[k];
  useEffect(() => { docCau(m.t.am); o.current?.focus({ preventScroll: true }); }, [k]); // eslint-disable-line react-hooks/exhaustive-deps

  const kiem = () => {
    if (kq || !go.trim()) return;
    let r = chamGo(go, m.t);
    if (r !== "sai" && goiY * 2 >= m.v.replace(/\s/g, "").length) r = "goiY";
    setKq(r);
    const dung = r === "dung" || r === "dau" || r === "maoTu";
    phat(dung ? "dung" : "sai");
    if (!dung) setSai((s) => [...s, m.t]);
  };
  const tiep = () => {
    if (k + 1 >= muc.length) { onXong(sai); return; }
    setGo(""); setGoiY(0); setKq(null); setK(k + 1);
  };
  const onPhim = (e) => {
    if (e.key !== "Enter") return;
    e.preventDefault();
    if (kq) tiep(); else kiem();
  };
  const loDan = m.v.slice(0, goiY) + (goiY < m.v.length ? "…" : "");
  return (
    <KhungDang Icon={Keyboard} mau={MAU_O.cam} ten={tr("Gõ lại từ", "Écrivez le mot", "Type the word")} hoiLai={hoiLai} onPhim={onPhim}
      huongDan={tr("Nghe, đọc nghĩa rồi gõ từ tiếng Pháp. Nhấn Enter để kiểm tra.", "Écoutez, lisez le sens, puis écrivez le mot. Entrée pour vérifier.", "Listen, read the meaning, type the French. Enter to check.")}>
      <ChamTienDo tong={muc.length} dang={k} />
      <KhungDe>
        {!nhanCot.laNghia && nhanCot.doi && <span className="text-xs font-bold text-soft">{nhanCot.doi}</span>}
        <span className="flex flex-wrap items-center justify-center gap-1 text-xl font-extrabold text-ink"><span lang={nhanCot.doiPhap ? "fr" : undefined}>{m.t.nghia}</span><NutNghe cau={m.t.am} lon /></span>
        {m.t.nguCanh && <span className={"rounded-full px-2.5 py-0.5 text-xs font-bold " + mauNhan(m.t.nguCanh)}>{m.t.nguCanh}</span>}
      </KhungDe>
      <input ref={o} lang="fr" value={go} onChange={(e) => setGo(e.target.value)} readOnly={!!kq} autoComplete="off" autoCapitalize="off" spellCheck={false}
        aria-label={tr("Từ tiếng Pháp", "Mot en français", "French word")} placeholder={tr("Gõ từ tiếng Pháp…", "Écrivez en français…", "Type in French…")}
        className={"w-full rounded-2xl border-2 border-solid bg-surface px-4 py-3.5 text-center font-sans text-xl font-bold text-ink outline-none transition-[border-color,box-shadow] "
          + (kq === "dung" || kq === "dau" || kq === "maoTu" ? "border-ok" : kq ? "border-danger" : "border-line focus:border-primary focus:ring-4 focus:ring-primary/15")} />
      {goiY > 0 && !kq && <p lang="fr" className="m-0 mt-2 text-sm font-bold tracking-wide text-primary">{loDan}</p>}
      {!kq && (
        <div className="mt-3 flex flex-wrap justify-end gap-2">
          <NutPhu onClick={() => { setGoiY((g) => Math.min(g + 1, m.v.length)); o.current?.focus(); }} disabled={goiY >= m.v.length}>
            <Lightbulb size={15} /> {tr("Gợi ý", "Indice", "Hint")}
          </NutPhu>
          <NutChinh onClick={kiem} disabled={!go.trim()}>{tr("Kiểm tra", "Vérifier", "Check")}</NutChinh>
        </div>
      )}
      {kq === "dung" && <BaoKetQua dung><span lang="fr">{m.t.phap}</span></BaoKetQua>}
      {kq === "dau" && <BaoKetQua dung>{tr("Gần đúng, chú ý dấu:", "Presque, attention aux accents :", "Almost, mind the accents:")} <span lang="fr" className="font-extrabold">{m.v}</span></BaoKetQua>}
      {kq === "maoTu" && <BaoKetQua dung>{tr("Đúng, nhớ học kèm mạo từ:", "Oui, retenez aussi l'article :", "Right, remember the article:")} <span lang="fr" className="font-extrabold">{m.v}</span></BaoKetQua>}
      {kq === "goiY" && <BaoKetQua dung={false}>{tr("Bạn đã xem gần hết gợi ý, nhớ ôn lại từ này:", "Vous avez vu presque tout l'indice, révisez ce mot :", "You used most of the hint, review this word:")} <span lang="fr" className="font-extrabold">{m.v}</span></BaoKetQua>}
      {kq === "sai" && <BaoKetQua dung={false}>{tr("Đáp án:", "Réponse :", "Answer:")} <span lang="fr" className="font-extrabold">{m.t.phap}</span></BaoKetQua>}
      {kq && <NutTiep onClick={tiep} />}
    </KhungDang>
  );
}
