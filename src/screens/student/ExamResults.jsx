import { coBaiNoi } from "../../shared/baiNoi.js";
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ShieldCheck, Trophy, Clock, MessageSquare, ClipboardCheck, PenLine, ArrowLeft, SearchCheck, RotateCcw, ChevronDown, ChevronUp, LayoutGrid, Grid3x3, CalendarCheck, Medal, Target, EyeOff, Sparkles } from "lucide-react";
import PESelfEvaluation from "./PESelfEvaluation.jsx";
import POSelfEvaluation from "./POSelfEvaluation.jsx";
import DaiDauTrang from "../../shared/DaiDauTrang.jsx";
import { Mic, TrendingUp, TrendingDown, ArrowRight } from "lucide-react";
import { loadMyExamResults } from "../../shared/examResults.js";
import { NGUONG_PHAN, NGUONG_TONG } from "../exam/examPaper.js";
import { chamChinhThuc } from "../../shared/chamPeAI.js";
import NhanXetAI from "./NhanXetAI.jsx";
import BaiVietMau from "./BaiVietMau.jsx";
import NhanXetCauNgan from "./NhanXetCauNgan.jsx";
import NhanXetTCF from "../exam/NhanXetTCF.jsx";

import XemLaiBaiThi from "../exam/XemLaiBaiThi.jsx";
import { useChanDoan, BanDoPhanTich, LoTrinhVa, DongTongKet, TomTatLiemChinh } from "../exam/BaoCaoThi.jsx";
import VietLaiPE from "./VietLaiPE.jsx";
import { grilleToRubric, chuanHoaGrille } from "../../shared/grilleRubric.js";
import { tr } from "../../shared/i18n.jsx";
import { supabase } from "../../storageShim.js";
import { Leon } from "../../shared/leon.jsx";
import NutTieng from "../../shared/NutTieng.jsx";
import { BangKetLuan, BangKetQuaTcf, ThanhPhan } from "../exam/KetQuaVisual.jsx";
import { laPeTrong, nenTuChamPe, MA_KHONG_CO_BAI, laTcf, tieuDeLuot, nhanKyThi, nhomKyThi, laLuotBoDo, thongKeKetQua, tomTatTcf, ketLuanDelf, leonKetQua } from "../../shared/ketQuaThi.js";
import { nclcTCF, capTcfTP } from "../../shared/tcfCanada.js";
import NutKhoe from "../../shared/NutKhoe.jsx";
import { theTuLuotThi, theTuPhieu } from "../../shared/theChiaSe.js";
import GoiYNguPhap from "../../shared/GoiYNguPhap.jsx";

/* Gợi ý ôn ngữ pháp theo câu SAI của buổi thi (17/10): answers.correct = false và
 * câu có nhãn point_gram. RLS answers_own chỉ trả câu của chính người xem. */
function GoiYThi({ attemptIds, level }) {
  const [nhan, setNhan] = useState([]);
  useEffect(() => {
    if (!attemptIds?.length) return undefined;
    let huy = false;
    supabase.from("answers").select("questions!inner (point_gram)")
      .in("attempt_id", attemptIds).eq("correct", false).not("questions.point_gram", "is", null)
      .then(({ data }) => { if (!huy) setNhan((data ?? []).map((r) => r.questions?.point_gram).filter(Boolean)); }, () => {});
    return () => { huy = true; };
  }, [attemptIds?.join(",")]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!nhan.length) return null;
  return <div className="flex justify-center"><GoiYNguPhap nhan={nhan} level={level} /></div>;
}

/* Dải đầu trang; tách riêng để /preview.html dựng được (trang thật cần đăng nhập). */
export const DaiDauKetQua = () => (
  <DaiDauTrang kieu="ket_qua" cam="hoc" phai={<NutTieng />}
    tieuDe={tr("Kết quả thi thử", "Résultats des examens blancs", "Mock exam results")}
    moTa={tr("Điểm từng phần và phiếu nhận xét AI cho bài viết.", "Notes par partie et évaluation IA de la production écrite.", "Scores per part and AI feedback on your writing.")} />
);

/* Kết quả thi thử — màn hình của học sinh.
 *
 * Đây là mảnh khép vòng chấm bài. Trước nó, điểm Production écrite và nhận xét
 * của giáo viên nằm trong database mà không có đường nào tới mắt người học —
 * giáo viên ngồi viết nhận xét cho một cái hộp rỗng.
 *
 * ══ VÌ SAO KHÔNG DÙNG LẠI MÀN KẾT QUẢ NGAY SAU KHI NỘP ══
 *
 * Màn hình đó tính điểm tại chỗ rồi vứt đi, và lúc đó phần PE còn "chờ chấm".
 * Điểm thật của PE chỉ có sau khi giáo viên chấm, có thể vài ngày sau. Nên ở
 * đây tổng điểm được tính LẠI mỗi lần mở, từ hai nguồn — máy chấm và người
 * chấm. Xem shared/examResults.js.
 */

const ngay = (iso) => {
  if (!iso) return "";
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? "" : d.toLocaleDateString("vi-VN", {
    day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit",
  });
};

/* Mức của một phần TCF: TCF Pháp theo CECRL (FEI), TCF Canada theo NCLC (IRCC; MS không có NCLC). */
function mucTcf(s) {
  if (s.level === "TCF_TP") {
    const c = capTcfTP(s.code, s.score);
    return c ? `${tr("Trình độ", "Niveau", "Level")} ${c}` : c === "" ? tr("Chưa đạt A1", "A1 non atteint", "A1 not reached") : null;
  }
  const n = s.code === "MS" ? null : nclcTCF(s.code, s.score);
  return n == null ? null : n >= 4 ? `NCLC ${n}` : tr("Dưới NCLC 4", "Sous NCLC 4", "Below CLB 4");
}

function Phan({ s, onTuCham, onVietLai, gon = false }) {
  /* 22/12 (Phần 3): mỗi phần có trạng thái AI riêng (`s.aiLoi`): "HET_LUOT", "KHONG_CO_BAI" (0 chữ / 0 bản
     ghi, không gọi AI), "LOI" (AI hỏng, có nút Chấm lại), không có = đang chấm. Không còn kẹt « AI đang chấm… ». */
  const hetLuot = tr("Hết lượt AI chấm · khi có lượt mới, mở lại trang này để chấm", "Plus de correction IA · rouvrez cette page dès que de nouveaux essais sont disponibles", "No AI grading left · reopen this page once you have new uses");
  const em = tr("Chưa có nhận xét AI · bạn có thể tự chấm theo grille hoặc bấm Chấm lại", "Pas encore d'avis IA · auto-évaluez-vous avec la grille ou relancez", "No AI feedback yet · self-assess with the grid or retry");
  const choCham = s.score != null ? null
    : laPeTrong(s) ? tr("Chưa nộp bài viết", "Aucune production écrite", "No writing submitted")
    : s.aiLoi === "HET_LUOT" ? hetLuot
    : s.aiLoi === "KHONG_CO_BAI" ? (s.po ? tr("Không có bản ghi âm", "Aucun enregistrement", "No recording") : tr("Chưa có bài làm", "Aucune production", "Nothing submitted"))
    : s.aiLoi ? em
    : s.po || s.choCham ? tr("AI đang chấm…", "Correction IA en cours…", "AI grading…")
    : tr("chưa có điểm", "pas encore de note", "no score yet");
  return (
    <li className="list-none">
    {/* TCF: không có vạch ngưỡng 5 (đó là luật DELF); dòng phụ là mức NCLC / CECRL của phần. */}
    <ThanhPhan code={s.code} score={s.score} points={s.points} nguong={s.points && !s.laTcf ? NGUONG_PHAN : null} choCham={choCham}
      phu={s.laTcf && s.score != null ? mucTcf(s) : null}>
      {!gon && <NoiDungPhan s={s} onTuCham={onTuCham} onVietLai={onVietLai} />}
    </ThanhPhan>
    </li>
  );
}

/* Phần có phiếu nhận xét / tự chấm / câu trả lời ngắn để hiện ở tab « Tổng quan & Nhận xét AI ». */
const coNoiDung = (s) => laPeTrong(s) || (s.laTcf && (s.code === "PE" || s.code === "PO") && !!s.attemptDau)
  || (!s.laTcf && !!s.po) || (s.cauNgan?.length > 0) || (!s.laTcf && s.pe?.length > 0);

/* Phiếu nhận xét của một phần (tách khỏi thanh điểm 22/12 để thanh điểm xếp lưới gọn). */
/* Phần Viết bỏ trống (22/12, Phần 3): MỘT khối, thay cho một phiếu « bỏ trống » + hai nút cho từng tâche. */
function KhoiPeTrong({ s }) {
  const dieuHuong = useNavigate();
  const duong = s.level === "TCF_TP" ? "/etudiant/tcf-phap" : s.level === "TCF" ? "/etudiant/tcf-canada" : "/etudiant/examen";
  return (
    <div className="mt-2 flex flex-wrap items-center gap-3 rounded-2xl border border-dashed border-line bg-surface p-4">
      <PenLine size={18} className="shrink-0 text-soft" aria-hidden="true" />
      <p className="m-0 min-w-0 flex-1 text-sm text-ink">{tr("Bạn chưa nộp nội dung cho phần Viết ở lượt thi này.", "Vous n'avez rien rédigé pour la production écrite lors de cette épreuve.", "You didn't submit any writing in this sitting.")}</p>
      {s.examId && (
        <button type="button" onClick={() => dieuHuong(duong, { state: { moSanh: { id: s.examId, kyNang: "PE" } } })}
          className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border-0 bg-primary px-4 py-2 font-sans text-sm font-extrabold text-on-primary hover:opacity-90">
          <span aria-hidden>✍️</span> {tr("Luyện viết đề này ngay", "M'entraîner sur ce sujet", "Practise this writing now")}
        </button>
      )}
    </div>
  );
}

function NoiDungPhan({ s, onTuCham, onVietLai, khoe = null }) {
  if (laPeTrong(s)) return <KhoiPeTrong s={s} />;
  return (
    <>
      {s.aiLoi && s.aiLoi !== "HET_LUOT" && s.aiLoi !== "KHONG_CO_BAI" && s.score == null && s.chamLai && (
        <p className="m-0 mt-2 flex flex-wrap items-center gap-2 rounded-xl bg-surface2 p-3 text-xs text-soft">
          <span className="min-w-0 flex-1">{tr("Chưa có nhận xét AI. Bạn có thể tự chấm theo grille hoặc bấm Chấm lại.", "Pas encore d'avis de l'IA. Auto-évaluez-vous avec la grille ou relancez la correction.", "No AI feedback yet. Self-assess with the grid or retry.")}</span>
          <button type="button" onClick={s.chamLai}
            className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-lg border-0 bg-primary-soft px-2.5 py-1 font-sans text-xs font-bold text-primary hover:bg-primary/15">
            <RotateCcw size={12} /> {tr("Chấm lại", "Relancer", "Retry")}
          </button>
        </p>
      )}
      {/* Nhận xét và điểm từng tiêu chí. Đây là lý do màn hình này tồn tại —
          con số một mình không dạy được gì, "Cohérence 1/3" mới chỉ đúng chỗ
          cần sửa. */}
      {/* Phần nói (12/10): tự chấm theo grille PO chính thức, AI gợi ý. */}
      {/* TCF (14/11): Viết, Nói chấm bằng AI theo thang /20 của FEI; chưa có phiếu thì tự chấm khi mở. */}
      {s.laTcf && (s.code === "PE" || s.code === "PO") && s.attemptDau && (
        <NhanXetTCF attemptId={s.attemptDau} khoe={khoe}
          ban={s.tcfCham ? { ketQua: s.tcfCham.ket_qua, diem: s.tcfCham.diem, cap: s.tcfCham.cap, nclc: s.tcfCham.nclc, level: s.tcfCham.level } : null}
          deThi={{ noi: s.code === "PO", examId: s.examId, exerciseId: s.exerciseId }} />
      )}
      {!s.laTcf && s.po && (
        <button type="button" onClick={() => onTuCham({ loai: "po", po: s.po, exerciseId: s.exerciseId, consigne: s.consigne })}
          className="mt-2 flex w-full cursor-pointer items-center gap-2 rounded-lg border-0 bg-surface px-3 py-2.5 text-left font-sans text-xs font-bold text-ink transition hover:bg-primary-soft">
          <Mic size={13} className="shrink-0 text-primary" aria-hidden="true" />
          {s.score != null
            ? (s.po.nguon === "ai" ? tr("AI đã chấm: xem chi tiết hoặc tự chấm lại", "Noté par l'IA : voir ou s'auto-évaluer", "AI-graded: review or self-assess") : tr("Xem lại / sửa bản tự chấm phần nói", "Revoir mon auto-évaluation orale", "Review my speaking self-assessment"))
            : tr("Tự chấm phần nói (AI gợi ý)", "M'auto-évaluer à l'oral (suggestions IA)", "Self-assess speaking (AI suggestions)")}
          <span className="ml-auto font-normal text-soft">{s.po.cap} · 25 {tr("điểm", "points", "points")}</span>
        </button>
      )}
      {/* 12/11: nhận xét AI cho câu trả lời ngắn của phần Đọc (C1, loại court). */}
      <NhanXetCauNgan ds={s.cauNgan} />
      {!s.laTcf && s.pe.map((p, i) => (
        <div key={i} className="mt-2 space-y-2">
          {/* Bản tự chấm — hiện RIÊNG, không cộng vào điểm phần thi.
              Tự chấm không phải điểm: gộp chung thì một em rộng tay với chính
              mình sẽ thấy "Đạt" trên màn hình và tin vào đó. */}
          {p.selfScore != null && (
            <p className="m-0 flex items-start gap-2 rounded-lg bg-surface p-2.5 text-xs text-soft">
              <ClipboardCheck size={13} className="mt-0.5 shrink-0 text-primary" />
              <span>
                {tr("Bạn tự chấm:", "Votre auto-évaluation :", "Your self-assessment:")} <strong className="text-ink">{p.selfScore}/{p.max}</strong>.
                {p.score == null && tr(" Đây là ước lượng của chính bạn, chưa phải điểm chính thức.", " C'est votre propre estimation, pas une note officielle.", " This is your own estimate, not an official score.")}
              </span>
            </p>
          )}

          {/* Chưa ai chấm → mời tự chấm.
              Trước đây bảng tự chấm dựng THẲNG ở đây, bên trong thẻ này. Nhưng
              trang kết quả rộng max-w-2xl, mà bố cục chia đôi cần cả chiều
              rộng để bài viết nằm cạnh thang chấm — nhồi vào đây thì hai cột
              thành hai cột giấy hẹp và mất đúng cái lợi của nó.

              Nên nó mở ra thành một màn riêng chiếm cả trang. Không thêm route:
              vẫn là màn kết quả, chỉ đổi thứ đang hiện — thêm route thì phải
              đụng navItems và check:nav, cho một màn không nằm ở thanh bên. */}
          {p.answerId && p.score == null && p.loai !== "formulaire" && (
            <button
              type="button"
              onClick={() => onTuCham({
                answerId: p.answerId, questionId: p.questionId,
                level: s.level, deBai: p.prompt, baiLam: p.raw,
                daCo: p.selfBreakdown,
                /* Thang riêng của đề, nếu giáo viên có soạn. null thì
                   PESelfEvaluation tự dựng thang chuẩn theo level. */
                rubric: s.grille,
                boiCanh: s.consigne,
              })}
              className="flex w-full items-center gap-2 rounded-lg border-0 bg-surface px-3 py-2.5
                         text-left text-xs font-bold text-ink transition hover:bg-primary-soft"
            >
              <PenLine size={13} className="shrink-0 text-primary" aria-hidden="true" />
              {p.selfScore != null ? tr("Xem lại bản tự chấm", "Revoir mon auto-évaluation", "Review my self-assessment") : tr("Tự chấm bài viết này", "M'auto-évaluer sur cette production", "Self-assess this writing")}
              <span className="ml-auto font-normal text-soft">
                {p.selfScore != null ? tr("sửa được", "modifiable", "editable") : tr(`${s.level} · ${p.max} điểm`, `${s.level} · ${p.max} points`, `${s.level} · ${p.max} points`)}
              </span>
            </button>
          )}

          {p.score != null && p.answerId && (
            <NhanXetAI answerId={p.answerId} level={s.level} feedback={p.feedback} baiLam={p.raw}
              rubric={s.grille ? chuanHoaGrille(s.grille, s.level) : grilleToRubric(s.level)} />
          )}
          {p.answerId && p.loai === "open" && <BaiVietMau answerId={p.answerId} baiLam={p.raw} questionId={p.questionId} />}
          {/* 22/12 (Phần 4): viết lại theo khung dàn ý rồi AI chấm thử bản mới, so với điểm cũ. */}
          {p.score != null && p.answerId && p.loai === "open" && onVietLai && (
            <button type="button" onClick={() => onVietLai(p, s)}
              className="flex w-full cursor-pointer items-center gap-2 rounded-lg border-0 bg-primary-soft px-3 py-2.5 text-left font-sans text-xs font-extrabold text-primary transition hover:bg-primary/15">
              <PenLine size={13} className="shrink-0" aria-hidden="true" />
              {tr("Viết lại để cải thiện điểm", "Réécrire pour améliorer ma note", "Rewrite to improve my score")}
              <span className="ml-auto font-normal text-soft">{tr("viết tự do hoặc theo khung", "libre ou guidé", "free or guided")}</span>
            </button>
          )}

          {p.selfBreakdown && typeof p.selfBreakdown === "object" && (
            <ul className="m-0 list-none space-y-1 p-0">
              {Object.entries(p.selfBreakdown)
                .filter(([, v]) => v && typeof v === "object" && "note" in v)
                .map(([k, v]) => (
                  <li key={k} className="flex items-baseline justify-between gap-3 rounded-lg bg-surface px-2.5 py-1.5 text-xs">
                    <span className="min-w-0 text-ink">
                      {v.label ?? k}
                      {v.justification && (
                        <span className="block text-soft">{v.justification}</span>
                      )}
                    </span>
                    <span className="shrink-0 font-bold tabular-nums text-ink">
                      {v.note}<span className="text-soft">/{v.max}</span>
                    </span>
                  </li>
                ))}
            </ul>
          )}
        </div>
      ))}
    </>
  );
}

/* Huy hiệu « Thi Liêm Chính » (22/12, migration 304): lượt thi cực căng đạt luật huy hiệu.
   Buổi thi ở đây gom từ attempts, còn huy hiệu nằm ở luot_thi: khớp theo đề + mốc nộp phần
   cuối nằm trong khoảng của lượt (kèm 10 phút cho lần ghi ket_thuc đến muộn). */
function coHuyHieu(s, ds) {
  if (!s.examId || !s.at || !ds?.length) return false;
  const t = Date.parse(s.at);
  return ds.some((l) => l.exam_id === s.examId && Date.parse(l.bat_dau) <= t
    && t <= (l.ket_thuc ? Date.parse(l.ket_thuc) : Date.now()) + 10 * 60 * 1000);
}

/* « Viết lại để cải thiện điểm » cần bản cham-pe có chế độ `vietLai` (22/12). Bản cũ trên máy chủ sẽ coi
   lời gọi đó là « gợi ý chấm » thường và GHI một phiếu pe_ai_goi_y cho bài gốc, nên nút tắt cho tới khi
   `npx supabase functions deploy cham-pe` xong. Deploy rồi thì đổi thành true. */
const VIET_LAI_SAN_SANG = true;

/* Lượt luot_thi cực căng khớp với buổi thi (cùng luật khớp với coHuyHieu). */
function luotCuaBuoi(s, ds) {
  if (!s.examId || !s.at || !ds?.length) return null;
  const t = Date.parse(s.at);
  return ds.find((l) => l.exam_id === s.examId && Date.parse(l.bat_dau) <= t
    && t <= (l.ket_thuc ? Date.parse(l.ket_thuc) : Date.now()) + 10 * 60 * 1000) ?? null;
}

const TEN_PHAN = () => ({ CO: tr("Nghe", "CO", "Listening"), CE: tr("Đọc", "CE", "Reading"), MS: tr("Cấu trúc", "Structures", "Structures"), PE: tr("Viết", "PE", "Writing"), PO: tr("Nói", "PO", "Speaking") });

/* Pill chế độ thi (22/12): từ luot_thi khớp với buổi thi. Lượt cũ không khớp được dòng nào thì không hiện gì. */
function PillCheDo({ luot, toi = false }) {
  if (!luot?.che_do) return null;
  if (luot.che_do !== "cuc_cang") {
    return <span className={`inline-flex shrink-0 items-center whitespace-nowrap rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${toi ? "bg-white/20 text-white" : "bg-surface2 text-soft"}`}>{tr("Thi tiêu chuẩn", "Épreuve standard", "Standard mode")}</span>;
  }
  const suCo = (luot.roi_tab ?? 0) + (luot.thoat_toan_man ?? 0);
  const goi = suCo === 0 && !luot.tu_nop
    ? tr("Không rời tab, không thoát toàn màn hình.", "Aucune sortie d'onglet ni du plein écran.", "No tab switch or full-screen exit.")
    : tr(`Rời tab ${luot.roi_tab ?? 0} lần · thoát toàn màn hình ${luot.thoat_toan_man ?? 0} lần`, `Onglet quitté ${luot.roi_tab ?? 0} fois · plein écran quitté ${luot.thoat_toan_man ?? 0} fois`, `Left the tab ${luot.roi_tab ?? 0} times · exited full screen ${luot.thoat_toan_man ?? 0} times`);
  return (
    <span title={goi} className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full bg-gradient-to-r from-indigo-700 to-primary px-2.5 py-0.5 text-[11px] font-extrabold text-white">
      <span aria-hidden>🛡️</span> {tr("Phòng thi giám sát", "Salle surveillée", "Proctored room")}
    </span>
  );
}

/* Điểm tổng / bậc nổi bật của một lượt, cho thẻ thu gọn. */
function DiemNoiBat({ s }) {
  if (laTcf(s.level)) {
    const tt = tomTatTcf(s.sections, s.level);
    const chu = tt.loai === "tp"
      ? (tt.diemChung == null ? "–" : `${tt.diemChung}/699${tt.cap ? ` · ${tt.cap}` : ""}`)
      : (tt.nclcChung == null ? "–" : tt.nclcChung >= 4 ? `NCLC ${tt.nclcChung}` : tr("< NCLC 4", "< NCLC 4", "< CLB 4"));
    return <span className="shrink-0 whitespace-nowrap text-base font-extrabold tabular-nums text-primary">{chu}</span>;
  }
  const mau = s.passed === true ? "text-ok" : "text-ink";
  return <span className={`shrink-0 whitespace-nowrap text-base font-extrabold tabular-nums ${mau}`}>{String(s.total ?? 0).replace(".", ",")}<span className="text-xs text-soft">/{s.maxScored || 0}</span></span>;
}

export function Luot({ s, onTuCham, i = 0, liemChinh = false, luot = null, mo = true, onMo = null, duLieuThu = null }) {
  /* 14/11: « Xem lại bài thi ». 22/12 (Phần 4): Studio Chữa Đề, mở được thẳng tới một câu từ lưới kết quả.
     22/12 (Phần 2): một lượt mở thành báo cáo ba tab, các lượt khác là một hàng thu gọn. */
  const [xemLai, setXemLai] = useState(null);
  const [vietLai, setVietLai] = useState(null);
  const [tab, setTab] = useState("tong");
  /* Báo cáo chẩn đoán chỉ nạp khi lần đầu mở tab 2 hoặc 3, rồi giữ cho cả hai tab. */
  const [daXemPhanTich, setDaXemPhanTich] = useState(false);
  const dl = useChanDoan(s, { bat: mo && daXemPhanTich, duLieu: duLieuThu });
  /* Thi lẻ một kỹ năng (22/12): buổi thi chỉ có MỘT phần được chấm, thì đánh giá theo chính phần đó. */
  const laLe = s.sections.filter((x) => x.code !== "—" && Number(x.points) > 0).length === 1;
  const kl = laTcf(s.level) ? null : ketLuanDelf(s, { laLe, nguongPhan: NGUONG_PHAN });
  const coBai = s.attemptIds?.length > 0 || !!duLieuThu;
  const moStudio = (o) => setXemLai(o ?? {});
  const khoe = theTuLuotThi(s);
  const studio = (
    <>
      {xemLai && <XemLaiBaiThi attemptIds={s.attemptIds} duLieu={duLieuThu} tieuDe={tieuDeLuot(s.title, s.level)}
        khoe={khoe} moTai={xemLai.baiIdx != null ? xemLai : null} onDong={() => setXemLai(null)} />}
      {vietLai && <VietLaiPE p={vietLai.p} s={vietLai.sec} onDong={() => setVietLai(null)} />}
    </>
  );

  if (!mo) {
    const tp = TEN_PHAN();
    return (
      <li className="mcf-cau-vao list-none" style={{ animationDelay: `${Math.min(i, 8) * 50}ms` }}>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-2xl border border-solid border-line bg-surface px-5 py-3.5 transition-all hover:border-primary/40">
          <button type="button" onClick={onMo} aria-expanded={false}
            className="flex min-w-0 flex-1 cursor-pointer flex-wrap items-center gap-x-3 gap-y-1.5 border-0 bg-transparent p-0 text-left font-sans">
            <span className="shrink-0 whitespace-nowrap rounded-lg bg-primary-soft px-2 py-0.5 text-[11px] font-extrabold text-primary">{nhanKyThi(s.level) || tr("Đề cũ", "Ancien sujet", "Old paper")}</span>
            <span className="min-w-0 flex-1 basis-40">
              <span className="block truncate text-sm font-extrabold text-ink">{s.title}</span>
              <span className="block text-xs text-soft">{ngay(s.at)}</span>
            </span>
            <PillCheDo luot={luot} />
            <span className="flex flex-wrap gap-1">
              {s.sections.filter((x) => x.code !== "—").map((x) => (
                <span key={x.code + x.exerciseId} className="whitespace-nowrap rounded-full bg-surface2 px-2 py-0.5 text-[11px] font-bold tabular-nums text-ink" title={tp[x.code] ?? x.code}>
                  {x.code} {x.score == null ? "…" : String(Math.round(x.score * 10) / 10).replace(".", ",")}
                </span>
              ))}
            </span>
            <DiemNoiBat s={s} />
          </button>
          <span className="flex shrink-0 items-center gap-1.5 max-sm:w-full max-sm:justify-end">
            <NutKhoe the={khoe} className="!bg-surface2 !text-ink hover:!text-primary">{tr("Khoe kết quả", "Partager", "Share result")}</NutKhoe>
            {coBai && (
              <button type="button" onClick={() => moStudio({})}
                className="inline-flex cursor-pointer items-center gap-1 whitespace-nowrap rounded-xl border-0 bg-primary-soft px-3 py-1.5 font-sans text-xs font-extrabold text-primary hover:bg-primary/15">
                <SearchCheck size={13} /> {tr("Chữa đề", "Corriger", "Review")}
              </button>
            )}
            <button type="button" onClick={onMo} aria-label={tr("Mở chi tiết", "Ouvrir le détail", "Open details")}
              className="grid h-8 w-8 cursor-pointer place-items-center rounded-full border-0 bg-surface2 text-soft hover:text-ink">
              <ChevronDown size={16} />
            </button>
          </span>
        </div>
        {studio}
      </li>
    );
  }

  const TABS = [
    ["tong", tr("Tổng quan & Nhận xét AI", "Vue d'ensemble & avis IA", "Overview & AI feedback"), LayoutGrid],
    ["ban_do", tr("Bản đồ câu & Phân tích dạng bài", "Carte des réponses & analyse", "Question map & analysis"), Grid3x3],
    ["lo_trinh", tr("Lộ trình vá lỗ hổng", "Parcours de révision", "Gap-closing plan"), CalendarCheck],
  ];
  const chonTab = (k) => { setTab(k); if (k !== "tong") setDaXemPhanTich(true); };
  const coPhieu = s.sections.filter(coNoiDung);
  const onVietLai = VIET_LAI_SAN_SANG ? (p, sec) => setVietLai({ p, sec }) : null;
  return (
    <li className="mcf-cau-vao min-w-0 list-none rounded-3xl border border-solid border-line bg-surface p-4 shadow-[0_8px_30px_rgba(0,0,0,0.04)]">
      {onMo && (
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-extrabold uppercase tracking-wide text-soft">{tr("Báo cáo đang mở", "Rapport ouvert", "Open report")}</span>
          <PillCheDo luot={luot} />
          <button type="button" onClick={onMo} className="ml-auto inline-flex cursor-pointer items-center gap-1 rounded-full border-0 bg-surface2 px-3 py-1 font-sans text-xs font-bold text-soft hover:text-ink">
            {tr("Thu gọn", "Réduire", "Collapse")} <ChevronUp size={14} />
          </button>
        </div>
      )}
      {laTcf(s.level) ? (
        <BangKetQuaTcf tt={tomTatTcf(s.sections, s.level)} tieuDe={tieuDeLuot(s.title, s.level)} phu={ngay(s.at)}
          pill={laLe ? tr("Luyện lẻ 1 kỹ năng", "Une seule compétence", "Single-skill practice") : null}>
          <DongTongKet s={s} nguongPhan={NGUONG_PHAN} kl={{}} />
          <div className="mt-3 empty:hidden"><NutKhoe kieu="trang" the={khoe} /></div>
          <TomTatLiemChinh luot={luot} huyHieu={liemChinh} />
        </BangKetQuaTcf>
      ) : (
        <BangKetLuan diem={s.total} toiDa={s.maxScored} passed={s.passed} tone={kl.tone} cam={leonKetQua(kl.tone)}
          chu={laLe ? (kl.tone === "dat" ? tr("Tốt", "Bien", "Good") : kl.tone === "cung_co" ? tr("Cần củng cố", "À consolider", "Needs work") : kl.tone === "chua" ? tr("Dưới điểm sàn", "Sous le seuil", "Below the floor") : null) : null}
          pill={laLe ? tr("Luyện lẻ 1 kỹ năng", "Une seule compétence", "Single-skill practice") : null}
          tieuDe={tieuDeLuot(s.title, s.level)} phu={ngay(s.at)}>
          <DongTongKet s={s} nguongPhan={NGUONG_PHAN} kl={kl} />
          <div className="mt-3 empty:hidden"><NutKhoe kieu="trang" the={khoe} /></div>
          <TomTatLiemChinh luot={luot} huyHieu={liemChinh} />
        </BangKetLuan>
      )}
      {liemChinh && (
        <p className="m-0 mt-3 inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-indigo-700 to-primary px-3 py-1 text-xs font-extrabold text-white shadow">
          <span aria-hidden>🛡️</span> {tr("Hoàn thành Liêm chính · Chuẩn Hội đồng thi", "Intégrité validée · Conditions officielles", "Integrity completed · Official exam board")}
        </p>
      )}

      {/* ── Ba tab ── */}
      <div role="tablist" className="no-scrollbar mt-4 flex gap-1 overflow-x-auto rounded-2xl bg-surface2 p-1">
        {TABS.map(([k, ten, Icon]) => (
          <button key={k} type="button" role="tab" aria-selected={tab === k} onClick={() => chonTab(k)}
            className={`inline-flex flex-1 shrink-0 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border-0 px-3 py-2 font-sans text-xs font-extrabold transition-colors sm:text-sm ${tab === k ? "bg-surface text-primary shadow-sm" : "bg-transparent text-soft hover:text-ink"}`}>
            <Icon size={15} /> {ten}
          </button>
        ))}
      </div>

      <div className="mt-4">
        {tab === "tong" && (
          <>
            {/* Còn phần chưa chấm thì KHÔNG đoán kết luận. */}
            {!laTcf(s.level) && s.passed === null && s.pending.length > 0 && (
              <p className="m-0 mb-3 text-xs text-soft">
                {tr("Còn", "Encore", "Still")} {s.pending.map((p) => p.code).join(", ")} {tr("chưa có điểm, nên chưa kết luận được.", "n'a pas encore de note, résultat impossible à conclure.", "has no score yet, so no verdict.")}
              </p>
            )}
            <ul className="m-0 grid list-none gap-3 p-0 sm:grid-cols-2 lg:grid-cols-4">
              {s.sections.map((x) => <Phan key={x.code + x.exerciseId} s={x} gon onTuCham={onTuCham} onVietLai={onVietLai} />)}
            </ul>
            {coPhieu.map((x) => (
              <section key={x.code + x.exerciseId} className="mt-4 rounded-2xl border border-solid border-line bg-bg p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="m-0 text-sm font-extrabold text-ink">{tr("Phiếu nhận xét", "Évaluation", "Feedback")} · {TEN_PHAN()[x.code] ?? x.code}</h3>
                  {/* Thi lẻ thì nút ở băng kết quả đã là thẻ của đúng phần này. Phiếu TCF tự có nút vì điểm có thể vừa mới về. */}
                  {!laLe && !x.laTcf && (x.code === "PE" || x.code === "PO") && (
                    <NutKhoe icon={Sparkles} the={theTuPhieu({ code: x.code, level: s.level, de: s.title, diem: x.score, thang: x.points, at: s.at })}>{tr("Tạo thẻ khoe điểm Story", "Créer ma carte story", "Create a story card")}</NutKhoe>
                  )}
                </div>
                <NoiDungPhan s={x} onTuCham={onTuCham} onVietLai={onVietLai} khoe={!laLe || x.score == null ? { code: x.code, de: s.title, at: s.at } : null} />
              </section>
            ))}
            <GoiYThi attemptIds={s.attemptIds} level={s.level} />
            {coBai && (
              <button type="button" onClick={() => moStudio({})}
                className="group mt-4 flex w-full cursor-pointer items-center gap-3 rounded-2xl border-0 bg-gradient-to-r from-primary to-indigo-600 px-4 py-3 text-left font-sans text-white shadow-lg transition hover:-translate-y-0.5 hover:shadow-xl">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white/15"><SearchCheck size={20} /></span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-extrabold">{tr("Chữa đề chi tiết", "Correction détaillée", "Detailed correction")}</span>
                  <span className="block truncate text-xs text-white/80">{tr("Từng câu: bạn chọn gì, đáp án đúng, vì sao, chỗ chứa đáp án trong bài", "Chaque question : votre choix, la bonne réponse, pourquoi, où la trouver", "Every question: your answer, the right one, why, and where to find it")}</span>
                </span>
                <ArrowRight size={18} className="shrink-0 transition-transform group-hover:translate-x-1" />
              </button>
            )}
          </>
        )}
        {tab === "ban_do" && (coBai ? <BanDoPhanTich s={s} dl={dl} onMoStudio={moStudio} /> : <KhongCoBai />)}
        {tab === "lo_trinh" && (coBai ? <LoTrinhVa s={s} dl={dl} onMoStudio={moStudio} /> : <KhongCoBai />)}
      </div>
      {studio}
    </li>
  );
}

function KhongCoBai() {
  return <p className="m-0 text-sm text-soft">{tr("Lượt thi cũ này không lưu bài làm từng câu nên chưa phân tích được.", "Cette ancienne épreuve n'a pas de copie détaillée à analyser.", "This old sitting has no per-question data to analyse.")}</p>;
}

/* Danh sách lịch sử (22/12, Phần 2 « Compact history & tabbed report »): bento số liệu, lọc theo kỳ thi, ẩn
 * lượt bỏ dở (mặc định bật), MỘT lượt hợp lệ gần nhất mở thành báo cáo, các lượt khác là hàng thu gọn.
 * Số đếm ở đây (số đề, số lượt Liêm chính, số lượt đang ẩn) là thứ chủ dự án yêu cầu rõ trong Phần 2. */
export function DanhSachKetQua({ sittings, dsLiemChinh = [], dsLuot = [], onTuCham, duLieuThu = null }) {
  const [loc, setLoc] = useState("tat_ca");
  const [anBoDo, setAnBoDo] = useState(true);
  /* undefined = theo mặc định (lượt hợp lệ gần nhất); null = người dùng đã thu gọn hết. */
  const [moKhoa, setMoKhoa] = useState(undefined);
  const khoa = (st, i) => `${st.examId ?? "cu"}#${st.at}#${i}`;
  const ds = sittings.map((st, i) => ({ st, k: khoa(st, i), boDo: laLuotBoDo(st), lc: coHuyHieu(st, dsLiemChinh) }));
  const theoKy = ds.filter((x) => loc === "tat_ca" || nhomKyThi(x.st.level) === loc);
  const soAn = anBoDo ? theoKy.filter((x) => x.boDo).length : 0;
  const hien = anBoDo ? theoKy.filter((x) => !x.boDo) : theoKy;
  const hopLe = theoKy.filter((x) => !x.boDo);
  const mo = moKhoa === undefined ? (hopLe[0]?.k ?? null) : moKhoa;
  const tk = thongKeKetQua(hopLe.map((x) => x.st), hopLe.filter((x) => x.lc).length);
  const coKy = (n) => ds.some((x) => nhomKyThi(x.st.level) === n);
  const LOC = [["tat_ca", tr("Tất cả", "Tous", "All")], ["delf", "DELF · DALF"], ["tcf_ca", "TCF Canada"], ["tcf_tp", tr("TCF Pháp", "TCF France", "TCF France")]]
    .filter(([k]) => k === "tat_ca" || coKy(k));
  const TP = TEN_PHAN();
  /* 22/12 (chủ dự án: « hơi đơn điệu »): mỗi ô một màu nhấn (chip biểu tượng + quầng màu góc phải), số to,
     rê chuột nhấc nhẹ. Màu qua token (primary, warn, ok, danger), không viết cứng. */
  const Bento = ({ icon: Icon, nhan, chu, phu, nen, mau, children }) => (
    <div className="group relative overflow-hidden rounded-2xl border border-solid border-line bg-surface p-4 transition hover:-translate-y-0.5 hover:shadow-lg">
      <span aria-hidden className={`absolute -right-6 -top-6 h-20 w-20 rounded-full opacity-70 blur-xl ${nen}`} />
      <div className="relative flex items-start gap-3 max-sm:flex-col max-sm:gap-2">
        <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${nen} ${mau}`}><Icon size={19} /></span>
        <div className="w-full min-w-0 flex-1">
          <p className="m-0 text-[11px] font-extrabold uppercase leading-tight tracking-wide text-soft">{nhan}</p>
          {children ?? <p className="m-0 mt-1 text-xl font-extrabold tabular-nums leading-tight text-ink [overflow-wrap:anywhere] sm:text-2xl">{chu}</p>}
          {phu && <p className="m-0 mt-0.5 truncate text-xs text-soft">{phu}</p>}
        </div>
      </div>
    </div>
  );
  return (
    <>
      {/* Trồi lên đè mép sóng của dải đầu. */}
      <div className="relative -mt-12 grid grid-cols-2 gap-3 px-3 sm:px-6 lg:grid-cols-4">
        <Bento icon={ClipboardCheck} nen="bg-primary-soft" mau="text-primary" nhan={tr("Số đề đã hoàn thành", "Sujets terminés", "Papers completed")} chu={tk.soDe} />
        <Bento icon={Medal} nen="bg-warn-soft" mau="text-warn" nhan={tr("Kết quả tốt nhất", "Meilleur résultat", "Best result")} chu={tk.totNhat?.chu ?? "–"} phu={tk.totNhat?.ky} />
        <Bento icon={ShieldCheck} nen="bg-primary-soft" mau="text-primary" nhan={tr("Phòng thi giám sát", "Salle surveillée", "Proctored room")} chu={tk.liemChinh} phu={tr("lượt đạt 🛡️ Liêm chính", "sceau 🛡️ d'intégrité", "🛡️ integrity seals")} />
        <Bento icon={Target} nen="bg-ok-soft" mau="text-ok" nhan={tr("Mạnh nhất · cần ưu tiên", "Point fort · à travailler", "Strongest · to prioritise")}>
          <div className="mt-1.5 grid gap-1">
            <span className="flex min-w-0 items-center gap-1.5 text-sm font-extrabold text-ink"><TrendingUp size={14} className="shrink-0 text-ok" /><span className="truncate">{tk.manhNhat ? (TP[tk.manhNhat.code] ?? tk.manhNhat.code) : "–"}</span></span>
            <span className="flex min-w-0 items-center gap-1.5 text-sm font-extrabold text-ink"><TrendingDown size={14} className="shrink-0 text-danger" /><span className="truncate">{tk.uuTien ? (TP[tk.uuTien.code] ?? tk.uuTien.code) : "–"}</span></span>
          </div>
        </Bento>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <div className="no-scrollbar flex gap-1 overflow-x-auto rounded-full bg-surface2 p-1">
          {LOC.map(([k, ten]) => (
            <button key={k} type="button" onClick={() => { setLoc(k); setMoKhoa(undefined); }} aria-pressed={loc === k}
              className={`shrink-0 cursor-pointer whitespace-nowrap rounded-full border-0 px-3.5 py-1.5 font-sans text-xs font-extrabold transition-colors ${loc === k ? "bg-primary text-on-primary" : "bg-transparent text-soft hover:text-ink"}`}>
              {ten}
            </button>
          ))}
        </div>
        <label className="ml-auto inline-flex cursor-pointer items-center gap-2 text-xs font-bold text-soft">
          <input type="checkbox" checked={anBoDo} onChange={(e) => setAnBoDo(e.target.checked)} className="peer sr-only" />
          <span className={`relative inline-block h-5 w-9 rounded-full transition-colors ${anBoDo ? "bg-primary" : "bg-line"}`}>
            <span className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all ${anBoDo ? "left-[18px]" : "left-0.5"}`} />
          </span>
          <EyeOff size={13} />
          {tr("Ẩn lượt bỏ dở (0 điểm / < 1 phút)", "Masquer les essais abandonnés (0 point / < 1 min)", "Hide abandoned attempts (0 points / < 1 min)")}
          {soAn > 0 && <span className="whitespace-nowrap rounded-full bg-surface2 px-2 py-0.5 text-[11px] text-ink">{tr(`Đang ẩn ${soAn} lượt bỏ dở`, `${soAn} masqué(s)`, `${soAn} hidden`)}</span>}
        </label>
      </div>

      {/* Thang điểm nói ngay từ đầu, vì luật đạt có hai vế và vế thứ hai mới
          là vế hay làm trượt người ta. Chỉ khi đang xem DELF · DALF. */}
      {(loc === "tat_ca" || loc === "delf") && coKy("delf") && (
        <p className="m-0 mt-3 flex items-start gap-2 rounded-2xl bg-surface2 p-3 text-xs text-soft">
          <ShieldCheck size={13} className="mt-0.5 shrink-0" />
          <span>
            {tr("Đạt DELF cần", "Pour réussir le DELF :", "To pass DELF you need")} <strong className="text-ink">≥ 50 %{tr(" tổng điểm", " du total", " of the total")}</strong> {tr("VÀ", "ET", "AND")}{" "}
            <strong className="text-ink">≥ {NGUONG_PHAN}{tr("/25 mỗi phần", "/25 par partie", "/25 per part")}</strong>{tr(". Thi cả phần nói thì tổng /100 (cần 50); bỏ phần nói thì tổng /75 (cần 37,5). Phần nói bạn tự chấm theo thang DELF chính thức, có AI gợi ý.", ". Avec l'oral, total /100 (50 requis) ; sans l'oral, /75 (37,5 requis). L'oral s'auto-évalue avec la grille officielle, suggestions de l'IA.", ". With speaking the total is /100 (50 needed); without it /75 (37.5 needed). You self-assess speaking with the official grid, with AI suggestions.")}
          </span>
        </p>
      )}

      {hien.length === 0 ? (
        <p className="m-0 mt-6 rounded-2xl bg-surface2 p-5 text-center text-sm text-soft">
          {soAn > 0 ? tr("Chỉ có lượt bỏ dở ở mục này. Tắt nút « Ẩn lượt bỏ dở » để xem.", "Seulement des essais abandonnés ici. Désactivez le filtre pour les voir.", "Only abandoned attempts here. Turn off the filter to see them.")
            : tr("Chưa có lượt thi nào ở mục này.", "Aucune épreuve dans cette catégorie.", "No sittings in this category yet.")}
        </p>
      ) : (
        <ul className="m-0 mt-4 grid list-none grid-cols-[minmax(0,1fr)] gap-2.5 p-0">
          {hien.map(({ st, k, lc }, i) => (
            <Luot key={k} i={i} s={st} onTuCham={onTuCham} liemChinh={lc} luot={luotCuaBuoi(st, dsLuot)} duLieuThu={duLieuThu}
              mo={mo === k} onMo={() => setMoKhoa(mo === k ? null : k)} />
          ))}
        </ul>
      )}
    </>
  );
}

export default function ExamResults() {
  const [sittings, setSittings] = useState(null);
  const [dsLiemChinh, setDsLiemChinh] = useState([]);
  const [dsLuot, setDsLuot] = useState([]);
  const [loi, setLoi] = useState("");
  /* Bài đang tự chấm, hoặc null khi đang xem danh sách. Giữ cả object thay vì
     mỗi answerId: dữ liệu đã nằm sẵn trong `sittings`, đi tìm lại nó bằng id là
     thêm một đường có thể lệch mà chẳng được gì. */
  const [dangCham, setDangCham] = useState(null);

  /* AI chấm phần viết (08/10, theo chủ dự án): mở trang là tự gọi AI chấm
     mọi bài viết CHƯA có điểm, rồi nạp lại. Mỗi bài chỉ một lần mỗi lần mở
     trang; máy chủ từ chối chấm lại bài đã có điểm. */
  const daGoi = React.useRef(new Set());
  /* 22/12 (Phần 3): trạng thái AI theo TỪNG phần (khoá = attemptId của PO hoặc answerId của PE), cập nhật
     ngay khi từng lời gọi xong, thay cho một cờ chung chờ mọi lời gọi. Không gọi AI cho câu 0 chữ, cho phần
     nói không có bản ghi (dò thư mục bai-noi trước), và mã 404 « không có bài » thì nhớ để khỏi gọi lại. */
  const [aiLoi, setAiLoi] = useState({});
  const [lanCham, setLanCham] = useState(0);
  const ghiLoi = (k, v) => setAiLoi((m) => {
    if (v == null) { if (!(k in m)) return m; const c = { ...m }; delete c[k]; return c; }
    return m[k] === v ? m : { ...m, [k]: v };
  });
  useEffect(() => {
    if (!sittings) return undefined;
    let con = true;
    const viec = [];
    const datLoi = (k, v) => { if (con) ghiLoi(k, v); };
    const maTheoKq = (r) => (r.ok && r.daGhi ? null : r.ma === "HET_LUOT" ? "HET_LUOT" : MA_KHONG_CO_BAI.has(r.ma) ? "KHONG_CO_BAI" : "LOI");
    (async () => {
      for (const st of sittings) for (const sec of st.sections) {
        if (!sec.po || sec.score != null || daGoi.current.has(sec.po.attemptId)) continue;
        const k = sec.po.attemptId;
        daGoi.current.add(k);
        if (!(await coBaiNoi({ examId: sec.po.examId, exerciseId: sec.exerciseId, attemptId: k }))) { datLoi(k, "KHONG_CO_BAI"); continue; }
        viec.push(supabase.functions.invoke("cham-po", { body: { attemptId: k, chinhThuc: true } })
          .then(async ({ data, error }) => {
            let than = data;
            if (error) { try { than = await error.context?.json?.(); } catch { than = null; } }
            return { ok: !!than?.ok, daGhi: than?.diem != null, ma: than?.ma };
          }).catch(() => ({ ok: false }))
          .then((r) => { datLoi(k, maTheoKq(r)); return r; }));
      }
      for (const st of sittings) for (const sec of st.sections) for (const p of sec.pe) {
        /* Đề TCF: Viết chấm bằng cham-tcf (thang /20), KHÔNG qua cham-pe thang DELF. */
        if (sec.laTcf || !nenTuChamPe(p) || daGoi.current.has(p.answerId)) continue;
        daGoi.current.add(p.answerId);
        const rubric = sec.grille ? chuanHoaGrille(sec.grille, sec.level) : grilleToRubric(sec.level);
        viec.push(chamChinhThuc(p.answerId, rubric).catch(() => ({ ok: false }))
          .then((r) => { datLoi(p.answerId, maTheoKq(r)); return r; }));
      }
      if (!viec.length) return;
      const kq = await Promise.all(viec);
      if (con && kq.some((r) => r.ok && r.daGhi)) loadMyExamResults().then(({ sittings: s }) => { if (s && con) setSittings(s); });
    })();
    return () => { con = false; };
  }, [sittings, lanCham]);
  /* « Chấm lại » của một phần: quên lần gọi cũ rồi chạy lại vòng trên. */
  const chamLai = (sec) => {
    const ks = [sec.po?.attemptId, ...(sec.pe ?? []).map((p) => p.answerId)].filter(Boolean);
    for (const k of ks) { daGoi.current.delete(k); ghiLoi(k, null); }
    setLanCham((n) => n + 1);
  };
  const loiCuaPhan = (sec) => {
    if (sec.po) return aiLoi[sec.po.attemptId];
    for (const p of sec.pe ?? []) if (aiLoi[p.answerId]) return aiLoi[p.answerId];
    return undefined;
  };

  useEffect(() => {
    loadMyExamResults().then(({ sittings: s, error }) => {
      if (error) {
        /* Lỗi ĐỌC khác "chưa thi lần nào" — hai thứ trông giống nhau trên màn
           hình trống mà cần hai hành động khác hẳn. */
        setLoi(tr("Không đọc được kết quả. Kiểm tra mạng rồi thử lại.", "Impossible de lire les résultats. Vérifiez la connexion et réessayez.", "Couldn't load results. Check your connection and try again."));
        setSittings([]);
        return;
      }
      setSittings(s);
    });
    /* Lỗi (database chưa có 304) thì im lặng: không có huy hiệu, mọi thứ khác vẫn hiện. */
    supabase.rpc("luot_liem_chinh_cua_toi").then(({ data, error }) => { if (!error && Array.isArray(data)) setDsLiemChinh(data); });
    /* 22/12 (Phần 4): tóm tắt Báo cáo Liêm chính của các lượt thi cực căng (luot_thi, RLS: dòng của mình;
       lọc thêm user_id vì giáo viên đọc được mọi dòng). Lỗi (cột 305 chưa có) thì bỏ qua.
       22/12 (Phần 2): đọc MỌI chế độ, để thẻ nào cũng có pill « Thi tiêu chuẩn » / « Phòng thi giám sát ». */
    supabase.auth.getSession().then(({ data }) => {
      const uid = data?.session?.user?.id;
      if (!uid) return;
      supabase.from("luot_thi").select("exam_id, bat_dau, ket_thuc, che_do, roi_tab, thoat_toan_man, tu_nop, giay_roi")
        .eq("user_id", uid).order("bat_dau", { ascending: false }).limit(300)
        .then(({ data: d, error }) => { if (!error && Array.isArray(d)) setDsLuot(d); }, () => {});
    });
  }, []);

  /* ── Màn tự chấm ──
   *
   * Rộng hơn hẳn trang kết quả (max-w-6xl thay vì max-w-2xl) vì bố cục chia đôi
   * cần chỗ cho bài viết nằm CẠNH thang chấm. Đó là toàn bộ lý do nó là một màn
   * riêng chứ không nhét vào thẻ kết quả. */
  if (dangCham) {
    return (
      <div className="mx-auto max-w-6xl py-6">
        <button
          type="button"
          onClick={() => setDangCham(null)}
          className="mb-5 flex items-center gap-2 rounded-full border-0 bg-surface2 px-4 py-2
                     text-xs font-bold text-soft transition hover:text-ink"
        >
          <ArrowLeft size={14} aria-hidden="true" />
          {tr("Về kết quả thi", "Retour aux résultats", "Back to results")}
        </button>

        {dangCham.loai === "po" ? (
          <POSelfEvaluation {...dangCham} onXong={() => {
            loadMyExamResults().then(({ sittings: s }) => { if (s) setSittings(s); });
            setDangCham(null);
          }} />
        ) : (
        <PESelfEvaluation
          {...dangCham}
          /* Lưu xong thì đọc lại kết quả và quay ra, KHÔNG reload cả trang.
             Bản cũ gọi window.location.reload() — nó chạy được, nhưng vứt luôn
             vị trí cuộn và bắt tải lại toàn bộ ứng dụng cho một dòng dữ liệu
             vừa đổi. */
          onXong={() => {
            loadMyExamResults().then(({ sittings: s }) => { if (s) setSittings(s); });
            setDangCham(null);
          }}
        />
        )}
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl py-6 sm:px-4">
      <DaiDauKetQua />

      {loi && <p className="m-0 mt-5 rounded-xl bg-danger-soft p-4 text-sm font-semibold text-ink">{loi}</p>}

      {sittings === null ? (
        <p className="mt-8 text-center text-sm text-soft">{tr("Đang tải…", "Chargement…", "Loading…")}</p>
      ) : sittings.length === 0 && !loi ? (
        <div className="mt-8 rounded-3xl border border-solid border-line bg-surface p-8 text-center">
          <Leon cam="buon-ngu" size={110} className="mx-auto block" />
          <p className="m-0 mt-2 font-bold text-ink">{tr("Bạn chưa thi thử lần nào", "Vous n'avez passé aucun examen blanc", "You haven't taken a mock exam yet")}</p>
          <p className="m-0 mt-1 text-sm text-soft">
            {tr("Vào mục « Thi thử » để làm một đề. Kết quả sẽ lưu lại ở đây.", "Allez dans « Examen blanc » pour passer un sujet. Les résultats s'afficheront ici.", "Go to « Mock exam » to take one. Results will appear here.")}
          </p>
        </div>
      ) : (
        <DanhSachKetQua sittings={sittings.map((st) => ({ ...st, sections: st.sections.map((x) => ({ ...x, aiLoi: loiCuaPhan(x), chamLai: () => chamLai(x) })) }))}
          dsLiemChinh={dsLiemChinh} dsLuot={dsLuot} onTuCham={setDangCham} />
      )}
    </div>
  );
}
