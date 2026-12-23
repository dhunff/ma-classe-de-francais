import React, { useEffect, useMemo, useRef, useState } from "react";
import { Mic, Square, Play, Turtle, RotateCcw, ArrowRight, ArrowLeft, Check, Lightbulb, Loader2, PenLine, TextCursorInput } from "lucide-react";
import { supabase } from "../../storageShim.js";
import { tr } from "../../shared/i18n.jsx";
import { Leon } from "../../shared/leon.jsx";
import DaiDauTrang from "../../shared/DaiDauTrang.jsx";
import ThanhTrinhDo from "../../shared/ThanhTrinhDo.jsx";
import { MAU_CAP } from "../../shared/TheNoiDung.jsx";
import { MAU_BO, MUC_BO } from "../../shared/mauBo.js";
import { KhungDau, NUT_CHINH, NUT_PHU } from "./matDau.jsx";
import { phat } from "../../shared/amThanh.js";
import NutTieng from "../../shared/NutTieng.jsx";
import { loiTranVip } from "../../shared/loiTranVip.js";
import { baoHetLuot } from "../../shared/HetLuot.jsx";
import { soCau } from "../../../supabase/functions/_shared/soCau.js";
import { choTrong } from "../../shared/choTrong.jsx";
import HocTapTab from "./HocTapTab.jsx";

/* « Nghe & Nói » (10/10): chép chính tả + luyện phát âm.
 *
 * Kho câu ở cau_luyen (migration 131), audio là GIỌNG TỔNG HỢP và màn hình nói
 * rõ điều đó. Chép chính tả chấm ngay trong trình duyệt bằng soCau (tính dấu)
 * rồi ghi qua RPC ghi_chinh_ta. Phát âm gửi bản ghi âm cho Edge Function
 * cham-phat-am: AI chép lại, so từng từ; điểm là « máy nghe ra đúng bao nhiêu
 * từ », không phải một con số phát âm bịa ra. Bản ghi âm không được lưu.
 *
 * 23/12 (chủ dự án: « đồng bộ lại thiết kế »): cùng kiểu thẻ màu với Flashcard. Mỗi câu là một DẢI SÓNG dựng từ chính các từ
 * của câu (từ dài thì cụm dài), nên thấy được nhịp câu mà không lộ chữ. Màu theo cách luyện (MAU_KIEU), thẻ nhạt là chưa làm. */

const CAP = ["A1", "A2", "B1", "B2", "C1"];
const DAU = ["é", "è", "ê", "à", "â", "ç", "î", "ï", "ô", "û", "ù", "ë", "œ"];
/* Mốc « đạt »: chép chính tả, điền từ 90 %; phát âm 70 % (10/12, chủ dự án: nói giống tầm 70 % là được, và máy
   chấm phát âm đã so gần đúng theo âm từng từ). Mốc giữa: 60 % / 50 %. */
const nguongDat = (kieu) => (kieu === "phat_am" ? 0.7 : 0.9);
const nguongGiua = (kieu) => (kieu === "phat_am" ? 0.5 : 0.6);
const MAU_KIEU = { chep: MAU_BO.xanh, dien_tu: MAU_BO.vang, phat_am: MAU_BO.hong };
const NAY = " ease-[cubic-bezier(.34,1.56,.64,1)] motion-reduce:transition-none ";

function TuDaSo({ kq }) {
  return (
    <p className="m-0 flex flex-wrap gap-1.5 text-lg font-bold leading-relaxed">
      {kq.tu.map((t, i) => (
        <span key={i} title={t.khop === "sai_dau" ? tr(`Sai dấu: bạn viết « ${t.viet} »`, `Accent : vous avez écrit « ${t.viet} »`, `Accent: you wrote « ${t.viet} »`) : undefined}
          className={`rounded-lg px-1.5 ${t.khop === "dung" ? "bg-ok-soft text-ok" : t.khop === "sai_dau" ? "bg-warn-soft text-warn underline decoration-dotted" : "bg-danger-soft text-danger line-through decoration-danger/50"}`}>
          {t.goc}
        </span>
      ))}
      {kq.thua.map((w, i) => <span key={`x${i}`} className="rounded-lg bg-surface2 px-1.5 text-soft">+{w}</span>)}
    </p>
  );
}

function NutNghe({ src }) {
  const ref = useRef(null);
  const [dem, setDem] = useState(0);
  const nghe = (cham) => {
    const a = ref.current; if (!a) return;
    a.pause(); a.currentTime = 0; a.playbackRate = cham ? 0.7 : 1; a.play().catch(() => {}); setDem((n) => n + 1);
  };
  return (
    <div className="flex flex-wrap items-center gap-2">
      <audio ref={ref} src={src} preload="auto" />
      <button type="button" onClick={() => nghe(false)}
        className="inline-flex cursor-pointer items-center gap-2 rounded-2xl border-0 border-b-4 border-solid border-blue-800 bg-gradient-to-r from-primary to-indigo-600 px-5 py-3 font-sans text-sm font-extrabold text-white transition-transform hover:-translate-y-0.5 active:translate-y-0.5 active:border-b-0">
        <Play size={16} fill="currentColor" /> {tr("Nghe", "Écouter", "Listen")}
      </button>
      <button type="button" onClick={() => nghe(true)}
        className="inline-flex cursor-pointer items-center gap-2 rounded-2xl border-2 border-solid border-line bg-surface px-4 py-2.5 font-sans text-sm font-bold text-ink hover:border-primary">
        <Turtle size={16} /> {tr("Nghe chậm", "Plus lent", "Slower")}
      </button>
      {dem > 0 && <span className="text-xs font-semibold text-soft">{tr(`Đã nghe ${dem} lần`, `Écouté ${dem} fois`, `Played ${dem}×`)}</span>}
    </div>
  );
}

/* Dải sóng của một câu: mỗi từ một cụm vạch, hai chữ cái một vạch, nguyên âm cao hơn phụ âm. Câu điền từ thì từ bị ẩn là
   khung nét đứt. `phan` 0 đến 1: đã nghe tới đâu; null thì cả dải một màu. */
function DaiSong({ cau, dien = false, toiDa = 99, phan = null, dam, className = "" }) {
  const cum = useMemo(() => {
    const tu = dien ? tachTrong(cau.cau, cau.cap).filter((x) => typeof x === "object" || x.trim()) : cau.cau.split(/\s+/);
    return tu.map((x) => ({ an: typeof x === "object", chu: (typeof x === "object" ? x.tu : x).replace(/[^A-Za-zÀ-ÿœŒ]/g, "") })).filter((x) => x.chu).slice(0, toiDa)
      .map(({ an, chu }) => ({ an, cot: [...chu].filter((_, i) => i % 2 === 0).map((ch, i) => (/[aeiouyà-æè-ïò-öù-üœ]/i.test(ch) ? 58 : 26) + (bam(chu + i) % 42)) }));
  }, [cau, dien, toiDa]);
  const tong = cum.reduce((n, x) => n + x.cot.length, 0);
  let k = 0;
  return (
    <span aria-hidden className={`flex w-full items-center justify-center gap-1.5 ${className}`}>
      {cum.map((x, i) => (
        <span key={i} className={`flex h-full min-w-0 items-center gap-[2px] ${x.an ? "rounded-lg border-2 border-dashed px-1" : ""}`} style={{ flex: `${x.cot.length} 1 0`, maxWidth: x.cot.length * 8 + (x.an ? 12 : 0), borderColor: dam }}>
          {x.cot.map((cao, j) => {
            const qua = phan == null || k++ / tong < phan;
            return <span key={j} className="min-w-0 flex-1 rounded-full transition-opacity duration-200" style={{ height: `${cao}%`, background: dam, opacity: x.an ? 0 : qua ? 1 : 0.35 }} />;
          })}
        </span>
      ))}
    </span>
  );
}

/* Tấm thẻ phát câu mẫu: sóng đậm dần theo tiếng đang phát. */
function TheNghe({ cau, mau, dien, children }) {
  const ref = useRef(null);
  const [dem, setDem] = useState(0);
  const [phan, setPhan] = useState(0);
  const nghe = (cham) => {
    const a = ref.current; if (!a) return;
    a.pause(); a.currentTime = 0; a.playbackRate = cham ? 0.7 : 1; setPhan(0); a.play().catch(() => {}); setDem((n) => n + 1);
  };
  return (
    <div className="mcf-cau-vao flex flex-col items-center gap-5 rounded-[1.75rem] px-8 py-7 text-center shadow-[0_14px_30px_rgba(27,32,51,0.20)] max-sm:px-5 max-sm:py-5" style={{ background: mau.nen, color: MUC_BO }}>
      <audio ref={ref} src={cau.audio_url || undefined} preload="auto" onEnded={() => setPhan(1)}
        onTimeUpdate={(e) => { const a = e.currentTarget; if (a.duration > 0) setPhan(a.currentTime / a.duration); }} />
      {children}
      <DaiSong cau={cau} dien={dien} phan={phan} dam={mau.dam} className="h-16 max-w-xl max-sm:h-12" />
      <div className="flex flex-wrap items-center justify-center gap-2.5">
        <button type="button" onClick={() => nghe(false)}
          className="inline-flex cursor-pointer items-center gap-2 rounded-full border-0 px-7 py-3.5 font-sans text-base font-extrabold text-white outline-none transition-transform hover:brightness-110 focus-visible:ring-4 focus-visible:ring-white active:scale-[0.97] motion-reduce:transition-none" style={{ background: mau.dam }}>
          <Play size={18} fill="currentColor" /> {tr("Nghe", "Écouter", "Listen")}
        </button>
        <button type="button" onClick={() => nghe(true)}
          className="inline-flex cursor-pointer items-center gap-2 rounded-full border-0 bg-white/60 px-5 py-3.5 font-sans text-sm font-bold text-current outline-none transition-colors hover:bg-white focus-visible:ring-4 focus-visible:ring-white">
          <Turtle size={18} /> {tr("Nghe chậm", "Plus lent", "Slower")}
        </button>
        {dem > 0 && <span className="text-[13px] font-semibold max-sm:w-full">{tr(`Đã nghe ${dem} lần`, `Écouté ${dem} fois`, `Played ${dem}×`)}</span>}
      </div>
    </div>
  );
}

const KHUNG = "rounded-[1.75rem] border border-solid border-line bg-surface p-5 shadow-sm max-sm:p-4";
/* Khung kết quả chung của ba cách luyện. */
function KetQua({ cam, so, nhan, phu, onLai, children }) {
  return (
    <div className={`${KHUNG} mcf-cau-vao grid gap-3.5`} role="status">
      <div className="flex items-center gap-4">
        <Leon cam={cam} size={76} className="mcf-nay shrink-0" />
        <div className="min-w-0">
          <p className="m-0 text-3xl font-extrabold tabular-nums tracking-tight text-ink">{so} {nhan && <span className="text-base font-bold tracking-normal text-soft">{nhan}</span>}</p>
          {phu && <p className="m-0 mt-0.5 text-[13px] leading-snug text-soft">{phu}</p>}
        </div>
      </div>
      {children}
      {onLai && (
        <button type="button" onClick={onLai}
          className="inline-flex w-fit cursor-pointer items-center gap-1.5 rounded-xl border-0 bg-transparent px-0 font-sans text-sm font-bold text-primary"><RotateCcw size={14} /> {tr("Làm lại câu này", "Refaire", "Try again")}</button>
      )}
    </div>
  );
}

function ChepChinhTa({ cau, onXong }) {
  const [go, setGo] = useState("");
  const [kq, setKq] = useState(null);
  const oNhap = useRef(null);
  useEffect(() => { setGo(""); setKq(null); oNhap.current?.focus(); }, [cau.id]);
  const chen = (c) => {
    const el = oNhap.current; if (!el) { setGo((g) => g + c); return; }
    const a = el.selectionStart ?? go.length, b = el.selectionEnd ?? go.length;
    const moi = go.slice(0, a) + c + go.slice(b); setGo(moi);
    requestAnimationFrame(() => { el.focus(); el.setSelectionRange(a + c.length, a + c.length); });
  };
  const kiem = async () => {
    if (!go.trim()) return;
    const r = soCau(cau.cau, go, { dau: true });
    setKq(r); phat(r.diem >= 0.9 ? "dung" : r.diem >= 0.6 ? "nop" : "sai");
    await supabase.rpc("ghi_chinh_ta", { p_cau: cau.id, p_diem: r.diem, p_chu: go });
    onXong(r.diem);
  };
  return (
    <div className="grid gap-4">
      <TheNghe cau={cau} mau={MAU_KIEU.chep} />
      <textarea data-khong-bang-dau ref={oNhap} value={go} onChange={(e) => setGo(e.target.value)} rows={3} disabled={!!kq}
        onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); kq ? null : kiem(); } }}
        placeholder={tr("Gõ lại câu bạn nghe được…", "Écrivez la phrase entendue…", "Type the sentence you hear…")} lang="fr" spellCheck={false}
        className="box-border w-full resize-none rounded-[1.75rem] border-2 border-solid border-line bg-surface px-5 py-4 font-sans text-xl font-semibold leading-relaxed text-ink shadow-sm outline-none placeholder:font-medium placeholder:text-soft focus:border-primary disabled:opacity-80 max-sm:text-lg" />
      {!kq && (
        <div className="flex flex-wrap justify-center gap-1.5">
          {DAU.map((c) => (
            <button key={c} type="button" onClick={() => chen(c)}
              className="h-10 w-10 cursor-pointer rounded-xl border border-solid border-line bg-surface font-sans text-base font-bold text-ink transition-colors hover:border-primary hover:text-primary">{c}</button>
          ))}
        </div>
      )}
      {!kq ? (
        <button type="button" onClick={kiem} disabled={!go.trim()}
          className={`${NUT_CHINH} w-full`}>
          <Check size={16} strokeWidth={3} /> {tr("Kiểm tra", "Vérifier", "Check")}
        </button>
      ) : (
        <KetQua cam={kq.diem >= 0.9 ? "tuyet-voi" : kq.diem >= 0.6 ? "duoc-do" : "co-len"} so={`${Math.round(kq.diem * 100)}%`} onLai={() => { setKq(null); setGo(""); }}
          phu={tr(`Đúng ${kq.dung}/${kq.tong} từ. Từ vàng: sai dấu (tính nửa điểm), từ đỏ: thiếu hoặc sai.`, `${kq.dung}/${kq.tong} mots justes. Jaune : accent, rouge : manquant ou faux.`, `${kq.dung}/${kq.tong} words right. Yellow: accent, red: missing or wrong.`)}>
          <TuDaSo kq={kq} />
          <p lang="fr" className="m-0 text-base font-bold text-ink">{choTrong(cau.cau)}</p>
          {cau.nghia && <p className="m-0 -mt-2 text-sm text-soft">{cau.nghia}</p>}
        </KetQua>
      )}
    </div>
  );
}

/* ── Nghe điền từ (132) ──
   Ẩn vài từ « có nghĩa » (dài ≥ 4 chữ, không phải từ công cụ), chọn CỐ ĐỊNH
   theo câu để làm lại vẫn là cùng chỗ trống. Số chỗ trống theo trình độ. */
const TU_CONG_CU = new Set(["dans", "avec", "pour", "sans", "sous", "chez", "vers", "mais", "donc", "comme", "plus", "très", "tout", "toute", "tous", "leur", "leurs", "notre", "votre", "nous", "vous", "elle", "elles", "ils", "cette", "ces", "est", "sont", "avez", "avons", "être", "avoir", "que", "qui", "dont", "quand", "aussi", "bien", "encore", "depuis"]);
const SO_TRONG = { A1: 2, A2: 2, B1: 3, B2: 4, C1: 5 };
const bam = (x) => { let h = 0; for (const c of x) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
const thuong = (w) => String(w).toLowerCase().normalize("NFC").trim();
const khongDau = (w) => thuong(w).normalize("NFD").replace(/[\u0300-\u036f]/g, "");
function tachTrong(cau, cap) {
  const manh = cau.split(/(\s+)/);
  const ung = [];
  manh.forEach((m, i) => {
    const g = m.match(/^([^A-Za-zÀ-ÿœŒ]*(?:[a-zA-Z]['’])?)([A-Za-zÀ-ÿœŒ-]+)([^A-Za-zÀ-ÿœŒ]*)$/);
    if (!g) return;
    const tu = g[2];
    if (tu.length < 4 || TU_CONG_CU.has(tu.toLowerCase()) || /^[A-ZÀ-Ý]/.test(tu) && i > 0) return;
    ung.push({ i, truoc: g[1], tu, sau: g[3], k: bam(cau + i) });
  });
  const chon = new Set(ung.sort((a, b) => a.k - b.k).slice(0, SO_TRONG[cap] ?? 2).map((x) => x.i));
  return manh.map((m, i) => (chon.has(i) ? ung.find((x) => x.i === i) : m));
}

function DienTu({ cau, onXong }) {
  const phan = useMemo(() => tachTrong(cau.cau, cau.cap), [cau.cau, cau.cap]);
  const trong = phan.filter((p) => typeof p === "object");
  const [dien, setDien] = useState({});
  const [kq, setKq] = useState(null);
  const dau = useRef(null);
  useEffect(() => { setDien({}); setKq(null); setTimeout(() => dau.current?.focus(), 50); }, [cau.id]);
  const kiem = async () => {
    const chi = trong.map((t) => {
      const v = dien[t.i] ?? "";
      const khop = thuong(v) === thuong(t.tu) ? "dung" : khongDau(v) === khongDau(t.tu) && v.trim() ? "sai_dau" : "sai";
      return { i: t.i, khop };
    });
    const diem = trong.length ? chi.reduce((n, c) => n + (c.khop === "dung" ? 1 : c.khop === "sai_dau" ? 0.5 : 0), 0) / trong.length : 0;
    const r = { chi: Object.fromEntries(chi.map((c) => [c.i, c.khop])), diem, dung: chi.filter((c) => c.khop === "dung").length, tong: trong.length };
    setKq(r); phat(diem >= 0.99 ? "dung" : diem >= 0.5 ? "nop" : "sai");
    await supabase.rpc("ghi_chinh_ta", { p_cau: cau.id, p_diem: diem, p_chu: trong.map((t) => dien[t.i] ?? "").join(" | "), p_kieu: "dien_tu" });
    onXong(diem);
  };
  let soO = 0;
  return (
    <div className="grid gap-4">
      <TheNghe cau={cau} mau={MAU_KIEU.dien_tu} dien />
      <p className="m-0 flex flex-wrap items-baseline gap-x-1 gap-y-2 rounded-[1.75rem] border border-solid border-line bg-surface px-6 py-5 text-xl font-semibold leading-loose text-ink shadow-sm max-sm:px-4 max-sm:text-lg" lang="fr">
        {phan.map((p, i) => {
          if (typeof p === "string") return <span key={i}>{p}</span>;
          const khop = kq?.chi[p.i];
          const laDau = soO++ === 0;
          return (
            <span key={i} className="inline-flex items-baseline">
              {p.truoc}
              {kq ? (
                <span className={`rounded-lg px-1.5 font-bold ${khop === "dung" ? "bg-ok-soft text-ok" : khop === "sai_dau" ? "bg-warn-soft text-warn" : "bg-danger-soft text-danger"}`}
                  title={khop !== "dung" ? tr(`Bạn điền: « ${dien[p.i] || "…"} »`, `Votre réponse : « ${dien[p.i] || "…"} »`, `You wrote: « ${dien[p.i] || "…"} »`) : undefined}>
                  {p.tu}
                </span>
              ) : (
                <input ref={laDau ? dau : undefined} value={dien[p.i] ?? ""} onChange={(e) => setDien({ ...dien, [p.i]: e.target.value })}
                  onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); kiem(); } }}
                  spellCheck={false} autoComplete="off" aria-label={tr("Từ còn thiếu", "Mot manquant", "Missing word")}
                  style={{ width: `${Math.max(4, p.tu.length + 1)}ch` }}
                  className="rounded-lg border-0 border-b-2 border-solid border-primary bg-primary-soft px-1 text-center font-sans text-lg font-bold text-ink outline-none focus:bg-surface" />
              )}
              {p.sau}
            </span>
          );
        })}
      </p>
      {!kq ? (
        <button type="button" onClick={kiem}
          className={`${NUT_CHINH} w-full`}>
          <Check size={16} strokeWidth={3} /> {tr("Kiểm tra", "Vérifier", "Check")}
        </button>
      ) : (
        <KetQua cam={kq.diem >= 0.99 ? "tuyet-voi" : kq.diem >= 0.5 ? "duoc-do" : "co-len"} so={`${kq.dung}/${kq.tong}`} nhan={tr("chỗ trống đúng", "réponses justes", "blanks right")} onLai={() => { setKq(null); setDien({}); }}
          phu={tr("Xanh: đúng, vàng: sai dấu (nửa điểm), đỏ: sai.", "Vert : juste, jaune : accent, rouge : faux.", "Green: right, yellow: accent, red: wrong.")}>
          {/* Trước chỉ hiện khi rê chuột: trên điện thoại không xem được. */}
          {trong.some((x) => kq.chi[x.i] !== "dung") && (
            <ul className="m-0 grid list-none gap-1 p-0 text-sm text-ink">
              {trong.filter((x) => kq.chi[x.i] !== "dung").map((x) => <li key={x.i} lang="fr"><strong>{x.tu}</strong> <span lang="vi" className="text-soft">{tr("bạn điền:", "votre réponse :", "you wrote:")}</span> {dien[x.i]?.trim() || "…"}</li>)}
            </ul>
          )}
          {cau.nghia && <p className="m-0 text-sm text-soft">{cau.nghia}</p>}
        </KetQua>
      )}
    </div>
  );
}

/* `lon`: dáng của màn Nghe & Nói (thẻ nghe do nơi gọi dựng, micro tròn to). Trò chơi và Giáo trình dùng dáng gọn.
   `thuKq`: kết quả giả cho /preview.html, không mở micro. */
export function PhatAm({ cau, onXong, anNghe = false, lon = false, thuKq }) {
  const [trangThai, setTT] = useState("cho");   // cho | ghi | gui | xong
  const [giay, setGiay] = useState(0);
  const [kq, setKq] = useState(null);
  const [loi, setLoi] = useState("");
  const rec = useRef(null);
  const manh = useRef([]);
  /* 16/11 (chủ dự án): TỰ DỪNG ghi khi đọc xong. Đo âm lượng micro mỗi 100 ms; đã nghe thấy tiếng
     nói rồi mà lặng liền 1,4 giây thì dừng và gửi chấm. Ngưỡng tính theo tiếng ồn nền đo ở 0,4 giây
     đầu, nên phòng ồn không bị cắt sớm cũng không bị treo. Nút Dừng và trần 20 giây vẫn còn. */
  const do_ = useRef(null);
  const [mucAm, setMucAm] = useState(0);
  const ngungDo = () => { const d = do_.current; do_.current = null; if (!d) return; clearInterval(d.h); try { d.ctx.close(); } catch { /* bỏ qua */ } setMucAm(0); };
  const batDo = (st) => {
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      const ctx = new Ctx();
      const an = ctx.createAnalyser(); an.fftSize = 1024;
      ctx.createMediaStreamSource(st).connect(an);
      const buf = new window.Uint8Array(an.fftSize);
      let nen = 0, soNen = 0, daNoi = false, lang = 0, tong = 0;
      const h = setInterval(() => {
        an.getByteTimeDomainData(buf);
        let t = 0; for (const v of buf) { const x = (v - 128) / 128; t += x * x; }
        const am = Math.sqrt(t / buf.length);
        tong += 100; setMucAm(Math.min(1, am * 6));
        if (tong <= 400) { nen += am; soNen++; return; }
        const nguong = Math.max(0.03, (nen / Math.max(1, soNen)) * 3);
        if (am > nguong) { daNoi = true; lang = 0; }
        else if (daNoi) { lang += 100; if (lang >= 1400) dung(); }
      }, 100);
      do_.current = { h, ctx };
    } catch { /* không đo được thì vẫn ghi, dừng bằng nút */ }
  };
  useEffect(() => ngungDo, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { setTT("cho"); setKq(null); setLoi(""); }, [cau.id]);
  useEffect(() => {
    if (trangThai !== "ghi") return undefined;
    const h = setInterval(() => setGiay((n) => { if (n + 1 >= 20) dung(); return n + 1; }), 1000);
    return () => clearInterval(h);
  }, [trangThai]); // eslint-disable-line react-hooks/exhaustive-deps

  const batDau = async () => {
    setLoi("");
    if (thuKq) { setKq(thuKq(cau)); setTT("xong"); onXong(thuKq(cau).diem); return; }
    try {
      const st = await navigator.mediaDevices.getUserMedia({ audio: true });
      const loai = ["audio/webm", "audio/mp4", "audio/ogg"].find((x) => window.MediaRecorder?.isTypeSupported?.(x)) || "";
      const r = new MediaRecorder(st, loai ? { mimeType: loai } : undefined);
      manh.current = [];
      r.ondataavailable = (e) => { if (e.data.size) manh.current.push(e.data); };
      r.onstop = () => { ngungDo(); st.getTracks().forEach((t) => t.stop()); gui(new Blob(manh.current, { type: r.mimeType || "audio/webm" })); };
      rec.current = r; r.start(); batDo(st); setGiay(0); setTT("ghi"); phat("bam");
    } catch {
      setLoi(tr("Không mở được micro. Hãy cho phép trình duyệt dùng micro rồi thử lại.", "Micro inaccessible. Autorisez le micro puis réessayez.", "Can't access the microphone. Allow it and try again."));
    }
  };
  const dung = () => { if (rec.current?.state === "recording") rec.current.stop(); };
  const gui = async (blob) => {
    setTT("gui");
    const duoi = blob.type.includes("mp4") ? "m4a" : blob.type.includes("ogg") ? "ogg" : "webm";
    const fd = new FormData();
    fd.append("cauId", cau.id);
    fd.append("file", new File([blob], `doc.${duoi}`, { type: blob.type }));
    const { data, error } = await supabase.functions.invoke("cham-phat-am", { body: fd });
    let d = data;
    if (error) { try { d = await error.context?.json?.(); } catch { d = null; } }
    if (!d?.ok) {
      setTT("cho"); phat("sai");
      if (d?.ma === "HET_LUOT") baoHetLuot({ loai: "phat_am", hanMuc: d?.han_muc });
      setLoi(d?.ma === "HET_LUOT_VIP" ? loiTranVip() : d?.ma === "HET_LUOT" ? tr(`Hôm nay bạn đã dùng hết ${d.han_muc} lượt chấm phát âm. Mai luyện tiếp nhé, VIP tới 100 lượt AI/ngày.`, `Vous avez utilisé vos ${d.han_muc} essais du jour. VIP : jusqu'à 100 requêtes IA/jour.`, `You've used today's ${d.han_muc} tries. VIP gets up to 100 AI requests a day.`)
        : d?.ma === "QUA_NGAN" ? tr("Bản ghi quá ngắn, hãy đọc cả câu.", "Enregistrement trop court.", "Recording too short.")
          : tr("Chưa chấm được lần này. Thử lại sau ít phút nhé.", "Échec de l'analyse, réessayez.", "Couldn't analyse it, try again."));
      return;
    }
    setKq(d); setTT("xong"); phat(d.diem >= nguongDat("phat_am") ? "thang" : d.diem >= nguongGiua("phat_am") ? "dung" : "nop");
    onXong(d.diem);
  };

  return (
    <div className="grid gap-4">
      {!anNghe && !lon && <NutNghe src={cau.audio_url} />}
      {cau.meo && (
        <p className="m-0 flex items-start gap-2 rounded-2xl bg-amber-50 px-4 py-3 text-sm text-amber-900 dark:bg-amber-500/10 dark:text-amber-200">
          <Lightbulb size={16} className="mt-0.5 shrink-0" /> {cau.meo}
        </p>
      )}
      {lon ? (
        <div className="flex flex-col items-center gap-3 py-2">
          <button type="button" onClick={trangThai === "ghi" ? dung : batDau} disabled={trangThai === "gui"} aria-label={trangThai === "ghi" ? tr("Dừng", "Arrêter", "Stop") : tr("Bấm và đọc câu", "Lire la phrase", "Tap and read")}
            className="relative grid h-24 w-24 cursor-pointer place-items-center rounded-full border-0 text-white shadow-[0_10px_22px_rgba(27,32,51,0.25)] outline-none transition-transform hover:scale-105 focus-visible:ring-4 focus-visible:ring-primary/50 active:scale-95 disabled:opacity-70 motion-reduce:transition-none" style={{ background: MAU_KIEU.phat_am.dam }}>
            {/* Vòng quanh micro nở theo tiếng nói thật. */}
            {trangThai === "ghi" && <span aria-hidden className="absolute inset-0 rounded-full transition-transform duration-100" style={{ background: MAU_KIEU.phat_am.dam, opacity: 0.25, transform: `scale(${1.12 + mucAm * 0.5})` }} />}
            <span className="relative">{trangThai === "gui" ? <Loader2 size={36} className="animate-spin" /> : trangThai === "ghi" ? <Square size={30} fill="currentColor" /> : <Mic size={38} />}</span>
          </button>
          <p className="m-0 text-sm font-bold tabular-nums text-ink" aria-live="polite">{trangThai === "gui" ? tr("Léon đang nghe…", "Léon écoute…", "Léon is listening…") : trangThai === "ghi" ? tr(`Đang ghi, ${giay} giây. Đọc xong máy tự dừng.`, `Enregistrement, ${giay} s. Arrêt automatique.`, `Recording, ${giay}s. Stops by itself.`) : kq ? tr("Đọc lại", "Relire", "Read again") : tr("Bấm và đọc câu", "Lire la phrase", "Tap and read")}</p>
        </div>
      ) : (
      <div className="flex flex-wrap items-center gap-3">
        {trangThai === "ghi" ? (
          <button type="button" onClick={dung}
            className="inline-flex cursor-pointer items-center gap-2 rounded-2xl border-0 bg-danger px-6 py-3.5 font-sans text-sm font-extrabold text-white">
            <Square size={15} fill="currentColor" /> {tr("Dừng", "Arrêter", "Stop")} · {giay}s
            <span aria-hidden className="flex h-4 items-center gap-0.5">{[0.5, 1, 0.7, 0.9, 0.4].map((k, i) => <span key={i} className="w-1 rounded-full bg-white transition-[height] duration-100" style={{ height: `${Math.max(18, Math.min(100, mucAm * k * 100))}%` }} />)}</span>
          </button>
        ) : (
          <button type="button" onClick={batDau} disabled={trangThai === "gui"}
            className="inline-flex cursor-pointer items-center gap-2 rounded-2xl border-0 border-b-4 border-solid border-red-800 bg-gradient-to-r from-rose-500 to-red-600 px-6 py-3.5 font-sans text-sm font-extrabold text-white transition-transform hover:-translate-y-0.5 disabled:opacity-60">
            {trangThai === "gui" ? <Loader2 size={16} className="animate-spin" /> : <Mic size={16} />}
            {trangThai === "gui" ? tr("Léon đang nghe…", "Léon écoute…", "Léon is listening…") : kq ? tr("Đọc lại", "Relire", "Read again") : tr("Bấm và đọc câu", "Lire la phrase", "Tap and read")}
          </button>
        )}
      </div>
      )}
      {loi && <p role="alert" className={`mcf-rung m-0 text-sm font-semibold text-danger ${lon ? "text-center" : ""}`}>{loi}</p>}
      {kq && (
        <KetQua cam={kq.diem >= nguongDat("phat_am") ? "yeah" : kq.diem >= nguongGiua("phat_am") ? "duoc-do" : "co-len"} so={`${kq.dung}/${kq.tong}`} nhan={tr("từ máy nghe ra đúng", "mots reconnus", "words recognised")}
          phu={kq.con_lai != null && tr(`Còn ${kq.con_lai} lượt hôm nay`, `Encore ${kq.con_lai} essai(s) aujourd'hui`, `${kq.con_lai} tries left today`)}>
          <TuDaSo kq={kq} />
          <p className="m-0 text-sm text-soft">{tr("Máy nghe ra:", "Transcription :", "Heard as:")} <em lang="fr" className="text-ink">« {kq.chu || "…"} »</em></p>
          <p className="m-0 text-[13px] text-soft">{tr("Từ đỏ là từ máy không nghe ra đúng: hãy nghe lại câu mẫu và chú ý âm đó.", "Les mots en rouge n'ont pas été reconnus : réécoutez le modèle.", "Red words weren't recognised: listen to the model again.")}</p>
        </KetQua>
      )}
    </div>
  );
}

const KIEU = () => [
  ["chinh_ta", "chep", PenLine, tr("Chép chính tả", "Dictée", "Dictation"), tr("Nghe rồi gõ lại cả câu", "Écoutez puis écrivez la phrase", "Listen, then type the sentence")],
  ["dien_tu", "dien_tu", TextCursorInput, tr("Nghe điền từ", "Texte à trous", "Fill the gaps"), tr("Nghe rồi điền từ còn thiếu", "Écoutez et complétez", "Listen and fill in the words")],
  ["phat_am", "phat_am", Mic, tr("Phát âm", "Prononciation", "Pronunciation"), tr("Đọc to cho máy nghe ra đúng", "Lisez à voix haute", "Read aloud and be understood")],
];
const MO_CAP = () => ({ A1: tr("Nhập môn", "Débutant", "Beginner"), A2: tr("Sơ cấp", "Élémentaire", "Elementary"), B1: tr("Trung cấp", "Intermédiaire", "Intermediate"), B2: tr("Trung cao", "Avancé", "Upper-int."), C1: tr("Cao cấp", "Autonome", "Advanced") });

/* Ba cách luyện: ba tấm thẻ, tấm đang chọn nhấc lên và đủ màu. */
function ChonKieu({ loai, onChon }) {
  return (
    <div role="tablist" aria-label={tr("Cách luyện", "Type d'exercice", "Practice type")} className="mt-7 grid grid-cols-3 gap-4 max-sm:mt-5 max-sm:gap-2.5">
      {KIEU().map(([ma, kieu, Icon, ten, mo]) => {
        const dang = loai === ma, { nen, dam } = MAU_KIEU[kieu];
        return (
          <button key={ma} type="button" role="tab" aria-selected={dang} onClick={() => onChon(ma)} style={{ color: MUC_BO }}
            className="group relative block cursor-pointer border-0 bg-transparent p-0 pb-2 text-left font-sans outline-none">
            <span aria-hidden className={`absolute inset-x-3 bottom-0 top-8 rounded-3xl transition-opacity ${dang ? "" : "opacity-0"}`} style={{ background: `color-mix(in srgb, ${nen} 72%, ${dam})` }} />
            <span className={"relative flex h-full items-center gap-4 rounded-3xl px-5 py-4 transition-transform duration-300 group-focus-visible:ring-4 group-focus-visible:ring-primary max-sm:flex-col max-sm:justify-center max-sm:gap-2 max-sm:px-1.5 max-sm:py-3 max-sm:text-center " + NAY + (dang ? "shadow-[0_10px_22px_rgba(27,32,51,0.16)]" : "group-hover:-translate-y-1")}
              style={{ background: dang ? nen : `color-mix(in srgb, ${nen} 32%, #FFFFFF)` }}>
              <span aria-hidden className={"grid h-12 w-12 shrink-0 place-items-center rounded-2xl text-white transition-transform duration-300 group-hover:-rotate-6 max-sm:h-10 max-sm:w-10 " + NAY} style={{ background: dam }}><Icon size={22} /></span>
              <span className="min-w-0">
                <span className="block text-lg font-extrabold leading-tight tracking-tight max-sm:text-[13px]">{ten}</span>
                <span className="mt-0.5 block text-[13px] font-medium leading-snug max-lg:hidden">{mo}</span>
              </span>
            </span>
          </button>
        );
      })}
    </div>
  );
}

/* Một câu trong lưới. Chưa làm: thẻ nhạt, chỉ thấy sóng (phát âm thì thấy câu). Đã làm: thẻ đủ màu, hiện câu và điểm. */
function TheCau({ c, i, kieu, d, onMo }) {
  const { nen, dam } = MAU_KIEU[kieu];
  const lam = d != null, dat = lam && d >= nguongDat(kieu), hienChu = lam || kieu === "phat_am";
  return (
    <li className="mcf-cau-vao" style={{ animationDelay: `${Math.min(i, 14) * 30}ms` }}>
      <button type="button" onClick={onMo} style={{ color: MUC_BO }} className="group relative block w-full cursor-pointer border-0 bg-transparent p-0 pb-1.5 pt-5 text-left font-sans outline-none">
        <span aria-hidden className={"absolute inset-x-3 top-0 h-20 -rotate-1 rounded-2xl shadow-[0_3px_9px_rgba(27,32,51,0.13)] transition-transform duration-300 group-hover:-translate-y-1.5 group-hover:-rotate-2" + NAY} style={{ background: `color-mix(in srgb, ${nen} 7%, #FFFFFF)` }} />
        <span aria-hidden className="absolute inset-x-3 bottom-0 top-12 rounded-2xl" style={{ background: `color-mix(in srgb, ${nen} ${lam ? 72 : 88}%, ${dam})` }} />
        <span className="relative flex h-36 flex-col justify-between rounded-2xl p-3.5 shadow-[0_6px_16px_rgba(27,32,51,0.13)] transition-transform duration-200 group-focus-visible:ring-4 group-focus-visible:ring-primary group-active:scale-[0.98] motion-reduce:transition-none" style={{ background: lam ? nen : `color-mix(in srgb, ${nen} 38%, #FFFFFF)` }}>
          <span className="flex min-h-7 items-center justify-between gap-2 text-[13px] font-bold">
            <span>{tr("Câu", "Phrase", "Sentence")} {i + 1}</span>
            {lam && <span className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-extrabold tabular-nums text-white" style={{ background: dam }}>{dat && <Check size={12} strokeWidth={4} />}{Math.round(d * 100)}%</span>}
          </span>
          {hienChu ? <span lang="fr" className="line-clamp-3 text-[15px] font-bold leading-snug">{choTrong(c.cau)}</span>
            : <DaiSong cau={c} dien={kieu === "dien_tu"} toiDa={8} dam={dam} className="h-12 !justify-start" />}
          <span className="line-clamp-1 text-[13px] font-medium">{hienChu ? c.nghia : tr("Nghe và làm", "Écouter", "Listen")}</span>
        </span>
      </button>
    </li>
  );
}
const LUOI = "m-0 mt-5 grid list-none grid-cols-2 gap-x-4 gap-y-4 p-0 max-sm:gap-x-3 md:grid-cols-3 xl:grid-cols-4";

/* `thu` = { ds, diem, kqPhatAm } chỉ dành cho /preview.html. */
export default function NgheNoi({ thu }) {
  const [loai, setLoai] = useState("chinh_ta");
  const [cap, setCap] = useState("A1");
  const [ds, setDs] = useState(undefined);
  const [diem, setDiem] = useState(new Map());     // cau_id → điểm tốt nhất
  const [dang, setDang] = useState(null);           // chỉ số câu đang làm

  useEffect(() => {
    if (thu) { setDs(thu.ds); setDiem(thu.diem); return undefined; }
    let con = true;
    (async () => {
      const [{ data: cau }, { data: u }] = await Promise.all([
        supabase.from("cau_luyen").select("id, loai, cap, cau, nghia, meo, audio_url, ord").eq("cong_khai", true).order("cap").order("ord"),
        supabase.auth.getUser(),
      ]);
      if (!con) return;
      setDs(cau ?? null);
      const uid = u?.user?.id;
      if (!uid) return;
      const { data: kq } = await supabase.from("cau_luyen_ket_qua").select("cau_id, diem, kieu").eq("user_id", uid);
      const m = new Map();
      for (const r of kq ?? []) { const k = `${r.kieu}:${r.cau_id}`; m.set(k, Math.max(m.get(k) ?? 0, Number(r.diem))); }
      if (con) setDiem(m);
    })();
    return () => { con = false; };
  }, [thu]);

  const loaiCau = loai === "phat_am" ? "phat_am" : loai === "dien_tu" ? "dien_tu" : "chinh_ta";
  const kieu = loai === "phat_am" ? "phat_am" : loai === "dien_tu" ? "dien_tu" : "chep";
  const loc = useMemo(() => (ds || []).filter((c) => c.loai === loaiCau && c.cap === cap), [ds, loaiCau, cap]);
  const dCau = (id) => diem.get(`${kieu}:${id}`);
  const cau = dang != null ? loc[dang] : null;
  const xongCap = loc.filter((c) => (dCau(c.id) ?? 0) >= nguongDat(kieu)).length;
  const ghiDiem = (d) => setDiem((m) => { const k = `${kieu}:${cau.id}`; return new Map(m).set(k, Math.max(m.get(k) ?? 0, d)); });

  const mau = MAU_KIEU[kieu];
  const tenKieu = KIEU().find((x) => x[0] === loai)[3];
  const chuaDat = loc.findIndex((c) => (dCau(c.id) ?? 0) < nguongDat(kieu));
  const nguongPt = Math.round(nguongDat(kieu) * 100);
  const laCuoi = dang != null && dang >= loc.length - 1;

  return (
    <div className="mx-auto max-w-6xl px-4 pb-24 pt-6">
      <HocTapTab />
      <DaiDauTrang kieu="nghe_noi" cam={loai === "phat_am" ? "chao" : "lam-viec"} phai={<NutTieng />}
        tieuDe={tr("Nghe & Nói", "Écoute & Oral", "Listen & Speak")}
        moTa={tr("Chép chính tả, nghe điền từ và luyện đọc cho máy nghe ra đúng.", "Dictées, textes à trous et lecture à voix haute reconnue par la machine.", "Dictations, gap fills and read-aloud practice checked by speech recognition.")} />
      <ThanhTrinhDo id="nn-cap" chon={cap} onChon={(c) => { setCap(c); setDang(null); phat("bam"); }}
        ds={CAP.map((c) => ({ ma: c, ten: c, mo: MO_CAP()[c], mau: MAU_CAP[c] ?? MAU_CAP.A1 }))} />
      <ChonKieu loai={loai} onChon={(k) => { if (k !== loai) phat("tiep"); setLoai(k); setDang(null); }} />

      {ds === undefined ? (
        <div role="status" aria-label={tr("Đang tải…", "Chargement…", "Loading…")} className={LUOI}>{[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <span key={i} className="mt-5 block h-36 animate-pulse rounded-2xl bg-surface2 motion-reduce:animate-none" />)}</div>
      ) : ds === null ? (
        <p role="alert" className="mt-8 text-center text-sm text-danger">{tr("Không tải được kho câu. Kiểm tra mạng rồi thử lại.", "Impossible de charger les phrases.", "Couldn't load sentences.")}</p>
      ) : !loc.length ? (
        <p className="mt-8 text-center text-sm text-soft">{tr("Trình độ này chưa có câu nào.", "Pas encore de phrases à ce niveau.", "No sentences at this level yet.")}</p>
      ) : (
        <>
          <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
            <div className="min-w-[14rem] flex-1">
              <p className="m-0 text-sm font-bold text-ink">{tr(`Hoàn thành ${xongCap}/${loc.length} câu (từ ${nguongPt}%)`, `${xongCap}/${loc.length} réussies (à partir de ${nguongPt} %)`, `${xongCap}/${loc.length} done (${nguongPt}% or more)`)}</p>
              <span className="mt-2 block h-2.5 overflow-hidden rounded-full bg-surface2"><span className="block h-full rounded-full transition-[width] duration-700 motion-reduce:transition-none" style={{ width: `${(xongCap / loc.length) * 100}%`, background: mau.nen }} /></span>
            </div>
            {chuaDat >= 0 && (
              <button type="button" onClick={() => { phat("batDau"); setDang(chuaDat); }} className={`${NUT_CHINH} max-sm:w-full`}>
                <Play size={15} fill="currentColor" /> {loc.some((c) => dCau(c.id) != null) ? tr("Luyện tiếp", "Continuer", "Continue") : tr("Bắt đầu", "Commencer", "Start")}
              </button>
            )}
          </div>
          <ul key={`${loai}-${cap}`} className={LUOI}>
            {loc.map((c, i) => <TheCau key={c.id} c={c} i={i} kieu={kieu} d={dCau(c.id)} onMo={() => { phat("lat"); setDang(i); }} />)}
          </ul>
        </>
      )}

      {cau && (
        <KhungDau nen={mau.nen} onDong={() => setDang(null)} phan={(dang + 1) / loc.length}
          dau={<span className="min-w-0 truncate">{tenKieu} {cap}</span>} cuoi={<span className="text-sm font-extrabold tabular-nums text-soft">{dang + 1}/{loc.length}</span>}>
          <div key={`${kieu}-${cau.id}`} className="grid gap-4">
            {loai === "chinh_ta" ? <ChepChinhTa cau={cau} onXong={ghiDiem} /> : loai === "dien_tu" ? <DienTu cau={cau} onXong={ghiDiem} /> : (
              <>
                <TheNghe cau={cau} mau={mau}>
                  <div>
                    <p className="m-0 text-3xl font-extrabold leading-tight tracking-tight [text-wrap:balance] max-sm:text-2xl" lang="fr">{choTrong(cau.cau)}</p>
                    {cau.nghia && <p className="m-0 mt-2 text-base font-medium">{cau.nghia}</p>}
                  </div>
                </TheNghe>
                <PhatAm cau={cau} onXong={ghiDiem} lon thuKq={thu?.kqPhatAm} />
              </>
            )}
          </div>
          <div className="mt-auto flex justify-between gap-3 pt-6">
            <button type="button" disabled={dang === 0} onClick={() => setDang(dang - 1)} className={`${NUT_PHU} disabled:cursor-default disabled:opacity-40`}><ArrowLeft size={16} /> {tr("Câu trước", "Précédente", "Previous")}</button>
            <button type="button" onClick={() => { phat("tiep"); setDang(laCuoi ? null : dang + 1); }} className={NUT_PHU}>{laCuoi ? tr("Về danh sách", "Retour à la liste", "Back to list") : tr("Câu tiếp", "Suivante", "Next")} <ArrowRight size={16} /></button>
          </div>
        </KhungDau>
      )}
    </div>
  );
}
