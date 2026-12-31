import React, { useEffect, useState } from "react";
import { docLoiGiaiBai } from "../../shared/loiGiaiBai.js";
import { tr } from "../../shared/i18n.jsx";

/* Lời thoại của câu ghép trong bài Nghe (31/12/2026): lời giải mở đầu bằng dòng « Lời thoại », mỗi dòng sau là một
 * hội thoại. Hiện cho MỌI học viên sau khi nộp, đúng hay sai. `grade` chỉ trả lời giải kèm câu sai, nên câu đúng thì
 * hỏi loi_giai_bai (máy chủ chỉ trả cho người đã nộp). */
export const laLoiThoai = (chu) => /^\s*Lời thoại\s*\n/.test(String(chu || ""));

export default function LoiThoaiCau({ exId, questionId, chu }) {
  const [tai, setTai] = useState("");
  const co = laLoiThoai(chu);
  useEffect(() => {
    if (co) return undefined;
    let con = true;
    docLoiGiaiBai(exId).then((ds) => { if (con) setTai(ds[questionId] ?? ""); });
    return () => { con = false; };
  }, [exId, questionId, co]);
  const van = co ? chu : tai;
  if (!laLoiThoai(van)) return null;
  return (
    <div role="note" className="mt-4 rounded-2xl border border-solid border-line bg-surface2 px-4 py-3 text-left">
      <p className="m-0 text-sm font-extrabold text-ink">{tr("Lời thoại", "Transcription", "Transcript")}</p>
      {van.trim().split("\n").slice(1).map((dong) => <p key={dong} lang="fr" className="m-0 mt-2 text-sm leading-relaxed text-ink">{dong}</p>)}
    </div>
  );
}
