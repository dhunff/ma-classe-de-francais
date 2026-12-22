import React, { useEffect, useState } from "react";
import { ShieldCheck, Trophy, Clock, MessageSquare, ClipboardCheck, PenLine, ArrowLeft, SearchCheck } from "lucide-react";
import PESelfEvaluation from "./PESelfEvaluation.jsx";
import POSelfEvaluation from "./POSelfEvaluation.jsx";
import { Mic } from "lucide-react";
import { loadMyExamResults } from "../../shared/examResults.js";
import { NGUONG_PHAN, NGUONG_TONG } from "../exam/examPaper.js";
import { chamChinhThuc } from "../../shared/chamPeAI.js";
import NhanXetAI from "./NhanXetAI.jsx";
import BaiVietMau from "./BaiVietMau.jsx";
import NhanXetCauNgan from "./NhanXetCauNgan.jsx";
import NhanXetTCF from "../exam/NhanXetTCF.jsx";

import XemLaiBaiThi from "../exam/XemLaiBaiThi.jsx";
import { BaoCaoChanDoan, DongTongKet, TomTatLiemChinh } from "../exam/BaoCaoThi.jsx";
import VietLaiPE from "./VietLaiPE.jsx";
import { grilleToRubric, chuanHoaGrille } from "../../shared/grilleRubric.js";
import { tr } from "../../shared/i18n.jsx";
import { supabase } from "../../storageShim.js";
import { Leon } from "../../shared/leon.jsx";
import NutTieng from "../../shared/NutTieng.jsx";
import { BangKetLuan, BangKetQuaTcf, ThanhPhan } from "../exam/KetQuaVisual.jsx";
import { laTcf, tieuDeLuot, tomTatTcf, ketLuanDelf, leonKetQua } from "../../shared/ketQuaThi.js";
import { nclcTCF, capTcfTP } from "../../shared/tcfCanada.js";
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

function Phan({ s, onTuCham, onVietLai }) {
  const choCham = s.score == null && s.po ? tr("AI đang chấm… hoặc bạn tự chấm", "Correction IA en cours… ou auto-évaluez-vous", "AI grading… or self-assess") : s.score == null ? (s.choCham ? (s.aiLoi === "HET_LUOT" ? tr("Hết 3 lượt AI chấm hôm nay · mai mở lại trang (VIP tới 100 lượt AI/ngày)", "Plus de correction IA aujourd'hui (3 par jour) · revenez demain (VIP : 100 requêtes IA/jour)", "No AI grading left today (3 per day) · come back tomorrow (VIP: 100 AI requests/day)") : s.aiLoi ? tr("AI chưa chấm được, mở lại trang để thử lại", "L'IA n'a pas pu corriger, rouvrez la page pour réessayer", "The AI couldn't grade it, reopen the page to retry") : tr("AI đang chấm…", "Correction IA en cours…", "AI grading…")) : tr("chưa có điểm", "pas encore de note", "no score yet")) : null;
  return (
    <li className="list-none">
    {/* TCF: không có vạch ngưỡng 5 (đó là luật DELF); dòng phụ là mức NCLC / CECRL của phần. */}
    <ThanhPhan code={s.code} score={s.score} points={s.points} nguong={s.points && !s.laTcf ? NGUONG_PHAN : null} choCham={choCham}
      phu={s.laTcf && s.score != null ? mucTcf(s) : null}>
      {/* Nhận xét và điểm từng tiêu chí. Đây là lý do màn hình này tồn tại —
          con số một mình không dạy được gì, "Cohérence 1/3" mới chỉ đúng chỗ
          cần sửa. */}
      {/* Phần nói (12/10): tự chấm theo grille PO chính thức, AI gợi ý. */}
      {/* TCF (14/11): Viết, Nói chấm bằng AI theo thang /20 của FEI; chưa có phiếu thì tự chấm khi mở. */}
      {s.laTcf && (s.code === "PE" || s.code === "PO") && s.attemptDau && (
        <NhanXetTCF attemptId={s.attemptDau}
          ban={s.tcfCham ? { ketQua: s.tcfCham.ket_qua, diem: s.tcfCham.diem, cap: s.tcfCham.cap, nclc: s.tcfCham.nclc, level: s.tcfCham.level } : null} />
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
          {p.answerId && p.loai === "open" && <BaiVietMau answerId={p.answerId} />}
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
    </ThanhPhan>
    </li>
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

export function Luot({ s, onTuCham, i = 0, liemChinh = false, luot = null }) {
  /* 14/11: « Xem lại bài thi ». 22/12 (Phần 4): thành Studio Chữa Đề, mở được thẳng tới một câu từ lưới
     kết quả; báo cáo chẩn đoán tự mở cho buổi thi mới nhất. */
  const [xemLai, setXemLai] = useState(null);
  const [vietLai, setVietLai] = useState(null);
  /* Thi lẻ một kỹ năng (22/12): buổi thi chỉ có MỘT phần được chấm, thì đánh giá theo chính phần đó. */
  const laLe = s.sections.filter((x) => x.code !== "—" && Number(x.points) > 0).length === 1;
  const kl = laTcf(s.level) ? null : ketLuanDelf(s, { laLe, nguongPhan: NGUONG_PHAN });
  return (
    <li className="mcf-cau-vao rounded-3xl border border-solid border-line bg-surface p-4 shadow-[0_8px_30px_rgba(0,0,0,0.04)]" style={{ animationDelay: `${i * 80}ms` }}>
      {laTcf(s.level) ? (
        <BangKetQuaTcf tt={tomTatTcf(s.sections, s.level)} tieuDe={tieuDeLuot(s.title, s.level)} phu={ngay(s.at)}
          pill={laLe ? tr("Luyện lẻ 1 kỹ năng", "Une seule compétence", "Single-skill practice") : null}>
          <DongTongKet s={s} nguongPhan={NGUONG_PHAN} kl={{}} />
          <TomTatLiemChinh luot={luot} huyHieu={liemChinh} />
        </BangKetQuaTcf>
      ) : (
        <BangKetLuan diem={s.total} toiDa={s.maxScored} passed={s.passed} tone={kl.tone} cam={leonKetQua(kl.tone)}
          chu={laLe ? (kl.tone === "dat" ? tr("Tốt", "Bien", "Good") : kl.tone === "cung_co" ? tr("Cần củng cố", "À consolider", "Needs work") : kl.tone === "chua" ? tr("Dưới điểm sàn", "Sous le seuil", "Below the floor") : null) : null}
          pill={laLe ? tr("Luyện lẻ 1 kỹ năng", "Une seule compétence", "Single-skill practice") : null}
          tieuDe={tieuDeLuot(s.title, s.level)} phu={ngay(s.at)}>
          <DongTongKet s={s} nguongPhan={NGUONG_PHAN} kl={kl} />
          <TomTatLiemChinh luot={luot} huyHieu={liemChinh} />
        </BangKetLuan>
      )}
      {liemChinh && (
        <p className="m-0 mt-3 inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-indigo-700 to-primary px-3 py-1 text-xs font-extrabold text-white shadow">
          <span aria-hidden>🛡️</span> {tr("Hoàn thành Liêm chính · Chuẩn Hội đồng thi", "Intégrité validée · Conditions officielles", "Integrity completed · Official exam board")}
        </p>
      )}

      {/* Còn phần chưa chấm thì KHÔNG đoán kết luận. Nói "bạn đạt rồi" dựa trên
          hai phần ba bài thi là lời nói dối tử tế nhưng vẫn là nói dối. */}
      {!laTcf(s.level) && s.passed === null && s.pending.length > 0 && (
        <p className="m-0 mt-2 text-xs text-soft">
          {tr("Còn", "Encore", "Still")} {s.pending.map((p) => p.code).join(", ")} {tr("chưa có điểm, nên chưa kết luận được.", "n'a pas encore de note, résultat impossible à conclure.", "has no score yet, so no verdict.")}
        </p>
      )}

      <ul className="m-0 mt-4 grid list-none gap-3 p-0">
        {s.sections.map((x) => <Phan key={x.code + x.exerciseId} s={x} onTuCham={onTuCham} onVietLai={VIET_LAI_SAN_SANG ? (p, sec) => setVietLai({ p, sec }) : null} />)}
      </ul>
      <GoiYThi attemptIds={s.attemptIds} level={s.level} />
      {s.attemptIds?.length > 0 && (
        <button type="button" onClick={() => setXemLai({})}
          className="mt-3 flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl border-2 border-solid border-primary bg-surface px-4 py-2.5 font-sans text-sm font-extrabold text-primary transition-colors hover:bg-primary-soft">
          <SearchCheck size={16} /> {tr("Xem lại & Chữa từng bước", "Revoir et corriger pas à pas", "Review & correct step by step")}
        </button>
      )}
      {s.attemptIds?.length > 0 && <BaoCaoChanDoan s={s} tuDong={i === 0} onMoStudio={(o) => setXemLai(o)} />}
      {xemLai && <XemLaiBaiThi attemptIds={s.attemptIds} tieuDe={[s.title, s.level].filter(Boolean).join(" · ")}
        moTai={xemLai.baiIdx != null ? xemLai : null} onDong={() => setXemLai(null)} />}
      {vietLai && <VietLaiPE p={vietLai.p} s={vietLai.sec} onDong={() => setVietLai(null)} />}
    </li>
  );
}

export default function ExamResults() {
  const [sittings, setSittings] = useState(null);
  const [dsLiemChinh, setDsLiemChinh] = useState([]);
  const [dsCucCang, setDsCucCang] = useState([]);
  const [loi, setLoi] = useState("");
  /* Bài đang tự chấm, hoặc null khi đang xem danh sách. Giữ cả object thay vì
     mỗi answerId: dữ liệu đã nằm sẵn trong `sittings`, đi tìm lại nó bằng id là
     thêm một đường có thể lệch mà chẳng được gì. */
  const [dangCham, setDangCham] = useState(null);

  /* AI chấm phần viết (08/10, theo chủ dự án): mở trang là tự gọi AI chấm
     mọi bài viết CHƯA có điểm, rồi nạp lại. Mỗi bài chỉ một lần mỗi lần mở
     trang; máy chủ từ chối chấm lại bài đã có điểm. */
  const daGoi = React.useRef(new Set());
  const [aiLoi, setAiLoi] = useState(false);
  useEffect(() => {
    if (!sittings) return;
    const viec = [];
    /* 14/10: phần nói chưa có điểm → AI chấm theo grille (cham-po chinhThuc). */
    for (const st of sittings) for (const sec of st.sections) {
      if (!sec.po || sec.score != null || daGoi.current.has(sec.po.attemptId)) continue;
      daGoi.current.add(sec.po.attemptId);
      viec.push(supabase.functions.invoke("cham-po", { body: { attemptId: sec.po.attemptId, chinhThuc: true } })
        .then(({ data }) => ({ ok: !!data?.ok, daGhi: data?.diem != null, ma: data?.ma })).catch(() => ({ ok: false })));
    }
    for (const st of sittings) for (const sec of st.sections) for (const p of sec.pe) {
      /* Đề TCF: Viết chấm bằng cham-tcf (thang /20), KHÔNG qua cham-pe thang DELF. */
      if (sec.laTcf) continue;
      if (p.score != null || !p.answerId || p.loai !== "open" || daGoi.current.has(p.answerId)) continue;
      daGoi.current.add(p.answerId);
      const rubric = sec.grille ? chuanHoaGrille(sec.grille, sec.level) : grilleToRubric(sec.level);
      viec.push(chamChinhThuc(p.answerId, rubric));
    }
    if (!viec.length) return;
    Promise.all(viec).then((kq) => {
      const het = kq.find((k) => k.ma === "HET_LUOT");
      if (het) setAiLoi("HET_LUOT");
      else if (kq.some((k) => !k.ok || !k.daGhi)) setAiLoi(true);
      loadMyExamResults().then(({ sittings: s }) => { if (s) setSittings(s); });
    });
  }, [sittings]);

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
       lọc thêm user_id vì giáo viên đọc được mọi dòng). Lỗi (cột 305 chưa có) thì bỏ qua. */
    supabase.auth.getSession().then(({ data }) => {
      const uid = data?.session?.user?.id;
      if (!uid) return;
      supabase.from("luot_thi").select("exam_id, bat_dau, ket_thuc, che_do, roi_tab, thoat_toan_man, tu_nop, giay_roi")
        .eq("user_id", uid).eq("che_do", "cuc_cang").order("bat_dau", { ascending: false }).limit(200)
        .then(({ data: d, error }) => { if (!error && Array.isArray(d)) setDsCucCang(d); }, () => {});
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
    <div className="mx-auto max-w-3xl px-4 py-6">
      <header className="mcf-cau-vao relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-700 via-primary to-indigo-600 p-6 text-white shadow-[0_20px_50px_rgba(37,99,235,0.3)]">
        <span aria-hidden className="absolute -right-12 -top-12 h-48 w-48 rounded-full bg-white/10" />
        <div className="relative flex items-center gap-4">
          <Leon cam="hoc" size={104} className="mcf-leon-bay shrink-0 drop-shadow-[0_12px_18px_rgba(0,0,0,0.3)] max-sm:h-20 max-sm:w-20" />
          <div className="min-w-0 flex-1">
            <h1 className="m-0 text-3xl font-extrabold tracking-tight">{tr("Kết quả thi thử", "Résultats des examens blancs", "Mock exam results")}</h1>
            <p className="m-0 mt-1 text-sm text-white/85">{tr("Điểm từng phần và phiếu nhận xét AI cho bài viết.", "Notes par partie et évaluation IA de la production écrite.", "Scores per part and AI feedback on your writing.")}</p>
            {Array.isArray(sittings) && sittings.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2 text-xs font-extrabold">
                <span className="rounded-full bg-white/20 px-3 py-1">{sittings.length} {tr("lượt thi", "examen(s)", "sitting(s)")}</span>
                <span className="inline-flex items-center gap-1 rounded-full bg-white/20 px-3 py-1"><Trophy size={12} /> {sittings.filter((x) => x.passed === true && !laTcf(x.level) && x.sections.filter((y) => Number(y.points) > 0).length > 1).length} {tr("đạt", "réussi(s)", "passed")}</span>
              </div>
            )}
          </div>
          <NutTieng />
        </div>
      </header>

      {/* Thang điểm nói ngay từ đầu, vì luật đạt có hai vế và vế thứ hai mới
          là vế hay làm trượt người ta. */}
      <p className="m-0 mt-4 flex items-start gap-2 rounded-2xl bg-surface2 p-3 text-xs text-soft">
        <ShieldCheck size={13} className="mt-0.5 shrink-0" />
        <span>
          {tr("Đạt DELF cần", "Pour réussir le DELF :", "To pass DELF you need")} <strong className="text-ink">≥ 50 %{tr(" tổng điểm", " du total", " of the total")}</strong> {tr("VÀ", "ET", "AND")}{" "}
          <strong className="text-ink">≥ {NGUONG_PHAN}{tr("/25 mỗi phần", "/25 par partie", "/25 per part")}</strong>{tr(". Thi cả phần nói thì tổng /100 (cần 50); bỏ phần nói thì tổng /75 (cần 37,5). Phần nói bạn tự chấm theo thang DELF chính thức, có AI gợi ý.", ". Avec l'oral, total /100 (50 requis) ; sans l'oral, /75 (37,5 requis). L'oral s'auto-évalue avec la grille officielle, suggestions de l'IA.", ". With speaking the total is /100 (50 needed); without it /75 (37.5 needed). You self-assess speaking with the official grid, with AI suggestions.")}
        </span>
      </p>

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
        <ul className="m-0 mt-6 list-none space-y-4 p-0">
          {sittings.map((s, i) => <Luot key={(s.examId ?? "cu") + i} i={i} s={{ ...s, sections: s.sections.map((x) => ({ ...x, aiLoi })) }} onTuCham={setDangCham} liemChinh={coHuyHieu(s, dsLiemChinh)} luot={luotCuaBuoi(s, dsCucCang)} />)}
        </ul>
      )}
    </div>
  );
}
