import React, { useState } from "react";
import { ChevronDown, Lightbulb, AudioLines } from "lucide-react";
import { tr } from "../../shared/i18n.jsx";
import { goiYNoi } from "../../content/noi/goiYNoi.js";

/* Gợi ý cho một câu NÓI (17/12): đóng sẵn, bấm mới mở. Nhãn và lời dặn tiếng Việt, câu mẫu tiếng Pháp.
   Không lưu gì, không gọi mạng; mở hay không không ảnh hưởng điểm. */
const chu = (o) => (o ? tr(o.vi, o.fr, o.en) : "");

export default function GoiYNoi({ ex, q, i = 0 }) {
  const [mo, setMo] = useState(false);
  const g = goiYNoi(ex, q, i);
  if (!g) return null;
  const Icon = g.dang === "phatAm" ? AudioLines : Lightbulb;
  return (
    <div className="rounded-2xl border border-solid border-line bg-surface">
      <button type="button" onClick={() => setMo((x) => !x)} aria-expanded={mo}
        className="flex w-full cursor-pointer items-center gap-2 rounded-2xl border-0 bg-transparent px-3 py-2 text-left font-sans text-sm font-bold text-ink">
        <Icon size={16} className="shrink-0 text-warn" />
        <span className="flex-1">{chu(g.nhan)}</span>
        <ChevronDown size={16} className={"shrink-0 text-soft transition-transform" + (mo ? " rotate-180" : "")} />
      </button>
      {mo && (
        <div className="grid gap-2.5 border-0 border-t border-solid border-line px-3 pb-3 pt-2.5 text-sm leading-relaxed">
          {g.dan && (
            <ol lang="fr" className="m-0 flex flex-wrap items-center gap-1.5 p-0" style={{ listStyle: "none" }}>
              {g.dan.map((d, k) => (
                <li key={k} className="flex items-center gap-1.5">
                  {k > 0 && <span aria-hidden className="text-soft">›</span>}
                  <span className="rounded-full bg-primary-soft px-2.5 py-0.5 text-[13px] font-bold text-primary">{d}</span>
                </li>
              ))}
            </ol>
          )}
          {g.cau && (
            <ul lang="fr" className="m-0 grid gap-1 p-0" style={{ listStyle: "none" }}>
              {g.cau.map((c, k) => <li key={k} className="rounded-xl bg-surface2 px-3 py-1.5 font-semibold italic text-ink">{c}</li>)}
            </ul>
          )}
          {g.dong && (
            <ul className="m-0 grid gap-1.5 pl-5">
              {g.dong.map((d, k) => <li key={k} className="text-ink">{chu(d)}</li>)}
            </ul>
          )}
          {g.vi && <p className="m-0 text-[13px] text-soft">{chu(g.vi)}</p>}
        </div>
      )}
    </div>
  );
}
