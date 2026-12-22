import React, { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Headphones, PenLine, ShieldCheck, Ban, Maximize, Volume2, CheckCircle2, RotateCcw, Mic, Timer, Clock, Infinity as VoCuc, Sparkles, Crown, Gift } from "lucide-react";
import { tr } from "../../shared/i18n.jsx";
import { Leon } from "../../shared/leon.jsx";
import { phat } from "../../shared/amThanh.js";
import KiemTraMic from "./KiemTraMic.jsx";
import { gioPhut } from "./LuotThi.jsx";

/* Sảnh trước giờ thi (21/12, theo chủ dự án; thay công tắc « Tôi có X giờ liên tục » cũ).
 *
 * Một khung giữa trang: quay lại danh sách đề, tên kỳ thi, tên đề, bộ chọn HAI chế độ (radiogroup):
 *   · « Thi thường »   : đồng hồ chuẩn, giấy nháp, bút tô sáng, không khoá màn hình. Thi lẻ một kỹ
 *                         năng thì được bật « Không giới hạn giờ ».
 *   · « Thi cực căng » : toàn màn hình, khoá dán / dịch / menu chuột phải, thoát toàn màn hình quá
 *                         10 giây thì tự nộp phần đang làm, mọi lần rời tab ghi vào báo cáo liêm chính
 *                         (ExamMode lo phần trong phòng thi, migration 304 lo phần ghi).
 * Rồi kiểm tra thiết bị (loa nếu có phần Nghe, micro nếu có phần Nói) và nút vào phòng thi có nghi
 * thức đếm ngược 3, 2, 1 (huỷ được). Toàn màn hình phải xin NGAY trong cú bấm (trình duyệt chỉ cho
 * trong cử chỉ người dùng), nên nó được xin trước khi đếm, và trả lại nếu huỷ hay mở bài hỏng.
 *
 * Cảnh minh hoạ vẽ bằng SVG với màu cố định (bầu trời Paris, đêm đỏ lửa): đây là tranh, không phải
 * nền giao diện, nên không đi qua token và giữ nguyên ở bản tối. */

/* ── Thử loa: một chuỗi nốt êm ba giây bằng Web Audio, không cần tệp âm thanh. ── */
function ThuLoa({ ok, onOk }) {
  const [tt, setTt] = useState(ok ? "ro" : "cho"); // cho · dangPhat · hoi · ro
  const hen = useRef(null);
  useEffect(() => () => clearTimeout(hen.current), []);
  const phatThu = () => {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      const ac = new AC();
      const nots = [523.25, 659.25, 783.99, 1046.5, 783.99, 659.25];
      nots.forEach((f, i) => {
        const t0 = ac.currentTime + i * 0.5;
        const o = ac.createOscillator(), g = ac.createGain();
        o.type = "sine"; o.frequency.value = f;
        g.gain.setValueAtTime(0, t0);
        g.gain.linearRampToValueAtTime(0.25, t0 + 0.04);
        g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.48);
        o.connect(g).connect(ac.destination);
        o.start(t0); o.stop(t0 + 0.5);
      });
      setTt("dangPhat");
      hen.current = setTimeout(() => { setTt("hoi"); ac.close?.(); }, 3000);
    } catch { setTt("hoi"); }
  };
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-sky-500 to-blue-600 text-white"><Volume2 size={16} /></span>
      <span className="min-w-0 flex-1 text-sm font-bold text-ink">
        {tr("Nghe thử loa / tai nghe", "Tester le son", "Test speakers / headphones")}
        <span className="block text-xs font-medium text-soft">{tr("Băng Nghe chỉ phát một mạch, kiểm tra trước cho chắc.", "L'audio passe d'une traite : vérifiez avant.", "The audio plays straight through: check first.")}</span>
      </span>
      {tt === "ro" ? (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-ok-soft px-3 py-1.5 text-xs font-extrabold text-ok"><CheckCircle2 size={14} /> {tr("Nghe rõ", "Son OK", "Sound OK")}
          <button type="button" onClick={phatThu} aria-label={tr("Nghe lại", "Réécouter", "Play again")} className="ml-1 cursor-pointer border-0 bg-transparent p-0 text-ok"><RotateCcw size={13} /></button>
        </span>
      ) : tt === "hoi" ? (
        <span className="flex items-center gap-2">
          <span className="text-xs font-bold text-soft">{tr("Bạn nghe rõ chứ?", "Vous entendez bien ?", "Did you hear it?")}</span>
          <button type="button" onClick={() => { setTt("ro"); onOk(true); }} className="cursor-pointer rounded-full border-0 bg-ok px-3 py-1.5 font-sans text-xs font-extrabold text-white">{tr("Nghe rõ", "Oui", "Yes")}</button>
          <button type="button" onClick={phatThu} className="cursor-pointer rounded-full border border-solid border-line bg-surface px-3 py-1.5 font-sans text-xs font-bold text-ink">{tr("Thử lại", "Réessayer", "Retry")}</button>
        </span>
      ) : (
        <button type="button" onClick={phatThu} disabled={tt === "dangPhat"}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border-0 bg-primary-soft px-4 py-2 font-sans text-xs font-extrabold text-primary disabled:cursor-default">
          {tt === "dangPhat"
            ? <><span className="mcf-eq inline-flex h-3 items-end gap-0.5" aria-hidden><i /><i /><i /></span> {tr("Đang phát…", "Lecture…", "Playing…")}</>
            : <><Headphones size={14} /> {tr("Nghe thử (3 giây)", "Écouter (3 s)", "Play (3 s)")}</>}
        </button>
      )}
    </div>
  );
}

/* ── Cảnh minh hoạ ── */
function CanhThuong() {
  return (
    <div aria-hidden className="relative h-36 overflow-hidden rounded-2xl bg-gradient-to-b from-[#7DD3FC] via-[#BAE6FD] to-[#FEF3C7]">
      <svg viewBox="0 0 320 144" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMax slice">
        <circle cx="262" cy="34" r="16" fill="#FDE68A" opacity=".9" />
        <g className="mcf-may-troi" fill="#fff" opacity=".9">
          <ellipse cx="40" cy="30" rx="22" ry="8" /><ellipse cx="54" cy="25" rx="14" ry="9" />
        </g>
        <g className="mcf-may-troi" style={{ animationDelay: "-14s", animationDuration: "36s" }} fill="#fff" opacity=".75">
          <ellipse cx="20" cy="52" rx="18" ry="6" /><ellipse cx="31" cy="48" rx="11" ry="7" />
        </g>
        {/* Tháp Eiffel giản lược */}
        <path d="M86 132 L97 70 L100 70 L103 132 Z M91 104 h15 M94 86 h9 M98.5 70 L98.5 52" stroke="#64748B" strokeWidth="2.2" fill="none" opacity=".55" strokeLinejoin="round" />
        <path d="M0 132 Q80 122 160 128 T320 126 V144 H0 Z" fill="#A7F3D0" opacity=".7" />
        {/* Bàn + tách cà phê */}
        <rect x="190" y="118" width="96" height="6" rx="3" fill="#B45309" opacity=".8" />
        <path d="M206 104 h18 v8 a9 9 0 0 1 -18 0 Z" fill="#fff" stroke="#92400E" strokeWidth="1.5" />
        <path d="M224 107 a4 4 0 0 1 0 7" stroke="#92400E" strokeWidth="1.5" fill="none" />
        <path className="mcf-khoi-cafe" d="M212 100 q-3 -5 0 -10" stroke="#94A3B8" strokeWidth="1.5" fill="none" strokeLinecap="round" />
        <path className="mcf-khoi-cafe" style={{ animationDelay: "1.1s" }} d="M218 100 q3 -5 0 -10" stroke="#94A3B8" strokeWidth="1.5" fill="none" strokeLinecap="round" />
      </svg>
      <div className="mcf-tho absolute bottom-0 right-3"><Leon cam="mim-cuoi" size={104} className="drop-shadow-[0_8px_10px_rgba(15,23,42,0.25)]" /></div>
    </div>
  );
}

const TIA = [[18, 0], [34, 1.1], [52, 2.2], [68, 0.6], [82, 1.7], [12, 2.6], [46, 0.3], [74, 2.9], [90, 1.4], [26, 1.9]];
function CanhCucCang() {
  return (
    <div aria-hidden className="relative h-36 overflow-hidden rounded-2xl bg-gradient-to-b from-[#1E1B4B] via-[#7F1D1D] to-[#EA580C]">
      <svg viewBox="0 0 320 144" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMax slice">
        {[[30, 18], [120, 12], [200, 26], [290, 14], [250, 40], [70, 38]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="1.2" fill="#fff" opacity=".7" />)}
        <path d="M0 144 L0 118 Q40 104 80 116 T160 112 T240 118 T320 110 V144 Z" fill="#450A0A" opacity=".6" />
      </svg>
      {TIA.map(([trai, tre], i) => (
        <span key={i} className="mcf-tia-bay absolute bottom-2 h-1.5 w-1.5 rounded-full bg-[#FDBA74] shadow-[0_0_8px_2px_rgba(251,146,60,0.8)]"
          style={{ left: `${trai}%`, animationDelay: `${tre}s` }} />
      ))}
      <div className="mcf-tho absolute bottom-0 right-3" style={{ animationDuration: "2.4s" }}><Leon cam="phap" size={104} className="drop-shadow-[0_8px_14px_rgba(249,115,22,0.45)]" /></div>
    </div>
  );
}

function TheCheDo({ chon, onChon, khoa, kieu }) {
  const cang = kieu === "cuc_cang";
  return (
    <button type="button" role="radio" aria-checked={chon} disabled={khoa} onClick={onChon} tabIndex={chon ? 0 : -1}
      className={`group relative flex cursor-pointer flex-col gap-3 rounded-3xl border-2 border-solid bg-surface p-3 text-left font-sans transition-[transform,box-shadow,border-color] duration-200 disabled:cursor-not-allowed ${chon
        ? (cang ? "-translate-y-0.5 border-rose-500 shadow-lg shadow-rose-500/20 ring-2 ring-rose-500" : "-translate-y-0.5 border-sky-500 shadow-lg shadow-sky-500/20 ring-2 ring-sky-500")
        : "border-line hover:-translate-y-0.5 hover:border-line-strong"} ${khoa && !chon ? "opacity-50" : ""}`}>
      {cang ? <CanhCucCang /> : <CanhThuong />}
      <span className="flex items-start gap-2 px-1 pb-1">
        <span className="min-w-0 flex-1">
          <span className={`inline-block rounded-full px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider ${cang ? "bg-rose-500/15 text-rose-600 dark:text-rose-300" : "bg-sky-500/15 text-sky-700 dark:text-sky-300"}`}>
            {cang ? tr("Toàn màn hình + Liêm chính", "Plein écran + intégrité", "Full screen + integrity") : tr("Thư thả", "Serein", "Relaxed")}
          </span>
          <span className="mt-1.5 block text-lg font-extrabold tracking-tight text-ink">{cang ? tr("Thi cực căng", "Mode intensif", "Intense mode") : tr("Thi thường", "Mode normal", "Normal mode")}</span>
          <span className="block text-[13px] text-soft">{cang
            ? tr("Toàn màn hình + Giám sát liêm chính", "Plein écran + surveillance d'intégrité", "Full screen + integrity monitoring")
            : tr("Đồng hồ chuẩn, giao diện tờ đề thi thật", "Chronomètre officiel, vraie copie d'examen", "Official timer, real exam paper layout")}</span>
        </span>
        <span className={`mt-1 grid h-6 w-6 shrink-0 place-items-center rounded-full border-2 border-solid ${chon ? (cang ? "border-rose-500 bg-rose-500" : "border-sky-500 bg-sky-500") : "border-line-strong"}`}>
          {chon && <span className="h-2 w-2 rounded-full bg-white" />}
        </span>
      </span>
    </button>
  );
}

const Pill = ({ icon: I, children, cang }) => (
  <li className={`flex items-start gap-2.5 rounded-2xl px-3.5 py-2.5 text-[13px] leading-snug text-ink ${cang ? "bg-rose-500/[0.07]" : "bg-sky-500/[0.08]"}`}>
    <I size={16} className={`mt-px shrink-0 ${cang ? "text-rose-600 dark:text-rose-300" : "text-sky-600 dark:text-sky-300"}`} /><span>{children}</span>
  </li>
);

/* Nút đếm ngược: bấm là xin toàn màn hình (nếu cực căng), đếm 3 → 1, rồi gọi onVao. */
export default function SanhThi({
  nhanKyThi, tieuDe, kyNang, tenKyNang, phut, coNghe, coNoi, coPhanNoiTuyChon, lamPhanNoi, setLamPhanNoi,
  micOk, setMicOk, conLuot, mienLuot, laVip, chan, chanLyDo, canhBao, onQuayLai, onVao,
}) {
  const [cheDo, setCheDo] = useState(() => { try { return localStorage.getItem("mcf-che-do-thi") === "cuc_cang" ? "cuc_cang" : "thuong"; } catch { return "thuong"; } });
  const [khongGio, setKhongGio] = useState(false);
  const [loaOk, setLoaOk] = useState(false);
  const [dem, setDem] = useState(null);
  const [loi, setLoi] = useState("");
  const [fsBiChan, setFsBiChan] = useState(false);
  const henDem = useRef(null);
  const daXinFs = useRef(false);
  const cang = cheDo === "cuc_cang";
  const coKhongGio = !!kyNang && !cang;
  const dangDem = dem != null;

  useEffect(() => () => clearInterval(henDem.current), []);
  const doiCheDo = (v) => { if (dangDem) return; phat("bam"); setCheDo(v); try { localStorage.setItem("mcf-che-do-thi", v); } catch { /* */ } };
  const traFs = () => { if (daXinFs.current && document.fullscreenElement) document.exitFullscreen?.().catch(() => {}); daXinFs.current = false; };

  const huy = () => { clearInterval(henDem.current); setDem(null); traFs(); phat("bam"); };
  const bam = () => {
    if (chan || dangDem) return;
    setLoi(""); setFsBiChan(false);
    if (cang) {
      const el = document.documentElement;
      const xin = el.requestFullscreen || el.webkitRequestFullscreen;
      if (xin) {
        daXinFs.current = true;
        try { Promise.resolve(xin.call(el, { navigationUI: "hide" })).catch(() => { daXinFs.current = false; setFsBiChan(true); }); }
        catch { daXinFs.current = false; setFsBiChan(true); }
      } else setFsBiChan(true);
    }
    phat("tiep");
    setDem(3);
    let n = 3;
    henDem.current = setInterval(async () => {
      n -= 1;
      if (n > 0) { setDem(n); phat("bam"); return; }
      clearInterval(henDem.current);
      const l = await onVao({ cheDo, khongGio: coKhongGio && khongGio });
      if (l) { setLoi(l); setDem(null); traFs(); }
    }, 1000);
  };

  const vaoChu = cang ? tr("Vào phòng thi · Thi cực căng", "Entrer en salle · mode intensif", "Enter the exam room · intense") : tr("Vào phòng thi", "Entrer en salle d'examen", "Enter the exam room");

  return (
    <section className="relative mx-auto mt-4 max-w-3xl overflow-clip rounded-[2rem] border border-solid border-line bg-surface p-6 shadow-xl sm:p-8">
      <span aria-hidden className={`pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full blur-3xl transition-colors duration-500 ${cang ? "bg-rose-500/15" : "bg-sky-400/15"}`} />
      <div className="relative">
        <button type="button" onClick={onQuayLai} disabled={dangDem}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border-0 bg-surface2 px-3.5 py-2 font-sans text-sm font-bold text-ink transition-colors hover:bg-primary-soft hover:text-primary disabled:cursor-not-allowed disabled:opacity-50">
          <ArrowLeft size={15} /> {tr("Quay lại danh sách đề", "Retour aux sujets", "Back to exams")}
        </button>
        <p className="m-0 mt-5 inline-flex items-center gap-1.5 rounded-full bg-primary-soft px-3 py-1 text-[11px] font-extrabold uppercase tracking-[0.14em] text-primary">
          <ShieldCheck size={13} /> {tr("Phòng thi mô phỏng", "Salle d'examen simulée", "Simulated exam room")} · {nhanKyThi}
        </p>
        <h1 className="m-0 mt-2 text-2xl font-extrabold leading-tight tracking-tight text-ink sm:text-3xl">{tieuDe}</h1>
        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs font-bold">
          <span className="inline-flex items-center gap-1 rounded-full bg-surface2 px-3 py-1.5 text-ink"><Clock size={13} /> {khongGio && coKhongGio ? tr("Không giới hạn giờ", "Sans limite de temps", "No time limit") : phut ? gioPhut(phut) : "…"}</span>
          {kyNang
            ? <span className="inline-flex items-center gap-1 rounded-full bg-surface2 px-3 py-1.5 text-ink">{tr("Chỉ", "Seulement", "Only")} {tenKyNang}</span>
            : <span className="inline-flex items-center gap-1 rounded-full bg-surface2 px-3 py-1.5 text-ink">{tr("Cả đề, đủ kỹ năng", "Sujet complet", "Full exam")}</span>}
          {mienLuot
            ? <span className="inline-flex items-center gap-1 rounded-full bg-teal-500/15 px-3 py-1.5 text-teal-700 dark:text-teal-300"><Gift size={13} /> {tr("Miễn phí lượt ngày", "N'utilise pas d'essai", "Doesn't use a daily attempt")}</span>
            : laVip
              ? <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/90 px-3 py-1.5 text-amber-950"><Crown size={13} /> {tr("VIP: không giới hạn lượt", "VIP : essais illimités", "VIP: unlimited")}</span>
              : conLuot && <span className="inline-flex items-center gap-1 rounded-full bg-primary-soft px-3 py-1.5 text-primary"><Timer size={13} /> {tr("Tính 1 lượt · hôm nay còn", "Compte 1 essai · reste", "Uses 1 attempt · left today")} {conLuot}</span>}
        </div>

        {/* ── Bộ chọn chế độ ── */}
        <div role="radiogroup" aria-label={tr("Chế độ thi", "Mode d'examen", "Exam mode")}
          onKeyDown={(e) => { if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key)) { e.preventDefault(); const v = cang ? "thuong" : "cuc_cang"; doiCheDo(v); e.currentTarget.querySelectorAll('[role="radio"]')[v === "thuong" ? 0 : 1]?.focus(); } }}
          className="mt-6 grid gap-4 sm:grid-cols-2">
          <TheCheDo kieu="thuong" chon={!cang} khoa={dangDem} onChon={() => doiCheDo("thuong")} />
          <TheCheDo kieu="cuc_cang" chon={cang} khoa={dangDem} onChon={() => doiCheDo("cuc_cang")} />
        </div>

        <ul key={cheDo} className="mcf-rise m-0 mt-4 grid list-none gap-2 p-0 sm:grid-cols-2">
          {cang ? <>
            <Pill cang icon={Headphones}>{tr("Băng Nghe phát 1 mạch chuẩn phòng thi, không tua, không dừng", "L'audio passe d'une traite, sans retour ni pause", "Audio plays straight through, no rewind, no pause")}</Pill>
            <Pill cang icon={Ban}>{tr("Khoá tra từ nhanh, công cụ dịch và dán văn bản từ ngoài", "Dictionnaire, traduction et collage bloqués", "Quick lookup, translation and pasting are blocked")}</Pill>
            <Pill cang icon={Maximize}>{tr("Tự bật toàn màn hình · thoát quá 10 giây tự nộp phần thi", "Plein écran automatique · sortie > 10 s = partie rendue", "Auto full screen · leaving > 10 s submits the part")}</Pill>
            <Pill cang icon={ShieldCheck}>{tr("Ghi nhận mọi lần rời tab vào Báo cáo liêm chính, làm sạch cả đề được Huy hiệu Liêm chính", "Chaque sortie d'onglet est notée ; examen propre = badge Intégrité", "Every tab switch is logged; a clean full exam earns the Integrity badge")}</Pill>
          </> : <>
            <Pill icon={Headphones}>{tr("Âm thanh chuẩn phòng thi · đếm giờ đúng quy định từng phần", "Son comme en salle · chrono officiel par partie", "Exam-room audio · official timing per part")}</Pill>
            <Pill icon={PenLine}>{tr("Có giấy nháp dấu tiếng Pháp và bút tô sáng nhiều màu, không khoá toàn màn hình", "Brouillon avec accents et surligneurs, sans plein écran", "Scratch paper with French accents and highlighters, no full-screen lock")}</Pill>
          </>}
        </ul>

        {coKhongGio && (
          <label className="mt-3 flex cursor-pointer items-center gap-3 rounded-2xl border border-solid border-line px-4 py-3">
            <VoCuc size={18} className="shrink-0 text-primary" />
            <span className="min-w-0 flex-1 text-sm font-bold text-ink">{tr("Không giới hạn giờ", "Sans limite de temps", "No time limit")}
              <span className="block text-xs font-medium text-soft">{tr("Chỉ khi thi lẻ: luyện độ chính xác trước, tốc độ sau.", "Seulement en épreuve isolée : la précision d'abord.", "Single-skill only: accuracy first, speed later.")}</span>
            </span>
            <input type="checkbox" checked={khongGio} onChange={(e) => setKhongGio(e.target.checked)} disabled={dangDem} className="h-5 w-5 accent-[rgb(var(--mcf-primary-rgb))]" />
          </label>
        )}

        {/* ── Kiểm tra thiết bị ── */}
        {(coNghe || coNoi || coPhanNoiTuyChon) && (
          <div className="mt-5 grid gap-3 rounded-3xl bg-surface2 p-4">
            <p className="m-0 text-xs font-extrabold uppercase tracking-wider text-soft">{tr("Kiểm tra thiết bị", "Vérification du matériel", "Device check")}</p>
            {coNghe && <ThuLoa ok={loaOk} onOk={setLoaOk} />}
            {coPhanNoiTuyChon && (
              <label className="flex cursor-pointer items-center gap-3">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-fuchsia-500 to-purple-600 text-white"><Mic size={16} /></span>
                <span className="min-w-0 flex-1 text-sm font-bold text-ink">{tr("Làm phần NÓI", "Faire l'ORAL", "Do the SPEAKING part")}</span>
                <input type="checkbox" checked={lamPhanNoi} onChange={(e) => setLamPhanNoi(e.target.checked)} disabled={dangDem} className="h-5 w-5 accent-[rgb(var(--mcf-primary-rgb))]" />
              </label>
            )}
            {coNoi && (
              <div className="flex flex-wrap items-center gap-3">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-fuchsia-500 to-purple-600 text-white"><Mic size={16} /></span>
                <span className="min-w-0 flex-1 text-sm font-bold text-ink">{tr("Kiểm tra micro", "Tester le micro", "Test the microphone")}
                  {!micOk && <span className="block text-xs font-medium text-soft">{tr("Cần đạt trước khi vào phòng thi.", "Obligatoire avant d'entrer.", "Required before entering.")}</span>}
                </span>
                <KiemTraMic onKetQua={setMicOk} />
              </div>
            )}
          </div>
        )}

        {canhBao}

        <p className="m-0 mt-4 flex items-center gap-2 text-xs text-soft"><Clock size={13} className="shrink-0" />
          {tr("Nộp sớm được, phút dư không cộng sang phần sau.", "Vous pouvez rendre plus tôt ; le temps restant n'est pas reporté.", "You can finish early; leftover time isn't carried over.")}
        </p>

        {/* ── Nút vào phòng thi ── */}
        <div className="mt-4 flex items-stretch gap-2">
          <button type="button" onClick={bam} disabled={!!chan} aria-live="polite"
            className={`relative flex min-h-[60px] flex-1 cursor-pointer items-center justify-center gap-2 overflow-hidden rounded-2xl border-0 px-5 py-4 font-sans text-base font-extrabold uppercase tracking-wide shadow-lg transition-[transform,box-shadow,opacity] enabled:hover:-translate-y-0.5 enabled:active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-45 ${cang
              ? "bg-gradient-to-r from-rose-600 via-red-600 to-orange-500 text-white shadow-rose-500/30"
              : "bg-primary text-on-primary shadow-primary/30"}`}>
            {dangDem
              ? <span className="flex items-center gap-2">{tr("Chuẩn bị bắt đầu trong", "Début dans", "Starting in")} <span key={dem} className="mcf-dem-so inline-block w-6 text-2xl tabular-nums">{dem}</span>…</span>
              : chan
                ? <span>{chanLyDo}</span>
                : <>{cang ? <Sparkles size={18} /> : null}{vaoChu} <ArrowRight size={18} /></>}
          </button>
          {dangDem && (
            <button type="button" onClick={huy}
              className="shrink-0 cursor-pointer rounded-2xl border border-solid border-line bg-surface px-4 font-sans text-sm font-bold text-ink hover:border-danger hover:text-danger">{tr("Huỷ", "Annuler", "Cancel")}</button>
          )}
        </div>
        {fsBiChan && cang && (
          <p className="m-0 mt-2 text-xs font-semibold text-warn">{tr("Trình duyệt không cho bật toàn màn hình: bài thi vẫn chạy ở chế độ cực căng và vẫn ghi nhận rời tab.", "Le navigateur refuse le plein écran : le mode intensif continue et les sorties d'onglet restent notées.", "The browser blocked full screen: intense mode still runs and tab switches are still logged.")}</p>
        )}
        {loi && <p role="alert" className="m-0 mt-3 text-sm font-semibold text-danger">{loi}</p>}
      </div>
    </section>
  );
}
