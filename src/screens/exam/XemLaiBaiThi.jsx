import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { ghiSuKien } from "../../shared/suKien.js";
import { createPortal } from "react-dom";
import { X, Check, Minus, Sparkles, Loader2, Headphones, Lightbulb, MapPin, ChevronLeft, ChevronRight, Play, BookmarkPlus, Gauge } from "lucide-react";
import { tr } from "../../shared/i18n.jsx";
import { docBaiThi } from "../../shared/xemLaiThi.js";
import { supabase } from "../../storageShim.js";
import { themTu } from "../../shared/soTu.js";
import { useTuyChinhThi, thuocTinhBan, useManRong, ThanhBut, PopoverAa, VachKeo, CO_GOC } from "./congCuThi.jsx";
import { toVung, xoaTrong } from "./VanBanToSang.jsx";
import { BangOuiNon } from "./ToDe.jsx";
import NutKhoe from "../../shared/NutKhoe.jsx";

/* « Xem lại bài thi » (14/11, chủ dự án): sau khi thi (DELF, DALF, TCF) xem lại từng câu: mình chọn gì,
 * đúng hay sai, đáp án đúng, VÌ SAO (lời giải CỐ ĐỊNH của đề). 14/11 (chủ dự án): trắc nghiệm, điền từ KHÔNG
 * dùng AI; AI chỉ cho phần phải tự viết/nói (câu court có nhận xét AI từ grade).
 * Dữ liệu: rpc xem_lai_bai_thi (migration 207), chỉ lượt đã nộp của chính mình. Viết/Nói có phiếu
 * chấm riêng nên không có ở đây. KHÔNG hiện số câu đúng/sai (quy tắc: không tự thêm số đếm).
 * 17/11 (chủ dự án): trình bày như TỜ ĐỀ của màn thi (de-ban, de-giay), mỗi bài một trang, có tài liệu đọc,
 * audio nghe lại, lời nghe (VIP), và chỗ chứa đáp án tô xanh ngay trong tài liệu. */

const CHU = ["A", "B", "C", "D", "E", "F"];
const TEN_PHAN = () => ({ CO: tr("Nghe hiểu", "Compréhension de l'oral", "Listening"), CE: tr("Đọc hiểu", "Compréhension des écrits", "Reading"), MS: tr("Cấu trúc ngôn ngữ", "Structures de la langue", "Language structures") });
const docJSON = (s) => { try { const o = JSON.parse(s ?? ""); return o && typeof o === "object" ? o : null; } catch { return null; } };
const rong = (v) => v == null || v === "" || (typeof v === "object" && !Array.isArray(v) && !Object.keys(v).length) || (Array.isArray(v) && !v.length);

/* Trạng thái một câu: dung | sai | trong (bỏ trống) | mot_phan (câu chấm điểm lẻ). */
function trangThai(q) {
  if (q.type === "court") {
    if (rong(q.raw)) return "trong";
    if (q.score == null || q.max_score == null) return null;
    return Number(q.score) >= Number(q.max_score) ? "dung" : Number(q.score) > 0 ? "mot_phan" : "sai";
  }
  if (q.type === "vf" ? q.raw?.choice == null : rong(q.raw)) return "trong";
  return q.correct === true ? "dung" : q.correct === false ? "sai" : null;
}

function Nhan({ tt }) {
  if (!tt) return null;
  const m = {
    dung: ["bg-ok-soft text-ok", <Check key="i" size={13} strokeWidth={3} />, tr("Đúng", "Juste", "Correct")],
    sai: ["bg-danger-soft text-danger", <X key="i" size={13} strokeWidth={3} />, tr("Sai", "Faux", "Wrong")],
    mot_phan: ["bg-warn-soft text-warn", <Minus key="i" size={13} strokeWidth={3} />, tr("Đúng một phần", "Partiel", "Partly right")],
    trong: ["bg-surface2 text-soft", <Minus key="i" size={13} strokeWidth={3} />, tr("Bỏ trống", "Sans réponse", "Blank")],
  }[tt];
  return <span className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-extrabold ${m[0]}`}>{m[1]}{m[2]}</span>;
}

/* Một phương án: tô theo đúng / mình chọn. */
function DongPA({ chu, chuHien, dung, chon }) {
  const lop = dung ? "border-ok bg-ok-soft" : chon ? "border-danger bg-danger-soft" : "border-line bg-surface";
  return (
    <li className={`flex items-start gap-2.5 rounded-xl border border-solid px-3 py-2 text-sm ${lop}`}>
      <strong className={`grid h-6 w-6 shrink-0 place-items-center rounded-full text-xs ${dung ? "bg-ok text-white" : chon ? "bg-danger text-white" : "bg-surface2 text-soft"}`}>{chu}</strong>
      <span lang="fr" className="min-w-0 flex-1 pt-0.5 text-ink">{chuHien || <em className="text-soft">{tr("(phương án đọc trong audio)", "(proposition entendue)", "(heard in the audio)")}</em>}</span>
      {dung && <span className="shrink-0 pt-0.5 text-[11px] font-extrabold text-ok">{tr("Đáp án đúng", "Bonne réponse", "Correct answer")}</span>}
      {chon && !dung && <span className="shrink-0 pt-0.5 text-[11px] font-extrabold text-danger">{tr("Bạn chọn", "Votre choix", "Your choice")}</span>}
      {chon && dung && <span className="shrink-0 pt-0.5 text-[11px] font-extrabold text-ok">· {tr("bạn chọn", "votre choix", "your choice")}</span>}
    </li>
  );
}

function NoiDungCau({ q }) {
  const p = q.payload ?? {}, k = q.answer_key ?? {};
  if (q.type === "qcm") {
    const ds = Array.isArray(p.options) ? p.options : [];
    return <ul className="m-0 mt-3 grid list-none gap-1.5 p-0">{ds.map((o, j) => <DongPA key={j} chu={CHU[j]} chuHien={String(o ?? "").trim()} dung={k.answer === j} chon={q.raw === j} />)}</ul>;
  }
  if (q.type === "vf") {
    return (
      <>
        <ul className="m-0 mt-3 grid list-none gap-1.5 p-0 sm:grid-cols-2">
          {["Vrai", "Faux"].map((o, j) => <DongPA key={j} chu={CHU[j]} chuHien={o} dung={k.answer === j} chon={q.raw?.choice === j} />)}
        </ul>
        {q.raw?.just && <p className="m-0 mt-2 text-xs text-soft">{tr("Câu bạn trích:", "Votre justification :", "Your quote:")} <em lang="fr" className="text-ink">« {q.raw.just} »</em></p>}
        {k.justification && <p className="m-0 mt-1 text-xs text-soft">{tr("Câu cần trích:", "Justification attendue :", "Expected quote:")} <em lang="fr" className="text-ink">{k.justification}</em></p>}
      </>
    );
  }
  if (q.type === "fill" || q.type === "conj" || q.type === "nghe" || q.type === "ghi") {
    const dap = String(k.accepted ?? k.answer ?? "").split("|").filter(Boolean);
    return (
      <div className="mt-3 grid gap-1 text-sm">
        <p className="m-0"><span className="text-soft">{tr("Bạn viết:", "Votre réponse :", "You wrote:")}</span> <strong lang="fr" className={q.correct ? "text-ok" : "text-danger"}>{rong(q.raw) ? "—" : String(q.raw)}</strong></p>
        <p className="m-0"><span className="text-soft">{tr("Đáp án:", "Réponse :", "Answer:")}</span> <strong lang="fr" className="text-ok">{dap.join(" / ") || "—"}</strong></p>
      </div>
    );
  }
  if (q.type === "court") {
    const f = docJSON(q.feedback) ?? {};
    return (
      <div className="mt-3 grid gap-2 text-sm">
        <p className="m-0"><span className="text-soft">{tr("Bạn trả lời:", "Votre réponse :", "Your answer:")}</span> <em lang="fr" className="text-ink">{rong(q.raw) ? "—" : `« ${q.raw} »`}</em></p>
        {q.score != null && <p className="m-0 text-xs font-bold text-ink">{tr("Điểm:", "Note :", "Score:")} {String(q.score).replace(".", ",")}/{String(q.max_score).replace(".", ",")}</p>}
        {f.nhan_xet && <p className="m-0 flex items-start gap-2 rounded-lg bg-primary-soft px-3 py-2 text-xs text-ink"><Sparkles size={13} className="mt-0.5 shrink-0 text-primary" /> {f.nhan_xet}</p>}
        {(k.model || f.mau) && <p className="m-0 text-xs text-soft"><strong className="text-ink">{tr("Đáp án mẫu:", "Corrigé :", "Model answer:")}</strong> <span lang="fr">{k.model || f.mau}</span></p>}
      </div>
    );
  }
  if (q.type === "tableau") {
    /* 17/11: cùng cách trình bày với màn thi (ToDe.jsx), ô đúng tô xanh, ô chọn sai tô đỏ. */
    return <BangOuiNon colonnes={p.colonnes ?? []} criteres={p.criteres ?? []} value={q.raw ?? {}} xemLai={{ dapAn: k.answers ?? {} }} />;
  }
  if (q.type === "apparier") {
    const items = p.items ?? [], choix = Object.fromEntries((p.choix ?? []).map((c) => [c.id, c.texte])), dap = k.answers ?? {}, ban = q.raw ?? {};
    return (
      <ul className="m-0 mt-3 grid list-none gap-1.5 p-0 text-sm">{items.map((it) => (
        <li key={it.id} className={`rounded-xl border border-solid px-3 py-2 ${ban[it.id] === dap[it.id] ? "border-ok bg-ok-soft" : "border-danger bg-danger-soft"}`}>
          <strong className="text-ink">{it.texte}</strong> → <span className="text-ink">{choix[ban[it.id]] ?? "—"}</span>
          {ban[it.id] !== dap[it.id] && <span className="block text-xs font-bold text-ok">{tr("Đúng:", "Juste :", "Correct:")} {choix[dap[it.id]]}</span>}
        </li>))}</ul>
    );
  }
  if (q.type === "ordre") {
    const chu = Object.fromEntries((p.elements ?? []).map((e) => [e.id, e.texte]));
    return (
      <div className="mt-3 grid gap-1 text-sm">
        <p className="m-0"><span className="text-soft">{tr("Bạn xếp:", "Votre ordre :", "Your order:")}</span> <span lang="fr" className={q.correct ? "text-ok" : "text-danger"}>{Array.isArray(q.raw) ? q.raw.map((id) => chu[id]).join(" ") : "—"}</span></p>
        <p className="m-0"><span className="text-soft">{tr("Câu đúng:", "Phrase correcte :", "Correct:")}</span> <span lang="fr" className="font-semibold text-ok">{(k.elements ?? []).map((e) => e.texte).join(" ")}</span></p>
      </div>
    );
  }
  return null;
}

/* Một câu nói rõ chỗ sai của câu chọn đáp án: « Bạn chọn A, đáp án đúng là C. » */
function dongSai(q, tt) {
  const k = q.answer_key ?? {};
  if (q.type === "qcm" && Number.isInteger(k.answer)) {
    if (tt === "sai" && Number.isInteger(q.raw)) return tr(`Bạn chọn ${CHU[q.raw]}, đáp án đúng là ${CHU[k.answer]}.`, `Vous avez choisi ${CHU[q.raw]}, la bonne réponse est ${CHU[k.answer]}.`, `You chose ${CHU[q.raw]}; the answer is ${CHU[k.answer]}.`);
    if (tt === "trong") return tr(`Bạn bỏ trống, đáp án đúng là ${CHU[k.answer]}.`, `Sans réponse ; la bonne réponse est ${CHU[k.answer]}.`, `Left blank; the answer is ${CHU[k.answer]}.`);
  }
  if (q.type === "vf" && Number.isInteger(k.answer)) {
    const ten = ["Vrai", "Faux"][k.answer];
    if (tt === "sai") return tr(`Bạn chọn ${["Vrai", "Faux"][q.raw?.choice] ?? "?"}, đáp án đúng là ${ten}.`, `Vous avez choisi ${["Vrai", "Faux"][q.raw?.choice] ?? "?"}, la bonne réponse est ${ten}.`, `You chose ${["Vrai", "Faux"][q.raw?.choice] ?? "?"}; the answer is ${ten}.`);
    if (tt === "trong") return tr(`Bạn bỏ trống, đáp án đúng là ${ten}.`, `Sans réponse ; la bonne réponse est ${ten}.`, `Left blank; the answer is ${ten}.`);
  }
  return "";
}

/* ══ CHỖ CHỨA ĐÁP ÁN (17/11, chủ dự án: « học sinh cần xem đề bài để biết đáp án nằm ở đâu ») ══
 * Lời giải của đề trích NGUYÊN VĂN tài liệu trong « » (máy dựng lô 20 đến 55 kiểm điều đó), câu Vrai/Faux
 * có câu trích ở answer_key.justification. Dò lại các đoạn trích ấy trong tài liệu rồi tô xanh kèm số câu.
 * Đoạn có « … » ở giữa là hai mảnh; mảnh dưới 6 ký tự bỏ qua để không tô nhầm chữ ngắn lặp lại. */
const kyChuan = (c) => (c === "’" ? "'" : c === " " ? " " : c.toLowerCase());
function manhCau(q) {
  const nguon = [q.explanation || ""];
  if (q.type === "vf" && q.answer_key?.justification) nguon.push(`« ${String(q.answer_key.justification).replace(/[«»]/g, "")} »`);
  const ra = [];
  for (const chu of nguon) for (const m of chu.matchAll(/«\s*([^»]+?)\s*»/g)) for (const manh of m[1].split("…")) {
    const x = manh.trim().replace(/^[.,;:!?"“”]+|[.,;:!?"“”]+$/g, "").trim();
    if (x.length >= 6) ra.push(x);
  }
  return ra;
}

/* Bọc các mảnh tìm thấy bằng <mark class="de-dap" data-cau="…">, kể cả khi mảnh vắt qua <strong>, <em>.
   Bọc từ CUỐI lên: tách một nút chữ chỉ cắt phần sau, nên vị trí của các vùng phía trước vẫn đúng.
   Trả về tập số câu có chỗ trong tài liệu này. */
function toChoDapAn(goc, ds) {
  const map = [];
  let full = "";
  const w = document.createTreeWalker(goc, NodeFilter.SHOW_TEXT);
  for (let n = w.nextNode(); n; n = w.nextNode()) {
    const t = n.nodeValue;
    for (let i = 0; i < t.length; i++) { full += kyChuan(t[i]); map.push([n, i]); }
  }
  const vung = [], co = new Set();
  for (const { x, so } of ds) {
    const k = [...x].map(kyChuan).join("");
    const i = full.indexOf(k);
    if (i >= 0) { vung.push([i, i + k.length, so]); co.add(so); }
  }
  vung.sort((a, b) => a[0] - b[0]);
  const gop = [];
  for (const [a, b, so] of vung) {
    const cuoi = gop[gop.length - 1];
    if (cuoi && a <= cuoi.b) { cuoi.b = Math.max(cuoi.b, b); if (!cuoi.so.includes(so)) cuoi.so.push(so); }
    else gop.push({ a, b, so: [so] });
  }
  for (const g of gop.reverse()) {
    const doan = [];
    for (let i = g.a; i < g.b; i++) {
      const [n, o] = map[i], cuoi = doan[doan.length - 1];
      if (cuoi && cuoi[0] === n && cuoi[2] === o) cuoi[2] = o + 1; else doan.push([n, o, o + 1]);
    }
    const nhan = g.so.sort((x, y) => x - y).join(",");
    doan.reverse().forEach(([n, a, b], k) => {
      let t = n;
      if (a > 0) t = t.splitText(a);
      if (b - a < t.nodeValue.length) t.splitText(b - a);
      const m = document.createElement("mark");
      m.className = "de-dap"; m.dataset.cau = nhan; m.title = tr(`Chỗ chứa đáp án câu ${nhan}`, `Réponse à la question ${nhan}`, `Answer to question ${nhan}`);
      t.parentNode.insertBefore(m, t); m.appendChild(t);
      /* 22/12, Phần 4: nhãn là <span class="de-dap-nhan"> (inline-flex, nowrap, có lề hai bên) thay cho <sup>:
         <sup> dính sát chữ trước (« toujoursCâu 8 ») và gãy giữa « Câu » với số khi xuống dòng. */
      if (k === 0) { const nh = document.createElement("span"); nh.className = "de-dap-nhan"; nh.textContent = `${tr("Câu", "Q.", "Q.")}\u00a0${nhan.replace(/,/g, ", ")}`; m.appendChild(nh); }
    });
  }
  return co;
}

/* Tài liệu có tô chỗ đáp án. Nội dung đặt bằng innerHTML trong effect (React không quản con của div này),
   nên việc bọc <mark> không bị React ghi đè. Bấm vào chỗ tô thì nhảy tới câu đó. */
function VanBanDapAn({ html, ds, className, onCo, onBamCau }) {
  const ref = useRef(null);
  const khoaDs = JSON.stringify(ds);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.innerHTML = html || "";
    onCo?.(toChoDapAn(el, ds));
  }, [html, khoaDs]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div ref={ref} lang="fr" className={className}
      onClick={(e) => { const m = e.target.closest?.("mark.de-dap"); if (m) onBamCau?.(Number(m.dataset.cau.split(",")[0])); }} />
  );
}

/* Ô đánh dấu như tờ đề: ✕ ở phương án đã chọn. */
const O = ({ chon }) => <span aria-hidden className="de-o inline-grid h-[18px] w-[18px] shrink-0 place-items-center text-[15px] font-bold leading-none">{chon ? "✕" : ""}</span>;

function CauXemLai({ q, i, exId, coCho, onChiCho, laCO, onNghe, loiOTrai }) {
  const p = q.payload ?? {}, k = q.answer_key ?? {};
  const tt = trangThai(q);
  const loiGiai = q.type === "vf" ? "" : q.explanation;
  const so = i + 1;
  return (
    <li id={`xl-${exId}-${so}`} className="flex scroll-mt-28 gap-3">
      <span className="de-tron mt-0.5 grid h-[22px] w-[22px] shrink-0 place-items-center rounded-full text-[12px] font-bold">{so}</span>
      <div className="min-w-0 flex-1">
        {p.audio && (
          <audio controls preload="none" src={p.audio} className="mb-3 block w-full max-w-md">
            <track kind="captions" />
          </audio>
        )}
        {p.anh && <img src={p.anh} alt={tr("Hình của câu hỏi", "Image de la question", "Question picture")} loading="lazy" className="mx-auto mb-3 block h-auto max-h-64 max-w-full border border-solid border-[#111] bg-white object-contain p-2" />}
        {p.doc && (
          <VanBanDapAn html={p.doc} ds={manhCau(q).map((x) => ({ x, so }))}
            className="de-van mb-3 p-4 text-[15px] leading-[1.45] [&_p]:m-0 [&_p+p]:mt-2" />
        )}
        <div className="flex items-start gap-3">
          <div lang="fr" className="m-0 min-w-0 flex-1 whitespace-pre-line">{q.prompt}</div>
          <Nhan tt={tt} />
        </div>

        {q.type === "qcm" ? (
          <div className="mt-2 grid gap-1">
            {(p.options ?? []).map((o, j) => {
              const dung = k.answer === j, chon = q.raw === j;
              return (
                <div key={j} className={`flex items-center gap-2.5 rounded px-1.5 py-1 text-[15.5px] ${dung ? "bg-ok-soft" : chon ? "bg-danger-soft" : ""}`}>
                  <strong className="w-3 shrink-0">{CHU[j]}</strong><O chon={chon} />
                  <span lang="fr" className="min-w-0 flex-1">{String(o ?? "").trim() || <em className="text-[#666]">{tr("(phương án đọc trong audio)", "(proposition entendue)", "(heard in the audio)")}</em>}</span>
                  {dung && <span className="shrink-0 text-[11.5px] font-extrabold text-ok">✓ {tr("Đáp án đúng", "Bonne réponse", "Correct answer")}</span>}
                  {chon && !dung && <span className="shrink-0 text-[11.5px] font-extrabold text-danger">{tr("Bạn chọn", "Votre choix", "Your choice")}</span>}
                </div>
              );
            })}
          </div>
        ) : <NoiDungCau q={q} />}

        {(loiGiai || tt === "sai" || tt === "trong") && q.type !== "court" && (
          <div className="mt-3 flex items-start gap-2 border-0 border-l-[3px] border-solid border-[#b45309] bg-[#fdf6e9] px-3 py-2 text-[13.5px] leading-relaxed text-[#111]">
            <Lightbulb size={15} className="mt-0.5 shrink-0 text-[#b45309]" />
            <div className="grid min-w-0 flex-1 gap-1">
              {dongSai(q, tt) && <span className="font-bold">{dongSai(q, tt)}</span>}
              {loiGiai
                ? <span><strong>{tr("Vì sao:", "Pourquoi :", "Why:")}</strong> {loiGiai}</span>
                : q.type !== "vf" && <span className="text-[#555]">{tr("Câu này chưa có lời giải chi tiết.", "Pas encore d'explication détaillée.", "No detailed explanation yet.")}</span>}
            </div>
          </div>
        )}
        {coCho && (
          <button type="button" onClick={() => onChiCho(so)}
            className="mt-2 inline-flex cursor-pointer items-center gap-1.5 rounded border border-solid border-[#166534] bg-white px-2.5 py-1 text-[12.5px] font-bold text-[#166534] hover:bg-[#f0fdf4]">
            <MapPin size={13} /> {tr("Chỉ chỗ đáp án trong bài", "Voir la réponse dans le texte", "Show it in the text")}
          </button>
        )}
        {laCO && onNghe && (p.audio || onNghe.coAudioChung) && (
          <button type="button" onClick={() => onNghe(so, q)}
            className="mt-2 mr-2 inline-flex cursor-pointer items-center gap-1.5 rounded border border-solid border-[#1d4ed8] bg-white px-2.5 py-1 text-[12.5px] font-bold text-[#1d4ed8] hover:bg-[#eff6ff]">
            <Play size={12} /> {tr("Nghe đoạn chứa đáp án", "Écouter le passage de la réponse", "Play the answer passage")}
          </button>
        )}
        {laCO && coCho && (
          <p className="m-0 mt-2 text-[12.5px] italic text-[#555]">{tr(`Chỗ chứa đáp án được tô xanh, số ${so}, trong lời nghe.`, `La réponse est surlignée (n° ${so}) dans la transcription.`, `The answer is highlighted (no. ${so}) in the transcript.`)}</p>
        )}
        {p.audio && k.model && !loiOTrai && (
          <details className="mt-2 text-[13px]">
            <summary className="cursor-pointer font-bold"><Headphones size={12} className="mr-1 inline" />{tr("Lời chép audio", "Transcription", "Transcript")}</summary>
            <p lang="fr" className="m-0 mt-1 whitespace-pre-line leading-relaxed">{k.model}</p>
          </details>
        )}
      </div>
    </li>
  );
}


const TEN_PHAN_DE = { CO: "Compréhension de l'oral", CE: "Compréhension des écrits", MS: "Maîtrise des structures de la langue" };
const TEN_NGAN = () => ({ CO: tr("Nghe", "Oral", "Listening"), CE: tr("Đọc", "Écrit", "Reading"), MS: tr("Cấu trúc", "Structures", "Structures") });
const TOC_DO = [0.8, 1, 1.2];
const PHONG_THANH = { fontFamily: '"Roboto Condensed", sans-serif' };
const thoat = (x) => String(x ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const MOC_LOI = /^(Dialogue|Message|Annonce|Document)\s+[\p{L}\d-]+\.\s*/u;

/* ══ STUDIO CHỮA ĐỀ (22/12, Phần 4, theo chủ dự án) ══
 * Thay trang giấy một cột bằng không gian hai cột kéo giãn được (màn ≥ 1024px):
 *   · cột trái: lời nghe (bài Nghe) hoặc văn bản gốc (bài Đọc), câu chứa đáp án tô xanh kèm nhãn « Câu N »;
 *   · cột phải: câu hỏi, bạn chọn gì, đáp án đúng, « Vì sao », nút « Nghe đoạn chứa đáp án ».
 * Có bút tô 4 màu (chỉ trên cột trái: nội dung ở đó đặt bằng innerHTML nên tô không làm vỡ React),
 * nút lưu chữ đang bôi đen vào Sổ từ, tông giấy, cỡ chữ, tốc độ audio 0.8x / 1x / 1.2x.
 *
 * MỐC THỜI GIAN: chưa bài nghe nào có mốc thời gian từng câu, nên « Nghe đoạn chứa đáp án » phát lại từ
 * ĐẦU bài (câu TCF có audio riêng thì phát audio của câu) và tô câu thoại chứa đáp án ở lời nghe. Màn
 * hình nói rõ điều đó; đừng ước lượng mốc theo vị trí chữ (file thi có lời dẫn, khoảng lặng, hai lượt).
 *
 * BẢN DỊCH TIẾNG VIỆT: chỉ hiện khi đoạn lời nghe có trường `vi` (chưa đoạn nào có). Không dịch máy. */

/* Lời nghe đọc qua rpc xem_loi_nghe (VIP, đã nộp), dựng thành HTML để VanBanDapAn tô chỗ đáp án và bút
   tô được. */
function useLoiNghe(exId, bat) {
  const [kq, setKq] = useState(bat ? undefined : null);
  useEffect(() => {
    if (!bat) { setKq(null); return undefined; }
    let huy = false;
    supabase.rpc("xem_loi_nghe", { p_ex: exId }).then(({ data, error }) => { if (!huy) setKq(error ? null : data ?? null); }, () => { if (!huy) setKq(null); });
    return () => { huy = true; };
  }, [exId, bat]);
  return kq;
}
/* Có lời nghe chung để dựng cột trái không: đang tải (undefined) thì tạm coi là có, để khỏi nhảy bố cục rồi nhảy lại. */
const coLoiChung = (kq) => kq === undefined || (Array.isArray(kq?.loi) && kq.loi.length > 0);

function LoiNgheStudio({ kq, ds, onBamCau, dich, onCo }) {
  const loi = Array.isArray(kq?.loi) ? kq.loi : null;
  const coDich = !!loi?.some((d) => d.vi);
  const html = useMemo(() => (loi ?? []).map((d) => {
    const chu = String(d.chu ?? "");
    const moc = chu.match(MOC_LOI);
    const than = moc ? chu.slice(moc[0].length) : chu;
    return `<p>${moc ? `<strong>${thoat(moc[0].trim())}</strong> ` : ""}${thoat(than)}</p>${dich?.bat && d.vi ? `<p class="xl-dich" lang="vi">${thoat(d.vi)}</p>` : ""}`;
  }).join(""), [loi, dich?.bat]);
  useEffect(() => { dich?.bao?.(coDich); }, [coDich]); // eslint-disable-line react-hooks/exhaustive-deps

  if (kq === undefined) return <p className="m-0 flex items-center gap-2 text-[13px] text-[#444]"><Loader2 size={14} className="animate-spin" /> {tr("Đang tải lời nghe…", "Chargement de la transcription…", "Loading transcript…")}</p>;
  if (!kq || kq.khoa === "chua_nop") return <p className="m-0 border border-dashed border-[#999] bg-[#fafafa] p-3 text-[13px] text-[#444]">{tr("Bài nghe này chưa có lời nghe soạn sẵn.", "Ce document n'a pas encore de transcription.", "This recording has no transcript yet.")}</p>;
  if (kq.khoa === "vip") return <p className="m-0 border border-dashed border-[#b45309] bg-[#fdf6e9] p-3 text-[13px] text-[#111]">{tr("Lời nghe kèm chỗ chứa đáp án từng câu dành cho tài khoản VIP.", "La transcription avec l'emplacement des réponses est réservée aux comptes VIP.", "The transcript with each answer's location is for VIP accounts.")}</p>;
  const pt = kq.phan_tich;
  return (
    <>
      {pt?.chu_de && <p className="m-0 mb-3 text-[13px] text-[#333]"><strong>{tr("Chủ đề:", "Thème :", "Topic:")}</strong> {pt.chu_de}</p>}
      <VanBanDapAn html={html} ds={ds} onBamCau={onBamCau} onCo={onCo}
        className="xl-to-duoc text-[15px] leading-relaxed [&_p]:m-0 [&_p+p]:mt-2.5 [&_.xl-dich]:mt-1 [&_.xl-dich]:text-[13.5px] [&_.xl-dich]:italic [&_.xl-dich]:text-[#555]" />
    </>
  );
}

/* 22/12, Phần 4: TCF Nghe không có lời nghe chung, mỗi câu có « Lời chép audio » riêng. Gom chúng sang cột
   trái, mỗi đoạn một nhãn « Câu N », chỗ chứa đáp án tô xanh; bấm nhãn thì nhảy tới câu đó. */
function LoiNgheTungCau({ ds, onBamCau, onCo }) {
  const html = useMemo(() => ds.map(({ so, chu }) =>
    `<section class="xl-loi-cau" data-so="${so}"><p class="xl-loi-nhan">${thoat(tr("Câu", "Question", "Question"))} ${so}</p><p>${thoat(chu).replace(/\n/g, "<br>")}</p></section>`).join(""), [ds]);
  const manh = useMemo(() => ds.flatMap(({ so, manh: m }) => m.map((x) => ({ x, so }))), [ds]);
  return (
    <div onClick={(e) => { const n = e.target.closest?.(".xl-loi-nhan"); if (n) onBamCau?.(Number(n.parentElement.dataset.so)); }}>
      <VanBanDapAn html={html} ds={manh} onBamCau={onBamCau} onCo={onCo}
        className="xl-to-duoc text-[15px] leading-relaxed [&_.xl-loi-cau+.xl-loi-cau]:mt-4 [&_.xl-loi-cau]:border-0 [&_.xl-loi-cau]:border-l-[3px] [&_.xl-loi-cau]:border-solid [&_.xl-loi-cau]:border-[#bbb] [&_.xl-loi-cau]:pl-3 [&_.xl-loi-nhan]:mb-1 [&_.xl-loi-nhan]:cursor-pointer [&_.xl-loi-nhan]:text-[12px] [&_.xl-loi-nhan]:font-extrabold [&_.xl-loi-nhan]:uppercase [&_.xl-loi-nhan]:tracking-wide [&_.xl-loi-nhan]:text-[#166534] [&_p]:m-0" />
    </div>
  );
}

/* Một bài = cột ngữ liệu + cột câu hỏi. `che`:
 *   · "chia": màn ≥ 1024px, hai cột cuộn riêng, vạch kéo ở giữa;
 *   · "tab" (22/12, Phần 4): màn nhỏ hơn, hai tab « Văn bản / Lời nghe » | « Câu hỏi & Giải thích » ngay dưới
 *     thanh tiêu đề; « Chỉ chỗ đáp án » tự sang tab văn bản rồi cuộn tới chỗ tô;
 *   · "mot": một cột xếp chồng (người dùng chọn bố cục một cột, hoặc bài không có ngữ liệu nào để đặt bên trái).
 * Bài không có văn bản, lời nghe chung hay lời nghe từng câu thì KHÔNG dựng cột trái (không còn nửa màn hình
 * báo « chưa có lời nghe »): tờ đề một cột căn giữa, audio (nếu có) nằm trên câu hỏi. */
function TrangBai({ b, soPhan, dauPhan, soBai, chiSai, trang, tongTrang, tieuDe, che, cfg, setCfg, toc, moCau, dich }) {
  const [coCho, setCoCho] = useState(() => new Set());
  const laCO = b.code === "CO";
  const qs = b.questions ?? [];
  const dsManh = useMemo(() => qs.flatMap((q, i) => manhCau(q).map((x) => ({ x, so: i + 1 }))), [b.attempt_id]); // eslint-disable-line react-hooks/exhaustive-deps
  /* Lời nghe từng câu: câu có audio riêng + lời chép (answer_key.model). */
  const loiCau = useMemo(() => (laCO ? qs.map((q, i) => ({ q, so: i + 1 })).filter(({ q }) => q.payload?.audio && String(q.answer_key?.model ?? "").trim())
    .map(({ q, so }) => ({ so, chu: String(q.answer_key.model).trim(), manh: manhCau(q) })) : []), [b.attempt_id]); // eslint-disable-line react-hooks/exhaustive-deps
  const kq = useLoiNghe(b.exercise_id, laCO && !loiCau.length);
  const nghe = b.audio_luyen || b.audio_url;
  const coNguLieu = !!(b.reading_text || (b.image_url && !laCO) || (laCO && (loiCau.length || (nghe && coLoiChung(kq)))));
  const cheDo = coNguLieu ? che : "mot";
  const [tab, setTab] = useState(() => (moCau || laCO ? "cau" : "van"));
  const goc = useRef(null);
  const audioRef = useRef(null);
  const ghiCo = (so, co) => setCoCho((s) => (co && !s.has(so) ? new Set([...s, so]) : s));
  const nhanCo = (c) => setCoCho((s) => { const n = new Set(s); c.forEach((x) => n.add(x)); return n.size === s.size ? s : n; });
  const chiCho = (so, chiGhi) => {
    if (chiGhi === true) { ghiCo(so, true); return; }
    const lam = () => {
      const ms = [...(goc.current?.querySelectorAll("mark.de-dap[data-cau]") ?? [])].filter((m) => m.dataset.cau.split(",").includes(String(so)));
      if (!ms.length) return;
      ms[0].scrollIntoView({ behavior: "smooth", block: "center" });
      ms.forEach((m) => m.classList.add("de-dap-nhay"));
      setTimeout(() => ms.forEach((m) => m.classList.remove("de-dap-nhay")), 2200);
    };
    if (cheDo === "tab" && tab !== "van") { setTab("van"); setTimeout(lam, 80); } else lam();
  };
  const toiCau = (so) => {
    const lam = () => {
      const el = goc.current?.querySelector(`#xl-${b.attempt_id}-${so}`);
      if (!el) return;
      el.scrollIntoView({ behavior: "smooth", block: "start" });
      el.classList.remove("mcf-cau-toi"); void el.offsetWidth; el.classList.add("mcf-cau-toi");
    };
    if (cheDo === "tab" && tab !== "cau") { setTab("cau"); setTimeout(lam, 80); } else lam();
  };
  /* Mở từ ô câu ở trang Kết quả: cuộn tới câu đó sau khi trang dựng xong. */
  useEffect(() => { if (moCau) { const h = setTimeout(() => toiCau(moCau), 250); return () => clearTimeout(h); } return undefined; }, [moCau]); // eslint-disable-line react-hooks/exhaustive-deps
  const ds = qs.map((q, i) => ({ q, i })).filter(({ q, i }) => !chiSai || i + 1 === moCau || ["sai", "trong", "mot_phan"].includes(trangThai(q)));
  /* Nút « Nghe đoạn chứa đáp án » chỉ khi thật sự có nguồn audio: audio chung của bài, hoặc audio riêng của câu. */
  const onNghe = laCO ? Object.assign((so, q) => {
    const li = goc.current?.querySelector(`#xl-${b.attempt_id}-${so}`);
    const rieng = q.payload?.audio ? li?.querySelector("audio") : null;
    const a = rieng || audioRef.current;
    if (a) { a.currentTime = 0; a.playbackRate = toc; a.play().catch(() => {}); if (!rieng) a.scrollIntoView({ behavior: "smooth", block: "nearest" }); }
    if (coCho.has(so)) chiCho(so);
  }, { coAudioChung: Boolean(nghe) }) : null;

  /* Bút tô: chỉ trên vùng `.xl-to-duoc` (nội dung đặt bằng innerHTML). Điện thoại: chọn chữ xong là touchend. */
  const khiNha = () => {
    if (!cfg.but) return;
    const sel = window.getSelection();
    if (!sel || sel.isCollapsed || !sel.rangeCount) return;
    const r = sel.getRangeAt(0);
    const vung = (r.commonAncestorContainer.nodeType === 1 ? r.commonAncestorContainer : r.commonAncestorContainer.parentElement)?.closest?.(".xl-to-duoc");
    if (!vung || !goc.current?.contains(vung)) return;
    const xong = cfg.but === "xoa" ? xoaTrong(r, vung) : toVung(r, vung, cfg.but);
    if (xong) sel.removeAllRanges();
  };
  const zoom = { zoom: cfg.co / CO_GOC };

  const dauBai = (
    <>
      {dauPhan && (
        <div className="mb-6 flex items-center gap-4">
          <span className="de-so-phan grid h-12 w-12 shrink-0 place-items-center text-[28px] font-bold">{soPhan}</span>
          <h1 className="m-0 flex-1 text-[24px] font-extrabold leading-tight text-[#111] sm:text-[30px]">{TEN_PHAN_DE[b.code] ?? b.title}</h1>
        </div>
      )}
      <div className="mb-1 flex items-start gap-3">
        <span aria-hidden className="mt-1 text-[20px] leading-none">▶</span>
        <h2 className="m-0 flex-1 text-[22px] font-extrabold uppercase leading-none text-[#111]">Exercice {soBai}</h2>
      </div>
      <p className="m-0 mb-4 text-[12.5px] italic text-[#555] sm:ml-8">{b.title}</p>
      {b.consigne && <div className="mb-5 text-[15px] font-bold leading-snug text-[#111] sm:ml-8 [&_em]:font-normal [&_p]:m-0 [&_p+p]:mt-2" dangerouslySetInnerHTML={{ __html: b.consigne }} />}
    </>
  );
  const phanNghe = nghe && (
    <div className="mb-5 border border-solid border-[#bbb] bg-[#f7f7f7] p-3" style={PHONG_THANH}>
      <p className="m-0 mb-1.5 flex items-center gap-1.5 text-[13px] font-bold text-[#111]"><Headphones size={14} /> {tr("Nghe lại tài liệu (không giới hạn số lần)", "Réécouter le document (sans limite)", "Listen again (no limit)")}</p>
      <audio ref={audioRef} controls preload="none" src={nghe} className="block w-full" onPlay={(e) => { e.currentTarget.playbackRate = toc; }}><track kind="captions" /></audio>
      {coNguLieu && <p className="m-0 mt-1.5 text-[11.5px] leading-snug text-[#555]">{tr("Bài nghe chưa có mốc thời gian từng câu: « Nghe đoạn chứa đáp án » phát lại từ đầu bài và tô câu thoại chứa đáp án trong lời nghe.", "Pas encore de repères temporels par question : « Écouter le passage » relance le document depuis le début et surligne la réplique dans la transcription.", "No per-question timestamps yet: \"Play the answer passage\" restarts the recording and highlights the line in the transcript.")}</p>}
    </div>
  );
  /* Bài nghe có audio chung mà lời nghe bị khoá VIP: một dòng gọn trên câu hỏi, không chiếm cả cột. */
  const baoVip = laCO && !loiCau.length && kq?.khoa === "vip" && (
    <p className="m-0 mb-5 border border-dashed border-[#b45309] bg-[#fdf6e9] p-3 text-[13px] text-[#111]">{tr("Lời nghe kèm chỗ chứa đáp án từng câu dành cho tài khoản VIP.", "La transcription avec l'emplacement des réponses est réservée aux comptes VIP.", "The transcript with each answer's location is for VIP accounts.")}</p>
  );
  const nhanVan = (chu) => <h3 className="m-0 mb-2 text-[13px] font-extrabold uppercase tracking-wide text-[#111]" style={PHONG_THANH}>{chu}</h3>;
  const phanVan = coNguLieu && (
    <>
      {laCO && loiCau.length > 0 && (
        <>
          {nhanVan(tr("Lời nghe theo từng câu · chỗ chứa đáp án tô xanh", "Transcription par question · réponses surlignées", "Transcript per question · answers highlighted"))}
          <LoiNgheTungCau ds={loiCau} onBamCau={toiCau} onCo={nhanCo} />
        </>
      )}
      {laCO && !loiCau.length && (
        <>
          {nhanVan(tr("Lời nghe · câu chứa đáp án tô xanh", "Transcription · réponses surlignées", "Transcript · answers highlighted"))}
          <LoiNgheStudio kq={kq} onBamCau={toiCau} dich={dich} onCo={nhanCo} ds={dsManh} />
        </>
      )}
      {b.image_url && !laCO && <img src={b.image_url} alt={tr("Tài liệu của bài", "Document de l'exercice", "Exercise document")} loading="lazy" className="mx-auto mb-6 block w-full border border-solid border-[#111] object-contain" />}
      {b.reading_text && (
        <>
          {nhanVan(tr("Văn bản gốc · câu chứa đáp án tô xanh", "Texte · réponses surlignées", "Source text · answers highlighted"))}
          <div className="de-van mb-6 p-5 text-[15px] leading-[1.45] sm:p-6">
            <VanBanDapAn html={b.reading_text} ds={dsManh} onCo={(c) => setCoCho(new Set(c))} onBamCau={toiCau}
              className="xl-to-duoc [&_strong:first-child]:block [&_p:first-child]:mb-4 [&_p:first-child]:text-center [&_p:first-child]:text-[20px] [&_p:first-child]:font-bold" />
          </div>
        </>
      )}
    </>
  );
  const cauHoi = ds.length ? (
    <ol className="m-0 list-none space-y-7 p-0 text-[15.5px] leading-snug text-[#111]">
      {ds.map(({ q, i }) => (
        <React.Fragment key={q.id}>
          {q.payload?.nhom && q.payload.nhom !== qs[i - 1]?.payload?.nhom && <li className="text-[20px] font-extrabold uppercase tracking-wide">{q.payload.nhom}</li>}
          <CauXemLai q={q} i={i} exId={b.attempt_id} coCho={coCho.has(i + 1)} onChiCho={chiCho} laCO={laCO} onNghe={onNghe} loiOTrai={loiCau.length > 0 && coNguLieu} />
        </React.Fragment>
      ))}
    </ol>
  ) : (
    <p className="m-0 border border-solid border-[#166534] bg-[#f0fdf4] px-3 py-2 text-[14px] font-bold text-[#166534]">{tr("Bài này không có câu sai.", "Aucune erreur dans cet exercice.", "No mistakes in this exercise.")}</p>
  );
  const chanTrang = (
    <div className="de-chan-trang mx-5 flex items-center justify-between gap-3 py-3 text-[12px] sm:mx-10">
      <strong>FRACILE</strong><span className="truncate">{tieuDe}</span><span className="shrink-0 tabular-nums">Page {trang} sur {tongTrang}</span>
    </div>
  );
  const dauTrang = <div className="de-dau-trang px-6 pb-3 pt-5 text-center text-[13px] uppercase">Corrigé – document réservé au candidat</div>;


  if (cheDo === "chia") {
    return (
      <div ref={goc} onMouseUp={khiNha} className="flex min-h-0 flex-1 gap-0 px-3 pb-3">
        <section className="mcf-scroll min-h-0 min-w-0 overflow-y-auto pr-1" style={{ width: `${cfg.chia}%` }} aria-label={tr("Lời nghe / văn bản gốc", "Transcription / texte", "Transcript / source text")}>
          <article className="de-giay">
            {dauTrang}
            <div className="px-5 pb-8 pt-5 sm:px-8" style={zoom}>{dauBai}{phanNghe}{phanVan}</div>
          </article>
        </section>
        <VachKeo giaTri={cfg.chia} onDoi={(v) => setCfg({ chia: v })} khungRef={goc} />
        <section className="mcf-scroll min-h-0 min-w-0 flex-1 overflow-y-auto pl-1" aria-label={tr("Bài làm của bạn và giải thích", "Votre copie et explications", "Your answers and explanations")}>
          <article className="de-giay">
            <div className="de-dau-trang px-6 pb-3 pt-5 text-center text-[13px] uppercase">{tr("Bài làm của bạn & « Vì sao »", "Votre copie et « Pourquoi »", "Your answers & \"Why\"")}</div>
            <div className="px-5 pb-8 pt-5 sm:px-8" style={zoom}>{cauHoi}</div>
            {chanTrang}
          </article>
        </section>
      </div>
    );
  }
  if (cheDo === "tab") {
    const nutTab = (k, chu) => (
      <button type="button" role="tab" aria-selected={tab === k} onClick={() => setTab(k)}
        className={`min-w-0 flex-1 cursor-pointer truncate rounded-md border-0 px-2 py-2 text-[13px] font-bold transition-colors ${tab === k ? "bg-[#111] text-white" : "bg-transparent text-[#333] hover:bg-[#eee]"}`}>{chu}</button>
    );
    return (
      <div ref={goc} onMouseUp={khiNha} onTouchEnd={khiNha} className="flex min-h-0 w-full min-w-0 flex-1 flex-col">
        <div role="tablist" aria-label={tr("Văn bản hoặc câu hỏi", "Texte ou questions", "Text or questions")} className="mx-2 mb-2 flex shrink-0 gap-1 rounded-lg border border-solid border-[#bbb] bg-white p-1" style={PHONG_THANH}>
          {nutTab("van", `📄 ${laCO ? tr("Lời nghe", "Transcription", "Transcript") : tr("Văn bản", "Texte", "Text")}`)}
          {nutTab("cau", `❓ ${tr("Câu hỏi & Giải thích", "Questions & explications", "Questions & explanations")}`)}
        </div>
        <div className={`mcf-scroll min-h-0 min-w-0 flex-1 overflow-y-auto px-2 pb-12 ${tab === "van" ? "" : "hidden"}`}>
          <article className="de-giay">
            <div className="px-4 pb-8 pt-5" style={zoom}>{phanVan}</div>
          </article>
        </div>
        <div className={`mcf-scroll min-h-0 min-w-0 flex-1 overflow-y-auto px-2 pb-12 ${tab === "cau" ? "" : "hidden"}`}>
          <article className="de-giay">
            {dauTrang}
            <div className="px-4 pb-8 pt-5" style={zoom}>{dauBai}{phanNghe}{cauHoi}</div>
            {chanTrang}
          </article>
        </div>
      </div>
    );
  }
  return (
    <div ref={goc} onMouseUp={khiNha} onTouchEnd={khiNha} className="mcf-scroll min-h-0 w-full min-w-0 flex-1 overflow-y-auto px-2 pb-12 sm:px-6">
      <article className="de-giay mx-auto max-w-[840px]">
        {dauTrang}
        <div className="px-4 pb-8 pt-6 sm:px-14" style={zoom}>
          {dauBai}
          {phanNghe}
          {baoVip}
          {phanVan}
          {cauHoi}
        </div>
        {chanTrang}
      </article>
    </div>
  );
}

/* `duLieu`: dữ liệu đã đọc sẵn (trang Kết quả đã gọi rpc cho báo cáo) hoặc dữ liệu giả của /preview.html.
   `moTai`: { baiIdx, so } để mở thẳng tới một câu. */
export default function XemLaiBaiThi({ attemptIds, tieuDe = "", onDong, duLieu = null, moTai = null, khoe = null }) {
  const [bai, setBai] = useState(duLieu);
  const [loi, setLoi] = useState("");
  const [chiSai, setChiSai] = useState(false);
  const [idx, setIdx] = useState(moTai?.baiIdx ?? 0);
  const [moCau, setMoCau] = useState(moTai?.so ?? null);
  const [toc, setToc] = useState(1);
  const [dich, setDich] = useState(false);
  const [coDich, setCoDich] = useState(false);
  const [bao, setBao] = useState("");
  const [cfg, setCfgGoc] = useTuyChinhThi();
  const [but, setBut] = useState(null);
  const cfgCoBut = { ...cfg, but };
  const setCfg = (x) => setCfgGoc(x);
  const manRong = useManRong(1024);
  const khoa = useMemo(() => (attemptIds ?? []).join(","), [attemptIds]);
  useEffect(() => {
    if (khoa) ghiSuKien("xem_loi_giai", { attemptId: attemptIds?.[0], duLieu: { nguon: "xem_lai_thi", so_luot: attemptIds?.length ?? 0 } });
    if (duLieu) return undefined;
    let huy = false;
    docBaiThi(attemptIds).then((r) => { if (huy) return; if (r.ok) setBai(r.bai); else setLoi(r.thongBao); });
    return () => { huy = true; };
  }, [khoa]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const thoatEsc = (e) => { if (e.key === "Escape" && !e.defaultPrevented) onDong?.(); };
    window.addEventListener("keydown", thoatEsc);
    return () => window.removeEventListener("keydown", thoatEsc);
  }, [onDong]);
  /* 22/12, Phần 4: khoá cuộn trang bên dưới lúc Studio mở; đóng thì trả lại, và đặt lại thẻ meta viewport để trình
     duyệt điện thoại đã lỡ thu nhỏ trang (nội dung tràn ngang) quay về đúng bề rộng thiết bị, thay vì kẹt ở bề rộng cũ. */
  useEffect(() => {
    const cu = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = cu;
      const m = document.querySelector('meta[name="viewport"]');
      if (m) { const c = m.getAttribute("content"); m.setAttribute("content", `${c}, maximum-scale=1`); setTimeout(() => m.setAttribute("content", c), 300); }
    };
  }, []);
  /* Tốc độ áp cho mọi audio đang có trong studio (cả audio riêng từng câu TCF). */
  const goc = useRef(null);
  useEffect(() => { goc.current?.querySelectorAll("audio").forEach((a) => { a.playbackRate = toc; }); }, [toc, idx]);

  const ds = useMemo(() => {
    const coMS = (bai ?? []).some((b) => b.code === "MS"), dem = {};
    const SO = { CO: 1, MS: 2, CE: coMS ? 3 : 2 };
    return (bai ?? []).map((b) => {
      dem[b.code] = (dem[b.code] ?? 0) + 1;
      return { b, soPhan: SO[b.code] ?? 1, soBai: dem[b.code], dauPhan: dem[b.code] === 1 };
    });
  }, [bai]);
  const chon = Math.min(idx, Math.max(0, ds.length - 1));
  const sang = (k) => { setIdx(k); setMoCau(null); };
  const hien = ds[chon];
  const coAudio = !!(hien && (hien.b.audio_url || hien.b.audio_luyen || (hien.b.questions ?? []).some((q) => q.payload?.audio)));

  /* Lưu chữ đang bôi đen vào Sổ từ (bảng so_tu, loai 'tu'): onMouseDown chặn để nút không xoá vùng chọn. */
  const luuSoTu = async () => {
    const chu = String(window.getSelection()?.toString() ?? "").replace(/\s+/g, " ").trim();
    if (!chu) { setBao(tr("Bôi đen một từ hoặc cụm từ trong bài trước đã.", "Sélectionnez d'abord un mot ou une expression.", "Select a word or phrase first.")); return; }
    if (chu.length > 80) { setBao(tr("Chọn ngắn hơn: một từ hoặc cụm từ.", "Sélection trop longue : un mot ou une expression.", "Too long: pick a word or phrase.")); return; }
    const r = await themTu({ exerciseId: hien?.b.exercise_id, tenBai: hien?.b.title, loai: "tu", tu: chu });
    setBao(r ? tr(`Đã lưu « ${chu} » vào Sổ từ.`, `« ${chu} » ajouté au carnet.`, `Saved "${chu}" to your word list.`)
      : tr("Chưa lưu được vào Sổ từ. Kiểm tra đăng nhập rồi thử lại.", "Impossible d'ajouter au carnet. Vérifiez la connexion.", "Couldn't save. Check you're signed in."));
  };
  useEffect(() => { if (!bao) return undefined; const h = setTimeout(() => setBao(""), 3500); return () => clearTimeout(h); }, [bao]);

  const nutNho = "inline-flex h-8 shrink-0 cursor-pointer items-center gap-1 rounded-md border border-solid border-[#bbb] bg-white px-2.5 text-[12px] font-bold text-[#333] hover:border-[#111]";
  return createPortal(
    <div ref={goc} role="dialog" aria-modal="true" aria-label={tr("Chữa đề chi tiết", "Correction détaillée", "Detailed correction")}
      className="de-ban fixed inset-0 z-[320] flex h-[100dvh] w-full max-w-[100vw] flex-col overflow-hidden" {...thuocTinhBan(cfg)}>
      <div className="shrink-0 border-0 border-b border-solid border-[#bbb] bg-white/95 backdrop-blur" style={PHONG_THANH}>
        {/* 22/12, Phần 4: hàng 1 = Đóng, tiêu đề, Aa (popover không được nằm trong vùng cuộn ngang, nó sẽ bị cắt);
            hàng 2 dưới lg = dải công cụ cuộn ngang (lọc câu sai, tốc độ, bản dịch, bút, Sổ từ) để header vừa 390px.
            Từ lg dải này nằm chung hàng 1. */}
        <div className="flex flex-wrap items-center gap-2 px-3 py-2 text-[#111] lg:flex-nowrap">
          <button type="button" onClick={onDong} aria-label={tr("Đóng", "Fermer", "Close")} className={nutNho}><X size={15} /> {tr("Đóng", "Fermer", "Close")}</button>
          <div className="min-w-0 flex-1">
            <div className="truncate text-[11px] font-bold uppercase tracking-[.12em] text-[#555]">{tr("Chữa đề chi tiết", "Correction détaillée", "Detailed correction")}</div>
            <div className="truncate text-[15px] font-bold">{tieuDe || " "}</div>
          </div>
          <div className="order-last flex w-full min-w-0 items-center gap-2 overflow-x-auto no-scrollbar lg:order-none lg:w-auto lg:overflow-visible">
            <label className="inline-flex shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap text-[13px] font-bold">
              <input type="checkbox" checked={chiSai} onChange={(e) => setChiSai(e.target.checked)} className="h-4 w-4 accent-[#111]" />
              {tr("Chỉ xem câu sai & bỏ trống", "Erreurs et réponses vides", "Mistakes & blanks only")}
            </label>
            {coAudio && (
              <div role="group" aria-label={tr("Tốc độ audio", "Vitesse audio", "Audio speed")} className="inline-flex shrink-0 items-center gap-0.5 rounded-md border border-solid border-[#bbb] bg-white p-0.5">
                <Gauge size={14} className="mx-1 text-[#555]" aria-hidden />
                {TOC_DO.map((t) => (
                  <button key={t} type="button" onClick={() => setToc(t)} aria-pressed={toc === t}
                    className={`h-7 cursor-pointer rounded border-0 px-2 text-[12px] font-bold tabular-nums ${toc === t ? "bg-[#111] text-white" : "bg-transparent text-[#333] hover:bg-[#eee]"}`}>{String(t).replace(".", ",")}x</button>
                ))}
              </div>
            )}
            {coDich && (
              <label className="inline-flex shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap text-[13px] font-bold">
                <input type="checkbox" checked={dich} onChange={(e) => setDich(e.target.checked)} className="h-4 w-4 accent-[#111]" />
                {tr("Bản dịch tiếng Việt", "Traduction vietnamienne", "Vietnamese translation")}
              </label>
            )}
            <div className="shrink-0"><ThanhBut but={but} setBut={setBut} /></div>
            <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={luuSoTu} className={`${nutNho} whitespace-nowrap`} title={tr("Bôi đen một từ rồi bấm để lưu vào Sổ từ", "Sélectionnez un mot puis cliquez pour l'ajouter au carnet", "Select a word, then click to save it")}>
              <BookmarkPlus size={14} /> {tr("Lưu vào Sổ từ", "Ajouter au carnet", "Save word")}
            </button>
          </div>
          <NutKhoe the={khoe} className="!h-8 !rounded-md !bg-[#111] !px-2.5 !text-[12px] !text-white"><span className="max-sm:sr-only">{tr("Khoe kết quả", "Partager", "Share result")}</span></NutKhoe>
          <PopoverAa cfg={cfg} setCfg={setCfg} but={but} setBut={setBut} coBut />
        </div>
        {ds.length > 1 && (
          <nav aria-label={tr("Các bài của bài thi", "Exercices de la copie", "Exercises")} className="flex gap-1 overflow-x-auto px-3 no-scrollbar">
            {ds.map((x, j) => (
              <button key={x.b.attempt_id} type="button" onClick={() => sang(j)} aria-current={j === chon ? "step" : undefined}
                className={`shrink-0 cursor-pointer rounded-t-md border border-b-0 border-solid px-3 py-1.5 text-[12.5px] font-bold uppercase ${j === chon ? "border-[#111] bg-white text-[#111]" : "border-[#ccc] bg-[#ececec] text-[#555] hover:bg-white"}`}>
                {TEN_NGAN()[x.b.code] ?? x.b.code} · {tr("Bài", "Ex.", "Ex.")} {x.soBai}
              </button>
            ))}
          </nav>
        )}
      </div>
      {bao && <p role="status" className="m-0 shrink-0 bg-[#111] px-4 py-1.5 text-center text-[13px] font-bold text-white" style={PHONG_THANH}>{bao}</p>}

      <div className="flex min-h-0 flex-1 flex-col pt-3">
        {loi && <p className="mx-auto m-0 max-w-[840px] bg-white p-4 text-sm font-semibold text-danger">{loi}</p>}
        {!bai && !loi && <p className="mx-auto m-0 flex max-w-[840px] items-center gap-2 text-sm text-[#333]"><Loader2 size={16} className="animate-spin" /> {tr("Đang mở bài thi…", "Chargement de la copie…", "Loading the paper…")}</p>}
        {bai && !bai.length && <p className="mx-auto m-0 max-w-[840px] bg-white p-4 text-sm text-[#333]">{tr("Không có phần trắc nghiệm nào để xem lại (Viết và Nói xem ở phiếu chấm).", "Aucune épreuve à revoir (écrit et oral : voir la fiche d'évaluation).", "Nothing to review (writing and speaking have their own feedback).")}</p>}
        {hien && (
          <TrangBai key={hien.b.attempt_id} b={hien.b} soPhan={hien.soPhan} dauPhan={hien.dauPhan} soBai={hien.soBai}
            chiSai={chiSai} trang={chon + 1} tongTrang={ds.length} tieuDe={tieuDe} che={!manRong ? "tab" : cfg.boCuc !== "mot" ? "chia" : "mot"}
            cfg={cfgCoBut} setCfg={setCfg} toc={toc} moCau={moCau} dich={{ bat: dich, bao: setCoDich }} />
        )}
        {ds.length > 1 && (
          <div className="flex shrink-0 items-center gap-2 border-0 border-t border-solid border-[#ccc] bg-white px-3 py-2" style={PHONG_THANH}>
            <button type="button" disabled={chon === 0} onClick={() => sang(chon - 1)}
              className="inline-flex h-9 cursor-pointer items-center gap-1 rounded-none border-[1.5px] border-solid border-[#111] bg-white px-3 text-[12.5px] font-bold uppercase text-[#111] hover:bg-[#f2f2f2] disabled:invisible"><ChevronLeft size={15} /> {tr("Bài trước", "Précédent", "Previous")}</button>
            <span className="flex-1 text-center text-[13px] italic text-[#444]">{chon + 1} / {ds.length}</span>
            <button type="button" disabled={chon === ds.length - 1} onClick={() => sang(chon + 1)}
              className="inline-flex h-9 cursor-pointer items-center gap-1 rounded-none border-[1.5px] border-solid border-[#111] bg-[#111] px-3 text-[12.5px] font-bold uppercase text-white hover:bg-[#333] disabled:invisible">{tr("Bài sau", "Suivant", "Next")} <ChevronRight size={15} /></button>
          </div>
        )}
      </div>
    </div>,
    document.body,
  );
}
