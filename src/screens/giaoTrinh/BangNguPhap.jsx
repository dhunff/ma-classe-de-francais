import React, { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, Play, Square } from "lucide-react";
import { tr } from "../../shared/i18n.jsx";
import { docVaCho, dungDoc } from "../../shared/docCau.jsx";
import { phanTichBang } from "../../shared/baiNho/phanTichBang.js";
import BaiNho from "../../shared/baiNho/BaiNho.jsx";
import { toBang } from "../../shared/toNguPhap.js";
import { ChuTo, giuDau } from "./khungGT.jsx";

/* Bảng quy tắc của bài ngữ pháp Giáo trình (01/01/2027, chủ dự án: « học cách trình bày ngữ pháp từ sách En contexte »).
 * Bảng hiện TRỌN một lần, không chia nhóm như bảng từ vựng (phải thấy đủ sáu ngôi mới so được các đuôi); chủ ngữ màu
 * xanh, phần phải nhớ đỏ đậm, suy từ chính dữ liệu bảng (shared/toNguPhap.js). Bấm vào chữ tiếng Pháp là nghe. */

export const KhungQuyTac = ({ children }) => (
  <div className="grid min-w-0 gap-3.5 rounded-r-2xl border-0 border-l-4 border-solid border-primary bg-primary-soft/50 p-2 sm:p-4 [&>*]:!my-0 [&>*]:min-w-0">{children}</div>
);

export function BangNguPhap({ k }) {
  const pt = useMemo(() => phanTichBang(k), [k]);
  const to = useMemo(() => toBang(k), [k]);
  const { hang, cot, phap, dsTatCa, tuGoc, nhanCot, xep } = pt;
  const [dang, setDang] = useState(null);   // "i:j" ô đang đọc
  const [chay, setChay] = useState(false);
  const [lamBai, setLamBai] = useState(false);
  const luot = useRef(0);
  useEffect(() => () => { luot.current++; dungDoc(); }, []);
  const tu = useMemo(() => { const co = new Set(); return tuGoc.filter((t) => { const m = `${t.phap}|${t.nghia}`; return !co.has(m) && co.add(m); }); }, [tuGoc]);

  const dung = () => { luot.current++; dungDoc(); setChay(false); setDang(null); };
  const nghe = async (ds, ca) => {
    dung();
    const toi = luot.current;
    setChay(ca);
    for (const [i, j, cau] of ds) {
      setDang(`${i}:${j}`);
      await docVaCho(cau);
      if (luot.current !== toi) return;
      if (ca) await new Promise((r) => setTimeout(r, 450));
      if (luot.current !== toi) return;
    }
    setChay(false); setDang(null);
  };
  const dinh = cot.length >= 4;   // bảng rộng: cột đầu đứng yên khi vuốt ngang trên điện thoại

  return (
    <div>
      {k.tieuDe && <p className="m-0 mb-2 text-sm font-extrabold text-ink">{k.tieuDe}</p>}
      {lamBai && <BaiNho nhom={tu} tatCa={tu} nhanCot={nhanCot} xep={xep} onThoat={() => setLamBai(false)} onXong={() => setLamBai(false)} nhanTiep={tr("Về bảng", "Retour au tableau", "Back to the table")} />}
      <div className="overflow-x-auto rounded-xl border border-solid border-line bg-surface">
        <table className="w-full border-collapse text-sm leading-snug sm:text-[15px]">
          {cot.some(Boolean) && (
            <thead><tr>{cot.map((c, j) => <th key={j} scope="col" className={"border-0 bg-primary px-2 py-2 text-left text-sm font-bold text-on-primary sm:px-3.5 " + (dinh && j === 0 ? "sticky left-0 z-[1]" : "")}>{c}</th>)}</tr></thead>
          )}
          <tbody>
            {hang.map((h, i) => (
              <tr key={i} className="align-top">
                {h.map((o, j) => {
                  const cau = phap[i][j], manh = to.o[`${i}:${j}`];
                  const chu = manh ? <ChuTo manh={manh} /> : giuDau(o);
                  return (
                    <td key={j} className={"border-0 border-solid border-line px-2 py-2 text-ink sm:px-3.5 " + (j === 0 && String(o ?? "").length <= 16 ? (dinh ? "whitespace-nowrap " : "sm:whitespace-nowrap ") : "") + (i ? "border-t " : "") + (dang === `${i}:${j}` ? "bg-primary-soft " : dinh && j === 0 ? "bg-surface " : "") + (dinh && j === 0 ? "sticky left-0 z-[1]" : "")}>
                      {cau ? (
                        <button type="button" onClick={() => nghe([[i, j, cau]], false)} title={tr("Nghe", "Écouter", "Listen")}
                          className="m-0 inline cursor-pointer border-0 bg-transparent p-0 text-left font-sans text-sm font-medium sm:text-[15px] leading-snug text-ink decoration-primary decoration-dotted underline-offset-4 hover:underline">
                          <span lang="fr">{chu}</span>
                        </button>
                      ) : chu}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {(dsTatCa.length >= 2 || tu.length >= 3) && (
        <div className="mt-2 flex flex-wrap items-center gap-2">
          {dsTatCa.length > 0 && <p className="m-0 mr-auto text-xs text-soft">{tr("Bấm vào chữ tiếng Pháp để nghe.", "Touchez un mot français pour l'écouter.", "Tap a French word to hear it.")}</p>}
          {dsTatCa.length >= 2 && (
            <button type="button" onClick={() => (chay ? dung() : nghe(dsTatCa, true))} aria-pressed={chay}
              className="inline-flex min-h-[2.25rem] cursor-pointer items-center gap-1.5 rounded-full border border-solid border-line bg-surface px-3.5 py-1.5 font-sans text-xs font-bold text-primary hover:border-primary">
              {chay ? <Square size={12} /> : <Play size={12} />} {chay ? tr("Dừng", "Arrêter", "Stop") : tr("Nghe lần lượt", "Tout écouter", "Play all")}
            </button>
          )}
          {tu.length >= 3 && (
            <button type="button" onClick={() => { dung(); setLamBai(true); }}
              className="inline-flex min-h-[2.25rem] cursor-pointer items-center gap-1.5 rounded-full border-0 bg-primary px-4 py-1.5 font-sans text-xs font-bold text-on-primary">
              {tr("Luyện tập", "S'entraîner", "Practise")} <ArrowRight size={13} />
            </button>
          )}
        </div>
      )}
    </div>
  );
}
