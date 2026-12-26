import React, { useEffect, useMemo, useRef, useState } from "react";
import { Loader2, Pause, Play, Sparkles } from "lucide-react";
import { tr } from "../../shared/i18n.jsx";
import { duongNghe } from "../../shared/baiNoi.js";
import { NHOM, TheLoi } from "../practice/LoiVietAI.jsx";
import { chuThuan, chiaDoan, LOAI_LOI } from "../../../supabase/functions/_shared/loiViet.js";
import { tenPhan } from "../../../supabase/functions/_shared/phanThiNoi.js";

/* Xem lại bài Nói dạng HỘI THOẠI (25/12): Giám khảo ↔ Bạn, từng phần, nghe lại từng lượt của mình; dưới câu có lỗi
 * là thẻ xanh « cách diễn đạt tự nhiên hơn ». Dữ liệu do máy chấm lưu trong phiếu: `kich_ban` (biên bản),
 * `loi` (đoạn trích có thật trong lời thí sinh) và `tu_nhien` ({ trich, cau }). Phiếu cũ không có `kich_ban` thì
 * nơi gọi giữ bố cục cũ. `nghe` thay được để trang xem thử có tiếng mà không đụng kho. */
const chuan = (s) => chuThuan(s).replace(/\s+/g, " ");

/* Mỗi lỗi, mỗi gợi ý thuộc về LƯỢT ĐẦU TIÊN của thí sinh có đoạn trích đó. */
export function chiaTheoLuot(kichBan, loi = [], tuNhien = []) {
  const phan = (kichBan ?? []).map((p) => ({ ...p, luot: p.luot.map((l) => ({ ...l, chu: chuan(l.chu ?? ""), loi: [], tuNhien: [] })) }));
  const cuaToi = phan.flatMap((p) => p.luot).filter((l) => l.ai === "hs");
  for (const [ten, ds] of [["loi", loi], ["tuNhien", tuNhien]]) {
    for (const x of ds ?? []) cuaToi.find((l) => l.chu.includes(x.trich))?.[ten].push(x);
  }
  return phan;
}

function LuotCuaToi({ l, dang, tai, onNghe }) {
  const [chon, setChon] = useState(null);
  return (
    <li className="ml-6 min-w-0 rounded-2xl bg-primary-soft p-3 sm:ml-10">
      <div className="flex min-h-8 items-center justify-between gap-2">
        <span className="text-xs font-extrabold text-primary">{tr("Bạn", "Vous", "You")}{l.go && <span className="font-bold text-soft"> ({tr("gõ bàn phím", "au clavier", "typed")})</span>}</span>
        {l.tep && (
          <button type="button" onClick={onNghe} data-nghe-luot
            className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full border-0 bg-surface px-3 font-sans text-xs font-bold text-primary hover:bg-primary hover:text-on-primary">
            {tai ? <Loader2 size={13} className="animate-spin" /> : dang ? <Pause size={13} /> : <Play size={13} />}
            {dang ? tr("Dừng", "Arrêter", "Stop") : tr("Nghe lại", "Réécouter", "Replay")}
          </button>
        )}
      </div>
      {l.chu ? (
        <p lang="fr" className="m-0 mt-1 whitespace-pre-line text-[15px] leading-7 text-ink">
          {chiaDoan(l.chu, l.loi).map((d, k) => d.loi == null ? <React.Fragment key={k}>{d.chu}</React.Fragment> : (
            <button key={k} type="button" onClick={() => setChon(chon === d.loi ? null : d.loi)} aria-pressed={chon === d.loi}
              className={`inline cursor-pointer rounded border-0 px-0.5 text-left font-sans text-[15px] text-ink underline decoration-wavy decoration-2 underline-offset-4 ${NHOM[LOAI_LOI[l.loi[d.loi].loai] ?? "ngu_phap"].mark} ${chon === d.loi ? "ring-2 ring-ink/40" : ""}`}>
              {d.chu}
            </button>
          ))}
        </p>
      ) : <p className="m-0 mt-1 text-sm italic text-soft">{tr("Máy không nghe ra lời ở lượt này.", "Aucune parole reconnue pour cette intervention.", "No speech recognised in this turn.")}</p>}
      {chon != null && l.loi[chon] && <div className="mt-2 rounded-xl border border-solid border-line bg-surface p-3"><TheLoi l={l.loi[chon]} /></div>}
      {l.tuNhien.map((x, i) => (
        <div key={i} data-tu-nhien className="mt-2 rounded-xl border border-solid border-ok/40 bg-ok-soft p-3">
          <p lang="fr" className="m-0 text-xs leading-relaxed text-soft">« {x.trich} »</p>
          <p className="m-0 mt-1 flex items-start gap-1.5 text-sm leading-relaxed text-ink">
            <Sparkles size={14} className="mt-1 shrink-0 text-ok" />
            <span>{tr("Cách diễn đạt tự nhiên hơn ở trình độ này:", "Plus naturel à ce niveau :", "More natural at this level:")} <strong lang="fr" className="text-ok">{x.cau}</strong></span>
          </p>
        </div>
      ))}
    </li>
  );
}

export default function KichBanNoi({ cap, kichBan, loi, tuNhien, nghe = duongNghe }) {
  const phan = useMemo(() => chiaTheoLuot(kichBan, loi, tuNhien), [kichBan, loi, tuNhien]);
  const am = useRef(null), lan = useRef(0);
  const [o, setO] = useState(null);         // tệp đang nghe
  const [tai, setTai] = useState(null);     // tệp đang xin đường nghe
  const [hong, setHong] = useState(false);
  const dung = () => { lan.current += 1; am.current?.pause(); am.current = null; setO(null); setTai(null); };
  useEffect(() => () => { lan.current += 1; am.current?.pause(); }, []);
  const bam = async (tep) => {
    const dangMo = o === tep || tai === tep;
    dung(); setHong(false);
    if (dangMo) return;
    const m = lan.current;
    setTai(tep);
    const url = await nghe(tep).catch(() => null);
    if (lan.current !== m) return;
    setTai(null);
    if (!url) { setHong(true); return; }
    const a = new Audio(url);
    am.current = a; setO(tep);
    a.onended = () => { if (am.current === a) dung(); };
    a.onerror = () => { if (am.current === a) { dung(); setHong(true); } };
    a.play().catch(() => { if (am.current === a) { dung(); setHong(true); } });
  };
  return (
    <div data-kich-ban className="grid gap-4">
      {hong && <p role="alert" className="m-0 rounded-xl bg-warn-soft p-3 text-sm font-semibold text-warn">{tr("Chưa mở được bản ghi của lượt này. Thử lại sau, hoặc nghe bản ghi cả buổi.", "Enregistrement indisponible. Réessayez plus tard ou écoutez l'enregistrement complet.", "Can't open this recording. Try again later or play the full one.")}</p>}
      {phan.some((p) => p.luot.some((l) => l.go)) && <p data-bao-go className="m-0 rounded-xl bg-surface2 p-3 text-sm text-ink">{tr("Bạn trả lời bằng bàn phím nên phần phát âm chưa được chấm thật. Muốn biết phát âm, hãy thi lại phần Nói với micro.", "Vous avez répondu au clavier : la prononciation n'a pas pu être évaluée. Repassez l'oral avec un micro pour la travailler.", "You typed your answers, so pronunciation wasn't really graded. Retake the speaking part with a mic to check it.")}</p>}
      {phan.map((p) => (
        <section key={p.so}>
          <h4 lang="fr" className="m-0 text-sm font-extrabold text-ink">{tenPhan(cap, p.so)}</h4>
          <ol className="m-0 mt-2 grid list-none gap-2 p-0">
            {p.luot.map((l, i) => l.ai === "hs"
              ? <LuotCuaToi key={i} l={l} dang={!!l.tep && o === l.tep} tai={!!l.tep && tai === l.tep} onNghe={() => bam(l.tep)} />
              : (
                <li key={i} className="mr-6 min-w-0 rounded-2xl bg-surface2 p-3 sm:mr-10">
                  <span className="text-xs font-extrabold text-soft">{tr("Giám khảo", "Examinatrice", "Examiner")}</span>
                  <p lang="fr" className="m-0 mt-1 text-[15px] leading-7 text-ink">{l.chu}</p>
                </li>
              ))}
          </ol>
        </section>
      ))}
    </div>
  );
}
