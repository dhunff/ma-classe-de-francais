import React, { useEffect, useState } from "react";
import { Sparkles, ChevronDown, Loader2, AlertTriangle, RotateCcw } from "lucide-react";
import { tr } from "../../shared/i18n.jsx";
import KichBanNoi from "./KichBanNoi.jsx";
import { chamTcf } from "../../shared/chamTcfAI.js";
import { coBaiNoi } from "../../shared/baiNoi.js";
import NutKhoe from "../../shared/NutKhoe.jsx";
import { theTuPhieu } from "../../shared/theChiaSe.js";

/* Phiếu AI chấm Viết / Nói TCF (14/11): điểm /20, mức CECRL, NCLC (TCF Canada), mức từng tâche với
 * nhận xét theo ba nhóm tiêu chí của France Éducation international, lỗi, lời khuyên.
 * `ban` = phiếu đã có (đọc từ tcf_cham); không có thì tự gọi `cham-tcf` một lần khi dựng. */

const MA_KHONG_BAI = new Set(["CHUA_CO_BAN_GHI", "KHONG_THAY_BAN_GHI", "KHONG_THAY_BAI", "KHONG_NGHE_RO"]);
const KHOA_KHONG_BAI = "mcf-tcf-khong-bai";
const khongCoBai = (id) => { try { return JSON.parse(sessionStorage.getItem(KHOA_KHONG_BAI) || "[]").includes(id); } catch { return false; } };
const nhoKhongCoBai = (id) => { try { const ds = JSON.parse(sessionStorage.getItem(KHOA_KHONG_BAI) || "[]"); if (!ds.includes(id)) sessionStorage.setItem(KHOA_KHONG_BAI, JSON.stringify([...ds, id].slice(-200))); } catch { /* bỏ qua */ } };

const TEN_MUC = (m) => (m === "non_realisee" ? tr("Chưa làm", "Non réalisée", "Not done") : m === "<A1" ? tr("Chưa đạt A1", "A1 non atteint", "Below A1") : m);
const NHOM = () => [
  ["linguistique", tr("Ngôn ngữ", "Linguistique", "Language")],
  ["pragmatique", tr("Tổ chức, phát triển ý", "Pragmatique", "Organisation")],
  ["sociolinguistique", tr("Phù hợp tình huống", "Sociolinguistique", "Appropriateness")],
];

/* `khoe` = { code, de, at }: hiện nút tạo thẻ chia sẻ dưới điểm. `onKetQua(kq)`: báo phiếu vừa về cho màn tổng kết.
 * `luyenTap` (16/11): lượt làm bài luyện Viết TCF ở màn Luyện tập, chỉ chấm các tâche bài có. */
export default function NhanXetTCF({ attemptId, ban = null, tuDong = true, luyenTap = false, nghe = null, deThi = null, khoe = null, onKetQua = null }) {
  const [kq, setKq] = useState(ban);
  const [dang, setDang] = useState(false);
  const [loi, setLoi] = useState("");
  const [mo, setMo] = useState(false);
  const [xemLai, setXemLai] = useState(false);

  /* 22/12 (Phần 3): máy chủ trả 404 (chưa có bản ghi, không thấy bài) hay lỗi khác thì KHÔNG báo đỏ và
     không kẹt « đang chấm »: hiện câu êm + nút « Chấm lại ». Lượt đã biết là không có bài làm được nhớ
     trong phiên (sessionStorage) để mở lại trang không gọi lại hàm. */
  const [lanGoi, setLanGoi] = useState(0);
  const [maLoi, setMaLoi] = useState("");
  useEffect(() => {
    if (kq || !attemptId) return;
    if (!lanGoi && (!tuDong || khongCoBai(attemptId))) { if (khongCoBai(attemptId)) setMaLoi("KHONG_CO_BAI"); return; }
    let huy = false;
    setDang(true); setLoi(""); setMaLoi("");
    /* 26/12: lượt thi (`deThi`) thì dò trước xem có gì để chấm không, khỏi gọi máy chấm chỉ để nhận 404: phải gắn
       với một đề, phần Nói còn phải có bản ghi hoặc hội thoại. */
    (!deThi || lanGoi ? Promise.resolve(true) : deThi.noi ? coBaiNoi({ ...deThi, attemptId }) : Promise.resolve(!!deThi.examId))
      .then((co) => (co ? chamTcf(attemptId, { luyenTap }) : { ok: false, ma: "CHUA_CO_BAN_GHI" })).then((r) => {
      if (huy) return;
      setDang(false);
      if (r.ok) { setKq(r); onKetQua?.(r); return; }
      if (MA_KHONG_BAI.has(r.ma)) { nhoKhongCoBai(attemptId); setMaLoi("KHONG_CO_BAI"); }
      else { setMaLoi(r.ma); setLoi(r.thongBao); }
    });
    return () => { huy = true; };
  }, [attemptId, lanGoi]); // eslint-disable-line react-hooks/exhaustive-deps

  if (dang) {
    return <p className="m-0 mt-3 flex items-center gap-2 text-xs font-semibold text-soft"><Loader2 size={14} className="animate-spin text-primary" /> {tr("AI đang chấm theo tiêu chí TCF…", "Correction IA selon les critères du TCF…", "AI grading with TCF criteria…")}</p>;
  }
  if (maLoi) {
    return (
      <div className="mt-3 flex flex-wrap items-start gap-2 rounded-xl bg-surface2 p-3 text-xs text-soft">
        <AlertTriangle size={14} className="mt-0.5 shrink-0 text-warn" />
        <span className="min-w-0 flex-1">
          {maLoi === "KHONG_CO_BAI"
            ? tr("Lượt thi này không có bài làm (chữ viết hoặc bản ghi âm) để AI chấm.", "Aucune production (texte ou enregistrement) à corriger pour cette épreuve.", "No production (text or recording) to grade for this sitting.")
            : <>{tr("Chưa có nhận xét AI. Bạn có thể bấm Chấm lại sau ít phút.", "Pas encore d'avis de l'IA. Vous pouvez relancer la correction dans quelques minutes.", "No AI feedback yet. You can retry grading in a few minutes.")}{loi && maLoi !== "KHONG_RO" ? <span className="block">{loi}</span> : null}</>}
        </span>
        {maLoi !== "KHONG_CO_BAI" && (
          <button type="button" onClick={() => setLanGoi((n) => n + 1)}
            className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-lg border-0 bg-primary-soft px-2.5 py-1 font-sans text-xs font-bold text-primary hover:bg-primary/15">
            <RotateCcw size={12} /> {tr("Chấm lại", "Relancer", "Retry")}
          </button>
        )}
      </div>
    );
  }
  if (!kq) return null;

  const k = kq.ketQua ?? {};
  const laCanada = kq.level === "TCF";
  return (
    <div className="mt-3">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <p className="m-0 text-3xl font-extrabold leading-none tabular-nums text-ink">{kq.diem}<span className="text-base font-bold text-soft">/20</span></p>
        <div className="flex flex-wrap gap-1.5">
          <span className={`rounded-full px-3 py-1 text-xs font-extrabold ${kq.cap ? "bg-primary-soft text-primary" : "bg-surface2 text-soft"}`}>
            {kq.cap ? `${tr("Trình độ", "Niveau", "Level")} ${kq.cap}` : tr("Chưa đạt A1", "A1 non atteint", "Below A1")}
          </span>
          {laCanada && (
            <span className={`rounded-full px-3 py-1 text-xs font-extrabold ${kq.nclc >= 7 ? "bg-ok-soft text-ok" : kq.nclc >= 4 ? "bg-primary-soft text-primary" : "bg-surface2 text-soft"}`}>
              {kq.nclc >= 4 ? `NCLC ${kq.nclc}${kq.nclc === 10 ? "+" : ""}` : tr("Dưới NCLC 4", "Sous NCLC 4", "Below NCLC 4")}
            </span>
          )}
        </div>
      </div>
      {khoe && (
        <div className="mt-3 flex flex-wrap items-center gap-2 empty:hidden">
          <NutKhoe icon={Sparkles} the={theTuPhieu({ ...khoe, level: kq.level, diem: kq.diem, thang: 20, loi: k.tong_quat })}>{tr("Tạo thẻ khoe điểm Story", "Créer ma carte story", "Create a story card")}</NutKhoe>
        </div>
      )}
      {k.cham_doi?.chua_chac && (
        <p className="m-0 mt-2 text-xs text-warn">{tr("Các lượt AI chấm lệch nhau khá xa, điểm này chưa chắc.", "Les corrections IA divergent : note incertaine.", "AI gradings disagree: this score is uncertain.")}</p>
      )}
      {k.tong_quat && <p className="m-0 mt-2 flex items-start gap-2 text-xs leading-relaxed text-ink"><Sparkles size={13} className="mt-0.5 shrink-0 text-primary" /> {k.tong_quat}</p>}

      <button type="button" onClick={() => setMo((v) => !v)} aria-expanded={mo}
        className="mt-2 flex w-full cursor-pointer items-center gap-2 rounded-lg border-0 bg-surface2 px-3 py-2 text-left font-sans text-xs font-bold text-ink hover:bg-primary-soft">
        {tr("Chi tiết từng tâche, lỗi và lời khuyên", "Détail par tâche, erreurs et conseils", "Per-task detail, errors and tips")}
        <ChevronDown size={14} className={`ml-auto shrink-0 text-soft transition-transform ${mo ? "rotate-180" : ""}`} />
      </button>
      {k.kich_ban?.length > 0 && (
        <>
          <button type="button" onClick={() => setXemLai((v) => !v)} aria-expanded={xemLai}
            className="mt-2 flex w-full cursor-pointer items-center gap-2 rounded-lg border-0 bg-primary-soft px-3 py-2 text-left font-sans text-xs font-bold text-primary hover:bg-primary/15">
            {tr("Xem lại buổi thi, nghe từng câu trả lời", "Revoir l'entretien et réécouter vos réponses", "Review the interview and replay your answers")}
            <ChevronDown size={14} className={`ml-auto shrink-0 transition-transform ${xemLai ? "rotate-180" : ""}`} />
          </button>
          {xemLai && <div className="mt-3"><KichBanNoi cap={kq.level} kichBan={k.kich_ban} loi={k.loi} tuNhien={k.tu_nhien} {...(nghe ? { nghe } : {})} /></div>}
        </>
      )}
      {mo && (
        <div className="mt-2 grid gap-2">
          {(k.taches ?? []).map((t) => (
            <div key={t.so} className="rounded-xl border border-solid border-line p-3">
              <p className="m-0 flex items-center justify-between gap-2 text-xs font-extrabold text-ink">
                Tâche {t.so}
                {k.so_tu?.[t.so - 1] != null && <span className="font-semibold text-soft">{k.so_tu[t.so - 1]} {tr("từ", "mots", "words")}</span>}
                <span className="rounded-full bg-surface2 px-2 py-0.5 text-[11px]">{TEN_MUC(t.niveau)}</span>
              </p>
              {NHOM().map(([id, ten]) => t[id] ? (
                <p key={id} className="m-0 mt-1.5 text-xs leading-relaxed text-soft"><strong className="text-ink">{ten}:</strong> {t[id]}</p>
              ) : null)}
            </div>
          ))}
          {(k.loi ?? []).length > 0 && (
            <div className="rounded-xl border border-solid border-line p-3">
              <p className="m-0 text-xs font-extrabold text-ink">{tr("Lỗi cần sửa", "Erreurs à corriger", "Errors to fix")}</p>
              <ul className="m-0 mt-1.5 grid list-none gap-1.5 p-0">
                {k.loi.map((l, i) => (
                  <li key={i} className="text-xs leading-relaxed text-soft">
                    <span lang="fr" className="rounded bg-danger-soft px-1 text-danger line-through">{l.trich}</span> → <span lang="fr" className="rounded bg-ok-soft px-1 font-semibold text-ok">{l.sua}</span>
                    {l.giai_thich && <span className="block">{l.giai_thich}</span>}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {(k.conseils ?? []).length > 0 && (
            <div className="rounded-xl bg-primary-soft p-3">
              <p className="m-0 text-xs font-extrabold text-ink">{tr("Để lên điểm", "Pour progresser", "To score higher")}</p>
              <ul className="m-0 mt-1 list-disc pl-4 text-xs leading-relaxed text-ink">{k.conseils.map((c, i) => <li key={i}>{c}</li>)}</ul>
            </div>
          )}
          {k.chep_loi && !k.kich_ban?.length && (
            <details className="rounded-xl border border-solid border-line p-3 text-xs text-soft">
              <summary className="cursor-pointer font-bold text-ink">{tr("Bản chép lời bài nói (máy chép)", "Transcription automatique", "Automatic transcript")}</summary>
              <p lang="fr" className="m-0 mt-2 whitespace-pre-line leading-relaxed">{k.chep_loi}</p>
            </details>
          )}
        </div>
      )}
      <p className="m-0 mt-2 text-[11px] text-soft">{tr("Điểm do AI ước lượng theo tiêu chí công bố của France Éducation international, không phải điểm chính thức.", "Note estimée par l'IA selon les critères publiés par France Éducation international, non officielle.", "AI estimate based on France Éducation international's published criteria, not an official score.")}</p>
    </div>
  );
}
