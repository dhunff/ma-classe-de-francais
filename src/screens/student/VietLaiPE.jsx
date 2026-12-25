import React, { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { X, Loader2, Sparkles, TrendingUp } from "lucide-react";
import VietTheoKhung from "../practice/VietTheoKhung.jsx";
import { chamVietLai } from "../../shared/chamPeAI.js";
import { grilleToRubric, chuanHoaGrille } from "../../shared/grilleRubric.js";
import { tr } from "../../shared/i18n.jsx";

/* « Viết lại để cải thiện điểm » (22/12, Phần 4, theo chủ dự án): mở từ phần chữa bài PE ở trang Kết quả thi.
 * Học sinh viết lại (tự do hoặc theo khung dàn ý), gửi cham-pe chế độ `vietLai`: máy chủ chấm bản mới theo
 * đúng thang của đề, KHÔNG ghi gì (không đổi điểm bài thi, không thêm phiếu), rồi so tổng với điểm cũ.
 * Bản nháp nhớ trên máy (VietTheoKhung › khoaNhap). Mỗi lần chấm tốn một lượt AI (3 lượt/ngày với tài
 * khoản thường, máy chủ đếm). */

const chuThuan = (html) => {
  const d = document.createElement("div");
  d.innerHTML = String(html ?? "").replace(/<br\s*\/?>/gi, "\n").replace(/<\/p>\s*<p>/gi, "\n\n");
  return (d.textContent ?? "").trim();
};
const soDiem = (x) => String(Math.round(x * 2) / 2).replace(".", ",");

export default function VietLaiPE({ p, s, onDong }) {
  const rubric = useMemo(() => (s.grille ? chuanHoaGrille(s.grille, s.level) : grilleToRubric(s.level)), [s.grille, s.level]);
  const [bai, setBai] = useState(() => {
    try { return localStorage.getItem(`mcf-viet-lai:${p.answerId}`) ?? p.raw ?? ""; } catch { return p.raw ?? ""; }
  });
  const [dang, setDang] = useState(false);
  const [kq, setKq] = useState(null);
  const [loi, setLoi] = useState("");
  useEffect(() => { try { localStorage.setItem(`mcf-viet-lai:${p.answerId}`, bai); } catch { /* bỏ qua */ } }, [bai, p.answerId]);
  useEffect(() => {
    const esc = (e) => { if (e.key === "Escape") onDong(); };
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [onDong]);

  const chuMoi = chuThuan(bai);
  const giongCu = chuMoi === chuThuan(p.raw);
  const gui = async () => {
    if (!chuMoi || giongCu) { setLoi(tr("Hãy sửa bài trước khi gửi chấm lại.", "Modifiez votre texte avant de le renvoyer.", "Edit your text before resubmitting.")); return; }
    setDang(true); setLoi(""); setKq(null);
    const r = await chamVietLai(p.answerId, rubric, chuMoi);
    setDang(false);
    if (!r.ok) { setLoi(r.thongBao); return; }
    const tc = r.goiY?.tieu_chi ?? {};
    const dong = (rubric?.criteria ?? []).map((c) => ({ id: c.id, ten: c.name ?? c.id, max: Number(c.max_score), diem: Number(tc[c.id]?.diem) }))
      .filter((x) => Number.isFinite(x.diem));
    if (!dong.length) { setLoi(tr("Máy chấm không trả điểm tiêu chí nào. Thử lại sau.", "Aucune note de critère reçue. Réessayez.", "No criterion scores came back. Try again.")); return; }
    const tong = dong.reduce((n, x) => n + x.diem, 0);
    const thieu = (rubric?.criteria?.length ?? 0) - dong.length;
    setKq({ dong, tong, thieu, nx: r.goiY?.nhan_xet_chung ?? r.goiY?.tong_quat ?? "" });
  };
  const cu = p.score;
  const chenh = kq && cu != null ? kq.tong - cu : null;

  return createPortal(
    <div role="dialog" aria-modal="true" aria-label={tr("Viết lại để cải thiện điểm", "Réécrire pour progresser", "Rewrite to improve")}
      className="fixed inset-0 z-[330] flex items-stretch justify-center bg-black/50 p-0 sm:p-6">
      <div className="flex max-h-full w-full max-w-5xl flex-col overflow-hidden bg-bg sm:rounded-3xl">
        <div className="flex shrink-0 items-center gap-3 border-0 border-b border-solid border-line bg-surface px-4 py-3">
          <div className="min-w-0 flex-1">
            <p className="m-0 text-[11px] font-extrabold uppercase tracking-wide text-soft">{s.level} · {tr("Viết lại để cải thiện điểm", "Réécrire pour progresser", "Rewrite to improve")}</p>
            <p className="m-0 truncate text-sm font-bold text-ink">{tr("Điểm cũ:", "Note initiale :", "Original score:")} {cu != null ? `${soDiem(cu)}/${p.max}` : "?"}</p>
          </div>
          <button type="button" onClick={onDong} aria-label={tr("Đóng", "Fermer", "Close")} className="grid h-9 w-9 cursor-pointer place-items-center rounded-full border-0 bg-surface2 text-ink"><X size={16} /></button>
        </div>
        <div className="grid min-h-0 flex-1 gap-4 overflow-y-auto p-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
          <section className="min-w-0 rounded-2xl border border-solid border-line bg-surface p-4">
            <h3 className="m-0 text-sm font-extrabold text-ink">{tr("Đề bài", "Consigne", "Task")}</h3>
            {s.consigne && <div className="mt-2 text-sm leading-relaxed text-ink [&_p]:m-0 [&_p+p]:mt-2" dangerouslySetInnerHTML={{ __html: s.consigne }} />}
            {p.prompt && <div className="mt-2 text-sm leading-relaxed text-ink [&_p]:m-0" dangerouslySetInnerHTML={{ __html: p.prompt }} />}
            <details className="mt-3">
              <summary className="cursor-pointer text-xs font-bold text-primary">{tr("Bài đã nộp", "Copie rendue", "Submitted text")}</summary>
              <p className="m-0 mt-2 whitespace-pre-wrap text-sm text-soft" lang="fr">{chuThuan(p.raw)}</p>
            </details>
          </section>
          <section className="min-w-0 rounded-2xl bg-surface p-4">
            {/* 22/12 (Phần 3): khung mặc định theo dạng đề (consigne + prompt); nút gửi nằm trong thanh dính đáy
                của VietTheoKhung, cạnh nút Ghép và bộ đếm từ, nên không bị đẩy xuống cuối vùng cuộn. */}
            <VietTheoKhung level={s.level} value={bai} onChange={setBai} khoaNhap={`vl:${p.answerId}`} cao
              deBai={s.consigne ?? ""} cauHoi={p.prompt ?? ""}
              hanhDong={(
                <button type="button" onClick={gui} disabled={dang}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-xl border-0 bg-primary px-4 py-2 font-sans text-sm font-extrabold text-on-primary disabled:cursor-wait disabled:opacity-70">
                  {dang ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />} {tr("Gửi AI chấm lại", "Faire recorriger par l'IA", "Have the AI regrade")}
                </button>
              )} />
            {loi && <p role="alert" className="m-0 mt-2 rounded-xl bg-danger-soft px-3 py-2 text-sm font-semibold text-ink">{loi}</p>}
            <p className="m-0 mt-1 text-xs text-soft">{tr("Chấm thử để luyện: điểm bài thi giữ nguyên. Mỗi lần chấm tốn một lượt AI.", "Correction d'entraînement : la note de l'examen ne change pas. Chaque correction utilise une requête IA.", "Practice grading: the exam score stays the same. Each grading uses one AI request.")}</p>
            {kq && (
              <div className="mt-3 rounded-2xl border border-solid border-line bg-surface p-4">
                <p className="m-0 flex flex-wrap items-baseline gap-2 text-sm font-bold text-ink">
                  <TrendingUp size={16} className="self-center text-primary" />
                  {tr("Bản mới:", "Nouvelle version :", "New version:")} <strong className="text-lg tabular-nums">{soDiem(kq.tong)}/{p.max}</strong>
                  {chenh != null && (
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-extrabold tabular-nums ${chenh > 0 ? "bg-ok-soft text-ok" : chenh < 0 ? "bg-danger-soft text-danger" : "bg-surface2 text-soft"}`}>
                      {chenh > 0 ? "+" : ""}{soDiem(chenh)} {tr("so với bản cũ", "par rapport à la copie", "vs original")}
                    </span>
                  )}
                </p>
                {kq.thieu > 0 && <p className="m-0 mt-1 text-xs text-warn">{tr(`${kq.thieu} tiêu chí không có điểm nên tổng thấp hơn thật.`, `${kq.thieu} critère(s) sans note : total sous-estimé.`, `${kq.thieu} criteria had no score, so the total is underestimated.`)}</p>}
                <ul className="m-0 mt-2 grid list-none gap-1 p-0">
                  {kq.dong.map((x) => (
                    <li key={x.id} className="flex justify-between gap-3 rounded-lg bg-bg px-2.5 py-1.5 text-xs">
                      <span className="text-ink">{x.ten}</span><span className="font-bold tabular-nums text-ink">{soDiem(x.diem)}<span className="text-soft">/{x.max}</span></span>
                    </li>
                  ))}
                </ul>
                {kq.nx && <p className="m-0 mt-2 text-sm text-ink">{kq.nx}</p>}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>,
    document.body,
  );
}
