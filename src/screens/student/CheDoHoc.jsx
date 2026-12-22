import React, { useEffect, useMemo, useRef, useState } from "react";
import { Volume2, ArrowRight, Repeat, Check, X, Mic, Heart, MessageCircleQuestion, BookmarkPlus, Lightbulb, Play } from "lucide-react";
import { tr } from "../../shared/i18n.jsx";
import { phat } from "../../shared/amThanh.js";
import { Leon } from "../../shared/leon.jsx";
import { SU_KIEN_HOI_LEON } from "../../shared/HoiLeon.jsx";
import { MUC_BO } from "../../shared/mauBo.js";
import { soGo, nhanGo, soanLuot, coDungTu, tron, goDuoc, boMao, chuanThe } from "../../shared/hocThe.js";

/* Các chế độ học của một bộ Flashcard ngoài lật thẻ (22/12, theo mẫu chủ dự án gửi): trắc nghiệm, nghe rồi gõ, điền
 * vào câu, gõ từ, tổng hợp, chữ rơi, đặt câu. Luật soạn câu và chấm chữ ở shared/hocThe.js (npm run check:hocthe).
 *
 * KHÔNG chế độ nào ở đây ghi lịch ôn SM-2: chỉ « Lật thẻ » ghi, vì chỉ ở đó người học nói mình nhớ tới đâu. Đoán
 * trúng một trong bốn phương án mà bị đẩy lịch ôn ra xa mười ngày thì lịch thành sai. */

const NUT = "inline-flex cursor-pointer items-center justify-center gap-2 rounded-2xl border-0 px-5 py-3 font-sans text-sm font-extrabold transition-transform active:scale-[0.97] disabled:cursor-default disabled:opacity-50";
const NUT_VIEN = "inline-flex cursor-pointer items-center justify-center gap-2 rounded-2xl border border-solid border-line bg-surface px-4 py-3 font-sans text-sm font-bold text-ink transition-colors hover:border-primary hover:text-primary";
const O_GO = "w-full rounded-2xl border-2 border-solid border-line bg-surface2 px-4 py-3.5 font-sans text-lg font-bold text-ink outline-none focus:border-primary";
const Nhan = ({ children }) => <p className="m-0 text-sm font-bold opacity-80">{children}</p>;
/* Khối câu hỏi mang màu của bộ (biến --nen do LuyenBoThe đặt), cùng giọng với tấm thẻ lật; chữ luôn MUC_BO. */
const KhoiHoi = ({ children }) => <div className="grid justify-items-center gap-2 rounded-2xl px-5 py-7 text-center max-sm:py-5" style={{ background: "var(--nen)", color: MUC_BO }}>{children}</div>;

/* Tờ giấy trắng chứa bài, cùng chỗ và cùng dáng với tấm thẻ lật. */
export const To = ({ children, className = "" }) => (
  <div className={"relative flex h-full min-h-[21rem] w-full flex-col justify-center gap-4 rounded-[1.75rem] bg-surface p-5 text-ink shadow-[0_14px_30px_rgba(27,32,51,0.14)] max-sm:p-3.5 " + className}>{children}</div>
);

function KetQuaGo({ kq, the }) {
  const dung = nhanGo(kq);
  return (
    <div role="status" className={"mcf-cau-vao flex items-start gap-3 rounded-2xl px-4 py-3 text-sm " + (dung ? "bg-ok-soft" : "bg-danger-soft")}>
      <span className={"mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full text-white " + (dung ? "bg-ok" : "bg-danger")}>{dung ? <Check size={15} strokeWidth={3} /> : <X size={15} strokeWidth={3} />}</span>
      <span className="min-w-0">
        <span lang="fr" className="block text-lg font-extrabold text-ink">{the.matTruoc}</span>
        <span className="block text-ink">{the.matSau}</span>
        {kq === "thieu_mao" && <span className="mt-1 block font-semibold text-ink">{tr("Đúng từ rồi, nhớ học kèm mạo từ nhé.", "Bon mot, pensez à l'article.", "Right word, remember the article too.")}</span>}
        {kq === "dau" && <span className="mt-1 block font-semibold text-ink">{tr("Gần đúng: chỉ sai dấu.", "Presque : attention aux accents.", "Almost: check the accents.")}</span>}
      </span>
    </div>
  );
}

/* Hàng chữ có dấu: bàn phím Việt gõ « ç », « œ », « î » khó. */
const DAU = ["é", "è", "ê", "à", "â", "ç", "î", "ï", "ô", "ù", "û", "œ"];
function HangDau({ onChon }) {
  return (
    <div className="flex flex-wrap gap-1.5" aria-label={tr("Chữ có dấu", "Lettres accentuées", "Accented letters")}>
      {DAU.map((c) => (
        <button key={c} type="button" lang="fr" onMouseDown={(e) => e.preventDefault()} onClick={() => onChon(c)}
          className="grid h-9 w-9 cursor-pointer place-items-center rounded-xl border border-solid border-line bg-surface font-sans text-base font-bold text-ink hover:border-primary hover:text-primary">{c}</button>
      ))}
    </div>
  );
}

/* Một câu của lượt. `onXong(dung)` gọi khi người học bấm « Tiếp » (hoặc tự sang sau câu đúng). */
function MotCau({ cau, doc, dam, onXong }) {
  const { kieu, the } = cau;
  const chon = kieu === "quiz" || kieu === "dien";
  const [tra, setTra] = useState(null);       // phương án đã chọn (chỉ số) hoặc kết quả gõ
  const [go, setGo] = useState("");
  const [goiY, setGoiY] = useState(false);
  const o = useRef(null);
  const xongRoi = tra != null;
  const dung = xongRoi && (chon ? tra === cau.dung : nhanGo(tra));

  useEffect(() => { if (kieu === "nghe") { const h = setTimeout(() => doc(the.matTruoc), 250); return () => clearTimeout(h); } return undefined; }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (!chon) o.current?.focus({ preventScroll: true }); }, [chon]);
  const goi = useRef(null); goi.current = () => onXong(dung);
  /* Đúng thì tự sang câu sau, sai thì đứng lại để đọc đáp án. */
  useEffect(() => { if (!xongRoi || !dung) return undefined; const h = setTimeout(() => goi.current(), kieu === "dien" ? 1900 : 1200); return () => clearTimeout(h); }, [xongRoi, dung, kieu]);

  const traLoi = (v, ok) => { setTra(v); phat(ok ? "dung" : "sai"); if (kieu !== "nghe") doc(kieu === "dien" ? the.viDu : the.matTruoc); };
  const nopGo = (e) => { e?.preventDefault(); if (xongRoi) { onXong(dung); return; } if (!go.trim()) return; const k = soGo(go, the.matTruoc); traLoi(k, nhanGo(k)); };

  const phim = useRef(null);
  phim.current = (e) => {
    /* Bảng thống kê đang che bài: phím số không được trả lời câu bên dưới. */
    if (document.querySelector("[data-thong-ke]") || /INPUT|TEXTAREA|SELECT/.test(e.target?.tagName || "")) return;
    if (chon && !xongRoi && /^[1-4]$/.test(e.key) && cau.pa[+e.key - 1] != null) { e.preventDefault(); traLoi(+e.key - 1, +e.key - 1 === cau.dung); }
    else if (xongRoi && e.key === "Enter" && e.target?.tagName !== "BUTTON") { e.preventDefault(); onXong(dung); }
  };
  useEffect(() => { const k = (e) => phim.current(e); window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k); }, []);

  const themChu = (c) => { const el = o.current; const i = el?.selectionStart ?? go.length, j = el?.selectionEnd ?? i; setGo(go.slice(0, i) + c + go.slice(j)); requestAnimationFrame(() => { el?.focus(); el?.setSelectionRange(i + 1, i + 1); }); };

  return (
    <To className="mcf-cau-vao">
      {kieu === "quiz" && (
        <KhoiHoi>
          <Nhan>{cau.chieu === "fr" ? tr("Từ này nghĩa là gì?", "Que veut dire ce mot ?", "What does this mean?") : tr("Tiếng Pháp nói thế nào?", "Comment dit-on en français ?", "How do you say it in French?")}</Nhan>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <p lang={cau.chieu === "fr" ? "fr" : "vi"} className="m-0 min-w-0 break-words text-4xl font-extrabold leading-tight tracking-tight max-sm:text-3xl">{cau.chieu === "fr" ? the.matTruoc : the.matSau}</p>
            {(cau.chieu === "fr" || xongRoi) && <NutLoa onClick={() => doc(the.matTruoc)} />}
          </div>
        </KhoiHoi>
      )}
      {kieu === "dien" && (
        <KhoiHoi>
          <Nhan>{tr("Chọn từ hợp với câu", "Choisissez le mot qui convient", "Pick the word that fits")}</Nhan>
          <p lang="fr" className="m-0 text-2xl font-bold leading-relaxed max-sm:text-xl">
            {cau.khoet.truoc}
            {xongRoi ? <span className="rounded-lg bg-white/80 px-1.5">{cau.khoet.tu}</span> : <span aria-label={tr("chỗ trống", "trou", "blank")} className="mx-1 inline-block w-24 border-0 border-b-2 border-solid border-current align-baseline">&nbsp;</span>}
            {cau.khoet.sau}
          </p>
          <p className="m-0 text-sm font-semibold">{tr("Nghĩa cần điền:", "Sens :", "Meaning:")} {the.matSau}</p>
        </KhoiHoi>
      )}
      {kieu === "nghe" && (
        <KhoiHoi>
          <button type="button" onClick={() => doc(the.matTruoc)} aria-label={tr("Nghe lại", "Réécouter", "Listen again")}
            className="grid h-24 w-24 cursor-pointer place-items-center rounded-full border-0 text-white shadow-lg transition-transform hover:scale-105 active:scale-95" style={{ background: dam }}><Volume2 size={40} /></button>
          <Nhan>{tr("Nghe rồi gõ lại", "Écoutez et écrivez", "Listen and type")}</Nhan>
          {goiY && !xongRoi && <p className="m-0 text-sm font-semibold">{the.matSau}</p>}
        </KhoiHoi>
      )}
      {kieu === "go" && (
        <KhoiHoi>
          <Nhan>{tr("Gõ bằng tiếng Pháp", "Écrivez en français", "Type it in French")}</Nhan>
          <p className="m-0 break-words text-4xl font-extrabold leading-tight tracking-tight max-sm:text-3xl">{the.matSau}</p>
          {goiY && !xongRoi && <p lang="fr" className="m-0 text-lg font-bold tracking-[0.25em]">{boMao(chuanThe(the.matTruoc)).split(" ").map((w) => w[0] + "_".repeat(Math.max(0, w.length - 1))).join("  ")}</p>}
        </KhoiHoi>
      )}

      {chon ? (
        <div className="grid gap-2.5 sm:grid-cols-2">
          {cau.pa.map((p, i) => {
            const la = xongRoi && i === cau.dung, hong = xongRoi && i === tra && !la;
            return (
              <button key={i} type="button" disabled={xongRoi} onClick={() => traLoi(i, i === cau.dung)}
                className={"flex items-center gap-3 rounded-2xl border-2 border-solid px-4 py-3.5 text-left font-sans text-[15px] font-bold leading-snug text-ink transition-colors "
                  + (la ? "border-ok bg-ok-soft" : hong ? "mcf-rung border-danger bg-danger-soft" : xongRoi ? "border-line bg-surface opacity-60" : "cursor-pointer border-line bg-surface hover:border-primary hover:bg-primary-soft")}>
                <span className={"grid h-7 w-7 shrink-0 place-items-center rounded-lg text-xs font-extrabold " + (la ? "bg-ok text-white" : hong ? "bg-danger text-white" : "bg-surface2 text-soft")}>{la ? <Check size={14} strokeWidth={3} /> : hong ? <X size={14} strokeWidth={3} /> : i + 1}</span>
                <span lang={kieu === "dien" || cau.chieu === "vi" ? "fr" : "vi"} className="min-w-0">{p}</span>
              </button>
            );
          })}
        </div>
      ) : (
        <form onSubmit={nopGo} className="grid gap-3">
          <input ref={o} lang="fr" value={go} readOnly={xongRoi} onChange={(e) => setGo(e.target.value)} autoComplete="off" autoCorrect="off" autoCapitalize="off" spellCheck={false}
            aria-label={tr("Từ tiếng Pháp", "Mot français", "French word")} placeholder={tr("Gõ ở đây…", "Écrivez ici…", "Type here…")} className={O_GO} />
          {xongRoi ? <KetQuaGo kq={tra} the={the} /> : <HangDau onChon={themChu} />}
          {!xongRoi && (
            <div className="flex flex-wrap justify-between gap-2">
              <button type="button" onClick={() => setGoiY(true)} disabled={goiY} className={NUT + " bg-surface2 text-ink"}><Lightbulb size={16} /> {kieu === "nghe" ? tr("Xem nghĩa", "Voir le sens", "Show meaning") : tr("Gợi ý chữ đầu", "Première lettre", "First letter")}</button>
              <span className="flex gap-2">
                <button type="button" onClick={() => traLoi("sai", false)} className={NUT + " bg-transparent text-soft hover:text-ink"}>{tr("Chưa biết", "Je ne sais pas", "Don't know")}</button>
                <button type="submit" className={NUT + " text-white"} style={{ background: dam }}>{tr("Kiểm tra", "Vérifier", "Check")}</button>
              </span>
            </div>
          )}
        </form>
      )}
      {xongRoi && !dung && <div className="flex justify-end"><button type="button" autoFocus onClick={() => onXong(false)} className={NUT + " text-white"} style={{ background: dam }}>{tr("Tiếp", "Suivant", "Next")} <ArrowRight size={16} /></button></div>}
    </To>
  );
}
const NutLoa = ({ onClick }) => (
  <button type="button" onClick={onClick} aria-label={tr("Nghe", "Écouter", "Listen")} className="grid h-11 w-11 shrink-0 cursor-pointer place-items-center rounded-full border-0 bg-surface2 text-ink hover:text-primary"><Volume2 size={19} /></button>
);

/* Hết một lượt: từ nào sai thì liệt kê để học, kèm làm lại đúng những từ đó. */
export function HetLuot({ sai, dam, onLai, onTiep, doc, chu }) {
  return (
    <To className="items-center text-center">
      <Leon cam={sai.length ? "co-len" : "tuyet-voi"} size={104} className="mcf-nay" />
      <p className="m-0 text-2xl font-extrabold text-ink">{chu ?? (sai.length ? tr("Xong lượt này, còn vài từ cần ôn", "Fini ! Quelques mots à revoir", "Round done, a few words to review") : tr("Đúng hết, giỏi quá!", "Tout juste, bravo !", "All correct, well done!"))}</p>
      {sai.length > 0 && (
        <ul className="m-0 grid max-h-52 w-full list-none gap-2 overflow-y-auto p-0 text-left">
          {sai.map((t) => (
            <li key={t.card_id ?? t.id} className="flex items-center gap-2 rounded-2xl bg-surface2 px-3 py-2">
              <span className="min-w-0 flex-1"><span lang="fr" className="block text-sm font-extrabold text-ink">{t.matTruoc}</span><span className="block text-sm text-soft">{t.matSau}</span></span>
              <NutLoa onClick={() => doc(t.matTruoc)} />
            </li>
          ))}
        </ul>
      )}
      <div className="flex flex-wrap justify-center gap-2">
        {sai.length > 0 && <button type="button" onClick={onLai} className={NUT + " text-white"} style={{ background: dam }}><Repeat size={16} /> {tr("Làm lại các từ sai", "Refaire les erreurs", "Redo missed words")}</button>}
        <button type="button" onClick={onTiep} className={sai.length ? NUT_VIEN : NUT + " text-white"} style={sai.length ? undefined : { background: dam }}>{tr("Lượt tiếp theo", "Série suivante", "Next round")} <ArrowRight size={16} /></button>
      </div>
    </To>
  );
}

/* Một lượt trắc nghiệm / nghe / điền / gõ / tổng hợp. Nơi gọi đổi `key` để mở lượt mới. */
export function LuotHoc({ kieu, ds, tatCa, chieu, doc, dam, onTienDo, onLai, onTiep }) {
  const [cau] = useState(() => soanLuot(kieu, ds, tatCa, { chieu }));
  const [i, setI] = useState(0);
  const [sai, setSai] = useState([]);
  useEffect(() => { onTienDo(i, cau.length); }, [i, cau.length]); // eslint-disable-line react-hooks/exhaustive-deps
  const xong = (dung) => { if (!dung) setSai((s) => [...s, cau[i].the]); if (i + 1 >= cau.length) phat("thang"); setI(i + 1); };
  if (!cau.length) return <To className="items-center text-center"><Leon cam="hum" size={92} /><p className="m-0 font-bold text-ink">{tr("Chưa soạn được câu nào từ các thẻ này.", "Aucune question possible avec ces cartes.", "No questions could be made from these cards.")}</p></To>;
  if (i >= cau.length) return <HetLuot sai={sai} dam={dam} doc={doc} onLai={() => onLai(sai)} onTiep={onTiep} />;
  return <MotCau key={i} cau={cau[i]} doc={doc} dam={dam} onXong={xong} />;
}

/* Chữ rơi: nghĩa tiếng Việt rơi xuống, gõ đúng tiếng Pháp trước khi chạm đáy. Ba lần chạm đáy là hết lượt. */
const MANG = 3, TONG_ROI = 15;
export function ChuRoi({ ds, dam, doc, tamDung = false, onTienDo, onLai, onTiep }) {
  const kho = useMemo(() => tron(ds.filter(goDuoc)).slice(0, TONG_ROI), []); // eslint-disable-line react-hooks/exhaustive-deps
  const [chay, setChay] = useState(false);
  const [xong, setXong] = useState(false);
  const [go, setGo] = useState("");
  const [nhac, setNhac] = useState(null);
  const [, ve] = useState(0);
  const g = useRef({ roi: [], ke: 0, hen: 0, mang: MANG, ha: 0, sai: [] });
  const o = useRef(null);
  useEffect(() => { onTienDo(0, kho.length); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!chay || tamDung) return undefined;
    let id, truoc = performance.now();
    const buoc = (t) => {
      const s = g.current, dt = Math.min(60, t - truoc) / 1000; truoc = t;   // tab nền quay lại thì không rơi vọt
      s.hen -= dt;
      const nhanh = 1 + s.ke * 0.045;
      if (s.hen <= 0 && s.ke < kho.length && s.roi.length < 3) {
        const cu = s.roi.at(-1)?.cot;
        const cot = tron([0, 1, 2].filter((c) => c !== cu))[0];
        s.roi.push({ the: kho[s.ke], y: 0, cot }); s.ke++; s.hen = Math.max(2.4, 4.6 - s.ke * 0.15);
      }
      for (const r of s.roi) r.y += dt * nhanh / 13;         // 13 giây một lượt rơi lúc đầu
      const cham = s.roi.filter((r) => r.y >= 1);
      if (cham.length) {
        s.roi = s.roi.filter((r) => r.y < 1);
        for (const r of cham) { s.mang--; s.sai.push(r.the); }
        phat("timMat"); setNhac({ the: cham[0].the, ha: false }); onTienDo(s.ha + s.sai.length, kho.length);
      }
      if (s.mang <= 0 || (s.ke >= kho.length && !s.roi.length)) { setChay(false); setXong(true); phat(s.mang <= 0 ? "thua" : "thang"); return; }
      ve((n) => n + 1);
      id = requestAnimationFrame(buoc);
    };
    id = requestAnimationFrame(buoc);
    return () => cancelAnimationFrame(id);
  }, [chay, tamDung]); // eslint-disable-line react-hooks/exhaustive-deps

  const ban = (e) => {
    e.preventDefault();
    const s = g.current;
    const theo = [...s.roi].sort((a, b) => b.y - a.y);
    const r = theo.find((x) => nhanGo(soGo(go, x.the.matTruoc)));
    if (r) { s.roi = s.roi.filter((x) => x !== r); s.ha++; setGo(""); setNhac({ the: r.the, ha: true }); phat("combo"); doc(r.the.matTruoc); onTienDo(s.ha + s.sai.length, kho.length); return; }
    if (!go.trim()) return;
    phat("sai"); setNhac({ gan: theo.some((x) => soGo(go, x.the.matTruoc) === "dau"), truot: true });
  };
  if (xong) return <HetLuot sai={g.current.sai} dam={dam} doc={doc} onLai={() => onLai(g.current.sai)} onTiep={onTiep}
    chu={g.current.mang <= 0 ? tr("Hết lượt rồi, thử lại nhé!", "Plus de vies, on recommence ?", "Out of lives, try again!") : undefined} />;
  return (
    <To className="!justify-start">
      <div className="flex items-center justify-between">
        <Nhan>{tr("Gõ tiếng Pháp trước khi chữ chạm đáy", "Écrivez le mot avant qu'il touche le sol", "Type the French before it lands")}</Nhan>
        <span className="flex gap-1" aria-label={tr("Số lần còn lại", "Vies restantes", "Lives left")}>{Array.from({ length: MANG }, (_, k) => <Heart key={k} size={18} className={k < g.current.mang ? "text-danger" : "text-line-strong"} fill={k < g.current.mang ? "currentColor" : "none"} />)}</span>
      </div>
      <div className="relative min-h-[15rem] flex-1 overflow-hidden rounded-2xl bg-surface2">
        <span aria-hidden className="absolute inset-x-0 bottom-0 h-1.5" style={{ background: dam }} />
        {!chay ? (
          <div className="absolute inset-0 grid place-content-center justify-items-center gap-3 p-4 text-center">
            <Leon cam="quyet-tam" size={88} />
            <button type="button" onClick={() => { phat("batDau"); setChay(true); requestAnimationFrame(() => o.current?.focus()); }} className={NUT + " text-white"} style={{ background: dam }}><Play size={16} fill="currentColor" /> {tr("Bắt đầu", "Commencer", "Start")}</button>
          </div>
        ) : g.current.roi.map((r) => (
          <span key={r.the.card_id ?? r.the.id} className="absolute max-w-[32%] -translate-y-full rounded-xl bg-surface px-3 py-2 text-center text-sm font-extrabold leading-tight text-ink shadow-md"
            style={{ left: `${1 + r.cot * 33}%`, top: `${8 + r.y * 92}%`, outline: r.y > 0.7 ? `2px solid ${dam}` : "none" }}>{r.the.matSau}</span>
        ))}
      </div>
      <form onSubmit={ban} className="grid gap-2">
        <input ref={o} lang="fr" disabled={!chay} value={go} onChange={(e) => setGo(e.target.value)} autoComplete="off" autoCorrect="off" autoCapitalize="off" spellCheck={false}
          aria-label={tr("Từ tiếng Pháp", "Mot français", "French word")} placeholder={tr("Gõ rồi bấm Enter", "Écrivez puis Entrée", "Type, then Enter")} className={O_GO} />
        <p role="status" className="m-0 min-h-5 text-sm font-semibold text-soft">
          {nhac?.truot ? (nhac.gan ? tr("Gần đúng: xem lại dấu.", "Presque : vérifiez les accents.", "Almost: check the accents.") : tr("Chưa khớp chữ nào đang rơi.", "Aucun mot ne correspond.", "No falling word matches."))
            : nhac ? <><span lang="fr" className={nhac.ha ? "text-ok" : "text-danger"}>{nhac.the.matTruoc}</span> : {nhac.the.matSau}</> : null}
        </p>
      </form>
    </To>
  );
}

/* Đặt câu: máy chỉ kiểm câu có dùng từ hay chưa. Chữa ngữ pháp là việc của Léon: bấm thì mở Hỏi Léon với câu hỏi
   điền sẵn (tính vào lượt hỏi trong ngày, người học tự bấm gửi). KHÔNG phán đúng sai khi không ai chấm. */
export function DatCau({ ds, dam, doc, onTienDo, onTiep, onLuu }) {
  const kho = useMemo(() => tron(ds).slice(0, 5), []); // eslint-disable-line react-hooks/exhaustive-deps
  const [i, setI] = useState(0);
  const [cau, setCau] = useState("");
  const [bao, setBao] = useState(null);
  const [luu, setLuu] = useState(null);
  const [nghe, setNghe] = useState(false);
  const rec = useRef(null);
  useEffect(() => { onTienDo(i, kho.length); }, [i]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => { try { rec.current?.abort(); } catch { /* bỏ qua */ } }, []);
  const Lop = typeof window !== "undefined" ? window.SpeechRecognition || window.webkitSpeechRecognition : null;
  const noi = () => {
    if (nghe) { try { rec.current?.stop(); } catch { /* bỏ qua */ } return; }
    const r = new Lop(); r.lang = "fr-FR"; r.interimResults = true;
    const goc = cau.trim();
    r.onresult = (e) => setCau((goc ? goc + " " : "") + [...e.results].map((x) => x[0].transcript).join(" "));
    r.onerror = (e) => { if (e.error === "not-allowed") setBao({ loai: "mic" }); };
    r.onend = () => setNghe(false);
    rec.current = r; setBao(null);
    try { r.start(); setNghe(true); } catch { setNghe(false); }
  };
  if (i >= kho.length) return <HetLuot sai={[]} dam={dam} doc={doc} onTiep={onTiep} chu={tr("Xong lượt đặt câu!", "Série terminée !", "Sentence round done!")} />;
  const the = kho[i];
  const du = cau.trim().split(/\s+/).filter(Boolean).length >= 3;
  const kiem = () => {
    if (!du) { setBao({ loai: "ngan" }); return false; }
    const c = coDungTu(cau, the);
    setBao({ loai: c === false ? "thieu" : "co" }); phat(c === false ? "sai" : "dung");
    return c !== false;
  };
  const hoiLeon = () => {
    if (!kiem()) return;
    if (document.fullscreenElement) document.exitFullscreen?.();
    window.dispatchEvent(new CustomEvent(SU_KIEN_HOI_LEON, { detail: { cau: `Mình đặt câu với « ${the.matTruoc} » (${the.matSau}) : « ${cau.trim()} ». Câu này đúng chưa? Nếu sai thì chữa giúp và giải thích ngắn gọn nhé.` } }));
  };
  const luuCau = async () => { setLuu("dang"); setLuu((await onLuu(the, cau.trim())) ? "ok" : "loi"); };
  return (
    <To>
      <KhoiHoi>
        <Nhan>{tr("Đặt một câu có từ này", "Faites une phrase avec ce mot", "Write a sentence with this word")}</Nhan>
        <div className="flex flex-wrap items-center justify-center gap-3"><p lang="fr" className="m-0 min-w-0 break-words text-4xl font-extrabold leading-tight tracking-tight max-sm:text-3xl">{the.matTruoc}</p><NutLoa onClick={() => doc(the.matTruoc)} /></div>
        <p className="m-0 text-base font-semibold">{the.matSau}</p>
      </KhoiHoi>
      <div className="relative">
        <textarea lang="fr" rows={3} maxLength={300} value={cau} onChange={(e) => { setCau(e.target.value); setBao(null); setLuu(null); }} spellCheck={false}
          aria-label={tr("Câu của bạn", "Votre phrase", "Your sentence")} placeholder={tr("Viết câu tiếng Pháp của bạn…", "Votre phrase en français…", "Your French sentence…")} className={O_GO + " block resize-none pr-14 text-base"} />
        {Lop && <button type="button" onClick={noi} aria-pressed={nghe} aria-label={nghe ? tr("Dừng nghe", "Arrêter", "Stop") : tr("Nói thay vì gõ", "Dicter", "Speak instead")}
          className={"absolute right-3 top-3 grid h-10 w-10 cursor-pointer place-items-center rounded-full border-0 " + (nghe ? "animate-pulse bg-danger text-white" : "bg-surface text-ink shadow-sm")}><Mic size={18} /></button>}
      </div>
      {bao && (
        <p role="status" className={"m-0 rounded-2xl px-4 py-3 text-sm font-semibold " + (bao.loai === "co" ? "bg-ok-soft text-ok" : "bg-warn-soft text-warn")}>
          {bao.loai === "co" ? tr("Câu đã dùng từ này. Muốn biết đúng ngữ pháp chưa thì nhờ Léon xem.", "Le mot est bien utilisé. Demandez à Léon de vérifier la grammaire.", "The word is in there. Ask Léon to check the grammar.")
            : bao.loai === "ngan" ? tr("Viết ít nhất ba từ nhé.", "Écrivez au moins trois mots.", "Write at least three words.")
              : bao.loai === "mic" ? tr("Trình duyệt chưa được dùng micro.", "Micro non autorisé.", "Microphone blocked.")
                : tr(`Chưa thấy « ${the.matTruoc} » trong câu.`, `« ${the.matTruoc} » n'apparaît pas dans la phrase.`, `« ${the.matTruoc} » isn't in the sentence yet.`)}
        </p>
      )}
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={hoiLeon} className={NUT + " text-white"} style={{ background: dam }}><MessageCircleQuestion size={16} /> {tr("Nhờ Léon chữa", "Faire corriger par Léon", "Ask Léon to correct")}</button>
        {onLuu && du && (luu === "ok" ? <span className="inline-flex items-center gap-1.5 text-sm font-bold text-ok"><Check size={16} /> {tr("Đã lưu vào thẻ của bạn", "Ajouté à vos cartes", "Saved to your cards")}</span>
          : <button type="button" disabled={luu === "dang"} onClick={luuCau} className={NUT_VIEN}><BookmarkPlus size={16} /> {luu === "loi" ? tr("Chưa lưu được, thử lại", "Échec, réessayer", "Failed, retry") : tr("Lưu từ kèm câu này", "Garder le mot et la phrase", "Save word and sentence")}</button>)}
        <button type="button" onClick={() => { setI(i + 1); setCau(""); setBao(null); setLuu(null); phat("tiep"); }} className={NUT_VIEN + " ml-auto"}>{tr("Từ khác", "Mot suivant", "Next word")} <ArrowRight size={16} /></button>
      </div>
    </To>
  );
}
