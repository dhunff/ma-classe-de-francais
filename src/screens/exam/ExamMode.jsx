import React, { useEffect, useMemo, useRef, useState } from "react";
import TaiLieuCau from "../../shared/TaiLieuCau.jsx";
import { createPortal } from "react-dom";
import { Link, useNavigate } from "react-router-dom";
import { Timer, ShieldCheck, CheckCircle2, AlertTriangle, Clock, Volume2, VolumeX, Trophy, Crown, Headphones, BookOpen, PenLine, Mic, Puzzle, SearchCheck } from "lucide-react";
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
import KiemTraMic from "./KiemTraMic.jsx";
import FormatDe from "./FormatDe.jsx";
import BocThamNoi, { deDaChon, khoaBoc } from "./BocThamNoi.jsx";
import GiayNhap from "./GiayNhap.jsx";
import VanBanToSang from "./VanBanToSang.jsx";
import { BangOuiNon, ThuDen, OSoTu, chuSoTu, boSoTuCuoi } from "./ToDe.jsx";
import { chanDan } from "../../shared/chanDan.js";
import { GhepCap, DienPhieu, AnhLuaChon } from "../student/dangMoi.jsx";
import NhanXetTCF from "./NhanXetTCF.jsx";
import XemLaiBaiThi from "./XemLaiBaiThi.jsx";
import { nhomTheoTrinhDo } from "../../shared/trinhDoDe.js";
import { HopBatDau, HopThoat, useGiuPhongThi, gioPhut } from "./LuotThi.jsx";
import { isQuestionAnswered } from "../../shared/questions.js";

/* Màn thi KHÔNG có ô căn cứ cho câu vf, nên chọn Đúng/Sai/? là đã làm.
   isQuestionAnswered chung đòi căn cứ, dùng thẳng sẽ báo thiếu mọi câu vf. */
const daLamCau = (q, answers) => (q.type === "vf" ? answers?.[q.id]?.choice != null : isQuestionAnswered(q, answers));
import { coPhienMayChu } from "../../shared/phienMayChu.js";
import { tr } from "../../shared/i18n.jsx";
import { LeonTheoTrang, Leon } from "../../shared/leon.jsx";
import { phat, amThanhBat, datAmThanh } from "../../shared/amThanh.js";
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

/* Công tắc bật/tắt (15/11): cùng kiểu với công tắc của web (AccessPanel): 48×28, màu chủ đạo khi bật. */
function CongTac({ bat, onDoi, nhan }) {
  return (
    <button type="button" role="switch" aria-checked={bat} aria-label={nhan} onClick={() => onDoi(!bat)}
      className={`relative h-7 w-12 shrink-0 cursor-pointer rounded-full border-0 p-0 transition-colors duration-200 ${bat ? "bg-primary" : "bg-line-strong"}`}>
      <span className={`absolute left-1 top-1 h-5 w-5 rounded-full bg-white shadow transition-transform duration-200 ${bat ? "translate-x-5" : ""}`} />
    </button>
  );
}

function ManCho({ dsDe, chon, paper, onStart, dangTai, lamPhanNoi, setLamPhanNoi, phienThuc, name, loai = "delf", gioiThieu = null }) {
  /* TCF Canada ("tcf") và TCF tout public ("tcf_tp", 10/11): không tab trình độ, một nhóm đề. */
  const tcf = loai !== "delf";
  const levelTcf = loai === "tcf_tp" ? "TCF_TP" : "TCF";
  const level = paper?.level ?? "B1";
  const cauTruc = EXAM_STRUCTURE[level] ?? [];
  /* Đề có phần nói không — hỏi DỮ LIỆU của đề, không hỏi cấu trúc chuẩn.
     EXAM_STRUCTURE khai PO cho mọi trình độ, nhưng đề cụ thể chỉ có nó khi
     giáo viên đã ghép một bài nói vào. */
  const coPhanNoi = (paper?.sections ?? []).some((x) => x.code === "PO");
  /* Tổng phút phải theo LỰA CHỌN, không theo cấu trúc: bỏ phần nói mà vẫn hứa
     "tôi có 130 phút liên tục" là bắt người ta cam kết một điều sai. */
  const phutChuanBiNoi = Number((paper?.sections ?? []).find((x) => x.code === "PO")?.exercise?.bocTham?.chuanBi) || 0;
  /* 16/11: tổng lấy theo CHÍNH các phần của đề (exam_sections, mỗi kỹ năng một đồng hồ, như
     gomTheoKyNang), cấu trúc chuẩn chỉ để dự phòng. Trước đó chỉ cộng EXAM_STRUCTURE, mà bảng này
     không có C1 nên đề DALF C1 hiện « 0 phút liên tục ». Dòng phụ của một khối mang 0 phút: lấy số lớn nhất. */
  const phutTheoDe = new Map();
  for (const s of paper?.sections ?? []) phutTheoDe.set(s.code, Math.max(phutTheoDe.get(s.code) ?? 0, Number(s.minutes) || 0));
  const nguonPhut = [...phutTheoDe.values()].some((m) => m > 0)
    ? [...phutTheoDe].map(([code, minutes]) => ({ code, minutes: minutes || cauTruc.find((p) => p.code === code)?.minutes || 0 }))
    : cauTruc;
  const tongPhut = nguonPhut.reduce(
    (n, p) => n + (p.code === "PO" && (!coPhanNoi || !lamPhanNoi) ? 0 : p.minutes + (p.code === "PO" ? phutChuanBiNoi : 0)), 0);
  /* 18/12: tách phần chuẩn bị Nói ra khỏi tổng để học sinh hiểu vì sao tổng khác số phút trên thẻ đề. */
  const phutChuanBiTinh = coPhanNoi && lamPhanNoi ? phutChuanBiNoi : 0;
  const [sanSang, setSanSang] = useState(false);
  /* Lượt thi hôm nay (120) + hộp cảnh báo trước khi vào thi. */
  const [luot, setLuot] = useState(null);
  const [luotMoi, setLuotMoi] = useState(0);
  const [moHop, setMoHop] = useState(false);
  const [dangMo, setDangMo] = useState(false);
  const [loiMo, setLoiMo] = useState("");
  const [micOk, setMicOk] = useState(false);
  useEffect(() => {
    supabase.rpc("luot_thi_hom_nay").then(({ data }) => { if (data) setLuot(data); });
  }, [moHop, luotMoi]);
  const dongY = async () => {
    setDangMo(true); setLoiMo("");
    const loi = await onStart();
    setDangMo(false);
    if (loi) setLoiMo(loi);
  };
  /* TCF Canada: một nhóm duy nhất, không có tab trình độ. */
  const nhom = useMemo(() => (tcf ? [{ level: levelTcf, de: dsDe }] : nhomTheoTrinhDo(dsDe)), [dsDe, tcf, levelTcf]);
  /* 14/10 (143): tài khoản thường chỉ làm « Đề 1 » mỗi trình độ. Máy chủ chặn thật
     (bat_dau_thi trả CAN_VIP); ở đây chỉ khoá cho rõ và mở đường mua VIP. */
  const coVip = !!(luot?.vip || luot?.khong_gioi_han);
  const [payFor, setPayFor] = useState(null);
  const [payCfg, setPayCfg] = useState(null);
  useEffect(() => { load(PAYMENT_KEY, null).then(setPayCfg).catch(() => {}); }, []);
  const [tabChon, setTab] = useState(null);
  /* Mặc định: trình độ của đề đang chọn, không thì trình độ đầu tiên có đề. */
  const tab = tabChon ?? paper?.level ?? nhom.find((g) => g.de.length)?.level ?? "A1";
  const deTab = nhom.find((g) => g.level === tab)?.de ?? [];

  /* Chưa có đề nào thì nói rõ NGUYÊN NHÂN, đừng hiện một màn hình trống.
     Trạng thái này có thật và hay gặp lúc mới dựng lớp: giáo viên đã soạn bài
     nhưng chưa ghép thành đề, hoặc đã ghép mà chưa bấm phát hành. */
  if (!dangTai && dsDe.length === 0 && !tcf) {
    return (
      <div className="mx-auto max-w-2xl py-10">
        <h1 className="m-0 text-2xl font-extrabold text-ink">{tr("Thi thử DELF", "Examen blanc DELF", "DELF mock exam")}</h1>
        <div className="mt-6 rounded-3xl border border-line bg-surface p-8 text-center">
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

  /* Đổi tab trình độ thì tự chọn đề đầu tiên của tab (09/10). Trước đây bảng
     cấu trúc vẫn hiện đề của tab cũ, nên tab mới trông như « chưa có bài ». */
  const doiTab = (lv) => {
    if (lv !== tab) phat("tiep");
    setTab(lv);
    const dau = nhom.find((g) => g.level === lv)?.de?.[0];
    if (dau && paper?.id !== dau.id) chon(dau.id);
  };
  const deDangChon = deTab.some((e) => e.id === paper?.id) ? paper : null;
  /* 19/12 (chủ dự án): dòng cam kết đọc THOI_GIAN_THI theo tab đang chọn, ngay lập tức, không chờ
     tải đề (trước đó nháy « 1 giờ 55 phút » hay giữ số của tab cũ). Đề lạ không có trong bảng thì
     lùi về phép cộng theo đề (tongPhut) như cũ. Đề đã tải mà không có phần Nói thì không cộng. */
  const chuanTG = THOI_GIAN_THI[tcf ? levelTcf : tab];
  const lamNoiTG = lamPhanNoi && (deDangChon ? coPhanNoi : true);
  const phutLamBai = chuanTG ? chuanTG.examMinutes - (lamNoiTG ? 0 : chuanTG.speakingMinutes) : tongPhut - phutChuanBiTinh;
  const phutChuanBiCK = chuanTG ? (lamNoiTG ? chuanTG.speakingPrepMinutes : 0) : phutChuanBiTinh;
  const phutCamKet = chuanTG ? phutLamBai + phutChuanBiCK : tongPhut;
  const khoaVip = !!deDangChon?.chi_vip && !coVip;
  const MAU_KY = loai === "tcf" ? "from-rose-600 to-orange-500" : loai === "tcf_tp" ? "from-violet-700 to-fuchsia-500" : "from-blue-600 to-indigo-600";
  const canThuMic = coPhanNoi && lamPhanNoi && !micOk;
  const sanSangVao = sanSang && !dangTai && !!deDangChon?.sections?.length && phienThuc === true && !khoaVip && !canThuMic;

  return (
    <div className="mx-auto max-w-3xl px-4 pb-8 pt-0">
      {/* 09/11: màn chờ nằm TRONG vỏ app (có thanh bên), nên bỏ nút « Về trang chủ ». Lúc đang
          làm bài thì phần thi phủ kín màn hình, xem ExamMode. */}
      <div className="flex flex-wrap items-center justify-end gap-3">
        <div className="flex items-center gap-2">
          <NutTieng />
          <Link to="/etudiant/resultats"
            className="inline-flex items-center gap-2 rounded-full border border-solid border-line bg-surface px-4 py-2 text-sm font-bold text-ink no-underline transition-all hover:-translate-y-0.5 hover:border-primary hover:text-primary">
            <Trophy size={15} /> {tr("Kết quả thi của tôi", "Mes résultats", "My results")}
          </Link>
        </div>
      </div>

      {/* ── Khung đầu trang (09/10) ── */}
      {/* Màu khối đầu phân biệt các kỳ thi (chủ dự án): DELF xanh, TCF Canada đỏ như lá phong,
          TCF tout public tím (10/11). */}
      <header className={`mcf-cau-vao relative mt-3 overflow-hidden rounded-3xl bg-gradient-to-br p-6 text-white ${loai === "tcf" ? "from-rose-700 via-red-600 to-orange-500 shadow-[0_20px_50px_rgba(220,38,38,0.3)]" : loai === "tcf_tp" ? "from-violet-800 via-purple-600 to-fuchsia-500 shadow-[0_20px_50px_rgba(147,51,234,0.3)]" : "from-blue-700 via-primary to-indigo-600 shadow-[0_20px_50px_rgba(37,99,235,0.3)]"}`}>
        <span aria-hidden className="absolute -right-12 -top-12 h-48 w-48 rounded-full bg-white/10" />
        <span aria-hidden className="absolute -bottom-20 left-1/4 h-44 w-44 rounded-full bg-sky-300/20 blur-2xl" />
        <div className="relative flex items-center gap-4">
          <Leon cam="co-len" size={116} className="mcf-leon-bay shrink-0 drop-shadow-[0_12px_18px_rgba(0,0,0,0.3)] max-sm:h-20 max-sm:w-20" />
          <div className="min-w-0 flex-1">
            <p className="m-0 flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-[0.2em] text-white/80"><ShieldCheck size={14} /> {tr("Phòng thi mô phỏng", "Salle d'examen simulée", "Simulated exam room")}</p>
            <h1 className="m-0 mt-1 text-3xl font-extrabold tracking-tight">{tcf ? `${tr("Thi thử", "Examen blanc", "Mock exam")} ${tenKyThi(levelTcf)}` : tr("Thi thử DELF", "Examen blanc DELF", "DELF mock exam")}</h1>
            <p className="m-0 mt-1 text-sm text-white/85">
              {tr("Một lần duy nhất, có tính giờ, không xem đáp án giữa chừng.", "Une seule fois, chronométré, sans voir les réponses en cours.", "One sitting, timed, no answers shown along the way.")}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {luot?.vip ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/90 px-3 py-1 text-xs font-extrabold text-amber-950"><Crown size={12} /> {tr("VIP: không giới hạn lượt", "VIP : essais illimités", "VIP: unlimited attempts")}</span>
              ) : luot && !luot.khong_gioi_han ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-white/20 px-3 py-1 text-xs font-extrabold">
                  <Timer size={12} /> {tr("Hôm nay còn", "Reste aujourd'hui", "Left today")} {Math.max(0, luot.gioi_han - luot.da_dung)}/{luot.gioi_han} {tr("lượt", "essai(s)", "attempt(s)")}
                </span>
              ) : null}
              <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-extrabold">{tr("Allez, courage !", "Allez, courage !", "Allez, courage!")}</span>
            </div>
          </div>
        </div>
      </header>

      {/* ── Trình độ ── (TCF Canada không chia trình độ) */}
      {/* 15/11 (chủ dự án): ô « Format đề » (và « Quy đổi điểm » của TCF) nằm cùng hàng với tab trình độ. */}
      <div className="mt-6 flex flex-wrap items-center gap-2">
      {!tcf && <div role="tablist" aria-label={tr("Trình độ", "Niveau", "Level")} className="no-scrollbar flex min-w-0 gap-2 overflow-x-auto pb-1">
        {nhom.map((g, k) => {
          const dang = g.level === tab;
          return (
            <button key={g.level} type="button" role="tab" aria-selected={dang} onClick={() => doiTab(g.level)}
              className={`mcf-cau-vao flex shrink-0 cursor-pointer flex-col items-center rounded-2xl border-2 border-solid px-5 py-2.5 font-sans transition-[transform,box-shadow,border-color] duration-200 ${
                dang ? "-translate-y-0.5 border-primary bg-primary text-white shadow-[0_10px_24px_rgba(37,99,235,0.3)]" : "border-line bg-surface text-ink hover:-translate-y-0.5 hover:border-primary/50"}`}
              style={{ animationDelay: `${80 + k * 50}ms` }}>
              <span className="text-lg font-extrabold leading-none">{g.level}</span>
              <span className={`mt-1 text-[11px] font-bold ${dang ? "text-white/80" : "text-soft"}`}>{g.de.length} {tr("đề", "sujet(s)", "exam(s)")}</span>
            </button>
          );
        })}
      </div>}
        <div className={`flex flex-wrap gap-2 ${tcf ? "" : "sm:ml-auto"}`}>
          <FormatDe ma={tcf ? levelTcf : tab} />
          {gioiThieu}
        </div>
      </div>

      {/* ── Danh sách đề ── */}
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {deTab.length === 0 && (
          <div className="flex items-center gap-3 rounded-2xl bg-surface2 px-5 py-4 sm:col-span-2">
            <Leon cam="buon-ngu" size={56} />
            <p className="m-0 text-sm text-soft">{tcf
              ? tr(`Đề thi thử ${tenKyThi(levelTcf)} đang được soạn. Khi giáo viên phát hành đề, nó sẽ hiện ở đây.`, `Les sujets ${tenKyThi(levelTcf)} sont en préparation. Ils apparaîtront ici dès leur publication.`, `${tenKyThi(levelTcf)} mock exams are being prepared. They will appear here once published.`)
              : <>{tr("Chưa có đề", "Aucun sujet", "No exam at level")} {tab} {tr("nào được phát hành.", "publié pour ce niveau.", "published yet.")}</>}</p>
          </div>
        )}
        {/* 15/11 (chủ dự án: thẻ đề đơn điệu): ô số đề lớn màu theo kỳ thi, dòng biểu tượng các kỹ năng có
            trong đề (màu như Format đề), thời lượng bên phải. Đang chọn: viền + nền màu chủ đạo và dấu tích. */}
        {deTab.map((e, k) => {
          const dang = paper?.id === e.id;
          const so = (e.title.match(/Đề\s*(\d+)/) || [])[1] ?? String(k + 1);
          const phu = e.title.replace(/\s*·?\s*Đề\s*\d+\s*:?\s*/, " ").replace(/\s+/g, " ").trim();
          const ma = [...new Set(e.sections.map((x) => x.code))];
          return (
            <button key={e.id} type="button" onClick={() => { phat("bam"); chon(e.id); }} aria-pressed={dang}
              className={`mcf-cau-vao group relative flex cursor-pointer items-center gap-4 overflow-hidden rounded-3xl border-2 border-solid p-3.5 pr-4 text-left font-sans transition-all duration-200 ${
                dang ? "-translate-y-0.5 border-primary bg-primary-soft shadow-[0_14px_30px_rgba(37,99,235,0.2)]" : "border-line bg-surface hover:-translate-y-0.5 hover:border-primary/50 hover:shadow-[0_10px_24px_rgba(15,23,42,0.08)]"}`}
              style={{ animationDelay: `${120 + k * 60}ms` }}>
              <span aria-hidden className={`pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full bg-gradient-to-br ${MAU_KY} opacity-[0.08] transition-opacity group-hover:opacity-15`} />
              <span className={`relative grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-gradient-to-br ${MAU_KY} text-white shadow-[0_8px_18px_rgba(15,23,42,0.2)]`}>
                <span className="text-center leading-none">
                  <span className="block text-[10px] font-extrabold uppercase tracking-[0.15em] text-white/80">{tr("Đề", "Sujet", "Exam")}</span>
                  <span className="mt-0.5 block text-[28px] font-extrabold tabular-nums">{so}</span>
                </span>
              </span>
              <span className="relative min-w-0 flex-1">
                {/* 19/12 (chủ dự án): tên kỳ thi không co lại vì nhãn VIP (« DALF C1 » từng thành « DA… »);
                    chật thì nhãn VIP xuống dòng. Tab trình độ chỉ chuyển dần vị trí, bóng, viền: chuyển dần cả
                    màu chữ lẫn màu nền thì giữa chừng có chữ tối trên nền xanh. */}
                <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <span className="max-w-full shrink-0 truncate whitespace-nowrap text-[15px] font-extrabold text-ink">{phu || tenKyThi(e.level)}</span>
                  {e.chi_vip && (
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-amber-400 px-2 py-0.5 text-[10px] font-extrabold text-amber-950">
                      <Crown size={10} /> {coVip ? "VIP" : tr("Cần VIP", "VIP requis", "VIP only")}
                    </span>
                  )}
                </span>
                <span className="mt-2 flex items-center gap-1">
                  {ma.map((c) => { const I = ICON_KN[c] ?? BookOpen; return <span key={c} title={c} className={`grid h-6 w-6 place-items-center rounded-lg bg-gradient-to-br ${MAU_KN[c] ?? "from-slate-500 to-slate-600"} text-white`}><I size={12} /></span>; })}
                </span>
              </span>
              <span className="relative flex shrink-0 flex-col items-end gap-1">
                {dang
                  ? <span className="mcf-nay grid h-7 w-7 place-items-center rounded-full bg-primary text-white"><CheckCircle2 size={16} /></span>
                  : <span className="h-7 w-7 rounded-full border-2 border-solid border-line-strong" />}
                <span className="inline-flex items-center gap-1 text-xs font-bold tabular-nums text-soft"><Clock size={12} />{e.duration_min ?? 0}′</span>
              </span>
            </button>
          );
        })}
      </div>


      {/* TCF Canada chưa có đề: dừng ở lời báo trên, không hiện cấu trúc, cảnh báo, nút bắt đầu. */}
      {(!tcf || dsDe.length > 0) && <>
      {/* Đề KHÔNG có phần nói, và phải nói ra: nó là 25/100 của kỳ thi thật,
          im lặng ở đây là để học sinh tưởng điểm thi thử dự đoán được điểm
          thật.

          Câu này từng hiện VÔ ĐIỀU KIỆN. Đúng vào lúc viết ra, vì hồi đó chưa
          đề nào có PO — nhưng nó thành lời nói dối ngay khi có đề đầu tiên
          kèm phần nói, và màn hình khẳng định điều ngược hẳn với bảng ngay
          phía trên nó. */}
      {/* 15/11 (chủ dự án): bỏ cảnh báo « đề này không có phần thi nói ». */}

      {paper?.missing?.length > 0 && (
        <p className="m-0 mt-3 flex items-start gap-2 rounded-xl bg-danger-soft p-3 text-xs text-ink">
          <AlertTriangle size={14} className="mt-0.5 shrink-0 text-danger" />
          {/* `missing` ở đây KHÔNG phải "giáo viên quên chọn bài" — đề đã lưu
              thì phần nào cũng có exercise_id. Nó nghĩa là bài được trỏ tới
              hiện KHÔNG ĐỌC ĐƯỢC: bài trả phí mà em chưa mua (RLS 019 giấu
              câu hỏi), hoặc bài vừa bị xoá. Nói đúng nguyên nhân, vì hai
              trường hợp đó cần hai hành động khác nhau. */}
          <span>
            {tr("Không mở được phần", "Impossible d'ouvrir la partie", "Couldn't open part")} <strong>{paper.missing.map((m) => m.code).join(", ")}</strong> {tr("của đề này — bài tương ứng có thể là bài trả phí bạn chưa có quyền, hoặc đã bị gỡ. Báo giáo viên; điểm phần đó sẽ không tính được.", "de ce sujet : l'exercice est peut-être payant ou a été retiré. Prévenez l'enseignant ; cette partie ne pourra pas être notée.", "of this exam: the exercise may be paid or removed. Tell your teacher; this part can't be scored.")}
          </span>
        </p>
      )}

      {/* Bỏ chọn phần nói.
          Chỉ hiện khi đề THẬT SỰ có phần đó — một ô tích cho thứ không tồn tại
          làm người dùng tưởng mình vừa tắt mất cái gì.

          Mặc định BẬT: đề có phần nói thì mặc định làm đủ. Người muốn bỏ tự
          bấm, và khi đó họ biết chính xác mình đang bỏ gì. */}
      {/* 15/11 (chủ dự án): một dòng gọn: ô tích « Làm phần NÓI », tích thì hiện nút thử mic ngay cạnh.
          Thử mic chưa đạt thì khoá nút vào thi (KiemTraMic). */}

      {/* ── KHÔNG CÓ PHIÊN MÁY CHỦ THÌ KHÔNG CHO VÀO ──
          Xem phienMayChu.js. Ngắn gọn: app có đường đăng nhập cũ chỉ lưu tên
          trong trình duyệt, đủ để đi qua RequireRole nhưng KHÔNG có token nào.
          Người đó thi đủ 115 phút và không một dòng nào được ghi.

          Chặn ở CỬA, không báo lỗi ở cuối. Mời ai đó bỏ ra gần hai tiếng rồi
          mới nói "không lưu được gì" là hỏng ở chỗ tệ nhất. */}
      {phienThuc === false && (
        <div className="mt-6 rounded-2xl bg-danger-soft p-4">
          <p className="m-0 flex items-start gap-2 text-sm font-bold text-ink">
            <AlertTriangle size={16} className="mt-0.5 shrink-0 text-danger" />
            {tr("Phiên đăng nhập không còn hiệu lực với máy chủ.", "Votre session n'est plus valide sur le serveur.", "Your session is no longer valid on the server.")}
          </p>
          <p className="m-0 mt-2 text-xs leading-relaxed text-ink">
            {tr("Trình duyệt vẫn nhớ tên bạn, nhưng máy chủ thì không — nên bài làm và bản ghi âm sẽ KHÔNG được lưu, dù màn hình vẫn hiện điểm. Đăng nhập lại rồi quay lại đây; đề vẫn còn nguyên.", "Le navigateur se souvient de vous, mais pas le serveur : vos réponses et enregistrements NE seront PAS sauvegardés. Reconnectez-vous puis revenez ; le sujet est toujours là.", "Your browser remembers you but the server doesn't, so answers and recordings will NOT be saved. Sign in again and come back; the exam is still here.")}
          </p>
          <a href="/login"
            className="mt-3 inline-block rounded-full bg-primary px-5 py-2 text-sm font-bold text-white no-underline">
            {tr("Đăng nhập lại", "Se reconnecter", "Sign in again")}
          </a>
        </div>
      )}

      {khoaVip && (
        <div className="mt-6 flex flex-wrap items-center gap-3 rounded-2xl border-2 border-solid border-amber-400 bg-warn-soft p-4">
          <Crown size={22} className="shrink-0 text-warn" />
          <p className="m-0 min-w-0 flex-1 text-sm text-ink">
            <strong>{tr("Đề này dành cho thành viên VIP.", "Ce sujet est réservé aux membres VIP.", "This exam is for VIP members.")}</strong>{" "}
            {tr("Tài khoản thường làm được Đề 1 của mỗi trình độ.", "Un compte standard peut passer le Sujet 1 de chaque niveau.", "A standard account can take Exam 1 of each level.")}
          </p>
          <button type="button" onClick={() => setPayFor(goiVip(tr("Gói VIP 1 tháng", "Abonnement VIP 1 mois", "1-month VIP plan")))}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border-0 bg-amber-400 px-4 py-2 font-sans text-sm font-extrabold text-amber-950 hover:bg-amber-300">
            <Crown size={14} /> {tr("Nâng cấp VIP", "Passer VIP", "Upgrade to VIP")}
          </button>
        </div>
      )}
      {payFor && <PaymentModal ex={payFor} student={name} config={payCfg}
        onClose={() => setPayFor(null)} onUnlocked={() => setLuotMoi((x) => x + 1)} />}

      {/* 15/11 (chủ dự án): các lựa chọn trước khi thi gom vào MỘT thẻ, mỗi dòng cùng khuôn: ô biểu
          tượng màu, chữ, công tắc bên phải. Ghi chú nộp sớm là chân thẻ. */}
      {/* 15/11 (chủ dự án): thẻ lựa chọn gọn: mỗi dòng một ô biểu tượng nhỏ nền đậm, chữ ngắn, công tắc bên phải. */}
      <div className="mt-4 max-w-md overflow-hidden rounded-3xl border border-solid border-line bg-surface text-sm text-ink">
        {coPhanNoi && (
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2 border-0 border-b border-solid border-line px-4 py-2.5">
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-primary to-indigo-600 text-white shadow-[0_4px_10px_rgba(37,99,235,0.3)]"><Mic size={15} /></span>
            <span className="min-w-0 flex-1 font-bold">{tr("Làm phần NÓI", "Faire l'ORAL", "Do the SPEAKING part")}</span>
            {lamPhanNoi && <KiemTraMic onKetQua={setMicOk} />}
            <CongTac bat={lamPhanNoi} onDoi={setLamPhanNoi} nhan={tr("Làm phần NÓI", "Faire l'ORAL", "Do the SPEAKING part")} />
          </div>
        )}
        <div className="flex items-center gap-3 px-4 py-2.5">
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-primary to-indigo-600 text-white shadow-[0_4px_10px_rgba(37,99,235,0.3)]"><Timer size={15} /></span>
          <span className="min-w-0 flex-1">
            {/* Bảng chuẩn có số ngay theo tab; chỉ đề ngoài bảng mới phải chờ tải đề. */}
            {!chuanTG && (dangTai || !paper)
              ? <span className="text-soft">{tr("Đang tính thời lượng…", "Calcul de la durée…", "Working out the duration…")}</span>
              : <>
                {tr("Tôi có", "J'ai", "I have")} <strong>{gioPhut(phutCamKet)} {tr("liên tục", "d'affilée", "in a row")}</strong>{tr(", không rời bài thi", ", sans quitter l'examen", ", without leaving the exam")}
                <span className="mt-0.5 block text-xs tabular-nums text-soft">
                  {phutChuanBiCK > 0
                    ? tr(`${phutLamBai}′ làm bài + ${phutChuanBiCK}′ chuẩn bị Nói`, `${phutLamBai}′ d'épreuves + ${phutChuanBiCK}′ de préparation à l'oral`, `${phutLamBai}′ of papers + ${phutChuanBiCK}′ speaking prep`)
                    : tr(`${phutLamBai}′ làm bài, không làm phần Nói`, `${phutLamBai}′ d'épreuves, sans l'oral`, `${phutLamBai}′ of papers, no speaking part`)}
                </span>
              </>}
          </span>
          <CongTac bat={sanSang} onDoi={(v) => { phat(v ? "dung" : "bam"); setSanSang(v); }} nhan={tr("Tôi sẵn sàng", "Je suis prêt(e)", "I'm ready")} />
        </div>
        {/* 14/10 (chủ dự án): báo trước rằng nộp sớm được; phút dư KHÔNG cộng sang phần sau. */}
        <p className="m-0 flex items-center gap-2 border-0 border-t border-solid border-line bg-surface2 px-4 py-2 text-[11.5px] text-soft">
          <Clock size={13} className="shrink-0" />
          {tr("Nộp sớm được, phút dư không cộng sang phần sau.", "Vous pouvez rendre plus tôt ; le temps restant n'est pas reporté.", "You can finish early; leftover time isn't carried over.")}
        </p>
      </div>

      <button type="button"
        disabled={!sanSangVao}
        onClick={() => { phat("bam"); setLoiMo(""); setMoHop(true); }}
        className={`mt-4 inline-flex w-full items-center justify-center gap-2 rounded-2xl border-0 border-b-4 border-solid border-blue-800 bg-gradient-to-r from-primary to-indigo-600 px-6 py-4 font-sans text-base font-extrabold uppercase tracking-wide text-white shadow-[0_14px_30px_rgba(37,99,235,0.35)] transition-all enabled:hover:-translate-y-0.5 enabled:active:translate-y-0.5 enabled:active:border-b-0 disabled:cursor-not-allowed disabled:opacity-40 sm:w-auto sm:px-10 ${sanSangVao ? "mcf-nay" : ""}`}>
        {/* Nút mờ đi mà không nói vì sao là một cánh cửa khoá không biển
            báo. Ba lý do khoá, ba câu khác nhau. */}
        <Timer size={16} /> {dangTai ? tr("Đang tải đề…", "Chargement du sujet…", "Loading exam…")
          : phienThuc === null ? tr("Đang kiểm phiên đăng nhập…", "Vérification de la session…", "Checking your session…")
          : phienThuc === false ? tr("Cần đăng nhập lại", "Reconnexion nécessaire", "Sign-in required")
          : khoaVip ? tr("Cần VIP", "VIP requis", "VIP only")
          : canThuMic ? tr("Thử micro trước", "Testez d'abord le micro", "Test the microphone first")
          : tr("Bắt đầu thi", "Commencer l'examen", "Start the exam")}
      </button>
      {moHop && (
        <HopBatDau tongPhut={phutCamKet} luot={luot} dangMo={dangMo} loi={loiMo}
          onHuy={() => setMoHop(false)} onDongY={dongY} />
      )}
      </>}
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
   khác để nhìn thấy nó — mà đúng ở đây thì mới có ảnh đề bài và consigne. */
function NutTiengThi() {
  const [bat, setBat] = useState(amThanhBat);
  return (
    <button type="button" onClick={() => { const m = !bat; datAmThanh(m); setBat(m); }}
      aria-label={bat ? tr("Tắt âm thanh", "Couper le son", "Mute") : tr("Bật âm thanh", "Activer le son", "Unmute")}
      className="grid h-9 w-9 shrink-0 cursor-pointer place-items-center rounded-full border-0 bg-surface2 text-soft hover:text-ink">
      {bat ? <Volume2 size={16} /> : <VolumeX size={16} />}
    </button>
  );
}

export function PhanThi({ section, attemptId, attemptTheoBai = {}, answers, setAnswers, onDone, onBlur, onDoiBai, examId, onThoat, xemThu = false }) {
  /* Phần nói: đồng hồ = thời gian thi + thời gian chuẩn bị (13/10, bocTham). */
  const phutChuanBi = section.code === "PO" ? Number((section.exercises ?? [section.exercise])[0]?.bocTham?.chuanBi) || 0 : 0;
  const tongPhut = section.minutes + phutChuanBi;
  const [conLai, setConLai] = useState(tongPhut * 60);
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
  /* Câu chưa làm theo từng bài (08/10, theo chủ dự án): hiện trên thanh chuyển
     bài và cảnh báo trước khi nộp phần. Phần nói (PO) không có câu để đếm. */
  const thieuTheoBai = dsBai.map((b) => (b.questions ?? [])
    .map((q, i) => (daLamCau(q, answers) ? null : i + 1)).filter(Boolean));
  const tongThieu = section.code === "PO" ? 0 : thieuTheoBai.reduce((n, a) => n + a.length, 0);
  const [hoiNop, setHoiNop] = useState(false);
  const nopNgay = () => {
    if (doneRef.current) return;
    doneRef.current = true;
    phat("nop");
    setHoiNop(false);
    setDangNop(true);
    onDone(false);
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

  return (
    <div className="de-ban -mx-4 min-h-screen px-2 pb-12 sm:px-6">
      <div className="sticky top-0 z-10 -mx-2 mb-5 flex items-center justify-between gap-4 border-0 border-b border-solid border-[#bbb] bg-white/95 px-4 py-2.5 backdrop-blur sm:-mx-6 sm:px-6" style={{ fontFamily: '"Roboto Condensed", sans-serif' }}>
        <div className="min-w-0 text-[#111]">
          <div className="text-[11px] font-bold uppercase tracking-[.12em] text-[#555]">{capDe} · {tr("Phần", "Épreuve", "Part")} {SO_PHAN[section.code]}</div>
          <div className="truncate text-[15px] font-bold">{TEN_PHAN[section.code] ?? section.label}</div>
        </div>
        {onThoat && (
          <button type="button" onClick={onThoat}
            className="ml-auto h-9 shrink-0 cursor-pointer rounded-md border border-solid border-[#999] bg-white px-4 text-xs font-bold text-[#333] hover:border-[#c00] hover:text-[#c00]">
            {tr("Thoát", "Quitter", "Exit")}
          </button>
        )}
        <NutTiengThi />
        {/* Không nhấp nháy: gây hoảng, không giúp gì thêm. */}
        <div className={`flex shrink-0 items-center gap-2 rounded-md border border-solid border-[#111] bg-white px-3 py-1.5 text-lg font-bold tabular-nums ${conLai <= 60 ? "text-[#c00]" : conLai <= 300 ? "text-[#b45309]" : "text-[#111]"}`}>
          <Clock size={16} /> {dongHo(Math.max(0, conLai))}
        </div>
      </div>

      {/* Chuyển bài trong cùng phần: dạng thẻ hồ sơ, đọc được « đã làm x/y ». */}
      {dsBai.length > 1 && (
        <nav aria-label={tr("Bài trong phần thi", "Exercices de la partie", "Exercises in this part")} className="mx-auto mb-0 flex max-w-[840px] flex-wrap gap-1 px-2" style={{ fontFamily: '"Roboto Condensed", sans-serif' }}>
          {dsBai.map((b, j) => {
            const tong = (b.questions ?? []).length;
            const lam = tong - thieuTheoBai[j].length;
            const dang = j === baiIdx;
            return (
              <button key={b.id} type="button" onClick={() => setBaiIdx(j)} aria-current={dang ? "step" : undefined}
                className={`cursor-pointer rounded-t-md border border-b-0 border-solid px-4 py-2 text-left text-sm font-bold ${dang ? "border-[#111] bg-white text-[#111]" : "border-[#aaa] bg-[#ececec] text-[#555] hover:bg-white"}`}>
                EXERCICE {j + 1} <span className="ml-1 font-normal tabular-nums">{tong ? `· ${lam}/${tong}` : ""}</span>
              </button>
            );
          })}
        </nav>
      )}

      {/* Giấy nháp (14/10): Nghe, Đọc, Viết. Phần nói có nháp riêng lúc chuẩn bị. */}
      {section.code !== "PO" && <GiayNhap khoa={`${examId}:${section.code}`} />}
      <article className="de-giay mx-auto max-w-[840px]">
        {/* TCF (14/11): đầu trang như bản PDF luyện thi « TCF CANADA – COMPRÉHENSION ÉCRITE », không ô số
            phần, không « EXERCICE », không tổng điểm DELF. */}
        {laTcfDe ? (
          <div className="px-5 pt-6 sm:px-10">
            <div className="border-0 border-b border-solid border-[#111] pb-2 text-center text-[15px] font-bold uppercase tracking-wide">{capDe} – {TEN_PHAN[section.code] ?? section.label}</div>
            <div className="mt-2 text-right text-[13px] font-bold uppercase">{TEN_PHAN[section.code] ?? section.label} · {(ex.questions ?? []).length} questions</div>
          </div>
        ) : (
        <div className="de-dau-trang px-6 pb-3 pt-6 text-center text-[13px] uppercase sm:pt-8">DOCUMENT RÉSERVÉ AU CANDIDAT – ÉPREUVES COLLECTIVES</div>
        )}
        <div className={laTcfDe ? "px-3 pb-8 pt-4 sm:px-10" : "px-5 pb-8 pt-6 sm:px-14"}>
          {baiIdx === 0 && !laTcfDe && (
            <div className="mb-7 flex items-center gap-4">
              <span className="de-so-phan grid h-14 w-14 shrink-0 place-items-center text-[34px] font-bold">{SO_PHAN[section.code]}</span>
              <h1 className="m-0 flex-1 text-[30px] font-extrabold leading-tight text-[#111] sm:text-[38px]">{TEN_PHAN[section.code] ?? section.label}</h1>
              {section.code !== "PO" && <span className="shrink-0 text-sm font-bold italic">{diemPhan} points</span>}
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
              với readingText, nên dựng bằng dangerouslySetInnerHTML như Taking.jsx. */}
          {ex.consigne && (
            <div className="mb-5 ml-0 text-[15px] font-bold leading-snug text-[#111] sm:ml-9 [&_em]:font-normal [&_p]:m-0 [&_p+p]:mt-2"
                 dangerouslySetInnerHTML={{ __html: ex.consigne }} />
          )}
          {/* 13/10: MỌI bộ phát của phần này cùng được dựng, chỉ ẩn bài không xem.
              Trước đây đổi bài là gỡ bộ phát bài 1, nên đang nghe bài 1 mà bấm
              sang xem bài 2 thì mất luôn phần nghe (và mất lượt nghe duy nhất).
              Mỗi bộ phát giữ attempt CỦA BÀI ĐÓ (attemptTheoBai). */}
          {dsBai.map((b) => b.audioUrl && (
            <div key={b.id} hidden={b.id !== ex.id} className="mb-6 sm:ml-9">
              <AudioGioiHan src={b.audioUrl} attemptId={attemptTheoBai[b.id] ?? (b.id === ex.id ? attemptId : null)}
                questionId={`ex:${b.id}`} luot={b.ngheKieuThi ? 1 : 2} xemThu={xemThu} />
            </div>
          ))}

          {/* Ảnh đề bài: với bài đọc hiểu, ảnh thường CHÍNH LÀ ngữ liệu.
              13/10 (chủ dự án): phần NGHE không hiện ảnh, như đề thật. */}
          {ex.imageUrl && section.code !== "CO" && (
            <figure className="m-0 mb-6">
              <img src={ex.imageUrl} alt={tr("Tài liệu của bài", "Document de l'exercice", "Exercise document")} loading="lazy"
                className="mx-auto block w-full border border-solid border-[#111] object-contain" />
            </figure>
          )}
          {/* Ngữ liệu đọc: in ra như trang báo trong đề, hai cột, KHÔNG khung cuộn. */}
          {ex.readingText && (
            <div className="de-van mb-8 p-5 text-[15px] leading-[1.45] sm:p-7">
              {/* 14/10: bút tô sáng trên bài đọc (VanBanToSang). */}
              <VanBanToSang key={ex.id} exId={ex.id} html={ex.readingText}
                className="de-van-cot [&_strong:first-child]:block [&_p:first-child]:text-center [&_p:first-child]:text-[20px] [&_p:first-child]:font-bold [&_p:first-child]:[column-span:all] [&_p:first-child]:mb-4" />
            </div>
          )}
          {ex.readingText && section.code !== "PO" && <p className="m-0 mb-5 text-[15px] font-bold sm:ml-9">Répondez aux questions.</p>}

      {/* ── PHẦN NÓI: ghi âm thay cho câu hỏi ──
          Nhận biết theo MÃ phần, không theo "bài này có câu hỏi hay không". */}
      {section.code === "PO" ? (
        /* 13/10: bốc thăm + chuẩn bị trước khi ghi âm (BocThamNoi). */
        <BocThamNoi ex={ex} khoa={`${examId}:${ex.id}`}
          ghiCau={(cauId, giay) => (xemThu ? null : <GhiAmBaiNoi gon nhanXet={false} examId={examId} exerciseId={ex.id} cauId={cauId} gioiHanGiay={giay} />)}>
          {xemThu ? (
            <p className="m-0 rounded-xl border border-dashed border-line p-4 text-sm text-soft">
              {tr("Chế độ xem thử: đây là chỗ học sinh ghi âm bài nói. Ghi âm được tắt để không lưu bản ghi nào.", "Mode aperçu : l'élève s'enregistre ici. L'enregistrement est désactivé.", "Preview mode: students record here. Recording is disabled.")}
            </p>
          ) : (
          <GhiAmBaiNoi examId={examId} exerciseId={ex.id}
            gioiHanGiay={Math.max(60, (section.minutes ?? 15) * 60)} />
          )}
        </BocThamNoi>
      ) : (
      <ol className={`m-0 list-none p-0 leading-snug text-[#111] ${laTcfDe ? "border border-b-0 border-solid border-[#111] font-sans text-[14.5px]" : "space-y-7 text-[15.5px]"}`}>
        {ex.questions.map((q, i) => (
          <React.Fragment key={q.id}>
          {/* 15/10: tiêu đề nhóm câu (« DOCUMENT 1 »…) như tờ đề DELF B2, đọc từ q.nhom. */}
          {q.nhom && q.nhom !== ex.questions[i - 1]?.nhom && (
            <li aria-hidden={false} className={`text-[22px] font-extrabold uppercase leading-none tracking-wide text-[#111] ${i ? "pt-3" : ""}`}>{q.nhom}</li>
          )}
          {laTcfDe && q.type === "qcm" ? cauTCF(q, i) : (
          <li className="flex gap-3" data-cau-id={q.id}>
            {/* Bảng OUI/NON tự đánh số 1 đến 16 từng tiêu chí, không cần số câu ngoài. */}
            {q.type !== "tableau" && <span className="de-tron mt-0.5 grid h-[22px] w-[22px] shrink-0 place-items-center rounded-full text-[12px] font-bold">{i + 1}</span>}
            <div className="min-w-0 flex-1">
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
            <div className="flex gap-3">
              <div className={`m-0 min-w-0 flex-1 whitespace-pre-line ${q.type === "open" && q.thu?.noiDung ? "font-bold" : ""}`}>{choTrong(q.type === "vf" ? q.prompt.replace(/\s*Cochez la bonne réponse.*$/s, "") : q.type === "open" && chuSoTu(q, ex.consigne) ? boSoTuCuoi(q.prompt) : q.prompt)}</div>
              {q.type !== "open" && q.type !== "tableau" && <span className="shrink-0 pt-0.5 text-[11.5px] italic">{laTcfDe ? `${diemCauTCF(Math.floor((i * SO_CAU_TCF) / (ex.questions.length || 1)))} pt` : chuDiem(diemCauHien(q))}</span>}
            </div>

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
                <textarea lang="fr" rows={14} value={answers[q.id] ?? ""}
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
            </div>
          </li>)}
          </React.Fragment>
        ))}
      </ol>
      )}

      {/* ── Đi lại giữa các bài TRONG phần này ──
         Chỉ trong cùng một kỹ năng. Nhảy sang CO khi đang làm CE thì đồng hồ
         từng phần mất nghĩa, và bài thi thử thôi dựng lại được kỳ thi thật.

         Câu trả lời nằm ở `answers` của cả buổi thi, khoá theo `question.id`,
         nên đi qua đi lại không mất gì — kể cả khi bài kia đã rời khỏi DOM. */}
      {dsBai.length > 1 && (
        <div className="mt-8 flex items-center gap-2">
          <button type="button" disabled={baiIdx === 0} onClick={() => { setBaiIdx(baiIdx - 1); cuonLenDau(); }}
            className="h-10 cursor-pointer rounded-none border-[1.5px] border-solid border-[#111] bg-white px-4 text-[13px] font-bold uppercase tracking-wide text-[#111] hover:bg-[#f2f2f2] disabled:invisible">◀ Exercice {baiIdx > 0 ? baiIdx : 1}</button>
          <span className="flex-1 text-center text-[13px] italic text-[#444]">Exercice {baiIdx + 1} sur {dsBai.length}</span>
          <button type="button" disabled={baiIdx === dsBai.length - 1} onClick={() => { setBaiIdx(baiIdx + 1); cuonLenDau(); }}
            className="h-10 cursor-pointer rounded-none border-[1.5px] border-solid border-[#111] bg-[#111] px-4 text-[13px] font-bold uppercase tracking-wide text-white hover:bg-[#333] disabled:invisible">Exercice {Math.min(baiIdx + 2, dsBai.length)} ▶</button>
        </div>
      )}

      {/* ══ VÌ SAO PHẢI CHẶN BẤM LẦN THỨ HAI ══
       *
       * `onDone` là `xongPhan`, và nó `await gradeRemote(...)` — một vòng gọi
       * mạng — TRƯỚC khi chuyển sang phần kế. Suốt quãng chờ đó, nút vẫn bấm
       * được và màn hình không đổi gì.
       *
       * Người sốt ruột bấm thêm bốn lần thì `xongPhan` chạy năm lần cho CÙNG
       * một phần, và mỗi lần nối thêm một bản ghi vào `ketQua`. Kết quả thật đã
       * gặp: năm thẻ CO giống hệt nhau, tổng 47,5/150 thay vì 9,5/75.
       *
       * `doneRef` trước đây chỉ được ĐẶT ở đây chứ không được ĐỌC — nó chỉ chặn
       * đồng hồ bắn `onDone` lần nữa, không chặn ngón tay. */}
      <button type="button" disabled={doneRef.current}
        onClick={() => { if (doneRef.current) return; if (tongThieu > 0) setHoiNop(true); else nopNgay(); }}
        className="mt-10 cursor-pointer rounded-none border-0 bg-[#111] px-6 py-3 text-sm font-bold uppercase tracking-wide text-white
                   disabled:cursor-not-allowed disabled:bg-surface2 disabled:text-soft disabled:shadow-none">
        {dangNop ? tr("Đang nộp…", "Envoi…", "Submitting…") : tr("Nộp phần này", "Terminer cette partie", "Finish this part")}
      </button>

        </div>
        <div className="de-chan-trang mx-5 flex items-center justify-between py-3 text-[12px] sm:mx-14">
          <strong>FRACILE</strong>
          <span><strong>{capDe}</strong> tout public</span>
          <span className="tabular-nums">Page {baiIdx + 1} sur {dsBai.length}</span>
        </div>
      </article>

      {/* 14/11 (chủ dự án): hộp « chưa làm xong » cùng kiểu TỜ ĐỀ: giấy trắng chữ đen cố định (như
          .de-giay, không đảo theo nền tối), góc vuông, chữ Roboto Condensed, nút đen in hoa như
          « Nộp phần này ». */}
      {hoiNop && (
        <div role="dialog" aria-modal="true" aria-labelledby="mcf-hoi-nop" className="fixed inset-0 z-[300] grid place-items-center bg-black/55 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md border-2 border-solid border-[#111] bg-white text-[#111] shadow-2xl" style={{ fontFamily: '"Roboto Condensed", sans-serif' }}>
            <div className="flex items-center gap-2 bg-[#111] px-5 py-2.5 text-white">
              <AlertTriangle size={18} aria-hidden="true" />
              <h2 id="mcf-hoi-nop" className="m-0 text-[15px] font-bold uppercase tracking-wide">{tr("Bạn chưa làm xong phần này", "Vous n'avez pas terminé cette partie", "You haven't finished this part")}</h2>
            </div>
            <div className="px-5 pb-5 pt-4">
              <p className="m-0 text-[15px] leading-snug">{tr("Còn", "Encore", "There are")} <strong>{tongThieu} {tr("câu", "question(s)", "question(s)")}</strong> {tr("chưa trả lời. Nộp rồi thì không quay lại phần này được.", "sans réponse. Une fois rendue, vous ne pourrez plus revenir.", "unanswered. Once submitted you can't come back.")}</p>
              <ul className="m-0 mt-3 list-none border border-b-0 border-solid border-[#111] p-0">
                {thieuTheoBai.map((ds, j) => ds.length ? (
                  <li key={j} className="border-0 border-b border-solid border-[#111]">
                    <button type="button" onClick={() => { setBaiIdx(j); setHoiNop(false); cuonLenDau(); }}
                      className="flex w-full cursor-pointer items-center gap-3 rounded-none border-0 bg-white px-3 py-2 text-left text-[14.5px] text-[#111] hover:bg-[#f2f2f2]" style={{ fontFamily: "inherit" }}>
                      <strong className="shrink-0 uppercase">{dsBai.length > 1 ? tr(`Bài ${j + 1}`, `Exercice ${j + 1}`, `Exercise ${j + 1}`) : tr("Câu", "Questions", "Questions")}</strong>
                      <span className="min-w-0 flex-1 truncate text-[#444]">{dsBai.length > 1 ? tr("câu ", "questions ", "questions ") : ""}{ds.join(", ")}</span>
                      <span className="shrink-0 text-[13px] font-bold underline underline-offset-2">{tr("Đến làm", "Y aller", "Go")} ▸</span>
                    </button>
                  </li>
                ) : null)}
              </ul>
              <div className="mt-5 flex flex-wrap justify-end gap-2">
                <button type="button" onClick={nopNgay}
                  className="cursor-pointer rounded-none border-2 border-solid border-[#111] bg-white px-5 py-2.5 text-[13px] font-bold uppercase tracking-wide text-[#111] hover:bg-[#f2f2f2]" style={{ fontFamily: "inherit" }}>{tr("Vẫn nộp", "Rendre quand même", "Submit anyway")}</button>
                <button type="button" onClick={() => { const k = thieuTheoBai.findIndex((d) => d.length); if (k >= 0) setBaiIdx(k); setHoiNop(false); cuonLenDau(); }}
                  className="cursor-pointer rounded-none border-2 border-solid border-[#111] bg-[#111] px-5 py-2.5 text-[13px] font-bold uppercase tracking-wide text-white hover:opacity-90" style={{ fontFamily: "inherit" }}>{tr("Quay lại làm tiếp", "Reprendre", "Go back")}</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ─────────────────────────── Kết quả ─────────────────────────── */

function KetQua({ sections, blurCount, onLai }) {
  const [xemLai, setXemLai] = useState(false);
  const idsXemLai = sections.flatMap((s) => s.attemptIds ?? []);
  /* Có phần nào KHÔNG lưu được lên máy chủ không.
   *
   * Không gộp vào `verdict`: điểm và "có lưu được không" là hai câu hỏi khác
   * nhau, và trộn chúng thì một buổi thi mất trắng sẽ hiện thành điểm thấp —
   * sai theo hướng nguy hiểm nhất, vì học sinh sẽ đi làm lại bài thay vì đăng
   * nhập lại. */
  const mat = sections.some((s) => s.luuDuoc === false);

  const v = verdict(sections);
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
            : null}>
        {/* Chưa chấm hết thì KHÔNG đoán. */}
        {v.passed === null && (
          <p className="m-0 mt-2 rounded-xl bg-white/20 px-3 py-2 text-xs font-semibold">
            {tr("Còn", "Encore", "There are")} {v.pending.map((p) => p.code).join(", ")} {tr("chưa có điểm. AI sẽ chấm bài viết; phần nói bạn tự chấm (có AI gợi ý) ở « Kết quả thi ».", "n'a pas de note. L'écrit est corrigé par l'IA ; l'oral s'auto-évalue dans « Mes résultats ».", "has no score yet. Writing is AI-graded; you self-assess speaking in « My results ».")}
          </p>
        )}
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

      {blurCount > 0 && (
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
function KetQuaTCF({ sections, blurCount, onLai, level = "TCF" }) {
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
                  ? <NhanXetTCF attemptId={s.attemptId} />
                  : <p className="m-0 mt-3 text-xs text-soft">{tr("Phần này chưa có điểm.", "Pas encore de note.", "No score yet.")}</p>
              )}
            </div>
          );
        })}
      </div>
      {blurCount > 0 && (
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
  const [hopThoat, setHopThoat] = useState(false);
  const navigate = useNavigate();
  useGiuPhongThi(buoc === "thi", () => setHopThoat(true));
  useEffect(() => {
    if (buoc === "xong" && luotId.current) {
      supabase.rpc("ket_thuc_thi", { p_luot: luotId.current, p_xong: true }).then(() => {});
      luotId.current = null;
    }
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
    () => gomTheoKyNang(paper?.sections).filter((k) => lamPhanNoi || k.code !== "PO"),
    [paper, lamPhanNoi]);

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
  const batDau = async () => {
    const { data, error } = await supabase.rpc("bat_dau_thi", { p_exam_id: paper?.id ?? null });
    if (error) return tr("Không kết nối được máy chủ, chưa mở được bài thi. Thử lại sau giây lát.", "Serveur injoignable, examen non ouvert. Réessayez dans un instant.", "Can't reach the server; exam not opened. Try again shortly.");
    if (data?.ma === "CAN_VIP") return tr("Đề này dành cho thành viên VIP. Tài khoản thường làm được Đề 1 của mỗi trình độ.", "Ce sujet est réservé aux membres VIP. Un compte standard peut passer le Sujet 1 de chaque niveau.", "This exam is for VIP members. A standard account can take Exam 1 of each level.");
    if (!data?.ok) return data?.ma === "HET_LUOT"
      ? tr("Bạn đã dùng hết 2 lượt thi hôm nay. Hãy quay lại vào ngày mai.", "Vous avez utilisé vos 2 essais d'aujourd'hui. Revenez demain.", "You've used today's 2 attempts. Come back tomorrow.")
      : tr("Không mở được bài thi. Hãy đăng nhập lại.", "Impossible d'ouvrir l'examen. Reconnectez-vous.", "Couldn't open the exam. Please sign in again.");
    luotId.current = data.luot_id;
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

  const xongPhan = async () => {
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
        try { sessionStorage.removeItem(khoaBoc(khoa)); } catch { /* */ }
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
      code: k.code, points: k.points, exerciseId: k.exercises[0]?.id, attemptId: attemptDau,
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
    return createPortal(<div id="mcf-phong-thi" data-che-do-thi className="mcf-scroll fixed inset-0 z-[90] overflow-y-auto bg-bg px-4">
      <PhanThi key={khoi[idx].code} section={khoi[idx]} examId={paper?.id}
      attemptId={attemptId} attemptTheoBai={attemptTheoBai.current}
      answers={answers} setAnswers={setAnswers} onDone={xongPhan}
      onDoiBai={setBaiHienTai}
      onThoat={() => setHopThoat(true)}
      onBlur={() => setBlurCount((n) => n + 1)} />
      {hopThoat && <HopThoat onO={() => setHopThoat(false)} onThoat={thoatThi} />}
    </div>, document.body);
  }
  if (LA_TCF(paper?.level)) return <KetQuaTCF sections={ketQua} blurCount={blurCount} level={paper.level}
    onLai={() => { setPaper(null); setBuoc("cho"); }} />;
  return <KetQua sections={ketQua} blurCount={blurCount}
    onLai={() => { setPaper(null); setBuoc("cho"); }} />;
}
