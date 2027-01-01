import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Loader2, Grid3x3, BarChart3, CalendarCheck, ArrowRight, Check, ShieldCheck, Clock, AlertTriangle, SearchCheck } from "lucide-react";
import { tr } from "../../shared/i18n.jsx";
import { supabase } from "../../storageShim.js";
import { docBaiThi } from "../../shared/xemLaiThi.js";
import { chanDoan, keHoach7Ngay, DANG, NGUONG_YEU } from "../../shared/chanDoanThi.js";
import { chonBaiNguPhap } from "../../shared/GoiYNguPhap.jsx";
import { grilleToRubric, chuanHoaGrille, rubricCuaPhieu } from "../../shared/grilleRubric.js";
import { nclcTCF, capTcfTP } from "../../shared/tcfCanada.js";
import { diemTcfTuXemLai, laTcf, ketLuanDelf } from "../../shared/ketQuaThi.js";

/* Báo cáo chẩn đoán của một lượt thi (22/12, Phần 4 « Diagnostic Result Report », theo chủ dự án):
 * lưới kết quả từng câu (bấm để mở Studio Chữa Đề đúng câu đó), tỉ lệ đúng theo dạng câu hỏi, điểm
 * ước lượng TCF, và kế hoạch ôn 7 ngày. Số đếm, phần trăm ở đây là thứ chủ dự án yêu cầu rõ trong Phần 4.
 * Dữ liệu câu: rpc xem_lai_bai_thi (chỉ lượt đã nộp của chính mình); nhãn ngữ pháp câu sai: answers (RLS);
 * tiêu chí Viết: pe_ai_goi_y (RLS, phiếu của chính mình). */

const TEN_KY = () => ({ CO: tr("Nghe", "Oral", "Listening"), CE: tr("Đọc", "Écrit", "Reading"), MS: tr("Cấu trúc", "Structures", "Structures") });
const pct = (x) => `${Math.round(x * 100)} %`;
const homNay = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
const cachNgay = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 86400000);
export const thoiLuong = (giay) => {
  if (!giay) return null;
  const g = Math.floor(giay / 3600), p = Math.round((giay % 3600) / 60);
  return g ? tr(`${g} giờ ${p} phút`, `${g} h ${String(p).padStart(2, "0")}`, `${g} h ${p} min`) : tr(`${p} phút`, `${p} min`, `${p} min`);
};

const MAU_O = {
  dung: "bg-ok text-white border-ok",
  sai: "bg-danger text-white border-danger",
  trong: "bg-warn-soft text-warn border-warn",
  mot_phan: "bg-ok-soft text-ok border-ok",
};
const NHAN_O = () => ({ dung: tr("Đúng", "Juste", "Correct"), sai: tr("Sai", "Faux", "Wrong"), trong: tr("Bỏ qua", "Sans réponse", "Skipped"), mot_phan: tr("Đúng một phần", "Partiel", "Partly right") });

/* Tóm tắt Báo cáo Liêm chính của lượt thi cực căng (luot_thi, học sinh đọc được dòng của mình). */
export function TomTatLiemChinh({ luot, huyHieu }) {
  if (!luot || luot.che_do !== "cuc_cang") return null;
  const suCo = (luot.roi_tab ?? 0) + (luot.thoat_toan_man ?? 0);
  return (
    <div className="mt-3 rounded-2xl bg-white/15 p-3 text-xs text-white">
      <p className="m-0 flex items-center gap-1.5 font-extrabold"><ShieldCheck size={14} /> {tr("Báo cáo Liêm chính · Phòng thi giám sát", "Rapport d'intégrité · Salle surveillée", "Integrity report · Proctored room")}</p>
      <p className="m-0 mt-1 text-white/90">
        {suCo === 0 && !luot.tu_nop
          ? tr("Không rời tab, không thoát toàn màn hình suốt bài thi.", "Aucune sortie d'onglet ni du plein écran pendant l'épreuve.", "No tab switch or full-screen exit during the exam.")
          : tr(`Rời tab ${luot.roi_tab ?? 0} lần · thoát toàn màn hình ${luot.thoat_toan_man ?? 0} lần · tổng ${luot.giay_roi ?? 0} giây ngoài phòng thi${luot.tu_nop ? " · bị tự nộp" : ""}.`,
            `Onglet quitté ${luot.roi_tab ?? 0} fois · plein écran quitté ${luot.thoat_toan_man ?? 0} fois · ${luot.giay_roi ?? 0} s hors de la salle${luot.tu_nop ? " · envoi automatique" : ""}.`,
            `Left the tab ${luot.roi_tab ?? 0} times · exited full screen ${luot.thoat_toan_man ?? 0} times · ${luot.giay_roi ?? 0} s away${luot.tu_nop ? " · auto-submitted" : ""}.`)}
        {" "}{huyHieu ? tr("Đạt dấu Hoàn thành Liêm chính.", "Sceau d'intégrité obtenu.", "Integrity seal earned.") : tr("Chưa đủ điều kiện huy hiệu.", "Badge non obtenu.", "Badge not earned.")}
      </p>
      <p className="m-0 mt-1 text-[11px] text-white/70">{tr("Số liệu do trình duyệt ghi lại trong lúc thi, không phải giám sát bằng camera.", "Données relevées par le navigateur pendant l'épreuve, sans caméra.", "Recorded by the browser during the exam, no camera.")}</p>
    </div>
  );
}

/* Dòng thời gian thực làm + lời kết luận DELF/DALF, đặt trong khối kết luận đầu thẻ. TCF không có điểm liệt.
 * 22/12: « CHƯA ĐẠT dù tổng điểm từ 50 % » CHỈ khi tổng thật sự đủ ngưỡng mà có phần dưới 5/25; tổng chưa đủ thì
 * nói thẳng chưa đạt ngưỡng 50 %, phần dưới 5/25 chỉ là lưu ý (luật ở shared/ketQuaThi.js › ketLuanDelf). */
export function DongTongKet({ s, nguongPhan, kl = null }) {
  const k = kl ?? (laTcf(s.level) ? null : ketLuanDelf(s, { nguongPhan }));
  const tl = thoiLuong(s.giayLam);
  const ll = k?.loiLiet;
  return (
    <>
      {tl && <p className="m-0 mt-2 inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-xs font-extrabold"><Clock size={12} /> {tr("Thời gian thực làm:", "Temps réel :", "Actual time:")} {tl}</p>}
      {k?.nhan?.startsWith("le_") && (
        <p className="m-0 mt-2 text-sm font-bold text-white/95">
          {k.nhan === "le_tot" ? tr("Tốt, đạt yêu cầu của kỹ năng này (từ 12,5/25).", "Bien, niveau attendu atteint pour cette compétence (12,5/25 et plus).", "Good, this skill meets the expected level (12.5/25 or more).")
            : k.nhan === "le_cung_co" ? tr("Cần củng cố: trên điểm sàn 5/25 nhưng chưa tới 12,5/25.", "À consolider : au-dessus de 5/25 mais sous 12,5/25.", "Needs work: above the 5/25 floor but under 12.5/25.")
              : tr(`Dưới điểm sàn kỹ năng (${nguongPhan}/25): ưu tiên ôn kỹ năng này.`, `Sous le seuil de la compétence (${nguongPhan}/25) : à travailler en priorité.`, `Below the skill floor (${nguongPhan}/25): make it a priority.`)}
        </p>
      )}
      {ll && (ll.kieu === "liet" || ll.ds.length > 0 || ll.kieu === "tong") && (
        <p className="m-0 mt-2 flex items-start gap-1.5 rounded-xl bg-white/95 px-3 py-2 text-xs font-bold text-slate-900">
          <AlertTriangle size={14} className="mt-0.5 shrink-0 text-warn" />
          <span>{ll.kieu === "liet"
            ? <>{tr("Điểm liệt:", "Note éliminatoire :", "Eliminatory score:")} {ll.ds.join(", ")} {tr(`dưới ${nguongPhan}/25, nên CHƯA ĐẠT dù tổng điểm đã từ 50 % trở lên.`, `sous ${nguongPhan}/25 : échec malgré un total d'au moins 50 %.`, `below ${nguongPhan}/25: not passed even though the total reached 50%.`)}</>
            : <>{tr("Chưa đạt ngưỡng 50 % tổng điểm.", "Seuil de 50 % du total non atteint.", "The 50% total threshold is not reached.")}{ll.ds.length > 0 && <> {tr("Lưu ý: kỹ năng dưới 5/25 cần ưu tiên cải thiện:", "À noter, compétence sous 5/25 à améliorer en priorité :", "Note, skill below 5/25 to improve first:")} {ll.ds.join(", ")}.</>}</>}
          </span>
        </p>
      )}
    </>
  );
}

/* Dữ liệu chẩn đoán của một lượt thi, nạp MỘT lần cho cả hai tab « Bản đồ câu » và « Lộ trình » (22/12, Phần 2).
 * `bat`: chỉ nạp khi lượt đang mở. `duLieu`: bài có sẵn (trang xem thử), không gọi máy chủ. Lượt TCF đã có
 * `s.baiXemLai` (examResults.js đọc để tính điểm) thì dùng lại, khỏi gọi rpc lần hai. */
export function useChanDoan(s, { bat = true, duLieu = null } = {}) {
  const [bai, setBai] = useState(duLieu ?? s.baiXemLai ?? null);
  const [loi, setLoi] = useState("");
  const [nhanSai, setNhanSai] = useState([]);
  const [tieuChi, setTieuChi] = useState([]);
  const [nguPhap, setNguPhap] = useState(null);
  const khoa = (s.attemptIds ?? []).join(",");

  useEffect(() => {
    if (!bat || !khoa) return undefined;
    let huy = false;
    import("../../content/nguPhap/index.js").then(({ TAT_CA }) => { if (!huy) setNguPhap(TAT_CA); }, () => {});
    if (duLieu) return () => { huy = true; };
    if (!s.baiXemLai) docBaiThi(s.attemptIds).then((r) => { if (huy) return; if (r.ok) setBai(r.bai); else setLoi(r.thongBao); });
    supabase.from("answers").select("questions!inner (point_gram)")
      .in("attempt_id", s.attemptIds).eq("correct", false).not("questions.point_gram", "is", null)
      .then(({ data }) => { if (!huy) setNhanSai((data ?? []).map((r) => r.questions?.point_gram).filter(Boolean)); }, () => {});
    /* Tiêu chí Viết (phiếu AI mới nhất từng bài) + phần Viết/Nói điểm thấp mà không có phiếu chi tiết. */
    const pe = s.sections.filter((x) => x.code === "PE" && !x.laTcf);
    const ids = pe.flatMap((x) => x.pe.map((p) => p.answerId)).filter(Boolean);
    const thap = s.sections.filter((x) => (x.code === "PE" || x.code === "PO") && x.score != null && x.points > 0 && x.score / x.points < 0.6)
      .map((x) => ({ id: x.code.toLowerCase(), ten: x.code, diem: x.score, max: x.points, ky: x.code }));
    if (!ids.length) { setTieuChi(thap); return () => { huy = true; }; }
    supabase.from("pe_ai_goi_y").select("answer_id, created_at, ket_qua").in("answer_id", ids).order("created_at", { ascending: false })
      .then(({ data }) => {
        if (huy) return;
        const moi = {};
        for (const d of data ?? []) moi[d.answer_id] ??= d;
        const ra = [];
        for (const sec of pe) {
          const rubric = sec.grille ? chuanHoaGrille(sec.grille, sec.level) : grilleToRubric(sec.level);
          for (const p of sec.pe) {
            const tc = moi[p.answerId]?.ket_qua?.tieu_chi;
            if (!tc) continue;
            for (const c of rubricCuaPhieu(sec.level, tc, rubric)?.criteria ?? []) {
              const d = Number(tc[c.id]?.diem);
              if (Number.isFinite(d) && c.max_score) ra.push({ id: c.id, ten: c.name ?? c.id, diem: d, max: Number(c.max_score), ky: "PE" });
            }
          }
        }
        setTieuChi(ra.length ? [...ra, ...thap.filter((x) => x.ky === "PO")] : thap);
      }, () => { if (!huy) setTieuChi(thap); });
    return () => { huy = true; };
  }, [bat, khoa]); // eslint-disable-line react-hooks/exhaustive-deps

  const cd = useMemo(() => (bai ? chanDoan(bai) : null), [bai]);
  const keHoach = useMemo(() => (cd ? keHoach7Ngay({
    dang: cd.dang, nhanSai, tieuChi, level: s.level,
    baiNguPhap: (n) => (nguPhap ? chonBaiNguPhap(n, s.level, nguPhap) : null),
  }) : []), [cd, nhanSai, tieuChi, nguPhap, s.level]);
  const saiDau = cd?.o.find((x) => x.tt === "sai" || x.tt === "trong") ?? null;
  return { bai, loi, cd, keHoach, saiDau };
}

function TrangThaiNap({ dl }) {
  if (dl.loi) return <p className="m-0 rounded-xl bg-danger-soft p-3 text-sm font-semibold text-ink">{dl.loi}</p>;
  if (!dl.cd) return <p className="m-0 flex items-center gap-2 text-sm text-soft"><Loader2 size={15} className="animate-spin" /> {tr("Đang dựng báo cáo…", "Préparation du diagnostic…", "Building the report…")}</p>;
  if (!dl.cd.o.length) return <p className="m-0 text-sm text-soft">{tr("Lượt thi này không có câu trắc nghiệm để phân tích (chỉ có phần Viết, Nói).", "Pas de questions à choix dans cette épreuve (écrit et oral seulement).", "No multiple-choice questions to analyse in this sitting (writing and speaking only).")}</p>;
  return null;
}

/* Tab « Bản đồ câu & Phân tích dạng bài »: lưới từng câu cạnh bảng dạng câu (lg:grid-cols-12), rồi điểm TCF. */
export function BanDoPhanTich({ s, dl, onMoStudio }) {
  const cho = TrangThaiNap({ dl });
  if (cho) return cho;
  const { bai, cd } = dl;
  const nhom = [];
  const dem = {};
  bai.forEach((b, bi) => {
    dem[b.code] = (dem[b.code] ?? 0) + 1;
    nhom.push({ bi, ten: `${TEN_KY()[b.code] ?? b.code} · ${tr("Bài", "Ex.", "Ex.")} ${dem[b.code]}`, o: cd.o.filter((x) => x.baiIdx === bi) });
  });
  const D = DANG();
  /* TCF: cùng con số với thẻ đầu (examResults.js tính bằng đúng hàm này trên cùng dữ liệu xem lại). */
  const tcf = laTcf(s.level) ? ["CO", "MS", "CE"].map((code) => {
    const sec = s.sections?.find((x) => x.code === code && x.score != null);
    const diem = sec ? Math.round(sec.score) : diemTcfTuXemLai(bai, code);
    if (diem == null) return null;
    return { code, diem, muc: s.level === "TCF_TP" ? capTcfTP(code, diem) : code === "MS" ? null : nclcTCF(code, diem) };
  }).filter(Boolean) : [];

  return (
    <div className="grid gap-4">
      <div className="grid gap-4 lg:grid-cols-12">
        {/* ── Lưới bản đồ kết quả từng câu ── */}
        <section className={`rounded-2xl border border-solid border-line bg-bg p-4 ${cd.dang.length ? "lg:col-span-7" : "lg:col-span-12"}`}>
          <h3 className="m-0 flex items-center gap-2 text-sm font-extrabold text-ink"><Grid3x3 size={16} className="text-primary" /> {tr("Bản đồ kết quả từng câu", "Carte des réponses", "Question map")}</h3>
          <p className="m-0 mt-1 text-xs text-soft">{tr("Bấm vào một ô để mở đúng câu đó trong phần Chữa đề chi tiết.", "Cliquez sur une case pour ouvrir la question dans la correction détaillée.", "Click a box to open that question in the detailed correction.")}</p>
          <div className="mt-3 grid gap-2.5">
            {nhom.map((g) => (
              /* 22/12, Phần 4: điện thoại thì nhãn « ĐỌC · BÀI 1 » thành dòng tiêu đề nhỏ trên lưới ô (w-full), từ sm mới nằm cạnh. */
              <div key={g.bi} className="flex flex-wrap items-center gap-1.5">
                <span className="w-full shrink-0 text-[11px] font-extrabold uppercase tracking-wide text-soft sm:w-24">{g.ten}</span>
                {g.o.map((x) => (
                  <button key={x.id} type="button" onClick={() => onMoStudio({ baiIdx: x.baiIdx, so: x.so })}
                    aria-label={`${g.ten}, ${tr("câu", "question", "question")} ${x.so}: ${x.tt ? NHAN_O()[x.tt] : tr("chưa chấm", "non noté", "not graded")}`}
                    className={`grid h-8 w-8 cursor-pointer place-items-center rounded-lg border border-solid font-sans text-xs font-extrabold tabular-nums transition hover:scale-110 ${MAU_O[x.tt] ?? "border-line bg-surface2 text-soft"}`}>
                    {x.so}
                  </button>
                ))}
              </div>
            ))}
          </div>
          <div className="mt-3 flex flex-wrap gap-3 text-[11px] font-bold text-soft">
            {["dung", "sai", "trong", "mot_phan"].map((k) => <span key={k} className="inline-flex items-center gap-1.5"><span className={`h-3 w-3 rounded border border-solid ${MAU_O[k]}`} />{NHAN_O()[k]}</span>)}
          </div>
        </section>

        {/* ── Chi tiết theo dạng câu hỏi ── */}
        {cd.dang.length > 0 && (
          <section className="rounded-2xl border border-solid border-line bg-bg p-4 lg:col-span-5">
            <h3 className="m-0 flex items-center gap-2 text-sm font-extrabold text-ink"><BarChart3 size={16} className="text-primary" /> {tr("Chi tiết theo dạng câu hỏi", "Détail par type de question", "Breakdown by question type")}</h3>
            <ul className="m-0 mt-3 grid list-none gap-2.5 p-0">
              {cd.dang.map((g) => {
                /* 22/12: dạng bỏ trống hết là « Chưa làm » (xám, trung tính), không phải « 0 % cần ôn ». */
                const chuaLam = !g.daLam;
                const yeu = !chuaLam && g.tiLe != null && g.tiLe < NGUONG_YEU;
                return (
                  <li key={g.dang}>
                    <div className="flex items-baseline justify-between gap-3 text-sm">
                      <span className="min-w-0 font-bold text-ink">{tr(D[g.dang].vi, D[g.dang].fr, D[g.dang].en)}</span>
                      <span className="flex shrink-0 items-center gap-2">
                        {yeu && <span className="shrink-0 whitespace-nowrap rounded-full bg-warn-soft px-2 py-0.5 text-[10px] font-extrabold text-warn">{tr("Cần củng cố", "À consolider", "Needs work")}</span>}
                        {chuaLam
                          ? <span className="shrink-0 whitespace-nowrap rounded-full bg-surface2 px-2 py-0.5 text-[10px] font-extrabold text-soft">{tr("Chưa làm", "Non traité", "Not attempted")}</span>
                          : <span className={`font-extrabold tabular-nums ${yeu ? "text-warn" : "text-ok"}`}>{pct(g.tiLe)}</span>}
                      </span>
                    </div>
                    <div className="mt-1 h-2 overflow-hidden rounded-full bg-surface2">
                      {!chuaLam && <div className={`h-full rounded-full ${yeu ? "bg-warn" : "bg-ok"}`} style={{ width: pct(g.tiLe).replace(" ", "") }} />}
                    </div>
                  </li>
                );
              })}
            </ul>
            <p className="m-0 mt-3 text-[11px] text-soft">{tr("Dạng câu hỏi được suy từ tên bài, đề bài và loại câu, không phải nhãn chính thức của đề. Dưới 65 % là phần cần củng cố.", "Le type est déduit du titre, de la consigne et du format de la question, ce n'est pas une étiquette officielle. Sous 65 % : à consolider.", "Types are inferred from the title, instructions and format, not official labels. Below 65% needs work.")}</p>
          </section>
        )}
      </div>

      {tcf.length > 0 && (
        <section className="rounded-2xl border border-solid border-line bg-bg p-4">
          <h3 className="m-0 text-sm font-extrabold text-ink">{s.level === "TCF_TP" ? tr("Điểm TCF và bậc CECRL", "Score TCF et niveau CECRL", "TCF score and CEFR level") : tr("Điểm TCF và mức NCLC", "Score TCF et niveau NCLC", "TCF score and CLB level")}</h3>
          <div className="mt-2 flex flex-wrap gap-2">
            {tcf.map((x) => (
              <span key={x.code} className="rounded-xl bg-surface px-3 py-2 text-sm font-bold text-ink">
                {TEN_KY()[x.code]} <strong className="tabular-nums">{x.diem}/699</strong>
                {x.muc != null && x.muc !== "" && <span className="ml-1.5 text-primary">{s.level === "TCF_TP" ? x.muc : `NCLC ${x.muc}`}</span>}
              </span>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

/* Tab « Lộ trình vá lỗ hổng ». */
export function LoTrinhVa({ s, dl, onMoStudio }) {
  const cho = TrangThaiNap({ dl });
  if (cho) return cho;
  return <KeHoach keHoach={dl.keHoach} s={s} onOnCauSai={() => onMoStudio({ baiIdx: dl.saiDau?.baiIdx ?? 0, so: dl.saiDau?.so ?? null, chiSai: true })} />;
}

/* Cả báo cáo trên một trang (trang xem thử). */
export function BaoCaoChanDoan({ s, onMoStudio, duLieu = null }) {
  const dl = useChanDoan(s, { bat: true, duLieu });
  return (
    <div className="mt-4 grid gap-4">
      <BanDoPhanTich s={s} dl={dl} onMoStudio={onMoStudio} />
      <LoTrinhVa s={s} dl={dl} onMoStudio={onMoStudio} />
    </div>
  );
}

/* Kế hoạch 7 ngày: mỗi ngày một việc, nút « Luyện ngay → ». Ngày bắt đầu và các ngày đã xong nhớ trên máy
   này (localStorage), để « Hôm nay » chạy theo lịch và học sinh quay lại đánh dấu từng ngày. */
function KeHoach({ keHoach, s, onOnCauSai }) {
  const khoa = `mcf-ke-hoach7:${s.examId ?? "cu"}:${s.at}`;
  const [luu, setLuu] = useState(() => { try { return JSON.parse(localStorage.getItem(khoa) || "null"); } catch { return null; } });
  useEffect(() => {
    if (!keHoach.length || luu?.batDau) return;
    const moi = { batDau: homNay(), xong: [] };
    setLuu(moi);
    try { localStorage.setItem(khoa, JSON.stringify(moi)); } catch { /* bỏ qua */ }
  }, [keHoach.length]); // eslint-disable-line react-hooks/exhaustive-deps
  const D = DANG();
  if (!keHoach.length) {
    return (
      <section className="rounded-2xl border border-solid border-line bg-bg p-4">
        <h3 className="m-0 flex items-center gap-2 text-sm font-extrabold text-ink"><CalendarCheck size={16} className="text-primary" /> {tr("Kế hoạch ôn 7 ngày", "Plan de révision sur 7 jours", "7-day study plan")}</h3>
        <p className="m-0 mt-1 text-sm text-soft">{tr("Lượt thi này không có dạng câu hỏi nào dưới 65 % hay tiêu chí bị trừ nặng, nên chưa cần kế hoạch vá lỗ hổng. Thử một đề khó hơn nhé.", "Aucun type sous 65 % ni critère fortement pénalisé : pas de plan nécessaire. Essayez un sujet plus difficile.", "No type below 65% and no heavily penalised criterion, so no plan is needed. Try a harder paper.")}</p>
      </section>
    );
  }
  const du7 = keHoach.length >= 7;
  const hom = luu?.batDau ? Math.min(keHoach.length, Math.max(1, cachNgay(luu.batDau, homNay()) + 1)) : 1;
  const xong = new Set(luu?.xong ?? []);
  const doiXong = (n) => {
    const moi = { batDau: luu?.batDau ?? homNay(), xong: xong.has(n) ? [...xong].filter((x) => x !== n) : [...xong, n] };
    setLuu(moi);
    try { localStorage.setItem(khoa, JSON.stringify(moi)); } catch { /* bỏ qua */ }
  };
  const moTa = (v) => {
    if (v.loai === "dang") return [tr(`Luyện dạng « ${D[v.dang].vi} »`, `Travailler « ${D[v.dang].fr} »`, `Practise "${D[v.dang].en}"`), tr(`Đúng ${pct(v.diem)} ở lượt thi này.`, `${pct(v.diem)} de réussite à cette épreuve.`, `${pct(v.diem)} correct in this sitting.`)];
    if (v.loai === "ngu_phap") return [tr(`Ôn ngữ pháp: ${v.bai.tenDay}`, `Grammaire : ${v.bai.tenDay}`, `Grammar: ${v.bai.tenDay}`), tr("Câu sai trong đề rơi vào điểm ngữ pháp này.", "Vos erreurs portent sur ce point de grammaire.", "Your mistakes fall on this grammar point.")];
    if (v.loai === "tieu_chi") return [tr(`Vá tiêu chí ${v.tc.ky === "PO" ? "Nói" : "Viết"}: ${v.tc.ten}`, `Critère ${v.tc.ky === "PO" ? "oral" : "écrit"} : ${v.tc.ten}`, `${v.tc.ky === "PO" ? "Speaking" : "Writing"} criterion: ${v.tc.ten}`), tr(`Được ${String(v.tc.diem).replace(".", ",")}/${v.tc.max} ở lượt thi này.`, `${String(v.tc.diem).replace(".", ",")}/${v.tc.max} à cette épreuve.`, `${v.tc.diem}/${v.tc.max} in this sitting.`)];
    if (v.loai === "on_cau_sai") return [tr("Chữa lại các câu sai trong Studio", "Revoir vos erreurs dans le studio", "Review your mistakes in the studio"), tr("Đọc lại « Vì sao » và nghe lại đoạn chứa đáp án.", "Relisez les « Pourquoi » et réécoutez les passages.", "Reread the \"Why\" and replay the passages.")];
    return [tr("Thi lại một đề cùng trình độ", "Repasser un sujet du même niveau", "Retake a paper at the same level"), tr("Đo xem lỗ hổng đã vá được chưa.", "Mesurez vos progrès.", "Check whether the gaps are closed.")];
  };
  return (
    <section className="rounded-2xl border border-solid border-line bg-bg p-4">
      {/* 22/12: tiêu đề khớp số mục thật, không bao giờ « 7 ngày » cho 5 dòng. */}
      <h3 className="m-0 flex items-center gap-2 text-sm font-extrabold text-ink"><CalendarCheck size={16} className="text-primary" /> {du7
        ? tr("Kế hoạch ôn 7 ngày vá lỗ hổng", "Plan de 7 jours pour combler vos lacunes", "7-day plan to close your gaps")
        : tr(`Lộ trình ${keHoach.length} trọng tâm cần ôn ngay`, `Parcours : ${keHoach.length} points à revoir maintenant`, `${keHoach.length} priorities to review now`)}</h3>
      <p className="m-0 mt-1 text-xs text-soft">{tr("Lập tự động từ dạng câu dưới 65 %, câu sai có nhãn ngữ pháp và tiêu chí Viết, Nói bị trừ điểm của lượt thi này.", "Généré à partir des types sous 65 %, des erreurs de grammaire et des critères pénalisés de cette épreuve.", "Built from types below 65%, grammar-tagged mistakes and penalised writing/speaking criteria in this sitting.")}</p>
      <ol className="m-0 mt-3 grid list-none gap-3 p-0 md:grid-cols-2">
        {keHoach.map((v) => {
          const [tieuDe, lyDo] = moTa(v);
          const daXong = xong.has(v.ngay);
          const laHom = v.ngay === hom && !daXong;
          return (
            <li key={v.ngay} className={`flex flex-wrap items-center gap-3 rounded-xl border border-solid p-3 ${laHom ? "border-primary bg-primary-soft" : "border-line bg-surface"}`}>
              <button type="button" onClick={() => doiXong(v.ngay)} aria-pressed={daXong} aria-label={tr(`Đánh dấu ngày ${v.ngay} đã xong`, `Marquer le jour ${v.ngay} comme fait`, `Mark day ${v.ngay} done`)}
                className={`grid h-9 w-9 shrink-0 cursor-pointer place-items-center rounded-full border-2 border-solid font-sans text-xs font-extrabold ${daXong ? "border-ok bg-ok text-white" : "border-line bg-surface text-ink hover:border-primary"}`}>
                {daXong ? <Check size={16} strokeWidth={3} /> : v.ngay}
              </button>
              <div className="min-w-[10rem] flex-1">
                <p className="m-0 text-[11px] font-extrabold uppercase tracking-wide text-soft">{du7 ? tr(`Ngày ${v.ngay}`, `Jour ${v.ngay}`, `Day ${v.ngay}`) : tr(`Bước ${v.ngay}`, `Étape ${v.ngay}`, `Step ${v.ngay}`)}{laHom && <span className="ml-2 text-primary">· {tr("Hôm nay", "Aujourd'hui", "Today")}</span>}</p>
                <p className={`m-0 text-sm font-bold ${daXong ? "text-soft line-through" : "text-ink"}`}>{tieuDe}</p>
                <p className="m-0 text-xs text-soft">{lyDo}</p>
              </div>
              {v.loai === "on_cau_sai" ? (
                <button type="button" onClick={onOnCauSai} className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border-0 bg-primary px-3.5 py-2 font-sans text-xs font-extrabold text-on-primary">
                  <SearchCheck size={14} /> {tr("Mở Studio", "Ouvrir", "Open")}
                </button>
              ) : v.den ? (
                <Link to={v.den} className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-primary px-3.5 py-2 text-xs font-extrabold text-on-primary no-underline">
                  {tr("Luyện ngay", "S'entraîner", "Practise now")} <ArrowRight size={14} />
                </Link>
              ) : null}
            </li>
          );
        })}
      </ol>
    </section>
  );
}
