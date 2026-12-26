import React, { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Headphones, PenLine, ShieldCheck, Ban, Maximize, Volume2, CheckCircle2, RotateCcw, Mic, Timer, Clock, Infinity as VoCuc, Crown, Gift, Keyboard } from "lucide-react";
import { tr } from "../../shared/i18n.jsx";
import { Leon } from "../../shared/leon.jsx";
import { phat } from "../../shared/amThanh.js";
import KiemTraMic from "./KiemTraMic.jsx";
import { gioPhut } from "./LuotThi.jsx";

/* Sảnh trước giờ thi (21/12, theo chủ dự án; thay công tắc « Tôi có X giờ liên tục » cũ).
 *
 * Một khung giữa trang: quay lại danh sách đề, tên kỳ thi, tên đề, bộ chọn HAI chế độ (radiogroup):
 *   · « Thi tiêu chuẩn » (mã `thuong`, trước 22/12 tên « Thi thường »): đồng hồ chuẩn, giấy nháp, bút tô sáng, không khoá màn hình. Thi lẻ một kỹ
 *                         năng thì được bật « Không giới hạn giờ ».
 *   · « Phòng thi giám sát » (mã `cuc_cang`, trước 22/12 tên « Thi cực căng »): toàn màn hình, khoá dán / dịch / menu chuột phải, thoát toàn màn hình quá
 *                         10 giây thì tự nộp phần đang làm, mọi lần rời tab ghi vào báo cáo liêm chính
 *                         (ExamMode lo phần trong phòng thi, migration 304 lo phần ghi).
 * Rồi kiểm tra thiết bị (loa nếu có phần Nghe, micro nếu có phần Nói) và nút vào phòng thi có nghi
 * thức đếm ngược 3, 2, 1 (huỷ được). Toàn màn hình phải xin NGAY trong cú bấm (trình duyệt chỉ cho
 * trong cử chỉ người dùng), nên nó được xin trước khi đếm, và trả lại nếu huỷ hay mở bài hỏng.
 *
 * Cảnh minh hoạ: thẻ giao diện thu nhỏ + lưới blueprint + Léon 3D, màu cố định vì là tranh. */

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

/* ── Cảnh minh hoạ (22/12, chủ dự án): thẻ giao diện thu nhỏ + lưới blueprint 24px + Léon 3D, cùng
   phong cách Bento của Trang chủ. Màu cố định có chủ ý: đây là tranh, không phải nền giao diện. ── */
const LUOI_XANH = { backgroundImage: "linear-gradient(rgba(37,99,235,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(37,99,235,0.08) 1px, transparent 1px)", backgroundSize: "24px 24px" };
const LUOI_SANG = { backgroundImage: "linear-gradient(rgba(255,255,255,0.07) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.07) 1px, transparent 1px)", backgroundSize: "24px 24px" };

function CanhThuong({ kyThi }) {
  return (
    <div aria-hidden className="relative h-40 overflow-hidden rounded-2xl bg-gradient-to-br from-[#EFF6FF] via-[#DBEAFE] to-[#E0E7FF] dark:from-slate-800 dark:via-blue-950/70 dark:to-indigo-950/70">
      <span className="absolute inset-0" style={LUOI_XANH} />
      <span className="absolute -left-8 -top-10 h-32 w-32 rounded-full bg-white/70 blur-2xl dark:bg-white/10" />
      {/* Tờ đề thu nhỏ */}
      <div className="absolute left-4 top-4 z-10 w-36 -rotate-2 rounded-xl border border-solid border-blue-200/80 bg-white/95 p-2.5 shadow-[0_10px_25px_rgba(37,99,235,0.14)]">
        <div className="flex items-center justify-between gap-1">
          <span className="flex items-center gap-1 text-[9px] font-extrabold tracking-wider text-[#2563EB]"><span className="h-1.5 w-1.5 rounded-full bg-[#2563EB]" />{kyThi} · TỰ LUYỆN</span>
        </div>
        <span className="mt-1 inline-block rounded bg-emerald-50 px-1.5 py-0.5 text-[9px] font-bold text-emerald-700">⏱ Đúng giờ</span>
        <div className="mt-2 h-1.5 w-full rounded bg-slate-200" />
        <div className="mt-1.5 h-1.5 w-3/4 rounded bg-slate-100" />
        <div className="mt-2 flex gap-1.5">
          {["A", "B", "C"].map((c) => (
            <span key={c} className={`grid h-5 flex-1 place-items-center rounded-md text-[9px] font-extrabold ${c === "B" ? "bg-[#2563EB] text-white" : "border border-solid border-slate-200 bg-white text-slate-500"}`}>{c}</span>
          ))}
        </div>
      </div>
      <img src="/leon/hoc.webp" alt="" draggable={false}
        className="absolute bottom-0 right-2 h-[96px] w-auto sm:right-3 sm:h-[118px] select-none object-contain drop-shadow-[0_10px_16px_rgba(37,99,235,0.22)] transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:scale-105" />
    </div>
  );
}

const GOC = [["left-2.5 top-2.5", "lt"], ["right-2.5 top-2.5", "rt"], ["bottom-2.5 left-2.5", "lb"], ["bottom-2.5 right-2.5", "rb"]];
function CanhGiamSat({ chon }) {
  return (
    <div aria-hidden className="relative h-40 overflow-hidden rounded-2xl bg-gradient-to-br from-[#0B132B] via-[#1E3A8A] to-[#312E81]">
      <span className="absolute inset-0" style={LUOI_SANG} />
      <span className="absolute bottom-2 right-6 h-28 w-28 rounded-full bg-sky-400/15 blur-2xl" />
      {/* Bốn góc khung ngắm: khoá toàn màn hình */}
      {GOC.map(([vt, canh]) => <span key={canh} className={`absolute h-3 w-3 border-solid border-white/35 ${vt}`} style={gocVien(canh)} />)}
      {/* Thẻ kính mờ giám sát */}
      <div className="absolute left-4 top-4 z-10 w-40 rounded-xl border border-solid border-white/20 bg-white/10 p-2.5 text-white shadow-lg backdrop-blur-md">
        <div className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-emerald-400 motion-safe:animate-pulse" />
          <span className="text-[10px] font-extrabold tracking-wide text-white">GIÁM SÁT BẬT</span>
        </div>
        <div className="mt-1.5 flex items-center gap-1.5">
          <span className="whitespace-nowrap rounded bg-white/15 px-1.5 py-0.5 text-[9px] font-semibold text-blue-100">⛶ Fullscreen</span>
          <span className="whitespace-nowrap rounded border border-solid border-amber-300/30 bg-amber-400/20 px-1.5 py-0.5 text-[9px] font-bold text-amber-200">🛡️ Liêm chính</span>
        </div>
        <div className="mt-1.5 text-[9px] font-medium text-blue-200/80">Rời màn hình: 0 lần</div>
      </div>
      <img src="/leon/phap.webp" alt="" draggable={false}
        className={`absolute bottom-0 right-2 h-[96px] w-auto sm:right-3 sm:h-[118px] select-none object-contain drop-shadow-[0_12px_20px_rgba(15,23,42,0.55)] transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:scale-105 ${chon ? "scale-105" : ""}`} />
    </div>
  );
}
/* Viền góc chữ L viết bằng style: chỉ hai cạnh dày 2px, hai cạnh kia 0. */
const gocVien = (canh) => ({
  borderLeftWidth: canh.includes("l") ? 2 : 0, borderRightWidth: canh.includes("r") ? 2 : 0,
  borderTopWidth: canh.includes("t") ? 2 : 0, borderBottomWidth: canh.includes("b") ? 2 : 0,
});

function TheCheDo({ chon, onChon, khoa, kieu, kyThi }) {
  const cang = kieu === "cuc_cang";
  return (
    <button type="button" role="radio" aria-checked={chon} disabled={khoa} onClick={onChon} tabIndex={chon ? 0 : -1}
      className={`group relative flex cursor-pointer flex-col gap-3 rounded-3xl border-2 border-solid bg-surface p-3 text-left font-sans transition-[transform,box-shadow,border-color] duration-200 disabled:cursor-not-allowed ${chon
        ? (cang ? "-translate-y-0.5 border-[#1E3A8A] shadow-md ring-2 ring-indigo-500/25 dark:border-indigo-400" : "-translate-y-0.5 border-primary shadow-md ring-2 ring-primary/20")
        : "border-line hover:-translate-y-0.5 hover:border-line-strong"} ${khoa && !chon ? "opacity-50" : ""}`}>
      {cang ? <CanhGiamSat chon={chon} /> : <CanhThuong kyThi={kyThi} />}
      <span className="flex items-start gap-2 px-1 pb-1">
        <span className="min-w-0 flex-1">
          <span className={`inline-block rounded-full px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider ${cang ? "bg-indigo-950 text-amber-300" : "bg-primary-soft text-primary"}`}>
            {cang ? tr("Chuẩn Hội đồng thi", "Conditions officielles", "Official exam board") : tr("Tự luyện · Linh hoạt", "Entraînement · Flexible", "Self-practice · Flexible")}
          </span>
          <span className="mt-1.5 block text-lg font-extrabold tracking-tight text-ink">{cang ? tr("Phòng thi giám sát", "Salle surveillée", "Proctored exam room") : tr("Thi tiêu chuẩn", "Examen standard", "Standard exam")}</span>
          <span className="block text-[13px] text-soft">{cang
            ? tr("Khoá toàn màn hình, chống rời tab & cấp dấu Liêm chính", "Plein écran verrouillé, onglets surveillés, sceau d'intégrité", "Locked full screen, tab monitoring & Integrity seal")
            : tr("Đúng giờ và tờ đề thật, không khoá cửa sổ", "Chrono et copie officiels, fenêtre libre", "Real timing and paper, window not locked")}</span>
        </span>
        <span className={`mt-1 grid h-6 w-6 shrink-0 place-items-center rounded-full border-2 border-solid ${chon ? (cang ? "border-[#1E3A8A] bg-[#1E3A8A] dark:border-indigo-400 dark:bg-indigo-400" : "border-primary bg-primary") : "border-line-strong"}`}>
          {chon && <span className="h-2 w-2 rounded-full bg-white" />}
        </span>
      </span>
    </button>
  );
}

const Pill = ({ icon: I, children, cang }) => (
  <li className={`flex items-start gap-2.5 rounded-2xl border border-solid px-3.5 py-2.5 text-[13px] leading-snug text-ink ${cang ? "border-indigo-200/70 bg-slate-50 dark:border-indigo-500/30 dark:bg-slate-900/60" : "border-primary/15 bg-primary-soft/60"}`}>
    <I size={16} className={`mt-px shrink-0 ${cang ? "text-indigo-700 dark:text-indigo-300" : "text-primary"}`} /><span>{children}</span>
  </li>
);

/* Nút đếm ngược: bấm là xin toàn màn hình (nếu cực căng), đếm 3 → 1, rồi gọi onVao. */
export default function SanhThi({
  nhanKyThi, tieuDe, kyNang, tenKyNang, phut, coNghe, coNoi, coPhanNoiTuyChon, lamPhanNoi, setLamPhanNoi,
  micOk, setMicOk, conLuot, luotTuan, mienLuot, laVip, chan, chanLyDo, choMic, canhBao, batGiamSat = false, onQuayLai, onVao,
}) {
  /* Bài lớp giao bắt buộc phòng giám sát (333): ép chế độ mà không đụng lựa chọn đã nhớ trên máy. */
  const [cheDoChon, setCheDo] = useState(() => { try { return localStorage.getItem("mcf-che-do-thi") === "cuc_cang" ? "cuc_cang" : "thuong"; } catch { return "thuong"; } });
  const [khongGio, setKhongGio] = useState(false);
  const [loaOk, setLoaOk] = useState(false);
  const [dem, setDem] = useState(null);
  const [loi, setLoi] = useState("");
  const [fsBiChan, setFsBiChan] = useState(false);
  const henDem = useRef(null);
  const daXinFs = useRef(false);
  const cheDo = batGiamSat ? "cuc_cang" : cheDoChon;
  const cang = cheDo === "cuc_cang";
  const coKhongGio = !!kyNang && !cang;
  const dangDem = dem != null;
  /* Chữ trên tờ đề thu nhỏ: « DELF », « DALF », « TCF » theo kỳ thi đang mở. */
  const nhanNgan = /TCF/i.test(nhanKyThi ?? "") ? "TCF" : /DALF/i.test(nhanKyThi ?? "") ? "DALF" : "DELF";

  useEffect(() => () => clearInterval(henDem.current), []);
  const doiCheDo = (v) => { if (dangDem) return; phat("bam"); setCheDo(v); try { localStorage.setItem("mcf-che-do-thi", v); } catch { /* */ } };
  const traFs = () => { if (daXinFs.current && document.fullscreenElement) document.exitFullscreen?.().catch(() => {}); daXinFs.current = false; };

  const huy = () => { clearInterval(henDem.current); setDem(null); traFs(); phat("bam"); };
  /* 26/12: Thi tiêu chuẩn vào được khi chưa thử mic hay máy không có mic (thư viện, máy bàn): trả lời bằng bàn phím.
     Phòng thi giám sát vẫn bắt buộc đạt mic. */
  const duocGoChu = coNoi && !cang && (!chan || choMic);
  const bam = (khongMic = false) => {
    if (dangDem || (chan && !(khongMic === true && duocGoChu))) return;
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
      const l = await onVao({ cheDo, khongGio: coKhongGio && khongGio, khongMic: khongMic === true });
      if (l) { setLoi(l); setDem(null); traFs(); }
    }, 1000);
  };

  const vaoChu = cang ? tr("Vào phòng thi giám sát", "Entrer en salle surveillée", "Enter the proctored room") : tr("Vào phòng thi", "Entrer en salle d'examen", "Enter the exam room");

  return (
    <section className="relative mx-auto mt-4 max-w-3xl overflow-clip rounded-[2rem] border border-solid border-line bg-surface p-6 shadow-xl sm:p-8">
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
            ? <span className="inline-flex items-center gap-1 rounded-full bg-teal-500/15 px-3 py-1.5 text-teal-700 dark:text-teal-300"><Gift size={13} /> {tr("Không tính lượt", "N'utilise pas d'essai", "Doesn't use an attempt")}</span>
            : laVip
              ? <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/90 px-3 py-1.5 text-amber-950"><Crown size={13} /> {tr("VIP: không giới hạn lượt", "VIP : essais illimités", "VIP: unlimited")}</span>
              : conLuot && <span className="inline-flex items-center gap-1 rounded-full bg-primary-soft px-3 py-1.5 text-primary"><Timer size={13} /> {luotTuan ? tr("Tính 1 lượt khi nộp một phần hoặc làm từ 5 phút · tuần này còn", "Compte 1 essai dès une partie rendue ou 5 minutes · reste cette semaine", "Uses 1 attempt once a part is submitted or after 5 minutes · left this week") : tr("Tính 1 lượt · hôm nay còn", "Compte 1 essai · reste", "Uses 1 attempt · left today")} {conLuot}</span>}
        </div>

        {/* ── Bộ chọn chế độ ── */}
        <div role="radiogroup" aria-label={tr("Chế độ thi", "Mode d'examen", "Exam mode")}
          onKeyDown={(e) => { if (!batGiamSat && ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key)) { e.preventDefault(); const v = cang ? "thuong" : "cuc_cang"; doiCheDo(v); e.currentTarget.querySelectorAll('[role="radio"]')[v === "thuong" ? 0 : 1]?.focus(); } }}
          className="mt-6 grid gap-4 sm:grid-cols-2">
          <TheCheDo kyThi={nhanNgan} kieu="thuong" chon={!cang} khoa={dangDem || batGiamSat} onChon={() => doiCheDo("thuong")} />
          <TheCheDo kieu="cuc_cang" chon={cang} khoa={dangDem} onChon={() => doiCheDo("cuc_cang")} />
        </div>
        {batGiamSat && <p className="m-0 mt-3 flex items-start gap-2 rounded-2xl bg-warn-soft p-4 text-sm font-semibold leading-relaxed text-warn"><ShieldCheck size={17} className="mt-0.5 shrink-0" />{tr("Thầy cô yêu cầu làm bài này trong Phòng thi giám sát, nên không chọn được Thi tiêu chuẩn.", "Votre professeur exige la salle surveillée pour ce sujet.", "Your teacher requires the supervised room for this exam.")}</p>}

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
                  {!micOk && <span className="block text-xs font-medium text-soft">{cang ? tr("Cần đạt trước khi vào phòng thi.", "Obligatoire avant d'entrer.", "Required before entering.") : tr("Cần micro để trả lời bằng giọng nói.", "Nécessaire pour répondre à l'oral.", "Needed to answer by voice.")}</span>}
                </span>
                <KiemTraMic onKetQua={setMicOk} />
              </div>
            )}
          </div>
        )}

        {duocGoChu && (
          <button type="button" data-khong-mic onClick={() => bam(true)}
            className="mt-3 flex min-h-[52px] w-full cursor-pointer items-center justify-center gap-2 rounded-2xl border-2 border-solid border-primary bg-surface px-4 py-3 font-sans text-[15px] font-bold text-primary transition-colors hover:bg-primary-soft">
            <Keyboard size={18} className="shrink-0" aria-hidden /> {tr("Vào tự luyện bằng bàn phím (không cần mic)", "S'entraîner au clavier (sans micro)", "Practise with the keyboard (no mic needed)")}
          </button>
        )}

        {canhBao}

        <p className="m-0 mt-4 flex items-center gap-2 text-xs text-soft"><Clock size={13} className="shrink-0" />
          {tr("Nộp sớm được, phút dư không cộng sang phần sau.", "Vous pouvez rendre plus tôt ; le temps restant n'est pas reporté.", "You can finish early; leftover time isn't carried over.")}
        </p>

        {/* ── Nút vào phòng thi ── */}
        <div className="mt-4 flex items-stretch gap-2">
          <button type="button" onClick={() => bam()} disabled={!!chan && !dangDem} aria-live="polite"
            className={`relative flex min-h-[60px] flex-1 cursor-pointer items-center justify-center gap-2 overflow-hidden rounded-2xl border-0 px-5 py-4 font-sans text-base font-extrabold uppercase tracking-wide shadow-lg transition-[transform,box-shadow,opacity] enabled:hover:-translate-y-0.5 enabled:active:scale-[0.99] ${chan && !dangDem
              ? "cursor-not-allowed bg-slate-200 text-slate-500 shadow-none dark:bg-slate-800 dark:text-slate-400"
              : cang
                ? "bg-gradient-to-r from-[#0F172A] via-[#1E3A8A] to-[#2563EB] text-white shadow-indigo-900/25"
                : "bg-primary text-on-primary shadow-primary/30"}`}>
            {dangDem
              ? <span className="flex items-center gap-2">{tr("Chuẩn bị bắt đầu trong", "Début dans", "Starting in")} <span key={dem} className="mcf-dem-so inline-block w-6 text-2xl tabular-nums">{dem}</span>…</span>
              : chan
                ? <span>{choMic ? tr("Kiểm tra micro trước khi vào thi", "Testez le micro avant d'entrer", "Test the microphone before entering") : chanLyDo}</span>
                : <>{cang ? <ShieldCheck size={18} /> : null}{vaoChu} <ArrowRight size={18} /></>}
          </button>
          {dangDem && (
            <button type="button" onClick={huy}
              className="shrink-0 cursor-pointer rounded-2xl border border-solid border-line bg-surface px-4 font-sans text-sm font-bold text-ink hover:border-danger hover:text-danger">{tr("Huỷ", "Annuler", "Cancel")}</button>
          )}
        </div>
        {fsBiChan && cang && (
          <p className="m-0 mt-2 text-xs font-semibold text-warn">{tr("Trình duyệt không cho bật toàn màn hình: bài thi vẫn chạy ở chế độ Phòng thi giám sát và vẫn ghi nhận rời tab.", "Le navigateur refuse le plein écran : la salle surveillée continue et les sorties d'onglet restent notées.", "The browser blocked full screen: the proctored room still runs and tab switches are still logged.")}</p>
        )}
        {loi && <p role="alert" className="m-0 mt-3 text-sm font-semibold text-danger">{loi}</p>}
      </div>
    </section>
  );
}
