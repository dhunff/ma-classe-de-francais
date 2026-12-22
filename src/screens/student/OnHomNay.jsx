import React, { useEffect, useMemo, useRef, useState } from "react";
import DaiDauTrang from "../../shared/DaiDauTrang.jsx";
import { Link } from "react-router-dom";
import { ArrowRight, CalendarCheck, CircleCheck, XCircle, Lightbulb, RotateCcw, BookOpen, Layers, PartyPopper, HelpCircle, PenLine } from "lucide-react";
import { tr } from "../../shared/i18n.jsx";
import { phat } from "../../shared/amThanh.js";
import { choTrong } from "../../shared/choTrong.jsx";
import { ghiSuKien } from "../../shared/suKien.js";
import { timCau } from "../../content/nguPhap/index.js";
import { tronPa, ghepSap, dungCauNguPhap } from "../../content/nguPhap/cham.js";
import { SO_MUC_PHIEN, NUT_THE, docMucOnHomNay, chuanHoaMuc, xepXenKe, chamCauOn, chamThe, ghiCauNguPhapOn, chamLoiViet } from "../../shared/onHomNay.js";
import { SO_KIEM_CON_NHO, kyDangVuot, chonCauKiem } from "../../shared/doKho.js";
import { docCauKiem, docDoKho, kyCuaLuot, kyCuaMuc } from "../../shared/duLieuDoKho.js";
import { docCauCoGoiY, xemGoiY } from "../../shared/goiYDuLieu.js";
import NutGoiY from "../practice/NutGoiY.jsx";
import { TheKiemTra } from "./KiemTraDinhKy.jsx";

/* « Ôn hôm nay » (06/12, Phần D chặng 2). Luật ở docs/phan-tich-C-nguyen-tac.md mục 3:
 *   L1  đáp án và lời giải chỉ hiện SAU khi trả lời hoặc bấm « Không nhớ ». Câu hỏi: trình duyệt
 *       không hề có đáp án (cham-on-tap trả về sau khi chấm). Thẻ: mặt sau chỉ hiện khi lật.
 *   L2  câu gõ được thì cho gõ; trắc nghiệm giữ nguyên.
 *   L3  sau mỗi mục hiện đúng hoặc sai kèm lời giải ngắn.
 *   L7  xen kẽ chỉ mục dễ lẫn (xepXenKe); thẻ từ vựng học thành khối.
 *   L10 không hiện mức thành thạo, tỉ lệ, hay số mục (chủ dự án 06/12: chỉ thanh tiến độ, không số).
 * Màn hình KHÔNG đọc bảng lich_on: mọi thứ qua RPC / Edge Function trong shared/onHomNay.js.
 *
 * Xem thử: /preview.html → « Ôn hôm nay » (prop `duLieu` + `api` giả). */

const API_THAT = { docMuc: docMucOnHomNay, chamCau: chamCauOn, chamThe, ghiNguPhap: ghiCauNguPhapOn, chamLoiViet, docKiem: docCauKiem, docDoKho,
  docCauCoGoiY, xemGoiY };
const NGUON = { nguon: "on_hom_nay" };

const nutChinh = "inline-flex cursor-pointer items-center gap-2 rounded-full border-0 bg-primary px-5 py-2.5 font-sans text-sm font-bold text-on-primary transition-transform active:scale-95";
const nutPhu = "inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-solid border-line bg-surface px-4 py-2.5 font-sans text-sm font-semibold text-soft hover:border-primary hover:text-ink";

/* Bắt Enter ở cấp cửa sổ khi đang xem kết quả (ô nhập đã khoá nên mất focus). */
function useEnter(bat, fn) {
  const ref = useRef(fn);
  ref.current = fn;
  useEffect(() => {
    if (!bat) return undefined;
    const h = (e) => { if (e.key === "Enter" && e.target?.tagName !== "TEXTAREA") { e.preventDefault(); ref.current(); } };
    const t = setTimeout(() => window.addEventListener("keydown", h), 0);
    return () => { clearTimeout(t); window.removeEventListener("keydown", h); };
  }, [bat]);
}

/* Khối kết quả dùng chung cho câu hỏi và câu ngữ pháp (L3). */
function KetQua({ dung, khongNho, dapAn, loiGiai, onTiep }) {
  useEnter(true, onTiep);
  return (
    <div className={`mt-4 rounded-2xl p-4 ${dung ? "bg-ok-soft" : "bg-danger-soft"}`} role="status">
      <p className={`m-0 flex items-center gap-2 font-extrabold ${dung ? "text-ok" : "text-danger"}`}>
        {dung ? <CircleCheck size={18} /> : <XCircle size={18} />}
        {dung ? tr("Chính xác!", "Exact !", "Correct!") : khongNho ? tr("Không sao, xem lại nhé", "Pas grave, voici la réponse", "No problem, here is the answer") : tr("Chưa đúng", "Pas tout à fait", "Not quite")}
      </p>
      {!dung && dapAn != null && dapAn !== "" && (
        <p className="m-0 mt-1.5 text-sm text-ink">{tr("Đáp án", "Réponse", "Answer")}: <strong lang="fr">{Array.isArray(dapAn) ? dapAn.join(" ") : String(dapAn)}</strong></p>
      )}
      {loiGiai ? (
        <p className="m-0 mt-1.5 flex gap-1.5 whitespace-pre-line text-sm text-ink"><Lightbulb size={15} className="mt-0.5 shrink-0 text-warn" />{loiGiai}</p>
      ) : null}
      {!dung && <p className="m-0 mt-2 text-xs text-soft">{tr("Câu này sẽ quay lại vào ngày mai.", "Cette question reviendra demain.", "This one will come back tomorrow.")}</p>}
      <div className="mt-3 flex justify-end">
        <button type="button" onClick={onTiep} className={nutChinh}>{tr("Tiếp", "Suivant", "Next")} <ArrowRight size={16} /></button>
      </div>
    </div>
  );
}

function NutKiem({ onKiem, onKhongNho, dang, loi }) {
  return (
    <div className="mt-5 flex flex-wrap items-center justify-end gap-2">
      {loi && <span className="mr-auto text-sm font-semibold text-danger">{loi}</span>}
      <button type="button" onClick={onKhongNho} disabled={dang} className={nutPhu}><HelpCircle size={15} /> {tr("Không nhớ", "Je ne sais plus", "I don't remember")}</button>
      <button type="button" onClick={onKiem} disabled={dang} className={`${nutChinh} disabled:opacity-60`}>
        {dang ? tr("Đang chấm…", "Correction…", "Checking…") : tr("Kiểm tra", "Vérifier", "Check")}
      </button>
    </div>
  );
}

/* ─────────── Câu hỏi trong kho (chấm ở máy chủ) ─────────── */
function MucCau({ muc, api, onXong }) {
  const q = muc.cau, bai = muc.bai;
  const [tl, setTl] = useState(q.type === "qcm" ? null : "");
  const [dang, setDang] = useState(false);
  const [kq, setKq] = useState(null);          // { correct, explanation, expected, khongNho }
  const [loi, setLoi] = useState("");
  const oNhap = useRef(null);
  useEffect(() => { if (q.type !== "qcm") oNhap.current?.focus(); }, [q.type]);
  /* Gợi ý từng bước (Phần D chặng 6, migration 259). Đúng sau khi mở gợi ý → máy chủ tính 'dung_co_goi_y'. */
  const [tongGoiY, setTongGoiY] = useState(0);
  useEffect(() => {
    let con = true;
    api.docCauCoGoiY?.([q.id]).then((m) => { if (con) setTongGoiY(m?.[q.id] || 0); });
    return () => { con = false; };
  }, [q.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const coTl = q.type === "qcm" ? tl != null : String(tl ?? "").trim() !== "";
  const gui = async (khongNho) => {
    if (dang || kq) return;
    if (!khongNho && !coTl) { setLoi(tr("Chọn hoặc gõ câu trả lời trước đã.", "Choisissez ou tapez une réponse d'abord.", "Pick or type an answer first.")); oNhap.current?.focus(); return; }
    setDang(true); setLoi("");
    const r = await api.chamCau(q.id, tl, khongNho);
    setDang(false);
    if (!r) { setLoi(tr("Chưa chấm được. Kiểm tra mạng rồi bấm lại.", "Correction impossible. Vérifiez la connexion et réessayez.", "Could not check. Check your connection and try again.")); return; }
    if (khongNho) ghiSuKien("xem_loi_giai", { exerciseId: bai.id, questionId: q.id, duLieu: NGUON });
    phat(r.correct ? "dung" : "sai");
    setKq({ ...r, khongNho });
  };

  return (
    <div>
      <p className="m-0 flex flex-wrap items-center gap-2 text-xs font-bold text-soft">
        <BookOpen size={14} /> <span className="min-w-0 truncate">{bai.title}</span>{bai.level && <span className="rounded-full bg-surface2 px-2 py-0.5">{bai.level}</span>}
      </p>
      {(bai.audioUrl || q.audio) && <audio controls preload="none" src={q.audio || bai.audioUrl} className="mt-3 w-full" />}
      {bai.imageUrl && <img src={bai.imageUrl} alt="" className="mt-3 max-h-64 max-w-full rounded-2xl" />}
      {bai.readingText && (
        <details className="mt-3 rounded-2xl border border-solid border-line bg-surface2 px-4 py-2">
          <summary className="cursor-pointer text-sm font-bold text-ink">{tr("Xem lại bài đọc", "Revoir le texte", "Show the text")}</summary>
          <div className="mt-2 max-h-80 overflow-y-auto text-[15px] leading-relaxed text-ink [&_p]:m-0 [&_p+p]:mt-2" lang="fr" dangerouslySetInnerHTML={{ __html: bai.readingText }} />
        </details>
      )}
      {q.doc && <div className="mt-3 rounded-2xl border border-solid border-line bg-surface2 px-4 py-3 text-[15px] leading-relaxed text-ink [&_p]:m-0 [&_p+p]:mt-2" lang="fr" dangerouslySetInnerHTML={{ __html: q.doc }} />}
      <p lang="fr" className="m-0 mt-4 text-lg font-bold leading-snug text-ink">{choTrong(q.prompt)}</p>

      {q.type === "qcm" ? (
        <div className="mt-4 grid gap-2">
          {(q.options ?? []).map((o, j) => {
            const chon = tl === j;
            const sai = kq && chon && !kq.correct, dung = kq && ((chon && kq.correct) || (!kq.correct && kq.expected != null && o === kq.expected));
            return (
              <button key={j} type="button" disabled={!!kq || dang} onClick={() => { setTl(j); setLoi(""); }} lang="fr"
                className={`flex min-w-0 items-center gap-3 rounded-2xl border-2 border-solid px-4 py-3 text-left font-sans text-[15px] font-semibold transition-colors ${
                  dung ? "border-ok bg-ok-soft text-ink" : sai ? "border-danger bg-danger-soft text-ink line-through" : chon ? "border-primary bg-primary-soft text-ink" : "cursor-pointer border-line bg-surface text-ink hover:border-primary"}`}>
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-surface2 text-xs font-extrabold text-soft">{String.fromCharCode(65 + j)}</span>
                {q.optionImages?.[j] && <img src={q.optionImages[j]} alt="" className="h-12 w-12 rounded-lg object-cover" />}
                <span className="min-w-0 flex-1">{o === String.fromCharCode(65 + j) ? null : o}</span>
              </button>
            );
          })}
        </div>
      ) : (
        <input ref={oNhap} type="text" value={tl ?? ""} disabled={!!kq || dang} lang="fr" autoComplete="off" autoCapitalize="off" spellCheck={false}
          onChange={(e) => { setTl(e.target.value); setLoi(""); }}
          onKeyDown={(e) => { if (e.key === "Enter" && !kq) { e.preventDefault(); gui(false); } }}
          placeholder={tr("Gõ câu trả lời", "Tapez votre réponse", "Type your answer")}
          className={`mt-4 w-full rounded-2xl border-2 border-solid bg-surface px-4 py-3 font-sans text-lg text-ink outline-none focus:border-primary ${kq ? (kq.correct ? "border-ok" : "border-danger") : "border-line"}`} />
      )}

      {api.xemGoiY && <NutGoiY qid={q.id} tong={tongGoiY} xem={api.xemGoiY} khoa={!!kq || dang} />}
      {kq ? <KetQua dung={kq.correct} khongNho={kq.khongNho} dapAn={kq.expected} loiGiai={kq.explanation} onTiep={() => onXong(kq.correct)} />
        : <NutKiem onKiem={() => gui(false)} onKhongNho={() => gui(true)} dang={dang} loi={loi} />}
    </div>
  );
}

/* ─────────── Lỗi còn lại trong bài viết (Phần D chặng 5, migration 258) ───────────
   Đoạn sai + lời giải thích lấy từ phiếu AI chấm bản sửa; học sinh gõ lại cho đúng. Bản đúng chỉ về sau khi
   máy chủ chấm (L1). Không có chữ nào khác của bài viết ở đây. */
function MucLoiViet({ muc, api, onXong }) {
  const [tl, setTl] = useState(muc.trich);
  const [dang, setDang] = useState(false);
  const [kq, setKq] = useState(null);
  const [loi, setLoi] = useState("");
  const oNhap = useRef(null);
  useEffect(() => { oNhap.current?.focus(); oNhap.current?.select(); }, []);
  const gui = async (khongNho) => {
    if (dang || kq) return;
    if (!khongNho && (!tl.trim() || tl.trim() === muc.trich.trim())) { setLoi(tr("Sửa đoạn này trước đã.", "Corrigez d'abord ce passage.", "Correct the passage first.")); oNhap.current?.focus(); return; }
    setDang(true); setLoi("");
    const r = await api.chamLoiViet(muc.ma, tl, khongNho);
    setDang(false);
    if (!r) { setLoi(tr("Chưa chấm được. Kiểm tra mạng rồi bấm lại.", "Correction impossible. Vérifiez la connexion et réessayez.", "Could not check. Check your connection and try again.")); return; }
    if (khongNho) ghiSuKien("xem_loi_giai", { duLieu: { ...NGUON, loai: "loi_viet" } });
    phat(r.correct ? "dung" : "sai");
    setKq({ ...r, khongNho });
  };
  return (
    <div>
      <p className="m-0 flex items-center gap-2 text-xs font-bold text-soft"><PenLine size={14} /> {tr("Lỗi trong bài viết của bạn", "Une erreur de votre texte", "A mistake from your writing")}</p>
      <p className="m-0 mt-3 text-sm text-soft">{tr("Đoạn này trong bài bạn viết còn lỗi. Gõ lại cho đúng:", "Ce passage de votre texte contient une erreur. Réécrivez-le correctement :", "This passage from your text has a mistake. Retype it correctly:")}</p>
      <p lang="fr" className="m-0 mt-2 text-xl font-bold leading-snug text-danger">{muc.trich}</p>
      {muc.giaiThich && <p className="m-0 mt-2 flex gap-1.5 text-sm text-ink"><Lightbulb size={15} className="mt-0.5 shrink-0 text-warn" />{muc.giaiThich}</p>}
      <input ref={oNhap} type="text" value={tl} disabled={!!kq || dang} lang="fr" autoComplete="off" autoCapitalize="off" spellCheck={false}
        onChange={(e) => { setTl(e.target.value); setLoi(""); }}
        onKeyDown={(e) => { if (e.key === "Enter" && !kq) { e.preventDefault(); gui(false); } }}
        aria-label={tr("Đoạn đã sửa", "Passage corrigé", "Corrected passage")}
        className={`mt-4 w-full rounded-2xl border-2 border-solid bg-surface px-4 py-3 font-sans text-lg text-ink outline-none focus:border-primary ${kq ? (kq.correct ? "border-ok" : "border-danger") : "border-line"}`} />
      {kq ? <KetQua dung={kq.correct} khongNho={kq.khongNho} dapAn={kq.expected} loiGiai="" onTiep={() => onXong(kq.correct)} />
        : <NutKiem onKiem={() => gui(false)} onKhongNho={() => gui(true)} dang={dang} loi={loi} />}
    </div>
  );
}

/* ─────────── Câu ngữ pháp (nội dung trong bundle, như bài Học ngữ pháp) ─────────── */
function MucNguPhap({ muc, api, onXong }) {
  const c = muc.np;
  const [tl, setTl] = useState(() => (c.dang === "sua" ? c.de : c.loai === "sap" ? [] : undefined));
  const [kq, setKq] = useState(null);           // { dung, khongNho }
  const [loi, setLoi] = useState("");
  const oNhap = useRef(null);
  useEffect(() => { if (c.loai === "dien") oNhap.current?.focus(); }, [c.loai]);
  const coTl = c.loai === "sap" ? (tl ?? []).length === c.tu.length : tl != null && tl !== "" && tl !== c.de;

  const gui = (khongNho) => {
    if (kq) return;
    if (!khongNho && !coTl) { setLoi(tr("Trả lời trước đã.", "Répondez d'abord.", "Answer first.")); return; }
    const d = !khongNho && dungCauNguPhap(c, tl);
    if (khongNho) ghiSuKien("xem_loi_giai", { duLieu: { ...NGUON, loai: "ngu_phap" } });
    phat(d ? "dung" : "sai");
    setKq({ dung: d, khongNho });
    api.ghiNguPhap(c.__ma ?? muc.ma, c.__goc ?? c.de, d);   // lỗi mạng: bỏ qua, mục còn nguyên trong lịch
  };
  const dapAn = c.loai !== "qcm" ? c.dap[0] : c.dang === "vf" ? undefined : c.pa[c.dap];

  return (
    <div>
      <p className="m-0 flex items-center gap-2 text-xs font-bold text-soft"><BookOpen size={14} /> {tr("Ngữ pháp", "Grammaire", "Grammar")} · <span className="min-w-0 truncate">{c.__ten}</span></p>
      <p className="m-0 mt-3 text-xs font-extrabold uppercase tracking-wider text-soft">
        {c.dang === "vf" ? tr("Đúng hay sai?", "Vrai ou faux ?", "True or false?")
          : c.dang === "sua" ? tr("Tìm và sửa lỗi trong câu", "Trouvez et corrigez l'erreur", "Find and fix the mistake")
            : c.loai === "sap" ? tr("Sắp xếp thành câu đúng", "Remettez dans l'ordre", "Put in order")
              : c.loai === "qcm" ? tr("Chọn đáp án đúng", "Choisissez la bonne réponse", "Choose the right answer") : tr("Điền vào chỗ trống", "Complétez", "Fill in the blank")}
      </p>
      <p lang="fr" className={`m-0 mt-2 text-xl font-bold leading-snug ${c.dang === "sua" ? "text-danger" : "text-ink"}`}>{choTrong(c.loai === "sap" ? c.goiY : c.de)}</p>

      {c.loai === "qcm" ? (
        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          {c.pa.map((p, k) => {
            const chon = tl === k, dung = kq && k === c.dap, sai = kq && chon && k !== c.dap;
            return (
              <button key={k} type="button" disabled={!!kq} onClick={() => { setTl(k); setLoi(""); }} lang="fr"
                className={`rounded-2xl border-2 border-solid px-4 py-3 text-left font-sans text-[15px] font-semibold ${dung ? "border-ok bg-ok-soft text-ink" : sai ? "border-danger bg-danger-soft text-ink line-through" : chon ? "border-primary bg-primary-soft text-ink" : "cursor-pointer border-line bg-surface text-ink hover:border-primary"}`}>{p}</button>
            );
          })}
        </div>
      ) : c.loai === "sap" ? (
        <div className="mt-4">
          <div className="flex min-h-[52px] flex-wrap gap-2 rounded-2xl border-2 border-dashed border-line p-2">
            {(tl ?? []).map((k, j) => (
              <button key={j} type="button" disabled={!!kq} onClick={() => setTl((x) => x.filter((_, i) => i !== j))} lang="fr"
                className="cursor-pointer rounded-xl border-0 bg-primary px-3 py-2 font-sans text-base font-semibold text-on-primary disabled:cursor-default">{c.tu[k]}</button>
            ))}
          </div>
          <div className="mt-2 flex flex-wrap gap-2">
            {c.thuTu.map((k) => {
              const daDung = (tl ?? []).includes(k);
              return (
                <button key={k} type="button" disabled={daDung || !!kq} onClick={() => { setTl((x) => [...(x ?? []), k]); setLoi(""); }} lang="fr"
                  className={`rounded-xl border border-solid px-3 py-2 font-sans text-base font-semibold ${daDung ? "border-line bg-surface2 text-transparent" : "cursor-pointer border-line bg-surface text-ink hover:border-primary"}`}>{c.tu[k]}</button>
              );
            })}
          </div>
          {kq && !kq.dung && <p className="m-0 mt-2 text-sm text-soft" lang="fr">{ghepSap(c, tl)}</p>}
        </div>
      ) : (
        <input ref={oNhap} type="text" value={tl ?? ""} disabled={!!kq} lang="fr" autoComplete="off" autoCapitalize="off" spellCheck={false}
          onChange={(e) => { setTl(e.target.value); setLoi(""); }}
          onKeyDown={(e) => { if (e.key === "Enter" && !kq) { e.preventDefault(); gui(false); } }}
          placeholder={tr("Gõ câu trả lời", "Tapez votre réponse", "Type your answer")}
          className={`mt-4 w-full rounded-2xl border-2 border-solid bg-surface px-4 py-3 font-sans text-lg text-ink outline-none focus:border-primary ${kq ? (kq.dung ? "border-ok" : "border-danger") : "border-line"}`} />
      )}

      {kq ? <KetQua dung={kq.dung} khongNho={kq.khongNho} dapAn={dapAn} loiGiai={c.giai} onTiep={() => onXong(kq.dung)} />
        : <NutKiem onKiem={() => gui(false)} onKhongNho={() => gui(true)} dang={false} loi={loi} />}
    </div>
  );
}

/* ─────────── Thẻ Flashcard (SM-2 ở máy chủ) ─────────── */
const NHAN_NUT = () => ({
  khong_nho: tr("Quên rồi", "Oublié", "Forgot"),
  kho: tr("Khó", "Difficile", "Hard"),
  dung: tr("Tốt", "Bien", "Good"),
  de: tr("Dễ", "Facile", "Easy"),
});
const MAU_NUT = { khong_nho: "bg-danger text-white", kho: "bg-warn text-white", dung: "bg-primary text-on-primary", de: "bg-ok text-white" };

function MucThe({ muc, api, onXong }) {
  const [lat, setLat] = useState(false);
  const [dang, setDang] = useState(false);
  const [loi, setLoi] = useState("");
  useEnter(!lat, () => setLat(true));
  const nhan = NHAN_NUT();
  const cham = async (k) => {
    if (dang) return;
    setDang(true); setLoi("");
    const r = await api.chamThe(muc.loai, muc.ma, k);
    setDang(false);
    /* Biên nhận không khớp thì KHÔNG lật sang thẻ sau: học sinh tưởng đã lưu (bài học 091). */
    if (!r?.ok) { setLoi(`${tr("Chưa lưu được, bấm lại.", "Non enregistré, réessayez.", "Not saved, try again.")}${r?.loi ? ` (${r.loi})` : ""}`); return; }
    phat(k === "khong_nho" ? "sai" : "dung");
    onXong(k !== "khong_nho");
  };
  return (
    <div>
      <p className="m-0 flex items-center gap-2 text-xs font-bold text-soft"><Layers size={14} /> {muc.loai === "so_tu" ? tr("Flashcard của bạn", "Vos flashcards", "Your flashcards") : tr("Flashcard", "Flashcard", "Flashcard")}</p>
      <div className="mt-3 rounded-3xl border border-solid border-line bg-surface2 px-5 py-8 text-center">
        <p lang="fr" className="m-0 text-2xl font-extrabold text-ink">{muc.truoc}</p>
        {muc.phienAm && <p className="m-0 mt-1 text-sm text-soft">{muc.phienAm}</p>}
        {lat && (
          <div className="mt-5 border-0 border-t border-solid border-line pt-5">
            <p className="m-0 whitespace-pre-line text-lg font-semibold text-ink">{muc.sau}</p>
            {muc.viDu && <p lang="fr" className="m-0 mt-2 whitespace-pre-line text-sm italic text-soft">{muc.viDu}</p>}
          </div>
        )}
      </div>
      {!lat ? (
        <div className="mt-5 flex justify-center">
          <button type="button" onClick={() => setLat(true)} className={nutChinh}><RotateCcw size={16} /> {tr("Lật thẻ", "Retourner", "Flip")}</button>
        </div>
      ) : (
        <div className="mt-5">
          <p className="m-0 text-center text-sm text-soft">{tr("Bạn nhớ thẻ này thế nào?", "Vous vous en souveniez ?", "How well did you remember?")}</p>
          <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {NUT_THE.map((k) => (
              <button key={k} type="button" disabled={dang} onClick={() => cham(k)}
                className={`min-w-0 cursor-pointer rounded-2xl border-0 px-3 py-3 font-sans text-sm font-bold disabled:opacity-60 ${MAU_NUT[k]}`}>{nhan[k]}</button>
            ))}
          </div>
          {loi && <p className="m-0 mt-2 text-center text-sm font-semibold text-danger">{loi}</p>}
        </div>
      )}
    </div>
  );
}

/* Câu ngữ pháp: tìm lại câu trong bundle. Đề đã sửa thì không tìm thấy (khoá là nguyên văn đề):
 * bỏ khỏi phiên, mục vẫn ở lịch (như tab « Ôn ngữ pháp » cũ). */
function ganNoiDung(ds) {
  return ds.map((m) => {
    if (m.loai !== "ngu_phap") return m;
    const g = timCau(m.ma, m.cauGoc);
    return g ? { ...m, np: tronPa([g])[0] } : null;
  }).filter(Boolean);
}

/* Vài câu đã đúng từ lâu. Kỹ năng lớn nào học sinh đang « liên tục đúng trên 90 % » thì lấy câu khó hơn
 * của kỹ năng đó trước (L9). Lỗi ở đâu cũng trả [] chứ không làm hỏng phiên. */
async function docKiemCoChon(api) {
  if (!api.docKiem || !api.docDoKho) return [];
  try {
    const [pool, dk] = await Promise.all([api.docKiem(30), api.docDoKho()]);
    if (!pool?.length) return [];
    const ds = pool.map(chuanHoaMuc).filter(Boolean);
    return chonCauKiem(ds, SO_KIEM_CON_NHO, kyDangVuot(dk?.luot ?? [], kyCuaLuot), kyCuaMuc, dk?.doKho ?? {});
  } catch { return []; }
}

export default function OnHomNay({ duLieu, api: apiThu, kiemTra: kiemTraThu }) {
  const api = apiThu ?? API_THAT;
  const [trang, setTrang] = useState("tai");     // tai | loi | phien | het | trong
  const [ds, setDs] = useState([]);
  const [vt, setVt] = useState(0);
  const [conNua, setConNua] = useState(false);
  const [daOn, setDaOn] = useState(false);        // đã ôn ít nhất một phiên trong lần mở màn này
  const kqRef = useRef([]);

  const nap = async () => {
    setTrang("tai");
    const [r, kiem] = await Promise.all([
      duLieu ? { muc: (duLieu.muc ?? []).map(chuanHoaMuc).filter(Boolean), conNua: !!duLieu.conNua } : api.docMuc(SO_MUC_PHIEN),
      duLieu ? (duLieu.kiem ?? []).map(chuanHoaMuc).filter(Boolean) : docKiemCoChon(api),
    ]);
    if (!r) { setTrang("loi"); return; }
    /* Câu « kiểm còn nhớ » (D1, chặng 3): không trùng mục đến hạn; hỏng thì phiên vẫn chạy với mục đến hạn. */
    const coMa = new Set(r.muc.map((m) => `${m.loai}:${m.ma}`));
    const muc = xepXenKe(ganNoiDung([...r.muc, ...kiem.filter((m) => !coMa.has(`${m.loai}:${m.ma}`))]));
    setConNua(r.conNua);
    setDs(muc); setVt(0); kqRef.current = [];
    if (!muc.length) { setTrang(daOn ? "het" : "trong"); return; }
    ghiSuKien("mo_bai", { duLieu: NGUON });
    setTrang("phien");
  };
  useEffect(() => { nap(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const xongMuc = (dung) => {
    kqRef.current.push(!!dung);
    const sau = vt + 1;
    if (sau >= ds.length) {
      /* du_lieu chỉ số đếm (không bao giờ chữ học sinh gõ). Màn hình KHÔNG hiện các số này (L10). */
      ghiSuKien("nop_bai", { duLieu: { ...NGUON, so_muc: ds.length, so_dung: kqRef.current.filter(Boolean).length } });
      phat("thang");
      setDaOn(true);
      setTrang("het");
    }
    setVt(sau);
  };

  const muc = ds[vt];
  const tienDo = ds.length ? Math.min(1, vt / ds.length) : 0;

  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-6 sm:px-6">
      {trang !== "phien" ? (
        <DaiDauTrang kieu="on_tap" cam="hoc" khongDe tieuDe={tr("Ôn hôm nay", "Révisions du jour", "Today's review")}
          moTa={tr("Những câu bạn từng sai, thẻ đến hạn và vài câu cũ để xem còn nhớ không.", "Vos erreurs, vos cartes à revoir et quelques anciennes questions pour vérifier que vous vous en souvenez.", "Your past mistakes, due cards and a few older questions to check you still remember.")} />
      ) : (
      <header className="flex items-center gap-3">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-primary-soft text-primary"><CalendarCheck size={22} /></span>
        <div className="min-w-0">
          <h1 className="m-0 text-2xl font-extrabold text-ink">{tr("Ôn hôm nay", "Révisions du jour", "Today's review")}</h1>
          <p className="m-0 text-sm text-soft">{tr("Những câu bạn từng sai, thẻ đến hạn và vài câu cũ để xem còn nhớ không.", "Vos erreurs, vos cartes à revoir et quelques anciennes questions pour vérifier que vous vous en souvenez.", "Your past mistakes, due cards and a few older questions to check you still remember.")}</p>
        </div>
      </header>
      )}

      {/* Lời mời kiểm tra định kỳ (D2, chặng 7): chỉ hiện khi tới lượt hoặc đang dở. Xem thử thì dùng dữ liệu giả. */}
      <TheKiemTra duLieu={duLieu ? (kiemTraThu ?? null) : undefined} />

      {trang === "phien" && (
        <div className="mt-5 h-2 overflow-hidden rounded-full bg-surface2" role="progressbar" aria-label={tr("Tiến độ phiên ôn", "Progression", "Session progress")}
          aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(tienDo * 100)}>
          <div className="h-full rounded-full bg-primary transition-[width] duration-500 ease-out" style={{ width: `${tienDo * 100}%` }} />
        </div>
      )}

      <section className="mt-5 rounded-2xl border border-solid border-line bg-surface p-5 shadow-sm sm:p-6">
        {trang === "tai" && <p className="m-0 py-8 text-center text-soft">{tr("Đang lấy các mục cần ôn…", "Chargement des révisions…", "Loading your review…")}</p>}

        {trang === "loi" && (
          <div className="py-6 text-center">
            <p className="m-0 font-semibold text-danger">{tr("Không đọc được danh sách ôn.", "Impossible de charger les révisions.", "Could not load your review.")}</p>
            <button type="button" onClick={nap} className={`${nutChinh} mt-4`}><RotateCcw size={16} /> {tr("Thử lại", "Réessayer", "Try again")}</button>
          </div>
        )}

        {trang === "phien" && muc && (
          muc.loai === "cau" ? <MucCau key={`${vt}-${muc.ma}`} muc={muc} api={api} onXong={xongMuc} />
            : muc.loai === "ngu_phap" ? <MucNguPhap key={`${vt}-${muc.ma}`} muc={muc} api={api} onXong={xongMuc} />
            : muc.loai === "loi_viet" ? <MucLoiViet key={`${vt}-${muc.ma}`} muc={muc} api={api} onXong={xongMuc} />
              : <MucThe key={`${vt}-${muc.ma}`} muc={muc} api={api} onXong={xongMuc} />
        )}

        {trang === "het" && (
          <div className="py-6 text-center">
            <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-ok-soft text-ok"><PartyPopper size={28} /></span>
            {conNua ? (
              <>
                <h2 className="m-0 mt-3 text-xl font-extrabold text-ink">{tr("Xong một phiên!", "Une session de faite !", "Session done!")}</h2>
                <p className="m-0 mt-1 text-soft">{tr("Vẫn còn mục đến hạn. Ôn tiếp ngay, hoặc quay lại sau.", "Il reste des révisions. Continuez ou revenez plus tard.", "There is more due. Keep going, or come back later.")}</p>
                <div className="mt-4 flex flex-wrap justify-center gap-2">
                  <button type="button" onClick={nap} className={nutChinh}>{tr("Ôn tiếp", "Continuer", "Keep going")} <ArrowRight size={16} /></button>
                  <Link to="/etudiant/dashboard" className={`${nutPhu} no-underline`}>{tr("Về trang chủ", "Accueil", "Home")}</Link>
                </div>
              </>
            ) : (
              <>
                <h2 className="m-0 mt-3 text-xl font-extrabold text-ink">{tr("Hôm nay đã ôn xong", "Révisions du jour terminées", "All done for today")}</h2>
                <p className="m-0 mt-1 text-soft">{tr("Các mục sẽ tự quay lại đúng ngày cần ôn. Mai gặp lại nhé!", "Chaque élément reviendra au bon moment. À demain !", "Each item comes back when it is due. See you tomorrow!")}</p>
                <Link to="/etudiant/dashboard" className={`${nutPhu} mt-4 no-underline`}>{tr("Về trang chủ", "Accueil", "Home")}</Link>
              </>
            )}
          </div>
        )}

        {trang === "trong" && (
          <div className="py-6 text-center">
            <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-ok-soft text-ok"><CircleCheck size={28} /></span>
            <h2 className="m-0 mt-3 text-xl font-extrabold text-ink">{tr("Hôm nay chưa có gì cần ôn", "Rien à revoir aujourd'hui", "Nothing to review today")}</h2>
            <p className="m-0 mt-1 text-soft">{tr("Câu bạn làm sai ở Luyện tập, câu ngữ pháp sai và thẻ Flashcard sẽ xuất hiện ở đây khi đến hạn.", "Vos erreurs d'entraînement, de grammaire et vos flashcards apparaîtront ici le moment venu.", "Practice and grammar mistakes and your flashcards show up here when they are due.")}</p>
            <Link to="/etudiant/entrainement" className={`${nutChinh} mt-4 no-underline`}>{tr("Đi luyện tập", "S'entraîner", "Go practise")} <ArrowRight size={16} /></Link>
          </div>
        )}
      </section>
    </div>
  );
}

/* Thẻ ở trang chủ. KHÔNG hiện số mục (chủ dự án 06/12): chỉ « có mục cần ôn » hoặc « đã xong ».
 * coMuc: true/false để xem thử; không truyền thì hỏi máy chủ (lấy 1 mục). Lỗi hoặc chưa đăng nhập: ẩn. */
const LOI = "loi";
export function TheOnHomNay({ coMuc: coMucThu }) {
  const [coMuc, setCoMuc] = useState(coMucThu);
  useEffect(() => {
    if (coMucThu !== undefined) return undefined;
    let con = true;
    docMucOnHomNay(1).then((r) => {
      if (!con) return;
      if (r) setCoMuc(r.muc.length > 0 || r.conNua);
      else setCoMuc(LOI);
    });
    return () => { con = false; };
  }, [coMucThu]);
  const dangTai = coMuc === undefined;
  if (coMuc === LOI) return null;
  return (
    <Link to="/etudiant/on-hom-nay"
      className="group flex items-center gap-4 rounded-2xl border border-solid border-line bg-surface p-4 no-underline shadow-sm transition-[transform,box-shadow] duration-200 ease-out hover:-translate-y-0.5 hover:shadow-lg active:scale-[0.985]">
      <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl text-white ${coMuc === false ? "bg-gradient-to-br from-emerald-500 to-teal-600" : "bg-gradient-to-br from-sky-500 to-indigo-600"}`}>
        {coMuc === false ? <CircleCheck size={22} /> : <CalendarCheck size={22} />}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-base font-extrabold text-ink">{tr("Ôn hôm nay", "Révisions du jour", "Today's review")}</span>
        <span className="block text-sm text-soft">
          {dangTai ? tr("Đang xem hôm nay cần ôn gì…", "Vérification…", "Checking…")
            : coMuc ? tr("Có câu đến hạn ôn: vài phút là xong", "Des révisions vous attendent : quelques minutes suffisent", "Items are due: just a few minutes")
              : tr("Hôm nay đã ôn xong. Mai quay lại nhé!", "C'est fait pour aujourd'hui. À demain !", "Done for today. See you tomorrow!")}
        </span>
      </span>
      <ArrowRight size={20} className="shrink-0 text-soft transition-transform group-hover:translate-x-1 group-hover:text-primary" />
    </Link>
  );
}
