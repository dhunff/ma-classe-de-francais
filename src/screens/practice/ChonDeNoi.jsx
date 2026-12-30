import React from "react";
import { ArrowRight } from "lucide-react";
import { tr } from "../../shared/i18n.jsx";

/* Hai đề vừa bốc ở phần độc thoại (31/12/2026): đọc cả hai rồi bấm chọn một, đề kia ẩn đi. Luật ở shared/bocThe.js. */
export default function ChonDeNoi({ de, tien, mau, khoa = false, onChon }) {
  return (
    <div>
      <p className="m-0 mb-3 text-sm leading-relaxed text-soft">{tr("Đọc cả hai đề rồi bấm vào đề bạn muốn nói. Chưa ghi âm thì vẫn đổi lại được.", "Lisez les deux sujets, puis touchez celui que vous choisissez. Vous pouvez encore changer avant d'enregistrer.", "Read both topics, then tap the one you choose. You can still switch before recording.")}</p>
      <div className="grid gap-3">
        {de.map((q) => (
          <button key={q.id} type="button" disabled={khoa} onClick={() => onChon(q.id)}
            className="grid w-full cursor-pointer gap-3 rounded-2xl border border-solid border-line bg-surface px-4 py-4 text-left font-sans text-ink transition-colors hover:bg-surface2 disabled:cursor-default disabled:opacity-60">
            <span lang="fr" className="text-base font-medium leading-relaxed">{q.prompt.slice(tien.length).trim()}</span>
            <span className="inline-flex items-center gap-1.5 text-sm font-extrabold" style={{ color: mau }}>{tr("Chọn đề này", "Choisir ce sujet", "Choose this topic")} <ArrowRight size={15} /></span>
          </button>
        ))}
      </div>
    </div>
  );
}
