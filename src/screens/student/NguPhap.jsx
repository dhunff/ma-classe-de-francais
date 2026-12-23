import React, { useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, BookA, Check, XCircle, AlertTriangle, Lightbulb, RotateCcw, Dumbbell, CircleCheck, Lock, LogIn, Search, X, Compass, Sparkles, ChevronRight, LayoutGrid } from "lucide-react";
import { Khoi } from "../../shared/KhoiNoiDung.jsx";
import { supabase } from "../../storageShim.js";
import { tr } from "../../shared/i18n.jsx";
import { phat } from "../../shared/amThanh.js";
import { Leon } from "../../shared/leon.jsx";
import DaiDauTrang from "../../shared/DaiDauTrang.jsx";
import { ChanThe, HinhChim, OMau, THE_BAM } from "../../shared/TheNoiDung.jsx";
import { usePracticeStore } from "../dashboard/PracticeRail.jsx";
import { TAT_CA, CAP, chiaPhan, BAI_CONG_KHAI, napSuaNguPhap } from "../../content/nguPhap/index.js";
import SuaCauNguPhap from "../teacher/SuaCauNguPhap.jsx";
import { ghiCauNguPhap } from "../../shared/onHomNay.js";
import { useSeo } from "../../shared/seo.js";
import HocTapTab from "./HocTapTab.jsx";
import ThanhTrinhDo from "../../shared/ThanhTrinhDo.jsx";
import { choTrong } from "../../shared/choTrong.jsx";
import KhungCongKhai, { HienDan } from "../public/KhungCongKhai.jsx";
import GiaiThichNguPhap from "./GiaiThichNguPhap.jsx";
import { boDau, chuanCham, khoangCach, tronPa, ghepSap, dungCauNguPhap } from "../../content/nguPhap/cham.js";

/* « Học ngữ pháp » (15/10, theo chủ dự án): học LÝ THUYẾT trước rồi mới luyện.
 *
 * Nội dung bài học nằm trong mã nguồn (src/content/nguPhap), không trong database:
 * đây là tài liệu đọc, không phải đề thi, nên đáp án phần thực hành đi cùng bài là
 * chấp nhận được (học sinh tự học). Kết quả lưu qua RPC ghi_bai_hoc (migration 148).
 * Âm thanh Nhập môn: giọng tổng hợp, tạo bằng scripts/ngu-phap/tao-am.mjs. */

const MAU_CAP = { A0: "from-emerald-500 to-teal-600", A1: "from-amber-500 to-orange-600", A2: "from-sky-500 to-blue-600", B1: "from-violet-500 to-indigo-600", B2: "from-rose-500 to-pink-600", C1: "from-slate-600 to-slate-800" };
const tenCap = (c) => (c === "A0" ? tr("A0 · Nhập môn", "A0 · Débutant", "A0 · Beginner") : c);

/* Mô tả ngắn trên thanh trình độ (Học tập), rút từ tên các bài của trình độ đó. */
const MO_TA_CAP = () => ({
  A0: tr("Chữ cái, phát âm, cách đọc", "Alphabet, sons, lecture", "Alphabet, sounds, reading"),
  A1: tr("Être, avoir, mạo từ, câu hỏi", "Être, avoir, articles", "Être, avoir, articles"),
  A2: tr("Thì quá khứ, so sánh, đại từ", "Passé, comparaison, pronoms", "Past tenses, comparison"),
  B1: tr("Subjonctif, bị động, gián tiếp", "Subjonctif, passif, discours", "Subjonctif, passive"),
  B2: tr("Giả thiết, quan hệ logic", "Hypothèse, liens logiques", "Hypotheses, logical links"),
  C1: tr("Văn viết, danh từ hoá, văn phong", "Écrit soutenu, style", "Formal writing, style"),
});

/* Các khối lý thuyết: shared/KhoiNoiDung.jsx (dùng chung với Giáo trình). */
/* Danh sách bài, chia phần: content/nguPhap/index.js. Luật chấm + xáo phương án: content/nguPhap/cham.js. */

/* ─────────── Thực hành ───────────
 * Mỗi màn MỘT câu: chọn/gõ → « Kiểm tra » → báo đúng/sai ngay kèm lời giải →
 * « Tiếp tục ». Hết lượt thì tổng kết + làm lại câu sai. Chỉ lượt ĐẦU, làm đủ
 * mọi câu mới gọi onXong (lượt làm lại câu sai không ghi điểm). */
export function ThucHanh({ bai, cau, tieuDe, onXong, onKetQua }) {
  const tatCa = useMemo(() => tronPa(cau ?? bai.baiTap), [cau, bai]);
  const [ds, setDs] = useState(() => tatCa.map((_, i) => i));   // chỉ số câu trong lượt này
  const [vong, setVong] = useState(0);                          // 0 = lượt đầu
  const [vt, setVt] = useState(0);
  const [tl, setTl] = useState(null);
  const [kq, setKq] = useState([]);                             // [{ i, ok, tl }]
  const [xem, setXem] = useState(false);
  const oNhap = useRef(null);
  const [baoLoi, setBaoLoi] = useState(null);                   // null | { ghiChu, trangThai }
  /* Giáo viên (đường /professeur) sửa câu ngay tại chỗ (25/10, migration 166). */
  const laGv = useLocation().pathname.startsWith("/professeur");
  const [suaCau, setSuaCau] = useState(false);
  const guiBaoLoi = async () => {
    setBaoLoi((x) => ({ ...x, trangThai: "dang" }));
    const { data, error } = await supabase.rpc("bao_loi_ngu_phap", { p_ma: c.__ma ?? bai?.ma, p_cau: c.__goc ?? c.de, p_ghi_chu: baoLoi?.ghiChu ?? "" });
    setBaoLoi((x) => ({ ...x, trangThai: data?.ok ? "xong" : String(error?.message ?? "").includes("HET_LUOT") ? "het" : String(error?.message ?? "").includes("CHUA_DANG_NHAP") ? "loi" : "hong", chiTiet: error?.message ?? "" }));
  };
  const dungCau = dungCauNguPhap;
  /* « gần đúng »: chỉ sai dấu thanh, hoặc câu dài sai đúng một ký tự. Vẫn tính SAI. */
  const gan = (c, v) => (c.loai === "dien" && v != null && !dungCau(c, v) && c.dap.some((d) => chuanCham(boDau(d)) === chuanCham(boDau(v))));
  const motKyTu = (c, v) => (c.loai === "dien" && v != null && !dungCau(c, v) && !gan(c, v) && c.dap.some((d) => chuanCham(d).length >= 8 && khoangCach(chuanCham(d), chuanCham(v)) === 1));

  const xong = vt >= ds.length;
  const i = ds[vt];
  const c = tatCa[i];
  const ok = xem && dungCau(c, tl);
  const coTl = c?.loai === "sap" ? (tl ?? []).length === c.tu.length : tl != null && tl !== "" && tl !== c?.de;

  useEffect(() => {
    if (xong) return;
    if (c?.dang === "sua") setTl(c.de);       // câu sai điền sẵn để học sinh sửa tại chỗ
    if (c?.loai === "dien") oNhap.current?.focus();
  }, [vt, xong, c]);

  const kiem = () => {
    if (!coTl || xem) return;
    const d = dungCau(c, tl);
    setXem(true);
    setKq((x) => [...x, { i, ok: d, tl }]);
    phat(d ? "dung" : "sai");
    /* Ôn câu sai (149): sai → vào danh sách ôn; đúng → giãn lịch nếu đã có. Chưa
     * đăng nhập (trang công khai) thì RPC từ chối, bỏ qua im lặng. */
    ghiCauNguPhap(c.__ma ?? bai?.ma, c.__goc ?? c.de, d).then(() => {}, () => {});   // lịch chung (chặng 4)
  };
  const tiep = () => {
    setXem(false); setTl(null); setBaoLoi(null);
    const sau = vt + 1;
    setVt(sau);
    if (sau >= ds.length) {
      const diem = kq.filter((k) => k.ok).length;
      phat(diem === ds.length ? "thang" : "bam");
      if (vong === 0) onXong?.(diem, ds.length);
      /* Kết quả từng câu của lượt đầu (bài xếp trình độ cần biết câu nào đúng). */
      if (vong === 0) onKetQua?.([...kq].map((k) => ({ i: k.i, ok: k.ok })));
    }
  };
  const batDau = (moi) => { setDs(moi); setVong((v) => v + 1); setVt(0); setTl(null); setKq([]); setXem(false); phat("bam"); };
  const phim = (e) => { if (e.key === "Enter" && !xem) { e.preventDefault(); kiem(); } };
  /* Đang xem lời giải: ô nhập đã khoá nên mất focus, bắt Enter ở cấp cửa sổ. */
  const tiepRef = useRef(tiep);
  tiepRef.current = tiep;
  useEffect(() => {
    if (!xem) return;
    const h = (e) => { if (e.key === "Enter" && e.target?.tagName !== "TEXTAREA") { e.preventDefault(); tiepRef.current(); } };
    const t = setTimeout(() => window.addEventListener("keydown", h), 0);
    return () => { clearTimeout(t); window.removeEventListener("keydown", h); };
  }, [xem]);

  const diem = kq.filter((k) => k.ok).length;
  const sai = kq.filter((k) => !k.ok);

  return (
    <section className="mt-6 overflow-hidden rounded-3xl border border-solid border-line bg-surface">
      <div className="flex items-center gap-3 border-0 border-b border-solid border-line px-5 py-4">
        <h2 className="m-0 flex items-center gap-2 text-lg font-extrabold text-ink"><Dumbbell size={18} className="text-primary" /> {tieuDe ?? tr("Thực hành", "Entraînement", "Practice")}</h2>
        {vong > 0 && <span className="rounded-full bg-warn/15 px-2.5 py-0.5 text-xs font-bold text-warn">{tr("Làm lại", "Reprise", "Retry")}</span>}
        <span className="ml-auto text-sm font-bold tabular-nums text-soft">{Math.min(vt + 1, ds.length)}/{ds.length}</span>
      </div>
      {/* Thanh tiến độ: mỗi câu một đoạn, tô theo kết quả */}
      <div className="flex gap-1 px-5 pt-4">
        {ds.map((_, k) => {
          const r = kq[k];
          return <span key={k} className={`h-1.5 flex-1 rounded-full ${r ? (r.ok ? "bg-ok" : "bg-danger") : k === vt ? "bg-primary" : "bg-surface2"}`} />;
        })}
      </div>

      {!xong ? (
        <div className="p-5" onKeyDown={phim}>
          <p className="m-0 text-xs font-extrabold uppercase tracking-wider text-soft">
            {c.dang === "vf" ? tr("Đúng hay sai?", "Vrai ou faux ?", "True or false?")
              : c.dang === "sua" ? tr("Tìm và sửa lỗi trong câu", "Trouvez et corrigez l'erreur", "Find and fix the mistake")
              : c.loai === "sap" ? tr("Sắp xếp các từ thành câu đúng", "Remettez les mots dans l'ordre", "Put the words in order")
              : c.loai === "qcm" ? tr("Chọn đáp án đúng", "Choisissez la bonne réponse", "Choose the right answer")
              : tr("Điền vào chỗ trống", "Complétez", "Fill in the blank")}
          </p>
          <p lang="fr" className={`m-0 mt-2 text-xl font-bold leading-snug ${c.dang === "sua" ? "text-danger" : "text-ink"}`}>{choTrong(c.loai === "sap" ? c.goiY : c.de)}</p>

          {c.loai === "sap" ? (
            <div className="mt-5">
              <div className={`flex min-h-[3.5rem] flex-wrap gap-2 rounded-2xl border-2 border-dashed p-2.5 ${xem ? (ok ? "border-ok bg-ok-soft" : "border-danger bg-danger-soft") : "border-line"}`}>
                {(tl ?? []).length === 0 && <span className="self-center px-2 text-sm text-soft">{tr("Bấm các từ bên dưới theo đúng thứ tự…", "Touchez les mots dans l'ordre…", "Tap the words below in order…")}</span>}
                {(tl ?? []).map((k, j) => (
                  <button key={j} type="button" disabled={xem} lang="fr" onClick={() => setTl((x) => x.filter((_, n) => n !== j))}
                    className="cursor-pointer rounded-xl border-0 bg-primary px-3 py-2 font-sans text-base font-semibold text-on-primary disabled:cursor-default">{c.tu[k]}</button>
                ))}
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {c.thuTu.map((k) => {
                  const daDung = (tl ?? []).includes(k);
                  return (
                    <button key={k} type="button" disabled={xem || daDung} lang="fr" onClick={() => { setTl((x) => [...(x ?? []), k]); phat("bam"); }}
                      className={`rounded-xl border border-solid px-3 py-2 font-sans text-base font-semibold ${daDung ? "border-line bg-surface2 text-transparent" : "cursor-pointer border-line bg-surface text-ink hover:border-primary"}`}>{c.tu[k]}</button>
                  );
                })}
              </div>
            </div>
          ) : c.loai === "qcm" ? (
            <div className="mt-5 grid gap-2.5">
              {c.pa.map((p, k) => {
                const chon = tl === k, laDung = xem && k === c.dap, laSai = xem && chon && !laDung;
                return (
                  <button key={k} type="button" disabled={xem} onClick={() => { setTl(k); phat("bam"); }}
                    className={`flex items-center gap-3 rounded-2xl border-2 border-solid px-4 py-3 text-left font-sans text-base transition-colors ${laDung ? "border-ok bg-ok-soft" : laSai ? "border-danger bg-danger-soft" : chon ? "border-primary bg-primary-soft" : "border-line bg-surface"} ${xem ? "" : "cursor-pointer hover:border-primary/50"}`}>
                    <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-xl text-sm font-extrabold ${laDung ? "bg-ok text-white" : laSai ? "bg-danger text-white" : chon ? "bg-primary text-on-primary" : "bg-surface2 text-soft"}`}>
                      {laDung ? <Check size={16} /> : laSai ? <XCircle size={16} /> : String.fromCharCode(65 + k)}
                    </span>
                    <span lang="fr" className="font-semibold text-ink">{p}</span>
                  </button>
                );
              })}
            </div>
          ) : (
            <input ref={oNhap} lang="fr" value={tl ?? ""} disabled={xem} onChange={(e) => setTl(e.target.value)}
              placeholder={tr("Gõ câu trả lời rồi nhấn Enter…", "Tapez votre réponse puis Entrée…", "Type your answer, then Enter…")}
              className={`mt-5 w-full rounded-2xl border-2 border-solid px-4 py-3.5 font-sans text-lg text-ink outline-none ${xem ? (ok ? "border-ok bg-ok-soft" : "border-danger bg-danger-soft") : "border-line bg-surface2 focus:border-primary"}`} />
          )}

          {xem && (
            <div className={`mt-4 rounded-2xl p-4 ${ok ? "bg-ok-soft" : "bg-danger-soft"}`}>
              <p className={`m-0 flex items-center gap-2 font-extrabold ${ok ? "text-ok" : "text-danger"}`}>
                {ok ? <CircleCheck size={18} /> : <XCircle size={18} />}
                {ok ? tr("Chính xác!", "Exact !", "Correct!") : tr("Chưa đúng", "Pas tout à fait", "Not quite")}
              </p>
              {!ok && c.loai !== "qcm" && (
                <p className="m-0 mt-1.5 text-sm text-ink">{tr("Đáp án", "Réponse", "Answer")}: <strong lang="fr">{c.dap[0]}</strong>
                  {gan(c, tl) && <span className="ml-2 text-xs font-bold text-warn">{tr("(gần đúng: kiểm tra lại dấu)", "(presque : vérifiez les accents)", "(close: check the accents)")}</span>}
                  {motKyTu(c, tl) && <span className="ml-2 text-xs font-bold text-warn">{tr("(gần đúng: sai một ký tự)", "(presque : une lettre de différence)", "(close: one letter off)")}</span>}</p>
              )}
              {c.giai && <p className="m-0 mt-1.5 flex gap-1.5 text-sm text-soft"><Lightbulb size={15} className="mt-0.5 shrink-0" />{c.giai}</p>}
              {/* Báo lỗi câu (149): giáo viên xem ở /professeur/bao-loi-ngu-phap. */}
              {baoLoi?.trangThai === "xong" ? (
                <p className="m-0 mt-2 text-xs font-bold text-ok">{tr("Đã gửi báo lỗi. Cảm ơn bạn!", "Signalement envoyé. Merci !", "Report sent. Thank you!")}</p>
              ) : baoLoi ? (
                <div className="mt-3 grid gap-2">
                  <textarea value={baoLoi.ghiChu ?? ""} maxLength={1000} rows={2} onChange={(e) => setBaoLoi((x) => ({ ...x, ghiChu: e.target.value }))}
                    placeholder={tr("Câu này sai ở đâu? (đề, đáp án, lời giải…)", "Qu'est-ce qui ne va pas ? (énoncé, réponse, explication…)", "What is wrong? (question, answer, explanation…)")}
                    className="w-full resize-y rounded-xl border border-solid border-line bg-surface px-3 py-2 font-sans text-sm text-ink outline-none focus:border-primary" />
                  <div className="flex flex-wrap items-center gap-2">
                    <button type="button" onClick={guiBaoLoi} disabled={baoLoi.trangThai === "dang"}
                      className="cursor-pointer rounded-full border-0 bg-primary px-4 py-1.5 font-sans text-xs font-bold text-on-primary disabled:opacity-50">{tr("Gửi báo lỗi", "Envoyer", "Send report")}</button>
                    <button type="button" onClick={() => setBaoLoi(null)} className="cursor-pointer rounded-full border-0 bg-transparent px-2 py-1.5 font-sans text-xs font-bold text-soft">{tr("Huỷ", "Annuler", "Cancel")}</button>
                    {baoLoi.trangThai === "hong" && <span className="text-xs font-semibold text-danger">{tr("Không gửi được", "Échec de l'envoi", "Could not send")}{baoLoi.chiTiet ? ` (${baoLoi.chiTiet})` : ""}</span>}
            {baoLoi.trangThai === "loi" && <span className="text-xs font-bold text-danger">{tr("Không gửi được. Bạn cần đăng nhập.", "Échec de l'envoi. Connexion requise.", "Could not send. Please sign in.")}</span>}
                    {baoLoi.trangThai === "het" && <span className="text-xs font-bold text-danger">{tr("Bạn đã gửi 20 báo lỗi trong 24 giờ.", "20 signalements en 24 h atteints.", "20 reports in 24 h reached.")}</span>}
                  </div>
                </div>
              ) : (
                <span className="flex flex-wrap items-center gap-3">
                {laGv && <button type="button" onClick={() => setSuaCau(true)} className="mt-2 inline-flex cursor-pointer items-center gap-1 border-0 bg-transparent p-0 font-sans text-xs font-bold text-primary underline">{tr("Sửa câu này", "Modifier", "Edit")}</button>}
                {suaCau && <SuaCauNguPhap ma={c.__ma ?? bai?.ma} goc={c.__goc ?? c.de} onDong={() => setSuaCau(false)} onXong={() => { setSuaCau(false); window.location.reload(); }} />}
                <button type="button" onClick={() => setBaoLoi({ ghiChu: "" })}
                  className="mt-2 inline-flex cursor-pointer items-center gap-1 border-0 bg-transparent p-0 font-sans text-xs font-semibold text-soft underline hover:text-ink">
                  <AlertTriangle size={12} /> {tr("Báo lỗi câu này", "Signaler une erreur", "Report a mistake")}
                </button>
                </span>
              )}
            </div>
          )}

          <div className="mt-5 flex justify-end">
            {!xem ? (
              <button type="button" onClick={kiem} disabled={!coTl}
                className="inline-flex cursor-pointer items-center gap-2 rounded-full border-0 bg-primary px-7 py-3 font-sans text-sm font-extrabold text-on-primary transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40">
                {tr("Kiểm tra", "Vérifier", "Check")}
              </button>
            ) : (
              <button type="button" onClick={tiep}
                className={`inline-flex cursor-pointer items-center gap-2 rounded-full border-0 px-7 py-3 font-sans text-sm font-extrabold text-white transition-opacity hover:opacity-90 ${ok ? "bg-ok" : "bg-danger"}`}>
                {vt + 1 >= ds.length ? tr("Xem kết quả", "Voir le résultat", "See results") : tr("Tiếp tục", "Continuer", "Continue")} <ArrowRight size={16} />
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="p-5">
          <div className="flex items-center gap-4">
            <span className={`grid h-16 w-16 shrink-0 place-items-center rounded-2xl text-xl font-extrabold tabular-nums ${diem === ds.length ? "bg-ok-soft text-ok" : "bg-primary-soft text-primary"}`}>{diem}/{ds.length}</span>
            <div>
              <p className="m-0 text-lg font-extrabold text-ink">
                {diem === ds.length ? tr("Hoàn hảo!", "Parfait !", "Perfect!") : diem >= ds.length / 2 ? tr("Khá lắm!", "Bien joué !", "Well done!") : tr("Cố thêm chút nữa!", "Encore un effort !", "Keep going!")}
              </p>
              {vong > 0 && <p className="m-0 mt-0.5 text-xs text-soft">{tr("Lượt làm lại không thay đổi điểm đã lưu.", "La reprise ne modifie pas le score enregistré.", "Retries don't change the saved score.")}</p>}
            </div>
          </div>
          {sai.length > 0 && (
            <ul className="m-0 mt-5 grid list-none gap-2 p-0">
              {sai.map((r) => {
                const q = tatCa[r.i];
                return (
                  <li key={r.i} className="rounded-2xl border border-solid border-line p-3 text-sm">
                    <p lang="fr" className="m-0 font-semibold text-ink">{choTrong(q.de)}</p>
                    <p className="m-0 mt-1"><span lang="fr" className="text-danger line-through">{q.loai === "qcm" ? q.pa[r.tl] : q.loai === "sap" ? ghepSap(q, r.tl) : r.tl}</span> → <strong lang="fr" className="text-ok">{q.loai === "qcm" ? q.pa[q.dap] : q.dap[0]}</strong></p>
                  </li>
                );
              })}
            </ul>
          )}
          <div className="mt-5 flex flex-wrap gap-3">
            {sai.length > 0 && (
              <button type="button" onClick={() => batDau(sai.map((r) => r.i))}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border-0 bg-primary px-5 py-2.5 font-sans text-sm font-extrabold text-on-primary hover:opacity-90">
                <RotateCcw size={15} /> {tr("Làm lại câu sai", "Refaire les erreurs", "Retry mistakes")} ({sai.length})
              </button>
            )}
            <button type="button" onClick={() => batDau(tatCa.map((_, k) => k))}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-solid border-line bg-surface px-5 py-2.5 font-sans text-sm font-bold text-ink hover:border-primary">
              <RotateCcw size={15} /> {tr("Làm lại từ đầu", "Tout recommencer", "Start over")}
            </button>
          </div>
        </div>
      )}
    </section>
  );
}

/* Bài luyện thêm: tìm trong thư viện THẬT theo từ khoá chủ điểm. */
function LuyenThem({ bai }) {
  const kho = usePracticeStore();
  const navigate = useNavigate();
  const ds = useMemo(() => {
    if (!Array.isArray(kho)) return null;
    const tk = (bai.tuKhoa ?? []).map(boDau);
    return kho.filter((ex) => (ex.questions ?? []).length && tk.some((k) => boDau(`${ex.title} ${ex.topic ?? ""} ${ex.consigne ?? ""}`).includes(k))).slice(0, 4);
  }, [kho, bai]);
  if (!ds?.length) return null;
  return (
    <section className="mt-6">
      <h2 className="m-0 mb-3 text-base font-extrabold text-ink">{tr("Luyện thêm trong thư viện", "S'entraîner davantage", "More practice")}</h2>
      <div className="grid gap-2 sm:grid-cols-2">
        {ds.map((ex) => (
          <button key={ex.id} type="button" onClick={() => navigate("/etudiant/entrainement", { state: { moBai: ex.id } })}
            className="group flex cursor-pointer items-center gap-3 rounded-2xl border border-solid border-line bg-surface p-3 text-left font-sans hover:border-primary">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-primary-soft text-primary"><Dumbbell size={16} /></span>
            <span className="min-w-0 flex-1"><span className="block truncate text-sm font-bold text-ink">{ex.title}</span><span className="text-xs text-soft">{ex.level}</span></span>
            <ArrowRight size={15} className="text-primary transition-transform group-hover:translate-x-0.5" />
          </button>
        ))}
      </div>
    </section>
  );
}

function TrangBai({ bai, ketQua, onGhi, goc, congKhai }) {
  const i = TAT_CA.findIndex((b) => b.ma === bai.ma);
  const sau = TAT_CA[i + 1];
  const dau = useRef(null);
  /* Trang công khai: về đỉnh cửa sổ để thấy cả đường dẫn dưới thanh trên cố định. */
  useEffect(() => { if (congKhai) window.scrollTo(0, 0); else dau.current?.scrollIntoView({ block: "start" }); }, [bai.ma, congKhai]);
  const cacPhan = useMemo(() => chiaPhan(bai), [bai]);
  const [daLam, setDaLam] = useState({});
  const [dangXem, setDangXem] = useState("a");
  useEffect(() => { setDaLam({}); setDangXem("a"); }, [bai.ma]);
  /* Mục lục tô phần đang đọc: phần nào chạm vùng trên màn hình thì sáng lên. */
  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver((es) => {
      for (const e of es) if (e.isIntersecting) setDangXem(e.target.dataset.phan);
    }, { rootMargin: "-15% 0px -70% 0px" });
    document.querySelectorAll("[data-phan]").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [bai.ma, cacPhan]);
  const toi = (id) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  const mucLuc = [
    ...cacPhan.map((ph) => ({ id: `phan-${ph.chu}`, khoa: ph.chu, ten: ph.ten, nhan: ph.chu, xong: daLam[ph.chu],
      phu: daLam[ph.chu] ? `${daLam[ph.chu].diem}/${daLam[ph.chu].tong}` : `${ph.cau.length} ${tr("câu", "q.", "q.")}` })),
    { id: "phan-on-tap", khoa: "on", ten: tr("Ôn tập cả bài", "Révision de la leçon", "Lesson review"), nhan: null, phu: `${bai.baiTap.length} ${tr("câu", "q.", "q.")}` },
  ];

  return (
    <div ref={dau} className="mx-auto max-w-6xl px-4 pb-24 pt-6">
      <Link to={goc} className="inline-flex items-center gap-1.5 text-sm font-semibold text-soft no-underline hover:text-ink">
        <ArrowLeft size={15} /> {tr("Tất cả bài học", "Toutes les leçons", "All lessons")}
      </Link>
      <header className={`mt-4 rounded-3xl bg-gradient-to-br ${MAU_CAP[bai.cap]} p-6 text-white shadow-lg`}>
        <p className="m-0 text-xs font-extrabold uppercase tracking-[0.18em] text-white/80">{tenCap(bai.cap)} · {tr("Bài", "Leçon", "Lesson")} {TAT_CA.filter((b) => b.cap === bai.cap).findIndex((b) => b.ma === bai.ma) + 1}</p>
        <h1 className="m-0 mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">{bai.ten}</h1>
        <p lang="fr" className="m-0 mt-1 text-sm font-semibold italic text-white/85">{bai.tenFr}</p>
        <p className="m-0 mt-3 text-sm text-white/90">{bai.tomTat}</p>
        {ketQua && <p className="m-0 mt-3 inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-xs font-extrabold"><Check size={13} /> {tr("Điểm tốt nhất", "Meilleur score", "Best score")}: {ketQua.diem}/{ketQua.tong}</p>}
      </header>

      {/* Màn hẹp: dải chữ cái dính trên đầu khi cuộn */}
      <nav className={`no-scrollbar sticky ${congKhai ? "top-16" : "top-0"} z-10 -mx-4 mt-4 flex gap-2 overflow-x-auto bg-bg px-4 py-2 lg:hidden`}>
        {mucLuc.map((m) => (
          <button key={m.khoa} type="button" onClick={() => toi(m.id)} title={m.ten}
            className={`flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border-0 px-3 py-1.5 font-sans text-sm font-extrabold ${dangXem === m.khoa ? "bg-primary text-on-primary" : m.xong ? "bg-ok-soft text-ok" : "bg-surface text-ink"}`}>
            {m.nhan ? (m.xong ? <Check size={13} /> : m.nhan) : <Dumbbell size={13} />}
            <span className="max-w-[9rem] truncate font-semibold">{m.ten}</span>
          </button>
        ))}
      </nav>

      <div className="lg:mt-6 lg:grid lg:grid-cols-[250px_minmax(0,1fr)] lg:items-start lg:gap-6">
        {/* Màn rộng: mục lục cột trái, dính theo khi cuộn */}
        <aside className={`hidden lg:sticky lg:block ${congKhai ? "lg:top-20" : "lg:top-4"}`}>
          <nav className="rounded-3xl border border-solid border-line bg-surface p-4">
            <p className="m-0 px-2 text-xs font-extrabold uppercase tracking-wider text-soft">{tr("Các phần của bài", "Plan de la leçon", "Lesson outline")}</p>
            <ol className="m-0 mt-2 grid list-none gap-1 p-0">
              {mucLuc.map((m) => {
                const dang = dangXem === m.khoa;
                return (
                  <li key={m.khoa}>
                    <button type="button" onClick={() => toi(m.id)}
                      className={`flex w-full cursor-pointer items-start gap-2.5 rounded-xl border-0 px-2 py-2 text-left font-sans transition-colors ${dang ? "bg-primary-soft" : "bg-transparent hover:bg-surface2"}`}>
                      <span className={`grid h-6 w-6 shrink-0 place-items-center rounded-lg text-xs font-extrabold ${m.xong ? "bg-ok text-white" : dang ? "bg-primary text-on-primary" : m.nhan ? "bg-primary-soft text-primary" : "bg-surface2 text-soft"}`}>
                        {m.nhan ? (m.xong ? <Check size={12} /> : m.nhan) : <Dumbbell size={12} />}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className={`block text-sm leading-snug ${dang ? "font-extrabold text-ink" : "font-semibold text-ink"}`}>{m.ten}</span>
                        <span className="block text-xs text-soft">{m.phu}</span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </nav>
        </aside>

        <div className="min-w-0">
          {cacPhan.map((ph) => (
            <div key={`${bai.ma}-${ph.chu}`} id={`phan-${ph.chu}`} data-phan={ph.chu} className={congKhai ? "scroll-mt-32 lg:scroll-mt-20" : "scroll-mt-16 lg:scroll-mt-4"}>
              <article className="mt-6 rounded-3xl bg-surface p-5 shadow-[0_8px_30px_rgb(0,0,0,0.04)] first:mt-0 sm:p-7">
                <h2 className="m-0 flex items-center gap-3 text-lg font-extrabold text-ink">
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-primary text-sm text-on-primary">{ph.chu}</span>{ph.ten}
                </h2>
                {ph.giai && <GiaiThichNguPhap html={ph.giai} />}
                {ph.khoi.map((k, j) => <Khoi key={j} k={j === 0 && k.tieuDe === ph.ten ? { ...k, tieuDe: null } : k} />)}
              </article>
              {ph.cau.length > 0 && (
                <ThucHanh bai={bai} cau={ph.cau} tieuDe={`${tr("Luyện tập phần", "Exercices partie", "Practice part")} ${ph.chu}`}
                  onXong={(diem, tong) => setDaLam((x) => ({ ...x, [ph.chu]: { diem, tong } }))} />
              )}
            </div>
          ))}
          <div id="phan-on-tap" data-phan="on" className={`mt-10 ${congKhai ? "scroll-mt-32 lg:scroll-mt-20" : "scroll-mt-16 lg:scroll-mt-4"}`}>
            <ThucHanh key={bai.ma} bai={bai} tieuDe={tr("Ôn tập cả bài", "Révision de la leçon", "Lesson review")} onXong={onGhi} />
          </div>
          {!congKhai && <LuyenThem bai={bai} />}
          {sau && (
            <Link to={`${goc}/${sau.ma}`} className="mt-8 flex items-center justify-between gap-3 rounded-2xl bg-primary-soft p-4 text-primary no-underline hover:opacity-90">
              <span><span className="block text-xs font-bold uppercase tracking-wide">{tr("Bài tiếp theo", "Leçon suivante", "Next lesson")}</span><span className="block font-extrabold">{sau.ten}</span></span>
              <ArrowRight size={18} />
            </Link>
          )}
          {congKhai && <MoiDangKy />}
        </div>
      </div>
    </div>
  );
}

/* Khối mời tạo tài khoản ở cuối bài công khai (21/12). Nền gradient viết cứng là
   ngoại lệ có chủ ý như dải mời trang chủ: chữ trên nó luôn trắng. */
function MoiDangKy() {
  return (
    <HienDan className="relative mt-8 overflow-hidden rounded-[2rem] bg-gradient-to-br from-indigo-600 via-primary to-sky-500 p-6 text-white shadow-[0_20px_50px_rgba(37,99,235,0.28)] sm:p-8">
      <span aria-hidden className="absolute -left-16 -top-16 h-48 w-48 rounded-full bg-white/10" />
      <div className="relative flex items-center gap-5">
        <div className="min-w-0 flex-1">
          <p className="m-0 inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-extrabold uppercase tracking-wider"><Sparkles size={13} /> {tr("Bạn vừa học xong bài này!", "Leçon terminée !", "Lesson done!")}</p>
          <p className="m-0 mt-3 text-xl font-extrabold leading-snug sm:text-2xl" style={{ textWrap: "balance" }}>{tr("Tạo tài khoản miễn phí để lưu kết quả làm bài, mở lộ trình DELF và hỏi đáp ngữ pháp trực tiếp cùng AI Léon", "Créez un compte gratuit pour garder vos résultats, ouvrir le parcours DELF et poser vos questions de grammaire à Léon, l'IA", "Create a free account to save your results, unlock the DELF path and ask Léon, the AI, your grammar questions")}</p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link to="/login?dang-ky=1" className="inline-flex items-center gap-2 rounded-2xl bg-white px-5 py-2.5 text-sm font-extrabold text-primary no-underline shadow-lg transition-transform hover:-translate-y-0.5">{tr("Tạo tài khoản miễn phí", "Créer un compte gratuit", "Create a free account")} <ArrowRight size={16} /></Link>
            <Link to="/login" className="inline-flex items-center gap-2 rounded-2xl border border-solid border-white/40 px-5 py-2.5 text-sm font-bold text-white no-underline transition-colors hover:bg-white/10"><LogIn size={15} /> {tr("Đăng nhập", "Connexion", "Sign in")}</Link>
          </div>
        </div>
        <Leon cam="phap" size={120} className="mcf-leon-bay shrink-0 drop-shadow-[0_14px_20px_rgba(0,0,0,0.3)] max-sm:hidden" />
      </div>
    </HienDan>
  );
}

/* Khung trang công khai: thanh trên kính mờ + chân trang dùng chung với trang chủ
 * (21/12). Trang đọc bài, bài khoá, bài xếp trình độ có đường dẫn « Trang chủ /
 * Ngữ pháp / … » ngay dưới thanh trên. */
function DuongDan({ muc }) {
  return (
    <nav aria-label={tr("Đường dẫn", "Fil d'Ariane", "Breadcrumb")} className="mx-auto max-w-6xl px-4 pt-20">
      <ol className="m-0 flex list-none flex-wrap items-center gap-1 p-0 text-xs font-semibold text-soft">
        {muc.map(([ten, to], i) => (
          <li key={i} className="flex items-center gap-1">
            {i > 0 && <ChevronRight size={13} aria-hidden className="opacity-60" />}
            {to ? <Link to={to} className="text-soft no-underline hover:text-primary">{ten}</Link> : <span className="text-ink">{ten}</span>}
          </li>
        ))}
      </ol>
    </nav>
  );
}
function BaiKhoa({ bai }) {
  return (
    <div className="mx-auto max-w-xl px-4 py-16 text-center">
      <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-primary-soft text-primary"><Lock size={26} /></span>
      <h1 className="m-0 mt-4 text-2xl font-extrabold text-ink">{bai.cap} · {bai.ten}</h1>
      <p className="m-0 mt-2 text-sm text-soft">{tr(`Bài này dành cho tài khoản FRACILE. Đăng nhập miễn phí để học toàn bộ ${TAT_CA.length} bài, luyện tập và lưu tiến độ.`, `Cette leçon est réservée aux comptes FRACILE. Connectez-vous gratuitement pour accéder aux ${TAT_CA.length} leçons.`, `This lesson is for FRACILE accounts. Sign in for free to access all ${TAT_CA.length} lessons.`)}</p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link to="/login" className="inline-flex items-center gap-1.5 rounded-full bg-primary px-5 py-2.5 text-sm font-bold text-on-primary no-underline"><LogIn size={15} /> {tr("Đăng nhập", "Connexion", "Sign in")}</Link>
        <Link to="/ngu-phap" className="inline-flex items-center gap-1.5 rounded-full border border-solid border-line bg-surface px-5 py-2.5 text-sm font-bold text-ink no-underline">{tr("Xem bài mở miễn phí", "Leçons gratuites", "Free lessons")}</Link>
      </div>
    </div>
  );
}

/* ─────────── Bài kiểm tra xếp trình độ (17/10) ───────────
 * 4 câu trắc nghiệm / đúng-sai ngẫu nhiên mỗi trình độ A1 → C1 (20 câu), lấy từ chính
 * ngân hàng câu luyện. Trình độ đầu tiên có dưới 3/4 câu đúng là nơi nên bắt đầu;
 * đúng hết thì gợi ý ôn C1. Kết quả lưu ở máy (localStorage) để trang chủ dùng khi
 * hồ sơ chưa có trình độ. Từ 07/12 (migration 263): hồ sơ CHƯA khai trình độ thì kết quả được tự khai
 * vào hồ sơ; hồ sơ đã có trình độ thì không đổi. */
const CAP_XEP = ["A1", "A2", "B1", "B2", "C1"];
export const KHOA_XEP = "mcf-xep-trinh-do";
function XepTrinhDo({ goc }) {
  const de = useMemo(() => CAP_XEP.flatMap((c) => {
    const kho = TAT_CA.filter((b) => b.cap === c).flatMap((b) => chiaPhan(b).flatMap((p) => p.cau.map((q) => ({ ...q, __ma: q.__ma ?? b.ma }))))
      .filter((q) => q.loai === "qcm" || q.loai === "vf");
    return [...kho].sort(() => Math.random() - 0.5).slice(0, 4).map((q) => ({ ...q, __cap: c }));
  }), []);
  const [kq, setKq] = useState(null);
  const ketQua = (ds) => {
    const theoCap = CAP_XEP.map((c) => ({ c, dung: ds.filter((r) => r.ok && de[r.i].__cap === c).length, tong: de.filter((q) => q.__cap === c).length }));
    const yeu = theoCap.find((x) => x.dung < 3);
    const nen = yeu ? yeu.c : "C1";
    setKq({ theoCap, nen, vung: !yeu });
    try { localStorage.setItem(KHOA_XEP, JSON.stringify({ cap: nen, luc: Date.now() })); } catch { /* bỏ qua */ }
    /* Chưa đăng nhập thì máy chủ trả null, không ghi gì. */
    supabase.rpc("tu_khai_trinh_do", { p_cap: nen }).then(() => {}, () => {});
  };
  const dau = kq && TAT_CA.find((b) => b.cap === kq.nen);
  return (
    <div className="mx-auto max-w-3xl px-4 pb-24 pt-6">
      <Link to={goc} className="inline-flex items-center gap-1.5 text-sm font-semibold text-soft no-underline hover:text-ink"><ArrowLeft size={15} /> {tr("Tất cả bài học", "Toutes les leçons", "All lessons")}</Link>
      <h1 className="m-0 mt-4 text-2xl font-extrabold text-ink">{tr("Kiểm tra xếp trình độ ngữ pháp", "Test de niveau en grammaire", "Grammar placement test")}</h1>
      <p className="m-0 mt-1 text-sm text-soft">{tr("20 câu, 4 câu mỗi trình độ từ A1 đến C1. Làm trong khoảng 10 phút. Kết quả chỉ là gợi ý nơi nên bắt đầu học.", "20 questions, 4 par niveau de A1 à C1, environ 10 minutes. Le résultat indique où commencer.", "20 questions, 4 per level from A1 to C1, about 10 minutes. The result suggests where to start.")}</p>
      {!kq ? (
        <ThucHanh cau={de} tieuDe={tr("Bài xếp trình độ", "Test de niveau", "Placement test")} onKetQua={ketQua} />
      ) : (
        <section className="mt-6 rounded-3xl bg-surface p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
          <p className="m-0 text-xs font-extrabold uppercase tracking-wider text-soft">{tr("Kết quả", "Résultat", "Result")}</p>
          <p className="m-0 mt-1 text-2xl font-extrabold text-ink">
            {kq.vung ? tr("Bạn đã vững đến C1. Hãy ôn các bài C1.", "Vous maîtrisez jusqu'au C1. Révisez le C1.", "You are solid up to C1. Review C1.") : tr(`Bạn nên bắt đầu ở trình độ ${kq.nen}`, `Commencez au niveau ${kq.nen}`, `Start at level ${kq.nen}`)}
          </p>
          <div className="mt-4 grid grid-cols-5 gap-2">
            {kq.theoCap.map((x) => (
              <div key={x.c} className={`rounded-xl p-2 text-center ${x.c === kq.nen ? "bg-primary-soft" : "bg-surface2"}`}>
                <p className="m-0 text-xs font-extrabold text-ink">{x.c}</p>
                <p className={`m-0 text-lg font-extrabold tabular-nums ${x.dung >= 3 ? "text-ok" : "text-danger"}`}>{x.dung}/{x.tong}</p>
              </div>
            ))}
          </div>
          <div className="mt-5 flex flex-wrap gap-3">
            {dau && <Link to={`${goc}/${dau.ma}`} className="inline-flex items-center gap-1.5 rounded-full bg-primary px-5 py-2.5 text-sm font-bold text-on-primary no-underline">{tr("Học bài đầu tiên", "Première leçon", "First lesson")}: {dau.ten} <ArrowRight size={15} /></Link>}
            <Link to={goc} className="inline-flex items-center rounded-full border border-solid border-line bg-surface px-5 py-2.5 text-sm font-bold text-ink no-underline">{tr("Xem tất cả bài", "Toutes les leçons", "All lessons")}</Link>
          </div>
        </section>
      )}
    </div>
  );
}

export default function NguPhap({ congKhai = false, lang, langs, onLang }) {
  const goc = congKhai ? "/ngu-phap" : "/etudiant/ngu-phap";
  const { ma } = useParams();
  const [ketQua, setKetQua] = useState({});
  /* Lớp đè giáo viên sửa (migration 166): nạp xong thì dựng lại bài bằng key. */
  const [pbSua, setPbSua] = useState(0);
  useEffect(() => { napSuaNguPhap(supabase).then(setPbSua); }, []);
  useEffect(() => {
    let con = true;
    supabase.from("bai_hoc_ket_qua").select("ma_bai, diem, tong").then(({ data }) => {
      if (con && Array.isArray(data)) setKetQua(Object.fromEntries(data.map((r) => [r.ma_bai, r])));
    }).catch(() => {});
    return () => { con = false; };
  }, []);

  const ghi = async (maBai, diem, tong) => {
    setKetQua((k) => ({ ...k, [maBai]: { ma_bai: maBai, diem: Math.max(diem, k[maBai]?.diem ?? 0), tong } }));
    try { await supabase.rpc("ghi_bai_hoc", { p_ma: maBai, p_diem: diem, p_tong: tong }); } catch { /* chưa đăng nhập: vẫn học được, chỉ không lưu */ }
  };

  const bai = ma ? TAT_CA.find((b) => b.ma === ma) : null;
  const moDuoc = (b) => !congKhai || BAI_CONG_KHAI.has(b.ma);
  /* SEO chỉ cho trang công khai (17/10). Nội dung tiếng Việt cho người Việt học
     tiếng Pháp, nên tiêu đề / mô tả viết tiếng Việt, kèm tên bài tiếng Pháp. */
  useSeo(!congKhai ? {} : bai ? {
    tieuDe: `${bai.ten} (${bai.tenFr}) · Ngữ pháp tiếng Pháp ${bai.cap} | FRACILE`,
    moTa: `${bai.tomTat} Bài học miễn phí có giải thích dễ hiểu, ví dụ và bài luyện chấm ngay.`,
    duongDan: `/ngu-phap/${bai.ma}`,
    jsonLd: moDuoc(bai) ? {
      "@context": "https://schema.org", "@type": "LearningResource",
      name: `${bai.ten} (${bai.tenFr})`, description: bai.tomTat, inLanguage: "vi",
      educationalLevel: bai.cap === "A0" ? "A1" : bai.cap, learningResourceType: "Lesson",
      teaches: bai.tenFr, isAccessibleForFree: true,
      url: `https://www.fracile.vn/ngu-phap/${bai.ma}`,
      provider: { "@type": "Organization", name: "FRACILE", url: "https://www.fracile.vn" },
    } : null,
  } : {
    tieuDe: "Ngữ pháp tiếng Pháp miễn phí từ A1 đến C1 | FRACILE",
    moTa: `Học ngữ pháp tiếng Pháp bằng tiếng Việt: ${TAT_CA.length} bài từ nhập môn đến C1, giải thích dễ hiểu, ví dụ, lỗi người Việt hay mắc và bài luyện chấm ngay. ${BAI_CONG_KHAI.size} bài học miễn phí không cần đăng nhập.`,
    duongDan: "/ngu-phap",
    jsonLd: {
      "@context": "https://schema.org", "@type": "Course",
      name: "Ngữ pháp tiếng Pháp từ A1 đến C1", inLanguage: "vi",
      description: `${TAT_CA.length} bài ngữ pháp tiếng Pháp giải thích bằng tiếng Việt, kèm bài luyện.`,
      provider: { "@type": "Organization", name: "FRACILE", url: "https://www.fracile.vn" },
      hasPart: TAT_CA.filter((b) => BAI_CONG_KHAI.has(b.ma)).map((b) => ({ "@type": "LearningResource", name: b.ten, url: `https://www.fracile.vn/ngu-phap/${b.ma}` })),
    },
  });
  const khung = (noiDung, heroToi = false) => (congKhai
    ? <KhungCongKhai heroToi={heroToi} lang={lang} langs={langs} onLang={onLang}>{noiDung}</KhungCongKhai>
    : noiDung);
  const nhanNP = tr("Ngữ pháp", "Grammaire", "Grammar");
  const nhanTC = tr("Trang chủ", "Accueil", "Home");
  /* Bài xếp trình độ (17/10): sau mọi hook để giữ thứ tự hook. */
  if (ma === "xep-trinh-do") return khung(<>
    {congKhai && <DuongDan muc={[[nhanTC, "/"], [nhanNP, "/ngu-phap"], [tr("Xếp trình độ", "Test de niveau", "Placement test")]]} />}
    <XepTrinhDo key={pbSua} goc={goc} />
  </>);
  if (ma && bai) {
    const trang = moDuoc(bai) ? <TrangBai key={pbSua} bai={bai} ketQua={ketQua[bai.ma]} onGhi={(d, t) => ghi(bai.ma, d, t)} goc={goc} congKhai={congKhai} /> : <BaiKhoa bai={bai} />;
    return khung(<>
      {congKhai && <DuongDan muc={[[nhanTC, "/"], [nhanNP, "/ngu-phap"], [tenCap(bai.cap), `/ngu-phap?cap=${bai.cap}`], [bai.ten]]} />}
      {trang}
    </>);
  }
  return khung(<DanhMuc congKhai={congKhai} goc={goc} ketQua={ketQua} moDuoc={moDuoc} />, congKhai);
}

/* ─────────── Danh mục bài (21/12) ───────────
 * Ô tìm lọc tức thì theo tên Việt, tên Pháp và từ khoá (không dấu); dải trình độ
 * dính dưới thanh trên. Trang công khai đọc ?q= và ?cap= (trang chủ chuyển sang
 * kèm hai tham số này) và ghi lại khi đổi, để chép đường dẫn là giữ được bộ lọc. */
const boDauTim = (x) => String(x ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/gi, "d").toLowerCase();

function DanhMuc({ congKhai, goc, ketQua, moDuoc }) {
  const [thamSo, datThamSo] = useSearchParams();
  const [q, setQ] = useState(() => thamSo.get("q") ?? "");
  const capUrl = thamSo.get("cap");
  const [cap, setCap] = useState(() => (CAP.includes(capUrl) ? capUrl : null));
  /* Ghi bộ lọc lên URL (replace, không chồng lịch sử). */
  useEffect(() => {
    const ts = new URLSearchParams();
    if (q.trim()) ts.set("q", q.trim());
    if (cap) ts.set("cap", cap);
    if (ts.toString() !== thamSo.toString()) datThamSo(ts, { replace: true });
  }, [q, cap]); // eslint-disable-line react-hooks/exhaustive-deps
  /* Đổi bộ lọc khi đang ở dưới sâu thì cuộn về đầu danh sách. */
  const dauDs = useRef(null);
  const veDau = () => {
    const el = dauDs.current;
    if (el && el.getBoundingClientRect().top < 0) el.scrollIntoView({ block: "start", behavior: "smooth" });
  };

  const k = boDauTim(q.trim());
  const khop = (b) => !k || boDauTim(`${b.ten} ${b.tenFr} ${(b.tuKhoa ?? []).join(" ")}`).includes(k);
  const loc = TAT_CA.filter(khop);
  const soTheoCap = Object.fromEntries(CAP.map((c) => [c, loc.filter((b) => b.cap === c).length]));
  const capHien = CAP.filter((c) => (!cap || c === cap) && soTheoCap[c] > 0);
  const daHoc = TAT_CA.filter((b) => ketQua[b.ma]).length;

  const oTim = (
    <div className={`flex items-center gap-2 rounded-2xl p-1.5 ${congKhai ? "bg-white text-slate-900 shadow-[0_20px_50px_rgba(15,23,42,0.28)] focus-within:ring-4 focus-within:ring-sky-300/40" : "border border-solid border-line bg-surface focus-within:border-primary"}`}>
      <Search size={20} className="ml-2.5 shrink-0 text-primary" />
      <input value={q} onChange={(e) => { setQ(e.target.value); }} type="text" enterKeyHint="search"
        placeholder={tr("Tìm bài: passé composé, subjonctif, mạo từ…", "Chercher : passé composé, subjonctif, articles…", "Search: passé composé, subjonctif, articles…")}
        aria-label={tr("Tìm bài ngữ pháp", "Chercher une leçon", "Search lessons")}
        className={`min-w-0 flex-1 border-0 bg-transparent py-2 font-sans text-base outline-none sm:text-lg ${congKhai ? "text-slate-900 placeholder:text-slate-500" : "text-ink placeholder:text-soft"}`} />
      {q && <button type="button" onClick={() => setQ("")} aria-label={tr("Xoá", "Effacer", "Clear")} className={`cursor-pointer border-0 bg-transparent p-1.5 ${congKhai ? "text-slate-500" : "text-soft"}`}><X size={18} /></button>}
    </div>
  );

  return (
    <>
      {congKhai ? (
        /* Sân khấu nền xanh như trang chủ (ngoại lệ màu có chủ ý: chữ luôn trắng). */
        <header className="relative overflow-hidden bg-gradient-to-br from-[#17359E] via-[#2563EB] to-[#4338CA] pb-14 pt-28 text-white dark:from-[#0B132B] dark:via-[#1E3A8A] dark:to-[#312E81] sm:pb-16 sm:pt-32">
          <span aria-hidden className="pointer-events-none absolute inset-0 [background-image:linear-gradient(rgba(255,255,255,0.07)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.07)_1px,transparent_1px)] [background-size:32px_32px] [mask-image:radial-gradient(ellipse_at_center,black_35%,transparent_80%)]" />
          <span aria-hidden className="absolute -right-24 -top-24 h-80 w-80 rounded-full bg-sky-300/25 blur-3xl" />
          <div className="relative mx-auto grid max-w-6xl items-center gap-8 px-4 sm:px-6 lg:grid-cols-[1fr_auto]">
            <div className="min-w-0">
              <span className="inline-flex items-center gap-2 rounded-full border border-solid border-white/25 bg-white/15 px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider backdrop-blur">
                <BookA size={14} /> {tr(`${TAT_CA.length} chủ điểm · A0 đến C1`, `${TAT_CA.length} leçons · A0 à C1`, `${TAT_CA.length} topics · A0 to C1`)}
              </span>
              <h1 className="m-0 mt-4 text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl" style={{ textWrap: "balance" }}>{tr("Ngữ pháp tiếng Pháp giải thích bằng tiếng Việt", "La grammaire française expliquée en vietnamien", "French grammar explained in Vietnamese")}</h1>
              <p className="m-0 mt-3 max-w-2xl text-base text-blue-50/90">{tr(`Mỗi bài: lý thuyết dễ hiểu, ví dụ có phát âm, lỗi hay mắc và bài luyện chấm ngay. ${BAI_CONG_KHAI.size} bài đọc miễn phí, không cần tài khoản.`, `Chaque leçon : explications, exemples audio, erreurs fréquentes et exercices corrigés. ${BAI_CONG_KHAI.size} leçons gratuites, sans compte.`, `Each lesson: clear explanations, audio examples, common mistakes and instant practice. ${BAI_CONG_KHAI.size} free lessons, no account needed.`)}</p>
              <div className="mt-6 max-w-2xl">{oTim}</div>
            </div>
            <Leon cam="hoc" size={170} className="mcf-leon-bay hidden shrink-0 drop-shadow-[0_20px_30px_rgba(0,0,0,0.3)] lg:block" />
          </div>
        </header>
      ) : null}

      <div className={`mx-auto max-w-6xl px-4 pb-24 ${congKhai ? "" : "pt-6"}`}>
        {!congKhai && <HocTapTab />}
        {!congKhai && (
          <DaiDauTrang kieu="ngu_phap" cam="hoc" nhan={<><BookA size={14} /> {tr("Học trước, luyện sau", "Apprendre puis pratiquer", "Learn, then practise")}</>}
            tieuDe={tr("Học ngữ pháp", "Grammaire", "Grammar")}
            moTa={tr("Mỗi bài: lý thuyết dễ hiểu, ví dụ, lỗi hay mắc và vài câu thực hành ngay bên dưới.", "Chaque leçon : explications claires, exemples, erreurs fréquentes et exercices.", "Each lesson: clear explanations, examples, common mistakes and quick practice.")}>
            <span className="inline-flex rounded-full bg-black/20 px-3 py-1 text-xs font-extrabold tabular-nums">{tr("Đã học", "Leçons faites", "Done")}: {daHoc}/{TAT_CA.length}</span>
          </DaiDauTrang>
        )}
        {/* Trong app: thanh trình độ giống Học từ vựng (23/12, theo chủ dự án), ô tìm nằm dưới. */}
        {!congKhai && <>
          <ThanhTrinhDo id="np-cap" chon={cap} onChon={setCap}
            ds={[{ ma: null, ten: tr("Tất cả", "Tous", "All"), mau: "from-blue-600 to-indigo-700", Icon: LayoutGrid },
              ...CAP.map((c) => ({ ma: c, ten: c, mo: MO_TA_CAP()[c], mau: MAU_CAP[c] }))]} />
          <div className="mt-4">{oTim}</div>
        </>}

        {/* Trang công khai: dải trình độ dính dưới thanh trên khi cuộn */}
        {congKhai && <div ref={dauDs} className="sticky top-16 z-30 -mx-4 mt-4 scroll-mt-20 bg-bg/90 px-4 py-3 backdrop-blur-xl">
          <div className="no-scrollbar flex gap-2 overflow-x-auto" role="group" aria-label={tr("Lọc theo trình độ", "Filtrer par niveau", "Filter by level")}>
            {[null, ...CAP].map((c) => {
              const chon = cap === c;
              const so = c ? soTheoCap[c] : loc.length;
              return (
                <button key={c ?? "tat-ca"} type="button" aria-pressed={chon} onClick={() => { setCap(c); veDau(); }}
                  className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-solid px-3.5 py-1.5 font-sans text-sm font-extrabold transition-all ${chon ? "border-primary bg-primary text-white shadow-md shadow-primary/25" : "border-line bg-surface text-ink hover:-translate-y-0.5 hover:border-primary/50"}`}>
                  {c ? tenCap(c) : tr("Tất cả", "Tous", "All")}
                  <span className={`rounded-full px-1.5 text-[11px] tabular-nums ${chon ? "bg-white/20 text-white" : "bg-surface2 text-soft"}`}>{so}</span>
                </button>
              );
            })}
          </div>
        </div>}

        {/* Bài xếp trình độ: thẻ Bento nổi bật */}
        {!k && !cap && (
          <HienDan className="mt-4">
            <Link to={`${goc}/xep-trinh-do`} className="group relative isolate flex flex-col gap-4 rounded-2xl border border-solid border-primary/30 bg-surface p-5 text-ink no-underline shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/50 hover:shadow-lg sm:flex-row sm:items-center sm:p-6">
              <HinhChim Icon={Compass} size={150} />
              <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-indigo-500 to-primary text-white shadow-lg shadow-indigo-500/30"><Compass size={26} /></span>
              <span className="min-w-0 flex-1">
                <span className="inline-flex rounded-full bg-indigo-600 px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wider text-white">{tr("10 phút · Miễn phí", "10 min · Gratuit", "10 min · Free")}</span>
                <span className="mt-2 block text-xl font-extrabold">{tr("Chưa biết bắt đầu từ đâu? Kiểm tra xếp trình độ ngữ pháp", "Par où commencer ? Faites le test de niveau", "Not sure where to start? Take the placement test")}</span>
                <span className="mt-1 block text-sm text-soft">{tr("20 câu, 4 câu mỗi trình độ từ A1 đến C1. Làm xong biết ngay nên học từ bài nào, khỏi đọc lại phần đã vững.", "20 questions, 4 par niveau de A1 à C1. Vous saurez par quelle leçon commencer.", "20 questions, 4 per level from A1 to C1. You will know which lesson to start with.")}</span>
              </span>
              <span className="inline-flex shrink-0 items-center gap-2 self-start rounded-2xl bg-primary px-5 py-3 text-sm font-extrabold text-on-primary shadow-md shadow-primary/30 sm:self-center">{tr("Làm bài xếp trình độ", "Faire le test", "Take the test")} <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" /></span>
            </Link>
          </HienDan>
        )}

        {capHien.length === 0 && (
          <div className="mt-10 rounded-3xl border border-dashed border-line bg-surface p-8 text-center">
            <p className="m-0 text-lg font-extrabold text-ink">{tr("Chưa thấy bài nào khớp", "Aucune leçon trouvée", "No matching lesson")}</p>
            <p className="m-0 mt-1 text-sm text-soft">{tr("Thử từ khác, viết không dấu cũng được, hoặc bỏ bộ lọc trình độ.", "Essayez un autre mot, ou retirez le filtre de niveau.", "Try another word, or clear the level filter.")}</p>
            <button type="button" onClick={() => { setQ(""); setCap(null); }} className="mt-4 cursor-pointer rounded-full border-0 bg-primary px-5 py-2 font-sans text-sm font-bold text-white">{tr("Xem tất cả bài", "Toutes les leçons", "All lessons")}</button>
          </div>
        )}

        {capHien.map((c) => (
          <section key={c} className="mt-8">
            <h2 className="m-0 mb-3 flex flex-wrap items-center gap-2 text-lg font-extrabold text-ink">
              <span className={`rounded-xl bg-gradient-to-br ${MAU_CAP[c]} px-3 py-1 text-sm text-white`}>{tenCap(c)}</span>
              {c === "A0" && <span className="text-sm font-semibold text-soft">{tr("Bảng chữ cái, phát âm, quy tắc đọc", "Alphabet, sons, règles de lecture", "Alphabet, sounds, reading rules")}</span>}
            </h2>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {TAT_CA.filter((b) => b.cap === c && khop(b)).map((b, stt) => {
                const kq = ketQua[b.ma];
                const khoa = !moDuoc(b);
                const so = TAT_CA.filter((x) => x.cap === c).indexOf(b) + 1;
                return (
                  <HienDan key={b.ma} tre={Math.min(stt, 8) * 45} className="h-full">
                    <Link to={`${goc}/${b.ma}`} className={`${THE_BAM} flex h-full flex-col p-5 no-underline`}>
                      <HinhChim Icon={BookA} />
                      <span className="flex items-start justify-between gap-2">
                        <OMau mau={MAU_CAP[b.cap]} nhan={b.cap}>{so}</OMau>
                        {khoa ? <span className="inline-flex items-center gap-1 rounded-full bg-surface2 px-2.5 py-1 text-[11px] font-bold text-soft"><Lock size={11} /> {tr("Cần tài khoản miễn phí", "Compte gratuit requis", "Free account needed")}</span>
                          : congKhai ? null
                          : kq ? <span className="inline-flex items-center gap-1 rounded-full bg-ok-soft px-2.5 py-1 text-[11px] font-extrabold text-ok"><Check size={12} /> {kq.diem}/{kq.tong}</span>
                          : <span className="rounded-full bg-surface2 px-2.5 py-1 text-[11px] font-bold text-soft">{tr("Chưa học", "À découvrir", "Not started")}</span>}
                      </span>
                      <span className="mt-4 block text-base font-extrabold leading-snug text-ink">{b.ten}</span>
                      <span lang="fr" className="mt-0.5 block text-xs italic text-soft">{b.tenFr}</span>
                      <span className="mt-2 line-clamp-2 text-sm text-soft">{b.tomTat}</span>
                      <ChanThe mau={MAU_CAP[b.cap]}>{kq ? tr("Xem lại bài", "Revoir la leçon", "Review lesson") : tr("Vào bài học", "Ouvrir la leçon", "Open lesson")}</ChanThe>
                    </Link>
                  </HienDan>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </>
  );
}
