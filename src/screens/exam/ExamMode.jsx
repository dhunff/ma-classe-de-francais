import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import TaiLieuCau from "../../shared/TaiLieuCau.jsx";
import { createPortal } from "react-dom";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { Timer, ShieldCheck, CheckCircle2, AlertTriangle, Clock, Volume2, Trophy, LogOut, ChevronLeft, ChevronRight, Check, Crown, Headphones, BookOpen, PenLine, Mic, Puzzle, SearchCheck, PartyPopper, Gift, Maximize, X } from "lucide-react";
import NutTieng from "../../shared/NutTieng.jsx";
import { BangKetLuan, ThanhPhan, PhaoGiayLon } from "./KetQuaVisual.jsx";
import { supabase } from "../../storageShim.js";
import { load } from "../../shared/storage.js";
import { loadExams, loadExam } from "../../shared/examStore.js";
import { gradeRemote } from "../../shared/gradeRemote.js";
import { useDemThoiGianCau } from "../../shared/demThoiGianCau.js";
import { ghiSuKien } from "../../shared/suKien.js";
import { diemUocLuongTCF, nclcTCF, capTcfTP, diemCauTCF, SO_CAU_TCF } from "../../shared/tcfCanada.js";
import { EXAM_STRUCTURE, THOI_GIAN_THI, LA_TCF, loaiDe, tenKyThi, sectionScore, verdict, ghiPhan, gomTheoKyNang, NGUONG_PHAN, khongCham }
  from "./examPaper.js";
import GhiAmBaiNoi from "./GhiAmBaiNoi.jsx";
import FormatDe from "./FormatDe.jsx";
import OralExamStageController, { deDaChon, xoaPhongNoi } from "./OralExamStageController.jsx";
import { chuanBiNgoaiGio } from "../../../supabase/functions/_shared/phanThiNoi.js";
import GiayNhap from "./GiayNhap.jsx";
import VanBanToSang from "./VanBanToSang.jsx";
import { useTuyChinhThi, useManRong, PhongCtx, usePhong, ThanhBut, PopoverAmLuong, PopoverAa, NutBoCuc, VachKeo, VUNG_TO, thuocTinhBan, CO_GOC } from "./congCuThi.jsx";
import { BangOuiNon, ThuDen, OSoTu, chuSoTu, boSoTuCuoi } from "./ToDe.jsx";
import { chanDan } from "../../shared/chanDan.js";
import { deDuocGiao, phaiGiamSat, useLopCuaToi } from "../../shared/kenhLop.js";
import { GhepCap, DienPhieu, AnhLuaChon } from "../student/dangMoi.jsx";
import NhanXetTCF from "./NhanXetTCF.jsx";
import NutKhoe from "../../shared/NutKhoe.jsx";
import { theTuLuotThi } from "../../shared/theChiaSe.js";
import XemLaiBaiThi from "./XemLaiBaiThi.jsx";
import { nhomTheoTrinhDo } from "../../shared/trinhDoDe.js";
import { HopThoat, useGiuPhongThi, gioPhut } from "./LuotThi.jsx";
import SanhThi from "./SanhThi.jsx";
import DaiDauTrang from "../../shared/DaiDauTrang.jsx";
import { loadMyExamResults } from "../../shared/examResults.js";
import { isQuestionAnswered } from "../../shared/questions.js";

/* Màn thi KHÔNG có ô căn cứ cho câu vf, nên chọn Đúng/Sai/? là đã làm.
   isQuestionAnswered chung đòi căn cứ, dùng thẳng sẽ báo thiếu mọi câu vf. */
const daLamCau = (q, answers) => (q.type === "vf" ? answers?.[q.id]?.choice != null : isQuestionAnswered(q, answers));
import { coPhienMayChu } from "../../shared/phienMayChu.js";
import { tr } from "../../shared/i18n.jsx";
import { LeonTheoTrang, Leon } from "../../shared/leon.jsx";
import { phat } from "../../shared/amThanh.js";
import PaymentModal from "../student/PaymentModal.jsx";
import { goiVip } from "../../shared/vip.js";
import { PAYMENT_KEY } from "../../shared/access.js";
import { choTrong } from "../../shared/choTrong.jsx";

/* Mode Examen — thi thử có tính giờ.
 *
 * ══ NGUYÊN TẮC KHÔNG ĐƯỢC PHÁ ══
 *
 * **Không hiện đúng/sai trong lúc thi.** Toàn bộ giá trị của bài thi thử nằm ở
 * chỗ nó mô phỏng áp lực: bạn phải quyết định mà không biết mình đúng hay sai,
 * đúng như phòng thi thật. Hiện phản hồi ngay là biến nó thành bài luyện tập,
 * và khi đó con số cuối cùng không dự đoán được gì.
 *
 * Hệ quả trong mã: màn hình làm bài KHÔNG gọi bộ chấm, không import `fillOk`,
 * không biết đáp án. Nó chỉ thu câu trả lời. Việc chấm xảy ra đúng một lần,
 * sau khi nộp, ở Edge Function — và từ migration 022, client cũng không còn
 * cách nào biết đáp án kể cả muốn.
 *
 * ══ VÌ SAO ĐIỂM PHẢI QUY ĐỔI ══
 *
 * Bài trong thư viện có 7, 8, 15 câu tuỳ bài; DELF chấm mỗi phần trên 25. Phép
 * quy đổi nằm ở examPaper.js và có bộ kiểm riêng (`npm run check:exam`).
 */

const hai = (n) => String(n).padStart(2, "0");
const dongHo = (giay) => `${hai(Math.floor(giay / 60))}:${hai(Math.max(0, giay % 60))}`;

/* ─────────────────────────── Màn chờ ─────────────────────────── */

const ICON_KN = { CO: Headphones, CE: BookOpen, PE: PenLine, PO: Mic, MS: Puzzle };
const MAU_KN = { CO: "from-sky-500 to-blue-600", CE: "from-emerald-500 to-teal-600", PE: "from-amber-500 to-orange-600", PO: "from-fuchsia-500 to-purple-600", MS: "from-indigo-500 to-violet-600" };

const TEN_KN = () => ({
  CO: tr("Nghe CO", "Écoute CO", "Listening CO"), CE: tr("Đọc CE", "Lecture CE", "Reading CE"),
  PE: tr("Viết PE", "Écrit PE", "Writing PE"), PO: tr("Nói PO", "Oral PO", "Speaking PO"),
  MS: tr("Cấu trúc MS", "Structures MS", "Structures MS"),
});

/* Thẻ đề ở thư viện. Bấm vào thẻ mới mở HỘP CHỌN cách thi (chủ dự án 22/12); trạng thái đầy đủ, huy hiệu Liêm
   chính, Format & Thang chấm nằm trong hộp. Cùng ngày (nền Thi thử): dáng thẻ theo sáu ô kỹ năng ở trang chủ:
   ô số đề góc trái, nhãn góc phải, biểu tượng lớn mờ ở góc dưới, vạch màu ngắn trên dòng hành động. */
function TheDe({ e, k, so, MAU_KY, coVip, trangThai, onMo }) {
  const phu = e.title.replace(/\s*·?\s*Đề\s*\d+\s*:?\s*/, " ").replace(/\s+/g, " ").trim();
  const ma = [...new Set(e.sections.map((x) => x.code))];
  return (
    <button type="button" onClick={onMo} aria-haspopup="dialog"
      className="mcf-cau-vao group relative flex cursor-pointer flex-col overflow-hidden rounded-2xl border border-solid border-line bg-surface p-5 text-left font-sans shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/50 hover:shadow-lg"
      style={{ animationDelay: `${120 + k * 60}ms` }}>
      <BookOpen aria-hidden size={120} strokeWidth={1.5} className="pointer-events-none absolute -bottom-7 -right-6 -rotate-12 text-primary opacity-[0.08]" />
      <span className="relative flex w-full items-start justify-between gap-2">
        <span className={`grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-gradient-to-br ${MAU_KY} text-white shadow-md`}>
          <span className="text-center leading-none">
            <span className="block text-[10px] font-extrabold uppercase tracking-[0.12em]">{tr("Đề", "Sujet", "Exam")}</span>
            <span className="mt-0.5 block text-2xl font-extrabold tabular-nums">{so}</span>
          </span>
        </span>
        <span className="flex items-center gap-1.5">
          {trangThai && <span className="grid h-6 w-6 place-items-center rounded-full bg-ok-soft text-ok" title={trangThai}><Trophy size={13} /></span>}
          {e.chi_vip && (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-400 px-2 py-1 text-[10px] font-extrabold text-amber-950">
              <Crown size={10} /> {coVip ? "VIP" : tr("Cần VIP", "VIP requis", "VIP only")}
            </span>
          )}
          <span className="inline-flex items-center gap-1 rounded-full bg-surface2 px-2 py-1 text-[11px] font-bold tabular-nums text-soft"><Clock size={11} />{e.duration_min ?? 0}′</span>
        </span>
      </span>
      <span className="relative mt-4 block text-base font-extrabold leading-snug text-ink">{phu || tenKyThi(e.level)}</span>
      <span className="relative mt-2 flex items-center gap-1">
        {ma.map((c) => { const I = ICON_KN[c] ?? BookOpen; return <span key={c} title={c} className={`grid h-6 w-6 place-items-center rounded-lg bg-gradient-to-br ${MAU_KN[c] ?? "from-slate-500 to-slate-600"} text-white`}><I size={12} /></span>; })}
      </span>
      <span className="relative mt-auto block pt-5">
        <span aria-hidden className={`block h-1 w-8 rounded-full bg-gradient-to-r transition-all duration-200 group-hover:w-14 ${MAU_KY}`} />
        <span className="mt-2.5 inline-flex items-center gap-1 text-sm font-extrabold text-primary">{tr("Chọn cách thi", "Choisir le mode", "Choose a mode")} <ChevronRight size={15} className="transition-transform group-hover:translate-x-1" /></span>
      </span>
    </button>
  );
}

/* Hộp chọn cách thi (22/12): thi CẢ ĐỀ (tính 1 lượt) hoặc thi LẺ một kỹ năng (không tính lượt).
   Portal ra body: tổ tiên có transform/backdrop-blur làm kẹt `fixed`. */
function HopChonThi({ e, so, MAU_KY, coVip, trangThai, soThiSinh, liemChinh, maFormat, onVao, onDong }) {
  const [moLe, setMoLe] = useState(false);
  const phu = e.title.replace(/\s*·?\s*Đề\s*\d+\s*:?\s*/, " ").replace(/\s+/g, " ").trim();
  const ma = [...new Set(e.sections.map((x) => x.code))];
  const ten = TEN_KN();
  const hopRef = useRef(null);
  useEffect(() => {
    const phim = (ev) => { if (ev.key === "Escape") onDong(); };
    window.addEventListener("keydown", phim);
    hopRef.current?.focus();
    return () => window.removeEventListener("keydown", phim);
  }, [onDong]);
  return createPortal(
    <div className="fixed inset-0 z-[60] grid place-items-center bg-slate-900/50 p-4" onClick={onDong}>
      <div ref={hopRef} tabIndex={-1} role="dialog" aria-modal="true" aria-label={phu || tenKyThi(e.level)}
        className="mcf-rise relative w-full max-w-md overflow-hidden rounded-3xl bg-surface p-5 shadow-[0_24px_60px_rgba(15,23,42,0.35)] outline-none"
        onClick={(ev) => ev.stopPropagation()}>
        <span aria-hidden className={`pointer-events-none absolute -right-12 -top-12 h-36 w-36 rounded-full bg-gradient-to-br ${MAU_KY} opacity-10`} />
        <button type="button" onClick={onDong} aria-label={tr("Đóng", "Fermer", "Close")}
          className="absolute right-3 top-3 grid h-8 w-8 cursor-pointer place-items-center rounded-full border-0 bg-surface2 text-soft hover:text-ink"><X size={16} /></button>
        <div className="relative flex items-start gap-3.5 pr-8">
          <span className={`grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-gradient-to-br ${MAU_KY} text-white shadow-[0_8px_18px_rgba(15,23,42,0.2)]`}>
            <span className="text-center leading-none">
              <span className="block text-[9px] font-extrabold uppercase tracking-[0.15em] text-white/80">{tr("Đề", "Sujet", "Exam")}</span>
              <span className="mt-0.5 block text-[24px] font-extrabold tabular-nums">{so}</span>
            </span>
          </span>
          <div className="min-w-0 flex-1">
            <h2 className="m-0 text-lg font-extrabold text-ink">{phu || tenKyThi(e.level)}</h2>
            <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-xs font-bold">
              {trangThai
                ? <span className="inline-flex items-center gap-1 rounded-full bg-ok-soft px-2.5 py-1 text-ok"><Trophy size={12} /> {trangThai}</span>
                : <span className="rounded-full bg-surface2 px-2.5 py-1 text-soft">{tr("Chưa làm", "Pas encore fait", "Not taken yet")}</span>}
              {liemChinh && <span className="inline-flex items-center gap-1 rounded-full bg-primary-soft px-2.5 py-1 text-primary"><ShieldCheck size={12} /> {tr("Hoàn thành Liêm chính", "Intégrité validée", "Integrity completed")}</span>}
              {e.chi_vip && <span className="inline-flex items-center gap-1 rounded-full bg-amber-400 px-2 py-0.5 text-[10px] font-extrabold text-amber-950"><Crown size={10} /> {coVip ? "VIP" : tr("Cần VIP", "VIP requis", "VIP only")}</span>}
              <span className="inline-flex items-center gap-1 text-soft"><Clock size={12} />{gioPhut(e.duration_min ?? 0)}</span>
            </div>
            {soThiSinh > 0 && <p className="m-0 mt-1 text-xs font-semibold text-soft">{tr(`${soThiSinh} thí sinh đã thử sức`, `${soThiSinh} candidat(s)`, `${soThiSinh} candidate(s)`)}</p>}
          </div>
        </div>
        <p className="relative m-0 mt-5 text-sm font-extrabold text-ink">{tr("Bạn muốn thi thế nào?", "Comment voulez-vous passer ce sujet ?", "How do you want to take it?")}</p>
        <div className="relative mt-2.5 grid gap-2.5">
          <button type="button" onClick={() => onVao(null)}
            className="flex cursor-pointer items-center gap-3 rounded-2xl border-0 bg-primary px-4 py-3 text-left font-sans text-on-primary transition-transform hover:-translate-y-0.5 active:scale-[0.98]">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white/20"><Timer size={20} /></span>
            <span className="min-w-0 flex-1">
              <span className="block text-[15px] font-extrabold">{tr("Thi cả đề", "Sujet complet", "Full exam")}</span>
              <span className="block text-xs font-semibold opacity-85">{tr("Đủ kỹ năng như phòng thi thật · tính 1 lượt", "Toutes les épreuves comme le jour J · 1 essai", "All skills like the real exam · 1 attempt")}</span>
            </span>
            <ChevronRight size={18} className="shrink-0 opacity-80" />
          </button>
          <button type="button" onClick={() => setMoLe((v) => !v)} aria-expanded={moLe}
            className={`flex cursor-pointer items-center gap-3 rounded-2xl border-2 border-solid px-4 py-3 text-left font-sans transition-colors ${moLe ? "border-teal-500 bg-teal-500/10" : "border-line bg-surface hover:border-teal-500"}`}>
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-teal-500/15 text-teal-700 dark:text-teal-300"><Gift size={20} /></span>
            <span className="min-w-0 flex-1">
              <span className="block text-[15px] font-extrabold text-ink">{tr("Thi lẻ một kỹ năng", "Une seule épreuve", "One skill only")}</span>
              <span className="block text-xs font-semibold text-soft">{tr("20 đến 30 phút · miễn phí lượt", "20 à 30 min · sans essai", "20 to 30 min · free")}</span>
            </span>
            <ChevronRight size={18} className={`shrink-0 text-soft transition-transform ${moLe ? "rotate-90" : ""}`} />
          </button>
          {moLe && (
            <div className="mcf-rise grid grid-cols-2 gap-2">
              {ma.map((c) => { const I = ICON_KN[c] ?? BookOpen; return (
                <button key={c} type="button" onClick={() => onVao(c)}
                  className="flex cursor-pointer items-center gap-2 rounded-2xl border border-solid border-line bg-surface px-3 py-2.5 font-sans text-sm font-extrabold text-ink transition-all hover:-translate-y-0.5 hover:border-teal-500">
                  <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-gradient-to-br ${MAU_KN[c] ?? "from-slate-500 to-slate-600"} text-white`}><I size={14} /></span>
                  {ten[c] ?? c}
                </button>); })}
            </div>
          )}
        </div>
        <div className="relative mt-3 flex justify-end"><FormatDe ma={maFormat} gon /></div>
      </div>
    </div>,
    document.body,
  );
}

function ManCho({ dsDe, chon, paper, onStart, dangTai, lamPhanNoi, setLamPhanNoi, phienThuc, name, loai = "delf", gioiThieu = null }) {
  /* TCF Canada ("tcf") và TCF tout public ("tcf_tp", 10/11): không tab trình độ, một nhóm đề. */
  const tcf = loai !== "delf";
  const levelTcf = loai === "tcf_tp" ? "TCF_TP" : "TCF";
  const level = paper?.level ?? "B1";
  const cauTruc = EXAM_STRUCTURE[level] ?? [];
  const coPhanNoi = (paper?.sections ?? []).some((x) => x.code === "PO");
  /* TCF: 2 phút chuẩn bị tâche 2 nằm trong 12 phút của bài Nói, không cộng thêm. */
  const phutChuanBiNoi = chuanBiNgoaiGio(level) ? Number((paper?.sections ?? []).find((x) => x.code === "PO")?.exercise?.bocTham?.chuanBi) || 0 : 0;
  /* 16/11: tổng lấy theo CHÍNH các phần của đề (mỗi kỹ năng một đồng hồ), cấu trúc chuẩn chỉ để dự phòng. */
  const phutTheoDe = new Map();
  for (const s of paper?.sections ?? []) phutTheoDe.set(s.code, Math.max(phutTheoDe.get(s.code) ?? 0, Number(s.minutes) || 0));
  const nguonPhut = [...phutTheoDe.values()].some((m) => m > 0)
    ? [...phutTheoDe].map(([code, minutes]) => ({ code, minutes: minutes || cauTruc.find((p) => p.code === code)?.minutes || 0 }))
    : cauTruc;
  const tongPhut = nguonPhut.reduce(
    (n, p) => n + (p.code === "PO" && (!coPhanNoi || !lamPhanNoi) ? 0 : p.minutes + (p.code === "PO" ? phutChuanBiNoi : 0)), 0);
  const phutChuanBiTinh = coPhanNoi && lamPhanNoi ? phutChuanBiNoi : 0;
  /* Lượt thi hôm nay (120, 304: chỉ thi cả đề mới tính). */
  const [luot, setLuot] = useState(null);
  const [luotMoi, setLuotMoi] = useState(0);
  const [micOk, setMicOk] = useState(false);
  /* Sảnh: null = đang ở thư viện đề; { id, kyNang } = đang ở sảnh của một đề. */
  const [sanh, setSanh] = useState(null);
  useEffect(() => {
    supabase.rpc("luot_thi_hom_nay").then(({ data }) => { if (data) setLuot(data); });
  }, [sanh, luotMoi]);
  /* Trạng thái từng đề: điểm cao nhất của chính mình (Kết quả thi) + số thí sinh + huy hiệu (304). */
  const [ketQuaCu, setKetQuaCu] = useState({});
  const [theDe, setTheDe] = useState({});
  useEffect(() => {
    let con = true;
    loadMyExamResults().then(({ sittings }) => {
      if (!con) return;
      const m = {};
      for (const s of sittings ?? []) {
        if (!s.examId) continue;
        const cu = m[s.examId];
        const nhieuPhan = (s.sections?.length ?? 0);
        if (!cu || nhieuPhan > cu.n || (nhieuPhan === cu.n && (s.total ?? 0) > (cu.total ?? 0))) m[s.examId] = { n: nhieuPhan, total: s.total, toiDa: s.toiDa, maxScored: s.maxScored };
      }
      setKetQuaCu(m);
    }).catch(() => {});
    supabase.rpc("the_de_thi").then(({ data, error }) => {
      if (!con || error || !Array.isArray(data)) return;
      setTheDe(Object.fromEntries(data.map((r) => [r.exam_id, r])));
    });
    return () => { con = false; };
  }, []);
  /* 22/12 (Phần 3): « Luyện viết đề này ngay » ở trang Kết quả mở thẳng sảnh của đề, kỹ năng cho sẵn
     (location.state.moSanh = { id, kyNang }). Chỉ một lần, khi danh sách đề đã có đề đó. */
  const viTri = useLocation();
  const daMoSanh = useRef(false);
  useEffect(() => {
    const m = viTri.state?.moSanh;
    if (!m?.id || daMoSanh.current) return;
    const e = dsDe.find((x) => x.id === m.id);
    if (!e) return;
    daMoSanh.current = true;
    setSanh({ id: e.id, kyNang: m.kyNang ?? null });
    if (paper?.id !== e.id) chon(e.id);
  }, [dsDe, viTri.state]); // eslint-disable-line react-hooks/exhaustive-deps
  const coVip = !!(luot?.vip || luot?.khong_gioi_han);
  /* Đề lớp giao còn hạn (331) mở được dù là đề VIP; giao một kỹ năng thì chỉ mở kỹ năng đó. */
  const { bai: baiLop } = useLopCuaToi();
  const [payFor, setPayFor] = useState(null);
  const [payCfg, setPayCfg] = useState(null);
  useEffect(() => { load(PAYMENT_KEY, null).then(setPayCfg).catch(() => {}); }, []);
  const nhom = useMemo(() => (tcf ? [{ level: levelTcf, de: dsDe }] : nhomTheoTrinhDo(dsDe)), [dsDe, tcf, levelTcf]);
  const [tabChon, setTab] = useState(null);
  /* Hộp chọn cách thi đang mở cho đề nào (22/12). */
  const [hopDe, setHopDe] = useState(null);
  const deHop = hopDe ? dsDe.find((e) => e.id === hopDe.id) ?? null : null;
  const dongHop = useCallback(() => setHopDe(null), []);
  const soDe = (e, k) => (e.title.match(/Đề\s*(\d+)/) || [])[1] ?? String(k + 1);
  const tab = tabChon ?? paper?.level ?? nhom.find((g) => g.de.length)?.level ?? "A1";
  const deTab = nhom.find((g) => g.level === tab)?.de ?? [];

  if (!dangTai && dsDe.length === 0 && !tcf) {
    return (
      <div className="mx-auto max-w-2xl py-10">
        <h1 className="m-0 text-2xl font-extrabold text-ink">{tr("Thi thử DELF", "Examen blanc DELF", "DELF mock exam")}</h1>
        <div className="mt-6 rounded-3xl border border-solid border-line bg-surface p-8 text-center">
          <p className="m-0 font-bold text-ink">{tr("Chưa có đề thi nào", "Aucun sujet pour l'instant", "No exams yet")}</p>
          <p className="m-0 mt-2 text-sm text-soft">
            {tr("Đề thi thử do giáo viên soạn và phát hành. Khi có đề, nó sẽ hiện ở đây.", "Les sujets sont préparés et publiés par l'enseignant. Ils apparaîtront ici.", "Mock exams are prepared and published by the teacher. They will show up here.")}
          </p>
        </div>
        <Link to="/etudiant/resultats" className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-primary no-underline">
          <Trophy size={15} /> {tr("Xem kết quả các lần thi trước", "Voir mes résultats précédents", "See previous results")}
        </Link>
      </div>
    );
  }

  const doiTab = (lv) => { if (lv !== tab) phat("tiep"); setTab(lv); };
  const MAU_KY = loai === "tcf" ? "from-rose-700 to-rose-500" : loai === "tcf_tp" ? "from-violet-700 to-purple-500" : "from-blue-600 to-indigo-600";
  const conLuot = luot && !luot.khong_gioi_han ? Math.max(0, luot.gioi_han - luot.da_dung) : null;
  /* Hết lượt tuần mà túi còn vé mở khoá thì vẫn vào thi được: máy chủ giữ một vé, lượt không được tính thì trả lại (328). */
  const conVe = conLuot === 0 && (luot?.ve ?? 0) > 0;
  const luotTuan = luot?.ky === "tuan"; // 326: hạn mức theo tuần; database cũ thì theo ngày
  const vaoSanh = (e, kyNang) => {
    phat("bam");
    setMicOk(false);
    setSanh({ id: e.id, kyNang });
    if (paper?.id !== e.id) chon(e.id);
    document.getElementById("mcf-dau-thi-thu")?.scrollIntoView?.({ block: "start" });
  };
  const trangThaiDe = (id) => {
    const r = ketQuaCu[id];
    if (!r) return null;
    if (tcf || !(r.maxScored > 0)) return tr("Đã làm", "Fait", "Done");
    return `${tr("Cao nhất", "Meilleur", "Best")} ${String(Math.round(r.total * 10) / 10).replace(".", ",")}/${r.toiDa}`;
  };

  /* ════ SẢNH ════ */
  if (sanh) {
    const deSanh = dsDe.find((e) => e.id === sanh.id);
    const deDangChon = paper?.id === sanh.id ? paper : null;
    const ky = sanh.kyNang;
    const coPOde = deDangChon ? coPhanNoi : (deSanh?.sections ?? []).some((x) => x.code === "PO");
    const ma = [...new Set((deSanh?.sections ?? []).map((x) => x.code))];
    const lamNoi = ky ? ky === "PO" : coPOde && lamPhanNoi;
    const coNghe = ky ? ky === "CO" : ma.includes("CO");
    /* Thời lượng: cả đề theo bảng chuẩn THOI_GIAN_THI (như dòng cam kết cũ, 19/12), thi lẻ theo chính phần đó. */
    const chuanTG = THOI_GIAN_THI[tcf ? levelTcf : deSanh?.level];
    let phut;
    if (ky) {
      const cs = nguonPhut.find((p) => p.code === ky);
      phut = deDangChon ? (cs?.minutes || 0) + (ky === "PO" ? phutChuanBiNoi : 0) : null;
    } else if (chuanTG) {
      phut = chuanTG.examMinutes - (lamNoi ? 0 : chuanTG.speakingMinutes) + (lamNoi ? chuanTG.speakingPrepMinutes : 0);
    } else phut = deDangChon ? tongPhut : null;
    const khoaVip = !!deSanh?.chi_vip && !coVip && !deDuocGiao(baiLop, sanh.id, ky ?? null);
    const hetLuot = !ky && conLuot === 0 && !conVe && !deDuocGiao(baiLop, sanh.id, null);
    const lyDoMic = tr("Thử micro trước", "Testez d'abord le micro", "Test the microphone first");
    const [chan, lyDo] = dangTai || !deDangChon ? [true, tr("Đang tải đề…", "Chargement du sujet…", "Loading exam…")]
      /* Không có phiên máy chủ thì không cho vào (phienMayChu.js): chưa hỏi xong và không có là hai câu khác nhau. */
      : phienThuc !== true ? [true, phienThuc === null ? tr("Đang kiểm phiên đăng nhập…", "Vérification de la session…", "Checking your session…") : tr("Cần đăng nhập lại", "Reconnexion nécessaire", "Sign-in required")]
      : khoaVip ? [true, tr("Cần VIP", "VIP requis", "VIP only")]
      : !deDangChon.sections?.length ? [true, tr("Đề chưa có phần nào", "Sujet vide", "Empty exam")]
      : hetLuot ? [true, luotTuan ? tr("Hết lượt thi cả đề tuần này", "Plus d'essai complet cette semaine", "No full-exam attempts left this week") : tr("Hết lượt thi cả đề hôm nay", "Plus d'essai complet aujourd'hui", "No full-exam attempts left today")]
      : lamNoi && !micOk ? [true, lyDoMic]
      : [false, ""];
    const canhBao = <>
      {!ky && conVe && (
        <p className="m-0 mt-4 rounded-2xl bg-primary-soft px-4 py-3 text-sm text-ink">{tr("Lượt miễn phí tuần này đã hết, lần thi này dùng một vé mở khoá. Thoát trong 5 phút đầu mà chưa nộp phần nào thì vé được trả lại.", "Vos essais gratuits de la semaine sont utilisés : cet examen utilise un ticket. Si vous sortez dans les 5 premières minutes sans rien rendre, il vous est rendu.", "This week's free attempts are used, so this exam uses one unlock ticket. Leave within 5 minutes without submitting anything and you get it back.")}</p>
      )}
      {hetLuot && (
        <p className="m-0 mt-4 rounded-2xl bg-warn-soft px-4 py-3 text-sm text-ink">
          <strong>{tr("Bạn đã dùng hết 2 lượt thi cả đề của tuần này. Lượt mới mở lúc 0 giờ thứ Hai.", "Vos 2 essais complets de la semaine sont utilisés. Nouveaux essais lundi à minuit.", "You've used this week's 2 full-exam attempts. New ones unlock on Monday at midnight.")}</strong>{" "}
          {tr("Thi lẻ từng kỹ năng vẫn mở, không tính lượt.", "Les épreuves isolées restent ouvertes, sans essai.", "Single-skill sessions stay open and don't use attempts.")}{" "}
          <button type="button" onClick={() => setSanh(null)} className="cursor-pointer border-0 bg-transparent p-0 font-sans text-sm font-bold text-primary underline">{tr("Chọn kỹ năng", "Choisir une épreuve", "Pick a skill")}</button>
        </p>
      )}
      {phienThuc === false && (
        <div className="mt-4 rounded-2xl bg-danger-soft p-4">
          <p className="m-0 flex items-start gap-2 text-sm font-bold text-ink"><AlertTriangle size={16} className="mt-0.5 shrink-0 text-danger" />{tr("Phiên đăng nhập không còn hiệu lực với máy chủ.", "Votre session n'est plus valide sur le serveur.", "Your session is no longer valid on the server.")}</p>
          <p className="m-0 mt-2 text-xs leading-relaxed text-ink">{tr("Bài làm và bản ghi âm sẽ KHÔNG được lưu. Đăng nhập lại rồi quay lại đây; đề vẫn còn nguyên.", "Vos réponses et enregistrements NE seront PAS sauvegardés. Reconnectez-vous puis revenez.", "Answers and recordings will NOT be saved. Sign in again and come back.")}</p>
          <a href="/login" className="mt-3 inline-block rounded-full bg-primary px-5 py-2 text-sm font-bold text-white no-underline">{tr("Đăng nhập lại", "Se reconnecter", "Sign in again")}</a>
        </div>
      )}
      {khoaVip && (
        <div className="mt-4 flex flex-wrap items-center gap-3 rounded-2xl border-2 border-solid border-amber-400 bg-warn-soft p-4">
          <Crown size={22} className="shrink-0 text-warn" />
          <p className="m-0 min-w-0 flex-1 text-sm text-ink"><strong>{tr("Đề này dành cho thành viên VIP.", "Ce sujet est réservé aux membres VIP.", "This exam is for VIP members.")}</strong>{" "}{tr("Tài khoản thường làm được Đề 1 của mỗi trình độ.", "Un compte standard peut passer le Sujet 1 de chaque niveau.", "A standard account can take Exam 1 of each level.")}</p>
          <button type="button" onClick={() => setPayFor(goiVip(tr("Gói VIP 1 tháng", "Abonnement VIP 1 mois", "1-month VIP plan")))}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border-0 bg-amber-400 px-4 py-2 font-sans text-sm font-extrabold text-amber-950 hover:bg-amber-300"><Crown size={14} /> {tr("Nâng cấp VIP", "Passer VIP", "Upgrade to VIP")}</button>
        </div>
      )}
      {paper?.missing?.length > 0 && deDangChon && (
        <p className="m-0 mt-4 flex items-start gap-2 rounded-xl bg-danger-soft p-3 text-xs text-ink">
          <AlertTriangle size={14} className="mt-0.5 shrink-0 text-danger" />
          <span>{tr("Không mở được phần", "Impossible d'ouvrir la partie", "Couldn't open part")} <strong>{paper.missing.map((m) => m.code).join(", ")}</strong> {tr("của đề này: bài tương ứng có thể là bài trả phí bạn chưa có quyền, hoặc đã bị gỡ. Điểm phần đó sẽ không tính được.", "de ce sujet : l'exercice est peut-être payant ou a été retiré. Cette partie ne pourra pas être notée.", "of this exam: the exercise may be paid or removed. This part can't be scored.")}</span>
        </p>
      )}
    </>;
    return (
      <div id="mcf-dau-thi-thu" className="mx-auto max-w-3xl px-4 pb-10 pt-0">
        <SanhThi
          batGiamSat={phaiGiamSat(baiLop, sanh?.id, ky)}
          nhanKyThi={tenKyThi(deSanh?.level ?? level)}
          tieuDe={deSanh?.title ?? ""}
          kyNang={ky} tenKyNang={ky ? TEN_KN()[ky] : null}
          phut={phut}
          coNghe={coNghe} coNoi={lamNoi} coPhanNoiTuyChon={!ky && coPOde}
          lamPhanNoi={lamPhanNoi} setLamPhanNoi={setLamPhanNoi}
          micOk={micOk} setMicOk={setMicOk}
          luotTuan={luotTuan}
          conLuot={conLuot != null ? `${conLuot}/${luot.gioi_han}` : null}
          mienLuot={!!ky} laVip={!!luot?.vip}
          chan={chan} chanLyDo={lyDo} choMic={chan && lamNoi && !micOk && lyDo === lyDoMic} canhBao={canhBao}
          onQuayLai={() => { phat("bam"); setSanh(null); }}
          onVao={async (opts) => {
            const loi = await onStart({ ...opts, kyNang: ky });
            if (loi) setLuotMoi((x) => x + 1);
            return loi;
          }} />
        {payFor && <PaymentModal ex={payFor} student={name} config={payCfg}
          onClose={() => setPayFor(null)} onUnlocked={() => setLuotMoi((x) => x + 1)} />}
      </div>
    );
  }

  /* ════ THƯ VIỆN ĐỀ ════ */
  return (
    <div id="mcf-dau-thi-thu" className="mx-auto max-w-5xl pb-8 pt-0">
      {/* Màu khối đầu phân biệt các kỳ thi (chủ dự án): DELF xanh, TCF Canada đỏ, TCF tout public tím. */}
      <DaiDauTrang kieu={loai} cam="co-len"
        nhan={<><ShieldCheck size={14} /> {tr("Thư viện đề thi", "Bibliothèque de sujets", "Exam library")}</>}
        tieuDe={tcf ? `${tr("Thi thử", "Examen blanc", "Mock exam")} ${tenKyThi(levelTcf)}` : tr("Thi thử DELF · DALF", "Examen blanc DELF · DALF", "DELF · DALF mock exam")}
        moTa={tr("Thi cả đề như phòng thi thật, hoặc luyện lẻ từng kỹ năng mỗi tối.", "Sujet complet comme le jour J, ou une épreuve par soir.", "Full exam like the real day, or one skill each evening.")}
        phai={<>
          <Link to="/etudiant/resultats" aria-label={tr("Kết quả thi của tôi", "Mes résultats", "My results")}
            className="inline-flex h-9 items-center gap-2 rounded-full bg-surface px-3 text-sm font-bold text-ink no-underline transition-all hover:-translate-y-0.5 hover:text-primary sm:px-4">
            <Trophy size={15} /> <span className="max-sm:hidden">{tr("Kết quả thi của tôi", "Mes résultats", "My results")}</span>
          </Link>
          <NutTieng />
        </>}>
          {luot?.vip ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/90 px-3 py-1 text-xs font-extrabold text-amber-950"><Crown size={12} /> {tr("VIP: không giới hạn lượt", "VIP : essais illimités", "VIP: unlimited attempts")}</span>
          ) : conLuot != null ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-black/20 px-3 py-1 text-xs font-extrabold">
              <Timer size={12} /> {luotTuan ? tr("Tuần này còn", "Reste cette semaine", "Left this week") : tr("Hôm nay còn", "Reste aujourd'hui", "Left today")} {conLuot}/{luot.gioi_han} {tr("lượt thi cả đề", "essai(s) complet(s)", "full-exam attempt(s)")}
            </span>
          ) : null}
          <span className="inline-flex items-center gap-1 rounded-full bg-black/20 px-3 py-1 text-xs font-extrabold"><Gift size={12} /> {tr("Thi lẻ: miễn phí lượt", "Épreuve isolée : sans essai", "Single skill: free")}</span>
      </DaiDauTrang>

      {/* Trồi lên đè mép sóng của dải đầu. */}
      <div className="relative -mt-12 px-4 sm:px-8">
      <div className="flex flex-wrap items-center gap-2">
        {!tcf && <div role="tablist" aria-label={tr("Trình độ", "Niveau", "Level")} className="no-scrollbar flex min-w-0 gap-2 overflow-x-auto py-1">
          {nhom.map((g, k) => {
            const dang = g.level === tab;
            return (
              <button key={g.level} type="button" role="tab" aria-selected={dang} onClick={() => doiTab(g.level)}
                className={`mcf-cau-vao flex shrink-0 cursor-pointer flex-col items-center rounded-2xl border-2 border-solid px-5 py-2.5 font-sans transition-[transform,box-shadow,border-color] duration-200 ${
                  dang ? "-translate-y-0.5 border-surface bg-primary text-on-primary shadow-sm" : "border-line bg-surface text-ink hover:-translate-y-0.5 hover:border-primary/50"}`}
                style={{ animationDelay: `${80 + k * 50}ms` }}>
                <span className="text-lg font-extrabold leading-none">{g.level}</span>
                <span className={`mt-1 text-[11px] font-bold ${dang ? "text-on-primary" : "text-soft"}`}>{g.de.length} {tr("đề", "sujet(s)", "exam(s)")}</span>
              </button>
            );
          })}
        </div>}
        <div className={`flex flex-wrap gap-2 ${tcf ? "" : "sm:ml-auto"}`}>
          <FormatDe ma={tcf ? levelTcf : tab} />
          {gioiThieu}
        </div>
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {deTab.length === 0 && (
          <div className="flex items-center gap-3 rounded-2xl bg-surface2 px-5 py-4 sm:col-span-2 lg:col-span-3">
            <Leon cam="buon-ngu" size={56} />
            <p className="m-0 text-sm text-soft">{tcf
              ? tr(`Đề thi thử ${tenKyThi(levelTcf)} đang được soạn. Khi giáo viên phát hành đề, nó sẽ hiện ở đây.`, `Les sujets ${tenKyThi(levelTcf)} sont en préparation. Ils apparaîtront ici dès leur publication.`, `${tenKyThi(levelTcf)} mock exams are being prepared. They will appear here once published.`)
              : <>{tr("Chưa có đề", "Aucun sujet", "No exam at level")} {tab} {tr("nào được phát hành.", "publié pour ce niveau.", "published yet.")}</>}</p>
          </div>
        )}
        {deTab.map((e, k) => (
          <TheDe key={e.id} e={e} k={k} so={soDe(e, k)} MAU_KY={MAU_KY} coVip={coVip || deDuocGiao(baiLop, e.id)}
            trangThai={trangThaiDe(e.id)} onMo={() => { phat("bam"); setHopDe({ id: e.id, k }); }} />
        ))}
      </div>
      </div>
      {deHop && (
        <HopChonThi e={deHop} so={soDe(deHop, hopDe.k)} MAU_KY={MAU_KY} coVip={coVip || deDuocGiao(baiLop, deHop.id)}
          trangThai={trangThaiDe(deHop.id)} soThiSinh={theDe[deHop.id]?.so_thi_sinh ?? 0} liemChinh={!!theDe[deHop.id]?.liem_chinh}
          maFormat={tcf ? levelTcf : deHop.level} onDong={dongHop} onVao={(kn) => { setHopDe(null); vaoSanh(deHop, kn); }} />
      )}
    </div>
  );
}

/* Điểm hiển thị trên tờ đề (15/10): câu có `heSo` (số nửa điểm) thì đáng heSo/2,
   câu thường 1 điểm. Viết kiểu Pháp: « 1,5 point », « 9 points ». */
/* Bảng OUI/NON: mỗi ô là một câu trả lời, 0,5 điểm như đề DELF B1 (« 0,5 point par bonne réponse »). */
const diemCauHien = (q) => (q?.type === "tableau" ? ((q.colonnes ?? []).length * (q.criteres ?? []).length) / 2 : Number.isInteger(q?.heSo) && q.heSo > 0 ? q.heSo / 2 : 1);
const chuDiem = (d) => `${String(d).replace(".", ",")} ${d > 1 ? "points" : "point"}`;

/* ───────────────────── Audio giới hạn 2 lượt ───────────────────── */

/* Bộ đếm nằm ở MÁY CHỦ (`attempts.audio_plays`), không ở đây.
 *
 * Giữ trong state React thì học sinh chỉ cần F5 là nghe lại từ đầu — và đó
 * chính là thứ họ sẽ thử. Migration 024 còn bịt thêm hai đường vòng nữa: trình
 * duyệt không còn quyền UPDATE thẳng vào `attempts`, và `exam_start` DÙNG LẠI
 * lần làm chưa kết thúc nên tải lại trang cũng không đẻ ra bộ đếm mới.
 *
 * Ở đây chỉ còn một việc: hỏi máy chủ trước khi phát, và nếu bị từ chối thì
 * NÓI RÕ VÌ SAO. Nút chết lặng không giải thích là thứ khiến người dùng tưởng
 * trang hỏng. */
/* `luot`: 2 như kỳ thi (024), hoặc 1 với bài « nghe kiểu thi » (119) vì file
   đã chứa sẵn cả hai lượt nghe và khoảng nghỉ. Máy chủ quyết định thật; số ở
   đây chỉ để hiện chữ cho khớp. */
/* 15/10 (chủ dự án): MỘT bài nghe phát tại một thời điểm. Các bài trong phần
   Nghe đều được dựng sẵn và chỉ ẩn khi chuyển bài, nên bài 1 vẫn chạy khi học
   sinh sang bài 2; trước đây bấm phát bài 2 là hai tiếng chồng lên nhau. Khoá
   chung cấp module: bài đang phát giữ khoá tới khi chạy hết. */
const khoaNghe = { dang: null, nghe: new Set() };
const datKhoaNghe = (k) => { khoaNghe.dang = k; khoaNghe.nghe.forEach((fn) => fn(k)); };

function AudioGioiHan({ src, attemptId, questionId, luot = 2, xemThu = false, gon = false, nho = false }) {
  const [baiDangPhat, setBaiDangPhat] = useState(khoaNghe.dang);
  useEffect(() => {
    khoaNghe.nghe.add(setBaiDangPhat);
    return () => {
      khoaNghe.nghe.delete(setBaiDangPhat);
      if (khoaNghe.dang === questionId) datKhoaNghe(null);   // rời phần thi: nhả khoá
    };
  }, [questionId]);
  const biKhoa = baiDangPhat != null && baiDangPhat !== questionId;
  const [conLai, setConLai] = useState(null);   // null = chưa hỏi lần nào
  const [dangXin, setDangXin] = useState(false);
  const [loi, setLoi] = useState("");
  const ref = useRef(null);

  const het = conLai !== null && conLai <= 0;
  const chuaSanSang = !attemptId && !xemThu;
  /* 22/12: âm lượng băng nghe chỉnh ở thanh trên của phòng thi (popover, 0–100 %). */
  const amLuong = usePhong()?.amLuong ?? 100;
  useEffect(() => { if (ref.current) ref.current.volume = Math.max(0, Math.min(1, amLuong / 100)); }, [amLuong]);

  /* Đọc bộ đếm THẬT khi vào, đừng mặc định "còn 2 lượt".
   *
   * Sau khi tải lại trang, `exam_start` trả về đúng lần làm cũ, nên máy chủ vẫn
   * nhớ đã nghe mấy lượt. Nhưng giao diện thì mới tinh — hiện "2 lượt" rồi bấm
   * vào bị từ chối là kiểu sai lệch khiến người dùng nghĩ hệ thống hỏng, chứ
   * không nghĩ mình đã hết lượt. */
  useEffect(() => {
    if (!attemptId || xemThu) return;
    let huy = false;
    supabase.from("attempts").select("audio_plays").eq("id", attemptId).maybeSingle()
      .then(({ data }) => {
        if (huy || !data) return;
        const daNghe = Number(data.audio_plays?.[questionId] ?? 0);
        if (daNghe > 0) setConLai(Math.max(0, luot - daNghe));
      });
    return () => { huy = true; };
  }, [attemptId, questionId, luot]);

  const phat = async () => {
    if (het || dangXin || chuaSanSang || biKhoa) return;
    /* Xem thử (giáo viên, 19/10): giữ đúng giới hạn lượt nghe nhưng đếm tại chỗ, không có lượt thi nào để ghi. */
    if (xemThu) { setConLai((c) => (c === null ? luot : c) - 1); ref.current?.play(); return; }
    setDangXin(true); setLoi("");
    try {
      const { data, error } = await supabase.rpc("exam_play_audio", {
        p_attempt: attemptId, p_question: questionId,
      });
      if (error) throw error;
      if (data?.allowed) {
        setConLai(data.remaining ?? 0);
        ghiSuKien("nghe_audio", { questionId, attemptId, duLieu: { lan: Math.max(1, luot - (data.remaining ?? 0)), nguon: "thi" } });
        ref.current?.play();
      } else {
        setConLai(0);
        setLoi(data?.reason === "limit"
          ? (luot === 1 ? tr("Bạn đã phát bài nghe này rồi.", "Vous avez déjà écouté ce document.", "You've already played this audio.") : tr("Bạn đã dùng hết 2 lượt nghe cho phần này.", "Vous avez utilisé vos 2 écoutes.", "You've used both plays."))
          : tr("Không ghi nhận được lượt nghe.", "Écoute non enregistrée.", "Play wasn't recorded."));
      }
    } catch (e) {
      /* Không đếm được thì KHÔNG cho phát. Hướng an toàn ở đây là chặn: cho
         phát khi mất kết nối là mở đúng đường vòng mà cả migration 024 sinh ra
         để bịt — ngắt mạng một giây là nghe không giới hạn. */
      setLoi(tr("Không kết nối được máy chủ, chưa phát được. Thử lại sau giây lát.", "Serveur injoignable, lecture impossible. Réessayez dans un instant.", "Can't reach the server, can't play. Try again shortly."));
      console.warn("[exam] exam_play_audio hỏng:", e?.message ?? e);
    } finally {
      setDangXin(false);
    }
  };

  /* 15/10 (chủ dự án): khung phát giống TỜ ĐỀ, đen trắng, chữ Roboto Condensed
     của .de-giay; thanh tiến trình chỉ để XEM, không tua được. */
  const [giay, setGiay] = useState(0);
  const [tong, setTong] = useState(0);
  const [dangPhat, setDangPhat] = useState(false);
  const mmss = (x) => `${String(Math.floor(x / 60)).padStart(2, "0")}:${String(Math.floor(x % 60)).padStart(2, "0")}`;
  const nhan = chuaSanSang ? tr("Đang mở bài thi…", "Ouverture de l'examen…", "Opening the exam…")
    : dangXin ? "…" : dangPhat ? tr("Đang phát", "Lecture en cours", "Playing")
    : biKhoa ? tr("Chờ bài đang phát kết thúc", "Attendez la fin de l'écoute en cours", "Wait for the current audio to finish")
    : het ? tr("Đã nghe xong", "Écoute terminée", "Listening finished") : tr("Bấm để nghe", "Lancer l'écoute", "Start listening");

  /* Kiểu NHỎ (tờ đề TCF, 14/11): nút tròn cạnh « Question N », kèm giây đã nghe / tổng. Cùng bộ đếm. */
  if (nho) {
    return (
      <span className="inline-flex items-center gap-2 align-middle">
        <audio ref={ref} src={src} preload="metadata"
          onLoadedMetadata={(e) => setTong(e.currentTarget.duration || 0)}
          onTimeUpdate={(e) => setGiay(e.currentTarget.currentTime)}
          onPlay={() => { setDangPhat(true); datKhoaNghe(questionId); }}
          onEnded={() => { setDangPhat(false); if (khoaNghe.dang === questionId) datKhoaNghe(null); }}
          onPause={() => setDangPhat(false)} />
        <button type="button" onClick={phat} disabled={het || dangXin || chuaSanSang || dangPhat || biKhoa}
          aria-label={nhan} title={nhan}
          className="de-tron grid h-7 w-7 shrink-0 cursor-pointer place-items-center rounded-full border-0 p-0 transition enabled:hover:opacity-85 disabled:cursor-not-allowed disabled:opacity-40">
          {dangPhat ? <Volume2 size={14} /> : <span aria-hidden className="ml-0.5 text-[11px] leading-none">▶</span>}
        </button>
        <span className="text-[11.5px] italic tabular-nums text-[#555]">
          {dangPhat ? `${mmss(giay)} / ${mmss(tong)}` : het ? tr("đã nghe", "écouté", "played") : biKhoa ? tr("chờ bài đang phát", "attendez", "wait") : tr("1 lần nghe", "1 écoute", "1 play")}
        </span>
        {loi && <span className="text-[11.5px] font-semibold text-[#b91c1c]">{loi}</span>}
      </span>
    );
  }

  return (
    <div className={`de-o ${gon ? "p-3" : "mb-6 p-4"}`}>
      {/* KHÔNG dùng `controls` mặc định: nó cho tua lại và phát lại tuỳ ý, tức
          là bỏ qua bộ đếm hoàn toàn. Chỉ một nút, mỗi lần bấm là một lượt. */}
      <audio ref={ref} src={src} preload="metadata"
        onLoadedMetadata={(e) => setTong(e.currentTarget.duration || 0)}
        onTimeUpdate={(e) => setGiay(e.currentTarget.currentTime)}
        onPlay={() => { setDangPhat(true); datKhoaNghe(questionId); }}
        onEnded={() => { setDangPhat(false); if (khoaNghe.dang === questionId) datKhoaNghe(null); }}
        onPause={() => setDangPhat(false)} />
      <div className="flex items-center gap-4">
        <button type="button" onClick={phat} disabled={het || dangXin || chuaSanSang || dangPhat || biKhoa}
          aria-label={nhan}
          className="de-tron grid h-14 w-14 shrink-0 cursor-pointer place-items-center rounded-none border-0 p-0 transition enabled:hover:opacity-85 disabled:cursor-not-allowed">
          {dangPhat ? <Volume2 size={24} /> : <span aria-hidden className="ml-1 text-2xl leading-none">▶</span>}
        </button>
        <div className="min-w-0 flex-1">
          <div className="flex items-baseline justify-between gap-3">
            <span className="text-[15px] font-bold uppercase tracking-wide">{nhan}</span>
            <span className="text-sm font-bold italic tabular-nums">
              {tong ? `${mmss(giay)} / ${mmss(tong)}` : ""}
            </span>
          </div>
          <div className="mt-2 h-1.5 w-full bg-[#ddd]">
            <div className="h-full bg-[#111] transition-[width] duration-300" style={{ width: tong ? `${Math.min(100, (giay / tong) * 100)}%` : 0 }} />
          </div>
          <p className="de-nhat m-0 mt-1.5 text-xs italic">
            {luot === 1
              ? (conLai === 0 ? tr("Đã phát: không nghe lại được.", "Déjà lancé : pas de seconde lecture.", "Already played: no replay.") : tr("Một lần phát duy nhất, không tạm dừng.", "Une seule lecture, sans pause.", "One play only, no pausing."))
              : conLai === null ? tr("2 lượt nghe", "2 écoutes", "2 plays") : tr(`Còn ${conLai} lượt`, `${conLai} écoute(s) restante(s)`, `${conLai} play(s) left`)}
          </p>
        </div>
      </div>
      {luot === 1 && !gon && (
        <p className="de-nhat m-0 mt-3 border-0 border-t border-solid border-[#ccc] pt-2 text-xs leading-relaxed">
          {tr("Như phòng thi thật: file gồm thời gian đọc câu hỏi, lượt nghe 1, khoảng nghỉ, lượt nghe 2 và thời gian hoàn thành câu trả lời. Bấm phát một lần rồi để chạy hết, không tạm dừng được.", "Comme à l'examen : l'enregistrement contient le temps de lecture des questions, la 1re écoute, une pause, la 2e écoute et le temps pour compléter. Lancez-le une fois et laissez-le jusqu'au bout, sans pause.", "Like the real exam: the recording includes question-reading time, 1st listening, a pause, 2nd listening and time to finish. Play it once and let it run, no pausing.")}
        </p>
      )}
      {biKhoa && !het && (
        <p className="m-0 mt-2 text-xs font-semibold text-[#b45309]">
          {tr("Một bài nghe khác đang phát. Hãy nghe hết bài đó rồi mới bắt đầu bài này, để hai tiếng không chồng lên nhau.", "Un autre enregistrement est en cours. Écoutez-le jusqu'au bout avant de lancer celui-ci.", "Another recording is playing. Let it finish before starting this one.")}
        </p>
      )}
      {loi && <p className="m-0 mt-2 text-xs font-semibold text-[#b91c1c]">{loi}</p>}
    </div>
  );
}

/* ─────────────────────── Một phần thi ─────────────────────── */

/* Xuất tên để `preview.html` dựng được ĐÚNG component này với dữ liệu thật.
   Màn thi nằm sau đăng nhập và sau một lượt thi đang mở, nên không có đường nào
   khác để nhìn thấy nó — mà đúng ở đây thì mới có ảnh đề bài và consigne.

   22/12 (Phần 3, theo chủ dự án): thanh trên gọn (thoát, đồng hồ đổi màu, âm lượng, bút nhiều
   màu, đổi bố cục, « Aa »), chia đôi màn hình cho Đọc và Viết, bản đồ câu cố định ở đáy có cờ
   « Xem lại », hộp nộp phần liệt kê câu chưa làm và câu đánh dấu. Công cụ ở congCuThi.jsx. */
export function PhanThi({ section, attemptId, attemptTheoBai = {}, answers, setAnswers, onDone, onBlur, onDoiBai, examId, onThoat, xemThu = false, khongGio = false, khongMic = false, tenDe = "", cheDo = "thuong", liemChinh = null, apiGiamKhao, luuTep, khoLuot }) {
  /* Phần nói: đồng hồ = thời gian thi + thời gian chuẩn bị (13/10, bocTham). */
  const phutChuanBi = section.code === "PO" ? Number((section.exercises ?? [section.exercise])[0]?.bocTham?.chuanBi) || 0 : 0;
  const tongPhut = section.minutes + phutChuanBi;
  const [conLai, setConLai] = useState(tongPhut * 60);
  /* Phần Nói có đề bốc thăm (25/12): bộ điều phối giữ đồng hồ TỪNG CHẶNG, không có đồng hồ chung.
     `gioNoi` = { giay, nhan } của chặng đang chạy, hiện ở thanh trên. */
  const phongNoi = section.code === "PO" && !!(section.exercises ?? [section.exercise])[0]?.bocTham;
  const [gioNoi, setGioNoi] = useState({ giay: null, nhan: "" });
  const nopNoiRef = useRef(null);
  const doneRef = useRef(false);

  /* ══ NHIỀU BÀI TRONG MỘT PHẦN ══
   *
   * Từ migration 044, một kỹ năng chứa được nhiều bài. Nhưng phần thi vẫn là
   * MỘT khối có MỘT đồng hồ — đúng như DELF: CO là 25 phút cho cả ba bài, không
   * phải 25 phút mỗi bài.
   *
   * Nên `baiIdx` chỉ đổi thứ ĐANG HIỆN, không chạm vào đồng hồ và không nộp gì.
   * Câu trả lời nằm ở `answers` của cả buổi thi (state ở component cha), khoá
   * theo `question.id` — nên chuyển qua lại giữa các bài không mất gì, kể cả
   * khi bài kia đã bị gỡ khỏi DOM.
   *
   * Chỉ cho đi lại trong CÙNG một kỹ năng. Nhảy giữa CO và CE thì đồng hồ từng
   * phần mất nghĩa, và bài thi thử không còn dựng lại được kỳ thi thật. */
  const [baiIdx, setBaiIdx] = useState(0);
  const dsBai = section.exercises ?? (section.exercise ? [section.exercise] : []);
  const ex = dsBai[Math.min(baiIdx, dsBai.length - 1)];
  const laPO = section.code === "PO";
  /* Câu chưa làm theo từng bài (08/10, theo chủ dự án): hiện trên thanh chuyển
     bài và cảnh báo trước khi nộp phần. Phần nói (PO) không có câu để đếm. */
  const thieuTheoBai = dsBai.map((b) => (b.questions ?? [])
    .map((q, i) => (daLamCau(q, answers) ? null : i + 1)).filter(Boolean));
  /* Mọi câu của phần, theo thứ tự bài rồi thứ tự câu: cho bản đồ câu, nút ← →, hộp nộp. */
  const dsCau = laPO ? [] : dsBai.flatMap((b, j) => (b.questions ?? []).map((q, i) => ({ j, i, q })));

  /* Cờ « Xem lại » (22/12): nhớ trong phiên theo đề + phần, tải lại trang không mất. */
  const khoaCo = `mcf-co-cau:${examId}:${section.code}`;
  const [co, setCo] = useState(() => { try { return new Set(JSON.parse(sessionStorage.getItem(khoaCo) || "[]")); } catch { return new Set(); } });
  const doiCo = (id) => setCo((s) => {
    const m = new Set(s);
    if (m.has(id)) m.delete(id); else m.add(id);
    try { sessionStorage.setItem(khoaCo, JSON.stringify([...m])); } catch { /* bộ nhớ bị chặn */ }
    return m;
  });

  const [hoiNop, setHoiNop] = useState(false);
  const nopNgay = async (tuDong = false) => {
    if (doneRef.current) return;
    doneRef.current = true;
    phat("nop");
    setHoiNop(false);
    setDangNop(true);
    /* Phòng thi Nói: đợi bản ghi lên kho xong rồi mới nộp, nếu không máy chấm không thấy bài. */
    if (nopNoiRef.current) await nopNoiRef.current();
    onDone(tuDong === true);
  };

  /* Đổi bài thì báo lên cha để nó mở `attempt` cho bài mới — bộ đếm lượt nghe
     audio gắn vào từng bài, không gắn vào cả phần. */
  useEffect(() => { onDoiBai?.(ex?.id); }, [ex?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  /* Âm thanh (09/10): vào phần thi, đổi bài, còn 5 phút, còn 1 phút, hết giờ.
     Chỉ vài tiếng ngắn, nhỏ: phòng thi thật cũng chỉ có lời nhắc giờ. */
  const daBao = useRef({});
  useEffect(() => { phat("tiep"); daBao.current = {}; }, [section.code]);
  const lanDoiBai = useRef(0);
  useEffect(() => { if (lanDoiBai.current++) phat("bam"); }, [baiIdx]);
  useEffect(() => {
    if (khongGio || phongNoi) return;
    const b = daBao.current;
    if (section.minutes * 60 > 300 && conLai <= 300 && conLai > 60 && !b.n5) { b.n5 = 1; phat("canhBao"); }
    if (conLai <= 60 && conLai > 0 && !b.n1) { b.n1 = 1; phat("sapHet"); }
    if (conLai <= 0 && !b.het) { b.het = 1; phat("hetGio"); }
  }, [conLai, section.minutes]);
  /* Chỉ để đổi CHỮ trên nút. Việc chặn do `doneRef` lo: ref đổi ngay trong cùng
     một nhịp, còn state thì phải đợi render kế — mà hai cú bấm liên tiếp lọt
     vừa đúng vào khe đó. */
  const [dangNop, setDangNop] = useState(false);
  /* Chặn dán vào bài viết (14/10): báo lý do ngay cạnh ô. */
  const [canhDan, setCanhDan] = useState(false);

  /* Đồng hồ neo vào MỐC THỜI GIAN THẬT, không cộng dồn từng giây.
     setInterval bị trình duyệt giảm nhịp ở tab nền, nên đếm ngược bằng cách
     trừ dần sẽ chạy chậm lại — học sinh chuyển tab là được thêm giờ. */
  useEffect(() => {
    /* 21/12: thi lẻ « Không giới hạn giờ » (sảnh): không đếm, không tự nộp. */
    if (khongGio || phongNoi) return undefined;
    const het = Date.now() + tongPhut * 60 * 1000;
    const id = setInterval(() => {
      const s = Math.ceil((het - Date.now()) / 1000);
      setConLai(s);
      if (s <= 0 && !doneRef.current) { doneRef.current = true; clearInterval(id); onDone(true); }
    }, 250);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [section.code]);

  /* Rời tab: ghi nhận, KHÔNG chặn. Đây là tự học, không phải phòng thi có
     giám thị — chặn thì chỉ tạo cảm giác bị canh chừng mà không ngăn được gì. */
  useEffect(() => {
    const f = () => { if (document.hidden) onBlur(); };
    document.addEventListener("visibilitychange", f);
    return () => document.removeEventListener("visibilitychange", f);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ── Công cụ phòng thi (22/12) ── */
  const [cfg, setCfg] = useTuyChinhThi();
  const [but, setBut] = useState(null);
  const manRong = useManRong(1024);
  const coBoCuc = (section.code === "CE" || section.code === "PE") && manRong;
  /* Chia đôi chỉ khi bên trái có thứ để đọc: Đọc cần văn bản hoặc ảnh tài liệu; Viết cần câu viết. */
  const coNguLieu = section.code === "PE" ? (ex?.questions ?? []).some((q) => q.type === "open") : !!(ex?.readingText || ex?.imageUrl);
  const chia = coBoCuc && cfg.boCuc === "chia" && coNguLieu;
  const [chiaTam, setChiaTam] = useState(null);
  const khungRef = useRef(null);
  const banRef = useRef(null);
  const zoom = { zoom: cfg.co / CO_GOC };
  const phong = useMemo(() => ({ but, setBut, amLuong: cfg.amLuong }), [but, cfg.amLuong]);

  /* Phím tắt bút (1 2 3 4 U X) khi đang bôi đen chữ trong một vùng tô được. Không bắt khi đang gõ. */
  useEffect(() => {
    if (laPO && !phongNoi) return undefined;
    const MAP = { 1: "vang", 2: "xanh", 3: "hong", 4: "la", u: "gach", x: "xoa" };
    const f = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.target?.closest?.("input, textarea, select, [contenteditable='true']")) return;
      const k = MAP[String(e.key).toLowerCase()];
      if (!k) return;
      const sel = window.getSelection();
      if (!sel || sel.isCollapsed) return;
      for (const v of VUNG_TO) {
        if (v.goc.current?.contains(sel.anchorNode)) { if (v.apDung(k)) e.preventDefault(); return; }
      }
    };
    document.addEventListener("keydown", f);
    return () => document.removeEventListener("keydown", f);
  }, [laPO, phongNoi]);

  /* ── Câu đang xem + nhảy tới câu ── */
  const [dangXem, setDangXem] = useState(null);
  const khoaXem = useRef(false);
  const [cuonToi, setCuonToi] = useState(null);
  useEffect(() => {
    const goc = banRef.current;
    if (!goc || laPO || typeof IntersectionObserver === "undefined") return undefined;
    const thay = new Map();
    const io = new IntersectionObserver((ds) => {
      ds.forEach((d) => thay.set(d.target.getAttribute("data-cau-id"), d.isIntersecting));
      if (khoaXem.current) return;
      const dau = [...goc.querySelectorAll("[data-cau-id]")].find((el) => thay.get(el.getAttribute("data-cau-id")));
      if (dau) setDangXem(dau.getAttribute("data-cau-id"));
    }, { rootMargin: "-12% 0px -40% 0px" });
    goc.querySelectorAll("[data-cau-id]").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [baiIdx, chia, laPO]);
  useEffect(() => {
    if (!cuonToi) return undefined;
    const id = requestAnimationFrame(() => {
      const el = banRef.current?.querySelector(`[data-cau-id="${CSS.escape(cuonToi)}"]`);
      if (el) {
        const giam = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
        el.scrollIntoView({ behavior: giam ? "auto" : "smooth", block: "center" });
        el.classList.remove("mcf-cau-toi"); void el.offsetWidth; el.classList.add("mcf-cau-toi");
      }
      setCuonToi(null);
    });
    return () => cancelAnimationFrame(id);
  }, [cuonToi, baiIdx]);
  const denCau = (j, qid) => {
    khoaXem.current = true;
    setTimeout(() => { khoaXem.current = false; }, 900);
    setDangXem(qid);
    if (j !== baiIdx) setBaiIdx(j);
    setCuonToi(qid);
  };
  const doiBai = (j) => { setBaiIdx(j); if (!chia) cuonLenDau(); };
  const viTri = dsCau.findIndex((x) => x.q.id === dangXem);
  const buocCau = (d) => {
    if (laPO) { const j = Math.max(0, Math.min(dsBai.length - 1, baiIdx + d)); if (j !== baiIdx) doiBai(j); return; }
    if (!dsCau.length) return;
    const goc = viTri >= 0 ? viTri : Math.max(0, dsCau.findIndex((x) => x.j === baiIdx));
    const k = Math.max(0, Math.min(dsCau.length - 1, goc + d));
    denCau(dsCau[k].j, dsCau[k].q.id);
  };

  const dsChua = dsCau.filter((x) => !daLamCau(x.q, answers));
  const dsCo = dsCau.filter((x) => co.has(x.q.id));
  const bamNop = () => {
    if (doneRef.current) return;
    /* Phòng thi Nói: bấm nộp khi chưa tới chặng cuối là bỏ các phần còn lại, nên hỏi trước. */
    if (phongNoi ? gioNoi.loai !== "xong" : !laPO && (dsChua.length || dsCo.length)) setHoiNop(true); else nopNgay();
  };

  const dat = (qid, v) => setAnswers((p) => ({ ...p, [qid]: v }));

  /* ══ GIAO DIỆN « TỜ ĐỀ » (11/10) ══
   * Dựng theo tờ đề DELF thật (France Éducation international): dải xám
   * « DOCUMENT RÉSERVÉ AU CANDIDAT », ô số phần đen + tiêu đề lớn, « ▶ EXERCICE »,
   * câu đánh số trong chấm tròn đen, phương án « A ☐ », điểm in nghiêng bên
   * phải, dòng chấm để viết, chân trang « DELF B2 tout public · Page x sur y ».
   * Màu cố định trắng/đen như giấy (xem .de-giay trong base.css). */
  const SO_PHAN = { CO: 1, CE: 2, PE: 3, PO: 4 };
  const TEN_PHAN = { CO: "Compréhension de l'oral", CE: "Compréhension des écrits", PE: "Production écrite", PO: "Production orale" };
  const capDe = tenKyThi(ex?.level);
  /* TCF: nhãn điểm từng câu theo thang 3/9/15/21/26/33 (đề ít câu hơn 39 thì trải theo tỉ lệ, như diemUocLuongTCF). */
  const laTcfDe = LA_TCF(ex?.level);
  /* TCF (09–10/11): đánh số và gọi tên bài theo cấu trúc của chính đề (TCF tout public có 5 bài,
     thêm « Maîtrise des structures »), không theo bốn phần DELF. */
  if (LA_TCF(ex?.level)) {
    const ct = EXAM_STRUCTURE[ex.level] ?? [];
    ct.forEach((p, i) => { SO_PHAN[p.code] = i + 1; TEN_PHAN[p.code] = p.label; });
  }
  const diemPhan = section.points || EXAM_STRUCTURE[ex?.level]?.find((p) => p.code === section.code)?.points || 25;
  const O = ({ chon }) => (
    <span aria-hidden className="de-o inline-grid h-[18px] w-[18px] shrink-0 place-items-center text-[15px] font-bold leading-none">{chon ? "✕" : ""}</span>
  );

  /* Nút cờ « ⚑ Xem lại » ở đầu mỗi câu. Màu cam cố định như mực trên giấy (tờ đề không đi theo token). */
  const nutCo = (q, gon = false) => (
    <button type="button" onClick={() => doiCo(q.id)} aria-pressed={co.has(q.id)}
      title={tr("Đánh dấu câu này để xem lại trước khi nộp", "Marquer pour revoir avant de rendre", "Flag to review before submitting")}
      aria-label={tr("Đánh dấu xem lại", "Marquer à revoir", "Flag for review")}
      className={`inline-flex h-6 shrink-0 cursor-pointer items-center gap-1 rounded-full border border-solid px-2 text-[11px] font-bold leading-none transition ${co.has(q.id) ? "border-[#c2410c] bg-[#c2410c] text-white" : "border-[#bbb] bg-white text-[#555] hover:border-[#c2410c] hover:text-[#c2410c]"}`}>
      <span aria-hidden>⚑</span>{!gon && <span className="hidden sm:inline">{tr("Xem lại", "À revoir", "Review")}</span>}
    </button>
  );

  /* 14/11 (chủ dự án): tờ đề TCF trình bày như bản PDF luyện thi TCF, KHÁC tờ đề DELF. Mỗi câu là một
     hàng kẻ khung: ô trái « Question N : (Xpt) » + tài liệu (chữ, hình) + nút nghe NHỎ của câu; ô phải
     câu hỏi + bốn lựa chọn xếp dọc. Câu mà lựa chọn chỉ nghe (tả tranh, lời đáp) là một hàng duy nhất,
     A B C D xếp ngang. Gọi như HÀM, không dựng thành component: component định nghĩa trong render là
     component mới mỗi lần dựng lại, bộ phát audio bên trong sẽ bị gỡ và mất trạng thái đang phát. */
  const cauTCF = (q, i) => {
    const diem = diemCauTCF(Math.floor((i * SO_CAU_TCF) / (ex.questions.length || 1)));
    const chiNghe = (q.options ?? []).every((o) => !String(o).trim());
    const nutNghe = q.audio && (
      <AudioGioiHan src={q.audio} attemptId={attemptTheoBai[ex.id] ?? attemptId} questionId={q.id} luot={1} xemThu={xemThu} nho />
    );
    const dau = (
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <span className="font-bold">Question {i + 1} :</span><span>({diem}pt)</span>
        {nutNghe}
        <span className="ml-auto">{nutCo(q, true)}</span>
      </div>
    );
    const luaChon = (ngang) => (
      <div className={ngang ? "mt-3 grid grid-cols-2 gap-1 sm:grid-cols-4" : "mt-2 grid gap-0.5"}>
        {(q.options ?? []).map((o, j) => (
          <button key={j} type="button" onClick={() => dat(q.id, j)} aria-pressed={answers[q.id] === j}
            aria-label={ngang ? `${String.fromCharCode(65 + j)}` : undefined}
            className={`flex cursor-pointer items-start gap-2 rounded border-0 px-1.5 py-1 text-left text-[14.5px] text-[#111] ${answers[q.id] === j ? "bg-[#eef3ff]" : "bg-transparent hover:bg-[#f4f4f4]"}`}>
            <O chon={answers[q.id] === j} /><strong className="shrink-0">{String.fromCharCode(65 + j)}.</strong>{!ngang && <span>{o}</span>}
          </button>
        ))}
      </div>
    );
    if (chiNghe) {
      return (
        <li className="border-0 border-b border-solid border-[#111] px-3 py-3" data-cau-id={q.id}>
          {dau}
          {q.anh && <img src={q.anh} alt={tr("Hình của câu hỏi", "Image de la question", "Question picture")} loading="lazy" className="mx-auto mt-2 block h-auto max-h-56 max-w-full object-contain" />}
          <p className="m-0 mt-2 whitespace-pre-line">{q.prompt}</p>
          {luaChon(true)}
        </li>
      );
    }
    return (
      <li className="grid border-0 border-b border-solid border-[#111] sm:grid-cols-2" data-cau-id={q.id}>
        <div className="min-w-0 border-0 border-solid border-[#111] px-3 py-3 sm:border-r">
          {dau}
          {q.anh && <img src={q.anh} alt={tr("Hình của câu hỏi", "Image de la question", "Question picture")} loading="lazy" className="mx-auto mt-2 block h-auto max-h-56 max-w-full object-contain" />}
          {q.doc
            ? <TaiLieuCau html={q.doc} className="mt-2 [&_p]:m-0 [&_p+p]:mt-1.5" />
            : <p className="m-0 mt-2 whitespace-pre-line">{q.prompt}</p>}
        </div>
        <div className="min-w-0 px-3 py-3">
          {q.doc && <p className="m-0 whitespace-pre-line font-semibold">{q.prompt}</p>}
          {luaChon(false)}
        </div>
      </li>
    );
  };

  /* ── Một câu DELF, tách hai nửa để chia đôi màn hình ──
     `phanDe`: tài liệu riêng của câu + lời câu hỏi; `phanTra`: chỗ trả lời. Câu thường dựng cả hai
     liền nhau; Viết chia đôi thì đề sang trái, ô viết sang phải. */
  const soTron = (q, i) => (q.type !== "tableau"
    ? <span className="de-tron mt-0.5 grid h-[22px] w-[22px] shrink-0 place-items-center rounded-full text-[12px] font-bold">{i + 1}</span>
    : null);
  const phanDe = (q, i, coNut) => (
    <>
      {/* TCF (14/11, lô 44): MỖI câu có ngữ liệu riêng như đề trên máy. `q.audio` = đoạn nghe của
          câu, phát MỘT lần (exam_play_audio nhận ra câu có audio); `q.anh` = hình của câu nghe tả
          tranh; `q.doc` = tài liệu đọc ngắn của câu (HTML do máy dựng soạn, cùng mức tin cậy với
          readingText). */}
      {q.audio && (
        <div className="mb-3">
          <AudioGioiHan src={q.audio} attemptId={attemptTheoBai[ex.id] ?? attemptId} questionId={q.id} luot={1} xemThu={xemThu} gon />
        </div>
      )}
      {q.anh && (
        <figure className="m-0 mb-3">
          <img src={q.anh} alt={tr("Hình của câu hỏi", "Image de la question", "Question picture")} loading="lazy"
            className="mx-auto block h-auto max-h-64 max-w-full border border-solid border-[#111] bg-white object-contain p-2" />
        </figure>
      )}
      {q.doc && (
        <TaiLieuCau html={q.doc} className="de-van mb-3 p-4 text-[15px] leading-[1.45] [&_p]:m-0 [&_p+p]:mt-2" />
      )}
      {/* 17/11 (bản mẫu đề B1): phần Viết trả lời một thư / bài diễn đàn thì in nó trong khung thư. */}
      {q.type === "open" && q.thu?.noiDung && (
        <>
          {q.thu.gioiThieu && <p className="m-0 font-bold">{q.thu.gioiThieu}</p>}
          <ThuDen thu={q.thu} />
        </>
      )}
      <div className="flex items-start gap-3">
        <div className={`m-0 min-w-0 flex-1 whitespace-pre-line ${q.type === "open" && q.thu?.noiDung ? "font-bold" : ""}`}>{choTrong(q.type === "vf" ? q.prompt.replace(/\s*Cochez la bonne réponse.*$/s, "") : q.type === "open" && chuSoTu(q, ex.consigne) ? boSoTuCuoi(q.prompt) : q.prompt)}</div>
        {q.type !== "open" && q.type !== "tableau" && <span className="shrink-0 pt-0.5 text-[11.5px] italic">{laTcfDe ? `${diemCauTCF(Math.floor((i * SO_CAU_TCF) / (ex.questions.length || 1)))} pt` : chuDiem(diemCauHien(q))}</span>}
        {coNut && nutCo(q)}
      </div>
    </>
  );
  const phanTra = (q) => (
    <>
      {/* KHÔNG có tô màu đúng/sai ở đây — cố ý. Xem chú thích đầu file. */}
      {q.type === "qcm" && (
        <div className="mt-2 grid gap-1">
          {(q.options ?? []).map((o, j) => (
            <button key={j} type="button" onClick={() => dat(q.id, j)} aria-pressed={answers[q.id] === j}
              className={`flex w-full cursor-pointer items-center gap-2.5 rounded border-0 px-1.5 py-1 text-left text-[15.5px] text-[#111] ${answers[q.id] === j ? "bg-[#eef3ff]" : "bg-transparent hover:bg-[#f4f4f4]"}`}>
              <strong className="w-3">{String.fromCharCode(65 + j)}</strong><O chon={answers[q.id] === j} /><AnhLuaChon q={q} j={j} /><span>{o}</span>
            </button>
          ))}
        </div>
      )}

      {(q.type === "fill" || q.type === "conj") && (
        <input lang="fr" value={answers[q.id] ?? ""} onChange={(e) => dat(q.id, e.target.value)}
          aria-label={tr("Câu trả lời", "Réponse", "Answer")}
          className="de-cham mt-3 w-full px-1 py-1.5 text-[15.5px]" />
      )}

      {q.type === "vf" && (
        <>
          <p className="m-0 mt-1 text-[12px] italic text-[#444]">{["B2", "C1"].includes(ex.level) ? "Cochez (X) la bonne réponse et recopiez la phrase ou la partie de texte qui justifie votre réponse." : "Cochez (X) la bonne réponse."}</p>
          <div className="mt-2 flex flex-wrap justify-end gap-5">
            {/* B2/C1 (đề DELF thật) chỉ có Vrai/Faux + chép câu chứng minh. */}
            {(["B2", "C1"].includes(ex.level) ? ["Vrai", "Faux"] : ["Vrai", "Faux", "On ne sait pas"]).map((o, j) => (
              <button key={j} type="button" aria-pressed={answers[q.id]?.choice === j}
                onClick={() => dat(q.id, { ...(answers[q.id] ?? {}), choice: j })}
                className="flex cursor-pointer items-center gap-1.5 border-0 bg-transparent p-0 text-[15.5px] text-[#111]">
                <O chon={answers[q.id]?.choice === j} /> {o}
              </button>
            ))}
          </div>
          <label className="mt-3 flex items-end gap-2">
            <span className="shrink-0">Justification :</span>
            <textarea lang="fr" rows={2} value={answers[q.id]?.just ?? ""}
              onChange={(e) => dat(q.id, { ...(answers[q.id] ?? {}), just: e.target.value })}
              className="de-cham min-h-[52px] w-full resize-y px-1 text-[15px] leading-[26px]" />
          </label>
        </>
      )}

      {/* Câu trả lời ngắn (lô 43, C1 Đọc): vài dòng kẻ, AI chấm ở `grade` theo đáp án mẫu.
          Được dán (trích lại câu trong bài là hợp lệ), khác ô bài viết dài. */}
      {q.type === "court" && (
        <textarea lang="fr" rows={3} maxLength={800} value={answers[q.id] ?? ""}
          onChange={(e) => dat(q.id, e.target.value)}
          aria-label={tr("Câu trả lời", "Réponse", "Answer")}
          className="de-dong-ke mt-3 block w-full resize-y text-[15.5px]" />
      )}

      {q.type === "open" && (
        <>
          {/* Ô « 160 mots minimum » giữa trang rồi các dòng chấm để viết, như tờ đề in. */}
          <OSoTu chu={chuSoTu(q, ex.consigne)} />
          <textarea lang="fr" rows={chia ? 18 : 14} value={answers[q.id] ?? ""}
            onChange={(e) => dat(q.id, e.target.value)} {...chanDan(() => setCanhDan(true))}
            aria-label={tr("Bài viết của bạn", "Votre texte", "Your text")}
            className="de-dong-cham mt-2 block w-full resize-y text-[15.5px]" />
          {canhDan && <p className="m-0 mt-2 text-[13px] font-bold text-[#c00]">{tr("Không được dán chữ vào bài viết: hãy tự gõ câu trả lời.", "Coller du texte est interdit : rédigez vous-même votre réponse.", "Pasting is not allowed: type your answer yourself.")}</p>}
          <div className="mt-2 text-right text-[14px]">
            Nombre de mots : <strong className="tabular-nums">{String(answers[q.id] ?? "").trim().split(/\s+/).filter(Boolean).length}</strong>
          </div>
        </>
      )}

      {/* Ghép cặp + phiếu: dùng chung component, KHÔNG truyền correction. */}
      {q.type === "apparier" && (
        <div className="mt-3"><GhepCap q={q} value={answers[q.id] ?? {}} onChange={(v) => dat(q.id, v)} /></div>
      )}
      {q.type === "formulaire" && (
        <div className="mt-3"><DienPhieu q={q} value={answers[q.id] ?? {}} onChange={(v) => dat(q.id, v)} /></div>
      )}

      {/* 17/11 (bản mẫu đề B1 format mới): mỗi tài liệu một khung, bên phải bảng nhỏ OUI / NON đánh số
          liên tục. Chung lược đồ cũ (colonnes = tài liệu, criteres = tiêu chí), xem ToDe.jsx. */}
      {q.type === "tableau" && (
        <BangOuiNon colonnes={q.colonnes ?? []} criteres={q.criteres ?? []} value={answers[q.id] ?? {}} onChange={(v) => dat(q.id, v)} />
      )}
    </>
  );
  const tieuDeNhom = (q, i) => (q.nhom && q.nhom !== ex.questions[i - 1]?.nhom
    /* 15/10: tiêu đề nhóm câu (« DOCUMENT 1 »…) như tờ đề DELF B2, đọc từ q.nhom. */
    ? <li className={`text-[22px] font-extrabold uppercase leading-none tracking-wide text-[#111] ${i ? "pt-3" : ""}`}>{q.nhom}</li>
    : null);
  const lopDs = `m-0 list-none p-0 leading-snug text-[#111] ${laTcfDe ? "border border-b-0 border-solid border-[#111] font-sans text-[14.5px]" : "space-y-7 text-[15.5px]"}`;
  const dsCauDu = () => (
    <ol className={lopDs}>
      {ex.questions.map((q, i) => (
        <React.Fragment key={q.id}>
          {tieuDeNhom(q, i)}
          {laTcfDe && q.type === "qcm" ? cauTCF(q, i) : (
            <li className="flex gap-3" data-cau-id={q.id}>
              {/* Bảng OUI/NON tự đánh số 1 đến 16 từng tiêu chí, không cần số câu ngoài. */}
              {soTron(q, i)}
              <div className="min-w-0 flex-1">
                {phanDe(q, i, true)}
                {phanTra(q)}
              </div>
            </li>
          )}
        </React.Fragment>
      ))}
    </ol>
  );

  /* Đầu tờ đề: ô số phần + tên phần (bài đầu), « ▶ EXERCICE n » + điểm, consigne (tô được). */
  const dauBai = () => (
    <>
      {baiIdx === 0 && !laTcfDe && (
        <div className="mb-7 flex items-center gap-4">
          <span className="de-so-phan grid h-14 w-14 shrink-0 place-items-center text-[34px] font-bold">{SO_PHAN[section.code]}</span>
          <h1 className="m-0 flex-1 text-[30px] font-extrabold leading-tight text-[#111] sm:text-[38px]">{TEN_PHAN[section.code] ?? section.label}</h1>
          {!laPO && <span className="shrink-0 text-sm font-bold italic">{diemPhan} points</span>}
        </div>
      )}
      {!laTcfDe && (dsBai.length > 1 || section.code === "CO" || section.code === "CE") && (
        <div className="mb-1 flex items-start gap-3">
          <span aria-hidden className="mt-1 text-[22px] leading-none">▶</span>
          <h2 className="m-0 flex-1 text-[24px] font-extrabold uppercase leading-none text-[#111]">Exercice {baiIdx + 1}</h2>
          <span className="text-xs font-bold italic">{chuDiem((ex.questions ?? []).filter((q) => q.type !== "open").reduce((n, q) => n + diemCauHien(q), 0))}{(ex.questions ?? []).some((q) => q.type === "tableau") ? " (0,5 point par bonne réponse)" : ""}</span>
        </div>
      )}
      {/* Consigne là HTML do giáo viên soạn (RichTextEditor), cùng mức tin cậy
          với readingText, nên dựng bằng dangerouslySetInnerHTML như Taking.jsx.
          22/12: qua VanBanToSang (chế độ `nhom`) để bút đánh dấu dùng được trên đề. */}
      {ex.consigne && (
        <VanBanToSang key={`cs:${ex.id}`} exId={`cs:${ex.id}`} html={ex.consigne} nhom
          className="mb-5 ml-0 text-[15px] font-bold leading-snug text-[#111] sm:ml-9 [&_em]:font-normal [&_p]:m-0 [&_p+p]:mt-2" />
      )}
    </>
  );
  /* 13/10: MỌI bộ phát của phần này cùng được dựng, chỉ ẩn bài không xem.
     Trước đây đổi bài là gỡ bộ phát bài 1, nên đang nghe bài 1 mà bấm
     sang xem bài 2 thì mất luôn phần nghe (và mất lượt nghe duy nhất).
     Mỗi bộ phát giữ attempt CỦA BÀI ĐÓ (attemptTheoBai). */
  const boPhat = () => dsBai.map((b) => b.audioUrl && (
    <div key={b.id} hidden={b.id !== ex.id} className="mb-6 sm:ml-9">
      <AudioGioiHan src={b.audioUrl} attemptId={attemptTheoBai[b.id] ?? (b.id === ex.id ? attemptId : null)}
        questionId={`ex:${b.id}`} luot={b.ngheKieuThi ? 1 : 2} xemThu={xemThu} />
    </div>
  ));
  /* Ảnh đề bài: với bài đọc hiểu, ảnh thường CHÍNH LÀ ngữ liệu. 13/10 (chủ dự án): phần NGHE
     không hiện ảnh, như đề thật. Ngữ liệu đọc in như trang báo trong đề, KHÔNG khung cuộn
     (khi chia đôi thì cột trái tự cuộn, và một cột thôi hai cột báo cho dễ đọc). */
  const nguLieu = () => (
    <>
      {ex.imageUrl && section.code !== "CO" && (
        <figure className="m-0 mb-6">
          <img src={ex.imageUrl} alt={tr("Tài liệu của bài", "Document de l'exercice", "Exercise document")} loading="lazy"
            className="mx-auto block w-full border border-solid border-[#111] object-contain" />
        </figure>
      )}
      {ex.readingText && (
        <div className="de-van mb-8 p-5 text-[15px] leading-[1.45] sm:p-7">
          {/* 14/10: bút tô sáng trên bài đọc (VanBanToSang). */}
          <VanBanToSang key={ex.id} exId={ex.id} html={ex.readingText}
            className={`${chia ? "" : "de-van-cot"} [&_strong:first-child]:block [&_p:first-child]:text-center [&_p:first-child]:text-[20px] [&_p:first-child]:font-bold [&_p:first-child]:[column-span:all] [&_p:first-child]:mb-4`} />
        </div>
      )}
    </>
  );
  /* ── Đi lại giữa các bài TRONG phần này ──
     Chỉ trong cùng một kỹ năng. Câu trả lời nằm ở `answers` của cả buổi thi, khoá theo
     `question.id`, nên đi qua đi lại không mất gì — kể cả khi bài kia đã rời khỏi DOM. */
  const diLaiBai = () => dsBai.length > 1 && (
    <div className="mt-8 flex items-center gap-2">
      <button type="button" disabled={baiIdx === 0} onClick={() => doiBai(baiIdx - 1)}
        className="h-10 cursor-pointer rounded-none border-[1.5px] border-solid border-[#111] bg-white px-4 text-[13px] font-bold uppercase tracking-wide text-[#111] hover:bg-[#f2f2f2] disabled:invisible">◀ Exercice {baiIdx > 0 ? baiIdx : 1}</button>
      <span className="flex-1 text-center text-[13px] italic text-[#444]">Exercice {baiIdx + 1} sur {dsBai.length}</span>
      <button type="button" disabled={baiIdx === dsBai.length - 1} onClick={() => doiBai(baiIdx + 1)}
        className="h-10 cursor-pointer rounded-none border-[1.5px] border-solid border-[#111] bg-[#111] px-4 text-[13px] font-bold uppercase tracking-wide text-white hover:bg-[#333] disabled:invisible">Exercice {Math.min(baiIdx + 2, dsBai.length)} ▶</button>
    </div>
  );
  const chanTrang = (
    <div className="de-chan-trang mx-5 flex items-center justify-between py-3 text-[12px] sm:mx-14">
      <strong>FRACILE</strong>
      <span><strong>{capDe}</strong> tout public</span>
      <span className="tabular-nums">Page {baiIdx + 1} sur {dsBai.length}</span>
    </div>
  );
  const dauTrang = laTcfDe ? (
    /* TCF (14/11): đầu trang như bản PDF luyện thi « TCF CANADA – COMPRÉHENSION ÉCRITE », không ô số
       phần, không « EXERCICE », không tổng điểm DELF. */
    <div className="px-5 pt-6 sm:px-10">
      <div className="border-0 border-b border-solid border-[#111] pb-2 text-center text-[15px] font-bold uppercase tracking-wide">{capDe} – {TEN_PHAN[section.code] ?? section.label}</div>
      <div className="mt-2 text-right text-[13px] font-bold uppercase">{TEN_PHAN[section.code] ?? section.label} · {(ex.questions ?? []).length} questions</div>
    </div>
  ) : (
    <div className="de-dau-trang px-6 pb-3 pt-6 text-center text-[13px] uppercase sm:pt-8">DOCUMENT RÉSERVÉ AU CANDIDAT – ÉPREUVES COLLECTIVES</div>
  );

  /* Phần nói: ghi âm thay cho câu hỏi. Nhận biết theo MÃ phần, không theo "bài này có câu hỏi hay
     không". 22/12: thi thường thì Esc huỷ lượt ghi đang dở để thu lại (cực căng: Esc thoát toàn
     màn hình, nên không gắn). */
  const escHuy = cheDo !== "cuc_cang";
  const phanNoi = () => (
    /* Có đề bốc thăm thì OralExamStageController lo cả phòng thi (25/12); đây là bài Nói cũ chỉ ghi âm. */
    xemThu ? (
        <p className="m-0 rounded-xl border border-dashed border-line p-4 text-sm text-soft">
          {tr("Chế độ xem thử: đây là chỗ học sinh ghi âm bài nói. Ghi âm được tắt để không lưu bản ghi nào.", "Mode aperçu : l'élève s'enregistre ici. L'enregistrement est désactivé.", "Preview mode: students record here. Recording is disabled.")}
        </p>
      ) : (
        <GhiAmBaiNoi examId={examId} exerciseId={ex.id} escHuy={escHuy}
          gioiHanGiay={Math.max(60, (section.minutes ?? 15) * 60)} />
      )
  );

  /* ── Thanh trên (22/12) ── */
  const chuGio = phongNoi ? (gioNoi.giay == null ? gioNoi.nhan || tr("Không giới hạn", "Illimité", "No limit") : dongHo(gioNoi.giay)) : khongGio ? tr("Không giới hạn", "Illimité", "No limit") : dongHo(Math.max(0, conLai));
  const kieuGio = khongGio || phongNoi ? "border-line bg-surface text-ink"
    : conLai <= 60 ? "border-danger bg-danger-soft text-danger mcf-dong-ho-nhay"
      : conLai <= 300 ? "border-warn bg-warn-soft text-warn" : "border-line bg-surface text-ink";
  const thanhTren = (
    <div className="sticky top-0 z-20 -mx-2 mb-4 grid h-14 grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 border-0 border-b border-solid border-line bg-surface/95 px-3 backdrop-blur sm:-mx-6 sm:gap-3 sm:px-5">
      <div className="flex min-w-0 items-center gap-2.5">
        {onThoat && (
          <button type="button" onClick={onThoat}
            className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-solid border-line bg-surface px-3 font-sans text-xs font-bold text-ink transition hover:border-danger hover:text-danger">
            <LogOut size={14} aria-hidden /> <span className="hidden sm:inline">{tr("Thoát", "Quitter", "Exit")}</span>
          </button>
        )}
        <div className="hidden min-w-0 leading-tight sm:block">
          <div className="truncate text-[13px] font-extrabold text-ink">{tenDe || capDe}</div>
          <div className="truncate text-[11px] font-bold text-soft">{tr("Phần", "Épreuve", "Part")} {SO_PHAN[section.code]} · {TEN_PHAN[section.code] ?? section.label}</div>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <div role="timer" aria-live="off"
          className={`flex items-center gap-1.5 rounded-full border border-solid px-3 py-1.5 font-sans text-base font-extrabold tabular-nums transition-colors ${kieuGio}`}>
          <Clock size={15} aria-hidden /> {chuGio}
        </div>
        {liemChinh}
      </div>
      <div className="flex min-w-0 items-center justify-end gap-1.5">
        {(section.code === "CE" || section.code === "PE" || phongNoi) && <div className="hidden md:block"><ThanhBut but={but} setBut={setBut} /></div>}
        <PopoverAmLuong cfg={cfg} setCfg={setCfg} coBang={section.code === "CO"} />
        {coBoCuc && <NutBoCuc chia={cfg.boCuc === "chia"} onDoi={() => setCfg((p) => ({ boCuc: p.boCuc === "chia" ? "mot" : "chia" }))} />}
        {(!laPO || phongNoi) && <PopoverAa cfg={cfg} setCfg={setCfg} coViet={section.code === "PE"} but={but} setBut={setBut} coBut={section.code === "CE" || section.code === "PE" || phongNoi} />}
      </div>
    </div>
  );

  /* ── Bản đồ câu cố định ở đáy (22/12) ── */
  const banDo = (
    <nav aria-label={tr("Bản đồ câu hỏi", "Plan des questions", "Question map")}
      className="fixed inset-x-0 bottom-0 z-30 flex h-14 items-center justify-between gap-2 border-0 border-t border-solid border-line bg-surface/95 px-4 font-sans backdrop-blur">
      <button type="button" onClick={() => buocCau(-1)} aria-label={tr("Câu trước", "Question précédente", "Previous question")}
        className="grid h-9 w-9 shrink-0 cursor-pointer place-items-center rounded-full border-0 bg-surface2 text-ink transition hover:bg-line"><ChevronLeft size={18} /></button>
      <div className="no-scrollbar flex min-w-0 flex-1 items-center gap-4 overflow-x-auto px-1 py-1">
        {laPO ? dsBai.map((b, j) => (
          <button key={b.id} type="button" onClick={() => doiBai(j)} aria-current={j === baiIdx ? "step" : undefined}
            className={`h-8 shrink-0 cursor-pointer rounded-lg border-0 px-3 text-xs font-extrabold transition ${j === baiIdx ? "bg-primary text-on-primary" : "bg-surface2 text-ink hover:bg-line"}`}>
            {tr(`Bài ${j + 1}`, `Exercice ${j + 1}`, `Task ${j + 1}`)}
          </button>
        )) : dsBai.map((b, j) => (
          <div key={b.id} className="flex shrink-0 items-center gap-1">
            {dsBai.length > 1 && <span className="mr-0.5 text-[10.5px] font-extrabold uppercase tracking-wide text-soft">{tr(`Bài ${j + 1}`, `Ex. ${j + 1}`, `Ex. ${j + 1}`)}</span>}
            {(b.questions ?? []).map((q, i) => {
              const lam = daLamCau(q, answers), dang = q.id === dangXem, coCo = co.has(q.id);
              const nhan = [tr(`Câu ${i + 1}`, `Question ${i + 1}`, `Question ${i + 1}`), lam ? tr("đã trả lời", "répondue", "answered") : tr("chưa trả lời", "sans réponse", "unanswered"), coCo ? tr("đang đánh dấu", "marquée", "flagged") : ""].filter(Boolean).join(", ");
              return (
                <button key={q.id} type="button" onClick={() => denCau(j, q.id)} aria-label={nhan} title={nhan} aria-current={dang ? "true" : undefined}
                  className={`relative grid h-8 min-w-8 shrink-0 cursor-pointer place-items-center rounded-lg px-1 text-xs font-bold tabular-nums transition ${lam ? "border-0 bg-primary text-on-primary" : "border border-solid border-line bg-surface text-soft hover:border-primary/60 hover:text-ink"} ${dang ? "ring-2 ring-primary ring-offset-1 ring-offset-surface" : ""}`}>
                  {i + 1}
                  {coCo && <span aria-hidden className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full border-2 border-solid border-surface bg-warn" />}
                </button>
              );
            })}
          </div>
        ))}
      </div>
      <button type="button" onClick={() => buocCau(1)} aria-label={tr("Câu sau", "Question suivante", "Next question")}
        className="grid h-9 w-9 shrink-0 cursor-pointer place-items-center rounded-full border-0 bg-surface2 text-ink transition hover:bg-line"><ChevronRight size={18} /></button>
      {/* ══ VÌ SAO PHẢI CHẶN BẤM LẦN THỨ HAI ══
       * `onDone` là `xongPhan`, và nó `await gradeRemote(...)` — một vòng gọi mạng — TRƯỚC khi
       * chuyển sang phần kế. Người sốt ruột bấm thêm bốn lần thì `xongPhan` chạy năm lần cho CÙNG
       * một phần (đã gặp: năm thẻ CO giống hệt nhau, tổng 47,5/150 thay vì 9,5/75). `doneRef`
       * chặn cả đồng hồ lẫn ngón tay. */}
      <button type="button" disabled={doneRef.current} onClick={bamNop}
        className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border-0 bg-primary px-4 text-[12.5px] font-extrabold uppercase tracking-wide text-on-primary transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60">
        {dangNop ? tr("Đang nộp…", "Envoi…", "Submitting…") : <><span className="hidden sm:inline">{tr("Nộp phần này", "Rendre cette partie", "Submit this part")}</span><span className="sm:hidden">{tr("Nộp", "Rendre", "Submit")}</span> <Check size={15} aria-hidden /></>}
      </button>
    </nav>
  );

  /* Chuyển bài trong cùng phần: dạng thẻ hồ sơ, đọc được « đã làm x/y ». */
  const theBai = dsBai.length > 1 && (
    <nav aria-label={tr("Bài trong phần thi", "Exercices de la partie", "Exercises in this part")} className={`mx-auto mb-0 flex flex-wrap gap-1 px-2 ${chia ? "" : "max-w-[840px]"}`} style={{ fontFamily: '"Roboto Condensed", sans-serif' }}>
      {dsBai.map((b, j) => {
        const tong = (b.questions ?? []).length;
        const lam = tong - thieuTheoBai[j].length;
        const dang = j === baiIdx;
        return (
          <button key={b.id} type="button" onClick={() => doiBai(j)} aria-current={dang ? "step" : undefined}
            className={`cursor-pointer rounded-t-md border border-b-0 border-solid px-4 py-2 text-left text-sm font-bold ${dang ? "border-[#111] bg-white text-[#111]" : "border-[#aaa] bg-[#ececec] text-[#555] hover:bg-white"}`}>
            EXERCICE {j + 1} <span className="ml-1 font-normal tabular-nums">{tong && !laPO ? `· ${lam}/${tong}` : ""}</span>
          </button>
        );
      })}
    </nav>
  );

  const doRong = chiaTam ?? cfg.chia;
  const deViet = section.code === "PE";

  return (
    <PhongCtx.Provider value={phong}>
    <div ref={banRef} {...thuocTinhBan(cfg)}
      onFocusCapture={(e) => { const c = e.target.closest?.("[data-cau-id]"); if (c) setDangXem(c.getAttribute("data-cau-id")); }}
      className={`de-ban -mx-4 px-2 sm:px-6 ${chia || (phongNoi && manRong) ? "flex h-[100dvh] flex-col overflow-hidden pb-16" : "min-h-screen pb-24"}`}>
      {thanhTren}
      {theBai}

      {/* Giấy nháp (14/10): Nghe, Đọc, Viết. Phần nói có nháp riêng lúc chuẩn bị. */}
      {!laPO && <GiayNhap khoa={`${examId}:${section.code}`} />}

      {phongNoi ? (
        <div className={manRong ? "mcf-scroll flex min-h-0 flex-1 flex-col overflow-y-auto" : ""}>
          <OralExamStageController key={ex.id} ex={ex} cap={ex.level} khoa={`${examId}:${ex.id}`} examId={examId} attemptId={attemptTheoBai[ex.id] ?? attemptId}
            xemThu={xemThu} giamSat={cheDo === "cuc_cang"} khongGio={khongGio} khongMic={khongMic} onGio={setGioNoi} nopRef={nopNoiRef} onHet={() => nopNgay(true)} zoom={zoom}
            doRong={doRong} setDoRong={(v, luu) => { if (luu) { setChiaTam(null); setCfg({ chia: v }); } else setChiaTam(v); }}
            tenDe={tenDe}
            {...(apiGiamKhao ? { api: apiGiamKhao } : {})} {...(luuTep ? { luuTep } : {})} {...(khoLuot ? { khoLuot } : {})} />
        </div>
      ) : chia ? (
        /* ══ CHIA ĐÔI (22/12): trái là văn bản / đề, phải là câu hỏi / khung viết, vách kéo được. ══ */
        <div ref={khungRef} className="flex min-h-0 flex-1">
          <article key={`t:${ex.id}`} className="de-giay mcf-scroll min-w-0 overflow-y-auto" style={{ width: `${doRong}%` }}>
            {dauTrang}
            <div className="px-5 pb-8 pt-6 sm:px-10" style={zoom}>
              {dauBai()}
              {nguLieu()}
              {deViet && (
                <ol className="m-0 list-none space-y-7 p-0 text-[15.5px] leading-snug text-[#111]">
                  {ex.questions.map((q, i) => (
                    <li key={q.id} className="flex gap-3">
                      {soTron(q, i)}
                      <div className="min-w-0 flex-1">{phanDe(q, i, false)}</div>
                    </li>
                  ))}
                </ol>
              )}
            </div>
          </article>
          <VachKeo giaTri={doRong} khungRef={khungRef}
            onDoi={(v, luu) => { if (luu) { setChiaTam(null); setCfg({ chia: v }); } else setChiaTam(v); }} />
          <article key={`p:${ex.id}`} className="de-giay mcf-scroll min-w-0 flex-1 overflow-y-auto">
            <div className="px-5 pb-8 pt-6 sm:px-10" style={zoom}>
              {deViet ? (
                <ol className="m-0 list-none space-y-9 p-0 text-[15.5px] leading-snug text-[#111]">
                  {ex.questions.map((q, i) => (
                    <li key={q.id} className="flex gap-3" data-cau-id={q.id}>
                      {soTron(q, i)}
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-3">
                          <span className="text-[13px] font-bold uppercase tracking-wide">{tr(`Bài làm câu ${i + 1}`, `Réponse à la question ${i + 1}`, `Answer to question ${i + 1}`)}</span>
                          {nutCo(q)}
                        </div>
                        {phanTra(q)}
                      </div>
                    </li>
                  ))}
                </ol>
              ) : (
                <>
                  <p className="m-0 mb-5 text-[15px] font-bold">Répondez aux questions.</p>
                  {dsCauDu()}
                </>
              )}
              {diLaiBai()}
            </div>
            {chanTrang}
          </article>
        </div>
      ) : (
        <article className="de-giay mx-auto max-w-[840px]">
          {dauTrang}
          <div className={laTcfDe ? "px-3 pb-8 pt-4 sm:px-10" : "px-5 pb-8 pt-6 sm:px-14"} style={zoom}>
            {dauBai()}
            {boPhat()}
            {nguLieu()}
            {ex.readingText && !laPO && <p className="m-0 mb-5 text-[15px] font-bold sm:ml-9">Répondez aux questions.</p>}
            {laPO ? phanNoi() : dsCauDu()}
            {diLaiBai()}
          </div>
          {chanTrang}
        </article>
      )}

      {banDo}

      {/* Hộp nộp phần (22/12): đếm đã trả lời / chưa trả lời / đang đánh dấu, liệt kê từng câu dưới
          dạng nút để nhảy tới ngay. Cùng kiểu TỜ ĐỀ như trước (14/11): giấy trắng chữ đen cố định,
          góc vuông, chữ Roboto Condensed, nút đen in hoa. */}
      {hoiNop && (
        <div role="dialog" aria-modal="true" aria-labelledby="mcf-hoi-nop" className="fixed inset-0 z-[300] grid place-items-center bg-black/55 p-4 backdrop-blur-sm"
          onKeyDown={(e) => { if (e.key === "Escape") setHoiNop(false); }}>
          <div className="mcf-rise w-full max-w-lg border-2 border-solid border-[#111] bg-white text-[#111] shadow-2xl" style={{ fontFamily: '"Roboto Condensed", sans-serif' }}>
            <div className="flex items-center gap-2 bg-[#111] px-5 py-2.5 text-white">
              <AlertTriangle size={18} aria-hidden="true" />
              <h2 id="mcf-hoi-nop" className="m-0 text-[15px] font-bold uppercase tracking-wide">{tr("Nộp phần này?", "Rendre cette partie ?", "Submit this part?")}</h2>
            </div>
            <div className="px-5 pb-5 pt-4">
              {phongNoi && <p className="m-0 text-[15px] leading-snug">{tr("Phần thi Nói chưa xong. Nộp bây giờ thì những phần chưa nói sẽ không có điểm.", "L'épreuve orale n'est pas terminée. Si vous rendez maintenant, les parties restantes ne seront pas notées.", "The speaking exam isn't finished. If you submit now, the remaining parts won't be scored.")}</p>}
              <p className={`m-0 text-[15px] leading-snug ${phongNoi ? "hidden" : ""}`}>
                {tr("Đã trả lời", "Répondu", "Answered")} <strong className="tabular-nums">{dsCau.length - dsChua.length}/{dsCau.length}</strong> {tr("câu", "questions", "questions")}
                {" · "}{tr("Chưa trả lời", "Sans réponse", "Unanswered")} <strong className="tabular-nums">{dsChua.length}</strong>
                {" · "}{tr("Đang đánh dấu", "Marquées", "Flagged")} <strong className="tabular-nums">{dsCo.length}</strong>
              </p>
              <p className={`m-0 mt-1 text-[13px] text-[#555] ${phongNoi ? "hidden" : ""}`}>{tr("Nộp rồi thì không quay lại phần này được. Bấm một số câu để đến làm ngay.", "Une fois rendue, vous ne pourrez plus revenir. Cliquez un numéro pour y aller.", "Once submitted you can't come back. Click a number to go there.")}</p>
              {[["chua", dsChua, tr("Chưa trả lời", "Sans réponse", "Unanswered")], ["co", dsCo, tr("Đánh dấu xem lại", "À revoir", "Flagged")]].map(([ma, ds, ten]) => ds.length > 0 && (
                <div key={ma} className="mt-4">
                  <div className="mb-1.5 text-[12px] font-bold uppercase tracking-wide text-[#444]">{ma === "co" ? "⚑ " : ""}{ten}</div>
                  <div className="flex flex-wrap gap-1.5">
                    {ds.map(({ j, i, q }) => (
                      /* Màu pill cố định như giấy: vàng = chưa làm, cam = cờ xem lại. */
                      <button key={q.id} type="button" onClick={() => { setHoiNop(false); denCau(j, q.id); }}
                        className={`h-8 cursor-pointer rounded-full border border-solid px-3 text-[13px] font-bold tabular-nums transition hover:brightness-95 ${ma === "co" ? "border-[#c2410c] bg-[#ffedd5] text-[#9a3412]" : "border-[#ca8a04] bg-[#fef9c3] text-[#713f12]"}`} style={{ fontFamily: "inherit" }}>
                        {dsBai.length > 1 ? `${tr("Bài", "Ex.", "Ex.")} ${j + 1} · ` : ""}{i + 1}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
              <div className="mt-5 flex flex-wrap justify-end gap-2">
                <button type="button" onClick={nopNgay}
                  className="cursor-pointer rounded-none border-2 border-solid border-[#111] bg-white px-5 py-2.5 text-[13px] font-bold uppercase tracking-wide text-[#111] hover:bg-[#f2f2f2]" style={{ fontFamily: "inherit" }}>{tr("Vẫn nộp", "Rendre quand même", "Submit anyway")}</button>
                <button type="button" autoFocus onClick={() => { const k = dsChua[0] ?? dsCo[0]; setHoiNop(false); if (k) denCau(k.j, k.q.id); }}
                  className="cursor-pointer rounded-none border-2 border-solid border-[#111] bg-[#111] px-5 py-2.5 text-[13px] font-bold uppercase tracking-wide text-white hover:opacity-90" style={{ fontFamily: "inherit" }}>{tr("Quay lại làm tiếp", "Reprendre", "Go back")}</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
    </PhongCtx.Provider>
  );
}

/* ─────────────────────────── Kết quả ─────────────────────────── */

/* Báo cáo liêm chính (21/12, Phần 2 22/12; chế độ Thi cực căng, migration 304).
   Luật huy hiệu chép từ `_luot_liem_chinh` (304): CẢ ĐỀ, không bị tự nộp, và 0 sự cố hoặc
   đúng 1 sự cố ngắn dưới 3 giây (lỡ tay bấm Esc rồi quay lại ngay). Sửa luật thì sửa cả hai chỗ. */
export function sachLiemChinh({ roi_tab = 0, thoat_toan_man = 0, tu_nop = 0, su_co_ngan = 0 }, caDe) {
  const n = roi_tab + thoat_toan_man;
  return !!caDe && tu_nop === 0 && (n === 0 || (n === 1 && su_co_ngan === 1));
}
function baoCaoLiemChinh(cheDo, suCo, caDe) {
  return {
    mode: cheDo === "cuc_cang" ? "strict" : "chill",
    tabSwitches: suCo.roi_tab ?? 0,
    fullscreenExits: suCo.thoat_toan_man ?? 0,
    autoSubmits: suCo.tu_nop ?? 0,
    totalAwaySeconds: suCo.giay_roi ?? 0,
    shortIncidents: suCo.su_co_ngan ?? 0,
    caDe,
    isClean: cheDo === "cuc_cang" && sachLiemChinh(suCo, caDe),
  };
}
function giayDoc(g) {
  if (g < 60) return `${g} ${tr("giây", "s", "s")}`;
  return `${Math.floor(g / 60)} ${tr("phút", "min", "min")} ${g % 60} ${tr("giây", "s", "s")}`;
}

function BaoCaoLiemChinh({ bc }) {
  if (!bc) return null;
  const dong = [
    [tr("Rời màn hình thi", "Sorties de l'écran", "Left the exam screen"), bc.tabSwitches],
    [tr("Thoát toàn màn hình", "Sorties du plein écran", "Full-screen exits"), bc.fullscreenExits],
    [tr("Phần bị tự nộp", "Parties rendues d'office", "Auto-submitted parts"), bc.autoSubmits],
  ];
  return (
    <div className="mt-5">
      {bc.isClean && (
        <div className="mcf-rise relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-700 via-primary to-sky-500 p-5 text-center text-white shadow-xl">
          <span aria-hidden className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full bg-white/10" />
          <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-white/15 ring-4 ring-white/30"><ShieldCheck size={32} /></span>
          <p className="m-0 mt-3 text-[11px] font-extrabold uppercase tracking-[0.2em] text-white/80">{tr("Huy hiệu", "Badge", "Badge")}</p>
          <p className="m-0 mt-1 text-xl font-extrabold">{tr("Hoàn thành Liêm chính · Chuẩn Hội đồng thi", "Intégrité validée · Conditions officielles", "Integrity completed · Official exam board")}</p>
          <p className="m-0 mt-1 text-xs text-white/85">{tr("Bạn làm trọn đề trong toàn màn hình, không rời phòng thi. Huy hiệu hiện trên thẻ đề và trong Kết quả thi.", "Sujet complet en plein écran, sans quitter la salle. Le badge apparaît sur la fiche du sujet et dans vos résultats.", "Full exam in full screen without leaving the room. The badge shows on the exam card and in your results.")}</p>
        </div>
      )}
      <div className="mt-3 rounded-3xl border border-solid border-line bg-surface p-4">
        <p className="m-0 flex items-center gap-2 text-sm font-extrabold text-ink"><ShieldCheck size={16} className="text-primary" /> {tr("Báo cáo liêm chính", "Rapport d'intégrité", "Integrity report")}</p>
        <div className="mt-3 grid grid-cols-3 gap-2">
          {dong.map(([t, n]) => (
            <div key={t} className="rounded-2xl bg-surface2 px-3 py-2 text-center">
              <p className="m-0 text-xl font-extrabold tabular-nums text-ink">{n}</p>
              <p className="m-0 text-[11px] font-bold text-soft">{t}</p>
            </div>
          ))}
        </div>
        {bc.totalAwaySeconds > 0 && (
          <p className="m-0 mt-2 text-xs text-soft">{tr("Tổng thời gian ở ngoài phòng thi:", "Temps total hors de la salle :", "Total time outside the exam room:")} <strong className="text-ink">{giayDoc(bc.totalAwaySeconds)}</strong></p>
        )}
        {!bc.isClean && (
          <p className="m-0 mt-2 text-xs text-ink">{!bc.caDe
            ? tr("Huy hiệu Liêm chính dành cho lần làm CẢ ĐỀ ở chế độ này.", "Le badge Intégrité récompense un sujet complet dans ce mode.", "The Integrity badge is for a full exam in this mode.")
            : tr("Mọi sự cố đã được ghi lại. Lần sau giữ nguyên toàn màn hình, không rời tab để nhận Huy hiệu Liêm chính (cho phép một lần lỡ tay dưới 3 giây).", "Chaque incident est noté. Restez en plein écran sans changer d'onglet pour le badge (un incident de moins de 3 s est toléré).", "Every incident is logged. Stay in full screen without switching tabs to earn the badge (one slip under 3 s is allowed).")}</p>
        )}
        <p className="m-0 mt-2 text-[11px] text-soft">{tr("Giám sát chạy ngay trên trình duyệt của bạn: không camera, không ghi màn hình, chỉ đếm số lần và thời gian rời phòng thi.", "Surveillance dans votre navigateur : ni caméra ni capture d'écran, seulement le nombre et la durée des sorties.", "Monitoring runs in your browser: no camera, no screen recording, only how often and how long you left.")}</p>
      </div>
    </div>
  );
}

export function KetQua({ sections, blurCount, onLai, motKyNang = false, baoCao = null, de = "", level = null }) {
  const [xemLai, setXemLai] = useState(false);
  const idsXemLai = sections.flatMap((s) => s.attemptIds ?? []);
  /* Có phần nào KHÔNG lưu được lên máy chủ không.
   *
   * Không gộp vào `verdict`: điểm và "có lưu được không" là hai câu hỏi khác
   * nhau, và trộn chúng thì một buổi thi mất trắng sẽ hiện thành điểm thấp —
   * sai theo hướng nguy hiểm nhất, vì học sinh sẽ đi làm lại bài thay vì đăng
   * nhập lại. */
  const mat = sections.some((s) => s.luuDuoc === false);

  /* Thi lẻ một kỹ năng (21/12): không kết luận đạt/trượt cả kỳ thi từ một phần. */
  const v0 = verdict(sections);
  const v = motKyNang ? { ...v0, passed: null } : v0;
  useEffect(() => { phat(mat ? "sai" : v.passed === true ? "thang" : v.passed === false ? "thua" : "nop"); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="relative mx-auto max-w-3xl px-4 py-8">
      {v.passed === true && !mat && <PhaoGiayLon />}
      <div className="mb-4 flex items-center justify-between gap-3">
        <h1 className="m-0 text-2xl font-extrabold text-ink">{tr("Kết quả thi thử", "Résultat de l'examen blanc", "Mock exam result")}</h1>
        <NutTieng />
      </div>

      <BangKetLuan diem={v.total} toiDa={v.maxScored} passed={v.passed}
        tieuDe={tr("Tổng điểm", "Note totale", "Total score")}
        phu={v.passed === true ? tr("C'est super ! Bạn đã vượt cả hai ngưỡng của DELF.", "C'est super ! Les deux seuils du DELF sont franchis.", "C'est super! You cleared both DELF thresholds.")
          : v.passed === false ? tr("Allez, courage ! Xem phần nào kéo điểm xuống rồi luyện tiếp nhé.", "Allez, courage ! Repère la partie qui pèse et entraîne-toi.", "Allez, courage! Find the weak part and keep practising.")
            : motKyNang ? tr("Thi lẻ: đây là điểm riêng phần này, chưa kết luận đạt hay trượt cả kỳ thi.", "Épreuve isolée : note de cette partie seulement, sans verdict global.", "Single skill: this part's score only, no overall pass/fail.")
            : null}>
        {/* Chưa chấm hết thì KHÔNG đoán. */}
        {v.passed === null && v.pending.length > 0 && (
          <p className="m-0 mt-2 rounded-xl bg-white/20 px-3 py-2 text-xs font-semibold">
            {tr("Còn", "Encore", "There are")} {v.pending.map((p) => p.code).join(", ")} {tr("chưa có điểm. AI sẽ chấm bài viết; phần nói bạn tự chấm (có AI gợi ý) ở « Kết quả thi ».", "n'a pas de note. L'écrit est corrigé par l'IA ; l'oral s'auto-évalue dans « Mes résultats ».", "has no score yet. Writing is AI-graded; you self-assess speaking in « My results ».")}
          </p>
        )}
        <div className="mt-3 empty:hidden"><NutKhoe kieu="trang" icon={PartyPopper} the={theTuLuotThi({ title: de, level, sections })}>{tr("Tạo thẻ khoe điểm Story", "Créer ma carte story", "Create a story card")}</NutKhoe></div>
      </BangKetLuan>

      {mat && (
        <div className="mt-5 rounded-2xl border border-solid border-danger bg-danger-soft p-4">
          <p className="m-0 text-sm font-bold text-danger">
            {tr("⚠️ Kết quả này CHƯA được lưu lên máy chủ.", "⚠️ Ce résultat N'EST PAS enregistré sur le serveur.", "⚠️ This result is NOT saved on the server.")}
          </p>
          <p className="m-0 mt-1 text-xs font-semibold text-danger">
            {tr("Máy chủ không nhận ra bạn là ai — nhiều khả năng phiên đăng nhập đã hết hạn. Điểm ở đây chỉ nằm trong trình duyệt và sẽ mất khi bạn tải lại trang; buổi thi này cũng sẽ không hiện ở « Kết quả thi ».", "Le serveur ne vous reconnaît pas, votre session a sans doute expiré. Ces notes ne sont que dans le navigateur et disparaîtront au rechargement.", "The server doesn't recognise you; your session probably expired. These scores live only in the browser and vanish on reload.")}
          </p>
          <p className="m-0 mt-1 text-xs text-danger">
            {tr("Đăng nhập lại rồi thi lại. Đừng đóng tab trước khi chép lại điểm nếu bạn cần.", "Reconnectez-vous et recommencez. Notez vos résultats avant de fermer l'onglet.", "Sign in again and retake it. Note your scores before closing the tab.")}
          </p>
        </div>
      )}

      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        {sections.map((s, k) => (
          <ThanhPhan key={s.code} code={s.code} label={s.label} phu={s.baiLabel ?? s.exercise?.title ?? ""}
            score={s.score} points={s.points} nguong={s.points ? NGUONG_PHAN : null} tre={200 + k * 90} />
        ))}
      </div>

      {/* Luật đạt có HAI vế, và vế thứ hai mới hay làm trượt người ta. */}
      <p className="m-0 mt-5 flex items-start gap-2 rounded-2xl bg-surface2 p-3 text-xs text-soft">
        <ShieldCheck size={13} className="mt-0.5 shrink-0" />
        <span>
          {tr("Đạt DELF cần", "Pour réussir le DELF :", "To pass DELF you need")} <strong className="text-ink">≥ {String(v.nguong).replace(".", ",")}/{v.toiDa} {tr("toàn bài", "au total", "overall")}</strong> {tr("VÀ", "ET", "AND")}{" "}
          <strong className="text-ink">≥ {NGUONG_PHAN}{tr("/25 ở mỗi phần", "/25 dans chaque partie", "/25 in each part")}</strong>{tr(". Người ta thường trượt vì một kỹ năng yếu hẳn, chứ hiếm khi vì tổng điểm.", ". On échoue souvent à cause d'une compétence faible, rarement à cause du total.", ". People usually fail because of one weak skill, rarely because of the total.")}
        </span>
      </p>

      <BaoCaoLiemChinh bc={baoCao} />
      {blurCount > 0 && !baoCao && (
        <p className="m-0 mt-3 text-xs text-soft">
          {tr("Bạn rời khỏi tab", "Vous avez quitté l'onglet", "You left the tab")} {blurCount} {tr("lần trong lúc thi. Không bị trừ điểm — chỉ để bạn biết, vì phòng thi thật thì không rời được.", "fois pendant l'examen. Pas de pénalité, c'est pour information : en vrai, on ne peut pas sortir.", "times during the exam. No penalty — just so you know; in a real exam room you can't leave.")}
        </p>
      )}

      <div className="mt-7 flex flex-wrap gap-3">
        <Link to="/etudiant/resultats"
          className="inline-flex items-center gap-2 rounded-2xl border-0 border-b-4 border-solid border-blue-800 bg-gradient-to-r from-primary to-indigo-600 px-6 py-3 text-sm font-extrabold text-white no-underline shadow-lg transition-transform hover:-translate-y-0.5">
          <Trophy size={15} /> {tr("Xem chi tiết & nhận xét AI", "Détail et évaluation IA", "Details & AI feedback")}
        </Link>
        {idsXemLai.length > 0 && (
          <button type="button" onClick={() => setXemLai(true)}
            className="inline-flex cursor-pointer items-center gap-2 rounded-2xl border-2 border-solid border-primary bg-surface px-6 py-3 font-sans text-sm font-extrabold text-primary transition-colors hover:bg-primary-soft">
            <SearchCheck size={15} /> {tr("Xem lại bài thi", "Revoir ma copie", "Review my paper")}
          </button>
        )}
        {xemLai && <XemLaiBaiThi attemptIds={idsXemLai} onDong={() => setXemLai(false)} />}
        <button type="button" onClick={onLai}
          className="cursor-pointer rounded-2xl border-2 border-solid border-line bg-surface px-6 py-3 font-sans text-sm font-bold text-ink transition-colors hover:border-primary hover:text-primary">
          {tr("Thi đề khác", "Passer un autre sujet", "Take another exam")}
        </button>
        <Link to="/etudiant/dashboard"
          className="rounded-full px-5 py-3 text-sm font-semibold text-soft no-underline hover:text-ink">
          {tr("Về trang chủ", "Accueil", "Home")}
        </Link>
      </div>
    </div>
  );
}

/* Kết quả đề TCF Canada (09/11). Nghe, Đọc: điểm ước lượng 0 → 699 (chủ dự án bỏ dòng ghi chú
   « điểm ước lượng » khỏi màn hình, 09/11) và mức NCLC theo bảng IRCC
   (shared/tcfCanada.js). Viết, Nói: hệ thống chưa chấm theo thang TCF, nên nói thẳng là chưa có
   điểm thay vì đưa một con số (quy tắc 1). Không có « đạt / trượt »: TCF không có ngưỡng đạt,
   người thi cần đúng mức NCLC mà chương trình định cư của mình đòi. */
export function KetQuaTCF({ sections, blurCount, onLai, level = "TCF", baoCao = null, de = "" }) {
  /* Điểm Viết, Nói do AI trả về sau: gom vào đây để thẻ chia sẻ có đủ phần. */
  const [diemAi, setDiemAi] = useState({});
  const [xemLai, setXemLai] = useState(false);
  const idsXemLai = sections.flatMap((s) => s.attemptIds ?? []);
  const tp = level === "TCF_TP";
  const mat = sections.some((s) => s.luuDuoc === false);
  useEffect(() => { phat(mat ? "sai" : "nop"); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const MAU = { CO: "from-sky-500 to-blue-600", CE: "from-emerald-500 to-teal-600", PE: "from-amber-500 to-orange-600", PO: "from-fuchsia-500 to-purple-600", MS: "from-indigo-500 to-violet-600" };
  const ICON = { CO: Headphones, CE: BookOpen, PE: PenLine, PO: Mic, MS: Puzzle };
  return (
    <div className="relative mx-auto max-w-3xl px-4 py-8">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h1 className="m-0 text-2xl font-extrabold text-ink">{tr(`Kết quả thi thử ${tenKyThi(level)}`, `Résultat de l'examen blanc ${tenKyThi(level)}`, `${tenKyThi(level)} mock exam result`)}</h1>
        <NutTieng />
      </div>
      {mat && (
        <p className="m-0 mt-3 rounded-2xl border border-solid border-danger bg-danger-soft p-3 text-xs font-bold text-danger">
          {tr("⚠️ Kết quả này CHƯA được lưu lên máy chủ (phiên đăng nhập có thể đã hết hạn). Đăng nhập lại rồi thi lại.", "⚠️ Ce résultat N'EST PAS enregistré (session expirée ?). Reconnectez-vous et recommencez.", "⚠️ This result is NOT saved (session expired?). Sign in again and retake it.")}
        </p>
      )}
      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        {sections.map((s) => {
          const Icon = ICON[s.code] ?? BookOpen;
          const coDiem = (s.code === "CO" || s.code === "CE" || s.code === "MS") && s.score != null;
          const nclc = coDiem && !tp ? nclcTCF(s.code, s.score) : null;
          /* TCF tout public: mức CECRL theo bảng FEI (France Compétences RS 6460). */
          const cap = coDiem && tp ? capTcfTP(s.code, s.score) : null;
          return (
            <div key={s.code} className="rounded-3xl bg-surface p-4 shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
              <div className="flex items-center gap-3">
                <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-gradient-to-br ${MAU[s.code] ?? MAU.CE} text-white shadow-md`}><Icon size={20} /></span>
                <div className="min-w-0">
                  <p className="m-0 truncate text-sm font-extrabold text-ink">{s.label}</p>
                  <p className="m-0 truncate text-xs text-soft">{s.baiLabel}</p>
                </div>
              </div>
              {coDiem ? (
                <div className="mt-3 flex items-end justify-between gap-2">
                  <p className="m-0 text-3xl font-extrabold leading-none tabular-nums text-ink">{s.score}<span className="text-base font-bold text-soft">/699</span></p>
                  {tp ? (
                    <span className={`rounded-full px-3 py-1 text-xs font-extrabold ${cap ? "bg-primary-soft text-primary" : "bg-surface2 text-soft"}`}>
                      {cap ? `${tr("Trình độ", "Niveau", "Level")} ${cap}` : tr("Chưa đạt A1", "A1 non atteint", "A1 not reached")}
                    </span>
                  ) : (
                    <span className={`rounded-full px-3 py-1 text-xs font-extrabold ${nclc >= 7 ? "bg-ok-soft text-ok" : nclc >= 4 ? "bg-primary-soft text-primary" : "bg-surface2 text-soft"}`}>
                      {nclc >= 4 ? `NCLC ${nclc}${nclc === 10 ? "+" : ""}` : tr("Dưới NCLC 4", "Sous NCLC 4", "Below NCLC 4")}
                    </span>
                  )}
                </div>
              ) : (
                /* 14/11: Viết, Nói chấm bằng AI theo thang 0..20 của FEI (cham-tcf). */
                s.code === "PE" || s.code === "PO"
                  ? <NhanXetTCF attemptId={s.attemptId} deThi={{ noi: s.code === "PO", examId: s.examId, exerciseId: s.exerciseId }} onKetQua={(r) => setDiemAi((c) => ({ ...c, [s.code]: r.diem }))} />
                  : <p className="m-0 mt-3 text-xs text-soft">{tr("Phần này chưa có điểm.", "Pas encore de note.", "No score yet.")}</p>
              )}
            </div>
          );
        })}
      </div>
      <div className="mt-4 flex flex-wrap justify-center empty:hidden"><NutKhoe kieu="vien" icon={PartyPopper} the={theTuLuotThi({ title: de, level, sections: sections.map((s) => ({ ...s, score: s.score ?? diemAi[s.code] ?? null })) })}>{tr("Tạo thẻ khoe điểm Story", "Créer ma carte story", "Create a story card")}</NutKhoe></div>
      <BaoCaoLiemChinh bc={baoCao} />
      {blurCount > 0 && !baoCao && (
        <p className="m-0 mt-3 text-xs text-soft">
          {tr("Bạn rời khỏi tab", "Vous avez quitté l'onglet", "You left the tab")} {blurCount} {tr("lần trong lúc thi.", "fois pendant l'examen.", "times during the exam.")}
        </p>
      )}
      <div className="mt-7 flex flex-wrap gap-3">
        {idsXemLai.length > 0 && (
          <button type="button" onClick={() => setXemLai(true)}
            className="inline-flex cursor-pointer items-center gap-2 rounded-2xl border-2 border-solid border-primary bg-surface px-6 py-3 font-sans text-sm font-extrabold text-primary hover:bg-primary-soft">
            <SearchCheck size={15} /> {tr("Xem lại bài thi", "Revoir ma copie", "Review my paper")}
          </button>
        )}
        {xemLai && <XemLaiBaiThi attemptIds={idsXemLai} tieuDe={tenKyThi(level)} onDong={() => setXemLai(false)} />}
        <button type="button" onClick={onLai}
          className="cursor-pointer rounded-2xl border-0 bg-primary px-6 py-3 font-sans text-sm font-extrabold text-on-primary shadow-lg hover:opacity-90">
          {tr("Thi đề khác", "Passer un autre sujet", "Take another exam")}
        </button>
        <Link to="/etudiant/resultats" className="rounded-2xl border-2 border-solid border-line bg-surface px-6 py-3 text-sm font-bold text-ink no-underline hover:border-primary hover:text-primary">
          {tr("Kết quả thi của tôi", "Mes résultats", "My results")}
        </Link>
      </div>
    </div>
  );
}

/* ─────────────────────────── Vỏ ─────────────────────────── */

/* Cuộn về đầu bài. Lúc đang thi, bài nằm trong lớp phủ #mcf-phong-thi (cuộn riêng) chứ không
   phải cửa sổ, nên window.scrollTo không có tác dụng. */
const cuonLenDau = () => { const p = document.getElementById("mcf-phong-thi"); (p ?? window).scrollTo({ top: 0 }); };

/* `loai`: "delf" (trang Thi thử DELF-DALF) hay "tcf" (trang TCF Canada, 09/11). Hai trang dùng
   chung màn này, chỉ khác danh sách đề: đề TCF là đề có level = 'TCF'. `gioiThieu`: khối giới
   thiệu riêng của trang, hiện trong màn chờ. */
export default function ExamMode({ name, loai = "delf", gioiThieu = null }) {
  const [dsDe, setDsDe] = useState([]);
  const [dangTai, setDangTai] = useState(true);
  const [paper, setPaper] = useState(null);
  const [buoc, setBuoc] = useState("cho");         // cho | thi | cham | xong
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState({});
  const [ketQua, setKetQua] = useState([]);
  const [blurCount, setBlurCount] = useState(0);
  const [attemptId, setAttemptId] = useState(null);
  /* Bài đang hiện trong phần hiện tại. Đổi bài KHÔNG nộp gì và không chạm đồng
     hồ — nó chỉ quyết định mở `attempt` cho bài nào. */
  const [baiHienTai, setBaiHienTai] = useState(null);
  /* attempt của TỪNG bài. Bộ đếm lượt nghe audio gắn vào bài, không gắn vào
     phần, nên một phần ba bài cần ba dòng attempt. Dùng ref chứ không state:
     giá trị này chỉ để đọc lúc chấm, và đưa vào state sẽ khiến mỗi lần đổi bài
     render lại cả cây. */
  const attemptTheoBai = useRef({});
  /* Thời gian từng câu (06/12) → answers.ms_spent. Một bộ đếm cho cả phần thi (nhiều bài):
     map theo id câu nên mỗi lời gọi grade tự lấy đúng câu của bài mình. Đặt lại khi sang phần. */
  const demCau = useDemThoiGianCau();
  useEffect(() => { if (buoc === "thi") demCau.current.datLai(); }, [idx, buoc, demCau]);
  /* Lượt thi đang dùng (120). */
  const luotId = useRef(null);
  const luotTuanRef = useRef(null); // { vip } khi máy chủ đã có luật tuần (326)
  const [hopThoat, setHopThoat] = useState(false);
  const navigate = useNavigate();
  useGiuPhongThi(buoc === "thi", () => setHopThoat(true));
  useEffect(() => {
    if (buoc === "xong" && luotId.current) {
      supabase.rpc("ket_thuc_thi", { p_luot: luotId.current, p_xong: true }).then(() => {});
      luotId.current = null;
    }
  }, [buoc]);
  /* 26/12: báo máy chủ mỗi phút là phòng thi còn mở; lượt chỉ tính khi ở từ 5 phút hoặc đã nộp một phần (326).
     Hỏng thì bỏ qua: không báo được nghĩa là lượt không bị trừ, không phải bài thi hỏng. */
  useEffect(() => {
    if (buoc !== "thi") return undefined;
    const id = setInterval(() => { if (luotId.current) supabase.rpc("nhip_thi", { p_luot: luotId.current }).then(() => {}, () => {}); }, 60000);
    return () => clearInterval(id);
  }, [buoc]);
  const thoatThi = async () => {
    setHopThoat(false);
    if (luotId.current) await supabase.rpc("ket_thuc_thi", { p_luot: luotId.current, p_xong: false });
    luotId.current = null;
    setBuoc("cho"); // gỡ chặn Back/đóng tab TRƯỚC khi rời trang
    setTimeout(() => navigate("/etudiant/dashboard"), 0);
  };

  /* Gom các dòng exam_sections thành KHỐI theo kỹ năng — một khối, một đồng hồ,
     nhiều bài bên trong. Xem gomTheoKyNang() trong examPaper.js. */
  /* Bỏ chọn phần nói: lọc NGAY ở đây, trước mọi thứ khác.
     Lọc ở chỗ khác thì đồng hồ, thanh tiến trình và phép chấm mỗi nơi đếm một
     kiểu — và số phần hiện ra sẽ lệch với số phần thật sự phải làm. */
  const [lamPhanNoi, setLamPhanNoi] = useState(true);
  /* Sảnh (21/12, 304): thi lẻ một kỹ năng, chế độ thường / cực căng, không giới hạn giờ (chỉ thi lẻ). */
  const [kyNangLe, setKyNangLe] = useState(null);
  const [cheDo, setCheDo] = useState("thuong");
  const [khongGio, setKhongGio] = useState(false);
  /* 26/12: vào thi không cần mic (chỉ Thi tiêu chuẩn): phần Nói mở sẵn ở chế độ gõ chữ. */
  const [khongMic, setKhongMic] = useState(false);
  /* Báo cáo liêm chính của lượt đang làm: số lần rời tab, thoát toàn màn hình, bị tự nộp. */
  const [suCo, setSuCo] = useState({ roi_tab: 0, thoat_toan_man: 0, tu_nop: 0, giay_roi: 0, su_co_ngan: 0 });
  const cang = cheDo === "cuc_cang";

  /* Phiên máy chủ: null = chưa hỏi xong, true/false = câu trả lời.
     Ba trạng thái chứ không phải hai — coi "chưa biết" như "không có" thì màn
     chờ chớp một cảnh báo đỏ ngay lần render đầu rồi tự rút lại. */
  const [phienThuc, setPhienThuc] = useState(null);
  useEffect(() => {
    let con = true;
    coPhienMayChu().then((v) => { if (con) setPhienThuc(v); });
    return () => { con = false; };
  }, []);
  /* Tên bài trên màn kết quả: đề TCF dùng tên của chính kỳ thi (« Expression écrite »…), DELF giữ nhãn cũ. */
  const nhanKhoi = (k) => (LA_TCF(paper?.level) && EXAM_STRUCTURE[paper.level]?.find((p) => p.code === k.code)?.label) || (k.label ?? k.code);
  const khoi = useMemo(
    () => gomTheoKyNang(paper?.sections).filter((k) => (kyNangLe ? k.code === kyNangLe : lamPhanNoi || k.code !== "PO")),
    [paper, lamPhanNoi, kyNangLe]);

  /* Đề đến từ bảng `exams` — do giáo viên soạn và phát hành (migration 026).
     RLS lo phần lọc: học sinh chỉ nhận đề đã phát hành. Không lọc lại ở đây,
     vì lọc ở client là thứ xoá được trong DevTools. */
  useEffect(() => {
    loadExams()
      .then((tatCa) => {
        const ds = tatCa.filter((e) => loaiDe(e.level) === loai);
        setDsDe(ds); if (ds.length === 1) chonDe(ds[0].id);
      })
      .catch(() => setDsDe([]))
      .finally(() => setDangTai(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const chonDe = async (id) => {
    setDangTai(true);
    const de = await loadExam(id);
    setDangTai(false);
    if (!de) { alert(tr("Không mở được đề này.", "Impossible d'ouvrir ce sujet.", "Couldn't open this exam.")); return; }
    setPaper(de);
  };

  /* Trả về CHUỖI LỖI nếu không mở được, để hộp cảnh báo hiện tại chỗ. Lượt
     bị trừ ở máy chủ ngay đây; không có lượt thì không vào được bài. */
  const batDau = async ({ kyNang = null, cheDo: cd = "thuong", khongGio: kg = false, khongMic: km = false } = {}) => {
    let { data, error } = await supabase.rpc("bat_dau_thi", { p_exam_id: paper?.id ?? null, p_ky_nang: kyNang, p_che_do: cd });
    /* Database chưa có migration 304 (PGRST202: không có hàm ba tham số). Thi cả đề lùi về hàm cũ;
       thi lẻ thì KHÔNG lùi, vì hàm cũ sẽ trừ lượt, trái luật « thi lẻ miễn phí lượt ». */
    if (error?.code === "PGRST202") {
      if (kyNang) return tr("Thi lẻ từng kỹ năng chưa mở trên máy chủ. Hãy thi cả đề hoặc thử lại sau.", "Les épreuves isolées ne sont pas encore ouvertes. Passez le sujet complet ou réessayez plus tard.", "Single-skill sessions aren't open on the server yet. Take the full exam or try later.");
      ({ data, error } = await supabase.rpc("bat_dau_thi", { p_exam_id: paper?.id ?? null }));
    }
    if (error) return tr("Không kết nối được máy chủ, chưa mở được bài thi. Thử lại sau giây lát.", "Serveur injoignable, examen non ouvert. Réessayez dans un instant.", "Can't reach the server; exam not opened. Try again shortly.");
    if (data?.ma === "CAN_VIP") return tr("Đề này dành cho thành viên VIP. Tài khoản thường làm được Đề 1 của mỗi trình độ.", "Ce sujet est réservé aux membres VIP. Un compte standard peut passer le Sujet 1 de chaque niveau.", "This exam is for VIP members. A standard account can take Exam 1 of each level.");
    if (data?.ma === "CAN_GIAM_SAT") return tr("Thầy cô yêu cầu làm bài này trong Phòng thi giám sát. Hãy chọn « Phòng thi giám sát » rồi vào lại.", "Votre professeur exige la salle surveillée : choisissez ce mode puis réessayez.", "Your teacher requires the supervised room. Choose that mode and try again.");
    if (!data?.ok) return data?.ma === "HET_LUOT"
      ? tr("Bạn đã dùng hết 2 lượt thi cả đề của tuần này. Lượt mới mở lúc 0 giờ thứ Hai.", "Vous avez utilisé vos 2 essais complets de la semaine. Nouveaux essais lundi à minuit.", "You've used this week's 2 full-exam attempts. New ones unlock on Monday at midnight.")
      : tr("Không mở được bài thi. Hãy đăng nhập lại.", "Impossible d'ouvrir l'examen. Reconnectez-vous.", "Couldn't open the exam. Please sign in again.");
    luotId.current = data.luot_id;
    luotTuanRef.current = data.ky === "tuan" ? { vip: !!data.khong_gioi_han } : null;
    setKyNangLe(kyNang); setCheDo(cd); setKhongGio(!!kyNang && cd !== "cuc_cang" && kg); setKhongMic(cd !== "cuc_cang" && km);
    setSuCo({ roi_tab: 0, thoat_toan_man: 0, tu_nop: 0, giay_roi: 0, su_co_ngan: 0 });
    suKienRef.current = []; demRoi.current = 0;
    daNopIdx.current = -1;
    phat("batDau");
    setAnswers({}); setKetQua([]); setBlurCount(0); setIdx(0);
    setBaiHienTai(null); attemptTheoBai.current = {};
    setBuoc("thi");
  };

  /* Mở `attempt` NGAY khi vào phần thi, không đợi lúc nộp.
   *
   * Bộ đếm lượt nghe cần một dòng để ghi vào trong lúc đang làm bài. Nếu dòng
   * đó chỉ sinh ra lúc chấm thì suốt phần CO không có chỗ nào đếm, và giới hạn
   * 2 lượt lại phải quay về sống trong state React — đúng thứ roadmap §2.3 cấm.
   *
   * `exam_start` dùng lại lần làm chưa kết thúc, nên gọi lại nhiều lần cũng chỉ
   * ra một dòng. Đó cũng là thứ khiến F5 không cấp thêm lượt nghe. */
  useEffect(() => {
    const exId = baiHienTai ?? khoi[idx]?.exercises[0]?.id;
    if (buoc !== "thi" || !exId) return;
    let huy = false;
    setAttemptId(null);
    supabase.rpc("exam_start", {
      p_exercise_id: exId,
      /* Gắn lượt làm vào ĐỀ. Thiếu tham số này thì ba phần CO/CE/PE của cùng
         một buổi thi trông như ba lần luyện tập rời rạc, và màn hình kết quả
         không gom lại được — đúng lỗi migration 028 sửa. */
      p_exam_id: paper.id,
      p_mode: "exam",
    }).then(({ data, error }) => {
      if (huy) return;
      if (error) console.warn("[exam] không mở được attempt:", error.message);
      else { setAttemptId(data); attemptTheoBai.current[exId] = data; }
    });
    return () => { huy = true; };
  }, [buoc, idx, paper, baiHienTai]);

  const daNopIdx = useRef(-1);
  const xongPhan = async () => {
    /* Hai đường cùng nộp một phần (nút / hết giờ trong PhanThi, và tự nộp khi thoát toàn màn hình
       quá 10 giây ở chế độ cực căng): chỉ đường tới trước được chạy. */
    if (daNopIdx.current === idx) return;
    daNopIdx.current = idx;
    const k = khoi[idx];
    const conNua = idx + 1 < khoi.length;

    /* Nộp NGAY từng phần, không đợi hết bài: hết giờ phần này là câu trả lời
       của nó đã an toàn trên máy chủ. Đợi tới cuối thì một lần đóng tab là mất
       cả buổi thi.

       Một phần có thể có NHIỀU bài (migration 044), và mỗi bài là một lời gọi
       chấm riêng — `gradeRemote` nhận đúng một `exerciseId`. Nên chấm lần lượt
       rồi CỘNG DỒN, và chỉ quy về thang 25 MỘT LẦN ở cuối.

       Quy đổi từng bài rồi cộng là sai: hai bài 7 câu và 15 câu sẽ có trọng số
       bằng nhau, trong khi bài 15 câu đáng gấp đôi. Cộng thô rồi mới chia thì
       mỗi câu nặng như nhau — đúng cách DELF đếm. */
    let dung = 0, tong = 0;
    /* ── CÓ THẬT SỰ LƯU ĐƯỢC KHÔNG ──
     *
     * Hàm `grade` ghi `attempts` bên trong `if (userId)`, còn câu trả về nằm
     * NGOÀI khối đó. Máy chủ không nhận ra người gọi là ai — phiên hết hạn,
     * chưa đăng nhập, JWT không kèm theo — thì nó vẫn chấm và vẫn trả điểm
     * đúng, chỉ là `attemptId: null` và không một dòng nào được ghi.
     *
     * Đã xảy ra thật: một buổi thi đầy đủ, màn hình hiện CO 19 / CE 14.5, và
     * database không có lấy một dòng `attempts`. Học sinh chỉ phát hiện khi mở
     * trang Kết quả thi và không thấy buổi thi ấy ở đâu — muộn hơn nhiều, và
     * lúc đó bài làm đã mất hẳn.
     *
     * `attemptId` trả về là dấu hiệu chắc chắn: có id nghĩa là đã ghi. Đây là
     * lần thứ TƯ dự án gặp cùng một lỗi — báo thành công cho việc chưa làm.
     * Xem `saveExam`, `saveExercise`, `sendAnnonce`. */
    /* ── PHẦN NÓI: không chấm, không gọi máy chủ ──
     *
     * Bản ghi âm đã được `GhiAmBaiNoi` tải thẳng lên kho riêng tư khi học sinh
     * bấm Dừng. Ở đây không có gì để chấm và không có gì để gửi.
     *
     * Ghi `score: null` kèm `khongCham`, và `verdict` loại nó khỏi mọi phép
     * tính — nếu không thì kết luận đạt/trượt treo vĩnh viễn ở "chưa kết luận
     * được". Xem MA_KHONG_CHAM trong examPaper.js. */
    if (k.code === "PO" && !khongCham(k)) {
      /* 12/10: PO được chấm (migration 135). Không gọi grade: đóng attempt PO
         và mở dòng po_cham để tự chấm ở trang Kết quả thi. Điểm null = chờ. */
      let luuDuocPO = true;
      for (const ex of k.exercises) {
        const aid = attemptTheoBai.current[ex.id];
        const khoa = `${paper?.id}:${ex.id}`;
        const { data, error } = aid ? await supabase.rpc("ket_thuc_po", { p_attempt: aid, p_de: deDaChon(ex, khoa) }) : { data: null, error: true };
        xoaPhongNoi(khoa);
        if (error || !data?.ok) luuDuocPO = false;
      }
      setKetQua((p) => ghiPhan(p, {
        code: k.code, points: k.points, label: nhanKhoi(k),
        baiLabel: k.exercises.map((e) => e.title).join(" · "),
        exerciseId: k.exercises[0]?.id, score: null, luuDuoc: luuDuocPO,
        /* TCF (14/11): màn kết quả gọi cham-tcf theo lượt làm này. */
        attemptId: attemptTheoBai.current[k.exercises[0]?.id] ?? null,
      }));
      if (conNua) { setIdx(idx + 1); setBaiHienTai(null); }
      else setBuoc("xong");
      return;
    }
    if (khongCham(k)) {
      setKetQua((p) => ghiPhan(p, {
        code: k.code, points: 0, khongCham: true,
        label: nhanKhoi(k),
        baiLabel: k.exercises.map((e) => e.title).join(" · "),
        exerciseId: k.exercises[0]?.id,
        score: null,
        luuDuoc: true,
      }));
      if (conNua) { setIdx(idx + 1); setBaiHienTai(null); }
      else setBuoc("xong");
      return;
    }

    let luuDuoc = true;
    /* TCF Canada: đúng/sai từng câu THEO THỨ TỰ ĐỀ, để tính điểm ước lượng 0 → 699 (câu sau nặng hơn). */
    const dungSai = [];
    let attemptDau = null;
    const attemptPhan = [];
    const msSpent = demCau.current.ketQua();
    for (const ex of k.exercises) {
      const r = await gradeRemote(ex.id, answers, {
        mode: "exam", blurCount, msSpent, attemptId: attemptTheoBai.current[ex.id],
        examId: paper?.id ?? null,
      });
      if (r) { dung += r.score ?? 0; tong += r.max ?? 0; }
      if (!r || !r.attemptId) luuDuoc = false;
      attemptDau = attemptDau ?? r?.attemptId ?? null;
      if (r?.attemptId) attemptPhan.push(r.attemptId);
      for (const q of ex.questions ?? []) {
        const kq = r?.results?.[q.id];
        dungSai.push(kq && kq.graded !== false && typeof kq.correct === "boolean" ? kq.correct : null);
      }
    }
    const tcfUocLuong = LA_TCF(paper?.level) && ["CO", "CE", "MS"].includes(k.code) ? diemUocLuongTCF(dungSai) : null;

    const ghi = {
      code: k.code, points: k.points, examId: paper?.id ?? null, exerciseId: k.exercises[0]?.id, attemptId: attemptDau,
      /* 14/11: mọi lượt làm của phần này, cho « Xem lại bài thi ». */
      attemptIds: attemptPhan,
      /* Hai nhãn khác nhau, đừng gộp làm một: `label` là tên kỹ năng
         (« Compréhension de l'oral »), `baiLabel` là tên các bài đã làm. Màn
         kết quả hiện cả hai, dòng trên dòng dưới. Bản trước đặt tên bài vào
         `label` và làm mất tên kỹ năng khỏi thanh tiêu đề lúc đang thi. */
      label: nhanKhoi(k),
      baiLabel: k.exercises.map((e) => e.title).join(" · "),
      /* tong === 0 nghĩa là phần này không có câu nào máy chấm được (Production
         écrite chỉ có bài viết) → để `null`, tức "chờ chấm", chứ không phải 0. */
      score: tcfUocLuong != null ? tcfUocLuong : tong > 0 ? sectionScore(dung, tong, k.points) : null,
      /* Phần này có được lưu lên máy chủ không. Màn kết quả dùng nó để nói
         thẳng khi bài thi chỉ tồn tại trong trình duyệt. */
      luuDuoc,
    };

    /* Nút đã chặn bấm lại (xem PhanThi) — đó là chỗ sửa NGUYÊN NHÂN. `ghiPhan`
       là lớp thứ hai: dù có đường nào lọt qua thì mảng vẫn không thể chứa hai
       bản ghi cùng `code`. Chặn một chỗ là sửa lỗi; làm cho trạng thái sai
       KHÔNG BIỂU DIỄN ĐƯỢC mới là hết lo. */
    setKetQua((p) => ghiPhan(p, ghi));

    /* Phần viết KHÔNG được chấm tự động ở đây — học sinh tự chấm ở màn
       « Kết quả thi », đối chiếu với bài mẫu. Xem migration 030. */

    /* KHÔNG xoá `answers` khi sang phần mới: nó khoá theo question.id, nên câu
       của phần trước không đụng gì tới phần sau — mà giữ lại thì nếu có đường
       nào quay lại, bài làm vẫn còn. Bản cũ xoá vì mỗi phần chỉ một bài. */
    if (conNua) { setIdx(idx + 1); setBaiHienTai(null); }
    else setBuoc("xong");
  };

  /* ── Chế độ Thi cực căng (21/12, Phần 2 22/12): toàn màn hình + giám sát liêm chính ──
     Chạy hoàn toàn ở trình duyệt: không camera, không ghi màn hình, chỉ đếm sự cố và thời gian rời.
     Mỗi sự cố được ghi LÚC QUAY LẠI, kèm số giây đã rời (sự cố dưới 3 giây là « ngắn »). */
  const xongPhanRef = useRef(null);
  xongPhanRef.current = xongPhan;
  const suKienRef = useRef([]);
  const ghiSuCo = (loai, giay = 0) => {
    const g = Math.max(0, Math.round(giay));
    setSuCo((p) => ({
      ...p, [loai]: (p[loai] ?? 0) + 1,
      giay_roi: (p.giay_roi ?? 0) + (loai === "tu_nop" ? 0 : g),
      su_co_ngan: (p.su_co_ngan ?? 0) + (loai !== "tu_nop" && g < 3 ? 1 : 0),
    }));
    suKienRef.current.push({ loai, luc: new Date().toISOString(), giay: g });
    if (luotId.current) supabase.rpc("ghi_su_co_thi", { p_luot: luotId.current, p_loai: loai, p_giay: g }).then(() => {});
  };
  /* Nhắc góc trên: rời màn hình thi, hoặc dán chữ từ ngoài vào. */
  const [nhac, setNhac] = useState(null);
  useEffect(() => {
    if (!nhac) return undefined;
    const t = setTimeout(() => setNhac(null), 5000);
    return () => clearTimeout(t);
  }, [nhac]);
  const demRoi = useRef(0);
  const [dangRoi, setDangRoi] = useState(false);
  /* Rời tab / mất tiêu điểm: visibilitychange + blur gộp thành MỘT lần rời (chuyển tab bắn cả hai). */
  useEffect(() => {
    if (buoc !== "thi" || !cang) { setDangRoi(false); return undefined; }
    let tu = null;
    const roi = () => { if (tu == null) { tu = Date.now(); setDangRoi(true); } };
    const ve = () => {
      if (tu == null || document.hidden || !document.hasFocus()) return;
      const giay = (Date.now() - tu) / 1000;
      tu = null; setDangRoi(false);
      /* Dưới 0,4 giây là nhiễu (hộp thoại hệ thống chớp qua), không phải rời phòng thi. */
      if (giay < 0.4) return;
      demRoi.current += 1;
      ghiSuCo("roi_tab", giay);
      phat("sai");
      setNhac({ loai: "roi", n: demRoi.current });
    };
    const doiHien = () => (document.hidden ? roi() : ve());
    document.addEventListener("visibilitychange", doiHien);
    window.addEventListener("blur", roi);
    window.addEventListener("focus", ve);
    return () => {
      document.removeEventListener("visibilitychange", doiHien);
      window.removeEventListener("blur", roi);
      window.removeEventListener("focus", ve);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [buoc, cang]);
  /* Toàn màn hình. Thiết bị không có Fullscreen API (Safari iPhone, webview) thì chỉ giám sát rời tab. */
  const hoTroToanMan = typeof document !== "undefined" && !!document.documentElement.requestFullscreen && document.fullscreenEnabled !== false;
  const [demThoat, setDemThoat] = useState(null);
  const [toanMan, setToanMan] = useState(false);
  const coToanMan = useRef(false);
  const thoatLuc = useRef(null);
  useEffect(() => {
    if (buoc !== "thi" || !cang) { coToanMan.current = false; setDemThoat(null); return undefined; }
    /* Chỉ canh khi đã THẬT SỰ vào được toàn màn hình (trình duyệt chặn thì chế độ vẫn chạy, chỉ ghi rời tab). */
    coToanMan.current = !!document.fullscreenElement;
    setToanMan(!!document.fullscreenElement);
    const doi = () => {
      const co = !!document.fullscreenElement;
      setToanMan(co);
      if (co) {
        /* Quay lại kịp trong 10 giây: ghi MỘT lần thoát, kèm số giây đã ra ngoài. */
        if (thoatLuc.current != null) ghiSuCo("thoat_toan_man", (Date.now() - thoatLuc.current) / 1000);
        thoatLuc.current = null; coToanMan.current = true; setDemThoat(null);
        return;
      }
      if (!coToanMan.current) return;
      thoatLuc.current = Date.now();
      phat("sai");
      setDemThoat(10);
    };
    document.addEventListener("fullscreenchange", doi);
    return () => document.removeEventListener("fullscreenchange", doi);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [buoc, cang]);
  useEffect(() => {
    if (demThoat == null) return undefined;
    if (demThoat <= 0) {
      /* Quá 10 giây: nộp phần đang làm, rồi thôi canh (không dây chuyền nộp cả bài).
         Học sinh bật lại toàn màn hình bằng nút trên pill thì việc canh chạy lại. */
      setDemThoat(null); coToanMan.current = false; thoatLuc.current = null;
      ghiSuCo("thoat_toan_man", 10);
      ghiSuCo("tu_nop"); phat("hetGio");
      xongPhanRef.current?.();
      return undefined;
    }
    const t = setTimeout(() => setDemThoat((n) => (n == null ? n : n - 1)), 1000);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [demThoat]);
  const vaoToanMan = () => document.documentElement.requestFullscreen?.({ navigationUI: "hide" }).catch(() => {});
  /* Rời phòng thi (xong hoặc thoát) thì trả lại cửa sổ thường. */
  useEffect(() => {
    if (buoc !== "thi" && document.fullscreenElement) document.exitFullscreen?.().catch(() => {});
  }, [buoc]);
  /* Dán trong phòng thi cực căng: chỉ nhận chữ vừa chép TỪ Giấy nháp (.de-nhap) hoặc từ chính một ô
     bài làm (dời đoạn trong bài của mình). Chữ từ ngoài, kể cả chép từ đề thi, bị chặn. */
  const chepNoiBo = useRef("");
  const gonChu = (x) => String(x ?? "").replace(/\r\n?/g, "\n").replace(/[ \t\u00a0]+/g, " ").trim();
  const ghiChep = (e) => {
    const t = e.target;
    const oNhap = t && (t.tagName === "TEXTAREA" || t.tagName === "INPUT") && typeof t.selectionStart === "number";
    const tuNhap = t?.closest?.(".de-nhap");
    if (!oNhap && !tuNhap) { chepNoiBo.current = ""; return; }
    chepNoiBo.current = gonChu(oNhap ? t.value.slice(t.selectionStart, t.selectionEnd) : window.getSelection()?.toString());
  };
  const kiemDan = (e) => {
    const dl = e.clipboardData ?? e.dataTransfer;
    const chu = gonChu(dl?.getData?.("text/plain"));
    if (chu && chu === chepNoiBo.current) return;
    e.preventDefault();
    if (e.type === "paste") setNhac({ loai: "dan" });
  };
  /* Báo cáo của lượt vừa xong, giữ ở máy này (kèm danh sách sự cố) để xem lại sau. */
  const daLuuBaoCao = useRef(null);
  useEffect(() => {
    if (buoc !== "xong" || !luotId.current || daLuuBaoCao.current === luotId.current) return;
    daLuuBaoCao.current = luotId.current;
    try {
      const kho = JSON.parse(localStorage.getItem("mcf-liem-chinh") || "{}");
      kho[luotId.current] = { ...baoCaoLiemChinh(cheDo, suCo, !kyNangLe), examId: paper?.id ?? null, luc: new Date().toISOString(), events: suKienRef.current };
      const giu = Object.entries(kho).sort((a, b) => String(b[1].luc).localeCompare(String(a[1].luc))).slice(0, 30);
      localStorage.setItem("mcf-liem-chinh", JSON.stringify(Object.fromEntries(giu)));
    } catch { /* hết chỗ hoặc chế độ riêng tư: báo cáo vẫn hiện trên màn hình */ }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [buoc]);

  if (buoc === "cho") {
    return <ManCho name={name} dsDe={dsDe} chon={chonDe} paper={paper} loai={loai} gioiThieu={gioiThieu}
      lamPhanNoi={lamPhanNoi} setLamPhanNoi={setLamPhanNoi}
      phienThuc={phienThuc}
      dangTai={dangTai} onStart={batDau} />;
  }
  if (buoc === "thi") {
    /* `key` theo code: đổi phần thì PhanThi được dựng lại từ đầu, nên đồng hồ
       và chỉ số bài đều reset. Đổi BÀI trong cùng phần thì không — key không
       đổi, component sống tiếp, đồng hồ chạy tiếp. */
    /* 09/11: trang Thi thử nằm trong vỏ app (có thanh bên), nhưng lúc ĐANG làm bài thì phần thi
       phủ kín màn hình như phòng thi (chủ dự án chọn): không menu để bấm sang chỗ khác, bài đọc dài
       có đủ chiều ngang. Portal ra body vì tổ tiên có backdrop-blur sẽ giam `fixed` (bẫy TimBan).
       `data-che-do-thi` để nút Hỏi Léon tự ẩn như ở màn làm bài luyện tập. */
    /* Cực căng: không dịch trang (translate="no"), không menu chuột phải (lối vào tra từ và dịch của
       trình duyệt), dán / thả chữ chỉ từ Giấy nháp. Chặn ở lớp ngoài, pha bắt (capture), để mọi ô đều chịu. */
    const chan = (e) => { e.preventDefault(); };
    const hopLe = !dangRoi && (!hoTroToanMan || toanMan);
    return createPortal(<div id="mcf-phong-thi" data-che-do-thi
      translate={cang ? "no" : undefined}
      onCopyCapture={cang ? ghiChep : undefined} onCutCapture={cang ? ghiChep : undefined} onDragStartCapture={cang ? ghiChep : undefined}
      onPasteCapture={cang ? kiemDan : undefined} onDropCapture={cang ? kiemDan : undefined} onContextMenuCapture={cang ? chan : undefined}
      className={`mcf-scroll fixed inset-0 z-[90] overflow-y-auto bg-bg px-4 ${cang ? "notranslate" : ""}`}>
      {cang && nhac && (
        <div role="alert" className="mcf-rise fixed left-1/2 top-14 z-[300] w-[min(92vw,440px)] -translate-x-1/2 rounded-2xl border border-solid border-warn bg-warn-soft px-4 py-3 text-sm font-bold text-ink shadow-xl">
          {nhac.loai === "roi"
            ? <>⚠️ {tr(`Đã ghi nhận lần rời màn hình thi thứ ${nhac.n} vào Báo cáo Liêm chính.`, `Sortie n° ${nhac.n} de l'écran d'examen notée dans le Rapport d'intégrité.`, `Leaving the exam screen (#${nhac.n}) was logged in the Integrity report.`)}</>
            : <>⚠️ {tr("Chế độ Liêm chính chỉ cho dán chữ chép từ Giấy nháp của phòng thi.", "En mode Intégrité, seul le texte copié depuis le Brouillon peut être collé.", "Integrity mode only allows pasting text copied from the exam's scratch paper.")}</>}
        </div>
      )}
      {demThoat != null && (
        <div role="alertdialog" aria-modal="true" aria-labelledby="mcf-thoat-tieu-de" className="fixed inset-0 z-[400] grid place-items-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-3xl bg-surface p-6 text-center shadow-2xl">
            <Maximize size={28} className="mx-auto text-danger" />
            <h2 id="mcf-thoat-tieu-de" className="m-0 mt-3 text-lg font-extrabold text-ink">{tr("Bạn vừa thoát chế độ Toàn màn hình!", "Vous avez quitté le plein écran !", "You left full screen!")}</h2>
            <p className="m-0 mt-2 text-sm text-soft">{tr("Vui lòng quay lại trong", "Revenez dans", "Please come back within")} <strong className="text-2xl tabular-nums text-danger">{demThoat}</strong> {tr("giây, nếu không phần thi hiện tại sẽ tự động nộp.", "s, sinon la partie en cours sera rendue automatiquement.", "s or the current part will be submitted automatically.")}</p>
            <button type="button" onClick={vaoToanMan} autoFocus
              className="mt-5 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl border-0 bg-gradient-to-r from-rose-600 via-red-600 to-orange-500 px-6 py-3.5 font-sans text-sm font-extrabold uppercase text-white">
              <Maximize size={16} /> {tr("Quay lại Toàn màn hình ngay", "Revenir en plein écran", "Back to full screen now")}
            </button>
          </div>
        </div>
      )}
      <PhanThi key={khoi[idx].code} section={khoi[idx]} examId={paper?.id}
      attemptId={attemptId} attemptTheoBai={attemptTheoBai.current}
      answers={answers} setAnswers={setAnswers} onDone={xongPhan}
      onDoiBai={setBaiHienTai}
      onThoat={() => setHopThoat(true)}
      khongGio={khongGio} khongMic={khongMic} tenDe={paper?.title} cheDo={cheDo}
      liemChinh={cang ? (
        /* Pill Liêm chính ở giữa thanh trên (22/12, Phần 3), cạnh đồng hồ. */
        <div className="hidden items-center gap-1.5 rounded-full border border-solid border-line bg-surface px-2.5 py-1 font-sans text-[11px] font-extrabold text-ink sm:flex" role="status"
          title={hoTroToanMan ? (toanMan ? tr("Toàn màn hình", "Plein écran", "Full screen") : tr("Ngoài toàn màn hình", "Hors plein écran", "Not full screen")) : tr("Giám sát rời tab", "Surveillance des onglets", "Tab monitoring")}>
          <span aria-hidden className={`h-2 w-2 rounded-full ${hopLe ? "bg-ok motion-safe:animate-pulse" : "bg-warn"}`} />
          <span aria-hidden>🛡️</span>
          <span className="hidden lg:inline">{tr("Phòng thi giám sát", "Salle surveillée", "Proctored room")}</span>
          {hoTroToanMan && !toanMan && demThoat == null && (
            <button type="button" onClick={vaoToanMan}
              className="cursor-pointer rounded-full border-0 bg-primary px-2 py-0.5 font-sans text-[10px] font-extrabold text-on-primary">
              {tr("Bật lại", "Réactiver", "Turn back on")}
            </button>
          )}
        </div>
      ) : null}
      onBlur={() => setBlurCount((n) => n + 1)} />
      {hopThoat && <HopThoat le={!!kyNangLe} tuan={!!luotTuanRef.current} vip={luotTuanRef.current?.vip} onO={() => setHopThoat(false)} onThoat={thoatThi} />}
    </div>, document.body);
  }
  const baoCao = cang ? baoCaoLiemChinh(cheDo, suCo, !kyNangLe) : null;
  if (LA_TCF(paper?.level)) return <KetQuaTCF sections={ketQua} blurCount={blurCount} level={paper.level} de={paper.title} baoCao={baoCao}
    onLai={() => { setPaper(null); setBuoc("cho"); }} />;
  return <KetQua sections={ketQua} blurCount={blurCount} motKyNang={!!kyNangLe} de={paper?.title} level={paper?.level} baoCao={baoCao}
    onLai={() => { setPaper(null); setBuoc("cho"); }} />;
}
