import React, { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, BookOpen, Headphones, Mic, PenLine, Play, Square } from "lucide-react";
import { tr } from "../../shared/i18n.jsx";
import { docVaCho, dungDoc } from "../../shared/docCau.jsx";
import { phanTichBang } from "../../shared/baiNho/phanTichBang.js";
import BaiNho from "../../shared/baiNho/BaiNho.jsx";
import { toBang } from "../../shared/toNguPhap.js";
import { coChuViet } from "../../shared/biaBai.js";
import { ChuTo, giuDau } from "./khungGT.jsx";

/* Bảng quy tắc của bài ngữ pháp Giáo trình (01/01/2027, chủ dự án: « học cách trình bày ngữ pháp từ sách En contexte »).
 * Bảng hiện TRỌN một lần, không chia nhóm như bảng từ vựng (phải thấy đủ sáu ngôi mới so được các đuôi); chủ ngữ màu
 * xanh, phần phải nhớ đỏ đậm, suy từ chính dữ liệu bảng (shared/toNguPhap.js). Bấm vào chữ tiếng Pháp là nghe. */

export const KhungQuyTac = ({ children }) => (
  <div className="grid min-w-0 gap-3.5 rounded-r-2xl border-0 border-l-4 border-solid border-primary bg-primary-soft/50 p-2 sm:p-4 [&>*]:!my-0 [&>*]:min-w-0">{children}</div>
);

/* Bảng chỉ để đọc hoặc tra (01/01/2027, chủ dự án: « thiết kế lại giống phần en contexte »): bảng « Ôn lại », bảng bẫy,
 * tiêu chí chấm… Cùng đầu cột xanh với BangNguPhap. Điện thoại: mỗi dòng thành một ô có nhãn cột, không phải vuốt ngang;
 * bảng tiếng Pháp (lịch tuần, thực đơn) là tài liệu nên giữ nguyên dạng bảng. Ô « Chủ đề 7: a, b • Chủ đề 9: c » tách
 * dòng kèm nhãn chủ đề. Bảng dài mở đầu bằng tên kỹ năng thì chia theo Nghe, Đọc, Viết, Nói. */
const KY = [[/^Nghe/, Headphones], [/^Đọc/, BookOpen], [/^Viết/, PenLine], [/^Nói/, Mic]];
function OTra({ o }) {
  const ds = String(o ?? "").split(" • "), muc = ds.map((x) => /^(Chủ đề \d|Phần 0|Khối B): ([\s\S]+)$/.exec(x));
  if (muc.every(Boolean)) return (
    <span className="grid gap-1.5">
      {muc.map((m, i) => <span key={i} className="flex items-start gap-2"><span className="shrink-0 rounded-full bg-primary-soft px-2 py-0.5 text-xs font-bold text-primary">{m[1]}</span><span className="min-w-0">{giuDau(m[2])}</span></span>)}
    </span>
  );
  return ds.length > 1 ? <span className="grid gap-1">{ds.map((x, i) => <span key={i}>{giuDau(x)}</span>)}</span> : giuDau(o);
}
export function BangTra({ k }) {
  const cot = k.cot || [], xep = cot.some(coChuViet);
  const theoKy = k.hang.length >= 8 && k.hang.every((h) => KY.some(([re]) => re.test(h[0])));
  const kyCua = (h) => String(h[0]).split(/[\s:]/)[0];
  const nhom = [];
  for (const h of k.hang) {
    const ten = theoKy ? kyCua(h) : null, cuoi = nhom[nhom.length - 1];
    const dong = theoKy ? [String(h[0]).slice(ten.length).replace(/^[:\s]+/, "").replace(/^./, (c) => c.toUpperCase()) || ten, ...h.slice(1)] : h;
    if (cuoi && cuoi.ten === ten) cuoi.hang.push(dong); else nhom.push({ ten, hang: [dong] });
  }
  const dauNhom = (ten) => { const Icon = KY.find(([re]) => re.test(ten))[1]; return <span className="inline-flex items-center gap-2"><Icon size={15} /> {ten}</span>; };
  return (
    <div>
      {k.tieuDe && <p className="m-0 mb-2 text-sm font-extrabold text-ink">{k.tieuDe}</p>}
      <div className={`overflow-x-auto rounded-xl border border-solid border-line bg-surface ${xep ? "hidden sm:block" : ""}`}>
        <table className="w-full border-collapse text-[15px] leading-snug">
          {cot.some(Boolean) && <thead><tr>{cot.map((c, j) => <th key={j} scope="col" className="border-0 bg-primary px-3.5 py-2 text-left text-sm font-bold text-on-primary">{c}</th>)}</tr></thead>}
          {nhom.map((n, g) => (
            <tbody key={g}>
              {n.ten && <tr><th colSpan={cot.length} scope="rowgroup" className="border-0 bg-primary-soft px-3.5 py-2 text-left text-sm font-extrabold text-primary">{dauNhom(n.ten)}</th></tr>}
              {n.hang.map((h, i) => (
                <tr key={i} className="align-top">
                  {h.map((o, j) => <td key={j} className={`border-0 border-solid border-line px-3.5 py-2.5 text-ink ${i || (g && !n.ten) ? "border-t" : ""} ${j === 0 ? "font-bold" : ""} ${j < 2 && String(o ?? "").length <= 18 ? "whitespace-nowrap" : ""}`}><OTra o={o} /></td>)}
                </tr>
              ))}
            </tbody>
          ))}
        </table>
      </div>
      {xep && (
        <div className="grid gap-2.5 sm:hidden">
          {nhom.map((n, g) => (
            <React.Fragment key={g}>
              {n.ten && <p className="m-0 mt-1 text-sm font-extrabold text-primary">{dauNhom(n.ten)}</p>}
              {n.hang.map((h, i) => (
                <dl key={i} className="m-0 overflow-hidden rounded-xl border border-solid border-line bg-surface text-[15px] leading-snug text-ink">
                  <dt className="sr-only">{cot[0]}</dt>
                  <dd className="m-0 bg-primary px-3.5 py-2 font-bold text-on-primary">{giuDau(h[0])}</dd>
                  {h.slice(1).map((o, j) => String(o ?? "").trim() && (
                    <div key={j} className="px-3.5 py-2">
                      {cot[j + 1] && <dt className="mb-0.5 text-xs font-bold text-soft">{cot[j + 1]}</dt>}
                      <dd className="m-0"><OTra o={o} /></dd>
                    </div>
                  ))}
                </dl>
              ))}
            </React.Fragment>
          ))}
        </div>
      )}
    </div>
  );
}

/* `toMau`: tô chủ ngữ và đuôi cần nhớ, chỉ hợp với bài ngữ pháp. */
export function BangNguPhap({ k, toMau = true }) {
  const pt = useMemo(() => phanTichBang(k), [k]);
  const to = useMemo(() => (toMau ? toBang(k) : { o: {} }), [k, toMau]);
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
      const doc = await docVaCho(cau, 0.9, { bam: true });
      if (luot.current !== toi) return;
      if (ca && doc) await new Promise((r) => setTimeout(r, 450));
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
