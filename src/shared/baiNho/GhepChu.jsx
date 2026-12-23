import React, { useMemo, useState } from "react";
import { Delete, RotateCcw, Puzzle } from "lucide-react";
import { tr } from "../i18n.jsx";
import { phat } from "../amThanh.js";
import { docCau } from "../docCau.jsx";
import { O_BAM, O_NGHI, KhungDang, NutTiep, NutChinh, NutPhu, BaoKetQua, ChamTienDo, KhungDe } from "./chung.jsx";
import { MAU_O } from "../TheNoiDung.jsx";
import { tron } from "./chonDang.js";
import { chuGhep } from "./phanTichBang.js";

/* Dạng 3, ghép chữ: hiện nghĩa, xếp các ô thành từ tiếng Pháp.
 *  · Từ tối đa 9 chữ cái: ô chữ cái, dấu cách giữ sẵn chỗ; thêm một ô dấu (é ↔ e, à ↔ a, ç ↔ c…)
 *    và một chữ lạ làm nhiễu.
 *  · Từ dài hơn: ô khoảng ba chữ cái mỗi ô (không ô nào vắt qua hai từ), thêm một ô nhiễu lấy từ từ khác.
 * Bàn phím: gõ chữ cái để lấy ô tương ứng, Backspace bỏ ô cuối, Enter kiểm tra rồi sang mục sau. */

const DOI_DAU = { e: "é", "é": "e", "è": "é", "ê": "è", a: "à", "à": "a", c: "ç", "ç": "c", u: "ù", "ù": "u", i: "î", "î": "i", o: "ô", "ô": "o" };
const PHU_AM = "bdfglmnprstv";
const AM_TIET = ["re", "ti", "on", "que", "ent", "ou", "ai", "ette"];

function chiaManh(chu) {
  const n = chu.length <= 3 ? 1 : Math.ceil(chu.length / 3);
  const ra = [];
  let dau = 0;
  for (let i = 0; i < n; i++) { const cuoi = Math.round(((i + 1) * chu.length) / n); ra.push(chu.slice(dau, cuoi)); dau = cuoi; }
  return ra;
}
export function dungO(v, tatCa = []) {
  const lien = v.replace(/\s+/g, "");
  const chuCai = [...lien];
  if (chuCai.length <= 9) {
    const o = chuCai.map((c) => ({ chu: c }));
    const thap = chuCai.map((c) => c.toLowerCase());
    const coDau = thap.filter((c) => DOI_DAU[c]);
    if (coDau.length) o.push({ chu: DOI_DAU[coDau[Math.floor(Math.random() * coDau.length)]], nhieu: true });
    if (chuCai.length > 3) {
      const la = [...PHU_AM].filter((c) => !thap.includes(c));
      if (la.length) o.push({ chu: la[Math.floor(Math.random() * la.length)], nhieu: true });
    }
    return { kieu: "chu", o: tron(o).map((x, i) => ({ ...x, id: i })), dich: lien };
  }
  const o = [];
  v.split(/\s+/).forEach((tu, w) => chiaManh(tu).forEach((m, i) => o.push({ chu: m, dau: w > 0 && i === 0 })));
  const khac = tatCa.map(chuGhep).filter((x) => x && x !== v).flatMap((x) => x.split(/\s+/).flatMap(chiaManh)).filter((m) => m.length >= 2 && !o.some((y) => y.chu === m));
  const them = khac.length ? khac[Math.floor(Math.random() * khac.length)] : AM_TIET.find((m) => !o.some((y) => y.chu === m));
  if (them) o.push({ chu: them, nhieu: true });
  return { kieu: "manh", o: tron(o).map((x, i) => ({ ...x, id: i })), dich: lien };
}

export default function GhepChu({ tu, tatCa, nhanCot, onXong, hoiLai }) {
  const muc = useMemo(() => tu.filter(chuGhep).map((t) => { const v = chuGhep(t); return { t, v, ...dungO(v, tatCa) }; }), [tu, tatCa]);
  const [k, setK] = useState(0);
  const [chon, setChon] = useState([]);       // id ô đã đặt, theo thứ tự
  const [kq, setKq] = useState(null);          // null | "dung" | "sai"
  const [rung, setRung] = useState(false);
  const [sai, setSai] = useState([]);
  const m = muc[k];
  const can = m.kieu === "chu" ? [...m.dich].length : m.o.filter((x) => !x.nhieu).length;
  const oCua = (id) => m.o.find((x) => x.id === id);

  const dat = (x) => { if (kq || chon.includes(x.id) || chon.length >= can) return; phat("bam"); setChon((c) => [...c, x.id]); };
  const bo = () => { if (!kq) setChon((c) => c.slice(0, -1)); };
  const kiem = () => {
    if (kq || chon.length < can) return;
    const dung = chon.map((id) => oCua(id).chu).join("") === m.dich;
    setKq(dung ? "dung" : "sai");
    phat(dung ? "dung" : "sai");
    docCau(m.t.am);
    if (!dung) { setSai((s) => [...s, m.t]); setRung(true); setTimeout(() => setRung(false), 450); }
  };
  const tiep = () => {
    if (k + 1 >= muc.length) { onXong(sai); return; }
    setChon([]); setKq(null); setK(k + 1);
  };
  const onPhim = (e) => {
    if (e.key === "Enter") { e.preventDefault(); if (kq) tiep(); else kiem(); return; }
    if (e.key === "Backspace") { e.preventDefault(); bo(); return; }
    if (m.kieu === "chu" && e.key.length === 1 && !e.ctrlKey && !e.metaKey) {
      const x = m.o.find((o) => !chon.includes(o.id) && o.chu === e.key) || m.o.find((o) => !chon.includes(o.id) && o.chu.toLowerCase() === e.key.toLowerCase());
      if (x) { e.preventDefault(); dat(x); }
    }
  };

  /* Ô trả lời: chế độ chữ cái dựng sẵn từng ô (dấu cách là khoảng trống); chế độ mảnh nối các mảnh. */
  let oTraLoi;
  if (m.kieu === "chu") {
    // Mỗi từ một khối: ở khổ 375 px chỉ xuống dòng GIỮA các từ, không cắt « savon » thành « sav » + « on ».
    let n = 0;
    oTraLoi = m.v.split(/\s+/).filter(Boolean).map((tuMot, j) => (
      <span key={j} className="flex flex-wrap gap-0.5 sm:gap-1">
        {[...tuMot].map((c, i) => {
          const id = chon[n++];
          return (
            <span key={i} className={"grid h-9 w-6 place-items-center rounded-lg border-2 border-solid text-base font-extrabold sm:h-10 sm:w-8 sm:text-lg "
              + (kq === "dung" ? "border-ok bg-ok-soft text-ok" : kq === "sai" ? "border-danger bg-danger-soft text-danger" : id != null ? "border-primary bg-primary-soft text-primary" : "border-dashed border-primary/40 bg-surface text-soft")}>
              {id != null ? oCua(id).chu : ""}
            </span>
          );
        })}
      </span>
    ));
  } else {
    oTraLoi = chon.length ? chon.map((id, i) => (
      <span key={i} className={"rounded-lg px-2 py-1.5 text-lg font-extrabold " + (oCua(id).dau ? "ml-3 " : "")
        + (kq === "dung" ? "bg-ok-soft text-ok" : kq === "sai" ? "bg-danger-soft text-danger" : "bg-primary-soft text-primary")}>{oCua(id).chu}</span>
    )) : <span className="py-1.5 text-sm text-soft">{tr("Bấm các ô bên dưới theo đúng thứ tự.", "Touchez les cases dans l'ordre.", "Tap the tiles below in order.")}</span>;
  }

  return (
    <KhungDang Icon={Puzzle} mau={MAU_O.tim} ten={tr("Ghép chữ", "Reconstituez le mot", "Build the word")} hoiLai={hoiLai} onPhim={onPhim}
      huongDan={tr("Xếp các ô thành từ tiếng Pháp. Có ô thừa.", "Formez le mot en français. Attention, il y a des cases en trop.", "Build the French word. Some tiles are extra.")}>
      <ChamTienDo tong={muc.length} dang={k} />
      <KhungDe>
        {!nhanCot.laNghia && nhanCot.doi && <span className="text-xs font-bold text-soft">{nhanCot.doi}</span>}
        <span className="text-xl font-extrabold text-ink" lang={nhanCot.doiPhap ? "fr" : undefined}>{m.t.nghia}</span>
        <div lang="fr" aria-live="polite" className={"flex min-h-[48px] flex-wrap items-center justify-center " + (m.kieu === "chu" ? "gap-x-3 gap-y-1" : "gap-1") + " " + (rung ? "mcf-rung" : "") + (kq === "dung" ? " mcf-nay" : "")}>{oTraLoi}</div>
      </KhungDe>
      <div lang="fr" className="flex flex-wrap justify-center gap-2">
        {m.o.map((x) => {
          const da = chon.includes(x.id);
          return (
            <button key={x.id} type="button" onClick={() => dat(x)} disabled={da || !!kq}
              className={O_BAM + " min-h-[48px] min-w-[48px] cursor-pointer px-3 py-2 text-lg font-extrabold transition-transform active:translate-y-0.5 disabled:cursor-default "
                + (da ? "border-line bg-surface2 text-transparent" : O_NGHI + " disabled:opacity-60")}>
              {x.chu}
            </button>
          );
        })}
      </div>
      {!kq && (
        <div className="mt-3 flex flex-wrap justify-end gap-2">
          <NutPhu onClick={bo} disabled={!chon.length}><Delete size={15} /> {tr("Xoá ô cuối", "Effacer", "Delete")}</NutPhu>
          <NutPhu onClick={() => setChon([])} disabled={!chon.length}><RotateCcw size={14} /> {tr("Xếp lại", "Recommencer", "Reset")}</NutPhu>
          <NutChinh onClick={kiem} disabled={chon.length < can}>{tr("Kiểm tra", "Vérifier", "Check")}</NutChinh>
        </div>
      )}
      {kq === "sai" && <BaoKetQua dung={false}>{tr("Đáp án:", "Réponse :", "Answer:")} <span lang="fr" className="font-extrabold">{m.v}</span></BaoKetQua>}
      {kq === "dung" && <BaoKetQua dung><span lang="fr">{m.v}</span></BaoKetQua>}
      {kq && <NutTiep onClick={tiep} />}
    </KhungDang>
  );
}
