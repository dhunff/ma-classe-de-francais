import React, { useEffect, useMemo, useRef, useState } from "react";
import DaiDauTrang from "../../shared/DaiDauTrang.jsx";
import { Link } from "react-router-dom";
import { ArrowRight, ClipboardCheck, Clock, Headphones, BookOpen, CircleCheck, XCircle, Lightbulb, RotateCcw, Sprout, TrendingUp, ShieldCheck } from "lucide-react";
import { tr } from "../../shared/i18n.jsx";
import { phat } from "../../shared/amThanh.js";
import { choTrong } from "../../shared/choTrong.jsx";
import AudioBar from "../practice/AudioBar.jsx";
import { API_KIEM_TRA, CAP_KIEM_TRA, KIEM_TRA } from "../../shared/kiemTra.js";

/* Bài kiểm tra định kỳ (07/12, Phần D chặng 7, D2; migration 261). Route /etudiant/kiem-tra, vào từ lời mời ở
 * « Ôn hôm nay » (TheKiemTra bên dưới). Chỉ MỜI, không bắt buộc.
 *
 *  · Đề rút ở máy chủ (bat_dau_kiem_tra): 1 bài Nghe rồi 1 bài Đọc, không lặp bài của các lượt trước.
 *  · Chấm ở `grade` với kiemTraId. Đáp án và lời giải chỉ về SAU khi nộp từng bài (L1); trình duyệt không
 *    có đáp án lúc làm (answer_key không cấp SELECT cho học sinh).
 *  · Học sinh chỉ thấy MỨC theo kỹ năng (Vững / Đang lên / Cần luyện), KHÔNG số câu đúng, không tỉ lệ
 *    (chủ dự án 07/12). Đồng hồ là thời gian còn lại, không phải điểm.
 *  · Hết giờ thì tự nộp phần đang làm; máy chủ cho thêm 2 phút cho mạng chậm rồi chốt với phần đã nộp.
 *
 * Xem thử: /preview.html → « Kiểm tra định kỳ » (prop `api` giả). */

const nutChinh = "inline-flex cursor-pointer items-center gap-2 rounded-full border-0 bg-primary px-5 py-2.5 font-sans text-sm font-bold text-on-primary transition-transform active:scale-95 disabled:cursor-wait disabled:opacity-60";
const nutPhu = "inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-solid border-line bg-surface px-4 py-2.5 font-sans text-sm font-semibold text-soft hover:border-primary hover:text-ink";

const tenKy = (k) => (k === "CO" ? tr("Nghe hiểu", "Compréhension orale", "Listening") : tr("Đọc hiểu", "Compréhension écrite", "Reading"));
export const tenMuc = (m) => ({
  vung: tr("Vững", "Solide", "Solid"),
  dang_len: tr("Đang lên", "En progrès", "Improving"),
  can_luyen: tr("Cần luyện thêm", "À renforcer", "Needs practice"),
}[m] ?? tr("Chưa đủ dữ liệu", "Pas assez de données", "Not enough data"));
const loiMuc = (m) => ({
  vung: tr("Bạn nắm chắc kỹ năng này ở trình độ hiện tại.", "Vous maîtrisez bien cette compétence à votre niveau.", "You handle this skill well at your level."),
  dang_len: tr("Đang đi đúng hướng: luyện đều sẽ vững.", "Vous êtes sur la bonne voie : continuez régulièrement.", "On the right track: keep practising."),
  can_luyen: tr("Nên dành thêm thời gian cho kỹ năng này ở Luyện tập.", "Prévoyez plus de temps d'entraînement sur cette compétence.", "Spend more practice time on this skill."),
}[m] ?? "");
const MAU_MUC = { vung: "bg-ok-soft text-ok", dang_len: "bg-primary-soft text-primary", can_luyen: "bg-warn-soft text-warn" };
const IconMuc = ({ m, size = 18 }) => (m === "vung" ? <ShieldCheck size={size} /> : m === "dang_len" ? <TrendingUp size={size} /> : <Sprout size={size} />);

const lyDo = (ly) => ({
  chua_toi_han: tr("Chưa tới lượt kiểm tra mới. Bài kiểm tra mở lại sau mỗi 4 tuần.", "Pas encore de nouveau test : il revient toutes les 4 semaines.", "No new test yet: it comes back every 4 weeks."),
  qua_han_muc: tr("Bạn đã mở bài kiểm tra nhiều lần trong 24 giờ qua. Quay lại sau nhé.", "Vous avez ouvert le test trop souvent en 24 h. Revenez plus tard.", "You opened the test too often in the last 24 hours. Come back later."),
  chua_co_trinh_do: tr("Chọn trình độ để bắt đầu.", "Choisissez votre niveau pour commencer.", "Pick your level to start."),
  chua_co_bai: tr("Kho bài ở trình độ này chưa đủ để rút đề mới. Hãy thử lại sau.", "Pas assez d'exercices à ce niveau pour un nouveau test. Réessayez plus tard.", "Not enough exercises at this level for a new test. Try again later."),
  het_gio: tr("Đã hết giờ. Phần đã nộp vẫn được tính.", "Temps écoulé. Les parties rendues sont comptées.", "Time is up. Submitted parts still count."),
  da_lam_o_luyen_tap: tr("Bài này đã được nộp ở Luyện tập sau khi bạn bắt đầu kiểm tra, nên không tính vào bài kiểm tra.", "Cet exercice a été rendu en entraînement pendant le test : il n'est pas compté.", "This exercise was submitted in Practice during the test, so it does not count."),
  da_nop: tr("Phần này đã nộp rồi.", "Cette partie est déjà rendue.", "This part is already submitted."),
  da_chot: tr("Lượt kiểm tra này đã kết thúc.", "Ce test est terminé.", "This test is over."),
}[ly] ?? tr("Không kết nối được. Kiểm tra mạng rồi thử lại.", "Connexion impossible. Vérifiez le réseau et réessayez.", "Could not connect. Check your network and try again."));

const coTraLoi = (q, v) => (q.type === "qcm" ? v != null : String(v ?? "").trim() !== "");
const mmss = (ms) => {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};

/* Một câu: trắc nghiệm hoặc một ô gõ. Sau khi nộp (kq có) thì tô đúng/sai, hiện đáp án + lời giải. */
function Cau({ q, so, v, onDoi, kq, khoa }) {
  const sai = kq && kq.correct === false;
  return (
    <li className="min-w-0 rounded-2xl border border-solid border-line bg-surface p-4">
      <p lang="fr" className="m-0 font-bold leading-snug text-ink"><span className="mr-1.5 text-soft">{so}.</span>{choTrong(q.prompt)}</p>
      {q.type === "qcm" ? (
        <div className="mt-3 grid gap-2">
          {(q.options ?? []).map((o, j) => {
            const chon = v === j;
            const dung = kq && ((chon && kq.correct) || (sai && kq.expected != null && o === kq.expected));
            const saiChon = kq && chon && !kq.correct;
            return (
              <button key={j} type="button" disabled={khoa} onClick={() => onDoi(j)} lang="fr"
                className={`flex min-w-0 items-center gap-3 rounded-xl border-2 border-solid px-3 py-2.5 text-left font-sans text-[15px] font-semibold transition-colors ${
                  dung ? "border-ok bg-ok-soft text-ink" : saiChon ? "border-danger bg-danger-soft text-ink" : chon ? "border-primary bg-primary-soft text-ink" : khoa ? "border-line bg-surface text-ink" : "cursor-pointer border-line bg-surface text-ink hover:border-primary"}`}>
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-surface2 text-xs font-extrabold text-soft">{String.fromCharCode(65 + j)}</span>
                {q.optionImages?.[j] && <img src={q.optionImages[j]} alt="" className="h-12 w-12 rounded-lg object-cover" />}
                <span className="min-w-0 flex-1">{o === String.fromCharCode(65 + j) ? null : o}</span>
              </button>
            );
          })}
        </div>
      ) : (
        <input type="text" value={v ?? ""} disabled={khoa} lang="fr" autoComplete="off" autoCapitalize="off" spellCheck={false}
          onChange={(e) => onDoi(e.target.value)} placeholder={tr("Gõ câu trả lời", "Tapez votre réponse", "Type your answer")}
          className={`mt-3 w-full rounded-xl border-2 border-solid bg-surface px-3 py-2.5 font-sans text-base text-ink outline-none focus:border-primary ${kq ? (kq.correct ? "border-ok" : "border-danger") : "border-line"}`} />
      )}
      {kq && kq.correct === false && (
        <div className="mt-3 rounded-xl bg-danger-soft px-3 py-2 text-sm text-ink">
          <p className="m-0 flex items-center gap-1.5 font-bold text-danger"><XCircle size={15} />
            {kq.attempted === false ? tr("Bạn bỏ trống câu này", "Question laissée vide", "Left blank") : tr("Chưa đúng", "Pas tout à fait", "Not quite")}</p>
          {kq.expected != null && kq.expected !== "" && q.type !== "qcm" && (
            <p className="m-0 mt-1">{tr("Đáp án", "Réponse", "Answer")}: <strong lang="fr">{Array.isArray(kq.expected) ? kq.expected.join(" ") : String(kq.expected)}</strong></p>
          )}
          {kq.explanation ? <p className="m-0 mt-1 flex gap-1.5 whitespace-pre-line"><Lightbulb size={14} className="mt-0.5 shrink-0 text-warn" />{kq.explanation}</p> : null}
        </div>
      )}
      {kq && kq.correct === true && <p className="m-0 mt-2 flex items-center gap-1.5 text-sm font-bold text-ok"><CircleCheck size={15} />{tr("Đúng", "Correct", "Correct")}</p>}
    </li>
  );
}

/* Mức theo kỹ năng: chữ + biểu tượng, không số. */
export function KhoiMuc({ muc }) {
  const ky = ["CO", "CE"].filter((k) => muc && k in muc);
  if (!ky.length) return <p className="m-0 text-soft">{tr("Chưa đủ dữ liệu để xếp mức.", "Pas assez de données pour situer votre niveau.", "Not enough data to place your level.")}</p>;
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {ky.map((k) => (
        <div key={k} className="min-w-0 rounded-2xl border border-solid border-line bg-surface p-4">
          <p className="m-0 flex items-center gap-2 text-sm font-bold text-soft">{k === "CO" ? <Headphones size={16} /> : <BookOpen size={16} />}{tenKy(k)}</p>
          <p className={`m-0 mt-2 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-base font-extrabold ${MAU_MUC[muc[k]] ?? "bg-surface2 text-soft"}`}>
            <IconMuc m={muc[k]} />{tenMuc(muc[k])}
          </p>
          <p className="m-0 mt-2 text-sm text-soft">{loiMuc(muc[k])}</p>
        </div>
      ))}
    </div>
  );
}

export default function KiemTraDinhKy({ api: apiThu }) {
  const api = apiThu ?? API_KIEM_TRA;
  const [trang, setTrang] = useState("tai");     // tai | moi | lam | xong | loi | dung
  const [tt, setTt] = useState(null);            // trạng thái từ máy chủ
  const [cap, setCap] = useState("");
  const [luot, setLuot] = useState(null);        // { id, cap, han_nop, bai: [...] }
  const [baiDs, setBaiDs] = useState([]);        // bài đã tải, theo thứ tự lượt
  const [vt, setVt] = useState(0);
  const [tl, setTl] = useState({});              // { exId: { qid: giá trị } }
  const [kq, setKq] = useState({});              // { exId: results }
  const [muc, setMuc] = useState(null);
  const [dang, setDang] = useState(false);
  const [thongBao, setThongBao] = useState("");
  const [bayGio, setBayGio] = useState(Date.now());
  const daTuNop = useRef(false);

  const nap = async () => {
    setTrang("tai"); setThongBao("");
    const t = await api.docTrangThai();
    if (!t) { setTrang("loi"); return; }
    setTt(t);
    if (t.dang_lam) {
      /* Lượt đã quá giờ nhưng còn trong 2 phút gia hạn: không mở lại để khỏi tự nộp một bài chưa làm. */
      if (new Date(t.dang_lam.han_nop).getTime() <= Date.now()) { setTrang("cho"); return; }
      await moLuot(null); return;
    }
    setTrang(t.duoc_lam ? "moi" : "dung");
  };
  useEffect(() => { nap(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const moLuot = async (c) => {
    setDang(true); setThongBao("");
    const r = await api.batDau(c);
    if (!r?.ok) { setDang(false); setThongBao(lyDo(r?.ly_do)); setTrang((x) => (x === "tai" ? "moi" : x)); return; }
    const ds = await api.taiBai(r.bai.map((b) => b.exercise_id));
    setDang(false);
    if (!ds) { setTrang("loi"); return; }
    const theoId = new Map(ds.map((e) => [e.id, e]));
    const xep = r.bai.map((b) => ({ ...b, ex: theoId.get(b.exercise_id) })).filter((b) => b.ex);
    setLuot(r); setBaiDs(xep); setBayGio(Date.now());
    const dau = xep.findIndex((b) => !b.nop);
    daTuNop.current = false;
    if (dau < 0) { await ketThuc(); return; }
    setVt(dau);
    setTrang("lam");
  };

  /* Đồng hồ: chạy mỗi giây khi đang làm. */
  useEffect(() => {
    if (trang !== "lam") return undefined;
    const t = setInterval(() => setBayGio(Date.now()), 1000);
    return () => clearInterval(t);
  }, [trang]);
  const conLai = luot ? new Date(luot.han_nop).getTime() - bayGio : 0;

  const ketThuc = async (mucCo) => {
    if (mucCo) { setMuc(mucCo); setTrang("xong"); phat("thang"); return; }
    /* Không có mức trong lần nộp cuối (hết giờ, mở lại lượt đã nộp đủ): hỏi lại trạng thái, máy chủ tự chốt. */
    const t = await api.docTrangThai();
    if (t?.dang_lam) { setTrang("cho"); return; }
    setMuc(t?.muc_cuoi ?? null);
    setTrang("xong");
  };

  const nopBai = async (tuDong) => {
    const b = baiDs[vt];
    if (!b || dang) return;
    setDang(true); setThongBao("");
    const r = await api.cham(b.exercise_id, tl[b.exercise_id] ?? {}, luot.id);
    setDang(false);
    if (!r.ok) {
      if (r.ly_do === "het_gio" || r.ly_do === "da_chot") { setThongBao(lyDo(r.ly_do)); await ketThuc(); return; }
      if (r.ly_do === "da_nop" || r.ly_do === "da_lam_o_luyen_tap") { setThongBao(lyDo(r.ly_do)); diTiep(null); return; }
      setThongBao(lyDo(r.ly_do));
      return;
    }
    setKq((k) => ({ ...k, [b.exercise_id]: r.results }));
    setBaiDs((ds) => ds.map((x, i) => (i === vt ? { ...x, nop: true } : x)));
    if (r.xong) { await ketThuc(r.muc); return; }
    if (tuDong) { await ketThuc(); return; }
    diTiep();
  };
  const diTiep = () => {
    const sau = baiDs.findIndex((x, i) => i > vt && !x.nop);
    if (sau < 0) { ketThuc(); return; }
    setVt(sau);
    document.getElementById("kiem-tra-dau")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  /* Hết giờ: tự nộp phần đang làm một lần. */
  useEffect(() => {
    if (trang === "lam" && luot && conLai <= 0 && !daTuNop.current && !dang) {
      daTuNop.current = true;
      setThongBao(lyDo("het_gio"));
      /* Chỉ tự nộp khi đã trả lời ít nhất một câu của phần này; chưa đụng gì thì để máy chủ chốt với phần đã nộp. */
      const b0 = baiDs[vt];
      if (b0 && Object.values(tl[b0.exercise_id] ?? {}).some((v) => v != null && v !== "")) nopBai(true);
      else ketThuc();
    }
  }, [trang, conLai <= 0]); // eslint-disable-line react-hooks/exhaustive-deps

  const b = baiDs[vt];
  const cau = useMemo(() => (b?.ex?.questions ?? []).filter((q) => ["qcm", "fill", "conj"].includes(q.type)), [b]);
  const tlBai = (b && tl[b.exercise_id]) || {};
  const thieu = cau.filter((q) => !coTraLoi(q, tlBai[q.id])).length > 0;
  const doiTl = (qid, v) => setTl((x) => ({ ...x, [b.exercise_id]: { ...(x[b.exercise_id] ?? {}), [qid]: v } }));

  /* Câu sai/bỏ trống của các bài đã nộp trong lần mở này, để xem lại sau khi kết thúc. */
  const xemLai = baiDs.filter((x) => kq[x.exercise_id]).map((x) => ({
    ...x, sai: (x.ex.questions ?? []).filter((q) => kq[x.exercise_id][q.id]?.correct === false),
  }));

  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-6 sm:px-6" id="kiem-tra-dau">
      {trang !== "lam" ? (
        <DaiDauTrang kieu="on_tap" cam="suy-nghi" khongDe tieuDe={tr("Kiểm tra định kỳ", "Bilan périodique", "Progress check")}
          moTa={tr("Một bài Nghe và một bài Đọc, khoảng 15 phút, để xem bạn đang ở đâu.", "Une écoute et une lecture, environ 15 minutes, pour faire le point.", "One listening and one reading task, about 15 minutes, to see where you stand.")} />
      ) : (
      <header className="flex items-center gap-3">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-primary-soft text-primary"><ClipboardCheck size={22} /></span>
        <div className="min-w-0 flex-1">
          <h1 className="m-0 text-2xl font-extrabold text-ink">{tr("Kiểm tra định kỳ", "Bilan périodique", "Progress check")}</h1>
          <p className="m-0 text-sm text-soft">{tr("Một bài Nghe và một bài Đọc, khoảng 15 phút, để xem bạn đang ở đâu.", "Une écoute et une lecture, environ 15 minutes, pour faire le point.", "One listening and one reading task, about 15 minutes, to see where you stand.")}</p>
        </div>
        {trang === "lam" && (
          <span className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 font-mono text-sm font-bold tabular-nums ${conLai < 120000 ? "bg-danger-soft text-danger" : "bg-surface2 text-ink"}`}
            role="timer" aria-label={tr("Thời gian còn lại", "Temps restant", "Time left")}>
            <Clock size={15} />{mmss(conLai)}
          </span>
        )}
      </header>
      )}

      {thongBao && <p className="m-0 mt-4 rounded-2xl bg-warn-soft px-4 py-3 text-sm font-semibold text-ink" role="status">{thongBao}</p>}

      <section className="mt-5 rounded-2xl border border-solid border-line bg-surface p-5 shadow-sm sm:p-6">
        {trang === "tai" && <p className="m-0 py-8 text-center text-soft">{tr("Đang chuẩn bị…", "Préparation…", "Getting ready…")}</p>}

        {trang === "loi" && (
          <div className="py-6 text-center">
            <p className="m-0 font-semibold text-danger">{tr("Không mở được bài kiểm tra.", "Impossible d'ouvrir le test.", "Could not open the test.")}</p>
            <button type="button" onClick={nap} className={`${nutChinh} mt-4`}><RotateCcw size={16} /> {tr("Thử lại", "Réessayer", "Try again")}</button>
          </div>
        )}

        {trang === "moi" && (
          <div>
            <h2 className="m-0 text-lg font-extrabold text-ink">{tr("Trước khi bắt đầu", "Avant de commencer", "Before you start")}</h2>
            <ul className="m-0 mt-3 grid gap-2 pl-5 text-[15px] text-ink">
              <li>{tr(`Có ${KIEM_TRA.phut} phút cho cả hai phần. Hết giờ, phần đang làm tự nộp.`, `Vous avez ${KIEM_TRA.phut} minutes pour les deux parties. À la fin, la partie en cours est rendue automatiquement.`, `You have ${KIEM_TRA.phut} minutes for both parts. When time runs out, the current part is submitted.`)}</li>
              <li>{tr("Đáp án chỉ hiện sau khi bạn nộp từng phần.", "Les réponses s'affichent seulement après chaque partie rendue.", "Answers only show after you submit each part.")}</li>
              <li>{tr("Bài kiểm tra không cộng XP và không tính vào chuỗi ngày học. Kết quả là mức theo từng kỹ năng.", "Le test ne rapporte pas d'XP et ne compte pas dans la série. Le résultat est un niveau par compétence.", "The test gives no XP and does not count toward your streak. The result is a level per skill.")}</li>
            </ul>
            {tt?.can_chon_cap && (
              <div className="mt-4">
                <p className="m-0 text-sm font-bold text-ink">{tr("Bạn đang ở trình độ nào?", "Quel est votre niveau ?", "What is your level?")}</p>
                <div className="mt-2 flex flex-wrap gap-2" role="radiogroup">
                  {CAP_KIEM_TRA.map((c) => (
                    <button key={c} type="button" role="radio" aria-checked={cap === c} onClick={() => setCap(c)}
                      className={`cursor-pointer rounded-full border-2 border-solid px-4 py-1.5 font-sans text-sm font-bold ${cap === c ? "border-primary bg-primary-soft text-primary" : "border-line bg-surface text-ink hover:border-primary"}`}>{c}</button>
                  ))}
                </div>
                <p className="m-0 mt-2 text-xs text-soft">{tr("Điền trình độ trong Hồ sơ để các lần kiểm tra sau so được với nhau.", "Renseignez votre niveau dans le profil pour comparer les prochains bilans.", "Set your level in your profile so future checks can be compared.")}</p>
              </div>
            )}
            <button type="button" disabled={dang || (tt?.can_chon_cap && !cap)} onClick={() => moLuot(cap || null)} className={`${nutChinh} mt-5`}>
              {dang ? tr("Đang rút đề…", "Préparation du test…", "Preparing…") : tr("Bắt đầu", "Commencer", "Start")} <ArrowRight size={16} />
            </button>
          </div>
        )}

        {trang === "dung" && (
          <div className="py-4 text-center">
            <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-ok-soft text-ok"><CircleCheck size={28} /></span>
            <h2 className="m-0 mt-3 text-xl font-extrabold text-ink">{tr("Chưa tới lượt kiểm tra mới", "Pas encore de nouveau bilan", "No new check yet")}</h2>
            <p className="m-0 mt-1 text-soft">{tr("Bài kiểm tra mở lại sau mỗi 4 tuần. Trong lúc chờ, luyện tập đều là cách tốt nhất.", "Le bilan revient toutes les 4 semaines. D'ici là, entraînez-vous régulièrement.", "The check comes back every 4 weeks. Until then, regular practice is the best way.")}</p>
            {tt?.muc_cuoi && <div className="mt-4 text-left"><p className="m-0 mb-2 text-sm font-bold text-soft">{tr("Kết quả lần gần nhất", "Dernier résultat", "Last result")}</p><KhoiMuc muc={tt.muc_cuoi} /></div>}
            <Link to="/etudiant/entrainement" className={`${nutChinh} mt-5 no-underline`}>{tr("Đi luyện tập", "S'entraîner", "Go practise")} <ArrowRight size={16} /></Link>
          </div>
        )}

        {trang === "lam" && b && (
          <div>
            <p className="m-0 flex items-center gap-2 text-sm font-bold text-soft">
              {b.ky_nang === "CO" ? <Headphones size={16} /> : <BookOpen size={16} />}
              {tenKy(b.ky_nang)}
            </p>
            <h2 lang="fr" className="m-0 mt-1 text-lg font-extrabold text-ink">{b.ex.title}</h2>
            {b.ex.consigne && <p lang="fr" className="m-0 mt-2 whitespace-pre-line text-[15px] text-ink">{b.ex.consigne}</p>}
            {(b.ex.audioLuyen || b.ex.audioUrl) && <div className="mt-3"><AudioBar src={b.ex.audioLuyen || b.ex.audioUrl} /></div>}
            {b.ex.imageUrl && <img src={b.ex.imageUrl} alt="" className="mt-3 max-h-72 max-w-full rounded-2xl" />}
            {b.ex.readingText && (
              <div className="mt-3 max-h-[60vh] overflow-y-auto rounded-2xl border border-solid border-line bg-surface2 px-4 py-3 text-[15px] leading-relaxed text-ink [&_p]:m-0 [&_p+p]:mt-2"
                lang="fr" dangerouslySetInnerHTML={{ __html: b.ex.readingText }} />
            )}
            <ol className="m-0 mt-4 grid list-none gap-3 p-0">
              {cau.map((q, i) => (
                <Cau key={q.id} q={q} so={i + 1} v={tlBai[q.id]} onDoi={(v) => doiTl(q.id, v)} kq={null} khoa={dang} />
              ))}
            </ol>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <button type="button" disabled={dang} onClick={() => nopBai(false)} className={nutChinh}>
                {dang ? tr("Đang chấm…", "Correction…", "Checking…") : vt === baiDs.length - 1 ? tr("Nộp và xem kết quả", "Rendre et voir le résultat", "Submit and see result") : tr("Nộp phần này", "Rendre cette partie", "Submit this part")}
                <ArrowRight size={16} />
              </button>
              {thieu && !dang && <span className="text-sm text-soft">{tr("Còn câu chưa trả lời: câu bỏ trống tính là sai.", "Il reste des questions sans réponse : elles comptent comme fausses.", "Some questions are unanswered: blanks count as wrong.")}</span>}
            </div>
          </div>
        )}

        {trang === "cho" && (
          <div className="py-6 text-center">
            <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-primary-soft text-primary"><Clock size={28} /></span>
            <h2 className="m-0 mt-3 text-xl font-extrabold text-ink">{tr("Đang chốt kết quả", "Résultat en cours de calcul", "Finalising your result")}</h2>
            <p className="m-0 mt-1 text-soft">{tr("Đã hết giờ. Phần đã nộp được tính; mức sẽ có sau khoảng 2 phút.", "Le temps est écoulé. Les parties rendues comptent ; le niveau sera prêt dans environ 2 minutes.", "Time is up. Submitted parts count; your level will be ready in about 2 minutes.")}</p>
            <button type="button" onClick={nap} className={`${nutChinh} mt-4`}><RotateCcw size={16} /> {tr("Xem lại", "Actualiser", "Refresh")}</button>
          </div>
        )}

        {trang === "xong" && (
          <div>
            <h2 className="m-0 text-xl font-extrabold text-ink">{tr("Kết quả kiểm tra", "Résultat du bilan", "Check result")}</h2>
            <p className="m-0 mt-1 text-sm text-soft">{tr("Mức theo từng kỹ năng ở trình độ", "Niveau par compétence, niveau", "Level per skill at")} {luot?.cap ?? tt?.cap ?? ""}.</p>
            <div className="mt-4"><KhoiMuc muc={muc} /></div>
            {xemLai.some((x) => x.sai.length) && (
              <div className="mt-6">
                <h3 className="m-0 text-base font-extrabold text-ink">{tr("Xem lại câu chưa đúng", "Revoir les erreurs", "Review your mistakes")}</h3>
                {xemLai.filter((x) => x.sai.length).map((x) => (
                  <div key={x.exercise_id} className="mt-3">
                    <p lang="fr" className="m-0 text-sm font-bold text-soft">{tenKy(x.ky_nang)} · {x.ex.title}</p>
                    <ol className="m-0 mt-2 grid list-none gap-3 p-0">
                      {x.sai.map((q) => (
                        <Cau key={q.id} q={q} so={(x.ex.questions ?? []).indexOf(q) + 1} v={tl[x.exercise_id]?.[q.id]} onDoi={() => {}} kq={kq[x.exercise_id][q.id]} khoa />
                      ))}
                    </ol>
                  </div>
                ))}
              </div>
            )}
            <div className="mt-6 flex flex-wrap gap-2">
              <Link to="/etudiant/entrainement" className={`${nutChinh} no-underline`}>{tr("Đi luyện tập", "S'entraîner", "Go practise")} <ArrowRight size={16} /></Link>
              <Link to="/etudiant/on-hom-nay" className={`${nutPhu} no-underline`}>{tr("Ôn hôm nay", "Révisions du jour", "Today's review")}</Link>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

/* Lời mời ở « Ôn hôm nay ». Chỉ hiện khi được làm hoặc đang dở một lượt; lỗi hay chưa tới hạn thì ẩn.
 * duLieu: trạng thái giả cho /preview.html. */
export function TheKiemTra({ duLieu, docTrangThai }) {
  const [tt, setTt] = useState(duLieu);
  useEffect(() => {
    if (duLieu !== undefined) return undefined;
    let con = true;
    (docTrangThai ?? API_KIEM_TRA.docTrangThai)().then((t) => { if (con) setTt(t ?? null); });
    return () => { con = false; };
  }, [duLieu]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!tt || !(tt.dang_lam || tt.duoc_lam)) return null;
  return (
    <Link to="/etudiant/kiem-tra"
      className="group mt-5 flex items-center gap-4 rounded-3xl border border-solid border-line bg-surface p-4 no-underline transition-[transform,box-shadow] duration-200 ease-out hover:-translate-y-0.5 hover:shadow-lg active:scale-[0.985]">
      <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-primary-soft text-primary"><ClipboardCheck size={22} /></span>
      <span className="min-w-0 flex-1">
        <span className="block text-base font-extrabold text-ink">
          {tt.dang_lam ? tr("Làm tiếp bài kiểm tra", "Reprendre le bilan", "Resume your check") : tr("Mời bạn làm bài kiểm tra định kỳ", "Faites votre bilan périodique", "Take your progress check")}
        </span>
        <span className="block text-sm text-soft">{tr("Khoảng 15 phút, không bắt buộc: xem mức Nghe và Đọc của bạn.", "Environ 15 minutes, facultatif : situez votre écoute et votre lecture.", "About 15 minutes, optional: see your listening and reading level.")}</span>
      </span>
      <ArrowRight size={20} className="shrink-0 text-soft transition-transform group-hover:translate-x-1 group-hover:text-primary" />
    </Link>
  );
}
